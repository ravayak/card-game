# Compte rendu de développement — STORY 1.1 : Le paquet `engine`

*Rédigé le 2026-09-09 par l'agent de développement, à l'attention de l'utilisateur et du relecteur.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — 2026-09-09

Story acceptée, review close, les onze constats traités et les huit mutations survivantes tuées.
État final : **26 tests**, couverture **100 %** (46/46 · 20/20 · 13/13 · 41/41), les deux vérifications de types vertes.

## En une phrase

Le squelette du moteur est posé : un paquet TypeScript sans aucune dépendance, isolé du DOM et de Node par la compilation, avec la numérotation des 64 cases et un affichage texte du plateau.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `package.json`, `tsconfig.base.json`, `tsconfig.json`, `vitest.config.ts` | La racine du monorepo, en espaces de travail npm |
| `packages/engine/package.json`, `tsconfig.json` | Le paquet, avec `dependencies: {}` et `lib: ["ES2022"] / types: []` |
| `packages/engine/src/board/square.ts` | La case : `Square`, `squareOf`, `fileOf`, `rankOf`, `squareFromName`, `squareName`, `isSquare`, `allSquares`, et les constantes `FILE_COUNT`, `RANK_COUNT`, `SQUARE_COUNT` |
| `packages/engine/src/board/text.ts` | `renderSquareNumbers()` et `renderBoard(render)` — rendent une chaîne, n'affichent rien |
| `packages/engine/src/board/index.ts`, `src/index.ts` | Les réexports |
| `packages/engine/src/board/square.test.ts`, `text.test.ts` | Les tests du domaine |
| `packages/engine/src/dependencies.test.ts` | Les deux garde-fous : manifeste vide **et** aucun import extérieur |
| `scripts/show-board.ts` | `npm run show-board [numbers\|names]` |
| `Docs/commandes.md` | La référence de toutes les commandes |

## Les mesures que j'annonce

*Chiffres de la première livraison, avant la review. L'état final est plus bas, section « Mesures après correction ».*

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 3 fichiers, **19 tests**, tous passants |
| `npm run coverage` | **100 %** — instructions 48/48, branches 20/20, fonctions 16/16, lignes 41/41 |
| `npm run typecheck` | aucune erreur |
| `npm run typecheck:engine` | aucune erreur |
| `npm run show-board` | affiche la grille numérotée |
| `npm run show-board names` | affiche la grille en `a1`…`h8` |

## Mes écarts par rapport à la story

Tous assumés, tous consignés dans la story elle-même.

| Écart | Pourquoi |
|---|---|
| `vitest.config.ts` à la **racine**, pas dans le paquet | Une seule configuration couvre tous les paquets |
| Le script d'affichage dans **`scripts/`**, hors du moteur | Le moteur renvoie une chaîne, le script l'affiche : c'est ce qui lui permet de n'avoir ni `console` ni types Node |
| Les outils en dépendances de développement **à la racine** | `packages/engine/package.json` ne porte alors aucune dépendance, même de développement |
| Ajout de `renderGrid(cell)` | La forme générique, qui deviendra l'affichage d'une position en story 1.5 |
| Ajout de `isSquare()` et `allSquares()` | Le garde de type et l'itération, dont les stories suivantes auront besoin |
| **Réorganisation en `src/board/`** en cours de route | Demandée par l'utilisateur : un dossier par domaine, pas de fichiers à la racine de `src/` |
| `debug.ts` renommé **`board/text.ts`** | Il rend un plateau ; « debug » ne disait pas ce qu'il fait |
| Ajout de `@vitest/coverage-v8` et de `npm run coverage`, seuil à 100 % | Demandé par l'utilisateur en cours de story |

## Ce que j'ai vérifié moi-même, et comment

**Le garde-fou d'isolation mord.** J'ai ajouté `console.log(...)` et `document.title = ...` dans `square.ts`, lancé `npm run typecheck:engine`, obtenu deux `error TS2584: Cannot find name`, puis restauré le fichier.

**La mesure de couverture est réelle.** J'ai ajouté une fonction exportée non testée, la couverture est tombée à 94,11 % sur les fonctions et la commande a échoué en nommant le fichier et la ligne. Fichier restauré ensuite.

## Ce sur quoi je demande au relecteur d'insister

1. **Les 3 fonctions non exportées** — `assertSquare`, `pad`, `gridCells`. La couverture dit 16/16 fonctions, donc elles sont exécutées. Mais **sont-elles vraiment éprouvées**, ou seulement traversées ? Un test qui passerait encore si l'on cassait `pad` serait un faux test.
2. **Les cas d'erreur de `squareFromName`** — j'ai listé 9 entrées invalides. En manque-t-il une qui passerait au travers ?
3. **Le respect du glossaire** de `language.md` : `square`, `board`, `file`, `rank`. Ai-je introduit un synonyme quelque part ?
4. **`renderGrid`** calcule la largeur des colonnes en parcourant les 64 cases une première fois, puis les reparcourt pour rendre. La fonction `cell` est donc appelée deux fois par case. Est-ce un problème si elle devient coûteuse ?

