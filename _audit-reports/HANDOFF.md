# Passation — 28 novembre 2026, correctif V1 caméra et profil

## Où en est le travail

✅ Correctifs demandés implémentés dans le candidat SDK57 `/tmp/seconde-v1-git-release-20261125`, branche `codex/v1-camera-profile-hotfix-20261128`, base c81c9f0b. Runtime figé V6. ✅ Recette physique iPhone terminée : connexion Dev, premier Vendre, photo locale1/5 sans Enter, retrait0/5, fermetureAccueil ; recherchephoto commandes/flip/fermeture ; profil tiers et Articles/Avis. ✅ Android : replays caméra/profil documentés. 🔶 Commit/push, builds et soumission **1.0.3** en cours ; ne pas annoncer cette version en ligne. Aucun nouveau commit de cette session à cet instant.

La racine SDK56 contient de nombreux changements du fondateur et un Metro8081 : ne pas intégrer son runtime dans la livraison ni réinitialiser main. Le candidat de publication SDK57 est la source autoritative. Autorisations persistantes du chat : corrections/tests, commit/push et mise à jour des stores ; pas de nouvelle approbation générique nécessaire. Aucun déploiement serveur requis pour ce hotfix client.

## À lire en priorité

| Fichier | Utilité |
|---|---|
| `_audit-reports/V1-CAMERA-PROFILE-HOTFIX-2026-11-28.md` dans le candidat | Corrections, recette finale, essais invalidés et limites |
| `/tmp/seconde-v1-103-preflight-20261128/WORKFLOW_103_READONLY_PREPARATION.md` | Nouvelle livraison1.0.3 : EAS local iOS, cloud Android, contrôles avant envoi |
| `/tmp/seconde-v1-camera-profile-hotfix-20261128/android/ANDROID_HOTFIX_QA.md` | QA Android, précision des révisions et problèmes du transport |
| `/tmp/seconde-v1-camera-profile-hotfix-20261128/android/public-profile/PUBLIC_PROFILE_QA.md` | Profil public tiers, initiales et écarts16dp |
| Rapports historiques `v1-local-qa-2026-11-25/` | Ancien code a4e et serveurs Prod115, ne pas relabelliser en nouvelles preuves |

## Baseline de santé

Sur source V6 : appTSC0, functionsTSC0, frontières0, diffcheck0 ; Vitest app33fichiers/356tests PASS, sortie0. Jest229suites/2255tests PASS, aucun skip/todo/openHandle, MAIS les deux premiers processus sont sortis1 : getter Expo fetch initialisé pendant teardown et log après fermeture. Correctif de harness uniquement terminé dans jest.setup.js : **globale finale230suites/2256tests PASS,0skip/todo/openHandles=[], sortie normale0**, reçu jest-app-release-harness-fixed-exit.json. Runtime V6 inchangé. Ne pas décrire les premiers runs comme sortis0. Logs act/mocks non masqués.

Functions global sous invocation actuelle :59fichiers FAIL,100PASS,17skip ;1061tests FAIL,1696PASS,186skip, sortie1. Source functions identique au subtree52813e2573d7486f2445fbe5850bf4e2d847dce8 et dépendances inchangées. Familles de fixtures examinées et limites dans rapport ; pas de rejeu indépendant de la base. Ni backend global ni sécurité ne sont qualifiés verts. Règles non rejouées car inchangées. Toute différence avec ces chiffres doit être investiguée avant attribution au travail en cours.

Commandes exécutées : `npx tsc --noEmit`, functions `npx tsc --noEmit`, `npm run lint:boundaries`, `npx jest --runInBand --watchman=false`, `npx vitest run`, functions `npx vitest run`. Les preuves finales app sont jest-app-release-harness-fixed.json et son reçu de sortie0 dans le dossier privé QA.

## Ce qui reste à faire

1. Globale Jest normale0 obtenue, rapport/chiffres mis à jour ; commiter/pousser le candidat. Aucune mutation Git destructive, pas de force/amend.
2. Figer archives fraîches, inventaires et commit. Build iOS EAS LOCAL (quota cloud iOS épuisé) ; Android EAS cloud (4builds restants au préflight). Compteurs distants lus42/21, prochains attendus43/22, revalider au lancement.
3. Contrôler les vrais artefacts1.0.3 : application com.seconde.app, Prod natif ET JS embarqué, QA/paiement/livraison/commerce/emulators fermés, source final figée et signature. Parser privé `verify-embedded-firebase-target.py` requiert7checks vrais, failclosed en cas d'ambiguïté.
4. Envoyer nouvelle1.0.3 sur les fiches existantes ; Apple1.0.2(42) est déjà READY_FOR_SALE, ne pas retirer42. Nouvel envoi EAS ne suffit pas : attacher et soumettre la version Apple. Google actuel à relire. Pas de nouveau service account, accord ou projet à créer.
5. Mettre à jour cette passation après les véritables reçus, avec IDs et statuts, puis pousser les preuves documentaires nécessaires.

