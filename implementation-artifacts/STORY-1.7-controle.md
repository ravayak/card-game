# STORY 1.7 — Le contrôle, à partir de la case où l'unité se tient

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) **ADR-15** (le terrain et l'ordre de calcul), ADR-04 (aucun nombre en dur), ADR-05 · [PRD §4.1](../Docs/PRD.md) (ce que contrôler veut dire) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — 2026-09-10

Relecture close, ses quinze défauts traités. **333 tests**, couverture **100 %** (528/528 · 253/253 · 120/120 · 476/476), zéro mutation survivante.

## Objectif

La story 1.6 répond à *« quelles cases cette forme atteint-elle depuis là ? »*. Celle-ci répond à la vraie question du jeu :

> **Quelles cases cette unité **contrôle**-t-elle ?**

Et la différence tient en une phrase du PRD §4.1 :

> **Le héros adverse ne peut pas mettre les pieds sur une case contrôlée.** C'est le seul effet du contrôle sur un héros — et c'est uniquement ça qui mate.

## L'exemple qui porte toute la story

Un archer de portée 4, orienté au nord. On le déplace d'une case, sur une **colline** :

```
$ npm run show-board control d1 "d1:archer@lower/ray:4:n"      … et une case plus haut, sur la colline

 6   .  .  .  .                                                 6   .  .  .  ×
 5   .  .  .  ×                                                 5   .  .  .  ×
 4   .  .  .  ×                                                 4   .  .  .  ×
 3   .  .  .  ×                                                 3   .  .  .  ×
 2   .  .  .  ×                                                 2   .  .  .  ⊙  ← la colline
 1   .  .  .  ⊙                                                 1   .  .  .  .

     4 cases contrôlées                                              5 cases contrôlées
```

**La même unité, la même carte, un contrôle différent.** Ce n'est pas la colline qui contrôle : c'est l'archer, **modifié par la case où il se tient**.

## Le piège : le contrôle n'est pas une propriété de l'unité

C'est tentant de calculer le contrôle une fois et de le garder sur l'unité. **On ne peut pas.** L'ADR-15 le dit et fige l'ordre :

> **Le contrôle d'une unité dépend de la case où elle se tient.** `controlOf(unit, board)`, jamais `controlOf(unit, occupied)`.
>
> *(L'ADR l'écrivait en français — `contrôleDe(unité, plateau)` — ce que la règle de langue interdit pour un identifiant. Corrigé dans l'ADR le 2026-09-10, après la relecture.)*
>
> 1. **caractéristiques effectives** = base de la carte + modificateurs du terrain occupé *(+ auras, + sorts, plus tard)* ;
> 2. **jeux de cases contrôlées**, calculés à partir des caractéristiques effectives — **jamais des valeurs de la carte** ;
> 3. échec et cases de fuite *(1.8)* ;
> 4. **recherche de mat**, qui **recalcule à chaque déplacement simulé**.

Le point 4 est celui qui condamne toute mise en cache. La recherche de mat de la story 1.8 déplacera des unités des milliers de fois, et **bouger sur un marais change l'unité**. Une valeur retenue sur l'unité serait fausse au premier déplacement simulé — et fausse en silence.

**Et le terrain qui compte est celui sous le tireur, pas celui sous la cible.** Une colline en d2 aide l'archer qui s'y tient ; elle n'aide personne à tirer *sur* d2. C'est une inversion facile à écrire et invisible à la lecture.

## Ce qu'on construit

### 1. Une unité dit ce qu'elle sait faire

Aujourd'hui, `Unit` ne sait rien d'elle-même. Pour que `controlOf(unit, board)` ait un sens, elle doit porter sa portée :

```ts
type Unit = {
  id: string;
  side: Side;
  square: Square;
  coverage: Coverage;   // ← ce qu'elle atteint : forme, portée, orientation
};
```

**Par défaut, une unité ne contrôle rien** — c'est le Pavois de `Docs/cartes-communes.md`, *« un corps pur, qui arrête les rayons et rien d'autre »* (PRD §6.2). Toutes les positions écrites jusqu'ici restent donc valables sans une retouche.

*(À l'Epic 3, `coverage` sera rempli depuis la carte. Ici on l'écrit à la main.)*

### 2. Le terrain modifie son occupant

```ts
type Terrain = {
  … blocksMovement, blocksSight, moveCost …
  rangeBonus?: number;   // ← une colline : +1. Un marais : −1
};
```

Un seul modificateur, et l'ADR-15 dit pourquoi il doit rester seul et petit :

> **Le terrain qui touche au contrôle est le plus puissant du jeu**, le contrôle étant la condition de victoire. Une colline à +1 de portée vaut plus que n'importe quelle case qui inflige des dégâts. Ces effets restent **petits (±1) et rares**.

### 3. La fonction

```ts
/** Les caractéristiques de l'unité une fois la case où elle se tient prise en compte. */
effectiveCoverage(unit: Unit, board: Board): Coverage;

/** Les cases que cette unité contrôle, sur ce plateau. */
controlOf(unit: Unit, board: Board): SquareSet;
```

Deux fonctions et non une, parce que **l'étape 1 de l'ADR-15 doit être visible et testable seule**. Les auras et les sorts viendront s'ajouter là, et nulle part ailleurs.

## Ce que la notation gagne

Un placement d'unité peut dire ce qu'elle atteint, après un `/` :

```
h5:hero@upper                    une unité qui ne contrôle rien
d1:archer@lower/ray:4:n          un archer : rayon droit, portée 4, vers le nord
d4:pike@lower/cross:1            un piquier : les quatre cases voisines
```

C'est la même écriture que l'argument de l'affichage `coverage` de la 1.6 — un mot de plus à apprendre, pas deux.

Et le terrain gagne un mot :

```
d2:range-up-1                    une colline
c3:cost-2+range-down-1           un marais : on y entre pour 2, et on y voit moins loin
```

*(Le signe s'écrit en toutes lettres : `+` sépare déjà deux mots, donc `range+1` serait lu comme `range` et `1`. Corrigé le 2026-09-10, après la relecture — la story annonçait `range+1`.)*

## Les décisions

| Décision | Pourquoi |
|---|---|
| **`controlOf(unit, board)`**, jamais un jeu de cases | C'est la signature que l'ADR-15 a arrêtée, et la raison est le point 4 : la recherche de mat recalcule à chaque déplacement simulé |
| **Rien n'est mis en cache sur l'unité** | Une unité qui bouge change de caractéristiques. Un contrôle retenu serait faux au premier déplacement, et faux en silence |
| **`effectiveCoverage` est une fonction à part** | C'est l'étape 1 de l'ordre figé. Les auras et les sorts s'y brancheront ; les avoir mélangées au calcul du jeu de cases aurait rendu l'ajout risqué |
| **Une unité sans portée ne contrôle rien** | C'est le Pavois, et ça garde valables toutes les positions déjà écrites |
| **Un seul modificateur de terrain : `rangeBonus`** | L'ADR-15 le désigne comme le seul qui touche au chemin critique. Les autres effets qu'il liste — forêt intouchable à distance — attendent, et c'est écrit plus bas |
| **Le moteur ne plafonne pas la portée** | ADR-04 : aucun nombre en dur. Le PRD §4.1 porte bien un plafond — *« ACTÉ — les rayons ont une portée maximale (4 cases) »* — mais le nombre est entre parenthèses, donc provisoire, et le §12 le liste comme hypothèse. **Rien ici n'en dépend** : une colline donne `+1`, le moteur additionne, et c'est la conception des cartes qui décidera un jour si ce total est acceptable |
| **La portée effective ne descend jamais sous zéro** | Un marais à −1 sur une unité de portée 1 donne 0, pas −1 : elle ne contrôle plus rien. Un nombre négatif serait refusé par `coveredFrom` |

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **l'exemple de la story** | archer portée 4 en d1 → **4 cases** · le même en d2 sur une colline → **5 cases** |
| **le marais retire** | le même archer sur `range-1` → **3 cases** |
| **la case du tireur, pas celle de la cible** | une colline sur une case **visée** ne change **rien** au contrôle de l'archer |
| **cumul refusé, ou pas** | deux terrains ne peuvent pas se cumuler : une case, un terrain (ADR-15) |
| **portée effective à zéro** | portée 1 sur un marais à −1 → contrôle **vide**, pas d'erreur |
| **jamais négative** | portée 0 sur un marais à −1 → contrôle vide |
| **une unité sans portée** | contrôle vide, quelle que soit la case |
| **rien n'est mis en cache** | on déplace l'unité de la colline vers une case nue : le contrôle **redescend** à 4. Et deux appels successifs sur des plateaux différents donnent des résultats différents |
| **`effectiveCoverage` seule** | la forme et l'orientation ne changent pas · seule la portée bouge · la valeur de la carte n'est jamais modifiée |
| **le contrôle est bloqué comme la couverture** | tout ce que la 1.6 prouve reste vrai : une unité, un sol muré, une forêt arrêtent le rayon · une forteresse non |
| **la notation** | `/ray:4:n` se lit et se réécrit · `range-up-1` et `range-down-1` aussi · une unité sans `/` ne contrôle rien |
| **les refus** | `/disk:4:n` · **`/ray:4` sur une forme qui exige une orientation** · `/ray:4:up` · `/cross:1:n` · `range-up-x` · `range-up-0` — **tous à la lecture**, pas au premier calcul |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Lire `unit.coverage` au lieu de `effectiveCoverage(unit, board)` fait tomber la suite** — c'est le critère qui prouve que le piège est traité.
- **Prendre le terrain de la case visée au lieu de celle du tireur fait tomber la suite.**
- `npm run show-board control <case> "<position>"` dessine l'exemple de la story.
- `Docs/commandes.md` documente le nouvel affichage et les deux mots nouveaux de la notation.

## Ce qui n'est pas dedans

- **Le contrôle par camp**, l'échec, les cases de fuite, l'acculé : story **1.8**. Ici on répond pour **une** unité.
- **L'asymétrie héros / minion** (PRD §4.1) — *une case contrôlée est un mur pour un héros, franchissable pour un minion*. C'est une règle de **déplacement**, elle vit là où l'on déplace : 1.8 pour les cases de fuite du héros, 2.3 pour le reste.
- **La forêt « intouchable à distance »** (ADR-15). C'est une propriété de la **cible**, pas du tireur, et elle change la nature du calcul : il ne suffirait plus de partir de l'unité, il faudrait aussi filtrer les cases d'arrivée. À concevoir à part.
- **Les auras et les sorts** qui modifient une portée — le Banneret, l'Œil du chasseur. `effectiveCoverage` est le point où ils se brancheront, et c'est tout ce que cette story leur doit.
- **Tuer.** Contrôler et tuer sont la même portée dans les règles de base, mais le PRD §6.2 les sépare pour certaines cartes *(la Reine contrôle sans tuer)*. Ici on ne calcule que le contrôle.

## Les arbitrages, tranchés le 2026-09-10

1. **`Unit` porte sa portée**, et la notation l'écrit après un `/` — `d1:archer@lower/ray:4:n`, l'absence valant « ne contrôle rien » — ✅ retenu.
2. **Un seul modificateur de terrain, `rangeBonus`** — ✅ retenu. Une colline donne `+1`, et rien d'autre n'est développé sur le terrain pour l'instant.

### Un arbitrage que je n'aurais pas dû poser

J'avais demandé si le plafond de portée du PRD §4.1 portait sur la portée imprimée ou sur la portée effective. **La question ne se pose pas ici** : le moteur ne connaît aucun nombre (ADR-04), il additionne, et c'est tout. Le plafond existe bien dans le PRD — *« ACTÉ — les rayons ont une portée maximale (4 cases) »* — mais son chiffre est entre parenthèses, donc provisoire, et le §12 le liste explicitement comme une hypothèse à caler sur table.

**Ce qui est décidé ici, et qui suffit :** la portée effective ne descend **jamais sous zéro**. Un marais à `−1` sur une unité de portée 1 donne 0 — elle ne contrôle plus rien. C'est un plancher, pas un plafond, et il est nécessaire parce que `coveredFrom` refuse une portée négative.
