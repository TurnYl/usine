import type { EtatAgent, EtatsAgents, EvenementVu } from "./types";
import { AGENTS, type AgentId, type Etat } from "./usine";

/** État de départ : aucun agent n'a pointé. */
export function etatsInitiaux(): EtatsAgents {
  const etats = {} as EtatsAgents;
  for (const a of AGENTS) {
    etats[a.id] = {
      agent: a.id,
      pole: a.pole,
      etat: null,
      depuis: null,
      changeLe: null,
      tache: null,
      tacheOuverte: false,
      projet: null,
      raison: null,
      demandes: [],
      suspect: null,
    };
  }
  return etats;
}

function changer(a: EtatAgent, etat: Etat, quand: string): EtatAgent {
  if (a.etat === etat) return a;
  return { ...a, etat, depuis: quand, changeLe: quand };
}

/** État « de fond » quand rien ne bloque ni n'attend : au travail si une tâche est ouverte, sinon au repos. */
function etatDeFond(a: EtatAgent): Etat {
  if (a.demandes.length > 0) return "attente";
  return a.tacheOuverte ? "travail" : "repos";
}

/**
 * Dérivation de l'état des agents (US2), fonction pure partagée par le serveur (instantané) et le navigateur
 * (événements reçus en direct). Les événements sont appliqués dans l'ordre de réception.
 */
export function appliquer(etats: EtatsAgents, e: EvenementVu): EtatsAgents {
  const avant = etats[e.agent];
  if (!avant) return etats;
  const quand = e.horodatage;
  let a: EtatAgent = { ...avant, suspect: e.suspect, projet: e.projet ?? avant.projet };
  const suivants: EtatsAgents = { ...etats };

  switch (e.type) {
    case "tache_demarree":
      a = { ...a, tacheOuverte: true, tache: e.objet ?? a.tache, raison: null };
      a = changer(a, a.demandes.length > 0 ? "attente" : "travail", quand);
      break;
    case "tache_terminee":
      a = { ...a, tacheOuverte: false, tache: null, raison: null };
      a = changer(a, etatDeFond(a), quand);
      break;
    case "blocage":
      a = changer({ ...a, raison: e.objet ?? null }, "bloque", quand);
      break;
    case "validation_demandee":
      if (e.reference && !a.demandes.includes(e.reference)) a = { ...a, demandes: [...a.demandes, e.reference] };
      if (a.etat !== "bloque") a = changer(a, "attente", quand);
      break;
    case "validation_resolue": {
      // La demande peut être réglée par un autre agent (le directeur-general) : on la retire chez son demandeur.
      for (const id of Object.keys(suivants) as AgentId[]) {
        const x = id === e.agent ? a : suivants[id];
        if (e.reference && x.demandes.includes(e.reference)) {
          let y: EtatAgent = { ...x, demandes: x.demandes.filter((r) => r !== e.reference) };
          if (y.etat === "attente") y = changer(y, etatDeFond(y), quand);
          if (id === e.agent) a = y;
          else suivants[id] = y;
        }
      }
      if (a.etat === null) a = changer(a, etatDeFond(a), quand);
      break;
    }
    default:
      // Outils, livrables, leçons, procédures, veto, tokens : l'agent est actif, sans changer un blocage ni une attente.
      if (a.etat === null || a.etat === "repos") a = changer(a, a.tacheOuverte ? "travail" : "repos", quand);
      break;
  }
  if (a.etat === null) a = changer(a, etatDeFond(a), quand);
  suivants[e.agent] = a;
  return suivants;
}

export function deriver(evenements: readonly EvenementVu[], depart: EtatsAgents = etatsInitiaux()): EtatsAgents {
  return evenements.reduce(appliquer, depart);
}

export interface Compte {
  travail: number;
  repos: number;
  attente: number;
  bloque: number;
  pointes: number;
}

export function compter(etats: EtatsAgents): Compte {
  const c: Compte = { travail: 0, repos: 0, attente: 0, bloque: 0, pointes: 0 };
  for (const a of Object.values(etats)) {
    if (!a.etat) continue;
    c[a.etat] += 1;
    c.pointes += 1;
  }
  return c;
}
