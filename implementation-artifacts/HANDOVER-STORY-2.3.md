# Compte rendu de développement — STORY 2.3 : déplacement et attaque

*Rédigé le 2026-09-19, complété le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-19 : les 8 défauts traités, relecture close

## En une phrase

Deux actions passent par `play` : `move` déplace une unité — une fois par tour, jusqu'à sa vitesse, une case chère se prenant seule pour plusieurs activations — et `attack` tue l'unité ennemie à portée sans bouger, ou lui retire un point d'armure ; un minion ne tue jamais le héros, un héros tue le héros voisin et la partie s'arrête.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/match/activation.ts` | **Nouveau.** `move` et `attack` : chacun rend le nom d'un refus, ou la partie d'après. Les deux règles du 2026-09-19 sont dans son en-tête |
| `packages/engine/src/match/activation.test.ts` | **Nouveau.** **36 tests** *(32 avant relecture)*, valeurs en clair, règles d'essai à 3 activations |
| `packages/engine/src/match/action.ts` | `move { by, from, to }` · `attack { by, from, target }` — cinq actions ; les cases sont des `Square`, jamais des identifiants |
| `packages/engine/src/match/event.ts` | Quatre événements : `moved`, `killed`, `armorLost`, `activationsSpent` · sept refus : `notEnoughActivations`, `notYourUnit`, `alreadyMoved`, `outOfReach`, `squareIsControlled`, `nothingToAttack`, `heroIsNotATarget` |
| `packages/engine/src/match/match.ts` | `OUTCOMES` gagne `heroDied` · `SideState` gagne `movedThisTurn`, les identifiants qui ont bougé ce tour *(nommé `moved` avant relecture — c'était le nom de l'événement)* |
| `packages/engine/src/match/turn.ts` | `movedThisTurn` vidé au début du tour, avec les activations |
| `packages/engine/src/match/play.ts` | Les deux cas : camp, phase, puis `activation.ts` ; le nom rendu devient l'événement `refused` |
| `packages/engine/src/match/text.ts` | Les quatre phrases d'événement, les sept de refus ; `describe` écrit les cases : `move e2 e4 by lower` |
| `packages/engine/src/match/index.ts` | Tout est réexporté |
| `packages/engine/src/board/board.ts` · `notation.ts` | `Unit.armor?: number` · `/armor-N` en quatrième groupe, zéro refusé, réécrit dans l'ordre portée / vitesse / armure / héros |
| `packages/engine/src/board/check.ts` | Son commentaire disait « tuer et prendre sa place » : corrigé |
| `packages/engine/src/board/notation.test.ts` | **+4 tests** : l'armure se lit, s'écrit, se refuse ; cinq groupes refusés |
| `packages/engine/src/match/play.test.ts` · `text.test.ts` · `turn.test.ts` | Listes retenues en clair *(5 actions, 15 événements, 14 refus, 2 issues)*, `move` et `attack` dans « la partie d'avant ne bouge pas » et « camp inconnu », les phrases, `movedThisTurn: []` dans l'état donné — même nombre de tests |
| `scripts/board-views.ts` · `board-views.test.ts` | `play` prend une **liste d'actions** séparées par des virgules, du même camp ; `move:c2:c3`, `attack:c3:c4` · **+2 tests** |
| `scripts/documented-errors.test.ts` | 31 → **34** lignes ; **+4 tests** |
| `Docs/commandes.md` | La section `play` réécrite : cinq actions, la liste, l'exemple avec un déplacement et une attaque, ce qu'une liste ne peut pas montrer · une sous-section pour `/armor-N` · quatre groupes · trois lignes d'erreur de plus, une modifiée |
| `Docs/PRD.md` | Les décisions du 2026-09-19 : §4.2, §4.3, §4.5, §5 *(tuer sans bouger ; le héros tue le héros voisin ; seuls les héros se tuent)* · §5.1 *(le sprint retiré ; le trait du Chasseur « à revoir »)* · §8.2 *(un déplacement par tour ; la case chère ; personne ne bouge en tuant)* · §11 · §3.1 *(la montagne, à concevoir)* |
| `Docs/classes.md` | Le trait du Chasseur marqué « à revoir » |
| `.claude/rules/language.md` · `build-test-dev-commands.md` | Onze entrées au glossaire ; `play <camp> <action[,action,…]>` |
| `planning-artifacts/EPIC-02-regles-de-partie.md` | « constat d'échec » → « échec annoncé » |
| `implementation-artifacts/STORY-2.3-deplacement-et-attaque.md` | La story, ses cinq décisions du jour, mise au niveau de la relecture, ✅ DONE avec elle |

**Dans l'arbre de travail sans être de cette story :** tout ce que la 2.2 a laissé non commité *(la 2.1 et la 2.2 sont ✅ DONE, rien n'a été commité depuis)*.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **609 tests, 0 échec**, 19 fichiers — 563 à la clôture de la 2.2, soit **+46** |
| `npm run coverage` | **100 %** — 878/878 instructions, 497/497 branches, 158/158 fonctions, 794/794 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 46 : `activation.test.ts` +36 · `notation.test.ts` +4 · `board-views.test.ts` +2 · `documented-errors.test.ts` +4.

*Avant relecture : 605 tests ; couverture et types inchangés.*

## Les 8 défauts de la relecture, et ce que j'en ai fait

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 | Retirer `.minus(blocksMovement)` des cases voisines ne rougissait rien : un pas sur une case voisine prise ou barrée aurait fait lever `play` | Test `is refused onto a neighbour that is taken or barred — refused, never thrown` : ami, ennemi, sol muré, forteresse adverse, marais occupé — `outOfReach` et la même partie ; le héros aussi |
| 2 | Après une attaque, `activations` n'était jamais relu dans l'état | Relu après le coup qui tue *(2)* et après le coup encaissé par l'armure *(2)* ; `movedThisTurn` relu vide après une frappe |
| 3 | `attack → move` de la même unité jamais joué | Le test « lets it strike after walking, walk after striking, and strike twice » joue les trois ; `movedThisTurn` vaut `['pike']` après |
| 4 | « Chaque étape a son test » : vrai pour trois paires de `move`, faux pour `attack`, la phase avant le camp, le prix avant la case | Trois tests de plus : la phase après le camp pour `move` et `attack` ; la case avant le prix *(deux cas)* ; la chaîne complète d'`attack`, cinq paires. **Décidé : la portée avant la règle** — un minion qui vise le héros hors de portée reçoit `outOfReach`, comme le héros qui vise une case contrôlée trop loin. Écrit dans la story |
| 5 | L'exemple de la story ne tournait pas *(pas de héros du haut, roi sans `/move-1`)* | Réécrit avec la position complète, rejoué par la commande ; la story donne la ligne à taper |
| 6 | `activationSpent` au singulier à trois endroits de la story | Corrigé |
| 7 | `moved` nommait l'événement et la liste | La liste s'appelle **`movedThisTurn`** — `match.ts`, `turn.ts`, `activation.ts`, les tests, la story, le glossaire |
| 8 | `Docs/commandes.md` : « deux si la case coûte plus » | « autant que le prix contient de fois la vitesse, arrondi au-dessus » |

**Les neuf modifications passées inaperçues, rejouées sur les tests corrigés** *(fichiers remis à l'identique, vérifié par `diff`)* :

| Modification | Avant | Après |
|---|---|---|
| cases voisines sans `.minus(blocksMovement)` | 0 | **1** |
| armure : l'activation pas retirée de l'état | 0 | **1** |
| tuer : l'activation pas retirée de l'état | 1, script seulement | **2**, dont le moteur |
| l'attaque inscrit l'unité dans `movedThisTurn` | 0 | **2** |
| la phase avant le camp pour `move`/`attack` | 0 | **1** |
| le prix avant la case | 0 | **1** |
| `attack` : l'unité avant les activations | 0 | **1** |
| `attack` : la cible avant les activations | 0 | **1** |
| `heroIsNotATarget` avant la portée | 0 | **1** |

## Les mutations du critère de fin, rejouées

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets les fichiers à l'identique *(vérifié par `diff`)*.

| Mutation | Tests qui tombent |
|---|---|
| `escapesOf` et `reachableFrom` échangés dans `move` | 4 |
| Un refus coûte une activation *(décrémenter avant de vérifier)* | 3 |
| `notEnoughActivations` oublié à zéro, dans `move` | 1 — le test de l'ordre des refus |
| `notEnoughActivations` oublié pour la case chère | 2 |
| `notEnoughActivations` oublié à zéro, dans `attack` | 1 |
| `alreadyMoved` oublié | 2 |
| `moved` jamais vidé au début du tour | 2 |
| `moved` jamais écrit | 2 |
| Un minion peut tuer le héros | 1 |
| La partie continue sans héros | 2 |
| Le tueur prend la case de sa victime | 10, dans 3 fichiers |
| Un point d'armure ignoré · l'armure ignorée | 2 · 3 |
| Un chemin étalé sur deux activations *(le sprint)* | 3 |
| Toute unité frappe aussi ses voisines | 1 |
| Une case chère coûte une activation | 4 |

Quinze mutations, quinze tuées.

## Mes écarts par rapport à la story

1. **Un fichier de plus, `activation.ts`.** La story disait « tout dans `packages/engine/src/match/` » sans nommer le fichier. `play.ts` reste la porte ; ce qu'une activation achète vit à côté de `turn.ts`, avec son test.
2. **Le titre d'un test corrigé après coup** : *« reaches no further than his neighbours, whatever else is written on him »* — rien d'autre n'était écrit sur le héros. Le titre dit maintenant ce que le corps prouve.
3. **Une ligne de la story réécrite** : le tableau des tests disait *« un marais qui coûte 2 arrête une vitesse 1 »*, écrit avant la règle de la case chère. Une vitesse 1 entre dans un marais voisin pour deux activations ; la ligne le dit.
4. **`notYourUnit` ne nomme pas la case** dans sa phrase : `refused move e2 e4 by lower: no unit of lower there`. La case est déjà dans `describe`, avant les deux-points.
5. **La phase et le camp restent dans `play.ts`**, pas dans `activation.ts` : ce sont les vérifications communes à toute action, et l'ordre voulu — camp, phase, puis le reste — se lit à un seul endroit.
6. **« Chaque étape a son test »** était faux à l'écriture de ce compte rendu *(défaut 4)*. C'est vrai maintenant, paire par paire, et la story dit lesquelles.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board play lower consecrate:white,move:c2:c3,attack:c3:c4 "…"` — la sortie documentée, à l'octet près : le piquier passe en c3, l'orc de c4 disparaît, **le piquier est toujours en c3** dans l'état d'après, `activations 0`. Code 0.
- `endTurn` seul sur une partie neuve : refusé `lower still has a crystal to consecrate`, état d'après identique. Code 0.
- Les 34 lignes du tableau des erreurs rejouées par `documented-errors.test.ts`.
- `grep` des mots interdits et du « fuite » nu sur la story, `Docs/commandes.md`, `Docs/PRD.md`, `Docs/classes.md`, le glossaire : rien.

