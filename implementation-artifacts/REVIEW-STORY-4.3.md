# Review — STORY 4.3 : Tout en base, plus rien en fichier

## Statut : ✅ **DONE** — relecture close à la **passe 5**, le 2026-12-02. Les trois fichiers de la story passent en ✅ **DONE**.

## Verdict, au 2026-12-02, après cinq passes : ⚠️ CONFORME AVEC RÉSERVES — **story close**

**Plus aucun bloquant.** Le défaut qui a tenu trois passes est fermé des deux côtés, et je l'ai mesuré moi-même dans l'ordre demandé : avec un début de partie gardé par `save-as` en `--scope local`, `npm test` rend 83 fichiers / 2672 tests / 0 échec, `npm run coverage` 100 % et `npm run db:test` 85 PASS, **et le début de partie est intact après les trois**, graine comprise. Les cinq critères de fin sont tenus, chacun mesuré. **Les réserves sont trois phrases de documentation**, toutes 🟡 mineures, listées dans les constats de la passe 5 — aucune ne touche au code, et aucune ne valait une sixième passe.

Le bloquant 2 de la passe 3 est traité : j'ai rejoué la suite de `Docs/commandes/match.md` commande pour commande, et les sorties tombent. Les onze autres constats de la passe 3 sont traités, sauf des restes que je nomme : une phrase de `base.md` décrit encore le défaut qui vient d'être corrigé, la règle des commandes garde la note qui dit que les commandes de la base n'existent pas encore, et le glossaire nomme toujours du code supprimé.

---

# Passe 1 — relue le 2026-12-01

## Verdict : ❌ NON CONFORME

Le cœur du travail tient : les trois listes vivent vraiment en base, la page les y lit, le seed est idempotent, `npm test` parle à la vraie base et la couverture est à 100 % — toutes ces mesures se reproduisent. Mais **`npm run db:test` échoue** (2 tests sur 78), ce qui est le critère de fin n° 5 de la story, **`npm run replay -- --from mate-in-nine` ne marche plus** alors que le PRD et deux règles du dépôt le documentent, et `Docs/commandes/match.md` — modifié dans ce lot — documente encore sur quinze lignes une option `--store` qui n'existe plus.

## ⚠️ Deux choses que j'ai faites à l'environnement, et il faut le savoir

1. **J'ai lancé `npm run db:reset`.** Il efface la base locale, rejoue les migrations, puis seede. Elle ne portait plus que la partie de démonstration et deux parties que *mes propres* vérifications venaient de créer — aucune partie de l'utilisateur, celles du 3 novembre ayant été retirées par la décision B. **La base est repartie propre et seedée**, et je l'ai vérifié à la fin : une seule ligne, la partie livrée.
2. **`supabase test db` ne remet PAS la base à neuf** avec le CLI installé ici (v3.4.0) — je l'ai mesuré : les lignes ont survécu à son passage. L'avertissement de la consigne ne s'est donc pas réalisé.

