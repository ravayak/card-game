# Review — STORY 1.8 : L'échec, les cases de fuite, l'acculé

*Relu le 2026-09-11.*

> **Note sur le vocabulaire de ce rapport.** `.claude/rules/parler-clair.md` interdit les mots « constat », « vue », « mutation équivalente », « masque », « recherche », « épingler ». Le gabarit de review les emploie. J'ai suivi la règle, qui prime : le titre « Constats » est devenu « Ce que j'ai trouvé », « la vue » est devenue « l'affichage », et les modifications de code faites pour éprouver les tests sont appelées par leur nom.

## Statut : ✅ **DONE** — tout ce que j'ai trouvé a été traité le 2026-09-11

> ⚠️ **Lire aussi `REVIEW-STORY-1.8-seconde-relecture.md`.** Une seconde relecture, le même jour, a montré que **la correction de mon défaut bloquant en avait créé un autre** : elle a rendu morte la ligne que deux de mes propres vérifications éprouvaient. Ce rapport-ci reste exact tel qu'il a été écrit ; ce qu'il affirmait de vrai ce jour-là ne l'était plus quelques heures après.

Le bloquant est corrigé : `escapesOf` soustrait aussi le terrain qui barre le camp du héros, et un test repasse **chaque case de fuite annoncée** à `withUnit` pour exiger que le plateau l'accepte. Les quatre majeurs et les trois mineurs sont traités, détail par détail, dans `HANDOVER-STORY-1.8.md`. Le tableau des messages d'erreur de `Docs/commandes.md` est désormais vérifié par `scripts/documented-errors.test.ts`, dans les deux sens.

**Avant** : 369 tests, dont 4 modifications de code qui passaient inaperçues · **après** : 403 tests, ces 4 modifications rendent la suite rouge · couverture inchangée à 100 % (549/549 · 265/265 · 126/126 · 496/496) · les deux vérifications de types passent.

## Verdict à la relecture : ❌ NON CONFORME

Tout ce que la story demande est livré, et la partie difficile — le héros qu'on retire du plateau avant de calculer ses cases de fuite — est traitée et prouvée : j'ai recalculé l'échec, les cases de fuite et l'acculé d'une autre façon sur 21 397 positions, les deux programmes sont d'accord partout. Mais `escapesOf` rend des cases où le moteur lui-même refuse de poser le héros : un mur ou une herse adverse à côté de lui est annoncé comme une case de fuite, et un héros emmuré est déclaré libre de bouger.

## Les mesures

Toutes obtenues par moi, et toutes conformes à ce que le compte rendu annonce.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | 11 fichiers, **369 tests**, tous passants — 1,73 s |
| `npm run coverage` | **100 %** · instructions 549/549 · branches 265/265 · fonctions 126/126 · lignes 496/496 · aucun fichier en dessous de 100 % |
| `npm run typecheck` | aucune erreur, code de sortie 0 |
| `npm run typecheck:engine` | aucune erreur, code de sortie 0 |
| `npm run show-board` — les 12 affichages | les 12 sortent en code 0 et dessinent une grille |
| Les 14 messages d'erreur du tableau de `Docs/commandes.md` | les 14 sont exacts, caractère par caractère, et sortent en code 1 |
| Les 4 blocs de sortie de `Docs/commandes.md` qui montrent une grille entière | exacts, caractère par caractère |
| Les 8 blocs annoncés « abrégés » | chaque ligne montrée est présente dans la vraie sortie, dans le même ordre |

