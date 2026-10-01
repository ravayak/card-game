# Compte rendu de développement — STORY 2.2 : le tour

*Rédigé le 2026-09-19, réécrit le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-19 : les 12 défauts traités, relecture close

## En une phrase

Le début d'un tour existe : le camp qui prend la main récupère ses cristaux dépensés, en gagne un sans couleur s'il est sous le plafond, **choisit sa couleur à l'aveugle**, puis pioche, apprend s'il est en échec, et retrouve ses activations — le tout raconté par des événements dans un ordre tenu par les tests, et rien de chiffré n'est écrit dans le moteur.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/match/turn.ts` | **Nouveau.** `newMatch(board, rules, start)` · `beginTurn` *(les cristaux reviennent, un cristal est gagné, on attend la couleur)* · `finishTurnStart` *(la pioche, l'avertissement d'échec, les activations)* · `withSide` · le type `Played` |
| `packages/engine/src/match/turn.test.ts` | **Nouveau, après relecture.** 22 tests : la partie neuve, le cristal gagné, les cristaux dépensés qui reviennent *(état construit à la main)*, la pioche, l'avertissement d'échec, les activations — chaque suite d'événements écrite en clair, dans l'ordre |
| `packages/engine/src/match/rules.ts` | **Nouveau.** `Rules { colors, crystalCap, activationsPerTurn }`, `Color`, et `assertRules` qui refuse une liste de couleurs vide ou en double, et un plafond ou un nombre d'activations qui n'est pas un entier positif ou nul |
| `packages/engine/src/match/rules.test.ts` | **Nouveau, après relecture.** 4 tests, `assertRules` appelé directement, chaque message en clair |
| `packages/engine/src/match/match.ts` | `Match` gagne `phase`, `sides`, `rules` · `SideState` *(cristaux disponibles et dépensés, main, deck, activations)* · `SideStart` · `CONSECRATING`, `FREE`, `PHASES` · `CardId`. **Plus de `pending`** : la phase seule dit qu'une couleur est due |
| `packages/engine/src/match/play.ts` | `consecrate` — refusé si la phase n'est pas `consecrating` · `endTurn` refusé pendant `consecrating` et déclenchant `beginTurn` du camp d'en face · le camp vérifié avant tout |
| `packages/engine/src/match/action.ts` | `consecrate { by, color }` — trois actions |
| `packages/engine/src/match/event.ts` | Six événements de plus : `crystalsReturned`, `crystalGained`, `consecrated`, `drew`, `deckEmpty`, `inCheck` · trois refus de plus : `nothingToConsecrate`, `unknownColor`, `awaitingConsecration` |
| `packages/engine/src/match/text.ts` | `renderMatch` : l'en-tête, la position, une ligne par camp — `+ one to consecrate` se déduit de la phase et du camp au trait · les nouvelles phrases d'événement et de refus |
| `packages/engine/src/match/index.ts` | Réexporte `turn.ts` et `rules.ts` |
| `packages/engine/src/board/board.ts` | `Unit.hero?: boolean` · `withUnit` refuse un second héros du même camp · `heroOf(side)` |
| `packages/engine/src/board/notation.ts` | La marque `/hero` se lit et s'écrit, dans n'importe quel ordre avec `/ray:…` et `/move-…` · trois groupes au plus · `hero` deux fois est refusé |
| `packages/engine/src/match/play.test.ts` | **21 tests** *(24 avant la story)* : la porte — ce qui passe, ce qui est refusé, pourquoi. Le début du tour est parti dans `turn.test.ts`. Règles d'essai `{ colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3 }` |
| `packages/engine/src/match/text.test.ts` | **7 tests** *(5 avant)* — les onze événements, les sept refus, chaque phrase en clair |
| `packages/engine/src/board/board.test.ts` · `notation.test.ts` | **+3** et **+6 tests** : la marque du héros, le second héros refusé, `hero` deux fois, quatre groupes |
| `scripts/board-views.ts` · `board-views.test.ts` | L'affichage `play` : `consecrate:<couleur>` se lit, la partie reçoit des règles et des decks propres au script · **+1 test net** : l'exemple documenté rejoué ; **le test `hands the move over when the right camp ends the turn` a été retiré**, parce qu'une partie neuve doit une couleur et que la commande ne joue qu'une action — elle ne peut plus montrer un `endTurn` accepté |
| `scripts/documented-errors.test.ts` | Le tableau des erreurs passe de 26 à **31** lignes ; **+7 tests** — cinq lignes rejouées, plus deux fragments de message nouveaux dans le script dont le test vérifie qu'ils sont dans le tableau |
| `Docs/commandes.md` | La section `play` : le héros obligatoire, les trois actions, `consecrate:<couleur>`, le choix à l'aveugle, **ce que la commande ne peut pas montrer** *(un `endTurn` accepté)* · une sous-section pour `/hero` · cinq lignes d'erreur de plus |
| `Docs/PRD.md` | §7.3 : le deck vide ne punit pas · §8.3 : la couleur avant la pioche, à l'aveugle · « Constat d'échec » → « Échec annoncé ». **Les trois sont dans les modifications non commitées** |
| `.claude/rules/language.md` | Vingt entrées au glossaire ; `pending` y est noté comme retiré |
| `implementation-artifacts/STORY-2.2-le-tour.md` | La story, mise au niveau des écarts après relecture : six événements, `newMatch` rend `{ match, events }`, une partie neuve est en `consecrating`, plus de `pending`, l'ordre de la main, le refus de l'autre camp |

