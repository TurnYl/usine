---
name: retrospective
description: À utiliser en fin de projet, quand une leçon est vue deux fois, ou une fois par mois. Transforme les leçons de l'usine en corrections de skills, d'agents ou de procédures, proposées en pull request, et garde la mémoire courte.
---

# Rétrospective et amélioration continue

Pilotée par `responsable-amelioration-continue`.

## 1. Regrouper
- Leçons du projet (`memoire/lecons/INDEX.md`), vetos posés, retours d'Anthony, retours arrière.
- Tokens et temps par pôle : somme des lignes « Tokens et durée » des passations, et `memoire/mesures/INDEX.md`.
- Résultat : `memoire/retrospectives/AAAA-MM-JJ-<projet>.md` avec 3 sections :
  ce qui a marché, ce qui a coincé, corrections proposées.

## 2. Corriger
Pour chaque leçon vue au moins 2 fois, choisir le plus petit endroit qui l'empêche de revenir :
1. une procédure (tâche répétitive mal faite) ;
2. un skill (méthode d'un pôle incomplète) ;
3. un agent (mission, limites ou outils) ;
4. `CLAUDE.md` (règle valable pour tous ; rester sous 40 lignes).
Faire la modification sur une branche `amelioration/<sujet>` et ouvrir une pull request qui cite les leçons.

## 3. Valider
- Relecture par le chef du pôle concerné.
- Relecture aussi par `responsable-securite` si la modification touche aux outils ou permissions d'un agent.
- La Direction cite la pull request dans son prochain point à Anthony.
- Une fois fusionnée : marquer les leçons concernées « intégrée » dans l'index.

## 4. Faire le ménage (mensuel)
- Supprimer les passations des projets déjà rétrospectés.
- Fusionner les leçons en doublon ; archiver les leçons intégrées depuis plus de 3 mois.
- Vérifier que chaque index tient en un écran.

## Interdits
- Jamais de modification directe sur la branche principale.
- Jamais de suppression d'une décision : la marquer « remplacée par ».
