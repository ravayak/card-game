# Review — STORY 1.9 : une batterie de mats, chacun avec une position presque identique qui n'en est pas un

*Relu le 2026-09-12.*

## Statut : ✅ **DONE** — les 13 défauts traités le 2026-09-12

Le point qui demandait un arbitrage n'en demandait pas : l'utilisateur avait tranché la règle du mat la veille, et `Docs/PRD.md` §11 était un paragraphe périmé que j'avais oublié de corriger. Il l'est.

Les quatre majeurs : le §11 corrigé · la réécriture du §4.3 déclarée dans sa propre section du compte rendu, les trois passages supprimés nommés un par un · le Voleur écrit dans le nom du test de l'entrée 2, avec la mention que ce test **doit** tomber le jour où son trait arrivera · le garde-fou compare désormais le **couple** (mat, presque-mat) et non les libellés. Le point signalé à part est traité aussi : `isCornered` est appelé par chaque entrée, et les trois façons de le casser rendent la suite rouge.

Le dernier mineur, relevé au second passage, est traité aussi : `STORY-1.3:112` citait le §4.5 avec l'archer en h1. **Et le même défaut était dans le code** — `geometry.test.ts` commentait son test de la même façon. Les deux sont corrigés en h2.

**Avant** : 431 tests, `isCornered` invisible dans cette série, le chiffre de 3 unités au centre sans rien qui le prouve · **après** : 435 tests en 2,0 s, huit lignes du moteur cassées donnent **six listes de tests rouges différentes**, couverture inchangée à 100 % (549 · 265 · 126 · 496).

## Verdict à la relecture : ⚠️ **CONFORME AVEC RÉSERVES**

**Les vingt-deux positions sont justes** — je les ai toutes recalculées à la main, puis redessinées avec `npm run show-board escapes`, et j'ai refait moi-même la mesure du prix d'un mat : les chiffres du PRD *(2 au coin, 2 au bord, 3 au centre)* sont exacts. Ce qui ne tient pas est ailleurs : `Docs/PRD.md` §4.3 a été réécrit sans que le compte rendu le dise, il en reste une phrase qui se contredit à la ligne 755, et trois affirmations du compte rendu ou du fichier de test promettent plus que ce que le code fait.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **13 fichiers, 431 tests, tous passants**, 1,71 s |
| `npm run coverage` | **100 %** — instructions 549/549 · branches 265/265 · fonctions 126/126 · lignes 496/496 |
| `npm run typecheck` | aucune erreur *(code de sortie 0)* |
| `npm run typecheck:engine` | aucune erreur *(code de sortie 0)* |
| `npm run show-board escapes` ×22 | les 22 positions redessinées : **état et cases de fuite identiques à la table du fichier de test** |

**Les chiffres annoncés par le compte rendu sont exacts, au test près.** Décompte par fichier, obtenu avec le rapport JSON de vitest : board-views 58 · board 57 · check 35 · control 23 · coverage 47 · dependencies 2 · documented-errors 28 · geometry 43 · **mate-positions 27** · notation 59 · square-set 25 · square 14 · text 13 = **431**.

**Rien n'est sorti de la mesure.** `coverage/coverage-summary.json` liste les 10 fichiers qui portent du code, tous à 100 %, plus les deux `index.ts` *(0 instruction : ils ne font que réexporter)*. Le seul fichier exclu par `vitest.config.ts` est `scripts/show-board.ts`, comme prévu.

## Les positions, une par une

J'ai recalculé chaque position **sans regarder la réponse du code** : cases voisines du héros, ce qui les ferme, qui le menace et par quel chemin. Puis j'ai comparé au dessin de `npm run show-board escapes`.

