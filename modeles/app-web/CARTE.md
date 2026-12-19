# Carte du code : <projet>

Lire ceci avant de chercher dans le code. Une ligne par endroit ; la mettre à jour dans la PR qui déplace un fichier.

- CSP et en-têtes : `src/proxy.ts`. Variables validées : `src/env.ts`, vérifiées au démarrage par `src/instrumentation.ts`.
- Pages : `src/app/`. Thème (tokens du projet) : `src/app/globals.css`.
- Tests : Vitest `tests/unit/`, Playwright + axe `tests/e2e/`, Lighthouse `lighthouserc.json`.
