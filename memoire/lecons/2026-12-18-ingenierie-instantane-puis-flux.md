# Leçon : événements perdus entre l'instantané et l'abonnement au direct

- **Date** : 2026-12-18
- **Pôle et agent** : Ingénierie, directeur-technique
- **Projet** : tableau-de-bord

## Symptôme
Un test Playwright sur trois échouait : l'agent ne passait pas « au travail » en 2 s.

## Cause
Le navigateur lisait l'instantané (`/api/etat`) puis ouvrait le flux SSE : un événement arrivé entre les deux n'était
ni dans l'instantané ni dans le flux, jusqu'à la reprise suivante.

## Correctif
Le flux s'ouvre d'abord ; ses messages sont mis en attente pendant la lecture de l'instantané puis rejoués, sans
doublon (identifiants déjà vus). Le test attend le témoin « En direct » avant d'envoyer.

## Règle à retenir
Pour un écran « instantané + direct », s'abonner au direct avant de lire l'instantané et dédoublonner, jamais l'inverse.
