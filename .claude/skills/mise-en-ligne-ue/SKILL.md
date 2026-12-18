---
name: mise-en-ligne-ue
description: À utiliser par le pôle Mise en ligne, uniquement après l'accord écrit d'Anthony. Déploie sur OVHcloud en environnement de test puis en production, avec sauvegardes, alertes et plan de retour arrière.
---

# Mise en ligne (OVHcloud, UE)

## Préalables bloquants
- Accord écrit d'Anthony pour ce projet et cette version (citer le message).
- Porte qualité : passe. Audit sécurité : aucune faille haute ou critique. Checklist RGPD jointe si données personnelles.
- Machine OVHcloud disponible. À ce jour elle n'est pas commandée : s'arrêter et le signaler à la Direction.

## Étapes
1. **Test** : déployer la version sur l'environnement de test ; lancer les parcours Playwright et un scan OWASP ZAP.
2. **Vérifier** : HTTPS valide, en-têtes de sécurité, variables d'environnement présentes, migrations de base appliquées.
3. **Sauvegarde** : sauvegarde de la base avant migration, restauration testée au moins une fois par projet.
4. **Production** : même artefact que le test (pas de rebuild), migrations, puis bascule.
5. **Surveiller 30 minutes** : erreurs (Sentry), disponibilité, temps de réponse.
6. **Retour arrière** écrit avant la bascule : commande exacte pour revenir à la version précédente.

## Rapport : `projets/<projet>/ops/deploiement-<date>.md`
Version, accord d'Anthony cité, contrôles passés, heure de bascule, état après 30 minutes.

## À la deuxième mise en ligne
Transformer ce skill en procédure détaillée avec les commandes réelles du serveur.
