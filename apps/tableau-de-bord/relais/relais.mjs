#!/usr/bin/env node
// Relais de signature de l'usine (SEC-21 à SEC-24). Node seul, aucune dépendance npm, aucun shell.
// Seul détenteur de la clé privée Ed25519 ; les hooks lui parlent par socket locale, jamais par le réseau.
//
//   node relais.mjs init  --dossier <d> --kid <kid>     génère la paire (la clé privée n'est jamais affichée)
//   node relais.mjs servir --dossier <d> [--socket <s>] [--serveur <url>] [--demo]
//
// Linux : socket Unix (défaut /run/usine-relais/relais.sock), droits 0660, groupe usine-emetteurs (unité systemd).
// Windows : tube nommé (défaut \\.\pipe\usine-relais) ; ACL posée à l'installation (voir LISEZMOI.md).
import { createPrivateKey, generateKeyPairSync, randomUUID } from "node:crypto";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
  appendFileSync,
} from "node:fs";
import { request as requeteHttp } from "node:http";
import { request as requeteHttps } from "node:https";
import net from "node:net";
import path from "node:path";
import { CHEMIN_INGESTION, TAILLE_MAX_CORPS, TYPE_BATTEMENT, signer, validerDemande } from "../protocole/commun.mjs";

const FILE_MAX = 1000;
const FILE_DUREE_MS = 24 * 3600_000;
const QUOTA_SESSION_MIN = 60;
const BATTEMENT_MS = 60_000;
const DELAI_LECTURE_MS = 1000;
const JOURNAL_JOURS = 90;

function options(argv) {
  const o = { commande: argv[0] && !argv[0].startsWith("--") ? argv[0] : "servir" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--demo") o.demo = true;
    else if (a.startsWith("--")) o[a.slice(2)] = argv[++i];
  }
  o.dossier = path.resolve(o.dossier ?? process.env.USINE_RELAIS_DOSSIER ?? "/var/lib/usine-relais");
  o.socket = o.socket ?? process.env.USINE_RELAIS_SOCKET ?? (process.platform === "win32" ? "\\\\.\\pipe\\usine-relais" : "/run/usine-relais/relais.sock");
  o.serveur = o.serveur ?? process.env.USINE_RELAIS_SERVEUR ?? "http://127.0.0.1:3000";
  return o;
}

function ecrireAtomique(fichier, contenu, mode = 0o600) {
  const tmp = `${fichier}.${process.pid}.tmp`;
  writeFileSync(tmp, contenu, { mode });
  renameSync(tmp, fichier);
}

// ---------- init : génération de la paire ----------
function initialiser(o) {
  const kid = o.kid;
  if (!kid || !/^[a-z0-9][a-z0-9-]{2,62}$/.test(kid)) throw new Error("kid invalide (minuscules, chiffres, tirets)");
  mkdirSync(o.dossier, { recursive: true, mode: 0o700 });
  const prive = path.join(o.dossier, "cle-privee");
  if (existsSync(prive)) throw new Error("Une clé existe déjà dans ce dossier. Rotation : nouveau dossier et nouveau kid.");
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  writeFileSync(prive, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o400 });
  writeFileSync(path.join(o.dossier, "cle-publique.pem"), publicKey.export({ type: "spki", format: "pem" }), { mode: 0o444 });
  writeFileSync(path.join(o.dossier, "kid"), kid + "\n", { mode: 0o444 });
  console.log(`Paire Ed25519 créée pour ${kid}. Clé publique à enrôler : ${path.join(o.dossier, "cle-publique.pem")}`);
}

// ---------- service ----------
class Relais {
  constructor(o) {
    this.o = o;
    this.dossierFile = path.join(o.dossier, "file");
    this.dossierJournal = path.join(o.dossier, "journal");
    mkdirSync(this.dossierFile, { recursive: true, mode: 0o700 });
    mkdirSync(this.dossierJournal, { recursive: true, mode: 0o750 });
    this.cle = createPrivateKey(readFileSync(path.join(o.dossier, "cle-privee")));
    this.kid = readFileSync(path.join(o.dossier, "kid"), "utf8").trim();
    const fichierSeq = path.join(o.dossier, "seq");
    this.fichierSeq = fichierSeq;
    this.seq = existsSync(fichierSeq) ? Number(readFileSync(fichierSeq, "utf8")) || 0 : 0;
    this.quotas = new Map();
    this.envoiEnCours = false;
    this.attente = 1000;
    this.minuteur = null;
  }

