"""Polish Solver - 玉石气浮抛光机数学计算模块

给定抛光机的转速(rpm)、气压(kPa)和抛光时间(s),计算理论粗糙度并生成轨迹坐标。
"""

from __future__ import annotations

import json
import math
import sys
from dataclasses import dataclass, asdict
from typing import Dict, List, Tuple

import numpy as np


@dataclass
class PolishParams:
    rpm: float = 60.0          # 抛光头转速 (转/分钟)
    pressure_kpa: float = 30.0  # 气压 (kPa)
    duration_s: float = 60.0    # 抛光时间 (s)
    head_radius_mm: float = 8.0 # 抛光头半径 (mm)
    work_radius_mm: float = 25.0  # 工件半径 (mm)
    sample_hz: float = 50.0     # 轨迹采样频率 (Hz)
    # 气浮偏心距 (mm): 抛光头中心绕主轴的回转半径,模拟画圈圈走位
    orbit_radius_mm: float = 6.0


def validate(params: PolishParams) -> List[str]:
    errs: List[str] = []
    if params.rpm <= 0:
        errs.append("rpm 必须大于 0")
    if params.pressure_kpa <= 0:
        errs.append("pressure_kpa 必须大于 0")
    if params.duration_s <= 0:
        errs.append("duration_s 必须大于 0")
    if params.head_radius_mm <= 0:
        errs.append("head_radius_mm 必须大于 0")
    if params.work_radius_mm <= params.head_radius_mm:
        errs.append("work_radius_mm 必须大于 head_radius_mm")
    if params.sample_hz <= 0:
        errs.append("sample_hz 必须大于 0")
    return errs


def generate_trajectory(params: PolishParams) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """生成抛光头中心在工件坐标系下的二维轨迹。

    运动模型:
      - 主轴在工件平面内做径向慢扫 (从中心到边缘再回来)
      - 同时, 抛光头以 rpm 绕主轴公转 (气浮偏心距 orbit_radius_mm),形成圈状轨迹

    返回 (x, y, t) 形状为 (N,) 的数组。
    """
    n_samples = max(2, int(math.ceil(params.duration_s * params.sample_hz)))
    t = np.linspace(0.0, params.duration_s, n_samples)

    omega = 2.0 * math.pi * params.rpm / 60.0  # rad/s
    # 径向扫描: 往返一次 (0 -> R -> 0),使用正弦包络避免突变
    sweep = np.sin(math.pi * t / params.duration_s)
    radial = (params.work_radius_mm - params.head_radius_mm) * sweep
    # 径向扫描本身的旋转角: 慢转,保证覆盖
    slow_theta = (2.0 * math.pi * t / max(params.duration_s, 1e-6)) * 0.5

    spindle_x = radial * np.cos(slow_theta)
    spindle_y = radial * np.sin(slow_theta)

    # 抛光头相对于主轴的公转 (画圈)
    orbit_angle = omega * t
    head_x = spindle_x + params.orbit_radius_mm * np.cos(orbit_angle)
    head_y = spindle_y + params.orbit_radius_mm * np.sin(orbit_angle)

    return head_x, head_y, t


def compute_roughness(params: PolishParams, x: np.ndarray, y: np.ndarray, t: np.ndarray) -> Dict[str, float]:
    """基于 Preston 方程的简化版材料去除模型,估算理论粗糙度。

    Preston 方程: dh/dt = K * P * v
      - P = pressure_kpa (接触压强, 简化为气压均匀分布)
      - v = 瞬时相对线速度 (mm/s)
      - K = 经验系数 (与磨料、玉石硬度相关, 此处取一个标度常数)

    在轨迹上均匀采样若干空间点,累加每个点被抛光头"扫过"的材料去除量,
    取去除量分布的变异系数作为 Ra 的相对量, 再由经验标度映射到 Ra (μm)。
    """
    dt = t[1] - t[0] if len(t) > 1 else params.duration_s
    vx = np.gradient(x, dt)
    vy = np.gradient(y, dt)
    v = np.sqrt(vx ** 2 + vy ** 2)  # mm/s

    K = 8.5e-7  # (μm·s)/(kPa·mm) 量级的经验系数,仅用于定性模拟

    # 每一个轨迹样本代表抛光头中心在此驻留 dt 时间, 对半径 head_radius_mm 内
    # 的区域产生去除。为了得到表面高度图, 在网格上累加:
    grid_n = 80
    R = params.work_radius_mm
    xi = np.linspace(-R, R, grid_n)
    yi = np.linspace(-R, R, grid_n)
    gx, gy = np.meshgrid(xi, yi)
    h = np.zeros_like(gx)  # 累计去除量 (μm)

    r2 = params.head_radius_mm ** 2
    P = params.pressure_kpa
    # 为了性能, 对每个轨迹样本累加贡献
    for i in range(len(x)):
        dx = gx - x[i]
        dy = gy - y[i]
        mask = (dx * dx + dy * dy) <= r2
        h[mask] += K * P * v[i] * dt

    # 仅统计被覆盖过的像素
    covered = h > 1e-12
    if not np.any(covered):
        return {"ra_um": 0.0, "rq_um": 0.0, "rz_um": 0.0, "coverage_ratio": 0.0}

    vals = h[covered]
    mean_h = float(np.mean(vals))
    ra = float(np.mean(np.abs(vals - mean_h)))
    rq = float(np.sqrt(np.mean((vals - mean_h) ** 2)))
    # Rz: 10 点平均高度差的简化: 最高 10% 与最低 10% 的均值差
    sorted_vals = np.sort(vals)
    k = max(1, len(sorted_vals) // 10)
    rz = float(np.mean(sorted_vals[-k:]) - np.mean(sorted_vals[:k]))

    return {
        "ra_um": ra,
        "rq_um": rq,
        "rz_um": rz,
        "coverage_ratio": float(np.mean(covered)),
        "mean_removal_um": mean_h,
    }


def solve(raw: Dict[str, float]) -> Dict[str, object]:
    params = PolishParams(**{k: float(v) for k, v in raw.items() if k in PolishParams.__annotations__})
    errs = validate(params)
    if errs:
        return {"ok": False, "errors": errs}

    x, y, t = generate_trajectory(params)
    roughness = compute_roughness(params, x, y, t)

    # 为了网络传输体积, 对轨迹做轻度抽稀 (最多 2000 点)
    max_pts = 2000
    if len(x) > max_pts:
        idx = np.linspace(0, len(x) - 1, max_pts).astype(int)
        xs = x[idx].tolist()
        ys = y[idx].tolist()
    else:
        xs = x.tolist()
        ys = y.tolist()

    return {
        "ok": True,
        "params": asdict(params),
        "trajectory": {"x": xs, "y": ys, "n": len(xs)},
        "roughness": roughness,
    }


def _read_json_from_stdin() -> Dict[str, float]:
    data = sys.stdin.read()
    return json.loads(data)


if __name__ == "__main__":
    try:
        payload = _read_json_from_stdin()
        result = solve(payload)
        sys.stdout.write(json.dumps(result, ensure_ascii=False))
    except Exception as e:  # pragma: no cover
        sys.stdout.write(json.dumps({"ok": False, "errors": [f"unhandled: {e}"]}, ensure_ascii=False))
