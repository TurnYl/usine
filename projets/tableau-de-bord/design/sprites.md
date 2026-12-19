# Sprites de la scène : spécification pour l'Ingénierie

- **Date** : 2026-12-18 — **Auteur** : directeur-artistique — **Référence** : `design/piste-6.html` (planche validée par Anthony),
  `design/tokens.json`, `design/maquettes.md`
- **Principe** : la scène est un seul `<svg>` inline, dessiné une fois. Les données ne changent que des attributs
  (`data-etat`, `data-pose`, `href` de la pose, classe de l'écran, `transform` de l'agent, texte des bulles et des plaques).
  Aucune image externe, aucun canvas, aucune bibliothèque de sprites.
- Toutes les coordonnées sont en pixels du `viewBox` (0 0 1440 720), sauf mention « (u, v) » : unités de dalle.

## 1. Grille isométrique

| Élément | Valeur |
| --- | --- |
| Projection | isométrie 2:1 (pixel art), `shape-rendering: crispEdges`, `image-rendering: pixelated` |
| Dalle (tuile de sol) | losange de **32 × 16 px** ; 1 unité u ou v = une dalle |
| Pixel des personnages | **2 px** (un « pixel » dessiné = carré de 2 × 2) |
| Origine du hall | coin du fond, O = (632, 170), (u, v) = (0, 0) |
| Matrice du sol | `matrix(16 8 -16 8 632 170)` : u va vers le bas à droite, v vers le bas à gauche |
| Écran depuis (u, v) | **x = 632 + 16 (u − v) ; y = 170 + 8 (u + v)** |
| (u, v) depuis l'écran | u = ((x − 632) / 16 + (y − 170) / 8) / 2 ; v = ((y − 170) / 8 − (x − 632) / 16) / 2 |
| Mur le long de u | `matrix(16 8 0 1 x0 y0)` : x en dalles, y en pixels vers le haut (négatif) |
| Mur le long de v | `matrix(-16 8 0 1 x0 y0)` |
| Hall | u 0 à 40, v 0 à 22 (béton `#m-beton`) |
| Hauteurs | murs du fond 56 px ; cloisons 18 px ; façades basses (coupe) 14 px ; plancher de la tour + 96 px (origine (632, 74)) ; tapis du convoyeur + 6 px (origine (632, 164)) |
| Largeur affichée | 100 % de la page, **jamais sous 1280 px** (`min-width`), défilement horizontal en dessous |

Les motifs de sol (`#m-*`) sont exprimés en unités de dalle et s'appliquent à l'intérieur de la matrice du sol. Les briques
(`#m-brique`, `#m-brique-ombre`) sont en unités de mur : x en dalles, y en pixels (rangs de 8 px).

## 2. Pièces (ordre du circuit)

| Lieu | id de groupe | Sol (id, motif) | Emprise (u ; v) | Plaque : ancre (coin haut gauche), largeur |
| --- | --- | --- | --- | --- |
| Direction (tour) | `#piece-direction` | plancher de tour, + 96 px | u 0 à 6 ; v 0 à 6 | `#plaque-direction` (744, 100), 270 |
| 1 Produit | `#piece-produit` | `#sol-produit`, `#m-parquet` | u 6 à 16 ; v 0 à 9 | `#plaque-produit` (770, 150), 120 |
| 2 Design | `#piece-design` | `#sol-design`, `#m-millimetre` | u 16 à 28 ; v 0 à 9 | `#plaque-design` (980, 222), 120 |
| 3 Ingénierie | `#piece-ingenierie` | `#sol-ingenierie`, `#m-tole` | u 28 à 40 ; v 0 à 9 | `#plaque-ingenierie` (1170, 340), 136 |
| 4 Sécurité | `#piece-securite` | `#sol-securite`, `#m-carrelage` | u 27 à 40 ; v 13 à 22 | `#plaque-securite` (1056, 612), 290 |
| 5 Qualité | `#piece-qualite` | `#sol-qualite`, `#m-resine` | u 17 à 27 ; v 13 à 22 | `#plaque-qualite` (660, 572), 130 |
| 6 Mise en ligne | `#piece-mise-en-ligne` | `#sol-mise-en-ligne`, `#m-quai` | u 8 à 17 ; v 13 à 22 (quai ouvert u 13 à 16) | `#plaque-mise-en-ligne` (470, 540), 176 |
| Cantine | `#piece-cantine` | `#sol-cantine`, `#m-ciment` | u 0 à 8 ; v 13 à 22 | `#plaque-cantine` (260, 196), 120 |
| Bureau d'Anthony (cour) | `#bureau-anthony` | dalles de cour | u −0,2 à 3,2 ; v 24,8 à 28,2 | `#plaque-anthony` (50, 296), 176 |
| Allée et convoyeur | `#convoyeur` | `#m-tapis` | u 6 à 39 ; voie du fond v 9,6 à 10,6, voie de devant v 11,6 à 12,6 | (pas de plaque) |

