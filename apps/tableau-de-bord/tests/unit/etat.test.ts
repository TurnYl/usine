import { readdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { POLE_DE_AGENT } from "../../protocole/commun.mjs";
import { appliquer, compter, deriver, etatsInitiaux } from "@/lib/etat";
import type { EvenementVu } from "@/lib/types";
import { AGENTS, poleDe, type AgentId, type TypeEvenement } from "@/lib/usine";

let n = 0;
function e(agent: AgentId, type: TypeEvenement, extra: Partial<EvenementVu> = {}): EvenementVu {
  const quand = new Date(Date.UTC(2026, 11, 18, 14, 0, n++)).toISOString();
  return {
    id: randomUUID(), type, agent, pole: poleDe(agent), session: "s", projet: "tableau-de-bord", outil: null, objet: null,
    reference: null, lien: null, tokens: null, horodatage: quand, recuLe: quand, suspect: null, ...extra,
  };
}

describe("table des agents", () => {
  it("suit les fiches de .claude/agents/ et le protocole partagé", () => {
    const fiches = readdirSync(path.resolve(import.meta.dirname, "../../../../.claude/agents")).map((f) => f.replace(/\.md$/, "")).sort();
    expect(AGENTS.map((a) => a.id).sort()).toEqual(fiches);
    expect(Object.fromEntries(AGENTS.map((a) => [a.id, a.pole]))).toEqual(POLE_DE_AGENT);
  });
});

describe("dérivation de l'état (US2)", () => {
  it("sans événement, personne n'a pointé", () => {
    expect(compter(etatsInitiaux()).pointes).toBe(0);
  });
  it("tâche démarrée : au travail avec la tâche ; terminée : au repos", () => {
    let s = deriver([e("chef-produit", "tache_demarree", { objet: "Brief" })]);
    expect(s["chef-produit"]).toMatchObject({ etat: "travail", tache: "Brief" });
    s = appliquer(s, e("chef-produit", "tache_terminee"));
    expect(s["chef-produit"]).toMatchObject({ etat: "repos", tache: null });
  });
  it("blocage : bloqué avec la raison, jusqu'à la tâche suivante", () => {
    let s = deriver([e("responsable-conformite", "tache_demarree"), e("responsable-conformite", "blocage", { objet: "Décision attendue" })]);
    expect(s["responsable-conformite"]).toMatchObject({ etat: "bloque", raison: "Décision attendue" });
    s = appliquer(s, e("responsable-conformite", "outil_utilise"));
    expect(s["responsable-conformite"].etat).toBe("bloque");
    s = appliquer(s, e("responsable-conformite", "tache_demarree"));
    expect(s["responsable-conformite"].etat).toBe("travail");
  });
  it("validation : attend votre accord, puis retour au travail quand le directeur-general la règle", () => {
    let s = deriver([
      e("responsable-ops", "tache_demarree"),
      e("responsable-ops", "validation_demandee", { reference: "github:a/b#5" }),
    ]);
    expect(s["responsable-ops"]).toMatchObject({ etat: "attente", demandes: ["github:a/b#5"] });
    s = appliquer(s, e("directeur-general", "validation_resolue", { reference: "github:a/b#5" }));
    expect(s["responsable-ops"]).toMatchObject({ etat: "travail", demandes: [] });
    expect(s["directeur-general"].etat).toBe("repos");
  });
  it("l'état suspect du dernier événement est porté par l'agent", () => {
    const s = deriver([e("directeur-technique", "outil_utilise", { suspect: "hors_tache" })]);
    expect(s["directeur-technique"]).toMatchObject({ etat: "repos", suspect: "hors_tache" });
  });
  it("compte des états pour le bandeau", () => {
    const s = deriver([e("chef-produit", "tache_demarree"), e("auditeur-code", "tache_terminee"), e("directeur-general", "validation_demandee", { reference: "linear:USI-1" })]);
    expect(compter(s)).toEqual({ travail: 1, repos: 1, attente: 1, bloque: 0, pointes: 3 });
  });
});
