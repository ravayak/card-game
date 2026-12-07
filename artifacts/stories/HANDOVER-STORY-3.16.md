# Compte rendu — STORY 3.16 · Un terrain porte son nom

## Statut : ✅ **DONE** — relecture close le 2026-10-13

*Écrit le 2026-10-12 à la fin du développement, **repris le 2026-10-13** après la relecture : **les treize constats sont traités**, et deux décisions de plus ont été prises. Le détail est dans la section « Ce que la relecture a trouvé ». Rien n'est commité, rien n'est staged.*

## ⚠️ Ce qui reste ouvert

**Rien.** Les trois prix sont tranchés par l'utilisateur le 2026-10-12 — Animation 6 blancs, Incendie 1 rouge, Bélier 4 gris — et les **cinq décisions qui lui étaient attribuées** lui ont été relues une par une le même jour : il les a toutes confirmées. ⚠️ Le Bélier reste le prix le plus délicat du jeu *(il ouvre un mat)*, et c'est en jouant qu'on le saura.

## En une phrase

Un terrain **porte son nom**, une carte peut dire de quel terrain elle parle, et le moteur ne fait que comparer deux mots — ce qui débloque d'un coup le Bélier, l'Incendie et l'Animation.

## Les décisions prises pendant la discussion

| | La décision | Qui | Ce qu'elle a changé |
|---|---|---|---|
| **1** | **le terrain porte son nom**, plutôt que chaque carte décrive les propriétés qu'elle vise | toi, le 2026-10-11 | une définition en un seul endroit. L'autre lecture ne tient pas à dix cartes : si un incendie oublie d'écrire *« et aucun bonus de portée »*, il brûle aussi les montagnes |
| **2** | **un mot neuf au moteur : `raise`** | toi, le 2026-10-12 | un bois où quelqu'un se tient **reste intact**. La réparation sans toucher au moteur — inverser l'ordre des deux effets — l'aurait détruit sans que rien ne s'en lève, et aurait retiré au passage l'abri de l'ennemi qui s'y cache |
| **3** | **trois cartes au lieu de deux**, et l'Animation à 6 blancs sur une étoile de portée 1 | toi, le 2026-10-12 | le Bélier entre en même temps que l'Incendie, donc les deux prix sont posés tout de suite |
| **4** | **l'Incendie est rouge** | toi, le 2026-10-12 | **le rouge entre dans les réglages.** Je l'avais proposé en blanc pour éviter d'ouvrir la couleur ; brûler *est* le verbe du rouge (PRD §9) |
| **5** | **un effet qui ne trouve rien le dit** — un événement neuf, `noSquareToTouch`, **pour `summon`, `ground` et `raise` d'un coup** | toi, le 2026-10-12, après la relecture | un cristal ne disparaît plus en silence. Le trou était **hérité de la 3.11** pour `summon` et `ground`, mais la promesse était celle de cette story |

### Ce que la relecture a trouvé, et ce que c'est devenu

**Treize constats : 5 majeurs, 8 mineurs. Les treize sont traités.** Le rapport est [REVIEW-STORY-3.16](./REVIEW-STORY-3.16.md).

