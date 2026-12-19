# Procédure : cycle d'auto-apprentissage

- **Quand** : chaque semaine en mode auto-apprentissage (décision 0006), ou à la demande d'Anthony
- **Pôle** : Direction (`responsable-amelioration-continue`)
- **Durée et budget attendus** : lecture des index seule si rien à faire ; sinon une PR courte

## Étapes
1. Partir de `main` à jour, branche `amelioration/cycle-AAAA-MM-JJ`.
2. Lire `memoire/INDEX.md`, puis les index des leçons, procédures et rétrospectives. Rien d'autre au départ.
3. **Leçons fusionnées** : pour chaque leçon dont la correction est sur `main`, marquer « intégrée (PR n) ».
4. **Leçons cachées** : lire seulement les passations écrites depuis le dernier cycle ; un même
   « reste à faire » ou « point d'attention » vu dans 2 passations ou plus devient une leçon (« Vue » = nombre).
5. **Leçons vues 2 fois** : appliquer le skill `retrospective`, étape 2 (plus petit endroit qui corrige).
6. **Règles d'économie qui gênent** : une règle de la décision 0010 signalée dans 2 passations est assouplie.
7. **Procédures dues** : une passation qui dit « à la prochaine fois, en faire une procédure » et dont la
   tâche a été refaite : écrire la procédure depuis `_modele.md`.
8. **Ménage** (premier cycle du mois) : skill `retrospective`, étape 4.
9. Rien trouvé aux étapes 3 à 8 : s'arrêter, ne rien commiter, répondre « rien à apprendre cette semaine ».
10. Sinon : rétrospective `memoire/retrospectives/AAAA-MM-JJ-cycle-auto-apprentissage.md`, passation,
   `git add` de chemins nommés, PR vers `main` qui cite les leçons, résumé de 3 lignes pour Anthony.

## Vérifications avant de dire « terminé »
- `git diff --cached --stat` ne montre que des fichiers des dossiers autorisés par la décision 0006.
- Chaque index touché tient en un écran et a sa ligne pour chaque nouveau fichier.
- Aucun secret, aucun nom de client, aucune donnée personnelle dans le diff.

## Historique
- 2026-12-19 : créée au lancement du mode auto-apprentissage ; premier cycle fait le même jour.
