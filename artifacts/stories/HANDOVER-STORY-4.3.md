# Compte rendu — Story 4.3, tout en base

## Statut : ✅ **DONE** — livré le 2026-12-01, relu en cinq passes et **clos par la relecture le 2026-12-02**. Trois mineurs de documentation restent à reprendre dans le commit, nommés aux constats de la passe 5 de [`REVIEW-STORY-4.3.md`](REVIEW-STORY-4.3.md)

## En une phrase

Les parties, les débuts de partie et les parties de démonstration vivent **en base, et seulement là** ; le support fichier a disparu du code, de l'écran et des deux commandes ; et les tests parlent à la vraie base.

## Les quatre décisions, et ce qu'elles ont donné

| | Ce qui a été décidé | Ce qui a été fait |
|---|---|---|
| **A** | les débuts de partie vont en base | table `match_start`, porte `StartStore`, et la page les lit de là |
| **B** | les deux parties du 3 novembre : les supprimer | mises à la corbeille du bureau — **récupérables**, pas effacées pour de bon |
| **C** | garder `local` et `prod` | gardés. Et la clé d'une partie est devenue **le couple `(id, scope)`** : sans ça, la même partie de démonstration ne pouvait pas exister dans les deux |
| **D** | les tests parlent à la vraie base | `vitest.setup.ts` leur donne les variables ; `npm test` demande `supabase start` |

### La mesure que je devais sur la décision D

| | |
|---|---|
| avant | **70 s** |
| après | **55 s** |

Plus **rapide**, pas plus lent. Deux raisons : les conteneurs tournaient déjà — l'utilisateur l'avait dit —, et surtout les tests n'écrivent plus des centaines de fichiers sur le disque.

## Ce qui a été construit

| | |
|---|---|
| `supabase/migrations/…_match.sql` | table `match_start` ; colonne `match.shipped` ; **un déclencheur qui refuse** qu'on joue sur une partie livrée ; clé primaire `(id, scope)` |
| `supabase/tests/match.test.sql` | **78 tests pgTAP**, dont le refus de jouer sur une partie livrée, avec son cas témoin |
| `packages/simulation/src/seed.ts` | ce que le seed écrit, et l'identifiant calculé d'une partie livrée |
| `packages/simulation/src/start-store.ts` | la porte des débuts de partie — base et mémoire |
| `packages/simulation/src/db.testing.ts` | de quoi faire parler un test à la vraie base, **sans effacer ce qu'il n'a pas écrit** |
| `scripts/db-seed.ts` | `npm run db:seed -- --scope local`, lancée par `db:reset` |
| `apps/web`, `scripts/match.ts`, `scripts/replay.ts` | plus de `--store`, plus de fichier de partie |

## Les mesures — **à la livraison du 2026-12-01**

> ⚠️ **Périmées depuis.** Les mesures qui valent sont celles de la passe 1 de la relecture, plus bas : neuf tests ont disparu avec le code mort du constat 8, et `supabase test db` en compte trois de plus.

| | |
|---|---|
| `npm test` | **81 fichiers, 2662 tests**, en 55 s |
| `npm run coverage` | **100 %** — 4508 instructions, 3090 branches, 813 fonctions, 3813 lignes |
| `npm run typecheck` · `typecheck:engine` | zéro erreur |
| `supabase test db` | **78 tests, PASS** |
| ce que la suite laisse en base | **rien** : zéro partie après un `npm test` complet, mesuré |

## Ce que j'ai vérifié moi-même, et comment — **le 2026-12-01**

> ⚠️ **`CARD_SIMULATION` ne protège rien** : c'est le constat 5 de la relecture, et la règle du dépôt est récrite. Le détour n'a servi ici qu'aux fichiers du rejeu ; les parties, elles, étaient bien celles de `--scope local`.

Serveur de développement, base locale remise à neuf et seedée :

| | |
|---|---|
| ce que la page montre | *où* : « the database — local » · **0** partie à soi · **1** démonstration, « le mat du §11 du PRD » · **2** débuts, `armies-deployed` et `checkmate-in-the-corner` — **tous les trois lus en base** |
| une partie entière depuis la page | `start-from checkmate-in-the-corner`, cinq coups, **« the match is over »** |
| ce que la base en garde | 5 lignes tapées, **5 coups** enregistrés |
| le seed relancé deux fois | 2 débuts et 1 démonstration, pas 4 et 2 |

## Trois défauts trouvés en chemin, qui n'étaient pas dans la story

1. **Donner un deck à une partie ne s'écrivait pas.** `keep()` ne réécrivait en base que le nom et les lignes tapées : `<partie> lower deck snare,bolt` répondait « lower got 5 cards », et la commande suivante montrait une main vide. Invisible en fichiers, où le journal entier est réécrit.
2. **Un identifiant qui n'en est pas un faisait répondre Postgres au joueur.** Taper `lower endTurn` sans nommer sa partie donnait *« invalid input syntax for type uuid »*. La porte refuse maintenant sans aller demander.
3. **La même partie de démonstration ne pouvait pas vivre dans les deux environnements.** La clé primaire ignorait `scope`.

## Ce sur quoi je demande au relecteur d'insister

1. **Les tests touchent la vraie base, et une base est partagée.** Chaque test travaille sous un nom tiré au hasard et n'efface que le sien ; les tests du seed, qui effacent **en gros**, vivent dans `prod`. J'ai mesuré qu'un `npm test` complet ne laisse **rien** — mais c'est un équilibre fragile, et il mérite un œil.
2. **Un défaut déclaré, pas corrigé** *(toujours ouvert à la passe 1)* : la ligne `warn` du journal technique — *« la partie n'a pas pu être gardée »* — n'est plus atteinte par aucun test. Ce que j'ai essayé, et ce que ça a donné, est écrit **dans le test retiré**, en toutes lettres. Ce qui resterait à faire : retirer à la clé de service le droit d'écrire, le temps d'une commande. Je ne l'ai pas fait sans demander.
3. **`keep-as` écrit encore un fichier**, dans `packages/simulation/replays/`. C'est voulu : ce fichier est **ce avec quoi on seede**, il se commite, et sans lui un dépôt neuf n'aurait rien à mettre en base. Mais ça veut dire qu'une partie gardée ainsi n'apparaît à l'écran qu'après un `npm run db:seed`, et la story ne le disait pas.
4. **Beaucoup de tests ont été retirés plutôt que récrits** — ceux qui éprouvaient un journal à moitié écrit, un dossier copié, un fichier illisible. Chacun porte à sa place un commentaire qui dit ce qu'il prouvait et où ça se prouve maintenant. Il faut vérifier que je n'ai pas jeté une règle avec son fichier.

