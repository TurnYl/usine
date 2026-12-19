---
name: porte-qualite
description: À utiliser par le pôle Qualité sur chaque pull request prête à fusionner. Lance tests, accessibilité et performance avec des seuils fixes et rend un verdict passe ou bloque.
---

# Porte qualité

## Contrôles et seuils
| Contrôle | Outil | Seuil pour passer |
| --- | --- | --- |
| Types et lint | `tsc --noEmit`, ESLint | 0 erreur |
| Tests unitaires | Vitest | 0 échec ; tout nouveau code métier testé |
| Parcours | Playwright | 0 échec sur les parcours clés du brief |
| Accessibilité | axe-core dans Playwright | 0 violation sérieuse ou critique |
| Performance et accessibilité | Lighthouse CI (mobile) | ≥ 90 performance, ≥ 95 accessibilité |
| Revue d'interface | skill `web-design-guidelines` (Vercel) et skills `ui-ux` | aucun point bloquant |
| Critères d'acceptation | brief | chaque critère des stories touchées vérifié |

## Méthode
1. Lire d'abord le résultat de la CI sur le commit de la PR (`gh api repos/<dépôt>/commits/<sha>/check-runs`) :
   un contrôle vert en CI sur ce commit est repris tel quel dans le rapport, jamais relancé.
   Lancer en local seulement ce que la CI ne couvre pas ; ne relancer que ce qui échoue pendant les corrections.
2. Revue d'interface sur les écrans modifiés uniquement.
3. Rapport `projets/<projet>/qualite/rapport.md` : tableau des contrôles, verdict, liste des blocages.

## Verdict
**Passe** si tous les seuils sont atteints. **Bloque** sinon, avec pour chaque blocage : écran ou fichier,
attendu, constaté. Un test échoué deux fois pour la même raison donne une leçon (skill `memoire-usine`).
