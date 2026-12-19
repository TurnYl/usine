// Contrôle de la mémoire, des agents et des skills de l'usine. Sans dépendance : node outils/verifier-memoire.mjs
// Sort en erreur (code 1) à la première liste de problèmes non vide.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const RACINE = path.resolve(import.meta.dirname, "..");
const lire = (p) => readFileSync(path.join(RACINE, p), "utf8");
const lister = (d) => (existsSync(path.join(RACINE, d)) ? readdirSync(path.join(RACINE, d)) : []);
const problemes = [];
const erreur = (fichier, message) => problemes.push(`${fichier} : ${message}`);

// 1. Liens des index : chaque lien relatif pointe vers un fichier qui existe.
const INDEX = ["memoire/INDEX.md", ...["procedures", "lecons", "retrospectives", "mesures", "carnets"].map((d) => `memoire/${d}/INDEX.md`)];
for (const index of INDEX) {
  if (!existsSync(path.join(RACINE, index))) { erreur(index, "index manquant"); continue; }
  for (const [, cible] of lire(index).matchAll(/\]\(([^)#\s]+)\)/g)) {
    if (/^[a-z]+:/.test(cible)) continue;
    if (!existsSync(path.join(RACINE, path.dirname(index), cible))) erreur(index, `lien cassé vers ${cible}`);
  }
}

// 2. Chaque note est citée par son index (décisions : par memoire/INDEX.md).
const citer = (dossier, index) => {
  const texte = lire(index);
  for (const f of lister(dossier)) {
    if (!f.endsWith(".md") || f === "INDEX.md" || f.startsWith("_")) continue;
    if (!texte.includes(f)) erreur(`${dossier}/${f}`, `absent de ${index}`);
  }
};
citer("memoire/decisions", "memoire/INDEX.md");
for (const d of ["procedures", "lecons", "retrospectives"]) citer(`memoire/${d}`, `memoire/${d}/INDEX.md`);

// 3. Passations : 10 lignes maximum (hors titre et lignes vides).
for (const f of lister("memoire/passations")) {
  if (!f.endsWith(".md") || f.startsWith("_")) continue;
  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/.test(f)) erreur(`memoire/passations/${f}`, "nom attendu AAAA-MM-JJ-agent-sujet.md");
  const lignes = lire(`memoire/passations/${f}`).split("\n").filter((l) => l.trim() && !l.startsWith("# "));
  if (lignes.length > 10) erreur(`memoire/passations/${f}`, `${lignes.length} lignes (10 maximum)`);
}

// 3 bis. Carnets : un par agent, 40 lignes maximum.
for (const nom of lister(".claude/agents").filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3))) {
  const f = `memoire/carnets/${nom}.md`;
  if (!existsSync(path.join(RACINE, f))) { erreur(f, "carnet manquant"); continue; }
  const n = lire(f).trimEnd().split("\n").length;
  if (n > 40) erreur(f, `${n} lignes (40 maximum)`);
}

// 4. CLAUDE.md : 40 lignes maximum.
const nbClaude = lire("CLAUDE.md").trimEnd().split("\n").length;
if (nbClaude > 40) erreur("CLAUDE.md", `${nbClaude} lignes (40 maximum)`);

// 5. Agents : en-tête complet, nom = fichier, modèle connu, sous-agents « créés » présents.
const enTete = (texte) => {
  const m = texte.match(/^---\n([\s\S]*?)\n---/);
  return m ? Object.fromEntries(m[1].split("\n").map((l) => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2].trim()])) : null;
};
const agents = lister(".claude/agents").filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
for (const nom of agents) {
  const fichier = `.claude/agents/${nom}.md`;
  const texte = lire(fichier);
  const e = enTete(texte);
  if (!e) { erreur(fichier, "en-tête YAML manquant"); continue; }
  if (e.name !== nom) erreur(fichier, `name « ${e.name} » différent du nom de fichier`);
  if (!e.description) erreur(fichier, "description manquante");
  if (!e.tools) erreur(fichier, "tools manquant");
  if (!["opus", "sonnet", "haiku"].includes(e.model)) erreur(fichier, `modèle inconnu « ${e.model} »`);
  const crees = texte.match(/^([^\n]*?)\(créés?\)/m);
  if (crees) for (const s of crees[1].split(/[,;]/).map((x) => x.trim()).filter(Boolean)) {
    if (!agents.includes(s)) erreur(fichier, `sous-agent « ${s} » dit créé mais absent de .claude/agents/`);
  }
}

// 6. Skills : en-tête avec nom = dossier et description.
for (const d of lister(".claude/skills")) {
  const fichier = `.claude/skills/${d}/SKILL.md`;
  if (!existsSync(path.join(RACINE, fichier))) { if (statSync(path.join(RACINE, ".claude/skills", d)).isDirectory()) erreur(fichier, "SKILL.md manquant"); continue; }
  const e = enTete(lire(fichier));
  if (!e || e.name !== d) erreur(fichier, "name absent ou différent du dossier");
  else if (!e.description) erreur(fichier, "description manquante");
}

// 7. Pas d'adresse e-mail dans la mémoire (données personnelles), hors adresses génériques.
const parcourir = (d) => lister(d).flatMap((f) => (statSync(path.join(RACINE, d, f)).isDirectory() ? parcourir(`${d}/${f}`) : [`${d}/${f}`]));
for (const f of parcourir("memoire").filter((x) => x.endsWith(".md"))) {
  for (const [adresse] of lire(f).matchAll(/[\w.+-]+@[\w-]+\.[\w.-]+/g)) {
    if (!/^(noreply|no-reply)@|@exemple\.|@example\./.test(adresse)) erreur(f, `adresse e-mail en mémoire (${adresse.replace(/^(.).*@/, "$1…@")})`);
  }
}

if (problemes.length) {
  console.error(`Mémoire de l'usine : ${problemes.length} problème(s)\n- ${problemes.join("\n- ")}`);
  process.exit(1);
}
console.log(`Mémoire de l'usine : OK (${agents.length} agents, ${lister(".claude/skills").length} skills, ${INDEX.length} index).`);
