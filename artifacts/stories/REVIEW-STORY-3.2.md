# Review — STORY 3.2 : Ce qui dure

*Relu le 2026-09-27.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-27

Les 9 majeurs et les 14 mineurs sont traités. **Trois étaient des décisions de jeu, tranchées par l'utilisateur** : un mur temporaire **recouvre** le terrain et le rend en s'en allant · un héros gelé **et** en échec est **mat** · **tout** déplacement du héros compte pour le Fou du Roi, subi comme voulu.

Quatre comportements corrigés *(M4, M5, M6, M7)*, sept mutations survivantes désormais tuées *(M1, M2, M3, M8, m7, m8, m12 — une chacune)*, le barillet complété *(M9, avec les quatre mots oubliés par la 2.9)*, et les trois affirmations fausses du compte rendu corrigées sur place *(m1, m2, m3)*.

**Un défaut de plus, trouvé en écrivant les tests de M7** : la fenêtre de lecture du Fou du Roi était trop étroite — un héros poussé **pendant le tour d'en face** n'aurait jamais compté, parce que les prises de main d'un camp ont toutes la même parité. Elle couvre maintenant les deux prises de main écoulées.

**Un défaut hors constats, trouvé de la même façon** : une créature qui imprime un **rayon** ne pouvait pas être invoquée du tout — le plateau s'arrêtait sur un `RangeError` depuis l'intérieur, à la fin du tour, faute d'orientation. `summon` refuse maintenant la carte au moment où elle est jouée, avec la même phrase que `setup`.

**Mesures, avant → après** : `npm test` 950 → **966** · couverture **100 % → 100 %** *(1546 → 1569 instructions, 965 → 984 branches, 266 → 270 fonctions)* · les deux `typecheck` à 0 erreur. Reste à faire au moment de stager : le bump `0.13.0` → `0.14.0` *(m13)*.

Tout ce que la story promet est là et se mesure : les six cartes se jouent en données, les quatre mutations exigées font tomber la suite, les chiffres annoncés par le compte rendu sont exacts au chiffre près, et `spell.ts` — le fichier réécrit de mémoire — est **identique** à son état commité à 23 lignes ajoutées et 2 lignes remplacées près.

Ce qui ne tient pas : **trois comportements faux que j'ai reproduits** *(un Mur de force efface définitivement le terrain qui était déjà sur sa case ; un modificateur écrit sur une unité morte est hérité par une unité neuve qui reprend son identifiant ; un héros gelé en échec n'est pas maté)*, **un héros téléporté qui fait quand même payer le Fou du Roi**, et **sept endroits où le code est juste mais où aucun test ne le prouve** — dont, précisément, la ligne où le développeur dit avoir trouvé et corrigé son propre défaut.

## Les mesures

Prises par moi, dans le dépôt, sans rien y modifier.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **950 tests, 950 passent · 30 fichiers** — identique à l'annonce |
| `npm run coverage` | **100 %** — 1546/1546 instructions · 965/965 branches · 266/266 fonctions · 1353/1353 lignes — identique à l'annonce, au chiffre près |
| `npm run typecheck` | **0 erreur** (code de sortie 0) |
| `npm run typecheck:engine` | **0 erreur** (code de sortie 0) |
| `npx vitest run --reporter=json` | `modifier.test.ts` **17** · `in-force.test.ts` **17** · `board-views.test.ts` **97** *(96 + 1)* — la ventilation annoncée est exacte |
| `npm run show-board play lower consecrate:white,playCard:hunters-eye:h2 …` | lancée : **la sortie collée dans `Docs/commandes.md` est exactement celle de la commande** |
| `npm run show-board play lower consecrate:white,playCard:hunters-eye:h2,endTurn …` | lancée : sortie conforme au document, ligne pour ligne |

