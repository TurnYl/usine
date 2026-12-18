import { randomUUID } from "node:crypto";
import { appendFile } from "node:fs/promises";
import { and, eq, gt, sql } from "drizzle-orm";
import {
  CHEMIN_INGESTION,
  FENETRE_HORODATAGE_S,
  RE_UUID,
  TAILLE_MAX_CORPS,
  contientSecret,
  verifierSignature,
} from "../../protocole/commun.mjs";
import type { Base } from "@/db/client";
import { evenement, nonce, notification, relais, sessionAgent, validation } from "@/db/schema";
import { env } from "@/env";
import { depotDe } from "@/lib/liens";
import {
  AGENTS_AVEC_REFERENCE,
  MATRICE_ROLES,
  poleDe,
  type AgentId,
  type MotifAnomalie,
  type MotifSuspect,
  type TypeEvenement,
} from "@/lib/usine";
import { signalerAnomalie } from "./anomalies";
import { cleDuRelais } from "./cles";
import { diffuser } from "./diffusion";
import { FenetreGlissante, Seau } from "./limiteur";
import { estBattement, schemaCorps, type CorpsEvenement } from "./schema-evenement";
import { versEvenementVu, versValidationVue } from "./vues";

export interface RequeteIngestion {
  methode: string;
  chemin: string;
  entetes: Headers;
  corps: Uint8Array;
}
export interface ReponseIngestion {
  statut: number;
  corps: { ok: true } | { erreur: string };
}

const ok = (statut = 202): ReponseIngestion => ({ statut, corps: { ok: true } });
const refus = (statut: number, erreur: string): ReponseIngestion => ({ statut, corps: { erreur } });

// Limites (SEC-15, SEC-29), en mémoire du processus serveur.
const limites = {
  global: new FenetreGlissante(60_000, 1000),
  parKid: new FenetreGlissante(60_000, 300),
  rafaleKid: new Seau(60, 300),
  parAgent: new FenetreGlissante(60_000, 60),
};
export function reinitialiserLimites(): void {
  for (const l of Object.values(limites)) l.vider();
}

/** Les événements sont traités un par un : l'ordre de `seq` et les règles de session restent cohérents. */
let file: Promise<unknown> = Promise.resolve();
export function ingerer(db: Base, req: RequeteIngestion, maintenant = new Date()): Promise<ReponseIngestion> {
  const suite = file.then(() => traiter(db, req, maintenant));
  file = suite.catch(() => undefined);
  return suite;
}

async function traiter(db: Base, req: RequeteIngestion, maintenant: Date): Promise<ReponseIngestion> {
  const t = maintenant.getTime();
  if (req.methode !== "POST" || req.chemin !== CHEMIN_INGESTION) return refus(404, "introuvable");
  if (req.corps.byteLength > TAILLE_MAX_CORPS) return refus(413, "trop_grand");
  // SEC-06 : la route n'accepte pas de session de navigateur.
  if (req.entetes.has("cookie")) return refus(401, "non_autorise");
  if (!limites.global.accepter("tous", t)) return refus(429, "debit");

  const kid = req.entetes.get("x-usine-kid") ?? "";
  const horodatage = req.entetes.get("x-usine-horodatage") ?? "";
  const nonceRecu = req.entetes.get("x-usine-nonce") ?? "";
  const signature = req.entetes.get("x-usine-signature") ?? "";
  if (!/^[a-z0-9][a-z0-9-]{2,62}$/.test(kid) || !/^[0-9]{1,12}$/.test(horodatage) || !RE_UUID.test(nonceRecu)) {
    return refus(401, "non_autorise");
  }

  // 1. Signature Ed25519 sur le corps brut, avant tout parsing (SEC-06).
  const cle = cleDuRelais(env().CHEMIN_CLES_PUBLIQUES, kid);
  if (cle.etat !== "active") {
    await signalerAnomalie(db, { kid, motif: cle.etat === "revoquee" ? "cle_revoquee" : "cle_inconnue" }, maintenant);
    return refus(401, "non_autorise");
  }
  const parties = { methode: req.methode, chemin: req.chemin, horodatage, nonce: nonceRecu, corps: req.corps };
  if (!verifierSignature(cle.cle, parties, signature)) {
    await signalerAnomalie(db, { kid, motif: "signature_invalide" }, maintenant);
    return refus(401, "non_autorise");
  }
  // 2. Fraîcheur (SEC-07).
  if (Math.abs(t / 1000 - Number(horodatage)) > FENETRE_HORODATAGE_S) return refus(401, "perime");
  // 3. Débit par relais (SEC-15).
  if (!limites.parKid.accepter(kid, t) || !limites.rafaleKid.accepter(kid, t)) {
    await signalerAnomalie(db, { kid, motif: "debit_depasse" }, maintenant);
    return refus(429, "debit");
  }
  // 4. Nonce unique par kid (SEC-07).
  const insere = await db
    .insert(nonce)
    .values({ kid, nonce: nonceRecu, recuLe: maintenant })
    .onConflictDoNothing()
    .returning({ nonce: nonce.nonce });
  if (insere.length === 0) return refus(409, "rejeu");

  // 5. JSON et séquence (SEC-07) : seq posée par le relais, strictement croissante.
  let brut: unknown;
  try {
    brut = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(req.corps));
  } catch {
    return refus(400, "json");
  }
  const seq = (brut as { seq?: unknown } | null)?.seq;
  if (!Number.isSafeInteger(seq) || (seq as number) < 1) return refus(400, "schema");
  const [etatRelais] = await db.select().from(relais).where(eq(relais.kid, kid));
  const dernier = etatRelais?.dernierSeq ?? 0;
  if ((seq as number) <= dernier) return refus(409, "seq");
  if (etatRelais && (seq as number) > dernier + 1) {
    await signalerAnomalie(db, { kid, motif: "evenements_manquants" }, maintenant);
  }
  await db
    .insert(relais)
    .values({ kid, dernierSeq: seq as number })
    .onConflictDoUpdate({ target: relais.kid, set: { dernierSeq: seq as number } });

  // 6. Schéma strict (SEC-12).
  const analyse = schemaCorps.safeParse(brut);
  if (!analyse.success) return refus(400, "schema");
  const corps = analyse.data;
  const instant = new Date(corps.horodatage);
  // L'instant de l'événement peut venir de la file du relais (24 h au plus) ; jamais du futur.
  if (instant.getTime() > t + FENETRE_HORODATAGE_S * 1000 || instant.getTime() < t - 25 * 3600_000) {
    return refus(400, "horodatage");
  }

  if (estBattement(corps)) {
    await db.update(relais).set({ dernierBattement: maintenant, muetSignale: false }).where(eq(relais.kid, kid));
    return ok();
  }
  return accepterEvenement(db, kid, corps, maintenant);
}

