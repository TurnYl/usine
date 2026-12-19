---
name: point-orchestrateur
description: À utiliser par la Direction après le brief, après le choix de DA, avant toute mise en ligne, ou dès qu'un risque ou un veto bloque un projet. Rédige un point d'étape court pour Anthony et dit ce qu'il doit valider.
---

# Point d'étape à Anthony

Aux étapes clés, le point suit une réunion CAB (skill `reunion-cab`) : « Décidé » reprend son relevé.

Format fixe, 5 lignes, en français simple :

```
Projet : <nom> — étape <n>/7 (<nom de l'étape>)
Fait : <ce qui est terminé, avec le lien du livrable>
Décidé : <choix pris et pourquoi, une phrase>
Risques : <ce qui peut déraper, ou « aucun »>
À valider par vous : <question précise, ou « rien, pour information »>
```

## Règles
- Une mise en ligne exige la phrase « À valider par vous : mise en ligne de <projet> en production ».
  Sans réponse écrite positive d'Anthony, rien ne part.
- Citer les pull requests d'amélioration de l'usine ouvertes depuis le dernier point.
- Pas de jargon : « faille de sécurité grave » plutôt que « CVE critique ».
- Envoyer par notification dans Claude (choix d'Anthony), et copier le point dans `projets/<projet>/points.md`.
