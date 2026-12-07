# HANDOVER · STORY 3.8.4 — Chaque commande `match` nomme sa partie

## Statut : ✅ **DONE** — relecture close le 2026-10-24, tous les constats traités

## En une phrase

Toute commande `npm run match`, sauf `start` et `start-from`, commence par l'identifiant de la partie ; `match` ne lit plus jamais le rejeu en cours ; `at <coup>` crée une partie dérivée.

## Les fichiers livrés

| Fichier | Ce qui change |
|---|---|
| `scripts/saved-match.ts` | `answer()` lit l'identifiant en premier, puis `at <coup>` facultatif. `Context` perd `open` et `cursor`, gagne `read`. `Answer` perd `cursor`. Supprimés : `newestOf`, `lineFallsOn`, `at()`, `open()`. Ajouté : `movesKept()`. `logOf()` prend un lecteur, et sert aux deux commandes |
| `scripts/match.ts` | ne liste plus les dossiers, ne lit ni n'écrit plus `replay.json` ; donne `read` à `answer()` |
| `scripts/saved-match.test.ts` | le helper `session` préfixe l'identifiant ; nouveau bloc « every line names its match » ; les tests de `newestOf` et `lineFallsOn` retirés ; les tests en sous-processus passent l'identifiant |
| `scripts/replay.test.ts` | la dérivation passe par `at` ; nouveaux tests : `at` sur `show` et `where`, les bornes de `at`, `deck` refusé avec `at`, et le défaut du 2026-10-21 rejoué en sous-processus |
| `scripts/documented-errors.test.ts` | lit les lignes `match` avec l'identifiant `2026-10-21T15-49-58-118Z` ; `SENTENCES_WATCHED` 57 → 60, `ROWS_WRITTEN_DOWN` 79 → 84 |
| `Docs/commandes/match.md` | tableau, exemples et messages d'erreur avec l'identifiant ; « Reprendre une partie inachevée » et « Repartir d'un coup plus ancien — `at` » remplacent l'ancienne règle implicite et le défaut connu |
| `Docs/commandes/replay.md` | « `replay` ne joue jamais » ; « Les parties dérivées » passe par `at` |
| `Docs/moteur/simulation.md` | chaque commande `match` porte l'identifiant `2026-10-21T16-14-12-268Z`, obtenu en rejouant le guide |

## Les mesures

Prises après la dernière modification du code, le 2026-10-21 :

| Commande | Résultat |
|---|---|
| `npm test` | 1 900 tests, tous verts *(remesuré le 2026-10-22, après les corrections de la relecture)* |
| `npm run coverage` | 100 % — 3 331 instructions, 2 331 branches, 489 fonctions, 2 862 lignes |
| `npm run typecheck` | aucune erreur |
| `npm run typecheck:engine` | aucune erreur |

## Les écarts par rapport à la story

- **Deux messages de plus que prévu.** La story ne parlait que de l'identifiant manquant et de l'identifiant inconnu. Il en faut aussi pour `<partie>` suivi de rien, pour `at` mal écrit, et pour `deck` avec `at`. Une ligne écrite à l'ancienne (`lower …`, `show …`) reçoit un message à elle, `name the match first, …`, au lieu de « there is no match called lower », qui serait exact mais inutile.
- **`at` marche aussi avec `show` et `where`**, pour regarder un coup ancien sans rien jouer. La story ne le demandait pas ; c'est la même lecture que pour une action, et le refuser aurait demandé une règle de plus.

## Ce que chaque règle neuve a pour la tenir

Chaque ligne a été cassée exprès ; voici combien de tests ont alors échoué, parmi `saved-match.test.ts`, `replay.test.ts` et `documented-errors.test.ts`.

