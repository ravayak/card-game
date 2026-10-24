# Review — STORY 3.8.4 : Chaque commande `match` nomme sa partie

*Relu le 2026-10-21.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-10-24

Les **trois majeurs et les cinq mineurs** sont traités, aucun écarté. M1 et M2 l'ont été le 2026-10-22, avec leurs tests. Le dernier ouvert était **m8**, laissé en attente d'un arbitrage : ce n'en était pas un, c'était un défaut — un `at` dont le coup est refusé créait une partie ne contenant que le refus. `playOn` dit désormais si la partie a pris quelque chose ; sinon rien n'est écrit. Ligne cassée : **1 rouge, le test neuf**.

⚠️ **Et cette correction a découvert trois faux tests** dans `scripts/replay.test.ts` : les trois qui prouvaient que `at` dérive **dérivaient avec un coup refusé**, et ne lisaient que la forme du journal. Corrigés, détaillés dans le compte rendu.

**Avant** : 1900 tests · 100 %. **Après** : **1901 tests · 44 fichiers · 0 échec · 100 % — 3336 · 2335 · 490 · 2866** · les deux `typecheck` à 0 · `check-cards` propre.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Tout ce que la story promet est livré et marche à la main : une commande sans identifiant est refusée, `at <n>` crée une partie dérivée sans toucher l'originale, et un rejeu en cours ne change plus rien à l'endroit où `match` joue. Deux réserves : la règle *« le coup va dans la partie nommée, même si une autre est plus récente »* n'est tenue par aucun test qui la vise, et un coup peut encore être écrit dans **une autre** partie que celle qu'on a nommée, quand le nom du dossier et l'`id` écrit dans son `match.json` diffèrent.

## Les mesures

Prises le 2026-10-21 sur l'arbre de travail, sans rien modifier.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | 44 fichiers, **1 897 tests**, tous verts — conforme au compte rendu |
| `npm run coverage` | **100 %** — 3 330 / 3 330 instructions, 2 331 / 2 331 branches, 488 / 488 fonctions, 2 861 / 2 861 lignes — conforme |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| les commandes de la story, jouées à la main | dans un dossier temporaire avec un lien vers `simulation/`, supprimé ensuite — voir ci-dessous |

**Ce que j'ai joué à la main**, avec `scripts/match.ts` et `scripts/replay.ts` :

- `show board`, `lower endTurn` et une commande vide, sans identifiant → refusés, code de sortie 1, avec le message documenté ;
- `nowhere show board` → `there is no match called nowhere: look in matches/`, code 1 ;
- `<A>` suivi de rien → `<A> what? show, or a camp followed by deck, where or an action`, code 1 ;
- `<A> at 3 lower move:c2:c3` sur une partie de 4 coups → nouvelle partie de 4 lignes, `derivedFrom: { atMove: 3 }` ; **le `match.json` de A est identique à l'octet près** (`cmp`) ;
- **le scénario de l'ancien défaut** : `replay --from A`, `replay next`, `start` (partie B), `B lower consecrate:white` → B a 1 coup, A garde ses 4 coups ;
- jouer sur A, la plus ancienne, alors que B est plus récente et qu'un rejeu est ouvert sur A au coup 1 → le coup va dans A, B ne bouge pas ;
- une partie finie : `lower endTurn` → `refused endTurn by lower: the match is over` (décision 2 de la story) ;
- les exemples de `Docs/commandes/match.md` rejoués dans l'ordre (`start … upper`, `deck`, `show board`, `show board lower`, `show deck lower`, `lower where snare`, `upper consecrate:white`, `upper move:e8:e7,endTurn`, `at 0 show board`, le piège en c3, `where force-wall` et `where force-wall e1`, le mat du coin) → sorties identiques à celles écrites ;
- le guide de `Docs/moteur/simulation.md` (`where force-wall`, `where force-wall c4`) → identique.

**Les lignes cassées exprès**, sur une copie du dépôt (jamais sur le dépôt), en relevant les tests qui échouent parmi `saved-match.test.ts`, `replay.test.ts` et `documented-errors.test.ts` :

