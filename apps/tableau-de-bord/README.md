# Tableau de bord des agents (pilote)

Écran privé d'Anthony : la scène isométrique de la piste 6 animée par les événements des agents, la pointeuse,
le bureau d'Anthony (validations et anomalies), le fil, les fiches agent et projet.
Architecture : `projets/tableau-de-bord/architecture.md`. Exigences : `projets/tableau-de-bord/securite/exigences.md`.

## Lancer en local, sur données fictives (seul usage permis sous le compte du développeur, SEC-26)
```sh
pnpm install
cp .env.example .env.local            # remplir BETTER_AUTH_SECRET (openssl rand -base64 48) ; DEPOTS_GITHUB=usine-exemple/tableau-de-bord
pnpm compte:creer anthony@exemple.test   # serveur arrêté ; affiche l'URI TOTP et 10 codes de secours une seule fois
pnpm build && pnpm start              # ou pnpm dev
pnpm demo                             # relais de démonstration + planche du 18 décembre ; --boucle, --anomalie
```
Ouvrir http://localhost:3000 (l'origine doit être celle de `BETTER_AUTH_URL`).

## Variables d'environnement
Voir `.env.example`. Le serveur ne détient que des clés **publiques** (`CHEMIN_CLES_PUBLIQUES`) ; les clés privées
restent dans le dossier du relais. `pnpm cle enroler|revoquer|lister` gère le registre.

## Commandes
| Commande | Rôle |
| --- | --- |
| `pnpm lint`, `pnpm typecheck` | ESLint (règles SEC-16, SEC-18), TypeScript strict |
| `pnpm test` | Vitest : signature, rejeu, liste blanche, cohérence, quotas, purge, relais, hook, auth, état, scène |
| `pnpm test:e2e` | build puis Playwright (Chrome) + axe, sur une base PGlite neuve dans `.e2e/` |
| `pnpm tokens`, `pnpm scene` | régénèrent `src/styles/tokens.css` et `src/scene/decor.generated.ts` depuis le Design |
| `pnpm purge` | purge à 90 jours (le serveur la fait aussi chaque jour) |
| `pnpm db:generer`, `pnpm db:migrer` | migrations Drizzle (PostgreSQL : rôle propriétaire seulement) |

## Pièces
- `protocole/commun.mjs` : liste blanche, filtre de secrets, chaîne signée v2 (Node seul).
- `hooks/envoyer-evenement.mjs` : hook Claude Code, sans clé, code 0 en moins de 2 s.
- `relais/` : relais de signature Ed25519 (voir `relais/LISEZMOI.md`, unité systemd modèle).
- `src/serveur/` : ingestion, cohérence, anomalies, auth, lecture ; `src/app/api/` : routes ; `src/scene/` : scène.
