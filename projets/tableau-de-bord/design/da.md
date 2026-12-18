# Directions artistiques : tableau de bord des agents

- **Date** : 2026-12-18 — **Auteur** : directeur-artistique — **Entrées** : `cadrage.md`, `brief.md`, `benchmark.md`
- **Skills appliqués** : `da-anti-template`, `frontend-design` (deux passes : plan, revue contre le brief, puis code), `controle-originalite`
- **Planches** : `design/piste-1.html`, `design/piste-2.html`, `design/piste-3.html` (données fictives du 18 déc. 2026, 15 h 42)
- **Contrôle** : `design/originalite.md` (la piste 2 a été renvoyée au stade du plan, puis retravaillée)
- **Statut** : pistes 1 à 3 **non retenues** par Anthony le 18 décembre. Voir « Version 2 : pistes cartoon » en fin de document
  (pistes 4 et 5, planches `design/piste-4.html` et `design/piste-5.html`). Pistes 4 et 5 **non retenues** non plus :
  Anthony a envoyé une référence (« Plus dans ce style »). Voir « Version 3 : bureau isométrique » (piste 6, `design/piste-6.html`).
  **Piste 6 retenue par Anthony le 18 décembre** (« Parfait ! J'adore ! »). Suite : `design/tokens.json`, `design/maquettes.md`,
  `design/sprites.md`.

## ADN
- **À évoquer** : atelier, sérénité, précision.
- **À ne jamais évoquer** : cockpit SaaS, néon, ludique.
- **Travail principal de l'écran** : dire en moins de 2 s qui travaille, qui bloque et ce qui attend Anthony.

## Règles communes aux 3 pistes
- **État d'un agent** : toujours trois porteurs à la fois, mot écrit + forme + position. La couleur n'est qu'un quatrième porteur.
- **Fil** : format constant « heure absolue, agent, type, objet, raison ». Les appels d'outils sont regroupés
  en une ligne (« 6 lectures, 2 recherches ») pour éviter l'inondation (salle de contrôle). L'heure relative
  sert d'intertitre de groupe (« Dernier quart d'heure »), l'heure absolue est sur chaque ligne.
- **Validations** : projet, date de la demande, durée d'attente, identifiant et lien (PR n° 4, USI-14), jamais le
  titre complet d'une PR (brief §6). Aucun bouton « Valider » : la phrase d'aide renvoie vers la PR ou l'écrit.
- **Absents volontaires** : barre latérale à icônes, cartes KPI, courbes, Cmd+K, pastilles, spinner,
  squelettes pulsants, avatars, emoji, flèches « → », capitales espacées, police à chasse fixe, séparateurs « · ».
- **Chiffres** : `font-variant-numeric: tabular-nums` au lieu d'une police de code.
- **Qualité plancher** : focus visible 3 px, lien d'évitement, repères ARIA (`header`, `main`, `aside`, `role="log"`),
  détail fermable par Échap avec retour du focus, `prefers-reduced-motion` coupe tout déplacement, mise en page
  qui se replie sous 900 px. États vides, chargement et erreur dessinés sur chaque planche.

Calcul des contrastes : luminance relative WCAG 2.x (linéarisation sRGB, 0,2126 R + 0,7152 G + 0,0722 B),
ratio (L1 + 0,05) / (L2 + 0,05). Seuils : texte 4,5:1, grand texte et éléments graphiques 3:1.

---

## Piste 1 : Fichier à fiches visibles (non retenue)

**Source non numérique** : le meuble de fiches à bandes visibles (type Kardex, bureaux d'atelier des années
1930 à 1970). Les fiches sont empilées en tiroirs, seule leur bande basse dépasse ; un cavalier métallique
glisse le long d'une réglette graduée pour signaler l'état d'un dossier.

**Idée** : un tiroir par niveau (Direction puis 6 pôles), une bande par agent. L'état se lit en balayant
la colonne des cavaliers : tout ce qui n'est pas à gauche demande un regard.

### Palette
| Nom | Hex | Rôle | Contrastes vérifiés |
| --- | --- | --- | --- |
| Zinc | `#D5DDDD` | fond du meuble, façades de tiroirs | L = 0,711 |
| Bristol | `#FAFAFA` | bandes, fiche tirée, registre | L = 0,956 |
| Graphite | `#22262A` | texte, bordures | 14,59 sur bristol ; 11,03 sur zinc |
| Bleu de travail | `#2A4A77` | cavalier « au travail », liens, focus | 8,58 sur bristol ; 6,49 sur zinc ; blanc dessus 8,96 |
| Rouge cavalier | `#B0261A` | cavalier « bloqué », marque des vetos | 6,41 sur bristol ; 4,85 sur zinc ; blanc dessus 6,69 |
| Laiton bruni | `#806600` | cavalier « en attente », onglet « point d'étape » | 5,27 sur bristol (graphique) ; 3,98 sur zinc (graphique seulement) ; blanc dessus 5,50 |
| Gris réglette | `#55606A` | texte secondaire, graduations, cavalier « repos » | 6,16 sur bristol ; 4,66 sur zinc |

### Typographie
- **Archivo** (Omnibus-Type, Google Fonts), une seule famille, utilisée par sa graisse **et sa chasse** :
  noms d'agents et porte-étiquettes en chasse 75 % graisse 700 (l'étiquette tapée serrée), texte courant en
  chasse 100 % graisse 400. Grotesque d'imprimé administratif, à l'opposé de la géométrique fine du secteur.
- Échelle (Bringhurst) : 14 / 16 / 18 / 21 / 36 px. Interlignage 1,5 pour le texte, 1,1 pour le titre.

### Grille
- 12 colonnes desktop : meuble sur 8, colonne droite (À signer, Registre) sur 4.
- Bande d'agent en 3 zones fixes : nom (13 rem) | tâche et état (souple) | réglette (16 rem). Les réglettes
  s'alignent d'un tiroir à l'autre : c'est elles qui font la lecture en 2 s.
- **Rupture assumée** : la fiche tirée chevauche la limite entre meuble et colonne droite (marge négative de
  5 rem), avec une ombre dure décalée de 6 px : elle sort littéralement du tiroir.

### Composants signature
- **Porte-étiquette** de tiroir : cadre graphite 2 px, deux rivets, nom du pôle, résumé « 3 agents, 1 bloqué ».
- **Bande d'agent** : bouton pleine largeur, bords nets de fiche, empilement visible (bords de 1 px superposés).
- **Cavalier** : 4 formes. Repos = cadre vide gris. Au travail = plaque pleine bleue. En attente = plaque
  laiton entaillée en V. Bloqué = plaque rouge plus haute qui dépasse de la bande, barre blanche.
