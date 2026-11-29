# Passation — 28 novembre 2026, headers corrigés et proposition fiche produit

## Où en est le travail

**STOP publication : attendre l’essai personnel et un nouvel accord explicite du fondateur avant tout build store, upload ou examen. Les autorisations anciennes ne suffisent plus.**

✅ Status bar et header alignés sur recherche texte/résultats visuels et deux headers admin présentant le même défaut ; preview photo explicitement blanche/dark. ✅ Espace de 8 pt avant la première notification retiré. ✅ Binaire Dev mis à jour sur l’iPhone, données conservées, recette physique passée. Détails et preuves : `V1-HEADER-SURFACES-2026-11-28.md`.

✅ Petite proposition de fiche produit produite et inspectée : prix plus lisible, catégorie courte dans Détails, deux badges et rythme 8/16/24. **Proposition uniquement : aucun runtime fiche produit modifié.** Aperçu et contraintes : `V1-ARTICLE-LAYOUT-PROPOSAL-2026-11-28.md`. Attendre le retour du fondateur avant de l’appliquer.

✅ Correctifs caméra précédents conservés : préparation parallèle à l’admission, contrôles de session/persistance, course opacité, clavier et retrait du loading d’ouverture. L’appréciation personnelle du fondu350ms et la première vraie image caméra restent à qualifier ; ne pas annoncer une performance mesurée ou approuvée.

Source autoritative SDK57 : `/tmp/seconde-v1-git-release-20261125`, branche `codex/v1-camera-profile-hotfix-20261128`. Commits antérieurs poussés :032eab29 (Home/caméra/profil),7f4df608 (latence + spinner). Relever `git log -1` pour la sauvegarde finale headers de cette session. Le runtime racine `/Users/aurelien/dev/Second` est SDK56 avec de nombreuses modifications du fondateur : **ne pas le modifier ni y copier le runtime candidat**. Préserver son Metro8081.

## À lire en priorité

| Fichier | Objet |
|---|---|
| `_audit-reports/V1-HEADER-SURFACES-2026-11-28.md` | Patch courant, recette iPhone, preuves de couleur et limites |
| `_audit-reports/V1-ARTICLE-LAYOUT-PROPOSAL-2026-11-28.md` | Proposition uniquement, aperçu à données fictives et contraintes métier |
| `_audit-reports/V1-SELL-CAMERA-LATENCY-2026-11-28.md` | Correction caméra et limites de performance/console |
| `_audit-reports/V1-CAMERA-PROFILE-HOTFIX-2026-11-28.md` | Correctifs antérieurs et clients Dev invalidés |

## Baseline de santé

Changement courant : appTSC0, frontières0, diffcheck0, ESLint ciblé0erreur/5warnings sur du code inchangé. Jest5suites/21testsPASS sortie0 : visualSearchCamera,visualSearchResults,SearchHeader,notificationCenterNavigation,adminShopActionContext. Recette physique enregistrée puis rejouée :21étapesPASS,0failed/errored/skipped,45,8s ; trois avertissements idleHome (arbre encore changeant). Les écrans suivants ont leurs propres gardes d’identité. Les deux admin ne sont pas qualifiés en natif.

Globales antérieures du patch caméra principal :231suites/2274testsJestPASS,33fichiers/356testsVitestappPASS,appTSC0,functionsTSC0,frontières0. Après suppression spinner seule :2suites/18testsPASS,TSC/lint0. Ne pas confondre avec une nouvelle exécution globale pour les couleurs : celle-ci n’est pas répétée, serveur/dépendances/règles inchangés. Backend global antérieur reste rouge59fichiersFAIL/100PASS/17skip,1061testsFAIL/1696PASS/186skip, subtree52813e2573d7486f2445fbe5850bf4e2d847dce8. Tout écart doit être investigué avant attribution au travail courant. Tests serveur/sécurité non rejoués pour le patch visuel.

## Artefact installé et recette

Dernier client **v7-headers**, DevRelease `com.seconde.app.dev`, Firebase`seconde-dev`,QAtrue,paiement/livraison/commerce/émulateursfalse.1108fichiers runtime, sourceSHA3e325f48cb771348e1f555eb9a2752579ac1d0a6c6f960a2380c773443eef3fe,JS6c06729e20494043b02f8cff6679ec016cb1685401c6aeb78c0289869d12fe71. Identité native/HBC/signature et source inchangée pendant build PASS ; mise à jour sortie0, données conservées. Reçus privés `/tmp/seconde-v1-camera-profile-hotfix-20261128/{release-device-build-status-v7-headers.json,install-dev-headers-receipt.json}`. iPhone laissé sur HomeDev, appStore intacte.