Plaque : rectangle papier de 38 px de haut, contour fonte 2 px, ombre dure décalée de 3 px. Titre Pixelify 15 px gras
à (8, 17) ; résumé Overpass 13 px demi-gras ardoise à (8, 32), id `#resume-<lieu>`. La largeur est fixe : le texte le plus
long prévu doit tenir avec 8 px de marge (sinon élargir la plaque dans ce tableau, jamais réduire la police).

## 3. Postes et personnages

### 3.1 Règles de placement
- **Poste** `#poste-<agent>` : `<use href="#poste">` (bureau isométrique 32 × 28 px, écran au dos) placé par `translate(px py)`,
  avec son écran `#ecran-<agent>` (polygone −2,−16 / 6,−12 / 6,−24 / −2,−28 ; classes `allume`, `bloque`, sinon éteint).
- **Agent à son poste** : A = poste + (−14, +10), soit environ (Δu + 0,19 ; Δv + 1,06), de dos face à l'écran.
- **Pointe de bulle** : A + (0, −34) assis, A + (0, −38) debout.
- **Panneau « Bloqué »** `#panneau-<agent>` : ancre au pied du piquet ; plaque de 60 × 20 px entre (−30, −46) et (30, −26),
  contour rouge 3 px, mot « Bloqué » rouge 13 px gras centré à y −31.
- **Écran** : boîte (px − 4, py − 31) à (px + 8, py − 9). Aucune bulle ni étiquette ne doit le couvrir.

### 3.2 Table des 11 postes

| Agent | Pôle | Poste (px, py) ; (u, v) | Agent A | Panneau (ancre) | Bulle : rectangle (x, y, l) | Queue (base, pointe) |
| --- | --- | --- | --- | --- | --- | --- |
| directeur-general | Direction | (656, 110) ; tour (3 ; 1,5) | (642, 120) | (700, 146), accroché à la vitre | (636, 40, 280) | base x 644 à 652, pointe (642, 86) |
| responsable-amelioration-continue | Direction | (600, 122) ; tour (2 ; 4) | (586, 132) | (560, 160) | (320, 50, 276) | base x 574 à 584, pointe (586, 98) |
| chef-produit | Produit | (728, 282) ; (10 ; 4) | (714, 292) | (764, 300) | (696, 212, 240) | base x 704 à 714, pointe (714, 258) |
| directeur-artistique | Design | (872, 354) ; (19 ; 4) | (858, 364) | (816, 376), à gauche | (846, 280, 240) | base x 850 à 860, pointe (858, 330) |
| gardien-originalite | Design | (952, 394) ; (24 ; 4) | (938, 404) | (988, 412) | (926, 326, 240) | base x 930 à 940, pointe (938, 370) |
| directeur-technique | Ingénierie | (1096, 466) ; (33 ; 4) | (1082, 476) | (1132, 484) | (1072, 398, 240) | base x 1076 à 1086, pointe (1082, 442) |
| responsable-securite | Sécurité | (856, 538) ; (30 ; 16) | (842, 548) | (800, 550), à gauche | (830, 458, 242) | base x 834 à 844, pointe (842, 514) |
| auditeur-code | Sécurité | (912, 566) ; (33,5 ; 16) | (898, 576) | (856, 590), à gauche | (858, 498, 240) ; secours (760, 620, 240) | base x 890 à 900, pointe (898, 542) ; secours : queue vers le haut, pointe (898, 580) |
| responsable-conformite | Sécurité | (968, 594) ; (37 ; 16) | (954, 604) | (1004, 612) | (942, 506, 294) | base x 946 à 956, pointe (954, 570) assise, (954, 566) debout |
| responsable-qualite | Qualité | (712, 466) ; (21 ; 16) | (698, 476) | (748, 484) | (476, 403, 236) ; secours (580, 486, 236) | base x 688 à 698, pointe (698, 444) ; secours : queue vers le haut |
| responsable-ops | Mise en ligne | (568, 394) ; (12 ; 16) | (554, 404) | (500, 386), à gauche | (450, 322, 250) | base x 548 à 558, pointe (554, 370) |

