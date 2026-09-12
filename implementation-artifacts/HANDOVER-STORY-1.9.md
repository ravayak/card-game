# Compte rendu de développement — STORY 1.9 : une batterie de mats

*Rédigé le 2026-09-12, réécrit le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-12 : les 13 défauts traités, plus un trouvé au second passage, accord de l'utilisateur donné

## En une phrase

Dix positions de référence — **huit mats**, un échec sans mat, un acculé sans échec — chacune accompagnée de la même position avec **une seule chose de changée** qui en change la réponse, plus le prix mesuré d'un mat selon l'endroit du plateau.

> **Ce ne sont pas dix mats.** La première version de ce compte rendu l'écrivait, et c'était faux : l'entrée 4 est un échec **sans** mat *(deux unités ne suffisent pas au centre)* et l'entrée 10 est un acculé **sans** échec *(PRD §4.4)*. Ces deux-là sont dans la batterie parce qu'elles prouvent l'inverse des huit autres.

## ⚠️ Une décision de règle de jeu a été prise avant cette story, et elle se relit pour elle-même

`Docs/PRD.md` **§4.3 a été réécrit**, sur instruction explicite de l'utilisateur, et ce n'est **pas** un effet de bord de cette story. Ce qui a changé :

- **La définition du mat.** Avant : *« échec pour lequel le défenseur n'a aucune résolution durant le tour qu'il s'apprête à jouer »*. Maintenant : **« le héros est en échec et n'a aucune case où aller »**.
- **Un encadré ACTÉ ajouté**, daté du 2026-09-12 : au tour de l'attaquant, **le défenseur est passif** — il ne bloque pas, ne tue pas, ne joue aucune carte, parce que ce n'est pas son tour. Le mat se lit sur la position, comme aux échecs. Seule une **carte réactive jouée plus tôt** peut lui rendre une option, et c'est la seule différence que ce jeu aura avec les échecs.
- **Trois passages supprimés**, parce qu'ils décrivaient l'ancien modèle : *« Avoir la carte ne suffit pas… »*, ce que l'attaquant peut calculer de la main adverse, et *« Ce cadrage est plus lisible que la règle d'échecs »*. Le paragraphe « les deux moments » est réécrit et porte la mention de ce qu'il remplace.
- **`Docs/PRD.md` §11 corrigé** *(après relecture)* : il disait encore *« le moteur essaie tout ce que le défenseur pourrait faire, traits passifs de classe et cartes en main compris (§4.3) »* — l'ancien modèle, **en citant le §4.3 comme autorité** alors que celui-ci dit le contraire depuis le même jour.

**Pourquoi ça compte pour cette story :** c'est cette règle qui fait que la story teste **le mat**, et pas une approximation. La première version de la story disait le contraire — que le moteur ne pouvait pas prononcer le mat — et proposait d'appeler ces positions `sealed`. C'était faux.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/mate-positions.test.ts` | **Nouveau, 30 tests.** Les dix entrées, cinq garde-fous sur la table elle-même, et le prix d'un mat |
| `Docs/PRD.md` §4.3 | **La règle du mat** — voir l'encadré ci-dessus |
| `Docs/PRD.md` §4.5 | Le prix mesuré, ajouté sous *« C'est le bord qui tue »* |
| `Docs/PRD.md` §11 | La phrase qui contredisait le §4.3, corrigée |
| `Docs/PRD.md` §4.4 et §9.2 · `planning-artifacts/EPIC-01` · `implementation-artifacts/STORY-1.3` | *« archer en h1 »* → **h2** : la position de mat de référence y était fausse, et cette story l'a prouvé |
| `packages/engine/src/board/geometry.test.ts` | Le même défaut, dans le commentaire d'un test : il disait *« the archer on h1 shoots at the hero on h5 »* en citant le §4.5 |
| `implementation-artifacts/STORY-1.9-batterie-de-positions.md` | La story |

**Aucun code de production n'a été touché**, comme la story l'annonçait.

## Les mesures que j'annonce

**Prises en dernier, et comptées par vitest** — pas par `grep`.

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 13 fichiers, **435 tests**, tous passants, en **2,0 s** |
| `npm run coverage` | **100 %** — instructions 549/549 · branches 265/265 · fonctions 126/126 · lignes 496/496 |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| Décompte par fichier | board 57 · board-views 58 · check 35 · control 23 · coverage 47 · dependencies 2 · documented-errors 28 · **geometry 44** · **mate-positions 30** · notation 59 · square 14 · square-set 25 · text 13 = **435** |

