# Compte rendu de développement — STORY 1.4 : Le plateau et ses trois masques

*Rédigé le 2026-09-09 par l'agent de développement.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — 2026-09-10

Review close, ses douze constats traités. État final : **181 tests**, couverture **100 %** (287/287 · 99/99 · 91/91 · 258/258), les deux vérifications de types vertes, **zéro mutation survivante**.

## En une phrase

Le plateau porte des unités et du terrain, et répond aux **trois questions** — qui est là, qui peut passer, les tirs passent-ils — avec **deux réponses distinctes pour la deuxième**, une par camp.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/board.ts` | `Board` immuable · `Unit` · `Terrain` · les constantes `LOWER`/`UPPER`/`BLOCKS_*` et leurs listes · les quatre fonctions dérivées `unitMasks`, `movementMasks`, `barredSides`, `sightMask` |
| `packages/engine/src/board/board.test.ts` | **42 tests** |
| `packages/engine/src/board/index.ts` | Réexporte le plateau, les types et les constantes |
| `scripts/board-views.ts` | **Nouveau** : ce que `show-board` dessine — des fonctions qui renvoient du texte, rien qui imprime |
| `scripts/board-views.test.ts` | **Nouveau — 22 tests.** `scripts/` cesse d'être hors mesure |
| `scripts/show-board.ts` | **Réduit à son entrée** : lire `process.argv`, imprimer, poser le code de sortie |
| `vitest.config.ts` | La couverture s'étend à `scripts/`, avec une seule exclusion nommée |
| `Docs/commandes.md` | Les trois vues nouvelles, ce qui est mesuré, les deux messages d'erreur nouveaux |
| `.claude/rules/language.md` | La règle « pas de chaîne en dur », avec son exemple · six entrées de glossaire |
| `.claude/rules/project-structure-module-organization.md` | La règle « dans `scripts/`, l'entrée ne contient rien » |
| `.claude/rules/build-test-dev-commands.md` | Le seuil de 100 % couvre `packages/` **et** `scripts/` · neuf vues |

## Les mesures que j'annonce

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 7 fichiers, **161 tests**, tous passants |
| `npm run coverage` | **100 %** — instructions 271/271 · branches 83/83 · fonctions 89/89 · lignes 244/244, **`scripts/` compris** |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| `npm run show-board occupied` / `movement lower` / `movement upper` / `sight` | quatre grilles, dont **trois différentes** |
| Décompte des tests | mesuré avec `grep -c "^\s*it("` : 42 · 43 · 25 · 14 · 13 · 2 · 22 = **161** |

## Les quatre remarques de l'utilisateur, et ce que j'en ai fait

| Remarque | Ce que j'ai changé |
|---|---|
| **« white/black, c'est du vocabulaire d'échecs — on n'y joue pas »** | Les deux camps s'appellent **`LOWER`** et **`UPPER`**, d'après le bout du plateau où ils déploient : rangées 1-2 et 7-8, les « camp bas » et « camp haut » de la PRD §3. C'est la seule chose qui ne change jamais chez un camp — la classe, elle, se choisit partie par partie, donc elle ne peut pas le nommer. Renommé partout : moteur, tests, vues, glossaire, `commandes.md`, story. Aucune occurrence de `white` ou `black` ne subsiste |
| **« Je n'admets pas les chaînes de caractères comme ça en dur »** | `LOWER`, `UPPER`, `BLOCKS_NOBODY`, `BLOCKS_EVERYBODY`, `BLOCKS_ENEMIES`, et deux listes `SIDES` / `MOVEMENT_BLOCKS` dont **les types sont dérivés** (`type Side = (typeof SIDES)[number]`). Plus aucune chaîne du domaine en clair, ni dans `board.ts`, ni dans les tests, ni dans `board-views.ts`. La règle est écrite dans `language.md` avec son exemple |
| **« devrait être une fonction nommée … et la fonction serait testable »** | Le constructeur ne contient plus de boucle : il appelle `unitMasks`, `movementMasks` et `sightMask`. Le `if / else if` sur `blocksMovement` devient `barredSides(terrain)`, **un `switch` exhaustif** sur `MOVEMENT_BLOCKS`. Les quatre sont exportées de `board.ts` (pas du barillet : elles restent internes au dossier) et **testées en face**, chacune, pas par ricochet |
| **« feature.owner !== undefined est inatteignable … c'est pourtant toi qui a écrit ce code »** | Oui, c'est moi. Corrigé à la racine : `Terrain` devient une **union discriminée** — la forme qui arrête les ennemis **porte** son propriétaire. La garde disparaît parce que le cas est devenu **impossible à écrire**, pas parce que j'ai cessé de le vérifier. Plus de branche inatteignable, plus de couverture qui affiche 100 % sur du code que rien ne peut atteindre |
| **« show-board est toujours hors couverture, euh pourquoi ??? »** | Parce que `vitest.config.ts` ne mesurait que `packages/`. Corrigé : le script est coupé en deux — `board-views.ts` (ce qui calcule, **mesuré**, 22 tests) et `show-board.ts` (`process.argv`, `console.log`, `process.exit` — sept lignes). La couverture inclut `scripts/`, avec **une seule exclusion, nommée et justifiée** dans le fichier de configuration comme dans la doc |

**Et j'ai fait le tour des autres fichiers**, comme demandé. `geometry.ts` avait déjà la bonne forme (`DIRECTIONS` puis `type Direction = (typeof DIRECTIONS)[number]`) — c'est d'ailleurs elle que j'ai reprise. `square.ts` n'a pas de chaîne du domaine (`FILE_LETTERS` est nommée, la regex aussi). `square-set.ts` n'en a aucune. `text.ts` garde `'×'` et `'.'` comme **valeurs par défaut de ses paramètres** : ce sont des caractères d'affichage que l'appelant peut remplacer, pas des valeurs du domaine — je ne les ai pas touchées, et c'est un choix discutable.

## Ce que j'ai vérifié moi-même, et comment

**Les trois masques donnent bien trois grilles différentes.** La position de démonstration porte un objet de chaque sorte — `d4` unité du camp bas, `e6` unité du camp haut, `e4` barricade, `f4` herse du camp bas, `c5` forêt :

| Vue | Ce qu'elle contient |
|---|---|
| `occupied` | d4, e6 — **le terrain n'y est pas** |
| `movement lower` | d4, e6, e4 |
| `movement upper` | d4, e6, e4, **f4** ← la herse |
| `sight` | d4, e6, e4, **c5** ← la forêt, **pas f4** |

Un test relit ces grilles **dans le texte rendu** et vérifie que les trois diffèrent.

**La garde de type n'est pas décorative.** J'ai retiré le `@ts-expect-error` du test : `tsc` sort en erreur 2 avec `Type '{ blocksMovement: "enemies"; … }' is not assignable to type 'Terrain'`. Le test échoue donc bien le jour où le type cesse d'interdire une Herse sans propriétaire.

**Trente-deux mutations appliquées puis restaurées.**

Premier passage, 26 mutations : **26 tuées**. Mais **sept l'étaient par `tsc`**, pas par les tests — le plus souvent parce que la mutation laissait un paramètre ou un import inutilisé (`noUnusedLocals`). Ça prouve que le compilateur aide, pas que les tests tiennent. **J'ai donc rejoué ces sept-là sous une forme qui compile.**

| Mutation | Verdict |
|---|---|
| **`movementMasks` écrit UN SEUL masque pour les deux camps** *(le piège de la story)* | ✅ tuée **par les tests** |
| `barredSides` : la herse arrête tout le monde · arrête son propriétaire · la barricade n'arrête personne · le terrain libre arrête tout le monde | ✅ 4 tuées |
| `opposing` rend le même camp | ✅ tuée |
| `sightMask` ignore les unités · ignore `blocksSight` | ✅ 2 tuées |
| `movementMasks` ignore les unités | ✅ tuée |
| `unitMasks` range tout dans le camp bas · oublie `occupied` | ✅ 2 tuées |
| empiler deux unités est accepté | ✅ tuée |
| `moveUnit` ne libère pas la case de départ · déplace aussi le terrain · ne vérifie pas la case d'arrivée | ✅ 3 tuées |
| toute case coûte 1 point | ✅ tuée |
| `withEntry` / `withoutEntry` modifient la carte reçue *(fin de l'immuabilité)* | ✅ 2 tuées |
| `units()` ne trie pas | ✅ tuée |
| `terrainAt` · `moveCost` · `withoutTerrain` acceptent une case hors plateau | ✅ 3 tuées |
| `SIDES` perd un camp | ✅ tuée **par `tsc`** — c'est le bon niveau pour celle-là |
| la vue `movement` accepte n'importe quel camp · ne vérifie plus le nombre d'arguments | ✅ 2 tuées |
| la case interrogée n'est plus distinguée de la réponse | ✅ tuée |
| la herse de la position de démonstration change de propriétaire | ✅ tuée |

**Une mutation que je n'ai pas su écrire.** « La position de démonstration perd sa herse » : toutes mes formulations laissaient une constante importée inutilisée, donc `tsc` la refusait avant les tests. Je l'ai remplacée par « la herse change de propriétaire », qui compile et **est tuée par les tests**. Ce n'est pas tout à fait la même mutation, et je le signale.

**Deux mutations avaient survécu au tout premier passage** (avant la réécriture) et sont corrigées depuis : `moveUnit` pouvait emporter le terrain sous l'unité — mon test déplaçait une unité vers un marais, jamais depuis un marais — et `assertSquare(to)` pouvait disparaître parce que `withUnit` refait le contrôle plus loin ; ce qui change alors, c'est **l'ordre** des messages. Un test épingle chacun des deux.

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **`Side`, `SIDES`, `opposing` et les constantes de terrain vivent dans `board.ts`** | La story ne disait pas où les mettre. `board.ts` est le premier fichier qui en a besoin ; Epic 2 les trouvera dans le barillet |
| **`show-board occupied <position>` n'existe pas sous cette forme** | La story écrivait un argument. Il n'y en a pas : `occupied` et `sight` ne prennent rien, `movement` prend le camp. La position est posée en dur, ce que la story annonçait par ailleurs |
| **Les vues affichent une légende au-dessus de la grille** | Sans elle, quatre grilles de `×` ne veulent rien dire |
| **`withTerrain` ne s'arrête plus sur une erreur pour une herse sans propriétaire** | Le type l'interdit. J'ai donc **supprimé** cette erreur et le test qui l'attendait, remplacé par une vérification à la compilation. C'est un retrait de comportement : un appelant en JavaScript pur pourrait désormais construire ce terrain sans rien casser tout de suite |
| **`scripts/` entre dans la mesure**, ce que la story ne demandait pas | Demande explicite de l'utilisateur en cours de route |
| **La story a été modifiée après validation** | Quatre arbitrages ajoutés à la fin du document, datés, plus la section `Terrain` réécrite. La story validée ne décrivait pas ces choix ; les taire aurait rendu le document faux |

## Ce sur quoi je demande au relecteur d'insister

1. **Le retrait de la garde d'exécution dans `withTerrain`.** C'est le point que je trouve le plus contestable de tout ce lot. À l'Epic 3, les terrains viendront de **JSON**, où aucun type ne protège plus rien. Est-ce que je viens de déplacer un contrôle vers une frontière qui n'existe pas encore, et que personne n'aura écrite le jour venu ?
2. **`barredSides` renvoie `SIDES` lui-même** quand le terrain arrête tout le monde — le même tableau que la constante exportée, pas une copie. Il est `as const`, donc TypeScript le protège ; à l'exécution, rien n'empêche un appelant de le muter. Faut-il en renvoyer une copie ?
3. **Les masques sont recalculés entièrement à chaque opération.** Poser une unité reconstruit les quatre masques. C'est correct et immuable, mais une recherche de mat explorera des milliers de positions (story 1.8). Je n'ai **rien mesuré**. Est-ce que ça tiendra ?
4. **`units()` trie à chaque appel** et renvoie un tableau neuf, alors que les quatre masques sont mémorisés. C'est incohérent.
5. **`moveUnit` n'interdit rien d'autre que l'arrivée occupée.** Il laisse une unité traverser une barricade, ou une unité du bas entrer dans une herse du haut. C'est volontaire — les règles de déplacement sont 1.6 et 2.3 — mais le nom promet plus qu'il ne tient. Faut-il l'appeler `placeUnitAt` ?
6. **Le terrain est comparé par identité dans mes tests** (`toBe(BARRICADE)`). Ça prouve que le plateau ne recopie pas ses terrains — mais le jour où il les recopierait, la moitié de mes tests tomberait sans qu'aucun bug n'existe.
7. **`text.ts` garde `'×'` et `'.'` en clair** comme valeurs par défaut de paramètres. J'ai jugé que ce sont des caractères d'affichage et non des valeurs du domaine, donc hors de la règle qu'on vient d'écrire. C'est une décision que j'ai prise seul.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- La story reste 🔨 **EN COURS** : aucune review n'a encore été faite.
- Hors périmètre comme prévu : la notation (1.5), les formes de portée (1.6), le contrôle (1.7), l'échec et le mat (1.8). Les effets du terrain sur les caractéristiques de son occupant (ADR-15) ne sont **pas** implémentés : `Terrain` porte de quoi bloquer et de quoi coûter, rien d'autre.

## Une correction faite en cours de route, hors story

L'utilisateur a signalé que le **plafond de 10 unités par camp n'avait jamais été décidé**. Le chiffre se contredisait d'ailleurs lui-même : le PRD §5.1 raisonnait avec **8**, le §6 et le set commun affichaient **10**. Corrigé dans `Docs/PRD.md` (§5.1, §6, §12), `Docs/set-commun.md` et `.claude/rules/language.md` : ce qui reste **ACTÉ**, c'est qu'un plafond existe et qu'il est indépendant de la mana ; sa valeur est **OUVERTE**, et le PRD interdit désormais d'en afficher une tant qu'elle n'est pas tranchée.

**Au passage, `Docs/commandes.md` affirmait une chose fausse** : que les `index.ts` étaient exclus de la couverture. Ils ne l'ont jamais été — le fichier de configuration dit le contraire, et pour une bonne raison. Corrigé.


## Corrections après la review — 2026-09-10

Les douze constats de [REVIEW-STORY-1.4.md](REVIEW-STORY-1.4.md) sont traités. Aucun n'est écarté.

| # | Constat | Correction |
|---|---|---|
| 1 🟠 | Aucun test ne prouvait qu'une case nue coûte **1** : tous comparaient `moveCost()` à `BARE_MOVE_COST`, le symbole que le code lui-même renvoie. La mutation `1 → 2` survivait | Le test épingle le **littéral** : `expect(BARE_MOVE_COST).toBe(1)` et `expect(board.moveCost(d4)).toBe(1)`, avec un commentaire qui dit pourquoi. **Mutation rejouée : tuée** |
| 2 🟠 | `withTerrain` sur une case portant déjà un terrain n'était testé par rien ; la mutation « garde l'ancien » survivait | Deux tests : la barricade du Sapeur remplace le marais *(le coût retombe de 2 à 1)*, et une herse remplacée par celle d'en face **fait basculer les deux masques**. L'ADR-15 est corrigé : « remplace », et non plus « remplace (ou est refusé) ». **Mutation rejouée : tuée** |
| 3 🟠 | `occupied()` contredisait la colonne « Occupe la case » de l'ADR-15, et `withUnit` acceptait de poser une unité **dans** une barricade | **Tranché, et l'ADR-15 est amendé.** Sa colonne confondait deux questions : « une unité est-elle là » — c'est `occupied`, et ça ne concerne que les unités — et « peut-on s'y tenir », qui **se lit déjà sur `blocksMovement`** : sur les quatre lignes du tableau, « occupe » valait exactement « arrête quelqu'un ». Pas de propriété nouvelle donc, mais l'invariant appliqué : **`withUnit` refuse une case dont le terrain barre le camp de l'unité**, **`withTerrain` refuse d'enterrer une unité**. Une unité se tient sur **sa** herse, jamais dans celle d'en face ni dans une barricade. 7 tests, 3 mutations, toutes tuées |
| 4 🟡 | L'entrée exclue de la mesure cachait 5 instructions et 3 branches, et deux mutants y survivaient — dont `process.exit(1)` → `exit(0)`, alors que `commandes.md` documente le code 1 | Le formatage du message sort de l'entrée : `reportOf(error)` vit dans `board-views.ts`, **mesuré**, ses deux branches testées. L'entrée n'a plus **aucune branche**. Et quatre tests **lancent la commande pour de vrai** (`spawnSync`) : sortie standard + code 0, erreur standard + code 1. **Les deux mutations rejouées : tuées.** Le commentaire de `vitest.config.ts` disait « three lines » — corrigé en neuf lignes, sans branche, avec la vraie raison : v8 ne mesure pas un sous-processus |
| 5 🟡 | La règle `build-test-dev-commands.md` annonçait 100 % sur `scripts/` **sans mentionner l'exclusion** | La demi-phrase est là, avec la raison et l'interdiction d'allonger la liste |
| 6 🟡 | Ligne de glossaire à **3 cellules** dans un tableau à 2 : l'entrée `marais → marsh` était invisible | Deux lignes séparées, `forêt → wood` et `marais → marsh` |
| 7 🟡 | Trois synonymes, contre la règle que cette story venait de durcir : `feature` pour un terrain, `describe('the grate')` / `('the wall')`, et `cell` comme identifiant | `feature` → `ground` *(`terrain` étant déjà le nom du paramètre de la boucle)*, `the grate` → `the portcullis`, `the wall` → `the barricade`, `cell` → `square`. Vérifié : plus aucune occurrence |
| 8 🟡 | Deux assertions creuses : `Array.isArray(barredSides(…))` et un `toHaveLength` vrai par construction après un `.map()` | La première vérifie maintenant **le nombre exact de camps barrés pour chacune des trois valeurs** et qu'aucun camp inventé n'en sort. La seconde est remplacée par deux vraies : les chaînes littérales `'lower'`/`'upper'`/`'nobody'`/`'everybody'`/`'enemies'`, et le gel des deux listes |
| 9 🟡 | `moveUnit(x, x)` était un no-op silencieux ; deux unités pouvaient partager un **id**, alors que la story dit que l'id sert « à la reconnaître d'un tour à l'autre » | `moveUnit(x, x)` renvoie **le même plateau**, c'est écrit et testé. `withUnit` **refuse un id déjà présent**, et `unitOf(id)` retrouve une unité où qu'elle soit. Quatre tests, trois mutations, toutes tuées |
| 10 🟡 | `barredSides` renvoie `SIDES` lui-même ; un `push` extérieur donnerait un camp sans masque | `SIDES` et `MOVEMENT_BLOCKS` sont **gelés**. Un test vérifie le gel et que le `push` lève. **Deux mutations « plus de gel » : tuées** |
| 11 🟡 | Sortie bilingue : légende en français, messages d'erreur en anglais, dans la même commande | **Tranché une fois pour toutes** dans `language.md` : ce qu'un script de développement affiche est **en anglais**, c'est un outil, pas un écran de jeu. La légende est traduite, `commandes.md` le dit |
| 12 🟡 | L'epic écrit « Aucun de ces tests ne nomme une carte » ; les fixtures s'appellent `BARRICADE`, `PORTCULLIS`, `MARSH`, `WOOD` | **L'epic est précisé**, parce que c'était lui qui affirmait plus que nécessaire : ce que la règle interdit, c'est qu'un nom de carte entre **dans le moteur**. Une constante locale à un fichier de test peut porter un nom lisible. Le contrôle devient mécanique et vérifiable : `packages/engine/src/` ne contient aucun nom de carte hors commentaire — je l'ai lancé, il passe |

### Les mutations rejouées

**Les quatre survivantes de la review sont mortes**, et huit mutations nouvelles éprouvent les invariants ajoutés :

| Mutation | Verdict |
|---|---|
| une case nue coûte 2 points | ✅ tuée |
| `withTerrain` garde l'ancien terrain | ✅ tuée |
| l'échec sort en code 0 | ✅ tuée |
| l'erreur n'est plus imprimée | ✅ tuée |
| une unité peut se poser dans une barricade | ✅ tuée |
| la herse barre aussi son propriétaire à la pose | ✅ tuée |
| on peut enterrer une unité sous une barricade | ✅ tuée |
| deux unités peuvent partager un id | ✅ tuée |
| `unitOf` rend toujours la première unité | ✅ tuée |
| `moveUnit(x, x)` reconstruit un plateau | ✅ tuée |
| `SIDES` n'est plus gelé · `MOVEMENT_BLOCKS` n'est plus gelé | ✅ 2 tuées |

### Mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **181 tests** — board 56 · board-views 28 · geometry 43 · square-set 25 · square 14 · text 13 · dependencies 2 |
| `npm run coverage` | **100 %** — 287/287 · 99/99 · 91/91 · 258/258 |
| `npm run typecheck` · `typecheck:engine` | aucune erreur |
| Mutations survivantes | **0** |

### Ce que cette review m'apprend

**J'ai signalé au relecteur ce que j'aurais dû corriger.** Trois de mes sept « points à creuser » étaient des défauts que je pouvais traiter seul : l'aliasing de `SIDES` *(constat 10, il suffisait de geler)*, `moveUnit(x, x)` et l'unicité de l'id *(constat 9)*. Poser une question est utile quand la réponse appartient à quelqu'un d'autre ; ici elle m'appartenait.

**Et j'ai comparé le code à lui-même.** Le constat 1 est le pire du lot : `expect(moveCost(d4)).toBe(BARE_MOVE_COST)` contre `return … ?? BARE_MOVE_COST`. Le test passe quelle que soit la valeur, la couverture reste à 100 %, et l'arbitrage « une case nue coûte 1 » n'était prouvé nulle part. **Une valeur décidée s'épingle sur son littéral**, jamais sur la constante que le code renvoie.

**Ce sur quoi le relecteur avait raison de creuser.** Ses deux vérifications les plus utiles ne relisaient pas mon code : l'oracle indépendant des masques *(64 cases × 8 contrôles, ses propres numéros de case)* et le fait de **casser** le seuil de couverture pour prouver qu'il mord. Vérifier qu'un garde-fou échoue vaut mieux que le voir passer.
