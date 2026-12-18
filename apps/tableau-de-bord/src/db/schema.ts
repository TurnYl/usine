import { sql } from "drizzle-orm";
import { boolean, index, integer, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const horodatage = (nom: string) => timestamp(nom, { withTimezone: true, mode: "date" });

// ---------- Better Auth (compte unique) ----------
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: horodatage("created_at").notNull().defaultNow(),
  updatedAt: horodatage("updated_at").notNull().defaultNow(),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: horodatage("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: horodatage("created_at").notNull().defaultNow(),
    updatedAt: horodatage("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: horodatage("access_token_expires_at"),
  refreshTokenExpiresAt: horodatage("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: horodatage("created_at").notNull().defaultNow(),
  updatedAt: horodatage("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: horodatage("expires_at").notNull(),
  createdAt: horodatage("created_at").notNull().defaultNow(),
  updatedAt: horodatage("updated_at").notNull().defaultNow(),
});

export const twoFactor = pgTable(
  "two_factor",
  {
    id: text("id").primaryKey(),
    secret: text("secret").notNull(),
    backupCodes: text("backup_codes").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    verified: boolean("verified").default(true),
    failedVerificationCount: integer("failed_verification_count").default(0),
    lockedUntil: horodatage("locked_until"),
  },
  (t) => [index("two_factor_user_idx").on(t.userId), index("two_factor_secret_idx").on(t.secret)],
);

// ---------- Usine ----------
/** Événements reçus des relais (SEC-06 : le kid est stocké avec chaque événement). Purge à 90 jours. */
export const evenement = pgTable(
  "evenement",
  {
    id: uuid("id").primaryKey(),
    type: text("type").notNull(),
    agent: text("agent").notNull(),
    pole: text("pole").notNull(),
    session: uuid("session").notNull(),
    seq: integer("seq").notNull(),
    projet: text("projet"),
    outil: text("outil"),
    objet: text("objet"),
    reference: text("reference"),
    tokensEntree: integer("tokens_entree"),
    tokensSortie: integer("tokens_sortie"),
    tokensCache: integer("tokens_cache"),
    horodatage: horodatage("horodatage").notNull(),
    recuLe: horodatage("recu_le").notNull().defaultNow(),
    kid: text("kid").notNull(),
    /** SEC-28 : accepté mais invraisemblable ; motif énuméré, jamais fondu dans les autres. */
    suspect: text("suspect"),
  },
  (t) => [
    index("evenement_recu_idx").on(t.recuLe),
    index("evenement_agent_idx").on(t.agent, t.recuLe),
    index("evenement_projet_idx").on(t.projet, t.recuLe),
    index("evenement_session_idx").on(t.session, t.recuLe),
    index("evenement_kid_type_idx").on(t.kid, t.type, t.recuLe),
  ],
);

/** Anti-rejeu (SEC-07) : un nonce par kid, gardé 15 min. */
export const nonce = pgTable(
  "nonce",
  {
    kid: text("kid").notNull(),
    nonce: uuid("nonce").notNull(),
    recuLe: horodatage("recu_le").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.kid, t.nonce] }), index("nonce_recu_idx").on(t.recuLe)],
);

/** État par relais : dernier seq vu (SEC-07) et dernier battement (SEC-30, relais muet). */
export const relais = pgTable("relais", {
  kid: text("kid").primaryKey(),
  dernierSeq: integer("dernier_seq").notNull().default(0),
  dernierBattement: horodatage("dernier_battement"),
  muetSignale: boolean("muet_signale").notNull().default(false),
});

/** SEC-27 : une session = un agent, fixé par son premier événement. Tâche ouverte pour SEC-28. */
export const sessionAgent = pgTable(
  "session_agent",
  {
    session: uuid("session").primaryKey(),
    agent: text("agent").notNull(),
    kid: text("kid").notNull(),
    creeLe: horodatage("cree_le").notNull().defaultNow(),
    tacheOuverte: boolean("tache_ouverte").notNull().default(false),
  },
  (t) => [index("session_agent_kid_idx").on(t.kid, t.creeLe)],
);

/** SEC-30 : anomalies, motif énuméré, aucun texte libre d'événement. Acquittées par Anthony seul. 90 jours. */
export const anomalie = pgTable(
  "anomalie",
  {
    id: serial("id").primaryKey(),
    quand: horodatage("quand").notNull().defaultNow(),
    kid: text("kid"),
    agent: text("agent"),
    motif: text("motif").notNull(),
    evenementId: uuid("evenement_id"),
    vuLe: horodatage("vu_le"),
  },
  (t) => [index("anomalie_quand_idx").on(t.quand), index("anomalie_vu_idx").on(t.vuLe)],
);

/** Demandes de validation (SEC-10) : jamais supprimées par un événement, seulement « résolues ». */
export const validation = pgTable(
  "validation",
  {
    id: uuid("id").primaryKey(),
    reference: text("reference").notNull(),
    projet: text("projet"),
    agent: text("agent").notNull(),
    objet: text("objet"),
    demandeeLe: horodatage("demandee_le").notNull(),
    statut: text("statut", { enum: ["attente", "resolue"] }).notNull().default("attente"),
    resolueLe: horodatage("resolue_le"),
    resoluePar: text("resolue_par"),
  },
  (t) => [
    uniqueIndex("validation_attente_unique").on(t.reference).where(sql`statut = 'attente'`),
    index("validation_statut_idx").on(t.statut, t.demandeeLe),
  ],
);

/** Journal de connexion (SEC-03) : jamais de secret saisi. Purge à 90 jours. */
export const journalConnexion = pgTable(
  "journal_connexion",
  {
    id: serial("id").primaryKey(),
    quand: horodatage("quand").notNull().defaultNow(),
    evenement: text("evenement").notNull(),
    ip: text("ip"),
    navigateur: text("navigateur"),
  },
  (t) => [index("journal_quand_idx").on(t.quand)],
);

/** Compteurs de verrouillage progressif (SEC-03). */
export const verrou = pgTable("verrou", {
  cle: text("cle").primaryKey(),
  echecs: integer("echecs").notNull().default(0),
  debutFenetre: horodatage("debut_fenetre").notNull(),
  niveau: integer("niveau").notNull().default(0),
  bloqueJusqua: horodatage("bloque_jusqua"),
  dernierBlocage: horodatage("dernier_blocage"),
});

/** Notifications « validation en attente » au gabarit fixe (SEC-20). */
export const notification = pgTable("notification", {
  id: serial("id").primaryKey(),
  creeLe: horodatage("cree_le").notNull().defaultNow(),
  texte: text("texte").notNull(),
});
