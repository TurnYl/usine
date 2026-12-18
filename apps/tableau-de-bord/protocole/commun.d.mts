import type { KeyObject } from "node:crypto";

export declare const VERSION_SIGNATURE: "v2";
export declare const CHEMIN_INGESTION: "/api/evenements";
export declare const TAILLE_MAX_CORPS: number;
export declare const LONGUEUR_OBJET: number;
export declare const OBJET_RETIRE: string;
export declare const FENETRE_HORODATAGE_S: number;
export declare const POLE_DE_AGENT: Readonly<Record<string, string>>;
export declare const TYPES_DEMANDABLES: readonly string[];
export declare const TYPE_BATTEMENT: "battement";
export declare const TYPES_AVEC_OBJET: readonly string[];
export declare const RE_UUID: RegExp;
export declare const RE_PROJET: RegExp;
export declare const RE_OUTIL: RegExp;
export declare const RE_REFERENCE: RegExp;
export declare const TOKENS_MAX: number;
export interface PartiesSignees {
  methode: string;
  chemin: string;
  horodatage: number | string;
  nonce: string;
  corps: Uint8Array | string;
}
export declare function sha256Hex(octets: Uint8Array | string): string;
export declare function chaineCanonique(parties: PartiesSignees): string;
export declare function signer(clePrivee: KeyObject | string, parties: PartiesSignees): string;
export declare function verifierSignature(clePublique: KeyObject | string, parties: PartiesSignees, signature: unknown): boolean;
export declare const MOTIFS_SECRETS: RegExp[];
export declare function contientSecret(texte: unknown): boolean;
export declare function nettoyerObjet(brut: unknown): string | undefined;
export interface Demande {
  id: string;
  type: string;
  agent: string;
  pole: string;
  session: string;
  projet?: string;
  outil?: string;
  objet?: string;
  reference?: string;
  tokens?: { entree?: number; sortie?: number; cache?: number };
}
export declare function validerDemande(entree: unknown): { ok: true; demande: Demande } | { ok: false; motif: string };
