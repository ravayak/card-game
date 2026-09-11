# STORY 1.5 — Écrire une position en une ligne

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) ADR-02 (moteur pur), ADR-05 (aucune carte en dur), ADR-15 (le terrain) · [PRD §4.5](../Docs/PRD.md) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — 2026-09-10

Relecture close, ses onze défauts traités. **226 tests**, couverture **100 %** (394/394 · 154/154 · 106/106 · 348/348), zéro mutation survivante.

## Le problème, tel qu'il se pose aujourd'hui

Voici la position de mat du PRD §4.5, écrite avec ce qu'on a :

```ts
const board = Board.empty()
  .withUnit({ id: 'hero', side: UPPER, square: squareFromName('h5') })
  .withUnit({ id: 'melee', side: LOWER, square: squareFromName('f5') })
  .withUnit({ id: 'archer', side: LOWER, square: squareFromName('h1') });
```

Trois unités, six lignes. Les stories 1.6 à 1.9 en demanderont des dizaines, avec du terrain en plus. L'epic l'avait vu venir :

> **la notation vient tôt (story 1.5, juste après le plateau) : à partir de là, chaque test s'écrit en une ligne au lieu de quinze.**

La même position, après cette story :

```ts
const board = parsePosition('h5:hero@upper f5:melee@lower h1:archer@lower');
```

Et la dette que j'ai laissée en 1.4 se rembourse au passage : `show-board` porte une position **écrite en dur dans le script**, parce que la notation n'existait pas.

## Ce qu'on écrit

Un **placement** par case, séparés par des espaces. Chacun dit : *quelle case*, *quoi*.

```
h5:hero@upper                      une unité : case, identifiant, camp
e4:blocks-all+blocks-sight         du terrain : case, ce qu'il fait
```

Le `@` tranche : **avec, c'est une unité ; sans, c'est du terrain.** Un identifiant d'unité ne contient donc ni `@`, ni `:`, ni espace.

### Le vocabulaire du terrain — des propriétés, jamais des noms de carte

| Ce qu'on écrit | Ce que ça pose | La carte que ça se trouve être |
|---|---|---|
| `blocks-all` | `blocksMovement: everybody` | un sol muré |
| `blocks-upper` | `blocksMovement: enemies`, propriétaire **lower** | la forteresse du camp bas |
| `blocks-lower` | `blocksMovement: enemies`, propriétaire **upper** | la forteresse du camp haut |
| `blocks-sight` | `blocksSight: true` | |
| `cost-2` | `moveCost: 2` | un marais |

On les combine avec `+` :

```
e4:blocks-all+blocks-sight     un sol muré — mais la notation ne connaît aucun nom
c5:blocks-sight+cost-2         une forêt
f4:blocks-upper                une forteresse du camp bas
```

**Aucun nom de carte n'entre dans le moteur** — c'est ADR-05, et c'est le contrôle mécanique que l'epic vient de se donner. On écrit ce que le terrain **fait**, jamais ce qu'il **est**. Une carte déclarera ces propriétés en JSON à l'Epic 3.

**Une remarque sur `blocks-upper`** : on nomme **le camp barré**, pas le propriétaire. Écrire `owner: lower` obligerait à faire le raisonnement à l'envers à chaque lecture. Ici la case porte ce qu'on veut savoir : qui ne passe pas.

### Une position complète

```
d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2
```

C'est exactement la position que `show-board` dessine aujourd'hui en dur.

### L'ordre n'a pas d'importance

**Le sol existe avant ce qui se tient dessus.** Quel que soit l'ordre écrit, on pose **tout le terrain d'abord**, puis les unités. Sinon `c3:wader@lower c3:cost-2` marcherait et `c3:cost-2 c3:wader@lower` aussi, mais pour de mauvaises raisons — et poser un sol muré après une unité échouerait selon la façon dont on a tapé la ligne.

## Ce qu'on construit

`packages/engine/src/board/notation.ts`

