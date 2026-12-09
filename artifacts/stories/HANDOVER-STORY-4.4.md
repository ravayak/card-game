# Compte rendu — story 4.4, les cartes dans la base

## Statut : ✅ **DONE** — le 2026-12-07, review close par l'agent de relecture à la passe 9 — livré le 2026-12-06, neuf passes de relecture, **39 constats traités**

## En une phrase

Les 38 cartes sont lues dans la table `card` au lieu de `packages/cards/`, et **plus rien ne lit ce dossier à l'exécution** — un test le tient. C'était la dernière chose que l'application lisait sur un disque ; l'Epic 4 peut se fermer.

## Les décisions de l'utilisateur, tranchées le 2026-12-06

| | Ce qui est décidé | Ses mots |
|---|---|---|
| **D12** | **le dépôt reste la source** — `packages/cards/` est ce qu'on relit en revue ; la table en est une copie | *« Le dépôt »* |
| **le seed** | une **migration**, écrite par un script, **depuis `main` seulement** | *« le seed doit être écrit via un script pour générer notre fichier de seed […] mais uniquement à partir de la branche main »* · *« le seed existe et existera toujours »* |
| **où il vit** | dans `supabase/migrations/`, **pas** dans `supabase/seeds/` | *« Oui → on garde migrations/ »*, après que je lui ai montré que `[db.seed]` n'est joué qu'au `db reset` local |

**Et une question de ma part qui partait d'une erreur** : j'ai écrit que « le seed n'existe plus ». Faux — ce qui a disparu à la 4.3.1 est la **commande** `npm run db:seed`, pas le seed. Corrigé dans la seconde question.

## Les fichiers livrés

| Fichier | Ce qu'il porte |
|---|---|
| `supabase/migrations/20261206120000_card.sql` | la table `card (scope, id, v, body, created_at)`, sa clé naturelle, ses cinq contraintes, RLS activé et forcé, `select` pour `authenticated` et rien d'autre |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | **engendré** — 38 cartes × 2 environnements, 76 lignes. ⚠️ **Le nom est fixe** : il a été horodaté une journée, et deux fichiers identiques cassaient `db:reset` |
| `supabase/tests/card.test.sql` | **22** tests pgTAP : les colonnes, la clé, les cinq refus, ce que le seed a posé, et les droits |
| `packages/simulation/src/card-store-db.ts` · `card-store-db.test.ts` | `cardsInDatabase(rows, scope)` — la seconde implémentation de `CardStore`, **asynchrone pour charger, synchrone pour répondre** ; et **6** tests qui lui donnent un faux `Rows`, comme `match-store-db.test.ts` le fait pour les parties |
| `packages/simulation/src/store-open.ts` | `cardsOpened(chosen, env)`, et `simulationOpened` qui rend les cartes avec le reste |
| `packages/simulation/src/on-disk.ts` | `contextOnDisk(now, seed, **cards**)` et `replayingOnDisk(**cards**)` — les cartes sont **données**. `theCards()` est supprimée |
| `scripts/card-seed.ts` | ce que le seed contient : `cardSeed`, `SEED_FILE`, `MAIN`, `SCOPES_SEEDED`. **Mesuré** |
| `scripts/write-card-seed.ts` | le point d'entrée : il demande sa branche à git, écrit, imprime. **Exclu de la mesure**, et lancé pour de vrai par un test |
| `scripts/card-seed.test.ts` · `write-card-seed-command.test.ts` | **9 + 2** tests, dont le garde-fou du critère 2 |
| `apps/web/app/cards/page.tsx` · `simulation/page.tsx` · `lib/simulation.ts` · `app/api/simulation/route.ts` | les cartes traversées jusqu'aux pages, qui sont des composants **serveur** |
| `.claude/rules/language.md` · `project-structure-module-organization.md` · `build-test-dev-commands.md` · `Docs/architecture.md` · `Docs/commandes/README.md` | le glossaire, l'ADR-20, la commande neuve et le compte pgTAP |

## L'écart au plan, déclaré **avant** de coder

Le §5 de la story disait : *« le navigateur lit les cartes lui-même, par une collection Legend State en lecture seule »*. **Je ne l'ai pas fait**, et la story porte la raison, écrite avant la première ligne de code :

| | |
|---|---|
| `/simulation` et `/cards` **passent sans compte** | `needsNoAccount()` les y autorise — ce sont des outils de développement *(4.1.1, 4.1.5)* |
| une collection `customSynced` **attend une session** | `waitFor: authReady$`, et la décision D16 dit « lecture par `authenticated` seul » |

Faire lire le navigateur **fermerait les deux pages**. Les deux sont des composants serveur : le serveur lit la base avec la clé de service, le navigateur reçoit ce qu'il recevait déjà. La collection Legend State viendra avec les comptes, à l'Epic 6 — là où la règle du dépôt la place elle-même.

**Conséquence sur la table** : pas de `id` uuid, pas de `updated_at`, pas de `deleted`. Ces colonnes servent à Legend State ; les poser aujourd'hui ferait quatre colonnes que personne ne lit et qu'aucun test ne tient. C'est écrit en tête de la migration.

## Les mesures

