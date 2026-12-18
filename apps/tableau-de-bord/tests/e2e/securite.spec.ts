import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { seConnecter } from "./aide";

/** Toutes les routes de src/app/api, sauf l'authentification et l'ingestion (règles propres). */
function routes(): string[] {
  const racine = path.resolve("src/app/api");
  const trouvees: string[] = [];
  const parcourir = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = path.join(d, f);
      if (statSync(p).isDirectory()) parcourir(p);
      else if (f === "route.ts") trouvees.push("/api/" + path.relative(racine, d).split(path.sep).join("/"));
    }
  };
  parcourir(racine);
  return trouvees.filter((r) => !r.startsWith("/api/auth") && r !== "/api/evenements").map((r) => r.replace("[id]", "chef-produit").replace("anomalies/chef-produit", "anomalies/1"));
}

test.describe("session vérifiée partout (SEC-04)", () => {
  for (const route of routes()) {
    test(`sans cookie, et avec x-middleware-subrequest : ${route}`, async ({ request }) => {
      const variantes: Record<string, string>[] = [{}, { "x-middleware-subrequest": "middleware:middleware:middleware:middleware:middleware" }];
      for (const headers of variantes) {
        const methode = route.endsWith("/vu") || route.endsWith("deconnexion") ? "post" : "get";
        const r = await request[methode](route, { headers, maxRedirects: 0 });
        expect([401, 403]).toContain(r.status());
      }
    });
  }
  test("pages : renvoi vers la connexion", async ({ request }) => {
    const r = await request.get("/", { maxRedirects: 0, headers: { "x-middleware-subrequest": "middleware" } });
    expect([307, 308]).toContain(r.status());
    expect(r.headers()["location"]).toContain("/connexion");
  });
  test("inscription refusée (SEC-01)", async ({ request }) => {
    const r = await request.post("/api/auth/sign-up/email", { data: { email: "x@exemple.test", password: "abcdefghijklmnop", name: "x" }, headers: { origin: "http://localhost:3100" } });
    expect([403, 404]).toContain(r.status());
  });
  test("6e flux en direct refusé", async ({ page }) => {
    await seConnecter(page);
    const statuts = await page.evaluate(async () => {
      const ctrls: AbortController[] = [];
      const s: number[] = [];
      for (let i = 0; i < 6; i++) {
        const c = new AbortController();
        ctrls.push(c);
        s.push((await fetch("/api/flux", { signal: c.signal })).status);
      }
      ctrls.forEach((c) => c.abort());
      return s;
    });
    // La page tient déjà un flux ouvert : le 5e appel de plus est refusé.
    expect(statuts.filter((x) => x === 429).length).toBeGreaterThanOrEqual(1);
  });
});

test.describe("en-têtes et origine (SEC-05, SEC-17)", () => {
  for (const chemin of ["/connexion", "/", "/api/flux"]) {
    test(`en-têtes sur ${chemin}`, async ({ request }) => {
      const r = await request.get(chemin, { maxRedirects: 0 });
      const h = r.headers();
      expect(h["content-security-policy"]).toMatch(/default-src 'self'; script-src 'self' 'nonce-[^']+'/);
      expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
      expect(h["x-content-type-options"]).toBe("nosniff");
      expect(h["referrer-policy"]).toBe("no-referrer");
      expect(h["permissions-policy"]).toBeDefined();
      expect(h["access-control-allow-origin"]).toBeUndefined();
    });
  }
  test("cookie de session __Host-, HttpOnly, Secure, SameSite=Lax ; POST d'une origine étrangère refusé", async ({ page }) => {
    await seConnecter(page);
    const cookies = await page.context().cookies();
    const s = cookies.find((c) => c.name === "__Host-usine-session");
    expect(s).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
    const r = await page.request.post("/api/anomalies/1/vu", { headers: { origin: "https://exemple.invalid" } });
    expect(r.status()).toBe(403);
  });
  test("aucune requête vers un domaine tiers, aucune violation de CSP", async ({ page }) => {
    const tiers: string[] = [];
    const csp: string[] = [];
    page.on("request", (r) => {
      if (!r.url().startsWith("http://localhost:3100")) tiers.push(r.url());
    });
    page.on("console", (m) => {
      if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text());
    });
    await seConnecter(page);
    await page.waitForTimeout(1000);
    expect(tiers).toEqual([]);
    expect(csp).toEqual([]);
  });
});
