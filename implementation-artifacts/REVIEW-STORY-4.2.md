# Review — STORY 4.2 : Les parties dans la base

## Statut : ✅ **DONE** — tous les défauts traités le 2026-11-30

> **Close par la relecture, sixième passe.** Vingt-cinq constats, tous traités, aucun écarté en silence.
> Les mesures avant / après sont dans le bloc de clôture, au bas de ce fichier.

*Relu le 2026-11-30 — six passes, de la première au bas de ce fichier.*

## Verdict : ❌ NON CONFORME

Le socle est solide et largement mieux tenu que la moyenne — la base, ses 59 tests pgTAP, les deux options de commande, les réglages écrits sur la partie, la documentation : tout ça tient, et je l'ai vérifié en exécutant, pas en lisant. **Mais sur le support « base », le témoin d'un coup est détruit à chaque commande suivante** — mesuré contre la base locale : 4 lignes tapées, **1** seule ligne dans `match_move` — et **vider les événements du témoin ne fait rougir aucun test sur 2627**, ce qui laisse sans preuve la seule chose pour laquelle cette story existe.

## Les mesures

Tout ce qui suit a été **exécuté** par moi, sur cette machine.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2627 tests, 76 fichiers, 0 rouge** — conforme au compte rendu |
| `npm run coverage` | **100 %** — 4412 instructions, 3021 branches, 780 fonctions, 3740 lignes — conforme au chiffre pour chiffre |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `supabase test db` | **Files=1, Tests=59, Result: PASS** |
| `npx vitest run --reporter=json` sur les 8 fichiers neufs | **128 tests**, exactement la ventilation du compte rendu, fichier par fichier |

**La pile Supabase.** L'utilisateur l'avait arrêtée ; je l'ai **démarrée** (`supabase start`), j'ai lancé `supabase test db` pour de vrai, j'ai joué de vraies parties contre la base et lu les tables en SQL, puis je l'ai **arrêtée** (`supabase stop`). Les trois lignes que le développeur avait laissées le 2026-11-29 sous `scope = 'local'` sont **conservées** : elles portent la preuve du constat 1. Les miennes sont effacées.

**Ce que j'ai seulement lu**, sans l'exécuter : rien de ce qui porte un verdict ci-dessous. La migration a été jouée (`supabase db reset` par `supabase test db`), les 59 tests pgTAP ont tourné, et le support base a été éprouvé à la main sur six commandes.

### Les autres vérifications exécutées

