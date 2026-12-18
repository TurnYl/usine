---
name: nouveau-projet
description: À utiliser par le pôle Ingénierie quand le design system d'un projet est prêt. Crée le squelette d'application sur la stack de référence, avec sécurité, tests et CI déjà en place.
---

# Nouveau projet

Avant tout : vérifier les versions stables actuelles (Next.js, Better Auth, Drizzle) dans leur documentation
officielle, et appliquer les derniers correctifs de sécurité.

## Étapes
1. Next.js (App Router, TypeScript strict, ESLint), gestionnaire `pnpm`.
2. Dépendances : drizzle-orm + drizzle-kit, PostgreSQL local (Docker Compose), better-auth, zod,
   tailwindcss, motion. Rien d'autre sans raison écrite.
3. Thème : brancher `tokens.json` du Design (skill `design-tokens`). Aucun kit d'interface tel quel.
4. Sécurité par défaut :
   - en-têtes : Content-Security-Policy stricte (nonce), HSTS, X-Content-Type-Options, Referrer-Policy,
     Permissions-Policy, frame-ancestors 'none' ;
   - validation Zod de toute entrée serveur (actions, routes, variables d'environnement au démarrage) ;
   - auth Better Auth avec double authentification disponible, cookies `Secure`, `HttpOnly`, `SameSite=Lax` ;
   - limitation de débit sur connexion et API ;
   - `.env.example` sans valeur réelle, `.env*` dans `.gitignore`.
5. Tests : Vitest, Playwright, axe-core (via Playwright), Lighthouse CI.
6. CI GitHub Actions : lint, types, tests, Gitleaks, OSV-Scanner, Semgrep, build ; Dependabot activé.
7. `README.md` du projet : lancer en local, variables d'environnement, commandes de test.

## Fin
Passation (skill `memoire-usine`). À la deuxième utilisation, transformer ce skill en modèle de dépôt GitHub.
