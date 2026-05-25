"""对 solver.solve 的快速自检,不依赖任何外部框架。"""

from solver import solve

if __name__ == "__main__":
    result = solve({"rpm": 60, "pressure_kpa": 30, "duration_s": 30})
    assert result["ok"] is True, result
    traj = result["trajectory"]
    assert traj["n"] > 100
    assert len(traj["x"]) == traj["n"]
    r = result["roughness"]
    assert r["ra_um"] >= 0
    print("ra_um =", round(r["ra_um"], 4))
    print("rq_um =", round(r["rq_um"], 4))
    print("rz_um =", round(r["rz_um"], 4))
    print("coverage_ratio =", round(r["coverage_ratio"], 4))
    print("n_points =", traj["n"])