## Passe 1 de la relecture — les 15 constats, traités le 2026-12-02

> Les statuts n'ont pas été touchés. Rien n'est stagé, rien n'est commité.

### Les mesures, reprises après les corrections

| | |
|---|---|
| `npm test` | **81 fichiers, 2653 tests**, tout vert, en 56 s |
| `npm run coverage` | **100 %** — 4488 instructions, 3084 branches, 807 fonctions, 3801 lignes |
| `npm run typecheck` · `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | propre |
| `supabase test db` | **81 tests, PASS** |
| ce que la suite laisse en base | **rien** — compté avant et après : 0 partie à soi, 1 partie livrée avec le jeu, 2 débuts, c'est-à-dire exactement ce que le seed écrit |

*(Le compte de tests descend de 2662 à 2653 : neuf tests ont disparu avec le code mort qu'ils tenaient — voir le constat 8.)*

### Ce qui a été corrigé, constat par constat

| | Ce qui a été fait |
|---|---|
| **3** — `--store` documenté 15 fois alors qu'il n'existe plus | L'option est retirée de [`Docs/commandes/match.md`](../../Docs/commandes/match.md), [`replay.md`](../../Docs/commandes/replay.md), [`simulation.md`](../../Docs/commandes/simulation.md), [`README.md`](../../Docs/commandes/README.md) et de l'en-tête de [`scripts/replay.ts`](../../scripts/replay.ts). Les deux sections qui l'expliquaient sont récrites autour de `--scope` seul, et elles disent ce qui a été retiré et pourquoi. **Et les 45 lignes de commande du tableau des refus portent maintenant `--scope local`**, qui est obligatoire : une ligne recopiée sans elle se faisait refuser pour une autre raison que celle qu'elle illustre |
| **4** — les refus envoyaient fouiller `packages/simulation/matches/` | Deux phrases du code nommaient un chemin de fichier : `logIn` et le repli de `textOf`. La première dit maintenant *« the match called x »*, la seconde ne nomme plus rien quand elle ne sait pas où regarder. Les trois lignes du tableau des refus de fichier qui décrivaient du code disparu sont retirées, et celles des débuts de partie suivent la phrase neuve |
| **5** *(bloquant)* — `CARD_SIMULATION` n'isole plus rien | La règle [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) est récrite : il n'y a **pas de bac à sable**, un agent écrit dans les parties de l'utilisateur comme lui, donc **ce qu'il crée, il l'efface**. Elle donne la suite de commandes, dit comment compter ce qui reste en base, et liste les trois seules choses que la variable détourne encore. `Docs/commandes/simulation.md` dit la même chose |
| **8** — du code de production sans aucun appelant | Retirés : `MOVES`, `movesIn`, `moveWritten` *(ils lisaient `moves.jsonl`, qui n'existe plus)*, `checkedToForget` *(une porte devant `rmSync`, et il n'y a plus de `rmSync`)*, `freeName` et `SAME_MILLISECOND`, `positionsNamed`, `replaysNamed`. Chacun laisse à sa place un commentaire qui dit ce qu'il tenait et pourquoi la règle n'a plus besoin de lui. Le repli de `textOf` qui nommait les deux dossiers est parti avec eux |
| **1** *(bloquant)* — `npm run db:test` rouge sur une base seedée | Les deux insertions pgTAP employaient `armies-deployed` et `checkmate-in-the-corner`, **les noms mêmes que le seed écrit** : la clé était déjà prise. Elles emploient maintenant `a-start-with-no-seed` et `a-start-of-this-test`, dans `prod`, que le seed n'écrit pas *(`supabase/tests/match.test.sql:349-372`)*. Vérifié : `npm run db:reset` puis `npm run db:test`, **81 tests PASS**, deux fois de suite |
| **2** *(bloquant)* — la partie livrée injoignable au terminal | La porte traduisait mal : le mot tapé est `mate-in-nine`, la ligne porte l'identifiant que `idOfShipped` en calcule. `asked()` *(`match-store-db.ts:222`)* fait la traduction quand le mot n'est pas un `uuid`. Vérifié : `npm run replay -- --scope local --from mate-in-nine` rend le plateau du §11, code 0. **Ligne cassée** → `const asked = word => word` : **8 tests rouges** |
| **6** — la ligne `warn` du journal écartée sur une raison fausse | J'avais écrit qu'il faudrait retirer un droit d'écriture à la clé de service. C'était **une mesure que je n'avais pas prise** : deux `keep-as` sur le même nom suffisent, le second échoue sur `EEXIST`. Le test est écrit *(`match-command.test.ts:782-808`)* et lit le `level: 40` et le `why` |
| **7** — le second refus de `checkedToWrite` était inatteignable | Une partie livrée s'appelle **sous deux noms** : `mate-in-nine` et l'identifiant calculé. La porte ne connaissait que le second, donc `keep-as mate-in-nine` passait. `shippedAsTyped` met les deux dans la liste *(`store-open.ts:117`)*. **Ligne cassée** → `return shipped` : **1 test rouge**, *« is named among those one may not write on, under BOTH names »* |
| **9** — `save-as` renvoyait vers un fichier | Le refus disait de déplacer un fichier. Il dit maintenant `there is already a start of a match called <nom>: pick another name`, et il ne nomme aucun chemin |
| **10** — le commentaire de `shipped` promettait plus que la base | Il disait que rien ne peut jouer sur une partie livrée ; seul l'écran le refusait. Un second déclencheur, `match_refuses_to_change_a_shipped_match`, est posé en `before update … when (old.shipped)`. Vérifié en SQL : `update public.match set name = 'nope'` sur une ligne livrée lève `a match shipped with the game is not changed`, et le `delete` dont le seed se sert passe. **Deux tests pgTAP** le tiennent |
| **11** — la clé de `match_move` ignorait `scope` | `primary key (match_id, n, scope)` *(migration:279)*. Vérifié en SQL : le coup 1 du même identifiant s'insère dans `local` **et** dans `prod`. Un test pgTAP épingle la clé |
| **12** — deux mots pour un concept | Deux des trois phrases de `save-as` disent « début de partie ». ⚠️ **La troisième a été oubliée**, et la passe 2 l'a trouvée : voir le constat 4 de la passe 2 ci-dessous |
| **13** — le glossaire nommait du code disparu | [`language.md`](../../.claude/rules/language.md) : `referencesListedOnDisk()` devient `shippedOnDisk()`, `--store db --scope local` devient `--scope local`, et la ligne « partie de référence » dit qu'elle est remplacée par la « partie livrée avec le jeu » et à quoi le dossier sert encore |
| **14** — deux broutilles | La double ligne vide de `match-store.ts` est retirée ; l'en-tête de `store-open.ts` ne dit plus que `storeChosen()` lit `--store` |
| **15** — le `catch` de la page n'était éprouvé par rien | La logique a quitté `apps/web/app/simulation/page.tsx`, qui est un point d'entrée et n'est pas mesuré. Elle s'appelle `openedOr` et vit dans `apps/web/lib/simulation.ts`, qui est mesuré. **Deux tests neufs** dans `apps/web/lib/__tests__/simulation.test.ts` : la base éteinte donne la phrase que la commande imprimerait, et la page dit quand même quel environnement a échoué |

### Un défaut trouvé en traitant les constats, et qui n'était pas dans le rapport

**Quatre tests de `save-as` partageaient le nom `a-start-of-mine` dans la vraie base**, et n'effaçaient qu'à la fin du fichier. Ils ne passaient donc **que dans leur ordre** — chacun trouvait le nom laissé par celui d'avant —, et une exécution interrompue laissait le nom en base : le premier test rougissait au lancement suivant. **C'est arrivé pour de vrai**, ce matin, après le `npm run coverage` que j'avais interrompu la veille.

Chacun tire maintenant son propre nom avec `aNameOfItsOwn()`, et les deux `save-as` dont le résultat n'était pas vérifié le sont. Ce que ça prouve en plus : les quatre tests passent **dans n'importe quel ordre**, et aucun ne dépend de ce qu'un autre a laissé.

J'ai aussi effacé les 20 parties et 5 débuts que mon exécution interrompue avait laissés en base.

### Ce sur quoi je demande au relecteur d'insister, pour cette passe

1. **Les sentences de refus ne nomment plus de dossier, et deux formes coexistent** : avec `keptIn` — ce que tout appelant de production pose — le refus dit *« look in the database — local »* ; sans, il ne dit rien de plus. Les deux sont éprouvées nommément dans `saved-match.test.ts`. Il faut vérifier qu'aucun chemin de production ne passe par la forme courte.
2. **`Docs/commandes/match.md` et `simulation.md` ont été largement récrits**, au-delà de ce que les constats 3 et 4 demandaient : leurs sections décrivaient encore des fichiers et un écran d'avant la 4.2.2. J'ai repris la maquette de l'écran sur les titres **tels que les composants les écrivent aujourd'hui**, pas de mémoire. Ça reste de la prose, donc rien ne la tient : elle mérite une lecture.
3. **Le constat 8 a retiré neuf tests avec leur code.** Comme à la livraison, il faut vérifier qu'aucune règle n'est partie avec eux. Ma réponse : les sept symboles retirés n'avaient **aucun appelant de production** — leurs seuls lecteurs étaient leurs propres tests, donc ils ne prouvaient qu'eux-mêmes.

## Ce qui n'a pas été fait

- **Le signet du rejeu reste un fichier** (`replay.json`), et les deux fichiers de `replay full` aussi. Les premiers ne portent qu'un identifiant et un numéro de coup ; les seconds sont **faits pour être lus**, pas rejoués. Ni l'un ni l'autre n'est une partie.
- **Les cartes restent dans `packages/cards/`** : ce n'est pas une partie, c'est du contenu du jeu, comme le moteur.
- **La base déployée et les comptes** — Epic 5.

---

# Passe 2 de la relecture — les 10 constats, traités le 2026-12-02

**Aucun n'est écarté.** Et la passe 2 avait raison sur un point de méthode : le tableau ci-dessus ne portait que 7 des 15 corrections de la passe 1. **Les huit lignes manquantes y sont maintenant**, les deux bloquants compris.

## Les mesures, reprises après ces corrections

| | |
|---|---|
| `npm test` | **83 fichiers, 2662 tests**, tout vert, en **63 s** |
| `npm run coverage` | **100 %** — 4488 instructions, 3084 branches, 807 fonctions, 3801 lignes |
| `npm run typecheck` · `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | propre |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **81 tests, PASS** |
| `npm run replay -- --scope local --from mate-in-nine` | `replaying mate-in-nine — 54 moves`, code 0 |
| ce que la suite laisse en base | **rien** : 0 partie à moi, 1 partie livrée, 2 débuts — ce que le seed écrit |

