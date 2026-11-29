# Fiche produit — cohérence visuelle finale

Le 28 novembre, le fondateur a donné son GO pour publier sur les deux stores, puis demandé de vérifier les espacements et d’appliquer les règles de texte/couleurs de cette fiche en conservant le prix. Cette demande complète la mise en page du commit81c39a5b ; le GO de publication reste actif pour la version finale.

Audit du designer sur le code et les captures iPhone, puis contrelecture Root : la grille24 points latéraux /16 sous la photo /8 entre éléments /24 entre sections est déjà cohérente. Aucun redimensionnement du hero ni modification des interactions n’est nécessaire.

| Avant | Après | But |
|---|---|---|
| Textes secondaires muted sur cream, contraste calculé3,11:1 | foregroundSecondary, contraste7,81:1 | Marque, libellés, engagement et métadonnées plus lisibles |
| Titre28/32 | Tokenh1,28/34 | Même taille, interligne conforme au thème |
| Recommandations18Bold | Tokenh2,22/28Medium | Hiérarchie identique aux autres sections |
| Engagement/vendeur sans interlignes explicites | Tokens caption/label/bodySmall et gap4 | Rythme régulier |
| Skeleton vendeur encore encadré/padding16 | Même section et ligne sans cadre que le contenu chargé | Limiter les décalages au chargement |
| Galerie avec styles de texte partiels | TokensbodySmall/label/caption, blanc sur noir conservé | Cohérence des états annexes |

**Exceptions conservées : prix, ancien prix, badges outline et CTA.** Les14 styles protégés et le composant CTA sont strictement identiques à la baseline18fef942. Aucun changement du thème global, d’ArticleDetails, des données, hooks, actions, requêtes, serveur, règles ou dépendances. Les4 fichiers modifiés sont styles, LoadingState, SimilarProducts et ImageGallery dans features/article.

Checks sur source gelée : appTSC0, ESLint ciblé0 sans warning, frontières0, diffcheck0. Jest4 suites/29 testsPASS, sortie0, aucun open handle : articleDetailsLayout, articleAvailabilityRoute, ArticleCTABar et ImageGallery existants. Pas de nouveau test miroir de style. Logs et reçus privés `article-polish-*` sous `/tmp/seconde-v1-camera-profile-hotfix-20261128/`.

Dernier binaire Dev compilé : v7-article-polish,1108 fichiers, sourceSHA `a82293ca3e3b8e2eeacb77a4fba7b3930822b80be26314a3222c35248205dcb0`, JSSHA `f949748ec1997f10e41167651f62123584b099533a8c47bcf03cc73fa8685dcc`. Identité native/HBC/signature et source inchangée pendant build PASS. Installation CoreDevice0 avec données conservées. Cible `com.seconde.app.dev` / `seconde-dev`, QAtrue et rails/émulateursfalse.

La recette iPhone de la structure précédente est20/20PASS. La première tentative sur le polish a été refusée avant ouverture par Apple ; le téléphone requiert un déverrouillage. **Aucune recette native finale du polish n’est revendiquée à ce stade.** Demande de déverrouillage envoyée au fondateur ; consigner le résultat réel dans les preuves privées et la passation avant lancement des builds stores.

Publication : Apple6757828492, brouillon1.0.3 sans build attaché ; Googlepackagecom.seconde.app, productionrelease5 sans nouvel AAB. NotesFR mises à jour et enregistrement confirmé sur les deux fiches. Accès ChromeApple1731993581 etGoogle1731993584 opérationnels ; aucun takeover en attente. Compteurs observés iOS43/Android22, prochains attendus44/23 non réservés. Quota Free iOScloud15/15 etAndroid11/15 ; iOS prévu en EAS local avec signature existante, Androidcloud. Helpers frais dans `/tmp/seconde-v1-final-store-release-20261128/ios/README-PREPARED.md` attendent le nouveau HEAD/manifeste ; aucun build store lancé à cet instant. Aucun changement serveur requis pour ces correctifs UI.
