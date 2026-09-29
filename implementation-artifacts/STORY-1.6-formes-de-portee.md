# STORY 1.6 — Les formes de portée et l'orientation

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) ADR-03, ADR-05, ADR-15 · [PRD §4.1](../Docs/PRD.md) (l'angle mort), §6.2 (ce qu'une unité fait) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — 2026-09-10

Relecture close, ses treize défauts traités. **286 tests**, couverture **100 %** (479/479 · 199/199 · 115/115 · 428/428), zéro mutation survivante.

## Objectif

Répondre à la question qui porte tout le jeu : **une unité posée là, avec cette forme, cette portée et cette orientation — quelles cases couvre-t-elle ?**

C'est la story qui rend le contrôle calculable (1.7), donc l'échec (1.8), donc le mat.

```
$ npm run show-board coverage h1 ray 4 n "h1:archer@lower"

     a  b  c  d  e  f  g  h        L'archer en h1 orienté au nord
 5   .  .  .  .  .  .  .  ×        couvre h2, h3, h4, h5.
 4   .  .  .  .  .  .  .  ×        Et RIEN d'autre sur tout le plateau.
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ×        Une mêlée qui passe par g2 est
 1   .  .  .  .  .  .  .  ⊙        en parfaite sécurité.
```

C'est le **principe de l'angle mort** du PRD §4.1, celui qui distribue les rôles de toute la production de cartes : les tireurs ferment les lignes, la mêlée contourne.

## Ce que les cartes demandent vraiment

En relisant les 20 cartes du [cartes communes](../Docs/cartes-communes.md), les six formes nommées se ramènent **toutes à la même chose** : un paquet de rayons.

| Forme | Les rayons | Portée | Contrôle annoncé | 
|---|---|---|---|
| **rayon droit** *(Archer)* | 1 — l'orientation | 4 | **4** = 1 × 4 ✅ |
| **2 rayons diagonaux avant** *(Frondeur)* | 2 — les diagonales avant | 3 | **6** = 2 × 3 ✅ |
| **cône** *(Arquebusier)* | 3 — l'orientation et ses deux voisines | 2 | **6** = 3 × 2 ✅ |
| **croix courte** *(Bastion)* | 4 — les orthogonales | 2 | **8** = 4 × 2 ✅ |
| **mêlée orthogonale** *(Piquier, Éclaireur)* | 4 — les orthogonales | 1 | **4** = 4 × 1 ✅ |
| **mêlée large** *(Escorte, Hallebardier)* | 8 — toutes | 1 | **8** = 8 × 1 ✅ |

**Les six colonnes « contrôle » de `Docs/cartes-communes.md` tombent juste, sans exception.** Ce n'est pas une coïncidence : c'est que `Docs/cartes-communes.md` a été écrit avec cette idée sans la nommer.

**Une forme, c'est donc un jeu de directions relatives à l'orientation.** La portée dit jusqu'où va chaque rayon.

```
rayon droit         [ 0 ]                    l'orientation seule
diagonales avant    [ -1, +1 ]               45° à gauche et à droite
cône                [ -1, 0, +1 ]            l'orientation et ses deux voisines
croix               [ 0, +2, +4, +6 ]        les quatre orthogonales
étoile              [ 0..+7 ]                les huit
```

*(Les nombres sont des crans de 45° dans `DIRECTIONS`, qui tourne dans le sens des aiguilles d'une montre depuis le nord — c'est déjà ce que fait `opposite()` en 1.3.)*

**La mêlée n'est pas une forme à part** : « mêlée orthogonale » est la croix à portée 1, « mêlée large » l'étoile à portée 1. Deux mots de `Docs/cartes-communes.md` pour deux cas d'une même chose.

**Et la croix et l'étoile n'ont pas d'orientation** : les faire pivoter ne change rien, puisque leur jeu de directions est le même après rotation. C'est **le Bastion qui n'a aucun angle mort**, et `Docs/cartes-communes.md` l'assume déjà comme l'exception.

## Le piège : ce qui arrête un rayon n'est pas ce qui arrête un pas

Un rayon s'arrête sur **`blocksSight`**, jamais sur `blocksMovement`. Ce sont deux jeux de cases différents depuis la story 1.4, et les confondre est le bug silencieux de celle-ci.

| Sur la case | Le rayon passe-t-il ? | Pourquoi |
|---|---|---|
| une **unité** | **non** | elle est dans les deux |
| un **sol muré** | **non** | il arrête les rayons |
| une **forteresse** | **oui** | elle arrête les gens, pas les flèches |
| une **forêt** | **non** | elle arrête les rayons sans arrêter personne |

Prendre `blocksMovement` marcherait pour l'unité et le sol muré, et **seulement la forteresse tomberait**. C'est exactement la même famille de bug qu'en 1.4 — celle qui ne se voit que sur une carte du set.

**Et le rayon inclut la case qui l'arrête.** Un archer en h1 avec un obstacle en h3 couvre **h2 et h3** — pas h2 seul. On peut tirer *sur* l'obstacle, on ne peut pas tirer *à travers*. C'est un décalage d'une case, invisible à la lecture, et il change qui meurt.

