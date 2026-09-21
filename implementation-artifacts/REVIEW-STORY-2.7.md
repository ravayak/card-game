# Review — STORY 2.7 : La fin de partie — l'horloge, et la nulle par inaction

*Relu le 2026-09-21, sur l'arbre de travail non commité (dernier commit : `21ad093`, la clôture de la 2.6).*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-21

Les 10 défauts sont traités, un par un, dans `HANDOVER-STORY-2.7.md`. Le constat 2 est tranché par la règle elle-même : le tour de l'attaque ne compte pas — le moteur retient le tour de la dernière attaque et lit le compte dessus ; attaque au tour 12, nulle à la fin du tour 62, comme la story. Un déplacement ne touche pas au compte, testé ; la sanction passe avant la nulle, testée ; `play upper timeout` testé. Mesures : 773 tests → **775**, couverture 100 % avant et après (1094/663/190/985 → 1095/663/191/986), les deux `typecheck` verts.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le cœur tient : `timeout` finit la partie à tout moment contre le camp dont la pendule est tombée, le compte des tours sans attaque monte à la fin de chaque tour plein et repart à zéro sur un coup qui tue comme sur un coup qui n'entame qu'une armure, la nulle vient après le mat, le réglage vient des `rules` ; les neuf modifications annoncées du moteur rougissent avec les chiffres annoncés, et chaque mesure du compte rendu est celle que je mesure. Ce qui ne tient pas : **une modification que j'ai faite passe inaperçue** — un déplacement qui remettrait le compte à zéro ne fait tomber aucun test —, **la story et le moteur ne comptent pas le tour de l'attaque de la même façon** (nulle à la fin du tour 61 pour le moteur, 62 pour la story) sans que l'écart soit déclaré, et deux tests promis ne sont pas écrits.

## Les mesures

Prises le 2026-09-21 après la dernière modification du développeur. Comptées avec `npx vitest run --reporter=json`, jamais avec `grep`.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **773 tests, 0 échec, 24 fichiers** — 762 à `21ad093` *(mesuré sur une extraction du commit)*, soit **+11** : `end-of-turn.test.ts` 13 → 19, `play.test.ts` 21 → 24, `rules.test.ts` 5 → 6, `text.test.ts` 7 → 8. Aucun autre fichier ne change de compte. La ventilation du compte rendu est exacte |
| `npm run coverage` | **100 %** — 1094/1094 instructions, 663/663 branches, 190/190 fonctions, 985/985 lignes. Les chiffres du compte rendu, à l'unité |
| `npm run typecheck` | 0 erreur, code de sortie 0 |
| `npm run typecheck:engine` | 0 erreur, code de sortie 0 |
| `npm run show-board play lower consecrate:white,timeout "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero"` | `lower ran out of time`, `over — upper wins by timeout`, `after: over — upper wins by timeout`. Code 0 — ce que le compte rendu dit |
| Le même avec `upper timeout` sur une partie qui doit encore sa couleur | `upper ran out of time`, `over — lower wins by timeout`. Code 0 — la pendule tombe hors du tour et pendant la consécration |
| `play lower timeout:now …` | `timeout takes nothing after a colon`, code 1 |
| `play lower consecrate:white,timeout,timeout …` | le second : `refused timeout by lower: the match is over`. Code 0 |
| `git status` | 20 fichiers modifiés, 2 nouveaux : exactement ceux du compte rendu, rien d'autre |
| Les statuts | `STORY-2.7` et `HANDOVER-STORY-2.7` portent 🔨 EN COURS — ce qu'il faut avant la relecture |

