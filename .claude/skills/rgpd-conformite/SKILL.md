---
name: rgpd-conformite
description: À utiliser par le responsable-conformite pour tout site qui traite des données personnelles, en priorité les sites clients. Produit le registre des traitements, la politique de confidentialité, les mentions légales et la checklist cookies.
---

# Conformité RGPD

Ce skill aide à préparer la conformité ; il ne remplace pas un juriste. Signaler à la Direction tout cas
sensible (données de santé, mineurs, profilage, transfert hors UE).

## 1. Registre des traitements : `projets/<projet>/conformite/registre.md`
Pour chaque traitement : finalité, base légale (contrat, consentement, intérêt légitime, obligation légale),
catégories de données, personnes concernées, destinataires, sous-traitants (hébergeur OVHcloud, e-mail, analytics),
durée de conservation, mesures de sécurité.

## 2. Principes à vérifier dans le produit
- Minimisation : ne collecter que ce qui sert une story du brief.
- Durées de conservation appliquées par le code (suppression ou anonymisation automatique).
- Droits : accès, rectification, effacement, portabilité, opposition, avec un moyen simple de les exercer.
- Sécurité : chiffrement en transit, mots de passe hachés, accès restreints, journalisation sans données inutiles.
- Hébergement et sauvegardes dans l'UE ; contrat de sous-traitance (DPA) avec chaque sous-traitant.

## 3. Cookies et traceurs
- Préférer des outils sans cookies de mesure (Plausible) : pas de bandeau nécessaire pour eux.
- Tout traceur non indispensable : consentement préalable, refus aussi simple qu'accepter, choix mémorisé 6 mois.

## 4. Textes
- Mentions légales : éditeur, directeur de publication, hébergeur (nom, adresse, téléphone).
- Politique de confidentialité : reprise lisible du registre, contact, droit de réclamation auprès de la CNIL.

## 5. Vérification finale
Checklist cochée dans `projets/<projet>/conformite/checklist.md`, jointe au point de mise en ligne.
