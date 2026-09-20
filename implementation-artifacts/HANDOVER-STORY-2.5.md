# Compte rendu de développement — STORY 2.5 : les crochets de classe

*Rédigé le 2026-09-20, complété le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-20 : les 12 défauts traités, relecture close

## En une phrase

Le héros porte sa classe — `h5:king@upper/hero:thief` — et deux crochets la traduisent sans qu'aucun `if` sur son nom n'existe dans le moteur : le Voleur échange sa place avec un ami voisin, ce qui lui ouvre une case de fuite là où tout autre héros est mat ; le Guerrier peut poser son pas sur une case contrôlée, sans que ce soit une case de fuite.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/classes/hero-class.ts` · `index.ts` · `hero-class.test.ts` | **Nouveau dossier, sans dépendance.** Les six classes (`HERO_CLASSES`), `Hooks` *(deux questions)*, `NO_HOOKS`, `HOOKS_OF`, `hooksOf(hero)` · 3 tests, valeurs en clair |
| `packages/engine/src/index.ts` | Expose `classes` |
| `packages/engine/src/board/board.ts` · `board.test.ts` | `Unit.heroClass?` · `Board.swapUnits(a, b)` · **+2 tests** |
| `packages/engine/src/board/notation.ts` · `notation.test.ts` | `/hero` ou `/hero:<classe>` ; classe inconnue et « et quelque chose après » refusés · **+3 tests** |
| `packages/engine/src/board/check.ts` · `check.test.ts` | `escapesOf` lit `hooksOf(hero)` : pour le Voleur, les cases d'amis **voisines** s'ajoutent **avant** que les cases contrôlées soient retirées. Le Guerrier n'y touche pas. Même signature · **+5 tests** *(après relecture)* : les trois clauses du §5.2 une par une, les autres classes, et `isCornered` |
| `packages/engine/src/board/mate-positions.test.ts` | **Le critère de l'Epic 2** : le §5.2 est un mat pour `hero`, `warrior`, `mage`, `hunter`, `priest`, `druid`, et pas pour `thief` *(`['h6']`)* ; avec une mêlée en g7, le Voleur aussi ; un Voleur entouré d'amis tous contrôlés : rien · **+9 tests**. Le commentaire de l'entrée §5.2 qui annonçait « ce test doit tomber » dit maintenant où est la seconde moitié |
| `packages/engine/src/match/activation.ts` | `move` du héros : l'échange quand la case **voisine** tient un ami et que le crochet le permet ; la charge quand le crochet le permet et que la case est libre ; sinon les refus d'avant |
| `packages/engine/src/match/event.ts` · `text.ts` | `swapped { side, id, with, from, to }` — *« upper swaps queen on h5 with guard on h6 »* |
| `packages/engine/src/match/activation.test.ts` | **+7 tests** : l'échange et la garde qui garde son pas ; pas d'échange vers une case contrôlée, avec un ennemi, ni pour un Mage ; un ami à deux cases ou sa propre case : `outOfReach` ; l'échange vers un marais coûte deux activations ; l'échange avec une garde qui a déjà marché ; la charge du Guerrier, pas à travers un corps ; la case contrôlée refusée aux cinq autres et au héros sans classe |
| `packages/engine/src/match/setup.ts` · `setup.test.ts` | `Deployment.hero.heroClass?` posé sur l'unité ; une classe inconnue refusée · **+1 test** |
| `packages/engine/src/match/play.test.ts` · `text.test.ts` | Dix-sept événements en clair ; la phrase de `swapped` — même nombre de tests |
| `packages/engine/src/no-class-names.test.ts` | **Nouveau.** Lit les sources de **tout dossier sauf `classes/`**, commentaires retirés, et refuse : un nom de classe en minuscules ou en capitales, `HOOKS_OF`, et tout import de `classes/` hors `hooksOf`, `HERO_CLASSES`, `HeroClassId` · 47 tests |
| `packages/engine/src/dependencies.test.ts` | **+2 tests** : les dossiers ne s'importent que par leur `index` ; `classes/` n'importe rien |
| `scripts/board-views.ts` · `board-views.test.ts` | `setup` lit `hero:d1:thief` · **+3 tests** : `escapes` pour le Voleur et pour les autres, `setup` avec les classes, `play` qui échange |
| `scripts/documented-errors.test.ts` | 47 → **49** lignes *(deux de plus : la classe inconnue, `hero:thief:x`)* ; une remplacée *(`hero:d1:n` → `hero:d1:elf`)* ; un fragment de moins *(« hero takes no facing »)* ; **+1 test** net |
| `Docs/commandes.md` | `hero:<classe>` dans la notation · la sous-section « la classe du héros change ses cases de fuite », avec le §5.2 lu sur la grille · `hero:d1:thief` dans `setup` · quatre lignes d'erreur |
| `planning-artifacts/EPIC-02-regles-de-partie.md` | « les quatre traits » → deux à la 2.5, les autres avec leurs cartes |
| `Docs/architecture.md` | **L'ADR-11 corrigé** : un seul crochet sur `escapesOf`, le Voleur ; le Guerrier est sur le pas. Et trois phrases anciennes : « l'appelant », « le test papier », et l'ordre de calcul de l'ADR-15 qui parlait encore d'une « recherche de mat » avec des « déplacements simulés » |
| `.claude/rules/language.md` · `project-structure-module-organization.md` | `heroClass`, `Hooks`, `hooksOf`, `swapped`, `swapUnits` ; le dossier `classes/` dans le plan |
| `implementation-artifacts/STORY-2.5-les-crochets-de-classe.md` | La story, mise au niveau de la relecture — trois décisions de plus, le test des sources, `hooksOf({ heroClass? })` — ✅ DONE avec elle |

**Dans l'arbre de travail sans être de cette story :** rien — la 2.4 est commitée.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **746 tests, 0 échec**, 23 fichiers — 663 à la clôture de la 2.4, soit **+83** |
| `npm run coverage` | **100 %** — 1054/1054 instructions, 629/629 branches, 187/187 fonctions, 947/947 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 83 : `no-class-names.test.ts` +47 · `mate-positions.test.ts` +9 · `activation.test.ts` +7 · `check.test.ts` +5 · `hero-class.test.ts` +3 · `notation.test.ts` +3 · `board-views.test.ts` +3 · `board.test.ts` +2 · `dependencies.test.ts` +2 · `setup.test.ts` +1 · `documented-errors.test.ts` +1.

*Avant relecture : 709 tests, 1053/627/187/946.*

## Les 12 défauts de la relecture, et ce que j'en ai fait

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 | Un Voleur visant un ami non voisin, ou sa propre case, recevait `squareIsControlled` | L'ami ne compte que **voisin** ; sinon `outOfReach` comme pour tout le monde — testé |
| 2 | « Tous les amis du plateau » à la place des voisins passait | Test : un ami à deux cases n'ouvre rien |
| 3 | « Un ennemi voisin ferme sa case » tenu par un plantage | Test sur `escapesOf`, par une assertion |
| 4 | Le test des sources laissait passer `=== THIEF`, `HOOKS_OF.thief`, et rougissait sur un commentaire | Réécrit : commentaires retirés ; noms en minuscules et en capitales, `HOOKS_OF`, et les imports de `classes/` hors `hooksOf` / `HERO_CLASSES` / `HeroClassId` sont refusés. `=== THIEF` avec l'import tombe sur 2 tests — les siens, pas le compilateur |
| 5 | Le test `isCornered` promis, absent, non déclaré | Écrit : huit gardes autour, le héros de base est acculé, le Voleur non |
| 6 | Le coût de l'échange sur une case chère ni décidé ni testé ; l'échange avec une garde qui a déjà marché non plus | **Décidé, pas inventé** : la règle de la case chère s'applique — un marais coûte deux activations, ami dessus ou non ; la garde qui a marché s'échange quand même, elle est déplacée. Les deux dans la story, les deux testés |
| 7 | « `classes/` ne dépend de rien » sans test | Deux tests dans `dependencies.test.ts` : `classes/` n'importe rien ; et aucun dossier n'en importe un autre en profondeur |
| 8 | Deux erreurs de la notation hors du tableau | Ajoutées : 49 lignes |
| 9 | Le commentaire de `moveUnit` au-dessus de `swapUnits` | Remis à sa place |
| 10 | `FOLDERS` écrit à la main | Tous les dossiers sauf `classes/`, lus sur le disque — et un test qui dit lesquels |
| 11 | L'epic disait « les quatre traits » | Deux à la 2.5, les autres avec leurs cartes |
| 12 | `hooksOf(unit: Unit)` dans la story ; `documented-errors.test.ts` listé à tort ; « 2 tests » pour `'thief'` | Story corrigée ; le fichier est maintenant vraiment modifié *(49 lignes)* ; le tableau ci-dessous donne la mesure d'aujourd'hui |

**Les modifications rejouées sur les nouveaux tests** : ami n'importe où → 1 ; tous les amis du plateau → 2 ; les ennemis voisins aussi → 2 ; `=== THIEF` / `=== WARRIOR` avec les constantes importées → 2 *(les deux tests des sources)* ; `HOOKS_OF[…]` lu directement → 9 ; l'échange toujours à une activation → 1.

## Les mutations du critère de fin, rejouées

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets les fichiers à l'identique *(vérifié par `diff`)*.

| Mutation | Tests qui tombent |
|---|---|
| La charge du Guerrier comptée comme case de fuite | **1** — *« is a mate for hero:warrior »* |
| Les cases d'amis ajoutées **après** le retrait des cases contrôlées | 4, dans 2 fichiers |
| Le crochet du Voleur ignoré dans `escapesOf` | 4, dans 3 fichiers |
| Tout le monde échange, dans `move` | 3 |
| Tout le monde charge · personne ne charge | 4 · 1 |
| La garde échangée dépense son pas | 1 |
| Toujours un échange, jamais un pas simple | 24, dans 3 fichiers |
| Le Voleur sans crochet · le Guerrier sans crochet | 7 · 3 |
| `'thief'` écrit dans `move` à la place du crochet | 1 — le test qui lit les sources *(et 2 avec les constantes `THIEF` / `WARRIOR` importées)* |

Onze mutations, onze tuées.

## Mes écarts par rapport à la story

1. **`hooksOf` prend `{ heroClass? }`, pas `Unit`** : ainsi `classes/` n'importe rien — pas même le type `Unit` —, et c'est le plateau qui dépend des classes, jamais l'inverse. La story écrivait `hooksOf(unit: Unit)`.
2. **`Board.swapUnits`** — la story ne disait pas comment l'échange se fait sur le plateau. Une méthode, testée, qui refuse une case vide.
3. **Le test des sources est à la racine de `src/`**, `no-class-names.test.ts`, à côté de `dependencies.test.ts` : il parle du paquet entier, pas d'un dossier. Depuis la relecture il retire les commentaires et cherche le nom sous toutes ses formes.
4. **`setup` vérifie la classe** contre la liste, en plus du type : même raison que pour le héros manquant et l'orientation — un appel en JavaScript peut mentir.
5. **Trois phrases anciennes de `Docs/architecture.md` corrigées** au passage, dont une qui n'est pas de cette story : l'ordre de calcul de l'ADR-15 disait encore « recherche de mat, déplacements simulés » — l'ancien modèle, contredit par l'ADR-11 depuis le 2026-09-12.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board escapes h5 "h5:hero@upper/hero:thief g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1"` — la rangée 6 se lit `.  .  .  .  .  u  .  U` : h6 est un oui avec sa garde dessus. Sans `:thief`, `u` : un non. C'est la sortie que `Docs/commandes.md` décrit, et `board-views.test.ts` la tient.
- `npm run show-board play lower consecrate:white,move:e1:e2 "e1:king@lower/move-1/hero:thief e2:guard@lower/move-1 e8:queen@upper/move-1/hero"` — *« lower swaps king on e1 with guard on e2 »*, et la position d'après a la garde en e1 et le roi en e2.
- `npm run show-board setup "hero:d1:thief" "hero:e8:warrior"` — la position porte `/hero:thief` et `/hero:warrior` ; `hero:d1:elf` sort en code 1 avec le message du tableau.
- Les 47 lignes du tableau des erreurs rejouées.
- Après relecture : `move h5 → h7` d'un Voleur dont la garde est en h7 répond `out of reach`, plus « controlled ».
- `grep` des mots interdits et du « fuite » nu sur la story, `Docs/commandes.md`, `Docs/architecture.md`, les deux règles : rien — `Docs/architecture.md` garde « une **recherche** » au sens d'un document d'étude *(ligne 6)* et « pas une recherche » dans l'ADR-11, qui sont le français ordinaire, pas le jargon.

