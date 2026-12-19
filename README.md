# Usine

Organisation d'agents Claude Code qui conçoit, construit et met en ligne des applications web
(et un peu de mobile et de desktop), avec trois priorités : sécurité, design original, UX/UI.

## Démarrer
Lancer la Direction comme agent principal, depuis ce dossier :

```bash
claude --agent directeur-general
```

puis décrire l'application voulue. La Direction cadre, fait travailler les pôles et revient vers vous
pour les points d'étape et chaque mise en ligne.

## Contenu
| Dossier | Rôle |
| --- | --- |
| `CLAUDE.md` | Règles lues par tous les agents à chaque session |
| `.claude/agents/` | Un fichier par rôle de l'organigramme |
| `.claude/skills/` | Méthodes partagées (mémoire, rétrospective, DA anti-template…) |
| `memoire/` | Procédures, leçons, décisions, passations, rétrospectives |
| `outils/` | Contrôle de la mémoire, installation des outils de sécurité, verdict ZAP |
| `modeles/` | Modèle d'application web prêt à copier (skill `nouveau-projet`) |
| `projets/` | Un dossier par projet : brief, design, sécurité, qualité (créé au premier projet) |

## État de l'installation
- Agents en place : directeur-general, responsable-amelioration-continue, chef-produit,
  directeur-artistique, gardien-originalite, designer-ui, directeur-technique, dev-front, dev-back, responsable-securite,
  auditeur-code, responsable-conformite, pentesteur-applicatif, pentesteur-systeme, responsable-qualite, responsable-ops.
- Skills de l'usine : memoire-usine, retrospective, da-anti-template, cadrage-projet, point-orchestrateur,
  benchmark-concurrence, brief-produit, design-tokens, controle-originalite, nouveau-projet, threat-model,
  rgpd-conformite, porte-qualite, mise-en-ligne-ue, test-intrusion-continu, reunion-cab.
- Skill récupéré : frontend-design (Anthropic, Apache 2.0).
- À installer sur le poste qui lance l'usine (détail : `memoire/decisions/0004-skills-externes.md`) :
  ```bash
  npx skills add vercel-labs/agent-skills
  npx skills add vercel/next.js --skill next-performance
  ```
  puis dans Claude Code : `/plugin marketplace add trailofbits/skills`.
- À créer ensuite : les autres sous-agents de l'organigramme, au fil du pilote.
- Premier projet : le tableau de bord des agents en temps réel (en attente du serveur OVHcloud).
- Mode en cours : auto-apprentissage, un cycle par semaine en pull request
  (`memoire/decisions/0006-mode-auto-apprentissage.md`).
- Outils de sécurité sur le poste : `bash outils/installer-outils-securite.sh` (Linux, macOS, WSL) ou
  `powershell -ExecutionPolicy Bypass -File outils\installer-outils-securite.ps1` (Windows).
- Contrôle local de la mémoire avant une PR : `node outils/verifier-memoire.mjs`.