Le rectangle de bulle donné est celui de la bulle de 2 lignes (36 px de haut). La bulle de blocage (3 lignes, 52 px) garde le
même bas et monte de 16 px. Les panneaux « à gauche » évitent un écran ou un personnage voisin.

Équipement décoratif fixe, sans état : baie de serveurs de l'Ingénierie à (1224, 490), table de la cantine à (408, 346),
comptoir de la cantine u 0,3 à 1,3 ; v 14 à 20 (+ 16 px), machine à café (392, 270), échelle de la tour x 662 à 674, y 154 à 252.

### 3.3 Lieux partagés (emplacements fixes)

| Lieu | Emplacement | A (x, y) | (u, v) | Pose |
| --- | --- | --- | --- | --- |
| Cantine | C1, derrière la table | (408, 328) | (2,9 ; 16,9) | `#pose-cantine` |
| Cantine | C2, à gauche de la table | (380, 356) | (3,75 ; 19,5) | `#pose-cantine` |
| Cantine | C3, à droite de la table | (436, 356) | (5,5 ; 17,75) | `#pose-cantine` |
| Cantine | C4, au comptoir | (352, 330) | (1,25 ; 18,75) | `#pose-cantine` |
| File des validations | F1, au guichet | (272, 414) | (4 ; 26,5) | `#pose-attente` |
| File des validations | F2 | (304, 430) | (6 ; 26,5) | `#pose-attente` |
| File des validations | F3 | (336, 446) | (8 ; 26,5) | `#pose-attente` |

- La cantine se remplit dans l'ordre C1, C3, C2, C4. Au-delà de 4, les suivants ne sont pas dessinés et la plaque écrit
  « 4 au repos et 2 autres » ; la pointeuse les liste tous.
- La file se range par ancienneté de la demande (la plus ancienne en F1). Au-delà de 3, même règle sur `#plaque-anthony`
  (« 5 demandes en attente, 3 dans la file »). **Seuls F1 et F2 ont une bulle** : F3 tient son dossier, sans bulle.
- Bulles de la file (queue vers le haut, vers les pieds) : F1 (20, 446, 260), pointe (270, 420) ; F2 (292, 494, 274),
  pointe (304, 436).
- `#voyant-anthony` : classe `allume` dès qu'une demande attend (fixe, **jamais clignotant**).

### 3.4 Positions des 11 agents selon l'état

| État | Lieu | Pose (`href` de `.pose`) | `data-pose` | Écran | Bulle | Panneau |
| --- | --- | --- | --- | --- | --- | --- |
| Au travail | A de son poste (§ 3.2) | `#pose-dos` | `dos` | `allume` | oui, emplacement du poste | non |
| Au repos | première place libre de la cantine | `#pose-cantine` | `cantine` | éteint | non | non |
| Attend votre accord | place de la file selon l'ancienneté | `#pose-attente` | `debout` | éteint | F1 et F2 seulement | non |
| Bloqué | A de son poste, debout | `#pose-bloque` | `debout` | `bloque` | oui, 3 lignes, contour rouge (`.bulle-bloque`) | oui |
| En marche (transitoire) | `#calque-trajets` | `#pose-marche` | `debout` | inchangé jusqu'à l'arrivée | fermée pendant le trajet | non |

Couleurs et accessoires (propriétés CSS sur le `<g class="agent">`, accessoires dans `.tete`) :

