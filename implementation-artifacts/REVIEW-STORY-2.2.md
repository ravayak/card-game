# Review — STORY 2.2 : Le tour : cristaux, consécration, pioche, activations

*Relu le 2026-09-19.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-19

Les 12 défauts sont traités, un par un, dans `HANDOVER-STORY-2.2.md`. Les six modifications passées inaperçues font maintenant tomber 1 à 2 tests chacune ; `pending` a été supprimé, la phase seule dit qu'une couleur est due ; `turn.test.ts` et `rules.test.ts` existent. Mesures : 554 tests → **563**, couverture 100 % avant et après (760/401/150/691 → 761/403/151/692), les deux `typecheck` verts.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Tout ce que la story promet est là, mesuré, et les cinq critères de fin tiennent : les valeurs sont écrites en clair dans les tests, aucun chiffre du PRD ne vit dans le moteur, la documentation sort à l'octet près. Mais quatre façons de casser `beginTurn` passent inaperçues — dont une qui laisse un camp **dépasser le plafond de cristaux**, la règle même que la story dit tenir — parce que le seul test à cristaux dépensés part d'un état que les règles interdisent et ne regarde ni `pending` ni `phase`.

## Les mesures

Prises le 2026-09-19 sur l'arbre de travail, après la dernière modification du développeur.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **554 tests, 0 échec, 16 fichiers** — 521 dans l'état enregistré (`HEAD`), soit +33 : `play.test.ts` 24 → 38, `text.test.ts` 5 → 7, `board.test.ts` 57 → 60, `notation.test.ts` 65 → 71, `board-views.test.ts` 76 → 77, `documented-errors.test.ts` 35 → 42. Compté avec `npx vitest run --reporter=json` |
| `npm run coverage` | **100 %** — 760/760 instructions, 401/401 branches, 150/150 fonctions, 691/691 lignes. `coverage/coverage-summary.json` liste `match/rules.ts` (7 lignes, 8 branches, 1 fonction) et `match/turn.ts` (34 lignes, 12 branches, 5 fonctions). La liste des exclusions n'a pas bougé : `**/*.test.ts` et `scripts/show-board.ts`, rien d'autre |
| `npm run typecheck` | 0 erreur, code de sortie 0 |
| `npm run typecheck:engine` | 0 erreur, code de sortie 0 |
| `npm run show-board play lower consecrate:white "e1:king@lower/hero e8:queen@upper/hero"` | Les quatorze lignes de `Docs/commandes.md`, à l'identique, code 0 |
| `npm run show-board play lower endTurn "e1:king@lower/hero e8:queen@upper/hero"` | Les treize lignes documentées, à l'identique, code 0 |
| Les cinq lignes nouvelles et les deux modifiées du tableau des erreurs, plus `consecrate:` et `consecrate:white:more` | Chaque message mot pour mot, code 1. `consecrate:pink` est un refus du moteur (`unknown colour`), code 0 — c'est la règle |
| Tableau des erreurs | 31 lignes comptées dans `Docs/commandes.md`, 31 attendues par `documented-errors.test.ts` |
| `grep Math.random`, `Date.`, `process.`, `require(`, `from 'node` dans `packages/engine/src` (hors tests) | rien |

Les chiffres du compte rendu sont tous exacts.

## Les critères de fin de la story

Pour chaque critère qui dit « fait tomber la suite », j'ai appliqué la modification sur une copie du dépôt et compté les tests rouges.

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe, couverture 100 %, deux `typecheck` verts | ✅ | Tableau ci-dessus |
| Compter les cristaux d'après le numéro du tour fait tomber la suite | ✅ | `gains = match.turn <= crystalCap` → 2 rouges · cristaux reconstruits d'après `match.turn` à la consécration → 2 rouges |
| Laisser passer `endTurn` pendant la consécration fait tomber la suite | ✅ | Ligne supprimée dans `play.ts` → 2 rouges, dans `play.test.ts` et `board-views.test.ts` |
| Oublier de rendre les cristaux dépensés fait tomber la suite | ✅ | `available: [...available]` sans les dépensés → 1 rouge (`what was spent comes back — STATE BUILT BY HAND`) · les rendre sans vider `spent` → 1 rouge, le même |
| Écrire `10` ou `2` en dur fait tomber la suite | ✅ | `< 10` → 2 rouges · `activations: 2` → 3 rouges, dans 2 fichiers |
| `Docs/commandes.md` documente ce que `play` montre de plus, et ses erreurs sont dans le tableau | ✅ | Les deux exemples et les cinq lignes d'erreur rejoués à l'identique |

