import { obtenirAuth } from "@/serveur/auth";

export const dynamic = "force-dynamic";

async function traiter(requete: Request): Promise<Response> {
  const auth = await obtenirAuth();
  return auth.handler(requete);
}
export { traiter as GET, traiter as POST };
