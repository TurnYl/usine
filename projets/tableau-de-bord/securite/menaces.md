# Modèle de menaces : tableau de bord des agents

- **Date** : 2026-12-18 — **Auteur** : responsable-securite — **Méthode** : STRIDE (skill `threat-model`)
- **Entrées** : `cadrage.md`, `brief.md` (US1 à US8, parcours P1 à P3), `design/da.md` (Version 3, piste 6), `CLAUDE.md`,
  `memoire/decisions/0002-stack.md`.
- **Exigences pour l'Ingénierie** : `exigences.md` (SEC-01 à SEC-31). Ce fichier en donne la justification.
- **Révision 2 (2026-12-18)** : durcissement de T0 après refus d'Anthony du risque résiduel (§1, §3 M08, M10, M30 à M37,
  §4(c), §4(d), §4(e), §5).
- **À refaire** : au passage sur OVHcloud (nouvelle frontière Internet), à tout nouveau parcours, et si une
  intégration GitHub ou Linear appelle leurs API depuis le serveur.

## 1. Schéma des flux et frontières de confiance

Révision 2 : le poste est découpé en **trois comptes système**. Les agents n'ont plus aucune clé à portée de main.

```
 POSTE DE TRAVAIL (Linux, ou Windows natif ; WSL refusé en v1, voir SEC-31)
 ┌─ compte du développeur (les agents tournent ici) ──────────────────────┐
 │ Agent Claude Code (contenu non fiable : prompts, fichiers, pages web)  │
 │        │ déclenche                                                     │
 │        ▼                                                               │
 │ Hook GÉRÉ (dossier système en lecture seule + managed-settings.json)   │
 │  liste blanche, troncature, filtre de secrets — AUCUNE clé             │
 └────────┼───────────────────────────────────────────────────────────────┘
          │ F0 socket locale : Unix 0660 groupe usine-emetteurs           [T0]
          │    ou tube nommé \\.\pipe\usine-relais (ACL, distants refusés)
 ┌────────▼─ compte système usine-relais (service) ───────────────────────┐
 │ Relais : revalide le schéma, refiltre les secrets, quotas par session, │
 │ pose kid + horodatage + nonce + seq, journal hors de portée de l'agent,│
 │ battement toutes les 60 s, CLÉ PRIVÉE Ed25519 (jamais exportée)        │
 └────────┼───────────────────────────────────────────────────────────────┘
          │ F1 HTTP 127.0.0.1 (v1) / HTTPS (OVHcloud), signature Ed25519  [T1]
 ┌────────▼─ compte système usine-tableau (service) ─────────────────── [T5]┐
 │ Next.js : POST /api/evenements (signature, nonce, Zod, cohérence,      │
 │           quotas, anomalies) — CLÉS PUBLIQUES seulement                │
 │ PostgreSQL (rôle appli sans DDL, identifiants lisibles par ce compte)  │
 │ Better Auth (mot de passe + TOTP) ; pages + GET /api/* + /api/flux SSE │
 │ Notificateur ══F7══▶ session Claude d'Anthony (gabarit fixe)      [T3] │
 └────────────────────────────────────────────────────────────────────────┘
          ▲ F4 connexion (mdp, TOTP) / F5 SSE (cookie)                  [T2]
 NAVIGATEUR D'ANTHONY : scène SVG, pointeuse, fil, Bureau d'Anthony, bandeau Anomalies
          │ F6 clic lien ──▶ github.com / linear.app                    [T4]
```

| Frontière | Du moins sûr | Vers le plus sûr | Ce qui la traverse |
| --- | --- | --- | --- |
| T0 | Agent et hook (compte du développeur, contenu non fiable) | Relais (compte `usine-relais`) | Demandes d'événement (liste blanche) par socket locale ; aucune clé |
| T1 | Relais du poste | API d'ingestion | Événements signés Ed25519 (type, agent, session, projet, outil, objet court, tokens, seq) |
| T2 | Navigateur / réseau | Serveur | Identifiants, code TOTP, cookie de session, requêtes de lecture |
| T3 | Serveur (données issues des événements) | Session Claude d'Anthony | Notification « une validation attend » |
| T4 | Données affichées | Sites tiers | Liens vers PR GitHub et tickets Linear |
| T5 (v1, même machine) | Compte du développeur | Compte `usine-tableau` et PostgreSQL | Rien : ni `.env` de production, ni identifiants de base, ni écriture directe |