| Agent | `--veste` | `--peau` | `--cheveux` | `--pantalon` | Accessoires |
| --- | --- | --- | --- | --- | --- |
| directeur-general | `#3C4447` | `#F0C8A0` | `#C9CCC8` | `#2A2F3A` | `#visage-dg` (lunettes rondes, nœud papillon) |
| responsable-amelioration-continue | `#3C4447` | `#A86B42` | `#1E2424` | `#2A2F3A` | `#acc-amelio` |
| chef-produit | `#2F6B4F` | `#E8B48A` | `#5A3A22` | `#2A2F3A` | `#acc-produit` |
| directeur-artistique | `#1F6F84` | `#6E4429` | `#1E2424` | `#2A2F3A` | `#acc-da` |
| gardien-originalite | `#1F6F84` | `#D9A273` | `#D9A273` | `#2A2F3A` | `#acc-gardien`, `#visage-gardien` |
| directeur-technique | `#2B4C8C` | `#F0C8A0` | `#8A5A2E` | `#2A2F3A` | `#acc-technique` |
| responsable-securite | `#6B6A2E` | `#8A5A3A` | `#1E2424` | `#2A2F3A` | `#acc-securite` |
| auditeur-code | `#6B6A2E` | `#E8B48A` | `#B5733A` | `#2A2F3A` | `#acc-auditeur` |
| responsable-conformite | `#6B6A2E` | `#A86B42` | `#3A2A1E` | `#2A2F3A` | `#acc-conformite`, `#visage-conformite` |
| responsable-qualite | `#ECECE4` | `#6E4429` | `#1E2424` | `#6E7277` | `#acc-qualite` |
| responsable-ops | `#E2701D` | `#D9A273` | `#5A3A22` | `#2A2F3A` | `#acc-ops` |

Gabarit : 20 × 30 px assis (boîte −10..10 ; −30..0), 20 × 34 px debout, accessoires jusqu'à −38. Les accessoires sont
dessinés dans le repère de la tête assise ; debout, `.tete` monte de 4 px (`[data-pose="debout"] .tete`). De dos,
`.visage` est masqué. Zone cliquable : `.anneau` (−15, −44) à (15, 6), soit 30 × 50 px, au-dessus de la cible minimale
de 24 px. Un nouvel agent reprend le même corps : seules ses couleurs de pôle et un accessoire nouveau sont à dessiner.

## 4. Bulles

- **Forme** : rectangle à coins entaillés de 2 px (polygone à 8 points), papier, contour fonte 2 px ; queue en escalier
  (triangle à base de 10 px) dont la jonction est masquée par un rectangle papier de 7 × 3 px. Bulle de blocage :
  contour rouge 3 px, « Bloqué : » en rouge au début de la première ligne d'action.
- **Texte** : nom (Overpass 13 px gras, ardoise) à y + 14 ; action (13 px demi-gras, fonte) à y + 30 ; seconde ligne de
  blocage à y + 46. Marge gauche 8 px. **30 caractères au plus par ligne d'action** : au-delà, couper au dernier mot et
  finir par « … ». Le texte complet reste dans la pointeuse et la fiche.
- **Emplacements** : fixes, un par poste (§ 3.2) et deux pour la file (§ 3.3). Pas de bulle à la cantine.
- **Conflits connus** entre emplacements (vérifiés à la main sur la grille) :

  | Couple | Quand | Règle |
  | --- | --- | --- |
  | auditeur-code et responsable-conformite | les deux parlent | l'auditeur prend son emplacement de secours (760, 620) |
  | auditeur-code bloqué et responsable-securite | bulle de 3 lignes de l'auditeur | secours de l'auditeur |
  | gardien-originalite bloqué et directeur-artistique | bulle de 3 lignes du gardien | priorité, voir ci-dessous |
  | responsable-qualite bloqué et responsable-ops à son poste | la bulle de 3 lignes couvrirait responsable-ops | secours de la qualité (580, 486) |
  | étiquette de la caisse aux étapes 3 et 4 | les bulles de la Sécurité occupent l'allée | l'étiquette passe sous les bulles (ordre des calques) |

- **Priorité quand deux bulles se gênent** : bloqué, puis attend votre accord, puis au travail ; à égalité, le changement le
  plus récent. La bulle perdante essaie son secours ; sinon elle **se replie** : un carré papier de 14 × 12 px (coins
  entaillés, trois pixels fonte en ligne) à la pointe + (6, −16), classe `.bulle.repliee`, sans texte. L'information reste
  dans le nom accessible de l'agent, la pointeuse et la fiche.
