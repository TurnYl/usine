# Contrôle d'originalité : DA du tableau de bord

- **Date** : 2026-12-18 — **Contrôle appliqué par** : directeur-artistique (skill `controle-originalite`,
  sans sous-agent, sur consigne de la Direction pour économiser les tokens)
- **Références** : `benchmark.md` (« À éviter », « Codes du secteur »), clichés de `da-anti-template`,
  calibration de `frontend-design`
- **Méthode** : lecture du plan puis du code des planches. Aucun rendu en capture dans cet environnement :
  une vérification à l'écran reste à faire avant la maquette retenue (voir « Limites »).
- Grille : 0 = unique, 5 = identique. Acceptée si total ≤ 10/30, aucun axe à 5, test du masque réussi.

## Synthèse
| Piste | Mise en page | Typo | Palette | Composants | Images, icônes | Mouvement, texte | Total | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Fichier à fiches visibles | 2 | 1 | 2 | 1 | 0 | 1 | **7** | Accepté |
| 2 Poste d'aiguillage, v1 (plan) | 4 | 2 | 3 | 2 | 1 | 1 | **13** | **Renvoyé** |
| 2 Poste d'aiguillage, v2 | 1 | 2 | 2 | 1 | 1 | 1 | **8** | Accepté |
| 3 Tableau d'ombres | 2 | 2 | 2 | 1 | 2 | 1 | **10** | Accepté, à la limite |

## Piste 1 : Fichier à fiches visibles — accepté (7/30)
- **Mise en page 2** : bandeau puis deux colonnes, rangées groupées par section ; la structure
  « liste groupée + détail » rappelle une boîte de triage. Ce qui la sauve : façades de tiroirs à
  porte-étiquette, empilement des bandes, réglettes alignées d'un tiroir à l'autre, fiche tirée qui
  chevauche la colonne. Pas de barre latérale, pas de cartes KPI, pas de kanban.
- **Typo 1** : Archivo jouée par la chasse (75 % pour les étiquettes) ; ni géométrique fine, ni chasse fixe, ni capitales.
- **Palette 2** : clair et froid ; le bleu de travail appartient à la famille de l'accent du secteur, mais
  sourd, sur fond clair et réservé à un seul état. À ne pas éclaircir.
- **Composants 1** : cavaliers à 4 formes, porte-étiquette à rivets, ombre dure décalée. **Images 0** : aucune icône.
- **Mouvement, texte 1** : un seul mouvement (le cavalier glisse), déclenché par un changement réel ; textes concrets.
- **Test du masque** : réussi, on lit un meuble de fiches. Point de vigilance : sans les réglettes, la vue
  redevient une liste ordinaire ; la réglette est non négociable en maquette.

## Piste 2, version 1 (plan, avant code) — renvoyée (13/30)
Plan évalué : arbre synoptique (Direction en haut, 6 pôles reliés en dessous, agents en feuilles) sur un
fond vert presque noir (`#0F1F1A`), lampes ambre comme seul accent.
- **Mise en page 4** : un arbre de nœuds reliés, cité tel quel dans « À éviter ». Le vocabulaire ferroviaire
  ne change pas la forme.
- **Palette 3** : fond quasi noir + un accent vif unique = code du secteur n° 1 et calibration n° 2.
- **Composants 2** : nœuds rectangulaires reliés, proches d'un graphe d'agents d'outil d'observabilité.
- **Test du masque** : échoué ; sans le nom, on peut y voir le graphe d'un moniteur d'agents.

**Les 3 changements demandés, tous appliqués dans la v2 :**
1. Remplacer l'arbre par la **ligne du circuit** : une voie pleine largeur qui suit l'ordre réel des pôles,
   un canton par agent ; la Direction passe dans le bandeau « poste de commande ».
2. Remonter le fond vers un **vert d'émail nettement coloré** (`#1F3A33`) et coder **4 couleurs de signal**
   (libre, itinéraire, garage, carré) au lieu d'un accent unique.
3. Porter l'état par la **position et la forme ferroviaires** : épaisseur de voie, départ en voie de garage,
   signal carré, plaque gravée avec le mot.

