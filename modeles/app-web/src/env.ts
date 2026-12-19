import { z } from "zod";

/** Variables d'environnement, validées au démarrage (instrumentation.ts). Ajouter chaque nouvelle variable ici. */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.url().default("http://localhost:3000"),
});

export type Env = z.infer<typeof schema>;
let cache: Env | undefined;

export function env(source: NodeJS.ProcessEnv = process.env): Env {
  if (cache && source === process.env) return cache;
  const resultat = schema.safeParse(source);
  if (!resultat.success) {
    // Ne jamais afficher les valeurs : seulement les noms des variables fautives.
    throw new Error(`Variables d'environnement invalides : ${resultat.error.issues.map((i) => i.path.join(".")).join(", ")}`);
  }
  if (source === process.env) cache = resultat.data;
  return resultat.data;
}
