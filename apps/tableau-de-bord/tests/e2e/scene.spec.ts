import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { envoyer, evt, seConnecter } from "./aide";

test.describe.configure({ mode: "serial" });

test("connexion accessible (axe)", async ({ page }) => {
  await page.goto("/connexion");
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
});

test("un événement met l'agent au travail en moins de 2 s, la fiche montre sa tâche", async ({ page }) => {
  await seConnecter(page);
  const session = crypto.randomUUID();
  expect(await envoyer(evt("tache_demarree", "chef-produit", { session, objet: "Réécrire le brief, paragraphe 4" }))).toBe(202);
  const agent = page.locator("#agent-chef-produit");
  await expect(agent).toHaveAttribute("data-etat", "travail", { timeout: 2000 });
  await expect(page.locator("#ecran-chef-produit")).toHaveClass(/allume/);
  await expect(page.locator("#ligne-chef-produit")).toContainText("Au travail");
  await expect(page.locator("#bulle-chef-produit")).toContainText("Réécrire le brief");
  await agent.click();
  const fiche = page.getByRole("dialog");
  await expect(fiche.getByRole("heading", { name: "chef-produit" })).toBeVisible();
  await expect(fiche).toContainText("Réécrire le brief, paragraphe 4");
  await expect(fiche).toContainText("Tâche démarrée");
  await page.keyboard.press("Escape");
  await expect(fiche).toHaveCount(0);
  await expect(agent).toBeFocused();
});

test("texte piégé affiché tel quel, aucune alerte (SEC-16)", async ({ page }) => {
  let alerte = false;
  page.on("dialog", async (d) => {
    alerte = true;
    await d.dismiss();
  });
  await seConnecter(page);
  const piege = '<img src=x onerror=alert(1)>"><svg onload=alert(1)>';
  expect(await envoyer(evt("tache_demarree", "directeur-technique", { objet: piege }))).toBe(202);
  await expect(page.locator("#ligne-directeur-technique")).toContainText(piege);
  await expect(page.locator(".fil").getByText(piege)).toBeVisible();
  expect(alerte).toBe(false);
});

test("demande de validation : file, voyant, bureau avec lien reconstruit ; aucun bouton d'action", async ({ page }) => {
  await seConnecter(page);
  const session = crypto.randomUUID();
  await envoyer(evt("tache_demarree", "responsable-ops", { session, objet: "Préparer la mise en ligne" }));
  expect(await envoyer(evt("validation_demandee", "responsable-ops", { session, reference: "github:usine-exemple/tableau-de-bord#7", objet: "Mise en ligne du pilote" }))).toBe(202);
  await expect(page.locator("#agent-responsable-ops")).toHaveAttribute("data-etat", "attente", { timeout: 2000 });
  await expect(page.locator("#voyant-anthony")).toHaveClass(/allume/);
  const lien = page.getByRole("link", { name: "Ouvrir la PR n° 7" });
  await expect(lien).toHaveAttribute("href", "https://github.com/usine-exemple/tableau-de-bord/pull/7");
  await expect(lien).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page).toHaveTitle(/demande/);
  // SEC-09 : aucun bouton qui agit hors de l'écran.
  const noms = await page.getByRole("button").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? e.textContent ?? ""));
  const permis = /^(Vu|Mettre le fil en pause|Reprendre le fil|Effacer les filtres|Arrêter les animations|Se déconnecter|Réessayer|Réessayer maintenant|Afficher les événements plus anciens|Fermer la fiche)|^[a-z-]+$|, (Direction|Produit|Design|Ingénierie|Sécurité|Qualité|Mise en ligne)\.|^Projet |^Vu :|^tableau-de-bord$/;
  for (const n of noms) expect(n.trim(), n).toMatch(permis);
});

test("violation de rôle : bandeau Anomalies, « Vu » l'acquitte ; un événement ne l'efface pas", async ({ page }) => {
  await seConnecter(page);
  expect(await envoyer(evt("veto", "chef-produit"))).toBe(422);
  const bandeau = page.locator(".anomalies");
  await expect(bandeau).toContainText("Type d'événement hors du rôle de l'agent", { timeout: 2000 });
  await envoyer(evt("tache_terminee", "directeur-general"));
  await expect(bandeau).toContainText("Type d'événement hors du rôle de l'agent");
  await bandeau.getByRole("button", { name: /^Vu :/ }).first().click();
  await expect(bandeau).toContainText("Anomalies : aucune");
});

test("événement suspect : marque distincte dans la scène et le fil", async ({ page }) => {
  await seConnecter(page);
  expect(await envoyer(evt("outil_utilise", "auditeur-code", { outil: "Read" }))).toBe(202);
  await expect(page.locator("#agent-auditeur-code .marque-suspect")).toHaveCount(1, { timeout: 2000 });
  await expect(page.locator(".fil li.suspect").first()).toContainText("Suspect");
});

test("fil : filtres dans l'URL, pause avec compteur", async ({ page }) => {
  await seConnecter(page);
  await page.getByLabel("Pôle").selectOption("Ingénierie");
  await expect(page).toHaveURL(/pole=Ing%C3%A9nierie/);
  await expect(page.locator(".fil li:not(.intertitre)").first()).toContainText("directeur-technique");
  await page.getByRole("button", { name: "Effacer les filtres" }).first().click();
  await page.getByRole("button", { name: "Mettre le fil en pause" }).click();
  await envoyer(evt("tache_demarree", "directeur-general", { objet: "Point du soir" }));
  await expect(page.getByText("Fil en pause. 1 nouvel événement attend.")).toBeVisible({ timeout: 2000 });
  await page.getByRole("button", { name: "Reprendre le fil" }).click();
  await expect(page.locator(".fil").getByText("Point du soir")).toBeVisible();
});

test("scène au clavier : un seul arrêt, flèches, Entrée ouvre la fiche", async ({ page }) => {
  await seConnecter(page);
  const premier = page.locator("#scene .agent[tabindex='0']");
  await expect(premier).toHaveCount(1);
  await premier.focus();
  await page.keyboard.press("ArrowRight");
  const actif = page.locator("#scene .agent:focus");
  await expect(actif).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("vue principale accessible (axe)", async ({ page }) => {
  await seConnecter(page);
  await page.waitForTimeout(500);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  const graves = r.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""));
  expect(graves.map((v) => `${v.id} : ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
});
