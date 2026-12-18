# Leçon : seuil Lighthouse sans outil câblé

- **Date** : 2026-12-18 — **Pôle et agent** : Qualité, responsable-qualite — **Projet** : tableau-de-bord

## Symptôme
La porte qualité exige Lighthouse CI (≥ 90 / ≥ 95), mais la v1 est arrivée sans outil, sans config ni étape de CI : verdict bloqué faute de mesure.

## Cause
Le plan de l'Ingénierie couvrait Vitest, Playwright et axe, pas Lighthouse ; personne ne l'a vérifié avant la livraison.

## Règle à retenir
Dès le squelette d'un projet, l'Ingénierie câble les quatre outils de la porte (Vitest, Playwright, axe, Lighthouse CI) ; la Qualité le vérifie à la revue du plan.
