# Review — STORY 5.2 : Étude Colyseus

*Relu le 2026-12-14. **Passe 1.***

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-14

**Ce qui a changé entre la passe 1 et la passe 9.** La passe 1 refusait le lot — un mot interdit par `parler-clair.md` employé trois fois dans le document du lot, un ticket GitHub donné pour ouvert et fermé depuis six ans, une recette dite inexistante écrite sur la page citée, une mesure qui ne se reproduisait pas, et le nom du paquet client corrigé à un endroit sur cinq ; mesures d'alors : `etude-colyseus.md` **453** lignes, `a-match-over-the-network.md` **170**, les liens du lot **non mesurés** *(la table disait « les dix fichiers », sans nombre)*, et la story n'avait **aucun** de ses trois fichiers. La passe 9 les trouve tous traités : **43 constats sur 9 passes, 0 restant**, `npm run verify` **code 0**, **92 fichiers / 2989 tests**, `scripts/documented-paths.test.ts` **47 assertions**, **133 liens locaux et aucun mort** sur les seize fichiers touchés, **494** et **178** lignes.

**La passe 9, bornée aux quatre points de l'utilisateur.** Le dernier constat — le 43, qui rangeait deux défauts sous un remède qui n'est pas le leur — est traité : l'énumération de la règle *« un fichier ne compte pas ce qui lui arrive »* dit bien **30, 35, 37, 40, 42** *(vérifiée contre les lignes 594, 596 et 597 de ce rapport : le 38 avait un nombre juste et une commande fausse, le 41 ne porte aucun nombre, le 40 est le motif appliqué à la table du motif)* ; l'encadré qui dit pourquoi chacun des trois a bougé est là et nomme le constat 43 avec sa passe ; le paragraphe ne renvoie plus à un numéro de ligne mais à la table de la passe 6 ; et **seul `HANDOVER-STORY-5.2.md` a bougé** — les treize documents livrés datent tous de 13h26 à 14h25, la correction de 17h16 —, donc les 133 liens tiennent sans qu'aucun ait été ajouté.

## Verdict : ✅ CONFORME *(à la passe 9 ; il était ❌ NON CONFORME à la passe 1, et le paragraphe qui suit est celui de cette passe-là, conservé tel quel)*