La couverture ne bouge pas d'une instruction : la story n'ajoute que des tests, et un fichier de test n'est pas mesuré.

## Le critère qui décide si cette batterie vaut quelque chose

La story le disait : *« casser une ligne différente du moteur doit faire tomber des entrées différentes. »*

Huit lignes cassées, une à la fois, et les entrées qui tombent :

| La ligne cassée | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | prix coin | prix bord | prix centre | pas 1 unité | pas 2 au centre | garde-fous |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **A** `isInCheck` rend toujours faux | X | X | X | X | X | X | X | X | X | · | X | X | X | · | · | · |
| **B** `escapesOf` ignore le contrôle adverse | X | X | X | X | X | X | X | X | X | X | X | X | X | · | · | · |
| **C** `escapesOf` ne retire pas le héros | X | · | · | · | X | X | X | X | · | · | · | X | X | · | · | · |
| **D** `escapesOf` ignore unités et terrain | · | X | X | X | · | · | · | X | X | · | · | · | · | · | · | X |
| **E** le rayon s'arrête **avant** l'obstacle | X | X | X | X | X | X | X | X | X | · | X | X | X | · | · | · |
| **F** la portée compte un pas de trop | X | X | X | X | X | X | X | · | X | X | · | · | · | · | · | · |
| **G** `isCornered` rend toujours faux | · | · | · | · | · | · | · | · | · | X | · | · | · | · | · | · |
| **H** `escapesOf` ne rend **jamais** de case | X | X | X | X | X | X | X | X | X | X | · | · | · | **X** | **X** | · |

> **Les chiffres de ce tableau comptent les tests de ce fichier seulement.** Le relecteur a compté sur **toute la suite**, et trouve 7, 9 et 6 rouges pour les trois façons de casser `isCornered` là où je trouve 1, 8 et 4 : `check.test.ts` de la story 1.8 en attrape aussi. Les deux comptes sont justes, ce sont deux périmètres.

**Six listes différentes sur huit.** Les plus parlantes :

- **C** et **D** tombent sur des entrées presque disjointes — C touche la portée, l'orientation et le rayon, D touche les corps et le terrain. C'est la preuve que les entrées n'éprouvent pas la même chose.
- **G** ne fait tomber que l'entrée 10, celle qui porte le mot « acculé ». Avant la relecture, `isCornered` n'était appelé par **aucun** des tests de ce fichier et casser cette fonction ne faisait rien rougir. Deux `expect` par entrée le corrigent.
- **H** est la seule qui fasse tomber les deux balayages, et c'est logique : ils affirment qu'**aucun** mat n'existe. Une ligne cassée qui rend le mat plus **difficile** les laisse verts par construction ; seule une ligne qui le rend plus **facile** les fait rougir. C'est inhérent à une affirmation négative, et il faut le savoir en les lisant.

**A et E donnent exactement la même liste.** Cette batterie ne sépare pas « l'échec ne se calcule plus » de « le rayon est trop court d'un cran ». `coverage.test.ts` s'en charge, pas ce fichier.

## Ce que j'ai vérifié moi-même, et comment

**Les vingt-deux positions redessinées une par une**, avec `npm run show-board escapes <case> "<position>"`, et comparées à ce que la table annonce. Elles concordent toutes.

| | État annoncé | Fuites dessinées |
|---|---|---|
| 1 §4.5 · sa seconde position | in CHECK / in CHECK | aucune / **h6** |
| 2 §5.2 · sa seconde position | in CHECK / in CHECK | aucune / **h6** |
| 3 coin · sa seconde position | in CHECK / ni l'un ni l'autre | aucune / **a2 b1** |
| 4 centre | in CHECK | **c5 e3** |
| 5 portée · sa seconde position | in CHECK / in CHECK | aucune / **h6** |
| 6 orientation · sa seconde position | in CHECK / ni l'un ni l'autre | aucune / **h4 h6** |
| 7 rayon · sa seconde position | in CHECK / ni l'un ni l'autre | aucune / **h4 h6** |
| 8 occupée · sa seconde position | in CHECK / in CHECK | aucune / **g6** |
| 9 terrain · sa seconde position | in CHECK / in CHECK | aucune / **h6** |
| 10 acculé · sa seconde position | **CORNERED** / ni l'un ni l'autre | aucune / **h4** |
| les trois filets du prix | in CHECK ×3 | aucune ×3 |

