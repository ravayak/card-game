# Review — STORY 1.4 : Le plateau et ses trois masques

*Relu le 2026-09-10.*

## Statut : ✅ **DONE** — les douze constats traités le 2026-09-10

Les trois majeurs sont corrigés à la racine : le coût nu est épinglé sur le littéral `1`, le remplacement d'un terrain est testé, et la divergence avec l'ADR-15 est tranchée — l'ADR est amendé et le plateau applique l'invariant (`withUnit` refuse une case dont le terrain barre l'unité, `withTerrain` refuse d'enterrer une unité). Les neuf mineurs sont traités, aucun n'est écarté. **Les quatre mutations survivantes sont rejouées et meurent toutes les quatre**, et huit mutations nouvelles éprouvent les invariants ajoutés.

| | Avant | Après |
|---|---|---|
| `npm test` | 161 | **181** *(board 42 → 56, board-views 22 → 28)* |
| `npm run coverage` | 100 % — 271/271 · 83/83 · 89/89 · 244/244 | **100 % — 287/287 · 99/99 · 91/91 · 258/258** |
| Mutations survivantes | 4 | **0** |

Le détail constat par constat est dans [HANDOVER-STORY-1.4.md](HANDOVER-STORY-1.4.md).

## Verdict : ⚠️ **CONFORME AVEC RÉSERVES**

Le cœur de la story tient et se prouve : les trois masques sont justes — vérifiés case par case contre un oracle écrit à la main, pas contre le code du moteur — le piège annoncé (un seul masque de déplacement) fait bien tomber sept tests, et sur 38 mutations que j'ai appliquées sur une copie isolée, 34 sont tuées. Les réserves portent sur trois choses qu'aucun test ne prouve : **la valeur du coût d'une case nue** (la mutation `1 → 2` survit), **le remplacement d'un terrain par un autre** que l'ADR-15 exige (la mutation « garde l'ancien » survit), et une **divergence documentaire avec l'ADR-15** sur ce que « occuper une case » veut dire.

## Les mesures

Toutes lancées par moi, dans le dépôt, à l'instant.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **7 fichiers, 161 tests, tous verts** (497 ms) |
| `npm run coverage` | **100 %** — instructions 271/271 · branches 83/83 · fonctions 89/89 · lignes 244/244. Seuils atteints |
| `npm run typecheck` | **0 erreur** (sortie 0) |
| `npm run typecheck:engine` | **0 erreur** (sortie 0) |
| `npm run show-board` *(sans argument)* | les numéros de case, sortie 0 |
| `… numbers` / `names` / `occupied` / `sight` | quatre grilles, sortie 0 |
| `… movement lower` / `movement upper` | **deux grilles différentes** (f4 n'est que dans `upper`), sortie 0 |
| `… set h4,h5,h6` / `neighbors d4` / `between h1 h5` / `ray h1 h5` | dessinent, sortie 0 |
| `… zzz` / `movement` / `movement red` / `set z9` / `sight extra` / `set` | message d'erreur exact, **sortie 1** |
| Couverture par fichier | `board.ts`, `board-views.ts`, `geometry.ts`, `square.ts`, `square-set.ts`, `text.ts`, les trois `index.ts` : **tous à 100 %** |
| Décompte par fichier | board.test 42 · board-views.test 22 · geometry 43 · square-set 25 · square 14 · text 13 · dependencies 2 = **161** |

**Les chiffres du compte rendu sont exacts, au détail près.** 42, 22, 161, 271/83/89/244 : je retrouve tout. Aucune mesure annoncée n'est introuvable, aucun écart tu n'a été découvert dans cette catégorie.

Vérifications supplémentaires que j'ai faites moi-même :

- **Le seuil de 100 % mord vraiment sur `scripts/`** : j'ai ajouté une fonction exportée jamais appelée dans `scripts/board-views.ts` (copie isolée) → `ERROR: Coverage for lines (99.59%)…`, trois seuils en échec. Le point resté ouvert depuis la review 1.1 est réellement fermé.
- **Le `@ts-expect-error` est porteur** : en retirant la ligne 210 de `board.test.ts`, `tsc` sort en erreur `TS2322: Type '{ blocksMovement: "enemies"; … }' is not assignable to type 'Terrain'`. La garde de compilation n'est pas décorative.
- **Le moteur n'importe rien** : `dependencies.test.ts` parcourt récursivement `src/`, donc il couvre `board.ts` ; il passe.
- **Oracle indépendant des masques** (`scratchpad/oracle.ts`) : j'ai recalculé les trois masques à partir de la table de vérité de la story, avec mes propres numéros de case (`file + 8 × rank`, écrits à la main), sur une position plus riche que la démo — deux herses de propriétaires opposés, une forêt **sous** une unité, un marais à 3 points. **64 cases × 8 contrôles : aucun écart.** `occupied 0,27,44,63` · `sight 0,27,28,34,44,63` · `move lower 0,27,28,44,49,63` · `move upper 0,27,28,29,44,63`.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 161/161 |
| `npm run coverage` reste à 100 % | ✅ | 271/271 · 83/83 · 89/89 · 244/244, `scripts/` compris |
| Les deux `typecheck` sont verts | ✅ | sortie 0 pour les deux |
| Une même position donne **trois** grilles distinctes | ✅ | `show-board occupied/movement/sight` lancés ; oracle indépendant |
| … et **deux** grilles distinctes selon le camp | ✅ | f4 (la herse) n'est que dans `movement upper` |
| Écrire un seul masque de déplacement fait tomber la suite | ✅ | mutation M01 (`for (const side of SIDES)` au lieu de `barredSides`) → **7 tests rouges** |
| `Docs/commandes.md` documente les nouvelles vues | ✅ | trois lignes de tableau, une section illustrée, les deux nouveaux messages d'erreur et le code de sortie 1 — j'ai vérifié chaque message et chaque code en vrai |
| `scripts/` entre dans la mesure | ✅ | `board-views.ts` mesuré à 100 %, seuil vérifié en le cassant |
| L'entrée `show-board.ts` « se réduit aux trois lignes » | ⚠️ | 28 lignes dont 9 de code, **5 instructions / 3 branches / 5 lignes** hors mesure (mesuré en levant l'exclusion). Rien de substantiel ne s'y cache, mais « trois lignes » est inexact et deux mutants y survivent — constat 4 |
| Les 15 tests listés par la story sont écrits | ⚠️ | 14 le sont franchement ; celui du **coût** est écrit mais ne prouve pas la valeur annoncée — constat 1 |