**Deux fichiers dans l'arbre de travail qui ne sont pas de cette story :** `STORY-2.1-…md` et `HANDOVER-STORY-2.1.md`, passés ✅ DONE le 2026-09-17 à la demande de l'utilisateur, non commités depuis.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **563 tests, 0 échec**, 18 fichiers — 521 dans `HEAD`, soit **+42** |
| `npm run coverage` | **100 %** — 761/761 instructions, 403/403 branches, 151/151 fonctions, 692/692 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 42 tests ajoutés depuis `HEAD` : `turn.test.ts` +22 · `rules.test.ts` +4 · `play.test.ts` −3 *(six blocs partis dans `turn.test.ts`, deux tests ajoutés)* · `text.test.ts` +2 · `board.test.ts` +3 · `notation.test.ts` +6 · `board-views.test.ts` +1 · `documented-errors.test.ts` +7.

*Avant relecture : 554 tests, 16 fichiers, 760/401/150/691.*

## Les 12 défauts de la relecture, et ce que j'en ai fait

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 | Le plafond comparé avant le retour des dépensés passait ; le seul test à dépensés partait d'un état interdit *(5 cristaux pour un plafond de 4)* | Test réécrit en trois cas permis, dans `turn.test.ts` : 0 + 3 dépensés → 3 et un gagné, `consecrating` · **1 + 3 dépensés → 4, rien gagné, `free`** · 1 + 1 dépensé. Chacun écrit **toute** la suite d'événements et l'état final |
| 2 | `crystalGained` avant `crystalsReturned` passait | Les trois cas ci-dessus écrivent `turnEnded, turnBegan, crystalsReturned, crystalGained` avec `toEqual`, plus jamais `toContainEqual` |
| 3 | `returned > 1` passait | Le cas à un seul cristal dépensé attend `{ type: 'crystalsReturned', count: 1 }` |
| 4 | « or at the cap » dans le titre, pas dans le corps | Le corps joue `consecrate` sur une partie au plafond et attend `nothingToConsecrate`, la même partie rendue |
| 5 | La carte piochée devant la main passait ; `SideStart.hand` jamais donné | Décidé : **la main est dans l'ordre d'arrivée, la carte piochée à la fin**. Test `puts the drawn card after the ones already in hand` : `h1 h2` → `h1 h2 l1`. Écrit dans la story et dans `match.ts` |
| 6 | L'ordre des deux refus de `endTurn` n'était pas tenu | Décidé : **le camp d'abord** — l'autre camp reçoit `notYourTurn`, la couleur due ne le regarde pas. Test `and the other camp is told it is not its turn`. Écrit dans la story |
| 7 | `deckEmpty` après `inCheck` passait | Test `is said after an empty deck, in that order` : `consecrated, deckEmpty, inCheck` avec `toEqual` |
| 8 | `turn.ts` et `rules.ts` sans test à côté | **`turn.test.ts`** *(22 tests)* et **`rules.test.ts`** *(4 tests)* créés ; `play.test.ts` ne garde que la porte et ses refus |
| 9 | Deux affirmations fausses du compte rendu | Corrigées ici : §7.3 du PRD **n'est pas** commité ; « Constat d'échec » **était** à `Docs/PRD.md:604` — remplacé par « Échec annoncé » |
| 10 | La story disait encore cinq événements, ni `Played`, ni `consecrating` d'emblée | Story corrigée aux trois endroits, avec la date |
| 11 | `Docs/commandes.md` : la phrase sur les erreurs en oubliait une ; la commande ne peut plus montrer un `endTurn` accepté sans le dire | Les deux écrits noir sur blanc dans la section `play` ; le test retiré est déclaré ci-dessus |
| 12 | `phase` et `pending` : un fait, deux champs | **`pending` supprimé.** `consecrate` lit la phase ; `renderMatch` déduit `+ one to consecrate` de la phase et du camp au trait. Story et glossaire mis à jour |

## Les mutations, rejouées sur le code corrigé

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets le fichier à l'identique *(vérifié par `diff`)*.

**Les six que la relecture avait vues passer, plus la nouvelle forme du défaut 4 :**

