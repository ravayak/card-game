# Review — STORY 2.4 : Le déploiement, l'enchère d'initiative et la main de départ

*Relu le 2026-09-20, sur l'arbre de travail non commité (dernier commit : `86a581e`, la clôture de la 2.3).*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-20

Les 13 défauts sont traités, un par un, dans `HANDOVER-STORY-2.4.md`. Les deux arbitrages demandés n'en étaient pas : l'ADR-17 fixait déjà la forme du coût *(par couleur — appliquée, et une carte de couleur est refusée à l'installation, PRD §7.1)*, et les repères de prix sortaient de la discussion du jour *(tracés dans la story)*. Le héros manquant est refusé, le terrain de départ existe *(`ground`)*, `card.test.ts` est à côté de `card.ts`. Mesures : 656 tests → **663**, couverture 100 % avant et après (1001/577/179/898 → 1015/586/183/909), les deux `typecheck` verts.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le moteur fait ce que la story promet et le prouve : 656 tests verts, couverture à 100 % sur tout ce qui compte, les six « fait tomber la suite » la font tomber, et une cinquantaine de modifications volontaires du moteur — la limite du budget, celle du plafond, les deux zones, l'enchère, le mulligan, chaque réglage écrit en dur — rougissent toutes au moins un test, sauf une que le programme ne peut pas distinguer et que le compte rendu avait déjà signalée. Ce qui ne tient pas : deux promesses de la story sans code ni test derrière elles (le terrain qui barre, le camp sans héros), un type `Card` dont le prix contredit l'ADR-17 sans que personne ne l'ait écrit, une fonction du nouveau dossier `cards/` sans test à côté d'elle, et des repères de prix ajoutés au PRD que ni la story ni le compte rendu ne citent.

## Les mesures

Prises le 2026-09-20, après la dernière modification du développeur. Comptées avec `npx vitest run --reporter=json`, jamais avec `grep`.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **656 tests, 0 échec, 20 fichiers** — 609 à la clôture de la 2.3, soit +47 : `setup.test.ts` 22 *(nouveau)*, `documented-errors.test.ts` 46 → 64, `board-views.test.ts` 79 → 84, `board.test.ts` 60 → 61, `rules.test.ts` 4 → 5. Les chiffres du compte rendu sont exacts |
| `npm run coverage` | **100 %** — 1001/1001 instructions, 577/577 branches, 179/179 fonctions, 898/898 lignes. `coverage/coverage-summary.json` mesure bien `match/setup.ts` *(52/52 lignes, 46/46 branches, 6/6 fonctions)* et `cards/card.ts` *(1/1 ligne, 2/2 fonctions)*. La liste des exclusions n'a pas bougé : `**/*.test.ts` et `scripts/show-board.ts`, rien d'autre |
| `npm run typecheck` | 0 erreur, code de sortie 0 |
| `npm run typecheck:engine` | 0 erreur, code de sortie 0 |
| `npm run show-board setup "hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -card-2" "hero:e8 pikeman:d7 ogre:f7"` | Les 14 lignes de `Docs/commandes.md`, à l'identique, code 0 |
| `npm run show-board play …` — les deux exemples documentés | À l'identique, code 0 *(les decks de six y sont bien)* |
| `npm run show-board homeZone upper` · `homeZone lower` | Les deux rangées du bout, seize croix, la légende attendue, code 0 — **mais deux lignes de plus que le bloc documenté**, voir le défaut 6 |
| Les 13 lignes nouvelles du tableau des erreurs, tapées une par une en vraie commande | Chaque message mot pour mot, **code 1** à chaque fois. `unknown view: zzz` liste bien seize affichages |
| Tableau des erreurs | 47 lignes dans `Docs/commandes.md`, 47 attendues par `documented-errors.test.ts` |
| Import qui traverse un dossier (`from '../cards/card'`, `from '../board/…'`) dans `packages/engine/src` et `scripts/` | aucun |
| Import externe, `Math.random`, `Date.`, `process.`, `console.` dans le moteur hors tests | aucun. `dependencies.test.ts` parcourt les dossiers en profondeur, `cards/` compris |
| `git status` | Les 25 fichiers modifiés et les 5 nouveaux sont ceux du compte rendu ; rien d'autre dans l'arbre |

**Les modifications volontaires du moteur.** Chaque ligne ci-dessous : je change une chose dans une copie du dépôt, je lance toute la suite, je compte les tests rouges, je remets la copie à l'identique. Un chiffre à zéro veut dire que la modification passe inaperçue.

| Ce que j'ai cassé | Tests rouges |
|---|---|
| Le budget compté sur ce qui est posé au lieu de ce qui est acheté *(critère de fin)* | 9 |
| Le budget : `>` devient `>=` · `18` écrit en dur | 4 · 1 |
| Le plafond d'unités : `>` devient `>=` · le héros compté hors plafond · plafond jamais vérifié | 1 · 1 · 1 |
| La zone : celle du bas pour les deux camps · celle du haut pour les deux · une rangée de plus ou de moins · le haut décalé d'une rangée · le bas décalé | 22 · 31 · 7 / 14 · 22 · 33 |
| La zone jamais vérifiée : pour le héros · pour une unité | 3 · 2 |
| L'initiative : toujours le bas · toujours le haut · égalité au haut · `opening` oublié dans l'appel à `newMatch` | 4 · 2 · 1 · 4 |
| L'initiative : `>=` sur la première branche *(l'égalité va au bas dans les deux écritures)* | **0 — et c'est normal**, le programme ne change pas ; le compte rendu l'avait dit |
| Les cristaux gris gardés emportés dans la partie au lieu d'être perdus | 6 |
| La main : `4` écrit en dur · `2` écrit en dur *(la valeur des tests)* · piochées avant les grises · grises oubliées | 8 · 2 · 3 · 3 |
| Le mulligan : remises **dessus** le deck · dans l'ordre inverse · pas de repioche · une repioche de moins · remise non vérifiée · carte remise gardée en main | 4 · 2 · 5 · 5 · 3 · 6 |
| Le héros : `1` en dur · `2` en dur *(la valeur des tests)* · sans la marque `/hero` | 3 · 1 · 21 |
| Poser sans acheter accepté · une carte achetée une fois posée deux fois · carte inconnue non vérifiée à l'achat | 1 · 5 · 3 |
| L'orientation : rayon sans orientation accepté · croix avec orientation acceptée · direction non vérifiée · orientation non copiée sur l'unité | 3 · 2 · 1 · 4 |
| L'unité posée : vitesse oubliée · armure oubliée · couverture oubliée · posée pour l'autre camp | 3 · 1 · 4 · 8 |
| L'identifiant numéroté : `alike` au lieu de `alike + 1` · compté par camp et non sur tout le plateau · sans numéro | 8 · 6 · 7 |
| L'événement `initiative` : absent · `kept` vide · placé après les autres · renommé `'x'` | 4 · 4 · 4 · 5 |
| La phrase d'`initiative` : les deux nombres échangés · le camp inversé | 2 · 2 |
| `newMatch` : `opening` ignoré pour `toPlay` · pour `beginTurn` · non retenu dans `Match.opening` | 3 · 1 · 2 |
| `play` : le tour compte sur `'lower'` au lieu de `match.opening` | 1 |
| `assertRules` : `unitCap: 0` accepté · `greyCrystals`, `handSize`, `heroSpeed` non vérifiés | 1 · 1 · 1 · 1 |
| `cardCalled` : renvoie toujours la première carte · renvoie toujours rien | 17 · 23 |
| Le plateau de départ pas vide *(une unité fantôme)* · `choices.bought` ou `choices.deck` modifiés en place | 3 · 1 · 10 |

