# Review — STORY 2.6 : Le mat, et la sanction en fin de tour

*Relu le 2026-09-21, sur l'arbre de travail non commité (dernier commit : `3d0d2bd`, la clôture de la 2.5).*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-21

Les 9 défauts sont traités, un par un, dans `HANDOVER-STORY-2.6.md`. `resign` après un mat est testé ; le PRD §11 dit le tour 12 comme le moteur le joue ; `endOfTurn` n'est plus une seconde porte ; un seul `heroOf` ; les huit « recherche de mat » sont réécrits. Mesures : 762 tests avant et après, couverture 100 % avant et après (1077/644/189/968 → 1073/642/188/965, une garde de moins), les deux `typecheck` verts.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le cœur tient : le mat se lit sur la position avec `escapesOf` — donc sans le héros, donc avec sa classe —, la sanction vient avant le mat, une partie finie ne passe pas la main, l'acculé est dit ; les dix-sept modifications volontaires que j'ai faites au moteur rougissent toutes, et chaque chiffre du compte rendu est celui que je mesure. Ce qui ne tient pas : un test promis par la story n'est pas écrit et l'écart n'est pas déclaré (`resign` après un mat), et le PRD se contredit sur l'exemple même que la story épingle — le §11 raconte encore le tour 12 dans l'ancien modèle, où le défenseur joue un tour avant de mourir.

## Les mesures

Prises le 2026-09-21 après la dernière modification du développeur. Comptées avec `npx vitest run --reporter=json`, jamais avec `grep`.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **762 tests, 0 échec, 24 fichiers** — 746 à `3d0d2bd` *(mesuré sur une extraction du commit)*, soit **+16** : `end-of-turn.test.ts` 0 → 13, `no-class-names.test.ts` 47 → 49, `board-views.test.ts` 87 → 88. Aucun autre fichier ne change de compte. La ventilation du compte rendu est exacte |
| `npm run coverage` | **100 %** — 1077/1077 instructions, 644/644 branches, 189/189 fonctions, 968/968 lignes. `coverage/coverage-summary.json` mesure bien `match/end-of-turn.ts` *(13/13 lignes, 10/10 branches, 2/2 fonctions)*, `match/play.ts` *(27/27, 32/32, 2/2)*, `match/text.ts` *(50/50, 54/54, 8/8)* ; 28 fichiers mesurés |
| `npm run typecheck` | 0 erreur, code de sortie 0 |
| `npm run typecheck:engine` | 0 erreur, code de sortie 0 |
| `npm run show-board play lower consecrate:white,endTurn "e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n"` | Les 21 lignes de `Docs/commandes.md`, à l'identique : `upper is checkmated — in check, nowhere to go`, `over — lower wins by checkmate`, le haut à `crystals none · hand 0 · deck 6 · activations 0`, le héros toujours en h5. Code 0 |
| Le même avec l'archer en **h1** | `upper gains a crystal — waiting for its colour`, `after: turn 1 — upper to play, consecrating`. Le tour passe. Code 0 |
| `git status` | 12 fichiers modifiés, 4 nouveaux : exactement ceux du compte rendu, rien d'autre |
| Les statuts | `STORY-2.6` et `HANDOVER-STORY-2.6` portent 🔨 EN COURS — ce qu'il faut avant la relecture |

