---
name: nouveau-projet
description: À utiliser par le pôle Ingénierie quand le design system d'un projet est prêt. Crée le squelette d'application sur la stack de référence, avec sécurité, tests et CI déjà en place.
---

# Nouveau projet

Avant tout : vérifier les versions stables actuelles (Next.js, Better Auth, Drizzle) dans leur documentation
officielle, et appliquer les derniers correctifs de sécurité.

## Étapes
1. Copier le modèle : `cp -r modeles/app-web apps/<projet>` (sans `node_modules`, `.next`), renommer `name` dans
   `package.json`, puis `pnpm install` et `pnpm test:e2e` : tout doit passer avant d'écrire une ligne.
   Le modèle contient déjà : Next.js, TypeScript strict, ESLint avec règles anti-XSS et anti-`sql.raw`,
   CSP à nonce et en-têtes (`src/proxy.ts`), variables validées par Zod au démarrage, Vitest,
   Playwright avec axe et contrôle des domaines tiers, Lighthouse CI, Tailwind sans kit.
2. CI : copier `.github/workflows/modele-app-web.yml` en `.github/workflows/<projet>.yml` et remplacer
   `modeles/app-web` par `apps/<projet>` et `modele-app-web` par `<projet>` (ZAP, OSV et Semgrep inclus).
3. Thème : remplacer le `@theme` de `src/app/globals.css` par les tokens du Design (skill `design-tokens`).
4. Ajouter ce que le modèle n'a pas encore, selon le projet :
   - base : drizzle-orm + drizzle-kit, PostgreSQL en production, PGlite en développement et en test
     (référence : `apps/tableau-de-bord/src/db/client.ts`) ;
   - auth : Better Auth, double authentification, cookies `__Host-`, `Secure`, `HttpOnly`, `SameSite=Lax`,
     verrou progressif (référence : `apps/tableau-de-bord/src/serveur/auth.ts`, à adapter) ;
   - limitation de débit sur connexion et API ; chaque variable nouvelle dans `src/env.ts` et `.env.example`.
5. `CARTE.md` (copiée du modèle) : la compléter à chaque fichier ou dossier important ajouté.
6. `README.md` du projet : lancer en local, variables d'environnement, commandes de test.

## Fin
Passation (skill `memoire-usine`). Ce qui a été ajouté à l'étape 4 dans deux projets de suite remonte dans le modèle.
