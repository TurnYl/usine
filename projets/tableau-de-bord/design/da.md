# Directions artistiques : tableau de bord des agents

- **Date** : 2026-12-18 — **Auteur** : directeur-artistique — **Entrées** : `cadrage.md`, `brief.md`, `benchmark.md`
- **Skills appliqués** : `da-anti-template`, `frontend-design` (deux passes : plan, revue contre le brief, puis code), `controle-originalite`
- **Planches** : `design/piste-1.html`, `design/piste-2.html`, `design/piste-3.html` (données fictives du 18 déc. 2026, 15 h 42)
- **Contrôle** : `design/originalite.md` (la piste 2 a été renvoyée au stade du plan, puis retravaillée)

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

## Piste 1 : Fichier à fiches visibles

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

## Piste 2 : Poste d'aiguillage (version 2, après renvoi)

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

## Piste 3 : Tableau d'ombres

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

## Recommandation du directeur artistique

**Je recommande la piste 2, Poste d'aiguillage.** C'est la seule des trois qui montre en un seul dessin deux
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
