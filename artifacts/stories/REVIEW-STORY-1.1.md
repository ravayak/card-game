# Review — STORY 1.1 : Le paquet `engine`

*Relu le 2026-09-09.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-09-09

> ⚠️ **Correction a posteriori.** Le constat 4 (`cell`, mot interdit) avait été déclaré traité alors qu'il ne l'était qu'à moitié : quatre occurrences de `cells` subsistaient dans `text.ts`. Relevé par la review de la story 1.2, corrigé le 2026-09-09. Cette clôture avait donc été prononcée sur une affirmation fausse.

Les 5 majeurs et les 6 mineurs sont corrigés, et **les 8 mutations qui survivaient sont désormais tuées** (rejouées une par une). 19 → **26 tests**, couverture toujours à 100 % (46/46 · 20/20 · 13/13 · 41/41).
Détail des corrections : [HANDOVER-STORY-1.1.md](HANDOVER-STORY-1.1.md), section « Corrections après la review ».

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Les cinq critères de fin sont tenus, toutes les commandes annoncées marchent, les chiffres du compte rendu sont exacts au chiffre près, et le cœur du code — la numérotation des cases — est réellement éprouvé : j'ai cassé `squareOf`, `isSquare`, `assertSquare`, `pad` et l'ordre des rangées, la suite est tombée à chaque fois. En revanche **quatre choses ne prouvent pas ce qu'elles prétendent** : `allSquares()` peut renvoyer 64 zéros sans qu'un seul test bronche, la mesure de largeur de `renderGrid` peut ne regarder qu'une case sur 64 sans qu'un seul test bronche, le garde-fou « zéro dépendance » ne regarde pas les imports, et le mot `cell` est explicitement interdit par le glossaire.

## Les mesures

Toutes lancées par moi, depuis la racine, sur le code présent sur le disque.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **3 fichiers, 19 tests, 19 passés**, 148 ms — code 0 |
| `npm run coverage` | **100 %** — instructions 48/48 · branches 20/20 · fonctions 16/16 · lignes 41/41 — code 0 |
| `npm run typecheck` | aucune sortie, code 0 |
| `npm run typecheck:engine` | aucune sortie, code 0 |
| `npm run show-board` | grille numérotée, `h5` sur 39 — conforme au schéma de la story |
| `npm run show-board names` | grille `a1`…`h8` |
| `npm run show-board bogus` | `unknown view: bogus (expected "numbers" or "names")`, **code 1** — conforme à `Docs/commandes.md:177-182` |
| `npm test -- -t "corners"` | 1 passé, 18 ignorés — conforme à la doc |
| `npm test -- --bail=1` | 19 passés |
| `npm run coverage -- --coverage.thresholds.lines=0` | 19 passés, seuils ignorés |
| `npm test -- packages/engine/src/square.test.ts` *(exemple de `Docs/commandes.md:46`)* | **`No test files found, exiting with code 1`** — voir constat 5 |

Environnement : Node v24.16.0, npm 11.13.0 — conforme à la ligne « Node 24, npm 11 » de la story.

**Les chiffres du compte rendu sont exacts.** 19 tests, 48/48, 20/20, 16/16, 41/41 : je retrouve exactement les mêmes. Aucune embellie sur les mesures.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe depuis la racine | ✅ | 19/19, code 0 |
| `npx tsc --noEmit` ne signale rien | ✅ | `npm run typecheck` = `tsc --noEmit`, code 0 |
| `packages/engine/package.json` a un bloc `dependencies` vide, et le test qui le vérifie passe | ✅ | `packages/engine/package.json:10` → `"dependencies": {}` ; `no-dependencies.test.ts` vert |
| Aucun fichier du paquet n'importe quoi que ce soit d'extérieur | ⚠️ | Vrai pour les 4 fichiers de production (`grep` des imports : uniquement des chemins relatifs). **Faux à la lettre** pour les 3 fichiers de test, qui importent `vitest`. Et **rien ne l'empêche** — voir constat 3 |
| Un script en ligne de commande affiche la grille et la numérotation des 64 cases | ✅ | `npm run show-board`, sortie identique au schéma de la story |

