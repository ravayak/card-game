# STORY 1.3 — Les tables précalculées : voisines, rayons, entre-deux

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) ADR-03 (bitboards), ADR-02 (moteur pur) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — 2026-09-09

Relecture close, ses douze défauts traités. **97 tests**, couverture **100 %** (159/159 · 50/50 · 47/47 · 140/140).

## Objectif

Répondre instantanément à trois questions de géométrie pure, en les calculant **une fois pour toutes au démarrage** :

- *quelles sont les cases voisines de d4 ?* — les cases de fuite d'un héros
- *quelles cases séparent h1 de h5 ?* — l'interposition sur une ligne de tir
- *quelles cases un tireur en h1 peut-il atteindre vers le nord ?* — la base des portées

Ces trois réponses ne dépendent **que du plateau**, jamais de ce qui s'y trouve. On peut donc les figer une fois et ne plus jamais les recalculer.

## Ce qu'on construit

`packages/engine/src/board/geometry.ts`

```ts
// Les huit directions
type Direction = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
const ORTHOGONAL: Direction[];      // n, e, s, w
const DIAGONAL: Direction[];        // ne, se, sw, nw

// Un pas
step(square: Square, direction: Direction): Square | undefined;

// Les voisines, découpées au bord du plateau
neighbors(square: Square): SquareSet;             // les 8
orthogonalNeighbors(square: Square): SquareSet;   // les 4

// Les lignes
rayFrom(square: Square, direction: Direction): SquareSet;  // jusqu'au bord
ray(a: Square, b: Square): SquareSet;      // la ligne entière passant par les deux
between(a: Square, b: Square): SquareSet;  // strictement entre les deux

// Mesures
distance(a: Square, b: Square): number;    // en pas de héros
areAligned(a: Square, b: Square): boolean;
```

**Quatre des sept sont des tables**, calculées au chargement et lues à l'appel : `neighbors`, `orthogonalNeighbors`, `rayFrom`, `ray` et `between`.

**Trois restent calculées** : `step` refait la colonne et la rangée, `distance` fait deux soustractions, `areAligned` demande à `ray`. C'est de l'arithmétique en temps constant — une table de 4 096 entrées n'irait pas plus vite, et coûterait de la mémoire pour rien.

