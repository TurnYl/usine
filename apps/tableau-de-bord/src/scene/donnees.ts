import type { AgentId } from "@/lib/usine";

/** Coordonnées de `design/sprites.md` (viewBox 0 0 1440 720). */
export interface Rect {
  x: number;
  y: number;
  l: number;
}
export interface Poste {
  /** Groupe du décor (pièce) et rang de la marque où l'agent est dessiné. */
  groupe: string;
  marque: number;
  poste: [number, number];
  a: [number, number];
  panneau: [number, number];
  bulle: Rect;
  queue: { x1: number; pointe: [number, number] };
  secours?: { bulle: Rect; pointe: [number, number] };
  accessoires: string[];
  /** Décalage de la frappe (classe d1 à d6), pour que les agents ne hochent pas ensemble. */
  decalage: number;
}

export const POSTES: Record<AgentId, Poste> = {
  "directeur-general": { groupe: "piece-direction", marque: 0, poste: [656, 110], a: [642, 120], panneau: [700, 146], bulle: { x: 636, y: 40, l: 280 }, queue: { x1: 644, pointe: [642, 86] }, accessoires: ["visage-dg"], decalage: 0 },
  "responsable-amelioration-continue": { groupe: "piece-direction", marque: 0, poste: [600, 122], a: [586, 132], panneau: [560, 160], bulle: { x: 320, y: 50, l: 276 }, queue: { x1: 574, pointe: [586, 98] }, accessoires: ["acc-amelio"], decalage: 2 },
  "chef-produit": { groupe: "piece-produit", marque: 0, poste: [728, 282], a: [714, 292], panneau: [764, 300], bulle: { x: 696, y: 212, l: 240 }, queue: { x1: 704, pointe: [714, 258] }, accessoires: ["acc-produit"], decalage: 4 },
  "directeur-artistique": { groupe: "piece-design", marque: 0, poste: [872, 354], a: [858, 364], panneau: [816, 376], bulle: { x: 846, y: 280, l: 240 }, queue: { x1: 850, pointe: [858, 330] }, accessoires: ["acc-da"], decalage: 1 },
  "gardien-originalite": { groupe: "piece-design", marque: 1, poste: [952, 394], a: [938, 404], panneau: [988, 412], bulle: { x: 926, y: 326, l: 240 }, queue: { x1: 930, pointe: [938, 370] }, accessoires: ["acc-gardien", "visage-gardien"], decalage: 6 },
  "designer-ui": { groupe: "piece-design", marque: 2, poste: [864, 398], a: [850, 408], panneau: [814, 416], bulle: { x: 600, y: 362, l: 236 }, queue: { x1: 822, pointe: [850, 374] }, secours: { bulle: { x: 862, y: 418, l: 200 }, pointe: [856, 412] }, accessoires: ["acc-designer"], decalage: 3 },
  "directeur-technique": { groupe: "piece-ingenierie", marque: 0, poste: [1096, 466], a: [1082, 476], panneau: [1132, 484], bulle: { x: 1072, y: 398, l: 240 }, queue: { x1: 1076, pointe: [1082, 442] }, accessoires: ["acc-technique"], decalage: 3 },
  "dev-front": { groupe: "piece-ingenierie", marque: 0, poste: [1040, 438], a: [1026, 448], panneau: [990, 456], bulle: { x: 1006, y: 362, l: 160 }, queue: { x1: 1018, pointe: [1026, 414] }, secours: { bulle: { x: 880, y: 470, l: 140 }, pointe: [1020, 452] }, accessoires: ["acc-front"], decalage: 5 },
  "dev-back": { groupe: "piece-ingenierie", marque: 0, poste: [1152, 494], a: [1138, 504], panneau: [1188, 512], bulle: { x: 1160, y: 520, l: 200 }, queue: { x1: 1164, pointe: [1150, 500] }, secours: { bulle: { x: 1180, y: 436, l: 200 }, pointe: [1146, 474] }, accessoires: ["acc-back"], decalage: 6 },
  "responsable-securite": { groupe: "piece-securite", marque: 0, poste: [856, 538], a: [842, 548], panneau: [800, 550], bulle: { x: 830, y: 458, l: 242 }, queue: { x1: 834, pointe: [842, 514] }, accessoires: ["acc-securite"], decalage: 3 },
  "auditeur-code": { groupe: "piece-securite", marque: 1, poste: [912, 566], a: [898, 576], panneau: [856, 590], bulle: { x: 858, y: 498, l: 240 }, queue: { x1: 890, pointe: [898, 542] }, secours: { bulle: { x: 760, y: 620, l: 240 }, pointe: [898, 580] }, accessoires: ["acc-auditeur"], decalage: 5 },
  "responsable-conformite": { groupe: "piece-securite", marque: 1, poste: [968, 594], a: [954, 604], panneau: [1004, 612], bulle: { x: 942, y: 522, l: 294 }, queue: { x1: 946, pointe: [954, 570] }, accessoires: ["acc-conformite", "visage-conformite"], decalage: 2 },
  "pentesteur-applicatif": { groupe: "piece-securite", marque: 2, poste: [832, 582], a: [818, 592], panneau: [776, 600], bulle: { x: 520, y: 616, l: 236 }, queue: { x1: 742, pointe: [816, 598] }, secours: { bulle: { x: 700, y: 680, l: 236 }, pointe: [816, 600] }, accessoires: ["acc-pentest-app"], decalage: 4 },
  "pentesteur-systeme": { groupe: "piece-securite", marque: 3, poste: [888, 610], a: [874, 620], panneau: [920, 640], bulle: { x: 960, y: 656, l: 240 }, queue: { x1: 964, pointe: [880, 626] }, secours: { bulle: { x: 940, y: 616, l: 110 }, pointe: [880, 600] }, accessoires: ["acc-pentest-sys"], decalage: 1 },
  "responsable-qualite": { groupe: "piece-qualite", marque: 0, poste: [712, 466], a: [698, 476], panneau: [748, 484], bulle: { x: 476, y: 403, l: 236 }, queue: { x1: 688, pointe: [698, 444] }, secours: { bulle: { x: 580, y: 486, l: 236 }, pointe: [698, 480] }, accessoires: ["acc-qualite"], decalage: 4 },
  "responsable-ops": { groupe: "piece-mise-en-ligne", marque: 0, poste: [568, 394], a: [554, 404], panneau: [500, 386], bulle: { x: 450, y: 322, l: 250 }, queue: { x1: 548, pointe: [554, 370] }, accessoires: ["acc-ops"], decalage: 1 },
};