## Piste 2, version 2 — acceptée (8/30)
- **Mise en page 1** : une voie qui déborde des marges, joints isolants, heurtoir ; rien de comparable dans le benchmark.
- **Typo 2** : Saira Semi Condensed pour les plaques, Source Serif 4 pour le registre ; le registre réglé
  frôle le trait « broadsheet » de la calibration. À garder en un seul tableau, jamais en colonnes de journal.
- **Palette 2** : fond sombre, donc proche du code n° 1, mais vert émail, sans indigo, sans halo, sans accent unique.
- **Composants 1** : canton, plaque gravée, carré en damier, bulletin. **Images 1** : symboles ferroviaires dessinés en CSS.
- **Mouvement, texte 1** : un seul mouvement, l'itinéraire qui se trace ; vocabulaire de poste cohérent
  (« voie libre », « itinéraire tracé », « voie de garage », « carré fermé »), toujours doublé du mot simple.
- **Test du masque** : réussi, on lit un poste d'aiguillage ; on devine aussi l'avancée du projet.

## Piste 3 : Tableau d'ombres — acceptée à la limite (10/30)
- **Mise en page 2** : panneau à 12 colonnes dont la largeur suit le nombre d'outils, étiquettes qui
  franchissent les filets ; colonne droite et cahier en bas restent classiques.
- **Typo 2** : le pochoir est le raccourci attendu de « l'industriel » ; tenu à 36 px et plus, il reste un
  choix assumé, pas un décor. Atkinson Hyperlegible pour tout le texte.
- **Palette 2** : chaude ; l'isorel est plus sombre et plus saturé que le crème de la calibration, sans
  terracotta ni sérif. À surveiller : ne pas éclaircir le fond vers le crème.
- **Composants 1** : étiquettes de consignation, planchette à pince, cahier ligné, tampons.
- **Images 2** : 11 silhouettes dessinées pour le projet, mais des outils à plat peuvent être lus comme un
  jeu de pictogrammes. Garder des silhouettes précises, à l'échelle, sans arrondi décoratif.
- **Mouvement, texte 1** : le balancement de l'étiquette est unique et déclenché par un vrai changement ;
  c'est l'élément le plus proche du ludique, à ne jamais multiplier.
- **Test du masque** : réussi, on lit un atelier. Risque : à 20 agents, le panneau devient un mur d'icônes.

## Accessibilité vérifiée sur les 3 planches (garde-fou du skill)
- Contrastes calculés dans `da.md` ; tous les textes ≥ 4,5:1, toutes les formes d'état ≥ 3:1.
  Les plus serrés : rouge de carré sur émail 4,72:1 (piste 2) ; rouge de consignation sur isorel 3,03:1,
  graphique seulement (piste 3).
- Chaque état porte un mot écrit, une forme et une position ; aucune information par la seule couleur.
- Focus visible 3 px, lien d'évitement, boutons natifs, détail fermable par Échap avec retour du focus,
  pause du fil avec compteur, filtres combinables, heure absolue sur chaque ligne.
- `prefers-reduced-motion` coupe transitions et animations ; aucun spinner, aucun squelette pulsant.
- Conventions « À garder » respectées : raison au format constant, lien direct PR ou ticket, retour à la
  vue d'ensemble sans perdre les filtres (le détail s'ouvre sur la même page).

## Limites du contrôle
- Pas de capture d'écran possible ici : rendu des polices, débordements des étiquettes (piste 3) et de la
  ligne (piste 2) à vérifier dans un navigateur avant la maquette.
- Contrôle fait par l'auteur des pistes, non par le gardien-originalite : la piste retenue repasse au gardien
  avant toute maquette.

---

# Version 2 : pistes cartoon (contrôle du 18 décembre)

- **Contrôle appliqué par** : directeur-artistique, skill `controle-originalite`, sans sous-agent (consigne de la Direction).
- **Références** : `benchmark.md` « À éviter » (la ligne « Mascotte, ton ludique » est levée par Anthony, voir la
  note), clichés de `da-anti-template`, calibration de `frontend-design`, et les **clichés cartoon** fixés par la
  Direction : Corporate Memphis (bras longs, têtes minuscules, violet et corail), robots 3D brillants, avatars ronds
  générés, emoji, mascotte unique façon SaaS.
