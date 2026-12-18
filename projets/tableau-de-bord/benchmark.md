# Benchmark : tableau de bord des agents

- **Date** : 2026-12-18 — **Auteur** : chef-produit — **Entrée de** : pôle Design (DA anti-template)
- **Méthode** : pages lues en texte (skill `benchmark-concurrence`). Les documentations lues décrivent
  rarement l'apparence : quand un code visuel ne vient pas de la page lue mais de l'usage courant du
  produit, il est marqué *(usage courant, non lu)*. Le Design peut le vérifier en regardant le produit.

## Tableau

| Site | Promesse | Parcours clé | Codes visuels | Forces | Faiblesses |
| --- | --- | --- | --- | --- | --- |
| **LangSmith Observability** (observabilité d'agents IA) | « Savoir ce que font vraiment vos agents. » | Instrumenter le code → lire une trace pas à pas → suivre la production (coût, tokens, latence) → alerte au franchissement d'un seuil. | Images de héros avec variantes « glow » ; tableaux de bord de courbes tokens, latence P50/P99, taux d'erreur, coût *(lu)*. Fond sombre, accent violet/bleu *(usage courant, non lu)*. | Trace d'un run étape par étape ; regroupement automatique des échecs. | Pensé pour un développeur qui débogue des appels LLM, pas pour un dirigeant qui veut savoir « qui fait quoi ». Densité de métriques élevée. |
| **Moniteurs open source de hooks Claude Code** (Claude Code Agent Monitor ; projet « multi-agent observability » de disler) | « Plan de contrôle » local de Claude Code : sessions, agents, outils, tokens, coût en direct. | Installer les hooks → lancer le serveur local → regarder le tableau et le fil → ouvrir une session. | Thème sombre, couleur de thème indigo #6366f1, cartes d'agents, tableau kanban par état (Working, Waiting, Completed, Error, Abandoned), squelettes pulsants, mascotte qui réagit à l'état, palette de commandes Cmd+K *(lu)*. Couleur dérivée de l'identifiant de session, courbe « pulse » d'activité *(lu)*. | Exactement notre source de données (hooks) ; badge « en attente » qui dit pourquoi ; pause du fil ; payload dépliable. | Concurrent le plus proche, donc le plus dangereux pour l'originalité : look « dev tool sombre + indigo » ; 103 outils MCP, foisonnant ; vue par session, pas par organisation. |
| **GitHub Actions** (historique des workflows) | Suivre chaque exécution de CI, job et étape. | Dépôt → onglet Actions → workflow dans la barre latérale gauche → liste des runs → résumé → logs par job. | Barre latérale gauche + liste de runs *(lu)*. Pastilles rondes vert / rouge / jaune animé, journaux en police à chasse fixe sur fond sombre *(usage courant, non lu)*. | Statut par job et par étape ; équivalent en ligne de commande avec filtre et code de sortie. | Trois clics pour savoir « ça a cassé où » ; tout se ressemble d'un run à l'autre ; la couleur porte seule le statut. |
| **Linear** (triage) | Une boîte d'entrée où l'équipe trie avant d'intégrer au flux. | Triage dans la barre latérale → ouvrir l'élément → Accepter (1), Refuser (2), Doublon (3), Reporter (H). | Liste + détail, raccourcis clavier à un chiffre *(lu)*. Interface sombre gris-bleu, typographie sans empattement fine, dégradés et halos sur le site vitrine *(usage courant, non lu)*. | Décision en une touche ; « reporter jusqu'à nouvelle activité » ; motif de refus facultatif. | Son esthétique est devenue le gabarit de tout le SaaS récent : la copier, c'est se fondre dans la masse. |
| **Grafana** (panneaux de tableau de bord) | Visualiser n'importe quelle métrique dans des panneaux réarrangeables. | Ouvrir un tableau → choisir la période → survoler un panneau → menu (voir, explorer, inspecter). | Grille de panneaux déplaçables et redimensionnables, panneau « stat » : grande valeur + courbe en fond, fond coloré selon un seuil *(lu)*. Thème sombre, vert/orange/rouge, sélecteur de période en haut à droite *(usage courant, non lu)*. | Souplesse totale ; seuils qui colorent la valeur ; zoom temporel. | Mur de courbes sans hiérarchie ; tout a le même poids visuel ; l'outil montre des chiffres, pas un récit. |
| **Vercel** (tableau de bord) | Voir ses projets et déploiements, et y agir vite. | Sélecteur d'équipe → projet → déploiement (statut, branche, PR) → logs. | Onglets Projets, Activité, Usage, Réglages ; panneau « previews récentes » avec identifiant, statut et lien vers la PR ; palette Cmd+K *(lu)*. Noir et blanc, typographie géométrique maison, cartes à fine bordure *(usage courant, non lu)*. | Lien direct déploiement ↔ PR ; journal d'activité ; clavier d'abord. | Monochrome « premium » très imité ; l'état des choses demande de naviguer de page en page. |
| **Tableau des départs à palettes (Solari)** — hors secteur | Dire à une foule, d'un coup d'œil, ce qui part, d'où et quand. | Lever les yeux → trouver sa ligne → lire l'état → aller au quai. | Lettres blanches sur fond noir, une ligne par départ, colonnes fixes ; chaque changement fait claquer les palettes *(lu)*. | Lisible de loin et sous tout éclairage ; le changement s'entend et attire l'œil ; ordre et gravité. | Lent à se mettre à jour ; place limitée ; une palette coincée affiche une info fausse. |
| **Salle de contrôle industrielle** (recommandations HSE, ISO 11064) — hors secteur | Permettre à un opérateur de surveiller sans être noyé ni s'endormir. | Vue d'ensemble → alarme au format standard avec sa raison → action → retour clair du résultat. | Synoptique conforme au modèle mental de l'opérateur ; choix du type d'affichage selon l'info (chiffre exact vs tendance) ; codage des alarmes jamais par la couleur seule *(lu)*. | Lutte explicite contre l'inondation et le masquage d'alarmes ; une alarme se réarme seule quand le défaut disparaît. | Rien de « joli » : l'esthétique n'est pas l'objectif (c'est justement une source d'idées non vue sur le web). |

## Codes du secteur (vus sur 3 sites ou plus)
1. Thème sombre par défaut avec **un seul accent violet, indigo ou bleu électrique** (LangSmith, moniteurs Claude Code, Linear, Grafana).
2. **Barre latérale gauche + barre du haut** avec sélecteur d'équipe ou de projet (GitHub, Linear, Vercel, Grafana).
3. **Grille de cartes-indicateurs** : grand chiffre, petite courbe, variation en pourcentage (Grafana, LangSmith, moniteurs Claude Code).
4. **Pastilles vert / jaune / rouge** comme seul porteur du statut (GitHub, Grafana, moniteurs Claude Code).
5. **Kanban de colonnes par état** pour les agents ou les tâches (moniteurs Claude Code, Linear).
6. **Fil antéchronologique** de lignes identiques : icône, texte, heure relative (moniteurs Claude Code, GitHub, Vercel).
7. **Palette Cmd+K** (Vercel, Linear, moniteurs Claude Code).
8. **Courbes de tokens et de coût** dans le temps (LangSmith, moniteurs Claude Code, Grafana).

## À éviter (entrée du Design)
Ce que tous font et que le tableau de bord ne doit pas reproduire :
- Fond gris anthracite ou noir + accent indigo/violet/bleu néon ; halos, dégradés « glow », verre dépoli.
- Mise en page « barre latérale à icônes à gauche + en-tête + grille de cartes à coins arrondis et ombre douce ».
- Rangée de 4 cartes KPI en haut de page (grand chiffre, sparkline, « +12 % » en vert).
- Organigramme rendu comme un kanban à colonnes Working / Waiting / Done, ou comme un arbre de nœuds reliés type schéma D3.
- Pastilles rondes vert/jaune/rouge comme unique signal d'état ; spinner ou point pulsant pour « au travail ».
- Couleur aléatoire attribuée à chaque agent ou session (effet arc-en-ciel sans sens).
- Fil d'activité en liste de lignes toutes identiques, avec emoji ou icône générique et « il y a 3 min ».
- Mascotte, emoji d'état, confettis, ton ludique.
- Typographie sans empattement géométrique fine « façon Linear / Vercel » et chiffres en police de code partout.
- Mur de courbes de tokens sur 7 jours en page d'accueil.
- Avatars ronds générés et illustrations 3D de robots pour représenter les agents.
- Squelettes gris pulsants pendant le chargement.

> **Note** : Mascotte / ton ludique : levé par Anthony le 18 décembre (il veut du cartoon avec des personnages).

## À garder (conventions d'usage que la DA ne doit pas casser)
- L'état d'un agent se lit sans la couleur : texte, forme ou position en plus (HSE, accessibilité).
- Un événement affiche sa raison au format constant (salle de contrôle) ; une alerte disparaît quand la cause disparaît.
- Le changement doit attirer l'œil sans inonder (Solari : on remarque ce qui change, pas ce qui est stable).
- Clic sur un élément → détail, avec retour à la vue d'ensemble sans perdre ses filtres.
- Filtres visibles et combinables (pôle, projet, type) ; possibilité de mettre le fil en pause.
- Lien direct vers la PR ou le ticket depuis une validation (Vercel, Linear).
- Heure absolue disponible en plus de l'heure relative ; raccourcis clavier pour naviguer.

## Pistes hors secteur pour le Design (non prescriptives)
Le tableau des départs (une ligne par agent, lisible de loin, changement visible) et le synoptique de
salle de contrôle (plan de l'usine conforme au modèle mental, alarmes hiérarchisées) sont deux
références peu exploitées par le secteur. Le choix reste au pôle Design.

## Sources (pages consultées le 2026-12-18)
- https://www.langchain.com/langsmith/observability
- https://hoangsonww.github.io/Claude-Code-Agent-Monitor/
- https://dev.to/bredmond1019/multi-agent-observability-see-everything-your-ai-agents-do-16e2
- https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history
- https://linear.app/docs/triage
- https://grafana.com/docs/grafana/v13.3/panels-visualizations/panel-overview/
- https://grafana.com/docs/grafana/v13.3/panels-visualizations/visualizations/stat/
- https://www.vercel.com/docs/projects/project-dashboard
- https://vercel.com/docs/dashboard-features
- https://en.wikipedia.org/wiki/Split-flap_display
- https://executivetraveller.com/solari-board
- https://www.hse.gov.uk/Comah/sragtech/techmeascontrol.htm
