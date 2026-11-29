# V1 — status bars et notifications, 28 novembre 2026

Correctifs installés uniquement dans **Seconde Dev** sur l’iPhone connecté, données conservées. Publication stores toujours arrêtée jusqu’à essai personnel et nouvel accord explicite du fondateur. Aucun serveur, règle, secret ou dépendance modifié.

## Cause et correction

Sur la recherche texte et les résultats visuels, la safe-area supérieure appartenait au conteneur crème alors que le header était blanc. Chaque header possède maintenant sa safe-area blanche ; la surface du contenu reste inchangée. Les deux headers admin `shops` et `disputes` avaient le même split explicite et reçoivent la même correction bornée. Les headers transparents de photo/caméra sont préservés.

L’aperçu photo « Recherche visuelle » reçoit un fond blanc et un style de status bar sombre explicites. Sa caméra conserve son style clair. L’aperçu était déjà visuellement blanc lors de la baseline native ; le défaut de couleur a été effectivement reproduit dans « Résultats visuels ».

Notifications : `paddingVertical: spacing.sm` devient `paddingBottom: spacing.sm`. Les 8 points avant la première ligne disparaissent ; l’espace inférieur reste présent.

## Vérifications

Depuis `/tmp/seconde-v1-git-release-20261125`, par l’agent RN, sorties normales 0 :

```bash
npx tsc --noEmit
npm run lint:boundaries
npx jest --runInBand --watchman=false --runTestsByPath tests/jest/visualSearchCamera.test.tsx tests/jest/visualSearchResults.test.tsx features/search/components/__tests__/SearchHeader.test.tsx
npx jest --runInBand --watchman=false --runTestsByPath tests/jest/notificationCenterNavigation.test.tsx tests/jest/adminShopActionContext.test.tsx
git diff --check
```

Jest : **5 suites / 21 tests PASS** (16 recherche + 5 navigation/admin). ESLint ciblé aux huit fichiers : 0 erreur, 5 warnings sur du code inchangé comparé à HEAD (dépendances callbacks dans disputes/search, import `fonts` et deux variables `error` dans notifications). Aucun lint baseline séparé : qualification fondée sur le code inchangé, pas sur une seconde exécution. Ces sorties d’agent n’ont pas de fichiers logs dédiés.

La globale app du correctif caméra précédent reste documentée dans `V1-SELL-CAMERA-LATENCY-2026-11-28.md`. Pas de répétition des globales ou des tests serveur/sécurité pour ce changement de surfaces et d’espacement ; aucun résultat backend global vert revendiqué.

## Binaire et recette native

Client Dev Release, bundle `com.seconde.app.dev`, projet `seconde-dev`, phase1QA true ; paiement/livraison/commerce/émulateurs false. Source runtime 1108 fichiers, SHA256 `3e325f48cb771348e1f555eb9a2752579ac1d0a6c6f960a2380c773443eef3fe`. JS embarqué SHA256 `6c06729e20494043b02f8cff6679ec016cb1685401c6aeb78c0289869d12fe71`. Source inchangée pendant build, identité native, vraie cible HBC et signature : PASS. Mise à jour CoreDevice sortie 0, données conservées ; app App Store intacte.

Preuves privées dans `/tmp/seconde-v1-camera-profile-hotfix-20261128/` :

- `release-device-build-status-v7-headers.json`, `release-embedded-environment-v7-headers.json`, `install-dev-headers-receipt.json`.
- `.argent/e2e/v1-header-surfaces-20261128.yaml` : première marche enregistrée puis YAML poli et rejoué intégralement, **21 étapes PASS, 0 failed/errored/skipped**, 45,8 s. Chemin : Home → notifications → retour → caméra de recherche → capture locale → aperçu → fermer → résultats sans image via deep link. Aucun clic Rechercher, aucun envoi de photo à l’API. Durées d’outils ≠ mesures de latence caméra.
- Trois avertissements de stabilité Home lors du replay : l’arbre change encore pendant le timeout idle. Les identités et boutons suivants ont leurs propres gardes ; aucune absence d’animation ni stabilité Home générale revendiquée. Les autres idle passent. Les sélecteurs capturés depuis XCUITest ont effectivement été résolus au replay physique.
- `header-baseline-colors.json`, `header-after-colors.json` : couleurs dominantes mesurées dans les bandes status/header des captures 1284×2778. Résultats avant : (250,248,244) / (255,255,255) ; après : blanc / blanc. Recherche texte après : blanc / blanc. Notifications : (245,240,232) dans les deux bandes avant et après.
- Arbre natif notifications : début de liste Y=0,121 ; première ligne avant Y=0,130, après Y=0,121. Contrôle visuel direct confirme l’alignement.
- Diffs privés `header-diff-results/` et `header-diff-notifications/` : résultats 0 % hors status bar (Argent exclut cette bande, d’où le contrôle couleur séparé) ; notifications 6,46 % de pixels différents, déplacement attendu des lignes de 8 points.

Recherche texte et résultats inspectés visuellement, notifications inspectées avant/après. Les deux écrans admin sont vérifiés au code et par tests ciblés ; pas de recette native avec compte admin ni changement de rôle. iPhone laissé sur l’accueil Dev. Aucun enregistreur vidéo, profiler ou capture réseau lancé pour cette recette.

## Proposition fiche produit

Voir `V1-ARTICLE-LAYOUT-PROPOSAL-2026-11-28.md`. Aperçu durable : `/Users/aurelien/.codex/visualizations/2026/11/25/01a210fb-9caf-7bd1-bcbd-6dbf551edd04/fiche-produit/avant-apres.png`.

Maquette illustrative à données fictives, inspectée. **Aucun composant de fiche produit modifié** : le fondateur demandait une petite proposition. Direction : marque seule, prix sans serif plus lisible, catégorie courte dans les détails, deux badges taille/état, rythme 8/16/24.
