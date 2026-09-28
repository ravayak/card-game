# Review — STORY 3.3 : Les pièces qui ont leur propre règle

*Relu le 2026-09-28.*

## Verdict : ❌ NON CONFORME

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-28

Les 4 bloquants, les 7 majeurs et les 9 mineurs sont traités.

**L'Escorte est finie.** Elle ne marche plus deux fois, elle ne suit plus l'échange de place du Voleur, elle ne suit ni inerte ni gelée, et deux lignes qui la nomment deux fois donnent un **refus** au lieu d'une erreur qui traverse `play()`.

**Les deux sens de `movedThisTurn` sont séparés** : la liste dit *« elle a marché »* et n'est jamais défaite ; une seconde, `mayWalkAgain`, dit *« on lui a offert un pas »*, et ce pas se dépense. Le Héraut ne rend plus ses cases à un Éclaireur qui a marché.

**Les trois tests promis sont écrits**, et deux de plus : le pas offert à une Escorte, et l'Éclaireur que le Héraut ne sauve pas. Les deux `index.ts` exposent le domaine neuf — le constat 9 de la 3.2 ne se refera pas une troisième fois.

**Les vingt mutations ont été rejouées et mesurées**, chiffres refaits dans le compte rendu ; la ventilation par fichier aussi.

**Mesures, avant → après** : `npm test` 1002 → **1014** · couverture **100 % → 100 %** *(1649 → 1657 instructions, 1056 → 1066 branches)* · les deux `typecheck` à 0 erreur. Reste au moment de stager : le bump `0.14.0` → `0.15.0` *(constat 19)*.

**Une question de jeu reste ouverte**, signalée dans le compte rendu : *« aucune autonomie »* doit-il aussi interdire à l'Escorte de **frapper** seule ? Elle le fait aujourd'hui, et le relecteur juge ce comportement bon.

Le Cavalier et l'Éclaireur sont justes, éprouvés sur des valeurs écrites en clair, et le test du mat que l'Éclaireur ne fait pas tient réellement à la ligne qu'il prétend éprouver. L'Escorte, elle, **marche deux fois dans le tour** et **suit l'échange de place du Voleur** — deux comportements que la story interdit noir sur blanc —, une action mal formée **fait planter le moteur** au lieu d'être refusée, et trois des dix-sept tests promis n'existent pas.

## Les mesures

