import { base } from "@/db/client";
import { sessionValide } from "@/serveur/auth";
import { lireFil, schemaFiltres } from "@/serveur/lecture";
import { invalide, json, nonAutorise } from "@/serveur/reponses";

export const dynamic = "force-dynamic";

/** Fil paginé (« Afficher les événements plus anciens », par 50), filtres validés (SEC-18). */
export async function GET(requete: Request): Promise<Response> {
  if (!(await sessionValide(requete.headers))) return nonAutorise();
  const filtres = schemaFiltres.safeParse(Object.fromEntries(new URL(requete.url).searchParams));
  if (!filtres.success) return invalide();
  return json(await lireFil(await base(), filtres.data, 50));
}
