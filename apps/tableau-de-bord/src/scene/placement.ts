import { construireLien } from "@/lib/liens";
import type { EtatsAgents, ValidationVue } from "@/lib/types";
import { AGENTS, type AgentId, type Etat } from "@/lib/usine";
import { CANTINE, FILE, LIEU_DU_POLE, POSTES, type Lieu, type Rect } from "./donnees";

export const CARACTERES_PAR_LIGNE = 30;

/** Coupe au dernier mot et finit par « … » au-delà de n caractères (sprites.md § 4). */
export function couper(texte: string, n = CARACTERES_PAR_LIGNE): string {
  const t = [...texte];
  if (t.length <= n) return texte;
  const debut = t.slice(0, n - 1).join("");
  const espace = debut.lastIndexOf(" ");
  return (espace > n / 2 ? debut.slice(0, espace) : debut).replace(/[\s,;:.]+$/, "") + "…";
}

/** Deux lignes pour la bulle de blocage : « Bloqué : » + début, puis la suite. */
export function lignesBlocage(raison: string): [string, string] {
  const capacite1 = CARACTERES_PAR_LIGNE - "Bloqué : ".length;
  const mots = raison.split(/\s+/).filter(Boolean);
  let l1 = "";
  while (mots.length && [...(l1 ? l1 + " " + mots[0] : mots[0]!)].length <= capacite1) l1 = l1 ? `${l1} ${mots.shift()}` : mots.shift()!;
  return [l1, couper(mots.join(" "))];
}

export function identifiantDemande(reference: string): string {
  return construireLien(reference, [], "")?.identifiant ?? reference;
}

export interface BulleCalculee {
  rect: { x: number; y: number; l: number; h: number };
  pointe: [number, number];
  x1: number;
  haut: boolean;
  bloque: boolean;
  repliee: boolean;
  nom: string;
  lignes: string[];
}

export interface PlacementAgent {
  agent: AgentId;
  etat: Etat;
  groupe: string;
  marque: number;
  x: number;
  y: number;
  pose: "pose-dos" | "pose-cantine" | "pose-attente" | "pose-bloque";
  dataPose: "dos" | "cantine" | "debout";
  ou: string;
  bulle: BulleCalculee | null;
  panneau: [number, number] | null;
}

export interface PlacementScene {
  agents: PlacementAgent[];
  ecrans: Partial<Record<AgentId, "allume" | "bloque">>;
  resumes: Record<Lieu, string>;
  voyant: boolean;
}

interface Candidat {
  agent: AgentId;
  priorite: number;
  recence: number;
  options: { rect: BulleCalculee["rect"]; pointe: [number, number]; x1: number; haut: boolean }[];
  base: Omit<BulleCalculee, "rect" | "pointe" | "x1" | "haut" | "repliee">;
}

const PRIORITE: Record<Etat, number> = { bloque: 3, attente: 2, travail: 1, repos: 0 };

function seCoupent(a: BulleCalculee["rect"], b: BulleCalculee["rect"]): boolean {
  return a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h;
}

function option(r: Rect, pointe: [number, number], bloque: boolean, x1?: number) {
  const h = bloque ? 52 : 36;
  const haut = pointe[1] < r.y;
  const rect = { x: r.x, y: bloque && !haut ? r.y - 16 : r.y, l: r.l, h };
  const base = x1 ?? Math.min(Math.max(pointe[0] - 8, r.x + 4), r.x + r.l - 14);
  return { rect, pointe, x1: base, haut };
}

