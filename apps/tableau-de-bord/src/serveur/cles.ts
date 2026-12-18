import { createPublicKey, type KeyObject } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { z } from "zod";

/**
 * Registre des clés PUBLIQUES des relais (SEC-06, SEC-22). Fichier JSON écrit par « pnpm cle:enroler » et
 * « pnpm cle:revoquer », relu dès qu'il change. Le serveur ne détient aucune clé privée.
 */
export const schemaRegistre = z
  .object({
    relais: z.array(
      z
        .object({
          kid: z.string().regex(/^[a-z0-9][a-z0-9-]{2,62}$/),
          cle: z.string().startsWith("-----BEGIN PUBLIC KEY-----"),
          enroleLe: z.string(),
          revoqueLe: z.string().nullable(),
        })
        .strict(),
    ),
  })
  .strict();
export type Registre = z.infer<typeof schemaRegistre>;

export type EtatCle = { etat: "active"; cle: KeyObject } | { etat: "revoquee" } | { etat: "inconnue" };

let cache: { chemin: string; mtime: number; cles: Map<string, EtatCle> } | undefined;

function charger(chemin: string): Map<string, EtatCle> {
  const registre = schemaRegistre.parse(JSON.parse(readFileSync(chemin, "utf8")));
  const cles = new Map<string, EtatCle>();
  for (const r of registre.relais) {
    if (r.revoqueLe) {
      cles.set(r.kid, { etat: "revoquee" });
      continue;
    }
    const cle = createPublicKey(r.cle);
    if (cle.asymmetricKeyType !== "ed25519") throw new Error("Clé de relais non Ed25519");
    cles.set(r.kid, { etat: "active", cle });
  }
  return cles;
}

export function cleDuRelais(chemin: string, kid: string): EtatCle {
  let mtime = 0;
  try {
    mtime = statSync(chemin).mtimeMs;
  } catch {
    return { etat: "inconnue" };
  }
  if (!cache || cache.chemin !== chemin || cache.mtime !== mtime) {
    cache = { chemin, mtime, cles: charger(chemin) };
  }
  return cache.cles.get(kid) ?? { etat: "inconnue" };
}

export function oublierCles(): void {
  cache = undefined;
}