## Ce sur quoi je demande au relecteur d'insister

- **L'ordre dans `escapesOf`** : `open.union(friends).minus(held)`. La mutation qui l'inverse tombe sur quatre tests, dont le §5.2 ; le relecteur devrait relire que g5 — ami **et** contrôlée — est bien ce que ces tests regardent.
- **Le test des sources** ne regarde pas `scripts/` : la commande a le droit de nommer une classe, elle en lit une sur sa ligne.
- **`hooksOf` dans `check.ts`** : le plateau importe `classes/` — une dépendance nouvelle entre dossiers du moteur, dans le sens que la story voulait *(le plateau lit les classes, les classes ne lisent rien)*. À confirmer que ça ne gêne pas le plan du moteur.

## Ce qui n'a pas été fait

- **Le mur de force du Mage, la poussée du Chasseur et l'immunité du Guerrier** — Epic 3, avec leurs cartes ; chacun sera un crochet de plus.
- **Le trait du Chasseur** — à revoir ; l'utilisateur a évoqué un camouflage, à discuter à l'Epic 3.
- **Prêtre et Druide** — leurs traits touchent la mort d'une unité et l'invocation.
- **Prononcer le mat** — 2.6. Ici `escapesOf` répond, et l'affichage `escapes` dit toujours « CHECK », pas « MATE ».
- **Rien n'est commité.** Aucune demande.
