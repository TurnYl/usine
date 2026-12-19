# 0010 Économie de tokens

- **Date** : 2026-12-19
- **Demandé par** : Anthony (« go » sur les 5 mesures proposées)

## Décision
1. Tâches planifiées sans nouveauté : arrêt au contrôle gratuit (pentest : aucun commit sur l'app depuis le
   dernier rapport ; exercice : trimestriel, ou après une PR qui modifie 2 skills ou plus).
2. `.claude/settings.json` interdit de lire lockfiles, fichiers générés, `node_modules`, builds, rapports de test, `.env`.
3. `CARTE.md` par app (et dans le modèle) : lue avant toute recherche dans le code.
4. `gardien-originalite` passe sur Haiku. `auditeur-code` reste sur Sonnet : la sécurité passe avant l'économie.
   Le cycle du lundi devait passer sur Sonnet : à régler par Anthony dans les tâches planifiées (non modifiable d'ici).
5. Qualité et pentest lisent le résultat de la CI du même commit au lieu de relancer.