J'ai aussi démarré un serveur de développement sur le port 3001 pour essayer la page ; **il est arrêté**, vérifié.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **81 fichiers, 2662 tests, 0 échec**, en **56 s** — code 0. Conforme au compte rendu (81 / 2662 / 55 s) |
| `npm run coverage` | **100 %** — 4508 instructions, 3090 branches, 813 fonctions, 3813 lignes. Conforme au chiffre pour chiffre |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | zéro erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:seed -- --scope local` | `seeded local — 2 start(s) of a match, 1 match(es) shipped with the game`. Relancée : **toujours 2 et 1**, et les deux parties que j'avais jouées étaient intactes |
| `npm run db:seed` sans option | `--scope local or prod is needed: it is never guessed` |
| **`npm run db:test`** | ❌ **FAIL — 2 tests sur 78**, après un `npm run db:reset`. Le compte rendu annonce « 78 tests, PASS » |
| `npm run dev` puis `GET /simulation` | **200**, et la page imprime « the database — local », la partie « le mat du §11 du PRD », `armies-deployed` et `checkmate-in-the-corner` — **les trois lues en base** |
| `npm run replay -- --from mate-in-nine` | ❌ **code 1** : `there is no match called mate-in-nine: look in the database — local` |
| un test de la base avec une adresse injoignable | 13 tests rouges — la décision D est bien tenue : `npm test` exige la pile Supabase |
| ce que la suite laisse en base | **rien** : après `npm test` puis `npm run coverage`, aucune partie de test ne subsiste. Conforme au compte rendu |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1. `db:reset`, et la page montre débuts **et** parties de démonstration **lus en base** | ✅ | `GET /simulation` → 200, les trois listes présentes ; `GET /api/simulation?scope=local` renvoie `references` et `positions` depuis la base |
| 2. Aucun écran, aucune commande ne lit un fichier de partie ; `--store` n'existe plus | ⚠️ | **Le code**, oui : `storeChosen` ne connaît plus que `--scope`, `matchesInFiles()` est supprimé. **La documentation, non** : 15 lignes de `--store` subsistent, dont 10 dans `match.md`, modifié dans ce lot (constat 3) |
| 3. Les tests de la base parlent à la vraie base, et le compte rendu dit le ralentissement | ✅ | Mesuré : 56 s contre 70 s annoncés avant. Les tests cassent sans base |
| 4. `packages/simulation/matches/` est supprimé | ✅ | Le dossier n'existe plus |
| 5. `coverage` à 100 %, les deux `typecheck` à zéro, **`npm run db:test` au vert** | ❌ | Couverture et types : oui. **`db:test` : 2 échecs sur 78** (constat 1) |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `supabase/tests/match.test.sql:349` et `:362` | Les deux tests pgTAP insèrent **`checkmate-in-the-corner`** et **`armies-deployed`** dans `scope = 'local'` — exactement les deux lignes que `npm run db:seed -- --scope local` écrit. La clé primaire est `(name, scope)`, donc sur une base seedée les deux échouent : `duplicate key value violates unique constraint "match_start_pkey"`. **Reproduit deux fois**, dont une juste après `npm run db:reset` : `Failed tests: 55, 57 — Result: FAIL`. Le compte rendu annonce « 78 tests, PASS » : cette mesure n'a pu être prise que sur une base **non seedée**, c'est-à-dire pas celle que `npm run db:reset` laisse | Le critère de fin n° 5 n'est pas tenu. Et l'enchaînement que la story décrit — `db:reset` puis `db:test` — est rouge pour quiconque suit la documentation |
| 2 | 🔴 bloquant | `scripts/replay.ts` + `packages/simulation/src/match-store-db.ts:235` | Une partie livrée vit sous `idOfShipped(name)`, et `read()` refuse tout ce qui n'est pas un `uuid`. Donc `npm run replay -- --from mate-in-nine` **meurt** : *« there is no match called mate-in-nine »* (mesuré). Or cette ligne est écrite telle quelle dans **`Docs/PRD.md:973`**, dans **`.claude/rules/build-test-dev-commands.md:19`** et dans `Docs/commandes/replay.md`. Pire : au terminal, **rien ne liste l'identifiant** de la partie livrée — `idOfShipped` dit lui-même « personne ne le lit à l'écran » —, donc la seule façon de la rejouer est de calculer une empreinte SHA-1 à la main. Avec l'identifiant, `--from <uuid>` marche (vérifié) | La partie que le dépôt livre pour qu'on puisse essayer `npm run replay` sans rien jouer est **injoignable depuis le terminal**. C'est la raison d'être de la story 4.1.7, et elle est perdue sans que la story le déclare. Aucun test ne rejoue une partie livrée à travers la porte |
| 3 | 🔴 bloquant | `Docs/commandes/match.md:401-470` *(modifié dans ce lot)*, `replay.md:255-265`, `simulation.md:177-180`, `README.md:25-26`, `scripts/replay.ts:16-17` | `--store` est retiré du code et **reste documenté 15 fois**. `match.md` garde une section entière intitulée « Garder la partie dans la base plutôt que dans un fichier », un tableau qui donne `file` comme **valeur par défaut**, un titre « Les fichiers restent le défaut », et **deux messages de refus qui n'existent plus** — *« --store db needs --scope local or prod »* et *« --scope belongs to --store db »*. L'en-tête de `scripts/replay.ts` montre encore deux lignes `--store db` en exemple | La règle du dépôt exige qu'une commande du `package.json` soit documentée. Ici elle est documentée **faux** : une ligne recopiée fait passer `--store` pour un identifiant de partie, et deux refus documentés ne peuvent plus se produire. `match.md` a été touché dans ce lot, donc l'oubli n'est pas un retard : c'est une relecture qui n'a pas eu lieu |
| 4 | 🔴 bloquant | `Docs/commandes/match.md:704` et `:740` | Le tableau des erreurs annonce `there is no match called nowhere: look in packages/simulation/matches/ or packages/simulation/replays/`. **La commande imprime désormais `look in the database — local`** (mesuré sur un identifiant inconnu). Et les commandes de ces lignes omettent le `--scope` devenu obligatoire : recopiées, elles échouent toutes avant d'atteindre le message annoncé. Le test ne reste vert que parce que `documented-errors.test.ts` appelle `answer()` avec `keptIn` à `undefined` — une forme qu'**aucun appelant de production ne construit plus**, `overStore` posant toujours `keptIn`. Le repli `FOLDERS()` de `saved-match.ts:2080` n'existe plus que pour ce test | Le garde-fou qui existe précisément pour empêcher ce tableau de mentir le laisse mentir. C'est le défaut de la relecture 3.8.1, reproduit |
| 5 | 🔴 bloquant | tout le lot, et `.claude/rules/build-test-dev-commands.md` | **`CARD_SIMULATION` n'isole plus rien.** La règle du dépôt impose à tout agent de jouer sous ce détour, parce qu'un agent avait laissé 24 parties à l'utilisateur. Les parties et les débuts vivent maintenant dans **une base partagée**, et `--scope local` est l'environnement de l'utilisateur : j'ai moi-même déposé deux parties dans sa base en vérifiant cette story, sous `CARD_SIMULATION`, et `npm test` y écrit une quinzaine de lignes transitoires. Pire, `delete-position armies-deployed` lancé depuis un bac à sable **efface la ligne de l'utilisateur** — c'est exactement ce que `checkedToBeHere` empêchait, et il a été retiré *(`saved-match.ts:1229`)* au motif qu'« il n'y a plus de recours ». Il n'y en a plus, en effet : il n'y a plus de protection non plus. Ni la story ni la règle ne disent comment un agent travaille désormais | La règle écrite après une colère de l'utilisateur — *« c'est aux agents qui travaillent de nettoyer leur merde »* — n'a plus de moyen d'être tenue. Il faut soit un troisième `scope`, soit dire explicitement dans la règle que les agents travaillent dans `prod`, ou ailleurs |
| 6 | 🟠 majeur | `scripts/match-command.test.ts:762-786` | Le défaut écarté — la ligne `warn` du journal technique, *« la partie n'a pas pu être gardée »* — l'est sur une raison **incomplète**. Les trois tentatives listées sont honnêtes, mais la plus simple manque : **`keep-as` sur un nom déjà pris**. Je l'ai jouée, elle n'a besoin d'aucune base, et elle atteint la ligne : `{"level":40,…,"says":"match not kept","why":"EEXIST: file already exists, open '…/replays/mate-in-nine/match.json'"}`. Le `catch` de `scripts/match.ts` enveloppe **toutes** les écritures, `keepReference` comprise | La règle du dépôt est explicite : une raison d'écartement se vérifie comme une mesure. Celle-ci aurait coûté dix lignes de test — la forme existe déjà trois fois dans le même fichier |
| 7 | 🟠 majeur | `packages/simulation/src/saved-match.ts:1283-1297` | Le second refus de `checkedToWrite` est **inatteignable**. `scripts/match.ts:129` et `apps/web/lib/simulation.ts` lui passent `(await store.shipped()).map(one => one.id)`, donc des **uuid** ; il les compare à `done.kept.id`, qui est le **nom de dossier** tapé après `keep-as`. Mesuré : `keep-as <nom déjà pris>` deux fois de suite rend un `EEXIST` brut de Node au joueur, au lieu de *« there is already a reference called … : pick another name »*. `Docs/commandes/match.md:742` documente ce message comme s'il se produisait, et `saved-match.test.ts:1731` passe parce qu'il appelle la porte avec une liste de **noms** qu'aucun appelant ne construit. En prime, `keep-as` imprime *« replay it with: --from mate-in-nine »*, un conseil qui ne marche pas (constat 2) | Un test vert qui ne prouve rien, et un message documenté qu'on ne verra jamais. Le premier refus de la même fonction, lui, marche : jouer ou renommer la partie livrée est bien refusé (vérifié) |
| 8 | 🟠 majeur | `packages/simulation/src/match-store.ts:107-132`, `saved-match.ts:1249`, `:1535-1544`, `:2080` | **Du code de production sans aucun appelant**, chacun gardé à 100 % par son propre test unitaire : `MOVES`, `movesIn`, `moveWritten` ; `freeName` et `SAME_MILLISECOND` ; `checkedToForget` ; `FOLDERS()`. Et leurs phrases parlent d'un monde disparu : `checkedToForget` dit *« look in packages/simulation/matches/ »* — le dossier que cette story supprime — et `Docs/commandes/match.md:740` présente ce message comme « la ceinture de `forgetMatch` », une fonction **retirée dans ce lot**. `matchesHeld().forget` nomme le même dossier | La couverture à 100 % cache l'ensemble, parce qu'un test unitaire suffit à l'allumer. Un lecteur suivant croira que ces fonctions servent, et le tableau d'erreurs de `match.md` restera faux |
| 9 | 🟠 majeur | `packages/simulation/src/saved-match.ts:1360` | Le refus de `save-as` sur un nom pris renvoie encore vers un fichier : *« there is already a position called armies-deployed: pick another name, **or move packages/simulation/positions/armies-deployed.json away** »* (mesuré). Un début de partie est une ligne de la base ; déplacer ce fichier ne change rien, et le conseil envoie corriger ce qui n'est pas la cause | Le même défaut que le constat 4, et sur un message que le joueur rencontre souvent |
| 10 | 🟠 majeur | `supabase/migrations/20261129120000_match.sql:148` | Le commentaire de la colonne `shipped` affirme : *« Un déclencheur refuse d'y ajouter un coup **ou de la modifier** »*. Le déclencheur `match_move_refuses_a_shipped_match` est posé **sur `match_move` seulement**. **Rien dans la base ne protège la ligne `match`** : le seul rempart est `checkedToWrite`, côté application — qui marche (j'ai vérifié que `rename` est refusé), mais qui est exactement ce que le commentaire d'à côté qualifie de « politesse de l'écran ». Aucun test pgTAP ne couvre la modification de la ligne, et pour cause | L'argument qui justifie de mettre le refus dans la base n'est tenu qu'à moitié, et le commentaire dit qu'il l'est entièrement |
| 11 | 🟠 majeur | `supabase/migrations/20261129120000_match.sql:275` | La clé de `match_move` est restée `(match_id, n)` alors que celle de `match` est devenue `(id, scope)`. Or la raison même d'élargir la seconde est que **la même partie livrée vit dans les deux environnements**. Le coup 1 d'un même identifiant dans deux environnements se heurterait donc à une violation d'unicité brute, et la clé étrangère à deux colonnes ne l'empêche pas. Latent aujourd'hui — les parties livrées ne portent aucun coup, et les `uuid` v7 d'une partie jouée ne se répètent pas. Aucun test | Une erreur brute de Postgres au joueur le jour où un identifiant existera dans les deux. La correction est une ligne : `primary key (match_id, n, scope)` |
| 12 | 🟡 mineur | `saved-match.ts:1360` · le verbe `delete-position` | Deux mots pour un concept : `save-as` dit *« position »*, `start-from` et `delete-position` disent *« start of a match »*. Le glossaire a tranché pour **début de partie** dans ce lot même | « Un concept, un mot » n'est pas tenu dans les phrases que le joueur lit |
| 13 | 🟡 mineur | `.claude/rules/language.md:172` et `:179` | La ligne « une partie de référence » nomme encore `referencesListedOnDisk()`, supprimé dans ce lot. La ligne `storeOpened` cite encore `--store db --scope local` | Le glossaire, qui est la source du vocabulaire, pointe vers du code qui n'existe plus |
| 14 | 🟡 mineur | `match-store.ts:52` · `store-open.ts:4` | Une double ligne vide laissée là où le bloc d'imports a rétréci, et le commentaire de tête de `store-open.ts` dit toujours *« `storeChosen()` lit `--store` et `--scope` »* | Rien de fonctionnel ; c'est le même retard de relecture que le constat 3 |
| 15 | 🟡 mineur | `apps/web/app/simulation/page.tsx:60-68` | Le `catch` de `opened()` — « la base peut ne pas tourner, et la page ne doit pas tomber » — n'est tenu par **aucun test** : `apps/web/app/**` hors `api/` n'est pas dans la mesure, et aucun test ne provoque une base injoignable depuis la page. Le compte rendu l'annonce comme un acquis | Une promesse sans preuve. Le code a l'air bon, mais « mesuré une fois » n'est pas un test |

### Une remarque qui n'est pas un constat

**Le lot a changé pendant la relecture.** Au départ `git status` montrait 36 fichiers ; à la fin, 51 — `Docs/architecture.md`, `planning-artifacts/EPIC-04-…`, `STORY-4.4-les-cartes-en-base.md` (renommé depuis `STORY-5.1`), `HANDOVER-STORY-4.1.3/4.1.4`, et **`.claude/rules/state-management.md` supprimé**, tous datés de 22:49. Ce sont des documents de la story 4.4, écrits en parallèle ; **aucun fichier de code de la 4.3 n'a bougé** (vérifié par leurs dates et par un diff identique avant / après mes essais). Mes mesures portent donc bien sur le lot annoncé. Mais la suppression d'une règle du dépôt dans le même répertoire de travail mérite d'être dite.

## Les règles neuves, et ce qui les tient

J'ai cassé quatre lignes et compté les rouges nommément, pas la suite entière.

| La règle | La ligne cassée | Combien de tests rouges, et lesquels |
|---|---|---|
| le seed écrit **par-dessus** ce qu'il avait écrit | les deux `rows.remove` de `seedWith` | **1** — *« can be run again without piling up what it wrote the time before »* |
| une partie seedée est marquée **livrée avec le jeu** | `shipped: true` → `false` | **2** — *« writes a shipped match, marked as coming with the game »*, *« seeds the base with exactly those, and lists them back »* |
| un identifiant qui n'est pas un `uuid` ne désigne **aucune** partie | le `if (!A_MATCH_ID.test(id))` de `read()` | **6**, dont *« exits 1 and says so when the line names no match »* et *« plays on, start included, when a cursor names a match that is gone »* |
| `keep()` réécrit **les pioches**, pas seulement le nom | `decks: saved.decks` retiré de `changingIn` | **25**, dont *« writes the file for `deck` too »* et *« shows a deck and refuses `show` nu »* |

Les quatre règles neuves de la story sont donc réellement tenues par des tests. **Ce qui ne l'est pas**, c'est le refus de `keep-as` sur un nom pris (constat 7), le repli de `match.md` sur les dossiers (constat 4), la protection de la ligne d'une partie livrée (constat 10) et la clé de `match_move` (constat 11).

## Les décisions attribuées à l'utilisateur

Les quatre sont dans la story, datées du 2026-12-01, avec ses mots entiers — *« on va transférer les parties dans la base je ne veux plus de fichier en local »*, *« c'est intolérable, il faut réaliser des tests qui testent la vraie base »*, *« ce sera pas beaucoup plus lent puisque nos containers sont montés dans notre stack local »*, *« tu me vires cette merde puisque la base est le choix par défaut on conserve la sélection des scopes »*. Rien à redire : chacune est vérifiable dans le dépôt, et chacune se retrouve citée là où le code en découle.

## Ce qui est bien fait

- **Les mesures du compte rendu se reproduisent au chiffre près** — 81 fichiers, 2662 tests, 100 % sur 4508 instructions —, sauf `db:test`. C'est rare et ça compte.
- **Les tests parlent à la vraie base, et elle les attrape** : `refuses a name one could not type after start-from` échoue sur une contrainte `check` de Postgres, ce qu'un tableau en mémoire laissait passer. C'était l'argument de la décision D, et il est tenu.
- **Un nom tiré au hasard par test, et un effacement qui ne touche que lui.** Après `npm test` **et** `npm run coverage`, la base ne portait aucune partie de test. Vérifié.
- **Le déclencheur de la base a son cas témoin** : le même coup passe sur une partie à soi, et la partie qu'on joue n'est pas marquée livrée. Trois assertions, pas une.
- **`npm run db:seed` est idempotente pour de vrai** : lancée deux fois, 2 débuts et 1 partie livrée, et les deux parties que j'avais jouées entre-temps étaient intactes.
- **Les trois défauts trouvés en chemin sont déclarés et réparés** — en particulier `keep()` qui n'écrivait pas les pioches, invisible en fichiers, et tenu par 25 tests.

## Ce que je recommande

1. **Réparer `npm run db:test`** (constat 1) : les deux tests pgTAP doivent employer des noms que le seed n'écrit pas — un nom tiré au hasard, ou `scope = 'prod'`, comme `seed.test.ts` l'a déjà fait pour la même raison. Et reprendre la mesure **après un `npm run db:reset`**, pas sur une base vide.
2. **Rendre la partie livrée joignable au terminal** (constat 2) : soit `--from` accepte le nom et le traduit par `idOfShipped`, soit `npm run replay` reçoit un verbe qui liste les parties livrées avec leur identifiant. Et un test qui rejoue une partie livrée **à travers la porte**, pas depuis le fichier.
3. **Reprendre `Docs/commandes/match.md`, `replay.md`, `simulation.md`, `README.md` et l'en-tête de `scripts/replay.ts`** (constats 3 et 4) : retirer `--store`, les deux refus disparus, « les fichiers restent le défaut », et corriger les deux lignes du tableau d'erreurs — en ajoutant `--scope` aux commandes qui y figurent.
4. **Dire comment un agent travaille maintenant** (constat 5), dans `.claude/rules/build-test-dev-commands.md` et dans la story. `CARD_SIMULATION` ne protège plus la base de l'utilisateur.
5. **Écrire le test du `warn`** par `keep-as` sur un nom pris (constat 6), et **réparer le refus** de `checkedToWrite` (constat 7) — ou retirer sa ligne et la ligne de `match.md` qui la documente.
6. **Corriger le commentaire de la colonne `shipped`** (constat 10) ou poser le déclencheur sur `match` aussi ; **élargir la clé de `match_move` à `scope`** (constat 11).
7. **Retirer le code sans appelant** (constat 8) et le message de `match.md` qui va avec ; **corriger le refus de `save-as`** (constat 9).
8. Les mineurs 12 à 15 à la même passe.

---

# Passe 2 — relue le 2026-12-02

## Verdict : ❌ NON CONFORME

**Quatorze des quinze constats de la passe 1 sont réellement traités, et je les ai tous rejoués un par un** : `npm run db:test` est vert sur une base seedée, `npm run replay -- --from mate-in-nine` marche, le refus de `keep-as` sur un nom pris se déclenche, le code sans appelant est parti, et les deux correctifs de la base — le déclencheur sur la ligne d'une partie livrée et la clé élargie à `scope` — tiennent, vérifiés en SQL. **Mais `Docs/commandes/match.md` décrit encore `save-as`, `start-from` et `delete-position` comme des opérations sur des fichiers, avec deux sorties documentées que j'ai mesurées fausses** — c'est exactement la famille des bloquants 3 et 4, dans le fichier même que le compte rendu dit avoir « largement récrit » — et **`scripts/db-seed.ts` a rejoint la liste des fichiers hors couverture sans remplir la troisième des trois conditions que la règle du dépôt pose**.

## ⚠️ Ce que j'ai fait à l'environnement, et il faut le savoir

1. **J'ai lancé `npm run db:reset`**, donc effacé la base locale et rejoué les migrations, puis seedé. Elle ne portait **aucune partie à vous** avant (compté : 0 partie non livrée, 1 partie livrée, 2 débuts), donc rien n'a été perdu. Elle est repartie propre et seedée.
2. **J'ai lancé `npm run db:test` deux fois** — il ne remet pas la base à neuf avec le CLI installé ici (v3.4.0), les lignes ont survécu, comme la passe 1 l'avait déjà mesuré.
3. **J'ai effacé puis reposé le début de partie `armies-deployed`** pour mesurer ce que `delete-position` fait vraiment. `npm run db:seed -- --scope local` l'a remis. Vérifié : les deux débuts sont là.
4. **J'ai créé cinq parties et deux débuts de partie, et je les ai tous effacés.** Base à la fin : 0 partie à soi, 1 partie livrée, 2 débuts, 0 coup — l'état exact du seed.
5. **J'ai lancé `npm run replay -- --scope local full mate-in-nine`**, qui a écrit `packages/simulation/matches/mate-in-nine/` ; le dossier est passé à la corbeille du bureau (`gio trash`), pas effacé pour de bon.
6. **Le signet du rejeu** (`packages/simulation/replay.json`, ignoré par git) porte maintenant `{"id":"mate-in-nine","at":0}` au lieu de ce qu'il portait.
7. **J'ai démarré un serveur de développement sur le port 3001**, et je l'ai arrêté — vérifié, plus aucun processus `next dev`.
8. **J'ai cassé trois fichiers puis je les ai remis** pour compter les tests rouges. Les trois sont **octet pour octet** ce qu'ils étaient (`cmp` sur une copie prise avant) : `packages/simulation/src/match-store-db.ts`, `packages/simulation/src/store-open.ts`, `Docs/commandes/match.md`. **Rien n'est stagé, rien n'est commité.**

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **81 fichiers, 2653 tests, 0 échec**, en **54 s** — code 0. Recompté avec `--reporter=json` : 2653 / 2653 |
| `npm run coverage` | **100 %** — 4488 instructions, 3084 branches, 807 fonctions, 3801 lignes. **Conforme au compte rendu, chiffre pour chiffre** |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | zéro erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| **`npm run db:reset`** | vert — migration appliquée, puis `seeded local — 2 start(s) of a match, 1 match(es) shipped with the game` |
| **`npm run db:test`, juste après `db:reset`** | ✅ **Files=1, Tests=81, Result: PASS**. Relancée une seconde fois : **toujours 81, PASS**. Le bloquant 1 est levé |
| `npm run db:seed -- --scope local` relancée | 2 débuts, 1 partie livrée — pas 4 et 2 |
| **`npm run replay -- --scope local --from mate-in-nine`** | ✅ **code 0**, le plateau du §11 du PRD s'affiche, dix pièces et deux forteresses. Le bloquant 2 est levé |
| `npm run replay -- --scope local full mate-in-nine` | écrit les deux fichiers, 54 coups, 1714 lignes |
| `GET /simulation` *(serveur de développement)* | **200**, `failed: false`, et les trois listes **lues en base** : « the database — local », « le mat du §11 du PRD », `armies-deployed`, `checkmate-in-the-corner` |
| `POST /api/simulation` avec `{"scope":"local","words":[]}` | rend `references`, `positions` — depuis la base |
| ce que la suite laisse en base | **rien** : après `npm test` **puis** `npm run coverage`, 0 partie à soi, 0 coup, et exactement ce que le seed écrit |
| l'exemple de commande de `.claude/rules/build-test-dev-commands.md`, recopié mot pour mot | marche : `start` donne l'identifiant, `consecrate:white` passe, `delete` efface — *« deleted … — 1 move »* |

## Les quinze constats de la passe 1, un par un

| # | Traité ? | Comment je l'ai vérifié |
|---|---|---|
| 1 — `db:test` rouge sur une base seedée | ✅ | `db:reset` puis `db:test` : **81 tests, PASS**, deux fois. Les deux insertions pgTAP emploient maintenant `a-start-with-no-seed` et `a-start-of-this-test` dans `prod`, des noms que le seed n'écrit pas *(`match.test.sql:349-372`)* |
| 2 — la partie livrée injoignable au terminal | ✅ | `--from mate-in-nine` rend le plateau. La traduction est `asked()` *(`match-store-db.ts:222`)*, qui passe par `idOfShipped` quand le mot n'est pas un `uuid`. **Ligne cassée** → `const asked = word => word` : **8 tests rouges**, dont *« comes back from the store under the name one types »* et *« hands back nothing for a name nothing holds, rather than breaking »* |
| 3 — `--store` documenté 15 fois | ✅ | Il ne reste **5** emplois, et les cinq disent qu'il **n'existe plus** *(`match.md:404`, `replay.md:252`, `simulation.md:174`, `store-chosen.ts:12`, `EPIC-04`)*. Les 45 lignes du tableau des refus portent `--scope local` |
| 4 — les refus envoyaient fouiller `matches/` | ✅ | Les trois lignes documentées sortent **mot pour mot** de la commande : `there is no match called nowhere: look in the database — local`, pour `match … nowhere show board`, `replay --from nowhere` et `replay full nowhere`. Et le garde-fou pose maintenant `keptIn` comme la production : **ligne du document cassée** → `documented-errors.test.ts` rougit, nommément *« comes out of `npm run match -- --scope local nowhere show board`, word for word »* |
| 5 — `CARD_SIMULATION` n'isole plus rien | ✅ | La règle est récrite autour de *« ce qu'on crée, on l'efface »*, elle dit qu'il n'y a **pas de bac à sable**, donne la suite de commandes — **qui marche, recopiée telle quelle** — et la requête qui compte ce qui reste. Le retrait de `checkedToBeHere` est **déclaré à sa place** *(`saved-match.ts:1234-1240`)* et il est **justifié** : j'ai effacé `armies-deployed`, le fichier commité n'a pas bougé *(`git status` vide)*, et `npm run db:seed` l'a remis |
| 6 — la ligne `warn` écartée sur une raison fausse | ✅ | Le test est écrit *(`match-command.test.ts:782-808`)* et il est honnête : deux `keep-as` sur le même nom, code de sortie 1, `level: 40`, `why` contient `EEXIST`. Le commentaire dit en toutes lettres que la raison d'écartement était *« une mesure que je n'avais pas prise »* |
| 7 — le second refus de `checkedToWrite` inatteignable | ✅ | **Joué pour de vrai** : `keep-as mate-in-nine` sur une partie à moi imprime `there is already a reference called mate-in-nine: pick another name` — le message que `match.md:720` documente. La correction est `shippedAsTyped`, qui met les deux formes dans la liste. **Ligne cassée** → `return shipped` : **1 test rouge**, nommément *« is named among those one may not write on, under BOTH names »* |
| 8 — du code sans appelant | ✅ | **Supprimés, pas déplacés** : `MOVES`, `movesIn`, `moveWritten`, `checkedToForget`, `freeName`, `SAME_MILLISECOND`, `positionsNamed`, `replaysNamed`, `FOLDERS` — zéro occurrence de chacun dans `packages/simulation/src`, `scripts/` et `apps/web`. La baisse de **neuf** tests (2662 → 2653) correspond, recomptée avec `--reporter=json` |
| 9 — `save-as` renvoyait vers un fichier | ✅ | Le refus dit `there is already a start of a match called armies-deployed: pick another name`, sans chemin |
| 10 — le commentaire de `shipped` promettait plus que la base | ✅ | Un second déclencheur, `match_refuses_to_change_a_shipped_match`, est posé sur `match` en `before update … when (old.shipped)`. **Vérifié en SQL** : `update public.match set name = 'nope'` sur une ligne livrée lève `a match shipped with the game is not changed`, et le `delete` dont le seed se sert passe. Deux tests pgTAP le tiennent |
| 11 — la clé de `match_move` ignorait `scope` | ✅ | `primary key (match_id, n, scope)` *(migration:279)*. **Vérifié en SQL** : le coup 1 du même identifiant s'insère dans `local` **et** dans `prod`, deux lignes. Un test pgTAP épingle la clé |
| 12 — deux mots pour un concept | ⚠️ **à moitié** | Deux des trois phrases de `save-as` emploient le mot du glossaire ; **la troisième non** — voir le constat 4 ci-dessous |
| 13 — le glossaire nommait du code disparu | ✅ | `shippedOnDisk()` remplace `referencesListedOnDisk()`, et les dix symboles que les lignes neuves du glossaire nomment sont **tous déclarés** dans le paquet (vérifié un par un) |
| 14 — deux broutilles | ✅ | La double ligne vide est partie ; l'en-tête de `store-open.ts` ne parle plus de `--store` |
| 15 — le `catch` de la page n'était éprouvé par rien | ✅ | La logique est dans `openedOr` *(`apps/web/lib/simulation.ts:128`)*, qui est mesuré, avec **son cas témoin** : la base éteinte rend la phrase et `failed: true`, la base qui répond rend `failed: false`. Les deux assertions lisent **aussi** `where`, donc la page dit quel environnement a échoué |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1. `db:reset`, et la page montre débuts **et** parties de démonstration **lus en base** | ✅ | `GET /simulation` → 200, les trois listes ; `POST /api/simulation` les rend depuis la base |
| 2. Aucun écran, aucune commande ne lit un fichier de partie ; `--store` n'existe plus | ⚠️ | **Le code**, oui. **La documentation, non** : `Docs/commandes/match.md` décrit encore `save-as`, `start-from` et `delete-position` comme des opérations sur des fichiers, deux sorties documentées comprises (constat 1 ci-dessous) |
| 3. Les tests de la base parlent à la vraie base, et le compte rendu dit le ralentissement | ✅ | 54 s mesurées contre 70 s annoncées avant ; `vitest.setup.ts` charge `.env.local`, et la passe 1 avait mesuré 13 tests rouges avec une adresse injoignable |
| 4. `packages/simulation/matches/` est supprimé | ⚠️ | Supprimé, **mais `npm run replay -- full` le recrée** (mesuré). Voir le constat 6 |
| 5. `coverage` à 100 %, les deux `typecheck` à zéro, **`db:test` au vert** | ⚠️ | Les trois mesures sont bonnes. Mais le 100 % repose sur une exclusion que la règle du dépôt n'autorise pas (constat 2) |

## Constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `Docs/commandes/match.md` — `:16`, `:42`, `:54`, `:96`, `:205`, `:209`, `:224`, `:226`, `:285`, `:344`, `:361`, `:720` | **Onze lignes décrivent encore les débuts de partie comme des fichiers, et deux sorties documentées sont fausses — mesurées.** `:209` annonce `saved packages/simulation/positions/mon-essai.json — 5 pieces, lower opens, seed 2149610151` ; la commande imprime `saved the start of a match called a-review-essay — 2 pieces, lower opens, seed 1246095415`, et **aucun fichier n'apparaît** dans `positions/`. `:361` annonce `saved … — from packages/simulation/positions/checkmate-in-the-corner.json` ; la commande imprime `saved <id> — from the start of a match called checkmate-in-the-corner`. `:205` dit *« l'un lit `packages/simulation/positions/<nom>.json`, l'autre l'écrit »* — les deux lisent et écrivent la base. `:54` dit que `delete-position` efface *« son fichier, et sans retour »* : j'ai effacé `armies-deployed`, **le fichier n'a pas bougé** et `npm run db:seed` a remis la ligne. `:224` conseille de *« déplacer l'ancien soi-même »*, `:226` dit que *« le nom devient un nom de fichier »*, `:285` dit que les deux choses *« ne vivent pas au même endroit, et l'une est commitée »* — elles vivent toutes les deux en base. `:720` oppose le refus de `keep-as` à celui de `save-as`, *« qui nomme un dossier »* : il n'en nomme plus aucun. Et les deux titres — *« Partir d'une situation écrite dans un fichier »*, *« Les situations de départ écrites dans un fichier »* — portent le mot faux | **C'est le bloquant 3-4 de la passe 1, dans le même fichier, et le compte rendu dit l'avoir « largement récrit ».** Le tableau des refus a bien été reprise — il est tenu par `documented-errors.test.ts` —, mais **ce garde-fou ne lit que les messages de refus** : il ne voit ni les lignes `# →` ni la prose. Quiconque lit la page de `save-as` croit qu'elle écrit un fichier commité, et cherchera dans git une situation qui est en base |
| 2 | 🔴 bloquant | `vitest.config.ts:67` · `.claude/rules/build-test-dev-commands.md` | **`scripts/db-seed.ts` est sorti de la mesure de couverture, et aucun test ne le lance.** La règle du dépôt pose **trois** conditions pour rejoindre cette liste, *« et rien d'autre »* : être le fichier qu'un script du `package.json` appelle, ne porter aucune logique, et **être lancé pour de vrai par un test**. Les deux premières sont remplies ; la troisième non — `grep -rn "db-seed"` ne trouve aucun test, là où `show-board.ts`, `match.ts`, `replay.ts` et `check-cards.ts` ont chacun le leur (`show-board-command.test.ts`, `match-command.test.ts`, `replay.test.ts`, `card-report.test.ts`). Et ce n'est pas un détail de forme : le seul chemin qui lit `startsOnDisk()` et `shippedOnDisk()` ensemble, qui construit le client et qui rend un code de sortie **n'est éprouvé par rien**. Le compte rendu ne déclare pas cette exclusion | Une règle explicite du dépôt est enfreinte, et le 100 % de couverture couvre un fichier de moins sans que la mesure baisse — c'est le piège même que `scripts/measured.test.ts` existe pour nommer. Le remède est celui des quatre autres : un test qui lance `npm run db:seed` en sous-processus et lit ce qu'il imprime |
| 3 | 🟠 majeur | `implementation-artifacts/HANDOVER-STORY-4.3.md:94-104` | **Le compte rendu documente 7 corrections sur 15.** Son titre dit *« les 15 constats, traités le 2026-12-02 »* et son tableau ne porte que les constats **3, 4, 5, 8, 13, 14, 15**. Les constats **1, 2, 6, 7, 9, 10, 11 et 12** — dont les **deux bloquants** — n'ont **aucune ligne**. Je les ai vérifiés moi-même : sept sont réellement traités, le douzième ne l'est qu'à moitié. La règle du dépôt est explicite : *« Consigner les corrections dans `HANDOVER-STORY-<n>.md`, **une ligne par défaut** »* | Un relecteur doit redécouvrir huit corrections au lieu de les confronter, et c'est précisément une correction non consignée qui cache la seule qui soit incomplète (constat 4 ci-dessous). Le travail est fait ; le compte rendu ne le dit pas |
| 4 | 🟠 majeur | `packages/simulation/src/saved-match.ts:1353` et `:1352-1358` · `Docs/commandes/match.md:701` | **Le constat 12 n'est traité qu'aux deux tiers.** Deux des trois phrases de `save-as` emploient le mot du glossaire ; la troisième dit encore `a position name holds lowercase letters, digits and hyphens, as in a-start-of-mine`, et `match.md:701` la documente ainsi. Pire, le commentaire juste au-dessus argumente toujours : *« These files are committed in git, so overwriting erases versioned work »* et *« « move … away », not « delete it » »*. **`save-as` n'écrit plus aucun fichier** — vérifié : rien n'apparaît dans `positions/`, c'est `starts.keep()` qui écrit une ligne *(`scripts/match.ts:149`)* — et le message ne dit plus *« move … away »* depuis la correction du constat 9. Le commentaire justifie donc une phrase qui n'existe plus, par une raison qui n'est plus vraie | *« Un concept, un mot »* reste cassé dans une phrase que le joueur voit souvent, et un commentaire trompeur enverra le prochain lecteur protéger un fichier qui n'est pas en jeu |
| 5 | 🟡 mineur | `packages/simulation/src/saved-match.ts:1199-1201` | Le commentaire de `erasedPosition` dit : *« `positions/` **is committed**, so the file comes back with `git checkout`. That is worth knowing and **the sentence says it** »*. **La phrase ne le dit plus** — elle dit `erased the start of a match called <nom>` — et `git checkout` n'est plus le recours : le fichier n'est pas touché, c'est la **ligne** qui part, et elle revient avec `npm run db:seed`. Les deux faits sont mesurés | Un commentaire qui décrit une phrase qu'il n'a plus, et qui nomme le mauvais recours |
| 6 | 🟡 mineur | la story, critère de fin n° 4 · `.claude/rules/project-structure-module-organization.md:33-36` | Le critère dit *« `packages/simulation/matches/` est supprimé »*. **Il revient au premier `npm run replay -- full`** : j'ai lancé `full mate-in-nine` et le dossier s'est recréé avec ses deux fichiers (mesuré). Le compte rendu déclare bien que les deux fichiers de `full` restent des fichiers, mais la story affirme le contraire, et la règle de structure documente toujours ce dossier comme portant `match.json`, *« le journal … LA SOURCE »* — un fichier qui n'y est plus jamais écrit | Le critère de fin se lit comme tenu alors qu'il décrit un état transitoire, et la carte du dépôt envoie chercher la source des parties dans un dossier qui ne porte plus que deux affichages |
| 7 | 🟡 mineur | `packages/simulation/src/store-open.ts:117` · `apps/web/lib/simulation.ts:128` | **Deux mots du domaine neufs, absents du glossaire** : `shippedAsTyped` — *les parties livrées avec le jeu, sous les deux noms qu'on peut taper* — et `openedOr`. `.claude/rules/language.md` l'exige : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit »*. Les dix autres symboles neufs de la story y sont bien | Le glossaire est la source du vocabulaire ; deux notions de la story n'y ont pas de nom, et la prochaine story en inventera un second |
| 8 | 🟡 mineur | `implementation-artifacts/STORY-4.3-tout-en-base.md` | **La story n'a pas été touchée de cette passe** — son `git diff` est celui que la passe 1 a lu. Deux choses y manquent encore : la recommandation 4 demandait de dire comment un agent travaille désormais *« dans `.claude/rules/build-test-dev-commands.md` **et dans la story** »*, et seule la règle le porte ; et le compte rendu signale lui-même, depuis la livraison, qu'*« une partie gardée par `keep-as` n'apparaît à l'écran qu'après un `npm run db:seed`, et la story ne le disait pas »* — elle ne le dit toujours pas | Deux faits que seul le compte rendu porte, et un compte rendu est le récit d'une journée, pas la référence |
| 9 | 🟡 mineur | `Docs/commandes/replay.md:47-137`, `:323` · `packages/simulation/src/saved-match.ts` | Toute la promenade de `replay.md` se fait sur `--from 2026-10-21T15-30-42-803Z`, **un format d'identifiant qu'aucune commande ne produit plus depuis la 4.2** : la ligne recopiée rend `there is no match called 2026-10-21T15-30-42-803Z: look in the database — local` (mesuré). Et le refus lui-même conseille `as in --from 2026-10-04T11-01-51-585Z`. Le défaut vient de la 4.2, mais `replay.md` est récrit dans ce lot et la recommandation 3 de la passe 1 le nommait | Un lecteur recopie l'exemple, se fait refuser, et croit avoir tapé le mauvais identifiant alors que c'est le document qui donne un format mort |
| 10 | 🟡 mineur | `vitest.config.ts:45` | `**/*.testing.ts` est une exclusion **par motif**, et une **quatrième catégorie** que la règle ne connaît pas — elle dit *« seuls les points d'entrée des commandes »*. Le choix se défend : `db.testing.ts` est de l'échafaudage de test, comme `*.test.ts` qui est déjà exclu. Mais c'est un motif, donc **tout futur `*.testing.ts` sortira de la mesure sans que personne décide**, et le compte rendu ne le déclare pas | Une exclusion qui s'élargit toute seule, dans la seule mesure qui prouve quelque chose |

## Les règles neuves, et ce qui les tient — ce que j'ai cassé

Trois lignes cassées, les rouges comptées **nommément**, pas la suite entière. Et deux règles de la base éprouvées en SQL plutôt qu'en cassant du TypeScript, parce que c'est la base qui les tient.

| La règle | Ce que j'ai cassé | Combien de tests rouges, et lesquels |
|---|---|---|
| une partie livrée se nomme **par son nom** | `asked()` → `word => word` | **8**, dont *« comes back from the store under the name one types »*, *« hands back nothing for a name nothing holds, rather than breaking »*, *« plays on, start included, when a cursor names a match that is gone »* |
| la porte connaît une partie livrée sous **ses deux noms** | `shippedAsTyped()` → `return shipped` | **1**, nommément *« is named among those one may not write on, under BOTH names »* |
| le tableau des refus de `Docs/commandes/` ne mentira pas | `look in the database — local` → `look in packages/simulation/matches/` dans `match.md` | **1**, nommément *« comes out of `npm run match -- --scope local nowhere show board`, word for word »* |
| **la ligne** d'une partie livrée ne se change pas | `update public.match set name = …` sur une ligne `shipped` | la base refuse : `a match shipped with the game is not changed` — et le `delete` du seed passe. Deux tests pgTAP le tiennent |
| le même coup existe dans les **deux** environnements | deux `insert` de `(match_id, n)` identiques, `scope` différent | les deux passent, **2 lignes** — ce que l'ancienne clé rendait impossible |

**Ce que rien ne tient**, et c'est le constat 1 : les lignes `# →` et la prose de `Docs/commandes/`. Le garde-fou ne lit que les messages de refus.

