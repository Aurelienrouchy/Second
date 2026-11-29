# Ouverture de Vendre — reprise après refus de la V7

## État produit et publication

Le fondateur a demandé l'annulation des builds et son essai personnel avant toute reprise. Android1.0.3(22) est CANCELED, iOS1.0.3(43) a été interrompu sans IPA ; les éléments temporaires de signature sont nettoyés. Aucun nouveau binaire envoyé, aucune revue soumise. Apple1.0.2(42) et Google1.0.2(21) restent les versions publiées. Les brouillons1.0.3 restent préparés.

**La dernière version de test est Seconde Dev V7-r2, installée uniquement sur l'iPhone de test. Aucun accord utilisateur de reprise de publication n'est acquis.** Le fondateur a trouvé l'animation trop peu perceptible puis demandé de retirer le loading ajouté. Les deux indicateurs précédant la caméra ont été retirés ; le fondu350ms reste en place. Son appréciation finale reste attendue.

## Cause structurelle et corrections

L'ancien parcours attendait une vérification serveur et le brouillon avant de monter la caméra. Après connexion, le détour par le tab sell et SellLayout pouvait ajouter deux vérifications successives. La caméra locale est maintenant préparée dès l'intention authentifiée, pendant la vérification. La même instance est conservée lors de sa résolution. Aucun droit n'est mis en cache : capture, galerie et persistance attendent la décision fraîche et le choix du brouillon.

L'intention après Auth est éphémère, liée à l'UID, à l'objet SDK et à une expiration ; le passage normal iOS évite les deux routes intermédiaires. Les retours système renouvellent la vérification, avec fermeture irréversible après perte de propriétaire, SDK remplacé, erreur d'identité ou perte de focus. Un ancien RPC/finally ne peut admettre ni libérer une nouvelle opération.

Une course de rendu a été reproduite par test : un onCameraReady précoce pouvait être suivi d'un reset d'opacité dans le layout parent. Le fondu dépend désormais de l'état ready de la session, sans ce reset tardif. La transition utilise le token350ms et un raccord250ms chevauché ; ces durées de code ne sont pas des mesures natives de première image.

La revue a détecté puis corrigé une sélection de galerie perdue lors d'un retour OS avant la fin de la nouvelle admission. Le résultat reste local et lié à son propriétaire jusqu'à la décision courante ; fermeture/blur/unmount l'annulent. La garde de persistance est revérifiée après une lecture asynchrone et avant l'écriture. Les taps rapides gardent leur verrou pendant le RPC ; une pause OS libère explicitement l'opération abandonnée.

Le retrait des spinners demandé ensuite est une suppression de rendu dans SellOverlayCapture uniquement, sans nouvelle modification des gardes ou de la durée du fondu. Aucun serveur, règle, dépendance, paiement ou service analytique modifié.

## Vérifications

- Correctif principal :7suites/65tests ciblés PASS, RED observé avant les corrections de RPC suspendu, ready/opacité, double tap, galerie interrompue et lecture→écriture.
- Globale du correctif principal : **231suites/2274tests Jest PASS**,0échec/skip/todo,openHandles=[],sortie0 ; Vitest app33fichiers/356tests PASS,sortie0 ; TypeScript app et functions,frontières,diffcheck0. Source inchangée pendant les vérifications.
- Après la seule suppression des spinners : TypeScript et ESLint ciblé0 ;2suites/18tests capture et intégration PASS,sortie0. La globale n'a pas été répétée pour cette suppression visuelle.
- Revue indépendante : P2 galerie résolu, pas de nouveau bypass d'identité relevé sur le delta. La revue statique ne remplace pas l'essai natif.

## Artefact Dev réellement installé

Build local Xcode Release issu des natifs générés par Expo, sans commande EAS ni compteur store. Signature vérifiée0, bundle `com.seconde.app.dev`, Firebase `seconde-dev`, profilQA explicite, paiement/livraison/commerce/émulateurs fermés.1108fichiers runtime comparés, source inchangée pendant compilation.

Source V7-r2 SHA256 `b2402cb884042cac6c9297840f1f44ac7a1087643217d3c3d5227de6840af7ac`. JS embarqué `8ae09f0b0ecb2267bfe3cd5d97155ec74133454faa3772e783af17c85cf9598d`. Contrôle du véritable callsite Firebase et sept gates PASS. Mise à jour sur l'iPhone réussie0, données de test conservées ; application App Store intacte.

La V7 précédente, JS `ad10742c5bace0acc49cdbc4d678da737034ddd75e2a14b7ae5c617c1178d36d`, a été réinstallée proprement : bienvenue→premier Vendre→connexionDev→dialogue notifications→caméra automatique, sans correction manuelle du clavier ; photo locale0→1→0 et fermeture observées, sans upload. Sur V7-r2 : redémarrage→Vendre→commandes visibles, indicateur d'ouverture absent, puis fermeture observée. Les séquences sont exécutées/enregistrées, pas des replays complets certifiés.

## Limites de mesure — ne pas annoncer un gain natif chiffré

La baseline V6 après redémarrage montre0,87s depuis le premier changement visuel jusqu'à une image éclairée. Elle ne reproduit pas les trois secondes et ne qualifie pas une première installation. Une autre prise V6 a3,23snoires après le déclencheur blanc, ambiguës car l'objectif pouvait être couvert.

L'extrait V7 après dialogue système garde un aperçu noir : aucune première image identifiable. **La latence de première image V7 n'est pas qualifiée.** Les4938ms d'un await Argent étaient un délai de transport/test, pas une latence applicative.

Le flux console natif CLI s'est interrompu avec une erreur CoreDevice3 : aucune métrique SELL n'a été recueillie, ni absence d'erreur app démontrée par ce flux. Le code contient des diagnostics sans PII, limités à DevQA, sans nouvel envoi analytique. Les journaux HTTP agrégés Dev du port utilisé donnent44réponses200 sur deux heures, médiane0,442s/max7,995s ; méthode non filtrée, sans attribution à un geste ou appareil précis.

Vidéos, captures et logs restent privés horsGit. La vidéo Auth brute contient le formulaire de test : ne pas l'afficher ni la diffuser. Lors des essais pilotés ici, aucune photo envoyée au serveur. Le backend global conserve les échecs documentés de fixtures sur source inchangée ; aucune qualification verte supplémentaire de cette suite ou des règles.
