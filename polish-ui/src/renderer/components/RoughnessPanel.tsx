"use client";

import type { Roughness, SolveResult } from "../../shared/types";

interface Props {
  result: SolveResult | null;
}

const ROWS: Array<{ k: keyof Roughness; label: string; unit: string; digits: number }> = [
  { k: "ra_um", label: "Ra (算术平均粗糙度)", unit: "μm", digits: 4 },
  { k: "rq_um", label: "Rq (均方根粗糙度)", unit: "μm", digits: 4 },
  { k: "rz_um", label: "Rz (十点平均粗糙度)", unit: "μm", digits: 4 },
  { k: "mean_removal_um", label: "平均去除量", unit: "μm", digits: 4 },
  { k: "coverage_ratio", label: "覆盖率", unit: "", digits: 4 },
];

export function RoughnessPanel({ result }: Props) {
  return (
    <div
      style={{
        background: "#171a22",
        border: "1px solid #2a2f3b",
        borderRadius: 10,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ fontSize: 14, color: "#9aa3b2" }}>理论粗糙度</div>
      {!result || !result.ok ? (
        <div style={{ color: "#6b7280", fontSize: 13 }}>尚未计算,请在左侧配置参数后点击"开始模拟"。</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
          {ROWS.map((r) => {
            const v = result.roughness[r.k];
            return (
              <div
                key={r.k}
                style={{
                  background: "#0f1115",
                  border: "1px solid #2a2f3b",
                  borderRadius: 8,
                  padding: 10,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div style={{ fontSize: 12, color: "#9aa3b2" }}>{r.label}</div>
                <div style={{ fontSize: 18, fontWeight: 600 }}>
                  {typeof v === "number" ? v.toFixed(r.digits) : "—"}
                  <span style={{ fontSize: 12, color: "#7a8499", marginLeft: 4 }}>{r.unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