**La clôture de la 2.3 est légitime.** Ses quatre défauts majeurs rejoués de la même façon : retirer `.minus(board.blocksMovement(unit.side))` des cases voisines → **1 rouge** *(le test « onto a square that is taken »)* ; une attaque qui ne décrémente pas `activations` dans l'état, quand elle tue → **2**, quand l'armure encaisse → **1** ; attaquer inscrit l'unité dans `movedThisTurn` → **2** ; la chaîne de refus de `attack` — `heroIsNotATarget` avant `outOfReach` → **1**, `notYourUnit` avant `notEnoughActivations` → **1**, `nothingToAttack` avant `notEnoughActivations` → **1**, la phase avant le camp pour `move` et `attack` → **1**. Plus rien ne passe inaperçu.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe, couverture 100 %, les deux `typecheck` verts | ✅ | Tableau ci-dessus |
| Vérifier le budget sur ce qui est posé au lieu de ce qui est acheté fait tomber la suite | ✅ | 9 rouges |
| Vérifier la zone du camp du bas pour les deux camps fait tomber la suite | ✅ | 22 rouges |
| Donner toujours l'initiative au bas fait tomber la suite | ✅ | 4 rouges |
| Remettre les cartes du mulligan dessus le deck, ou dans l'autre ordre, fait tomber la suite | ✅ | 4 · 2 rouges |
| Écrire `18`, `4` ou `1` en dur dans le moteur fait tomber la suite | ✅ | 1 · 8 · 3 rouges |
| Compter le héros hors du plafond fait tomber la suite | ✅ | 1 rouge |
| `Docs/commandes.md` documente `setup` et `homeZone`, et leurs erreurs sont dans le tableau | ✅ | Deux sections, 13 lignes d'erreur, toutes rejouées en vraie commande |

