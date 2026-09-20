# Review — STORY 2.5 : Les crochets de classe

*Relu le 2026-09-20, sur l'arbre de travail non commité (dernier commit : `95e8b39`, la clôture de la 2.4).*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-20

Les 12 défauts sont traités, un par un, dans `HANDOVER-STORY-2.5.md`. L'arbitrage demandé n'en était pas un : la règle de la case chère (2.3) s'applique à l'échange — écrit dans la story, testé. L'ami doit être voisin ; les trois clauses du §5.2 ont chacune leur test sur `escapesOf` ; `isCornered` est testé ; le test des sources attrape le nom sous toutes ses formes et les imports de `classes/` ; `classes/` n'importe rien, prouvé. Mesures : 709 tests → **746**, couverture 100 % avant et après (1053/627/187/946 → 1054/629/187/947), les deux `typecheck` verts.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le cœur tient : le test du Voleur rougit bien avec l'ancien `check.ts`, la position du PRD §5.2 est un mat pour six héros et pas pour le Voleur, la mêlée en g7 le mate aussi, et sur 20 000 positions au hasard sans crochet d'échange l'ancien et le nouveau `escapesOf` répondent la même chose — aucune régression. Ce qui ne tient pas : un Voleur qui vise un ami hors de portée reçoit le mauvais refus (`squareIsControlled`), deux modifications volontaires du moteur passent inaperçues (« tout ami du plateau, où qu'il soit » et « l'échange coûte toujours une activation »), et le test qui lit les sources n'attrape que `'thief'` entre guillemets — `=== THIEF`, la forme que les conventions du projet demandent, passe avec 709 tests verts.

## Les mesures

Prises le 2026-09-20 après la dernière modification du développeur. Comptées avec `npx vitest run --reporter=json`, jamais avec `grep`.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **709 tests, 0 échec, 23 fichiers** — 663 à `95e8b39`, soit **+46** : `no-class-names.test.ts` 0 → 22, `mate-positions.test.ts` 30 → 39, `activation.test.ts` 36 → 40, `hero-class.test.ts` 0 → 3, `notation.test.ts` 75 → 78, `board-views.test.ts` 84 → 87, `board.test.ts` 61 → 63, `setup.test.ts` 26 → 27, `documented-errors.test.ts` 64 → 63. La ventilation du compte rendu est exacte, fichier par fichier |
| `npm run coverage` | **100 %** — 1053/1053 instructions, 627/627 branches, 187/187 fonctions, 946/946 lignes. `coverage/coverage-summary.json` mesure bien `classes/hero-class.ts` *(10/10 lignes, 2/2 branches, 1/1 fonction)*, `board/check.ts` *(17/17, 8/8, 5/5)*, `match/activation.ts` *(51/51, 60/60, 4/4)* ; 27 fichiers mesurés. Exclusions inchangées : `**/*.test.ts` et `scripts/show-board.ts`, rien d'autre |
| `npm run typecheck` | 0 erreur, code de sortie 0 |
| `npm run typecheck:engine` | 0 erreur, code de sortie 0 |
| `npm run show-board escapes h5 "h5:hero@upper/hero g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1"` | En-tête « (he is in CHECK) », rangée 6 `.  .  .  .  .  u  .  u`, code 0 — ce que `Docs/commandes.md` écrit |
| Le même avec `/hero:thief` | Rangée 6 `.  .  .  .  .  u  .  U`, légende « U yes — … and a unit is here », code 0 — à l'identique |
| `npm run show-board setup "hero:d1:thief" "hero:e8:warrior"` | `position: d1:hero-lower@lower/move-1/hero:thief e8:hero-upper@upper/move-1/hero:warrior`, code 0 |
| `npm run show-board setup "hero:d1:elf" "hero:e8"` · `setup "hero:d1 foo" "hero:e8"` | Les deux messages du tableau, mot pour mot, code 1 |
| `npm run show-board play lower consecrate:white,move:e1:e2 "e1:king@lower/move-1/hero:thief e2:guard@lower/move-1 e8:queen@upper/move-1/hero"` | « lower swaps king on e1 with guard on e2 », position d'après `e1:guard@lower/move-1 e2:king@lower/move-1/hero:thief …`, code 0 |
| `npm run show-board escapes h5 "h5:hero@upper/hero:elf"` | `unknown hero class "elf" in "h5:hero@upper/hero:elf": expected warrior, mage, hunter, thief, priest, druid`, code 1 — **absent du tableau des erreurs**, voir le défaut 8 |
| Tableau des erreurs | 47 lignes dans `Docs/commandes.md`, 47 attendues par `documented-errors.test.ts` |
| Imports de `classes/` | Le dossier n'importe rien. `board/check.ts`, `board/board.ts`, `board/notation.ts`, `match/activation.ts`, `match/setup.ts` importent `from '../classes'` ; aucun `from '../classes/hero-class'` nulle part |
| `'thief'`, `"thief"` en clair hors de `classes/` et des tests | Aucun, ni dans `packages/engine/src` ni dans `scripts/` |
| `git status` | Les fichiers modifiés et nouveaux sont ceux du compte rendu ; `scripts/documented-errors.test.ts` **n'est pas modifié** bien que listé parmi les fichiers livrés *(voir le défaut 12)* |