| Commande | Résultat |
|---|---|
| `npm test` | **2764** verts, 86 fichiers |
| `npm run coverage` | **100 %** sur les quatre colonnes — 4492 / 3093 / 819 / 3800 |
| `npm run typecheck` · `typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **120** tests pgTAP *(98 + 22)*, `Result: PASS` |

## Les critères de fin

| | Tenu ? | Preuve |
|---|---|---|
| **1** — une partie jouée contre la base donne la même partie que contre le disque | ✅ | `replays.test.ts` rejoue **la partie du §11 du PRD jusqu'au mat** avec `cardsInDatabase(theBase(), LOCAL)`. Et au terminal : `start-game-from checkmate-in-the-corner`, `show deck lower` → `snare v1, bolt v1`, le mat du §11 rejoué en entier |
| **2** — plus rien ne lit `packages/cards/` à l'exécution | ✅ | `who still reads the cards from the disk` **lit tout le dépôt** et n'accepte que `check-cards` *(qui juge le dossier)* et `write-card-seed` *(qui le recopie)*. Mesuré en remettant `cardsOnDisk()` dans `app/cards/page.tsx` : **1 rouge nommément** |
| **3** — les tests de la table parlent à la vraie base | ✅ | pgTAP, et `replays.test.ts` lit `theBase()` |
| **4** — couverture 100 %, les deux typecheck à zéro, `db:test` vert | ✅ | ci-dessus |

## Les règles neuves, cassées une par une

| La ligne cassée | Rouges, **nommément** |
|---|---|
| `app/cards/page.tsx` relit le disque | **1** — `who still reads the cards from the disk … is those two commands` |
| le tri du seed par identifiant | **1** — `sorts the cards by their id, so a card added reads as one line` |
| l'apostrophe doublée dans le SQL | **1** — `doubles an apostrophe, the only way to write a string in SQL` |
| le refus de branche de `write-card-seed` | **1** — `refuses to write from any branch but main, and says which one it was on` |
| la contrainte `card_body_carries_its_id` — **pgTAP** | **1** — `un corps qui ment sur son identifiant est refusé` |
| le `grant select … to authenticated` — **pgTAP** | **1** — `un joueur connecté les lit — c'est le jeu, pas un secret` |
| `cardsInDatabase` demande toutes les lignes au lieu de celles du `scope` | **2** — `asks the card table for this environment, and only this one` · `shows nothing of another environment` |
| elle lit la version **dans le corps** au lieu de la colonne | **1** — `reads the version from the column, not from the body`. ⚠️ **Et elle a survécu au premier essai** : mon test donnait un corps sans `v`, donc une fabrique qui lisait `body.v ?? row.v` passait. Le corps en porte un **autre** maintenant |

## Ce que j'ai vérifié moi-même

**Au terminal**, sur la vraie base : une partie commencée depuis `checkmate-in-the-corner` reçoit `snare v1, bolt v1` — les versions viennent de la table ; `replay --from mate-in-nine` rejoue la partie du §11 jusqu'au bout.

**Au clic**, sur un serveur neuf (port 3011, arrêté depuis) : `/cards` affiche **38 cartes · 6 classes**, et `/simulation` joue `start-game-from` puis `lower deck snare,bolt,archer` et montre la main. Les deux pages répondent **200 sans compte**, ce qui était la raison de l'écart au §5.

**Base propre** : la partie d'essai est effacée, `select count(*) … where scope='local' and not shipped` rend **0**.

---

## Les treize constats de la passe 1, traités le 2026-12-06

Aucun n'est écarté.

### Les deux bloquants

| # | Ce que j'ai fait |
|---|---|
| **1** 🔴 | **Le doublon est supprimé, et il ne peut plus revenir.** Les deux fichiers horodatés sont partis ; le nom est **fixe** — `SEED_FILE = '20261206120100_seed_data_cards.sql'`. Et le test ne prend plus « le premier trouvé » : il **refuse qu'il y en ait deux**, `expect(named).toEqual([SEED_FILE])`. `db:reset` rejoué : aucune erreur, `db:test` **120** PASS |
| **2** 🔴 | **La commande réécrit la migration en place**, ce que la règle du dépôt demande. La documentation le dit, et dit pourquoi : *« on réécrit une migration, on n'en empile pas »* |

### Les six majeurs

| # | Ce que j'ai fait |
|---|---|
| **3** 🟠 | `/cards` est **`force-dynamic`**, comme `/simulation`. Mesuré : `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1 npm run build` rend **0**, et la page est `ƒ (Dynamic)`. Et `next.config.ts` ne dit plus « le fichier est facultatif » tout court : il dit **facultatif au build, et seulement là** |
| **4** 🟠 | `/cards` lit `?scope=` au lieu de `local` en dur, par le **même** `chosenIn` que la route — remonté dans `apps/web/lib/simulation.ts`, qui est mesuré. Les lignes `prod` que le seed pose sont donc lisibles |
| **5** 🟠 | La story ne dit plus « ses appelants ne bougent pas ». Elle **nomme les six** qui prennent un paramètre de plus, et dit pourquoi : lire une table est asynchrone, le store doit rester synchrone |
| **6** 🟠 | **Corrigé au fond, pas déclaré.** `everyVersionOnDisk()` rend **toutes** les versions, et le seed les pose toutes. `versionOf()` est supprimée. Deux tests le tiennent, dont un avec son témoin : `everything()` n'en rend qu'une par carte |
| **7** 🟠 | **Le chemin qui écrit est joué pour de vrai.** Le test lance la commande sur `main`, par un `git` d'essai, et vérifie que le fichier est **identique au caractère près** avant et après — l'écriture est idempotente depuis que le nom est fixe, donc `npm test` ne salit rien. C'était le trou par lequel le bloquant 1 est passé |
| **8** 🟠 | Le refus dit `no card is called wyvern`, **sans envoyer fouiller un dossier**. Le test l'épingle dans les deux sens : la phrase, et l'absence de `cards/` |

### Les cinq mineurs

| # | Ce que j'ai fait |
|---|---|
| **9** 🟡 | **Il n'y a plus de `new Date()` du tout** : le nom est fixe, et l'en-tête ne porte plus de date — elle ne disait rien que `git log` ne dise mieux |
| **10** 🟡 | Le tri est bien `id` **puis** `v`, et un test le dit dans les deux sens |
| **11** 🟡 | `cardsInSupabase()` → `cardsInDatabase()`, le mot du glossaire |
| **12** 🟡 | **Une seule ouverture.** `openedOr` rend `{ opening, cards }`, et la page ne rappelle plus `cardsOpened`. Sur échec elle rend un catalogue vide, pas rien — sinon la page aurait relu la table pour ses pastilles |
| **13** 🟡 | Le garde-fou cherche **les trois** portes : `cardsOnDisk`, `everyVersionOnDisk`, `cardRoots`. Et il dit ce qu'il ne peut pas voir : un `readFileSync` qui reconstruirait le chemin à la main |

