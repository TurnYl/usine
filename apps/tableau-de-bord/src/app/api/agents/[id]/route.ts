import { z } from "zod";
import { base } from "@/db/client";
import { IDS_AGENTS } from "@/lib/usine";
import { sessionValide } from "@/serveur/auth";
import { lireFicheAgent } from "@/serveur/lecture";
import { json, nonAutorise } from "@/serveur/reponses";

export const dynamic = "force-dynamic";

export async function GET(requete: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!(await sessionValide(requete.headers))) return nonAutorise();
  const id = z.enum(IDS_AGENTS).safeParse((await params).id);
  if (!id.success) return Response.json({ erreur: "agent_inconnu" }, { status: 404 });
  return json(await lireFicheAgent(await base(), id.data));
}
