import { randomBytes, randomInt } from "node:crypto";
import { symmetricEncrypt } from "better-auth/crypto";
import { sql } from "drizzle-orm";
import type { Base } from "@/db/client";
import { twoFactor, user } from "@/db/schema";
import { creerAuth, hacherCodeSecours } from "./auth";
import { uriTotp } from "./totp";

const CARACTERES = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const aleatoire = (n: number) => Array.from({ length: n }, () => CARACTERES[randomInt(CARACTERES.length)]).join("");

export interface CompteCree {
  secretTotp: string;
  uri: string;
  codesSecours: string[];
}

/** SEC-01, SEC-02 : compte unique, TOTP actif d'emblée, 10 codes de secours stockés hachés. */
export async function creerCompteUnique(db: Base, email: string, motDePasse: string): Promise<CompteCree> {
  const [n] = await db.select({ n: sql<number>`count(*)::int` }).from(user);
  if ((n?.n ?? 0) > 0) throw new Error("Un compte existe déjà : l'usine n'a qu'un compte.");
  if (motDePasse.length < 12) throw new Error("Mot de passe trop court (12 caractères au moins).");
  const auth = creerAuth(db);
  const ctx = await auth.$context;
  const u = await ctx.internalAdapter.createUser({ email: email.trim().toLowerCase(), name: "Anthony", emailVerified: true }, { method: "admin" });
  await ctx.internalAdapter.linkAccount({ userId: u.id, providerId: "credential", accountId: u.id, password: await ctx.password.hash(motDePasse) });
  const secretTotp = randomBytes(24).toString("base64url").slice(0, 32);
  const codesSecours = Array.from({ length: 10 }, () => `${aleatoire(5)}-${aleatoire(5)}`);
  await db.insert(twoFactor).values({
    id: aleatoire(32),
    userId: u.id,
    secret: await symmetricEncrypt({ key: ctx.secretConfig, data: secretTotp }),
    backupCodes: JSON.stringify(codesSecours.map((c) => hacherCodeSecours(c))),
    verified: true,
  });
  await db.update(user).set({ twoFactorEnabled: true }).where(sql`${user.id} = ${u.id}`);
  return { secretTotp, uri: uriTotp(secretTotp, u.email), codesSecours };
}