Prises sur le dépôt tel quel (25 fichiers modifiés, 2 non suivis, `HEAD` = `d273488`).

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1002 tests, 1002 passent**, 30 fichiers — conforme à l'annonce |
| `npm run coverage` | **100 %** — 1649/1649 instructions · 1056/1056 branches · 273/273 fonctions · 1439/1439 lignes — conforme au chiffre près |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run show-board reach …` *(le Cavalier)* | sort, et le dessin correspond à celui du document |
| `npm run show-board play lower consecrate:white,move:e1:e2:d2-d3 …` | sort, une seule activation dépensée |

**Le « avant » mesuré moi-même.** Copie de `d273488` hors du dépôt, `npm test` : **966 tests**. La story en ajoute donc bien **36**.

**La ventilation par fichier, elle, est fausse dans le compte rendu.** Mesurée avec `npx vitest run --reporter=json` des deux côtés :

| Fichier | Avant → après | Le compte rendu annonce |
|---|---|---|
| `board/movement.test.ts` | 27 → 35 (**+8**) | +8 ✅ |
| `board/notation.test.ts` | 78 → 82 (**+4**) | +4 ✅ |
| `match/activation.test.ts` | 53 → 66 (**+13**) | +12 ❌ |
| `match/in-force.test.ts` | 22 → 29 (**+7**) | +7 ✅ |
| `scripts/board-views.test.ts` | 97 → 98 (**+1**) | +2 ❌ |
| `scripts/documented-errors.test.ts` | 67 → 70 (**+3**) | non cité — décrit comme « 3 assertions ajoutées à des tests existants », alors que ce sont **3 tests** |

**Les liens de `node_modules`** — vérifiés avant et après mon travail : `engine -> ../../packages/engine` et `rules -> ../../packages/rules`. Intacts. Aucun `npm install` n'a été lancé ; toutes mes modifications volontaires ont été faites dans deux copies hors du dépôt (`card-game-review33`, `card-game-base33`), et `git status` compte les mêmes 27 entrées qu'au départ.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture 100 % · les deux `typecheck` verts | ✅ | tableau ci-dessus |
| Laisser contrôler une case à un Éclaireur qui a marché fait tomber la suite | ✅ | j'ai remplacé la condition par `false` : **3 tests tombent** |
| Faire atterrir un Cavalier sur un mur ou sur une unité fait tomber la suite | ✅ | j'ai retiré la garde d'arrivée : **2 tests tombent** |
| Lui faire tourner en chemin fait tomber la suite | ✅ | j'ai supprimé la branche `line` : **5 tests tombent**, dont « never turns » |
| Faire suivre l'Escorte d'office, ou lui faire coûter une activation, fait tomber la suite | ⚠️ | oui, mais **2 tests** pour la version la plus douce de « d'office », pas 7 *(constat 8)* ; **3 tests** pour « elle coûte une activation » |
| Le glossaire connaît `controlsNothingAfterMoving`, `moves`, `line`, `followsHero`, `bring` | ✅ | sept entrées ajoutées à `.claude/rules/language.md`, plus `cannotFollow` dans la liste des refus |
| `Docs/commandes.md` montre un Cavalier qui saute et une Escorte qui suit | ✅ | les deux y sont ; j'ai lancé les deux commandes *(réserve : constat 13)* |
| Les 17 tests de la table « Les tests » | ❌ | **3 manquent** *(constat 4)* |

## Les constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/engine/src/match/activation.ts:203-230` | **Une Escorte marche deux fois dans le même tour.** `following()` ne regarde jamais `camp.movedThisTurn`. Un seul ordre est gardé : suivre d'abord, marcher ensuite → refus `alreadyMoved`. L'ordre inverse passe | Le piège écrit dans la story — *« elle ne doit pas non plus marcher deux fois — une fois avec le héros, une fois par une activation »* — n'est traité qu'à moitié. Une Escorte fait deux cases par tour pour une activation |
| 2 | 🔴 bloquant | `activation.ts:207-209` et `:161` | **Une Escorte suit l'échange de place du Voleur.** Le commentaire du code affirme *« nothing follows a teleport or a trade, which are not steps at all »* : c'est faux, l'échange du Voleur passe par l'action `move`, et `following()` est appelé sur le plateau déjà échangé | La story ET `Docs/cartes-communes.md` (modifié dans le même lot) disent *« Elle ne suit jamais … un échange de place (le trait du Voleur) »*. Le test promis pour ça n'existe pas, et un commentaire du moteur affirme le contraire de ce que le moteur fait |
| 3 | 🔴 bloquant | `activation.ts:218` + `board/board.ts:389` | **Deux lignes de `bring` qui nomment la même Escorte font planter le moteur.** `escort = board.unitAt(one.from)` lit le plateau **d'avant**, alors que le déplacement s'écrit dans `after` : à la seconde ligne la case est vide et `moveUnit` lève `Error: no unit on d1`, qui traverse `play()` | La discipline du moteur — écrite dans `activation.test.ts`, *« refused, never thrown »* — est enfreinte. C'est atteignable depuis la ligne de commande : `move:e1:e2:d1-d2:d1-e3` affiche `no unit on d1` et sort en code 1 |
| 4 | 🔴 bloquant | table « Les tests » de la story | **Trois tests promis n'existent pas** : *« les mots retenus »*, *« l'Escorte et la téléportation »*, *« les cases d'un Cavalier dans `show-board` »` | Pour le premier : j'ai réduit `MOVE_KINDS` à `[WALKS]` → **0 test tombe**. Pour le troisième : sous la mutation « le mot `line` ignoré », **aucun** test de `scripts/` ne tombe, et le dessin imprimé dans `Docs/commandes.md` n'est épinglé par rien |
| 5 | 🟠 majeur | `activation.ts:203-230` | **Une Escorte invoquée ce tour-ci (inerte) suit quand même.** Déplacée seule, elle est refusée `unitIsInert` ; emmenée par le héros, elle avance | PRD §7.1 : une créature invoquée *« ne peut ni se déplacer ni attaquer »*. Suivre est un déplacement. Une carte peut donc poser une Escorte et la faire avancer dans le même tour |
| 6 | 🟠 majeur | `activation.ts:203-230` | **Une Escorte gelée suit quand même.** Déplacée seule, elle est refusée `unitCannotAct` ; emmenée, elle avance | Le glossaire définit `cannotAct` par *« ni marcher ni frapper »*. Les Chaînes de givre de la 3.2 ne retiennent plus une Escorte |
| 7 | 🟠 majeur | `in-force.ts:107` ← `spell.ts:320` | **Offrir une activation à un Éclaireur qui a marché lui rend ses cases.** `giveActivation` (le Héraut, story 3.1) retire l'unité de `movedThisTurn`, et depuis la 3.3 cette liste veut dire deux choses à la fois : *« peut-elle encore marcher »* et *« a-t-elle marché »* | La règle imprimée sur l'Éclaireur — *« le tour où il se déplace, il ne contrôle aucune case »* — est annulée par une carte qui n'a rien à voir. Aucun test ne le dit |
| 8 | 🟠 majeur | `HANDOVER-STORY-3.3.md`, table des mutations | **Quatre des treize chiffres de mutation sont faux**, dont le plus mis en avant | Détail dans « Les mutations, rejouées » ci-dessous. La règle du dépôt dit de mesurer, pas de compter : le chiffre 7 mis en avant dans le retour n'est reproductible sous aucune des deux lectures de « d'office » |
| 9 | 🟠 majeur | `activation.ts:222` | **`after.unitAt(one.to) !== undefined ||` ne sert à rien.** `board.blocksMovement(side)` part de `occupied` (`board.ts:453`) : il porte déjà tous les corps. Retirer la première moitié fait tomber **0 test** | C'est exactement le défaut que l'écart 5 du compte rendu dit avoir retiré de `inLine` — il est resté dans `following`. Et le compte rendu annonce « 1 test » pour la mutation correspondante |
| 10 | 🟠 majeur | `board/index.ts`, `match/index.ts` | **Aucun nom neuf n'est exposé** : ni `WALKS`, `IN_LINE`, `MOVE_KINDS`, `MoveKind`, ni `FOLLOWED`, `CANNOT_FOLLOW`, `type Follow` | C'est le constat 9 de la review 3.2 — *« `match/index.ts` qui n'exposait rien du domaine neuf »* — refait à l'identique. L'écran de l'Epic 4 ne peut pas écrire une action `bring` avec le type du glossaire |
| 11 | 🟠 majeur | `HANDOVER-STORY-3.3.md`, « Les mesures annoncées » | **La ventilation par fichier est fausse sur trois lignes** (voir le tableau des mesures) | La règle `build-test-dev-commands.md` interdit de compter les tests autrement qu'avec vitest, justement à cause de ça |
| 12 | 🟡 mineur | `packages/engine/src/board/movement.test.ts:36` | Le commentaire dit *« twenty-one here, because three directions run out of board »* alors que la liste juste en dessous compte **24** cases et qu'aucune direction ne sort du plateau depuis `d4` | Un commentaire qui contredit à la fois son propre test et la story (*« vingt-quatre arrivées au maximum »*) |
| 13 | 🟡 mineur | `Docs/commandes.md`, « Le Cavalier saute — `line` » | Le dessin montré **n'est pas** ce que la commande sort : il manque la ligne `position:` et les quatre lignes de légende, et rien ne dit que c'est abrégé — alors que l'exemple `reach` juste au-dessus, lui, est complet | La review 2.9 avait déjà trouvé un document qui montrait autre chose que la sortie réelle |
| 14 | 🟡 mineur | `Docs/cartes-communes.md`, ligne « Escorte » | Le document se contredit dans le même lot : la colonne « Faiblesse structurelle » dit *« Aucune autonomie — jamais activable seule »*, la note ajoutée juste dessous dit *« elle rattrape ensuite par une activation, comme n'importe qui »* | Deux règles opposées pour la même carte, dans le même fichier |
| 15 | 🟡 mineur | `activation.ts:108-118` | **Un héros qui imprime `/line` marche quand même d'une seule case** : le chemin du héros passe par `escapesOf` et les voisines, jamais par `reachableFrom`. Le mot est donc silencieusement ignoré sur un héros | Rien ne le dit ni ne le teste. Un jour une classe voudra un héros qui avance en ligne, et le mot existera déjà sans marcher |
| 16 | 🟡 mineur | `activation.test.ts:823` | Le bloc s'appelle *« an Escort brought along, and the mate »* mais ne lit **aucun mat** : il compare deux listes de cases de fuite | Un titre plus fort que ce que le test mesure — reproché aux relectures 1.11, 3.1 et 3.2 |
| 17 | 🟡 mineur | `in-force.test.ts:461-470` | Les deux moitiés du test du mat ne diffèrent pas seulement par le mot imprimé : l'unité s'appelle `scout` d'un côté et `runner` de l'autre | Sans conséquence — rien ne lit le nom — mais la story et le retour affirment *« la même position … avec une unité qui n'imprime pas le mot »*, ce qui est une différence de plus |
| 18 | 🟡 mineur | `HANDOVER-STORY-3.3.md`, « Ce que j'ai vérifié moi-même » | *« `rider`, `scout`, `escort` n'apparaissent dans aucun fichier de production du moteur »* est **faux** : `escort` est un identifiant dans `activation.ts` (5 fois) et `notation.ts` (2 fois) | Pas un défaut de comportement — le code lit `followsHero`, jamais un nom — mais une vérification annoncée qui n'a pas été faite. `no-class-names.test.ts` ne couvre que les noms de **classes de héros**, pas les noms de cartes |
| 19 | 🟡 mineur | `package.json` | La racine est à **`0.14.0`** et n'est pas dans le lot | C'est un `feat` sur le moteur qui change ce que voit le joueur : `0.15.0` est dû au moment de stager. Rien n'est cassé de façon non rétrocompatible — `moves`, `controlsNothingAfterMoving`, `followsHero` et `bring` sont tous facultatifs — donc **MINOR, pas `feat!`** |
| 20 | 🟡 mineur | `activation.test.ts` | Le test que le développeur déclare ne pas avoir écrit — une Escorte qui frappe après avoir suivi — **manque toujours**. Je l'ai écrit et lancé : le comportement est **juste** (`['killed','activationsSpent']`) | Rien à corriger dans le moteur, seulement un test à ajouter |

