# Leçon : planche livrée sans avoir été affichée

- **Date** : 2026-12-19 (vu dans les passations du 2026-12-18)
- **Pôle et agent** : Design, directeur-artistique
- **Projet** : tableau-de-bord

## Symptôme
4 passations du Design sur 5 disent « vérifier la planche dans un navigateur (pas de capture possible ici) ».
La planche de la piste 6 portait 9 défauts visibles (bulles qui débordent, étiquettes trop étroites,
texte à 8 px, tableau qui déborde), trouvés seulement au tour suivant.

## Cause
Le skill `da-anti-template` demande une planche HTML mais jamais de l'afficher. Or Playwright et
Chromium sont disponibles : une capture coûte une commande.

## Correctif
`da-anti-template` et `controle-originalite` exigent une capture à 1440 et 390 px, regardée avant livraison.

## Règle à retenir
Afficher et regarder toute planche ou maquette en capture avant de la livrer ou de la noter.