- **Test obligatoire** (Playwright) : pour chaque scénario du jeu d'essai (planche du 18 décembre, tous au travail, tous
  bloqués, file pleine, cantine pleine, chaque étape de la caisse), `getBBox()` de toutes les bulles visibles, plaques, écrans,
  panneaux et agents : **aucune intersection** entre bulle et bulle, bulle et plaque, bulle et écran, bulle et agent autre
  que le sien. Le test échoue sinon.

## 5. La caisse du projet

`#caisse-<projet>` (`data-projet`, `data-etape`) : caisse isométrique 24 × 26 px, étiquette papier de 210 × 22 px à
(+24, −9), ombre dure 3 px, texte « <projet>, en <étape> » 13 px gras. Position par `transform: translate()` :

| Étape | Voie | (u, v) | Ancre (x, y) | Étiquette |
| --- | --- | --- | --- | --- |
| 1 Produit | fond | (8 ; 10,1) | (598, 315) | au-dessus, (490, 260) : à droite elle toucherait la bulle de responsable-ops |
| 2 Design | fond | (21,6 ; 9,75) | (822, 421) | à droite (planche) |
| 3 Ingénierie | fond | (34 ; 10,1) | (1014, 523) | décalée à (1100, 476) avec un fil fonte de 2 px vers la caisse |
| 4 Sécurité | devant | (33,5 ; 12,1) | (974, 535) | à droite ; sous les bulles de la Sécurité si elles parlent |
| 5 Qualité | devant | (22 ; 12,1) | (790, 443) | à droite |
| 6 Mise en ligne | devant | (14,5 ; 12,1) | (670, 383) | à droite |

La caisse va d'une étape à la suivante le long de sa voie, en `steps()` comme un agent (100 ms par dalle) ; elle tourne
au bout du convoyeur (u 39) pour passer de la voie du fond à celle de devant. Après la mise en ligne, elle sort par le quai
et disparaît. Plusieurs projets à la même étape : caisses décalées de 1,5 dalle en u, étiquettes empilées de 26 px.
L'étape est toujours écrite aussi dans le bandeau, et la fiche projet s'ouvre au clic sur la caisse (`role="button"`).

## 6. Trajets

Réseau de points de passage (les agents marchent sur les couloirs, jamais à travers le convoyeur ni les cloisons) :

| Point | (u, v) | (x, y) |
| --- | --- | --- |
| Couloir de devant | v = 12,8 | |
| Couloir du fond | v = 9,3 | |
| Passage sous la tour (seul croisement du convoyeur) | (4,5 ; 12,8) et (4,5 ; 9,3) | (499, 308) et (555, 280) |
| Porte de la cantine | (4 ; 12,8) | (491, 304) |
| Porte de Mise en ligne | (12 ; 12,8) | (619, 368) |
| Porte de Qualité | (22 ; 12,8) | (779, 448) |
| Porte de Sécurité | (33 ; 12,8) | (955, 536) |
| Porte de Produit | (11 ; 9,3) | (659, 332) |
| Porte de Design | (22 ; 9,3) | (835, 420) |
| Porte d'Ingénierie | (34 ; 9,3) | (1027, 516) |
| Pied de l'échelle de la tour | | (668, 252), puis montée verticale jusqu'à (668, 154) |
| Quai (sortie vers la cour) | (14,5 ; 21,5) puis (14,5 ; 23,5) | (520, 458) puis (488, 474) |
| Chemin jaune | (3,7 ; 23,5) puis (3,7 ; 26,5) | (315, 388) puis (267, 412), puis F1, F2, F3 le long de u |

- Un trajet = la suite de points du plus court chemin sur ce réseau, plus un dernier tronçon libre dans la pièce. Chaque
  tronçon dure 100 ms par dalle (300 ms au moins, 1 500 ms au plus) en `steps(n)`, n = longueur en dalles. Trajet plafonné
  à 4 s : au-delà, les durées sont comprimées.
- Pendant le trajet : l'agent passe dans `#calque-trajets` (au-dessus des pièces, sous les plaques et les bulles), pose
  `#pose-marche`, classe `.en-marche` (demi-pas). À l'arrivée : nouvelle pose, écran, puis ouverture de la bulle.
