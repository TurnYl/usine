# Brief : tableau de bord des agents

- **Date** : 2026-12-18 — **Auteur** : chef-produit — **Entrées** : `cadrage.md`, `benchmark.md`

## 1. Problème
Anthony pilote une usine d'agents (Direction, 6 pôles, sous-agents) sans vue d'ensemble de leur activité.
Aujourd'hui il reconstitue l'état en lisant des passations, des PR et des tickets épars, et peut rater un
blocage ou une mise en ligne qui attend son accord. Il lui faut un écran privé qui montre en direct qui fait
quoi, ce qui bloque et ce qui attend sa décision.

## 2. Persona : Anthony
- **Objectif** : savoir en un coup d'œil si l'usine avance, où elle bloque et ce qu'il doit valider.
- **Contexte** : ordinateur de bureau, écran ouvert en continu pendant qu'un projet tourne ; coups d'œil
  courts entre deux tâches, plus une revue posée en fin de journée.
- **Frustration** : découvrir trop tard qu'un agent est bloqué ou qu'une validation attend depuis des heures.

## 3. Ton et personnalité (entrée de la DA)
> Mis à jour le 18 décembre après le choix d'Anthony (directeur-artistique). La version précédente classait « ludique »
> à fuir sans l'accord d'Anthony : voir `memoire/lecons/2026-12-18-produit-gout-classe-a-eviter.md`.

- **Style validé** : piste 6 « L'usine en coupe » (`design/da.md`, Version 3 ; `design/piste-6.html`), choisie par Anthony le
  18 décembre (« Parfait ! J'adore ! ») : une usine de brique en isométrie et en pixel art, une pièce par pôle dans l'ordre du
  circuit, des personnages à leur poste, des bulles, le bureau d'Anthony au bout d'un chemin jaune.
- **À évoquer** : atelier, sérénité, précision, et des personnages qui travaillent (un par agent, reconnaissable).
- **Ludique : voulu, n'est plus à fuir.** Le dessin est ludique, l'information reste exacte et sobre : pas de gag, pas de score,
  pas de récompense, et chaque état est aussi écrit en toutes lettres.
- **À fuir** : cockpit SaaS, néon, cartoon générique (confettis, mascotte unique, avatars ronds), et ce qui ferait copier la
  référence d'Anthony (île flottante, ciel lavande, pièces pastel en damier).

## 4. Parcours clés
**P1 — Coup d'œil** : 1. Ouvrir l'écran (session active). 2. Voir l'état de chaque agent dans l'organigramme.
3. Repérer les agents bloqués ou en attente. 4. Cliquer sur l'un d'eux. 5. Lire sa tâche et ses dernières actions.

**P2 — Validation** : 1. Recevoir une notification dans Claude. 2. Ouvrir la section Validations.
3. Lire le point d'étape ou la mise en ligne en attente. 4. Suivre le lien vers la PR ou le ticket.
5. Valider hors de l'écran (dans la PR ou par écrit) ; l'élément quitte la liste à réception de l'événement.

**P3 — Revue du soir** : 1. Ouvrir le fil d'activité. 2. Filtrer par projet puis par type (veto, leçon,
livrable). 3. Ouvrir la fiche projet : étape du circuit et historique. 4. Consulter les tokens par agent et projet.

## 5. User stories et critères d'acceptation
**US1 — Connexion.** En tant qu'Anthony, je veux me connecter avec un mot de passe et un second facteur pour que personne d'autre ne voie l'usine.
- Given un compte avec second facteur actif, When je saisis un mot de passe correct sans second facteur valide, Then l'accès est refusé et aucune donnée n'est affichée.
- Given aucune session, When j'ouvre une URL interne, Then je suis redirigé vers la connexion.
- Given 5 échecs successifs, When je tente une 6e connexion, Then la tentative est temporairement bloquée.

