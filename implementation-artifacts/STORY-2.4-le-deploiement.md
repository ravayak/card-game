# STORY 2.4 — Le déploiement, l'enchère d'initiative et la main de départ

*Epic : [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md)*
*Dépend de : 2.2 (`newMatch`, `SideStart`, `Rules`) · 1.4 (la notation) · 1.7 (`Board`, `withUnit`)*
*Écrite le 2026-09-20, après les décisions du même jour.*

## Statut : ✅ **DONE** — le 2026-09-20, sa relecture étant close

## Ce qu'elle fait, en une phrase

Avant le tour 1, chaque camp **achète** des cartes communes avec ses cristaux gris, **pose** celles qu'il veut dans son camp avec son héros, **garde** les autres en main, **pioche** quatre cartes et **remet** celles qui ne lui conviennent pas — sans voir l'autre ; puis le moteur vérifie tout, donne **l'initiative à celui qui a gardé le plus de cristaux**, et fabrique la partie.

## Ce que le PRD dit — tout est acté depuis le 2026-09-20

- **Un stock de cristaux gris, 18 pour commencer**, identique pour les deux, disponible au seul tour d'installation et perdu ensuite *(§7.2)*. Gris se dit `generic`, comme depuis l'ADR-17 : `rules.genericCrystals`.
- **Une seule échelle de prix, en cristaux, de 1 à 10**, pour toutes les cartes *(§6.3)*, avec les repères sortis de la discussion du 2026-09-20 et acceptés par l'utilisateur avec le stock de 18 : **standard 1-2, moyenne 3-4, forte 5-6, légende 8-10** — le 18, c'est trois standards, deux moyennes, une forte. Les cartes grises s'achètent avec le stock ; celles qu'on garde en main se jouent plus tard pour ce même prix *(§7.1)*. **La forme du coût est celle de l'ADR-17 : par couleur**, `{ generic: 3 }` pour une grise — le stock gris paie n'importe quelle couleur, donc une carte coûte au déploiement la somme de son coût.
- **On pose gratuitement, dans son camp** — rangées 1-2 ou 7-8, `homeZone` — avec le héros ; **ce qu'on achète sans poser part en main** *(§7.1, §7.2)*.
- **Le déploiement est caché** : chacun découvre l'armée adverse au tour 1 *(§7.2)*.
- **Ce qui reste du stock achète l'initiative** : le camp qui a gardé le plus de cristaux ouvre la partie ; à égalité, le camp du bas *(§7.2)*.
- **Main de départ de 4 cartes, deck de 30** ; **mulligan** : une fois, on remet sous le deck celles qu'on ne veut pas et on en repioche autant — jamais les grises gardées *(§7.3)*.
- **Les unités déployées comptent dans le plafond d'unités**, dont la valeur n'est pas fixée et qu'aucun document ne doit afficher *(§6, §7.2)*.
- **Le moteur ne mélange rien** : c'est l'écran de jeu qui mélange le deck, avant *(ADR-02)*.

## Un exemple, pour fixer les idées

Le camp du bas a 18 cristaux gris. Il achète deux Piquiers *(2 chacun)*, un Archer *(3)*, un Éclaireur *(2)* et un Pavois *(2)* : 11. Il pose son héros en d1, les piquiers en c2 et e2, l'archer en b1 **orienté au nord**, l'éclaireur en b2 — et **garde le Pavois en main**. Il lui reste 7 cristaux.

Le camp du haut achète un Piquier *(2)*, une Gargouille *(4)* : 6. Il lui reste 12 — **plus que 7 : c'est lui qui ouvre**.

Le deck du bas est `['frost-chains', 'blink', 'wall', 'sprint', 'shield', …]`, dans l'ordre dans lequel l'écran de jeu l'a mélangé. Ses quatre premières cartes sont sa main de départ ; il remet `blink` et `sprint` sous le deck, et pioche les deux suivantes. Sa main : le Pavois, `frost-chains`, `wall`, `shield`, et la cinquième carte du deck — cinq cartes.

La partie commence : **tour 1, camp du haut**, un cristal à consacrer — exactement ce que `newMatch` fait depuis la 2.2, avec un camp qui ouvre en plus.

Ce qui est **refusé** — et le déploiement l'est en entier, on ne commence pas une partie à moitié posée :

