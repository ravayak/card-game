# Compte rendu de développement — STORY 2.8 : la configuration injectée

*Rédigé le 2026-09-22, complété le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-22 : les 5 défauts traités, relecture close

## En une phrase

Trois réglages de plus — `drawPerTurn`, `maxRange`, `homeZoneDepth` — et il ne reste dans le moteur aucun chiffre qui règle le jeu ; les chiffres du PRD vivent dans `packages/rules/default.json`, que la commande lit ; et `withRules(match, rules)` change les réglages en cours de partie, pour le panneau de l'Epic 4.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/match/rules.ts` | `drawPerTurn` *(zéro ou plus)*, `maxRange` *(un ou plus)*, `homeZoneDepth` *(de 1 à `HOME_ZONE_MAX_DEPTH`, 4)* ; l'en-tête dit que c'est **toute** la configuration, et où vivent les valeurs ; `crystalCap` documenté comme le plafond du gain naturel, pas de ce qu'on possède ; **`heroSpeed` dit ce qu'il fait** — le héros marche toujours d'une case, ses points disent ce qu'une case chère lui coûte *(relecture)* |
| `packages/engine/src/match/rules.test.ts` | **+2 tests** : la portée, la profondeur ; `drawPerTurn` ajouté à la boucle des comptes |
| `packages/engine/src/match/turn.ts` | La pioche lit `rules.drawPerTurn` : `slice` du dessus, un `drew` par carte, un seul `deckEmpty` si le deck est plus court |
| `packages/engine/src/match/turn.test.ts` | **+3 tests** : deux cartes dans l'ordre ; trois sur un deck de deux ; zéro — rien, pas même `deckEmpty` sur un deck vide |
| `packages/engine/src/match/setup.ts` | `assertRules(rules)` **en premier** ; `homeZone(side, rules.homeZoneDepth)` ; `withinRange(card, maxRange, side)` sur chaque carte achetée — *« lower buys longbow, whose range 6 exceeds the 5 the rules allow »* |
| `packages/engine/src/match/setup.test.ts` | **+4 tests** *(dont un de la relecture : **l'armure imprimée est posée**, et rien là où la carte n'en imprime pas)* : la portée plafonnée *(6 refusé, 5 sur 5 accepté, une carte sans portée passe, le plafond lu dans les règles)* ; les règles vérifiées avant tout ; un camp de trois rangées *(d3 dedans, d4 dehors ; d6 dedans, d5 dehors ; le héros en e3)* ; deux cartes de plus dans la liste d'essai, `longbow` 6 et `crossbow` 5 |
| `packages/engine/src/board/board.ts` · `index.ts` | `homeZone(side, depth)` — la constante `HOME_ZONE_DEPTH` disparaît ; `HOME_ZONE_MAX_DEPTH = RANK_COUNT / 2`, exporté |
| `packages/engine/src/board/board.test.ts` | Les appels passent `2` en clair ; **+1 test** : profondeur 1, 3, et 4 — la moitié du plateau chacun, toujours sans case commune |
| `packages/engine/src/match/with-rules.ts` | **Nouveau.** `withRules(match, rules)` : refuse une partie finie ; `assertRules` ; refuse de retirer une couleur qu'un cristal porte, disponible ou dépensé ; réécrit la vitesse des deux héros ; rend `{ ...match, board, rules }` |
| `packages/engine/src/match/with-rules.test.ts` | **Nouveau, 13 tests** *(dont un de la relecture : réglée **pendant** la phase `consecrating`)* : les nouvelles règles et rien d'autre ; la vitesse *(un marais à 2 activations puis à 1 ; `move-2` sur les deux héros)* ; le héros inchangé pour le reste *(classe, armure)* ; les activations au prochain tour ; la pioche à la prochaine pioche ; un camp au-dessus du nouveau plafond garde ses cristaux et n'en gagne plus ; une couleur ajoutée se consacre ; une couleur retirée que personne ne porte devient `unknownColor` ; une couleur portée ne se retire pas, disponible ou dépensée ; les règles injouables ; la partie finie ; la partie d'avant intacte |
| `packages/engine/src/match/index.ts` | `withRules` exposé |
| `packages/rules/package.json` · `default.json` | **Nouveau.** `@card/rules`, privé, un seul export : le fichier, les dix chiffres du PRD. Une `devDependencies` sur `@card/engine` *(relecture)* : le **test** appelle `assertRules`, le paquet lui-même n'exporte que de la donnée |
| `packages/rules/default.test.ts` | **Nouveau, 2 tests** : le fichier est exactement les chiffres du PRD, **écrits en clair** avec le paragraphe du PRD en regard ; `assertRules` l'accepte |
| `package-lock.json` | Le nouvel espace de travail ; la version racine recalée sur `0.9.0` par `npm install` |
| `vitest.config.ts` · `tsconfig.json` | `packages/*/**/*.test.ts` et `packages/*/**/*.ts` : le test du fichier n'est pas sous `src/`. **La couverture mesure `packages/**/*.ts`** *(relecture)* — la liste des fichiers mesurés a la même forme que celle des tests, et le commentaire dit pourquoi |
| `scripts/board-views.ts` | `import defaultRules from '@card/rules/default.json'` ; `DEMO_RULES` n'existe plus ; `homeZone(asked, defaultRules.homeZoneDepth)` |
| `Docs/commandes.md` | Les réglages sont ceux du fichier, et le fichier est nommé — dans `homeZone`, `play`, `setup` |
| `Docs/PRD.md` | §3 : la profondeur du camp est un réglage, pas le 8×8 · §8.1 : **l'accélération des cristaux** viendra des cartes et pourra dépasser le plafond — décidé le 22, à concevoir à l'Epic 3 |
| `Docs/architecture.md` | Le journal : ADR-04 tenu, ce qui reste fixe et pourquoi |
| `.claude/rules/project-structure-module-organization.md` | `packages/rules/` dans l'arbre ; « où va quoi » : un chiffre qui règle le jeu |
| `.claude/rules/language.md` | `drawPerTurn`, `maxRange`, `homeZoneDepth`, `HOME_ZONE_MAX_DEPTH`, `Rules` en entier, `packages/rules/default.json`, `withRules` ; `heroSpeed` et `crystalCap` précisés |
| `planning-artifacts/EPIC-02-regles-de-partie.md` | Le bloc de clôture : les mesures, le critère de fin tenu et non tenu, ce qui a été tranché en chemin — **statut 🔨 EN COURS**, DONE quand la 2.8 l'est |
| `implementation-artifacts/STORY-2.8-la-configuration-injectee.md` | La story ; l'exemple de la vitesse corrigé *(voir les écarts)* ; 🔨 EN COURS |