**Les modifications volontaires du moteur, rejouées.** Sur une copie du dépôt *(avec `@card/engine` pointant sur la copie — un lien laissé vers l'original aurait fait tester le vrai moteur par `scripts/`)*, je change une chose, je lance toute la suite, je compte les rouges, je remets la copie à l'identique *(vérifié par `diff`)*. **Un zéro voudrait dire que la modification passe inaperçue.** Il n'y en a aucun.

| Ce que j'ai cassé | Tests rouges | Le compte rendu annonçait |
|---|---|---|
| `end-of-turn.ts` — le mat lu **avant** la sanction *(les deux blocs échangés)* | **1** — « comes before the mate: both heroes in check » | 1 ✅ |
| `end-of-turn.ts` — les cases de fuite recalculées à la main **avec le héros sur le plateau** *(`neighbors` moins les cases fermées moins le contrôle adverse, au lieu de `escapesOf`)* | **4**, dans 2 fichiers — le tour 12 tombe : h6, derrière le héros, paraît libre | 5 dans 3 fichiers *(sa modification n'est pas décrite assez précisément pour être rejouée ; la mienne tue aussi)* |
| `check.ts` — `escapesOf` sans retirer le héros | 15, dans 5 fichiers | — |
| `play.ts` — la main passée même quand la partie est finie | **7**, dans 2 fichiers | 7 dans 2 fichiers ✅ |
| `end-of-turn.ts` — `cornered` oublié | **1** | 1 ✅ |
| `end-of-turn.ts` — la sanction oubliée | **4** | 4 ✅ |
| `end-of-turn.ts` — le héros mort laissé sur le plateau | **2** | 2 ✅ |
| `end-of-turn.ts` — aucune case de fuite compté comme mat, en échec ou non | **1** — l'acculé | 1 ✅ |
| `end-of-turn.ts` — le camp maté déclaré vainqueur *(état · événement)* | **4** dans 3 fichiers · 2 | 4 dans 3 fichiers ✅ |
| `end-of-turn.ts` — la sanction donne la victoire au mort *(état · événement)* | 4 · 1 | — |
| `end-of-turn.ts` — `heroDied` avec le mauvais camp · la mauvaise case | 1 · 1 | — |
| `end-of-turn.ts` — `checkmate` avec le mauvais camp · `cornered` avec le mauvais camp · `cornered` lu sur son propre héros | 2 · 1 · 1 | — |
| `play.ts` — `endOfTurn` appelé pour l'autre camp | 12, dans 3 fichiers | — |
| `play.ts` — `turnEnded` placé après le verdict | 7 | — |
| `play.ts` — la main retenue dès qu'un événement sort *(l'acculé arrêterait la partie)* | 1 | — |

Huit modifications annoncées, huit tuées, avec les chiffres annoncés. Neuf de plus, toutes tuées.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture 100 % · les deux `typecheck` verts | ✅ | 762/762 · 1077/644/189/968 · 0 erreur, 0 erreur |
| Le critère de l'epic, deux tests mot pour mot : *« un héros en échec qui a une issue et ne la prend pas meurt en fin de son tour »* · *« un héros sans aucune issue est déclaré mat à la fin du tour adverse et ne joue pas »* | ✅ | `end-of-turn.test.ts:101-116` — h6 ouverte, le haut ne fait rien, `heroDied`, le héros retiré · `:51-67` — le tour 12, `checkmate`, `toPlay` reste `lower`, pas de `turnBegan`, puis tout est refusé |
| Échanger l'ordre des deux moments fait tomber la suite | ✅ | 1 rouge, mesuré |
| Lire l'échec adverse sans retirer le héros fait tomber la suite | ✅ | 4 rouges, mesuré — le tour 12 repose sur h6 |
| Passer la main après un mat fait tomber la suite | ✅ | 7 rouges, mesuré |
| Oublier `cornered` fait tomber la suite | ✅ | 1 rouge, mesuré |
| `Docs/commandes.md` montre le tour 12 ; le PRD §4.6 dit le coup du héros adverse | ✅ | `Docs/commandes.md:934-966`, sortie vérifiée à l'octet ; `Docs/PRD.md:252` |

**Les tests promis, un par un.** Le tour 12 ✅ · une case de fuite reste ✅ · le §5.2 à la fin du tour *(sans classe, guerrier, mage : mat ; voleur : pas mat, le tour passe)* ✅ · la sanction ✅ · la sanction résolue par la fuite, le meurtre, l'interposition ✅ · la charge du Guerrier ✅ *(j'ai vérifié à part qu'un héros sans classe est refusé sur h5 : `squareIsControlled` — c'est bien une charge)* · le bloqueur écarté ✅ *(vérifié à part : aucun `inCheck` avant, le pas h3 → g3 accepté, aucune autre unité ne tenait la ligne)* · les deux moments dans l'ordre ✅ · acculé, et ses deux contre-exemples ✅ · rien à dire ✅ · **la partie finie : `consecrate`, `move`, `endTurn` ✅ — `resign` ❌, voir le défaut 1** · les listes ✅ · l'affichage ✅.

**Les trois pièges de la story.** *Le mat se lit sans le héros* : `endOfTurn` appelle `isInCheck` et `escapesOf`, ne recalcule rien, et la modification qui recalcule à la main rougit ✅. *L'ordre des deux moments* : un test, une position où les deux héros sont en échec — le roi du bas en e1 sous l'arc du haut en e4 tirant vers le sud, le héros du haut maté en h5 —, et c'est le bas qui meurt ✅. *La partie finie ne passe pas la main* : `toPlay` inchangé, pas de `turnBegan` ✅ — avec une réserve sur trois des assertions, défaut 4.

