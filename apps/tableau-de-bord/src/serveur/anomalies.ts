import { and, desc, eq, gt, isNull } from "drizzle-orm";
import type { Base } from "@/db/client";
import { anomalie } from "@/db/schema";
import type { MotifAnomalie } from "@/lib/usine";
import type { Anomalie } from "@/lib/types";
import { diffuser } from "./diffusion";

/** Une même anomalie (kid, agent, motif) n'est inscrite qu'une fois par minute : une rafale ne noie pas le bandeau. */
const DELAI_REGROUPEMENT_MS = 60_000;

export function versAnomalie(r: typeof anomalie.$inferSelect): Anomalie {
  return {
    id: r.id,
    quand: r.quand.toISOString(),
    kid: r.kid,
    agent: r.agent,
    motif: r.motif as MotifAnomalie,
    vuLe: r.vuLe ? r.vuLe.toISOString() : null,
  };
}

export async function signalerAnomalie(
  db: Base,
  a: { kid: string | null; agent?: string | null; motif: MotifAnomalie; evenementId?: string | null },
  maintenant = new Date(),
): Promise<void> {
  const conditions = [
    eq(anomalie.motif, a.motif),
    a.kid === null ? isNull(anomalie.kid) : eq(anomalie.kid, a.kid),
    a.agent ? eq(anomalie.agent, a.agent) : isNull(anomalie.agent),
    gt(anomalie.quand, new Date(maintenant.getTime() - DELAI_REGROUPEMENT_MS)),
    isNull(anomalie.vuLe),
  ];
  if (!a.evenementId) {
    const recente = await db.select({ id: anomalie.id }).from(anomalie).where(and(...conditions)).limit(1);
    if (recente.length > 0) return;
  }
  const [ligne] = await db
    .insert(anomalie)
    .values({ kid: a.kid, agent: a.agent ?? null, motif: a.motif, evenementId: a.evenementId ?? null, quand: maintenant })
    .returning();
  if (ligne) diffuser({ genre: "anomalie", anomalie: versAnomalie(ligne) });
}

export async function anomaliesOuvertes(db: Base): Promise<Anomalie[]> {
  const lignes = await db.select().from(anomalie).where(isNull(anomalie.vuLe)).orderBy(desc(anomalie.quand)).limit(200);
  return lignes.map(versAnomalie);
}
