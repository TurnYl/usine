# Passation : responsable-amelioration-continue — outillage de l'usine (décision 0009)

- **Fait** : contrôle de la mémoire + CI `usine.yml` ; scripts d'installation des outils de sécurité (sh, ps1) ; ZAP baseline dans la CI des apps ; `modeles/app-web/` ; exercice d'entraînement et `memoire/mesures/` ; ligne « Tokens et durée ».
- **Livrable** : `outils/`, `modeles/app-web/`, `.github/workflows/{usine,modele-app-web}.yml`, procédure `exercice-entrainement`.
- **Vérifié** : `verifier-memoire.mjs` OK et détecte lien cassé et passation trop longue ; modèle : lint, types, 3 Vitest, build, 3 Playwright (axe, en-têtes, domaines tiers) passent ; `zap-verdict.mjs` testé sur deux rapports.
- **Non vérifié ici** : scripts d'installation et ZAP (GitHub et Docker inaccessibles dans ce conteneur) : la CI de la PR les lance ; le `.ps1` n'a tourné sur aucun Windows.
- **Reste à faire** : premier exercice d'entraînement (le 1er janvier) ; Lighthouse du modèle mesuré en CI seulement.
- **Tokens et durée** : non mesuré.
- **Leçon ou procédure écrite** : oui, procédure `exercice-entrainement`.
