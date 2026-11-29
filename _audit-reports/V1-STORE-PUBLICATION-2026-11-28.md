# Mise à jour V1 — suivi des deux stores

## Disponibilité publique confirmée sur les deux stores

**1.0.3 est publique au Canada sur les deux stores, vérification commune le29novembre2026à11h57min30sToronto (16:57:30UTC).** Le fondateur a été prévenu dans le chat ; le watcher a émis `BOTH_PUBLIC_1_0_3` puis s’est terminé normalement, sortie0. Aucun processus de suivi ni automation planifiée restant pour ce jalon.

| Store | Preuve publique officielle |
|---|---|
| [App Store Canada](https://apps.apple.com/ca/app/seconde/id6757828492) | Apple Lookup : trackId6757828492, bundleIdcom.seconde.app, Seconde., version1.0.3 ; date de publication29novembreà11h50min52sToronto, antérieure au contrôle. |
| [Google Play Canada](https://play.google.com/store/apps/details?id=com.seconde.app&hl=fr_CA&gl=CA) | Métadonnées publiques de l’application exactecom.seconde.app/Seconde : version1.0.3 ; première confirmation28novembreà23h42Toronto, reconfirmée dans la passe finale. |

Reçu final figé : `/tmp/seconde-v1-public-store-watch-20261128/both-public-20261129T165730Z.json`, SHA256 `e565392198e77510c08063f6bc09d376e19cbb914e8ea7021f2fec53da0ef6f1`. Les deux identités sont validées et les deux versions exactes1.0.3 dans la même passe. Reçu Google initial : `/tmp/seconde-v1-public-store-watch-20261128/google-public-20261129T044224Z.json`.

Lecture Apple avec nonce : `TCP_MISS` local+distant constatés, pour éviter un cache CDN24h observé sur la requête canonique malgré no-cache. Script privév2 SHA256 `7fcc86a39937b99b6bb739af9ed80c9a20b0c79f58da09e39904f8701dd0e229`,17/17testsPASS et contre-revue ; aucun code app modifié. La session privée Apple a expiré après la lecture Waiting for Review du29novembreà4h48Toronto ; le résultat final repose sur la disponibilité publique officielle. Les sections suivantes conservent l’historique des builds et soumissions.

## Source et recette

GO explicite du fondateur pour les deux stores. Derniers ajustements demandés inclus. Source SDK57 figée et poussée : `d2264ffcfa9606e6e3455928d59a8637a3abb6e8`, branche `codex/v1-camera-profile-hotfix-20261128`, arbre propre. Runtime : 1108 fichiers, SHA256 `a82293ca3e3b8e2eeacb77a4fba7b3930822b80be26314a3222c35248205dcb0`.

Dernier client installé sur l’iPhone : Seconde Dev, Firebase Dev, JS `f949748ec1997f10e41167651f62123584b099533a8c47bcf03cc73fa8685dcc`. Recette finale fiche → détails/description/remise/vendeur → profil → retour fiche → CTA : **20/20 PASS**, 43,8 s, aucun échec/erreur/skip. Avertissement de stabilisation Home conservé. La capture supplémentaire après recette n’a pas été obtenue, le téléphone ayant été remis en veille ; aucun PASS visuel supplémentaire n’est revendiqué. Reçu `FINAL_NATIVE_REPLAY.txt`.

Contrôles du dernier polish : TSC app, lint et frontières verts ; Jest 4 suites/29 tests PASS, sortie normale0, aucun open handle. Prix, ancien prix, badges et CTA inchangés par comparaison des styles protégés et du composant CTA. Les contrôles antérieurs de la fiche incluent Vitest app 33 fichiers/356 tests PASS et TSC functions0 ; pas de nouvelle modification serveur.

## iOS

Build EAS local réel terminé, sortie0 : **1.0.3 (44)**. Entrées gelées `ios/final-source-01/LOCAL_IOS103_FROZEN_INPUTS.json`, SHA256 `b4195a4c286695483c798a63f1941afcc775aef028857d778f57d1d3b1583074`. Tentative `final-attempt-01`. IPA SHA256 `9a769e57f24ec7976707d073278729ed572604c0a22add84d1dd9c5bc3ebad95`. **8/8 gates PASS**, reçu `ios/binary-qualification/final-ios-01/qualification.json`, SHA256 `bc79146604a1cb0c0fca3790a9d5bbd018395dcd4d306e71a7e721db49d77007`, relu par Root. Lecture indépendante Root : `ITSAppUsesNonExemptEncryption=false`.

Nettoyage temporaire constaté par le reçu `SIGNING_CLEANUP_VERIFIED.json`, relu par Root : P12 exact supprimé, keychain temporaire et workingdir absents, profil retiré. Pas de nouveau certificat, profil ou abonnement. Upload exact IPA via EAS submit production, sans setup automatique TestFlight, sans `--latest`, terminé sortie0 : job réel `baf6b7fc-4f75-4442-9150-167e40c88265`, reçu `ios/upload-final-ios44/UPLOAD_COMPLETION.json` relu par Root.

Root a d’abord constaté dans l’interface TestFlight de Seconde Prod **Version1.0.3, build44, Processing**, upload28novembre2026à21:51locale, puis **Build44 Ready to Submit**. Le traitement s’est terminé avant l’attachement et la soumission décrits ci-dessous.

**État lors de l’envoi : 1.0.3 (44), Waiting for Review**, constaté par Root après dialogue «1 Item Submitted», puis page de détail de l’examen. SubmissionID `7ed5f4cc-fe92-4b63-b8d0-174dd1cfa7a6`, date interface28novembre2026à21:59locale. Reçu sans données privées : `APPLE_REVIEW_SUBMITTED.json`. Notes1.0.3 conservées, build44 attaché et enregistré, publication automatique après approbation pour tous les utilisateurs. **Résultat final :1.0.3 publique au Canada, preuve en tête du rapport.**

## Android

L’outil Expo connecté ne peut pas créer de build faute de dépôt GitHub lié ; aucun job issu de cet essai. Repli CLI EAS existante, un seul job réel : `18804df8-f4ca-4805-ab3e-2f1474e66725`, **1.0.3 (23)**, STORE/production, commit final exact. Aucun achat ni changement de forfait. Build FINISHED à03:09:06.978Z, AAB téléchargé `/tmp/seconde-v1-final-store-release-20261128/android/seconde-1.0.3-23-production.aab`,143673156octets, SHA256 `a716717225bb35e33d02f77203c95800d68e211de256c06f878a4f6a3109d2e2`.

Qualification finale **8/8 gatesPASS**, reçu `android/qualification-02/qualification.json`, SHA256 `3512f2959027be204e9b08e5b581db6fd2287c1211e4a1d82ee071a8f3c3b974`, lu par Root. Signature couvrant1863entrées, aucun payload non signé, certificat d’upload identique à21. Natifs et HBCProd, émulateurs/QA/paiements/livraison/commercefalse, Hermes0.17 par ABI, OTAoff.

Le parseur historique a été corrigé en **copie privée seulement** :0occurrence d’une ancre codée en dur ne signifiait pas deux environnements. Lecture structurelle HBC98, bornes et footer, shape table exacte ; logique du résolveur et des booléens inchangée. Delta relu par Root et reviewer indépendant. Parseur SHA256 `8f4b54c4fe18a2167456972f3bb02cc8a9a2906c8e77985a5f96dcb91ea00d0f`. Matrice **5/5PASS** : AndroidProd, iOSProd, Dev refusé commeProd, booléens modifiés avec footer recalculé refusés, footer corrompu refusé. Matrice SHA256 `778a18b2cdbcd6aa0c744b3dd0e22cb18ce9e2e49c0c9747c7d55c0c49fefa04`. AAB et source inchangés.

**État lors de l’envoi Google Play : «Modifications en cours d’examen»**, après confirmation finale «Envoi des modifications pour examen». Release5 de production **23(1.0.3)**, déploiement100% sur les pays déjà ciblés, notesFR enregistrées. Les vérifications rapides automatiques étaient en cours au constat initial (18%, UI : maximum12minutes) ; l’envoi à l’examen suivait automatiquement leur fin. Reçu `GOOGLE_REVIEW_SUBMITTED.json`. **Résultat final :1.0.3 publique au Canada, preuve en tête du rapport.**

Root a téléversé l’AAB qualifié exact via le sélecteur natif CUA, après indisponibilité de l’API navigateur avant sélection de fichier ; puis constaté23(1.0.3) dans l’aperçu, aucune perte d’appareil compatible indiquée, release prête sans erreur bloquante. Pas de nouvelle clé ni permission d’extension. Publication gérée désactivée : mise en ligne automatique après approbation Google.

## Isolation et limites

Les binaires stores ciblent `com.seconde.app`, Firebase `seconde-b47a6`, tous les flags émulateurs/QA/paiements/livraison/commerce faux. Aucun déploiement serveur requis pour ce lot UI, aucun secret ou contenu Prod copié vers Dev. La racine SDK56 avec travaux du fondateur reste intacte ; le candidat est dans `/tmp/seconde-v1-git-release-20261125`. La clôture du suivi n’a modifié que les rapports, aucun binaire ni runtime.

Pilotage Chrome DOM indisponible après reprise (« debugger unattached ») ; accès natif CUA à Chrome fonctionnel, états des deux soumissions relus. Filtrer les champs privés avant toute émission d’AX : le retour natif Apple peut contenir les identifiants de revue en clair. Les deux onglets stores sont conservés comme résultats. Aucun takeover utilisateur, recorder ou capture en attente.