Résultats visuels : status250/248/244→255/255/255, headerblanc inchangé. Recherche texte après : blanc/blanc. Notifications status/header245/240/232 inchangés, première ligneY.130→.121 égale débutliste. Diffs, couleurs et replay privés dans le rapport ; aucun clic « Rechercher » ni upload photo pendant cette recette. Les captures sont des donnéesDev ; pas de média privé dansGit. Aperçu fiche produit durable dans le dossier visualizations cité dans le rapport.

## Ce qui reste à faire

1. Le fondateur doit juger les corrections dans SecondeDev et la proposition de fiche produit. Aucune demande bloquante n’est en attente. Aucun GOstores reçu.
2. Si la proposition est retenue, implémenter son périmètre dans le candidat SDK57 et tester sans retirer déclarations hygiène/défauts/retouches ni changer actions/contrats.
3. Qualifier personnellement la caméra à froid et l’animation avec une scène éclairée avant toute affirmation de fluidité. La console devicectl a échoué précédemment avecCoreDevice3 : zéro métriqueSELL, absence d’erreur non prouvée.
4. Seulement après nouvel accord explicite, relever compteurs et préparer nouveaux builds depuis code final. Les anciens helpers sont figés032e/43, périmés. Android1.0.3(22)job2f39e5a4-a197-4ee4-84ff-66462e903ad5CANCELED ; iOS43interrompu sansIPA, signature temporaire nettoyée. Versions liveApple1.0.2(42)/Google1.0.2(21) intactes. BrouillonsApple1.0.3a28e24c7-57a4-4bbb-a02b-8c5f8c97543f buildnull,Playrelease5 sansnouvelAAB.

## Pièges à conserver

- Vérifier les affirmations d’agents avant d’agir, surtout avant suppression. Réactiver un agent terminé avec `followup_task`, pas `send_message` seul.
- Hooks auto-commit actifs, ne pas les désactiver ni réécrire l’historique. Pas reset/clean/checkout destructif sans stash et accord. Push explicitement autorisé dans ce chat ; nouveaux builds de publication suspendus. Aucun firebase--force.
- Ne pas toucher natifs à la main : app.config/prebuild. Garder cacheVersionMetro salée par env et garde Application.applicationId avant SDK. Les anciens V1–V3 Dev embarquaient duJSProd et sont invalidés ; pas de compte/secret/contenuProd à copierDev.
- TSC ne voit pas chaînesjest.mock/importstype ni assertionsUI après déplacements. Pas de déplacement dans le patch courant. `.claude/skills/*` peut lier `.agents/skills/*` : lire avant écrire.
- Arbre AX peut exposer Home derrière une caméra masquée. Vérifier vraie image avant toucher : ancienne coordonnée Vendre peut devenir le déclencheur. Prompts système : enregistrer springboard, puis réenregistrerDev.
- Preview ≠ admission : conserver gardes UID/objetSDK/génération/focus, fermeture irréversible et RPCfrais avant actions. Pas de caméra permanenteHome ni spinner d’ouverture réintroduit.
- ScreenshotdiffArgent **exclut la statusbar** : compléter par couleurs des PNG. Durée outil/await ≠ latence app. Ne pas diffuser vidéoAuth brute, capturessaisiesecrètes ou imagesprivées. Résoudre placeholdersArgent depuis root`.argent/secrets.env`, jamais copier identifiants dansYAML.
- Aucun takeover navigateur en attente, aucun nouveau recorder/profiler/réseau actif. Ne pas arrêter les transports d’autres agents ni le Metro utilisateur.

Reçu effacementProd historique expire25décembre2026à22:55UTC, nonrenouveléici. Aucun Datadog, serviceanalytique, clé, infrastructure ou déploiementserveur ajouté.

## Attente du fondateur et skills

Il veut une caméra naturelle sans loading, des headers/statusbars cohérents, aucune marge inutile avant notifications, et **une petite proposition** pour la pageproduit avant modification. Skills utilisées : RNbestpractices, guidesArgent,emil-design-eng,second-handoff. Agents de cette session `status_bar_notifications_fix` et `product_page_proposal` terminés. Ne pas confondre validation technique et essai/feu vert du fondateur.