/** Cantine : remplie dans l'ordre C1, C3, C2, C4 (C1 derrière la table). */
export const CANTINE: { a: [number, number]; marque: number }[] = [
  { a: [408, 328], marque: 0 },
  { a: [436, 356], marque: 1 },
  { a: [380, 356], marque: 1 },
  { a: [352, 330], marque: 1 },
];

/** File des validations : F1 au guichet ; seules F1 et F2 ont une bulle (queue vers le haut). */
export const FILE: { a: [number, number]; bulle?: Rect; pointe?: [number, number] }[] = [
  { a: [272, 414], bulle: { x: 20, y: 446, l: 260 }, pointe: [270, 420] },
  { a: [304, 430], bulle: { x: 292, y: 494, l: 274 }, pointe: [304, 436] },
  { a: [336, 446] },
];

/** Caisse du projet : ancre selon l'étape (pôle) et position de l'étiquette. */
export const CAISSE: Record<string, { ancre: [number, number]; etiquette: [number, number] }> = {
  Produit: { ancre: [598, 315], etiquette: [490, 260] },
  Design: { ancre: [822, 421], etiquette: [846, 412] },
  Ingénierie: { ancre: [1014, 523], etiquette: [1100, 476] },
  Sécurité: { ancre: [974, 535], etiquette: [998, 526] },
  Qualité: { ancre: [790, 443], etiquette: [814, 434] },
  "Mise en ligne": { ancre: [670, 383], etiquette: [694, 374] },
};

export const NUMERO_ETAPE: Record<string, number> = { Produit: 1, Design: 2, Ingénierie: 3, Sécurité: 4, Qualité: 5, "Mise en ligne": 6 };

/** Plaques : lieu → pôle(s) résumés. */
export const LIEUX_PLAQUES = ["direction", "produit", "design", "ingenierie", "securite", "qualite", "mise-en-ligne", "cantine", "anthony"] as const;
export type Lieu = (typeof LIEUX_PLAQUES)[number];
export const LIEU_DU_POLE: Record<string, Lieu> = {
  Direction: "direction",
  Produit: "produit",
  Design: "design",
  Ingénierie: "ingenierie",
  Sécurité: "securite",
  Qualité: "qualite",
  "Mise en ligne": "mise-en-ligne",
};