## Une section par pièce

### Le Cavalier — `moves: IN_LINE`

**Ce que j'ai exécuté.** Les huit mutations sur `movement.ts`, la commande `show-board reach` pour de vrai, et mes propres vérifications sur un héros qui imprime `line` et sur un Cavalier dans un marais.

**D'où vient le « 3 ».** De la carte, pas du moteur. `reachableFrom` lit `budget = unit.speed`, et `inLine` boucle `taken < budget`. Aucun `3` écrit en clair dans `movement.ts`, `activation.ts` ni `board.ts` — j'ai cherché. **ADR-04 est tenu** : le PRD écrit « jusqu'à 3 cases » comme une donnée de carte, et le moteur ne connaît que la vitesse.

**Ce qui marche, vérifié.** Il saute un ami, un ennemi, deux corps d'affilée, un sol muré, une forteresse ; il n'atterrit ni sur un corps ni sur un sol qui barre son camp, mais il atterrit sur la forteresse de son propre camp ; il ne tourne jamais ; il s'arrête au bord du plateau. Les deux tests qui comptent listent leurs cases **en clair** (24 depuis `d4`, 9 depuis `a1`), ce qui est exactement ce qu'il faut.

**Le coût de sortie.** Il paie la case qu'il quitte comme tout le monde : `move()` calcule `activationsFor(board.moveCost(action.from), speed)` sans regarder comment l'unité se déplace. Les cases survolées ne coûtent rien — un test le dit. **La mise de côté de la 2.9 marche aussi** : j'ai mis un Cavalier de 1 point dans un marais avec une seule activation par tour, et la partie a bien gardé `{ id: 'rider', from: d2, to: d3, paid: 1 }` — la bonne case quittée, la bonne case visée. Aucun test de la story ne couvre ce cas ; le mécanisme est générique, donc je n'en fais pas un constat.

