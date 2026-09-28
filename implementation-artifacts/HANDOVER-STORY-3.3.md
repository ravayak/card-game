# Compte rendu — STORY 3.3 · Les pièces qui ont leur propre règle

*Story : [`STORY-3.3-pieces-qui-ont-leur-regle.md`](./STORY-3.3-pieces-qui-ont-leur-regle.md) · écrit le 2026-09-27, avant toute relecture.*

## Statut : ✅ **DONE** — relecture close le 2026-09-28, les 20 constats traités

**État final mesuré** *(après corrections)* : `npm test` **1014 tests, 1014 passent** · `npm run coverage` **100 %** *(1657/1657 · 1066/1066 · 274/274 · 1444/1444)* · les deux `typecheck` à **0 erreur**.

Ce que la relecture a coûté est en bas, section **« La relecture, et ce qu'elle a coûté »**. Les sections écrites avant les corrections sont corrigées sur place, chaque correction signalée — aucun chiffre périmé n'est laissé tel quel.

## En une phrase

Trois pièces se jouent avec **un mot imprimé sur leur carte** que le moteur lit : l'Éclaireur ne tient aucune case le tour où il a marché, le Cavalier avance tout droit en sautant ce qui gêne, et l'Escorte avance avec son héros quand le joueur le décide.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/engine/src/board/board.ts` | Les trois mots sur `Unit` — `moves`, `controlsNothingAfterMoving`, `followsHero` — et les deux façons de se déplacer, `WALKS` et `IN_LINE` |
| `packages/engine/src/board/movement.ts` | `inLine()` — une direction, tout droit, jusqu'à sa vitesse, et rien en chemin ne l'arrête |
| `packages/engine/src/board/movement.test.ts` | 8 tests de plus : les vingt-quatre arrivées, le saut, le coude interdit, le bord du plateau |
| `packages/engine/src/board/notation.ts` | Trois mots de plus dans une position : `/line`, `/nothing-after-moving`, `/follows` — lus **et** réécrits |
| `packages/engine/src/board/notation.test.ts` | 4 tests : lus un par un, absents quand on ne les écrit pas, réécrits dans un ordre unique, refusés en double |
| `packages/engine/src/cards/card.ts` | Ce qu'une carte imprime : les trois mots sur `UnitTemplate` |
| `packages/engine/src/match/in-force.ts` | L'Éclaireur : le plateau en vigueur lui retire sa portée s'il a marché |
| `packages/engine/src/match/in-force.test.ts` | 7 tests : il tient, il marche, il ne tient plus, y compris pendant tout le tour d'en face ; le mat qu'il ne fait pas ; invoqué, il tient |
| `packages/engine/src/match/action.ts` | `move { from, to, bring? }` et le type `Follow` |
| `packages/engine/src/match/activation.ts` | `following()` — les Escortes emmenées, vérifiées **avant** que rien ne soit écrit |
| `packages/engine/src/match/activation.test.ts` | 12 tests : le Cavalier par la porte d'entrée, l'Escorte sous tous ses angles, et la case de fuite qu'elle referme |
| `packages/engine/src/match/event.ts` · `text.ts` | `followed` et `cannotFollow`, avec leur phrase |
| `packages/engine/src/match/spell.ts` | Une invocation porte les trois mots de sa carte |
| `scripts/board-views.ts` · ses deux tests | `move:e1:e2:d2-d3` — les Escortes dans la commande ; 51<sup>e</sup> message d'erreur documenté |
| `Docs/commandes.md` · `Docs/PRD.md` · `Docs/cartes-communes.md` · `.claude/rules/language.md` | Voir « Ce qui a été écrit dans les documents » |

## Les mesures annoncées

Prises **en dernier**, après la dernière modification.

| Commande | À la livraison | **Après les corrections de la relecture** |
|---|---|---|
| `npm test` | 1002 tests, 1002 passent | **1014 tests, 1014 passent**, 30 fichiers |
| `npm run coverage` | 100 % — 1649 · 1056 · 273 · 1439 | **100 %** — 1657/1657 instructions · 1066/1066 branches · 274/274 fonctions · 1444/1444 lignes |
| `npm run typecheck` | 0 erreur | **0 erreur** |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** |

La suite en comptait **966** avant la story, qui en ajoute donc **48**. Ventilation, relue fichier par fichier avec `npx vitest run --reporter=json` des deux côtés :

| Fichier | Avant → après |
|---|---|
| `board/movement.test.ts` | 27 → **37** *(+10)* |
| `board/notation.test.ts` | 78 → **82** *(+4)* |
| `match/activation.test.ts` | 53 → **74** *(+21)* |
| `match/in-force.test.ts` | 22 → **30** *(+8)* |
| `scripts/board-views.test.ts` | 97 → **99** *(+2)* |
| `scripts/documented-errors.test.ts` | 67 → **70** *(+3)* |

⚠️ **Cette ventilation était fausse sur trois lignes** dans la première version de ce document *(constat 11)* : `activation.test.ts` annonçait +12 pour +13, `board-views.test.ts` +2 pour +1, et les trois tests de `documented-errors.test.ts` étaient décrits comme « des assertions ajoutées à des tests existants ». Les chiffres ci-dessus sont ceux de la suite finale, mesurés, pas comptés.

## Les mutations rejouées

Vingt, chacune appliquée par copie de sauvegarde *(jamais par `git`)*, la suite lancée, la mutation retirée. **Ces chiffres sont ceux mesurés sur la suite finale** ; ceux de la première version de ce document étaient faux sur quatre lignes *(constat 8)*.

| Mutation | Tests tombés |
|---|---|
| Le Cavalier marche comme tout le monde *(le mot `line` ignoré)* | **6** |
| Il s'arrête sur ce qui est en chemin | **11** |
| Il atterrit sur n'importe qui et n'importe quoi | **3** |
| La liste des façons de se déplacer est réduite à une seule | **1** |
| L'Éclaireur tient ses cases quand même | **3** |
| L'Éclaireur ne tient jamais rien, même immobile | **3** |
| Le Héraut reprend « elle a marché » au lieu d'offrir un pas | **1** |
| Une Escorte suit d'office, sans que le joueur le demande | **11** |
| Une Escorte dépense son propre pas *(elle pourrait marcher deux fois)* | **2** |
| N'importe quelle unité peut suivre, Escorte ou non | **2** |
| Une Escorte suit depuis n'importe où | **1** |
| Une Escorte atterrit n'importe où | **1** |
| Le sol ne barre plus une Escorte | **1** |
| Une Escorte qui a déjà marché suit quand même | **1** |
| Une Escorte inerte suit | **1** |
| Une Escorte gelée suit | **1** |
| Une Escorte suit un échange de place | **1** |
| Un minion est escorté comme un héros | **1** |
| Le pas offert n'est jamais dépensé | **2** |
| Le Cavalier atterrit sur un corps *(la garde d'arrivée retirée)* | **3** |

## Ce que j'ai vérifié moi-même, et comment

- **Les deux commandes, lancées pour de vrai.** `npm run show-board reach d4 "d4:rider@lower/move-3/line d5:pike@lower/move-1 d6:orc@upper …"` : le dessin montre `d7` atteignable alors que `d5` et `d6` sont occupées, et rien à côté des lignes. `npm run show-board play lower consecrate:white,move:e1:e2:d2-d3 "…"` : `escort follows lower's hero from d2 to d3 — free`, et **une seule** activation dépensée. Les deux sorties collées dans `Docs/commandes.md` viennent du terminal.
- **Le mat que l'Éclaireur ne fait pas, monté à la main.** Le héros du haut en `d8` entre ses propres piquiers, l'archer du bas qui tient la colonne `d`, un piquier qui ferme `c7` : **`e7` est la dernière case**. Un Éclaireur qui vient d'y arriver ne la ferme pas → pas de mat. La **même position, la même case, avec une unité qui n'imprime pas le mot** → mat. C'est le test le plus utile de la story.
- **L'aller-retour de la notation.** `d4:all@lower/cross:1/move-2/line/nothing-after-moving/follows/armor-1/hero` se relit et se réécrit à l'identique, et la même position écrite dans un autre ordre donne la même ligne. Donc plus aucune de ces trois caractéristiques ne se perd en écrivant un plateau — ce que la 3.2 avait laissé en dette pour `gives`.
- **Aucun comportement n'est branché sur un nom de pièce.** Le moteur lit `followsHero`, `moves` et `controlsNothingAfterMoving`, jamais un identifiant de carte.
  ⚠️ **Formulation corrigée le 2026-09-28** *(constat 18)*. Ce document affirmait que *« `rider`, `scout`, `escort` n'apparaissent dans aucun fichier de production du moteur »* : **c'est faux**. Un `grep` en compte **onze** — neuf dans `activation.ts`, deux dans `notation.ts` — mais ce sont des **noms de variables locales** *(`const escort = …`)*, pas des identifiants de cartes. Le fond tient, la phrase était plus forte que la vérité.

