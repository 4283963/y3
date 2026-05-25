"use client";

import { useState } from "react";
import { ControlPanel } from "../components/ControlPanel";
import { TrajectoryPlot } from "../components/TrajectoryPlot";
import { RoughnessPanel } from "../components/RoughnessPanel";
import type { PolishParams, SolveResult } from "../../shared/types";

const DEFAULT_PARAMS: Required<PolishParams> = {
  rpm: 60,
  pressure_kpa: 30,
  duration_s: 60,
  head_radius_mm: 8,
  work_radius_mm: 25,
  sample_hz: 50,
  orbit_radius_mm: 6,
};

export default function HomePage() {
  const [params, setParams] = useState<Required<PolishParams>>(DEFAULT_PARAMS);
  const [result, setResult] = useState<SolveResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSolve() {
    setBusy(true);
    setErr(null);
    try {
      const r = await window.polisher.solve(params);
      setResult(r);
      if (!r.ok) setErr(r.errors.join("; "));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ display: "flex", gap: 16, padding: 16, minHeight: "100vh", background: "#0f1115", color: "#eaeaea" }}>
      <section style={{ width: 320, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 600 }}>玉石气浮抛光机 · 模拟器</div>
        <ControlPanel params={params} onChange={setParams} onSubmit={handleSolve} busy={busy} />
        {err && <div style={{ color: "#ff7a7a", fontSize: 13 }}>{err}</div>}
      </section>
      <section style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
        <TrajectoryPlot result={result} workRadius={params.work_radius_mm} headRadius={params.head_radius_mm} />
        <RoughnessPanel result={result} />
      </section>
    </main>
  );
}
