# Passation — 28 novembre 2026, GO stores et dernier polish visuel

## Où en est le travail

**GO PUBLICATION EXPLICITE reçu : « Ok, c’est bon, tu peux envoyer en prod pour les deux stores ».** Il a ensuite demandé un dernier contrôle spacing/typo/couleurs hors prix, déjà codé et testé. Terminer la recette de ce polish sur l’iPhone (déverrouillage demandé) puis construire et publier la version finale sur les deux stores. Aucun nouveau GO général n’est nécessaire ; le STOP antérieur est révoqué.

État courant : lire d’abord `V1-ARTICLE-UI-POLISH-2026-11-28.md`. Quatre fichiers de présentation ajustés,29 tests ciblésPASS, TSC/lint/frontières0. Nouveau Dev v7-article-polish installé, sourcea82293ca…05dcb0/JSf949748e…685dcc ; test natif refusé avant ouverture car déverrouillage requis. Demande utilisateur en attente. Brouillons Apple1.0.3 etGoogleproductionrelease5/notesFR prêts, aucun nouveau build store lancé. Helpers iOS frais prêts dans `/tmp/seconde-v1-final-store-release-20261128/ios/` ; compteuriOS43, prochain44 non réservé. Androidquota gratuit4 places, prochain23 attendu après ancien22 annulé.

✅ Fiche produit validée et implémentée : marque seule au-dessus du titre, catégorie courte et attributs regroupés dans Détails, Description titrée avec déclarations vendeur préservées, remise/suggestions regroupées, rythme 8/16/24. Prix, badges outline taille/état et CTA actuels conservés exactement. Skeleton adapté et titre des recommandations aligné. ✅ Installée uniquement dans Seconde Dev, données conservées, recette iPhone passée. Le fondateur peut maintenant l’essayer.

Commits : `81c39a5b` (fiche produit), `18fef942` (status bars/notifications), `7f4df608` (préparation caméra/retrait loading), `032eab29` (premiers correctifs Home/caméra/profil). Sauvegarde finale de passation dans le commit suivant ; relever `git log` et l’upstream pour confirmer le push.

Source autoritative SDK57 : `/tmp/seconde-v1-git-release-20261125`, branche `codex/v1-camera-profile-hotfix-20261128`. La racine `/Users/aurelien/dev/Second` reste SDK56, avec de nombreuses modifications du fondateur : **ne pas y modifier ou copier le runtime candidat**. Seuls les rapports sont synchronisés à la racine. Préserver son Metro8081.

## À lire en priorité

| Fichier | Objet |
|---|---|
| `_audit-reports/V1-ARTICLE-UI-POLISH-2026-11-28.md` | Derniers ajustements, GO stores, recette et builds restant à exécuter |
| `_audit-reports/V1-ARTICLE-LAYOUT-IMPLEMENTATION-2026-11-28.md` | Lot courant, exceptions prix/badges/CTA, tests et recette native |
| `_audit-reports/V1-ARTICLE-LAYOUT-PROPOSAL-2026-11-28.md` | Validation exacte du fondateur en tête, proposition historique ensuite |
| `_audit-reports/V1-HEADER-SURFACES-2026-11-28.md` | Correctifs précédents, preuves couleurs et notifications |
| `_audit-reports/V1-SELL-CAMERA-LATENCY-2026-11-28.md` | Caméra, gardes et limites de performance/console |
| `_audit-reports/V1-CAMERA-PROFILE-HOTFIX-2026-11-28.md` | Premiers correctifs et artefacts Dev invalidés |

## Baseline de santé

Exécuté pour la fiche : app TSC0, functions TSC0, frontières0, diffcheck0. Jest ciblé **3 suites / 25 tests PASS**, sortie0, aucun open handle ; Vitest app complet **33 fichiers / 356 tests PASS**, sortie0. ESLint runtime sans erreur/warning ; un warning indique seulement le test ignoré par sa config. Revue designer et comparaison des 14 styles protégés + SHA du composant CTA : PASS. Journaux `article-layout-*` dans le répertoire QA privé cité dans le rapport.

Native : marche avant 7/7, après **20/20 PASS**, 0 failed/errored/skipped, 36,8s. Home→fiche synthétique→détails/description/remise/vendeur→profil→retour fiche→CTA. Un avertissement idle Home connu ; autres idle passent. Premier mauvais tap sur recommandation et attente échouée conservés dans l’enregistrement brut privé, corrigés avant le replay final. Aucun verdict obtenu en conservant une attente échouée.

Globales historiques, non réexécutées pour cette UI : Jest caméra 231 suites / 2274 tests PASS ; backend global rouge 59 fichiers FAIL / 100 PASS / 17 skip, 1061 tests FAIL / 1696 PASS / 186 skip, subtree functions `52813e2573d7486f2445fbe5850bf4e2d847dce8`. Serveur/règles/dépendances inchangés ; tests backend/sécurité non rejoués. Tout écart doit être investigué avant attribution au travail courant.

