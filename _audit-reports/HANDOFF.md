# Passation — 28 novembre 2026, caméra V7-r2 sur iPhone

## Où en est le travail

**STOP publication : attendre l'essai personnel et l'accord explicite du fondateur avant tout nouveau build store, upload ou examen. Les anciennes autorisations ne suffisent plus.**

✅ Les builds refusés ont été annulés : Android1.0.3(22), job2f39e5a4-a197-4ee4-84ff-66462e903ad5 CANCELED ; iOS1.0.3(43) local interrompu sans IPA. Signature temporaire entièrement nettoyée, preuve privée dans `ios103-attempts/ios103-attempt1/CANCELLATION_FINAL_VERIFICATION.json`. Aucun nouveau binaire envoyé ni revue soumise. Les versions publiées restent Apple1.0.2(42) et Google1.0.2(21).

✅ Correctif de préparation caméra terminé : aperçu local parallèle au RPC, première Auth unifiée, course d'opacité corrigée, gardes de session et de persistance préservées. Revue indépendante et tests terminés. ✅ V7 Dev réinstallée et testée : Auth→dialogue notifications→caméra automatique, capture locale0→1→0 et fermeture, sans Enter ni upload.

✅ Après essai, le fondateur a dit que l'animation semblait retirée et demandé prioritairement de retirer le loading. Les deux spinners précédant la caméra sont supprimés dans V7-r2. **V7-r2 est installée uniquement dans Seconde Dev sur l'iPhone**, données conservées. Redémarrage→Vendre→commandes visibles, loading absent, fermeture observés. Fondu350ms inchangé ; appréciation finale toujours en attente. Ne pas présenter sa fluidité comme validée.

Source autoritative SDK57 : `/tmp/seconde-v1-git-release-20261125`, branche `codex/v1-camera-profile-hotfix-20261128`. Base poussée032eab2996edf7bc9d2724919e9c76a1d00c15fb ; consulter `git log` pour la sauvegarde finale du patch de performance. La racine `/Users/aurelien/dev/Second` reste SDK56 avec de nombreuses modifications du fondateur. Ne pas y copier le runtime ni réinitialiser main ; préserver son Metro8081.

## À lire en priorité

| Fichier | Ce qu'il établit |
|---|---|
| `_audit-reports/V1-SELL-CAMERA-LATENCY-2026-11-28.md` | Correction, tests, artefact réellement installé et limites de mesure |
| `_audit-reports/V1-CAMERA-PROFILE-HOTFIX-2026-11-28.md` | Correctifs antérieurs Home, recherche photo, avatar/profil et essais V6 invalidés |
| `/tmp/seconde-v1-camera-profile-hotfix-20261128/APP_V7_FINAL_CHECKS.json` | Globale app normale0, source inchangée |
| `/tmp/seconde-v1-camera-profile-hotfix-20261128/release-device-build-status-v7-r2.json` | Dernier binaire Dev et contrôles natifs/HBC/signature |

`CLAUDE.md` renvoie déjà à cette passation. Les données, vidéos et logs privés ne vont jamais dans Git. La vidéo Auth brute contient le formulaire de test : ne pas l'ouvrir ni la diffuser.

## Baseline de santé

Correctif principal : **231suites/2274tests Jest PASS**,0échec/skip/todo,openHandles=[],sortie0 ; **33fichiers/356tests Vitest app PASS**,sortie0. AppTSC0,functionsTSC0,frontières0,diffcheck0.7suites/65tests ciblés verts avec RED avant corrections. Après la seule suppression de rendu des spinners : TSC et ESLint ciblé0,2suites/18tests capture/intégration PASS,sortie0 ; pas de répétition de la globale pour cette suppression visuelle.

Commandes exécutées : `npx tsc --noEmit`, functions `npx tsc --noEmit`, `npm run lint:boundaries`, `npx jest --runInBand --watchman=false`, `npx vitest run`. Backend global inchangé rouge lors du run précédent :59fichiersFAIL/100PASS/17skip,1061testsFAIL/1696PASS/186skip. Subtree functions52813e2573d7486f2445fbe5850bf4e2d847dce8 inchangé ; dépendances/règles inchangées. Aucun nouveau déploiement serveur. Sécurité non rejouée car inchangée. Tout écart doit être investigué avant attribution au travail courant.

Le harness Jest résout désormais le getter réel Expo fetch pendant le setup, sans requête réseau ni nouveau filtre de logs ; deux anciens processus avaient des assertions vertes mais exit1 au teardown. Ne pas les décrire comme sortis0.

## Ce qui reste à faire

