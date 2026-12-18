// Registre des clés PUBLIQUES des relais (SEC-22) : enrôler, révoquer, lister. Aucune clé privée ici.
//   pnpm cle enroler <kid> <fichier-cle-publique.pem>
//   pnpm cle revoquer <kid>
//   pnpm cle lister
import { createPublicKey } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { schemaRegistre, type Registre } from "@/serveur/cles";

const chemin = process.env.CHEMIN_CLES_PUBLIQUES;
if (!chemin) {
  console.error("CHEMIN_CLES_PUBLIQUES n'est pas défini.");
  process.exit(1);
}
const lire = (): Registre => (existsSync(chemin) ? schemaRegistre.parse(JSON.parse(readFileSync(chemin, "utf8"))) : { relais: [] });
const ecrire = (r: Registre) => {
  writeFileSync(chemin + ".tmp", JSON.stringify(schemaRegistre.parse(r), null, 2) + "\n", { mode: 0o640 });
  renameSync(chemin + ".tmp", chemin);
};

const [action, kid, fichier] = process.argv.slice(2);
const registre = lire();
if (action === "enroler" && kid && fichier) {
  const texte = readFileSync(fichier, "utf8");
  if (/PRIVATE KEY/.test(texte)) {
    console.error("Refus : ce fichier contient une clé privée. Le serveur ne reçoit que la clé publique.");
    process.exit(1);
  }
  const cle = createPublicKey(texte);
  if (cle.asymmetricKeyType !== "ed25519") {
    console.error("Refus : la clé n'est pas Ed25519.");
    process.exit(1);
  }
  if (registre.relais.some((r) => r.kid === kid)) {
    console.error("Refus : ce kid existe déjà. Rotation : nouveau kid, puis révocation de l'ancien.");
    process.exit(1);
  }
  registre.relais.push({ kid, cle: cle.export({ type: "spki", format: "pem" }).toString(), enroleLe: new Date().toISOString(), revoqueLe: null });
  ecrire(registre);
  console.log(`Relais ${kid} enrôlé.`);
} else if (action === "revoquer" && kid) {
  const r = registre.relais.find((x) => x.kid === kid);
  if (!r) {
    console.error("kid inconnu.");
    process.exit(1);
  }
  r.revoqueLe = new Date().toISOString();
  ecrire(registre);
  console.log(`Relais ${kid} révoqué.`);
} else if (action === "lister") {
  for (const r of registre.relais) console.log(`${r.kid}\t${r.revoqueLe ? "révoqué le " + r.revoqueLe : "actif depuis " + r.enroleLe}`);
} else {
  console.error("Usage : cle enroler <kid> <cle-publique.pem> | cle revoquer <kid> | cle lister");
  process.exit(1);
}
