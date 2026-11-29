# Proposition — fiche article V1

## Validation du fondateur — 28 novembre 2026

Implémentation autorisée avec ces ajustements, qui priment sur la maquette et les recommandations initiales ci-dessous :

- Conserver la **couleur et la typographie actuelles du prix** (Cormorant, couleur primaire), ainsi que le formatage du montant.
- Conserver les **boutons actuels du bas**, leurs styles et leurs comportements.
- Conserver le **style actuel des badges taille/état**, notamment « Très bon état » : contours existants, pas les aplats de la maquette.
- Appliquer la marque seule au-dessus du titre, le regroupement des détails, la section Description et les espacements proposés.

Cette validation porte sur le code et l’essai dans Seconde Dev. La publication stores reste suspendue jusqu’à un accord explicite distinct.

## Proposition initiale (historique)

Source lue : `/tmp/seconde-v1-git-release-20261125`, HEAD `7f4df608`. Proposition uniquement : aucun composant de l’application n’a été modifié, aucun build ou déploiement lancé pour cette proposition.

La maquette `fiche-produit-avant-apres.png` illustre **la zone située sous la galerie**, avec un vêtement dessiné et des données fictives. La colonne actuelle est un schéma de sa hiérarchie, pas une capture fidèle de l’app. Les couleurs viennent des vrais tokens de `constants/theme.ts` et les polices des assets du projet.

Aperçu durable : [maquette avant/après](/Users/aurelien/.codex/visualizations/2026/11/25/01a210fb-9caf-7bd1-bcbd-6dbf551edd04/fiche-produit/avant-apres.png).

## Direction recommandée

Garder le titre éditorial, mais rendre les informations d’achat sobres et faciles à parcourir. Sous la photo : marque discrète → titre → prix clair → taille et état. Puis des blocs alignés : Détails → Description et déclarations → Remise en personne → vendeur. La photo, le carrousel et les actions de la phase 1 sont conservés.

| Avant | Après proposé | Pourquoi |
| --- | --- | --- |
| Marque et chemin complet de catégorie mélangés dans une ligne en capitales, 10 px, tracking 1,8 | Marque seule au-dessus du titre, Satoshi 13 px ; catégorie courte dans Détails, par exemple « Femmes · Trenchs » | Le titre n’est plus précédé d’une longue arborescence qui prend plusieurs lignes. |
| Prix Cormorant 34 px, rouille, sans lineHeight explicite | Satoshi Bold 28/34 px, charcoal ; ancien prix 14 px sur la même ligne, espace 8 px | Les chiffres deviennent francs et stables, le prix se lit sans effet promotionnel. |
| Padding supérieur sous photo 28 px, horizontal 24 px | 16 px sous photo (`spacing.md`), 24 px sur les côtés (`spacing.lg`) | Entrée plus compacte, alignements latéraux conservés. |
| Taille, état, couleur, matière et motif dans une succession de badges | Deux badges prioritaires taille/état ; couleur, matière, motif et catégorie en lignes label/valeur | Moins de bruit ; pas de doublon entre badges et détails. |
| Intervalles 6, 10, 20, 24 px et marges portées par chaque texte | 8 px dans un groupe, 16 px entre éléments, 24 px entre sections ; rythme porté par les conteneurs | Évite les marges additionnées lorsque des données conditionnelles apparaissent. |
| Description sans titre ; déclarations en capitales espacées | Titre « Description » en Cormorant 22/28 ; déclarations en sous-titres Satoshi 13, texte 14/22 | Lisibilité et distinction entre texte libre et déclarations du vendeur. |
| Remise et lieux présentés en surfaces/badges séparés | Une section « Remise en personne », puis localité et lieux suggérés | Évite d’annoncer deux fois la même information géographique ; conserve la distinction lieu suggéré/lieu convenu. |

**Variante plus conservatrice** : conserver le prix en Cormorant 32/36 charcoal (`typography.priceLarge`) et appliquer les autres changements. La direction Satoshi est recommandée pour répondre à la gêne exprimée sur les chiffres ; elle nécessiterait un token dédié `typography.articlePrice` si retenue, plutôt qu’une valeur dispersée dans les styles.

## Points à préserver à l’implémentation

- Le prix reste formaté par `formatPrice` (espace insécable, virgule française). Ne pas ajouter de frais, montant « tout compris », note vendeur ou label d’authenticité absent des données. Un prix d’origine n’est visuellement barré que s’il est supérieur au prix actuel ; ce garde doit être discuté/testé comme comportement séparé s’il est modifié.
- Pour la catégorie, réutiliser `getLeafCategoryLabel`/`getCategoryInfoFromIds` de `shared/categories.ts`, sans découper la chaîne traduite sur « > ». Si la catégorie est historique ou inconnue, conserver un repli lisible, sans fausse reclassification. Le chemin complet reste dans la donnée ; l’affichage raccourci ne modifie pas `categoryIds`.
- Toutes les déclarations hygiène, défauts et retouches existantes restent visibles quand elles s’appliquent. Aucune précision de système de taille n’est supprimée si inconnue ; la maquette emploie seulement une taille fictive explicitement « M EU ».
- Les lieux sont des suggestions du vendeur, pas une rencontre confirmée. Aucun nouvel affichage d’expédition tant que le flag production la ferme.
- Les états propriétaire, vendu, réservé, indisponible, contexte troc et invité conservent leurs actions exactes. Aucun changement de libellé ou de contrat transactionnel dans cette proposition.
- Titres longs et grande taille de texte : retour à la ligne autorisé ; prix sur une ligne avec montant/symbole liés ; lignes de détails empilables sur petite largeur, pas de colonne droite rigide. Les sections vides ne gardent ni titre ni marge résiduelle.
- Adapter le skeleton à la même grille uniquement après choix de la direction. Erreur/retry, galerie sans image, bouton retour et CTA ancré sont conservés. Le bas du scroll doit tenir compte de la hauteur réelle du CTA et des safe areas, plutôt qu’accumuler des marges fixes.

## Ancrages source vérifiés

| Fichier | Constats |
| --- | --- |
| `features/article/styles.ts:66` | Info : 24 px horizontaux / 28 px haut. |
| `features/article/styles.ts:72` | Catégorie/marque 10 px uppercase, letterSpacing 1,8. |
| `features/article/styles.ts:98` | Prix displaySemiBold 34 px primary. |
| `features/article/styles.ts:135` | Badges multiples, gap 6 px, marge 24 px. |
| `features/article/components/ArticleDetails.tsx:57` | Catégorie concaténée à la marque. |
| `features/article/components/ArticleDetails.tsx:93` | Les tags sont tous rendus au même niveau. |
| `features/article/utils.ts:11` | Taille/état/couleur/matière/motif mélangés dans `buildTags`. |
| `app/article/[id].tsx:196` | Chemin complet fourni par `getCategoryLabelFromIds`. |
| `shared/categories.ts:2709` | Concaténation explicite de tous les labels avec ` > `. |
| `constants/theme.ts:233` | Vrais tokens : xs=4, sm=8, md=16, lg=24, xl=32. |

Pas de test runtime nécessaire pour ce livrable de proposition ; PNG rendu et inspecté visuellement. Les composants RN restent inchangés. L’essai du fondateur et son GO restent requis avant une nouvelle publication.
