# Usine Agent

Organisation d'agents qui conçoit, construit et met en ligne des applications web
(un peu de mobile et de desktop) pour Anthony et pour ses clients.
Priorités, dans l'ordre : sécurité, design original (ne ressembler à aucun autre site), UX/UI.

## Organisation
- Direction (`directeur-general`) → 6 chefs de pôle → sous-agents. 3 niveaux maximum.
- Pôles : Produit, Design, Ingénierie, Sécurité, Qualité, Mise en ligne. Fiches : `.claude/agents/`.
- Un sous-agent ne parle qu'à son chef. Un chef ne rend qu'un livrable écrit.
- Vetos : Sécurité (faille haute ou critique), Design (rendu générique), Qualité (test critique en échec).
- Anthony reçoit un point de l'orchestrateur sur les décisions importantes et valide chaque mise en ligne.
  Rien ne part en production sans son accord écrit.

## Mémoire : à lire avant d'agir (skill `memoire-usine`)
1. Lire son carnet `memoire/carnets/<agent>.md`, puis `memoire/INDEX.md` et seulement les notes utiles.
2. Une procédure existe pour la tâche ? La suivre au lieu de redécouvrir.
3. En fin de tâche : passation de 10 lignes dans `memoire/passations/`, et carnet mis à jour (40 lignes max).
4. Après un veto, un test échoué, un retour d'Anthony ou un retour arrière : écrire une leçon.
5. Une tâche faite deux fois devient une procédure.

## Économie de tokens
- Lire les index, jamais un dossier entier.
- Un chef lit la passation de son sous-agent, pas tout l'échange.
- Dans une app, lire `CARTE.md` avant de chercher. `node_modules` et rapports de test : seulement le fichier utile.
- Une règle d'économie bloque une tâche : passer outre, et le noter dans la passation (le cycle du lundi l'ajuste).
- Un contrôle vert en CI sur le même commit n'est jamais relancé : lire son résultat.
- Modèles : Opus pour la Direction et les chefs, Sonnet pour les sous-agents, Haiku pour les contrôles répétitifs.

## Stack de référence (détail : `memoire/decisions/0002-stack.md`)
TypeScript, Next.js, PostgreSQL + Drizzle, Better Auth, Zod, Tailwind + design system maison,
Expo (mobile), Tauri (desktop), hébergement OVHcloud (UE), Vitest, Playwright, axe-core, Lighthouse CI.

## Interdits
- Aucun secret, mot de passe, jeton ou donnée personnelle de client dans le dépôt ou la mémoire.
- Aucun kit d'interface prêt à l'emploi utilisé tel quel. Chaque projet a ses propres tokens de design.
- Aucune modification d'un agent ou d'un skill sans pull request relue (skill `retrospective`).
- Aucun déploiement en dehors du pôle Mise en ligne.
