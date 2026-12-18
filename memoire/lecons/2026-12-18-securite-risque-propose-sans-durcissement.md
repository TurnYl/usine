# Leçon : un risque proposé à l'acceptation sans avoir chiffré le durcissement

- **Date** : 2026-12-18
- **Pôle et agent** : Sécurité, responsable-securite
- **Projet** : tableau-de-bord

## Symptôme
Anthony a refusé le risque résiduel T0 (clé HMAC lisible par les agents du même compte) et demandé de durcir avant de construire.

## Cause
Le modèle de menaces a proposé l'acceptation sans comparer les durcissements possibles, et a raisonné « même poste » au lieu de « même compte système » ; il a ainsi aussi manqué que le serveur local, lancé sous le compte du développeur, exposait sa base aux agents.

## Correctif
Révision 2 : relais sous un autre compte, Ed25519, serveur sous son propre compte, cohérence serveur et anomalies visibles (SEC-21 à SEC-31).

## Règle à retenir
Avant de proposer un risque à l'acceptation, compare au moins deux durcissements chiffrés et raisonne par compte système : tout secret lisible par le compte des agents est considéré comme volé.