## Corrections après la review — 2026-09-09

Les onze constats de [REVIEW-STORY-1.1.md](REVIEW-STORY-1.1.md) sont traités.

| # | Constat | Correction |
|---|---|---|
| 1 🟠 | `allSquares()` pouvait mentir | Un test épingle son **contenu** : `toEqual([...Array(64).keys()])` |
| 2 🟠 | La mesure de largeur de `renderBoard` non éprouvée | Trois tests : une case large **au milieu** du plateau, des cases d'un seul caractère, et l'égalité de longueur de toutes les lignes sur quatre formes de cellules |
| 3 🟠 | Le garde-fou ne lisait que le manifeste | Nouveau test qui **lit les imports** de tous les fichiers de production et refuse tout ce qui ne commence pas par `.`. Et `packages/engine/tsconfig.json` exclut désormais les tests, pour que `typecheck:engine` ne juge que le code livré |
| 4 🟠 | `cell`, mot interdit par le glossaire | `renderGrid(cell)` devient **`renderBoard(render)`**, paramètre typé `Square`. ⚠️ **Correction incomplète, rattrapée en story 1.2** : quatre occurrences de `cells` subsistaient dans `text.ts` (une variable locale et un commentaire), que la review 1.2 a relevées. Mon affirmation « plus aucune occurrence » était fausse, et la review 1.1 a été close sur cette base |
| 5 🟠 | `Docs/commandes.md` prescrivait `src/debug.ts` | Corrigé en `src/board/text.ts` |
| 6 🟡 | Chemin d'exemple obsolète dans la doc | Corrigé en `src/board/square.test.ts`, et **relancé** : 14 tests passent |
| 7 🟡 | Messages d'erreur non vérifiés | Quatre assertions sur le **contenu** des messages, plus 3 entrées invalides supplémentaires |
| 8 🟡 | `optionalDependencies` échappait au garde | Le test vérifie maintenant **toutes** les clés du manifeste finissant par `dependencies` |
| 9 🟡 | Le garde `typeof name !== 'string'` non prouvé | Prouvé : un `Symbol` et un objet dont `toString` s'arrête sur une erreur font échouer la conversion du regex. Sans le garde, on obtient `TypeError` au lieu de `RangeError` |
| 10 🟡 | `FILE_LETTERS` dupliquée | Exportée depuis `square.ts`, `text.ts` la réutilise |
| 11 🟡 | Couverture : `**/index.ts` exclu en aveugle | Exclusion retirée. Seuls les fichiers de test le restent |

**Question 4 du relecteur** — `renderBoard` ne balaie plus les 64 cases qu'**une seule fois** : les chaînes sont construites et mesurées dans la même boucle. La fonction passée peut compter, journaliser ou consommer un itérateur sans fausser la grille ; un test le prouve.

### Les mutations, rejouées

J'ai réappliqué les huit mutations qui survivaient à la review. **Les huit sont maintenant tuées** :

| Mutation | Avant | Après |
|---|---|---|
| `allSquares()` renvoie 64 zéros | survivait | ✅ tuée |
| `allSquares()` renvoie 63…0 | survivait | ✅ tuée |
| largeur mesurée sur la seule case 0 | survivait | ✅ tuée |
| plancher de largeur 2 → 0 | survivait | ✅ tuée |
| `import { expect } from 'vitest'` dans `square.ts` | survivait | ✅ tuée |
| `optionalDependencies` au manifeste | survivait | ✅ tuée |
| messages `RangeError` vidés | survivait | ✅ tuée |
| garde `typeof` supprimé | survivait | ✅ tuée |

*(Mutations appliquées puis restaurées ; l'arbre est identique avant et après.)*

### Mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **26 tests**, tous passants |
| `npm run coverage` | **100 %** — 46/46 · 20/20 · 13/13 · 41/41 |
| `npm run typecheck` | aucune erreur |
| `npm run typecheck:engine` | aucune erreur |
| `npm run show-board` *(3 modes)* | conformes, argument inconnu → code 1 |

### Ce que je dois corriger dans mes propres affirmations

J'avais écrit, dans la story et dans l'ADR-02, que la frontière du moteur « est tenue par la compilation ». **C'était plus fort que la vérité** : la compilation tient les **globales** (`console`, `document`), pas les **imports**. C'est désormais un test qui tient les imports, et les deux documents disent lequel fait quoi.

## Ce que je n'ai pas fait

Rien n'est **stagé ni commité** — l'utilisateur ne l'a pas demandé. Les fichiers sont sur le disque, l'historique s'arrête à `7c574b9`.