**Dans l'arbre de travail sans être de cette story :** rien — la 2.7 est commitée.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **802 tests, 0 échec**, 26 fichiers — 775 à la clôture de la 2.7, soit **+27** |
| `npm run coverage` | **100 %** — 1116/1116 instructions, 680/680 branches, 194/194 fonctions, 1004/1004 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 27, par différence avec la même commande lancée sur le commit précédent : `with-rules.test.ts` +13 · `setup.test.ts` +4 · `turn.test.ts` +3 · `rules.test.ts` +2 · `default.test.ts` +2 · `board.test.ts` +1 · `no-class-names.test.ts` +2 *(un seul fichier de production de plus dans `match/` — `with-rules.ts` ; ce garde-fou ne lit pas les tests — et il porte deux `it.each`, d'où deux tests ; corrigé à la relecture, où la phrase d'origine expliquait le bon chiffre par un mauvais raisonnement)*.

*Avant relecture : 800 tests, et une couverture annoncée à 680/680 branches que je n'ai pas su reproduire en la reprenant (679/680, `setup.ts:204`). Le trou est réel et maintenant bouché — voir le défaut 1.*

## Les mutations du critère de fin, rejouées

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets le fichier à l'identique *(script, restauration vérifiée par `git status`)*.

| Mutation | Tests qui tombent |
|---|---|
| **l'armure imprimée jetée à l'installation** *(le trou de la relecture)* | 2, dans 2 fichiers |
| **`withRules` déplace la phase du tour** | 1 |
| `1` écrit à la place de `rules.drawPerTurn` | 4, dans 2 fichiers |
| `maxRange` ignoré à l'installation | 1 |
| `2` écrit à la place de `rules.homeZoneDepth` dans `setup` | 1 |
| `homeZone` ignore sa profondeur | 2, dans 2 fichiers |
| `withRules` garde l'ancienne vitesse des héros | 2 |
| `withRules` ne réécrit que le héros du bas | 1 |
| `withRules` laisse retirer une couleur portée | 1 |
| `withRules` accepte une partie finie | 1 |
| `deckEmpty` dit dès que le deck est vide, même sans rien demander | 1 |
| `setup` vérifie les règles en dernier | 1 |
| le plafond de portée décalé d'un *(`>=`)* | 5, dans 3 fichiers — l'archer à 4 du fichier tombe |

Treize mutations, treize tuées — les onze du critère de fin, plus les deux ajoutées à la relecture.

