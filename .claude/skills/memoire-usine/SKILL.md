---
name: memoire-usine
description: À utiliser au début et à la fin de chaque tâche de l'usine, par tous les agents. Lit la mémoire utile avant d'agir et écrit passation, leçon ou procédure après, pour ne pas redécouvrir ni répéter les erreurs.
---

# Mémoire de l'usine

But : ne jamais payer deux fois en tokens la même découverte, ni refaire la même erreur.

## Au début d'une tâche (2 minutes maximum)
0. Lire ton carnet `memoire/carnets/<agent>.md`. Il dit où sont les choses et ce qui est déjà décidé :
   n'ouvrir un fichier que si le carnet ne suffit pas, et seulement la partie utile.
1. Lire `memoire/INDEX.md`.
2. Lire `memoire/procedures/INDEX.md` : une procédure correspond à la tâche ? La suivre telle quelle.
3. Lire `memoire/lecons/INDEX.md` et ouvrir seulement les leçons de ton pôle ou de ton sujet.
4. Ne pas ouvrir les autres notes. Ne jamais lire un dossier entier.

## À la fin d'une tâche
1. **Passation** (toujours) : copier `memoire/passations/_modele.md` vers
   `memoire/passations/AAAA-MM-JJ-<agent>-<sujet>.md`, 10 lignes maximum, avec la ligne « Tokens et durée »
   (ordre de grandeur lu dans la session ; « non mesuré » plutôt qu'une estimation au hasard).
2. **Carnet** (toujours) : mettre à jour `memoire/carnets/<agent>.md`, 40 lignes maximum. Y garder ce qui
   évitera de relire des fichiers la prochaine fois : où se trouve quoi, décisions et goûts d'Anthony,
   pièges, travail en cours. Remplacer ce qui a changé, supprimer ce qui ne sert plus ; pas d'historique.
3. **Leçon** (si veto, test échoué, retour d'Anthony, retour arrière, ou budget de tokens dépassé) :
   copier `memoire/lecons/_modele.md`, remplir, ajouter une ligne dans `memoire/lecons/INDEX.md`.
   Si une leçon semblable existe déjà : incrémenter sa colonne « Vue » au lieu d'en créer une nouvelle.
   « Vue » atteint 2 : prévenir la Direction pour lancer le skill `retrospective`.
4. **Procédure** (si tu viens de faire une tâche pour la deuxième fois) : copier
   `memoire/procedures/_modele.md`, remplir, ajouter une ligne dans l'index.
5. **Décision** (si une option a été retenue contre une autre) : nouveau fichier numéroté dans `memoire/decisions/`.

## Règles d'écriture
- Court et factuel : chemins de fichiers, commandes, chiffres. Pas de récit.
- Une règle à retenir s'écrit à l'impératif, en une phrase.
- Jamais de clé, mot de passe, jeton, ni donnée personnelle de client.
- Toujours mettre à jour l'index du dossier touché.
