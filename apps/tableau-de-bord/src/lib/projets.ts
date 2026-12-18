import type { EvenementVu, ProjetVu } from "./types";

export const POLES_CIRCUIT = ["Produit", "Design", "Ingénierie", "Sécurité", "Qualité", "Mise en ligne"] as const;

const sommeTokens = (e: EvenementVu) => (e.tokens ? e.tokens.entree + e.tokens.sortie + e.tokens.cache : 0);

/** Projets actifs, dans l'ordre de réception des événements (US6, US7). */
export function projetsDepuis(evenements: readonly EvenementVu[], depart: ProjetVu[] = []): ProjetVu[] {
  const projets = new Map(depart.map((p) => [p.id, { ...p }]));
  const minuit = new Date();
  minuit.setHours(0, 0, 0, 0);
  for (const e of evenements) {
    if (!e.projet) continue;
    const p = projets.get(e.projet);
    if (e.type === "tache_demarree" && (POLES_CIRCUIT as readonly string[]).includes(e.pole)) {
      if (!p) projets.set(e.projet, { id: e.projet, etape: e.pole, depuis: e.horodatage, tokensJour: 0 });
      else if (p.etape !== e.pole) Object.assign(p, { etape: e.pole, depuis: e.horodatage });
    }
    const q = projets.get(e.projet);
    if (q && Date.parse(e.horodatage) >= minuit.getTime()) q.tokensJour += sommeTokens(e);
  }
  return [...projets.values()];
}