| | Le constat | Ce qui a été fait |
|---|---|---|
| **1** 🟠 | le garde-fou de l'ADR-05 ne couvrait **que le plateau** : trois vraies règles pouvaient lire le nom sans qu'un test bronche | un garde-fou neuf à la racine du moteur, **`src/terrain-names.test.ts`**, à côté de `dependencies.test.ts` — la même position deux fois, nommée et anonyme, et **tout** ce que le moteur en calcule comparé. Les trois lignes du relecteur ont été recassées : les trois font échouer un test |
| **2** 🟠 | le validateur promettait *« not a word »* et ne vérifiait qu'une chaîne non vide — `"dark wood"` passait et produisait une position illisible | une seule question, **`isTerrainName`**, posée par les trois qui la vérifient : la notation, le validateur, et `assertRules`. **`rules.shelterName` était validé par personne**, il l'est |
| **3** 🟠 | un test promis par la story n'existait pas, et l'écart n'était pas déclaré | **décision 5** ci-dessus : l'événement neuf, le test promis, et les deux autres effets avec |
| **4** 🟠 | un titre de test promettait ce qu'il ne prouvait pas, et aucun test du moteur ne disait ce que `rules.shelterName` fait | `match/setup.test.ts` dit maintenant que la forteresse posée porte le mot des réglages, et qu'elle est **anonyme sans lui**. Le titre de `generic.test.ts` dit ce qu'il fait |
| **5** 🟠 | reformatage non déclaré de `generic.json` | déclaré dans les écarts |
| **6** 🟡 | deux commentaires orphelins | remis sur la fonction qu'ils décrivent |
| **7** 🟡 | le nom du terrain n'arrivait jamais à l'écran du terminal | `groundWords` dit le nom **en premier**, et `protects` — une forteresse ne s'affiche plus *« bare ground »* |
| **8** 🟡 | la casse n'était décidée nulle part | **tranché : lettre pour lettre.** `Wood` n'est pas `wood`, comme `White` ne serait pas `white`. Écrit dans la source et tenu par un test |
| **9** 🟡 | l'illustration centrale de la story ne marchait pas | corrigée |
| **10** 🟡 | la story comptait `raise` comme le treizième effet | c'est le **quatorzième** |
| **11** 🟡 | `wood` écrit en clair dans un message d'erreur du moteur | remplacé par le trou `<word>`. **Plus un seul nom de terrain en clair** dans `packages/engine`, hors commentaires |
| **12** 🟡 | quatre lignes employaient *« aller-retour »* | réécrites |
| **13** 🟡 | cinq décisions attribuées à l'utilisateur, invérifiables | **relues une par une et confirmées** le 2026-10-12 |

## Les fichiers livrés

### Le moteur — ce qui est neuf

| Le fichier | Ce qui change |
|---|---|
| `board/board.ts` | **`Terrain.name`** — facultatif : un terrain sans nom est anonyme, et aucune carte qui nomme un terrain ne le touche |
| `board/notation.ts` | le mot **`name-wood`**, lu et réécrit. Il vient **en premier** dans une position, et il est **clé** *(`name-wood`)* et non nu *(`wood`)* |
| `cards/target.ts` | **`Target.name`** — de quel terrain une carte parle ; la comparaison se fait dans `allows`, en une ligne |
| `cards/effect.ts` | l'effet **`raise`** · **`Zone.name`** · **`Ground.name`** *(comment s'appellera le terrain qu'une carte pose)* |
| `match/spell.ts` | le cas `RAISE`, et l'aide **`withoutGround`** — ce que « retirer le terrain d'une case » veut dire, partagé avec `raze` au lieu d'être écrit deux fois |
| `match/rules.ts` · `match/setup.ts` | **`rules.shelterName`** : comment s'appellent les deux forteresses que le moteur pose. **Le mot vient des réglages**, jamais d'une constante du code |
| `cards/problems.ts` | **`namedGroundOf`** — un nom sans `hasGround` est refusé, sur un choix comme sur une zone ; le cas `RAISE`, qui exige **les deux** conditions |
| `cards/index.ts` | l'export |

**Et ce que la relecture a ajouté, le 2026-10-13** :

| Le fichier | Ce qui change |
|---|---|
| `match/event.ts` · `match/text.ts` | **`noSquareToTouch`** — `does`, `square` : l'effet n'a trouvé aucune case à toucher |
| `match/spell.ts` | les trois effets le disent — `summon`, `ground`, `raise` |
| `board/notation.ts` | **`isTerrainName`** exporté : la forme d'un nom, posée une fois et demandée par les trois qui la vérifient |
| `match/rules.ts` | `assertRules` valide **`shelterName`**, qu'il ignorait |
| `scripts/saved-match.ts` | la légende du terminal dit le **nom** du terrain, et qu'une forteresse abrite |
| **`src/terrain-names.test.ts`** *(neuf)* | le garde-fou de l'ADR-05, **à la racine du moteur** à côté de `dependencies.test.ts` : ce qu'il garde n'est pas un module, c'est l'absence d'une dépendance **entre** `board/` et `match/` |

**Et les tests, un par fichier qu'ils jugent** *(c'est le défaut 10 de la relecture 3.11 : le test est à côté de ce qu'il teste)* : `board/notation.test.ts` *(le mot lu et réécrit)* · `board/board.test.ts` *(**le garde-fou de l'ADR-05** : un nom ne change aucune règle)* · `cards/target.test.ts` *(la comparaison)* · `cards/problems.test.ts` *(les refus)* · `match/spell.test.ts` *(`raise` joué)* · `packages/cards/classes.test.ts` et `generic.test.ts` *(les trois **vraies** cartes, lues depuis leurs fichiers)*.

