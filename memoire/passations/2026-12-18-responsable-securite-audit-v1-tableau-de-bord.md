# Passation : responsable-securite — audit avant fusion du tableau de bord v1

- **Fait** : audit du code ciblé (ingestion, relais, hook, auth, SSE, proxy, CI) contre SEC-01 à SEC-31 et l'OWASP Top 10 ; 14 constats (0 critique, 0 haute, 4 moyennes, 10 faibles) ; 4 écarts tranchés (25 h accepté, IP sur échecs accepté, ACL Windows bloquante pour tout poste Windows seulement, route `/api/evenements`).
- **Verdict** : PASSE pour la fusion sur données fictives, si le job CI `securite` (Gitleaks, OSV, Semgrep) est vert sur la PR.
- **Livrable** : `projets/tableau-de-bord/securite/audit.md` ; `exigences.md` révision 2.1 ; route corrigée dans `menaces.md` §1.
- **Reste à faire** : avant les vrais événements : A01 (saturation avant signature et 429 supprimé par le relais), A02 (inondation d'anomalies par `kid` inventé), A04 (`node` par le PATH dans le hook géré), A05 à A09, A11 ; nouveau modèle de menaces OVHcloud ; installation et tests SEC-21 à 26, `verifier-poste` ; ZAP ; dossier RGPD.
- **Points d'attention** : Gitleaks, Semgrep et OSV-Scanner ne sont pas installés sur le poste (substituts par recherche de motifs) ; `pnpm audit` : 1 modérée (esbuild par drizzle-kit) ; tests unitaires ingestion, relais, auth 43/43.
- **Fichiers touchés** : les 3 fichiers de `securite/` ci-dessus et cette passation ; aucun code, rien dans `qualite/`, aucun commit.
- **Leçon ou procédure écrite** : non (aucun échec) ; 2e audit de ce type → en faire une procédure.