## Ce sur quoi je demande au relecteur d'insister

- **La règle de la case chère** est la mienne, dérivée de deux décisions de l'utilisateur *(le héros entre dans un marais ; pas de second déplacement)*. Elle est écrite dans la story, le PRD §8.2 et l'en-tête d'`activation.ts`. Son test le plus important : *« costs a speed-2 unit one activation — but never marsh AND a bare square in one go »*, où les trois approches de c4 sont des marais. Le premier essai de ce test était faux — le piquier contournait en diagonale —, je l'ai corrigé ; le relecteur devrait vérifier qu'il n'y a plus de chemin à 2 points que j'aurais manqué.
- **`escapesOf` ne regarde pas le coût**, et `move` du héros lui ajoute le coût après coup. Cohérent tant qu'aucun terrain ne coûte plus que ce que le héros peut payer en un tour ; noté dans la story pour la 2.6.
- **Un héros qui porterait une portée écrite** contrôlerait des cases *(via `controlOf`)* mais ne frapperait que ses voisines. La story dit qu'il ne porte pas de portée ; rien ne l'interdit dans la notation. À trancher si ça gêne.
- **Le trait du Chasseur** est marqué « à revoir » dans le PRD et `Docs/classes.md`, sans remplaçant : ce n'est pas à moi de l'inventer.

## Ce qui n'a pas été fait

- **Rien ne regarde l'échec après un coup** — ni le mat, ni la mort en fin de tour : story 2.6.
- **Donner de l'armure**, et son plafond de 2 : Epic 3. Ici on la porte et on la perd.
- **L'unité inerte, la créature qui vient d'arriver** : avec les objets de case et l'invocation.
- **Les traits de classe** : story 2.5, des crochets sur `move`.
- **La montagne** : notée au PRD §3.1, story à part.
- **Rien n'est commité.** Aucune demande.