**Liens `node_modules/@card/`** — vérifiés avant et après mon travail : `engine -> ../../../packages/engine` et `rules -> ../../../packages/rules`, intacts. Je n'ai lancé aucun `npm install`. Les mutations ont été rejouées dans une **copie hors du dépôt** (`…/scratchpad/repo`, `node_modules` comprise) ; `git status` du dépôt est identique à ce qu'il était au début.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 950/950 |
| `npm run coverage` reste à 100 % | ✅ | 1546/1546 · 965/965 · 266/266 · 1353/1353 |
| Les deux `typecheck` sont verts | ✅ | 0 erreur chacun |
| **Balayer avant la lecture du mat fait tomber la suite** | ✅ | j'ai remplacé `endOfTurn(match, …)` par `endOfTurn(modifiersLetGo(match).match, …)` dans `play.ts` : **7 tests tombent**, dont « l'Œil du chasseur mate dans le tour où il est joué » *(le compte rendu annonçait 2)* |
| **Écrire le bonus sur l'unité du plateau fait tomber la suite** | ⚠️ partiellement | ranger le plateau dérivé dans `endOfTurn` fait tomber **5 tests** ; dans `move` **2** ; dans le `attack` qui tue **1**. Mais sur les **deux** autres chemins qui pourraient le ranger — `attack` quand l'unité survit à son armure, et la sanction — **aucun test ne tombe** *(voir M1 et m7)* |
| **Lire une aura sur les valeurs effectives des voisins fait tomber la suite** | ✅ | lire `friend.speed` au lieu de `friend.gives?.speed` : **8 tests tombent** *(le compte rendu annonçait 4)* |
| **Un décompte à la place d'une date fait tomber la suite** | ✅ | retirer le `- 1` de `until` : **10 tests tombent** *(le compte rendu annonçait 9)* |
| Le glossaire connaît `modifier`, `aura`, `boardInForce`, `hold`, `heroMovedOn` | ✅ | `.claude/rules/language.md`, section neuve « Ce qui dure », 15 entrées |
| `Docs/commandes.md` montre une carte qui dure | ✅ | et la sortie montrée est celle que la commande produit — je l'ai lancée |
| Les 12 tests listés au tableau « Les tests » | ✅ | les douze existent, et chacun épingle des **littéraux** *(4+1+2 = `['a2'…'a8']`, `until: 1`, `['red','red','red']`)* |

## `spell.ts` — le fichier reconstitué de mémoire

**C'est le point sur lequel on m'a demandé d'insister, et c'est celui qui va le mieux.**

Ce que j'ai comparé :

```
git diff --numstat 80efb4b -- packages/engine/src/match/spell.ts
23      2
```

**Deux lignes seulement ont disparu du fichier commité**, et je les ai lues toutes les deux :

```
-import { type Match } from './match';        → remplacée par l'import qui ajoute handOversTaken
-      board: match.board,                    → remplacée par board: boardInForce(match)
```

Tout le reste du fichier est **octet pour octet** celui de `80efb4b`. La réécriture n'a donc rien perdu : les 23 lignes ajoutées sont l'import de `HOLD`/`HELD`/`Modifier`/`On`, le `case HOLD`, et la ligne `gives` de `summoned`. Point par point, sur ce que l'on m'a demandé de vérifier :

- **Les huit effets de la 3.1** — `summon`, `ground`, `kill`, `teleport`, `push`, `swapPlaces`, `giveActivation`, `face` : tous présents, tous inchangés, dans le même ordre, avec les mêmes événements.
- **La liste d'effets** — la boucle `for (const effect of spellOf(card).effects)` est intacte *(spell.ts:104-108)*. Mutation : rendre la boucle sans effet *(`after = after`)* → **34 tests tombent**.
- **L'inertie à l'invocation** — `inert: [...camp.inert, unit.id]` *(spell.ts:248)*. Mutation : ne pas la poser → **1 test tombe**, « arrives inert ».
- **Les quatre refus** — `cardNotInHand` *(deux chemins, lignes 78 et 81)*, `notEnoughCrystals` *(84)*, `badChoice` *(87)*, plus `unitIsInert` qui vit dans `activation.ts` : tous présents et tous éprouvés *(`spell.test.ts`, 47 tests)*.
- **Le défaut N1 de la review 3.1** — `giveActivation` qui ne libère que l'unité nommée : la ligne `movedThisTurn: camp.movedThisTurn.filter((id) => id !== unit.id)` est là *(spell.ts:307)*, et la mutation « libère tout le monde » fait tomber le test « frees the unit it was offered to, and ONLY that one ». **Toujours tué.**
- **L'aura portée par une invocation** — mutation « une unité invoquée perd le `gives` de sa carte » → **2 tests tombent**.