## Les décisions attribuées à l'utilisateur

Les quatre sont dans la story, datées du 2026-12-01, avec ses mots entiers, et chacune se retrouve citée là où le code en découle. **Et la citation qui justifie la récriture de la règle des agents** — *« c'est aux agents qui travaillent de nettoyer leur merde !!! »* — est dans `.claude/rules/build-test-dev-commands.md`, avec sa date. Rien à redire.

## Ce qui est bien fait

- **Les deux bloquants sont réellement levés, et de la bonne façon.** `db:test` est vert sur une base **seedée**, pas sur une base vide, et les tests pgTAP disent dans leur commentaire pourquoi ils ont changé de nom. `--from mate-in-nine` marche par une traduction d'une ligne, au bon endroit — dans la porte, pas dans le point d'entrée.
- **Les deux correctifs de la base sont les bons**, et je les ai vérifiés sur la vraie base, pas sur le texte de la migration : le déclencheur refuse la modification **sans reconnaître qui écrit**, donc on ne le contourne pas en imitant le seed, et le seed n'en souffre pas parce qu'il efface au lieu de modifier.
- **Le constat 6 est traité avec une honnêteté rare** : le test porte en commentaire *« ma raison d'écartement était une mesure que je n'avais pas prise »*. C'est exactement ce que la règle demande.
- **Le code mort est supprimé, pas déplacé** — zéro occurrence des neuf symboles — et la baisse de neuf tests se recompte.
- **Le défaut trouvé hors rapport est réel et bien corrigé** : quatre tests qui se partageaient `a-start-of-mine` dans la vraie base ne passaient que dans leur ordre. `aNameOfItsOwn()` le règle, et la suite laisse la base intacte — compté avant et après.
- **Les mesures du compte rendu se reproduisent au chiffre près** : 81 fichiers, 2653 tests, 4488 / 3084 / 807 / 3801, 81 tests pgTAP. Pour la seconde passe de suite.

## Le lot n'est plus commitable d'un seul coup

`git status` porte **63 lignes**, `git diff --stat` **52 fichiers** (2179 insertions, 2287 suppressions), et **rien n'est commité**. Tout n'appartient pas à la story 4.3.

**Ce qui n'en est pas**, et qui est apparu depuis la passe 1 : `.claude/rules/supabase-legend-state-ecalis.md`, `planning-artifacts/EPIC-05-ecran-de-jeu.md`, `Docs/PRD.md`, `Docs/architecture.md`, `Docs/architecture/move-flow.md`, `Docs/colyseus/README.md`, `planning-artifacts/EPIC-04-application-et-plateau.md`, les comptes rendus et stories 4.1.3 / 4.1.4, et le renommage `STORY-5.1-les-cartes-en-base.md → STORY-4.4-les-cartes-en-base.md`. **Je ne les ai pas relus comme la story 4.3.**

> ### ⚠️ Et un fichier de règle porte une espace dans son nom
>
> `.claude/rules/state-management.md` est **supprimé**, et `.claude/rules/state-management .md` — avec une espace avant l'extension — est apparu à sa place, avec un contenu différent (son titre « # Gestion de l'état » a disparu ; il commence maintenant par une liste à puces brute). **Ce n'est pas un renommage** : git voit une suppression et un fichier non suivi.
>
> **Et il casse quatre liens**, dans trois règles qui pointent toutes vers `./state-management.md` : `rpc-onchangeremote.md`, `legend-state-create-updated-at.md` et `supabase-legend-state-ecalis.md`. Aucune ne mène plus à rien.
>
> Ça ne vient pas de la story 4.3, mais ça ne doit pas être commité tel quel.

⚠️ **Et un fichier est déjà stagé** : le renommage `STORY-5.1-les-cartes-en-base.md → STORY-4.4-les-cartes-en-base.md` est dans l'index (`git diff --cached` le montre, seul). Il y était avant ma relecture — **je n'ai rien stagé** — mais un `git commit` lancé sans réfléchir n'emporterait que lui.

## Ce que je recommande

1. **Reprendre la prose de `Docs/commandes/match.md`** (constat 1) : les deux sorties `# →` recopiées d'un vrai terminal, les deux titres, et les sept phrases qui parlent de fichiers. **Et se demander ce qui tiendra ces lignes-là**, puisque `documented-errors.test.ts` ne les voit pas.
2. **Écrire le test qui lance `npm run db:seed` pour de vrai** (constat 2), comme les quatre autres commandes en ont un — ou remettre `scripts/db-seed.ts` dans la mesure. La règle ne laisse pas de troisième choix.
3. **Consigner les huit corrections manquantes dans le compte rendu** (constat 3), une ligne par constat, les deux bloquants compris.
4. **Finir le constat 12** (constat 4) : la troisième phrase de `save-as`, sa ligne dans `match.md:701`, et le commentaire qui l'entoure.
5. Les mineurs 5 à 10 à la même passe — en particulier le critère de fin n° 4 de la story, qui affirme plus que ce que le code fait.
6. **Séparer le lot avant de committer**, et régler le nom de fichier avec une espace.

---

# Passe 3 — relue le 2026-12-02

## Verdict : ❌ NON CONFORME

**Les dix constats de la passe 2 sont traités, et j'ai rejoué chacun : le test du seed existe et il attrape pour de vrai, les deux projets de `vitest.config.ts` ne font perdre aucun fichier ni à la suite ni à la mesure, et toutes les mesures du compte rendu se reproduisent au chiffre près.** Mais la correction du constat 2 a introduit un défaut neuf et grave — **`npm test` efface désormais tous les débuts de partie que l'utilisateur a écrits avec `save-as` en `--scope local`**, ce que le dépôt affirme trois fois ne jamais arriver —, et **trois des sorties de `Docs/commandes/match.md` sont toujours fausses**, mesurées, dans le fichier même où le compte rendu dit avoir « refait la partie du document pour de vrai ».

## ⚠️ Ce que j'ai fait à l'environnement

