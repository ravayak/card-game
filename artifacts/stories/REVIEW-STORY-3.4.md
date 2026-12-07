# Review — STORY 3.4 : L'Escorte s'écarte quand le héros fuit

*Relu le 2026-09-28.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-28

Les 4 majeurs et les 8 mineurs sont traités.

**Les trois gardes qui ne tenaient rien tiennent maintenant** : la boue *(un test qui mesurait la sanction et passait sans marais — réécrit, et il vérifie en plus que sans marais ce n'est pas mat)*, l'Escorte **ennemie**, et l'Escorte **à l'autre bout du plateau**. Les trois mutations correspondantes font tomber des tests.

**L'ADR-11 est amendé** : deux choses changent ce que « case de fuite » veut dire, et celle de cette story est la première **conditionnelle** — elle ne vaut qu'en échec. Entrée au journal comprise.

**Les deux titres qui mentaient sont corrigés**, et celui qui promettait un coup **le tire** maintenant : l'archer tue l'Escorte sur `h8`, le héros survit, la partie continue.

**Deux promesses trop fortes rabattues** : `Docs/cartes-communes.md` dit maintenant que le mat tombe quand même sur un héros embourbé ou gelé *(avec un test pour le gelé)*, et le commentaire public de `escapesOf` explique les **deux** choses qui ouvrent la case d'un ami.

**La commande `escapes` ne se lit plus comme une contradiction** : *« nothing is open to him until he is attacked »*, documenté et épinglé.

**Mesures, avant → après** : `npm test` 1023 → **1028** · couverture **100 % → 100 %** *(1674 → 1675 instructions, 1088 → 1090 branches)* · les deux `typecheck` à 0 erreur. Les dix chiffres de mutation sont rejoués et mesurés. Reste au moment de stager : le bump `0.15.0` → **`0.16.0`** *(constat 12)*.

La règle est **juste** : je l'ai jouée sur une dizaine de positions montées à la main, et le moteur répond correctement dans tous les cas — y compris ceux que le compte rendu déclare ne pas avoir éprouvés. Ce qui ne tient pas, c'est la **preuve** : le test censé couvrir le troisième piège de la story *(« un héros embourbé reste mat »)* ne mesure rien, et deux garde-fous du cœur de `escapesOf` — *« une Escorte **à moi** »* et *« une Escorte **voisine** »* — ne sont retenus par aucun test, alors qu'ils décident du mat.

## Les mesures

Prises par moi, sur le dépôt tel quel (15 fichiers modifiés, 2 non suivis, `HEAD` = `732ef31`).

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1023 tests, 1023 passent**, 30 fichiers — conforme à l'annonce |
| `npm run coverage` | **100 %** — 1674/1674 instructions · 1088/1088 branches · 278/278 fonctions · 1460/1460 lignes — conforme au chiffre près |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run show-board escapes h8 "…"` | sort, et le dessin est **exactement** celui collé dans `Docs/commandes.md`, ligne pour ligne |
| `npm run show-board occupied "…/lets-hero-through/…/extra"` | sort le message d'erreur **mot pour mot** comme la table de `Docs/commandes.md` |

**Le « avant », mesuré moi-même.** Copie de `732ef31` hors du dépôt : **1014 tests**. La story en ajoute donc bien **9**.

**La ventilation par fichier du compte rendu est exacte, cette fois** — les quatre lignes vérifiées avec `npx vitest run --reporter=json` des deux côtés :

| Fichier | Annoncé | Mesuré |
|---|---|---|
| `match/activation.test.ts` | 74 → 82 | **74 → 82** ✅ |
| `scripts/board-views.test.ts` | 99 → 100 | **99 → 100** ✅ |
| `board/notation.test.ts` | 82 → 82 | **82 → 82** ✅ |
| `match/in-force.test.ts` | 30 → 30 | **30 → 30** ✅ |

**L'hygiène du dépôt.** Tout mon travail — copies, mutations, tests à moi — s'est fait dans deux copies **hors du dépôt**, sans jamais y lancer `npm install`. À la fin de la relecture, `ls -la node_modules/@card/` du vrai dépôt montre toujours `engine -> ../../../packages/engine` et `rules -> ../../../packages/rules`, et `git status --short` est identique à celui du début : **rien n'a été touché, ni stagé, ni commité**.

## Le lot, établi par moi

`git diff --stat 732ef31` donne 15 fichiers modifiés et 2 non suivis. **Aucun reste de la 3.3 ne traîne** : les trois commits `94f18a0`, `3ccc704`, `732ef31` ont bien emporté tout le lot 3.3, et rien de la 3.4 n'y est parti par erreur.

**`package.json` n'est pas dans le lot, et un bump est dû.** La racine est à **`0.15.0`**, pas `0.14.0` : c'est le commit `94f18a0` *(la 3.3)* qui a fait `0.14.0 → 0.15.0`. Le lot 3.4 est un `feat` sur le moteur qui change ce que voit le joueur, sans rupture *(`letsHeroThrough` est facultatif)* : **`0.16.0` est dû au moment de stager**. Le compte rendu écrit *« `0.14.0` → `0.15.0` pour le lot 3.3 + 3.4 »* — c'est faux, le `0.15.0` est déjà consommé.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 1023/1023 |
| `npm run coverage` reste à 100 % | ✅ | 1674/1674 instructions, 1088/1088 branches |
| les deux `typecheck` sont verts | ✅ | 0 erreur chacun |
| **ouvrir la case de l'Escorte hors échec fait tomber la suite** | ✅ | mutation M2 *(`aside` calculé sans regarder `threatened`)* : **1 test tombe** |
| **ne pas la compter en échec fait tomber la suite** | ✅ | mutation M1 *(`aside = SquareSet.empty()`)* : **7 tests tombent** |
| **oublier `isCornered` fait tomber la suite** | ✅ | mutation M5 *(`escapesWith(hero, board, false)` dans `isCornered`)* : **1 test tombe** |
| le glossaire connaît `letsHeroThrough` | ✅ | `.claude/rules/language.md` ligne 173, dans le même lot |
| `Docs/cartes-communes.md` et `Docs/PRD.md` §4.3 portent la règle | ✅ | PRD §4.3 ligne 165, `cartes-communes.md` lignes 97 et 109-113 |

**Les huit tests promis existent tous les huit**, un pour un, dans `packages/engine/src/match/activation.test.ts` :

| Promis par la story | Écrit |
|---|---|
| le mat qui n'en est pas un | `is the difference between mate and no mate` |
| l'échange | `trades places with him, and takes the blow in his stead` |
| hors échec | `does not open her square while nothing threatens him` |
| elle garde son pas | `keeps her own step: she was displaced, not activated` |
| inerte ou gelée | `steps aside even when she is inert or frozen` |
| la boue | `does not save a hero who cannot pay his way out of his square` *(⚠️ constat 1)* |
| acculé | `is enough for the hero not to be cornered` |
| le mot imprimé | `does nothing for a guard that does not print the word` |

---

## Le mat et les cases de fuite

C'est le cœur de la story, donc voici ce que j'ai monté et ce que le moteur a répondu. Toutes les positions ci-dessous ont été **jouées**, pas lues.

### Comment la règle est branchée

`escapesOf(hero, board)` *(`packages/engine/src/board/check.ts:79`)* délègue désormais à une fonction interne `escapesWith(hero, board, threatened)`, qui ajoute aux cases de fuite celles des Escortes amies voisines **quand `threatened` est vrai**. `escapesOf` lui passe `isInCheck(hero, board)` ; `isCornered` lui passe `true` — *« aurait-il où aller si le coup arrivait ? »*.

**Il n'y a pas de raisonnement circulaire.** `isInCheck` ne lit que `controlOfSide` sur la position telle qu'elle est ; il n'appelle jamais `escapesOf`. Le sens est unique : échec → cases de fuite, jamais l'inverse. **J'ai cherché une position où la réponse dépend de l'ordre de lecture et je n'en ai pas trouvé** : `escapesOf` appelé deux fois de suite sur la même position rend la même chose, et `move` *(`activation.ts:111`)* relit `isInCheck` avec **le même plateau** que `escapesOf`, donc les deux ne peuvent pas diverger.

**Il reste un piège de vocabulaire, et il est réel** : `escapesOf(hero, board).isEmpty()` ne veut plus dire *« il n'a nulle part où aller »*. Pour un héros **hors échec** avec une seule Escorte à côté, `escapesOf` rend **l'ensemble vide** alors que `isCornered` rend **faux**. C'est voulu par la story, mais ça se voit à l'écran — voir le constat 10.

### Les positions jouées

Le camp bas a son héros en `h8`, un archer du haut en `a8` tire vers l'est le long de la rangée 8, un piquier du haut en `f6` tient `g7`. L'Escorte du bas est en `h7`.

| Ce que j'ai monté | Ce que le moteur a répondu |
|---|---|
| Escorte **avec** le mot, le haut passe la main | cases de fuite `['h7']` · **pas de mat**, la partie continue ✅ |
| la même sans le mot `/lets-hero-through` | cases de fuite `[]` · **`{ winner: upper, because: 'checkmate' }`** ✅ |
| la même, piquier déplacé en `g6` pour tenir aussi `h7` | cases de fuite `[]` · **mat** ✅ — la règle générale gagne, un héros ne va jamais sur une case tenue |
| le pas `h8 → h7`, en échec | `['swapped', 'activationsSpent']` · le héros est en `h7`, l'Escorte en `h8` ✅ |
| **hors échec** *(l'archer tourné vers l'ouest)*, le pas `h8 → h7` | refusé, `outOfReach` ✅ — son corps ferme sa case comme n'importe quel corps |
| **deux Escortes** voisines *(`g8` et `g7`, échec venu de `h1`)* | cases de fuite `['g7', 'g8']` · les **deux** pas acceptés, chacun un `swapped` ✅ — le joueur choisit |
| un **héros Voleur** avec une Escorte voisine | **un seul** `swapped`, le bon résultat ✅ — `trading = friend ?? escort` désigne la même unité des deux côtés, et intervertir l'ordre ne fait tomber aucun test *(mutation équivalente)* |
| une Escorte **ennemie** voisine | cases de fuite `[]` ✅ — mais **rien ne le prouve dans la suite**, voir le constat 2 |
| le mot `lets-hero-through` imprimé **sur le héros lui-même** | aucun effet ✅ — une case n'est jamais sa propre voisine |
| `letsHeroThrough` **sans** `followsHero` | elle s'écarte quand même ✅ — les deux mots sont bien indépendants |
| **« elle prendra le coup »** : après l'échange, le haut tire sur `h8` | `['killed', 'activationsSpent']`, l'Escorte meurt, le héros est vivant en `g8` ✅ — je l'ai joué, **aucun test du dépôt ne le joue** |
| l'échange **résout-il l'échec ?** | oui, toujours : `held` est calculé sur le plateau **sans le héros**, donc la case d'arrivée n'est jamais tenue, et le corps de l'Escorte qui vient se poser derrière ne peut que **couper** des rayons, jamais en ouvrir |
| une Escorte **inerte** · **gelée** · qui a **déjà marché** ce tour | elle s'écarte dans les trois cas ✅ — on la pousse, on ne lui demande pas d'agir |
| un **Éclaireur** Escorte *(`nothing-after-moving`)* qui s'écarte | `movedThisTurn` vaut `['king']` : l'échange ne compte **pas** comme « avoir marché », elle garde ses cases ✅ — cohérent avec l'ami du Voleur |
| emmener une autre Escorte *(`bring`)* **pendant** l'échange | refusé, `cannotFollow` ✅ — la règle du Voleur, étendue ; **non testée** |
| une Escorte sur un sol qui barre le camp du héros | impossible à monter : le plateau refuse déjà de poser une unité sur un sol qui la barre *(`square g8 carries terrain that bars lower`)* ✅ |
| une Escorte qui avait **mis de côté** puis qu'on écarte | sa mise ne vaut plus rien : `paidTowards` et `standing` vérifient qu'elle est encore sur la case d'où elle a payé ✅ — mécanisme générique, inchangé |

### Un héros entouré d'Escortes est-il *jamais* mat ? Oui — deux fois

C'est le point que la story et `Docs/cartes-communes.md` racontent trop fort. J'ai monté les deux contre-exemples et je les ai joués :

1. **La boue.** Héros en échec sur `h8:cost-2`, Escorte en `h7` sur une case libre, une seule activation par tour. Le haut passe la main → **`{ winner: upper, because: 'checkmate' }`**. `canLeave` *(`end-of-turn.ts`)* l'emporte : s'écarter ne dispense pas de payer la sortie de sa case. **Le moteur a raison**, et c'est exactement ce que la story voulait.
2. **Les Chaînes de givre.** Le même héros, non embourbé, mais portant `cannotAct`. Le haut passe la main → **`checkmate`**. Là aussi le moteur a raison.

Dans les deux cas le comportement est juste ; c'est la **documentation** et le **test** qui ne le disent pas — constats 1 et 8.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/match/activation.test.ts:1051-1059` | **Le test de la boue ne mesure pas la boue.** Il finit sur `play(tight, endTurn(LOWER))` — le camp **bas** finit **son propre** tour avec son héros en échec, donc c'est **la sanction** qui tombe (`heroDied`), pas le mat. J'ai relancé la même assertion **sans le marais et sans `activationsPerTurn: 1`** : elle passe toujours, à l'identique. Le marais, le `withRules` et l'Escorte n'y changent rien | Le troisième piège écrit dans la story — *« un héros embourbé en échec reste mat, s'écarter ne l'exempte pas de payer sa sortie »* — n'est prouvé par rien. Le compte rendu affirme pourtant *« Un test le dit, en changeant les réglages pour une seule activation par tour »*. Le vrai test tient en une ligne : faire passer la main au camp **haut**, ce qui donne bien `checkmate` — je l'ai écrit et lancé |
| 2 | 🟠 majeur | `packages/engine/src/board/check.ts:117` | **`one.side === hero.side` n'est retenu par aucun test.** Je l'ai retiré : **0 test tombe**. Sans cette moitié de ligne, une Escorte **ennemie** posée à côté du héros lui ouvre sa case comme une case de fuite | C'est la condition de victoire. Le moteur ne prononcerait plus un mat qui en est un, et le pas suivant enverrait le héros marcher **sur** le corps ennemi par `moveUnit`, puisque `trading` resterait vide. J'ai vérifié à la main que le code actuel est juste : rien ne le tient en place |
| 3 | 🟠 majeur | `packages/engine/src/board/check.ts:117` | **`around.has(one.square)` n'est retenu par aucun test non plus.** Je l'ai retiré : **0 test tombe**. Sans lui, une Escorte amie **n'importe où sur le plateau** ouvre sa case comme case de fuite | Même conséquence, en pire : un héros que rien n'entoure ne serait plus jamais mat tant qu'une Escorte à lui respire, et `escapesOf` autoriserait un pas de `h8` vers `a1`. Toutes les positions à Escorte de la suite la posent à côté du héros, donc la garde n'est éprouvée nulle part |
| 4 | 🟠 majeur | `Docs/architecture.md:229` *(ADR-11)*, non modifié dans ce lot | **L'ADR-11 dit maintenant le contraire du code** : *« Un trait de classe change ce que "case de fuite" veut dire, **et un seul** : celui du Voleur »*. Depuis cette story, un **mot imprimé sur une carte** le change aussi — et, contrairement au Voleur, **sous condition** : seulement en échec | L'ADR-11 est le document que la story cite en tête. L'amendement du 2026-09-26 *(le prix de la case)* avait été écrit **dans** l'ADR ; celui-ci ne l'est pas. Le prochain qui lira l'ADR croira que `escapesOf` ne connaît que les crochets de classe |
| 5 | 🟡 mineur | `HANDOVER-STORY-3.4.md`, table des mutations | **Deux des sept chiffres sont sous-estimés d'une unité.** *« Une Escorte n'ouvre jamais sa case »* : annoncé **6**, mesuré **7** *(le test de `scripts/board-views.test.ts` tombe aussi)*. *« N'importe quel ami s'écarte »* : annoncé **18**, mesuré **19**. Le troisième écart n'en est pas un : *« le héros marche sur l'Escorte »* donne **3** avec une mutation qui ne touche que le cas de l'Escorte, et **11** si l'on supprime `swapUnits` partout | Les quatre autres sont **exacts au test près**, dont le `64` et les deux `1`. C'est très au-dessus des 3.2 et 3.3, mais la règle reste : on mesure, on ne compte pas |
| 6 | 🟡 mineur | `packages/engine/src/match/in-force.test.ts:506` | Le test s'appelle **`carries the three printed words`** et en vérifie désormais **quatre** *(`moves`, `followsHero`, `letsHeroThrough`)* | Un titre plus faible que ce que le test mesure. C'est le reproche fait aux relectures 1.11, 3.1, 3.2 et 3.3, et il revient dans le fichier même que la story modifie |
| 7 | 🟡 mineur | `packages/engine/src/match/activation.test.ts:1012` | Le test s'appelle **`trades places with him, and takes the blow in his stead`** mais **aucun coup n'est tiré** : il lit seulement les deux cases après l'échange | Un titre plus fort que ce que le test mesure. J'ai tiré le coup moi-même — l'Escorte meurt, le héros survit — donc rien à corriger dans le moteur, seulement une assertion à ajouter |
| 8 | 🟡 mineur | `Docs/cartes-communes.md:112` | *« **Le moteur ne prononce plus le mat** tant qu'une Escorte est à côté du héros sur une case libre »* — c'est **faux** dans deux cas que j'ai joués : un héros embourbé qui ne peut pas payer sa sortie, et un héros gelé. Dans les deux, le moteur prononce `checkmate` | Une promesse plus forte que la réalité, dans le document de conception des cartes. Le PRD §4.3, lui, est juste — il ne promet pas ça |
| 9 | 🟡 mineur | `packages/engine/src/board/check.ts:48-78` | **Le commentaire public de `escapesOf` ignore la story.** Il dit encore qu'une case est fermée *« quand une unité s'y tient — amie comme ennemie : sa propre garde peut être son cercueil »*, et que seule **la classe** du héros y fait exception. L'exception de l'Escorte n'est expliquée que plus bas, sur les deux fonctions internes | C'est le bloc que lira quiconque cherche à comprendre les cases de fuite. Il affirme aujourd'hui l'inverse de ce que la fonction fait |
| 10 | 🟡 mineur | `scripts/board-views.ts`, affichage `escapes` | **La commande peut sortir une réponse qui se lit comme une contradiction.** Sur un héros **hors échec** dont la seule voisine libre est son Escorte, `npm run show-board escapes h8 "…"` écrit *« he is neither in check nor cornered »* et ne dessine **aucune** case de fuite | Les deux phrases sont vraies séparément, mais l'écran dit à la fois *« il n'a nulle part où aller »* et *« il n'est pas acculé »*. Ni `Docs/commandes.md` ni la story ne préviennent |
| 11 | 🟡 mineur | `packages/engine/src/match/activation.ts:125` | **Rien ne retient le nom du refus.** J'ai remis `friend !== undefined` à la place de `trading !== undefined` : **0 test tombe**. Un héros en échec qui vise l'Escorte sur une case tenue se verrait répondre `outOfReach` au lieu de `squareIsControlled` | Le nom du refus est ce que l'écran montrera au joueur. Le comportement actuel est le bon ; il n'est prouvé par rien |
| 12 | 🟡 mineur | `HANDOVER-STORY-3.4.md`, « Ce qui n'a pas été fait » | *« Le bump de version : `0.14.0` → `0.15.0` pour le lot 3.3 + 3.4 »* est **faux** : `94f18a0` *(la 3.3)* a déjà porté la racine à `0.15.0`. Le lot 3.4 doit bumper à **`0.16.0`** | Sans ça, deux `feat` sur le moteur partiraient en production sous le même numéro de version |

**Aucun constat bloquant.** Toutes les commandes passent, tous les critères de fin sont tenus mesure à l'appui, aucune règle du dépôt n'est enfreinte, et les trois pièges de la story sont **traités dans le code** — le troisième sans preuve, d'où le constat 1.

## Ce que j'ai cherché et **pas** trouvé

Pour que la liste ci-dessus se lise correctement, voici ce que j'ai vérifié qui est **bon** :

- **Aucun nombre de règle de jeu en dur.** Le seul entier neuf est `groups.length > 8` dans `notation.ts`, une limite d'écriture de position, pas une règle — et deux tests la retiennent, dont un qui relit `Docs/commandes.md`.
- **`packages/engine` n'importe toujours rien** : `dependencies.test.ts` passe, `typecheck:engine` est à 0 erreur.
- **Les deux `index.ts` sont complets** : `escapesOf`, `isCornered`, `isInCheck` étaient déjà exposés, et `letsHeroThrough` vit sur le type `Unit`, lui aussi exposé. Le constat 10 de la review 3.3 ne se refait pas.
- **Les vingt constats de la review 3.3 sont réellement traités, et la 3.4 n'en défait aucun.** J'ai vérifié les quatre bloquants un par un dans le code commité : `walkedAlready` ligne 252, `inert` 253, `frozen` 254 *(une Escorte inerte ou gelée ne suit plus)* ; `following()` lit `after` et non plus le plateau d'avant *(deux Escortes nommées deux fois donnent un refus, plus une erreur qui traverse `play()`)* ; l'échange du Voleur **et** celui de l'Escorte passent tous deux `traded = true`, donc rien ne suit un échange — je l'ai joué, ça rend `cannotFollow`. Le test des mots retenus existe : j'ai réduit `MOVE_KINDS` à une seule valeur, **1 test tombe** *(`movement.test.ts`, « are these two, and no others »)*, là où la review 3.3 en comptait 0.
- **Aucune règle de langue enfreinte** : les identifiants et les commentaires neufs sont en anglais, `letsHeroThrough` et `/lets-hero-through` entrent au glossaire **dans le même lot**, et aucun synonyme n'est introduit.
- **Les deux sorties collées dans `Docs/commandes.md` sont les vraies.** Je les ai relancées : le dessin de `escapes` et le message d'erreur des huit `/` sortent **mot pour mot**. La review 2.9 avait trouvé l'inverse ; ce n'est plus le cas.
- **Les quatre doutes que le compte rendu demande d'examiner** — le Voleur croisé avec une Escorte, l'Escorte emmenée pendant un échange, « acculé » avec deux Escortes, le mot imprimé sur un héros — sont **tous corrects**. Je les ai joués ; il leur manque seulement des tests.
- **Les documents modifiés sont cohérents entre eux** : PRD §4.3 et §4.4, `cartes-communes.md`, `commandes.md`, le glossaire, et la renumérotation de `EPIC-03-cartes.md` *(3.4 s'intercale, les quatre suivantes décalent)*. Seul `Docs/architecture.md` manque à l'appel — constat 4.

## Ce qui est bien fait

- **La position du mat est la bonne preuve, et elle est construite exactement comme il faut** : la même ligne de position trois fois, dont deux ne diffèrent **que** par le mot `lets-hero-through`. C'est ce que la story demandait, et c'est ce qui rend la mutation M1 mortelle.
- **`escapesWith` est la bonne découpe.** Une seule fonction répond à *« où peut-il aller ? »*, et « acculé » lui pose la même question en supposant le coup. Il n'y a pas deux vérités, donc le moteur ne peut pas se contredire entre le mat et le pas autorisé — c'était la décision de la story, et elle est tenue à la lettre.
- **Les mesures annoncées sont exactes**, ventilation par fichier comprise. C'était faux aux 3.2 et 3.3 ; ça ne l'est plus.
- **Le compte rendu déclare ses écarts honnêtement** et pointe lui-même ses quatre zones d'ombre. Elles étaient toutes justes — le doute était bien placé, il manquait seulement les tests.

## Ce que je recommande

1. **Réparer le test de la boue** *(constat 1)*. Faire passer la main au camp **haut** : `play(tight, endTurn(UPPER))` rend `{ winner: upper, because: 'checkmate' }`, et l'assertion devient vraie pour la bonne raison. Vérifier ensuite qu'en retirant `activationsPerTurn: 1` elle **tombe**.
2. **Épingler les deux gardes de `stepAside`** *(constats 2 et 3)* : une position avec une Escorte **ennemie** voisine du héros, et une avec une Escorte amie **loin** de lui. Rejouer les deux mutations et prouver qu'elles sont tuées.
3. **Amender l'ADR-11** *(constat 4)* : la phrase *« et un seul : celui du Voleur »* doit dire qu'un mot imprimé sur une carte change lui aussi les cases de fuite, et qu'il le fait **sous condition d'échec**.
4. **Corriger `Docs/cartes-communes.md:112`** *(constat 8)* : le mat reste prononcé quand le héros ne peut pas payer la sortie de sa case, ou qu'il est gelé.
5. **Corriger les deux titres de tests** *(constats 6 et 7)*, et tirer vraiment le coup dans le second : l'Escorte meurt, ça vaut une assertion.
6. **Reprendre le commentaire public de `escapesOf`** *(constat 9)* pour qu'il nomme l'exception de l'Escorte.
7. **Refaire les deux chiffres de mutation** *(constat 5)* et **corriger la ligne du bump** *(constat 12)* : `0.16.0`, pas `0.15.0`.
8. Facultatif : une assertion sur le nom du refus `squareIsControlled` *(constat 11)*, et un mot dans `Docs/commandes.md` sur l'affichage *« aucune case de fuite, et pourtant pas acculé »* *(constat 10)*.
