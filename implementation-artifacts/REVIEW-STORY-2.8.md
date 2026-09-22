# Review — STORY 2.8 : La configuration injectée

*Relu le 2026-09-22, sur l'arbre de travail non commité (dernier commit : `6c1b290`, la clôture de la 2.7).*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-22

Les 5 défauts sont traités, un par un, dans `HANDOVER-STORY-2.8.md`. La couverture mesure maintenant `packages/**/*.ts` — et elle a trouvé un vrai trou que le motif étroit cachait : l'armure qu'une carte imprime n'était posée que par la commande en sous-processus, donc jamais mesurée. Un test la pose dans le même processus, et la modification volontaire correspondante tombe sur 2 tests. Mesures : 800 tests → **802**, couverture **100 %** sur le motif élargi (1116/680/194/1004), les deux `typecheck` verts, 13 modifications volontaires rejouées et tuées.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le cœur tient : les trois réglages ajoutés sont lus partout où il faut, `withRules` fait exactement ce que la story promet, le fichier `packages/rules/default.json` porte les chiffres du PRD et la commande les lit, et **les onze modifications volontaires du critère de fin tombent toutes, avec les chiffres exacts annoncés** — plus sept que j'ai ajoutées. Ce qui ne tient pas : **la mesure de couverture ne regarde toujours que `packages/*/src/`** alors que le nouveau paquet range ses fichiers à sa racine — un fichier de production posé là échapperait au seuil de 100 % sans que rien ne le dise, et l'écart n'est pas déclaré.

## Les mesures