- **Fiche à signer** (validations) : fiche bristol avec onglet saillant en haut à gauche portant le type.
- Boutons : rectangles à bord graphite 2 px, sans rayon, état pressé = enfoncé de 1 px.

### Micro-interaction signature
**Le cavalier glisse** le long de la réglette jusqu'à son nouvel état (450 ms, courbe amortie), et la bande
garde 30 s un liseré bleu à gauche avec « changé à 15 h 41 ». Au clic, la bande se soulève de 6 px et la
fiche tirée apparaît. En mouvement réduit : saut direct, liseré conservé.

### Image
Aucune illustration, aucune icône : la matière (bord de fiche, rivet, cavalier) est dessinée en CSS.

---

## Piste 2 : Poste d'aiguillage (version 2, après renvoi ; non retenue)

**Source non numérique** : le tableau de contrôle optique d'un poste d'aiguillage ferroviaire (TCO, postes
à relais des années 1950 à 1980) : panneau émaillé, voies tracées, cantons qui s'allument quand un itinéraire
est tracé, voies de garage, signaux « carré » qui ferment la voie, plaques gravées.

**Idée** : l'usine est une ligne. Le circuit réel d'un projet (Produit, Design, Ingénierie, Sécurité,
Qualité, Mise en ligne) court d'un bord à l'autre de l'écran ; chaque agent est un canton de cette ligne.
La Direction est le poste de commande, au-dessus de la ligne, pas au sommet d'un arbre.

> La version 1 dessinait un arbre (Direction en haut, pôles reliés en dessous) sur un fond vert très sombre :
> renvoyée par le contrôle (arbre de nœuds reliés = « À éviter », fond quasi noir + accent unique = calibration).
> Voir `originalite.md`.

### Palette
| Nom | Hex | Rôle | Contrastes vérifiés |
| --- | --- | --- | --- |
| Émail de panneau | `#1F3A33` | fond (vert de panneau, nettement coloré, pas un anthracite) | L = 0,036 |
| Ivoire de plaque | `#F0F0E0` | texte principal, plaques gravées, feuille du registre | 10,66 sur émail ; émail dessus 10,66 |
| Ambre d'itinéraire | `#F0B040` | canton « au travail » | 6,42 sur émail ; émail dessus 6,42 |
| Rouge de carré | `#FF7766` | signal « bloqué », texte de blocage sur émail | 4,72 sur émail |
| Blanc lunaire | `#DDEEFF` | voie de garage « en attente », focus | 10,37 sur émail |
| Vert de voie libre | `#AABBB0` | canton « au repos », texte secondaire sur émail | 6,10 sur émail |
| Encre de registre | `#4A5A55` | texte secondaire sur ivoire | 6,33 sur ivoire |

Le rouge et l'ambre ne sont jamais posés sur l'ivoire (2,3:1) : dans le registre, le type est écrit et marqué
par une forme en encre émail.

### Typographie
- **Saira Semi Condensed** (Google Fonts) : plaques, noms de cantons, titres. Dessin monoligne qui rappelle
  la gravure au pantographe des plaques de poste.
- **Source Serif 4** (Adobe, libre) : le registre du poste, tenu comme un cahier de circulations. Interlignage
  1,6 (sérif). Deux familles nettement distinctes : la gravure et l'écriture du cahier.
- Échelle : 14 / 16 / 18 / 24 / 36 px.

### Grille
- Bande haute « poste de commande » : Direction, amélioration continue, et le compteur des demandes pour Anthony.
- **Ligne du circuit** pleine largeur, **qui déborde des marges** jusqu'aux bords de la fenêtre (rupture
  assumée) ; joints isolants (traits verticaux) entre pôles, heurtoir en fin de ligne après Mise en ligne.
- Sous la ligne, 2 colonnes : registre (7/12) et demandes en attente (5/12). Sous 900 px, les colonnes s'empilent et la
  ligne défile horizontalement (elle garde son sens de lecture).

### Composants signature
- **Canton** (bouton) : segment de voie + plaque gravée sous la voie. Repos = voie fine vert pâle, plaque
  « libre ». Au travail = voie épaisse ambre, plaque « itinéraire tracé ». En attente = le canton **quitte la
  ligne** par une aiguille à 45° et sa plaque descend sur la voie de garage, chevron blanc lunaire vers le
  poste de commande. Bloqué = **signal carré** (damier rouge et ivoire) planté en fin de canton, plaque
  « carré fermé : raison ».
- **Plaque gravée** : ivoire, texte émail, coins vifs, deux vis.
- **Bulletin de canton** (détail d'un agent) : feuille ivoire qui s'ouvre sous la ligne.
- **Registre** : vrai tableau (en-têtes Heure, Agent, Mouvement, Raison), lignes réglées.

### Micro-interaction signature
**L'itinéraire se trace** : quand un agent démarre, l'ambre remplit son canton de gauche à droite (600 ms),
comme un itinéraire qui s'enclenche. En mouvement réduit : remplissage immédiat.

### Image
Aucune illustration : la voie, les aiguilles, le carré et le heurtoir sont des formes CSS.

---

## Piste 3 : Tableau d'ombres (non retenue)

**Source non numérique** : le tableau d'ombres de l'atelier (panneau perforé où la silhouette de chaque outil
est peinte, méthode 5S) et l'étiquette de consignation des machines (cadenas et étiquette accrochés avant
intervention).

**Idée** : un outil par agent, accroché dans la zone de son pôle. Outil en place = agent au repos. Ombre vide
= l'outil est sorti, l'agent travaille ; une étiquette pendue dit pour quoi. Le manque se voit avant tout le reste.

### Palette
| Nom | Hex | Rôle | Contrastes vérifiés |
| --- | --- | --- | --- |
| Isorel | `#C8AA80` | fond du panneau perforé | L = 0,426 |
| Blanc d'étiquette | `#FFFFFF` | étiquettes, cahier, bons à signer | L = 1 |
| Graphite | `#22262A` | outils, ombres peintes, texte | 6,90 sur isorel ; 15,23 sur blanc |
| Rouge de consignation | `#B0261A` | étiquette « bloqué » | blanc dessus 6,69 ; 3,03 sur isorel (graphique) |
| Jaune d'étiquette | `#F0C040` | étiquette « en attente » | graphite dessus 8,93 |
| Brun de zone | `#6A5030` | filets peints entre zones, perforations | 3,40 sur isorel (graphique) ; blanc dessus 7,49 |
| Gris de cahier | `#55606A` | texte secondaire, **sur blanc seulement** | 6,43 sur blanc ; 2,91 sur isorel, donc interdit sur le panneau |

