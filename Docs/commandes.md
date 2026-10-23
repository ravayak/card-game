# Les commandes du projet

> **Référence de toutes les commandes `npm` du dépôt.** Chaque option listée ici a été essayée : si elle est écrite, elle marche.
> **Règle : toute nouvelle commande ajoutée au `package.json` est documentée ici dans le même commit.** Sans ça, on ne s'y retrouvera plus.
> Les consignes destinées aux agents (quand lancer quoi) vivent dans [`.claude/rules/build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md).

---

## Table des matières

- [Toutes les commandes](#toutes-les-commandes) — en un tableau
- [`npm test`](#npm-test)
- [`npm run coverage`](#npm-run-coverage)
- [`npm run test:watch`](#npm-run-testwatch)
- [`npm run typecheck`](#npm-run-typecheck)
- [`npm run typecheck:engine`](#npm-run-typecheckengine)
- [`npm run check-cards`](#npm-run-check-cards)
- [**`npm run match`**](#npm-run-match) — **la table de jeu** : une partie gardée entre deux appels, jouée coup par coup des deux camps
- [**`npm run replay`**](#npm-run-replay) — **rejouer une partie enregistrée**, coup par coup, dans les deux sens
- [`npm run show-board`](#npm-run-show-board)
  - [Comment la commande est faite](#comment-la-commande-est-faite) · [Les affichages qui ne regardent que la grille](#les-affichages-qui-ne-regardent-que-la-grille) — `numbers`, `names`, `set`, `neighbors`, `between`, `ray`
  - [**Écrire une position**](#écrire-une-position) — **à lire en premier** : `h5:hero@upper`, ce que veut dire chaque morceau
    - [Une case](#1-une-case) · [Une unité](#2-une-unité--caseidentifiantcamp) · [Les deux camps](#les-deux-camps--lower-et-upper) · [Du terrain](#3-du-terrain--une-case-sans-)
  - [Les trois questions qu'on pose à une position](#les-trois-questions-quon-pose-à-une-position) — `occupied`, `movement`, `sight`
  - [Ce qu'une unité couvre](#ce-quune-unité-couvre) — `coverage`
    - [Les huit orientations](#les-huit-orientations) · [Les six formes](#les-six-formes)
  - [Ce qu'une unité contrôle](#ce-quune-unité-contrôle--control) — `control`
  - [Jusqu'où une unité marche](#jusquoù-une-unité-marche--reach) — `reach`
  - [Où le héros peut fuir](#où-le-héros-peut-fuir--escapes) — `escapes`
  - [Jouer des actions sur une partie](#jouer-des-actions-sur-une-partie--play) — `play`
  - [Où un camp déploie](#où-un-camp-déploie--homezone) — `homeZone`
  - [Le déploiement, avant le tour 1](#le-déploiement-avant-le-tour-1--setup) — `setup`
  - [Tous les messages d'erreur](#tous-les-messages-derreur)
- [À venir](#à-venir)

---

## Toutes les commandes

| Commande, avec ses paramètres | Ce qu'elle fait |
|---|---|
| `npm test` | Lance tous les tests, une fois |
| `npm test -- <fichier>` | Ne lance qu'un fichier de test |
| `npm test -- -t "<motif>"` | Ne lance que les tests dont le nom contient le motif |
| `npm test -- --reporter=verbose` | Affiche chaque test un par un |
| `npm test -- --bail=1` | S'arrête au premier échec |
| `npm run test:watch` | Relance les tests à chaque enregistrement, reste ouvert |
| `npm run coverage` | Mesure la couverture des tests, seuil à 100 % |
| `npm run typecheck` | Vérifie les types de tout le dépôt |
| `npm run typecheck:engine` | Vérifie l'**isolation** du moteur : ni DOM, ni Node |
| `npm run check-cards` | Lit **les cinq fichiers de cartes** et **dit tout ce qui ne va pas**, une ligne par problème |
| **`npm run match`** | **La table de jeu** : garde une partie entre deux appels, pour la jouer coup par coup **des deux camps** |
| **`npm run replay`** | **Rejoue une partie enregistrée**, un coup à la fois, en avant et en arrière |
| `npm run show-board` | Affiche le plateau avec les **numéros** de cases (défaut) |
| `npm run show-board numbers` | Idem, explicitement |
| `npm run show-board names` | Affiche le plateau avec les **noms** de cases (`a1`…`h8`) |
| `npm run show-board set <cases>` | Marque d'un `×` les cases données, séparées par des virgules |
| `npm run show-board neighbors <case>` | Les cases qui touchent celle-là — 8 au centre, 3 dans un coin |
| `npm run show-board between <a> <b>` | Les cases strictement entre deux cases alignées |
| `npm run show-board ray <a> <b>` | La ligne entière passant par deux cases |
| `npm run show-board occupied "<position>"` | Les cases où se tiennent des **unités** |
| `npm run show-board movement <camp> "<position>"` | Ce qui **barre la route** à ce camp — `lower` ou `upper` |
| `npm run show-board homeZone <camp>` | Les cases où ce camp **déploie** — ses deux rangées, seize cases, avec les réglages par défaut |
| `npm run show-board sight "<position>"` | Ce qui **arrête un rayon** |
| `npm run show-board coverage <case> <forme:portée[:orientation]> "<position>"` | Les cases qu'une forme **couvre** depuis cette case |
| `npm run show-board control <case> "<position>"` | Les cases que l'**unité** posée là **contrôle**, terrain compris |
| `npm run show-board reach <case> "<position>"` | Les cases où l'**unité** posée là peut **marcher**, avec ses points |
| `npm run show-board escapes <case> "<position>"` | Les cases où le **héros** posé là peut **fuir**, et s'il est en échec |
| `npm run show-board play <camp> <action[,action,…]> "<position>"` | Une **partie** qui commence sur cette position, des actions jouées **l'une après l'autre**, et tout ce qui s'est passé |
| `npm run show-board setup "<camp bas>" "<camp haut>"` | Le **déploiement** : ce que chaque camp achète, pose, garde et remet — puis qui ouvre, et la partie qui commence |

> Toutes celles qui se terminent par `"<position>"` prennent le plateau entre guillemets. Ce que c'est et comment ça s'écrit : **[Écrire une position](#écrire-une-position)**.

Aucune commande n'accepte d'autre paramètre que ceux listés ci-dessus. Le premier argument de `show-board` dit **ce qu'on veut voir** — seize affichages possibles, détaillés [plus bas](#comment-la-commande-est-faite).

**Passer des options :** `npm run <commande> -- <options>`. Le `--` sépare ce qui est pour npm de ce qui est pour la commande. Il est facultatif quand l'option ne commence pas par un tiret (`npm run show-board names` marche), mais **obligatoire dès qu'il y a un tiret** (`npm test -- -t "coins"`).

---

## `npm test`

Lance **vitest** une fois sur tous les paquets et rend la main. C'est la commande à passer avant chaque commit.

```bash
npm test
```

Elle trouve les fichiers `packages/*/src/**/*.test.ts` **et** `scripts/**/*.test.ts` — la liste est dans `vitest.config.ts`.

### Options utiles

| Option | Effet | Exemple |
|---|---|---|
| *(un chemin)* | Ne lance qu'un fichier | `npm test -- packages/engine/src/board/square.test.ts` |
| `-t "motif"` | Ne lance que les tests dont le nom contient le motif ; les autres sont marqués *skipped* | `npm test -- -t "corners"` |
| `--reporter=verbose` | Affiche chaque test un par un au lieu du résumé | `npm test -- --reporter=verbose` |
| `--bail=1` | S'arrête au premier échec | `npm test -- --bail=1` |
| `--no-color` | Sans couleurs, pour copier-coller la sortie | `npm test -- --no-color` |

> Pour mesurer la couverture, utilise `npm run coverage` plutôt que `npm test -- --coverage` : la commande dédiée porte déjà la configuration et les seuils.

---

## `npm run coverage`

Lance les tests **et mesure ce que le code exécute vraiment**, ligne par ligne.

```bash
npm run coverage
```

Sortie quand tout est couvert :

```
 % Coverage report from v8
-----------|---------|----------|---------|---------|-------------------
File       | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------|---------|----------|---------|---------|-------------------
-----------|---------|----------|---------|---------|-------------------

Statements   : 100% ( N/N )
Branches     : 100% ( N/N )
Functions    : 100% ( N/N )
Lines        : 100% ( N/N )
```

*(Les totaux montent à chaque story ; c'est la forme qui compte, pas le chiffre. La vraie sortie du jour est dans le compte rendu de la dernière story.)*

**Le tableau vide est normal** : il ne liste que les fichiers qui pèchent.

> ⚠️ **Mais du coup, un fichier qui sortirait de la mesure ne se verrait pas non plus.** Pour savoir **quels** fichiers ont été mesurés, lis `coverage/coverage-summary.json`, écrit à chaque lancement :
>
> ```bash
> npm run coverage && node -e "const s=require('./coverage/coverage-summary.json'); console.log(Object.keys(s).filter(k => k !== 'total').join('\n'))"
> ```
>
> Il doit en sortir **trente-six** aujourd'hui : trente-quatre dans `packages/engine` — les cinq `index.ts` compris —, plus `scripts/board-views.ts` et `scripts/card-report.ts`. Un de moins veut dire qu'un fichier de production est sorti de la mesure sans que le total le dise. Dès qu'un morceau de code n'est pas exécuté, la ligne apparaît avec le numéro de ligne fautif, et **la commande sort en erreur** :

```
 square.ts |   96.29 |      100 |      90 |   96.15 | 93
ERROR: Coverage for functions (94.11%) does not meet global threshold (100%)
```

### Ce qui est mesuré, et comment

| Réglage | Valeur | Où |
|---|---|---|
| Seuils | **100 %** sur les instructions, les branches, les fonctions et les lignes | `vitest.config.ts` |
| Mesuré | `packages/*/src/**/*.ts` **et** `scripts/**/*.ts` — le moteur, les paquets et les outils en ligne de commande. Pas `apps/` | `vitest.config.ts` |
| Exclu | les fichiers `*.test.ts`, et **les deux points d'entrée de commande** : `scripts/show-board.ts` et `scripts/check-cards.ts` — mesurés autrement, en lançant la commande pour de vrai | `vitest.config.ts` |
| Rapport détaillé | `coverage/index.html`, à ouvrir dans un navigateur pour voir chaque ligne colorée | ignoré par git |

**Pourquoi 100 %.** Sur un moteur pur, sans interface ni réseau, c'est atteignable — et ça supprime toute discussion sur « est-ce que c'est assez testé ». L'application de l'Epic 4, elle, ne sera pas mesurée.

**Les `index.ts` ne sont PAS exclus.** Un fichier `index.ts` qui cesserait de se contenter de réexporter son dossier — une ligne de logique glissée dedans — sortirait sinon de la mesure sans que personne ne le voie.

**Deux exceptions, nommées, et à trois conditions chacune.** `scripts/show-board.ts` et `scripts/check-cards.ts` lisent `process.argv`, impriment et posent le code de sortie. Quelques lignes, **aucune branche** : tout ce qu'ils calculent vit dans `scripts/board-views.ts` et `scripts/card-report.ts`, qui **sont** mesurés, formatage des messages d'erreur compris. Ce qui reste n'est pas mesurable — les tests lancent les commandes **dans un sous-processus** pour vérifier les sorties et les deux codes, et v8 ne mesure pas un sous-processus.

Les trois conditions à remplir pour rejoindre cette liste sont écrites dans [`.claude/rules/build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md), avec la décision de l'utilisateur qui les a ouvertes. **Un fichier qui ne les remplit pas les trois reste mesuré.**

C'est la réponse au défaut de la story 1.3, où une constante utilisée avant sa déclaration était passée à travers parce que `scripts/` était hors mesure. **Les codes de sortie des deux commandes sont désormais des comportements testés**, pas seulement documentés ici.

**Les fonctions internes comptent aussi.** Une fonction non exportée apparaît dans le total : si elle n'est exécutée par aucun test, le seuil échoue. C'est ce qui garantit qu'un chemin de code oublié se voit.

### Options utiles

| Option | Effet | Exemple |
|---|---|---|
| `--coverage.thresholds.lines=0` | Ignore les seuils pour voir l'état sans échouer | `npm run coverage -- --coverage.thresholds.lines=0` |
| `--reporter=verbose` | Ajoute le détail des tests au rapport | `npm run coverage -- --reporter=verbose` |

---

## `npm run test:watch`

Le même vitest, mais il **reste ouvert** et relance les tests concernés dès qu'un fichier change. C'est le mode de travail quand on développe.

```bash
npm run test:watch
```

Une fois lancé, le terminal attend des touches : `a` relance tout · `f` ne relance que ce qui a échoué · `q` quitte.

---

## `npm run match`

> **Pour apprendre à jouer une partie de bout en bout, lire [`moteur/simulation.md`](moteur/simulation.md)** : poser le plateau, donner leurs cartes aux camps, décider quand une carte le demande, lire le plateau et les réponses du moteur, rejouer une partie enregistrée. Cette section-ci est la référence des options.