- Un nouvel état pendant un trajet : l'agent finit son tronçon puis repart vers le nouveau lieu.
- **Pas de trajet** au premier affichage, au retour d'un onglet masqué (`document.hidden`), ni à la reprise après une coupure
  du direct : tout le monde apparaît directement à sa place (11 personnes qui marchent en même temps ne disent rien).

## 7. Animations

| Nom | Cible | Effet | Durée, courbe | Déclencheur | Mouvement réduit |
| --- | --- | --- | --- | --- | --- |
| Trajet | `.agent` (`transform`) | marche case par case | 100 ms par dalle, `steps(n)` | changement de lieu | placement direct |
| Demi-pas | `.agent.en-marche .anim` | monte de 2 px une image sur deux | 300 ms, `steps(1)`, en boucle pendant le trajet | trajet | aucun |
| Frappe | `.agent[data-etat="travail"] .anim` | hochement de 2 px | 1 600 ms, `steps(1)`, en boucle, départs décalés | état au travail | aucun |
| Écran | `.ecran` | éteint, puis allumé ou rouge | 200 ms, `steps(2)` | arrivée au poste | changement direct |
| Bulle | `.bulle.ouvre` | grandit depuis la pointe de la queue (`scale(.2)` à 1) | 300 ms, `steps(3)` | nouvelle bulle ou texte changé | apparition directe |
| Chargement | cartons de la pointeuse | un carton noirci par agent reçu | aucun (changement direct) | arrivée des données | identique |
| Coupure du direct | `#scene` | passe en gris (`grayscale(1)`), figée | immédiat | perte du flux | identique |

- **Interdits** : clignotement (le voyant reste fixe), fondu, rebond, squelette pulsant, spinner, parallaxe.
- **Mouvement réduit** : `prefers-reduced-motion: reduce` **ou** bouton « Arrêter les animations » (classe `sans-anim` sur
  `<body>`, mémorisée dans le navigateur). Le hochement dure plus de 5 s à côté d'autres contenus : ce bouton est obligatoire
  (WCAG 2.2.2), il est dans le pied de page et dans le bandeau de l'application.

## 8. Calques et ids à garder

Ordre de peinture (du fond vers l'avant) ; ne pas changer, il fait l'occlusion de la coupe :
`#decor` (cour, `#sols` avec `#sol-hall`, `#sol-produit`, `#sol-design`, `#sol-ingenierie`, `#sol-cantine`,
`#sol-mise-en-ligne`, `#sol-qualite`, `#sol-securite`, `#chemin-validations`, murs du fond) ; `#cloisons-fond` ;
`#piece-direction` ; `#piece-produit` ; `#piece-design` ; `#piece-ingenierie` ; `#cloison-allee-fond` ; `#convoyeur` ;
`#caisse-<projet>` ; `#cloisons-devant` ; `#piece-cantine` ; `#piece-mise-en-ligne` ; `#piece-qualite` ; `#piece-securite` ;
`#facades` ; `#bureau-anthony` (`#voyant-anthony`, `#file-validations`) ; `#calque-trajets` ; platanes de devant ; `#plaques` ;
`#bulles`.

Un agent appartient au groupe de son lieu (pièce, cantine, file) : c'est ce qui le place devant ou derrière les cloisons.
Changer de lieu = déplacer le `<g>` dans le bon groupe à l'arrivée.

| Famille | ids | Rôle |
| --- | --- | --- |
| Formes réutilisées (`<defs>`) | `#poste`, `#table`, `#platane`, `#pose-dos`, `#pose-cantine`, `#corps-debout`, `#pose-attente`, `#pose-bloque`, `#pose-marche` | dessinées une fois, appelées par `<use>` |
| Accessoires | `#acc-amelio`, `#acc-produit`, `#acc-da`, `#acc-gardien`, `#acc-technique`, `#acc-securite`, `#acc-auditeur`, `#acc-conformite`, `#acc-qualite`, `#acc-ops`, `#visage-dg`, `#visage-gardien`, `#visage-conformite` | reconnaître chaque agent |
| Matières | `#m-dalles`, `#m-beton`, `#m-parquet`, `#m-millimetre`, `#m-tole`, `#m-carrelage`, `#m-resine`, `#m-quai`, `#m-ciment`, `#m-hachures`, `#m-tapis`, `#m-brique`, `#m-brique-ombre` | sols et murs |
| Par agent | `#agent-<id>`, `#poste-<id>`, `#ecran-<id>`, `#bulle-<id>`, `#panneau-<id>` | `<id>` = nom de l'agent tel que dans `.claude/agents/` |
| Par lieu | `#plaque-<lieu>`, `#resume-<lieu>` | lieux : direction, produit, design, ingenierie, securite, qualite, mise-en-ligne, cantine, anthony |
| Par projet | `#caisse-<projet>` | identifiant court du projet, jamais un nom de client |

Attributs et classes de l'agent : `class="agent"`, `data-agent`, `data-pole`, `data-etat` (`travail`, `repos`, `attente`,
`bloque`), `data-pose` (`dos`, `cantine`, `debout`), `.anim`, `.pose`, `.tete`, `.visage`, `.anneau`, `.anneau-fond`,
`.en-marche`, `.repere` (agent montré depuis la pointeuse). Bulles : `.bulle`, `.bulle-bloque`, `.ouvre`, `.repliee`.
Écrans : `.ecran`, `.allume`, `.bloque`.