## La campagne de mutations

38 mutations, appliquées **une par une** sur une copie isolée (`node_modules` reconstruit avec `@card/engine` pointant vers la copie — isolation vérifiée : une mutation dans la copie casse la copie et laisse le dépôt intact, empreintes md5 comparées), chacune passée à `tsc` **puis** à `vitest`, puis restaurée.

**34 tuées** (30 par les tests, 4 par `tsc`). **4 survivantes :**

| Mutation | Verdict |
|---|---|
| `BARE_MOVE_COST` : 1 → 2 | *** SURVIVANTE *** → constat 1 |
| `withTerrain` garde l'ancien terrain au lieu de le remplacer | *** SURVIVANTE *** → constat 2 |
| `show-board` : l'échec sort en code 0 | *** SURVIVANTE *** → constat 4 |
| `show-board` : l'erreur n'est plus imprimée | *** SURVIVANTE *** → constat 4 |

Tuées, pour mémoire — elles répondent aux doutes du compte rendu : un seul masque pour les deux camps (7 tests), les quatre variantes de `barredSides` (5 à 6 tests chacune), `opposing` qui rend le même camp, `sightMask` qui ignore les unités puis `blocksSight`, `movementMasks` qui oublie les unités d'un camp, `unitMasks` qui range tout dans `LOWER` puis qui oublie `occupied` (11 tests), l'empilement de deux unités, `moveUnit` qui ne libère pas le départ / emporte le terrain / ne vérifie plus l'arrivée, `withEntry` et `withoutEntry` qui mutent la carte reçue, `units()` qui ne trie plus, `moveCost` qui ignore le terrain, `withoutUnit` qui ne court-circuite plus, quatre `assertSquare` retirés, `assertSquare` qui laisse passer 64, la herse de la démo qui change de propriétaire, la forêt de la démo qui cesse de bloquer la vue, `draw` qui ne compte plus les arguments, la vue `movement` qui accepte n'importe quel camp, la vue `sight` qui dessine le masque de déplacement, la légende qui disparaît. Et 4 tuées par `tsc` : `blocksSight`/`unitsOf`/`blocksMovement` qui rendent le mauvais masque (`noUnusedLocals`/`noUnusedParameters`), `mark()` qui cesse de distinguer la case interrogée, la vue par défaut changée.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `board.ts:52` · `board.test.ts:163-169` | **Aucun test ne prouve qu'une case nue coûte 1.** Tous comparent `moveCost()` à `BARE_MOVE_COST`, c'est-à-dire au symbole que le code lui-même utilise : `return … ?? BARE_MOVE_COST` contre `expect(…).toBe(BARE_MOVE_COST)`. La mutation `BARE_MOVE_COST = 2` laisse **161/161 verts et la couverture à 100 %** | C'est exactement le test creux que la story voulait éviter : il recalcule avec le même code. L'arbitrage n°3 (« une case nue coûte 1 point — ✅ retenu ») et la ligne « coût » du tableau des tests ne sont donc pas prouvés. Un `expect(board.moveCost(s('d4'))).toBe(1)` suffirait |
| 2 | 🟠 majeur | `board.ts:187-190` | **`withTerrain` sur une case qui porte déjà un terrain n'est testé par rien.** Aucun test ne pose deux terrains sur la même case. La mutation « si un terrain est déjà là, renvoyer `this` » survit | ADR-15 tranche explicitement ce point (« Une case, un terrain. Poser sur une case occupée par un terrain **le remplace** (ou est refusé) ») et le Sapeur du set commun érige une Barricade. Le comportement est correct aujourd'hui, mais rien ne le retient : il peut basculer sans bruit |
| 3 | 🟠 majeur | `board.ts:132` vs `Docs/architecture.md:275-283` | **`occupied()` contredit la colonne « Occupe la case » de l'ADR-15**, qui dit **oui** pour la Barricade et **non** pour la Tour de guet. Ici aucun terrain n'est dans `occupied()`, et `Terrain` n'a **aucune propriété** capable d'exprimer « ce terrain occupe physiquement sa case » : la distinction Barricade / Tour de guet de l'ADR n'est plus représentable. Vérifié : `withUnit` accepte de poser une unité **dans** une barricade (`unitAt(e4) = 'ghost'`). L'ADR n'a pas été amendé et ni la story ni le compte rendu ne signalent la divergence | Le choix de la story est le bon (c'est ce qui rend les trois masques réellement indépendants), mais deux documents actés se contredisent. Le jour où l'invocation sera écrite (2.x), celui qui lira l'ADR-15 croira que le plateau refuse la case d'une barricade — il ne la refuse pas. À trancher : amender l'ADR-15, ou ajouter la propriété manquante |
| 4 | 🟡 mineur | `vitest.config.ts:19-24` · `scripts/show-board.ts:20-28` | **L'exclusion de couverture est honnête mais pas gratuite.** Mesure faite en levant l'exclusion : elle cache **5 instructions, 3 branches, 5 lignes, 0 fonction** (lignes 21-27) — aucune logique ne s'y planque, tout ce qui dessine est bien dans `board-views.ts`, mesuré à 100 %. Mais deux mutants y survivent : `process.exit(1)` → `process.exit(0)`, et la suppression du `console.error(…)`. Or `Docs/commandes.md` **documente** le code de sortie 1 comme un comportement. Et la branche `: String(error)` est inatteignable en pratique (tout ce sur quoi `draw` s'arrête est une `Error`) : la seule branche inatteignable du lot est précisément dans le seul fichier non mesuré. Enfin « trois lignes » (config, doc, commentaire d'en-tête) est inexact : 9 lignes de code | La promesse « Nothing else may be added here » est tenue — un seul fichier de production exclu, tous les `index.ts` mesurés. Le prix est petit et connu : le code de sortie n'est prouvé par rien d'autre que ma main |
| 5 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:22` | La règle dit « le seuil est à 100 % sur `packages/` **et `scripts/`** » **sans mentionner l'exclusion** de `scripts/show-board.ts`. `Docs/commandes.md` la mentionne, lui | Qui lit la règle seule croit `show-board.ts` mesuré |
| 6 | 🟡 mineur | `.claude/rules/language.md:67` | Ligne de glossaire malformée : `\| forêt \| \`wood\` · marais \| \`marsh\` \|` — **3 cellules dans un tableau à 2 colonnes**. Rendue, la troisième saute : l'entrée `marais → marsh` devient invisible | Une entrée de glossaire ajoutée et aussitôt perdue |
| 7 | 🟡 mineur | `board.ts:232,233,257,258` · `board.test.ts:193,218` · `board-views.test.ts:14-15` | **Synonymes, contre la règle que cette story vient elle-même de durcir.** `feature` désigne un terrain dans deux boucles de `board.ts`, alors que `barredSides(terrain)` l'appelle `terrain` trois lignes plus loin. `describe('the grate')` et `describe('the wall')` donnent un troisième nom à la herse et à la barricade, que le même fichier nomme `PORTCULLIS` et `BARRICADE`. Et `cell` sert d'identifiant dans le lecteur de grille, alors que le glossaire interdit explicitement `cell` | « Un concept, un mot » s'use par ces trois-là, et le glossaire venait d'être enrichi de `barricade` / `portcullis` |
| 8 | 🟡 mineur | `board.test.ts:103-111` et `:55-62` | **Deux assertions qui prouvent moins qu'elles n'en ont l'air.** « has an answer for every way terrain can block » n'affirme que `Array.isArray(barredSides(terrain))`. « gives each list a matching type » affirme `toHaveLength(MOVEMENT_BLOCKS.length)` après un `.map()` — vrai par construction, quoi que fasse le code ; la vraie vérification est l'annotation `Terrain[]`, donc à la compilation | Aucune des deux n'est une béquille de couverture (les mutants de `barredSides` meurent tous ailleurs), mais elles se lisent comme des contrôles et n'en sont pas. Les renommer « compile » ou leur donner une vraie assertion |
| 9 | 🟡 mineur | `board.ts:160-185` | **Deux comportements de bord non spécifiés, non testés, non déclarés** (vérifiés à la main) : `moveUnit(d4, d4)` est un **no-op silencieux** ; et `withUnit` garde la case mais pas l'`id` — la même unité `'a'` peut se tenir en d4 **et** en e5, ce que j'ai reproduit, alors que la story dit que l'`id` sert « à la reconnaître d'un tour à l'autre » | Ni dans la liste des tests, ni dans « ce qui n'est pas dedans ». L'unicité de l'`id` sera supposée par l'Epic 2 |
| 10 | 🟡 mineur | `board.ts:247` | `barredSides` renvoie **`SIDES` lui-même**. Reproduit : un `push` depuis l'extérieur (cast ou appelant JavaScript) donne `SIDES = ['lower','upper','sideways']`, après quoi `movementMasks` indexerait un masque `undefined`. Le compte rendu pose la question (point 2) ; la réponse est oui, renvoyer une copie ou geler la constante | Risque faible tant que tout est en TypeScript ; nul si `SIDES` est `Object.freeze`é |
| 11 | 🟡 mineur | `board-views.ts:52-53` | **Sortie bilingue dans une même commande** : la légende est en français (« position posée à la main… unité du bas… herse ») quand tous les messages d'erreur du même fichier sont en anglais (`not a side: red (expected lower or upper)`) | `language.md` réserve le français aux documents et au texte joueur via i18n. À trancher une fois pour les scripts, pas vue par vue |
| 12 | 🟡 mineur | `board.test.ts:31-39` · `board-views.ts:53` vs `EPIC-01` § « Comment on teste » | L'epic écrit noir sur blanc : « **Aucun de ces tests ne nomme une carte** ». Les fixtures s'appellent `BARRICADE`, `PORTCULLIS`, `MARSH`, `WOOD`, et la légende imprime « barricade · herse · forêt » | Le risque que l'epic visait (des cartes en dur dans le moteur, ADR-05) **ne se réalise pas** : `board.ts` ne connaît que des propriétés, les noms ne sont que dans des commentaires. Mais la story validée et l'epic se contredisent ; l'un des deux doit être corrigé pour que l'instruction garde sa force |

### Sur les deux points où la relecture était explicitement demandée

**L'exclusion de couverture** — je l'ai éprouvée plutôt que crue : levée, elle révèle 5 instructions / 3 branches / 5 lignes, toutes dans les lignes 21-27, c'est-à-dire `process.argv`, `console.log`, `console.error`, `process.exit`. Aucune logique derrière. L'affirmation du fichier de configuration est donc **littéralement vraie sur le fond** (« everything it draws lives in board-views.ts, which IS measured »), inexacte sur la forme (« three lines »). Le prix réel est chiffré au constat 4.

**Les deux fichiers de règles modifiés** — aucun assouplissement. `language.md` : deux avertissements nouveaux, six entrées de glossaire ajoutées, et surtout une **section entièrement nouvelle et plus contraignante** (« Pas de chaîne de caractères en dur »). La seule suppression est `spawnZone`, remplacé par `homeZone` — arbitrage n°1 de la story, tranché par l'utilisateur, et la raison donnée est juste (le PRD §3 parle des rangées 1-2 et 7-8, soit un quart, pas une moitié). `project-structure-module-organization.md` : `scripts/` entre dans l'arborescence et une **règle nouvelle** interdit la logique dans une entrée de script. Les deux diffs **durcissent** les règles. C'est le bon cas de figure.

## Ce qui est bien fait

- **Le piège de la story est traité *et* prouvé.** Un seul masque pour les deux camps fait tomber 7 tests ; la herse est attaquée des deux côtés, au niveau de `barredSides`, de `movementMasks`, du plateau et de la vue.
- **Les quatre fonctions dérivées sont testées en face**, pas par ricochet, et aucune ne survit à une mutation de comportement.
- **La garde inatteignable a vraiment disparu** : le type interdit la herse sans propriétaire, et j'ai prouvé que `tsc` le refuse. C'est une correction à la racine, pas un contournement.
- **Le compte rendu ne brode pas.** Chaque chiffre annoncé est reproductible au chiffre près, et les points qu'il soumet au relecteur (l'aliasing de `SIDES`, le retrait de la garde, `units()` qui trie) sont réels et honnêtement posés. Les deux mutations qu'il avait vues survivre sont bien corrigées, chacune avec son test (`board.test.ts:297` et `:409-411`).
- **Le seuil de couverture mord désormais sur `scripts/`** — je l'ai cassé pour le vérifier. C'est la dette de la review 1.1 réglée.
- **`Docs/commandes.md` décrit le comportement réel**, messages d'erreur et codes de sortie compris : j'ai relancé les dix cas, tous conformes.

