# STORY 1.9 — Une batterie de mats, chacun avec une position presque identique qui n'en est pas un

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [`Docs/PRD.md`](../Docs/PRD.md) §4.2 (case fermée), **§4.3 (échec et mat)**, §4.4 (acculé), **§4.5** et **§5.2** (les deux positions de référence).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — le 2026-09-12, sur accord de l'utilisateur, après deux passages de relecture

## Ce qu'on teste, et c'est bien le mat

**Mat = le héros est en échec, et aucune de ses cases voisines n'est ouverte.** Rien d'autre.

Au tour de l'attaquant, le défenseur est **passif** : ce n'est pas à lui de jouer, il ne bloque pas, il ne tue pas, il ne joue aucune carte. Le mat se lit donc **sur la position**, comme aux échecs — et le moteur sait déjà le faire, depuis la story 1.8. *(`Docs/PRD.md` §4.3, encadré du 2026-09-12.)*

La seule chose qui pourra un jour lui rendre une option à cet instant est un **sort réactif**, joué plus tôt à son propre tour et déclenché par l'attaque. C'est ce que ce jeu ajoutera aux échecs, et c'est l'Epic 3. **Sans sort réactif, notre mat est celui des échecs**, et c'est celui-là qu'on éprouve ici.

*(J'avais proposé d'appeler ces positions `sealed` plutôt que `mate`, en croyant à tort que le moteur ne pouvait pas prononcer le mat. C'était faux. Le mot est **`mate`**.)*

## L'objectif

Deux positions de référence ne suffisent pas à éprouver la géométrie de la victoire. On en écrit **dix**.

**Et chaque mat vient avec une seconde position : la même, avec UNE SEULE chose de changée, qui n'est plus un mat.** Elles vont toujours par deux — un mat, et le presque-mat qui lui ressemble.

*(« Une seule chose », et pas « une pièce déplacée d'une case » : sur les neuf couples, cinq déplacent bien une pièce d'une case, mais un **retire** une garde, un change la **portée**, un l'**orientation**, un le **propriétaire du terrain**. Ce qui compte est qu'il n'y ait **qu'une** différence.)*

> **Pourquoi les écrire par deux.** Une batterie qui ne montre que des mats ne prouve pas qu'on sait les **reconnaître**. Elle passerait encore si `escapesOf` ne rendait jamais aucune case. La seconde position de chaque paire interdit ça, une paire à la fois.

## Un exemple, pour fixer les idées

Le mat de `Docs/PRD.md` §4.5. Héros du camp haut en **h5**, mêlée du camp bas en **f5**, archer du camp bas en **h2** (rayon droit, portée 4, vers le nord) :

```
    a  b  c  d  e  f  g  h
 6  .  .  .  .  .  .  ×  ×      × = case fermée pour le héros
 5  .  .  .  .  .  M  ×  ♚      M = mêlée · A = archer
 4  .  .  .  .  .  .  ×  ×
 3  .  .  .  .  .  .  .  .
 2  .  .  .  .  .  .  .  A
```

La mêlée en f5 ferme g4, g5, g6. L'archer en h2 fait quatre pas au nord : h3, h4, **h5** — c'est l'échec — et **h6**, parce qu'on retire le héros du plateau avant de calculer ses cases de fuite, sinon il bloquerait lui-même le rayon qui le vise. Cinq voisines, cinq fermées : **mat**.

**Maintenant la seconde position : l'archer recule d'une case, en h1.** Ses quatre pas font alors h2, h3, h4, h5 : il s'arrête sur le héros, et **h6 est hors de portée**. Le héros sort par h6. *(`Docs/PRD.md` §4.5 explique déjà ce couple, sous le titre « Pourquoi h2 et pas h1 ». Cette story en fait un test, et fait la même chose neuf fois de plus.)*

## Ce qu'on construit

**Un seul fichier, et pas une ligne de code de production :** `packages/engine/src/board/mate-positions.test.ts`.

Il porte une table de dix entrées. Chaque entrée a cinq champs :

> **Le code en a finalement huit** *(ajouté le 2026-09-12, après relecture)* : `mate` s'appelle `position`, `almost` s'appelle `nearMiss` et regroupe la position et ce qu'elle rouvre, et trois champs se sont ajoutés — `inCheck`, `escapesLeft`, `stillInCheck`. Ce sont eux qui écrivent la réponse attendue en clair au lieu de la laisser deviner ; les cinq d'origine ne suffisaient pas pour les entrées qui **ne sont pas** des mats.

| Champ | Ce que c'est |
|---|---|
| `what` | ce que cette entrée éprouve, **et qu'aucune autre n'éprouve** |
| `mate` | la position, écrite en notation de la story 1.5 |
| `hero` | la case du héros |
| `almost` | la **même** position, avec **une seule** chose de changée — ce n'est plus un mat |
| `reopens` | la **liste exacte** des cases qui se rouvrent dans `almost` |

Et deux vérifications par entrée :

- sur `mate` : le héros est en échec **et** `escapesOf` ne rend aucune case ;
- sur `almost` : `escapesOf` rend **exactement** `reopens` — pas « au moins une case », pas « pas vide ».

> **Pourquoi la liste exacte, et pas « il reste une case de fuite ».** Supposons que je me trompe en écrivant `almost`, et qu'au lieu de rouvrir la seule case h6 elle en rouvre trois. Un test qui demande seulement « il reste au moins une case de fuite » passe au vert : mon erreur ne se voit jamais. En exigeant la liste exacte, le test tombe et je dois relire ce que j'ai écrit.

## Les dix positions

**Elles sont déjà construites et vérifiées** — j'ai lancé les vingt positions avant d'écrire cette table, et la colonne de droite est ce que le moteur répond réellement aujourd'hui, pas ce que j'espère.

Le héros est **toujours du camp haut**, les unités adverses du camp bas.

| # | Ce que ça éprouve | Le mat, puis la seule chose qui change | Les cases que la seconde rouvre |
|---|---|---|---|
| **1** | `Docs/PRD.md` **§4.5** — le mat en deux unités, au bord | `h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n`<br>**puis** : l'archer recule en **h1** | **h6** |
| **2** | `Docs/PRD.md` **§5.2** — la dernière case est fermée par **sa propre garde** | `h5:hero@upper g5:g1@upper h6:g2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1`<br>**puis** : la garde de **h6** s'en va | **h6** |
| **3** | **Au coin** — a1 n'a que trois voisines, et **une seule unité suffit** | `a1:hero@upper b2:melee@lower/star:1`<br>**puis** : la mêlée passe en **c3** | **a2, b1** *(et il n'est même plus en échec)* |
| **4** | **Au centre** — d4 a huit voisines, **deux unités n'y suffisent pas** | `d4:hero@upper c3:m1@lower/star:1 e5:m2@lower/star:1`<br>*(pas de seconde position : ici c'est l'inverse, on montre qu'on ne peut pas mater)* | en échec, mais **c5 et e3** restent ouvertes |
| **5** | **La portée, à une case près** | la position n° 1<br>**puis** : l'archer garde sa case, sa portée passe de **4 à 3** | **h6** |
| **6** | **L'orientation** | la position n° 1<br>**puis** : l'archer tire vers le **sud** au lieu du nord | **h4, h6** *(plus d'échec)* |
| **7** | **Un corps qui coupe le rayon** | `h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n g3:body@lower`<br>**puis** : le corps passe de **g3 à h3**, sur la ligne de tir | **h4, h6** *(plus d'échec)* |
| **8** | **Occupée n'est pas contrôlée** — trois corps sans aucune portée ferment g4, g5, g6 | `h5:hero@upper h2:archer@lower/ray:4:n g4:a@lower g5:b@lower g6:c@lower`<br>**puis** : le corps de **g6** passe en **g7** | **g6** |
| **9** | **Le terrain qui barre** — une forteresse adverse ferme h6 | `h5:hero@upper h2:archer@lower/ray:3:n g4:a@lower g5:b@lower g6:c@lower h6:blocks-upper`<br>**puis** : `h6:blocks-lower` — **sa propre** forteresse | **h6** |
| **10** | **Acculé, sans échec** — `Docs/PRD.md` §4.4 | `h5:hero@upper f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1`<br>**puis** : **b recule de g3 en g2** | **h4** |

Les entrées **4** et **10** ne sont pas des mats, et c'est voulu : l'une montre qu'on **ne peut pas** mater au centre avec deux unités, l'autre montre l'**acculé** — zéro case de fuite et pas d'échec, l'état que `Docs/PRD.md` §4.4 demande d'annoncer aussi fort qu'un échec.

## Ce qu'il faut mesurer en plus : le prix d'un mat selon l'endroit

`Docs/PRD.md` §4.5 finit par *« C'est le bord qui tue »*, et `Docs/PRD.md` §4.4 dit que l'arc stratégique du jeu est d'acculer le héros au bord. **Personne n'a jamais vérifié le chiffre.** Cette story le mesure, en cherchant le plus petit nombre d'unités qui matent, au coin, au bord et au centre.

**J'ai déjà lancé la première moitié de la mesure**, et elle donne un résultat qui n'est pas celui qu'on attendait :

| Le héros est | Le moins d'unités de mêlée qui le matent | Où |
|---|---|---|
| au **coin**, a1 | **1** | b1 |
| au **bord**, a5 | **1** | b5 |
| au **centre**, d4 | **2** | d2 et d5 |

Une seule unité collée au héros suffit au bord comme au coin. Le bord ne « tue » donc pas au sens où on le croyait.

**Mais ce mat-là ne vaut rien** : l'unité est **adjacente** au héros, donc il la tue et prend sa place *(`Docs/PRD.md` §4.3)*. Le mat du §4.5 est remarquable pour la raison inverse — **aucune de ses deux unités n'est adjacente**, le héros ne peut en capturer aucune. C'est ce chiffre-là qu'il faut, et c'est la seconde moitié de la mesure :

> **Le plus petit nombre d'unités qui matent un héros au coin, au bord et au centre, sans qu'aucune ne soit adjacente à lui.** Avec une palette fixée d'avance : la mêlée *(étoile, portée 1)* et l'archer *(rayon droit, portée 4, huit orientations)*.

Le chiffre ira dans le compte rendu, et dans `Docs/PRD.md` §4.5 s'il contredit ce qui y est écrit.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Le mot est `mate`** | C'est le mat, celui des échecs. `sealed` était une précaution fondée sur une erreur de ma part |
| **Un fichier à part**, `mate-positions.test.ts`, et pas dans `check.test.ts` | `check.test.ts` éprouve les **fonctions**, une par une. Celui-ci éprouve des **positions**. Les mélanger rendrait les deux illisibles |
| **La position s'écrit en notation** *(story 1.5)*, jamais construite pièce par pièce | On peut la copier-coller derrière `npm run show-board escapes` et la **voir** |
| **Le nom du test contient la position** | Quand un test tombe, la ligne d'erreur donne de quoi la redessiner tout de suite |
| **Chaque entrée déclare ce qu'elle éprouve de nouveau** | Dix positions qui prouvent la même chose ne valent pas mieux qu'une |
| **`reopens` est une liste exacte** | Voir l'encadré plus haut |
| **Aucun code de production** | La story ne demande rien de nouveau au moteur. Si elle en révèle le besoin, ce sera un écart, et il sera déclaré dans le compte rendu |

## Le piège de cette story

**Une batterie de tests est le meilleur endroit pour se mentir à soi-même.** Dix positions vertes d'affilée donnent une impression de solidité qui ne repose sur rien : elles passent toutes par le même chemin de code. Si elles sont redondantes, elles ne couvrent rien de plus que la story 1.8 et coûtent dix fois plus à relire.

Le critère qui le détecte, et c'est le vrai contenu de la story :

> **Casser une ligne différente du moteur doit faire tomber des entrées différentes.** Si les dix tombent ensemble quoi qu'on casse, la batterie n'est qu'un seul test écrit dix fois.

Ce sera mesuré, entrée par entrée, et le tableau ira dans le compte rendu.

## Une note sur le Voleur — `Docs/PRD.md` §5.2

Le trait du Voleur *(il échange sa place avec sa propre garde, donc sa garde ne l'emprisonne jamais)* est un **trait de classe**, et le moteur n'en connaît aucun : c'est l'Epic 2.

L'entrée n° 2 éprouve donc la position **telle que le moteur la voit aujourd'hui** : h6 est occupée par un ami, donc fermée, donc c'est un mat. C'est juste **pour tout héros sauf le Voleur**, et le nom du test le dira.

Ce test **tombera le jour où le trait du Voleur arrivera**, et c'est exactement ce qu'on veut : ce jour-là, quelqu'un devra venir ici écrire la seconde moitié de la règle.

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- Les **dix entrées** ont chacune leur seconde position, et la **liste exacte** des cases qui se rouvrent.
- **Casser `escapesOf` et casser `isInCheck` ne font pas tomber les mêmes entrées.** Le tableau entrée par entrée est dans le compte rendu.
- Le **prix d'un mat sans unité adjacente** est mesuré au coin, au bord et au centre, et le chiffre est écrit.
- Chaque position se redessine avec `npm run show-board escapes` et donne ce que la table annonce — **vérifié à la main, une par une**, résultat dans le compte rendu.

## Ce qui n'est pas dedans

- **Les sorts réactifs** — la seule chose qui pourra défaire un mat. Epic 3.
- **Les traits de classe** : l'échange du Voleur, la charge du Guerrier, le mur du Mage. Epic 2.
- **La capture** — tuer une unité voisine et prendre sa place est un coup joué à son tour, pas une case de fuite.
- **La sanction du second moment** *(`Docs/PRD.md` §4.3)* — le héros qui reste en échec à la fin de son propre tour. Il faut le tour : Epic 2.
