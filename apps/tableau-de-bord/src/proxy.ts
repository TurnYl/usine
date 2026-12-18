import { NextResponse, type NextRequest } from "next/server";

/**
 * SEC-17 : CSP à nonce et en-têtes de sécurité sur chaque réponse. SEC-04 : renvoi vers la connexion sans cookie ;
 * ce n'est qu'un confort, chaque route et chaque page revérifie la session elle-même.
 */
const PAGES_PUBLIQUES = ["/connexion"];
const NOM_COOKIE_SESSION = "__Host-usine-session";

export function proxy(requete: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV === "development";
  const https = requete.nextUrl.protocol === "https:";
  const csp = [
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

  const chemin = requete.nextUrl.pathname;
  const estPage = !chemin.startsWith("/api/") && !chemin.startsWith("/_next/");
  let reponse: NextResponse;
  if (estPage && !PAGES_PUBLIQUES.includes(chemin) && !requete.cookies.has(NOM_COOKIE_SESSION)) {
    const url = requete.nextUrl.clone();
    url.pathname = "/connexion";
    url.search = "";
    const retour = chemin + requete.nextUrl.search;
    if (retour !== "/") url.searchParams.set("retour", retour);
    reponse = NextResponse.redirect(url);
  } else {
    const entetes = new Headers(requete.headers);
    entetes.set("x-nonce", nonce);
    entetes.set("content-security-policy", csp);
    reponse = NextResponse.next({ request: { headers: entetes } });
  }
  reponse.headers.set("content-security-policy", csp);
  reponse.headers.set("x-content-type-options", "nosniff");
  reponse.headers.set("referrer-policy", "no-referrer");
  reponse.headers.set("permissions-policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  reponse.headers.set("x-frame-options", "DENY");
  reponse.headers.set("cross-origin-opener-policy", "same-origin");
  if (https) reponse.headers.set("strict-transport-security", "max-age=63072000; includeSubDomains");
  return reponse;
}

export const config = {
  matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico).*)" }],
};