*(Neuf tests et deux fichiers de plus : `scripts/db-seed.test.ts` en porte **6**, `scripts/documented-paths.test.ts` **3**. 2653 + 9 = 2662, et la mesure a été prise **après** le dernier ajout.)*

## Ce qui a été corrigé, constat par constat

| | Ce qui a été fait |
|---|---|
| **1** *(bloquant)* — onze lignes de `match.md` décrivaient encore des fichiers | Récrites, et **les deux sorties `# →` sont mesurées** : j'ai refait la partie du document pour de vrai, avec sa position, et recopié ce que le terminal rend. `save-as` dit `saved the start of a match called mon-essai — 2 pieces, lower opens, seed 2981542938` ; `start-from` dit `saved 01a23670-7988-78d4-ae43-69f29dd9a974 — from the start of a match called checkmate-in-the-corner`. Les deux titres sont changés *(« Partir d'un début de partie », « Les débuts de partie »)*, et avec eux les deux lignes du sommaire et les deux liens. `delete` dit « sa ligne, ses coups » ; `delete-position` dit « sa ligne s'en va, et aucun fichier n'est touché » ; la note de `keep-as` ne l'oppose plus à `save-as` « qui nomme un dossier ». ⚠️ **J'ai aussi mesuré `rename`, `keep-as` et `delete`** sur cette même partie, et corrigé l'identifiant et le compte de coups des trois sorties *(« 54 moves » annonçait une autre partie)* |
| **1 bis** — ce qui tiendra ces lignes-là, puisque le garde-fou des refus ne les voit pas | **Un test neuf** : [`scripts/documented-paths.test.ts`](../../scripts/documented-paths.test.ts). Il interdit à `Docs/commandes/` de nommer `packages/simulation/positions/` hors d'une ligne qui parle de `db:seed` ou dit dans quelle table ça atterrit, et `packages/simulation/matches/` hors d'une ligne qui parle de `full-replay`. **Éprouvé en remettant la phrase fautive** — `l'un lit packages/simulation/positions/<nom>.json` — : **1 test rouge**, nommément *« names packages/simulation/positions/ only where it says db:seed or la table `match_start` »*. ⚠️ **Il n'attrape que cette forme**, celle qui est revenue deux fois ; une phrase peut mentir sans nommer un chemin, et son commentaire le dit |
| **2** *(bloquant)* — `scripts/db-seed.ts` hors couverture sans son test | **Un test neuf** : [`scripts/db-seed.test.ts`](../../scripts/db-seed.test.ts), **six tests**, qui lance la commande en sous-processus comme les quatre autres. Il vérifie la phrase imprimée *(les deux nombres comptés sur le disque, jamais écrits dans le test)*, que les lignes atterrissent là où la page et les commandes les lisent, que deux seeds de suite laissent le même compte, et les trois refus de `--scope`. **Éprouvé en cassant la ligne** `starts: startsOnDisk()` → `starts: []` : **3 tests rouges**. La troisième condition de la règle est donc remplie, et la ligne de `vitest.config.ts` le dit |
| **2 bis** — un effet de bord trouvé en écrivant ce test | Le seed **efface puis réinsère** : entre les deux, les débuts de partie et les parties livrées n'existent pas. Lancé en parallèle du reste, il a fait rougir **trois** tests qui les lisent — mesuré, nommément. `vitest.config.ts` porte donc **deux projets** et un `sequence.groupOrder` : `db-seed.test.ts` part seul, quand tout le reste a fini. Tout le reste tourne en parallèle comme avant, et le coût est son temps propre, trois secondes |
| **3** — le compte rendu documentait 7 corrections sur 15 | **Les huit lignes manquantes sont écrites** dans le tableau de la passe 1, une par constat, avec ce qui a été cassé et combien de tests ont rougi quand je l'ai mesuré |
| **4** — le constat 12 n'était traité qu'aux deux tiers | La troisième phrase dit maintenant `the name of a start of a match holds lowercase letters, digits and hyphens, as in a-start-of-mine`, et `match.md` la documente ainsi — donc `documented-errors.test.ts` la tient. **Et le commentaire qui l'entourait est récrit** : il justifiait le refus par « ces fichiers sont commités dans git », ce qui n'est plus vrai — `save-as` écrit une ligne. La raison devenue plus simple est écrite à sa place |
| **5** — le commentaire de `erasedPosition` décrivait une phrase disparue | Récrit : la phrase ne dit plus rien de `git checkout`, et **ce n'est plus le recours**. Un début livré avec le jeu revient au prochain `npm run db:seed` ; un début écrit par `save-as` ne revient pas, aucun fichier ne le porte. Les deux faits sont dans le commentaire |
| **6** — le critère de fin n° 4 affirmait plus que le code ne fait | Le critère dit maintenant que `matches/` ne porte **plus aucune partie quand il revient**, et que `npm run replay -- full` le recrée pour y écrire ses deux affichages — mesuré. **Et la carte du dépôt est corrigée** : [`project-structure-module-organization.md`](../../.claude/rules/project-structure-module-organization.md) décrivait encore `matches/<id>/match.json` comme « le journal … LA SOURCE ». Elle nomme maintenant les trois portes — `match-store.ts`, `start-store.ts`, `seed.ts` — et porte un avertissement daté |
| **7** — deux mots du domaine absents du glossaire | `shippedAsTyped` et `openedOr` ont leur ligne dans [`language.md`](../../.claude/rules/language.md), avec ce qu'ils font et pourquoi ils existent |
| **8** — la story n'avait pas été touchée | Deux sections neuves y sont écrites : **comment un agent travaille désormais** *(il n'y a pas de bac à sable, ce qu'il crée il l'efface, il ne tape jamais `--scope prod`)*, que la recommandation 4 de la passe 1 demandait **dans la story et dans la règle** ; et **qu'une partie gardée par `keep-as` n'apparaît qu'après un `npm run db:seed`**, que seul ce compte rendu disait |
| **9** — `replay.md` promenait sur un format d'identifiant mort | Deux choses. **Le refus du code est corrigé** : il conseillait `as in --from 2026-10-04T11-01-51-585Z`, il conseille maintenant un `uuid` v7 réel, et `match.md` comme `replay.md` le documentent ainsi — donc `documented-errors.test.ts` le tient. **Et les sorties archivées portent un avertissement daté** : elles ont été prises avant la 4.2, elles ne se recopient pas, et la note donne la phrase exacte que la recopie produit. Je n'ai pas fabriqué d'identifiants dans des sorties recopiées : ç'aurait été écrire un exemple de tête |
| **9 bis** — et `Docs/moteur/simulation.md` était dans le même état, en pire | Ses **21** lignes de commande n'avaient aucun `--scope`, donc **aucune ne marchait**. Elles l'ont. Son §7 s'appelait « Le fichier de la partie » et décrivait `matches/<id>/match.json` comme le journal : il s'appelle « Ce qu'une partie garde » et donne le tableau des quatre endroits. Son encadré « Où vivent les fichiers » disait que tout est dans `packages/simulation/` : il dit que les parties sont en base, que `--scope` ne se devine pas, et que `CARD_SIMULATION` n'est plus un bac à sable. Sa sortie de `start-from` est mesurée |
| **10** — une exclusion de couverture par motif | `**/*.testing.ts` devient `packages/simulation/src/db.testing.ts`. **Le fichier, pas le motif** : un motif s'élargit tout seul, et le prochain fichier ainsi nommé serait sorti de la mesure sans que personne le décide. Un fichier de plus se nomme à la main, et le commentaire dit pourquoi |
| **hors story** — un nom de fichier avec une espace | `.claude/rules/state-management .md` est renommé `state-management.md`, donc les **quatre** liens de `rpc-onchangeremote.md`, `legend-state-create-updated-at.md` et `supabase-legend-state-ecalis.md` mènent de nouveau quelque part. Je lui ai aussi redonné son titre — « # Gestion de l'état » — et une ligne qui nomme les trois règles qui le complètent. ⚠️ **Je n'ai pas restauré son ancien contenu** : il a changé volontairement, et ce n'est pas à moi de revenir dessus |

