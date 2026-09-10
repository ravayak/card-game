# Les commandes du projet

> **Référence de toutes les commandes `npm` du dépôt.** Chaque option listée ici a été essayée : si elle est écrite, elle marche.
> **Règle : toute nouvelle commande ajoutée au `package.json` est documentée ici dans le même commit.** Sans ça, on ne s'y retrouvera plus.
> Les consignes destinées aux agents (quand lancer quoi) vivent dans [`.claude/rules/build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md).

---

## Vue d'ensemble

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
| `npm run show-board movement <camp> "<position>"` | Ce qui **barre la route** à ce camp — `lower` (rangées 1-2) ou `upper` (rangées 7-8) |
| `npm run show-board sight "<position>"` | Ce qui **arrête un rayon** |

Aucune commande n'accepte d'autre paramètre que ceux listés ci-dessus. **Chaque vue de `show-board` déclare combien d'arguments elle attend** ; en donner trop ou trop peu, nommer une vue inconnue ou une case invalide donne un message et un **code de sortie 1**.

**Passer des options :** `npm run <commande> -- <options>`. Le `--` sépare ce qui est pour npm de ce qui est pour la commande. Il est facultatif quand l'option ne commence pas par un tiret (`npm run show-board names` marche), mais **obligatoire dès qu'il y a un tiret** (`npm test -- -t "coins"`).

---

## `npm test`

Lance **vitest** une fois sur tous les paquets et rend la main. C'est la commande à passer avant chaque commit.

```bash
npm test
```

Elle trouve les fichiers `packages/*/src/**/*.test.ts` — la liste est dans `vitest.config.ts`.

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

**Le tableau vide est normal** : il ne liste que les fichiers qui pèchent. Dès qu'un morceau de code n'est pas exécuté, la ligne apparaît avec le numéro de ligne fautif, et **la commande sort en erreur** :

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

**Les `index.ts` ne sont PAS exclus.** Un barillet qui cesserait d'être un simple barillet — une ligne de logique glissée dedans — sortirait sinon de la mesure sans que personne ne le voie.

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

Affiche le plateau dans le terminal. Sert à **vérifier de ses yeux** ce que dit le moteur, sans navigateur ni interface.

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

`set <cases>` — marque d'un `×` les cases que tu donnes, séparées par des virgules. C'est ce qui permet de **voir un ensemble de cases** : une zone de contrôle, les fuites d'un héros, une ligne de tir.

```
$ npm run show-board set h4,h5,h6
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

`neighbors <case>` — les cases qui touchent celle donnée. Elle est marquée `⊙`, ses voisines `×`. C'est la vue qui montre **pourquoi le bord tue** :

```
$ npm run show-board neighbors d4          $ npm run show-board neighbors a1
     a  b  c  d  e  f  g  h                     a  b  c  d  e  f  g  h
 5   .  .  ×  ×  ×  .  .  .                 3   .  .  .  .  .  .  .  .
 4   .  .  ×  ⊙  ×  .  .  .                 2   ×  ×  .  .  .  .  .  .
 3   .  .  ×  ×  ×  .  .  .                 1   ⊙  ×  .  .  .  .  .  .

        8 voisines                                 3 voisines
```

`between <a> <b>` — les cases strictement entre deux cases alignées, celles où l'on peut s'interposer. Les deux extrémités sont marquées `⊙`.

```
$ npm run show-board between h1 h5
 5   .  .  .  .  .  .  .  ⊙
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ×
 1   .  .  .  .  .  .  .  ⊙
```

`ray <a> <b>` — la ligne entière qui passe par les deux cases, jusqu'aux bords.

### Les trois masques d'une position

`occupied`, `movement <camp>` et `sight` dessinent les **trois questions** que le plateau sait résoudre. Chacune prend **une position en argument**, écrite dans la notation de la story 1.5 : un **placement** par case, séparés par des espaces, le tout entre guillemets.

```
h5:hero@upper                     une unité : case, identifiant, camp
e4:blocks-all+blocks-sight        du terrain : case, ce qu'il fait
```

Le `@` tranche : **avec, c'est une unité ; sans, c'est du terrain.**

| Mot | Ce qu'il pose |
|---|---|
| `blocks-all` | plus personne ne passe |
| `blocks-lower` · `blocks-upper` | **ce camp-là** ne passe pas — l'autre, si |
| `blocks-sight` | les rayons s'arrêtent |
| `cost-2` | la case coûte 2 points de déplacement |

On les combine avec `+`. Le terrain se décrit par **ce qu'il fait**, jamais par un nom de carte : `blocks-all` et non « barricade » — c'est l'ADR-05.

**Un placement dit chaque chose une fois.** `c3:cost-2+cost-3` est refusé, comme `c3:blocks-sight+blocks-sight` et comme la même case écrite deux fois. Une position **décrit** un état ; elle ne l'enchaîne pas.

**N'importe quelle espace sépare deux placements**, retours à la ligne et tabulations compris — une position longue peut donc s'écrire sur plusieurs lignes dans un test.

```bash
$ npm run show-board sight "e4:blocks-all+blocks-sight c5:blocks-sight+cost-2"
position: e4:blocks-all+blocks-sight c5:blocks-sight+cost-2

     a  b  c  d  e  f  g  h
 5   .  .  ×  .  .  .  .  .
 4   .  .  .  .  ×  .  .  .
```

**La ligne du haut est la position telle que le moteur l'a comprise**, réécrite dans sa forme canonique — le terrain d'abord, les unités ensuite, chacun dans l'ordre des cases. C'est ce qui permet de voir tout de suite si ce qu'on a tapé dit ce qu'on croyait.

Sur une position portant un objet de chaque sorte :

```
d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2

$ … occupied "<position>"              $ … sight "<position>"
 6   .  .  .  .  ×  .  .  .             6   .  .  .  .  ×  .  .  .
 5   .  .  .  .  .  .  .  .             5   .  .  ×  .  .  .  .  .   ← blocks-sight
 4   .  .  .  ×  .  .  .  .             4   .  .  .  ×  ×  .  .  .
       les deux unités                      mais PAS f4 : on tire à travers

$ … movement lower "<position>"        $ … movement upper "<position>"
 6   .  .  .  .  ×  .  .  .             6   .  .  .  .  ×  .  .  .
 5   .  .  .  .  .  .  .  .             5   .  .  .  .  .  .  .  .
 4   .  .  .  ×  ×  .  .  .             4   .  .  .  ×  ×  ×  .  .
                                                            ↑ blocks-upper
```

*(La légende et les messages sont en **anglais** : `show-board` est un outil de développement, et sa sortie suit la langue du code — voir la [règle de langue](../.claude/rules/language.md).)*

**Ce sont bien trois grilles différentes, et deux grilles différentes selon le camp.** C'est ce que cette vue sert à vérifier de ses yeux : `blocks-sight` n'est que dans `sight`, `blocks-upper` n'est que dans `movement upper`, et aucun des deux n'est dans `occupied` — ce ne sont pas des unités, c'est du terrain.

> Si les deux cases **ne sont pas alignées**, `between` et `ray` dessinent une grille vide et sortent en **code 0**. Ce n'est pas une erreur : « aucune ligne ne les relie » est une réponse.

Toute erreur affiche son message et sort en **code 1** :

```
$ npm run show-board zzz
unknown view: zzz (expected numbers, names, set, neighbors, between, ray, occupied, movement, sight)

$ npm run show-board set z9
not a square name: "z9" (expected a1 to h8, lowercase)

$ npm run show-board set
the "set" view takes 1 argument, got 0 — for example: npm run show-board set h4,h5,h6

$ npm run show-board set ,,
the "set" view needs squares, for example: npm run show-board set h4,h5,h6

$ npm run show-board names extra
the "names" view takes 0 arguments, got 1 — for example: npm run show-board names

$ npm run show-board neighbors
the "neighbors" view takes 1 argument, got 0 — for example: npm run show-board neighbors d4

$ npm run show-board between h1
the "between" view takes 2 arguments, got 1 — for example: npm run show-board between h1 h5

$ npm run show-board movement lower
the "movement" view takes 2 arguments, got 1 — for example: npm run show-board movement upper "d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2"

$ npm run show-board movement red "h5:hero@upper"
not a side: red (expected lower or upper)

$ npm run show-board occupied "z9:hero@upper"
not a square name: "z9" (expected a1 to h8, lowercase)

$ npm run show-board sight "e4:blocks-everything"
unknown terrain word "blocks-everything" in "e4:blocks-everything": expected blocks-all, blocks-lower, blocks-upper, blocks-sight, cost-<n>, or an id and its camp, as in h5:hero@lower

$ npm run show-board sight "c3:cost-2+cost-3"
"c3:cost-2+cost-3" says the cost twice: a position describes a square, it does not update it

$ npm run show-board sight "c3:blocks-sight+"
empty word in "c3:blocks-sight+": one + between two words, none at either end

$ npm run show-board occupied "d4:-@lower"
bad unit id "-" in "d4:-@lower": letters, digits, dot, dash and underscore, starting with a letter or a digit

$ npm run show-board occupied "h5:hero@red"
unknown camp "red" in "h5:hero@red": expected lower or upper
```

> **Cette commande grandira.** Les cases contrôlées et l'échec s'ajouteront aux stories 1.7 et 1.8, sur la même notation. Les vues s'ajoutent ici au fur et à mesure.

---

## À venir

| Commande | Quand | Quoi |
|---|---|---|
| `npm run dev` | Epic 4 | Le serveur de développement Next.js |
| `npm run build` | Epic 4 | La compilation de l'application |
| `npm run lint` | Epic 4 | eslint |
| `supabase db reset`, `make gen-types` | Epic 5 | La base de données |