**Les modifications volontaires du moteur, rejouées.** Sur une copie du dépôt *(avec `@card/engine` pointant sur la copie — le lien de `node_modules` est relatif, un lien laissé vers l'original aurait fait tester le vrai moteur par `scripts/`)*, je change une chose, je lance toute la suite, je compte les rouges, je remets la copie à l'identique *(vérifié par `diff`)*. **Un zéro veut dire que la modification passe inaperçue.**

| Ce que j'ai cassé | Tests rouges | Le compte rendu annonçait |
|---|---|---|
| Le compte monte à chaque demi-tour *(`fullTurnCompleted` à chaque `endTurn`)* | **6** | 6 ✅ |
| Le compte monte à la première moitié au lieu de la seconde *(`next !== match.opening`)* | **3** | 3 ✅ |
| Remis à zéro sur l'armure entamée seulement, pas sur le coup qui tue | **1** | 1 ✅ |
| Remis à zéro sur le coup qui tue seulement, pas sur l'armure | **2** | 2 ✅ |
| La nulle lue **avant** `endOfTurn` — donc avant le mat et la sanction | **1** | 1 ✅ |
| `50` écrit dans `end-of-turn.ts` à la place du réglage | **3** | 3 ✅ |
| La nulle un tour trop tard *(`>` au lieu de `>=`)* | **3** | 3 ✅ |
| Un vainqueur donné à la nulle *(état et événement)* | **3** | 3 ✅ |
| Le camp dont la pendule tombe déclaré vainqueur | **1** | 1 ✅ |
| Le compte part de 1 à la création | 11, dans 3 fichiers | — |
| `timeout` attend son tour · refusé pendant la consécration | 1 · 1 | — |
| La nulle passe quand même la main | 1 | — |
| `timedOut` nomme l'autre camp · `timedOut` oublié · `over` non posé · la raison est `resignation` | 1 · 1 · 1 · 1 | — |
| **Un `move` remet le compte à zéro** | **0 — 773 verts** | — |
| Le compte ne monte jamais · la branche sans nulle oublie le compte | 5 · 5 | — |
| La nulle tombe sans réglage *(`limit ?? 1`)* | 8, dans 5 fichiers | — |
| `matchOver` oublié dans la nulle · la raison de la nulle est `checkmate` | 1 · 3 | — |
| La nulle passe `toPlay` à l'autre camp | 1 | — |
| `TIMEOUT` retiré de `ACTIONS` | 3, dans 3 fichiers | — |
| `assertRules` accepte 0 | 1 | — |
| L'en-tête : pluriel faux · le compte affiché à zéro · `draw by` et `wins by` échangés | 1 · 6 · 4 | — |

Neuf modifications annoncées, neuf tuées, avec les chiffres annoncés. Vingt de plus : **dix-neuf tuées, une survit** — voir le constat 1.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture 100 % · les deux `typecheck` verts | ✅ | 773/773 · 1094/663/190/985 · 0 erreur, 0 erreur |
| Compter à la première moitié du tour fait tomber la suite | ✅ | 3 rouges, mesuré |
| Ne remettre à zéro que sur `killed` fait tomber la suite | ✅ | 2 rouges, mesuré |
| Lire la nulle avant le mat fait tomber la suite | ✅ | 1 rouge, mesuré |
| Écrire `50` dans le moteur fait tomber la suite | ✅ | 3 rouges, mesuré |
| Le PRD §4.4 dit la règle des 50 tours et plus de points ; `Docs/commandes.md` documente `timeout` | ✅ *(avec une réserve)* | `Docs/PRD.md:204`, `:205` · `Docs/commandes.md:868` — mais le §12 du PRD dit encore le contraire, constat 5 |

**Les tests promis, un par un.** La nulle au bon moment ✅ *(`end-of-turn.test.ts:210-228` — la première moitié du tour 2 laisse la partie continuer, la seconde la finit, sans vainqueur, `toPlay` inchangé, `endTurn` et `resign` refusés ensuite)* · avec le haut qui ouvre ✅ *(`:230-237`)* · sans réglage ✅ *(`:239-246`, cinq tours)* · le compte ✅ *(0 à la création n'est pas écrit en clair, mais le compte à 1 après un tour le prouve, et la modification « part de 1 » rougit 11 fois)* · **le compte repousse la nulle — écrit, mais pas à la date que la story annonce**, constat 2 · **le mat passe avant ✅, la sanction ❌**, constat 3 · l'horloge ✅ *(`play.test.ts:207-236` — à son tour, hors de son tour, pendant la consécration, dans les deux sens ; `matchIsOver` ; `unknownSide`)* · la partie d'avant ne bouge pas ✅ · l'affichage — `renderMatch` d'une nulle ✅, le compte dans l'en-tête ✅, la phrase de `timedOut` ✅, **`play` avec `timeout` ❌**, constat 4 · les listes retenues ✅ *(six, vingt et un, cinq, en clair)*.

**Les quatre pièges de la story.** *Le moment exact* : le compte monte dans `play.ts:64` à la seule condition `next === match.opening`, après `endOfTurn` ; deux tests le tiennent, le haut qui ouvre passe par le même chemin ✅. *La remise à zéro* : les deux branches de `attack` posent `turnsWithoutAttack: 0` *(`activation.ts:159`, `:168`)*, et les deux modifications qui n'en gardent qu'une rougissent ✅. *Le mat au dernier tour* : `play.ts:58` rend la main avant d'appeler `fullTurnCompleted` ✅. *La nulle traverse tout* : `over` sans `winner` passe dans `renderMatch` et dans l'événement *(`text.ts:76`, le seul lecteur de `winner` hors tests)*, et `play` refuse tout après ✅.

**La mémoire du projet** — *« le mat se lit sur la position ; au tour de l'attaquant le défenseur est passif »* — n'est pas touchée : `end-of-turn.ts` n'essaie toujours aucun coup, et `fullTurnCompleted` ne lit que le compte.

**La review 2.6 reste close.** `endOfTurn` n'est plus exporté de `match/index.ts`, il n'y a qu'un `heroOf` *(`turn.ts:136`)*, aucune « recherche de mat » hors la note de correction de `Docs/architecture.md:350`, le glossaire ne dit plus « et bientôt le mat ». Rien n'a été défait.

**Ce que le compte rendu demandait de relire.** Le moment du compte : relu, `next === match.opening` est bien la seule condition, et le haut qui ouvre suit le même chemin *(test `:230`)*. Le compte est dans `Match`, pas par camp : juste, la règle est commune. `Outcome.winner` facultatif : je ne trouve que `text.ts:76` qui lise `winner` hors tests, comme lui. La commande ne montre pas la nulle : exact, et la story le disait.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/match/activation.ts:116` · `end-of-turn.test.ts:248-264` | **Une modification passe inaperçue.** J'ajoute `turnsWithoutAttack: 0` au `move` accepté — un simple déplacement remet le compte à zéro — et **les 773 tests restent verts**. Le test du compte *(`:248`)* vérifie le coup qui tue, le coup qui entame, le coup refusé ; **aucun test ne vérifie qu'un déplacement laisse le compte tel quel**. Une sonde à part le confirme : compte à 1, un pas c3 → c4 accepté, compte à 0 | La règle dit *« sans qu'aucune unité n'en attaque une autre »* ; avec cette modification, la nulle ne tomberait jamais dans une vraie partie — on se déplace à chaque tour — et rien ne le dirait. Une ligne à ajouter au test du compte |
| 2 | 🟠 majeur | `STORY-2.7:27`, `:29`, `:73` · `end-of-turn.test.ts:266-278` · `Docs/PRD.md:204` | **La story et le moteur ne comptent pas le tour de l'attaque de la même façon.** La story : attaque au tour 12, nulle *« à la fin du tour 62 — cinquante tours pleins après le dernier coup »* ; attaque au tour 40, nulle *« au tour 90 »* ; et la ligne de test : *« une attaque au tour 2, tours 3 et 4 calmes → nulle à la fin du tour 4 »*. Le moteur : la fin du tour de l'attaque compte déjà pour un — j'ai rejoué l'exemple de la story sur le moteur, **la nulle tombe à la fin du tour 61**, et le test écrit dit lui-même *« the draw falls at the end of turn 3, not 2 »* *(`:268`)*, pas 4. Le compte rendu ne le déclare pas | Deux lectures de *« 50 tours pleins sans attaque »* : le tour où l'attaque a eu lieu est-il un tour sans attaque ? Le PRD dit *« ont passé sans qu'aucune unité n'en attaque une autre »* — un tour qui a vu une attaque n'a pas passé sans. C'est à l'utilisateur de trancher ; ensuite, ou le moteur, ou la story et le PRD changent d'une unité |
| 3 | 🟠 majeur | `end-of-turn.test.ts:280-293` · `STORY-2.7:74` | La story promet : *« le `endTurn` qui atteindrait le compte mate : `checkmate`, pas de nulle ; **la sanction aussi** »*. Le test s'intitule *« comes after the mate **and the sanction** »* et ne joue que le mat. La sanction passe par la même ligne *(`play.ts:58`)*, le risque est faible — mais le titre affirme ce que le corps ne prouve pas, et le compte rendu ne déclare pas l'écart | Le même défaut que la 2.6 a trouvé pour `resign` : un test promis, absent, non déclaré. Quelques lignes : un héros laissé en échec au `endTurn` qui atteindrait le compte |
| 4 | 🟠 majeur | `scripts/board-views.test.ts` · `STORY-2.7:41`, `:77` · `HANDOVER-STORY-2.7:29`, `:78` | La story promet *« `play` avec `timeout` »* parmi les tests de l'affichage. `board-views.test.ts` compte **88 tests avant et après** : son seul changement est le message des actions inconnues. La commande marche — je l'ai lancée, quatre fois — mais elle n'est vérifiée qu'à la main *(compte rendu, `:78`)*, et le compte rendu écrit *« `timeout` se lit comme `resign` »* sans dire qu'aucun test ne le joue | Un test promis, absent, non déclaré. Le test de `resign` *(`:588-593`)* se copie en quatre lignes |
| 5 | 🟡 mineur | `Docs/PRD.md:777` | Le §12 « Questions ouvertes » dit encore : *« **Départage d'une partie infinie** — critère aux points à définir (§4.4) »*. Le §4.4, réécrit dans ce lot, dit *« ACTÉ le 2026-09-21 — pas de victoire aux points »* | Le PRD se contredit à cinq cents lignes d'écart ; la question n'est plus ouverte, elle reste dans la liste |
| 6 | 🟡 mineur | `planning-artifacts/EPIC-02-regles-de-partie.md:15` | L'epic parente dit *« La fin de partie — mat, mort du héros, abandon — et **la limite de tours** »*. La limite de tours est abandonnée par cette story, qui met à jour l'epic 4 mais pas la sienne | Celui qui fermera l'epic à la 2.8 lira un périmètre qui n'existe plus |
| 7 | 🟡 mineur | `STORY-2.7:98` · `Docs/PRD.md:204` | La story range *« le compte repart à zéro sur toute attaque acceptée, y compris celle qui n'entame qu'une armure »* dans **« Ce qui reste à trancher »**, *« à confirmer d'un mot »* — et le PRD l'écrit **« ACTÉ le 2026-09-21 »**, armure comprise. Le même défaut que le constat 9 de la 2.6 | Si le mot a été donné, la story est en retard ; sinon, le PRD affirme plus que la preuve |
| 8 | 🟡 mineur | `end-of-turn.test.ts:206` · `:203` | Le bloc de la nulle définit `opposite(side)`, qui fait ce que `opposing` de `../board` fait déjà — le glossaire dit *un concept, un mot* ; et `fullTurn` *(`:203`)* s'en sert trois lignes avant sa déclaration *(`:206`)* | Deux mots pour un fait, dans un fichier qui importe déjà `../board` ; et une constante lue avant d'être déclarée, ce qui a déjà coûté un bug à la 1.3 |
| 9 | 🟡 mineur | `packages/engine/src/match/text.ts:76` | `outcomeWords` prend `{ winner?: Side; because: string }`, alors que `Outcome` — `{ winner?: Side; because: Reason }` — existe dans `match.ts` et est exporté ; `because: string` accepte n'importe quel mot | Un type plus lâche que celui que le moteur a déjà ; `outcomeWords(outcome: Outcome)` suffit, l'événement `matchOver` a la même forme |
| 10 | 🟡 mineur | `scripts/board-views.ts:464-467` | Le commentaire de `actionOf` — *« `endTurn`, `resign`, `consecrate:<colour>`, `move:<from>:<to>`, `attack:<from>:<target>` »* — ne nomme pas `timeout` | Le lecteur du script croit qu'il y a cinq actions ; le message d'erreur, lui, en dit six |

## Ce qui est bien fait

- `fullTurnCompleted` tient en douze lignes, ne lit que le compte et le réglage, et `play.ts:58-66` écrit l'ordre — la sanction et le mat, puis le tour plein, puis la main — comme un fait de code que deux modifications rougissent.
- `timeout` est le mot de l'action et de la raison, importé de `match.ts` au lieu d'être déclaré deux fois — l'écart est déclaré avec sa raison, et c'est le bon choix.
- Les tests de la nulle sont écrits sur des littéraux, avec un réglage à 2 et non le 50 du jeu ; celui du compte distingue le coup qui tue, le coup qui entame et le coup refusé, et le compte rendu dit honnêtement que sa première version ne voyait pas la troisième modification.
- Les neuf chiffres du compte rendu sont ceux que je mesure ; la ventilation des 11 tests est exacte au fichier près ; les quatre écarts déclarés sont réels et justifiés.
- La review 2.6 n'a rien perdu : aucun de ses neuf constats ne resurgit.

## Ce que je recommande

1. **`end-of-turn.test.ts:248`** — ajouter au test du compte un `move` accepté et vérifier que `turnsWithoutAttack` ne bouge pas ; rejouer la modification *(`turnsWithoutAttack: 0` dans `move`, `activation.ts:116`)* et la voir rougir.
2. **Un mot de l'utilisateur** : le tour où tombe la dernière attaque compte-t-il comme un tour sans attaque ? Si non *(ce que disent la story et le PRD)*, le compte ne doit monter qu'aux fins de tour **entièrement** calmes — un tour dans lequel un `attack` a été accepté ne compte pas — et les tests `:266-278` changent d'une unité. Si oui, réécrire la story *(`:27`, `:29`, `:73`)* et préciser le PRD §4.4 : *« la fin du tour de l'attaque compte pour un »*.
3. **`end-of-turn.test.ts:280`** — jouer la sanction au `endTurn` qui atteindrait le compte, ou retirer « and the sanction » du titre et déclarer l'écart.
4. **`board-views.test.ts`** — un test `draw('play', ['lower', 'consecrate:white,timeout', FRESH])` qui attend `lower ran out of time` et `after: over — upper wins by timeout`.
5. Les retards de texte : `Docs/PRD.md:777` à retirer ou réécrire ; `EPIC-02:15` sans la limite de tours ; la story `:98` ou le PRD `:204`, selon le mot donné.
6. `opposite` remplacé par `opposing` ; `outcomeWords(outcome: Outcome)` ; le commentaire de `actionOf` avec `timeout`.
