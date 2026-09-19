# Review — STORY 2.3 : Déplacement et attaque

*Relu le 2026-09-19, sur l'arbre de travail non commité (dernier commit : `07b145e`, fin de la 2.1 ; la 2.2 et la 2.3 sont mêlées dans l'arbre).*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-19

Les 8 défauts sont traités, un par un, dans `HANDOVER-STORY-2.3.md`. Les neuf modifications passées inaperçues rougissent maintenant 1 à 2 tests chacune ; la liste `moved` s'appelle `movedThisTurn` ; l'exemple de la story se rejoue par la commande ; la portée passe avant la règle pour `attack`, écrit et testé. Mesures : 605 tests → **609**, couverture 100 % avant et après (878/497/158/794), les deux `typecheck` verts.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Tout ce que la story promet est là et mesuré : les 605 tests passent, la couverture est à 100 %, les neuf critères de fin qui disent « fait tomber la suite » la font tomber, chaque valeur nouvelle est écrite en clair dans les tests, et le calcul indépendant sur 400 positions tirées au hasard ne trouve aucun écart. Mais huit façons de casser `activation.ts` ou `play.ts` passent inaperçues — dont une où `play` **lèverait une exception** au lieu de refuser un déplacement sur une case voisine occupée — et la story affirme que chaque étape de l'ordre des refus a son test, ce qui n'est vrai que pour trois paires de `move`.

## Les mesures

Prises le 2026-09-19, après la dernière modification du développeur.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **605 tests, 0 échec, 19 fichiers** — 563 à la clôture de la 2.2, soit +42 : `activation.test.ts` 32 *(nouveau)*, `notation.test.ts` 71 → 75, `board-views.test.ts` 77 → 79, `documented-errors.test.ts` 42 → 46. Compté avec `npx vitest run --reporter=json` |
| `npm run coverage` | **100 %** — 878/878 instructions, 497/497 branches, 158/158 fonctions, 794/794 lignes. `coverage/coverage-summary.json` liste `match/activation.ts` : 46/46 lignes, 48/48 branches, 4/4 fonctions. La liste des exclusions n'a pas bougé : `**/*.test.ts` et `scripts/show-board.ts`, rien d'autre |
| `npm run typecheck` | 0 erreur, code de sortie 0 |
| `npm run typecheck:engine` | 0 erreur, code de sortie 0 |
| `npm run show-board play lower consecrate:white,move:c2:c3,attack:c3:c4 "…"` | Les 23 lignes de `Docs/commandes.md`, à l'identique, code 0 |
| `npm run show-board play lower endTurn "…"` | Les 14 lignes documentées, à l'identique, code 0 |
| Les 10 lignes du tableau des erreurs qui touchent l'armure, le héros ou `play` — dont les 3 nouvelles et la modifiée de cette story | Chaque message mot pour mot, code 1 |
| Tableau des erreurs | 34 lignes comptées dans `Docs/commandes.md`, 34 attendues par `documented-errors.test.ts` |
| `grep Math.random`, `Date.`, `process.`, `require(`, `from 'node` dans `packages/engine/src` (hors tests) | rien |
| `grep` des mots interdits de `parler-clair.md` et du « fuite » nu dans la story, le compte rendu, et les lignes ajoutées à `Docs/commandes.md`, `Docs/PRD.md`, `Docs/classes.md`, `language.md` | rien |

Les chiffres du compte rendu sont tous exacts. Les quinze modifications qu'il dit avoir rejouées donnent chez moi les mêmes ordres de grandeur *(détail plus bas)*.

## Les critères de fin de la story