1. **Je n'ai lancé aucun `db:reset`.** La base était à l'état du seed quand j'ai commencé — 0 partie à vous, 1 partie livrée, 2 débuts, 0 coup — et elle y est revenue, vérifié en SQL à la fin.
2. **J'ai créé quatre parties et trois débuts de partie** (`mon-essai` deux fois, `a-start-the-user-made`) pour mesurer les sorties du document et pour reproduire le constat 1 ci-dessous. **Tous effacés** avec les verbes du dépôt (`delete`, `delete-position`).
3. **J'ai gardé une partie de référence** (`keep-as mon-essai`) ; le dossier `packages/simulation/replays/mon-essai/` est passé à la **corbeille du bureau** (`gio trash`), pas effacé. `git status packages/simulation/replays/` est propre, et `replays/` ne porte plus que `mate-in-nine`.
4. **J'ai cassé deux fichiers, puis trois fois une ligne, et je les ai remis** : `Docs/commandes/match.md` (deux fois) et `scripts/db-seed.ts`. Les deux sont **octet pour octet** ce qu'ils étaient — `cmp` contre une copie prise avant, vérifié une dernière fois à la fin.
5. **J'ai relancé `npm run db:seed -- --scope local`** après avoir remis `scripts/db-seed.ts`, pour reposer ce que le dépôt livre.
6. **Le signet du rejeu** (`packages/simulation/replay.json`, ignoré par git) a changé : `npm run replay -- --scope local --from mate-in-nine` l'a réécrit.
7. **Je n'ai démarré aucun serveur de développement**, et **je n'ai jamais tapé `--scope prod`.** Rien n'est stagé, rien n'est commité.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **83 fichiers, 2662 tests, 0 échec**, en **58,9 s** — code 0. Le compte rendu annonce 83 / 2662 / 63 s : conforme |
| `npm run coverage` | **100 %** — **4488** instructions, **3084** branches, **807** fonctions, **3801** lignes. **Conforme au compte rendu, chiffre pour chiffre**, pour la troisième passe de suite |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | zéro erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | ✅ **Files=1, Tests=81, Result: PASS** |
| `npm run replay -- --scope local --from mate-in-nine` | ✅ `replaying mate-in-nine — 54 moves`, code 0, le plateau du §11 s'affiche |
| `npm run db:seed -- --scope local` | `seeded local — 2 start(s) of a match, 1 match(es) shipped with the game` |
| ce que la suite laisse en base | **0 partie à vous, 1 partie livrée, 2 débuts, 0 coup** — l'état du seed, compté en SQL avant et après |
| **les fichiers de test que la suite exécute** | **83**, et il y a **83** fichiers `*.test.ts`/`*.test.tsx` dans le dépôt hors `node_modules`. **Aucun n'échappe à la suite** |
| **les fichiers que la couverture mesure** | **73**, et j'ai recalculé la liste attendue depuis `include`/`exclude` : **73**, les mêmes, ni un de trop ni un de moins. **Aucun n'échappe à la mesure** |

## Les dix constats de la passe 2, un par un

| # | Traité ? | Comment je l'ai vérifié |
|---|---|---|
| 1 — onze lignes de `match.md` décrivaient des fichiers, deux sorties fausses | ⚠️ **à moitié** | **Le mécanisme est corrigé** : les deux titres portent le mot juste, `:205`, `:224`, `:226`, `:285` et `:720` sont récrits, et `save-as`/`start-from` ne nomment plus de fichier. **Mais trois sorties restent fausses, mesurées** — voir le constat 2 ci-dessous — et **trois phrases parlent encore de fichiers**, voir le constat 3 |
| 1 bis — ce qui tiendra ces lignes-là | ✅ | `scripts/documented-paths.test.ts` existe et **attrape pour de vrai** : j'ai remis la phrase fautive (`l'un lit packages/simulation/positions/<nom>.json, l'autre l'ecrit`) → **1 test rouge, nommément** *« names packages/simulation/positions/ only where it says db:seed or la table `match_start` »*, et il imprime le fichier, la ligne et la phrase. Restauré octet pour octet. Ses limites sont réelles et déclarées : voir le constat 3 |
| 2 — `scripts/db-seed.ts` hors couverture sans son test | ✅ *(mais voir le constat 1)* | `scripts/db-seed.test.ts` lance la commande **en sous-processus**, comme les quatre autres. **Les trois conditions de la règle sont remplies, une par une** : c'est bien le fichier que `"db:seed": "tsx scripts/db-seed.ts"` appelle ; il ne porte aucune logique — argv, `.env.local`, le client, `seedWith`, une phrase, un code de sortie ; et il est lancé pour de vrai. **Ligne cassée** → `starts: startsOnDisk()` devient `starts: []` : **3 tests rouges**, nommément *« poses what the repository ships, and says how much of it »*, *« leaves the rows where the page and the commands read them »*, *« is idempotent: seeding twice leaves exactly the same count »*. Les deux nombres de la phrase sont bien comptés sur le disque, pas écrits dans le test |
| 2 bis — les deux projets de `vitest.config.ts` | ✅ **et le mécanisme tient vraiment** | Je ne me suis pas contenté de lire le commentaire. **`include` du projet `repo` est mot pour mot celui qu'il y avait au niveau racine** avant la story, plus `scripts/db-seed.test.ts` en `exclude` ; le projet `seed` ne porte que ce fichier. **Donc il n'est compté qu'une fois** — 83 fichiers exécutés pour 83 sur le disque. **`setupFiles` est hérité** par `extends: true`, pas recopié, donc les deux projets reçoivent `vitest.setup.ts`. **Et `groupOrder` n'est pas un coup de chance** : j'ai lu l'ordonnanceur de vitest 4.1.11 — `groupSpecs()` indexe les groupes par `sequence.groupOrder`, et `executeTests` les parcourt dans l'ordre avec `await Promise.allSettled(…)` **par groupe** *(`node_modules/vitest/dist/chunks/cli-api.CnMVyzaz.js:3762-3780`)*. Le groupe 1 ne part donc qu'une fois le groupe 0 entièrement fini. La sortie le montre aussi : les tests du seed s'affichent sous l'étiquette `|seed|`. **Et la couverture n'a pas bougé d'un fichier** (73 = 73, liste recalculée) |
| 3 — le compte rendu documentait 7 corrections sur 15 | ✅ | Les quinze lignes sont là, chacune avec ce qui a été cassé et le nombre de rouges. J'ai rejoué deux de ces mesures *(constats 2 et 2 bis de la passe 2)* et les deux donnent le chiffre annoncé |
| 4 — le constat 12 traité aux deux tiers | ✅ | La troisième phrase dit `the name of a start of a match holds lowercase letters, digits and hyphens, as in a-start-of-mine` *(`saved-match.ts:1358`)*, `match.md:707` la documente, et **le garde-fou la tient** : ligne du document cassée → **2 tests rouges**, nommément *« covers what the views can throw: "the name of a start of a match holds…" »* et *« comes out of `npm run match -- --scope local … save-as Mon_Essai`, word for word »*. Le commentaire qui justifiait le refus par « ces fichiers sont commités dans git » est parti |
| 5 — le commentaire de `erasedPosition` | ✅ | *(`saved-match.ts:1205-1212`)* : un début de partie est une ligne, aucun fichier ne bouge, celui que le dépôt livre revient au prochain `npm run db:seed`, celui qu'on a écrit soi-même ne revient pas. **Les trois faits sont vrais** — j'ai effacé `a-start-the-user-made` et aucun fichier n'a bougé |
| 6 — le critère de fin n° 4 affirmait plus que le code ne fait | ✅ | Le critère dit maintenant *« il ne porte plus aucune partie quand il revient »*, avec la mesure. **Et la carte du dépôt est corrigée** : `project-structure-module-organization.md` nomme les trois portes et porte l'avertissement daté. *(Une broutille de forme, constat 8 ci-dessous.)* |
| 7 — deux mots du domaine absents du glossaire | ✅ | `shippedAsTyped` *(`language.md:193`)* et `openedOr` *(`:194`)*, avec ce qu'ils font. **Les deux symboles existent bien** aux endroits annoncés — `store-open.ts:117` et `apps/web/lib/simulation.ts:128` |
| 8 — la story n'avait pas été touchée | ✅ | Les deux sections sont écrites : *« Comment un agent travaille désormais »* et *« Une partie gardée par `keep-as` n'apparaît qu'après un `npm run db:seed` »*, chacune avec sa date et le constat dont elle vient |
| 9 — `replay.md` promenait sur un format d'identifiant mort | ✅ *(sauf `match.md`, constat 9 ci-dessous)* | Le refus du code conseille un `uuid` v7 réel *(`saved-match.ts:1998` et `:2013`)*, et `replay.md:337` le documente ainsi. `replay.md:48-53` porte un avertissement daté qui **donne la phrase exacte que la recopie produit** — je l'ai vérifiée en la recopiant |
| 9 bis — `Docs/moteur/simulation.md` | ✅ **et l'écart déclaré est honnête** | **Aucune ligne de commande de cette page n'est plus sans `--scope`** — je l'ai vérifié par un `grep` sur tout `Docs/` : il ne reste que des phrases de prose et un chemin de fichier, pas une ligne à taper. Son §7 donne le tableau des quatre endroits et il est exact ; son encadré du début dit que les parties sont en base et que `CARD_SIMULATION` n'est plus un bac à sable ; et son avertissement du haut *(ligne 21)* dit que ses sorties sont des archives d'avant la 4.2. **L'écart est déclaré au bon niveau** : ce qui était mesurablement faux est corrigé, et rejouer toute la page est bien un chantier à part |
| 10 — une exclusion de couverture par motif | ✅ | `packages/simulation/src/db.testing.ts`, le fichier. Et c'est aujourd'hui **le seul** `*.testing.ts` du dépôt, donc la liste des fichiers mesurés est **identique** à ce qu'elle était sous le motif — recalculée, 73 contre 73 |
| hors story — le nom de fichier avec une espace | ✅ | `.claude/rules/state-management.md` est de retour, et git le voit comme une **modification** du fichier d'origine, pas comme une suppression : l'historique est préservé. Les **quatre** liens de `rpc-onchangeremote.md`, `legend-state-create-updated-at.md` et `supabase-legend-state-ecalis.md` mènent de nouveau quelque part, vérifié un par un. Son titre est revenu. ⚠️ Ce qu'il **ne porte plus** est dit au constat 11 |

## Constats de la passe 3

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/simulation/src/seed.ts:108` · `scripts/db-seed.test.ts` · `vitest.config.ts` | **`npm test` efface tous les débuts de partie que l'utilisateur a écrits avec `save-as` en `--scope local`.** `seedWith` commence par `rows.remove(START_TABLE, { scope })` — **sans filtre** : il ne retire pas « ce qu'il avait écrit », il retire **tout** ce que la table porte pour cet environnement. Les parties, elles, sont bien protégées par `{ scope, shipped: true }`. Jusqu'à cette passe le seed n'était lancé par aucun test ; depuis que `scripts/db-seed.test.ts` existe, **la suite le lance trois fois en `--scope local`**. **Reproduit** : j'ai créé une partie, fait `save-as a-start-the-user-made` *(la base en portait trois)*, lancé `npx vitest run scripts/db-seed.test.ts` → **6 tests verts, et le début a disparu** ; il n'en restait que les deux du seed. Et le dépôt affirme le contraire **à quatre endroits** : le commentaire de `seed.ts` — *« Elle ne touche à aucune partie à vous »* —, `language.md` — *« et ne touche à aucune partie qu'on joue »* —, le titre de `base.md:91` — *« Elle écrit par-dessus, et ne touche à aucune de vos parties »* — et le commentaire de `scripts/db-seed.test.ts` lui-même : *« il n'y écrit **rien à lui** : le seed écrit par-dessus ce qu'il avait écrit, donc il ne reste rien à effacer »*. ⚠️ **Et c'était écrit dans le dépôt depuis la livraison** : `packages/simulation/src/db.testing.ts:17-23` dit, mesuré le 2026-12-01, *« Le seed efface **tous** les débuts de partie de son environnement avant de réécrire […] **Ses tests à lui vont donc dans `prod`**, que personne d'autre n'emploie »*. Le test neuf fait exactement l'inverse. Le `groupOrder` de `vitest.config.ts` ne règle que la **course** entre tests ; il ne protège rien de ce que l'utilisateur a écrit, et son commentaire ne nomme le problème que comme *« trois tests ont rougi »* | **La correction d'un constat de couverture a rendu `npm test` destructeur de données de l'utilisateur**, en silence : la suite est verte, et le début effacé ne revient par aucun `db:seed` puisque aucun fichier ne le porte. C'est, mot pour mot, la colère de 2026-10-21 — *« c'est aux agents qui travaillent de nettoyer leur merde »* — mais en pire, parce qu'ici ce n'est plus un agent qui laisse quelque chose, c'est la suite de tests qui **détruit**. Et la seconde assertion du test *« leaves the rows where the page and the commands read them »* exige l'égalité exacte avec `startsOnDisk()` : elle ne peut passer **que** parce que la destruction a eu lieu, donc elle la cache |
| 2 | 🔴 bloquant | `Docs/commandes/match.md:209`, `:236`, `:278` | **Trois sorties documentées sont fausses, et je les ai mesurées** en rejouant la partie du document — sa position, son camp qui ouvre, ses commandes dans l'ordre. ⚠️ `:209` annonce `… — 2 pieces, **lower** opens, seed …` ; la commande imprime `saved the start of a match called mon-essai — 2 pieces, **upper** opens, seed 3330651650`. Le `start` du document se termine par `upper` et sa propre sortie dit *« turn 1 — upper to play »* : **« lower opens » ne peut sortir d'aucune exécution de cette partie**. ⚠️ `:236` annonce `kept … — **2 moves**` et `:278` `deleted … — **2 moves**, and everything that was kept of it` ; les deux commandes impriment **« 1 move »**. La suite du document ne produit **qu'un** coup enregistré : `lower deck …` et `upper deck …` **ne sont pas des coups** *(vérifié en SQL : la table `match_move` n'en porte qu'un, `upper consecrate:white`)*, et l'exemple à la virgule `move:e8:e7,endTurn`, s'il est joué, en écrit **deux**, ce qui donnerait 3. **2 est injoignable dans les deux lectures.** Or le compte rendu dit : *« j'ai refait la partie du document pour de vrai, avec sa position, et recopié ce que le terminal rend »* et *« j'ai aussi mesuré `rename`, `keep-as` et `delete` sur cette même partie, et corrigé l'identifiant et le compte de coups des trois sorties »*. **Des trois, seul `rename` est juste** — je l'ai rejoué et il tombe au caractère près, comme `start-from` *(`:362`)* et `delete-position` *(`:291`)* | `.claude/rules/doc-du-moteur.md` est explicite : *« Aucun exemple écrit de tête. Chaque sortie de commande a été recopiée du terminal. »* La règle est enfreinte, et elle l'est **sur l'affirmation même que le compte rendu met en avant** — c'est le défaut que `.claude/rules/story-workflow.md` nomme le plus cher : *« une mesure non prise est fausse »*. Le mécanisme est juste maintenant ; les nombres mentent, et ce document n'a d'autre crédit que « c'est copié d'un terminal » |
| 3 | 🟠 majeur | `Docs/commandes/match.md:29`, `:266`, `:547` · `Docs/commandes/simulation.md:5` | **Quatre phrases décrivent encore des fichiers, et le test neuf n'en voit aucune.** `match.md:29` — la ligne du sommaire — dit *« Ce qu'une partie garde sur le **disque** »* et pointe sur `#ce-quune-partie-garde-sur-le-disque` : **ce titre n'existe plus**, il s'appelle *« Où chaque chose est gardée »* *(`:472`)*. Donc le mot est faux **et** le lien est mort. Le compte rendu dit avoir changé *« les deux lignes du sommaire »* ; c'est la troisième. `match.md:266` justifie le refus d'écrire sur une partie de référence par *« Les parties s'écrivent dans `matches/`, donc jouer un coup sur une référence créerait `matches/<le même nom>/` »* — **ce mécanisme n'existe plus**, une partie est une ligne. `match.md:547` dit *« `matches/` est ignoré par git : les parties ne sont nulle part ailleurs, et une conversion ratée les perdrait »* — elles sont en base. `simulation.md:5` dit que la page fait tout ce que les deux commandes font *« **sur les mêmes fichiers** »* — sur la même base. ⚠️ **Et voilà ce que `documented-paths.test.ts` ne voit pas**, au-delà de ce que son commentaire déclare : il cherche les chemins **entiers** `packages/simulation/matches/` et `packages/simulation/positions/`, donc un `matches/` **nu** lui échappe — et c'est exactement sous cette forme que les deux phrases de `match.md` ont survécu. Il ne lit que **5** des 16 fichiers de `Docs/commandes/`, par une liste écrite à la main, et rien hors de ce dossier | C'est la famille du bloquant 1 de la passe 2, **troisième passe de suite dans le même fichier**. Le garde-fou neuf est utile, mais il a été mesuré sur la phrase qu'on venait de retirer, pas sur celles qui restaient : un `grep matches/` dans `Docs/commandes/` les donnait toutes les trois en une seconde |
| 4 | 🟠 majeur | `.claude/rules/build-test-dev-commands.md:19`, `:20`, `:22`, `:28` | **La règle des commandes — modifiée dans ce lot — n'a pas suivi la story.** `:19` dit encore que `npm run replay` *« cherche dans **deux dossiers** (4.1.7) : `matches/`, les vôtres, puis `replays/`, les parties de référence que le dépôt livre »* : **il lit la base**, et ce n'est plus vrai depuis cette story. `:22` dit que la page travaille *« sur les **mêmes fichiers** »*. `:19` et `:20` donnent toutes leurs lignes **sans `--scope`**, devenu obligatoire. La note de `:24` dit que *« les commandes Supabase arrivent à l'Epic 5 »* alors que **cinq** existent aujourd'hui, et **aucune** n'a sa ligne dans le tableau. Et `:28` énumère les exclusions de couverture — *« **Seuls** les points d'entrée des commandes sont exclus — `show-board.ts`, `check-cards.ts`, `match.ts` et `replay.ts` »* — alors que `vitest.config.ts` en exclut **cinq**, plus `db.testing.ts`, qui est une catégorie que la règle ne connaît pas | C'est la règle qu'un agent lit **avant** de lancer quoi que ce soit. Elle lui dit où chercher une partie (faux), lui donne des lignes qui échouent, et lui cache qu'une cinquième commande est hors mesure — dans le seul fichier où le dépôt a décidé que cette liste serait tenue nommément |
| 5 | 🟠 majeur | `Docs/commandes/test.md` | **La page de `npm test` ne dit nulle part que les tests exigent la base.** C'est la décision D de la story — *« c'est intolérable, il faut réaliser des tests qui testent la vraie base »* — et le critère de fin n° 3. Aujourd'hui `npm test` sans `supabase start` donne une volée de tests rouges *(13, mesurés à la passe 1)*, et le fichier qui explique la commande ne nomme ni `npm run db:start`, ni Docker, ni `.env.local`. Il dit en plus qu'elle exécute *« les fichiers `packages/*/**/*.test.ts` et `scripts/**/*.test.ts` »* — il manque `apps/web/**/__tests__/**`, et les deux projets neufs n'y sont pas | Quelqu'un qui clone le dépôt et suit la documentation obtient une suite rouge et aucune phrase pour lui dire pourquoi. Une ligne suffirait, et la story l'avait annoncée : *« `npm test` exigera `supabase start`. Un dépôt cloné ne se teste plus sans Docker. »* |
| 6 | 🟡 mineur | `Docs/commandes/coverage.md:63` | Le tableau dit : *« les **quatre** points d'entrée des commandes — `scripts/show-board.ts`, `scripts/check-cards.ts`, `scripts/match.ts`, `scripts/replay.ts` »*. Il y en a **cinq** depuis cette story, et `packages/simulation/src/db.testing.ts` en plus. `:53` annonce par ailleurs *« quarante-deux fichiers »* mesurés, mesurés le 2026-10-25 ; il y en a **73** | Le document dont le métier est de dire ce qui échappe à la mesure ne nomme pas ce qui y échappe. C'est le compte qui rouille, exactement ce que `.claude/rules/doc-du-moteur.md` interdit pour le §8 du moteur |
| 7 | 🟡 mineur | `Docs/commandes/replay.md:22` | Le sommaire pointe sur `#revoir-une-partie-que-la-base-porte` ; **aucun titre ne porte ce nom** — la section s'appelle *« Les parties qu'on rejoue — les vôtres, et celles que le jeu livre »* *(`:304`)*. Le lien est mort, et il a été introduit dans ce lot : il ne l'était pas à `HEAD`. *(Un troisième lien mort, `match.md:54` → `#garder-une-position-…--save-as`, existait **déjà** avant ce lot : il n'est pas de cette story, mais il se corrige dans le même geste.)* | Deux sommaires sur trois mènent dans le vide, dans les deux pages que cette story a le plus récrites |
| 8 | 🟡 mineur | `.claude/rules/project-structure-module-organization.md:40` · `:37` | L'avertissement neuf — *« Une partie n'est plus un fichier »* — est posé **à l'intérieur du bloc de code** qui dessine l'arborescence *(la clôture est à `:72`)*. Il s'affichera donc en caractères bruts, `**` compris, au milieu de l'arbre des dossiers. Et `:37` écrit `matches/<id>/  IGNORÉ par git — et DEUX AFFICHAGES, plus la partie (4.3) :` : *« plus la partie »* se lit d'abord comme *« et la partie en plus »*, soit l'inverse de ce qui est voulu | Le fait est juste, sa forme le cache. `.claude/rules/parler-clair.md` demande qu'une phrase se comprenne à la première lecture |
| 9 | 🟡 mineur | `Docs/commandes/match.md:565`, `:613` | Deux blocs de `match.md` promènent sur `2026-10-21T15-31-11-470Z` et `2026-10-21T15-31-10-431Z` — **le format d'identifiant mort**, celui d'avant la 4.2 —, et **sans aucun avertissement**, là où `replay.md:48` et `Docs/moteur/simulation.md:21` en portent un, daté. Le compte rendu annonce que *« les sorties archivées portent un avertissement daté »* : c'est vrai des deux autres pages, pas de celle-ci | Le lecteur recopie, se fait refuser, et croit avoir mal tapé. C'est le constat 9 de la passe 2, traité dans deux fichiers sur trois |
| 10 | 🟡 mineur | `.claude/rules/language.md:181` | La ligne du glossaire sur `Context.keptIn` finit par *« **Absente, ce sont les deux dossiers** »*. **Ce n'est plus vrai** : le repli `FOLDERS()` a été supprimé au constat 8 de la passe 1, et `textOf` ne dit plus rien du tout quand `keptIn` manque *(`saved-match.ts:2081`)*. Le glossaire a été modifié dans ce lot, et cette moitié de phrase y est restée | Le glossaire décrit un comportement retiré par la passe 1 du même lot |
| 11 | 🟡 mineur | `Docs/commandes/base.md:5-12` · `:3` | Le titre dit *« Les **quatre** commandes »* et le tableau en liste quatre — `db:seed` n'y est pas, alors que la page lui consacre une section entière *(`:83`)* et que `Docs/commandes/README.md:45` renvoie ici pour elle. Il y en a **cinq**. Et la page s'annonce *« Story 4.2 »* en portant le travail de la 4.3 | La liste d'en-tête d'une page de référence ne dit pas tout ce que la page documente |
| 12 | 🟡 mineur | `Docs/PRD.md:968` et `:973` | Les deux lignes de commande du §11 — `npm run match -- start-from armies-deployed` et `npm run replay -- --from mate-in-nine` — **échouent**, mesurées : `--scope local or prod is needed: it is never guessed`. C'est cette story qui a rendu l'option obligatoire. ⚠️ **Et c'est la ligne même que le bloquant 2 de la passe 1 citait** comme raison de rendre la partie livrée joignable : elle est joignable, et la ligne du PRD ne marche toujours pas | Le refus est clair, donc le coût est petit — mais `Docs/PRD.md` est le document que l'utilisateur lit, et il donne deux lignes qui ne marchent pas |

