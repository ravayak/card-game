# Review — STORY 2.1 : L'état de partie, les actions, le journal d'événements

*Relu le 2026-09-13, sur l'arbre de travail non commité (dernier commit : `c1bd5cf`).*

## Statut : ✅ **DONE** — les 11 défauts traités le 2026-09-13

Les deux majeurs sont le même défaut, déjà trouvé aux stories 1.4 et 1.5 : le test qui compare le code à lui-même. Chaque valeur est maintenant écrite en clair dans les tests, et les quatre listes de noms — actions, événements, raisons de refus, raisons de fin — sont retenues mot pour mot. Renommer une valeur en `'x'` rougit dans tous les cas essayés.

Au passage, la raison d'un refus est devenue un **nom** tiré d'une liste, comme celle d'une fin de partie, et un camp inconnu est refusé pour les deux actions — `resign` par `'red'` faisait gagner le camp bas.

**Avant** : 516 tests, huit valeurs renommables sans qu'un test le voie, un camp inconnu accepté par une action sur deux · **après** : **521 tests en 2,1 s**, couverture 100 % (651 · 324 · 138 · 592), les deux vérifications de types vertes.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le contrat tient : `play` ne modifie jamais la partie reçue, un refus rend la même partie avec un seul événement, les deux actions sont bien distinguées, et chaque ligne que le compte rendu dit avoir cassée tombe vraiment — j'ai refait les quatorze cassures sur une copie et toutes rougissent. Ce qui ne tient pas : **les noms des événements et les raisons de refus ne sont jamais écrits en clair dans un test** — on peut renommer `'turnEnded'` en `'x'` ou remplacer `'the match is over'` par `'xyz'` sans qu'un seul des 516 tests bouge.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | 16 fichiers, **516 tests**, tous passants, 1,70 s |
| `npm run coverage` | **100 %** — instructions 644/644 · branches 318/318 · fonctions 139/139 · lignes 584/584 — seuil tenu, commande verte |
| `npm run typecheck` | aucune erreur, code de sortie 0 |
| `npm run typecheck:engine` | aucune erreur, code de sortie 0 |
| Décompte par fichier (rapport JSON de vitest) | board-views 76 · documented-errors 35 · dependencies 2 · board 57 · check 35 · control 23 · coverage 47 · geometry 44 · mate-positions 30 · movement 26 · notation 65 · square-set 25 · square 14 · text 13 · **match/play 20 · match/text 4** = 516 — identique au compte rendu |
| `coverage/coverage-summary.json` | `match/action.ts`, `event.ts`, `match.ts`, `play.ts`, `text.ts` sont tous mesurés à 100 %. Seul `scripts/show-board.ts` est exclu (`vitest.config.ts`) |
| `npm run show-board play upper resign "h5:hero@upper d4:pike@lower/cross:1"` | code 0, sortie identique caractère par caractère à `Docs/commandes.md` |
| `npm run show-board play upper endTurn "h5:hero@upper"` | code 0, ligne `refused endTurn by upper: it is not upper to play`, état d'après = état d'avant — identique au document |
| `npm run show-board play lower endTurn "h5:hero@upper"` | code 0, `lower ended their turn` puis `turn 1 — upper to play` |
| `npm run show-board play lower dance "h5:hero@upper"` | code 1, `unknown action: dance (expected endTurn, resign)` |
| `npm run show-board play red resign "h5:hero@upper"` | code 1, `not a side: red (expected lower or upper)` |
| `npm run show-board play upper` | code 1, `the "play" view takes 3 arguments, got 1 — for example: …` |
| `npm run show-board zzz` | code 1, la liste des affichages contient `play` |

Référence de fin d'Epic 1 : 485 tests, 14 fichiers, 596 · 300 · 129 · 541. L'écart (+31 tests, +2 fichiers, +48 instructions) correspond à ce que la story ajoute.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture à 100 % · les deux `typecheck` verts | ✅ | tableau ci-dessus |
| Faire modifier `before` par `play` fait tomber la suite | ✅ | `Object.assign(match, …)` à la place de `{ ...match, … }` dans `endTurn` : **6 tests rouges** (5 dans `play.test.ts`, 1 dans `board-views.test.ts`). Dans `resign` : 3 rouges |
| Rendre une nouvelle partie sur un refus fait tomber la suite | ✅ | `{ ...match }` dans `refused()` : 4 rouges (`play.test.ts:111`, `:164`, `:179`, `:191`) |
| Rendre la même partie sur un succès fait tomber la suite | ✅ | couvert par `play.test.ts:64-69` (« comes back as ANOTHER match »), rouge dans les deux cassures ci-dessus |
| Oublier un événement, ou les mettre dans l'autre ordre, fait tomber la suite | ✅ | `turnBegan` retiré : 2 rouges · ordre inversé : 2 rouges · `resigned` retiré : 2 rouges · `matchOver` retiré : 2 rouges |
| `Docs/commandes.md` documente l'affichage, la ligne d'erreur est dans le tableau, `documented-errors.test.ts` la lance | ✅ | section « Jouer une action sur une partie — `play` » ; tableau à 26 lignes (`ROWS_WRITTEN_DOWN = 26`), la ligne `play lower dance` est exécutée mot pour mot |
| Les quinze tests listés dans « Les tests » existent | ✅ | tous retrouvés dans `play.test.ts`, `text.test.ts`, `board-views.test.ts` et `dependencies.test.ts` (qui parcourt les sous-dossiers : `productionFiles` est récursive) |