- **Méthode** : plan d'abord (deux réflexes écartés avant le code, voir ci-dessous), puis lecture du code des
  planches `piste-4.html` et `piste-5.html`. Pas de capture possible ici : rendu à vérifier dans un navigateur.

## Écartés au stade du plan (non notés, jamais codés)
- **BD américaine à trame** (points Ben-Day, onomatopées, cadres de travers) : le premier réflexe « site cartoon ».
  Aurait eu 4 en images : c'est un gabarit de page d'accueil courant. Remplacé par la ligne claire.
- **Animaux à métier façon livre d'images** : 11 animaux = 11 mascottes, et une symbolique attendue (chouette pour le
  gardien, renard, etc.). Aurait eu 4 en images et échoué au test du masque (mascotte façon SaaS). Remplacé par des
  humains caricaturés par la forme de la tête.

## Synthèse
| Piste | Mise en page | Typo | Palette | Composants | Images, icônes | Mouvement, texte | Total | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 Planche de ligne claire | 2 | 2 | 1 | 1 | 2 | 1 | **9** | Accepté |
| 5 Décor de Zagreb | 1 | 2 | 2 | 1 | 2 | 1 | **9** | Accepté |

## Piste 4 : Planche de ligne claire — acceptée (9/30)
- **Mise en page 2** : une planche de cases rectangulaires peut être lue comme une grille de cartes. Ce qui l'en
  sépare : largeurs inégales qui suivent le nombre d'agents, cadres noirs sans rayon ni ombre, récitatifs collés
  dans l'angle, bulle bloquée qui franchit la gouttière. Pas de barre latérale, pas de KPI, pas de kanban, pas d'arbre.
- **Typo 2** : un lettrage manuscrit est le choix attendu pour « BD ». Delius en bas de casse évite les capitales
  de BD et la Comic Sans ; Swash Caps réservée au titre. Pas de géométrique fine ni de chasse fixe.
- **Palette 1** : papier blanc, encre noire franche (pas un quasi-noir teinté), bleu de case, jaune de récitatif,
  rouge de barrière. Ni indigo néon, ni crème et terracotta, ni violet et corail.
- **Composants 1** : case, récitatif, bulle, cartouche, lettre, gros plan ; tous viennent de la source.
- **Images 2** : 11 personnages dessinés pour le projet sur une base commune, poses lisibles. Risque réel :
  la ligne claire est célèbre, un personnage peut évoquer un héros d'album. Garde-fou écrit dans `da.md`
  (pas de houppe, de melon, de casquette de marin) ; à revérifier à l'écran.
