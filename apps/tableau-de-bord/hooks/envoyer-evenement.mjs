#!/usr/bin/env node
// Hook de l'usine (SEC-11, SEC-13, SEC-14, SEC-25). Node seul, aucune clé, aucun shell.
// Construit un événement NEUF depuis la liste blanche et l'envoie au relais par socket locale.
// Rend toujours la main avec le code 0, en moins de 2 s, même si le relais ou le serveur est absent.
//
// Deux usages :
//  1. Hook Claude Code (entrée JSON sur stdin) : PostToolUse → outil_utilise ; SubagentStop et Stop → tache_terminee.
//  2. Déclaration explicite par un agent ou l'orchestrateur :
//     node envoyer-evenement.mjs --type tache_demarree --agent chef-produit --session <uuid> --objet "Brief" --projet p
import { appendFileSync, mkdirSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POLE_DE_AGENT, TAILLE_MAX_CORPS, validerDemande } from "../protocole/commun.mjs";

const DEBUT = Date.now();
const DELAI_TOTAL_MS = 1800;
const DELAI_CONNEXION_MS = 500;
const LECTURE_STDIN_MAX = 1024 * 1024;

// Garde-fou absolu : quoi qu'il arrive, on sort avec 0 avant 2 s.
setTimeout(() => process.exit(0), DELAI_TOTAL_MS).unref();

function cheminSocket() {
  return process.env.USINE_RELAIS_SOCKET ?? (process.platform === "win32" ? "\\\\.\\pipe\\usine-relais" : "/run/usine-relais/relais.sock");
}

function journalErreur(motif) {
  // Journal local, sans le corps ni l'entrée reçue (SEC-14).
  try {
    const base =
      process.env.USINE_HOOK_JOURNAL ??
      (process.platform === "win32"
        ? path.join(process.env.LOCALAPPDATA ?? os.tmpdir(), "usine-hook", "erreurs.log")
        : path.join(process.env.XDG_STATE_HOME ?? path.join(os.homedir(), ".local", "state"), "usine-hook", "erreurs.log"));
    mkdirSync(path.dirname(base), { recursive: true });
    appendFileSync(base, `${new Date().toISOString()} ${motif}\n`);
  } catch {
    // rien : le hook ne doit jamais gêner l'agent
  }
}

function lireStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) return resolve("");
    const morceaux = [];
    let total = 0;
    const fin = () => resolve(Buffer.concat(morceaux).toString("utf8"));
    process.stdin.on("data", (m) => {
      total += m.length;
      if (total > LECTURE_STDIN_MAX) {
        process.stdin.destroy();
        return resolve("");
      }
      morceaux.push(m);
    });
    process.stdin.on("end", fin);
    process.stdin.on("error", () => resolve(""));
    setTimeout(fin, 400).unref();
  });
}

function argumentsCli(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      o[argv[i].slice(2)] = argv[i + 1];
      i++;
    }
  }
  return o;
}

/** Projet : seulement le slug du dossier `projets/<slug>`, jamais un chemin. */
function projetDepuis(cwd) {
  if (typeof cwd !== "string") return undefined;
  const m = /[\\/]projets[\\/]([a-z0-9-]{2,40})(?:[\\/]|$)/.exec(cwd);
  return m ? m[1] : undefined;
}

/** Événement neuf depuis l'entrée du hook : on ne recopie jamais tool_input, tool_response, prompt ni transcription. */
export function depuisEntreeHook(entree, envAgent) {
  if (!entree || typeof entree !== "object") return null;
  const agent = typeof entree.agent_type === "string" && Object.hasOwn(POLE_DE_AGENT, entree.agent_type) ? entree.agent_type : envAgent;
  if (!agent || !Object.hasOwn(POLE_DE_AGENT, agent)) return null;
  const session = typeof entree.session_id === "string" ? entree.session_id : undefined;
  const projet = projetDepuis(entree.cwd);
  const nom = entree.hook_event_name;
  if (nom === "PostToolUse" && typeof entree.tool_name === "string") {
    return { type: "outil_utilise", agent, session, outil: entree.tool_name, ...(projet ? { projet } : {}) };
  }
  if (nom === "SubagentStop" || nom === "Stop") return { type: "tache_terminee", agent, session, ...(projet ? { projet } : {}) };
  return null;
}

export function depuisCli(o) {
  const e = { type: o.type, agent: o.agent ?? process.env.USINE_AGENT, session: o.session ?? process.env.USINE_SESSION };
  for (const champ of ["projet", "objet", "reference", "outil"]) if (o[champ] !== undefined) e[champ] = o[champ];
  if (o["tokens-entree"] || o["tokens-sortie"] || o["tokens-cache"]) {
    e.tokens = {};
    if (o["tokens-entree"]) e.tokens.entree = Number(o["tokens-entree"]);
    if (o["tokens-sortie"]) e.tokens.sortie = Number(o["tokens-sortie"]);
    if (o["tokens-cache"]) e.tokens.cache = Number(o["tokens-cache"]);
  }
  return e;
}

function envoyer(ligne) {
  return new Promise((resolve) => {
    const reste = Math.max(100, DELAI_TOTAL_MS - (Date.now() - DEBUT) - 100);
    const c = net.createConnection(cheminSocket());
    let reponse = "";
    const echec = (motif) => {
      journalErreur(motif);
      c.destroy();
      resolve(null);
    };
    const connexion = setTimeout(() => echec("relais_injoignable"), DELAI_CONNEXION_MS);
    c.setTimeout(reste, () => echec("relais_lent"));
    c.on("connect", () => {
      clearTimeout(connexion);
      c.write(ligne + "\n");
    });
    c.on("data", (d) => {
      reponse += d.toString("utf8");
      if (reponse.length > 1024) c.destroy();
    });
    c.on("end", () => {
      clearTimeout(connexion);
      try {
        const r = JSON.parse(reponse);
        if (!r.ok) journalErreur(`refuse_${String(r.motif).slice(0, 32)}`);
        resolve(r);
      } catch {
        resolve(null);
      }
    });
    c.on("error", () => {
      clearTimeout(connexion);
      echec("relais_injoignable");
    });
  });
}

async function main() {
  const cli = argumentsCli(process.argv.slice(2));
  let brut;
  if (cli.type) {
    brut = depuisCli(cli);
  } else {
    const texte = await lireStdin();
    let entree = null;
    try {
      entree = JSON.parse(texte);
    } catch {
      entree = null;
    }
    brut = depuisEntreeHook(entree, process.env.USINE_AGENT);
  }
  if (!brut) return;
  // Même liste blanche et même filtre de secrets que le relais (qui recontrôle tout).
  const v = validerDemande(brut);
  if (!v.ok) {
    journalErreur(`invalide_${v.motif}`);
    return;
  }
  const ligne = JSON.stringify(v.demande);
  if (Buffer.byteLength(ligne) > TAILLE_MAX_CORPS) return journalErreur("trop_grand");
  const r = await envoyer(ligne);
  if (cli.type && process.env.USINE_HOOK_VERBEUX === "1") console.log(r?.ok ? `seq ${r.seq}` : "non transmis");
}

const estPrincipal = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (estPrincipal) {
  main()
    .catch(() => journalErreur("erreur"))
    .finally(() => process.exit(0));
}