### Les cartes, et les réglages

| Le fichier | Ce qui change |
|---|---|
| `packages/cards/generic.json` | **Bélier** `ram`, 4 gris — détruit une forteresse, et elle seule |
| `packages/cards/mage.json` | **Incendie** `wildfire`, 1 rouge — détruit un bois. **La première carte rouge du jeu** |
| `packages/cards/druid.json` | **Animation** `awaken`, 6 blancs — lève en créature chaque bois libre autour. Et **Bois dur et Futaie plantent maintenant des `wood`** : sans ce mot, ni l'Incendie ni l'Animation ne les trouveraient |
| `packages/rules/default.json` | **le rouge entre** dans `colors` · **`shelterName: "fortress"`** |
| `simulation/cards.json` | les trois cartes, pour qu'une partie du terminal puisse les distribuer |

### La documentation

| Le fichier | Ce qui change |
|---|---|
| `Docs/moteur/reference.md` | §2 — le mot `name-wood` et pourquoi il est clé ; §6 — `raise`, `name` sur un choix, sur une zone et sur un `ground` ; §8 — **quatorze** effets |
| `.claude/rules/language.md` | les mots neufs, dans le même commit |
| `Docs/cartes-communes.md` | le **Bélier**, et pourquoi il est cher |
| `Docs/classes.md` | l'**Incendie** et le Mage rouge · deux questions ouvertes closes : la zone de l'Animation, et la dette du kit blanc du Druide, qui est payée |
| `Docs/commandes.md` | le message d'erreur du vocabulaire du terrain, qui a gagné un mot |

## Les mesures, prises en dernier le 2026-10-13

| La commande | Avant *(commit `5a9ae21`)* | Après |
|---|---|---|
| `npm test` | 1645 tests, 40 fichiers | **1697 tests, 41 fichiers** — soit **+52** |
| `npm run coverage` | 100 % | **100 %** — 3062 instructions · 2079 branches · 458 fonctions · 2637 lignes |
| `npm run typecheck` | 0 | **0** |
| `npm run typecheck:engine` | 0 | **0** |
| `npm run check-cards` | 5 fichiers, 32 cartes | **5 fichiers, 35 cartes** — generic **17**, hunter 6, mage **7**, priest 1, druid **4** |

**La deuxième passe a ajouté 15 tests et un fichier.** Les chiffres de la première *(1682 tests, 40 fichiers, 3045 instructions)* sont périmés et remplacés ici.

Les tests sont comptés avec `npx vitest run --reporter=json`, pas avec `grep`. Par fichier : `match/spell.test.ts` **114**, `board/notation.test.ts` **88**, `board/board.test.ts` **80**, `cards/problems.test.ts` **78**, `packages/cards/generic.test.ts` **58**, `match/setup.test.ts` **44**, `cards/target.test.ts` **37**, `packages/cards/classes.test.ts` **37**, `match/rules.test.ts` **12**, **`src/terrain-names.test.ts` 5** *(le fichier neuf)*.

## Casser le code exprès, pour voir si un test s'en aperçoit

**Vingt-deux lignes cassées, une par une. Les vingt-deux font échouer un test** — un test, pas le compilateur. Treize à la première passe, **neuf de plus à la seconde**, plus les trois du relecteur rejouées.

Une à la fois : on l'applique, on lance toute la suite, on remet le fichier depuis une copie de référence prise sur un arbre **vérifié vert**. Les fichiers ont été confrontés à la copie à la fin : tous identiques.

| La ligne cassée | Tests qui échouent |
|---|---|
| le nom du terrain n'est **jamais comparé** | 15 |
| la carte touche **tout sauf** le terrain qu'elle nomme | 16 |
| le nom n'est **pas réécrit** dans une position | 3 |
| le nom n'est **pas relu** d'une position | 13 |
| une carte qui plante un bois **ne le nomme pas** | 2 |
| les forteresses de l'installation **restent anonymes** | 2 |
| `raise` **ne dit pas** que le terrain s'en va | 2 |
| `raise` pose l'arbre et **laisse le terrain** | 4 |
| `raise` **n'exige plus** une case libre | 1 |
| `raise` **n'exige plus** une case qui porte du terrain | 1 |
| un **choix** peut nommer un terrain sans en exiger un | 2 |
| une **zone** peut nommer un terrain sans en exiger un | 1 |
| **une règle du moteur se met à lire le nom** — l'ADR-05 cassé exprès | 1 |