## Ce que la copie cassée a révélé

J'ai copié le dépôt dans un dossier à part, avec un `node_modules` refait pour que `@card/engine` pointe vers la copie et non vers le projet, puis cassé une ligne à la fois. **Tué** veut dire : au moins un test rouge. **Survit** veut dire : 516 tests verts, `tsc` vert.

| Ligne cassée | Où | Résultat |
|---|---|---|
| `endTurn` écrit dans la partie reçue | `play.ts:38` | tué, 6 rouges |
| `resign` écrit dans la partie reçue | `play.ts:52` | tué, 3 rouges |
| un refus rend une copie au lieu de la même partie | `play.ts:69` | tué, 4 rouges |
| `turnBegan` oublié · ordre inversé | `play.ts:40-41` | tué, 2 rouges chacun |
| le tour monte à chaque passage · monte quand `UPPER` reprend | `play.ts:35` | tué, 4 et 3 rouges |
| `endTurn` ne regarde plus le trait | `play.ts:30` | tué, 3 rouges |
| `resign` se met à regarder le trait | `play.ts:49` | tué, 4 rouges |
| une partie finie accepte encore | `play.ts:26` | tué, 1 rouge |
| le gagnant de l'abandon est celui qui abandonne | `play.ts:49` | tué, 4 rouges |
| `resigned` oublié · `matchOver` oublié | `play.ts:54-55` | tué, 2 rouges chacun |
| `NOT_YOUR_TURN` nomme `match.toPlay` au lieu de `action.by` | `play.ts:30` | tué, 2 rouges |
| `FIRST_TURN = 0` · `newMatch` part au tour 2 · `OPENING_SIDE = 'upper'` | `match.ts:11`, `:45`, `:21` | tué, 9 · 8 · 13 rouges |
| `RESIGNATION = 'xyz'` | `match.ts:24` | tué, 3 rouges (`text.test.ts` écrit `by resignation` en clair) |
| `END_TURN = 'end_turn'` · `RESIGN = 'giveUp'` | `action.ts:11-12` | tué, 6 rouges chacun (`play.test.ts:226` écrit `['endTurn', 'resign']` en clair) |
| **`MATCH_IS_OVER = 'xyz'`** | `play.ts:21` | **survit** |
| **`UNKNOWN_ACTION` renvoie `nope <type>`** | `play.ts:23` | **survit** |
| **`UNKNOWN_ACTION('dance')` codé en dur dans le `default`** | `play.ts:63` | **survit** — le seul exemple du test est `dance` |
| `NOT_YOUR_TURN` renvoie `nope <side>` | `play.ts:22` | tué par **un seul** test, et il est dans `scripts/board-views.test.ts:528`, pas dans le moteur |
| **`TURN_ENDED = 'turn_ended'`** | `event.ts:16` | **survit** |
| **`TURN_BEGAN = 'x'` · `RESIGNED = 'x'` · `MATCH_OVER = 'x'` · `REFUSED = 'x'`** | `event.ts:17-20` | **survit**, chacun |
| **`EVENTS` sans `REFUSED`** | `event.ts:22` | **survit** — `EVENTS` n'est lu nulle part, ni dans le code ni dans un test |