- acheter pour 19 cristaux ;
- poser une carte qu'on n'a pas achetée ;
- poser en d3, hors de son camp ; deux unités sur la même case ; le héros sur une case prise ;
- un archer sans orientation, une orientation sur un piquier ;
- remettre au mulligan une carte qui n'est pas dans les quatre piochées — le Pavois, par exemple ;
- plus d'unités que le plafond, héros compris, quand les règles en donnent un ;
- pas de héros ; une carte que la liste ne connaît pas.

## Ce qu'on construit

**`homeZone(side)` sur le plateau** — les cases où un camp déploie : rangées 1-2 pour `LOWER`, 7-8 pour `UPPER` *(PRD §3)*. Le mot est au glossaire depuis l'Epic 1, personne ne l'a encore écrit : `packages/engine/src/board/board.ts` — là où les camps sont définis ; `geometry.ts` ne les connaît pas —, un `SquareSet`, et un affichage `homeZone <camp>` pour le voir.

**Le type `Card`** — `packages/engine/src/cards/card.ts`, le début du dossier `cards` : un identifiant, un **prix en cristaux**, et l'unité que la carte pose.

```ts
{ id: 'archer', cost: { generic: 3 }, unit: { coverage: { shape: 'ray', range: 4 }, speed: 1 } }
{ id: 'pavise', cost: { generic: 2 }, unit: {} }
```

*(Corrigé après relecture : la première version écrivait `cost: 3`, un nombre. L'ADR-17 dit « par couleur » ; `totalCost(card)` fait la somme.)*

Le moteur ne connaît toujours aucune carte : il **reçoit** la liste. L'Epic 3 ajoutera les effets et les cibles à ce type. Les tests emploient des cartes factices, aux prix inventés.

**`setup(rules, cards, choices, ground?) → Played`** — `packages/engine/src/match/setup.ts`. `ground` est le plateau avant que quiconque s'y tienne — son terrain, qui est permanent *(PRD §3.1)* et donc déjà là : une forêt, un marais, une forteresse. Sans lui, le plateau est nu ; avec une unité dessus, refusé. *(Ajouté après relecture : la story promettait « sans terrain qui barre » et rien ne permettait d'en donner.)* Ce qu'on lui donne, par camp :

```
hero      { id, square }                     où se tient le héros
bought    [ cardId, … ]                      ce qu'il achète — une carte peut l'être deux fois
placed    [ { card, square, facing? }, … ]   ce qu'il pose, parmi ce qu'il a acheté — un `PlacedCard`, pas un `Placement` : ce mot est celui de la notation
deck      [ cardId, … ]                      ses cartes de classe, dans l'ordre déjà tiré
putBack   [ cardId, … ]                      celles des `handSize` premières qu'il remet
```

Et ce qu'il fait, dans l'ordre :

1. **Vérifie** chaque camp : la somme des prix ≤ `rules.genericCrystals` ; tout ce qui est posé a été acheté ; chaque case est dans `homeZone(side)`, libre, sans terrain qui barre ; l'orientation présente quand la forme en veut une, absente sinon ; le nombre d'unités, héros compris, ≤ `rules.unitCap` quand il existe ; `putBack` ⊂ les `handSize` premières du deck.
2. **Construit le plateau** : le héros avec `rules.heroSpeed` et `/hero`, les unités posées avec ce que leur carte dit.
3. **Compose la main** : les grises gardées, puis les `handSize` premières du deck **moins** celles remises, puis autant de cartes suivantes qu'on en a remises. Les cartes remises vont **sous** le deck, dans l'ordre où elles ont été remises. **La main définitive est dans la partie rendue** — `sides[side].hand` — et c'est là que l'écran la lit pour la montrer au joueur, nouvelles cartes comprises, avant son premier tour. L'adversaire ne la voit pas *(ADR-09)*.
4. **Attribue l'initiative** : le camp qui a le plus de cristaux gris restants ouvre ; à égalité, `OPENING_SIDE`, le camp du bas.
5. **Dit qui ouvre** — un événement `initiative { side, kept }`, avec ce que chaque camp a gardé — puis **appelle `newMatch(board, rules, start, opening)`**.

**Les unités posées portent un identifiant numéroté**, `pikeman-1`, `pikeman-2`, sur tout le plateau : deux piquiers sont deux pièces, et le plateau refuse deux fois le même identifiant. Le héros garde celui qu'on lui donne.

**Ce qui est refusé s'arrête sur une erreur**, comme `assertRules` et le plateau sans héros : un déploiement invalide est une faute de l'écran de jeu, qui aura vérifié avant. Les messages disent quoi corriger, en anglais : `lower spends 19 grey crystals of 18`, `lower places pavise without buying it`, `lower places archer on d3, outside its home zone`, `archer on b1 needs a facing`, `lower puts back blink, which is not in its opening hand`, `upper has no hero: give it one, as in hero: { id, square }` — même depuis du JavaScript qui n'a pas mis de héros du tout.