Les deux pièges signalés par la story sont traités : l'état construit à la main est nommé dans le titre du test et déclaré dans le compte rendu ; le test `is counted from the crystals held, not from the turn number` part de 3 cristaux au tour 1, là où les deux nombres diffèrent.

## Ce que j'ai trouvé

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `turn.ts:75` · `play.test.ts:245-260` | Comparer le plafond **avant** le retour des cristaux dépensés (`before.crystals.available.length < crystalCap`) ne fait tomber aucun test. Exécuté : plafond 4, camp du haut avec 3 disponibles + 1 dépensé → le code actuel rend `turnEnded, turnBegan, crystalsReturned, drew`, phase `free` ; le code modifié rend `turnEnded, turnBegan, crystalsReturned, crystalGained`, phase `consecrating`, `pending: true` — **un cinquième cristal pour un plafond de 4**. Le seul test à cristaux dépensés part de **2 disponibles + 3 dépensés = 5 pour un plafond de 4**, un état que les règles interdisent, et il ne regarde ni `pending` ni `phase`. Le compte rendu le décrit faussement : *« attend 5 disponibles plus le gagné »* — il n'y a pas de gagné, il ne peut pas y en avoir au-dessus du plafond | La décision *« au tour 7 on a 7 cristaux, jamais 11 »* n'est pas prouvée pour le cas qui compte : un camp qui **atteint** le plafond en récupérant ses dépensés |
| 2 | 🟠 majeur | `turn.ts:73-76` · `play.test.ts` | Émettre `crystalGained` **avant** `crystalsReturned` ne fait tomber aucun test. La story écrit l'ordre (« 1. crystalsReturned ; 2. crystalGained »), mais aucun test n'écrit la suite `turnEnded, turnBegan, crystalsReturned, crystalGained` en clair : la seule suite écrite (`play.test.ts:345`) part d'un camp sans rien de dépensé, et le test à dépensés se sert de `toContainEqual`, qui ignore l'ordre | L'interface lira ces événements dans l'ordre ; l'ordre n'est pas tenu par un test |
| 3 | 🟠 majeur | `turn.ts:73` | `if (returned > 1)` à la place de `> 0` ne fait tomber aucun test : quand **un seul** cristal revient, l'événement `crystalsReturned` disparaît sans qu'on le voie. Exécuté : 1 dépensé → `turnEnded, turnBegan, drew`, plus de `crystalsReturned`. Aucun test ne passe par un camp avec exactement un cristal dépensé | Une borne non éprouvée sur la seule ligne qui décide si l'événement est dit |
| 4 | 🟠 majeur | `play.test.ts:197` | Le test s'appelle `is refused when nothing is owed — twice in a turn, **or at the cap**` et son corps ne joue que la seconde consécration d'un tour. Aucun test ne joue `consecrate` sur une partie au plafond. La story le demandait : *« le plafond : … et `consecrate` est refusé »* | Un titre qui promet plus que le corps ; le refus au plafond n'est tenu que par ricochet (`pending` vaut `false` au plafond, et `pending: false` refuse) |
| 5 | 🟡 mineur | `turn.ts:98` · `match.ts:86-90` | Mettre la carte piochée **devant** la main (`[top, ...hand]`) ne fait tomber aucun test : toutes les mains de départ sont vides. `SideStart.hand`, que la story et le glossaire annoncent (*« au besoin une main »*), n'est donné par aucun test | Le chemin « une main de départ » n'est pas éprouvé, et l'ordre de la main n'est pas décidé |
| 6 | 🟡 mineur | `play.ts:44-47` | `endTurn` joué par le camp **qui n'a pas le trait** pendant `consecrating` est refusé `notYourTurn`, pas `awaitingConsecration` — parce que le camp est vérifié en premier. Inverser les deux lignes ne fait tomber aucun test, et la story ne tranche pas | Un refus dont la raison dépend de l'ordre de deux `if` que rien ne tient |
| 7 | 🟡 mineur | `turn.ts:95-103` | Émettre `deckEmpty` **après** `inCheck` ne fait tomber aucun test (`play.test.ts:289` se sert de `toContainEqual`). L'ordre `drew` puis `inCheck` est, lui, tenu (`play.test.ts:305`) | La moitié « deck vide » de la suite n'est pas écrite en clair |
| 8 | 🟡 mineur | `packages/engine/src/match/` | `turn.ts` (129 lignes, le cœur de la story) et `rules.ts` n'ont ni `turn.test.ts` ni `rules.test.ts` à côté d'eux — la règle dit *« le test est à côté de ce qu'il teste : `square.test.ts` près de `square.ts` »*. Tout passe par `play.test.ts`, et le compte rendu ne le dit pas. Sur le fond, chaque fonction est éprouvée avec une valeur écrite en clair : `newMatch` (`play.test.ts:62-107`), `beginTurn` par `endTurn` (`:245-270`, `:341-351`), `finishTurnStart` par `consecrate` (`:274-337`), `assertRules` (`:98-107`), le `heroOf` qui refuse (`:91-96`). C'est la même disposition que la 2.1 a eue pour `match.ts`, `action.ts` et `event.ts` | Un écart à la lettre de la règle, non déclaré, sans conséquence sur la preuve |
| 9 | 🟡 mineur | `HANDOVER-STORY-2.2.md:32` · `:85` | Deux affirmations fausses. *« §7.3, le deck vide, a été commité avec la story précédente »* : la ligne « un deck vide ne punit pas » de `Docs/PRD.md:507` est dans les modifications **non enregistrées** (`git diff HEAD` la montre, `git show HEAD:Docs/PRD.md` ne l'a pas). *« `grep` des mots interdits … sur `Docs/PRD.md` … : rien »* : « **Constat** d'échec » est à `Docs/PRD.md:604`, dans la section §8.3 que la story édite, et « constat » est dans la liste de `parler-clair.md` | Un compte rendu qu'on ne peut pas croire sur ces deux points |
| 10 | 🟡 mineur | `STORY-2.2-le-tour.md:157` · `:62-77` | La story n'a pas été mise au niveau des écarts déclarés : la ligne des tests dit encore *« `EVENTS` gagne cinq noms »* (six, avec `deckEmpty`) ; et « Ce qu'on construit » ne dit nulle part que `newMatch` rend `{ match, events }` ni qu'**une partie neuve est déjà en phase `consecrating`**. C'est écrit dans le compte rendu et dans le glossaire, pas dans la story | Celui qui lit la story seule croit qu'une partie neuve est libre de jouer |
| 11 | 🟡 mineur | `Docs/commandes.md:894` · `board-views.test.ts` | *« Les seules erreurs de cet affichage sont un camp, une action ou une écriture que la commande ne connaît pas »* — la position sans héros en est une quatrième, documentée trois lignes plus bas. Et comme une partie neuve doit toujours une couleur, **la commande ne peut plus montrer un `endTurn` accepté** : `lower endTurn` est refusé (`awaitingConsecration`), `upper endTurn` aussi (`notYourTurn`). Le test `hands the move over when the right camp ends the turn` a été retiré de `board-views.test.ts` pour cette raison, sans que le compte rendu le dise | La documentation décrit une action que la commande ne peut plus faire aboutir |
| 12 | 🟡 mineur | `match.ts:64` · `:78` | Un seul fait, deux champs : *« un cristal attend sa couleur »* s'écrit `phase === 'consecrating'` **et** `sides[toPlay].pending === true`. `endTurn` lit le premier (`play.ts:47`), `consecrate` lit le second (`play.ts:83`). Ils ne peuvent pas se contredire aujourd'hui — seuls `beginTurn` et `consecrate` les écrivent, ensemble — mais rien ne le garantit pour les actions de la 2.3 | Un état qui peut se contredire dès qu'une action oublie l'un des deux |

### Ce que j'ai cassé sur une copie, et ce qui l'a vu

Chaque ligne : une modification du moteur dans une copie du dépôt (`node_modules/@card/engine` pointant sur la copie, pour que les tests de `scripts/` voient aussi le moteur modifié), la suite entière lancée, le fichier remis à l'identique.

**Renommer chaque valeur nouvelle en `'x'`** — le défaut majeur de la 2.1 n'est pas revenu :

| Valeur renommée | Tests rouges | Dont hors de la liste « mot pour mot » |
|---|---|---|
| `crystalsReturned` | 3 | `what was spent comes back`, `is one line each, in order` |
| `crystalGained` | 4 | `starts at turn one…`, `hands the move over…`, `is one line each…` |
| `consecrated` | 4 | `gives the new crystal its colour…`, `is said when the hero…`, `is one line each…` |
| `drew` | 5 | `stops at the cap`, `takes the top card…`, `is said when the hero…`, `is one line each…` |
| `deckEmpty` | 3 | `says so when there is nothing left to draw`, `is one line each…` |
| `inCheck` | 3 | `is said when the hero…`, `is one line each…` |
| `nothingToConsecrate` | 3 | `is refused when nothing is owed…`, `puts words on every reason…` |
| `unknownColor` | 3 | `refuses a colour the rules do not list…`, `puts words on every reason…` |
| `awaitingConsecration` | 3 | `the turn cannot be ended`, `puts words on every reason…` |
| action `consecrate` | 18 | — |
| phase `consecrating` | 6 | — |
| phase `free` | 5 | — |

**`turn.ts` et `play.ts`, ligne par ligne** — 35 modifications, 29 vues, **6 passées** *(les trois du critère « compter d'après le tour » et « `10` en dur » sont dans le tableau des critères)* :

| Modification | Tests rouges |
|---|---|
| `newMatch` ne vérifie plus les héros | 1 |
| `returned` compte les disponibles au lieu des dépensés | 3 |
| les dépensés ne reviennent pas · reviennent mais restent marqués dépensés | 1 · 1 |
| `crystalsReturned` toujours émis · `count` faux | 4 · 1 |
| **`crystalsReturned` seulement si plus d'un revient (`> 1`)** | **0** → défaut 3 |
| plafond dépassé d'un (`<=`) | 2 |
| **plafond comparé avant le retour des dépensés** | **0** → défaut 1 |
| `crystalGained` toujours émis · `pending` toujours vrai | 1 · 1 |
| jamais de phase `consecrating` · la phase reste `free` en attendant la couleur | 10 · 6 |
| au plafond, les événements de `beginTurn` perdus | 1 |
| **`crystalGained` émis avant `crystalsReturned`** | **0** → défaut 2 |
| **la carte piochée mise devant la main** | **0** → défaut 5 |
| le deck ne raccourcit pas · on pioche la dernière carte | 2 · 1 |
| `deckEmpty` jamais émis | 1 |
| **`deckEmpty` émis après `inCheck`** | **0** → défaut 7 |
| `inCheck` émis avant `drew` | 1 |
| `inCheck` inversé · sur le héros adverse | 4 · 2 |
| `activations: 2` en dur · les activations ne reviennent pas | 3 · 3 |
| `finishTurnStart` ne passe pas en `free` | 9 |
| `endTurn` passe pendant la consécration | 2 |
| **ordre des deux refus de `endTurn` inversé** | **0** → défaut 6 |
| consécration sans rien en attente acceptée · couleur inconnue acceptée | 1 · 1 |
| le cristal consacré mis devant · `pending` reste vrai après consécration | 2 · 3 |
| `consecrate` par le camp sans le trait accepté | 1 |
| `consecrated` émis après la pioche | 2 |
| camp inconnu plus refusé | 1 |

Les neuf modifications du compte rendu donnent les mêmes nombres que lui.

## Ce qui est bien fait

- **Aucune constante comparée à elle-même.** `play.test.ts` et `text.test.ts` n'importent que `play`, `newMatch`, les listes et les types ; chaque nom d'événement, de refus, de phase est une chaîne écrite dans le test. Le tableau ci-dessus le prouve.
- **Les règles d'essai ne sont pas celles du jeu** : `red`/`blue`, plafond 4, trois activations. `'white'` et `'green'` sont refusés comme couleurs inconnues (`play.test.ts:212`) — le moteur n'a vraiment aucune couleur à lui.
- **Le choix à l'aveugle est prouvé, pas seulement décrit** : à `endTurn`, la main du camp qui prend la main n'a pas bougé (`play.test.ts:276`) ; c'est `consecrate` qui pioche ; et `inCheck` n'apparaît qu'après (`:302-305`).
- **`isInCheck` vient de `'../board'`**, jamais d'un fichier précis (`turn.ts:20`).
- **Le héros sur le plateau** : deux héros du même camp refusés par `withUnit` et par la notation ; aucun héros refusé par `newMatch` avec un message qui dit quoi faire ; l'écriture puis la relecture d'un placement redonnent une seule forme (`notation.test.ts`, *« is written back last »*). Les tests de l'Epic 1 n'ont rien perdu : que des ajouts, et une attente changée de « two / at most » à « three / at most ».
- **`Docs/commandes.md` sort à l'octet près**, code de sortie compris, et les 31 lignes d'erreur sont rejouées par un test qui refuse un tableau de 30 ou de 32.
- **Rien n'est sorti de la mesure**, et le moteur n'a ni hasard ni horloge.

## Ce que je recommande

1. **Réécrire le test `what was spent comes back`** avec un état que les règles permettent, en deux cas : 1 disponible + 3 dépensés pour un plafond de 4 → 4 disponibles, **rien gagné**, `pending: false`, phase `free`, événements `turnEnded, turnBegan, crystalsReturned, drew` **dans cet ordre** ; et 0 disponible + 3 dépensés → 3 disponibles **et** un gagné, `pending: true`, phase `consecrating`, événements `turnEnded, turnBegan, crystalsReturned, crystalGained` dans cet ordre. Ces deux tests tuent les défauts 1 et 2 d'un coup. Corriger la phrase du compte rendu qui parle d'un « gagné ».
2. **Un cas à un seul cristal dépensé**, qui attend `{ type: 'crystalsReturned', count: 1 }` — défaut 3.
3. **Jouer `consecrate` sur une partie au plafond** et attendre `nothingToConsecrate` — ou retirer « or at the cap » du titre — défaut 4.
4. Donner une main de départ dans un test et écrire l'ordre attendu après la pioche — défaut 5. Écrire la suite `consecrated, deckEmpty, inCheck` en clair — défaut 7. Trancher et tester le refus de `endTurn` par l'autre camp pendant la consécration — défaut 6.
5. Corriger le compte rendu (défaut 9) et la story (défaut 10 : six événements, `newMatch` rend `Played`, une partie neuve est en `consecrating`). Dans `Docs/commandes.md`, dire que la commande ne peut montrer qu'un `endTurn` refusé, et compléter la phrase sur les erreurs (défaut 11).
6. Déclarer dans le compte rendu que `turn.ts` et `rules.ts` sont éprouvés par `play.test.ts`, ou leur donner un fichier de test à côté — défaut 8.
7. Rejouer les six modifications passées après correction, et prouver qu'elles sont vues.
