# Architecture : tableau de bord des agents (v1, données fictives)

- **Date** : 2026-12-18 — **Auteur** : directeur-technique — **Code** : `apps/tableau-de-bord/` (décision 0005)
- **Entrées** : `brief.md`, `design/` (piste 6, tokens, maquettes, sprites), `securite/exigences.md` (révision 2)

## Flux
```
Agent ─▶ hook géré (liste blanche, filtre) ─socket locale─▶ relais (compte usine-relais, clé privée Ed25519,
  recontrôle, seq, file disque, journal, battement 60 s) ─HTTP 127.0.0.1, signature v2─▶ POST /api/evenements
  (clé publique, ±300 s, nonce, seq, Zod strict, secrets, quotas, rôle, transitions, anomalies) ─▶ PostgreSQL / PGlite
  ─▶ bus en mémoire ─▶ GET /api/flux (SSE, session) ─▶ navigateur : dérivation d'état pure (src/lib/etat.ts)
```

## Choix
| Sujet | Choix | Raison |
| --- | --- | --- |
| Signature | Ed25519 `node:crypto`, chaîne `v2\nPOST\nchemin\nhorodatage\nnonce\nsha256` | SEC-06/07 ; serveur sans secret de signature |
| Relais | Node seul, socket Unix ou tube nommé, file d'un fichier par seq, envoi strictement ordonné | SEC-21 à 24 ; le serveur refuse un seq déjà vu |
| Base | Drizzle ; PGlite pour dev, tests et démonstration ; PostgreSQL en réel | SEC-26 : jamais de base réelle sous le compte du dev |
| Limites | Fenêtres glissantes en mémoire (un seul processus en v1) ; sessions et validations comptées en base | SEC-15, SEC-29 |
| Auth | Better Auth, inscription fermée, TOTP obligatoire, codes de secours hachés (HMAC), verrou maison en base | SEC-01 à 05 |
| En-têtes | `src/proxy.ts` (Next 16) : CSP à nonce, nosniff, no-referrer, Permissions-Policy ; session revérifiée dans chaque route et page | SEC-04, SEC-17 |
| Scène | Décor extrait de `piste-6.html` en arbre de données (aucun HTML injecté, aucun attribut `style`) ; positions par l'attribut `transform`, trajets par Web Animations | SEC-16 et CSP stricte |
| État | Réducteur pur partagé serveur/navigateur ; instantané (7 jours) puis événements en direct | US2 < 2 s |

## Écarts et points ouverts (à trancher)
1. **Horodatage d'événement** : accepté jusqu'à 25 h dans le passé (file du relais de 24 h, SEC-23) au lieu de ±5 min
   (§4(d)) ; la fraîcheur de la requête reste à ±300 s. À valider par la Sécurité.
2. **Limite par IP** (SEC-03) : comptée sur les tentatives échouées seulement (leçon du 18 décembre). À valider.
3. **Windows** : Node ne pose pas l'ACL du tube nommé ; il faut un lanceur (voir `relais/LISEZMOI.md`). Bloquant pour
   un déploiement Windows, pas pour Linux ni OVHcloud.
4. **Route** : `POST /api/evenements` (consigne de la Direction) ; `menaces.md` §1 écrit `/api/ingestion`.
5. **Marque « suspect »** et bandeau Anomalies dessinés par l'Ingénierie (étiquette « ? » tiretée, cadre rouge) : à
   valider par le Design (SEC-30).
6. **Matrice rôle × type** (SEC-27) codée selon la proposition de la Sécurité ; à confirmer par le directeur-general.
7. Non faits en v1 : `verifier-poste` (SEC-31), installation réelle du relais et du hook (SEC-21, SEC-25), Lighthouse CI,
   ZAP ; trajets simplifiés (l'agent change de calque à l'arrivée, pas pendant la marche).
