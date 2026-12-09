# Review — STORY 4.4 : Les cartes dans la base

## Statut : ✅ **DONE** — review close à la **passe 9**, le 2026-12-07

> **Ce fichier porte neuf passes, à la suite, et chacune garde son propre statut.** Celui-ci est le statut de **la story**, et il fait foi ; le verdict de clôture et ses mesures sont à la dernière section, *« passe 9, la dernière »*.
>
> ⚠️ **Les ⏳ CORRECTIONS DEMANDÉES qui suivent sont les en-têtes des passes 1 à 8**, c'est-à-dire ce qui était vrai ce jour-là. Aucun n'est le statut de la story. *(Statut de clôture remonté en tête le 2026-12-08, à la demande de l'utilisateur : le fichier ne le portait qu'à la fin, et qui l'ouvrait lisait le verdict du premier jour.)*

---

# Passe 1 — le 2026-12-06

*Relu le 2026-12-06 (passe 1).*

## Statut : ⏳ **CORRECTIONS DEMANDÉES**

## Verdict : ❌ NON CONFORME

Le cœur du lot tient : la table est écrite exactement comme la règle Supabase du dépôt l'exige, `cardsInDatabase` est éprouvée par des tests qui meurent vraiment quand on casse ce qu'ils annoncent, et plus aucun fichier de production ne lit `packages/cards/` — j'ai cassé le garde-fou et il rougit, nommément. Mais **`npm run db:reset` échoue** : le lot livre **deux fichiers de seed des cartes, octet pour octet identiques**, et le second viole la clé primaire ; le critère de fin n° 2 (« `npm run db:reset` met les 38 cartes en base ») n'est donc pas tenu, et la commande documentée pour ajouter une carte casse la base à chaque emploi.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2764 verts, 86 fichiers**, 0 rouge — conforme au compte rendu (compté sur `assertionResults`, pas par `grep`) |
| `npm run coverage` | **100 %** — `4492/4492` · `3093/3093` · `819/819` · `3800/3800`, code de sortie 0 — conforme |
| `npm run typecheck` | **0 erreur** — conforme |
| `npm run typecheck:engine` | **0 erreur** — conforme |
| `npm run lint` | **0 erreur** — conforme |
| `npm run check-cards` | `check-cards — no problem in 38 cards` — conforme |
| `npm run db:test` | **120 tests pgTAP, 2 fichiers, `Result: PASS`** — conforme. ⚠️ Mon **premier** lancement n'a pris qu'un fichier (`match.test.sql`, 98) ; le second en a pris deux. Lancé seul, `card.test.sql` donne 22 PASS |
| `npm run build` | **0** avec la base joignable ; **1** sans — voir constat 3 |
| `npm run db:reset` | ❌ **ÉCHEC** : `duplicate key value violates unique constraint "card_pkey"` sur `(local, anointing, 1)`, à l'application de `20261206164120_seed_data_cards.sql` |

⚠️ **J'ai lancé `npm run db:reset`**, comme autorisé. Il n'y avait **aucune** donnée de l'utilisateur à perdre : avant de le lancer, `match` ne portait que les 2 parties livrées avec le jeu, `match_start` que les 4 débuts livrés, `match_move` 0 ligne, et 0 partie locale non livrée. Après l'échec, la base est revenue **exactement** à cet état (4 migrations appliquées, 76 cartes, 2 parties, 4 débuts). **Je n'ai créé ni effacé aucune partie.**

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| **1** — une partie jouée contre la base donne la même partie que contre le disque, mêmes versions, même rejeu | ✅ | `packages/simulation/src/replays.test.ts:44` charge `cardsInDatabase(theBase(), LOCAL)` et rejoue la partie du §11 jusqu'au mat ; 4 fichiers relancés par moi, 20 verts |
| **1 (suite)** — « Aucun appelant n'a changé » | ❌ | `contextOnDisk`, `replayingOnDisk`, `simulationNow`, `play`, `openedOr` ont tous **un paramètre de plus**. Voir constat 5 |
| **2** — `npm run db:reset` met les 38 cartes en base | ❌ | la commande **échoue** sur le second seed. Voir constat 1 |
| **2 (suite)** — aucune page, aucune commande ne lit plus `packages/cards/` à l'exécution | ✅ | `grep` sur tout le dépôt : hors tests, seuls `card-store.ts` (qui la définit), `scripts/check-cards.ts` et `scripts/write-card-seed.ts` appellent `cardsOnDisk()`. Garde-fou cassé → **1 rouge nommément** : `who still reads the cards from the disk › is those two commands, and nothing the game runs` |
| **3** — les tests de la table parlent à la vraie base | ✅ | `supabase/tests/card.test.sql`, 22 PASS, et `replays.test.ts` lit `theBase()` |
| **4** — couverture 100 %, les deux `typecheck` à zéro, `db:test` au vert | ⚠️ | les trois mesures sont bonnes ; mais `db:test` ne prouve rien sur une base que `db:reset` ne sait plus construire |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `supabase/migrations/20261206155922_seed_data_cards.sql` et `…164120_seed_data_cards.sql` | **Deux fichiers de seed, même `md5` exactement.** `npm run db:reset` applique les deux et le second échoue : `duplicate key … (scope, id, v)=(local, anointing, 1)`. Le risque que le compte rendu annonce au futur (*« réécrire le seed demain donnerait un second fichier »*) **est déjà réalisé dans le lot** | la base ne se reconstruit plus. Critère de fin n° 2 non tenu, et `npm test` exige cette base |
| 2 | 🔴 bloquant | `scripts/write-card-seed.ts:40-42` · `Docs/commandes/README.md`, « Quand écrire le seed des cartes » | **Le script écrit toujours un fichier NEUF**, horodaté de l'instant, et n'en remplace jamais un. La documentation dit *« à chaque carte ajoutée ou corrigée […] puis `npm run db:reset` »* — donc la marche à suivre documentée **casse la base à chaque carte**. Et `.claude/rules/supabase-legend-state-ecalis.md` dit l'inverse de ce qui est codé : *« ici, une migration qui doit changer se réécrit en place »*. Aucun test ne tient « un seul seed de cartes » : `scripts/card-seed.test.ts:63` prend le **premier** fichier trouvé (`.find()`), donc le doublon passe au vert | la faute se reproduira à la carte suivante, et rien ne la verra |
| 3 | 🟠 majeur | `apps/web/app/cards/page.tsx:32-34` · `apps/web/next.config.ts:31` | **`npm run build` dépend maintenant d'une base joignable.** `/cards` est `○ (Static)` dans la sortie du build : elle est pré-fabriquée, et elle lit la base. Mesuré : `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1 npm run build` → `Error occurred prerendering page "/cards" … select from card failed`, code 1. Écart non déclaré, et `next.config.ts` affirme encore *« Le fichier est facultatif : sans base, personne ne le demande »* | un déploiement échoue si la base ne répond pas pendant le build, et personne n'a été prévenu |
| 4 | 🟠 majeur | `apps/web/app/cards/page.tsx:33` | La page ouvre **`{ scope: LOCAL }` en dur**. Avant la story elle lisait le disque, donc elle ne dépendait d'aucun environnement ; maintenant un build de production montrera les lignes `local`, et les 38 lignes `prod` que le seed pose ne seront **jamais lues par personne** | la seule raison invoquée pour la colonne `scope` — *« essayer une carte neuve en `local` avant `prod` »* — ne marche que dans un sens : il n'y a aucun chemin qui lise `prod` |
| 5 | 🟠 majeur | `artifacts/stories/STORY-4.4-…md:25` et `:111` | La story dit encore *« l'interface `CardStore`, ses appelants et le moteur ne bougent pas »* et, en critère de fin, *« Aucun appelant n'a changé »*. Faux : `contextOnDisk(now, seed, cards)`, `replayingOnDisk(cards)`, `simulationNow(…, cards)`, `play(…, cards)` et `openedOr` ont tous changé de signature. L'ADR-20 **a été corrigé** sur ce point (`Docs/architecture.md`), la story non, et le compte rendu ne déclare pas l'écart | la story promet plus que la réalité, et c'est la seule chose qu'un relecteur suivant lira |
| 6 | 🟠 majeur | `scripts/card-seed.ts:66` | `versionOf()` rend toujours `1`. Le compte rendu le déclare, mais **sous-estime la conséquence** : `everything()` ne rend que le corps de la version **courante**, donc le jour où `archer/2.json` existe, le seed écrira **le corps de la v2 sous `v = 1`**. La table dira alors qu'`archer v1` est la v2, `read([{id:'archer',v:2}])` cassera (`archer v2 is gone`), et le rejeu d'une partie épinglée sur la v2 sera perdu. Le garde-fou `matches the file the repository ships` ne peut pas le voir : les deux côtés de sa comparaison viennent du même calcul | la promesse de la migration — *« on ne modifie jamais une carte »* — est fausse dès la deuxième version d'une carte |
| 7 | 🟠 majeur | `scripts/write-card-seed.ts` · `vitest.config.ts:71` | L'exclusion de couverture remplit **deux** des trois conditions de `.claude/rules/build-test-dev-commands.md` : il est bien le fichier qu'un script du `package.json` appelle, et il est bien lancé en sous-processus. Mais **le chemin qui travaille n'est jamais exécuté** — `write-card-seed-command.test.ts` ne joue que le refus de branche. Les trois lignes qui calculent le nom du fichier et l'écrivent ne sont ni mesurées ni jouées, **et c'est précisément par là que le doublon du constat 1 est passé** | un cinquième point d'entrée entre dans la liste sans que ce qu'il fait soit éprouvé une seule fois |
| 8 | 🟠 majeur | `packages/simulation/src/card-store.ts:90` | Le refus partagé dit `no card is called <id>: look in packages/cards/` — y compris quand le catalogue vient de **la base**. C'est mot pour mot le défaut que le dépôt a nommé à la 4.3 pour `keptIn` : *« envoyer quelqu'un fouiller un dossier pour une partie qui vit en base lui ferait douter d'un identifiant qui est juste »* | une carte absente de la table envoie chercher dans un dossier que le jeu ne lit plus |
| 9 | 🟡 mineur | `scripts/write-card-seed.ts:40` et `:42` | **Deux `new Date()` distincts** : l'un nomme le fichier, l'autre date son en-tête. À une seconde de bascule, les deux ne diront pas la même chose | une incohérence invisible mais réelle dans un fichier commité |
| 10 | 🟡 mineur | `scripts/card-seed.ts:38` | Le commentaire dit *« triées par identifiant **puis par version** »* ; le tri est `one.id.localeCompare(two.id)` et rien d'autre | un commentaire qui affirme une règle qui n'existe pas |
| 11 | 🟡 mineur | `packages/simulation/src/card-store.ts:82` | La documentation de `cardStore()` annonce encore *« ce que `cardsInSupabase()` réutilisera »*. La fonction s'appelle `cardsInDatabase`, et le glossaire exige ce nom-là | un nom qui ne se retrouve nulle part |
| 12 | 🟡 mineur | `apps/web/app/simulation/page.tsx:60` | La page appelle `cardsOpened(…)` **et** `simulationOpened(…)`, qui lit déjà les cartes : la table `card` est lue **deux fois** par affichage, par deux clients Supabase différents | deux requêtes et deux clients pour une donnée qu'on a déjà |
| 13 | 🟡 mineur | `scripts/card-seed.test.ts:109` | Le garde-fou ne cherche que `cardsOnDisk(`. Un futur `readFileSync(join(…, 'packages/cards'))` y échapperait, et il ne regarde que `apps`, `scripts` et `packages` | le garde-fou tient le chemin d'aujourd'hui, pas la règle |

## Ce que j'ai vérifié en cassant des lignes

| La ligne cassée | Rouges, **nommément** |
|---|---|
| `card-store-db.ts:49` → lit `body.v ?? row.v` au lieu de la colonne | **1** — `the cards a database holds › reads the version from the column, not from the body` (il montre `v: 99` contre `v: 7`). **La correction annoncée par le développeur est réelle** |
| `card-store-db.ts:43` → `rows.select(CARD_TABLE, {})`, sans filtre d'environnement | **2** — `asks the card table for this environment, and only this one` · `shows nothing of another environment` |
| `apps/web/app/cards/page.tsx` → `cardsOnDisk()` remis | **1** — `who still reads the cards from the disk › is those two commands, and nothing the game runs` |
| `20261206164120_seed_data_cards.sql` rejoué dans une transaction | la base refuse : `duplicate key … card_pkey` |

Les trois fichiers mutés ont été **restaurés octet pour octet** (`diff` à vide) ; l'arbre de travail est celui du départ, 34 entrées, aucune de moi.

## Ce que j'ai vérifié par ailleurs

- **Les quatre listes d'exemption de `scripts/documented-paths.test.ts` n'ont pas été élargies.** Le `git diff` du fichier ne porte **qu'une** ligne : `226` → `232`.
- **`vitest.config.ts` ne porte qu'une exclusion de plus**, `scripts/write-card-seed.ts`. Rien d'autre n'a été glissé.
- **La migration `20261206120000_card.sql` est conforme à `.claude/rules/supabase-legend-state-ecalis.md`** : RLS `enable` **et** `force`, `revoke all … from anon, authenticated`, `grant select … to authenticated`, une politique qui **dit sa commande** (`for select to authenticated`), aucune écriture accordée à personne, et des tests pgTAP qui jouent les deux rôles (`set local role anon` → `42501`, `authenticated` → lecture seule, écriture → `42501`). Conforme aussi à `destructive-migrations.md` : **aucune opération destructive**, la table n'existait pas, le seed n'insère que.
- **L'écart du §5 — le navigateur ne lit pas par Legend State — EST bien écrit dans la story**, lignes 84 à 97, avec sa raison (`needsNoAccount` ouvre les deux pages, `waitFor: authReady$` exige une session) et non seulement dans le compte rendu. La règle Supabase place elle-même cette collection *« dès qu'une story touche la base depuis le navigateur »*, ce qui n'est pas le cas : les deux pages sont des composants serveur. **L'écart est légitime et déclaré au bon endroit.** Les colonnes absentes (`id` uuid, `updated_at`, `deleted`) sont justifiées en tête de migration.
- **Le glossaire porte les sept mots neufs** — `cardsInDatabase`, `cardsOpened`, `CARD_TABLE`, `cardSeed`, `seedFileNamed`, `MAIN`, `SCOPES_SEEDED` — et ils disent ce que le code fait.
- **La commande neuve est documentée** dans `Docs/commandes/README.md`, avec sa ligne dans la table des matières : la règle est tenue.
- **Les trois décisions de l'utilisateur du 2026-12-06** sont écrites dans la story (D12 ligne 103, le seed ligne 79-81) avec leurs citations.

## Ce qui est bien fait

- `card-store-db.test.ts` est un bon test de traduction : il donne les quatre verbes de `Rows`, lit **ce qu'on leur a passé**, et deux mutations distinctes le font rougir. Le test de la version lue sur la colonne, qui avait survécu au premier essai, tue la mutation maintenant — vérifié.
- La migration de la table est la meilleure du dépôt sur ce point : cinq contraintes, dont `card_body_carries_its_id`, qui attrape exactement la faute qu'un seed engendré peut commettre — et elle est jouée par pgTAP.
- Le garde-fou du critère 2 **lit le disque** au lieu d'une liste tapée : c'est la bonne forme, et il rougit quand on le casse.
- Le développeur a signalé lui-même ses trois points faibles, dont celui qui s'est révélé bloquant. C'est ce qui m'a fait regarder les deux fichiers.

## Ce que je recommande

1. **Supprimer un des deux fichiers de seed** et relancer `npm run db:reset` jusqu'au vert (constat 1).
2. **Décider ce que fait `write-card-seed` quand un seed existe déjà** : réécrire le fichier en place, comme la règle du dépôt l'exige, ou refuser. Puis **un test qui exige un seul `_seed_data_cards.sql`** dans `supabase/migrations/` (constat 2).
3. **Faire exécuter le chemin d'écriture par un test** — dans un dossier temporaire, ou en passant le dossier de destination en argument — sinon l'exclusion de couverture ne tient pas ses trois conditions (constat 7).
4. **Trancher `/cards`** : soit `force-dynamic`, soit assumer et écrire que le build exige la base ; et dire quel environnement la page lit (constats 3 et 4).
5. **Corriger la story** : retirer « aucun appelant n'a changé », comme l'ADR-20 l'a déjà été (constat 5).
6. **Écrire noir sur blanc dans la story** ce qui arrive le jour d'une deuxième version de carte, ou donner au `CardStore` de quoi rendre toutes les versions (constat 6).
7. Les mineurs 8 à 13, dont le refus qui envoie encore fouiller `packages/cards/`.

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 2**

*Relu le 2026-12-06 (passe 2).*

## Statut : ⏳ **CORRECTIONS DEMANDÉES**

## Verdict : ❌ NON CONFORME

**Les treize constats de la passe 1 sont traités, et dix le sont de façon méritée** — j'ai relancé `npm run db:reset` (il passe), rejoué chaque mesure, et cassé six lignes une par une : chacune fait rougir le test que le compte rendu annonce, **nommément**. Mais la correction du constat 4 a **cassé la page `/cards`** : sans `?scope=`, elle rend **500**, et c'est l'adresse que la page d'accueil met en lien — l'état est pire qu'avant la story, et le compte rendu ne l'a pas vu parce qu'il n'a pas rouvert la page après l'avoir corrigée.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2769 verts**, 86 fichiers, 0 rouge *(compté sur `assertionResults`)* | 2768 — **écart de 1** |
| `npm run coverage` | **100 %** — `4501/4501` · `3099/3099` · `820/820` · `3807/3807`, sortie 0 | identique ✅ |
| `npm run typecheck` | **0 erreur** | ✅ |
| `npm run typecheck:engine` | **0 erreur** | ✅ |
| `npm run lint` | **0 erreur** | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:reset` | ✅ **PASSE** — 4 migrations appliquées, `20261206120100_seed_data_cards.sql` comprise, sortie 0 | ✅ |
| `npm run db:test` | **120** tests pgTAP, **2 fichiers** (`card.test.sql` + `match.test.sql`), `Result: PASS` | ✅ |
| `npm run build` *(base joignable)* | **0** | ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **0**, et `/cards` est `ƒ (Dynamic)` — c'était 1 à la passe 1 | ✅ |
| `/cards` **sur un serveur** *(port 3017, arrêté depuis)* | ❌ **500** — voir constat 14 |
| fichiers mesurés par la couverture | **75** *(`coverage-summary.json`)* | le document en annonce 72, daté du 2026-12-03 |

### Les `db:reset` que j'ai lancés

**Un seul**, et il a réussi. Avant de le lancer : `match` portait 2 parties livrées et **0** partie à moi, `match_move` 0 ligne, `match_start` 4 débuts livrés et 0 à moi, `card` 38 + 38. Après : exactement la même chose. **Je n'ai effacé aucune partie de l'utilisateur.** J'ai créé une partie d'essai au terminal (`start-game-from checkmate-in-the-corner`, qui a bien rendu `snare v1, bolt v1` depuis la base) et je l'ai effacée : `select count(*) from match where scope='local' and not shipped` rend **0**.

## Chaque constat de la passe 1 : traité, ou pas

| # | Gravité d'origine | Traité ? | Ce que **j'ai** vérifié |
|---|---|---|---|
| **1** | 🔴 | ✅ **oui, et mérité** | `SEED_FILE` est fixe (`scripts/card-seed.ts:33`) ; il n'y a **qu'un** `_seed_data_cards.sql` dans `supabase/migrations/` ; `db:reset` passe. **Cassé exprès** : j'ai copié un second seed sous `20261206999999_seed_data_cards.sql` → **2 rouges nommément** — `the SQL the card seed holds › is the one file the repository ships, and matches it line for line` et `npm run write-card-seed › writes the seed, under the one name, without changing a byte of it`. Le fichier de trop a été supprimé |
| **2** | 🔴 | ⚠️ **le code et la prose, oui ; l'exemple du document, non** | `writeFileSync` sur un nom fixe réécrit bien en place, et la section « Quand écrire le seed des cartes » le dit avec sa raison. Mais le bloc d'exemple trois lignes plus haut imprime encore **l'ancien nom horodaté** — constat 15 |
| **3** | 🟠 | ✅ **oui, et mérité** | `export const dynamic = 'force-dynamic'` (`apps/web/app/cards/page.tsx:34`), `npm run build` rend **0** sans base joignable, `/cards` est `ƒ (Dynamic)` dans la sortie, et **rien d'autre n'est passé dynamique** : `/`, `/auth/*` et les images restent `○ (Static)`, et les trois autres `ƒ` l'étaient déjà (route d'API, route d'auth, page à `searchParams`) |
| **4** | 🟠 | ❌ **non — la correction a cassé la page** | `?scope=` est bien lu par le même `chosenIn`, remonté dans `apps/web/lib/simulation.ts:223`, qui est mesuré. Mais `storeChosen` **exige** le mot, donc `/cards` tout court ne répond plus. Constat 14 |
| **5** | 🟠 | ✅ **oui** | `STORY-4.4-…md:27` nomme les six — `contextOnDisk`, `replayingOnDisk`, `simulationNow`, `play`, `openedOr`, `simulationOpened` — et le critère de fin 1 retire *« aucun appelant n'a changé »*. Les six signatures portent bien le paramètre de plus, vérifié fichier par fichier ; `theCards()` n'existe plus hors tests |
| **6** | 🟠 | ✅ **oui, au fond, et mérité** | `versionOf()` est supprimée ; `everyVersionOnDisk()` (`packages/simulation/src/card-store.ts:186`) pose toutes les versions. **Cassé exprès** — je l'ai réduite à une version par carte (`seen.has(id)` au lieu de `seen.has(id/v)`) → **1 rouge nommément** : `the catalogue on the disk › gives every version of every card, where \`everything\` gives only the current one`. Le test porte **son témoin** (`everything()` n'en rend qu'une). ⚠️ Et le garde-fou `is the one file the repository ships` **reste aveugle à ce défaut-là** — les 38 cartes n'ont qu'une version, donc la mutation ne change pas le fichier commité ; c'est bien le test unitaire qui tient la règle, pas lui. Restauré, md5 identique |
| **7** | 🟠 | ✅ **oui** — avec une réserve neuve | Le chemin qui écrit est **joué pour de vrai** (`scripts/write-card-seed-command.test.ts:46`, `spawnSync` avec un `git` d'essai). Et `npm test` **ne salit rien** : j'ai comparé l'empreinte md5 des 43 fichiers modifiés **et** des 549 fichiers suivis avant et après — tous identiques, aucune migration de plus. Réserve : constat 16 |
| **8** | 🟠 | ✅ **oui, et mérité** | `card-store.ts:97` dit `no card is called ${id}`, sans dossier. **Cassé exprès** — j'ai remis `: look in packages/cards/` → **1 rouge nommément** : `the version of a card › refuses a card nobody wrote, without sending anyone to a folder`. Le test épingle les deux sens (`toThrow` et `not.toThrow(/cards\//)`). Restauré, md5 identique |
| **9** | 🟡 | ✅ **oui** | `grep "new Date"` sur `scripts/write-card-seed.ts` et `scripts/card-seed.ts` : **aucune**. L'en-tête ne porte plus de date |
| **10** | 🟡 | ✅ **oui, et mérité** | `card-seed.ts:56` trie `id` puis `v`. **Cassé exprès** — j'ai retiré `|| one.v - two.v` → **1 rouge nommément** : `the SQL the card seed holds › sorts the cards by their id and then by their version`. Restauré, md5 identique |
| **11** | 🟡 | ✅ **oui** | `cardsInSupabase` n'apparaît plus nulle part dans le code ; seule une **archive** le porte (`STORY-4.1.4`, story close) |
| **12** | 🟡 | ✅ **oui** | `openedOr` rend `{ opening, cards }` (`apps/web/lib/simulation.ts:150`), la page n'appelle plus `cardsOpened`, et deux tests le tiennent — dont un **par identité** : `expect(cards).toBe(CARDS)` (`apps/web/lib/__tests__/simulation.test.ts:1095`) |
| **13** | 🟡 | ⚠️ **à moitié** | Les **trois** portes sont cherchées, et ça marche : j'ai ajouté `export const probe = () => cardRoots()` à `apps/web/lib/cards.ts` → **1 rouge nommément**, `who still reads the cards from the disk › is those two commands, and nothing the game runs`. Restauré. Mais la seconde moitié de l'affirmation — *« il dit ce qu'il ne peut pas voir »* — **n'est pas dans le test** : `scripts/card-seed.test.ts` ne porte aucune phrase sur le `readFileSync` qui reconstruirait le chemin. Elle n'existe que dans le compte rendu. Constat 17 |

## Constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 14 | 🔴 bloquant | `apps/web/app/cards/page.tsx:40-41` · `apps/web/app/page.tsx:44` | **`/cards` rend 500 sans `?scope=`.** Mesuré sur un serveur de développement (port 3017, arrêté depuis) : `GET /cards` → **500**, `--scope local or prod is needed: it is never guessed` ; `GET /cards?scope=prod` → 200 ; `GET /cards?scope=nope` → 500. **La page d'accueil met en lien `/cards` tout court** (`<Link href="/cards">Voir les cartes</Link>`), la page ne porte **aucun sélecteur d'environnement**, et [`Docs/commandes/README.md` §« L'index des cartes — `/cards` »] ne parle d'aucun paramètre. Avant ce lot, `git show HEAD:apps/web/app/cards/page.tsx` ne prenait aucun argument et marchait. Rien ne pouvait l'attraper : une page `.tsx` n'est pas mesurée, et la recette à la main du compte rendu *(« `/cards` affiche 38 cartes · 6 classes »)* date d'**avant** la correction et n'a pas été refaite | la seule page de l'index des cartes est inaccessible par son adresse, et par le seul lien qui y mène. La correction du constat 4 a rendu l'état **pire** qu'avant la story |
| 15 | 🟡 mineur | `Docs/commandes/README.md`, §`npm run write-card-seed` | L'exemple imprime encore **l'ancien nom horodaté** : `# → wrote /…/supabase/migrations/20261206155922_seed_data_cards.sql`. C'est **le fichier même** dont l'existence était le bloquant 1, et le tableau trois lignes plus bas dit que le nom ne change jamais | un exemple qui contredit sa propre section, et qui montre la faute qu'on vient de réparer |
| 16 | 🟠 majeur | `scripts/write-card-seed-command.test.ts:40-59` | **`npm test` peut réécrire une migration commitée, en se faisant passer pour `main`.** Le test lance la vraie commande sur le **vrai** `supabase/migrations/` du dépôt, avec un `git` d'essai qui répond `main`. Mesuré : j'ai ajouté `packages/cards/archer/2.json`, lancé **ce seul fichier de test**, et `20261206120100_seed_data_cards.sql` a été **réécrit** (md5 `a6c53f…` au lieu de `5077c3…`) ; le test est ensuite devenu rouge. Donc sur une branche de travail, ajouter une carte puis lancer `npm test` écrit le seed — ce que l'utilisateur a explicitement interdit : *« uniquement à partir de la branche main »*. Tout est restauré, md5 identique | la porte de branche que l'utilisateur a demandée est contournée par un test, et un test écrit dans un dossier de migrations commité |
| 17 | 🟠 majeur | `.claude/rules/build-test-dev-commands.md` · `Docs/commandes/README.md`, §`npm run coverage` | **Les deux documents qui recopient la liste des exclusions de couverture n'ont pas été mis à jour.** `vitest.config.ts:71` en porte maintenant **cinq** ; la règle dit encore *« ils sont **quatre** »* et n'en nomme que quatre, et le document dit *« les **quatre** points d'entrée des commandes »* sans `scripts/write-card-seed.ts`. La règle elle-même écrit que ce document *« la recopie avec ses raisons »*. Le développeur a modifié **les deux fichiers** dans ce lot. *(Et le compte de fichiers mesurés qu'il annonce — 72 — en vaut 75 ; celui-là porte une date, donc je ne le compte pas comme une faute.)* | la liste qui fait foi et les deux qui la recopient disent trois choses différentes, et la règle promet le contraire |
| 18 | 🟡 mineur | `packages/simulation/src/card-store.ts:5` · `packages/simulation/src/home.ts:10-12` · `apps/web/next.config.ts:40` · `Docs/commandes/README.md:446` | **Quatre commentaires qui nomment un monde qui n'existe plus** : *« une table Supabase demain (story 5.1) »* — c'est aujourd'hui, et c'est la 4.4 ; `home.ts` prend pour exemple le message **supprimé** `no card is called X: look in packages/cards/` ; le `catch` de `next.config.ts` dit *« la page marche sur les fichiers, qui n'ont besoin de rien »* alors qu'aucune des deux pages ne lit plus de fichier ; et le document appelle `/simulation` et `/cards` *« un outil de développement sur les fichiers du disque »* | quatre endroits où un lecteur apprend le contraire de ce que le code fait |
| 19 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.4.md`, « Les mesures après correction » et constat 13 | Le compte rendu annonce **2768** tests ; j'en mesure **2769** (86 fichiers, `assertionResults`). Et il affirme que le garde-fou *« dit ce qu'il ne peut pas voir : un `readFileSync` qui reconstruirait le chemin à la main »* : cette phrase est dans le compte rendu, **pas** dans `scripts/card-seed.test.ts`, qui ne porte aucun commentaire de ce genre | une mesure fausse d'une unité, et une affirmation sur le code qui ne s'y trouve pas |

## Ce que j'ai cassé, et ce que ça a donné

| La ligne cassée | Rouges, **nommément** |
|---|---|
| un second `_seed_data_cards.sql` posé à côté | **2** — `is the one file the repository ships, and matches it line for line` · `writes the seed, under the one name, without changing a byte of it` |
| `everyVersionOnDisk()` ne garde qu'une version par carte | **1** — `gives every version of every card, where \`everything\` gives only the current one` |
| le refus remis à `no card is called X: look in packages/cards/` | **1** — `refuses a card nobody wrote, without sending anyone to a folder` |
| le tri du seed réduit à l'identifiant | **1** — `sorts the cards by their id and then by their version` |
| `cardRoots()` ajouté à `apps/web/lib/cards.ts` | **1** — `is those two commands, and nothing the game runs` |
| `packages/cards/archer/2.json` ajouté, un seul fichier de test lancé | **1** — `writes the seed, under the one name, without changing a byte of it`, **et la migration commitée réécrite au passage** (constat 16) |

**Tout a été restauré octet pour octet** : les empreintes md5 des **43** entrées de `git status` et des **549** fichiers suivis sont identiques à celles du départ, vérifiées par `md5sum -c`. `git status` rend les mêmes 43 lignes. **Je n'ai touché à rien du lot de la story 4.3.3.**

## Ce qui est bien fait

- **Les six mutations que j'ai posées font toutes rougir un test nommé**, et les deux tests les plus délicats portent leur **témoin** : `everything()` ne rend qu'une version face à `everyVersionOnDisk()`, et le refus est épinglé dans les deux sens (`toThrow` et `not.toThrow`).
- **Le bloquant 1 est devenu impossible par construction, pas réparé** : un nom fixe, plus un test qui refuse qu'il y en ait deux. J'ai posé le doublon moi-même et il est attrapé.
- **`npm test` laisse l'arbre octet pour octet identique** — vérifié sur l'ensemble des fichiers suivis, pas seulement sur les migrations.
- Le développeur a de nouveau nommé lui-même la faiblesse qui compte (`write-card-seed.ts` dans la liste des exclusions, et le garde-fou qui ne tient que la porte).

## Ce que je recommande

1. **Rendre `/cards` joignable sans paramètre** (constat 14) — un environnement par défaut sur cette page, ou un sélecteur, ou un refus qui s'affiche au lieu d'une 500. Et **rouvrir la page** après, sur un serveur, avant de l'écrire dans le compte rendu.
2. **Décider ce que le test de la commande écrit** (constat 16) : un dossier de destination passé en argument, ou une copie du dossier de migrations dans un dossier temporaire. Un test ne doit pas pouvoir réécrire une migration commitée, et surtout pas en se donnant la branche `main`.
3. **Mettre les deux listes d'exclusions à cinq** (constat 17), dans la règle et dans le document.
4. Les mineurs 15, 18 et 19 — l'exemple qui montre l'ancien nom horodaté d'abord, c'est celui qui trompe le plus.

**Les trois fichiers de la story restent 🔨 EN COURS.**

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 3**

*Relu le 2026-12-06 (passe 3).*

## Statut : ⏳ **CORRECTIONS DEMANDÉES**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Le bloquant 14 est réparé, et cette fois je l'ai mesuré moi-même sur un serveur** : les quatre adresses rendent **200**, `?scope=prod` interroge bien les lignes `prod` *(je l'ai lu dans le journal de la passerelle Supabase : `GET /rest/v1/card?select=*&scope=eq.prod`)*, un mot inconnu rend **une phrase** et non une 500. Le majeur 16 est réparé par construction et je l'ai éprouvé dans les deux sens. **Mais le majeur 17 n'est traité qu'à moitié** : la section du document qui explique les exclusions de couverture dit encore *« ces **quatre** fichiers »*, à quatre lignes d'un tableau qui dit cinq — or le compte rendu affirme *« le document de la couverture aussi »*.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2772 verts**, 86 fichiers, 0 rouge *(compté sur `assertionResults`)* | 2772 ✅ |
| `npm run coverage` | **100 %** — `4506/4506` · `3101/3101` · `821/821` · `3811/3811`, sortie 0 | identique ✅ |
| `npm run typecheck` | **0 erreur** | ✅ |
| `npm run typecheck:engine` | **0 erreur** | ✅ |
| `npm run lint` | **0 erreur** | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:reset` | ✅ **PASSE** — les 4 migrations appliquées, sortie 0 | ✅ |
| `npm run db:test` | **120** tests pgTAP, 2 fichiers, `Result: PASS` *(relancé après le reset)* | ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **0**, `/cards` et `/simulation` en `ƒ (Dynamic)` | ✅ |
| `GET /cards` *(serveur, port 3031, arrêté depuis)* | **200** · `?scope=local` **200** · `?scope=prod` **200** · `?scope=nope` **200** · `/simulation` **200** · `/` **200** | ✅ |
| cartes affichées | **38 identifiants distincts** dans la page `local` **et** dans la page `prod` | ✅ |
| fichiers mesurés | **75** | — |

### Le `db:reset` que j'ai lancé

**Un seul**, et il a réussi. Avant : `card` 38 `local` + 38 `prod`, `match` 1 + 1 *(les parties livrées)*, **0 partie non livrée**, `match_move` 0 ligne, `match_start` 2 + 2. Après : **exactement la même chose**. **Je n'ai créé ni effacé aucune partie**, et je n'ai lancé aucune commande en `--scope prod`.

### Le serveur que j'ai lancé

`npm run dev` sur le **port 3031**, arrêté avant de rendre la main *(`ss -ltnp` ne montre plus personne sur ce port)*. **Rien n'écoutait sur le port 3000** à aucun moment, et je n'y ai pas touché. Son journal ne porte **aucune** trace de `node:fs` ni de *« does not support external modules »* : le défaut que le développeur dit s'être infligé en réparant a bien disparu. Et `apps/web/lib/cards.ts` ne porte **qu'un import de type** de `@card/simulation` — `import type { CardStore }` —, donc rien du disque n'y entre à l'exécution.

## Chacun des six constats de la passe 2 : traité, ou pas

| # | Gravité d'origine | Traité ? | Ce que **j'ai** vérifié |
|---|---|---|---|
| **14** | 🔴 | ✅ **oui, et mérité** | Les quatre codes repris **sur un serveur** : 200 partout. `?scope=nope` rend `<p class="…text-destructive">nope is not scope: pick local or prod</p>` — la phrase du terminal, mot pour mot, **pas une 500 ni une erreur de Postgres**. Et `?scope=prod` lit bien **les lignes `prod`** : le journal de la passerelle montre deux requêtes différentes, `scope=eq.prod` *(11980 octets)* et, sans paramètre, `scope=eq.local` *(12018 octets)* — ce n'est donc pas la même lecture par hasard. `cardsScope()` est bien dans `apps/web/lib/simulation.ts:542`, **mesuré** *(`coverage-summary.json` : 62/62 lignes)*, avec trois tests qui épinglent des valeurs littérales. **Cassé deux fois** : défaut `LOCAL` → `prod` → **1 rouge nommément**, `is local when nothing is asked, because nobody types an address to look at an archer` ; la phrase du refus remplacée par `'oops'` → **1 rouge nommément**, `gives the sentence the command prints when the word means nothing`. Le `.tsx` ne garde qu'un `return` d'affichage |
| **15** | 🟡 | ✅ **oui** | `Docs/commandes/README.md:3009` imprime `20261206120100_seed_data_cards.sql`, le nom fixe. Plus aucun nom horodaté dans le document |
| **16** | 🟠 | ✅ **oui, et mérité** | La commande prend le dossier en argument *(`scripts/write-card-seed.ts:53`)* et le test lui donne un `mkdtempSync`. **Refait la manipulation de la passe 2** : `packages/cards/archer/2.json` posé → **2 rouges nommément**, `is the one file the repository ships, and matches it line for line` et `writes the seed, under the one name, and exactly what the repository ships` — **et le `md5sum` de `20261206120100_seed_data_cards.sql` est inchangé** (`5077c321…` avant et après), aucun fichier neuf sous `supabase/migrations/`. **Et l'argument est tenu par un test** : je l'ai supprimé (`const folder = join(…)`) → **1 rouge nommément**, le même, par `readdirSync(elsewhere)`. Enfin, `npm test` **complet** laisse les **559** fichiers de l'arbre octet pour octet identiques |
| **17** | 🟠 | ⚠️ **à moitié** | `vitest.config.ts` en porte **cinq** et `.claude/rules/build-test-dev-commands.md` dit **cinq**, nomme les cinq et nomme le test de chacun ✅. Mais `Docs/commandes/README.md:3427` dit encore *« Chacun de ces **quatre** fichiers »*, avec une parenthèse qui explique que le cinquième « en est sorti le soir » — à quatre lignes du tableau de la ligne 3406 qui dit **cinq** et les nomme. Constat 20 |
| **18** | 🟡 | ✅ **oui** | Les quatre sont repris, vérifiés un par un : `card-store.ts:4` dit *« une table Supabase depuis la story 4.4 »* ; `home.ts:12` dit que le refus *« n'envoie plus fouiller aucun dossier depuis la 4.4 »* ; `next.config.ts:30` dit *« facultatif AU BUILD, et seulement là »* et que **les deux pages ne répondent pas sans base** ; `Docs/commandes/README.md:446` dit *« elles lisent la base avec la clé de service »* |
| **19** | 🟡 | ✅ **oui** | Le compte rendu dit **2772** et j'en mesure **2772**. Et la phrase est bien **dans le fichier** : `scripts/card-seed.test.ts:117-120`, *« ce qu'il NE PEUT PAS voir […] un `readFileSync` qui reconstruirait le chemin à la main […] Il tient la porte, pas toutes les fenêtres »* |

## Le point laissé ouvert — bien écrit, et sans minimiser

`STORY-4.4-…md:111-123` porte une section à lui, *« L'environnement de la page des cartes »*, qui dit les cinq choses : pourquoi un défaut *(la page a rendu 500 sans lui, et la page d'accueil met `/cards` en lien tout court)*, pourquoi `local`, ce que `?scope=prod` donne, ce qu'un mot inconnu rend, et où ça vit. Et le ⏳ de la ligne 123 dit franchement le reste : *« le défaut `local` est invisible — la page ne dit pas sur quel environnement elle est, et on n'en change qu'en tapant une adresse. Deux liens en haut, `local` et `prod`, le régleraient ; c'est un changement d'écran que l'utilisateur n'a pas demandé, et la question lui est posée. »* **Ce n'est ni muet ni minimisé, et je ne compte pas l'absence des deux liens comme un défaut.**

## Constats de la passe 3

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 20 | 🟠 majeur | `Docs/commandes/README.md:3427` | **La moitié du constat 17 n'est pas faite, et le compte rendu la déclare faite.** Il écrit *« le document de la couverture aussi »* ; or la section « Pourquoi les points d'entrée des commandes sont exclus » dit toujours *« Chacun de ces **quatre** fichiers »*, et garde la parenthèse *« Ce compte a dit "cinq" une journée, le 2026-12-02 : un cinquième point d'entrée y est entré le matin et en est sorti le soir »* — qui est maintenant fausse, puisqu'un cinquième y est entré pour de bon. Le tableau de la ligne 3406, lui, dit **cinq** et les nomme : **le même document se contredit à quatre lignes d'écart** | la liste qui fait foi dit cinq, la règle dit cinq, et le document qui « la recopie avec ses raisons » dit les deux à la fois. C'est le constat 17, rouvert |
| 21 | 🟡 mineur | `apps/web/app/cards/page.tsx:42` | Le commentaire de la page dit *« Ce qui décide est dans `lib/cards.ts`, qui est mesuré »*. **C'est faux et c'est le contraire de la leçon du lot** : la page importe `cardsScope` depuis `@/lib/simulation`, et la documentation de cette fonction *(`apps/web/lib/simulation.ts:516-525`)* avertit en toutes lettres de **ne pas** la mettre dans `lib/cards.ts`, parce que le serveur de développement est tombé quand elle y était | un lecteur qui suit ce commentaire refait exactement la faute que le développeur raconte avoir faite |
| 22 | 🟡 mineur | `.claude/rules/language.md:360` | **Le glossaire nomme deux choses qui n'existent plus** : *« ce qu'elle écrit : `cardSeed(cards, at)` »* — la fonction prend **un** argument depuis la correction du mineur 9 *(`scripts/card-seed.ts:55`)* — et *« son nom : `seedFileNamed(at)` »*, **supprimée** à la passe 2, qu'aucun fichier `.ts` du dépôt ne porte plus. En face, les deux noms neufs n'y sont pas : `SEED_FILE` et `everyVersionOnDisk` | la règle demande qu'un terme neuf entre au glossaire dans le même commit ; ici le glossaire décrit l'état d'avant les corrections |
| 23 | 🟡 mineur | `Docs/commandes/README.md:448-470`, §« L'index des cartes — `/cards` » | **La section ne dit rien de `?scope=`** : ni que la page ouvre `local` quand on ne dit rien, ni que `?scope=prod` existe. C'est pourtant **le seul chemin** qui lise les 38 lignes `prod` que le seed pose — tout l'objet du constat 4 de la passe 1 —, et la page ne porte aucun lien vers lui *(question ouverte, non comptée)* | la seule façon de voir l'environnement `prod` n'est écrite nulle part où on la chercherait |

## Ce que j'ai cassé, et ce que ça a donné

| La ligne cassée | Rouges, **nommément** |
|---|---|
| `cardsScope` : défaut `LOCAL` → `'prod'` | **1** — `is local when nothing is asked, because nobody types an address to look at an archer` |
| `cardsScope` : la phrase du refus → `'oops'` | **1** — `gives the sentence the command prints when the word means nothing` |
| `packages/cards/archer/2.json` posé, les deux fichiers de test du seed lancés | **2** — `is the one file the repository ships, and matches it line for line` · `writes the seed, under the one name, and exactly what the repository ships`, **et la migration du dépôt inchangée** (`md5` identique) |
| `scripts/write-card-seed.ts` : l'argument de destination supprimé | **1** — `writes the seed, under the one name, and exactly what the repository ships` |

**Tout a été restauré octet pour octet.** Les empreintes `md5` des **559** fichiers *(les 549 suivis et les 10 nouveaux)* sont identiques à celles du départ, vérifiées par `diff` sur la liste entière, **après chaque mutation** ; `git status` rend les mêmes 45 lignes. **Je n'ai touché à rien du lot de la story 4.3.3** — les deux fichiers partagés, `apps/web/lib/simulation.ts` et `scripts/match.ts`, portent leur empreinte d'origine (`23f39b3b…` pour le premier).

## Ce que j'ai vérifié par ailleurs

- **Les quatre listes d'exemption de `scripts/documented-paths.test.ts` ne sont pas élargies** : le `git diff` du fichier ne porte **qu'une** ligne, un nombre — `226` → `236`. Aucune entrée ajoutée à aucune liste.
- **`vitest.config.ts` ne porte qu'une exclusion de plus**, `scripts/write-card-seed.ts`, avec sa raison en commentaire. Rien d'autre n'y a été glissé, et les seuils restent à 100 sur les quatre colonnes.
- **Les cinq fichiers mesurés du lot sont à 100 %** et bien dans la mesure : `apps/web/lib/simulation.ts` (62/62), `apps/web/lib/cards.ts` (35/35), `packages/simulation/src/card-store.ts` (58/58), `card-store-db.ts` (9/9), `store-open.ts` (17/17), `scripts/card-seed.ts` (10/10).
- **`npm run db:reset` met bien les 38 cartes dans les deux environnements** — compté dans la base après le reset : 38 `local`, 38 `prod`. Critère de fin n° 2 **tenu**.
- **Le seed se réécrit en place** : un seul `_seed_data_cards.sql` dans `supabase/migrations/`, nom fixe écrit en dur, horodaté **après** la migration de la table.

## Une observation hors de cette story — un test qui tremble

`apps/web/lib/__tests__/simulation.test.ts:236`, *« lists the newest match first, which is what the page opens »*, **échoue 4 fois sur 5 quand on lance ce fichier seul** et passe dans la suite entière. Cause : deux `uuid` de version 7 fabriqués **dans la même milliseconde**, dont l'ordre est alors décidé par les octets de hasard. Son voisin de la 4.3.3, *« lists the newest demonstration first too »*, tombe de la même façon.

**Ce n'est pas un défaut de la 4.4** : les deux tests sont **déjà commités** *(ils n'apparaissent pas dans le `git diff` du fichier)*, donc ils viennent d'une story antérieure. Je l'écris ici pour que la relecture de la 4.3.3 le sache, puisque le second test est à elle.

## Ce qui est bien fait

- **La réparation du bloquant 14 est mesurée là où le défaut vivait** — sur un serveur, les quatre adresses, et le journal de la passerelle qui prouve que `prod` lit `prod`. C'est la bonne forme de preuve, et c'est la troisième passe qui l'obtient.
- **Le majeur 16 est réparé par construction** : la commande ne sait plus où écrire sans qu'on le lui dise, et le test le lui dit ailleurs. Les deux sens sont éprouvés, et l'arbre entier reste intact après un `npm test` complet.
- **Les quatre mutations que j'ai posées font toutes rougir un test nommé**, et les deux tests de `cardsScope` portent des valeurs littérales — pas un aller-retour avec le code.
- Le développeur a déclaré lui-même **la faute qu'il s'est infligée en réparant** (`lib/cards.ts` lu par un composant client), et l'a écrite là où quelqu'un la relira.

## Ce que je recommande

1. **Finir le constat 17** : `Docs/commandes/README.md:3427` — *« ces **cinq** fichiers »*, et une parenthèse qui dit la vérité d'aujourd'hui (constat 20).
2. **Corriger le commentaire de `apps/web/app/cards/page.tsx:42`** : ce qui décide est dans `lib/simulation.ts`, et surtout **pas** dans `lib/cards.ts` (constat 21).
3. **Reprendre la ligne 360 du glossaire** : `cardSeed(cards)`, `SEED_FILE` à la place de `seedFileNamed(at)`, et `everyVersionOnDisk` (constat 22).
4. **Dire `?scope=` dans la section `/cards`** du document des commandes (constat 23).

**Les trois fichiers de la story restent 🔨 EN COURS** : les quatre points ci-dessus sont tous petits, mais l'un d'eux est une correction **déclarée faite et qui ne l'est pas**, et c'est la seule chose qu'une relecture ne peut pas laisser passer.

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 4**

*Relu le 2026-12-06 (passe 4).*

## Statut : ⏳ **CORRECTIONS DEMANDÉES**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les quatre constats de la passe 3 sont tous traités, et cette fois le majeur 20 l'est pour de bon** : j'ai compté moi-même, sans me fier à un seul motif, et les cinq noms de la règle sont bien les cinq fichiers de `vitest.config.ts`. **Mais le même défaut a laissé deux autres traces** : la section du document qui compte les fichiers mesurés dit toujours *« 1 dans `scripts/` — `card-report.ts`, le seul fichier de ce dossier qui ne soit pas un point d'entrée »*, ce que ce lot rend faux, et la carte du dépôt de `.claude/rules/project-structure-module-organization.md` ne nomme ni la commande neuve ni le fichier qui calcule son SQL.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2772 verts**, 86 fichiers, 0 rouge, 0 passé *(compté sur `assertionResults`, pas par `grep`)* | 2772 ✅ |
| `npm run coverage` | **100 %**, sortie 0 — `4506/4506` instructions · `3101/3101` branches · `821/821` fonctions · `3811/3811` lignes | identique ✅ |
| `npm run typecheck` | **0 erreur** | ✅ |
| `npm run typecheck:engine` | **0 erreur** | ✅ |
| `npm run lint` | **0 erreur** | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:reset` | ✅ **PASSE**, sortie 0 — les **quatre** migrations appliquées dans l'ordre | ✅ |
| `npm run db:test` | **120** tests pgTAP, 2 fichiers, `Result: PASS` *(relancé après le reset)* | 120 ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **0** — `/cards` et `/simulation` en `ƒ (Dynamic)`, aucun prérendu | ✅ |
| `GET /cards` *(serveur, port 3041, arrêté depuis)* | **200** · `?scope=local` **200** · `?scope=prod` **200** · `?scope=nope` **200** · `/simulation` **200** · `/` **200** | ✅ |
| cartes affichées | **38 identifiants distincts** sur la page par défaut **et** sur `?scope=prod`, même ensemble | ✅ |
| fichiers mesurés | **75** — 37 `engine`, 17 `simulation`, 8 `card-text`, 3 `match-log`, 8 application, **2 `scripts/`** | — |

### Le `db:reset` que j'ai lancé

**Un seul**, et il a réussi. Avant : `card` 38 `local` + 38 `prod` *(38 identifiants distincts de chaque côté)*, `match` 1 + 1 **tous deux livrés**, `match_move` 0 ligne, `match_start` 2 + 2. Après : **exactement la même chose**. **Je n'ai créé ni effacé aucune partie**, aucune commande en `--scope prod`, et aucune écriture directe dans la base.

### Le serveur que j'ai lancé

`next dev` sur le **port 3041**, arrêté avant de rendre la main — `ss -ltnp` ne montre plus rien ni sur 3041 **ni sur 3000**, où je n'ai jamais rien lancé.

**Et `?scope=prod` lit bien les lignes `prod`.** Je ne l'ai pas déduit de la page, je l'ai lu dans le journal de la passerelle : sur mes six appels, `docker logs supabase_kong_card-game` compte **exactement une** requête `GET /rest/v1/card?select=*&scope=eq.prod` — la mienne — et toutes les autres en `scope=eq.local`. Le filtre part donc bien de l'adresse, et les deux pages ne montrent la même chose que parce que le seed pose les mêmes 38 cartes des deux côtés.

## Chacun des quatre constats de la passe 3 : traité, ou pas

| # | Gravité d'origine | Traité ? | Ce que **j'ai** vérifié, en comptant |
|---|---|---|---|
| **20** | 🟠 | ✅ **oui, et mérité** | `vitest.config.ts` porte **cinq** lignes `scripts/*.ts` exclues — `show-board.ts`, `check-cards.ts`, `match.ts`, `replay.ts`, `write-card-seed.ts` —, et **les cinq noms de la règle sont ces cinq-là**, au caractère près. `.claude/rules/build-test-dev-commands.md:41` dit **cinq**, date l'entrée du cinquième *(« ajouté le 2026-12-06, story 4.4 »)* et nomme **cinq** tests. `Docs/commandes/README.md:3416` dit cinq et les nomme ; `:3437` dit cinq. **Compté sur tout le document, pas sur un motif** : `grep -n quatre` rend 21 lignes, et **aucune** ne parle des points d'entrée — la seule qui les mentionne est la parenthèse de `:3437`, qui raconte *« le compte est passé de quatre à cinq »*, ce qui est vrai. La parenthèse fausse de la passe 3 a disparu, remplacée par une qui dit la vérité d'aujourd'hui **et** la leçon |
| **21** | 🟡 | ✅ **oui** | `apps/web/app/cards/page.tsx:43-46` dit *« Ce qui décide est dans `lib/simulation.ts`, pas dans `lib/cards.ts` »*, **et pourquoi** : *« `lib/cards.ts` est lu par un composant client, et y importer `@card/simulation` a fait tomber le serveur au premier affichage »*. Vérifié de l'autre côté : `apps/web/lib/cards.ts:36` ne porte qu'un `import type { CardStore }`, donc rien du disque n'y entre à l'exécution |
| **22** | 🟡 | ✅ **oui** | Les trois mots existent, au caractère près et avec la signature que le glossaire leur donne : `SEED_FILE` *(`scripts/card-seed.ts:33`, une constante)*, `cardSeed(cards)` *(`:55`, **un** argument)*, `everyVersionOnDisk()` *(`packages/simulation/src/card-store.ts:186`, **sans** argument)*. `seedFileNamed` n'est plus nulle part — ni dans le glossaire, ni dans un `.ts`, ni dans un `.md`. Et les deux autres noms de la même ligne tiennent aussi : `MAIN` *(`:12`)* et `SCOPES_SEEDED` *(`:15`)* |
| **23** | 🟡 | ✅ **oui** | `Docs/commandes/README.md:452-456` porte le tableau des trois cas : `/cards` → les cartes de **`local`**, avec la raison *(« la page d'accueil met `/cards` en lien tout court »)* ; `?scope=prod` → les lignes `prod`, nommé *« **C'est le seul chemin qui les lit** : sans lui, les 38 lignes que le seed y pose ne seraient regardées par personne »* ; un mot inconnu → la phrase du terminal, citée. Et la ligne du dessous renvoie la question des deux liens à la story |

## Le § ⏳ des deux liens — intact, et toujours franc

`STORY-4.4-…md:123` est **inchangé** et dit les mêmes cinq choses qu'à la passe 3 : *« le défaut `local` est **invisible** — la page ne dit pas sur quel environnement elle est, et on n'en change qu'en tapant une adresse. Deux liens en haut, `local` et `prod`, le régleraient ; c'est **un changement d'écran que l'utilisateur n'a pas demandé**, et la question lui est posée. »* **Ni muet, ni minimisé** — et `Docs/commandes/README.md:458` le redit au lecteur du document. Je ne compte pas l'absence des deux liens comme un défaut.

## Constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 24 | 🟡 mineur | `Docs/commandes/README.md:3404` | **Le même défaut que le 20, quatre lignes plus haut dans le même document.** La section « Combien de fichiers sont mesurés » dit *« il en sort **72** : 37 dans `packages/engine`, **16** dans `packages/simulation`, … et **1** dans `scripts/` — `card-report.ts`, **le seul fichier de ce dossier qui ne soit pas un point d'entrée** »*. **J'en mesure 75**, dont **17** dans `packages/simulation` *(`card-store-db.ts`, de cette story)* et **2** dans `scripts/` *(`card-report.ts` **et `card-seed.ts`**, de cette story)*. La dernière clause n'est donc plus une mesure périmée : c'est une **phrase fausse**, et ce lot l'a rendue fausse. Le chiffre est daté, mais la clause ne l'est pas — et la parenthèse juste en dessous raconte que ce même chiffre laissé en arrière a déjà été un constat de relecture à la story 4.3 | le seul garde-fou contre un fichier qui sort de la mesure est ce compte ; il désigne aujourd'hui un fichier de moins qu'il n'y en a dans `scripts/` |
| 25 | 🟡 mineur | `.claude/rules/project-structure-module-organization.md:50-51` | **La carte du dépôt ne connaît pas la commande neuve.** Le bloc `scripts/` — *« les ENTRÉES en ligne de commande »* — nomme `show-board.ts · match.ts · replay.ts · check-cards.ts`, puis `card-report.ts` *« ce que `check-cards` imprime »*. **Ni `write-card-seed.ts`, ni `card-seed.ts`** n'y sont, alors que la story ajoute exactement cette paire — un point d'entrée et le fichier mesuré qui calcule à côté, la forme même que ce paragraphe illustre. **Et ce lot édite ce fichier** *(la ligne 109, sur `packages/cards/`)*, donc l'omission n'est pas celle d'un fichier qu'on n'a pas ouvert | l'agent suivant qui lit la règle pour savoir ce qu'est un point d'entrée en comptera quatre, pendant que `vitest.config.ts` et deux autres documents en disent cinq |

## Ce que j'ai cassé, et ce que ça a donné

| La ligne cassée | Rouges, **nommément** |
|---|---|
| `apps/web/lib/simulation.ts` : `cardsScope`, défaut `LOCAL` → `'prod'` | **1 sur 70** — `is local when nothing is asked, because nobody types an address to look at an archer` |
| `scripts/card-seed.ts` : la valeur de `SEED_FILE` | **3 sur 11** — `never changes, so the migration is rewritten and never piled up` · `is the one file the repository ships, and matches it line for line` · `writes the seed, under the one name, and exactly what the repository ships` |

**Tout a été restauré octet pour octet**, vérifié par `md5sum` **fichier par fichier sur l'arbre entier** après chaque mutation : les 14 136 fichiers portent leur empreinte de départ, à la seule exception de `apps/web/next-env.d.ts`, que `npm run build` réécrit et que `apps/web/.gitignore:42` ignore. `git status` rend les mêmes **45** lignes qu'au départ, et `supabase/migrations/` porte toujours **quatre** fichiers — aucune migration n'a été écrite par mes essais.

⚠️ **Les deux fichiers partagés avec la story 4.3.3 sont intacts** : `apps/web/lib/simulation.ts` porte `23f39b3b2401817b8a5fdf223296c307` et `scripts/match.ts` `f741d186292e9d45a6f9315ba5d32a4a`, les empreintes relevées **avant** que je touche à quoi que ce soit, et les mêmes qu'à la passe 3.

## Ce que j'ai vérifié par ailleurs

- **Aucune liste d'exemption n'est élargie.** Le `git diff` de `scripts/documented-paths.test.ts` ne porte **qu'une** ligne — un nombre, `226` → `236`. `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS` et `DECLARES_WORDS` n'ont **aucune entrée de plus**. Un nombre qui monte n'est pas un élargissement.
- **`vitest.config.ts` ne porte qu'une exclusion de plus**, `scripts/write-card-seed.ts`, avec sa raison en commentaire et le nom du test qui le lance pour de vrai. Les quatre seuils restent à 100.
- **La commande neuve est documentée comme la règle l'exige** : sa section (`Docs/commandes/README.md:3012`) **et** sa ligne dans la table des matières (`:154`), plus sa ligne dans le tableau de résumé de `.claude/rules/build-test-dev-commands.md`.
- **Les fichiers mesurés du lot sont tous à 100 %** et bien dans la mesure : `apps/web/lib/simulation.ts`, `apps/web/lib/cards.ts`, `packages/simulation/src/card-store.ts`, `card-store-db.ts`, `store-open.ts`, `scripts/card-seed.ts`.
- **Le critère de fin n° 2 est tenu, remesuré** : après mon `db:reset`, 38 cartes `local` et 38 `prod`, et un seul `_seed_data_cards.sql` dans `supabase/migrations/`, horodaté après la migration de la table.
- **Le compte rendu ne dit rien de faux.** Ses quatre lignes de la passe 3 et ses cinq mesures sont toutes reproduites. Et il déclare lui-même, sous son propre titre, que le constat 20 est la deuxième fois qu'il annonçait traité ce qui ne l'était pas — c'est la bonne façon de rendre compte.

## Ce qui est bien fait

- **Les quatre réparations sont des réparations, pas des reformulations.** Les trois noms du glossaire existent dans le code avec la signature annoncée, le commentaire de la page dit l'inverse de ce qu'il disait, et le tableau du § `/cards` nomme le seul chemin qui lit `prod`.
- **Le compte des points d'entrée se lit maintenant sur trois documents qui disent la même chose**, et les cinq noms sont les cinq vrais fichiers.
- **Les deux mutations que j'ai posées font rougir un test nommé**, et les tests de `cardsScope` tiennent à des valeurs littérales.
- Le développeur a écrit **la leçon** et pas seulement la correction : *« après avoir changé une ligne, compter ce qui reste au lieu de conclure »*. Les deux constats ci-dessous sont précisément ce que cette phrase attrape — une ligne de plus à compter, dans le même document et dans une règle du dépôt.

## Ce que je recommande

1. **`Docs/commandes/README.md:3404`** : remesurer le compte avec la commande que le document donne lui-même — **75**, dont 17 dans `packages/simulation` et **2** dans `scripts/` —, et retirer la clause *« le seul fichier de ce dossier qui ne soit pas un point d'entrée »*, qui ne l'est plus (constat 24).
2. **`.claude/rules/project-structure-module-organization.md:50-51`** : ajouter `write-card-seed.ts` à la ligne des entrées et `card-seed.ts` à côté de `card-report.ts` (constat 25).

**Les trois fichiers de la story restent 🔨 EN COURS.** Il n'y a **aucun bloquant et aucun majeur** : les quatre constats de la passe 3 sont traités et mérités, les neuf mesures tombent au chiffre annoncé, et les quatre adresses répondent 200 sur un vrai serveur. Mais les deux lignes ci-dessus sont **le même défaut que le majeur 20**, trouvé dans le même document et dans une règle que ce lot édite, et ce document raconte lui-même ce que coûte un compte laissé en arrière : il est resté faux cinq semaines, jusqu'à ce qu'une relecture le voie. Deux lignes à écrire, et la story est due.

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 5**

*Relu le 2026-12-07 (passe 5). Une passe 5 lancée la veille n'a rien écrit — sa session s'est fermée avant de rendre ; tout a été refait ici.*

## Statut : ⏳ **CORRECTIONS DEMANDÉES**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les deux constats de la passe 4 sont traités et mérités, et les quatre affirmations neuves que la session de code avance d'elle-même tiennent toutes les quatre — j'ai remesuré les 38 tests rouges moi-même, en retirant `.env.local`.** Mais le motif de cette story a laissé **cinq traces de plus**, toutes dans les **deux documents de la story elle-même** : le compte rendu nomme un fichier de migration qui n'existe pas, une fonction supprimée à la passe 2 et un compte de tests périmé ; la story promet quatre colonnes que la table ne porte pas et décrit encore le nom horodaté qui avait cassé `db:reset`.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2772 verts**, 86 fichiers, 0 rouge, 0 passé *(compté sur `assertionResults`, pas par `grep`)* | 2772 ✅ |
| `npm test` **sans `.env.local`** | **38 rouges** sur 2767, et le message nomme les deux variables : `the database needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY: set them and try again`. `.env.local` **remis**, même empreinte `303ad82b…` | 38 ✅ |
| `npm run coverage` | **100 %**, sortie 0 — `4506/4506` · `3101/3101` · `821/821` · `3811/3811` | identique ✅ |
| fichiers mesurés | **75** — 37 `engine`, 17 `simulation`, 8 `card-text`, 3 `match-log`, **8** application, **2** `scripts/` | identique ✅ |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0 erreur** les trois | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:reset` | ✅ **PASSE**, sortie 0, **zéro** ligne d'erreur — les **quatre** migrations dans l'ordre | ✅ |
| `npm run db:test` | **120** tests pgTAP, 2 fichiers, `Result: PASS` *(relancé après le reset ; `plan(98)` + `plan(22)` lus dans les deux fichiers)* | 120 ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **0** — `/cards`, `/simulation` et `/api/simulation` en `ƒ (Dynamic)`, aucun prérendu | ✅ |
| `GET` sur un serveur *(port 3051, arrêté depuis)* | `/cards` **200** · `?scope=local` **200** · `?scope=prod` **200** · `?scope=nope` **200** · `/simulation` **200** · `/` **200** | ✅ |
| contenu des pages | `/cards` et `?scope=prod` : **38 cartes** chacune · `?scope=nope` : **14 946 octets** au lieu de 94 901, et le seul texte est `nope is not scope: pick local or prod` — la phrase du terminal, mot pour mot *(`store-chosen.test.ts:33`)* | ✅ |
| `npx tsx scripts/write-card-seed.ts <dossier temporaire>` | sortie 0, `wrote …/20261206120100_seed_data_cards.sql`, **md5 identique** au fichier commité : `5077c321093e65c30c87d79ed6d17bb8`. Le seed est donc bien ce que `packages/cards/` dit, aujourd'hui | — |

### Le `db:reset` que j'ai lancé

**Un seul**, et il a réussi. Avant : `card` 38 `local` + 38 `prod` *(38 identifiants distincts chacun)*, `match` 1 + 1 **tous deux livrés**, `match_move` **0**, `match_start` 2 + 2. Après : **exactement la même chose**. **Je n'ai créé ni effacé aucune partie**, aucune commande en `--scope prod`, aucune écriture directe dans la base.

### Le serveur que j'ai lancé

`next dev` sur le **port 3051**, arrêté avant de rendre la main — `ss -ltnp` ne montre plus rien ni sur 3051 **ni sur 3000**, où je n'ai jamais rien lancé. Et `?scope=prod` lit bien les lignes `prod` : `docker logs supabase_kong_card-game` compte **10** requêtes `scope=eq.prod` *(les miennes)* contre 133 782 en `scope=eq.local`.

## Les deux constats de la passe 4 : traités, ou pas

| # | Traité ? | Ce que **j'ai** vérifié, en comptant |
|---|---|---|
| **24** | ✅ **oui, et mérité** | `Docs/commandes/README.md:3404` dit **75**, et les six chiffres sont **ceux que j'ai mesurés moi-même** sur `coverage/coverage-summary.json`, un par un : 37 · 17 · 8 · 3 · **8** · **2**. La clause fausse est devenue vraie — *« `card-report.ts` et `card-seed.ts`, **les deux fichiers de ce dossier qui ne sont pas des points d'entrée** »* —, et ce sont bien les deux seuls fichiers de `scripts/` que la mesure voit. **J'ai relu la section entière** *(`:3390-3450`)* et compté ce qui restait : le **72** n'apparaît plus qu'une fois, dans la parenthèse d'historique du dessous, datée, et **sa raison est juste** — elle nomme les trois unités et les trois stories, `card-store-db.ts`, `card-seed.ts` et `apps/web/lib/matches.ts`. Aucune autre occurrence de 72 ni de 7 dans le document |
| **25** | ✅ **oui** | `.claude/rules/project-structure-module-organization.md:50-52` : la ligne des entrées porte `· write-card-seed.ts (4.4)` et une ligne neuve porte `card-seed.ts  le SQL que write-card-seed écrit — MESURÉ, lui`, juste sous `card-report.ts`. Le `git diff` ne porte que ces deux lignes-là dans ce bloc. Et les **cinq** noms concordent au caractère près sur **trois** documents et `vitest.config.ts` ; les **cinq** tests qu'ils nomment existent et lancent bien chacun son entrée *(`replay.test.ts` par `spawnSync('npx', ['tsx', …/scripts/${which}.ts])`)* |

## Les quatre affirmations neuves : éprouvées une par une

| | L'affirmation | Tenue ? | Ce que **j'ai** mesuré |
|---|---|---|---|
| **1** | `apps/web/lib/matches.ts` est le huitième fichier mesuré de l'application, **dette de la 4.3.4**, déclarée avec sa raison | ✅ **oui** | Les 8 fichiers que la mesure voit sous `apps/` sont `app/api/simulation/route.ts`, `lib/cards.ts`, `lib/game.ts`, `lib/language.ts`, **`lib/matches.ts`**, `lib/no-account.ts`, `lib/simulation-line.ts`, `lib/simulation.ts`. La parenthèse de `:3406` le nomme, le rattache à la 4.3.4 et dit *« sans que personne remesure »* — c'est bien une dette déclarée, pas un chiffre absorbé en silence. `MatchRow` est au glossaire sous la 4.3.4 |
| **2** | *« sans la base, 13 tests rouges »* vaut **38**, aux deux endroits | ✅ **oui, et je l'ai mesuré moi-même** | `.env.local` déplacé, `npm test` relancé : **38 rouges** sur 2767, exactement. Les deux documents disent 38 — `.claude/rules/build-test-dev-commands.md:35` et `Docs/commandes/README.md:3299` —, les deux datent la mesure et les deux disent d'où venait le 13. Le `grep` sur `.claude/` et `Docs/` ne rend **plus aucune** occurrence de « 13 tests rouges ». Et la clause *« le message dit laquelle des deux variables manque »* est vraie : `connection.ts:46-50` ne nomme que celles qui manquent, et dit `it` au singulier quand il n'y en a qu'une. **`.env.local` est remis**, empreinte inchangée |
| **3** | tous les autres nombres de ces deux documents ont été vérifiés | ✅ **oui — j'en ai repris cinq sur six** | **17 listes · 181 mots** : mesurés en exécutant `ENGINE_WORDS` *(17 et 181, pas comptés à la main)*. **38 cartes** : 38 dossiers dans `packages/cards/`, 38 `*.json`, et le seed porte **76** lignes = 38 × 2. **17 cartes communes** : 17 cartes sans `heroClass`, lues une par une sur les fichiers. **Seize affichages de `show-board`** : 16 clés dans `VIEWS` *(`board-views.ts:107`)*, et les 16 mots du document sont ces 16-là. **Le 42** : dans la parenthèse d'historique de `:3406`, daté du 2026-10-25, et présenté comme périmé — juste. Je n'ai pas repris le seul **72**, déjà traité au constat 24 ci-dessus |
| **4** | aucune ligne de statut touchée | ✅ **oui** | Les quatre `## Statut` de `REVIEW-STORY-4.4.md` sont **tous** encore ⏳ **CORRECTIONS DEMANDÉES** ; le compte rendu est 🔨 **À RELIRE** ; la story est 🔨 **EN COURS** — et son seul changement contre `HEAD` est ⏳ À VALIDER → 🔨 EN COURS, légitime puisqu'elle a été codée. Les lignes de la 4.3.3 qui ont bougé sont celles que la **relecture de la 4.3.3** écrit elle-même, passes 5 à 8 ; la session de code de la 4.4 n'en a touché aucune |

## Le § ⏳ des deux liens — intact, ni muet ni minimisé

`STORY-4.4-…md:123` est **inchangé** et dit toujours les cinq mêmes choses : *« le défaut `local` est **invisible** — la page ne dit pas sur quel environnement elle est, et on n'en change qu'en tapant une adresse. Deux liens en haut, `local` et `prod`, le régleraient ; c'est **un changement d'écran que l'utilisateur n'a pas demandé**, et la question lui est posée. »* `Docs/commandes/README.md:461` le redit au lecteur du document. **Je ne compte pas l'absence des deux liens comme un défaut.**

## Constats de la passe 5

> **Les cinq sont dans les deux documents de la story, aucun dans le code.** Et deux d'entre eux nomment des choses que **les corrections de cette story ont elles-mêmes supprimées**.

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 26 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.4.md:24` | **Le tableau « Les fichiers livrés » nomme une migration qui n'existe pas** : `supabase/migrations/20261206155922_seed_data_cards.sql`. Le fichier livré est `20261206120100_seed_data_cards.sql` — `ls` n'en trouve qu'un. **Et ce nom horodaté est exactement le bloquant 1 de la passe 1** : deux seeds identiques dans l'arbre, `db:reset` qui cassait sur `duplicate key … card_pkey`. Le compte rendu écrit la correction **75 lignes plus bas** *(`:99`, « le nom est **fixe** — `SEED_FILE = '20261206120100_seed_data_cards.sql'` »)* et laisse la section d'origine nommer l'autre | la règle du dépôt demande de **relire ses sections d'origine** en clôturant une review, *« noms de fichiers renommés »* nommément. Le lecteur suivant du tableau des fichiers livrés cherchera un fichier absent, et le nom qu'il lira est celui du défaut |
| 27 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.4.md:29` | **Le même tableau nomme `seedFileNamed` parmi le contenu de `scripts/card-seed.ts`.** Cette fonction a été **supprimée à la passe 2**, et le compte rendu le dit lui-même **164 lignes plus bas** *(`:193`, « elle n'existe plus, `grep` dans `scripts/` et `packages/` rend 0 »)*. ⚠️ **Et la passe 4 de ce rapport l'a affirmé à tort** *(`:332`)* : *« `seedFileNamed` n'est plus nulle part — ni dans le glossaire, ni dans un `.ts`, ni dans un `.md` »*. `grep -rn seedFileNamed --include=*.md` rend **deux** lignes : ce compte rendu, et ce rapport | le seul document qui liste ce que la story livre décrit une fonction qui n'est pas livrée ; et une vérification de relecture annoncée en bloc s'est révélée fausse sur le `.md` qu'elle nommait |
| 28 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.4.md:31` | **Compte de tests périmé, et non daté** : *« `scripts/card-seed.test.ts` · `write-card-seed-command.test.ts` — **8 + 1** tests »*. Mesuré sur `assertionResults` : **9 et 2**. Les quatre passes de corrections en ont ajouté trois, et la ligne d'origine n'a pas été reprise | *« une mesure faite une fois n'est pas un test »* — un compte rendu qui porte un chiffre faux sur un fichier de ce lot est précisément ce que le relecteur confronte au code |
| 29 | 🟡 mineur | `artifacts/stories/STORY-4.4-les-cartes-en-base.md:54` | **Le §1 « Ce qu'on construit » promet quatre colonnes que la table ne porte pas** : *« et les colonnes d'une table synchronisée (`id` uuid, `created_at`, `updated_at`, `deleted`, `deleted_at`) »*. `\d public.card` en rend **cinq, et cinq seulement** : `scope`, `id`, `v`, `body`, `created_at`. L'écart est déclaré — dans le compte rendu sous son propre titre, et dans dix lignes d'en-tête de la migration — mais **pas dans la story**, et l'en-tête de la migration renvoie à *« l'écart déclaré au §5 de la story »*, où il n'est **pas** question de colonnes : le §5 ne parle que du navigateur | la règle de clôture demande de **corriger la story quand elle affirme plus que la réalité** ; ici le document qui dit ce qu'on construit décrit une autre table que celle qui est en base, et le renvoi de la migration pointe sur une section muette |
| 30 | 🟡 mineur | `artifacts/stories/STORY-4.4-les-cartes-en-base.md:81` | **La story décrit encore le nom horodaté** : *« **où** : `supabase/migrations/<horodatage>_seed_data_cards.sql` »*. Le nom est **fixe** depuis la passe 1 — `SEED_FILE`, une constante, et la commande **réécrit** ce fichier au lieu d'en empiler un —, ce qui était la correction des bloquants 1 et 2 et ce que la règle du dépôt exige *(« on réécrit les migrations en place tant qu'on n'est pas en prod »)*. Ni `SEED_FILE`, ni « nom fixe », ni « réécrit » n'apparaissent une seule fois dans la story | c'est le plan de la story qui a produit le bloquant 1 ; laissé tel quel, il le reproduira la prochaine fois qu'on écrira un seed en le lisant |

## Ce que j'ai cassé, et ce que ça a donné

| La ligne cassée | Rouges, **nommément** |
|---|---|
| `packages/simulation/src/card-store.ts:201` : le tri de `everyVersionOnDisk`, `id` puis `v` → `v` puis `id` | **1 sur 2772** — `the catalogue on the disk gives every version of every card, where 'everything' gives only the current one` |
| `packages/simulation/src/card-store-db.ts:43` : `rows.select(CARD_TABLE, { scope })` → `rows.select(CARD_TABLE, {})` | **2** — `asks the card table for this environment, and only this one` · `shows nothing of another environment` |

**Tout a été restauré octet pour octet.** `md5sum` de l'**arbre entier** avant et après — 15 357 fichiers — ne diffère **que** sous `coverage/` et `apps/web/.next/`, les deux ignorés par git : hors ces deux dossiers, le `diff` des empreintes est **vide**. `git status` rend les mêmes **45** lignes qu'au départ et `supabase/migrations/` porte toujours **quatre** fichiers.

⚠️ **Les deux fichiers partagés avec la story 4.3.3 sont intacts** : `apps/web/lib/simulation.ts` porte `23f39b3b2401817b8a5fdf223296c307` et `scripts/match.ts` `f741d186292e9d45a6f9315ba5d32a4a` — les mêmes empreintes qu'à la passe 4, relevées avant et après mes essais.

## Ce que j'ai vérifié par ailleurs

- **Aucune liste d'exemption n'est élargie.** Le `git diff` de `scripts/documented-paths.test.ts` ne porte **qu'une** ligne — `226` → `236` —, et `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` n'ont **aucune entrée de plus**. `vitest.config.ts` ne porte qu'une exclusion de plus, `scripts/write-card-seed.ts`, avec sa raison et le nom du test qui le lance ; les quatre seuils restent à 100.
- **Le seed est bien ce que le dépôt dit aujourd'hui**, et pas une copie figée : relancé dans un dossier temporaire, il rend un fichier dont le `md5` est celui du fichier commité. La commande **écrit ailleurs quand on le lui demande**, donc un test ne peut plus réécrire une migration commitée *(majeur 16)*.
- **Les droits de la table sont ceux que l'ADR-20 annonce** : `enable` **et** `force row level security`, `revoke all … from anon, authenticated`, un seul `grant select … to authenticated`, une seule politique `FOR SELECT`. Aucun droit d'écriture pour personne.
- **Les cinq contraintes existent en base** : `card_pkey (scope, id, v)`, `card_body_carries_its_id`, `card_body_is_object`, `card_id_not_empty`, `card_v_is_positive`.
- **La commande neuve est documentée comme la règle l'exige** : sa section *(`:3012`)*, sa sous-section *(`:3032`)* **et** ses deux lignes dans la table des matières *(`:154-155`)*, plus sa ligne dans le tableau de résumé de la règle. Les deux ancres de la table des matières tombent sur des titres qui existent.
- **Le critère de fin n° 2 est remesuré** : après mon `db:reset`, 38 cartes `local` et 38 `prod`, un seul `_seed_data_cards.sql`, horodaté après la migration de la table.
- **Les mesures que le compte rendu annonce pour la passe 4 sont toutes reproduites**, les neuf, au chiffre près.

## Ce qui est bien fait

- **Les deux réparations signalées sont des mesures, pas des reformulations.** Les six chiffres de `:3404` sont exactement ceux que j'obtiens, et la clause qui était fausse dit maintenant la vérité du dossier.
- **La session de code a trouvé seule le compte le plus utile de la série** : le 13 → 38. Personne ne le signalait, il traînait depuis la story 4.3, il portait sur le **comportement** du dépôt et non sur de la prose — et il est juste, je l'ai remesuré.
- **Les trois nombres que j'ai repris au hasard dans sa liste « vérifiés et justes » le sont tous**, et deux d'entre eux ont été **mesurés** en exécutant le code, pas relus.
- Le code, la base et les neuf mesures tiennent depuis trois passes sans bouger d'une unité.

## Ce que je recommande

1. **`HANDOVER-STORY-4.4.md:24`** : écrire `20261206120100_seed_data_cards.sql`, le fichier qui existe (constat 26).
2. **`HANDOVER-STORY-4.4.md:29`** : retirer `seedFileNamed`, et mettre `SEED_FILE` à la place (constat 27).
3. **`HANDOVER-STORY-4.4.md:31`** : **9 + 2** tests, mesurés (constat 28).
4. **`STORY-4.4-…md:54`** : dire que la table ne porte **pas** `id` uuid, `updated_at`, `deleted` ni `deleted_at`, et pourquoi — puis corriger le renvoi de l'en-tête de la migration, qui pointe sur le §5 (constat 29).
5. **`STORY-4.4-…md:81`** : `supabase/migrations/20261206120100_seed_data_cards.sql`, **un nom fixe que la commande réécrit** (constat 30).

**Les trois fichiers de la story restent 🔨 EN COURS.** **Aucun bloquant, aucun majeur** : les deux constats de la passe 4 sont traités et mérités, les quatre affirmations neuves tiennent toutes les quatre, les onze mesures tombent au chiffre annoncé, les six adresses répondent 200 sur un vrai serveur, et deux mutations font rougir des tests nommés.

**Ce qui reste, en clair, pour que l'utilisateur puisse juger** : **cinq lignes de prose dans deux fichiers**, zéro ligne de code, zéro mesure à reprendre, zéro `db:reset`. Trois sont dans le compte rendu, deux dans la story. Les cinq sont le même motif que les passes 3 et 4 — une section d'origine qu'on n'a pas relue après l'avoir corrigée ailleurs —, et deux d'entre elles nomment les choses mêmes que les corrections de cette story ont supprimées : le nom horodaté du bloquant 1, et une fonction retirée à la passe 2. **C'est un quart d'heure de travail, et la story est due.** Si l'utilisateur préfère clore sans sixième passe, il n'y a rien dans le code, les tests, la base ni les écrans qui s'y oppose : les cinq lignes ne mentent qu'au lecteur suivant des deux documents, et elles sont nommées ici avec leur ligne et leur correction exacte.

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 6**

*Relu le 2026-12-07 (passe 6).*

## Statut : ⏳ **CORRECTIONS DEMANDÉES**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les cinq mineurs 26 à 30 sont traités, et tous les cinq méritent de l'être : j'ai `grep`é les trois noms morts dans tout le dépôt, et aucun ne vit plus ailleurs que dans ce rapport, qui est une archive.** Le code neuf des deux liens est **bon** — six lignes cassées, six tests nommés qui rougissent, six adresses à 200 sur un serveur à moi, et j'ai **prouvé** que `?scope=prod` lit les lignes `prod` en y posant une carte témoin. Mais le lot livre un écran et **laisse le document qui le décrit dire le contraire** : `Docs/commandes/README.md:462` affirme toujours que la page *« n'affiche pas encore sur quel environnement elle est »* et que c'est *« une question posée à l'utilisateur »*.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2776 verts**, **86** fichiers, 0 rouge, 0 passé *(compté sur `assertionResults`)* | 2776 ✅ |
| `npm run coverage` | **100 %**, sortie 0 — `4509/4509` · `3101/3101` · `823/823` · `3813/3813` | identique ✅ |
| fichiers mesurés | **75** — 37 `engine`, 17 `simulation`, 8 `card-text`, 3 `match-log`, 8 application, 2 `scripts/` | identique ✅ |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0 erreur** les trois | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:reset` | ✅ **PASSE**, sortie 0, **zéro** ligne d'erreur, les quatre migrations dans l'ordre | ✅ |
| `npm run db:test` | **120** tests pgTAP *(`plan(98)` + `plan(22)`)*, `Result: PASS`, relancé après le reset | 120 ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **0** — `/cards`, `/simulation`, `/api/simulation` en `ƒ (Dynamic)` | ✅ |
| la base, en rendant la main | **0** partie `local` non livrée · **38** cartes `local` · **38** `prod` · 1 + 1 partie livrée · 2 + 2 débuts · 0 coup | ✅ |
| `scripts/card-seed.test.ts` · `write-card-seed-command.test.ts` | **9** et **2**, sur `assertionResults` | 9 + 2 ✅ |
| `apps/web/lib/__tests__/simulation.test.ts` · `components/cards/__tests__/index.test.tsx` | **72** et **10** | 72 et 10 ✅ |

### Les six adresses, sur un serveur à moi

`next dev` sur le **port 3041**, arrêté avant de rendre la main — `ss -ltnp` ne montre plus rien ni sur 3041 **ni sur 3000**, où je n'ai jamais rien lancé.

| Adresse | Code | Ce que la page portait |
|---|---|---|
| `/` | **200** | le lien de l'accueil est `href="/cards?scope=local"` |
| `/cards` | **200** · 95 497 o | `aria-current="page"` sur **`local`** |
| `/cards?scope=local` | **200** · 95 521 o | `aria-current="page"` sur `local` |
| `/cards?scope=prod` | **200** · 95 519 o | `aria-current="page"` sur **`prod`** — l'attribut a bien bougé |
| `/cards?scope=nope` | **200** · 14 946 o | le seul texte est `nope is not scope: pick local or prod`, la phrase du terminal |
| `/simulation` | **200** | — |

Les deux liens de la barre portent `/cards?scope=local` et `/cards?scope=prod`, dans cet ordre, sous un `<nav aria-label="the environment">`.

### ⚠️ Et `?scope=prod` lit bien les lignes `prod` — pas les mêmes par hasard

Les deux pages pèsent à deux octets près, donc la taille ne prouve rien. **J'ai posé une carte témoin** dans la table, en `prod` seulement — `zzprobe` —, et relu les deux adresses : `?scope=local` la contient **0** fois, `?scope=prod` **1** fois. Le témoin est **supprimé**, et la table est revenue à 38 + 38, vérifié.

### Le `db:reset` que j'ai lancé

**Un seul**, et il a réussi. Avant comme après : `card` 38 `local` + 38 `prod`, `match` 1 + 1 **tous deux livrés**, `match_move` **0**, `match_start` 2 + 2. **Je n'ai créé ni effacé aucune partie**, aucune commande en `--scope prod`, aucune écriture dans la base en dehors du témoin ci-dessus, posé et retiré.

## Les cinq mineurs de la passe 5 : traités, ou pas

| # | Traité ? | Ce que **j'ai** vérifié, en comptant |
|---|---|---|
| **26** | ✅ **oui** | `HANDOVER:24` nomme `supabase/migrations/20261206120100_seed_data_cards.sql`, le fichier qui existe — `ls supabase/migrations/` en rend **quatre**, un seul seed de cartes. Et la ligne dit maintenant **pourquoi** le nom est fixe. `grep -rn 20261206155922` dans **tout le dépôt** *(hors `node_modules`, `.next`, `coverage`)* rend **3** lignes, **toutes dans ce rapport-ci** : les constats 1, 15 et 26, c'est-à-dire l'archive du défaut. Aucune dans un `.md` de story, aucune dans un `.ts`, aucune dans un `.sql` |
| **27** | ✅ **oui** | `HANDOVER:29` porte `cardSeed`, **`SEED_FILE`**, `MAIN`, `SCOPES_SEEDED`. `grep -rn seedFileNamed` dans tout le dépôt rend **8** lignes : **6 dans ce rapport** *(constats 22, 27, et les deux recommandations)* et **2 dans le compte rendu**, aux lignes `:193` et `:280` — les deux **racontent sa suppression**, elles ne la livrent pas. Zéro dans un `.ts`, zéro dans `.claude/rules/language.md` |
| **28** | ✅ **oui, et mesuré** | `HANDOVER:31` dit **9 + 2**. Sur `assertionResults` : `scripts/card-seed.test.ts` **9**, `scripts/write-card-seed-command.test.ts` **2**. Au chiffre |
| **29** | ✅ **oui** | `STORY:56` dit que la table **ne porte pas** `id` uuid, `updated_at`, `deleted` ni `deleted_at`, qu'elle en porte **cinq**, et renvoie au §5 pour la raison entière. `\d public.card` en rend **cinq et cinq seulement** : `scope`, `id`, `v`, `body`, `created_at`. **Et le renvoi de la migration est corrigé** : `20261206120000_card.sql:28-29` nomme les **deux** sections — *« au §1 pour les colonnes absentes et au §5 pour le navigateur »* —, et les deux sections disent bien ce qu'il annonce |
| **30** | ✅ **oui** | `STORY:83` écrit `supabase/migrations/20261206120100_seed_data_cards.sql`, et `:84` est une ligne neuve, **« sous un nom FIXE »** : `SEED_FILE`, *« la commande **réécrit** ce fichier au lieu d'en ajouter un »*, et ce que le nom horodaté avait coûté — `duplicate key … card_pkey`. `grep "<horodatage>"` dans tout le dépôt rend **1** ligne, dans ce rapport : le constat 30 lui-même |

## Mon jugement sur le code neuf des deux liens

**Il est bon, et c'est le meilleur lot de cette story.** Ce que j'ai vérifié, et comment :

| | |
|---|---|
| **la décision est retrouvable** | `STORY:126-143` est un § **daté et signé** : *« ✅ La décision de l'utilisateur, le 2026-12-07 »*, ses mots entiers — *« Deux liens en haut »* —, les trois réponses qui lui étaient proposées, **et la règle qui en découle** écrite à part : *« une page qui lit un environnement dit lequel, et on en change depuis la page »*. Les quatre conséquences sont dans un tableau. C'est exactement ce que `story-workflow.md` demande |
| **la citation vit aussi dans trois commentaires** | `lib/simulation.ts:555`, `components/cards/index.tsx:52`, `lib/__tests__/simulation.test.ts:1151`. La règle dit *« le code y renvoie, il ne la porte pas »* — ici les trois **renvoient** à la story 4.4 **et** recopient la phrase. **Je n'en fais pas un constat** : la décision est retrouvable là où elle doit l'être, et c'est l'habitude du dépôt entier *(sept autres endroits, dont `lib/matches.ts:64` et `saved-match.ts:1450`)*. Ça devient un défaut le jour où un commentaire est la **seule** trace |
| **ce qui décide est mesuré** | `cardsScope()` et `cardsScopes()` sont dans `apps/web/lib/simulation.ts`, à 100 %. Le `.tsx` reçoit **trois faits par lien** et ne décide rien — vérifié en le lisant : aucun `=== active`, aucune adresse fabriquée dans le composant |
| **et pas dans `lib/cards.ts`** | le piège que la passe 2 avait payé est évité : `lib/cards.ts` ne porte que le **type**, et son `git diff` ne montre aucun `import` de valeur |
| **aucune liste d'exemption élargie** | `GONE` **15**, `RETIRED_WORDS` **2**, `NOT_A_VERB_WORDS` **2**, `DECLARES_WORDS` **2** — les quatre blocs sont **identiques à `HEAD` au `md5` près**. Le seul changement de `documented-paths.test.ts` est un compte, `226` → `236`. `vitest.config.ts` ne porte qu'une exclusion de plus, `scripts/write-card-seed.ts`, avec sa raison et le nom du test qui le lance ; les quatre seuils restent à 100 |
| **`no-account.ts` n'a gagné aucun chemin** | son `git diff` ne porte **que du commentaire** ; `OPEN_TO_ALL` reste `[SIMULATION, SIMULATION_ROUTE, CARDS]`, trois égalités. Et les deux pages répondent 200 **sans compte**, mesuré sur le serveur |

### Les six lignes que j'ai cassées, et ce que ça a donné

| La ligne cassée | Rouges, **nommément** |
|---|---|
| `lib/simulation.ts` : le défaut `LOCAL` → `PROD` | **1** — `the environment the cards page opens is local when nothing is asked, because nobody types an address to look at an archer` |
| `lib/simulation.ts` : `active: scope === active` → `active: true` | **1** — `the two links the cards page shows marks the one being read, and only it` |
| `lib/simulation.ts` : `href: '/cards?scope=${scope}'` → `'/cards'` | **1** — `the two links the cards page shows gives one per environment, each with its address` |
| `lib/simulation.ts` : la validation retirée, `return { scope: asked as Scope }` | **1** — `the environment the cards page opens gives the sentence the command prints when the word means nothing` |
| `components/cards/index.tsx` : `aria-current` retiré | **1** — `the environment the cards page says it is on marks the one being read, and leaves the other plain` |
| `components/cards/index.tsx` : la barre ne montre que l'actif | **2** — `shows one link per environment, pointing at it` · `marks the one being read, and leaves the other plain` |

**Aucun des quatre tests neufs ne regarde à côté** : les deux de `lib/` lisent la grandeur même que la règle change — le mot de l'environnement, et lequel porte `active` —, et les deux du composant ont **leur témoin dans le même test** : l'autre lien doit rester nu, et `aria-current` doit y être `null`. J'ai posé la question du faux test aux quatre, et les six mutations ci-dessus y répondent : chacune fait rougir **le test que son titre annonce**, jamais la suite entière.

**Tout a été restauré octet pour octet** — `md5sum -c` sur les sept fichiers que j'ai touchés : sept « Réussi ». `scripts/match.ts` porte toujours `f741d186292e9d45a6f9315ba5d32a4a`, l'empreinte de la passe 5, donc le lot de la story 4.3.3 est intact.

## Constats de la passe 6

> **Aucun ne touche au jeu, aux tests, à la base ni à ce qu'un écran fait.** Les quatre sont des phrases, et **trois sur quatre sont le voisinage immédiat de ce que ce lot vient d'écrire.**

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 31 | 🟡 mineur | `Docs/commandes/README.md:462` | **Le seul document qui décrit `/cards` dit le contraire de l'écran que ce lot livre** : *« (La page n'affiche pas encore sur quel environnement elle est, et on n'en change qu'en tapant l'adresse. C'est écrit dans la story 4.4 comme une question posée à l'utilisateur.) »*. Les deux moitiés sont fausses depuis ce matin : la page porte deux liens, et la question **est tranchée**. Le croquis de la page, juste en dessous *(`:464`)*, ne montre pas la barre `--scope local prod` non plus | la story 4.4 a déjà coûté **trois** constats sur ce même document ; celui-ci envoie le lecteur chercher une question close et lui cache le seul moyen de voir les cartes de `prod`. C'est aussi le document que la règle du dépôt désigne comme la référence des pages |
| 32 | 🟡 mineur | `Docs/commandes/README.md:458` · `STORY:120` · `apps/web/lib/simulation.ts:533` · `apps/web/app/cards/page.tsx:42` · `apps/web/lib/__tests__/simulation.test.ts:1141` | **La raison du défaut `local` est périmée à cinq endroits, et c'est ce lot qui l'a périmée** : les cinq disent *« la page d'accueil met `/cards` en lien **tout court** »*. Elle ne le met plus : `apps/web/app/page.tsx:44` porte `href="/cards?scope=local"` depuis ce lot — je l'ai lu dans le HTML servi. Le défaut reste **juste** *(une adresse tapée à la main, un signet)*, mais aucune des cinq phrases ne donne plus une raison vraie | *« le voisinage d'une ligne qu'on corrige est l'endroit le plus probable du défaut suivant »* — c'est la leçon que le compte rendu écrit lui-même à la passe 4. Un lecteur qui voudra savoir si le défaut sert encore lira cinq fois une justification qu'il peut démentir en ouvrant la page d'accueil |
| 33 | 🟡 mineur | `apps/web/lib/cards.ts:227` | **`ScopeLink.scope` est typé `string`**, pas `Scope`, là où la règle du dépôt demande que le type se lise sur la liste des noms *(`language.md`, « Pas de chaîne de caractères en dur »)*. Le commentaire au-dessus explique pourquoi le **type vit ici** — c'est juste —, mais pas pourquoi il est ouvert. ⚠️ **Et j'ai essayé avant d'écrire la ligne** : `import type { Scope } from '@card/simulation'` dans ce fichier, `readonly scope: Scope` — `npm run typecheck` **0**, les **91** tests des deux dossiers verts, `npm run build` **0**, aucun `node:fs` dans le paquet du navigateur. Un `import type` est effacé à la compilation, et **ce fichier importe déjà `CardStore` comme ça**, ligne 36. Fichier restauré, `md5` identique | rien ne casse aujourd'hui — `cardsScopes` ne peut rendre que les mots de `SCOPES`. Mais le composant accepterait `scope: 'nope'` sans que le compilateur dise un mot, et l'essai montre que la fermer ne coûte rien |
| 34 | 🟡 mineur | `apps/web/app/page.tsx:44` | **Le paramètre du lien de l'accueil n'est tenu par rien.** La story en fait une des quatre conséquences de la décision — *« le lien de la page d'accueil porte le paramètre »* —, et le compte rendu le liste parmi les fichiers livrés. Mesuré : **aucun test ne rend la page d'accueil** — `grep` sur `app/page` dans les fichiers de test rend **0**, et il n'existe aucun test sous `apps/web/app/`. Le retirer ne fait rougir personne | la règle du dépôt dit *« le test d'abord »* pour toute règle neuve. Ici la conséquence est **cosmétique** — `local` étant le défaut, la page s'ouvrirait pareil — donc c'est le plus petit des quatre ; il est écrit pour que « quatre tests tiennent la décision » ne se lise pas comme « la décision entière est tenue » |

## Ce que j'ai vérifié par ailleurs

- **Les critères de fin tiennent tous les quatre**, remesurés : une partie rejouée contre la base jusqu'au mat *(`replays.test.ts`, vert)* ; `db:reset` pose 38 + 38 cartes et le garde-fou `who still reads the cards from the disk` n'accepte que `check-cards` et `write-card-seed` ; les tests de la table parlent à la vraie base ; couverture, typecheck et `db:test` ci-dessus.
- **La commande neuve reste documentée** comme la règle l'exige — sa section, sa sous-section et ses deux lignes de table des matières. **Aucun script neuf dans `package.json`** dans ce lot : son `git diff` ne porte que le numéro de version.
- **`.claude/rules/parler-clair.md` a gagné une ligne pendant ma relecture** *(13:49, « la chasse à la prose »)*. **Ce n'est pas moi**, et ce n'est pas ce lot : une autre session l'a écrite. Je le signale pour que personne ne l'attribue à la story 4.4.
- **Je n'ai modifié aucun fichier du projet** en dehors de ce rapport : les sept fichiers mutés sont restaurés au `md5`, et `git status` ne porte aucune ligne que je n'aie pas trouvée en arrivant.

## Ce qui est bien fait

- **Les trois noms morts sont vraiment morts.** C'est la première fois de la série qu'un `grep` sur tout le dépôt ne rend que l'archive du défaut — la passe 4 avait annoncé la même chose et `grep` la démentait.
- **Le code des deux liens a été écrit dans le bon ordre** : la question posée, la réponse de l'utilisateur écrite dans la story avec sa règle, puis le code, puis un serveur ouvert pour de vrai. Les deux fois précédentes où cette page a été réparée, elle est tombée ; cette fois elle tient, et je l'ai rouverte moi-même.
- **La place du code est juste du premier coup** : ce qui décide est dans `apps/web/lib/`, mesuré ; le `.tsx` ne décide rien ; `lib/cards.ts` ne porte qu'un type. Les trois pièges que les passes 1 et 2 avaient relevés sont évités ensemble.

## Ce que je recommande

1. **`Docs/commandes/README.md:462`** : supprimer la parenthèse et dire ce que la page fait — deux liens en haut, `local` ouvert par défaut —, et ajouter la barre au croquis du dessus (constat 31).
2. **Les cinq « en lien tout court »** : écrire la raison vraie du défaut — une adresse tapée à la main ou un signet —, l'accueil portant désormais le paramètre (constat 32).
3. **`apps/web/lib/cards.ts:227`** : `readonly scope: Scope`, par un `import type` — mesuré, ça passe (constat 33).
4. **`apps/web/app/page.tsx`** : soit un test qui lit ce lien, soit une ligne du compte rendu qui dit que rien ne le tient et pourquoi ça suffit (constat 34).

**Les trois fichiers de la story restent 🔨 EN COURS.** **Aucun bloquant, aucun majeur** : les cinq mineurs de la passe 5 sont traités et mérités, les onze mesures tombent au chiffre annoncé, les six adresses répondent 200 sur un vrai serveur, `?scope=prod` lit bien les lignes `prod` — prouvé par un témoin —, et six mutations font rougir six tests nommés.

**Ce qui reste, en clair, pour que l'utilisateur puisse juger** : **une parenthèse et un croquis dans `Docs/commandes/README.md`, cinq fois la même phrase périmée, un mot de type, et une ligne de compte rendu.** Zéro défaut de jeu, zéro mesure à reprendre, zéro `db:reset`, zéro test à écrire si le constat 34 est écarté par écrit. **Un quart d'heure.** Les trois premiers sont le même motif que les passes 3, 4 et 5 — le voisinage d'une ligne qu'on vient de corriger — et le constat 31 est le seul qui mente à un lecteur sur **ce que l'écran fait**, ce qui est précisément ce que cette story venait de livrer. **Si l'utilisateur préfère clore sans septième passe, rien dans le code, les tests, la base ni les écrans ne s'y oppose** : les quatre lignes sont nommées ici avec leur fichier, leur numéro et leur correction exacte, et la quatrième est discutable.

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 7**

*Relu le 2026-12-07 (passe 7).*

## Statut : ⏳ **CORRECTIONS DEMANDÉES** — **deux lignes de prose, et rien d'autre**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les cinq points annoncés sont traités, et les cinq méritent de l'être** : j'ai remesuré les croquis en python, j'ai écrit le mauvais littéral pour voir le compilateur refuser, et j'ai cassé le lien de l'accueil **dans les deux sens** — chaque mutation fait rougir le test que son titre annonce, et le témoin tient. **Mais le balayage des noms de fichiers morts, que l'utilisateur avait demandé lui-même, s'est arrêté une occurrence trop tôt** : `Docs/commandes/README.md:1421` écrit encore *« le détail est dans `match.md` »*, un fichier qui n'existe plus — le motif du balayage ne cherchait que la forme ``[`x.md`]``, et celle-ci est dans le **texte** du lien.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2778** verts, **87** fichiers, 0 rouge, 0 passé *(compté sur `assertionResults`)* | 2778 / 87 ✅ |
| `npm run coverage` | **100 %**, sortie 0 — `4509/4509` · `3101/3101` · `823/823` · `3813/3813` | identique ✅ |
| `npm run typecheck` | **0** | ✅ |
| `npm run typecheck:engine` | **0** | ✅ |
| `npm run lint` | **0** | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:reset` | ✅ **PASSE**, sortie 0, **quatre** migrations appliquées dans l'ordre, **zéro** `duplicate key`, zéro ligne d'erreur | ✅ |
| `npm run db:test` | **120** pgTAP, `Result: PASS`, relancé **après** le reset | 120 ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **sortie 0** · `/cards`, `/simulation`, `/api/simulation` en `ƒ (Dynamic)` · **15** lignes de route | *« vert, 8 routes »* ⚠️ voir constat 36 |
| `scripts/card-seed.test.ts` · `write-card-seed-command.test.ts` | **9** et **2** | 9 + 2 ✅ |
| `apps/web/lib/__tests__/simulation.test.ts` · `components/cards/__tests__/index.test.tsx` · `app/__tests__/page.test.tsx` | **72** · **10** · **2** | ✅ |
| la base, en rendant la main | **0** partie `local` non livrée · **0** début `local` non livré · **38** cartes `local` · **38** `prod` · 1 + 1 partie livrée · 2 + 2 débuts · **0** coup | ✅ |

### Le `db:reset` que j'ai lancé — **un seul, et annoncé**

Je l'ai lancé après avoir vérifié que la base ne portait **que** des lignes livrées : **0** partie `local` non livrée, **0** début non livré. Rien de l'utilisateur n'a été perdu. Après le reset : 38 + 38 cartes, 1 + 1 partie livrée, 2 + 2 débuts, 0 coup.

⚠️ **Un faux positif que je signale pour que personne ne le reprenne** : pendant `npm run coverage`, la table portait **3** parties `local` non livrées et **2** débuts `test-<uuid>`. Ce ne sont pas des restes — c'est le lot en vol des tests, horodaté à la minute où ils tournaient, et leurs `afterAll` l'avaient effacé dix minutes plus tard. Un compte pris **pendant** `npm test` ne veut rien dire.

### Les six adresses, sur un serveur à moi

`next dev -p 3047`, arrêté avant de rendre la main — `ss -ltnp` ne montre plus rien **ni sur 3047 ni sur 3000**, où je n'ai rien lancé.

| Adresse | Code | Taille | Ce que j'ai lu dans le HTML servi |
|---|---|---|---|
| `/` | **200** | 17 432 o | `href="/cards?scope=local"` et `href="/simulation"` — le second **nu** |
| `/cards` | **200** | 95 497 o | lien `local` : `aria-current` **oui** · lien `prod` : **non** |
| `/cards?scope=local` | **200** | 95 521 o | idem |
| `/cards?scope=prod` | **200** | 95 519 o | lien `local` : **non** · lien `prod` : **oui** — l'attribut a bougé |
| `/cards?scope=nope` | **200** | 14 946 o | un seul `<p>` : `nope is not scope: pick local or prod`, la phrase du terminal |
| `/simulation` | **200** | 51 284 o | — |

### ⚠️ Et `?scope=prod` lit bien les lignes `prod` — refait, et effacé

Les deux pages pèsent à deux octets près, donc la taille ne prouve rien. **J'ai posé une carte témoin en `prod` seulement** — `zzwitness` — et relu les deux adresses : `?scope=local` la contient **0** fois, `?scope=prod` **1** fois. **Le témoin est supprimé**, et la table est revenue à 38 + 38, vérifié par `select scope, count(*)`.

## Les cinq points de la passe 6 : traités, ou pas

| # | Traité ? | Ce que **j'ai** mesuré moi-même |
|---|---|---|
| **31** | ✅ **oui** | `Docs/commandes/README.md:462` dit maintenant ce que l'écran **fait** : *« Et elle dit sur quel environnement elle est, en haut à droite (tranché par l'utilisateur le 2026-12-07 : « Deux liens en haut »). Deux liens, `local` et `prod` ; celui qu'on regarde est encadré, l'autre se clique. (Jusqu'à cette date la page ne le disait pas…) »* — les mots de l'utilisateur, et la mention datée de ce qui était vrai avant. **Et le croquis porte la barre** : `:465` écrit `--scope [local] prod`. **Remesuré en python, emoji compté pour deux, en groupant les cadres contigus et non par bloc de code** : **12** groupes encadrés, **11** réguliers, le seul irrégulier étant la légende à flèches de **`:1661`**, irrégulière par construction. Le croquis de `/cards` est régulier à **63** colonnes sur ses treize lignes de cadre *(`:467-480`)*, **et sa ligne d'en-tête `:465` fait exactement 63** — elle en faisait 68 à `HEAD`. Au chiffre annoncé |
| **32** | ✅ **oui, aux cinq endroits** | Les cinq disent la raison vraie — *« une adresse sans paramètre doit ouvrir quelque chose : tapée à la main, mise en signet, recopiée d'un compte rendu »* : `README.md:458`, `STORY:120`, `lib/simulation.ts:532-538`, `app/cards/page.tsx:43`, `lib/__tests__/simulation.test.ts:1141`. Les cinq gardent une **parenthèse datée** qui dit ce qu'ils disaient avant. `grep -rn "en lien tout court"` sur tout le dépôt rend **6** lignes : les deux parenthèses de `README` et `STORY`, une du compte rendu qui raconte la correction, et **trois de ce rapport-ci**, qui est une archive. Zéro dans un `.ts`, zéro qui l'affirme encore. **Et la raison est bien devenue fausse par ce lot** : `app/page.tsx:44` porte `href="/cards?scope=local"`, lu dans le HTML servi |
| **33** | ✅ **oui — et c'est le compilateur, pas un test** | `apps/web/lib/cards.ts:234` : `export type ScopeLink = { readonly scope: Scope; … }`, et `:36` l'importe en `import type { CardStore, Scope } from '@card/simulation'`. **Je l'ai éprouvé en l'écrivant** : un fichier d'essai posant `const bad: ScopeLink = { scope: 'nope', … }` donne `error TS2322: Type '"nope"' is not assignable to type '"local" \| "prod"'`. **Qui s'en aperçoit : le compilateur, nommément `tsc`, et aucun test** — c'est la bonne preuve pour une liste fermée, et c'est ce que le compte rendu annonce, mot pour mot. Mon fichier d'essai est supprimé ; `npm run typecheck` et `npm run build` rendent 0 sans lui |
| **34** | ✅ **oui — écrit, et cassé dans les deux sens** | `apps/web/app/__tests__/page.test.tsx` existe, rend `app/page.tsx` et lit ses deux liens, **adresses écrites en clair** et non recomposées depuis `cardsScopes()`. Les deux mutations, chacune lancée sur ce fichier seul : `href="/cards?scope=local"` → `"/cards"` ⇒ **1 rouge, `the home page sends you to the cards of the local environment, parameter and all`**, et le témoin reste **vert** ; `href="/simulation"` → `"/simulation?scope=local"` ⇒ **1 rouge, `the home page leaves the simulation link bare, because that page picks its own`**, et le premier reste **vert**. **Les deux sens répondent, et chacun rougit le test que son titre annonce** — c'est exactement la forme de faux test que ce dépôt a payée trois fois, et elle est évitée. `apps/web/app/page.tsx` restauré au `md5` : `88de7e38a942a0e7c24cfa5b39f9dac3`, l'empreinte d'avant mes mutations. ⚠️ Et le dossier `__tests__` commence par `_`, donc Next ne le route pas : le build rend bien 0 et aucune route de plus |
| **+1** | ⚠️ **presque** — **onze sur douze** | `grep -on '\[`[a-z-]*\.md`\]' Docs/commandes/README.md` rend **1** ligne, `destructive-migrations.md`, **qui existe** : les onze sont bien remplacés. **Et j'ai élargi, comme demandé** : j'ai extrait **tous** les noms en `.md` du fichier — cibles de liens **et** mentions en texte — et vérifié chacun sur le disque. Les **26** cibles de liens résolvent toutes. Mais **un nom mort reste**, hors du motif : voir constat 35 |

## Constats de la passe 7

> **Aucun ne touche au jeu, aux tests, à la base ni à ce qu'un écran fait.** Les deux sont des phrases, et le premier est la **douzième** occurrence du défaut que l'utilisateur avait signalé lui-même.

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 35 | 🟡 mineur | `Docs/commandes/README.md:1421` | **Un douzième nom de fichier mort, que le balayage n'a pas vu.** La ligne écrit : *« Le [détail est dans `match.md`](#la-partie-que-le-dépôt-livre). »* `match.md` n'existe plus depuis la fonte des seize fichiers en un ; `find` ne le trouve nulle part dans le dépôt. **L'ancre, elle, est bonne** — `#la-partie-que-le-dépôt-livre` renvoie au titre de `:748`, qui existe et est dans la table des matières à `:50` —, donc le lien marche : c'est son **texte** qui nomme un fichier disparu. Le motif du balayage, ``grep -on '\[`[a-z-]*\.md`\]'``, ne cherchait que la forme *« le nom entier est le texte du lien »*, et celle-ci met le nom **au milieu** d'une phrase | c'est le défaut même que l'utilisateur avait relevé, et le compte rendu le déclare clos sur un `grep` plus étroit que le défaut. Un lecteur ira chercher un fichier qui n'existe pas. **Une ligne** : remplacer *« le détail est dans `match.md` »* par *« le détail est plus bas »*, ou par le titre de la section |
| 36 | 🟡 mineur | `HANDOVER-STORY-4.4.md:329` | **Une mesure du compte rendu que je n'ai pas pu reproduire** : *« `npm run build --workspace @card/web` vert, **8 routes** »*. Le build **est** vert, sortie 0 — mais il imprime **15** lignes de route : 6 en `ƒ (Dynamic)` et 9 en `○ (Static)`. Le chiffre 8 est celui des routes **hors modèle Supabase** *(`/`, `/_not-found`, `/api/simulation`, `/cards`, `/protected`, `/simulation`, et les deux images)*, ce que la ligne ne dit pas. ⚠️ **Et `npm run build` tout court EST cette commande** — `package.json` le définit comme `npm run build --workspace @card/web` —, donc il n'y a pas deux sorties possibles | rien du produit n'est en cause : le build passe, et les trois routes qui comptent sont dynamiques comme la passe 1 l'exigeait. C'est un chiffre qu'un relecteur suivant cherchera sans le trouver — **une ligne** à corriger ou à qualifier |

## Ce que j'ai vérifié par ailleurs

- **Les quatre critères de fin tiennent**, remesurés : `replays.test.ts` rejoue la partie du §11 contre `cardsInDatabase(theBase(), LOCAL)` jusqu'au mat ; `db:reset` pose 38 + 38 cartes et le garde-fou `who still reads the cards from the disk` n'accepte que `check-cards` et `write-card-seed` ; les tests de la table parlent à la vraie base *(120 pgTAP)* ; couverture 100 %, les deux `typecheck` à 0, `db:test` PASS.
- **Le compte qui a bougé est bien un nombre, pas une liste.** `scripts/documented-paths.test.ts` : le `git diff` contre `HEAD` ne porte **qu'une ligne**, `toHaveLength(226)` → `toHaveLength(237)`. Et les quatre listes d'exemption sont **identiques à `HEAD` au `md5` près** : `GONE` `a373cc66…`, `RETIRED_WORDS` `52bb024e…`, `NOT_A_VERB_WORDS` `a55f980b…`, `DECLARES_WORDS` `98d41682…` — les quatre empreintes sont les mêmes des deux côtés. *(226 est la valeur du commit ; 236 était celle de la passe 6 dans l'arbre de travail.)*
- **`vitest.config.ts` ne porte qu'une exclusion de plus**, `scripts/write-card-seed.ts`, avec sa raison et le nom du test qui le lance pour de vrai. Les points d'entrée exclus sont **cinq**, le compte que la règle du dépôt écrit. Les quatre seuils restent à 100.
- **Aucun fichier du projet modifié par moi.** `git status --porcelain` rend les **52** mêmes lignes qu'à mon arrivée, pas une de plus ; `apps/web/app/page.tsx` est au `md5` d'origine ; mon fichier d'essai de typage est supprimé et `ls` ne le trouve plus.
- **Et rien n'appartient à la 4.3.3** dans ce que j'ai trouvé : ses trois fichiers portent ✅ **DONE** *(passe 9, le 2026-12-07)*, et je n'ai touché à aucun.

## Ce qui est bien fait

- **Le constat 34 n'a pas été écarté, et c'est la bonne décision** — le compte rendu le dit franchement : *« je n'avais pas de raison honnête […] l'essai a pris moins de temps que la phrase qui l'aurait évité »*. C'est exactement ce que la règle sur les raisons d'écartement demande, et le test livré porte **son cas témoin dans le même fichier**, ce qui est la forme que ce dépôt a mis trois incidents à apprendre.
- **Le 33 nomme la bonne preuve.** Le compte rendu écrit *« le compilateur, pas un test »*, avec le code d'erreur. C'est vrai, je l'ai reproduit, et c'est la première fois de cette série qu'une affirmation de ce genre arrive déjà qualifiée.
- **Le 31 a été mesuré par un script, pas relu à l'œil.** Mon propre script, écrit sans voir le leur, rend les mêmes chiffres : 12 groupes, 11 réguliers, 63 colonnes. Ce document avait porté quatre croquis faux ; celui-ci est juste du premier coup.

## Ce qui reste à la charge de l'utilisateur — **pas un défaut**

La story laisse **deux décisions sans son arbitrage écrit**, toutes deux déjà implémentées selon la recommandation : **D13** *(tout charger au démarrage plutôt qu'une méthode `refresh()`)* et **D14** *(la table `card` porte `scope`)*. Les deux sont dans la colonne « ce que je recommande » du § « Ce qui reste à trancher », sans le ✅ que D12 et D16 portent. Le code les suit, les tests les tiennent, et rien ne dépend d'une réponse — mais **les deux lignes attendent un mot de l'utilisateur** pour que le § ne dise plus « reste à trancher ». Aucune des six passes précédentes ne l'a compté comme un défaut, et je ne le compte pas non plus.

## Ce que je recommande

1. **`Docs/commandes/README.md:1421`** : ne plus nommer `match.md` dans le texte du lien (constat 35).
2. **`HANDOVER-STORY-4.4.md:329`** : dire **15** routes, ou écrire que 8 est le compte hors modèle Supabase (constat 36).

**Les trois fichiers de la story restent 🔨 EN COURS. Aucun bloquant, aucun majeur.** Les cinq points annoncés sont traités, les douze mesures tombent au chiffre annoncé *(sauf le compte de routes du constat 36)*, les six adresses répondent 200 sur un vrai serveur, `?scope=prod` lit bien les lignes `prod` — prouvé par un témoin posé puis effacé —, et **les deux mutations du lien de l'accueil rougissent chacune le test que son titre annonce, le témoin tenant dans les deux sens.**

**La taille de ce qui reste, en clair, pour que l'utilisateur puisse juger** : **deux lignes de prose, dans deux fichiers.** Un nom de fichier dans le texte d'un lien, et un nombre dans le compte rendu. **Zéro ligne de code, zéro test à écrire, zéro mesure à reprendre, zéro `db:reset`, rien à toucher dans la base ni dans un écran.** Les deux sont nommées ci-dessus avec leur fichier, leur numéro de ligne et leur correction exacte.

**Pourquoi je ne clos pas de moi-même** : le constat 35 est la **douzième** occurrence du défaut que l'utilisateur avait signalé en personne, et le compte rendu le déclare clos sur un `grep` plus étroit que le défaut. C'est précisément la sorte de document faux qu'il a dit ne pas se permettre. **Mais rien dans le code, les tests, la base ni les écrans ne s'oppose à la clôture** : si l'utilisateur préfère clore et corriger ces deux lignes au prochain lot, ce choix ne laisse passer aucun défaut de produit, et il est documenté ici.

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 8**

*Relu le 2026-12-07 (passe 8).*

## Statut : ⏳ **CORRECTIONS DEMANDÉES** — **une clause fausse, écrite six fois**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les deux mineurs de la passe 7 sont traités et méritent de l'être, les deux décisions sont écrites comme la règle des stories l'exige, et les onze mesures tombent toutes au chiffre annoncé.** Mais en posant une carte dans la base **sur un serveur déjà démarré**, j'ai mesuré l'inverse de ce que six documents affirment — dont **l'ADR-20**, **une règle de `.claude/rules/`**, et **le texte de la décision D13 que l'utilisateur a ratifiée aujourd'hui** : le serveur voit la carte neuve **tout de suite**, sans redémarrage.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Attendu |
|---|---|---|
| `npm test` | **2778** verts, **87** fichiers, **0** rouge, 0 passé *(compté sur `assertionResults`)* | 2778 / 87 ✅ |
| `npm run coverage` | **100 %**, sortie 0 — `4509/4509` · `3101/3101` · `823/823` · `3813/3813` | identique ✅ |
| `npm run typecheck` | **0** | 0 ✅ |
| `npm run typecheck:engine` | **0** | 0 ✅ |
| `npm run lint` | **0** | 0 ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | 38 ✅ |
| `npm run db:reset` | ✅ sortie 0, **quatre** migrations dans l'ordre, **zéro** ligne `duplicate key` ou `error` | ✅ |
| `npm run db:test` | **120** pgTAP, `Result: PASS`, deux fichiers, relancé **après** le reset | 120 ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **sortie 0** · **15** lignes de route · **6** dynamiques *(`/api/simulation`, `/auth/confirm`, `/auth/error`, `/cards`, `/protected`, `/simulation`)* et **9** statiques | 15 ✅ |
| `documented-paths` + `documented-errors` | **52 + 179 = 231** | 231 ✅ |
| la base, en rendant la main | **38** cartes `local` · **38** `prod` · **0** partie `local` non livrée · **0** début non livré · 1 + 1 partie livrée · 2 + 2 débuts · **0** coup | ✅ |

### Le `db:reset` que j'ai lancé — **un seul, et annoncé**

Je l'ai lancé **après** avoir vérifié que la base ne portait aucune ligne de l'utilisateur : **0** partie `local` non livrée, **0** début non livré. Rien n'a été perdu. Après le reset : 38 + 38 cartes, 1 + 1 partie livrée, 2 + 2 débuts, 0 coup.

### ⚠️ Un échec de build qui est le mien, et que je signale pour que personne ne le reprenne

Mon premier `npm run build` a rendu **1**, sur `card-store-db.ts(42,51): error TS6133: 'scope' is declared but its value is never read`. **C'est ma propre mutation** *(voir plus bas)* qui tournait en même temps que le build. Fichier restauré, build relancé : **sortie 0**. Le dépôt n'y est pour rien — et au passage, cela confirme que le compilateur attrape cette mutation.

### Les six adresses, sur un serveur à moi

`next dev -p 3061`, **une seule** ligne `Ready in` — donc jamais redémarré — et arrêté avant de rendre la main : `ss -ltnp` ne montre plus rien **ni sur 3061 ni sur 3000**, où je n'ai rien lancé.

| Adresse | Code | Taille | Ce que j'ai lu dans le HTML servi |
|---|---|---|---|
| `/` | **200** | 17 432 o | `href="/cards?scope=local"` et `href="/simulation"` — le second **nu** |
| `/cards` | **200** | 95 497 o | lien `local` : `aria-current` **oui** · lien `prod` : **non** |
| `/cards?scope=local` | **200** | 95 521 o | idem |
| `/cards?scope=prod` | **200** | 95 519 o | lien `local` : **non** · lien `prod` : **oui** — l'attribut a bougé |
| `/cards?scope=nope` | **200** | 14 946 o | `nope is not scope: pick local or prod`, la phrase du terminal |
| `/simulation` | **200** | 51 284 o | — |

Les six tailles sont celles de la passe 7, à l'octet.

## Les deux mineurs de la passe 7 : traités, ou pas

| # | Traité ? | Ce que **j'ai** mesuré moi-même |
|---|---|---|
| **35** | ✅ **oui, et le balayage refait tient** | `Docs/commandes/README.md:1421` dit maintenant *« Le détail est dans [« La partie que le dépôt livre »](#la-partie-que-le-dépôt-livre). »* — plus aucun nom de fichier dans le texte, et **l'ancre résout** : le titre existe à `:748` et il est dans la table des matières. **J'ai refait l'énumération depuis la même source que la session de code**, `git show 13e16d7 --name-status`, et cherché chaque nom **nu** (`grep -n "<nom>\.md"`) dans tout le document : **une seule** rend quelque chose, `simulation.md`, à `:9` et `:508`, et les deux écrivent `Docs/moteur/simulation.md`, **qui existe**. Zéro nom mort. J'ai élargi au dépôt entier : toutes les autres mentions sont dans des comptes rendus et des stories **closes** des epics 3 et 4.1–4.3, qui sont des archives datées, plus `Docs/moteur/reference.md:7` qui vise `Docs/moteur/simulation.md`. **Le défaut est clos, à la douzième occurrence** |
| **36** | ✅ **oui, et c'est mon propre build qui le confirme** | `HANDOVER:326` dit **15** routes, **6** dynamiques nommées et **9** statiques, avec la parenthèse qui dit que 8 était le compte hors pages du modèle Supabase. Mon build sans base joignable imprime **exactement** ces 15 lignes et ces six dynamiques. ⚠️ **Mais le même fichier porte encore un « huit »** à `:306` : voir constat 38 |

## Les deux dernières décisions — mon jugement

**Les trois exigences de [`story-workflow.md`](../../.claude/rules/story-workflow.md) sont tenues, et je les ai vérifiées une par une.**

| Ce que la règle exige | D13 | D14 |
|---|---|---|
| **la citation est retrouvable, entière, avec sa date** | ✅ `STORY:111` — *« Les deux, comme c'est fait »*, datée du 2026-12-07 | ✅ `STORY:112`, même citation, même date |
| **les mots n'ont pas été réécrits** | ✅ `grep` sur tout le dépôt : la phrase apparaît **trois** fois — `STORY:111`, `STORY:112`, `HANDOVER:375` — et les trois l'écrivent **mot pour mot**, sans ajout | ✅ idem |
| **les trois options sont dites** | ✅ *« en choisissant entre « les deux comme c'est fait », « D13 à revoir » et « D14 à revoir » »* | ✅ *« Entre trois réponses — les deux comme c'est fait, D13 à revoir, D14 à revoir »*, `HANDOVER:375` |
| **la règle est écrite, pas seulement la citation** | ✅ **une carte entre par un déploiement** | ✅ **l'environnement se tape, il ne se devine pas**, rattachée à la demande du 2026-11-29 |
| ⚠️ **aucune phrase de l'utilisateur ne vit dans un commentaire de code seul** | ✅ aucune. Les commentaires de `card-store.ts:19` et `apps/web/app/cards/page.tsx` énoncent **la règle** et renvoient à la story ; la citation du 2026-12-07 n'est dans aucun `.ts` | ✅ `store-chosen.ts:17` et `scripts/match.ts:21` énoncent la règle en nommant la story 4.2 |
| le § ne dit plus « reste à trancher » | ✅ **« Les décisions — plus rien à trancher »**, avec la parenthèse datée qui dit ce que le titre disait avant ; la colonne « ce que je recommande » a disparu de l'en-tête | ✅ |

**Et « aucun code n'a changé » est vrai.** Aucun fichier `.ts` ni `.tsx` n'a été modifié après **14:28** — l'heure à laquelle `Docs/commandes/README.md` a reçu le correctif du mineur 35, une minute après que la passe 7 a écrit son rapport. Les seuls fichiers touchés depuis sont `STORY-4.4` et `HANDOVER-STORY-4.4` (16:40). Les quatre listes d'exemption de `scripts/documented-paths.test.ts` — `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` — sont **identiques à `HEAD` au `md5`**, et le `git diff` de ce fichier ne porte **qu'une ligne** : `toHaveLength(226)` → `toHaveLength(237)`. **Un nombre, pas un élargissement.** `vitest.config.ts` ne porte **qu'une** exclusion de plus, `scripts/write-card-seed.ts`, avec sa raison et le nom du test qui le lance pour de vrai.

### ⚠️ Et j'ai cassé la ligne qui tient D14, au lieu de la croire

Le compte rendu affirme que les deux décisions « confirment ce que des tests tenaient déjà ». **Je l'ai éprouvé pour D14** : `packages/simulation/src/card-store-db.ts:43`, `rows.select(CARD_TABLE, { scope })` → `rows.select(CARD_TABLE, {})`.

> **2 rouges**, dont **`the cards a database holds > shows nothing of another environment`** : `expected [ 'archer', 'bolt' ] to deeply equal [ 'archer' ]`.

**Le test que son titre annonce rougit nommément.** La colonne `scope` est tenue par un test, pas seulement affirmée. Fichier restauré, `md5` d'origine `f90ca4a3f344c9ecac1a723c1f657fed`.

Pour **D13**, `cardsOpened()` *(`store-open.ts:57-60`)* lit la table une fois et rend un `CardStore` synchrone, exactement comme la décision le dit. **Mais ce que la décision dit que ça ENGAGE est faux** : constat 37.

## Constats de la passe 8

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 37 | 🟠 majeur | `Docs/architecture.md:595` · `.claude/rules/language.md:359` · `STORY-4.4:75` · `STORY-4.4:111` · `HANDOVER:372` · `packages/simulation/src/card-store.ts:24` | **« Un serveur déjà démarré ne voit pas une carte neuve » est faux, et je l'ai mesuré.** J'ai lancé `next dev -p 3061`, **puis** inséré une carte `zzreview8` dans `public.card` — d'abord en `prod`, puis en `local` — et rechargé les deux adresses **sans jamais redémarrer** *(une seule ligne `Ready in` dans le journal)* : `/cards?scope=prod` la montre **1** fois, `/cards?scope=local` **1** fois. La raison est dans le code : `apps/web/app/cards/page.tsx:33` porte `export const dynamic = 'force-dynamic'` et appelle `cardsOpened()` **à chaque requête** ; `/simulation` et `/api/simulation` font de même par `simulationOpened`. Rien ne garde un store entre deux requêtes. ⚠️ **Ce qui est vrai, et qui est la bonne phrase, c'est « un store déjà OUVERT ne voit pas une carte neuve »** — un `CardStore` est un instantané, ce qui est bien la décision D8 ; l'erreur est de passer du **store** au **serveur**. ⚠️ **Et c'est le texte que l'utilisateur a ratifié aujourd'hui** : on lui a présenté *« il faut le redémarrer »*, ce qui ne se produit pas | **rien du produit n'est en cause** : l'implémentation est juste, et elle se comporte **mieux** que ce qui est écrit. Le choix de l'utilisateur — *« Les deux, comme c'est fait »* — porte sur l'implémentation, pas sur l'explication, donc **la décision tient**. Mais six documents affirment un fait faux, dont **un ADR** et **une règle de `.claude/rules/`** que les agents lisent comme la loi : le prochain ajoutera un `refresh()` dont personne n'a besoin, ou redémarrera un serveur pour rien. **Une clause par ligne, six lignes** : dire *« un store déjà ouvert »* au lieu de *« un serveur déjà démarré »*, et retirer *« il faut le redémarrer »* de la phrase présentée à D13 en disant que la mesure l'a démentie |
| 38 | 🟡 mineur | `HANDOVER-STORY-4.4.md:306` | **Le « huit » du constat 36 survit dans le même fichier.** La ligne du constat 33 finit par *« et `npm run build --workspace @card/web` reste vert, **les huit routes servies** »*. Le build en imprime **15**, je l'ai relancé. `:326` et `:339` sont corrigés, `:306` non | une ligne, un mot. C'est **la treizième** occurrence du motif « le voisinage d'une ligne qu'on vient de corriger » dans ce lot |
| 39 | 🟡 mineur | `HANDOVER-STORY-4.4.md:338` · `:345` | **« les seize noms de fichiers que le commit de la fonte a supprimés » : il en a supprimé quinze.** `git show 13e16d7 --name-status` rend **15** lignes `D` — `base`, `build`, `check-cards`, `coverage`, `dev`, `lint`, `match`, `replay`, `show-board`, `simulation`, `test-watch`, `test`, `typecheck-engine`, `typecheck-web`, `typecheck`. Le **seize** est le compte des fichiers **fondus en un**, `README.md` compris, et celui-là est exact à `:308` *(« la fonte des seize en un »)* ; c'est seulement *« que le commit a supprimés »* qui compte un de trop | rien : les quinze ont bien été cherchés, j'ai refait l'énumération et le balayage est complet. C'est un chiffre dans la phrase qui raconte la méthode, deux lignes sous un paragraphe qui dit *« on énumère depuis sa source, pas de mémoire »* |

## Ce que j'ai vérifié par ailleurs

- **Les quatre critères de fin tiennent.** Le garde-fou `who still reads the cards from the disk` *(`scripts/card-seed.test.ts:126`)* cherche `cardsOnDisk|everyVersionOnDisk|cardRoots` dans **tout** `apps/`, `scripts/` et `packages/` et n'autorise que `scripts/check-cards.ts` et `scripts/write-card-seed.ts` — c'est un vrai garde-fou, pas un `grep` de complaisance. `replays.test.ts` *(5 tests)* rejoue la partie du §11 contre la base. `db:reset` pose 38 + 38. Couverture 100 %, les deux `typecheck` à 0, `db:test` PASS.
- **Aucun fichier du projet modifié par moi.** `apps/web/app/page.tsx` est au `md5` `88de7e38a942a0e7c24cfa5b39f9dac3`, celui que la passe 7 a relevé ; `card-store-db.ts` est à son `md5` d'origine. **Et la base est rendue propre** : mes deux cartes témoins sont supprimées, `select scope, count(*)` rend 38 + 38, `zzreview8` rend **0**. Je n'ai créé ni effacé aucune partie.
- **Un 54ᵉ fichier est apparu pendant ma passe, et il n'est pas de cette story** : `artifacts/epics/EPIC-05-ecran-de-jeu.md`, écrit à 16:42, consigne une décision de l'utilisateur du 2026-12-07 sur la story **5.7** *(un redémarrage prévu n'est pas le sujet)*. Elle est écrite au bon endroit, avec sa citation entière et la règle qu'elle pose. **Rien à y reprocher, et rien à voir avec la 4.4.**
- **Rien n'appartient à la 4.3.3**, close à sa passe 9 : ses trois fichiers portent ✅ **DONE** et je n'ai touché à aucun.
- **Une note qui ne compte pas dans ce lot** : `scripts/documented-paths.test.ts:456` porte un commentaire qui parle de *« l'encadré de `test.md` »*, un fichier mort. La ligne est **identique à `HEAD`** — elle vient du commit de la fonte, `13e16d7`, pas de cette story. Je la signale pour qu'elle soit ramassée un jour, **pas comme un défaut de la 4.4**.

## Ce qui est bien fait

- **Le balayage du mineur 35 a été refait depuis sa source, et il est complet.** J'ai énuméré les quinze noms moi-même, cherché chacun nu, et élargi au dépôt : il ne reste aucun nom mort ailleurs que dans des archives datées. C'est la première fois de cette série qu'un balayage annoncé complet l'est.
- **Les deux décisions sont écrites comme des décisions, pas comme des coches.** Chacune porte ce qui a été présenté, les mots de l'utilisateur sans un ajout, les trois options, et la règle qu'elle pose. C'est exactement la forme que `story-workflow.md` demande, et elle est rare.
- **Le compte rendu signale lui-même la ligne `## Statut` qu'il n'a pas touchée**, en disant qu'elle appartient à la relecture. C'est juste, et c'est dit avant qu'on le lui demande.

## Ce qui reste à la charge de l'utilisateur

**Plus rien.** Les cinq décisions de la story sont tranchées ou retirées, D13 et D14 comprises. Le seul mot qui lui revenait encore a été donné aujourd'hui.

## Ce que je recommande

1. **Le constat 37, aux six endroits** : écrire *« un store déjà ouvert ne voit pas une carte neuve »* au lieu de *« un serveur déjà démarré »*, et dire à D13 que la mesure a démenti *« il faut le redémarrer »* — une page `force-dynamic` relit la table à chaque requête. **C'est la seule correction qui compte, et c'est une clause par ligne.**
2. **`HANDOVER:306`** : *« les huit routes servies »* → **15** (constat 38).
3. **`HANDOVER:338` et `:345`** : *« seize »* → **quinze** là où la phrase dit *« que le commit a supprimés »* (constat 39).

**Les trois fichiers de la story restent 🔨 EN COURS. Aucun bloquant, un majeur, deux mineurs.**

**Pourquoi je ne clos pas, alors que la taille est petite.** Tout ce qui se mesure est vert et au chiffre annoncé ; les deux mineurs de la passe 7 sont traités et mérités ; les deux décisions sont irréprochables dans leur forme. **Rien dans le code, les tests, la base ni les écrans n'est en cause** — l'implémentation est juste. Mais le constat 37 n'est pas une virgule : c'est **un fait faux**, mesuré, écrit dans **un ADR** et dans **une règle de `.claude/rules/`**, et c'est la phrase sur laquelle l'utilisateur a été invité à ratifier une décision aujourd'hui. Figer ça en ✅ **DONE** ferait de cette phrase la vérité du dépôt, et c'est précisément le *« document incorrect »* que l'utilisateur dit ne pas se permettre. **La correction tient en une clause répétée six fois, personne n'a de test à écrire et aucune mesure n'est à reprendre : la passe 9 doit être la dernière.**

---

# Review — STORY 4.4 : Les cartes dans la base — **passe 9, la dernière**

*Relu le 2026-12-07 (passe 9).*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-07

Le majeur 37 est corrigé aux six endroits, et je l'ai vérifié **en remesurant moi-même** : serveur lancé, carte insérée après, la page la montre au rechargement suivant, une seule ligne `Ready in`. Les deux mineurs 38 et 39 disent les bons nombres, mesurés. Les treize mesures tombent toutes au chiffre annoncé — **2779** verts / 87 fichiers, **100 %**, **120** pgTAP, build vert à **15** routes —, les six adresses répondent 200 à la taille de l'octet près, et la base est rendue telle que je l'ai trouvée.

## Verdict : ✅ CONFORME

**Les trois constats de la passe 8 sont traités, et chacun mérite de l'être** : le fait faux est corrigé partout où il vivait, le balayage refait avec mes propres mots de recherche n'a pas sorti de septième endroit, et l'exemption déclarée est légitime. **Ce qui reste est de la taille d'une ligne de prose dans un compte rendu** — trois notes, nommées plus bas pour le prochain lot, dont aucune ne touche le code, les tests, la base ni un écran.

## Les mesures — celles que **j'ai** obtenues

| Commande | Résultat obtenu | Attendu |
|---|---|---|
| `npm test` | **2779** verts, **87** fichiers, **0** rouge, 0 passé *(compté sur `assertionResults`)* | 2779 / 87 ✅ |
| `npm run coverage` | **100 %**, sortie 0 — `4509/4509` · `3101/3101` · `823/823` · `3813/3813` | identique ✅ |
| `npm run typecheck` | **0** | 0 ✅ |
| `npm run typecheck:engine` | **0** | 0 ✅ |
| `npm run lint` | **0** | 0 ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | 38 ✅ |
| `npm run db:reset` | sortie 0, **quatre** migrations dans l'ordre, **zéro** ligne `duplicate key` ou `error` | ✅ |
| `npm run db:test` | **120** pgTAP, deux fichiers, `Result: PASS`, lancé **après** le reset | 120 ✅ |
| `npm run build` *(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1`)* | **sortie 0**, **15** lignes de route — **6** dynamiques *(`/api/simulation`, `/auth/confirm`, `/auth/error`, `/cards`, `/protected`, `/simulation`)* et **9** statiques | 15 ✅ |
| la base, après le reset | **38** cartes `local` · **38** `prod` · 2 parties *(livrées)* · 4 débuts · **0** coup | ✅ |
| la base, en rendant la main | identique, et **0** carte `zz…` : mon témoin est effacé | ✅ |

### Le `db:reset` que j'ai lancé — **un seul, et annoncé**

Avant de le lancer, j'ai compté ce qui aurait pu être perdu : **0** partie `local` non livrée, **0** début non livré, **0** coup. Rien n'était à l'utilisateur. Après : 38 + 38 cartes, 1 + 1 partie livrée, 2 + 2 débuts.

### Les six adresses, sur un serveur à moi

`next dev -p 3091` — **jamais le 3000** —, **une seule** ligne `Ready in`, et arrêté avant de rendre la main : rien n'écoute ni sur 3091 ni sur 3000.

| Adresse | Code | Taille | Ce que j'ai lu dans le HTML servi |
|---|---|---|---|
| `/` | **200** | 17 432 o | `href="/cards?scope=local"` et `href="/simulation"`, le second nu |
| `/cards` | **200** | 95 497 o | `<a aria-current="page" … href="/cards?scope=local">` · le lien `prod` sans attribut |
| `/cards?scope=local` | **200** | 95 521 o | idem |
| `/cards?scope=prod` | **200** | 95 519 o | l'attribut a **changé de lien** : il est sur `prod`, plus sur `local` |
| `/cards?scope=nope` | **200** | 14 946 o | `nope is not scope: pick local or prod`, la phrase du terminal |
| `/simulation` | **200** | 51 284 o | — |

**Les six tailles sont celles des passes 7 et 8, à l'octet.**

## Les trois constats de la passe 8 : traités, ou pas

| # | Traité ? | Ce que **j'ai** mesuré moi-même |
|---|---|---|
| **37** 🟠 | ✅ **oui, aux six endroits, et le balayage refait tient** | Les six lignes disent maintenant *« un store déjà ouvert »* : `Docs/architecture.md:595` *(ADR-20)*, `.claude/rules/language.md:359`, `STORY-4.4:75`, `STORY-4.4:111` *(D13)*, `HANDOVER:374`, `packages/simulation/src/card-store.ts:24`. Chacune porte sa parenthèse datée, et **quatre d'entre elles disent en plus pourquoi** : les deux pages sont `force-dynamic`. **Vérifié dans le code, pas sur parole** : `apps/web/app/cards/page.tsx:34` et `apps/web/app/simulation/page.tsx:43` portent `export const dynamic = 'force-dynamic'`, et les appels à `cardsOpened` / `simulationOpened` sont **dans le corps** du composant (`page.tsx:51`, `:63`). **Et remesuré de bout en bout** : serveur lancé, `zzpass9` inséré en `local` **après**, `/cards?scope=local` la montre **1** fois, `/cards?scope=prod` **0** — le filtre d'environnement tient —, **une seule** ligne `Ready in`. Témoin effacé, 38 + 38 |
| **38** 🟡 | ✅ **oui** | `HANDOVER:306` dit **« 15 routes servies »**, avec la parenthèse qui dit que huit était le compte hors pages du modèle Supabase. Mon propre build imprime **15**. `grep -n "huit\|8 routes"` sur le compte rendu ne rend plus que les deux lignes qui *racontent* le défaut (`:339`, `:436`) |
| **39** 🟡 | ✅ **oui, et le chiffre est le bon** | `HANDOVER:338` et `:345` disent **quinze**, et citent `--name-status`. **Compté** : `git show 13e16d7 --name-status \| grep -cP '^D\t'` rend **15**. Le « seize » survivant à `:308` est le nombre de fichiers **fondus**, `README.md` compris, et il y est juste |

## Mon balayage, avec mes propres mots de recherche

Trois passages sur tout le dépôt, et **aucun septième endroit** :

| Ce que j'ai cherché | Ce que ça rend |
|---|---|
| `serveur déjà\|déjà démarré\|déjà lancé\|déjà en marche` | les six lignes corrigées *(qui citent la vieille phrase pour la démentir)*, les rapports de relecture, et **un seul endroit qui la garde** : `STORY-4.1.4:241` |
| `carte neuve\|cartes neuves` — **la chose, pas sa tournure** | rien de plus : les six mêmes, le seed, les tests, et `STORY-4.1.4:241` |
| `redémarr\|restart` dans `Docs/`, `.claude/`, `packages/`, `apps/`, `scripts/`, `supabase/`, `artifacts/` | l'ADR-20 corrigé, le commentaire du cas témoin, et la story **5.7** de l'Epic 5, qui parle d'un redémarrage de serveur Colyseus — un autre sujet |

## Mon jugement sur l'exemption de `STORY-4.1.4:241`

**Elle est légitime, et pour deux raisons que j'ai vérifiées séparément.**

1. **C'est une archive.** Les trois fichiers de la 4.1.4 portent ✅ **DONE** depuis le 2026-10-28, et [`language.md`](../../.claude/rules/language.md) dit qu'une story close garde ses mots : elle dit ce qui a été écrit ce jour-là.
2. **La phrase y est vraie.** Elle vit dans un encadré *« Ce que cette décision engage »* dont le sujet est nommé à la première ligne : *« Le serveur Colyseus devra redémarrer, ou recharger »*. Un processus Colyseus **garde** un store entre deux requêtes — c'est exactement le cas que l'ADR-20 corrigé réserve pour `refresh()`. Le cas faux était celui des pages Next, qui n'existaient pas quand cette ligne a été écrite.

⚠️ **Une réserve, et je la dis pour qu'elle ne surprenne personne** : la seconde phrase de cet encadré généralise — *« n'est pas vue par un serveur déjà en marche »* — et, lue seule, elle redevient fausse. Ce qui protège le lecteur est que **le document vivant dit maintenant le contraire, nommément** : l'ADR-20 écrit *« Ce n'est pas la même chose qu'un serveur »*, et un ADR fait loi devant une story close. **Je ne demande pas de la toucher** : récrire une archive coûterait plus que ça ne rapporte.

## Mon jugement sur la correction de D13 — **le point le plus important de cette passe**

**Elle est franche, et c'est la forme qu'il fallait.** Vérifié ligne par ligne sur `STORY-4.4:111` :

| Ce que j'exigeais | Ce que la ligne fait |
|---|---|
| **les mots de l'utilisateur non réécrits** | ✅ *« Les deux, comme c'est fait »*, mot pour mot. `grep` sur tout le dépôt : la phrase apparaît **trois** fois — `STORY:111`, `STORY:112`, `HANDOVER:377` — et les trois l'écrivent à l'identique, sans un ajout |
| **ce qui lui a été présenté, en entier** | ✅ la phrase présentée est citée **avec sa fin fausse**, *« il faut le redémarrer »*, au lieu d'être nettoyée |
| **dire que c'était faux** | ✅ en gras, et sans détour : *« la phrase qui lui a été présentée était fausse sur un point […] « il faut le redémarrer » ne se produit pas »* |
| **la mesure, et la raison dans le code** | ✅ les deux : la mesure des deux côtés, et `force-dynamic` + l'appel à chaque requête |
| **pourquoi la décision tient quand même** | ✅ parce que le choix portait sur l'implémentation, et que ce qui est vrai — *un store déjà ouvert est un instantané* — **est** la décision D8 que l'utilisateur a ratifiée |
| **« mesuré » n'est pas une preuve** | ✅ la ligne le dit elle-même : *« La phrase juste est tenue par un test […] et non par la mesure ci-dessus — une mesure faite une fois n'est pas un test »* |

**Rien n'est effacé, rien n'est enjolivé, et la story ne se donne pas raison à la place de l'utilisateur.** La seule phrase qui pourrait s'entendre comme une excuse — *« elle vaut mieux que son explication »* — est suivie du fait qui la justifie : l'implémentation se comporte mieux que ce qui en était écrit. Je la laisse.

## Qui s'en aperçoit — **j'ai cassé la ligne moi-même, et le résultat n'est pas celui que le compte rendu annonce**

Le compte rendu répond *« un test »*, et nomme `card-store-db.test.ts` « **is a snapshot: a card written after it opened stays invisible to it** », cassé *« en rendant `cardsInDatabase` paresseux »* pour **2 rouges**.

**J'ai fait les deux essais, et voici ce que j'ai obtenu.**

| Ma mutation | Ce que j'ai mesuré |
|---|---|
| **le store, mémorisé** — un cache par environnement, la fabrique rend deux fois le même store | **4 rouges sur 7**, dont **`is a snapshot: a card written after it opened stays invisible to it`**, nommément. C'est **le cas témoin** qui le fait : la seconde ouverture rend le store d'avant, qui ne voit pas `bolt` |
| **le store, paresseux** — le catalogue reconstruit à chaque question, et la table relue en arrière-plan | **7 verts.** La mutation **survit** |

**Pourquoi la seconde survit, et ce que ça dit vraiment.** Pour qu'un store ouvert voie une ligne écrite après lui, il faudrait qu'il **redemande** à la base au moment de la question — et `Rows.select` rend une promesse là où les trois méthodes de `CardStore` sont **synchrones**. Cette interdiction-là est tenue par **le compilateur**, pas par un test : une relecture à la question ne compile pas.

**Donc, honnêtement** : le test **n'est pas un faux test** — ses assertions portent bien sur la grandeur que son titre annonce, il passe pour la bonne raison, et son cas témoin rougit nommément sous une mutation que j'ai écrite moi-même. Mais la preuve est **partagée** : le test interdit de mémoriser la fabrique, le compilateur interdit de relire à la question. Le chiffre *« 2 rouges »* du compte rendu, lui, **je ne l'ai pas reproduit** — constat 41.

**Et la mesure du serveur est bien écrite comme une mesure.** `STORY:111` la donne comme une mesure et renvoie au test pour la preuve, en citant la règle du dépôt. C'est ce que je demandais.

## Les garde-fous

| | |
|---|---|
| `scripts/documented-paths.test.ts` | les **quatre** listes d'exemption — `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` — sont **identiques à `HEAD` au `md5`**, une par une. Le `git diff` du fichier ne porte **qu'une ligne** : `toHaveLength(226)` → `toHaveLength(237)`. Un nombre, pas un élargissement |
| `vitest.config.ts` | **une seule** exclusion de plus, `scripts/write-card-seed.ts`, avec sa raison écrite et le nom du test qui le lance pour de vrai. Les points d'entrée exemptés sont **cinq**, comme la règle le dit |
| la commande neuve | `npm run write-card-seed` a sa section *(`Docs/commandes/README.md:3012`)* **et** sa ligne de table des matières *(`:154`)* |
| les droits de la table | `revoke all … from anon, authenticated` puis `grant select … to authenticated`, et une politique `for select to authenticated` — ce que l'ADR-20 corrigé affirme |

## Constats de la passe 9 — **trois, tous de la taille d'une ligne de prose**

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 40 | 🟡 mineur | `HANDOVER-STORY-4.4.md` — la section « La passe 8 » | **Elle ne porte aucune table de mesures**, là où les passes 6 et 7 en ont une. Et un chiffre a bougé : le test de l'instantané porte la suite de **2778 à 2779** verts, et **2779 n'est écrit nulle part** dans le compte rendu — ses trois tables disent 2776, 2778, 2778. Aucun chiffre faux, une absence | une ligne. Rien d'autre n'a bougé : la couverture est au caractère près celle de la passe 7, et le compte de `SOURCES` ne change pas, un `.test.ts` n'y entrant pas |
| 41 | 🟡 mineur | `HANDOVER-STORY-4.4.md:428` | **Le « 2 rouges » de la mutation n'est pas reproductible comme il est décrit.** Rendu paresseux au sens que la phrase donne — *« le catalogue relu à chaque question »* —, le fichier reste à **7 verts** chez moi, parce qu'une relecture à la question ne peut pas être synchrone. La mutation qui rougit ce test, et je l'ai écrite, est **la fabrique mémorisée** : 4 rouges, dont celui-là nommément | une phrase. Ce qu'elle soutient reste vrai — le test tient quelque chose, et son cas témoin travaille —, mais elle attribue au test une preuve que le **compilateur** porte pour moitié. À récrire au prochain lot en nommant la bonne mutation |
| 42 | 🟡 mineur | `Docs/architecture.md:595` · `.claude/rules/language.md:359` · `STORY-4.4:75` · `:111` · `packages/simulation/src/card-store.ts:25` · `card-store-db.test.ts:108` | **Le mot « instantané » est dans la liste des mots interdits de [`parler-clair.md`](../../.claude/rules/parler-clair.md:19)**, et ce lot l'introduit **six** fois ; aucune de ces lignes n'existait à `HEAD`. ⚠️ **Et je dis la nuance qui le rend discutable** : la même règle autorise un mot *« défini dans la même phrase »*, et les six l'expliquent avant de l'employer — *« ne voit pas une carte neuve — il est un instantané »*. Je le signale parce que la règle liste le mot sans réserve, pas parce que la phrase est illisible | rien pour le lecteur. Un mot à remplacer par ce qu'il dit — *« la table telle qu'elle était à l'ouverture »* — si l'utilisateur veut la liste tenue à la lettre |

## Ce que je n'ai pas touché, et qui n'est pas de cette story

- **`STORY-4.1.4:241`** garde sa phrase : jugée légitime ci-dessus.
- **`scripts/documented-paths.test.ts:456`** porte toujours un commentaire qui parle de *« l'encadré de `test.md` »*, un fichier mort. La ligne est **identique à `HEAD`** : elle vient du commit de la fonte, `13e16d7`, pas de ce lot. Déjà signalée par la passe 8, et toujours à ramasser un jour.
- **Les trois fichiers de la 4.3.3** portent ✅ **DONE** et je n'y ai pas touché. **`artifacts/epics/EPIC-07-messagerie.md`** et **`EPIC-05-ecran-de-jeu.md`** ne sont pas de la 4.4.
- **Aucun fichier du projet n'a été modifié par moi.** `packages/simulation/src/card-store-db.ts` est revenu à son `md5` d'origine, `f90ca4a3f344c9ecac1a723c1f657fed`, et ses 7 tests repassent au vert. **Et la base est rendue propre** : `zzpass9` effacée, 38 + 38 cartes, **0** partie créée, **0** partie effacée.

## Ce qui est bien fait

- **La session de code a remesuré avant de corriger**, au lieu de me croire — et sa mesure est la même que la mienne, prise séparément, sur un autre port.
- **Le balayage a cherché la chose, pas sa mise en forme**, et il est complet : je l'ai refait avec trois motifs de mon choix, dont un qui ne partage aucun mot avec le sien.
- **D13 dit franchement que l'utilisateur a ratifié sur une explication fausse**, garde ses mots intacts, et explique pourquoi le choix tient malgré ça. C'est la chose la plus difficile à écrire de tout ce lot, et elle est écrite.
- **L'exemption est déclarée, argumentée, et l'argument tient à la vérification.**

## Ce que je recommande

**Rien avant de clore.** Les trois constats ci-dessus sont nommés pour le prochain lot : deux lignes de prose dans le compte rendu *(40, 41)*, et un mot de vocabulaire à six endroits *(42)*, que l'utilisateur peut aussi bien laisser.

## Pourquoi je clos, et ce que j'ai choisi

**Tout ce qui se mesure est vert et au chiffre annoncé**, les treize mesures comprises, et je les ai toutes reprises moi-même. Le majeur de la passe 8 était **un fait faux dans un ADR et dans une règle de `.claude/rules/`** : il justifiait cette passe, il est corrigé aux six endroits, et mon propre balayage ne sort pas de septième. **Ce qui reste est strictement de la taille que l'utilisateur a dite ne pas devoir coûter une passe** : l'absence d'une table de mesures dans un compte rendu, un nombre de mutations mal attribué dans ce même compte rendu, et un mot de vocabulaire. **Aucun des trois ne vit dans un ADR ni dans une règle, aucun ne ment sur le produit, et aucun ne demande une ligne de code.**

Je clos donc, et je le dis sans réserve : **une story qu'on n'arrive plus à clore sur des virgules coûte plus cher que ces trois lignes.** Le code, les tests, la base et les écrans sont justes ; les décisions sont tranchées ou retirées ; plus rien n'est à la charge de l'utilisateur.

**Les trois fichiers passent ✅ DONE.**
