# Modèle de menaces : tableau de bord des agents

- **Date** : 2026-12-18 — **Auteur** : responsable-securite — **Méthode** : STRIDE (skill `threat-model`)
- **Entrées** : `cadrage.md`, `brief.md` (US1 à US8, parcours P1 à P3), `design/da.md` (Version 3, piste 6), `CLAUDE.md`,
  `memoire/decisions/0002-stack.md`.
- **Exigences pour l'Ingénierie** : `exigences.md` (SEC-01 à SEC-20). Ce fichier en donne la justification.
- **À refaire** : au passage sur OVHcloud (nouvelle frontière Internet), à tout nouveau parcours, et si une
  intégration GitHub ou Linear appelle leurs API depuis le serveur.

## 1. Schéma des flux et frontières de confiance

```
 POSTE DE TRAVAIL (même utilisateur système que les agents)          SERVEUR (local en v1, OVHcloud ensuite)
 ┌───────────────────────────────────────────────┐                  ┌──────────────────────────────────────────┐
 │ Agent Claude Code (contenu non fiable :        │                  │  Next.js                                 │
 │ prompts, fichiers lus, pages web, outils)      │                  │  ┌────────────────────┐   ┌───────────┐  │
 │        │ déclenche                             │      F1 HTTPS    │  │ POST /api/ingestion│──▶│ PostgreSQL│  │
 │        ▼                                       │   HMAC + nonce   │  │ HMAC, horodatage,  │F2 │ événements│  │
 │ Hook (script versionné, .claude/settings.json) │═══════[T1]══════▶│  │ nonce, Zod, débit  │   │ sessions  │  │
 │  - liste blanche de champs, troncature,        │                  │  └────────────────────┘   │ nonces    │  │
 │    filtrage des secrets                        │                  │  ┌────────────────────┐   │ purge 90 j│  │
 │  - clé HMAC du poste (fichier 0600 hors dépôt) │                  │  │ Better Auth        │◀─▶└───────────┘  │
 └───────────────────────────────────────────────┘                  │  │ mot de passe + TOTP│        │         │
                                                                     │  └────────────────────┘        │F3       │
 NAVIGATEUR D'ANTHONY                                                │  ┌────────────────────┐        ▼         │
 ┌──────────────────────────────┐   F4 connexion (mdp, TOTP)  [T2]   │  │ Pages + GET /api/* │◀── lecture       │
 │ Scène SVG, pointeuse, fil,   │═══════════════════════════════════▶│  │ GET /api/flux (SSE)│                  │
 │ Bureau d'Anthony             │◀══════ F5 SSE (cookie de session) ═│  └────────────────────┘                  │
 │                              │                                    │  ┌────────────────────┐                  │
 │  F6 clic lien ──▶ github.com / linear.app [T4]                    │  │ Notificateur       │══F7══▶ Claude [T3]│
 └──────────────────────────────┘                                    │  └────────────────────┘ (texte gabarit)  │
                                                                     └──────────────────────────────────────────┘
```

