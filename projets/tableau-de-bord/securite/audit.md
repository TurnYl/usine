# Audit de sécurité avant fusion : tableau de bord v1 (données fictives)

- **Date** : 2026-12-18 — **Auteur** : responsable-securite — **Pour** : directeur-technique, directeur-general
- **Branche** : `pilote-tableau-de-bord` (dernier commit `4271c3f`) — **Code** : `apps/tableau-de-bord/`
- **Référentiel** : `exigences.md` révision 2 (SEC-01 à SEC-31), OWASP Top 10 (2021), `menaces.md` (M01 à M37)
- **Périmètre lu** : ingestion (`src/app/api/evenements/route.ts`, `src/serveur/ingestion.ts`, `schema-evenement.ts`,
  `cles.ts`, `anomalies.ts`, `limiteur.ts`), protocole (`protocole/commun.mjs`), relais (`relais/relais.mjs`,
  `usine-relais.service`, `LISEZMOI.md`), hook (`hooks/envoyer-evenement.mjs`, `managed-settings.exemple.json`),
  auth (`src/serveur/auth.ts`, `compte.ts`, `scripts/creer-compte.ts`), toutes les routes `/api/*`, SSE, pages
  serveur, `src/proxy.ts`, `next.config.ts`, `src/env.ts`, purge, CI. Non lus : scène, styles, réducteur d'état.

## 1. Verdict

**PASSE pour la fusion de la v1 sur données fictives.** Aucune faille haute ni critique dans le code livré. Les
exigences bloquantes codables en v1 sont respectées ; celles qui dépendent de l'installation du poste (SEC-21 à 26,
SEC-31) sont prêtes dans le code mais non installées, ce qui est conforme à la décision d'Anthony (aucun événement
réel avant le serveur OVHcloud).

Conditions de la fusion :
1. Le job `securite` de la CI (Gitleaks, OSV-Scanner, Semgrep) passe au vert sur la PR : ces trois outils ne sont
   **pas installés** sur ce poste, ils n'ont donc pas été lancés ici (voir §4).
2. Le pôle Qualité ne signale aucun test critique en échec (son rapport est indépendant de celui-ci).
3. Aucun événement réel, aucun relais enrôlé sur un vrai poste, aucune exposition hors `127.0.0.1` tant que la
   liste du §5 n'est pas close. Le passage sur OVHcloud **bloque** sans elle.

## 2. Constats

Gravité : Critique / Haute (bloquent la fusion) ; Moyenne / Faible (à corriger, échéance indiquée).

