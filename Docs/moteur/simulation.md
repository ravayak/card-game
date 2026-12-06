# Jouer une partie dans le terminal

> La commande est **`npm run match`**. On pose un plateau, ce qui crée une partie et affiche son identifiant ; puis on donne ses cartes à chaque camp, et on joue **un coup par commande**, en commençant chaque commande par cet identifiant.
>
> Les mots d'une position, les actions, les refus, les événements : [`reference.md`](reference.md). Les options : [`Docs/commandes/`](../commandes/README.md).
>
> ### 🖱 Les mêmes verbes, à la souris
>
> Depuis le 2026-10-25, tout ce qui est écrit ici se fait aussi dans une page : `npm run dev`, puis **<http://localhost:3000/simulation>**. **La même base, les mêmes mots** — une partie commencée ici s'y ouvre, et l'inverse. Ce qu'elle ajoute, et ce n'est que ça : l'identifiant se donne une fois, le plateau ne défile pas, et la flèche haut rappelle les lignes tapées. Voir [`Docs/commandes/README.md`](../commandes/README.md#la-simulation-dans-le-navigateur).
>
> ### 📁 Où vivent les choses
>
> **Les parties et les débuts de partie vivent dans la base** *(story 4.3)*, et `--scope local` ou `--scope prod` dit lequel des deux environnements on lit et on écrit. **Il ne se devine pas** : il n'y a pas de valeur par défaut, parce que la même base porte les deux.
>
> Ce qui reste des fichiers, dans `packages/simulation/` : **les cartes en jeu, et le signet du rejeu** — deux fichiers, et c'est tout *(story 4.3.1)*. Les chemins sont **ancrés sur ce dossier**, donc une commande rend la même chose d'où qu'on la lance.
>
> ⚠️ **Et `CARD_SIMULATION=<dossier>` n'est plus un bac à sable.** Il détourne ces fichiers-là, pas la base : un agent qui joue sous détour écrit dans les parties de l'utilisateur comme lui. **Ce qu'on crée, on l'efface** — voir [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).

> ### ⚠️ Les identifiants de ces exemples ne se recopient pas
>
> *Relevé le 2026-12-02.* Les sorties de cette page ont été prises **avant la story 4.2**, quand un identifiant de partie était une date — `2026-10-04T11-01-51-585Z`. **Depuis, c'est un `uuid` de version 7** : `01a236b4-d344-7e64-9c42-0a029cb48228`. On tape celui que `start-game` vient d'afficher ; les plateaux et les phrases du moteur, eux, n'ont pas changé.

## Ce qu'il y a dedans

