---
name: reunion-cab
description: À utiliser par la Direction pour réunir les 6 chefs de pôle sur un projet (comité CAB) : lancement, avant construction, avant mise en ligne, ou sur un conflit. Les chefs se posent des questions stratégiques et tranchent par écrit, en deux tours au plus.
---

# Réunion CAB (comité des directeurs)

Animée par `directeur-general`. Participants : les 6 chefs de pôle, jamais les sous-agents
(un chef parle pour son pôle, après avoir lu la passation de ses sous-agents).
La réunion est écrite : un seul fichier, `projets/<projet>/cab/AAAA-MM-JJ-<moment>.md`.

## Quand
| Moment | Question centrale |
| --- | --- |
| Lancement (après le cadrage) | Qu'est-ce qui peut faire échouer ce projet, et qui s'en occupe ? |
| Avant construction (après DA et menaces) | La maquette, les exigences de sécurité et l'architecture tiennent-elles ensemble ? |
| Avant mise en ligne (go / no-go) | Chaque pôle signe-t-il ? Quels risques restent, et le plan de retour arrière est-il prêt ? |
| À la demande | Un veto, un conflit entre pôles, une décision qui touche 2 pôles ou plus |

## Déroulé
1. **Ordre du jour** (Direction, 10 lignes max) : état du projet, 3 questions stratégiques au plus, les chemins
   des livrables utiles. Rien d'autre à lire pour les chefs que l'ordre du jour, leur carnet et ces chemins.
2. **Tour 1** (chaque chef, en parallèle, 10 lignes max dans sa section) : sa position sur chaque question,
   ses risques, et au plus 2 questions adressées nommément à d'autres chefs.
3. **Tour 2** (seulement les chefs interrogés, 5 lignes max) : réponses aux questions qui leur sont adressées.
   Pas de tour 3 : ce qui reste ouvert est tranché par la Direction ou remonté à Anthony.
4. **Relevé** (Direction) : décisions prises (qui, quoi, pourquoi), actions (pôle, livrable, échéance),
   désaccords tranchés et par qui, questions pour Anthony.

## Règles
- Les vetos ne se négocient pas en CAB : un veto Sécurité, Design ou Qualité s'applique ; le CAB décide comment le lever.
- Une question qui change l'objectif, le budget, un goût d'Anthony ou la mise en production remonte à Anthony
  par le skill `point-orchestrateur`, avec la recommandation du CAB.
- Pas de CAB pour une décision qui ne touche qu'un pôle : le chef décide seul.

## Après
- Chaque décision qui retient une option contre une autre : une ligne dans la section « Décisions » du projet
  (ou une décision numérotée dans `memoire/decisions/` si elle vaut pour toute l'usine).
- Chaque chef reporte dans son carnet ce qui le concerne (décision, action, risque à suivre).
- Passation de la Direction : une ligne par décision, le lien du relevé.
