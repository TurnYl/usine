# Périmètre des tests d'intrusion : tableau-de-bord

Skill `test-intrusion-continu`, étape 0. Toute cible absente de cette liste est interdite.

## Autorisé
- L'app lancée depuis `apps/tableau-de-bord` sur `127.0.0.1:3000` (ou un autre port local), après `pnpm build`.
- La démonstration fictive (`pnpm demo`), le relais et le hook lancés en local.
- Comptes, clés et événements créés pour le test, puis supprimés à la fin.
- Le code du dépôt et ses dépendances (lecture, analyse, `pnpm audit`).

## Interdit
- Le poste Windows d'Anthony et ses vraies données ; tout serveur OVHcloud tant qu'il n'est pas ajouté ici.
- GitHub, Anthropic et tout autre service tiers comme cible.
- Saturation au-delà des quotas écrits dans `exigences.md`.

## Arrêt
Le responsable-securite peut tout arrêter. Un vrai secret trouvé : arrêter et le prévenir sans le recopier.