**La mémoire du projet** — *« le mat se lit sur la position ; au tour de l'attaquant le défenseur est passif ; seul un sort réactif joué plus tôt peut le sauver »* — est respectée à la lettre : `end-of-turn.ts` n'essaie aucun coup, et son en-tête le dit.

**Ce que le compte rendu demandait de relire.** La position des deux héros en échec est juste *(relue case par case : e4 → e3, e2, e1 ; f5 ferme g4, g5, g6 ; h2 tire h3, h4, h5, h6)*. La charge tue comme la story l'a décidé. Le bloqueur écarté : vérifié ci-dessus. `renderMatch` après la sanction : la fonction ne lit pas le héros *(`text.ts:53-63`)*, elle ne peut pas planter ; la ligne `over — … wins by heroDied` sort du même code que celle du mat, testée.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/match/end-of-turn.test.ts:68-74` · `STORY-2.6:84` · `HANDOVER-STORY-2.6:63-67` | La story promet, après un mat : *« `consecrate`, `move`, `endTurn` → `matchIsOver` ; `resign` aussi »*. Le test parcourt `consecrate`, `move`, `endTurn` × 2 — **pas `resign`**. Le compte rendu ne le déclare pas parmi ses trois écarts. Le refus est bien là *(`play.ts:38`, la première ligne, et `play.test.ts:218-228` le prouve après un abandon)*, mais pas après un mat | Un test promis, absent, non déclaré — le défaut que chaque relecture trouve. Une ligne à ajouter dans la boucle |
| 2 | 🟠 majeur | `Docs/PRD.md:746-750` · `STORY-2.6:13`, `:48` | Le §11 raconte le tour 12 **dans l'ancien modèle** : *« Échec. B a son tour. […] Il n'a pas d'unité à interposer sur la colonne h à temps […] Fin de son tour, échec non résolu. Mat. »* Or le §4.3, corrigé le 2026-09-12, et la story — *« A joue `endTurn`. […] Le tour ne passe pas à B : il ne joue pas »* — disent le contraire : le mat tombe à la fin du tour de **A**, B ne joue pas. La story écrit *« tout est acté »*, fait du tour 12 son exemple, modifie le PRD dans le même lot, et laisse le §11 tel quel. Le texte est antérieur à la story ; mais l'epic pose *« la partie type du §11 se rejoue en test […] jusqu'au mat au tour 12 »* comme critère de fin : les stories 2.7 et 2.8 la rejoueront avec deux versions sous les yeux | Le PRD se contredit sur l'exemple que le test épingle ; celui qui rejouera la partie type devra deviner laquelle des deux est la règle |
| 3 | 🟡 mineur | `packages/engine/src/match/index.ts:62` | `endOfTurn` est exporté hors du paquet, alors que `beginTurn`, `finishTurnStart`, `move` et `attack` — les autres moitiés de `play` — ne le sont pas. Personne ne s'en sert : le test l'importe de `./end-of-turn`, `scripts/` ne le connaît pas. Le glossaire dit de `play(match, action)` qu'elle est *« la seule porte »*. Le compte rendu liste l'export dans son tableau, sans le présenter comme un choix | Une seconde porte, ouverte pour rien : l'écran de jeu pourrait un jour prononcer un mat sans passer par `play`, donc sans le refus `matchIsOver` |
| 4 | 🟡 mineur | `packages/engine/src/match/end-of-turn.test.ts:60-64` | Sous le commentaire *« no hand-over: nobody gains a crystal, nobody draws »*, trois assertions ne prouvent rien : avec la main passée à tort *(rejoué)*, `turn` reste 1 *(le numéro n'avance que quand le camp qui ouvre reprend la main)*, `crystals.available` reste `[]` *(le cristal gagné n'entre dans `available` qu'à la consécration)* et `hand` reste `[]` *(la pioche vient après)*. Ce sont `toPlay` et la liste des événements qui attrapent la modification ; le champ qui dirait vraiment « personne n'a commencé un tour » est `phase`, qui passerait à `consecrating` | Trois lignes qui rassurent à tort ; le test tient, mais pas pour la raison écrite au-dessus |
| 5 | 🟡 mineur | `packages/engine/src/match/end-of-turn.ts:56-60` · `packages/engine/src/match/turn.ts:131-135` | Deux fonctions privées `heroOf`, une par fichier, pour le même fait — un camp sans héros — avec deux messages : *« mark one unit with /hero »* et *« the match should be over »*. Le commentaire de `turn.ts` disait justement *« asked the same way ever after, so the two can never disagree »* | Deux mots pour un fait ; le jour où l'on change l'un, l'autre reste |
| 6 | 🟡 mineur | `packages/engine/src/match/end-of-turn.test.ts:135-138` · `:120` | Le bloc de l'acculé nomme sa position `CORNERED` — le nom exact de l'événement `cornered` exporté par `event.ts`, qui n'est pas importé ici. Et le test du bloqueur écarté n'affirme ni que le héros était hors d'échec avant *(pas d'`inCheck`)*, ni que le pas h3 → g3 a été accepté *(pas de `moved`)* — les deux sont vrais, je les ai vérifiés à part, mais le test ne le dit pas. Un commentaire pense tout haut avec un point d'interrogation *(`:120`, « out of the archer's line? »)* | Un lecteur croit lire l'événement ; un test qui passerait aussi si le pas était refusé et le héros déjà en échec |
| 7 | 🟡 mineur | `.claude/rules/language.md:215` | La ligne de `Reason` dit encore *« `resignation` · `heroDied` […] · et bientôt le mat »*. Le mat est là, trois lignes plus haut dans le même fichier | Le glossaire se contredit à dix lignes d'écart |
| 8 | 🟡 mineur | `Docs/architecture.md:54`, `:67`, `:85`, `:103` · `packages/engine/src/board/check.ts:30-31` · `control.ts:17` · `square-set.ts:7` · `control.test.ts:63` | Huit mentions de *« la recherche de mat (ADR-11) »* ou de *« the mate search »* — l'ancien modèle, écarté le 2026-09-12 et remplacé aujourd'hui par une lecture de position. Antérieur à la story ; mais c'est la story qui livre le mat, et l'ADR-11 qu'elle cite dit le contraire de ces huit lignes | Un lecteur de l'architecture croit qu'il existe une recherche que le moteur ne fera jamais |
| 9 | 🟡 mineur | `STORY-2.6:104-106` · `Docs/PRD.md:252` | La story range *« en échec à la fin de son tour, le héros meurt d'où que vienne l'échec »* dans **« Ce qui reste à trancher »**, *« à confirmer d'un mot »* — et le PRD l'écrit **« ACTÉ le 2026-09-20 »**. Les deux documents ne disent pas la même chose sur ce que l'utilisateur a confirmé | Si le mot a été donné, la story est en retard ; sinon, le PRD affirme plus que la preuve |

