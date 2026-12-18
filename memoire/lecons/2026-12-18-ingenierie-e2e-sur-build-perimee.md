# Leçon : tests de bout en bout lancés sur une build périmée

- **Date** : 2026-12-18
- **Pôle et agent** : Ingénierie, directeur-technique
- **Projet** : tableau-de-bord

## Symptôme
Après un correctif du verrouillage par IP, les tests Playwright échouaient encore (« Trop de tentatives ») ;
une demi-heure perdue à chercher un bogue déjà corrigé.

## Cause
`playwright test` lance `next start`, qui sert le dossier `.next` existant : la correction n'était pas compilée.

## Correctif
`pnpm test:e2e` enchaîne désormais `next build` puis `playwright test` ; la CI construit avant Playwright.

## Règle à retenir
Ne jamais lancer des tests de bout en bout sur `next start` sans reconstruire juste avant : passer par le script qui construit.
