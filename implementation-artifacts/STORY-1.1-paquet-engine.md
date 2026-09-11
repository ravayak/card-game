# STORY 1.1 — Le paquet `engine`

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) ADR-02 (moteur pur), ADR-07 (monorepo), ADR-13 (tests) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — validé le 2026-09-09, corrigé après review

**26 tests** · couverture **100 %** (46/46 · 20/20 · 13/13 · 41/41) · `npm run typecheck` et `npm run typecheck:engine` verts · `npm run show-board` opérationnel.

Les onze défauts de [REVIEW-STORY-1.1.md](REVIEW-STORY-1.1.md) sont traités, et les huit mutations qui survivaient aux tests sont désormais tuées — détail dans [HANDOVER-STORY-1.1.md](HANDOVER-STORY-1.1.md).

## Objectif

Poser le squelette du moteur : un paquet TypeScript **sans aucune dépendance**, testable en ligne de commande, que rien ne peut accidentellement coupler à React, au DOM ou à Supabase.

Et le prouver avec un premier morceau de code réel, pas un « hello world » : la conversion entre le nom d'une case (`h5`) et son numéro (`39`).

## Ce qui existe à la fin

```
package.json                    ← racine, déclare les espaces de travail
tsconfig.base.json              ← options TypeScript partagées
packages/
  engine/
    package.json
    tsconfig.json
    vitest.config.ts
    src/
      index.ts                  ← ce que le paquet expose
      no-dependencies.test.ts   ← garde-fou : échoue si une dépendance apparaît
      board/
        index.ts
        square.ts               ← la case : nom ↔ numéro, colonne, rangée
        square.test.ts
        text.ts                 ← le rendu texte d'un plateau
        text.test.ts
```

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Le monorepo naît maintenant**, pas à l'Epic 4 | `packages/engine` a besoin d'une racine. L'Epic 4 n'ajoutera plus que `apps/web` |
| **npm workspaces**, ni pnpm ni Turborepo | Suffisant pour trois paquets. On ajoutera un outil le jour où le temps de compilation fera mal |
| **ESM** (`"type": "module"`) | Le format moderne, celui que Next.js et vitest attendent |
| **TypeScript strict**, et **aucune étape de compilation** pour `engine` | Le paquet est consommé **en source** : Next.js le transpile, vitest le lit directement. Un build en moins à orchestrer. Il faudra en ajouter un le jour où le moteur tournera dans un serveur Colyseus |
| **vitest** | Déjà l'outil d'ENRProCalc. Rapide, lit le TypeScript sans configuration |
| **Zéro dépendance, garanti par deux tests** | Le premier lit le manifeste et refuse **toute** clé finissant par `dependencies` qui ne soit pas vide. Le second **lit les imports** de chaque fichier de production et refuse tout ce qui ne commence pas par `.` — sans lui, l'outillage vivant à la racine, le manifeste resterait vide même avec un import fautif |
| **Tests à côté du code** (`square.test.ts` près de `square.ts`) | On voit du premier coup d'œil ce qui est couvert |
| **Numérotation des cases : `a1` = 0, `h8` = 63** | Voir le détail ci-dessous. C'est la convention de scalachess, dont on empruntera des tables précalculées |
| **eslint reporté à l'Epic 4** | Le mode strict de TypeScript suffit ici. eslint arrivera avec l'application |
| Node 24, npm 11 | Ce qui est installé sur la machine |

### Le détail de la numérotation

Le moteur ne manipule pas `"h5"` mais un nombre de 0 à 63 — c'est ce qui rend les opérations sur les bitboards possibles.

```
      a   b   c   d   e   f   g   h
  8  56  57  58  59  60  61  62  63
  7  48  49  50  51  52  53  54  55
  6  40  41  42  43  44  45  46  47
  5  32  33  34  35  36  37  38  39   ← h5 = 39
  4  24  25  26  27  28  29  30  31
  3  16  17  18  19  20  21  22  23
  2   8   9  10  11  12  13  14  15
  1   0   1   2   3   4   5   6   7
```

On part d'en bas à gauche, on va vers la droite, puis on monte : `numéro = (rangée − 1) × 8 + colonne`.

L'autre convention possible serait `a8 = 0` (en haut à gauche, comme on lit). **On ne la prend pas** parce que scalachess et chessops utilisent `a1 = 0`, et qu'on leur empruntera des tables précalculées — notamment « quelles cases se trouvent entre telle et telle case », qui sert à l'interposition. Ces tables sont des **listes de numéros** : avec une autre numérotation, chaque numéro désignerait une autre case, et les résultats seraient faux **sans aucune erreur pour le signaler**.

Choix irréversible en pratique : tout le moteur en dépend.

## Le premier morceau de code

`square.ts` expose le vocabulaire de base, et rien d'autre :

```ts
export type Square = number;              // 0 à 63

export function squareOf(file: number, rank: number): Square
export function fileOf(square: Square): number      // 0 = a … 7 = h
export function rankOf(square: Square): number      // 0 = rangée 1 … 7 = rangée 8
export function squareFromName(name: string): Square   // "h5" → 39
export function squareName(square: Square): string     // 39 → "h5"
```