**Le test qui devait tomber.** Sur une copie, `check.ts` remis tel qu'à `95e8b39`, tous les tests actuels gardés : **4 rouges** — `mate-positions.test.ts` « is not a mate for the thief », `activation.test.ts` « lets the thief swap places with his guard », et deux dans `board-views.test.ts` *(`escapes` et `play` du Voleur)*. Le crochet fait quelque chose, et le test le prouve.

**Aucune régression pour les autres héros.** Sur une copie, 20 000 positions au hasard — héros sans classe ou d'une classe sans crochet d'échange *(`warrior`, `mage`, `hunter`, `priest`, `druid`)*, 0 à 3 amis, 1 à 5 ennemis de douze formes, 0 à 3 terrains — comparées entre l'ancien et le nouveau `check.ts` : `escapesOf`, `isInCheck` et `isCornered` répondent la même chose à chaque fois *(3 692 échecs, 191 mats, 65 acculés rencontrés)*.

**Les modifications volontaires du moteur.** Chaque ligne : je change une chose sur une copie, je lance toute la suite, je compte les rouges, je remets la copie à l'identique. **Un zéro veut dire que la modification passe inaperçue.**

| Ce que j'ai cassé | Tests rouges |
|---|---|
| `check.ts` — les cases d'amis ajoutées **après** le retrait des cases contrôlées *(critère de fin)* | 4 |
| `check.ts` — le crochet du Guerrier compté comme case de fuite *(critère de fin)* | 1 |
| `check.ts` — le crochet du Voleur ignoré · tout le monde échange · le crochet du Guerrier branché à la place de celui du Voleur | 4 · 14 · 6 |
| `check.ts` — les **ennemis** voisins ajoutés aussi pour le Voleur | 1 — *par un plantage du plateau dans `activation.test.ts`, pas par un test de cases de fuite* |
| `check.ts` — **tous les amis du plateau**, voisins ou non, ajoutés pour le Voleur *(le héros lui-même exclu)* | **0** |
| `hero-class.ts` — `hooksOf` répond toujours `NO_HOOKS` · sans classe = Voleur · Guerrier sans crochet · Voleur sans crochet · le Mage échange · le Chasseur charge · le Prêtre échange · le Druide charge · le Guerrier échange aussi · le Voleur charge aussi · `NO_HOOKS` charge · `warrior` deux fois dans la liste | 7 · 9 · 3 · 7 · 3 · 2 · 2 · 2 · 4 · 3 · 6 · 2 |
| `activation.ts` — tout le monde échange · tout le monde charge · personne ne charge · le Guerrier charge à travers un corps · ami sur case contrôlée → `outOfReach` · toujours `squareIsControlled` · la garde échangée dépense son pas *(critère de fin)* · `swapped` avec `from`/`to` inversés · toujours un échange · l'échange même vers une case contrôlée | 3 · 4 · 1 · 1 · 1 · 5 · 1 · 2 · 24 · 1 |
| `activation.ts` — **l'échange coûte toujours une activation**, quelle que soit la case de l'ami | **0** |
| `activation.ts` — l'échange coûte toujours deux activations | 1 |
| `board.ts` — la garde échangée perd sa vitesse | 3 |
| Chaque nom de classe renommé `'x'` dans `hero-class.ts` : `warrior` · `mage` · `hunter` · `thief` · `priest` · `druid` | 10 · 9 · 8 · 17 · 8 · 8 |
| `swapped` renommé `'x'` dans `event.ts` | 3 |
| `activation.ts` — `unit.heroClass === 'thief'` à la place du crochet *(critère de fin)* | 1 — le test qui lit les sources |
| `activation.ts` — `unit.heroClass === THIEF`, la constante importée de `'../classes'` | **0** |
| `check.ts` — `hero.heroClass === THIEF` à la place du crochet | **0** |