Pour chaque critère qui dit « fait tomber la suite », j'ai appliqué la modification sur une copie du dépôt et compté les tests rouges.

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe, couverture 100 %, les deux `typecheck` verts | ✅ | Tableau ci-dessus |
| Échanger `escapesOf` et `reachableFrom` dans `move` fait tomber la suite | ✅ | 5 rouges |
| Décrémenter avant de vérifier fait tomber la suite | ✅ | Un refus qui coûte une activation → 3 rouges |
| Oublier `notEnoughActivations` fait tomber la suite — à zéro, et pour une case chère | ✅ | À zéro, dans `move` → 1 rouge · dans `attack` → 1 rouge · case chère, un de trop accepté (`> activations + 1`) → 2 rouges |
| Oublier `alreadyMoved`, ou le vider trop tard, fait tomber la suite | ✅ | Jamais refusé → 2 rouges · jamais écrit → 2 rouges · jamais vidé au début du tour → 2 rouges |
| Laisser un piquier faire marais + case nue sur deux activations fait tomber la suite | ✅ | Portée étalée sur toutes les activations restantes → 3 rouges · une case chère coûte toujours 1 → 4 rouges |
| Laisser un minion tuer le héros fait tomber la suite | ✅ | 1 rouge · la règle inversée (le héros ne peut plus, le minion peut) → 4 rouges |
| Oublier de finir la partie quand le héros meurt fait tomber la suite | ✅ | `over` jamais posé → 2 rouges · `over` posé mais `matchOver` absent → 1 rouge · le vainqueur est la victime → 2 rouges |
| Déplacer l'attaquant sur la case de sa victime fait tomber la suite | ✅ | 3 rouges, dans 2 fichiers |
| Tuer une unité armurée du premier coup fait tomber la suite | ✅ | Armure ignorée → 3 rouges · deux points retirés → 2 · zéro encore écrit → 1 · `left` d'avant le coup → 2 |
| `Docs/commandes.md` documente la liste d'actions de `play`, et les nouvelles erreurs sont dans le tableau | ✅ | Les deux exemples et les quatre lignes rejoués à l'identique, codes de sortie compris |

Les deux pièges signalés par la story sont traités **et** tenus par un test : le test *« never ends on a square the enemy controls »* et *« may end on a controlled square — a wall for a hero, not for a minion »* distinguent les deux questions, et la cible derrière un bloqueur (`a1:archer/ray:4:n a2:shield a3:orc` → `a3` refusé, `a2` tué) est dans *« reaches exactly what the unit controls »*.

