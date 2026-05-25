import type { PolisherAPI } from "../../shared/types";

declare global {
  interface Window {
    polisher: PolisherAPI;
  }
}

export {};
