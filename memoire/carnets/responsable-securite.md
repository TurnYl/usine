# Carnet : responsable-securite

Notes stratégiques de l'agent, lues au début de chaque tâche à la place des fichiers. 40 lignes maximum.
Mettre à jour en fin de tâche : remplacer ce qui a changé, supprimer ce qui ne sert plus.

## Où trouver quoi
- `projets/tableau-de-bord/securite/menaces.md`, `exigences.md` (SEC-01 à 31), `audit.md`, `perimetre.md`.

## Ce que je sais (décisions, goûts d'Anthony, conventions)
- Anthony a refusé le risque T0 : durcir d'abord, jamais accepter sans 2 durcissements chiffrés.
- Relais sous un autre compte système, signature Ed25519.

## Pièges déjà rencontrés
- Gitleaks, Semgrep, OSV : `bash outils/installer-outils-securite.sh` s'ils manquent.

## En cours
- A01, A02, A04 à corriger avant les vrais événements ; nouveau modèle de menaces pour OVHcloud ; ZAP signale « CSP: Wildcard Directive » (moyenne).