**Ma conclusion : le fichier est sain, et on peut le dire avec certitude, pas avec une impression.** Le seul risque de la réécriture — un morceau perdu qu'aucun test ne gardait — est écarté par la comparaison avec le commité : il n'y a pas de morceau perdu du tout. Le seul ajout qui n'est **pas** prouvé par un test est la ligne 220, `board: boardInForce(match)` *(voir M8)*.

## Constats

### 🟠 Majeurs

| # | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|
| **M1** | `packages/engine/src/match/activation.ts:210` et `:189` | **Le défaut que le développeur dit avoir trouvé et corrigé n'est gardé par aucun test.** Je remets le plateau dérivé là où il était — `board.withoutUnit(target.square).withUnit(survivor)` au lieu de `match.board.…` : **0 test ne tombe**. Même chose pour la ligne 189 : lire la cible sur le plateau dérivé au lieu du plateau imprimé, **0 test ne tombe**. Les deux ensemble reproduisent exactement le défaut décrit *(un bonus d'un tour devenu permanent sur une unité qui survit à son armure)*. | Le critère de fin « écrire le bonus sur l'unité du plateau fait tomber la suite » n'est pas tenu **sur le chemin où le défaut s'est réellement produit**. Il peut revenir en silence demain. Le compte rendu présente ce défaut comme « trouvé par un test » : le test l'a trouvé une fois, il ne le trouverait plus. |
| **M2** | `packages/engine/src/match/in-force.ts:41` · `in-force.test.ts:139` | **Un test qui ne mesure pas ce que son titre annonce.** Le test s'appelle *« gives nothing to a unit that is not next to it, **nor to the enemy** »* — mais l'unité ennemie qu'il vérifie *(la reine en `a8`)* n'est **pas voisine** du porteur d'aura *(en `e4`)* : il ne prouve donc rien sur l'ennemi. Preuve : je retire **les deux** gardes `other.side === unit.side` et `other.id !== unit.id` → **0 test ne tombe**. Une aura qui nourrirait l'ennemi voisin passerait la suite. *(La garde `other.id !== unit.id` est de toute façon morte : une case n'est jamais sa propre voisine.)* | La garde la plus importante de l'aura — « aux **amis** voisins » — n'est prouvée par rien. C'est le reproche récurrent fait à cet agent, à la lettre. |
| **M3** | `packages/engine/src/match/activation.ts:164` | **La garde `unit.hero === true` n'est prouvée par aucun test.** Je la retire *(tout minion qui marche date `heroMovedOn`)* : **0 test ne tombe**. Aucun test ne fait marcher un **minion** pour vérifier que le Fou du Roi paie quand même. | Un minion qui bouge ferait taire le Fou du Roi de tout un camp, et la suite resterait verte. |
| **M4** | `packages/engine/src/match/end-of-turn.ts:118` | **Le Mur de force efface définitivement le terrain qui était déjà sur sa case.** Reproduit : une colline en `d5` *(`range-up-1`)*, mur de force posé dessus, deux prises de main plus tard `board.terrainAt(d5)` vaut **`undefined`** — la colline ne revient jamais. `withoutTerrain(square)` vide la case au lieu de rendre ce qui y était. Aucun test ne pose un mur sur une case qui portait déjà du terrain. | Une carte temporaire détruit un élément permanent du plateau, en silence. C'est un couvert, une colline ou un marais qui disparaît de la partie. Le même mécanisme casse deux murs posés sur la même case : le premier qui expire emporte le sol du second. |
| **M5** | `packages/engine/src/match/spell.ts:349` *(l'identifiant)* + la liste `match.modifiers` | **Un modificateur est hérité par une unité neuve qui reprend l'identifiant d'une unité morte.** Reproduit : `hunters-eye` sur `archer-1`, `archer-1` meurt, on invoque la même carte → `summoned()` compte les unités **présentes sur le plateau**, donc le nouvel arrivant s'appelle **aussi `archer-1`**, et sa portée en vigueur est **4 au lieu de 2**. La story affirme le contraire dans son piège n° 5 : *« plus d'unité, plus personne à qui appliquer le changement »*. | La story se trompe sur un de ses propres pièges, et le test qui le couvre *(« holds a line nobody reads »)* ne prouve que la moitié utile : la ligne reste, mais personne ne vérifie qu'elle ne retombe pas sur quelqu'un. |
| **M6** | `packages/engine/src/match/end-of-turn.ts:79-95` *(`canLeave`)* | **Un héros gelé et en échec n'est pas maté.** Reproduit : héros du haut en `d8`, ses propres piquiers en `c8`/`e8`, un archer du bas en `d1` tirant sept cases au nord — échec, et deux cases de fuite libres *(`c7`, `e7`)*. Chaînes de givre sur lui, puis fin de tour du bas : **`over` reste `undefined`**. À son tour, il essaie `d8 → c7` : **refusé, `unitCannotAct`**. Il meurt à la fin de son propre tour par `heroDied`. Or `canLeave` existe **exactement** pour dire « il ne peut pas partir » *(review 2.9)*, et il ne regarde pas `frozen`. | Deux raisons de fin différentes pour la même position, et la mauvaise — le reproche M1 de la review 2.9, reproduit par le mécanisme neuf. Et le défenseur récupère un tour entier pour résoudre l'échec autrement, ce que la lecture du mat est censée lui refuser (ADR-11, « le défenseur est passif »). |
| **M7** | `packages/engine/src/match/activation.ts:164` · `Docs/cartes-communes.md:119` | **Un héros téléporté, poussé ou échangé par une carte ne date pas `heroMovedOn`** : le Fou du Roi paie quand même. Reproduit : le héros se téléporte de `d4` à `d6`, `heroMovedOn` reste à `0`, et le tour suivant le camp reçoit **deux** cristaux. La carte est écrite *« +1 cristal à chaque tour où le héros ne s'est pas déplacé »*. `heroMovedOn` n'est posé que dans `move`. | Un cristal gagné à tort, dans le jeu dont l'économie est la ressource la plus tendue. L'écart n'est ni déclaré dans le compte rendu, ni tranché dans un document : si « déplacé » veut dire « a marché », il faut l'écrire ; sinon, il faut le corriger. |
| **M8** | `packages/engine/src/match/spell.ts:220` | **Le ciblage sur le plateau en vigueur n'est prouvé par aucun test** — c'est le point n° 1 sur lequel le compte rendu demande d'insister. Je remplace `boardInForce(match)` par `match.board` : **0 test ne tombe**. Aucune carte de test ne vise une case que seule une portée tenue permet d'atteindre. | L'affirmation *« une portée qui tient un tour est une portée qui vise »* est vraie dans le code et invérifiable par la suite. |
| **M9** | `packages/engine/src/match/index.ts` — **fichier non modifié** | **Le barillet de `match/` n'expose rien du domaine neuf** : ni `Modifier`, ni `On`, ni `boardInForce`, ni `effectiveSpeed`, ni `crystalsGained`, ni `frozen`, ni `handOversTaken`, ni `NEVER_MOVED`, ni les noms `HELD` / `MODIFIER_EXPIRED` / `UNIT_CANNOT_ACT`. Or `Match` **est** exporté et porte maintenant `modifiers: readonly Modifier[]` : un consommateur peut lire le champ et **ne peut pas nommer son type**. *(Précédent : la 2.9 avait déjà oublié `PAID_TOWARDS`, `PAYMENT_LOST` et `Paying`.)* | La règle `project-structure-module-organization.md` fait de l'`index.ts` « ce que le paquet expose ». L'écran de l'Epic 4 aura besoin de `boardInForce` pour dessiner ce qu'une unité atteint : il devra aller le chercher en profondeur, ce que `dependencies.test.ts` interdit entre dossiers. |

### 🟡 Mineurs

| # | Où | Ce que j'ai trouvé |
|---|---|---|
| m1 | compte rendu, « Les mutations rejouées » | **Trois des quatre chiffres sont sous-estimés.** Annoncé 2 · 5 · 9 · 4 ; mesuré **7 · 5 · 10 · 8**. Les quatre mutations sont bien tuées — c'est le compte qui est faux, et `build-test-dev-commands.md` demande de mesurer. |
| m2 | compte rendu, « Ce que j'ai vérifié moi-même » | *« Les six cartes … nulle part dans le code du moteur »* : le `grep` cité est **sensible à la casse** et rate donc les commentaires. Un `grep -ri` trouve **18 mentions** des noms *(« the Jester », « the Banneret », « Hunter's Eye », « the Mage's Dispel », « the Force Wall »)* dans **8 fichiers de production**. Ce sont des commentaires, donc c'est permis et même utile — mais l'affirmation, telle qu'elle est écrite, est plus forte que la vérité. Le fond, lui, tient : **aucun comportement n'est branché sur un identifiant de carte** *(le seul `card.id ===` du moteur est `cardCalled`, `cards/card.ts:63`)*. |
| m3 | compte rendu, écart 6 | La raison donnée est fausse : *« `cards/` ne doit rien importer de `match/` — `dependencies.test.ts` refuse l'inverse »*. **Aucun test ne refuse ça.** `dependencies.test.ts` vérifie trois choses : aucun import hors du paquet, les imports entre dossiers passent par l'`index`, et `classes/` n'importe rien. La décision de mettre `Change` dans `cards/effect.ts` est bonne *(c'est un mot imprimé sur une carte)* ; c'est son garde-fou qui n'existe pas. |
| m4 | `packages/engine/src/match/modifier.test.ts:194`, `:245`, `:285`, `:333` · `in-force.test.ts:203` | **Cinq titres de tests en français** : `describe("l'Œil du chasseur")`, `describe('Dissipation')`, `describe('Chaînes de givre')`, `describe('Mur de force')`, `describe('the Fou du Roi')`. `language.md` veut l'anglais pour tout ce qui est exécuté, et explicitement pour ce qu'un outil de développement affiche — ce qu'un titre de test est. Les identifiants anglais sont déjà là, à trois lignes de distance *(`hunters-eye`, `dispel`, `frost-chains`, `force-wall`, `jester`)*. Ce sont les **seuls** titres de tests en français du dépôt. |
| m5 | `packages/engine/src/match/in-force.test.ts:37` et `:204` | **Deux mots pour un concept, dans le même fichier** : la carte s'appelle `jester`, l'unité des positions de test s'appelle `fool`. `language.md` : « un concept, un mot, jamais de synonyme ». |
| m6 | `packages/engine/src/match/spell.test.ts:167-175` | `hunters-eye` est ajouté au tableau `CARDS` de `spell.test.ts` et **n'y est jamais joué** *(seule occurrence : sa déclaration)*. Une donnée de test morte, qui laisse croire que le neuvième effet est éprouvé là où il ne l'est pas. |
| m7 | `packages/engine/src/match/end-of-turn.ts:51` | La branche de la sanction pourrait ranger le plateau **dérivé** sans que rien ne s'en aperçoive : je remplace `match.board.withoutUnit(own.square)` par `board.withoutUnit(own.square)` → **0 test ne tombe**. La partie est terminée juste après, donc la conséquence est nulle aujourd'hui ; la garde n'en est pas moins sans preuve. |
| m8 | `packages/engine/src/match/end-of-turn.ts:80` | Même chose pour `canLeave` : lire le plateau **imprimé** au lieu du plateau en vigueur → **0 test ne tombe**. Or c'est un chemin qui décide du **mat** : un héros dans un marais à côté d'un Banneret n'a pas la même vitesse selon le plateau qu'on lit. *(À noter : la ligne 94 du même fichier passe `match.board` à `paidTowards`, alors que la 80 lit le plateau en vigueur. C'est sans conséquence — `paidTowards` ne lit qu'un identifiant — mais les deux lignes se contredisent à l'œil.)* |
| m9 | `packages/engine/src/match/spell.ts:319` | **Rien ne valide `turns`.** Une carte avec `turns: 0` donne `until: today - 1`, le changement s'applique quand même pour le reste de la prise de main en cours, et l'affichage écrit `holds: +2 range on archer until 0`. Reproduit. Un `turns` négatif ferait de même. |
| m10 | `packages/engine/src/match/in-force.ts:110-118` · `Docs/classes.md:73` | **L'Œil du chasseur se joue sur une unité qui n'atteint rien**, et ne fait alors rien du tout, en silence : `holds: +2 range on pike until 1`, coverage toujours `undefined`. Reproduit. La carte dit *« un de tes **tireurs** »*, et l'effet `face` **casse la partie** dans le cas analogue *(`spell.ts:332`)*. Deux traitements opposés pour le même manque. |
| m11 | `packages/engine/src/match/match.ts:219` vs `in-force.ts:88` | Le même nombre écrit deux fois de deux façons : `handOversTaken` calcule `match.turn * 2` avec un `2` nu, alors que `in-force.ts` nomme le même `2` `HAND_OVERS_IN_A_TURN`. |
| m12 | `packages/engine/src/match/end-of-turn.ts:118` | La discrimination `one.change.does === UNGROUND` n'est prouvée par aucun test : je la retire *(tout modificateur écrit sur une case emporte le sol en expirant)* → **0 test ne tombe**. Aucune carte de test ne tient un autre changement sur une case — c'est donc aujourd'hui indistinguable, mais le type `On` l'autorise. |
| m13 | `package.json` — non modifié, version **`0.13.0`** | Le lot est un `feat` sur le moteur qui change ce que voit le joueur : `version-bump.md` demande un **MINOR** → **`0.14.0`**, à stager avec le lot. Rien n'est commité, donc rien n'est encore enfreint. Sur la question `feat` ou `feat!` : `Match` gagne un champ obligatoire *(`modifiers`)*, `SideState` aussi *(`heroMovedOn`)*, et `crystalGained` / `consecrated` gagnent un `count` obligatoire — mais aucun consommateur n'existe hors du dépôt, donc `feat:` se défend. |
| m14 | `Docs/commandes.md` *(section « Une carte qui dure »)* | La phrase *« L'archer de `h2` tire quatre cases ; le temps que la carte tienne, il en tire six »* est vraie mais **ne se voit pas dans la sortie montrée** : la commande n'affiche pas la portée. Le lecteur doit croire sur parole la seule chose que l'exemple est censé démontrer. |

## Ce qui est bien fait

- **Les mesures du compte rendu sont exactes**, au chiffre près, y compris les quatre nombres de couverture et la ventilation par fichier. Elles ont bien été prises en dernier. C'est la première fois sur ce projet.
- **`spell.ts` est prouvé sain par comparaison avec le commité**, pas par une impression : 23 lignes ajoutées, 2 remplacées, rien de perdu.
- **La sortie collée dans `Docs/commandes.md` est celle de la commande.** Je l'ai lancée deux fois : elle sort ligne pour ligne ce que le document montre. C'était le bloquant B1 de la review 2.9 ; il ne s'est pas reproduit.
- **Les cartes sont vraiment des données.** Aucun comportement n'est branché sur un identifiant de carte. Les six se jouent par la porte d'entrée, `play`, et les tests épinglent des littéraux *(`['a2','a3','a4','a5','a6','a7','a8']` pour 4 + 1 + 2)*.
- **Le test de l'aura a été renforcé après coup, et le développeur le dit.** Trois nombres distincts *(marche 3 / donne 1 / marche 0)* : la mutation « lire ce qu'ils marchent » tombe maintenant sur 8 tests.
- **Les trois arbitrages sont écrits là où il faut et signalés comme appartenant à l'utilisateur** : `Docs/PRD.md` §8.1 pour les deux cristaux d'une couleur *(avec la porte de sortie)*, `Docs/classes.md:73` pour le plafond de portée *(avec l'avertissement)*, `Docs/architecture.md` pour l'amendement d'ADR-15 et son entrée au journal. Le glossaire a sa section neuve, complète.
- **Les quatre défauts de la review 2.9 tiennent toujours** : `canLeave` regarde bien la case visée *(`end-of-turn.ts:92-94`)*, `paidTowards` vérifie que l'unité est encore là où elle a payé, `standing()` filtre les unités mortes dans `turn.ts:124` et `text.ts:116`, et `canLeave` lit `match.rules.activationsPerTurn` et non `1`. Les tests qui les gardent sont vivants — mes mutations les ont fait tomber.
- **`packages/engine` n'importe toujours rien** *(`dependencies.test.ts`, 4 tests verts)*, `scripts/show-board.ts` n'a pas bougé, et `maxRange` est bien vérifié à l'installation *(`setup.ts:166`)*, ce qui rend vraie la ligne corrigée de `Docs/classes.md`.

## Ce que je recommande

Dans cet ordre.

1. **Décider ce que fait un Mur de force posé sur du terrain** *(M4)*. Soit la case retrouve ce qu'elle portait — il faut alors mémoriser le terrain remplacé —, soit c'est une règle de jeu assumée, et elle s'écrit dans `Docs/classes.md`. Dans les deux cas, un test.
2. **Écrire les tests qui manquent aux six mutations survivantes** *(M1, M2, M3, M8, m7, m8, m12)*. Le plus urgent est M1 : c'est la ligne où le défaut s'est réellement produit, et rien ne l'empêche de revenir. M2 demande en plus de **corriger le titre** du test qui prétend mesurer l'ennemi.
3. **Trancher le héros gelé en échec** *(M6)* : si « il ne peut pas partir » vaut mat quand c'est le prix de la case, il doit valoir mat quand ce sont les Chaînes de givre. Sinon, l'écrire dans `Docs/classes.md` et dans l'ADR-11.
4. **Trancher le héros téléporté et le Fou du Roi** *(M7)* : soit `heroMovedOn` est daté par `teleport`, `push` et `swapPlaces` aussi, soit `Docs/cartes-communes.md` dit « n'a pas **marché** » et non « ne s'est pas déplacé ».
5. **Corriger le piège n° 5 de la story** *(M5)* : l'affirmation « plus d'unité, plus personne à qui appliquer le changement » est fausse. Traiter la cause — un identifiant d'unité invoquée qui se réutilise après une mort *(héritée de la 3.1)* — et l'épingler.
6. **Compléter `packages/engine/src/match/index.ts`** *(M9)*, en y ajoutant du même coup les mots oubliés par la 2.9.
7. **Corriger les trois affirmations du compte rendu** qui ne résistent pas à la mesure *(m1, m2, m3)*, et **mettre les cinq titres de tests en anglais** *(m4)*.
8. Le reste des mineurs, au fil de l'eau. **Et bumper `package.json` à `0.14.0` en stageant le lot** *(m13)*.
