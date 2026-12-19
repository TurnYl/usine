# 0009 Outillage de l'usine : contrôle, outils de sécurité, modèle, entraînement, tokens

- **Date** : 2026-12-19
- **Demandé par** : Anthony (« les 5 me vont »)

## Décision
1. `outils/verifier-memoire.mjs` + workflow `usine.yml` sur chaque PR : liens des index, notes citées,
   passations ≤ 10 lignes, `CLAUDE.md` ≤ 40 lignes, en-têtes d'agents et de skills, pas d'e-mail en mémoire ; Gitleaks sur tout le dépôt.
2. `outils/installer-outils-securite.sh` (Linux, macOS, WSL, cloud) et `.ps1` (Windows) : Gitleaks et
   OSV-Scanner avec empreinte vérifiée, Semgrep, ZAP par Docker. ZAP baseline ajouté à la CI des apps.
3. `modeles/app-web/` : squelette vérifié par sa propre CI ; `nouveau-projet` part de lui.
4. Exercice d'entraînement mensuel sur un brief fixe (`projets/_entrainement/brief-fixe.md`), mesures dans `memoire/mesures/`.
5. Ligne « Tokens et durée » obligatoire dans chaque passation.

## Pourquoi
Pilote : outils de sécurité absents du poste, PR de mémoire sans aucun contrôle, squelette refait à la main,
aucun moyen de savoir si une modification de skill améliore l'usine, tokens jamais mesurés.