**Ce qui reste silencieux.** Un **héros** qui imprime `/line` avance d'une case quand même *(constat 15)* : le chemin du héros ne consulte jamais `reachableFrom`. Les crochets du Guerrier et du Voleur sont donc intouchés, et `escapesOf` reste de la pure géométrie de voisinage — mais personne ne l'a écrit.

**Conclusion : le Cavalier est juste et bien éprouvé.** Il lui manque le test `show-board` que la story promettait *(constat 4)* et un mot quelque part sur le cas du héros.

### L'Éclaireur — `controlsNothingAfterMoving`

**Ce que j'ai exécuté.** Les deux mutations sur `in-force.ts`, et mes propres vérifications sur un Éclaireur qui suit son héros et sur un Éclaireur à qui l'on offre une activation.

**« Le plateau en vigueur fait tout le travail, aucun mécanisme neuf » : vrai.** `in-force.ts` ne gagne que deux lignes — un booléen `walked` lu sur `match.sides[side].movedThisTurn`, et un `posted ||` devant le `hushed` qui existait déjà pour la Dissipation. Les traits neufs survivent au pliage parce que `inForce` reconstruit l'unité par `{ ...unit, … }`. Aucune aura ni aucun modificateur ne peut changer `moves` ou `controlsNothingAfterMoving` — la liste `CHANGES` ne compte que quatre mots —, ce qui est cohérent, mais n'est écrit nulle part.

