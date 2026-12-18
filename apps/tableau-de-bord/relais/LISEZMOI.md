# Relais de signature

Seul détenteur de la clé privée Ed25519 du poste (SEC-21 à SEC-24). Node seul, sans dépendance npm, sans shell.
Le hook (`hooks/envoyer-evenement.mjs`) lui envoie une ligne JSON par socket locale ; le relais recontrôle la liste
blanche et le filtre de secrets, pose `seq`, horodatage et nonce, signe, met en file sur disque et envoie au serveur.

## Démonstration (données fictives, compte du développeur)
`pnpm demo` crée une paire de démonstration dans `.data/demo/relais` (ignoré par git), l'enrôle, lance le relais avec
`--demo` et rejoue la planche du 18 décembre. Rien n'est installé hors du dépôt.

## Installation réelle (pôle Mise en ligne, après le choix d'Anthony ; aucune étape faite par un agent)
Deux cibles possibles, même code :

**Linux (poste ou serveur OVHcloud)**
1. `verifier-poste` (SEC-31) : pas de `NOPASSWD`, compte hors `docker` et `lxd`, pas de WSL.
2. Utilisateur `usine-relais` (système, sans shell), groupe `usine-emetteurs` (le développeur en est membre).
3. Copier `relais/` et `protocole/` dans `/opt/usine/` (root, 0755) ; unité `usine-relais.service`.
4. `sudo -u usine-relais node /opt/usine/relais/relais.mjs init --dossier /var/lib/usine-relais --kid <poste>-<aaaamm>`.
5. Côté serveur (compte `usine-tableau`) : `pnpm cle enroler <kid> /var/lib/usine-relais/cle-publique.pem`.
6. Hook : copier `hooks/` et `protocole/` dans `/opt/usine/` et déclarer `hooks/managed-settings.exemple.json` dans
   `/etc/claude-code/managed-settings.json` ; comparer l'empreinte SHA-256 au dépôt (SEC-25).
   Journal : le relais écrit dans `<dossier>/journal/` ; pointer `LogsDirectory` ou un lien vers `/var/log/usine-relais/`.

**Windows (service sous compte virtuel)**
1. Service `UsineRelais` sous `NT SERVICE\UsineRelais`, dossier `%ProgramData%\UsineRelais` (héritage coupé, ACL service + SYSTEM).
2. `relais.mjs servir --dossier %ProgramData%\UsineRelais --socket \\.\pipe\usine-relais`.
3. **Point ouvert** : Node ne sait pas poser l'ACL d'un tube nommé. Par défaut, seul le compte du service, SYSTEM et les
   administrateurs y écrivent ; le compte du développeur ne pourrait pas joindre le relais. Il faut un petit lanceur
   (service .NET ou PowerShell signé) qui crée le tube avec l'ACL « développeur + service, distants refusés » et le
   passe au relais, ou un AF_UNIX Windows. À trancher par la Mise en ligne et la Sécurité avant le premier événement réel.

## Rotation
Nouveau dossier et nouveau kid (`init`), enrôlement, puis `pnpm cle revoquer <ancien-kid>`.