/** Lieux, poses, bulles (avec secours et repli) et plaques, d'après l'état des agents (sprites.md § 3 et 4). */
export function placer(etats: EtatsAgents, validations: readonly ValidationVue[]): PlacementScene {
  const agents: PlacementAgent[] = [];
  const ecrans: PlacementScene["ecrans"] = {};
  const candidats: Candidat[] = [];

  const enAttente = validations.filter((v) => v.statut === "attente");
  const anciennete = (agent: AgentId) => {
    const dates = enAttente.filter((v) => etats[agent].demandes.includes(v.reference)).map((v) => Date.parse(v.demandeeLe));
    return dates.length ? Math.min(...dates) : Date.parse(etats[agent].depuis ?? "") || 0;
  };
  const file = AGENTS.map((a) => a.id)
    .filter((id) => etats[id].etat === "attente")
    .sort((x, y) => anciennete(x) - anciennete(y));
  const cantine = AGENTS.map((a) => a.id).filter((id) => etats[id].etat === "repos");

  for (const { id } of AGENTS) {
    const e = etats[id];
    if (!e.etat) continue;
    const p = POSTES[id];
    const recence = Date.parse(e.changeLe ?? e.depuis ?? "") || 0;
    if (e.etat === "travail" || e.etat === "bloque") {
      const bloque = e.etat === "bloque";
      ecrans[id] = bloque ? "bloque" : "allume";
      agents.push({
        agent: id,
        etat: e.etat,
        groupe: p.groupe,
        marque: p.marque,
        x: p.a[0],
        y: p.a[1],
        pose: bloque ? "pose-bloque" : "pose-dos",
        dataPose: bloque ? "debout" : "dos",
        ou: bloque ? "À son poste, panneau « Bloqué » levé" : "À son poste",
        bulle: null,
        panneau: bloque ? p.panneau : null,
      });
      const pointe: [number, number] = bloque ? [p.queue.pointe[0], p.queue.pointe[1] - 4] : p.queue.pointe;
      const options = [option(p.bulle, pointe, bloque, p.queue.x1)];
      if (p.secours) options.push(option(p.secours.bulle, p.secours.pointe, bloque));
      const lignes = bloque ? lignesBlocage(e.raison ?? e.tache ?? "sans raison donnée") : [couper(e.tache ?? "Je travaille.")];
      candidats.push({ agent: id, priorite: PRIORITE[e.etat], recence, options, base: { nom: id, lignes, bloque } });
    } else if (e.etat === "attente") {
      const rang = file.indexOf(id);
      const place = FILE[rang];
      if (!place) continue;
      agents.push({ agent: id, etat: "attente", groupe: "file-validations", marque: 0, x: place.a[0], y: place.a[1], pose: "pose-attente", dataPose: "debout", ou: `Dans la file du bureau d'Anthony, place ${rang + 1}`, bulle: null, panneau: null });
      if (place.bulle && place.pointe) {
        const ref = e.demandes[0];
        const texte = ref ? `J'attends votre accord : ${identifiantDemande(ref)}.` : "J'attends votre accord.";
        candidats.push({ agent: id, priorite: 2, recence, options: [option(place.bulle, place.pointe, false)], base: { nom: id, lignes: [couper(texte, 36)], bloque: false } });
      }
    } else {
      const rang = cantine.indexOf(id);
      const place = CANTINE[rang];
      if (!place) continue;
      agents.push({ agent: id, etat: "repos", groupe: "piece-cantine", marque: place.marque, x: place.a[0], y: place.a[1], pose: "pose-cantine", dataPose: "cantine", ou: "À la cantine", bulle: null, panneau: null });
    }
  }

  // Bulles : bloqué, puis attente, puis travail ; à égalité le changement le plus récent, puis celui qui a un secours cède.
  candidats.sort((a, b) => b.priorite - a.priorite || b.recence - a.recence || a.options.length - b.options.length);
  const posees: BulleCalculee["rect"][] = [];
  for (const c of candidats) {
    const libre = c.options.find((o) => !posees.some((r) => seCoupent(r, o.rect)));
    const pa = agents.find((a) => a.agent === c.agent)!;
    if (libre) {
      posees.push(libre.rect);
      pa.bulle = { ...c.base, ...libre, repliee: false };
    } else {
      const o = c.options[0]!;
      pa.bulle = { ...c.base, ...o, rect: { x: o.pointe[0] + 6, y: o.pointe[1] - 16, l: 14, h: 12 }, repliee: true };
    }
  }

  // Plaques.
  const resumes = {} as Record<Lieu, string>;
  const parLieu: Record<string, Record<string, number>> = {};
  for (const { id, pole } of AGENTS) {
    const e = etats[id].etat;
    if (!e) continue;
    const lieu = LIEU_DU_POLE[pole]!;
    const mot = e === "travail" ? "au travail" : e === "bloque" ? "bloqué" : e === "attente" ? "attend votre accord" : "à la cantine";
    parLieu[lieu] ??= {};
    parLieu[lieu]![mot] = (parLieu[lieu]![mot] ?? 0) + 1;
  }
  for (const lieu of Object.values(LIEU_DU_POLE)) {
    const c = parLieu[lieu];
    resumes[lieu] = c
      ? ["au travail", "attend votre accord", "bloqué", "à la cantine"]
          .filter((m) => c[m])
          .map((m) => (m === "attend votre accord" && c[m]! > 1 ? `${c[m]} attendent votre accord` : `${c[m]} ${m}`))
          .join(", ")
      : "Personne";
  }
  resumes.cantine = cantine.length === 0 ? "Personne" : cantine.length > 4 ? `4 au repos et ${cantine.length - 4} autres` : `${cantine.length} au repos`;
  const n = enAttente.length;
  resumes.anthony = n === 0 ? "Aucune demande" : n > 3 ? `${n} demandes, 3 dans la file` : `${n} demande${n > 1 ? "s" : ""} en attente`;
  return { agents, ecrans, resumes, voyant: n > 0 };
}
