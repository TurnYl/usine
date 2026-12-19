import { NextResponse, type NextRequest } from "next/server";

/** CSP stricte à nonce et en-têtes de sécurité sur chaque réponse. Ajouter ici le renvoi vers la connexion. */
export function construireCsp(nonce: string, dev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
}

export const ENTETES_FIXES: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "x-frame-options": "DENY",
  "cross-origin-opener-policy": "same-origin",
};

export function proxy(requete: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = construireCsp(nonce, process.env.NODE_ENV === "development");
  const entetes = new Headers(requete.headers);
  entetes.set("x-nonce", nonce);
  entetes.set("content-security-policy", csp);
  const reponse = NextResponse.next({ request: { headers: entetes } });
  reponse.headers.set("content-security-policy", csp);
  for (const [nom, valeur] of Object.entries(ENTETES_FIXES)) reponse.headers.set(nom, valeur);
  // HSTS : posé ici en HTTPS, et par le mandataire en production (derrière TLS terminé ailleurs).
  if (requete.nextUrl.protocol === "https:") reponse.headers.set("strict-transport-security", "max-age=63072000; includeSubDomains");
  return reponse;
}

export const config = {
  matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico).*)" }],
};
