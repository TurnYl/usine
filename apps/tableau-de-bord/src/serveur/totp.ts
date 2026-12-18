import { createHmac } from "node:crypto";

/** TOTP RFC 6238 (SHA-1, 6 chiffres, 30 s), compatible Better Auth : la clé est le secret en octets UTF-8. */
export function codeTotp(secret: string, instant = Date.now()): string {
  const compteur = Buffer.alloc(8);
  compteur.writeBigUInt64BE(BigInt(Math.floor(instant / 30_000)));
  const h = createHmac("sha1", Buffer.from(secret, "utf8")).update(compteur).digest();
  const o = h[h.length - 1]! & 15;
  const n = ((h[o]! & 127) << 24) | (h[o + 1]! << 16) | (h[o + 2]! << 8) | h[o + 3]!;
  return String(n % 1_000_000).padStart(6, "0");
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32(octets: Buffer): string {
  let bits = 0;
  let valeur = 0;
  let sortie = "";
  for (const o of octets) {
    valeur = (valeur << 8) | o;
    bits += 8;
    while (bits >= 5) {
      sortie += ALPHABET[(valeur >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) sortie += ALPHABET[(valeur << (5 - bits)) & 31];
  return sortie;
}

export function uriTotp(secret: string, compte: string): string {
  const params = new URLSearchParams({ secret: base32(Buffer.from(secret, "utf8")), issuer: "L'usine", digits: "6", period: "30" });
  return `otpauth://totp/${encodeURIComponent("L'usine")}:${encodeURIComponent(compte)}?${params}`;
}