**La table de jeu.** Elle **garde une partie entre deux appels**, pour la jouer coup par coup, des deux camps, et lire ce que le moteur répond à chaque fois.

> **Pourquoi elle existe, et quand prendre l'autre.** `npm run show-board play` joue une liste d'actions **toutes du même camp**, imprime, et oublie tout — pratique pour montrer un coup, impossible pour montrer un **mat**, qui se lit quand l'attaquant passe la main. `match` se souvient ; `show-board` répond à une question sur une position.

### Les six verbes de la table de jeu

```bash
npm run match -- start "<position>" [camp qui ouvre]   poser le plateau
npm run match -- start-from checkmate-in-the-corner    poser une situation écrite d'avance
npm run match -- lower deck snare,bolt,archer          donner sa pioche à un camp
npm run match -- show board                            revoir le plateau, sans rien jouer
npm run match -- show board lower                      le même, tel que le camp bas le voit
npm run match -- show deck lower                       la main et la pioche d'un camp
npm run match -- lower where snare                     où a-t-on le droit de cliquer ?
npm run match -- lower consecrate:white                jouer, pour le camp nommé
```

Le dernier en prend plusieurs d'un trait, séparés par une virgule — c'est le même verbe : `npm run match -- lower move:d4:d3,attack:d3:d4`.

**Le camp qui ouvre est facultatif** : sans lui, c'est le bas *(PRD)*.

### Une situation de départ écrite d'avance — `start-from`

Une position de cinq pièces fait quarante caractères, et il faut encore donner les deux pioches derrière. Pour ne plus les retaper, on les écrit **une fois** dans un fichier :

```json
// simulation/positions/checkmate-in-the-corner.json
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

Seule `position` est obligatoire. **`seed` fige la chance** *(3.10)* : la même situation tire exactement les mêmes cases à chaque ouverture. Absente, l'horloge en donne une.

```bash
npm run match -- start-from checkmate-in-the-corner
→ saved 2026-10-04T12-58-54-356Z — from simulation/positions/checkmate-in-the-corner.json
```

Une ligne au lieu de trois, et la partie qui en sort est **exactement** celle qu'on tapait à la main.

**`simulation/positions/` est commité**, contrairement à `matches/`. Une partie se rejoue ou se jette ; une situation de départ, on ne veut pas la perdre.

| La clé | Ce qu'elle porte |
|---|---|
| `position` | **obligatoire** — le plateau, en une ligne, comme après `start` |
| `opening` | facultatif — `lower` ou `upper` ; absent, c'est le bas |
| `decks` | facultatif — une liste par camp ; un camp absent joue sans pioche |

**Il n'y a pas de clé `hand`, et il n'en faut pas.** La main, ce sont les **quatre premières cartes de la pioche** *(voir la section suivante)*. Deux clés pour un seul fait pourraient se contredire — une carte en main et pas dans la pioche. Pour commencer avec une carte en main, on l'écrit **en tête** de la liste.

**Le nom du fichier dit ce qu'il contient** : `checkmate-in-the-corner.json`, pas `payload-1.json`. Un test refuse un nom qui porte un chiffre.

**Une clé que la commande ne connaît pas l'arrête en la nommant.** Écrire `deck` pour `decks` démarrerait sinon la partie avec deux pioches vides, sans un mot.

### La pioche, et la main qui en vient

**Une seule liste par camp, et c'est la pioche.** La commande en distribue les **quatre premières cartes en main** — comme l'installation d'une vraie partie —, le reste est la pioche. Le moteur ne mélange jamais rien, donc **on choisit sa main en ordonnant sa pioche** : la carte à essayer, on la met dans les quatre premières.

Un camp à qui on ne donne pas de pioche joue avec ses pièces et rien d'autre. C'est ce qu'il faut pour regarder un mat.

**La pioche se donne avant le premier coup.** Après, elle est refusée : la mise en place est la mise en place.

### Les cartes de la simulation

```json
// simulation/cards.json
{ "cards": ["archer", "pikeman", "snare", "second-wind", "blink", "bolt"] }
```

Un fichier **à part**, qu'on tient à jour à la main : il liste les **identifiants** des cartes qu'on veut dans la simulation, et la commande va chercher leur définition dans `packages/cards/`. Retirer une carte de la simulation, c'est **retirer une ligne**.

Un identifiant qu'aucun kit ne porte **arrête la commande en le nommant** — ça attrape une faute de frappe et une carte supprimée d'un kit.

### Chaque partie garde ses cartes

Une partie vit dans **son propre dossier**, `matches/<identifiant>/`, qui porte son journal et son curseur — `matches/` est ignoré par git.

```
matches/
  2026-10-04T12-23-47-218Z/
    match.json      le journal : position, pioches, cartes, et toutes les lignes tapées
    replay.json     le curseur de CETTE partie — { "at": 3 }
  2026-10-04T12-23-51-334Z/
    match.json      une dérivation : elle dit d'où elle vient
```

Le journal est **plat**, et il porte exactement ceci :

```json
{
  "id": "2026-10-04T10-19-52-014Z",
  "position": "e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 c3:killer@upper …",
  "opening": "lower",
  "seed": 2149610151,
  "decks": { "lower": ["snare", "bolt", "archer"], "upper": [] },
  "cards": [ { "id": "snare", "cost": { "white": 2 }, "spell": { … } }, … ],
  "played": [
    { "by": "lower", "action": "consecrate:white" },
    { "by": "lower", "action": "move:c2:c3" }
  ]
}
```

La mise en place, **les lignes tapées**, et les **définitions complètes** des cartes employées.

**`seed` est la graine des tirages au sort** *(3.10)* : depuis que le moteur tire, refaire la partie depuis ses lignes ne suffit plus — il faut retirer les mêmes cases. `start` la prend d'une source cryptographique et l'écrit ici, une fois. Une dérivation garde celle de sa mère.

Donc **une partie se rejoue des mois plus tard**, même si `simulation/cards.json` a changé, même si une carte a été retirée d'un kit, même si son prix a bougé. Rien du moteur n'est écrit en JSON : la partie est **rejouée** depuis ses lignes à chaque appel.

### Ce que chaque appel imprime

**Ce que le moteur a répondu**, un événement par ligne. Puis **le plateau dessiné**, avec une ligne de légende par pièce qui nomme **la carte dont elle vient** — sans quoi un plateau de huit pièces est illisible. Puis l'état des deux camps, et **ce que le moteur attend**.

Voilà la sortie, **recopiée du terminal**, de ces quatre appels — un piquier qui marche sur le piège du camp haut :

```bash
npm run match -- start "e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 c3:killer@upper e8:mage@upper/move-1/hero:mage"
npm run match -- lower deck snare,bolt,archer
npm run match -- lower consecrate:white
npm run match -- lower move:c2:c3
```

Et **le quatrième appel seul** imprime ceci :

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

**Deux plateaux, deux étiquettes, et ce n'est pas un doublon.** Le **dessin** montre le plateau **en vigueur** — ce qui s'applique, auras et modificateurs compris. La ligne **`to start again from here:`** écrit le plateau **tel que les cartes l'impriment**, et c'est elle qu'on recolle dans `start` pour repartir de cette position. Sous un modificateur, les deux diffèrent, et c'est voulu.

**Un coup refusé imprime son refus et ne change rien** : la partie reste où elle était, on tape autre chose. Il est quand même gardé dans le fichier — l'historique est ce qu'on a tapé, pas ce qui a marché.

### `where` — où a-t-on le droit de cliquer

Elle **ne joue rien**. **Les trois blocs qui suivent sont recopiés du terminal, sur la même position** — le héros bas seul en `e1`, le héros haut en `e8` :

```bash
npm run match -- start "e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage"
npm run match -- lower deck snare,bolt,force-wall
```

```
$ npm run match -- lower where snare
snare — choice 1 of 1: a square — empty, in your own camp, hiding no object
  a1 b1 c1 d1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2
```

`e1` manque : le héros y est. Une carte à **plusieurs** choix imprime **un bloc par choix**, et un choix compté depuis un autre demande qu'on nomme l'autre d'abord :

```
$ npm run match -- lower where force-wall
force-wall — choice 1 of 2: a friend unit
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  name choice 1 first: where force-wall <square>

$ npm run match -- lower where force-wall e1
force-wall — choice 1 of 2: a friend unit — you clicked e1
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  d1 f1 d2 e2 f2
```

C'est la fonction par laquelle l'écran de jeu allumera les cases à l'Epic 4 : la commande et l'écran posent **la même question au moteur**.

### La partie du mat, de bout en bout

```bash
npm run match -- start-from checkmate-in-the-corner
npm run match -- lower consecrate:white
npm run match -- lower endTurn
npm run match -- upper consecrate:white
npm run match -- upper face:h1:w
npm run match -- upper endTurn
```

Les trois pièces hautes ferment presque tout ; l'archer de `h1` regarde au **nord**, donc `b1` reste libre et le héros bas n'est pas en échec. On le tourne à l'ouest, puis le camp haut passe la main.

**Les deux derniers appels, chacun avec ce qu'il imprime** — et c'est bien **deux** appels, l'avant-dernier et le dernier :

```
$ npm run match -- upper face:h1:w
upper turns archer-2 to face w
upper spends 1 activation — 0 left

$ npm run match -- upper endTurn
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

