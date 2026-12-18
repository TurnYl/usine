// Démonstration sur DONNÉES FICTIVES (décision de la Direction, SEC-26) : un relais de démonstration
// (clé générée dans .data/demo, hors dépôt) rejoue la planche du 18 décembre par le hook, comme en vrai.
//   pnpm demo              rejoue le scénario puis s'arrête quand la file du relais est vide
//   pnpm demo --boucle     continue avec un événement fictif toutes les 4 s (Ctrl-C pour arrêter)
//   pnpm demo --anomalie   ajoute un veto émis par un agent hors de son rôle (bandeau Anomalies)
// Le serveur doit tourner (pnpm dev) avec le même CHEMIN_CLES_PUBLIQUES, et DEPOTS_GITHUB=usine-exemple/tableau-de-bord.
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dossier = path.join(racine, ".data", "demo", "relais");
const socket = process.platform === "win32" ? "\\\\.\\pipe\\usine-relais-demo" : path.join(racine, ".data", "demo", "relais.sock");
const serveur = process.env.USINE_RELAIS_SERVEUR ?? process.env.BETTER_AUTH_URL ?? "http://127.0.0.1:3000";
const KID = "demo-poste";
const args = new Set(process.argv.slice(2));

function executer(argumentsNode) {
  const r = spawnSync(process.execPath, argumentsNode, { cwd: racine, env: process.env, stdio: "inherit" });
  if (r.status !== 0) throw new Error("échec de la préparation");
}

function preparer() {
  if (!process.env.CHEMIN_CLES_PUBLIQUES) throw new Error("CHEMIN_CLES_PUBLIQUES n'est pas défini (.env.local).");
  if (!existsSync(path.join(dossier, "cle-privee"))) {
    executer([path.join(racine, "relais", "relais.mjs"), "init", "--dossier", dossier, "--kid", KID]);
  }
  const registre = existsSync(process.env.CHEMIN_CLES_PUBLIQUES)
    ? JSON.parse(readFileSync(process.env.CHEMIN_CLES_PUBLIQUES, "utf8"))
    : { relais: [] };
  if (!registre.relais.some((r) => r.kid === KID)) {
    executer(["--import", "tsx", path.join(racine, "scripts", "cles.ts"), "enroler", KID, path.join(dossier, "cle-publique.pem")]);
  }
}

function lancerRelais() {
  const relais = spawn(process.execPath, [path.join(racine, "relais", "relais.mjs"), "servir", "--demo", "--dossier", dossier, "--socket", socket, "--serveur", serveur], {
    cwd: racine,
    stdio: ["ignore", "inherit", "inherit"],
  });
  return relais;
}

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

async function attendreSocket() {
  for (let i = 0; i < 50; i++) {
    if (process.platform === "win32" || existsSync(socket)) return;
    await attendre(100);
  }
  throw new Error("le relais de démonstration ne répond pas");
}

const sessions = {};
function declarer(agent, type, extra = {}) {
  sessions[agent] ??= randomUUID();
  const params = ["--type", type, "--agent", agent, "--session", sessions[agent], "--projet", "tableau-de-bord"];
  for (const [k, v] of Object.entries(extra)) params.push(`--${k}`, String(v));
  const r = spawnSync(process.execPath, [path.join(racine, "hooks", "envoyer-evenement.mjs"), ...params], {
    env: { ...process.env, USINE_RELAIS_SOCKET: socket },
    stdio: "ignore",
    timeout: 3000,
  });
  if (r.status !== 0) console.warn("hook : code de sortie inattendu");
}

