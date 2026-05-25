"use client";

import { useEffect, useRef, useState } from "react";
import type { SolveResult } from "../../shared/types";

interface Props {
  result: SolveResult | null;
  workRadius: number;
  headRadius: number;
}

export function TrajectoryPlot({ result, workRadius, headRadius }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ w: 720, h: 720 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#0b0d12";
    ctx.fillRect(0, 0, size.w, size.h);

    const pad = 30;
    const cx = size.w / 2;
    const cy = size.h / 2;
    const maxR = Math.min(size.w, size.h) / 2 - pad;
    const scale = maxR / workRadius;

    // 工件圆 (玉石)
    ctx.beginPath();
    ctx.arc(cx, cy, workRadius * scale, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#4b5563";
    ctx.stroke();
    ctx.fillStyle = "rgba(70, 120, 180, 0.06)";
    ctx.fill();

    // 网格
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (workRadius * scale * i) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 轨迹
    if (result && result.ok) {
      const { x, y, n } = result.trajectory;
      if (n > 1) {
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "rgba(110, 190, 255, 0.9)";
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const px = cx + x[i] * scale;
          const py = cy + y[i] * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // 起点/终点
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(cx + x[0] * scale, cy + y[0] * scale, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(cx + x[n - 1] * scale, cy + y[n - 1] * scale, 4, 0, Math.PI * 2);
        ctx.fill();

        // 抛光头当前位置 (终点)
        ctx.strokeStyle = "rgba(255,255,255,0.25)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx + x[n - 1] * scale, cy + y[n - 1] * scale, headRadius * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 坐标标签
    ctx.fillStyle = "#8a93a6";
    ctx.font = "12px system-ui";
    ctx.fillText(`工件半径 ${workRadius} mm`, 10, 18);
    if (result && result.ok) {
      ctx.fillText(`轨迹点数 ${result.trajectory.n}`, 10, 36);
    }
  }, [result, size, workRadius, headRadius]);

  return (
    <div
      style={{
        background: "#0b0d12",
        border: "1px solid #2a2f3b",
        borderRadius: 10,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ fontSize: 14, color: "#9aa3b2" }}>抛光头轨迹 (俯视图)</div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <canvas
          ref={canvasRef}
          style={{ width: size.w, height: size.h, maxWidth: "100%", cursor: "crosshair" }}
          onClick={() => setSize((s) => (s.w === 720 ? { w: 900, h: 900 } : { w: 720, h: 720 }))}
        />
      </div>
      <div style={{ fontSize: 12, color: "#6b7280" }}>点击画布可切换大小 / 绿点=起点 红点=终点</div>
    </div>
  );
}