**Les tests tiennent, et le meilleur tient vraiment.** J'ai cassé la ligne `posted` : le test du mat **tombe**, avec les deux autres. Les deux moitiés montent bien la même boîte — héros haut en `d8` entre ses piquiers, archer bas sur la colonne `d`, `e7` comme dernière case — et seule la présence du mot change l'issue : pas de mat d'un côté, `{ winner: lower, because: 'checkmate' }` de l'autre. C'est la preuve demandée. Réserve : l'unité change aussi de nom *(constat 17)*.

**Ce qui n'a pas été éprouvé, et que j'ai éprouvé.** Un Éclaireur qui **suit** son héros comme une Escorte ne tient plus rien — cohérent, il a marché. Un Éclaireur **poussé, téléporté ou échangé** garde ses cases : `movedThisTurn` n'est écrit qu'au déplacement volontaire (`activation.ts:169`), ce qui est le bon sens du mot « marcher » mais n'est ni écrit ni testé. **Et un Éclaireur à qui une carte offre une activation retrouve ses cases au milieu du tour** *(constat 7)* : j'ai joué la séquence, il est passé de `[]` à `['c6','d5','d7','e6']`.

**Conclusion : l'Éclaireur est juste, sauf une fuite par le Héraut.** La réutilisation de `movedThisTurn` pour deux questions différentes est le défaut de conception à traiter.

### L'Escorte — `followsHero`

**Ce que j'ai exécuté.** Huit mutations sur `following()` et sur le compte des activations, et six vérifications écrites par moi et lancées.

