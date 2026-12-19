# 0006 Mode auto-apprentissage

- **Date** : 2026-12-19
- **Demandé par** : Anthony (« pour l'instant, lance l'usine en mode auto-apprentissage »)

## Décision
Tant qu'aucun projet ne tourne (le pilote attend le serveur OVHcloud), l'usine travaille sur elle-même.
- Un cycle par semaine, lancé automatiquement dans le cloud, sans le poste d'Anthony.
- Le cycle suit `memoire/procedures/cycle-auto-apprentissage.md` et ne fait que trois choses :
  traiter les leçons, écrire les procédures dues, faire le ménage de la mémoire.
- Chaque cycle livre au plus une pull request ; aucune fusion sans relecture d'Anthony.

## Limites
- Ne touche qu'à `memoire/`, `.claude/skills/`, `.claude/agents/`, `CLAUDE.md` et `README.md`.
- Jamais de code d'application, de vraies données, d'hébergement ni de déploiement.
- Aucune modification des `tools` d'un agent dans ce mode (elle demande la relecture de la Sécurité).
- Un cycle sans rien à corriger s'arrête après la lecture des index : pas de PR, pas de tokens gaspillés.

## Fin du mode
Dès qu'un projet redémarre (serveur OVHcloud livré ou nouvelle demande), la rétrospective reprend
son rythme normal (fin de projet, leçon vue deux fois, ménage mensuel) et le cycle hebdomadaire s'arrête.
