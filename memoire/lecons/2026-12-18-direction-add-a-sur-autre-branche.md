# Leçon : `git add -A` après changement de branche a commité des fichiers locaux

- **Date** : 2026-12-18
- **Pôle et agent** : Direction (orchestrateur)
- **Projet** : tableau-de-bord / rétrospective

## Symptôme
Sur une branche partie de `main`, `git add -A` a commité et poussé 55 000 fichiers de `apps/tableau-de-bord/`
(node_modules, .next, .data), dont la clé privée du relais de démo et le secret TOTP du compte de démo (fictifs, locaux).

## Cause
Le `.gitignore` de l'app n'existe que sur la branche du pilote ; sur `main`, rien n'ignorait ces dossiers.

## Correctif
Commit refait avec les seuls fichiers voulus et poussé en force sur la branche (créée une minute avant). Les secrets
de démo exposés sont considérés comme brûlés : ne jamais les réutiliser, les régénérer. Ajout d'un `.gitignore` racine.

## Règle à retenir
Toujours `git add` des chemins nommés, jamais `-A`, et relire `git diff --cached --stat` avant de commiter.
