# `npm run show-board` — poser une question sur une position

**On décrit un plateau sur la ligne de commande, et la commande le dessine en répondant à une question** : quelles cases cet archer tient-il ? où ce héros peut-il fuir ? jusqu'où ce piquier peut-il marcher ?

Elle ne garde rien. Chaque commande fabrique le plateau à partir de ce qu'on a tapé, répond, puis oublie tout. Pour jouer une partie qui continue d'une commande à l'autre, c'est [`npm run match`](match.md).

## Sommaire

- [Comment on écrit la commande](#comment-on-écrit-la-commande)
- [Les affichages qui ne demandent aucune position](#les-affichages-qui-ne-demandent-aucune-position)
- [Écrire une position](#écrire-une-position)
  - [Lire la sortie](#lire-la-sortie)
  - [Une case](#une-case)
  - [Une unité : `case:nom@camp`](#une-unité--casenomcamp)
  - [Les deux camps : `lower` et `upper`](#les-deux-camps--lower-et-upper)
  - [Du terrain : une case sans `@`](#du-terrain--une-case-sans-)
  - [Les règles d'écriture](#les-règles-décriture)
- [Trois questions sur une position](#trois-questions-sur-une-position)
- [Les cases qu'une forme atteint — `coverage`](#les-cases-quune-forme-atteint--coverage)
  - [Les huit directions](#les-huit-directions)
  - [Les six formes](#les-six-formes)
  - [Un exemple complet](#un-exemple-complet)
  - [Un tir s'arrête sur la première unité, et l'atteint](#un-tir-sarrête-sur-la-première-unité-et-latteint)
  - [Une forêt arrête le tir avant elle](#une-forêt-arrête-le-tir-avant-elle)
- [Les cases qu'une unité tient — `control`](#les-cases-quune-unité-tient--control)
- [Les cases où une unité peut marcher — `reach`](#les-cases-où-une-unité-peut-marcher--reach)
  - [Le Cavalier passe par-dessus les pièces — `line`](#le-cavalier-passe-par-dessus-les-pièces--line)
- [Les cases où le héros peut fuir — `escapes`](#les-cases-où-le-héros-peut-fuir--escapes)
  - [Acculé : aucune case pour fuir, sans être en échec](#acculé--aucune-case-pour-fuir-sans-être-en-échec)
  - [Une Escorte laisse passer son héros](#une-escorte-laisse-passer-son-héros)
  - [La classe du héros change les cases où il peut fuir](#la-classe-du-héros-change-les-cases-où-il-peut-fuir)
- [Les cases où un camp déploie — `homeZone`](#les-cases-où-un-camp-déploie--homezone)
- [Jouer des actions sur une partie — `play`](#jouer-des-actions-sur-une-partie--play)
  - [Le début d'un tour attend des réponses](#le-début-dun-tour-attend-des-réponses)
  - [Les dix actions](#les-dix-actions)
  - [Les cartes et les réglages de cette commande](#les-cartes-et-les-réglages-de-cette-commande)
  - [Une partie complète, ligne par ligne](#une-partie-complète-ligne-par-ligne)
  - [Une seule action par tour](#une-seule-action-par-tour)
  - [Une case difficile à quitter retient l'unité plusieurs tours](#une-case-difficile-à-quitter-retient-lunité-plusieurs-tours)
  - [Un refus n'est pas une erreur](#un-refus-nest-pas-une-erreur)
  - [Tourner un tireur](#tourner-un-tireur)
  - [Jouer une carte](#jouer-une-carte)
  - [Une carte dont l'effet dure](#une-carte-dont-leffet-dure)
  - [Une Escorte qui suit son héros](#une-escorte-qui-suit-son-héros)
  - [La fin du tour : le mat, la mort du héros, le héros acculé](#la-fin-du-tour--le-mat-la-mort-du-héros-le-héros-acculé)
  - [D'autres règles qu'on peut observer avec `play`](#dautres-règles-quon-peut-observer-avec-play)
- [Le déploiement, avant le premier tour — `setup`](#le-déploiement-avant-le-premier-tour--setup)
- [Tous les messages d'erreur](#tous-les-messages-derreur)

## Comment on écrit la commande

Le premier mot après `show-board` dit **ce qu'on veut voir**. Les mots suivants dépendent de ce choix.

```
npm run show-board  occupied  "h5:hero@upper"
                    └──────┘  └─────────────┘
                    ce qu'on   ce dont cet affichage
                    veut voir  a besoin
```

Il y a **seize affichages** : `numbers`, `names`, `set`, `neighbors`, `between`, `ray`, `occupied`, `movement`, `homeZone`, `sight`, `coverage`, `control`, `reach`, `escapes`, `play`, `setup`. Sans premier mot, on obtient `numbers`.

| Affichage | Ce qu'on tape | Ce qu'il montre |
|---|---|---|
| `numbers` | `npm run show-board numbers` | le numéro de chaque case, de 0 à 63 |
| `names` | `npm run show-board names` | le nom de chaque case, de `a1` à `h8` |
| `set` | `npm run show-board set <cases>` | les cases données, séparées par des virgules, marquées d'une croix |
| `neighbors` | `npm run show-board neighbors <case>` | les cases qui touchent celle-là : 8 au milieu du plateau, 3 dans un coin |
| `between` | `npm run show-board between <a> <b>` | les cases situées entre deux cases alignées |
| `ray` | `npm run show-board ray <a> <b>` | toute la ligne qui passe par deux cases, d'un bord à l'autre |
| `occupied` | `npm run show-board occupied "<position>"` | les cases où se tient une unité |
| `movement` | `npm run show-board movement <camp> "<position>"` | les cases où ce camp ne peut pas marcher |
| `homeZone` | `npm run show-board homeZone <camp>` | les cases où ce camp pose ses pièces avant la partie |
| `sight` | `npm run show-board sight "<position>"` | les cases qui arrêtent un tir |
| `coverage` | `npm run show-board coverage <case> <forme:portée[:direction]> "<position>"` | les cases qu'une forme atteint depuis cette case |
| `control` | `npm run show-board control <case> "<position>"` | les cases que l'unité posée sur cette case tient |
| `reach` | `npm run show-board reach <case> "<position>"` | les cases où l'unité posée sur cette case peut marcher |
| `escapes` | `npm run show-board escapes <case> "<position>"` | les cases où le héros posé sur cette case peut fuir, et s'il est en échec |
| `play` | `npm run show-board play <camp> <action,action,…> "<position>"` | une partie qui commence sur cette position, les actions jouées l'une après l'autre, et ce qui s'est passé |
| `setup` | `npm run show-board setup "<camp bas>" "<camp haut>"` | le déploiement : ce que chaque camp achète, pose, garde et remet, puis le camp qui commence |

**Chaque affichage attend un nombre précis de mots.** Un mot de trop ou de moins donne un message d'erreur et le **code de sortie 1**.

Dans ses messages, la commande appelle un affichage une **view**, le mot anglais :

```
unknown view: zzz                            ← cet affichage n'existe pas
the "set" view takes 1 argument, got 0       ← cet affichage attend un mot, il n'en a reçu aucun
```

*(Tout ce que la commande affiche est en anglais : c'est un outil de développement, et il parle la langue du code — voir [`.claude/rules/language.md`](../../.claude/rules/language.md).)*

## Les affichages qui ne demandent aucune position

Ces six affichages ne parlent que de géométrie, sur un plateau vide.

`numbers` — le numéro que le moteur donne à chaque case, de `a1` = 0 à `h8` = 63 :

```bash
npm run show-board numbers
```

```
     a  b  c  d  e  f  g  h
 8  56 57 58 59 60 61 62 63
 7  48 49 50 51 52 53 54 55
 6  40 41 42 43 44 45 46 47
 5  32 33 34 35 36 37 38 39
 4  24 25 26 27 28 29 30 31
 3  16 17 18 19 20 21 22 23
 2   8  9 10 11 12 13 14 15
 1   0  1  2  3  4  5  6  7
```

`names` — la même grille, avec le nom de chaque case comme aux échecs.

`set <cases>` — marque d'une croix `×` les cases qu'on donne, séparées par des virgules. Sert à voir un groupe de cases :

```bash
npm run show-board set h4,h5,h6
```

```
     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  .  .  ×
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .
```

`neighbors <case>` — les cases qui touchent celle qu'on donne. La case donnée est marquée `⊙`, ses voisines `×`. On y voit pourquoi un héros coincé contre un bord est vite perdu : il a moins de cases où fuir.

```bash
npm run show-board neighbors d4
npm run show-board neighbors a1
```

Les deux grilles côte à côte, coupées — **8 voisines au milieu, 3 dans un coin** :

```
     a  b  c  d  e  f  g  h                     a  b  c  d  e  f  g  h
 5   .  .  ×  ×  ×  .  .  .                 3   .  .  .  .  .  .  .  .
 4   .  .  ×  ⊙  ×  .  .  .                 2   ×  ×  .  .  .  .  .  .
 3   .  .  ×  ×  ×  .  .  .                 1   ⊙  ×  .  .  .  .  .  .
```

`between <a> <b>` — les cases situées entre deux cases alignées, sans les deux cases elles-mêmes : ce sont les cases où une pièce peut s'interposer. Les deux extrémités sont marquées `⊙`.

```bash
npm run show-board between h1 h5
```

```
     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  ⊙
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ×
 1   .  .  .  .  .  .  .  ⊙
```

`ray <a> <b>` — toute la ligne qui passe par les deux cases, jusqu'aux bords du plateau.

Si les deux cases **ne sont pas alignées**, `between` et `ray` dessinent une grille vide et sortent en **code 0**. Ce n'est pas une erreur : la réponse est « aucune ligne ne relie ces deux cases ».

## Écrire une position

> **Il n'y a pas de partie en cours.** `show-board` n'observe rien : le plateau, c'est ce qu'on écrit entre guillemets, et rien d'autre.
>
> ```
> "e4:blocks-all"        ← un plateau vide, avec un mur sur e4
> "h5:hero@upper"        ← un plateau vide, avec une unité sur h5
> ""                     ← un plateau vide
> ```
>
> Si la grille montre un mur sur e4, c'est parce qu'on vient de l'y mettre en tapant `e4:blocks-all`.

Tous les affichages qui finissent par `"<position>"` dans le tableau ci-dessus attendent une position : `occupied`, `movement`, `sight`, `coverage`, `control`, `reach`, `escapes` et `play`. Elle s'écrit **sur une seule ligne, entre guillemets**, de la même façon pour tous.

Les exemples de cette partie sont des commandes complètes, et chaque sortie est copiée du terminal.

### Lire la sortie

```bash
npm run show-board occupied "h5:hero@upper f5:melee@lower h2:archer@lower"
```

```
occupied — which squares hold a unit?

position: h2:archer@lower f5:melee@lower h5:hero@upper

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  U  .  U
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  U
 1   .  .  .  .  .  .  .  .

  U  yes — a unit is here, and a unit is here
  .  no — the square is empty
```

De haut en bas :

1. **La question posée** : *quelles cases portent une unité ?* Toute la grille répond à cette question.
2. **La position**, telle que la commande l'a comprise et réécrite dans son ordre à elle : le terrain d'abord, puis les unités, case par case. Si un mot qu'on a tapé n'y figure pas, c'est qu'il n'a pas été compris comme on le pensait.
3. **La grille.**
4. **La légende**, qui ne liste que les symboles présents sur la grille.

Chaque case porte **un seul caractère, qui dit deux choses** : si la case répond oui à la question, et ce qu'il y a dessus.

**Majuscule : oui. Minuscule ou point : non.**

| Caractère | La réponse | Ce qu'il y a sur la case |
|---|---|---|
| `×` | **oui** | rien |
| `U` | **oui** | une unité |
| `T` | **oui** | du terrain |
| `.` | non | rien |
| `u` | non | une unité |
| `t` | non | du terrain |
| `⊙` | — | la case sur laquelle on pose la question |

Comme aucun des deux renseignements ne cache l'autre, on distingue « la réponse est non » de « il n'y a rien ». On voit par exemple qu'un tir s'est arrêté sur une unité.

`×` est rare : il faut une case **vide** qui réponde oui. `occupied`, `movement` et `sight` parlent toujours de quelque chose qui est sur la case ; leurs oui sont donc des `U` ou des `T`.

### Une case

`h5`, `f5`, `h2` : le nom de la case, comme aux échecs. Une **lettre de colonne** de `a` à `h`, puis un **chiffre de rangée** de `1` à `8`, en minuscules. `a1` est en bas à gauche, `h8` en haut à droite.

### Une unité : `case:nom@camp`

```
h5:hero@upper
│  │    │
│  │    └─ le camp : lower ou upper
│  └────── le nom : celui qu'on veut
└───────── la case
```

**Le nom est libre.** `hero`, `archer`, `melee`, `u1` : la commande ne sait pas ce qu'est un archer. Le nom sert seulement à reconnaître l'unité d'une ligne à l'autre. Deux unités ne peuvent pas porter le même nom.

*(Un nom contient des lettres, des chiffres, des points, des tirets et des tirets bas, et commence par une lettre ou un chiffre.)*

Le nom ne dit pas ce que l'unité sait faire. On l'écrit ensuite, en morceaux séparés par des `/`. Chaque morceau est facultatif, s'écrit une seule fois, et peut venir dans n'importe quel ordre. La commande les réécrit toujours dans le même ordre.

#### Les cases qu'elle atteint : `forme:portée` ou `forme:portée:direction`

```
d1:archer@lower/ray:4:n      une ligne droite de 4 cases, vers le nord
d4:pike@lower/cross:1        les quatre cases qui la touchent par un côté
h5:hero@upper                rien : cette unité n'atteint aucune case
```

Les formes et les directions sont décrites plus bas, à [`coverage`](#les-six-formes).

#### Jusqu'où elle marche : `move-<points>`

```
d4:pike@lower/cross:1/move-3   il atteint ses 4 voisines, et il marche avec 3 points
d4:pike@lower/move-3           il marche, et n'atteint aucune case
d4:tower@lower/cross:1         sans move- : elle ne bouge pas
```

**Ce n'est pas un nombre de cases, c'est un nombre de points à dépenser.** Quitter une case coûte 1 point, ou plus pour certains terrains : `cost-2` pour un marais. Avec 3 points, une unité va trois cases plus loin sur un sol nu, mais seulement deux si elle passe par un marais. L'affichage [`reach`](#les-cases-où-une-unité-peut-marcher--reach) le montre.

On écrit `move-3`, et pas `3` tout seul : dans `d4:pike@lower/cross:1/3`, on ne saurait pas si le `3` est une portée ou des points.

#### L'armure qu'elle porte : `armor-<nombre>`

Une attaque tue une unité, sauf si elle porte de l'armure : elle perd alors un jeton d'armure, et survit *(`Docs/PRD.md` §6.1)*.

```
e5:ogre@upper/cross:1/armor-1    survit à la première attaque, meurt à la deuxième
e5:ogre@upper/armor-2            survit à deux attaques
```

Une unité sans armure s'écrit sans ce morceau. Quand elle perd son dernier jeton, la commande retire le morceau. `armor-0` est refusé.

#### Comment elle se déplace, et ce qu'elle fait pour son héros

| Le morceau | Ce qu'il veut dire | La carte qui le porte |
|---|---|---|
| `line` | elle avance en ligne droite et passe par-dessus ce qui est sur son chemin — voir [`reach`](#le-cavalier-passe-par-dessus-les-pièces--line) | le Cavalier |
| `nothing-after-moving` | le tour où elle a marché, elle ne tient aucune case | l'Éclaireur |
| `follows` | quand son héros marche, elle peut le suivre sans dépenser d'action — voir [`play`](#jouer-des-actions-sur-une-partie--play) | l'Escorte |
| `lets-hero-through` | quand son héros est en échec, il peut prendre sa place — voir [`escapes`](#une-escorte-laisse-passer-son-héros) | l'Escorte |

#### Le héros : `hero` ou `hero:<classe>`

La partie doit savoir quelle pièce est le héros de chaque camp. On l'écrit avec le morceau `hero` :

```
e1:king@lower/move-1/hero              le héros du camp bas, sans classe ; il marche d'une case
e8:mage@upper/move-1/hero:mage         le héros du camp haut, un Mage
```

**Un seul héros par camp.** Un deuxième est refusé. Les affichages qui ne jouent pas de partie fonctionnent sans héros ; `play` exige un héros dans chaque camp, sinon personne ne pourrait être en échec.

**Le héros marche s'il a `move-1`, comme toute unité.** Sans ce morceau, il ne bouge pas.

**Sa classe change ce qu'il tient et ce qu'il frappe.** Il y a six classes : `warrior`, `mage`, `hunter`, `thief`, `priest`, `druid`. Un héros avec une classe tient exactement les cases qu'il peut frapper : le Mage, par exemple, frappe et tient les cases à deux pas de lui. **Un héros sans classe ne tient aucune case et ne frappe rien.** On n'écrit donc jamais de portée pour un héros : elle vient de sa classe.

Sa classe change aussi sa façon de marcher. Le Voleur échange sa place avec une unité amie voisine ; le Guerrier peut finir son pas sur une case tenue par l'autre camp ; le Mage fait des pas de deux cases. Le détail de chaque classe est dans [`Docs/classes/`](../classes/README.md).

### Les deux camps : `lower` et `upper`

Les deux camps sont nommés d'après **le bout du plateau où ils posent leurs pièces** :

```
     a  b  c  d  e  f  g  h
 8   ▓  ▓  ▓  ▓  ▓  ▓  ▓  ▓     ← le camp haut, upper : les rangées 7 et 8
 7   ▓  ▓  ▓  ▓  ▓  ▓  ▓  ▓
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .        les rangées du milieu n'appartiennent à personne
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   ░  ░  ░  ░  ░  ░  ░  ░
 1   ░  ░  ░  ░  ░  ░  ░  ░     ← le camp bas, lower : les rangées 1 et 2
```

**Ce ne sont pas des couleurs.** Le jeu n'a ni blancs ni noirs. Ce qui ne change jamais d'une partie à l'autre, c'est le bout du plateau que tient chaque joueur. Voir le [§3 du PRD](../PRD.md).

### Du terrain : une case sans `@`

Une case peut porter autre chose qu'une unité : un mur, un marais, une forêt, une forteresse. C'est le **terrain**.

**C'est le `@` qui fait la différence.** `d4:pikeman@lower` est une unité ; `e4:blocks-all` est du terrain.

On décrit un terrain par **ce qu'il fait**, avec un ou plusieurs de ces dix mots :

| Le mot | Ce qu'il veut dire | Ce que ça donne dans le jeu |
|---|---|---|
| `blocks-all` | **personne ne peut entrer** sur cette case | le mur posé par le Mage |
| `blocks-lower` | **le camp bas ne peut pas entrer** ; le camp haut, si | — |
| `blocks-upper` | **le camp haut ne peut pas entrer** ; le camp bas, si | — |
| `blocks-sight` | **les tirs s'arrêtent avant cette case**. Celui qui s'y tient ne peut être frappé que depuis une case voisine | une forêt |
| `cost-2` | **quitter cette case coûte 2 points** de déplacement au lieu de 1 | un marais |
| `range-up-1` | **celui qui s'y tient atteint une case plus loin** | une colline |
| `range-down-1` | **celui qui s'y tient atteint une case moins loin** | — |
| `protects` | **personne n'y est frappé, et celui qui s'y tient ne frappe pas les cases voisines** | une forteresse |
| `name-wood` | **le nom de ce terrain**, ici `wood`. Une carte qui vise un terrain le désigne par ce nom | un bois |
| `gives-crystal-1` | **le camp qui a une pièce sur cette case gagne un cristal de plus à chaque tour** | une fontaine de mana |

On écrit `range-up-1`, et pas `range+1`, parce que le `+` sert déjà à séparer deux mots.

On combine les mots avec `+`, dans n'importe quel ordre :

| Ce qu'on écrit | Ce que ça décrit |
|---|---|
| `e4:blocks-all` | une case où personne n'entre, mais **à travers laquelle on peut tirer** |
| `e4:blocks-all+blocks-sight` | un **sol muré** : personne n'entre, et les tirs ne passent pas |
| `c5:blocks-sight+cost-2` | une **forêt** : on peut y entrer, en sortir coûte double, et elle cache celui qui s'y tient |

**On n'écrit jamais le nom d'une carte.** Le moteur ne connaît aucune carte, seulement ce qu'elles font ([ADR-05](../architecture.md)). Quelle carte pose quel terrain est écrit dans [`Docs/cartes-communes.md`](../cartes-communes.md) et dans [`Docs/classes/`](../classes/README.md).

*(Aucune carte ne pose aujourd'hui `blocks-lower` ou `blocks-upper`. Une forteresse, elle, s'écrit `protects` : elle n'arrête l'autre camp qu'une fois occupée, et c'est son occupant qui décide pour quel camp elle compte.)*

#### Les objets cachés sur une case

Une case peut porter une troisième chose, en plus d'une unité et d'un terrain : un **objet**. Un objet attend sur sa case, agit une fois, puis disparaît. Le terrain, lui, reste ; une unité, elle, marche et tient des cases.

Un seul objet existe aujourd'hui, le **piège** du Chasseur :

```
b3:killer@lower
```

On le lit *« sur b3, un objet du camp bas qui tue »*. Il appartient à un camp, donc il s'écrit avec un `@`, comme une unité. C'est le mot `killer` qui le distingue d'une unité : ce mot est réservé, aucune carte ne peut s'appeler ainsi.

**Ce qu'il fait.** Le premier **minion** ennemi qui entre sur la case meurt, et le piège disparaît avec lui. Un **héros** passe dessus sans rien subir, et le piège reste en place. Une unité du camp qui l'a posé ne le déclenche pas.

**Il ne tient aucune case.** Un piège ne change donc ni l'échec, ni les cases où le héros peut fuir, ni le mat.

**Un objet peut être caché à l'autre camp** : on ajoute `/hidden`, comme dans `b3:killer@lower/hidden`.

**Aucune grille ne lui donne de symbole.** `occupied` cherche les unités, et un objet n'en est pas une. On le voit sur la ligne `position:`, que chaque affichage répète :

```bash
npm run show-board -- occupied 'b2:killer@lower d1:king@lower/move-1/hero'
```

Pour le voir se déclencher, on le fait jouer avec `play` :

```bash
npm run show-board -- play lower 'consecrate:white,move:c2:c3' 'c3:killer@upper e1:king@lower/move-1/hero c2:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero'
```

```
> move:c2:c3
lower moves pike from c2 to c3
lower spends 1 activation — 0 left
upper's object on c3 springs, and is gone
killer kills pike on c3
```

#### Chaque mot de terrain se voit avec un affichage précis

Un mot de terrain répond à une seule question ; il faut donc choisir l'affichage qui pose cette question.

| Le mot | L'affichage qui le montre |
|---|---|
| `blocks-all` | `movement lower` **et** `movement upper` |
| `blocks-lower` | `movement lower` seulement |
| `blocks-upper` | `movement upper` seulement |
| `blocks-sight` | `sight` |
| `range-up-1` · `range-down-1` | `control` : ils changent les cases que tient l'unité posée dessus |
| `protects` | aucun en propre ; `control` en tient compte, puisque personne ne frappe les cases voisines depuis une forteresse |
| `cost-2` · `name-wood` · `gives-crystal-1` | aucun ; `npm run match` les écrit dans la légende de son plateau |

Prenons un plateau qui ne contient **qu'un mur sur e4**, et posons-lui d'abord **la mauvaise question** :

```bash
npm run show-board occupied "e4:blocks-all"
```

Sortie, coupée à la rangée 4 :

```
occupied — which squares hold a unit?

     a  b  c  d  e  f  g  h
 4   .  .  .  .  t  .  .  .

  t  no — terrain is here
  .  no — the square is empty
```

Le `t` sur e4 est bien le mur. Mais il est en **minuscule** : `occupied` demande où se tient une unité, et un mur n'en est pas une. La réponse est donc non, même si la case porte quelque chose.

Posons maintenant **la bonne question** : où le camp bas ne peut-il pas marcher ?

```bash
npm run show-board movement lower "e4:blocks-all"
```

```
movement lower — which squares can the lower camp NOT walk onto?

     a  b  c  d  e  f  g  h
 4   .  .  .  .  T  .  .  .

  T  yes — the lower camp cannot walk onto this square, and terrain is here
  .  no — the square is empty
```

Cette fois, `T` est en **majuscule** : oui, le mur empêche de passer.

Un terrain qui n'arrête qu'un seul camp donne deux réponses différentes :

```bash
npm run show-board movement lower "f4:blocks-upper"
npm run show-board movement upper "f4:blocks-upper"
```

```
     movement lower                             movement upper
 4   .  .  .  .  .  t  .  .                 4   .  .  .  .  .  T  .  .
     minuscule : le camp bas passe               majuscule : le camp haut est arrêté
```

#### Unités et terrain sur le même plateau

Une position peut porter les deux, et chaque affichage n'en montre qu'une partie :

```
d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2
```

```
      occupied                                    sight
 6   .  .  .  .  U  .  .  .                 6   .  .  .  .  U  .  .  .
 5   .  .  t  .  .  .  .  .                 5   .  .  T  .  .  .  .  .   ← c5 arrête les tirs
 4   .  .  .  U  t  t  .  .                 4   .  .  .  U  T  t  .  .   ← e4 aussi, pas f4
       seules les deux unités                     f4 en minuscule : on tire à travers

      movement lower                              movement upper
 6   .  .  .  .  U  .  .  .                 6   .  .  .  .  U  .  .  .
 5   .  .  t  .  .  .  .  .                 5   .  .  t  .  .  .  .  .
 4   .  .  .  U  T  t  .  .                 4   .  .  .  U  T  T  .  .
                                                                 ↑ f4, qui n'arrête que le camp haut
```

Les unités répondent oui aux quatre questions. `c5` ne répond oui qu'à `sight`, et `f4` qu'à `movement upper`.

### Les règles d'écriture

- **Les éléments d'une position sont séparés par des espaces** ; les retours à la ligne et les tabulations comptent aussi comme des espaces.
- **Chaque chose ne s'écrit qu'une fois.** `c3:cost-2+cost-3` est refusé, comme `c3:blocks-sight+blocks-sight`, ou la même case écrite deux fois.
- **L'ordre ne compte pas** : la commande pose tout le terrain d'abord, puis les unités.
- **Une position vide s'écrit `""`.**

## Trois questions sur une position

| L'affichage | La question | Les mots qu'il attend |
|---|---|---|
| `occupied "<position>"` | **où se tient une unité ?** Le terrain n'est jamais compté | 1 |
| `movement <camp> "<position>"` | **où ce camp ne peut-il pas marcher ?** La réponse dépend du camp | 2 |
| `sight "<position>"` | **où un tir s'arrête-t-il ?** | 1 |

**Aucune de ces réponses ne se déduit des deux autres.** Une case peut être vide et impossible à traverser (un mur). Elle peut laisser passer un camp et pas l'autre (une forteresse occupée).

```bash
npm run show-board sight "h5:hero@upper e4:blocks-sight"
```

```
sight — which squares stop a ray?

position: e4:blocks-sight h5:hero@upper

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  U
 4   .  .  .  .  T  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .

  U  yes — a ray stops here, and a unit is here
  T  yes — a ray stops here, and terrain is here
  .  no — the square is empty
```

On a tapé le héros en premier ; la ligne `position:` le remet après le terrain. C'est l'ordre de la commande, pas une erreur.

## Les cases qu'une forme atteint — `coverage`

`coverage` répond à la question centrale du jeu : **depuis cette case, quelles cases une unité de cette forme atteint-elle ?** Le héros adverse ne peut pas entrer sur une case atteinte par l'autre camp ; c'est avec ces cases qu'on construit un mat.

```
npm run show-board coverage <case> <forme:portée[:direction]> "<position>"
```

Trois mots : **la case** d'où l'on regarde, **la forme** de ce que l'unité atteint, et **la position**.

**La forme se donne à part, à la main.** `coverage` ne lit pas ce que l'unité porte dans la position : on lui demande ce que donnerait telle forme depuis telle case. Pour les cases que tient vraiment l'unité posée là, c'est [`control`](#les-cases-quune-unité-tient--control).

Le mot `archer` dans la position ne dit rien à la commande : c'est un nom choisi par celui qui tape. `ray:4:n`, en revanche, veut dire *une ligne droite de 4 cases, vers le nord*. Quelle carte a quelle forme est écrit dans [`Docs/cartes-communes.md`](../cartes-communes.md).

### Les huit directions

Une ou deux lettres, comme sur une boussole. `n`, le nord, est le haut du plateau.

```
        nw    n    ne
           ↖  ↑  ↗
     w   ←    ⊙    →   e
           ↙  ↓  ↘
        sw    s    se
```

| Lettres | Direction | Sur le plateau |
|---|---|---|
| `n` · `s` | nord · sud | vers le haut · vers le bas |
| `e` · `w` | est · ouest | vers la droite · vers la gauche |
| `ne` · `se` · `sw` · `nw` | les quatre diagonales | |

### Les six formes

**Une forme est un ensemble de lignes droites qui partent de la case.** La portée dit combien de cases chaque ligne parcourt.

| Forme | Combien de lignes, et lesquelles | Direction | Nombre maximal de cases à portée 4 |
|---|---|---|---|
| `ray` | **1** — droit devant | **obligatoire** | 4 |
| `forwardDiagonals` | **2** — les deux diagonales vers l'avant | **obligatoire** | 8 |
| `cone` | **3** — devant, et les deux diagonales vers l'avant | **obligatoire** | 12 |
| `cross` | **4** — nord, est, sud, ouest | **interdite** | **14** — et non 16 : le plateau est trop petit |
| `star` | **8** — toutes les directions | **interdite** | **27** — et non 32 |
| `nothing` | **aucune** | **interdite** | 0 |

Le nombre de lignes multiplié par la portée est un maximum théorique. Sur un plateau de 8 cases de côté, aucune case ne permet aux quatre lignes d'une croix de parcourir 4 cases chacune. Les chiffres du tableau sont les vrais maximums, mesurés sur les 64 cases.

Deux cas reviennent souvent :

- **`cross:1`** — les 4 cases qui touchent la case par un côté. C'est ce que tient un piquier.
- **`star:1`** — les 8 cases qui la touchent. C'est ce que tient un hallebardier.

`cross` et `star` **refusent** une direction au lieu de l'ignorer. Une croix va vers `n`, `e`, `s`, `w`. Si on lui donnait `ne`, il faudrait la tourner, et elle irait vers les quatre diagonales : ce serait une autre forme, obtenue sans le vouloir. La commande préfère refuser.

### Un exemple complet

```bash
npm run show-board coverage h2 ray:4:n "h5:hero@upper f5:melee@lower h2:archer@lower"
```

```
coverage — which squares does the unit on h2 cover, with ray:4:n?

position: h2:archer@lower f5:melee@lower h5:hero@upper

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  u  .  U
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ⊙
 1   .  .  .  .  .  .  .  .

  ×  yes — covered by the unit on h2
  U  yes — covered by the unit on h2, and a unit is here
  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Trois cases atteintes sur soixante-quatre.** Un tireur n'atteint rien sur ses côtés. Une unité de mêlée peut remonter toute la colonne `g` sans jamais être visée, puis le frapper de côté. C'est ce qui donne un rôle à chaque sorte de carte.

**Pourquoi pas h6 ?** Le tir s'arrête sur le héros en h5 : on tire *sur* lui, pas *à travers* lui. Pour savoir si le héros pourrait fuir en h6, il faut l'enlever du plateau, sinon il se protégerait lui-même. C'est une règle du jeu, écrite au [§4.2 du PRD](../PRD.md).

Sans le héros sur la ligne de tir :

```bash
npm run show-board coverage h2 ray:4:n "f5:melee@lower h2:archer@lower"
```

Sortie, coupée :

```
     a  b  c  d  e  f  g  h
 6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  u  .  ×
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ⊙
```

Cette fois, h6 est atteinte : rien n'arrête le tir avant ses quatre cases.

### Un tir s'arrête sur la première unité, et l'atteint

Une portée de 5 ne veut **pas** dire que cinq cases sont atteintes. Elle veut dire *au plus cinq cases*. Si une unité se trouve sur le chemin, le tir s'arrête **sur elle**.

```bash
npm run show-board coverage d1 ray:5:n "d4:pikeman@lower"
```

Sortie, coupée :

```
coverage — which squares does the unit on d1 cover, with ray:5:n?

     a  b  c  d  e  f  g  h
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  U  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ×  .  .  .  .
 1   .  .  .  ⊙  .  .  .  .

  ×  yes — covered by the unit on d1
  U  yes — covered by the unit on d1, and a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Trois cases, et non cinq.** Le `U` sur d4 veut dire : cette case est atteinte, et une unité s'y trouve. C'est elle qui arrête le tir. d5 et d6 ne sont pas atteintes, alors que la portée aurait suffi.

### Une forêt arrête le tir avant elle

Une **unité** arrête le tir et le reçoit. Un **terrain** qui arrête les tirs, comme une forêt, fait autre chose : il **cache** celui qui s'y tient. Le tir s'arrête **avant** la forêt *(PRD §3.1, décidé le 2026-09-22)*.

```bash
npm run show-board coverage d1 ray:5:n "d4:blocks-sight+cost-2"
```

Sortie, coupée :

```
 4   .  .  .  t  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ×  .  .  .  .
 1   .  .  .  ⊙  .  .  .  .

  ×  yes — covered by the unit on d1
  t  no — terrain is here
```

**Deux cases, et d4 n'en fait pas partie** : le `t` est en minuscule. Un héros poursuivi peut donc se réfugier dans une forêt.

**Une seule exception** : une forêt **voisine** du tireur est atteinte quand même. On voit ce qui se trouve juste à côté de soi. C'est ce qui permet à une unité de mêlée d'aller chercher celui qui se cache.

*(Attention à ne pas confondre : dans l'affichage `sight`, oui veut dire « un tir s'arrête ici », pas « cette case est atteinte ».)*

## Les cases qu'une unité tient — `control`

`coverage` répond pour une forme qu'on lui donne à la main. `control` répond pour **l'unité qui se trouve sur la case**, avec ce qu'elle porte dans la position, et en comptant le terrain sous elle.

```bash
npm run show-board control <case> "<position>"
```

Deux mots : la case, et la position.

**Le terrain sous l'unité change la réponse.** Le même archer, d'abord sur un sol nu, puis sur une colline :

```bash
npm run show-board control d1 "d1:archer@lower/ray:4:n"
```

Sortie, coupée :

```
control — which squares does the unit on d1 hold, from where it stands?

     a  b  c  d  e  f  g  h
 6   .  .  .  .  .  .  .  .
 5   .  .  .  ×  .  .  .  .
 4   .  .  .  ×  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ×  .  .  .  .
 1   .  .  .  ⊙  .  .  .  .

  ×  yes — held by the unit on d1
  .  no — the square is empty
  ⊙  the square you asked about
```

```bash
npm run show-board control d2 "d2:range-up-1 d2:archer@lower/ray:4:n"
```

Sortie, coupée :

```
control — which squares does the unit on d2 hold, from where it stands?

     a  b  c  d  e  f  g  h
 7   .  .  .  ×  .  .  .  .
 6   .  .  .  ×  .  .  .  .
 5   .  .  .  ×  .  .  .  .
 4   .  .  .  ×  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ⊙  .  .  .  .

  ×  yes — held by the unit on d2
  .  no — the square is empty
  ⊙  the square you asked about
```

**Quatre cases, puis cinq.** Même unité, même carte : c'est la colline qui ajoute une case. C'est pour ça que le moteur ne retient jamais les cases tenues : il les recalcule pour chaque position, puisqu'une unité qui se déplace peut changer de portée ([ADR-15](../architecture.md)).

*(La colline est sous le `⊙`, donc on ne la voit pas sur la grille. On la voit sur la ligne `position:`, ou avec l'affichage `sight`.)*

## Les cases où une unité peut marcher — `reach`

```bash
npm run show-board reach <case> "<position>"
```

Deux mots : la case de l'unité, et la position. Les points de déplacement de l'unité sont dans la position, avec le morceau [`move-<points>`](#jusquoù-elle-marche--move-points).

Un piquier en d4 avec **2 points**, et un marais en **c3**, dont la sortie coûte 2 :

```bash
npm run show-board reach d4 "d4:pike@lower/move-2 c3:cost-2"
```

```
reach — where can the unit on d4 walk, with 2 points?

position: c3:cost-2 d4:pike@lower/move-2

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  ×  ×  ×  ×  ×  .  .
 5   .  ×  ×  ×  ×  ×  .  .
 4   .  ×  ×  ⊙  ×  ×  .  .
 3   .  ×  T  ×  ×  ×  .  .
 2   .  .  ×  ×  ×  ×  .  .
 1   .  .  .  .  .  .  .  .

  ×  yes — the unit on d4 can walk here
  T  yes — the unit on d4 can walk here, and terrain is here
  .  no — the square is empty
  ⊙  the square you asked about
```

Ce qu'il faut lire :

- **c3 est accessible** (le `T`) : entrer dans le marais coûte 1 point, comme une case ordinaire.
- **b3 aussi** : le piquier passe par c4, puis b3, pour 2 points.
- **b2 ne l'est pas** : y aller en passant par c3 obligerait à sortir du marais, ce qui coûte 2 points de plus, et en contournant il faudrait 3 points.

**On ne traverse aucune unité,** ni amie ni ennemie : une unité ferme sa case, donc aussi le passage. Un terrain qui interdit l'entrée au camp de l'unité la bloque aussi.

**La case de départ n'est jamais dans la réponse** : on demande où l'unité peut **aller**.

### Le Cavalier passe par-dessus les pièces — `line`

Une unité qui porte le morceau **`line`** ne marche pas case par case. Elle choisit une direction, avance tout droit, et **rien sur son chemin ne l'arrête**. Voici un Cavalier de 3 points, avec un piquier ami juste devant lui et un orc ennemi juste derrière le piquier :

```bash
npm run show-board reach d4 "d4:rider@lower/move-3/line d5:pike@lower/move-1 d6:orc@upper d1:king@lower/move-1/hero e8:queen@upper/move-1/hero"
```

```
reach — where can the unit on d4 walk, with 3 points?

position: d1:king@lower/move-1/hero d4:rider@lower/move-3/line d5:pike@lower/move-1 d6:orc@upper e8:queen@upper/move-1/hero

     a  b  c  d  e  f  g  h
 8   .  .  .  .  u  .  .  .
 7   ×  .  .  ×  .  .  ×  .
 6   .  ×  .  u  .  ×  .  .
 5   .  .  ×  u  ×  .  .  .
 4   ×  ×  ×  ⊙  ×  ×  ×  .
 3   .  .  ×  ×  ×  .  .  .
 2   .  ×  .  ×  .  ×  .  .
 1   ×  .  .  u  .  .  ×  .

  ×  yes — the unit on d4 can walk here
  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

Ce qu'il faut lire :

- **d7 est accessible**, alors que d5 et d6 sont occupées : il passe par-dessus.
- **d5 et d6 ne le sont pas** : il passe par-dessus une unité, mais ne s'arrête pas sur sa case. Il en va de même pour un sol muré.
- **Il ne quitte jamais ses lignes droites.** e6 se trouve à deux cases au nord puis une à l'est : une unité qui marche normalement avec 3 points y arrive, le Cavalier jamais.
- **d1 est fermée**, parce que son héros s'y tient ; d2 et d3 restent accessibles.

## Les cases où le héros peut fuir — `escapes`

```bash
npm run show-board escapes <case> "<position>"
```

Deux mots : la case du héros, et la position. La première ligne de la sortie dit aussi **dans quel état il est** : en échec, acculé, ou ni l'un ni l'autre.

Une case voisine du héros est une case où il peut fuir, **sauf** si quelque chose la ferme. Il y a quatre façons de la fermer :

| Ce qui ferme la case | L'affichage qui le montre |
|---|---|
| elle est **hors du plateau** | — |
| une unité s'y tient, amie ou ennemie | `occupied` |
| le **terrain interdit l'entrée au camp du héros** — une forteresse occupée par l'autre camp | `movement <camp du héros>` |
| une unité **de l'autre camp la tient** | `control`, sur cette unité |

```bash
npm run show-board escapes h5 "h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n"
```

Sortie, coupée :

```
escapes — where can the hero on h5 flee to? (he is in CHECK)

     a  b  c  d  e  f  g  h
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  u  .  ⊙
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  u

  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Aucune case pour fuir, et le héros est en échec.** L'unité de mêlée en f5 tient g4, g5 et g6 ; l'archer en h2 tient h4 et h6. Les deux `u` montrent ces deux unités.

**Le cas de h6.** Sur le plateau tel qu'il est, le héros arrête lui-même le tir de l'archer, donc h6 n'est tenue par personne. Mais pour savoir s'il peut y fuir, le moteur **l'enlève du plateau** : le tir parcourt alors ses quatre cases, et atteint h6. C'est la règle des échecs, écrite au [§4.2 du PRD](../PRD.md).

Avec l'archer en h1 au lieu de h2, le tir s'arrête en h5 et n'atteint plus h6 : le héros peut fuir en h6.

### Acculé : aucune case pour fuir, sans être en échec

```bash
npm run show-board escapes h5 "h5:hero@upper f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1"
```

Première ligne de la sortie :

```
escapes — where can the hero on h5 flee to? (he is CORNERED — nowhere to go, and not in check)
```

Trois unités de mêlée ferment les cinq cases autour du héros, **sans qu'aucune n'atteigne h5**. Il n'est pas en échec, mais il perdra au coup suivant : il suffira d'une unité qui atteigne sa case. Le moteur signale cet état ; ce que l'écran de jeu en fera n'est pas encore décidé *(PRD §4.4)*.

### Une Escorte laisse passer son héros

Une unité qui porte le morceau `lets-hero-through` **laisse sa case à son héros quand il est en échec** : il prend sa place, et elle prend la sienne. Ici, le héros du camp bas est coincé en h8, et l'archer du camp haut tire le long de la rangée 8 :

```bash
npm run show-board escapes h8 "h8:king@lower/move-1/hero h7:escort@lower/star:1/move-1/follows/lets-hero-through a8:archer@upper/ray:7:e f6:pike@upper/star:1 a1:queen@upper/move-1/hero"
```

```
escapes — where can the hero on h8 flee to? (he is in CHECK)

position: a1:queen@upper/move-1/hero f6:pike@upper/star:1 h7:escort@lower/star:1/move-1/follows/lets-hero-through a8:archer@upper/ray:7:e h8:king@lower/move-1/hero

     a  b  c  d  e  f  g  h
 8   u  .  .  .  .  .  .  ⊙
 7   .  .  .  .  .  .  .  U
 6   .  .  .  .  .  u  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   u  .  .  .  .  .  .  .

  U  yes — the hero on h8 may flee here, and a unit is here
  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Le `U` en h7 veut dire : le héros peut fuir ici, et une unité s'y trouve.** C'est son Escorte, et c'est sa seule issue : g8 est tenue par l'archer, g7 par le piquier de f6.

Si on retire `/lets-hero-through` de l'Escorte, la même position ne laisse plus aucune case pour fuir : c'est mat.

**Quand le héros n'est pas en échec, la case de l'Escorte reste fermée**, comme celle de n'importe quelle unité. Un héros peut donc n'avoir aucune case pour fuir sans être acculé : si l'autre camp l'attaquait, l'Escorte lui ouvrirait sa case. La commande le signale. Ici, un Pavois ami ferme g8 sans mettre le héros en échec :

```bash
npm run show-board escapes h8 "h8:king@lower/move-1/hero h7:escort@lower/star:1/move-1/follows/lets-hero-through g8:pavise@lower f6:pike@upper/star:1 a1:queen@upper/move-1/hero"
```

Première ligne de la sortie :

```
escapes — where can the hero on h8 flee to? (he is neither in check nor cornered — nothing is open to him until he is attacked)
```

**Le mat, c'est l'échec sans aucune case pour fuir** *(`Docs/PRD.md` §4.3)*. `escapes` donne les deux renseignements ; c'est à la fin du tour de l'attaquant que le moteur déclare le mat — voir [`play`](#la-fin-du-tour--le-mat-la-mort-du-héros-le-héros-acculé).

### La classe du héros change les cases où il peut fuir

Voici la position du §5.2 du PRD : le héros du camp haut en h5, ses deux gardes en g5 et h6, un archer ennemi en h1 qui tire vers le nord, et deux unités de mêlée ennemies en f6 et f3.

```bash
npm run show-board escapes h5 "h5:hero@upper/hero g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1"
```

Pour ce héros sans classe, la rangée 6 de la grille est `.  .  .  .  .  u  .  u` : g6 et h6 répondent non, et h6 est fermée par sa propre garde. **Aucune case pour fuir, en échec : c'est mat.**

Le même héros, mais **Voleur** — on écrit `h5:hero@upper/hero:thief` : la rangée 6 devient `.  .  .  .  .  u  .  U`. h6 répond oui, avec une unité dessus : c'est sa garde, et le Voleur peut échanger sa place avec elle. Il ne peut pas échanger avec la garde de g5, parce que f6 tient cette case. **Une case pour fuir : ce n'est pas mat.** Pour mater ce Voleur, il faut une unité de mêlée de plus, en g7.

## Les cases où un camp déploie — `homeZone`

```bash
npm run show-board homeZone <camp>
```

Les cases où un camp pose ses pièces avant le premier tour : les rangées de son bout du plateau, 1 et 2 pour `lower`, 7 et 8 pour `upper` *(`Docs/PRD.md` §3)*. Les rangées du milieu n'appartiennent à personne. Le nombre de rangées est un réglage, `homeZoneDepth` dans `packages/rules/default.json` ; la commande lit ce fichier.

```bash
npm run show-board homeZone upper
```

```
homeZone upper — where does the upper camp deploy?

     a  b  c  d  e  f  g  h
 8   ×  ×  ×  ×  ×  ×  ×  ×
 7   ×  ×  ×  ×  ×  ×  ×  ×
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .

  ×  yes — the upper camp deploys here
  .  no — the square is empty
```

## Jouer des actions sur une partie — `play`

Les affichages précédents décrivent un **plateau**. Celui-ci décrit une **partie** : à qui c'est de jouer, à quel tour, ce que chaque camp possède, et ce qui se passe quand il agit.

```bash
npm run show-board play <camp> <action,action,…> "<position>"
```

La commande crée une partie **qui commence** sur cette position, joue les actions l'une après l'autre, et raconte tout : l'état avant, chaque action avec ce qu'elle a produit, et l'état après.

**Toutes les actions viennent du même camp,** et c'est le camp bas qui commence. Pour jouer les deux camps et continuer une partie d'une commande à l'autre, c'est [`npm run match`](match.md).

**La position doit avoir un héros dans chaque camp**, par exemple `e1:king@lower/move-1/hero e8:queen@upper/move-1/hero`. Sinon la partie est refusée : sans héros, personne ne pourrait être en échec.

### Le début d'un tour attend des réponses

Au début de son tour, un camp gagne un cristal, et **doit lui donner une couleur avant de faire quoi que ce soit d'autre**. C'est pour ça que presque toutes les listes d'actions commencent par `consecrate:<couleur>`.

Le début du tour s'arrête à deux endroits. À chacun, le moteur attend une réponse, et refuse toute autre action en attendant :

```
les cristaux dépensés reviennent · le camp gagne un cristal
        ↓
   ⏸  le moteur attend une couleur          →  consecrate:<couleur>
        ↓
le camp pioche une carte
        ↓
   ⏸  le moteur attend le Chambellan         →  usePower:<sa case>  pour jeter la carte
        ↓                                       keep                pour la garder
le moteur prévient si le héros est en échec · le camp reçoit son action du tour
```

La couleur se choisit donc avant de piocher, sans savoir quelle carte va venir *(`Docs/PRD.md` §8.3)*. Le deuxième arrêt n'a lieu que si le camp a un **Chambellan** sur le plateau et qu'il a pioché une carte. Avec deux Chambellans, le moteur s'arrête deux fois.

### Les dix actions

Un camp n'a qu'**une action par tour** *(PRD §8.2)* : marcher, attaquer, ou tourner un tireur. Jouer une carte ou déclencher un pouvoir ne la consomme pas.

| L'action | Ce qu'elle fait | Quand elle est refusée |
|---|---|---|
| `consecrate:<couleur>` | donne sa couleur au cristal qu'on vient de gagner ; le tour continue avec la pioche | ce n'est pas le tour de ce camp · aucun cristal n'attend de couleur · cette couleur n'existe pas |
| `move:<départ>:<arrivée>` | déplace l'unité de la case de départ jusqu'à la case d'arrivée, pour une action. Si quitter sa case coûte plus de points que l'unité n'en a, voir plus bas. On peut ajouter des Escortes qui suivent le héros : `move:e1:e2:d2-d3` | pas son tour · une couleur est attendue · plus d'action ce tour-ci · aucune unité de ce camp sur la case de départ · elle a déjà marché ce tour-ci · trop loin · **le héros** vers une case tenue par l'autre camp · une Escorte qui ne peut pas suivre |
| `attack:<départ>:<cible>` | l'unité de la case de départ tue l'unité ennemie de la case cible, **sans bouger**, pour une action. Si la cible porte de l'armure, elle perd un jeton au lieu de mourir. Le héros ne tue pas toujours : celui du Prêtre **endort**, celui du Druide **immobilise**. ⚠️ **Le Guerrier frappe deux pièces**, mais on n'en nomme qu'une : le moteur tire l'autre au sort parmi les ennemis qu'il atteint | pas son tour · une couleur est attendue · plus d'action · aucune unité de ce camp sur la case de départ · aucun ennemi sur la cible · hors de portée · un minion qui vise le héros |
| `face:<case>:<direction>` | **tourne le tireur** de cette case vers une des huit directions. Coûte l'action du tour. Un tireur ne vise qu'une ligne parmi huit : choisir laquelle est tout son intérêt *(PRD §12)*. Tourner ne compte pas comme marcher | pas son tour · une couleur est attendue · plus d'action · aucune unité de ce camp sur la case · **sa forme n'a pas de direction** (une croix, une étoile, une unité qui n'atteint rien) · ce n'est pas une des huit directions · l'unité vient d'être posée · elle est gelée |
| `usePower:<case>[:<case>…]` | **déclenche le pouvoir de la pièce** de cette case : le Héraut donne une action à un voisin, le Confesseur libère une case voisine. Les cases suivantes sont celles que le joueur clique. Ne coûte ni cristal ni action, mais **une seule fois par tour** | pas son tour · une couleur est attendue · aucune unité de ce camp sur la case · sa carte n'a pas de pouvoir · le pouvoir a déjà servi ce tour-ci · elle est gelée · une case que le pouvoir n'autorise pas |
| `keep` | **garde la carte qu'on vient de piocher** : c'est l'autre réponse au Chambellan. Le tour reprend | personne n'attend de réponse |
| `playCard:<carte>[:<case>…]` | **joue une carte de la main** : son nom, puis les cases qu'elle demande, dans l'ordre. Elle coûte des cristaux, et **pas l'action du tour** *(PRD §8.1)*. La commande paie à la place du joueur, avec les couleurs dont il a le plus | pas son tour · une couleur est attendue · la carte n'est pas dans la main · pas assez de cristaux · une case que la carte n'autorise pas |
| `endTurn` | finit le tour : c'est à l'autre camp de jouer | pas son tour · une couleur est attendue |
| `resign` | abandonne : l'autre camp gagne | jamais, quel que soit le camp et le moment |
| `timeout` | **le temps de ce camp est écoulé** : l'autre camp gagne. Le joueur ne tape pas cette action ; c'est l'écran ou le serveur qui l'envoie, parce que le moteur ne mesure pas le temps | jamais, comme `resign` |

⚠️ **Cette commande ne sait pas donner de direction à une carte qui pose un tireur** (l'Archer, le Frondeur, l'Arquebusier). Le moteur la refuse alors avec `noFacingGiven`. Pour essayer un tireur, on l'écrit directement dans la position — `h2:archer@lower/ray:4:n` — puis on le tourne avec `face`.

### Les cartes et les réglages de cette commande

La commande joue avec **ses propres cartes**, pas celles de `packages/cards/` :

- sept unités : `pikeman` (2 cristaux), `archer` (3), `scout` (2), `pavise` (2), `ogre` (5), `herald` (4) et `chamberlain` (2). Le `herald` a un pouvoir que le joueur déclenche ; le `chamberlain` interroge le joueur à chaque pioche ;
- deux sorts : `bolt` — *tue un minion ennemi à quatre cases ou moins, même derrière un obstacle*, pour 1 cristal — et `hunters-eye` — *jusqu'à la fin du tour, une unité de son camp atteint deux cases plus loin*, pour 1 cristal.

La pioche du camp bas commence par `bolt`, suivi de cinq cartes sans effet, `card-2` à `card-6`. Celle du camp haut va de `card-7` à `card-12`. Le camp bas a aussi `hunters-eye` en main avant le premier tour : c'est le `hand 1` de la ligne `before:`.

Les réglages sont ceux de `packages/rules/default.json` : les couleurs `white`, `blue`, `black`, `green` et `red`, au plus 10 cristaux, 1 action par tour, 1 carte piochée par tour, et une partie nulle après 50 tours complets sans attaque. Le moteur ne connaît pas ces chiffres : la commande les lui donne ([ADR-04](../architecture.md)). Pour jouer avec d'autres chiffres, on modifie ce fichier.

### Une partie complète, ligne par ligne

```bash
npm run show-board play lower consecrate:white,attack:c3:c4 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c3:pike@lower/cross:1/move-2 c4:orc@upper"
```

```
play — what happens when lower plays consecrate:white,attack:c3:c4, on a match about to start-game

before: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero c3:pike@lower/cross:1/move-2 c4:orc@upper e8:queen@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0

> consecrate:white
lower consecrates it white
lower draws bolt

> attack:c3:c4
pike kills orc on c4
lower spends 1 activation — 0 left

after: turn 1 — lower to play
position: e1:king@lower/move-1/hero c3:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero
lower: crystals white · hand 2 · deck 5 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0
```

De haut en bas :

- **Avant**, le camp bas doit donner une couleur à son cristal (`consecrating`, `+ one to consecrate`), et n'a encore rien pioché.
- Il choisit le blanc. **Ensuite seulement**, il pioche `bolt` et reçoit son action du tour.
- Le piquier tue l'orc en c4 **sans s'y déplacer** : dans la position d'après, il est toujours en c3.

Chaque ligne d'état d'un camp donne, dans l'ordre : ses cristaux par couleur, le nombre de cartes en main, le nombre de cartes dans la pioche, et le nombre d'actions qui lui restent (`activations`).

### Une seule action par tour

Si on en demande deux, la deuxième est refusée :

```bash
npm run show-board play lower consecrate:white,move:c2:c3,attack:c3:c4 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c2:pike@lower/cross:1/move-2 c4:orc@upper"
```

```
> move:c2:c3
lower moves pike from c2 to c3
lower spends 1 activation — 0 left

> attack:c3:c4
refused attack c3 c4 by lower: not enough activations left
```

### Une case difficile à quitter retient l'unité plusieurs tours

Quitter certaines cases coûte plus cher : sortir d'un marais coûte 2 points *(PRD §3.1)*. Quand une unité n'a pas assez de points pour sortir en un tour, elle met de côté ce qu'elle peut, et **reste sur place** :

```
pike puts 1 of 2 activations towards c3 — it does not move yet
```

Tant que ça dure, la ligne d'état de son camp le rappelle :

```
lower: crystals red · hand 2 · deck 4 · activations 0 · pike paying 1 towards c3
```

Si l'unité vise ensuite une autre case, ou si la case visée est prise entre-temps, elle perd ce qu'elle avait mis de côté :

```
pike loses what it had put aside
```

*(Ces trois lignes sont des extraits de sorties ; elles ne viennent pas d'une même commande.)*

### Un refus n'est pas une erreur

On demande au camp bas de finir son tour alors qu'il n'a pas encore donné de couleur à son cristal :

```bash
npm run show-board play lower endTurn "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero"
```

```
play — what happens when lower plays endTurn, on a match about to start-game

before: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero e8:queen@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0

> endTurn
refused endTurn by lower: lower still has a crystal to consecrate

after: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero e8:queen@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0
```

La commande sort en **code 0** : le moteur a répondu, et sa réponse est non. L'état d'après est identique à l'état d'avant, puisqu'un refus ne change rien. **Un refus n'arrête pas la liste** : les actions suivantes sont jouées sur la même partie.

### Tourner un tireur

L'archer de h2 tire vers l'est ; on le tourne vers le nord, ce qui lui coûte l'action du tour :

```bash
npm run show-board play lower consecrate:white,face:h2:n "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:e"
```

```
> face:h2:n
lower turns archer to face n
lower spends 1 activation — 0 left
```

La position d'après contient `h2:archer@lower/ray:4:n` : seule la direction de l'archer a changé.

### Jouer une carte

`bolt` est la première carte de la pioche du camp bas : il l'a en main dès sa première pioche.

```bash
npm run show-board play lower consecrate:white,playCard:bolt:d2 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero d2:orc@upper"
```

```
> playCard:bolt:d2
lower plays bolt
lower pays white
bolt kills orc on d2
```

Trois lignes : la carte quitte la main, elle est payée, elle fait ce qu'elle dit. Le sort n'est écrit nulle part dans le code du moteur : il est décrit dans les données de la carte.

### Une carte dont l'effet dure

`hunters-eye` fait qu'une unité atteint deux cases plus loin jusqu'à la fin du tour. Le camp bas l'a en main dès le départ. L'archer de h2 atteint quatre cases ; tant que la carte fait effet, il en atteint six.

```bash
npm run show-board play lower consecrate:white,playCard:hunters-eye:h2 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:n"
```

```
> playCard:hunters-eye:h2
lower plays hunters-eye
lower pays white
lower holds +2 range until the end of hand-over 1

after: turn 1 — lower to play
position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n e8:queen@upper/move-1/hero
lower: crystals none (spent white) · hand 1 · deck 5 · activations 1
upper: crystals none · hand 0 · deck 6 · activations 0
holds: +2 range on archer until 1
```

**La ligne `holds:`** dit quel effet dure, sur quelle unité, et jusqu'à quand. Elle n'apparaît que lorsqu'un effet dure. Le moteur compte cette durée en demi-tours : un tour complet, où chaque camp a joué, en compte deux. « Jusqu'à 1 » veut donc dire : jusqu'à la fin du premier tour du camp bas.

**La position n'a pas changé** : l'archer est toujours écrit `ray:4:n`. Le moteur garde l'effet à part — *+2 de portée, sur cette unité, jusqu'au demi-tour 1* — et l'ajoute chaque fois qu'il calcule ce que l'archer atteint. Quand l'effet prend fin, l'archer retrouve donc sa portée d'origine sans rien avoir à corriger.

Avec `endTurn` à la fin de la même liste, on voit l'effet prendre fin. Il prend fin **après** que le moteur a vérifié s'il y avait mat : une carte de ce genre peut donc servir à mater le tour où on la joue.

```
> endTurn
lower ended their turn
+2 range is over on archer
turn 1 — upper to play
upper gains 1 crystal — waiting for a colour
```

`play` affiche les événements et l'état des camps, pas les cases atteintes. Pour les voir, on utilise `coverage`, en donnant la portée à la main : quatre cases sans la carte, six avec.

```bash
npm run show-board coverage h2 ray:4:n "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:n"
npm run show-board coverage h2 ray:6:n "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:n"
```

```
 8   .  .  .  .  u  .  .  .          8   .  .  .  .  u  .  .  ×
 7   .  .  .  .  .  .  .  .          7   .  .  .  .  .  .  .  ×
 6   .  .  .  .  .  .  .  ×          6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  .  .  ×          5   .  .  .  .  .  .  .  ×
 4   .  .  .  .  .  .  .  ×          4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×          3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ⊙          2   .  .  .  .  .  .  .  ⊙
 1   .  .  .  .  u  .  .  .          1   .  .  .  .  u  .  .  .
        ray:4:n — quatre cases              ray:6:n — six, jusqu'au bord
```

*(Les deux grilles sont côte à côte pour la lecture ; chaque commande en affiche une, avec sa légende.)*

### Une Escorte qui suit son héros

Quand le héros marche, chaque paire ajoutée à `move` emmène une Escorte : **la case où elle se tient**, un tiret, **la case où le joueur la place**. Ça ne coûte rien de plus : l'action du tour paie le pas du héros, et c'est tout.

```bash
npm run show-board play lower consecrate:white,move:e1:e2:d2-d3 "e1:king@lower/move-1/hero d2:escort@lower/star:1/follows e8:queen@upper/move-1/hero"
```

```
> move:e1:e2:d2-d3
lower moves king from e1 to e2
escort follows lower's hero from d2 to d3 — free
lower spends 1 activation — 0 left
```

**Deux pièces déplacées pour une seule action** : c'est le seul cas où ça arrive. C'est le morceau `follows` de l'Escorte qui l'autorise ; sans lui, toute l'action est refusée. Sans la paire `d2-d3`, le héros part seul, et l'Escorte reste où elle est : **elle ne suit jamais d'elle-même**.

### La fin du tour : le mat, la mort du héros, le héros acculé

À chaque `endTurn`, **avant** de donner la main à l'autre camp, le moteur examine la position *(`Docs/PRD.md` §4.3)* :

1. si le camp qui finit son tour est **en échec, son héros meurt** ;
2. sinon, si le héros de l'autre camp est **en échec sans aucune case pour fuir, il est mat** ;
3. sinon, s'il n'a aucune case pour fuir sans être en échec, il est **acculé**, et le moteur le signale.

Voici un mat : l'unité de mêlée en f5, l'archer en h2 qui tire vers le nord, et le héros du camp haut en h5.

```bash
npm run show-board play lower consecrate:white,endTurn "e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n"
```

```
play — what happens when lower plays consecrate:white,endTurn, on a match about to start-game

before: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n f5:melee@lower/star:1 h5:hero@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0

> consecrate:white
lower consecrates it white
lower draws bolt

> endTurn
lower ended their turn
upper is checkmated — in check, nowhere to go
over — lower wins by checkmate

after: over — lower wins by checkmate
position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n f5:melee@lower/star:1 h5:hero@upper/move-1/hero
lower: crystals white · hand 2 · deck 5 · activations 1
upper: crystals none · hand 0 · deck 6 · activations 0
```

**La partie s'arrête là.** Il n'y a pas de ligne `turn 1 — upper to play` : le camp haut ne gagne pas de cristal, ne pioche pas, ne joue pas. Le héros maté reste sur sa case.

Cette position était la fin de la partie racontée au §11 du PRD jusqu'au 2026-10-21. Le récit finit désormais autrement : son héros est un Mage, et un Mage, qui fait des pas de deux cases, s'échapperait d'ici. Pour un héros sans classe, c'est toujours un mat.

Avec l'archer en h1 au lieu de h2, h6 n'est plus atteinte : le héros a une case pour fuir, la partie continue, et le camp haut est prévenu de l'échec au début de son tour. S'il le finit encore en échec, la commande affiche `upper's hero dies on h5 — still in check at the end of its turn`, et le camp bas gagne. **Peu importe d'où vient l'échec** : même si le camp haut a lui-même retiré la pièce qui protégeait son héros, son héros meurt.

### D'autres règles qu'on peut observer avec `play`

- **Une unité ne marche qu'une fois par tour.**
- **Une case tenue par l'autre camp est interdite au héros, pas aux minions.**
- **Une unité frappe les cases qu'elle tient ; un héros frappe les cases que sa classe lui permet d'atteindre.**
- **Un minion peut mettre le héros en échec, mais pas le tuer** : seul un héros peut tuer un héros, et la partie s'arrête alors.
- **Après cinquante tours complets sans qu'aucune unité n'en attaque une autre, la partie est nulle** : la commande affiche `over — draw by noAttack`. Le nombre de tours sans attaque apparaît dans l'en-tête dès le premier tour sans attaque.

## Le déploiement, avant le premier tour — `setup`

```bash
npm run show-board setup "<camp bas>" "<camp haut>"
```

Avant le premier tour, sans voir ce que fait l'autre, chaque camp :

1. **achète** des cartes communes avec ses cristaux gris ;
2. **pose** celles qu'il veut dans ses deux rangées, avec son héros ;
3. **garde** les autres en main ;
4. **pioche** sa main de départ, et **remet** sous la pioche les cartes qui ne lui conviennent pas.

Le moteur vérifie tout, puis **le camp qui a gardé le plus de cristaux gris commence**. Voir `Docs/PRD.md` §7.1 à §7.3.

Chaque camp s'écrit sur une ligne, **un mot par carte** :

| Le mot | Ce qu'il veut dire |
|---|---|
| `hero:d1` | le héros, en d1 — obligatoire, une seule fois |
| `hero:d1:thief` | le même, avec sa classe : `warrior`, `mage`, `hunter`, `thief`, `priest` ou `druid` |
| `pikeman:c2` | une carte achetée **et posée** en c2 |
| `archer:b1:n` | une carte posée avec sa direction — obligatoire pour un tireur, interdite pour les autres |
| `+pavise` | une carte achetée **et gardée en main** |
| `-card-2` | une carte de la main de départ, **remise sous la pioche** |

Les cartes, leurs prix et les pioches sont ceux de la commande, décrits [plus haut](#les-cartes-et-les-réglages-de-cette-commande). Les réglages viennent de `packages/rules/default.json` : 18 cristaux gris, une main de départ de 4 cartes, deux rangées par camp. Aucune portée maximale n'est fixée par défaut : le réglage `maxRange` existe pour qui en voudrait une.

```bash
npm run show-board setup "hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -card-2" "hero:e8 pikeman:d7 ogre:f7"
```

```
setup — before turn one: what each camp bought, placed and kept

lower: spends 11 of 18 generic crystals · keeps in hand pavise · puts back card-2
upper: spends 7 of 18 generic crystals · keeps in hand nothing · puts back nothing

upper opens — kept 11 generic crystals against 7
upper gains 1 crystal — waiting for a colour

turn 1 — upper to play, consecrating
position: a3:name-fortress+blocks-sight+protects e6:name-fortress+blocks-sight+protects b1:archer-1@lower/ray:4:n/move-1 d1:hero-lower@lower/move-1/hero b2:scout-1@lower/cross:1/move-3 c2:pikeman-1@lower/cross:1/move-1 e2:pikeman-2@lower/cross:1/move-1 d7:pikeman-3@upper/cross:1/move-1 f7:ogre-1@upper/star:1/armor-1 e8:hero-upper@upper/move-1/hero
lower: crystals none · hand 5 · deck 2 · activations 0
upper: crystals none + one to consecrate · hand 4 · deck 2 · activations 0
lower holds pavise, bolt, card-3, card-4, card-5 — deck card-6, card-2
upper holds card-7, card-8, card-9, card-10 — deck card-11, card-12
```

Ce qu'il faut lire :

- **Le camp bas a dépensé 11 cristaux et en a gardé 7 ; le camp haut en a dépensé 7 et gardé 11.** Le camp haut commence donc, et c'est lui qui doit choisir une couleur.
- **La position commence par deux forteresses**, une dans chaque moitié du plateau : `a3` et `e6`. Le moteur les place au hasard. Il tire d'abord la rangée parmi celles que donne le réglage `shelterRanks` (`[3, 4]`), comptée depuis le bord de chaque camp : ici la rangée 3 pour le camp bas, donc la rangée 6 pour le camp haut. Puis il tire une case sur cette rangée pour chaque camp. Comme la commande part toujours du même nombre pour ses tirages, elle place les forteresses aux mêmes cases à chaque fois.
- **Chaque unité posée porte ce que dit sa carte** — le piquier sa croix et sa vitesse, l'ogre son étoile et son armure — et un numéro, parce que deux piquiers sont deux pièces différentes : `pikeman-1`, `pikeman-2`, `pikeman-3`.
- **Le camp bas a remis `card-2`** : elle est sous sa pioche, et il a pioché `card-5` à la place. Sa main compte aussi le Pavois qu'il a gardé.

**Une erreur refuse tout le déploiement,** car une partie ne commence pas à moitié installée. La commande sort en **code 1** avec la raison : acheter plus que le stock, poser une carte qu'on n'a pas achetée, poser hors de ses rangées ou sur une case déjà prise, oublier la direction d'un tireur, remettre une carte qui n'est pas dans la main de départ. Tous les messages sont dans le tableau ci-dessous.

## Tous les messages d'erreur

Chacun de ces messages fait sortir la commande en **code 1**.

> **Ce tableau est vérifié par `scripts/documented-errors.test.ts`.**
>
> - **Chaque ligne est lancée**, et son message comparé mot pour mot.
> - **Le nombre total de lignes est écrit dans le test** : en supprimer une le fait échouer.
> - **Dans l'autre sens**, le test relit `packages/simulation/src/board-views.ts` et `packages/simulation/src/actions.ts`, et vérifie que chacun de leurs messages figure dans un tableau. *(La liste des fichiers relus a été élargie le 2026-10-04 : la lecture des actions venait de déménager dans `actions.ts`, et onze messages avaient échappé au test sans que rien ne le signale.)*
>
> Deux limites. Les messages qui viennent du moteur ou de `scripts/show-board.ts` ne sont vérifiés que dans le premier sens. Les grilles de ce fichier ne sont pas vérifiées : plusieurs sont coupées, ou montrent deux commandes côte à côte.

**Sur la commande elle-même**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board zzz` | unknown view: zzz (expected numbers, names, set, neighbors, between, ray, occupied, movement, homeZone, sight, control, reach, escapes, play, setup, coverage) |
| `npm run show-board names extra` | the "names" view takes 0 arguments, got 1 — for example: npm run show-board names |
| `npm run show-board neighbors` | the "neighbors" view takes 1 argument, got 0 — for example: npm run show-board neighbors d4 |
| `npm run show-board between h1` | the "between" view takes 2 arguments, got 1 — for example: npm run show-board between h1 h5 |
| `npm run show-board movement lower` | the "movement" view takes 2 arguments, got 1 — for example: npm run show-board movement upper "d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2" |

**Sur une case**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board set z9` | not a square name: "z9" (expected a1 to h8, lowercase) |
| `npm run show-board set` | the "set" view takes 1 argument, got 0 — for example: npm run show-board set h4,h5,h6 |
| `npm run show-board set ,,` | the "set" view needs squares, for example: npm run show-board set h4,h5,h6 |

**Sur une position.** *unknown terrain word* est aussi le message qu'on obtient quand on **oublie le camp** d'une unité : sans `@`, la commande croit lire du terrain.

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board sight "e4:blocks-everything"` | unknown terrain word "blocks-everything" in "e4:blocks-everything": expected blocks-all, blocks-lower, blocks-upper, blocks-sight, protects, cost-<n>, range-up-<n>, range-down-<n>, name-<word>, gives-crystal-<n>, or an id and its camp, as in h5:hero@lower |
| `npm run show-board occupied "h5:hero@red"` | unknown camp "red" in "h5:hero@red": expected lower or upper |
| `npm run show-board movement red "h5:hero@upper"` | not a side: red (expected lower or upper) |
| `npm run show-board sight "c3:cost-2+cost-3"` | "c3:cost-2+cost-3" says the cost twice: a position describes a square, it does not update it |
| `npm run show-board sight "c3:blocks-sight+"` | empty word in "c3:blocks-sight+": one + between two words, none at either end |
| `npm run show-board occupied "d4:-@lower"` | bad unit id "-" in "d4:-@lower": letters, digits, dot, dash and underscore, starting with a letter or a digit |
| `npm run show-board occupied "d4:pike@lower/move-x"` | bad speed "x" in "d4:pike@lower/move-x": expected a whole number, zero or more, as in move-3 |
| `npm run show-board occupied "d4:pike@lower/move-1/move-2"` | "d4:pike@lower/move-1/move-2" says how far it walks twice: a placement says each thing once |
| `npm run show-board occupied "d1:a@lower/ray:4:n/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero/extra"` | malformed unit "d1:a@lower/ray:4:n/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero/extra": eight / at most — what it reaches, how far it walks, line, nothing-after-moving, follows, lets-hero-through, its armor, and hero |
| `npm run show-board occupied "e5:ogre@upper/armor-0"` | bad armor "0" in "e5:ogre@upper/armor-0": expected a whole number, one or more, as in armor-1 — none is written by writing nothing |
| `npm run show-board occupied "e1:king@lower/hero/hero"` | "e1:king@lower/hero/hero" says hero twice: a placement says each thing once |
| `npm run show-board occupied "e1:king@lower/hero e2:duke@lower/hero"` | lower already has a hero, king on e1: one hero per camp |
| `npm run show-board occupied "e1:king@lower/hero:elf"` | unknown hero class "elf" in "e1:king@lower/hero:elf": expected warrior, mage, hunter, thief, priest, druid |
| `npm run show-board occupied "e1:king@lower/hero:thief:x"` | malformed hero "hero:thief:x" in "e1:king@lower/hero:thief:x": hero, or hero:<class>, and nothing after |

**Sur une forme**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board coverage h2 ray "h5:hero@upper"` | malformed coverage "ray" in "ray": expected <shape>:<range> or <shape>:<range>:<facing>, as in ray:4:n |
| `npm run show-board coverage h2 disk:4:n "h5:hero@upper"` | unknown shape: disk (expected ray, forwardDiagonals, cone, cross, star, nothing) |
| `npm run show-board coverage h2 ray:x:n "h5:hero@upper"` | bad range "x" in "ray:x:n": expected a whole number, zero or more |
| `npm run show-board coverage h2 ray:4 "h5:hero@upper"` | missing facing in "ray:4": the ray shape needs one (expected n, ne, e, se, s, sw, w, nw) |
| `npm run show-board coverage d4 cross:2:n "h5:hero@upper"` | unexpected facing "n" in "cross:2:n": the cross shape takes none |

**Sur la case interrogée** — `control`, `reach` et `escapes` demandent une case où se tient une unité :

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board control a1 "d1:archer@lower/ray:4:n"` | no unit on a1: control is what a unit holds, so there has to be one |
| `npm run show-board reach a1 "d4:pike@lower/move-2"` | no unit on a1: reach is where a unit can walk, so there has to be one |
| `npm run show-board escapes a8 "h5:hero@upper"` | no unit on a8: escapes are the squares a hero can flee to, so there has to be one |

**Sur une action ou un déploiement.** `play` ne connaît que les dix actions du moteur, et exige un héros dans chaque camp. `npm run match` lit les actions avec le même code, et donne donc les mêmes messages.

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board play lower dance "e1:king@lower/hero e8:queen@upper/hero"` | unknown action: dance (expected endTurn, resign, consecrate, move, attack, playCard, face, usePower, keep, timeout) |
| `npm run show-board play lower consecrate "e1:king@lower/hero e8:queen@upper/hero"` | consecrate needs one colour after a colon, as in consecrate:white |
| `npm run show-board play lower endTurn:white "e1:king@lower/hero e8:queen@upper/hero"` | endTurn takes nothing after a colon |
| `npm run show-board play lower move:e1 "e1:king@lower/hero e8:queen@upper/hero"` | move needs two squares after colons, as in move:c2:c3 |
| `npm run show-board play lower attack:e1:e2:e3 "e1:king@lower/hero e8:queen@upper/hero"` | attack needs two squares after colons, as in attack:c2:c3 |
| `npm run show-board play lower move:e1:e2:d2-d3-d4 "e1:king@lower/hero e8:queen@upper/hero"` | an escort is written <where it stands>-<where it goes>, as in d2-d3 |
| `npm run show-board play lower playCard "e1:king@lower/hero e8:queen@upper/hero"` | playCard needs a card after a colon, as in playCard:bolt:d4 |
| `npm run show-board play lower face:c2 "e1:king@lower/hero e8:queen@upper/hero"` | face needs a square and a direction after colons, as in face:c2:n |
| `npm run show-board play lower face:c2:n:n "e1:king@lower/hero e8:queen@upper/hero"` | face needs a square and a direction after colons, as in face:c2:n |
| `npm run show-board play lower usePower "e1:king@lower/hero e8:queen@upper/hero"` | usePower needs the square of a piece, as in usePower:c2 |
| `npm run show-board play lower resign "e1:king@lower e8:queen@upper/hero"` | lower has no hero on this board: mark one unit with /hero |
| `npm run show-board setup "pikeman:c2" "hero:e8"` | lower has no hero: write hero:<square>, as in hero:d1 |
| `npm run show-board setup "hero:d1 hero:d2" "hero:e8"` | lower writes hero twice |
| `npm run show-board setup "hero:d1:elf" "hero:e8"` | lower's hero is of class elf, which is not one: expected warrior, mage, hunter, thief, priest, druid |
| `npm run show-board setup "hero:d1 foo" "hero:e8"` | cannot read "foo": expected hero:<square>[:<class>], <card>:<square>[:<facing>], +<card> or -<card> |
| `npm run show-board setup "hero:d1 archer:b1:x" "hero:e8"` | not a direction: x (expected n, ne, e, se, s, sw, w, nw) |
| `npm run show-board setup "hero:d1 archer:b1" "hero:e8"` | archer on b1 needs a facing |
| `npm run show-board setup "hero:d1 pikeman:c2:n" "hero:e8"` | pikeman on c2 takes no facing |
| `npm run show-board setup "hero:d1 +ghost" "hero:e8"` | lower buys ghost, a card the list does not know |
| `npm run show-board setup "hero:d1 -card-9" "hero:e8"` | lower puts back card-9, which is not in its opening hand |
| `npm run show-board setup "hero:d3" "hero:e8"` | lower places its hero on d3, outside its home zone |
| `npm run show-board setup "hero:d1 pikeman:c3" "hero:e8"` | lower places pikeman on c3, outside its home zone |
| `npm run show-board setup "hero:d1 ogre:a1 ogre:b1 ogre:c1 ogre:d2" "hero:e8"` | lower spends 20 generic crystals of 18 |
| `npm run show-board setup "hero:d1 pikeman:d1" "hero:e8"` | square d1 already holds unit hero-lower: two units never share a square |