## Les 5 défauts de la relecture, et ce que j'en ai fait

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 | La couverture ne mesurait que `packages/*/src/` : un fichier de production posé à la racine d'un paquet de données échappait au seuil | `include: ['packages/**/*.ts', 'scripts/**/*.ts']`, et un commentaire qui dit que les deux listes doivent avoir la même forme. **Et ça a trouvé un vrai trou** : `setup.ts:204`, l'armure qu'une carte imprime, n'était posée que par la commande lancée en sous-processus — donc jamais mesurée. Un test la pose maintenant dans le même processus ; la modification volontaire « l'armure jetée » tombe sur 2 tests |
| 2 | La story promettait un test de `withRules` **pendant** la consécration ; il était écrit à côté | Écrit : phase `consecrating`, la couleur retirée donne `unknownColor`, celle qui reste se consacre, une couleur ajoutée se choisit tout de suite. La modification volontaire « `withRules` déplace la phase » tombe |
| 3 | Le commentaire de `heroSpeed` disait encore *« how far a hero walks »* — la phrase d'avant la 2.3 | Réécrit, avec l'exemple du marais : le héros marche d'une case, ses points disent ce qu'une case chère lui coûte |
| 4 | `packages/rules` annoncé « sans dépendance », alors que son test importe `@card/engine` | `devDependencies: { "@card/engine": "*" }`, et la règle d'organisation dit que le test d'un paquet de données a le droit d'appeler le moteur |
| 5 | Le `+2` de `no-class-names.test.ts` expliqué par un mauvais raisonnement | Corrigé : un seul fichier de production de plus, et deux `it.each` |

## Mes écarts par rapport à la story

1. **L'exemple de la vitesse était faux, et je l'ai corrigé dans la story.** Elle disait *« les deux héros marchent désormais de deux cases »*. Non : le héros marche **toujours d'une case** — c'est la 2.3 —, et `heroSpeed` dit ce qu'une case chère lui coûte. `withRules` fait exactement ce que l'ADR-04 demande, mais l'effet visible est *« le marais coûte une activation au lieu de deux »*, pas *« deux cases »*. Le test le montre sur un marais ; la story le dit maintenant, avec la correction datée.
2. **L'Epic 2 n'est pas encore ✅ DONE.** La story disait de la fermer ; je l'ai fermée **en tout sauf le statut** — le bloc de clôture est écrit, avec les mesures et le critère de fin. Une story ne passe DONE qu'après relecture, et l'epic ne peut pas passer avant sa dernière story. Je bascule les deux ensemble.
3. **La liste de cartes d'essai de `setup.test.ts` a deux cartes de plus** — `longbow` 6 et `crossbow` 5 —, pour tester le plafond avec les règles d'essai *(`maxRange: 5`)* plutôt qu'en changeant les règles à chaque fois.
4. **`vitest.config.ts` et `tsconfig.json` ont changé** — pas prévu dans la story : le test du fichier de réglages vit à côté du fichier, hors `src/`, et les deux motifs `packages/*/src/**` ne le voyaient pas.
5. **`package-lock.json` bouge** : `npm install` a enregistré l'espace de travail `@card/rules`, sa `devDependencies`, et recalé la version racine de `0.1.0` sur `0.9.0` — elle n'avait jamais suivi les bumps.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board homeZone lower` et `npm run show-board setup …` tournent avec le fichier : les sorties documentées dans `Docs/commandes.md` sont inchangées, `board-views.test.ts` les compare toujours à l'octet près en sous-processus — c'est la preuve que `tsx` lit bien `@card/rules/default.json` à travers le lien de l'espace de travail.
- `grep -rn -E "\b[0-9]+\b" packages/engine/src --include=*.ts --exclude=*.test.ts`, relu ligne à ligne : il reste la géométrie *(`FILE_COUNT`, `RANK_COUNT`, `HOME_ZONE_MAX_DEPTH`, `BARE_MOVE_COST`, les pas des directions, la borne des 64 bits)*, les indices et les `± 1` du comptage, les exemples dans les messages d'erreur. Aucun chiffre du PRD.
- `grep` des mots interdits sur la story, le compte rendu, `Docs/commandes.md`, le PRD, l'epic : rien.

## Ce sur quoi je demande au relecteur d'insister

- **L'inventaire.** C'est le cœur de la story et il s'est fait en lisant. Le relecteur devrait refaire le `grep` ci-dessus et contester chaque nombre que je range dans « géométrie » ou « forme d'une règle » — en particulier `activation.ts` *(une activation par attaque, un coup d'armure)* et `turn.ts` *(un cristal par tour, tranché par l'utilisateur le 22)*.
- ~~**`withRules` et la consécration en cours**~~ — le relecteur l'a éprouvé, le comportement est bon, et le test manquant est écrit *(défaut 2)*.
- **`heroOf` dans `withRules`** : la garde de `turn.ts`, qui lève si un héros manque. Une partie où un héros manque est une partie finie, refusée une ligne plus haut. Si le relecteur trouve une partie non finie sans héros, c'est un défaut d'ailleurs.
- **Le fichier et l'écran.** `@card/rules/default.json` s'importe par le nom de l'espace de travail ; l'application Next.js de l'Epic 4 devra le lire pareil, avec `transpilePackages` ou un import direct. Je n'ai rien vérifié de ce côté — il n'y a pas d'application.

## Ce qui n'a pas été fait

- **Le panneau de réglages** — Epic 4.
- **L'accélération des cristaux** — un effet de carte, Epic 3 ; le PRD §8.1 le note.
- **La vérification de `maxRange` à la lecture d'une carte JSON** — Epic 3, quand les cartes seront lues.
- **Rien n'est commité.** Aucune demande.
