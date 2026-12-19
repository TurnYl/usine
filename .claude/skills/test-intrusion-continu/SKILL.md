---
name: test-intrusion-continu
description: À utiliser par le pôle Sécurité et ses deux pentesteurs. Teste l'intrusion d'une app en continu (à chaque PR, chaque semaine, avant mise en ligne), écrit le rapport d'audit et transmet un correctif par faille à l'Ingénierie.
---

# Test d'intrusion continu

Piloté par `responsable-securite`, mené par `pentesteur-applicatif` et `pentesteur-systeme` en parallèle.

## Quand
| Déclencheur | Portée | Qui |
| --- | --- | --- |
| PR qui touche `apps/**` | Seulement la surface modifiée et ses voisins | Le pentesteur de la surface touchée |
| Chaque semaine (tâche planifiée) | Campagne complète sur la dernière version de `main` | Les deux |
| Avant toute mise en ligne | Campagne complète sur l'environnement de test | Les deux, avec ZAP actif |
| Correctif fusionné | Contre-test de la faille corrigée | Celui qui l'a trouvée |

## Étape zéro de la campagne hebdomadaire (contrôle gratuit, avant toute lecture)
Pour chaque projet qui a un `securite/perimetre.md` : prendre la date du dernier rapport de `securite/pentest/`
(nom `AAAA-MM-JJ-…`), puis `git log --since=<date> --oneline -- apps/<projet> projets/<projet>/securite/exigences.md`.
Rien de nouveau : ne pas tester ce projet. Aucun projet à tester : s'arrêter et répondre « rien de nouveau à tester ».
Sinon, viser d'abord ce qui a changé depuis le dernier rapport, et ne tester le reste qu'en survol.

## 0. Périmètre (une fois par projet, à garder à jour)
`projets/<projet>/securite/perimetre.md` : cibles autorisées (adresses, ports, comptes fictifs), cibles interdites
(production, services tiers, vraies données), horaires, et le contact qui peut tout arrêter (le responsable-securite).
Sans ce fichier, la seule cible permise est l'app lancée sur `127.0.0.1` avec la démonstration fictive.

## 1. Préparer
- Lire `apps/<projet>/CARTE.md`, `exigences.md`, le dernier rapport de `pentest/`, puis seulement les menaces et
  le code des parties qui ont changé.
- Lire le résultat de la CI du commit testé (`gh api`) : ne pas relancer ce qu'elle a déjà vérifié (lint, tests, ZAP baseline, OSV, Semgrep).
- Outils absents (`gitleaks`, `osv-scanner`, `semgrep`) : lancer `bash outils/installer-outils-securite.sh`.
- Reconstruire avant de tester (leçon `ingenierie-e2e-sur-build-perimee`) et lancer l'app sur données fictives.
- Choisir les attaques : chaque menace haute ou critique du modèle, chaque exigence bloquante, plus ce qui a
  changé depuis le dernier rapport. Viser l'exigence, pas seulement le scanner.

## 2. Attaquer
- Une attaque = hypothèse, commande ou script rejouable, résultat attendu, résultat obtenu.
- Garder les scripts jetables hors du dépôt ; ne recopier dans le rapport que la commande minimale.
- Ne jamais laisser de compte, de fichier ou de processus derrière soi.

## 3. Rapport d'audit
`projets/<projet>/securite/pentest/AAAA-MM-JJ-<portée>.md`, un tableau par faille :
| Champ | Contenu |
| --- | --- |
| Id | `P-<n>` (suite continue sur le projet) |
| Gravité | critique, haute, moyenne, basse (impact × facilité, justifiée en une ligne) |
| Preuve | commande ou étapes rejouables, sans secret réel |
| Exigence ou menace | `SEC-xx`, `Mxx`, ou « nouvelle » |
| Correctif proposé | fichier, ligne, diff suggéré ou règle précise |
| Test de non-régression | test Vitest ou Playwright à ajouter, nommé |
| Statut | ouverte, transmise, corrigée (PR n), contre-testée |
Finir par : ce qui a été testé sans rien trouver, ce qui n'a pas pu l'être et pourquoi.

## 4. Transmettre les correctifs
- Le responsable-securite relit, fusionne les doublons des deux pentesteurs et tranche la gravité.
- Il transmet au directeur-technique chaque correctif sous forme d'exigence (`SEC-xx` nouvelle ou révisée)
  avec le diff suggéré et le test à ajouter. Les pentesteurs ne touchent jamais au code.
- Haute ou critique : veto de la Sécurité sur la fusion et la mise en ligne jusqu'au contre-test.
- Moyenne : à corriger avant la prochaine mise en ligne. Basse : notée, corrigée au fil de l'eau.

## 5. Contre-tester et apprendre
- Chaque correctif fusionné est rejoué par le pentesteur qui a trouvé la faille, puis passé « contre-testée ».
- Une faille qui avait échappé à un audit ou un test précédent devient une leçon Sécurité.
- Une attaque refaite à chaque campagne devient un test automatique proposé à l'Ingénierie.
