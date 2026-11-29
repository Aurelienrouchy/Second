# Fiche produit — mise en page validée, 28 novembre 2026

Implémentation de la proposition avec les exceptions explicites du fondateur : **prix, badges taille/état et boutons du bas conservent leur style actuel**. Correctif installé et vérifié uniquement dans Seconde Dev sur l’iPhone ; aucune publication stores autorisée ou effectuée.

| Avant | Après | Motif |
| --- | --- | --- |
| Marque et arborescence complète mélangées au-dessus du titre | Marque seule, titre éditorial conservé ; catégorie racine + feuille dans Détails | Hiérarchie plus lisible |
| Attributs dans une succession de badges | Taille/état dans leurs anciens badges outline ; catégorie/couleur/matière/motif en lignes | Informations regroupées |
| Description sans titre et marges individuelles | Section Description, avec toutes les déclarations d’hygiène, défauts et retouches applicables | Aucun contenu vendeur perdu |
| Prix Cormorant 34, couleur primaire | Style strictement identique, montant toujours formaté par `formatPrice` | Exception demandée par le fondateur |
| CTA existants en bas | Composant, styles et actions strictement identiques | Exception demandée par le fondateur |
| Marges 6/10/20/24 et empilements conditionnels | Rythme 8/16/24 ; sections vides omises ; skeleton adapté | Éviter les trous et les décalages |
| Recommandations : titre décalé de 16 points entre chargement et résultat | Titre aligné à 24 points comme les autres sections | Padding interne surnuméraire supprimé, requêtes inchangées |

La catégorie est résolue depuis les helpers structurés : feuille seule, racine seule et chemins canoniques ; chemin inconnu/incohérent conserve le libellé historique. Les couleurs/matières utilisent les helpers de libellés, sans modifier les données. Une taille historique sans système garde cette précision. Remise et lieux suggérés sont regroupés, avec le caractère suggéré explicite. La livraison reste sous son flag existant. Aucun changement de disponibilité, transaction, Auth, requête, serveur, règle ou dépendance.

## Vérifications de code

Source : `/tmp/seconde-v1-git-release-20261125`, branche `codex/v1-camera-profile-hotfix-20261128`, baseline `18fef942`. Cinq fichiers runtime modifiés dans `features/article/` ; route et `ArticleCTABar.tsx` intacts. Un test de présentation ajouté.

- App TSC, functions TSC, frontières et diffcheck : sortie 0.
- Jest ciblé : **3 suites / 25 tests PASS**, sortie 0, aucun open handle : `articleDetailsLayout.test.tsx`, `ArticleCTABar.test.tsx`, `articleAvailabilityRoute.test.tsx`. Cas marque, attributs, catégories anciennes/incohérentes, taille sans système, sections vides, déclarations, livraison et actions selon disponibilité.
- Vitest app complet : **33 fichiers / 356 tests PASS**, sortie 0.
- ESLint ciblé : 0 erreur et aucun warning runtime ; un avertissement signale le fichier test ignoré par la configuration.
- Revue designer du diff : conforme. Comparaison AST des 14 styles protégés (`price`, `originalPrice`, `tag`, `tagText` et styles CTA) + SHA du composant CTA : identiques à la baseline.

Journaux et reçus privés : `/tmp/seconde-v1-camera-profile-hotfix-20261128/article-layout-{tsc,functions-tsc,jest,eslint,boundaries,vitest}.log`, JSON Jest/Vitest et `article-layout-protected-verification.json`. Le backend global, déjà rouge avant ce travail, n’est pas rejoué : aucun fichier serveur changé. La globale Jest antérieure reste dans le rapport caméra ; ne pas la présenter comme réexécutée pour ce lot.

## Binaire réellement testé

Build local Dev Release `v7-article`, bundle `com.seconde.app.dev`, Firebase `seconde-dev`, phase1QA true ; paiements/livraison/commerce/émulateurs false. Source runtime 1108 fichiers SHA256 `b8751a8ccc7fee6fff1f50dd934e74b15354a5cc269483340d119bdcf05fbcc9`. JS SHA256 `041c0c2548f17e2d99b9dc6243ec6af23c572af308efd4a73f56f6e0d593e464`.

Source inchangée entre snapshot, build et snapshot final ; identité native, vraie cible HBC et signature vérifiées. Installation CoreDevice sortie 0, données existantes conservées, app App Store intacte. Reçus privés `release-device-build-status-v7-article.json`, `release-embedded-environment-v7-article.json`, `install-dev-article-receipt.json`.

## Recette iPhone

Avant : marche enregistrée, polie et rejouée **7/7 PASS**. Après : marche enregistrée, polie et rejouée **20/20 PASS**, 0 failed/errored/skipped, 36,8 secondes. Chemin : Home → annonce synthétique Dev → détails/description/remise/vendeur → profil vendeur → retour fiche → boutons actuels visibles. L’unique avertissement idle Home déjà connu persiste ; les identités et actions suivantes sont gardées séparément. Les autres idle passent. Les durées d’outils ne sont pas des mesures de latence applicative.

Une prise initiale a touché une recommandation au lieu du vendeur ; l’attente de profil a effectivement échoué. Reprise depuis la fiche après stabilisation, suppression des seuls pas erronés après fin d’enregistrement, remplacement par sélecteur bouton borné à `article-seller-section` et retour sémantique. Original conservé dans le YAML privé `.recorded-private.yaml` ; le résultat complet final est dans `article-layout-after-replay.txt`. Aucun raw tap ni raw scroll dans le YAML final.

Contrôle visuel direct et diff des captures 1284×2778 : 2,59 % de pixels différents, concentrés sous la galerie (mise en page et compteur de vues). **Zone des boutons Y=0,911→1 : 0 pixel différent sur 317148 pixels**, preuve dans `article-layout-cta-pixel-comparison.json`. Prix et badges contrôlés visuellement, styles protégés identiques. Sections et recommandations alignées ; navigation vendeur observée puis rejouée.

La fixture native est sans marque ni couleur/matière/motif ; ces cas sont couverts au composant, pas revendiqués comme recette native complète. Police normale du téléphone, pas de modification des réglages Dynamic Type : les styles autorisent le retour à la ligne, mais les grandes tailles n’ont pas été exercées en natif. Les états propriétaire/vendu/réservé/troc sont conservés et vérifiés par les tests ciblés existants ; aucune recette native complète de ces états revendiquée ici. Aucun paiement, offre, message, favori ou publication créé ; lectures d’annonces et compteurs de vues Dev normaux. Aucun média Prod copié en Dev.

La version corrigée est disponible dans Seconde Dev pour l’essai personnel. Le fondateur doit toujours donner un nouvel accord explicite avant tout build ou envoi aux stores.
