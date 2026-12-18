import { base } from "@/db/client";
import { env } from "@/env";
import { purger } from "./purge";
import { verifierRelaisMuets } from "./surveillance";

const g = globalThis as unknown as { __usineTaches?: boolean };

export async function demarrerTaches(): Promise<void> {
  if (g.__usineTaches || process.env.NEXT_PHASE === "phase-production-build") return;
  g.__usineTaches = true;
  env();
  const db = await base();
  const purge = () => purger(db).catch(() => console.warn("[purge] échec"));
  const muets = () => verifierRelaisMuets(db).catch(() => console.warn("[relais] contrôle impossible"));
  void purge();
  setInterval(purge, 24 * 3600_000).unref();
  setInterval(muets, 30_000).unref();
}
