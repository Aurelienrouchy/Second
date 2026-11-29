# Passation — 28 novembre 2026, mise à jour V1 des stores

## Suivi actif demandé après les soumissions

Le fondateur demande maintenant de surveiller la validation et de le prévenir quand1.0.3 est publique sur **les deux** stores. **Google1.0.3 est publique au Canada**, confirmé28novembreà23h42Toronto ; Apple reste1.0.2 dans la lecture fraîche de23h52, attente de sa mise en ligne. Le reste du document décrit les soumissions initiales ; ne pas relancer les builds.

Surveillance en cours dans cette tâche, lectures publiques toutes les5minutes, **aucun cron/heartbeat/automation planifiée**. Processus propre au suivi : PID4209, sessionexec65732, script `/tmp/seconde-v1-public-store-watch-20261128/watch_public_stores_v2.py` ; reçu actif `latest-state-v2.json`, coordonnées complètes `ROOT_MONITOR_SESSION.json` dans ce même dossier. Revalider le chemin exact avant tout signal au PID. V1/session91699 arrêtée et confirmée sortie130 ; ne pas la relancer ni créer un second watcher. Le compteur de succès exige1.0.3 sur les2stores dans la même passe. Une lecture Apple avec nonce évite un cache CDN24h constaté ; contrôles d’identité inchangés. Les deux consoles privées sont relues environ toutes les heures et les notifications officielles du compte Gmail connecté environ toutes les15minutes. Ne prévenir qu’en cas de changement significatif, refus ou disponibilité des deux stores.

Le watcher reste un processus de la tâche active, sans garantie de réveil d’un chat arrêté. Continuer son suivi avec write_stdin sur la session tant qu’il tourne ; sortie0 +BOTH_PUBLIC_1_0_3 → relire le reçu, confirmer les versions et notifier le fondateur. Aucun objectif de surveillance terminé tant qu’Apple n’est pas confirmée publique.

## Où en est le travail

✅ Correctifs Home, recherche photo, ouverture caméra Vendre, avatar/profil, status bars, notifications et fiche produit codés. Dernier polish spacing/typo/couleurs inclus ; prix, ancien prix, badges outline taille/état et CTA conservés exactement. ✅ Dernier client installé sur l’iPhone et recette finale20/20PASS. ✅ Code commité/poussé avant les builds. ✅ iOS1.0.3(44) envoyé en examen, statut Waiting for Review. ✅ Android1.0.3(23) qualifié8/8, importé, envoi confirmé : Modifications en cours d’examen. Vérifications rapides automatiques Google encore en cours au dernier constat. **Mise en ligne automatique après approbation des stores ; ne pas annoncer une disponibilité publique déjà acquise.**

GO explicite du fondateur : « Ok, c’est bon, tu peux envoyer en prod pour les deux stores ». Le STOP antérieur est révoqué. Cette autorisation inclut les derniers ajustements demandés et les soumissions effectives ; aucun nouveau GO général n’est nécessaire. Aucun déploiement serveur requis pour ce lot UI.

Source runtime soumise : **`d2264ffcfa9606e6e3455928d59a8637a3abb6e8`**, branche `codex/v1-camera-profile-hotfix-20261128`, SDK57, dépôt `/tmp/seconde-v1-git-release-20261125`. Runtime1108fichiers SHAa82293ca3e3b8e2eeacb77a4fba7b3930822b80be26314a3222c35248205dcb0. La racine `/Users/aurelien/dev/Second` reste SDK56 avec les travaux du fondateur : **ne pas y copier le runtime candidat, ne pas y stage/commit/push les changements existants**. Seuls les rapports sont synchronisés à la racine. Préserver Metro8081.

Commits code : `d2264ffc` dernier polish, `81c39a5b` fiche produit, `18fef942` headers/notifications, `7f4df608` caméra sans loading, `032eab29` premiers correctifs. La mise à jour finale de cette passation est un commit documentaire séparé ; lire gitlog/upstream pour son SHA.

## À lire en priorité

| Fichier | Objet |
|---|---|
| `_audit-reports/V1-STORE-PUBLICATION-2026-11-28.md` | Reçus des deux builds, qualification, soumissions et limites |
| `_audit-reports/V1-ARTICLE-UI-POLISH-2026-11-28.md` | Dernières modifications, exceptions prix/badges/CTA et contrôles |
| `_audit-reports/V1-ARTICLE-LAYOUT-IMPLEMENTATION-2026-11-28.md` | Structure de la fiche validée et recette précédente |
| `_audit-reports/V1-HEADER-SURFACES-2026-11-28.md` | Preuves status bar/header et notifications |
| `_audit-reports/V1-SELL-CAMERA-LATENCY-2026-11-28.md` | Gardes caméra et limites de mesure à froid/console |

## Baseline de santé et recette

Dernier polish : appTSC0, ESLint0warning/erreur, frontières0, diffcheck0 ; Jest **4suites/29testsPASS**, sortie0, openHandles[]. Fiche précédente : functionsTSC0, Vitest app **33fichiers/356testsPASS**, sortie0. Chiffres relus dans les reçus, pas de nouvelle exécution inutile pendant la publication. Prix/badges/CTA :14styles protégés + composantCTA identiques. Aucun déplacement de fichier.

