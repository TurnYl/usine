# 0004 Skills externes

- **Date** : 2026-12-18
- **Demandé par** : Anthony (« créer ou récupérer les skills s'ils existent déjà »)

## Règle
On ne récupère que des skills d'éditeurs reconnus, lus en entier avant ajout, avec licence compatible.
Les skills communautaires anonymes ne sont pas installés : un skill est une consigne exécutée par les agents,
donc un risque de chaîne d'approvisionnement. Un skill externe n'est jamais modifié sur place.

## Retenus
| Skill | Éditeur | Licence | Pôle | Installation |
| --- | --- | --- | --- | --- |
| frontend-design | Anthropic | Apache 2.0 | Design | Copié dans `.claude/skills/frontend-design/` |
| web-design-guidelines, react-best-practices, react-native-guidelines | Vercel | MIT | Qualité, Ingénierie | `npx skills add vercel-labs/agent-skills` |
| insecure-defaults, supply-chain-risk-auditor, differential-review, static-analysis, sharp-edges | Trail of Bits | voir dépôt | Sécurité | `/plugin marketplace add trailofbits/skills` puis `/plugin install <nom>` |
| next-performance | Vercel (Next.js) | MIT | Ingénierie | `npx skills add vercel/next.js --skill next-performance` |

Les skills Vercel et Trail of Bits s'installent sur le poste qui lance l'usine ; ils ne sont pas copiés ici.

## Créés par l'usine (rien de fiable n'existait, ou trop générique)
cadrage-projet, point-orchestrateur, benchmark-concurrence, brief-produit, design-tokens, controle-originalite,
nouveau-projet, threat-model, rgpd-conformite, porte-qualite, mise-en-ligne-ue.
