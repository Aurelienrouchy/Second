# Correctifs caméra et profil — 28 novembre 2026

> **VALIDATION PRODUIT REFUSÉE :** le fondateur signale une pause avant l’aperçu caméra. Builds43/22 annulés, aucun envoi. La recette V6 ci-dessous est fonctionnelle uniquement ; performances et accord utilisateur restent requis avant publication.

## Périmètre et source

Candidat SDK57 isolé : `/tmp/seconde-v1-git-release-20261125`, branche `codex/v1-camera-profile-hotfix-20261128`, base `c81c9f0b`. Le workspace principal SDK56 et son Metro8081 sont conservés. Version production préparée : **1.0.3** ; application existante `com.seconde.app`. Le build App Store observé était **1.0.2(42)**. Au moment de cette recette, aucun nouveau binaire de production n'est encore envoyé.

## Corrections

- Recherche photo : CameraView sans enfants ; commandes dans une vue sœur superposée, avec labels et identifiants. Défaut de commandes invisibles reproduit visuellement sur le build App Store42, même si son arbre d'accessibilité les annonçait.
- Vendre : transition décorative bornée à750ms avec secours JS ; commandes indépendantes de la readiness caméra, du layout interne et d'un second reveal. Croix de fermeture pendant l'attente et sortie possible pendant le chargement de permission.
- Première permission/reprise : une seule session caméra est sélectionnée avant le commit natif ; gardes internes publiées avant les layouts enfants, sans lecture de ref native ni setState dans useInsertionEffect. Les callbacks d'une ancienne caméra restent rejetés.
- Clavier après connexion : fermeture avant le callback Auth, puis fermeture au focus/retour actif de la caméra, limitée à son propriétaire et nettoyée à sa sortie. Aucun listener de clavier dans le hook partagé des caméras cachées.
- Accueil : catégories→Nouveautés44→24points, variante compacte limitée à cette section.
- Profil : statistiques→actions40→16points, actions→onglets24→16 ; skeleton aligné avec l'avatar chargé.
- Avatar : erreur image→initiales ; nouvelle URI réessayée ; nom vide sans crash. Messages et profil partagent le même DTO public en cache ; cache propriétaire distinct. Un retrait de visibilité efface immédiatement l'URI publique et annule la réponse en cours. Aucun snapshot privé copié au profil public et aucun consentement modifié.
- Compilation : cache Metro séparé selon l'environnement public de build. Identité native expo-application vérifiée avant toute initialisation Firebase ; Dev natif ne peut initialiser Prod, ni réciproquement. Extras Expo seulement complémentaires.

## Recette iPhone physique finale

iPhone13ProMax, iOS27.0.1 ; application **Seconde Dev Release** fraîchement réinstallée, bundle `com.seconde.app.dev`. Signature et cible embarquée vérifiées. JS final SHA256 : `1f57b7ee1229be8abe2ec58d0ab630bff992cfe649d85792c91ad4ccc96df881`. Compilation réussie0,1107 fichiers runtime vérifiés et source inchangée pendant le build.

Parcours observé, enregistré en29 étapes : bienvenue→Accueil→premier Vendre→connexion du compte synthétique Dev→refus notification système→caméra→photo locale0/5→1/5→retrait0/5→fermeture→Accueil→recherche photo→commandes visibles→retournement→fermeture→Accueil. **Aucun Enter ni fermeture manuelle du clavier**. Une première tentative de toucher la permission système avait visé la couche applicative ; l'alerte a ensuite été lue et refusée via Springboard. Aucun envoi de photo, aucune publication ni analyse IA déclenchée. Le compte synthétique était préexistant ; première installation de cette version ne signifie pas nouveau compte ni réinitialisation de tous les réglages iOS.

Profil public tiers observé en13 étapes : initiales TD pour une photo publique absente, actions Contacter/S'abonner correctement espacées, Articles et Avis chargés et navigation entre onglets réussie. L'ouverture de l'annonce synthétique incrémente automatiquement sa vue ; aucun contact, abonnement, message ou signalement déclenché. Un point devenu obsolète après stabilisation du scroll est conservé comme diagnostic ; ces enregistrements sont des **observations exécutées**, pas des replays certifiés. Pas de fixture publique à URI positive disponible sur ce parcours ; ce cas est couvert par tests unitaires, pas qualifié visuellement ici.

Journal natif capturé pendant ce parcours :14lignes/1447octets ; zéro occurrence de FirebaseError, permission-denied, failed-precondition, index requis, QueryCache, TypeError ou ReferenceError. Un Release journalise peu : ce constat ne prouve pas l'absence de toute erreur serveur.