### Les mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **2769** verts |
| `npm run coverage` | **100 %** — 4501 / 3099 / 820 / 3807 |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run build` **sans base joignable** | **0** *(mesuré, c'était 1)* |
| `npm run db:reset` | passe *(il cassait sur le doublon)* |
| `npm run db:test` | **120** PASS |

---

---

## Les six constats de la passe 2, traités le 2026-12-06

### Le bloquant

| # | Ce que j'ai fait |
|---|---|
| **14** 🔴 | **`/cards` répond de nouveau**, et la mesure est prise **sur un serveur** cette fois — port 3021, arrêté depuis : `/cards` **200**, `?scope=prod` **200**, `?scope=nope` **200** avec la phrase du terminal à la place des cartes, `/simulation` **200**. Les deux environnements portent leurs 38 cartes. `cardsScope()` vit dans `apps/web/lib/simulation.ts`, mesuré, avec trois tests. **Et la raison du défaut `local` est écrite dans la story**, pour que le constat 4 ne revienne pas une troisième fois |

> ⚠️ **Et j'ai cassé la page une seconde fois en la réparant.** J'avais mis `cardsScope()` dans `lib/cards.ts` — lu par un composant **client** —, et le serveur est tombé au premier affichage : *« the chunking context does not support external modules (request: node:fs) »*. C'est le serveur qui me l'a appris, pas une relecture, **parce que cette fois j'ai ouvert la page avant d'écrire**. C'est exactement la leçon du constat 14.

### Les deux majeurs

| # | Ce que j'ai fait |
|---|---|
| **16** 🟠 | **La commande prend où écrire en argument**, et le test lui donne un dossier temporaire. Elle ne peut plus réécrire une migration commitée. Mesuré **dans les deux sens** : avec un `archer/2.json` posé, le test **rougit** — et `md5sum` de la migration du dépôt est **inchangé** |
| **17** 🟠 | La règle dit **cinq** points d'entrée et les nomme tous les cinq, avec le test qui lance chacun ; le document de la couverture aussi |

### Les trois mineurs

| # | Ce que j'ai fait |
|---|---|
| **15** 🟡 | L'exemple imprime `20261206120100_seed_data_cards.sql`, le nom fixe — c'était encore celui du bloquant 1 |
| **18** 🟡 | Les quatre commentaires périmés sont repris : « story 5.1 » → la 4.4 ; l'exemple du refus supprimé → `check-cards` ; « la page marche sur les fichiers » → les deux pages sont `force-dynamic` ; « un outil sur les fichiers du disque » → et elles lisent la base avec la clé de service |
| **19** 🟡 | Le compte rendu dit **2769**, et la phrase que j'avais annoncée — *« il dit ce qu'il ne peut pas voir »* — **est dans le fichier**. Elle n'y était pas : le script qui devait l'écrire avait échoué sur une assertion, et je ne l'avais pas relu |

### Les mesures après la passe 2

| Commande | Résultat |
|---|---|
| `npm test` | **2772** verts |
| `npm run coverage` | **100 %** — 4506 / 3101 / 821 / 3811 |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run db:test` | **120** PASS |
| **`GET /cards` sur un serveur** | **200** · `?scope=prod` **200** · `?scope=nope` **200** *(la phrase)* |

---

## Ce sur quoi je demande au relecteur d'insister

- **`write-card-seed.ts` entre dans la liste des exclusions de couverture** — cinquième point d'entrée. Il remplit les trois conditions, et son test le lance pour de vrai **sur les deux chemins** depuis la passe 1 : le refus de branche, et l'écriture. À juger quand même.
- **Le garde-fou du critère 2 tient la porte, pas toutes les fenêtres** : il cherche les trois fonctions qui ouvrent `packages/cards/`, et il le dit lui-même. Un `readFileSync` qui reconstruirait le chemin à la main passerait.

## Ce qui n'a pas été fait

- **La collection Legend State du navigateur** — écart déclaré ci-dessus, reporté à l'Epic 6.
- **`refresh()` sur le `CardStore`** — décision D13 : tout au démarrage, et la méthode s'ajoutera sans toucher aux appelants si le besoin vient.

---

## Les quatre constats de la passe 3, traités le 2026-12-06

| # | Ce que j'ai fait |
|---|---|
| **20** 🟠 | **Le compte dit `cinq` aux deux endroits**, et je l'ai **compté** cette fois : `grep` rend **0** occurrence de « quatre » près de « point d'entrée » dans le document comme dans la règle, et `vitest.config.ts` porte bien **5** lignes `'scripts/*.ts'`. La parenthèse qui disait pourquoi ce n'était pas cinq est réécrite : elle date l'entrée du cinquième |
| **21** 🟡 | Le commentaire de `/cards` dit `lib/simulation.ts`, **et pourquoi pas `lib/cards.ts`** — celui-là est lu par un composant client, et y mettre `cardsScope` a fait tomber le serveur |
| **22** 🟡 | Le glossaire porte `cardSeed(cards)`, `SEED_FILE` et `everyVersionOnDisk()`. `seedFileNamed` en est retirée : **elle n'existe plus**, `grep` dans `scripts/` et `packages/` rend 0 |
| **23** 🟡 | Le § `/cards` porte un tableau des trois cas : `/cards` → `local`, `?scope=prod` → les lignes que le seed y pose *(« le seul chemin qui les lit »)*, et un mot inconnu → la phrase du terminal |

