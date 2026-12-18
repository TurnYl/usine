# Maquettes : tableau de bord des agents (piste 6, « L'usine en coupe »)

- **Date** : 2026-12-18 — **Auteur** : directeur-artistique — **Statut** : à construire par l'Ingénierie
- **Entrées** : `brief.md`, `design/da.md` (Version 3), `design/piste-6.html` (planche validée par Anthony :
  « Parfait ! J'adore ! »), `design/tokens.json`, `design/sprites.md`
- **Règle de lecture** : la planche fait foi pour l'aspect ; ce document fait foi pour le contenu, les comportements, les états
  et l'accessibilité. Toutes les valeurs viennent des tokens sémantiques. Données d'exemple fictives (18 déc. 2026, 15 h 42).

## 0. Règles communes à tous les écrans

### Structure
- Page sur la cour (`color.fond.page`), panneaux papier à bord crénelé (`shadow.panneau`), aucune barre latérale, aucune carte KPI.
- Repères : `header` (bandeau), `main`, `footer`. Titres dans l'ordre : `h1` unique (« L'usine »), `h2` par panneau, `h3` dedans.
- Liens d'évitement, premiers éléments focusables : « Aller aux demandes qui attendent votre accord », « Aller à la pointeuse ».
- Titre de l'onglet : « L'usine : 2 demandes attendent votre accord » quand il y en a, sinon « L'usine ». Il change avec les
  données (c'est le signal quand l'onglet est en arrière-plan) ; aucun son, aucun clignotement.
- Sous 900 px : panneaux empilés dans l'ordre Bureau d'Anthony, Pointeuse, Fil, Projets ; la scène défile horizontalement.

### Annonces pour les lecteurs d'écran
- Une seule région `aria-live="polite"` (`#annonce`) pour toute la page. Elle annonce : un agent qui devient bloqué ou attend
  votre accord, une demande qui arrive ou qui part, la perte et le retour du direct.
- Les passages au travail et au repos ne sont **pas** annoncés un par un (trop bavard) ; ils sont dans le fil.
- Regroupement : au plus une annonce toutes les 5 s ; plusieurs changements deviennent « 3 changements : responsable-conformite
  bloqué, 2 demandes reçues. »

### Heures, nombres, mots
- Heure : « 15 h 42 » (espace insécable fine autour du « h »). Date : « jeudi 18 décembre 2026 ». Durée : « 4 min », « 1 h 05 »,
  « 2 j 3 h ». Nombres : « 68 900 » (espace insécable fine), chiffres tabulaires partout.
- Les 4 états, toujours avec ces mots exacts : **Au travail**, **Au repos**, **Attend votre accord**, **Bloqué**.
- Vouvoiement d'Anthony (« votre accord »). Les agents parlent à la première personne dans les bulles, nulle part ailleurs.
- Interdits de rédaction : emoji, flèches « → », séparateurs « · », capitales espacées, points d'exclamation, jargon technique
  dans les erreurs (« SSE », « 500 », « token JWT »).

### Clavier
- Tout est atteignable à la tabulation, dans l'ordre visuel. Focus visible partout : anneau fonte 3 px + halo papier.
- Aucun raccourci à une seule touche (WCAG 2.1.4). Échap ferme le dialogue ouvert et rend le focus à son déclencheur.

### Mouvement
- `prefers-reduced-motion` respecté ; bouton « Arrêter les animations » dans le bandeau (bouton à bascule, `aria-pressed`,
  mémorisé dans le navigateur), parce que le hochement des agents au travail dure plus de 5 s (WCAG 2.2.2).

---

## 1. Connexion (avec double authentification)

