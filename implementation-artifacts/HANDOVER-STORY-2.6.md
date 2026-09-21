# Compte rendu de développement — STORY 2.6 : le mat, et la sanction en fin de tour

*Rédigé le 2026-09-20, complété le 2026-09-21 après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-21 : les 9 défauts traités, relecture close

## En une phrase

À chaque `endTurn`, avant de passer la main, `endOfTurn` lit la position : le camp qui finit son tour en échec perd son héros ; sinon le héros adverse en échec sans case de fuite est mat et ne joue pas ; sinon, s'il n'a aucune case de fuite sans être en échec, il est acculé et on le dit. Rien de nouveau n'est calculé : `isInCheck`, `escapesOf`, `isCornered`, avec la classe du héros dedans.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/match/end-of-turn.ts` · `turn.ts` | **Nouveau.** `endOfTurn(match, side) → Played` : la sanction, le mat, l'acculé, dans cet ordre ; le premier qui finit la partie la finit. Il lit le héros par le `heroOf` de `turn.ts`, **le même** qu'à la création et au début du tour — un fait, une garde, un message *(relecture)* |
| `packages/engine/src/match/end-of-turn.test.ts` | **Nouveau.** 13 tests, valeurs en clair : le tour 12 du PRD §11, une case de fuite qui reste, le §5.2 classe par classe, la sanction et ses trois résolutions, la charge du Guerrier, le bloqueur écarté *(hors d'échec avant, le pas accepté, puis la mort)*, les deux héros en échec, l'acculé et ses deux contre-exemples, la garde du héros manquant. Après un mat, **six** actions sont refusées, `resign` compris |
| `packages/engine/src/match/play.ts` | `endTurn` appelle `endOfTurn` avant de passer la main ; une partie finie ne passe pas la main — pas de `turnBegan`, pas de cristal, pas de pioche |
| `packages/engine/src/match/match.ts` | `CHECKMATE` ; `OUTCOMES` : `resignation`, `heroDied`, `checkmate` |
| `packages/engine/src/match/event.ts` | Trois événements : `heroDied { side, square }`, `checkmate { side }`, `cornered { side }` — les deux premiers portent le mot de l'issue, importé de `match.ts` : un mot pour un fait |
| `packages/engine/src/match/text.ts` | Les trois phrases ; `over — lower wins by checkmate` sort de `renderMatch` sans rien changer |
| `packages/engine/src/match/index.ts` | `CHECKMATE`, `CORNERED` exposés — **pas `endOfTurn`** : `play` reste la seule porte *(relecture)* |
| `packages/engine/src/match/play.test.ts` · `text.test.ts` | Vingt événements et trois issues en clair ; les trois phrases ; `renderMatch` d'une partie matée — même nombre de tests |
| `packages/engine/src/match/activation.test.ts` | Les tests des crochets de la 2.5 faisaient finir son tour au bas sur la position du §5.2 : **le mat les arrêtait**. Le haut ouvre maintenant la partie — `newMatch(…, UPPER)` —, même nombre de tests |
| `scripts/board-views.test.ts` | **+1 test** : le tour 12, à l'octet près |
| `Docs/commandes.md` | La sous-section « la fin du tour : le mat, la mort du héros, l'acculé », avec le tour 12 |
| `Docs/PRD.md` | §4.6 : la mort du héros a deux causes — en échec à la fin de son tour, **d'où que vienne l'échec** *(ACTÉ le 2026-09-20)*, ou frappé par le héros adverse voisin *(2.3)* · **§11, le tour 12, réécrit** *(relecture)* : mat à la fin du tour de A, B ne joue pas — le texte faisait encore jouer B et mourir « échec non résolu » |
| `Docs/architecture.md` · `board/check.ts` · `control.ts` · `square-set.ts` · `control.test.ts` | Huit mentions de « la recherche de mat » / « the mate search », l'ancien modèle : réécrites *(relecture)* |
| `.claude/rules/language.md` | `endOfTurn`, `checkmate` et `cornered` comme événements, la sanction ; la ligne de `Reason` ne dit plus « bientôt le mat » |
| `implementation-artifacts/STORY-2.6-le-mat-et-la-sanction.md` | La story ; la lecture confirmée le 20 est passée de « à trancher » à « tranché » ; ✅ DONE avec la relecture |

**Dans l'arbre de travail sans être de cette story :** rien — la 2.5 est commitée.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **762 tests, 0 échec**, 24 fichiers — 746 à la clôture de la 2.5, soit **+16** |
| `npm run coverage` | **100 %** — 1073/1073 instructions, 642/642 branches, 188/188 fonctions, 965/965 lignes *(une garde de moins : le `heroOf` partagé)* |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 16 : `end-of-turn.test.ts` +13 · `no-class-names.test.ts` +2 *(un fichier de plus à lire, deux tests par fichier)* · `board-views.test.ts` +1.

## Les 9 défauts de la relecture, et ce que j'en ai fait

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 | `resign` après un mat promis, absent, non déclaré | Ajouté à la boucle des refus : six actions, `resign` des deux camps compris |
| 2 | Le PRD §11 racontait le tour 12 dans l'ancien modèle | Réécrit : mat à la fin du tour de A, B ne joue pas ; la correction est datée dans le texte |
| 3 | `endOfTurn` exporté hors du paquet, une seconde porte | Retiré de l'index ; le test l'importe de son fichier |
| 4 | Trois assertions creuses sous « no hand-over » | Remplacées par ce qui prouve : `phase` reste `free`, pas de `turnBegan` |
| 5 | Deux `heroOf`, deux messages pour un fait | Un seul, celui de `turn.ts`, exporté et partagé |
| 6 | `CORNERED` pour une position ; le test du bloqueur ne prouvait ni l'absence d'échec avant ni le pas accepté ; un commentaire interrogatif | `THREE_MELEES` ; le test affirme les deux ; le commentaire dit ce qui est |
| 7 | « et bientôt le mat » dans le glossaire | Corrigé |
| 8 | Huit « recherche de mat » / « mate search » | Réécrits en lecture de position, dans l'architecture et dans quatre fichiers du plateau |
| 9 | La story rangeait dans « à trancher » ce que le PRD disait acté | La story dit « tranché le 2026-09-20 », comme le PRD |

## Les mutations du critère de fin, rejouées

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets les fichiers à l'identique *(vérifié par `diff`)*.

| Mutation | Tests qui tombent |
|---|---|
| Le mat lu avant la sanction | **1** — *« comes before the mate: both heroes in check »* |
| Les cases de fuite lues avec le héros encore sur le plateau — précisément : `neighbors(hero) − blocksMovement(side) − controlOfSide(side, board)`, le plateau tel quel, à la place d'`escapesOf` | 5, dans 3 fichiers |
| La main passée même quand la partie est finie | 7, dans 2 fichiers |
| `cornered` oublié | 1 |
| La sanction oubliée | 4 |
| Le héros mort laissé sur le plateau | 2 |
| Aucune case de fuite compté comme mat, en échec ou non | 1 — l'acculé |
| Le camp maté déclaré vainqueur | 4, dans 3 fichiers |

Huit mutations, huit tuées.

## Mes écarts par rapport à la story

1. **Les événements `heroDied` et `checkmate` portent le mot de l'issue** : `event.ts` importe `HERO_DIED` et `CHECKMATE` de `match.ts` au lieu de déclarer deux constantes de plus pour la même chaîne. La story disait « `EVENTS` gagne `checkmate`, `heroDied`, `cornered` » sans dire comment ; c'est le glossaire qui a tranché — un mot pour un fait.
2. **Les tests des crochets de la 2.5 ont changé de mise en place** : le haut ouvre la partie au lieu de recevoir la main d'un `endTurn` du bas, parce que ce `endTurn` mate désormais le héros du §5.2. Rien d'autre n'a bougé dans ces tests ; c'est le mat qui fait son travail.
3. **La garde du héros manquant** est celle de `turn.ts`, partagée — *« mark one unit with /hero »* —, testée à la main depuis `endOfTurn` : `play` ne l'atteint jamais.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board play lower consecrate:white,endTurn "e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n"` — *« lower ended their turn »*, *« upper is checkmated — in check, nowhere to go »*, *« over — lower wins by checkmate »* ; l'état d'après dit `over`, le haut n'a ni cristal ni carte, le héros maté est toujours en h5. C'est la sortie documentée, tenue par `board-views.test.ts`.
- La même position avec l'archer en h1 : le tour passe, `upper to play, consecrating`.
- `grep` des mots interdits et du « fuite » nu sur la story, `Docs/commandes.md`, `Docs/PRD.md`, le glossaire : rien.

## Ce sur quoi je demande au relecteur d'insister

- **L'ordre des deux moments** n'est tenu que par un test — celui où les deux héros sont en échec. Le relecteur devrait relire cette position : le roi du bas en e1 sous un arc du haut en e4 tirant vers le sud, le héros du haut maté en h5.
- **La sanction après une charge** : le Guerrier charge de g5 vers h5, dans la ligne de l'archer, et finit son tour là. Le test dit qu'il meurt. C'est la règle actée le 20.
- **`renderMatch` après la sanction** : le héros mort n'est plus sur le plateau, l'en-tête dit `over — … wins by heroDied`. Aucun test ne lit cette ligne-là précisément ; `text.test.ts` lit celle du mat.

## Ce qui n'a pas été fait

- **La limite de tours, l'horloge, la victoire aux points** — 2.7 ; le PRD §4.4 les laisse ouverts.
- **Le sort réactif** qui pourrait défaire un mat — Epic 3.
- **L'affichage `escapes` ne dit toujours pas « MATE »** — il montre l'échec et l'absence de case ; prononcer le mat est l'affaire d'une partie, donc de `play`.
- **Rien n'est commité.** Aucune demande.
