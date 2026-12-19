---
name: cadrage-projet
description: À utiliser par la Direction quand Anthony décrit une nouvelle application. Pose les questions manquantes, fixe périmètre, délai et niveau de risque, puis crée le dossier projet et les tickets.
---

# Cadrage d'un projet

## 1. Questions (une seule salve, seulement celles sans réponse)
- Quel problème, pour qui ? Pour Anthony ou pour un client (nom du client) ?
- Web, mobile, desktop ?
- Données personnelles traitées ? Paiement ? Comptes utilisateurs ?
- Délai ou date clé ? Budget de tokens indicatif ?
- Pour un projet d'Anthony : lire d'abord `memoire/anthony.md` et ne demander que ce qu'il ne dit pas.
- Goûts visuels (obligatoire, ne jamais deviner) : 2 ou 3 images ou sites aimés, 2 ou 3 détestés, et le ton voulu
  (sobre, ludique, cartoon…). Demander une image dès que possible : un mot comme « cartoon » ne suffit pas.

## 2. Niveau de risque
| Niveau | Critère | Conséquence |
| --- | --- | --- |
| Faible | Pas de compte, pas de donnée personnelle | Audit sécurité allégé |
| Moyen | Comptes ou données personnelles | Modèle de menaces + dossier RGPD obligatoires |
| Élevé | Paiement, données sensibles, client | Tout le moyen + test d'intrusion avant mise en ligne |

## 3. Livrables
- `projets/<projet>/cadrage.md` : réponses, périmètre, hors périmètre, risque, délai, et une section
  **Goûts visuels** (aimé, détesté, références) que le Produit et le Design doivent respecter.
- Tickets Linear : un par étape du circuit (brief, DA, maquettes, menaces, construction, contrôle, mise en ligne).
- Une décision dans `memoire/decisions/` si le projet s'écarte de la stack de référence.

## 4. Fin
Point d'étape à Anthony (skill `point-orchestrateur`) avant de lancer le Produit.
