import { describe, expect, it } from "vitest";
import { etatsInitiaux } from "@/lib/etat";
import type { EtatsAgents, ValidationVue } from "@/lib/types";
import { AGENTS, type AgentId, type Etat } from "@/lib/usine";
import { couper, lignesBlocage, placer } from "@/scene/placement";
import { chemin, trajet } from "@/scene/trajets";

// Plaques de sprites.md § 2 : (x, y, largeur), 38 px de haut + ombre de 3 px.
const PLAQUES = [
  [744, 100, 270], [770, 150, 120], [980, 222, 120], [1170, 340, 136], [1056, 612, 290],
  [660, 572, 130], [470, 540, 176], [260, 196, 120], [50, 296, 176],
].map(([x, y, l]) => ({ x: x!, y: y!, l: l! + 3, h: 41 }));

type R = { x: number; y: number; l: number; h: number };
const coupe = (a: R, b: R) => a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h;

function scenario(etats: Partial<Record<AgentId, Etat>>, demandes: Partial<Record<AgentId, string>> = {}): { etats: EtatsAgents; validations: ValidationVue[] } {
  const e = etatsInitiaux();
  const validations: ValidationVue[] = [];
  let t = Date.UTC(2026, 11, 18, 14);
  for (const [id, etat] of Object.entries(etats) as [AgentId, Etat][]) {
    const quand = new Date((t += 60_000)).toISOString();
    const ref = demandes[id] ?? `linear:USI-${validations.length + 1}`;
    e[id] = { ...e[id], etat, depuis: quand, changeLe: quand, tache: "Une tâche assez longue pour être coupée net", raison: "Une raison de blocage qui tient sur deux lignes au plus", demandes: etat === "attente" ? [ref] : [] };
    if (etat === "attente") validations.push({ id: ref, reference: ref, lien: null, projet: null, agent: id, objet: null, demandeeLe: quand, statut: "attente", resolueLe: null, resoluePar: null });
  }
  return { etats: e, validations };
}

const tous = (etat: Etat) => Object.fromEntries(AGENTS.map((a) => [a.id, etat])) as Record<AgentId, Etat>;

const SCENARIOS: Record<string, Partial<Record<AgentId, Etat>>> = {
  planche: {
    "directeur-general": "attente", "responsable-amelioration-continue": "travail", "chef-produit": "travail", "directeur-artistique": "travail",
    "gardien-originalite": "travail", "directeur-technique": "repos", "responsable-securite": "travail", "auditeur-code": "repos",
    "responsable-conformite": "bloque", "responsable-qualite": "repos", "responsable-ops": "attente",
    "designer-ui": "travail", "dev-front": "repos", "dev-back": "repos", "pentesteur-applicatif": "travail", "pentesteur-systeme": "travail",
  },
  "tous au travail": tous("travail"),
  "tous bloqués": tous("bloque"),
  "file pleine": tous("attente"),
  "cantine pleine": tous("repos"),
  "sécurité au complet": { "responsable-securite": "travail", "auditeur-code": "travail", "responsable-conformite": "travail" },
  "sécurité à cinq": { "responsable-securite": "travail", "auditeur-code": "travail", "responsable-conformite": "travail", "pentesteur-applicatif": "travail", "pentesteur-systeme": "travail" },
  "ingénierie au complet": { "directeur-technique": "travail", "dev-front": "travail", "dev-back": "travail" },
  "design au complet": { "directeur-artistique": "travail", "gardien-originalite": "travail", "designer-ui": "travail" },
  "qualité bloquée, ops au poste": { "responsable-qualite": "bloque", "responsable-ops": "travail" },
};

describe("bulles sans chevauchement (sprites.md § 4)", () => {
  for (const [nom, etats] of Object.entries(SCENARIOS)) {
    it(nom, () => {
      const { etats: e, validations } = scenario(etats);
      const p = placer(e, validations);
      const bulles = p.agents.filter((a) => a.bulle && !a.bulle.repliee).map((a) => ({ agent: a.agent, r: a.bulle!.rect }));
      for (let i = 0; i < bulles.length; i++) {
        for (let j = i + 1; j < bulles.length; j++) expect(coupe(bulles[i]!.r, bulles[j]!.r), `${bulles[i]!.agent} / ${bulles[j]!.agent}`).toBe(false);
        for (const pl of PLAQUES) expect(coupe(bulles[i]!.r, pl), `${bulles[i]!.agent} / plaque ${pl.x},${pl.y}`).toBe(false);
      }
    });
  }
  it("l'auditeur prend son secours quand la conformité parle", () => {
    const { etats, validations } = scenario(SCENARIOS["sécurité au complet"]!);
    const a = placer(etats, validations).agents.find((x) => x.agent === "auditeur-code");
    expect(a?.bulle?.rect.y).toBe(620);
  });
  it("cantine pleine : 4 places, la plaque compte les autres", () => {
    const { etats, validations } = scenario(tous("repos"));
    const p = placer(etats, validations);
    expect(p.agents.filter((a) => a.groupe === "piece-cantine")).toHaveLength(4);
    expect(p.resumes.cantine).toBe("4 au repos et 12 autres");
  });
  it("file : la plus ancienne demande au guichet, F3 sans bulle, voyant allumé", () => {
    const { etats, validations } = scenario(tous("attente"));
    const p = placer(etats, validations);
    const file = p.agents.filter((a) => a.groupe === "file-validations");
    expect(file).toHaveLength(3);
    expect(file[0]?.agent).toBe("directeur-general");
    expect(file[2]?.bulle).toBeNull();
    expect(p.voyant).toBe(true);
    expect(p.resumes.anthony).toBe("16 demandes, 3 dans la file");
  });
});

describe("texte des bulles", () => {
  it("30 caractères au plus, coupé au dernier mot avec « … »", () => {
    expect(couper("Mettre à jour le brief, paragraphe 3")).toBe("Mettre à jour le brief…");
    expect(couper("Court")).toBe("Court");
    const [l1, l2] = lignesBlocage("J'attends la décision de la Sécurité sur les titres de PR.");
    expect([...("Bloqué : " + l1)].length).toBeLessThanOrEqual(30);
    expect([...l2].length).toBeLessThanOrEqual(30);
  });
  it("un texte piégé reste du texte (rendu par React, jamais en HTML)", () => {
    expect(couper('<img src=x onerror=alert(1)>')).toBe('<img src=x onerror=alert(1)>');
  });
});

describe("trajets (sprites.md § 6)", () => {
  it("de la cantine au poste de la Sécurité : passe par le couloir de devant, 4 s au plus", () => {
    const pts = chemin({ x: 408, y: 328 }, { x: 842, y: 548 });
    expect(pts[0]).toEqual({ x: 408, y: 328 });
    expect(pts[pts.length - 1]).toEqual({ x: 842, y: 548 });
    const t = trajet({ x: 408, y: 328 }, { x: 842, y: 548 });
    expect(t.duree).toBeLessThanOrEqual(4000);
    expect(t.images[t.images.length - 1]?.offset).toBe(1);
  });
  it("du fond (Produit) à devant (Qualité) : passage sous la tour", () => {
    const pts = chemin({ x: 714, y: 292 }, { x: 698, y: 476 });
    expect(pts).toContainEqual({ x: 632 + 16 * (4.5 - 9.3), y: 170 + 8 * (4.5 + 9.3) });
  });
});