/** La planche du 18 décembre (piste-6.html), en événements. */
function scenario() {
  const t = (agent, objet) => declarer(agent, "tache_demarree", { objet });
  const o = (agent, outil, n = 1) => {
    for (let i = 0; i < n; i++) declarer(agent, "outil_utilise", { outil });
  };
  t("responsable-amelioration-continue", "Relire les passations du jour");
  o("responsable-amelioration-continue", "Read", 3);
  t("chef-produit", "Mettre à jour le brief, paragraphe 3");
  o("chef-produit", "Read", 2);
  o("chef-produit", "Edit");
  declarer("chef-produit", "tokens", { "tokens-entree": 9800, "tokens-sortie": 2500 });
  t("directeur-technique", "Préparer le squelette de l'application");
  declarer("directeur-technique", "tache_terminee");
  t("responsable-securite", "Tracer le modèle de menaces du flux");
  o("responsable-securite", "Read", 4);
  declarer("responsable-securite", "veto");
  declarer("responsable-securite", "lecon_ecrite");
  t("auditeur-code", "Préparer la revue de la première PR");
  declarer("auditeur-code", "tache_terminee");
  t("responsable-conformite", "Titres de PR et données de client");
  declarer("responsable-conformite", "blocage", { objet: "J'attends la décision de la Sécurité sur les titres de PR." });
  t("responsable-qualite", "Préparer le plan de test");
  declarer("responsable-qualite", "tache_terminee");
  t("responsable-ops", "Aperçu privé des planches");
  declarer("responsable-ops", "validation_demandee", { reference: "github:usine-exemple/tableau-de-bord#5", objet: "Aperçu privé des planches" });
  t("directeur-general", "Point d'étape du pilote");
  declarer("directeur-general", "validation_demandee", { reference: "linear:USI-15", objet: "Choix de la piste 6" });
  t("directeur-artistique", "Dessiner la piste 6");
  o("directeur-artistique", "Write");
  declarer("directeur-artistique", "livrable_produit", { objet: "Planche de la piste 6" });
  declarer("directeur-artistique", "tokens", { "tokens-entree": 31000, "tokens-sortie": 8200 });
  t("gardien-originalite", "Contrôler la piste 6");
  o("gardien-originalite", "Read", 2);
  if (args.has("--anomalie")) declarer("chef-produit", "veto");
}

const BOUCLE = [
  ["chef-produit", "outil_utilise", { outil: "Read" }],
  ["directeur-artistique", "outil_utilise", { outil: "Edit" }],
  ["gardien-originalite", "outil_utilise", { outil: "Grep" }],
  ["responsable-securite", "outil_utilise", { outil: "Read" }],
  ["responsable-qualite", "tache_demarree", { objet: "Écrire les tests de la scène" }],
  ["responsable-qualite", "outil_utilise", { outil: "Bash" }],
  ["chef-produit", "tokens", { "tokens-entree": 1200, "tokens-sortie": 300 }],
  ["directeur-technique", "tache_demarree", { objet: "Brancher le flux en direct" }],
  ["directeur-technique", "outil_utilise", { outil: "Write" }],
  ["responsable-qualite", "tache_terminee", {}],
  ["directeur-technique", "tache_terminee", {}],
];

async function main() {
  preparer();
  const relais = lancerRelais();
  const arreter = () => {
    relais.kill("SIGTERM");
    process.exit(0);
  };
  process.on("SIGINT", arreter);
  await attendreSocket();
  scenario();
  console.log("Scénario de la planche du 18 décembre envoyé au relais (données fictives).");
  if (args.has("--boucle")) {
    let i = 0;
    for (;;) {
      await attendre(4000);
      const [agent, type, extra] = BOUCLE[i++ % BOUCLE.length];
      declarer(agent, type, extra);
    }
  }
  const file = path.join(dossier, "file");
  for (let i = 0; i < 100 && readdirSync(file).some((f) => f.endsWith(".json")); i++) await attendre(200);
  const reste = readdirSync(file).filter((f) => f.endsWith(".json")).length;
  if (reste > 0) console.log(`${reste} événements restent en file : le serveur est-il démarré ? Ils partiront au prochain lancement.`);
  arreter();
}

main().catch((e) => {
  console.error(`Démonstration : ${e instanceof Error ? e.message : "erreur"}`);
  process.exit(1);
});