## Le mat de référence du §4.5 — trouvé cassé, corrigé le 2026-09-10

Le PRD illustre le mat avec cette position, et la story 1.9 doit la rejouer en test.

> Héros du camp haut en **h5**. Mêlée du camp bas en **f5**, archer du camp bas en **h1**.
> « L'archer en h1 tire vers le nord : **h4, h5, h6**. »

**Deux défauts indépendants, et chacun suffit à casser le mat.**

**1. h6 est hors de portée.** De h1 vers le nord : h2 *(1)*, h3 *(2)*, h4 *(3)*, h5 *(4)*, h6 *(**5**)*. La portée maximale d'un rayon est **actée à 4** (§4.1). L'archer ne peut pas atteindre h6.

**2. Le héros bloque son propre dos.** Même avec une portée infinie, le héros en h5 est dans `blocksSight` : le rayon s'arrête **sur lui**. La case **derrière** la cible n'est jamais couverte.

Or le héros a cinq cases de fuite : g4, g5, g6, **h4**, **h6**. La mêlée en f5 en ferme trois. Il reste h4 et h6 — et **aucun tireur ne peut fermer les deux**, puisque le héros est assis entre elles et arrête le rayon. Le héros s'échappe en h6. **Ce n'est pas un mat.**

### La sortie, et elle vient des échecs

Aux échecs, la même situation existe : un roi en échec par une tour **ne peut pas reculer sur la ligne d'échec**. La règle est explicite, et tous les moteurs l'implémentent de la même façon — **on retire le roi du plateau avant de calculer les cases qu'il peut atteindre.**

Transposé ici : **quand on cherche où le héros peut fuir, on calcule le contrôle ennemi sur un plateau où le héros n'est pas.** Le rayon de l'archer traverse alors h5 et couvre h6.

Ça ne coûte rien à cette story — `coverage` prend le plateau en argument, donc la 1.8 lui passera simplement `board.withoutUnit(héros)`. **Mais il faut le décider maintenant**, parce que sans cette règle, *aucun* tireur ne pourra jamais fermer la case derrière un héros, et le mat au bord devient beaucoup plus cher que ce que le PRD annonce.

### Et il reste la portée

Même avec cette règle, h1 → h6 fait 5 pas. Deux façons de réparer la position :

| Correction | Ce que ça donne |
|---|---|
| **L'archer passe en h2** | h3 *(1)*, h4 *(2)*, h5 *(3)*, h6 *(4)* — **dans la portée**, et il reste à 3 cases du héros, donc non capturable. Le mat tient, en deux unités, exactement comme le PRD l'annonce |
| Monter la portée maximale à 5 | Touche l'équilibrage de tout le jeu pour réparer une illustration. Non |

**✅ Tranché, et le PRD est corrigé.** Les deux corrections sont retenues :

- la règle du retrait du héros entre au **§4.2**, avec le rappel que **la portée limitée est la vraie différence avec les échecs** — retirer le héros ne suffit jamais seul, il faut aussi que le tireur soit assez près ;
- l'archer passe en **h2** au §4.5 et au §11 *(tour 12)*.

*(Vérifié au passage : le §5.2, l'évasion du voleur, n'a pas ce défaut. L'archer y donne l'échec à 4 pas exactement, et h6 est déjà fermée par le garde du voleur.)*

## Ce qu'on construit

`packages/engine/src/board/coverage.ts`

```ts
// Une forme est un jeu de directions, relatives à l'orientation
type Shape = 'ray' | 'forwardDiagonals' | 'cone' | 'cross' | 'star' | 'nothing';

// Les cases qu'une unité couvre depuis là, sur ce plateau
coverage(board: Board, from: Square, shape: Shape, range: number, facing?: Direction): SquareSet;

// Une forme a-t-elle besoin d'une orientation ?
needsFacing(shape: Shape): boolean;
```