### ⚠️ Ce que le constat 20 dit de ma façon de corriger

**C'est la deuxième fois que ce constat est annoncé traité.** J'avais changé le tableau de `:3406` et écrit *« le document de la couverture aussi »* sans relire les quatre lignes du dessous.

Et la phrase que je laissais en place disait quoi faire : ***« il se lit sur `vitest.config.ts`, il ne se recopie pas »***. Un document qui porte sa propre consigne, et que je n'ai pas suivie.

**Ce que je fais maintenant** : après avoir changé une ligne, **compter ce qui reste** au lieu de conclure. Les chiffres de la première colonne de ce tableau sont des `grep -c`, pas des impressions.

### Les mesures après la passe 3

| Commande | Résultat |
|---|---|
| `npm test` | **2772** verts |
| `npm run coverage` | **100 %** |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run db:test` | **120** PASS |

---

## Les deux constats de la passe 4 — et le balayage qui en a sorti deux de plus

### Ce qui était signalé

| # | Ce que j'ai fait |
|---|---|
| **24** 🟡 | **Les six chiffres sont mesurés, pas recopiés**, avec la commande que le document donne lui-même : **75** fichiers — 37 engine, **17** simulation, 8 card-text, 3 match-log, **8** application, **2** `scripts/`. Et la clause que ce lot avait rendue fausse dit maintenant **« les deux fichiers de ce dossier qui ne sont pas des points d'entrée »** — `card-report.ts` et `card-seed.ts` |
| **25** 🟡 | La carte du dépôt nomme `write-card-seed.ts` parmi les entrées, et `card-seed.ts` à côté de `card-report.ts`, avec la mention **« MESURÉ, lui »** |

### Les deux que le balayage a trouvés, et que personne ne signalait

> *Le relecteur a écrit : « si tu veux fermer la série plutôt que la subir, relance la commande derrière chaque nombre que ces deux documents annoncent ». C'est ce que j'ai fait.*

| Où | Ce qui était écrit | Mesuré le 2026-12-06 |
|---|---|---|
| le compte des fichiers mesurés, **l'application** | 7 | **8** — `apps/web/lib/matches.ts`, **une dette de la 4.3.4**. Laisser un chiffre faux sur six parce qu'il ne vient pas de cette story rendrait les six inutilisables : c'est le même raisonnement que pour les deux tests fragiles, et ce lot le paie en passant |
| `.claude/rules/build-test-dev-commands.md:35` **et** `README.md:3299` — *« sans la base, 13 tests rouges »* | 13 | **38**, mesuré en retirant `.env.local` et en relançant `npm test`. Le chiffre datait de la story 4.3 ; la base a gagné les débuts de partie, les démonstrations et les cartes depuis |

### Les nombres que j'ai vérifiés et qui étaient justes

Pour que le prochain n'ait pas à les remesurer : **17 listes · 181 mots** du moteur *(deux occurrences)*, **38 cartes** *(quatre occurrences)*, **17 cartes communes**, **seize affichages** de `show-board`, et le **42** historique, daté.

### ⚠️ La leçon, et c'est la cinquième fois

**Le voisinage d'une ligne qu'on corrige est l'endroit le plus probable du défaut suivant** — le constat 24 était à **quatre lignes** du majeur 20 que je venais de réparer. Et trois comptes faux sur quatre ont été trouvés **non pas là où on me les signalait**, mais en relançant la commande derrière chaque nombre de la section.

Ce que je fais maintenant, dans cet ordre : **corriger, puis compter ce qui reste, puis relire la section entière, puis remesurer en dernier** — après la dernière modification de code mesuré, sans quoi les six chiffres sont périmés avant d'être écrits.

### Les mesures après la passe 4

| Commande | Résultat |
|---|---|
| `npm test` | **2772** verts |
| `npm test` **sans `.env.local`** | **38** rouges *(la mesure du document)* |
| `npm run coverage` | **100 %** — 4506 / 3101 / 821 / 3811, **75** fichiers mesurés |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run db:test` | **120** PASS |

---

## Les deux liens d'environnement sur `/cards` — la décision du 2026-12-07

> La story portait une section ⏳ depuis la passe 2 : **la page des cartes lisait `local` en dur**. L'utilisateur a tranché le 2026-12-07 : *« Deux liens en haut »*. La décision, ses mots et la règle qu'elle pose sont écrits dans la story, §« ✅ La décision de l'utilisateur, le 2026-12-07 ».

| Fichier | Ce qu'il porte |
|---|---|
| `apps/web/lib/simulation.ts` | `cardsScopes(active)` — un lien par environnement, son adresse `/cards?scope=…`, et lequel est celui qu'on regarde. **Ici et pas dans `lib/cards.ts`** : `cardsScope()` y avait été mise une première fois, et le serveur de développement est tombé — *« does not support external modules (request: node:fs) »* —, parce que `lib/cards.ts` est lu par un composant **client** et que ce fichier importe `@card/simulation` |
| `apps/web/lib/cards.ts` | le type `ScopeLink` seul, sans rien qui touche au disque |
| `apps/web/components/cards/index.tsx` | `<nav aria-label="the environment">` et ses deux `<Link>` ; celui qu'on regarde porte `aria-current="page"` |
| `apps/web/app/cards/page.tsx` | lit `?scope=`, **retombe sur `local`** quand il n'y a rien, et imprime la phrase de refus au lieu d'une erreur 500 |
| `apps/web/app/page.tsx` | le lien de l'accueil mène à `/cards?scope=local` |

**Quatre tests, et chacun est tenu par une mutation nommée** — deux dans `apps/web/lib/__tests__/simulation.test.ts` *(**72** tests)*, deux dans `apps/web/components/cards/__tests__/index.test.tsx` *(**10** tests)*. Cassée, chaque ligne fait rougir **un** test nommément, jamais la suite entière.

