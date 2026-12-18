// piste-6.html (planche validée par Anthony) → src/scene/decor.generated.ts : le décor de la scène en arbre de données.
// On retire tout ce que les données animent (agents, bulles, panneaux, caisses, textes de résumé, états des écrans) ;
// à leur place, des repères (« marques ») où la scène React insère les agents. Pas de HTML injecté (SEC-16), pas
// d'attribut style (CSP) : `style="fill:var(--x)"` devient la classe `f-x`.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(path.resolve(racine, "../../projets/tableau-de-bord/design/piste-6.html"), "utf8");
const debut = html.indexOf("<svg id=\"scene\"");
const fin = html.indexOf("</svg>", debut);
const svg = html.slice(html.indexOf(">", debut) + 1, fin).replace(/<!--[\s\S]*?-->/g, "");

// ---------- mini-analyseur XML (le SVG de la planche est bien formé) ----------
function analyser(texte) {
  const racineNoeud = { tag: "#racine", attrs: {}, enfants: [] };
  const pile = [racineNoeud];
  const re = /<\/?([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(texte))) {
    const parent = pile[pile.length - 1];
    if (m[4] !== undefined) {
      const t = m[4].replace(/\s+/g, " ");
      if (t.trim()) parent.enfants.push(t.trim() === t ? t : t);
      continue;
    }
    if (m[0].startsWith("</")) {
      pile.pop();
      continue;
    }
    const attrs = {};
    for (const a of m[2].matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[a[1]] = a[2].replace(/&amp;/g, "&").replace(/&#39;/g, "'");
    const noeud = { tag: m[1], attrs, enfants: [] };
    parent.enfants.push(noeud);
    if (!m[3]) pile.push(noeud);
  }
  return racineNoeud;
}

const RETIRER = (n) =>
  (n.attrs.class ?? "").split(" ").includes("agent") ||
  /^(panneau|caisse|bulle)-/.test(n.attrs.id ?? "");

const camel = (k) => (k.startsWith("aria-") || k.startsWith("data-") ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));

function convertir(n) {
  if (typeof n === "string") return n;
  const attrs = {};
  for (const [k, v] of Object.entries(n.attrs)) {
    if (k === "style") {
      const f = /^fill:var\(--([a-z]+)\)$/.exec(v);
      if (f) attrs.className = [attrs.className, `f-${f[1]}`].filter(Boolean).join(" ");
      continue;
    }
    if (k === "class") {
      attrs.className = [v, attrs.className].filter(Boolean).join(" ");
      continue;
    }
    attrs[camel(k)] = v;
  }
  const id = n.attrs.id ?? "";
  // États pilotés par les données : écran éteint par défaut, voyant éteint, résumés vides.
  if (/^ecran-/.test(id)) attrs.className = "ecran";
  if (id === "voyant-anthony") delete attrs.className;
  const enfants = [];
  let precedentRetire = false;
  const estGroupe = /^(piece-|file-validations$)/.test(id);
  for (const e of n.enfants) {
    if (typeof e !== "string" && RETIRER(e)) {
      if (!precedentRetire && estGroupe) enfants.push({ marque: id });
      precedentRetire = true;
      continue;
    }
    precedentRetire = false;
    if (id.startsWith("resume-")) continue;
    enfants.push(convertir(e));
  }
  if (estGroupe && !enfants.some((e) => e && typeof e === "object" && "marque" in e)) enfants.push({ marque: id });
  if (id === "bulles") enfants.splice(0, enfants.length, { marque: "bulles" });
  if (id === "calque-trajets") enfants.splice(0, enfants.length, { marque: "calque-trajets" });
  return [n.tag, attrs, enfants];
}

const arbre = analyser(svg);
const noeuds = [];
for (const e of arbre.enfants) {
  if (typeof e === "string") continue;
  if (RETIRER(e)) continue;
  noeuds.push(convertir(e));
  if (e.attrs.id === "convoyeur") noeuds.push({ marque: "caisses" });
}

mkdirSync(path.join(racine, "src/scene"), { recursive: true });
writeFileSync(
  path.join(racine, "src/scene/decor.generated.ts"),
  `// Généré par scripts/extraire-scene.mjs depuis projets/tableau-de-bord/design/piste-6.html : ne pas modifier.\n` +
    `import type { Noeud } from "./types";\n\nexport const DECOR: Noeud[] = ${JSON.stringify(noeuds)};\n`,
);
const compter = (l) => l.reduce((n, x) => n + (Array.isArray(x) ? 1 + compter(x[2]) : 0), 0);
console.log(`Décor extrait : ${compter(noeuds)} éléments.`);
