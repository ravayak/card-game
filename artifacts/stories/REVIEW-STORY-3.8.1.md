# Review — STORY 3.8.1 : La table de jeu — jouer une partie à deux camps, coup par coup

*Relu le 2026-10-04.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-04

> ⚠️ **Cette clôture était fausse sur un point, et la relecture de la 3.8.2 l'a prouvé le même jour.**
>
> Le second bloquant demandait *« la vérification de la forme d'une partie relue »*. **Seule la descente du code avait été faite ; la vérification de la forme, non.** Un `match.json` valant `{}` continuait d'imprimer `Cannot read properties of undefined` — ce rapport a donc été clos sur un défaut vivant.
>
> C'est corrigé au 2026-10-04 : `checkedLog` contrôle les six champs d'un journal et nomme celui qui manque, avec quinze cas testés et un en sous-processus. Voir `REVIEW-STORY-3.8.2.md`, constat B3.
>
> **La leçon**, et c'est la deuxième fois de suite : *« le code a déménagé »* n'est pas *« la recommandation est tenue »*. Une recommandation en deux parties se relit en deux parties.

Les deux bloquants, les sept majeurs et les neuf mineurs sont traités, **et les deux mineurs de la review 3.8 restés ouverts avec** — le détail est dans [`HANDOVER-STORY-3.8.1.md`](./HANDOVER-STORY-3.8.1.md), section « Les corrections de la relecture ».

**Avant** : 1264 tests · 2413/1628/371/2081 · le garde-fou du document ne lisait qu'un fichier sur trois · le point d'entrée portait sa logique · sept mutations du dessin survivaient.
**Après** : **1311 tests** · **2424/1632/374/2088, 100 %** · le garde-fou lit **les trois** fichiers et les onze refus neufs sont documentés et lancés · le point d'entrée n'a plus ni boucle ni comparaison de dates · **les cinq mutations du dessin tombent**.

**Les quatre décisions de jeu sont tranchées** : pas de bump *(et la règle le dit maintenant)*, `matches/` en anglais avec un seul mot pour la chose, `simulation/cards.json` est une sélection libre, et les deux plateaux de la sortie portent chacun son étiquette.

**Le constat le plus utile de cette relecture** : *« le seul test qui garde le document honnête a perdu onze de ses vingt vérifications »*. C'est la même faute que le N1 de la review 3.7 — un garde-fou qui lit une **liste fixe** de fichiers rouille dès qu'un fichier déménage. Les deux tests concernés portent désormais écrit pourquoi leur liste est une liste.

---

## Verdict d'origine : ❌ NON CONFORME

La commande marche et elle fait ce que la story promettait : j'ai rejoué le mat en six appels, la sortie du dernier est mot pour mot celle qui est écrite dans `Docs/commandes.md`, le fichier d'une partie ne contient rien d'une partie du moteur, et les sept modifications que le développeur annonce avoir faites pour casser son code font tomber exactement le nombre de tests qu'il annonce. Ce qui ne tient pas : **le seul test qui garde `Docs/commandes.md` honnête a perdu onze de ses vingt vérifications** — il ne lit plus le fichier où la lecture d'action a déménagé —, et **`scripts/match.ts` garde de la logique alors que la story lui interdit nommément d'en garder** (« la relire »), avec deux conséquences que j'ai reproduites.

## Les mesures