*(Un test retient cette répartition et échoue si elle change : il vérifie que les quatre tables rendent bien **le même objet** à deux appels, et que les trois autres n'en ont pas.)*

## Le piège à ne pas rater : le débordement de colonne

Les cases sont numérotées de 0 à 63, de gauche à droite puis de bas en haut. Un pas vers l'est, c'est donc `+1`.

**Sauf au bord droit.** Depuis `h1` (case 7), `+1` donne la case 8 — qui est `a2`, à l'autre bout du plateau et une rangée plus haut.

```
 2  a2 ← +1 depuis h1 : le pas « vers l'est » atterrit ici. FAUX.
 1  a1 b1 c1 d1 e1 f1 g1 h1
                          ↑ on est là
```

**Vérifier que le numéro reste entre 0 et 63 ne suffit pas** : la case 8 est parfaitement valide, elle est juste au mauvais endroit. C'est le bug classique des moteurs d'échecs, et il est silencieux — la partie continue avec une géométrie fausse.

La parade : après le pas, vérifier que **la colonne n'a pas sauté de plus d'une**. C'est ce que fait scalachess. Un test l'éprouve sur les quatre bords et les quatre coins.

## Ce que ça donne, concrètement

```
$ npm run show-board neighbors d4        $ npm run show-board neighbors a1
     a  b  c  d  e  f  g  h                   a  b  c  d  e  f  g  h
 5   .  .  ×  ×  ×  .  .  .               2   ×  ×  .  .  .  .  .  .
 4   .  .  ×  ⊙  ×  .  .  .               1   ⊙  ×  .  .  .  .  .  .
 3   .  .  ×  ×  ×  .  .  .
                                          3 voisines seulement, pas 8
```

C'est la propriété qui porte tout le jeu (PRD §3) : **au bord, un héros a moins de cases où fuir**. Elle sort de la géométrie, pas d'une règle.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Les quatre tables précalculées au chargement** | Leurs réponses ne dépendent que du plateau, et le moteur les interroge des centaines de fois par action. Les trois fonctions arithmétiques (`step`, `distance`, `areAligned`) restent calculées : une table n'irait pas plus vite |
| **`between` et `ray` en tableau de 64 × 64** | 4 096 entrées chacun, calculées en quelques millisecondes au démarrage. C'est l'approche de scalachess |
| **`ray(a, b)` vide si les cases ne sont pas alignées** | Plutôt qu'une erreur : « pas de ligne entre ces deux cases » est une réponse, pas une faute |
| **`distance` en pas de héros** *(distance de Tchebychev)* | C'est la seule qui nous intéresse : le héros se déplace d'une case dans les 8 directions, donc d4 → f6 fait 2 pas, pas 4 |
| **Les directions nommées** (`'n'`, `'ne'`…) plutôt que des nombres | `rayFrom(square, 'n')` se lit ; `rayFrom(square, 8)` ne se lit pas |
| **Un fichier `geometry.ts`**, distinct de `square.ts` | `square.ts` sait nommer une case ; `geometry.ts` sait comment les cases se rapportent entre elles |

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **le débordement de colonne** | `step(h1, 'e')` et `step(a1, 'w')` ne donnent rien · pareil pour les diagonales aux quatre coins |
| voisines au centre | `d4` en a **8** |
| voisines au bord | `a4` en a **5** · `d1` en a **5** |
| voisines aux coins | `a1`, `h1`, `a8`, `h8` en ont **3** chacun |
| voisines orthogonales | `d4` en a 4, `a1` en a 2 |
| symétrie | si `b` est voisine de `a`, alors `a` est voisine de `b`, sur les 64 × 64 |
| `rayFrom` | `rayFrom(h1, 'n')` = h2…h8, sept cases · `rayFrom(h1, 'e')` est vide · s'arrête au bord dans les 8 directions |
| `between` en ligne | `between(h1, h5)` = h2, h3, h4 |
| `between` en diagonale | `between(a1, d4)` = b2, c3 |
| `between` adjacentes | `between(h1, h2)` est **vide** — rien entre deux voisines |
| `between` non alignées | `between(a1, c2)` est **vide** |
| `between` symétrique | `between(a, b)` = `between(b, a)` sur les 4 096 paires |
| `ray` | contient les deux extrémités et tout ce qui est entre · vide si non alignées |
| `distance` | `d4` → `e5` = 1 · `a1` → `h8` = **7** · `a1` → `a8` = 7 · à soi-même = 0 |
| **la position du PRD §4.5** | `between(h2, h5)` = **h3 et h4**, les deux cases où l'on peut s'interposer contre l'archer *(corrigé le 2026-09-12 : cette ligne disait `between(h1, h5)`, or l'archer du §4.5 est en **h2** — de h1 le héros s'échappe par h6, la story 1.9 en a fait un test)* |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- `npm run show-board neighbors <case>` et `npm run show-board between <a> <b>` affichent les bonnes grilles.
- Le test du débordement de colonne échoue si on retire la vérification.
- `Docs/commandes.md` documente les nouveaux affichages.

## Ce qui n'est pas dedans

Le plateau et ses obstacles (1.4) — ici rien n'est bloqué par quoi que ce soit, on parle de géométrie **à vide**. Les formes de portée (1.6), le contrôle (1.7). Cette story ne sait pas ce qu'est une unité.

## Les arbitrages, tranchés le 2026-09-09

1. **`geometry.ts`**, un seul fichier — ✅ retenu.
2. **`show-board` accepte deux cases** pour `between` et `ray`. La règle « un argument au maximum » de la 1.2 devient **« chaque affichage déclare combien d'arguments il attend »**, vérifié pour chacune — ✅ retenu.
3. **Distance de Tchebychev** (8 directions) — ✅ retenue.