## 9. Accessibilité propre à la scène
- Le décor est `aria-hidden="true"` ; plaques et bulles aussi (leur texte est dans le nom accessible de l'agent et dans la
  pointeuse).
- La scène est **un seul arrêt de tabulation** (tabindex mobile) : flèches gauche et droite, ou haut et bas, pour passer
  d'un agent à l'autre dans l'ordre de la pointeuse (Direction, puis pôles 1 à 6), Début et Fin, Entrée ou Espace ouvre
  la fiche. L'ordre ne suit donc pas l'ordre de peinture du SVG. L'agent qui reçoit le focus est ramené dans la partie visible
  de la scène si elle défile.
- Nom accessible de l'agent, toujours dans cet ordre : « <nom>, <pôle>. <État> depuis <heure> : <tâche>. Ouvrir la fiche. »
- Anneau de focus : fonte 3 px sur halo papier 6 px (4,92:1 sur la dalle) ; repère depuis la pointeuse : pointillé.
- En couleurs forcées (`forced-colors: active`), les contours fonte passent en `CanvasText` et l'anneau de focus en
  `Highlight` ; l'état reste lisible par le lieu, la pose et le panneau.

## 10. Au-delà de 11 agents
Seconde rangée de postes à v = 7 (rangée du fond) et v = 19 (rangée de devant), avec la même règle A = poste + (−14, +10).
Leurs emplacements de bulles se calculent par la même méthode et passent le test du § 4 avant d'être livrés.

## Ajout du 2026-12-19 : 5 postes (décision 0008 et 0007)
Grille : x = 632 + 16(u − v), y = 170 + 8(u + v). Postes au pas de 3,5 cases, comme les rangées existantes.
| Agent | Pièce | Poste (u, v) | Poste (x, y) | Marque |
| --- | --- | --- | --- | --- |
| designer-ui | Design | 21,5 ; 7 | 864, 398 | 2 |
| dev-front | Ingénierie | 29,5 ; 4 | 1040, 438 | 0 (fin de pièce) |
| dev-back | Ingénierie | 36,5 ; 4 | 1152, 494 | 0 (fin de pièce) |
| pentesteur-applicatif | Sécurité, rangée de devant | 32 ; 19,5 | 832, 582 | 2 |
| pentesteur-systeme | Sécurité, rangée de devant | 35,5 ; 19,5 | 888, 610 | 3 |
Bulles et secours dans `apps/tableau-de-bord/src/scene/donnees.ts` ; « tous au travail » : aucune bulle repliée.
« Tous bloqués » : 4 bulles repliées (1 avant), cas extrême accepté par la règle de repli (§ 4).
Accessoires : acc-designer (béret et crayon), acc-front (casque audio), acc-back (bonnet),
acc-pentest-app (bandeau rouge), acc-pentest-sys (bonnet et badge). À repasser au gardien-originalite.
