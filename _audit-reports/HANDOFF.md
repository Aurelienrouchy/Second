# Passation — 29 novembre 2026, V1 disponible sur les deux stores

## Suivi de validation terminé

✅ La demande « Surveille la validation et préviens-moi quand la mise à jour 1.0.3 est disponible sur les deux stores » est satisfaite : **1.0.3 confirmée publique au Canada sur Apple et Google dans la même passe le 29 novembre 2026 à 11 h 57 Toronto**. Le fondateur a été prévenu dans ce chat. Google avait été confirmé le 28 novembre à 23 h 42 ; Apple indique une date de publication le 29 novembre à 11 h 50 min 52 s. Voir le rapport de publication pour les sources et le reçu final.

La surveillance de cette tâche est **arrêtée automatiquement avec sortie 0**, événement `BOTH_PUBLIC_1_0_3`. Aucun cron, heartbeat ou automation planifiée à arrêter. Reçu figé `/tmp/seconde-v1-public-store-watch-20261128/both-public-20261129T165730Z.json`, SHA256 `e565392198e77510c08063f6bc09d376e19cbb914e8ea7021f2fec53da0ef6f1`. Ne pas relancer le watcher, reconstruire ni resoumettre pour ce jalon.

Le contrôle final valide l’identité exacte de chaque application et sa version publique. Apple Lookup est lu avec un nonce pour éviter son cache CDN de 24 h ; `TCP_MISS` local et distant constatés. Les dernières lectures privées Apple étaient `Waiting for Review` le 29 novembre à 4 h 48 Toronto ; la session privée a ensuite expiré. La preuve de disponibilité finale vient des métadonnées publiques officielles, pas d’un statut privé supposé.

## Où en est le travail

✅ Correctifs Home, recherche photo, ouverture caméra Vendre, avatar/profil, status bars, notifications et fiche produit codés. Dernier polish spacing/typo/couleurs inclus ; prix, ancien prix, badges outline taille/état et CTA conservés exactement. ✅ Dernier client installé sur l’iPhone et recette finale20/20PASS. ✅ Code commité/poussé avant les builds. ✅ iOS1.0.3(44) et Android1.0.3(23) qualifiés8/8 chacun puis soumis. ✅ Version1.0.3 publique au Canada sur les deux stores ; suivi terminé et fondateur prévenu.

GO explicite du fondateur : « Ok, c’est bon, tu peux envoyer en prod pour les deux stores ». Le STOP antérieur est révoqué. Cette autorisation inclut les derniers ajustements demandés et les soumissions effectives ; aucun nouveau GO général n’est nécessaire. Aucun déploiement serveur requis pour ce lot UI.

Source runtime soumise : **`d2264ffcfa9606e6e3455928d59a8637a3abb6e8`**, branche `codex/v1-camera-profile-hotfix-20261128`, SDK57, dépôt `/tmp/seconde-v1-git-release-20261125`. Runtime1108fichiers SHAa82293ca3e3b8e2eeacb77a4fba7b3930822b80be26314a3222c35248205dcb0. La racine `/Users/aurelien/dev/Second` reste SDK56 avec les travaux du fondateur : **ne pas y copier le runtime candidat, ne pas y stage/commit/push les changements existants**. Seuls les rapports sont synchronisés à la racine. Préserver Metro8081.

Commits code : `d2264ffc` dernier polish, `81c39a5b` fiche produit, `18fef942` headers/notifications, `7f4df608` caméra sans loading, `032eab29` premiers correctifs. Documents : `1d19e829` soumissions/recette finale, `b8f7d907` Google public et suivi Apple. La clôture de cette passation est un commit documentaire séparé ; lire gitlog/upstream pour son SHA.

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
| Apple | ✅ 1.0.3 publique au Canada, confirmée le29novembreà11h57Toronto. Build soumis44, soumission7ed5f4cc-fe92-4b63-b8d0-174dd1cfa7a6. Aucune action de publication restante. |
| Google | ✅ 1.0.3 publique au Canada depuis le28novembreà23h42Toronto, reconfirmée avec Apple le29novembreà11h57. Build23, release5 de production100%. Aucune action de publication restante. |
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

Les deux mises à jour1.0.3 sont disponibles au Canada, en conservant le rendu validé et le prix actuel. Le fondateur demandait d’être prévenu à ce stade : notification envoyée dans le chat, aucune décision bloquante ni surveillance restante pour ce jalon. Les limites de recette ci-dessus restent documentées et ne constituent pas une nouvelle demande de chantier. Skills utiles pour un prochain besoin : expo-deployment, second-handoff et guides Argent pour une recette réelle.