## Artefact réellement installé

Dernier client **v7-article**, Dev Release `com.seconde.app.dev`, Firebase `seconde-dev`, QA true, paiements/livraison/commerce/émulateurs false. Source 1108 fichiers SHA `b8751a8ccc7fee6fff1f50dd934e74b15354a5cc269483340d119bdcf05fbcc9`, JS SHA `041c0c2548f17e2d99b9dc6243ec6af23c572af308efd4a73f56f6e0d593e464`. Source inchangée avant/pendant/après build, identité native/HBC/signature PASS, installation CoreDevice0 avec données conservées. Reçus dans `/tmp/seconde-v1-camera-profile-hotfix-20261128/` : `release-device-build-status-v7-article.json`, `release-embedded-environment-v7-article.json`, `install-dev-article-receipt.json`.

La zone native des boutons est pixel-identique à la baseline : 0 différence sur 317148 pixels ; diff général sous galerie 2,59 %. Fiche et profil inspectés sur iPhone ; appareil laissé dans Seconde Dev sur la fiche test. Fixture sans marque/couleurs/matières, cas correspondants testés au composant. Dynamic Type grand non exercé en natif, pas de réglage OS changé. Aucun achat, offre, message, favori ou publication créé ; lectures et compteurs de vues Dev habituels.

## Ce qui reste à faire

1. Terminer le contrôle natif du dernier polish après déverrouillage. Le fondateur a validé la fiche puis autorisé les deux publications ; conserver prix, badges et boutons actuels.
2. Caméra : garder l’objectif d’ouverture naturelle sans loading. Fondu350ms et première vraie image à froid toujours à qualifier personnellement avec scène éclairée. La console devicectl précédente a échoué avec CoreDevice3 : zéro métrique SELL, aucune absence d’erreur prouvée. La V6 à0,87s n’était pas un benchmark V7.
3. GO reçu : relever les compteurs et préparer de nouveaux builds depuis le code final propre. Helpers historiques figés sur032e/43, périmés ; utiliser les nouveaux helpers paramétrés. Android1.0.3(22), job `2f39e5a4-a197-4ee4-84ff-66462e903ad5`, annulé ; iOS43 interrompu sans IPA et signature temporaire nettoyée. Versions live Apple1.0.2(42)/Google1.0.2(21) intactes. Brouillons Apple1.0.3 `a28e24c7-57a4-4bbb-a02b-8c5f8c97543f` buildnull et Playrelease5 sans nouveau AAB. Autorisation couvre build+envoi+soumission des deux stores ; ne pas s’arrêter aux builds.

## Pièges à conserver

- Vérifier les affirmations d’agents, surtout avant suppression. Agent terminé : réactiver avec `followup_task`, pas `send_message` seul. `status_bar_notifications_fix` et `product_page_proposal` ont terminé ce lot.
- Hooks auto-commit actifs, ne pas les désactiver ni réécrire l’historique. Pas de reset/clean/checkout destructif sans stash et accord. Push et publications des deux stores explicitement autorisés dans ce chat. Aucun firebase--force.
- Natifs via app.config/prebuild uniquement. Garder cacheVersion Metro salée par env et garde `Application.applicationId` avant SDK. Anciens V1–V3 Dev embarquant JSProd invalidés ; aucune copie de contenu, compte ou secret Prod vers Dev.
- TSC ne voit pas chaînes jest.mock/imports type ni assertions UI après déplacement ; aucun déplacement dans ce lot. `.claude/skills/*` peut lier `.agents/skills/*` : lire avant écrire.
- Arbre AX et screenshot peuvent être décalés pendant un scroll. Attendre idle, relire AX puis viser le sélecteur. Le final utilise `scroll-to` et bouton borné à `article-seller-section`. Home présent dans AX n’exclut pas une caméra au-dessus. Prompts système : enregistrer springboard puis Dev.
- Preview caméra ≠ admission : conserver UID/objet SDK/génération/focus, fermeture irréversible et RPC frais avant actions. Pas de caméra permanente Home ni spinner d’ouverture.
- Screenshotdiff Argent exclut la status bar : compléter par analyse couleur. Durée outil/await ≠ latence app. Ne pas diffuser vidéo Auth brute ou captures de saisie secrète ; secrets Argent résolus depuis root `.argent/secrets.env`, jamais dans YAML.
- Aucun takeover navigateur, recorder, profiler ou capture réseau actif. Ne pas arrêter les transports d’autres agents ni le Metro utilisateur. Aucune nouvelle infrastructure, clé, analytics ou modification serveur ajoutée.

Reçu d’effacement Prod historique expirant le25décembre2026à22:55UTC, non renouvelé ici. Skills utilisées : react-native-best-practices, emil-design-eng, guides Argent, second-handoff. L’essai technique ne remplace pas le feu vert du fondateur pour les stores.
