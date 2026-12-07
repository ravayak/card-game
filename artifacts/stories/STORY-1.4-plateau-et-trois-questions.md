# STORY 1.4 — Le plateau et ses trois questions

> Dérivée de [EPIC-01 — Le noyau géométrique](../epics/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../../Docs/architecture.md) ADR-02 (moteur pur et immuable), ADR-03 (bitboards), **ADR-15 (le terrain)** · [PRD §4.1](../../Docs/PRD.md) · [règle de langue](../../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — 2026-09-10

Relecture close, ses douze défauts traités. **181 tests**, couverture **100 %** (287/287 · 99/99 · 91/91 · 258/258), zéro mutation survivante.

## Objectif

Le plateau cesse d'être vide. Il porte des **unités** et du **terrain**, et sait répondre à trois questions que le reste du moteur lui posera sans arrêt :

- **qui est là ?** — pour savoir ce qu'on peut attaquer, et quelles cases de fuite sont prises
- **peut-on passer ?** — pour se déplacer, et **la réponse dépend de qui demande**
- **les tirs passent-ils ?** — pour arrêter un rayon au premier obstacle

## Le piège : ce sont trois questions, pas une

C'est tentant de n'écrire qu'un seul jeu de cases et d'en dériver les autres. **On ne peut pas.** Voici pourquoi, sur trois objets :

| | Une unité | Un **sol muré** | Une **forteresse** |
|---|---|---|---|
| **qui est là ?** | oui | non — c'est du terrain | non |
| **peut-on passer ?** | non, pour personne | non, pour personne | **non pour l'ennemi, oui pour son propriétaire** |
| **les tirs passent-ils ?** | non | non | **oui** — on tire par-dessus |

Aucune colonne ne se déduit d'une autre. Une case peut être vide et infranchissable, occupée et transparente aux tirs, franchissable par l'un et pas par l'autre.

**Et la deuxième question n'a pas une réponse, elle en a deux** — une par camp. N'écrire qu'un seul jeu de cases pour le déplacement est le bug silencieux de cette story : tout marcherait, sauf la forteresse, et seulement pour son propriétaire.

## Ce qu'on construit

`packages/engine/src/board/board.ts` — une classe **immuable**.

```ts
class Board {
  static empty(): Board;

  // poser, retirer, déplacer — chacune renvoie un nouveau plateau
  withUnit(unit: Unit): Board;
  withoutUnit(square: Square): Board;
  moveUnit(from: Square, to: Square): Board;
  withTerrain(square: Square, terrain: Terrain): Board;
  withoutTerrain(square: Square): Board;

  // regarder une case
  unitAt(square: Square): Unit | undefined;
  terrainAt(square: Square): Terrain | undefined;

  // les trois jeux de cases
  occupied(): SquareSet;                    // les unités
  blocksMovement(side: Side): SquareSet;    // ce qui barre la route à CE camp
  blocksSight(): SquareSet;                 // ce qui arrête un rayon

  // le déplacement se compte en points
  moveCost(square: Square): number;

  units(): Unit[];
  unitsOf(side: Side): SquareSet;
}
```

Une **unité**, à ce stade, ne sait presque rien d'elle-même — les cartes sont l'Epic 3 :

```ts
type Unit = {
  id: string;        // pour la reconnaître d'un tour à l'autre
  side: Side;        // à qui elle appartient
  square: Square;
};
```

Un **terrain** est un jeu de propriétés, sans nom de carte. Chaque valeur porte un nom — **aucune chaîne en dur**, voir la [règle de langue](../../.claude/rules/language.md) :

```ts
const BLOCKS_NOBODY = 'nobody';        // un marais, une forêt
const BLOCKS_EVERYBODY = 'everybody';  // un sol muré
const BLOCKS_ENEMIES = 'enemies';      // une forteresse

const MOVEMENT_BLOCKS = [BLOCKS_NOBODY, BLOCKS_EVERYBODY, BLOCKS_ENEMIES] as const;
type MovementBlock = (typeof MOVEMENT_BLOCKS)[number];   // le type se lit sur la liste
```

Et le propriétaire n'est pas « facultatif puis vérifié » : **le type l'exige exactement quand il le faut**.

```ts
type Terrain =
  | { blocksMovement: typeof BLOCKS_NOBODY | typeof BLOCKS_EVERYBODY; blocksSight: boolean; moveCost: number }
  | { blocksMovement: typeof BLOCKS_ENEMIES; owner: Side; blocksSight: boolean; moveCost: number };
```

Une forteresse sans propriétaire **ne s'écrit pas**. Il n'y a donc aucune garde à écrire, aucune branche à tester, et rien d'inatteignable dans le code.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Une seule source de vérité : les unités et le terrain.** Les trois jeux de cases en sont **dérivés** | Deux sources finissent toujours par diverger. Le plateau étant immuable, on calcule les trois jeux de cases **une fois à la construction** et on les garde : ils ne peuvent pas dériver |
| **`blocksMovement` prend le camp en argument** | Parce que la réponse en dépend. C'est ce qui rend la forteresse possible sans cas particulier ailleurs |
| **Le terrain ne connaît aucun nom de carte** | `{ blocksMovement: 'enemies', blocksSight: false }` **est** la forteresse, mais le plateau l'ignore. Les cartes déclareront ces propriétés à l'Epic 3 (ADR-05) |
| **Le déplacement se compte en points**, pas en cases | Pour qu'un marais puisse coûter double un jour (ADR-15), sans rien reprendre. Une case nue coûte **1** |
| **`moveCost` ne concerne que les unités qui dépensent des points** | Une unité qui glisse le long d'une ligne jusqu'au premier obstacle — une tour d'échecs — ne compte pas de points : elle va aussi loin que la ligne est libre. Les deux façons de bouger existeront, et le plateau fournit ce qu'il faut aux deux : `moveCost` pour la première, `blocksMovement` pour la seconde. Voir ci-dessous |
| **Une case porte une unité **et** un terrain** | Une unité se tient *sur* une forêt. Deux questions distinctes, deux rangements distincts |
| **Poser une unité sur une case occupée est refusé** | Deux unités ne se chevauchent jamais. Mieux vaut une erreur qu'un plateau incohérent |
| **Une valeur du domaine ne s'écrit jamais en clair** | `BLOCKS_EVERYBODY` et non `'everybody'`, `LOWER` et non `'lower'`. Le type se dérive de la liste des noms, comme `Direction` se dérive de `DIRECTIONS` (story 1.3). Un `switch` sur la liste complète devient exhaustif : TypeScript refuse d'oublier un cas |
| **Le corps du constructeur est fait de fonctions nommées** | `unitMasks`, `movementMasks`, `barredSides`, `sightMask`. Une boucle anonyme dans un constructeur ne se teste que par ricochet ; ces quatre-là se testent en face |
| **Ce que le type peut interdire, le code ne le vérifie pas** | Un `Terrain` qui arrête les ennemis **porte** son propriétaire. Pas de garde à l'exécution, donc pas de branche que les tests ne peuvent pas atteindre |
| **Personne ne se tient là où le sol le barre** *(ajouté le 2026-09-10, après la relecture)* | `withUnit` refuse une case dont le terrain barre le camp de l'unité, `withTerrain` refuse d'enterrer une unité. C'est ce que l'ADR-15 appelait « occuper la case », et ça n'a pas besoin d'une propriété : ça se lit sur `blocksMovement`. Une unité se tient sur **sa** forteresse, jamais dans celle d'en face |
| **Un `id` nomme une unité et une seule** *(ajouté le 2026-09-10, après la relecture)* | La story dit que l'`id` sert « à la reconnaître d'un tour à l'autre » ; deux unités pouvaient le partager. `withUnit` le refuse, `unitOf(id)` la retrouve |
| **Une valeur décidée se compare à son littéral** *(ajouté le 2026-09-10, après la relecture)* | `expect(moveCost(d4)).toBe(1)`, jamais `.toBe(BARE_MOVE_COST)` — comparer à la constante que le code renvoie ne prouve que l'égalité du code avec lui-même |

## Deux façons de se déplacer, un seul plateau

La story ne code aucune règle de déplacement — c'est la 1.6 et la 2.3. Mais elle doit fournir la matière aux **deux** formes qui existeront, sinon il faudra y revenir.

**Pas à pas, en dépensant des points.** Le héros, le Piquier, l'Éclaireur. Chaque case franchie coûte son `moveCost` — 1 en terrain nu, 2 dans un marais — et l'unité s'arrête quand son budget est épuisé.

**En glissant, jusqu'au premier obstacle.** Une unité à la façon d'une tour d'échecs : elle part dans une direction et va **aussi loin que la ligne est libre**. Aucun point n'est compté ; ce qui l'arrête, c'est `blocksMovement`, pas une distance.

Le plateau fournit donc les deux matières premières — `moveCost` par case, et le jeu de cases de ce qui barre la route — sans décider laquelle s'applique. C'est la carte de l'unité qui le dira (Epic 3).

## Ce que ça donnera à l'écran

```
$ npm run show-board occupied <position>     les unités
$ npm run show-board movement lower          ce qui barre la route au camp bas
$ npm run show-board movement upper          ← et ce n'est pas la même grille
$ npm run show-board sight                   ce qui arrête les rayons
```

*(Les positions se construiront à la main dans le code tant que la notation n'existe pas — c'est la story 1.5.)*

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **les trois jeux de cases diffèrent** | une unité, un sol muré et une forteresse posés côte à côte donnent **trois grilles différentes** |
| **la forteresse, des deux côtés** | `blocksMovement(LOWER)` ne la contient pas, `blocksMovement(UPPER)` la contient |
| **la forteresse ne coupe pas les rayons** | elle n'est pas dans `blocksSight()` |
| **le sol muré coupe tout** | il est dans les deux jeux de cases du déplacement **et** dans `blocksSight()` |
| une unité | dans les trois jeux de cases, quel que soit le camp |
| immuabilité | `withUnit`, `moveUnit`, `withTerrain` ne modifient jamais le plateau reçu |
| chevauchement | poser une unité sur une case occupée s'arrête sur une erreur |
| unité **sur** terrain | `unitAt` et `terrainAt` répondent tous les deux sur la même case |
| déplacement | `moveUnit` libère la case de départ et occupe l'arrivée, sans toucher au terrain |
| coût | une case nue coûte 1 · un terrain à `moveCost: 2` coûte 2 |
| cohérence des trois jeux de cases | après n'importe quelle suite d'opérations, `occupied()` = exactement les cases des unités |
| cases invalides | toutes les méthodes refusent une case hors plateau |
| **les quatre fonctions dérivées**, une par une | `unitMasks` sépare les camps · `barredSides` répond pour les trois valeurs de `MOVEMENT_BLOCKS` · `movementMasks` donne deux jeux de cases différents dès qu'une forteresse est là · `sightMask` part des unités |
| **la forteresse sans propriétaire ne compile pas** | un `@ts-expect-error` : `tsc` échoue le jour où cette ligne cesse d'être une erreur |
| **les affichages de `show-board`** | chaque affichage dessine, chaque exemple annoncé dans un message d'erreur marche vraiment, chaque refus a son message |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- Une même position donne **trois grilles distinctes** pour les trois questions, et **deux grilles distinctes** pour les deux camps.
- N'écrire qu'un seul jeu de cases de déplacement pour les deux camps fait tomber la suite.
- `Docs/commandes.md` documente les nouveaux affichages.
- **`scripts/` entre dans la mesure de couverture.** Ce qui dessine vit dans `scripts/board-views.ts`, testé ; l'entrée `show-board.ts` se réduit aux trois lignes qui lisent les arguments et impriment.

## Ce qui n'est pas dedans

Les formes de portée (1.6) · **le contrôle** (1.7) — ici on ne sait pas encore qui menace quoi · l'échec et le mat (1.8) · les cartes et leurs noms (Epic 3) · les effets du terrain sur les caractéristiques de son occupant, dont l'ADR-15 fixe la forme mais que seule la 1.7 appliquera.

## Les arbitrages, tranchés le 2026-09-09

1. **`side` = l'appartenance**, `homeZone` = les rangées où l'on déploie et invoque — ✅ retenu, et le glossaire est corrigé. Il disait « moitié du plateau », ce qui était **faux** : le PRD parle des rangées 1-2 et 7-8, soit un quart, le reste n'appartenant à personne. `spawnZone` disparaît : c'est la même zone, le PRD n'en distingue pas deux.
2. **Le plateau garde ses trois jeux de cases calculés** — ✅ retenu.
3. **Une case nue coûte 1 point** — ✅ retenu. Et la remarque qui va avec : **toutes les unités ne dépensent pas des points**. Celles qui glissent jusqu'au premier obstacle ignorent `moveCost` ; le plateau fournit les deux matières, voir la section « deux façons de se déplacer ».

## Les arbitrages ajoutés en cours d'implémentation, le 2026-09-09

Quatre remarques de l'utilisateur sur le code écrit, toutes retenues :

4. **Aucune chaîne de caractères en dur.** Des constantes nommées, reliées au type. Ajouté à la [règle de langue](../../.claude/rules/language.md) avec l'exemple.
5. **Les boucles du constructeur deviennent des fonctions nommées**, donc testables en face et non par ricochet.
6. **La garde inatteignable disparaît**, remplacée par un type qui rend le cas impossible à écrire. Signaler un défaut au relecteur alors qu'on peut le corriger est un mauvais réflexe.
7. **`scripts/` entre dans la mesure de couverture** — le point resté ouvert depuis la review 1.1, tranché ici.