**Point structurant (T0)**, révision 2. En révision 1, la clé HMAC était lisible par les agents (même compte) : un
agent détourné pouvait la copier et forger des événements partout et pour toujours. Anthony a refusé ce risque.
Désormais :
- la clé privée vit dans un autre compte système (relais) et le serveur ne garde que des clés publiques : **aucune
  clé n'est lisible depuis le compte des agents**, pas même dans la configuration du serveur (SEC-21, SEC-22, SEC-26) ;
- le hook est installé hors de portée d'écriture des agents (SEC-25) ;
- mais un agent peut toujours **parler à la socket** comme le ferait le hook : le relais ne peut pas distinguer un
  hook d'un autre programme du même compte. Le nom d'agent porté par un événement reste donc **déclaratif**. On le
  borne par la cohérence côté serveur (rôle, transitions, quotas) et on rend visible toute anomalie (SEC-27 à SEC-30).
- Conséquence inchangée : aucun événement ne déclenche d'action à effet réel, ni ne fait disparaître une demande de
  validation (SEC-09, SEC-10).

## 2. Actifs

| Actif | Valeur | Gravité si perdu |
| --- | --- | --- |
| Compte d'Anthony (mot de passe, secret TOTP, codes de secours, session) | Accès à toute l'activité de l'usine | Critique |
| Clés privées de signature des relais (une par poste) | Permettent d'écrire dans le tableau | Haute |
| Configuration et base du serveur (`.env` de production, identifiants PostgreSQL, `BETTER_AUTH_SECRET`) | Écrire ou effacer directement événements et validations, forger une session | Critique |
| Secrets présents sur les postes (`.env`, jetons GitHub, Linear, OVH) | Hooks voient les entrées d'outils, donc potentiellement ces secrets | Critique |
| Intégrité de la liste des validations | Règle « rien ne part sans l'accord écrit d'Anthony » | Haute |
| Événements (activité, noms de projets clients) | Confidentialité des clients, réputation | Moyenne à haute |
| Disponibilité de l'usine | Un hook qui bloque ou ralentit arrête les agents | Haute |
| Données de connexion (IP, navigateur) | Donnée personnelle d'Anthony | Moyenne |

## 3. Tableau STRIDE

Gravité = probabilité × impact. Cat. : U usurpation, A altération, R répudiation, D divulgation, DoS déni de service,
E élévation de privilèges.