| Mutation | Tests qui tombent | Lequel |
|---|---|---|
| Le plafond lu avant le retour des dépensés | **1** *(0 avant)* | `what was spent comes back — and reaching the cap that way means nothing is gained` |
| `crystalGained` émis avant `crystalsReturned` | **2** *(0 avant)* | les deux cas à dépensés qui gagnent |
| `crystalsReturned` seulement si plus d'un revient | **1** *(0 avant)* | `says so for a single spent crystal too` |
| `consecrate` ne regarde plus la phase | **1** | `is refused when nothing is owed — twice in a turn, or at the cap` |
| La carte piochée mise devant la main | **1** *(0 avant)* | `puts the drawn card after the ones already in hand` |
| La phase vérifiée avant le camp dans `endTurn` | **1** *(0 avant)* | `and the other camp is told it is not its turn` |
| `deckEmpty` émis après `inCheck` | **1** *(0 avant)* | `is said after an empty deck, in that order` |

**Les neuf du premier compte rendu, toujours tuées** — et par plus de tests qu'avant, puisque les suites d'événements sont écrites en entier :

| Mutation | Avant | Après |
|---|---|---|
| Le cristal gagné d'après le numéro du tour | 2 | 4 |
| Cristaux reconstruits d'après le numéro du tour à la consécration | 2 | 2 |
| `endTurn` passe pendant la consécration | 2 | 2 |
| Les cristaux dépensés ne reviennent pas | 1 | 2 |
| Ils reviennent mais restent marqués dépensés | 1 | 2 |
| `10` à la place de `rules.crystalCap` | 2 | 4 |
| `2` à la place de `rules.activationsPerTurn` | 3 | 3 |
| La pioche avant la couleur | 8 | 11 |
| Le camp inconnu plus refusé | 1 | 1 |

## Mes écarts par rapport à la story

Tous sont maintenant **écrits dans la story elle-même**, datés du 2026-09-19.

1. **Six événements, pas cinq** — `deckEmpty`, tranché par l'utilisateur après l'écriture de la story.
2. **`newMatch` rend `{ match, events }`**, et une partie neuve est déjà en `consecrating` : le tour 1 commence à la création.
3. **Plus de `pending`** : la story le prévoyait, la relecture a montré que c'était `phase` écrit deux fois. Supprimé.
4. **Trois états construits à la main** pour les cristaux dépensés dans `turn.test.ts`, un dans `text.test.ts` pour l'affichage `(spent red)` — la story en annonçait un. Tous passent par `SideStart.crystals`, et le `describe` le dit dans son nom. Cinq autres tests donnent des cristaux *disponibles* au départ par la même porte, pour que le nombre de cristaux et le numéro du tour diffèrent.
5. **« Une partie sans héros est refusée à la création »** : une **exception**, pas un refus au sens des événements — une partie mal construite est une faute de l'appelant.
6. **La notation accepte trois groupes** : `> 2` devient `> 3` dans `notation.ts`. Le nombre de choses qu'un placement peut dire, pas un chiffre de règle — mais un chiffre en dur, signalé.
7. **`renderMatch` a changé de forme** depuis la 2.1 : quatre lignes au lieu d'une.
8. **Le script porte ses propres règles et decks** : `DEMO_RULES` et `DEMO_START` dans `scripts/board-views.ts`. Les chiffres du PRD sont là, et nulle part dans `packages/engine`.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board play lower consecrate:white "e1:king@lower/hero e8:queen@upper/hero"` — l'état d'avant dit `lower to play, consecrating` et `crystals none + one to consecrate · hand 0 · deck 3 · activations 0` ; puis `lower consecrates it white`, `lower draws card-1` ; l'état d'après dit `crystals white · hand 1 · deck 2 · activations 2`. Code 0. Inchangé après la suppression de `pending` — `board-views.test.ts` rejoue l'exemple documenté à l'octet près.
- La même commande avec `endTurn` : `refused endTurn by lower: lower still has a crystal to consecrate`, état d'après identique. Code 0.
- Sans `/hero` sur le roi : `lower has no hero on this board: mark one unit with /hero`, code 1.
- Les 31 lignes du tableau des erreurs rejouées par `documented-errors.test.ts`, qui échoue à 30 ou 32.
- `grep` des mots interdits de `parler-clair.md` et du mot « fuite » nu sur la story, `Docs/commandes.md`, `Docs/PRD.md`, le glossaire et ce compte rendu : plus rien, après « Constat d'échec » → « Échec annoncé » dans la story **et** dans le PRD.

## Ce qui n'a pas été fait

- **Rien ne dépense** — ni cristal ni activation. `activations` revient à `rules.activationsPerTurn` et personne ne le fait descendre : story 2.3. Le jour où l'Epic 3 fait dépenser un cristal, les tests `STATE BUILT BY HAND` de `turn.test.ts` doivent être réécrits par la porte d'entrée.
- **L'installation** — cristaux gris, armée de départ, main de départ, mulligan : story 2.4.
- **La sanction** du héros en échec en fin de tour : story 2.6. Ici on annonce l'échec, on ne punit rien.
- **Le mélange du deck** : le moteur prend la première carte, l'ordre a été tiré avant, par l'appelant. ADR-02.
- **Rien n'est commité.** Aucune demande.
