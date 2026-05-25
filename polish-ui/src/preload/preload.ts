import { contextBridge, ipcRenderer } from "electron";
import type { PolisherAPI, PolishParams, SolveResult } from "../shared/types";

const api: PolisherAPI = {
  solve: async (params: PolishParams): Promise<SolveResult> => {
    return (await ipcRenderer.invoke("solver:solve", params)) as SolveResult;
  },
};

contextBridge.exposeInMainWorld("polisher", api);