**La partie retient qui ouvre.** `Match.opening: Side` — le tour compte quand *ce* camp reprend la main, plus quand `OPENING_SIDE` le fait. `newMatch(board, rules, start, opening = OPENING_SIDE)` : la constante devient **la valeur à égalité et par défaut**, et tous les appels existants restent bons.

**Les réglages, dans `Rules` :** `genericCrystals` *(18)* · `handSize` *(4)* · `heroSpeed` *(1)* · `unitCap`, **facultatif** — absent, pas de plafond, parce qu'aucun chiffre n'est tranché et qu'aucun document ne doit en montrer. Les tests emploient d'autres valeurs.

**L'affichage.** `npm run show-board setup "<camp bas>" "<camp haut>"`, chaque camp écrit sur une ligne, une carte par mot :

```
hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -blink -sprint
```

`carte:case[:orientation]` pour ce qu'on pose · `+carte` pour ce qu'on achète sans poser · `-carte` pour ce qu'on remet au mulligan. Les cartes, leurs prix et les decks sont ceux du script, factices, comme `DEMO_RULES`. Il affiche ce que chaque camp a dépensé et gardé, qui ouvre et pourquoi, la main et le deck de chacun, et l'état de la partie qui commence.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Le déploiement est une fonction, pas des actions** | Les deux camps arrivent ensemble, comme des données, sans s'être vus : c'est exactement « caché, découvert au tour 1 ». Et c'est l'ADR-02 : ce qui est choisi hors du moteur est injecté |
| **Le mulligan aussi** | L'écran de jeu montre au joueur ses quatre cartes — les `handSize` premières de son deck, que l'écran a lui-même mélangé —, le joueur clique sur celles qu'il ne veut pas, et l'écran envoie tout le déploiement d'un coup, `putBack` compris. Le moteur n'a pas besoin de s'arrêter pour attendre la réponse, comme il le fait pour la couleur du cristal : ce serait du code pour le même résultat |
| **Refusé en entier, par exception** | Un déploiement à moitié bon n'existe pas, et ce n'est pas une action d'un joueur en partie : pas d'événement `refused`, une erreur qui dit quoi corriger |
| **L'initiative est une enchère** | Tranché le 2026-09-20. Pas de taux de change : le camp qui garde le plus ouvre. À égalité le camp du bas — le moteur ne tire rien au sort, et c'est ce que tous les tests font déjà |
| **Ce qui reste après l'enchère est perdu** | Le PRD §7.2 : le stock est perdu après l'installation. L'enchère est son seul usage |
| **Les cartes portent un coût par couleur, en cristaux** | L'ADR-17 pour la forme — `{ generic: 3 }` —, le §6.3 pour l'échelle. Le type `Card` naît avec `cost`, pas `price` : le mot du glossaire pour ce qu'une carte coûte |
| **L'orientation se choisit à la pose** | Un rayon a besoin d'une direction ; c'est le moment où le joueur la donne. La changer ensuite coûtera une activation — pas cette story |
| **La main de départ = les grises gardées + 4 du deck** | §7.3 : la taille totale dépend de ce qu'on n'a pas posé |

## Le piège de cette story

**Le budget se vérifie sur ce qui est acheté, pas sur ce qui est posé.** Un test qui n'achète que ce qu'il pose ne distingue pas les deux. Il faut un camp qui garde une carte, et vérifier que **son prix compte** et qu'**elle est en main**.

**L'enchère se vérifie avec des restes différents, dans les deux sens.** Un test où le bas garde plus, un où le haut garde plus, un à égalité. Sinon un moteur qui donne toujours la main au bas passe.

**Le mulligan se vérifie sur l'ordre du deck.** Remettre `blink` puis `sprint` doit donner `[…reste, 'blink', 'sprint']` — pas l'inverse, et pas devant. Un test qui ne regarde que la main ne le voit pas.