  journaliser(entree) {
    // SEC-24 : jamais d'objet ni de corps dans le journal.
    const ligne = JSON.stringify({ quand: new Date().toISOString(), ...entree }) + "\n";
    const jour = new Date().toISOString().slice(0, 10);
    try {
      appendFileSync(path.join(this.dossierJournal, `${jour}.jsonl`), ligne, { mode: 0o640 });
    } catch {
      // Le journal ne doit jamais faire tomber le relais.
    }
  }

  purgerJournal() {
    const limite = Date.now() - JOURNAL_JOURS * 24 * 3600_000;
    for (const f of readdirSync(this.dossierJournal)) {
      const p = path.join(this.dossierJournal, f);
      if (statSync(p).mtimeMs < limite) rmSync(p, { force: true });
    }
  }

  fichiersEnFile() {
    return readdirSync(this.dossierFile).filter((f) => /^[0-9]{12}\.json$/.test(f)).sort();
  }

  quotaSession(session) {
    const maintenant = Date.now();
    const liste = (this.quotas.get(session) ?? []).filter((t) => t > maintenant - 60_000);
    if (liste.length >= QUOTA_SESSION_MIN) {
      this.quotas.set(session, liste);
      return false;
    }
    liste.push(maintenant);
    this.quotas.set(session, liste);
    if (this.quotas.size > 5000) this.quotas.clear();
    return true;
  }

  /** Pose seq et horodatage, met en file sur disque (persistant), puis réveille l'envoi. */
  enfiler(contenu) {
    this.seq += 1;
    ecrireAtomique(this.fichierSeq, String(this.seq));
    const corps = { ...contenu, seq: this.seq, horodatage: new Date().toISOString() };
    ecrireAtomique(path.join(this.dossierFile, String(this.seq).padStart(12, "0") + ".json"), JSON.stringify(corps));
    this.reveiller(0);
    return this.seq;
  }

  /** Une demande venue de la socket : une ligne JSON de 8 Ko au plus (SEC-23). */
  traiterLigne(ligne) {
    let entree;
    try {
      entree = JSON.parse(ligne);
    } catch {
      this.journaliser({ resultat: "refuse", motif: "json" });
      return { ok: false, motif: "json" };
    }
    const v = validerDemande(entree);
    const declare = typeof entree === "object" && entree !== null ? entree : {};
    const trace = {
      session: typeof declare.session === "string" ? declare.session.slice(0, 36) : null,
      agent: typeof declare.agent === "string" ? declare.agent.slice(0, 64) : null,
      type: typeof declare.type === "string" ? declare.type.slice(0, 32) : null,
    };
    if (!v.ok) {
      this.journaliser({ ...trace, resultat: "refuse", motif: v.motif });
      return { ok: false, motif: v.motif };
    }
    if (!this.quotaSession(v.demande.session)) {
      this.journaliser({ ...trace, resultat: "refuse", motif: "quota" });
      return { ok: false, motif: "quota" };
    }
    if (this.fichiersEnFile().length >= FILE_MAX) {
      this.journaliser({ ...trace, resultat: "refuse", motif: "file_pleine" });
      return { ok: false, motif: "file_pleine" };
    }
    const seq = this.enfiler(v.demande);
    this.journaliser({ ...trace, seq, resultat: "accepte" });
    return { ok: true, seq };
  }

  battre() {
    // Pas de battement en file si le serveur est absent : la file garde la place des vrais événements.
    if (this.fichiersEnFile().length > 0) return;
    this.enfiler({ id: randomUUID(), type: TYPE_BATTEMENT });
  }

  reveiller(delai) {
    if (this.minuteur) return;
    this.minuteur = setTimeout(() => {
      this.minuteur = null;
      void this.envoyer();
    }, delai);
  }

  poster(corps) {
    const horodatage = Math.floor(Date.now() / 1000);
    const nonce = randomUUID();
    const signature = signer(this.cle, { methode: "POST", chemin: CHEMIN_INGESTION, horodatage, nonce, corps });
    const url = new URL(CHEMIN_INGESTION, this.o.serveur);
    const req = url.protocol === "https:" ? requeteHttps : requeteHttp;
    return new Promise((resolve) => {
      const r = req(
        url,
        {
          method: "POST",
          timeout: 5000,
          headers: {
            "content-type": "application/json",
            "content-length": Buffer.byteLength(corps),
            "x-usine-kid": this.kid,
            "x-usine-horodatage": String(horodatage),
            "x-usine-nonce": nonce,
            "x-usine-signature": signature,
          },
        },
        (res) => {
          res.resume();
          resolve(res.statusCode ?? 0);
        },
      );
      r.on("timeout", () => r.destroy());
      r.on("error", () => resolve(0));
      r.end(corps);
    });
  }

