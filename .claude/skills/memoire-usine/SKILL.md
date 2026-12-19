---
name: memoire-usine
description: À utiliser au début et à la fin de chaque tâche de l'usine, par tous les agents. Lit la mémoire utile avant d'agir et écrit passation, leçon ou procédure après, pour ne pas redécouvrir ni répéter les erreurs.
---

# Mémoire de l'usine

But : ne jamais payer deux fois en tokens la même découverte, ni refaire la même erreur.

## Au début d'une tâche (2 minutes maximum)
1. Lire `memoire/INDEX.md`.
2. Lire `memoire/procedures/INDEX.md` : une procédure correspond à la tâche ? La suivre telle quelle.
3. Lire `memoire/lecons/INDEX.md` et ouvrir seulement les leçons de ton pôle ou de ton sujet.
4. Ne pas ouvrir les autres notes. Ne jamais lire un dossier entier.

## À la fin d'une tâche
1. **Passation** (toujours) : copier `memoire/passations/_modele.md` vers
   `memoire/passations/AAAA-MM-JJ-<agent>-<sujet>.md`, 10 lignes maximum, avec la ligne « Tokens et durée »
   (ordre de grandeur lu dans la session ; « non mesuré » plutôt qu'une estimation au hasard).
2. **Leçon** (si veto, test échoué, retour d'Anthony, retour arrière, ou budget de tokens dépassé) :
   copier `memoire/lecons/_modele.md`, remplir, ajouter une ligne dans `memoire/lecons/INDEX.md`.
   Si une leçon semblable existe déjà : incrémenter sa colonne « Vue » au lieu d'en créer une nouvelle.
   « Vue » atteint 2 : prévenir la Direction pour lancer le skill `retrospective`.
3. **Procédure** (si tu viens de faire une tâche pour la deuxième fois) : copier
   `memoire/procedures/_modele.md`, remplir, ajouter une ligne dans l'index.
4. **Décision** (si une option a été retenue contre une autre) : nouveau fichier numéroté dans `memoire/decisions/`.

## Règles d'écriture
- Court et factuel : chemins de fichiers, commandes, chiffres. Pas de récit.
- Une règle à retenir s'écrit à l'impératif, en une phrase.
- Jamais de clé, mot de passe, jeton, ni donnée personnelle de client.
- Toujours mettre à jour l'index du dossier touché.