## Ce que j'ai fait à l'environnement

1. **J'ai créé cinq parties et quatre débuts de partie** pour mesurer les sorties du document, et **je les ai tous effacés** avec les verbes du dépôt. Base à la fin : 0 partie à moi, 1 partie livrée, 2 débuts — l'état du seed, vérifié en SQL.
2. **J'ai gardé deux fois une partie de référence** (`keep-as`), et les deux dossiers sont passés à la corbeille du bureau (`gio trash`), pas effacés pour de bon. `git status packages/simulation/` est propre.
3. **J'ai cassé quatre lignes puis je les ai remises** pour compter les tests rouges : `scripts/db-seed.ts`, `Docs/commandes/match.md`, et deux dont le rouge est rapporté ci-dessus. Les deux fichiers restaurés sont **octet pour octet** ce qu'ils étaient (`cmp` sur une copie prise avant).
4. **J'ai relancé `npm run db:seed -- --scope local`** à la fin, pour reposer ce que le dépôt livre.
5. **Je n'ai jamais tapé `--scope prod`.**

## Ce sur quoi je demande au relecteur d'insister, pour cette passe

1. **Les deux projets de `vitest.config.ts`.** C'est un changement de la façon dont toute la suite tourne, pour isoler **un** fichier. Il faut vérifier que rien d'autre n'a changé de comportement : même `include`, même `setupFiles`, même couverture, et que `scripts/db-seed.test.ts` n'est pas compté deux fois.
2. **Ce que `documented-paths.test.ts` ne tient pas.** Il attrape les chemins, pas les phrases. *« Son fichier s'en va »* ne nommait aucun chemin et était faux. Je ne sais pas tenir ça par un test, et je ne prétends pas le contraire : la prose de `Docs/commandes/` demande une lecture.
3. **`Docs/moteur/simulation.md` n'a pas été relu en entier.** J'y ai corrigé ce qui était mesurablement faux — les commandes sans `--scope`, le §7, l'encadré du début, une sortie. Le reste de ses sorties sont des archives d'avant la 4.2, et elles portent un avertissement au lieu d'être rejouées. **Rejouer toute cette page est un chantier à part**, et je le déclare pour qu'il ne passe pas pour un oubli.