> **Un piège de lecture que j'ai failli prendre pour un défaut.** En relisant la position n° 9 *(sa propre forteresse en h6)*, j'ai cru que la case de fuite h6 avait disparu du dessin. Elle est là : une case de fuite **qui porte du terrain** se dessine **`T`**, pas `×`. La légende le dit — *« T yes — the hero on h5 may flee here, and terrain is here »*.

## Le prix d'un mat, mesuré

Palette fixée : la mêlée *(étoile, portée 1)* et l'archer *(rayon droit, portée 4, huit orientations)*. Le chiffre n'est vrai que de ces deux formes.

| Le héros est | Unités collées **autorisées** | **Aucune unité adjacente** |
|---|---|---|
| au **coin**, a1 | **1** *(b1, mêlée)* | **2** *(c1 mêlée + a3 archer sud)* |
| au **bord**, h5 | **1** *(g5, mêlée)* | **2** *(g2 + h2, deux archers nord)* |
| au **bord**, a5 | **1** *(b5, mêlée)* | **2** *(a2 + b2, deux archers nord)* |
| au **centre**, d4 | **2** *(c1 archer + e4 mêlée)* | **3** *(c1 + d1 + e1, trois archers nord)* |

1. **Le mat à une seule unité ne compte pas.** Il existe au bord comme au coin, mais l'unité est **collée** au héros, donc il la tue et prend sa place *(`Docs/PRD.md` §4.3)*. Le seul filet qui vaille est celui qu'il ne peut pas casser.
2. **Le coin ne coûte pas moins cher que le bord** — deux unités dans les deux cas, alors que le coin n'a que trois voisines contre cinq. Ce qui coûte, c'est le **centre**. *« C'est le bord qui tue »* est vrai, mais l'expression exacte serait *« c'est le centre qui protège »*.

Le tableau est reporté dans `Docs/PRD.md` §4.5.

**La minimalité est maintenant prouvée dans la suite**, aux deux endroits qui comptent :

- **une seule unité ne mate jamais** au coin ni au bord, si elle n'est pas adjacente : 9 formes × 55 cases × 2 endroits ;
- **deux unités ne matent jamais au centre** : **120 285 plateaux, environ 300 ms**.

La première version de ce compte rendu laissait le second balayage dehors en disant qu'il *« coûte des dizaines de milliers de constructions de plateau »*. Le relecteur l'a chronométré : une demi-seconde. **La raison ne tenait pas, et le chiffre de 3 écrit dans le PRD n'avait rien qui le retienne.** `npm test` passe de 1,9 s à 2,0 s.

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **La table a huit champs, la story en annonçait cinq** | `mate` s'appelle `position`, `almost` devient `nearMiss` et regroupe la position **et** ce qu'elle rouvre, et trois s'ajoutent : `inCheck`, `escapesLeft`, `stillInCheck`. Ce sont eux qui écrivent la réponse attendue en clair, et les cinq d'origine ne suffisaient pas pour les deux entrées qui ne sont **pas** des mats. **La story est corrigée**, l'écart y est déclaré |
| **« une pièce déplacée d'une case » est faux pour quatre couples sur neuf** | Cinq déplacent bien une pièce d'une case ; un **retire** une garde, un change la **portée**, un l'**orientation**, un le **propriétaire du terrain**. Ce qui compte est qu'il n'y ait **qu'une** différence, et c'est ce que la story et le fichier disent maintenant |
| **`Docs/PRD.md` §4.5 a été complété** | La story disait « s'il contredit ce qui y est écrit ». Il ne contredit pas, il précise |
| **Deux archers ne peuvent pas s'appeler tous les deux `archer`** | Le plateau refuse deux unités de même identifiant *(story 1.4)*. Les filets du prix utilisent `bow1`, `bow2`, `bow3` |

## Les 13 défauts de la relecture, et ce que j'en ai fait

