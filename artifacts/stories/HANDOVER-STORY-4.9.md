# Compte rendu — STORY 4.9, la forteresse s'expose

## Statut : ✅ **DONE** — le 2026-12-12, passé en DONE **par l'agent de relecture**, à la passe 10

*Les **dix** passes de relecture sont traitées : 54 constats, 53 corrigés et un écarté avec sa raison écrite — le n° 9, `SHOOTING_RANGE = 2`, que la story 4.10 remplace. Les passes 4 à 9 n'ont trouvé que de la prose : aucune ligne de règle n'a changé depuis la passe 7.*

*(Cette ligne disait « passes 1 à 3 traitées » jusqu'à la clôture — c'était le constat 34, que le développeur a eu raison de ne pas toucher : les trois statuts n'appartiennent qu'à la relecture.)*

---

## En une phrase

Agir de loin depuis un abri en ôte la protection ; un terrain qui élève ne donne sa portée qu'à ceux qui tirent ou lancent, et retire les cases voisines de qui s'y tient ; la forteresse descend au rang 3 seul et donne une case de portée.

---

## ⚠️ À lire en premier : **tout ce que l'exposition ouvre** — le coup, le sort, et l'échec

**Agir de loin depuis une forteresse en ôte la protection ET le camouflage** — tranché par l'utilisateur le 2026-12-12 : *« Un tir OU un sort »*. Un tir ou un sort atteint la pièce exposée ; **un coup porté d'une case voisine, jamais**.

