import { base } from "@/db/client";
import { sessionValide } from "@/serveur/auth";
import { lireInstantane } from "@/serveur/lecture";
import { json, nonAutorise } from "@/serveur/reponses";

export const dynamic = "force-dynamic";

export async function GET(requete: Request): Promise<Response> {
  if (!(await sessionValide(requete.headers))) return nonAutorise();
  return json(await lireInstantane(await base()));
}
