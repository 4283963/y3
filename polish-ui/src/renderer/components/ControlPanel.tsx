"use client";

import type { PolishParams } from "../../shared/types";

interface Props {
  params: Required<PolishParams>;
  onChange: (p: Required<PolishParams>) => void;
  onSubmit: () => void;
  busy: boolean;
}

interface Field {
  key: keyof Required<PolishParams>;
  label: string;
  unit: string;
  step: number;
  min: number;
}

const FIELDS: Field[] = [
  { key: "rpm", label: "主轴转速", unit: "rpm", step: 1, min: 1 },
  { key: "pressure_kpa", label: "气浮压力", unit: "kPa", step: 1, min: 1 },
  { key: "duration_s", label: "抛光时长", unit: "s", step: 1, min: 1 },
  { key: "orbit_radius_mm", label: "偏心距(画圈)", unit: "mm", step: 0.5, min: 0 },
  { key: "head_radius_mm", label: "抛光头半径", unit: "mm", step: 0.5, min: 0.5 },
  { key: "work_radius_mm", label: "工件半径", unit: "mm", step: 1, min: 1 },
  { key: "sample_hz", label: "轨迹采样率", unit: "Hz", step: 1, min: 1 },
];

export function ControlPanel({ params, onChange, onSubmit, busy }: Props) {
  function update<K extends keyof Required<PolishParams>>(k: K, v: number) {
    onChange({ ...params, [k]: v });
  }

  return (
    <div
      style={{
        background: "#171a22",
        border: "1px solid #2a2f3b",
        borderRadius: 10,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ fontSize: 14, color: "#9aa3b2" }}>参数</div>
      {FIELDS.map((f) => (
        <label key={f.key} style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
          <span style={{ color: "#cfd4df" }}>
            {f.label} <span style={{ color: "#7a8499" }}>({f.unit})</span>
          </span>
          <input
            type="number"
            step={f.step}
            min={f.min}
            value={params[f.key]}
            onChange={(e) => update(f.key, Number(e.target.value))}
            style={{
              background: "#0f1115",
              color: "#eaeaea",
              border: "1px solid #2a2f3b",
              borderRadius: 6,
              padding: "6px 8px",
            }}
          />
        </label>
      ))}
      <button
        onClick={onSubmit}
        disabled={busy}
        style={{
          marginTop: 8,
          background: busy ? "#2e5a8a" : "#3b82f6",
          color: "white",
          border: "none",
          borderRadius: 8,
          padding: "10px 12px",
          cursor: busy ? "not-allowed" : "pointer",
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        {busy ? "计算中…" : "开始模拟"}
      </button>
    </div>
  );
}
