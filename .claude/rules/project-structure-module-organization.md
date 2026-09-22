# Organisation du dépôt

```
package.json              racine — déclare les espaces de travail npm
tsconfig.base.json        options TypeScript partagées

packages/
  engine/                 le moteur de règles — TypeScript pur, ZÉRO dépendance
  rules/                  les réglages — default.json, les chiffres du PRD (ADR-04)
  cards/                  les cartes — JSON

apps/
  web/                    l'application Next.js            (Epic 4)
  server/                 le serveur Colyseus              (phase 3)

supabase/
  migrations/             le schéma de la base             (Epic 5)

scripts/                  les outils en ligne de commande
  show-board.ts           l'entrée : lit les arguments, imprime — RIEN d'autre
  board-views.ts          ce qu'elle dessine, en fonctions qui renvoient du texte

Docs/                     PRD, architecture, audits — en français
planning-artifacts/       les epics
implementation-artifacts/ les stories techniques
```

## Dans le moteur : un dossier par domaine

```
packages/engine/src/
  index.ts                  ce que le paquet expose (réexporte les dossiers)
  no-dependencies.test.ts   le garde-fou, qui parle du paquet lui-même

  board/                    Epic 1 — la géométrie
    index.ts                réexporte le dossier, et rien d'autre
    square.ts               la case : nom, numéro, coordonnées
    text.ts                 le rendu texte d'un plateau
    …                       square-set, tables, control, notation

  match/                    Epic 2 — le tour, les activations, les cristaux, le mat
  cards/                    ce que le moteur sait d'une carte : `Card` (id, coût par couleur, unité posée)
                            depuis la 2.4 — l'Epic 3 y ajoute les sélecteurs et les effets
  classes/                  les classes de héros et leurs crochets (2.5) — ne dépend de rien ;
                            le plateau et la partie le lisent, jamais l'inverse
```

**Règles :**

- **Jamais de fichier de code à la racine de `src/`**, hors `index.ts` et les tests qui portent sur le paquet lui-même.
- **Un dossier = un domaine**, et il porte son `index.ts`. On importe `from './board'`, jamais `from './board/square'` depuis un autre dossier.
- **Le test est à côté de ce qu'il teste** : `square.test.ts` près de `square.ts`.
- **Un nom de fichier dit ce que le fichier fait.** `text.ts` et non `debug.ts`.

## Dans `scripts/` : l'entrée ne contient rien

Un script en ligne de commande se coupe en deux : **ce qui calcule** (des fonctions qui renvoient des chaînes, testées, mesurées) et **ce qui parle au terminal** (`process.argv`, `console.log`, le code de sortie). Seule la seconde moitié échappe aux tests, et elle doit tenir en trois lignes.

C'est ce qui a manqué à la story 1.3 : tout `show-board.ts` était hors mesure, et une constante utilisée avant sa déclaration est passée à travers.

## Les frontières, à ne jamais franchir

- **`packages/engine` n'importe rien.** Ni React, ni Legend State, ni Supabase, ni Babylon, ni le DOM. Aucune dépendance npm non plus. Un test le vérifie et échoue sinon.
- **`packages/rules` et `packages/cards` ne contiennent que des données.** Pas de logique. Le moteur ne les lit pas : la commande et l'écran les lui donnent. Leur **test**, lui, a le droit d'appeler le moteur pour vérifier que la donnée est jouable — c'est alors une `devDependencies` déclarée, comme dans `packages/rules/package.json`.
- **Le sens des dépendances est unique** : `apps/*` → `packages/*`. Jamais l'inverse.
- **Le composant Plateau ne connaît aucune règle** (ADR-06) : il reçoit ce qu'il doit afficher, il renvoie un clic.

## Où va quoi

| Ce que j'écris | Où |
|---|---|
| Une règle de jeu | `packages/engine` |
| Une carte | `packages/cards` |
| Un chiffre qui règle le jeu | `Rules` dans le moteur, sa valeur dans `packages/rules/default.json` |
| Un écran, un composant | `apps/web` |
| Une décision technique | `Docs/architecture.md` |
| Une règle de jeu **décidée** | `Docs/PRD.md` |
