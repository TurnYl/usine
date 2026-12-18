# Passation : directeur-technique — tableau de bord v1 sur données fictives

- **Fait** : ingestion Ed25519 (SEC-06/07/12/15/27-30), relais + hook + `pnpm demo`, SSE et état dérivé, interface piste 6 (scène, fiche agent, pointeuse, bureau, fil, anomalies, états), Better Auth (compte unique, TOTP, secours hachés, verrou progressif), 64 tests Vitest, 29 Playwright + axe, CI limitée au dossier.
- **Livrable** : `apps/tableau-de-bord/` (README), `projets/tableau-de-bord/architecture.md`, `.github/workflows/tableau-de-bord.yml`, décision 0005.
- **Reste à faire** : choix d'Anthony (Windows ou OVHcloud) puis installation relais/hook par la Mise en ligne ; `verifier-poste` (SEC-31) ; lanceur Windows du tube nommé ; Lighthouse CI et ZAP ; trajets fins par calque.
- **Points d'attention** : 7 écarts listés dans `architecture.md` (horodatage 25 h, limite IP sur échecs, matrice à confirmer, marque suspect à valider par le Design) ; PGlite = un seul processus (compte et purge serveur arrêté).
- **Fichiers touchés** : `apps/tableau-de-bord/**`, `.github/`, `projets/tableau-de-bord/architecture.md`, `memoire/` (décision, 3 leçons, index).
- **Leçon ou procédure écrite** : oui, 3 leçons (build périmée en e2e ; limite par IP ; instantané puis direct).
