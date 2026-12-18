import path from "node:path";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import postgres from "postgres";
import * as schema from "./schema";

export type Base = PgDatabase<PgQueryResultHKT, typeof schema>;

const g = globalThis as unknown as { __usineBase?: Promise<Base> };

const DOSSIER_MIGRATIONS = path.join(process.cwd(), "drizzle");

/**
 * Base PGlite (fichier local ou mémoire), migrée à l'ouverture. Réservée au développement, aux tests et à la
 * démonstration sur données fictives (SEC-26) : la base réelle est un PostgreSQL sous son propre compte.
 */
export async function ouvrirPglite(cible: string): Promise<Base> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const client = cible === "memoire" ? new PGlite() : new PGlite(path.resolve(cible));
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: DOSSIER_MIGRATIONS });
  return db as unknown as Base;
}

/** Base de l'application. Les tests injectent une base avec definirBase(). */
export function base(): Promise<Base> {
  if (g.__usineBase) return g.__usineBase;
  const url = process.env.DATABASE_URL ?? "";
  if (url.startsWith("pglite:")) {
    g.__usineBase = ouvrirPglite(url.slice("pglite:".length) || "memoire");
  } else if (/^postgres(ql)?:\/\//.test(url)) {
    const client = postgres(url, { max: 10, prepare: true });
    g.__usineBase = Promise.resolve(drizzlePg(client, { schema }) as unknown as Base);
  } else {
    throw new Error("DATABASE_URL doit être une URL postgres:// ou pglite:<dossier>.");
  }
  return g.__usineBase;
}

export function definirBase(b: Base | undefined): void {
  g.__usineBase = b ? Promise.resolve(b) : undefined;
}

export { schema };
