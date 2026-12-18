import { createHmac } from "node:crypto";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { twoFactor } from "better-auth/plugins/two-factor";
import { eq } from "drizzle-orm";
import { base, type Base } from "@/db/client";
import * as schema from "@/db/schema";
import { env } from "@/env";
import { FenetreGlissante } from "./limiteur";

export const NOM_COOKIE_SESSION = "__Host-usine-session";
const QUINZE_MIN = 15 * 60_000;
const PLAFOND_BLOCAGE = 24 * 3600_000;

/** SEC-02 : codes de secours stockés hachés (HMAC avec le secret du serveur), jamais en clair ni chiffrés. */
export function hacherCodeSecours(code: string, secret = env().BETTER_AUTH_SECRET): string {
  return createHmac("sha256", secret).update(code.trim()).digest("hex");
}

const parIp = new FenetreGlissante(QUINZE_MIN, 10);
export function reinitialiserLimitesConnexion(): void {
  parIp.vider();
}

function ipDe(headers: Headers | undefined): string {
  const xff = headers?.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (xff || headers?.get("x-real-ip") || "local").slice(0, 64);
}

export async function journaliser(db: Base, evenement: string, headers?: Headers): Promise<void> {
  await db.insert(schema.journalConnexion).values({
    evenement,
    ip: headers ? ipDe(headers) : null,
    navigateur: headers?.get("user-agent")?.slice(0, 200) ?? null,
  });
}

/** SEC-03 : 5 échecs en 15 min → 15 min, puis 30, 60… plafond 24 h ; jamais définitif. */
export async function enregistrerEchec(db: Base, cle: string, maintenant = new Date()): Promise<Date | null> {
  const t = maintenant.getTime();
  const [v] = await db.select().from(schema.verrou).where(eq(schema.verrou.cle, cle));
  const dansFenetre = v && t - v.debutFenetre.getTime() < QUINZE_MIN;
  const echecs = dansFenetre ? v.echecs + 1 : 1;
  const debutFenetre = dansFenetre ? v.debutFenetre : maintenant;
  let niveau = v?.niveau ?? 0;
  let bloqueJusqua: Date | null = v?.bloqueJusqua ?? null;
  if (echecs >= 5) {
    niveau += 1;
    bloqueJusqua = new Date(t + Math.min(QUINZE_MIN * 2 ** (niveau - 1), PLAFOND_BLOCAGE));
  }
  const valeurs = { echecs: echecs >= 5 ? 0 : echecs, debutFenetre: echecs >= 5 ? maintenant : debutFenetre, niveau, bloqueJusqua };
  await db.insert(schema.verrou).values({ cle, ...valeurs }).onConflictDoUpdate({ target: schema.verrou.cle, set: valeurs });
  return echecs >= 5 ? bloqueJusqua : null;
}

export async function bloqueJusqua(db: Base, cle: string, maintenant = new Date()): Promise<Date | null> {
  const [v] = await db.select().from(schema.verrou).where(eq(schema.verrou.cle, cle));
  return v?.bloqueJusqua && v.bloqueJusqua > maintenant ? v.bloqueJusqua : null;
}

export async function effacerEchecs(db: Base, cle: string): Promise<void> {
  await db.delete(schema.verrou).where(eq(schema.verrou.cle, cle));
}

const ROUTES_SURVEILLEES = new Set(["/sign-in/email", "/two-factor/verify-totp", "/two-factor/verify-backup-code"]);

function cleVerrou(chemin: string, corps: unknown): string {
  if (chemin === "/sign-in/email") {
    const email = typeof (corps as { email?: unknown })?.email === "string" ? (corps as { email: string }).email : "";
    return `mdp:${email.trim().toLowerCase().slice(0, 200)}`;
  }
  // Compte unique : le second facteur a son propre compteur (SEC-03 : mot de passe et TOTP comptés à part).
  return "second-facteur";
}

function minutesRestantes(jusqua: Date): number {
  return Math.max(1, Math.ceil((jusqua.getTime() - Date.now()) / 60_000));
}