### Les neuf de la deuxième passe, le 2026-10-13

| La ligne cassée | Tests qui échouent |
|---|---|
| `summon` **ne dit plus** qu'il n'a rien trouvé | 1 |
| `ground` **ne dit plus** qu'il n'a rien trouvé | 1 |
| `raise` **ne dit plus** qu'il n'a rien trouvé | 2 |
| l'événement **ment** sur l'effet qui n'a rien trouvé | 3 |
| le validateur accepte un nom que la notation refuse — terrain **posé** | 1 |
| le validateur accepte un nom que la notation refuse — terrain **visé** | 2 |
| les réglages acceptent un nom de forteresse **illisible** | 1 |
| la légende du terminal **ne dit plus le nom** | 1 |
| la légende ne dit plus qu'une forteresse **abrite** | 1 |

### Et les trois du relecteur, rejouées

Les trois vraies règles qu'il avait cassées sans qu'un test bronche. Avec le garde-fou neuf :

| La règle cassée | Avant | Après |
|---|---|---|
| `board/control.ts` — la portée que donne une case dépend du nom | **0** | **1** |
| `match/in-force.ts` — une forteresse nommée n'est plus conquise | **0** | **1** |
| `match/activation.ts` — on frappe dans une forteresse nommée | **0** | **8** |

### Le garde-fou de la story, et pourquoi il a changé de place

Le piège que la story nomme en premier est : *« si une seule règle du moteur se met à lire le nom, l'ADR-05 tombe »*. Les vingt et une autres lignes cassées ne le montrent pas — elles cassent ce que le nom **fait**, pas ce qu'il ne doit **pas** faire.

Alors j'ai fait lire le nom à une vraie règle : `sightMask`, qui dit ce qui arrête un rayon, ne l'arrête plus si le terrain s'appelle `wood`. Un test échouait.

⛔ **Et ça ne suffisait pas, c'est le majeur 1 de la relecture.** Mon garde-fou vivait dans `board/board.test.ts` et n'interrogeait que **le plateau** : `blocksMovement`, `blocksSight`, `cover`, `sheltering`, `occupied`, `moveCost`, `rangeBonus`. Rien de `match/`. Le relecteur a cassé **trois vraies règles** — la portée qu'une case donne, la conquête d'une forteresse, le coup qu'on porte dedans — et **aucun test n'a bronché**.

Le garde-fou vit maintenant **à la racine du moteur**, [`src/terrain-names.test.ts`](../../packages/engine/src/terrain-names.test.ts), à côté de `dependencies.test.ts` — parce que ce qu'il garde n'est pas un module : c'est l'**absence d'une dépendance entre `board/` et `match/`**. Il joue la même position deux fois, nommée et anonyme, et compare **tout** ce que le moteur en tire : le plateau en vigueur rendu en texte, le contrôle des deux camps, l'échec, les cases de fuite, l'acculé, et deux coups portés. Les trois lignes du relecteur font maintenant échouer un test.

**Et j'ai relu le code à la main par-dessus** : le nom d'un terrain n'est lu qu'à **trois** endroits, tous hors des règles — une ligne de `cards/target.ts` qui compare, le validateur dans `cards/problems.ts`, et la notation qui l'écrit et le relit.

## Ce que j'ai vérifié moi-même, et comment

