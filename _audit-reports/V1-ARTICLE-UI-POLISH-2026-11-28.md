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

Après le déverrouillage, la recette du **dernier polish installé** a passé **20/20 étapes**,43,8s,0failed/errored/skipped : Home→fiche→détails/description/remise/vendeur→profil→retour fiche→CTA. Warning idleHome conservé. La capture supplémentaire après ce replay n’a pas été obtenue car le téléphone était de nouveau en veille ; aucun PASS visuel supplémentaire revendiqué. L’essai de secours simulateur sur attente AXHome a échoué et n’est pas qualifié ; recorder terminé. Reçu final `/tmp/seconde-v1-final-store-release-20261128/shared/FINAL_NATIVE_REPLAY.txt`.

Publication exécutée depuis le commit final **d2264ffcfa9606e6e3455928d59a8637a3abb6e8**, propre et poussé avant les builds : **iOS1.0.3(44) soumis, Waiting for Review** ; **Android1.0.3(23) importé dans productionrelease5, envoi confirmé, Modifications en cours d’examen** avec vérifications rapides Google encore en cours au dernier constat. Chaque binaire a passé8/8gates. iOS EASlocal avec signature existante, Android EAScloud ; aucun achat ni nouvelle clé. NotesFR enregistrées et publication automatique après approbation sur les deux stores. Disponibilité publique non encore revendiquée. Voir `_audit-reports/V1-STORE-PUBLICATION-2026-11-28.md` pour les reçus et limites. Aucun changement serveur requis pour ce lot UI.
