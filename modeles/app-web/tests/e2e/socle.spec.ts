import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("en-têtes de sécurité sur la page d'accueil", async ({ request }) => {
  const r = await request.get("/");
  const h = r.headers();
  expect(h["content-security-policy"]).toMatch(/script-src 'self' 'nonce-/);
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("no-referrer");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("aucune requête vers un domaine tiers", async ({ page, baseURL }) => {
  const tiers: string[] = [];
  page.on("request", (q) => {
    if (!q.url().startsWith(baseURL ?? "")) tiers.push(q.url());
  });
  await page.goto("/");
  expect(tiers).toEqual([]);
});

test("accessibilité : 0 violation sérieuse ou critique", async ({ page }) => {
  await page.goto("/");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
});