| Ce que j'ai fait | Résultat |
|---|---|
| `npm run replay -- full mate-in-nine` *(sous `CARD_SIMULATION`)* | **la partie de référence se rejoue à l'identique** : `over — lower wins by checkmate, at move 54`, 54 coups, 1714 lignes. Aucune régression du §11 du PRD |
| comparaison `packages/rules/default.json` ↔ `replays/mate-in-nine/match.json` → `rules` | **identiques, octet pour octet** (`JSON.stringify` égaux) |
| une partie jouée en base, 5 commandes | voir constat 1 |
| une partie **dérivée** en base, puis un coup de plus | voir constat 2 |
| les deux refus d'options | exacts, mot pour mot comme annoncés |
| le journal pino sur la **sortie d'erreur** | exact, une ligne JSON par fait, un seul `"level"` |
| fouille de secrets dans tout le lot | **aucune clé, aucune URL de projet** dans un fichier suivi par git ; `supabase/.temp/` est bien ignoré ; `KEY_VARIABLE` ne commence pas par `NEXT_PUBLIC_`, et un test l'épingle |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Une partie jouée avec `npm run match` est enregistrée par la porte, fichier **ou** base | ⚠️ en partie | la mise en place et les lignes tapées, oui ; **les coups, non, sur la base** — constat 1 |
| … **ou sur `/simulation`**, par **la même porte** | ❌ | `apps/web/lib/simulation.ts:211` appelle toujours `keepMatch(done.match)` en direct, ignore `done.lines`, et n'écrit **aucun** `moves.jsonl`. La page ne passe pas par `MatchStore` |
| Son rejeu **signale au coup près** un moteur qui a changé | ❌ | `driftOf` / `driftSays` ne sont appelés par **personne** (vérifié par grep sur `packages/`, `apps/`, `scripts/`, hors tests) |
| Les deux tables portent `scope`, RLS activé **et** forcé | ✅ | migration lue **et** jouée ; pgTAP le prouve (`relrowsecurity`, `relforcerowsecurity`, `is_empty(pg_policies)`, `anon`/`authenticated` en 42501 en lecture **et** en écriture) |
| `supabase test db` passe | ✅ | 59 tests, PASS, exécuté |
| Chaque message technique porte l'identifiant de la partie | ✅ | `Note.match` n'est pas facultatif ; lu sur la vraie sortie d'erreur |
| `npm test`, `coverage` 100 %, les deux `typecheck` | ✅ | mesures ci-dessus |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/simulation/src/match-store-db.ts:132-138` | **`keep()` efface la ligne de la partie avant de la réécrire, et `match_move.match_id` est `on delete cascade` : tous les coups déjà enregistrés partent avec elle.** Mesuré : partie neuve + 4 commandes → `match.played` = **4 lignes**, `match_move` = **1 ligne, renumérotée 1**. Le support fichiers, lui, garde bien les 4 (`moves.jsonl`, `n` de 1 à 4). **La ligne du développeur lui-même le montrait déjà** : `01a2280b-529a-77bf-90a9-92b6a4a7c11e`, du 2026-11-29, porte `played = 2` et **1** coup | Le témoin — la seule raison d'être de la story — n'existe pas en base au-delà de la dernière commande. `checkedToAppend` n'attrape plus rien (le compte repart de 0). `created_at` est réécrit à chaque commande, donc `list()` « du plus ancien au plus récent » est faux : mesuré, une partie renommée repasse **en dernier**. Et la promesse « un coup s'ajoute, il ne réécrit rien… un programme coupé en plein coup garde tous les précédents » — le défaut de Duelyst que la story dit corriger — est fausse exactement sur le support pour lequel elle a été écrite |
| 2 | 🔴 bloquant | `match-store-db.ts:85-95` | **`matchOfRow` ne relit pas `derived_from`**, et comme `keep()` réécrit la ligne entière depuis ce qu'il a relu, **le lien est effacé en base au coup suivant**. Mesuré : `derived_from = <parent>`, puis `NULL` après un seul coup de plus sur la dérivée. Le commentaire dit *« `derived_from` perd son `atMove` »* : il perd **tout** | Perte de donnée silencieuse, dans la base, sur la seule colonne qui relie deux parties. Et `on delete set null`, testé en pgTAP, protégeait précisément ce lien |
| 3 | 🔴 bloquant | `packages/simulation/src/saved-match.ts:554` | **Vider ce que le moteur a répondu — `events: played.events` → `events: []` — ne fait rougir AUCUN test.** Mesuré : `RED=0` sur la suite entière, 2627 tests, dépôt à 100 %. Rien ne lit le contenu de `Answer.lines` ni celui de `moves.jsonl` : le seul test de bout en bout vérifie que **le fichier existe** (`scripts/replay.test.ts:973`), et tous les autres partent de `LinePlayed` fabriqués à la main | « Ce que le moteur a répondu est gardé » est la phrase centrale de la story, et elle n'est tenue par rien. Un jour où quelqu'un touche `playOn`, le témoin peut devenir vide, ou porter le mauvais camp, sans qu'un seul test bouge |
| 4 | 🔴 bloquant | critères de fin | **Deux critères de fin ne sont pas tenus** : `/simulation` n'écrit pas par la porte, et le rejeu ne signale aucune dérive. Les deux sont déclarés dans le compte rendu, sous *« ce qui n'a pas été fait »* — mais ce sont des **critères de fin**, pas des options. Pire : une partie commencée au terminal puis continuée dans le navigateur voit son `moves.jsonl` **décrocher en silence** de `match.json`, puisque la page ajoute des lignes tapées sans ajouter de coup | La story ne peut pas être close telle quelle. Soit on livre les deux, soit l'un des deux sort de la story **et son critère de fin est récrit** |
| 5 | 🟠 majeur | `packages/simulation/src/match-store-db.test.ts:71-75` | **La fausse base n'applique pas la cascade**, alors que les 59 tests pgTAP la prouvent (`supabase/tests/match.test.sql:227`, *« effacer une partie efface ses coups »*). Donc le test *« replaces the match row rather than writing it twice »* passe au vert sur un comportement que la vraie base contredit, et *« what the two supports must answer identically »* ne compare que **fichiers et mémoire** — jamais la base, le seul support où l'égalité est fausse | C'est le constat 1 qui n'a pas été vu : le dépôt contient les deux moitiés de la preuve, dans deux langages, et personne ne les a mises face à face |
| 6 | 🟠 majeur | `HANDOVER-STORY-4.2.md:141` | **Le test nommé comme preuve de la règle neuve ne tient pas cette règle.** Le compte rendu annonce *« `matchOf` ne lit plus les réglages de la partie → 25 rouges, dont « replays with ITS numbers, not with the ones default.json holds today » »*. J'ai cassé cette ligne (lecture de `@card/rules/default.json` à la place de `saved.rules`) : **2 rouges**, et le test cité **n'en fait pas partie**. Il passe toujours, parce que son `today` n'est passé à personne et que `expect(today.handSize).toBe(1)` est une tautologie. La règle est tenue — mais par **l'autre** test, le cas témoin *« shows the difference… »* | La règle est couverte, donc le défaut n'est pas dans le code : il est dans la preuve. Un faux test au vert + une mesure de 25 qui ne se reproduit pas, exactement le motif que `build-test-dev-commands.md` décrit |
| 7 | 🟠 majeur | `match-log/src/entry.ts:183`, `129`, `id.ts:103`, `saved-match.ts:1614` | **Le code mort est plus large que déclaré.** Le compte rendu en reconnaît deux (`theyAgree`, `driftOf`) ; il y en a **cinq** : `theyAgree`, `driftOf`, `driftSays`, `timeOfMatchId`, et `Replayed.lines`, déclaré sur le type du rejeu et **jamais posé par personne**. Et la story **et** le commentaire SQL affirment que la duplication `played` / `match_move.typed` est *« gardée par un test »* : elle ne l'est pas — rien n'appelle `theyAgree`, et les deux **divergent déjà en base** (constat 1) | Une affirmation plus forte que la preuve, à deux endroits qu'on relira dans six mois |
| 8 | 🟠 majeur | `match-store-db.ts:105` · migration l. 147-150 | **La colonne `action` n'est jamais écrite** : `rowOfMove` pose `action: null`, toujours. Le commentaire SQL dit *« Absente quand la ligne n'était pas une action valide »*, ce qui laisse croire qu'elle est remplie le reste du temps. Écart **non déclaré** — le compte rendu déclare `updated_at`, pas celui-là | Une colonne qui ment sur elle-même. À remplir, ou à retirer, comme `updated_at` |
| 9 | 🟠 majeur | `STORY-4.2…md:129` · compte rendu, point 1 | **La raison donnée pour la colonne `played` ne tient pas telle qu'elle est écrite.** « Redécouper la ligne pour en retirer le camp » n'a rien d'approximatif : `typed` **est** construit comme `` `${side} ${action}` `` (`saved-match.ts:554`), et `side` est une colonne à côté — l'action est exactement `typed.slice(side.length + 1)`. **Mais la colonne est quand même justifiée**, pour une raison que personne n'a écrite : une partie **dérivée** porte dans `played` les lignes de sa mère, qui n'ont jamais été jouées sous son identifiant. Mesuré : dérivée à `played = 3` pour **1** coup joué. Reconstruire était donc impossible — pas risqué | La décision est bonne, l'argument est faux. Un relecteur suivant lira l'argument |
| 10 | 🟡 mineur | `Docs/commandes/README.md:36-46` | La section neuve **« Pour la base de données » a été insérée au milieu du tableau de l'application web** : `npm run build` et `npm run lint` sont maintenant listés comme des commandes de base de données | La règle « toute commande neuve reçoit sa ligne » est tenue ; c'est la table d'à côté qui est cassée |
| 11 | 🟡 mineur | `notes.ts:35` · `match-store-db.ts:8,43,162,192` | **Deux comptes faux dans les commentaires** : *« Les trois gravités »* pour `LEVELS`, qui en porte **deux** — et son propre test dit *« has two »* ; *« quatre verbes »* / *« quatre appels »* / *« les quatre calls »* pour `Rows`, qui en porte **trois** (`insert`, `select`, `remove`), ce que le glossaire écrit correctement | Un compte dans un commentaire se recopie ; celui-ci est déjà recopié quatre fois |
| 12 | 🟡 mineur | `notes.ts:98-105` · `scripts/match-command.test.ts:120` | Le commentaire de `notKept` dit *« la partie continue »* et le titre du test dit *« and the match goes on »*, alors que l'écart n° 5 assumé fait exactement le contraire : on relance et on sort à 1. Le test vérifie bien `status === 1` — c'est son **titre** qui est faux | Un titre de test faux est ce qui rend un faux test invisible la fois suivante |
| 13 | 🟡 mineur | migration l. 39-44 | Le commentaire de la colonne `id` présente encore `gen_random_uuid()` comme **le** choix, avec le raisonnement d'avant. Or la décision A a été **reprise par l'utilisateur** : l'identifiant est fabriqué en TypeScript, en version 7, et le défaut ne sert jamais. Le fichier SQL est le seul endroit qui dise encore l'inverse | Le lecteur du schéma conclura que les identifiants sont au hasard |
| 14 | 🟡 mineur | messages | Deux phrases qui ne collent pas au support base : `delete` imprime *« and its whole folder in …/matches/ »* pour une partie qui n'a pas de dossier ; le journal technique dit *« match played »* pour un `rename`, qui ne joue rien — alors que `notes.ts` promet *« trois faits »* dont « une partie a avancé » | Rien ne casse ; les deux phrases trompent |
| 15 | 🟡 mineur | `STORY-4.2.1…md:21` | **La décision D7, tranchée par l'utilisateur** (*« ok pour B »* : une écriture à chaque fin de tour, pour éviter *« beaucoup trop d'appels »*) est renversée par la 4.2, qui prend l'option C, une ligne par coup. Le renversement est **justifié** dans la story, mais il n'est **nommé nulle part** comme un renversement de D7 | Une décision de l'utilisateur disparaît sans qu'on puisse retrouver où elle est passée. Et, de fait, l'implémentation fait **les deux** : une ligne par coup **et** la ligne de la partie réécrite à chaque commande |
| 16 | 🟡 mineur | `HANDOVER-STORY-4.2.md:34` | *« les cinq des réglages de `saved-match.test.ts` »* : il y a **trois** `it(` neufs dans ce fichier, mesurés sur le diff | Une mesure de plus qui ne se reproduit pas |
| 17 | 🟡 mineur | `Docs/architecture/replaying-a-match.md` | Document neuf **qu'aucun fichier ne référence** (grep sur tout le dépôt), et qui crée un dossier `Docs/architecture/` à côté du fichier `Docs/architecture.md` — l'arborescence de `project-structure-module-organization.md` ne connaît ni l'un ni l'autre. Et **aucun ADR** n'est écrit pour `MatchStore` ni pour les deux dépendances neuves, là où `CardStore` a l'ADR-20 | Un document que personne ne trouvera, et une décision technique de la taille d'un ADR qui n'en a pas |
| 18 | 🟡 mineur | migration l. 128-134 | `match_move.scope` n'est lié par aucune contrainte au `scope` de sa partie : rien n'empêche un coup `prod` sous une partie `local`, et la lecture, qui filtre sur `scope`, ne le verrait jamais | Aujourd'hui les écritures posent toujours le même ; une contrainte le dirait pour toujours |

### Les trois points que le développeur soumet — ma réponse

1. **La colonne `played` : à garder.** Mais pas pour la raison écrite. Le découpage de `typed` est exact, pas risqué (constat 9) ; ce qui rend la reconstruction **impossible**, c'est la partie dérivée, dont `played` porte des lignes jouées sous un autre identifiant — mesuré. Et la réponse à *« qu'est-ce qui les empêche de divergir ? »* est : **rien**. `theyAgree` n'est appelé par personne, et les deux divergent déjà dans la base locale. Donc : garder la colonne, récrire l'argument, et brancher la confrontation.
2. **`theyAgree()` : à brancher, pas à retirer.** Le constat 1 est précisément ce qu'elle aurait vu, et elle a un appelant évident : `npm run replay`, qui lit déjà `played` et peut lire `moves(id)` par la même porte. Et au même endroit, `driftOf` + `driftSays` répondent au critère de fin n° 3. Les trois se branchent dans le même geste ; `driftSays` et `timeOfMatchId` restent à décider.
3. **La page `/simulation` : ce n'est pas un écart acceptable**, parce que le critère de fin la nomme (constat 4). Deux sorties honnêtes : la livrer, ou sortir la page de **cette** story — dans une story numérotée, pas dans une ligne de compte rendu — et récrire le critère de fin en conséquence. Ne pas oublier qu'aujourd'hui la page ne se contente pas d'ignorer `--store db` : elle n'écrit **aucun** témoin, même en fichier.

### Les deux questions qu'il pose en plus

- **Le test du `warn` par `chmod 0o400`** : sa réserve est juste, et il y a mieux, en une ligne — faire de `match.json` **un dossier** au lieu d'un fichier. `writeFileSync` échoue alors sur `EISDIR` quel que soit l'utilisateur, root compris. Je n'ai pas écrit le test (je ne corrige rien), mais le mécanisme ne dépend d'aucune permission.
- **La conversion `as unknown as SupabaseLike`** : elle ne prouve rien, c'est exact, et c'est le prix normal d'un type à nous. Ce qui la rend acceptable, ce sont les 6 tests de `rowsInSupabase` contre un client d'essai. Je ne compte pas ça comme un constat.

### Les règles du dépôt

| Règle | Verdict |
|---|---|
`destructive-migrations.md` | **non applicable, et correctement traité** : deux `create table` sur une base vide, aucune opération destructive, et la story le dit |
`rpc-onchangeremote.md` · `legend-state-create-updated-at.md` | **non applicables** : aucun observable Legend State, aucune RPC, aucune création optimiste. Toutes les écritures passent par la clé de service, côté serveur. *(La colonne `updated_at` n'est jamais écrite — constat déjà déclaré par le développeur, et il n'y a pas de déclencheur `handle_times` dans ce dépôt.)* |
`packages/engine` n'importe rien | tenu — `npm run typecheck:engine` et le test d'isolation passent |
`packages/match-log` a son test d'isolation | **oui**, `dependencies.test.ts`, 5 tests : une seule dépendance déclarée, aucune dev, aucun import hors `@card/engine`, ni Node ni base ni DOM dans le code livré, aucune lecture de fichier. Même forme que `engine` et `card-text` |
pas de fichier de code à la racine de `src/` | tenu |
commande neuve documentée | tenu pour les quatre `db:*` (`Docs/commandes/base.md` + lignes du `README`), à l'erreur de placement du constat 10 près |
glossaire | 11 entrées neuves, cohérentes ; deux comptes du code les contredisent (constat 11) |
parler clair · langue | code en anglais, documentation en français, respecté. Les deux entrées ajoutées à `parler-clair.md` sont justifiées : elles viennent de phrases réelles de l'utilisateur, citées |
ménage | **tenu** : `packages/simulation/matches/` ne porte que les deux parties de l'utilisateur, toutes deux migrées avec leurs `rules`, `played: 0`. Mes vérifications ont joué sous `CARD_SIMULATION` dans des dossiers temporaires. Aucun serveur laissé en marche ; la pile Supabase est arrêtée |
version | pas de bump, et c'est correct : rien de ce lot n'est visible par le joueur |

### Les sept lignes cassées — ce que ça donne chez moi

Je les ai rejouées, une par une, sur la suite entière, avec restauration vérifiée par `cmp`.

| La ligne cassée | Annoncé | Obtenu | Le test nommé rougit-il ? |
|---|---|---|---|
`checkedToAppend` ne refuse plus rien | 7 | **8** | oui, les deux |
le fichier des coups est réécrit | 3 | **6** | oui |
les lignes vides ne sont plus écartées | 9 | **17** | oui |
le numéro de ligne part de 0 | 2 | **2** | oui, nommément |
`matchesHeld` efface une partie inconnue | 1 | **1** | oui, nommément |
`matchOf` ne lit plus les réglages de la partie | **25** | **2** | **non** — voir le constat 6 |
`checkedLog` accepte une partie sans réglages | 1 | **1** | oui, nommément |

Les écarts à la hausse viennent probablement d'une mutation un peu différente de la sienne, et vont dans le bon sens. **Le seul qui compte est le sixième**, et il ne va pas dans le bon sens.

J'en ai ajouté un huitième, que la story réclame et que personne n'avait tenté :

| La ligne cassée | Rouges |
|---|---|
`playOn` n'enregistre plus ce que le moteur a répondu — `events: []` | **0** |

## Ce qui est bien fait

- **Les 59 tests pgTAP, exécutés, passent** — et ils ne se contentent pas de la structure : RLS activé *et* forcé, absence de politique, `anon` et `authenticated` refusés en lecture **et** en écriture, la cascade avec son cas témoin, `set null` avec son témoin, le défaut de `played`, les domaines refusés en 23514. C'est le meilleur niveau de preuve du lot.
- **`packages/match-log` est propre** : son test d'isolation, et 35 tests dont ceux de `driftOf` couvrent les six façons de diverger, la première d'abord, et la coupure d'un événement trop long.
- **Les réglages sur la partie** ferment un vrai défaut, et le cas témoin le prouve pour de bon.
- **La partie de référence du §11 du PRD se rejoue au même mat**, après modification de son fichier commité.
- **La documentation** — `Docs/commandes/base.md`, les deux pages de commandes, le décalage des ports — est utilisable par quelqu'un qui arrive.
- **L'étude de Duelyst** dit franchement ce qu'elle n'a pas pu établir, et sa condition « on n'installe pas une bibliothèque sans l'appeler » a été respectée pour pino.
- **Aucun secret**, nulle part, et un test épingle le préfixe qui n'y est pas.

## Ce que je recommande

1. **Cesser de réécrire la ligne de la partie, ou cesser de cascader** (constats 1 et 2). La forme qui ferme les deux d'un coup est un `update` sur les colonnes qui bougent — `played`, `name`, `updated_at` — et un `insert` au seul `start` ; `created_at` et `derived_from` cessent alors d'être perdus. Et **relire `derived_from`** dans `matchOfRow`.
2. **Faire que la fausse base cascade comme la vraie**, et faire entrer `matchesInDatabase` dans *« what the two supports must answer identically »* (constat 5). Sans ça la correction du point 1 ne sera pas tenue non plus.
3. **Tenir le témoin par un test qui lit son contenu** : un vrai coup joué, et `moves.jsonl` relu — camp, ligne tapée, événements du moteur (constat 3). La mesure à viser est : casser `events: played.events` doit faire rouge.
4. **Brancher `theyAgree` et `driftOf` au rejeu**, ce qui tient le critère de fin n° 3 et retire le code mort (constats 4 et 7).
5. **Trancher le sort de `/simulation`** : la livrer, ou la sortir de la story dans une story numérotée, et récrire le critère de fin (constat 4).
6. **Corriger la preuve de la règle des réglages** : le test nommé doit échouer quand la règle est cassée, ou le compte rendu doit nommer le cas témoin à sa place (constat 6).
7. **Remplir ou retirer `action` et `updated_at`** (constat 8).
8. Le reste des mineurs d'un coup : le tableau du `README`, les deux comptes des commentaires, le titre du test du `warn`, le commentaire de la colonne `id`, les deux phrases du support base, le renversement de D7 à écrire, le compte de « cinq » tests, le document orphelin, et la contrainte de `scope` sur `match_move`.

---

# Seconde passe — STORY 4.2

*Relu le 2026-11-30, après les corrections. La première passe reste au-dessus, telle quelle.*

## Verdict : ❌ NON CONFORME

**Les dix-huit constats sont traités, aucun écarté, et j'ai vérifié chacun en exécutant — y compris les quatre bloquants, mesurés contre la base locale.** Mais la correction du constat 4 a **cassé le critère de fin n° 3 en le livrant** : brancher `theyAgree` et `driftOf` au rejeu fait désormais **crier au loup sur toute partie saine** — sur **chaque** partie que la base porte, et sur **chaque** partie dérivée, sur les deux supports. Les deux sont mesurés ci-dessous, et aucun test ne les voit.

## Les mesures — toutes réexécutées par moi

| Commande | Annoncé | Obtenu |
|---|---|---|
| `npm test` | 2652 tests, 77 fichiers | **2652 tests, 77 fichiers, 0 rouge** — `Test Files 77 passed (77)`, les deux lignes lues |
| `npm run coverage` | 100 % — 4438 instr., 3041 branches | **100 % — 4438/4438, 3041/3041, 787/787 fonctions, 3762/3762 lignes** — exact |
| `npm run typecheck` | 0 | **0** |
| `npm run typecheck:engine` | 0 | **0** |
| `supabase test db` | 63 PASS | **Files=1, Tests=63, Result: PASS** |
| les 9 fichiers neufs, comptés avec vitest | 144 | **144**, fichier par fichier, exactement la ventilation du compte rendu |

**La pile Supabase.** Elle tournait quand j'ai commencé, je l'ai laissée en marche. `supabase test db` fait un `db reset` : les trois lignes que le développeur avait laissées sous `scope = 'local'` ont donc disparu avec lui — c'était le prix des 63 tests pgTAP, et il le disait lui-même (*« un `npm run db:reset` les efface »*). **Mes propres lignes sont effacées** : `match` et `match_move` sont à zéro ligne. Aucune partie laissée dans `packages/simulation/matches/`, qui ne porte que les deux de l'utilisateur ; tout a été joué sous `CARD_SIMULATION`. Aucun serveur lancé.

## Les dix-huit constats, un par un

| # | État | Ce que j'ai vérifié, et comment |
|---|---|---|
| 1 🔴 | ✅ **traité** | `keep()` fait un `select` puis un `insert` à la naissance, un `update` de `name`/`played`/`updated_at` ensuite (`match-store-db.ts:189-206`). **Mesuré en vraie base** : 1 `start` + 3 coups + 1 `rename` → `played = 3` et **3 lignes** dans `match_move`, numérotées 1-2-3, `created_at` à la naissance (`17:11:49`), `updated_at` au renommage (`17:11:51`). Tenu par *« NEVER deletes the match row to write it again, which would take its moves »* |
| 2 🔴 | ✅ **traité** | `derived_from_move` ajoutée, `matchOfRow` relit les deux. **Mesuré** : dérivée `01a22d71-7715…`, `derived_from = 01a22d70-fdd8…`, `derived_from_move = 1` — **et les deux tiennent encore après un coup de plus** |
| 3 🔴 | ✅ **traité, mieux qu'annoncé** | `events: played.events` → `events: []` donnait **0 rouge** ; il en donne **5**, pas 3 : les trois nommés de `saved-match.test.ts` **et** deux de la page. Chacun lit le contenu — les types d'événements, le camp, la ligne tapée |
| 4 🔴 | ⚠️ **à moitié** | Critère 2 tenu : la page écrit par `matchesInFiles()` + `appendAll` (`apps/web/lib/simulation.ts:210-217`), `keepMatch`/`forgetMatch` retirés. Le troisième critère est sorti dans une story numérotée, 4.2.2, et le critère de fin est récrit — forme correcte. **Mais le critère 3 ne marche pas** : voir les constats 19 et 20 |
| 5 🟠 | ✅ **traité** | La fausse base cascade (`match-store-db.test.ts:120`), et la comparaison s'appelle *« what the THREE supports must answer identically »* (l. 423) |
| 6 🟠 | ✅ **traité** | Test récrit : la partie porte `handSize: 2, activationsPerTurn: 3`, et le test lit `match.sides.lower.hand.length` et `match.rules.activationsPerTurn`. **Cassé la lecture** (`const { rules } = saved` → `default.json`) : **3 rouges**, et *« replays with ITS numbers… »* **rougit nommément** — `expected 4 to be 2`. Le compte rendu dit 3 : exact |
| 7 🟠 | ✅ **traité, les cinq** | `grep` hors tests : `theyAgree`, `driftOf`, `driftSays` ont un appelant (`drift.ts`, appelé par `scripts/replay.ts:102`) ; `timeOfMatchId` retiré (il n'en reste qu'un commentaire qui dit pourquoi) ; `Replayed.lines` retiré, avec un commentaire à sa place |
| 8 🟠 | ✅ **traité** | `action` absente de la migration et de `rowOfMove` ; `updated_at` remplie par le `update` — **lu en base**, `17:11:51.067+00` |
| 9 🟠 | ✅ **traité** | La vraie raison est écrite dans la story (l. 149) **et** dans le commentaire SQL (l. 92-101), la fausse nommée comme fausse à côté. **Et je l'ai remesurée** : dérivée à `played = 3` pour **1** coup — exact |
| 10 🟡 | ✅ **traité** | `build` et `lint` ont leur section, *« Pour fabriquer et relire l'application »* |
| 11 🟡 | ⚠️ **à moitié** | *« les deux gravités »* corrigé ; `Rows` porte maintenant **vraiment** quatre verbes, `update` ajouté. **Mais le glossaire de `language.md:182` dit « quatre verbes » et n'en liste que trois** — voir le constat 21 |
| 12 🟡 | ✅ **traité** | *« and fails rather than going on »*, et le commentaire de `notKept` dit qui continue et qui échoue |
| 13 🟡 | ✅ **traité** | Le commentaire de `id` dit que l'identifiant vient de `newMatchId()` et que le défaut ne sert à rien |
| 14 🟡 | ✅ **traité** | `BEGAN` / `PLAYED` / `CHANGED` séparés, 4 tests dont un cas témoin. Le reste — *« look in …/matches/ »* — est **déclaré** dans le compte rendu avec son coût mesuré (un champ sur `Context`, 26 contextes). Déclaration honnête, pas un défaut tu |
| 15 🟡 | ✅ **traité** | Encadré *« Ceci renverse la décision D7 »*, avec les deux citations et ce qui a changé |
| 16 🟡 | ✅ **traité** | Corrigé en trois, et le tableau dit 8 pour ce fichier en l'expliquant |
| 17 🟡 | ✅ **traité** | **ADR-21 existe** (`Docs/architecture.md:603`), le diagramme y renvoie, et `Docs/architecture/` entre dans l'arborescence |
| 18 🟡 | ✅ **traité** | `foreign key (match_id, scope) references public.match (id, scope)`, avec la contrainte d'unicité que Postgres exige. Les 63 tests pgTAP passent |

**Aucune raison d'écartement n'a été écrite, parce qu'aucun défaut n'a été écarté.** Les deux réserves de la première passe que le développeur soumettait ont été essayées, pas évitées : le test du `warn` passe par un **dossier à la place de `moves.jsonl`** après avoir mesuré que ma suggestion — le dossier sur `match.json` — faisait échouer la **lecture** avant l'écriture. Sa correction de ma suggestion est juste, et il l'a mesurée.

## Les constats neufs

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 19 | 🔴 bloquant | `packages/match-log/src/entry.ts:100-102` | **Sur le support « base », toute partie saine est signalée comme ayant dérivé.** `driftOf` compare les événements par `JSON.stringify`, donc **par l'ordre des clés** — et `jsonb` réordonne les clés en les écrivant. Mesuré : le moteur rend `{"type":"consecrated","side":"lower",…}`, la base rend `{"side": "lower", "type": "consecrated", …}`, et `npm run replay --store db --scope local --from <uuid>` imprime sur la sortie d'erreur : `⚠ the engine no longer answers what it answered — move 1 ("lower consecrate:white"): the engine answers {"type":"consecrated",…} where it answered {"side":"lower",…}`. **La même partie en fichiers est silencieuse** — `JSON.stringify` y garde l'ordre d'insertion | Le critère de fin n° 3 est **inversé sur le support pour lequel la story existe** : l'avertissement part sur **chaque** partie, donc il ne veut plus rien dire, et le jour où le moteur changera pour de vrai personne ne lèvera les yeux. `jsonb` trie par longueur puis par octets, donc tout événement portant `side` **et** `type` est touché — c'est-à-dire presque tous. Et rien ne peut l'attraper : aucun test ne touche la vraie base, et la fausse base rend les objets tels qu'on les lui a donnés |
| 20 | 🔴 bloquant | `packages/simulation/src/drift.ts:71-76` | **Toute partie dérivée qui a joué au moins un coup est signalée comme ayant décroché.** `theyAgree(saved.played, recorded)` compare les lignes de la partie au témoin — et une partie dérivée porte dans `played` **les lignes de sa mère**, jouées sous un autre identifiant. C'est exactement le fait que la story écrit trois lignes plus haut pour justifier la colonne `played`. Mesuré sur **les deux supports** : `⚠ this match and what was recorded of it no longer line up: 3 lines typed, 1 moves recorded`, sur une dérivée parfaitement saine | Le même avertissement que le constat 19, par une autre porte. Et il est plus gênant encore, parce qu'il **court-circuite** la comparaison des événements : `driftIn` rend tout de suite, donc sur une dérivée la vraie dérive du moteur ne serait **jamais** cherchée. Les 8 tests de `drift.test.ts` ne portent aucune partie dérivée — le mot « derived » n'apparaît ni dans le test ni dans `drift.ts` |
| 21 | 🟡 mineur | `.claude/rules/language.md:182` | Le glossaire dit *« quatre verbes »* et en liste **trois** : `Rows` — `insert · select · remove`. `update` y manque. Le constat 11 a été fermé dans le sens inverse de celui que je décrivais — en ajoutant le quatrième verbe au code, ce qui est le bon choix — mais le glossaire, qui était la source juste, n'a pas suivi | Le glossaire est maintenant le seul endroit qui se contredise lui-même, et c'est celui qu'on cite comme référence |
| 22 | 🟡 mineur | `STORY-4.2…md:97-127` | **Le schéma SQL de la story n'est plus celui de la migration**, à trois endroits : il porte encore `action jsonb` *(retirée au constat 8)*, il ignore `derived_from_move` *(ajoutée au constat 2)*, et il écrit `text` là où la migration pose les domaines `public.scope` et `public.side`. La story note pourtant les écarts de `played` et de `derived_from` juste en dessous | Le bloc de la story est ce qu'on lira pour comprendre la table. Deux colonnes y sont fausses dans les deux sens |

## Ce qui est bien fait

- **Les quatre bloquants sont traités pour de bon, et chacun se remesure.** Les trois lignes en base après quatre commandes, la dérivation entière après un coup de plus, les 5 rouges du témoin, les 3 rouges des réglages avec le test nommé qui rougit lui-même : j'ai relancé les quatre mesures et les quatre tiennent.
- **Le compte rendu ne s'embellit plus.** Il corrige deux de ses propres mesures du 29, nomme sa tautologie, et explique la leçon de méthode — `Test Files` et non `Tests` — qui l'avait cachée. Les chiffres qu'il annonce sont ceux que j'obtiens, sans exception.
- **La seule réserve écartée l'a été en l'essayant**, et en corrigeant ma suggestion sur la base d'une mesure.
- **La partie de référence du §11 du PRD se rejoue au même mat** — 54 coups, 1714 lignes — et son rejeu ne signale **rien**, ce qui est la bonne réponse.
- **Le signalement de dérive marche, sur les fichiers** : un événement falsifié à la main donne `⚠ … move 2 ("lower endTurn"): the engine answers 3 event(s) where it answered 4`. C'est la preuve que les constats 19 et 20 portent sur la lecture, pas sur l'idée.

## Ce que je recommande

1. **Comparer les événements par leur contenu, pas par l'ordre de leurs clés** (constat 19). Un `JSON.stringify` avec un trieur de clés suffit, ou une comparaison récursive. **La mesure à viser** : `npm run replay --store db --scope local --from <une partie saine>` ne doit **rien** imprimer sur la sortie d'erreur — et un test doit tenir ça, avec un cas témoin où l'ordre diffère **et** la valeur aussi.
2. **Ne pas confronter la source et le témoin sur une partie dérivée** (constat 20), ou ne les confronter que sur la queue de `played` qui a été jouée sous cet identifiant. **La mesure à viser** : une dérivée saine est silencieuse, un test nommant la dérivation l'épingle, et un cas témoin — une dérivée dont le témoin a vraiment perdu un coup — parle encore.
3. Les deux mineurs : la ligne du glossaire, et le bloc SQL de la story.

**Je ne clos pas cette story.** Le critère de fin n° 3 n'est pas tenu, et il ne l'est pas sur le support que la story a été écrite pour servir.

---

# Troisième passe — STORY 4.2

*Relue le 2026-11-30, après les corrections des deux bloquants neufs. Les deux passes précédentes restent intactes au-dessus.*

## Verdict : ❌ NON CONFORME

**Le constat 19 est fermé pour de bon** — `written()` neutralise le réordonnancement de `jsonb`, je l'ai éprouvé contre la vraie base dans les trois sens : silence sur une partie saine, dérive nommée quand un **compte** change, dérive nommée quand une **valeur** change à l'intérieur d'un objet dont Postgres a réordonné les clés. **Le constat 20, non** : une partie dérivée qui a joué un coup est **toujours** signalée comme ayant décroché, sur les deux supports — la correction a traité le décalage et laissé la cause intacte, et la mesure qui dit le contraire porte sur le seul cas où la comparaison ne compare rien.

## Les mesures, toutes réexécutées

| Commande | Annoncé | Obtenu |
|---|---|---|
| `npm test` | 2664 / 77 fichiers | **2664 tests, 77 fichiers, 0 rouge** — les deux lignes lues |
| `npm run coverage` | 100 % — 4450 instr., 3051 branches | **100 % — 4450/4450, 3051/3051, 790/790 fonctions, 3770/3770 lignes** — exact |
| `npm run typecheck` · `typecheck:engine` | 0 | **0** et **0** |
| `supabase test db` | 63 PASS | **Files=1, Tests=63, Result: PASS** |
| les tests neufs de cette passe | 4 de `written`, 1 de `driftOf`, 5 de la dérivation | **`entry.test.ts` passe de 26 à 31, `drift.test.ts` de 8 à 15.** Les cinq titres de `written` et des clés inversées existent, nommément |

## Le constat 19 — fermé, et éprouvé contre le vrai réordonnancement

**C'est bien Postgres qui réordonne, et je l'ai lu dans la colonne**, pas dans un objet fabriqué :

```
select events->0 → {"side": "lower", "type": "consecrated", "color": "white", "count": 1}
```

là où le moteur rend `{"type":…,"side":…,"color":…,"count":…}`. `jsonb` trie par longueur puis par octets, donc presque tout événement est touché. Les trois mesures, sur une partie jouée en base avec `--store db --scope local` :

| Ce que j'ai fait | Ce que `npm run replay --from` a dit sur la sortie d'erreur |
|---|---|
| rien — la partie telle qu'elle a été jouée | **silence** *(c'est la bonne réponse, et c'était l'avertissement en pure perte de la seconde passe)* |
| `update … set events = jsonb_build_array(events->0)` sur le coup 2 | `⚠ … move 2 ("lower endTurn"): the engine answers 3 event(s) where it answered 1` |
| `update … set events = jsonb_set(events,'{0,color}','"black"')` sur le coup 1 | `⚠ … move 1 ("lower consecrate:white"): the engine answers {"color":"white",…} where it answered {"color":"black",…}` |

La troisième est celle qui compte : la valeur change **à l'intérieur** d'un objet dont les clés sont revenues dans un autre ordre, et c'est bien la valeur qui est nommée. `written()` trie à tous les étages et garde l'ordre des tableaux — les cinq tests le disent, et la mesure le confirme.

## Le constat 20 — pas fermé, et la cause est ailleurs que là où elle a été cherchée

### Ce que j'ai mesuré

Une partie en base, trois coups, puis une dérivée au coup 1, puis **un coup joué sur la dérivée** :

```
⚠ this match and what was recorded of it no longer line up: 2 lines of its own, 1 moves recorded
```

**Exactement le même faux avertissement que la seconde passe**, avec la phrase neuve. Et **sur les deux supports** : en fichiers, la même manipulation donne la même ligne, mot pour mot.

### Pourquoi

`itsOwnFrom` est juste, mais il corrige la moitié du décalage. **La cause est que la ligne qui crée une dérivée n'est jamais écrite dans son témoin** :

- `playOn` rend bien `lines: recorded` *(`saved-match.ts:559`)* ;
- la branche de la dérivation rend `{ match, text }` et **laisse tomber `played.lines`** *(`saved-match.ts:1089-1092`)* ;
- les deux points d'entrée n'ajoutent que ce qu'on leur donne — `if (done.lines !== undefined) await appendAll(…)`, `scripts/match.ts:166`, et la même ligne dans la page.

Donc une dérivée a **toujours** une ligne à elle de plus que son témoin n'a de coups. Mesuré juste après la dérivation : `played_lines = 2`, `recorded = 0`. L'écart ne se referme jamais, et il s'affiche dès le coup suivant.

**Et ça rend tout le contrôle inerte sur une dérivée** : `driftIn` rend sur `theyAgree` et n'atteint **jamais** `driftOf`. Une vraie dérive du moteur sur une partie dérivée ne serait donc pas cherchée du tout.

### Ce que la mesure annoncée mesurait

Le compte rendu écrit *« Mesuré en base : une dérivée rejouée ne dit plus rien »*. C'est vrai — **pour une dérivée qui n'a pas encore joué**, dont le témoin est vide. `driftIn` rend `[]` à la première ligne : `if (recorded.length === 0) return []`. **Le silence ne vient pas de la correction, il vient de l'absence de témoin.** C'est la forme exacte que `build-test-dev-commands.md` décrit — *« une cause voisine qui suffit »* —, et c'est la deuxième fois dans cette story qu'une mesure annoncée porte sur le cas d'à côté.

### Et le test qui prétend le tenir fabrique un témoin que le programme n'écrit jamais

`drift.test.ts:140` — *« says nothing when its witness holds exactly those moves »* — donne à `BRANCH` *(une ligne à elle)* un témoin **d'un coup**. Cette forme n'existe pas : le programme écrit **zéro** coup pour une dérivée d'une ligne. Le témoin est écrit à la main, ce qui est le bon réflexe et ce que le développeur a corrigé de lui-même — mais il est écrit **comme le code voudrait qu'il soit**, pas comme le programme le produit. D'où un test vert sur un défaut qui se voit à la première manipulation.

**Casser le décalage donne bien 3 rouges, nommément** — je l'ai mesuré, `itsOwnFrom` → `0` :

| Le test | Rougit ? |
|---|---|
| *« counts only the moves it played itself, from 1 »* | oui |
| *« says nothing when its witness holds exactly those moves »* | oui |
| *« says it decoupled when the witness holds its MOTHER's lines too »* | oui |

Donc ce qu'il dit de son faux test est exact : son témoin à la main rougit là où un témoin fabriqué ne rougissait pas. **Sa méthode est bonne ; c'est la donnée du témoin qui ne vient pas du programme.**

## Ce que `itsOwnFrom` a ouvert — répondu, et pas un trou

**Les coups de la mère ne sont plus comparés**, c'est exact. Ce n'est pas un trou, pour deux raisons que j'ai vérifiées :

1. **Ils sont rejoués quand même** — `replayedMoves` traverse toute la partie et ne rend que la queue — donc une dérive dans une ligne de la mère change l'état d'arrivée et ressort sur le **premier coup propre** de la dérivée. Elle est signalée, à un coup près.
2. **La mère porte son propre témoin**, et son rejeu la contrôle entière.

⚠️ **Mais ce n'est écrit nulle part.** Le commentaire de `itsOwnFrom` explique le décalage, pas ce qu'il cesse de vérifier. Un lecteur qui tombe dessus dans six mois conclura qu'une moitié de la partie n'est plus contrôlée. **Une ligne suffirait** ; je ne la compte pas comme un constat à part, elle part avec la correction du constat 20.

## Les deux mineurs — fermés

| # | Vérifié |
|---|---|
| 21 | `language.md:182` liste `insert · update · select · remove` — quatre, comme le dit sa phrase |
| 22 | Le bloc SQL de la story porte `derived_from_move`, la clé étrangère à deux colonnes, plus de colonne `action`, et une ligne qui dit que **la migration est la seule vérité** avec son chemin |

## Ce qui est bien fait

- **Le constat 19 est traité à la racine**, pas contourné : une fonction d'écriture canonique dans le paquet qui compare, cinq tests dont un cas témoin sur l'ordre d'un tableau, et une vérification contre le vrai réordonnancement de Postgres.
- **Il a trouvé seul une faute que je n'avais pas relevée** — son témoin fabriqué par la fonction qu'il juge — l'a mesurée, l'a corrigée, et l'a écrite. C'est la bonne direction, et c'est rare.
- **Les mesures annoncées sont exactes, les quatre.** 2664, 100 % sur quatre lignes, 63 pgTAP, zéro sur les deux `typecheck` : tout se reproduit chez moi.

## Ce que je recommande

1. **Écrire le coup de la ligne qui crée une dérivée.** La branche de `saved-match.ts:1089` doit rendre `lines: played.lines` comme les autres. **La mesure à viser** : juste après `at <n> <ligne>`, le témoin de la dérivée porte **un** coup, pas zéro ; puis un coup de plus, et `npm run replay --from` reste **silencieux** — sur les deux supports.
2. **Et refaire le témoin du test sur ce que le programme écrit**, pas sur ce que la comparaison attend : une dérivée d'une ligne a un témoin d'**un** coup, et c'est cette forme-là qu'il faut épingler. Un test de bout en bout qui dérive pour de vrai attraperait les deux.
3. **Une ligne sur ce que `itsOwnFrom` ne vérifie plus**, et pourquoi ce n'est pas grave.

**Je ne clos pas cette story.** Le critère de fin n° 3 — *« rejouer une partie signale au coup près… et dit quand la source et le témoin ont décroché »* — le dit encore quand ils n'ont pas décroché, dès qu'une partie dérivée joue un coup.

---

# Quatrième passe — STORY 4.2

*Relue le 2026-11-30. Les trois passes précédentes restent intactes au-dessus.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES — je ne clos pas

**Le constat 20 est fermé pour de bon**, et je l'ai éprouvé contre la vraie base dans les quatre sens : la branche porte enfin le coup qui l'a créée, rouvrir la branche et la mère est silencieux, et une dérive propre à la branche est **nommée au bon coup** — ce que le défaut rendait impossible. **Mais deux lignes de commentaire restent fausses ou manquantes**, dont une qui affirme le contraire de ce que cette relecture a établi, et la seconde est une demande de la troisième passe qui a disparu sans un mot. Les deux tiennent en une phrase chacune ; c'est tout ce qui me sépare de la clôture.

## Les mesures, toutes réexécutées

| Commande | Annoncé | Obtenu |
|---|---|---|
| `npm test` | 77 fichiers / 2664 tests, le compte ne bouge pas | **2664 tests, 77 fichiers, 0 rouge** — identique à la troisième passe, donc le compte ne bouge effectivement pas |
| `npm run coverage` | 100 % — 4450 instr., 3051 branches, 790 fonctions, 3770 lignes | **100 % — 4450/4450, 3051/3051, 790/790, 3770/3770** — exact, les quatre |
| `npm run typecheck` · `typecheck:engine` | 0 | **0** et **0** |
| `supabase test db` | — | **Files=1, Tests=63, Result: PASS** |

## Le constat 20 — fermé, mesuré quatre fois en vraie base

Une partie jouée sous `--store db --scope local`, dérivée au coup 1, **puis un coup joué sur la branche** — exactement le cas que j'avais reproduit :

| Ce que j'ai fait | Ce que j'ai obtenu |
|---|---|
| lire les deux tables juste après la dérivation | la branche porte `played_lines = 2`, **`recorded = 1`** — avant la correction c'était **0**, et l'écart ne se refermait jamais |
| un coup de plus sur la branche, puis `replay --from <branche>` | **silence** *(c'était `⚠ … 2 lines of its own, 1 moves recorded`)* |
| `replay --from <mère>` | **silence** |
| `update … set events = '[]'` sur le coup **1** de la branche | `⚠ … move 1 ("lower endTurn"): the engine answers 3 event(s) where it answered 0` |
| une seconde branche, deux coups à elle, et seul le **second** falsifié | `⚠ … move 2 ("upper endTurn"): the engine answers 3 event(s) where it answered 0` |

**La dernière est celle que j'ai ajoutée**, et c'est celle qui compte le plus : elle montre que **tous** les coups propres d'une branche sont contrôlés, chacun nommé à son vrai numéro — pas seulement le premier. Le défaut s'arrêtait sur le désaccord des comptes et n'atteignait jamais `driftOf` ; il l'atteint maintenant, sur la bonne queue de la partie.

### La ligne cassée — 2 rouges, nommément

`lines: played.lines` retiré de la branche qui dérive *(`saved-match.ts:1097`)* :

| Le test | Ce qu'il a dit |
|---|---|
| `scripts/replay.test.ts` — *« plays a match, replays it in both directions, and derives from the middle »* | `ENOENT … matches/<branche>/moves.jsonl` — **le témoin n'existe plus du tout** |
| `saved-match.test.ts` — *« derives no match at all when the move after `at` is refused »* | `expected undefined to deeply equal [['lower', 'lower consecrate:white']]` |

Deux, exactement comme annoncé. Fichier restauré, vérifié par `cmp`.

## Le témoin des tests — il vient maintenant du programme

C'était ma réserve de la troisième passe, et elle est levée **deux fois** :

- **Le test de bout en bout lit le vrai disque.** `replay.test.ts:826` lance la commande pour de vrai, puis relit `matches/<branche>/moves.jsonl` et affirme `[[1, 'upper endTurn']]`, des événements non vides, et **les cinq coups intacts de la mère**. Rien n'y est fabriqué.
- **Le témoin écrit à la main de `drift.test.ts:140` est désormais une forme que le programme produit.** `BRANCH` a une ligne à elle, son témoin porte **un** coup — et le programme en écrit bien un depuis la correction, là où il en écrivait zéro. Le test ne dort plus sur une donnée que rien ne crée.
- Et le cas témoin tient : *« derives no match at all… »* vérifie qu'une dérive **refusée** ne rend aucun coup, donc « un coup revient » ne pourrait pas passer pour n'importe quelle commande.

**La branche morte retirée en passant** — `played.lines === undefined` — est **déclarée** dans le compte rendu, avec la raison : la couverture l'a refusée parce que `playOn` rend toujours ses coups. C'est la bonne façon de le dire.

## Les deux réserves

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 23 | 🟡 mineur | `packages/simulation/src/drift.ts:45` | **Une phrase qui dit le contraire de ce qui a été établi** : *« Le défaut était dans la comparaison, pas dans les données. »* Elle a été écrite à la troisième passe, quand on croyait que le décalage était tout le défaut. La quatrième a prouvé l'inverse — **l'autre moitié était bien dans les données**, la branche qui dérive laissait tomber `lines` — et la phrase est restée telle quelle, dans le commentaire de la fonction qui n'en corrige qu'une moitié | C'est la règle du dépôt sur les sections écrites avant les corrections : elles mentent souvent. Celle-ci envoie le prochain lecteur chercher du mauvais côté, à l'endroit exact où il viendra lire |
| 24 | 🟡 mineur | `packages/simulation/src/drift.ts:35-47` | **La ligne que la troisième passe demandait n'est pas écrite, et son absence n'est pas déclarée.** `itsOwnFrom` dit *pourquoi* le décalage existe, jamais **ce qu'il cesse de vérifier** : les coups de la mère ne sont plus comparés. Le commentaire de `replayedMoves` dit qu'on traverse ses lignes — c'est la moitié — mais nulle part on ne lit que ses **événements** ne sont pas confrontés ici, ni pourquoi c'est sans danger : ils sont rejoués quand même, donc une dérive chez elle ressort au premier coup propre de la branche, et la mère porte son propre témoin | Un défaut écarté se déclare avec sa raison ; celui-ci a disparu en silence entre deux passes. Et sans cette phrase, un lecteur conclura qu'une moitié de la partie n'est plus contrôlée — ce qui est faux, et vérifiable en trois lignes |

## Ce qui est bien fait

- **La correction est à la racine et tient en une ligne.** `lines: played.lines` — un coup dérivé est un coup comme un autre — plutôt qu'un rattrapage dans la comparaison.
- **Les deux tests ajoutés portent sur le contenu**, pas sur des comptes : les événements du coup dérivé, le `moves.jsonl` relu sur le disque, la mère intacte. Et chacun a son cas témoin.
- **Il me donne raison sur les deux points et le dit sans l'enrober** : son décalage ne traitait qu'un bout, et sa mesure portait sur le voisin. Il nomme même la même faute dans son propre test. C'est la deuxième passe de suite où il trouve seul ce qu'il avait cru prouver.
- **Les mesures annoncées sont exactes, les quatre**, et le compte de tests qui ne bouge pas est vrai : les ajouts sont bien des assertions dans des tests existants.
- **Les six critères de fin sont tenus**, et le troisième — celui qui a coûté trois passes — l'est maintenant sur les **deux** supports, pour une partie ordinaire **et** pour une dérivée.

## Ce que je recommande

1. **Retirer la phrase du constat 23**, ou la récrire : le défaut était dans les **deux** — la comparaison **et** les données.
2. **Écrire la ligne du constat 24** sur ce que `itsOwnFrom` ne vérifie plus, et pourquoi ce n'est pas un trou.

Rien d'autre. **Le code est bon ; ce sont deux phrases.** Une fois écrites, cette story est close — tout le reste est mérité et mesuré.

---

# Cinquième passe — STORY 4.2

*Relue le 2026-11-30. Les quatre passes précédentes restent intactes au-dessus.*

## Verdict : ❌ NON CONFORME

**Les deux phrases que je demandais sont écrites, et elles disent exactement ce qu'il fallait** — la première n'affirme plus l'inverse de ce que la quatrième passe a prouvé, la seconde nomme ce que la comparaison cesse de vérifier, pourquoi c'est sans danger, **et** ce qui ne l'est pas. Le lot n'a bougé que là : un commentaire et le compte rendu. **Mais en vérifiant sa raison d'écartement, comme le dépôt l'exige, j'ai trouvé qu'elle est fausse sur la base** — et la vérification a mis au jour un défaut qui ne vient pas d'elle : **`delete` est impossible en base dès qu'une partie a une dérivée**, et les trois tests pgTAP qui prétendent le couvrir passent sur une forme de ligne que l'application n'écrit jamais.

## Les mesures

| Commande | Annoncé | Obtenu |
|---|---|---|
| `npm test` | 2664 verts | **2664 tests, 77 fichiers, 0 rouge** |
| `npm run typecheck` · `typecheck:engine` | 0 | **0** et **0** |
| `npm run coverage` | *(non annoncé, demandé par le coordinateur)* | **100 % — 4450/4450, 3051/3051, 790/790, 3770/3770** — inchangé, la couverture tient |

## Ce qui a bougé dans le lot — deux fichiers, et rien d'autre

Relevé sur les dates de modification de tout le lot : **`packages/simulation/src/drift.ts`** et **`implementation-artifacts/HANDOVER-STORY-4.2.md`**, tous les deux à 22:56. `saved-match.ts` est **octet pour octet** celui de la quatrième passe *(`cmp` contre ma copie)*. Et le changement de `drift.ts` est **uniquement du commentaire** : le diff ne touche aucune ligne de code, `itsOwnFrom` est inchangé. Exactement ce qui était annoncé.

## Les deux phrases — ✅ elles disent ce que je demandais

| Ce que je demandais | Ce qui est écrit |
|---|---|
| que la phrase n'affirme plus l'inverse | *« Mais ce décalage n'était que la moitié du défaut, et la phrase qui tenait ici disait le contraire… La quatrième passe a montré l'autre moitié, et elle **était** dans les données… Corrigé à la racine, dans `saved-match.ts`, et non ici. »* Elle garde l'ancienne phrase **citée comme fausse**, ce qui est mieux que de l'effacer : le prochain lecteur ne la retrouvera pas ailleurs en la croyant |
| nommer ce que la comparaison cesse de vérifier | *« Les événements des coups de la mère ne sont jamais confrontés sur la dérivée. Elle les rejoue… mais elle n'a aucun témoin à quoi les comparer. »* |
| et pourquoi c'est sans danger | *« ces coups-là sont vérifiés sur la mère, où leur témoin se trouve »* — et il ajoute de lui-même **ce qui n'est pas couvert** : *« une dérivée dont la mère a disparu ne fait plus contrôler ses premiers coups par personne »*. C'est plus que je ne demandais, et c'est la bonne façon d'écarter un défaut |

## Sa raison d'écartement, mise à l'épreuve — elle ne tient qu'à moitié

Il écarte le défaut en partie sur ceci : *« aller lire le témoin d'une autre partie demanderait qu'une dérivée ne se rejoue plus seule — et **sa mère peut avoir été effacée** »*. J'ai essayé, sur les deux supports.

| Support | Peut-on effacer une mère en gardant sa fille ? |
|---|---|
| **fichiers** | **oui.** Mesuré : `delete` de la mère réussit, la fille reste, son `match.json` garde `derivedFrom`, et la rouvrir est **silencieux**. La raison tient |
| **base** | **non.** Mesuré : `npm run match -- --store db --scope local <mère> delete` **échoue**, rien n'est effacé, et le joueur reçoit un message brut de Postgres |

```
delete from match failed: new row for relation "match" violates check
constraint "match_derived_from_is_whole"
```

Donc la raison est vraie sur les fichiers et fausse sur la base. **Ça ne renverse pas l'écartement** — il reste légitime, pour la moitié qui tient et parce que le défaut qu'il écarte est petit — **mais la phrase doit dire sur quel support elle parle.**

## Le constat neuf

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 25 | 🔴 bloquant | migration l. 111 et l. 129-132 · `supabase/tests/match.test.sql:261` | **Effacer une partie est impossible en base dès qu'une autre en est tirée.** `derived_from` est `on delete set null` ; `derived_from_move`, non. Postgres met donc la première à `null`, laisse la seconde à `1`, et la contrainte `match_derived_from_is_whole` **rejette la ligne** : l'effacement entier est annulé en 23514. Mesuré par la commande *(message brut au joueur, code de sortie 1, rien d'effacé)* **et** en SQL pur sur deux lignes nues. ⚠️ **Et les trois tests pgTAP qui prétendent le couvrir passent pour une raison voisine** : à la ligne 261 le test pose `derived_from` **sans** `derived_from_move`, une forme que l'application n'écrit jamais — et que la contrainte **accepte** parce que `false or (true and null)` vaut `null`, et qu'un `check` ne refuse que sur `false`. Vérifié en SQL : la ligne mi-remplie est acceptée, la ligne complète fait échouer l'effacement | Un verbe documenté — `delete`, et le glossaire lui promet *« tout ce qui a été gardé d'elle »* — est **cassé sur le support que la story a été écrite pour servir**, dans le cas le plus banal : on dérive pour essayer autre chose, puis on veut jeter la partie d'origine. Et la contrainte ajoutée à la correction du constat 2 ne tient pas ce qu'elle annonce : elle laisse passer la moitié des dérivations incomplètes. Les deux défauts se cachent l'un l'autre — c'est le trou de la contrainte qui rend le test pgTAP vert |

**Ce qu'il faudrait, et ce n'est pas à moi de le trancher** : soit `derived_from_move` part avec sa colonne sœur — un déclencheur, ou les deux colonnes remplacées par une seule donnée —, soit la contrainte cesse de regarder `derived_from_move` quand `derived_from` est nul. Dans les deux cas la contrainte doit se fermer sur le `null` *(un `is not true`, ou des `coalesce`)*, et **le test pgTAP doit poser les deux colonnes**, comme l'application le fait.

## Ce qui est bien fait

- **Les deux phrases sont meilleures que ma demande.** Il cite l'ancienne phrase comme fausse au lieu de l'effacer, et il déclare de lui-même le cas non couvert — celui qui, par un chemin que personne n'avait pris, mène au constat 25.
- **Le lot n'a bougé que là où il devait** : un commentaire, un compte rendu. Aucune ligne de code, `cmp` à l'appui.
- **Les mesures tiennent**, couverture comprise, que personne n'avait annoncée cette fois et que j'ai relancée.
- **Quatre passes de suite, il a traité chaque constat sans en écarter un seul en silence.** Le constat 25 n'est pas une rechute : c'est une pierre que personne n'avait retournée, et c'est sa propre phrase sur la mère effacée qui m'a dit où regarder.

## Ce que je recommande

1. **Rendre l'effacement d'une mère possible en base** (constat 25), et **fermer la contrainte sur le `null`** pour qu'elle refuse enfin une dérivation à moitié écrite.
2. **Donner au test pgTAP la forme que l'application écrit** — les deux colonnes — et garder le cas témoin. Sans ça la correction du point 1 ne serait pas tenue non plus.
3. **Dire sur quel support parle la phrase de la mère effacée** : vrai sur les fichiers, et sur la base seulement une fois le point 1 corrigé.

**Je ne clos pas cette story.** Les deux phrases étaient méritées ; ce qu'elles m'ont fait vérifier ne l'est pas.

---

# Sixième passe — STORY 4.2

*Relue le 2026-11-30. Les cinq passes précédentes restent intactes au-dessus.*

## Verdict : ✅ CONFORME — **la story est close**

**Le constat 25 est fermé, et il l'est de la seule façon qui marchait.** Les trois formes de clé étrangère étaient fausses — `set null` interdisait l'effacement, un déclencheur faisait oublier à la fille de quel coup elle était partie *(le bloquant B, réintroduit par son propre remède)*, `cascade` emporterait les dérivées — et la réponse était de regarder comment les fichiers font depuis toujours. J'ai tout remesuré contre la vraie base : l'effacement marche, la fille garde **ses deux** colonnes, la rouvrir est silencieux sur **les deux supports**, et la contrainte refuse enfin la moitié de lien qui rendait vert le test de l'effacement.

## Les mesures

| Commande | Annoncé | Obtenu |
|---|---|---|
| `npm test` | 77 fichiers / 2664 tests | **2664 tests, 77 fichiers, 0 rouge** |
| `npm run coverage` | 100 % | **100 % — 4450/4450, 3051/3051, 790/790, 3770/3770** |
| `npm run typecheck` · `typecheck:engine` | 0 | **0** et **0** |
| `supabase test db` | 67 PASS | **Files=1, Tests=67, Result: PASS** |

⚠️ **Un chiffre à corriger pour l'archive** : *« 67, un de moins »* se lit par rapport à sa version à déclencheur, pas par rapport à ce que le dépôt portait. La base de comparaison des cinq passes précédentes était **63**, donc le net est **+4** : les trois assertions neuves de l'effacement, plus celle de l'absence de clé étrangère. **Aucun test n'a disparu** — j'ai vérifié qu'il ne reste ni déclencheur sur les deux tables *(`pg_trigger` : zéro)* ni clé étrangère sur `match` *(`pg_constraint` : zéro)*, et que **la clé étrangère d'un coup est intacte**, ses deux colonnes et sa cascade comprises.

⚠️ **Et une chose que j'avais crue à tort depuis la deuxième passe** : `supabase test db` **ne remet pas la base à neuf**. Ma première mutation de la migration est passée au vert parce que la base portait encore l'ancienne. `Docs/commandes/base.md` dit la bonne manœuvre — `npm run db:reset && npm run db:test` — et c'est elle que j'ai employée ensuite. La documentation du dépôt était juste ; c'est moi qui ne l'avais pas suivie.

## Le constat 25 — fermé, remesuré sur les deux supports

| Ce que j'ai fait | Obtenu |
|---|---|
| mère + dérivée en base, `delete` de la mère par la commande | **marche** : `deleted <id> — 3 moves, and everything that was kept of it` *(c'était un `23514` brut et un code de sortie 1)* |
| lire la fille après coup | elle garde **les deux** colonnes : `derived_from = <la mère>`, `derived_from_move = 1` |
| rouvrir la fille orpheline, en base | **silence** — le bloquant B n'est pas revenu |
| et elle se rejoue encore | `replaying <id> — 3 moves` |
| falsifier son coup 2 par SQL | `⚠ … move 2 ("upper consecrate:black"): the engine answers 2 event(s) where it answered 0` — **une vraie dérive est toujours trouvée sur une orpheline** |
| la même manipulation en **fichiers** | identique : effacement, lien gardé, rejeu silencieux. **Les deux supports répondent pareil** |

### La contrainte est fermée sur l'inconnu — éprouvée en SQL pur

| La ligne posée | Avant | Maintenant |
|---|---|---|
| `derived_from` seul, sans le coup *(la forme que le test de l'effacement posait)* | **acceptée** — `false or (true and null)` vaut `null`, et un `check` ne refuse que sur `false` | **refusée**, `23514` |
| le coup seul, sans la partie d'origine | refusée | refusée |
| les deux remplies | acceptée | acceptée |
| une partie tirée d'elle-même | refusée | **toujours refusée** — `match_not_derived_from_itself` est intact |

### Le test pgTAP n'est plus vert pour la mauvaise raison

Il pose maintenant **les deux colonnes**, comme l'application, et il porte l'assertion qui manquait : `lives_ok(delete …)` — *« effacer une partie qui a une dérivée est possible »*. **Les trois cas témoins sont gardés** : la fille survit, elle garde son lien, et elle garde **surtout** le coup d'où elle est partie — avec, en commentaire, la raison : sans lui elle recompte les coups de sa mère.

### Les deux lignes cassées — 1 rouge, puis 2, nommément

Chaque fois : mutation de la migration, `npm run db:reset`, `supabase test db`, puis restauration vérifiée par `cmp`.

| La ligne cassée | Annoncé | Obtenu |
|---|---|---|
| la contrainte desserrée *(`derived_from_move is not null` retiré)* | 1 | **1** — `# Failed test 67: "une partie d'origine sans le coup où elle a été quittée est refusée" · caught: no exception · wanted: 23514` |
| la clé étrangère remise *(`references … on delete set null`)* | 2 | **2** — `# Failed test 16: "une partie n'est liée à son originale par AUCUNE clé étrangère…"` et `# Failed test 47: "effacer une partie qui a une dérivée est possible"` |

## Sa raison d'abandonner la clé étrangère — elle tient, et le prix est écrit

| Son affirmation | Ce que j'ai mesuré |
|---|---|
| *« rien n'empêche d'y écrire un identifiant qui n'a jamais existé »* | **vrai** : une ligne pointant sur `11111111-…` est acceptée. C'est bien la garantie perdue |
| *« et ça ne coûte rien, ce lien ne sert qu'à dire d'où l'on vient »* | **tient** : l'application ne l'écrit qu'en dérivant, donc depuis un identifiant qu'elle vient de lire ; et rien ne déréférence ce lien — ni le rejeu, ni la comparaison, ni la liste |
| ce qu'on perd est écrit **dans la migration** | oui, l. 134-137, avec les trois formes de clé fausses et leur mesure |
| et **dans la story** | oui, l. 136-148, sous son propre titre : *« Ce qu'on perd en échange, dit en clair »* |

## Ce qui a bougé ce tour-ci

La migration, le test pgTAP, la story, le compte rendu, et le commentaire de `drift.ts` — où la phrase sur la mère effacée dit maintenant **sur quels supports** elle parle, ce que la cinquième passe demandait. **Aucun fichier de TypeScript applicatif n'a changé** : la correction est entièrement dans le schéma.

## Les six critères de fin

| Critère | Tenu ? | Preuve |
|---|---|---|
| 1. `npm run match` enregistre par la porte, sur les deux supports | ✅ | parties jouées en fichiers **et** en base à chaque passe ; `played` et `match_move` lus en SQL |
| 2. `/simulation` enregistre par la même porte, mise en place **et** coups | ✅ | `matchesInFiles()` + `appendAll`, 4 tests de la page ; `keepMatch` retiré |
| 3. Le rejeu signale au coup près un moteur qui a changé, et dit quand source et témoin ont décroché | ✅ | la plus chère : trois passes. Silencieux sur une partie saine, sur une dérivée, sur une orpheline, sur la partie de référence — et **nommé au bon coup** dans les quatre falsifications SQL que j'ai faites |
| 4. Les deux tables portent `scope`, RLS activé **et** forcé, `supabase test db` passe | ✅ | **67 tests pgTAP**, exécutés |
| 5. Chaque message technique porte l'identifiant de la partie | ✅ | `Note.match` obligatoire ; lu sur la vraie sortie d'erreur |
| 6. `npm test`, couverture 100 %, les deux `typecheck` | ✅ | mesures ci-dessus |

## Ce qui est bien fait

- **Il n'a pas réparé le symptôme.** Son premier remède — vider les deux colonnes par un déclencheur — faisait marcher l'effacement et **réintroduisait un bloquant déjà corrigé** ; il l'a mesuré, l'a jeté, et est allé chercher la réponse dans le support de référence. C'est le bon ordre.
- **Les deux défauts qui se cachaient l'un l'autre sont tous les deux nommés**, dans la migration et dans le test, avec la logique à trois valeurs expliquée là où on viendra la relire.
- **Ce qu'on perd est écrit aux deux endroits** où quelqu'un le cherchera, sans l'adoucir.
- **Six passes, vingt-cinq constats, aucun écarté en silence.** Les trois qui l'ont été le sont avec une raison **essayée**, et la dernière a été corrigée quand j'ai montré qu'elle ne valait que pour un support.

## Ce que je recommande

Rien à faire. Deux choses pour le prochain, qui ne sont pas des constats :

- La phrase *« 67, un de moins »* du compte rendu se lit par rapport à une version intermédiaire ; le dépôt est passé de **63 à 67**.
- `npm run db:test` seul ne rejoue pas les migrations. C'est écrit dans `Docs/commandes/base.md` ; je le redis ici parce que ça m'a fait prendre une mesure fausse, une fois.

---

### La clôture — ce qui a changé, et ce que ça mesure

**Vingt-cinq constats sur six passes, tous traités, aucun écarté en silence.** Les quatre bloquants du socle — le témoin détruit à chaque commande en base, la dérivation effacée, les événements du moteur que rien ne tenait, deux critères de fin non livrés — puis les trois que les corrections ont ouverts : la comparaison qui criait au loup sur **toute** partie de la base *(`jsonb` réordonne les clés)*, sur **toute** dérivée *(la ligne qui dérive n'était pas enregistrée)*, et l'effacement rendu **impossible** en base par une clé étrangère qui ne pouvait vider qu'une moitié de lien.

| | Avant *(2026-11-29)* | Après *(2026-11-30)* |
|---|---|---|
| `npm test` | 2627 / 76 fichiers | **2664 / 77 fichiers**, 0 rouge |
| `npm run coverage` | 100 % — 4412 instr., 3021 branches | **100 % — 4450 instr., 3051 branches, 790 fonctions, 3770 lignes** |
| `supabase test db` | 59 | **67**, PASS |
| les deux `typecheck` | 0 | **0** |
| un coup en base après 4 commandes | **1**, renuméroté 1 | **3**, `created_at` à la naissance |
| vider ce que le moteur a répondu | **0 rouge** sur 2627 | **5 rouges**, nommément |
| effacer une partie qui a une dérivée, en base | **impossible**, `23514` brut au joueur | **marche**, et la fille garde ses deux colonnes |
| rouvrir une partie saine de la base | **« a dérivé »**, à chaque fois | **silence** |