Pourquoi commencer par là : **tous les tests des stories suivantes s'écriront avec `"h5"`**, pas avec `39`. Un test illisible est un test qu'on n'écrit pas.

## Les tests de cette story

| Test | Ce qu'il vérifie |
|---|---|
| écrire puis relire | `squareName(squareFromName(n)) === n` pour les 64 cases |
| les coins | `a1` → 0 · `h1` → 7 · `a8` → 56 · `h8` → 63 |
| l'exemple du PRD | `h5` → 39 |
| colonne et rangée | `fileOf(39)` → 7 · `rankOf(39)` → 4 |
| entrée invalide | `"z9"`, `"h"`, `""` → une erreur claire, pas un `NaN` silencieux |
| garde-fou | `packages/engine/package.json` n'a aucune dépendance |

## Voir le plateau sans écran

Les tests unitaires prouvent que le moteur dit vrai, mais ils ne permettent pas de **regarder**. On ajoute donc, dès cette story, un affichage du plateau en texte :

```
    a  b  c  d  e  f  g  h
 6  .  .  .  .  .  M  ×  ×
 5  .  .  .  .  .  .  ×  ♚
 4  .  .  .  .  .  .  ×  ×
 1  .  .  .  .  .  .  .  A
```

Un petit script en ligne de commande affiche une position, ses cases contrôlées, l'échec. Sans navigateur, sans interface — c'est ce qui permet de **vérifier de ses yeux** dès l'Epic 1, et c'est aussi ce qui rendra les échecs de test lisibles.

À cette story, l'affichage se limite à la grille vide et aux numéros de cases : il n'y a encore ni unité ni contrôle. Il s'enrichira à chaque story, et rejoindra la notation textuelle en 1.5 — écrire et lire une position, c'est le même travail.

## Comment on sait que c'est fini

- `npm test` passe depuis la racine.
- `npx tsc --noEmit` ne signale rien.
- `packages/engine/package.json` a un bloc `dependencies` vide, et le test qui le vérifie passe.
- Aucun fichier du paquet n'importe quoi que ce soit d'extérieur.
- Un script en ligne de commande affiche la grille et la numérotation des 64 cases.

## Ce qui n'est pas dedans

Les bitboards (1.2) · les tables de voisinage (1.3) · le plateau (1.4) · l'application Next.js (Epic 4) · Supabase · eslint · la moindre règle de jeu.

## Réalisé — 2026-09-09

19 tests passent, les deux vérifications de types sont vertes, `npm run show-board` affiche la grille.

**Écarts par rapport au plan, tous assumés :**

| Écart | Pourquoi |
|---|---|
| `vitest.config.ts` **à la racine**, pas dans le paquet | Une seule configuration couvre tous les paquets. On en ajoutera une par paquet le jour où leurs réglages divergeront |
| Le script d'affichage vit dans **`scripts/` à la racine**, pas dans le moteur | Le moteur **renvoie une chaîne**, le script l'affiche. C'est ce qui lui permet de n'avoir ni `console` ni types Node (ADR-02) |
| Les outils (`vitest`, `typescript`, `tsx`, `@types/node`) sont des dépendances de **développement à la racine** | `packages/engine/package.json` ne porte alors **aucune** dépendance, même de développement. Le test de garde vérifie les trois blocs |
| Ajout de `renderGrid(cell)` à côté de `renderSquareNumbers()` | La forme générique : elle deviendra l'affichage d'une position complète en story 1.5 |
| Ajout de `isSquare()` et `allSquares()` | Le garde de type et l'itération, dont tous les tests suivants auront besoin |
| **Un dossier par domaine** : le code vit dans `src/board/`, pas à la racine de `src/` | Le moteur va grossir (`match/`, `cards/`). La convention est inscrite dans la règle d'organisation du dépôt |
| `debug.ts` renommé **`board/text.ts`** | Il rend un plateau ; « debug » ne disait pas ce qu'il fait |

**Le garde-fou d'isolation, vérifié.** Ajouter `console.log(...)` ou `document.title = ...` dans le moteur fait échouer `npm run typecheck:engine` :

```
error TS2584: Cannot find name 'console'.
error TS2584: Cannot find name 'document'.
```

**Précision, corrigée après review :** la compilation tient les **globales** (`console`, `document`, `process`), pas les **imports** — `import { expect } from 'vitest'` dans le moteur passerait `typecheck:engine` sans broncher. Ce sont les **imports** que tient le test de `dependencies.test.ts`. Deux garde-fous, deux périmètres.

## Ce que je te demande de trancher

1. **Le monorepo dès maintenant** — d'accord, ou tu préfères que `packages/engine` vive seul et qu'on assemble à l'Epic 4 ?
2. **Pas d'étape de compilation** pour le moteur, consommé en source — d'accord ?
3. **`a1` = 0** plutôt que `a8` = 0 — la convention de scalachess, dont on empruntera les tables. Je la recommande fortement.