## Les défauts

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `play.test.ts:95-97`, `:104`, `:112`, `:129-130`, `:165`, `:192` ; `text.test.ts:29-33` | **Les cinq noms d'événements ne sont écrits en clair dans aucun test.** Chaque `expect` importe `TURN_ENDED`, `REFUSED`… des deux côtés. La story, elle, écrit `{ type: 'turnEnded', … }` et `{ type: 'refused', … }` en clair dans son exemple, et le glossaire fixe `refused`. Les cinq valeurs peuvent être renommées en `'x'` : 516 verts | Ces chaînes sont ce que la couche son lira dans une table JSON (ADR-14) et ce qu'un journal sauvegardé contiendra. Le jour où l'une change par erreur, rien ne le dit. C'est le test qui compare le code à lui-même, signalé à chaque relecture |
| 2 | 🟠 majeur | `play.ts:21-23` ; `play.test.ts:112`, `:165`, `:192` | **Les raisons de refus ne sont pas prouvées par le moteur.** Les trois `expect` reconstruisent la raison avec la fonction même que `play` appelle. `MATCH_IS_OVER` et `UNKNOWN_ACTION` peuvent dire n'importe quoi ; `UNKNOWN_ACTION` peut même ignorer le type reçu. Seule `NOT_YOUR_TURN` est écrite en clair — dans `scripts/board-views.test.ts:528`, donc hors du moteur | La story dit « l'événement dit pourquoi ». Les tests prouvent qu'il porte *une* chaîne, pas qu'elle dit quelque chose. Un moteur sans ses scripts n'a plus aucune preuve sur aucune des trois |
| 3 | 🟡 mineur | `event.ts:22-23` | `EVENTS` et `EventType` sont exportés mais **jamais lus** — ni par le code, ni par un test. Retirer `REFUSED` de la liste passe inaperçu. `ACTIONS`, lui, a son test de garde (`play.test.ts:226`) | Une liste que rien ne confronte au type `Event` diverge sans bruit. Un `expect([...EVENTS]).toEqual(['turnEnded', …])` réglerait aussi le défaut n° 1 |
| 4 | 🟡 mineur | `event.ts:30` vs `match.ts:28-31` | `REFUSED.because` est un `string` libre, une phrase anglaise fabriquée dans le moteur (`it is not upper to play`) ; `MATCH_OVER.because` est un `Reason`, tiré d'une liste. Deux champs du même nom, deux natures | `language.md` : le texte montré au joueur passe par i18n, et « un nom par valeur, une liste, le type dérivé ». L'interface devra afficher l'anglais du moteur ou le découper. Conforme à l'exemple de la story, donc mineur — mais à trancher avant que la 2.2 empile d'autres raisons |
| 5 | 🟡 mineur | `play.ts:49` | Un appelant JavaScript peut envoyer `{ type: 'resign', by: 'red' }` : `opposing('red')` rend `lower` (`board.ts:40`), la partie se termine, `lower` gagne, aucun refus. Le même `by: 'red'` sur `endTurn` est refusé (`it is not red to play`). Le `type` inconnu a été pensé (`play.ts:60-63`), le `by` inconnu non | Deux traitements pour la même malformation. Pas demandé par la story, mais c'est exactement le genre de trou que le `default` voulait boucher |
| 6 | 🟡 mineur | `scripts/board-views.ts:203` | `play(before, { type, by: camp } as Action)` — le `as Action` est inutile : j'ai retiré le cast et l'import du type sur la copie, `tsc` passe | Un cast cache une vérification de type. Ici il ne cache rien aujourd'hui, mais il restera quand il cachera quelque chose |
| 7 | 🟡 mineur | `Docs/commandes.md:929-934` | Le nouveau tableau « Sur une action » a été inséré **au milieu** du tableau « Sur la case interrogée » : la ligne `escapes a8` se retrouve sous l'en-tête « Sur une action », alors que l'en-tête du dessus annonce « `control`, `reach` et `escapes` » | Le lecteur cherche la ligne `escapes` où elle est annoncée et ne la trouve pas. `documented-errors.test.ts` ne voit rien : il lit toutes les lignes sans regarder les en-têtes |
| 8 | 🟡 mineur | `Docs/commandes.md:46-60` | Le tableau récapitulatif des commandes n'a pas de ligne `play <camp> <action> "<position>"` (ni `reach`, déjà absent avant cette story). Et « Les quatre dernières prennent une position » en compte six, sept avec `play` | La première liste qu'un lecteur consulte ne montre pas la nouveauté |
| 9 | 🟡 mineur | `HANDOVER-STORY-2.1.md:14-27` | La liste des fichiers livrés ne mentionne pas quatre fichiers modifiés dans l'arbre de travail : `Docs/PRD.md` (§4.6, +18), `Docs/architecture.md` (ADR-11 réécrit, +21), `planning-artifacts/EPIC-02-regles-de-partie.md`, `.claude/rules/parler-clair.md` (+1) | Ils partiront dans le même commit que la story sans que le compte rendu l'ait dit. Le §4.6 est bien de cette story ; l'ADR-11 réécrit n'en est pas, et mérite d'être nommé |
| 10 | 🟡 mineur | `packages/engine/src/board/check.ts:4-8` | Le commentaire d'en-tête décrit le mat comme « essayer un par un tous les coups du défenseur… jouer chaque carte en main » — c'est l'ADR-11 **d'avant**, que `Docs/architecture.md` réécrit dans ces mêmes fichiers non commités. `mate-positions.test.ts:14` dit déjà l'inverse | Un commentaire qui contredit l'ADR qu'on vient de corriger, dans le même commit |
| 11 | 🟡 mineur | `match.ts:26`, `play.ts:18` ; `STORY-2.1:138` ; `HANDOVER:23` ; `board-views.ts:197` | Vocabulaire : les types `Reason` et `Played` ne sont pas au glossaire (« un nouveau terme du domaine ? l'ajouter dans le même commit »). La story appelle « message de refus » une **erreur** de la commande (code 1), alors qu'elle réserve elle-même « refus » à l'événement du moteur. Le compte rendu parle de « la boucle générale » sans dire laquelle (`board-views.test.ts:34-60`). La variable `camp` (`board-views.ts:197`, comme `:109` avant elle) porte un `Side` | Chaque mot flou coûte une question |

## Ce qui est bien fait

- **L'immuabilité est prouvée, pas crue.** `seen()` (`play.test.ts:17-22`) compare des valeurs, pas des références ; les trois cassures du piège tombent avec 6, 3 et 4 rouges.
- **Le refus est un événement, et les trois cas sont distingués** : accepté (`:91-98`), refusé avec raison (`:107-113`), partie finie (`:155-167`, les quatre actions en boucle — `resign` après `resign` compris).
- **Les types sont dérivés des listes** (`action.ts:15-20`, `event.ts:22-30`, `match.ts:25-26`) ; aucun `type Action = 'endTurn' | 'resign'` écrit à la main.
- **Les frontières tiennent** : tout import de `match/` vient de `'../board'`, jamais d'un fichier précis ; `match/index.ts` ne fait que réexporter ; `board/text.ts` et `match/text.ts` n'exportent aucun nom en commun (`renderBoard`, `renderSquareNumbers`, `renderSquareSet` d'un côté, `renderMatch`, `renderEvents` de l'autre).
- **L'affichage `play` passe par `play(match, action)`** (`board-views.ts:203`), et la sortie documentée est exacte au caractère.
- **Le compte rendu est honnête** : ses mesures sont les miennes, ses cinq écarts sont réels, et ses doutes n° 2 et n° 6 (« rien ne vérifie que la story et le code disent la même chose ») pointaient exactement sur les défauts n° 1 et 2 ci-dessus.
- **L'ancien sens de `play` (« jouer une carte ») n'existe plus nulle part** : ni dans le code, ni dans `Docs/`, ni dans les epics, ni dans les stories. La seule trace est `board.test.ts:501`, une variable de boucle `play` qui désigne un coup sur le plateau — d'avant la story, à renommer un jour.

## Ce que je recommande

1. **Écrire les cinq noms d'événements en clair** dans un test : `expect([...EVENTS]).toEqual(['turnEnded', 'turnBegan', 'resigned', 'matchOver', 'refused'])` règle les défauts n° 1 et 3 d'un coup, et remplacer les constantes par les chaînes dans les `toEqual` de `play.test.ts:95-97` et `:129-130` achève le travail. Rejouer ensuite les cinq renommages ci-dessus et montrer qu'ils rougissent.
2. **Écrire les trois raisons de refus en clair** dans `play.test.ts` (`'the match is over'`, `'it is not upper to play'`, `'unknown action: dance'`), et tester `UNKNOWN_ACTION` avec un second type pour prouver qu'elle nomme ce qu'elle reçoit.
3. Décider, avant la 2.2, si `REFUSED.because` reste une phrase ou devient un code tiré d'une liste comme `Reason` — et l'écrire dans la story ou le glossaire.
4. Refuser un `by` qui n'est pas un camp, ou documenter que c'est une erreur et non un refus — mais la même chose pour les deux actions.
5. Retirer le `as Action` de `board-views.ts:203`.
6. Remettre la ligne `escapes a8` dans son tableau et ajouter `play` (et `reach`) au tableau récapitulatif de `Docs/commandes.md`.
7. Compléter la liste des fichiers du compte rendu ; corriger le commentaire de `check.ts:4-8` ; ajouter `Reason` et `Played` au glossaire.
8. Pour fermer le doute n° 2 du compte rendu : typer `seen()` en `Record<keyof Match, unknown>`, pour que TypeScript refuse qu'un champ de `Match` manque à la comparaison.