**Ce qui marche.** Elle avance **gratuitement** — une seule activation dépensée pour le pas du héros, et faire payer le pas de l'Escorte fait tomber **3 tests**. Deux Escortes dans le même pas, chacune sur sa case. Deux Escortes sur la même case d'arrivée : refusé, et rien n'a bougé. Une case **contrôlée** lui reste ouverte. Le refus `cannotFollow` refuse l'action **entière** — le héros ne bouge pas non plus, un test le dit. Elle peut **frapper** après avoir suivi, ce qui est le bon comportement.

**Les quatre raisons de `cannotFollow` sont-elles prouvées ?** Trois sur quatre, et il y en a six en réalité : case occupée ✅, sol qui barre ✅, pas voisine du héros arrivé ✅, pas voisine du héros avant son pas ✅, ce n'est pas une Escorte ✅, ce n'est pas un héros qu'on prétend escorter ✅. Mais la garde « la case est-elle occupée » est **redondante** : la supprimer ne fait tomber aucun test *(constat 9)*, parce que `blocksMovement` porte déjà les corps.

**Ce qui ne marche pas.**

1. **Elle marche deux fois** *(constat 1)*. J'ai joué : Escorte en `c1`, elle marche seule en `d1` (une activation), puis le héros va de `e1` à `e2` en l'emmenant de `d1` à `d2` → accepté, et `movedThisTurn` vaut `['escort','king','escort']`. Deux cases dans le tour.
2. **Elle suit l'échange de place du Voleur** *(constat 2)*. J'ai joué : Voleur en `e1`, ami en `d1`, Escorte en `d2` ; l'action `move e1→d1` avec `bring d2→c1` rend `['swapped','followed','activationsSpent']`.
3. **Inerte, elle suit** *(constat 5)*. **Gelée, elle suit** *(constat 6)*. Dans les deux cas, la même unité déplacée seule est refusée.
4. **Deux lignes pour la même Escorte font planter** *(constat 3)*.

**La mise de côté (2.9).** Une Escorte qui avait une mise en cours et qui suit quitte sa case : `standing()` et `paidTowards()` voient qu'elle n'est plus sur `from`, la mise est perdue au prochain essai avec un événement `paymentLost`. Le mécanisme est générique et se tient tout seul — je n'en fais pas un constat, mais rien ne le teste.

**Conclusion : l'Escorte n'est pas finie.** La partie « le joueur choisit, et ça ne coûte rien » est juste et prouvée. La partie « et elle ne marche qu'une fois, et seulement derrière un vrai pas » ne l'est pas.

## La notation et le plateau en vigueur

**L'aller-retour marche.** J'ai relu le test et refait l'essai : `d4:all@lower/cross:1/move-2/line/nothing-after-moving/follows/armor-1/hero` se relit et se réécrit à l'identique, et la même position écrite dans un autre ordre donne la même ligne. L'ordre d'écriture est unique et le test le dit. Chaque mot dit deux fois est refusé, avec sa phrase.

**Une marque inconnue est refusée**, mais indirectement : elle tombe dans la dernière branche du `else` et `parseCoverage` la rejette avec un message qui parle de portée. C'était déjà le cas avant la 3.3, donc je n'en fais pas un constat.

**L'argument du développeur pour avoir ajouté les trois mots hors story est vrai.** Sans eux, un plateau portant un Cavalier se réécrivait en perdant le mot `line` — donc plus de `show-board reach` sur un Cavalier, et plus de test lisible. C'est un écart déclaré, justifié, et bien fait.

**Les trois traits sont lus sur le plateau en vigueur.** `following()` prend l'Escorte sur `boardInForce(match)` et `move()` appelle `reachableFrom` avec l'unité pliée ; les trois mots survivent au pliage. En revanche `following()` demande « la case est-elle barrée ? » au plateau **imprimé** (`after`) — ce qui est correct, puisque `blocksMovement` ne dépend que du terrain et des corps, que le pliage ne touche pas.

## Les mutations, rejouées

Treize mutations annoncées, treize rejouées. Chacune appliquée dans une copie hors du dépôt, la suite lancée, la mutation retirée.

