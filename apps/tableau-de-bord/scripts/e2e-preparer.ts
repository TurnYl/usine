// Prépare les tests de bout en bout sur DONNÉES FICTIVES : base PGlite neuve, paire de relais de test,
// compte de test (secret TOTP écrit dans .e2e/, ignoré par git). Lancé par Playwright avant « next start ».
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { base } from "@/db/client";
import { creerCompteUnique } from "@/serveur/compte";

const dossier = path.resolve(".e2e");
rmSync(dossier, { recursive: true, force: true });
mkdirSync(dossier, { recursive: true });
const r = spawnSync(process.execPath, ["relais/relais.mjs", "init", "--dossier", path.join(dossier, "relais"), "--kid", "e2e-poste"], { stdio: "inherit" });
if (r.status !== 0) process.exit(1);
writeFileSync(
  process.env.CHEMIN_CLES_PUBLIQUES!,
  JSON.stringify({ relais: [{ kid: "e2e-poste", cle: readFileSync(path.join(dossier, "relais", "cle-publique.pem"), "utf8"), enroleLe: new Date().toISOString(), revoqueLe: null }] }),
);
const db = await base();
const compte = await creerCompteUnique(db, "anthony@exemple.test", process.env.E2E_MOT_DE_PASSE!);
writeFileSync(path.join(dossier, "compte.json"), JSON.stringify(compte), { mode: 0o600 });
await (db as unknown as { $client: { close: () => Promise<void> } }).$client.close();
console.log("Banc de bout en bout prêt (données fictives).");
