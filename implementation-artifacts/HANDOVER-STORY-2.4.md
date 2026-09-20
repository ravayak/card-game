# Compte rendu de développement — STORY 2.4 : le déploiement, l'enchère d'initiative et la main de départ

*Rédigé le 2026-09-20, complété le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-20 : les 13 défauts traités, relecture close

## En une phrase

`setup(rules, cards, choices, ground?)` prend ce que chaque camp a décidé avant le tour 1 — ce qu'il achète avec ses cristaux gris, ce qu'il pose dans son camp avec son héros, son deck, ce qu'il remet au mulligan —, refuse en entier ce qui casse une règle, donne l'initiative au camp qui a gardé le plus de cristaux, et fabrique la partie par `newMatch`.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/match/setup.ts` | **Nouveau.** `setup`, les types `Deployment` et `PlacedCard`. Vérifie le héros, budget, zone, achat, orientation, plafond, mulligan, le terrain du `ground` ; refuse une carte de couleur ; construit le plateau ; compose la main ; tranche l'initiative ; appelle `newMatch` |
| `packages/engine/src/match/setup.test.ts` | **Nouveau.** **26 tests** *(22 avant relecture)*, valeurs en clair, règles d'essai *(stock 7, main 2, héros à 2 points)* et cartes factices |
| `packages/engine/src/cards/card.ts` · `card.test.ts` · `index.ts` | **Nouveau dossier.** `Card { id, cost, unit }` avec **`cost` par couleur** *(ADR-17 : `{ generic: 3 }`)*, `Cost`, `GENERIC`, `UnitTemplate` *(sans orientation)*, `cardCalled`, `totalCost` ; **3 tests à côté**. Le moteur reçoit la liste, il n'en possède aucune |
| `packages/engine/src/index.ts` | Expose le dossier `cards` |
| `packages/engine/src/board/board.ts` · `board.test.ts` | `homeZone(side)` — seize cases, les deux rangées du bout de chaque camp ; **+1 test** |
| `packages/engine/src/match/rules.ts` · `rules.test.ts` | `genericCrystals` *(gris = `generic`, ADR-17)*, `handSize`, `heroSpeed`, `unitCap?` ; `assertRules` les vérifie *(le plafond : un ou plus, ou rien)* ; **+1 test** |
| `packages/engine/src/match/match.ts` | `Match.opening` ; `OPENING_SIDE` devient la valeur à égalité et par défaut ; `CardId` déménage dans `cards` |
| `packages/engine/src/match/turn.ts` | `newMatch(board, rules, start, opening = OPENING_SIDE)` |
| `packages/engine/src/match/play.ts` | Le tour compte quand `match.opening` reprend la main |
| `packages/engine/src/match/event.ts` · `text.ts` | `initiative { side, kept }` — *« upper opens — kept 12 generic crystals against 7 »* |
| `packages/engine/src/match/play.test.ts` · `text.test.ts` · `turn.test.ts` · `activation.test.ts` | Les `Rules` d'essai portent les trois réglages ; `seen()` regarde `opening` ; seize événements en clair ; la phrase d'`initiative` — même nombre de tests |
| `scripts/board-views.ts` · `board-views.test.ts` | Deux affichages : `homeZone <camp>` *(sans ligne `position:` vide)* et `setup "<bas>" "<haut>"` *(`hero:d1`, `carte:case[:orientation]`, `+carte`, `-carte`)* ; cinq cartes factices, `DEMO_CARDS` ; les decks de la commande passent à six cartes · **+5 tests** |
| `scripts/documented-errors.test.ts` | 34 → **47** lignes ; **+18 tests** *(13 lignes, 5 fragments nouveaux du script)* |
| `Docs/commandes.md` | Deux sections, `homeZone` et `setup` ; seize affichages ; treize lignes d'erreur ; les exemples de `play` suivent les decks de six |
| `Docs/PRD.md` | Les décisions du 2026-09-20 : §6.3 *(une seule échelle, en cristaux, avec les repères standard 1-2 · moyenne 3-4 · forte 5-6 · légende 8-10, sortis de la discussion et acceptés avec le 18)*, §7.1, §7.2 *(18, caché, l'enchère)*, §7.3 *(4, 30, le mulligan)*, §11, §12 · et, après relecture, quatre restes de l'ancien monde corrigés *(§6 « 100 en achètent », §7.2 « payée en points », §11 le tour 4, §12)* et « sur table » / « test papier » remplacés partout |
| `Docs/cartes-communes.md` | Le stock à 18, plus de « prix ÷ 7 », et l'avertissement : **les prix en points sont à réécrire en cristaux** — je ne les ai pas convertis, c'est du contenu |
| `.claude/rules/language.md` · `build-test-dev-commands.md` · `parler-clair.md` · `project-structure-module-organization.md` | Treize entrées au glossaire ; seize affichages ; « l'appelant » et « sur table » interdits ; le plan du moteur dit que `cards/` existe depuis cette story |
| `planning-artifacts/EPIC-02-regles-de-partie.md` | Le titre de la 2.4 : plus « à points » |
| `implementation-artifacts/STORY-2.4-le-deploiement.md` | La story, réécrite après la discussion, mise au niveau de la relecture, ✅ DONE avec elle |

**Dans l'arbre de travail sans être de cette story :** rien — la 2.3 est commitée.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **663 tests, 0 échec**, 21 fichiers — 609 à la clôture de la 2.3, soit **+54** |
| `npm run coverage` | **100 %** — 1015/1015 instructions, 586/586 branches, 183/183 fonctions, 909/909 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 54 : `setup.test.ts` +26 · `documented-errors.test.ts` +18 · `board-views.test.ts` +5 · `card.test.ts` +3 · `board.test.ts` +1 · `rules.test.ts` +1.

*Avant relecture : 656 tests, 20 fichiers, 1001/577/179/898.*

## Les 13 défauts de la relecture, et ce que j'en ai fait

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 | `Card.cost: number` contre l'ADR-17 *(« par couleur »)* | **Suivi l'ADR** : `cost: Cost`, `{ generic: 3 }` ; `totalCost` fait la somme ; et, puisque le PRD §7.1 dit que les couleurs ne s'achètent jamais à l'installation, **une carte de couleur dans les achats est refusée** — testé |
| 2 | « Sans terrain qui barre » promis, ni code ni test ; `setup` ne pouvait recevoir aucun plateau | `setup(rules, cards, choices, ground?)` : le plateau avant que quiconque s'y tienne. Un marais se tient, un sol muré et la forteresse adverse sont refusés, une unité dessus est refusée — 2 tests |
| 3 | Un camp sans héros : `TypeError` | `upper has no hero: give it one, as in hero: { id, square }` — testé depuis du JavaScript sans héros |
| 4 | `card.ts` sans test à côté | `card.test.ts`, 3 tests : `cardCalled`, `totalCost`, `GENERIC` |
| 5 | Les repères de prix du §6.3 sans trace | Écrits dans la story : ils sortent de la discussion du 2026-09-20 *(le tableau standard / moyenne / forte / légende)*, acceptés par l'utilisateur avec le 18 |
| 6 | `homeZone` imprimait `position: ` vide, et la doc ne le montrait pas | `drawn()` n'écrit la position que s'il y en a une ; la doc est à l'identique ; testé |
| 7 | `Placement` deux notions · « gris » `grey` et `generic` · `CardId` périmé | `PlacedCard` · `genericCrystals` partout, y compris dans les phrases affichées · la ligne du glossaire réécrite |
| 8 | Quatre restes après le passage à 18 et à l'enchère | §6, §7.2, §11 *(« le suivant, puisque c'est lui qui ouvre chaque tour »)* et le titre de la 2.4 dans l'epic corrigés |
| 9 | Le `grep` annoncé sur le PRD était faux | La phrase est corrigée ci-dessous ; et les sept « sur table » / « test papier » du PRD et de `Docs/cartes-communes.md` sont remplacés — je venais d'interdire ces mots |
| 10 | Un commentaire de test disait le contraire du test | Corrigé |
| 11 | Le plan du moteur disait `cards/` — Epic 3 | Corrigé |
| 12 | `HOME_ZONE_DEPTH = 2` : réglage ou géométrie ? | Géométrie, écrit dans le commentaire : une zone plus profonde serait un autre plateau, pas une autre règle |
| 13 | « dix passent » pour sept unités et le héros | « huit passent — sept unités et le héros » |

**Quatre modifications rejouées sur les nouveaux tests** : le contrôle du héros retiré → 1 rouge ; un `ground` avec des unités accepté → 1 ; le `ground` ignoré → 1 ; seule la part grise d'un coût comptée → 0 **avant** le défaut 1 traité — depuis, une carte de couleur est refusée, donc cette modification ne change rien au programme, et c'est juste.

## Les mutations du critère de fin, rejouées

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets les fichiers à l'identique *(vérifié par `diff`)*.

| Mutation | Tests qui tombent |
|---|---|
| Le budget compté sur ce qui est posé au lieu de ce qui est acheté | 9, dans 3 fichiers |
| La zone du camp du bas pour les deux camps | 22 |
| Le bas ouvre toujours | 4 |
| Les cartes remises **dessus** le deck · dans l'autre ordre | 4 · 2 |
| `18` écrit dans le moteur — pour le budget · pour l'enchère | 1 · 3 |
| `4` écrit dans le moteur | 8 |
| `1` écrit dans le moteur *(la vitesse du héros)* | 3 |
| Le héros hors du plafond | 1 |
| Les grises gardées après les cartes piochées | 3 |
| Un rayon sans orientation accepté | 3 |
| La zone du haut une rangée trop bas | 22 |
| `>=` à égalité au lieu du troisième cas | **0 — et c'est juste** : l'égalité va au bas dans les deux écritures, le programme ne change pas, aucun test ne peut le voir |

## Mes écarts par rapport à la story

1. **`homeZone` vit dans `board.ts`, pas dans `geometry.ts`** : les camps y sont définis, et `geometry.ts` ne les connaît pas — l'y importer ferait un cycle. La story est corrigée.
2. **Un événement de plus, `initiative`**, que la story ne prévoyait pas : sans lui, qui ouvre et pourquoi n'était dit nulle part — le moteur doit raconter ce qui change *(ADR-02)*. Écrit dans la story.
3. **Les unités posées portent un identifiant numéroté**, `pikeman-1`, `pikeman-2`, sur tout le plateau : le plateau refuse deux identifiants égaux, et la story ne disait pas comment nommer deux piquiers. Le héros garde l'identifiant donné ; la commande l'appelle `hero-lower` / `hero-upper`.
4. **Le deck n'est pas vérifié contre la liste des cartes** : ses cartes sont de classe, la liste ne porte que les communes. La ligne de la story qui disait « remettre une carte inconnue : refusé » est corrigée — on vérifie seulement que la carte remise est dans la main de départ.
5. **Une orientation qui n'est pas une direction est refusée par le moteur** *(`bow on b1: not a direction: up`)*, pas seulement par la commande : le type le promet, un appel en JavaScript peut mentir.
6. **Les decks de la commande passent de trois à six cartes**, pour que le mulligan ait de quoi repiocher : les exemples de `play` dans `Docs/commandes.md` disent maintenant `deck 6` et `deck 5`.
7. **L'affichage `setup` nomme les cartes en main et dans le deck** — `lower holds pavise, card-1, …` — alors que `renderMatch` ne fait que les compter : sans ça, on ne peut pas voir le mulligan. C'est un outil de développement.
8. **Deux cas de code mort retirés du script** plutôt que testés : un repli `?? 0` pour une carte inconnue que `setup` a déjà refusée, et un `'empty'` pour un deck que six cartes ne vident jamais.
9. **Le terrain de départ** : la story le promettait, la première version ne pouvait pas le recevoir — `ground` est arrivé à la relecture *(défaut 2)*. La commande `setup`, elle, ne prend toujours pas de terrain : deux arguments, les deux camps.
10. **Une carte de couleur dans les achats est refusée** — la story ne le disait pas ; c'est le PRD §7.1, et c'est ce que l'ADR-17 sur la forme du coût a fait remonter.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board setup "hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -card-2" "hero:e8 pikeman:d7 ogre:f7"` — la sortie documentée à l'octet près : le bas dépense 11 et garde 7, le haut dépense 7 et garde 11, **`upper opens`**, la partie est en `consecrating` pour le haut, la main du bas porte `pavise` puis `card-1, card-3, card-4, card-5`, son deck finit par `card-2`. Code 0.
- Onze lignes fausses tapées à la main *(sans héros, deux héros, `foo`, `archer:b1:x`, `archer:b1`, `+ghost`, `-card-9`, `hero:d3`, 20 cristaux…)* : chacune sort en code 1 avec le message du tableau.
- `npm run show-board homeZone upper` : les rangées 7 et 8 marquées, rien d'autre, la légende `the upper camp deploys here`.
- Les 47 lignes du tableau des erreurs rejouées par `documented-errors.test.ts`.
- `grep` des mots interdits — dont les deux nouveaux, « l'appelant » et « sur table » / « test papier » — et du « fuite » nu sur la story, `Docs/commandes.md`, `Docs/PRD.md`, `Docs/cartes-communes.md`, le glossaire, l'epic : **rien, après relecture** — le premier compte rendu affirmait « rien » alors que le PRD portait sept « sur table » / « test papier », des phrases anciennes ; elles sont remplacées.

