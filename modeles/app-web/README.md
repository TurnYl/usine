# Modèle d'application web de l'usine

Point de départ de toute app web (skill `nouveau-projet`). Vérifié par `.github/workflows/modele-app-web.yml`.

## Déjà en place
- Next.js 16, React 19, TypeScript strict, Tailwind 4 sans kit d'interface.
- Sécurité : CSP à nonce et en-têtes (`src/proxy.ts`), variables validées par Zod au démarrage (`src/env.ts`),
  ESLint qui interdit `dangerouslySetInnerHTML`, `innerHTML`, `sql.raw` et `eval`.
- Tests : Vitest (`tests/unit`), Playwright avec axe et contrôle des domaines tiers (`tests/e2e`), Lighthouse CI.
- CI : lint, types, tests, build, Playwright, Lighthouse, ZAP baseline, OSV-Scanner, Semgrep.

## Pas encore dedans (à ajouter par projet)
Base de données (Drizzle), authentification (Better Auth), limitation de débit : voir le skill `nouveau-projet`, étape 4.

## Commandes
```bash
pnpm install
pnpm dev          # http://127.0.0.1:3000
pnpm test         # Vitest
pnpm test:e2e     # build puis Playwright
pnpm lighthouse   # après pnpm build
```
