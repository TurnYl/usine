# Leçon : une limite « par IP » qui compte les connexions réussies bloque le propriétaire

- **Date** : 2026-12-18
- **Pôle et agent** : Ingénierie, directeur-technique
- **Projet** : tableau-de-bord

## Symptôme
Les tests de bout en bout se faisaient bloquer après 5 connexions réussies (« Trop de tentatives »).

## Cause
SEC-03 dit « 10 tentatives par IP par 15 min » ; chaque connexion fait 2 tentatives (mot de passe, code). Compter les
réussites aurait bloqué Anthony lui-même après 5 connexions. De plus, Better Auth applique sa propre limite par route
(3 en 10 s sur la connexion), qui se superposait à la nôtre.

## Correctif
Seules les tentatives échouées comptent par IP ; la limite native de Better Auth est désactivée sur les 3 routes de
connexion (la nôtre la remplace). Interprétation à faire valider par la Sécurité.

## Règle à retenir
Avant de coder une limite de débit écrite dans une exigence, simuler l'usage normal du propriétaire contre elle et demander l'interprétation à la Sécurité si elle le bloque.