L'étude est solide là où je pouvais la vérifier : **j'ai refait une quarantaine de ses affirmations techniques sur Colyseus, et la grande majorité est exacte au mot et au chiffre près** — les six versions, les 63 champs, les 50 ms, `sendFullState`, `onDrop`, `maxPayload`, la garde `=== previousValue`, `restore()` qui empile, la pioche hors de l'état de la démo officielle, les quatre réglages que `boot()` force, le port 2568, `proxy_read_timeout 86400s`, « DO NOT use 'cluster' mode », et les six comptes mesurés dans ce dépôt (14 clés de `Match`, 69 types, 23 unions, 48 événements, zéro `inForce` dans la notation). Ce qui bloque est ailleurs : **le lot interdit un mot dans `parler-clair.md` et l'emploie trois fois dans son propre document**, un ticket GitHub donné comme « ouvert » est fermé depuis six ans, une recette que l'étude dit inexistante est écrite sur la page qu'elle cite, une mesure annoncée ne se reproduit pas parce que le code lève, et la correction du nom du paquet client est faite à un endroit sur cinq.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **92 fichiers · 2989 tests · 0 échec** · 24,88 s — vitest 4.1.11. Identique au compte rendu |
| `npm run typecheck` | **code de sortie 0**, muet |
| `npm run typecheck:engine` | **code de sortie 0**, muet |
| `npm run lint` | **code de sortie 0**, muet |
| `npx vitest run scripts/documented-paths.test.ts` | **1 fichier · 47 tests · 0 échec** — identique au compte rendu *(mais voir le constat 6 : ce que ces 47 prouvent n'est pas ce que le compte rendu en dit)* |
| liens markdown des 10 fichiers du lot | **0 lien mort** — vérifié par un lecteur écrit pour cette relecture |
| blocs mermaid du lot | **5 blocs** *(4 + 1, comme annoncé)*. **4 passent** sous `mermaid@12.4.1` en Node ; le 5ᵉ, le `flowchart` de `a-match-over-the-network.md`, échoue sur `DOMPurify.addHook is not a function` — **et les trois `flowchart` déjà commités du dépôt échouent pareil** (`replaying-a-match.md` #1, `Docs/babylon/README.md` #1 et #2). C'est mon environnement, pas le lot |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, comme demandé.

### Ce que j'ai lu pour vérifier l'étude

Colyseus n'est **nulle part** dans ce dépôt — ni `node_modules/`, ni un `package.json`, ni `inspiration/`. J'ai donc téléchargé et ouvert les archives npm de `@colyseus/core@0.18.30`, `@colyseus/schema@5.0.53`, `@colyseus/testing@0.18.6`, `@colyseus/ws-transport@0.18.5` et `colyseus@0.18.12`, interrogé `npm view`, l'API GitHub (issue 341, les notes de version), et lu `colyseus.io/pricing`, `docs.colyseus.io/faq`, `/server/devmode`, `/deployment/`, ainsi que la source de `colyseus/turnbased-cards-demo`.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ⚠️ | la question est tranchée et 20 sources sont numérotées ; **quatre affirmations sourcées sont fausses ou non reproductibles** — constats 2, 3, 4, 8 |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | `Docs/architecture.md:208`, `Docs/colyseus/README.md:164-179`, `Docs/babylon/README.md:313-318` — les trois renvoient vers l'étude |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ⚠️ | il existe, 4 de ses 5 blocs passent ; le 5ᵉ n'a pas pu être relu ici *(environnement, pas le lot)* |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ⚠️ | `EPIC-05:130` le porte — **et `EPIC-05:16`, dans le même fichier, le contredit** *(constat 5)* |
| `npm run verify` vert | ✅ | les quatre commandes, code de sortie 0 |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `artifacts/etudes/etude-colyseus.md:31`, `:136`, `:157` | **Le lot interdit « projeter un état » / « une projection » et les emploie.** `.claude/rules/parler-clair.md:71`, ajouté **dans ce lot**, le 2026-12-13, après que l'utilisateur a dit « C'est incompréhensible », écrit : *« on projette un film, pas un état de partie »*, et donne la phrase de remplacement. L'étude écrit encore : *« C'est ce que ce document appelle **projeter**, et c'est tout ce que le mot veut dire »* (ligne 31), `puis PROJECTION sur le Schema` dans son dessin (ligne 136), et *« un `Schema` par camp, **projeté** depuis `matchSeenBy` »* (ligne 157) | Une règle du dépôt est enfreinte par le lot qui l'écrit. La règle dit d'elle-même pourquoi : une correction qui ne vit pas dans les fichiers est invisible à qui écrit ensuite. Ici elle est dans le fichier **et** violée à trois lignes de distance |
| 2 | 🟠 majeur | `etude-colyseus.md:39`, `:302`, `:404`, `:447` | **« Le ticket qui demande la vraie est ouvert chez eux [S16] » est faux.** `colyseus/colyseus#341` — *« Persist room state between restarts »* — est **fermé depuis le 2020-10-20**, `state_reason: completed`. Mesuré : `GET https://api.github.com/repos/colyseus/colyseus/issues/341` → `state: closed`, `closed_at: 2020-10-20T21:24:38Z`. L'affirmation est écrite trois fois, et la liste des sources la redit | La décision 8 — « la reprise est à nous » — s'appuie dessus. Elle reste probablement juste pour d'autres raisons *(que j'ai vérifiées : `onCacheRoom`/`onRestoreRoom` sont bien derrière `isDevMode`, et le mot « state » n'apparaît **pas une fois** dans `src/matchmaker/driver.ts`)*, mais un fait sourcé que son propre lien contredit retire sa valeur à toute la section |
| 3 | 🟠 majeur | `etude-colyseus.md:302`, `:404` | **« Aucune recette, officielle ou non, pour reconstruire une salle depuis un journal extérieur » est contredit par la page que l'étude cite.** `docs.colyseus.io/faq` — citée en [S5] et [S10] — porte une entrée *« How do I persist room data? »* : *« Rooms are ephemeral by default. To persist data: Use a database (Postgres, MongoDB, Redis) to save game state · **Load state in `onCreate()`, save in `onDispose()`** · See Database for integration guides »*. C'est mot pour mot la recette que l'étude présente ensuite comme la sienne : *« Reconstruire une salle est donc un `onCreate` qui relit les coups »* | L'étude revendique une avance (*« c'est le seul endroit où ce dépôt est en avance »*) sur un manque qui n'existe pas. Le §8 « ce que je n'ai pas trouvé » affirme n'avoir pas trouvé une page qu'il cite deux fois par ailleurs |
| 4 | 🟠 majeur | `etude-colyseus.md:81` et `HANDOVER-STORY-5.2.md:59` | **La mesure « `JSON.stringify` d'une vue de partie fait 1346 caractères » ne se reproduit pas : le code lève.** `JSON.stringify(matchSeenBy(match, LOWER))` rend `TypeError: Do not know how to serialize a BigInt`, sur le chemin le plus simple possible *(deux héros, `parsePosition` → `newMatch` → `matchSeenBy`)*. Le plateau porte **sept** masques `SquareSet` en `bigint` comme propriétés propres énumérables : `occupiedMask.bits`, `blocksSightMask.bits`, `coverMask.bits`, `unitsOfMask.{lower,upper}.bits`, `freedMask.{lower,upper}.bits`. `JSON.stringify(match)` lève de même | La conclusion survit — **j'ai confirmé que les pièces ne passent pas** : avec un remplaçant qui convertit les `bigint`, le JSON ne contient aucun identifiant d'unité. Mais le nombre annoncé et la manipulation annoncée sont tous les deux faux, et c'est la mesure qui porte la ligne `board` du tableau du §2 |
| 5 | 🟠 majeur | `Docs/colyseus/README.md:103`, `:127`, `:130` · `artifacts/epics/EPIC-05-ecran-de-jeu.md:16` · `.claude/rules/supabase-legend-state-ecalis.md:112` | **La décision 1 est annoncée appliquée et l'est à un endroit sur cinq.** Le compte rendu écrit « §4 : le client est `@colyseus/sdk` » ; seul le bloc de code a changé. Deux lignes au-dessus, **la définition** dit encore : *« **`colyseus.js`**, côté navigateur — la bibliothèque installée dans l'application web »*. Le dessin du §4 (`:127`) et son explication (`:130`) le gardent. Et `EPIC-05:16` l'écrit dans son schéma d'en-tête, **114 lignes au-dessus de sa propre ligne 130** qui dit *« le client est `@colyseus/sdk` et non `colyseus.js` »* | Un fichier et une epic se contredisent eux-mêmes. L'étude dit *« À corriger avant la première ligne de la 5.22 »* : quelqu'un qui ouvrira `Docs/colyseus/README.md` §4 ce jour-là lira le mauvais nom trois fois et le bon une |
| 6 | 🟠 majeur | `HANDOVER-STORY-5.2.md:40` | **Une mesure verte qui ne prouve pas ce qu'on lui fait dire.** Le compte rendu écrit : « 47 assertions vertes — **les chemins cités dans les documents neufs existent** ». Les 47 sont bien vertes *(je les ai relancées)*, mais `scripts/documented-paths.test.ts` lit **cinq fichiers nommés en dur** — `Docs/commandes/README.md`, `Docs/moteur/simulation.md` et trois règles — et ne vérifie que deux choses : qu'un chemin supprimé n'est nommé que pour dire qu'il est parti, et que les ancres internes d'une page existent. **Il n'ouvre ni `Docs/architecture/a-match-over-the-network.md` ni l'étude, et il ne vérifie jamais qu'un chemin cité existe** | La seule mesure que le compte rendu avance pour les deux documents neufs n'en regarde aucun. *(J'ai fait la vérification moi-même : 0 lien mort dans les dix fichiers du lot, et les seuls chemins « absents » sont ceux des sources Colyseus, ce qui est normal.)* |
| 7 | 🟠 majeur | `HANDOVER-STORY-5.2.md:88` vs `Docs/architecture/a-match-over-the-network.md:147` | **Le compte rendu dit avoir réservé une affirmation qu'il livre sans réserve.** Il écrit, honnêtement, que *« une demi-seconde de coupure ne ferme pas la liaison »* **n'a pas été mesurée**, puis : « Ce n'est écrit nulle part dans les fichiers livrés autrement qu'avec cette réserve ». Le document neuf l'écrit **pleinement**, en titre de cas : *« Cas 1 — la liaison TIENT (une demi-seconde, un hoquet) »*, suivi de *« TCP réémet et garde l'ordre : tout arrive, en retard. … Rien n'est perdu. »* Aucune réserve nulle part dans ce fichier | Un doute déclaré au relecteur mais pas écrit dans le document est un doute que le lecteur du document ne verra jamais. C'est exactement la forme que `story-workflow.md` appelle une promesse plus forte que la preuve |
| 8 | 🟠 majeur | `etude-colyseus.md:320` | **« comme le dépôt le fait déjà pour Babylon » est faux.** Babylon n'est **pas une dépendance de ce dépôt** : `grep -rn babylon --include=package.json` ne rend rien, sur les dix manifestes du dépôt. Rien n'est épinglé pour Babylon, parce que Babylon n'est pas installé | L'avis d'épingler `@colyseus/core` est bon ; sa justification invoque une pratique du dépôt qui n'existe pas. C'est la sorte d'affirmation qu'un relecteur vérifie en une commande |
| 9 | 🟠 majeur | `etude-colyseus.md:181-261` *(§5 en entier)* et `HANDOVER-STORY-5.2.md:93` | **La section la plus prescriptive de l'étude repose sur une mesure que personne ne peut refaire, prise sur une version de vitest que le dépôt n'a pas.** Le §5 dicte à la story 5.22 la forme de ses fichiers de test — un port par fichier, l'API sans décorateur, le patron `boot`/`shutdown`/`cleanup`. Il s'appuie sur « six tests verts en 517 ms » et sur deux pièges observés. Or la suite a été **construite hors du dépôt et n'est pas livrée** (le compte rendu le dit), et elle tournait sous **`vitest@5.1.2`** — la dernière publiée, que j'ai vérifiée — alors que ce dépôt déclare `"vitest": "^4.0.0"` (`package.json:38`) et résout **4.1.11**. Les deux comportements dont le §5 prescrit le remède — le `EADDRINUSE` compté `1 passed \| 1 skipped` plutôt que `failed`, et le `SyntaxError: Invalid or unexpected token` sur les décorateurs — dépendent tous deux du lanceur de tests | Les faits de bibliothèque de l'étude sont retrouvables *(je les ai retrouvés)* ; ceux-ci ne le sont pas. La story 5.22 suivra des consignes dont la preuve a disparu, et une majeure de version les sépare de ce que le dépôt exécute |
| 10 | 🟡 mineur | `etude-colyseus.md:318` | « l'exception d'un `onLeave()` ou d'un `onDrop()` est **affichée** au lieu d'être avalée » laisse tomber la condition que la note de version porte : *« **In development (when `NODE_ENV` isn't `production`)**, the server log now says … and shows the exception when `onLeave()` or `onDrop()` throws. You used to need `DEBUG=colyseus:errors` to see either. »* En production, il le faut toujours | Dans un document dont la trouvaille principale est justement la frontière développement / production, laisser tomber ce mot-là se remarque |
| 11 | 🟡 mineur | `etude-colyseus.md:312` | « Entre `colyseus@0.18.12` (2026-11-07) et `@colyseus/core@0.18.28` (2026-11-10) » s'arrête deux versions avant ce que le §1 du même document annonce installé : `@colyseus/core` **0.18.30**, publié le 2026-11-25. Les notes de 0.18.29 et 0.18.30 ne sont pas lues — la seconde dit *« Hardened how room input is decoded. Update `@colyseus/schema` to 5.0.51 or later as well. »* | Un lecteur croira la revue des notes complète jusqu'à la version qu'il installera |
| 12 | 🟡 mineur | `etude-colyseus.md:185`, `:29`, `:85`, `:306`, `:438`, `:320` | Trois mots de la liste de `parler-clair.md` sont employés dans le lot : **« aller-retour »** (`:185`, *« un vrai aller-retour sur la boucle locale »*, sans explication — celui de `:89` est bien expliqué dans sa phrase, ce que la règle autorise), **« un instantané »** (quatre fois) et **« épingler »** (`:320`) | Les deux derniers sont employés dans un sens que la règle ne vise pas *(une copie d'état, une version figée)* ; le premier l'est dans le sien |
| 13 | 🟡 mineur | `etude-colyseus.md:89` | Les **683 octets** ne se reproduisent pas depuis la recette donnée : une position de « 16 pièces, 4 terrains et 2 objets cachés » fait **335 octets** chez moi. L'écart vient entièrement de la longueur des identifiants d'unités, que l'étude ne dit pas. L'aller-retour, lui, rend bien exactement le même texte *(vérifié)* | La conclusion — le débit n'est pas un sujet — tient à un facteur deux près. Mais un chiffre donné comme mesuré doit porter de quoi le refaire |
| 14 | 🟡 mineur | `Docs/architecture/move-flow.md:28` et `:42` | La correction du §5 est faite dans la prose et pas dans le dessin. Le diagramme garde `participant J as Journal de la partie<br/>(en mémoire du serveur)` et `S->>J: ajoute le coup`, **juste au-dessus** du `S->>DB: écrit le coup, dès maintenant` qui vient d'être ajouté | Un coup a l'air écrit deux fois, et « journal de la partie » est une ligne de `match_move` depuis la story 4.3 — c'est précisément le genre de phrase périmée que ce lot répare ailleurs |
| 15 | 🟡 mineur | `Docs/colyseus/README.md:106-110` | Cinq lignes de commentaire **en français** à l'intérieur d'un exemple TypeScript qu'un développeur est censé recopier. `commentaires-en-anglais.md` ne vise que les fichiers `.ts`/`.tsx`, donc `scripts/english-comments.test.ts` ne le voit pas — mais c'est du code | L'explication a sa place en prose au-dessus du bloc, où elle serait lue au lieu d'être copiée |
| 16 | 🟡 mineur | `Docs/architecture.md:349` · `artifacts/epics/EPIC-04-application-et-plateau.md:67`, `:161` | `parler-clair.md:70`, écrit dans ce lot, dit que l'image interdite était « écrite à quatre endroits ». Les quatre corrigés sont **tous dans `language.md`**. Il en reste trois dehors : *« l'unité survivante à une armure était reposée **pliée** »*, *« les effets qui durent y sont déjà **pliés** »*, *« Le bonus de portée d'un terrain n'est pas **plié** par `boardInForce` »*. **`Docs/architecture.md` fait partie du lot** | Le nombre « quatre » de la règle est faux, et la règle demande elle-même qu'un mot relevé entre dans le fichier « le jour même ». Les archives — comptes rendus clos — n'ont pas à être récrites ; un ADR et une epic ouverte, si |
| 17 | 🟡 mineur | `Docs/architecture.md:209` | *« Colyseus Cloud, Fly, Railway ou un VPS — **à choisir pendant l'Epic 5** »* est laissé tel quel, une ligne au-dessus de la puce que le lot récrit, alors que l'utilisateur a tranché le 2026-12-13 qu'on ne choisit pas et que la salle tourne en local. L'epic et l'étude portent la décision, l'ADR non | L'ADR-09 est le document qu'on relira pour savoir où ça tourne |
| 18 | 🟡 mineur | `artifacts/stories/STORY-5.2-etude-colyseus.md:55` | Citation coupée : *« rajoute dans un doc dans Docs/ un diagramme de flux … Réalise ça en mermaid proprement »*. `parler-clair.md` : « Jamais une citation coupée » | On ne sait pas ce que les points de suspension cachent, et c'est la seule trace de cette demande |
| 19 | 🟡 mineur | `artifacts/stories/STORY-5.2-etude-colyseus.md:51-55` | La table « Les décisions de l'utilisateur » en porte trois et omet les deux corrections de langue du 2026-12-13 — *« la pièce est déjà pliée ne veut strictement rien dire »* et *« C'est incompréhensible »* — alors que les deux entrées de règle qu'elles ont causées sont **dans ce lot** (`HANDOVER:27-28`) | Les deux citations ne vivent que dans `parler-clair.md`. C'est l'usage de ce fichier, mais la story qui livre le lot devrait les nommer : c'est elle qu'on relira pour savoir ce que la 5.2 a changé |
| 20 | 🟡 mineur | `etude-colyseus.md:25`, `:62` | *« il ne parlera pas correctement à un serveur 0.18 »* est écrit comme un fait et n'est sourcé par rien. Le manifeste de `@colyseus/testing` — la preuve avancée — prouve seulement que **ses aides de test** exigent `@colyseus/sdk` *(ce que j'ai confirmé : `peerDependencies` → `"@colyseus/sdk": "0.18.x"`, et `Room.ext.ts:7` importe bien `Room as ClientRoom` de `@colyseus/sdk`)*. npm ne marque pas `colyseus.js` comme déprécié, et les deux paquets portent la même description | La conclusion — employer `@colyseus/sdk` — est juste pour la raison vérifiée. L'argument supplémentaire ne l'est pas, et c'est celui que la ligne met en avant |
| 21 | 🟡 mineur | `STORY-5.2-etude-colyseus.md:5-11` et `HANDOVER-STORY-5.2.md:7` | La story et le compte rendu ont été écrits **après** le travail, ce que `story-workflow.md` interdit | **Déclaré en tête des deux fichiers, sans l'embellir**, et c'est la bonne façon de rendre compte d'un écart qu'on ne peut plus défaire. Je le consigne parce qu'un écart déclaré reste un écart |

## Ce qui est bien fait

**La vérification des faits de bibliothèque tient, et elle tient bien.** J'ai refait une par une les affirmations que le compte rendu désigne comme venant de sous-agents, en ouvrant les archives npm. Presque toutes sont exactes **au mot et au chiffre** :

| Ce que l'étude affirme | Ce que j'ai lu |
|---|---|
| les six versions du §1 | `npm view` : `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22, `time.modified` **2025-10-22** — les six justes, y compris la date |
| `patchRate` à 50 ms | `src/Room.ts:57` — `const DEFAULT_PATCH_RATE = 1000 / 20; // 20fps (50ms)` |
| `sendFullState` à l'arrivée | `src/Room.ts:2459-2461` — `if (this.state) { this.sendFullState(client); }`, mot pour mot |
| `onDrop` avant `onLeave` | `src/Room.ts:715` déclare `onDrop?`, et `:2500` choisit `(this.onDrop \|\| this.onLeave)` |
| la signature d'`allowReconnection` | `src/Room.ts:2070` — identique au caractère près |
| la vue recopiée au retour | `src/Room.ts:2133` — `newClient.view = previousClient.view` |
| `StateView` ne filtre pas les messages | `client.view` n'apparaît **qu'**à cette ligne dans tout `Room.ts` — aucun chemin d'envoi ne le lit |
| `MAY_TRY_RECONNECT` / `SERVER_SHUTDOWN` | `src/Room.ts:907-908`, le ternaire sur le mode |
| la limite de 63 champs, refusée à la définition | `src/Metadata.ts:18` `MAX_FIELDS = 63`, et `:162` `if (index >= MAX_FIELDS) throw new Error(...)` dans `addField` |
| la garde des trois affectateurs engendrés | `src/annotations.ts:408`, `:435`, `:471` — `if (value === previousValue) return;` **trois fois**, et `MapSchema.ts:172` pour la quatrième |
| `restore()` **empile** | `src/Schema.ts:296-305` — `arraySchema.push(...)` et `mapSchema.set(...)` sans vider. Non documenté, comme l'étude le dit |
| le message montant à 4 Ko | `WebSocketTransport.ts:96-97` — `options.maxPayload = 4 * 1024; // 4Kb` |
| `DEFAULT_TEST_PORT = 2568` et les quatre réglages forcés par `boot()` | `@colyseus/testing/src/index.ts:7`, `:21-29` — `devMode`, `greet`, `gracefullyShutdown`, `displayLogs`, les quatre |
| `@colyseus/testing` greffe ses aides sur le prototype de `@colyseus/sdk` | `Room.ext.ts:7` — `import { Room as ClientRoom } from "@colyseus/sdk"` |
| une seule attente à la fois, rejet à 3000 ms non réglable depuis les types | `Room.ext.ts:39` écrase `this._waitingForMessage` ; `:44` accepte `rejectTimeout = 3000` que l'interface de `:17` ne déclare pas |
| la pioche de la démo officielle hors de l'état | `UnoRoom.ts:30` — `private drawPile: UnoCard[] = [];`, et `UnoRoomState.ts:24` ne synchronise que `drawPileCount` |
| `onCacheRoom`/`onRestoreRoom` réservés au mode développement | `Room.ts:913-925` le documente, et les deux seuls appels sont dans `src/utils/DevMode.ts:100` et `:118` |
| l'annuaire ne garde aucun état | `grep -c -i state src/matchmaker/driver.ts` → **0** |
| *« Do not use devMode in a production environment »* | `docs.colyseus.io/server/devmode`, au mot |
| `proxy_read_timeout 86400s`, PM2 `exec_mode: 'fork'` avec *« IMPORTANT: DO NOT use 'cluster' mode. »*, LetsEncrypt, `FROM node:22` | `docs.colyseus.io/deployment/`, les quatre |
| les prix de Colyseus Cloud | `colyseus.io/pricing` : *« starts at $15/mo »* **dans la méta de la page**, « Per location », « Cluster Beta · +$100/mo », « No CCU, DAU or MAU limits », « Unlimited bandwidth », « 32 locations », « 99.9% uptime SLA », et les gabarits effectivement cachés derrière un simulateur |
| la table « état ou message » | `docs.colyseus.io/faq` — *« Use State when… Data needs to persist / All/new clients need the value »* contre *« Use Messages when… Event is one-time »* |
| la page `deployment/graceful-shutdown` | **404**, comme annoncé |

**Et les six mesures faites dans ce dépôt sont exactes.** `Match` porte **14** clés, et la liste alphabétique que l'étude imprime est la bonne, mot pour mot. Le moteur exporte **69** types, dont **23** unions dérivées d'une liste `as const`. `Event` a **48** branches. `inForce` n'apparaît **pas une fois** dans `board/notation.ts` ; `exposed` y apparaît **une** fois, dans le commentaire de la ligne 67 — *« what the engine writes, never a word of a position »*, la citation est juste. `vitest.config.ts` inclut exactement les trois motifs cités, `apps/server` n'est dans aucune des deux listes, et `typecheck` n'enchaîne que la racine et le web.

**Deux autres choses à porter au crédit du lot.** La ligne fausse trouvée dans `move-flow.md` — « à la fin de chaque tour » là où `EPIC-05:175` exige une écriture par coup — est une vraie trouvaille, faite sans qu'on la demande. Et le compte rendu **désigne lui-même** les faits qui viennent de sous-agents et ceux qu'il n'a pas mesurés : c'est ce qui m'a permis de savoir où creuser, et trois de mes constats majeurs sortent de la liste qu'il a écrite.

## Observation — `.claude/settings.json`

Il est modifié et exclu de mes mesures, comme demandé ; je n'y ai pas touché. Le changement ajoute `Bash(cmp:*)` et `Bash(cp:*)` à la liste des commandes autorisées. **Ce sont exactement les deux outils qu'une consigne de relecture demande d'employer** *(« si tu casses un fichier pour mesurer, restaure-le et vérifie avec `cmp` »)*, donc l'ajout peut très bien venir de l'utilisateur. Je le signale sans conclure : si ce n'est pas lui qui l'a écrit, c'est un agent qui a élargi ses propres autorisations, et ça se vérifie en une question.

## Ce que je recommande

1. **Retirer « projeter » et « projection » de l'étude**, aux lignes 31, 136 et 157, et y écrire la phrase que `parler-clair.md:71` donne : *« la salle recopie, dans l'état que Colyseus envoie aux deux navigateurs, seulement ce que l'écran a besoin de dessiner »*. C'est le seul constat bloquant.
2. **Corriger les trois faits sourcés qui sont faux** : le ticket 341 est **fermé depuis 2020** ; la recette officielle **existe** et est sur la page que l'étude cite (`onCreate` / `onDispose`) ; Babylon n'est **pas** une dépendance de ce dépôt. Redire la décision 8 sans eux — elle tient sur `isDevMode` et sur l'annuaire, que j'ai vérifiés.
3. **Refaire ou retirer la mesure du §2 sur `JSON.stringify`** : elle lève. Si le point à tenir est « les pièces ne passent pas », le dire comme ça, avec la manipulation qui marche.
4. **Finir la correction du nom du paquet** : `Docs/colyseus/README.md:103`, `:127`, `:130`, `artifacts/epics/EPIC-05-ecran-de-jeu.md:16`, et la ligne 112 de `.claude/rules/supabase-legend-state-ecalis.md`.
5. **Récrire la ligne de mesure du compte rendu sur `documented-paths`** : dire ce que les 47 assertions couvrent réellement, ou mesurer autre chose.
6. **Porter dans `a-match-over-the-network.md` la réserve que le compte rendu dit y être** sur la demi-seconde de coupure, ou retirer le chiffre.
7. **Dire dans le §5 sur quelle version de vitest il a été mesuré, et que la suite n'est pas livrée.** Une consigne pour la 5.22 doit dire d'où elle vient.
8. Les mineurs, dans l'ordre : la condition « in development » du 0.18.28 · la plage de versions du §6 · le dessin de `move-flow.md` · le « pliée » qui reste dans `Docs/architecture.md` et `EPIC-04` *(et le « quatre endroits » de la règle, qui est faux)* · la ligne « à choisir pendant l'Epic 5 » de l'ADR-09 · la citation coupée et les deux décisions manquantes de la story · le commentaire français dans l'exemple TypeScript · la recette des 683 octets · l'argument non sourcé sur `colyseus.js`.

**Les trois fichiers restent en 🔨 EN COURS.** Je repasse quand les constats sont traités.

---

# Review — STORY 5.2 : Étude Colyseus — **passe 2**

*Relu le 2026-12-14. **Passe 2**, sur l'état du dépôt à **13:32:29**.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les 21 constats de la passe 1 sont traités, aucun n'est écarté, et j'ai refait les quatre affirmations chiffrées neuves une par une — les quatre tiennent** : `JSON.stringify` lève bien, sur **neuf** masques et non sept *(le développeur avait raison contre moi)*, le ticket 341 est fermé en `completed` le 2020-10-20, la recette `onCreate`/`onDispose` est bien sur la page citée, et le cinquième « pliée » existait bien. Ce qui reste est **un majeur et huit mineurs**, tous de la même famille : des lignes que le lot **ajoute** et qui contredisent ce que le même lot écrit ailleurs — la plus voyante annonçant l'hébergement « à trancher par l'utilisateur » alors que trois autres fichiers du lot portent sa décision du 2026-12-13.

## Les mesures, relancées

| Commande | Résultat obtenu |
|---|---|
| `npm run verify` | **code de sortie 0**, les quatre muets |
| `npm test` | **92 fichiers · 2989 tests · 0 échec** — 22,92 s, vitest **4.1.11**. Identique au compte rendu |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0**, muets |
| `npx vitest run scripts/documented-paths.test.ts` | **1 fichier · 47 assertions · 0 échec** *(compté sur `assertionResults` du rapport JSON, pas par `grep`)* |
| **blocs mermaid du lot** | **les 5 passent** — 4 dans `a-match-over-the-network.md` *(1 `flowchart` + 3 `sequenceDiagram`)*, 1 dans `move-flow.md`, sous `mermaid@12.4.1`. ✅ **Et les 10 blocs des quatre fichiers à diagrammes du dépôt passent aussi** |
| liens markdown locaux des **15** fichiers du lot | **124 liens vérifiés, 0 mort** |
| `npx vitest --version` | **4.1.11**, là où le §5 annonce avoir mesuré sous `vitest@5.1.2` — l'écart que le §5 déclare maintenant lui-même |
| les six versions npm | `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22 *(`time.modified` 2025-10-22)* — **les six encore exactes** |
| `git diff --numstat`, hors `.claude/settings.json` | **11 fichiers, 66 insertions, 31 suppressions** — conforme à ce qui m'était annoncé |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, et je n'y ai pas touché.

### ⚠️ Deux remarques sur les mesures elles-mêmes

**Le remède `globalThis.DOMPurify` ne marche pas.** La session de code m'écrit : *« je neutralise `globalThis.DOMPurify` avant d'importer mermaid, c'est peut-être ce qui te manque »*. **Je l'ai essayé, et ça ne change rien** : avec ou sans, les quatre `flowchart`/`graph` du dépôt échouent pareil sur `DOMPurify.addHook is not a function`. Ce qui marche est **un vrai DOM** : avec `jsdom` posé sur `globalThis` avant l'import, **les 10 blocs passent, 0 échec**. La conclusion du compte rendu est donc juste — les cinq blocs du lot sont du mermaid valide — mais la façon de la refaire qu'il donne ne la refait pas. *(Ce n'est pas un défaut d'un fichier livré : c'est une affirmation d'un message, et je la corrige ici pour que la passe 3 n'y reperde pas une heure.)*

**Le lot a bougé pendant ma passe.** `artifacts/etudes/etude-colyseus.md` a été modifié à **13:31:54**, treize secondes avant ma première lecture, et `HANDOVER-STORY-5.2.md` à 13:30:24. J'ai donc **figé les 15 fichiers à 13:32:29** et jugé cet état-là ; `cmp` dit qu'aucun n'a bougé depuis. La modification de 13:31 est celle décrite ci-dessous au crédit du lot *(la rétractation sur `autoBatchMessages`)*.

## Les quatre affirmations neuves à vérifier — refaites une par une

| Ce que le compte rendu affirme | Ce que j'ai mesuré |
|---|---|
| `JSON.stringify(matchSeenBy(…))` **lève**, sur **neuf** masques `bigint` *(et non sept)* | ✅ **Exact, et c'est moi qui avais tort à la passe 1.** `Do not know how to serialize a BigInt`, et un parcours des propriétés propres en trouve **exactement neuf** : `occupiedMask.bits`, `blocksSightMask.bits`, `coverMask.bits`, et les deux moitiés de `freedMask`, `unitsOfMask` **et `blocksMovementMask`** — ce dernier est celui que j'avais manqué. Les neuf que le §2 nomme sont les neuf qui existent |
| avec un remplaçant, **aucune pièce** dans le texte | ✅ **Exact.** `unitsBySquare`, `terrainBySquare` et `itemsBySquare` s'écrivent `{}` ; `king` et `queen` n'apparaissent pas, ni aucune case |
| **1339 caractères** | ⚠️ **Le chiffre ne se refait pas** — voir le constat 23 |
| ticket `colyseus/colyseus#341` | ✅ **Exact au champ près.** `GET https://api.github.com/repos/colyseus/colyseus/issues/341` → `state: closed`, `state_reason: completed`, `closed_at: 2020-10-20T21:24:38Z`. ⚠️ **Et j'ai lu le commentaire qui le ferme**, qui va plus loin que ce que l'étude en tire : l'auteur de Colyseus y écrit *« This feature is likely never going to happen on `colyseus` itself, you can totally do this by yourself by storing important data in the database during `onDispose()`, and initializing the state again during `onCreate()` »*. La décision 8 est donc **mieux fondée** que son texte ne le dit |
| la recette officielle est sur `docs.colyseus.io/faq` | ✅ **Exact au mot.** *« How do I persist room data? Rooms are ephemeral by default. To persist data: Use a database (Postgres, MongoDB, Redis) to save game state · Load state in `onCreate()`, save in `onDispose()` · See Database for integration guides »*. Et la table *« Use State when… / Use Messages when… »* est là aussi |
| « comme le dépôt le fait déjà pour Babylon » retiré | ✅ Retiré, et remplacé par une phrase qui dit en toutes lettres qu'aucun précédent du dépôt n'appuie l'avis |
| `autoBatchMessages` dans la 0.18.28 | ✅ **Exact, et la rétractation l'est aussi.** La note est le **premier** point de `@colyseus/core@0.18.28` : *« set `this.autoBatchMessages = true`, and everything one `setFixedTimestep()` / `setTimestep()` tick sends to a client goes out in a single socket write, in the same order … It's off by default, and needs the matching transport release (e.g. `@colyseus/ws-transport` 0.18.5) »*. La phrase récrite dit **ce que la note dit, et rien de plus**, et la décision 6 est bien redite sur `afterNextPatch` |
| la condition *« in development »* de la 0.18.28 | ✅ La note dit bien *« In development (when `NODE_ENV` isn't `production`) … You used to need `DEBUG=colyseus:errors` to see either »* |
| les cinq notes de version, jusqu'à 0.18.30 | ✅ Les cinq lues à la source : 0.18.26, .27, .28, .29, .30 — les cinq citations sont justes, et 0.18.30 est bien publiée le **2026-11-25** |
| un **cinquième** « pliée », dans `Docs/moteur/reference.md:60` | ✅ **Exact.** `git diff -U0` le montre, et le compte de **huit** est juste : `language.md` en perd **quatre** *(sur trois lignes — une en portait deux)*, plus `Docs/architecture.md`, `Docs/moteur/reference.md` et **deux** dans `EPIC-04` |
| les trois fichiers entrés dans le lot | ✅ **Quatre lignes en tout, et aucun changement de fond.** `git diff -U0` : un mot de paquet dans `supabase-legend-state-ecalis.md:112`, et trois reformulations de l'image interdite. Aucune règle de jeu, aucun chiffre, aucune décision ne bouge |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ✅ | **les quatre affirmations fausses de la passe 1 sont corrigées à la source**, 20 sources numérotées, et j'ai refait les quatre neuves ci-dessus |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | `Docs/architecture.md:209-211`, `Docs/colyseus/README.md:227-240`, `Docs/babylon/README.md:285-290` |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ✅ | **4 blocs, les 4 lus sans erreur** sous `mermaid@12.4.1` — mesuré ici, cette fois |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ✅ | `EPIC-05:130` porte les deux décisions **avec les mots de l'utilisateur**, et `EPIC-05:16` ne contredit plus rien |
| `npm run verify` vert | ✅ | code de sortie 0 |

## Constats de la passe 2

*Numérotation continue : la passe 1 s'arrête à 21.*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 22 | 🟠 majeur | `Docs/colyseus/README.md:279` | **Le lot ajoute une ligne qui rouvre une question que le même lot déclare tranchée.** La table *« Ce qui restait à creuser — **les quatre points sont instruits** »*, écrite par ce lot, répond au point « où héberger » : *« **à trancher par l'utilisateur** : Colyseus Cloud … ou un serveur à soi »*. Or l'utilisateur **a tranché le 2026-12-13**, et trois fichiers du lot le portent : `Docs/architecture.md:209` *(« on ne choisit pas d'hébergeur »)*, `etude-colyseus.md:349-355` *(« ✅ Tranché par l'utilisateur … on ne l'héberge pas, on le fait tourner en local »)* et `EPIC-05:130`. C'est **exactement** le constat 17 de la passe 1 — une ligne qui ignore la décision — mais cette fois dans une ligne que le lot **écrit**, pas une qu'il laisse | `Docs/colyseus/README.md` §10 est la page qu'on ouvrira pour savoir ce qui reste ouvert. Elle dira qu'un choix d'hébergeur attend l'utilisateur, alors que l'ADR-09 dit l'inverse deux fichiers plus loin |
| 23 | 🟡 mineur | `etude-colyseus.md:81` | **Les « 1339 caractères » ne se refont pas : le §2 ne donne pas la position mesurée.** J'ai refait la manipulation sur le chemin le plus simple *(deux héros, `parsePosition` → `newMatch` → `matchSeenBy`, remplaçant sur les `bigint`)* : **1344**. Et la longueur dépend de la position, parce que les masques s'écrivent en chiffres décimaux — **1333** pour `a1`/`a8`, **1338** pour `d1`/`d8`, **1345** pour `h1`/`h8`, et **1339** tombe sur `e1`/`d8`. Le chiffre est donc atteignable, mais rien dans le document ne dit avec quoi | C'est la leçon du constat 13, appliquée aux 683 octets *(la position y est désormais imprimée en entier)* et **pas** à celle-ci. Deux chiffres du même §2, deux traitements |
| 24 | 🟡 mineur | `etude-colyseus.md:94` | **La seconde moitié du constat 13 reste.** La ligne « identifiants courts » est reproductible **à l'octet** — j'ai mesuré **338**, et l'écriture puis la relecture rendent exactement le même texte. La ligne « identifiants réalistes — `a1:archer-lower-1@lower`… / **528 octets** » n'a **pas** sa position imprimée ; ma reconstruction depuis le modèle donné rend **514** | Le calcul qui conclut *« seize kilo-octets pour toute la partie »* part du bout haut, donc du chiffre qu'on ne peut pas refaire |
| 25 | 🟡 mineur | `Docs/colyseus/README.md:237` | **Un mot que le compte rendu dit avoir retiré, réécrit ailleurs dans le même lot.** Sa ligne 12 annonce *« **« un instantané »**, quatre fois → *« la partie entière renvoyée »* »*, et c'est fait dans l'étude — mais la ligne ajoutée ici écrit *« l'**instantané** d'arrivée, celui du retour et la numérotation seraient à écrire »* | Minuscule, et je l'avais moi-même rangé au constat 12 comme employé dans un sens que la règle ne vise pas. Je le note parce que le lot a choisi de le corriger : alors il se corrige partout, ou nulle part |
| 26 | 🟡 mineur | `Docs/architecture/a-match-over-the-network.md:9` | **La correction du constat 14 a rendu fausse une phrase du document voisin.** Cette ligne dit que `move-flow.md` *« dessine la chaîne entière — l'envoi de la page par l'hébergeur, **le journal**, la base »*. Le lot vient d'**enlever** le `participant J as Journal de la partie` de `move-flow.md`, et la section *« Ce que le diagramme ne montre pas »* de ce fichier écrit que le journal technique **n'y est pas**. Le même document le redit à sa ligne 177 : *« Le journal technique … n'est pas sur le chemin d'un coup »* | Un renvoi qui promet un dessin qui n'existe plus. C'est la sorte de phrase périmée que ce lot répare partout ailleurs |
| 27 | 🟡 mineur | `Docs/architecture/a-match-over-the-network.md:170` vs `:7`, `:172` et `EPIC-05:177` | **La réserve du constat 7 est portée — et elle charge la mauvaise story.** L'encadré écrit *« La story **5.22** doit le mesurer pour de bon »*, alors que la ligne 7 du même fichier range la reconnexion dans la **5.25**, que sa ligne 172 le redit, et que `EPIC-05:177` nomme la 5.25 *« Les parties en cours survivent au serveur. La reconnexion d'un joueur »*. Or ce qui sépare les deux cas du §3 est précisément **qu'`allowReconnection` parte ou non** | La mesure a été renvoyée à une story qui n'écrit pas ce qu'il faut pour la faire. Elle n'aura pas lieu |
| 28 | 🟡 mineur | `etude-colyseus.md:41` *(décision 9)* et `:296-307` *(§6)* | **L'aveu de provenance couvre moins que ce que la story 5.22 va lire.** L'encadré du §5, ajouté pour le constat 9, est juste et honnête — mais il ne nomme que *« les deux pièges »*. La **décision 9**, dans la liste des neuf que tout le monde lit, écrit toujours *« vérifié en lançant une vraie suite »* et *« six tests verts en 517 ms »* sans renvoyer à l'encadré. Et le §6 imprime une sortie de test — *« ✓ an unconsented leave reaches onDrop and the seat is held »* — sous le titre **« Vérifié en le jouant »**, puis en tire *« le 100 % du dépôt tient »*, **sans aucune réserve** : elle vient du même projet d'essai non livré, sous le même `vitest@5.1.2` | La réserve existe à l'endroit où on ne la cherche pas, et manque aux deux endroits où l'affirmation est reprise comme acquise |
| 29 | 🟡 mineur | `etude-colyseus.md:240-257` | **Le remède officiel au piège des décorateurs n'est pas nommé.** Le §5 décrit l'échec *(`SyntaxError: Invalid or unexpected token`)* et prescrit l'API sans décorateur. La page que l'étude cite déjà deux fois — `docs.colyseus.io/faq` — porte une entrée *« TypeScript decorators aren't working : Ensure these settings in your `tsconfig.json` … `"experimentalDecorators": true` … See `colyseus/colyseus#510` for more details »*, qu'esbuild lit. L'étude ne dit pas qu'elle existe | Même forme que le constat 3, en plus petit : une réponse officielle, sur la page citée, qu'un document présente comme n'ayant pas de source. La recommandation ne change pas — l'API sans décorateur est celle que la 0.18 recommande — mais la 5.22 doit savoir qu'il y avait un autre chemin |
| 30 | 🟡 mineur | `HANDOVER-STORY-5.2.md:19-20` | **Deux mesures périmées dans la table « Les fichiers livrés » du compte rendu.** Elle annonce `etude-colyseus.md` à **453 lignes** et `a-match-over-the-network.md` à **170** ; `wc -l` rend **476** et **178**. Les corrections de la passe 1 ont allongé les deux | `story-workflow.md` le demande nommément en clôturant une review : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent … Les corriger ou les dater »*. Deux nombres, trente secondes |

## Ce qui est bien fait

**Les 21 constats sont traités, et aucun ne l'est à moitié de la façon qui coûte cher** — en déplaçant la phrase sans refaire la mesure. Les quatre faits sourcés faux sont corrigés **à la source**, pas atténués : le ticket est dit fermé avec sa date et son `state_reason`, la recette officielle est dite officielle et le §8 ne réclame plus une avance qui n'existait pas, Babylon disparaît de l'argument au lieu d'y rester avec une nuance.

**Et deux choses dépassent ce que la relecture demandait.**

- **La mesure du `JSON.stringify` a été refaite pour de bon, et elle m'a corrigé.** J'avais compté **sept** masques `bigint` ; il y en a **neuf**, et les deux que j'avais manqués sont nommés. C'est la bonne façon de répondre à un constat : refaire la mesure, pas recopier le chiffre du relecteur.
- **La session de code s'est rétractée toute seule sur `autoBatchMessages`**, à 13:31, pendant ma passe. Elle en avait tiré *« c'est la preuve que Colyseus garantit l'ordre d'envoi »* ; la note ne dit que *« in the same order »* **d'un même battement**. J'ai lu la note : la rétractation est juste, et la décision 6 est redite sur `afterNextPatch`, qui règle un autre problème. **Personne ne le lui demandait.**

**Les cinq blocs mermaid passent, et je peux enfin le dire.** La passe 1 avait écarté son propre échec comme un défaut d'environnement sans le prouver ; avec un DOM, les **10** blocs des quatre fichiers à diagrammes du dépôt passent, **0 échec**.

## Ce que je recommande

1. **Corriger `Docs/colyseus/README.md:279`** : l'hébergement n'est plus *« à trancher par l'utilisateur »*, il est tranché — la salle tourne en local, et les prix du §7 de l'étude restent écrits pour le jour où la question se reposera. C'est le seul constat qui touche à une décision.
2. **Donner la position des deux mesures du §2 qui ne l'ont pas** — les 1339 caractères et les 528 octets — ou retirer les chiffres. La ligne des 338 octets montre comment faire.
3. **Reporter la réserve du §5 là où l'affirmation est reprise** : la décision 9, et la sortie de test du §6.
4. Les cinq autres mineurs, dans l'ordre : le renvoi au « journal » de `a-match-over-the-network.md:9` · la story chargée de mesurer la coupure · le `tsconfig` des décorateurs que la foire aux questions documente · « l'instantané » de `Docs/colyseus/README.md:237` · les deux nombres de lignes du compte rendu.

**Les trois fichiers restent 🔨 EN COURS.** Aucun de ces neuf constats n'est lourd, et aucun ne demande de décision de jeu : je repasse quand ils sont traités.

---

# Review — STORY 5.2 : Étude Colyseus — **passe 3**

*Relu le 2026-12-14. **Passe 3**, sur l'état du dépôt à **13:46:22**, figé et recomparé à la fin : `cmp` dit qu'aucun des seize fichiers n'a bougé pendant la passe.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les 30 constats des passes 1 et 2 sont traités, et les deux chiffres que la passe 2 disait irreproductibles se refont à l'unité près : le développeur avait raison contre moi, et c'est moi qui mesurais mal.** Il reste **deux constats mineurs, aucun bloquant, aucun majeur** — deux échos : une ligne de `Docs/colyseus/README.md` que le lot ajoute et qui répète « mesuré » sans la réserve que l'étude vient de porter, et deux lignes du compte rendu qui chargent encore la story 5.22 d'une mesure que le document a renvoyée à la 5.25.

## Les mesures, relancées

| Commande | Résultat obtenu |
|---|---|
| `npm run verify` | **code de sortie 0**, les quatre muets |
| `npm test` | **92 fichiers · 2989 tests · 0 échec** — 22,76 s, vitest **4.1.11**. Identique au compte rendu |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0**, muets *(dans `verify`)* |
| `npx vitest run scripts/documented-paths.test.ts` | **47 assertions · 0 échec** — compté sur `assertionResults` du rapport JSON, pas par `grep` |
| **blocs mermaid** | **les 5 du lot passent** — 4 dans `a-match-over-the-network.md`, 1 dans `move-flow.md`. Et les **12** blocs des cinq fichiers à diagrammes du dépôt passent, **0 échec**, sous `mermaid@12.4.1` avec `jsdom` posé sur `globalThis` |
| liens markdown locaux des **16** fichiers du lot | **126 liens vérifiés, 0 mort** — exactement le chiffre annoncé |
| `git diff --numstat`, hors `.claude/settings.json` | **11 fichiers, 66 insertions, 31 suppressions** — conforme, et identique à la passe 2 pour la raison donnée : les corrections de la passe 2 sont tombées dans les deux fichiers non suivis |
| `wc -l` sur les deux documents livrés | **490** et **178** — les deux nombres du compte rendu |
| `npm view`, les six versions | `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22 — **les six encore exactes** |
| `colyseus/colyseus#341` | `state: closed` · `state_reason: completed` · `closed_at: 2020-10-20T21:24:38Z` |
| parties laissées en base | `select count(*) … where scope='local' and not shipped` → **0**. Mes deux programmes jetables n'écrivent rien en base, et le fichier temporaire est supprimé |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, et je n'y ai pas touché.

## Les huit corrections annoncées — vérifiées une par une

| # | Ce que le développeur annonce | Ce que j'ai vérifié |
|---|---|---|
| **22** 🟠 | `Docs/colyseus/README.md` §10 porte la décision du 2026-12-13 | ✅ **Fait.** `:279` écrit *« ✅ Tranché par l'utilisateur le 2026-12-13 : on ne l'héberge pas, on le fait tourner en local »*, avec les mots entiers de l'utilisateur — *« pour l'instant on se fout de savoir ou on va héberger colyseus, on va fle faire tourner en local »* —, le renvoi à l'[ADR-09](../../Docs/architecture.md), et **les deux voies chiffrées conservées** *« pour le jour où la question se reposera »*. Il reconnaît dans son compte rendu que c'était le constat 17 revenu, et dit pourquoi |
| **23** | les **1339 caractères** se refont, et la position est imprimée | ✅ **Exact, et il a raison contre moi.** Refait de mes mains : `parsePosition` → `newMatch` → `matchSeenBy(partie, LOWER)`, remplaçant sur les `bigint`. Sur `e1:king@lower/hero d8:queen@upper/hero` → **1339 exactement**. Et la plage annoncée est juste : **1333** sur `a1`/`a8`, **1345** sur `h1`/`h8`. Le `JSON.stringify` nu lève bien `Do not know how to serialize a BigInt`, et `king`, `queen`, `unitsBySquare`, `terrainBySquare`, `itemsBySquare` sont absents ou vides — **le point que la ligne dit compter est tenu** |
| **24** | les **528 octets** se refont à l'octet | ✅ **Exact, et il a encore raison contre moi.** Les deux positions sont maintenant imprimées en entier, et `Buffer.byteLength` sur la ligne telle qu'elle est écrite rend **338** et **528**. Mes 514 venaient bien de ma reconstruction depuis le modèle abrégé, pas de la position réelle — qui n'existait pas encore dans le document. **Et le voyage aller-retour est vrai lui aussi** : `renderPosition(parsePosition(ligne)) === ligne` pour les deux |
| **25** | « l'instantané » retiré de `Docs/colyseus/README.md` | ✅ **Fait.** Le mot n'apparaît plus dans aucun fichier du lot, sauf dans le compte rendu, où il est **cité** pour dire qu'il a été remplacé |
| **26** | le renvoi au « journal » récrit | ✅ **Fait.** `a-match-over-the-network.md:9` écrit maintenant *« l'envoi de la page par l'hébergeur, le clic, le moteur, et l'écriture du coup en base »*. Plus aucun dessin promis qui n'existe |
| **27** | la mesure de la coupure renvoyée à la **5.25** | ✅ **Fait, avec sa raison écrite.** `:170` : *« la 5.25 et pas la 5.22, parce que ce qui sépare les deux cas est qu'`allowReconnection` parte ou non, et que c'est elle qui l'écrit »*. Cohérent avec `:7`, `:172` et `EPIC-05:177`, que j'ai relus |
| **28** | la réserve du §5 reportée à la décision 9 et au §6 | ✅ **Fait aux deux endroits.** Décision 9 : *« Hors de ce dépôt, et sous `vitest@5.1.2` là où il résout `4.1.11` : voir l'encadré du §5 »*. §6, `:310` : *« dans le projet d'essai hors dépôt, sous `vitest@5.1.2`, comme tout le §5 … une observation, pas une mesure que ce dépôt sait refaire »*. ⚠️ **Mais pas dans `Docs/colyseus/README.md` §10** — voir le constat 31 |
| **29** | la foire aux questions porte **deux** entrées et demande **deux** réglages | ✅ **Exact, et c'est moi qui n'en citais que la moitié.** Lu à la source, `https://docs.colyseus.io/faq` : l'entrée *« Why is my room state not synchronizing with the client? »* **et** l'entrée *« TypeScript decorators aren't working »*, et **les deux** blocs `tsconfig.json` portent `"experimentalDecorators": true` **et** `"useDefineForClassFields": false`. La phrase *« This flag makes sure the decorators define property accessors properly »* est au mot, le renvoi `colyseus/colyseus#510` aussi, et la parenthèse *« The `schema()` builder does not need any tsconfig flags »* existe telle quelle. La conséquence qu'il en tire — sans le second réglage l'état **ne se synchronise pas, en silence** — est exactement ce que le titre de la première entrée dit |
| **30** | les deux nombres de lignes mesurés et datés | ✅ **Fait.** `wc -l` rend **490** et **178**, et la table des fichiers livrés porte les deux avec leur date et leur valeur d'origine |

## Le constat écarté — je tiens la raison pour vraie

`Docs/architecture.md:595` écrit *« `dependencies.test.ts` l'**épingle** »*. C'est bien l'emploi figuré que [`parler-clair.md`](../../.claude/rules/parler-clair.md) interdit, et le fichier est bien dans le lot.

**Sa raison est exacte, et je l'ai vérifiée** : `git diff -U0 -- Docs/architecture.md` ne montre que **deux hunks**, aux lignes **209-211** *(constat 17)* et **349** *(constat 16)*. La ligne 595 est hors de tout ce que le lot touche. J'ai aussi vérifié qu'il n'a pas laissé d'autre mot interdit **dans les lignes que le lot ajoute ou modifie** : j'ai passé les 66 lignes ajoutées et les deux documents neufs au crible de la liste de `parler-clair.md`, et les seuls emplois qui ressortent sont **les deux entrées de la règle elles-mêmes**, qui définissent les mots, et la citation de l'utilisateur dans la story. *(Et « les 15 $ achètent le certificat géré », au §7, est l'emploi littéral que la règle autorise en toutes lettres : quelque chose est vraiment payé.)*

**Le dépôt porte dix emplois d'« épingler » hors de `parler-clair.md`, dans six fichiers.** Les reprendre est un chantier à part ; le faire dans ce lot-ci ne corrigerait qu'un dixième du problème, dans le fichier qui se trouve ouvert. **Je tiens l'écartement pour honnête** : c'est une raison de périmètre, factuelle, vérifiable en une commande, et je l'ai vérifiée.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ✅ | **les deux derniers chiffres contestés se refont maintenant**, position à l'appui ; les 20 sources sont numérotées, et les affirmations neuves de cette passe sont vérifiées à la source |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | `Docs/architecture.md:209-211`, `Docs/colyseus/README.md:228-240`, `Docs/babylon/README.md:284-290` |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ✅ | 5 blocs du lot, **5 lus sans erreur** |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ✅ | `EPIC-05:130`, et `:16` ne contredit plus rien |
| `npm run verify` vert | ✅ | code de sortie 0 |

## Constats de la passe 3

*Numérotation continue : les passes 1 et 2 s'arrêtent à 30.*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 31 | 🟡 mineur | `Docs/colyseus/README.md:280` | **La réserve du §5 et le remède des décorateurs sont portés dans l'étude, et pas dans la page qu'on ouvrira.** Cette ligne, que **le lot ajoute**, répond au point « les tests de salle avec ceux du moteur » : *« **ils cohabitent, mesuré** : … six tests sont passés au vert sous vitest, et la couverture les mesure. ⚠️ **Deux pièges à régler dès le premier fichier** : un **port par fichier** … et **l'API sans décorateur** …, les décorateurs `@type` ne se transpilant pas »*. Les deux affirmations sont exactement celles que les constats 28 et 29 viennent de nuancer dans l'étude : la mesure vient d'un projet **hors dépôt**, sous `vitest@5.1.2`, et le piège des décorateurs a **un remède officiel** sur une page que l'étude cite. Ni l'une ni l'autre nuance n'est ici | C'est le **troisième** tour du même motif — une ligne que le lot écrit dit plus que ce que le lot prouve ailleurs *(constat 17 → 22, puis 28)*. Et `Docs/colyseus/README.md` §10 est, par construction, la page qu'un développeur ouvrira au début de la 5.22 : il y lira « mesuré » sans savoir que ça n'a pas été mesuré ici |
| 32 | 🟡 mineur | `HANDOVER-STORY-5.2.md:89` et `:118` | **Le compte rendu charge encore la story 5.22 d'une mesure que le constat 27 a renvoyée à la 5.25.** Sa section de doutes, `:89`, écrit *« la story **5.22** doit le mesurer avec un vrai navigateur et une vraie coupure »*, et sa ligne de correction du constat 7, `:118`, *« charge la **5.22** de le mesurer »*. Sa propre ligne 178 dit l'inverse : *« La mesure de la coupure est renvoyée à la story 5.25, pas à la 5.22 »*. Les trois lignes portent la même date | Le plus petit des défauts, mais c'est nommément ce que [`story-workflow.md`](../../.claude/rules/story-workflow.md) demande en clôturant une review : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent … Les corriger ou les dater »*. Et c'est la **section des doutes**, celle que la règle appelle la plus utile du document |

## Ce qui est bien fait

**Les deux chiffres que j'avais contestés étaient justes, et il l'a prouvé en les refaisant.** C'est la deuxième passe de suite où une mesure refaite me corrige — les neuf masques `bigint` à la passe 2, les 1339 et les 528 ici. Il ne s'est pas contenté de recopier mon chiffre ni de retirer le sien : il a imprimé **la position** qui produit le nombre, et expliqué **pourquoi** le nombre bouge — les masques s'écrivent en décimal, donc la longueur suit les cases occupées. C'est exactement ce que la ligne des 338 octets faisait déjà, et ce que les constats 13, 23 et 24 réclamaient : **un chiffre donné comme mesuré porte de quoi le refaire.**

**Et sur le constat 29, il est allé lire la source au lieu de me croire.** J'avais cité une entrée de la foire aux questions et un réglage ; il y en a **deux et deux**, et le second — `useDefineForClassFields: false` — est le plus dangereux des deux, parce que son absence ne lève rien : l'état cesse simplement de se synchroniser. Le relever en corrigeant un constat qui ne le demandait pas est le contraire du minimum syndical.

**Trois autres choses que j'ai vérifiées et qui tiennent.**

- **La prescription `onDrop` plutôt que `onLeave`** — que l'étude répète en trois endroits — est **exactement la recommandation officielle**. J'ai lu `docs.colyseus.io/room/reconnection.md` : *« This hook is where you should call `allowReconnection()` »*, et *« `onDrop()` is optional, but recommended for code clarity »*. Et la source le confirme : `Room.ts:2500` choisit `(code === CloseCode.CONSENTED || client.state === ClientState.RECONNECTING) ? this.onLeave : (this.onDrop || this.onLeave)`. *(Je note que la foire aux questions, elle, montre encore `onLeave` — c'est elle qui est en retard, pas l'étude.)*
- **Les cinq notes de version sont justes au mot**, relues à la source `api.github.com/repos/colyseus/colyseus/releases` : la 0.18.26 vise bien `allowReconnection()` dans `onLeave()`, la 0.18.28 ouvre bien sur `autoBatchMessages` *(« in the same order », d'un même battement — la rétractation de la passe 2 était la bonne)*, et la 0.18.30 porte bien *« Update `@colyseus/schema` to 5.0.51 or later as well »*, satisfaite par la 5.0.53 du §1.
- **Les huit « pliée » ont disparu du dépôt vivant.** Un balayage de `Docs/`, `.claude/` et `artifacts/epics|etudes` ne rend plus que des mots qui ressemblent — « multiplie », « remplie », « repliée » — et un emploi figuré de `Docs/PRD.md:925` qui parle d'une classe pliant la géométrie, ce qui n'est pas l'image interdite et n'est pas dans le lot.

## Ce que je recommande

1. **Porter dans `Docs/colyseus/README.md:280` les deux nuances que l'étude porte déjà** : que les six tests verts viennent d'un projet hors dépôt sous un autre vitest, et que le piège des décorateurs a un remède officiel à deux réglages. Deux incises, et le renvoi au §5 de l'étude suffit à les porter.
2. **Corriger `HANDOVER-STORY-5.2.md:89` et `:118`** : la mesure de la coupure est à la **5.25**, comme le document livré et la ligne 178 du compte rendu le disent déjà.

**Les trois fichiers restent 🔨 EN COURS.** Aucun des deux constats ne demande une décision de jeu, aucun ne touche au fond de l'étude — qui est, lui, vérifié : je repasse quand ils sont traités.

---

# Review — STORY 5.2 : Étude Colyseus — **passe 4**

*Relu le 2026-12-14. **Passe 4**, sur l'état du dépôt à **13:57:34**, figé et recomparé à la fin : `cmp` dit qu'aucun des quinze fichiers n'a bougé pendant la passe. L'engagement de la session de code a été tenu.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les deux constats de la passe 3 sont traités, et j'ai refait le balayage moi-même, sur les seize fichiers et sur toutes les affirmations que les trois passes ont nuancées, pas seulement sur les quatre choisies.** Les quatre que la session de code annonce tiennent : « six tests verts » est sous réserve aux trois endroits, aucune ligne du lot ne dit plus que l'hébergement est à trancher, la mesure de la coupure est à la 5.25 partout, et `useDefineForClassFields` est dans les deux fichiers qui parlent des décorateurs. **Mais le motif réapparaît une cinquième fois, à un endroit qu'aucun des quatre `grep` ne couvrait** : le compte rendu garde, à sa ligne 127, l'affirmation sur `autoBatchMessages` que l'étude a rétractée et que le compte rendu lui-même rétracte trente-trois lignes plus bas. **Donc « zéro reste » est faux**, et la leçon qui s'appuie dessus l'est aussi. Rien de tout cela ne touche au fond de l'étude, qui est vérifié depuis trois passes.

## Les mesures, relancées

| Commande | Résultat obtenu |
|---|---|
| `npm run verify` | **code de sortie 0**, les quatre muets |
| `npm test` | **92 fichiers · 2989 tests · 0 échec** — 21,26 s, vitest **4.1.11**. Identique au compte rendu |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0**, muets *(dans `verify`)* |
| `npx vitest run scripts/documented-paths.test.ts` | **47 assertions · 0 échec** — compté sur `assertionResults` du rapport JSON, pas par `grep` |
| **blocs mermaid** | **les 5 du lot passent** — 4 dans `a-match-over-the-network.md`, 1 dans `move-flow.md`. Et les **11** blocs des quatre fichiers à diagrammes du lot passent, **0 échec**, sous `mermaid@12.4.1` avec `jsdom` posé sur `globalThis` |
| liens markdown locaux des **16** fichiers du lot | **129 liens vérifiés, 0 mort** — exactement le chiffre annoncé |
| `git diff --numstat`, hors `.claude/settings.json` | **11 fichiers, 66 insertions, 31 suppressions** — conforme |
| `wc -l` sur les deux documents livrés | **490** et **178** — inchangés, comme annoncé ; les deux corrections tombent bien dans `Docs/colyseus/README.md` *(289 lignes)* et le compte rendu *(210)* |
| `npm view`, les six versions | `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22 — **les six encore exactes** |
| parties laissées en base | `select count(*) … where scope='local' and not shipped` → **0**. Je n'ai créé aucune partie ; `npm test` a nettoyé les siennes |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, et je n'y ai pas touché.

## Les deux corrections annoncées — vérifiées

| # | Ce que le développeur annonce | Ce que j'ai vérifié |
|---|---|---|
| **31** | `Docs/colyseus/README.md` §10 ne dit plus « mesuré » tout court | ✅ **Fait, et les quatre nuances sont là.** `:280` porte désormais, en toutes lettres : *« cette mesure a été prise hors de ce dépôt, sous `vitest@5.1.2`, là où il résout `4.1.11` »* · *« le projet d'essai n'est pas livré, donc **ce dépôt ne sait pas la refaire** »* · *« **le premier fichier de test de salle doit les revérifier pour de bon** »* · et *« il existe un second chemin pour les décorateurs … `"experimentalDecorators": true` **et `"useDefineForClassFields": false`** »*. J'ai relu la source : `https://docs.colyseus.io/faq.md`, entrée *« TypeScript decorators aren't working »*, porte bien **les deux réglages** dans son bloc `tsconfig.json`. La ligne ne promet plus rien que le §5 de l'étude ne tienne |
| **32** | les deux lignes du compte rendu disent la **5.25** | ✅ **Fait aux deux endroits, avec le renvoi au constat.** `:89` écrit *« **la story 5.25 doit le mesurer** … (J'avais d'abord écrit 5.22 ici et à la ligne du constat 7 ; c'est le constat 27 qui l'a corrigé …, et le constat 32 a trouvé que je ne l'avais corrigé que dans le document livré) »*, et `:118` *« charge **la 5.25** de le mesurer *(j'avais écrit 5.22 ; corrigé au constat 27, et dans cette ligne-ci au constat 32)* »*. Plus aucune occurrence de « 5.22 » chargée de cette mesure dans les seize fichiers |

## Le balayage, refait de mes mains

J'ai passé les **seize** fichiers du lot au `grep`, sur les quatre affirmations que la session de code annonce avoir balayées **et** sur les autres que les trois passes ont nuancées.

| L'affirmation | Ce que j'ai trouvé |
|---|---|
| « six tests verts » / « 517 ms » | **quatre endroits, pas trois** — `README:280`, `etude:41` *(décision 9)*, `etude:216` *(§5)* et `HANDOVER:83`. **Les quatre sont sous réserve** : les trois premiers nomment `vitest@5.1.2` et le projet non livré ; `HANDOVER:83` est dans la liste explicite de ce qui vient de sous-agents, dont le titre porte déjà la provenance. ✅ |
| « à trancher par l'utilisateur » sur l'hébergement | **plus aucune.** Les sept occurrences restantes portent sur **d'autres sujets** et sont toutes antérieures au lot : l'historique lisible *(`supabase-legend-state-ecalis.md:118`, `:123`)*, la caméra Babylon *(`EPIC-05:157`, `architecture.md:134`)*, le panneau de réglages *(`EPIC-05:194`)* et la définition d'« OUVERT » *(`architecture.md:4`)*. ✅ |
| la story chargée de mesurer la coupure | **5.25 partout** — `a-match-over-the-network.md:7`, `:170`, `:172`, `EPIC-05:177`, `HANDOVER:89`, `:118`, `:178`, `etude:39`, `README:277`. ✅ |
| `useDefineForClassFields` | **dans les deux fichiers qui parlent des décorateurs** — `etude:259` et `README:280` —, et dans le compte rendu. ✅ |
| « projeter » · « une projection » *(constat 1)* | **absent du lot**, sauf l'entrée de `parler-clair.md` qui le définit et les deux lignes qui racontent la correction. ✅ |
| le ticket `#341` donné comme ouvert *(constat 2)* | **plus une seule fois.** `etude:39`, `:335` et `:484` le disent fermé, avec sa date et son `state_reason`. ✅ |
| « aucune recette officielle » *(constat 3)* | **retiré.** `etude:441` dit maintenant *« aucun code public ne la montre appliquée à un rejeu »*, ce qui est vrai et borné. ✅ |
| « comme le dépôt le fait déjà pour Babylon » *(constat 8)* | **retiré**, et remplacé à `etude:357` par l'aveu inverse : *« Le dépôt n'a aucun précédent à invoquer ici … C'est donc un avis, pas une pratique maison »*, avec la commande qui le prouve. ✅ |
| la condition « in development » du 0.18.28 *(constat 10)* | **portée** à `etude:351`, avec la citation entière et *« En production, il faut toujours ce drapeau »*. ✅ |
| « un instantané » · « un aller-retour » · « épingler » *(constats 12, 25)* | **aucun emploi dans ce que le lot ajoute.** Les quatre occurrences d'« épingler » qui restent dans les fichiers du lot — `architecture.md:595`, `language.md:200`, `:378`, `:380`, `project-structure…:115` — sont **toutes hors des hunks** : vérifié sur `git diff -U0`, le lot ne touche que les lignes 165, 440 et 505 de `language.md` et n'ajoute que trois lignes à `project-structure…`. C'est l'écartement que la passe 3 a jugé honnête, et il couvre bien ces lignes-là aussi. ✅ |
| « pliée » *(constat 16)* | **aucune occurrence vivante.** Le seul reste est le mot cité dans l'entrée de `parler-clair.md` qui l'interdit, et le compte de cette entrée est passé de « quatre » à **« huit »**, avec l'aveu de l'erreur. ✅ |
| le renvoi au « journal » de `move-flow.md` *(constats 14, 26)* | **cohérent dans les deux sens** : le `participant J` a disparu du dessin, et `a-match-over-the-network.md:9` ne le promet plus. ✅ |
| la citation coupée et les décisions manquantes *(constats 18, 19)* | **la citation est entière** *(`STORY:55`, la phrase complète avec « ca me permettra de garder une image… »)*, et la table des décisions en porte **cinq**, les deux corrections de langue comprises. ✅ |
| `autoBatchMessages` *(rétracté à la passe 2)* | ❌ **l'affirmation rétractée survit dans le compte rendu — voir le constat 33.** |

**Les quatre `grep` que la session de code annonce sont justes.** Ce qui manque est que la liste des quatre a été choisie, et qu'elle laisse dehors l'affirmation que le lot avait **lui-même** rétractée deux passes plus tôt — celle que la passe 2 avait portée à son crédit.

## Ce que j'ai lu pour vérifier, à la source

- **`https://api.github.com/repos/colyseus/colyseus/releases?per_page=100`** — les notes de `@colyseus/core@0.18.28` et `0.18.30`, lues en entier. La 0.18.28 écrit : *« Rooms that send many messages per tick (hits, projectiles, effects) can now spend far less server CPU sending them: set `this.autoBatchMessages = true`, and everything one `setFixedTimestep()` / `setTimestep()` tick sends to a client goes out in a single socket write, **in the same order** … It's off by default, and needs the matching transport release (e.g. `@colyseus/ws-transport` 0.18.5) »*. **C'est une économie de processeur, pas une garantie d'ordre** : la phrase dit que le groupement **conserve** l'ordre à l'intérieur d'un battement, et ne dit rien de l'ordre hors groupement. La 0.18.30 porte bien *« Hardened how room input is decoded. Update `@colyseus/schema` to 5.0.51 or later as well. »*
- **`https://docs.colyseus.io/faq.md`** — l'entrée *« TypeScript decorators aren't working »* et son bloc `tsconfig.json`, qui porte **`experimentalDecorators` et `useDefineForClassFields`**, les deux, comme l'étude et le `README` le disent maintenant.
- **L'archive npm de `@colyseus/core@0.18.30`** — j'ai vérifié les deux faits sur lesquels la décision 6 repose, qu'aucune passe n'avait encore ouverts : `AFTER_PATCH_OPTS = Object.freeze({ afterNextPatch: true })` à `src/Room.ts:69`, et `const DEFAULT_PATCH_RATE = 1000 / 20; // 20fps (50ms)` à `:57`. **La décision 6 est bien fondée sur `afterNextPatch`**, et pas sur `autoBatchMessages` — ce qui est exactement ce que l'étude écrit, et exactement ce que le compte rendu continue de nier à sa ligne 127.
- **`npm view`** pour les six versions.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ✅ | aucune affirmation de l'étude n'est restée fausse ou irreproductible après quatre passes ; les deux derniers faits que personne n'avait ouverts — `afterNextPatch` et le `patchRate` — sont justes |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | `Docs/architecture.md:209-211`, `Docs/colyseus/README.md:228-240`, `Docs/babylon/README.md:284-290` |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ✅ | 5 blocs du lot, **5 lus sans erreur** |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ✅ | `EPIC-05:130`, et `:16` porte `@colyseus/sdk` |
| `npm run verify` vert | ✅ | code de sortie 0 |

## Constats de la passe 4

*Numérotation continue : les passes 1, 2 et 3 s'arrêtent à 32.*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 33 | 🟡 mineur | `HANDOVER-STORY-5.2.md:127` vs `:160` et `artifacts/etudes/etude-colyseus.md:355` | **Le compte rendu garde l'affirmation sur `autoBatchMessages` que le lot a rétractée — et il la rétracte lui-même trente-trois lignes plus bas.** La ligne 127 écrit : *« `autoBatchMessages`, **qui garantit l'ordre d'envoi** — ajouté, parce que **la décision 6 s'appuie dessus** »*. Les deux moitiés sont fausses. La note de version, que j'ai relue à la source, ne promet l'ordre **qu'à l'intérieur d'un battement groupé** et ne parle que d'économie de processeur. Et la décision 6 **ne s'appuie pas dessus** : `etude:355` l'écrit — *« ce n'est pas une garantie générale sur l'ordre des messages … elle s'appuie sur `afterNextPatch` »* — et `HANDOVER:160` le redit dans le même fichier : *« j'en avais tiré « c'est la preuve que Colyseus garantit l'ordre d'envoi », ce que la note ne dit pas … La décision 6 ne s'appuie pas dessus mais sur `afterNextPatch` »*. **C'est la cinquième fois que le motif revient** *(17 → 22 → 28 → 31 → 33)*, et c'est le cas le plus net : la rétractation a été **faite spontanément**, portée au crédit du lot par la passe 2, et **jamais reportée à la ligne qui annonçait la correction**. Aucun des quatre `grep` annoncés ne couvrait ce mot | Le plus petit des défauts par ses conséquences — c'est un compte rendu, pas un document que la story 5.22 ouvrira. Mais c'est **la preuve que « zéro reste » est faux**, et c'est précisément ce que `story-workflow.md` demande en clôturant une review : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent »*. La ligne 127 est une section d'origine qui ment |
| 34 | 🟡 mineur | `HANDOVER-STORY-5.2.md`, section *« Ce que quatre passes m'ont appris »* | **La leçon décrit mal ce qui s'est passé, dans sa dernière phrase.** Elle écrit : *« Les corrections des passes 2 et 3 sont les seules que j'aie vérifiées comme ça — d'où, cette fois, zéro reste. »* **Les deux moitiés sont démenties par le dépôt lui-même.** D'une part, les constats **31 et 32** de la passe 3 sont nés **dans les corrections de la passe 2** — 31 parce que la réserve du constat 28 n'avait pas été portée à `README:280`, 32 parce que la story chargée de la mesure n'avait pas été changée dans le compte rendu : si ces corrections-là avaient été balayées au `grep`, la passe 3 n'aurait rien trouvé. D'autre part, « zéro reste » est faux, par le constat 33. ⚠️ **Et le diagnostic de la leçon, lui, est juste** — *« quand une correction porte sur une affirmation, elle se cherche par `grep` sur tout le lot »* : c'est exactement la bonne règle, et c'est elle qui aurait attrapé `autoBatchMessages` si elle avait été appliquée à **toutes** les affirmations nuancées au lieu de quatre | Une leçon qui se conclut sur un résultat qu'elle n'a pas obtenu est moins utile qu'une leçon qui dit ce qui reste. C'est la section que la story suivante lira pour savoir quoi ne pas refaire |

## Ce qui est bien fait

**Le balayage a bien eu lieu, et il a marché sur tout ce qu'il couvrait.** J'ai refait les quatre `grep` annoncés et douze autres, sur les seize fichiers, et **les quinze affirmations que les trois passes ont nuancées sont nuancées partout** — y compris dans un quatrième endroit pour « six tests verts » que la session de code n'avait pas compté. Après trente-deux constats, c'est la première passe où je ne trouve plus **aucune** ligne du lot qui promette plus que le lot ne prouve. Les deux seuls restes sont dans le compte rendu, et ils parlent du compte rendu lui-même.

**Les deux corrections sont faites au bon endroit et vérifiées à la source.** La ligne de `Docs/colyseus/README.md` §10 ne se contente pas de renvoyer au §5 : elle **recopie** les quatre nuances, ce qui est le bon choix pour une page qu'on ouvrira seule. Et le second réglage des décorateurs y est nommé avec sa conséquence — *« un état qui ne se synchronise pas en silence »* —, ce qui est la moitié qui compte.

**La consigne de travail a été tenue.** `cmp` dit qu'aucun des quinze fichiers n'a bougé entre mon gel de 13:57:34 et la fin de ma passe. La passe 2 avait dû figer les fichiers en cours de lecture ; cette fois, rien n'a bougé.

**Et deux faits que personne n'avait encore ouverts tiennent.** J'ai ouvert l'archive de `@colyseus/core@0.18.30` pour `afterNextPatch` et le `patchRate` — les deux fondations de la décision 6, répétée dans trois fichiers du lot. Les deux sont dans la source, au caractère près.

## Le constat écarté — la raison reste vraie

`Docs/architecture.md:595` garde *« `dependencies.test.ts` l'**épingle** »*. **J'ai revérifié la raison** : `git diff -U0 -- Docs/architecture.md` ne montre que deux hunks, aux lignes **209-211** et **348-349**. La ligne 595 est hors du lot, et j'ai élargi la vérification aux trois autres fichiers du lot qui portent ce mot — `language.md:200`, `:378`, `:380` et `project-structure-module-organization.md:115` : **aucune de ces lignes n'est dans un hunk non plus**, le lot ne touchant que les lignes 165, 440 et 505 de `language.md` et n'ajoutant que trois lignes à l'autre. L'écartement est honnête et sa raison couvre bien tous ces emplois : c'est un chantier de périmètre, pas un défaut de ce lot.

## Ce que je recommande

1. **Corriger `HANDOVER-STORY-5.2.md:127`** : `autoBatchMessages` ne garantit pas l'ordre d'envoi, et la décision 6 ne s'appuie pas dessus. La ligne 160 du même fichier et le §6 de l'étude donnent déjà la phrase juste — il suffit de la recopier, avec la mention que cette ligne-ci était restée en retard.
2. **Récrire la dernière phrase de la leçon** : les corrections de la passe 2 n'ont pas été balayées — les constats 31 et 32 en sortent —, et « zéro reste » n'est pas vrai. Le diagnostic, lui, est à garder tel quel : c'est le bon.

**Les trois fichiers restent 🔨 EN COURS.** Les deux constats sont dans le compte rendu, aucun ne touche au fond de l'étude ni aux documents que la story 5.22 ouvrira, et aucun ne demande de décision de jeu : je repasse quand ils sont traités.

---

# Review — STORY 5.2 : Étude Colyseus — **passe 5**

*Relu le 2026-12-14. **Passe 5**, sur l'état du dépôt à **14:06:42**, figé et recomparé à la fin : `cmp` dit qu'aucun des quinze fichiers du lot n'a bougé pendant la passe.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les deux constats de la passe 4 sont traités, et la correction que la session de code annonce d'elle-même l'est aussi.** J'ai refait le balayage de mes mains — **21 motifs sur les 15 fichiers du lot** —, et il confirme ce que la passe 4 écrivait : **aucune ligne d'un document livré ne promet plus que le lot ne prouve**, et tout ce qui reste des affirmations corrigées vit soit dans les entrées de `parler-clair.md`, qui sont la règle, soit dans une citation marquée comme rétractée. **Ce qui reste est trois constats mineurs, aucun bloquant, aucun majeur** — et les trois sont, une sixième fois, dans le **récit des corrections** : trois nombres recopiés à la main que le compte rendu n'a pas recomptés — « dix fichiers » pour un lot de seize, « seize motifs » pour une liste de quatorze, et des numéros de passe qui comptent un de plus que le dépôt n'en a connus.

## Les mesures, relancées

| Commande | Résultat obtenu |
|---|---|
| `npm run verify` | **code de sortie 0** — les quatre muets |
| `npm test` *(dans `verify`)* | **92 fichiers · 2989 tests · 0 échec** — 25,54 s, vitest **4.1.11**. Identique au compte rendu |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0**, muets |
| `npx vitest run scripts/documented-paths.test.ts` | **1 fichier · 47 assertions · 0 échec** — compté sur `assertionResults` du rapport JSON, pas par `grep` |
| **blocs mermaid** | **les 5 du lot passent** — 4 dans `a-match-over-the-network.md`, 1 dans `move-flow.md`. Et les **11** blocs des quatre fichiers à diagrammes du lot passent, **0 échec**, sous `mermaid@12.4.1` avec `jsdom` posé sur `globalThis` |
| liens markdown locaux des **16** fichiers du lot | **130 liens vérifiés, 0 mort** — exactement le chiffre annoncé |
| `git diff --numstat`, hors `.claude/settings.json` | **11 fichiers, 66 insertions, 31 suppressions** — conforme, et inchangé depuis la passe 2 : les corrections des passes 3 et 4 tombent dans des fichiers non suivis |
| `wc -l` sur les deux documents livrés | **490** et **178** — les deux nombres du compte rendu, inchangés |
| `npm view`, les six versions | `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22 — **les six encore exactes** |
| parties laissées en base | `select count(*) … where scope='local' and not shipped` → **0**. Je n'ai créé aucune partie ; `npm test` a nettoyé les siennes |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, et je n'y ai pas touché.

⚠️ **Ce qui a bougé depuis la passe 4, et rien d'autre.** `ls --time-style` dit que `HANDOVER-STORY-5.2.md` et `STORY-5.2-etude-colyseus.md` datent de **14:05:36**, une minute avant ma passe ; l'étude est restée à 13:43:05, le diagramme à 13:43:22, `Docs/colyseus/README.md` à 13:55:30 et `Docs/architecture.md` à 13:27:02. **Les documents livrés n'ont pas été touchés par la passe 4**, ce qui est exactement ce que la session de code annonçait.

## Les trois corrections annoncées — vérifiées

| # | Ce que le développeur annonce | Ce que j'ai vérifié |
|---|---|---|
| **33** | `HANDOVER:127` ne garde plus *« qui garantit l'ordre d'envoi … la décision 6 s'appuie dessus »* | ✅ **Fait, et la citation est bien marquée comme rétractée.** La ligne dit maintenant ce que la note de version dit — *« tous les messages d'un même battement groupé partent en une seule écriture de socket, dans cet ordre-là, ce qui économise du processeur »* — puis, en toutes lettres : *« **Ce n'est pas une garantie générale sur l'ordre des messages, et la décision 6 ne s'appuie pas dessus** mais sur `afterNextPatch` »*. La phrase fausse y figure **entre guillemets, datée et nommée** : *« Cette ligne-ci a gardé jusqu'au 2026-12-14 la phrase que je m'étais moi-même rétractée une heure plus tôt : « qui garantit l'ordre d'envoi … la décision 6 s'appuie dessus ». C'est le constat 33. »* C'est la forme qu'il fallait : la faute est lisible **comme une faute**, pas recopiée. Et elle est cohérente avec `etude:355`, que j'ai relue — *« dans le même ordre »*, d'un même battement |
| **34** | la leçon ne promet plus rien, et porte la règle qu'il fallait écrire | ✅ **Fait.** La section porte son propre démenti, cité et expliqué : *« les constats 31 et 32 sont nés **dans** les corrections de la passe 2, donc celles-là n'avaient rien vérifié de la sorte ; et « zéro reste » est tombé à la passe 4, par le constat 33 »*. Et la règle est écrite : *« **La liste à balayer n'est pas celle des constats : c'est celle de tout ce que le lot affirme et qui a changé.** »* Le diagnostic d'origine — une correction se cherche par `grep` sur tout le lot — est gardé tel quel, ce qui est le bon choix : c'est la seule phrase de la section qui ait survécu à sa propre relecture |
| **—** | *(correction de lui-même)* `HANDOVER:142` renvoie à la section où il reconnaît que son remède mermaid était faux | ✅ **Fait.** La ligne garde *« donc c'est son environnement »* — ce qui est vrai, et que j'ai confirmé — mais elle ajoute : *« ⚠️ **Mais la raison que j'en donnais était fausse** — voir plus bas, « Et mon remède mermaid ne marchait pas » : ce qui fait passer les `flowchart` est `jsdom` posé sur `globalThis`, pas la neutralisation de `DOMPurify` »*. **Mesuré ici une troisième fois** : avec `jsdom` sur `globalThis` et `globalThis.DOMPurify` laissé indéfini, les **11** blocs du lot passent sans un échec |

## Le balayage, refait de mes mains

**21 motifs, passés sur les 15 fichiers du lot** *(je ne balaie pas `REVIEW-STORY-5.2.md`, qui est mon propre fichier)*. Voici ce que chacun rend.

| Le motif | Ce qu'il reste |
|---|---|
| « projeter » · « une projection » | **l'entrée de `parler-clair.md` qui les interdit**, et la ligne du compte rendu qui raconte la correction. ✅ |
| « pliée » · « plié » · « le pli » | **l'entrée de la règle**, et le récit des corrections. Les trois autres touches sont autre chose : *« multiplie »* `(architecture.md:502)`, *« un squelette qui plie un personnage »* `(babylon:187)` — l'emploi littéral — et la story qui cite l'utilisateur. ✅ |
| « un instantané » · « un aller-retour » | **les deux entrées de la règle**, et le récit. ✅ |
| « épingler » | `architecture.md:595`, `language.md:200`, `:378`, `:380`, `project-structure…:115` — **toutes hors des hunks**, revérifié : `git diff -U0` ne touche que les lignes 165, 440 et 505 de `language.md`, 209-211 et 348-349 de `architecture.md`, et n'ajoute que trois lignes à `project-structure…`. L'écartement tient *(voir plus bas)*. ✅ |
| le ticket `#341` donné comme ouvert | **plus une fois** : il est dit fermé, avec sa date et son `state_reason`, y compris dans la source [S16]. ✅ |
| « aucune recette officielle » | **retiré.** ✅ |
| « comme le dépôt le fait déjà pour Babylon » | **retiré.** ✅ |
| les 1346 caractères · les 683 octets | **plus aucune trace des deux chiffres irreproductibles** ; le compte rendu ne les nomme que pour dire qu'ils ont été refaits. ✅ |
| `colyseus.js` comme client actuel | **plus une fois** : les six mentions restantes le nomment **pour dire qu'il est périmé et figé à 0.16.22**. ✅ |
| l'hébergement « à trancher » | **plus aucune sur ce sujet.** ⚠️ **Et j'ai trouvé une occurrence que la passe 4 n'avait pas listée** — `Docs/colyseus/README.md:251`, *« À trancher sur pièces, quand les règles seront figées »* — **mais elle est sous le titre « La question, telle qu'elle était posée »**, précédée de *« Le texte d'origine est conservé ci-dessous : il dit ce qu'on croyait avant de mesurer »*. C'est une archive explicitement marquée, pas une question rouverte. ✅ |
| la 5.22 chargée de mesurer la coupure | **5.25 partout** — document livré, epic, compte rendu. ✅ |
| « garantit l'ordre d'envoi » | **une seule occurrence, et c'est la citation rétractée** du constat 33. ✅ |
| les 453 et 170 lignes | **datées avec leurs valeurs d'aujourd'hui**, 490 et 178, que `wc -l` confirme. ✅ |
| le « journal de la partie » de `move-flow.md` | **absent du dessin**, et plus promis par `a-match-over-the-network.md:9`. ✅ |
| le remède mermaid | **rectifié aux deux endroits** *(ci-dessus)*. ✅ |
| « zéro reste » | **une seule occurrence, citée comme fausse.** ✅ |
| « six tests verts » · « 517 ms » | **quatre endroits, les quatre sous réserve** — `README:280`, `etude:41`, `etude:216`, `HANDOVER:83`. ✅ |
| `useDefineForClassFields` | **dans les deux fichiers qui parlent des décorateurs**, plus le compte rendu. ✅ |
| « dix fichiers du lot » · « seize motifs » · le compte des passes | ❌ **trois nombres recopiés qui ne tiennent pas — constats 35, 36 et 37.** |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ✅ | cinq passes n'ont plus trouvé une seule affirmation fausse ou irreproductible dans l'étude ; les six versions npm sont encore exactes ce jour |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | `Docs/architecture.md:209-211`, `Docs/colyseus/README.md:228-240`, `Docs/babylon/README.md:284-290` |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ✅ | 5 blocs du lot, **5 lus sans erreur** ; et les 11 du lot entier passent |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ✅ | `EPIC-05:130`, et `:16` porte `@colyseus/sdk` |
| `npm run verify` vert | ✅ | code de sortie 0 |

## Constats de la passe 5

*Numérotation continue : les passes 1 à 4 s'arrêtent à 34.*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 35 | 🟡 mineur | `HANDOVER-STORY-5.2.md:41` | **Une mesure du compte rendu porte encore le nombre de fichiers du lot au 2026-12-13.** La table *« Les mesures annoncées »*, dont l'en-tête dit *« Prises le 2026-12-14, après la dernière modification »*, écrit : *« les liens markdown des **dix** fichiers du lot → 0 lien mort »*. **Le lot n'a pas dix fichiers, il en a seize** *(onze suivis hors `.claude/settings.json`, et cinq non suivis)*, et la mesure que la relecture a réellement prise est **130 liens sur 16 fichiers** depuis la passe 3. Le « dix » est celui de la passe 1, quand le lot n'en comptait que dix | Le fait — **0 lien mort** — reste vrai, et je viens de le remesurer. C'est le nombre qui est périmé, et c'est nommément le défaut du constat 30, corrigé pour deux lignes de la même table *(453 → 490, 170 → 178)* et laissé sur la troisième |
| 36 | 🟡 mineur | `HANDOVER-STORY-5.2.md:229` | **Le compte du balayage ne correspond pas à la liste qu'il introduit.** La ligne écrit : *« Pas une liste de quatre affirmations choisies à la main : **seize** motifs, passés sur les **seize** fichiers touchés »*, puis énumère les motifs séparés par des `·`. **Il y en a quatorze** *(je les ai comptés en découpant la ligne)*, et aucune lecture ne donne seize : en développant *« les quatre mots interdits »* on arrive à dix-sept, en développant aussi *« les 453 et 170 lignes »* à dix-huit. Le nombre est collé à *« les **seize** fichiers touchés »*, qui est juste — c'est de là qu'il a l'air d'être recopié | C'est le défaut que `parler-clair.md` a nommé le 2026-12-10, dans son entrée **« des comptes »** : *« des nombres recopiés à la main … on dit un nombre, et on dit ce qu'il compte »*. Il coûte peu — mais il est dans **la section qui rend compte du balayage**, c'est-à-dire la preuve que les constats 33 et 34 ont été traités à la racine |
| 37 | 🟡 mineur | `HANDOVER-STORY-5.2.md:206`, `:208`, `:235` — et `STORY-5.2-etude-colyseus.md:3`, qui dit l'inverse | **Les deux titres de leçon du compte rendu comptent une passe de plus qu'il n'y en a eu, et leur chiffre d'ouverture est périmé.** *« Ce que **quatre** passes m'ont appris »* a été écrit en traitant la passe **3**, et *« Ce que **cinq** passes disent de ce compte rendu »* en traitant la passe **4** — il n'y en avait alors eu que quatre, et la cinquième est celle-ci. Dans le même paragraphe, *« **Trente-deux** constats, et le même défaut **quatre** fois »* est resté tel quel, alors que le fichier en enregistre **34** et que la passe 4 appelle le constat 33 *« la **cinquième** fois que le motif revient »*, ce que l'addendum raconte sans renuméroter. ⚠️ **Et la story, elle, compte juste** : `STORY-5.2:3` écrit *« **quatre** passes de relecture reçues le 2026-12-14, leurs 34 constats traités »*. Les deux fichiers de la même story ne disent donc pas le même nombre de passes | Rien ne dépend de ces chiffres — mais c'est **la section que la story suivante lira pour savoir quoi ne pas refaire**, et la leçon qu'elle porte est précisément *« un nombre se mesure, il ne se recopie pas »*. Une leçon sur les nombres recopiés qui s'ouvre sur trois nombres recopiés s'abîme toute seule |

## Ce qui est bien fait

**Les deux constats de la passe 4 sont traités à la racine, et la citation rétractée porte sa marque.** C'était la demande explicite : une phrase fausse recopiée sans sa marque aurait été le défaut 33 une seconde fois. Elle est entre guillemets, datée du 2026-12-14, et nommée comme la faute qu'elle est — on ne peut pas la lire pour autre chose.

**La leçon ne promet plus rien, et elle porte enfin la bonne règle.** *« La liste à balayer n'est pas celle des constats : c'est celle de tout ce que le lot affirme et qui a changé »* est exactement ce qui aurait attrapé `autoBatchMessages` à la passe 2. Et le diagnostic d'origine est gardé plutôt que récrit, parce qu'il était juste : c'est la bonne façon de corriger une leçon.

**Le balayage a bien été refait, et il tient sous le mien.** J'ai passé 21 motifs sur les 15 fichiers — les quatorze qu'il annonce, plus `autoBatchMessages`, `DOMPurify`, `useDefineForClassFields`, « six tests verts », « épingler », « 5.22 » et « à trancher ». **Je n'ai trouvé aucune ligne d'un document livré qui promette plus que le lot ne prouve**, et la seule occurrence que la passe 4 n'avait pas listée — `Docs/colyseus/README.md:251` — est sous un titre qui dit en toutes lettres que le texte est conservé tel qu'il était avant de mesurer. C'est la deuxième passe de suite où le fond de l'étude ne bouge plus.

**Et la session de code a trouvé toute seule une chose que je n'avais pas relevée** : que sa ligne 142 attribuait le succès des `flowchart` à un remède qui ne marche pas. Elle l'a corrigée sans qu'on le lui demande, pour la deuxième fois de cette boucle *(la première était `autoBatchMessages`)*.

**La consigne de travail est tenue, pour la deuxième passe.** `cmp` dit qu'aucun des quinze fichiers n'a bougé entre mon gel de 14:06:42 et la fin de ma passe.

## Le constat écarté — la raison reste vraie, revérifiée une troisième fois

`Docs/architecture.md:595` garde *« `dependencies.test.ts` l'**épingle** »*, et quatre autres lignes du lot portent le même mot. **J'ai revérifié les hunks moi-même** : `git diff -U0` ne touche, dans ces trois fichiers, que les lignes **165, 440, 505** de `language.md`, **209-211** et **348-349** de `Docs/architecture.md`, et n'ajoute que **trois lignes** à `project-structure-module-organization.md`. Aucune des cinq lignes incriminées n'est dans un hunk. L'écartement est une raison de périmètre, factuelle, et elle est exacte.

## Ce que je recommande

**Trois lignes à corriger, trente secondes chacune, toutes dans `HANDOVER-STORY-5.2.md` :**

1. `:41` — *« les dix fichiers du lot »* → **seize**, et le chiffre de la mesure : **130 liens, 0 mort**.
2. `:229` — *« seize motifs »* → le nombre que la liste porte vraiment, ou le dire autrement : *« tous les motifs ci-dessous »*.
3. `:206`, `:208`, `:235` — les titres de leçon comptent une passe de trop, et *« Trente-deux constats … quatre fois »* est à mettre à jour ou à dater. `STORY-5.2:3` donne le bon compte.

**Les trois fichiers restent 🔨 EN COURS — et je dis pourquoi je ne clos pas, parce que c'est une décision discutable.**

Ce qui reste est **entièrement dans le compte rendu, et ne touche ni l'étude, ni le diagramme, ni l'ADR, ni l'epic, ni les règles** — c'est-à-dire rien de ce que la story 5.22 ouvrira. Le fond est vérifié depuis trois passes, et je n'ai plus rien à reprocher aux documents livrés. **Je ne clos pas parce que trois nombres faux restent trois nombres faux**, et parce que les écrire justes se fait en une minute. **Mais si l'utilisateur préfère trancher lui-même plutôt que de relancer une sixième passe pour trois chiffres d'un compte rendu, c'est un arbitrage raisonnable** : aucun des trois ne coûte quoi que ce soit au jeu, et aucun ne demande de décision de jeu.
---

# Review — STORY 5.2 : Étude Colyseus — **passe 6**

*Relu le 2026-12-14. **Passe 6**, sur l'état du dépôt à **14:15:18** — l'heure de la dernière écriture du développeur, et rien n'a bougé pendant ma passe.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les trois constats de la passe 5 sont traités, et le quatrième défaut que le développeur a trouvé seul est exact : j'ai recompté les blocs mermaid fichier par fichier, il y en a bien douze dans cinq fichiers, et les douze passent.** La table « Tous les nombres de ce compte rendu, recomptés » est une vraie réponse au motif qui court depuis la passe 1 — mais **une de ses douze lignes ne se refait pas par la commande qu'elle donne**, et **un de ses nombres est faux dans l'étude elle-même**. Il reste **quatre constats mineurs, aucun bloquant, aucun majeur**.

## Les mesures, relancées

| Commande | Résultat obtenu |
|---|---|
| `npm run verify` | **code de sortie 0**, les quatre muets |
| `npm test` *(dans `verify`)* | **92 fichiers · 2989 tests · 0 échec** — identique au compte rendu |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0**, muets |
| `npx vitest run scripts/documented-paths.test.ts` | **47 assertions · 0 échec** — compté sur `assertionResults` du rapport JSON, pas par `grep` |
| **blocs mermaid, recomptés fichier par fichier** | **12 blocs dans 5 fichiers, 0 échec** sous `mermaid@12.4.1` avec `jsdom` posé sur `globalThis` : `Docs/architecture/a-match-over-the-network.md` **4** *(1 `flowchart` + 3 `sequenceDiagram`)* · `Docs/babylon/README.md` **4** · `Docs/colyseus/README.md` **2** · `Docs/architecture/move-flow.md` **1** · `Docs/architecture/replaying-a-match.md` **1**. Et un `grep` du dépôt entier sur les ouvertures de bloc mermaid ne trouve **aucun autre fichier** |
| liens markdown locaux des **16** fichiers du lot | **130 liens, 0 mort** — et le compte par fichier le détaille *(13 · 7 · 0 · 8 · 13 · 3 · 8 · 10 · 8 · 4 · 22 · 4 · 11 · 5 · 3 · 11)* |
| `wc -l` sur les deux documents livrés | **490** et **178** |
| `git diff --numstat`, hors `.claude/settings.json` | **11 fichiers, 66 insertions, 31 suppressions** · `git status --porcelain` : 11 modifiés + 5 non suivis |
| `npm view`, les six versions | `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22 — **les six encore exactes** |
| `cmp` contre l'état figé de la passe 5 | **13 des 15 fichiers du lot sont identiques à l'octet** ; seuls `HANDOVER-STORY-5.2.md` et `STORY-5.2-etude-colyseus.md` ont changé |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, et je n'y ai pas touché.
Aucune partie n'a été créée en base : ma passe n'a lancé que des lectures.

> ⚠️ **Et je n'ai écrit aucun lien markdown dans cette section**, exprès : les 130 liens du lot comptent les trois de ce fichier, donc en ajouter un rendrait faux, dans la minute, le nombre que le constat 35 vient de faire écrire. Les chemins sont entre guillemets simples.

## Les trois corrections de la passe 5 — vérifiées une par une

| # | Ce que le développeur annonce | Ce que j'ai vérifié |
|---|---|---|
| **35** | « les dix fichiers » → « les **seize** fichiers touchés », avec sa mesure : **130 liens locaux, 0 mort** | ✅ **Fait, et la mesure se refait.** Mon lecteur de liens rend **130** sur les seize, **0 mort**. La ligne porte sa date et dit d'où elle vient |
| **36** | les **seize** `grep` du balayage sont **numérotés un par un** | ✅ **Fait, et la liste se recompte à 16** : les items `1.` à `16.` sont là, un par un. Son explication de ma lecture à quatorze est juste — « les quatre mots interdits » devient trois items *(10, 11, 12)* et « les 453 et 170 lignes » reste un item. ⚠️ Deux items portent encore deux choses *(le 10, deux mots ; le 13, deux nombres)*, mais **la liste énumère bien seize entrées numérotées**, qui est tout ce que le constat demandait |
| **37** | les titres ne comptent plus les passes, et le total devient **une table nommant les sept occurrences** | ✅ **Fait pour les titres** — `grep -nE "^###? .*(deux\|trois\|quatre\|cinq\|six\|[0-9]+) passes?"` ne rend **plus rien** dans le compte rendu. ✅ **Et les sept sont bien le même motif** : j'ai relu les sept constats, 17 · 22 · 28 · 31 · 32 · 33 · 35, et chacun est bien « une correction portée là où la relecture pointait, et laissée ailleurs ». ⚠️ **Mais il en manque au moins deux** — voir le constat 40 |
| **+1** | les blocs mermaid du dépôt sont **douze**, dans **cinq** fichiers, et les douze passent | ✅ **Exact, recompté de mes mains** *(table des mesures ci-dessus)* : le total, les cinq fichiers, et la répartition 4 · 4 · 2 · 1 · 1, au fichier près. Et « **5** du lot » est juste aussi : le lot écrit les 4 de `a-match-over-the-network.md` et modifie celui de `move-flow.md` ; il ne touche aucune ligne de diagramme dans `Docs/colyseus/README.md` ni dans `Docs/babylon/README.md` *(vérifié sur `git diff`)* |

⚠️ **Une précision sur ce quatrième défaut, parce qu'il m'accuse à moitié à tort.** Le compte rendu écrit que le nombre « a été dit trois fois, trois fois différemment — dix, onze, douze ». **Deux des trois étaient justes, chacun dans son périmètre** : la passe 3 a écrit **12** pour *le dépôt*, les passes 4 et 5 ont écrit **11** pour *les fichiers du lot* — et c'est bien 11, puisque `replaying-a-match.md` n'est pas dans le lot. **Seul le « dix » de la passe 2 était une erreur de comptage** : il oubliait les deux blocs de `Docs/colyseus/README.md`. La correction, elle, est bonne, et le nombre écrit aujourd'hui est le bon.

## La table « Tous les nombres recomptés » — jugée ligne par ligne

C'est la question de cette passe. **Dix des douze lignes se refont par ce qu'elles donnent ; une ne se refait pas, et une est fausse.**

| La ligne | Se refait-elle ? |
|---|---|
| **16** fichiers touchés — `git status --porcelain` | ✅ 11 modifiés + 5 non suivis, `.claude/settings.json` exclu |
| **130** liens, **0** mort — lecteur de liens sur les seize | ✅ 130, 0 mort |
| **490** et **178** lignes — `wc -l` | ✅ les deux |
| **9** décisions · **9** sections · **20** sources — trois `grep` donnés | ❌ **le premier `grep` rend 18, pas 9** — constat 38 |
| **8** majeurs et **12** mineurs à la passe 1 | ✅ le rapport numérote 2-9 et 10-21 |
| **9** · **2** · **2** · **3** constats aux passes 2 à 5, **37** en tout | ✅ 22-30, 31-32, 33-34, 35-37 |
| **16** `grep` au balayage | ✅ seize items numérotés |
| **12** blocs mermaid, **5** du lot | ✅ recompté fichier par fichier |
| **92** fichiers · **2989** tests · **47** assertions | ✅ relancés ici |
| **14** clés de `Match` · **69** types · **23** unions · **48** événements | ⚠️ **69, 23 et 48 sont exacts** *(mesurés ici)* ; **14 est faux : le type en porte quinze** — constat 39. Et la ligne ne donne aucune commande |
| **1339** caractères · **338** et **528** octets | ✅ **sans la refaire** : l'étude est identique à l'octet à l'état que les passes 3 à 5 ont vérifié, et les trois chiffres y ont été refaits à l'unité |
| **9** masques `bigint` · **8** « pliée » · **5** notes de version | ✅ même raison : les trois ont été vérifiés par les passes 2 et 3, sur des fichiers qui n'ont pas bougé depuis |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ✅ | 9 décisions, 9 sections, 20 sources — recomptées ici ; les faits de bibliothèque tiennent depuis la passe 1, et les six versions sont encore exactes aujourd'hui |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | les trois fichiers sont identiques à l'octet à l'état que les passes 4 et 5 ont vérifié |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ✅ | **5 blocs du lot, et les 12 du dépôt, lus sans une erreur** |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ✅ | `EPIC-05` inchangé depuis la passe 4, qui l'a vérifié |
| `npm run verify` vert | ✅ | code de sortie 0 |

## Constats de la passe 6

*Numérotation continue : les passes 1 à 5 s'arrêtent à 37.*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 38 | 🟡 mineur | `HANDOVER-STORY-5.2.md:275` | **La seule ligne de la table qui ne se refait pas par sa commande.** Elle écrit « **9** décisions, **9** sections, **20** sources » et donne `grep -cE '^[0-9]\. \*\*'` ; **ce `grep` rend 18**, parce qu'il compte **deux** listes de neuf : les neuf décisions *(lignes 25-41 de l'étude)* **et** les neuf points du §8, « ce que je n'ai pas trouvé » *(lignes 439-447)*. Les deux autres commandes de la ligne rendent bien **9** et **20** | Le nombre écrit est juste, la commande non. C'est exactement ce que la table est censée empêcher : quelqu'un qui la relance à la story suivante lira 18, ne saura pas si le document a changé ou si la commande est mauvaise, et perdra le temps que la table devait lui faire gagner |
| 39 | 🟡 mineur | `artifacts/etudes/etude-colyseus.md:72` *(et `HANDOVER:59`, `HANDOVER:281`)* | **`Match` porte quinze clés, pas quatorze — et cette fois c'est dans l'étude.** `packages/engine/src/match/match.ts:233-321` déclare **quinze** champs : les quatorze que l'étude imprime, **plus `over`** *(`readonly over?: Outcome`, ligne 320)*. La liste imprimée est celle qu'on obtient en imprimant les clés d'une partie **en cours**, où `over` est absent — ce que le fichier du moteur dit en toutes lettres : *« Absent while the match is being played »*. L'étude, elle, l'écrit comme un fait sur le type : *« `Match` porte **quatorze clés** »*. **Personne ne l'avait comparé au type en cinq passes** ; je le rouvre pour cette raison-là, et pour elle seule | **La conclusion du §2 ne bouge pas** — un `Schema` ne recopie pas `Match`, et l'issue de la partie est déjà prévue par la décision 5, qui la fait descendre comme **événement**, pas comme état. Ce qui coûte, c'est qu'un nombre donné comme mesuré sur un type ne se retrouve pas sur ce type, et que la table des nombres le coche ✅ sans commande |
| 40 | 🟡 mineur | `HANDOVER-STORY-5.2.md:210-218` | **La table qui nomme les occurrences du motif en omet au moins deux, et le compte rendu les décrit lui-même comme le motif.** Elle liste 17 · 22 · 28 · 31 · 32 · 33 · 35. Manquent : **le constat 25** — *« Un mot que le compte rendu dit avoir retiré, réécrit ailleurs dans le même lot »*, corrigé dans l'étude et laissé dans `Docs/colyseus/README.md`, et dont la réponse du développeur écrit *« un mot se corrige partout ou nulle part »* — et **le constat 5**, *« La décision 1 est annoncée appliquée et l'est à un endroit sur cinq »*, qui est la première occurrence de toutes et précède 17 | La table a remplacé un total qui se périmait, ce qui est le bon geste ; mais elle sert de récit du défaut, et un récit qui saute la première occurrence et une du milieu fait croire que le motif est né à la passe 1 sur l'ADR-09, alors qu'il était déjà là dans le même rapport, deux constats plus haut |
| 41 | 🟡 mineur | `HANDOVER-STORY-5.2.md:266-283` | **La table dit « tous les nombres » et en laisse dehors plusieurs du même fichier** — dont **les six numéros de version de la ligne 58**, c'est-à-dire précisément ceux dont le compte rendu écrit deux sections plus haut *« Les versions bougent »*. Sont aussi absents : les **50 ms**, les **63 champs**, les **4 Ko**, les **517 ms** et les **six tests verts** de la liste « ce sur quoi je demande à la relecture d'insister », et les **38 tests rouges** base éteinte | Aucun coût aujourd'hui — **j'ai relancé `npm view` sur les six paquets, et les six sont encore exactes**. Le coût est demain : la table promet une exhaustivité qu'elle n'a pas, donc celui qui la relancera croira avoir tout revérifié en ayant laissé dehors les nombres les plus volatils du document |

## Ce qui est bien fait

**La table des nombres recomptés est la bonne réponse, et elle tient à dix lignes sur douze.** C'est le premier geste de tout le lot qui s'attaque à la **cause** plutôt qu'à l'occurrence : jusqu'ici chaque passe corrigeait le nombre qu'on lui montrait, et la passe suivante en trouvait un autre. Une table qui donne la commande à côté du nombre se relance ; une ligne de prose, non.

**Et le quatrième défaut trouvé seul est le genre de trouvaille qui vaut une passe de relecture.** Le compte des blocs mermaid n'avait jamais été posé fichier par fichier, et c'est **la relecture** qui l'avait écrit de trois façons. Le développeur l'a recompté, a donné la répartition, et a eu raison contre deux de mes prédécesseurs sur le total. C'est la troisième fois dans cette story qu'une de ses mesures corrige la relecture — après les neuf masques `bigint` et les 528 octets.

**Les titres ne comptent plus les passes, et c'était la bonne lecture du constat 37** : le compte rendu n'a plus une seule phrase dont la justesse dépend du nombre de passes à venir. C'est la seule façon d'arrêter un nombre qui se périme : ne pas l'écrire.

## Ce que je recommande

1. **Corriger le `grep` de la ligne 275 du compte rendu** — par exemple en le bornant à la section des décisions, ou en nommant la ligne de fin — pour que la commande rende 9. C'est le seul point qui touche à ce que la table promet.
2. **Écrire quinze, ou dire pourquoi quatorze**, à `etude-colyseus.md:72` : *« `Match` porte quinze champs, dont `over`, absent tant que la partie n'est pas finie — les quatorze qu'on obtient en imprimant les clés d'une partie en cours sont : … »*. Et corriger les deux lignes du compte rendu qui recopient 14.
3. **Ajouter 5 et 25 à la table du motif** *(ou dire pourquoi on les en écarte)*.
4. **Ne plus écrire « tous »** au-dessus de la table des nombres, ou y faire entrer les six versions, les 50 ms, les 63 champs, les 4 Ko et les 517 ms.

## ⚠️ Ce qui reste, et mon avis sur l'arbitrage — sixième passe

**Ce qui reste, en une liste :**

- **38** — un `grep` de la table des nombres qui rend 18 au lieu de 9 *(compte rendu)*.
- **39** — « quatorze clés » là où le type en porte quinze *(l'étude, et deux lignes du compte rendu)*.
- **40** — la table du motif omet les constats 5 et 25 *(compte rendu)*.
- **41** — « tous les nombres » n'est pas tous *(compte rendu)*.

**Mon avis, et je le donne parce qu'il m'est demandé.** Trois des quatre constats ne concernent que la **comptabilité du compte rendu**, et le quatrième — le seul qui touche un document livré — est **un champ optionnel manquant d'une liste de quatorze, dont l'étude prévoit déjà le sort ailleurs**. Les quinze fichiers du lot sont identiques à l'octet à ce que les passes 4 et 5 ont toutes deux déclaré vérifié, et rien dans ce que la story 5.22 ouvrira n'est en cause.

**Donc : la boucle n'a plus grand-chose à produire sur le fond, mais elle n'a pas encore tourné à vide.** Cette passe a trouvé une erreur dans une mesure du moteur que cinq passes n'avaient pas faite *(39)* et une commande qui ne refait pas son nombre *(38)* : ce sont exactement les deux sortes de défauts que le dépôt demande de chasser, et les écrire juste prend quelques minutes. **Je recommande donc une septième passe courte, bornée aux constats 38 et 39** — les deux qui portent sur une mesure —, en laissant au développeur la liberté d'écarter 40 et 41 avec leur raison écrite. **Si l'utilisateur préfère trancher lui-même maintenant, c'est raisonnable** : aucun de ces quatre points ne coûte quoi que ce soit au jeu, aucun ne demande de décision de jeu, et le fond est vérifié depuis quatre passes.

**Les trois fichiers restent 🔨 EN COURS.** Je ne clos pas : un nombre qui ne se retrouve pas sur le type qu'il décrit reste un nombre faux, et il est dans un document livré.

---

# Review — STORY 5.2 : Étude Colyseus — **passe 7**

*Relu le 2026-12-14. **Passe 7**, sur l'état du dépôt à **14:29:00** — les quinze fichiers du lot sont **identiques à l'octet** à ceux que j'ai figés en ouvrant la passe, `cmp` le dit, et aucun n'a bougé pendant.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les quatre constats de la passe 6 sont traités, et les quatre tiennent à la mesure** : la commande bornée rend bien 9, `Match` porte bien quinze champs et l'étude dit maintenant d'où venait l'erreur, la table du motif porte neuf lignes dont le constat 5 en tête, et la seconde table dit vrai — les 517 ms sont bien le seul nombre de tout le lot qu'on ne peut refaire nulle part. Il reste **un constat mineur, aucun bloquant, aucun majeur** : la table des nombres recomptés écrit « 37 en tout dans le rapport » là où il y en a **41**, et c'est un nombre qui compte la relecture depuis l'intérieur du fichier relu — donc il ne peut pas être juste tant que la relecture est ouverte.

## Les mesures, relancées

| Commande | Résultat obtenu |
|---|---|
| `npm run verify` | **code de sortie 0**, les quatre muets |
| `npm test` *(dans `verify`)* | **92 fichiers · 2989 tests · 0 échec** — 21,00 s, vitest 4.1.11. Identique au compte rendu |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0**, muets |
| `npx vitest run scripts/documented-paths.test.ts` | **1 fichier · 47 assertions · 0 échec** — compté sur `assertionResults` du rapport JSON, pas par `grep` |
| **blocs mermaid, recomptés fichier par fichier** | **12 blocs dans 5 fichiers, 0 échec** sous `mermaid@12.4.1` avec `jsdom` posé sur `globalThis` : `a-match-over-the-network.md` 4 *(1 `flowchart` + 3 `sequenceDiagram`)* · `Docs/babylon/README.md` 4 · `Docs/colyseus/README.md` 2 · `move-flow.md` 1 · `replaying-a-match.md` 1. Et un `grep` du dépôt entier ne trouve aucun autre fichier à bloc mermaid |
| liens markdown locaux des **16** fichiers touchés | **131 liens, 0 mort** — le détail par fichier : 13 · 7 · 0 · 8 · 13 · 3 · 8 · 10 · 8 · 4 · 22 · 4 · 11 · 6 · 11 · 3. ⚠️ **Le lien de plus est dans le compte rendu, pas dans l'étude** *(6 au lieu de 5 à la passe 6)*, ce qui est exactement ce que sa ligne 277 dit |
| `wc -l` sur les deux documents livrés | **494** et **178** |
| `Match`, compté **sur le type** | **15 champs** — `packages/engine/src/match/match.ts:233-321` : les quatorze que l'étude imprime, plus `readonly over?: Outcome` à la ligne 320 |
| décisions · sections · sources de l'étude | **9** · **9** · **20**, par les trois commandes que le compte rendu donne, la première bornée par son `sed` |
| table du motif | **9** lignes — 5 · 17 · 22 · 28 · 31 · 32 · 33 · 25 · 35 |
| `npm view`, les six versions | `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22 — **les six encore exactes** |
| `git status --porcelain`, hors `.claude/settings.json` | **11 modifiés + 5 non suivis = 16** · `git diff --numstat` : 66 insertions, 31 suppressions |
| parties laissées en base | `select count(*) … where scope='local' and not shipped` → **0**. Je n'ai lancé que des lectures et deux programmes jetables, supprimés |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, et je n'y ai pas touché.

> ⚠️ **Et je n'écris aucun lien markdown dans cette section**, comme la passe 6 : les 131 liens comptent les trois de ce fichier, donc en ajouter un rendrait faux, dans la minute, le nombre que le compte rendu vient d'écrire. Les chemins sont entre guillemets simples.

## Les quatre corrections de la passe 6 — vérifiées une par une

| # | Ce que le développeur annonce | Ce que j'ai vérifié |
|---|---|---|
| **38** | la ligne de la table donne la commande bornée par un `sed`, qui rend 9 | ✅ **Fait, et refait de mes mains.** `sed -n '/^## La réponse courte/,/^## 1\./p' artifacts/etudes/etude-colyseus.md \| grep -cE '^[0-9]+\. \*\*'` → **9**, et le même `sed` sur `/^## 8\./,/^## 9\./` → **9**. Les deux autres commandes rendent **9** et **20**. ⚠️ **Et j'ai relancé la commande fautive** : elle rend bien **18**, donc le diagnostic du constat était exact et la ligne dit pourquoi |
| **39** | `Match` porte **quinze** champs, et la cause est de méthode | ✅ **Fait, et c'est la meilleure correction de tout le lot.** `etude-colyseus.md:72` écrit *« le type `Match` porte **quinze champs** — lus sur le type »*, imprime les quatorze noms **et `over?`** ; j'ai recompté sur `match/match.ts` : board, toPlay, opening, turn, lastAttackTurn, phase, sides, rules, cards, modifiers, blessingSpent, watching, shown, draws, over — **quinze**, et les quatorze noms alphabétiques de l'étude sont les bons. La ligne 74 nomme la cause en toutes lettres — *« imprimer les clés d'une partie qu'on vient de créer en rend quatorze … c'est un compte mesuré sur une valeur et présenté comme un compte de type »* — avec la citation du commentaire du moteur, *« Absent while the match is being played »*, **qui est au mot**. Et le compte rendu en tire la règle générale, à sa ligne 307 : *« Un compte de type se lit sur le type, jamais en imprimant les clés d'une valeur. »* ⚠️ **Et les deux lignes du compte rendu disent quinze** *(`:59` et `:285`)* ; un `grep` sur « quatorze » dans tout le lot ne rend plus que des phrases qui **racontent** l'erreur |
| **40** | la table du motif porte **neuf** occurrences, et le constat 5 est la première | ✅ **Fait, et les deux affirmations tiennent.** La table porte neuf lignes — 5 · 17 · 22 · 28 · 31 · 32 · 33 · 25 · 35 — et **le constat 5 est bien la première occurrence du motif** : je suis remonté aux quatre constats qui le précèdent, et aucun n'est de cette forme *(1 est un mot interdit employé par le lot qui l'interdit ; 2, 3 et 4 sont des faits sourcés faux)*. ⚠️ **Un seul reste à dire : la table n'est plus dans l'ordre** — le 25 est écrit entre le 33 et le 35, alors qu'il est né à la passe 2. Je ne le compte pas comme un constat : la table est un récit, et le point du constat 40 était qu'elle ne saute plus ni la première occurrence ni celle du milieu — les deux y sont |
| **41** | une **seconde** table, qui dit où chacun de ces nombres se revérifie, et nomme le seul irreproductible | ✅ **Fait, et elle dit vrai — j'ai jugé ses six lignes une par une.** Les six versions se revérifient par `npm view` *(relancé : les six exactes)* ; les 50 ms, les 63 champs et les 4 Ko sont aux trois fichiers et lignes nommés de l'archive npm, que la passe 1 a ouverts et que rien n'a touchés depuis ; les 38 tests rouges sont le nombre que `build-test-dev-commands.md` annonce, et la règle le dit bien. Et **les 517 ms sont bien le seul nombre de tout le lot qu'aucune commande ne peut refaire** : le projet d'essai n'est pas livré, et le §5 de l'étude le déclare. ⚠️ **La ligne des 517 ms porte aussi les « six tests »**, donc le second nombre que la passe 6 disait absent y est. **Et la distinction qu'il a écrite plutôt que d'ajouter six lignes à la première table est juste** : aucune commande du dépôt ne mesure ces nombres-là, et les verser dans la table des nombres mesurés ici aurait laissé croire le contraire |

## Les deux nombres qui ont bougé à cause de la correction du 39

| Ce qui a bougé | Vérifié |
|---|---|
| l'étude, **490 → 494** lignes | ✅ `wc -l` → **494**, et les quatre lignes gagnées sont bien celles du §2 *(la ligne 72 récrite et l'encadré de la ligne 74)*. La table des fichiers porte le nombre vivant **daté** — *« mesuré le 2026-12-14 après la passe 6 ; c'était 453 à la livraison, et 490 après la passe 2 »* — et les deux mentions historiques, aux lignes 181 et 265, disent explicitement que le nombre vivant est ailleurs |
| les liens locaux, **130 → 131** | ✅ Mon lecteur rend **131, 0 mort**, et le lien de plus est **dans le compte rendu** : son compte par fichier passe de 5 à 6, celui de l'étude reste à 11 |
| **un troisième ?** | ❌ **Aucun.** J'ai cherché : les décisions, les sections, les sources, les blocs mermaid, les 16 fichiers, les 1339 caractères, les 338 et 528 octets, les 9 masques, les 92 fichiers de test et les 2989 tests sont tous inchangés et tous justes. Et **aucun document du lot ne cite un numéro de ligne de l'étude** — un `grep` sur `etude-colyseus.md:<nombre>` hors du rapport de relecture ne rend rien —, donc le décalage de quatre lignes n'a périmé aucun renvoi. **C'est la première fois de ces sept passes qu'une correction ne laisse aucun nombre faux derrière elle, et il faut le dire : il l'a vu seul.** |

## Ce que j'ai remesuré dans le §2, parce que la correction du 39 y a touché

Le constat 39 modifie **le paragraphe d'à côté** des trois chiffres les plus discutés de l'étude ; je les ai donc tous refaits, sur l'état d'aujourd'hui :

| La mesure | Refaite |
|---|---|
| `JSON.stringify(matchSeenBy(partie, LOWER))` **lève** | ✅ `TypeError: Do not know how to serialize a BigInt` |
| **1339 caractères** avec un remplaçant, sur `e1:king@lower/hero d8:queen@upper/hero` | ✅ **1339 exactement**, et ni `king` ni `queen` dans le texte |
| **338** et **528 octets**, sur les deux positions imprimées en entier | ✅ `Buffer.byteLength` sur les lignes 103 et 107 du document : **338** et **528**, à l'octet |
| l'écrire, le relire, le réécrire rend le même texte | ✅ `renderPosition(parsePosition(ligne)) === ligne` pour **les deux** |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ✅ | 9 décisions, 9 sections, 20 sources, recomptées ici ; **la dernière mesure fausse d'un document livré est corrigée** *(constat 39)*, et les trois chiffres du §2 se refont à l'unité et à l'octet |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | les trois fichiers sont **identiques à l'octet** à l'état que les passes 4, 5 et 6 ont vérifié |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ✅ | **5 blocs du lot, et les 12 du dépôt, lus sans une erreur** |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ✅ | `EPIC-05` inchangé depuis la passe 4, qui l'a vérifié |
| `npm run verify` vert | ✅ | code de sortie 0 |

## Constats de la passe 7

*Numérotation continue : les passes 1 à 6 s'arrêtent à 41.*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 42 | 🟡 mineur | `HANDOVER-STORY-5.2.md:281` | **La table des nombres recomptés compte 37 constats là où le rapport en porte 41 — et elle s'arrête à la passe 5.** La ligne écrit *« **9** constats à la passe 2, **2** à la 3, **2** à la 4, **3** à la 5 »*, cochée ✅, et sa preuve dit *« 22-30, 31-32, 33-34, 35-37 — **37** en tout dans le rapport »*. Mesuré : `grep -cE '^\| [0-9]+ \| (🔴\|🟠\|🟡)'` sur `REVIEW-STORY-5.2.md` rend **41**, numérotés 1 à 41 sans trou — la passe 6 en a ajouté quatre, 38 à 41, et **ils ne sont nulle part dans cette table**, alors que la section « Les corrections de la passe 6 » les annonce quatre lignes plus bas. ⚠️ **Et c'est un nombre d'une espèce à part** : il compte la relecture **depuis l'intérieur du fichier relu**, donc il redevient faux à chaque passe, y compris à celle-ci. Le développeur a lui-même écrit la règle qui l'interdit, au constat 37 : *« Les titres ne comptent plus les passes — ils périmaient à chaque passage »*, et *« la bonne façon d'écrire une leçon est de ne rien promettre sur les passes à venir »* | C'est la quatrième fois que la même table porte un nombre périmé *(constats 30, 35, 38, et celui-ci)*, et la seule chose qui reste de tout le lot. **Le remède n'est pas de l'écrire à 41** — ma propre passe le rendrait faux en l'écrivant — mais de **ne plus compter la relecture dans le compte rendu** : le total vit dans `REVIEW-STORY-5.2.md`, qui est le fichier de celui qui le produit |

## Ce qui est bien fait

**La correction du 39 est la seule de tout le lot qui ait soigné la cause plutôt que le symptôme, et elle l'a fait deux fois.** Le nombre est corrigé, l'étude dit d'où venait l'erreur avec la citation du moteur à l'appui, et le compte rendu en tire une règle générale — *un compte de type se lit sur le type* — qui vaut pour la story suivante. C'est ce que six passes de relecture ont demandé sans l'obtenir : une correction qui laisse derrière elle de quoi ne pas recommencer.

**Et c'est la première passe où une correction ne périme rien.** Les deux nombres qui ont bougé — 494 lignes, 131 liens — sont tous deux remesurés, tous deux datés, et les mentions historiques renvoient au nombre vivant. J'ai cherché un troisième et il n'y en a pas. C'est exactement le motif qui court depuis la passe 1, et il est rompu, par celui qui le produisait.

**Il a refusé d'écarter 40 et 41, et il a eu raison de le faire.** Sa raison est celle du dépôt, citée entière, et elle se vérifie : corriger les deux a coûté deux lignes de table et six lignes de table. Pour le 41, il a fait **mieux que ce que je proposais** — une seconde table, qui dit ce que la première ne pouvait pas dire, à savoir que ces nombres-là ne se mesurent pas ici. Et il a accepté la correction qui jouait contre lui sur les blocs mermaid, écrite noir sur blanc dans son propre compte rendu : *« mon quatrième défaut était un tiers de défaut »*.

## ⚠️ Ce qui reste, et mon avis sur l'arbitrage — septième passe

**Ce qui reste, en une ligne :**

- **42** — « 37 en tout dans le rapport » là où il y en a 41, dans la table des nombres du compte rendu. Un nombre qui compte la relecture depuis l'intérieur du fichier relu.

**Et maintenant la question que l'utilisateur pose : est-ce que cette boucle trouve encore quelque chose qui vaut son coût ?**

**Non, sur le fond — et c'est franc.** Les quinze fichiers du lot sont identiques à l'octet à ce que trois passes successives ont déclaré vérifié. Aucune ligne d'un document livré n'est en cause, aucune ne promet plus que le lot ne prouve, et rien de ce que la story 5.22 ouvrira ne bouge. **Les passes 5, 6 et 7 n'ont produit que de la comptabilité de compte rendu** — à une exception près, et elle compte : le constat 39 de la passe 6 était une vraie mesure fausse dans un document livré, et il a fallu six passes pour la voir. **Cette passe-ci n'a rien trouvé de cette sorte.** Son unique constat est un nombre faux de quatre unités, dans une table que personne ne relira jamais, et qui porte sur la relecture elle-même.

**Donc mon avis, et il n'est pas ambigu :**

1. **La boucle doit s'arrêter ici.** Pas parce que le constat 42 est faux — il est mesuré, et un nombre faux reste un nombre faux — mais parce que **sa correction ne peut pas être vérifiée par une huitième passe sans la rendre fausse à nouveau** : si le développeur écrit 41 et que je repasse, j'écris un quarante-deuxième constat et le nombre est périmé une fois de plus. **C'est le seul défaut de cette story qu'une passe de relecture ne peut pas clore, parce que la relecture en est la cause.**
2. **Le geste juste est de retirer ce nombre, pas de le corriger.** Le compte rendu n'a aucune raison de compter les constats de la relecture : ce total vit dans `REVIEW-STORY-5.2.md`, et c'est le relecteur qui l'écrit. La ligne de la table peut garder ce qu'elle mesure vraiment — les constats que le développeur a traités, passe par passe — sans en faire un total du rapport.
3. **Je ne clos pas, et je dis pourquoi.** Un nombre faux reste dans un fichier du lot, et `.claude/rules/story-workflow.md` ne me laisse pas le décréter juste. **Mais je ne demande pas une huitième passe de relecture** : je recommande à l'utilisateur de faire retirer ce nombre et de **clore lui-même**, ce que la règle lui permet — *« sans review, c'est l'utilisateur qui décide »*, et à plus forte raison après sept. Une passe de plus coûterait une demi-heure de machine pour relire une ligne, et elle rouvrirait le compte qu'elle vient de fermer.

**Les trois fichiers restent 🔨 EN COURS.** Et si l'utilisateur juge que ce dernier nombre ne vaut pas une ligne de plus, il a de quoi trancher : tout le reste est mesuré, sept fois.

---

# Review — STORY 5.2 : Étude Colyseus — **passe 8**

*Relu le 2026-12-14. **Passe 8, courte et bornée** : l'utilisateur l'a demandée pour vérifier le traitement du constat 42 et clore si rien ne reste, et il a nommé lui-même les cinq points à vérifier. **Je n'ai rien rouvert du fond** — l'étude, le diagramme, l'ADR, l'epic et les règles sont mesurés sept fois, et la passe 7 a écrit que la boucle ne produisait plus rien qui vaille son coût sur ce terrain-là.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Le constat 42 est traité par le bon remède** — le total est **retiré**, pas réécrit à 41 —, **les cinq mesures sont refaites et les cinq tombent juste**, et le développeur a trouvé seul un second défaut du même mal dans les deux légendes de statut. **Mais la règle qu'il écrit sous son propre titre range six constats sous un même motif, et deux n'en sont pas** — par les mots mêmes du rapport et de son propre compte rendu : **1 constat mineur, aucun bloquant, aucun majeur**, et je ne clos pas pour une phrase.

## Les mesures, refaites — les cinq que l'utilisateur a nommées

| Commande | Résultat obtenu |
|---|---|
| `npm run verify` | **code de sortie 0**, les quatre muets |
| `npm test` *(dans `verify`)* | **92 fichiers · 2989 tests · 0 échec** — exactement ce que le compte rendu annonce |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0**, muets |
| `npx vitest run scripts/documented-paths.test.ts` | **1 fichier · 47 assertions · 0 échec** — compté sur `assertionResults` du rapport JSON, jamais par `grep` |
| blocs mermaid, analysés sous `mermaid@12.4.1` + `jsdom@31.3.0` | **12 blocs dans 5 fichiers, 0 échec** — 1 · 1 · 4 · 4 · 2 pour `move-flow.md`, `replaying-a-match.md`, `a-match-over-the-network.md`, `Docs/babylon/README.md`, `Docs/colyseus/README.md`. Et un `grep` du dépôt entier ne trouve aucun autre fichier à bloc mermaid |
| liens markdown locaux des **16** fichiers touchés | **133 liens, 0 mort** — par fichier : 13 · 7 · 0 · 8 · 13 · 3 · 8 · 10 · 8 · 4 · 22 · 4 · 11 · 7 · 3 · 12. Les deux liens de plus depuis la passe 7 sont bien ceux que le développeur annonce : le compte rendu passe de 6 à 7, la story de 11 à 12 |
| `wc -l` sur les deux documents livrés | **494** et **178** |
| `git status --porcelain`, hors `.claude/settings.json` | **11 modifiés + 5 non suivis = 16** |
| parties laissées en base | `select count(*) … where scope='local' and not shipped` → **0**. Je n'ai lancé que des lectures et deux programmes jetables, hors du dépôt |

`npm run coverage` n'a pas été lancé : le lot ne touche aucun fichier mesuré.
`.claude/settings.json` est exclu de toutes ces mesures, et je n'y ai pas touché.

> ⚠️ **Et je n'écris aucun lien markdown dans cette section**, comme les passes 6 et 7 : les 133 liens comptent ceux de ce fichier, donc en ajouter un rendrait faux, dans la minute, le nombre que je viens d'écrire. Les chemins sont entre guillemets simples.

## Les cinq points de l'utilisateur, un par un

| # | Ce qu'il fallait vérifier | Ce que j'ai trouvé |
|---|---|---|
| **1** | le constat 42 est traité par le **bon** remède : le total retiré, pas réécrit à 41 | ✅ **Fait, et c'est le bon geste.** `HANDOVER-STORY-5.2.md:281` ne porte plus aucun total : la ligne dit *« Cette ligne ne porte plus de total »*, cite ce qu'elle écrivait, explique **pourquoi** un tel nombre ne peut pas être juste plus d'une passe, et renvoie le compte à `REVIEW-STORY-5.2.md`. ⚠️ **Et j'ai cherché un autre total du même genre dans les deux fichiers** : un `grep` sur « en tout dans le rapport », « 41 constats », « six passes », « sept passes » ne rend plus que **des phrases qui racontent le retrait**. Les comptes qui restent — *« 21 constats »* à la passe 1, *« 9 constats, numérotés 22 à 30 »* à la 2, et ainsi de suite — sont **des faits datés dans la section de leur propre passe**, et aucun ne se périme : la passe 1 a bien rendu 21 constats, hier comme aujourd'hui |
| **2** | la légende du statut, dans **les deux** fichiers | ✅ **Les deux sont corrigées, et l'emoji n'a pas bougé.** `HANDOVER:3` → *« 🔨 **EN COURS** — remis le 2026-12-14, puis corrigé le même jour à chaque passe de relecture ; tous les constats sont traités »* · `STORY:3` → *« 🔨 **EN COURS** — tous les constats de la relecture sont traités, elle n'a pas encore repassé *(le compte des passes et des constats est dans `REVIEW-STORY-5.2.md`, qui seul peut le tenir à jour)* »*. **Plus un seul nombre dans ni l'une ni l'autre**, et le 🔨 est intact dans les deux. ⚠️ **Une imprécision, que je ne compte pas en constat** : sa ligne `:341` écrit que les deux légendes *« renvoient au rapport pour le compte »*, et **seule celle de la story le fait** — celle du compte rendu ne porte aucun renvoi. Je ne la compte pas, parce que le défaut visé *(un nombre qui se périme)* est bel et bien parti des deux, que le renvoi au rapport existe deux fois ailleurs dans le même fichier *(`:281`, `:340`)*, et qu'exiger le lien dans la légende elle-même serait de la décoration |
| **3** | les **133** liens, et le nombre écrit à **un seul** endroit vivant | ⚠️ **La mesure est juste, l'affirmation « un seul endroit » ne l'est pas tout à fait.** Mon lecteur rend **133, 0 mort**, et la mention historique de `:265` renvoie bien au nombre vivant au lieu de le recopier — *« le nombre vivant est celui de la table des mesures, en haut »*. **Mais 133 est écrit à deux endroits** : `:41`, la table des mesures, et `:277`, la table des nombres recomptés. ⚠️ **Et je ne le compte pas non plus en constat** : la seconde table existe **pour** reprendre chaque nombre du fichier avec la commande qui le refait — c'est sa raison d'être, demandée par le constat 30 et élargie par le 41 —, donc elle ne peut pas ne pas le répéter. Ce qui serait un défaut, et qui n'est pas là, serait un **troisième** endroit qui le contredise ; les deux disent 133 |
| **4** | la règle *« un fichier ne compte pas ce qui lui arrive »*, et ses six constats | ❌ **La règle est juste, son énumération ne l'est pas — voir le constat 43 ci-dessous.** Quatre des six sont le motif ; **38 et 41 n'en sont pas**, par les mots mêmes du rapport, et **40, qui en est**, n'y figure pas |
| **5** | les mesures, relancées | ✅ **Les sept nombres annoncés tombent juste**, un par un : code 0 · 92/2989 · 47 · 12 blocs dans 5 fichiers, 0 échec · 133 liens, 0 mort · 494 · 178. **Aucune mesure annoncée n'est fausse dans ce compte rendu** |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'étude tranche la question, avec ses mesures et ses sources numérotées | ✅ | 494 lignes, inchangées depuis la passe 7 qui les a vérifiées à l'octet ; les trois chiffres du §2 et le compte de quinze champs de `Match` tiennent depuis la correction du constat 39 |
| Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle | ✅ | les trois fichiers n'ont pas bougé depuis les passes 4, 5 et 6, qui les ont vérifiés chacune |
| Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur | ✅ | **12 blocs du dépôt, dont les 5 du lot, lus sans une erreur** |
| L'epic porte ce que la story a tranché et les décisions de l'utilisateur | ✅ | `EPIC-05` inchangé depuis la passe 4 |
| `npm run verify` vert | ✅ | code de sortie 0 |

## Constats de la passe 8

*Numérotation continue : les passes 1 à 7 s'arrêtent à 42.*

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 43 | 🟡 mineur | `HANDOVER-STORY-5.2.md:347` | **La règle écrite sous son propre titre range six constats sous un même motif, et deux n'en sont pas — pendant qu'un troisième, qui en est, manque.** La phrase dit : *« Les constats **30, 35, 37, 38, 41 et 42** sont tous la même chose : un nombre écrit dans ce compte rendu à propos du processus qui le relit. **Chacun était juste le jour où je l'ai tapé, chacun s'est périmé à la passe suivante** »*. Confronté au rapport : **le 38 n'a jamais été périmé** — sa colonne « Ce que ça coûte » écrit mot pour mot *« Le nombre écrit est juste, la commande non »*, et le défaut est un `grep` qui rend 18 au lieu de 9, pas un nombre qui vieillit ; **le 41 ne porte aucun nombre du tout** — c'est le titre d'une table qui promettait *« tous les nombres »* et n'était pas exhaustive. À l'inverse, **le 40 est absent de la liste alors qu'il est le motif à l'état pur**, et c'est le compte rendu lui-même qui le dit, à sa ligne 318 : *« C'est le motif appliqué à la table du motif »* — une table de constats, dans ce fichier, qui en omettait deux | **C'est le seul paragraphe du lot écrit pour servir aux stories suivantes**, et c'est celui qui range mal. Quelqu'un qui le relira croira que « une commande qui ne rend pas son nombre » et « une table qui se dit exhaustive » se soignent en ne comptant plus les passes de relecture — alors que leurs deux remèdes sont ailleurs, et que le compte rendu les a déjà écrits : *« un compte de type se lit sur le type »* pour l'un, et une commande bornée pour l'autre. **Le remède tient en une phrase, et il ne porte aucun nombre** : énumérer 30, 35, 37, 40 et 42, et laisser 38 et 41 avec la leçon qui est la leur. Contrairement au constat 42, celui-ci se corrige une fois et se vérifie une fois — la relecture n'en est pas la cause |

## Ce qui est bien fait

**Le constat 42 est traité par le remède que la relecture demandait, et non par celui qui aurait coûté le moins.** Écrire 41 prenait dix secondes ; retirer le total obligeait à expliquer pourquoi un compte rendu n'a pas à compter la relecture, et c'est ce qui est écrit. **La boucle se termine donc sur la seule correction de ces huit passes qu'aucune passe suivante ne peut périmer.**

**Et il a trouvé seul le second emploi du même vice, à l'endroit le plus visible des deux fichiers.** Les deux légendes de statut portaient *« six passes de relecture reçues, leurs 41 constats traités »* — deux nombres qu'il réécrivait à la main à chaque passe, sept fois, et qu'aucune des sept n'avait relevés. Il les a retirés **sans toucher à l'emoji**, c'est-à-dire sans s'arroger le statut : c'est exactement la frontière que `story-workflow.md` trace.

**Les cinq mesures annoncées sont justes, et c'est la deuxième passe d'affilée où c'est le cas.** Sept nombres refaits, sept qui tombent, dont deux qui avaient bougé entre-temps et qu'il a remesurés en dernier comme il l'annonce.

## ⚠️ Ce qui reste, et pourquoi je ne clos pas

**Un constat mineur, et un seul : le 43.** Une phrase, dans un paragraphe de leçon, qui attribue à six constats un motif que quatre seulement partagent.

**Je ne clos pas, et je dis franchement que ce n'est pas la boucle qui le veut.** `story-workflow.md` ne me laisse pas déclarer juste une phrase que le rapport contredit à la ligne près, et c'est l'unique raison. Mais ce constat n'a rien de commun avec celui qui a tenu la passe 7 :

1. **Il se corrige une fois et se vérifie une fois.** Il ne porte aucun nombre, donc ma propre relecture ne le périme pas — c'était tout le problème du 42, et il n'est pas ici.
2. **Il ne touche aucun document livré.** L'étude, le diagramme, l'ADR, l'epic et les quatre règles sont inchangés à l'octet depuis quatre passes, et aucune ligne qu'un lecteur du jeu ouvrira n'est en cause.
3. **Il porte sur le seul paragraphe destiné à resservir**, et c'est pour ça que je l'écris plutôt que de le passer : une règle mal rangée se recopiera mal.

**Donc ma recommandation, et elle est brève** : faire corriger cette phrase — l'énumération, rien d'autre — puis **clore**. Si l'utilisateur préfère clore lui-même après la correction, la règle le lui permet et je trouve ça raisonnable après huit passes ; une neuvième passe entière pour relire une énumération de cinq nombres coûterait plus que ce qu'elle vérifierait. **Tout le reste de cette story est mesuré, et il l'est maintenant huit fois.**

**Les trois fichiers restent 🔨 EN COURS.**
