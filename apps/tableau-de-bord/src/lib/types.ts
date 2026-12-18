import type { Lien } from "./liens";
import type { AgentId, Etat, MotifAnomalie, MotifSuspect, Pole, TypeEvenement } from "./usine";

/** Événement tel que le navigateur le reçoit : champs de la liste blanche, lien reconstruit par le serveur. */
export interface EvenementVu {
  id: string;
  type: TypeEvenement;
  agent: AgentId;
  pole: Pole;
  session: string;
  projet: string | null;
  outil: string | null;
  objet: string | null;
  reference: string | null;
  lien: Lien | null;
  tokens: { entree: number; sortie: number; cache: number } | null;
  horodatage: string;
  recuLe: string;
  suspect: MotifSuspect | null;
}

export interface ValidationVue {
  id: string;
  reference: string;
  lien: Lien | null;
  projet: string | null;
  agent: AgentId;
  objet: string | null;
  demandeeLe: string;
  statut: "attente" | "resolue";
  resolueLe: string | null;
  resoluePar: AgentId | null;
}

export interface Anomalie {
  id: number;
  quand: string;
  kid: string | null;
  agent: string | null;
  motif: MotifAnomalie;
  vuLe: string | null;
}

export interface EtatAgent {
  agent: AgentId;
  pole: Pole;
  /** null : l'agent n'a encore envoyé aucun événement (« pas encore pointé »). */
  etat: Etat | null;
  depuis: string | null;
  changeLe: string | null;
  tache: string | null;
  tacheOuverte: boolean;
  projet: string | null;
  raison: string | null;
  /** Références des demandes en attente portées par cet agent, de la plus ancienne à la plus récente. */
  demandes: string[];
  suspect: MotifSuspect | null;
}

export type EtatsAgents = Record<AgentId, EtatAgent>;

export interface ProjetVu {
  id: string;
  /** Pôle du circuit où le projet se trouve (dernière tâche démarrée d'un pôle 1 à 6). */
  etape: string;
  depuis: string;
  tokensJour: number;
}

export interface Instantane {
  projets: ProjetVu[];
  genereLe: string;
  evenements: EvenementVu[];
  etats: EtatsAgents;
  validations: ValidationVue[];
  anomalies: Anomalie[];
  plusAnciens: boolean;
}

export type MessageFlux =
  | { genre: "evenement"; evenement: EvenementVu }
  | { genre: "validation"; validation: ValidationVue }
  | { genre: "anomalie"; anomalie: Anomalie }
  | { genre: "anomalie_vue"; id: number };