---

# Passe 3 de la relecture — les 12 constats, traités le 2026-12-02

**Aucun n'est écarté.** Et le bloquant 1 est le plus grave défaut de toute la story : **`npm run db:seed` effaçait les débuts de partie que l'utilisateur avait gardés avec `save-as`**, et le test que j'avais écrit à la passe 2 a rendu ce défaut atteignable par `npm test`. La relecture l'a reproduit. Elle a raison sur toute la ligne, et le dépôt affirmait le contraire à quatre endroits — dont le commentaire de mon propre test.

## Les mesures, reprises après ces corrections

| | |
|---|---|
| `npm test` | **83 fichiers, 2671 tests**, tout vert, en **61 s** |
| `npm run coverage` | **100 %** — 4488 instructions, 3084 branches, 807 fonctions, **3802** lignes |
| `npm run typecheck` · `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | propre |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **85 tests, PASS** *(81 avant : quatre tests neufs tiennent le correctif du bloquant 1)* |
| `npm run replay -- --scope local --from mate-in-nine` | `replaying mate-in-nine — 54 moves`, code 0 |
| `npm run match -- --scope local start-from armies-deployed` *(la ligne du §11 du PRD)* | marche, code 0 |
| la base à la fin | 0 partie à moi, 2 débuts livrés marqués `shipped = t`, 0 ligne en `prod` |

*(Neuf tests de plus : un dans `seed.test.ts`, un dans `db-seed.test.ts`, deux dans `documented-paths.test.ts`… et cinq que les deux garde-fous engendrent par boucle sur leurs listes de pages. Le compte est celui que vitest imprime.)*

## Le bloquant 1, en détail — parce qu'il mérite d'être lu en entier

**Ce qui se passait.** `seedWith` commençait par `rows.remove(START_TABLE, { scope })`. **Sans filtre.** Il ne retirait pas « ce qu'il avait écrit », il retirait **tout** ce que la table portait pour cet environnement. Les parties, elles, étaient protégées depuis le début par `{ scope, shipped: true }` — le mot existait sur `match`, il manquait sur `match_start`.

**Ce que ça coûtait.** Un `save-as` et un `npm run db:seed` suffisaient. Et depuis la passe 2, `scripts/db-seed.test.ts` lance la commande trois fois en `local` : **`npm test` effaçait les débuts de partie de l'utilisateur**, en silence, suite verte.

**Le correctif.** La colonne `shipped boolean not null default false` sur `match_start`, miroir exact de celle de `match`. Le seed efface `{ scope, shipped: true }` et écrit le mot ; `startsInDatabase.keep()` — par où passe `save-as` — ne le pose pas, donc la colonne prend son défaut.

**Ce qui le tient**, et c'est à vérifier nommément :

| Où | Quoi |
|---|---|
| `supabase/tests/match.test.sql` | **quatre tests pgTAP** : un début écrit sans rien dire n'est pas livré · le seed pose le mot · le `DELETE` du seed s'exécute · **et le début de l'utilisateur est toujours là** |
| `packages/simulation/src/seed.test.ts` | *« LEAVES ALONE a start of a match the user kept… »* — **cassé en remettant `{ scope }`, ce test échoue et les 16 autres passent.** Mesuré |
| `scripts/db-seed.test.ts` | *« LEAVES ALONE a start of a match of ours… »* — le même fait, mais par **la commande**, dans `local`, là où l'utilisateur travaille |

**Et les quatre phrases qui mentaient sont corrigées** : l'en-tête de `seed.ts`, le commentaire de `rowOfStart`, celui de `db.testing.ts` *(« le seed efface tous les débuts de son environnement »)*, et celui de `scripts/db-seed.test.ts` *(« il n'y écrit rien à lui »)*. Chacune dit maintenant ce qui est vrai, et ce qui l'était avant.

## Les onze autres constats

| | Ce qui a été fait |
|---|---|
| **2** *(bloquant)* — trois sorties fausses dans `match.md` | **J'avais rejoué une autre suite que celle du document** : deux actions au lieu d'une, d'où « lower opens » et « 2 moves ». J'ai rejoué **la suite du document, commande pour commande** — `start`, les deux `deck`, `upper consecrate:white` — et recopié : `2 pieces, upper opens, seed 210780621`, puis `1 move` pour `keep-as` et pour `delete`. L'identifiant de toute la promenade est celui de cette partie-là |
| **3** *(majeur)* — quatre phrases décrivaient encore des fichiers | `match.md:29` disait « sur le **disque** » et pointait un titre disparu : la ligne du sommaire dit « Où chaque chose est gardée » et pointe le bon titre. `:266` : jouer sur une partie livrée écrirait **une ligne de plus** dans la base, pas un dossier qui passe devant. `:547` : une partie n'existe qu'à **un seul endroit**, sa ligne. `simulation.md:5` : « sur la **même base** », et la liste déroulante qui choisit l'environnement |
| **3 bis** — et ce qui tiendra ces liens | **Le garde-fou de la documentation apprend à cliquer** : pour chacune des sept pages de `Docs/commandes/`, il vérifie que **tout lien vers un titre de la même page mène quelque part**. Il a trouvé les deux liens morts que la relecture avait vus, et un troisième qu'elle n'avait pas vu — `match.md:51`, vers la section de `save-as`. La règle du slug est celle de GitHub, et elle est **mesurée, pas devinée** : pas de `trim()`, parce que « Et la couverture ? » donne `et-la-couverture-` avec son tiret final |
| **4** *(majeur)* — la règle des commandes n'avait pas suivi | Les deux lignes portent `-- --scope local`, `replay` **lit la base** et non « deux dossiers », la page travaille sur **la même base**, et `db:seed` et `db:test` ont enfin leur ligne dans le tableau. La liste des points d'entrée exclus de la couverture passe à cinq, avec son test |
| **5** *(majeur)* — `Docs/commandes/test.md` ne disait pas que les tests exigent la base | Un encadré de six lignes : Docker, `npm run db:start`, `db:reset`, les deux variables de `.env.local` et la commande qui les donne, **13 tests rouges sans ça**, et la décision de l'utilisateur qui l'explique. Il dit aussi que `npm test` **écrit dans la base locale** sous des noms à lui et les efface, et qu'un seul test lance le seed, **seul, à la fin**. La même consigne est dans la règle des commandes |
| **6** *(mineur)* — `coverage.md` | « quatre points d'entrée » devient **cinq**, avec `db.testing.ts` nommé comme sixième exclusion ; les fichiers mesurés incluent `apps/web/app/api/` ; et « quarante-deux fichiers » devient **73**, **mesuré** sur `coverage-summary.json`, avec la ventilation par paquet et une note qui dit que ce compte se mesure |
| **7** *(mineur)* — `replay.md:22` | Le lien pointait un titre qui n'existe pas. Corrigé, et le garde-fou l'aurait trouvé |
| **8** *(mineur)* — l'avertissement dans le bloc de code | Il était **à l'intérieur** de l'arborescence et se serait affiché en caractères bruts. Il est sorti après la clôture du bloc, et la ligne de `matches/<id>/` dit « DEUX AFFICHAGES, et plus aucune partie » |
| **9** *(mineur)* — `match.md:565` et `:613` | Un avertissement daté en tête de la promenade : l'identifiant de la promenade est un `uuid` v7 d'aujourd'hui, **mais quatre blocs plus bas sont des archives** d'avant la 4.2, il les nomme, et il donne la phrase exacte que leur recopie produit |
| **10** *(mineur)* — `language.md:181` | « Absente, ce sont les deux dossiers » devient « Absente, le refus ne dit pas où regarder — et plus aucun chemin de production ne la laisse absente » |
| **11** *(mineur)* — `base.md` | « Quatre commandes » devient **cinq**, `db:seed` a sa ligne, `db:test` dit **85**, et l'en-tête annonce les stories **4.2 et 4.3** |
| **12** *(mineur)* — les deux lignes du §11 du PRD | `--scope local` ajouté aux deux. **Les deux ont été lancées** : `start-from armies-deployed` crée la partie (effacée depuis), `--from mate-in-nine` rend les 54 coups |

## Ce que j'ai fait à l'environnement

1. **`npm run db:reset`** — la colonne neuve l'exigeait. La base ne portait **aucune partie à moi** avant (compté), et le seed l'a reposée.
2. **Trois parties et trois débuts créés** pour mesurer les sorties du document et les deux lignes du PRD, **tous effacés** avec les verbes du dépôt.
3. **Un `keep-as`**, dont le dossier est passé à la corbeille du bureau (`gio trash`). `git status packages/simulation/replays/` est propre.
4. **Deux fichiers cassés puis restaurés** — `packages/simulation/src/seed.ts`, `Docs/commandes/match.md` — pour compter les rouges. Les deux sont **octet pour octet** ce qu'ils étaient (`cmp` sur une copie prise avant).
5. **Jamais `--scope prod`** au terminal. *(Les tests de `seed.test.ts`, eux, écrivent dans `prod` sous des noms tirés au hasard et les effacent — c'est le choix du 2026-12-01, et il reste bon.)*

## Ce sur quoi je demande au relecteur d'insister, pour cette passe

1. **La migration a été modifiée en place**, comme ce lot le faisait déjà. La règle du dépôt dit qu'une migration appliquée ne se réécrit jamais — elle vise une base qui porte des données réelles, et il n'y en a aucune. **Si ce choix ne convient pas, la colonne doit partir dans une migration à elle** et je la récrirai.
2. **Le correctif laisse une chose derrière lui, et je la déclare** : un début de partie **retiré du dépôt** garde sa ligne jusqu'au seed suivant, qui l'efface — puisque le seed efface tous les `shipped` de l'environnement avant de réécrire. Rien ne survit à un fichier supprimé, mais il faut un seed pour ça.
3. **Ce que le garde-fou de la documentation ne tient toujours pas** : les phrases. Il tient les chemins et les liens. *« Son fichier s'en va »* ne nommait ni l'un ni l'autre. La prose de `Docs/commandes/` demande une lecture, et je ne prétends pas le contraire.

---

# Passe 4 de la relecture — traitée le 2026-12-02

**Le bloquant est traité, les quatre majeurs et les quatre mineurs aussi.** Et la migration n'est plus une question ouverte : **l'utilisateur a tranché le 2026-12-02, elle est réécrite en place.** Le détail est plus bas.

## ⚠️ Le bloquant : mon correctif de la passe 3 avait changé le défaut de côté

La relecture a raison, et le reproche est exactement le bon : **j'ai réparé la destruction sans toucher l'assertion qui la cachait.** `scripts/db-seed.test.ts` lisait `match_start` avec `{ scope: LOCAL }` **seul**, puis exigeait l'égalité exacte avec ce que le dépôt livre. Donc :

| L'état du dépôt | Le début de partie de l'utilisateur | `npm test` |
|---|---|---|
| avant la passe 3 | **effacé** | vert |
| après la passe 3 | intact | **rouge, 2 tests** |
| **maintenant** | **intact** | **vert** |

Le correctif tient en un mot sur deux lignes — `{ scope: LOCAL, shipped: true }` —, et c'est le même mot que la colonne venait d'apporter à la table. **Ce qu'on vérifie est ce que le seed écrit, jamais ce que la table porte** : ce que l'utilisateur garde à côté ne regarde pas ces deux tests, et c'est le test juste en dessous qui s'en occupe.

### Les deux faits, mesurés ENSEMBLE

C'est ce que la relecture demandait, et c'est ce que mon compte rendu de la passe 3 ne disait pas.

1. `start`, puis `save-as a-start-of-the-user` → la base porte **trois** débuts : le mien à `shipped = f`, les deux du dépôt à `shipped = t`. Vérifié en SQL.
2. `npm test` → **83 fichiers, 2672 tests, 0 échec**. Et `select name, shipped, seed` : **`a-start-of-the-user | f | 3974839359`**, graine intacte.
3. `npm run coverage` → **100 %**, et le début de partie est **encore là** après.
4. Puis `delete-position a-start-of-the-user` : la base est rendue à l'état du seed.

### ⚠️ Et la mesure de la passe 3 était incomplète — je le dis

Mes « 2671 tests verts » de la passe 3 ont été pris sur une base **sans** début de partie à moi, et le compte rendu ne disait pas lequel des deux cas il mesurait. **C'est la faute même que la règle appelle « une mesure faite une fois n'est pas un test » :** je mesurais le cas facile sans le dire. Les mesures ci-dessus portent les deux états, et disent lequel est lequel.

## Les quatre majeurs

| | Ce qui a été fait |
|---|---|
| **2** — `base.md:100` décrivait le défaut corrigé comme un fait | Le titre et le corps sont récrits : *« Elle écrit par-dessus, et ne touche à rien de ce que vous avez écrit »*, puis **un tableau à deux lignes** — une partie que vous jouez, **et un début gardé par `save-as`** — avec la même raison pour les deux : le seed n'efface que `{ scope, shipped: true }`. Un encadré daté dit que la colonne est née le 2026-12-02 et ce que le seed faisait avant. ⚠️ **La relecture a raison sur l'autre point aussi** : mon compte rendu annonçait « quatre phrases corrigées » et c'était **un autre jeu de quatre** — `base.md` n'en faisait pas partie |
| **3** — la règle des commandes | La note *« les commandes Supabase à l'Epic 5 »* est remplacée par une ligne datée qui dit qu'elles sont là depuis la 4.2. **`db:start`, `db:stop` et `db:reset` ont leur ligne** : le tableau porte les cinq. Et *« **Seuls** les points d'entrée des commandes sont exclus »* devient *« les **seules** exclusions sont… »*, suivi d'un tableau qui nomme les deux autres sortes — `db.testing.ts`, et les deux fichiers du modèle Supabase — avec leur raison |
| **4** — le glossaire nommait du code supprimé, pour la troisième fois | L'entrée du verbe **`delete`** est récrite : ce qui s'en va est **sa ligne et ses coups**, `checkedToForget` est donné comme **supprimé à la 4.3** et non comme la porte actuelle, et ce qui efface est `MatchStore.forget(id)`. L'entrée du **témoin d'un coup** dit que `MOVES` / `moves.jsonl` sont supprimés et qu'un coup est une ligne. **Et les deux restes hors glossaire** : le commentaire de `checkedToErase` et celui du refus de `keep-as`, qui nommaient `checkedToForget` et `replaysNamed()` au présent |
| **5** — la migration | ✅ **Tranchée par l'utilisateur le 2026-12-02** : réécrite en place, et les deux lignes d'avertissement restent. Voir ci-dessous |

## Les quatre mineurs

| | Ce qui a été fait |
|---|---|
| **6** — `coverage.md:86` disait encore « quatre fichiers » | **Cinq**, avec une note qui dit que ce compte s'est trompé deux passes de suite et qu'il se lit sur `vitest.config.ts`. Et un paragraphe de plus dit que `db.testing.ts` n'est pas un point d'entrée, et qu'il est nommé **fichier par fichier** |
| **7** — trois promesses ne parlaient que des parties | `base.md`, `Docs/commandes/README.md` et `language.md` disent maintenant **« ni une partie, ni un début gardé par `save-as` »**. C'était la promesse que trois passes de relecture ont cherchée, et elle n'était écrite que dans l'en-tête de `seed.ts` |
| **8** — le garde-fou n'avait pas été élargi au `matches/` nu | ⚠️ **La relecture a raison, et j'avais annoncé n'écarter aucun constat** : j'avais traité la recommandation par la prose. Le motif est ajouté — trois caractères, comme elle le disait. **Éprouvé** en remettant la phrase courte *« les parties s'écrivent dans `matches/` »* : **1 rouge**, nommément *« names `matches/ only where it says… »*, avec le fichier, la ligne et la phrase |
| **9** — `test.md:22` promettait l'inverse de la vérité | Récrit en tableau : ce que `npm test` fait à **vos parties** (rien), à **vos débuts de partie** (rien, graine comprise, et un test le vérifie dans `local`), à ce que la suite écrit elle-même (des noms à elle, effacés), et au seed (un test, seul, à la fin). La conclusion dit ce qui est vrai : *« la base porte ce que le seed écrit, plus tout ce que vous y aviez mis »* |

