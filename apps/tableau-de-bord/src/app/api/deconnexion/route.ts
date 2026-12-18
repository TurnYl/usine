import { obtenirAuth, origineAutorisee } from "@/serveur/auth";
import { interdit } from "@/serveur/reponses";

export const dynamic = "force-dynamic";

/** Déconnexion par formulaire (aucun script requis), origine vérifiée (SEC-05). */
export async function POST(requete: Request): Promise<Response> {
  if (!origineAutorisee(requete.headers)) return interdit();
  const auth = await obtenirAuth();
  const r = await auth.api.signOut({ headers: requete.headers, asResponse: true }).catch(() => null);
  const entetes = new Headers({ location: "/connexion" });
  for (const c of r?.headers.getSetCookie() ?? []) entetes.append("set-cookie", c);
  return new Response(null, { status: 303, headers: entetes });
}
