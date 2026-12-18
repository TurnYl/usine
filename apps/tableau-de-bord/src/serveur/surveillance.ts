import { and, eq, isNotNull, lt } from "drizzle-orm";
import type { Base } from "@/db/client";
import { relais } from "@/db/schema";
import { signalerAnomalie } from "./anomalies";

/** SEC-30 : un relais qui n'a pas battu depuis 3 min est signalé une fois, jusqu'à son prochain battement. */
export async function verifierRelaisMuets(db: Base, maintenant = new Date()): Promise<void> {
  const muets = await db
    .select()
    .from(relais)
    .where(and(isNotNull(relais.dernierBattement), lt(relais.dernierBattement, new Date(maintenant.getTime() - 180_000)), eq(relais.muetSignale, false)));
  for (const r of muets) {
    await db.update(relais).set({ muetSignale: true }).where(eq(relais.kid, r.kid));
    await signalerAnomalie(db, { kid: r.kid, motif: "relais_muet" }, maintenant);
  }
}