| # | Ce qui a été trouvé | Ce que j'ai fait |
|---|---|---|
| 1 🟠 | `Docs/PRD.md` §11 contredisait le §4.3 réécrit, **en le citant** | **Corrigé**, avec la mention de ce qui a été retiré et pourquoi. Ce n'était pas un arbitrage à redemander : l'utilisateur avait tranché la veille, c'est un paragraphe que j'avais oublié |
| 2 🟠 | La réécriture du §4.3 n'était pas déclarée dans les fichiers livrés | **Corrigé** : elle a sa propre section en tête de ce document, avec les trois passages supprimés nommés un par un |
| 3 🟠 | *« la réserve sur le Voleur est écrite dans le nom du test »* — le mot n'y était pas | **Corrigé.** L'entrée 2 s'appelle désormais *« …which mates every hero EXCEPT the thief »*, et un commentaire dit que **ce test doit tomber** le jour où le trait arrivera |
| 4 🟠 | Le garde-fou comparait les **phrases**, pas les positions — et les entrées 1 et 5 portaient la même position au caractère près | **Corrigé** : le garde-fou compare le **couple** (mat, presque-mat). Les trois entrées qui partagent le mat du §4.5 sont désormais un choix écrit dans le code, pas un accident. Vérifié : rendre deux couples identiques rend la suite rouge |
| 5 🟡 | `isCornered` n'était appelé par aucun test de ce fichier | **Corrigé** : chaque entrée vérifie `isCornered`, dans les deux positions. Les trois façons de casser la fonction rougissent maintenant (1, 8 et 4 tests) |
| 6 🟡 | *« une pièce déplacée d'une case »* faux pour quatre couples sur neuf | **Corrigé** dans le titre du `describe`, dans la story et ici |
| 7 🟡 | *« Dix mats »* — il y en a huit | **Corrigé**, avec la note en tête |
| 8 🟡 | La raison d'exclure le balayage ne survivait pas à la mesure | **Corrigé** : le balayage à deux unités au centre est dans la suite. 300 ms |
| 9 🟡 | `then` et `reopens` étaient deux champs facultatifs indépendants | **Corrigé** : ils voyagent ensemble dans `nearMiss`, et un garde-fou exige que chaque presque-mat rouvre au moins une case. Vérifié : le mettre à vide rend la suite rouge |
| 10 🟡 | Trois mots pour un concept : `fleeing`, `left`, `reopens` | **Corrigé** : `escapesFrom`, `escapesLeft`, `escapesReopened` |
| 11 🟡 | La story annonçait cinq champs, le code en a huit | **Corrigé** : déclaré dans la story et dans mes écarts |
| 12 🟡 | Le titre des tests de prix se lisait *« in the corner it takes a1… »* | **Corrigé** : *« in the corner it takes 2 units — on a1 »* |
| 13 🟡 | `EPIC-01:62` et `Docs/PRD.md` §4.4 et §9.2 écrivaient *« archer en h1 »* | **Corrigé en h2**, avec la date et la raison. *(Le h1 du §5.2 est juste, lui : c'est une autre position, et le relecteur l'a vérifiée.)* |
| 14 🟡 | *(second passage)* `STORY-1.3:112` disait encore *« la position du PRD §4.5 — `between(h1, h5)` »* | **Corrigé** en `between(h2, h5)` = **h3 et h4**, deux cases et non trois. **Et le même défaut était dans le code**, que la relecture n'avait pas vu : `geometry.test.ts` commentait son test par *« the archer on h1 shoots at the hero on h5 »* en citant le §4.5. Le test porte maintenant sur h2, et celui qui portait sur h1 est gardé à côté, sans prétendre décrire le §4.5 |

## Ce sur quoi je demande au relecteur d'insister

1. **Les vingt-deux positions sont-elles justes ?** Les tests passent, donc elles décrivent bien ce que le moteur répond. Le risque est qu'une entrée **n'éprouve pas ce que sa colonne `what` annonce**. C'est le seul endroit où ce fichier peut mentir.
2. **A et E ne sont toujours pas distinguées** par cette batterie. Faut-il une entrée de plus qui les sépare, ou est-ce le travail de `coverage.test.ts` ?
3. **Les deux balayages sont des affirmations négatives** — *« aucun mat n'existe »*. Ils ne rougissent que si le moteur devient plus permissif. Est-ce assez dit dans le fichier ?
4. **Le filet du centre est très particulier** : trois archers alignés en c1, d1, e1, tous vers le nord. C'est le premier que le balayage a trouvé, pas le plus représentatif.
5. **La palette du prix est arbitraire** — mêlée et archer portée 4. Avec un cône ou une croix, les chiffres changeraient.
6. **Rien ne vérifie que les positions de la story et celles du fichier de test sont les mêmes.** Elles le sont parce que je les ai recopiées à la main. Elles peuvent diverger.
7. **La réécriture du §4.3 du PRD se relit pour elle-même**, indépendamment de cette story. C'est une règle de jeu, et elle a supprimé trois passages marqués ACTÉ.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- La story reste 🔨 **EN COURS** : c'est l'utilisateur qui la referme.
- Hors périmètre comme prévu : **les sorts réactifs** *(Epic 3)*, les **traits de classe** *(Epic 2)*, la **capture**, et la **sanction du second moment** — le héros qui reste en échec à la fin de son propre tour, qui demande le tour.
