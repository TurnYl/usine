import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { journalConnexion, user, verrou } from "@/db/schema";
import { creerAuth, NOM_COOKIE_SESSION, reinitialiserLimitesConnexion } from "@/serveur/auth";
import { creerCompteUnique, type CompteCree } from "@/serveur/compte";
import { codeTotp } from "@/serveur/totp";
import { monterBanc, type Banc } from "./aide";

const ORIGINE = "http://localhost:3000";
const EMAIL = "anthony@exemple.test";
const MDP = "un mot de passe fictif assez long";

let b: Banc;
let auth: ReturnType<typeof creerAuth>;
let compte: CompteCree;

beforeEach(async () => {
  b = await monterBanc();
  reinitialiserLimitesConnexion();
  compte = await creerCompteUnique(b.db, EMAIL, MDP);
  auth = creerAuth(b.db);
});

async function appel(chemin: string, corps: unknown, cookie = "") {
  const r = await auth.handler(
    new Request(ORIGINE + "/api/auth" + chemin, {
      method: corps === undefined ? "GET" : "POST",
      headers: { "content-type": "application/json", origin: ORIGINE, cookie, "x-forwarded-for": "10.0.0.1" },
      body: corps === undefined ? undefined : JSON.stringify(corps),
    }),
  );
  const cookies = r.headers.getSetCookie().map((c) => c.split(";")[0]!).filter((c) => !c.endsWith("="));
  return { statut: r.status, json: await r.json().catch(() => null), cookies };
}

const connexionMdp = (mdp = MDP) => appel("/sign-in/email", { email: EMAIL, password: mdp });

describe("compte unique (SEC-01)", () => {
  it("inscription refusée, une seule ligne dans user, second compte impossible", async () => {
    const r = await appel("/sign-up/email", { email: "x@exemple.test", password: "abcdefghijklmnop", name: "x" });
    expect([403, 404]).toContain(r.statut);
    expect((await b.db.select().from(user)).length).toBe(1);
    await expect(creerCompteUnique(b.db, "y@exemple.test", MDP)).rejects.toThrow();
  });
});

describe("second facteur (SEC-02)", () => {
  it("bon mot de passe sans code : aucune session", async () => {
    const r = await connexionMdp();
    expect(r.statut).toBe(200);
    expect(r.json?.twoFactorRedirect).toBe(true);
    expect(r.cookies.some((c) => c.startsWith(NOM_COOKIE_SESSION))).toBe(false);
    const s = await appel("/get-session", undefined, r.cookies.join("; "));
    expect(s.json).toBeNull();
  });
  it("mauvais code refusé, bon code : session __Host- ouverte", async () => {
    const r = await connexionMdp();
    const faux = await appel("/two-factor/verify-totp", { code: "000000" }, r.cookies.join("; "));
    expect(faux.statut).toBeGreaterThanOrEqual(400);
    const bon = await appel("/two-factor/verify-totp", { code: codeTotp(compte.secretTotp), trustDevice: true }, r.cookies.join("; "));
    expect(bon.statut).toBe(200);
    expect(bon.cookies.some((c) => c.startsWith(NOM_COOKIE_SESSION + "="))).toBe(true);
    expect(bon.cookies.some((c) => c.includes("trust_device"))).toBe(false);
  });
  it("code de secours à usage unique, stocké haché", async () => {
    const code = compte.codesSecours[0]!;
    const [tf] = await b.db.select().from((await import("@/db/schema")).twoFactor);
    expect(tf?.backupCodes).not.toContain(code);
    const r1 = await connexionMdp();
    expect((await appel("/two-factor/verify-backup-code", { code }, r1.cookies.join("; "))).statut).toBe(200);
    const r2 = await connexionMdp();
    expect((await appel("/two-factor/verify-backup-code", { code }, r2.cookies.join("; "))).statut).toBeGreaterThanOrEqual(400);
  });
});

describe("verrouillage progressif (SEC-03)", () => {
  it("6e tentative avec le bon mot de passe refusée ; acceptée après 15 min ; journal tenu", async () => {
    for (let i = 0; i < 5; i++) expect((await connexionMdp("mauvais mot de passe !")).statut).toBe(401);
    const bloquee = await connexionMdp();
    expect(bloquee.statut).toBe(429);
    expect(bloquee.json?.message).toMatch(/Réessayez dans 15 min/);
    // 15 min simulées : l'échéance du blocage passe dans le passé.
    await b.db.update(verrou).set({ bloqueJusqua: new Date(Date.now() - 1000) }).where(eq(verrou.cle, `mdp:${EMAIL}`));
    reinitialiserLimitesConnexion();
    expect((await connexionMdp()).json?.twoFactorRedirect).toBe(true);
    const journal = (await b.db.select().from(journalConnexion)).map((j) => j.evenement);
    expect(journal).toEqual(expect.arrayContaining(["echec_mot_de_passe", "blocage", "tentative_bloquee", "mot_de_passe_valide"]));
    expect(JSON.stringify(await b.db.select().from(journalConnexion))).not.toContain("mauvais mot de passe");
  });
  it("blocage suivant : 30 min", async () => {
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 5; i++) await connexionMdp("faux faux faux faux");
      if (k === 0) await b.db.update(verrou).set({ bloqueJusqua: new Date(Date.now() - 1000) }).where(eq(verrou.cle, `mdp:${EMAIL}`));
      reinitialiserLimitesConnexion();
    }
    const [v] = await b.db.select().from(verrou).where(eq(verrou.cle, `mdp:${EMAIL}`));
    expect(v?.niveau).toBe(2);
    const minutes = Math.round(((v?.bloqueJusqua?.getTime() ?? 0) - Date.now()) / 60_000);
    expect(minutes).toBe(30);
  });
  it("10 tentatives échouées par IP en 15 min", async () => {
    for (let i = 0; i < 10; i++) await appel("/sign-in/email", { email: `x${i}@exemple.test`, password: "abcdefghijkl" });
    expect((await connexionMdp()).statut).toBe(429);
  });
});