Décompte par fichier, lu dans le rapport JSON de vitest : board-views 58 · board 56 · **check 29** · control 23 · coverage 47 · dependencies 2 · geometry 43 · notation 59 · square-set 25 · square 14 · text 13 = **369**. Le compte rendu donne exactement ces onze chiffres.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 369 tests passants |
| `npm run coverage` reste à 100 % | ✅ | 549/265/126/496, `check.ts` inclus |
| Les deux `typecheck` sont verts | ✅ | code de sortie 0 pour les deux |
| Calculer les cases de fuite **sans** retirer le héros fait tomber la suite | ✅ | j'ai remplacé `board.withoutUnit(hero.square)` par `board` dans une copie du dépôt : 1 test tombe |
| Oublier que les unités **amies** ferment les cases fait tomber la suite | ✅ | j'ai remplacé `board.occupied()` par `board.unitsOf(opposing(hero.side))` : 2 tests tombent |
| Traiter une case occupée par un **ennemi** comme une case de fuite fait tomber la suite | ✅ | j'ai remplacé `board.occupied()` par `board.unitsOf(hero.side)` : 1 test tombe |
| `npm run show-board escapes <case> "<position>"` dessine la position du §4.4 | ✅ | sortie en code 0, première ligne `… (he is CORNERED — nowhere to go, and not in check)` |
| `Docs/commandes.md` documente le nouvel affichage | ✅ | 55 lignes ajoutées, toutes vérifiées contre la vraie sortie |

Les 13 lignes du tableau « Les tests » de la story sont écrites, **sauf une** : le refus d'un héros dont la case n'est pas sur le plateau (voir n° 4 ci-dessous).

