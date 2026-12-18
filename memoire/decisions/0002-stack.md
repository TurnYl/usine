# 0002 Stack de référence

- **Date** : 2026-12-18
- **Décidé par** : Anthony

| Couche | Choix | Alternative |
| --- | --- | --- |
| Langage | TypeScript | — |
| Web | Next.js (16.5.x, appliquer les correctifs de sécurité sous quelques jours) | Astro pour une vitrine |
| Style | Tailwind CSS + design system maison | CSS Modules |
| Animation | Motion, GSAP | — |
| Données | PostgreSQL + Drizzle | Supabase |
| Auth | Better Auth | Supabase Auth |
| Validation | Zod | — |
| Mobile | Expo | PWA |
| Desktop | Tauri 2 | Electron |
| Hébergement | OVHcloud (UE). Machine pas encore commandée : développement local en attendant | — |
| Tests | Vitest, Playwright, axe-core, Lighthouse CI | — |
| Production | Sentry, Plausible | — |
| Sécurité | Semgrep, OSV-Scanner, Dependabot, Gitleaks, OWASP ZAP, CSP | — |
| Usine | Claude Code (agents, skills, hooks), GitHub, GitHub Actions, Linear | — |

Un projet peut s'écarter de cette stack si son brief le justifie : noter la raison dans une décision du projet.