Prises dans une copie complète du dépôt, hors du dépôt, `node_modules` compris, et **sans jamais y lancer `npm install`**.

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` | **1264 tests, 36 fichiers**, tous verts | 1264 / 36 | ✅ exact |
| `npm run coverage` | **100 %** — 2413/2413 instructions · 1628/1628 branches · 371/371 fonctions · 2081/2081 lignes, code 0 | idem | ✅ exact |
| `npm run typecheck` | **0 erreur**, code 0 | 0 | ✅ |
| `npm run typecheck:engine` | **0 erreur**, code 0 | 0 | ✅ |
| `npm run check-cards` | **code 0** — `generic` 16 · `hunter` 6 · `mage` 6 | code 0 | ✅ exact |
| `npm test` sur une copie de `ce3cb7e` | **1239 tests, 35 fichiers** | « 1239 avant » | ✅ exact |

Ventilation par fichier, lue dans `assertionResults` de `npx vitest run --reporter=json` (jamais par `grep`) :

| Fichier | Avant (`ce3cb7e`) | Après | |
|---|---|---|---|
| `scripts/match-table.test.ts` *(neuf)* | — | **36** | annoncé 36 ✅ |
| `scripts/board-views.test.ts` | 109 | **109** | inchangé ✅ |
| `scripts/documented-errors.test.ts` | **75** | **64** | ⚠️ **−11, non déclaré** |
| `scripts/card-report.test.ts` | 12 | 12 | |

**+36 − 11 = +25**, et le total passe bien de 1239 à 1264. Le compte rendu annonce les 36 tests neufs et ne dit pas un mot des onze perdus.

Couverture par fichier, lue dans `coverage/coverage-summary.json` : `scripts/actions.ts` **100 %** sur les quatre mesures, `scripts/match-table.ts` **100 %**, `scripts/match.ts` **absent** (exclu, comme la règle le prévoit).

**Le motif d'exclusion ne cache rien.** J'ai posé un fichier mort — une fonction jamais appelée — dans `scripts/`, `packages/cards/`, `packages/engine/src/cards/` et `packages/rules/`. Les quatre fois, le seuil tombe : `Functions 99.73 % (371/372)`, `ERROR: Coverage for functions does not meet global threshold (100%)`.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture à 100 % · les deux `typecheck` verts | ✅ | tableau ci-dessus |
| **La partie du mat se rejoue à la main**, et le dernier appel annonce le mat | ✅ | six appels lancés, sortie reproduite en §2 |
| **`where` est juste** : ce qu'il imprime est ce que `playCard` accepte, prouvé dans les deux sens | ✅ | `match-table.test.ts:325` ; et vérifié à la main : `b2` disparaît de la liste quand il cache déjà un objet, et `playCard:snare:b2` est refusé |
| **Une partie se rejoue après qu'une carte a été retirée de la simulation** | ✅ | j'ai changé le prix du Piège de 2 blancs à 9 dans `packages/cards/hunter.json` et rejoué : l'objet est toujours sur `b2` |
| **`Docs/commandes.md` l'explique**, cette partie-là de bout en bout, et dit quand prendre l'autre commande | ⚠️ | la section existe (lignes 184-310) et le bloc du mat est exact ; **le bloc de sortie principal, lui, est inventé** — constat 3 |
| `parties/` est dans `.gitignore` ; `simulation/cards.json` est commité | ✅ | `.gitignore` +3 lignes ; `simulation/cards.json` est non suivi, donc il partira dans le commit |

Et le tableau « Les tests » de la story, ligne par ligne :

| Test exigé | Écrit ? | Où |
|---|---|---|
| l'aller-retour (écrire la partie, la relire) | ⬜ **abandonné, et déclaré** | écart n° 2 du compte rendu : il n'y a plus de partie écrite, donc plus d'aller-retour |
| la partie du mat, rejouée | ✅ | `match-table.test.ts:263` et `:456` (en sous-processus) |
| chaque camp joue à son tour | ⚠️ partiel | `:173` prouve que la partie ne bouge pas ; aucun test ne lit le refus imprimé |
| sans `start` | ✅ | `:142` et `:479` (sous-processus, code 1) |
| **une partie finie** | ❌ **non écrit, non déclaré** | aucun test ne joue un coup après la fin — constat 9 |
| une seule lecture d'action | ✅ | `:409` et `:429` |
| la pioche distribue la main | ✅ | `:91` et `:102` |
| la mise en place se fige | ✅ | `:120` |
| les cartes sont figées dans le fichier | ✅ | `:149` |
| une carte qui n'existe pas | ✅ | `:58` |
| le dessin du plateau | ⚠️ faible | `:199` à `:261` ; sept modifications du dessin ne font tomber aucun test — constat 5 |
| `where` | ✅ | `:302` à `:395` |
| **les messages d'erreur** | ❌ **non tenu, non déclaré** | constat 1 |

Et les deux pièges que la story signale, et qui sont traités :

- *« Un fichier qui traîne entre deux séances… doit le dire clairement, pas planter »* → **partiellement** : un coup sans `start` le dit en une phrase et sort en code 1, mais un fichier de partie abîmé ment ou plante — constat 2.
- *« Deux commandes qui divergent »* → **traité** : une seule lecture d'action, `scripts/actions.ts`, et deux tests le prouvent.
- *« Ce que la commande calcule reste mesuré »* → **non traité** : constat 2.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `scripts/documented-errors.test.ts` (intouché par le lot) | **Le seul test qui garde `Docs/commandes.md` honnête a perdu onze de ses vingt vérifications, et le lot ajoute douze messages que plus rien ne regarde.** Ce test lit la source de `scripts/board-views.ts` et exige que chaque phrase d'erreur qu'il y trouve soit écrite dans une ligne du tableau du document. Dix phrases ont déménagé dans `scripts/actions.ts` — `unknown action:`, `not a side:`, `not a direction:`, `needs one colour after a colon`, `needs two squares after colons`, `needs a square and a direction`, `needs the square of a piece`, `needs a card after a colon`, `takes nothing after a colon`, `an escort is written <where it stands>` — et le test n'a pas été réécrit pour lire ce fichier. **Mesuré** : 75 tests à `ce3cb7e`, **64** aujourd'hui. **Prouvé** : j'ai ajouté une phrase d'erreur neuve et non documentée dans `scripts/board-views.ts` → **1 test rouge** ; la même phrase dans `scripts/actions.ts` → **0 test rouge**. Et les six lignes du tableau « Ce qu'elle refuse » que le lot écrit dans `Docs/commandes.md` ne sont lancées par rien : le filtre du test ne reconnaît que les lignes qui commencent par `npm run show-board` | Un test de la story (*« les messages d'erreur : chacun dans `Docs/commandes.md`, et le test qui les y confronte les couvre »*) n'est pas tenu, et le garde-fou est plus faible qu'avant la story. C'est le défaut que ce fichier a été écrit pour empêcher : son propre en-tête dit *« un message ajouté par la story 1.7 n'avait jamais été écrit noir sur blanc »* |
| 2 | 🔴 bloquant | `scripts/match.ts:28-42` · `.claude/rules/build-test-dev-commands.md` · story, « Les pièges » | **Le point d'entrée hors mesure porte de la logique, alors que la story le lui interdit nommément.** La story écrit : *« tout ce qui réfléchit — poser une partie, l'écrire, **la relire**, jouer un coup — vit à côté, dans un fichier à 100 % »*. Or `newest()` **relit** les parties : une boucle sur le dossier, un filtre sur `.json`, une comparaison de dates de modification, une découpe de nom de fichier, et un `try { … } catch { return undefined; }` qui avale toute erreur de lecture. La règle que le lot réécrit pose trois conditions, dont *« ne porter aucune logique »* : elle n'est pas remplie. **Deux conséquences, reproduites** : (a) **un seul fichier abîmé rend toutes les parties injoignables** — avec deux fichiers dans `parties/`, dont le plus récent vidé à la main, la commande répond `no match in progress: begin one with start "<position>"` alors qu'une partie valable est juste à côté ; (b) **un fichier dont la forme est fausse imprime une phrase de JavaScript brut** — `{}` dans le fichier donne `Cannot read properties of undefined (reading 'lower')`. Rien ne vérifie la forme d'une partie relue : `match.ts:35` la force avec `as Table`. Pour comparer : `scripts/show-board.ts` porte **8 lignes de code** et aucun embranchement, `scripts/check-cards.ts` **12 lignes** en ligne droite ; `match.ts` en porte une quarantaine | Un piège signalé par la story n'est pas traité, et une condition de la règle du projet n'est pas remplie. Les deux seuls défauts de comportement que j'ai trouvés dans la commande vivent précisément dans le fichier qui échappe à la mesure — c'est exactement le défaut de la story 1.3 que la règle cite |
| 3 | 🟠 majeur | `Docs/commandes.md:230-245` | **Le bloc de sortie principal de la commande neuve ne peut pas sortir de la commande montrée.** Le document écrit `turn 1 — upper to play, consecrating · awaiting a colour` et `lower  crystals none · hand bolt · deck 2` juste après un `lower move:c2:c3`. J'ai joué cette position exacte : la vraie sortie est `turn 1 — lower to play, free · 0 activation(s) left` et `lower  crystals white · hand bolt, snare, archer · deck 0`. Rien dans cet appel ne passe la main, donc `upper to play` est impossible ; et un camp qui vient de consacrer n'a pas `crystals none`. Les quatre lignes d'événements, elles, sortent mot pour mot | Le document est la référence, et son exemple central est écrit de mémoire. Un lecteur qui tape la commande ne reconnaît pas sa sortie |
| 4 | 🟠 majeur | `scripts/match-table.test.ts:66` · `Docs/commandes.md:214` · story:44 | **On ne peut pas retirer une carte de `simulation/cards.json` comme sa propre documentation le dit.** Le document : *« Retirer une carte de la simulation, c'est **retirer une ligne** »*. La story : *« Ajouter ou retirer une carte de la simulation, c'est ajouter ou retirer une ligne, sans toucher aux kits »*. **Mesuré** : j'ai retiré `blink` — une ligne — et `npm test` devient rouge, parce que le test *« are every card of packages/cards today »* épingle la liste sur la liste complète des trois kits. Le fichier n'est pas une sélection, c'est un miroir | La chose qui justifie l'existence du fichier est interdite par un test. Soit le test est faux, soit les deux documents le sont — personne ne peut deviner lequel |
| 5 | 🟠 majeur | `scripts/match-table.ts:178-223` · `match-table.test.ts:231-242` | **Le dessin du plateau est ce que la commande sert à voir, et presque rien ne le retient.** Sept modifications, sept survivantes, suite verte à chaque fois : le signe d'un objet de case `×` devient `!` (0 test), une case vide devient `_` au lieu de `.` (0), **un objet de case écrase la lettre de la pièce qui se tient dessus** (0), l'identifiant d'une carte est coupé au **premier** tiret au lieu du dernier (0), les deux camps échangent la casse de leurs lettres (0), `uncontrolled` est décrit par « anything at all » (0), les clics au-delà du nombre de choix ne sont plus tronqués (0). La troisième est la grave : le test s'intitule *« draws a case object, and **keeps the piece standing on it visible** »* et porte le commentaire *« The unit wins the square's letter »* — et il ne lit que les deux lignes de légende, jamais la grille. Enlevez le garde-fou `if (!letters.has(square))` : l'objet cache le roi sur le dessin, aucun test ne bronche | Un titre de test qui annonce plus que ce que le test mesure — le reproche de chaque relecture depuis la 1.11. Le jour où `drawTable` est remanié, le dessin peut mentir sans un mot |
| 6 | 🟠 majeur | `scripts/board-views.ts:448` et `:506-510` | **L'extraction a laissé deux commentaires orphelins derrière elle, et l'un documente maintenant la mauvaise chose.** Ligne 448 : `/** What separates the two squares of an Escort brought along: 'move:e1:e2:d2-d3'. */` — la constante qu'il décrivait est partie dans `actions.ts`, et le commentaire est désormais collé au-dessus de `const HERO_WORD = 'hero';`. Lignes 506-510 : le bloc de documentation de `actionOf` (*« One action as the command writes it: the engine's name, then what it needs after colons… »*) est resté, et il se trouve maintenant juste au-dessus de `function parseSquares`, qui a déjà le sien. Deux commentaires de documentation empilés, le premier parlant d'autre chose | C'est exactement *« une substitution en attrape un de trop »* que le développeur annonce comme son risque, et il ne les a pas trouvés. Un lecteur croit que `HERO_WORD` est un séparateur d'Escorte |
| 7 | 🟠 majeur | `scripts/actions.ts:130` · `packages/engine/src/board/square.ts:43` | **`squareOf` est maintenant deux fonctions différentes dans le même dépôt.** Dans `scripts/actions.ts`, `squareOf(name: string)` lit un **nom** de case. Dans le moteur, `squareOf(file, rank)` fabrique une case à partir de **deux coordonnées** — et c'est un export public de `@card/engine` (`board/index.ts:72`). Le nom d'avant, `square(name)`, était privé et ne cognait rien. `scripts/board-views.ts` importe déjà des deux modules à la fois | *« Un concept, un mot, jamais de synonyme »* (`language.md`) : ici c'est un mot pour deux concepts. Le jour où un fichier de `scripts/` a besoin des deux, il faudra renommer sous la pression |
| 8 | 🟠 majeur | `.gitignore:24` · `scripts/match.ts:21` · story · `Docs/commandes.md` | **Le dossier s'appelle `parties/` — un mot français, interdit par `language.md`.** La règle dit en toutes lettres que les **noms de fichiers et de dossiers** sont en anglais, et le glossaire dit que *partie* s'écrit `match`. `scripts/match.ts:21` écrit `const TABLES = 'parties';` : l'identifiant est en anglais, sa valeur en français. Et la même chose porte trois noms — le dossier `parties/`, le type `Table`, et « la table de jeu » | Une règle du projet enfreinte, et trois mots pour un concept dans une story dont le sujet est précisément ce concept |
| 9 | 🟠 majeur | `scripts/match-table.test.ts` | **Le test « une partie finie » du tableau de la story n'est pas écrit, et le compte rendu ne le dit pas.** Je l'ai joué à la main : après `lower resign`, un `lower consecrate:white` imprime `refused consecrate white by lower: the match is over`, sort en code 0, et **la ligne est quand même ajoutée au fichier**. Le comportement est juste ; aucun test ne le tient | Un test du tableau de la story manque, et un écart tu est, par la règle du compte rendu, un défaut majeur |
| 10 | 🟡 mineur | `scripts/match-table.ts:319` · `scripts/actions.ts:43` | **Deux exports que personne n'importe.** `export { sideOf };` porte le commentaire *« said here so the command never parses anything »* — mais `scripts/match.ts` n'importe que `answer` et `Table`. Et `FOLLOW_SEPARATOR` est exporté de `actions.ts` alors qu'il n'est lu que dans `actions.ts` | Du code que la couverture compte comme vivant et que rien n'emploie, avec un commentaire qui décrit une intention non suivie |
| 11 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:15` · `Docs/commandes.md:190` | **« Six verbes » pour cinq.** La règle écrit *« six verbes : `start`, `<camp> deck`, `show`, `<camp> where <carte>`, `<camp> <action>` »* — cinq formes. `answer()` a bien cinq embranchements. Le document dit *« Les six choses qu'elle sait faire »* et sa sixième ligne, `lower move:d4:d3,attack:d3:d4`, est le même verbe avec une virgule | Un chiffre faux dans la règle, recopié dans le document |
| 12 | 🟡 mineur | `scripts/match-table.ts:273` | **Le garde-fou de `where` compare la mauvaise chose.** Il demande `target.from >= chosen.length` ; ce qui rend `squaresFor` sûr est `target.from >= at` — le numéro du choix en cours, pas le nombre de cases cliquées. **Mesuré** sur deux cartes volontairement mal écrites : `where self-ref c4` et `where forward-ref c4 d2` **cassent encore la partie**. Hors d'atteinte avec les données d'aujourd'hui — `problemsWith` nomme les deux `noSuchChoice` —, mais `matchOf` ne lance jamais le validateur : la seule chose entre un kit fautif et une commande cassée est `npm run check-cards`, lancé à la main. Sur les 28 cartes réelles × 7 ordres de clic, soit 91 essais, **zéro casse** | Le garde-fou est juste par accident sur les données du jour |
| 13 | 🟡 mineur | story:52-62, :76-95, :105-108 | **Les trois illustrations de la story sont écrites, pas recopiées du terminal** — et elles ont toutes été ajoutées par ce lot. Le JSON d'une partie montre une clé `"match": { … }` et un niveau `"setup": {…}` que le code n'écrit jamais (le vrai fichier est plat : `id`, `position`, `opening`, `decks`, `cards`, `played`). Le bloc `show` met les lettres de colonnes **sous** la grille (la commande les met au-dessus), écrit `king@lower       hero, lower` (vrai : `king@lower · hero`), `archer-1@lower   archer — ray 3, facing n` (vrai : `archer-1@lower · from archer · holds ray 3, facing n`), `(an object)      lower's snare — the first enemy minion to arrive dies` (vrai : `lower's killer — an object, and it goes once it has served`), `· 1 activation` (vrai : `· 1 activation(s) left`), et omet la ligne `position:` que la commande imprime toujours. Le bloc `where` est **en français** ; la commande imprime en anglais, comme `language.md` l'exige | Une story qui montre une sortie que la commande ne produit pas. Le fond est honnête (voir ci-dessous), les images ne le sont pas |
| 14 | 🟡 mineur | `.claude/rules/project-structure-module-organization.md` | **La règle qui décrit le dépôt ne connaît pas les deux dossiers neufs.** `simulation/` et `parties/` sont à la racine et n'apparaissent nulle part dans l'arborescence de la règle | La règle rouille à chaque dossier ajouté sans elle |
| 15 | 🟡 mineur | `scripts/match-table.ts:168` et `:229` | **`over — upper wins by checkmate` est imprimé deux fois** dans la même sortie : une fois comme événement du moteur, une fois par `standing()` au bas du dessin. Vérifié sur l'appel du mat | Une sortie qui se répète |
| 16 | 🟡 mineur | `scripts/match-table.ts:236` | **`0 activation(s) left`** : le `(s)` est un gabarit, pas une phrase. Tout le reste de la commande parle en phrases | Un détail d'affichage que personne n'a choisi |
| 17 | 🟡 mineur | `package.json:3` | La racine est à **`0.21.0`**, et c'est le bump de la 3.8 (`b667247` : 0.19 → 0.20 ; `ce3cb7e` : 0.20 → 0.21, deux `feat:`, conformes). La modification de `package.json` dans ce lot est **uniquement** l'ajout du script `match`, pas un bump. Rien n'est commité, donc rien n'est fautif — mais le type du commit reste à choisir, et les deux lectures de `version-bump.md` donnent deux réponses opposées : un `feat:` bumpe en MINOR (`0.22.0`), et le cas particulier *« les commits qui ne touchent pas ce que voit le joueur ne bumpent pas »* dit l'inverse pour une commande de développement | **À trancher par l'utilisateur** avant le commit |
| 18 | 🟡 mineur | `scripts/match-table.test.ts:437-489` | **Deux verbes sur cinq seulement sont lancés pour de vrai.** Les deux tests en sous-processus couvrent `start` + une action (code 0) et `show` sans partie (code 1). `<camp> deck`, `<camp> where` et `show` **avec** une partie ne passent jamais par `scripts/match.ts` — et `deck` est le seul autre verbe qui écrit un fichier | Les deux codes de sortie sont prouvés, mais l'écriture du fichier n'est prouvée que pour un verbe sur deux |

