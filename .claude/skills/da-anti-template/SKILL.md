---
name: da-anti-template
description: À utiliser par le pôle Design pour créer les directions artistiques d'un projet à partir du brief et du benchmark. Produit 3 pistes contrastées qui ne ressemblent ni aux concurrents ni aux templates courants.
---

# Direction artistique anti-template

## Entrées
- `projets/<projet>/brief.md` (cible, ton, contraintes).
- Benchmark du pôle Produit et sa liste « à éviter ».
- Section « Goûts visuels » du cadrage : elle l'emporte sur « à éviter » en cas de conflit.
- Projet d'Anthony : `memoire/anthony.md` (goûts et pistes déjà refusées).
- `memoire/registre-da.md` : les DA déjà livrées par l'usine, à ne pas répéter.

## Méthode
0. **Lire le skill `frontend-design`** (Anthropic) : sa méthode en deux passes et sa liste de calibration
   des rendus générés s'appliquent ici en plus des clichés ci-dessous.
1. **Extraire l'ADN** : 3 mots qui décrivent la personnalité du projet, et 3 mots qu'il ne doit surtout pas évoquer.
2. **Chercher hors du web** : pour chaque piste, une source d'inspiration non numérique
   (affiche, signalétique, édition, architecture, textile, packaging…). La nommer.
3. **Produire 3 pistes contrastées**. Chacune fixe :
   - palette (5 à 7 couleurs, avec rôle de chacune et contrastes AA vérifiés) ;
   - typographies (titre et texte ; jamais la police par défaut du système ou du framework) ;
   - grille et mise en page (au moins une rupture de grille assumée) ;
   - formes et composants signature (boutons, cartes, champs) ;
   - mouvement (une micro-interaction signature) ;
   - illustration ou image (style précis, pas de banque d'images générique).
4. **Passer chaque piste au `gardien-originalite`**. Une piste renvoyée est retravaillée ou remplacée.
5. **Afficher avant de livrer** : capturer chaque planche à 1440 et 390 px, regarder les captures,
   corriger débordements, chevauchements et textes trop petits, puis recapturer :
   `npx playwright screenshot --full-page --viewport-size "1440,900" file://<chemin>/piste-N.html piste-N-1440.png`
   (idem avec `"390,844"`). Les captures vont dans le dossier partagé du projet, pas dans le dépôt.
6. **Après le choix** : ajouter la DA retenue à `memoire/registre-da.md` (palette, polices, composition, source).
7. **Livrer** `projets/<projet>/design/da.md` : les 3 pistes, une planche HTML et ses captures par piste,
   et la recommandation du directeur artistique.
8. **Si toutes les pistes sont refusées** : ne pas relancer de pistes à l'aveugle. Demander d'abord une image
   de référence, puis la noter comme point de comparaison dans le contrôle d'originalité, avec un plafond
   de ressemblance sur palette et composition (inspirer, jamais copier).

## Clichés interdits (liste vivante : la rétrospective l'enrichit)
- Héros centré sur dégradé violet-bleu, titre géant + sous-titre gris + deux boutons.
- Grille de 3 cartes identiques à icône ronde.
- Inter, Roboto ou police système par défaut sans raison.
- Illustrations 3D « blob », personnages plats génériques, emoji en guise d'icônes.
- Carrousel de témoignages, logos clients en gris, « Trusted by ».
- Ombres douces partout et rayons de 12 px sur tout.
- Mode sombre néon par défaut pour faire « tech ».
- Organigramme ou équipe d'agents dessiné en arbre ou en graphe de nœuds reliés, même sous une métaphore
  hors secteur (synoptique, circuit, arbre généalogique).
- Cartoon par défaut : BD à trame et onomatopées, Corporate Memphis, animaux-mascottes à métier,
  avatars ronds, robots 3D.

## Clichés à surveiller (genres qui se répandent)
- QG d'agents en pixel art isométrique sur île flottante : ciel pastel, pièces en damier de couleurs vives.

## Garde-fous
- L'originalité ne passe jamais avant l'accessibilité : contraste AA, focus visible, tailles lisibles.
- Une piste doit rester réalisable avec la stack de référence et sans dégrader la performance.
- Une source célèbre (ligne claire, studio connu) : emprunter la grammaire, jamais un personnage ou un signe reconnaissable.
