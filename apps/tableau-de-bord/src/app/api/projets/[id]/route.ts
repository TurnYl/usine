import { z } from "zod";
import { base } from "@/db/client";
import { sessionValide } from "@/serveur/auth";
import { lireFicheProjet } from "@/serveur/lecture";
import { json, nonAutorise } from "@/serveur/reponses";

export const dynamic = "force-dynamic";

export async function GET(requete: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!(await sessionValide(requete.headers))) return nonAutorise();
  const id = z.string().regex(/^[a-z0-9-]{2,40}$/).safeParse((await params).id);
  if (!id.success) return Response.json({ erreur: "projet_inconnu" }, { status: 404 });
  return json(await lireFicheProjet(await base(), id.data));
}