| # | Ce que j'ai recalculé | D'accord ? |
|---|---|---|
| **1** | h5 : voisines g4, g5, g6, h4, h6. La mêlée f5 *(étoile 1)* ferme g4, g5, g6 ; l'archer h2 *(rayon 4 nord)* atteint h3, h4, h5 — échec — et h6 sur le plateau sans le héros. **Aucune n'est adjacente au héros.** Mat | ✅ |
| **1 bis** | archer en h1 : ses quatre pas donnent h2, h3, h4, h5. **h6 hors de portée**, et il est toujours en échec | ✅ |
| **2** | h5, gardes amies g5 et h6, archer h1, mêlées f6 et f3. f6 ferme g5 et g6, f3 ferme g4, l'archer ferme h4 et donne l'échec, h6 est fermée **par la garde amie**. C'est exactement le tableau du PRD §5.2 | ✅ |
| **2 bis** | la garde de h6 **disparaît** : h6 n'est tenue par personne, elle se rouvre, l'échec reste | ✅ |
| **3** | a1 : trois voisines a2, b1, b2. La mêlée b2 couvre les trois **et** a1. Mat à une seule unité, **collée au héros** | ✅ |
| **3 bis** | la mêlée passe en c3 : elle ne couvre plus ni a1 ni a2 ni b1. Plus d'échec, a2 et b1 rouvertes | ✅ |
| **4** | d4 : huit voisines. c3 ferme c4, d3 ; e5 ferme d5, e4 ; d4 est couverte par c3 → échec. **c5 et e3 restent ouvertes** | ✅ |
| **5 bis** | portée 3 : l'archer atteint h3, h4, h5 — h6 sort de sa portée | ✅ |
| **6 bis** | l'archer tire au sud : il ne couvre que h1. Plus d'échec, h4 et h6 rouvertes | ✅ |
| **7** | le corps en g3 ne couvre rien et n'est pas voisin de h5 : la position vaut celle du n° 1 | ✅ |
| **7 bis** | le corps passe en h3, **sur la ligne de tir** : le rayon s'arrête sur lui. Plus d'échec, h4 et h6 rouvertes | ✅ |
| **8** | trois corps sans portée en g4, g5, g6 ferment ces trois cases **en les occupant** ; l'archer ferme h4 et h6 et donne l'échec | ✅ |
| **8 bis** | le corps de g6 passe en g7 : g6 se rouvre, l'échec reste | ✅ |
| **9** | portée **3** *(choisie pour que h6 ne soit pas fermée par le rayon)*, et `h6:blocks-upper` = forteresse adverse qui barre le camp du héros. Cinq voisines fermées | ✅ |
| **9 bis** | `h6:blocks-lower` = **sa propre** forteresse, qui ne le barre pas : h6 se rouvre | ✅ |
| **10** | f5, g3, g7 ferment g4, g5, g6, h4, h6 **sans atteindre h5** : zéro case de fuite, pas d'échec → acculé. C'est la position que le PRD §4.4 décrit | ✅ |
| **10 bis** | g3 recule en g2 : h4 n'est plus couverte | ✅ |
| **prix coin** | c1 *(mêlée)* ferme b1, b2 ; a3 *(rayon 4 sud)* ferme a2 et donne l'échec. Deux unités, aucune adjacente | ✅ |
| **prix bord** | g2 ferme g4, g5, g6 ; h2 ferme h4, h6 et donne l'échec | ✅ |
| **prix centre** | c1 ferme c3, c4, c5 ; d1 ferme d3, d5 et donne l'échec ; e1 ferme e3, e4, e5 | ✅ |

**Chaque seconde position ne change bien qu'une seule chose**, et c'est celle qui est annoncée. Rien ne bouge en double.

**Chaque position porte sa réponse écrite en clair** : `inCheck: true/false`, `left: [...]`, `reopens: [...]`, `stillInCheck: true/false`. Le défaut de la relecture de la story 1.8 — comparer « non » avec « non » — n'est pas reproduit ici. Et les deux `expect` portent la position en message, donc une ligne d'erreur suffit à redessiner la position.

## J'ai cassé le moteur moi-même

Sur une copie du dépôt placée hors du projet, j'ai cassé huit lignes, une à la fois, et relevé ce qui tombe dans `mate-positions.test.ts` :

