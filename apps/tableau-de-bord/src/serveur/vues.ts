import type { evenement, validation } from "@/db/schema";
import { env } from "@/env";
import { construireLien } from "@/lib/liens";
import type { EvenementVu, ValidationVue } from "@/lib/types";
import type { AgentId, MotifSuspect, Pole, TypeEvenement } from "@/lib/usine";

function lien(reference: string | null) {
  if (!reference) return null;
  const e = env();
  return construireLien(reference, e.DEPOTS_GITHUB, e.ESPACE_LINEAR);
}

export function versEvenementVu(r: typeof evenement.$inferSelect): EvenementVu {
  const aTokens = r.tokensEntree !== null || r.tokensSortie !== null || r.tokensCache !== null;
  return {
    id: r.id,
    type: r.type as TypeEvenement,
    agent: r.agent as AgentId,
    pole: r.pole as Pole,
    session: r.session,
    projet: r.projet,
    outil: r.outil,
    objet: r.objet,
    reference: r.reference,
    lien: lien(r.reference),
    tokens: aTokens ? { entree: r.tokensEntree ?? 0, sortie: r.tokensSortie ?? 0, cache: r.tokensCache ?? 0 } : null,
    horodatage: r.horodatage.toISOString(),
    recuLe: r.recuLe.toISOString(),
    suspect: (r.suspect as MotifSuspect | null) ?? null,
  };
}

export function versValidationVue(r: typeof validation.$inferSelect): ValidationVue {
  return {
    id: r.id,
    reference: r.reference,
    lien: lien(r.reference),
    projet: r.projet,
    agent: r.agent as AgentId,
    objet: r.objet,
    demandeeLe: r.demandeeLe.toISOString(),
    statut: r.statut,
    resolueLe: r.resolueLe ? r.resolueLe.toISOString() : null,
    resoluePar: (r.resoluePar as AgentId | null) ?? null,
  };
}