## Ce sur quoi je demande au relecteur d'insister

- **Le mulligan quand le deck est plus court que ce qu'on remet** : `deck: ['l1', 'l2'], putBack: ['l1']` rend `l1` en main. C'est ce que donne la règle *(sous le deck, puis on repioche)* ; est-ce ce qu'on veut ? Je l'ai testé tel quel, pas décidé autrement.
- **La numérotation des identifiants** compte les unités déjà posées dont l'identifiant est `pikeman` ou commence par `pikeman-` : une carte dont l'identifiant serait `pikeman-x` fausserait le compte. Aucune carte ne s'appelle ainsi ; à surveiller quand les vraies arriveront.
- **`Deployment.hero.id` n'est pas vérifié contre les identifiants des cartes** : un héros nommé `pikeman` et un piquier posé donneraient `pikeman` et `pikeman-2`, sans collision — c'est le plateau qui refuse deux identifiants égaux, pas `setup`.
- **`unitCap` est vérifié avant les placements** : un déploiement qui dépasse le plafond *et* pose hors zone dit le plafond. Aucune paire d'erreurs n'a de test d'ordre ; les messages sont des exceptions, pas des refus, et l'écran aura vérifié avant — mais si le relecteur y tient, c'est là.

## Ce qui n'a pas été fait

- **Les prix réels des cartes communes en cristaux** — `Docs/cartes-communes.md` le dit en tête : à réécrire, c'est du contenu.
- **Jouer une carte gardée** : `playCard`, Epic 3.
- **Pivoter un tireur**, **le plafond d'unités** *(un chiffre à écrire dans `Rules`)*, **les traits de classe** *(2.5)*.
- **Rien n'est commité.** Aucune demande.
