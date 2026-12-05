# `npm run replay -- --scope local` — revoir une partie déjà jouée

**On revoit, coup par coup, une partie jouée avec [`npm run match -- --scope local`](match.md)**, en avant ou en arrière, comme on fait défiler une vidéo. On ne joue rien de nouveau : pour jouer, c'est `match`.

La partie elle-même n'est jamais modifiée. La commande retient seulement **où l'on en est** : le numéro du dernier coup rejoué.

## Sommaire

- [Toutes les commandes](#toutes-les-commandes)
- [Chaque commande, avec un exemple](#chaque-commande-avec-un-exemple)
  - [Ouvrir une partie — `--from <partie>`](#ouvrir-une-partie----from-partie)
  - [Avancer d'un coup — `next`](#avancer-dun-coup--next)
  - [Reculer d'un coup — `back`](#reculer-dun-coup--back)
  - [Aller au dernier coup — `end`](#aller-au-dernier-coup--end)
  - [Revoir le plateau — `show board` et `show board <camp>`](#revoir-le-plateau--show-board-et-show-board-camp)
  - [Voir la main et la pioche d'un camp — `show deck <camp>`](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp)
- [`replay` ne joue jamais](#replay-ne-joue-jamais)
- [L'environnement de la base — `--scope`](#lenvironnement-de-la-base----scope)
- [Les parties dérivées](#les-parties-dérivées)
- [Où le rejeu est enregistré](#où-le-rejeu-est-enregistré)
- [Tous les messages d'erreur](#tous-les-messages-derreur)

## Toutes les commandes

| Ce qu'on tape | Ce que ça fait |
|---|---|
| `npm run replay -- --scope local --from <partie>` | [ouvre une partie](#ouvrir-une-partie----from-partie) et se place avant son premier coup |
| `npm run replay -- --scope local next` | [avance d'un coup](#avancer-dun-coup--next) |
| `npm run replay -- --scope local back` | [recule d'un coup](#reculer-dun-coup--back) |
| `npm run replay -- --scope local end` | [va au dernier coup](#aller-au-dernier-coup--end) |
| `npm run replay -- --scope local show board` | [affiche le plateau](#revoir-le-plateau--show-board-et-show-board-camp) au coup où l'on en est |
| `npm run replay -- --scope local show board lower` | [le même plateau, tel que le camp bas le voit](#revoir-le-plateau--show-board-et-show-board-camp) |
| `npm run replay -- --scope local show deck lower` | [affiche la main et la pioche](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp) du camp bas |

## Chaque commande, avec un exemple

Les sorties de cette partie sont copiées du terminal, sur une partie de cinq coups qui finit par un mat. Le nom d'une partie est son identifiant, celui que `start-game` affiche.

> ### ⚠️ L'identifiant de ces exemples ne se recopie pas — il a changé de forme
>
> *Relevé le 2026-12-02, relecture de la story 4.3, constat 9.*
>
> Ces sorties ont été prises **avant la story 4.2**, quand un identifiant était une date — `2026-10-21T15-30-42-803Z`. **Depuis, c'est un `uuid` de version 7**, fabriqué à la création de la partie : `01a2366b-cd3b-76b5-b5c7-00ab5058bdf5`.
>
> Recopier la ligne telle quelle donne donc, et c'est normal :
>
> ```
> there is no match called 2026-10-21T15-30-42-803Z: look in the database — local
> ```
>
> **Ce qu'il faut taper à la place** : l'identifiant que `npm run match -- --scope local start-game …` vient d'afficher, ou le nom d'une partie que le jeu livre — `--from mate-in-nine`. Les plateaux et les phrases du moteur, eux, n'ont pas changé : c'est pour eux que ces exemples sont là.

### Ouvrir une partie — `--from <partie>`

```
$ npm run replay -- --scope local --from 2026-10-21T15-30-42-803Z
replaying 2026-10-21T15-30-42-803Z — 5 moves

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

Ouvre la partie et se place **avant le premier coup** : on voit la position de départ.

### Avancer d'un coup — `next`

```
$ npm run replay -- --scope local next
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
$ npm run replay -- --scope local back
< 5/5   undone: upper endTurn
```

Affiche le coup qu'on vient d'annuler, puis le plateau d'avant ce coup.

Pour reculer, la commande rejoue simplement la partie depuis le début, et s'arrête un coup plus tôt.

### Aller au dernier coup — `end`

```
$ npm run replay -- --scope local end
at the end — 5 moves played

     a  b  c  d  e  f  g  h
 …
```

### Revoir le plateau — `show board` et `show board <camp>`

```
$ npm run replay -- --scope local show board
     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

Affiche le plateau au coup où l'on en est, sans avancer. Avec un camp — `show board lower` —, les objets que l'autre camp a cachés n'apparaissent pas.

### Voir la main et la pioche d'un camp — `show deck <camp>`

```
$ npm run replay -- --scope local show deck lower
lower
  hand    snare, bolt
  deck    none
```

La main est dans l'ordre où les cartes sont arrivées. La pioche est dans l'ordre où elles seront piochées : le moteur ne mélange jamais.

Dans `replay` comme dans `match`, `show` seul est refusé : il faut dire ce qu'on veut voir, `board` ou `deck`.

## `replay` ne joue jamais

`replay` ne fait que montrer. Pour continuer une partie, ou pour essayer une autre suite à partir d'un coup, c'est [`npm run match -- --scope local`](match.md), avec l'identifiant de la partie :

```bash
npm run match -- --scope local 2026-10-21T15-30-42-803Z lower endTurn               # continuer la partie à son dernier coup
npm run match -- --scope local 2026-10-21T15-30-42-803Z at 3 upper consecrate:black # repartir du coup 3, dans une nouvelle partie
```

Ce que `replay` est en train de montrer ne change rien à l'endroit où `match` joue.

## ⚠️ `full` n'existe plus — story 4.3.1

Le verbe écrivait la partie **en entier** dans deux fichiers de `packages/simulation/matches/<partie>/` : un à lire, un pour un programme. Les mots de l'utilisateur, le 2026-12-02 : *« ça sert à rien »*, et il faut *« mettre à jour l'interface web qui utilise cette commande pour exporter les fichiers dans un dossier, ce qui n'a plus lieu d'être »*.

Il est **supprimé**, de la commande comme de la page. Ce qui le remplace : les autres verbes, qui montrent la partie coup par coup — `--from`, `next`, `back`, `end`, `show`.

**Et c'est ce qui vide le dossier `matches/` pour de bon** : il était le dernier endroit où la simulation écrivait. Le seul fichier qu'elle écrive encore est `replay.json`, le signet qui dit où un rejeu en est.

## L'environnement de la base — `--scope`

*(Story 4.3. Avant elle, `--store file` ou `--store db` disait où la partie était gardée ; il n'y a plus de choix, les parties vivent en base.)*

```bash
npm run replay -- --scope local --from 01a2280b-529a-77bf-90a9-92b6a4a7c11e
# → replaying 01a2280b-529a-77bf-90a9-92b6a4a7c11e — 2 moves

npm run replay -- --scope local next
# → > 1/2   lower consecrate:white
#   lower consecrates it white
```

| L'option | Ce qu'elle dit | Sa valeur par défaut |
|---|---|---|
| `--scope local` · `--scope prod` | **quel environnement** de la base on lit | **aucune** — la commande refuse plutôt que de deviner |

> ### ⚠️ Le signet reste sur cette machine, même pour une partie de la base
>
> Où l'on en est de sa lecture est écrit dans `packages/simulation/replay.json`, le seul fichier qui reste. C'est voulu : **deux personnes qui revoient la même partie ne se suivent pas à la trace.** Le signet n'est pas un fait de la partie, c'est un fait de celui qui la regarde.

Ce dont la base a besoin — les deux variables, et pourquoi la clé de service — est dans [`match.md`](match.md#de-quoi-la-base-a-besoin).


## Les parties dérivées

Une partie dérivée naît d'un `npm run match -- --scope local <partie> at <coup> …` : elle reprend les coups de la partie d'origine jusqu'à ce coup, puis la nouvelle action. La partie d'origine n'est pas modifiée.

```
$ npm run match -- --scope local 2026-10-04T12-01-16-806Z at 3 upper consecrate:black
2026-10-04T12-01-16-806Z derives at move 3 — the new match is 2026-10-04T12-02-44-019Z
```

```
2026-10-04T12-01-16-806Z   5 coups   inchangée
2026-10-04T12-02-44-019Z   4 coups   la partie dérivée
```

**Rien n'est perdu**, et on peut comparer deux façons de jouer la même position. On revoit chacune avec `replay`, par son identifiant.

## Les parties qu'on rejoue — les vôtres, et celles que le jeu livre

*Story 4.1.7, récrite à la 4.3.*

`--from <nom>` accepte les deux, et il n'y a plus deux endroits à fouiller : les deux sont des lignes de la table `match`, dans l'environnement qu'on a donné.

| | **vos parties** | **les parties livrées avec le jeu** |
|---|---|---|
| ce que c'est | les parties jouées sur cette machine | les parties que le dépôt apporte, déjà finies |
| comment elles arrivent en base | `npm run match -- --scope local start-game …` | **le fichier de seed**, joué par `npm run db:reset` — voir [`base.md`](base.md) |
| le nom d'une partie | un `uuid` de version 7 | un nom tapé — `mate-in-nine` |
| ce qu'on en fait | on y joue, on les rejoue, on les efface | **on les rejoue, on n'y joue pas** : un déclencheur de la base refuse tout coup |

La partie que le dépôt livre est **celle du §11 du [PRD](../PRD.md)** — neuf tours, 54 coups, un mat. Le [détail est dans `match.md`](match.md#la-partie-que-le-dépôt-livre).

## Où le rejeu est enregistré

```
packages/simulation/
  replay.json         le rejeu ouvert : la partie et le coup — { "id": "mate-in-nine", "at": 3 }
```

**Un seul fichier, et c'est le seul qui reste** *(4.3)* : les parties et les débuts de partie sont des lignes de la base. Le signet, lui, est un fait de celui qui regarde, pas de la partie — voir l'encadré plus haut.

## Tous les messages d'erreur

Chacun de ces messages fait sortir la commande en **code 1**. Ils sont vérifiés par `scripts/documented-errors.test.ts`, de la même façon que ceux de [`match.md`](match.md#tous-les-messages-derreur).

Les sept premières lignes ne demandent aucun rejeu en cours ; les quatre `show` en supposent un.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run replay -- --scope local` | a verb is needed: --from <match>, next, back, end, or show |
| `npm run replay -- --scope local --from` | --from needs the name of a match, as in --from 01a2366b-cd3b-76b5-b5c7-00ab5058bdf5 |
| `npm run replay -- --scope local --from nowhere` | there is no match called nowhere: look in the database — local |
| `npm run replay -- --scope local next` | no replay in progress: begin one with --from <match> |
| `npm run replay -- --scope local dance` | no such verb: dance (expected --from, next, back, end, or show) |
| `npm run replay -- --scope local show` | show knows board and deck: say which, as in show board |
| `npm run replay -- --scope local show deck` | show deck needs a camp, as in show deck lower |
| `npm run replay -- --scope local show board lower extra` | show board takes nothing after the camp |
| `npm run replay -- --scope local show deck lower extra` | show deck takes nothing after the camp |

Et un message qui vient du contenu du journal, qu'aucune ligne de commande ne provoque :

| Quand | Ce qu'elle dit |
|---|---|
| on demande au journal un coup qu'il ne contient pas | this match has no move 7: it holds 5 |
