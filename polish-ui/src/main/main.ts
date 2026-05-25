import { app, BrowserWindow, ipcMain } from "electron";
import * as path from "path";
import { SolverProcess } from "./solver-process";

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 820,
    title: "玉石气浮抛光机模拟器",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.NEXT_DEV_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(__dirname, "..", "out-renderer", "index.html"));
  }
}

app.whenReady().then(() => {
  const solver = new SolverProcess();

  ipcMain.handle("solver:solve", async (_e, payload: Record<string, number>) => {
    const raw = await solver.run(payload);
    try {
      return JSON.parse(raw);
    } catch {
      return { ok: false, errors: ["solver 返回的 JSON 无法解析", raw.slice(0, 500)] };
    }
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