- **Mouvement, texte 1** : un seul mouvement, déclenché par un vrai changement (la bulle s'ouvre). Bulles à la
  première personne, concrètes (« Je trace le modèle de menaces du flux. »), sans gag ni exclamation.
- **Clichés cartoon** : proportions de 4,5 têtes et têtes pleines (pas Memphis), aucun volume 3D, personnages
  en pied et non avatars ronds, aucun emoji, 11 personnages distincts et non une mascotte. Réussi.
- **Test du masque** : réussi. Sans le nom, on lit une planche de BD qui raconte une journée d'atelier ; personne
  ne la confond avec un moniteur d'agents, ni avec une page d'accueil « comic ».

## Piste 5 : Décor de Zagreb — acceptée (9/30)
- **Mise en page 1** : coupe d'un bâtiment à deux niveaux, bord à bord, champs de couleur découpés et de travers ;
  rien de comparable dans le benchmark.
- **Typo 2** : Grandstander a un ton enfantin, à tenir aux titres ; Andika pour tout le reste.
- **Palette 2** : ocre et bleu moyen rappellent la mode « rétro années 60 » des illustrations vectorielles. Ce qui
  la tient : encre de nuit franchement bleue, plateau vert-de-gris, rouge réservé au blocage, aucun violet ni corail.
  À ne pas réchauffer vers l'orange.
- **Composants 1** : étiquette, pancarte sur piquet, feuille d'exposition, carton d'intertitre.
- **Images 2** : l'aplat sans contour est le terrain du Corporate Memphis. Ce qui l'en sépare : grosse tête
  (environ 40 % de la hauteur) et membres courts et raides, trait encre présent, couleur hors registre, visages
  aux couleurs de la palette. Tenir ces quatre règles, sinon la piste bascule.
- **Mouvement, texte 1** : un seul mouvement (le recalage), pose à pose, déclenché par un changement réel.
- **Clichés cartoon** : réussi sur les cinq points ; le risque Memphis est le seul à surveiller.
- **Test du masque** : réussi. On lit un décor de dessin animé d'auteur, une usine en coupe ; pas un SaaS.

## Accessibilité vérifiée sur les 2 planches (garde-fou du skill)
- Contrastes calculés dans `da.md` : textes ≥ 4,5:1, formes d'état ≥ 3:1. Les plus serrés : bleu de chauffe sur
  bleu de case 4,80 (piste 4, liens et focus) ; ardoise sur plateau 4,80 et rouge sur plateau 4,25, graphique
  seulement (piste 5). Interdits écrits : jaune sur papier sans cerne (piste 4), texte blanc sur bleu de champ et
  mur rouge sans contour encre sur l'ocre ou le bleu (piste 5).
- L'état est porté par la pose, le mot écrit et la forme de l'étiquette ; le dessin est `aria-hidden`, le nom
  accessible du bouton est le texte. Aucune information par la seule couleur, aucune par le seul dessin.
- Focus visible 3 px, lien d'évitement, boutons natifs, `<dialog>` fermable par Échap avec retour du focus,
  `role="log"`, pause avec compteur, filtres combinables, annonce `aria-live` des changements d'état.
- `prefers-reduced-motion` coupe transitions et animations. Aucun spinner, aucun squelette pulsant : le chargement
  se dessine en cases (piste 4) ou en morceaux de décor (piste 5) qui se remplissent.
- « À garder » respecté : raison au format constant, lien direct PR ou ticket, retour à la vue d'ensemble sans
  perdre les filtres, heure absolue sur chaque ligne.

## Limites du contrôle (version 2)
- Pas de rendu à l'écran : position des têtes et des objets, débordement de la bulle bloquée (piste 4) et
  lisibilité du hors-registre à 120 px (piste 5) à vérifier dans un navigateur.
- Contrôle fait par l'auteur : la piste retenue repasse au gardien-originalite avant toute maquette.

---

# Version 3 : piste 6, L'usine en coupe (contrôle du 18 décembre)

- **Contrôle appliqué par** : directeur-artistique, skill `controle-originalite`, sans sous-agent (consigne de la Direction).
- **Références** : `benchmark.md` « À éviter », clichés de `da-anti-template`, calibration de `frontend-design`, et
  **la référence d'Anthony** (capture d'une vidéo d'un autre créateur : bureau isométrique en pixel art sur une île
  flottante, ciel lavande et rose, pièces pastel en damier, étiquettes en pastille, bulles blanches arrondies, café,
  salle de réunion, arbres sur gazon). Capture non versée au dépôt.
- **Méthode** : plan d'abord, puis lecture du code de `piste-6.html`. Pas de capture possible ici : rendu à vérifier
  dans un navigateur.

## Écartés au stade du plan (non notés, jamais codés)
- **Île flottante, nuages, ciel en dégradé** : c'est la signature de la référence ; la garder aurait donné 4 en mise en page.
  Remplacée par une cour dallée qui déborde de la scène et devient le fond de la page.
- **Pièces en damier de couleurs vives** : l'organisation et la palette de la référence. Remplacées par le circuit en U
  autour d'un convoyeur et par des matières de sol.
- **Press Start 2P** pour tout le texte : réflexe du genre « pixel », illisible en petit. Remplacée par Pixelify Sans en
  titres seulement et Overpass pour le texte.
- **Sol qui change de couleur selon le projet** (idée proposée par la Direction) : ne montre qu'un projet à la fois et
  reprendrait des aplats colorés. Remplacé par la caisse du projet sur le convoyeur.