| Ce que j'ai cassé | Tests en échec | Lesquels |
|---|---|---|
| la garde des lignes écrites à l'ancienne → `if (false)` | 5 *(le compte rendu en annonce 2)* | les deux lignes du tableau d'erreurs, *« refuses every line before a saved exists »*, *« refuses a line written the old way »*, *« exits 1 and says so when the line names no match »* |
| `slice(0, upTo)` retiré | 3 | les deux tests de dérivation, et *« plays a match, replays it in both directions, and derives from the middle »* |
| la garde de `deck` avec `at` → `if (false)` | 2 | la ligne du tableau d'erreurs, et *« refuses a move it does not hold, and a deck given after the first move »* |
| `upTo <= last` → `upTo < last` | 1 | *« plays at the end when `at` names the last move »* |
| `where` lit à la fin au lieu de `at` | 1 | *« answers `where` at that move »* |
| `show` lit à la fin au lieu de `at` | 1 | *« shows and asks `where` at that move »* |
| sans `at`, `upTo` vaut 0 | 37 | — |
| `scripts/match.ts` lit le dossier où `replay.json` est posé, quel que soit l'identifiant | 2 | *« plays on the match it is told, whatever a replay is showing »* — **le bon test** — et un autre |
| `scripts/match.ts` lit **la partie la plus récente**, quel que soit l'identifiant | **1** | *« plays on, start included, when a cursor names a match that is gone »* — **un test qui parle d'autre chose** (constat 1) |

