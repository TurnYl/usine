import { createPrivateKey, randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";
import { CHEMIN_INGESTION, signer } from "../../protocole/commun.mjs";
import { codeTotp } from "../../src/serveur/totp";

const E2E = path.resolve(".e2e");
export const EMAIL = "anthony@exemple.test";
export const compte = () => JSON.parse(readFileSync(path.join(E2E, "compte.json"), "utf8")) as { secretTotp: string; codesSecours: string[] };

/** Code TOTP valide, en évitant la fin d'une fenêtre de 30 s. */
export async function code(): Promise<string> {
  if (Date.now() % 30_000 > 27_000) await new Promise((r) => setTimeout(r, 3_500));
  return codeTotp(compte().secretTotp);
}

export async function seConnecter(page: Page, chemin = "/") {
  await page.goto(chemin);
  await expect(page).toHaveURL(/\/connexion/);
  await page.getByLabel("Adresse e-mail").fill(EMAIL);
  await page.getByLabel("Mot de passe", { exact: true }).fill(process.env.E2E_MOT_DE_PASSE!);
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Code", { exact: true }).fill(await code());
  await page.getByRole("button", { name: "Entrer dans l'usine" }).click();
  await expect(page.locator("#scene")).toBeVisible();
  await expect(page.locator(".temoin")).toHaveText("En direct");
}

/** Simule le relais de test (clé de .e2e, jamais commitée) : seq persistant entre fichiers de test. */
export async function envoyer(evt: Record<string, unknown>): Promise<number> {
  const fichierSeq = path.join(E2E, "seq");
  const seq = (existsSync(fichierSeq) ? Number(readFileSync(fichierSeq, "utf8")) : 0) + 1;
  writeFileSync(fichierSeq, String(seq));
  const corps = JSON.stringify({ id: randomUUID(), horodatage: new Date().toISOString(), seq, ...evt });
  const horodatage = Math.floor(Date.now() / 1000);
  const nonce = randomUUID();
  const cle = createPrivateKey(readFileSync(path.join(E2E, "relais", "cle-privee")));
  const r = await fetch(`http://localhost:3100${CHEMIN_INGESTION}`, {
    method: "POST",
    body: corps,
    headers: {
      "content-type": "application/json",
      "x-usine-kid": "e2e-poste",
      "x-usine-horodatage": String(horodatage),
      "x-usine-nonce": nonce,
      "x-usine-signature": signer(cle, { methode: "POST", chemin: CHEMIN_INGESTION, horodatage, nonce, corps }),
    },
  });
  return r.status;
}

export const POLES: Record<string, string> = {
  "chef-produit": "Produit",
  "directeur-general": "Direction",
  "responsable-ops": "Mise en ligne",
  "directeur-technique": "Ingénierie",
  "auditeur-code": "Sécurité",
};
export const evt = (type: string, agent: string, extra: Record<string, unknown> = {}) => ({ type, agent, pole: POLES[agent], session: randomUUID(), projet: "tableau-de-bord", ...extra });
