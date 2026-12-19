# Carnet : designer-ui

Notes stratégiques de l'agent, lues au début de chaque tâche à la place des fichiers. 40 lignes maximum.
Mettre à jour en fin de tâche : remplacer ce qui a changé, supprimer ce qui ne sert plus.

## Où trouver quoi
- Planche : `projets/tableau-de-bord/design/piste-6.html` : y chercher par `grep -n 'id="poste-'`, jamais en entier. Grille et postes : `sprites.md`.

## Ce que je sais (décisions, goûts d'Anthony, conventions)
- Grille : x = 632 + 16(u − v), y = 170 + 8(u + v) ; postes au pas de 3,5 cases ; agent = poste + (−14, +10).
- Après une modification de la planche : `pnpm scene` dans `apps/tableau-de-bord`.

## Pièges déjà rencontrés
- Bulles : vérifier le chevauchement avec `tests/unit/scene.test.ts`.

## En cours
- Rien.