| La ligne cassée | Tests de la batterie qui tombent | Entrées touchées |
|---|---|---|
| **A** `isInCheck` rend toujours faux | **17** | 1→9, les 3 prix |
| **B** `escapesOf` ignore le contrôle adverse | **22** | les 10, les 3 prix |
| **C** `escapesOf` ne retire pas le héros | **8** | 1, 5, 6, 7, 8, prix bord, prix centre |
| **D** `escapesOf` ignore unités et terrain | **8** | 2, 3, 4, 8, 9, + le garde-fou « le héros peut vraiment y être posé » |
| **E** le rayon s'arrête **avant** l'obstacle | **17** | identique à A, **test par test** |
| **F** la portée compte un pas de trop | **10** | 1→7, 9, 10 — pas l'entrée 8, pas les prix |
| **G** `isCornered` rend toujours faux | **0** | **aucune** |
| **H** `isCornered` oublie la moitié « pas en échec » | **0** | **aucune** |

**Le tableau du compte rendu est exact**, y compris son aveu que A et E ne sont pas distinguées — je confirme : les deux font tomber les **mêmes dix-sept tests**, nom par nom.

**C et D tombent sur des entrées presque disjointes**, ce qui est le critère de fin de la story : casser deux endroits différents du moteur ne fait pas tomber les mêmes entrées. ✅

**Mais G et H ne font rien tomber** : la batterie n'appelle jamais `isCornered`. Voir ce que j'ai trouvé, n° 4.

## J'ai refait la mesure du prix d'un mat

J'ai essayé, une par une, **toutes** les positions à une unité puis à deux unités, avec la même palette que la story *(mêlée étoile 1, archer rayon 4 dans les huit orientations)*, en interdisant les cases voisines du héros :