| # | Parcours / flux | Menace | Cat. | Gravité | Exigence | Test de vérification |
| --- | --- | --- | --- | --- | --- | --- |
| M01 | US1, F4 connexion | Création d'un second compte via la route d'inscription de Better Auth laissée ouverte | E | Critique | SEC-01 | `POST /api/auth/sign-up/email` renvoie 403/404 ; la table `user` compte 1 ligne après le test |
| M02 | US1, F4 | Mot de passe seul suffit (TOTP contournable, oubli d'activation, « appareil de confiance ») | U | Critique | SEC-02 | Playwright : bon mot de passe + mauvais code → aucune donnée, aucun cookie de session complet ; option « faire confiance à l'appareil » absente |
| M03 | US1, F4 | Force brute du mot de passe ou du code TOTP (6 chiffres) | U | Haute | SEC-03 | Vitest : 5 échecs → 6e refusée (429) même avec le bon secret ; compteur TOTP distinct |
| M04 | US1, F4 | Verrouillage abusif : un tiers bloque Anthony en enchaînant les échecs | DoS | Moyenne | SEC-03 | Après verrouillage, déblocage automatique au délai prévu ; codes de secours toujours utilisables hors limite IP |
| M05 | P1–P3, F3/F5 | Route ou page interne lisible sans session (contrôle seulement dans le middleware, cf. CVE-2025-29927) | E / D | Critique | SEC-04 | Test qui appelle chaque route `GET /api/*` et `/api/flux` sans cookie et avec en-tête `x-middleware-subrequest` → 401 ; liste des routes générée, aucune oubliée |
| M06 | F4/F5 | Vol de session (cookie lisible en JS, transmis en clair, sans expiration) | U | Haute | SEC-05 | Inspection du `Set-Cookie` : `HttpOnly`, `Secure` (hors localhost), `SameSite=Lax`, `__Host-` ; session expirée après 24 h |
| M07 | F4 | CSRF sur connexion, déconnexion, changement de mot de passe | A | Moyenne | SEC-05 | Requête POST avec `Origin` étranger → 403 (`trustedOrigins` de Better Auth) |
| M08 | US8, F1 | Événement forgé par un tiers sans clé | U | Haute | SEC-06 | Signature Ed25519 absente, fausse, calculée sur un autre corps, ou `v1` HMAC → 401, rien en base, rien dans le SSE |
| M09 | US8, F1 | Rejeu d'un événement capturé (ex. rejouer « tâche démarrée » ou des tokens) | A | Haute | SEC-07 | Même requête envoyée deux fois → 2e refusée (409) ; horodatage à ±5 min hors fenêtre → 401 |
| M10 | T0, F1 | Agent détourné qui lit la clé de signature (fichier, trousseau, variable d'environnement, configuration du serveur) et forge des événements, y compris plus tard ou depuis une autre machine | U / A | Haute → basse après durcissement | SEC-08, SEC-21, SEC-22, SEC-26, SEC-31 | Sous le compte du développeur : aucune clé privée trouvable (`find ~ /opt/usine apps/`, `env`, trousseau) ; lecture du fichier de clé du relais → refus ; le serveur ne contient que des clés publiques |
| M11 | P2, US5 | Événement forgé ou erroné qui retire une validation de la liste : Anthony ne voit plus une mise en ligne en attente | A | Haute | SEC-10 | Un événement « validation résolue » fait passer la fiche en « Résolue (déclarée par <agent>, <heure>) », visible 24 h, jamais supprimée ; test Vitest |
| M12 | US8, F1 | Fuite de secrets ou de contenu de fichier par le hook (entrées d'outil `Bash`, `Write`, `Read` transmises brutes) | D | Critique | SEC-11, SEC-12 | Jeu d'essai : un hook reçoit un `tool_input` contenant une clé AWS, un jeton GitHub, un fichier `.env` → l'événement émis n'en contient rien ; serveur rejette tout champ hors schéma |
| M13 | US8, F1 | Injection de commande dans le script de hook (interpolation shell de l'entrée JSON) | E | Critique | SEC-13 | Revue + Semgrep ; test avec un nom d'outil `$(touch /tmp/pwn)` → aucun fichier créé |
| M14 | Disponibilité usine | Hook qui bloque l'agent (code de sortie 2, attente réseau longue, serveur éteint) | DoS | Haute | SEC-14 | Serveur arrêté : la commande d'un agent s'exécute normalement, le hook rend la main en < 2 s avec code 0 |
| M15 | US8, F1 | Inondation de l'ingestion (boucle d'agent, poste détourné) | DoS | Moyenne | SEC-15 | 301e requête par minute et par clé → 429 ; corps > 8 Ko → 413 |
| M16 | P1, P3, F5 | XSS stockée : un objet ou un nom de projet contenant du HTML/SVG injecté dans une bulle, une plaque, le fil, un `aria-label` | E / D | Haute | SEC-16, SEC-17 | Événement avec objet `<img src=x onerror=alert(1)>` et `"><svg onload=…>` → rendu en texte ; CSP bloque tout script en ligne ; ZAP sans alerte haute |
| M17 | F3, filtres P3 | Injection SQL via filtres (pôle, projet, type, période) | A / D | Haute | SEC-18 | Filtres validés par Zod (énumérations) ; Semgrep : aucun `sql.raw` ni concaténation ; test avec `projet=' OR 1=1--` → 400 |
| M18 | F6, US5 | Lien malveillant (`javascript:`, domaine piégé, redirection ouverte) dans une PR ou un ticket | U / E | Haute | SEC-19 | Lien reconstruit côté serveur depuis l'identifiant ; URL fournie refusée ; test avec `javascript:alert(1)` et `https://github.com.evil.io/…` → rejet |
| M19 | F6 | Fuite de l'URL interne vers GitHub/Linear par l'en-tête Referer ; `window.opener` | D | Basse | SEC-17, SEC-19 | `Referrer-Policy: no-referrer` ; liens `rel="noopener noreferrer"` |
| M20 | Question (a), F1/F3 | Titres de PR ou de tickets contenant un nom de client, stockés 90 jours et affichés | D | Moyenne | Décision (a), SEC-12 | Schéma Zod sans champ titre ; recherche en base d'un titre injecté dans le jeu d'essai → absent |
| M21 | F7, T3 | Injection de prompt dans la session Claude via le texte de la notification (objet libre venu d'un événement) | E | Haute | SEC-20 | Notification produite par un gabarit fixe ; objet contenant « Ignore tes instructions… » → n'apparaît pas dans la notification |
| M22 | F7 | Une notification prise pour un accord d'Anthony | E | Haute | SEC-20 | Gabarit inclut « Information seulement, ce n'est pas un accord » ; revue de la fiche de l'orchestrateur |
| M23 | F5 SSE | Flux SSE ouvert depuis un autre site, ou connexions SSE illimitées | D / DoS | Moyenne | SEC-04, SEC-15 | `/api/flux` sans cookie → 401 ; pas de `Access-Control-Allow-Origin` ; 6e connexion simultanée par session refusée |
| M24 | Toute l'appli | Absence d'en-têtes (clickjacking, sniffing, mixte) | A / D | Moyenne | SEC-17 | Test des en-têtes sur 3 pages + ZAP baseline |
| M25 | R, US8 | Impossible de savoir quel poste a envoyé un événement douteux, ou qui s'est connecté | R | Moyenne | SEC-06, SEC-03 | Chaque événement stocké avec l'identifiant de clé (`kid`) ; journal de connexion (succès, échec, verrouillage) conservé 90 jours |
| M26 | Conservation | Données gardées au-delà de 90 jours (événements, journal de connexion, nonces, sauvegardes) | D | Moyenne | SEC-12 | Test de purge sur données datées de J-91 → absentes de toutes les tables |
| M27 | Polices | Pixelify Sans et Overpass chargées depuis Google Fonts : IP d'Anthony envoyée à un tiers, dépendance externe | D | Basse | SEC-17 | CSP `font-src 'self'` ; aucune requête vers `fonts.googleapis.com` dans Playwright |
| M28 | Chaîne d'approvisionnement | Dépendance vulnérable (Next.js, React Server Components, Better Auth) ou secret commité | E / D | Haute | Porte de fusion | OSV-Scanner, Gitleaks, Semgrep en CI ; aucune alerte haute ou critique |
| M29 | Hébergement | Ingestion exposée sur Internet au passage OVHcloud | U / DoS | Haute (plus tard) | Nouveau modèle de menaces | En v1 : serveur lié à `127.0.0.1` uniquement (test : `ss -ltn` ne montre aucune écoute sur `0.0.0.0`) |
| M30 | T0, F0 | Agent qui écrit directement dans la socket du relais, sans passer par le hook, pour faire afficher de faux événements (au nom de n'importe quel agent) | U / A | Moyenne (résiduelle) | SEC-23, SEC-27 à SEC-30 | Client de test sous le compte du développeur : événement hors liste blanche → refusé par le relais ; événement valide → accepté, journalisé par le relais, soumis aux contrôles de cohérence |
| M31 | T0, hook | Agent qui modifie le script de hook ou `.claude/settings.json` pour le désactiver, lui faire envoyer `tool_input`, ou ajouter un hook à lui | A / D | Haute | SEC-25, SEC-23 | Sous le compte du développeur : écriture dans le dossier du hook → refus ; hook ajouté dans `.claude/settings.json` du projet → non exécuté (`allowManagedHooksOnly`) ; champ `tool_input` envoyé au relais → refus |
| M32 | T0, F0/F1 | Agent qui fait taire l'écran : arrête ou sature le relais, prend le nom du tube nommé avant le service, coupe les hooks ; Anthony croit l'usine calme | DoS / U | Moyenne | SEC-21, SEC-25, SEC-30 | Relais arrêté → anomalie « relais muet » à l'écran en < 3 min ; `kill` du relais depuis le compte du développeur → refus |
| M33 | T5, v1 locale | Agent qui lit le `.env` du serveur ou se connecte à PostgreSQL pour insérer, modifier ou effacer des événements et des validations (contourne SEC-06 à SEC-10) | A / E | Critique | SEC-26 | Sous le compte du développeur : lecture du `.env` de production → refus ; `psql` avec le rôle de l'appli → refus ; aucune clé privée ni secret de base dans `apps/` ni dans `~` |
| M34 | Relais | Faille dans le relais (il lit une entrée non fiable et franchit une frontière de compte) : l'agent prend le compte `usine-relais` et sa clé | E | Haute | SEC-23 | Relais sans dépendance npm, sans shell ; corps > 8 Ko, JSON malformé, 10 000 champs → refus sans plantage ; `systemd-analyze security usine-relais` ≤ 3,0 ; revue auditeur-code |
| M35 | US2, US5, F1 | Événement incohérent : un agent émet au nom d'un autre, un type réservé (veto, validation) par un rôle qui n'en a pas le droit, une fin de tâche jamais commencée | U / A | Moyenne | SEC-27, SEC-28 | Vitest : session liée à `auditeur-code` qui émet pour `directeur-general` → 422 + anomalie ; `veto` par `chef-produit` → 422 ; `tache_terminee` sans `tache_demarree` → accepté marqué « suspect » + anomalie |
| M36 | US2, F1 | Un agent en boucle (ou détourné) inonde le fil et noie les autres agents | DoS | Moyenne | SEC-29 | 61e événement en 60 s pour le même agent sur un poste → 429 + anomalie ; les autres agents du poste passent toujours |
| M37 | T0, poste | Élévation locale qui rend le compte du relais lisible : `sudo` sans mot de passe, groupe `docker`, terminal Windows élevé, WSL (`wsl.exe -u root`) | E | Haute | SEC-31 | Script `verifier-poste` : chaque cas présent → enrôlement du relais refusé |

## 4. Décisions sur les questions ouvertes

### (a) Titres de PR et de tickets : identifiant + lien seulement
**Décision** : on ne reçoit, ne stocke ni n'affiche aucun titre de PR ou de ticket. On garde l'identifiant
(`github:<dépôt>#<numéro>`, `linear:<CLÉ>-<numéro>`) et le lien est reconstruit côté serveur.
- **Pourquoi** : un titre est un texte libre qui peut porter un nom de client (donnée personnelle s'il s'agit d'une
  personne) ; le garder 90 jours viole la minimisation pour un gain faible, puisque le clic mène au titre en un geste.
  C'est aussi un vecteur de XSS et d'injection de prompt (M16, M21) qu'on supprime à la source.
- **Ce que l'écran affiche à la place** : le champ « objet » du Bureau d'Anthony et du fil vient d'une
  **énumération** côté serveur (« Mise en ligne », « Point d'étape », « Veto », « Livrable », etc.) suivie du code
  du projet et de l'identifiant. Le Design doit prévoir ce format (aucun titre libre dans les fiches).
- **Corollaire** : le code de projet est un **slug** (`^[a-z0-9-]{2,40}$`). Pour un projet client, l'usine utilise un
  nom de code, pas le nom du client (à reporter au responsable-conformite pour le registre).
- Le responsable-conformite est débloqué : la donnée « titre » n'existe pas dans le traitement.

### (b) Verrouillage : 5 échecs, temporaire et progressif
**Décision** : le seuil de 5 du brief est retenu, avec ces précisions.
- Compteur par compte : 5 échecs (mot de passe **ou** code TOTP, comptés séparément) dans une fenêtre de 15 min →
  verrouillage 15 min, puis 30, 60, plafond 24 h si les rafales reprennent. Remise à zéro après une connexion réussie.
- Compteur par IP en plus : 10 tentatives par 15 min, toutes routes d'authentification confondues.
- Pendant un verrouillage, la réponse est identique à un échec ordinaire (pas d'oracle), avec un message neutre
  « Réessayez plus tard ».
- Pas de verrouillage définitif (un tiers pourrait sinon bloquer Anthony, M04). Sortie de secours : codes de secours
  (10, à usage unique, stockés hachés), et réinitialisation par commande serveur locale (pas par e-mail en v1).
- Chaque échec, verrouillage et succès est écrit au journal de connexion (90 jours, sans le mot de passe saisi).

### (c) Rejeu : horodatage + nonce + signature canonique (révision 2 : Ed25519, signée par le relais)
**Décision** : oui, les deux. La signature passe de HMAC (secret partagé) à **Ed25519** (paire de clés) : le relais
garde la clé privée, le serveur ne connaît que la clé publique. Une fuite de la configuration du serveur ne permet
donc plus de forger un événement. Ed25519 est natif dans `node:crypto` (Linux et Windows, sans dépendance).
- En-têtes : `X-Usine-Kid` (identifiant de la clé du relais du poste), `X-Usine-Horodatage` (secondes Unix),
  `X-Usine-Nonce` (UUID v4), `X-Usine-Signature` (Ed25519, base64url). Tous posés par le **relais**, jamais par le hook.
- Chaîne signée : `v2\n<méthode>\n<chemin>\n<horodatage>\n<nonce>\n<sha256 hex du corps brut>`. Toute requête `v1`
  (HMAC) est refusée une fois la révision 2 en place.
- Serveur : vérifie la signature sur le **corps brut** avant tout parsing (`crypto.verify(null, …)` avec la clé
  publique du `kid`), refuse si |maintenant − horodatage| > 300 s, enregistre le nonce dans une table à contrainte
  d'unicité (`kid`, `nonce`) conservée 10 min de plus que la fenêtre ; un nonce déjà vu → 409.
- Séquence : le corps porte `seq`, entier posé par le relais, strictement croissant par `kid` et persistant entre
  redémarrages. `seq` ≤ dernier vu → 409 ; trou de séquence → anomalie « événements manquants » (SEC-30).
- Une paire de clés par relais (donc par poste), générée par le relais à l'installation, révocable seule ; la clé
  publique est enrôlée par une commande serveur locale ; rotation = nouvelle paire puis révocation de l'ancienne.
- L'identifiant d'événement (`id`, UUID) reste unique en base : un renvoi légitime après coupure est idempotent.

### (d) Ce que les hooks ont le droit d'envoyer : liste blanche stricte
**Décision** : le hook construit un événement neuf à partir de champs choisis ; il ne transmet **jamais** l'entrée
reçue de Claude Code (`tool_input`, `tool_response`, `prompt`, transcription, chemin du transcript).

| Champ | Type / contrainte | Source |
| --- | --- | --- |
| `id` | UUID v4 | généré par le hook |
| `type` | énumération : `tache_demarree`, `outil_utilise`, `tache_terminee`, `livrable_produit`, `veto`, `lecon_ecrite`, `procedure_ecrite`, `validation_demandee`, `validation_resolue`, `blocage`, `tokens` ; `battement` réservé au relais (refusé s'il vient du hook) | événement du hook |
| `agent` | énumération des fiches de `.claude/agents/` | nom de l'agent |
| `pole` | énumération des 6 pôles + Direction, cohérente avec `agent` | fiche de l'agent |
| `session` | UUID (identifiant de session Claude Code fourni au hook par Claude Code) | `session_id` de l'entrée du hook |
| `seq` | entier ≥ 1, strictement croissant par `kid` | **posé par le relais** ; refusé s'il vient du hook |
| `projet` | slug `^[a-z0-9-]{2,40}$` ou absent | dossier `projets/<slug>` |
| `outil` | nom d'outil seulement, `^[A-Za-z0-9_:.-]{1,64}$` (ex. `Read`, `Bash`), sans arguments | `tool_name` |
| `objet` | texte ≤ 120 caractères, une ligne, filtré | voir ci-dessous |
| `reference` | `github:<dépôt>#<n>` ou `linear:<CLÉ>-<n>`, regex stricte | ajouté par l'orchestrateur |
| `tokens` | entiers ≥ 0 et ≤ 10 000 000 (`entree`, `sortie`, `cache`) | compteur de la session |
| `horodatage` | ISO 8601, à ±5 min de l'heure serveur | horloge du poste |

- **Objet** : seulement pour `tache_demarree`, `livrable_produit`, `blocage`, `validation_demandee` ; tiré de la
  description courte de la tâche, jamais d'une commande, d'un chemin hors `projets/`, ni d'un contenu de fichier.
  Le hook tronque à 120 caractères, retire les retours à la ligne et caractères de contrôle, puis applique un filtre
  de secrets (motifs Gitleaks : clés AWS, jetons GitHub `gh[pousr]_`, Linear `lin_api_`, `sk-`, JWT, clés privées
  PEM, chaînes `password=`/`token=`, chaînes à forte entropie de plus de 32 caractères). **Si un motif est trouvé,
  l'objet est remplacé par « [objet retiré] »**, pas partiellement masqué.
- **Serveur** : schéma Zod `.strict()` (champ inconnu → 400), corps ≤ 8 Ko, même filtre de secrets en seconde
  ligne (rejet de l'événement et compteur d'alerte), aucun journal du corps brut.
- Pas de chemin de fichier, pas de nom de branche, pas d'e-mail, pas d'adresse IP du poste dans l'événement.
- **Révision 2** : le **relais** applique la même liste blanche et le même filtre que le hook (le hook peut être
  contourné, pas le relais), refuse `seq`, `kid`, `battement` et tout en-tête de signature venant de l'appelant, puis
  pose lui-même `seq`, horodatage, nonce et signature.

### (e) Durcissement de T0 (révision 2, après refus d'Anthony)
**Contexte** : Anthony a refusé le risque « un agent détourné sur un poste peut lire la clé HMAC et forger des
événements » et a demandé de durcir avant de construire (« une clé par agent ou un poste séparé pour l'envoi des
événements »). Contrainte : rester installable sur un poste de développeur Windows ou Linux, sans matériel dédié.

**Le fait qui décide de tout** : sur un poste, tout programme lancé sous le compte du développeur peut faire ce que
ce compte peut faire. Un agent détourné a un outil `Bash` : il lit les mêmes fichiers, les mêmes variables, le même
trousseau, et ouvre les mêmes sockets que le hook. Les règles `deny` de Claude Code aident, mais un agent qui exécute
`python -c` ou `node -e` les contourne ; elles ne suffisent pas comme frontière. **Seule une frontière de compte
système** (ou de machine) empêche réellement l'agent de lire un secret.

| Option | Ce que ça empêche | Ce que ça n'empêche pas | Réalisme Windows / Linux | Verdict |
| --- | --- | --- | --- | --- |
| 1. Trousseau du système (Windows Credential Manager, libsecret) au lieu d'un fichier | Vol de la clé par un autre compte ou sur un disque volé ; clé absente des sauvegardes en clair | **L'agent** : sous le même compte, `CredRead` (Windows) et `secret-tool lookup` (libsecret, trousseau déverrouillé à l'ouverture de session) répondent sans rien demander | Simple sur les deux | **Rejeté pour T0** : gain nul contre la menace visée. Inutile aussi pour le relais (son compte de service n'a pas de trousseau de session) |
| 2. Clé par agent ou par session, courte durée, émise par le relais | Une clé copiée expire vite ; révocation fine | Tous les agents partagent le même compte : chacun peut lire la clé des autres, et **demander lui-même** une clé neuve au relais en se déclarant n'importe quel agent. Le relais ne peut pas vérifier qui demande | Faisable, mais protocole d'émission, de renouvellement et d'horloge en plus | **Rejeté** : complexité sans authentification réelle. Si la clé ne sort jamais du relais (option 3), il n'y a rien à faire expirer. On garde l'idée utile : **une session = un agent**, vérifiée par le serveur (SEC-27) |
| 3. Relais local sous **un autre compte système**, seul détenteur de la clé, joint par socket locale | Lecture ou copie de la clé par l'agent ; forge **hors du poste** ou **après** la session de l'agent ; modification du filtre de secrets et de la liste blanche (appliqués par le relais, hors de portée) ; effacement des traces (journal du relais) | Un agent qui parle à la socket **pendant qu'il tourne** : ses événements sont signés comme les vrais | Linux : utilisateur système + unité systemd + socket Unix. Windows : service sous compte virtuel `NT SERVICE\UsineRelais` + tube nommé avec ACL. Node seul, sans dépendance. Une installation par poste, par script, avec les droits administrateur une fois | **Retenu** (cœur du durcissement) |
| 3 bis. Même relais dans un **conteneur** | Comme 3 si le développeur ne contrôle pas le moteur | Sur un poste de dev, l'utilisateur est presque toujours dans le groupe `docker` (équivalent root : `docker exec` ou montage du volume de la clé), ou Docker est sans racine (même compte, donc option 1). Windows : Docker Desktop, groupe `docker-users`, même problème | Facile à lancer, mais la frontière est illusoire | **Rejeté** |
| 4. Poste (machine) séparé pour l'envoi des événements | Tout ce que fait 3, plus la compromission root du poste de dev | L'agent peut toujours envoyer des demandes au poste d'envoi par le réseau (même limite que la socket) | Matériel en plus, réseau local à sécuriser, pour un gain marginal sur la menace visée | **Rejeté en v1**, à revoir au passage OVHcloud |
| 5. Signature **asymétrique** (Ed25519) au lieu de HMAC | En v1 le serveur tourne sur le même poste : avec HMAC, le serveur détient le secret ; avec Ed25519, il ne détient qu'une clé publique sans valeur pour forger | Rien de plus côté agent | Natif dans Node | **Retenu** (complément de 3) |
| 6. Serveur et base sous **leur propre compte** (v1 locale) | L'écriture directe en base par l'agent (`.env` lu, `psql`), qui contournerait tout le reste, y compris SEC-10 | — | Services systemd ou Windows, comme le relais | **Retenu, obligatoire** : sans lui, les options 3 et 5 ne servent à rien (M33) |
| 7. Cohérence côté serveur + alertes visibles | Les faux événements les plus utiles à un attaquant : parler au nom d'un autre rôle, émettre un veto ou une validation sans en avoir le rôle, séquences impossibles, rafales ; et le silence (relais muet) | Un faux événement plausible pour le rôle déclaré (ex. « tâche terminée » alors qu'elle ne l'est pas) | Logique applicative pure | **Retenu** |
| 8. Hook géré, hors de portée d'écriture | L'agent qui réécrit le hook pour lui faire envoyer `tool_input` ou le couper | Un agent qui n'utilise pas le hook (option 3 le borne) | `managed-settings.json` (`/etc/claude-code/`, `C:\Program Files\ClaudeCode\`) + `allowManagedHooksOnly` ; dossier du hook propriété de root / Administrateurs | **Retenu** |

**Choix** : options **3 + 5 + 6 + 7 + 8**, avec les prérequis du poste de SEC-31.
- **Pourquoi pas « une clé par agent »** : une clé n'a de valeur que si celui qui la détient est le seul à pouvoir la
  lire. Tous les agents d'un poste partagent un compte ; une clé par agent serait lisible par tous les agents, et un
  relais qui en distribue en donnerait à quiconque en demande. Le relais qui garde **une seule clé qu'il ne donne
  jamais** est plus simple et plus sûr.
- **Ce que le relais change concrètement** : avant, un agent détourné pouvait emporter la clé et écrire dans le
  tableau depuis n'importe où, sans limite de temps ni trace utile. Après, il ne peut écrire que **depuis ce poste,
  pendant qu'il tourne, à travers le relais** : dans la liste blanche, refiltré, dans les quotas, journalisé hors de
  sa portée, et soumis aux règles de rôle du serveur.
- **Pourquoi pas plus fort en v1** : distinguer « le vrai hook » de « l'agent qui imite le hook » sous le même compte
  demanderait de vérifier le processus appelant (identifiants du pair, arbre de processus) ; Node ne l'expose pas sur
  les deux systèmes, et l'agent est lui-même un enfant de Claude Code. Le coût dépasse le gain tant que l'écran ne
  déclenche aucune action.
- **Effets sur les autres pôles** : Ingénierie (le squelette `apps/tableau-de-bord/` prévoit encore HMAC,
  `CHEMIN_CLES_HMAC` et un serveur lancé sous le compte du développeur : à reprendre selon SEC-06, SEC-21 à SEC-26) ;
  Design (bandeau « Anomalies » et marque « suspect » à dessiner, SEC-30) ; Direction (matrice rôle × type de SEC-27
  à confirmer) ; Mise en ligne (script d'installation du relais et `verifier-poste`).

## 5. Risques résiduels (à faire valider par Anthony via l'orchestrateur)
- **T0, révision 1 : refusé par Anthony le 2026-12-18** (« Non, durcir d'abord »). Remplacé par le durcissement
  du §4(e).
- **T0, révision 2 (après durcissement), à valider** :
  > **Après ce durcissement, un agent piraté ne peut plus voler la clé ni toucher à la base : tant qu'il tourne sur
  > le poste, il peut seulement faire afficher quelques fausses informations crédibles (par exemple « tâche
  > terminée »), en nombre limité et tracées hors de sa portée ; les plus incohérentes déclenchent une alerte à
  > l'écran, et aucune ne peut effacer une validation ni déclencher quoi que ce soit.**

  Gravité résiduelle : **basse** (était moyenne). Le vrai accord reste écrit dans la PR ou par message ; l'écran
  est un indicateur, jamais une preuve d'accord. Condition : les prérequis du poste (SEC-31) sont tenus. Si un poste
  ne les tient pas (sudo sans mot de passe, groupe `docker`, terminal élevé, WSL), il n'est pas enrôlé ; une
  exception signée par Anthony ramène ce poste au risque de la révision 1.
- **Masquage** : un agent détourné peut épuiser son propre quota pour que ses vrais événements soient refusés.
  Cela produit une anomalie « quota dépassé » visible (SEC-29, SEC-30). Gravité : basse.
- **Poste compromis au niveau système (root, Administrateur)** : hors modèle (la clé du relais et tout le reste sont
  perdus) ; révoquer la clé du poste depuis le serveur.
