import { generateKeyPairSync, randomBytes, randomUUID, type KeyObject } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CHEMIN_INGESTION, signer } from "../../protocole/commun.mjs";
import { ouvrirPglite, type Base } from "@/db/client";
import { reinitialiserEnv } from "@/env";
import { oublierCles } from "@/serveur/cles";
import { ingerer, reinitialiserLimites, type ReponseIngestion } from "@/serveur/ingestion";

export interface Banc {
  db: Base;
  dossier: string;
  cle: KeyObject;
  kid: string;
  seq: number;
  envoyer(corps: Record<string, unknown> | string, options?: Partial<OptionsEnvoi>): Promise<ReponseIngestion>;
  evt(type: string, agent: string, extra?: Record<string, unknown>): Record<string, unknown>;
}
interface OptionsEnvoi {
  horodatage: number;
  nonce: string;
  signature: string;
  kid: string;
  cle: KeyObject;
  maintenant: Date;
  corpsSigne: string;
}

export const POLES_TEST: Record<string, string> = {
  "directeur-general": "Direction",
  "chef-produit": "Produit",
  "auditeur-code": "Sécurité",
  "responsable-securite": "Sécurité",
  "responsable-ops": "Mise en ligne",
  "directeur-technique": "Ingénierie",
};

/** Base PGlite en mémoire, registre de clés publiques temporaire, une paire de test (jamais commitée). */
export async function monterBanc(): Promise<Banc> {
  const dossier = mkdtempSync(path.join(tmpdir(), "usine-test-"));
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const revoquee = generateKeyPairSync("ed25519");
  writeFileSync(
    path.join(dossier, "cles.json"),
    JSON.stringify({
      relais: [
        { kid: "poste-test", cle: publicKey.export({ type: "spki", format: "pem" }), enroleLe: "2026-12-18", revoqueLe: null },
        { kid: "poste-ancien", cle: revoquee.publicKey.export({ type: "spki", format: "pem" }), enroleLe: "2026-12-01", revoqueLe: "2026-12-10" },
      ],
    }),
  );
  Object.assign(process.env, {
    DATABASE_URL: "pglite:memoire",
    BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    BETTER_AUTH_URL: "http://localhost:3000",
    CHEMIN_CLES_PUBLIQUES: path.join(dossier, "cles.json"),
    DEPOTS_GITHUB: "usine-exemple/tableau-de-bord",
    ESPACE_LINEAR: "usine",
  });
  reinitialiserEnv();
  oublierCles();
  reinitialiserLimites();
  const db = await ouvrirPglite("memoire");
  const banc: Banc = {
    db,
    dossier,
    cle: privateKey,
    kid: "poste-test",
    seq: 0,
    evt(type, agent, extra = {}) {
      return {
        id: randomUUID(),
        type,
        agent,
        pole: POLES_TEST[agent] ?? "Direction",
        session: extra.session ?? randomUUID(),
        horodatage: new Date().toISOString(),
        ...extra,
      };
    },
    async envoyer(corps, o = {}) {
      const texte = typeof corps === "string" ? corps : JSON.stringify({ seq: ++banc.seq, ...corps });
      const maintenant = o.maintenant ?? new Date();
      const horodatage = o.horodatage ?? Math.floor(maintenant.getTime() / 1000);
      const nonce = o.nonce ?? randomUUID();
      const signature =
        o.signature ??
        signer(o.cle ?? banc.cle, { methode: "POST", chemin: CHEMIN_INGESTION, horodatage, nonce, corps: o.corpsSigne ?? texte });
      const entetes = new Headers({
        "x-usine-kid": o.kid ?? banc.kid,
        "x-usine-horodatage": String(horodatage),
        "x-usine-nonce": nonce,
        "x-usine-signature": signature,
      });
      return ingerer(db, { methode: "POST", chemin: CHEMIN_INGESTION, entetes, corps: new TextEncoder().encode(texte) }, maintenant);
    },
  };
  return banc;
}
