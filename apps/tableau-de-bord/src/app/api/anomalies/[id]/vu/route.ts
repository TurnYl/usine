import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { base } from "@/db/client";
import { anomalie } from "@/db/schema";
import { journaliser, origineAutorisee, sessionValide } from "@/serveur/auth";
import { diffuser } from "@/serveur/diffusion";
import { interdit, invalide, json, nonAutorise } from "@/serveur/reponses";

export const dynamic = "force-dynamic";

/** SEC-30 : seul Anthony acquitte une anomalie (« Vu ») ; l'acte est tracé au journal de connexion. */
export async function POST(requete: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!(await sessionValide(requete.headers))) return nonAutorise();
  if (!origineAutorisee(requete.headers)) return interdit();
  const id = z.coerce.number().int().positive().safeParse((await params).id);
  if (!id.success) return invalide();
  const db = await base();
  const lignes = await db.update(anomalie).set({ vuLe: new Date() }).where(and(eq(anomalie.id, id.data), isNull(anomalie.vuLe))).returning({ id: anomalie.id });
  if (lignes.length > 0) {
    await journaliser(db, `anomalie_vue:${id.data}`, requete.headers);
    diffuser({ genre: "anomalie_vue", id: id.data });
  }
  return json({ ok: true });
}
