# `npm run match -- --scope local` — jouer une partie dans le terminal

**On joue une partie coup par coup, en tapant une commande par coup.** La commande applique le coup, affiche ce que le moteur a répondu et le plateau, puis enregistre la partie. On joue les deux camps soi-même.

**Chaque partie a un identifiant**, que `start-game` affiche quand il la crée : par exemple `01a236b4-d344-7e64-9c42-0a029cb48228`. Toutes les autres commandes commencent par cet identifiant. On sait donc toujours sur quelle partie on joue, et on reprend une partie inachevée simplement en tapant son identifiant.

Pour revoir ensuite une partie jouée, coup par coup, sans rien y changer, c'est [`npm run replay -- --scope local`](replay.md).

> Pour apprendre à jouer une partie du début à la fin, il faut lire [`Docs/moteur/simulation.md`](../moteur/simulation.md). Ce fichier-ci décrit chaque verbe et chaque fichier de la commande.

## Sommaire

- [Toutes les commandes](#toutes-les-commandes)
- [Chaque commande, avec un exemple](#chaque-commande-avec-un-exemple)
  - [Commencer une partie — `start-game`](#commencer-une-partie--start-game)
  - [Partir d'un début de partie — `start-game-from`](#partir-dun-début-de-partie--start-game-from)
  - [Donner sa pioche à un camp — `<camp> deck`](#donner-sa-pioche-à-un-camp--camp-deck)
  - [Revoir le plateau — `show board`](#revoir-le-plateau--show-board)
  - [Revoir le plateau tel qu'un camp le voit — `show board <camp>`](#revoir-le-plateau-tel-quun-camp-le-voit--show-board-camp)
  - [Voir la main et la pioche d'un camp — `show deck <camp>`](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp)
  - [Voir où une carte peut être jouée — `<camp> where <carte>`](#voir-où-une-carte-peut-être-jouée--camp-where-carte)
  - [Jouer — `<camp> <action>`](#jouer--camp-action)
  - [Effacer une situation de départ — `delete-position`](#effacer-une-situation-de-départ--delete-position)
- [Reprendre une partie inachevée](#reprendre-une-partie-inachevée)
- [Repartir d'un coup plus ancien — `at`](#repartir-dun-coup-plus-ancien--at)
- [Les débuts de partie](#les-débuts-de-partie)
- [La pioche, et la main qui en vient](#la-pioche-et-la-main-qui-en-vient)
- [Les cartes de la simulation](#les-cartes-de-la-simulation)
- [Où chaque chose est gardée](#où-chaque-chose-est-gardée)
- [Ce que chaque commande affiche](#ce-que-chaque-commande-affiche)
- [`where` — les cases où une carte peut être jouée](#where--les-cases-où-une-carte-peut-être-jouée)
- [Un mat, du début à la fin](#un-mat-du-début-à-la-fin)
- [Tous les messages d'erreur](#tous-les-messages-derreur)

## Toutes les commandes

`<partie>` est l'identifiant que `start-game` ou `start-game-from` a affiché.

| Ce qu'on tape | Ce que ça fait |
|---|---|
| `npm run match -- --scope local start-game "<position>" [camp qui commence]` | [commence une partie](#commencer-une-partie--start-game) sur ce plateau, et affiche son identifiant |
| `npm run match -- --scope local start-game-from checkmate-in-the-corner` | [commence une partie](#partir-dun-début-de-partie--start-game-from) à partir d'un **début de partie** que la base porte, et affiche son identifiant |
| `npm run match -- --scope local <partie> lower deck snare,bolt,archer` | [donne sa pioche](#donner-sa-pioche-à-un-camp--camp-deck) au camp bas, avant le premier coup |
| `npm run match -- --scope local <partie> show board` | [réaffiche le plateau](#revoir-le-plateau--show-board), sans rien jouer |
| `npm run match -- --scope local <partie> show board lower` | [réaffiche le plateau tel que le camp bas le voit](#revoir-le-plateau-tel-quun-camp-le-voit--show-board-camp) |
| `npm run match -- --scope local <partie> show deck lower` | [affiche la main et la pioche](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp) du camp bas |
| `npm run match -- --scope local <partie> lower where snare` | [affiche les cases où le camp bas peut jouer cette carte](#voir-où-une-carte-peut-être-jouée--camp-where-carte), sans la jouer |
| `npm run match -- --scope local <partie> lower consecrate:white` | [joue une action](#jouer--camp-action) pour le camp bas |
| `npm run match -- --scope local <partie> at 3 lower move:c2:c3` | [repart du coup 3](#repartir-dun-coup-plus-ancien--at) dans une nouvelle partie, et y joue cette action |
| `npm run match -- --scope local <partie> rename-game "le mat du PRD"` | [pose un nom libre](#nommer-une-partie--rename-game) sur la partie — son identifiant ne bouge pas |
| `npm run match -- --scope local <partie> save-position mon-essai` | [garde sa position](#sauvegarder-une-position-comme-situation-de-départ--save-position) comme situation de départ, réutilisable par `start-game-from` |
| `npm run match -- --scope local <partie> delete-game` | [efface la partie](#effacer-une-partie--delete-game) — sa ligne, ses coups, et sans retour |
| `npm run match -- --scope local delete-position a-start-of-mine` | [efface un début de partie](#effacer-une-situation-de-départ--delete-position) — sa ligne dans la base, et sans retour |

## Chaque commande, avec un exemple

Toutes les sorties de cette partie sont copiées du terminal. Elles se suivent : c'est la même partie, commande après commande.

> ### ⚠️ Certains identifiants de cette page ne se recopient pas
>
> *Relevé le 2026-12-02, relecture de la story 4.3.*
>
> Les sorties de la promenade ci-dessous viennent d'une partie jouée aujourd'hui, et son identifiant est un **`uuid` de version 7** : `01a236b4-d344-7e64-9c42-0a029cb48228`, ce que `start-game` affiche depuis la story 4.2.
>
> **Mais quatre blocs plus bas sont des archives** — ceux des parties dérivées *(`at`)*, de `show-board` et de `where` —, pris quand un identifiant était une **date** : `2026-10-21T16-12-58-397Z`. Recopier une de leurs lignes donne, et c'est normal :
>
> ```
> there is no match called 2026-10-21T16-12-58-397Z: look in the database — local
> ```
>
> On tape à la place l'identifiant que son propre `start-game` vient d'afficher. Les plateaux et les phrases du moteur, eux, n'ont pas changé : c'est pour eux que ces blocs sont là.

### Commencer une partie — `start-game`

```bash
npm run match -- --scope local start-game "<position>" [camp qui commence]
```

On écrit les pièces du plateau ([comment écrire une position](show-board.md#écrire-une-position)). Le camp qui commence est facultatif : sans lui, c'est le camp bas.

Exemple : un héros Voleur en e1, un héros Mage en e8, un piège caché du camp haut en b3, et le camp haut qui commence.

```
$ npm run match -- --scope local start-game "e1:thief@lower/move-1/hero:thief b3:killer@upper/hidden e8:mage@upper/move-1/hero:mage" upper
saved 01a236b4-d344-7e64-9c42-0a029cb48228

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

`01a236b4-d344-7e64-9c42-0a029cb48228` est l'identifiant de la nouvelle partie. Toutes les commandes suivantes de cet exemple commencent par lui.

### Partir d'un début de partie — `start-game-from`

```bash
npm run match -- --scope local start-game-from checkmate-in-the-corner
```

On garde une fois la position et les pioches qu'on veut retrouver — c'est un **début de partie** —, et on en commence autant de parties qu'on veut. Voir [les débuts de partie](#les-débuts-de-partie).

### Donner sa pioche à un camp — `<camp> deck`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck snare,bolt,archer,blink,second-wind
lower got 5 cards — 4 in hand, 1 in deck
```

Le camp bas reçoit cinq cartes. Les quatre premières vont dans sa main, la cinquième reste dans la pioche. La sortie redessine le plateau sous cette phrase, et la ligne du camp bas devient :

```
lower  crystals none · hand snare, bolt, archer, blink · deck 1
```

**La phrase du haut compte sur le moteur**, elle ne recopie pas ce qui a été tapé *(story 4.1.5)*. Une main est les `handSize` premières cartes de la pioche — **4** dans les réglages du PRD — donc trois cartes données atterrissent **toutes** en main et la pioche reste vide :

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 upper deck snare,bolt,archer
upper got 3 cards — 3 in hand, 0 in deck
```

C'était la question de l'utilisateur, le 2026-10-28 : *« l'affichage me dit que j'ai en main 3 cartes mais rien dans le deck ??? »*. La phrase dit les deux nombres côte à côte.

La pioche se donne **avant le premier coup** de la partie.

### Revoir le plateau — `show board`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show board
```

Affiche le même plateau qu'après le dernier coup, sans rien jouer. Il montre tout, y compris le piège caché en b3.

### Revoir le plateau tel qu'un camp le voit — `show board <camp>`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show board lower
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
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show deck lower
lower
  hand    snare v1, bolt v1, archer v1, blink v1
  deck    second-wind v1          (in drawing order)
```

**Le numéro est la version de la carte** *(4.1.4)*, celle que la partie a figée quand on lui a donné sa pioche. Il est **écrit avec la partie**, jamais déduit — c'est ainsi qu'on sait laquelle a servi. Une partie d'avant la story n'en a pas écrit : elle n'affiche que les noms, ce qui est la réponse honnête.

### Voir où une carte peut être jouée — `<camp> where <carte>`

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where snare
```

Affiche les cases sur lesquelles le joueur aurait le droit de cliquer pour jouer cette carte, sans la jouer. Voir [`where` en détail](#where--les-cases-où-une-carte-peut-être-jouée).

### Jouer — `<camp> <action>`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 upper consecrate:white
upper consecrates it white
upper has nothing left to draw
…
turn 1 — upper to play, free · one activation left
```

Le camp haut donne la couleur blanche au cristal qu'il vient de gagner. La liste des actions est dans [`show-board.md`](show-board.md#les-dix-actions).

On peut jouer plusieurs actions en une commande, séparées par une virgule : `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 upper move:e8:e7,endTurn`.

### Nommer une partie — `rename-game`

Une partie s'appelle par l'heure de sa création, et c'est illisible. On lui pose un nom :

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 rename-game "le mat du PRD"
# → renamed 01a236b4-d344-7e64-9c42-0a029cb48228 — le mat du PRD
```

**L'identifiant ne bouge jamais** : c'est toujours lui qu'on tape, et c'est lui qui est la clé de la ligne. Le nom est là pour s'y retrouver — la page `/simulation` l'affiche en gros, et l'identifiant en petit dessous.

Les guillemets sont ceux du shell : sans eux, `rename-game le mat du PRD` marche aussi, les mots sont recollés.

### Sauvegarder une position comme situation de départ — `save-position`

L'inverse exact de `start-game-from` : l'un lit un début de partie, l'autre en écrit un.

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position mon-essai
# → saved the start of a match called mon-essai — 2 pieces, upper opens, seed 210780621
#   start again with: start-game-from mon-essai
#   crystals and the turn are not kept: a situation is a start-game
```

Ce qu'il écrit : **le plateau**, le **camp au trait** (pour que la partie continue au lieu de recommencer), ce que chaque camp **possède** — sa main puis sa pioche —, et la **graine**, pour que la situation se rejoue pareil.

**Ce qu'il ne garde pas**, et la commande le dit : les cristaux, le numéro du tour et la phase. Une situation est un **départ**.

`at <n>` est accepté, et garde la position **telle qu'elle était à ce coup-là** :

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 3 save-position avant-la-bourde
```

**Un nom déjà pris est refusé, jamais écrasé** — `there is already a start of a match called mon-essai: pick another name`. On en choisit un autre, ou on efface l'ancien avec [`delete-position`](#effacer-une-situation-de-départ--delete-position).

Le nom **est la clé** du début de partie : c'est lui qu'on tape après `start-game-from`, donc il ne porte que des minuscules, des chiffres et des tirets.

### La partie que le dépôt livre

`mate-in-nine` est **la partie du §11 du [PRD](../PRD.md)**, du déploiement au mat : neuf tours, 54 coups, des cartes jouées, et `{ "winner": "lower", "because": "checkmate" }` au dernier. Elle est **écrite dans le fichier de seed**, `supabase/migrations/20261129120100_seed_data_matches.sql`, et `npm run db:reset` la pose en base avec les autres migrations.

Ses coups ne s'inventent pas : ils viennent de `packages/cards/armies-deployed.test.ts` *(story 3.20)*, rejoués ligne à ligne par cette commande. **Et un test la rejoue** — `packages/simulation/src/replays.test.ts`, qui la lit en base — parce qu'une partie livrée est figée là où le moteur ne l'est pas : le jour où une règle change, elle cesserait de mater **en silence**.

> ⚠️ **On n'y joue pas, et c'est la base qui le refuse.** Deux déclencheurs : l'un refuse qu'on lui ajoute un coup, l'autre qu'on change sa ligne. Sans eux, « on la regarde, on n'y joue pas » ne serait qu'une politesse de l'écran.

> ### ⚠️ `keep-as` n'existe plus — story 4.3.1
>
> Le verbe prenait une partie qu'on venait de jouer et l'écrivait dans `packages/simulation/replays/<nom>/match.json`, un dossier commité, que `npm run db:seed` posait ensuite en base. **Les deux ont disparu** : les parties que le dépôt livre sont écrites dans le fichier de seed, et il n'y a plus de commande de seed.
>
> Les mots de l'utilisateur, le 2026-12-02 : *« les fichiers locaux doivent disparaitre »*, et *« il faut un fichier de seed dédié »*. Le verbe avait servi **une fois**, en octobre, pour faire entrer la partie du §11 dans le dépôt — elle y est.
>
> Pour en livrer une deuxième, il faudra écrire ce qu'il faut à ce moment-là, en sachant à quoi ça sert.

### Effacer une partie — `delete-game`

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 delete-game
# → deleted 01a236b4-d344-7e64-9c42-0a029cb48228 — 1 move, and everything that was kept of it
```

**Tout ce qui était gardé d'elle** s'en va : sa ligne, et ses coups un par un. Un rejeu ouvert sur elle s'arrête avec elle — son signet, lui, est un fichier à la racine de la simulation *(4.1.7)*, et c'est le seul fichier que la simulation écrive encore.

Ça marche aussi sur une partie dont le journal est **illisible** — c'est même le premier cas qui le demande : jusqu'ici le message disait *« delete it »* et aucune commande ne le pouvait.

> ⚠️ **`delete-game` ne vaut que pour une partie.** Un début de partie s'efface avec `delete-position`, juste en dessous — et c'est un verbe à part exprès : ce sont deux choses différentes, dans deux tables différentes, et `delete-position` ne nomme aucune partie.

### Effacer une situation de départ — `delete-position`

```bash
npm run match -- --scope local delete-position a-start-of-mine
# → erased the start of a match called a-start-of-mine
```

**Sa ligne s'en va, et rien d'autre** — aucun fichier n'est touché. Trois choses à savoir :

- **Aucune partie n'en souffre.** Une partie copie la position chez elle au moment où elle commence. Effacer le début dont elle vient ne la rend pas injouable.
- **Le verbe ne nomme aucune partie**, comme `start-game` et `start-game-from` : il ne parle pas d'une partie, il parle d'un début de partie.
- **Un début livré avec le jeu ne s'efface pas** *(4.3.1)* : le verbe le refuse — `armies-deployed is a start of a match shipped with the game: it can be started from, not erased`. Il est écrit dans le fichier de seed, et l'effacer ferait diverger la base du dépôt en silence. La base le refuse aussi, par un déclencheur ; ce refus-ci existe pour que le joueur lise une phrase qui parle de son jeu au lieu d'une erreur de Postgres *(recette du 2026-12-03)*.

> ⚠️ **Une porte.** Le nom doit être un de ceux que la base liste **elle-même** — donc ni `..`, ni `.`, ni un chemin. Les mots qui arrivent là viennent d'un corps de requête : rien n'est construit à partir d'eux.

> ⚠️ **Décidé deux fois, et dans les deux sens.** Le 2026-10-25 l'utilisateur répondait *« non — git s'en occupe »* ; le 2026-10-27, après avoir utilisé la page, il a demandé *« une liste déroulante qu'on doit également pouvoir supprimer »*. Les deux phrases sont dans l'annexe 3 de `implementation-artifacts/STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md`.

## Reprendre une partie inachevée

Il suffit de taper la commande suivante avec l'identifiant de la partie. Elle reprend là où on s'était arrêté, même si d'autres parties ont été commencées depuis :

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower endTurn
```

Pour retrouver l'identifiant d'une ancienne partie, on ouvre la page `/simulation`, qui les liste avec leur nom libre. Un identifiant commence par la milliseconde où la partie est née, donc les parties se trient dans l'ordre où on les a créées.

## Repartir d'un coup plus ancien — `at`

Pour essayer une autre suite à partir d'un coup donné, on écrit `at` et le numéro du coup juste après l'identifiant. La partie d'origine n'est pas modifiée : la commande crée une **nouvelle partie**, qui reprend les coups jusqu'à celui-là, puis joue la nouvelle action.

```
$ npm run match -- --scope local 2026-10-21T16-12-58-397Z at 1 upper endTurn
2026-10-21T16-12-58-397Z derives at move 1 — the new match is 2026-10-21T16-12-59-992Z
…
```

Ici, la partie d'origine compte trois coups. La nouvelle, `2026-10-21T16-12-59-992Z`, garde le premier et joue `upper endTurn` à la place du deuxième. On continue ensuite la nouvelle partie avec son propre identifiant.

`at` marche aussi avec `show` et `where`, pour regarder la partie à ce coup-là sans rien jouer : `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 show board`.

`at 0` veut dire : avant le premier coup. Le dernier numéro possible est le nombre de coups joués ; avec lui, la commande joue normalement, à la fin de la partie.

**Si le coup est refusé, aucune partie n'est créée.** On tape `at` sans voir le plateau à ce coup-là, donc on se trompe souvent — et une partie qui ne contiendrait qu'un refus ne servirait à rien. La commande affiche le refus, et rien n'est écrit en base :

```
$ npm run match -- --scope local 2026-10-24T13-35-23-918Z at 1 lower move:a1:a2
2026-10-24T13-35-23-918Z derives nothing at move 1: the move was refused

refused move a1 a2 by lower: it is not lower to play
…
```

*(C'est la seule exception à la règle juste au-dessous, « un coup refusé est quand même écrit dans le journal » : ici il n'y a pas encore de journal où l'écrire.)*

## Les débuts de partie

Une position de cinq pièces fait déjà quarante caractères, et il faut encore donner les deux pioches. Pour ne pas tout retaper, on la garde une fois comme **début de partie**, et `start-game-from <nom>` en commence autant de parties qu'on veut.

**Un début de partie est une ligne de la base**, dans la table `match_start` *(story 4.3)*. On l'y met de deux façons : `save-position <nom>` depuis une partie en cours, ou — pour ceux que le dépôt livre — **le fichier de seed**, que `npm run db:reset` joue avec les autres migrations *(4.3.1)*. **`start-game-from`, lui, ne lit que la base.**

Voici le début de partie que le dépôt livre sous le nom `checkmate-in-the-corner`, tel que son fichier l'écrit :

```json
// ce que le fichier de seed écrit pour checkmate-in-the-corner, en JSON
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
npm run match -- --scope local start-game-from checkmate-in-the-corner
→ saved 01a23670-7988-78d4-ae43-69f29dd9a974 — from the start of a match called checkmate-in-the-corner
```

La partie obtenue est exactement celle qu'on aurait obtenue en tapant la position et les deux pioches à la main.

| La clé | Ce qu'elle contient |
|---|---|
| `position` | **obligatoire** — le plateau, sur une ligne, comme on l'écrirait après `start-game` |
| `opening` | facultative — le camp qui ouvre, `lower` ou `upper`. Sans elle, c'est le camp bas |
| `decks` | facultative — la pioche de chaque camp. Un camp absent joue sans pioche |
| `seed` | facultative — le nombre dont partent les tirages au sort. Avec la même valeur, la partie tire les mêmes cases à chaque fois. Sans elle, la commande en prend une au hasard |

**Il n'y a pas de clé pour la main.** La main, ce sont les quatre premières cartes de la pioche (voir plus bas). Une clé de plus permettrait d'écrire une carte en main qui ne serait pas dans la pioche. Pour commencer avec une carte en main, on la met en tête de la pioche.

**Une clé inconnue arrête la commande, et elle la nomme.** Sans ça, `deck` écrit à la place de `decks` lancerait la partie avec deux pioches vides, sans prévenir.

**Le nom dit ce que le début de partie contient** : `checkmate-in-the-corner`, pas `payload-1`. Un test refuse un nom qui contient un chiffre.

**Les deux débuts que le dépôt livre sont écrits dans le fichier de seed** *(4.3.1)*, et `npm run db:reset` les pose en base. Ils portent `shipped = true`, et la base refuse qu'on les change ou qu'on les efface. Celui qu'on a écrit soi-même avec `save-position` porte `shipped = false` : il s'efface, et rien ne le remet.

⚠️ **Et un début de partie gardé par `save-position` n'apparaît sur la page `/simulation` que si elle lit le même environnement** — la liste déroulante en haut à droite choisit `local` ou `prod`, comme `--scope`.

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

⚠️ **Ce n'est pas une pioche, et ce n'est plus ce qu'une partie emporte** *(4.1.4)*. Il dit ce qu'une pioche a le droit de nommer, et ce que `<camp> where <carte>` accepte de regarder. Ce qu'une partie garde à côté d'elle, ce sont les cartes de ses **pioches**, pas cette liste.

Un identifiant qu'on ne trouve dans aucun fichier de `packages/cards/` arrête la commande, qui le nomme. Cela attrape une faute de frappe, ou une carte qui a été supprimée.

## Les parties vivent dans la base — `--scope`

*(Story 4.3. Avant elle, une partie était un dossier de fichiers, et `--store db` demandait la base. L'utilisateur l'a tranché : « on va transférer les parties dans la base je ne veux plus de fichier en local ». Donc il n'y a plus de choix, et `--store` n'existe plus.)*

```bash
npm run match -- --scope local start-game "d1:king@lower/move-1/hero d8:queen@upper/move-1/hero"
# → saved 01a22806-e06e-7ccb-b84a-e83665923523

npm run match -- --scope local 01a22806-e06e-7ccb-b84a-e83665923523 lower consecrate:white
npm run match -- --scope local 01a22806-e06e-7ccb-b84a-e83665923523 show board
```

| L'option | Ce qu'elle dit | Sa valeur par défaut |
|---|---|---|
| `--scope local` · `--scope prod` | **quel environnement** de la base on lit et on écrit | **aucune** |

### ⚠️ L'environnement ne se devine jamais

```bash
npm run match -- show board
# → --scope local or prod is needed: it is never guessed
```

**La même base porte les deux environnements** — c'est tout l'intérêt de la colonne `scope`. Une valeur devinée ferait lire `local` à qui voulait `prod`, ou, dans l'autre sens, **écrire dans les vraies parties**. Donc la commande refuse et nomme les deux valeurs.

### ⚠️ Ce qu'on y perd, dit franchement

**Jouer un coup demande maintenant que la base tourne**, donc Docker. C'était précisément la raison d'être du support fichier à la story 4.2, et on revient dessus sciemment : l'utilisateur ne veut plus de deux endroits où une partie peut être.

`npm run db:start` monte la base locale — voir [`base.md`](base.md).

### De quoi la base a besoin

| Variable | À quoi elle sert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | l'adresse de la base — le même nom que l'application emploie déjà |
| `SUPABASE_SERVICE_ROLE_KEY` | la clé qui passe le RLS |

```bash
npm run match -- --scope local show board
# → the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again
```

#### On ne les retape pas — elles vivent dans `.env.local`

`npm run match -- --scope local` et `npm run replay -- --scope local` **lisent `.env.local` à la racine du dépôt** avant tout le reste, donc les deux variables se posent **une fois** :

```bash
# .env.local — ignoré par git, parce que la clé est un secret
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54421
SUPABASE_SERVICE_ROLE_KEY=<ce que supabase status affiche>
```

[`.env.example`](../../.env.example) porte les deux noms sans leurs valeurs, et lui est commité : il dit quoi remplir.

- **Ce qui est déjà dans l'environnement gagne**, donc parler à une autre base pour une seule commande reste possible :
  ```bash
  NEXT_PUBLIC_SUPABASE_URL=https://ailleurs.supabase.co npm run match -- --scope prod show board
  ```

**Pourquoi la clé de service et pas celle du navigateur.** Les deux tables ont RLS **activé et forcé**, et tous les droits sont retirés à `anon` et `authenticated` : la clé publiable ne peut ni les lire ni les écrire. C'est voulu — les comptes des joueurs viennent plus tard, et d'ici là seule une clé de service entre.

⚠️ **Son nom ne commence pas par `NEXT_PUBLIC_`, et c'est ce qui la protège** : Next.js n'embarque dans ce qu'il envoie au navigateur que les variables qui portent ce préfixe.

## Où chaque chose est gardée

| Ce dont on parle | Où ça vit |
|---|---|
| **une partie** — la mise en place et les lignes tapées | une ligne de la table `match` |
| **le témoin d'un coup** — ce que le moteur a répondu | une ligne de `match_move`, **par coup** |
| **un début de partie** *(ce dont `start-game-from` part)* | une ligne de `match_start` |
| **une partie livrée avec le jeu** | une ligne de `match` avec `shipped = true` |
| **les cartes** | `packages/cards/`, un dossier par carte et un fichier par version — **commitées dans git** |

**L'identifiant d'une partie neuve est un `uuid` de version 7** : ses premiers chiffres sont la milliseconde de sa naissance, donc les parties se trient dans l'ordre où elles ont été créées, comme du texte.

### Le témoin d'un coup

*(Story 4.2.)* Une ligne de `match_move` par coup, avec son numéro, l'heure, le camp, la ligne tapée et ce que le moteur a répondu :

```json
{"n":1,"at":"2026-11-29T15:41:09.563Z","side":"lower","typed":"lower consecrate:white","events":[{"type":"consecrated","side":"lower","count":1}]}
```

**Il ne sert pas à rejouer** — les lignes tapées suffisent pour ça. Il sert à **vérifier** : au rejeu on recalcule, on compare, et le premier coup qui diffère est le défaut qu'on cherchait.

> **Pourquoi en avoir besoin si le moteur est déterministe.** Parce que « déterministe » est une affirmation **sur le moteur**, pas une garantie. Si une date, un tirage au hasard ou un ordre de parcours s'y glisse un jour, le rejeu ne redonnera pas ce qui s'est passé — et c'est exactement le jour où on en a besoin. Sans ce témoin, on rejouerait, on obtiendrait un résultat propre, et on concluerait que tout va bien.

### Ce qu'une partie porte

La ligne de la table `match` porte exactement ceci :

```json
{
  "id": "01a22806-e06e-7ccb-b84a-e83665923523",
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
| après `start-game` | **ce que les pièces de la position nomment** — un Chambellan posé sur `c1` est une carte, lui aussi. Rien d'autre : les deux pioches sont vides |
| après `<partie> lower deck snare,bolt` | les deux, **à leur version courante** |
| après `<partie> upper deck pikeman` | les trois |
| après `start-game-from <situation>` | les cartes des pioches de la situation, à leur version courante |

**Les cartes vivent dans `packages/cards/`, un dossier par carte et un fichier par version** : `packages/cards/archer/1.json`. Le numéro de version **est le nom du fichier**, et rien d'autre.

> ### On ne modifie jamais une carte. On en écrit une nouvelle version.
>
> On corrige l'Archer demain : ça fait un `archer/2.json`, et `archer/1.json` ne bouge pas. La partie d'hier pointe sur `{ "id": "archer", "v": 1 }` et rejoue **exactement** pareil ; une partie neuve prend la v2.

**Et on voit laquelle a servi** : `show deck <camp>` imprime `archer v1`.

⚠️ **Une partie écrite avant cette story se lit encore.** Son `cards` porte les corps entiers ; la commande reconnaît les deux formes et n'en convertit aucune. Une partie n'existe **qu'à un seul endroit** — sa ligne de la base, et avant la 4.3 son fichier —, donc une conversion ratée la perdrait.

**`seed` est le nombre dont partent les tirages au sort.** Le moteur tire certaines cases au sort ; rejouer les mêmes lignes ne suffit donc pas, il faut aussi retirer les mêmes cases. `start-game` choisit ce nombre au hasard et l'écrit ici, une fois pour toutes. Une partie dérivée garde celui de la partie dont elle vient.

**Une partie se rejoue donc des mois plus tard**, même si `packages/simulation/cards.json` a changé, et même si le prix d'une de ses cartes a changé — parce qu'un prix qui change écrit une **version neuve**, et que la partie nomme la sienne. L'état du moteur n'est jamais écrit dans ce fichier : à chaque commande tapée, elle rejoue la partie depuis ses lignes.

## Ce que chaque commande affiche

Dans l'ordre :

1. **ce que le moteur a répondu**, un événement par ligne ;
2. **le plateau**, suivi d'une ligne par pièce qui dit de quelle carte elle vient — sans cette légende, un plateau de huit pièces est illisible ;
3. **l'état des deux camps**, et ce que le moteur attend.

Voici quatre commandes — un piquier marche sur le piège du camp haut :

```bash
npm run match -- --scope local start-game "e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 c3:killer@upper e8:mage@upper/move-1/hero:mage"
# → saved 2026-10-21T15-31-11-470Z
npm run match -- --scope local 2026-10-21T15-31-11-470Z lower deck snare,bolt,archer
npm run match -- --scope local 2026-10-21T15-31-11-470Z lower consecrate:white
npm run match -- --scope local 2026-10-21T15-31-11-470Z lower move:c2:c3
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
- La ligne **`to start again from here:`** écrit les pièces telles que leurs cartes les impriment. C'est elle qu'on recopie après `start-game` pour repartir de cette position.

Tant qu'aucun effet ne dure, les deux sont identiques.

**Un coup refusé affiche le refus et ne change rien.** La partie reste où elle était, et on tape autre chose. Le coup refusé est quand même écrit dans le journal : le journal garde tout ce qu'on a tapé, pas seulement ce qui a marché.

## `where` — les cases où une carte peut être jouée

`where` ne joue rien : elle affiche les cases sur lesquelles le joueur aurait le droit de cliquer. Les exemples qui suivent sont copiés du terminal, sur la même partie — le héros bas en `e1`, le héros haut en `e8` :

```bash
npm run match -- --scope local start-game "e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage"
# → saved 2026-10-21T15-31-10-431Z
npm run match -- --scope local 2026-10-21T15-31-10-431Z lower deck snare,bolt,force-wall
```

```
$ npm run match -- --scope local 2026-10-21T15-31-10-431Z lower where snare
snare — choice 1 of 1: a square — empty, in your own camp, hiding no object, sheltering nobody
  a1 b1 c1 d1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2
```

`e1` n'est pas dans la liste, parce que le héros s'y tient.

Une carte qui demande **plusieurs** choix affiche un bloc par choix. Quand un choix se compte à partir d'un autre, il faut d'abord donner la case du premier :

```
$ npm run match -- --scope local 2026-10-21T15-31-10-431Z lower where force-wall
force-wall — choice 1 of 2: a friend unit
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  name choice 1 first: where force-wall <square>

$ npm run match -- --scope local 2026-10-21T15-31-10-431Z lower where force-wall e1
force-wall — choice 1 of 2: a friend unit — you clicked e1
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  d1 f1 d2 e2 f2
```

À l'Epic 4, l'écran de jeu allumera les cases avec la même fonction du moteur : la commande et l'écran posent la même question.

## Un mat, du début à la fin

```bash
npm run match -- --scope local start-game-from checkmate-in-the-corner
# → saved 01a2366c-123d-7632-9e4e-5fc6f89ae4e4
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 lower consecrate:white
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 lower endTurn
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper consecrate:white
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper face:h1:w
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper endTurn
```

Au départ, les trois pièces du camp haut ferment presque toutes les cases autour du héros bas. L'archer de `h1` tire vers le **nord** : `b1` reste donc libre, et le héros bas n'est pas en échec. Le camp haut tourne cet archer vers l'ouest, puis finit son tour.

Les deux dernières commandes affichent ceci :

```
$ npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper face:h1:w
upper turns archer-2 to face w
upper spends 1 activation — 0 left

$ npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper endTurn
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

*(Chaque commande affiche aussi le plateau et l'état des deux camps ; on les a retirés ici.)* Pour obtenir les cinq lignes en une seule commande, on donne les deux actions ensemble : `npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper face:h1:w,endTurn`.

## Tous les messages d'erreur

Chacun de ces messages fait sortir la commande en **code 1**.

> **Ces tableaux sont vérifiés par `scripts/documented-errors.test.ts`.** Le test lance chaque ligne et compare le message mot pour mot. Dans l'autre sens, il relit `packages/simulation/src/saved-match.ts`, `packages/simulation/src/actions.ts` et `packages/simulation/src/card-store.ts`, et vérifie que chacun de leurs messages figure dans un tableau. Il vérifie de la même façon les messages de [`show-board.md`](show-board.md#tous-les-messages-derreur), de [`replay.md`](replay.md#tous-les-messages-derreur) et de [`check-cards.md`](check-cards.md#tous-les-messages-derreur).

**Ceux d'une ligne de commande.** Dans ces exemples, `01a236b4-d344-7e64-9c42-0a029cb48228` est une partie qui existe.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run match -- --scope local` | a verb is needed: start-game, start-game-from, delete-position, or a match followed by show, delete-game, rename-game, save-position, <camp> deck, <camp> where or <camp> <action> |
| `npm run match -- --scope local start-game` | start-game needs a position, as in start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" |
| `npm run match -- --scope local start-game "…" middle` | not a side: middle (expected lower or upper) |
| `npm run match -- --scope local start-game-from` | start-game-from needs a name, as in start-game-from checkmate-in-the-corner |
| `npm run match -- --scope local start-game-from nope` | there is no start of a match called nope |
| `npm run match -- --scope local show board` | name the match first, as in <match> show … — start-game prints its name |
| `npm run match -- --scope local lower endTurn` | name the match first, as in <match> lower … — start-game prints its name |
| `npm run match -- --scope local nowhere show board` | there is no match called nowhere: look in the database — local |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228` | 01a236b4-d344-7e64-9c42-0a029cb48228 what? show, delete-game, rename-game, save-position, or a camp followed by deck, where or an action |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show` | show knows board and deck: say which, as in show board |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 9 show board` | at needs a move from 0 to 1, as in at 1 |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower` | lower what? a deck, a where, or an action |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck` | deck needs its cards, as in lower deck snare,bolt,archer |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck wyvern` | not in this simulation: wyvern |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck snare` | the match has begun: a deck is only given before the first move |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 lower deck snare` | deck takes no at: a deck is given before the first move |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where` | where needs a card, as in lower where snare |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where wyvern` | not a card of this match: wyvern |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where archer` | archer asks for nothing: it carries no spell |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 delete-game now` | delete-game takes nothing after it |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 delete-game` | delete-game takes no at: a match is deleted whole |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 rename-game` | rename-game needs a name, as in rename-game "the mate of the PRD" |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 rename-game x` | rename-game takes no at: a name is the match's own |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position` | save-position needs a name, as in save-position a-start-of-mine |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position a b` | save-position takes one name |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position Mon_Essai` | the name of a start of a match holds lowercase letters, digits and hyphens, as in a-start-of-mine |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position armies-deployed` | there is already a start of a match called armies-deployed: pick another name |
| `npm run match -- --scope local delete-position` | delete-position needs a name, as in delete-position checkmate-in-the-corner |
| `npm run match -- --scope local delete-position armies-deployed et-encore` | delete-position takes nothing after a name |
| `npm run match -- --scope local delete-position nowhere` | there is no start of a match to delete called nowhere |
| `npm run match -- --scope local delete-position armies-deployed` | armies-deployed is a start of a match shipped with the game: it can be started from, not erased |

Une action mal écrite — `move:e1`, `consecrate` sans couleur — donne les mêmes messages qu'avec `show-board`, parce que les deux commandes lisent les actions avec le même code. Ils sont dans le [tableau de `show-board`](show-board.md#tous-les-messages-derreur).

**Ceux qui viennent de ce qui est gardé** — une ligne de la base abîmée, ou un fichier de carte mal écrit. Aucune ligne de commande ne les provoque ; ils sont vérifiés dans le sens où chaque message du code doit figurer ici.

| Quand | Ce qu'elle dit |
|---|---|
| `packages/simulation/cards.json` n'a pas la forme attendue | packages/simulation/cards.json must hold { "cards": [ "archer", … ] } |
| il nomme une carte qu'aucun fichier de `packages/cards/` ne contient | packages/simulation/cards.json names cards no kit holds: wyvern |
| **la ligne nomme une partie livrée avec le jeu et veut l'écrire** *(4.1.7, récrit à la 4.3.1)* — jouer un coup dessus, la renommer, l'effacer. ⚠️ **Et la raison a changé** : c'était *« une référence est commitée »*, et c'est faux depuis la 4.3 — une partie livrée est une **ligne de la base**, aucun fichier ne bouge. La base refuse la même chose, par deux déclencheurs ; ce refus-ci existe pour que le joueur lise une phrase qui parle de son jeu au lieu d'une erreur de Postgres. Pas de ligne de commande ici parce que le tableau se joue sur une partie ordinaire | mate-in-nine is a match shipped with the game: nothing changes it — watch it with --from mate-in-nine |
| **la ligne donne à une partie le nom d'une autre** *(4.3.4)* — l'utilisateur, le 2026-12-05 : *« on va se retrouver avec 36 parties du meme nom donc »*. Se renommer de son propre nom passe, et jouer un coup sur une partie dont une autre porte le nom aussi : seul `rename-game` est regardé | there is already a match called test: pick another name |
| la ligne d'une partie est abîmée — ce n'est pas du JSON | the match called x is not readable: delete it, or begin a new match with start-game |
| **c'est du JSON, mais pas une partie** — sept cas : ce n'est pas un objet, il manque la position, il manque le camp qui ouvre, les pioches sont mal écrites, **son nom n'est pas du texte** *(4.1.3)*, il manque les cartes, les lignes jouées sont mal écrites | the match called x is not a match: it has no position. Delete it, or begin a new one with start-game |
| une situation de départ n'est pas du JSON | the start of a match called x is not readable JSON |
| elle n'est pas un objet — une liste, `null`, une chaîne | the start of a match called x must hold { "position": "…" } |
| elle porte une clé inconnue — `deck` au lieu de `decks` | the start of a match called x has keys that mean nothing: deck (expected position, opening, decks, seed) |
| elle n'a pas de position, ou une position vide | the start of a match called x needs a "position": the board, written as one line |
| son `seed` n'est pas un nombre entier | the start of a match called x has a "seed" that is not a whole number: soon |
| son `decks` n'est pas une liste par camp | the start of a match called x: decks holds a list per camp, as in { "lower": ["snare"], "upper": [] } |
| la pioche d'un camp ne contient pas des noms de cartes | the start of a match called x: the deck of lower holds card names, as in ["snare", "bolt"] |

**Ceux qui viennent du dossier des cartes** *(4.1.4)*. `packages/cards/` est **un dossier par carte, un fichier par version** — `archer/1.json`. Aucune ligne de commande ne provoque ces quatre messages : ils disent que l'arborescence elle-même est fautive, et ils arrêtent la commande avant qu'elle ne réponde.

| Quand | Ce qu'elle dit |
|---|---|
| une partie, une pioche ou une position nomme une carte dont **aucun dossier** ne porte le nom | no card is called wyvern: look in packages/cards/ |
| **la version qu'une partie a écrite n'est plus là** — la seule façon de casser un rejeu, et c'est pour ça qu'**on ne supprime jamais une version** : on en ajoute une | archer v7 is gone: a version is never deleted |
| le dossier d'une carte est là et **ne contient aucun fichier de version** | archer has no version: a card is a folder of numbered files |
| un fichier de ce dossier **n'est pas numéroté** — `latest.json`, `2.1.json`, `0.json` | archer/latest.json is not a version: a version is a whole number |