- [Les commandes](#les-commandes)
- [1. Poser la partie](#1-poser-la-partie)
- [2. Donner ses cartes](#2-donner-ses-cartes)
- [2 bis. Écrire la situation une fois pour toutes](#2-bis-écrire-la-situation-une-fois-pour-toutes)
- [3. Jouer un coup](#3-jouer-un-coup)
  - [Le tour a toujours la même forme](#le-tour-a-toujours-la-même-forme)
- [4. Quand une carte demande une décision](#4-quand-une-carte-demande-une-décision)
- [5. Lire le plateau](#5-lire-le-plateau)
- [6. Lire ce que le moteur répond](#6-lire-ce-que-le-moteur-répond)
- [7. Ce qu'une partie garde](#7-ce-quune-partie-garde)
  - [Reprendre une partie](#reprendre-une-partie)
- [8. Revoir la partie, et dévier](#8-revoir-la-partie-et-dévier)
  - [Dévier](#dévier)
  - [`full` n’existe plus](#-full-nexiste-plus--story-431)
- [Ce qu'elle ne sait pas faire](#ce-quelle-ne-sait-pas-faire)

## Les commandes

`<partie>` est l'identifiant que `start-game` ou `start-game-from` affiche.

| | Ce que ça fait | Écrit le fichier ? |
|---|---|---|
| `start-game "<position>" [camp]` | pose le plateau, commence, et affiche l'identifiant | **oui**, il le crée |
| `start-game-from <nom>` | la même chose, depuis une situation écrite d'avance | **oui**, il le crée |
| `<partie> <camp> deck a,b,c` | donne sa pioche à un camp | **oui** |
| `<partie> <camp> <action>` | joue un coup | **oui** |
| `<partie> at <coup> <camp> <action>` | repart de ce coup dans une nouvelle partie, et y joue | **oui**, il en crée un autre |
| `<partie> show board` | montre le plateau — **tout ce qui s'y trouve** | non |
| `<partie> show board <camp>` | le même, **tel que ce camp le voit** : ce que l'autre cache n'y est pas *(3.14)* | non |
| `<partie> show deck <camp>` | montre la main et la pioche d'un camp | non |
| `<partie> <camp> where <carte>` | dit où l'on a le droit de cliquer | non |

*(`show` tout seul est refusé : il ne dit pas ce qu'on veut voir.)*

## 1. Poser la partie

```bash
npm run match -- --scope local start-game "e1:hunter@lower/move-1/hero:hunter c4:archer@lower/ray:4:n f6:pikeman@upper/cross:1 e8:mage@upper/move-1/hero:mage"
```

La commande affiche `saved 2026-10-21T16-14-12-268Z` : **c'est l'identifiant de la partie.** Toutes les commandes suivantes commencent par lui *(depuis la story 3.8.4)*.

Un héros Chasseur en `e1`, un archer en `c4` qui tire vers le nord sur quatre cases, un piquier adverse en `f6`, un héros Mage en `e8`.

**Chaque morceau de cette ligne est expliqué dans [`reference.md`](reference.md#2-écrire-une-position)** — `ray:4:n`, `move-1`, `hero:hunter`, le terrain, tout.

Deux choses à retenir ici : **il faut un héros par camp**, et le camp **bas** ouvre — `start-game "…" upper` pour que ce soit l'autre.

## 2. Donner ses cartes

```bash
npm run match -- --scope local 2026-10-21T16-14-12-268Z lower deck snare,bolt,archer,pikeman,escort,herald
```

**Une seule liste par camp : la pioche, dans l'ordre.** La commande en distribue les **quatre premières en main**, le reste reste dessous. Rien n'est mélangé — donc **on choisit sa main en ordonnant sa pioche**.

Un camp sans pioche joue avec ses pièces et rien d'autre : c'est ce qu'il faut pour regarder un mat.

**À donner avant le premier coup.** Après, c'est refusé.

> Les cartes qui existent sont celles que liste `packages/simulation/cards.json`. En retirer une de la simulation = retirer **sa ligne**.
>
> ⚠️ **Avec une exception, posée le 2026-10-21 : une carte dont un début de partie livré a besoin.** Le fichier de seed écrit des débuts qu'on rejoue ; si l'un d'eux nomme une carte et qu'on retire la ligne de cette carte, **le début devient injouable** — et `npm test` rougit, parce qu'un test les joue tous pour de vrai, lus en base.
>
> Les deux règles ensemble, et elles ne se contredisent pas :
>
> | Ce qu'on retire | Ce qui se passe |
> |---|---|
> | une carte dont **aucune** situation n'a besoin | rien ne rougit — c'est un terrain d'essai, on y ajoute et on y retire librement |
> | une carte dont un **début de partie livré avec le jeu** dépend | les tests rougissent, **et ils ont raison** |
>
> *« Le test a raison : si une position commitée a besoin d'une carte, retirer cette carte rend la position injouable, donc les tests doivent rougir »* — tranché par l'utilisateur le 2026-10-21. Ce qui change depuis la relecture de la 3.8.2 n'est pas la liberté du fichier, c'est qu'**un début de partie livré avec le jeu crée une dépendance réelle** : ce n'est plus du terrain d'essai, c'est de la donnée dont quelque chose a besoin. *(La citation dit « commitée » parce que c'est le mot de ce jour-là, où un début de partie était un fichier du dépôt ; depuis la 4.3.1 il est écrit dans le fichier de seed, qui est commité lui aussi — l'argument ne bouge pas.)*

## 2 bis. Écrire la situation une fois pour toutes

Les étapes 1 et 2 font trois lignes à retaper chaque fois qu'on veut revoir la même situation. On les écrit donc **une fois**, dans la base *(4.3 — c'était un fichier avant)* :

```json
// ce que le fichier de seed écrit pour checkmate-in-the-corner, en JSON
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
npm run match -- --scope local start-game-from checkmate-in-the-corner
→ saved 01a23670-7988-78d4-ae43-69f29dd9a974 — from the start of a match called checkmate-in-the-corner
```

Seule `position` est obligatoire. `opening` absent, c'est le bas ; `decks` absent, les deux camps jouent sans pioche.

**Une quatrième clé, facultative : `seed`** *(3.10)* — le nombre dont partent les **tirages au sort** du moteur, quand une carte tire au lieu de demander. L'écrire **fige la chance** : la même situation tire exactement les mêmes cases à chaque ouverture, ce qui est précisément ce qu'on veut d'une situation écrite une fois. Absente, l'horloge en donne une, et deux ouvertures de la même situation ne tirent pas pareil.

**Il n'y a pas de clé pour la main.** La main, ce sont les quatre premières cartes de la pioche — relire l'étape 2. Pour commencer avec une carte en main, on l'écrit **en tête** de sa liste.

**Un début de partie est une ligne de la base**, dans la table `match_start`. On l'y met avec `save-position` depuis une partie en cours ; ceux que **le dépôt livre** sont écrits dans le fichier de seed, `supabase/migrations/20261129120100_seed_data_matches.sql`, et `npm run db:reset` les pose avec les autres migrations *(4.3.1 — avant elle, c'étaient des fichiers d'un dossier `positions/`)*. Une partie se jette ; un début de partie, non.

⚠️ **Et un début livré ne s'efface pas** : la base le refuse. `delete-position` ne vaut que pour les vôtres.

**Un nom qui dit ce qu'il y a dedans** : `checkmate-in-the-corner`. Pas `payload-1` — **rien ne l'interdit, c'est à vous de bien nommer.** *(Récrit le 2026-12-04 : cette phrase promettait qu'« un test le refuse », et c'était faux deux fois. Un nom ne porte plus `.json` depuis que les débuts de partie vivent en base, et `save-position payload-1` est **accepté** — mesuré. Le seul refus est sur la forme : minuscules, chiffres et tirets, sinon « the name of a start of a match holds lowercase letters, digits and hyphens ».)*

## 3. Jouer un coup

**Une commande, un coup.** L'identifiant de la partie, le camp, puis l'action :

```bash
npm run match -- --scope local 2026-10-21T16-14-12-268Z lower consecrate:white
npm run match -- --scope local 2026-10-21T16-14-12-268Z lower move:e1:e2
npm run match -- --scope local 2026-10-21T16-14-12-268Z lower endTurn
```

Le camp bas donne sa couleur au cristal du tour, son héros avance d'une case, puis il passe la main. Les trois coups sont acceptés.

On peut jouer plusieurs actions en une commande, séparées par des virgules : `npm run match -- --scope local 2026-10-21T16-14-12-268Z lower consecrate:white,endTurn`.

**Jouer une carte** s'écrit `playCard:snare:b2` : la carte, puis la case. Il faut assez de cristaux : le Piège en coûte deux blancs, donc pas avant le deuxième tour du camp bas.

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
npm run match -- --scope local 2026-10-21T16-14-12-268Z lower where force-wall
```

```
force-wall — choice 1 of 2: a friend unit
  e1 c4
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  name choice 1 first: where force-wall <square>
```

Le deuxième choix dépend du premier. On nomme le premier :

```bash
npm run match -- --scope local 2026-10-21T16-14-12-268Z lower where force-wall c4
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
npm run match -- --scope local 2026-10-21T16-14-12-268Z show board
```

C'est **le même affichage** que chaque coup imprime après lui.

### Le plateau tel qu'un camp le voit — `show board <camp>` *(3.14)*

```bash
npm run match -- --scope local 2026-10-21T16-14-12-268Z show board upper
```

**La simulation montre la vérité entière** : c'est une personne qui joue les deux camps, et lui cacher la moitié du plateau la rendrait inutilisable.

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

> **La dernière ligne n'est pas un doublon du dessin.** Le dessin montre les pièces **telles qu'elles sont en ce moment**, bonus et effets en cours compris. Cette ligne les écrit **telles que leurs cartes les impriment**, sans rien de temporaire — et c'est elle qu'on **recolle dans `start-game`** pour repartir de cette position.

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

## 7. Ce qu'une partie garde

**Une ligne de la base par partie** *(story 4.3)*, dans la table `match`, et **une ligne par coup** dans `match_move`. `start-game` crée la ligne et imprime son identifiant ; chaque coup réécrit le journal en entier, la ligne tapée ajoutée à la fin.

| Ce dont on parle | Où ça vit |
|---|---|
| **une partie** — la mise en place et les lignes tapées | une ligne de `match` |
| **le témoin d'un coup** — ce que le moteur a répondu | une ligne de `match_move`, par coup |
| **un début de partie** *(ce dont `start-game-from` part)* | une ligne de `match_start` |
| **où le rejeu en est** | `packages/simulation/replay.json`, un seul fichier, ignoré par git |
| **les cartes que la simulation joue** | `packages/simulation/cards.json`, commité |
| **ce que le dépôt livre** — les deux débuts de partie et la partie du §11 | `supabase/migrations/20261129120100_seed_data_matches.sql`, joué par `npm run db:reset` *(4.3.1)* |

*(Avant la 4.3, une partie était un dossier de fichiers sous `packages/simulation/matches/`. L'utilisateur l'a tranché le 2026-12-01 : « on va transférer les parties dans la base je ne veux plus de fichier en local ». **Et à la 4.3.1 le dossier a disparu pour de bon**, avec le verbe `full` qui y écrivait encore deux affichages. Le détail de la base est dans [`Docs/commandes/README.md`](../commandes/README.md#les-cinq-commandes-db).)*

Voici ce que la ligne d'une partie porte :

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

**`seed` est là pour ça** *(3.10)*. Depuis que le moteur tire au sort, refaire la partie depuis ses lignes ne suffit plus : il faut aussi retirer **les mêmes cases**. La graine est donc écrite dans le journal, une fois, à la création — `start-game` la prend d'une source cryptographique. Une **dérivation garde la graine de sa mère** : les deux branches tirent la même chose jusqu'au point où elles se séparent. Un journal écrit avant la 3.10 n'en a pas, et joue alors la suite de la graine zéro — la même à chaque fois, donc il se rejoue quand même.

Trois choses en découlent :

- **une partie se reprend des mois plus tard**, même si on a retiré sa carte de `packages/simulation/cards.json` ou changé son prix : le fichier porte ses propres cartes ;
- **`played` est le journal.** On y lit la partie coup par coup ;
- **un coup refusé y est gardé.** Le journal est ce qu'on a tapé, pas ce qui a marché.

### Reprendre une partie

On tape la commande suivante avec l'identifiant de la partie : elle reprend là où elle s'était arrêtée, même si d'autres parties ont été commencées depuis.

```bash
npm run match -- --scope local 2026-10-04T11-01-51-585Z show board
npm run match -- --scope local 2026-10-04T11-01-51-585Z lower endTurn
```

Une partie venue d'ailleurs se reprend de la même façon, une fois sa ligne dans la base — c'est ce que le fichier de seed fait de la partie que le dépôt livre.

## 8. Revoir la partie, et dévier

**`npm run replay` relit le journal coup par coup**, dans les deux sens.

```bash
npm run replay -- --scope local --from 2026-10-04T12-01-16-806Z   choisir la partie
npm run replay -- --scope local next                              un coup en avant
npm run replay -- --scope local back                              un coup en arrière
npm run replay -- --scope local end                               d'un coup à la fin
npm run replay -- --scope local show board                        le plateau, là où on en est
npm run replay -- --scope local show deck lower                   la main et la pioche d'un camp
```

`next` imprime **ce que le moteur a répondu à cette ligne-là**, puis le plateau d'après :

```
> 1/5   lower consecrate:white
lower consecrates it white
lower has nothing left to draw
```

`back` imprime la ligne qu'on vient de défaire. **Revenir en arrière ne coûte rien** : la commande rejoue la partie depuis le début jusqu'au curseur, ce qu'elle fait de toute façon à chaque appel.

### Dévier

**Pour essayer une autre suite à partir d'un coup, on le dit à `match` avec `at`.** La partie d'origine reste intacte ; une **partie neuve** est écrite en base, avec les coups jusqu'à celui-là plus le coup neuf, et son identifiant est affiché :

```
$ npm run match -- --scope local 2026-10-04T12-01-16-806Z at 3 upper consecrate:black
2026-10-04T12-01-16-806Z derives at move 3 — the new match is 2026-10-04T12-02-44-019Z
```

On revoit la partie avec `replay` pour choisir le coup, puis on repart de là sans rien perdre. La nouvelle partie dit d'où elle vient, dans son journal : `derivedFrom: { "id": …, "atMove": 3 }`. Ce que `replay` montre ne change rien à l'endroit où `match` joue.

Le détail de chaque verbe est dans [`Docs/commandes/README.md`](../commandes/README.md#npm-run-replay).

### ⚠️ `full` n'existe plus — story 4.3.1

Le verbe écrivait la partie entière dans deux fichiers d'un dossier `matches/`. L'utilisateur l'a supprimé le 2026-12-02 : *« ça sert à rien »*. On regarde une partie coup par coup — `--from`, `next`, `back`, `end`, `show` —, et la partie elle-même est en base.

## Ce qu'elle ne sait pas faire

- **choisir sur quelle partie on joue**, autrement qu'en déplaçant des fichiers ou en ouvrant un rejeu ;
- **rejouer deux parties à la fois.** Un curseur, un rejeu ;
- **cacher quoi que ce soit.** Tout est visible des deux camps, pièges compris.

> **L'autre commande, `npm run show-board`**, répond à **une question sur une position** sans rien garder — « quelles cases cet archer tient-il ? », « où ce héros peut-il fuir ? ». Seize affichages, dans [`Docs/commandes/README.md`](../commandes/README.md#npm-run-show-board).
>
> Une question sur une position : `show-board`. Une partie qu'on joue : `match`.
