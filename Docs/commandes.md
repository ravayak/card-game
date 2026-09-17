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
  - [Jouer une action sur une partie](#jouer-une-action-sur-une-partie--play) — `play`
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
| `npm run show-board` | Affiche le plateau avec les **numéros** de cases (défaut) |
| `npm run show-board numbers` | Idem, explicitement |
| `npm run show-board names` | Affiche le plateau avec les **noms** de cases (`a1`…`h8`) |
| `npm run show-board set <cases>` | Marque d'un `×` les cases données, séparées par des virgules |
| `npm run show-board neighbors <case>` | Les cases qui touchent celle-là — 8 au centre, 3 dans un coin |
| `npm run show-board between <a> <b>` | Les cases strictement entre deux cases alignées |
| `npm run show-board ray <a> <b>` | La ligne entière passant par deux cases |
| `npm run show-board occupied "<position>"` | Les cases où se tiennent des **unités** |
| `npm run show-board movement <camp> "<position>"` | Ce qui **barre la route** à ce camp — `lower` ou `upper` |
| `npm run show-board sight "<position>"` | Ce qui **arrête un rayon** |
| `npm run show-board coverage <case> <forme:portée[:orientation]> "<position>"` | Les cases qu'une forme **couvre** depuis cette case |
| `npm run show-board control <case> "<position>"` | Les cases que l'**unité** posée là **contrôle**, terrain compris |
| `npm run show-board reach <case> "<position>"` | Les cases où l'**unité** posée là peut **marcher**, avec ses points |
| `npm run show-board escapes <case> "<position>"` | Les cases où le **héros** posé là peut **fuir**, et s'il est en échec |
| `npm run show-board play <camp> <action> "<position>"` | Une **partie** qui commence sur cette position, **une action** jouée, et tout ce qui s'est passé |

> Toutes celles qui se terminent par `"<position>"` prennent le plateau entre guillemets. Ce que c'est et comment ça s'écrit : **[Écrire une position](#écrire-une-position)**.

Aucune commande n'accepte d'autre paramètre que ceux listés ci-dessus. Le premier argument de `show-board` dit **ce qu'on veut voir** — quatorze affichages possibles, détaillés [plus bas](#comment-la-commande-est-faite).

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
> Il doit en sortir **douze** aujourd'hui : onze dans `packages/engine` — les deux `index.ts` compris — et `scripts/board-views.ts`. Un de moins veut dire qu'un fichier de production est sorti de la mesure sans que le total le dise. Dès qu'un morceau de code n'est pas exécuté, la ligne apparaît avec le numéro de ligne fautif, et **la commande sort en erreur** :

```
 square.ts |   96.29 |      100 |      90 |   96.15 | 93
ERROR: Coverage for functions (94.11%) does not meet global threshold (100%)
```

### Ce qui est mesuré, et comment

| Réglage | Valeur | Où |
|---|---|---|
| Seuils | **100 %** sur les instructions, les branches, les fonctions et les lignes | `vitest.config.ts` |
| Mesuré | `packages/*/src/**/*.ts` **et** `scripts/**/*.ts` — le moteur, les paquets et les outils en ligne de commande. Pas `apps/` | `vitest.config.ts` |
| Exclu | les fichiers `*.test.ts`, et **un seul fichier de production** : `scripts/show-board.ts` — mesuré autrement, en lançant la commande pour de vrai | `vitest.config.ts` |
| Rapport détaillé | `coverage/index.html`, à ouvrir dans un navigateur pour voir chaque ligne colorée | ignoré par git |

**Pourquoi 100 %.** Sur un moteur pur, sans interface ni réseau, c'est atteignable — et ça supprime toute discussion sur « est-ce que c'est assez testé ». L'application de l'Epic 4, elle, ne sera pas mesurée.

**Les `index.ts` ne sont PAS exclus.** Un fichier `index.ts` qui cesserait de se contenter de réexporter son dossier — une ligne de logique glissée dedans — sortirait sinon de la mesure sans que personne ne le voie.

**Une seule exception, et elle est nommée.** `scripts/show-board.ts` lit `process.argv`, imprime et pose le code de sortie. Neuf lignes, **aucune branche** : tout ce qu'il dessine vit dans `scripts/board-views.ts`, qui **est** mesuré, et le formatage du message d'erreur aussi. Ce qui reste n'est pas mesurable — `board-views.test.ts` lance la commande **dans un sous-processus** pour vérifier les deux sorties et les deux codes, et v8 ne mesure pas un sous-processus.

C'est la réponse au défaut de la story 1.3, où une constante utilisée avant sa déclaration était passée à travers parce que `scripts/` était hors mesure. **Les deux codes de sortie sont désormais des comportements testés**, pas seulement documentés ici.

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

Le moteur doit **renvoyer** une chaîne, jamais l'afficher — l'appelant décide quoi en faire. Si tu as besoin de déboguer, ajoute une fonction dans `packages/engine/src/board/text.ts` qui renvoie du texte, et affiche-la depuis `scripts/`.

`npm run typecheck` passerait sans rien dire dans ce cas : **c'est bien `typecheck:engine` qui tient la frontière.**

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

Il y a **quatorze affichages possibles** : `numbers`, `names`, `set`, `neighbors`, `between`, `ray`, `occupied`, `movement`, `sight`, `coverage`, `control`, `reach`, `escapes`, `play`. Sans rien préciser, on obtient `numbers`.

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

Sur une case, il peut y avoir autre chose qu'une unité : **un mur, une grille, un marais**. C'est ce qu'on appelle du **terrain**.

**Le `@` est ce qui tranche.** `d4:pikeman@lower` est une unité, `e4:blocks-all` est du terrain.

##### Les sept mots qui décrivent un terrain

Un terrain ne porte pas de nom. **On écrit ce qu'il fait**, avec un ou plusieurs de ces sept mots :

| Le mot | Ce que ça veut dire | Dans le jeu, ça ressemble à |
|---|---|---|
| `blocks-all` | **plus personne ne passe** sur cette case | le mur de force du Mage |
| `blocks-lower` | **le camp du bas ne passe pas** — celui du haut, si | une forteresse du camp du haut |
| `blocks-upper` | **le camp du haut ne passe pas** — celui du bas, si | une forteresse du camp du bas |
| `blocks-sight` | **les tirs s'arrêtent là** | une forêt |
| `cost-2` | **entrer coûte 2 points** de déplacement au lieu de 1 | un marais |
| `range-up-1` | **celui qui s'y tient voit une case plus loin** | une colline |
| `range-down-1` | **celui qui s'y tient voit une case moins loin** | un marais |

> **Pourquoi `range-up-1` et pas `range+1`.** Le `+` sépare déjà deux mots : `range+1` serait lu comme les deux mots `range` et `1`. Le signe s'écrit donc en toutes lettres.

On les combine avec `+`, dans n'importe quel ordre :

| Ce qu'on écrit | Ce que ça décrit |
|---|---|
| `e4:blocks-all` | une case où personne ne marche — mais **on peut tirer à travers** |
| `e4:blocks-all+blocks-sight` | un **sol muré** : ni les gens, ni les tirs |
| `f4:blocks-upper` | une **forteresse** du camp du bas : il y passe, le camp du haut non, et les tirs traversent |
| `c5:blocks-sight+cost-2` | une **forêt** : on y entre, ça coûte double, et ça arrête les tirs |

**Aucun nom de carte n'est jamais écrit.** On dit `blocks-upper`, pas « forteresse ». C'est une règle d'architecture ([ADR-05](architecture.md)) : le moteur ne connaît aucune carte, seulement des propriétés. Quelle carte porte quelles propriétés est écrit dans [`cartes-communes.md`](cartes-communes.md).

> **Plus aucune carte du set commun ne barre le passage** : la Barricade et la Herse ont été supprimées le 2026-09-11, trop fortes sur 8 × 8. Ces trois mots servent toujours — `blocks-all` pour le **mur de force** du Mage (PRD §9.2), `blocks-lower` / `blocks-upper` pour la **forteresse** à venir.

##### Voir un terrain : il faut poser la bonne question

Chaque mot répond à **une** question, donc se voit avec **un** affichage :

| Le mot | L'affichage qui le met dans la réponse |
|---|---|
| `blocks-all` | `movement lower` **et** `movement upper` |
| `blocks-lower` | `movement lower` seulement |
| `blocks-upper` | `movement upper` seulement |
| `blocks-sight` | `sight` |
| `range-up-1` · `range-down-1` | **`control`** — ils changent ce que l'unité posée dessus contrôle |
| `cost-2` | *aucun pour l'instant* — le coût n'a pas encore d'affichage |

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

Et une grille, qui n'arrête qu'un seul camp :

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

**Ce sont bien trois questions, pas une.** Aucune ne se déduit des deux autres : une case peut être vide et infranchissable *(un mur)*, occupée et transparente aux tirs *(rien de tel aujourd'hui, mais le modèle l'autorise)*, ou franchissable par un camp et pas par l'autre *(une grille)*.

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

##### Un rayon s'arrête au premier obstacle — et cette case-là est couverte

C'est la règle qui surprend le plus. Une portée de 5 ne veut **pas** dire cinq cases couvertes : elle veut dire *jusqu'à cinq pas, et pas un de plus*. S'il y a quelqu'un en chemin, le rayon s'arrête **sur lui**.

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

**Trois cases couvertes, pas cinq.** Le `U` sur d4 dit tout : cette case est **couverte** *(majuscule)* **et une unité s'y trouve**. C'est elle qui a arrêté le rayon — d5 et d6 restent hors d'atteinte, alors même que la portée le permettrait.

On tire **sur** l'obstacle, jamais **à travers**. Ce qui arrête un rayon est exactement ce qui répond `×` à l'affichage `sight`.

---

### Jouer une action sur une partie — `play`

Jusqu'ici tout décrivait un **plateau**. Cet affichage-là décrit une **partie** : qui a le trait, quel tour, et ce qui se passe quand un camp fait quelque chose.

```bash
npm run show-board play <camp> <action> "<position>"
```

Il fabrique une partie **qui commence** sur cette position — tour 1, le camp du bas au trait — puis lui fait jouer **une** action, et raconte tout : l'état d'avant, ce qui s'est passé, l'état d'après.

Deux actions existent pour l'instant, et c'est le moteur qui les nomme :

| L'action | Ce qu'elle fait | Qui peut la jouer |
|---|---|---|
| `endTurn` | passe le trait à l'autre camp | seulement le camp au trait |
| `resign` | abandonne : l'autre camp gagne | n'importe quel camp, à tout moment |

```bash
npm run show-board play upper resign "h5:hero@upper d4:pike@lower/cross:1"
```

Affiche :

```
play — what happens when upper plays resign, on a match about to start

before: turn 1 — lower to play
position: d4:pike@lower/cross:1 h5:hero@upper

upper resigned
over — lower wins by resignation

after: over — lower wins by resignation
position: d4:pike@lower/cross:1 h5:hero@upper
```

**Le camp du haut a abandonné alors que ce n'était pas à lui de jouer, et c'est accepté** : abandonner est une décision, pas un coup *(`Docs/PRD.md` §4.6)*.

**Un refus du moteur n'est pas une erreur.** Demandez au camp du haut de finir le tour quand c'est au bas de jouer :

```bash
npm run show-board play upper endTurn "h5:hero@upper"
```

```
play — what happens when upper plays endTurn, on a match about to start

before: turn 1 — lower to play
position: h5:hero@upper

refused endTurn by upper: it is not upper to play

after: turn 1 — lower to play
position: h5:hero@upper
```

La commande sort en **code 0** : le moteur a répondu, et sa réponse est *non*. L'état d'après est identique à l'état d'avant — c'est la règle, un refus ne change rien. Les seules **erreurs** de cet affichage sont un camp ou une action que la commande ne connaît pas *(voir le tableau plus bas)*.

### Tous les messages d'erreur

Chacun sort en **code 1**, sauf mention contraire.

> **Ce tableau est vérifié par les tests**, dans les deux sens — `scripts/documented-errors.test.ts` :
>
> - **chaque ligne est lancée** et son message comparé mot pour mot ;
> - **le nombre de lignes est écrit dans le test**, donc en supprimer une le rend rouge ;
> - **`scripts/board-views.ts` est relu** et chacun de ses refus doit figurer dans une ligne du tableau — pas dans une phrase à côté.
>
> *(Deux limites, dites franchement : les refus que lèvent le moteur ou `scripts/show-board.ts` ne sont vérifiés que dans le premier sens, et les grilles du reste du document ne sont pas vérifiées du tout — plusieurs sont volontairement abrégées ou montrent deux commandes côte à côte.)*

**Sur la commande elle-même**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board zzz` | unknown view: zzz (expected numbers, names, set, neighbors, between, ray, occupied, movement, sight, control, reach, escapes, play, coverage) |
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
| `npm run show-board sight "e4:blocks-everything"` | unknown terrain word "blocks-everything" in "e4:blocks-everything": expected blocks-all, blocks-lower, blocks-upper, blocks-sight, cost-<n>, range-up-<n>, range-down-<n>, or an id and its camp, as in h5:hero@lower |
| `npm run show-board occupied "h5:hero@red"` | unknown camp "red" in "h5:hero@red": expected lower or upper |
| `npm run show-board movement red "h5:hero@upper"` | not a side: red (expected lower or upper) |
| `npm run show-board sight "c3:cost-2+cost-3"` | "c3:cost-2+cost-3" says the cost twice: a position describes a square, it does not update it |
| `npm run show-board sight "c3:blocks-sight+"` | empty word in "c3:blocks-sight+": one + between two words, none at either end |
| `npm run show-board occupied "d4:-@lower"` | bad unit id "-" in "d4:-@lower": letters, digits, dot, dash and underscore, starting with a letter or a digit |
| `npm run show-board occupied "d4:pike@lower/move-x"` | bad speed "x" in "d4:pike@lower/move-x": expected a whole number, zero or more, as in move-3 |
| `npm run show-board occupied "d4:pike@lower/move-1/move-2"` | "d4:pike@lower/move-1/move-2" says how far it walks twice: a placement says each thing once |
| `npm run show-board occupied "d1:a@lower/ray:4:n/move-2/extra"` | malformed unit "d1:a@lower/ray:4:n/move-2/extra": two / at most, for what it reaches and how far it walks |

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

**Sur une action** — `play` ne connaît que les actions que le moteur nomme :

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board play lower dance "h5:hero@upper"` | unknown action: dance (expected endTurn, resign) |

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

Trois unités de mêlée ferment les cinq cases de fuite **sans qu'aucune n'atteigne h5**. Le héros n'est pas en échec, mais il perd au coup suivant : il suffit d'ajouter une unité qui contrôle sa case. Le PRD §4.4 demande que ce soit annoncé aussi fort qu'un échec.

> **Le mat, c'est ceci plus l'échec.** En échec et aucune case de fuite : mat *(`Docs/PRD.md` §4.3)*. Ce que le moteur ne sait pas encore faire est de le **prononcer** à la fin du tour de l'attaquant — c'est l'Epic 2, story 2.6.

---

## À venir

| Commande | Quand | Quoi |
|---|---|---|
| `npm run dev` | Epic 4 | Le serveur de développement Next.js |
| `npm run build` | Epic 4 | La compilation de l'application |
| `npm run lint` | Epic 4 | eslint |
| `supabase db reset`, `make gen-types` | Epic 5 | La base de données |