## La migration — ✅ **tranchée par l'utilisateur le 2026-12-02**

> **Ses mots, le 2026-12-02** :
>
> > *« on réécrit les migrations en place tant qu'on n'est pas en prod, garde le en mémoire »*
>
> On lui avait présenté trois issues — une migration neuve à côté, la réécriture en place accompagnée d'un avertissement écrit, ou la réécriture en place simple. Il a pris la réécriture, et il a demandé que les deux lignes d'avertissement déjà écrites restent.
>
> ⚠️ **Et ce n'est pas une exception à ce lot.** C'est la règle du projet **tant qu'il n'y a pas de base de production** : toute migration qui doit changer se réécrit en place, commitée ou non. Écrit comme telle dans [`STORY-4.3`](STORY-4.3-tout-en-base.md), sous la décision E, pour que la story suivante ne repose pas la question.
>
> ✅ **Et [`supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md) porte l'exception depuis le 2026-12-02.** Sa section « Les migrations » disait *« Une migration déjà appliquée ne se réécrit jamais »* ; elle dit maintenant que **dans ce projet** elle se réécrit en place, avec la citation de l'utilisateur et sa date, et que la règle d'Ecalis reviendra le jour où cette base portera des données réelles. *(J'avais écrit ici, à 14:46, que la règle n'avait pas été modifiée — c'était vrai à cette minute : la session de relecture l'a corrigée à 14:51, l'utilisateur lui ayant dit qu'Ecalis est un autre projet et que celui-ci n'est pas en production. L'écart vient de l'ordre, et cette ligne est à jour.)*
>
> *Décision et citation relayées par la session de relecture le 2026-12-02.*

**Il n'y a donc plus rien à faire sur la migration** : `supabase/migrations/20261129120000_match.sql` et `supabase/tests/match.test.sql` restent tels qu'ils sont, avec la colonne `match_start.shipped` et les deux clés primaires élargies à `scope`.

**Ce qui reste écrit, et qui ne bouge pas** :

- `Docs/commandes/base.md` : *« ce lot change la migration des trois tables. Si vous avez lancé `npm run db:reset` sur une version antérieure du dépôt, relancez-le »*, avec ce qui manque sans ça — la colonne `shipped` et les deux clés élargies.
- `Docs/commandes/test.md` : `db:reset` n'est plus présenté comme *« la première fois »* mais **aussi quand un lot change une migration**, en nommant la story 4.3.

### Ce que j'avais écrit à la passe 3, et qui était faux

⚠️ **Ma justification de la passe 3 reposait sur une prémisse de fait erronée** : j'écrivais que la migration « est modifiée en place, comme ce lot le faisait déjà », en croyant qu'elle n'était pas commitée. `git log` la date : **`0aeef9a`**. La règle [`supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md) l'écrit sans réserve, et la réserve que j'invoquais — « pas de données réelles » — vit dans un **autre** fichier et sur un **autre** sujet.