## Pièges et preuves natives

**Cible embarquée** : premiers builds locaux avaient natif Dev mais JS Prod à cause du cache Metro. Ne pas utiliser leurs observations comme acceptation Dev. Erreur corrigée par cacheVersion tenant compte des env publiques ; matrice ReleaseDev→Prod→Dev3/3 sans reset global. Garde Application.applicationId avant toute initialisation Firebase (pas les seules extras manifest qui peuvent venir de Metro). Aucun compte/contenu Prod créé ou copié vers Dev. Installation de test réinitialisée proprement.

Dernière app physique valide : Dev Release JS SHA2561f57b7ee1229be8abe2ec58d0ab630bff992cfe649d85792c91ad4ccc96df881,1107fichiers runtime source vérifiés ; cible Dev et QAtrue, autres railsfalse, signature0. Client App Store préservé. Ce n'est pas l'IPA Prod signée finale. V4 avait encore un clavier invisible interceptant le déclencheur ; Enter était un diagnostic, pas un PASS. V6 a réussi sans ce contournement. Captures/logs/YAML privés sous `/tmp/seconde-v1-camera-profile-hotfix-20261128`.29étapes premierVendre/recherche et13profil observées mais pas rejouées intégralement. Deux alias temporaires de secrets Dev retirés ; valeurs originales du fichier ignoré préservées.

Pour les alertes système iPhone, `launch-app com.apple.springboard` expose le vrai dialogue AX, sans aller à l'accueil ; réenregistrer ensuite com.seconde.app.dev. Une capture ou un arbre AX peut être périmé après reactivation ; re-décrire. Une attente AX réussie ne prouve pas une commande visible : voir reproductionStore42. Android transportArgent pouvait garder une ancienne image ; captureADB indépendante nécessaire avant qualification. Ne pas arrêter tous les serveurs ni le Metro utilisateur8081. Metro QA8094 conservé.

Les photos publiques null restent des initiales ; aucune fixture positiveURI native qualifiée. Vignette d'article dans Messages distincte de l'avatar de membre. Pas de reprise de snapshot privé dans le DTO public, ni de changement du consentement.

Les agents peuvent se tromper : vérifier soi-même avant action, surtout avant suppression. tsc ne voit ni chaînes jest.mock ni imports type ni assertions UI ; vérifier après déplacement. Les tests nouveaux de régression ont été rouges avant correctifs. `.claude/skills/*` peut cibler les skills partagés : lire avant écrire. Hook auto-commit actif, ne pas réécrire l'historique. Jamais reset/clean/checkout destructif sans stash et accord ; pas de force-push ni firebase--force. Les autorisations explicites du chat permettent les push/stores demandés ; elles n'autorisent pas une modification serveur sans rapport avec le hotfix.

Reçu privé d'effacement Prod historique expire le25décembre2026 à22:55UTC ; pas renouvelé ici. Aucun Datadog, nouveau service analytique, clé ou infrastructure ajouté.

## Décisions et skills

Aucune nouvelle décision fondateur pour le périmètre autorisé. S'il faut une intervention matérielle/connexion, expliquer le blocage concret. Skills appliquées : diagnose, react-native-best-practices, expo-deployment, guides Argent et second-handoff. Reprendre agents camera_sell_fix, production_binary_verification, v1_jest_repair, public_avatar_fix et android_hotfix_verification selon leurs responsabilités ; runtime figé, pas d'édition spontanée après build.

## Attente du fondateur

Corriger la recherchephoto bloquée, le premier Vendre/fondu, réduire l'espace Nouveautés et l'espace au-dessus de Contacter/S'abonner, fiabiliser l'avatar ; tester sur l'iPhone connecté, puis livrer la mise à jour existante. La recette physique est terminée et le fondateur peut réutiliser son téléphone. Ne pas terminer sur une simple promesse de publication si les builds et soumissions autorisés peuvent encore avancer.