Et le tableau des tests de la story, ligne par ligne : tout y est **sauf deux lignes** — « deux sur une case : … et un terrain qui barre » *(aucun test, et aucun terrain possible : défaut 2)* et « le héros : absent : refusé » *(aucun test, et pas de refus : défaut 3)*. Une troisième dit plus que le test : « sans `unitCap`, dix passent » — le test en pose sept, huit avec le héros *(`setup.test.ts:126`)*.

## Les questions posées au relecteur, une par une

- **Où peut-on déployer ?** Dans `homeZone(side)` et nulle part ailleurs : d3 refusé pour le bas, d6 pour le haut, e3 et e1 pour les héros, a2 et h7 acceptés ; une case prise par une unité ou par le héros refusée par le plateau. Chaque refus est une **exception avec une phrase**, pas un nom de `Refusal` : c'est la décision de la story *(« Refusé en entier, par exception »)*, validée, et c'est ce que font déjà `assertRules` et le plateau sans héros. Pas un défaut ; mais les tests reconnaissent des phrases anglaises, et une phrase se réécrit plus facilement qu'un nom.
- **Avec quoi paye-t-on ?** Avec `rules.greyCrystals`, et rien d'autre : la partie rendue démarre avec `crystals: { available: [], spent: [] }` — emporter les cristaux gardés dans la partie rougit 6 tests. Le reste sert à l'enchère puis disparaît ; la story l'écrit, le PRD §7.2 aussi.
- **Le plafond d'unités** vient des `rules`, facultatif, testé à 3 avec la valeur en clair, et `assertRules` refuse `0` — « un plafond qui ne laisse pas de place au héros n'est pas un plafond ».
- **Le héros** est posé par `setup`, avec `rules.heroSpeed` et la marque. Deux héros pour un camp : impossible par le type (`hero` est un objet, pas une liste), et la commande refuse `hero` écrit deux fois. **Aucun héros : voir le défaut 3.**
- **Qui déploie en premier ?** Personne : les deux camps arrivent ensemble, en données, sans se voir — PRD §7.2 acté le 2026-09-20, story, et c'est bien ce que `setup(rules, cards, choices)` reçoit.
- **La fin du tour zéro.** `setup` appelle `newMatch(board, rules, start, opening)` : la partie rendue est au tour 1, en `consecrating`, pour le camp qui a gagné l'enchère — testé pour le bas, pour le haut, à égalité, et « le tour passe à 2 quand *lui* reprend la main » l'est aussi.
- **Une action de partie pendant l'installation, ou déployer après ?** Ni l'un ni l'autre n'existe : l'installation n'est pas une phase de la partie, c'est une fonction qui en fabrique une. Rien à refuser, donc rien à tester. Cohérent avec la décision de la story.
- **L'état est figé.** `setup` n'a pas de partie d'entrée ; ses entrées sont `readonly` et il n'y touche pas — modifier `choices.bought` ou `choices.deck` en place rougit 1 et 10 tests.
- **Les événements.** `{ type: 'initiative', side: 'upper', kept: { lower: 3, upper: 6 } }` est écrit en clair dans `setup.test.ts:198`, et la phrase « upper opens — kept 12 grey crystals against 7 » dans `text.test.ts`.
- **Rejouer redonne le même état.** Le même déploiement deux fois donne le même plateau, les mêmes mains, les mêmes événements *(`setup.test.ts:252`)* — et rien de ce que `setup` fait ne tire au sort.
- **Le dossier `cards/`.** `card.ts` tient 36 lignes : `CardId`, `UnitTemplate` *(couverture sans orientation, vitesse, armure)*, `Card { id, cost, unit }`, et une fonction, `cardCalled`. **Rien de l'Epic 3** : ni cible, ni effet, ni sort. `index.ts` réexporte et rien d'autre. La story l'annonce noir sur blanc *(« le début du dossier `cards` »)*, donc ce n'est pas un écart caché — mais la règle `project-structure-module-organization.md:41` dit encore « `cards/` Epic 3 », et le glossaire dit encore que `CardId` est « déplacé sans être lu » alors que `cardCalled` le lit. Et `cardCalled` n'a pas de `card.test.ts` : défaut 4.

