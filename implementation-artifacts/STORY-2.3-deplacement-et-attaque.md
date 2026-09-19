# STORY 2.3 — Déplacement et attaque

*Epic : [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md)*
*Dépend de : 2.2 (le tour, les activations qui reviennent) · 1.10 (`reachableFrom`) · 1.8 (`escapesOf`, `controlOf`)*
*Écrite le 2026-09-19.*

## Statut : ✅ **DONE** — le 2026-09-19, sa relecture étant close

## Ce qu'elle fait, en une phrase

Deux actions de plus passent par `play` : **déplacer** une unité et **attaquer** une unité ennemie. Chacune coûte **une activation**, et à zéro activation tout est refusé.

## Ce que le PRD dit

- **Une activation = déplacer ou attaquer avec une unité, héros compris.** Deux par tour, réparties librement. Le héros n'a aucun privilège : le bouger coûte une activation *(§8.2)*.
- **Une unité ne se déplace qu'une fois par tour.** Tranché par l'utilisateur le 2026-09-19 ; le PRD §5.1 disait l'inverse *(le « sprint »)* et le trait du Chasseur le supposait — les deux sont à réécrire. Bouger **puis attaquer** avec la même unité reste permis, et attaquer deux fois aussi : seul le second déplacement est interdit.
- **Un déplacement = une activation, quelle que soit la distance parcourue**, jusqu'à la vitesse de l'unité. Une unité à 2 points fait deux cases — ou une seule, si elle préfère — pour une activation. *(Précisé par l'utilisateur le 2026-09-19.)*
- **Une case trop chère pour ses points se prend seule, en payant autant d'activations qu'il faut.** Le prix se paie en entrant *(1.10, conservée le 2026-09-19)*. Le héros a **1 point** — `/move-1` sur lui, comme toute unité — donc une case nue lui coûte 1 activation et un marais 2, son tour entier ; il en ressort pour 1. Le piquier à 2 points entre dans un marais pour 1 activation, mais **pas** marais puis case nue dans le même déplacement : ce serait le sprint.
- **Le déplacement se compte en points**, et chaque unité porte sa vitesse ; le prix d'une case dépend du terrain *(§6, §3.1)*. C'est `reachableFrom`, story 1.10.
- **Le héros se déplace d'une case, dans les huit directions**, et **jamais sur une case contrôlée par l'ennemi** : l'interface refuse, elle ne punit pas *(§5, §4.3)*. C'est `escapesOf`, story 1.8.
- **Une case contrôlée est un mur pour un héros, pas pour un minion** : un minion s'y pose librement, il mourra au tour d'après *(§4.1)*.
- **Une attaque = une cible = une mort.** Pas de points de vie. Une unité tue à la portée de sa carte — la même portée que son contrôle, dans les règles de base *(§6, §6.1, §6.2)*.
- **Sauf l'armure** *(§6.1)* : une unité qui porte 1 point d'armure survit à la première attaque et perd son point ; elle est mortelle au coup suivant. On retire un jeton, on n'additionne jamais rien.
- **Ni prise par déplacement, ni riposte** : un archer tire sans bouger, une unité de mêlée frappe la case voisine **sans y aller** *(§4.1)*.
- **Le héros peut tuer une unité ennemie adjacente** *(§5)*. Le PRD repoussait après le MVP le fait de tuer *le héros adverse* directement ; **tranché le 2026-09-19 : le héros tue aussi le héros adverse à côté de lui**, et la partie s'arrête là. Un minion, lui, ne tue jamais le héros : sa menace est son contrôle, réglé en fin de tour *(2.6)*.

## Un exemple, pour fixer les idées

Le camp du bas a choisi sa couleur, il est en phase `free` avec 2 activations. Position : `e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c2:pike@lower/cross:1/move-2 d4:archer@upper/ray:4:s`.

1. `move c2 → c3` : le piquier marche d'une case — il a 2 points, il aurait pu aller jusqu'en c4 pour le même prix. Événements : `moved`, `activationsSpent { count: 1, left: 1 }`.
2. `attack c3 → d4` : l'archer est dans la croix du piquier ? Non — d4 est en diagonale. **Refusé, `outOfReach`.** L'activation n'est pas dépensée : un refus ne change rien.
3. `move c3 → d3` : **refusé, `alreadyMoved`** — le piquier a déjà bougé ce tour. Il fallait aller en c4 du premier coup, ou attendre.
4. `move e1 → e2` : le héros avance d'une case — e2 n'est pas sous le tir de l'archer, qui tire vers le sud sur la colonne d. Il reste 0 activation.
5. `attack c3 → c4` : **refusé, `notEnoughActivations`** — avant même de regarder qu'il n'y a personne en c4.

**Cet exemple se rejoue tel quel** : `npm run show-board play lower consecrate:white,move:c2:c3,attack:c3:d4,move:c3:d3,move:e1:e2,attack:c3:c4 "<la position>"` — les règles de la commande donnent 2 activations, comme le jeu.

Au tour d'après, si le piquier était allé en d3, sous le tir de l'archer — *une case contrôlée n'arrête pas un minion* —, l'archer l'aurait tué : *« celui qui est dans la portée de l'autre meurt en premier »*.

## Ce qu'on construit

Tout dans `packages/engine/src/match/`.

**Deux actions de plus :**

| Action | Ce qu'elle fait | Refusée quand |
|---|---|---|
| `move { by, from, to }` | l'unité en `from` va en `to` | pas son tour · une couleur est due · plus d'activation · pas d'unité à soi en `from` · **elle a déjà bougé ce tour** · `to` hors de portée de marche · **héros seulement :** `to` contrôlée par l'ennemi · pas assez d'activations pour une case chère |
| `attack { by, from, target }` | l'unité en `from` tue l'unité ennemie en `target` — **sans bouger** | pas son tour · une couleur est due · plus d'activation · pas d'unité à soi en `from` · rien d'ennemi en `target` · `target` hors de portée · **un minion vise le héros adverse** |

`from`, `to`, `target` sont des cases — le type `Square` du plateau, comme `Unit.square`.

**Les refus, nommés :** `notEnoughActivations` *(zéro, ou moins que ce que la case coûte)* · `notYourUnit` *(case vide, ou unité de l'autre camp)* · `alreadyMoved` · `outOfReach` *(trop loin, chemin barré, case occupée — pour marcher comme pour tuer)* · `squareIsControlled` *(le héros, et lui seul)* · `nothingToAttack` · `heroIsNotATarget` *(un minion qui vise le héros)*. Plus `notYourTurn` et `awaitingConsecration`, qui existent.

**Les événements :** `moved { side, id, from, to }` · `killed { side, id, square, by }` *(`by` : l'identifiant du tueur)* · `armorLost { side, id, square, left, by }` · `activationsSpent { side, count, left }` · et, quand la victime est le héros, `matchOver { winner, because: 'heroDied' }` — `OUTCOMES` gagne `heroDied`, la « mort du héros » du PRD §4.6, que la 2.6 réemploiera pour la sanction de fin de tour.

**L'armure.** Une unité peut porter des points d'armure, écrits dans la notation comme le reste : `e5:ogre@upper/cross:1/armor-1`. Attaquée, elle **perd un point** au lieu de mourir — événement `armorLost { side, id, square, left, by }` — et meurt à l'attaque suivante. `Unit` gagne `armor?: number` ; la notation accepte un quatrième groupe. Le plafond de 2 *(§6.1)* s'applique là où l'armure se **donne** — les cartes, Epic 3 — pas ici : la notation écrit ce qu'on lui dit.

**Ce que ça fait à l'état :** `board.moveUnit(from, to)`, `board.withoutUnit(target)` ou l'unité réécrite avec un point d'armure de moins ; `activations` diminue de ce que le coup a coûté ; après un `move`, l'identifiant de l'unité rejoint `movedThisTurn`, la liste de ce qui a bougé ce tour — vidée au début du tour suivant, avec les activations. *(Pas `moved` : c'est le nom de l'événement, et ceci est une liste — relecture, défaut 7.)* Si la victime est le héros, `over` est posé : une partie sans héros ne continue pas *(`newMatch` refuse déjà un plateau sans héros)*. Rien d'autre : ni l'échec, ni le mat, ni la mort en fin de tour ne sont regardés ici — c'est la 2.6.

**Où l'unité peut aller — deux questions déjà écrites, pas une nouvelle :**

| Qui | La question | Ce qu'elle exclut |
|---|---|---|
| un minion | `reachableFrom(unit, board)` | trop loin pour ses points, cases occupées, sol qui barre son camp |
| le héros | `escapesOf(hero, board)` | ses cases voisines occupées, barrées, **ou contrôlées par l'ennemi** |

Et pour les deux : une case voisine, libre, non barrée — non contrôlée pour le héros — qui coûte **plus que la vitesse** se prend quand même, seule, pour `⌈prix ÷ vitesse⌉` activations. `escapesOf` ne regarde pas le prix, et c'est voulu : au moment où l'on lit le mat, le défenseur a son tour entier devant lui. *(Un terrain qui coûterait plus que le héros ne peut payer en un tour — la Pourriture du Druide, coût 3 — n'existe pas encore ; le jour où il existe, `escapesOf` devra connaître le budget. Noté pour la 2.6.)*

**Ce qu'une unité peut tuer :** toute unité ennemie qui se tient dans `controlOf(unit, board)` — sa portée effective, terrain compris — **sauf le héros**. *Dans les règles de base, contrôler et tuer sont la même portée.* Le jour où une carte les sépare *(la Reine contrôle sans tuer, §6.2)*, l'unité portera une marque de plus ; ce n'est pas aujourd'hui.

**Ce que le héros peut tuer :** ce qui se tient sur l'une de ses **huit cases voisines**, minion ou héros adverse. C'est une règle du héros, comme `escapesOf` en est une : il ne porte pas de portée, il ne contrôle rien, et rien ne change dans la notation ni dans les positions de la 1.9. *(Tranché le 2026-09-19 : « les héros peuvent s'approcher l'un de l'autre, on n'est pas aux échecs » — mais celui qui vient à côté sans pouvoir frapper se fait tuer au tour d'après.)*

**L'affichage `play` apprend à enchaîner.** Aujourd'hui il joue une action sur une partie neuve — qui doit une couleur, donc où aucun déplacement ne peut passer. Il acceptera une **liste d'actions séparées par des virgules**, toutes du même camp : `consecrate:white,move:c2:c3,attack:c3:d4`. Il montre l'état d'avant, puis pour chaque action ses événements, puis l'état d'après.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Le refus vient avant la dépense** | Une action refusée ne coûte rien — c'est la règle de la 2.1, un refus ne change rien. Donc on vérifie tout, et on ne décrémente qu'après |
| **L'ordre des refus est une règle** | *(leçon de la 2.2, défaut 6)* Pour `move` : camp → phase → au moins une activation → l'unité est à moi → elle n'a pas déjà bougé → la case *(hors de portée, ou contrôlée pour le héros)* → assez d'activations pour son prix. Pour `attack` : camp → phase → au moins une activation → l'unité est à moi → un ennemi en cible → la portée → qui a le droit d'être frappé. **La portée avant la règle** : un minion qui vise le héros hors de portée reçoit `outOfReach`, comme le héros qui vise une case contrôlée trop loin — la règle ne se dit que quand le coup pourrait porter. Chaque paire voisine a son test, dans `activation.test.ts`, « what is refused before anything is looked at » |
| **Le héros se déplace avec `escapesOf`, le minion avec `reachableFrom`** | Ce sont exactement les deux règles du PRD, déjà écrites et déjà éprouvées. Écrire une troisième question serait écrire deux fois la même chose |
| **Un minion entre sur une case contrôlée** | §4.1, l'asymétrie fondatrice. C'est ce qui rend l'interposition possible |
| **Une unité ne se déplace qu'une fois par tour** | Tranché le 2026-09-19. `movedThisTurn`, la liste des identifiants qui ont bougé, vit dans l'état du camp et se vide au début du tour. Bouger puis attaquer reste permis — c'est le scénario des deux héros. **Le PRD §5.1 (le sprint) et le trait du Chasseur sont à réécrire dans le même commit** ; le trait est marqué « à revoir », pas remplacé — ce n'est pas à moi d'inventer le suivant |
| **Une case chère se prend seule** | C'est la seule règle qui tient ensemble « le héros entre dans un marais » et « pas de second déplacement ». Autoriser un chemin de plusieurs cases sur deux activations, ce serait le sprint sous un autre nom |
| **Le héros porte sa vitesse, `/move-1`, comme toute unité** | L'utilisateur : *« il a 1 point »*. La carte de classe la portera (2.4). Un héros sans vitesse écrite ne bouge pas — *ce qui n'est pas écrit n'est pas là* |
| **Personne ne bouge en tuant, héros compris** | Tranché le 2026-09-19. Une seule règle pour tout le monde ; *« occuper coûte moins cher que tuer »* ; le héros qui veut la case de sa victime paie un `move` de plus — son tour entier. Le PRD §4.3, §5, §4.2 et §11 disaient « prendre sa place » / « capturer » : **à corriger dans le même commit**, avec le commentaire de `check.ts` |
| **Le héros tue à côté de lui, héros adverse compris, et ne contrôle rien** | Tranché le 2026-09-19. Conséquence à assumer : un héros à deux cases du héros adverse, au tour de ce dernier, meurt — un pas, une frappe — sauf si la case intermédiaire est contrôlée par ses propres unités. **Le contrôle est le bouclier du héros contre l'autre héros.** Le PRD §5 *(« deuxième condition de mort — OUVERT, repoussée après le MVP »)* est à réécrire |
| **Un minion ne tue jamais le héros** | Sinon *« je te mets en échec, puis je te tue »* tient en un tour, et la menace n'est plus ni lente ni visible (PRD §11). Sa menace, c'est le contrôle ; la mort, c'est la fin de tour (2.6). Un refus nommé, `heroIsNotATarget`, plutôt qu'un `if` silencieux |
| **`killed` porte qui a tué** | Le Prêtre marquera la case où l'un des siens est mort ; la Symbiose donne de l'armure à un voisin du mort. Les deux voudront savoir *qui* et *où* — autant l'écrire dès le premier mort |
| **Une activation se dépense, et ça se dit** | `activationsSpent { count, left }` : l'interface affichera « 1 activation restante » sans recompter |

## Le piège de cette story

**Les deux questions du héros et du minion se ressemblent, et un test qui n'essaie que des cases nues ne les distingue pas.** Un héros et un minion de vitesse 1 sur un plateau vide ont les mêmes cases. Ce qui les sépare : une case **contrôlée** *(le minion y va, le héros non)* et une case qui **coûte 2** *(le minion de vitesse 1 n'y va pas)*. Chaque test de déplacement doit passer par l'une des deux, sinon échanger `escapesOf` et `reachableFrom` dans le code ne fait rien tomber.

**Et le second : `controlOf` calcule la portée sur le plateau tel qu'il est.** Un archer dont le rayon est coupé par une unité ne tue pas ce qui est derrière — c'est voulu. Mais un test qui attaque toujours la première unité sur la ligne ne le prouve pas : il en faut un où la cible est **derrière** un bloqueur, et où l'attaque est refusée.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **déplacer un minion** | `c2 → c3` avec vitesse 2 : la position d'après, `moved`, `activationsSpent { count: 1, left: 1 }` |
| **la vitesse et le terrain comptent** | une vitesse 2 fait deux cases nues pour une activation ; trois cases, ou un chemin barré, `outOfReach`. Le marais voisin, lui, se prend seul — voir plus bas |
| **le héros, une case, pas plus** | `e1 → e3` refusé `outOfReach` ; `e1 → e2` accepté pour 1 activation |
| **le héros entre dans un marais pour deux activations** | marais voisin, coût 2 : avec 2 activations, `moved` et `activationsSpent { count: 2, left: 0 }` ; avec 1 seule, `notEnoughActivations`. Il en ressort pour 1 |
| **la case chère se prend seule** | piquier à 2 points, marais puis case nue *(3)* : `outOfReach` — même avec 2 activations |
| **pas deux fois** | la même unité, deux `move` : le second est `alreadyMoved` ; `move` puis `attack` passe ; `attack` puis `attack` passe ; au tour suivant elle bouge de nouveau |
| **le héros n'entre pas sur une case contrôlée** | `squareIsControlled`, et la partie rendue est la même |
| **le minion, si** | la même case, le même archer : le minion y va |
| **le héros ne se cache pas derrière lui-même** | la case derrière lui sur la ligne de tir est refusée *(c'est `escapesOf` qui le sait ; ici on prouve que `move` la lui demande)* |
| **attaquer** | la cible disparaît du plateau, `killed { by }`, `activationsSpent` — et `activations` a baissé dans l'état |
| **hors de portée** | en diagonale d'une croix : `outOfReach` ; derrière un bloqueur sur un rayon : `outOfReach` |
| **rien à attaquer** | case vide, unité amie : `nothingToAttack` |
| **un minion ne tue pas le héros** | `heroIsNotATarget`, même adjacent, même à portée |
| **le héros tue le héros adverse** | à côté de lui : `killed`, `matchOver { because: 'heroDied' }`, `over` posé, et tout est refusé ensuite |
| **le héros tue à côté de lui, pas plus loin** | un minion à deux cases : `outOfReach` |
| **l'attaquant reste où il est** | après `attack`, `from` est toujours occupée par le tueur |
| **l'armure encaisse** | `/armor-1` : première attaque → `armorLost { left: 0 }`, l'unité est toujours là sans armure ; seconde attaque → `killed`. Avec `/armor-2` : `left: 1` |
| **l'armure s'écrit et se relit** | `e5:ogre@upper/cross:1/armor-1` se lit et se réécrit ; `/armor-0` et `/armor-x` sont refusés ; quatre groupes passent, cinq non |
| **deux activations, puis plus rien** | une action de plus que `rules.activationsPerTurn` *(3 dans les tests)* : `notEnoughActivations` |
| **pas mon unité** | case vide et unité adverse : `notYourUnit`, pour `move` et pour `attack` |
| **pendant la consécration** | `move` et `attack` : `awaitingConsecration` |
| **l'ordre des refus** | pas son tour *et* plus d'activation → `notYourTurn` ; plus d'activation *et* case vide → `notEnoughActivations` ; déjà bougé *et* case hors de portée → `alreadyMoved` |
| **le refus ne coûte rien** | après un refus, `activations` n'a pas bougé |
| **attaquer puis marcher** | la même unité frappe puis se déplace : permis. Seul le second déplacement est interdit |
| **un pas sur une case voisine prise ou barrée** | ami, ennemi, sol muré, forteresse adverse : `outOfReach`, la même partie rendue — jamais une exception du plateau |
| **les activations reviennent après** | 0 activation, `endTurn`, le tour d'après en a de nouveau `rules.activationsPerTurn` |
| **la partie d'avant ne bouge pas** | comme en 2.1 et 2.2, sur les deux actions |
| **les listes retenues mot pour mot** | `ACTIONS` gagne deux noms, `EVENTS` quatre, `REFUSALS` sept, `OUTCOMES` un |
| **l'affichage** | `play` enchaîne trois actions, l'exemple documenté marche, un refus au milieu de la liste s'affiche et la suite continue |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Échanger `escapesOf` et `reachableFrom` dans `move` fait tomber la suite.**
- **Décrémenter avant de vérifier fait tomber la suite** *(un refus qui coûte une activation)*.
- **Oublier `notEnoughActivations` fait tomber la suite** — à zéro, et pour une case chère.
- **Oublier `alreadyMoved`, ou le vider trop tard, fait tomber la suite.**
- **Laisser un piquier faire marais + case nue sur deux activations fait tomber la suite.**
- **Laisser un minion tuer le héros fait tomber la suite.**
- **Oublier de finir la partie quand le héros meurt fait tomber la suite.**
- **Déplacer l'attaquant sur la case de sa victime fait tomber la suite.**
- **Tuer une unité armurée du premier coup fait tomber la suite.**
- `Docs/commandes.md` documente la liste d'actions de `play`, et les nouvelles erreurs sont dans le tableau.

## Ce qui n'est pas dedans

- **L'échec, le mat, la mort du héros** — rien n'est regardé après un coup. Story 2.6.
- **Donner de l'armure** — aucune carte n'en confère avant l'Epic 3, et le plafond de 2 se vérifie à ce moment-là. Ici on sait seulement la **porter** et la **perdre**.
- **L'unité inerte** *(piège)* et **la créature qui vient d'arriver** *(§6 : elle n'agit pas le tour de son arrivée)* — l'une vient avec les objets de case, l'autre avec l'invocation. Toutes deux seront un refus de plus, `unitIsInert` / `unitJustArrived`, sur la même vérification.
- **Les traits de classe** — le Guerrier qui charge sur une case contrôlée, le Voleur qui échange sa place, le Chasseur dont le repli est gratuit. Story 2.5 : chacun est un crochet sur ce que cette story écrit.

## Ce qui est tranché, et ce qui reste à trancher

**Tranché le 2026-09-19, par l'utilisateur :**

- **Personne ne bouge en tuant, héros compris.** Le PRD disait les deux *(§4.1 contre §4.3, §5, §4.2, §11)* : c'est §4.1 qui reste, les autres sont à corriger.
- **Les héros peuvent se rapprocher l'un de l'autre.** Le héros ne contrôle rien. Il tue ce qui est à côté de lui — héros adverse compris, et la partie s'arrête.
- **Seuls les héros se tuent.** Un minion ne tue jamais le héros : il le **met en échec**, comme toute pièce à portée. Confirmé par l'utilisateur le 2026-09-19.

**Le marais — tranché le 2026-09-19 : la 1.10 reste.** Le prix se paie en entrant. Le héros en e4, un marais en e5 : e4 → e5 coûte **2 activations**, son tour entier ; e5 → e6 en coûte 1, comme une case nue. *(L'autre lecture — payer en sortant, un marais-piège — a été écartée.)*

**Le second déplacement — tranché le 2026-09-19 : interdit.** Une unité, héros compris, ne se déplace qu'une fois par tour. Le PRD §5.1 disait le contraire *(« n'importe quel héros peut se déplacer deux fois dans le tour »)* : réécrit. Le trait du Chasseur *(« son second déplacement du tour est gratuit s'il recule »)* ne veut plus rien dire : marqué à revoir dans le PRD, sans remplaçant. Bouger puis attaquer, et attaquer deux fois, restent permis — posé par moi, l'utilisateur ayant décrit lui-même le héros qui avance puis frappe.

**Hors de cette story, noté pour la suivante : la montagne.** *« Une unité n'est pas atteignable sur une montagne par un archer ; par contre un archer sur une montagne atteint les autres. Toutes les unités qui tapent à distance sont arrêtées par une montagne ou par une forteresse. »* Aujourd'hui un rayon s'arrête sur la forêt et la couvre ; la montagne **abrite** son occupant. C'est `coverage.ts`, pas les activations : une story à part, juste après celle-ci, et une question pour elle — un piquier adjacent (portée 1) atteint-il la montagne ?