**Ce que le test qui lit les sources attrape, éprouvé sur `check.ts`** : `'thief'` dans une chaîne — oui ; `'thief'` entre guillemets **dans un commentaire** — oui, à tort ; le mot nu `thief` dans un commentaire — non, voulu ; `=== THIEF` — **non** ; `hooksOf(h) === HOOKS_OF.thief` — non ; `'hero:thief'` — non ; un identifiant `thief` — non ; `startsWith('thi')` — non ; `'th' + 'ief'` — non.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture 100 % · les deux `typecheck` verts | ✅ | 709/709 · 1053/627/187/946 · 0 erreur, 0 erreur |
| Le §5.2 : mat pour tout héros, pas pour le Voleur — dans `mate-positions.test.ts` | ✅ | `mate-positions.test.ts:296-326` : six classes à `[]` en échec, `thief` à `['h6']`, `g7:m3` → `[]` pour le Voleur. Et le test rougit avec l'ancien `check.ts` |
| Brancher le crochet du Guerrier sur `escapesOf` fait tomber la suite | ✅ | 1 rouge — « is a mate for hero:warrior » |
| Compter les cases d'amis avant de retirer le contrôle fait tomber la suite | ✅ | 4 rouges, g5 les attrape |
| Écrire `'thief'` dans `move` ou `escapesOf` fait tomber la suite | ✅ *(à la lettre)* | 1 rouge, le test des sources — **mais `=== THIEF` ne fait rien tomber**, défaut 4 |
| Faire dépenser son déplacement à la garde échangée fait tomber la suite | ✅ | 1 rouge |
| `Docs/commandes.md` documente `hero:<classe>` et l'exemple du §5.2 ; l'ADR-11 est corrigé | ✅ | Lignes 483, 1199-1211, 1257 ; ADR-11 réécrit avec la date. Les deux refus de la notation manquent au tableau — défaut 8 |

**Les trois clauses du §5.2, une par une.** *Un ami voisin non contrôlé ouvre* : h6, testé sur `escapesOf` ✅. *Un ennemi voisin ferme* : testé **seulement à travers `move`** (`activation.test.ts:234-237`, `outOfReach`) — aucune position de cases de fuite ne l'écrit, défaut 3. *Une case contrôlée reste fermée, ami dessus ou non* : g5, testé sur `escapesOf` ✅, plus la position « tout voisin ami, tout voisin contrôlé » ✅. *Une unité de plus* : g7 ✅.