---

## 1. Le remaniement de `scripts/board-views.ts`

C'est le point que le développeur désigne lui-même comme risqué. **Le remaniement n'a cassé aucun comportement, et il n'a pas affaibli ce que les tests attrapent — sauf en un endroit, et c'est le constat 1.**

### Les cinq fonctions extraites

Confrontées une par une, `git diff ce3cb7e -- scripts/board-views.ts` contre `scripts/actions.ts` :

| Fonction | Déplacée telle quelle ? |
|---|---|
| `actionOf` | **identique**, au caractère près — y compris les commentaires de `MOVE`, `FACE`, `USE_POWER` et `PLAY_CARD` |
| `paid` | **une seule différence, voulue** : elle prenait `DEMO_CARDS` sur le module, elle prend maintenant `cards` en troisième argument. `board-views.ts` lui passe `DEMO_CARDS`, donc le comportement est le même. ⚠️ Son bloc de documentation (*« The command pays for the player… »*) **n'a pas suivi** : il est resté dans la partie supprimée et n'a pas été recopié dans `actions.ts` |
| `side` → `sideOf` | **identique** |
| `square` → `squareOf` | **identique** |
| `direction` → `directionOf` | **identique** |

Plus deux constantes : `ACTION_SEPARATOR` et `FOLLOW_SEPARATOR`, toutes deux inchangées.