1. Recueillir l'essai du fondateur sur V7-r2. Son dernier message demande le retrait du loading ; il n'a donné aucun GO de publication. Ajuster ses remarques, conserver les gardes et tester la version concrète.
2. Seulement après son accord explicite, préparer de nouveaux builds/provenances depuis le code final.43/22 sont consommés ; relever les compteurs. Les anciens helpers de publication sont figés sur032e/43 et ne conviennent plus. Ne pas les relabelliser.
3. Les fiches1.0.3 sont des brouillons : Apple a28e24c7-57a4-4bbb-a02b-8c5f8c97543f, build=null ; Playrelease5, notesFR enregistrées et aucun nouveau AAB. Ne pas retirer les versions en ligne.
4. La latence native de première image V7 reste NON QUALIFIÉE : objectif noir dans la vidéo et absence de métriques console. L'essai personnel et une scène éclairée sont nécessaires avant une affirmation de performance. La prise V6 après restart donne0,87s depuis premier changement visuel, pas depuis le toucher, et n'est pas un benchmark V7.

## Artefact actuellement installé

Dev Release `com.seconde.app.dev`, Firebase `seconde-dev`, QAtrue, paiement/livraison/commerce/émulateursfalse.1108fichiers runtime comparés, source inchangée pendant le build, codesign0 et sept contrôles du vrai JS embarqué PASS. Source SHA b2402cb884042cac6c9297840f1f44ac7a1087643217d3c3d5227de6840af7ac ; JS SHA8ae09f0b0ecb2267bfe3cd5d97155ec74133454faa3772e783af17c85cf9598d. Mise à jour installée0 en conservant le compte et le brouillon Dev. App Store intacte.

Le client précédent ad10742c est la V7 avec spinner, et1f57 est la V6 refusée. Les premiers clients natifs Dev avaient par erreur du JSProd à cause du cache Metro ; ils sont invalidés. CacheVersion salée par env et identité Application.applicationId avant SDK corrigés ; ne pas retirer ces gardes. Aucun contenu, compte ou secret Prod copié en Dev.

## Pièges utiles pour la reprise

- Les rapports d'agents peuvent être faux : vérifier avant agir, surtout avant suppression. Une réponse finale d'agent exige `followup_task` pour le réactiver ; `send_message` seul ne démarre pas son travail.
- TSC ne voit pas chaînes jest.mock, imports type ou assertions UI : vérifier après déplacement. Tests de course RPC/opacity/galerie/verrou/read→write ont été RED avant GREEN.
- Un arbre AX peut conserver une vue masquée ; Home présent n'exclut pas une caméra au-dessus. Regarder la vraie image avant de toucher. Un await de4938ms n'était pas une latence app.
- Pour une alerte système iPhone, enregistrer com.apple.springboard ; les touches sur l'app derrière ne refusent pas l'alerte. Enregistreurs arrêtés. Aucun takeover navigateur en attente.
- Le flux console devicectl s'est interrompu avec CoreDevice3 : zéro métrique SELL collectée, aucune absence d'erreur applicative prouvée. Ne pas déduire une première image d'un bouton blanc. Les diagnostics ajoutés restent limités à DevQA, sans PII ni nouvel analytics.
- Preview local ne vaut pas admission : conserver UID/objet SDK/occurrence, fermeture irréversible et RPC frais avant actions. La galerie interrompue attend la gate puis adopte ou annule sans ghost. Pas de caméra permanente derrière Home.
- Hooks auto-commit actifs ; ne pas réécrire l'historique. Pas reset/clean/checkout destructif sans stash et accord, pas force-push ni firebase--force. Les autorisations de push du chat persistent ; celles de nouveaux builds de publication sont suspendues jusqu'au GO du fondateur.
- `.claude/skills/*` peut lier les skills partagés ; lire avant écrire. Ne pas arrêter le Metro utilisateur8081 ni tous les transports Argent. QA8094 peut rester disponible.

Reçu d'effacement Prod historique expirant le25décembre2026 à22:55UTC, pas renouvelé ici. Aucun Datadog, nouveau service analytique, clé ou infrastructure ajouté.

## Décisions et attente du fondateur

Il attend une ouverture naturelle après première installation/connexion, un fondu perceptible et aucun loading ajouté. V7-r2 est à sa disposition dans Seconde Dev ; publication arrêtée. Skills appliquées : diagnose, react-native-best-practices, guides Argent, expo-deployment, second-handoff. Agents camera_sell_fix et camera_open_latency_audit sont figés/terminés ; ne les réactiver que pour une demande concrète. Une validation technique Root ne remplace pas l'essai et le feu vert du fondateur.
