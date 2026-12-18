import { expect, test } from "@playwright/test";
import { EMAIL, compte, seConnecter } from "./aide";

test("URL interne sans session : renvoi vers la connexion, puis retour avec les filtres", async ({ page }) => {
  await seConnecter(page, "/?pole=S%C3%A9curit%C3%A9");
  await expect(page).toHaveURL(/pole=S%C3%A9curit%C3%A9/);
});

test("bon mot de passe et mauvais code : aucune donnée, API refusée (SEC-02)", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(EMAIL);
  await page.getByLabel("Mot de passe", { exact: true }).fill(process.env.E2E_MOT_DE_PASSE!);
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page.getByRole("heading", { name: "Second facteur" })).toBeFocused();
  await page.getByLabel("Code", { exact: true }).fill("000000");
  await page.getByRole("button", { name: "Entrer dans l'usine" }).click();
  await expect(page.locator("#e-code")).toContainText("Ce code ne correspond pas");
  await expect(page.locator("#scene")).toHaveCount(0);
  expect((await page.request.get("/api/etat")).status()).toBe(401);
});

test("mauvais mot de passe : message neutre", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(EMAIL);
  await page.getByLabel("Mot de passe", { exact: true }).fill("ce n'est pas le bon mot de passe");
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page.getByText("Adresse e-mail ou mot de passe incorrect. Vérifiez votre saisie.").first()).toBeVisible();
});

test("code de secours : accepté une fois, refusé la seconde", async ({ page, browser }) => {
  const secours = compte().codesSecours[3]!;
  const essayer = async (p: typeof page) => {
    await p.goto("/connexion");
    await p.getByLabel("Adresse e-mail").fill(EMAIL);
    await p.getByLabel("Mot de passe", { exact: true }).fill(process.env.E2E_MOT_DE_PASSE!);
    await p.getByRole("button", { name: "Continuer" }).click();
    await p.getByRole("button", { name: "Utiliser un code de secours" }).click();
    await p.getByLabel("Code de secours").fill(secours);
    await p.getByRole("button", { name: "Entrer dans l'usine" }).click();
  };
  await essayer(page);
  await expect(page.locator("#scene")).toBeVisible();
  const autre = await browser.newPage();
  await essayer(autre);
  await expect(autre.getByText("Ce code de secours a déjà servi ou n'existe pas.").first()).toBeVisible();
  await autre.close();
});

test("déconnexion", async ({ page }) => {
  await seConnecter(page);
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/\/connexion/);
  expect((await page.request.get("/api/etat")).status()).toBe(401);
});