## Ce que j'ai trouvé

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `activation.ts:82` · `activation.test.ts:68-76` | Retirer `.minus(board.blocksMovement(unit.side))` du calcul des cases voisines ne fait tomber **aucun** test. Exécuté sur la copie modifiée : un minion qui marche sur une case voisine **occupée** fait lever `play` — `square c3 already holds unit orc: two units never share a square` — et sur une case voisine **murée** (`blocks-all`, `blocks-lower`) : `square c3 carries terrain that bars lower`. La porte du moteur plante au lieu de répondre `refused`. Sur le code d'origine les quatre cas répondent bien `outOfReach`, comme la story le promet *(ligne 52 : « case occupée » ; ligne 64 : « cases occupées, sol qui barre son camp »)*. Mais le seul test qui parle d'occupation fait passer le piquier **à travers** trois cases prises (`c2 → c4`), jamais **sur** une case voisine prise, et aucun test ne pose de terrain qui barre devant un minion | La règle « un refus ne change rien » (ADR-02) n'est tenue par aucun test sur le chemin de la case chère, qui contourne `reachableFrom` |
| 2 | 🟠 majeur | `activation.ts:131-158` · `activation.test.ts:216-320` | Après une attaque, **l'état** n'est jamais relu : aucun test de `activation.test.ts` ne lit `match.sides.lower.activations` après un `attack`. Ne pas décrémenter dans l'état sur le chemin qui tue → **1 rouge, dans `scripts/board-views.test.ts` seulement** *(le `activations 0` de l'exemple documenté)*. Ne pas décrémenter quand l'armure encaisse → **0 rouge**. L'événement dit `activationsSpent { count: 1, left: 2 }`, l'état dirait 3 ; les deux tests d'armure enchaînent deux attaques avec 3 activations, donc ni l'un ni l'autre ne le voit. La story écrit pourtant *« `activations` diminue de ce que le coup a coûté »* (ligne 58) | L'état et ses événements peuvent se contredire sans qu'un test du moteur le voie ; le seul garde-fou est un affichage de script |
| 3 | 🟠 majeur | `activation.ts:145-158` · `activation.test.ts:196-203` | Inscrire l'unité dans `moved` **aussi quand elle attaque** ne fait tomber aucun test. La story tranche *« seul le second déplacement est interdit »* (ligne 16) et *« Bouger puis attaquer reste permis »* (ligne 83) : attaquer **puis** marcher est donc permis. Le test *« lets it strike after walking, and strike twice »* joue `move → attack` et `attack → attack`, jamais `attack → move` | Une règle du jeu écrite dans la story et le PRD §8.2, sans test |
| 4 | 🟠 majeur | `STORY-2.3:80` · `play.ts:104-105` · `activation.ts:69-100` · `:117-124` | La story dit : *« L'ordre des refus est une règle … camp → phase → au moins une activation → l'unité est à moi → elle n'a pas déjà bougé → la case → assez d'activations pour son prix. **Chaque étape a son test** »*. Le test de l'ordre (`activation.test.ts:363-374`) tient trois paires de `move`. Passent inaperçues : **phase avant camp** pour `move` et `attack` → 0 rouge *(la même paire, défaut 6 de la 2.2, a été tranchée et testée pour `endTurn` seulement)* ; **le prix avant la case** dans `move` → 0 rouge ; et **toute la chaîne de `attack`** — `notYourUnit` avant `notEnoughActivations` → 0, `nothingToAttack` avant `notEnoughActivations` → 0, `heroIsNotATarget` avant `outOfReach` → 0. Ce dernier n'est même pas décidé : un minion qui vise le héros **hors de portée** répond `outOfReach` aujourd'hui, `heroIsNotATarget` avec l'ordre inversé, et ni la story ni un test ne dit lequel. Le compte rendu le reconnaît (ligne 97) | Une promesse plus forte que la preuve ; six raisons dont l'ordre dépend de `if` que rien ne tient |
| 5 | 🟡 mineur | `STORY-2.3:27-35` | L'exemple de la story ne marche pas tel qu'écrit. Sa position n'a pas de héros du haut — `newMatch` refuse : `upper has no hero on this board` — et son roi n'a pas de `/move-1`, alors que la story décide *« Un héros sans vitesse écrite ne bouge pas »* (ligne 85). Rejoué avec un héros du haut ajouté : l'étape 4 (`move e1 → e2`) répond `outOfReach`, et l'étape 5 répond `outOfReach` au lieu du `notEnoughActivations` annoncé. `parler-clair.md`, interdit n° 3 : *jamais un exemple qui ne marche pas* | Celui qui rejoue l'exemple pour comprendre la story obtient trois refus sur cinq actions, dont deux qu'elle n'annonce pas |
| 6 | 🟡 mineur | `STORY-2.3:90` · `:102` · `:111` | L'événement s'écrit `activationSpent` (singulier) à trois endroits et `activationsSpent` (pluriel) à trois autres (lignes 31, 54, 105). Le code dit `activationsSpent`. Un concept, un mot | Une chaîne à copier depuis la story ne se trouve pas dans le code |
| 7 | 🟡 mineur | `event.ts:78` · `match.ts:243` · `STORY-2.3:58` | `moved` nomme deux choses : l'événement *« une unité a marché »* et la liste des identifiants qui ont marché ce tour, sur `SideState`. La story les emploie tous deux dans la même phrase (*« Événements : `moved` … l'identifiant de l'unité rejoint `moved`, la liste »*), et le glossaire les inscrit tous deux. `sides.lower.moved` et `event.type === 'moved'` ne désignent pas la même chose | Un lecteur doit deviner à chaque emploi s'il s'agit de l'événement ou de la liste |
| 8 | 🟡 mineur | `Docs/commandes.md`, ligne de `move:<de>:<à>` | *« pour une activation — deux si la case coûte plus que sa vitesse »*. La règle est ⌈prix ÷ vitesse⌉ (`activation.ts:64`) : une case `cost-3`, que la notation accepte, coûte trois activations à une vitesse 1. La sous-section « Une case trop chère » du PRD §8.2 le dit juste | Un nombre écrit en dur dans la documentation là où la règle est un calcul |

### Ce que j'ai cassé sur une copie, et ce qui l'a vu

