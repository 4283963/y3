export interface PolishParams {
  rpm: number;
  pressure_kpa: number;
  duration_s: number;
  head_radius_mm?: number;
  work_radius_mm?: number;
  sample_hz?: number;
  orbit_radius_mm?: number;
}

export interface Roughness {
  ra_um: number;
  rq_um: number;
  rz_um: number;
  coverage_ratio: number;
  mean_removal_um?: number;
}

export interface Trajectory {
  x: number[];
  y: number[];
  n: number;
}

export interface SolveOk {
  ok: true;
  params: Required<PolishParams>;
  trajectory: Trajectory;
  roughness: Roughness;
}

export interface SolveErr {
  ok: false;
  errors: string[];
}

export type SolveResult = SolveOk | SolveErr;

export interface PolisherAPI {
  solve(params: PolishParams): Promise<SolveResult>;
}
