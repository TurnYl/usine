---
name: design-tokens
description: À utiliser par le pôle Design une fois la DA choisie par Anthony. Traduit la DA en tokens (couleurs, typographie, espacements, rayons, ombres, mouvements) et en thème Tailwind propre au projet.
---

# Design tokens

## Livrables
- `projets/<projet>/design/tokens.json` : source de vérité.
- `app/styles/tokens.css` (variables CSS) et la config du thème Tailwind générés à partir de ce fichier.

## Structure
- **Primitives** : valeurs brutes (`color.sable.200`, `space.4`, `font.titre`).
- **Sémantiques** : rôles (`color.fond`, `color.texte`, `color.action`, `color.danger`, `radius.carte`).
  Les composants n'utilisent que les sémantiques.
- Thème sombre : mêmes sémantiques, autres primitives, si le brief le demande.

## Règles
- Contraste vérifié pour chaque couple texte / fond utilisé : AA minimum (4,5:1 texte, 3:1 grands titres et icônes).
- Échelle typographique explicite (ratio choisi et nommé), 6 tailles maximum.
- Espacements sur une échelle (4 ou 8), pas de valeurs isolées.
- Rayons et ombres différenciés selon la hiérarchie, jamais une valeur unique partout.
- Mouvement : durées et courbes nommées ; respecter `prefers-reduced-motion`.
- Aucune valeur de couleur ou de taille en dur dans les composants : la revue la refuse.