export function creerAuth(db: Base) {
  const e = env();
  return betterAuth({
    appName: "L'usine",
    secret: e.BETTER_AUTH_SECRET,
    baseURL: e.BETTER_AUTH_URL,
    basePath: "/api/auth",
    trustedOrigins: [new URL(e.BETTER_AUTH_URL).origin],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification, twoFactor: schema.twoFactor },
    }),
    // SEC-01 : aucune inscription ; le compte est créé par « pnpm compte:creer ».
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12, maxPasswordLength: 256 },
    // SEC-05 : durée absolue de 24 h, sans prolongation.
    session: { expiresIn: 24 * 3600, disableSessionRefresh: true, cookieCache: { enabled: false } },
    // Les routes de connexion ont leur propre verrouillage et leur limite par IP (SEC-03) ; la limite générale couvre le reste.
    rateLimit: {
      enabled: true,
      storage: "memory",
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/email": false,
        "/two-factor/verify-totp": false,
        "/two-factor/verify-backup-code": false,
      },
    },
    advanced: {
      useSecureCookies: false,
      defaultCookieAttributes: { sameSite: "lax", httpOnly: true, secure: true, path: "/" },
      cookies: { session_token: { name: NOM_COOKIE_SESSION } },
      ipAddress: { ipAddressHeaders: ["x-forwarded-for"] },
    },
    plugins: [
      twoFactor({
        issuer: "L'usine",
        // Le hachage est fait avant la vérification (hook « before ») : la liste stockée est déjà une liste de hachés.
        backupCodeOptions: {
          amount: 10,
          length: 10,
          storeBackupCodes: { encrypt: async (j: string) => j, decrypt: async (s: string) => s },
        },
        trustDeviceMaxAge: 1,
      }),
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-up/email") throw new APIError("FORBIDDEN", { message: "Inscription fermée." });
        if (!ROUTES_SURVEILLEES.has(ctx.path)) return;
        const headers = ctx.request?.headers ?? ctx.headers;
        const ip = ipDe(headers);
        // 10 tentatives échouées par IP en 15 min (les connexions réussies ne comptent pas).
        if (parIp.atteint(ip, Date.now())) {
          await journaliser(db, "blocage_ip", headers);
          throw new APIError("TOO_MANY_REQUESTS", { message: "Trop de tentatives. Réessayez dans 15 min.", code: "BLOQUE_15" });
        }
        const jusqua = await bloqueJusqua(db, cleVerrou(ctx.path, ctx.body));
        if (jusqua) {
          await journaliser(db, "tentative_bloquee", headers);
          const m = minutesRestantes(jusqua);
          throw new APIError("TOO_MANY_REQUESTS", { message: `Trop de tentatives. Réessayez dans ${m} min.`, code: `BLOQUE_${m}` });
        }
        // SEC-02 : jamais d'« appareil de confiance » ; codes de secours comparés hachés.
        if (ctx.path === "/two-factor/verify-backup-code") {
          const code = typeof ctx.body?.code === "string" ? ctx.body.code : "";
          return { context: { body: { ...ctx.body, code: hacherCodeSecours(code), trustDevice: false } } };
        }
        if (ctx.path === "/two-factor/verify-totp") return { context: { body: { ...ctx.body, trustDevice: false } } };
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (!ROUTES_SURVEILLEES.has(ctx.path)) return;
        const headers = ctx.request?.headers ?? ctx.headers;
        const retour = ctx.context.returned;
        const cle = cleVerrou(ctx.path, ctx.body);
        const echec = retour instanceof APIError || (retour instanceof Response && retour.status >= 400);
        if (echec) {
          if (retour instanceof APIError && retour.status === "TOO_MANY_REQUESTS") return;
          parIp.accepter(ipDe(headers), Date.now());
          const jusqua = await enregistrerEchec(db, cle);
          await journaliser(db, ctx.path === "/sign-in/email" ? "echec_mot_de_passe" : "echec_second_facteur", headers);
          if (jusqua) {
            await journaliser(db, "blocage", headers);
          }
          return;
        }
        await effacerEchecs(db, cle);
        await journaliser(db, ctx.path === "/sign-in/email" ? "mot_de_passe_valide" : "connexion", headers);
      }),
    },
  });
}

export type Auth = ReturnType<typeof creerAuth>;

const g = globalThis as unknown as { __usineAuth?: Promise<Auth> };
export function obtenirAuth(): Promise<Auth> {
  g.__usineAuth ??= base().then(creerAuth);
  return g.__usineAuth;
}
export function oublierAuth(): void {
  g.__usineAuth = undefined;
}

/**
 * SEC-04 : session vérifiée dans chaque route et chaque page serveur (pas seulement dans le proxy).
 * Session complète = second facteur validé (Better Auth n'ouvre la session qu'après le TOTP).
 */
export async function sessionValide(headers: Headers) {
  const auth = await obtenirAuth();
  const s = await auth.api.getSession({ headers, query: { disableCookieCache: true } });
  if (!s) return null;
  if (s.session.expiresAt.getTime() <= Date.now()) return null;
  if (!s.user.twoFactorEnabled) return null;
  return s;
}

/** SEC-05 : une écriture (POST) doit venir de l'origine de l'application. */
export function origineAutorisee(headers: Headers): boolean {
  const origine = headers.get("origin");
  if (origine === new URL(env().BETTER_AUTH_URL).origin) return true;
  // Formulaire de même origine avec Referrer-Policy no-referrer : le navigateur envoie « Origin: null ».
  // Sec-Fetch-Site ne peut pas être posé par une page : « same-origin » prouve la provenance.
  return (origine === null || origine === "null") && headers.get("sec-fetch-site") === "same-origin";
}
