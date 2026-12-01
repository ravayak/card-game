# `npm run match` — jouer une partie dans le terminal

**On joue une partie coup par coup, en tapant une commande par coup.** La commande applique le coup, affiche ce que le moteur a répondu et le plateau, puis enregistre la partie. On joue les deux camps soi-même.

**Chaque partie a un identifiant**, que `start` affiche quand il la crée : par exemple `2026-10-21T15-49-58-118Z`. Toutes les autres commandes commencent par cet identifiant. On sait donc toujours sur quelle partie on joue, et on reprend une partie inachevée simplement en tapant son identifiant.

Pour revoir ensuite une partie jouée, coup par coup, sans rien y changer, c'est [`npm run replay`](replay.md).

> Pour apprendre à jouer une partie du début à la fin, il faut lire [`Docs/moteur/simulation.md`](../moteur/simulation.md). Ce fichier-ci décrit chaque verbe et chaque fichier de la commande.

## Sommaire

- [Toutes les commandes](#toutes-les-commandes)
- [Chaque commande, avec un exemple](#chaque-commande-avec-un-exemple)
  - [Commencer une partie — `start`](#commencer-une-partie--start)
  - [Partir d'une situation écrite dans un fichier — `start-from`](#partir-dune-situation-écrite-dans-un-fichier--start-from)
  - [Donner sa pioche à un camp — `<camp> deck`](#donner-sa-pioche-à-un-camp--camp-deck)
  - [Revoir le plateau — `show board`](#revoir-le-plateau--show-board)
  - [Revoir le plateau tel qu'un camp le voit — `show board <camp>`](#revoir-le-plateau-tel-quun-camp-le-voit--show-board-camp)
  - [Voir la main et la pioche d'un camp — `show deck <camp>`](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp)
  - [Voir où une carte peut être jouée — `<camp> where <carte>`](#voir-où-une-carte-peut-être-jouée--camp-where-carte)
  - [Jouer — `<camp> <action>`](#jouer--camp-action)
  - [Effacer une situation de départ — `delete-position`](#effacer-une-situation-de-départ--delete-position)
- [Reprendre une partie inachevée](#reprendre-une-partie-inachevée)
- [Repartir d'un coup plus ancien — `at`](#repartir-dun-coup-plus-ancien--at)
- [Les situations de départ écrites dans un fichier](#les-situations-de-départ-écrites-dans-un-fichier)
- [La pioche, et la main qui en vient](#la-pioche-et-la-main-qui-en-vient)
- [Les cartes de la simulation](#les-cartes-de-la-simulation)
- [Ce qu'une partie garde sur le disque](#ce-quune-partie-garde-sur-le-disque)
- [Ce que chaque commande affiche](#ce-que-chaque-commande-affiche)
- [`where` — les cases où une carte peut être jouée](#where--les-cases-où-une-carte-peut-être-jouée)
- [Un mat, du début à la fin](#un-mat-du-début-à-la-fin)
- [Tous les messages d'erreur](#tous-les-messages-derreur)

## Toutes les commandes

`<partie>` est l'identifiant que `start` ou `start-from` a affiché.

| Ce qu'on tape | Ce que ça fait |
|---|---|
| `npm run match -- start "<position>" [camp qui commence]` | [commence une partie](#commencer-une-partie--start) sur ce plateau, et affiche son identifiant |
| `npm run match -- start-from checkmate-in-the-corner` | [commence une partie](#partir-dune-situation-écrite-dans-un-fichier--start-from) à partir d'une situation écrite dans `packages/simulation/positions/`, et affiche son identifiant |
| `npm run match -- <partie> lower deck snare,bolt,archer` | [donne sa pioche](#donner-sa-pioche-à-un-camp--camp-deck) au camp bas, avant le premier coup |
| `npm run match -- <partie> show board` | [réaffiche le plateau](#revoir-le-plateau--show-board), sans rien jouer |
| `npm run match -- <partie> show board lower` | [réaffiche le plateau tel que le camp bas le voit](#revoir-le-plateau-tel-quun-camp-le-voit--show-board-camp) |
| `npm run match -- <partie> show deck lower` | [affiche la main et la pioche](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp) du camp bas |
| `npm run match -- <partie> lower where snare` | [affiche les cases où le camp bas peut jouer cette carte](#voir-où-une-carte-peut-être-jouée--camp-where-carte), sans la jouer |
| `npm run match -- <partie> lower consecrate:white` | [joue une action](#jouer--camp-action) pour le camp bas |
| `npm run match -- <partie> at 3 lower move:c2:c3` | [repart du coup 3](#repartir-dun-coup-plus-ancien--at) dans une nouvelle partie, et y joue cette action |
| `npm run match -- <partie> rename "le mat du PRD"` | [pose un nom libre](#nommer-une-partie--rename) sur la partie — son identifiant ne bouge pas |
| `npm run match -- <partie> save-as mon-essai` | [garde sa position](#garder-une-position-comme-situation-de-départ--save-as) comme situation de départ, réutilisable par `start-from` |
| `npm run match -- <partie> keep-as mate-in-nine` | [garde la partie entière](#garder-une-partie-comme-partie-de-référence--keep-as) comme **partie de référence** du dépôt, à rejouer |
| `npm run match -- <partie> delete` | [efface la partie](#effacer-une-partie--delete) — son dossier entier, et sans retour |
| `npm run match -- delete-position a-start-of-mine` | [efface une situation de départ](#effacer-une-situation-de-départ--delete-position) — son fichier, et sans retour |

## Chaque commande, avec un exemple

Toutes les sorties de cette partie sont copiées du terminal. Elles se suivent : c'est la même partie, commande après commande.

### Commencer une partie — `start`

```bash
npm run match -- start "<position>" [camp qui commence]
```

On écrit les pièces du plateau ([comment écrire une position](show-board.md#écrire-une-position)). Le camp qui commence est facultatif : sans lui, c'est le camp bas.

Exemple : un héros Voleur en e1, un héros Mage en e8, un piège caché du camp haut en b3, et le camp haut qui commence.

```
$ npm run match -- start "e1:thief@lower/move-1/hero:thief b3:killer@upper/hidden e8:mage@upper/move-1/hero:mage" upper
saved 2026-10-21T15-49-58-118Z

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  ×  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  T  .  .  .

  T  e1  thief@lower · hero
  m  e8  mage@upper · hero
  ×  b3  upper's killer — an object, and it goes once it has served, and the other camp does not see it

turn 1 — upper to play, consecrating · awaiting a colour
lower  crystals none · hand none · deck 0
upper  crystals none · hand none · deck 0
to start again from here: b3:killer@upper/hidden e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage
```

`2026-10-21T15-49-58-118Z` est l'identifiant de la nouvelle partie. C'est aussi le nom de son dossier dans `packages/simulation/matches/`. Toutes les commandes suivantes de cet exemple commencent par lui.

### Partir d'une situation écrite dans un fichier — `start-from`

```bash
npm run match -- start-from checkmate-in-the-corner
```

On écrit une fois, dans un fichier, la position et les pioches qu'on veut retrouver. Voir [les situations de départ écrites dans un fichier](#les-situations-de-départ-écrites-dans-un-fichier).

### Donner sa pioche à un camp — `<camp> deck`

```
$ npm run match -- 2026-10-21T15-49-58-118Z lower deck snare,bolt,archer,blink,second-wind
lower got 5 cards — 4 in hand, 1 in deck
```

Le camp bas reçoit cinq cartes. Les quatre premières vont dans sa main, la cinquième reste dans la pioche. La sortie redessine le plateau sous cette phrase, et la ligne du camp bas devient :

```
lower  crystals none · hand snare, bolt, archer, blink · deck 1
```

**La phrase du haut compte sur le moteur**, elle ne recopie pas ce qui a été tapé *(story 4.1.5)*. Une main est les `handSize` premières cartes de la pioche — **4** dans les réglages du PRD — donc trois cartes données atterrissent **toutes** en main et la pioche reste vide :

```
$ npm run match -- 2026-10-21T15-49-58-118Z upper deck snare,bolt,archer
upper got 3 cards — 3 in hand, 0 in deck
```

C'était la question de l'utilisateur, le 2026-10-28 : *« l'affichage me dit que j'ai en main 3 cartes mais rien dans le deck ??? »*. La phrase dit les deux nombres côte à côte.

La pioche se donne **avant le premier coup** de la partie.

### Revoir le plateau — `show board`

```
$ npm run match -- 2026-10-21T15-49-58-118Z show board
```

Affiche le même plateau qu'après le dernier coup, sans rien jouer. Il montre tout, y compris le piège caché en b3.

### Revoir le plateau tel qu'un camp le voit — `show board <camp>`

```
$ npm run match -- 2026-10-21T15-49-58-118Z show board lower
     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  T  .  .  .

  T  e1  thief@lower · hero
  m  e8  mage@upper · hero
  …
```

Le camp bas ne voit pas le piège caché du camp haut : b3 est vide pour lui. C'est la seule différence avec `show board`.

### Voir la main et la pioche d'un camp — `show deck <camp>`

```
$ npm run match -- 2026-10-21T15-49-58-118Z show deck lower
lower
  hand    snare v1, bolt v1, archer v1, blink v1
  deck    second-wind v1          (in drawing order)
```

**Le numéro est la version de la carte** *(4.1.4)*, celle que la partie a figée quand on lui a donné sa pioche. Il est **écrit dans son `match.json`**, jamais déduit — c'est ainsi qu'on sait laquelle a servi. Une partie d'avant la story n'en a pas écrit : elle n'affiche que les noms, ce qui est la réponse honnête.

### Voir où une carte peut être jouée — `<camp> where <carte>`

```bash
npm run match -- 2026-10-21T15-49-58-118Z lower where snare
```

Affiche les cases sur lesquelles le joueur aurait le droit de cliquer pour jouer cette carte, sans la jouer. Voir [`where` en détail](#where--les-cases-où-une-carte-peut-être-jouée).

### Jouer — `<camp> <action>`

```
$ npm run match -- 2026-10-21T15-49-58-118Z upper consecrate:white
upper consecrates it white
upper has nothing left to draw
…
turn 1 — upper to play, free · one activation left
```

Le camp haut donne la couleur blanche au cristal qu'il vient de gagner. La liste des actions est dans [`show-board.md`](show-board.md#les-dix-actions).

On peut jouer plusieurs actions en une commande, séparées par une virgule : `npm run match -- 2026-10-21T15-49-58-118Z upper move:e8:e7,endTurn`.

### Nommer une partie — `rename`

Une partie s'appelle par l'heure de sa création, et c'est illisible. On lui pose un nom :

```bash
npm run match -- 2026-10-21T15-49-58-118Z rename "le mat du PRD"
# → renamed 2026-10-21T15-49-58-118Z — le mat du PRD
```

**L'identifiant ne bouge jamais** : c'est toujours lui qu'on tape, et c'est toujours lui qui nomme le dossier. Le nom est là pour s'y retrouver — la page `/simulation` l'affiche en gros, et l'identifiant en petit dessous.

Les guillemets sont ceux du shell : sans eux, `rename le mat du PRD` marche aussi, les mots sont recollés.

### Sauvegarder une position comme situation de départ — `save-as`

L'inverse exact de `start-from` : l'un lit `packages/simulation/positions/<nom>.json`, l'autre l'écrit.

```bash
npm run match -- 2026-10-21T15-49-58-118Z save-as mon-essai
# → saved packages/simulation/positions/mon-essai.json — 5 pieces, lower opens, seed 2149610151
#   start again with: start-from mon-essai
#   crystals and the turn are not kept: a situation is a start
```

Ce qu'il écrit : **le plateau**, le **camp au trait** (pour que la partie continue au lieu de recommencer), ce que chaque camp **possède** — sa main puis sa pioche —, et la **graine**, pour que la situation se rejoue pareil.

**Ce qu'il ne garde pas**, et la commande le dit : les cristaux, le numéro du tour et la phase. Une situation est un **départ**.

`at <n>` est accepté, et garde la position **telle qu'elle était à ce coup-là** :

```bash
npm run match -- 2026-10-21T15-49-58-118Z at 3 save-as avant-la-bourde
```

**Un nom déjà pris est refusé, jamais écrasé.** Ces fichiers sont commités dans git : on en choisit un autre, ou on déplace l'ancien soi-même.

Le nom devient un nom de fichier **et** un argument de `start-from`, donc il ne porte que des minuscules, des chiffres et des tirets.

### Garder une partie comme partie de référence — `keep-as`

*Story 4.1.7.*

`packages/simulation/matches/` est **ignoré par git** : les parties qu'on joue restent sur sa machine, et le dépôt n'en livre aucune. `packages/simulation/replays/`, lui, est **commité**.

```bash
npm run match -- 2026-10-21T15-49-58-118Z keep-as mon-essai
# → kept 2026-10-21T15-49-58-118Z as packages/simulation/replays/mon-essai/match.json — 54 moves
#   replay it with: --from mon-essai
#   commit it, or it stays on this machine only
```

Ce qu'il écrit : **le même `match.json`**, dans `replays/<nom>/` au lieu de `matches/<id>/`, avec son `id` remplacé par le nom tapé. Une partie de référence **est** une partie, lue depuis un autre dossier.

> ⚠️ **Pourquoi un verbe plutôt qu'un `cp -r`.** Le dossier porte le nom, et `match.json` porte **aussi** la clé `id`. Copier à la main laisse les deux en désaccord, et la partie ne se lit plus. Le verbe les pose ensemble.

**Ce qu'il n'écrit pas** : ni le curseur de rejeu, ni les deux fichiers de `full`. Un signet et un affichage ne sont pas la partie, et les deux atterriraient dans un dossier commité.

**Pas de `at <n>`**, contrairement à `save-as` : une partie de référence se rejoue **en entier**, c'est à ça qu'elle sert. Qui veut un début dérive — `at <n>` suivi d'une action — et garde la branche.

Le nom devient un nom de dossier **et** un argument de `--from`, donc il ne porte que des minuscules, des chiffres et des tirets. **Un nom déjà pris est refusé, jamais écrasé** : ces fichiers sont dans git.

#### Ce qu'une partie de référence refuse

**Tout ce qui l'écrirait.** Elle est commitée ; la réécrire ferait d'un `git status` sale la conséquence d'un clic.

| La ligne | Sur une partie de référence |
|---|---|
| `npm run replay -- --from <nom>`, puis `next`, `back`, `end`, `show`, `full` | ✅ — c'est tout l'objet |
| `<nom> show board`, `<nom> <camp> where <carte>` | ✅ — des lectures |
| `<nom> save-as <position>` | ✅ — ça écrit une **situation**, pas la partie |
| `<nom> <camp> <action>`, `<nom> <camp> deck …`, `<nom> rename`, `<nom> delete`, `<nom> keep-as` | ❌ |

```
mate-in-nine is a reference match: it can be replayed, not played — try --from mate-in-nine
```

> ⚠️ **Sans ce refus, le défaut serait silencieux.** Les parties s'écrivent dans `matches/`, donc jouer un coup sur une référence créerait `matches/<le même nom>/` — une **copie** qui passe devant l'original à la lecture suivante, et on croirait jouer la partie du dépôt.

#### La partie que le dépôt livre

`replays/mate-in-nine/` porte **la partie du §11 du [PRD](../PRD.md)**, du déploiement au mat : neuf tours, 54 coups, des cartes jouées, et `{ "winner": "lower", "because": "checkmate" }` au dernier.

Ses coups ne s'inventent pas : ils viennent de `packages/cards/armies-deployed.test.ts` *(story 3.20)*, rejoués ligne à ligne par cette commande. **Et un test la rejoue** — `packages/simulation/src/replays.test.ts` — parce qu'une partie commitée est figée là où le moteur ne l'est pas : le jour où une règle change, elle cesserait de mater **en silence**.

### Effacer une partie — `delete`

```bash
npm run match -- 2026-10-21T15-49-58-118Z delete
# → deleted 2026-10-21T15-49-58-118Z — 2 moves, and everything that was kept of it
```

**Le dossier entier** s'en va : le journal et les deux fichiers que `full` écrit. Un rejeu ouvert sur elle s'arrête avec elle — et depuis la 4.1.7 son curseur n'est plus dans ce dossier, mais à la racine de la simulation.

Ça marche aussi sur une partie dont le journal est **illisible** — c'est même le premier cas qui le demande : jusqu'ici le message disait *« delete it »* et aucune commande ne le pouvait.

> ⚠️ **`delete` ne vaut que pour une partie.** Une situation de départ s'efface avec `delete-position`, juste en dessous — et c'est un verbe à part exprès : les deux choses ne vivent pas au même endroit, et l'une est commitée.

### Effacer une situation de départ — `delete-position`

```bash
npm run match -- delete-position a-start-of-mine
# → erased packages/simulation/positions/a-start-of-mine.json — git brings it back if it was committed
```

**Son fichier s'en va, et rien d'autre.** Trois choses à savoir :

- **Aucune partie n'en souffre.** Une partie copie la position dans son propre `match.json` au moment où elle commence — c'est d'ailleurs pourquoi ce fichier est si gros. Effacer la situation dont elle vient ne la rend pas injouable.
- **`positions/` est commité**, donc `git checkout` la ramène. C'est ce que dit la dernière moitié du message.
- **Le verbe ne nomme aucune partie**, comme `start` et `start-from` : il ne parle pas d'une partie, il parle d'un fichier du dépôt.

> ⚠️ **Deux portes, et la seconde protège le dépôt.** Le nom doit être un de ceux que le dossier liste **lui-même** — donc ni `..`, ni `.`, ni un chemin. Et le fichier doit être là où **cette exécution écrit** : sous `CARD_SIMULATION`, un agent ne peut pas effacer une situation commitée du paquet, il reçoit *« it belongs to the package, and this run writes elsewhere »*.

> ⚠️ **Décidé deux fois, et dans les deux sens.** Le 2026-10-25 l'utilisateur répondait *« non — git s'en occupe »* ; le 2026-10-27, après avoir utilisé la page, il a demandé *« une liste déroulante qu'on doit également pouvoir supprimer »*. Les deux phrases sont dans l'annexe 3 de `implementation-artifacts/STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md`.

## Reprendre une partie inachevée

Il suffit de taper la commande suivante avec l'identifiant de la partie. Elle reprend là où on s'était arrêté, même si d'autres parties ont été commencées depuis :

```bash
npm run match -- 2026-10-21T15-49-58-118Z lower endTurn
```

Pour retrouver l'identifiant d'une ancienne partie, on regarde les noms des dossiers de `packages/simulation/matches/`. Ils commencent par la date et l'heure où la partie a été créée.

## Repartir d'un coup plus ancien — `at`

Pour essayer une autre suite à partir d'un coup donné, on écrit `at` et le numéro du coup juste après l'identifiant. La partie d'origine n'est pas modifiée : la commande crée une **nouvelle partie**, qui reprend les coups jusqu'à celui-là, puis joue la nouvelle action.

```
$ npm run match -- 2026-10-21T16-12-58-397Z at 1 upper endTurn
2026-10-21T16-12-58-397Z derives at move 1 — the new match is 2026-10-21T16-12-59-992Z
…
```

Ici, la partie d'origine compte trois coups. La nouvelle, `2026-10-21T16-12-59-992Z`, garde le premier et joue `upper endTurn` à la place du deuxième. On continue ensuite la nouvelle partie avec son propre identifiant.

`at` marche aussi avec `show` et `where`, pour regarder la partie à ce coup-là sans rien jouer : `npm run match -- 2026-10-21T15-49-58-118Z at 0 show board`.

`at 0` veut dire : avant le premier coup. Le dernier numéro possible est le nombre de coups joués ; avec lui, la commande joue normalement, à la fin de la partie.

**Si le coup est refusé, aucune partie n'est créée.** On tape `at` sans voir le plateau à ce coup-là, donc on se trompe souvent — et une partie qui ne contiendrait qu'un refus ne servirait à rien. La commande affiche le refus, et `packages/simulation/matches/` ne bouge pas :

```
$ npm run match -- 2026-10-24T13-35-23-918Z at 1 lower move:a1:a2
2026-10-24T13-35-23-918Z derives nothing at move 1: the move was refused

refused move a1 a2 by lower: it is not lower to play
…
```

*(C'est la seule exception à la règle juste au-dessous, « un coup refusé est quand même écrit dans le journal » : ici il n'y a pas encore de journal où l'écrire.)*

## Les situations de départ écrites dans un fichier

Une position de cinq pièces fait déjà quarante caractères, et il faut encore donner les deux pioches. Pour ne pas tout retaper, on l'écrit une fois dans un fichier de `packages/simulation/positions/` :

```json
// packages/simulation/positions/checkmate-in-the-corner.json
{
  "position": "a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage",
  "opening": "lower",
  "decks": {
    "lower": ["snare", "bolt"],
    "upper": []
  },
  "seed": 2026
}
```

```bash
npm run match -- start-from checkmate-in-the-corner
→ saved 2026-10-21T15-30-42-803Z — from packages/simulation/positions/checkmate-in-the-corner.json
```

La partie obtenue est exactement celle qu'on aurait obtenue en tapant la position et les deux pioches à la main.

| La clé | Ce qu'elle contient |
|---|---|
| `position` | **obligatoire** — le plateau, sur une ligne, comme on l'écrirait après `start` |
| `opening` | facultative — le camp qui ouvre, `lower` ou `upper`. Sans elle, c'est le camp bas |
| `decks` | facultative — la pioche de chaque camp. Un camp absent joue sans pioche |
| `seed` | facultative — le nombre dont partent les tirages au sort. Avec la même valeur, la partie tire les mêmes cases à chaque fois. Sans elle, la commande en prend une au hasard |

**Il n'y a pas de clé pour la main.** La main, ce sont les quatre premières cartes de la pioche (voir plus bas). Une clé de plus permettrait d'écrire une carte en main qui ne serait pas dans la pioche. Pour commencer avec une carte en main, on la met en tête de la pioche.

**Une clé inconnue arrête la commande, et elle la nomme.** Sans ça, `deck` écrit à la place de `decks` lancerait la partie avec deux pioches vides, sans prévenir.

**Le nom du fichier dit ce qu'il contient** : `checkmate-in-the-corner.json`, pas `payload-1.json`. Un test refuse un nom qui contient un chiffre.

**`packages/simulation/positions/` est commité**, contrairement à `packages/simulation/matches/`. Une partie, on la rejoue ou on la jette ; une situation de départ, on veut la garder.

## La pioche, et la main qui en vient

**On donne une seule liste par camp : sa pioche.** La commande met les quatre premières cartes dans la main, comme au début d'une vraie partie, et le reste forme la pioche. Le moteur ne mélange jamais rien : **on choisit donc sa main en choisissant l'ordre de la pioche.** Une carte qu'on veut essayer tout de suite, on la place parmi les quatre premières.

Un camp sans pioche joue seulement avec les pièces du plateau. C'est ce qu'il faut pour étudier un mat.

**La pioche se donne avant le premier coup.** Ensuite, la commande la refuse.

## Les cartes de la simulation

```json
// packages/simulation/cards.json
{ "cards": ["archer", "pikeman", "snare", "second-wind", "blink", "bolt"] }
```

Ce fichier liste les **identifiants** des cartes qu'on peut utiliser dans une partie. On le tient à jour à la main ; la commande va chercher la définition de chaque carte dans `packages/cards/`, **à sa version courante**. Pour retirer une carte de la simulation, on retire sa ligne.

⚠️ **Ce n'est pas une pioche, et ce n'est plus ce qu'une partie emporte** *(4.1.4)*. Il dit ce qu'une pioche a le droit de nommer, et ce que `<camp> where <carte>` accepte de regarder. Ce qu'une partie écrit dans son `match.json`, ce sont les cartes de ses **pioches**, pas cette liste.

Un identifiant qu'on ne trouve dans aucun fichier de `packages/cards/` arrête la commande, qui le nomme. Cela attrape une faute de frappe, ou une carte qui a été supprimée.

## Garder la partie dans la base plutôt que dans un fichier

*(Story 4.2.)* Deux options, et elles vont ensemble.

```bash
npm run match -- --store db --scope local start "d1:king@lower/move-1/hero d8:queen@upper/move-1/hero"
# → saved 01a22806-e06e-7ccb-b84a-e83665923523

npm run match -- --store db --scope local 01a22806-e06e-7ccb-b84a-e83665923523 lower consecrate:white
npm run match -- --store db --scope local 01a22806-e06e-7ccb-b84a-e83665923523 show board
```

| L'option | Ce qu'elle dit | Sa valeur par défaut |
|---|---|---|
| `--store file` · `--store db` | **où la partie est gardée** : dans un fichier, ou dans la base | `file` |
| `--scope local` · `--scope prod` | **quel environnement** de la base on lit et on écrit | **aucune** |

### ⚠️ L'environnement ne se devine jamais

```bash
npm run match -- --store db show board
# → --store db needs --scope local or prod: it is never guessed
```

**La même base porte les deux environnements** — c'est tout l'intérêt de la colonne `scope`. Une valeur devinée ferait lire `local` à qui voulait `prod`, ou, dans l'autre sens, **écrire dans les vraies parties**. Donc la commande refuse et nomme les deux valeurs.

Et le donner **sans** la base est une erreur aussi, pas une option qu'on ignore — celui qui l'a tapé croit lire la base :

```bash
npm run match -- --scope local show board
# → --scope belongs to --store db: files hold no environment
```

### Les fichiers restent le défaut

Jouer un coup ne doit pas demander Docker. Sans option, la commande écrit dans `packages/simulation/matches/`, comme avant, et **toute la suite de tests tourne sans rien installer**.

### De quoi la base a besoin

| Variable | À quoi elle sert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | l'adresse de la base — le même nom que l'application emploie déjà |
| `SUPABASE_SERVICE_ROLE_KEY` | la clé qui passe le RLS |

```bash
npm run match -- --store db --scope local show board
# → the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again
```

#### On ne les retape pas — elles vivent dans `.env.local`

`npm run match` et `npm run replay` **lisent `.env.local` à la racine du dépôt** avant tout le reste, donc les deux variables se posent **une fois** :

```bash
# .env.local — ignoré par git, parce que la clé est un secret
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54421
SUPABASE_SERVICE_ROLE_KEY=<ce que supabase status affiche>
```

[`.env.example`](../../.env.example) porte les deux noms sans leurs valeurs, et lui est commité : il dit quoi remplir.

- **Ne pas avoir ce fichier n'est pas une erreur.** Jouer en fichiers n'a besoin de rien ; c'est `--store db` qui réclame, en nommant ce qui manque.
- **Ce qui est déjà dans l'environnement gagne**, donc parler à une autre base pour une seule commande reste possible :
  ```bash
  NEXT_PUBLIC_SUPABASE_URL=https://ailleurs.supabase.co npm run match -- --store db --scope prod show board
  ```

**Pourquoi la clé de service et pas celle du navigateur.** Les deux tables ont RLS **activé et forcé**, et tous les droits sont retirés à `anon` et `authenticated` : la clé publiable ne peut ni les lire ni les écrire. C'est voulu — l'authentification des joueurs est l'Epic 5, et d'ici là seule une clé de service entre.

⚠️ **Son nom ne commence pas par `NEXT_PUBLIC_`, et c'est ce qui la protège** : Next.js n'embarque dans ce qu'il envoie au navigateur que les variables qui portent ce préfixe.

Les valeurs de la base locale se lisent avec `npm run db:start` — voir [`base.md`](base.md).

### Ce qui change, et ce qui ne change pas

| | Fichier | Base |
|---|---|---|
| **l'identifiant d'une partie neuve** | `2026-11-29T15-34-17-917Z`, qui est le nom de son dossier | un `uuid` de **version 7**, donc trié dans l'ordre des naissances |
| **la mise en place et les lignes tapées** | `match.json` | une ligne de la table `match` |
| **le témoin** — ce que le moteur a répondu | `moves.jsonl` | une ligne de `match_move` **par coup** |
| **les cartes** | `packages/cards/`, un fichier par version | les mêmes fichiers : une carte est commitée dans git |
| **les situations de départ** | `packages/simulation/positions/` | les mêmes fichiers |
| **les parties de référence** | `packages/simulation/replays/`, commitées | les mêmes fichiers : une table n'est pas dans git |

## Ce qu'une partie garde sur le disque

Chaque partie a son dossier, `packages/simulation/matches/<identifiant>/`. Le dossier `packages/simulation/matches/` est ignoré par git.

```
packages/simulation/matches/
  2026-10-04T12-23-47-218Z/
    match.json      le journal : la position, les réglages, les pioches, les cartes, et toutes les lignes tapées
    moves.jsonl     un coup par ligne : ce que le moteur a répondu, et à quelle heure
  2026-10-04T12-23-51-334Z/
    match.json      une partie dérivée de la première : son journal dit de laquelle
```

### `moves.jsonl` — le témoin

*(Story 4.2.)* Un objet JSON **par ligne**, ajouté au bout du fichier à chaque coup :

```json
{"n":1,"at":"2026-11-29T15:41:09.563Z","side":"lower","typed":"lower consecrate:white","events":[{"type":"consecrated","side":"lower","count":1}]}
```

**Il ne sert pas à rejouer** — `match.json` suffit pour ça. Il sert à **vérifier** : au rejeu on recalcule, on compare, et le premier coup qui diffère est le défaut qu'on cherchait.

> **Pourquoi en avoir besoin si le moteur est déterministe.** Parce que « déterministe » est une affirmation **sur le moteur**, pas une garantie. Si une date, un tirage au hasard ou un ordre de parcours s'y glisse un jour, le rejeu ne redonnera pas ce qui s'est passé — et c'est exactement le jour où on en a besoin. Sans ce fichier, on rejouerait, on obtiendrait un résultat propre, et on concluerait que tout va bien.

**Un objet par ligne, et le fichier s'ouvre en ajout.** Un tableau JSON demanderait de relire tout le fichier, d'y pousser le coup et de le réécrire en entier : un programme coupé pendant cette réécriture perdrait **la partie entière**. Une ligne ajoutée au bout ne touche pas celles d'avant.

Le journal, `match.json`, contient exactement ceci :

```json
{
  "id": "2026-10-21T15-31-11-470Z",
  "position": "e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 c3:killer@upper e8:mage@upper/move-1/hero:mage",
  "opening": "lower",
  "rules": { "activationsPerTurn": 1, "crystalCap": 10, "handSize": 4, "…": "…" },
  "decks": { "lower": ["snare", "bolt", "archer"], "upper": [] },
  "cards": [ { "id": "snare", "v": 1 }, { "id": "bolt", "v": 1 }, { "id": "archer", "v": 1 } ],
  "played": [
    { "by": "lower", "action": "consecrate:white" },
    { "by": "lower", "action": "move:c2:c3" }
  ],
  "seed": 2149610151
}
```

On y trouve la mise en place, les lignes tapées, et **la liste des cartes dont la partie se sert, avec le numéro de version de chacune**.

### `rules` — les chiffres de **cette** partie

*(Story 4.2.)* Le plafond de cristaux, la taille de la main, les activations par tour : tout ce que le jeu règle.

Ils sont lus **une seule fois**, dans [`packages/rules/default.json`](../../packages/rules/default.json), au moment où la partie naît. Ensuite **plus rien ne regarde ce fichier**.

> **Pourquoi.** Avant cette story ils n'étaient pas écrits du tout : chaque lecture d'une partie reprenait `default.json`. Donc changer un chiffre là-dedans faisait rejouer autrement **toutes les parties déjà enregistrées**, en silence, et aucun test ne le voyait. Une partie de la veille se rejouait avec les règles du jour.

⚠️ **Une partie sans `rules` est refusée** — « it carries no rules ». Reprendre les chiffres du jour quand ils manquent serait exactement le défaut qu'on vient de fermer.

### `cards` — ce que la partie fige, et quand

*(Story 4.1.4. Avant elle, ce champ portait la **définition entière** des 38 cartes du jeu : près de 900 lignes pour une partie qui n'en joue aucune.)*

| Quand | Ce que `cards` contient |
|---|---|
| après `start` | **ce que les pièces de la position nomment** — un Chambellan posé sur `c1` est une carte, lui aussi. Rien d'autre : les deux pioches sont vides |
| après `<partie> lower deck snare,bolt` | les deux, **à leur version courante** |
| après `<partie> upper deck pikeman` | les trois |
| après `start-from <situation>` | les cartes des pioches de la situation, à leur version courante |

**Les cartes vivent dans `packages/cards/`, un dossier par carte et un fichier par version** : `packages/cards/archer/1.json`. Le numéro de version **est le nom du fichier**, et rien d'autre.

> ### On ne modifie jamais une carte. On en écrit une nouvelle version.
>
> On corrige l'Archer demain : ça fait un `archer/2.json`, et `archer/1.json` ne bouge pas. La partie d'hier pointe sur `{ "id": "archer", "v": 1 }` et rejoue **exactement** pareil ; une partie neuve prend la v2.

**Et on voit laquelle a servi** : `show deck <camp>` imprime `archer v1`.

⚠️ **Une partie écrite avant cette story se lit encore.** Son `cards` porte les corps entiers ; la commande reconnaît les deux formes et n'en convertit aucune. `matches/` est ignoré par git : les parties ne sont nulle part ailleurs, et une conversion ratée les perdrait.

**`seed` est le nombre dont partent les tirages au sort.** Le moteur tire certaines cases au sort ; rejouer les mêmes lignes ne suffit donc pas, il faut aussi retirer les mêmes cases. `start` choisit ce nombre au hasard et l'écrit ici, une fois pour toutes. Une partie dérivée garde celui de la partie dont elle vient.

**Une partie se rejoue donc des mois plus tard**, même si `packages/simulation/cards.json` a changé, et même si le prix d'une de ses cartes a changé — parce qu'un prix qui change écrit une **version neuve**, et que la partie nomme la sienne. L'état du moteur n'est jamais écrit dans ce fichier : à chaque commande tapée, elle rejoue la partie depuis ses lignes.

## Ce que chaque commande affiche

Dans l'ordre :

1. **ce que le moteur a répondu**, un événement par ligne ;
2. **le plateau**, suivi d'une ligne par pièce qui dit de quelle carte elle vient — sans cette légende, un plateau de huit pièces est illisible ;
3. **l'état des deux camps**, et ce que le moteur attend.

Voici quatre commandes — un piquier marche sur le piège du camp haut :

```bash
npm run match -- start "e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 c3:killer@upper e8:mage@upper/move-1/hero:mage"
# → saved 2026-10-21T15-31-11-470Z
npm run match -- 2026-10-21T15-31-11-470Z lower deck snare,bolt,archer
npm run match -- 2026-10-21T15-31-11-470Z lower consecrate:white
npm run match -- 2026-10-21T15-31-11-470Z lower move:c2:c3
```

Le quatrième affiche ceci, copié du terminal :

```
lower moves pikeman from c2 to c3
lower spends 1 activation — 0 left
upper's object on c3 springs, and is gone
killer kills pikeman on c3

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  T  .  .  .

  T  e1  thief@lower · hero
  m  e8  mage@upper · hero

turn 1 — lower to play, free · no activation left
lower  crystals white · hand snare, bolt, archer · deck 0
upper  crystals none · hand none · deck 0
to start again from here: e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage
```

**Le plateau dessiné et la dernière ligne ne disent pas toujours la même chose, et c'est voulu.**

- Le **dessin** montre les pièces telles qu'elles sont en ce moment, avec les bonus et les effets en cours.
- La ligne **`to start again from here:`** écrit les pièces telles que leurs cartes les impriment. C'est elle qu'on recopie après `start` pour repartir de cette position.

Tant qu'aucun effet ne dure, les deux sont identiques.

**Un coup refusé affiche le refus et ne change rien.** La partie reste où elle était, et on tape autre chose. Le coup refusé est quand même écrit dans le journal : le journal garde tout ce qu'on a tapé, pas seulement ce qui a marché.

## `where` — les cases où une carte peut être jouée

`where` ne joue rien : elle affiche les cases sur lesquelles le joueur aurait le droit de cliquer. Les exemples qui suivent sont copiés du terminal, sur la même partie — le héros bas en `e1`, le héros haut en `e8` :

```bash
npm run match -- start "e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage"
# → saved 2026-10-21T15-31-10-431Z
npm run match -- 2026-10-21T15-31-10-431Z lower deck snare,bolt,force-wall
```

```
$ npm run match -- 2026-10-21T15-31-10-431Z lower where snare
snare — choice 1 of 1: a square — empty, in your own camp, hiding no object, sheltering nobody
  a1 b1 c1 d1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2
```

`e1` n'est pas dans la liste, parce que le héros s'y tient.

Une carte qui demande **plusieurs** choix affiche un bloc par choix. Quand un choix se compte à partir d'un autre, il faut d'abord donner la case du premier :

```
$ npm run match -- 2026-10-21T15-31-10-431Z lower where force-wall
force-wall — choice 1 of 2: a friend unit
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  name choice 1 first: where force-wall <square>

$ npm run match -- 2026-10-21T15-31-10-431Z lower where force-wall e1
force-wall — choice 1 of 2: a friend unit — you clicked e1
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  d1 f1 d2 e2 f2
```

À l'Epic 4, l'écran de jeu allumera les cases avec la même fonction du moteur : la commande et l'écran posent la même question.

## Un mat, du début à la fin

```bash
npm run match -- start-from checkmate-in-the-corner
# → saved 2026-10-21T15-30-42-803Z
npm run match -- 2026-10-21T15-30-42-803Z lower consecrate:white
npm run match -- 2026-10-21T15-30-42-803Z lower endTurn
npm run match -- 2026-10-21T15-30-42-803Z upper consecrate:white
npm run match -- 2026-10-21T15-30-42-803Z upper face:h1:w
npm run match -- 2026-10-21T15-30-42-803Z upper endTurn
```

Au départ, les trois pièces du camp haut ferment presque toutes les cases autour du héros bas. L'archer de `h1` tire vers le **nord** : `b1` reste donc libre, et le héros bas n'est pas en échec. Le camp haut tourne cet archer vers l'ouest, puis finit son tour.

Les deux dernières commandes affichent ceci :

```
$ npm run match -- 2026-10-21T15-30-42-803Z upper face:h1:w
upper turns archer-2 to face w
upper spends 1 activation — 0 left

$ npm run match -- 2026-10-21T15-30-42-803Z upper endTurn
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

*(Chaque commande affiche aussi le plateau et l'état des deux camps ; on les a retirés ici.)* Pour obtenir les cinq lignes en une seule commande, on donne les deux actions ensemble : `npm run match -- 2026-10-21T15-30-42-803Z upper face:h1:w,endTurn`.

## Tous les messages d'erreur

Chacun de ces messages fait sortir la commande en **code 1**.

> **Ces tableaux sont vérifiés par `scripts/documented-errors.test.ts`.** Le test lance chaque ligne et compare le message mot pour mot. Dans l'autre sens, il relit `packages/simulation/src/saved-match.ts`, `packages/simulation/src/actions.ts` et `packages/simulation/src/card-store.ts`, et vérifie que chacun de leurs messages figure dans un tableau. Il vérifie de la même façon les messages de [`show-board.md`](show-board.md#tous-les-messages-derreur), de [`replay.md`](replay.md#tous-les-messages-derreur) et de [`check-cards.md`](check-cards.md#tous-les-messages-derreur).

**Ceux d'une ligne de commande.** Dans ces exemples, `2026-10-21T15-49-58-118Z` est une partie qui existe.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run match` | a verb is needed: start, start-from, delete-position, or a match followed by show, delete, rename, save-as, keep-as, <camp> deck, <camp> where or <camp> <action> |
| `npm run match -- start` | start needs a position, as in start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" |
| `npm run match -- start "…" middle` | not a side: middle (expected lower or upper) |
| `npm run match -- start-from` | start-from needs a name, as in start-from checkmate-in-the-corner |
| `npm run match -- start-from nope` | there is no position called nope: look in packages/simulation/positions/ |
| `npm run match -- show board` | name the match first, as in <match> show … — start prints its name |
| `npm run match -- lower endTurn` | name the match first, as in <match> lower … — start prints its name |
| `npm run match -- nowhere show board` | there is no match called nowhere: look in packages/simulation/matches/ or packages/simulation/replays/ |
| `npm run match -- 2026-10-21T15-49-58-118Z` | 2026-10-21T15-49-58-118Z what? show, delete, rename, save-as, keep-as, or a camp followed by deck, where or an action |
| `npm run match -- 2026-10-21T15-49-58-118Z show` | show knows board and deck: say which, as in show board |
| `npm run match -- 2026-10-21T15-49-58-118Z at 9 show board` | at needs a move from 0 to 1, as in at 1 |
| `npm run match -- 2026-10-21T15-49-58-118Z lower` | lower what? a deck, a where, or an action |
| `npm run match -- 2026-10-21T15-49-58-118Z lower deck` | deck needs its cards, as in lower deck snare,bolt,archer |
| `npm run match -- 2026-10-21T15-49-58-118Z lower deck wyvern` | not in this simulation: wyvern |
| `npm run match -- 2026-10-21T15-49-58-118Z lower deck snare` | the match has begun: a deck is only given before the first move |
| `npm run match -- 2026-10-21T15-49-58-118Z at 0 lower deck snare` | deck takes no at: a deck is given before the first move |
| `npm run match -- 2026-10-21T15-49-58-118Z lower where` | where needs a card, as in lower where snare |
| `npm run match -- 2026-10-21T15-49-58-118Z lower where wyvern` | not a card of this match: wyvern |
| `npm run match -- 2026-10-21T15-49-58-118Z lower where archer` | archer asks for nothing: it carries no spell |
| `npm run match -- 2026-10-21T15-49-58-118Z delete now` | delete takes nothing after it |
| `npm run match -- 2026-10-21T15-49-58-118Z at 0 delete` | delete takes no at: a match is deleted whole |
| `npm run match -- 2026-10-21T15-49-58-118Z rename` | rename needs a name, as in rename "the mate of the PRD" |
| `npm run match -- 2026-10-21T15-49-58-118Z at 0 rename x` | rename takes no at: a name is the match's own |
| `npm run match -- 2026-10-21T15-49-58-118Z save-as` | save-as needs a name, as in save-as a-start-of-mine |
| `npm run match -- 2026-10-21T15-49-58-118Z save-as a b` | save-as takes one name |
| `npm run match -- 2026-10-21T15-49-58-118Z save-as Mon_Essai` | a position name holds lowercase letters, digits and hyphens, as in a-start-of-mine |
| `npm run match -- 2026-10-21T15-49-58-118Z save-as armies-deployed` | there is already a position called armies-deployed: pick another name, or move packages/simulation/positions/armies-deployed.json away |
| `npm run match -- 2026-10-21T15-49-58-118Z keep-as` | keep-as needs a name, as in keep-as a-match-of-mine |
| `npm run match -- 2026-10-21T15-49-58-118Z keep-as a b` | keep-as takes one name |
| `npm run match -- 2026-10-21T15-49-58-118Z keep-as Ma_Partie` | a reference name holds lowercase letters, digits and hyphens, as in a-match-of-mine |
| `npm run match -- 2026-10-21T15-49-58-118Z at 0 keep-as mon-essai` | keep-as takes no at: a reference is the whole match |
| `npm run match -- delete-position` | delete-position needs a name, as in delete-position checkmate-in-the-corner |
| `npm run match -- delete-position armies-deployed et-encore` | delete-position takes nothing after a name |
| `npm run match -- delete-position nowhere` | there is no position to delete called nowhere: look in packages/simulation/positions/ |

Une action mal écrite — `move:e1`, `consecrate` sans couleur — donne les mêmes messages qu'avec `show-board`, parce que les deux commandes lisent les actions avec le même code. Ils sont dans le [tableau de `show-board`](show-board.md#tous-les-messages-derreur).

**Ceux qui viennent du contenu d'un fichier.** Aucune ligne de commande ne les provoque ; ils sont vérifiés dans le sens où chaque message du code doit figurer ici.

| Quand | Ce qu'elle dit |
|---|---|
| `packages/simulation/cards.json` n'a pas la forme attendue | packages/simulation/cards.json must hold { "cards": [ "archer", … ] } |
| il nomme une carte qu'aucun fichier de `packages/cards/` ne contient | packages/simulation/cards.json names cards no kit holds: wyvern |
| le dossier d'une partie disparaît entre la lecture de son journal et son effacement — la ceinture de `forgetMatch`, qu'aucune ligne n'atteint | there is nothing to delete called nowhere: look in packages/simulation/matches/ |
| **la ligne nomme une partie de référence et veut l'écrire** *(4.1.7)* — jouer un coup dessus, la renommer, l'effacer, la garder une seconde fois. Une référence est **commitée** : la réécrire ferait d'un `git status` sale la conséquence d'un clic. Pas de ligne de commande ici parce que le tableau se joue sur une partie ordinaire, et celle-ci n'est pas une référence | mate-in-nine is a reference match: it can be replayed, not played — try --from mate-in-nine |
| **`keep-as` vise un nom déjà pris** *(4.1.7)* — refusé, jamais écrasé, comme `save-as`, et pour la même raison : ces fichiers sont dans git. ⚠️ **Il ne nomme aucun dossier**, contrairement au refus de `save-as` : une référence se lit dans **deux** dossiers — celui du dépôt et celui qu'un `CARD_SIMULATION` détourne —, donc en nommer un serait faux une fois sur deux *(corrigé le 2026-10-30)* | there is already a reference called mate-in-nine: pick another name |
| **`CARD_SIMULATION` détourne ailleurs, et la situation visée est celle du paquet** *(2026-10-27)*. C'est ce qui empêche un agent d'effacer une situation **commitée** depuis son bac à sable. Sans détour, le paquet est le dossier d'écriture, et rien ne se met en travers | armies-deployed is not in /tmp/x/positions/: it belongs to the package, and this run writes elsewhere |
| le journal d'une partie est abîmé | packages/simulation/matches/x/match.json is not readable: delete it, or begin a new match with start |
| **c'est du JSON, mais pas une partie** — sept cas : ce n'est pas un objet, il manque la position, il manque le camp qui ouvre, les pioches sont mal écrites, **son nom n'est pas du texte** *(4.1.3)*, il manque les cartes, les lignes jouées sont mal écrites | packages/simulation/matches/x/match.json is not a match: it has no position. Delete it, or begin a new one with start |
| cent parties dérivées portent le même nom, créées dans la même milliseconde | packages/simulation/matches/ already holds 99 matches named 2026-10-04T12-01-16-806Z: move some away |
| une situation de départ n'est pas du JSON | packages/simulation/positions/x.json is not readable JSON |
| elle n'est pas un objet — une liste, `null`, une chaîne | packages/simulation/positions/x.json must hold { "position": "…" } |
| elle porte une clé inconnue — `deck` au lieu de `decks` | packages/simulation/positions/x.json has keys that mean nothing: deck (expected position, opening, decks, seed) |
| elle n'a pas de position, ou une position vide | packages/simulation/positions/x.json needs a "position": the board, written as one line |
| son `seed` n'est pas un nombre entier | packages/simulation/positions/x.json has a "seed" that is not a whole number: soon |
| son `decks` n'est pas une liste par camp | packages/simulation/positions/x.json: decks holds a list per camp, as in { "lower": ["snare"], "upper": [] } |
| la pioche d'un camp ne contient pas des noms de cartes | packages/simulation/positions/x.json: the deck of lower holds card names, as in ["snare", "bolt"] |

**Ceux qui viennent du dossier des cartes** *(4.1.4)*. `packages/cards/` est **un dossier par carte, un fichier par version** — `archer/1.json`. Aucune ligne de commande ne provoque ces quatre messages : ils disent que l'arborescence elle-même est fautive, et ils arrêtent la commande avant qu'elle ne réponde.

| Quand | Ce qu'elle dit |
|---|---|
| une partie, une pioche ou une position nomme une carte dont **aucun dossier** ne porte le nom | no card is called wyvern: look in packages/cards/ |
| **la version qu'une partie a écrite n'est plus là** — la seule façon de casser un rejeu, et c'est pour ça qu'**on ne supprime jamais une version** : on en ajoute une | archer v7 is gone: a version is never deleted |
| le dossier d'une carte est là et **ne contient aucun fichier de version** | archer has no version: a card is a folder of numbered files |
| un fichier de ce dossier **n'est pas numéroté** — `latest.json`, `2.1.json`, `0.json` | archer/latest.json is not a version: a version is a whole number |