**Cette justification est retirée et n'est pas remplacée par une autre de mon cru.** Ce qui autorise la réécriture, c'est la phrase de l'utilisateur ci-dessus, et rien d'autre.

## Les mesures, reprises après ces corrections

| | Sans début de partie à moi | **Avec un début gardé par `save-as`** |
|---|---|---|
| `npm test` | 83 fichiers, **2672 tests**, 0 échec, 58 s | **identique, 0 échec** |
| `npm run coverage` | **100 %** — 4488 / 3084 / 807 / 3802 | **identique**, et le début de partie est intact après |
| `npm run db:test` | **85 PASS** | **85 PASS** |
| `typecheck` · `typecheck:engine` · `lint` · `check-cards` | zéro | zéro |

*(Un test de plus que la passe 3 — 2671 → 2672 : le garde-fou de la documentation porte une page de plus dans sa boucle.)*

**La base à la fin** : 0 partie à moi, 2 débuts livrés marqués `shipped = t`, 0 ligne en `prod`, `git status packages/simulation/replays/` propre.

## Ce que j'ai fait à l'environnement

1. **Une partie et un début de partie créés** — `a-start-of-the-user` — pour mesurer les deux états ensemble. **Les deux effacés** avec les verbes du dépôt.
2. **Deux fichiers cassés puis restaurés** — `Docs/commandes/match.md` et `scripts/documented-paths.test.ts` — pour éprouver le motif neuf. `cmp` : octet pour octet.
3. **Aucun `db:reset`. Aucun serveur de développement. Jamais `--scope prod`.**