## Grille 1 : contre le benchmark et les clichés (seuil habituel)
| Axe | Note | Justification |
| --- | --- | --- |
| Mise en page | 1 | Scène bord à bord sans cadre, plan en U qui suit le circuit ; ni barre latérale, ni KPI, ni kanban, ni arbre. |
| Typographie | 2 | Une police pixel pour les titres est le choix attendu du genre ; on a écarté Press Start 2P, on ne l'utilise qu'en titre, et Overpass (signalisation routière) porte le texte. |
| Palette | 1 | Dalle gris-vert, brique, papier ; 3 couleurs de signal réservées aux états. Ni fond quasi noir et accent unique, ni crème et terracotta, ni violet. |
| Composants | 1 | Plaques émaillées, bulles entaillées, pointeuse, guichet, convoyeur et caisse, bords pixel crénelés. |
| Images, icônes | 2 | 11 personnages et le décor dessinés pour le projet ; le pixel art isométrique reste un genre connu (jeux de gestion). |
| Mouvement, texte | 1 | Un seul mouvement signature (le trajet), déclenché par un vrai changement ; un hochement de 2 px au travail. Textes concrets. |
| **Total** | **8/30** | **Accepté** |

## Grille 2 : contre la référence d'Anthony (règle de la Direction : palette et composition ≤ 3)
| Axe | Note | Ce qui est commun | Ce qui sépare |
| --- | --- | --- | --- |
| **Composition** (mise en page) | **3** | Vue isométrique plongeante d'un bâtiment en coupe à murs bas, pièces par service, personnages à leur poste, plaques de nom, bulles. C'est le style demandé. | Pas d'île ni de ciel : le bâtiment est posé dans une cour qui déborde de l'écran. Plan en U dans l'ordre du circuit, numéroté, autour d'un convoyeur et de la caisse du projet. Tour de contrôle sur pilotis. Bureau d'Anthony dehors avec chemin jaune et file d'attente. Panneaux d'information sous la scène dans le même langage pixel. |
| **Palette** | **1** | Des arbres verts. | Aucune lavande, aucun rose, aucun pastel ; pas de ciel. Pièces distinguées par la matière, pas par la couleur. Couleur réservée aux 3 états. Brique et dalles au lieu des murs blancs et du gazon. |
| Typographie | 2 | Petites étiquettes de nom de pièce. | Police pixel en titre, grotesque de signalisation en texte ; aucun sérif (la vidéo en superpose un). |
| Composants | 2 | Bulle d'action avec nom de l'agent ; étiquette de pièce. | Bulle entaillée à queue en escalier, rouge pour le blocage ; plaque avec résumé d'état ; pointeuse, guichet, voyant, caisse. |
| Images | 3 | Pixel art, petits personnages à leur bureau, arbres. | Accessoire et couleur de pôle par agent, poses par état, cantine, tour, guérite, convoyeur. |
| Mouvement, texte | 1 | (Inconnu sur la capture.) | Le trajet case par case ; bulles à la première personne. |
| **Total** | **12/30** | | **Conforme** : palette 1 et composition 3, sous le plafond de 3 fixé par la Direction. Le total dépasse 10 et c'est attendu : Anthony a demandé ce style. |

**Test du masque** : réussi. Sans le nom, on lit une usine de brique, avec une chaîne, une cantine, une tour de
contrôle et une guérite au bout d'un chemin jaune ; on devine l'avancée d'un projet. Personne ne la prend pour un
moniteur d'agents SaaS. Mis côte à côte avec la référence, on voit le même genre (bureau pixel isométrique) mais pas
le même lieu : ni île, ni ciel, ni damier pastel.

**Cliché émergent à surveiller** : le « QG d'agents IA en pixel art isométrique » devient un genre à part entière (la
référence en est un exemple). Ce qui tient la piste hors du gabarit, et ne doit pas être perdu en maquette : le plan
qui suit le circuit, la caisse, le bureau d'Anthony et sa file, la palette sans pastels, la cour sans île.

## Accessibilité vérifiée sur la planche (garde-fou du skill)
- Contrastes calculés dans `da.md` : textes ≥ 4,5:1 (le plus serré : papier sur dalle 4,92 pour le bandeau et la légende).
  La fonte sur la dalle (2,79) et le jaune sur la dalle (2,91) ne portent jamais seuls une information : chaque état a son mot
  écrit sur papier (plaque, bulle, pointeuse, panneau « Bloqué » rouge sur papier à 5,69).