## Ce qui est bien fait

- `end-of-turn.ts` tient en trente lignes, ne calcule rien que le plateau ne sache déjà, et son en-tête écrit la règle et sa date ; l'ordre des deux moments y est un fait de code, tenu par un test qui rougit si on l'échange.
- Les positions des tests sont lisibles et vérifiables case par case ; celle des deux héros en échec est juste, et celle de la charge est une vraie charge — un héros sans classe y est refusé.
- La ventilation des 16 tests est exacte au fichier près, les huit modifications annoncées tombent avec les chiffres annoncés, et le compte rendu écrit ses doutes avant que je les cherche.
- Les tests des crochets de la 2.5 ont été déplacés au lieu d'être affaiblis : le haut ouvre la partie, parce que le mat fait maintenant son travail sur le §5.2 — l'écart est déclaré avec sa raison.

## Ce que je recommande

1. **`end-of-turn.test.ts:70`** — ajouter `resign(UPPER)` *(et `attack`, tant qu'à faire)* à la boucle des refus après un mat ; ou déclarer l'écart.
2. **`Docs/PRD.md:746-750`** — réécrire le tour 12 dans le modèle du §4.3 : à la fin du tour de A, le moteur lit la position, B est mat et ne joue pas. Trois phrases, datées.
3. **`match/index.ts:62`** — retirer l'export de `endOfTurn`, comme `beginTurn` et `move` ; ou écrire pourquoi il en faut une seconde porte.
4. **`end-of-turn.test.ts:60-64`** — remplacer les trois assertions par `expect(match.phase).toBe('free')`, ou corriger le commentaire.
5. **`end-of-turn.ts:56-60`** — un seul `heroOf` pour `turn.ts` et `end-of-turn.ts`, un seul message.
6. Les retards de texte : `language.md:215`, les huit « recherche de mat », la position `CORNERED` renommée, le commentaire au point d'interrogation, le test du bloqueur qui affirme `moved` et l'absence d'`inCheck` avant.
7. **Un mot de l'utilisateur** sur *« d'où que vienne l'échec »* : le donner, et retirer la ligne de « Ce qui reste à trancher » ; ou retirer « ACTÉ » du PRD.
