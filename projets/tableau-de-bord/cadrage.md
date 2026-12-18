# Cadrage : tableau de bord des agents

- **Date** : 2026-12-18 — **Client** : Anthony (usage interne) — **Plateforme** : web (desktop d'abord)
- **Risque** : moyen (compte unique, double authentification, flux d'événements entrant). Pas de donnée personnelle de client.

## Objectif
Web app privée où Anthony voit en direct ce que font les agents de l'usine et ce qui attend sa validation.
C'est aussi le premier projet de l'usine : il teste le circuit complet.

## Périmètre v1
- Organigramme vivant : Direction, 6 pôles, agents, état (au repos, au travail, bloqué, en attente de validation),
  tokens consommés par agent et par projet ; clic sur un agent = tâche en cours et dernières actions.
- Fil d'activité en direct : tâche démarrée, outil utilisé, livrable produit, veto, leçon ou procédure écrite ;
  filtres par pôle, projet, type.
- Validations : points d'étape de l'orchestrateur et mises en ligne en attente, liens vers PR et tickets.
- Projets : liste, étape du circuit, historique.
- Connexion : un seul utilisateur, double authentification.

## Sources de données
Hooks Claude Code (démarrage, outil, fin de tâche) qui appellent l'API ; Linear et GitHub en complément.
Événements signés (HMAC), validés (Zod), limités en débit ; aucun secret ni contenu de fichier transmis.
Diffusion temps réel par Server-Sent Events. Événements conservés 90 jours.

## Décisions d'Anthony
Conservation 90 jours ; alertes par notification dans Claude ; hébergement OVHcloud (machine non commandée : local d'abord).

## Hors périmètre v1
Ordres aux agents depuis l'écran, validation en un clic, version mobile dédiée, plusieurs utilisateurs.

## Critères de réussite
État d'un agent visible en moins de 2 s ; DA validée par le gardien-originalite et non confondable avec un
tableau de bord connu ; aucune faille haute ou critique ; chaque pôle intervenu avec son livrable ; leçons notées.