*(Chaque appel imprime aussi le plateau et l'état des deux camps, coupés ici.)* Pour voir les cinq lignes **d'un seul coup**, on donne les deux actions d'un trait : `npm run match -- upper face:h1:w,endTurn`.

### Ce qu'elle refuse, et ce qu'elle dit

> **Ce tableau-ci est un résumé.** La liste complète, **confrontée au code par un test dans les deux sens**, est [« Tous les messages d'erreur »](#tous-les-messages-derreur) — c'est elle qui fait foi. Six lignes de résumé ici avaient échappé au test, et l'une disait déjà un message que la commande ne dit plus *(M9, relecture 3.8.2)*.

| Ce qu'on tape | Ce qu'elle répond, et elle sort en **code 1** |
|---|---|
| un coup sans avoir fait `start` | `no match in progress: begin one with start "<position>"` |
| `start` sans position | `start needs a position, as in start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` |
| un camp qui n'en est pas | `not a side: middle (expected lower or upper)` |
| une pioche après le premier coup | `the match has begun: a deck is only given before the first move` |
| une carte hors de la simulation | `not in this simulation: wyvern` |
| `where` sur une carte sans sort | `archer asks for nothing: it carries no spell` |

---

## `npm run check-cards`

Lit les cartes de `packages/cards/`, les juge avec les réglages de `packages/rules/default.json`, et **dit tout ce qui ne va pas**.

```bash
npm run check-cards
```

Elle prend **autant d'arguments qu'on veut** : les fichiers de cartes à lire. Sans argument, elle lit **les cinq** du dépôt — les cartes communes, le kit du Chasseur, celui du Mage, et ceux du Prêtre et du Druide blanc *(les deux derniers depuis la story 3.11, et ils sont **partiels** : seules les cartes écrivables aujourd'hui y sont)*.

Quand tout va bien, un bloc par fichier, nommé :

```
packages/cards/generic.json
check-cards — no problem in 16 cards

packages/cards/hunter.json
check-cards — no problem in 6 cards

packages/cards/mage.json
check-cards — no problem in 6 cards

packages/cards/priest.json
check-cards — no problem in 1 card

packages/cards/druid.json
check-cards — no problem in 3 cards
```

*(Seize cartes communes sur dix-sept : la **Reine** manque, son pouvoir ayant été écarté le 2026-09-26 et restant à réécrire. Et le Prêtre n'a qu'une carte, le Druide trois : les autres demandent des mécaniques que personne n'a construites.)*

Un fichier à la fois, quand on n'en corrige qu'un :

```bash
npm run check-cards -- packages/cards/hunter.json
```

Quand ça ne va pas, une ligne par problème, et **la commande sort en code 1** :

```
check-cards — 3 problems in 19 cards

  archer        range 6 exceeds the 4 the rules allow
  ghost-summon  it summons, and prints no unit
  watchtower    it costs 0: a card costs 1 to 10
```

**Pourquoi une liste et pas la première faute.** Celui qui écrit des cartes veut les corriger toutes d'un coup. Corriger la première pour découvrir la deuxième, puis la troisième, prend la journée.

**Ce qu'elle regarde.** Deux choses, et elles ne se recouvrent pas :

- **La forme** — une clé que le schéma ne connaît pas *(`"portee"` au lieu de `"range"`)*, une clé obligatoire absente, un champ du mauvais type, un mot hors de sa liste. **Personne d'autre ne l'attrape** : TypeScript ne refuse une clé en trop que sur un objet écrit dans le code, jamais sur un fichier de données importé.
- **Les valeurs** — un coût hors de l'échelle de 1 à 10, une couleur que les réglages ne listent pas, une portée au-dessus du plafond *(s'il y en a un)*, un effet qui nomme un choix qui n'existe pas, une carte qui invoque sans rien imprimer…

**Ce qu'elle ne regarde pas** : si une carte est équilibrée. Aucun programme ne sait faire ça — c'est `Docs/cartes-communes.md` et de vraies parties.

**Et quand le fichier n'est pas du JSON**, elle le dit en une phrase au lieu d'une pile d'appels — le cas courant étant **un commentaire** dans un `.json`, que `tsc` laisse passer et que Node refuse :

```
cards.json is not JSON — a comment in a .json file is the usual reason
```

> **Le moteur refuse ces cartes de toute façon**, mais **au moment où elles sont jouées**, en s'arrêtant net sur une erreur : elle traverse `play` et **casse la partie**. Cette commande les arrête avant qu'on s'assoie. Un test le prouve carte par carte : **huit** phrases peuvent arrêter le moteur devant une carte impossible, et pour **sept** d'entre elles il existe une carte qui la déclenche, **jouée pour de vrai**, que le validateur doit refuser d'avance en nommant le problème attendu. Le test est `packages/engine/src/match/caught-first.test.ts`, et il lit aussi la source de `spell.ts` pour qu'une phrase neuve ne puisse pas s'ajouter en silence.
>
> **La huitième n'est pas couverte, et c'est écrit dans le test** : *« nothing stands on … any more »*, qu'une carte bien formée atteint en tuant une unité puis en nommant le même choix. Il faudrait suivre les effets dans l'ordre, en retenant ce que chacun a changé, pour la voir venir.

---

## `npm run typecheck`

Vérifie les types de **tout le dépôt** — le moteur, les scripts, les fichiers de configuration — sans rien produire.

```bash
npm run typecheck
```

Silence = tout va bien. Cette vérification a les types de Node à sa disposition, parce que les scripts en ont besoin.

---

## `npm run typecheck:engine`

Vérifie **seulement `packages/engine`**, et avec un réglage plus sévère : ni DOM, ni types Node.

```bash
npm run typecheck:engine
```

**C'est le garde-fou de l'[ADR-02](architecture.md).** `console`, `document`, `process`, `fs` n'existent pas pour le compilateur dans le moteur. Écrire `console.log(...)` dans `packages/engine` fait échouer cette commande :

```
error TS2584: Cannot find name 'console'.
```

Le moteur doit **renvoyer** une chaîne, jamais l'afficher — celui qui s'en sert — l'écran de jeu, ou ici la commande — décide quoi en faire. Si tu as besoin de déboguer, ajoute une fonction dans `packages/engine/src/board/text.ts` qui renvoie du texte, et affiche-la depuis `scripts/`.

`npm run typecheck` passerait sans rien dire dans ce cas : **c'est bien `typecheck:engine` qui tient la frontière.**

---

## `npm run replay`

**Rejoue une partie enregistrée, un coup à la fois.** Le journal n'est jamais touché : ce qui bouge est un **curseur**, le numéro de la ligne où l'on en est.

### Les six verbes du rejeu

```bash
npm run replay -- --from 2026-10-04T12-01-16-806Z   choisir la partie, et se mettre au début
npm run replay -- next                              un coup en avant
npm run replay -- back                              un coup en arrière
npm run replay -- end                               d'un coup à la fin
npm run replay -- show board                        le plateau, là où on en est
npm run replay -- show board lower                  le même, tel que le camp bas le voit
npm run replay -- show deck lower                   la main et la pioche d'un camp
npm run replay -- full 2026-10-04T12-01-16-806Z     toute la partie, dans deux fichiers
```

### Toute la partie d'un coup — `full`

Les cinq premiers verbes font défiler la partie **un appel à la fois**. `full` l'écrit **en entier**, dans deux fichiers, en une commande :

```bash
npm run replay -- full 2026-10-05T10-43-24-239Z
→ matches/2026-10-05T10-43-24-239Z/full-replay.log — 5 moves, 163 lines
→ matches/2026-10-05T10-43-24-239Z/full-replay.json — 6 moves, events as objects
```

**Il ne déplace pas le curseur** : c'est une lecture, pas un pas. On peut le lancer au milieu d'un rejeu sans perdre sa place. Le relancer **remplace** les deux fichiers — le journal est la vérité, le déroulé n'en est qu'une lecture, et un déroulé périmé serait pire qu'absent.

**L'identifiant est obligatoire.** Sans lui la commande ferait deux choses selon l'état, et on ne saurait pas quels fichiers ont été écrits sans les ouvrir.

#### `full-replay.log` — à lire

Un en-tête, puis **un bloc par coup**, précédés du coup zéro : la position de départ, avant que personne n'ait joué. Chaque bloc porte exactement ce que `next` imprime sur ce coup-là.

```
════════════════════════════════════════════════════════════════════════
  2026-10-05T10-43-24-239Z — 5 moves
  opening: lower
  deck lower: snare, bolt
  deck upper: none
  cards: 28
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

                        … les coups 2, 3 et 4, de même …

──────────────────────────────────────── move 5/5 — upper endTurn

upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate

                       … le dernier plateau, et la légende …

════════════════════════════════════════════════════════════════════════
  over — upper wins by checkmate, at move 5
════════════════════════════════════════════════════════════════════════
```

*(Recopié du fichier, coupé aux endroits marqués.)* Une partie en cours finit sur `not over — upper to play, 3 moves played` ; une partie où personne n'a joué sort quand même, avec `nothing played yet` et son seul coup zéro.

**Le plateau est redessiné même quand rien n'a bougé** — au coup 1 le camp bas consacre un cristal, aucune pièce ne se déplace. C'est voulu : un bloc qui se lit tout seul vaut mieux qu'un bloc qui renvoie au précédent.

#### `full-replay.json` — pour une machine

Les mêmes coups, mais **les événements en objets au lieu de phrases**. À quoi ça sert : l'écran de jeu de l'Epic 4 pourra rejouer une partie dans l'interface — animer chaque coup — sans relancer le moteur, et on peut chercher dedans par programme.

```json
{
  "id": "2026-10-05T10-43-24-239Z",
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

| La clé | Ce qu'elle porte |
|---|---|
| `moves[].events` | **les objets du moteur**, la liste complète est dans [`moteur/reference.md`](moteur/reference.md) §5 |
| `moves[].position` | la position **après** ce coup, dans l'écriture que `start` accepte — donc l'écran dessine n'importe quel coup sans rejouer les précédents |
| `moves[].sides` | l'état des deux camps **en entier**, tel que le moteur le tient |
| `moves[0]` | le coup que personne n'a joué : la position de départ. Pas de `by`, pas de `action`, `events` vide |
| `cards` | les **définitions**, pas les identifiants : l'écran charge ce fichier et rien d'autre |
| `outcome` | `winner`, `because`, et le coup où ça tombe. **Absente** tant que la partie n'est pas finie |
| `derivedFrom` | présent si la partie dérive d'une autre |

⚠️ **Ce fichier est une lecture, jamais une vérité.** `match.json` est la seule source ; le déroulé s'en déduit. Si les deux se contredisent un jour, c'est le déroulé qui a tort, et une commande le refabrique.

### `next` dit ce que le moteur a répondu à cette ligne-là

```
> 1/5   lower consecrate:white
lower consecrates it white
lower has nothing left to draw

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

Le `1/5` est le numéro du coup et le nombre de coups du journal. `back` imprime la ligne qu'on vient de défaire :

```
< 1/5   undone: lower consecrate:white
```

**Revenir en arrière ne coûte rien** : la commande rejoue la partie depuis le début jusqu'au curseur, ce qu'elle fait de toute façon à chaque appel. Il n'y a pas d'annulation à écrire.

### `show deck` nomme les cartes, au lieu de les compter

```
lower
  hand    snare, bolt
  deck    none
```

La main est dans l'ordre d'arrivée, la pioche dans l'ordre de pioche — et rien n'est jamais mélangé, donc ce second ordre est une promesse.

**Le même verbe existe dans `npm run match`.** Et dans les deux commandes, **`show` tout seul est refusé** : il ne dit pas ce qu'on veut voir.

### Jouer un coup au milieu d'un rejeu : la partie **dérive**

On est au coup 3 sur 5 et on tape un coup avec `npm run match`. Le journal d'origine **reste intact** ; un **nouveau** fichier est écrit, avec les trois premières lignes plus la ligne neuve :

```
2026-10-04T12-01-16-806Z derives at move 3 — the new match is 2026-10-04T12-02-44-019Z
```

```
matches/2026-10-04T12-01-16-806Z/match.json   5 coups   intact
matches/2026-10-04T12-02-44-019Z/match.json   4 coups   la dérivation
```

**Rien n'est jamais perdu**, et on peut comparer deux façons de jouer la même position. Le curseur suit la dérivation, à sa fin : on vient d'y jouer.

### Où tout cela vit

**Un dossier par partie, nommé d'après elle**, et ses deux fichiers dedans :

```
matches/
  2026-10-04T12-23-47-218Z/
    match.json      le journal : position, pioches, cartes, et toutes les lignes tapées
    replay.json     le curseur de CETTE partie — { "at": 3 }
  2026-10-04T12-23-51-334Z/
    match.json      une dérivation : elle dit d'où elle vient
```

Le chemin dit tout, donc aucun des deux fichiers ne répète l'identifiant. `replay.json` ne contient que le numéro du coup.

**Un rejeu à la fois** : écrire un curseur retire les autres. Un fichier de curseur abîmé est **ignoré**, comme s'il n'y avait pas de rejeu.

**Une dérivation est une autre partie**, donc son propre dossier — avec, dans son journal, `derivedFrom: { "id": …, "atMove": 3 }`. La filiation est une **donnée**, pas un chemin imbriqué : une dérivation de dérivation reste à plat.

---

## `npm run show-board`

**Tu décris un plateau, il te le dessine.** Sert à **vérifier de ses yeux** ce que répond le moteur, sans navigateur ni interface.

Il n'y a **aucune partie en cours** : chaque commande fabrique un plateau à partir de ce que tu tapes, répond à une question dessus, puis oublie tout.

### Comment la commande est faite

C'est **une seule commande**, et son premier argument dit **ce qu'on veut voir**.

```
npm run show-board  occupied  "h5:hero@upper"
                    └──────┘  └─────────────┘
                    ce qu'on   ses arguments à lui,
                    veut voir  qui changent selon le cas
```

Il y a **seize affichages possibles** : `numbers`, `names`, `set`, `neighbors`, `between`, `ray`, `occupied`, `movement`, `homeZone`, `sight`, `coverage`, `control`, `reach`, `escapes`, `play`, `setup`. Sans rien préciser, on obtient `numbers`.

> ⚠️ **Dans ses messages, le programme appelle ça une « view ».** C'est le mot anglais pour *affichage*, et tu le verras dans les erreurs :
>
> ```
> unknown view: zzz                            ← cet affichage n'existe pas
> the "set" view takes 1 argument, got 0       ← cet affichage attend un argument, il n'en a reçu aucun
> ```
>
> **Chaque affichage attend un nombre d'arguments fixe.** En donner un de plus ou un de moins donne un message et un **code de sortie 1**. Aucun n'accepte autre chose que ce qui est listé ici.

```bash
npm run show-board            # les numéros de cases (par défaut)
npm run show-board names      # les noms de cases
```

`numbers` — la numérotation interne, `a1` = 0 jusqu'à `h8` = 63 :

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

`names` — la même grille en notation d'échecs, pour vérifier la correspondance.

### Les affichages qui ne regardent que la grille

Ces quatre-là ne demandent **aucune position** : elles ne parlent que de géométrie, sur un plateau vide.

`set <cases>` — marque d'un `×` les cases que tu donnes, séparées par des virgules. C'est ce qui permet de **voir un ensemble de cases**.

```bash
npm run show-board set h4,h5,h6
```

Affiche :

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

`neighbors <case>` — les cases qui touchent celle donnée. Elle est marquée `⊙`, ses voisines `×`. C'est l'affichage qui montre **pourquoi le bord tue** :

```bash
npm run show-board neighbors d4
```

```bash
npm run show-board neighbors a1
```

Les deux côte à côte — **8 voisines au centre, 3 dans un coin** :

```
     a  b  c  d  e  f  g  h                     a  b  c  d  e  f  g  h
 5   .  .  ×  ×  ×  .  .  .                 3   .  .  .  .  .  .  .  .
 4   .  .  ×  ⊙  ×  .  .  .                 2   ×  ×  .  .  .  .  .  .
 3   .  .  ×  ×  ×  .  .  .                 1   ⊙  ×  .  .  .  .  .  .
```

`between <a> <b>` — les cases strictement entre deux cases alignées, celles où l'on peut s'interposer. Les deux extrémités sont marquées `⊙`.

```bash
npm run show-board between h1 h5
```

Affiche :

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

`ray <a> <b>` — la ligne entière qui passe par les deux cases, jusqu'aux bords.

> Si les deux cases **ne sont pas alignées**, `between` et `ray` dessinent une grille vide et sortent en **code 0**. Ce n'est pas une erreur : « aucune ligne ne les relie » est une réponse.

---

### Écrire une position

> ## ⚠️ Il n'y a pas de partie en cours
>
> `show-board` **ne regarde rien**. Il n'y a aucune partie, aucun plateau sauvegardé, rien à observer.
>
> **Tu lui décris un plateau, il te le dessine.** Ce que tu écris entre guillemets **est** le plateau — tu l'inventes sur la ligne de commande.
>
> ```
> "e4:blocks-all"        ← un plateau vide, avec un mur sur e4. Rien d'autre.
> "h5:hero@upper"        ← un plateau vide, avec une unité sur h5. Rien d'autre.
> ""                     ← un plateau vide.
> ```
>
> Donc si tu vois un mur sur e4, c'est parce que **tu viens de l'y mettre en tapant `e4:blocks-all`**.

Quatre affichages — `occupied`, `movement`, `sight`, `coverage` — demandent une **position** : le plateau à dessiner. Elle s'écrit sur **une seule ligne, entre guillemets**, et elle est la même pour les quatre.

**Chaque exemple ci-dessous est une commande complète, avec ce qu'elle affiche vraiment.** Rien n'est un extrait.

#### Ce que la sortie affiche

**La première ligne est la question posée.** Tout le reste se lit par rapport à elle.

```
occupied — which squares hold a unit?     ← la question
position: h5:hero@upper                   ← la position, telle qu'elle a été comprise

     a  b  c  d  e  f  g  h               ← la grille
 5   .  .  .  .  .  .  .  U

  U  yes — a unit is here, and a unit is here    ← la légende
  .  no — the square is empty
```

Chaque case porte **un** caractère, qui dit **deux** choses à la fois : ce qu'il y a sur la case, et si elle répond à la question du haut.

**Majuscule = oui. Minuscule ou point = non.**

| | La réponse | Ce qu'il y a sur la case |
|---|---|---|
| `×` | **oui** | rien |
| `U` | **oui** | une unité |
| `T` | **oui** | du terrain |
| `.` | non | rien |
| `u` | non | une unité |
| `t` | non | du terrain |
| `⊙` | — | la case sur laquelle on interroge |

**Aucun des deux ne cache l'autre.** C'est ce qui permet de distinguer « la réponse est non » de « il n'y a rien » — et de voir, par exemple, qu'un rayon s'est arrêté sur une unité.

> **`×` est rare.** Il ne sort que si une case **vide** répond oui, ce qui n'arrive qu'avec `coverage`. `occupied`, `movement` et `sight` répondent toujours à propos de quelque chose qui est là : leurs oui sont donc des `U` ou des `T`.

**La légende ne liste que les symboles présents** sur la grille.

```bash
npm run show-board occupied "h5:hero@upper f5:melee@lower h2:archer@lower"
```

Affiche :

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

Trois unités, trois `U` — *oui, et une unité est là*. Décortiquons la ligne morceau par morceau.

#### 1. Une case

`h5`, `f5`, `h2` : la notation des échecs. Une **lettre de colonne** de `a` à `h`, puis un **chiffre de rangée** de `1` à `8`, en minuscules. `a1` est en bas à gauche, `h8` en haut à droite. `npm run show-board names` affiche la grille complète.

#### 2. Une unité : `case:identifiant@camp`

```
h5:hero@upper
│  │    │
│  │    └─ le camp : lower ou upper, et rien d'autre
│  └────── l'identifiant : ce que TU veux
└───────── la case

d1:archer@lower/ray:4:n
                └──────┘
                 ce que l'unité atteint — facultatif
```

**L'identifiant est un texte libre que tu choisis toi-même.** `hero`, `archer`, `melee`, `truc`, `u1` : le programme **ne sait pas ce qu'est un archer**. Il ne lit ce mot que pour te permettre de reconnaître l'unité d'une ligne à l'autre, et il refuse deux unités portant le même.

*(Lettres, chiffres, point, tiret et tiret bas, en commençant par une lettre ou un chiffre.)*

##### Ce que l'unité atteint, après un `/`

Le nom ne dit rien de ce que l'unité **sait faire**. Ça s'écrit après un `/`, sous la forme **`forme:portée`** ou **`forme:portée:orientation`** :

```
d1:archer@lower/ray:4:n      un rayon droit, de 4 cases, vers le nord
d4:pike@lower/cross:1        les quatre cases voisines
h5:hero@upper                pas de `/` : cette unité n'atteint rien
```

##### Jusqu'où elle marche, après un autre `/`

Ce que l'unité **atteint** et jusqu'où elle **marche** sont deux choses. La seconde s'écrit `move-<points>` :

```
d4:pike@lower/cross:1/move-3   il atteint ses 4 voisines, et il marche avec 3 points
d4:pike@lower/move-3           il marche, il n'atteint rien
d4:tower@lower/cross:1         pas de « move- » : elle ne bouge pas du tout
```

**Les deux s'écrivent dans n'importe quel ordre**, et chacun une seule fois. Le programme les réécrit toujours dans le même : d'abord ce qu'elle atteint, puis jusqu'où elle marche.

> **Pourquoi le mot `move-` et pas un chiffre nu.** `d4:pike@lower/cross:1/3` ne se lit pas : on ne saurait pas si le `3` est une portée ou des points de déplacement. C'est la même raison qui fait écrire `range-up-1` et non `range+1`.

**Ce n'est pas un nombre de cases, c'est un budget.** Chaque case coûte 1, sauf celles qui coûtent plus — `cost-2` pour un marais. Avec 3 points, on va trois cases plus loin sur du sol nu, mais seulement deux si l'on traverse un marais. L'affichage [`reach`](#jusquoù-une-unité-marche--reach) le montre.

##### L'armure qu'elle porte, après un autre `/`

Une attaque tue, sauf si l'unité porte de l'armure : elle encaisse alors le coup et perd un point *(`Docs/PRD.md` §6.1)*. Ça s'écrit `armor-<points>`, un ou plus :

```
e5:ogre@upper/cross:1/armor-1    il survit à la première attaque, meurt à la seconde
e5:ogre@upper/armor-2            deux coups à encaisser
```

**Zéro ne s'écrit pas** : une unité sans armure s'écrit sans le mot, et une unité qui a perdu son dernier point est réécrite sans lui. `armor-0` est refusé.

##### Le héros, après un dernier `/`

Le héros est une pièce comme les autres — il se tient, il peut atteindre, il peut marcher — et **la partie a besoin de savoir lequel c'est**. Ça s'écrit `/hero`, avec les autres groupes dans n'importe quel ordre :

```
e1:king@lower/hero                     le héros du camp bas, qui n'atteint rien et ne bouge pas
e1:king@lower/move-1/hero              le même, qui marche d'une case — c'est ce qu'une partie attend
e8:queen@upper/cross:1/move-1/hero     celui du haut, qui atteint ses voisines et marche d'une case
```

**Un seul par camp.** Un second `/hero` du même camp est refusé par le plateau *(voir le tableau des erreurs)*. Le plateau seul n'a pas besoin de héros — tous les affichages de ce document marchent sans — mais **une partie en exige un par camp**, sinon personne n'est en échec.

**Le héros marche avec `move-1`, comme toute unité** : sans vitesse écrite, il ne bouge pas. Sa portée, elle, ne s'écrit pas : il frappe ce qui se tient à côté de lui, c'est une règle du héros, et il ne contrôle rien.

**Sa classe s'écrit après la marque, avec deux-points** : `h5:king@upper/hero:thief`. Six classes existent — `warrior`, `mage`, `hunter`, `thief`, `priest`, `druid` — et la classe change ce que le héros peut faire de ses pas *(`Docs/PRD.md` §5.1)* : le **Voleur** échange sa place avec une unité amie voisine, le **Guerrier** peut terminer son pas sur une case contrôlée. Les autres n'ont pas encore de trait branché. Sans classe, `hero` tout seul : le héros de base.

**Quatre groupes au plus** après le camp — ce qu'elle atteint, jusqu'où elle marche, son armure, et `hero` — chacun une fois, dans n'importe quel ordre. Le programme les réécrit toujours dans celui-là.

C'est **facultatif**, et son absence veut dire *« cette unité ne contrôle aucune case »*. Les six formes et les huit orientations sont détaillées plus bas, à [`coverage`](#les-six-formes).

C'est cette portée-là qu'emploie l'affichage [`control`](#ce-quune-unité-contrôle--control). L'affichage `coverage`, lui, **ne lit pas la position** : on lui donne une forme à la main, pour voir ce qu'elle donnerait depuis n'importe quelle case.

#### Les deux camps : `lower` et `upper`

Il y a deux joueurs, nommés par **le bout du plateau où ils déploient leur armée** :

```
     a  b  c  d  e  f  g  h
 8   ▓  ▓  ▓  ▓  ▓  ▓  ▓  ▓     ← le camp UPPER : les rangées 7 et 8
 7   ▓  ▓  ▓  ▓  ▓  ▓  ▓  ▓
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .        au milieu, le terrain n'est à personne
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   ░  ░  ░  ░  ░  ░  ░  ░
 1   ░  ░  ░  ░  ░  ░  ░  ░     ← le camp LOWER : les rangées 1 et 2
```

**Ce ne sont pas des couleurs.** Ce jeu n'a ni blancs ni noirs : la couleur d'un joueur se choisit partie par partie et ne dit rien de sa position. Ce qui ne change jamais, c'est le bout du plateau qu'il tient — d'où `lower` (le bas) et `upper` (le haut). Voir le [PRD §3](PRD.md).

#### 3. Du terrain : une case sans `@`

Sur une case, il peut y avoir autre chose qu'une unité : **un mur, un ravin, un marais, une forteresse**. C'est ce qu'on appelle du **terrain**.

**Le `@` est ce qui tranche.** `d4:pikeman@lower` est une unité, `e4:blocks-all` est du terrain.

##### Les sept mots qui décrivent un terrain

Un terrain ne porte pas de nom. **On écrit ce qu'il fait**, avec un ou plusieurs de ces sept mots :

| Le mot | Ce que ça veut dire | Dans le jeu, ça ressemble à |
|---|---|---|
| `blocks-all` | **plus personne ne passe** sur cette case | le mur de force du Mage |
| `blocks-lower` | **le camp du bas ne passe pas** — celui du haut, si | une forteresse du camp du haut |
| `blocks-upper` | **le camp du haut ne passe pas** — celui du bas, si | une forteresse du camp du bas |
| `blocks-sight` | **un abri** : les tirs s'arrêtent **avant** cette case, et celui qui s'y tient n'est frappé que depuis une case voisine | une forêt |
| `cost-2` | **entrer coûte 2 points** de déplacement au lieu de 1 | un marais |
| `range-up-1` | **celui qui s'y tient voit une case plus loin** | une colline |
| `range-down-1` | **celui qui s'y tient voit une case moins loin** | un marais |
| `protects` | **personne n'y est frappé, et celui qui s'y tient ne frappe rien à côté de lui** | une forteresse |
| `name-wood` | **comment ce terrain s'appelle** — ce qu'une carte doit nommer pour le viser | un bois |
| `gives-crystal-1` | **le CAMP dont une pièce est dessus gagne un cristal de plus par tour** | une fontaine de mana |

> **Pourquoi `range-up-1` et pas `range+1`.** Le `+` sépare déjà deux mots : `range+1` serait lu comme les deux mots `range` et `1`. Le signe s'écrit donc en toutes lettres.

On les combine avec `+`, dans n'importe quel ordre :

| Ce qu'on écrit | Ce que ça décrit |
|---|---|
| `e4:blocks-all` | une case où personne ne marche — mais **on peut tirer à travers** |
| `e4:blocks-all+blocks-sight` | un **sol muré** : ni les gens, ni les tirs |
| `f4:blocks-upper` | un sol qui **barre le camp du haut** et laisse passer celui du bas — et les tirs traversent. **Ce n'est pas une forteresse** : une forteresse s'écrit `protects`, elle arrête les tirs, et à qui elle est se lit sur son occupant *(3.9)* |
| `c5:blocks-sight+cost-2` | une **forêt** : on y entre, ça coûte double, et elle **cache celui qui est dedans** |

**Aucun nom de carte n'est jamais écrit.** On dit `blocks-upper`, pas « forteresse ». C'est une règle d'architecture ([ADR-05](architecture.md)) : le moteur ne connaît aucune carte, seulement des propriétés. Quelle carte porte quelles propriétés est écrit dans [`cartes-communes.md`](cartes-communes.md).

> **Plus aucune carte du set commun ne barre le passage** : la Barricade et la Herse ont été supprimées le 2026-09-11, trop fortes sur 8 × 8. Ces trois mots servent toujours — `blocks-all` pour le **mur de force** du Mage (PRD §9.2), `blocks-lower` / `blocks-upper` pour la **forteresse** à venir.

##### Une case peut aussi cacher un **objet** *(story 3.8)*

Une case porte **trois** choses possibles, et pas deux : une unité, un terrain, et un **objet de case**. L'objet attend, il agit une fois, il s'en va — le terrain, lui, est permanent, et une unité marche et tient des cases.

Un seul objet existe aujourd'hui, le **Piège** du Chasseur :

```
b3:killer@lower
```

Ça se lit *« b3 cache un objet du camp bas qui tue »*. Il a un camp, donc il s'écrit avec un `@` comme une unité, et ce qui les distingue est **le mot** : `killer` est réservé, aucune carte ne peut s'appeler comme ça. Comme pour un terrain, **on écrit ce que l'objet fait**, jamais le nom de la carte qui l'a posé.

**Ce qu'il fait :** le premier **minion** ennemi qui entre sur la case meurt, et l'objet disparaît avec lui. Un **héros** passe dessus sans rien et l'objet reste — une carte jouée depuis la main peut coûter du matériel, jamais la partie. Une unité du camp qui l'a posé ne le déclenche pas non plus.

**Il ne tient aucune case.** Un piège ne ferme rien : il ne change ni l'échec, ni les cases de fuite du héros, ni le mat.

**Où le voir.** La **position** est répétée en tête de chacun des seize affichages, donc un objet se voit partout. Aucune grille ne lui donne de symbole : `occupied` répond *« quelles cases portent une unité ? »*, et un objet n'en est pas une.

```bash
npm run show-board -- occupied 'b2:killer@lower d1:king@lower/move-1/hero'
```

**Le voir se déclencher**, avec `play` :

```bash
npm run show-board -- play lower 'consecrate:white,move:c2:c3' \
  'c3:killer@upper e1:king@lower/move-1/hero c2:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero'
```

```
> move:c2:c3
lower moves pike from c2 to c3
lower spends 1 activation — 0 left
upper's object on c3 springs, and is gone
killer kills pike on c3
```

*(Le mot est un **nom**, pas un verbe, et c'est pour cette sortie-là : `kills` imprimait « kills kills pike on c3 ».)*

##### Voir un terrain : il faut poser la bonne question

Chaque mot répond à **une** question, donc se voit avec **un** affichage :

| Le mot | L'affichage qui le met dans la réponse |
|---|---|
| `blocks-all` | `movement lower` **et** `movement upper` |
| `blocks-lower` | `movement lower` seulement |
| `blocks-upper` | `movement upper` seulement |
| `blocks-sight` | `sight` |
| `range-up-1` · `range-down-1` | **`control`** — ils changent ce que l'unité posée dessus contrôle |
| `protects` | *aucun pour l'instant* — mais `control` s'en ressent, puisque personne ne frappe depuis une forteresse |
| `cost-2` · `name-wood` · `gives-crystal-1` | *aucun pour l'instant* — ni le coût, ni le nom, ni ce que le terrain rapporte au camp n'ont d'affichage ; `npm run match` les montre, lui, dans sa légende |

Fabriquons un plateau qui ne contient **qu'un mur sur e4** — `"e4:blocks-all"` — et posons-lui **la mauvaise question** :

```bash
npm run show-board occupied "e4:blocks-all"
```

Affiche *(grille abrégée)* :

```
occupied — which squares hold a unit?

     a  b  c  d  e  f  g  h
 4   .  .  .  .  t  .  .  .

  t  no — terrain is here
  .  no — the square is empty
```

Le `t` sur e4, **c'est le mur qu'on vient d'écrire**. Il est bien là.

**Mais `t`, et pas `×`.** `occupied` demande *« où se tient une unité ? »* — or un mur n'est pas une unité : on ne l'attaque pas, il ne meurt pas, il n'appartient à aucun camp. La réponse à la question posée est donc **non**, alors même que la case est occupée par quelque chose.

Maintenant la bonne question — *« qui ne peut pas passer ? »* :

```bash
npm run show-board movement lower "e4:blocks-all"
```

Affiche *(grille abrégée)* :

```
movement lower — which squares can the lower camp NOT walk onto?

     a  b  c  d  e  f  g  h
 4   .  .  .  .  T  .  .  .

  T  yes — the lower camp cannot walk onto this square, and terrain is here
  .  no — the square is empty
```

**`T` cette fois — majuscule, donc oui.** Même position, question différente, réponse différente : le mur est bien ce qui empêche de passer.

Et un sol qui n'arrête qu'un seul camp :

```bash
npm run show-board movement lower "f4:blocks-upper"
```

```bash
npm run show-board movement upper "f4:blocks-upper"
```

Les deux côte à côte — **la même position, deux réponses** :

```
     movement lower                             movement upper
 4   .  .  .  .  .  t  .  .                 4   .  .  .  .  .  T  .  .
     minuscule : le camp du bas passe            majuscule : le camp du haut est arrêté
```

#### Mélanger unités et terrain

Une position les porte tous les deux, et **l'affichage choisi décide de ce qu'on voit** :

```
d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2
```

```
      occupied                                    sight
 6   .  .  .  .  U  .  .  .                 6   .  .  .  .  U  .  .  .
 5   .  .  t  .  .  .  .  .                 5   .  .  T  .  .  .  .  .   ← c5 arrête les tirs
 4   .  .  .  U  t  t  .  .                 4   .  .  .  U  T  t  .  .   ← e4 oui, f4 non
       seules les deux unités                     f4 reste minuscule : on tire à travers

      movement lower                              movement upper
 6   .  .  .  .  U  .  .  .                 6   .  .  .  .  U  .  .  .
 5   .  .  t  .  .  .  .  .                 5   .  .  t  .  .  .  .  .
 4   .  .  .  U  T  t  .  .                 4   .  .  .  U  T  T  .  .
                                                                 ↑ f4, qui n'arrête que le haut
```

**Une position, quatre questions, quatre grilles.** Les unités sont dans les quatre ; `c5` n'est que dans `sight` ; `f4` n'est que dans `movement upper`.

#### Les règles d'écriture

- **N'importe quelle espace sépare deux placements**, retours à la ligne et tabulations compris. Une position longue peut donc s'écrire sur plusieurs lignes dans un test.
- **Un placement dit chaque chose une fois.** `c3:cost-2+cost-3` est refusé, comme `c3:blocks-sight+blocks-sight`, et comme la même case écrite deux fois.
- **L'ordre n'a pas d'importance** : tout le terrain est posé d'abord, les unités ensuite.
- **Une position vide s'écrit `""`.**

---

### Les trois questions qu'on pose à une position

Les grilles sont montrées juste au-dessus, dans [Écrire une position](#3-du-terrain--une-case-sans-). Ce qu'il faut retenir tient en trois lignes :

| L'affichage | La question qu'il pose | Combien d'arguments |
|---|---|---|
| `occupied "<position>"` | **qui est là ?** — les cases où se tient une **unité**, jamais du terrain | 1 |
| `movement <camp> "<position>"` | **peut-on passer ?** — et la réponse **dépend du camp qui demande** | 2 |
| `sight "<position>"` | **les tirs passent-ils ?** | 1 |

**Ce sont bien trois questions, pas une.** Aucune ne se déduit des deux autres : une case peut être vide et infranchissable *(un mur)*, occupée et transparente aux tirs *(rien de tel aujourd'hui, mais le modèle l'autorise)*, ou franchissable par un camp et pas par l'autre *(une forteresse prise)*.

#### La première ligne de la sortie

Tous ces affichages commencent par réafficher **la position telle que le moteur l'a comprise**, réécrite dans sa forme normale — le terrain d'abord, les unités ensuite, chacun dans l'ordre des cases :

```bash
npm run show-board sight "h5:hero@upper e4:blocks-sight"
```

Affiche :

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

C'est ce qui permet de voir tout de suite si ce qu'on a tapé dit ce qu'on croyait. Si un mot manque à cette ligne, c'est qu'il n'a pas été compris comme on pensait.

*(La sortie du programme est en **anglais** : `show-board` est un outil de développement, et sa sortie suit la langue du code — voir la [règle de langue](../.claude/rules/language.md).)*

---

### Ce qu'une unité couvre

`coverage` répond à la question qui porte le jeu : **une unité posée là, quelles cases contrôle-t-elle ?** Une case qu'une unité couvre est une case où le héros adverse ne peut pas mettre les pieds — c'est ce qui construit un mat.

```
npm run show-board coverage <case> <forme:portée[:orientation]> "<position>"
```

Trois arguments : **d'où** on regarde, **ce que l'unité sait faire**, et **ce qu'il y a sur le plateau**.

> **Pourquoi la forme n'est pas « archer ».** La position dit `h2:archer@lower`, mais `archer` n'est qu'un nom que tu as choisi — le programme ne sait pas ce que c'est *(voir [Écrire une position](#2-une-unité--caseidentifiantcamp))*. Ce qu'une unité sait faire se donne donc **à part**, sous forme de propriétés : `ray:4:n` veut dire *un rayon droit, de 4 cases, vers le nord*. C'est la même règle que pour le terrain : le moteur ne connaît aucune carte, seulement des propriétés ([ADR-05](architecture.md)).
>
> **Quelle carte a quelle forme** est écrit dans [`cartes-communes.md`](cartes-communes.md) — c'est là que « Archer » et `ray:4` sont mis en face l'un de l'autre.

#### Les huit orientations

Une lettre ou deux, comme sur une boussole. `n` = nord, vers le haut du plateau.

```
        nw    n    ne
           ↖  ↑  ↗
     w   ←    ⊙    →   e
           ↙  ↓  ↘
        sw    s    se
```

| Code | Direction | Sur le plateau |
|---|---|---|
| `n` · `s` | nord · sud | vers le haut · vers le bas |
| `e` · `w` | est · ouest | vers la droite · vers la gauche |
| `ne` · `se` · `sw` · `nw` | les quatre diagonales | |

#### Les six formes

**Une forme est un paquet de rayons.** La portée dit jusqu'où va chacun.

| Forme | Combien de rayons, et lesquels | Orientation | À portée 4, au **maximum** |
|---|---|---|---|
| `ray` | **1** — droit devant | **exigée** | 4 cases |
| `forwardDiagonals` | **2** — les deux diagonales avant | **exigée** | 8 cases |
| `cone` | **3** — devant, plus les deux côtés | **exigée** | 12 cases |
| `cross` | **4** — nord, est, sud, ouest | **refusée** | **14** — il en faudrait 16, le plateau est trop petit |
| `star` | **8** — toutes les directions | **refusée** | **27** — il en faudrait 32 |
| `nothing` | **aucun** | **refusée** | rien |

> **Le bord découpe toujours.** « Rayons × portée » est le maximum théorique ; sur 8 cases de côté, aucune position ne permet aux quatre orthogonales de faire 4 pas chacune. Les chiffres ci-dessus sont les **vrais maxima, mesurés sur les 64 cases**.

Deux cas particuliers qui n'ont pas de nom à eux :

- **`cross:1`** — les 4 cases collées, sans les coins. C'est la mêlée d'un piquier.
- **`star:1`** — les 8 cases collées. C'est la mêlée d'un hallebardier.

*(`cross` et `star` **refusent** une orientation, elles ne l'ignorent pas. Une croix se lit depuis le nord : `n`, `e`, `s`, `w`. Si on lui donnait `ne`, elle donnerait les quatre **diagonales** — une autre forme, sans prévenir. Mieux vaut un refus.)*

#### Un exemple complet, et ce qu'il montre

```bash
npm run show-board coverage h2 ray:4:n "h5:hero@upper f5:melee@lower h2:archer@lower"
```

Affiche :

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

**Quatre cases sur soixante-quatre.** C'est l'**angle mort**, et c'est le principe qui distribue les rôles de toutes les cartes du jeu : un tireur ne couvre rien sur ses flancs. Une unité de mêlée peut remonter toute la colonne `g` sans jamais être menacée, et le tuer par le côté. C'est pour ça que la mêlée existe.

**Et h6 ?** Le héros lui-même arrête le rayon : on tire *sur* lui, pas *à travers*. Pour savoir si le héros peut fuir en h6, il faut d'abord le retirer du plateau — sinon il se cacherait derrière lui-même. C'est une règle du jeu, écrite au [PRD §4.2](PRD.md).

La même chose, mais sans le héros sur la ligne de tir :

```bash
npm run show-board coverage h2 ray:4:n "f5:melee@lower h2:archer@lower"
```

Affiche *(grille abrégée)* :

```
coverage — which squares does the unit on h2 cover, with ray:4:n?

     a  b  c  d  e  f  g  h
 6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  u  .  ×
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ⊙

  ×  yes — covered by the unit on h2
  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**h6 tombe** : sans personne pour l'arrêter, le rayon va au bout de ses quatre pas.

##### Un rayon s'arrête au premier corps — et ce corps-là, il l'atteint

C'est la règle qui surprend le plus. Une portée de 5 ne veut **pas** dire cinq cases atteintes : elle veut dire *jusqu'à cinq pas, et pas un de plus*. S'il y a quelqu'un en chemin, le rayon s'arrête **sur lui**.

```bash
npm run show-board coverage d1 ray:5:n "d4:pikeman@lower"
```

Affiche *(grille abrégée)* :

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

**Trois cases atteintes, pas cinq.** Le `U` sur d4 dit tout : cette case est **atteinte** *(majuscule)* **et une unité s'y trouve**. C'est elle qui a arrêté le rayon — d5 et d6 restent hors d'atteinte, alors même que la portée le permettrait.

On tire **sur** le corps, jamais **à travers**. *(Le terrain, lui, ne se comporte pas comme un corps : voir la sous-section suivante. Répondre `×` à l'affichage `sight` veut dire « le rayon s'arrête ici » — pas « cette case est atteinte ».)*

##### Sauf une case qui abrite : le rayon s'arrête *avant*

Une **unité** arrête le rayon et le reçoit. Un **terrain** qui arrête les rayons — une forêt — fait autre chose : il **cache celui qui s'y tient**. Le rayon s'arrête **avant** lui *(PRD §3.1, acté le 2026-09-22)*.

```bash
npm run show-board coverage d1 ray:5:n "d4:blocks-sight+cost-2"
```

Affiche *(grille abrégée)* :

```
 4   .  .  .  t  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ×  .  .  .  .
 1   .  .  .  ⊙  .  .  .  .

  ×  yes — covered by the unit on d1
  t  no — terrain is here
```

**Deux cases, et d4 n'en fait pas partie** — le `t` est en minuscule : la forêt n'est pas atteinte. Un héros traqué peut donc s'y réfugier.

**La seule exception à l'exception :** une case qui abrite, **voisine** du tireur, est atteinte quand même. On voit ce qui est à côté de soi — c'est ce qui permet à une unité de mêlée d'aller déloger celui qui se cache.

---

### Jouer des actions sur une partie — `play`

Jusqu'ici tout décrivait un **plateau**. Cet affichage-là décrit une **partie** : qui a le trait, quel tour, ce que chaque camp possède, et ce qui se passe quand un camp fait quelque chose.

```bash
npm run show-board play <camp> <action[,action,…]> "<position>"
```

Il fabrique une partie **qui commence** sur cette position, lui fait jouer les actions **l'une après l'autre**, toutes du même camp, et raconte tout : l'état d'avant, chaque action avec ce qu'elle a produit, l'état d'après.

**La position doit porter un héros par camp** — `e1:king@lower/move-1/hero e8:queen@upper/move-1/hero` — sinon la partie est refusée : sans héros, personne à mettre en échec. Et pour qu'un héros marche, il lui faut sa vitesse, `move-1`, comme à toute unité.

**Une partie qui commence n'est pas encore libre de jouer.** Le camp du bas ouvre, il gagne son premier cristal, et **il lui doit une couleur** avant tout le reste. C'est le début de tour du `Docs/PRD.md` §8.3 : cristaux, couleur, pioche, échec, activations — la couleur **avant** la pioche, donc à l'aveugle. D'où la première action de presque toute liste : `consecrate:<couleur>`.

**Le début de tour s'arrête à deux endroits**, et à chacun le moteur attend une réponse : rien d'autre ne passe tant qu'elle n'est pas venue.

```
les cristaux reviennent · un cristal est gagné
        ↓
   ⏸  on attend la couleur              →  consecrate:<couleur>
        ↓
la pioche
        ↓
   ⏸  on attend le Chambellan            →  usePower:<sa case>  pour jeter
        ↓                                   keep                pour garder
le moteur prévient si le héros est en échec · les activations reviennent
```

La seconde n'existe que si le camp a un **Chambellan** sur le plateau et qu'il a pioché quelque chose. Deux Chambellans font attendre deux fois.

Dix actions existent, et c'est le moteur qui les nomme :

| L'action | Ce qu'elle fait | Refusée quand |
|---|---|---|
| `consecrate:<couleur>` | donne sa couleur au cristal qu'on vient de gagner — puis la pioche, l'échec, les activations | pas le camp au trait · rien à consacrer · couleur inconnue |
| `move:<de>:<à>[:<où elle est>-<où elle va>…]` | déplace l'unité en `<de>` jusqu'en `<à>`, pour une activation — ou plusieurs, si la case voisine coûte plus que sa vitesse : autant que le prix contient de fois la vitesse, arrondi au-dessus. Les paires qui suivent sont les **Escortes qu'on emmène**, gratuitement : `move:e1:e2:d2-d3` *(voir ci-dessous)* | pas son tour · une couleur est due · plus d'activation · pas d'unité à soi en `<de>` · elle a déjà bougé ce tour · trop loin · **le héros** vers une case contrôlée par l'ennemi · une Escorte qui ne peut pas suivre |
| `attack:<de>:<cible>` | l'unité en `<de>` tue l'unité ennemie en `<cible>`, **sans bouger**, pour une activation — ou lui retire un point d'armure. ⚠️ **Une seule case, même quand le coup en touche deux** : le Guerrier balaie **deux** pièces, mais le joueur en nomme une et **le moteur tire l'autre au sort** parmi les ennemis à sa portée *(3.17)*. Un coup de héros ne tue pas toujours : le Prêtre **endort**, le Druide **immobilise** | pas son tour · une couleur est due · plus d'activation · pas d'unité à soi en `<de>` · rien d'ennemi en `<cible>` · hors de portée · un minion qui vise le héros |
| `endTurn` | passe le trait à l'autre camp, dont le tour commence | pas son tour · une couleur est due |
| `face:<case>:<direction>` | **tourne le tireur** qui est sur `<case>` : il tire désormais dans `<direction>` — une des huit, `n`, `ne`, `e`, `se`, `s`, `sw`, `w`, `nw`. Coûte **une activation**, comme un pas ; à une activation par tour, c'est donc le tour entier. Un tireur tient quatre cases sur **une** des huit lignes qui partent de sa case, et il y a huit lignes : c'est là tout son intérêt *(PRD §12)*. **Tourner n'est pas marcher** — l'unité garde son pas | pas son tour · une couleur est due · plus d'activation · pas d'unité à soi sur `<case>` · **sa forme ne lit aucune direction** *(une croix, une étoile, un corps sans portée)* · ce n'est pas une des huit directions · l'unité vient d'arriver · elle est gelée |
| `usePower:<case>[:<case>…]` | **déclenche le pouvoir de la pièce** qui est sur `<case>` — le Héraut offre une action à un voisin, le Confesseur libère une case voisine. Les cases qui suivent sont ce que le joueur clique. **Ne coûte ni cristal ni activation** ; ce qui le borne est **une fois par tour** | pas son tour · une couleur est due · pas d'unité à soi sur `<case>` · sa carte n'imprime aucun pouvoir · elle l'a déjà déclenché ce tour-ci · elle est gelée · une case que le pouvoir n'autorise pas |
| `keep` | **garde la carte qu'on vient de piocher** — l'autre réponse à la question du Chambellan. C'est elle qui remet le tour en marche quand on ne jette pas | personne n'attend de réponse |
| `playCard:<carte>[:<case>…]` | **joue une carte de la main** : la carte, puis les cases qu'elle demande, dans l'ordre. Elle coûte des cristaux et **aucune activation** *(PRD §8.1)*. La commande paie pour le joueur, avec les couleurs dont il a le plus — c'est ce qu'un écran proposera en un clic | pas son tour · une couleur est due · la carte n'est pas en main · les cristaux ne suffisent pas · une case que la carte n'autorise pas |
| `resign` | abandonne : l'autre camp gagne | jamais — n'importe quel camp, à tout moment |
| `timeout` | **la pendule de ce camp est tombée à zéro** : l'autre camp gagne. Ce n'est pas le joueur qui la joue, c'est l'écran ou le serveur qui tient la pendule — le moteur ne compte pas le temps | jamais — à tout moment, comme `resign` |

> ⚠️ **`playCard` ne sait pas donner de direction dans cette commande.** L'action du moteur porte une `facing` depuis la story 3.6, mais `npm run show-board play` ne l'écrit pas : une carte qui pose un **tireur** *(l'Archer, le Frondeur, l'Arquebusier)* est donc refusée ici, avec `noFacingGiven`. Pour essayer un tireur à la main, on l'écrit dans la position — `h2:archer@lower/ray:4:n` — puis on le tourne avec `face`.

**Tourner un tireur.** L'archer de `h2` regarde à l'est ; on le tourne vers le nord, et ça lui coûte son tour :

```bash
npm run show-board play lower consecrate:white,face:h2:n "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:e"
```

```
> face:h2:n
lower turns archer to face n
lower spends 1 activation — 0 left
```

La position d'après porte `h2:archer@lower/ray:4:n` : c'est la carte qui a changé de direction, rien d'autre n'a bougé.

**Une carte jouée, de bout en bout.** La commande joue avec **sept créatures** factices et **deux sorts**. Deux des sept portent un **pouvoir** — le `herald`, que le joueur déclenche, et le `chamberlain`, à qui le moteur pose sa question à la pioche *(story 3.7)*. Le premier, `bolt` — *« tue un minion ennemi à quatre cases, à travers tout »*, un cristal — est sur le dessus du deck du bas, donc dans sa main dès la première pioche :

```bash
npm run show-board play lower consecrate:white,playCard:bolt:d2 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero d2:orc@upper"
```

```
> playCard:bolt:d2
lower plays bolt
lower pays white
bolt kills orc on d2
```

**Trois lignes pour une carte** : elle quitte la main, elle est payée, elle fait ce qu'elle dit. Le sort n'existe nulle part dans le code du moteur — il est écrit en données, et c'est tout l'objet de l'Epic 3.

**Une carte qui dure.** `hunters-eye` — *« jusqu'à la fin du tour, une de tes unités tire deux cases plus loin »* — est dans la main du camp bas **dès le départ** : une carte piochée au deuxième tour ne pourrait jamais être jouée en une seule commande. L'archer de `h2` tire quatre cases ; le temps que la carte tienne, il en tire six.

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

**La dernière ligne, `holds:`, est nouvelle** : elle dit ce qui tient, sur quoi, et jusqu'à quand. « Jusqu'à 1 » est une **prise de main**, pas un tour plein : la première du camp bas. Elle n'apparaît que quand quelque chose tient.

Et la même commande avec `endTurn` à la fin montre la carte s'en aller, **après** que le mat a été lu — c'est ce qui permet à un bonus de portée de mater le tour où il est joué :

```
> endTurn
lower ended their turn
+2 range is over on archer
turn 1 — upper to play
upper gains 1 crystal — waiting for a colour
```

**Une Escorte qui suit son héros.** Quand le héros marche, chaque paire ajoutée à `move` emmène une Escorte : **où elle se tient**, un tiret, **où le joueur la met**. C'est gratuit — l'activation du tour paie le pas du héros, et rien de plus.

```bash
npm run show-board play lower consecrate:white,move:e1:e2:d2-d3 "e1:king@lower/move-1/hero d2:escort@lower/star:1/follows e8:queen@upper/move-1/hero"
```

```
> move:e1:e2:d2-d3
lower moves king from e1 to e2
escort follows lower's hero from d2 to d3 — free
lower spends 1 activation — 0 left
```

**Une seule activation dépensée pour deux pièces déplacées**, et c'est la seule fois où ça arrive. Le mot `follows` dans la position est ce qui l'autorise : sans lui, l'action entière est refusée. Sans la paire, le héros part seul et l'Escorte reste où elle est — **rien ne suit tout seul**.

**Rien n'a été écrit sur l'archer.** La position, elle, n'a pas changé d'une lettre : le moteur retient une ligne à part — *« +2 de portée, sur cette unité, jusqu'à la fin de la prise de main 1 »* — et la lit quand on lui demande ce que l'archer atteint. C'est pour ça que sa portée imprimée est intacte quand la carte s'en va.

**Les deux cases de plus ne se voient pas dans cette sortie** — `play` montre les événements et l'état des camps, pas les cases atteintes. C'est `coverage` qui les montre, et à la main : quatre cases sans la carte, six avec.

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
        ray:4:n — quatre cases              ray:6:n — six, jusqu'au bout
```

*(Les deux affichages sont côte à côte ici pour la lecture ; chaque commande en sort un, avec sa légende.)*

Les règles du jeu qui s'y lisent : **une unité ne se déplace qu'une fois par tour** ; **cinquante tours pleins sans qu'aucune unité n'en attaque une autre, et la partie est nulle** — `over — draw by noAttack`, le compte s'affiche dans l'en-tête dès le premier tour calme ; **une case contrôlée est un mur pour le héros, pas pour un minion** ; **une unité frappe là où elle contrôle, le héros frappe ce qui est à côté de lui** ; **un minion met le héros en échec, il ne le tue pas — seuls les héros se tuent**, et la partie s'arrête là.

Les réglages — les couleurs, le plafond de cristaux, le nombre d'activations, la pioche, la vitesse du héros, le nombre de tours sans attaque avant la nulle… — sont **ceux de `packages/rules/default.json`**, le fichier qui porte les chiffres du PRD : `white`, `black`, `green` · 10 · **1** · 1 · 1 · 50. Le moteur ne les connaît pas, la commande les lui donne (ADR-04) ; pour jouer avec d'autres chiffres, on change le fichier. Les decks sont des cartes factices, sauf une : le deck du bas commence par **`bolt`**, un sort, puis `card-2` à `card-6` ; celui du haut va de `card-7` à `card-12`. Et le camp bas a **`hunters-eye` en main** avant le premier tour — d'où le `hand 1` de la ligne `before:`.

```bash
npm run show-board play lower consecrate:white,attack:c3:c4 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c3:pike@lower/cross:1/move-2 c4:orc@upper"
```

Affiche :

```
play — what happens when lower plays consecrate:white,attack:c3:c4, on a match about to start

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

À lire de haut en bas : avant, le camp du bas **doit une couleur** *(`consecrating`, `+ one to consecrate`)* et n'a rien pioché. Il choisit blanc — et seulement alors il pioche, et reçoit **son activation**, une seule. Le piquier tue l'orc sur c4 **sans y aller** : il est toujours en c3 dans l'état d'après. La ligne d'état d'un camp se lit : ses cristaux par couleur, puis sa main, son deck et ses activations.

**Une action par tour, et c'est tout** *(PRD §8.2, acté le 2026-09-26)*. Demandez-en deux, et la seconde est refusée :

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

**Trois sorties de plus, qui viennent du prix payé en quittant une case** *(PRD §3.1, acté le même jour)*. Une case coûte ce qu'il en coûte de la **quitter** : sortir d'un marais vaut 2, et un tour n'offre qu'une activation. L'unité met alors de côté ce qu'elle peut, **et ne bouge pas** :

```
pike puts 1 of 2 activations towards c3 — it does not move yet
```

La ligne d'état de son camp le rappelle, tant que ça dure :

```
lower: crystals red · hand 2 · deck 4 · activations 0 · pike paying 1 towards c3
```

Et si elle vise une autre case, ou si celle-là se fait prendre, ce qui était mis de côté est perdu :

```
pike loses what it had put aside
```

**Un refus du moteur n'est pas une erreur.** Demandez au camp du bas de finir son tour alors qu'il doit encore sa couleur :

```bash
npm run show-board play lower endTurn "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero"
```

```
play — what happens when lower plays endTurn, on a match about to start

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

La commande sort en **code 0** : le moteur a répondu, et sa réponse est *non*. L'état d'après est identique à l'état d'avant — c'est la règle, un refus ne change rien. **Un refus au milieu d'une liste n'arrête pas la liste** : les actions suivantes se jouent sur la même partie.

**Toutes les actions d'une liste sont du même camp.** Pour voir un tour passer à l'autre camp, `consecrate:white,endTurn` suffit ; pour voir l'autre camp jouer ensuite, il faudrait une seconde commande, et il n'y en a pas.

#### La fin du tour : le mat, la mort du héros, l'acculé

À chaque `endTurn`, **avant** de passer la main, le moteur lit la position *(`Docs/PRD.md` §4.3, « les deux moments »)* : le camp qui finit son tour **en échec perd son héros** ; sinon, le héros adverse **en échec sans aucune case de fuite est mat** ; sinon, s'il n'a aucune case de fuite sans être en échec, il est **acculé**, et on le dit. Un mat, celui sur lequel le récit du `Docs/PRD.md` §11 se terminait jusqu'au 2026-10-21 — la mêlée en f5, l'archer en h2 qui tire vers le nord, le héros du haut en h5. *(Le récit finit désormais en g8 : son héros est un Mage, et un Mage marche de deux cases. Cette position-ci reste un mat pour un héros sans classe.)*

```bash
npm run show-board play lower consecrate:white,endTurn "e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n"
```

```
play — what happens when lower plays consecrate:white,endTurn, on a match about to start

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

**La partie s'arrête là** : pas de `turn 1 — upper to play`, le haut ne gagne pas de cristal, ne pioche pas — il ne joue pas. Le héros maté reste sur sa case : c'est la position qui parle. Avec l'archer en h1 au lieu de h2, h6 n'est plus tirée : une case de fuite reste, le tour passe, et le haut est prévenu de l'échec au début de son tour. S'il finit son tour toujours en échec, c'est `upper's hero dies on h5 — still in check at the end of its turn`, et le bas gagne — **d'où que vienne l'échec**, même s'il a lui-même écarté le bloqueur qui coupait le rayon.

Les **erreurs** de cet affichage — code 1 — sont un camp, une action ou une écriture que la commande ne connaît pas, et une position où un camp n'a pas de héros *(voir le tableau plus bas)*.

### Tous les messages d'erreur

Chacun sort en **code 1**, sauf mention contraire.

> **Ce tableau est vérifié par les tests**, dans les deux sens — `scripts/documented-errors.test.ts` :
>
> - **chaque ligne est lancée** et son message comparé mot pour mot ;
> - **le nombre de lignes est écrit dans le test**, donc en supprimer une le rend rouge ;
> - **les trois fichiers qui refusent sont relus** — `scripts/board-views.ts`, `scripts/actions.ts` et `scripts/saved-match.ts` — et chacun de leurs refus doit figurer dans cette section, pas dans une phrase à côté. *(La liste des fichiers relus a été élargie le 2026-10-04 : la lecture d'action a déménagé dans `actions.ts`, et onze refus sont sortis du regard du test sans que rien ne le dise.)*
>
> *(Deux limites, dites franchement : les refus que lèvent le moteur ou `scripts/show-board.ts` ne sont vérifiés que dans le premier sens, et les grilles du reste du document ne sont pas vérifiées du tout — plusieurs sont volontairement abrégées ou montrent deux commandes côte à côte.)*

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

**Sur une position** — *unknown terrain word* est aussi ce que tu obtiens si tu as **oublié le camp** d'une unité, puisque sans `@` le programme lit du terrain :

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

**Sur une forme de portée**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board coverage h2 ray "h5:hero@upper"` | malformed coverage "ray" in "ray": expected <shape>:<range> or <shape>:<range>:<facing>, as in ray:4:n |
| `npm run show-board coverage h2 disk:4:n "h5:hero@upper"` | unknown shape: disk (expected ray, forwardDiagonals, cone, cross, star, nothing) |
| `npm run show-board coverage h2 ray:x:n "h5:hero@upper"` | bad range "x" in "ray:x:n": expected a whole number, zero or more |
| `npm run show-board coverage h2 ray:4 "h5:hero@upper"` | missing facing in "ray:4": the ray shape needs one (expected n, ne, e, se, s, sw, w, nw) |
| `npm run show-board coverage d4 cross:2:n "h5:hero@upper"` | unexpected facing "n" in "cross:2:n": the cross shape takes none |

**Sur la case interrogée** — `control`, `reach` et `escapes` demandent tous **une case où quelqu'un se tient** :

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board control a1 "d1:archer@lower/ray:4:n"` | no unit on a1: control is what a unit holds, so there has to be one |
| `npm run show-board reach a1 "d4:pike@lower/move-2"` | no unit on a1: reach is where a unit can walk, so there has to be one |
| `npm run show-board escapes a8 "h5:hero@upper"` | no unit on a8: escapes are the squares a hero can flee to, so there has to be one |

**Sur une action** — `play` ne connaît que les actions que le moteur nomme, et une partie exige un héros par camp :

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

**Et ceux de `npm run match`** *(ajoutés le 2026-10-04 avec la table de jeu)*. Les trois premières lignes ne demandent aucune partie en cours ; `deck snare` suppose qu'un coup a déjà été joué, et les trois `where` qu'une partie est posée.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run match` | a verb is needed: start, start-from, show, <camp> deck, <camp> where, or <camp> <action> |
| `npm run match -- start` | start needs a position, as in start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" |
| `npm run match -- start "…" middle` | not a side: middle (expected lower or upper) |
| `npm run match -- start-from` | start-from needs a name, as in start-from checkmate-in-the-corner |
| `npm run match -- start-from nope` | there is no position called nope: look in simulation/positions/ |
| `npm run match -- show` | no match in progress: begin one with start "<position>" |
| `npm run match -- lower` | lower what? a deck, a where, or an action |
| `npm run match -- lower deck` | deck needs its cards, as in lower deck snare,bolt,archer |
| `npm run match -- lower deck wyvern` | not in this simulation: wyvern |
| `npm run match -- lower deck snare` | the match has begun: a deck is only given before the first move |
| `npm run match -- lower where` | where needs a card, as in lower where snare |
| `npm run match -- lower where wyvern` | not a card of this match: wyvern |
| `npm run match -- lower where archer` | archer asks for nothing: it carries no spell |

**Et ceux de `npm run replay`** *(ajoutés le 2026-10-04 avec le rejeu)*. Les cinq premières lignes ne demandent aucun rejeu en cours ; les quatre `show` en supposent un.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run replay` | a verb is needed: --from <match>, next, back, end, show, or full <match> |
| `npm run replay -- --from` | --from needs the name of a match, as in --from 2026-10-04T11-01-51-585Z |
| `npm run replay -- --from nowhere` | there is no match called nowhere: look in matches/ |
| `npm run replay -- next` | no replay in progress: begin one with --from <match> |
| `npm run replay -- dance` | no such verb: dance (expected --from, next, back, end, show, or full) |
| `npm run replay -- full` | full needs the name of a match, as in full 2026-10-04T11-01-51-585Z |
| `npm run replay -- full nowhere` | there is no match called nowhere: look in matches/ |
| `npm run replay -- show` | show knows board and deck: say which, as in show board |
| `npm run replay -- show deck` | show deck needs a camp, as in show deck lower |
| `npm run replay -- show board lower extra` | show board takes nothing after the camp |
| `npm run replay -- show deck lower extra` | show deck takes nothing after the camp |
| `npm run match -- show` | show knows board and deck: say which, as in show board |

**Les autres refus ne parlent pas d'une ligne mais d'un fichier**, donc aucune ligne de commande ne les provoque — ils ont leur tableau à eux. **Ce tableau est vérifié comme le précédent** : chacune de ces phrases doit sortir du code, et chaque phrase du code doit être ici.

| Quand | Ce qu'elle dit |
|---|---|
| `simulation/cards.json` n'a pas la forme attendue | simulation/cards.json must hold { "cards": [ "archer", … ] } |
| il nomme un identifiant qu'aucun kit ne porte | simulation/cards.json names cards no kit holds: wyvern |
| un fichier de cartes n'est pas du JSON — un commentaire, le plus souvent | cards.json is not JSON — a comment in a .json file is the usual reason |
| le fichier d'une partie est abîmé | matches/x/match.json is not readable: delete it, or begin a new match with start |
| **c'est du JSON, mais ce n'est pas une partie** *(six formes : pas un objet · pas de position · pas de camp qui ouvre · des pioches qui n'en sont pas · pas de cartes · des lignes qui n'en sont pas)* | matches/x/match.json is not a match: it has no position. Delete it, or begin a new one with start |
| deux dérivations dans la même milliseconde, cent fois de suite | matches/ already holds 99 matches named 2026-10-04T12-01-16-806Z: move some away |
| on demande au journal une ligne qu'il n'a pas | this match has no move 7: it holds 5 |
| une position écrite n'est pas du JSON | simulation/positions/x.json is not readable JSON |
| elle n'est pas un objet *(une liste, `null`, une chaîne)* | simulation/positions/x.json must hold { "position": "…" } |
| elle porte une clé qui ne veut rien dire — `deck` pour `decks` | simulation/positions/x.json has keys that mean nothing: deck (expected position, opening, decks, seed) |
| elle n'a pas de position, ou une position vide | simulation/positions/x.json needs a "position": the board, written as one line |
| sa graine de tirage n'est pas un nombre entier | simulation/positions/x.json has a "seed" that is not a whole number: soon |
| son `decks` n'est pas une liste par camp | simulation/positions/x.json: decks holds a list per camp, as in { "lower": ["snare"], "upper": [] } |
| le deck d'un camp ne tient pas des noms de cartes | simulation/positions/x.json: the deck of lower holds card names, as in ["snare", "bolt"] |

### Ce qu'une unité contrôle — `control`

`coverage` répond pour **une forme** qu'on lui donne à la main. `control` répond pour **l'unité qui est là**, avec ce que sa case lui apporte.

```bash
npm run show-board control <case> "<position>"
```

Deux arguments seulement : la case, et le plateau. Ce que l'unité sait faire est **dans la position**, écrit après un `/` :

```
d1:archer@lower/ray:4:n      un archer : rayon droit, portée 4, vers le nord
d4:pike@lower/cross:1        un piquier : les quatre cases voisines
h5:hero@upper                pas de `/` : cette unité ne contrôle rien
```

**Et la case où l'unité se tient fait partie de la réponse.** Le même archer, une case plus haut, sur une colline :

```bash
npm run show-board control d1 "d1:archer@lower/ray:4:n"
```

Affiche *(grille abrégée)* :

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

Affiche *(grille abrégée)* :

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

**Quatre cases, puis cinq.** La même unité, la même carte : c'est la colline sous elle qui change ce qu'elle contrôle. C'est aussi pour ça que rien n'est jamais mémorisé — une unité qui se déplace change de portée, et le contrôle est recalculé à chaque position ([ADR-15](architecture.md)).

*(La case interrogée est marquée `⊙`, donc on ne voit pas la colline dessous. Pour la voir, demander `sight` ou lire la ligne `position:`.)*

### Jusqu'où une unité marche — `reach`

```bash
npm run show-board reach <case> "<position>"
```

La case où l'unité se tient, et le plateau. **Les points de déplacement sont dans la position**, écrits après un `/` — voir [Jusqu'où elle marche](#jusquoù-elle-marche-après-un-autre-).

Un piquier en d4 avec **2 points**, et un marais en **c3** qui coûte 2 :

```bash
npm run show-board reach d4 "d4:pike@lower/move-2 c3:cost-2"
```

Affiche :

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

**Trois choses à lire sur ce dessin :**

- **c3 est atteignable** *(le `T`)* : elle coûte 2, et il a exactement 2 points.
- **c2 aussi**, alors qu'elle est derrière le marais. Il n'y passe pas : il fait le tour par d3, ce qui coûte 1 + 1 = 2. **Le chemin le moins cher gagne toujours.**
- **b2 ne l'est pas.** Sa seule entrée est c3, et 2 + 1 = 3 dépasse le budget.

**On ne traverse personne.** Ni un ami ni un ennemi : une unité voisine ferme sa case **et** le passage. Un terrain qui barre le camp de l'unité aussi — sa propre forteresse, non.

**La case de départ n'est jamais dans la réponse** : on demande où elle peut **aller**.

#### Le Cavalier saute — `line`

Une unité dont la position porte le mot **`line`** ne marche pas : elle choisit une direction, avance tout droit jusqu'à ses points, et **rien de ce qui est en chemin ne l'arrête**. Un Cavalier de 3 points, avec un piquier ami juste devant lui et un orc derrière :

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

**Ce qu'il y a à lire :**

- **`d7` est atteignable**, alors que `d5` et `d6` sont occupées : il leur passe **au-dessus**.
- **`d5` et `d6` ne le sont pas** : il survole les corps, il n'atterrit pas dessus. Même chose pour un sol muré.
- **Rien à côté des lignes.** `e6` serait deux cases au nord puis une à l'est : un marcheur de 3 points y va, lui jamais.
- **`d1` est fermée** — son propre héros s'y tient — alors que `d2` et `d3` sont ouvertes.

### Où le héros peut fuir — `escapes`

```bash
npm run show-board escapes <case> "<position>"
```

La case où se tient le héros, et le plateau. La première ligne dit aussi **dans quel état il est** : en échec, acculé, ou ni l'un ni l'autre.

Une case voisine est une case de fuite **sauf** si elle est fermée, et il y a **quatre** façons de la fermer :

| Ce qui ferme la case | L'affichage qui le montre |
|---|---|
| elle est **hors du plateau** | — |
| elle est **occupée** par une unité, amie ou ennemie | `occupied` |
| le **terrain la barre à son camp** — une forteresse adverse | `movement <son camp>` |
| elle est **contrôlée** par le camp d'en face | `control` sur l'unité qui la contrôle |

*(La troisième a été ajoutée le 2026-09-11 : elle manquait ici comme dans le code, et le moteur annonçait des cases de fuite que le plateau refusait ensuite. Voir `Docs/PRD.md` §4.2.)*

```bash
npm run show-board escapes h5 "h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n"
```

Affiche *(grille abrégée)* :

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

**Aucune case de fuite, et il est en échec.** La mêlée en f5 contrôle g4, g5 et g6 ; l'archer en h2 contrôle h4 et h6. Le `u` en f5 et en h2 montre les deux unités : elles sont là, mais ce ne sont pas des cases de fuite.

**Et h6 mérite une explication.** Le héros bloque lui-même le rayon qui le vise : sur le plateau tel quel, h6 n'est contrôlée par personne. Pour savoir s'il peut y aller, on **le retire du plateau** d'abord — le rayon fait alors ses quatre pas et h6 tombe. C'est la règle des échecs, et elle est écrite au [PRD §4.2](PRD.md).

#### Acculé : nulle part où aller, sans être menacé

```bash
npm run show-board escapes h5 "h5:hero@upper f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1"
```

Affiche *(première ligne)* :

```
escapes — where can the hero on h5 flee to? (he is CORNERED — nowhere to go, and not in check)
```

Trois unités de mêlée ferment les cinq cases de fuite **sans qu'aucune n'atteigne h5**. Le héros n'est pas en échec, mais il perd au coup suivant : il suffit d'ajouter une unité qui contrôle sa case. Le moteur le dit ; ce qu'une interface en fera n'est pas décidé *(PRD §4.4)*.

#### Une Escorte s'écarte, et ce n'est plus un mat

Une garde qui porte le mot `lets-hero-through` **ouvre sa case à son héros quand il est en échec** — il prend sa place, elle prend la sienne. Le héros du bas est coincé en `h8`, l'archer du haut tire le long de la rangée 8 :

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

**Le `U` majuscule dit tout** : *« il peut fuir ici, et une unité s'y trouve »*. C'est son Escorte, et c'est sa seule sortie — `g8` est tenue par le rayon, `g7` par le piquier de `f6`.

**Retire le mot de sa carte** — `/follows` sans `/lets-hero-through` — et la même position n'a plus aucune case de fuite : c'est mat. Un seul mot d'écart.

**Hors échec, sa case est fermée** comme celle de n'importe quel corps. Un héros peut donc n'avoir **nulle part où aller** sans être **acculé** pour autant — parce que le coup qui viendrait ouvrirait justement cette case. La commande le dit dans son en-tête :

```
escapes — where can the hero on h8 flee to? (he is neither in check nor cornered — nothing is open to him until he is attacked)
```

> **Le mat, c'est ceci plus l'échec.** En échec et aucune case de fuite : mat *(`Docs/PRD.md` §4.3)*. Ce que le moteur ne sait pas encore faire est de le **prononcer** à la fin du tour de l'attaquant — c'est l'Epic 2, story 2.6.

#### La classe du héros change ses cases de fuite

La position du `Docs/PRD.md` §5.2 : le héros du haut en h5, ses gardes en g5 et h6, un archer ennemi en h1 qui tire vers le nord, deux mêlées en f6 et f3.

```bash
npm run show-board escapes h5 "h5:hero@upper/hero g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1"
```

Pour ce héros sans classe — comme pour un Guerrier, un Mage, un Chasseur — la rangée 6 se lit `.  .  .  .  .  u  .  u` : g6 et h6 sont des **non**. h6 est fermée par sa propre garde. **Aucune case de fuite, en échec : c'est mat.**

Le même, en **Voleur** — `h5:hero@upper/hero:thief` : la rangée 6 devient `.  .  .  .  .  u  .  U`. h6 est un **oui** avec une unité dessus : c'est sa garde, il échange avec elle. g5, sa garde aussi, reste fermée — f6 la contrôle, et on n'échange pas vers une case contrôlée. **Une case de fuite : pas mat.** Pour le mater aussi, il faut une mêlée en g7 : *« mater un voleur coûte une unité de plus »*.

Le Guerrier, lui, peut **marcher** sur h4, que l'archer contrôle — mais ce n'est pas une case de fuite : il y est toujours en échec. `escapes` ne la montre pas ; `play` accepte le pas.

### Où un camp déploie — `homeZone`

```bash
npm run show-board homeZone <camp>
```

Les cases où un camp pose son armée avant le tour 1 : **les rangées de son bout du plateau** — 1 et 2 pour `lower`, 7 et 8 pour `upper` *(`Docs/PRD.md` §3, « camp bas » et « camp haut »)*, seize cases. Ce n'est pas une moitié de plateau : le milieu n'appartient à personne. **Combien de rangées est un réglage**, `homeZoneDepth` dans `packages/rules/default.json` — 2 aujourd'hui ; la commande lit ce fichier.

```bash
npm run show-board homeZone upper
```

Affiche :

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

### Le déploiement, avant le tour 1 — `setup`

```bash
npm run show-board setup "<camp bas>" "<camp haut>"
```

Avant le tour 1, chaque camp **achète** des cartes communes avec ses cristaux gris, **pose** celles qu'il veut dans son camp avec son héros, **garde** les autres en main, **pioche** sa main de départ et **remet** celles qui ne lui conviennent pas — sans voir l'autre. Le moteur vérifie tout, donne **l'initiative au camp qui a gardé le plus de cristaux**, et fabrique la partie *(`Docs/PRD.md` §7.1 à §7.3)*.

Chaque camp s'écrit sur une ligne, **une carte par mot** :

| Le mot | Ce qu'il veut dire |
|---|---|
| `hero:d1` | le héros, en d1 — obligatoire, une fois |
| `hero:d1:thief` | le même, avec sa classe : `warrior`, `mage`, `hunter`, `thief`, `priest` ou `druid` |
| `pikeman:c2` | une carte achetée **et posée** en c2 |
| `archer:b1:n` | la même chose, avec son orientation — obligatoire pour un rayon, refusée pour le reste |
| `+pavise` | une carte achetée **et gardée en main** |
| `-card-2` | une carte de la main de départ **remise sous le deck** |

Les cartes, leurs prix et les decks sont **ceux de la commande**, factices : sept créatures — `pikeman` 2 · `archer` 3 · `scout` 2 · `pavise` 2 · `ogre` 5 · `herald` 4 · `chamberlain` 2 — et deux sorts, `bolt` 1 et `hunters-eye` 1 ; des decks de six cartes, `bolt` puis `card-2` à `card-6` pour le bas, `card-7` à `card-12` pour le haut. Les réglages sont ceux de `packages/rules/default.json` : un stock de 18 cristaux gris, une main de départ de 4, un camp de deux rangées, et **aucune portée plafonnée** — le réglage `maxRange` existe pour qui en voudrait un, il est absent par défaut.

```bash
npm run show-board setup "hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -card-2" "hero:e8 pikeman:d7 ogre:f7"
```

Affiche :

```
setup — before turn one: what each camp bought, placed and kept

lower: spends 11 of 18 generic crystals · keeps in hand pavise · puts back card-2
upper: spends 7 of 18 generic crystals · keeps in hand nothing · puts back nothing

upper opens — kept 11 generic crystals against 7
upper gains 1 crystal — waiting for a colour

turn 1 — upper to play, consecrating
position: a3:blocks-sight+protects e6:blocks-sight+protects b1:archer-1@lower/ray:4:n/move-1 d1:hero-lower@lower/move-1/hero b2:scout-1@lower/cross:1/move-3 c2:pikeman-1@lower/cross:1/move-1 e2:pikeman-2@lower/cross:1/move-1 d7:pikeman-3@upper/cross:1/move-1 f7:ogre-1@upper/star:1/armor-1 e8:hero-upper@upper/move-1/hero
lower: crystals none · hand 5 · deck 2 · activations 0
upper: crystals none + one to consecrate · hand 4 · deck 2 · activations 0
lower holds pavise, bolt, card-3, card-4, card-5 — deck card-6, card-2
upper holds card-7, card-8, card-9, card-10 — deck card-11, card-12
```

À lire de haut en bas. **La position commence par les deux forteresses** — `a3:blocks-sight+protects` et `e6:blocks-sight+protects` —, une par moitié. Le rang est tiré au sort lui aussi, parmi ceux que disent les réglages *(3.10 ; `shelterRanks` vaut `[3, 4]`, et ce tirage-ci a donné le rang 3 en bas, donc le rang 6 en haut)*, puis une case sur ce rang pour chaque camp. La commande ne reçoit pas de graine, donc elle tire la même chose à chaque appel. Puis : le bas a dépensé 11 et gardé 7 ; le haut a dépensé 7 et gardé 11 : **le haut ouvre**, et c'est lui qui doit une couleur. Les unités posées portent ce que leur carte dit — le piquier sa croix et sa vitesse, l'ogre son étoile et son armure — et un numéro, parce que deux piquiers sont deux pièces : `pikeman-1`, `pikeman-2`, `pikeman-3` sur tout le plateau. Le bas a remis `card-2` : elle est **sous** son deck, il a pioché `card-5` à la place, et sa main compte le Pavois gardé. Le héros marche d'une case, `move-1`, comme le réglage le dit.

**Ce qui est refusé l'est en entier** — on ne commence pas une partie à moitié posée — et sort en **code 1** avec la raison : acheter au-delà du stock, poser une carte qu'on n'a pas achetée, poser hors de son camp ou sur une case prise, un rayon sans orientation, remettre une carte qui n'est pas dans la main de départ *(voir le tableau des erreurs)*.

---

## À venir

| Commande | Quand | Quoi |
|---|---|---|
| `npm run dev` | Epic 4 | Le serveur de développement Next.js |
| `npm run build` | Epic 4 | La compilation de l'application |
| `npm run lint` | Epic 4 | eslint |
| `supabase db reset`, `make gen-types` | Epic 5 | La base de données |
