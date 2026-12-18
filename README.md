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
| `projets/` | Un dossier par projet : brief, design, sécurité, qualité (créé au premier projet) |

## État de l'installation
- Agents en place : directeur-general, responsable-amelioration-continue, chef-produit,
  directeur-artistique, gardien-originalite, directeur-technique, responsable-securite,
  auditeur-code, responsable-conformite, responsable-qualite, responsable-ops.
- Skills en place : memoire-usine, retrospective, da-anti-template.
- À créer ensuite : les autres sous-agents de l'organigramme et 11 skills
  (cadrage-projet, point-orchestrateur, benchmark-concurrence, brief-produit, design-tokens,
  controle-originalite, nouveau-projet, threat-model, rgpd-conformite, porte-qualite, mise-en-ligne-ue).
- Premier projet : le tableau de bord des agents en temps réel.