Chaque ligne : une modification du moteur dans une copie du dépôt (`node_modules/@card/engine` pointant sur la copie, pour que les tests de `scripts/` voient aussi le moteur modifié), la suite entière lancée, le fichier remis à l'identique (vérifié par `diff`).

**Renommer chaque valeur nouvelle en `'x'`** — le défaut majeur de la 2.1 n'est pas revenu :

| Valeur renommée | Tests rouges | Dont hors de la liste « mot pour mot » |
|---|---|---|
| `moved` | 11 | 8 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `killed` | 7 | 5 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `armorLost` | 5 | 3 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `activationsSpent` | 17 | 15 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `notEnoughActivations` | 6 | 4 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `notYourUnit` | 3 | *« needs a unit of one's own »*, *« puts words on every reason »* |
| `alreadyMoved` | 4 | 2 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `outOfReach` | 9 | 7 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `squareIsControlled` | 4 | 2 dans `activation.test.ts`, 1 dans `text.test.ts` |
| `nothingToAttack` | 3 | *« needs an enemy on the square »*, *« puts words on every reason »* |
| `heroIsNotATarget` | 3 | *« is refused to a minion aiming at the hero »*, *« puts words on every reason »* |
| `heroDied` | 3 | 2 dans `activation.test.ts` |
| action `move` | 33 | dans 5 fichiers |
| action `attack` | 23 | dans 5 fichiers |

**`activation.ts`, `play.ts`, `turn.ts`, `notation.ts` — les bornes et le reste.** 53 modifications, **9 à zéro rouge** — 8 renvoyées à un défaut *(en gras)*, 1 tenue ailleurs — et 1 vue par un seul test de script :

| Modification | Tests rouges |
|---|---|
| `move` : zéro activation jamais refusé (`< 0`) | 1 |
| `attack` : zéro activation jamais refusé | 1 |
| case chère : refusée quand on a juste assez (`>=`) | 2 |
| case chère : un de trop accepté (`> activations + 1`) | 2 |
| `activationsFor` : arrondi vers le bas · toujours 1 · prix de la case de **départ** | 2 · 4 · 4 |
| `escapesOf` et `reachableFrom` échangés | 5 |
| le héros : toujours `outOfReach`, jamais `squareIsControlled` · l'inverse | 2 · 2 |
| le minion : la case chère voisine retirée du calcul | 2 |
| **les cases voisines sans `.minus(blocksMovement)`** | **0** → défaut 1 |
| le minion frappe ses voisines au lieu de ce qu'il contrôle · tout le monde frappe voisines ∪ contrôle | 1 · 1 |
| le héros frappe ce qu'il contrôle (rien) | 4 |
| `alreadyMoved` jamais refusé · `moved` jamais écrit · jamais vidé au début du tour | 2 · 2 · 2 |
| **l'attaque inscrit aussi l'unité dans `moved`** | **0** → défaut 3 |
| un minion peut tuer le héros · la règle inversée | 1 · 4 |
| **`heroIsNotATarget` vérifié avant la portée** | **0** → défaut 4 |
| la partie continue sans héros · `matchOver` absent · le vainqueur est la victime | 2 · 1 · 2 |
| armure ignorée · deux points retirés · zéro encore écrit · l'unité retirée à 1 · `left` d'avant le coup | 3 · 2 · 1 · 2 · 2 |
| **armure encaissée : l'activation n'est pas retirée de l'état** | **0** → défaut 2 |
| le tueur prend la case de sa victime | 3 |
| une attaque coûte 2 | 4 |
| **tuer : l'activation n'est pas retirée de l'état** | **1, dans `board-views.test.ts` seulement** → défaut 2 |
| on peut frapper un ami | 1 |
| **`attack` : `notYourUnit` avant `notEnoughActivations` · `nothingToAttack` avant `notEnoughActivations`** | **0 · 0** → défaut 4 |
| **`move` : le prix vérifié avant la case** | **0** → défaut 4 |
| `move` : événements inversés · `attack` : `activationsSpent` avant `killed` · `matchOver` avant `killed` | 10 · 6 · 1 |
| `moved.from` = la case d'arrivée · `killed.by` = la victime | 6 · 5 |
| `play` : plus de vérification de phase pour `move`/`attack` · plus de vérification de camp | 1 · 1 |
| **`play` : la phase vérifiée avant le camp pour `move`/`attack`** | **0** → défaut 4 |
| un refus coûte une activation | 3 |
| le sprint : portée étalée sur toutes les activations restantes | 3 |
| le contrôle de ses propres unités est un mur pour le héros | 0 — mais tenu à l'Epic 1 : `check.test.ts:208`, *« keeps a square his own unit merely covers »*, et l'échange `escapesOf`/`reachableFrom` rougit 5 tests ; pas un défaut |
| notation : `armor-0` accepté · armure pas réécrite · armure écrite avant la vitesse · cinq groupes acceptés | 2 · 2 · 1 · 2 |