## Les règles neuves, et ce qui les tient — ce que j'ai cassé

Trois lignes cassées, les rouges comptées **nommément**. Et un défaut reproduit sur la vraie base plutôt que par une ligne cassée, parce que c'est la base qui le porte.

| La règle | Ce que j'ai cassé | Combien de tests rouges, et lesquels |
|---|---|---|
| `Docs/commandes/` ne nomme plus `positions/` hors du seed | une phrase fautive remise dans `match.md` | **1**, nommément *« names packages/simulation/positions/ only where it says db:seed or la table `match_start` »* — et il imprime le fichier, la ligne et la phrase |
| le point d'entrée du seed pose ce que le dépôt livre | `starts: startsOnDisk()` → `starts: []` | **3**, nommément *« poses what the repository ships, and says how much of it »*, *« leaves the rows where the page and the commands read them »*, *« is idempotent: seeding twice leaves exactly the same count »* |
| le refus du nom d'un début de partie dit le mot du glossaire | la ligne de `match.md:707` | **2**, nommément *« covers what the views can throw: "the name of a start of a match holds…" »* et *« comes out of `npm run match -- --scope local … save-as Mon_Essai`, word for word »* |
| *(le défaut du constat 1)* **le seed ne touche pas à ce qui est à vous** | rien — j'ai écrit un début de partie, puis lancé le test du seed | **0 test rouge, et le début effacé.** C'est le pire résultat possible : la suite est verte et la donnée est partie |

**Ce que rien ne tient encore** : la prose de `Docs/commandes/` autre que les chemins entiers et les messages de refus. Le test neuf attrape une forme, nommée dans son commentaire ; les quatre phrases du constat 3 sont passées à côté.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1. `db:reset`, et la page montre débuts **et** parties de démonstration **lus en base** | ✅ | Tenu aux passes 1 et 2, et la base porte bien les trois listes : 1 partie livrée, 2 débuts, vérifié en SQL |
| 2. Aucun écran, aucune commande ne lit un fichier de partie ; `--store` n'existe plus | ⚠️ | **Le code**, oui. **La documentation**, presque : quatre phrases décrivent encore des fichiers *(constat 3)*, et la règle des commandes aussi *(constat 4)* |
| 3. Les tests de la base parlent à la vraie base, et le compte rendu dit le ralentissement | ⚠️ | Ils y parlent, et le compte rendu donne 70 s → 55 s. **Mais `Docs/commandes/test.md` ne dit pas que la base est désormais exigée** *(constat 5)*, et la façon dont ils y parlent détruit des données de l'utilisateur *(constat 1)* |
| 4. `matches/` ne porte plus aucune partie quand il revient | ✅ | Corrigé à la passe 2, et mesuré : `replay -- full` n'y écrit que ses deux affichages |
| 5. `coverage` à 100 %, les deux `typecheck` à zéro, `db:test` au vert | ✅ | 100 % — 4488 / 3084 / 807 / 3801, les deux `typecheck` à zéro, `db:test` **81 tests PASS**. **Et le 100 % repose maintenant sur une exclusion légitime** : les trois conditions de la règle sont remplies pour `scripts/db-seed.ts`, vérifiées une par une |

## Les décisions attribuées à l'utilisateur

Les quatre sont dans la story, datées du 2026-12-01, avec ses mots entiers. La citation qui justifie la récriture de la règle des agents y est aussi. **Rien d'inventé, rien d'invérifiable.** Et la décision D est citée à trois endroits du code — `vitest.setup.ts`, `db.testing.ts`, la story — toujours dans les mêmes mots.

## Ce qui est bien fait

- **Les deux projets de `vitest.config.ts` sont une bonne correction, et elle tient.** Je suis allé lire l'ordonnanceur de vitest au lieu de croire le commentaire : les groupes s'attendent vraiment. Aucun fichier de test n'échappe à la suite *(83 = 83)*, aucun fichier de production n'échappe à la mesure *(73 = 73, liste recalculée depuis `include`/`exclude`)*, et `setupFiles` est hérité au lieu d'être recopié.
- **`scripts/db-seed.test.ts` est un vrai test, pas une formalité.** Il lance la commande en sous-processus, et ses deux nombres sont **comptés sur le disque** au lieu d'être écrits dans le test — donc un début de partie ajouté au dépôt ne le fera pas rougir. Cassé, il rougit trois fois.
- **L'écart déclaré sur `Docs/moteur/simulation.md` est honnête**, et je l'ai vérifié : aucune ligne à taper n'y est sans `--scope`, le §7 est exact, et l'avertissement du haut dit que le reste est une archive. C'est la bonne façon de déclarer un chantier.
- **Le constat 4 est tenu par un test, pas par une relecture** : casser la ligne du document fait rougir deux tests nommés. C'est ce que la règle demande.
- **Les trois mesures du compte rendu se reproduisent au chiffre près, pour la troisième passe de suite**, et la base est rendue exactement comme elle a été prise.
- **La règle de structure est corrigée au bon endroit** : elle nomme les trois portes et dit, daté, ce qui a changé.

## Le lot

`git status` porte **66 lignes**, `git diff --stat` **54 fichiers** (2489 insertions, 2355 suppressions), et **rien n'est commité**.

**Ne sont pas de la story 4.3, et je ne les ai pas relus comme tels** : `.claude/rules/supabase-legend-state-ecalis.md`, `.claude/rules/parler-clair.md`, `planning-artifacts/EPIC-05-ecran-de-jeu.md`, `planning-artifacts/EPIC-04-application-et-plateau.md`, `Docs/PRD.md` *(sauf les deux lignes du constat 12, qui sont une conséquence directe de cette story)*, `Docs/architecture.md`, `Docs/architecture/move-flow.md`, `Docs/colyseus/README.md`, et les comptes rendus et stories 4.1.3 / 4.1.4.

⚠️ **Le renommage `STORY-5.1-les-cartes-en-base.md → STORY-4.4-les-cartes-en-base.md` est toujours seul dans l'index** — il y était avant ma relecture, **je n'ai rien stagé**. Un `git commit` lancé sans réfléchir n'emporterait que lui.

### Ce que `.claude/rules/state-management.md` porte maintenant — et ce qu'il ne porte plus

Le fichier est revenu sous son nom, git le voit comme une modification, et les quatre liens marchent. **Mais son contenu a changé**, et le compte rendu le dit sans dire quoi : trois choses décidées ont disparu avec l'ancienne version —

- **la version épinglée exactement**, `3.0.0-beta.43`, et le raisonnement derrière *(pas de `^` sur une préversion sans journal des changements)* ;
- **la frontière** : *« `packages/engine` n'importe jamais Legend State »*, et *« la vérité de la partie est dans le moteur »* ;
- la liste des imports de ce projet, et *« ni `observer`, ni `.get()` dans un composant »*.

**Les deux premières survivent ailleurs** — `planning-artifacts/etude-legend-state-v3-beta.md` porte la décision de l'épinglage avec ses mesures, `apps/web/package.json:17` porte la version, et la règle de structure porte la frontière du moteur. Donc rien n'est **perdu**, et ce n'est pas de cette story. Mais la règle est passée d'un texte écrit pour ce dépôt à un texte repris d'ENRProCalc, et ça se décide dans une story, pas dans un lot où ça ne se voit pas.

## Ce que je recommande

1. **Régler le constat 1 avant tout** : le seed ne doit pas emporter ce que l'utilisateur a écrit, ou son test ne doit pas tourner en `--scope local`. `packages/simulation/src/db.testing.ts:17-23` donne déjà la réponse écrite par la même main — *« ses tests à lui vont dans `prod` »*. Et **un test témoin** : un début de partie écrit avant le seed doit être **encore là** après. Les quatre phrases du dépôt qui promettent le contraire se corrigent ou se vérifient, selon le choix retenu.
2. **Rejouer les trois sorties fausses de `match.md`** *(constat 2)* sur la partie du document, à sa position et à son camp qui ouvre, et recopier ce que le terminal rend — y compris le singulier de « 1 move ».
3. **Finir les quatre phrases de fichiers** *(constat 3)*, et **élargir `documented-paths.test.ts` au `matches/` nu** : c'est sous cette forme que deux d'entre elles ont survécu, et c'est trois caractères de motif.
4. **Mettre `.claude/rules/build-test-dev-commands.md` à jour** *(constat 4)* : la ligne de `replay`, les cinq commandes de la base, la mention que `npm test` les exige, et la cinquième exclusion de couverture.
5. **Une ligne dans `Docs/commandes/test.md`** : la base doit tourner *(constat 5)*. Puis `coverage.md`, `base.md`, `replay.md`, le glossaire et la règle de structure — les mineurs 6 à 11.
6. **Les deux lignes du PRD** *(constat 12)*, qui ne demandent qu'un `--scope local`.
7. **Séparer le lot avant de committer**, et dire dans une story ce qui arrive à `.claude/rules/state-management.md`.

---

# Passe 4 — relue le 2026-12-02

## Verdict : ❌ NON CONFORME

**Le correctif du bloquant 1 marche : la donnée de l'utilisateur est sauve, je l'ai attaqué et il tient.** Mais le test qui cachait ce défaut n'a pas été touché, et il est maintenant du mauvais côté : **`npm test` est rouge dès qu'un début de partie gardé par `save-as` existe en `--scope local`** — deux tests nommément, mesuré. Le bloquant 2 est traité, j'ai rejoué la suite du document ; onze mineurs et majeurs de la passe 3 sont traités, trois laissent un reste que je nomme.

## ⚠️ Ce que j'ai fait à l'environnement

1. **Aucun `db:reset`.** La base était à l'état du seed quand j'ai commencé — 1 partie livrée, 2 débuts livrés, 0 coup, 0 partie à vous — et elle y est revenue, vérifié en SQL à la fin.
2. **J'ai créé trois parties et deux débuts de partie** pour attaquer le correctif et pour rejouer la suite de `Docs/commandes/match.md`. **Tous effacés** avec les verbes du dépôt (`delete`, `delete-position`).
3. **J'ai inséré puis supprimé deux lignes à la main en SQL** (`a-fake-repo-clash`, et une réécriture de `a-review-pass4-start`) pour éprouver le correctif sans passer par la commande. Les deux sont parties.
4. **Un `keep-as a-pass4-kept`** ; le dossier `packages/simulation/replays/a-pass4-kept/` est passé à la **corbeille du bureau** (`gio trash`), pas effacé. `replays/` ne porte plus que `mate-in-nine`, et `git status packages/simulation/replays/` est propre.
5. **J'ai cassé deux fichiers, puis je les ai remis** : `Docs/commandes/match.md` (un lien) et `packages/simulation/src/seed.ts` (le filtre du seed). Les deux sont **octet pour octet** ce qu'ils étaient — `cmp` contre une copie prise avant.
6. **J'ai trouvé une partie sans nom, sans coup, qui traînait en `local`** (`01a236bf-671a-…`, créée à 13:34). **Je l'ai effacée.** Je ne sais pas qui l'a laissée et je ne l'attribue à personne : elle a pu naître d'un de mes propres essais.
7. **Aucun serveur de développement démarré. Jamais `--scope prod`.**

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | ⚠️ **deux résultats, et c'est tout le bloquant** — sur une base **sans** début de partie à vous : **83 fichiers, 2671 tests, 0 échec**, en 59 s, code 0. Sur la même base **avec un début gardé par `save-as`** en `local` : **2 tests rouges**, code 1 |
| `npm run coverage` | **100 %** — 4488 instructions, 3084 branches, 807 fonctions, **3802** lignes. Conforme au compte rendu, chiffre pour chiffre. **73 fichiers mesurés**, compté sur `coverage/coverage-summary.json` |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | zéro erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **85 tests, PASS**, code 0 — y compris avec un début de partie à moi en base |
| `npm run replay -- --scope local --from mate-in-nine` | `replaying mate-in-nine — 54 moves`, code **0** |
| `npm run match -- --scope local start-from armies-deployed` *(la ligne du §11 du PRD)* | code 0, identifiant affiché — partie effacée depuis |
| `npm run replay -- --scope local --from` *(le refus)* | `--from needs the name of a match, as in --from 01a2366b-cd3b-76b5-b5c7-00ab5058bdf5` — **mot pour mot** ce que `replay.md:337` documente |
| la base à la fin | 0 partie à vous, 1 partie livrée, 2 débuts livrés `shipped = t`, 0 coup, **0 ligne en `prod`** |