```ts
parsePosition(text: string): Board;    // le texte devient un plateau
renderPosition(board: Board): string;  // et le plateau redevient du texte
```

`renderPosition` écrit une forme **canonique** : le terrain d'abord, les unités ensuite, chacun dans l'ordre des cases (a1 → h8). Deux plateaux égaux donnent donc la même ligne, ce qui rend les comparaisons de tests lisibles.

## Le piège : écrire puis relire ne prouve rien tout seul

C'est tentant d'écrire un seul test et de se croire couvert :

```ts
expect(parsePosition(renderPosition(board))).toEqual(board);   // ⚠️
```

**Il passe même si les deux fonctions sont fausses ensemble.** Si `renderPosition` écrit les rangées à l'envers et que `parsePosition` les relit à l'envers, on retrouve exactement la même chose et la notation ne veut pourtant rien dire. On aurait comparé le code à lui-même.

C'est **exactement le premier défaut trouvé à la relecture de la 1.4** : `expect(moveCost(d4)).toBe(BARE_MOVE_COST)` contre `return … ?? BARE_MOVE_COST`. Le test passait quelle que soit la valeur.

**La parade, et elle est obligatoire :**

1. **Des positions comparées à du texte écrit à la main.** `parsePosition('h5:hero@upper')` donne une unité **en case 39**, vérifié par `unitAt(squareFromName('h5'))`, pas en réécrivant puis relisant.
2. **Le rendu comparé à un texte écrit à la main lui aussi** : un plateau construit à la main avec l'API de la 1.4 doit rendre **une chaîne exacte**, écrite en clair dans le test.
3. **Écrire puis relire en plus**, jamais à la place — et dans les deux sens : `parse(render(b))` et `render(parse(t))`.
4. **Une mutation le prouvera** : inverser les rangées dans les deux fonctions à la fois doit faire tomber la suite. Si elle survit, les tests ne valent rien.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Une liste de placements**, pas une grille façon FEN | Une case porte **une unité *et* un terrain** — un glyphe par case ne peut pas dire les deux. Et une unité porte un identifiant et un camp, un terrain porte trois propriétés : ça ne tient pas dans une lettre. La grille reste le travail de `show-board`, qui la dessine déjà |
| **Écrire, ce n'est pas lire** | La notation sert à **écrire** une position en une ligne ; `show-board` sert à la **regarder**. Deux besoins, deux formes, et on n'essaie pas de faire une chose qui fasse les deux à moitié |
| **Le terrain se décrit par ses effets** | ADR-05. `blocks-all`, jamais un nom de carte |
| **Le camp barré, pas le propriétaire** | `blocks-upper` se lit sans réfléchir ; `owner: lower` demande de retourner la phrase |
| **Le terrain d'abord, les unités ensuite**, quel que soit l'ordre écrit | Le plateau refuse déjà une unité sous un sol muré (1.4). Sans ordre fixe, la même ligne passerait ou échouerait selon la façon dont elle est tapée |
| **Les erreurs du plateau remontent telles quelles** | `parsePosition('e4:blocks-all e4:ghost@lower')` échoue avec le message du plateau — « e4 carries terrain that bars lower ». La notation ne réinvente pas les invariants de la 1.4, elle s'appuie dessus |
| **Une position vide s'écrit `''`** | Et `renderPosition(Board.empty())` rend `''`. Le cas dégénéré a une réponse, pas une exception |

## Ce que ça change ailleurs

**`show-board` prend une position en argument** et la position en dur disparaît du script :

```bash
npm run show-board occupied "h5:hero@upper f5:melee@lower h1:archer@lower"
npm run show-board movement upper "d4:pikeman@lower f4:blocks-upper"
npm run show-board sight "c5:blocks-sight+cost-2"
```