| Mutation | Annoncé | **Mesuré** |
|---|---|---|
| Le Cavalier marche comme tout le monde | 5 | **5** ✅ |
| Il s'arrête sur ce qui est en chemin | 2 | **3** ❌ sous-estimé |
| Il atterrit sur n'importe qui et n'importe quoi | 2 | **2** ✅ |
| L'Éclaireur tient ses cases quand même | 3 | **3** ✅ |
| L'Éclaireur ne tient jamais rien, même immobile | 3 | **3** ✅ |
| Une Escorte suit d'office | **7** | **2** *(l'engin l'emmène quand le joueur n'a rien demandé)* — **9** *(l'engin décide et `bring` est ignoré)* ❌ **irreproductible à 7** |
| Une Escorte ne coûte pas son pas | 1 | **1** ✅ |
| N'importe quelle unité peut suivre | 2 | **1** ❌ surestimé |
| Une Escorte suit depuis n'importe où | 1 | **1** ✅ |
| Une Escorte atterrit n'importe où | 1 | **1** ✅ |
| Une Escorte atterrit sur quelqu'un | 1 | **0** ❌ *(la garde est redondante — constat 9)* |
| Un minion est escorté comme un héros | 1 | **1** ✅ |
| Le Cavalier atterrit sur un corps | 2 | **2** ✅ |

Et trois mutations de mon cru, que la story exige ou suggère :

| Ma mutation | Tests tombés |
|---|---|
| Le suivi coûte une activation | **3** — le critère « gratuitement » est bien tenu |
| `MOVE_KINDS` réduit à `[WALKS]` | **0** — aucun test n'épingle la liste *(constat 4)* |
| Le sol ne barre plus l'Escorte | **1** |

## Les cinq écarts déclarés, repris un par un

1. **Le Pavois sorti de la story** — vrai, décision de l'utilisateur, `Docs/PRD.md` §6.1 et `Docs/cartes-communes.md` sont cohérents entre eux : plafond d'armure à 3, et la règle « un coup peut retirer deux jetons » est signalée comme non codée. Rien à dire.
2. **Le Cavalier n'est pas celui des échecs** — vrai, les deux documents sont réécrits, et la règle codée est bien celle écrite.
3. **La notation apprend trois mots** — justifié, et l'argument est vérifié *(ci-dessus)*. La dette de la 3.2 sur `gives` est bien laissée ouverte et dite comme telle.
4. **Un seul nom de refus pour six causes** — acceptable ; `Docs/commandes.md` donne la phrase, l'écran saura quelles cases sont ouvertes. Réserve : le glossaire n'énumère que **quatre** causes alors que le code en compte six. Petit écart, non compté.
5. **Une vérification redondante retirée de `inLine`** — vrai, et bien vu : j'ai confirmé que `blocksMovement(side)` part de `occupied`. Mais **la même redondance est restée dans `following()`** *(constat 9)*, et le compte rendu annonce un test pour elle alors qu'il n'y en a aucun.

## Les six points sur lesquels le développeur demandait d'insister

1. **`following()` vérifie tout avant d'écrire** — c'est vrai pour les cas qu'elle vérifie : le premier refus arrête tout et rien n'a bougé, un test le dit. Mais elle ne vérifie **pas** `movedThisTurn`, ni `inert`, ni `frozen`, et elle **écrit dans `after` pendant qu'elle lit dans `board`**, d'où le plantage du constat 3.
2. **`board.blocksMovement(side)` porte-t-il les corps ?** — **oui**, `movementMasks(occupied, terrain)` part de `occupied` (`board.ts:453`). Le doute était fondé et la réponse est bonne.
3. **L'Éclaireur et l'ordre du pliage** — sans conséquence, comme il le pensait : `posted || mine.some(CONTROLS_NOTHING)` ; les deux disent la même chose et se cumulent sans se gêner. La vraie faille est ailleurs, c'est le Héraut *(constat 7)*.
4. **Le Cavalier et la boue** — le code fait ce que la story dit, et un test le prouve. C'est une décision de jeu, pas un défaut.
5. **Le pas gratuit et `alreadyMoved`** — j'ai écrit le test manquant : **elle frappe bien après avoir suivi** *(constat 20)*. Mais le doute portait du mauvais côté : le vrai trou est qu'elle peut **marcher** deux fois *(constat 1)*.
6. **`move:e1:e2:d2-d3` dans la commande** — le choix se tient, les deux emplois du tiret ne se croisent jamais. Le message d'erreur est documenté et vérifié par `documented-errors.test.ts` (51 lignes, mesuré). Rien à redire.

## Les constats de la review 3.2

`REVIEW-STORY-3.2.md` porte bien `## Statut : ✅ DONE`, les trois fichiers de la 3.2 portent un statut, et le lot est commité. J'ai relu les fichiers que la 3.3 touche en commun : le diff de `in-force.ts` fait deux lignes, celui de `spell.ts` cinq lignes dans `summoned()`, et `attack()` lit toujours la cible sur `match.board` avec son commentaire d'origine. **Aucun des huit premiers constats de la 3.2 n'est défait.**

**Le neuvième l'est** : `match/index.ts` n'exposait rien du domaine neuf de la 3.2, on l'a complété, et la 3.3 recommence exactement la même chose *(constat 10)*.

## Ce qui est bien fait

- **Les tests du Cavalier listent leurs cases en clair** — 24 depuis `d4`, 9 depuis le coin — au lieu de recalculer la réponse avec le code testé. C'est la bonne façon.
- **Le test du mat de l'Éclaireur tient à la ligne qu'il prétend éprouver** : je l'ai cassée, il tombe. Et les deux moitiés diffèrent bien par le mot imprimé, pas par la position.
- **Aucun nombre en dur.** La longueur du saut est la vitesse imprimée, lue sur l'unité.
- **L'aller-retour de la notation est complet pour les trois mots**, ordre d'écriture unique inclus, et chaque mot dit deux fois est refusé.
- **Les quatre mesures annoncées sont exactes au chiffre près** — tests, instructions, branches, fonctions, lignes.
- **L'écart 3 est un bon écart** : nécessaire, déclaré, et son argument résiste à la vérification.

## Ce que je recommande

Dans cet ordre.

1. **Refuser une Escorte qui a déjà marché ce tour** — un `camp.movedThisTurn.includes(escort.id)` dans `following()`, et le test de l'ordre inverse *(constat 1)*.
2. **Refuser les Escortes quand le héros échange sa place** — `if (friend !== undefined) return CANNOT_FOLLOW`, corriger le commentaire qui affirme le contraire, et écrire le test que la story promet *(constat 2)*.
3. **Ne plus planter sur une action mal formée** : lire l'Escorte sur `after` plutôt que sur `board`, ou refuser une case de départ déjà vidée *(constat 3)*.
4. **Refuser une Escorte inerte et une Escorte gelée** *(constats 5 et 6)*, avec un test chacune.
5. **Séparer les deux sens de `movedThisTurn`** : le Héraut doit rendre une activation sans rendre le contrôle à un Éclaireur qui a marché *(constat 7)*.
6. **Écrire les trois tests promis** *(constat 4)*, dont celui qui épingle `MOVE_KINDS` et `WALKS` en clair, et celui du Cavalier dans `show-board`.
7. **Retirer la garde redondante de `following()`** ou la rendre tuable *(constat 9)*, et **exposer les noms neufs** dans les deux `index.ts` *(constat 10)*.
8. **Corriger le compte rendu** : les treize chiffres de mutation, la ventilation par fichier, et la phrase sur le `grep` des noms de pièces *(constats 8, 11, 18)*.
9. **Les mineurs de documentation** : le commentaire des 24 cases, la sortie abrégée de `Docs/commandes.md`, la contradiction de `Docs/cartes-communes.md` sur l'autonomie de l'Escorte, les deux titres trop forts *(constats 12, 13, 14, 16)*.
10. **Au moment de stager** : bump `0.14.0` → `0.15.0` *(constat 19)*.