Les six tests listés dans le tableau « Les tests de cette story » existent tous et portent bien sur ce qu'ils annoncent (`square.test.ts:26,32,39,52,44` et `no-dependencies.test.ts:10`). Les écarts déclarés dans la section « Réalisé » correspondent tous à ce que je trouve sur le disque : `vitest.config.ts` est bien à la racine, `scripts/show-board.ts` est bien hors du moteur, les outils sont bien dans les `devDependencies` de la racine, `isSquare`/`allSquares`/`renderGrid` sont bien là, il n'y a pas de `debug.ts`, et le code vit bien dans `src/board/`. **Aucun écart non déclaré côté structure.**

## Comment j'ai éprouvé les tests

La couverture à 100 % ne dit que « ces lignes ont été exécutées ». Pour savoir si elles sont **vérifiées**, j'ai recopié le projet dans un bac à sable (aucun fichier du dépôt n'a été touché — `git status` et les `md5sum` du moteur sont identiques avant/après) et j'ai cassé le code, une mutation à la fois, en regardant si les 19 tests s'en apercevaient.

| Mutation appliquée | Verdict |
|---|---|
| `squareOf` transpose `file` et `rank` | **tuée** — 7 tests tombent |
| `isSquare` accepte 64 | **tuée** — 2 tests tombent |
| `assertSquare` ne vérifie plus rien | **tuée** — `guards the functions that take a square` tombe |
| `renderGrid` affiche la rangée 1 en haut | **tuée** — 3 tests tombent |
| `pad` aligne à droite (`padEnd`) | **tuée** — `names the files in order` tombe |
| `pad` ne remplit plus rien | **tuée** — 2 tests tombent |
| largeur figée à 2, `gridCells` ignoré | **tuée** — `lines the columns up` tombe |
| **`allSquares()` renvoie 64 zéros** | **SURVIT — 19/19** |
| **`allSquares()` renvoie 63…0 au lieu de 0…63** | **SURVIT — 19/19** |
| **`gridCells` ne regarde que la case 0** | **SURVIT — 19/19** |
| **largeur minimale 2 → 0** | **SURVIT — 19/19** |
| **tous les messages `RangeError` vidés** | **SURVIT — 19/19** |
| **le garde `typeof name !== 'string'` supprimé** | **SURVIT — 19/19** |
| **`optionalDependencies` ajouté au manifeste du moteur** | **SURVIT — 19/19** |
| **`import { expect } from 'vitest'` ajouté dans `square.ts`** | **SURVIT — 19/19 _et_ `typecheck:engine` reste vert** |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `square.ts:81-83` · `square.test.ts:17-22,26-30,61-65,83` | **Rien n'atteste du contenu de `allSquares()`.** `has 64 squares` ne teste que la longueur ; `every(isSquare)` ne teste que la validité ; les deux boucles « sur toutes les cases » itèrent sur ce que `allSquares` veut bien leur donner. Un `allSquares()` qui renvoie **64 fois la case 0** passe les 19 tests | C'est la primitive d'itération sur laquelle les stories 1.2 à 1.9 vont écrire leurs boucles exhaustives. Si elle ment, le test « aller-retour sur les 64 cases » promis par la story teste en réalité **une seule case, 64 fois** — et tous les tests exhaustifs qui suivront hériteront du même trou, silencieusement. Un `expect(allSquares()).toEqual([...Array(64).keys()])` referme le sujet en une ligne |
| 2 | 🟠 majeur | `text.ts:31,46-52` · `text.test.ts:29-39` | **La mesure de largeur de `renderGrid` n'est pas éprouvée.** Les deux tests n'appellent `renderGrid` qu'avec des cellules **toutes de la même largeur** (`squareName` → 2, `'xxxx'` → 4). Réduire `gridCells` à `[cell(0)]` — c'est-à-dire ne plus balayer les 64 cases — passe les 19 tests. Idem pour la largeur plancher : `Math.max(2, …)` → `Math.max(0, …)` passe | C'est exactement la fonction que la story 1.5 va reprendre pour dessiner une position, où les cellules **auront des largeurs différentes** (`.`, `M`, `×`, `♚`, et un plancher de 2 pour les colonnes). J'ai rendu la grille avec la mutation survivante : la rangée 4 sort décalée, colonnes désalignées, et aucun test ne le voit. Réponse à la question 1 du compte rendu : `pad` et `assertSquare` sont **réellement** éprouvés, `gridCells` **non** — il est traversé, pas vérifié. Il manque un test avec une cellule large au milieu du plateau, et un avec des cellules d'un seul caractère |
| 3 | 🟠 majeur | `no-dependencies.test.ts:9-21` · story ligne 47 et ligne 123 · `.claude/rules/project-structure-module-organization.md` | **Le garde-fou « zéro dépendance » ne regarde pas les imports, seulement le manifeste.** J'ai ajouté `import { expect } from 'vitest'` dans `packages/engine/src/board/square.ts` : `npm run typecheck:engine` **reste vert** (vitest se résout depuis le `node_modules` de la racine) et `npm test` reste à **19/19**, garde-fou compris. Or la story décide (ligne 140) de mettre tout l'outillage dans les `devDependencies` de la **racine** : le manifeste du moteur reste donc vide **par construction**, y compris le jour où un import fautif entre | La story écrit « la règle se défend toute seule au lieu de reposer sur la vigilance » (ligne 47) et la règle du dépôt écrit « Un test le vérifie et échoue sinon ». Les deux sont plus forts que la réalité : ce qui est tenu par la compilation, ce sont les **globales** (`console`, `document` — vérifié, voir « ce qui est bien fait »), pas les **imports**. Le jour où un agent ajoutera `zod` à la racine et l'importera dans le moteur, aucun des trois gates ne le dira. Un test qui lit les fichiers `src/**/*.ts` non-test et refuse tout import ne commençant pas par `.` referme le trou |
| 4 | 🟠 majeur | `text.ts:27,28,30,31,36,38,40,46,47,49,51` · `text.test.ts:35` | **`cell` est un mot explicitement interdit.** `language.md` : « case → `square` *(jamais `cell`, `tile` ni `case`)* ». Il apparaît 12 fois, dont dans la **signature exportée** `renderGrid(cell: (square: number) => string)`. Secondairement : le JSDoc ligne 27 dit « The **board** with each square rendered by `cell` » alors que la fonction s'appelle `renderGrid` — `board` et `grid` pour le même objet, alors que le glossaire fixe `board` ; et le paramètre est typé `number` au lieu du `Square` que le paquet vient d'exporter | Réponse à la question 3 du compte rendu : oui, un synonyme interdit a été introduit. Je le classe majeur et pas mineur pour deux raisons : le glossaire ne se contente pas d'ignorer le mot, il l'**interdit nommément** ; et il est dans une API exportée que la story 1.5 va reprendre et étendre — plus on attend, plus le renommage coûte. `renderBoard(square => …)` règle les trois points |
| 5 | 🟠 majeur | `Docs/commandes.md:146` | La doc dit : « Si tu as besoin de déboguer, ajoute une fonction dans `packages/engine/src/debug.ts` ». Ce fichier a été **renommé `board/text.ts` par cette story même**, et les deux règles ajoutées par cette même livraison l'interdisent : « Jamais de fichier de code à la racine de `src/` » et « **Un nom de fichier dit ce que le fichier fait.** `text.ts` et non `debug.ts` » | La documentation prescrit noir sur blanc ce que la règle voisine interdit. Le prochain agent qui lira `commandes.md` créera `src/debug.ts` et cassera l'organisation en dossiers dès la story 1.2 |
| 6 | 🟡 mineur | `Docs/commandes.md:46` | L'exemple `npm test -- packages/engine/src/square.test.ts` pointe un chemin qui n'existe plus depuis le passage à `src/board/`. Lancé, il répond `No test files found, exiting with code 1`. En-tête du même fichier, ligne 3 : « Chaque option listée ici a été essayée : si elle est écrite, elle marche » | Une doc qui promet d'avoir été essayée et qui ne l'a pas été perd sa valeur de référence. Toutes les autres options listées, elles, marchent — je les ai passées une par une. Correction : ajouter `board/` |
| 7 | 🟡 mineur | `square.test.ts:44-48` · story ligne 99 | La story promet « une **erreur claire**, pas un `NaN` silencieux ». Le test n'assère que `toThrow(RangeError)`. J'ai vidé les trois messages d'erreur (`RangeError('')`) : 19/19 passent | La moitié « pas de `NaN` » est prouvée, la moitié « claire » ne l'est pas. Les messages sont pourtant bons (ils citent la valeur reçue et l'attendu) ; un `toThrow(/not a square name/)` les protège |
| 8 | 🟡 mineur | `no-dependencies.test.ts:10-20` | Le garde vérifie `dependencies`, `devDependencies`, `peerDependencies` — mais pas `optionalDependencies` ni `bundleDependencies`. J'ai ajouté `"optionalDependencies": { "left-pad": "^1.3.0" }` au manifeste du moteur : 19/19 passent | Deux des cinq blocs que npm installe échappent au garde. Une assertion sur l'ensemble des clés du manifeste couvre tout d'un coup |
| 9 | 🟡 mineur | `square.ts:66` | `typeof name !== 'string'` n'est jamais évalué à vrai par un test ; le supprimer laisse 19/19. La couverture annonce pourtant **20/20 branches** | Illustration de ce que le 100 % ne dit pas. Sans conséquence fonctionnelle ici : j'ai sondé `null`, `undefined`, `39`, `['h5']`, `{toString: () => 'h5'}` — tous s'arrêtent quand même sur une `RangeError`, via `squareOf`. Le garde est une ceinture par-dessus des bretelles, mais il n'est pas prouvé |
| 10 | 🟡 mineur | `square.ts:28` et `text.ts:10` | `FILE_LETTERS = 'abcdefgh'` est déclaré **deux fois**, dans deux fichiers, sans partage | Une seule source pour les lettres de colonnes : `square.ts` peut l'exporter. La duplication est aujourd'hui inoffensive (chaque copie a son test) mais elle grandira avec `board/` |
| 11 | 🟡 mineur | `scripts/show-board.ts` · `vitest.config.ts:11` | Seul fichier exécutable du dépôt hors mesure de couverture (`include: packages/*/src/**`) et sans aucun test. Ses trois chemins (`numbers`, `names`, argument inconnu → code 1) ne sont vérifiés qu'à la main | Aujourd'hui je les ai vérifiés moi-même et les trois marchent. Mais `show-board` est annoncé comme « ce qui grandira à chaque story » : il faudra décider à la 1.5 s'il reste hors de la mesure ou non. À noter aussi : `exclude: ['**/index.ts']` exclura silencieusement tout `index.ts` qui cesserait d'être un simple barillet |

### Question 4 du compte rendu : `cell` appelée deux fois par case

Ce n'est pas un problème de coût — 128 appels par rendu, et ce rendu sert au débogage. Le vrai risque est le **contrat** : rien n'oblige `cell` à être pure, et `renderGrid` suppose sans le dire qu'appeler `cell(39)` deux fois donne deux fois la même chose. Un `cell` qui compte, qui log ou qui consomme un itérateur produira une grille fausse. Un seul balayage — construire les 64 chaînes, puis mesurer et rendre à partir de ce tableau — supprime l'hypothèse **et** rend `gridCells` observable, ce qui referme aussi le constat 2. Deux problèmes, un correctif.

### Question 2 du compte rendu : manque-t-il une entrée invalide ?

Non. J'ai sondé, en plus des neuf de la story : `"h5\n"`, `" h5"`, `"h55"`, `"h5.0"`, `"a1a1"`, `"\th5"`, `"h5\na1"`, et les appelants non-typés `null`, `undefined`, `39`, `["h5"]`, `{toString: () => "h5"}`. **Les treize s'arrêtent sur une `RangeError`.** Le piège JavaScript classique du `$` qui accepterait un saut de ligne final n'existe pas en JS sans `m` : `"h5\n"` est bien rejeté. `squareFromName` est solide.

## Ce qui est bien fait

- **La géométrie est réellement prouvée, pas seulement couverte.** Cinq mutations sur le cœur (transposition `file`/`rank`, borne de `isSquare`, `assertSquare` neutralisé, ordre des rangées inversé, `pad` cassé de deux façons) sont toutes détectées, souvent par plusieurs tests à la fois. C'est du test qui mord.
- **Le garde-fou d'isolation par la compilation existe vraiment.** Je l'ai reproduit indépendamment : `console.log` et `document.title` dans le moteur donnent chacun `error TS2584: Cannot find name`. Et `tsc --listFiles` confirme que `@types/node` n'entre **pas** dans le programme du moteur. Sur les globales, la frontière est bien tenue par la compilation, comme annoncé.
- **La décision de numérotation est documentée là où on la lira** : le schéma et la justification « tables empruntées à scalachess » sont en tête de `square.ts`, pas seulement dans la story.
- **Tous les écarts de la story sont déclarés**, y compris ceux qui arrangent l'auteur (le script hors du moteur, l'outillage à la racine). Je n'ai trouvé aucun ajout de code que la story passe sous silence.
- **`Docs/commandes.md` est une vraie référence** : toutes les options listées marchent sauf une (constat 6), et la sortie de `npm run coverage` y est reproduite fidèlement, tableau vide compris.
- **Le seuil de couverture à 100 % est réel** et fait échouer la commande — le chiffre de 94,11 % annoncé par le compte rendu pour une 17ᵉ fonction non testée est arithmétiquement cohérent (16/17).