| Frontière | Du moins sûr | Vers le plus sûr | Ce qui la traverse |
| --- | --- | --- | --- |
| T1 | Hook sur le poste (influencé par ce que l'agent lit et fait) | API d'ingestion | Événements (type, agent, projet, outil, objet court, tokens) |
| T2 | Navigateur / réseau | Serveur | Identifiants, code TOTP, cookie de session, requêtes de lecture |
| T3 | Serveur (données issues des événements) | Session Claude d'Anthony | Notification « une validation attend » |
| T4 | Données affichées | Sites tiers | Liens vers PR GitHub et tickets Linear |
| T0 (interne au poste) | Agent (contenu non fiable) | Hook et sa clé | Même utilisateur système : l'agent peut lire ce que le hook lit |

**Point structurant (T0)** : la clé HMAC est sur la même machine, sous le même utilisateur que les agents. Un agent
détourné par injection de prompt peut la lire et forger des événements. La signature prouve donc « vient d'un poste
de l'usine », pas « vient du hook ». Conséquence : aucun événement ne doit pouvoir déclencher une action à effet réel,
ni faire disparaître en silence une demande de validation (SEC-09, SEC-10).

## 2. Actifs

| Actif | Valeur | Gravité si perdu |
| --- | --- | --- |
| Compte d'Anthony (mot de passe, secret TOTP, codes de secours, session) | Accès à toute l'activité de l'usine | Critique |
| Clés HMAC des postes | Permettent d'écrire dans le tableau | Haute |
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
| M08 | US8, F1 | Événement forgé par un tiers sans clé | U | Haute | SEC-06 | Signature absente, fausse, ou calculée sur un autre corps → 401, rien en base, rien dans le SSE |
| M09 | US8, F1 | Rejeu d'un événement capturé (ex. rejouer « tâche démarrée » ou des tokens) | A | Haute | SEC-07 | Même requête envoyée deux fois → 2e refusée (409) ; horodatage à ±5 min hors fenêtre → 401 |
| M10 | T0, F1 | Agent détourné qui lit la clé HMAC et forge des événements | U / A | Haute | SEC-08, SEC-09, SEC-10 | Clé hors dépôt, droits 0600, règle `deny` Claude Code sur son chemin ; événement de résolution ne supprime rien (voir M11) |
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

### (c) Rejeu : horodatage + nonce + signature canonique
**Décision** : oui, les deux.
- En-têtes : `X-Usine-Kid` (identifiant de clé du poste), `X-Usine-Horodatage` (secondes Unix),
  `X-Usine-Nonce` (UUID v4), `X-Usine-Signature` (HMAC-SHA256, hex).
- Chaîne signée : `v1\n<méthode>\n<chemin>\n<horodatage>\n<nonce>\n<sha256 hex du corps brut>`.
- Serveur : vérifie la signature sur le **corps brut** avant tout parsing, comparaison en temps constant
  (`crypto.timingSafeEqual`), refuse si |maintenant − horodatage| > 300 s, enregistre le nonce dans une table à
  contrainte d'unicité (`kid`, `nonce`) conservée 10 min de plus que la fenêtre ; un nonce déjà vu → 409.
- Une clé par poste (32 octets aléatoires), révocable seule ; rotation documentée ; secret jamais en base en clair
  côté journal, jamais renvoyé par l'API.
- L'identifiant d'événement (`id`, UUID) reste unique en base : un renvoi légitime après coupure est idempotent.

### (d) Ce que les hooks ont le droit d'envoyer : liste blanche stricte
**Décision** : le hook construit un événement neuf à partir de champs choisis ; il ne transmet **jamais** l'entrée
reçue de Claude Code (`tool_input`, `tool_response`, `prompt`, transcription, chemin du transcript).

| Champ | Type / contrainte | Source |
| --- | --- | --- |
| `id` | UUID v4 | généré par le hook |
| `type` | énumération : `tache_demarree`, `outil_utilise`, `tache_terminee`, `livrable_produit`, `veto`, `lecon_ecrite`, `procedure_ecrite`, `validation_demandee`, `validation_resolue`, `blocage`, `tokens` | événement du hook |
| `agent` | énumération des fiches de `.claude/agents/` | nom de l'agent |
| `pole` | énumération des 6 pôles + Direction | fiche de l'agent |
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

## 5. Risques acceptés (à faire valider par Anthony via l'orchestrateur)
- **T0** : un agent détourné sur un poste peut forger des événements plausibles. Mitigation : rien dans l'écran ne
  déclenche une action réelle (hors périmètre v1), les validations ne disparaissent pas en silence, chaque événement
  porte son `kid`. Le vrai accord reste écrit dans la PR ou par message. Gravité résiduelle : moyenne.
- **Poste compromis au niveau système** : hors modèle (la clé et tout le reste sont perdus) ; révoquer la clé du poste.