- **`nothing`** couvre l'ensemble vide. C'est le **Pavois** : un corps pur, qui arrête les rayons et rien d'autre (PRD §6.2). Sans lui il faudrait un cas particulier ailleurs.
- **`facing` est refusé** sur une forme qui n'en veut pas, et **exigé** sur une forme qui en veut une. Le type ne peut pas l'imposer ici ; une erreur claire, si.
- **Le saut de cavalier n'est pas là** : il ignore les obstacles et sert à se déplacer, pas à contrôler. C'est un déplacement, story 2.3.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Une forme est un jeu de directions**, pas une liste de cases | Les six formes de `Docs/cartes-communes.md`gue s'y ramènent toutes, et leurs colonnes « contrôle » tombent juste. Une nouvelle forme sera une ligne de tableau, pas du code |
| **La portée se compte en pas**, un par case franchie | Un rayon diagonal de portée 4 fait 4 pas en diagonale. C'est la distance de Tchebychev déjà actée en 1.3 |
| **Le rayon s'arrête sur `blocksSight`, jamais sur `blocksMovement`** | La forteresse laisse passer les tirs (ADR-15). C'est le piège de cette story |
| **La case qui arrête est incluse** | On tire *sur* l'obstacle. C'est ce que le test de l'epic annonce : obstacle en h3 → « h2 et h3 seulement » |
| **Rien n'est précalculé** | Contrairement à la 1.3, ça dépend du plateau : une table serait fausse dès qu'une unité bouge. Chaque appel parcourt au plus 8 rayons × 4 pas — 32 cases au pire |
| **`coverage` prend le plateau, pas un jeu de cases** | Pour que la 1.8 puisse demander « et si le héros n'était pas là ? » en passant `board.withoutUnit(héros)`, sans que cette story ait à connaître le héros |
| **Aucune carte n'est nommée** | `cone`, jamais `arquebusier` (ADR-05). Le contrôle mécanique de l'epic reste vert |

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **l'angle mort**, le cas fondateur | archer h1, rayon, portée 4, nord → **exactement** h2, h3, h4, h5, et rien d'autre sur les 64 cases |
| **le rayon s'arrête et inclut** | obstacle en h3 → **h2 et h3**, pas h2 seul, pas h4 |
| **la forteresse ne l'arrête pas** | une forteresse en h3 → le rayon va jusqu'à h5 |
| **le sol muré l'arrête** · **la forêt l'arrête** | même case, deux terrains, deux résultats |
| **une unité l'arrête**, amie comme ennemie | et elle est incluse |
| **les six formes de `Docs/cartes-communes.md`** | chacune, sur un plateau vide, donne le **nombre de cases annoncé par sa carte** : 4 · 6 · 6 · 8 · 4 · 8 |
| **le bord découpe** | archer en h5 vers le nord, portée 4 → h6, h7, h8 : **trois cases**, pas quatre |
| **le pivot** | la même unité, huit orientations, huit ensembles différents · et l'union des huit est ce que couvrirait une étoile |
| **croix et étoile refusent une orientation** | leur en donner une s'arrête sur une erreur — *(corrigé le 2026-09-10 : la story demandait ici « les huit orientations donnent le même ensemble », ce qui est devenu impossible dès lors qu'on refuse l'orientation au lieu de l'ignorer. Le choix du refus est expliqué trois sections plus haut ; c'est cette ligne-ci qui était restée en arrière)* |
| **`nothing`** | couvre l'ensemble vide, quelle que soit la portée |
| **portée 0** | couvre l'ensemble vide |
| **les refus** | orientation manquante sur une forme qui en veut une · orientation donnée à une forme qui n'en veut pas · portée négative · case hors plateau |
| **le mat de référence corrigé** | la position du §4.5, archer en h2, **héros retiré** → h3, h4, h5, h6 sont couvertes |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Remplacer `blocksSight` par `blocksMovement` fait tomber la suite** — c'est le critère qui prouve que le piège est traité.
- **Retirer la case qui arrête le rayon fait tomber la suite.**
- Les six formes de `Docs/cartes-communes.md` donnent les six chiffres qu'il annonce.
- `Docs/commandes.md` documente le nouvel affichage.

## Ce qui n'est pas dedans

Le **contrôle** (1.7) — ici on dit quelles cases sont couvertes, pas ce que ça interdit à qui, ni ce que le terrain ajoute à l'occupant. L'échec et les cases de fuite (1.8). Le déplacement, dont le saut de cavalier (2.3). Le coût du pivot, qui est une activation et donc de l'Epic 2. Les cartes (Epic 3) : ici aucune carte n'est nommée, seulement des formes.

## Les arbitrages, tranchés le 2026-09-10

1. **Le mat de référence du §4.5** — ✅ les deux corrections retenues : le héros est retiré du plateau quand on calcule ses cases de fuite, **et** l'archer passe en h2 pour que h6 tombe dans sa portée. Le PRD est corrigé.
2. **Une forme est un jeu de directions relatives à l'orientation** — ✅ retenu.

## L'arbitrage tranché après discussion

3. **La signature groupée (B)** — ✅ retenue, pour que le code et la donnée se ressemblent.

**Comment on appelle la fonction.** Les mêmes quatre choses, passées de deux façons :

```ts
// A — quatre arguments à la suite
coverage(board, h2, 'ray', 4, 'n')

// B — les trois qui viennent de la carte, groupés
coverage(board, h2, { shape: 'ray', range: 4, facing: 'n' })
```

**Ce qui fait pencher pour B :** à l'Epic 3, une carte en JSON s'écrira exactement comme ça.

```json
{ "id": "archer", "shape": "ray", "range": 4 }
```

Avec **B**, on lit la carte et on la passe telle quelle. Avec **A**, il faut la déballer à chaque appel — `coverage(board, from, card.shape, card.range, unit.facing)` — et le jour où une carte gagne un champ, tous les appels changent.

**Ce qui fait pencher pour A :** c'est plus court à écrire dans un test, et il n'y a pas de type intermédiaire à nommer.

*(**B** retenu le 2026-09-10.)*