## Les écarts par rapport à la story

1. **Le Pavois est sorti de la story en cours de route** *(ta décision du 2026-09-27)*. Sa règle *« il ne peut pas être tué par un tir »* est remplacée par **3 d'armure**, qui existe depuis la 2.3 : aucune ligne de code. Le plafond du PRD §6.2 passe de 2 à 3.
2. **Le Cavalier n'est pas celui des échecs** *(ta décision du 2026-09-27)*. La story, dans sa première version, décrivait un saut de cavalier — parce que `Docs/cartes-communes.md` et le PRD écrivaient tous les deux *« saut de cavalier »*. La vraie règle n'avait **jamais été écrite** ; elle l'est maintenant, dans les deux documents, et la story a été réécrite avec.
3. **La notation apprend trois mots, ce que la story ne demandait pas.** Sans ça, un Cavalier ne pouvait pas apparaître dans une position, donc ni dans `show-board reach`, ni dans un test lisible — et un plateau qui porte ces pièces se réécrivait en les perdant. C'est aussi ce qui comble la dette déclarée à la 3.2 *(l'écart 4 de son compte rendu)* pour les mots de cette story ; **`gives` reste hors notation**, donc un Banneret ne survit toujours pas à un aller-retour texte.
4. **Le refus s'appelle `cannotFollow`, un seul nom pour six causes** — la case occupée, le sol qui barre, la case trop loin du héros, l'Escorte trop loin avant le pas, une unité qui n'est pas une Escorte, et un minion qu'on prétend escorter. Six noms auraient été plus précis ; un seul dit ce que le joueur a besoin de savoir *(« cette Escorte ne peut pas suivre là »)*, et l'écran sait déjà quelles cases sont ouvertes.
5. **Une vérification redondante retirée pendant les mutations.** `inLine` demandait *« la case est-elle vide ? »* **et** *« le sol la barre-t-il ? »*. Or `board.blocksMovement(side)` porte déjà les corps : la première question ne servait à rien, et une mutation qui la supprimait ne faisait tomber aucun test. Il n'en reste qu'une, et la supprimer fait tomber deux tests.