## Ce sur quoi je demande au relecteur d'insister, pour cette passe

1. **Les deux assertions corrigées comptent-elles la bonne chose ?** Elles lisent maintenant `{ scope, shipped: true }` et comparent à `startsOnDisk()`. Mon raisonnement : ce que le seed écrit est exactement ce que le dépôt livre, donc l'égalité exacte est juste **sur ce sous-ensemble** — et ce que l'utilisateur garde est tenu par le test d'à côté. Si ce découpage est faux, les deux tests sont à réécrire, pas à filtrer.
2. **Le glossaire revient pour la troisième fois.** J'ai relu les deux entrées nommées et balayé le dépôt pour `checkedToForget`, `moves.jsonl` et `replaysNamed` — il ne reste que des pierres tombales, qui disent « supprimé ». **Mais rien ne tient ce fichier**, et c'est le fond du reproche : trois passes, trois corrections à la main.
3. **La prose qui décrit un comportement.** `base.md:100` décrivait le seed à l'envers, et aucun des trois garde-fous ne lit ça — ils lisent les chemins, les liens et les messages de refus. Je ne sais pas tenir une phrase qui décrit un comportement par un test, et je ne prétends pas le contraire.


---

# Passe 5 — les trois mineurs, reprises le 2026-12-02

La relecture a **clos la story à la passe 5** : 0 bloquant, 0 majeur, trois mineurs de documentation à reprendre dans le commit. Les trois sont faits.

| | Ce qui a été fait |
|---|---|
| **1** — `scripts/db-seed.ts:8-10` décrivait le seed d'avant le correctif | L'en-tête dit maintenant qu'il n'efface que les lignes `shipped = true`, et que **rien de ce que vous avez écrit** n'est touché — ni une partie, ni un début gardé par `save-as`. Un second paragraphe dit ce que le seed faisait jusqu'au 2026-12-02 et ce qui le tient. **C'était le sixième et dernier endroit de cette famille** |
| **2** — deux lignes disaient que `supabase-legend-state-ecalis.md` n'avait pas été modifiée | **Elle l'est depuis.** Les deux lignes — `STORY-4.3:62` et ici — disent maintenant que la règle porte l'exception, avec la citation de l'utilisateur, et qu'Ecalis garde la sienne parce que sa base porte des données réelles. ⚠️ **L'écart venait de l'ordre, pas d'une erreur** : j'ai écrit ces lignes à 14:46, la session de relecture a corrigé la règle à 14:51 — et c'est noté à l'endroit même |
| **3** — `Docs/commandes/simulation.md:103` et `:155` disaient « rien n'est effacé sur le disque » | « **rien n'est effacé de la base** : la partie garde sa ligne et tous ses coups ». C'était du vocabulaire de fichier sur une chose qui est une ligne |

**Mesures après ces trois reprises** : `npm test` → 83 fichiers, **2672 tests, 0 échec** · `npm run typecheck` → zéro · `npm run lint` → zéro.

## Deux choses hors story, que je n'ai pas touchées

1. **`artifacts/epics/EPIC-04-application-et-plateau.md:123`** donne encore la story 4.3 pour « 🔨 en cours ». C'est une ligne de statut, et **je ne touche pas aux statuts** : c'est à la relecture ou à l'utilisateur de la passer.
2. **Le lot de 56 fichiers reste à séparer avant d'être commité.** N'appartiennent pas à la story 4.3 : `.claude/rules/state-management.md`, `.claude/rules/supabase-legend-state-ecalis.md`, et les fichiers de l'Epic 5. **Rien n'est stagé, rien n'est commité** — une story close n'autorise pas à committer, il faut une demande actuelle de l'utilisateur.