**Et la zone du camp du haut.** Un test qui ne déploie que le bas passe même si le moteur vérifie la même zone pour les deux.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **`homeZone`** | seize cases par camp : a1 à h2 pour le bas, a7 à h8 pour le haut ; les deux ne se touchent pas |
| **la partie type** | le déploiement du PRD §11, camp par camp, avec des cartes factices : la position attendue en notation, **le haut ouvre**, tour 1 |
| **le budget** | 18 exactement passe ; 19 refusé, avec le message. Le nombre vient des `rules` |
| **acheté compte, posé ou non** | deux camps achètent la même chose, l'un pose tout, l'autre garde une carte : même dépense, mains différentes |
| **poser sans acheter** | refusé |
| **la zone** | d3 refusé pour le bas, d6 pour le haut ; a2 et h7 passent ; le héros aussi |
| **deux sur une case** | refusé — deux unités, ou le héros et une unité |
| **le terrain** | un `ground` avec un marais : l'unité s'y tient ; avec un sol muré ou la forteresse adverse : refusé ; avec une unité dessus : refusé |
| **l'orientation** | manquante sur un rayon : refusé ; donnée sur une croix : refusé ; `archer:b1:n` contrôle b2 à b5 |
| **le plafond** | avec `unitCap: 3`, héros compris, la quatrième unité est refusée ; sans `unitCap`, huit passent — sept unités et le héros |
| **le héros** | absent : refusé ; posé avec `heroSpeed` et `/hero` ; deux camps, deux héros |
| **la main de départ** | grises gardées d'abord, puis `handSize` cartes du deck dans l'ordre ; le deck raccourcit d'autant ; un deck plus court que `handSize` donne ce qu'il a |
| **le mulligan** | remettre deux cartes : elles sont sous le deck dans l'ordre remis, deux autres sont en main ; remettre zéro ; remettre les quatre ; remettre une grise gardée ou une carte hors des quatre : refusé ; un deck trop court pour repiocher donne ce qu'il a |
| **l'initiative** | le bas garde plus : le bas ouvre ; le haut garde plus : le haut ouvre, `toPlay` est `upper`, son cristal est dû, et `turn` passe à 2 quand **il** reprend la main ; égalité : le bas |
| **les cartes inconnues** | acheter ou poser une carte que la liste ne connaît pas : refusé. Le deck, lui, n'est pas lu : ses cartes sont de classe, et la liste ne porte que les communes |
| **une carte de couleur** | acheter une carte dont le coût demande une couleur : refusé — *« les couleurs ne s'achètent jamais à l'installation »* (PRD §7.1) |
| **rien n'est mélangé** | le même déploiement deux fois donne la même partie |
| **`newMatch` sans camp qui ouvre** | tous les appels existants donnent la même chose qu'avant |
| **les listes retenues** | `Rules` gagne trois réglages et un facultatif ; `EVENTS` gagne `initiative` — écrits en clair |
| **l'affichage** | `setup` rejoue l'exemple documenté ; `homeZone` dessine les seize cases ; leurs erreurs sont dans le tableau |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Vérifier le budget sur ce qui est posé au lieu de ce qui est acheté fait tomber la suite.**
- **Vérifier la zone du camp du bas pour les deux camps fait tomber la suite.**
- **Donner toujours l'initiative au bas fait tomber la suite.**
- **Remettre les cartes du mulligan dessus le deck, ou dans l'autre ordre, fait tomber la suite.**
- **Écrire `18`, `4` ou `1` en dur dans le moteur fait tomber la suite.**
- **Compter le héros hors du plafond fait tomber la suite.**
- `Docs/commandes.md` documente `setup` et `homeZone`, et leurs erreurs sont dans le tableau.

## Ce qui n'est pas dedans

- **Jouer une carte gardée** *(son prix, de n'importe quelle couleur, l'unité arrive inerte)* : `playCard`, Epic 3.
- **Pivoter un tireur** — une activation, plus tard.
- **Les prix réels des cartes communes** — `Docs/cartes-communes.md` est à réécrire en cristaux, c'est du contenu, pas cette story.
- **La classe du héros** — ses traits sont la 2.5 ; ici il a une vitesse et une marque.
- **Le plafond d'unités** — un chiffre à écrire dans `Rules` le jour où il est tranché, rien à coder.

## Ce qui est tranché

Tout, le 2026-09-20 : le déploiement caché · l'enchère d'initiative, égalité au camp du bas · 30 cartes, 4 au départ · le mulligan libre, une fois · une seule échelle en cristaux · 18 cristaux gris pour commencer. Ce qui reste à mon compte, et que je te demande de confirmer d'un mot : **le mulligan arrive avec le reste du déploiement** *(l'écran montre les quatre cartes, le joueur clique celles qu'il remet, tout part au moteur d'un coup)*, et **les cartes remises vont sous le deck, dans l'ordre où on les remet**.
