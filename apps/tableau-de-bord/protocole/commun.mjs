// Protocole des événements (révision 2), partagé par le hook, le relais et le serveur.
// Node seul, aucune dépendance npm : le hook et le relais doivent tourner sans `node_modules`.
import { createHash, randomUUID, sign, verify } from "node:crypto";

export const VERSION_SIGNATURE = "v2";
export const CHEMIN_INGESTION = "/api/evenements";
export const TAILLE_MAX_CORPS = 8 * 1024;
export const LONGUEUR_OBJET = 120;
export const OBJET_RETIRE = "[objet retiré]";
export const FENETRE_HORODATAGE_S = 300;

/** Table agent → pôle (fiches de `.claude/agents/`) ; un test vérifie qu'elle suit les fiches. */
export const POLE_DE_AGENT = Object.freeze({
  "directeur-general": "Direction",
  "responsable-amelioration-continue": "Direction",
  "chef-produit": "Produit",
  "directeur-artistique": "Design",
  "gardien-originalite": "Design",
  "designer-ui": "Design",
  "directeur-technique": "Ingénierie",
  "dev-front": "Ingénierie",
  "dev-back": "Ingénierie",
  "responsable-securite": "Sécurité",
  "auditeur-code": "Sécurité",
  "responsable-conformite": "Sécurité",
  "pentesteur-applicatif": "Sécurité",
  "pentesteur-systeme": "Sécurité",
  "responsable-qualite": "Qualité",
  "responsable-ops": "Mise en ligne",
});

export const TYPES_DEMANDABLES = Object.freeze([
  "tache_demarree",
  "outil_utilise",
  "tache_terminee",
  "livrable_produit",
  "veto",
  "lecon_ecrite",
  "procedure_ecrite",
  "validation_demandee",
  "validation_resolue",
  "blocage",
  "tokens",
]);
/** Réservé au relais : refusé s'il vient du hook ou d'un appelant de la socket. */
export const TYPE_BATTEMENT = "battement";
export const TYPES_AVEC_OBJET = Object.freeze(["tache_demarree", "livrable_produit", "blocage", "validation_demandee"]);

