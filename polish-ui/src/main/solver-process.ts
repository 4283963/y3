import { ChildProcess, spawn } from "child_process";
import * as path from "path";

export class SolverProcess {
  private pythonCommand: string;

  constructor(pythonCommand?: string) {
    this.pythonCommand = pythonCommand ?? process.env.POLISH_PYTHON ?? "python3";
  }

  solverScript(): string {
    // repo 根目录/../polish-solver/solver.py
    // out/main.js -> repo/polish-ui/out/main.js -> repo 根 = path.join(__dirname, "..")
    const uiRoot = path.join(__dirname, "..");
    const repoRoot = path.join(uiRoot, "..");
    return path.join(repoRoot, "polish-solver", "solver.py");
  }

  run(payload: Record<string, number>): Promise<string> {
    return new Promise((resolve, reject) => {
      const script = this.solverScript();
      const child: ChildProcess = spawn(this.pythonCommand, [script], {
        stdio: ["pipe", "pipe", "pipe"],
      });
      let stdout = "";
      let stderr = "";
      child.stdout?.on("data", (d) => (stdout += d.toString()));
      child.stderr?.on("data", (d) => (stderr += d.toString()));
      child.on("error", (e) => reject(e));
      child.on("close", (code) => {
        if (code === 0) resolve(stdout);
        else reject(new Error(`solver exit ${code}: ${stderr || stdout}`));
      });
      child.stdin?.write(JSON.stringify(payload));
      child.stdin?.end();
    });
  }
}