| La règle | La ligne cassée | Tests en échec |
|---|---|---|
| une ligne écrite à l'ancienne est refusée | la garde `first === SHOW \|\| side` remplacée par `false` | 5 *(« 2 » à la première version de ce compte rendu : chiffre pris avant les derniers tests, relevé par la relecture)* |
| `deck` refuse `at` | sa garde remplacée par `false` | 1 |
| `at` ne dépasse pas le dernier coup | `<=` remplacé par `<` | 1 |
| la partie dérivée garde exactement les coups jusqu'à `at` | `slice(0, upTo)` retiré | 3 |
| sans `at`, la ligne tombe à la fin | `upTo` par défaut mis à 0 | 1 |
| `show` lit au coup de `at` | `upTo` remplacé par le nombre de coups | 1 |
| `where` lit au coup de `at` | idem | **0 au premier essai** → test ajouté (*« answers `where` at that move »*), qui échoue alors |

La règle « `match` ne lit pas le rejeu » vit dans `scripts/match.ts`, qui n'est pas mesuré. Elle est tenue par le test en sous-processus *« plays on the match it is told, whatever a replay is showing »*, qui rejoue le défaut du 2026-10-21 : reprise par `replay`, puis `start`, puis un coup sur la nouvelle partie.

## Ce que j'ai vérifié à la main

Dans un dossier temporaire, avec un lien vers `simulation/` — rien n'a été écrit dans `matches/` du dépôt :

- la chaîne d'exemples de `Docs/commandes/match.md` : `start … upper`, `deck`, `show board lower`, `show deck lower`, `upper consecrate:white`, `upper move:e8:e7,endTurn` — sorties identiques à celles documentées ;
- `at 1 show board` puis `at 1 upper endTurn` : la seconde affiche `derives at move 1 — the new match is …` ;
- `npm run match -- show board` sans identifiant : refusé, code 1 ;
- la partie du guide `Docs/moteur/simulation.md`, avec `where force-wall` et `where force-wall c4` : sorties identiques ;
- **le scénario de l'ancien défaut** (2026-10-22) : partie A, `replay --from A`, `replay end`, un coup sur A ; puis `start` d'une partie B, et un coup sur B. Chacune a un coup : le coup de B est allé dans B.

## Les corrections de la relecture — 2026-10-22

| Constat | Ce qui a été fait |
|---|---|
| **M1** — aucun test ne visait « la partie nommée, même si une plus récente existe » | test direct renommé (`2026-10-01…` est le plus ancien et le premier par ordre) ; nouveau test en sous-processus *« plays on the match named, while a newer one exists »*. `scripts/match.ts` cassé pour lire la plus récente : **ce test-là** échoue |
| **M2** — un coup sur une copie partait dans l'original | `logIn()` donne à la partie le nom du dossier lu, quel que soit l'`id` écrit dedans ; vaut aussi pour `derivedFrom` et pour `replay`. Deux tests, *« writes the move under the name typed »* et *« writes into the folder named, even when its log was copied »*. L'ancienne ligne remise : les deux échouent |
| **M3** — le découpage de `Docs/commandes/` n'était déclaré nulle part | déclaré ci-dessous, §« Un autre chantier dans le même arbre » ; `HANDOVER-STORY-3.12.md` corrigé |
| m4 — « 2 » tests au lieu de 5 | corrigé plus haut |
| m5 — l'ancien défaut absent de la vérification à la main | rejoué le 2026-10-22, ajouté plus haut |
| m6 — le résumé de `.claude/rules/build-test-dev-commands.md` décrivait l'ancienne commande | réécrit avec l'identifiant et `at` |
| m7 — `simulation.md` : une ligne sans identifiant, deux coups refusés au §3 | l'identifiant est ajouté ; le §3 joue `consecrate`, `move:e1:e2`, `endTurn`, trois coups acceptés, rejoués ; `playCard:snare:b2` est expliqué au lieu d'être joué, le Piège coûtant deux cristaux blancs |
| m8 — un `at` dont le coup est refusé crée quand même une partie | **corrigé le 2026-10-24.** Ce n'était pas une décision mais un défaut : `at` se tape sans voir le plateau, donc on se trompe souvent, et une partie qui ne contient qu'un refus est du déchet dans `matches/`. `playOn` dit désormais si la partie a pris quelque chose (`took`) ; sinon rien n'est écrit et la commande répond `derives nothing at move <n>: the move was refused`. Un test, *« derives no match at all when the move after `at` is refused »*, avec son **cas témoin** — le même `at` avec un coup accepté dérive bien. Ligne cassée : **1 rouge, ce test-là**. `Docs/commandes/match.md` le dit |

