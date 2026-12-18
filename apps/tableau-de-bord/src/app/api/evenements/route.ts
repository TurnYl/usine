import { TAILLE_MAX_CORPS } from "../../../../protocole/commun.mjs";
import { base } from "@/db/client";
import { ingerer } from "@/serveur/ingestion";

export const dynamic = "force-dynamic";

/** Ingestion des événements signés par les relais (SEC-06 à SEC-15, SEC-27 à SEC-29). Pas de session navigateur. */
export async function POST(requete: Request): Promise<Response> {
  const longueur = Number(requete.headers.get("content-length") ?? "0");
  if (longueur > TAILLE_MAX_CORPS) return Response.json({ erreur: "trop_grand" }, { status: 413 });
  const corps = await lireBorne(requete, TAILLE_MAX_CORPS);
  if (!corps) return Response.json({ erreur: "trop_grand" }, { status: 413 });
  const db = await base();
  const r = await ingerer(db, {
    methode: requete.method,
    chemin: new URL(requete.url).pathname,
    entetes: requete.headers,
    corps,
  });
  return Response.json(r.corps, { status: r.statut });
}

async function lireBorne(requete: Request, max: number): Promise<Uint8Array | null> {
  if (!requete.body) return new Uint8Array();
  const lecteur = requete.body.getReader();
  const morceaux: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await lecteur.cancel();
      return null;
    }
    morceaux.push(value);
  }
  const sortie = new Uint8Array(total);
  let i = 0;
  for (const m of morceaux) {
    sortie.set(m, i);
    i += m.byteLength;
  }
  return sortie;
}
