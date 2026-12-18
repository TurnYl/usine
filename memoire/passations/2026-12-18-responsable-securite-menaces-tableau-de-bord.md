# Passation : responsable-securite — modèle de menaces du tableau de bord

- **Fait** : schéma des flux (5 frontières, dont T0 : la clé HMAC est lisible par les agents du même poste), 29 menaces STRIDE notées, 20 exigences testables (SEC-01 à SEC-20, 16 bloquantes).
- **Livrable** : `projets/tableau-de-bord/securite/menaces.md`, `projets/tableau-de-bord/securite/exigences.md`
- **Décisions** : (a) aucun titre de PR/ticket : identifiant + lien reconstruit côté serveur, « objet » en énumération, projets clients en nom de code ; (b) 5 échecs/15 min, blocage 15→30→60 min, plafond 24 h, jamais définitif, codes de secours ; (c) horodatage ±300 s + nonce UUID unique par clé + signature canonique ; (d) liste blanche de 10 champs, jamais `tool_input`, objet ≤ 120 car., secret détecté → « [objet retiré] ».
- **Reste à faire** : Anthony valide les risques acceptés (§5) via l'orchestrateur ; conformité reporte (a) au registre ; Design adapte les fiches du Bureau d'Anthony (pas de titre libre) ; refaire le modèle avant OVHcloud.
- **Points d'attention** : une validation ne doit jamais disparaître sur événement (SEC-10) ; notification vers Claude en gabarit fixe contre l'injection de prompt (SEC-20) ; session vérifiée hors middleware (SEC-04) ; hooks toujours code 0 en < 2 s (SEC-14).
- **Fichiers touchés** : les 2 livrables et cette passation ; rien dans `design/` ni `brief.md` ; aucun commit.
- **Leçon ou procédure écrite** : non (rien n'a échoué ; première exécution du skill).