## Constats — ce que j'ai trouvé

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/cards/card.ts:29` · `Docs/architecture.md` ADR-17 · `.claude/rules/language.md:35` | `Card.cost` est un **nombre**. L'ADR-17, acté le 2026-09-10, dit qu'une carte « déclare sa couleur et son coût **par couleur** » et donne la forme `{ "cost": { "generic": 3 } }` — l'exemple du glossaire la reprend, ligne 35. Ni la story *(« Le type `Card` naît avec `cost`, pas `price` »)* ni le compte rendu ne disent que la forme de l'ADR est abandonnée, ni pourquoi. La décision du 2026-09-20 *(PRD §6.3)* porte sur **l'échelle** — de 1 à 10 — pas sur la forme du coût | À l'Epic 3, une carte blanche à 4 ne tient pas dans `cost: number` : soit le type change et tout ce qui le lit avec lui, soit les grises et les colorées n'ont pas la même forme. Une incohérence avec un ADR qui n'est écrite nulle part |
| 2 | 🟠 majeur | `packages/engine/src/match/setup.ts:60` · `STORY-2.4:69` · `STORY-2.4:124` | La story promet que chaque case posée est vérifiée « libre, **sans terrain qui barre** », et un test « deux sur une case : … **et un terrain qui barre** ». Ni l'un ni l'autre n'existe : `setup` part de `Board.empty()`, il n'y a **aucun terrain possible**, et aucune façon d'en donner un — `setup(rules, cards, choices)` ne prend pas de plateau. Le compte rendu ne le déclare pas dans ses huit écarts, et « Ce qui n'est pas dedans » ne dit pas qu'une partie fabriquée par `setup` ne peut pas avoir de forêt ni de marais *(PRD §3.1)* | Une promesse de la story sans code ni test, non déclarée ; et une limite réelle du moteur — pas de terrain au départ — que personne n'a écrite |
| 3 | 🟠 majeur | `packages/engine/src/match/setup.ts:79-82` · `STORY-2.4:77` · `STORY-2.4:127` | La story promet le message `upper has no hero` et un test « le héros : absent : refusé ». Il n'y a ni l'un ni l'autre. Exécuté sur une copie, un camp sans `hero` casse tout — `TypeError: Cannot read properties of undefined (reading 'square')` — pas un refus, une chute. Seule la commande le garde *(`lower has no hero: write hero:<square>`)*. Le compte rendu vérifie pourtant l'orientation « parce qu'un appel en JavaScript peut mentir » *(écart 5)* — le même raisonnement vaut pour le héros, et il a été appliqué à l'un et pas à l'autre | Une promesse de la story sans code ni test, non déclarée ; et le moteur qui plante au lieu de dire quoi corriger |
| 4 | 🟠 majeur | `packages/engine/src/cards/card.ts:34` · `.claude/rules/project-structure-module-organization.md` *(« le test est à côté de ce qu'il teste »)* | `cardCalled` est une fonction, et il n'y a pas de `card.test.ts`. Elle est éprouvée — de loin, par `setup.test.ts` : la casser rougit 17 et 23 tests — mais depuis un autre dossier, à travers `known()`. Quiconque touche `card.ts` ne trouvera aucun test à côté | Une règle du projet contournée ; le jour où `Card` gagne ses effets, le dossier n'a toujours pas de test à lui |
| 5 | 🟠 majeur | `Docs/PRD.md:400` · `Docs/cartes-communes.md:19` · `HANDOVER-STORY-2.4:30` | Le PRD gagne, dans un bloc **ACTÉ**, des **repères de prix** — « standard 1-2 · moyenne 3-4 · forte 5-6 · légende 8-10 » — et la justification du 18 : « de quoi acheter trois cartes standards, deux moyennes et une forte ». La story cite l'échelle de 1 à 10 et le stock de 18 ; elle ne cite **ni les paliers ni ce calcul**. Le compte rendu résume §6.3 en « une seule échelle, en cristaux ». Si ces repères sont sortis de la discussion du 2026-09-20, il manque une ligne dans la story ; sinon c'est le PRD qui prend une décision que personne n'a prise | Le même défaut que la 1.9 : une règle écrite dans le document des règles décidées sans trace de qui l'a décidée |
| 6 | 🟡 mineur | `Docs/commandes.md:1212` · `scripts/board-views.ts:131-143` | Le bloc « Affiche : » de `homeZone upper` n'est pas ce que la commande affiche : il manque une ligne `position: ` *(avec un espace et rien derrière)* et une ligne vide. `diff` le montre. La ligne elle-même est une verrue : `homeZone` ne prend aucune position, et l'écrit quand même parce qu'il passe par `drawn()` qui dessine toujours `position: ${renderPosition(board)}` | La seule documentation qui dit « à l'identique » ne l'est pas ; et un affichage qui imprime une position vide |
| 7 | 🟡 mineur | `.claude/rules/language.md:69` et `:147` · `:141` et `:151` · `:167` | Trois accrocs au glossaire. **Un mot, deux notions** : `placement` *(« une case et ce qui s'y trouve », la notation de l'Epic 1, `notation.ts:116`)* et `Placement` *(« poser une unité : quelle carte, où, orientée comment », `setup.ts:40`)*. **Deux mots, une notion** : « gris » est `generic` depuis l'ADR-17 *(ligne 141)* et devient `grey` dans `greyCrystals` *(ligne 151)*. **Une ligne périmée** : `CardId`, « que le moteur déplace sans la lire, jusqu'à l'Epic 3 » — `cardCalled` la lit depuis aujourd'hui | « Un concept, un mot » cassé dans les deux sens, dans le fichier même qui le prescrit |
| 8 | 🟡 mineur | `Docs/PRD.md:346` · `:488` · `:719` et `:728-731` · `planning-artifacts/EPIC-02-regles-de-partie.md:37` | Quatre restes de l'ancien monde après le passage à 18 cristaux et à l'enchère. §6 : « à ~18 cristaux l'unité, **100 en achètent 5 à 6** » — le stock n'est plus 100 et une unité coûte 1 à 6. §7.2 : « une armée de départ, **payée en points** ». §11 : B « ouvrira la partie », mais le « Tour 4 — A avance son Archer… **B a son tour entier pour répondre** » se lit toujours comme si A ouvrait chaque tour — c'est pourtant cette partie que la 2.6 doit rejouer « du déploiement au mat au tour 12 ». L'epic : « 2.4 — Le déploiement **à points** » | Le document des règles décidées se contredit à trois endroits sur la même décision |
| 9 | 🟡 mineur | `HANDOVER-STORY-2.4:86` | Le compte rendu affirme qu'un `grep` des mots interdits — dont « sur table » — sur `Docs/PRD.md` ne trouve « rien ». Il trouve « sur table » aux lignes 5, 346 et 762, et « test papier » quatre fois *(396, 451, 766, 768)*, plus une dans `Docs/cartes-communes.md:145`. Ce sont des phrases anciennes, pas de cette story ; mais l'affirmation est fausse | Une mesure annoncée qu'on n'a pas obtenue |
| 10 | 🟡 mineur | `scripts/board-views.test.ts:603` | Le commentaire dit « two ranks, plus the legend line » ; le filtre juste avant **exclut** la ligne de légende *(`!line.includes('yes')`)* et le compte attendu est 2 : les deux rangées, sans la légende | Un commentaire qui dit le contraire du test |
| 11 | 🟡 mineur | `.claude/rules/project-structure-module-organization.md:41` | Le plan du moteur dit encore « `cards/` — Epic 3 — les sélecteurs et les effets ». Le dossier existe depuis cette story, avec `Card` et `cardCalled` | La règle ment sur l'état du dépôt |
| 12 | 🟡 mineur | `packages/engine/src/board/board.ts:44` | `HOME_ZONE_DEPTH = 2`, un nombre dans le moteur. Je le lis comme de la géométrie — les rangées 1-2 et 7-8 du PRD §3, au même titre que les huit colonnes — et non comme un réglage ; mais la règle « aucun nombre de règle de jeu en dur » ne fait pas la différence toute seule. À trancher d'un mot et à écrire dans le commentaire | Une ambiguïté sur ce qui se règle et ce qui ne se règle pas |
| 13 | 🟡 mineur | `STORY-2.4:126` · `setup.test.ts:126` | « sans `unitCap`, dix passent » — le test en pose sept, huit avec le héros | La story dit un peu plus que le test |

## Ce qui est bien fait

- **Chaque limite tient.** Budget, plafond, les deux zones, l'enchère dans les deux sens et à égalité, l'ordre et le sens du mulligan, chaque réglage écrit en dur : aucune modification volontaire ne passe. C'est ce qui manquait à la 2.2 et à la 2.3, et cette fois c'est là dès la première relecture.
- **Le compte rendu dit vrai sur ses chiffres**, jusqu'à la modification que le programme ne peut pas distinguer, signalée comme telle plutôt que maquillée en preuve.
- **La clôture de la 2.3 est réelle** : ses quatre trous rougissent maintenant, chacun, un à deux tests.
- **Le nouveau dossier `cards/` n'anticipe rien** de l'Epic 3.
- **La commande `setup`** montre ce qu'un test ne peut pas montrer — la main nommée, le deck nommé, `card-2` bien dessous — et chacune de ses treize erreurs sort en code 1 avec le message documenté.

## Ce que je recommande

1. **Trancher la forme de `Card.cost`** contre l'ADR-17 : soit `cost: number` est la nouvelle forme *(alors amender l'ADR-17 et l'exemple du glossaire ligne 35, et dire ce que deviendra une carte blanche à 4)*, soit reprendre `{ generic: 3 }` dès maintenant. Dans les deux cas, l'écrire dans la story et le compte rendu *(défaut 1)*.
2. **Le terrain** : soit retirer « sans terrain qui barre » et le test promis de la story, et écrire dans « Ce qui n'est pas dedans » qu'une partie fabriquée par `setup` part d'un plateau vide ; soit donner un plateau à `setup` et tester une pose sur un sol muré *(défaut 2)*.
3. **Le camp sans héros** : refuser avec `upper has no hero` comme la story le promet, et le tester — ou retirer la promesse *(défaut 3)*.
4. **Écrire `cards/card.test.ts`** avec les deux cas de `cardCalled` — trouvée, pas trouvée — en valeurs claires *(défaut 4)*.
5. **Dire d'où viennent les paliers de prix** du PRD §6.3 : une ligne dans la story s'ils ont été décidés, ou les retirer du bloc ACTÉ *(défaut 5)*.
6. Les mineurs, dans l'ordre : le bloc `homeZone` de `Docs/commandes.md` et la ligne `position: ` vide *(6)* ; le glossaire — `Placement`, `grey`/`generic`, la ligne `CardId` *(7)* ; les quatre restes du PRD et de l'epic *(8)* ; corriger la phrase du compte rendu sur le `grep` *(9)* ; le commentaire de `board-views.test.ts:603` *(10)* ; la ligne `cards/` de la règle d'organisation *(11)* ; un mot sur `HOME_ZONE_DEPTH` *(12)* ; « dix » ou sept dans la story *(13)*.