| N° | Exigence ou faille | Fichier:ligne | Gravité | Constat | Correction attendue | Échéance |
| --- | --- | --- | --- | --- | --- | --- |
| A01 | SEC-15, OWASP A04 (déni de surveillance) | `src/serveur/ingestion.ts:71` ; `relais/relais.mjs:234-236` | Moyenne | La limite globale de 1 000/min est consommée **avant** la vérification de signature : n'importe quel processus local (donc un agent) peut la saturer avec des requêtes non signées. Le relais traite alors le 429 comme un 4xx définitif et **supprime** l'événement de sa file. Effet : un agent peut faire disparaître les vrais événements ; seul le trou de `seq` le révèle ensuite. | (1) Ne compter dans la limite globale et par `kid` que les requêtes à signature valide ; limiter les requêtes invalides par une fenêtre séparée, sans effet sur les relais légitimes. (2) Relais : 429 et 503 → nouvelle tentative avec attente (comme un 5xx), jamais suppression ; ne supprimer que sur 400/401/409/413/422. Test : 2 000 requêtes non signées puis un événement signé → accepté. | Avant les vrais événements |
| A02 | SEC-30, M30/M36 | `src/serveur/ingestion.ts:82-85` ; `src/serveur/anomalies.ts:138-147, 157` | Moyenne | Une requête non signée avec un `kid` inventé crée une anomalie « clé inconnue » portant ce `kid`. Le regroupement se fait par `kid` : en variant le `kid`, un agent inscrit jusqu'à 1 000 anomalies/min, noie le bandeau (200 lignes affichées) et y écrit du texte choisi (`kid` = « anthony-a-valide »). | `kid` inconnu → anomalie avec `kid` nul (ou empreinte courte), un seul regroupement pour tous les `kid` inconnus, compteur « n requêtes » ; plafond global d'anomalies par minute avec une anomalie « inondation » ; le bandeau trie les anomalies par gravité (signature invalide d'un `kid` connu, rôle, quota avant clé inconnue). | Avant les vrais événements |
| A03 | SEC-03, OWASP A07 | `src/serveur/auth.ts:26-29, 113` | Moyenne (Faible en local) | L'IP est lue dans le premier élément de `X-Forwarded-For`, posé librement par le client : la limite de 10 échecs par IP se contourne en changeant l'en-tête, et l'IP du journal de connexion est falsifiable. En v1 (127.0.0.1, sans mandataire) l'impact est faible ; le verrou par compte reste la vraie barrière. | Lire l'IP du socket ; derrière le mandataire OVHcloud, ne faire confiance qu'au dernier saut ajouté par **notre** mandataire (liste de mandataires de confiance), même règle pour `ipAddressHeaders` de Better Auth. Test : `X-Forwarded-For` varié 11 fois → la 11e est bloquée. | Avant OVHcloud |
| A04 | SEC-25, M13/M31 | `hooks/managed-settings.exemple.json:3-5` | Moyenne | Le hook géré appelle `node` par le `PATH`. Le `PATH` de Claude Code est contrôlé par le compte du développeur : un `node` placé dans `~/.local/bin` (ou équivalent) remplace le hook relu, ce qui annule SEC-25 (un agent peut taire ses `outil_utilise`). | Chemin absolu d'un `node` appartenant à root : `/usr/bin/node /opt/usine/hooks/envoyer-evenement.mjs` ; Windows : `"C:\Program Files\nodejs\node.exe"`. `verifier-poste` contrôle le propriétaire du binaire. | Avant les vrais événements |
| A05 | SEC-21, SEC-24 | `relais/usine-relais.service:11-17` ; `relais/relais.mjs:75-77, 94` | Faible | Le relais tourne avec le groupe **principal** `usine-emetteurs` (celui du développeur) : tout fichier qu'il crée sans mode explicite devient lisible par ce groupe. Le journal est écrit dans `/var/lib/usine-relais/journal` et non dans `/var/log/usine-relais/` (lecture groupe `adm`) comme l'exige SEC-24 ; `LogsDirectory` est déclaré mais inutilisé. | `Group=usine-relais` ; socket remise au groupe `usine-emetteurs` explicitement (`chown` après `listen`, ou activation par socket systemd avec `SocketGroup=usine-emetteurs`, `SocketMode=0660`) ; journal dans `LogsDirectory`, `LogsDirectoryMode=0750`, groupe `adm`. | Avant les vrais événements |
| A06 | SEC-07, M09 | `src/serveur/ingestion.ts:93` | Faible | Une requête bien signée mais hors fenêtre de ±300 s est refusée sans anomalie : un rejeu tardif ou une horloge de poste dérivée passent inaperçus (le relais supprime ensuite l'événement). | Anomalie énumérée « horodatage hors fenêtre » (regroupée par `kid`) ; le relais garde l'événement en file sur 401 « perime » et réessaie une fois l'horloge resynchronisée. | Avant les vrais événements |
| A07 | Écart 1 (SEC-07, §4(d)) | `src/serveur/ingestion.ts:131-135` | Faible | 25 h écrit en dur, sans lien avec `FILE_DUREE_MS` du relais ; un événement différé de plusieurs heures s'affiche comme les autres. | Constante partagée dans `protocole/commun.mjs` (`DUREE_FILE_RELAIS_MS` + 1 h) ; marque « reçu en différé » dans le fil quand `recuLe − horodatage > 300 s`. | Avant les vrais événements |
| A08 | SEC-01/02, OWASP A01/A07 | `src/serveur/auth.ts:128-130` ; `:122` | Faible | Seule l'inscription est fermée. Restent joignables des routes Better Auth inutiles au compte unique : `two-factor/enable`, `disable`, `generate-backup-codes`, `send-otp`, `verify-otp` (hors verrou), `change-email`, `update-user`, `delete-user`, `request-password-reset`. Toutes, sauf les deux dernières, exigent une session ; mais `generate-backup-codes` stockerait des codes **en clair** (chiffrement neutralisé l. 122). | Liste blanche dans le hook `before` : `sign-in/email`, `two-factor/verify-totp`, `two-factor/verify-backup-code`, `get-session`, `sign-out` ; toute autre route → 404. Régénération des codes par commande serveur uniquement. Test généré sur la liste des routes du plugin. | Avant les vrais événements |
| A09 | SEC-08, SEC-26 | `.data/demo/relais/`, `.data/cles-publiques.json` (hors dépôt) | Faible | La clé privée de démonstration et le registre qui l'enrôle vivent sous le compte du développeur, comme SEC-26 le permet pour les données fictives. Risque : réutiliser ce registre ou ce `kid` en réel. | En production (`NODE_ENV=production` ou base `postgres://`), refuser au démarrage un registre situé dans le dossier de l'appli ou contenant un `kid` de démonstration ; préfixe `demo-` obligatoire pour les `kid` de démonstration. | Avant les vrais événements |
| A10 | SEC-17, M27 | `src/proxy.ts:49` | Faible | HSTS n'est posé que si la requête arrive en `https:` au serveur Next ; derrière un mandataire qui termine TLS, il ne sera jamais posé. `Permissions-Policy` liste 5 fonctions au lieu d'être vide : acceptable. | HSTS posé par le mandataire OVHcloud ou forcé en production ; vérifié par le test d'en-têtes et ZAP. | Avant OVHcloud |
| A11 | SEC-27, M35 | `src/serveur/ingestion.ts:187-191` ; `src/serveur/purge.ts` | Faible | La liaison session → agent est globale, pas par `kid` : un relais peut écrire dans une session ouverte sur un autre poste (même agent). La table `session_agent` n'est jamais purgée. | Clé `(kid, session)` ; purge à 90 jours. | Avant les vrais événements |
| A12 | M04 (déni de connexion) | `src/serveur/auth.ts:68-71` | Faible | Un agent local qui connaît l'adresse d'Anthony peut le verrouiller (paliers jusqu'à 24 h), sans jamais pouvoir se connecter. Risque déjà accepté en conception (« jamais définitif »). | Garder ; ajouter une anomalie « blocage du compte » au bandeau pour qu'Anthony sache qu'on l'a visé. | Avant OVHcloud |
| A13 | M28, OWASP A06/A08 | `.github/workflows/tableau-de-bord.yml:27-77` | Faible | Chaîne d'outillage non épinglée : actions par étiquette (`@v4`, `@v2`), binaire OSV-Scanner téléchargé sans contrôle d'empreinte, Semgrep sans version. Gitleaks Action exige une licence pour un dépôt d'organisation. | Actions épinglées par SHA ; `sha256sum -c` du binaire OSV ; `semgrep==<version>` ; vérifier la licence Gitleaks ou utiliser le binaire. | Avant la prochaine fusion |
| A14 | M28, OWASP A06 | `pnpm-lock.yaml` (`drizzle-kit > @esbuild-kit/core-utils > esbuild ≤ 0.24.2`) | Faible | `pnpm audit` : 1 alerte modérée (GHSA-67mh-4wv8-2f99), serveur de développement d'esbuild ; jamais lancé par l'appli. Également tiré par `better-auth` (dépendance optionnelle). | Suivre la mise à jour de `drizzle-kit` ; ne jamais lancer `esbuild --serve`. | Suivi |

Exigences vérifiées conformes dans le code (lecture et tests unitaires `ingestion`, `relais`, `auth` : 43/43 au
vert ici) : SEC-01, 02, 04, 05, 06, 07, 09, 10, 11, 12, 13, 14, 16, 18 (côté code), 19, 20, 27 (matrice à confirmer
par le directeur-general), 28, 29 ; SEC-15, 17, 30 avec les réserves A01, A02, A10. Non vérifiables en v1 : rôle
PostgreSQL sans DDL (SEC-18, PGlite), SEC-21 à 26 et SEC-31 (installation non faite).

## 3. Écarts déclarés par l'Ingénierie : décisions

| Écart | Décision | Raison et conditions |
| --- | --- | --- |
| 1. Horodatage d'événement jusqu'à 25 h | **Accepté** (révision 2.1 de `exigences.md`) | Le relais signe à l'**envoi** (`relais.mjs:183-185`) avec un horodatage et un nonce neufs : la fraîcheur ±300 s, le nonce et `seq` protègent toujours contre le rejeu. L'instant de l'événement est posé par le relais, jamais par l'appelant (`commun.mjs:124`), borné à +300 s dans le futur. Conditions : A07 (constante partagée, marque « différé »). |
| 2. Limite par IP sur les échecs seulement | **Accepté** (révision 2.1) | C'est l'interprétation standard (OWASP, guide d'authentification) : compter les réussites bloquerait le propriétaire, et la barrière principale reste le verrou par compte (5 échecs). Conditions : A03 (IP fiable) avant OVHcloud. La réponse de blocage diffère d'un échec simple, mais elle est la même avec un bon ou un mauvais mot de passe : aucun oracle, accepté. |
| 3. ACL du tube nommé Windows | **Non bloquant pour la fusion ; bloquant pour tout enrôlement Windows** | Le défaut actuel ferme l'accès au compte du développeur (échec sûr). Avant un poste Windows : lanceur signé qui crée le tube avec un descripteur explicite (SYSTEM et service : contrôle total ; SID du développeur : lecture-écriture ; rien d'autre, héritage coupé) et le drapeau `PIPE_REJECT_REMOTE_CLIENTS`, puis tests SEC-21 (connexion depuis une autre machine et depuis un autre compte local → refus). Linux et OVHcloud ne sont pas concernés. |
| 4. Nom de route | **Accepté : `POST /api/evenements`** | Aucun effet sur la sécurité (le chemin est dans la chaîne signée). `menaces.md` §1 corrigé. |
| 5. Marque « suspect » et bandeau | Hors Sécurité | Au Design de valider (SEC-30 : forme non réduite à la couleur). La version actuelle (étiquette « ? » tiretée) respecte l'exigence. |
| 6. Matrice rôle × type | Hors Sécurité | Au directeur-general de confirmer ; le code suit la proposition de `exigences.md` SEC-27. |
| 7. Non faits en v1 | Acceptés pour la fusion | Ils entrent dans le §5. |

## 4. Outils

| Outil | Résultat |
| --- | --- |
| `pnpm audit` (toutes dépendances) | 1 modérée (A14), 0 haute, 0 critique |
| Gitleaks | **Non installé sur le poste.** Substitut : recherche de motifs (clés PEM, AWS, GitHub, Anthropic/OpenAI, URL avec identifiants, `BETTER_AUTH_SECRET=`) sur les fichiers suivis et l'historique : 0 résultat hors jeux d'essai des tests. `.data/`, `.e2e/`, `.env.local` sont ignorés par git et absents de l'historique. |
| Semgrep | **Non installé.** Substitut : recherche de `dangerouslySetInnerHTML`, `innerHTML`, `sql.raw`, `eval(`, attributs `style=` dans `src/` : 0. Aucun `child_process` dans le hook ni le relais. |
| OSV-Scanner | **Non installé.** Couvert en partie par `pnpm audit`. |
| OWASP ZAP | Non lancé (pas d'environnement de test exposé en v1) : prévu au §5. |

Les trois premiers sont dans le job `securite` de la CI : il doit passer au vert sur la PR (condition 1).

## 5. Reste à faire avant les vrais événements sur OVHcloud (bloquant)

1. **Nouveau modèle de menaces OVHcloud** (`exigences.md`, porte de fusion) : serveur exposé sur Internet, lien
   relais → serveur en HTTPS (le relais vise aujourd'hui `http://127.0.0.1` et `IPAddressAllow=127.0.0.1`), TLS
   vérifié (épinglage de la clé du serveur ou CA dédiée), mandataire inverse, sauvegardes, accès d'administration.
2. Corrections A01 à A09 et A11 ; A03, A10, A12 au plus tard à l'exposition OVHcloud.
3. Installation réelle par la Mise en ligne, puis tests SEC-21 à SEC-26 sous le compte du développeur (relais
   inarrêtable, clé illisible, journal non modifiable, hook non remplaçable, `.env` et base illisibles) ;
   `systemd-analyze security usine-relais` ≤ 3,0.
4. Script `verifier-poste` (SEC-31) et enrôlement refusé sur un poste non conforme ; lanceur Windows (écart 3) si un
   poste Windows est enrôlé.
5. PostgreSQL : rôle applicatif sans DDL vérifié (SEC-18) ; migrations par le rôle propriétaire seulement.
6. Test d'intrusion de l'environnement de test OVHcloud : ZAP baseline et actif sans alerte haute, test des en-têtes
   (CSP, HSTS, cookies `__Host-`/`Secure`), `x-middleware-subrequest`, CORS absent.
7. Next.js et Better Auth au dernier correctif de sécurité le jour de la mise en ligne ; OSV, Gitleaks, Semgrep verts.
8. Dossier RGPD par responsable-conformite : le journal de connexion garde IP et navigateur d'Anthony (90 jours) ;
   les noms de projets clients restent en nom de code ; hébergement UE.
9. Validation de la matrice SEC-27 (directeur-general), de la marque « suspect » (Design), de la phrase de risque
   résiduel (`menaces.md` §5) et **accord écrit d'Anthony** pour la mise en ligne.