### Typographie
- **Big Shoulders Stencil** (Google Fonts, Patric King) : noms de zones peints au pochoir sur le panneau,
  à 36 px minimum, jamais en petit.
- **Atkinson Hyperlegible** (Braille Institute) : tout le reste. Choisie pour la lecture rapide à distance,
  ce qui sert le coup d'œil.
- Échelle : 15 / 18 / 21 / 36 / 48 px.

### Grille
- Panneau 12 colonnes en deux rangées : Direction 4, Produit 2, Design 4, Ingénierie 2 ; Sécurité 6, Qualité 3,
  Mise en ligne 3. La largeur d'une zone suit son nombre d'outils.
- À droite, le cahier d'atelier et la planchette des bons à signer.
- **Rupture assumée** : les étiquettes pendent sous les outils et franchissent les filets de zone.

### Composants signature
- **Outil** (bouton) : crochet, silhouette dessinée pour l'agent (clé à molette pour la Direction, mètre pliant
  pour le Produit, compas pour l'artistique, loupe pour le gardien, marteau pour la technique, clé pour la
  sécurité, pied à coulisse pour l'audit, niveau pour la conformité, équerre pour la qualité, tournevis pour
  les mises en ligne, rabot pour l'amélioration continue), nom peint dessous.
- **États** : repos = outil plein en place. Au travail = ombre hachurée vide + étiquette blanche rectangulaire
  « sorti pour ». En attente = ombre vide + étiquette jaune à bout coupé « à signer ». Bloqué = ombre vide +
  étiquette rouge plus longue surmontée d'un cadenas « consigné ».
- **Planchette à pince** pour les validations ; **cahier** ligné pour le fil.

### Micro-interaction signature
**L'outil se décroche** : il monte de 14 px et s'efface (450 ms), puis l'étiquette tombe et se balance une
seule fois (600 ms). En mouvement réduit : changement direct, pas de balancement.

### Image
11 silhouettes d'outils dessinées en SVG pour le projet, à plat, sans contour décoratif ni perspective.

---

## Recommandation du directeur artistique (version 1, non retenue)

**Je recommandais la piste 2, Poste d'aiguillage.** C'est la seule des trois qui montre en un seul dessin deux
choses dont Anthony a besoin : l'état de chaque agent et l'avancée du projet dans le circuit (ce qui bloque
la Sécurité retient tout ce qui est à droite). Le test du masque est le plus net : sans le nom, personne n'y
voit un tableau de bord SaaS. Le registre en sérif donne la revue du soir posée que demande P3.

Réserves à traiter en maquette : la ligne suppose un circuit linéaire (plusieurs projets en parallèle
demanderont une ligne par projet ou un sélecteur) ; le fond émail est sombre, il faudra le valider sur l'écran
d'Anthony en plein jour ; le registre réglé ne doit pas glisser vers la mise en page de journal.

**Deuxième choix : piste 1**, la plus sobre et la plus rapide à lire en colonne, au prix d'une forme proche
d'une liste. **Piste 3** : la plus mémorable, mais 11 silhouettes à maintenir et un risque de glisser vers le
ludique si l'on ajoute des agents.

Le choix revient à Anthony, par l'orchestrateur.

---

# Version 2 : pistes cartoon (demande d'Anthony du 18 décembre)

**Retour d'Anthony** sur les pistes 1 à 3 : aucune retenue. Ses mots : « Moi je verrai plus un truc en mode
cartoon avec des personnages ». Ce choix l'emporte sur la ligne « Mascotte, ton ludique » de la liste « À éviter »
du benchmark (note ajoutée dans `benchmark.md`). Le reste de « À éviter » et tout « À garder » restent valables.

## ADN révisé
- **À évoquer** : atelier, sérénité, précision, **et des personnages** (un par agent, chacun reconnaissable).
- **À ne jamais évoquer** : cockpit SaaS, néon, **cartoon générique** (gag, confettis, mascotte unique).
  « Ludique » quitte la liste : les personnages sont voulus, mais ils travaillent, ils ne font pas le spectacle.
- **Travail principal de l'écran** (inchangé) : dire en moins de 2 s qui travaille, qui bloque et ce qui attend Anthony.

## Clichés cartoon écartés pour les deux pistes
Style « Corporate Memphis » (bras longs, têtes minuscules, violet et corail), robots 3D brillants, avatars ronds
générés, emoji, mascotte unique façon SaaS. Écartés aussi en revue du plan (deuxième passe de `frontend-design`) :
- **bande dessinée américaine à trame (points Ben-Day, « POW! »)** : premier réflexe pour « cartoon » sur le web,
  donc refusé. Remplacé par la ligne claire, sans trame ni onomatopée (piste 4) ;
- **animaux à métier façon livre d'images** : 11 animaux auraient glissé vers 11 mascottes et vers la symbolique
  attendue (chouette sage, renard rusé). Remplacé par des humains caricaturés par la forme de la tête (piste 5).

## Règles communes aux pistes 4 et 5
- **Un personnage par agent, une seule base dessinée.** Corps commun en 4 poses ; ce qui change par rôle :
  coiffe ou forme de tête, objet tenu, couleur de vêtement par pôle (jamais une couleur aléatoire par agent).
- **L'état se lit par la pose**, puis par le mot écrit sous le personnage, puis par la forme de l'étiquette.
  La couleur n'est que le quatrième porteur. Aucune pastille.
  | État | Pose | Décor de pose |
  | --- | --- | --- |
  | Au repos | assis, outil posé au sol, yeux fermés | tabouret ou caisse, tasse |
  | Au travail | penché en avant, outil du rôle en main | établi ou pupitre |
  | En attente de validation | debout, bras levé vers la zone « Attend votre accord » | feuille ou pancarte à case vide |
  | Bloqué | arrêté net devant un obstacle, outil tombé, sourcils froncés | barrière baissée ou mur |
