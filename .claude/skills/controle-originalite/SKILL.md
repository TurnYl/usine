---
name: controle-originalite
description: À utiliser par le gardien-originalite avant de livrer une DA ou une maquette. Note la ressemblance avec le benchmark et les rendus génériques, et décide accepté ou renvoyé.
---

# Contrôle d'originalité

## Entrées
- La DA ou la maquette, avec ses captures à 1440 et 390 px (skill `da-anti-template`, étape 5).
  Sans capture : renvoyer sans noter.
- `projets/<projet>/benchmark.md` (section « À éviter »).
- `memoire/registre-da.md` : DA déjà livrées par l'usine (une piste n'en reprend pas plus d'un élément).
- Les clichés listés dans `da-anti-template` et la section calibration de `frontend-design`.

## Grille (0 = unique, 5 = identique)
| Axe | Question |
| --- | --- |
| Mise en page | Le haut de page et la grille ressemblent-ils à un concurrent ou à un template ? |
| Typographie | Les polices et leur traitement sont-ils des choix par défaut ? |
| Palette | La palette est-elle celle du secteur ou d'un cliché listé ? |
| Composants | Cartes, boutons, champs : génériques ou propres au projet ? |
| Images et icônes | Banque d'images, icônes standard, blobs 3D ? |
| Mouvement et texte | Animations d'entrée partout, textes de remplissage ? |

## Test du masque
Retirer logo et nom : quelqu'un pourrait-il deviner le projet, ou le confondre avec un concurrent ?

## Verdict
- **Accepté** : total ≤ 10/30, aucun axe à 5, test du masque réussi.
- **Renvoyé** sinon, avec les 3 changements les plus efficaces.
- Écrire `projets/<projet>/design/originalite.md`. Si renvoyé : une leçon (skill `memoire-usine`),
  et proposer d'ajouter le cliché trouvé à la liste de `da-anti-template`.

## Garde-fou
Ne jamais accepter une originalité qui casse l'accessibilité ou une convention d'usage listée « à garder ».
