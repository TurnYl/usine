import { z } from "zod";

/** Variables d'environnement, validées au démarrage (instrumentation.ts) et à la première lecture. */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z
    .string()
    .min(1)
    .refine((v) => /^(postgres(ql)?:\/\/|pglite:)/.test(v), "postgres://… ou pglite:…"),
  DATABASE_URL_MIGRATION: z.string().optional(),
  BETTER_AUTH_SECRET: z.string().min(32, "32 caractères au moins"),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  /** Fichier JSON des clés PUBLIQUES Ed25519 des relais (SEC-06, SEC-22). Aucune clé privée côté serveur. */
  CHEMIN_CLES_PUBLIQUES: z.string().min(1),
  DEPOTS_GITHUB: z
    .string()
    .default("")
    .transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean))
    .pipe(z.array(z.string().regex(/^[A-Za-z0-9_.-]{1,39}\/[A-Za-z0-9_.-]{1,100}$/))),
  ESPACE_LINEAR: z
    .string()
    .default("")
    .pipe(z.union([z.literal(""), z.string().regex(/^[a-z0-9-]{2,40}$/)])),
  CHEMIN_NOTIFICATIONS: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

let cache: Env | undefined;

export function env(): Env {
  if (cache) return cache;
  const resultat = schema.safeParse(process.env);
  if (!resultat.success) {
    const champs = resultat.error.issues.map((i) => i.path.join(".")).join(", ");
    // Ne jamais afficher les valeurs : seulement les noms des variables fautives.
    throw new Error(`Variables d'environnement invalides : ${champs}`);
  }
  cache = resultat.data;
  return cache;
}

/** Pour les tests. */
export function reinitialiserEnv(): void {
  cache = undefined;
}