| Le héros est | Une unité | Deux unités | Donc |
|---|---|---|---|
| au coin, a1 | **aucun mat** | mats trouvés *(ex. c1 + c2, deux archers à l'ouest)* | **2** ✅ |
| au bord, h5 | **aucun mat** | mats trouvés *(ex. g2 + h2)* | **2** ✅ |
| au bord, a5 | **aucun mat** | mats trouvés *(ex. a2 + b2)* | **2** ✅ |
| au centre, d4 | **aucun mat** | **aucun mat du tout** | **≥ 3**, et la position à trois unités du fichier de test en exhibe un → **3** ✅ |

**Les trois chiffres écrits dans `Docs/PRD.md` §4.5 sont justes.** Et la conclusion « le coin ne coûte pas moins cher que le bord » l'est aussi.

Temps de ces essais : **1,0 s pour les quatre endroits**, dont **0,5 s** pour le seul essai à deux unités au centre. C'est ce qui affaiblit l'écart déclaré par le compte rendu — voir n° 8.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe, couverture à 100 %, les deux `typecheck` verts | ✅ | 431 tests, 549/549 instructions, deux codes de sortie 0 |
| **Les dix entrées** ont chacune leur seconde position, et la liste exacte des cases qui se rouvrent | ⚠️ | **Neuf** en ont une. L'entrée 4 n'en a pas, et c'est voulu : la story le dit elle-même à sa ligne 76, et un test l'impose *(« exactement une entrée sans seconde position, et c'est celle du centre »)*. C'est la phrase du critère qui est fausse, pas le travail |
| Casser `escapesOf` et casser `isInCheck` ne font pas tomber les mêmes entrées, tableau dans le compte rendu | ✅ | Refait par moi : A donne 17 tests, C en donne 8, D en donne 8 presque disjoints de C |
| Le prix d'un mat **sans unité adjacente** est mesuré au coin, au bord et au centre, et le chiffre est écrit | ✅ | 2 / 2 / 3, dans le compte rendu et dans `Docs/PRD.md` §4.5 — et refait par moi |
| Chaque position se redessine avec `npm run show-board escapes` et donne ce que la table annonce | ✅ | Les 22 relancées par moi : état et cases identiques, y compris le `T` de l'entrée 9 bis |

Et la liste de l'epic *(EPIC-01, ligne 80)* : mat au bord ✅ · mat au coin ✅ · manqué parce que **hors de portée** ✅ *(entrée 5)* · **orientation tournée** ✅ *(6)* · **rayon bloqué** ✅ *(7)* · **case seulement occupée** ✅ *(8)* · héros au centre ✅ *(4)* · les deux positions du PRD ✅ *(1, 2)* · **le cas du voleur** ⚠️ : la position y est, le trait ne peut pas y être *(Epic 2)*, et la réserve n'est écrite nulle part dans le fichier — voir n° 3.

## Ce que j'ai trouvé

*(Le mot « constat » est interdit par `.claude/rules/parler-clair.md` ; cette section est celle que les autres rapports appellent ainsi.)*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `Docs/PRD.md:755` | La réécriture de §4.3 laisse derrière elle une phrase qui dit le contraire : *« Le moteur essaie tout ce que le défenseur pourrait faire, **traits passifs de classe et cartes en main compris** (§4.3) »* — et elle cite §4.3, qui ne dit plus ça depuis aujourd'hui | Le document de référence affirme deux règles de victoire différentes. Le prochain qui lira §11 avant §4.3 implémentera la mauvaise |
| 2 | 🟠 majeur | `Docs/PRD.md` §4.3 · `HANDOVER-STORY-1.9.md`, « Ce que j'ai livré » | Le compte rendu ne liste **que §4.5** pour le PRD. Or §4.3 a été **réécrit** dans le même travail non enregistré : la définition du mat a changé, et **trois paragraphes ACTÉ ont été supprimés** *(« Avoir la carte ne suffit pas », ce que l'attaquant peut calculer, « ce cadrage est plus lisible que la règle d'échecs »)* | Une décision de règle de jeu de cette taille ne doit pas voyager dans la liste des fichiers d'une story de tests. Elle se relit pour elle-même |
| 3 | 🟠 majeur | `mate-positions.test.ts:62` et `HANDOVER-STORY-1.9.md`, point 5 | Le compte rendu affirme : *« c'est écrit dans le nom du test »*, et la story l'avait promis : *« le nom du test le dira »*. **Le mot « voleur » n'apparaît nulle part dans le fichier** — `grep -i "thief\|voleur"` ne rend rien. L'entrée 2 s'appelle seulement *« PRD 5.2 — the last square is closed by his OWN guard »* | Le jour où le trait du Voleur arrivera, ce test tombera **sans dire pourquoi**. C'est précisément ce que la réserve devait éviter |
| 4 | 🟠 majeur | `mate-positions.test.ts:173` *(le garde-fou « never says twice what one entry proves »)* | Le test compare les **phrases** `what`, pas ce que les entrées éprouvent. Il resterait vert avec dix fois la même position sous dix libellés différents. Et ce n'est pas théorique : les entrées **1 et 5 portent la même chaîne `first`, au caractère près** — deux des dix tests « the position, as written » sont la même vérification | Le piège que la story désigne elle-même *(« dix positions qui prouvent la même chose ne valent pas mieux qu'une »)* n'est pas gardé. Comparer les couples `(first, then)` le garderait vraiment |
| 5 | 🟡 mineur | `mate-positions.test.ts` *(tout le fichier)* | La batterie n'appelle **jamais** `isCornered`. Je l'ai cassé de deux façons *(toujours faux ; puis en retirant la moitié « et pas en échec »)* : **les 27 tests restent verts**. L'entrée 10 prouve la position acculée par ses deux composants, pas par la fonction qui porte le nom | `check.test.ts` protège la fonction, donc le dépôt n'est pas en danger. Mais l'entrée qui dit « PRD 4.4 — cornered » ne vérifie pas le mot. Deux `expect` de plus suffiraient |
| 6 | 🟡 mineur | `mate-positions.test.ts:21` et `:195` · `STORY-1.9` lignes 23 et 55 | *« la même position, avec une pièce déplacée d'une case »* est faux pour **quatre des neuf** couples : l'entrée 2 **retire** une garde, l'entrée 5 change la **portée**, l'entrée 6 l'**orientation**, l'entrée 9 le **propriétaire du terrain**. Le titre du `describe` l'affirme pourtant de tous | La table de la story déclare chaque cas une ligne à la fois, donc rien n'est caché. Mais le titre promet une règle que le fichier ne suit pas. *« Une seule différence, et c'est celle qui compte »* serait exact |
| 7 | 🟡 mineur | `HANDOVER-STORY-1.9.md`, « En une phrase » · titre de la story | *« Dix mats »* : il y en a **huit**. L'entrée 4 est un échec sans mat, l'entrée 10 un acculé sans échec. La story le dit à sa ligne 84 ; le compte rendu ne le dit nulle part | Quelqu'un qui ne lit que la première phrase croit avoir dix mats protégés |
| 8 | 🟡 mineur | `HANDOVER-STORY-1.9.md`, « Mes écarts » | L'écart est déclaré — la minimalité à 2 et à 3 n'est pas dans la suite — mais sa raison ne résiste pas à la mesure : *« le balayage complet coûte des dizaines de milliers de constructions de plateau »*. J'ai refait **toutes** les positions à deux unités pour quatre endroits : **1,0 s**, dont **0,5 s** pour le centre, le seul chiffre du PRD qu'aucun test ne prouve | Le PRD porte depuis aujourd'hui un chiffre mesuré — *3 au centre* — dont la preuve n'est pas dans le dépôt, alors qu'elle coûte une demi-seconde |
| 9 | 🟡 mineur | `mate-positions.test.ts:44-46` et `:203` | `then` et `reopens` sont deux champs facultatifs **indépendants**, et l'attente s'écrit `pair.reopens ?? []`. Une entrée avec une seconde position mais sans `reopens` attendrait donc **zéro case de fuite** — c'est-à-dire un mat — et passerait au vert en prouvant le contraire de ce que le couple promet. Aucun test n'exige que `reopens` ne soit pas vide | Aujourd'hui les neuf couples sont bien remplis, donc rien n'est faux. C'est la porte laissée ouverte pour la dixième entrée |
| 10 | 🟡 mineur | `mate-positions.test.ts:163`, `:38`, `:45` | Trois noms pour un seul concept : `fleeing`, `left`, `reopens` désignent les cases de fuite, alors que `language.md` fixe **`escape`**. Le moteur, lui, dit `escapesOf` | `language.md` demande un concept, un mot. `escapes` / `escapesLeft` / `escapesReopened` diraient la même chose sans synonyme |
| 11 | 🟡 mineur | `mate-positions.test.ts:30-46` vs `STORY-1.9` ligne 48 | La story annonce **cinq** champs nommés `what`, `mate`, `hero`, `almost`, `reopens`. Le code en porte **huit** : `mate` devient `first`, `almost` devient `then`, et trois s'ajoutent — `inCheck`, `left`, `stillInCheck`. L'écart n'est déclaré ni dans la story ni dans le compte rendu | Les trois champs ajoutés sont **une amélioration** : ce sont eux qui écrivent la réponse attendue en clair. C'est leur silence qui est le défaut |
| 12 | 🟡 mineur | `mate-positions.test.ts:247` | Le titre des trois positions de prix s'écrit `'%s it takes %s… — %s — that is %i units'` avec la **case du héros** en deuxième place. Il se lit donc : *« in the corner it takes a1… »* — comme si a1 était le prix | Un titre qui trompe au moment où un test tombe |
| 13 | 🟡 mineur | `planning-artifacts/EPIC-01-noyau-geometrique.md:62` · `Docs/PRD.md` §4.4 | **Défaut antérieur, que cette story vient de prouver faux** : les deux écrivent *« archer en h1 »* pour le mat du §4.5. L'entrée 1 bis montre qu'en h1 le héros s'échappe par h6. La bonne case est **h2** | Deux documents de référence décrivent une position de mat qui n'en est pas une |

## Ce qui manque

Rien de ceci n'est exigé par la story ; c'est ce que je regarderais avant de dire que la géométrie du mat est éprouvée.

- **Aucune forme autre que `ray` et `star`.** Ni cône, ni croix, ni diagonales avant — alors que ce sont les trois autres formes de `coverage.ts`. Un mat fermé par un cône n'existe nulle part.
- **Aucun terrain qui change la portée.** `effectiveCoverage` *(la colline qui donne +1, le marais qui retire 1)* n'est touché par aucune position. C'est pourtant le levier que l'ADR-15 décrit comme le plus puissant du jeu : **un archer sur un marais perd exactement le pas qui faisait le mat** — ce serait le onzième couple le plus utile du fichier, et le seul qui éprouve l'ordre de calcul de l'ADR-15.
- **Aucun terrain qui coupe un rayon** *(`blocks-sight`)*. L'entrée 7 coupe le rayon avec un corps ; le terrain fait la même chose par un autre chemin.
- **Le héros est toujours `upper`** *(22 fois sur 22)*. Aucun mat ne vise le camp bas.
- **Le chiffre du PRD « 5 cases de fuite sur 8 au centre avec ces deux mêmes unités »** *(§4.5, dernière phrase avant la mesure)* n'est couvert par rien : l'entrée 4 met **deux mêlées** au centre, pas le couple mêlée + archer du §4.5, et en ferme **6 sur 8**. Son libellé dit pourtant *« the same two units »*, sans que rien, dans le fichier, ne dise lesquelles. J'ai vérifié le chiffre du PRD à la main : héros d4, mêlée b4, archer d1 → c3, c4, c5, d3, d5 fermées, e3, e4, e5 ouvertes. **Le PRD a raison, c'est le test qui parle d'autre chose.**

## Ce qui est bien fait

- **Les vingt-deux positions sont justes.** C'était le seul vrai danger de cette story, et il n'est pas réalisé : aucune position ne décrit une règle fausse.
- **Chaque position porte sa réponse écrite en clair**, et la liste exacte des cases qui se rouvrent. Le défaut de la story 1.8 — une attente qui compare « non » avec « non » — n'a pas été reproduit.
- **Le tableau de ce qui tombe quand on casse le moteur est exact**, refait ligne par ligne. Et le compte rendu **signale de lui-même** que A et E ne sont pas distinguées, au lieu de le taire : c'est vrai, et je n'aurais pas pu le deviner sans le lire.
- **Les trois chiffres du prix d'un mat sont justes**, et la moitié surprenante — une seule unité non adjacente ne mate jamais — est vraiment essayée à chaque lancement, pas seulement affirmée.
- **La note sur le `T` de l'entrée 9 bis** est exactement le genre de piège qu'un compte rendu doit raconter : l'auteur s'est cru en faute, a vérifié, et a écrit les deux moitiés.

## Ce que je recommande

1. **Trancher le n° 2 d'abord** : faire relire la réécriture de `Docs/PRD.md` §4.3 pour elle-même, puisqu'elle change la condition de victoire et supprime trois décisions ACTÉ.
2. **Corriger `Docs/PRD.md:755`**, qui contredit le §4.3 tout en le citant.
3. **Écrire la réserve du Voleur dans le nom de l'entrée 2** — c'est ce que la story avait promis, et c'est une chaîne de caractères à allonger.
4. **Remplacer le garde-fou des libellés** par une comparaison des couples `(first, then)`, et **exiger que `reopens` ne soit pas vide** quand `then` existe.
5. **Ajouter les deux `expect` sur `isCornered`** à l'entrée 10, pour que le mot soit vérifié par l'entrée qui le porte.
6. **Mettre les essais à deux unités au centre dans la suite** *(0,5 s mesuré)*, ou retirer du PRD le mot « mesuré » pour ce chiffre-là.
7. **Remettre les phrases d'aplomb** : « dix mats » → huit mats et deux positions qui n'en sont pas ; « une pièce déplacée d'une case » → une seule différence, et c'est celle qui compte ; le critère de fin sur les dix secondes positions → neuf.
8. **Corriger `archer en h1` → `h2`** dans `planning-artifacts/EPIC-01` ligne 62 et dans `Docs/PRD.md` §4.4.
9. **Un onzième couple, si un seul doit être ajouté** : l'archer du n° 1 sur un marais *(`range-down-1`)*. Il éprouve l'ordre de calcul de l'ADR-15, qu'aucune position ne touche.

---

*Je n'ai modifié aucun fichier du dépôt en dehors de ce rapport. Les huit lignes cassées l'ont été sur une copie placée hors du projet. Rien n'a été ajouté à git, rien n'a été enregistré.*