- **Rôles et attributs** (mêmes attributs dans les deux pistes, pour qu'Anthony reconnaisse ses agents) :
  | Agent | Objet tenu au travail | Piste 4 : coiffe | Piste 5 : forme de tête |
  | --- | --- | --- | --- |
  | directeur-general | baguette (4) ou porte-voix (5) | lunettes rondes, nœud papillon, cheveux gris | rectangle haut |
  | responsable-amelioration-continue | burette d'huile | bandeau, crayon sur l'oreille | hexagone d'écrou |
  | chef-produit | rouleau de plan | casquette souple | poire |
  | directeur-artistique | pinceau | chignon traversé d'un crayon | triangle renversé |
  | gardien-originalite | loupe | loupe d'horloger vissée à l'œil, crâne nu | œuf |
  | directeur-technique | clé à molette | casque de chantier | carré à visière |
  | responsable-securite | cadenas (4) ou grosse clé (5) | casquette de gardien à badge | écusson |
  | auditeur-code | liasse annotée (4) ou tampon (5) | visière verte de comptable | losange |
  | responsable-conformite | registre | demi-lunes, cheveux longs | cloche |
  | responsable-qualite | planchette à cocher (4) ou niveau à bulle (5) | casque antibruit | rectangle large |
  | responsable-ops | drapeau de départ | képi à bandeau | trapèze |
- **Technique pour l'Ingénierie** : SVG inline, aucune image externe. Une bibliothèque `<defs>` en tête de page
  (4 poses, tête, expressions, coiffes ou têtes, objets). Chaque personnage est un `<svg>` qui réutilise ces formes
  par `<use>` ; ses couleurs passent par des propriétés CSS (`--veste`, `--peau`, `--cheveux`, `--pantalon`).
  **L'état est une seule classe** sur le bouton (`e-repos`, `e-travail`, `e-attente`, `e-bloque`) : le CSS
  affiche la bonne pose et place la tête et la main par `transform`. Changer d'état = changer une classe.
- **Qualité plancher** (reprise de la version 1) : chaque personnage est un bouton natif dont le nom accessible
  est le texte (nom, état, tâche) ; le dessin est `aria-hidden`. Focus visible 3 px, lien d'évitement, détail en
  `<dialog>` fermable par Échap avec retour du focus, fil en `role="log"`, pause avec compteur, filtres
  combinables, heure absolue sur chaque ligne, annonce `aria-live` des changements d'état.
  `prefers-reduced-motion` coupe toute transition. États vides, chargement et erreur dessinés. Repli sous 900 px.
- **Absents volontaires** (inchangés) : barre latérale, cartes KPI, courbes, Cmd+K, pastilles, spinner,
  squelettes pulsants, avatars ronds, emoji, flèches « → », capitales espacées, chasse fixe, séparateurs « · ».

Calcul des contrastes : même méthode que la version 1 (luminance relative WCAG 2.x). L = luminance relative.

---

## Piste 4 : Planche de ligne claire (non retenue)

**Source non numérique** : la **ligne claire** de la bande dessinée franco-belge, école de Bruxelles (Hergé,
Edgar P. Jacobs, Bob de Moor ; le terme est de Joost Swarte, 1977). On en prend la grammaire, pas les personnages :
trait noir d'épaisseur constante, aplats sans dégradé ni hachure, décor aussi net que les personnages, page
en **gaufrier** (strips réguliers de cases), **récitatif** (cartouche rectangulaire jaune qui donne le lieu et l'heure)
et **bulle**. Aucun personnage ni signe reconnaissable d'un album existant (pas de houppe, pas de chapeau melon,
pas de casquette de marin) : c'est un garde-fou d'originalité et de droit d'auteur.

**Idée** : l'écran est la planche du jour. Un strip par niveau, une case par pôle, de largeur proportionnelle à son
nombre d'agents. Le récitatif de la case dit le pôle et son résumé (« Sécurité. 3 agents : 1 au travail, 1 bloqué,
1 au repos. »). **Seuls ceux qui ont quelque chose à dire parlent** : un agent au travail dit sa tâche à la première
personne dans une bulle, un agent bloqué dit pourquoi, un agent en attente dit quoi ; un agent au repos se tait.
Le silence de la planche est l'état normal ; une bulle attire l'œil (principe Solari du benchmark).

### Palette
| Nom | Hex | Rôle | Contrastes calculés |
| --- | --- | --- | --- |
| Papier | `#FFFFFF` | fond de page, cartouches de nom, bulles, fil | L = 1 |
| Encre | `#000000` | trait, texte | 21:1 sur papier ; 12,62 sur bleu de case ; 15,11 sur jaune |
| Bleu de case | `#A9CDEB` | fond des cases (aplat de mur) | L = 0,581 |
| Jaune récitatif | `#FFE066` | récitatifs, état « attend votre accord », lignes veto et blocage du fil | encre dessus 15,11 ; **1,30 sur papier : toujours cerné d'encre** |
| Rouge barrière | `#C62828` | état « bloqué », barrière, liseré de la bulle bloquée | papier dessus 5,62 ; 5,62 sur papier ; 3,38 sur bleu de case (graphique seulement) |
| Bleu de chauffe | `#1F4E9C` | état « au travail », liens, focus | papier dessus 7,99 ; 4,80 sur bleu de case ; 6,13 sur jaune |
| Gris d'encre | `#4D4D4D` | texte secondaire | 8,45 sur papier ; 5,08 sur bleu de case ; 6,48 sur jaune |

Couleurs de dessin, sans texte dessus : vert `#2E7D32` (papier dessus 5,13 si besoin), bois `#C99A5B` (encre
dessus 8,26), vert-de-gris `#2C6E6A`, et 4 teintes de peau variées. Toutes sont cernées d'encre.

### Typographie
- **Delius** (Natalia Raices, Google Fonts) : tout le texte, bulles comprises. Lettrage manuscrit en bas de casse,
  plus lisible qu'un lettrage tout en capitales de BD. **Delius Swash Caps** pour le seul titre de couverture et le
  titre du gros plan, comme un titre d'album.
- Échelle : 14 / 15 / 18 / 20 / 28 / 40 px. Interlignage 1,5 pour le texte, 1,35 dans les bulles.

### Grille
- 1440 px : planche de 940 px à gauche, fil de 420 px à droite, gouttières blanches de 14 px.
- Strip 1 : Direction (2 parts) et case « Attend votre accord » (3 parts), voisines : le directeur-general qui
  tend sa feuille regarde la case des demandes. Strip 2 : Produit 1, Design 2, Ingénierie 1. Strip 3 :
  Sécurité 3, Qualité 1, Mise en ligne 1.
- **Rupture assumée** : la bulle d'un agent bloqué est plus large et franchit le bord de sa case et la gouttière,
  comme une bulle qui déborde dans une BD quand le personnage crie.