### Les trois renommages

`grep` sur les trois anciens noms et les trois nouveaux, dans tout le dépôt, code, tests et `Docs/` compris :

- **aucune chaîne de caractères imprimée au joueur** ne contient les mots `side`, `square` ou `direction` sous une forme que la substitution aurait pu atteindre — les messages d'erreur emploient `not a side:`, `not a square name:`, `not a direction:`, et ils sortent toujours mot pour mot (je les ai tous lancés, §2) ;
- **aucun titre de test** n'a bougé : les 109 titres de `board-views.test.ts` sont identiques avant et après, je les ai comparés un par un dans la sortie JSON de vitest ;
- **aucun fichier de `Docs/`** ne nomme ces fonctions ;
- **une seule collision**, et elle est réelle : `squareOf` existe déjà dans le moteur avec un autre sens — constat 7.

Les deux commentaires orphelins (constat 6) sont les seules traces de la substitution. Ils ne changent rien à l'exécution ; ils mentent à la lecture.

### Ce que les tests attrapent encore — mesuré des deux côtés

Les mêmes modifications jouées sur une copie de `ce3cb7e` (les fonctions sont encore dans `board-views.ts`) puis sur le dépôt d'aujourd'hui :

| La modification | Avant | Après |
|---|---|---|
| `sideOf` ne vérifie plus le nom | 4 rouges *(3 board-views, 1 documented-errors)* | **5** *(3 board-views, 1 documented-errors, 1 match-table)* |
| `directionOf` ne vérifie plus | 1 *(documented-errors)* | **1** |
| `paid` ne paie plus rien | 2 *(board-views)* | **4** *(2 board-views, 2 match-table)* |
| le séparateur d'actions devient `;` | 18 *(board-views)* | **28** *(18 board-views, 10 match-table)* |
| le séparateur d'Escorte devient `/` | 3 | **3** |
| `move` ne lit plus les Escortes | 1 | **1** |

