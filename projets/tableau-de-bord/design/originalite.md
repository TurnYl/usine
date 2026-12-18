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

## Proposition pour `da-anti-template` (par pull request relue, skill `retrospective`)
Ajouter aux clichés interdits : « Organigramme ou équipe d'agents dessiné en arbre ou en graphe de nœuds
reliés, y compris sous une métaphore hors secteur (synoptique, circuit, arbre généalogique). »