  /** Envoi strictement dans l'ordre de seq ; le serveur refuse un seq déjà vu. */
  async envoyer() {
    if (this.envoiEnCours) return;
    this.envoiEnCours = true;
    try {
      for (;;) {
        const [premier] = this.fichiersEnFile();
        if (!premier) break;
        const chemin = path.join(this.dossierFile, premier);
        const corps = readFileSync(chemin, "utf8");
        const { seq, horodatage, type } = JSON.parse(corps);
        if (Date.parse(horodatage) < Date.now() - FILE_DUREE_MS) {
          unlinkSync(chemin);
          this.journaliser({ seq, type, resultat: "expire", motif: "file_24h" });
          continue;
        }
        const statut = await this.poster(corps);
        if (statut >= 200 && statut < 300) {
          unlinkSync(chemin);
          this.attente = 1000;
        } else if (statut >= 400 && statut < 500) {
          unlinkSync(chemin);
          this.journaliser({ seq, type, resultat: "refuse_serveur", motif: `http_${statut}` });
        } else {
          this.reveiller(this.attente);
          this.attente = Math.min(this.attente * 2, 30_000);
          break;
        }
      }
    } finally {
      this.envoiEnCours = false;
    }
  }

  ecouter() {
    const { socket } = this.o;
    if (process.platform !== "win32") {
      mkdirSync(path.dirname(socket), { recursive: true });
      if (existsSync(socket)) unlinkSync(socket);
    }
    const serveur = net.createServer({ allowHalfOpen: false }, (c) => this.connexion(c));
    serveur.maxConnections = 64;
    serveur.listen(socket, () => {
      if (process.platform !== "win32") chmodSync(socket, 0o660);
      console.log(`Relais ${this.kid} à l'écoute sur la socket locale.`);
    });
    this.purgerJournal();
    setInterval(() => this.purgerJournal(), 24 * 3600_000).unref();
    setInterval(() => this.battre(), BATTEMENT_MS);
    this.battre();
    this.reveiller(0);
    const arreter = () => {
      serveur.close();
      process.exit(0);
    };
    process.on("SIGTERM", arreter);
    process.on("SIGINT", arreter);
  }

  connexion(c) {
    let tampon = Buffer.alloc(0);
    let fini = false;
    const repondre = (r) => {
      if (fini) return;
      fini = true;
      c.end(JSON.stringify(r) + "\n");
    };
    c.setTimeout(DELAI_LECTURE_MS, () => {
      if (!fini) this.journaliser({ resultat: "refuse", motif: "delai" });
      repondre({ ok: false, motif: "delai" });
      c.destroy();
    });
    c.on("data", (morceau) => {
      if (fini) return;
      tampon = Buffer.concat([tampon, morceau]);
      const fin = tampon.indexOf(0x0a);
      if (fin === -1 && tampon.length > TAILLE_MAX_CORPS) {
        this.journaliser({ resultat: "refuse", motif: "taille" });
        repondre({ ok: false, motif: "taille" });
        c.destroy();
        return;
      }
      if (fin === -1) return;
      if (fin > TAILLE_MAX_CORPS) {
        this.journaliser({ resultat: "refuse", motif: "taille" });
        repondre({ ok: false, motif: "taille" });
        return;
      }
      repondre(this.traiterLigne(tampon.subarray(0, fin).toString("utf8")));
    });
    c.on("error", () => c.destroy());
  }
}

function main() {
  const o = options(process.argv.slice(2));
  if (o.commande === "init") return initialiser(o);
  if (o.commande !== "servir") throw new Error("Commande inconnue (init ou servir).");
  // SEC-21 : hors démonstration, le relais ne tourne pas sous un compte humain (Linux : uid ≥ 1000).
  if (!o.demo && process.platform !== "win32" && typeof process.getuid === "function" && process.getuid() >= 1000) {
    throw new Error("Le relais doit tourner sous le compte système usine-relais (ou avec --demo sur données fictives).");
  }
  new Relais(o).ecouter();
}

try {
  main();
} catch (e) {
  console.error(`Relais : ${e instanceof Error ? e.message : "erreur"}`);
  process.exit(1);
}
