# Passation : responsable-securite — durcissement T0 du tableau de bord (révision 2)

- **Fait** : Anthony a refusé le risque T0 ; 8 options comparées (§4(e)). Retenu : relais sous un autre compte système (seul détenteur de la clé), signature Ed25519 (serveur = clés publiques), serveur et base sous leurs propres comptes, hook géré (`allowManagedHooksOnly`), cohérence serveur (session = agent, matrice rôle × type, transitions, quotas) et bandeau Anomalies. Rejetés : trousseau, clé par agent/session, conteneur, poste séparé (v1).
- **Livrable** : `projets/tableau-de-bord/securite/menaces.md` (§1, M08, M10, M30–M37, §4(c)(d)(e), §5), `exigences.md` (SEC-06/07/08/09/12/14/15 modifiées, SEC-21 à SEC-31 ajoutées).
- **Découverte** : M33 critique : en v1 locale, un serveur lancé sous le compte du développeur expose `.env` et base à l'agent (écriture directe, SEC-10 contournée) → SEC-26.
- **Reste à faire** : Anthony valide la phrase de risque résiduel (§5) ; Direction confirme la matrice rôle × type (SEC-27) ; Design dessine le bandeau Anomalies et la marque « suspect » ; Ingénierie reprend le squelette (HMAC, `CHEMIN_CLES_HMAC`, `pnpm dev` sous le compte du dev) ; Mise en ligne écrit l'installation du relais et `verifier-poste`.
- **Points d'attention** : le nom d'agent reste déclaratif (l'agent peut parler à la socket) ; WSL refusé en v1 ; postes avec sudo sans mot de passe ou groupe docker non enrôlables.
- **Fichiers touchés** : les 2 livrables, cette passation, une leçon ; rien dans `apps/` ; aucun commit.
- **Leçon ou procédure écrite** : oui, `lecons/2026-12-18-securite-risque-propose-sans-durcissement.md`.
