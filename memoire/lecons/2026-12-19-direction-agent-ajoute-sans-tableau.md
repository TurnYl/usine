# Leçon : agents ajoutés sans mettre à jour le tableau de bord

- **Date** : 2026-12-19
- **Pôle et agent** : Direction (ajout d'agents demandé par Anthony)
- **Projet** : usine, tableau-de-bord

## Symptôme
La CI du tableau de bord a échoué sur la PR 9 : le test « table des agents » compare la scène aux fiches de `.claude/agents/`.

## Cause
Ajouter une fiche d'agent change aussi l'app : table agent-pôle (`src/lib/usine.ts`, `protocole/commun.mjs`),
poste et bulles dans la scène (`src/scene/donnees.ts`, planche `piste-6.html`). Rien ne le rappelait.

## Correctif
5 postes ajoutés (planche, décor régénéré, bulles testées), capture vérifiée.

## Règle à retenir
Créer ou retirer un agent dans la même PR que son poste dans le tableau de bord (Design pour le poste, Ingénierie pour les tables).
