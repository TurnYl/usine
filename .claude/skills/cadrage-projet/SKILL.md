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
- Références visuelles aimées ou détestées ?

## 2. Niveau de risque
| Niveau | Critère | Conséquence |
| --- | --- | --- |
| Faible | Pas de compte, pas de donnée personnelle | Audit sécurité allégé |
| Moyen | Comptes ou données personnelles | Modèle de menaces + dossier RGPD obligatoires |
| Élevé | Paiement, données sensibles, client | Tout le moyen + test d'intrusion avant mise en ligne |

## 3. Livrables
- `projets/<projet>/cadrage.md` : réponses, périmètre, hors périmètre, risque, délai.
- Tickets Linear : un par étape du circuit (brief, DA, maquettes, menaces, construction, contrôle, mise en ligne).
- Une décision dans `memoire/decisions/` si le projet s'écarte de la stack de référence.

## 4. Fin
Point d'étape à Anthony (skill `point-orchestrateur`) avant de lancer le Produit.