export const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const RE_PROJET = /^[a-z0-9-]{2,40}$/;
export const RE_OUTIL = /^[A-Za-z0-9_:.-]{1,64}$/;
export const RE_REFERENCE = /^(?:github:[A-Za-z0-9_.-]{1,39}\/[A-Za-z0-9_.-]{1,100}#[1-9][0-9]{0,6}|linear:[A-Z][A-Z0-9]{1,9}-[1-9][0-9]{0,6})$/;
export const TOKENS_MAX = 10_000_000;

export function sha256Hex(octets) {
  return createHash("sha256").update(octets).digest("hex");
}

/** Chaîne signée (SEC-07) : v2\nméthode\nchemin\nhorodatage\nnonce\nsha256(corps brut). */
export function chaineCanonique({ methode, chemin, horodatage, nonce, corps }) {
  return [VERSION_SIGNATURE, methode.toUpperCase(), chemin, String(horodatage), nonce, sha256Hex(corps)].join("\n");
}

/** Signature Ed25519 en base64url. `clePrivee` : KeyObject ou PEM. */
export function signer(clePrivee, parties) {
  return sign(null, Buffer.from(chaineCanonique(parties)), clePrivee).toString("base64url");
}

/** Vérifie une signature Ed25519 base64url. Ne lève jamais : faux sur toute entrée mal formée. */
export function verifierSignature(clePublique, parties, signature) {
  if (typeof signature !== "string" || !/^[A-Za-z0-9_-]{86}$/.test(signature)) return false;
  try {
    const octets = Buffer.from(signature, "base64url");
    if (octets.length !== 64) return false;
    return verify(null, Buffer.from(chaineCanonique(parties)), clePublique, octets);
  } catch {
    return false;
  }
}

// Motifs de secrets (inspirés des règles Gitleaks). Un seul trouvé suffit à retirer l'objet.
export const MOTIFS_SECRETS = [
  /\b(?:AKIA|ASIA|AGPA|AIDA|AROA)[0-9A-Z]{16}\b/, // clé d'accès AWS
  /aws_secret_access_key/i,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/, // jetons GitHub
  /\bgithub_pat_[A-Za-z0-9_]{20,}/,
  /\blin_(?:api|oauth)_[A-Za-z0-9]{20,}/, // Linear
  /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{16,}/, // OpenAI, Anthropic et assimilés
  /\bxox[abprs]-[A-Za-z0-9-]{10,}/, // Slack
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/, // JWT
  /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/, // clé PEM
  /\b(?:pass(?:word|wd)?|pwd|mot[ _-]?de[ _-]?passe|secret|token|jeton|api[_-]?key|cl[ée])\s*[=:]\s*\S+/i,
  /\b[A-Z][A-Z0-9_]{2,}=\S+/, // ligne de fichier .env
  /:\/\/[^\s:/@]+:[^\s@/]+@/, // URL avec identifiants
  /\b(?:-p|--password)[ =]\S+/, // mot de passe en argument de commande
];

function entropie(s) {
  const n = new Map();
  for (const c of s) n.set(c, (n.get(c) ?? 0) + 1);
  let h = 0;
  for (const k of n.values()) {
    const p = k / s.length;
    h -= p * Math.log2(p);
  }
  return h;
}

/** Vrai si le texte contient un motif de secret ou une chaîne à forte entropie de plus de 32 caractères. */
export function contientSecret(texte) {
  if (typeof texte !== "string") return false;
  if (MOTIFS_SECRETS.some((m) => m.test(texte))) return true;
  const morceaux = texte.match(/[A-Za-z0-9+/=_-]{33,}/g) ?? [];
  return morceaux.some((m) => entropie(m) > 3.5);
}

/** Objet affichable : une ligne, sans caractère de contrôle, 120 caractères au plus ; secret trouvé → « [objet retiré] ». */
export function nettoyerObjet(brut) {
  if (typeof brut !== "string") return undefined;
  // Contrôle sur le texte complet, avant troncature (une clé coupée passerait sinon).
  if (contientSecret(brut)) return OBJET_RETIRE;
  const uneLigne = brut.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim();
  if (!uneLigne) return undefined;
  const coupe = [...uneLigne].slice(0, LONGUEUR_OBJET).join("");
  return contientSecret(coupe) ? OBJET_RETIRE : coupe;
}

const CHAMPS_DEMANDE = new Set(["id", "type", "agent", "pole", "session", "projet", "outil", "objet", "reference", "tokens"]);
const CHAMPS_INTERDITS = new Set(["seq", "kid", "horodatage", "nonce", "signature", "tool_input", "tool_response", "prompt", "transcript_path"]);

/**
 * Contrôle d'une demande d'événement venue de la socket (SEC-23), même liste blanche que le hook.
 * Renvoie { ok: true, demande } (objet neuf, nettoyé) ou { ok: false, motif } (motif énuméré, jamais de texte libre).
 */
export function validerDemande(entree) {
  if (entree === null || typeof entree !== "object" || Array.isArray(entree)) return { ok: false, motif: "json" };
  const cles = Object.keys(entree);
  if (cles.length > CHAMPS_DEMANDE.size) return { ok: false, motif: "champ_inconnu" };
  for (const c of cles) {
    if (CHAMPS_INTERDITS.has(c)) return { ok: false, motif: "champ_interdit" };
    if (!CHAMPS_DEMANDE.has(c)) return { ok: false, motif: "champ_inconnu" };
  }
  const { type, agent, session } = entree;
  if (type === TYPE_BATTEMENT) return { ok: false, motif: "champ_interdit" };
  if (!TYPES_DEMANDABLES.includes(type)) return { ok: false, motif: "type" };
  if (typeof agent !== "string" || !Object.hasOwn(POLE_DE_AGENT, agent)) return { ok: false, motif: "agent" };
  const pole = POLE_DE_AGENT[agent];
  if (entree.pole !== undefined && entree.pole !== pole) return { ok: false, motif: "pole" };
  if (typeof session !== "string" || !RE_UUID.test(session)) return { ok: false, motif: "session" };
  const id = entree.id ?? randomUUID();
  if (typeof id !== "string" || !RE_UUID.test(id)) return { ok: false, motif: "id" };
  const demande = { id, type, agent, pole, session };
  if (entree.projet !== undefined) {
    if (typeof entree.projet !== "string" || !RE_PROJET.test(entree.projet)) return { ok: false, motif: "projet" };
    demande.projet = entree.projet;
  }
  if (entree.outil !== undefined) {
    if (typeof entree.outil !== "string" || !RE_OUTIL.test(entree.outil)) return { ok: false, motif: "outil" };
    demande.outil = entree.outil;
  }
  if (entree.objet !== undefined) {
    if (!TYPES_AVEC_OBJET.includes(type) || typeof entree.objet !== "string") return { ok: false, motif: "objet" };
    const objet = nettoyerObjet(entree.objet);
    if (objet !== undefined) demande.objet = objet;
  }
  if (entree.reference !== undefined) {
    if (typeof entree.reference !== "string" || !RE_REFERENCE.test(entree.reference)) return { ok: false, motif: "reference" };
    demande.reference = entree.reference;
  }
  if (entree.tokens !== undefined) {
    const t = entree.tokens;
    if (t === null || typeof t !== "object" || Array.isArray(t)) return { ok: false, motif: "tokens" };
    const tokens = {};
    for (const k of Object.keys(t)) {
      if (!["entree", "sortie", "cache"].includes(k)) return { ok: false, motif: "tokens" };
      const v = t[k];
      if (!Number.isSafeInteger(v) || v < 0 || v > TOKENS_MAX) return { ok: false, motif: "tokens" };
      tokens[k] = v;
    }
    demande.tokens = tokens;
  }
  return { ok: true, demande };
}