- L'état est porté par le lieu, la pose, le signal (écran, dossier, panneau) et le texte ; la couleur vient en dernier.
- Chaque personnage est un élément focusable (`tabindex="0"`, `role="button"`, nom accessible complet : nom, pôle, état,
  heure, tâche), ouvrable par Entrée ou Espace ; anneau de focus fonte 3 px doublé de papier 6 px. Le décor est `aria-hidden`.
  La pointeuse donne le même contenu en tableau, avec des boutons natifs.
- Lien d'évitement vers les demandes, `<dialog>` fermable par Échap avec retour du focus, `role="log"`, pause avec compteur,
  filtres combinables, annonce `aria-live` des changements, heure absolue sur chaque ligne.
- `prefers-reduced-motion` coupe le trajet (saut direct), le hochement et l'ouverture de bulle. Ni spinner ni squelette.
- « À garder » respecté : raison au format constant, lien direct PR ou ticket, aucun bouton « Valider », retour à la vue
  d'ensemble sans perdre les filtres.

## Limites du contrôle (version 3)
- Pas de rendu à l'écran : positions des bulles et des plaques calculées à la main sur la grille isométrique, à vérifier
  dans un navigateur (chevauchements, taille réelle de Pixelify Sans dans les plaques, lisibilité des personnages).
- Contrôle fait par l'auteur, sans sous-agent : la piste repasse au gardien-originalite avant toute maquette, avec la
  capture de référence sous les yeux.

## Version 3, maquettes (contrôle du 18 décembre, après le choix d'Anthony)
- **Contrôle appliqué par** : directeur-artistique, skill `controle-originalite`, sans sous-agent (consigne de la Direction).
  Objets : `maquettes.md`, `tokens.json`, `sprites.md`, corrections de `piste-6.html`. Pas de rendu navigateur possible ici.
- **Risques de gabarit repérés et écartés dans les maquettes** :
  | Écran | Gabarit réflexe | Ce que fait la maquette |
  | --- | --- | --- |
  | Connexion | carte blanche centrée sur fond flou, logo au-dessus, 6 cases pour le code | cour dallée, guérite fermée en pixel art, un seul champ de code |
  | Fiche agent | tiroir latéral avec avatar rond et onglets | dialogue crénelé, personnage agrandi dans sa pose, liste de définitions |
  | Tokens | carte KPI avec courbe | nombres dans des phrases et un tableau, période écrite |
  | Chargement, vide | squelettes pulsants, illustration générique | agents qui pointent, bâtiment vide, image figée et grisée |
  | Projets | kanban ou barre de progression | caisse sur le convoyeur, frise en liste ordonnée |
- **Notes** : la grille 1 reste à 8/30 et la grille 2 à 12/30 (palette 1, composition 3). Les ajustements (tailles, positions de
  bulles et de plaques) ne changent ni la composition ni la palette. **Accepté.**
- **Reste à faire** : passage du gardien-originalite lui-même, avec la capture de référence, sur le premier rendu de l'Ingénierie.

## Proposition pour `da-anti-template`, version 3 (par pull request relue, skill `retrospective`)
Ajouter aux clichés à surveiller : « QG d'agents en pixel art isométrique sur île flottante (ciel pastel, pièces en damier
de couleurs vives) ». Ajouter à la méthode : « Quand le client envoie une référence, la noter comme point de comparaison
dans le contrôle d'originalité, avec un plafond sur palette et composition. »

## Proposition pour `da-anti-template`, version 2 (par pull request relue, skill `retrospective`)
Ajouter aux clichés interdits : « Cartoon par défaut : BD à trame et onomatopées, Corporate Memphis, animaux-mascottes
à métier, avatars ronds, robots 3D ». Ajouter aux garde-fous : « Une source célèbre (ligne claire, studio connu) :
emprunter la grammaire, jamais un personnage ou un signe reconnaissable. »

## Proposition pour `da-anti-template`, version 1 (par pull request relue, skill `retrospective`)
Ajouter aux clichés interdits : « Organigramme ou équipe d'agents dessiné en arbre ou en graphe de nœuds
reliés, y compris sous une métaphore hors secteur (synoptique, circuit, arbre généalogique). »
