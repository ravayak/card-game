# STORY 1.1 — Le paquet `engine`

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) ADR-02 (moteur pur), ADR-07 (monorepo), ADR-13 (tests) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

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
      square.ts                 ← la case : nom ↔ numéro, colonne, rangée
      square.test.ts
      index.ts                  ← ce que le paquet expose
      no-dependencies.test.ts   ← garde-fou : échoue si une dépendance apparaît
```

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Le monorepo naît maintenant**, pas à l'Epic 4 | `packages/engine` a besoin d'une racine. L'Epic 4 n'ajoutera plus que `apps/web` |
| **npm workspaces**, ni pnpm ni Turborepo | Suffisant pour trois paquets. On ajoutera un outil le jour où le temps de compilation fera mal |
| **ESM** (`"type": "module"`) | Le format moderne, celui que Next.js et vitest attendent |
| **TypeScript strict**, et **aucune étape de compilation** pour `engine` | Le paquet est consommé **en source** : Next.js le transpile, vitest le lit directement. Un build en moins à orchestrer. Il faudra en ajouter un le jour où le moteur tournera dans un serveur Colyseus |
| **vitest** | Déjà l'outil d'ENRProCalc. Rapide, lit le TypeScript sans configuration |
| **Zéro dépendance, garanti par un test** | Un test lit `package.json` et échoue si `dependencies` n'est pas vide. La règle se défend toute seule au lieu de reposer sur la vigilance |
| **Tests à côté du code** (`square.test.ts` près de `square.ts`) | On voit du premier coup d'œil ce qui est couvert |
| **Numérotation des cases : `a1` = 0, `h8` = 63** | Convention des échecs (`index = (rangée − 1) × 8 + colonne`). C'est celle de scalachess, donc les tables qu'on lui empruntera s'appliqueront sans traduction |
| **eslint reporté à l'Epic 4** | Le mode strict de TypeScript suffit ici. eslint arrivera avec l'application |
| Node 24, npm 11 | Ce qui est installé sur la machine |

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
| aller-retour | `squareName(squareFromName(n)) === n` pour les 64 cases |
| les coins | `a1` → 0 · `h1` → 7 · `a8` → 56 · `h8` → 63 |
| l'exemple du PRD | `h5` → 39 |
| colonne et rangée | `fileOf(39)` → 7 · `rankOf(39)` → 4 |
| entrée invalide | `"z9"`, `"h"`, `""` → une erreur claire, pas un `NaN` silencieux |
| garde-fou | `packages/engine/package.json` n'a aucune dépendance |

## Comment on sait que c'est fini

- `npm test` passe depuis la racine.
- `npx tsc --noEmit` ne signale rien.
- `packages/engine/package.json` a un bloc `dependencies` vide, et le test qui le vérifie passe.
- Aucun fichier du paquet n'importe quoi que ce soit d'extérieur.

## Ce qui n'est pas dedans

Les bitboards (1.2) · les tables de voisinage (1.3) · le plateau (1.4) · l'application Next.js (Epic 4) · Supabase · eslint · la moindre règle de jeu.

## Ce que je te demande de trancher

1. **Le monorepo dès maintenant** — d'accord, ou tu préfères que `packages/engine` vive seul et qu'on assemble à l'Epic 4 ?
2. **Pas d'étape de compilation** pour le moteur, consommé en source — d'accord ?
3. **`a1` = 0** plutôt que `a8` = 0 — c'est la convention de scalachess, dont on empruntera les tables. Je la recommande fortement.