**Et la recette a été jouée pour de vrai**, sur un serveur au port **3031** *(arrêté depuis ; le 3000 est celui de l'utilisateur)* : `/cards` **200**, `?scope=local` **200**, `?scope=prod` **200**, `?scope=nope` **200** portant `nope is not scope: pick local or prod`, `/` **200**, `/simulation` **200**. Un clic sur le lien `prod` change de page et déplace `aria-current`. La base est restée à **0** partie `local`.

---

## Les cinq constats de la passe 5, traités le 2026-12-07

> **Les cinq étaient dans les documents, aucun dans le code** — et deux nommaient des choses que les corrections de cette story avaient elles-mêmes supprimées.

| # | Ce que j'ai fait |
|---|---|
| **26** 🟡 | Le tableau des fichiers livrés nomme `20261206120100_seed_data_cards.sql`, **le fichier qui existe** — `ls supabase/migrations/` n'en trouve qu'un. Le nom horodaté qu'il portait était celui du bloquant 1, et la ligne dit maintenant pourquoi le nom est fixe |
| **27** 🟡 | `seedFileNamed` est retirée de la liste du contenu de `scripts/card-seed.ts`, remplacée par `SEED_FILE`. `grep -rn seedFileNamed --include=*.md` ne la trouve plus que là où elle doit rester : la ligne du constat 22, qui raconte sa suppression, et le rapport de relecture |
| **28** 🟡 | **9 + 2**, mesurés sur `assertionResults` et non recomptés — `scripts/card-seed.test.ts` 9, `write-card-seed-command.test.ts` 2 |
| **29** 🟡 | Le §1 de la story dit maintenant que la table porte **cinq** colonnes et **pas** `id` uuid, `updated_at`, `deleted` ni `deleted_at`, avec la raison et le renvoi au §5. **Et le renvoi de la migration est corrigé** : son en-tête disait *« l'écart déclaré au §5 »*, où il n'était pas question de colonnes ; il nomme les deux sections — le §1 pour les colonnes absentes, le §5 pour le navigateur |
| **30** 🟡 | Le §4 de la story écrit `20261206120100_seed_data_cards.sql` et porte une ligne de plus, **« sous un nom FIXE »** : `SEED_FILE`, la commande **réécrit** ce fichier, et ce qu'a coûté le nom horodaté — une migration de plus à chaque exécution, et `db:reset` qui cassait sur `duplicate key … card_pkey` |

### Les mesures après la passe 5

**Prises en dernier**, après la dernière modification de code mesuré — les liens d'environnement.

| Commande | Résultat |
|---|---|
| `npm test` | **2776** verts, **86** fichiers |
| `npm run coverage` | **100 %** — 4509 stmts / 3101 branches / 823 fonctions / 3813 lignes |
| `npm run typecheck` · `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run db:test` | **120** PASS |
| la base, avant de rendre la main | **0** partie `local` non livrée · **38** cartes `local` |

---

## Les quatre constats de la passe 6, et le cinquième que le balayage a sorti — traités le 2026-12-07

| # | Ce que j'ai fait | Qui s'en aperçoit |
|---|---|---|
| **31** 🟡 | `Docs/commandes/README.md:462` disait *« la page n'affiche pas encore sur quel environnement elle est »* — faux depuis le matin même. La phrase est remplacée par ce que l'écran fait, avec les mots de l'utilisateur et la mention de ce qui était vrai avant. **Et le croquis porte la barre** : `--scope [local] prod`, l'actif encadré. Mesuré au script — **douze blocs encadrés, onze réguliers**, le seul irrégulier restant étant la légende à flèches de `:1661`, irrégulière par construction. La ligne d'en-tête du croquis est passée de 68 à **63**, la largeur exacte des cadres dessous | personne — c'est de la prose, et c'est pour ça qu'elle avait pourri en une demi-journée |
| **32** 🟡 | La raison du défaut `local` disait *« la page d'accueil met `/cards` en lien tout court »* à **cinq** endroits, et **mon propre lot du matin l'a rendue fausse** : l'accueil porte `?scope=local`. Les cinq disent maintenant la raison vraie — **une adresse sans paramètre doit ouvrir quelque chose** : tapée à la main, mise en signet, recopiée d'un compte rendu. Chacune garde une parenthèse datée qui dit ce qu'elle disait avant. `grep "en lien tout court"` ne rend plus que les deux parenthèses qui la citent et le rapport de relecture | personne |
| **33** 🟡 | `ScopeLink.scope` est un **`Scope`**, plus un `string`, et le commentaire dit pourquoi : la liste est fermée, un `string` laisserait fabriquer un lien vers un mot que la page refuserait ensuite. Le type s'importe comme `CardStore` deux lignes plus haut — `import type`, qui s'efface à la compilation, et c'est ce qui permet de nommer un type de `@card/simulation` sans en faire entrer une ligne au navigateur | **le compilateur, pas un test.** Mesuré : un `ScopeLink` portant `scope: 'nope'` donne `error TS2322: Type '"nope"' is not assignable to type '"local" \| "prod"'`. Avec `string`, il passait. Et `npm run build --workspace @card/web` reste vert, **15** routes servies *(cette ligne disait « les huit routes » jusqu'au 2026-12-07 — passe 8, constat 38 : c'était le compte sans les pages du modèle Supabase, et le même défaut que le 36, deux lignes plus bas dans le même fichier)* |
| **34** 🟡 | **Écrit, pas écarté.** `apps/web/app/__tests__/page.test.tsx` rend la page d'accueil et lit ses deux liens. Le relecteur acceptait qu'il soit écarté par écrit ; je n'avais pas de raison honnête — rendre `app/page.tsx` est exactement ce que font les deux tests de `index.test.tsx` écrits le matin, et l'essai a pris moins de temps que la phrase qui l'aurait évité | **un test, nommément.** `href="/cards?scope=local"` → `href="/cards"` fait rougir **1** test sur 287 : `sends you to the cards of the local environment, parameter and all`. Et il porte son **cas témoin** — le lien de la simulation reste nu, parce qu'elle choisit son environnement dans sa liste déroulante : sans lui, le premier test passerait encore si quelqu'un collait `?scope=` sur les deux liens |
| **+1** 🟡 | Le relecteur signalait **quatre** ``[`base.md`]`` dans `Docs/commandes/README.md`, un fichier disparu à la fonte des seize en un. **Le balayage en a trouvé sept de plus** : `show-board.md` ×2, `match.md` ×2, `replay.md`, `check-cards.md`, `typecheck-engine.md`. **Onze en tout**, tous remplacés par le titre de la section qu'ils visaient ; `grep -on '\[`[a-z-]*\.md`\]'` ne rend plus qu'une ligne, `destructive-migrations.md`, **qui existe**. Les ancres marchaient déjà et marchent encore : `documented-paths.test.ts` et `documented-errors.test.ts`, **231** tests, verts | un test, pour les ancres ; personne, pour les noms morts |

### Ce que le 31 et le 32 disent de ma façon de corriger — la septième fois

**Les deux sont le même geste que les six précédents : une ligne corrigée, son voisinage pas relu.** Mais celui-ci est pire d'un cran, et il faut le dire : **ce n'est pas une vieille phrase que j'ai laissée, c'est mon propre lot du matin qui en a rendu cinq fausses**. J'ai écrit les deux liens, j'ai joué la recette, j'ai mesuré — et je n'ai pas cherché ce que les liens venaient de périmer.

**Ce qu'il manquait est une question, pas une relecture** : *quelle phrase du dépôt devient fausse parce que je viens d'écrire ça ?* Elle se répond avec un `grep` sur la phrase, pas à l'œil. Et le +1 le confirme dans l'autre sens : en balayant **tous** les noms de fichiers en lien au lieu des quatre signalés, il en est sorti **sept** que personne ne voyait.

### Les mesures après la passe 6

**Prises en dernier**, après la dernière modification de code mesuré.

| Commande | Résultat |
|---|---|
| `npm test` | **2778** verts, **87** fichiers *(2 tests et 1 fichier de plus : le témoin du 34)* |
| `npm run coverage` | **100 %** — 4509 / 3101 / 823 / 3813 |
| `npm run typecheck` · `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run build --workspace @card/web` | vert, **15** routes — **6** dynamiques *(`/api/simulation`, `/auth/confirm`, `/auth/error`, `/cards`, `/protected`, `/simulation`)* et **9** statiques. *(J'avais écrit 8 : c'était le compte sans les pages du modèle Supabase, et la ligne ne le disait pas — relecture passe 7, constat 36.)* |
| `npm run db:test` | **120** PASS |
| la base, avant de rendre la main | **0** partie `local` non livrée |

⚠️ **Un compte à côté a bougé, et c'est voulu** : `scripts/documented-paths.test.ts` épingle le nombre de fichiers source du dépôt, et le fichier de test neuf le porte de **236 à 237**. C'est le test qui a rougi le premier, avant toute mesure, et c'est exactement son travail.

---

## Les deux mineurs de la passe 7, traités le 2026-12-07

| # | Ce que j'ai fait | Qui s'en aperçoit |
|---|---|---|
| **35** 🟡 | `Docs/commandes/README.md:1421` disait *« Le [détail est dans `match.md`](#la-partie-que-le-dépôt-livre) »* — l'ancre était bonne, c'est le **texte** du lien qui nommait un fichier disparu. Il dit maintenant le titre de la section visée. **Et j'ai refait le balayage avec le bon motif** : les **quinze** noms de fichiers que le commit de la fonte a supprimés, cherchés **nus** dans tout le document, pas entre accents graves et crochets. Il ne reste **aucun** nom mort — les deux seules occurrences de `simulation.md` sont `Docs/moteur/simulation.md`, qui existe | personne — et c'est exactement pour ça que le motif comptait |
| **36** 🟡 | *« vert, 8 routes »* devient **15**, mesuré sur la sortie du build : **6** dynamiques et **9** statiques, chacune nommée. 8 était le compte sans les pages du modèle Supabase, et la ligne ne le disait pas | personne |

### Ce que le 35 ajoute aux six fois précédentes

**Mon `grep` était plus étroit que le défaut.** J'avais cherché ``[`x.md`]`` — un nom entre accents graves, à l'intérieur de crochets — et j'ai écrit *« onze en tout »* sur cette base. Le douzième était le même nom, **au milieu d'une phrase**, et aucun motif de cette forme ne pouvait le voir.

La règle que j'en tire, et elle est plus dure que « relire le voisinage » : **un motif qui cherche la MISE EN FORME d'un défaut ne trouve pas le défaut.** On cherche la **chose** — ici le nom de fichier nu, `grep -n 'match\.md'` —, et on énumère la liste de ce qu'on cherche depuis sa source, pas de mémoire : les quinze noms viennent de `git show 13e16d7 --name-status`, le commit qui les a supprimés.

⚠️ **Et ces deux phrases disaient « seize » jusqu'au 2026-12-07** — passe 8, constat 39. Seize est le nombre de fichiers **fondus**, `README.md` compris, et il est juste là où il est écrit plus haut ; le commit en a **supprimé quinze**, puisque le `README` a été modifié, pas supprimé. Mesuré : `git show 13e16d7 --name-status | grep -cP '^D\t'` rend **15**. C'est aussi pourquoi `--name-status` remplace `--stat` dans la phrase : `--stat` ne dit pas si une ligne est une suppression.

### Les mesures après la passe 7

Les deux corrections sont de la prose : **aucun code mesuré n'a changé**, et les chiffres de la passe 6 tiennent. Remesurés quand même, parce qu'une mesure qu'on n'a pas prise est fausse.

| Commande | Résultat |
|---|---|
| `npm test` | **2778** verts, **87** fichiers |
| `npm run coverage` | **100 %** — 4509 / 3101 / 823 / 3813 |
| `npm run typecheck` · `npm run typecheck:engine` · `npm run lint` | 0 erreur |
| `npm run build --workspace @card/web` | vert, **15** routes |
| `npm run db:test` | **120** PASS |
| la base, avant de rendre la main | **0** partie `local` non livrée |

### Ce que je n'ai pas touché, et pourquoi

**Les décisions D13 et D14 de la story n'ont pas reçu de ✅.** Le relecteur dit qu'il ne leur manque qu'un mot de l'utilisateur ; la question lui est posée par la session de relecture, et **cocher moi-même une décision que l'utilisateur n'a pas prononcée serait écrire une réponse qu'il n'a pas donnée** — ce que la règle des stories interdit nommément.

*(Mis à jour le 2026-12-07 : **l'utilisateur a tranché les deux**, et elles portent leur ✅ depuis. La section ci-dessous dit ce qui a été écrit.)*

## Les deux dernières décisions, tranchées le 2026-12-07

La session de relecture a posé la question à l'utilisateur, en lui présentant **ce que chaque décision veut dire en pratique** plutôt que son intitulé :

| | Ce qui lui a été présenté |
|---|---|
| **D13** | *« la page charge les 38 cartes une fois au démarrage, donc un serveur déjà lancé ne voit pas une carte neuve — il faut le redémarrer »* — ⚠️ **la fin de cette phrase était fausse**, relevé le lendemain par la passe 8 : voir « La phrase qui a voyagé dans six fichiers », plus bas |
| **D14** | *« la table `card` porte une colonne `scope`, donc les 38 cartes existent en double, une fois en `local` et une fois en `prod` »* |

Entre trois réponses — les deux comme c'est fait, D13 à revoir, D14 à revoir — il a répondu : *« Les deux, comme c'est fait »*.

**Ce que j'en ai écrit**, dans [`STORY-4.4`](./STORY-4.4-les-cartes-en-base.md) :

| Fait | Où |
|---|---|
| le § ne s'appelle plus « Ce qui reste à trancher » mais **« Les décisions — plus rien à trancher »**, avec la parenthèse datée qui dit ce que le titre disait avant | STORY-4.4 §« Les décisions » |
| **D13 et D14 sont deux décisions datées**, pas deux coches : chacune porte sa date, les mots de l'utilisateur, ce qui lui a été présenté, et **la règle qu'elle pose** — *une carte entre par un déploiement* pour D13, *l'environnement se tape, il ne se devine pas* pour D14 | les deux lignes du § |
| la colonne « ce que je recommande » disparaît : une recommandation n'a plus de sens quand les cinq lignes sont tranchées ou retirées | l'en-tête du tableau |

**Aucun code n'a changé** : les deux décisions confirment ce qui était déjà écrit et déjà tenu par des tests — `cardsOpened()` lit la table une fois et rend un `CardStore` synchrone *(D8)*, et la colonne `scope` est posée par la migration et lue par `cardsInDatabase(rows, scope)`. Donc aucune mesure n'est à reprendre, et je n'en annonce aucune neuve.

⚠️ **Et je n'ai pas touché la ligne `## Statut` de la story**, qui dit encore *« les décisions tranchées le 2026-12-06 »*. Elle est à la relecture, comme les deux autres.

## La passe 8 — un majeur, deux mineurs

### 37 🟠 La phrase qui a voyagé dans six fichiers

**« Un serveur déjà démarré ne voit pas une carte neuve » est faux.** Je l'ai mesuré moi-même avant de corriger, plutôt que de prendre la mesure du relecteur pour acquise :

```
# serveur lancé, PUIS la carte insérée
avant: 0
insert into public.card (scope, id, v, body) values ('local','zzmine4',1,…);
apres: 1
Ready in: 1          # une seule fois → jamais redémarré
```

La raison est dans le code, et je l'ai lue : [apps/web/app/cards/page.tsx:34](../../apps/web/app/cards/page.tsx#L34) porte `export const dynamic = 'force-dynamic'` et appelle `cardsOpened()` **dans le corps du composant**, donc **à chaque requête** ; `/simulation` et `/api/simulation` font de même par `simulationOpened`. **Rien ne garde un store entre deux requêtes.**

**L'erreur est d'avoir glissé du store au serveur.** Ce qui est vrai — et qui est la décision D8 — porte sur le **store** : *un store déjà ouvert ne voit pas une carte neuve*, parce que ce qu'il a lu à l'ouverture ne change plus.

**Ce que j'ai corrigé, et le balayage** — j'ai cherché la **chose**, pas sa mise en forme : `grep -rn "serveur déjà\|déjà démarré\|déjà en marche\|déjà lancé"` sur tout le dépôt, puis un second passage sur *serveur* / *redémarr* près de *carte*.

| Où | Ce que ça dit maintenant |
|---|---|
| [Docs/architecture.md:595](../../Docs/architecture.md#L595) — **ADR-20** | *un store déjà ouvert*, et la phrase dit explicitement que **ce n'est pas la même chose qu'un serveur**, avec la parenthèse datée |
| [.claude/rules/language.md:359](../../.claude/rules/language.md#L359) | idem, avec la raison — les pages sont `force-dynamic` |
| [STORY-4.4:75](./STORY-4.4-les-cartes-en-base.md) §« Ce qu'on construit » | idem, et renvoie à D13 |
| [STORY-4.4:111](./STORY-4.4-les-cartes-en-base.md) — **D13** | la citation de l'utilisateur est **intacte** ; une parenthèse datée du 2026-12-07 dit ce qui lui a été présenté, **que c'était faux**, la mesure, la raison dans le code, et pourquoi **la décision tient quand même** |
| `HANDOVER:372` | la phrase présentée porte un renvoi vers cette section |
| [packages/simulation/src/card-store.ts:24](../../packages/simulation/src/card-store.ts#L24) | idem, avec le nom du test qui la tient et le cas où elle redeviendra vraie — un serveur Colyseus qui garde un store |

**Un endroit garde la vieille phrase, et je le déclare** : [STORY-4.1.4:241](./STORY-4.1.4-les-cartes-versionnees.md) écrit *« Le serveur Colyseus devra redémarrer, ou recharger, pour voir une carte neuve »*. C'est l'archive d'une story **close**, et surtout **la phrase y est vraie** : elle parle du serveur Colyseus, un processus qui gardera un store entre deux requêtes — exactement le cas où `refresh()` servira. Je ne l'ai pas touchée.

### Qui s'en aperçoit — un test, pas une mesure

Le relecteur demandait de le dire franchement, et la réponse est **un test**, parce que la phrase juste porte sur le store et qu'un store se teste sans serveur et sans Docker :

`packages/simulation/src/card-store-db.test.ts` — **« is a snapshot: a card written after it opened stays invisible to it »**. On ouvre un store, on ajoute une ligne à la base **après**, et le store ouvert ne la voit pas ; **le cas témoin** est une seconde ouverture, qui la voit — sans quoi une fabrique qui ne rendrait jamais rien passerait le test.

**Cassé pour voir — et ma première mesure était mauvaise.** J'avais écrit *« 2 rouges »* en rendant `cardsInDatabase` paresseux ; la relecture de la passe 9 ne l'a pas reproduit, et elle a raison : **ma brisure changeait deux choses à la fois** — elle relisait la table *et* rendait un objet fabriqué à la main —, donc elle ne mesurait pas la ligne que j'annonçais. Une brisure doit casser **une** chose.

Ce que la passe 9 a mesuré, et qui est la bonne réponse : en **mémorisant** la fabrique — le même store rendu deux fois —, **4 rouges sur 7**, dont celui que le titre annonce. Et **le store paresseux survit**, 7 verts. Donc **la preuve est partagée, et il faut le dire ainsi** :

| Ce qui est interdit | Qui s'en aperçoit |
|---|---|
| **mémoriser la fabrique**, et rendre le même store à deux ouvertures | **le test** — 4 rouges, dont le sien |
| **relire la table à chaque question** | **le compilateur** : `CardStore` est synchrone, une relecture est asynchrone, et `everything()` ne peut pas rendre une promesse |

Et la mesure du serveur, elle, **reste une mesure** : je l'écris comme telle dans D13, pas comme une preuve — *une mesure faite une fois n'est pas un test*. Le serveur de la mesure a été arrêté avant de rendre la main (`ss -ltnp` ne montre rien ni sur 3071, ni sur 3000), et la carte `zzmine4` effacée : la table est revenue à **38** lignes `local`.

### Les deux mineurs

| # | Ce qui était faux | Ce qui est écrit |
|---|---|---|
| **38** 🟡 | *« les huit routes servies »*, au constat 33 — **dans le fichier même où je venais de corriger le 36**, deux lignes plus bas | **15** routes, avec la parenthèse datée qui dit que huit était le compte sans les pages du modèle Supabase |
| **39** 🟡 | *« les seize noms que le commit a supprimés »*, à deux endroits | **quinze**. Seize est le nombre de fichiers **fondus**, `README.md` compris, et il est juste là où il est écrit plus haut ; le `README` a été **modifié**, pas supprimé. Mesuré : `git show 13e16d7 --name-status \| grep -cP '^D\t'` rend **15**. Et la phrase cite désormais `--name-status` et non `--stat`, qui ne dit pas si une ligne est une suppression |

### Les mesures de la passe 8

Prises après la dernière modification, comme aux passes 6 et 7.

| | |
|---|---|
| `npm test` | **2779** verts / **87** fichiers — un de plus qu'à la passe 7, le test de la ligne 108 de `card-store-db.test.ts` |
| `npm run coverage` | **100 %** — 4509 instructions · 3101 branches · 823 fonctions · 3813 lignes |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run build --workspace @card/web` | vert, **15** routes — 6 dynamiques, 9 statiques |
| `npm run db:test` | **120** PASS |
| la base, avant de rendre la main | **0** partie `local` non livrée, **38** cartes `local` — la carte `zzmine4` de la mesure effacée |
| le serveur de la mesure | arrêté — rien sur 3071 ni sur 3000 |

**Le 38 est la treizième fois que le défaut est à côté d'une ligne que je venais de corriger.** Les douze précédentes ont produit la règle du 35 — chercher la chose, pas son habillage. Celle-ci en ajoute une seconde, plus bête et plus efficace : **quand je corrige un nombre dans un fichier, je cherche ce nombre dans tout le fichier**, pas seulement à la ligne nommée. Ici `grep -n "huit\|8 routes"` sur le compte rendu l'aurait rendu au premier coup, et il m'aurait coûté dix secondes.


---

> ## ⚠️ Le lot du texte des cartes a quitté ce fichier
>
> Il y a été écrit le 2026-12-07, **dans un fichier déjà clos en ✅ DONE**, et la
> relecture l'a relevé — son constat 29. Il vit désormais dans
> [`HANDOVER-STORY-4.5.md`](./HANDOVER-STORY-4.5.md), à côté de sa story.
>
> ⚠️ **Ce que ce fichier-ci garde, et qui le concerne** : les chiffres de la
> table de la passe 8 — **2779** tests, 4509 · 3101 · 823 · 3813 — étaient justes
> à l'heure où ils ont été pris et **ne sont plus reproductibles**, parce que le
> lot du texte des cartes a bougé l'arbre après. C'est le mineur 18 de cette
> relecture, et il est fondé.