**Toutes les mesures du compte rendu se reproduisent, pour la quatrième passe de suite** — à l'exception de `npm test`, qui n'est vert que dans un cas sur deux, et le compte rendu ne dit pas lequel.

## Le correctif du bloquant 1, attaqué

### Ce que j'ai fait, et ce que ça a donné

1. **J'ai écrit un début de partie comme l'utilisateur le fait** : `start`, puis `save-as a-review-pass4-start`. La base en portait trois, le mien avec `shipped = f`, les deux du dépôt avec `shipped = t` — vérifié en SQL.
2. **J'ai lancé `npm test` en entier.** Le début de partie **est toujours là**, sa graine intacte. **La destruction est réparée.**
3. **Mais la suite est rouge** : 2 tests sur 2671, dans `scripts/db-seed.test.ts`.
4. **J'ai cassé le correctif** — `{ scope, shipped: true }` remis à `{ scope }` dans `seed.ts:128` — et relancé les deux fichiers de tests concernés : `packages/simulation/src/seed.test.ts` donne **1 rouge**, nommément *« LEAVES ALONE a start of a match the user kept, which is the whole point of `shipped` »*, **16 verts** — exactement ce que le compte rendu annonce. `scripts/db-seed.test.ts` donne **1 rouge**, nommément *« LEAVES ALONE a start of a match of ours, which is why `npm test` may run it at all »*, **6 verts**. Et **mon début de partie avait disparu**.
5. **J'ai remis le correctif** (`cmp` : octet pour octet), remis un début de partie en base, et relancé `scripts/db-seed.test.ts` : **2 rouges**, nommément *« leaves the rows where the page and the commands read them »* et *« is idempotent: seeding twice leaves exactly the same count »*.

### Le piège, en un tableau

| L'état du dépôt | Ce qui arrive au début de partie de l'utilisateur | Ce que `npm test` dit |
|---|---|---|
| **avant** le correctif | **effacé** | vert |
| **après** le correctif | **intact** ✅ | **rouge, 2 tests** ❌ |

**La suite ne peut donc être verte que de deux façons : l'utilisateur n'a aucun début de partie à lui, ou la destruction a lieu.** C'est mot pour mot ce que la passe 3 avait écrit de cette assertion — *« elle ne peut passer que parce que la destruction a eu lieu, donc elle la cache »*. La destruction a été réparée ; **l'assertion, non**.

### Où ça se lit

`scripts/db-seed.test.ts`, et l'asymétrie est à trois lignes d'écart dans le même fichier :

```ts
63:    const starts  = await rows.select(START_TABLE, { scope: LOCAL });                 // ❌ pas de filtre
64:    const matches = await rows.select(MATCH_TABLE, { scope: LOCAL, shipped: true });   // ✅ filtré
```

`:66` exige ensuite l'**égalité exacte** de la liste des noms avec `startsOnDisk()`, et `:79` exige la **longueur exacte**. Les parties, elles, sont comparées sur `shipped: true`. Le mot qui manque est celui que le correctif vient d'ajouter à la table.

### Ce que le correctif NE protège pas — j'ai cherché, et c'est propre

| Ce que j'ai essayé | Ce que ça donne |
|---|---|
| `save-as armies-deployed`, sur le nom d'un début **livré** | **refusé** — `there is already a start of a match called armies-deployed: pick another name`. L'utilisateur ne peut pas poser son début sur un nom livré |
| un début écrit par la porte, qui porterait `shipped` par accident | **impossible** : `startsInDatabase.keep()` (`start-store.ts:84`) insère `rowOfStart(...)`, qui **ne pose pas la clé**, donc la colonne prend son défaut `false`. Lu dans le code, et mesuré : ma ligne est sortie à `shipped = f` |
| un `scope` croisé | le `DELETE` porte `{ scope, shipped: true }` : un seed en `prod` ne voit rien de `local`. Et `npm run db:test` passe avec un début de partie à moi en base, ce qui n'était pas vrai à la passe 1 |
| renommer un début livré | **aucun verbe ne le fait** — `rename` ne vaut que pour une partie |

**Le seul reste réel** : si un début de partie écrit par `save-as` prend plus tard le nom d'un fichier ajouté au dépôt, l'insertion du seed tombe sur la clé primaire `(name, scope)`. C'est un cas étroit et il échoue **bruyamment** ; je ne l'ai pas provoqué, parce qu'il faut écrire un fichier dans le dépôt pour le voir.

## Le bloquant 2 — rejoué commande pour commande

J'ai repris la suite de `Docs/commandes/match.md` dans son ordre, sans en inventer une : le `start` de `:86`, les deux `deck` de `:121` et `:135`, puis `upper consecrate:white` de `:191`.

| Ce que le document annonce | Ce que mon terminal rend | |
|---|---|---|
| `:209` `saved the start of a match called mon-essai — 2 pieces, upper opens, seed 210780621` | `saved the start of a match called a-pass4-essai — 2 pieces, upper opens, seed 4103684376` | ✅ — **`2 pieces, upper opens`** tombe. La graine et le nom sont propres à chaque exécution |
| `:236` `kept … — 1 move` | `kept 01a236bf-0afa-75e5-a2f4-87ee1eb1f710 as packages/simulation/replays/a-pass4-kept/match.json — 1 move` | ✅ |
| `:278` `deleted … — 1 move, and everything that was kept of it` | `deleted 01a236bf-0afa-75e5-a2f4-87ee1eb1f710 — 1 move, and everything that was kept of it` | ✅ |
| `:216` `renamed … — le mat du PRD` | `renamed 01a236bf-0afa-75e5-a2f4-87ee1eb1f710 — le mat du PRD` | ✅ |
| `:379` `saved … — from the start of a match called checkmate-in-the-corner` | `saved 01a236bf-7426-70ad-abf5-b493cbec010a — from the start of a match called checkmate-in-the-corner` | ✅ |
| `:291` `erased the start of a match called …` | `erased the start of a match called a-pass4-essai` | ✅ |
| `:69` le refus d'un identifiant au vieux format | `there is no match called 2026-10-21T16-12-58-397Z: look in the database — local` | ✅ — **mot pour mot** |

**Les six sorties tombent, et le singulier « 1 move » avec elles.** Le constat 2 est traité, et il l'est pour la bonne raison : la partie du document a été rejouée, pas corrigée de tête.

## Les douze constats de la passe 3, un par un