Le compilateur n'a signalé aucune de ces modifications : ce sont les tests, et eux seuls, qui s'en sont aperçus.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm run match -- show board` sans identifiant est refusé, avec un message clair | ✅ | joué : `name the match first, as in <match> show … — start prints its name`, code 1 |
| Le scénario de l'ancien défaut, rejoué à la main, met le coup dans la bonne partie | ✅ | joué par moi (B a 1 coup, A inchangée). Le compte rendu, lui, ne dit pas l'avoir rejoué à la main (constat 5) |
| `npm test`, `npm run coverage` (100 %), `npm run typecheck` passent | ✅ | mesures ci-dessus |
| Le compte rendu `HANDOVER-STORY-3.8.4.md` est écrit | ✅ | présent, statut 🔨 EN COURS |

**Les six tests attendus par la story :**

| La règle | Écrit ? | Tient-il vraiment ? |
|---|---|---|
| une commande sans identifiant est refusée | ✅ | oui — 5 tests échouent quand on casse la garde |
| un identifiant inconnu est refusé | ✅ | oui — le message est vérifié mot pour mot, en direct et en lançant la commande |
| le coup va dans la partie nommée, même si une autre est plus récente | ⚠️ | **non** — constat 1 |
| un rejeu en cours ne change pas la partie où l'on joue | ✅ | oui — *« plays on the match it is told, whatever a replay is showing »* échoue quand `match.ts` relit `replay.json` |
| l'ancien défaut : reprise, `start`, un coup sur la nouvelle partie | ✅ | même test, seconde moitié |
| `at 3` crée une partie dérivée des trois premiers coups | ✅ | oui — 3 tests échouent quand on retire `slice` |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `scripts/saved-match.test.ts:948-967` | **La règle « la partie nommée, même si une autre est plus récente » n'est tenue par aucun test qui la vise.** Le test *« plays on the match it names, even an older one »* appelle ses parties `older`, `newest` et `middle`. Rangées par nom — c'est ainsi que l'ancienne règle trouvait « la plus récente » —, **`older` sort en dernier** : une commande qui prendrait la plus récente tomberait sur `older` aussi, et le test passerait. Sa seconde moitié, *« leaves the others alone »*, vérifie qu'un `show` sur `middle` ne renvoie aucune partie, ce qui est vrai de tout `show`. Et aucun test en sous-processus ne joue sur une partie ancienne pendant qu'une plus récente existe. Mesuré : quand `scripts/match.ts` lit la partie la plus récente au lieu de celle nommée, **un seul test échoue, et c'est un test sur un dossier sans journal**, qui l'attrape par hasard | la story demandait ce test précisément, avec la ligne à casser (*« revenir à la plus récente »*). Le jour où ce test sans rapport change, plus rien ne verra la régression que la story corrige |
| 2 | 🟠 majeur | `scripts/match.ts:42-43` · `scripts/saved-match.ts:1150-1160` | **Le coup peut aller dans une autre partie que celle qu'on a nommée.** `match` lit `matches/<nom tapé>/match.json`, mais écrit dans `matches/<id écrit dans ce fichier>/` (`done.match.id`). Rien ne vérifie que les deux sont égaux. Reproduit : `cp -r matches/B matches/copyB`, puis `match -- copyB upper endTurn` → **B prend le coup, copyB ne bouge pas**, sans un mot. `derivedFrom.id` porte aussi l'`id` du fichier, pas le nom tapé. Aucun test ne couvre ce cas | c'est exactement le défaut que la story ferme — *« on joue sur la mauvaise partie »* — par une autre porte. Et `Docs/moteur/simulation.md:314` conseille désormais : *« Une partie copiée d'ailleurs se reprend de la même façon, une fois son dossier mis dans `matches/` »* : dès qu'on renomme le dossier copié, le coup part ailleurs |
| 3 | 🟠 majeur | `Docs/commandes.md` (supprimé) · `Docs/commandes/` (10 fichiers) · `scripts/documented-errors.test.ts:76-93` · `vitest.config.ts` · `scripts/board-views.ts` · `scripts/show-board.ts` · `.claude/agents/story-reviewer.md` · `.claude/rules/build-test-dev-commands.md` · `.claude/rules/doc-du-moteur.md` | **Un troisième chantier dans l'arbre de travail, déclaré par aucune des deux stories** : le découpage de `Docs/commandes.md` (2 194 lignes supprimées) en un dossier `Docs/commandes/`, avec la liste `DOCS` et le titre `HEADING` de `documented-errors.test.ts`, et les renvois de quatre fichiers. La story 3.8.4 suppose que `Docs/commandes/match.md` existe déjà ; son compte rendu ne décrit, pour `documented-errors.test.ts`, que l'identifiant et les deux comptes. `HANDOVER-STORY-3.12.md:40` dit encore avoir modifié `Docs/commandes.md`, qui n'existe plus. La règle neuve *« Un agent ne laisse aucune partie dans `matches/` »* de `build-test-dev-commands.md` n'est revendiquée par personne non plus | on ne peut pas faire un commit par story : `documented-errors.test.ts` porte à la fois le découpage et la 3.8.4, et `saved-match.ts` / `saved-match.test.ts` portent à la fois la 3.8.4 et la 3.12 (`groundWords`, ligne 396 ; le test *« says what a terrain pays THE CAMP »*). Le découpage, lui, n'a ni story ni compte rendu à confronter |
| 4 | 🟡 mineur | `HANDOVER-STORY-3.8.4.md` §« Ce que chaque règle neuve a pour la tenir » | La garde des lignes écrites à l'ancienne est annoncée tenue par **2** tests ; j'en mesure **5**. L'écart va dans le bon sens, mais le chiffre n'a pas été repris après les derniers ajouts | un compte rendu dont un chiffre est faux fait douter des autres — et ici, les autres sont justes |
| 5 | 🟡 mineur | `HANDOVER-STORY-3.8.4.md` §« Ce que j'ai vérifié à la main » | Le critère de fin *« le scénario de l'ancien défaut, rejoué à la main »* n'apparaît pas dans la liste de ce qui a été vérifié à la main. Il est tenu par un test en sous-processus, et je l'ai rejoué : il tient | le critère est tenu, mais le compte rendu ne le dit pas |
| 6 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:20` | Le tableau résumé décrit encore l'ancienne commande : *« garde une partie entre deux appels »*, *« six verbes »*, `show`, `<camp> deck`, `<camp> <action>` sans identifiant, et pas de `at` | c'est le tableau que lit d'abord un agent : il y apprend à taper des commandes qui sont désormais refusées |
| 7 | 🟡 mineur | `Docs/moteur/simulation.md:126` · `:120-123` | Ligne 126 : *« Plusieurs d'un trait, avec des virgules : `lower consecrate:white,endTurn` »*, sans identifiant. Lignes 120-123, rejouées dans l'ordre du guide : `move:c4:c5` est refusé (`out of reach`) et `playCard:snare:b2` aussi (`those crystals do not pay for it`). Ces deux refus **existaient avant cette story**, mais le compte rendu dit avoir obtenu l'identifiant *« en rejouant le guide »* | un lecteur qui suit le guide lettre à lettre prend deux refus dès le §3 |
| 8 | 🟡 mineur | `scripts/saved-match.ts:665-676` | Un `at` sur un coup que le moteur refuse crée quand même une partie dérivée, qui ne contient que le refus. Reproduit : `<A> at 3 lower move:c2:c3` alors que c'est au camp haut de jouer → `refused … it is not lower to play`, et un nouveau dossier dans `matches/`. Le comportement date de la 3.8.2 (un refus est gardé dans le journal, c'est documenté), mais `at` se tape à l'aveugle, sans voir le plateau à ce coup-là | une faute de frappe laisse une partie de plus dans `matches/` |