**Les mutations du compte rendu** : les quinze donnent chez moi les mêmes nombres, à deux près — l'échange `escapesOf`/`reachableFrom` rougit 5 chez moi contre 4 *(j'ai échangé les deux branches)*, et « le tueur prend la case » rougit 3 contre 10 *(je n'ai modifié que le chemin qui tue, pas celui de l'armure)*.

### La clôture de la 2.2, vérifiée

Les six modifications que la relecture de la 2.2 avait vues passer, rejouées sur le code d'aujourd'hui :

| Modification (défaut de la 2.2) | Tests rouges aujourd'hui |
|---|---|
| plafond comparé **avant** le retour des cristaux dépensés (défaut 1) | 1 — *« reaching the cap that way means nothing is gained »* |
| `crystalGained` émis avant `crystalsReturned` (défaut 2) | 2 |
| `crystalsReturned` seulement si plus d'un revient, `> 1` (défaut 3) | 1 — *« says so for a single spent crystal too »* |
| plafond dépassé d'un, `<=` — le corps du test « or at the cap » (défaut 4) | 4, dont *« is refused when nothing is owed — twice in a turn, or at the cap »*, qui joue maintenant `consecrate` sur une partie au plafond (`play.test.ts:126-133`) |
| la carte piochée mise devant la main (défaut 5) | 1 |
| `endTurn` : la phase vérifiée avant le camp (défaut 6) | 1 |
| `deckEmpty` émis après `inCheck` (défaut 7) | 2 |

La clôture est légitime : les quatre majeurs sont traités, et `turn.test.ts` (22 tests) et `rules.test.ts` (4) existent à côté de ce qu'ils testent.

### Le calcul que j'ai écrit moi-même