**Rôle** : laisser entrer Anthony, lui seul. Aucune donnée de l'usine n'est affichée ni chargée avant la fin des deux étapes (US1).
La politique (durée de blocage, nombre d'essais, durée de session) appartient au pôle Sécurité : les valeurs ci-dessous sont des
exemples à remplacer par les siennes.

### Contenu
- Fond : la cour seule (dalles), sans la scène. Au centre, un panneau papier de 440 px de large au plus, titre Pixelify 26 px.
- Au-dessus du panneau, la guérite du bureau d'Anthony en pixel art, volet baissé, voyant éteint (`aria-hidden`) : on reconnaît
  l'usine sans rien en montrer.
- **Étape 1 : « Pointer à l'entrée »**
  - Champ « Adresse e-mail » (`type="email"`, `autocomplete="username"`).
  - Champ « Mot de passe » (`type="password"`, `autocomplete="current-password"`), bouton à bascule « Afficher le mot de
    passe » (`aria-pressed`, reste un bouton texte, pas une icône seule). Le collage n'est jamais bloqué.
  - Bouton principal « Continuer » (`color.action`).
- **Étape 2 : « Second facteur »**
  - Phrase : « Saisissez le code à 6 chiffres affiché par votre application d'authentification. »
  - Un seul champ « Code » (`inputmode="numeric"`, `autocomplete="one-time-code"`, `maxlength="6"`), pas 6 cases séparées
    (plus simple au clavier et aux gestionnaires de mots de passe).
  - Bouton principal « Entrer dans l'usine » ; lien « Utiliser un code de secours » qui remplace le champ par « Code de
    secours » (texte libre) ; lien « Revenir à l'étape précédente ».
- Pied du panneau : « Accès réservé. Chaque connexion est enregistrée. »

### Comportements
- Validation à l'envoi seulement, jamais pendant la frappe.
- Erreur d'identifiants : message neutre qui ne dit pas lequel est faux.
- Le passage à l'étape 2 n'ouvre aucune session : sans second facteur valide, l'accès reste refusé (US1).
- Après le seuil d'échecs fixé par la Sécurité (5 dans le brief) : formulaire désactivé, compte à rebours en texte, mis à jour
  chaque minute (pas chaque seconde).
- Une URL interne ouverte sans session renvoie ici, puis, après connexion, à cette même URL avec ses filtres (US1, US3).
- Session expirée pendant l'usage : retour ici avec le message d'expiration ; les filtres du fil sont gardés dans l'URL.

### États
| État | Rendu |
| --- | --- |
| Vide (premier affichage) | Focus dans « Adresse e-mail ». |
| Envoi en cours | Bouton désactivé, son texte devient « Vérification… » ; aucun spinner. |
| Erreur de champ | Bord de champ rouge 3 px (`border.champ-erreur`), message rouge sous le champ, `aria-invalid="true"`, relié par `aria-describedby`. |
| Erreur d'envoi | Encadré en tête du panneau, titre « La connexion n'a pas abouti », liste des erreurs en liens vers les champs ; le focus va sur ce titre (`tabindex="-1"`). |
| Blocage temporaire | Encadré à liseré rouge, champs et bouton désactivés (bord tireté ardoise). |
| Service indisponible | Encadré : « Le service de connexion ne répond pas. Réessayez dans un instant. » et bouton « Réessayer ». |

### Micro-copie
- « Adresse e-mail ou mot de passe incorrect. Vérifiez votre saisie. »
- « Ce code ne correspond pas. Les codes changent toutes les 30 secondes : saisissez le code affiché maintenant. »
- « Ce code de secours a déjà servi ou n'existe pas. »
- « Trop de tentatives. Réessayez dans 15 min. » (durée fixée par la Sécurité)
- « Votre session a expiré. Reconnectez-vous pour retrouver l'usine. »
- « Saisissez votre adresse e-mail. » ; « Saisissez votre mot de passe. » ; « Le code compte 6 chiffres. »

### Accessibilité
- Étiquettes visibles au-dessus des champs, jamais un texte indicatif à la place. Champs de 44 px de haut.
- Contrastes : saisie fonte sur papier clair 15,48 ; erreur rouge sur papier clair 6,42 ; bord de champ fonte 15,48.
- Le changement d'étape déplace le focus sur le titre de l'étape 2, et l'annonce « Étape 2 sur 2 : second facteur. »
- Pas de CAPTCHA visuel. Pas de limite de temps pour saisir le code au-delà de la validité du code lui-même.

---

## 2. Vue principale : l'usine

**Rôle** : dire en moins de 2 s qui travaille, qui bloque et ce qui attend Anthony (P1).

### Contenu, de haut en bas
1. **Bandeau** (texte papier sur la cour, 4,92:1)
   - `h1` « L'usine » (Pixelify 38 px), date et heure (« Jeudi 18 décembre 2026, 15 h 42 »).
   - **Témoin du direct** : texte « En direct » précédé d'un petit écran vert cerné de papier ; le mot porte l'information.
   - Résumé : « 5 au travail, 3 au repos, 1 bloqué. 2 demandes attendent votre accord. » ; la fin est un lien vers le Bureau.
   - Projets : « Projet en cours : tableau-de-bord, à l'étape Design. » (une phrase par projet, au plus 3, puis « et 2 autres
     projets » avec lien vers le panneau Projets).
   - Bouton « Arrêter les animations ».