| Le constat | Traité ? | Ce que j'ai vérifié |
|---|---|---|
| **1** *(bloquant)* — `npm test` effaçait les débuts de partie de l'utilisateur | ⚠️ **à moitié** | La **destruction** est réparée, et bien : colonne `shipped not null default false` sur `match_start`, filtre `{ scope, shipped: true }` sur les deux `DELETE`, `keep()` qui ne pose pas le mot. Les deux témoins rougissent nommément quand je casse la ligne. **Mais le test qui cachait le défaut n'a pas bougé**, et `npm test` est rouge — voir le bloquant de cette passe |
| **2** *(bloquant)* — trois sorties fausses dans `match.md` | ✅ | Rejouées une par une, tableau ci-dessus. Les six tombent |
| **3** *(majeur)* — quatre phrases décrivaient encore des fichiers | ✅ | `match.md:29` pointe sur « Où chaque chose est gardée » et le lien vit ; `:280` dit *« écrirait une ligne de plus dans la base »* et son `matches/` est explicitement **historique** *(« Avant la 4.3, c'était un dossier… »)* ; `:547` est parti ; `simulation.md:5` dit *« sur la même base »*. **Un `grep matches/` dans `Docs/commandes/` ne rend plus qu'une ligne, et elle est juste** |
| **3 bis** — ce qui tiendra ces liens | ✅ **et je l'ai attaqué** | J'ai cassé un lien de `match.md` : **1 rouge**, nommément *« leads nowhere dead inside match.md »*. La règle du slug est juste — j'ai écrit mon propre vérificateur des liens **entre** pages, qui n'est pas ce que ce test couvre, et il ne trouve **aucun** lien mort ni fichier manquant dans les 16 fichiers de `Docs/commandes/`. Son angle mort — une ancre d'une **autre** page, un fichier qui n'existe pas — n'a donc rien à attraper aujourd'hui |
| **4** *(majeur)* — la règle des commandes n'avait pas suivi | ⚠️ **à moitié** | `replay` dit *« il lit la base »* ✅ ; la page dit *« la même base »* ✅ ; les lignes portent `--scope local` ✅ ; `db:seed` et `db:test` ont leur ligne ✅. **Mais la note qui suit le tableau est intacte**, et `db:start`, `db:stop`, `db:reset` n'y sont toujours pas — voir le majeur 2 |
| **5** *(majeur)* — `test.md` ne disait pas que les tests exigent la base | ✅ | L'encadré est là, titré et daté, avec Docker, `db:start`, `db:reset`, les deux variables, la commande qui les donne, les 13 rouges et la citation de l'utilisateur. Son ancre vit. **C'est la meilleure correction de cette passe** |
| **6** *(mineur)* — `coverage.md` | ⚠️ **aux deux tiers** | `:53` dit **73**, et **la ventilation est exacte** — je l'ai recalculée depuis `coverage-summary.json` : 37 / 17 / 8 / 3 / 7 / 1 = 73, au fichier près. `:64` nomme `apps/web/app/api/`, `:65` les cinq points d'entrée **et** `db.testing.ts`. **Mais `:86` dit encore « ces quatre fichiers »** — voir le mineur 1 |
| **7** *(mineur)* — `replay.md:22` | ✅ | Le lien vit, et le garde-fou l'aurait vu : il passe sur les sept pages |
| **8** *(mineur)* — l'avertissement dans le bloc de code | ✅ | Le bloc se ferme à `:70`, l'avertissement est à `:72`. Et `:36` dit `DEUX AFFICHAGES, et plus aucune partie`, qui se lit du premier coup |
| **9** *(mineur)* — `match.md:565` et `:613` | ✅ | Un encadré daté à `:60`, qui nomme les blocs d'archive, donne le vieux format et **la phrase exacte** que leur recopie produit. J'ai tapé la ligne : la phrase tombe au caractère près |
| **10** *(mineur)* — `language.md:181` | ✅ | *« Absente, le refus ne dit pas où regarder — et plus aucun chemin de production ne la laisse absente »*. Juste. ⚠️ **Mais deux autres lignes du même glossaire nomment du code supprimé** — voir le majeur 3 |
| **11** *(mineur)* — `base.md` | ✅ | *« Stories 4.2 et 4.3 »*, *« Les cinq commandes »*, `db:seed` en ligne, `db:test` à **85** — et 85 est ce que la commande rend |
| **12** *(mineur)* — les deux lignes du §11 du PRD | ✅ | Les deux portent `--scope local`, et **je les ai lancées** : `start-from armies-deployed` crée la partie (effacée depuis), `--from mate-in-nine` rend les 54 coups, code 0 |

## Constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `scripts/db-seed.test.ts:63` et `:79` | **`npm test` est rouge dès que l'utilisateur a gardé un début de partie avec `save-as` en `--scope local`** — mesuré, **2 tests nommément** : *« leaves the rows where the page and the commands read them »* et *« is idempotent: seeding twice leaves exactly the same count »*. Les deux lisent `match_start` avec `{ scope: LOCAL }` **seul**, puis exigent l'égalité exacte des noms (`:66`) et la longueur exacte (`:79`) avec `startsOnDisk()`. **Trois lignes plus haut, `:64` filtre bien `shipped: true`** pour les parties : l'asymétrie est dans le même `it`, à portée de regard. La passe 3 avait nommé cette assertion exactement — *« elle ne peut passer que parce que la destruction a eu lieu, donc elle la cache »* — et le correctif a réparé la destruction **sans toucher l'assertion**. Vérifié dans les deux sens : avec le correctif, le début de partie survit et 2 tests rougissent ; sans lui, le début de partie est effacé et les 2 passent | **`.claude/rules/build-test-dev-commands.md` : « Ne jamais laisser une suite de tests rouge derrière soi. »** Et le critère de fin n° 5 exige `coverage` à 100 %, qui lance la même suite. La conséquence pratique est pire que le défaut : l'utilisateur garde un début de partie, puis `npm test` rougit sur deux tests qui ne parlent pas de lui — et la seule façon de les faire reverdir est de supprimer son début de partie. **Le dépôt l'invite donc à défaire son propre travail pour faire taire la suite.** Le correctif ne sera fini que quand les deux assertions compteront ce que le seed écrit, pas ce que la table porte |
| 2 | 🟠 majeur | `Docs/commandes/base.md:100` | **La page de référence de la base décrit encore le défaut qui vient d'être corrigé, et le donne pour un fait** : *« Elle efface d'abord ce qu'elle avait écrit — **les débuts de cet environnement**, et les parties marquées comme livrées — puis réécrit tout. Une partie que **vous** jouez n'est pas marquée ainsi : elle ne la voit pas. »* La première moitié est **le comportement d'avant** : le seed n'efface plus « les débuts de cet environnement », il efface ceux qui portent `shipped`. Et la seconde moitié ne parle que des **parties**, là où tout l'objet du correctif est de protéger les **débuts**. Le titre juste au-dessus *(`:99`)* est devenu vrai ; son corps ne l'est pas. ⚠️ **La passe 3 avait nommé `base.md` parmi les quatre endroits qui mentaient** ; le compte rendu annonce quatre phrases corrigées — `seed.ts`, `rowOfStart`, `db.testing.ts`, `db-seed.test.ts` — qui sont **un autre jeu de quatre** | C'est le fichier qu'on ouvre pour savoir ce que `db:seed` fait à ses données. Il dit la chose dont on veut être sûr, et il la dit à l'envers. Le défaut est exactement celui que `.claude/rules/doc-du-moteur.md` nomme : *« un document de référence qui a trois semaines de retard est pire que pas de document : on le croit »* |
| 3 | 🟠 majeur | `.claude/rules/build-test-dev-commands.md:29` · `:38` | **La règle des commandes garde la note qui dit que les commandes de la base n'existent pas encore** : *« (`npm run dev`, `npm run build`, `npm run lint` arrivent à l'Epic 4 ; **les commandes Supabase à l'Epic 5**.) »* — posée **immédiatement sous** le tableau où `db:seed` et `db:test` viennent d'être ajoutées. C'est le reproche nommé de la passe 3, mot pour mot, et il est intact. Et **trois des cinq commandes n'ont toujours pas de ligne** : `db:start`, `db:stop`, `db:reset` — alors que `Docs/commandes/README.md:42-46` les porte toutes les cinq. Enfin `:38` dit encore *« **Seuls** les points d'entrée des commandes sont exclus »* ; `vitest.config.ts:87` exclut aussi `packages/simulation/src/db.testing.ts`, et `:75-109` les deux fichiers du modèle Supabase — `coverage.md:65` les nomme, la règle non | C'est le fichier qu'un agent lit **avant** de lancer quoi que ce soit, et le dépôt a décidé que la liste des exclusions serait tenue **nommément là**. Il lui dit, dans le même écran, que `db:test` existe et que les commandes Supabase sont pour plus tard |
| 4 | 🟠 majeur | `.claude/rules/language.md:169` et `:182` | **Le glossaire nomme du code supprimé le 2026-12-01, à deux lignes.** `:169`, l'entrée du verbe **`delete`** — celui que cette story a le plus changé —, décrit encore *« son **dossier entier** : le journal, le curseur de rejeu, les deux fichiers de rejeu complet »*, oppose `matches/` ignoré par git à `positions/` commité, et nomme **`checkedToForget(id, listed)`** : la fonction a été retirée à la passe 1 de ce lot même, et `saved-match.ts:1247` porte sa pierre tombale. `:182` nomme **`MOVES` — `moves.jsonl`** : retiré le même jour, pierre tombale à `match-store.ts:97`. ⚠️ **C'est la troisième fois dans ce lot** : constat 13 de la passe 1 et constat 10 de la passe 3 portaient déjà sur ce fichier, et les deux ont été déclarés traités. *(Un reste de la même famille, hors glossaire : `saved-match.ts:1295` nomme `replaysNamed()` au présent, supprimé le même jour.)* | Le glossaire est l'autorité du dépôt sur « un concept, un mot ». Un développeur qui cherche comment on efface une partie y lit qu'il faut effacer un dossier et passer par une porte qui n'existe plus. **Et aucun test ne tient ce fichier** : il se corrige à la main, donc il se rouille à la main — ce qui est exactement l'argument de `.claude/rules/doc-du-moteur.md` pour mesurer les comptes du §8 |
| 5 | 🟠 majeur | `supabase/migrations/20261129120000_match.sql` | **La migration est réécrite en place, et elle est commitée.** `git ls-files` la voit, et `git log` la date : commit **`0aeef9a`**, *« feat(db): two tables for a match, and 67 pgTAP tests holding them »*. Le compte rendu la défend en disant que la règle *« vise une base qui porte des données réelles, et il n'y en a aucune »* — mais `.claude/rules/supabase-legend-state-ecalis.md` l'écrit **sans réserve** : *« Une migration déjà appliquée ne se réécrit jamais : on en écrit une nouvelle. »* La réserve sur les données réelles appartient à une **autre** règle, `destructive-migrations.md`, qui parle des opérations destructives — et qui range justement `ADD COLUMN … DEFAULT … NOT NULL` parmi les opérations **non destructives**. ⚠️ **Et la réécriture ne se limite pas à la colonne** : elle change la **clé primaire** de `public.match`, de `id` seul à `(id, scope)`. Donc quelqu'un qui a déjà lancé `db:reset` sur la version commitée et qui tire ce lot a une base **sans `match_start.shipped`** et avec l'ancienne clé, et **rien ne lui dit de relancer `db:reset`** : `Docs/commandes/test.md:16` ne le demande que *« la première fois »*. *(Je n'ai pas mesuré le message d'erreur exact qu'il obtiendrait — il faudrait casser la base locale pour le voir.)* | **Ce choix n'est pas le mien à trancher, et je ne le tranche pas : il appartient à l'utilisateur.** Ce que je rapporte, c'est que la règle du dépôt dit l'inverse sans réserve, que la justification du compte rendu cite une réserve qui vit dans un autre fichier et sur un autre sujet, et que la prémisse *« la migration n'est pas commitée »* est **fausse**. Deux issues tenables : une migration à elle pour la colonne et la clé, ou une ligne datée dans `base.md` et `test.md` qui dit *« ce lot change une migration : relancez `db:reset` »*. Aujourd'hui il n'y a ni l'une ni l'autre |
| 6 | 🟡 mineur | `Docs/commandes/coverage.md:86` | *« Chacun de ces **quatre** fichiers lit les arguments de la ligne de commande… »* — **le même compte que le mineur 6 de la passe 3 demandait de corriger, dans le même fichier.** `:65` est passé à cinq, `:86` est resté à quatre | Le fichier dont le métier est de dire ce qui échappe à la mesure se contredit à vingt lignes d'écart |
| 7 | 🟡 mineur | `Docs/commandes/base.md:99` · `.claude/rules/language.md:175` · `Docs/commandes/README.md:45` | Les trois phrases *« elle écrit par-dessus, et ne touche à aucune de vos parties »* ne sont **plus fausses** depuis le correctif — mais elles ne disent que **parties**, et le correctif porte sur les **débuts de partie**. La promesse qui compte le plus, celle que trois passes de relecture ont cherchée, n'est écrite nulle part dans ces trois lignes | Un lecteur qui veut savoir si son `save-as` risque quelque chose ne trouve la réponse qu'en lisant l'en-tête de `seed.ts` |
| 8 | 🟡 mineur | `scripts/documented-paths.test.ts:40` | **Le garde-fou n'a pas été élargi au `matches/` nu**, ce que la recommandation 3 de la passe 3 demandait — *« c'est trois caractères de motif »* —, et le compte rendu ne le dit pas, alors qu'il affirme n'avoir écarté aucun constat. **Le coût est nul aujourd'hui** : j'ai grepé, la seule ligne restante est explicitement historique. Il est entier demain, et c'est sous cette forme-là que deux phrases ont survécu à deux passes | Un constat traité par la prose plutôt que par le motif, sans que l'écart soit déclaré. C'est ce que `.claude/rules/story-workflow.md` demande d'écrire : *« un défaut ne disparaît jamais en silence »* |
| 9 | 🟡 mineur | `Docs/commandes/test.md:22` | *« après une exécution, la base est exactement dans l'état où le seed la laisse »* — **ce n'est plus vrai, et c'est heureux** : un début de partie gardé par `save-as` survit maintenant à `npm test`, par construction. La phrase promet le contraire, et elle ne dit pas non plus que la suite **rougit** dans ce cas *(bloquant 1)* | La seule page où quelqu'un irait chercher *« qu'est-ce que `npm test` fait à mes données ? »* répond à côté, dans les deux sens |

## Les règles neuves, et ce qui les tient — ce que j'ai cassé

| La règle | Ce que j'ai cassé | Combien de tests rouges, et lesquels |
|---|---|---|
| **le seed ne touche pas aux débuts de partie de l'utilisateur** *(le calcul)* | `seed.ts:128` : `{ scope, shipped: true }` → `{ scope }` | **1**, nommément *« LEAVES ALONE a start of a match the user kept, which is the whole point of `shipped` »* — 16 verts à côté, comme le compte rendu l'annonce |
| **le seed ne touche pas aux débuts de partie de l'utilisateur** *(la commande)* | la même ligne | **1**, nommément *« LEAVES ALONE a start of a match of ours, which is why `npm test` may run it at all »* — 6 verts |
| **un lien vers un titre de la même page mène quelque part** | une ancre de `match.md:13` remplacée par `#a-dead-anchor-for-review` | **1**, nommément *« leads nowhere dead inside match.md »* — et il imprime le fichier, la ligne et l'ancre |
| *(le bloquant de cette passe)* **`npm test` reste vert quand l'utilisateur a un début de partie** | rien — j'ai écrit un début de partie, puis lancé la suite entière | **2 rouges, et la donnée intacte.** L'inverse exact de la passe 3, où la suite était verte et la donnée partie |

**Ce que rien ne tient encore** : la prose de `Docs/commandes/` hors des chemins entiers, des liens internes et des messages de refus. Les constats 2, 7 et 9 de cette passe sont tous passés à travers les trois garde-fous — et le constat 2 est une phrase qui décrit un comportement, ce qu'aucun des trois ne lit.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1. `db:reset`, et la page montre débuts **et** parties de démonstration **lus en base** | ✅ | Tenu aux passes 1, 2 et 3. La base porte les trois listes : 1 partie livrée, 2 débuts, vérifié en SQL |
| 2. Aucun écran, aucune commande ne lit un fichier de partie ; `--store` n'existe plus | ✅ | Le code, oui — les quatre mentions de `--store` qui restent sont toutes **datées et historiques**. La documentation l'est aussi : le `grep matches/` de `Docs/commandes/` ne rend plus qu'une ligne, et elle est juste |
| 3. Les tests de la base parlent à la vraie base, et le compte rendu dit le ralentissement | ❌ | Ils y parlent, et le compte rendu donne 70 s → 55 s. `test.md` dit maintenant que la base est exigée. **Mais la façon dont ils y parlent rend `npm test` rouge** quand l'utilisateur a gardé un début de partie *(bloquant 1)* |
| 4. `matches/` ne porte plus aucune partie quand il revient | ✅ | Le dossier n'existe même plus : `ls packages/simulation/` ne rend que `cards.json`, `package.json`, `positions`, `replay.json`, `replays`, `src` |
| 5. `coverage` à 100 %, les deux `typecheck` à zéro, `db:test` au vert | ⚠️ | 100 % — 4488 / 3084 / 807 / 3802 —, les deux `typecheck` à zéro, `db:test` **85 PASS**. **Mais les trois ne valent que sur une base sans début de partie à vous** : `npm run coverage` lance la même suite que `npm test`, donc il rougit dans le même cas |

## Les décisions attribuées à l'utilisateur

Les quatre sont dans la story, datées du 2026-12-01, avec ses mots entiers, et rien n'a bougé depuis la passe 3. **Rien d'inventé, rien d'invérifiable.** La décision D est citée dans les mêmes mots à `vitest.setup.ts`, `db.testing.ts`, la story et maintenant `Docs/commandes/test.md`.

**Et aucune décision n'est inventée pour la migration** *(constat 5)* : le compte rendu la pose honnêtement comme une question au relecteur, et dit qu'il récrira la colonne dans une migration à elle si ça ne convient pas. C'est la bonne façon de poser un choix qui n'est pas le sien.

## Ce qui est bien fait

- **Le correctif du bloquant 1 est juste, dans sa moitié qui compte.** La colonne est le miroir exact de celle des parties, le filtre porte sur les deux `DELETE`, et `keep()` **n'écrit pas** la clé plutôt que d'écrire `false` — ce qui laisse le défaut de la table décider. J'ai cherché par où le mot pourrait fuir et je n'ai rien trouvé.
- **Les quatre tests pgTAP sont un vrai témoin**, et le quatrième en particulier : *« ET LE DÉBUT DE PARTIE DE L'UTILISATEUR EST TOUJOURS LÀ »* compte une ligne après le `DELETE` du seed, ce qui est la bonne grandeur à lire. Les trois autres sont plus faibles — `lives_ok` ne prouve que l'absence d'exception — mais ils ne portent pas la règle.
- **La partie du document a été rejouée pour de vrai cette fois**, et ça se voit : les six sorties tombent, le singulier compris. C'est la deuxième correction du même fichier et c'est celle qui tient.
- **Le garde-fou des liens est bien écrit.** La note sur l'absence de `trim()` est exacte, le cas du titre dans une citation est traité, et j'ai écrit mon propre vérificateur des liens entre pages pour chercher son angle mort : il n'y a rien à y trouver.
- **`coverage.md:53` est mesuré, pas recompté.** J'ai refait la ventilation depuis `coverage-summary.json` et les six nombres tombent au fichier près. C'est exactement ce que `doc-du-moteur.md` demande d'un compte.
- **L'encadré de `Docs/commandes/test.md` est la meilleure page de ce lot** : il dit ce qu'il faut faire, ce qui casse sans, combien de tests rougissent, et pourquoi la décision a été prise, avec les mots de l'utilisateur.
- **La base est rendue exactement comme elle a été prise**, et pour la quatrième passe de suite toutes les mesures du compte rendu se reproduisent au chiffre près.

## Le lot

`git status` porte **68 lignes**, `git diff --stat` **56 fichiers** (2592 insertions, 2373 suppressions), et **rien n'est commité**.

**Ne sont pas de la story 4.3, et je ne les ai pas relus comme tels** : `.claude/rules/supabase-legend-state-ecalis.md`, `.claude/rules/parler-clair.md`, `planning-artifacts/EPIC-05-ecran-de-jeu.md`, `planning-artifacts/EPIC-04-application-et-plateau.md`, `Docs/architecture.md`, `Docs/architecture/move-flow.md`, `Docs/colyseus/README.md`, les comptes rendus et stories 4.1.3 / 4.1.4, et `Docs/PRD.md` **sauf** ses deux lignes du §11, qui sont une conséquence directe de cette story.

⚠️ **Je cite quand même `.claude/rules/supabase-legend-state-ecalis.md` au constat 5**, parce que c'est la règle que ce lot introduit **et** celle que la migration réécrite enfreint. Les deux arrivent dans le même geste, et c'est à l'utilisateur de dire laquelle gagne.

⚠️ **Le renommage `STORY-5.1-les-cartes-en-base.md → STORY-4.4-les-cartes-en-base.md` est toujours seul dans l'index** — il y était avant ma relecture, **je n'ai rien stagé**. Un `git commit` lancé sans réfléchir n'emporterait que lui.

## Ce que je recommande

1. **Finir le correctif du bloquant 1 là où il s'arrête** *(constat 1)* : les deux assertions de `scripts/db-seed.test.ts:63` et `:79` doivent compter **ce que le seed écrit**, pas ce que la table porte — c'est-à-dire ajouter `shipped: true` au `select`, comme `:64` le fait déjà trois lignes plus haut pour les parties. Puis **le vérifier dans le bon sens** : écrire un début de partie avec `save-as`, lancer `npm test` en entier, et obtenir **à la fois** le début de partie intact **et** une suite verte. Les deux ensemble, jamais l'un sans l'autre.
2. **Corriger `Docs/commandes/base.md:100`** *(constat 2)* : le seed efface les débuts **marqués comme livrés**, et une partie **comme un début** que vous avez écrits ne sont pas marqués ainsi.
3. **Finir `.claude/rules/build-test-dev-commands.md`** *(constat 3)* : retirer *« les commandes Supabase à l'Epic 5 »*, donner leur ligne à `db:start`, `db:stop` et `db:reset`, et dire à `:38` que `db.testing.ts` et les deux fichiers du modèle Supabase sont exclus eux aussi.
4. **Nettoyer les deux lignes du glossaire** *(constat 4)* : l'entrée de `delete` décrit un dossier et nomme `checkedToForget` ; celle du témoin d'un coup nomme `MOVES` et `moves.jsonl`. Les trois symboles sont partis dans ce lot même.
5. **Poser la question de la migration à l'utilisateur** *(constat 5)*, en lui disant que le fichier **est commité** — ce que le compte rendu ne dit pas —, que la réécriture change aussi la clé primaire de `public.match`, et qu'aujourd'hui rien ne demande un nouveau `db:reset` à celui qui tire ce lot. C'est son arbitrage, pas le mien.
6. **Les quatre mineurs** *(6 à 9)* : le « quatre » de `coverage.md:86`, les trois phrases qui ne parlent que des parties, le motif du garde-fou — ou la déclaration écrite qu'on l'écarte —, et la phrase de `test.md:22`.
7. **Séparer le lot avant de committer**, et dire dans une story ce qui arrive à `.claude/rules/state-management.md`. C'est la quatrième passe que ce point revient.

---

# Passe 5 — relue le 2026-12-02 — **la dernière**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Le bloquant de la passe 4 est fermé, et je l'ai mesuré moi-même dans les deux états, dans l'ordre demandé** : avec un début de partie gardé par `save-as` en `--scope local`, `npm test` rend 83 fichiers et 2672 tests verts **et** le début est intact, graine comprise. Les huit autres constats de la passe 4 sont tenus, vérifiés un par un ; il reste **trois phrases** de documentation à reprendre, aucune ne touche au comportement, et aucune ne justifie une sixième passe.

## ⚠️ Ce que j'ai fait à l'environnement

1. **Aucun `db:reset`.** La base était à l'état du seed quand j'ai commencé — 1 partie livrée, 2 débuts livrés, 0 coup, 0 partie à vous, 0 ligne en `prod` — et elle y est revenue, vérifié en SQL à la fin.
2. **J'ai créé trois parties et un début de partie** (`a-review-pass5-start`) pour mesurer les deux états ensemble et pour éprouver les portes. **Tous effacés** avec les verbes du dépôt.
3. **J'ai effacé puis reposé un début livré** : `delete-position armies-deployed`, puis `npm run db:seed -- --scope local`, qui l'a remis. C'était pour vérifier que le recours documenté à `match.md:397` est vrai — il l'est.
4. **J'ai cassé trois fois de la documentation, puis je l'ai remise** : `Docs/commandes/base.md` et `Docs/commandes/match.md`. Les deux sont **octet pour octet** ce qu'ils étaient (`cmp` sur une copie prise avant pour `base.md` ; pour `match.md`, la ligne ajoutée a été retirée au caractère près et le fichier ne porte plus qu'un seul retour final).
5. **J'ai lancé `npm run replay -- --scope local full mate-in-nine`**, qui recrée `packages/simulation/matches/` : le dossier est passé à la **corbeille du bureau** (`gio trash`). `packages/simulation/` ne porte plus que `cards.json`, `package.json`, `positions`, `replay.json`, `replays`, `src`.
6. ⚠️ **J'ai déplacé le signet du rejeu.** `packages/simulation/replay.json` porte maintenant `{"id":"mate-in-nine","at":0}` : mon `--from mate-in-nine` l'a écrit, et je ne connais pas sa valeur d'avant. Le fichier est ignoré par git, et un `--from` suivant le reposera où l'on veut.
7. **Un serveur de développement sur le port 3100** — jamais 3000 —, pour voir la page. **Il est arrêté**, vérifié : le port ne répond plus.
8. **Jamais `--scope prod`.** Aucune ligne de la base n'y a été écrite, compté avant et après.

## Les mesures — **prises avec un début de partie de l'utilisateur en base**

C'est l'état qui comptait, et c'est celui dans lequel tout a été mesuré, sauf mention contraire.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **83 fichiers, 2672 tests, 0 échec**, en **64,5 s** — et le début de partie intact après |
| `npm run coverage` | **100 %** — 4488 instructions, 3084 branches, 807 fonctions, 3802 lignes. Conforme au compte rendu chiffre pour chiffre, et le début de partie encore là |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | propre |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **85 tests, PASS** — et le début de partie survit à son passage |
| `npm run db:seed -- --scope local` | `seeded local — 2 start(s) of a match, 1 match(es) shipped with the game` |
| `npm run replay -- --scope local --from mate-in-nine` | `replaying mate-in-nine — 54 moves`, le plateau du §11, code 0 |
| `npm run match -- --scope local start-from armies-deployed` | la partie est créée, `show board` la dessine, code 0 |
| `npm run replay -- --scope local full mate-in-nine` | les deux affichages écrits, et **rien d'autre** dans `matches/` |
| `npm run show-board -- numbers` | le plateau numéroté, code 0 |
| `GET /simulation` *(serveur sur 3100)* | **200**, et la page montre les **trois** listes lues en base : `a-review-pass5-start` *(le mien)*, `armies-deployed`, `checkmate-in-the-corner`, et « Revoir mate-in-nine » |

## Le bloquant de la passe 4 — rejoué dans l'ordre demandé

| | Ce que j'ai fait | Ce que j'ai obtenu |
|---|---|---|
| 1 | `start`, puis `save-as a-review-pass5-start` | la base porte **trois** débuts : le mien `shipped = f`, graine `3839194397`, les deux du dépôt `shipped = t` — lu en SQL |
| 2 | `npm test` en entier | **83 fichiers, 2672 tests, 0 échec**. Et `select name, shipped, seed` : `a-review-pass5-start \| f \| 3839194397`, **graine intacte**. Ma partie non livrée est là elle aussi |
| 3 | `npm run coverage` | **100 %**, et le début de partie **encore là** après |
| 4 | `npm run db:test` | **85 PASS**, le début de partie encore là |
| 5 | `delete-position a-review-pass5-start` | la base est rendue à l'état du seed |

**Les deux faits tiennent ensemble** : la suite est verte **et** la donnée est sauve. C'est l'inverse de la passe 3 (verte, donnée détruite) et de la passe 4 (donnée sauve, suite rouge).

**Le correctif est le bon**, et il est lisible : `scripts/db-seed.test.ts:76` et `:93` lisent `{ scope: LOCAL, shipped: true }`, donc les deux assertions comparent **ce que le seed écrit** à `startsOnDisk()`, et le test d'à côté *(« LEAVES ALONE a start of a match of ours »)* se charge de ce que l'utilisateur garde. Le découpage sur lequel le compte rendu demandait un avis est juste.

### Ce que j'ai cherché à faire passer à travers, et ce que ça a donné

| Ce que j'ai essayé | Ce qui s'est passé |
|---|---|
| **un début de l'utilisateur qui porterait `shipped = t`** | impossible : `rowOfStart` ne pose pas la colonne, la base la met à `false` par défaut *(migration:241)*, et `startsInDatabase.keep()` passe par là |
| **écraser un début livré avec `save-as armies-deployed`** | **refusé** — `there is already a start of a match called armies-deployed: pick another name`. La ligne livrée est intacte, mesuré en SQL |
| **effacer un début livré avec `delete-position armies-deployed`** | **accepté**, et c'est voulu : `npm run db:seed` le repose, ce que j'ai vérifié. C'est écrit à `Docs/commandes/match.md:397` |
| **un `scope` croisé** | les tests du seed écrivent dans `prod` sous des noms tirés au hasard et les effacent : **0 ligne en `prod`** avant comme après la suite. `db-seed.test.ts` ne lit que `local` |
| **un début livré retiré du dépôt** | déclaré par le compte rendu : sa ligne reste jusqu'au seed suivant, qui l'efface avec les autres `shipped`. Les deux assertions restent justes dans ce cas, puisqu'elles comparent après le seed |

## Les neuf constats de la passe 4, un par un

| # | Traité ? | Ce que j'ai vérifié |
|---|---|---|
| 1 *(bloquant)* | ✅ | Les deux `select` portent `shipped: true` *(`scripts/db-seed.test.ts:76`, `:93`)*, et le commentaire au-dessus dit pourquoi. Les deux faits mesurés ensemble, ci-dessus |
| 2 *(majeur)* | ✅ | `Docs/commandes/base.md:98-106` est récrit : *« Elle efface d'abord ce qu'elle avait écrit elle-même — les lignes marquées `shipped = true`, et elles seules »*, puis **un tableau à deux lignes** — une partie que vous jouez, un début gardé par `save-as` —, et un encadré daté qui dit ce que le seed faisait avant le 2026-12-02. C'est exact ligne par ligne contre `seed.ts:128-129` |
| 3 *(majeur)* | ✅ | La note « les commandes Supabase à l'Epic 5 » est remplacée par une ligne datée ; `db:start`, `db:stop` et `db:reset` ont leur ligne, le tableau en porte **cinq** ; *« Seuls les points d'entrée sont exclus »* devient *« Les seules exclusions sont… »* suivi d'un tableau qui nomme `db.testing.ts` et les deux fichiers du modèle Supabase. **Confronté à `vitest.config.ts`** : les cinq points d'entrée, `db.testing.ts` nommé fichier par fichier, `apps/web/lib/utils.ts` et `apps/web/lib/supabase/**`. La règle et la configuration disent maintenant la même chose |
| 4 *(majeur)* | ✅ | Les deux entrées du glossaire sont récrites, et j'ai fait mieux que les relire : **j'ai extrait les 561 identifiants entre accents graves de `language.md` et cherché chacun dans `packages/`, `apps/`, `scripts/` et `supabase/`**. Six seulement manquent — `isTheSimulation`, `pending`, `TableOfPlay`, `tile`, `pool`, `resolution` —, et les six sont **déclarés comme tels** dans le fichier : un ancien nom, un champ retiré, deux mots interdits, deux concepts pas encore codés. **Plus un seul symbole supprimé n'est donné pour vivant** |
| 5 *(majeur)* | ✅ *(tranché par l'utilisateur)* | Hors de ma compétence depuis le 2026-12-02 — voir « La décision de l'utilisateur sur la migration », plus bas |
| 6 *(mineur)* | ✅ | `coverage.md:86` dit **cinq**, avec la note qui dit que ce compte se lit sur `vitest.config.ts` et s'est trompé deux passes de suite. `:65` dit cinq aussi : les deux endroits s'accordent enfin |
| 7 *(mineur)* | ✅ | `Docs/commandes/base.md`, `Docs/commandes/README.md:45` et `.claude/rules/language.md:175` portent les trois *« ni une partie, ni un début gardé par `save-as` »* |
| 8 *(mineur)* | ✅ | Le motif nu est à `scripts/documented-paths.test.ts:47`. **Éprouvé moi-même** : j'ai ajouté *« les parties s'écrivent dans `matches/` »* à `base.md` → **1 rouge**, nommément *« names `matches/ only where it says full-replay or full` or Avant la 4.3 or avant la 4.3 or jusqu »*. Et j'ai vérifié que l'élargissement n'affaiblit pas les deux autres : j'ai remis *« packages/simulation/positions/<nom>.json »* dans `match.md` → **1 rouge**, le bon. Les trois motifs sont des `it` séparés, et le motif nu ne recouvre pas les chemins entiers *(il exige l'accent grave devant `matches/`)* |
| 9 *(mineur)* | ✅ | `Docs/commandes/test.md:22-31` est récrit en tableau, et **chacune de ses quatre lignes est vraie chez moi** : ma partie intacte, mon début intact graine comprise, 0 ligne laissée par la suite, la base rendue à l'état du seed |

## Constats de la passe 5

**Trois, tous 🟡 mineurs, et tous dans de la prose.** Aucun ne touche au code ni à une mesure.

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟡 mineur | `scripts/db-seed.ts:8-10` | **L'en-tête du point d'entrée du seed décrit encore le comportement d'avant le correctif** : *« Il écrit par-dessus ce qu'il avait écrit, **et seulement ça** : les **débuts de partie de cet environnement**, et les parties marquées comme livrées avec le jeu. **Aucune de vos parties n'est touchée.** »* La liste dit « tous les débuts de l'environnement », qui est exactement la phrase que `base.md:100`, `seed.ts`, `db.testing.ts`, `language.md` et `test.md` ont dû corriger — et la promesse finale ne parle que des **parties**, pas des débuts. C'est le **sixième** endroit de la même famille, et le seul qui reste : j'ai grepé `« débuts de cet environnement »` et `« tous les débuts »` dans tout le dépôt, il n'y a plus que cette ligne et un commentaire de la migration qui, lui, est juste | Celui qui ouvre le fichier de la commande pour savoir ce qu'elle fait à ses données y lit la version fausse. Le coût est faible — c'est un commentaire, et cinq autres endroits disent vrai — mais c'est la phrase qui a coûté trois passes |
| 2 | 🟡 mineur | `implementation-artifacts/STORY-4.3-tout-en-base.md:62` · `HANDOVER-STORY-4.3.md:311` | **Les deux fichiers affirment que la règle n'a pas été touchée, et elle l'a été** : *« **La règle n'a pas été modifiée** : porter l'exception dans son texte est une décision qui lui revient, et elle n'a pas été prise »* et *« **je n'ai pas modifié cette règle** […] La ligne dit donc toujours le contraire de ce qu'on fait »*. Or `.claude/rules/supabase-legend-state-ecalis.md:24` porte maintenant *« **Ici, une migration qui doit changer se réécrit en place** — commitée ou non, déjà appliquée ou non »*, avec la citation de l'utilisateur et sa date. Les dates de modification le disent : la story et le compte rendu à **14:46**, la règle à **14:51** | La phrase était vraie quand elle a été écrite et elle est fausse cinq minutes plus tard. Le correctif est d'une ligne dans chacun des deux fichiers. ⚠️ Je ne juge pas la règle elle-même : `supabase-legend-state-ecalis.md` est hors du lot de cette story |
| 3 | 🟡 mineur | `Docs/commandes/simulation.md:103` · `:155` | **Reste de vocabulaire de fichier** : le bouton « vider » est décrit deux fois par *« rien n'est effacé **sur le disque** »*. Une partie n'est plus sur le disque : c'est une ligne de la base, et ce que le bouton ne touche pas, c'est **la partie**, où qu'elle soit. La phrase n'est pas fausse, elle désigne le mauvais endroit | Deux mots à changer. Aucun garde-fou ne lit ça — c'est le point que le compte rendu déclare honnêtement trois passes de suite |

## La décision de l'utilisateur sur la migration — ce qui m'en revient, et rien de plus

Le constat majeur 5 de ma passe 4 est **clos par l'utilisateur**, le 2026-12-02, et je ne le rouvre pas. Ce que je devais vérifier est que la décision soit **trouvable, datée, et donnée comme la sienne** *(`.claude/rules/story-workflow.md`)*. Elle l'est, aux deux endroits, **avec ses mots entiers** :

> *« on réécrit les migrations en place tant qu'on n'est pas en prod, garde le en mémoire »*

| Où | Comment |
|---|---|
| `STORY-4.3-tout-en-base.md:53-66` | une **cinquième décision**, dans le même tableau que les quatre autres, avec les trois issues présentées, sa phrase, et un encadré qui en tire la règle du projet : tant qu'il n'y a pas de base de production, une migration qui doit changer se réécrit en place |
| `HANDOVER-STORY-4.3.md:308-320` | la citation en tête de la section, la mention que la décision est passée par la session de relecture, et le retrait explicite de la justification fausse de la passe 3 — *« elle n'est pas commitée »* — **sans la remplacer par une autre de son cru** |

**C'est exactement ce que la règle demande**, et c'est fait mieux que demandé : la fausse justification est nommée comme fausse, avec le commit qui la contredit.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1. `db:reset`, et la page montre débuts **et** parties de démonstration **lus en base** | ✅ | `GET /simulation` → **200**, et les trois listes y sont : mes trois débuts *(dont le mien, écrit juste avant)* et « Revoir mate-in-nine ». Aucune n'a de fichier derrière elle |
| 2. Aucun écran, aucune commande ne lit un fichier de partie ; `--store` n'existe plus | ✅ | Les cinq mentions de `--store` qui restent sont toutes **datées et historiques**, dans trois pages de documentation, l'epic et un commentaire |
| 3. Les tests de la base parlent à la vraie base, et le compte rendu dit le ralentissement | ✅ | Ils y parlent — j'ai éteint puis rallumé la question en mesurant la base avant et après. Le compte rendu donne 70 s → 55 s ; j'ai mesuré 64,5 s sur cette machine, et **la suite reste verte avec un début de partie de l'utilisateur en base**, ce qui était le bloquant |
| 4. `matches/` ne porte plus aucune partie quand il revient | ✅ | **Mesuré moi-même** : `replay -- full mate-in-nine` recrée le dossier et y écrit `full-replay.log` et `full-replay.json`, **et rien d'autre**. Aucun `match.json` |
| 5. `coverage` à 100 %, les deux `typecheck` à zéro, `db:test` au vert | ✅ | 100 % — 4488 / 3084 / 807 / 3802 —, les deux `typecheck` à zéro, `db:test` **85 PASS**, et les trois **avec un début de partie de l'utilisateur en base** |

## Les règles neuves, et ce qui les tient — ce que j'ai cassé

| La règle | Ce que j'ai cassé | Combien de tests rouges, et lesquels |
|---|---|---|
| **`Docs/commandes/` ne nomme pas `matches/` nu hors de son emploi vrai** | ajouté *« les parties s'écrivent dans `matches/` »* à `base.md` | **1**, nommément *« names `matches/ only where it says full-replay or full` or Avant la 4.3 or avant la 4.3 or jusqu »* — avec le fichier, la ligne et la phrase |
| **et l'élargissement n'a affaibli aucun des deux autres motifs** | remis *« packages/simulation/positions/<nom>.json »* dans `match.md` | **1**, nommément *« names packages/simulation/positions/ only where it says db:seed or la table `match_start` »* — les dix autres restent verts |
| **`npm test` reste vert quand l'utilisateur a un début de partie, et le laisse intact** | rien — j'ai écrit un début, puis lancé la suite entière, la couverture et `db:test` | **0 rouge, et la donnée intacte, graine comprise.** C'est le fait que la passe 4 n'obtenait pas |
| **un début livré ne s'écrase pas** | `save-as armies-deployed` | refusé par le verbe, la ligne livrée intacte — vérifié en SQL |

## Ce qui est bien fait

- **Le correctif du bloquant est minimal et il est expliqué là où il se lit.** Un mot sur deux lignes, et douze lignes de commentaire qui disent ce que l'assertion comptait, pourquoi elle cachait une destruction, et ce qu'elle compte maintenant.
- **Le compte rendu de la passe 4 ne cache rien, et il se corrige lui-même.** Il déclare que sa mesure de la passe 3 était incomplète, que sa justification de la migration reposait sur un fait faux, et que le mineur 8 avait été traité par la prose alors qu'il annonçait n'écarter aucun constat. Trois aveux, aucun enjolivement.
- **Le glossaire est propre, et je l'ai vérifié mécaniquement** et non à la lecture : 561 identifiants confrontés au code, six absents, six déclarés. Après trois passes de corrections à la main, c'est la première fois qu'on peut l'affirmer avec une mesure.
- **Les deux pages les plus lues du lot — `base.md` et `test.md` — disent maintenant la vérité au lecteur qui vient avec sa vraie question** : *« qu'est-ce que `db:seed` fait à mes données ? »* et *« qu'est-ce que `npm test` fait à mes données ? »*. Les deux répondent par un tableau, et les deux tableaux tombent sur ma machine.
- **Les cinq mesures du compte rendu se reproduisent au chiffre près, pour la cinquième passe de suite**, et la couverture au chiffre exact.

## Le lot

`git status` porte **68 lignes**, `git diff --stat` **56 fichiers** (2646 insertions, 2383 suppressions), et **rien n'est commité** — je n'ai rien stagé.

**Ne sont pas de la story 4.3, et je ne les ai pas relus comme tels** : `.claude/rules/supabase-legend-state-ecalis.md`, `.claude/rules/parler-clair.md`, `planning-artifacts/EPIC-05-ecran-de-jeu.md`, `planning-artifacts/EPIC-04-application-et-plateau.md`, `Docs/architecture.md`, `Docs/architecture/move-flow.md`, `Docs/colyseus/README.md`, les comptes rendus et stories 4.1.3 / 4.1.4, et `Docs/PRD.md` **sauf** ses deux lignes du §11 — qui portent bien `--scope local` toutes les deux.

⚠️ **Le renommage `STORY-5.1-les-cartes-en-base.md → STORY-4.4-les-cartes-en-base.md` est toujours seul dans l'index.** Il y était avant mes cinq passes, je n'ai rien stagé, et un `git commit` lancé sans y penser n'emporterait que lui.

⚠️ **`planning-artifacts/EPIC-04-application-et-plateau.md:123` donne la story 4.3 pour « 🔨 en cours ».** Ce fichier est hors du lot de cette story ; la ligne est à passer en terminé quand quelqu'un le touchera.

## Ce que je recommande

1. **Les trois mineurs, dans le commit de ce lot** : l'en-tête de `scripts/db-seed.ts`, les deux phrases de la story et du compte rendu qui disent que la règle n'a pas bougé, et les deux *« sur le disque »* de `simulation.md`. Aucun ne demande de mesure ; aucun ne demande d'arbitrage.
2. **Séparer le lot avant de committer**, et dire dans une story ce qui arrive à `.claude/rules/state-management.md`, à `.claude/rules/supabase-legend-state-ecalis.md` et aux fichiers de l'Epic 5. C'est la cinquième passe que ce point revient, et il n'appartient pas à cette story : il appartient au commit.
3. **Pour une story de suite, pas pour celle-ci** : ce que rien ne tient encore, c'est **une phrase de documentation qui décrit un comportement**. Les trois garde-fous lisent les chemins, les liens internes et les messages de refus ; les constats 2 de la passe 4 et 1 de la passe 5 sont tous deux passés à travers. Le compte rendu le déclare honnêtement trois passes de suite et ne prétend pas savoir le tenir — moi non plus.

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-02

**Le bloquant de la passe 4 est fermé et vérifié dans les deux états** : avec un début de partie gardé par `save-as` en `--scope local`, `npm test` rend 83 fichiers / 2672 tests / 0 échec, `npm run coverage` 100 % et `npm run db:test` 85 PASS, **et le début de partie est intact après les trois**, graine comprise — là où la passe 4 obtenait deux tests rouges et la passe 3 une donnée détruite. Les huit autres constats de la passe 4 sont tenus, chacun rejoué ici ; les **trois mineurs** de cette passe sont trois phrases de documentation, listés ci-dessus, et aucun ne retient la story.