**Le Voleur dans `move`.** L'échange arrive bien, la garde se retrouve sur la case quittée, `swapped`, une activation, `movedThisTurn = ['hero']`, la garde marche encore : testé ✅. **Le coût** : non testé, et non décidé — défaut 6. **La garde `inert`** : le mot n'existe pas dans le moteur *(`grep -rn inert packages/engine/src` : rien)* ; rien à tester aujourd'hui.

**La clôture de la 2.4 est légitime.** Ses cinq défauts majeurs sont dans le code commité : `Card.cost` est un `Cost` par couleur *(`cards/card.ts:25`, ADR-17)* ; `setup` prend un `ground` et refuse un sol muré *(`setup.ts:73`, `setup.test.ts:166-186`)* ; un camp sans héros reçoit `upper has no hero: give it one, as in hero: { id, square }` *(`setup.ts:86`, `setup.test.ts:161`)* ; `cards/card.test.ts` existe, 3 tests ; la story 2.4 cite les paliers *(ligne 16)*. Les trois fichiers de la 2.4 portent ✅ DONE.

## Constats — ce que j'ai trouvé

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/match/activation.ts:92` et `:100` | `friend = own(board, action.to, …)` ne vérifie pas que la case de l'ami est **voisine**. Un Voleur qui demande `move e1 → e3` avec sa garde en e3 — deux cases, personne autour — reçoit **`squareIsControlled`** ; le héros de base reçoit `outOfReach`. Même chose pour `move e1 → e1` : `squareIsControlled` pour le Voleur, `outOfReach` pour les autres. Rejoué sur une copie | Le moteur donne une raison fausse : la case n'est contrôlée par personne. Le joueur, ou l'écran, croira à une menace qui n'existe pas |
| 2 | 🟠 majeur | `packages/engine/src/board/check.ts:94` | Remplacer `around.intersect(board.unitsOf(hero.side))` par **tous les amis du plateau sauf le héros** laisse **709 tests verts**. Aucune position n'a un ami du Voleur **hors** de ses huit voisines sur une case non contrôlée. Le §5.2 dit « une unité amie **adjacente** » | Un `escapesOf` qui offrirait au Voleur la case d'un ami à l'autre bout du plateau passerait la suite ; c'est le trait tel que la 2.6 le lira pour prononcer le mat |
| 3 | 🟠 majeur | `packages/engine/src/board/mate-positions.test.ts:296-326` | La deuxième clause du §5.2 — *« une unité ennemie adjacente ferme bien sa case »* — n'a pas de test sur `escapesOf`. Ajouter les ennemis voisins aux cases du Voleur ne rougit qu'un test, dans `activation.test.ts`, et par un **plantage** *(« square h6 already holds unit orc »)*, pas par une assertion | Une clause du PRD prouvée par accident : le jour où `move` change de forme, elle n'est plus prouvée du tout |
| 4 | 🟠 majeur | `packages/engine/src/no-class-names.test.ts:32` · `packages/engine/src/classes/index.ts:11` · `STORY-2.5:81` et `:101` | Le test cherche le nom **entre guillemets**. Or `classes/index.ts` exporte `THIEF`, `WARRIOR`… et `HOOKS_OF`, et `language.md` interdit les chaînes en dur : la forme que les conventions demandent est `unit.heroClass === THIEF` — qui passe avec **709 verts**, dans `move` comme dans `escapesOf`. `HOOKS_OF.thief` et `'hero:thief'` passent aussi. Et `'thief'` entre guillemets dans un commentaire rougit à tort. La story promet « les noms n'existent que dans `classes/`, et le moteur ne lit que des crochets » ; le compte rendu déclare la limite des guillemets *(écart 3)* mais pas la constante | Le piège nommé par la story — « seul le test qui lit les sources l'attrape » — n'est fermé que contre la forme déjà interdite ailleurs. Parade simple : ne pas exporter les noms depuis `classes/index.ts`, ou vérifier que `board/` et `match/` n'importent de `'../classes'` que `hooksOf`, `Hooks`, `HeroClassId` et `HERO_CLASSES` |
| 5 | 🟠 majeur | `STORY-2.5:113` · `HANDOVER-STORY-2.5:68-74` | La story liste un test **`isCornered`** : « le Voleur entouré de ses gardes n'est pas acculé ; un autre héros l'est ». Il n'existe pas : `grep -n thief check.test.ts` ne trouve rien, et le bloc « class by class » de `mate-positions.test.ts` n'appelle jamais `isCornered`. Le compte rendu ne le déclare pas parmi ses cinq écarts. Rejoué sur une copie, le comportement est juste *(sans classe : acculé ; Voleur : cinq cases de fuite, pas acculé)* — mais rien ne le tient | Un test promis, absent, non déclaré — le défaut que chaque relecture trouve |
| 6 | 🟠 majeur | `packages/engine/src/match/activation.ts:108` · `HANDOVER-STORY-2.5:87` | `activationsFor(board.moveCost(action.to), speed)` s'applique à la case de l'ami : un Voleur qui échange avec un ami sur une case à `cost-2` paie **2 activations** *(rejoué)*. « L'échange coûte toujours une activation » laisse 709 verts. Le compte rendu le signale et demande au relecteur si c'est une règle : c'en est une, le moteur y répond déjà. Même famille, non écrite : l'échange avec un ami **qui a déjà marché ce tour** est accepté, et `movedThisTurn` devient `['guard', 'king']` | Deux règles de jeu que le moteur tranche sans que personne l'ait décidé ni écrit — à trancher d'un mot, puis un test chacune, ou la story les range dans « ce qui reste à trancher » |
| 7 | 🟠 majeur | `.claude/rules/project-structure-module-organization.md:43-44` | La règle gagne la phrase « `classes/` — ne dépend de rien ; le plateau et la partie le lisent, jamais l'inverse ». C'est vrai aujourd'hui *(mesuré)*, la décision découle de la story validée *(`escapesOf` lit `hooksOf`)* et le compte rendu la déclare *(écart 1, et « insister » point 4)*. Mais **aucun test ne la tient** : `dependencies.test.ts` ne regarde que les imports externes, et rien ne vérifie qu'un dossier du moteur n'importe pas un autre en profondeur | Une frontière qui ne vaut que le temps qu'on s'en souvienne. Un `import { Board } from '../board'` dans `classes/` à l'Epic 3, pour typer un crochet, passerait sans bruit |
| 8 | 🟡 mineur | `Docs/commandes.md:936` et suivantes · `STORY-2.5:117` | La section « Tous les messages d'erreur » ne contient ni `unknown hero class "elf" …` ni `malformed hero "hero:thief:x" …`, alors que le refus voisin `… says hero twice` y est *(ligne 980)*. La story annonçait « les erreurs dans le tableau ». `documented-errors.test.ts` ne peut pas le voir : il ne lit que les `new Error` de `board-views.ts` | Le titre de la section ment de deux lignes |
| 9 | 🟡 mineur | `packages/engine/src/board/board.ts:299-306` | Le commentaire de `moveUnit` — « The board with that unit one square elsewhere … » — est resté au-dessus de `swapUnits`, collé au sien ; `moveUnit` *(ligne 313)* n'en a plus | Deux commentaires empilés sur une méthode, aucun sur l'autre |
| 10 | 🟡 mineur | `packages/engine/src/no-class-names.test.ts:14` | `FOLDERS = ['board', 'match']` est écrit à la main : `cards/` n'est pas lu, et un dossier ajouté demain ne le sera pas non plus. La place à la racine de `src/` se défend — le test porte sur une règle du paquet entier, comme `dependencies.test.ts` — mais alors il devrait lire tous les dossiers sauf `classes/` | Le garde-fou ne couvre pas ce que son titre annonce, « outside classes/ » |
| 11 | 🟡 mineur | `planning-artifacts/EPIC-02-regles-de-partie.md:13` | « Les crochets de classe : les **quatre** traits de héros branchés ». La story en branche deux, et le dit ; l'epic n'est pas mise à jour | Le plan dit plus que la story livrée |
| 12 | 🟡 mineur | `STORY-2.5:65` · `HANDOVER-STORY-2.5:29` · `:64` | Trois retards de texte. La story écrit encore `hooksOf(unit: Unit)`, corrigé par l'écart 1. Le compte rendu liste `scripts/documented-errors.test.ts` parmi les fichiers livrés : il n'est pas modifié *(le −1 vient d'un fragment de `board-views.ts` en moins)*. Et « `'thief'` écrit dans `move` : 2 tests » — je mesure **1** avec `unit.heroClass === 'thief'` à la place du crochet | À corriger à la clôture, comme la règle du cycle de vie le demande |

## Ce qui est bien fait

- Le test annoncé à la 1.9 comme « devant tomber » est tombé pour de vrai : quatre rouges avec l'ancien `check.ts`, et la seconde moitié de la règle est écrite classe par classe, valeurs en clair, avec g5 pour attraper l'ordre des opérations.
- `hero-class.ts` est petit et ses douze modifications volontaires rougissent toutes ; renommer chaque nom de classe en `'x'` rougit 8 à 17 tests — les tests écrivent les valeurs, pas les symboles.
- L'ADR-11 est corrigé avec la date et la raison ; la décision « le Guerrier n'est pas un crochet de cases de fuite » est tenue par un test qui la ferait tomber.
- Le compte rendu est honnête : la ventilation des 46 tests est exacte au fichier près, et le doute sur le coût de l'échange y est écrit avant que je le trouve.

## Ce que je recommande

1. **`activation.ts:92`** — ne retenir `friend` que si `action.to` est voisine de `action.from` *(ou lire l'ami dans `escapesOf` plutôt qu'avec `own`)*, et deux tests : Voleur vers un ami à deux cases → `outOfReach` ; vers sa propre case → `outOfReach`.
2. **`mate-positions.test.ts`** — deux positions de plus pour le Voleur, sur `escapesOf` : un ami **non voisin** sur une case libre de tout contrôle *(ne doit pas ouvrir)* ; un **ennemi voisin** sans portée *(ne doit pas ouvrir)*. Rejouer les deux modifications « tous les amis » et « les ennemis aussi » et les voir rougir.
3. **Le test des sources** — fermer la forme `=== THIEF` : soit `classes/index.ts` n'exporte plus les six noms ni `HOOKS_OF` *(personne hors de `classes/` n'en a besoin — `notation.ts` et `setup.ts` lisent `HERO_CLASSES`)*, soit le test vérifie ce que `board/` et `match/` importent de `'../classes'`. Et lire tous les dossiers sauf `classes/` au lieu d'une liste écrite à la main.
4. **`isCornered`** — écrire le test promis *(Voleur entouré d'amis non contrôlés : pas acculé ; sans classe : acculé)*, ou déclarer l'écart.
5. **Le coût de l'échange, et l'échange avec un ami qui a déjà marché** — un mot de l'utilisateur, puis un test chacun ; ou les ranger dans « ce qui reste à trancher » de la story.
6. **La frontière de `classes/`** — un test qui lit les imports `from '../…'` de chaque dossier du moteur et refuse : tout import depuis `classes/` ; tout import en profondeur *(`'../board/square'`)*. Il tiendra aussi les frontières d'avant.
7. **`Docs/commandes.md`** — les deux refus de la notation dans le tableau des erreurs, et `ROWS_WRITTEN_DOWN` à 49.
8. Les retards de texte : le commentaire de `moveUnit`, l'epic *(deux traits, pas quatre)*, la story *(`hooksOf`)*, le compte rendu *(le fichier non modifié, le « 2 »)*.