2. **Scène** pleine largeur, sans cadre (planche). Légende « Lire la scène » dessous, toujours visible.
3. **Grille 7/12 et 5/12** : Pointeuse | Bureau d'Anthony, puis Fil de la journée | Projets.

### Comportements
- Un événement reçu met à jour en une fois : agent dans la scène (trajet), ligne de la pointeuse, plaque du lieu, résumé du
  bandeau, fil, Bureau si c'est une demande. Délai visé : moins de 2 s après réception (US2).
- Survol ou focus d'un nom dans la pointeuse : l'agent est entouré de pointillés dans la scène (`.repere`), et la scène défile
  pour le montrer si besoin.
- Clic ou Entrée sur un agent, dans la scène ou la pointeuse : fiche agent (§ 3).
- Clic sur une caisse : fiche projet (§ 7).

### Accessibilité
- La scène : `role="group"`, nommée par le titre caché « Le bâtiment, vu en coupe », décrite par la légende. Un seul arrêt de
  tabulation, flèches pour passer d'agent en agent (détail : `sprites.md` § 9).
- **La scène a toujours son équivalent texte : la pointeuse**, qui donne tout ce que la scène montre (état, lieu implicite,
  tâche, heure), plus le bandeau pour la caisse. Un utilisateur qui saute la scène ne perd rien.
- Chaque état est porté par le lieu, la pose, le signal et le mot ; la couleur vient en quatrième (US2, test axe-core et test
  manuel en niveaux de gris).

---

## 3. Fiche agent (au clic) — exigence explicite d'Anthony

**Rôle** : tout savoir d'un agent sans quitter la vue (P1, US3, US7).

### Contenu
Dialogue modal (`<dialog>`, 560 px de large au plus, bord crénelé, voile `color.fond.voile-dialogue`).
- En tête, à gauche : le personnage agrandi 3 fois (pixel de 6 px) dans sa pose actuelle (`aria-hidden`) ; à droite, `h2`
  avec le nom de l'agent (Pixelify 22 px) et, dessous, le pôle.
