# Carte du code : tableau-de-bord

Lire ceci avant de chercher dans le code. Une ligne par endroit ; la mettre à jour dans la PR qui déplace un fichier.

## Chaîne des événements (agent → écran)
| Étape | Fichier | Exigences |
| --- | --- | --- |
| Hook Claude Code, sans clé | `hooks/envoyer-evenement.mjs` | SEC-11, 13, 14, 25 |
| Protocole partagé (table agent → pôle, signature) | `protocole/commun.mjs` | SEC-06, 07 |
| Relais de signature Ed25519 | `relais/relais.mjs` (+ `LISEZMOI.md`) | SEC-21 à 24 |
| Route d'ingestion | `src/app/api/evenements/route.ts` → `src/serveur/ingestion.ts` | SEC-12, 15, 27 à 29 |
| Schéma strict du corps | `src/serveur/schema-evenement.ts` | SEC-12 |
| Anomalies, relais muets | `src/serveur/anomalies.ts`, `surveillance.ts` | SEC-30 |
| Diffusion SSE | `src/serveur/diffusion.ts` → `src/app/api/flux/route.ts` | |

## Lecture et authentification
- Lectures filtrées (Zod) : `src/serveur/lecture.ts`, `vues.ts` ; routes `api/etat`, `api/fil`, `api/agents/[id]`, `api/projets/[id]`, `api/anomalies/[id]/vu`.
- Auth (Better Auth, TOTP, verrou progressif, codes de secours) : `src/serveur/auth.ts`, `totp.ts`, `compte.ts`, `api/auth/[...all]`, `api/deconnexion`.
- CSP, en-têtes, renvoi vers la connexion : `src/proxy.ts`. Variables : `src/env.ts`. Limites : `src/serveur/limiteur.ts`.
- Base : `src/db/schema.ts`, `client.ts` (PGlite en dev et test), migrations `drizzle/`. Purge 90 j : `src/serveur/purge.ts`, `taches.ts`.

## Interface
- Page et état : `src/app/page.tsx`, `src/composants/Usine.tsx`, `useUsine.ts`, état dérivé `src/lib/etat.ts`.
- Agents et pôles : `src/lib/usine.ts` (+ `protocole/commun.mjs` ; un test vérifie qu'ils suivent `.claude/agents/`).
- Scène : `src/scene/Scene.tsx`, postes et bulles `donnees.ts`, placement `placement.ts`, trajets `trajets.ts`.
- Décor : `decor.generated.ts`, ne jamais le lire ni l'éditer : `pnpm scene` le régénère depuis la planche
  `projets/tableau-de-bord/design/piste-6.html` (y chercher par `grep -n 'id="poste-'`, pas en entier).
- Fiches et panneaux : `src/composants/Fiches.tsx`, `Panneaux.tsx`, connexion `Connexion.tsx`. Tokens : `pnpm tokens`.

## Tests
- Vitest `tests/unit/` : `ingestion`, `relais`, `auth`, `etat` (table des agents), `scene` (bulles sans chevauchement).
- Playwright `tests/e2e/` : `connexion`, `scene`, `securite` (session partout, en-têtes, domaines tiers). Banc : `scripts/e2e-preparer.ts`.
- Démo fictive `pnpm demo`, Lighthouse `pnpm lighthouse` (serveur `scripts/lhci-serveur.mjs`, port 3300).
