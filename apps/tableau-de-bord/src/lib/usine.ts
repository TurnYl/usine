/** Structure de l'usine : Direction, 6 pôles, 16 agents (fiches de .claude/agents/). Ordre du circuit. */
export const POLES = ["Direction", "Produit", "Design", "Ingénierie", "Sécurité", "Qualité", "Mise en ligne"] as const;
export type Pole = (typeof POLES)[number];

export const AGENTS = [
  { id: "directeur-general", pole: "Direction" },
  { id: "responsable-amelioration-continue", pole: "Direction" },
  { id: "chef-produit", pole: "Produit" },
  { id: "directeur-artistique", pole: "Design" },
  { id: "gardien-originalite", pole: "Design" },
  { id: "designer-ui", pole: "Design" },
  { id: "directeur-technique", pole: "Ingénierie" },
  { id: "dev-front", pole: "Ingénierie" },
  { id: "dev-back", pole: "Ingénierie" },
  { id: "responsable-securite", pole: "Sécurité" },
  { id: "auditeur-code", pole: "Sécurité" },
  { id: "responsable-conformite", pole: "Sécurité" },
  { id: "pentesteur-applicatif", pole: "Sécurité" },
  { id: "pentesteur-systeme", pole: "Sécurité" },
  { id: "responsable-qualite", pole: "Qualité" },
  { id: "responsable-ops", pole: "Mise en ligne" },
] as const satisfies readonly { id: string; pole: Pole }[];

export type AgentId = (typeof AGENTS)[number]["id"];
export const IDS_AGENTS = AGENTS.map((a) => a.id) as [AgentId, ...AgentId[]];

export function poleDe(agent: AgentId): Pole {
  const a = AGENTS.find((x) => x.id === agent);
  if (!a) throw new Error("agent inconnu");
  return a.pole;
}

export const TYPES_EVENEMENT = [
  "tache_demarree",
  "outil_utilise",
  "tache_terminee",
  "livrable_produit",
  "veto",
  "lecon_ecrite",
  "procedure_ecrite",
  "validation_demandee",
  "validation_resolue",
  "blocage",
  "tokens",
] as const;
export type TypeEvenement = (typeof TYPES_EVENEMENT)[number];

/** Types qui peuvent porter un objet (menaces.md §4(d)). */
export const TYPES_AVEC_OBJET: readonly TypeEvenement[] = [
  "tache_demarree",
  "livrable_produit",
  "blocage",
  "validation_demandee",
];

export const LIBELLES_TYPE: Record<TypeEvenement, string> = {
  tache_demarree: "Tâche démarrée",
  outil_utilise: "Outil utilisé",
  tache_terminee: "Tâche terminée",
  livrable_produit: "Livrable",
  veto: "Veto ou renvoi",
  lecon_ecrite: "Leçon écrite",
  procedure_ecrite: "Procédure écrite",
  validation_demandee: "Validation demandée",
  validation_resolue: "Validation réglée",
  blocage: "Blocage",
  tokens: "Tokens",
};

export const ETATS = ["travail", "repos", "attente", "bloque"] as const;
export type Etat = (typeof ETATS)[number];
export const LIBELLES_ETAT: Record<Etat, string> = {
  travail: "Au travail",
  repos: "Au repos",
  attente: "Attend votre accord",
  bloque: "Bloqué",
};

/** Motifs d'anomalie (SEC-30), énumérés : jamais de texte libre d'événement dans le bandeau. */
export const MOTIFS_ANOMALIE = [
  "signature_invalide",
  "cle_inconnue",
  "cle_revoquee",
  "debit_depasse",
  "quota_depasse",
  "secret_detecte",
  "pole_incoherent",
  "session_autre_agent",
  "role_non_autorise",
  "transition_suspecte",
  "tokens_excessifs",
  "evenements_manquants",
  "relais_muet",
] as const;
export type MotifAnomalie = (typeof MOTIFS_ANOMALIE)[number];
export const LIBELLES_ANOMALIE: Record<MotifAnomalie, string> = {
  signature_invalide: "Signature invalide",
  cle_inconnue: "Clé de relais inconnue",
  cle_revoquee: "Clé de relais révoquée",
  debit_depasse: "Débit du relais dépassé",
  quota_depasse: "Quota dépassé",
  secret_detecte: "Secret détecté dans un objet",
  pole_incoherent: "Pôle incohérent avec l'agent",
  session_autre_agent: "Session utilisée par un autre agent",
  role_non_autorise: "Type d'événement hors du rôle de l'agent",
  transition_suspecte: "Enchaînement invraisemblable",
  tokens_excessifs: "Tokens excessifs sur une session",
  evenements_manquants: "Événements manquants",
  relais_muet: "Relais muet",
};

/** Marques « suspect » (SEC-28), énumérées. */
export const MOTIFS_SUSPECT = ["hors_tache", "tache_deja_ouverte", "resolution_par_tiers", "tokens_excessifs"] as const;
export type MotifSuspect = (typeof MOTIFS_SUSPECT)[number];
export const LIBELLES_SUSPECT: Record<MotifSuspect, string> = {
  hors_tache: "arrivé hors d'une tâche ouverte",
  tache_deja_ouverte: "deuxième tâche démarrée sans fin de la première",
  resolution_par_tiers: "validation réglée par un autre agent que le demandeur",
  tokens_excessifs: "plus de 5 millions de tokens en une heure sur la session",
};

/**
 * Matrice type × rôle (SEC-27), versionnée : modifiée seulement par PR relue.
 * Proposition de la Sécurité, à confirmer par le directeur-general. Absent de la table = tout agent.
 */
export const MATRICE_ROLES: Partial<Record<TypeEvenement, readonly AgentId[]>> = {
  validation_demandee: ["directeur-general", "responsable-ops"],
  validation_resolue: ["directeur-general", "responsable-ops"],
  veto: ["responsable-securite", "directeur-artistique", "responsable-qualite"],
};
/** Seuls ces agents peuvent porter une `reference` (SEC-27). */
export const AGENTS_AVEC_REFERENCE: readonly AgentId[] = ["directeur-general", "responsable-ops"];