- Liste de définitions, dans cet ordre :
  | Terme | Exemple |
  | --- | --- |
  | État | Bloqué, depuis 14 h 10 (glyphe d'état puis mot) |
  | Où | À son poste, panneau « Bloqué » levé |
  | Tâche en cours | Titres de PR : décision de la Sécurité attendue |
  | Raison du blocage (si bloqué) | Un titre de PR peut contenir un nom de client ; décision de la Sécurité attendue. |
  | Demande (si attend votre accord) | Point d'étape USI-15, avec lien « Lire le point d'étape USI-15 » |
  | Pôle | Sécurité |
  | Projet | tableau-de-bord (lien vers la fiche projet) |
  | Tokens | Aujourd'hui : 12 300 sur tableau-de-bord. 7 derniers jours : 48 100. |
- `h3` « Dernières actions » : les **10 dernières**, horodatées, la plus récente en premier, au format du fil (heure en gras,
  type, objet). Les appels d'outils restent regroupés (« 5 lectures, 3 écritures »).
- Lien « Voir tout dans le fil » (ferme la fiche et filtre le fil sur l'agent) ; bouton « Fermer la fiche ».
- Si l'agent travaille sur plusieurs projets dans la journée : tokens détaillés par projet en petit tableau (Projet, Tokens).

### Comportements
- Ouverture : focus sur le titre de la fiche. Fermeture par Échap, par le bouton ou par clic sur le voile ; le focus revient au
  déclencheur (agent de la scène ou nom de la pointeuse). Les filtres du fil sont conservés (US3).
- Mise à jour en direct : si l'état change pendant que la fiche est ouverte, les valeurs changent en place, une ligne « Changé à
  15 h 44 » s'affiche sous l'état et la région polie de la fiche l'annonce. La fiche ne se ferme jamais toute seule.
- Le total de tokens est la somme des événements de la période (US7) ; la période est écrite, jamais implicite.

### États
| État | Rendu et texte |
| --- | --- |
| Chargement des actions | Les valeurs connues s'affichent tout de suite ; sous « Dernières actions » : « Lecture du carnet de l'agent… » |
| Aucune action | « Aucune action aujourd'hui. » ; agent au repos : « Au repos depuis 11 h 30. Rien à signaler. » |
| Erreur | « Impossible de lire les dernières actions. » + bouton « Réessayer ». Le reste de la fiche reste affiché. |
| Agent inconnu (ancien lien) | « Cet agent n'est plus déclaré dans l'usine. » + bouton « Fermer la fiche ». |

### Accessibilité
- `aria-labelledby` sur le titre ; ordre de tabulation : lien de la demande ou du projet, « Voir tout dans le fil », « Fermer
  la fiche ». Le focus reste piégé dans le dialogue tant qu'il est ouvert.
- Tokens : nombre suivi du mot « tokens » dans le nom accessible, jamais un nombre nu.

---

## 4. Pointeuse (tableau accessible équivalent à la scène)

**Rôle** : lire l'état de tous les agents en texte, dans l'ordre du circuit (P1, US2).

### Contenu
- `h2` « Pointeuse ». Légende du tableau (`caption`) : « 11 agents, état à 15 h 42. Le nom ouvre la fiche et montre l'agent
  dans la scène. »
- Colonnes : **Agent** (en-tête de ligne, bouton), **État** (glyphe à 4 formes puis mot), **Tâche**, **Projet**, **Depuis**.
- Groupes (`th colspan scope="colgroup"`, Pixelify 15 px) : « Direction, tour de contrôle », « 1 Produit », « 2 Design »,
  « 3 Ingénierie », « 4 Sécurité », « 5 Qualité », « 6 Mise en ligne ».
- Sous l'état d'une ligne qui vient de changer : « changé à 15 h 44 » (13 px, ardoise), pendant 10 min.
- Glyphes : écran plein (au travail), tasse (au repos), dossier à onglet (attend votre accord), panneau à contour épais
  (bloqué). Formes différentes même sans couleur, y compris en couleurs forcées (ce sont des bordures).

### Comportements
- Ordre fixe (circuit), pas de tri : la position d'une ligne ne bouge jamais quand un état change, ce qui évite de perdre sa place.
- Ligne bloquée ou en attente : aucune couleur de fond ; le mot et le glyphe suffisent.
- Le tableau défile horizontalement dans son panneau s'il ne tient pas (zoom 200 %), le nom peut se couper sur les tirets.

### États
| État | Rendu et texte |
| --- | --- |
| Chargement | Le casier de cartons (11 cases) se remplit à mesure que les agents pointent : « Les agents pointent : 4 sur 11. » (`role="progressbar"`, valeurs min, max et courante). Les lignes arrivent dans l'ordre du circuit. |
| Vide (aucun agent déclaré) | « Aucun agent n'a encore pointé. Ils apparaissent ici dès leur premier événement. » |
| Erreur | « Impossible de lire la pointeuse. Dernière lecture réussie : 15 h 39. » + bouton « Réessayer ». Les lignes de 15 h 39 restent affichées, en ardoise, avec la mention « état de 15 h 39 » dans la légende. |

### Accessibilité
- Vrai `<table>` : `caption`, `th scope="col"`, `th scope="row"`, groupes en `scope="colgroup"`. Glyphes `aria-hidden`.
- Pas de `aria-live` sur le tableau (les annonces passent par `#annonce`).
- C'est **l'équivalent texte officiel de la scène** : tout ajout d'information dans la scène doit être ajouté ici d'abord.

---

## 5. Bureau d'Anthony (validations)

**Rôle** : ne rien laisser en suspens (P2, US5).

### Contenu
- `h2` « Bureau d'Anthony », cible du lien d'évitement (`tabindex="-1"`).
- Phrase d'aide : « 2 demandes attendent votre accord. Vous validez par écrit dans le ticket ou la PR ; cet écran ne valide rien. »
- Une fiche par demande, **la plus ancienne en premier** (comme la file de la scène) :
  - Titre `h3` : type et identifiant (« Point d'étape USI-15 », « Mise en ligne : PR n° 5 »). Jamais le titre complet de la PR (brief § 6).
  - Liste : Objet (court, rédigé par l'agent), Projet, Demandé par (agent, heure), Attend depuis.
  - Lien d'action unique, explicite : « Lire le point d'étape USI-15 », « Ouvrir la PR n° 5 ». Ouvre dans le même onglet.
  - Onglet jaune cerné de fonte à gauche de la fiche.
- Aucun bouton « Valider », « Refuser » ou « Relancer » (US5).

### Comportements
- « Attend depuis » se met à jour chaque minute, sans annonce. Au-delà de 2 h, la mention devient « Attend depuis 2 h 10,
  la plus ancienne » en gras ; jamais de rouge (le rouge veut dire bloqué).
- Demande reçue : la fiche s'ajoute en fin de liste, l'agent rejoint la file dans la scène, le voyant s'allume, annonce :
  « Nouvelle demande : mise en ligne, PR n° 6, de responsable-ops. »
- Demande réglée (événement reçu) : la fiche disparaît, annonce : « Point d'étape USI-15 réglé, retiré du bureau. » Si le focus
  était dans cette fiche, il passe au titre du panneau.

### États
| État | Rendu et texte |
| --- | --- |
| Vide | Voyant éteint et file vide dans la scène. Texte : « Rien n'attend votre accord. Les points d'étape et les mises en ligne arriveront ici. » |
| Chargement | « Lecture des demandes… » sous le titre ; pas de fiche fantôme. |
| Erreur | « Impossible de lire les demandes. Vérifiez vos notifications dans Claude en attendant. » + bouton « Réessayer ». |
| Lien externe indisponible | La fiche reste ; à la place du lien : « Lien vers GitHub momentanément indisponible. Identifiant : PR n° 5. » |

### Accessibilité
- Chaque fiche est un `article` nommé par son `h3`. Le lien porte l'identifiant dans son texte (jamais « Ouvrir » seul).
- L'onglet jaune est décoratif : le type est écrit dans le titre.

---

## 6. Fil de la journée (filtres et pause)

**Rôle** : suivre ce qui se passe, et faire la revue du soir (P3, US4).

### Contenu
- `h2` « Fil de la journée », bouton « Mettre le fil en pause » à droite.
- Filtres (`fieldset`, légende « Filtrer le fil ») : listes **Pôle**, **Projet**, **Type** (Tâche démarrée, Outils, Livrable,
  Veto ou renvoi, Blocage, Validation demandée, Leçon ou procédure), **Agent** ; bouton « Effacer les filtres ».
- Liste en `role="log"`, groupée par intertitres relatifs (« Dernier quart d'heure », « Cet après-midi », « Ce matin »,
  « Hier ») ; **heure absolue sur chaque ligne**.
- Ligne : heure en gras, agent, type en gras, objet ; raison en dessous, en ardoise. Marques à gauche : jaune cerné (validation),
  rouge cerné (blocage, veto). Les appels d'outils d'un agent sont regroupés sur une ligne (« 5 lectures, 3 écritures.
  Regroupés depuis 15 h 35. »).
- Compteur sous la liste : « 9 événements affichés. »
- En bas : bouton « Afficher les événements plus anciens » (par 50), jamais de défilement infini.

### Comportements
- Nouvel événement : en tête du groupe « Dernier quart d'heure », sans déplacer la lecture si Anthony a fait défiler le fil
  (la position de lecture est conservée).
- Filtres combinables (ET), appliqués dès le changement, écrits dans l'URL (`?pole=Sécurité&type=veto`) : retour, rechargement
  et reconnexion les conservent (US3, US4). Un intertitre sans ligne visible est masqué.
- **Pause** : bouton à bascule (`aria-pressed`), texte « Reprendre le fil » quand actif. Les événements reçus ne s'insèrent pas ;
  message au-dessus de la liste : « Fil en pause. 3 nouveaux événements attendent. » (mis à jour, annoncé au plus toutes les
  10 s). La reprise insère tout d'un coup, dans l'ordre, et annonce « 3 événements ajoutés. ». La pause ne touche ni la scène
  ni la pointeuse.

### États
| État | Rendu et texte |
| --- | --- |
| Vide (journée sans événement) | « Rien encore aujourd'hui. Le premier événement apparaîtra ici. » |
| Vide (filtres) | « Aucun événement pour ces filtres. » + bouton « Effacer les filtres ». |
| Chargement | « Lecture du fil… » ; plus tard, pour les anciens : bouton désactivé « Lecture des événements plus anciens… ». |
| Erreur | « Impossible de lire le fil. » + « Réessayer ». Les événements déjà affichés restent. |
| Fin de l'historique | « Début de l'historique : les événements de plus de 90 jours sont effacés. » (US8) |

### Accessibilité
- `role="log"` avec `aria-label="Fil de la journée"` ; `aria-live` désactivé (`off`) pendant la pause.
- Chaque `select` a son étiquette visible ; la pause est un vrai `<button>`. Le compteur est dans une région polie.
- Marques de couleur doublées par le mot du type, toujours écrit.

---

## 7. Fiche projet

**Rôle** : voir l'étape et l'historique d'un projet, et sa dépense (P3, US6, US7). S'ouvre depuis la caisse, le bandeau, le
panneau Projets ou la fiche agent.

### Contenu
- Panneau **Projets** dans la vue principale : une ligne par projet actif (nom, étape, depuis quand, tokens du jour), lien qui
  ouvre la fiche. Vide : « Aucun projet en cours. »
- Fiche (même dialogue que la fiche agent) : `h2` nom du projet ; « Étape : 2 Design, depuis 14 h 50 » ; frise du circuit en
  6 cases numérotées (franchie : pleine, en cours : contour épais, à venir : contour tireté), chaque case avec son mot ;
  `h3` « Étapes franchies » : liste datée ; `h3` « Tokens par agent » : tableau (Agent, Aujourd'hui, Sur le projet), total en
  pied de tableau ; `h3` « Demandes liées » : liens vers les demandes en attente.

### États
- Chargement : « Lecture du dossier du projet… ». Erreur : « Impossible de lire ce projet. » + « Réessayer ». Projet livré : « Mis
  en ligne le 22 décembre à 10 h 05. » et la caisse n'est plus dans la scène.

### Accessibilité
- La frise est une liste ordonnée (`ol`), pas un dessin : « 1 Produit, franchie le 18 déc. à 12 h 48 ». Étape en cours :
  `aria-current="step"`.

---

## 8. États de la vue principale

| État | Scène | Bandeau | Panneaux | Texte |
| --- | --- | --- | --- | --- |
| **Chargement initial** | Le bâtiment vide se dessine tout de suite ; les agents entrent à leur place (sans trajet) à mesure qu'ils pointent. | « Lecture de l'usine… » à la place du résumé. | Pointeuse : casier de cartons. Autres : leur état de chargement. | « Les agents pointent : 4 sur 11. » |
| **Vide** (aucun agent n'a encore envoyé d'événement) | Bâtiment vide, postes éteints, cantine vide, voyant éteint. | « Aucun agent n'a encore pointé. » | Pointeuse, fil, bureau : leurs états vides. | « L'usine est prête. Les agents apparaîtront dès leur premier événement. » |
| **Erreur** (l'API ne répond pas au chargement) | Bâtiment vide, plaque centrale papier à liseré rouge. | Témoin : « Hors ligne ». | Erreurs des panneaux. | « Impossible de lire l'état de l'usine. Nouvelle tentative dans 20 s. » + « Réessayer maintenant ». |
| **Direct perdu** (flux temps réel coupé, données déjà affichées) | **Figée et grisée** (`grayscale(1)`), plus aucune animation ; plaque papier au centre : « Image de 15 h 39 ». Les agents restent cliquables. | Témoin : « Direct coupé depuis 15 h 39 », petit écran rouge cerné de papier ; le mot porte l'information. | Pointeuse : légende « état de 15 h 39 ». Fil : intertitre « Coupure du direct à 15 h 39 ». | « Le direct est coupé depuis 15 h 39. Nouvelle tentative dans 20 s. » + « Réessayer maintenant ». |
| **Direct rétabli** | Couleurs revenues ; tout le monde apparaît directement à sa place, sans trajet. | « En direct » | Fil : les événements manqués s'insèrent, groupés sous « Pendant la coupure ». | Annonce : « Direct rétabli à 15 h 47. 6 événements reçus pendant la coupure. » |
| **Session expirée** | Non affichée. | | | Renvoi vers la connexion (§ 1) avec le message d'expiration. |
| **Données partielles** (GitHub ou Linear muet) | Normale. | Normal. | Bureau : liens remplacés par l'identifiant seul. | « Lien vers GitHub momentanément indisponible. » |

- Nouvelles tentatives du direct : après 5, 10, 20, 40 puis toutes les 60 s ; le compte à rebours s'écrit en texte et se met à jour
  toutes les 5 s, sans annonce. « Réessayer maintenant » relance tout de suite.
- Pas de spinner, pas de squelette pulsant : le chargement est raconté (les agents pointent).

---

## 9. Contrôle d'originalité des maquettes

Contrôle appliqué par le directeur-artistique avec le skill `controle-originalite` (consigne de la Direction : sans sous-agent).
Détail dans `design/originalite.md`, section « Version 3, maquettes ». Points de vigilance tenus dans ce document :
- la connexion ne retombe pas dans le gabarit « carte centrée sur fond flou avec logo » : c'est la guérite fermée sur la cour,
  dans le même langage pixel ;
- la fiche agent n'est pas un tiroir latéral de SaaS : c'est un dialogue crénelé avec le personnage agrandi ;
- aucun indicateur chiffré en carte, aucun graphique : les tokens sont des nombres dans des phrases et des tableaux ;
- les états vides et de chargement racontent l'usine (pointage, bâtiment vide, image figée) au lieu d'illustrations génériques.