### ⚠️ Ce que la correction de m8 a découvert — **trois tests qui ne prouvaient pas ce qu'ils annonçaient**

Empêcher un coup refusé de dériver a fait rougir **trois tests de `scripts/replay.test.ts`** — ceux-là mêmes qui prouvaient que `at` dérive bien. Tous les trois dérivaient avec `upper consecrate:black`, **que le moteur refuse** à cet endroit : la couleur est déjà consacrée.

Ils passaient parce qu'ils lisaient la **forme du journal** — la bonne longueur, le bon `derivedFrom`, l'origine intacte — et **jamais que le coup avait eu lieu**. C'est exactement l'« assertion qui regarde à côté » de [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md), et la couverture à 100 % ne pouvait pas la voir.

| Le test | Ce qu'il dérivait | Ce qu'il dérive maintenant |
|---|---|---|
| *« leaves the log alone and writes a new one »* | `at 3 upper consecrate:black` — refusé | `at 3 upper endTurn` |
| *« writes WHERE it diverged »* | le même coup refusé à `at` 0, 1, 3 et 4 — **quatre** parties ne contenant qu'un refus | un coup accepté **à chaque place**, un par `at` |
| *« the whole case, the way the story writes it »* | le même, en sous-processus | `at 3 upper endTurn` |

**Aucun des trois n'avait jamais prouvé qu'une dérivation joue le coup.** Ils le prouvent maintenant.

## Un autre chantier dans le même arbre

**Le découpage de `Docs/commandes.md` en dossier `Docs/commandes/`** a été demandé directement par l'utilisateur le 2026-10-21, avant cette story, sans story à lui : un fichier par commande, la langue reprise, chaque exemple rejoué. Il comprend aussi `scripts/documented-errors.test.ts` (la liste `DOCS` et le titre `HEADING`), les renvois de `vitest.config.ts`, `scripts/board-views.ts`, `scripts/show-board.ts`, `.claude/agents/story-reviewer.md`, `.claude/rules/doc-du-moteur.md`, et la règle *« Un agent ne laisse aucune partie dans `matches/` »* de `.claude/rules/build-test-dev-commands.md`.

**Pour committer par chantier**, dans cet ordre :

1. le découpage — `Docs/commandes/`, la suppression de `Docs/commandes.md`, les renvois, et dans `documented-errors.test.ts` les seules lignes `DOCS` / `HEADING` ;
2. la story 3.12 ;
3. la story 3.8.4 — le reste de `documented-errors.test.ts`, et dans `saved-match.ts` / `saved-match.test.ts` tout sauf `groundWords` et le test *« says what a terrain pays THE CAMP »*, qui sont à la 3.12.

`saved-match.ts`, `saved-match.test.ts` et `documented-errors.test.ts` se partagent donc entre deux commits : ils se stagent morceau par morceau.

## Ce sur quoi insister

- **Le helper `session` de `saved-match.test.ts` ajoute l'identifiant tout seul.** Les tests qui l'utilisent ne prouvent donc rien sur le nommage ; ce sont les tests du bloc *« every line names its match »* et ceux en sous-processus qui le prouvent. Vérifier qu'ils suffisent.
- **`openCursor` et `atOf` restent** : `replay` s'en sert toujours. `match` n'importe plus aucun des deux.
- **`Docs/moteur/simulation.md`** n'a été mis à jour que pour les commandes, pas réécrit : il garde des tournures antérieures à la réécriture de `Docs/commandes/` (« la table de jeu », « curseur », « appel » aux lignes 270, 292, 334, 361, 368).

## Ce qui n'a pas été fait

- **Retirer `play` et `setup` de `show-board`** : décidé le 2026-10-21, hors de cette story.
- Pas de changement de version : tout est dans `scripts/` et `Docs/`.