Sur **400 positions tirées au hasard** — deux héros avec `/move-1`, 2 à 9 unités de portée, vitesse et armure au hasard, 0 à 4 terrains parmi `cost-2`, `blocks-sight`, `blocks-all`, `blocks-lower`, `blocks-upper`, `range-up-1` — j'ai joué **348 déplacements légaux** et **198 attaques légales**, en choisissant la case d'arrivée dans `escapesOf` (héros) ou `reachableFrom` (minion), et la cible dans les voisines (héros) ou `controlOf` (minion), hors héros pour un minion. Vérifié à chaque fois, case par case sur les 64 cases *(l'unité, le prix, les deux barrages, les rayons)* : l'unité est sur la case d'arrivée avec les mêmes propriétés, absente de la case de départ, **rien d'autre n'a bougé** ; la cible a disparu — ou porte un point d'armure de moins, ou plus le mot `armor` à zéro — l'attaquant n'a pas bougé, `activations` vaut 2, `moved` porte l'identifiant après un déplacement, `over` est posé quand le héros meurt, et **le plateau d'entrée est intact**. **Zéro écart.**

Puis, sur 300 autres positions, `move` et `attack` **depuis chaque unité du camp bas vers chacune des 64 cases** : 145 920 actions bien formées. `play` n'a **jamais levé**, chaque refus rend **la même partie** (`===`), et le plateau d'entrée n'a jamais changé. Refus obtenus : `outOfReach` 64 832, `nothingToAttack` 68 764, `squareIsControlled` 268, `heroIsNotATarget` 46 ; 12 010 acceptées. C'est ce calcul qui dit que le défaut 1 est un trou dans les tests, pas dans le code.

## Ce qui est bien fait

- **`check.ts` : les trois lignes changées sont un commentaire** (« tuer et prendre sa place » → « le héros reste où il est »), rien d'exécutable. Aucun test ne peut rougir sur une remise en l'état, et il n'y a rien à tenir.
- **Aucune constante comparée à elle-même.** `activation.test.ts` n'importe que `play`, `newMatch`, `parsePosition`, `renderPosition`, `squareFromName` et des types ; chaque nom d'événement, de refus, d'issue est une chaîne écrite dans le test. Le tableau des renommages le prouve : 14 sur 14, tous vus hors de la liste « mot pour mot ».
- **Les règles d'essai ne sont pas celles du jeu** : trois activations, plafond 4, `red`/`blue`. Le test *« run out »* joue quatre actions pour trois activations ; *« is refused when the activations left do not pay for it »* règle `activationsPerTurn: 1`. Écrire `2` en dur dans `turn.ts` rougit 3 tests (relecture 2.2, revérifié).
- **Les deux pièges de la story sont tenus par un test chacun**, et l'échange des deux questions rougit 5 tests — pas seulement ceux du héros.
- **Les imports traversent le dossier, jamais un fichier** : `from '../board'` dans `activation.ts:23`, et rien d'autre ne traverse `board/` depuis `match/` ni `scripts/`. Le test est à côté de ce qu'il teste. `move` et `attack` ne sont pas réexportés par `match/index.ts` : `play` reste la seule porte, et c'est voulu.
- **L'événement `killed` porte qui a tué, et le test le vérifie** (`by: 'pike'`, `by: 'king'`) ; l'ordre `killed → activationsSpent → matchOver` est écrit en clair et chaque inversion rougit.
- **La documentation sort à l'octet près**, codes de sortie compris, et les 34 lignes d'erreur sont rejouées par un test qui refuse un tableau de 33 ou de 35.
- **Le compte rendu ne ment nulle part** : chaque chiffre est exact, les cinq écarts sont déclarés, et la section « ce sur quoi insister » nommait déjà le défaut 4.

## Ce que je recommande

1. **Deux tests pour le défaut 1**, dans « moving a minion » : un minion de vitesse 1 vers une case voisine **occupée** (par un ennemi, puis par un ami) → `outOfReach`, la même partie rendue ; et vers une case voisine `blocks-all`, puis `blocks-lower` → `outOfReach`. Rejouer ensuite la modification « sans `.minus(blocksMovement)` » et compter les rouges.
2. **Lire l'état après chaque attaque** (défaut 2) : dans *« kills the target where it stands »* et *« takes the blow »*, `expect(match.sides.lower.activations).toBe(2)`. Rejouer les deux modifications « l'activation n'est pas retirée de l'état ».
3. **Un cas `attack → move`** dans *« lets it strike after walking »* (défaut 3), qui attend `moved, activationsSpent`.
4. **Trancher et tester l'ordre des refus de `attack`** (défaut 4) — au moins : plus d'activation *et* case vide → `notEnoughActivations` ; plus d'activation *et* rien à attaquer → `notEnoughActivations` ; un minion qui vise le héros **hors de portée** → décider `outOfReach` ou `heroIsNotATarget`, l'écrire dans la story, le tester. Et pour `move` : l'autre camp pendant `consecrating` → `notYourTurn` ; une case chère **hors de portée** avec 1 activation → `outOfReach`. Ou bien retirer « Chaque étape a son test » de la story.
5. Corriger l'exemple de la story (défaut 5) : ajouter `e8:queen@upper/move-1/hero` et `/move-1` sur le roi, puis le rejouer avec `show-board play` et coller ce qui sort. Unifier `activationsSpent` (défaut 6). Décider d'un second nom pour la liste `moved` de `SideState` — ou laisser, en le disant au glossaire (défaut 7). Réécrire « deux si la case coûte plus » en `⌈prix ÷ vitesse⌉` dans `Docs/commandes.md` (défaut 8).
6. Consigner les corrections dans `HANDOVER-STORY-2.3.md`, une ligne par défaut, et rejouer les huit modifications passées après correction.