### Personnages
- **Silhouette de base** : proportions d'environ 4,5 têtes, tête ovale de profil trois-quarts, yeux en points,
  bras en tubes cernés (deux traits superposés), mains rondes, chaussures noires. Trait 2 px partout.
- **Par rôle** : une coiffe, un objet, une couleur de veste par pôle (Direction gris, Produit vert, Design jaune,
  Ingénierie bleu de chauffe, Sécurité vert-de-gris, Qualité blouse blanche, Mise en ligne camel).
- **Les 4 poses** : repos assis sur un tabouret, tasse en main, yeux fermés, outil posé au sol ; travail penché sur
  l'établi, outil en main, tête inclinée ; attente debout, feuille brandie au-dessus de la tête ; bloqué bras croisés
  devant une barrière rouge et blanche baissée, gouttes de sueur, sourcils froncés, outil tombé à ses pieds.

### Composants signature
- **Case** : cadre noir 2,5 px, aplat bleu, récitatif jaune collé dans l'angle haut gauche.
- **Cartouche de nom** sous chaque personnage : nom, mot d'état (encadré tireté pour repos, plein bleu pour travail,
  jaune pour attente, plein rouge pour bloqué), puis heure ou dernière action.
- **Bulle** : blanche, cerne 2 px, queue vers la bouche ; bulle bloquée cerclée de rouge.
- **Lettre** (demande à valider) dans la case « Attend votre accord » : type, objet, projet, demandeur, date, durée
  d'attente, lien vers la PR ou le ticket ; jamais de titre complet de PR.
- **Fil en récitatifs** : un cadre par événement, format constant (heure en gras, agent, type, objet, raison) ;
  outils en cadre tireté gris, veto et blocage en récitatif jaune à cerne épais, validation demandée à marge noire.
- **Gros plan** (détail d'un agent) : `<dialog>` qui reprend le personnage en grand dans une case, à côté de sa fiche.

### Micro-interaction signature
**La bulle s'ouvre** : quand un agent change d'état, sa tête et sa main glissent vers la nouvelle pose (400 ms),
puis la bulle naît de la bouche (mise à l'échelle depuis la pointe de la queue, 300 ms, léger rebond) ; le récitatif
du pôle note « changé à 15 h 44 ». Rien ne bouge tant que rien ne change. En mouvement réduit : pose et bulle
apparaissent sans transition. Démonstration en pied de planche.

---

## Piste 5 : Décor de Zagreb (non retenue)

**Source non numérique** : l'**école de Zagreb** du dessin animé (studio Zagreb Film, années 1950 à 1970 : Dušan
Vukotić, dont *Surogat* reçut l'Oscar du court métrage d'animation en 1962 ; Zlatko Grgić, série *Professeur
Balthazar*). On en retient : l'**animation réduite** (on passe d'une pose à l'autre sans dessiner l'entre-deux),
des **personnages géométriques à grosse tête**, des **décors faits de champs de couleur** découpés, et la
**couleur posée hors registre** : l'aplat est décalé du trait, comme deux passages d'impression mal calés.

**Idée** : l'écran est un plan large fixe, la coupe d'un bâtiment à deux niveaux qui occupe toute la largeur
de la fenêtre. À l'étage, la Direction et le **guichet** où arrivent les demandes pour Anthony ; au rez-de-chaussée,
les 6 pôles dans l'ordre du circuit. Chaque pôle a son champ de couleur découpé, légèrement de travers.

### Palette
| Nom | Hex | Rôle | Contrastes calculés |
| --- | --- | --- | --- |
| Plateau | `#DCE6DE` | fond général, figure du carton | L = 0,771 |
| Encre de nuit | `#1C2B4A` | trait, texte, planchers, focus, état « au travail » | 10,99 sur plateau ; 14,06 sur cellulo ; 7,43 sur ocre ; 5,49 sur bleu de champ ; cellulo dessus 14,06 |
| Ocre de décor | `#E8B53D` | champs de pôle, état « attend votre accord », colonne Heure de la feuille | encre dessus 7,43 |
| Bleu de champ | `#7FA6C9` | champs de pôle alternés, filets de la feuille | encre dessus 5,49 ; **cellulo dessus 2,56 : interdit en texte** |
| Rouge de mur | `#C0392B` | état « bloqué », mur, marque des veto et blocages | cellulo dessus 5,44 ; 4,25 sur plateau (graphique) ; **2,88 sur ocre et 2,12 sur bleu : le mur porte toujours un contour encre de 3 px, c'est lui qui assure le 3:1** |
| Cellulo | `#FFFFFF` | étiquettes, pancartes, feuille d'exposition | L = 1 |
| Ardoise | `#56627A` | texte secondaire | 6,13 sur cellulo ; 4,80 sur plateau |

Les visages ne sont pas couleur chair : ils prennent le cellulo, l'ocre ou le bleu de champ, comme dans les films
de Zagreb, ce qui évite aussi de figer des teintes de peau.

### Typographie
- **Grandstander** (Tyler Finck, Google Fonts), graisses 600 et 800 : titres de zone, titre de page, cartons. Lettres
  charnues et irrégulières, proches des génériques découpés à la main de ces films.