Dernier replay iPhone réel : **20/20PASS**,43,8s,0failed/errored/skipped : Home→fiche→détails/description/remise/vendeur→profil→retour fiche→CTA. Warning idleHome conservé. La capture supplémentaire après replay a échoué car le téléphone était de nouveau en veille ; ne pas transformer cela en PASS visuel supplémentaire. L’essai de secours sur simulateur a échoué sur l’attente AXHome malgré une captureHome visible ; ce test n’est pas qualifié et son recorder a été terminé honnêtement.

Client réellement testé : **v7-article-polish**, Dev Release com.seconde.app.dev/FirebaseDev, JSf949748ec1997f10e41167651f62123584b099533a8c47bcf03cc73fa8685dcc. Installation CoreDevice0, données conservées. Reçus `/tmp/seconde-v1-camera-profile-hotfix-20261128/`. Buildstatus dit installedfalse parce que l’installation possède son reçu séparé ; ne pas confondre.

Binaires stores : **8/8 gates chacun**, FirebaseProd natif+HBC, tous5flags fermés, Hermes250829098.0.17, OTAoff, signatures existantes. Tests statiques ≠ replay natif Android ; limites détaillées dans le rapport. Parseur HBC historique fragile corrigé seulement dans une copie privée Android, contre-revu, **5/5 tests** positifs/négatifs ; ni runtime, ni AAB modifiés. Ne pas réutiliser aveuglément les anciennes ancres codées en dur.

Historique non réexécuté pour cette UI : Jest global caméra231suites/2274testsPASS ; backend global59fichiersFAIL/100PASS/17skip,1061testsFAIL/1696PASS/186skip, subtreefunctions52813e2573d7486f2445fbe5850bf4e2d847dce8. Serveur/règles/dépendances inchangés ; backend/sécurité non rejoués. Tout écart doit être investigué avant attribution au travail courant.

## Ce qui reste à faire et limites

| Angle | État |
|---|---|
| Apple | Soumission7ed5f4cc-fe92-4b63-b8d0-174dd1cfa7a6,1.0.3(44),Waiting for Review ; publication automatique après approbation, tous utilisateurs. Ne pas resoumettre ni reconstruire sans nouveau besoin. |
| Google | Build18804df8-f4ca-4805-ab3e-2f1474e66725,1.0.3(23),release5 de production100%,envoi accepté dans Modifications en cours d’examen ; contrôles rapides automatiques en cours au dernier constat. Publication gérée désactivée, donc mise en ligne après approbation. Aucune action d’envoi supplémentaire attendue. |
| Caméra à froid | Fondu350ms/première vraie image avec scène éclairée restent une mesure à qualifier personnellement ; V6à0,87s n’est pas un benchmarkV7. Aucun spinner d’ouverture réintroduit. |
| Logs physiques | Consoledevicectl précédente CoreDevice3, zéro métriqueSELL ; aucune absence d’erreur console prouvée. Ne pas inventer une console verte. |
| Accessibilité | DynamicTypegrand non exercé en natif. Aucun réglage OS changé. |
| Effacement historique | ReçuProd valide jusqu’au25décembre2026à22:55UTC, inchangé ici ; suivi de renouvellement à reprendre séparément. |

## Pièges et reprise

- Ne jamais réinitialiser/nettoyer les arbres sans stash et accord ; hooks auto-commit actifs, ne pas réécrire leur historique. Push et stores explicitement autorisés ici. Aucun firebase--force.
- Agents : vérifier les affirmations avant action, toujours avant suppression. Agent terminé : followup_task pour réactiver. Agents iOSfinalstore et Androidhotfix ont livré les reçus ; aucun upload Android fait par l’agent, Root gère l’interface.
- TSC ne vérifie pas chaînes jest.mock/importstype/texteMaestro ; grep après tout déplacement. `.claude/skills/*` peut lier `.agents/skills/*` : lire avant écrire.
- Natifs via app.config/prebuild ; cache Metro salé par env et garde Application.applicationId à conserver. Anciens DevV1–V3 embarquant JSProd invalidés. Aucun contenu/compte/secretProd copié en Dev.
- Caméra : préserver UID/objetSDK/génération/focus, fermeture irréversible et RPC frais avant actions. Pas de caméra permanente Home ni loading d’ouverture.
- AX et pixels peuvent décaler pendant scroll ; attendre idle et sélecteur stable. Screenshotdiff exclut la status bar : compléter couleur. Duréeoutil ≠ latenceapp. Ne pas diffuser vidéoAuth/captures de saisie/secretsArgent.
- ChromeDOM indisponible «debugger unattached» après reprise ; CUA natif fonctionne. Filtrer les retours AX des champs privés avant émission, ne pas afficher de formulaire de revue complet. Upload Android via picker natif après essai API indisponible ; aucune nouvelle permission d’extension.
- Aucun takeover, recorder, profiler ou capture réseau en attente. Metro de secours8094/session71691 laissé pour réutilisation, ne pas arrêter les services d’autres tâches. Aucun nouveau service/clé/analytics ajouté.

## Attente du fondateur

Les deux soumissions demandées sont effectuées, en conservant le rendu validé et le prix actuel. Les validations externes sont en attente ; aucune nouvelle décision générale à demander. En cas de rejet réel, reprendre le motif précis sans reconstruire les deux plateformes automatiquement. Skills utiles : expo-deployment pour la suite stores, second-handoff pour la passation, guides Argent pour une prochaine recette réelle.