Prises moi-même, après la dernière modification du développeur. Tests comptés avec `npx vitest run --reporter=json`, jamais avec `grep`.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **800 tests, 0 échec, 26 fichiers.** À `6c1b290` *(extraction du commit dans un dossier à part, avec ses propres liens d'espace de travail)* : **775 tests, 0 échec, 24 fichiers**. Soit **+25**, et la ventilation du compte rendu est exacte à l'unité : `with-rules.test.ts` +12 *(nouveau)* · `turn.test.ts` 22→25 · `setup.test.ts` 27→30 · `rules.test.ts` 6→8 · `default.test.ts` +2 *(nouveau)* · `board.test.ts` 63→64 · `no-class-names.test.ts` 49→51. Aucun autre fichier ne change de compte |
| `npm run coverage` | **100 %** — 1116/1116 instructions, 680/680 branches, 194/194 fonctions, 1004/1004 lignes. Les chiffres du compte rendu, à l'unité. `coverage-summary.json` montre **29 fichiers mesurés**, dont `with-rules.ts` à 12/12 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run show-board homeZone lower` | les deux rangées du bas, seize cases — la sortie de `Docs/commandes.md` |
| `npm run show-board setup "hero:d1 …" "hero:e8 …"` | *« spends 11 of 18 generic crystals »*, `upper opens — kept 11 generic crystals against 7` — identique à la documentation |
| `npm run show-board play lower consecrate:white,…` | identique à la documentation |

**Les commandes lisent bien le fichier.** `scripts/board-views.test.ts` et `scripts/documented-errors.test.ts` ne sont **pas modifiés** d'un octet par ce lot *(`git diff --stat`)*, et leurs 89 + 65 tests passent en lançant la commande en sous-processus : c'est la preuve que `tsx` résout `@card/rules/default.json` à travers le lien de l'espace de travail, et que les sorties n'ont pas bougé.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture **100 %** · les deux `typecheck` verts | ✅ | tableau ci-dessus |
| Écrire `1` à la place de `rules.drawPerTurn` fait tomber la suite | ✅ | **4 tests dans 2 fichiers** — `turn.test.ts` (3), `with-rules.test.ts` (1) |
| Ignorer `maxRange` à l'installation fait tomber la suite | ✅ | **1 test** — `setup.test.ts` |
| Écrire `2` à la place de `rules.homeZoneDepth` fait tomber la suite | ✅ | **1 test** — `setup.test.ts` ; et `homeZone` qui ignore sa profondeur : **2 tests dans 2 fichiers** |
| `withRules` qui oublie la vitesse des héros fait tomber la suite | ✅ | **2 tests** ; et s'il ne réécrit que le héros du bas : **1 test** |
| `withRules` qui laisse retirer une couleur portée fait tomber la suite | ✅ | **1 test** |
| `DEMO_RULES` n'existe plus dans `scripts/board-views.ts` ; aucun chiffre du PRD n'y est écrit | ✅ | `grep` : la constante a disparu ; il ne reste que les cartes d'essai de la commande (prix 2, 3, 2, 2, 5) et ses decks factices |
| `Docs/commandes.md` nomme le fichier | ✅ | trois endroits : l'affichage `homeZone`, `play`, `setup` |
| Le glossaire connaît `drawPerTurn`, `maxRange`, `homeZoneDepth`, `withRules`, `packages/rules/default.json` | ✅ | `.claude/rules/language.md`, cinq entrées ajoutées, plus `HOME_ZONE_MAX_DEPTH` et `Rules` en entier |
| **L'Epic 2 est ✅ DONE** | ❌ *(écart déclaré et justifié)* | l'epic porte 🔨 **EN COURS** avec son bloc de clôture écrit. Le compte rendu le déclare (écart 2) et `story-workflow.md` lui donne raison : une story ne passe DONE qu'une fois sa relecture close, et l'epic ne peut pas précéder sa dernière story |

**Les dix tests promis par la story existent tous** : la pioche réglée *(3 tests)*, la portée plafonnée, le camp réglé, `assertRules`, les cinq blocs de `withRules`, le fichier, la commande. Deux sont écrits autrement que la story ne le disait, sans rien perdre : le plafond de portée est éprouvé avec `maxRange: 5` *(6 refusé, 5 accepté, une carte sans portée acceptée)* **et** avec `maxRange: 3` sur une carte de portée 4 — le plafond vient donc bien des règles et pas d'un hasard ; deux cartes d'essai ont été ajoutées pour ça, et le compte rendu le déclare (écart 3).

## Les modifications que j'ai faites moi-même

Toutes dans une copie du dépôt, jamais dedans ; `git status` est identique avant et après.

| Modification | Tests qui tombent |
|---|---|
| `withRules` ne regarde que les cristaux **disponibles**, pas les dépensés | 1 |
| `withRules` ne vérifie les couleurs que d'un seul camp | 1 |
| `assertRules` laisse tomber la borne haute de `homeZoneDepth` | 1 |
| `HOME_ZONE_MAX_DEPTH` passe de `RANK_COUNT / 2` à `RANK_COUNT` | 3, dans 3 fichiers |
| `withRules` n'appelle plus `assertRules` | 1 |
| `withRules` garde les anciennes règles | 6 |
| **le moteur importe `@card/rules/default.json`** | 1 — `dependencies.test.ts`. *Attention : `npm run typecheck:engine` **ne le voit pas** (sortie 0), comme le journal de l'ADR-02 l'annonce depuis la 1.1 ; c'est le test qui tient la frontière, et il la tient* |

Sept modifications, sept tuées. Aucune n'a survécu.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `vitest.config.ts:5` et `:17` | **La mesure de couverture a un angle mort, et il est nouveau.** La liste des tests s'élargit à `packages/*/**/*.test.ts` — c'est l'écart 4 du compte rendu — mais **la liste des fichiers mesurés reste `packages/*/src/**/*.ts`**. Or le nouveau paquet range ses fichiers **à sa racine**, pas sous `src/`. J'ai posé dans une copie un `packages/rules/dead.ts` avec une fonction que personne n'appelle : `npm run coverage` **reste à 100 %**, le seuil passe, `npm run typecheck` passe aussi. L'écart n'est déclaré nulle part | Le commentaire du fichier promet le contraire : *« Nothing else may be added here: an index.ts that stopped merely re-exporting its folder would otherwise slip out of the measurement unnoticed »* — et `build-test-dev-commands.md` dit que le seuil porte sur **`packages/`** et que **`scripts/show-board.ts` est le seul fichier exclu**. Aujourd'hui rien n'échappe *(le paquet ne contient que du JSON et un test)* ; demain, le premier `.ts` de production posé à la racine d'un paquet de données passe sous le radar — exactement le défaut qui a coûté un bug à la story 1.3. Une ligne à changer : `include: ['packages/**/*.ts', 'scripts/**/*.ts']`, ou aligner les deux listes |
| 2 | 🟡 mineur | `STORY-2.8:97` · `with-rules.test.ts:102-109` | **Un piège de la story n'est éprouvé qu'à côté.** La story annonce *« la couleur retirée **pendant la consécration** »*, c'est-à-dire `withRules` appelée alors qu'un cristal attend sa couleur, et affirme *« un test le dit »*. Le test écrit appelle `withRules` pendant la phase `free`, puis joue `endTurn` : c'est le camp **suivant** qui se voit refuser la couleur. J'ai joué la situation exacte dans une copie : le comportement est **juste** — la phase reste `consecrating`, la couleur retirée donne `unknownColor`, une couleur de la nouvelle liste se consacre normalement. Le compte rendu déclare honnêtement ce doute | Rien ne casse : la sonde prouve que le comportement est celui que la story veut. Mais l'affirmation *« un test le dit »* est plus forte que la preuve. Quatre lignes de test, ou une phrase exacte dans la story |
| 3 | 🟡 mineur | `packages/engine/src/match/rules.ts:31` | **Un commentaire que la story a elle-même démenti.** `heroSpeed` est documenté *« How far a hero walks for one activation — PRD 5 says one square »*. C'est la phrase d'avant la 2.3, celle que le compte rendu corrige dans la story (écart 1) et que `with-rules.ts:10` écrit juste : *« the hero still walks one square, 2.3: his speed says what a dear square costs »*. Le glossaire a été corrigé, ce commentaire non | Deux fichiers du même dossier se contredisent sur le sens d'un réglage. Le lecteur qui met `heroSpeed: 2` croira faire marcher le héros de deux cases — c'est précisément le malentendu que la story a passé une journée à défaire |
| 4 | 🟡 mineur | `packages/rules/package.json` · `packages/rules/default.test.ts:2` | **Le paquet de données dépend du moteur sans le dire.** `package.json` le décrit comme *« privé, sans dépendance »*, et `project-structure-module-organization.md` — modifié par ce lot — écrit *« `packages/rules` et `packages/cards` ne contiennent que des données. Pas de logique. »* Son test importe pourtant `assertRules` de `@card/engine`, ce qui ne marche que par la remontée des paquets à la racine de l'espace de travail. Ni `package.json`, ni la story, ni le compte rendu ne le mentionnent | Aucune conséquence aujourd'hui : le test passe, le paquet n'exporte que son JSON. Le jour où quelqu'un lira `packages/rules` seul — l'application de l'Epic 4, un outil — il y trouvera un test qui exige un paquet non déclaré. Une ligne de `devDependencies`, ou le test dans `packages/engine`, referment la question |
| 5 | 🟡 mineur | `HANDOVER-STORY-2.8.md:53` | **Une explication fausse derrière un chiffre juste.** Le compte rendu explique le `+2` de `no-class-names.test.ts` par *« deux fichiers de plus à lire dans `match/`, un test par fichier et par règle »*. Ce garde-fou ne lit que les fichiers de production *(`no-class-names.test.ts:35` écarte les `.test.ts`)* : **un seul** fichier est apparu, `with-rules.ts`, et il donne 2 tests parce qu'il y a **deux** `it.each`. Deux fichiers × deux règles auraient donné +4 | Le chiffre est bon, le raisonnement non. Un relecteur qui recompte à partir de cette phrase tombe à côté |

## Ce qui est bien fait

- **L'inventaire des chiffres est honnête.** J'ai refait le `grep` des nombres dans `packages/engine/src` hors tests, ligne à ligne : il ne reste que la géométrie (`FILE_COUNT`, `RANK_COUNT`, `HOME_ZONE_MAX_DEPTH`, `BARE_MOVE_COST`, `MOTIONLESS`, les pas des directions, `/^[a-h][1-8]$/`), les indices, les `± 1` de comptage et de pluriel, et les deux formes de règle que la story range explicitement comme telles — `const count = 1` *(une activation par attaque)* et `armor - 1` *(un coup encaissé)*. **Aucun chiffre du PRD.** Et chaque valeur de `default.json` correspond au paragraphe du PRD que le test cite : portée 4 (§4.1 l.97), pioche 1 et main 4 (§7.3 l.510), stock 18 (§7.2 l.495), plafond 10 (§8.1), 2 activations (§8.2), vitesse 1 (§5 l.352), nulle à 50 (§4.4 l.204).
- **Chaque réglage n'est lu qu'à l'endroit annoncé.** `unitCap`, `maxRange`, `homeZoneDepth`, `genericCrystals`, `handSize` ne sont lus que dans `setup.ts` : l'en-tête de `with-rules.ts` qui dit *« ce qui ne s'applique plus jamais : les réglages de l'installation »* est vrai par construction, pas par promesse.
- **Le test du fichier ne teste pas le code contre lui-même.** `default.test.ts` écrit les dix chiffres en clair, avec le paragraphe du PRD en regard, et `toEqual` refuse aussi bien une clé en trop qu'une clé en moins.
- **La promesse « TypeScript vérifie le fichier » est vraie, je l'ai éprouvée.** Dans une copie : `maxRange` retiré du JSON → `npm run typecheck` échoue en trois endroits ; `crystalCap` mis à `"ten"` → il échoue aussi. Une clé en trop, elle, passe la compilation — et c'est le test qui l'attrape.
- **Les mesures du compte rendu sont exactes**, y compris la ventilation par fichier et les onze modifications volontaires avec leur nombre de tests tombés. Aucun chiffre embelli.
- **Les constats de la review 2.7 n'ont pas été défaits** : `outcomeWords(outcome: Outcome)`, `opposing` à la place de `opposite`, `timeout` nommé dans le commentaire de `actionOf`, le test du compte laissé intact par un déplacement — tous en place.

## Ce que je recommande

1. **Aligner la liste des fichiers mesurés sur celle des tests** dans `vitest.config.ts` *(constat 1)*, et le dire dans le compte rendu à côté de l'écart 4. C'est le seul point qui laisse un trou durable.
2. **Corriger le commentaire de `heroSpeed`** dans `rules.ts` *(constat 3)* : la même phrase que `with-rules.ts`.
3. **Trancher le constat 2** : soit un test qui appelle `withRules` pendant la phase `consecrating`, soit une story qui dit ce que le test prouve réellement.
4. **Déclarer la dépendance du paquet de données au moteur**, ou déplacer son test *(constat 4)*.
5. **Corriger la phrase du `+2`** dans le compte rendu *(constat 5)*.
6. *Rappel pour le moment du commit, pas un défaut* : la racine est à `0.9.0` et rien n'est commité. Ce lot est un `feat` — il ajoute des réglages que le joueur verra —, donc `version-bump.md` demande `0.10.0` dans le `package.json` du même commit ; `package-lock.json`, qui vient d'être recalé sur `0.9.0`, devra suivre.