**Aucune baisse, et quatre hausses** : `board-views.test.ts` attrape exactement autant qu'avant, et `match-table.test.ts` attrape en plus. Les 109 tests de `board-views` passent et ils protègent la même chose.

Une seule survivante, et elle survivait déjà avant le remaniement : `squareOf` qui arrête de faire `.trim()` sur son argument ne fait tomber aucun test, ni avant ni après. Ce n'est pas une régression de cette story.

### Ce qui a vraiment reculé

`scripts/documented-errors.test.ts` lit la **source** de `scripts/board-views.ts` pour en extraire chaque phrase d'erreur, et exige que chacune figure dans une ligne du tableau de `Docs/commandes.md`. Les dix phrases parties dans `actions.ts` ont quitté son champ de vision avec elles, et le fichier n'a pas été touché. **75 tests → 64.** La preuve, exécutée : une phrase d'erreur neuve et non documentée fait rougir 1 test si on la pose dans `board-views.ts`, et **0** si on la pose dans `actions.ts`. Voir le constat 1.

### `scripts/actions.ts` est mesuré

100 % sur les quatre mesures, lu dans `coverage/coverage-summary.json`. Il n'a **pas** de fichier de test à lui : il est éprouvé par `board-views.test.ts` et `match-table.test.ts`, et les six modifications ci-dessus montrent que c'est suffisant pour son comportement. Ce qui ne l'est pas, c'est la confrontation de ses messages au document.

### Les seize affichages de `show-board`

Les seize exemples que `VIEWS` porte et que `Docs/commandes.md` documente ont été lancés : **seize sur seize sortent, zéro erreur**. Les 54 lignes du tableau des messages d'erreur du document sont lancées par `documented-errors.test.ts` et rendent leur phrase mot pour mot — ce sens-là du garde-fou n'a pas bougé.

---

## 2. La table de jeu — chaque verbe, et chaque chemin par lequel j'ai essayé de la casser

### Les verbes : cinq, pas six

`answer()` a cinq embranchements : `start`, `show`, `<camp> deck`, `<camp> where`, `<camp> <action>`. La règle du projet et `Docs/commandes.md` en annoncent six ; le sixième est le même verbe d'action avec une virgule. Constat 11.

| Verbe | Prouvé en mémoire | Lancé pour de vrai | Code de sortie |
|---|---|---|---|
| `start` | ✅ `:72`, `:85` | ✅ `:461` | 0 prouvé, 1 prouvé *(sans position, à la main)* |
| `<camp> deck` | ✅ `:91`, `:102`, `:129`, `:136` | ❌ | — |
| `show` | ✅ `:399` | ✅ seulement **sans** partie, `:479` | 1 prouvé |
| `<camp> where <carte>` | ✅ `:302` à `:395` | ❌ | — |
| `<camp> <action>` | ✅ partout | ✅ `:462-470` | 0 prouvé |

Constat 18.

### La partie du mat, rejouée en six appels

Lancée pour de vrai, dans un dossier à part, hors du dépôt. Le dernier appel imprime, mot pour mot :