C'est ce que la story 1.4 annonçait : *« les positions se construiront à la main dans le code tant que la notation n'existe pas — c'est la story 1.5 »*.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **une unité retrouvée telle quelle** | `parsePosition('h5:hero@upper')` → `unitAt(h5)` a l'id `hero` et le camp `upper` · rien ailleurs |
| **les deux camps** | `@lower` et `@upper` donnent bien des camps différents |
| **chaque mot du terrain**, un par un | `blocks-all` · `blocks-lower` · `blocks-upper` · `blocks-sight` · `cost-2` — chacun vérifié sur les jeux de cases du plateau, pas sur le texte |
| **la combinaison** | `blocks-all+blocks-sight` pose bien **les deux** |
| **la forteresse, des deux côtés** | `f4:blocks-upper` → `blocksMovement(upper)` la contient, `blocksMovement(lower)` non |
| **unité sur terrain** | `c3:cost-2 c3:wader@lower` → les deux répondent sur c3 |
| **l'ordre n'importe pas** | les deux ordres donnent le **même** plateau, et `c3:wader@lower c3:cost-2` marche aussi |
| **le rendu comparé à un texte écrit à la main** | un plateau construit avec l'API rend **une chaîne littérale exacte**, écrite en clair |
| **la forme canonique** | terrain avant unités, cases dans l'ordre a1 → h8 |
| **écrire puis relire, dans les deux sens** | sur la position du PRD §4.5 et sur une position portant les cinq mots de terrain |
| **la position vide** | `''` dans les deux sens |
| **les refus** | case inconnue (`z9`) · mot de terrain inconnu · unité sans camp (`h5:hero`) · camp inconnu (`h5:hero@red`) · deux unités sur une case · deux unités de même id · unité dans un sol muré *(message du plateau)* |
| **la position du PRD §4.5** | une ligne, et le mat de référence est là |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** sur `packages/` et `scripts/` · les deux `typecheck` sont verts.
- **Inverser les rangées dans `parsePosition` et `renderPosition` en même temps fait tomber la suite.** C'est le seul critère qui prouve qu'écrire puis relire n'est pas creux.
- La position en dur a disparu de `scripts/board-views.ts`.
- `Docs/commandes.md` documente le nouvel argument des affichages.

## Ce qui n'est pas dedans

Les formes de portée (1.6) · le contrôle (1.7) · l'échec (1.8). La notation ne dit **rien** de ce qu'une unité sait faire : pas de portée, pas d'orientation, pas de classe. Ce sont les cartes, Epic 3 — et le jour venu, un placement gagnera un champ, pas une refonte. Rien non plus sur le tour de jeu, la mana ou la main : ce n'est pas une sauvegarde de partie, c'est une position sur un plateau.

## Les arbitrages, tranchés le 2026-09-10

1. **Une liste de placements `case:quoi`** — ✅ retenu. Pas de grille façon FEN : une case porte une unité **et** un terrain, un glyphe n'en tient qu'un.
2. **Des propriétés en toutes lettres** — ✅ retenu. `blocks-all+blocks-sight`, pas de symboles courts : ça se lit sans manuel, et une ligne de test n'a pas besoin d'être courte.
3. **`show-board` prend la position en argument** — ✅ retenu, et la position en dur disparaît du script. C'est la dette que la 1.4 avait reportée ici.

## Les arbitrages ajoutés après la review, le 2026-09-10

4. **N'importe quelle espace sépare deux placements**, retours à la ligne et tabulations compris — une position longue s'écrit sur plusieurs lignes dans un test. C'était un comportement non décidé et non prouvé (trouvé à la relecture).
5. **Un placement dit chaque chose une fois.** `cost-2+cost-3`, `blocks-sight+blocks-sight` et `blocks-all+blocks-all` sont refusés du même refus, comme la même case écrite deux fois. Une position **décrit** un état, elle ne l'enchaîne pas (trouvé à la relecture).
6. **Un identifiant d'unité commence par une lettre ou un chiffre.** `-` et `...` ne sont pas des noms (constat 6). En revanche `e4:blocks-all@upper` **reste** une unité : le `@` décide seul, et un test le retient plutôt que de le corriger.
