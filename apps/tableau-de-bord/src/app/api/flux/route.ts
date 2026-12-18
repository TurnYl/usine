import { sessionValide } from "@/serveur/auth";
import { ecouter } from "@/serveur/diffusion";
import { nonAutorise } from "@/serveur/reponses";
import type { MessageFlux } from "@/lib/types";

export const dynamic = "force-dynamic";

const MAX_PAR_SESSION = 5;
const g = globalThis as unknown as { __usineFlux?: Map<string, number> };
const ouverts = (g.__usineFlux ??= new Map());

/** Flux en direct (SSE), session vérifiée à l'ouverture puis chaque minute (SEC-04) ; 5 flux au plus par session. */
export async function GET(requete: Request): Promise<Response> {
  const s = await sessionValide(requete.headers);
  if (!s) return nonAutorise();
  const id = s.session.id;
  const n = ouverts.get(id) ?? 0;
  if (n >= MAX_PAR_SESSION) return Response.json({ erreur: "trop_de_flux" }, { status: 429 });
  ouverts.set(id, n + 1);

  const encodeur = new TextEncoder();
  let nettoyer = () => {};
  const flux = new ReadableStream<Uint8Array>({
    start(ctrl) {
      let ferme = false;
      const envoyer = (texte: string) => {
        if (ferme) return;
        try {
          ctrl.enqueue(encodeur.encode(texte));
        } catch {
          nettoyer();
        }
      };
      const desabonner = ecouter((m: MessageFlux) => envoyer(`event: ${m.genre}\ndata: ${JSON.stringify(m)}\n\n`));
      const veille = setInterval(() => envoyer(": veille\n\n"), 25_000);
      const controle = setInterval(async () => {
        if (!(await sessionValide(requete.headers))) {
          envoyer("event: session\ndata: {}\n\n");
          nettoyer();
        }
      }, 60_000);
      nettoyer = () => {
        if (ferme) return;
        ferme = true;
        desabonner();
        clearInterval(veille);
        clearInterval(controle);
        ouverts.set(id, Math.max(0, (ouverts.get(id) ?? 1) - 1));
        try {
          ctrl.close();
        } catch {
          // déjà fermé
        }
      };
      requete.signal.addEventListener("abort", () => nettoyer());
      envoyer("retry: 5000\nevent: ouvert\ndata: {}\n\n");
    },
    cancel() {
      nettoyer();
    },
  });
  return new Response(flux, {
    headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" },
  });
}