**Une observation, pas un constat.** Le dossier `matches/` du dépôt contient une partie, `2026-10-21T15-58-46-707Z` : `start-from checkmate-in-the-corner`, aucun coup joué, créée à 17 h 58 heure locale. Elle était là avant ma relecture, et je n'y ai pas touché. Je ne sais pas qui l'a créée ; le compte rendu affirme que rien n'a été écrit dans `matches/`. À vérifier par l'utilisateur.

## Ce qui est bien fait

- `scripts/match.ts` ne porte plus aucune décision : il donne un lecteur à `answer()` et écrit ce qu'on lui rend. La règle *« `match` ne lit pas le rejeu »* tient donc **par construction** : `Context` n'a plus de champ par lequel un rejeu pourrait entrer.
- `logOf` sert maintenant aux deux commandes : un nom inconnu reçoit la même phrase dans `match` et dans `replay`.
- Le refus d'une ligne écrite à l'ancienne dit quoi faire (*« name the match first … start prints its name »*), au lieu du vrai mais inutile *« there is no match called lower »*. L'écart est déclaré, avec sa raison.
- Chaque nouvelle phrase d'erreur est dans le tableau de `Docs/commandes/match.md`, et `documented-errors.test.ts` la vérifie mot pour mot.
- Le compte rendu signale lui-même que le helper `session` ajoute l'identifiant tout seul, et demande si les autres tests suffisent. C'est en suivant cette question que le constat 1 a été trouvé.

## Ce que je recommande

1. **Constat 2** — dans `logOf`, refuser un journal dont l'`id` ne correspond pas au nom tapé, en le disant (*« matches/copyB/match.json says it is B »*), ou bien écrire là où on a lu. Ajouter un test qui renomme un dossier et vérifie que la partie d'origine ne bouge pas.
2. **Constat 1** — réécrire le test en sous-processus que la story demande : deux parties, on joue sur **la plus ancienne par le nom**, elle gagne un coup, l'autre reste identique à l'octet près. Puis casser `scripts/match.ts` pour qu'il lise la plus récente, et vérifier que **ce test-là** échoue. Dans le test direct, renommer les parties pour que l'ancienne soit vraiment la première par ordre alphabétique.
3. **Constat 3** — déclarer le découpage de `Docs/commandes/` quelque part (sa propre story, ou un écart écrit dans l'une des deux), corriger `HANDOVER-STORY-3.12.md:40`, et prévoir comment séparer les commits de `saved-match.ts`, `saved-match.test.ts` et `documented-errors.test.ts`.
4. **Constats 6 et 7** — mettre à jour le tableau de `.claude/rules/build-test-dev-commands.md:20` et la ligne 126 de `Docs/moteur/simulation.md` ; rendre jouables, ou présenter comme des refus, les deux coups du §3 du guide.
5. **Constats 4 et 5** — corriger le chiffre « 2 » du compte rendu, et ajouter le scénario de l'ancien défaut à ce qui a été vérifié.
6. **Constat 8** — à trancher par l'utilisateur : une dérivation dont le seul coup est refusé doit-elle quand même créer une partie ?
