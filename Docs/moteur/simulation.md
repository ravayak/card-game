# Jouer une partie dans le terminal

> La commande est **`npm run match`**. Elle garde une partie **entre deux appels** : on pose un plateau, on donne ses cartes à chaque camp, puis on joue **un coup par ligne**.
>
> Les mots d'une position, les actions, les refus, les événements : [`reference.md`](reference.md). Les options : [`commandes.md`](../commandes.md).

## Ce qu'il y a dedans

- [Les six verbes de la table de jeu](#les-six-verbes-de-la-table-de-jeu)
- [1. Poser la partie](#1-poser-la-partie)
- [2. Donner ses cartes](#2-donner-ses-cartes)
- [2 bis. Écrire la situation une fois pour toutes](#2-bis-écrire-la-situation-une-fois-pour-toutes)
- [3. Jouer un coup](#3-jouer-un-coup)
  - [Le tour a toujours la même forme](#le-tour-a-toujours-la-même-forme)
- [4. Quand une carte demande une décision](#4-quand-une-carte-demande-une-décision)
- [5. Lire le plateau](#5-lire-le-plateau)
- [6. Lire ce que le moteur répond](#6-lire-ce-que-le-moteur-répond)
- [7. Le fichier de la partie](#7-le-fichier-de-la-partie)
  - [Reprendre une partie](#reprendre-une-partie)
- [8. Revoir la partie, et dévier](#8-revoir-la-partie-et-dévier)
  - [Dévier](#dévier)
  - [Toute la partie d'un coup](#toute-la-partie-dun-coup)
- [Ce qu'elle ne sait pas faire](#ce-quelle-ne-sait-pas-faire)

## Les six verbes de la table de jeu

| | Ce que ça fait | Écrit le fichier ? |
|---|---|---|
| `start "<position>" [camp]` | pose le plateau et commence | **oui**, il le crée |
| `start-from <nom>` | la même chose, depuis une situation écrite d'avance | **oui**, il le crée |
| `<camp> deck a,b,c` | donne sa pioche à un camp | **oui** |
| `<camp> <action>` | joue un coup | **oui** |
| `show board` | montre le plateau — **la vérité entière** | non |
| `show board <camp>` | le même, **tel que ce camp le voit** : ce que l'autre cache n'y est pas *(3.14)* | non |
| `show deck <camp>` | montre la main et la pioche d'un camp | non |
| `<camp> where <carte>` | dit où l'on a le droit de cliquer | non |

*(`show` tout seul est refusé : il ne dit pas ce qu'on veut voir.)*

## 1. Poser la partie

```bash
npm run match -- start "e1:hunter@lower/move-1/hero:hunter c4:archer@lower/ray:4:n f6:pikeman@upper/cross:1 e8:mage@upper/move-1/hero:mage"
```

Un héros Chasseur en `e1`, un archer en `c4` qui tire vers le nord sur quatre cases, un piquier adverse en `f6`, un héros Mage en `e8`.

**Chaque morceau de cette ligne est expliqué dans [`reference.md`](reference.md#2-écrire-une-position)** — `ray:4:n`, `move-1`, `hero:hunter`, le terrain, tout.

Deux choses à retenir ici : **il faut un héros par camp**, et le camp **bas** ouvre — `start "…" upper` pour que ce soit l'autre.

## 2. Donner ses cartes

```bash
npm run match -- lower deck snare,bolt,archer,pikeman,escort,herald
```

**Une seule liste par camp : la pioche, dans l'ordre.** La commande en distribue les **quatre premières en main**, le reste reste dessous. Rien n'est mélangé — donc **on choisit sa main en ordonnant sa pioche**.

Un camp sans pioche joue avec ses pièces et rien d'autre : c'est ce qu'il faut pour regarder un mat.

**À donner avant le premier coup.** Après, c'est refusé.

> Les cartes qui existent sont celles que liste `simulation/cards.json`. En retirer une de la simulation = retirer **sa ligne**.
>
> ⚠️ **Avec une exception, posée le 2026-10-21 : une carte dont une situation commitée a besoin.** `simulation/positions/` garde des situations qu'on rejoue ; si l'une d'elles nomme une carte et qu'on retire la ligne de cette carte, **la situation devient injouable** — et `npm test` rougit, parce qu'un test joue tous ces fichiers pour de vrai.
>
> Les deux règles ensemble, et elles ne se contredisent pas :
>
> | Ce qu'on retire | Ce qui se passe |
> |---|---|
> | une carte dont **aucune** situation n'a besoin | rien ne rougit — c'est un terrain d'essai, on y ajoute et on y retire librement |
> | une carte dont une **situation commitée** dépend | les tests rougissent, **et ils ont raison** |
>
> *« Le test a raison : si une position commitée a besoin d'une carte, retirer cette carte rend la position injouable, donc les tests doivent rougir »* — tranché par l'utilisateur le 2026-10-21. Ce qui change depuis la relecture de la 3.8.2 n'est pas la liberté du fichier, c'est qu'**une situation commitée crée une dépendance réelle** : ce n'est plus du terrain d'essai, c'est de la donnée dont quelque chose a besoin.

## 2 bis. Écrire la situation une fois pour toutes

Les étapes 1 et 2 font trois lignes à retaper chaque fois qu'on veut revoir la même situation. On les écrit donc **une fois**, dans un fichier :

```json
// simulation/positions/checkmate-in-the-corner.json
{
  "position": "a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage",
  "opening": "lower",
  "decks": {
    "lower": ["snare", "bolt"],
    "upper": []
  }
}
```

Et on ouvre la partie en une ligne :

```bash
npm run match -- start-from checkmate-in-the-corner
→ saved 2026-10-04T12-58-54-356Z — from simulation/positions/checkmate-in-the-corner.json
```

Seule `position` est obligatoire. `opening` absent, c'est le bas ; `decks` absent, les deux camps jouent sans pioche.

**Une quatrième clé, facultative : `seed`** *(3.10)* — le nombre dont partent les **tirages au sort** du moteur, quand une carte tire au lieu de demander. L'écrire **fige la chance** : la même situation tire exactement les mêmes cases à chaque ouverture, ce qui est précisément ce qu'on veut d'une situation écrite une fois. Absente, l'horloge en donne une, et deux ouvertures de la même situation ne tirent pas pareil.

**Il n'y a pas de clé pour la main.** La main, ce sont les quatre premières cartes de la pioche — relire l'étape 2. Pour commencer avec une carte en main, on l'écrit **en tête** de sa liste.

**Ce dossier est commité**, contrairement à `matches/`. Une partie se jette ; une situation de départ, non.

**Un nom qui dit ce qu'il y a dedans** : `checkmate-in-the-corner.json`. Pas `payload-1.json` — un test le refuse.

## 3. Jouer un coup

**Un appel, un coup.** Le camp, puis l'action :

```bash
npm run match -- lower consecrate:white
npm run match -- lower move:c4:c5
npm run match -- lower playCard:snare:b2
npm run match -- lower endTurn
```

Plusieurs d'un trait, avec des virgules : `lower consecrate:white,endTurn`.

**Les dix actions et ce que chacune porte** sont dans [`reference.md`](reference.md#3-les-dix-actions).

### Le tour a toujours la même forme

1. le moteur **s'arrête** et attend une couleur → `consecrate:white` ;
2. il **pioche**, dit si le héros est en échec, rend **une activation** ;
3. on joue : les cartes coûtent des **cristaux**, marcher ou frapper coûte l'**activation**, un pouvoir ne coûte rien mais sert une fois par tour ;
4. `endTurn` — **c'est là que le moteur regarde si quelqu'un est mat** ;
5. la main passe, on repart au point 1.

## 4. Quand une carte demande une décision

**Le moteur ne pose jamais de question.** Tout est dans la ligne — et pour savoir où l'on a le droit de cliquer, on le lui demande avant.

```bash
npm run match -- lower where force-wall
```

```
force-wall — choice 1 of 2: a friend unit
  e1 c4
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  name choice 1 first: where force-wall <square>
```

Le deuxième choix dépend du premier. On nomme le premier :

```bash
npm run match -- lower where force-wall c4
```

```
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  b3 c3 d3 b4 d4 b5 c5 d5
```

Puis on joue, **les deux cases dans l'ordre** : `playCard:force-wall:c4:c5`.

**Les deux autres moments où le moteur attend**, et il le dit en bas de l'affichage :

| Ce qu'il attend | Ce qu'on tape |
|---|---|
| la couleur du cristal gagné ce tour | `consecrate:white` |
| la réponse du Chambellan : garder la carte piochée, ou la jeter | `keep`, ou son pouvoir |

## 5. Lire le plateau

```bash
npm run match -- show board
```

C'est **le même affichage** que chaque coup imprime après lui.

### Le plateau tel qu'un camp le voit — `show board <camp>` *(3.14)*

```bash
npm run match -- show board upper
```

**La table de jeu montre la vérité entière** : c'est une personne qui joue les deux camps, et lui cacher la moitié du plateau la rendrait inutilisable.

Mais depuis qu'une carte peut poser **un objet que l'autre camp ne voit pas** *(PRD §3.1, acté le 2026-10-21)*, une position se lit **depuis un camp** — et c'est comme ça qu'on vérifie à la main qu'un objet caché l'est vraiment :

```
show board          ×  b3  lower's killer — …, and the other camp does not see it
show board upper    b3 est vide, et rien n'en parle
```

```
     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  p  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  A  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  H  .  .  .

  H  e1  hunter@lower · hero
  A  c4  archer@lower · from archer · holds ray 4, facing n
  p  f6  pikeman@upper · from pikeman · holds cross 1
  m  e8  mage@upper · hero

turn 1 — lower to play, free · one activation left
lower  crystals white · hand snare, bolt, archer · deck 0
upper  crystals none · hand none · deck 0
to start again from here: e1:hunter@lower/move-1/hero:hunter c4:archer@lower/ray:4:n …
```

| Sur la grille | C'est |
|---|---|
| **une MAJUSCULE** | une pièce du camp **bas** |
| **une minuscule** | une pièce du camp **haut** |
| `×` | un **piège** posé sur la case |
| `#` | du **terrain** |
| `.` | rien |

La lettre est la première du nom de la pièce. Si deux la veulent, la seconde en prend une autre — la légende dit laquelle.

**Une pièce, un piège et du terrain peuvent partager une case.** La grille n'a qu'un caractère : la **pièce** gagne, puis le **piège**, puis le **terrain**. Chacun garde sa ligne de légende.

**La légende dit de quelle carte vient chaque pièce** — `from archer` — et ce qu'elle atteint.

**Les trois dernières lignes** disent le tour, le camp au trait, **ce que le moteur attend**, puis les cristaux, la main et la pioche de chacun.

> **La dernière ligne n'est pas un doublon du dessin.** Le dessin montre les pièces **telles qu'elles sont en ce moment**, bonus et effets en cours compris. Cette ligne les écrit **telles que leurs cartes les impriment**, sans rien de temporaire — et c'est elle qu'on **recolle dans `start`** pour repartir de cette position.

## 6. Lire ce que le moteur répond

D'abord **ce qu'il a fait**, une ligne par chose. Il n'abrège pas :

```
lower plays force-wall
lower pays white, white
lower lays ground on c5
lower holds ground that goes until the end of hand-over 4
```

Quatre lignes pour une carte, parce qu'il a fait quatre choses. **Les quarante événements** sont listés dans [`reference.md`](reference.md#5-les-quarante-événements).

**Un coup refusé dit pourquoi, et ne change rien :**

```
refused playCard force-wall c4 h8 by lower: that is not a square the card allows
```

Les cristaux ne sont pas dépensés, la carte est toujours en main. On tape autre chose. **Les vingt-huit refus** sont dans [`reference.md`](reference.md#4-les-vingt-huit-refus).

**Une partie se termine à `endTurn`**, le seul moment où le moteur regarde si elle est finie :

```
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

## 7. Le fichier de la partie

**Un dossier par partie, dans `matches/`** — ignoré par git. `start` le crée et imprime son nom ; **chaque coup réécrit le journal en entier**, la ligne tapée ajoutée à la fin.

```
matches/
  2026-10-04T12-23-47-218Z/
    match.json      le journal : position, graine, pioches, cartes, et toutes les lignes tapées
    replay.json     le curseur de CETTE partie — { "at": 3 }
  2026-10-04T12-23-51-334Z/
    match.json      une dérivation : elle dit d'où elle vient
```

Le chemin dit de quelle partie il s'agit, donc aucun des deux fichiers ne répète l'identifiant.

```json
{
  "id": "2026-10-04T11-01-51-585Z",
  "position": "e1:hunter@lower/move-1/hero:hunter c4:archer@lower/ray:4:n …",
  "opening": "lower",
  "seed": 2149610151,
  "decks": { "lower": ["snare", "bolt", "archer"], "upper": [] },
  "cards": [ { "id": "snare", "cost": { "white": 2 }, "spell": { … } }, … ],
  "played": [
    { "by": "lower", "action": "consecrate:white" },
    { "by": "lower", "action": "move:c4:c5" }
  ]
}
```

**Il ne contient aucune partie, il contient son journal** : la mise en place, les cartes, et **toutes les lignes tapées dans l'ordre**. La partie est refaite depuis tout ça à chaque appel.

**`seed` est là pour ça** *(3.10)*. Depuis que le moteur tire au sort, refaire la partie depuis ses lignes ne suffit plus : il faut aussi retirer **les mêmes cases**. La graine est donc écrite dans le journal, une fois, à la création — `start` la prend d'une source cryptographique. Une **dérivation garde la graine de sa mère** : les deux branches tirent la même chose jusqu'au point où elles se séparent. Un journal écrit avant la 3.10 n'en a pas, et joue alors la suite de la graine zéro — la même à chaque fois, donc il se rejoue quand même.

Trois choses en découlent :

- **une partie se reprend des mois plus tard**, même si on a retiré sa carte de `simulation/cards.json` ou changé son prix : le fichier porte ses propres cartes ;
- **`played` est le journal.** On y lit la partie coup par coup ;
- **un coup refusé y est gardé.** Le journal est ce qu'on a tapé, pas ce qui a marché.

### Reprendre une partie

On met son fichier dans `matches/`, et on continue.

```bash
cp -r quelque-part/2026-10-04T11-01-51-585Z matches/
npm run match -- show board
npm run match -- lower endTurn
```

**Les coups tombent sur la partie commencée le plus récemment** — son nom est le moment où `start` a tourné, donc le nom le plus grand gagne. Pour en reprendre une plus ancienne, on sort les autres du dossier.

## 8. Revoir la partie, et dévier

**`npm run replay` relit le journal coup par coup**, dans les deux sens.

```bash
npm run replay -- --from 2026-10-04T12-01-16-806Z   choisir la partie
npm run replay -- next                              un coup en avant
npm run replay -- back                              un coup en arrière
npm run replay -- end                               d'un coup à la fin
npm run replay -- show board                        le plateau, là où on en est
npm run replay -- show deck lower                   la main et la pioche d'un camp
```

`next` imprime **ce que le moteur a répondu à cette ligne-là**, puis le plateau d'après :

```
> 1/5   lower consecrate:white
lower consecrates it white
lower has nothing left to draw
```

`back` imprime la ligne qu'on vient de défaire. **Revenir en arrière ne coûte rien** : la commande rejoue la partie depuis le début jusqu'au curseur, ce qu'elle fait de toute façon à chaque appel.

### Dévier

**Taper un coup avec `match` pendant un rejeu fait dériver la partie.** Le journal d'origine reste intact ; un **nouveau dossier** est écrit, avec les coups jusqu'au curseur plus le coup neuf, et son nom est imprimé :

```
2026-10-04T12-01-16-806Z derives at move 3 — the new match is 2026-10-04T12-02-44-019Z
```

C'est à ça que sert le rejeu : revenir trois coups en arrière et essayer autre chose, **sans rien perdre**. Et la dérivation dit d'où elle vient, dans son journal : `derivedFrom: { "id": …, "atMove": 3 }`.

Le détail de chaque verbe est dans [`commandes.md`](../commandes.md#npm-run-replay).

### Toute la partie d'un coup

Faire défiler coup par coup est bien pour regarder ; pour **relire une partie entière**, la chercher ou l'envoyer à quelqu'un, il y a `full` :

```bash
npm run replay -- full 2026-10-05T10-43-24-239Z
→ matches/2026-10-05T10-43-24-239Z/full-replay.log — 5 moves, 163 lines
→ matches/2026-10-05T10-43-24-239Z/full-replay.json — 6 moves, events as objects
```

Le `.log` porte **un bloc par coup** : ce que le moteur a répondu, puis le plateau, exactement comme `next` l'imprime. Le `.json` porte les mêmes coups avec les événements **en objets**, pour l'écran de jeu de l'Epic 4.

**Il ne déplace pas le curseur**, donc on peut le lancer au milieu d'un rejeu. Le relancer remplace les deux fichiers.

**Le détail de chaque clé du `.json` est dans [`commandes.md`](../commandes.md#full-replayjson--pour-une-machine).**

## Ce qu'elle ne sait pas faire

- **choisir sur quelle partie on joue**, autrement qu'en déplaçant des fichiers ou en ouvrant un rejeu ;
- **rejouer deux parties à la fois.** Un curseur, un rejeu ;
- **cacher quoi que ce soit.** Tout est visible des deux camps, pièges compris.

> **L'autre commande, `npm run show-board`**, répond à **une question sur une position** sans rien garder — « quelles cases cet archer tient-il ? », « où ce héros peut-il fuir ? ». Seize affichages, dans [`commandes.md`](../commandes.md#npm-run-show-board).
>
> Une question sur une position : `show-board`. Une partie qu'on joue : `match`.
