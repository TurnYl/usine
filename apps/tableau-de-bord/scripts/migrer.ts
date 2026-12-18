// Migrations PostgreSQL avec le rôle propriétaire (droits DDL), jamais avec le rôle de l'application (SEC-18).
// PGlite est migré à l'ouverture par l'application : ce script ne sert qu'à PostgreSQL.
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL_MIGRATION || process.env.DATABASE_URL || "";
if (!/^postgres(ql)?:\/\//.test(url)) {
  console.error("DATABASE_URL_MIGRATION (ou DATABASE_URL) doit être une URL postgres:// ; PGlite se migre seul.");
  process.exit(1);
}
const client = postgres(url, { max: 1 });
await migrate(drizzle(client), { migrationsFolder: "drizzle" });
await client.end();
console.log("Migrations appliquées.");