- **Andika** (SIL, conçue pour l'apprentissage de la lecture) : tout le reste, très lisible en petit.
- Échelle : 14 / 15 / 19 / 22 / 28 / 32 / 48 px. Interlignage 1,55.

### Grille
- **Décor pleine largeur, bord à bord** (rupture assumée), planchers en traits d'encre de 10 px.
  Étage : Direction 2 parts, guichet 7 parts. Rez-de-chaussée : Produit 1, Design 2, Ingénierie 1, Sécurité 3,
  Qualité 1, Mise en ligne 1 (une part par agent).
- Les champs de couleur ne remplissent pas leur zone : hauteur de départ et rotation propres à chaque pôle
  (de -1,3° à 1,4°), alternance ocre et bleu.
- Sous le décor, 2 colonnes : feuille d'exposition (8/12) et états de l'écran (4/12).

### Personnages
- **Silhouette de base** : grosse tête (près de 40 % de la hauteur, l'inverse du Corporate Memphis), petit tronc
  trapézoïdal, bras et jambes en simples traits raides, mains en mitaines rondes. Yeux en boutons, long nez.
- **Par rôle** : la **forme de la tête** (rectangle, hexagone, poire, triangle, œuf, carré, écusson, losange,
  cloche, rectangle large, trapèze : on reconnaît l'agent à sa silhouette seule), un objet, et une couleur de
  veste par pôle tirée de la palette.
- **Hors registre** : chaque forme est dessinée deux fois, une fois en aplat décalé de 4 et 3 px, une fois en trait.
- **Les 4 poses** : repos assis sur une caisse, yeux fermés, tasse posée, outil au sol ; travail penché sur un
  pupitre, outil en main ; attente sur la pointe des pieds, brandissant une pancarte à case vide vers le guichet ;
  bloqué planté devant un mur rouge, bras ballants, tête penchée, gribouillis noir au-dessus de la tête, outil tombé.

### Composants signature
- **Étiquette** sous chaque personnage : nom, mot d'état (cadre pointillé pour repos, plein encre pour travail,
  ocre à coin coupé pour attente, plein rouge à cerne épais pour bloqué), tâche, heure.
- **Pancarte** (demande à valider) : planche blanche cernée de 3 px, de travers, sur un piquet ; type, objet,
  projet, demandeur, date, durée d'attente, lien vers la PR ou le ticket.
- **Feuille d'exposition** (le fil) : reprise de la feuille de l'animateur, un vrai tableau (Heure, Agent, Action,
  Raison), colonne Heure en ocre fermée par un filet épais, filets bleus entre les lignes ; veto et blocages
  marqués d'un trait rouge vertical dans la colonne Action.
- **Carton** (détail d'un agent) : `<dialog>` en encre de nuit, texte blanc, comme un intertitre, avec le
  personnage en grand sur le plateau.

### Micro-interaction signature
**Le recalage** : quand un agent change d'état, il saute directement à sa nouvelle pose (pas d'interpolation,
fidèle à l'animation réduite), puis son aplat de couleur rejoint le trait et reprend son décalage en 3 images
(360 ms, `steps(3)`), comme un calage d'impression qui se fait et se défait. En mouvement réduit : saut de pose seul.

---

## Recommandation du directeur artistique (version 2, non retenue)

**Je recommande la piste 4, Planche de ligne claire.** C'est celle où la grammaire de la source porte le plus
directement les données : la case est le pôle, le récitatif donne le lieu et l'heure, la bulle dit la tâche ou le
blocage avec les mots de l'agent, et le silence des agents au repos laisse ressortir ce qui demande un regard.
Le trait régulier et les aplats calmes tiennent l'ADN « précision, sérénité » sans perdre le cartoon demandé, et
le texte reste du texte HTML lisible, hors du dessin.

Réserves à traiter en maquette : vérifier à l'écran qu'aucun personnage n'évoque un héros d'album connu ; tenir
les bulles à 2 lignes (une bulle de 4 lignes par case et la planche devient bavarde) ; mesurer la lecture en 2 s avec
11 personnages, et prévoir le cas de 20 agents (cases plus hautes, ou un strip de plus par niveau).

**Deuxième choix : piste 5, Décor de Zagreb**, la plus originale et la plus simple à animer (l'animation réduite
est déjà un système d'états), mais la plus « dessin animé » des deux : la grosse tête et le hors-registre amusent
davantage et lisent moins bien en petit, et les visages non réalistes peuvent déplaire. À choisir si Anthony veut
un écran franchement drôle plutôt qu'un atelier qui travaille.

Le choix revient à Anthony, par l'orchestrateur. La piste retenue repasse au gardien-originalite avant toute maquette.

---

# Version 3 : bureau isométrique (référence d'Anthony du 18 décembre)

**Retour d'Anthony** sur les pistes 4 et 5 : aucune retenue. Il a envoyé une référence, une capture de la vidéo d'un autre
créateur (non versée au dépôt), avec ces mots : « Plus dans ce style ». Elle montre un bureau en isométrie et en pixel art,
posé comme une île flottante dans un ciel lavande ; une pièce de couleur vive par service, avec de petits personnages
assis à leur poste ; des étiquettes de pièce ; des bulles qui disent ce que fait un agent ; un café, une salle de réunion,
des arbres autour. Le choix d'Anthony l'emporte sur l'ADN révisé là où ils se contredisent (« ludique » était déjà levé).

## Piste 6 : L'usine en coupe

**Idée** : l'usine est dessinée comme une **vraie usine**, un hall de brique en coupe, dont le plan suit le circuit
d'un projet. Les pièces des 6 pôles sont rangées **dans l'ordre du circuit**, en U autour d'un **convoyeur** qui court
dans l'allée centrale : Produit, Design, Ingénierie sur la rangée du fond, puis Sécurité, Qualité, Mise en ligne sur la
rangée de devant, en revenant. La **caisse du projet** posée sur le convoyeur montre l'étape en cours (aujourd'hui :
devant le Design). Le quai de Mise en ligne débouche sur la cour, où un **chemin peint en jaune** mène au **bureau
d'Anthony**, une guérite à guichet : c'est là que les agents viennent faire la queue, dossier en main, pour une validation.
La **Direction** est dans une **tour de contrôle** vitrée, sur pilotis, au-dessus de l'entrée : elle voit tout le hall.

**Pourquoi ce choix** : de toutes les idées possibles (sol qui change selon le projet, Direction en mezzanine, bureau
d'Anthony), c'est la seule qui donne un sens à la position de chaque chose. Le plan raconte le fonctionnement réel de
l'usine (le circuit, la Direction qui surplombe, rien ne sort sans passer au guichet d'Anthony) au lieu de ranger
des pièces en damier. La caisse remplace l'idée du « sol qui change » : un sol ne montre qu'un projet à la fois, alors que
plusieurs caisses peuvent rouler sur le même convoyeur (réponse à la réserve « plusieurs projets en parallèle » de la
piste 2). La piste reprend aussi le meilleur des pistes refusées : le circuit de la piste 2, la coupe de bâtiment de la piste 5,
le principe « seuls ceux qui ont quelque chose à dire parlent » de la piste 4.

### Ce qu'on garde de la référence, ce qu'on change
| Gardé (ce qu'Anthony aime) | Changé | Pourquoi |
| --- | --- | --- |
| Isométrie 2:1, pixel art net | Rien | C'est le style demandé. |
| Une pièce par pôle | La pièce se reconnaît à sa **matière de sol** (parquet, papier millimétré, tôle striée, carrelage, résine, béton de quai, carreaux de ciment), pas à une couleur vive | Libère la couleur pour les états ; s'écarte des aplats pastel de la référence. |
| Pièces en damier | Pièces **dans l'ordre du circuit**, en U autour du convoyeur, numérotées de 1 à 6 | La position porte une information ; la numérotation est justifiée, c'est une vraie séquence. |
| Personnages à leur poste | 11 personnages reconnaissables (accessoire et couleur de pôle), **l'état se lit au lieu et à la pose** | La référence ne montre pas d'état ; c'est le travail principal de l'écran. |
| Bulles d'action | Bulles à la première personne, seulement pour qui travaille, attend ou bute ; bulle du blocage cernée de rouge | Le silence des agents au repos laisse ressortir ce qui compte. |
| Café, salle de réunion | **Cantine** d'usine (comptoir, table) ; la réunion devient la **tour de contrôle** de la Direction | Vocabulaire de l'usine, et un lieu qui sert l'état « au repos ». |
| Étiquettes de pièce | **Plaques émaillées** fixées au-dessus des murs ou devant la façade, avec le résumé du pôle | Elles disent l'état du pôle, pas seulement son nom. |
| Île flottante dans le ciel | **Aucune île, aucun ciel** : le bâtiment est posé dans une cour dallée qui déborde jusqu'aux bords de l'écran et devient le fond de la page | L'élément le plus reconnaissable de la référence ; on le retire entièrement. |
| Palette lavande, rose, pastels | Brique, dalles gris-vert, matières naturelles ; 3 couleurs de signal seulement | Voir la palette. |
| Arbres autour | 4 platanes (écorce tachetée), au bord de la cour | Lieux de vie conservés, sans le gazon de l'île. |
| (absent) | **Bureau d'Anthony** dehors, au bout du chemin jaune, file d'attente devant le guichet, voyant allumé quand une demande attend | Rend visible la règle « rien ne part sans l'accord écrit d'Anthony ». |

### Palette
| Nom | Hex | Rôle | Contrastes calculés |
| --- | --- | --- | --- |
| Dalle de cour | `#5E6A63` | fond de la scène et de la page (la cour continue sous les panneaux) | L = 0,136 |
| Papier de pointage | `#F4EFE2` | panneaux, plaques, bulles, texte sur la cour | L = 0,865 ; **4,92 sur dalle** |
| Noir de fonte | `#1E2424` | trait, texte, contours, focus | 13,72 sur papier ; **2,79 sur dalle : jamais seul porteur d'information sur la cour** |
| Ardoise | `#4E5A56` | texte secondaire, résumés de plaque, nom dans la bulle | 6,26 sur papier |
| Jaune de quai | `#E8B21E` | état « attend votre accord » : dossier, chemin et file, voyant, marque du fil | fonte dessus 8,12 ; 1,69 sur papier et 2,91 sur dalle : **toujours cerné de fonte et doublé d'un texte** |
| Rouge de signal | `#B3261E` | état « bloqué » : écran, panneau, bulle, marque du fil | 5,69 sur papier (texte « Bloqué » en rouge sur papier) ; papier dessus 5,69 |
| Vert d'écran | `#A8E6C8` | état « au travail » : écran allumé | 11,1 contre la fonte du cadre ; 3,98 sur dalle |
| Brique | `#A24B32` (ombre `#873C26`) | murs, décor seulement | papier dessus 5,09 ; 1,04 sur dalle (décor, le contour fonte détache le bâtiment) |

Couleurs de dessin, jamais porteuses de texte : matières de sol (parquet `#C9A06A`, millimétré `#9DBDC6`, tôle `#8C959B`,
carrelage `#7FAE98`, résine `#E2E5DC`, béton de quai `#B3ADA0`, ciment `#E1D2AE`, béton du hall `#BDB7A9`), cloisons
enduites `#D8D2C2` et `#BDB6A4`, vestes par pôle (Direction anthracite `#3C4447`, Produit vert bouteille `#2F6B4F`, Design
bleu pétrole `#1F6F84`, Ingénierie bleu de travail `#2B4C8C`, Sécurité kaki `#6B6A2E`, Qualité blouse `#ECECE4`, Mise en
ligne orange haute visibilité `#E2701D`), 5 teintes de peau, feuillage `#3F6E43`. **Règle** : le jaune, le rouge et le vert
d'écran ne servent qu'aux états, nulle part ailleurs dans le décor.

### Typographie
- **Pixelify Sans** (Stefie Justprince, Google Fonts) : titres seulement (titre de page 40 px, titres de panneau 26 px,
  plaques 16 px, intertitres de la pointeuse). Police pixel avec bas de casse, plus lisible que Press Start 2P, le choix
  réflexe du genre, qu'on écarte.
- **Overpass** (Delve Withrington, d'après la Highway Gothic de la signalisation routière) : tout le texte courant, bulles
  comprises (13 px, gras 600), pointeuse, fil, fiches. Une grotesque de panneau, à sa place dans une usine.
- Échelle : 11 / 13 / 15 / 16 / 18 / 26 / 40 px. Interlignage 1,5. Chiffres tabulaires.

### Grille
- 1440 px : bandeau (titre, heure, résumé avec lien vers les demandes) ; **scène pleine largeur** (viewBox 1440 × 720,
  bord à bord, la cour se confond avec le fond de page) ; légende « Lire la scène » ; puis 2 colonnes 7/12 et 5/12 :
  Pointeuse et Bureau d'Anthony, puis Fil de la journée et États de l'écran.
- **Rupture assumée** : la scène n'a pas de cadre, elle déborde dans la page ; les bulles et les plaques passent par-dessus
  les murs.
- Sous 900 px : la scène garde 1100 px et défile horizontalement, les panneaux s'empilent.

### Personnages
- **Base commune** de 20 × 30 px, pixel de 2 px, contour fonte. Couleurs par propriétés CSS (`--veste`, `--peau`,
  `--cheveux`, `--pantalon`) ; veste à la couleur du pôle.
- **Accessoire par agent** (repris des pistes 4 et 5, pour qu'Anthony reconnaisse ses agents) : directeur-general cheveux
  gris, lunettes rondes, nœud papillon ; amelioration-continue bandeau et crayon sur l'oreille ; chef-produit casquette
  souple ; directeur-artistique chignon traversé d'un crayon ; gardien-originalite crâne nu et loupe d'horloger ;
  directeur-technique casque de chantier ; responsable-securite casquette de gardien à badge ; auditeur-code visière
  verte ; responsable-conformite cheveux longs et demi-lunes ; responsable-qualite casque antibruit ; responsable-ops képi.
- **Les états, lus au lieu, à la pose, au signal, puis au mot** :
  | État | Lieu | Pose | Signal | Texte |
  | --- | --- | --- | --- | --- |
  | Au travail | à son poste | assis de dos, léger hochement (frappe) | écran vert allumé ; bulle | pointeuse, nom accessible, bulle |
  | Au repos | à la cantine | assis de face, tasse en main, yeux mi-clos | écran de son poste éteint ; pas de bulle | pointeuse, nom accessible, plaque |
  | Attend votre accord | dans la file jaune devant le bureau d'Anthony | debout, dossier jaune contre la poitrine | voyant du bureau allumé ; bulle | pointeuse, bulle, Bureau d'Anthony |
  | Bloqué | à son poste | debout, bras croisés, sourcils froncés | écran rouge, panneau « Bloqué » planté, bulle cernée de rouge | pointeuse, panneau, bulle |

### Structure pour l'Ingénierie (animer depuis les données)
- Calques dans l'ordre de peinture : `#decor` (cour, sols `#sol-<pôle>`, murs du fond), `#cloisons-fond`, `#piece-direction`,
  `#piece-produit`, `#piece-design`, `#piece-ingenierie`, `#cloison-allee-fond`, `#convoyeur`, `#caisse-<projet>`,
  `#cloisons-devant`, `#piece-cantine`, `#piece-mise-en-ligne`, `#piece-qualite`, `#piece-securite`, `#facades`,
  `#bureau-anthony` (avec `#file-validations` et `#voyant-anthony`), `#calque-trajets`, `#plaques`, `#bulles`.
- Un agent = `<g id="agent-<id>" class="agent" data-agent data-pole data-etat data-pose tabindex="0" role="button" aria-label>`.
  Position par `style="transform:translate(x,y)"` (animable), pose par le `href` du `<use class="pose">` (`#pose-dos`,
  `#pose-cantine`, `#pose-attente`, `#pose-bloque`, `#pose-marche`), accessoires dans `.tete` (`#acc-<agent>`, `#visage-<agent>`).
- Un poste = `#poste-<id>` avec son écran `#ecran-<id>` (classes `allume`, `bloque`). Une bulle = `#bulle-<id>`.
  Une plaque = `#plaque-<lieu>` avec son résumé `#resume-<lieu>`. Le panneau de blocage = `#panneau-<id>`.
- Changer d'état = choisir le lieu (poste, place libre de la cantine, place libre de la file), la pose, l'écran, la bulle.
  Les places de la cantine et de la file sont des emplacements fixes à lister dans les données ; au-delà de 4 personnes
  à la cantine ou 3 dans la file, la plaque écrit « et 2 autres ».

### Composants signature
- **Plaque émaillée** : papier, contour fonte 2 px, ombre dure de 3 px, titre pixel, résumé du pôle.
- **Bulle** : papier, coins entaillés de 2 px, queue en escalier vers la tête (vers le haut pour la file d'attente),
  nom de l'agent en petit, action à la première personne, 2 lignes au plus ; 3 lignes et contour rouge pour un blocage.
- **Panneaux HTML** : bord pixel crénelé (4 ombres dures, coins entaillés), sans rayon ni ombre floue.
- **Pointeuse** : vrai tableau groupé par pôle dans l'ordre du circuit ; glyphe d'état en 4 formes (écran, tasse, dossier
  à onglet, panneau) puis le mot. Le nom ouvre la fiche et montre l'agent dans la scène (cadre pointillé).
- **Bureau d'Anthony** : une fiche par demande, onglet jaune cerné de fonte, type, objet, projet, demandeur, heure, durée
  d'attente, lien vers la PR ou le ticket. Aucun bouton « Valider ».
- **Fil** : heure absolue, agent, type, objet, raison ; marques jaune (validation) et rouge (blocage, veto) cernées de fonte ;
  filtres combinables, pause avec compteur.
- **États de l'écran** : aucune demande (voyant éteint, file vide), chargement (cartons de pointage poinçonnés, 4 sur 11,
  pas de spinner), liaison coupée (scène grisée figée à l'heure de la coupure, nouvelle tentative, bouton).

### Micro-interaction signature
**Le trajet** : quand un agent change d'état, il quitte son lieu, marche case par case (`steps(9)` par tronçon, 900 ms,
avec un petit pas de 2 px), suit l'allée jusqu'à son nouveau lieu, s'assoit, son écran s'allume, puis sa bulle s'ouvre en
3 images depuis la pointe de la queue. La ligne de la pointeuse note « changé à 15 h 44 », le fil reçoit l'événement,
`aria-live` l'annonce. Au repos de la page, seul un hochement de 2 px anime les agents au travail.
En mouvement réduit : l'agent apparaît directement à sa place, sans pas, sans hochement, sans animation de bulle.
Démonstration en pied de planche (responsable-qualite quitte la cantine pour son poste).

### Ajustements après validation (18 décembre, sans changer le rendu)
- **Échelle typographique ramenée à 6 tailles** (skill `design-tokens`) : tierce mineure depuis 15 px, 13 / 15 / 18 / 22 / 26 / 38.
  Le texte de la scène passe de 11 et 12 px à 13 px ; les titres de plaque de 16 à 15 px ; le titre de page de 40 à 38 px.
- **Scène jamais affichée sous 1280 px** (au lieu de 1100) : son plus petit texte reste au-dessus de 11,6 px affichés.
- **Bulles** élargies (8 px de marge au moins) et placées sur des emplacements fixes par poste, sans chevauchement
  (`design/sprites.md`, § 4) ; plaques de la Direction, du Produit, du Design et de l'Ingénierie remontées ou décalées pour laisser
  la place aux bulles de blocage ; étiquette de la caisse et panneau « Bloqué » élargis.
- **Bouton « Arrêter les animations »** ajouté (WCAG 2.2.2 : le hochement des agents dure plus de 5 s).

## Recommandation du directeur artistique (version 3)
**Je propose la piste 6 seule**, parce qu'Anthony a fixé le style. Elle garde ce qu'il a montré (isométrie, pixel art,
une pièce par pôle, personnages à leur poste, bulles, lieux de vie) et s'en sépare par le plan (le circuit et le guichet
d'Anthony), la cour à la place de l'île et une palette sans lavande ni pastels.
Réserves à vérifier dans un navigateur : lisibilité des personnages de 20 × 30 px (passer à un pixel de 3 px si besoin),
chevauchement des bulles quand plus de 8 agents parlent, et tenue de la scène à 20 agents (une seconde rangée de postes
par pièce). Le choix revient à Anthony, par l'orchestrateur ; la piste repasse au gardien-originalite avant la maquette.