*(Cette section disait le contraire jusqu'au 2026-12-12 : « une pièce exposée n'est atteinte par aucun coup — seulement par un sort », avec deux voies laissées à l'utilisateur. C'était vrai de la première livraison, et la décision A l'a renversé. Relevé par la relecture, passe 3, majeur 18.)*

**Pourquoi il a fallu du code pour ça.** Une forteresse fait **deux** choses : elle protège, et elle **cache** *(`blocks-sight`)*. Lever la seule protection ne suffisait pas — le rayon s'arrêtait **avant** la case, donc aucun tir ne pouvait répondre, et le corps à corps est interdit : seul un sort passait. `coverMask` prend maintenant les unités et ne cache pas une pièce exposée.

### ✅ Et l'échec la voit aussi — tranché le 2026-12-12

**Personne n'avait regardé ça** *(relecture, passe 3, majeur 22)* : l'exposition ouvrait le coup et le sort, **pas l'échec**. Un héros pouvait lancer ses sorts depuis une forteresse toute la partie et rester **immatable**. Ses mots :

> *« oui et rappel il peut donc être tué par un sort du héros adverse ou un coup du héros adverse »*

⚠️ **Et sa seconde moitié a ouvert une contradiction.** Ouvrir l'échec mettait en échec **depuis une case voisine** — or un coup porté de là n'entre jamais. **Mesuré** : un hallebardier collé au mur tuait le héros exposé par la sanction, **avec un coup qu'il n'avait pas le droit de porter**. Reposée, sa réponse a tranché : *« un guerrier ne pourra pas tuer un héros adverse dans une forteresse au corps à corps »*. Donc **une pièce voisine ne menace rien** non plus.

⚠️ **Et la sanction suit** — mais ce n'est **pas** une nouveauté de cette story, c'est la règle du PRD §4.3 : *« L'échec se constate, et le joueur a son tour entier pour le résoudre. […] Si l'échec persiste à la fin de son tour, le héros meurt. »* **⚠️ Il ne meurt PAS en se découvrant**, et cette phrase a été mal lue une fois : il faut donc la dire en trois temps.

> 1. **il tire.** Il est découvert, une unité ennemie tient sa case, il est **en échec** — et bien vivant ;
> 2. **c'est toujours son tour**, et il a tout le reste pour s'en sortir : tuer l'unité qui le vise, couper la ligne, l'endormir. **Par ses cartes**, puisque son activation est partie dans le tir ;
> 3. **il finit son tour.** Là seulement, si l'échec tient encore, il meurt.

Donc ce n'est pas *« il se découvre, il meurt »*, c'est *« il se découvre, et il lui reste son tour pour réparer »*.

> **Le précédent exact est déjà dans le PRD** — la charge du Guerrier, §5.1 : *« il entre volontairement en échec […] Sa charge est donc un pari sur sa main, sinon il meurt sans même avoir vu rejouer l'adversaire. »* Tirer depuis une forteresse couverte **est** une charge.
>
> ⚠️ **Et ça ne vaut que pour le héros.** Une créature qui se découvre ne risque rien à la fin de son tour : elle reste debout, et c'est l'adversaire qui doit **venir la tuer** à son tour, en dépensant son activation *(mesuré le 2026-12-12)*. L'échec et la sanction ne parlent que du héros.
>
> ⚠️ **Et ce qui tient la case est forcément une pièce qui atteint de loin** — un tireur, un lanceur de sorts. Une pièce au corps à corps a une portée de 1, donc elle ne peut être que voisine, et une voisine ne menace rien.

---

## Les fichiers livrés

| Fichier | Ce qui y est fait |
|---|---|
| `packages/engine/src/classes/hero-class.ts` | **ce qu'une pièce est** : `MELEE` · `SHOOTER` · `CASTER`, la table des six classes, `kindOf` |
| `packages/engine/src/board/control.ts` | `elevates()`, `given()`, `shootsOrCasts()` — la portée d'un terrain et les cases voisines |
| `packages/engine/src/cards/effect.ts` · `board/board.ts` | le changement `exposed`, `Unit.exposed`, **`coverMask` qui ne cache plus un exposé**, et **`sheltering()` qui ne l'exempte plus de l'échec** |
| `packages/engine/src/board/check.ts` | **une pièce voisine ne menace pas l'abri** — `shelteredBeside`, dans `controlOfSide` |
| `packages/engine/src/match/in-force.ts` | le pli de l'exposition sur la pièce |
| `packages/engine/src/match/activation.ts` | `reaches()` — qui atteint un exposé — et l'écriture de l'exposition après un coup |
| `packages/engine/src/match/spell.ts` | `exposedByCasting()`, appelée par `playCard` **et** par `usePower` |
| `packages/engine/src/match/rules.ts` · `setup.ts` | `shelterRangeBonus`, sa vérification, et le terrain qui le porte |
| `packages/rules/default.json` | `shelterRanks: [3]`, `shelterRangeBonus: 1` |
| `packages/engine/src/match/shelter.test.ts` | **31 tests neufs** — le fichier de cette story |
| `packages/simulation/src/verbs.ts` | la **dix-neuvième** liste de mots du moteur |
| `Docs/moteur/reference.md` · `.claude/rules/language.md` · `Docs/commandes/README.md` | les mots neufs, dans le même commit |

---

## Les mesures — toutes reprises le 2026-12-12, **après la dernière modification de la passe 9**

| Commande | Résultat |
|---|---|
| `npm test` | **2922 tests, 89 fichiers**, 0 rouge — *(2920 jusqu'à la passe 7, qui ajoute le test de la phrase de la Tour de guet ; 2921 jusqu'à la 8, qui ajoute celui du terrain qui gêne)* |
| `npm run verify` *(les quatre)* | vert |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 · 0 · 0 |
| `npm run coverage` | **100 %** — 4700 instructions, 3302 branches, 863 fonctions, 3972 lignes |

---

## Ce que j'ai cassé pour vérifier, et combien de tests ont rougi

**Le test d'abord, la vérification ensuite** — jamais l'inverse.

> ### ⚠️ Plus aucun numéro de ligne dans ce tableau — changé le 2026-12-12, passe 9
>
> **Il en portait, et ils se sont périmés cinq fois** *(constats 14, 19, 26, 49, 53)* — toujours de la même façon : **mes propres corrections de la passe en cours déplaçaient les lignes**, et je reprenais celles que la relecture nommait au lieu des douze. À la passe 8, j'ai repris les deux d'`activation.ts` et laissé les trois de `control.ts`, que mon correctif de l'en-tête venait de décaler de deux.
>
> **Donc chaque brisure nomme ce qu'elle casse, pas où c'est écrit.** Un nom ne bouge pas quand un en-tête gagne deux lignes. Pour la retrouver, on cherche le **texte de la troisième colonne** dans le fichier de la deuxième — c'est ce que fait le script qui les mesure, qui remplace une chaîne et non une ligne.

| La règle cassée | Le fichier | Le texte remplacé, et par quoi | Tests rouges |
|---|---|---|---|
| un terrain qui élève ne retire plus les cases voisines | `board/control.ts` | la ligne de retour de `controlOf` — `return elevates(…) ? held.minus(neighbors(…)) : held;` → `return held;` | **24** |
| **l'exposition ne lève plus l'abri** *(la décision A)* | `board/board.ts` | dans `coverMask` : `if (feature.blocksSight && units.get(square)?.exposed !== true)` → sans la seconde moitié | **5** |
| **l'échec ne voit plus l'exposition** | `board/board.ts` | dans `sheltering()` : `if (terrain.protects === true && this.unitsBySquare.get(square)?.exposed !== true)` → sans la seconde moitié | **3** |
| **une pièce voisine menace de nouveau l'abri** | `board/check.ts` | dans `controlOfSide` : `controlOf(unit, board).minus(shelteredBeside(…))` → `controlOf(unit, board)` | **1** |
| **l'exposition n'est plus écrite après un tir** | `match/activation.ts` | le `if (board.terrainAt(unit.square)?.protects === true)` **qui précède `held.push({ change: { does: EXPOSED } …})`** → `if (false)` | **12** |
| **un coup n'atteint plus la pièce exposée** | `match/activation.ts` | le refus d'`attack()` : `…protects === true && !reaches(board.unitAt(square), unit.square, square)` → sans la seconde moitié | **3** |
| la portée d'un terrain redevient pour tout le monde | `board/control.ts` | dans `given()` : `return shootsOrCasts(unit, printed) ? bonus : NO_BONUS;` → `return bonus;` | **5** |
| jouer une carte n'expose plus | `match/spell.ts` | dans `playCard` : `const bared = exposedByCasting(…)` → `{ match: after, events: [] }` | **2** |
| **un héros jugé sur sa portée imprimée** | `board/control.ts` | dans `shootsOrCasts()` : `if (unit.hero !== true)` → `if (true)` | **1** — le Prêtre sur une tour |
| **un sort n'atteint plus la pièce exposée** | `cards/target.ts` | dans `reaches` : `…protects === true && unit.exposed !== true` → sans la seconde moitié | **1** |
| **une carte qui ne vise que soi expose aussi** | `match/spell.ts` | dans `exposedByCasting` : `if (!chosen.some((square) => square !== acting))` → `if (chosen.length === 0)` | **1** |
| **un pouvoir n'expose plus** | `match/spell.ts` | dans `usePower` : `const baredByPower = exposedByCasting(…)` → `{ match: after, events: [] }` | **1** |

⚠️ **Tout ce tableau a été remesuré le 2026-12-12, à la passe 9**, après ma dernière modification, sur `packages/engine`, `packages/cards` et `packages/simulation` — le périmètre que la relecture emploie. **Les douze chiffres se reproduisent à l'unité** depuis la passe 5, et la relecture les a reproduits elle-même aux passes 5, 6, 7 et 8.

**Chaque rouge porte le nom de la règle cassée** — les douze ont été relus un par un, pas comptés.

---

## ⚠️ Trois fautes de ma part, et ce sont des tests existants qui les ont attrapées

C'est le fait marquant de cette story : **je n'ai trouvé aucune des trois par relecture**.

| Ce que j'avais écrit | Ce qui l'a dit |
|---|---|
| **un marais élevait** — j'avais lu *« un terrain qui donne de la portée »* comme `rangeBonus !== 0`, et un marais en retire | deux tests de la story 1.5, *« controls three from a marsh »* et *« never goes below zero »* |
| **un marais ne retenait plus un frappeur** — j'avais filtré le bonus dans les deux sens, alors que la règle de l'utilisateur ne parle que de ce qu'un terrain **donne** | les deux mêmes |
| **l'exposition ne servait à rien** — je la lisais sur `written`, le plateau brut qu'un coup modifie, et un modificateur n'est plié sur une pièce que par `boardInForce` | aucun test : **mon propre essai à la main**, qui a montré une riposte refusée alors que la pièce portait bien `exposed: true` |

La troisième est la plus instructive : **elle serait passée au travers d'une relecture**, parce que le code se lit correctement. Il a fallu jouer le coup.

---

## Les écarts par rapport à la story

### 1. `exposed` est un changement qu'**aucune carte n'imprime**

La story dit *« un changement qui dure (ADR-15), de la même forme que les Chaînes de givre »*. Il l'est — il tient, il porte une date, le balayage l'emporte. Mais il est écrit par le **moteur**, pas par une carte, et un garde-fou du dépôt exige que *chaque mot de `CHANGES` soit employé par une carte — aucun n'est décoration*.

**Je l'ai élargi plutôt que contourné** : la liste accepte maintenant les mots que le moteur écrit lui-même, **nommés un par un** dans le test, et **un second test lit la source** de `activation.ts` pour vérifier qu'il les écrit vraiment. Un mot que personne n'écrit rougit toujours.

### 1 bis. Un **second** garde-fou élargi — `ALLOWED_FROM_CLASSES`

*(Ajouté le 2026-12-12. L'écart n° 1 déclarait l'élargissement de `CHANGES` et **taisait celui-ci** — relevé par la relecture, passe 4, mineur 29.)*

`packages/engine/src/no-class-names.test.ts` tient l'ADR-05 : **le moteur ne lit jamais la classe d'un héros.** La liste `ALLOWED_FROM_CLASSES` nomme les seules choses que `classes/` a le droit d'exporter vers le reste du moteur. J'y ai ajouté **trois mots** : `kindOf`, `SHOOTER`, `CASTER`.

**Pourquoi c'est l'élargissement et non un contournement.** `kindOf` est exactement la forme que l'ADR-05 demande : une table dans `classes/`, une question posée de l'extérieur, et **aucun `if` sur un nom de classe** dans `board/control.ts`. `MELEE` est resté **dehors** : rien hors de `classes/` n'a besoin de nommer le corps à corps — la règle se lit *« ce qui tire ou lance »*, et son contraire n'est pas un mot, c'est l'absence. Si un jour `MELEE` doit entrer, c'est que quelqu'un branche sur le cas par défaut, et il faudra le défendre.

### 3. Une **dix-neuvième** liste de mots du moteur, que la story ne demandait pas

`PIECE_KINDS` rejoint `ENGINE_WORDS` : **19 listes, 187 mots** *(contre 18 et 183)*. La story ne parlait que de `Docs/moteur/reference.md` §6 et §8 pour le mot neuf ; j'ai ajouté la liste entière, par cohérence avec `POWER_KINDS`, qui y est et qu'aucune carte n'écrit non plus.

### 4. **Onze tests existants encodaient l'ancienne règle**, et je les ai récrits

Ce n'est pas un écart mais c'est la plus grosse part du travail, et elle mérite un œil. Deux d'entre eux changent une règle du jeu **pinned exprès** :

- `hero-power.test.ts` — *« a Warrior on a hill reaches two »*, seize cases, **épinglé à la relecture 3.13 pour que le changer soit une décision et non un accident**. Cette story est cette décision : un Guerrier sur une hauteur ne tient **plus rien**. J'ai ajouté le cas témoin — le même Guerrier au sol tient ses huit.
- `generic.test.ts` — la Tour de guet *« donne deux cases de portée »* : elle les donne toujours, mais elle retire la case à ses pieds. Le titre du test a changé avec la règle.

### 5. La **partie livrée** a changé de position

`shelterRangeBonus: 1` fait que les deux forteresses du §11 du PRD s'écrivent désormais `…+range-up-1`. Le fichier de seed est corrigé, `npm run db:reset` joué, et le test qui confronte le seed au déploiement est vert.

---

---

## Ce que la passe 1 de la relecture a trouvé, et ce que j'en ai fait

**Verdict : ❌ NON CONFORME — 2 bloquants, 4 majeurs, 8 mineurs.** Les mesures du compte rendu ont toutes été confirmées à l'identique ; ce qui manquait, ce sont **les tests des deux règles centrales**. C'est le défaut que le dépôt nomme depuis la 3.17 : *une branche exécutée n'est pas une branche éprouvée*, et la couverture était à 100 % tout du long.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🔴 **1** | **« un sort atteint la pièce exposée » n'était tenu par aucun test** — la ligne remise dans son état d'avant la story : 0 rouge sur 2899. C'est *la* promesse de la story | deux tests dans `shelter.test.ts`, avec le cas témoin : le `bolt` tue l'archer qui a tiré, et il est refusé `badChoice` sur le même archer qui s'est tu. **Brisure refaite : 1 rouge** |
| 🔴 **2** | **« pour un héros, c'est sa CLASSE qui le dit » n'était tenu par aucun test** — les deux que la story réclamait nommément manquaient | le **Prêtre** sur une tour tient l'anneau à distance 2, case par case ; le **Voleur**, même portée imprimée, ne tient rien ; et le cas témoin, les deux au sol tenant les mêmes huit. **Brisure refaite : 1 rouge** |
| 🟠 **3** | « une carte qui ne vise que soi n'expose pas » n'était tenu par rien, et **mon tableau annonçait un rouge qui portait sur autre chose** | une carte d'essai, `watchful`, qui surveille sa propre case sans toucher au terrain — avec, écrit dans le fichier, **pourquoi aucune carte du dépôt ne rend la règle observable** *(voir plus bas)*. **Brisure refaite sur la demi-condition : 1 rouge** |
| 🟠 **4** | l'exposition par **un pouvoir de pièce** n'était tenue par rien, **et la story ne la demande pas** | deux tests l'éprouvent, et **la question est posée à l'utilisateur** — voir plus bas |
| 🟠 **5** | `Docs/moteur/reference.md` affirmait encore *« aucun coup ne l'atteint »* et *« aucun sort ne choisit la pièce qui s'y tient »* | les trois endroits corrigés : la table des mots de terrain, la section de la forteresse *(avec un encadré sur l'exposition)*, et la ligne du refus `targetIsProtected` |
| 🟠 **6** | **quatre règles tranchées le 2026-12-10 n'étaient pas dans `Docs/PRD.md`**, et « Où elles tombent » disait encore *« le chiffre reste à trancher »* | une section neuve, avec les citations entières, et le rang 3 **acté** |
| 🟡 **7** | la transcription de `show-board setup` et son paragraphe étaient périmés | corrigés |
| 🟡 **8** | la légende sous chaque plateau disait *« nobody is struck here »* | *« …unless it has acted from here »* |
| 🟡 **9** | `SHOOTING_RANGE = 2`, un nombre de règle de jeu dans le moteur | **écarté, et voici pourquoi** : voir plus bas |
| 🟡 **10** | trois commentaires orphelins, créés en insérant du code entre un commentaire et sa fonction | remis en place |
| 🟡 **11** | la moitié `!neighbors(...)` de la condition d'exposition **ne pouvait jamais être fausse** | supprimée, avec la raison écrite à sa place |
| 🟡 **12** | `default.json` reformaté en entier, treize lignes de bruit | reformaté comme avant : **2 lignes changées** |
| 🟡 **13** | la partie livrée gardait `"shelterRanks":[3,4]` dans sa colonne `rules` | corrigée, base rejouée |
| 🟡 **14** | deux chiffres de brisure ne se reproduisaient pas | **tout le tableau remesuré** — voir plus haut |

### ⚠️ Pourquoi aucune carte du dépôt ne rend observable « une carte qui ne vise que soi »

**Deux portes sont fermées, et je les ai mesurées** :

- **un sort ne peut pas NOMMER une pièce abritée, même amie** — donc une carte visant le héros lui-même est refusée `badChoice` avant d'arriver à la règle ;
- **le Bélier**, la seule carte dont le héros peut nommer sa propre case, **rase le terrain** : le `protects` a disparu quand la règle est lue.

D'où la carte d'essai `watchful`, qui pose une veille sur sa propre case et laisse le sol intact. C'est écrit dans `shelter.test.ts`, au-dessus de la carte.

### 🟡 Le mineur 9, écarté — et ce que j'ai essayé

`SHOOTING_RANGE = 2` est bien un nombre de règle de jeu dans le moteur, là où la même story invoque l'ADR-04 pour refuser d'y écrire le `1` de la forteresse. **La relecture a raison sur le fond.**

**Je ne le déplace pas dans les réglages**, pour une raison et une seule : **ce nombre est condamné**. Il n'existe que parce qu'une créature n'a pas encore de catégorie écrite sur sa carte, et la story 4.10 le remplace par `kinds`. Le mettre dans `Rules` voudrait dire un réglage de plus à créer, documenter, vérifier — et à retirer trois jours plus tard, en traversant `Rules`, `assertRules`, `default.json`, la référence et ses tests.

⚠️ **Ce que je n'ai PAS essayé** : le déplacer. Je l'écris plutôt que de prétendre que c'était impossible.

### ✅ Le majeur 4 : **l'exposition par un pouvoir de pièce** — tranché le 2026-12-12

Sa décision du 2026-12-10 parlait d'*« une carte jouée par une pièce en forteresse »*. **Un pouvoir n'est pas une carte** : il ne coûte ni cristal ni activation, et il se déclenche une fois par tour. Je l'avais gardée et éprouvée en nommant ça ma lecture, et la question lui a été posée.

**Il a tranché le 2026-12-12, et le code n'a pas bougé** — voir la décision **B**, plus bas. *(Cette section est restée écrite au futur jusqu'au 2026-12-12 ; relevé en me relisant.)*

---

## Ce que la passe 2 a trouvé, et ce que j'en ai fait

**0 bloquant, 0 majeur.** Les douze constats corrigés ont été refaits et jugés mérités, et **les huit brisures de mon tableau ont été rejouées une par une** : les huit chiffres se reproduisent à l'unité, et dans les quatre cas qui valent 1, le seul test rouge est celui dont le titre annonce la règle.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟡 **15** | le docblock d'`attack` était **toujours détaché** — le constat 10 n'était traité qu'aux deux tiers | remis sur `attack` |
| 🟡 **16** | **le même défaut, que la passe 1 n'avait pas vu** : le docblock de `playCard` coiffait `ANSWERING_TURN` | remis sur `playCard` |
| 🟡 **17** | *« la forteresse donne une case de portée, lue sur un Archer qui s'y tient »* était tenu par des chaînes de notation, **sans qu'aucun titre de test ne parle de portée** | deux tests neufs : `setup.test.ts` — *« GIVES them the range the rules say, and none at all without it »* — et `shelter.test.ts` — l'archer qui atteint une case de plus, avec son cas témoin et le piquier qui ne gagne rien. **Brisure : 4 rouges** |

⚠️ **Et le témoin du 17 a failli être creux** : posé sur `d4`, l'archer atteint déjà le bord du plateau, donc les deux abris répondaient pareil. Il est sur `d2`, et la raison est écrite au-dessus.

---

## ✅ Les deux règles de jeu, tranchées par l'utilisateur le 2026-12-12

La relecture avait arrêté la boucle pour les attendre. Les deux sont posées, et **l'une a demandé du code**.

### A — *« Un tir OU un sort »* — et il a fallu écrire la règle

**Ce qu'il a choisi** : s'exposer, c'est s'exposer à **tout ce qui vient de loin**, pas aux seuls sorts.

**Le code a changé.** Une forteresse arrête aussi les tirs, donc tant que l'exposition ne levait que la protection, **aucun coup ne pouvait répondre** : le rayon s'arrêtait avant la case, et le corps à corps est interdit. `coverMask` prend maintenant les unités et **ne cache pas une pièce exposée** — le mur reste, le camouflage tombe.

| | |
|---|---|
| où | `coverMask(terrain, units)` — `board/board.ts`, la seule ligne qui dit ce qui cache |
| la brisure | **1 rouge**, nommément *« lets the arrow in, where the cover used to stop it »* |
| les tests récrits | le bloc qui décrivait l'ancienne limite devient celui de la règle neuve, avec son cas témoin : **sans tir, le refus est `outOfReach`** — le rayon n'atteint même pas la case |

### B — **le pouvoir d'une pièce expose**, et le code ne bouge pas

Sa réponse, après que je lui ai décrit le Confesseur : *« ok ton explication est assez convaincante »*.

**L'argument qui a emporté la décision n'est pas « c'est un sort »** : c'est que le pouvoir **agit sur ce qui se passe dehors**. Le Confesseur libère une case **hors** de l'abri, depuis un endroit où rien ne l'atteint, et c'est un outil de mat — sans exposition il le ferait tous les tours, gratuitement, indéfiniment.

⚠️ **Ce qui était déjà écrit reste écrit**, et les deux tests qui le tenaient ont été **récrits pour dire une règle actée** : leur `describe` ne finit plus par *« to confirm »*, et leur docblock ne dit plus *« my own reading … put to the user »* mais porte sa décision, sa date et l'argument qui l'a emportée. *(Le compte rendu l'affirmait avant que ce soit fait — relecture, passe 3, majeur 21.)*

---

## Ce que la passe 3 a trouvé, et ce que j'en ai fait

**0 bloquant.** Les 17 constats des deux premières passes sont jugés traités, et le n° 9 reste écarté avec sa raison. Quatre majeurs et trois mineurs neufs, **dont aucun ne demande de recoder une règle** : quatre documents, des commentaires, et une question de jeu.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟠 **22** | **l'exposition n'atteint ni l'échec, ni le mat, ni la sanction** — un héros exposé en forteresse reste immatable, et `check.ts` justifie toujours sa soustraction par *« Whoever stands there cannot be struck »*, devenu faux | **posée à l'utilisateur, et tranchée le même jour** : l'exposition ouvre aussi l'échec, et une pièce voisine ne menace rien. `sheltering()` laisse de côté l'abri d'un exposé, le commentaire de `check.ts` est récrit. Écrit en tête de ce document |
| 🟠 **18** | la **première** section de ce compte rendu disait le contraire du code livré — elle datait d'avant la décision A | récrite, avec la phrase d'avant citée et sa date |
| 🟠 **20** | trois commentaires de `shelter.test.ts` affirmaient l'ancienne limite, dont *« no blow ever lands (measured above) »* **cinquante lignes sous le test qui mesure l'inverse** | les trois récrits : ils disent maintenant que l'abri fait **deux** choses, et quel bloc éprouve laquelle |
| 🟠 **21** | ce compte rendu affirmait que les tests de la décision B *« disent maintenant une règle actée »*, et leur `describe` finissait toujours par *« to confirm »* | le `describe` et son docblock récrits, avec la décision, sa date et l'argument. **C'est le défaut que j'ai fait deux fois dans cette story : annoncer une correction avant de l'écrire** |
| 🟡 **19** | j'annonçais **3291** branches, la mesure donne **3294** | corrigé |
| 🟡 **23** | la ligne « forteresse » du glossaire restait absolue | elle renvoie à l'exposition |
| 🟡 **24** | le critère *« un pas dans la forteresse… et il faut le dire »* n'était ni tenu ni dit | **dit** : le moteur lay **une** case par moitié de plateau, donc un pas depuis un abri en sort toujours. Écrit au-dessus du test qui marche |

---

## Ce que la passe 4 a trouvé, et ce que j'en ai fait

**0 bloquant, 0 majeur, six mineurs — quatre d'entre eux des phrases fausses, dont deux dans le moteur.** Aucune ligne de règle n'a changé.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟡 **25** | le renvoi à la charge du Guerrier désignait **§9**, et la phrase est au **§5.1** — quatre endroits, le PRD compris, qui se renvoyait donc à lui-même au mauvais endroit | corrigé aux quatre : `STORY-4.9`, ce document, `Docs/PRD.md:291` et `shelter.test.ts`. Vérifié : la phrase citée est bien à `Docs/PRD.md:555`, sous le titre `### 5.1` *(ligne 547)* ; le `§9` est *« Les classes et les couleurs »*, ligne 913 |
| 🟡 **26** | quatre chiffres du tableau des brisures ne se reproduisaient plus — **troisième récidive** de la même leçon | tout le tableau remesuré **en dernier**, et l'avertissement récrit. **Et j'ai trouvé pire en le refaisant** : une ligne cassait `activation.ts:533`, le **refus du coup**, en annonçant l'écriture du changement, qui est à la ligne **595**. Le tableau porte maintenant **douze** lignes, chacune avec le numéro de la ligne cassée |
| 🟡 **27** | `setup.ts:176` et `board-views.test.ts` donnaient encore `[3, 4]` pour le réglage courant — dont le docblock de la fonction que la story change | les deux récrits : `[3]` depuis la 4.9, et ce que `[3, 4]` donnait avant. `rules.ts` était déjà à jour |
| 🟡 **28** | *« So nothing is drawn for the rank any more »* est faux : `sheltering()` appelle toujours `pick(draws, ranks)`, et un test épingle `made: 3` | récrit dans `rules.ts` et `default.test.ts` : **le rang est toujours tiré**, la graine est mangée, et c'est le **choix** qui a disparu, pas le tirage. Le renvoi au test qui compte `made: 3` est écrit à côté |
| 🟡 **29** | un **second** garde-fou élargi sans être déclaré — `ALLOWED_FROM_CLASSES` gagne `kindOf`, `SHOOTER` et `CASTER` | déclaré en écart **1 bis**, avec la raison, et pourquoi `MELEE` est resté dehors |
| 🟡 **30** | une phrase du glossaire à quatre propositions, dont deux *« sinon »* qui justifiaient **deux règles différentes** | coupée en deux entrées : la pièce voisine d'un côté, la levée du camouflage de l'autre |

---

## Ce que la passe 5 a trouvé, et ce que j'en ai fait

**0 bloquant, 0 majeur, quatre mineurs — tous des phrases.** Aucune ligne de code n'a changé, et la relecture a reproduit les douze brisures à l'unité pour la première fois.

⚠️ **Et j'ai suivi sa remarque plutôt que son rapport** : *« plutôt que de corriger les endroits que le rapport nomme, cherche tous ceux qui parlent d'abri, de forteresse, de `protects`, de portée donnée ou de rang tiré »*. Le balayage a trouvé **trois endroits de plus** que les dix qu'elle nommait.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟡 **31** | **mon correctif du 28 a écrit deux renvois faux** : `rules.ts` nommait `packages/rules/default.test.ts`, et `default.test.ts` promettait *« the test below »* — le test est dans `match/setup.test.ts:493`, *« leaves the match its draw, so a card drawing later does not start over »* | les deux récrits avec le bon fichier **et le titre du test**, chacun avec la note de ce qu'il disait avant. **Vérifié en l'ouvrant** : `expect(match.draws).toEqual({ seed: 42, made: 3 })`. `packages/rules/default.test.ts` ne porte que deux tests, et aucun ne touche aux tirages |
| 🟡 **32** | le 28 n'était corrigé qu'à **4 endroits sur 9** | les cinq autres récrits : `match/setup.test.ts`, `Docs/PRD.md`, `Docs/commandes/README.md`, `.claude/rules/language.md` et `STORY-4.9`. **La phrase juste est partout la même** : le rang ne se **choisit** plus, le tirage a lieu et consomme la graine, et le moteur en compte toujours trois avant le premier tour |
| 🟡 **33** | **six docblocks du moteur affirmaient l'ancienne règle** — dont celui de `Terrain.protects` lui-même, et celui de `sheltering()`, qui disait *« ni échec ni mat »* trois lignes au-dessus du commentaire inverse, dans son propre corps | les six récrits, **et trois de plus trouvés au balayage** : `Board.cover()` et `coveredFrom` *(`coverage.ts`)*, qui promettaient le camouflage sans réserve, et la table des terrains du `Docs/PRD.md` §3.1. **Et le pire était un argument** : le docblock de `protects` justifiait le marché total en disant qu'un abri sans silence *« would be a turret nothing answers »* — c'est exactement la tourelle que cette story ferme. Noté comme tel à l'endroit même |
| 🟡 **34** | la ligne de statut de ce document dit encore *« passes 1 à 3 »* | **rien : c'est à la relecture, et elle me l'a écrit en toutes lettres.** Je n'y touche pas |

**Ce que j'en retiens, et c'est la leçon de la story.** Le motif est revenu **quatre fois** — 5, 20, 27, 33 — et chaque fois j'avais corrigé *les endroits nommés*. Le 31 est né de cette habitude : mon correctif du 30, fait au plus court, a écrit deux renvois faux. Ce qui a marché cette fois est le `grep` sur le **vocabulaire de la règle**, pas sur les numéros de ligne du rapport.

---

## Ce que la passe 6 a trouvé, et ce que j'en ai fait

**0 bloquant, deux majeurs, deux mineurs** — plus le 34, qui reste à la relecture. Aucune ligne de code, que de la prose. **Et le balayage a été refait sur tout le dépôt**, tests et documents compris, comme la relecture le demandait.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟠 **35** | *« Un héros dans une forteresse n'est jamais mat »* et *« la seule réponse est de raser le sol sous lui »*, **en gras, comme une règle** — `Docs/PRD.md:247` et `Docs/moteur/reference.md:191` ; et `PRD:225`, *« rien n'entre »*, faux depuis la décision A | les trois récrits **à l'endroit même**, chacun avec sa propre réserve et sa date. Le PRD dit maintenant **deux réponses, et non une** : raser le sol, ou attendre qu'il agisse — en disant laquelle ne dépend pas de lui. Et le mat d'un héros exposé n'est **toujours pas** une exception dans la règle du mat : c'est le mat ordinaire sur une case qui a cessé d'être un abri |
| 🟠 **36** | `range-up-1` documenté avec son sens d'avant la story, à **trois** endroits — `reference.md:137`, `Docs/commandes/README.md:1771` et `:1839` | les trois portent les **deux** décisions : la portée aux seuls tireurs et lanceurs, et le retrait des cases voisines. La ligne `protects` de la seconde table dit en plus qu'une forteresse **élève** |
| 🟡 **37** | septième docblock du motif — `end-of-turn.test.ts:224`, *« A hero in a fortress is not in check, so he is never mated »* | récrit, avec le renvoi au fichier qui porte l'autre moitié de la règle : *« the tests below are the quiet hero; the exposed one is `match/shelter.test.ts` »* |
| 🟡 **38** | `Docs/cartes-communes.md:214` — *« la seule réponse est de détruire le sol sous lui »* | récrit : il y en a **deux**, et le prix du Bélier tient à ce qu'il est le seul qui **ne dépende pas de l'adversaire** |
| 🟡 **34** | la ligne de statut de ce document | **rien : c'est à la relecture**, elle me l'a écrit deux fois |

**Et le balayage sur tout le dépôt en a trouvé deux de plus**, que le rapport ne nommait pas :

- `packages/engine/src/match/spell.test.ts:815` — *« Friend as well as enemy: nothing reaches in, so nothing helps either »*, sans réserve, au-dessus de six refus qui ne valent que pour une pièce **silencieuse**. La réserve est écrite, avec le renvoi à `shelter.test.ts`.
- `packages/engine/src/match/rules.ts:92` — l'argument qui a fait écarter le rang 1-2 disait *« a hero sitting in one is unstrikeable »* : vrai d'un héros qui se tait, et c'est maintenant ce qu'il dit.

**Pourquoi mon encadré de la passe 5 n'avait pas suffi**, et c'est la remarque juste de la relecture : il corrigeait *« les phrases absolues de ce paragraphe »*, et les trois phrases du 35 sont dans **trois autres paragraphes**, chacun avec sa propre date `ACTÉ`. Un lecteur du PRD cherche une date, pas un avertissement en tête de section. **Donc on corrige à l'endroit même, jamais par un chapeau.**

⚠️ **Et `.claude/settings.json` n'est pas de moi.** La relecture signale un 46ᵉ fichier modifié dans le lot : l'utilisateur y a ajouté des règles d'autorisation pendant la relecture. Je ne l'ai pas touché, et il n'entre dans aucune de mes mesures.

---

## Ce que la passe 7 a trouvé, et ce que j'en ai fait

**0 bloquant, deux majeurs, quatre mineurs.** Et le plus important de toute la story : **le 39 est le seul constat des sept passes qui touche une phrase que le JOUEUR lit.**

⚠️ **Et la relecture a relevé un écart dans ce document, qu'elle a raison de relever** : j'affirmais avoir balayé *« tout le dépôt, tests et documents compris »*. Je l'avais balayé sur le vocabulaire de **l'abri**, pas sur celui de **ce qu'un terrain donne** — et deux mots suffisaient, `à qui s'y tient` et `whoever stands on it`. La phrase était trop large, et c'est ce qui a laissé passer le 39 et le 40.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟠 **39** | **la phrase imprimée sur la Tour de guet disait la règle d'avant**, dans les deux langues et dans les deux feuilles commitées : *« qui donne 2 cases de portée à qui s'y tient »*. **Deux faussetés** : la portée ne va qu'aux tireurs et aux lanceurs, et le terrain retire les cases voisines — un piquier posé dessus ne tient **rien** | les deux modèles récrits — *« à qui tire ou lance des sorts, et empêche son occupant de frapper les cases voisines »* —, les deux feuilles régénérées, et `Docs/cartes-communes.md` récrit aux deux endroits. **Et un test neuf épingle le modèle** dans les deux langues, seul, avec le singulier et le pluriel : *« gives the reach to shooters and casters only, and takes the neighbours away — story 4.9 »* |
| 🟠 **40** | la **table des terrains du PRD** donnait encore la portée à tout le monde, aux trois lignes *(montagne, colline, §3.1)* — soixante lignes au-dessus de la décision qui dit le contraire | les trois lignes portent la réserve, **et un paragraphe ACTÉ la dit en clair** sous la table, avec la conséquence mesurée : un piquier sur une colline ne tient rien. Un terrain qui *retire* de la portée, lui, gêne tout le monde |
| 🟡 **41** | la légende du terminal, `gives N of range`, sans dire à qui — à quatre lignes de la ligne `protects` qui le dit | récrite, **et en deux phrases** : elle sépare ce qui **élève** de ce qui **gêne**, puisque les deux n'ont pas le même public. **un** test porte les deux cas — *« marks the ground with #, and says what it does »*, qui lit `range-up-1` **et** `range-down-1` — et un second ne porte que celui qui élève, dans la ligne de la montagne. *(Ce document écrivait « deux tests, un par cas », ce qui est faux — relecture, passe 8, mineur 51.)* |
| 🟡 **42** | `Docs/commandes/README.md:1769`, la ligne `blocks-sight` sans la réserve que porte sa jumelle de `reference.md` | la réserve est là |
| 🟡 **43** | l'énumération de `Rules`, annoncée complète, avait perdu `shelterRangeBonus?` — 14 sur 15 | ajouté, **et le nombre est écrit** : « quinze » |
| 🟡 **44** | le tirage du balayage écarte les abris **sans** regarder l'exposition, là où la ligne 543 pose `reaches(...)` | **pas faux aujourd'hui, et je l'écris plutôt que de le changer** : un balayage est un coup, un coup d'une case voisine n'entre jamais dans un abri, et le seul pouvoir qui balaie est celui du Guerrier, à `star 1` — donc toute pièce qu'il pourrait balayer **est** voisine. Le commentaire dit ça, et dit ce que le premier pouvoir balayant à portée 2 devra faire : sans quoi le bloquant 2 de la story 3.17 revient, une cible tirée que le coup refuse ensuite |
| 🟡 **34** | la ligne de statut de ce document | **rien : c'est à la relecture** |

**Et le balayage sur le bon vocabulaire a trouvé quatre endroits de plus** : `Docs/PRD.md:675` *(la Tour de guet dans la table des cartes)*, `Docs/architecture.md` **deux fois** — la table de l'ADR et la règle de conception *« une colline à +1 de portée vaut plus que n'importe quelle case qui inflige des dégâts »*, qui est précisément l'argument que cette story a borné —, et `.claude/rules/language.md:242`, la ligne `rangeBonus` du glossaire.

---

## Ce que la passe 8 a trouvé, et ce que j'en ai fait

**0 bloquant, 0 majeur, sept mineurs** — deuxième passe de suite sans un seul majeur. Et **six des sept étaient dans des endroits que mon balayage ne regarde pas** : un **en-tête** de fichier, une **table recopiée** dans un docblock de test, un **titre** d'entrée de glossaire.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟡 **45** | **l'en-tête du fichier qui implémente la règle** — `board/control.ts`, *« A hill gives its occupant one more square of range »*, trente lignes au-dessus de `given()` | récrit : à qui la case va, et ce que le terrain reprend en échange. Le marais, lui, gêne **tout le monde**, et c'est dit |
| 🟡 **46** | la **table des six terrains recopiée dans un docblock de `board.test.ts`** : montagne et colline sans réserve, forteresse *« no blow lands »*, et une assertion *« for whoever stands there »* | la table reste courte et **renvoie à deux paragraphes** qui disent les deux réserves en entier, plus la mention que les deux autres copies — le PRD et `architecture.md` — les portent aussi. Le commentaire de l'assertion dit que c'est **la donnée** qu'elle compare, pas ce que la donnée donne |
| 🟡 **47** | **le titre de l'entrée de glossaire que ma story a créée** : *« ce qu'une forteresse donne à qui s'y tient »*, deux lignes au-dessus de l'entrée qui dit à qui | récrit — *« à qui y tire ou y lance un sort »*. **Et j'avais touché ce fichier deux fois dans la passe d'avant**, aux lignes qui l'encadrent |
| 🟡 **48** | **le modèle neuf mentait sur un bonus NÉGATIF** : il donnait la portée *« à qui tire ou lance des sorts »* là où un marais gêne tout le monde, affirmait un retrait des voisines qui n'existe pas, et cassait le pluriel — *« -1 cases de portée »* | **deux modèles au lieu d'un** — `ground.rangeBonus` et `ground.rangeMalus` —, dans les deux langues, et le lecteur branche sur le signe. **Un test neuf épingle les quatre phrases** *(deux langues × singulier et pluriel)*. ⚠️ **C'est exactement le cas que j'avais traité dans la même passe**, à quatre fichiers de là, dans la légende du terminal : je l'ai vu là et pas ici |
| 🟡 **49** | mon commentaire du 44 citait *« line 533 »*, que **ses propres dix lignes avaient périmée** — c'est le constat 31 refait | **plus aucun numéro de ligne** : il nomme *« the refusal in `attack()` »*. Et la leçon est écrite dans le commentaire, pour le suivant |
| 🟡 **50** | ma panne future était nommée **à l'envers**, et `Docs/interface.md` était laissé sans un mot | **l'envers est corrigé** : ce filtre est strictement **plus** restrictif que le refus, donc il ne peut jamais tirer une cible refusée — ce qu'il peut faire est **écarter en silence une cible exposée légale**. Et `Docs/interface.md` le dit maintenant, à l'endroit où il promettait l'inverse |
| 🟡 **51** | ce document écrivait *« deux tests l'épinglent, un par cas »* | corrigé : **un** test porte les deux cas, le second n'en porte qu'un |

**Et le balayage sur les en-têtes, les titres et les tables a trouvé un endroit de plus** : `.claude/rules/language.md:159`, l'entrée **montagne**, *« une forêt qui donne en plus une case de portée »*.

**Ce que je retiens de la passe 8.** Mon balayage cherche des **phrases**, et il ne lit pas les endroits qu'on ne relit jamais : les en-têtes de fichier, les titres d'entrée, les tables recopiées dans un commentaire. Trois des sept y étaient. Et le 48 dit autre chose, de pire : **j'ai traité ce cas exact dans la même passe, à quatre fichiers de distance**, sans voir que le second modèle avait le même défaut.

⚠️ **J'ai modifié `Docs/interface.md`**, qui appartient à la session voisine. Deux lignes ajoutées, sur un fichier par ailleurs propre dans l'arbre de travail, et c'est une conséquence du moteur de cette story que la relecture demandait d'écrire ou d'écarter. **Signalé à l'utilisateur en rendant la main** : si l'autre session doit en être seule maîtresse, les deux lignes sont à reprendre chez elle.

---

## Ce que la passe 9 a trouvé, et ce que j'en ai fait

**0 bloquant, 0 majeur, trois mineurs** — troisième passe de suite sans majeur.

| | Ce qui était en faute | Ce que j'ai fait |
|---|---|---|
| 🟡 **52** | `match/activation.test.ts` — le docblock du `describe('a fortress')` affirmait *« no blow lands on its holder »* et *« Total shelter against total passivity »*, **sans réserve**, dans le fichier de test de `activation.ts`, **que je n'avais jamais ouvert de toute la story** | la réserve est écrite, avec ce que les blocs du dessous tiennent vraiment *(le coup d'une case voisine, qui n'entre jamais)* et le renvoi à `match/shelter.test.ts` pour l'autre moitié |
| 🟡 **53** | **trois des douze numéros du tableau des brisures périmés par mon propre correctif de la passe 8** — l'en-tête de `control.ts` ayant gagné deux lignes. **Cinquième récidive** : 14, 19, 26, 49, 53 | **j'ai pris la seconde voie que la relecture proposait : il n'y a plus un seul numéro de ligne dans ce tableau.** Chaque brisure nomme la fonction et **le texte qu'on remplace** — ce que fait déjà le script qui les mesure, qui remplace une chaîne et non une ligne. Un nom ne bouge pas quand un en-tête gagne deux lignes. Les douze sont remesurées, elles se reproduisent toutes |
| 🟡 **54** | `board/board.test.ts` — *« what it gives whoever stands there »*, **la jumelle de la phrase que j'avais corrigée dans le même fichier** à la passe 8 ; et `Docs/cartes-communes.md:196` en appui | les deux récrites. Le commentaire dit que ces assertions comparent **la donnée**, pas ce que la donnée donne |

**Pourquoi le 53 revenait cinq fois, et pourquoi c'est fini.** Le défaut n'était pas la négligence : c'était la **forme** du tableau. Un numéro de ligne est une référence qui se périme en silence, et ce sont **mes corrections de la passe en cours** qui la périmaient — donc la remesure, même faite de bonne foi, arrivait toujours avant le dernier décalage. Un nom n'a pas ce problème. C'est la même leçon que le constat 49, appliquée au document au lieu du commentaire.

**Et le 52 dit la chose que je n'ai pas réussi à automatiser** : mon balayage cherche dans les fichiers que la story touche et dans ceux que le vocabulaire désigne. `activation.test.ts` n'est ni l'un ni l'autre — c'est le fichier de test **du fichier** que la story modifie le plus. Trois constats de cette famille, aux passes 8 et 9 : `board.test.ts`, `end-of-turn.test.ts`, `activation.test.ts`.

---

## Ce sur quoi je demande à la relecture d'insister

1. **L'échec qui voit l'exposition** *(majeur 22, tranché le 2026-12-12)*. C'est la correction la plus récente et la moins reposée : `sheltering()` écarte l'abri d'un exposé, et `controlOfSide` retire les cases abritées **voisines** de la pièce qui les tiendrait. Les deux moitiés se compensent, et je n'ai pas de preuve qu'elles ne s'annulent nulle part ailleurs.
2. **`shootsOrCasts` a deux lectures** — la classe pour un héros, la portée imprimée pour une créature. C'est laid, c'est assumé, et c'est écrit dans le code avec la date où ça cessera d'être exact.
3. **`exposedByCasting` lit la case du héros sur le plateau que la carte a TROUVÉ**, pas sur celui qu'elle laisse. Je crois que c'est juste — une carte qui téléporte le héros ne doit pas changer qui est exposé — mais je n'ai pas de test qui le prouve, et je n'ai pas trouvé de carte du dépôt qui déplace son propre héros et vise ailleurs.
4. **Un frappeur sur une colline ne tient plus rien.** C'est la règle demandée, mais la colline est une donnée d'essai : si une carte en pose une un jour, elle rendra ce terrain hostile à la moitié des pièces.

---

## Ce qui n'a pas été fait

- **Les catégories sur les 39 cartes** — c'est la story 4.10, et la 4.9 ne touche à aucune carte.
- **La catapulte et le trébuchet** — des cartes à écrire, le moteur sait déjà raser une forteresse.