## Ce que j'ai trouvé

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/engine/src/board/check.ts:63` | `escapesOf` ne regarde que les unités et le contrôle adverse, jamais le terrain qui barre la route. Un héros du camp haut en a1, avec un mur en a2, b1 et b2, reçoit `a2 b1 b2` comme cases de fuite et `isCornered` répond `false` — alors que `board.moveUnit` refuse les trois avec *« square a2 carries terrain that bars upper: no unit stands where it cannot go »*. Le moteur se contredit sur la condition de victoire | Un héros emmuré est annoncé libre ; l'interface proposera un déplacement que le moteur refusera ; un mat par encerclement avec des murs ne sera pas vu. `Docs/PRD.md` §5.1, **réécrit par cette story même**, dit qu'un héros ne traverse jamais « ce qui est physiquement infranchissable — un mur, une herse adverse » |
| 2 | 🟠 majeur | `implementation-artifacts/HANDOVER-STORY-1.8.md:70` et `check.test.ts:79-101` | Le compte rendu écrit : *« Je n'ai pas laissé ça à l'état d'affirmation : un test éprouve la propriété sur cinq positions, dont une où un corps bloque le rayon avant le héros et une où un tireur vise depuis l'autre côté. »* J'ai calculé ce que chacune des cinq affirme : **quatre comparent `false` avec `false`**, seule la première compare `true` avec `true`. Les deux positions citées nommément sont de celles qui comparent `false` avec `false` | La promesse est plus forte que la preuve. Le test passerait encore si `controlOfSide` ne rendait jamais rien. *(La propriété elle-même est vraie : je l'ai cherchée en défaut sur 1 181 689 positions — 979 776 combinaisons exhaustives case du héros × case du tireur × forme × portée 0–8 × orientation, plus 200 000 positions encombrées tirées au hasard — sans trouver un seul contre-exemple. C'est le test qui est mince, pas le code)* |
| 3 | 🟠 majeur | `scripts/board-views.ts:145` et `:127`, tests `board-views.test.ts:462` et `:409` | La seconde moitié de deux messages d'erreur n'est prouvée par rien. J'ai remplacé `escapes are the squares a hero can flee to, so there has to be one` par `xxxxxxxx` : **les 369 tests restent verts**. Même résultat pour `control is what a unit holds, so there has to be one`. Les deux tests n'exigent que `/no unit on a8/` et `/no unit on a1/`, c'est-à-dire la moitié qui ne dit rien d'utile | C'est le motif que la review 1.6 avait déjà trouvé ici. Le message qui explique au joueur ce qu'on attend de lui peut être vidé sans que rien ne rougisse. Le `control` vient de la story 1.7 et n'a jamais été attrapé ; la 1.8 a recopié le motif |
| 4 | 🟠 majeur | `packages/engine/src/board/check.test.ts:229-243` | La story liste deux refus : « un héros dont la case n'est pas sur le plateau » **et** « une unité qui n'est pas sur le plateau qu'on interroge ». Les deux tests écrits couvrent le second, deux fois. Le premier n'est pas testé. Le comportement existe bien — `isInCheck`, `escapesOf` et `isCornered` s'arrêtent sur `RangeError: not a square: 99 (expected 0 to 63)` — mais il vient de `Board.unitAt`, pas de `check.ts`, et aucun test ne dit qu'il doit rester. Le compte rendu ne signale pas ce manque ; il déclare à la place un refus **en plus** de ce que la story demandait | Une ligne de la story non tenue et non déclarée. Le jour où `assertStanding` lira `hero.square` autrement, plus rien ne protège ce refus |
| 5 | 🟠 majeur | `implementation-artifacts/HANDOVER-STORY-1.8.md` lignes 45, 55, 72, 73 | Le compte rendu emploie quatre mots que `.claude/rules/parler-clair.md` interdit, avec leur remplacement : « mutation » et « mutation équivalente » (ligne 45, ligne 72, et toute une colonne de tableau), « la vue » (ligne 55), « la recherche de mat » (ligne 73). La règle dit explicitement qu'elle s'applique aux comptes rendus et qu'elle prime sur les autres | C'est la section que l'utilisateur lit pour décider si la story est finie, et c'est la section la plus chargée en mots qu'il a demandé d'arrêter d'employer. `Docs/commandes.md`, lui, est propre : aucun mot interdit dans les 55 lignes ajoutées |
| 6 | 🟡 mineur | `implementation-artifacts/STORY-1.8-echec-et-cases-de-fuite.md:101` | « la recherche de mat déplacera des unités des milliers de fois » — mot interdit, à écrire « essayer un par un tous les coups possibles ». La story explique bien l'idée à la ligne 21, mais sans nommer le mot, et quatre-vingts lignes plus haut | Le lecteur doit remonter pour comprendre |
| 7 | 🟡 mineur | `Docs/commandes.md:780` | Le titre « Tous les messages d'erreur » promet la liste complète. Deux messages que le programme produit vraiment n'y sont pas : `no unit on a8: escapes are the squares a hero can flee to, so there has to be one` et son équivalent pour `control`. Je les ai obtenus en code 1 | Le titre promet plus que le contenu. Celui de `control` manque depuis la story 1.7 |
| 8 | 🟡 mineur | `implementation-artifacts/STORY-1.8-echec-et-cases-de-fuite.md:31` et `:66` | La story écrit « tenue par une unité adverse » là où `Docs/PRD.md` §4.2 écrit « contrôlée par une unité ennemie », et sa copie du schéma du §4.2 remplace « h6 est couverte » par « h6 est tenue ». Trois mots pour une seule idée dans trois documents qu'il faut lire ensemble — d'autant que « couverte » et « contrôlée » désignent **deux choses différentes** dans le code (`coverage.ts` rend ce qu'une forme atteint, `control.ts` ce qu'une unité interdit au héros adverse) | `.claude/rules/language.md` demande un concept, un mot. Ici c'est la prose qui dérive, pas le code : les identifiants sont justes |

### Détail du n° 1 — comment le reproduire

```
npm run show-board escapes a1 "a1:hero@upper a2:blocks-all b1:blocks-all b2:blocks-all"
```

`escapesOf` rend `a2 b1 b2`, `isCornered` rend `false`. Même résultat avec `blocks-upper` (la herse du camp du bas) aux trois mêmes cases. Avec `blocks-lower` — sa propre herse — les trois cases sont de vraies cases de fuite, et là la réponse est juste.

Le plateau porte déjà la bonne réponse : `board.blocksMovement(side)`, documenté dans `board.ts:167` comme *« what bars the way to this side »*. Et ce jeu de cases **part de `occupied()`** puis y ajoute le terrain qui barre (`board.ts:310`), donc remplacer `board.occupied()` par `board.blocksMovement(hero.side)` ne retire rien et n'a pas d'autre effet : la case du héros lui-même n'est pas une de ses voisines.

Ce qu'il faut trancher avant de corriger, et ce n'est pas une décision de code : `Docs/PRD.md` §4.2 liste trois causes de fermeture et le terrain n'y est pas. La story a recopié cette liste fidèlement. Mais le §5.1, réécrit dans cette même story, dit qu'un héros ne traverse jamais un mur ni une herse adverse, et que le Mage est le seul à traverser ses propres murs. **Le §4.2 et le §5.1 ne disent pas la même chose.** Il faut corriger le §4.2, puis le code, puis la story.

## Ce qui est bien fait

- **Le piège central est traité et il est prouvé.** `escapesOf` construit le plateau sans le héros une seule fois pour les huit voisines (`check.ts:61-63`), et trois tests le montrent sur la même position : h6 n'est tenue par personne tant que le héros est là, elle l'est dès qu'on le retire (`check.test.ts:171-195`). Les tests tombent si on enlève le retrait.
- **Mon deuxième programme est d'accord partout.** J'ai recalculé l'échec, les cases de fuite, l'acculé et le contrôle d'un camp autrement — voisinage par arithmétique colonne/rangée au lieu de `neighbors()`, occupation case par case au lieu du jeu de cases préparé, réunion de `controlOf` unité par unité au lieu de `controlOfSide` — sur 21 397 couples héros/plateau, dont des milliers de plateaux encombrés tirés au hasard avec terrain. Aucun désaccord.
- **Le seul point dont le compte rendu disait douter tient.** Il affirme que lire l'échec sur le plateau tel quel ou sans le héros donne toujours la même réponse. J'ai cherché un contre-exemple sur 1 181 689 positions, sans en trouver, et la raison est dans le code : `coverage.ts:126` couvre la case qui bloque avant d'arrêter le rayon, donc le héros est toujours au bout du rayon, jamais au milieu.
- **Les tests utilisent la notation de la story 1.5**, jamais une construction pièce par pièce, et les listes de cases attendues sont écrites en clair (`['g4', 'g5', 'g6', 'h4', 'h6']`). C'est lisible sans exécuter quoi que ce soit.
- **Les chiffres du compte rendu sont tous justes**, les onze décomptes par fichier compris, et les quinze modifications de code qu'il dit avoir essayées donnent bien le verdict qu'il annonce. J'en ai essayé vingt : dix-six tombent, quatre passent, dont deux que le compte rendu n'avait pas trouvées (n° 3) et une qui ne peut pas être distinguée (lire l'occupation sur le plateau sans le héros plutôt que sur le plateau complet — sans effet, puisque la case du héros n'est pas une de ses voisines).
- **Aucune vérification n'a été retirée de `scripts/board-views.test.ts`.** J'ai comparé avec `git show HEAD:scripts/board-views.test.ts` : les 46 lignes sont des ajouts purs, aucun `it()` ni `expect()` existant n'a bougé. L'affichage est déclaré dans la liste des exemples, donc il passe par la boucle qui exige de chaque affichage qu'il dessine et que son exemple marche.
- **Pas un nombre écrit en dur dans `check.ts`** (ADR-04), pas une dépendance, pas un identifiant français, les quatre noms sont au glossaire, le fichier est dans `board/` avec son test à côté, et le garde-fou de `dependencies.test.ts` parcourt le dossier, donc il couvre `check.ts` sans avoir été touché.

## Ce que je recommande

1. **Trancher la règle du terrain**, puis corriger dans cet ordre : `Docs/PRD.md` §4.2 (ajouter le terrain infranchissable à la liste des cases fermées, ou dire explicitement qu'il n'y est pas et pourquoi), `check.ts:63`, la story. Ajouter trois tests : un mur voisin, une herse adverse voisine, sa propre herse voisine *(celle-là doit rester une case de fuite)*, et un héros emmuré de murs que `isCornered` doit déclarer acculé.
2. **Renforcer le test de propriété** (`check.test.ts:79-101`) avec des positions où le héros est réellement menacé, ou corriger la phrase du compte rendu pour qu'elle ne promette pas plus que ce qu'elle prouve.
3. **Exiger la seconde moitié des deux messages d'erreur** dans `board-views.test.ts:409` et `:462`, et les ajouter au tableau de `Docs/commandes.md`.
4. **Écrire le test du refus manquant** : un héros dont `square` n'est pas une case du plateau.
5. **Relire le compte rendu et la story contre `.claude/rules/parler-clair.md`**, et remplacer les cinq mots interdits.
6. **Choisir un seul mot français** pour ce que le code appelle `control`, et s'y tenir dans le PRD comme dans les stories.
