import { and, asc, desc, eq, gt, gte, lt, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import type { Base } from "@/db/client";
import { evenement, validation } from "@/db/schema";
import { deriver } from "@/lib/etat";
import { projetsDepuis } from "@/lib/projets";
import type { EvenementVu, Instantane, ValidationVue } from "@/lib/types";
import { IDS_AGENTS, POLES, TYPES_EVENEMENT, type AgentId } from "@/lib/usine";
import { anomaliesOuvertes } from "./anomalies";
import { versEvenementVu, versValidationVue } from "./vues";

const JOUR = 24 * 3600_000;

/** SEC-18 : filtres validés par Zod avant toute requête. */
export const schemaFiltres = z
  .object({
    pole: z.enum(POLES).optional(),
    projet: z.string().regex(/^[a-z0-9-]{2,40}$/).optional(),
    type: z.enum(TYPES_EVENEMENT).optional(),
    agent: z.enum(IDS_AGENTS).optional(),
    avant: z.iso.datetime({ offset: true }).optional(),
  })
  .strict();
export type Filtres = z.infer<typeof schemaFiltres>;

function conditions(f: Filtres): SQL[] {
  const c: SQL[] = [gt(evenement.recuLe, new Date(Date.now() - 90 * JOUR))];
  if (f.pole) c.push(eq(evenement.pole, f.pole));
  if (f.projet) c.push(eq(evenement.projet, f.projet));
  if (f.type) c.push(eq(evenement.type, f.type));
  if (f.agent) c.push(eq(evenement.agent, f.agent));
  if (f.avant) c.push(lt(evenement.recuLe, new Date(f.avant)));
  return c;
}

export async function lireFil(db: Base, f: Filtres, limite = 50): Promise<{ evenements: EvenementVu[]; plusAnciens: boolean }> {
  const lignes = await db
    .select()
    .from(evenement)
    .where(and(...conditions(f)))
    .orderBy(desc(evenement.recuLe), desc(evenement.seq))
    .limit(limite + 1);
  return { evenements: lignes.slice(0, limite).map(versEvenementVu), plusAnciens: lignes.length > limite };
}

async function validationsVisibles(db: Base): Promise<ValidationVue[]> {
  const lignes = await db
    .select()
    .from(validation)
    .where(or(eq(validation.statut, "attente"), gt(validation.resolueLe, new Date(Date.now() - JOUR))))
    .orderBy(asc(validation.demandeeLe));
  return lignes.map(versValidationVue);
}

/** Instantané pour le premier affichage et la reprise après coupure du direct. */
export async function lireInstantane(db: Base): Promise<Instantane> {
  // État : 7 jours d'événements dans l'ordre de réception (un agent au travail depuis hier reste au travail).
  const historique = await db
    .select()
    .from(evenement)
    .where(gt(evenement.recuLe, new Date(Date.now() - 7 * JOUR)))
    .orderBy(asc(evenement.recuLe), asc(evenement.seq))
    .limit(20_000);
  const vus = historique.map(versEvenementVu);
  const fil = await lireFil(db, {}, 200);
  return {
    projets: projetsDepuis(vus),
    genereLe: new Date().toISOString(),
    evenements: fil.evenements,
    plusAnciens: fil.plusAnciens,
    etats: deriver(vus),
    validations: await validationsVisibles(db),
    anomalies: await anomaliesOuvertes(db),
  };
}

/** Étape de chaque projet : pôle du circuit de sa dernière tâche démarrée. Partagé avec le navigateur. */

const totalTokens = sql<number>`coalesce(sum(coalesce(${evenement.tokensEntree},0) + coalesce(${evenement.tokensSortie},0) + coalesce(${evenement.tokensCache},0)),0)::bigint`;

function debutDuJour(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export interface FicheAgent {
  actions: EvenementVu[];
  tokens: { projet: string | null; jour: number; semaine: number }[];
}

/** US3, US7 : 10 dernières actions et tokens (somme exacte des événements sur la période écrite). */
export async function lireFicheAgent(db: Base, agent: AgentId): Promise<FicheAgent> {
  const actions = await db.select().from(evenement).where(eq(evenement.agent, agent)).orderBy(desc(evenement.recuLe), desc(evenement.seq)).limit(10);
  const parProjet = async (depuis: Date) =>
    db
      .select({ projet: evenement.projet, n: totalTokens })
      .from(evenement)
      .where(and(eq(evenement.agent, agent), gte(evenement.horodatage, depuis)))
      .groupBy(evenement.projet);
  const jour = await parProjet(debutDuJour());
  const semaine = await parProjet(new Date(Date.now() - 7 * JOUR));
  const projets = new Set([...jour, ...semaine].map((r) => r.projet));
  const tokens = [...projets].map((p) => ({
    projet: p,
    jour: Number(jour.find((r) => r.projet === p)?.n ?? 0),
    semaine: Number(semaine.find((r) => r.projet === p)?.n ?? 0),
  }));
  return { actions: actions.map(versEvenementVu), tokens: tokens.filter((t) => t.jour > 0 || t.semaine > 0) };
}

export interface FicheProjet {
  projet: string;
  etapes: { pole: string; atteinteLe: string }[];
  tokens: { agent: AgentId; jour: number; total: number }[];
  validations: ValidationVue[];
}

const POLES_CIRCUIT = ["Produit", "Design", "Ingénierie", "Sécurité", "Qualité", "Mise en ligne"];

/** US6 : étape = premier passage de chaque pôle du circuit ; tokens par agent. */
export async function lireFicheProjet(db: Base, projet: string): Promise<FicheProjet> {
  const premiers = await db
    .select({ pole: evenement.pole, quand: sql<Date>`min(${evenement.horodatage})` })
    .from(evenement)
    .where(and(eq(evenement.projet, projet), eq(evenement.type, "tache_demarree")))
    .groupBy(evenement.pole);
  const etapes = premiers
    .filter((p) => POLES_CIRCUIT.includes(p.pole))
    .map((p) => ({ pole: p.pole, atteinteLe: new Date(p.quand).toISOString() }))
    .sort((a, b) => POLES_CIRCUIT.indexOf(a.pole) - POLES_CIRCUIT.indexOf(b.pole));
  const jour = await db.select({ agent: evenement.agent, n: totalTokens }).from(evenement).where(and(eq(evenement.projet, projet), gte(evenement.horodatage, debutDuJour()))).groupBy(evenement.agent);
  const total = await db.select({ agent: evenement.agent, n: totalTokens }).from(evenement).where(eq(evenement.projet, projet)).groupBy(evenement.agent);
  const tokens = total
    .map((t) => ({ agent: t.agent as AgentId, total: Number(t.n), jour: Number(jour.find((j) => j.agent === t.agent)?.n ?? 0) }))
    .filter((t) => t.total > 0);
  const validations = (await db.select().from(validation).where(and(eq(validation.projet, projet), eq(validation.statut, "attente")))).map(versValidationVue);
  return { projet, etapes, tokens, validations };
}