Captures, YAML et logs restent privés dans `/tmp/seconde-v1-camera-profile-hotfix-20261128` ; deux alias temporaires de secrets Dev retirés après les essais. Application App Store et données Prod conservées.

## Android

Émulateur Pixel7 API34, client SDK57 Debug, projet réellement chargé `seconde-dev` vérifié. Recherche photo : deux replays8/8. Vendre avec session caméra corrigée : soak10s, capture locale0→1→0 et retourAccueil, replay11/11. Profil public tiers : replay12/12, photo absente→initiales, écarts16dp, Articles/Avis, aucune erreur de Query. Aucun URI public positif disponible. La fermeture de l'écran a été confirmée par capture ADB indépendante avant remise à zéro du seul transport Argent devenu périmé. Android a testé le hook caméra V3 ; les derniers ajustements de focus clavier V5 et garde d'identité V6 sont qualifiés sur iPhone et par tests, sans prétendre à un nouveau replay Android de ceux-ci.

## Essais invalidés et diagnostic conservé

Les premiers builds locaux portaient le nom natif Dev mais avaient réutilisé des transforms Metro Prod. L'échec de connexion du compte Dev a permis de découvrir cette erreur : leurs observations ne qualifient pas la cible Dev. Anciennes empreintes invalidées : `6c11b12b0c383775c6e34dc057259fb2b471ee610a98abc6c0cb18aa8b2410d4` et `3ecf38c7c59631224b28fcc92074cb8258a3e68642c616b583b895ec1a10abe2`. Tentatives de connexion seulement, aucun compte ni contenu Prod créé ou copié vers Dev. Application de test arrêtée, remplacée par installation propre vérifiée.

La matrice d'exports Release **Dev→Prod→Dev** passe3/3 sans suppression globale du cache. Les vérifications portent sur le véritable callsite du JS embarqué et les flags, pas seulement sur app.config/GoogleService. Le parseur privé refuse un format ambigu. La garde permanente d'identité native refuse une configuration incompatible avant getApps/initializeApp.

Un build Dev V4 correctement ciblé reproduisait encore un clavier natif invisible interceptant le déclencheur ; un Enter de diagnostic débloquait la photo. Ce parcours n'est pas un PASS du premier accès ; il a motivé le correctif de focus V5, puis la recette finale V6 sans ce contournement.

## Vérifications automatisées

Typecheck app et functions, frontières et diffcheck :0. Vitest app : **33 fichiers/356tests PASS**, sortie0. Jest : **229 suites/2255tests, aucun échec/skip/todo, openHandles=[]** ; premier et second processus sortis1 malgré assertions vertes, à cause d'une initialisation paresseuse Expo/fetch pendant le teardown, loguée après fermeture de Jest. Correctif de harness : matérialiser la vraie fonction Expo fetch pendant le setup, sans requête réseau ni substitution. Nouveau test RED avant correction, puis lot ciblé5suites/56tests sortie0. **Globale finale :230suites/2256tests PASS,0skip/todo/openHandles=[], sortie normale0**, reçu indépendant du subprocess. Les premiers exit1 restent des diagnostics, non des succès de processus. Les avertissements act/mocks restent visibles.

Tests ciblés rouges avant correction puis verts : contrat CameraView, première permission et callbacks tardifs, transition sans completion décorative, isolation du clavier, Auth, Avatar/cache et19 configurations d'identité native. Le test de gestes vendu/inverse attend désormais une vraie relecture serveur stable avant le second geste ; assertions conservées et renforcées,22/22 et répétition ciblée5/5.

## Serveur et limites

Aucun changement functions/règle/dépendance ni déploiement serveur requis. Subtree functions identique à la base : `52813e2573d7486f2445fbe5850bf4e2d847dce8`.

Suite functions globale sous l'invocation actuelle : **59fichiers échoués,100réussis,17ignorés ;1061tests échoués,1696réussis,186ignorés**, sortie1. Familles examinées : fixtures sans qualification transport/inventaire, cutoff Auth null, mocks remboursements/notifications incomplets, webhooks500. Aucun lien de code constaté avec ce hotfix client ; aucun rejeu séparé de l'ancien commit. Ne pas annoncer backend global vert. Règles de sécurité non rejouées, fichiers inchangés.

Ce rapport qualifie les correctifs demandés ; il ne certifie pas une nouvelle recette exhaustive paiement, livraison, OAuth réel ou effacement. L'IPA Prod finale reste à compiler et contrôler avant envoi. Photos privées volontairement masquées restent masquées ; la vignette d'article présente dans Messages n'est pas une photo de membre.

Revue statique finale : aucun finding P1/P2 concret sur le diff ; une partie de la revue est réalisée par l’auteur, sans remplacer la recette native. Dernière modification après build Dev V6 : harness Jest uniquement, aucun runtime changé.