- **Les trois cartes sont jouées depuis leurs fichiers**, pas depuis des copies écrites dans un test — c'est le bloquant de la relecture 3.11, et le critère de fin de cette story. `packages/cards/classes.test.ts` lit `mage.json` et `druid.json`, `packages/cards/generic.test.ts` lit `generic.json`.
- **Le test qui justifie toute la story** : l'Incendie **refuse** la montagne et la forteresse voisines, le Bélier **refuse** le bois voisin. Chacun ne touche que le terrain qu'il nomme.
- **Un terrain sans nom n'est touché par personne.** Tous les terrains écrits avant cette story sont anonymes, et ils le restent : un `e4:blocks-sight` est refusé par les deux cartes.
- **Un nom que le jeu n'a jamais vu ne trouve rien** — le moteur ne tient aucune liste, il compare.
- **Le bois où quelqu'un se tient reste intact** après une Animation, avec son abri. C'est la décision du 2026-10-12, et c'est le test qui la tient.
- **Les deux cartes du Druide se rejoignent** : Bois dur plante un terrain qui **dit** qu'il est un bois, donc l'Animation le retrouve. Sans ce mot, le kit ne marchait pas avec lui-même.
- **Joué à la main dans le terminal, pas seulement en test** : une Futaie plante huit bois nommés, puis une Animation en lève cinq autour de `c3` — cinq arbres numérotés, inertes, 1 d'armure, et les trois bois hors de la zone restent debout.
- **Écrire une position puis la relire rend la même ligne** : `c3:name-fortress+protects a4:name-wood+blocks-sight d4:cost-2`, le nom en premier.
- **La faute de frappe est toujours attrapée** : `a4:block-sight` reste une erreur, et ne devient pas en silence un terrain appelé « block-sight ». C'est pour ça que le mot est **clé** et pas nu.
- **Le nom n'entre dans aucune règle du moteur**, vérifié trois fois : en relisant le code, en faisant lire le nom à une règle du plateau, **et** — après la relecture — en recassant les trois règles de `match/` et `board/control.ts` que le relecteur avait trouvées muettes. Les trois font maintenant échouer un test.
- **Un effet qui ne trouve rien le dit, et les trois le disent pareil.** Joué sur les trois : l'Animation sur un bois occupé, un `summon` et un `ground` sur un carré de neuf cases toutes prises. Trois fois `cardPlayed`, `crystalsSpent`, `noSquareToTouch`, et rien ne bouge sur le plateau.
- **`"dark wood"` est refusé des trois côtés** — la carte qui pose, la carte qui vise, et `rules.shelterName`. Essayé de bout en bout : avant, la carte passait `check-cards` et produisait une position que `parsePosition` refusait.
- **La légende du terminal distingue les trois terrains**, lue pour de vrai : *« a wood, stops shots »*, *« a mountain, … gives 1 of range »*, *« a fortress, nobody is struck here »*. Avant, les trois donnaient la même ligne et la forteresse s'affichait *« bare ground »*.

## Ce que je demandais au relecteur — et ce qu'il a trouvé

| Ce que je soulignais | Ce que la relecture en a fait |
|---|---|
| **1** le nom entre-t-il dans une règle du moteur ? *« À vérifier qu'il n'y en a pas un deuxième »* | **le majeur 1, et j'avais tort de me rassurer** : mon garde-fou n'interrogeait que le plateau. Le relecteur a cassé **trois** vraies règles de `board/control.ts`, `match/in-force.ts` et `match/activation.ts`, et aucun test n'a bronché. Réparé par un garde-fou à la racine du moteur |
| **2** `raise` émet `razed` puis `summoned`, et neuf arrivées d'un coup ne sont jouées par aucun test | **vu et validé** : le relecteur a lu les deux phrases à la suite dans le terminal et les a trouvées justes. La grosse vague reste non jouée — c'est dans *« ce qui n'a pas été fait »* |
| **3** le test que j'ai dû remplacer, celui déclaré impossible — *« est-ce une preuve suffisante ? »* | **oui pour celui-là. Mais il en manquait un autre**, que la story promettait et que je n'avais pas déclaré : l'Animation sur une zone vide. C'est le majeur 3, et il a donné la décision 5 |
| **4** l'ordre des mots dans une position | **rien à signaler** |
| **5** le rouge entre dans les réglages par défaut | **validé** : le PRD nomme déjà les cinq couleurs, la condition du 2026-10-04 est remplie, et le PRD n'avait rien à apprendre |

## Ce que je demande au relecteur de regarder en premier — deuxième passe