**US2 — Organigramme vivant.** En tant qu'Anthony, je veux voir l'état de chaque agent pour savoir qui travaille et qui bloque.
- Given un événement « tâche démarrée » reçu pour un agent, When l'écran est ouvert, Then son état passe à « au travail » en moins de 2 s.
- Given les 4 états (au repos, au travail, bloqué, en attente de validation), When je les affiche, Then chacun est distinguable sans la couleur (texte ou forme), vérifié par un test d'accessibilité.
- Given la structure de l'usine, When l'organigramme s'affiche, Then la Direction, les 6 pôles et tous leurs agents déclarés sont présents.

**US3 — Détail d'un agent.** En tant qu'Anthony, je veux cliquer sur un agent pour voir sa tâche en cours et ses dernières actions.
- Given un agent au travail, When je clique dessus, Then je vois sa tâche en cours, son projet et ses 10 dernières actions horodatées.
- Given le détail ouvert, When je reviens à l'organigramme, Then les filtres précédents sont conservés.

**US4 — Fil d'activité.** En tant qu'Anthony, je veux un fil des événements filtrable pour suivre ce qui se passe.
- Given un événement accepté par l'API, When il arrive, Then il apparaît en tête du fil en moins de 2 s.
- Given les filtres pôle = Sécurité et type = veto, When je les applique, Then seuls les vetos du pôle Sécurité s'affichent.
- Given le fil en pause, When de nouveaux événements arrivent, Then ils ne s'insèrent pas et un compteur indique leur nombre.

**US5 — Validations en attente.** En tant qu'Anthony, je veux la liste de ce qui attend mon accord pour ne rien laisser en suspens.
- Given une mise en ligne en attente, When j'ouvre Validations, Then je vois le projet, la date de la demande et un lien vers la PR ou le ticket.
- Given une nouvelle demande de validation, When elle est reçue, Then une notification part vers Claude.
- Given l'écran, When je cherche un bouton pour valider ou donner un ordre, Then il n'en existe aucun (hors périmètre).

**US6 — Suivi des projets.** En tant qu'Anthony, je veux voir chaque projet, son étape et son historique.
- Given un projet actif, When j'ouvre sa fiche, Then je vois l'étape courante du circuit et la liste datée des étapes franchies.

**US7 — Tokens consommés.** En tant qu'Anthony, je veux les tokens par agent et par projet pour maîtriser la dépense.
- Given des événements portant un nombre de tokens, When j'ouvre un agent ou un projet, Then le total affiché égale la somme des événements sur la période (vérifié sur un jeu d'essai).

**US8 — Événements sûrs.** En tant qu'Anthony, je veux que seuls des événements authentiques et propres soient acceptés pour que l'écran dise vrai.
- Given un événement à signature invalide ou au format non conforme, When il est envoyé, Then il est rejeté et n'apparaît nulle part.
- Given un émetteur dépassant la limite de débit, When il envoie encore, Then les événements excédentaires sont refusés.
- Given un événement de plus de 90 jours, When la purge s'exécute, Then il n'est plus consultable.

## 6. Données personnelles
| Donnée | Pourquoi | Durée |
| --- | --- | --- |
| Identifiant de connexion d'Anthony (adresse e-mail) | Ouvrir le compte unique | Tant que le compte existe |
| Mot de passe (stocké haché) et secret du second facteur | Authentifier | Tant que le compte existe ; renouvelés à la demande |
| Session (jeton, date, adresse IP, navigateur) | Maintenir et sécuriser la connexion | Durée de la session ; journal de connexion 90 jours |
| Événements d'agents (aucune donnée de client attendue) | Fil, états, historique | 90 jours |

Point d'attention : les titres de PR ou de tickets venant de GitHub et Linear peuvent contenir un nom de
client. Ne conserver que l'identifiant et le lien, pas le titre complet, sauf décision contraire de la Sécurité.

## 7. Hors périmètre v1
Ordres aux agents depuis l'écran ; validation en un clic ; version mobile dédiée ; plusieurs utilisateurs ;
transmission de contenu de fichier ou de secret ; conservation au-delà de 90 jours.

## 8. Mesure du succès
1. État d'un agent à jour en moins de 2 s après l'événement (95 % des cas mesurés).
2. 0 validation découverte en retard par Anthony sur la durée du pilote.
3. DA validée par le gardien-originalite : non confondable avec les références du benchmark.
