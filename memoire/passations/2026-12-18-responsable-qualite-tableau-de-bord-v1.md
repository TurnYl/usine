# Passation : responsable-qualite, porte qualité v1 du tableau de bord
1. Lancé : lint 0, tsc 0, Vitest 64/64, build OK, Playwright 29/29 (avec axe), axe 0 grave sur démo et fiche ouverte.
2. Critères US3 (fiche = tâche en cours), US2 (< 2 s, pointeuse texte, 4 états sans couleur), US5 : vérifiés, passent.
3. Verdict BLOQUE : Lighthouse CI absent (ni outil, ni config, ni CI) ; mesure impossible, installation refusée par la session.
4. Action pour l'Ingénierie : ajouter `@lhci/cli` + config, puis je rejoue seulement Lighthouse.
5. Revue UI : 0 bloquant ; 5 remarques (étiquette Ingénierie coupée, colonne Tâche = référence ou vide, tokens sans nombre en fiche).
6. Non vérifié : plafond de 10 actions (démo trop courte), latence à 95 %.
7. Captures 1440 px : /mnt/project-files/usine-pilote/app-scene.png, app-fiche-agent.png, app-bureau.png.
8. Démo lancée hors dépôt (/tmp/qual, port 3200, compte fictif) et arrêtée ; rien commité.
9. Rapport : projets/tableau-de-bord/qualite/rapport.md.
10. Leçon écrite : prévoir Lighthouse dès le squelette.