## Ce que je recommande

1. **Épingler la valeur du coût nu** — un `expect(Board.empty().moveCost(s('d4'))).toBe(1)`, et rejouer la mutation `BARE_MOVE_COST = 2` pour prouver qu'elle meurt (constat 1).
2. **Tester le remplacement d'un terrain** par un autre sur la même case, comme l'exige l'ADR-15, et rejouer la mutation « garde l'ancien » (constat 2).
3. **Trancher la divergence `occupied()` / ADR-15** : soit amender l'ADR-15 (la colonne « Occupe la case » et sa phrase « une entité est physiquement là »), soit ajouter au `Terrain` la propriété qui porte cette notion. Dans les deux cas, l'écrire — c'est une décision d'implémentation qui contredit un document acté (constat 3).
4. **Compléter la règle `build-test-dev-commands.md`** d'une demi-phrase sur l'unique exclusion (constat 5), et **réparer la ligne de glossaire** à 3 cellules (constat 6).
5. **Nettoyer les trois synonymes** — `feature` → `terrain`, `the grate`/`the wall` → `the portcullis`/`the barricade`, `cell` → `square` (constat 7). C'est la règle que cette story vient de durcir.
6. **Décider pour l'`id` des unités et pour `moveUnit(x, x)`** : soit une garde et son test, soit une ligne dans « ce qui n'est pas dedans » (constat 9). Même logique pour `SIDES` : le geler, ou écrire qu'on accepte le risque (constat 10).
7. **Donner une vraie assertion aux deux tests creux**, ou dire dans leur nom qu'ils vérifient la compilation (constat 8).
8. Les constats 11 et 12 sont des décisions de projet, pas des défauts de code : fixer une fois la langue de sortie des scripts, et accorder l'epic avec la story sur le fait de nommer des cartes dans un test.

*Aucun fichier du projet n'a été modifié pour écrire cette review ; rien n'a été stagé ni commité. Les mutations ont été appliquées dans une copie isolée (`/tmp/claude-1000/…/scratchpad/mut2`), puis restaurées ; `git status` est identique à son état d'origine.*
