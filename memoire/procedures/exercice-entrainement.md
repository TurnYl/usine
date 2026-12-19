# Procédure : exercice d'entraînement

- **Quand** : une fois par trimestre (janvier, avril, juillet, octobre), ou après une PR qui modifie 2 skills ou plus
- **Pôle** : Direction (`directeur-general` pilote, `responsable-amelioration-continue` mesure)
- **Durée et budget attendus** : 1 à 2 heures ; à comparer au dernier relevé

## Étapes
0. Contrôle gratuit (la tâche planifiée se lance le 1er de chaque mois) : si le mois n'est ni janvier, ni avril,
   ni juillet, ni octobre, et qu'aucune PR fusionnée depuis le dernier relevé de `memoire/mesures/INDEX.md`
   n'a modifié 2 fichiers `SKILL.md` ou plus (`git log --since=<date> --name-only -- .claude/skills`),
   s'arrêter et répondre « pas d'exercice ce mois-ci », sans rien lire d'autre.
1. Partir de `main` à jour. Noter le commit : c'est la « version » de l'usine mesurée.
2. Dérouler `projets/_entrainement/brief-fixe.md` comme un vrai projet, réduit : cadrage (réponses déjà
   dans le brief, ne rien demander à Anthony), brief, une piste de DA, tokens, menaces, code depuis
   `modeles/app-web/`, porte qualité, test d'intrusion. Chaque pôle écrit sa passation avec sa ligne
   « Tokens et durée ».
3. Travailler dans un dossier hors dépôt (`/tmp/entrainement`) : le code de l'exercice n'est jamais commité.
4. Relever les mesures dans `memoire/mesures/INDEX.md` (une ligne) : durée, tokens totaux et par pôle,
   vetos, renvois du gardien, tests en échec au premier passage, failles (par gravité), verdict qualité.
5. Comparer à la ligne précédente. Un chiffre pire de plus de 25 % ou un nouveau type d'échec :
   écrire une leçon qui cite la PR fusionnée depuis le dernier relevé la plus probablement en cause.
6. PR vers `main` avec la ligne de mesure, les leçons et un résumé de 3 lignes pour Anthony.

## Vérifications avant de dire « terminé »
- Aucun fichier de `/tmp/entrainement` dans le diff ; `node outils/verifier-memoire.mjs` passe.
- Les mesures absentes sont notées « non mesuré », jamais estimées.

## Historique
- 2026-12-19 : créée à la demande d'Anthony (projet d'entraînement pour mesurer l'usine).