```
upper turns rook to face w
upper spends 1 activation — 0 left
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

**Exactement les cinq lignes que `Docs/commandes.md` et le compte rendu annoncent.** Le dessin du plateau et l'état des camps viennent après, et le document le dit. Mon seul reproche est que `over — upper wins by checkmate` est imprimé une seconde fois au bas du dessin (constat 15).

### Les dix-huit chemins par lesquels j'ai essayé de la casser

Tous rendent **une phrase lisible, en anglais, et le code 1** :

| Ce que j'ai tapé | Ce qu'elle répond |
|---|---|
| `show` sans partie | `no match in progress: begin one with start "<position>"` |
| rien du tout | `a verb is needed: start, show, <camp> deck, <camp> where, or <camp> <action>` |
| `dance` | `not a side: dance (expected lower or upper)` |
| `start` sans position | `start needs a position, as in start "a1:king@lower/move-1/hero e8:queen@upper/hero"` |
| `start "garbage"` | `malformed placement "garbage": expected <square>:<id>@<camp> or <square>:<terrain>` |
| `start "<pos>" middle` | `not a side: middle (expected lower or upper)` |
| `lower deck snare` sans partie | `no match in progress…` |
| `lower deck wyvern` | `not in this simulation: wyvern` |
| `lower deck` | `deck needs its cards, as in lower deck snare,bolt,archer` |
| `lower` | `lower what? a deck, a where, or an action` |
| `lower where` | `where needs a card, as in lower where snare` |
| `lower where wyvern` | `not a card of this match: wyvern` |
| `lower where archer` | `archer asks for nothing: it carries no spell` |
| `lower nonsense:x` | `unknown action: nonsense (expected endTurn, resign, …)` |
| `lower move:z9:a1` | `not a square name: "z9" (expected a1 to h8, lowercase)` |
| `lower where snare z9` | `not a square name: "z9"…` |
| `start` deux fois | deux parties créées, la plus récente gagne — pas d'avertissement |
| un coup après la fin | `refused consecrate white by lower: the match is over`, **code 0** — un refus est une réponse, c'est juste |

Et les quatre chemins qui **ne** sont pas propres, tous dans `scripts/match.ts` (constat 2) :

| Le fichier de la partie | Ce qu'elle répond |
|---|---|
| vidé à la main | `no match in progress` — **faux**, la partie est là |
| JSON cassé (`{ "id":`) | `no match in progress` — **faux** |
| JSON valable mais mauvaise forme (`{}`) | `Cannot read properties of undefined (reading 'lower')` — **du JavaScript brut** |
| un fichier abîmé **à côté** d'un fichier valable | `no match in progress` — **la partie valable devient injoignable** |

### `where` et son garde-fou neuf

Le développeur dit vrai : demander *« où pour le choix 2 »* avant d'avoir nommé le choix 1 casse la partie, et la commande rend maintenant la question. Je n'ai pas pu reproduire le défaut sur `ce3cb7e` — la commande n'y existe pas —, alors je l'ai reproduit en retirant le garde-fou : `squaresFor` arrête net le moteur sur `a choice counts from choice 0, which has not been made`. Avec le garde-fou, la commande répond `name choice 1 first: where force-wall <square>`.

**Les cousines** : j'ai lancé `where` sur les **13 cartes à sort** de la simulation, chacune avec **7 ordres de clic** différents (aucun, un ami, un ennemi, deux cases, le héros, une Escorte, trois cases) — **91 essais, zéro casse**. Le seul ordre qui casse encore demande une carte volontairement mal écrite, que `problemsWith` refuse : constat 12.

### Les sept modifications annoncées, rejouées

| La modification | Annoncé | Mesuré |
|---|---|---|
| la main n'est plus distribuée depuis la pioche | 2 | **2** ✅ |
| la table n'écrit plus ses cartes | 13 | **13** ✅ |
| la mise en place ne se fige plus au premier coup | 1 | **1** ✅ |
| une carte hors simulation est acceptée | 1 | **1** ✅ |
| `where` n'est plus lu avec les clics déjà faits | 2 | **2** ✅ |
| la légende ne nomme plus la carte d'une pièce | 2 | **2** ✅ |
| les lignes tapées ne sont plus gardées | 7 | **7** ✅ |

**Sept sur sept, au chiffre près.** Les miennes, en revanche, en ont trouvé sept survivantes, toutes sur le dessin : constat 5.

### Quatre cartes dans la main : d'où vient le chiffre

De `rules.handSize`, pas d'un chiffre écrit en clair. **Mesuré** : j'ai mis `handSize` à 2 dans `packages/rules/default.json` et rejoué la même table — la main passe de `snare, bolt, archer, pikeman · deck 2` à `snare, bolt · deck 4`. ADR-04 respecté.

**Mais la table court-circuite l'installation du moteur.** Elle n'appelle pas `setup()` : elle appelle `newMatch(parsePosition(position), rules, start, opening, cards)` et fabrique `start` à la main. Donc **pas de mulligan, pas de cristaux gris, pas d'initiative gagnée par les cristaux gardés** — le camp qui ouvre est donné en argument. La story ne demande rien de plus (*« comme l'installation d'une vraie partie »* ne porte que sur la main qui vient de la pioche), et `show-board setup` sert déjà à voir l'installation. Ce n'est donc pas un écart, mais ce n'est pas « une vraie installation » non plus, et ni la story ni le compte rendu ne le disent.

---

## 3. « L'histoire plutôt que la partie »

### Ce que j'ai lu dans le fichier

Vrai, et vérifié. Après trois coups, `parties/<date>.json` porte exactement six clés :

```
id · position · opening · decks · cards · played
```

`played` est la liste des lignes tapées, refus compris :

```json
[ { "by": "lower", "action": "resign" },
  { "by": "lower", "action": "consecrate:white" },
  { "by": "upper", "action": "endTurn" } ]
```

`cards` porte les **28 définitions complètes**, pas des identifiants :

```json
{ "id": "archer", "cost": { "generic": 3 },
  "unit": { "coverage": { "shape": "ray", "range": 4 }, "speed": 1 } }
```

**Et il n'y a aucune clé `match`.** Rien d'un `Match` ne part en JSON : pas de plateau, pas de cristaux, pas de main. Le premier piège de la story — *« écrire une partie en JSON et la relire doit rendre exactement la même »* — n'existe plus parce qu'il n'y a plus de partie écrite. C'est une vraie décision d'architecture, et elle est bien déclarée au compte rendu (écart n° 2).

⚠️ L'exemple de JSON que la story montre, lui, porte encore une clé `"match": { … }` et un niveau `"setup"` : constat 13.

### Quand une carte change

**Mesuré sur disque.** J'ai joué le Piège sur `b2`, puis changé son prix de 2 blancs à **9 blancs** dans `packages/cards/hunter.json`, puis rejoué `show` : l'objet est toujours sur `b2`, la partie est identique, le prix du kit n'a aucun effet. La table porte sa propre vérité. Le critère de fin est tenu.

### Quand une règle change

La table **ne porte pas** les réglages — elle les reçoit du point d'entrée, qui lit `packages/rules/default.json` à chaque appel. Donc une règle qui change change la partie rejouée :

- `handSize` de 4 à 2 : la main rétrécit, la partie continue ;
- `colors` réduit à `['black']` : la ligne `consecrate:white` de l'histoire est **refusée au rejeu**, et tout ce qui suit l'est aussi — `refused endTurn by lower: lower still has a crystal to consecrate`.

La commande ne casse pas et elle dit le refus. **Mais elle ne dit pas qu'une ligne qui passait ne passe plus** : la partie diverge en silence de ce qu'elle était. Ce n'est pas demandé par la story ; c'est à savoir.

### Ce que coûte le rejeu

Rien de mesurable. J'ai écrit des histoires de 0, 100, 400 et 2 000 lignes dans un fichier de partie et chronométré `show` à chaque fois :

| Lignes rejouées | `show` |
|---|---|
| 0 | 388 ms |
| 100 | 373 ms |
| 400 | 376 ms |
| 2 000 | 370 ms |

Le temps est entièrement celui du démarrage de `tsx`. Rejouer deux mille coups ne se voit pas. **Le doute n° 2 du compte rendu est levé** : la longueur d'une partie n'est pas un problème, et ne le sera pas.

### Une histoire à moitié écrite

C'est le trou. `scripts/match.ts` écrit le fichier avec `writeFileSync` d'un coup — une interruption au mauvais moment laisse un fichier tronqué. Et un fichier tronqué, ou vidé, ou de mauvaise forme, ne redémarre **pas** proprement : voir les quatre lignes du §2 et le constat 2.

---

## 4. Les constats de la review 3.8

Tous vérifiés par l'exécution, jamais sur parole. La review 3.8 porte `## Statut : ✅ DONE — tous les défauts traités`.

### Le bloquant et les huit majeurs : traités

| Le constat de la 3.8 | État | La preuve que j'ai exécutée |
|---|---|---|
| 🔴 **1** la moitié « commande » n'existait pas | ✅ **traité** | `Docs/commandes.md:742-773` porte la section de l'objet de case — `b3:killer@lower`, « objet de case », « Un piège ne ferme rien », et les deux commandes qui le montrent. Et `scripts/board-views.test.ts:555-568` **lance** la commande : `occupied` écrit l'objet dans la position, `play` en déclenche un, `killer kills pike on c3` est lu, et la position d'après ne porte plus ni l'objet ni la pièce |
| 🟠 **2** `maxRange: 4` retiré | ✅ **traité** | absent de `packages/rules/default.json`, et `packages/rules/default.test.ts:21` épingle le choix avec son motif : *« No maxRange: the PRD caps nothing, neither range nor armour (4.1, 6.2) »*. Le glossaire et l'architecture en parlent toujours comme d'un réglage **facultatif**, ce qui est juste. Cohérent |
| 🟠 **3** quatre chiffres de cartes tenus par rien | ✅ **traité** | l'archer de l'Œil du chasseur a déménagé de `c4` à `c2`, et le test compte les cases : `['c3','c4','c5']` avant, `['c3','c4','c5','c6','c7']` après. **Mesuré** : `by: 2 → 1` fait tomber 1 test · `turns: 1 → 9` sur Dissipation, 1 test · `turns: 2 → 9` sur les Chaînes de givre, 1 test |
| 🟠 **4** deux mutations survivantes sur `lay` | ✅ **traité** | **mesuré** : retirer `found.push(...keysOf(id, effect, LAY_KEYS))` → **1 test rouge** ; retirer `aims(effect.where, SQUARE, 'where')` → **2 tests rouges** |
| 🟠 **5** le titre qui annonçait quatre couleurs | ✅ **traité** | `packages/cards/classes.test.ts:139` dit maintenant *« is paid in three colours, and the rules know all three »* et mesure `['blue','green','white']` |
| 🟠 **6** l'Escorte qui s'écarte et le pas du Cavalier | ✅ **traité** | `spell.test.ts:1081` joue `/lets-hero-through`, `:1094` joue `/line` |
| 🟠 **7** `packages/cards/package.json` | ✅ **traité** | `exports` liste les trois fichiers : `generic.json`, `hunter.json`, `mage.json` |
| 🟠 **8** le commentaire de l'échange de places | ✅ **traité** | `spell.ts:371` dit maintenant *« the square `b` names first, then the one `a` names »*, et le code passe `[b, a]`. Ils se suivent |
| 🟠 **9** la liste des fichiers livrés | ✅ **traité** | aucun fichier hors lot ne traîne plus : `git status` ne montre que les douze du lot, et `Docs/babylon/README.md` est commité (`730c30c`) |

### Et les deux mineurs qui sont encore ouverts

| Le constat de la 3.8 | État | Ce que j'ai lu |
|---|---|---|
| 🟡 **10** un commentaire a changé de propriétaire | ❌ **encore ouvert** | `packages/engine/src/board/board.ts:203-210`, le bloc qui documente `Terrain` (*« Terrain is a set of properties, never a card name… »*) est toujours suivi **immédiatement** du bloc de l'objet de case. Il ne documente plus rien, et il est toujours posé au-dessus de la déclaration de l'objet de case |
| 🟡 **11** l'en-tête d'`items.ts` | ✅ **traité** | il dit maintenant *« A unit arrives on a square in **ten** ways »* et les énumère |
| 🟡 **12** le compte des phrases que le moteur peut casser | ❌ **encore ouvert** | **mesuré** dans `caught-first.test.ts` : `REACHABLE` porte **9** entrées, `NOT_CAUGHT` en porte **2** → **onze** phrases, **neuf** devancées, **deux** déclarées. Or `packages/engine/src/cards/problems.ts:4` dit toujours *« **nine sentences** a card can reach »* et *« **Eight of the nine** are caught here; the ninth is declared »*, et `.claude/rules/language.md:192` répète *« neuf phrases… huit devancées… la neuvième déclarée »*. Le même paragraphe dit aussi que le test lit *« les **deux** fichiers qui résolvent une carte »* alors que `RESOLVING` en liste **trois** (`spell.ts`, `target.ts`, `items.ts`) |
| 🟡 **13** un second piège remplaçait le premier en silence | ✅ **traité, et prouvé à la main** | `hidesNothing` est la cinquième condition (`target.ts:68-69`), épinglée par `target.test.ts:44`, portée par la carte `snare`, et je l'ai jouée : sur un plateau où `b2` cache déjà un objet, `where snare` imprime `a1 b1 c1 e1 f1 g1 h1 a2 c2 d2 e2 f2 g2 h2` — **`b2` a disparu** — et `playCard:snare:b2` répond `refused … that is not a square the card allows` |

La review 3.8 est marquée DONE ; **deux de ses sept mineurs ne sont pas traités.** La règle `story-workflow.md` dit que cette clôture *« constate un fait vérifiable : plus aucun défaut ouvert »*. Elle a été posée un cran trop tôt.

### Les garde-fous antérieurs mordent toujours

Dix modifications jouées sur le moteur, par copie de fichier :

| La modification | Tests rouges |
|---|---|
| `swapPlaces` ne déclenche plus les objets de case | **1** |
| le déclenchement d'un objet de case disparaît | **12** |
| une case libérée par le Confesseur est ignorée *(`board.freed`)* | **472** |
| le Confesseur libère la case pour **les deux** camps au lieu du seul camp visé | **3** |
| une phrase d'erreur neuve apparaît dans `spell.ts` | **1** *(`caught-first.test.ts` rougit comme son en-tête le promet)* |
| `boardInForce` n'est plus appelé | **366** |
| `isInCheck` n'est plus lu | **474** |
| `escapesOf` offre les cases contrôlées | **179** |

Et le plateau en vigueur n'est **jamais rangé sur une partie** (ADR-15) : le type `Match` ne porte aucun champ de ce genre, et les huit endroits qui en ont besoin appellent `boardInForce(match)` à l'usage. L'attente du Chambellan ne bloque pas une partie : `match-table.test.ts:277` lit `the chamberlain awaits an answer: keep, or set his power off` et la table continue.

L'isolation du moteur tient : `npm run typecheck:engine` à 0, et `packages/engine/src/dependencies.test.ts` lit la source de chaque fichier de production et refuse tout import qui ne commence pas par un point. La table de jeu lit des fichiers et vit dans `scripts/`, jamais dans le moteur. ADR-02 respecté : le moteur reçoit ses cartes et ses réglages, il n'en lit aucun.

---

## La story réécrite : précisions honnêtes, ou recadrage après coup ?

**Honnêtes, et il faut le dire clairement.** Le test d'une story réécrite pendant qu'on la code est simple : la réécriture a-t-elle rendu la story plus facile ou plus difficile à satisfaire ?

Plus difficile. Le lot **ajoute six lignes au tableau des tests** (la pioche qui distribue la main, la mise en place qui se fige, les cartes figées dans le fichier, une carte qui n'existe pas, le dessin du plateau, `where`) et **trois critères de fin**. Il n'en retire aucun. Et surtout : il **garde** le premier piège — *« écrire une partie en JSON et la relire doit rendre exactement la même »* — et sa ligne de test, alors que le développeur a abandonné l'idée. Une story taillée après coup aurait effacé cette ligne-là ; elle est toujours là, et le compte rendu déclare l'écart. La section *« Ce qu'il faut que tu tranches »* disparaît parce qu'elle a été tranchée, et la réponse est écrite à sa place avec sa date.

La seule chose qui ne va pas, c'est que les trois illustrations ajoutées n'ont pas été recopiées du terminal : constat 13.

## Ce qui est bien fait

- **Le mat se rejoue, et c'était le but.** Six appels, et la sortie du dernier est mot pour mot celle qui est écrite. C'était impossible avant cette story.
- **Les sept modifications annoncées font tomber exactement le nombre de tests annoncé**, sept fois sur sept. Les mesures du compte rendu sont exactes au chiffre près, y compris le « 1239 avant » que j'ai mesuré sur une copie de `ce3cb7e`.
- **« L'histoire plutôt que la partie » est vrai, et c'est un bon choix.** Le fichier porte six clés et aucune ne vient du moteur. J'ai changé le prix d'une carte dans son kit et la partie s'est rejouée à l'identique.
- **Le rejeu ne coûte rien** : 2 000 lignes rejouées tiennent dans le bruit du démarrage de `tsx`.
- **Le remaniement n'a rien affaibli** côté comportement : les mêmes modifications font tomber autant ou plus de tests qu'avant.
- **Dix-huit chemins d'erreur, dix-huit phrases lisibles en anglais et le code 1.** La commande ne casse pas sur ce que l'utilisateur tape.
- **Les neuf défauts sérieux de la review 3.8 sont tous traités**, et je les ai vérifiés un par un en exécutant, y compris le bloquant.
- **Le motif d'exclusion de la couverture ne cache rien** : un fichier mort fait tomber le seuil dans les quatre dossiers.

## Ce que je recommande

1. **Réécrire `scripts/documented-errors.test.ts` pour qu'il lise aussi `scripts/actions.ts` et `scripts/match-table.ts`**, et écrire dans `Docs/commandes.md` une ligne lançable par message — y compris pour `npm run match`. Les onze vérifications perdues doivent revenir, et les douze messages neufs les rejoindre. *(constat 1)*
2. **Faire descendre `newest()` de `scripts/match.ts` dans `scripts/match-table.ts`**, avec la vérification de la forme d'une partie relue, et deux tests : un fichier abîmé à côté d'un fichier valable, et un fichier dont la forme est fausse. Le point d'entrée doit redevenir ce que la règle exige — lire les arguments, écrire, imprimer. *(constat 2)*
3. **Recopier du terminal le bloc de sortie de `Docs/commandes.md`**, et les trois illustrations de la story. *(constats 3 et 13)*
4. **Trancher ce qu'est `simulation/cards.json`** : une sélection libre, et alors le test qui l'épingle sur la liste complète doit partir ; ou un miroir des kits, et alors les deux documents doivent cesser de dire qu'on y retire une ligne. *(constat 4)*
5. **Épingler le dessin** : la lettre de la case dans la grille, le signe `×` d'un objet, le `.` d'une case vide, la casse des deux camps — et corriger le titre du test qui promet de garder la pièce visible sous un objet. *(constat 5)*
6. **Écrire le test « une partie finie »** du tableau de la story. *(constat 9)*
7. **Nettoyer les deux commentaires orphelins** de `scripts/board-views.ts`, et recopier dans `actions.ts` le bloc de documentation de `paid` resté en route. *(constat 6)*
8. **Renommer** : `squareOf` de `scripts/actions.ts` doit laisser son nom au moteur, et le dossier `parties/` doit prendre un nom anglais. *(constats 7 et 8)*
9. **Rouvrir les deux mineurs de la review 3.8** : le commentaire orphelin de `board.ts`, et le compte « neuf phrases » qui en vaut onze dans `problems.ts` et dans `language.md`.
10. **Les points à trancher par l'utilisateur**, listés en fin de rapport : le type du commit et donc le bump, le nom du dossier, et ce qu'est le fichier des cartes de la simulation.

---

## Hygiène

Tout le travail a été fait dans une copie complète du dépôt, hors du dépôt, `node_modules` compris, et **`npm install` n'y a jamais été lancé**. Les liens du vrai dépôt sont **inchangés** à la fin, exactement comme au début :

```
cards  -> ../../../packages/cards
engine -> ../../../packages/engine
rules  -> ../../../packages/rules
```

L'arbre de travail du dépôt est inchangé : les sept fichiers modifiés et les cinq non suivis du lot, et rien d'autre. `parties/` et `simulation/` portent toujours ce qu'ils portaient. Aucun fichier du projet n'a été touché, hors ce rapport. Rien n'a été stagé ni commité.