## Ce sur quoi je demandais au relecteur d'insister — et ce qu'il a trouvé

*Écrit avant la relecture. Les réponses sont ajoutées en italique.*

1. **`following()` dans `activation.ts`.** Elle vérifie tout **avant** d'écrire, et rend un nom de refus dès la première Escorte fautive : l'action entière est refusée, jamais à moitié jouée. Le test le dit *(le héros n'a pas bougé non plus)*, mais c'est l'endroit où une erreur coûterait le plus cher.
   *→ Le doute était le bon endroit, et la réponse était fausse : elle ne vérifiait ni `movedThisTurn`, ni `inert`, ni `frozen`, et elle **lisait un plateau en écrivant dans un autre** — d'où le plantage. Quatre défauts, tous dans cette fonction.*
2. **`board.blocksMovement(side)` porte-t-il vraiment les corps ?** Tout `inLine` et tout le contrôle des Escortes reposent là-dessus *(écart 5)*. Je l'ai lu dans `board.ts` — `movementMasks(occupied, terrain)` — mais si je me trompe, deux règles sautent d'un coup.
   *→ Oui, confirmé ligne par ligne par le relecteur. Et la conséquence que j'avais tirée pour `inLine` valait aussi pour `following()`, où j'avais laissé la garde inutile *(constat 9)*.*
3. **L'Éclaireur et l'ordre du pliage.** Il perd sa portée au même endroit que la Dissipation *(`inForce`)*, et les deux se cumulent sans se gêner. Un test dit qu'il tient de nouveau au début de son tour suivant ; aucun ne dit ce qui se passe si la Dissipation lui est jouée dessus **en plus**. C'est probablement sans conséquence — les deux disent la même chose — mais je ne l'ai pas éprouvé.
   *→ Sans conséquence, confirmé. Mais la vraie faille était à côté, et je ne l'avais pas vue : **le Héraut** rendait ses cases à un Éclaireur qui avait marché *(constat 7)*.*
4. **Le Cavalier et la boue.** Il paie le prix de la case qu'il quitte, comme tout le monde : un test le dit. C'était mon choix, signalé dans la story ; si ce n'est pas le bon, c'est une ligne à changer.
5. **Le pas gratuit et `alreadyMoved`.** Une Escorte qui a suivi est inscrite dans `movedThisTurn` : elle ne marche pas deux fois. Vérifie que ça ne l'empêche pas de **frapper** — attaquer n'est pas marcher, et rien ne devrait le lui interdire. Je n'ai pas écrit ce test.
   *→ Elle frappe bien, et le test est écrit. Mais je doutais du mauvais côté : le vrai trou était qu'elle pouvait **marcher** deux fois.*
6. **`move:e1:e2:d2-d3` dans la commande.** Le tiret sépare les deux cases d'une Escorte alors qu'il sert déjà de séparateur à `move-3` et `armor-1` dans les positions. Les deux ne se croisent jamais *(l'un est dans une action, l'autre dans une position)*, mais c'est un choix à relire.

## Ce qui n'a pas été fait

- **La Reine** — son pouvoir est invalidé depuis le 2026-09-26 ; il n'y a rien à coder avant qu'il soit écrit.
- **Le Confesseur, le Chambellan, le Héraut** — une huitième action, *« utiliser le pouvoir d'une pièce »* : leur propre story.
- **Le Piège** — la troisième couche du plateau : sa propre story.
- **`gives` dans la notation** *(écart 3)* — la dette de la 3.2 n'est comblée que pour les trois mots de celle-ci.
- **Une Escorte qui frappe après avoir suivi** *(point 5 ci-dessus)* — non éprouvé.

## La relecture, et ce qu'elle a coûté

*Rapport : [`REVIEW-STORY-3.3.md`](./REVIEW-STORY-3.3.md) — verdict ❌ **non conforme** : 4 bloquants, 7 majeurs, 9 mineurs. Tous traités le 2026-09-28.*

### L'Escorte n'était pas finie — les quatre bloquants

| # | Ce qui était faux | Ce qui a été fait |
|---|---|---|
| **1** | Une Escorte **marchait deux fois** dans le tour : elle bouge seule, puis le héros l'emmène. Un seul ordre était gardé | `following()` demande maintenant *« a-t-elle déjà eu son pas ? »*, comme `move` le demande pour n'importe qui |
| **2** | Elle **suivait l'échange de place du Voleur**, que la story et `Docs/cartes-communes.md` interdisent — et le commentaire du code affirmait le contraire de ce que le code faisait | `move()` sait si le pas est un échange, et le passe à `following()`, qui refuse. Le commentaire dit maintenant la vérité : un échange passe par cette même action, une téléportation n'y passe jamais |
| **3** | Deux lignes qui nommaient **la même Escorte faisaient planter le moteur** : l'Escorte était lue sur le plateau d'avant et déplacée dans celui d'après, donc la seconde ligne partait d'une case vidée et `moveUnit` levait une erreur qui traversait `play()` | Elle est lue sur le plateau **où les pas déjà pris sont écrits** : la case est vide, c'est un refus, et plus une erreur. La discipline « on refuse, on ne lève jamais » est rétablie |
| **4** | **Trois tests promis manquaient** : les mots retenus, l'Escorte et la téléportation, le Cavalier dans `show-board` | Les trois sont écrits. `MOVE_KINDS` est épinglé en clair *(le réduire fait tomber 1 test)*, la téléportation laisse l'Escorte sur place, et la sortie de `show-board reach` est épinglée **entière** — c'est celle que `Docs/commandes.md` montre |

### Les sept majeurs

| # | Ce qui était faux | Ce qui a été fait |
|---|---|---|
| **5 · 6** | Une Escorte **inerte** *(invoquée ce tour)* ou **gelée** suivait quand même, alors que déplacée seule elle est refusée | Suivre est marcher : les deux refus qui arrêtent un pas arrêtent aussi un suivi |
| **7** | **Le Héraut rendait ses cases à un Éclaireur qui avait marché.** `movedThisTurn` voulait dire deux choses à la fois : *« elle a marché »* et *« elle peut encore marcher »* | **Deux faits, deux listes.** `movedThisTurn` dit *« elle a marché »* et n'est jamais défait ; `mayWalkAgain` dit *« on lui a offert un pas »*, et ce pas se **dépense** quand elle marche. L'Éclaireur lit le premier, le refus `alreadyMoved` lit les deux |
| **8 · 11** | Quatre des treize chiffres de mutation étaient faux, et la ventilation par fichier l'était sur trois lignes | Les vingt mutations rejouées et mesurées, la ventilation reprise des deux côtés *(voir plus haut)* |
| **9** | Une garde **inutile** dans `following()` : demander *« la case est-elle occupée ? »* alors que `blocksMovement` porte déjà les corps. La retirer ne faisait tomber aucun test — c'est exactement le défaut que j'avais dit avoir retiré de `inLine` | Une seule question, comme dans `inLine`. La retirer fait tomber 1 test |
| **10** | **Les deux `index.ts` n'exposaient rien du domaine neuf** — le constat 9 de la relecture 3.2, refait à l'identique | `board/index.ts` expose `WALKS`, `IN_LINE`, `MOVE_KINDS`, `MoveKind` ; `match/index.ts` expose `Follow`, `FOLLOWED`, `CANNOT_FOLLOW`, `walkedAlready` |

### Les neuf mineurs

| # | Ce qui a été fait |
|---|---|
| 12 | Le commentaire disait « vingt-et-une cases » au-dessus d'une liste de vingt-quatre : corrigé |
| 13 | `Docs/commandes.md` montrait un dessin **abrégé** sans le dire. La sortie du Cavalier y est maintenant **entière** — ligne `position:` et légende comprises — et un test l'épingle |
| 14 | `Docs/cartes-communes.md` se contredisait sur l'Escorte : *« aucune autonomie — jamais activable seule »* dans sa colonne, *« elle rattrape par une activation »* dans ma note. **Tranché le 2026-09-28** : elle **marche d'une case, comme le héros**, et elle **frappe** normalement. La colonne « Dépl. » disait *(avec le héros)*, elle dit **1** ; la mention *« aucune autonomie »* est retirée, et sa vraie faiblesse reste écrite — son corps ferme une case de fuite de son héros |
| 15 | Un héros qui imprimerait `line` marcherait quand même d'une case — son chemin ne passe pas par `reachableFrom`. C'est écrit dans le code **et** épinglé par un test |
| 16 | Un bloc de tests s'appelait *« and the mate »* sans lire aucun mat : il s'appelle maintenant *« and its own hero's escape squares »*, ce qu'il mesure |
| 17 | Les deux moitiés du test du mat de l'Éclaireur diffèrent maintenant **par le mot imprimé et par rien d'autre** — même nom d'unité des deux côtés |
| 18 | La phrase sur le `grep` des noms de pièces, corrigée sur place *(voir plus haut)* |
| 19 | Le bump `0.14.0` → `0.15.0` s'applique **au moment de stager**, jamais avant |
| 20 | Le test que je déclarais ne pas avoir écrit — une Escorte qui **frappe** après avoir suivi — est écrit : elle frappe, et c'est le bon comportement |

### Ce qui a été tranché après la relecture

**L'Escorte marche d'une case, comme le héros, et elle frappe comme n'importe qui** *(2026-09-28)*. Aucune ligne de moteur à changer : la vitesse est une donnée imprimée sur la carte. Ce qui a changé, c'est la carte — sa colonne « Dépl. » passe de *(avec le héros)* à **1** — et les Escortes des tests, qui portent maintenant `move-1` comme leur carte. Le pas gratuit derrière le héros reste ce qu'il était, en plus de son pas à elle.

## Ce qui a été écrit dans les documents

| Document | Ce qui y a été ajouté |
|---|---|
| `.claude/rules/language.md` | Sept entrées : `moves` · `IN_LINE` *(et `/line`)* · `controlsNothingAfterMoving` *(et `/nothing-after-moving`)* · `followsHero` *(et `/follows`)* · `bring`/`Follow` · `followed` · `cannotFollow`, plus `cannotFollow` dans la liste des refus *(vingt)* |
| `Docs/PRD.md` | §6.1 : le plafond d'armure passe à **3**, et un coup ne retire pas forcément un seul jeton. §6.2 : le Cavalier avance **en ligne droite, jusqu'à 3 cases**, et saute ce qui est en chemin |
| `Docs/cartes-communes.md` | Le **Pavois** : 3 d'armure, mêlée comme tir. Le **Cavalier** : sa vraie règle. L'**Escorte** : le joueur la place lui-même sur une case libre à côté du héros, et une case contrôlée lui reste ouverte |
| `Docs/commandes.md` | **Le Cavalier saute** — `reach` avec son dessin et les quatre choses à y lire. **Une Escorte qui suit son héros** — la syntaxe `move:e1:e2:d2-d3` et sa sortie. Le 51<sup>e</sup> message d'erreur |
| `STORY-3.3` | Réécrite deux fois pendant la discussion : le Pavois sorti, le Cavalier corrigé, l'Escorte tranchée |
