# 0005 Le pilote « tableau de bord » vit dans le dépôt de l'usine

- **Date** : 2026-12-18
- **Décidé par** : directeur-technique, sur consigne de la Direction (à confirmer par Anthony)

## Contexte
La stack (0002) et le skill `nouveau-projet` prévoient un dépôt par application. L'Ingénierie ne peut pas créer de
dépôt GitHub depuis son poste de travail : le pilote a été construit dans `apps/tableau-de-bord/` du dépôt de l'usine.

## Décision
- L'application vit dans `apps/tableau-de-bord/`, avec son propre `package.json`, son verrou pnpm et sa CI
  (`.github/workflows/tableau-de-bord.yml`, déclenchée seulement par ce dossier).
- Rien dans l'application ne lit le reste du dépôt à l'exécution ; seuls deux scripts de génération lisent
  `projets/tableau-de-bord/design/` (tokens et décor de la scène), et un test vérifie la table des agents contre
  `.claude/agents/`.
- v1 construite et testée sur **données fictives** uniquement (démonstration par le relais, `pnpm demo`) ; le
  déploiement réel (compte Windows séparé ou serveur OVHcloud) attend le choix d'Anthony.

## Conséquences
- Les PR du pilote touchent le même dépôt que les agents et les skills : relecture attentive du périmètre de chaque PR.
- Sortie prévue : quand un dépôt dédié sera créé, déplacer `apps/tableau-de-bord/` avec son historique
  (`git filter-repo --subdirectory-filter`), la CI et Dependabot.
- Le hook et le relais réels ne s'installent jamais depuis ce dossier : copie vers `/opt/usine/` (ou
  `C:\Program Files\Usine\`) avec comparaison d'empreinte (SEC-25), par le pôle Mise en ligne.
