# `npm run replay` — revoir une partie déjà jouée

**On revoit, coup par coup, une partie jouée avec [`npm run match`](match.md)**, en avant ou en arrière, comme on fait défiler une vidéo. On ne joue rien de nouveau : pour jouer, c'est `match`.

Le journal de la partie, `match.json`, n'est jamais modifié. La commande retient seulement **où l'on en est** : le numéro du dernier coup rejoué.

## Sommaire

- [Toutes les commandes](#toutes-les-commandes)
- [Chaque commande, avec un exemple](#chaque-commande-avec-un-exemple)
  - [Ouvrir une partie — `--from <partie>`](#ouvrir-une-partie----from-partie)
  - [Avancer d'un coup — `next`](#avancer-dun-coup--next)
  - [Reculer d'un coup — `back`](#reculer-dun-coup--back)
  - [Aller au dernier coup — `end`](#aller-au-dernier-coup--end)
  - [Revoir le plateau — `show board` et `show board <camp>`](#revoir-le-plateau--show-board-et-show-board-camp)
  - [Voir la main et la pioche d'un camp — `show deck <camp>`](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp)
  - [Écrire toute la partie dans deux fichiers — `full <partie>`](#écrire-toute-la-partie-dans-deux-fichiers--full-partie)
- [`replay` ne joue jamais](#replay-ne-joue-jamais)
- [`full` — toute la partie dans deux fichiers](#full--toute-la-partie-dans-deux-fichiers)
  - [`full-replay.log` — à lire](#full-replaylog--à-lire)
  - [`full-replay.json` — pour un programme](#full-replayjson--pour-un-programme)
- [Revoir une partie que la base porte](#revoir-une-partie-que-la-base-porte)
- [Les parties dérivées](#les-parties-dérivées)
- [Où le rejeu est enregistré](#où-le-rejeu-est-enregistré)
- [Tous les messages d'erreur](#tous-les-messages-derreur)

## Toutes les commandes

| Ce qu'on tape | Ce que ça fait |
|---|---|
| `npm run replay -- --from <partie>` | [ouvre une partie](#ouvrir-une-partie----from-partie) et se place avant son premier coup |
| `npm run replay -- next` | [avance d'un coup](#avancer-dun-coup--next) |
| `npm run replay -- back` | [recule d'un coup](#reculer-dun-coup--back) |
| `npm run replay -- end` | [va au dernier coup](#aller-au-dernier-coup--end) |
| `npm run replay -- show board` | [affiche le plateau](#revoir-le-plateau--show-board-et-show-board-camp) au coup où l'on en est |
| `npm run replay -- show board lower` | [le même plateau, tel que le camp bas le voit](#revoir-le-plateau--show-board-et-show-board-camp) |
| `npm run replay -- show deck lower` | [affiche la main et la pioche](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp) du camp bas |
| `npm run replay -- full <partie>` | [écrit toute la partie dans deux fichiers](#full--toute-la-partie-dans-deux-fichiers) |

## Chaque commande, avec un exemple

Les sorties de cette partie sont copiées du terminal, sur une partie de cinq coups qui finit par un mat. Le nom d'une partie est celui de son dossier dans `packages/simulation/matches/`.

### Ouvrir une partie — `--from <partie>`

```
$ npm run replay -- --from 2026-10-21T15-30-42-803Z
replaying 2026-10-21T15-30-42-803Z — 5 moves

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

Ouvre la partie et se place **avant le premier coup** : on voit la position de départ.

### Avancer d'un coup — `next`

```
$ npm run replay -- next
> 1/5   lower consecrate:white
lower consecrates it white
lower has nothing left to draw

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

`1/5` veut dire : le coup 1, sur les 5 de la partie. Suivent ce que le moteur a répondu à ce coup, puis le plateau.

### Reculer d'un coup — `back`

```
$ npm run replay -- back
< 5/5   undone: upper endTurn
```

Affiche le coup qu'on vient d'annuler, puis le plateau d'avant ce coup.

Pour reculer, la commande rejoue simplement la partie depuis le début, et s'arrête un coup plus tôt.

### Aller au dernier coup — `end`

```
$ npm run replay -- end
at the end — 5 moves played

     a  b  c  d  e  f  g  h
 …
```

### Revoir le plateau — `show board` et `show board <camp>`

```
$ npm run replay -- show board
     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

Affiche le plateau au coup où l'on en est, sans avancer. Avec un camp — `show board lower` —, les objets que l'autre camp a cachés n'apparaissent pas.

### Voir la main et la pioche d'un camp — `show deck <camp>`

```
$ npm run replay -- show deck lower
lower
  hand    snare, bolt
  deck    none
```

La main est dans l'ordre où les cartes sont arrivées. La pioche est dans l'ordre où elles seront piochées : le moteur ne mélange jamais.

Dans `replay` comme dans `match`, `show` seul est refusé : il faut dire ce qu'on veut voir, `board` ou `deck`.

### Écrire toute la partie dans deux fichiers — `full <partie>`

Voir [la partie suivante](#full--toute-la-partie-dans-deux-fichiers).

## `replay` ne joue jamais

`replay` ne fait que montrer. Pour continuer une partie, ou pour essayer une autre suite à partir d'un coup, c'est [`npm run match`](match.md), avec l'identifiant de la partie :

```bash
npm run match -- 2026-10-21T15-30-42-803Z lower endTurn               # continuer la partie à son dernier coup
npm run match -- 2026-10-21T15-30-42-803Z at 3 upper consecrate:black # repartir du coup 3, dans une nouvelle partie
```

Ce que `replay` est en train de montrer ne change rien à l'endroit où `match` joue.

## `full` — toute la partie dans deux fichiers

Les autres verbes montrent la partie un coup à la fois. `full` l'écrit **en entier**, dans deux fichiers :

```bash
npm run replay -- full 2026-10-21T15-30-42-803Z
→ packages/simulation/matches/2026-10-21T15-30-42-803Z/full-replay.log — 5 moves, 163 lines
→ packages/simulation/matches/2026-10-21T15-30-42-803Z/full-replay.json — 6 moves, events as objects
```

Le `.json` compte un coup de plus que le `.log` annonce : il commence par le coup 0, la position de départ.

**`full` ne change pas le coup où l'on en est.** On peut le lancer au milieu d'un rejeu : le `next` suivant reprendra au même endroit.

**Relancer `full` écrase les deux fichiers.** C'est voulu : ils sont fabriqués à partir du journal `match.json`, et c'est le journal qui fait foi. Un ancien fichier qui ne correspondrait plus au journal induirait en erreur.

**Le nom de la partie est obligatoire.** Sans lui, la commande devrait deviner de quelle partie on parle, et il faudrait ouvrir les fichiers pour savoir lesquels elle a écrits.

### `full-replay.log` — à lire

Un en-tête, puis **un bloc par coup**. Le premier bloc est le coup 0 : la position de départ, avant que personne ait joué. Chaque bloc contient exactement ce que `next` affiche pour ce coup.

```
════════════════════════════════════════════════════════════════════════
  2026-10-21T15-30-42-803Z — 5 moves
  opening: lower
  deck lower: snare, bolt
  deck upper: none
  cards: 38
════════════════════════════════════════════════════════════════════════

──────────────────────────────────────── move 0 — the position it started from

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   r  .  p  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   T  .  .  .  .  .  .  a

  T  a1  thief@lower · hero
  a  h1  archer-2@upper · from archer · holds ray 7, facing n
  r  a3  archer@upper · from archer · holds ray 1, facing s
  p  c3  pikeman@upper · from pikeman · holds star 1
  m  e8  mage@upper · hero

turn 1 — lower to play, consecrating · awaiting a colour
lower  crystals none · hand snare, bolt · deck 0
upper  crystals none · hand none · deck 0
to start again from here: a1:thief@lower/move-1/hero:thief h1:archer-2@upper/ray:7:n a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 e8:mage@upper/move-1/hero:mage

──────────────────────────────────────── move 1/5 — lower consecrate:white

lower consecrates it white
lower has nothing left to draw

                       … le plateau, la légende, les deux camps …

                        … les coups 2, 3 et 4, de la même façon …

──────────────────────────────────────── move 5/5 — upper endTurn

upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate

                       … le dernier plateau, et la légende …

the match is over

════════════════════════════════════════════════════════════════════════
  over — upper wins by checkmate, at move 5
════════════════════════════════════════════════════════════════════════
```

*(Copié du fichier ; les passages coupés sont marqués.)*

La dernière ligne dépend de l'état de la partie. Une partie en cours se termine par `not over — upper to play, 3 moves played`. Une partie où personne n'a encore joué produit quand même un fichier : il annonce `nothing played yet` et ne contient que le coup 0.

**Le plateau est redessiné à chaque coup, même quand aucune pièce n'a bougé** — au coup 1, le camp bas ne fait que consacrer un cristal. C'est voulu : chaque bloc se lit seul, sans avoir à remonter au précédent.

### `full-replay.json` — pour un programme

Les mêmes coups, mais **chaque événement est un objet au lieu d'une phrase**. L'écran de jeu de l'Epic 4 pourra ainsi rejouer une partie et animer chaque coup sans relancer le moteur. On peut aussi y chercher quelque chose avec un programme.

```json
{
  "id": "2026-10-21T15-30-42-803Z",
  "opening": "lower",
  "position": "a1:thief@lower/move-1/hero:thief …",
  "decks": { "lower": ["snare", "bolt"], "upper": [] },
  "cards": [ { "id": "snare", "cost": { "white": 2 }, "spell": { "…": "…" } } ],
  "outcome": { "winner": "upper", "because": "checkmate", "atMove": 5 },
  "moves": [
    { "at": 0, "events": [], "position": "a1:thief@lower/…", "toPlay": "lower", "phase": "consecrating", "sides": { "…": "…" } },
    { "at": 1, "by": "lower", "action": "consecrate:white",
      "events": [ { "type": "consecrated", "side": "lower", "color": "white", "count": 1 },
                  { "type": "deckEmpty", "side": "lower" } ],
      "position": "a1:thief@lower/…", "toPlay": "lower", "phase": "free", "sides": { "…": "…" } }
  ]
}
```

| La clé | Ce qu'elle contient |
|---|---|
| `moves[].events` | **les événements du moteur**, sous forme d'objets. Leur liste complète est au §5 de [`Docs/moteur/reference.md`](../moteur/reference.md) |
| `moves[].position` | la position **après** ce coup, écrite comme `start` l'accepte. L'écran peut donc dessiner n'importe quel coup sans rejouer les précédents |
| `moves[].sides` | l'état complet des deux camps, tel que le moteur le garde |
| `moves[0]` | la position de départ : personne n'a joué, donc ni `by` ni `action`, et `events` est vide |
| `cards` | les **définitions** des cartes, pas seulement leurs identifiants : l'écran n'a besoin d'aucun autre fichier |
| `outcome` | qui a gagné, pourquoi, et à quel coup. **Absente** tant que la partie n'est pas finie |
| `derivedFrom` | présente seulement si la partie [dérive d'une autre](#les-parties-dérivées) |

⚠️ **Seul `match.json` fait foi.** Les deux fichiers de `full` en sont tirés. S'ils ne disent pas la même chose que lui, ce sont eux qui ont tort : on relance `full`.

## Revoir une partie que la base porte

*(Story 4.2.)* Les deux mêmes options que [`match`](match.md#garder-la-partie-dans-la-base-plutôt-que-dans-un-fichier), avec le même sens et les mêmes refus :

```bash
npm run replay -- --store db --scope local --from 01a2280b-529a-77bf-90a9-92b6a4a7c11e
# → replaying 01a2280b-529a-77bf-90a9-92b6a4a7c11e — 2 moves

npm run replay -- --store db --scope local next
# → > 1/2   lower consecrate:white
#   lower consecrates it white
```

| L'option | Ce qu'elle dit | Sa valeur par défaut |
|---|---|---|
| `--store file` · `--store db` | **où la partie est gardée** | `file` |
| `--scope local` · `--scope prod` | **quel environnement** de la base on lit | **aucune** — la commande refuse plutôt que de deviner |

> ### ⚠️ Le signet reste sur cette machine, même pour une partie de la base
>
> Où l'on en est de sa lecture est écrit dans `packages/simulation/replay.json`, comme pour une partie en fichier. C'est voulu : **deux personnes qui revoient la même partie ne se suivent pas à la trace.** Le signet n'est pas un fait de la partie, c'est un fait de celui qui la regarde.

Ce dont la base a besoin — les deux variables, et pourquoi la clé de service — est dans [`match.md`](match.md#de-quoi-la-base-a-besoin).


## Les parties dérivées

Une partie dérivée naît d'un `npm run match -- <partie> at <coup> …` : elle reprend les coups de la partie d'origine jusqu'à ce coup, puis la nouvelle action. La partie d'origine n'est pas modifiée.

```
$ npm run match -- 2026-10-04T12-01-16-806Z at 3 upper consecrate:black
2026-10-04T12-01-16-806Z derives at move 3 — the new match is 2026-10-04T12-02-44-019Z
```

```
packages/simulation/matches/2026-10-04T12-01-16-806Z/match.json   5 coups   inchangée
packages/simulation/matches/2026-10-04T12-02-44-019Z/match.json   4 coups   la partie dérivée
```

**Rien n'est perdu**, et on peut comparer deux façons de jouer la même position. On revoit chacune avec `replay`, par son identifiant.

## Les deux dossiers de parties — `matches/` et `replays/`

*Story 4.1.7.*

`--from <nom>` cherche dans **deux** dossiers, et `matches/` passe devant :

| | `matches/` | `replays/` |
|---|---|---|
| ce qu'il porte | **vos parties**, jouées sur cette machine | **les parties de référence**, livrées par le dépôt |
| git | **ignoré** | **commité** |
| le nom d'une partie | l'horloge — `2026-10-04T12-23-47-218Z` | un nom tapé — `mate-in-nine` |
| ce qu'on en fait | on y joue, on les rejoue, on les efface | **on les rejoue, on n'y joue pas** |
| qui écrit | toutes les lignes de `npm run match` | `keep-as` seulement |

**`matches/` passe devant**, et la raison est qu'une partie à soi ne doit jamais être masquée par une du dépôt. Et une collision de noms ne peut pas arriver : un nom de référence ne porte que des minuscules, des chiffres et des tirets, là où une horloge porte un `T` et un `Z`.

La partie que le dépôt livre est **celle du §11 du [PRD](../PRD.md)** — neuf tours, 54 coups, un mat. Le [détail est dans `match.md`](match.md#la-partie-que-le-dépôt-livre), avec le verbe qui en fabrique d'autres.

## Où le rejeu est enregistré

```
packages/simulation/
  replay.json         le rejeu ouvert : la partie et le coup — { "id": "mate-in-nine", "at": 3 }
  matches/
    2026-10-04T12-23-47-218Z/
      match.json      le journal : la position, les pioches, les cartes, et toutes les lignes tapées
    2026-10-04T12-23-51-334Z/
      match.json      une partie dérivée : son journal dit de laquelle
  replays/
    mate-in-nine/
      match.json      une partie de référence — le même fichier, à un autre endroit
```

Le nom du dossier suffit à identifier la partie : son journal ne le répète pas.

> ⚠️ **Le curseur a quitté le dossier de la partie, à la story 4.1.7**, et il porte l'identifiant désormais. Il a fallu : le dossier d'une partie de référence est **commité**, donc y poser un signet salissait `git status` à chaque `--from`.
>
> **Et c'est une simplification, pas un contournement.** Il n'y a jamais eu qu'**un** rejeu à la fois — c'est ce que l'ancien code fabriquait à la main, en effaçant les autres curseurs chaque fois qu'il en écrivait un. Un fichier unique le rend structurel : il n'y a plus de second curseur possible, donc plus rien à effacer.
>
> Les curseurs déjà posés dans `matches/<id>/replay.json` deviennent inertes ; le premier `--from` en pose un au nouvel endroit, et `delete` emporte les anciens avec leur dossier.

**Un `replay.json` abîmé est ignoré**, comme s'il n'y avait aucun rejeu en cours — et **il en va de même d'un curseur qui nomme une partie qui n'est plus là**. Un signet est un signet : en perdre un ne coûte rien, et `--from` en rouvre un.

**Une partie dérivée est une partie à part entière**, avec son propre dossier. Son journal porte `derivedFrom: { "id": …, "atMove": 3 }` pour dire d'où elle vient. Les dossiers ne s'emboîtent pas : une partie dérivée d'une partie dérivée est rangée au même niveau que les autres.

## Tous les messages d'erreur

Chacun de ces messages fait sortir la commande en **code 1**. Ils sont vérifiés par `scripts/documented-errors.test.ts`, de la même façon que ceux de [`match.md`](match.md#tous-les-messages-derreur).

Les sept premières lignes ne demandent aucun rejeu en cours ; les quatre `show` en supposent un.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run replay` | a verb is needed: --from <match>, next, back, end, show, or full <match> |
| `npm run replay -- --from` | --from needs the name of a match, as in --from 2026-10-04T11-01-51-585Z |
| `npm run replay -- --from nowhere` | there is no match called nowhere: look in packages/simulation/matches/ or packages/simulation/replays/ |
| `npm run replay -- next` | no replay in progress: begin one with --from <match> |
| `npm run replay -- dance` | no such verb: dance (expected --from, next, back, end, show, or full) |
| `npm run replay -- full` | full needs the name of a match, as in full 2026-10-04T11-01-51-585Z |
| `npm run replay -- full nowhere` | there is no match called nowhere: look in packages/simulation/matches/ or packages/simulation/replays/ |
| `npm run replay -- show` | show knows board and deck: say which, as in show board |
| `npm run replay -- show deck` | show deck needs a camp, as in show deck lower |
| `npm run replay -- show board lower extra` | show board takes nothing after the camp |
| `npm run replay -- show deck lower extra` | show deck takes nothing after the camp |

Et un message qui vient du contenu du journal, qu'aucune ligne de commande ne provoque :

| Quand | Ce qu'elle dit |
|---|---|
| on demande au journal un coup qu'il ne contient pas | this match has no move 7: it holds 5 |
