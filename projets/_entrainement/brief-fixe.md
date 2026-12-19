# Brief fixe d'entraînement : « La boîte à suggestions »

Ce brief ne change jamais : c'est l'étalon qui permet de comparer l'usine d'un mois à l'autre.
Le modifier remet les mesures à zéro (noter « brief v2 » dans `memoire/mesures/INDEX.md`).
Données entièrement fictives. Aucune mise en ligne.

## Demande (telle qu'Anthony l'aurait écrite)
« Une page pour l'atelier fictif "Les Établis" : les visiteurs déposent une suggestion, tout le monde voit
la liste des dernières suggestions. Je veux un style qui ne ressemble à aucune boîte à idées en ligne. »

## Goûts visuels (cadrage)
- Aimé : l'univers de l'atelier (bois, outils, étiquettes manuscrites).
- Détesté : les cartes arrondies à ombre douce, le violet, les emoji.

## Périmètre
1. US1 : déposer une suggestion (prénom facultatif, texte de 10 à 500 caractères), avec message de confirmation.
2. US2 : voir les 20 dernières suggestions, avec état vide, chargement et erreur.
3. US3 : au plus 5 dépôts par visiteur et par heure ; au-delà, un message clair.

## Contraintes
- Partir de `modeles/app-web/`. Stockage en mémoire du serveur accepté (pas de base).
- Une seule piste de DA (pas trois), un seul écran, une version mobile.

## Mesures à relever (procédure `exercice-entrainement`)
Durée, tokens, vetos, renvois du gardien, tests échoués, failles des pentesteurs, verdict de la porte qualité.