1. **`raze` et `armor` restent muets quand leur zone ne trouve rien**, là où les trois autres parlent maintenant. C'est ce que la décision 5 demandait — trois effets nommés —, mais le trou est **exactement le même** pour ces deux-là, et le silence de `armor` avait été **décidé exprès à la 3.11**. Le moteur répond donc encore de deux façons à la même question. **C'est à trancher, et ce n'est pas tranché.**
2. **Le garde-fou de l'ADR-05 compare deux positions entières.** C'est fort — il attrape les trois lignes que la relecture avait cassées —, mais il ne lit que ce qu'il sait demander. **Y a-t-il une règle du moteur qu'il ne touche pas ?**
3. **Neuf arrivées dans la même vague** quand une Animation part : le garde-fou de l'ADR-19 ne s'y oppose pas, et aucun test ne l'a joué. Inchangé depuis la première passe.
4. **`noSquareToTouch` porte `does`**, donc l'écran saura *quel* effet n'a rien trouvé — mais un sort à deux effets dont le premier trouve et le second non rendra les deux séries d'événements mêlées. Personne ne l'a joué.

## Les écarts par rapport à la story

| L'écart | Pourquoi |
|---|---|
| **le mot de la notation est `name-wood`, pas `wood`** | la story écrivait `a4:wood+blocks-sight` — ligne corrigée le 2026-10-13, elle était restée après les deux autres. Un mot nu ferait de **tout mot inconnu un nom de terrain**, et `block-sight` tapé avec une lettre en moins deviendrait un terrain appelé « block-sight » au lieu de l'erreur qu'il est. Le fichier garde cette erreur exprès, et elle vaut plus que deux caractères |
| **`Ground.name` ajouté**, dont la story ne parlait pas | sans lui, les bois que **le Druide plante lui-même** sont anonymes, et ni l'Incendie ni l'Animation ne les trouvent. Le kit ne marchait pas avec lui-même. Trouvé en écrivant les cartes, pas en lisant la story |
| **`rules.shelterName` ajouté** | la story disait que les deux forteresses de l'installation devaient être nommées, sans dire d'où le mot viendrait. Écrit en constante dans le code, il aurait été le premier nom de terrain que le moteur connaît par cœur, et l'ADR-05 tombait le premier jour |
| **un test de la story est impossible et a été remplacé** | *« `raise` sur une case où l'invocation ne passe pas »* : le validateur rend ce cas inatteignable. Remplacé par le refus du validateur, qui est la vraie garantie. Écrit dans la story à l'endroit du test |
| **`withoutGround` extrait de `raze`** | `raise` et `raze` retirent le terrain de la même façon — révélation d'un Mur de force comprise. Deux copies auraient divergé |
| **`packages/cards/generic.json` entièrement reformaté** *(déclaré le 2026-10-13, après la relecture)* | les seize cartes passent de la forme compacte à la forme développée : 230 lignes de différence pour une carte de 25. Les quatre autres fichiers de cartes étaient déjà dans ce style, donc ça uniformise — mais ça **enterre le Bélier dans une réécriture**, et c'est exactement ce qui rend une relecture coûteuse. J'aurais dû le dire, ou ne pas le faire |

## Ce qui n'a pas été fait

- **Les autres cartes de la famille** : l'assèchement d'un marais, un incendie par classe. La story livre le mécanisme et **trois** cartes ; le reste est du dessin de cartes.
- **Les autres cartes rouges du Mage** — le mur de flammes, la boule de feu. `Docs/classes.md` les annonce, aucune n'est écrite.
- **Une créature qui redevient un terrain.** L'inverse de `raise` n'existe sur aucune carte.
- **Une réaction déclenchée par une Animation.** Neuf arrivées dans la même vague : le garde-fou de l'ADR-19 ne s'y oppose pas — ce sont neuf arrivées réelles, pas un enchaînement — mais rien ne l'a joué.
- **Le plafond d'unités.** Il n'est lu qu'à l'installation, donc neuf créatures d'un coup ne le rencontrent jamais. L'étendre au cours de la partie serait une story à part.
- **`raze` et `armor` qui ne trouvent rien.** La décision 5 nomme trois effets et je m'y suis tenu. Les deux autres ont le même trou, et le silence de `armor` avait été décidé exprès à la 3.11 : le revenir est une décision, pas une correction.
- **Deux effets dans un sort dont un seul trouve quelque chose.** `noSquareToTouch` porte `does`, donc l'écran peut les distinguer — mais personne ne l'a joué.
