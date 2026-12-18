// tokens.json (Design) → src/styles/tokens.css : propriétés CSS du groupe « semantique » (et primitives qu'il cite).
// Les composants n'utilisent que les variables sémantiques (règle du Design). Relancer après chaque changement de tokens.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(racine, "../../projets/tableau-de-bord/design/tokens.json");
const tokens = JSON.parse(readFileSync(source, "utf8"));

function valeur(v) {
  if (v && typeof v === "object" && ("$value" in v || "value" in v)) return valeur(v.$value ?? v.value);
  if (typeof v !== "string") return String(v);
  return v.replace(/\{([^}]+)\}/g, (_, ref) => {
    let n = tokens;
    for (const k of ref.split(".")) n = n?.[k];
    if (n === undefined) throw new Error(`Référence inconnue : ${ref}`);
    return valeur(n);
  });
}

const lignes = [];
function parcourir(o, prefixe) {
  for (const [k, v] of Object.entries(o)) {
    if (k.startsWith("_") || k.startsWith("$")) continue;
    const nom = prefixe ? `${prefixe}-${k}` : k;
    if (v && typeof v === "object" && !("$value" in v) && !("value" in v)) parcourir(v, nom);
    else lignes.push(`  --${nom}: ${valeur(v)};`);
  }
}
parcourir(tokens.semantique, "");
mkdirSync(path.join(racine, "src/styles"), { recursive: true });
writeFileSync(
  path.join(racine, "src/styles/tokens.css"),
  `/* Généré par scripts/generer-tokens.mjs depuis projets/tableau-de-bord/design/tokens.json : ne pas modifier à la main. */\n:root {\n${lignes.join("\n")}\n}\n`,
);
console.log(`${lignes.length} variables écrites.`);
