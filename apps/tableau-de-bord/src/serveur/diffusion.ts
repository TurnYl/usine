import { EventEmitter } from "node:events";
import type { MessageFlux } from "@/lib/types";

/** Bus en mémoire vers les flux SSE ouverts (un seul processus serveur en v1). */
const g = globalThis as unknown as { __usineBus?: EventEmitter };
function bus(): EventEmitter {
  if (!g.__usineBus) {
    g.__usineBus = new EventEmitter();
    g.__usineBus.setMaxListeners(50);
  }
  return g.__usineBus;
}

export function diffuser(message: MessageFlux): void {
  bus().emit("message", message);
}

export function ecouter(f: (m: MessageFlux) => void): () => void {
  bus().on("message", f);
  return () => bus().off("message", f);
}
