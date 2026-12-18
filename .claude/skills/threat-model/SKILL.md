---
name: threat-model
description: À utiliser par le pôle Sécurité dès que les parcours d'un projet sont dessinés, et à chaque nouveau parcours. Liste les menaces par parcours avec la méthode STRIDE et en tire les exigences pour l'Ingénierie.
---

# Modèle de menaces

## Entrées
Brief (données personnelles, rôles), parcours du Design, architecture si elle existe.

## Méthode
1. **Schéma** : acteurs, composants (navigateur, serveur, base, services tiers), flux de données,
   et frontières de confiance (là où une donnée passe d'un acteur moins sûr à un plus sûr).
2. **Actifs** : ce qui a de la valeur (comptes, données personnelles, paiements, secrets, réputation).
3. **STRIDE** pour chaque flux qui traverse une frontière :
   Usurpation, Altération, Répudiation, Divulgation, Déni de service, Élévation de privilèges.
4. **Note** : probabilité × impact → critique, haute, moyenne, basse.
5. **Exigences** : pour chaque menace haute ou critique, une exigence testable pour l'Ingénierie
   (ex. « toute route /api/projets vérifie que l'utilisateur possède le projet » + test associé).

## Livrable : `projets/<projet>/securite/menaces.md`
Tableau : parcours, menace, catégorie STRIDE, gravité, exigence, test de vérification.

## Points à toujours vérifier
Contrôle d'accès objet par objet, injection, XSS, CSRF, téléversement de fichiers, redirections ouvertes,
SSRF sur toute URL fournie par l'utilisateur, secrets côté client, journaux contenant des données personnelles.