async function accepterEvenement(db: Base, kid: string, e: CorpsEvenement, maintenant: Date): Promise<ReponseIngestion> {
  const t = maintenant.getTime();
  const anomalieDe = (motif: MotifAnomalie, evenementId?: string) =>
    signalerAnomalie(db, { kid, agent: e.agent, motif, evenementId: evenementId ?? null }, maintenant);

  // Second filtre de secrets (SEC-12) : rejet, jamais de journal du contenu.
  if (e.objet !== undefined && contientSecret(e.objet)) {
    await anomalieDe("secret_detecte");
    return refus(422, "secret");
  }
  // Liste blanche des dépôts (SEC-19).
  if (e.reference?.startsWith("github:") && !env().DEPOTS_GITHUB.includes(depotDe(e.reference) ?? "")) {
    return refus(400, "reference");
  }
  const deja = await db.select({ id: evenement.id }).from(evenement).where(eq(evenement.id, e.id));
  if (deja.length > 0) return refus(409, "doublon");

  // Quotas par agent (SEC-29).
  if (!limites.parAgent.accepter(`${kid}|${e.agent}`, t)) {
    await anomalieDe("quota_depasse");
    return refus(429, "quota");
  }
  if (e.type === "validation_demandee") {
    const [n] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(evenement)
      .where(and(eq(evenement.kid, kid), eq(evenement.type, "validation_demandee"), gt(evenement.recuLe, new Date(t - 3600_000))));
    if ((n?.n ?? 0) >= 10) {
      await anomalieDe("quota_depasse");
      return refus(429, "quota");
    }
  }

  // Cohérence (SEC-27) : pôle, session liée à un agent, matrice des rôles.
  if (poleDe(e.agent) !== e.pole) {
    await anomalieDe("pole_incoherent");
    return refus(422, "pole");
  }
  const autorises = MATRICE_ROLES[e.type as TypeEvenement];
  if ((autorises && !autorises.includes(e.agent)) || (e.reference && !AGENTS_AVEC_REFERENCE.includes(e.agent))) {
    await anomalieDe("role_non_autorise");
    return refus(422, "role");
  }
  const [sess] = await db.select().from(sessionAgent).where(eq(sessionAgent.session, e.session));
  if (sess && sess.agent !== e.agent) {
    await anomalieDe("session_autre_agent");
    return refus(422, "session");
  }
  if (!sess) {
    const [n] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(sessionAgent)
      .where(and(eq(sessionAgent.kid, kid), gt(sessionAgent.creeLe, new Date(t - 3600_000))));
    if ((n?.n ?? 0) >= 20) {
      await anomalieDe("quota_depasse");
      return refus(429, "quota");
    }
  }

  // SEC-10 : une résolution sans demande en attente est refusée.
  let demande: typeof validation.$inferSelect | undefined;
  if (e.type === "validation_resolue") {
    [demande] = await db
      .select()
      .from(validation)
      .where(and(eq(validation.reference, e.reference!), eq(validation.statut, "attente")));
    if (!demande) return refus(422, "sans_demande");
  }
  if (e.type === "validation_demandee") {
    const enAttente = await db
      .select({ id: validation.id })
      .from(validation)
      .where(and(eq(validation.reference, e.reference!), eq(validation.statut, "attente")));
    if (enAttente.length > 0) return refus(409, "demande_existante");
  }

  // Transitions plausibles (SEC-28) : accepté mais marqué « suspect ».
  const tacheOuverte = sess?.tacheOuverte ?? false;
  let suspect: MotifSuspect | null = null;
  if (["outil_utilise", "livrable_produit", "blocage", "validation_demandee", "veto"].includes(e.type) && !tacheOuverte) {
    suspect = "hors_tache";
  } else if (e.type === "tache_demarree" && tacheOuverte) {
    suspect = "tache_deja_ouverte";
  } else if (demande && e.agent !== demande.agent && e.agent !== "directeur-general") {
    suspect = "resolution_par_tiers";
  }
  if (!suspect && e.tokens) {
    const [s] = await db
      .select({
        n: sql<number>`coalesce(sum(coalesce(${evenement.tokensEntree},0) + coalesce(${evenement.tokensSortie},0) + coalesce(${evenement.tokensCache},0)),0)::bigint`,
      })
      .from(evenement)
      .where(and(eq(evenement.session, e.session), gt(evenement.recuLe, new Date(t - 3600_000))));
    const total = Number(s?.n ?? 0) + (e.tokens.entree ?? 0) + (e.tokens.sortie ?? 0) + (e.tokens.cache ?? 0);
    if (total > 5_000_000) suspect = "tokens_excessifs";
  }

  const nouvelleTache = e.type === "tache_demarree" ? true : e.type === "tache_terminee" ? false : tacheOuverte;
  const [ligne] = await db
    .insert(evenement)
    .values({
      id: e.id,
      type: e.type,
      agent: e.agent,
      pole: e.pole,
      session: e.session,
      seq: e.seq,
      projet: e.projet ?? null,
      outil: e.outil ?? null,
      objet: e.objet ?? null,
      reference: e.reference ?? null,
      tokensEntree: e.tokens?.entree ?? null,
      tokensSortie: e.tokens?.sortie ?? null,
      tokensCache: e.tokens?.cache ?? null,
      horodatage: new Date(e.horodatage),
      recuLe: maintenant,
      kid,
      suspect,
    })
    .returning();
  await db
    .insert(sessionAgent)
    .values({ session: e.session, agent: e.agent, kid, creeLe: maintenant, tacheOuverte: nouvelleTache })
    .onConflictDoUpdate({ target: sessionAgent.session, set: { tacheOuverte: nouvelleTache } });

  if (suspect) await anomalieDe(suspect === "tokens_excessifs" ? "tokens_excessifs" : "transition_suspecte", e.id);
  if (ligne) diffuser({ genre: "evenement", evenement: versEvenementVu(ligne) });

  if (e.type === "validation_demandee") {
    const [v] = await db
      .insert(validation)
      .values({
        id: randomUUID(),
        reference: e.reference!,
        projet: e.projet ?? null,
        agent: e.agent,
        objet: e.objet ?? null,
        demandeeLe: new Date(e.horodatage),
      })
      .returning();
    if (v) diffuser({ genre: "validation", validation: versValidationVue(v) });
    await notifier(db, e.agent, e.projet ?? null, e.reference!);
  }
  if (demande) {
    const [v] = await db
      .update(validation)
      .set({ statut: "resolue", resolueLe: maintenant, resoluePar: e.agent })
      .where(eq(validation.id, demande.id))
      .returning();
    if (v) diffuser({ genre: "validation", validation: versValidationVue(v) });
  }
  return ok();
}

/** SEC-20 : gabarit fixe, aucun texte libre d'événement. */
export function texteNotification(agent: AgentId, projet: string | null, reference: string): string {
  const genre = agent === "responsable-ops" ? "mise en ligne" : "point d'étape";
  return `Validation en attente : ${genre}, projet ${projet ?? "sans projet"}, ${reference}. Information seulement, ce n'est pas un accord d'Anthony.`;
}

async function notifier(db: Base, agent: AgentId, projet: string | null, reference: string): Promise<void> {
  const texte = texteNotification(agent, projet, reference);
  await db.insert(notification).values({ texte });
  const chemin = env().CHEMIN_NOTIFICATIONS;
  if (chemin) {
    try {
      await appendFile(chemin, JSON.stringify({ quand: new Date().toISOString(), texte }) + "\n", { mode: 0o600 });
    } catch {
      console.warn("[notification] écriture impossible");
    }
  }
}