## Ce que je recommande

Aucun blocage : rien n'empêche de passer à la story 1.2. Mais les quatre premiers points se règlent en une petite heure et évitent qu'un défaut invisible se propage dans toutes les stories suivantes.

1. **Faire dire quelque chose à `allSquares()`** (constat 1) — `expect(allSquares()).toEqual([...Array(SQUARE_COUNT).keys()])`. C'est la plus urgente : toute l'Epic 1 va boucler dessus.
2. **Tester `renderGrid` avec des cellules de largeurs différentes** et avec des cellules d'un caractère (constat 2), et **au passage ne balayer les 64 cases qu'une fois** (question 4). Un test, un correctif, deux constats fermés.
3. **Renommer `cell` en `square`** — et tant qu'à faire `renderGrid` en `renderBoard`, avec le paramètre typé `Square` (constat 4). Le coût ne fera qu'augmenter à partir de la story 1.5.
4. **Décider ce que garantit vraiment le garde-fou « zéro dépendance »** (constat 3) : soit on ajoute un test qui lit les imports des fichiers de production et refuse tout ce qui ne commence pas par `.`, soit on corrige la story et la règle pour qu'elles disent « le manifeste est vide », qui est ce qui est réellement vérifié. L'état actuel — une promesse plus forte que la preuve — est le pire des trois.
5. **Corriger `Docs/commandes.md`** : la mention de `src/debug.ts` (constat 5) et le chemin `packages/engine/src/square.test.ts` (constat 6).
6. Les constats 7 à 11 sont de la finition : assertion sur les messages d'erreur, garde sur toutes les clés du manifeste, `FILE_LETTERS` partagée.

*Aucun fichier du projet n'a été modifié pour cette relecture ; rien n'a été stagé ni commité. Les mutations ont été appliquées à une copie hors du dépôt.*
