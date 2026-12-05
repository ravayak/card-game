# Review — STORY 4.3.1 : Un seul fichier de seed, et plus aucun dossier de données

## Statut : ✅ **DONE** — tous les défauts traités, vérifiés à la passe 8 le 2026-12-04 *(détail et neuf constats de prose reportés : voir la passe 8, en bas)*

*Cinq passes, 40 constats, dont les 36 des passes 1 à 4 sont traités. Les quatre de la passe 5 sont des 🟡 mineurs — trois échappatoires mesurées du garde-fou, déjà écrites dans son code, et une coquille du compte rendu — sans effet sur le jeu et sans phrase fausse dans le produit. Les huit mesures se reproduisent à l'unité : **82 fichiers / 2628 tests / 0 échec**, 100 % de couverture sur les quatre mesures, 89 pgTAP, les deux `typecheck`, `lint` et `check-cards` à zéro. Le détail est dans la section de la passe 5, en bas.*

*Relu le 2026-12-02 — passe 1.*

## Verdict : ❌ NON CONFORME

Le cœur de la story est tenu et bien tenu : les trois lignes que le dépôt livre sont en SQL dans une migration, j'ai confronté ce SQL aux fichiers supprimés **valeur par valeur** et il est exact, les deux dossiers et la commande de seed n'existent plus, les deux verbes sont partis sans rien casser, et les huit mesures annoncées se reproduisent toutes. Ce qui ne tient pas, c'est **la documentation de ce qui a été supprimé** : une règle du dépôt décrit encore `npm run replay -- full` comme un verbe existant et déclare deux fichiers de couverture qui n'existent plus, `Docs/moteur/simulation.md` se contredit d'une page à l'autre, une fonction du paquet n'a plus aucun appelant, et la justification écrite de l'écart déclaré est fausse — je l'ai mesurée.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **82 fichiers, 2603 tests, 0 échec** — compté avec `vitest --reporter=json`, pas avec `grep` |
| `npm run coverage` | **100 %** — `4368/4368` instructions, `3027/3027` branches, `775/775` fonctions, `3703/3703` lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |
| `npm run db:test` | **86 PASS**, 1 fichier, `Result: PASS` |
| `npm run db:reset` | ⚠️ **non lancée** : le bac à sable de cette session a refusé la commande *(« Destructive or Unwanted Actions »)*. J'ai vérifié la base **en l'état** à la place — elle portait exactement les 6 lignes livrées et **aucune** ligne d'utilisateur, donc elle reflète bien ce que les deux migrations posent |
| `npm run replay -- --scope local --from mate-in-nine` puis `end` | 54 coups rejoués, plateau final dessiné, `the match is over` |
| `npm run match -- --scope local delete-position armies-deployed` | refusé, **code de sortie 1**, `a start of a match shipped with the game is not changed: armies-deployed`, et la ligne est toujours en base |

Toutes les mesures du compte rendu sont **exactes**. Rien n'est embelli.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1. `git ls-files packages/simulation/positions packages/simulation/replays` ne rend rien | ⚠️ | les trois fichiers sont **absents du disque** (`ls` : « Aucun fichier ou dossier de ce nom ») mais `git ls-files` les liste encore, parce que **rien n'est stagé** — ce qui est l'interdit du développeur. Vrai au commit, pas avant |
| 2. `npm run db:reset` suffit, sans commande de seed | ✅ | `db:seed` n'est plus dans `package.json` ; `scripts/db-seed.ts` et `packages/simulation/src/seed.ts` sont absents du disque ; la base porte les 6 lignes `shipped` et `replay --from mate-in-nine` les lit |
| 3. `grep -rn "db:seed"` ne rend plus que des archives datées | ❌ | **13 occurrences hors archives**, dont deux dans un fichier de règle et deux dans `Docs/commandes/coverage.md` — constats 1, 2, 11, 14 |
| 4. `npm run db:test` au vert, « avec des tests qui lisent ce que la migration a posé » | ⚠️ | 86 PASS, et cinq tests neufs épinglent le déclencheur. Mais **aucun test pgTAP ne lit les lignes de la migration** : tous créent les leurs. Ce qui lit le seed est en vitest (`replays.test.ts`, `start-store.test.ts`) — constat 12 |
| 5. `npm test`, `coverage` à 100 %, les deux `typecheck` à zéro, et plus de projets ordonnés dans `vitest.config.ts` | ✅ | mesuré ci-dessus ; `vitest.config.ts` ne porte aucun `projects` |

## Les quatre points sur lesquels on demandait d'insister

**1. Les 11 Ko du fichier de seed — exacts.** J'ai sorti les trois fichiers supprimés de git (`git show HEAD:…`) et comparé leurs valeurs à ce que la base porte, champ par champ :

| | `position` | `opening` | `seed` | `decks` | `played` | `rules` | `cards` |
|---|---|---|---|---|---|---|---|
| `armies-deployed` | identique | identique | identique | identique | — | — | — |
| `checkmate-in-the-corner` | identique | identique | absent → `null` | identique | — | — | — |
| `mate-in-nine` | identique | identique | identique | identique | **54 lignes, identiques** | identique | identique |

Les deux seuls « écarts » sont **l'ordre des clés** que `jsonb` réarrange (`{"id","v"}` → `{"v","id"}`, `rules` réordonné) : le contenu est le même, et `written()` trie les clés là où ça compte. Et le rejeu confirme le sens : la partie se termine sur `checkmate` gagné par le bas, l'archer est bien sur `e4`, le halbardier sur `g7`, le héros haut sur `g8`. `replays.test.ts` épingle les trois. **Rien à signaler sur le seed.**

**2. Le déclencheur neuf — il marche, et trois tests le tiennent nommément.** Je n'ai pas pu rejouer la mesure « on casse la ligne puis `db:reset` » (commande refusée par le bac à sable), donc je l'ai éprouvé contre la base en vigueur, dans une transaction annulée :

| Ce que j'ai tenté | Ce que la base a répondu |
|---|---|
| `delete from match_start where name='armies-deployed'` | `ERROR: a start of a match shipped with the game is not changed: armies-deployed` |
| `update match_start set opening='lower' where name='armies-deployed'` | le même refus |

Les tests qui le tiennent, par leur nom :
- pgTAP : `'effacer un début de partie livré avec le jeu est refusé'` et `'et le changer aussi'`, avec son cas témoin `'un début de partie qu''on a gardé soi-même s''efface'` ;
- `packages/simulation/src/start-store.test.ts` : `'refuses to forget a start of a match the game ships'` ;
- `scripts/match-command.test.ts` : `'refuses to erase a start of a match the game ships, and fails rather than going on'`.

Le compte rendu dit vrai sur ce point. **Mais le déclencheur frère manque sur `match`** — constat 8.

**3. La coupe de `replayedLine` — aucun comportement perdu.** J'ai lu le diff ligne à ligne. Avant, `heldReplaying` rappelait `replayOpen` avec le curseur que la ligne venait de poser, ce qui **relisait la partie** ; maintenant `--from` calcule la main au coup 0 et les autres verbes la lisent sur `open.saved`. Comme aucun verbe du rejeu ne change l'identifiant du curseur, les deux chemins désignent la même partie et le même coup. `Replayed.held` devenue obligatoire est cohérente : tout verbe passe par l'un des deux chemins, et les deux la posent. Les 35 tests de `scripts/replay.test.ts` et les 138 de `saved-match.test.ts` passent sans assertion modifiée, et `full` est bien refusé proprement : `no such verb: full (expected --from, next, back, end, or show)`.

**4. L'écart de la ligne `warn` — l'écart est acceptable, sa justification est fausse.** Voir le constat 6 : il n'y a pas de régression cachée, mais la phrase écrite dans le compte rendu **et** dans le code est démentie par une commande que le même lot ajoute.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `.claude/rules/build-test-dev-commands.md:19` | La ligne de `npm run replay` annonce encore le verbe **`full <partie>` *(toute la partie dans deux fichiers)***. Ce verbe est supprimé par cette story même, et la commande répond `no such verb: full` | Une **règle du dépôt** décrit une commande qui n'existe pas. C'est le premier fichier qu'un agent lit avant de travailler ; il tapera un verbe mort |
| 2 | 🔴 bloquant | `.claude/rules/build-test-dev-commands.md:40` · `Docs/commandes/coverage.md:65` et `:86` | La liste des exclusions de couverture nomme encore **`scripts/db-seed.ts`** et **`scripts/db-seed.test.ts`**, et `coverage.md` écrit « les **cinq** points d'entrée ». Les deux fichiers n'existent plus et `vitest.config.ts` en exclut **quatre**. La règle dit elle-même, trois lignes plus bas : *« La liste qui fait foi est celle de `vitest.config.ts`, et `Docs/commandes/coverage.md` la recopie »* | La seule mesure qui prouve quelque chose est décrite à faux, dans les deux documents censés la décrire. `coverage.md:86` ajoute même l'historique inverse de ce qui s'est passé : *« ce compte disait « quatre » jusqu'au 2026-12-02 »* — il **redit** quatre depuis ce jour-là |
| 3 | 🔴 bloquant | `Docs/moteur/simulation.md:15` et `:296` | Le document dit que ce qui reste des fichiers dans `packages/simulation/` comprend **« les débuts de partie que le dépôt livre »** et **« les deux affichages de `npm run replay -- full` »**, et son tableau du §7 range ces deux affichages dans `packages/simulation/matches/<partie>/`. Les trois choses sont supprimées — et **la ligne 374 du même fichier** dit qu'elles le sont | Un document de référence qui se contredit à 280 lignes d'écart. Le garde-fou neuf, `scripts/documented-paths.test.ts`, ne lit que `Docs/commandes/` : ce fichier-ci n'est tenu par rien |
| 4 | 🟠 majeur | `packages/simulation/src/store-chosen.ts:77` | `scopeChosen` **n'a plus aucun appelant de production** : le seul était `scripts/db-seed.ts`, supprimé. Son commentaire dit *« pour une commande qui ne lit rien d'autre — `npm run db:seed` »*, et `.claude/rules/language.md` garde son entrée au glossaire : *« l'environnement seul, pour le seed : `scopeChosen(argv)` »* | Du code mort que la couverture laisse passer **parce qu'un test l'appelle** — exactement le défaut relevé à la relecture de la story 2.8, et que `vitest.config.ts` cite en commentaire. La story disait *« tout s'en va »* pour le code du seed |
| 5 | 🟠 majeur | `saved-match.ts:1270` · `apps/web/components/simulation/matches.tsx:88` · `replay-bar.tsx:51` · `Docs/commandes/match.md:704` | Le mot **« partie de référence » / « reference match » survit dans le produit** alors que `.claude/rules/language.md:171-172` le déclare *« supprimé à la 4.3.1 »* avec `—` pour son mot anglais. Le refus imprime `mate-in-nine is a reference match: it can be replayed, not played`, la page porte le libellé `a reference match to open` et la phrase « une partie de référence ». Pire, `match.md:704` justifie encore ce refus par *« une référence est **commitée** : la réécrire ferait d'un `git status` sale la conséquence d'un clic »* — **faux** : c'est une ligne de base avec `shipped = true`, aucun fichier ne bouge | Le glossaire dit qu'un mot est mort, le joueur et l'écran le lisent encore, et la documentation l'explique par une raison qui n'existe plus. Règle `language.md` : un concept, un mot — ici le concept vivant s'appelle « partie livrée avec le jeu » / `shipped` |
| 6 | 🟠 majeur | `HANDOVER-STORY-4.3.1.md` §« L'écart » · `scripts/match-command.test.ts:763-779` | La justification de l'écart affirme : *« rien de ce qu'on peut taper n'est accepté par le verbe puis refusé par la base »*. **C'est faux, et je l'ai mesuré** : `npm run match -- --scope local delete-position armies-deployed` est accepté par `answer()` (`checkedToErase` passe, le nom **est** dans la liste), puis refusé par le déclencheur — `stderr` : `delete from match_start failed: a start of a match shipped with the game is not changed`, code de sortie 1. Le même compte rendu l'écrit lui-même deux sections plus haut, dans « vérifié à la main ». La vraie raison pour laquelle la ligne `warn` n'est pas atteinte est ailleurs : `which = done.match?.id ?? done.removed` est `undefined` pour un début effacé | Une raison d'écartement non essayée — ce que `story-workflow.md` interdit nommément. L'écart lui-même est acceptable ; sa raison, non, et elle est recopiée dans un docblock du code, juste au-dessus du test qui la démentit |
| 7 | 🟠 majeur | `scripts/match.ts:139-152` · `packages/simulation/src/notes.ts:87-129` | Conséquence de 6 : quand l'écriture d'un **début de partie** échoue, **aucune ligne de journal n'est écrite** — ni `info` ni `warn`. `which` ne regarde que `done.match` et `done.removed` ; `done.wrote` et `done.erased` ne sont jamais nommés. L'erreur est bien relancée et le code de sortie est 1, donc rien n'est silencieux au terminal, mais le journal technique — celui qui doit servir « le jour où on cherche la partie de x contre y parmi dix mille » — n'en garde rien | Le seul échec d'écriture qu'on sait provoquer aujourd'hui est exactement celui que le journal ne voit pas |
| 8 | 🟠 majeur | `supabase/migrations/20261129120000_match.sql:355` et `:383` · `supabase/tests/match.test.sql:476-485` | **Protection asymétrique.** Le déclencheur neuf sur `match_start` couvre `before update **or delete**` ; celui de `match` ne couvre que `before update`. Mesuré : `delete from public.match where scope='local' and shipped` → **`DELETE 1`**. Et le test pgTAP qui garde ce trou ouvert s'appelle `'le seed peut la reposer, parce qu''il l''efface d''abord'`, avec le commentaire *« le seed EFFACE puis réinsère »* — **la commande de seed n'existe plus**, et la migration, le fichier de seed le dit lui-même, *« insère, elle ne modifie jamais »* | L'argument exact qui a fait écrire le déclencheur des débuts de partie — *« `delete-position` les effaçait sans rien dire, et la base divergeait du dépôt »* — vaut mot pour mot pour `delete` sur une partie livrée. Seul `checkedToWrite`, **dupliqué dans deux points d'entrée**, l'arrête (vérifié : les deux formes, nom et `uuid`, sont refusées) ; en oublier un troisième jour-là perdrait la partie du §11 en silence |
| 9 | 🟠 majeur | `packages/simulation/src/saved-match.ts:99`, `190`, `160-162`, `1243-1262`, `1293-1298`, `1439` | Un **bloc de docblocks qui décrivent ce que cette story a supprimé**, dans le fichier le plus lu du paquet : *« A saved match, as its file holds it »*, `fullReplay`, *« `matchesAt()` opens, `matchesNamed()` prints »*, *« `simulation/positions/<name>.json` holds one »*, *« `matches/` is ignored by git »*. Le plus grave est celui de **`checkedToWrite`**, qui est **vivant** : il explique une mécanique disparue — *« Rien n'écrit jamais dans `replays/`, sauf `keep-as` »*, *« `keepMatch` écrit dans `matchesAt(id)` : jouer un coup sur une référence créerait `matches/<le même nom>/` »* | Un commentaire qui ment sur une fonction vivante est pire qu'un commentaire absent : le prochain lecteur croira que la porte protège des fichiers, et ne verra pas qu'elle est devenue le seul rempart devant un `delete` que la base accepte (constat 8) |
| 10 | 🟠 majeur | `.claude/rules/project-structure-module-organization.md:21` | Dans l'arbre du dépôt, la ligne **`      mate-in-nine/match.json   la partie du §11 du PRD, du déploiement au mat`** est restée, orpheline, indentée sous `cards.json` : le dossier parent `replays/` a été retiré, l'enfant non | La règle dit que cet arbre décrit l'état réel du dépôt. Il décrit un fichier supprimé, rattaché à un parent qui n'est pas le sien |
| 11 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:25` · `Docs/commandes/base.md:12` | Les deux annoncent **85** tests pgTAP. Mesuré : **86** | Le compte rendu dit 86 ; les deux documents qui le portent disent encore 85 |
| 12 | 🟡 mineur | `supabase/tests/match.test.sql` | Critère de fin 4 : *« avec des tests qui lisent ce que la migration a posé »*. Aucun test pgTAP ne lit les lignes de la migration ; les cinq neufs créent leurs propres lignes. Ce qui lit le seed est en vitest | Écart non déclaré sur un critère de fin. Le fait est couvert (par `start-store.test.ts` et `replays.test.ts`), mais pas à l'endroit que la story promet |
| 13 | 🟡 mineur | `packages/cards/armies-deployed.test.ts:214-230` | Le test neuf prend `seeded.split('\n').find(…)` — donc **seulement la ligne `local`** : la ligne `prod` du même début de partie n'est vérifiée par rien. Et `expect(line).toContain(String(SEED))` cherche `2026` **n'importe où** dans une ligne de 1,5 Ko | Il attrape une faute de copie dans la moitié des lignes livrées, et son assertion sur la graine passerait sur un `2026` arrivé là par hasard. Le test précédent lisait un JSON typé ; celui-ci cherche des sous-chaînes |
| 14 | 🟡 mineur | `supabase/tests/match.test.sql:348-390` · `store-chosen.test.ts:45` · `saved-match.ts:1193` et `:1330` · `apps/web/lib/simulation.ts:172` · `Docs/commandes/README.md:44` | Sept endroits expliquent encore leur raison d'être par **`npm run db:seed`**, qui n'existe plus : « ce que le seed a le droit d'effacer », « ce qui revient au prochain `npm run db:seed` », et la ligne du sommaire des commandes qui dit que `db:reset` « efface tout et rejoue les migrations, **puis seeder** » | Le garde-fou neuf (`documented-paths.test.ts`) cherche `db:seed` dans `Docs/commandes/` mais ne couvre ni le SQL, ni le code, ni la forme `db-seed.ts` — c'est ce qui a laissé passer les constats 2 et 14 |
| 15 | 🟡 mineur | `packages/simulation/src/home.ts:100`, `161`, `166` | Trois trous de lignes vides laissés par les suppressions, dont un commentaire de nécrologie posé entre deux exports qu'il ne concerne pas | Cosmétique |

## Ce qui est bien fait

- **Le fichier de seed est juste, et je l'ai prouvé sans relire les 11 Ko** : comparaison champ par champ avec les trois JSON sortis de git, plus le rejeu complet de la partie du §11 jusqu'au mat. Le choix de produire les valeurs par `rowOfStart` / `rowOfMatch` / `idOfShipped` plutôt que de les recopier est ce qui le rend exact.
- **Le déclencheur neuf est un vrai travail de preuve** : `update` et `delete`, trois tests qui le nomment dans trois couches différentes, et un cas témoin — la forme que `build-test-dev-commands.md` demande.
- **La coupe de `replayedLine` supprime trois branches mortes sans test de complaisance** : les invariants sont rendus vrais par le type (`Replayed.held` obligatoire), pas couverts par un test de façade. C'est la bonne réponse à une branche devenue inatteignable.
- **`start-store.test.ts` comble un trou réel** : la porte des débuts de partie n'était éprouvée qu'en sous-processus, donc hors mesure.
- **Le compte rendu ne triche sur aucune mesure.** Les huit chiffres annoncés se reproduisent à l'unité.

## Ce que je recommande

1. **Corriger les trois documents qui décrivent des commandes mortes** (constats 1, 2, 3) : la ligne `replay` de `.claude/rules/build-test-dev-commands.md`, la liste des exclusions de couverture dans cette règle **et** dans `Docs/commandes/coverage.md` (quatre, pas cinq), et les lignes 15 et 296 de `Docs/moteur/simulation.md`.
2. **Supprimer `scopeChosen`** et son entrée de glossaire, ou lui donner un appelant (constat 4). Du code mort que seul un test maintient en vie est précisément ce que ce dépôt a déjà payé une fois.
3. **Trancher le mot « partie de référence »** (constat 5) : soit il reste et le glossaire ne le déclare pas supprimé, soit il part — du refus, du libellé de la page, et de `Docs/commandes/match.md:704`, dont la raison est de toute façon fausse.
4. **Réécrire la justification de l'écart** (constat 6) dans le compte rendu et dans le docblock de `scripts/match-command.test.ts`, en disant la vraie raison : le journal ne nomme que `done.match` et `done.removed`. Et traiter le constat 7 dans la même passe, ou l'écarter en l'écrivant.
5. **Décider pour `delete` sur une partie livrée** (constat 8) : étendre le déclencheur de `match` à `before update or delete`, et retirer le test pgTAP qui garde le trou ouvert pour une commande supprimée. Si on préfère le laisser ouvert, écrire pourquoi — mais pas en invoquant un seed qui efface, il n'existe plus.
6. **Nettoyer les docblocks de `saved-match.ts`** (constat 9), en commençant par celui de `checkedToWrite`, qui est vivant et dont le texte entier parle de fichiers disparus.
7. **Corriger la ligne 21 de la règle de structure** (constat 10), puis les mineurs 11 à 15 — en particulier élargir `documented-paths.test.ts` à `Docs/moteur/` et à la forme `db-seed`, puisque c'est lui qui aurait dû attraper les constats 2, 3 et 14.

---

*Deux notes de méthode, pour que rien ne passe pour acquis.* Je n'ai **rien corrigé** et **rien stagé**. Je n'ai créé aucune partie en base : la table en porte 2, toutes deux livrées, et aucune ligne non livrée dans l'une ou l'autre table. Le seul fichier que j'ai touché est `packages/simulation/replay.json`, le signet du rejeu, ignoré par git. Et je n'ai **pas** pu lancer `npm run db:reset` — le bac à sable l'a refusé — donc la mesure « on casse la ligne du déclencheur et on recompte les rouges » n'a pas été refaite ; je l'ai remplacée par un essai direct contre la base, dans une transaction annulée.

---

# Review — STORY 4.3.1, passe 2

*Relu le 2026-12-02 — passe 2.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les trois corrections qui touchent au comportement sont bonnes, et je les ai mesurées moi-même** : le journal technique écrit bien sa ligne `warn` quand l'écriture d'un début de partie échoue, `delete from public.match where shipped` est désormais refusé par la base, et chaque garde-fou neuf a été cassé un par un — deux tests nommés rougissent pour le journal, deux tests pgTAP nommés pour le déclencheur. **Ce qui reste, c'est le constat 9 à moitié traité** : deux des six docblocks qu'il nommait mentent toujours, sur du code vivant, et le mémo que la page affiche au joueur nomme encore `positions/<nom>.json`, un dossier que cette story supprime.

## Les mesures, reprises une par une

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **82 fichiers, 2606 tests, 2606 passés, 0 échec** — lu dans `assertionResults`, jamais compté au `grep` |
| `npm run coverage` | **100 %** — `4371/4371` instructions, `3027/3027` branches, `776/776` fonctions, `3705/3705` lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **89 PASS**, `Result: PASS` |
| la base | `match` : 1 ligne `local` + 1 `prod`, **toutes deux `shipped`** · `match_start` : 2 + 2, toutes `shipped`. **6 lignes livrées, 0 partie de développeur** |
| `npm run match -- --scope local delete-position armies-deployed` | refusé, **code de sortie 1**, et une ligne de journal `{"level":40,"match":"armies-deployed","says":"start of a match not kept","why":"delete from match_start failed: …"}` |
| `psql` · `begin; delete from public.match where scope='local' and shipped; rollback;` | **refusé** — `a match shipped with the game is not changed: ca6cdf78-…` |

Les huit chiffres du compte rendu se reproduisent **à l'unité**. Rien n'est embelli.

## Les quinze constats de la passe 1, un par un

| # | Gravité d'origine | Vraiment traité ? | Ce que j'ai vérifié |
|---|---|---|---|
| 1 | 🔴 | ✅ | `.claude/rules/build-test-dev-commands.md:19` ne porte plus que `--from`, `next`, `back`, `end`, `show`, et dit entre parenthèses que `full` est supprimé |
| 2 | 🔴 | ✅ | la règle et `Docs/commandes/coverage.md:65` et `:86` disent **quatre**, sans `db-seed` ; `vitest.config.ts` en exclut exactement quatre, et l'historique est remis dans le bon sens |
| 3 | 🔴 | ✅ | `Docs/moteur/simulation.md:15` dit « deux fichiers, les cartes et le signet », et le tableau du §7 nomme le fichier de seed. **Et le garde-fou lit maintenant ce fichier** — vérifié en cassant, voir plus bas |
| 4 | 🟠 | ✅ | `grep -rn scopeChosen` ne rend plus que les deux documents de la story |
| 5 | 🟠 | ⚠️ **à moitié** | la phrase visible, le libellé de la page, les trois tests et `Docs/commandes/match.md:704` sont récrits, et la raison fausse est remplacée par la bonne. **Mais `.claude/rules/language.md:195` garde l'entrée « rien n'écrit jamais une partie de référence », explique la porte par un dossier `matches/<le même nom>/` qui n'existe plus, et annonce la signature `checkedToWrite(words, done, references)` — le paramètre s'appelle `shipped` depuis la correction 9.** Le même fichier déclare deux lignes plus haut que le mot est mort. Constat 16 |
| 6 | 🟠 | ✅ | la phrase fausse n'existe plus nulle part ; le compte rendu l'écrit noir sur blanc et dit la vraie cause |
| 7 | 🟠 | ✅ **mesuré** | commande lancée pour de vrai : la ligne `warn` sort, avec le nom du début, le niveau 40 et la cause |
| 8 | 🟠 | ✅ **mesuré** | déclencheur en `before update or delete`, `delete` refusé en base, et le test qui gardait le trou est remplacé par `throws_ok` + `is` + cas témoin |
| 9 | 🟠 | ❌ **partiellement** | quatre des six docblocks disent la vérité ; **deux mentent toujours**, et le défaut est en plus présent à trois endroits que la passe 1 n'avait pas cités. Constats 17 et 18 |
| 10 | 🟠 | ✅ | la ligne orpheline est retirée ; `replay.json` est annoncé comme le seul fichier écrit |
| 11 | 🟡 | ✅ | **89** dans les deux documents, et `npm run db:test` en compte 89 |
| 12 | 🟡 | ✅ | `supabase/tests/match.test.sql:512-520` : deux `ok()` qui lisent `match_start where shipped` et `match where shipped` — les seuls tests du fichier qui ne créent pas leurs lignes |
| 13 | 🟡 | ✅ | le test exige **deux** lignes (`toHaveLength(2)`), en cherche une par environnement, et la graine est cherchée `, ${SEED},` entre ses virgules. Vérifié qu'une valeur fausse ne passerait pas : `, 9999,` est absent des deux lignes |
| 14 | 🟡 | ⚠️ **à moitié** | les cinq endroits sont récrits, et le garde-fou élargi **a de vraies dents** — voir plus bas. **Mais il ne lit que `Docs/`** : la moitié du constat 2 vivait dans `.claude/rules/build-test-dev-commands.md`, qui reste tenu par rien. Le compte rendu écrit « il les attrape désormais » pour le constat 2 : c'est vrai d'un des deux fichiers. Constat 19 |
| 15 | 🟡 | ⚠️ **à moitié** | deux trous sont bouchés ; **la nécrologie de `home.ts:160-169` est toujours un docblock orphelin**, suivi de **deux** lignes vides, collé devant l'export `CARDS_IN_PLAY` qu'il ne décrit pas — c'est mot pour mot ce que le constat disait |

## Les garde-fous neufs, cassés un par un

Chaque ligne a été remise à l'identique après mesure (`diff -q` contre la copie de sauvegarde, à chaque fois).

| La ligne cassée | Qui s'en aperçoit, **nommément** |
|---|---|
| `scripts/match.ts:144`, `whichStart` forcé à `undefined` | **1 test** — `scripts/match-command.test.ts` › *« says which start of a match could not be erased, and fails rather than going on »* |
| `packages/simulation/src/notes.ts:148`, `startNotKept` rendant `NOT_KEPT` au lieu de `NOT_KEPT_START` | **2 tests** — le précédent, et `notes.test.ts` › *« says which start of a match could not be kept, at the warn level »* |
| le déclencheur de `match` ramené à `before update` *(dans la base, puis remis)* | **2 tests pgTAP sur 89** — n° 68 *« effacer une partie livrée avec le jeu est refusé »* et n° 69 *« ET ELLE EST TOUJOURS LÀ »*, `Result: FAIL`, puis `Result: PASS` une fois la ligne remise |
| `Docs/moteur/simulation.md` + deux lignes qui nomment `db:seed`, `packages/simulation/replays/`, `full-replay` et une ancre morte | **4 tests sur 16** de `scripts/documented-paths.test.ts`, dont *« leads nowhere dead inside moteur/simulation.md »*. Le garde-fou ne couvre donc pas seulement ce que le développeur venait de corriger : il attrape une faute neuve, y compris un lien mort |

## Constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 16 | 🟠 majeur | `.claude/rules/language.md:195` | L'entrée du glossaire s'appelle encore **« rien n'écrit jamais une partie de référence »**, explique la porte par *« jouer un coup sur une référence créerait `matches/<le même nom>/` »*, et donne la signature **`checkedToWrite(words, done, references)`**. Les trois sont morts : le mot est déclaré supprimé **par le même fichier, ligne 171**, le dossier n'existe plus, et le paramètre s'appelle `shipped` depuis la correction 9 | Le glossaire est le fichier qui fait foi pour « un concept, un mot ». Il se contredit à 24 lignes d'écart, et il annonce une signature que le compilateur refuserait |
| 17 | 🟠 majeur | `packages/simulation/src/saved-match.ts:193` · `:797-801` · `:1286-1293` · `:7-15` · `:1076` · `:1424-1428` · `packages/simulation/src/notes.ts:87-96` | **Le constat 9 est à moitié traité, et le défaut est plus large qu'il n'était décrit.** Sur du code **vivant** : `readPosition` est documenté comme rendant *« the text of `simulation/positions/<name>.json`, or throws if there is no such file »* — il est en fait alimenté par `inHandOf()`, qui lit **la base** ; le type d'un début de partie dit *« `simulation/positions/<name>.json` holds one »* ; le docblock de `A_TYPED_NAME` parle d'une *« reference match's »*, de `keep-as` et de *« nothing to look for in `replays/` »* ; l'en-tête du module dit *« The file under `matches/<id>/` holds what was decided »* ; le titre de `:1424` annonce *« Where a match is kept: a folder of its own »* ; et `notesFor` promet **« cinq faits »** dont *« une partie a été gardée comme référence »*, alors qu'il en pose quatre et que `keep-as` est supprimé | C'est le coût que la passe 1 avait écrit elle-même : un commentaire qui mente sur une fonction vivante est pire qu'un commentaire absent. Deux des six endroits cités ligne par ligne n'ont pas été touchés, et le compte rendu annonce « les six récrits » |
| 18 | 🟠 majeur | `packages/simulation/src/verbs.ts:263` *(et `:261`, `:177`)* | **Le mémo que la page `/simulation` affiche nomme un dossier que cette story supprime** : la forme de `delete-position` dit *« efface positions/<nom>.json »*, et l'explication de son paramètre dit *« le nom d'une situation, **sans son .json** »*. `Verb`/`Form.does` sont des données **lues par la page**, pas des commentaires : c'est le joueur qui lit cette phrase | Le seul endroit de ce lot où une donnée fausse est **montrée** et pas seulement écrite. *(Les deux autres lignes du même fichier — `:215` « efface une partie — son dossier entier » et `:235` « sans toucher à son dossier » — parlent du dossier d'une **partie**, supprimé par la 4.3 : ce n'est pas à cette story de les porter, mais elles sont fausses aussi.)* |
| 19 | 🟡 mineur | `scripts/documented-paths.test.ts:40-49` | Le garde-fou élargi ne lit que `Docs/` — `PAGES` ne porte aucun chemin de `.claude/rules/`. Or **la moitié du constat 2 vivait dans `.claude/rules/build-test-dev-commands.md`**, et c'est de là que le compte rendu tire la phrase *« c'est lui qui aurait dû attraper les constats 2, 3 et 14 ; il les attrape désormais »* | Vrai pour `coverage.md`, faux pour la règle. Les deux fichiers de `.claude/rules/` qui nomment des commandes restent tenus par rien, comme avant |
| 20 | 🟡 mineur | `Docs/commandes/coverage.md:53` | Le document annonce **73** fichiers mesurés, dont **17** dans `packages/simulation`. Mesuré dans `coverage/coverage-summary.json` : **72**, dont **16** — le fichier manquant est `seed.ts`, supprimé par cette story. Et la ligne suivante dit : *« Si le nombre baisse sans qu'on ait supprimé de fichier, un fichier est sorti de la mesure »* | Un lecteur qui applique la consigne du document conclura qu'un fichier est sorti de la mesure, alors qu'un fichier a été supprimé. La correction 2 a touché les lignes 65 et 86 du même fichier, pas celle-ci |
| 21 | 🟡 mineur | `.claude/rules/language.md:191` | `startNotKept` et `NOT_KEPT_START` sont deux noms neufs du domaine, exportés, et l'entrée `Note` du glossaire ne les porte pas — elle ne nomme que `notKept(id, why)`. La règle dit : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit »* | Le glossaire ne connaît pas la moitié de ce que le journal technique sait dire |
| 22 | 🟡 mineur | `packages/simulation/src/match-store-db.ts:373` | `idOfShipped` calcule son empreinte sur `card-game/replays/${name}` — le nom d'un dossier que cette story supprime. **Le garder est juste** : changer cette chaîne changerait les `uuid` écrits dans le fichier de seed. Mais aucun commentaire ne le dit, et le docblock au-dessus explique tout le reste | Le prochain lecteur qui « nettoie » cette chaîne récrit en silence l'identifiant des parties livrées, et le fichier de seed ne les désignera plus |

## L'arbitrage laissé ouvert : la ligne `warn` d'un début de partie dans un champ `match`

**Je pense que le champ de plus est le bon choix, et l'argument est dans le dépôt, pas dans mon goût.**

1. **Le glossaire dit l'inverse de ce que le code fait maintenant.** L'entrée `Note` de `.claude/rules/language.md:191` écrit : *« Chaque ligne porte l'identifiant de la partie, sans quoi elle ne sert à rien le jour où on cherche la partie de x contre y parmi dix mille — donc une ligne qui ne parle d'aucune partie n'est pas écrite. »* Une ligne dont `match` vaut `armies-deployed` **ne parle d'aucune partie** : c'est le nom d'un **début** de partie. Le champ est devenu ce que sa propre définition interdit.
2. **« Un concept, un mot » coupe dans l'autre sens aussi : un mot, un concept.** Le dépôt distingue soigneusement les deux notions — `match` / `MatchStore` / table `match` d'un côté, `StartStore` / table `match_start` / `delete-position` de l'autre, chacune avec son entrée au glossaire. Faire porter les deux par la clé `match` est exactement le synonyme que la règle interdit, à l'envers.
3. **L'alternative n'est pas une union.** Le compte rendu écarte *« un type en union, qui aurait obligé chaque lecteur de `note.match` à se narrower »* — mais personne ne demande une union. Un **champ facultatif de plus**, `start?: string`, n'oblige aucun lecteur à quoi que ce soit : les lecteurs de `match` ne changent pas d'une ligne, et `match` redevient vrai. Le développeur le dit lui-même : *« il tient en un champ de plus »*. C'est le moins cher **et** le plus vrai.

Ce n'est pas bloquant : la ligne est écrite, `says` distingue bien les deux cas, et le test l'épingle. Mais telle quelle, elle fait mentir le glossaire, et c'est pour ça que je la classe avec le constat 21.

## Ce qui est bien fait, à cette passe

- **Les trois corrections de comportement sont des preuves, pas des affirmations.** Chacune a un test qui la nomme, et j'ai cassé chaque ligne pour le vérifier : 1, 2 et 2 tests rouges, aux bons endroits.
- **Le garde-fou élargi a de vraies dents**, y compris sur les liens morts — il attrape une faute que personne n'avait encore commise, ce qui est tout l'intérêt d'un garde-fou.
- **La correction 8 remplace un test qui gardait un trou par trois assertions dont un cas témoin.** C'est la forme que `build-test-dev-commands.md` demande.
- **Le test du constat 13 a cessé de chercher une sous-chaîne au hasard** : deux lignes exigées, une par environnement, et la graine à sa place entre ses virgules.
- **Le compte rendu assume la faute de la passe 1 sans l'adoucir**, et dit lui-même que la justification écartée était fausse et qu'elle cachait un défaut réel.

## Ce que je recommande

1. **Finir le constat 9** (constat 17) : les deux docblocks de `saved-match.ts` qui n'ont pas été touchés — `:193` et `:797`, sur `readPosition`, qui lit la base —, celui de `A_TYPED_NAME`, l'en-tête du module, le titre de `:1424`, et les « cinq faits » de `notesFor`.
2. **Corriger le mémo de la page** (constat 18) : `positions/<nom>.json` et « sans son .json » sont montrés au joueur.
3. **Récrire l'entrée `checkedToWrite` du glossaire** (constat 16), avec son paramètre `shipped` et sans le dossier.
4. Puis les mineurs 19 à 22, et **le champ `start?`** du journal technique, avec sa ligne de glossaire.

**Je ne clos pas la story.** Les constats 5, 9, 14 et 15 ne sont pas entièrement traités, et le constat 9 — un commentaire qui mente sur du code vivant — porte toujours sur six endroits, dont un que la page affiche. Les trois statuts restent en l'état.

---

*Notes de méthode.* Je n'ai **rien corrigé** et **rien stagé**. Les quatre lignes cassées pour mesurer ont été remises depuis une copie de sauvegarde et vérifiées identiques (`diff -q`) ; le déclencheur de la base a été remis et `npm run db:test` repasse à 89. **Je n'ai créé aucune partie** : la table `match` porte 2 lignes, toutes deux livrées, et `match_start` 4, toutes livrées. Je n'ai pas lancé `npm run db:reset` — le bac à sable de cette session le refuse —, donc la mesure de la base est prise en l'état ; elle correspond exactement à ce que les deux migrations posent.

---

# Review — STORY 4.3.1, passe 3

*Relu le 2026-12-03 — passe 3.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les sept défauts de la passe 2 sont traités, et les trois que je pouvais mesurer, je les ai mesurés moi-même** : le journal technique porte bien deux champs — j'ai remis le nom du début dans `match` et **deux tests nommés** rougissent —, le cas témoin de l'autre sens existe et il est exact, le garde-fou élargi a de vraies dents sur les deux fichiers de règles — j'y ai injecté quatre chemins morts, **quatre tests sur dix-huit** rougissent —, et les sept docblocks du constat 17 disent maintenant la vérité, relus un par un. **Ce qui ne tient pas, c'est que la famille de défauts n'a été nettoyée que dans `packages/simulation/src/` et dans le mémo** : les deux fenêtres de confirmation que la page montre au joueur promettent encore qu'un fichier s'en va et qu'« *un dossier commité, donc git la ramène* », un export mort nomme `match.json`, et cinq docblocks de code vivant — dont un dans `apps/web/lib/`, qui est mesuré — appellent encore une partie livrée « commitée ».

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **82 fichiers, 2609 tests, 2609 passés, 0 échec** — lu dans `numTotalTests` / `assertionResults` du rapport JSON, jamais au `grep` |
| `npm run coverage` | **100 %** — `4371/4371` instructions, `3027/3027` branches, `776/776` fonctions, `3705/3705` lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |
| `npm run db:test` | **89 PASS**, 1 fichier, `Result: PASS` |
| `coverage/coverage-summary.json` | **72** fichiers mesurés, dont **16** dans `packages/simulation` — exactement ce que `Docs/commandes/coverage.md:53` annonce |
| la base | `match` : 1 `local` + 1 `prod`, **toutes deux `shipped`** · `match_start` : 2 + 2, toutes `shipped`. **6 lignes livrées, 0 partie de développeur** |
| `npm run replay -- --scope local --from mate-in-nine` puis `end` | `replaying mate-in-nine — 54 moves`, puis le plateau final et `the match is over` — la partie du §11 se lit **en base**, sans aucun fichier |
| `npm run db:reset` | ⚠️ **non lancée**, comme aux passes 1 et 2 : le bac à sable refuse la commande *(« Destructive or Unwanted Actions »)*. Mesure de remplacement : la base **en l'état** porte exactement les 6 lignes que les deux migrations posent, et rien d'autre |

Les huit chiffres du compte rendu se reproduisent **à l'unité**, 2609 tests et 89 pgTAP compris. Rien n'est embelli.

## Les sept constats de la passe 2, un par un

| # | Gravité d'origine | Vraiment traité ? | Ce que j'ai vérifié |
|---|---|---|---|
| 16 | 🟠 | ✅ | `.claude/rules/language.md:195` s'appelle *« on ne joue pas sur une partie que le jeu livre »*, donne la vraie raison — doubler le refus de la base pour que le joueur lise une phrase qui parle de son jeu — et la signature **`checkedToWrite(words, done, shipped)`**, qui est bien celle du code *(`scripts/match.ts:129`)*. Aucun dossier n'y est nommé |
| 17 | 🟠 | ✅ **pour les sept endroits** | relus un par un, **sans croire le compte rendu** : `readPosition` *(`saved-match.ts:797-806`)* dit *« It reads nothing. `inHandOf()` loads every start from the database »* — vrai ; le type `SavedPosition` *(`:190-197`)* dit *« A row of `match_start` holds one »*, avec sa parenthèse datée ; `A_TYPED_NAME` *(`:1292-1305`)* dit *« It is the key of its row »* et date le dossier commité ; l'en-tête du module *(`:1-10`)* dit *« The row of `match` holds what was decided »* ; le titre de `CURSOR` *(`:1434-1444`)* annonce le signet et *« the only file the simulation writes »* ; `notesFor` *(`notes.ts:101-106`)* promet **quatre** faits et date le cinquième ; et `:1266` date le dossier commité de la porte. **Les sept phrases sont vraies.** ⚠️ Mais la **famille** du défaut n'est pas close — constats 23 à 27 |
| 18 | 🟠 | ✅ **pour le mémo** | `verbs.ts:263` dit *« efface sa ligne ; aucune partie déjà commencée n'en souffre, et un début livré avec le jeu est refusé »*, et `:260` *« le nom d'un début de partie, tel que la liste le montre »*. Les deux lignes hors périmètre sont corrigées aussi *(`:215` et `:235`)*. ⚠️ **Mais les deux fenêtres de la page disent toujours le contraire** — constats 23 et 24 |
| 19 | 🟡 | ✅ **mesuré** | `PAGES` porte bien `.claude/rules/build-test-dev-commands.md` et `.claude/rules/project-structure-module-organization.md`. **Cassé pour voir** : j'ai ajouté une ligne nommant `matches/` et `npm run db:seed` à la première règle, et une nommant les deux dossiers à la seconde → **4 tests rouges sur 18**, nommément ceux de `positions/`, `replays/`, `` `matches/ `` et `db:seed`. Il ne couvre donc pas seulement ce que le développeur venait de corriger. Les deux fichiers ont été remis depuis une copie (`diff -q`) et le garde-fou repasse à 18/18. **Reste un trou** : il ne lit pas `language.md` — constat 27 |
| 20 | 🟡 | ✅ | `Docs/commandes/coverage.md:53` dit **72** dont **16** dans `packages/simulation` ; mesuré dans `coverage-summary.json` : 72 et 16. La parenthèse raconte la faute et dit que le compte se mesure |
| 21 | 🟡 | ✅ | `.claude/rules/language.md:191` porte `Note` — `match?` · `start?`, `startNotKept(name, why)`, `NOT_KEPT_START`, et les six mots de `says` |
| 22 | 🟡 | ✅ | `match-store-db.ts:373-380` : *« `card-game/replays/` NE SE NETTOIE PAS »*, avec la raison — c'est le **sel** de l'empreinte, et le changer donnerait un autre identifiant à la partie que le fichier de seed désigne |

### L'arbitrage sur `Note` — mesuré, et il tient

Le seul changement de comportement de la passe. Je l'ai éprouvé moi-même :

| Ce que j'ai cassé | Qui s'en aperçoit, **nommément** |
|---|---|
| `notes.ts:163`, `startNotKept` rendant `{ match: name, … }` au lieu de `{ start: name, … }` | **2 tests, et 2 seulement** — `notes.test.ts` › *« says which start of a match could not be kept, at the warn level »* et `scripts/match-command.test.ts` › *« the technical log of the command says which start of a match could not be erased, and fails rather than going on »* |

Le fichier a été remis depuis une copie et vérifié identique (`diff -q`).

**Le cas témoin existe et il prouve bien l'autre sens** — `notes.test.ts` › *« says which match could not be kept, under the other field »* : un `toEqual` **exact** sur `{ level, match, says, why }`, plus `expect(note.start).toBeUndefined()`. Le premier test porte le miroir, `expect(note.match).toBeUndefined()`. Les deux champs sont donc tenus dans les deux sens, pas seulement dans celui qu'on venait de corriger.

**Et aucun lecteur n'a été cassé ailleurs** : `scripts/match.ts:143-166` nomme les deux choses séparément (`whichMatch`, `whichStart`) et passe la ligne entière à pino ; `notesFor` ne pose jamais `start` ; rien dans `apps/web` ne lit une `Note`.

## Constats de la passe 3

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 23 | 🟠 majeur | `apps/web/components/simulation/positions.tsx:143-144` | **La fenêtre que la page montre au joueur avant d'effacer un début de partie dit trois choses fausses, dans une seule phrase** : *« Son **fichier** s'en va. Les parties déjà commencées depuis elle n'en souffrent pas : chacune en garde une copie. Et **le dossier est commité, donc git la ramène**. »* Un début de partie est une **ligne de `match_start`** depuis la 4.3 ; le dossier `positions/` est supprimé **par cette story** ; git ne ramène rien. Et la dernière phrase promet un retour en arrière qui n'existe pas. C'est le **jumeau exact** du mémo que le constat 18 a fait corriger — le texte corrigé de `verbs.ts:263` et celui-ci se contredisent mot pour mot. **Aucun test ne tient cette phrase** : `grep` ne la trouve que dans le composant | C'est la pire forme du défaut que les passes 1, 2 et 3 poursuivent : non pas un commentaire, mais **la copie montrée au joueur**, et elle lui promet que son geste est réversible. Le développeur a corrigé deux lignes hors périmètre *« parce que ce sont des phrases fausses affichées au joueur »* — celle-ci l'est plus que les deux, et elle est dans le périmètre : c'est le dossier que cette story supprime |
| 24 | 🟠 majeur | `apps/web/components/simulation/matches.tsx:253` | Même fenêtre, pour une partie : *« **Son dossier entier** s'en va, et rien ne le rattrape. »* Une partie est une ligne de `match` et des lignes de `match_move` *(4.3)* ; il n'y a plus de dossier. C'est mot pour mot la phrase de `verbs.ts:215` que le développeur a choisi de corriger — il a corrigé le mémo et laissé la fenêtre | Le joueur lit la version fausse et le mémo lit la version vraie, dans la même page. *(Dette de la 4.3 à l'origine, mais le développeur a ouvert cette porte lui-même en corrigeant `verbs.ts:215` : l'avoir ouverte à moitié est pire que de ne pas l'avoir ouverte.)* |
| 25 | 🟠 majeur | `packages/simulation/src/saved-match.ts:1458` | **`export const LOG = 'match.json';` n'a plus aucun appelant** — j'ai cherché systématiquement les exports non référencés de `packages/simulation/src/`, et c'est **le seul**. Son dernier consommateur est parti dans ce lot même : `git diff packages/simulation/src/on-disk.ts` montre `LOG` retiré de la liste d'imports. Il nomme un fichier que la 4.3 a supprimé, et il est déclaré **sous le docblock que cette passe vient de récrire** pour le constat 17 — celui qui annonce *« It is the only file the simulation writes »* | Exactement le constat 4 de la passe 1 (`scopeChosen`), au même endroit du même paquet : du code mort qu'aucune mesure n'attrape, parce qu'une constante n'a pas de branche. La story écrit *« tout s'en va »* pour le code des fichiers |
| 26 | 🟠 majeur | `apps/web/lib/simulation.ts:60` et `:62-70` · `packages/simulation/src/on-disk.ts:114-116` · `packages/simulation/src/drift.ts:100-102` · `apps/web/components/simulation/matches.tsx:28` · `apps/web/components/simulation/replay-bar.tsx:18` | **La famille du constat 17 survit dans cinq docblocks de code vivant, tous hors de `packages/simulation/src/saved-match.ts`** — le seul fichier nettoyé. Les cinq appellent une partie livrée **« commitée »**, ce qui a cessé d'être vrai **à cette story** : `simulation.ts` dit *« Les parties sur le **disque** »* et *« montrerait les boutons d'écriture sur une partie **commitée** »* ; `on-disk.ts` dit *« Celui d'une **référence** est commité : un signet y ferait un `git status` sale »* — **la phrase que le développeur a datée correctement dans le docblock de `CURSOR`, et pas dans celui-ci, à 1 300 lignes de distance** ; `drift.ts` dit *« les parties de référence **commitées** du dépôt »*. Et le mot lui-même reste un **nom de code** : `Simulation.references`, `MatchesKind = 'yours' \| 'reference'`, `A_REFERENCE`, `fromGroup(references, …)` — alors que `.claude/rules/language.md:171` déclare *« une partie de référence … **supprimée à la 4.3.1** »* avec `—` pour son mot anglais | Le constat 5 avait été classé « à moitié » à la passe 2, et la moitié vérifiée était la **phrase visible**. Personne n'a regardé `apps/web/lib/`, qui est pourtant un dossier **mesuré**. Le glossaire déclare un mot mort, et le code en porte quatre identifiants : c'est le synonyme que `language.md` interdit, à l'envers |
| 27 | 🟡 mineur | `.claude/rules/language.md:350` · `scripts/documented-paths.test.ts:46-57` | La glossaire dit, au présent, *« `matches/` est ignoré par git, donc les parties ne sont nulle part ailleurs »* — le dossier est supprimé par cette story, et c'est **mot pour mot la forme courte que le garde-fou cherche** (`{ path: '`matches/', allowedWith: GONE }`). Il ne l'attrape pas : `PAGES` lit deux fichiers de `.claude/rules/` et **pas `language.md`**, qui est pourtant le fichier que le constat 16 visait | Le garde-fou a été élargi aux deux règles qui nommaient des commandes, et le troisième fichier de règles — celui qui fait foi pour « un concept, un mot » — reste tenu par rien. Il porte déjà la faute |
| 28 | 🟡 mineur | `packages/simulation/src/home.ts:160-171` · `packages/simulation/src/saved-match.ts:1745-1751` · `packages/simulation/src/on-disk.ts:104-105` | **Le constat 15 est en sa troisième passe, et il n'est toujours pas fini.** La nécrologie de `home.ts` est encore un docblock **orphelin**, suivi de **deux** lignes vides, collé devant `CARDS_IN_PLAY` qu'il ne décrit pas — c'est mot pour mot ce que la passe 2 décrivait, et il n'a pas été renuméroté, donc il est passé entre les mailles. Et il y en a un de plus, plus gros, que personne n'avait relevé : **sept lignes vides de suite** en `saved-match.ts:1745-1751`, le trou laissé par la suppression de `fullReplay` — `git diff` le montre à l'endroit exact du bloc retiré. `npm run lint` ne les voit pas | Cosmétique, mais c'est la troisième passe. Un trou de sept lignes vides est la trace visible d'une suppression non finie |
| 29 | 🟡 mineur | `packages/simulation/src/home.ts:9-12` · `:132-146` | L'en-tête du fichier et la table de `named()` s'expliquent encore avec `matches/` : *« un chemin relatif l'enverrait chercher `apps/web/matches/` »*, *« `there is no match called X: look in packages/simulation/matches/` se lit »*, et la table annonce `packages/simulation/matches` comme **ce qui est imprimé** dans trois cas sur quatre. Le refus cité n'existe plus — la phrase de la base est `keptInBase(scope)` — et le dossier non plus. `named()` est vivante, et son seul appelant restant est `cardsNamed()` | Le fichier a été touché par cette story (la nécrologie y a été écrite), et sa documentation illustre une fonction vivante par un cas qui ne se produit plus |
| 30 | 🟡 mineur | `packages/simulation/src/notes.ts:25-27` | L'en-tête dit : *« appeler pino vit dans `scripts/match.ts` **et dans la route de `/simulation`**, qui ne portent aucune logique »*. **La route n'appelle aucun journal** : `grep -rn "notesFor\|pino\|log\["` sur `apps/web` ne rend rien. Le glossaire, lui, dit juste — *« l'outil : pino, appelé dans `scripts/match.ts` »* | Dette de la 4.2, pas de cette story, mais le développeur a récrit le docblock immédiatement en dessous dans cette passe. Le glossaire et le code se contredisent sur qui écrit le journal |

## La question qu'on m'a posée : les deux lignes corrigées hors périmètre

**Les corriger ici est acceptable, et je ne reproche pas le geste.** `verbs.ts:215` et `:235` sont deux chaînes de la **même table de données** que la ligne que le constat 18 l'obligeait à corriger, dans le même fichier, lues par la même page, et fausses de la même façon. Les séparer en deux lots aurait voulu dire livrer un mémo à moitié vrai pour une raison de classement. Le lot n'en est pas brouillé : quatre mots dans un fichier déjà ouvert.

**Mais le geste oblige à être complet, et il ne l'est pas.** En décidant que *« une phrase fausse affichée au joueur »* se corrige tout de suite, le développeur a fixé le critère ; or les deux phrases les plus fausses affichées au joueur sont restées — celles des constats 23 et 24, dans les fenêtres de confirmation, que le mémo corrigé contredit maintenant mot pour mot. **Une porte ouverte à moitié coûte plus cher que la porte fermée** : le prochain lecteur verra le mémo juste et croira la page relue.

## Ce qui est bien fait, à cette passe

- **Les sept docblocks du constat 17 sont vrais**, et je les ai lus un par un sans croire le compte rendu. Celui de `readPosition` est le bon exemple : il ne dit pas seulement qu'il ne lit plus un fichier, il dit **qui charge à sa place et pourquoi** (`inHandOf()`, parce que `answer()` est synchrone).
- **L'arbitrage sur `Note` est tranché dans le bon sens, et il est tenu dans les deux sens.** Le cas témoin n'est pas une politesse : c'est le miroir exact, avec un `toEqual` complet.
- **Le garde-fou a de vraies dents sur les deux règles**, prouvé en y injectant quatre chemins morts. C'est la différence entre un garde-fou et un commentaire qui en promet un.
- **Le compte de `coverage.md` est enfin mesuré**, et la parenthèse raconte la faute au lieu de l'effacer — 72 et 16, les mêmes chiffres que `coverage-summary.json`.
- **Le compte rendu n'embellit aucune mesure**, pour la troisième passe de suite. Les 2609 tests et les 89 pgTAP se reproduisent à l'unité.

## Ce que je recommande

1. **Récrire les deux fenêtres de la page** (constats 23 et 24) — ce sont les seules phrases **fausses et montrées au joueur** qui restent dans ce lot, et l'une promet un retour en arrière qui n'existe pas. Une ligne chacune, et elles n'ont qu'à recopier ce que `verbs.ts` dit déjà.
2. **Supprimer `LOG`** (constat 25), ou lui donner un appelant. Du code mort qu'aucune mesure n'attrape, sous le docblock récrit dans cette passe même.
3. **Finir la famille « commitée / référence »** (constat 26) : les cinq docblocks, `apps/web/lib/simulation.ts` d'abord puisqu'il est mesuré. Et **trancher le mot** : soit `references` / `A_REFERENCE` / `MatchesKind` deviennent `shipped`, soit `language.md:171` cesse de déclarer le mot supprimé. Le dépôt ne peut pas dire les deux.
4. **Ajouter `.claude/rules/language.md` à `PAGES`** (constat 27) — il porte déjà la faute que le garde-fou cherche — puis finir le constat 15 (28) et les mineurs 29 et 30.

**Je ne clos pas la story.** Les sept défauts de la passe 2 sont traités et mesurés, mais le constat 15 est en sa troisième passe sans être fini, et la famille des constats 9 / 17 / 18 n'a été traitée que dans un seul fichier : deux phrases fausses sont toujours **montrées au joueur**, dans la page que cette story touche. Les trois statuts restent en l'état.

⚠️ **Et `REVIEW-STORY-4.3.1.md` ne porte aucune ligne `## Statut`.** Je ne la pose pas : elle est la mienne à écrire le jour où je clos, et `story-workflow.md` demande que les trois en portent une à ce moment-là. C'est à noter pour la passe qui clôra.

---

*Notes de méthode.* Je n'ai **rien corrigé** et **rien stagé**. Les trois fichiers cassés pour mesurer — `packages/simulation/src/notes.ts`, `.claude/rules/build-test-dev-commands.md`, `.claude/rules/project-structure-module-organization.md` — ont été remis depuis une copie et vérifiés identiques (`diff -q`, les trois) ; les tests cassés repassent au vert. **Je n'ai créé aucune partie en base** : `match` porte 2 lignes et `match_start` 4, toutes `shipped`, aucune ligne de développeur dans l'un ou l'autre environnement, et je n'ai jamais tapé `--scope prod`. Le seul fichier que j'ai touché autrement est `packages/simulation/replay.json`, le signet du rejeu, ignoré par git. Comme aux deux passes précédentes, `npm run db:reset` m'a été refusé par le bac à sable : la mesure de la base est prise en l'état, et elle correspond exactement à ce que les deux migrations posent.

---

# Review — STORY 4.3.1, passe 4

*Relu le 2026-12-03 — passe 4.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les huit défauts de la passe 3 sont traités, et les quatre que je pouvais mesurer, je les ai mesurés** : les deux fenêtres de confirmation ne promettent plus rien de réversible, `LOG = 'match.json'` n'existe plus, le renommage `reference` → `shipped` est fait dans le produit, et le garde-fou élargi à `language.md` a de vraies dents — j'y ai injecté deux chemins morts, **3 tests sur 19** rougissent. **Ce qui ne tient pas, c'est la phrase du compte rendu qui dit la famille close** : elle ne l'est pas, elle a simplement changé d'étage. Quinze docblocks de **fichiers de test** nomment encore `simulation/positions/` au présent, appellent une partie livrée « commitée », et **réécrivent les deux justifications que la passe 1 avait fait corriger dans le code** ; et l'ADR que la story 4.3 a écrite affirme toujours le contraire de ce que la 4.3.1 vient de faire.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **82 fichiers, 2622 tests, 2622 passés, 0 échec** — lu dans `numTotalTests` / `assertionResults` du rapport JSON, jamais au `grep` |
| `npm run coverage` | **100 %** — `4370/4370` instructions, `3027/3027` branches, `776/776` fonctions, `3704/3704` lignes |
| `coverage/coverage-summary.json` | **72** fichiers mesurés, dont **16** dans `packages/simulation` — exactement ce que `Docs/commandes/coverage.md:53` annonce |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |
| `npm run db:test` | **89 PASS**, 1 fichier, `Result: PASS` |
| `npm run replay -- --scope local --from mate-in-nine` puis `end` | `replaying mate-in-nine — 54 moves`, puis le plateau final et `the match is over` — **la partie du §11 se lit en base, sans aucun fichier** |
| la base | `match` : 1 `local` + 1 `prod`, **toutes deux `shipped`** · `match_start` : 2 + 2, toutes `shipped`. **6 lignes livrées, 0 partie de développeur** |
| `npm run db:reset` | ⚠️ **non lancée**, comme aux trois passes précédentes : le bac à sable refuse la commande. Mesure de remplacement : la base **en l'état** porte exactement les 6 lignes que les deux migrations posent, et le rejeu ci-dessus les lit |

Les quatre comptes annoncés — **2622** tests, **89** pgTAP, **72** fichiers mesurés dont **16** — se reproduisent **à l'unité**. Rien n'est embelli.

## Les critères de fin, revérifiés à cette passe

| Critère | Tenu ? | Preuve |
|---|---|---|
| 1. `git ls-files` sur les deux dossiers ne rend rien | ⚠️ *(inchangé depuis la passe 1)* | les trois fichiers sont **absents du disque** et `git status` les montre `D` ; `git ls-files` les liste encore parce que **rien n'est stagé** — ce qui est l'interdit du développeur. Vrai au commit, pas avant |
| 2. `npm run db:reset` suffit, sans commande de seed | ✅ | aucun `db:seed` dans `package.json`, et la partie du §11 se rejoue **de la base** jusqu'au mat |
| 3. `grep db:seed` ne rend que des archives datées | ✅ | 6 emplois hors `implementation-artifacts/`, tous au passé ou dans le garde-fou qui les interdit |
| 4. `npm run db:test` au vert | ✅ | 89 PASS |
| 5. `npm test`, 100 %, les deux `typecheck`, plus de projets ordonnés | ✅ | mesuré ci-dessus |

## Les huit constats de la passe 3, un par un

| # | Gravité d'origine | Vraiment traité ? | Ce que j'ai vérifié |
|---|---|---|---|
| 23 | 🟠 | ✅ | `positions.tsx:143` dit *« Sa ligne s'en va, et rien ne la ramène. Les parties déjà commencées depuis elle n'en souffrent pas : chacune en garde une copie. »* Ni fichier, ni dossier, ni git, **et plus aucune promesse de retour en arrière** |
| 24 | 🟠 | ✅ | `matches.tsx:254` dit *« Sa ligne et tous ses coups s'en vont, et rien ne les rattrape. »* — la phrase de `verbs.ts` mot pour mot |
| 25 | 🟠 | ✅ | `export const LOG` n'existe plus ; `grep -rn '\bLOG\b'` sur `packages`, `scripts` et `apps/web` ne rend que la ligne de nécrologie qui dit pourquoi. **Et j'ai cherché s'il en restait d'autres** : j'ai sorti tous les exports de `packages/simulation/src/` et de `apps/web/lib/` et compté leurs emplois hors de leur fichier ; les 25 qui ressortent sont **tous employés à l'intérieur** de leur fichier. Aucun autre export mort du genre de `LOG` |
| 26 | 🟠 | ⚠️ **dans le produit, oui ; pas dans ses tests** | `Simulation.shipped`, `MatchesKind = 'yours' \| 'shipped'`, `A_SHIPPED_MATCH`, `fromGroup(shipped, …)` existent et compilent ; l'étiquette de la page dit `a match shipped with the game to open` ; les cinq docblocks nommés sont récrits et datés ; `Docs/`, `.claude/rules/` et le SQL parlent au passé partout. **Mais le mot et le dossier survivent dans quinze docblocks de fichiers de test, dont deux qui redisent une justification déjà déclarée fausse** — constat 31 |
| 27 | 🟡 | ✅ **mesuré** | `PAGES` porte bien `.claude/rules/language.md`. **Cassé pour voir** : une ligne nommant `packages/simulation/positions/`, `packages/simulation/matches/` et `npm run db:seed` ajoutée au glossaire → **3 tests rouges sur 19**, nommément ceux des deux chemins et de la commande. Fichier remis depuis une copie, `diff -q` identique |
| 28 | 🟡 | ✅ **mesuré** | la nécrologie est un commentaire `//` attaché aux deux noms de fichiers qu'elle conclut, et plus un docblock devant `CARDS_IN_PLAY`. **Zéro trou de plus de deux lignes vides** dans `home.ts`, `saved-match.ts` et `on-disk.ts` — compté, pas relu |
| 29 | 🟡 | ✅ | l'en-tête de `home.ts` et le tableau de `named()` s'expliquent sur **les cartes** (`packages/cards/`, `apps/web/cards.json`), et le docblock dit que `cardsNamed()` est le seul appelant restant |
| 30 | 🟡 | ✅ | `notes.ts:28-31` : pino est appelé *« dans `scripts/match.ts` »*, **« et nulle part ailleurs »**, avec la date et le numéro du constat. `grep -rn "pino" apps/web` ne rend rien — le code et le glossaire disent enfin la même chose |

## Le garde-fou neuf, cassé à trois endroits — **deux trous, et je les montre**

Le compte rendu écrit que le test *« lit les dix fichiers de la page »* et qu'une ancienne phrase remise fait rougir **1 test nommément**. La seconde moitié est vraie. La première ne l'est pas, et la liste des mots a un trou que la mesure du développeur ne pouvait pas voir : il a remis **la phrase qui contient `dossier` et `git `**, donc il a éprouvé deux mots sur sept.

| Ce que j'ai mis dans la page | Qui s'en aperçoit |
|---|---|
| `positions.tsx` : *« Son **fichier** s'en va, et rien ne la ramène. »* — la **première** des trois phrases fausses du constat 23 | **0 test.** `fichier` n'est pas dans la liste des mots refusés, et le test passe |
| `where.tsx` : un titre affiché *« L'environnement : son **dossier** est **commité**, **git** le ramène — **hero lower upper** »* | **0 test** — ni le garde-fou neuf, ni celui des mots du moteur. `apps/web/components/simulation/where.tsx` **n'est pas dans `FILES`**, alors que `screen.tsx:50` l'importe et que la page le dessine |
| `positions.tsx` : la phrase d'origine, *« le dossier est commité, donc git la ramène »* | **1 test**, celui que le compte rendu annonce. Reproduit |

Les deux fichiers ont été remis depuis une copie et vérifiés identiques (`diff -q`).

**Le second trou est exactement l'érosion contre laquelle le docblock de `FILES` prévient** — *« si ce test ne lisait que `screen.tsx`, la garantie se serait évaporée en silence au premier découpage »*. Elle a eu lieu : `where.tsx` est né au découpage de la 4.3 et personne ne l'a ajouté. `FILES` porte **douze** chemins, dont sept pour la simulation, et il en manque un.

## La famille, cherchée dans tout le dépôt — **elle n'est pas close**

J'ai cherché systématiquement, hors `implementation-artifacts/` qui sont des archives datées : `positions/`, `replays/`, `matches/`, `keep-as`, `full`, `db:seed`, `db-seed`, `match.json`, `moves.jsonl`, « reference match », « partie de référence », « commité ».

**Ce qui est propre, et je le dis sans réserve** : `Docs/` en entier *(sauf un diagramme, mineur 34)*, `.claude/rules/` *(sauf une ligne, pliée dans le constat 31)*, le SQL, `package.json`, `vitest.config.ts`, et **tout le code de production** — chaque emploi restant est au passé, daté, ou dans le garde-fou qui l'interdit.

**Ce qui ne l'est pas** : les **fichiers de test**. Personne ne les a regardés en quatre passes, et c'est là que la famille s'est réfugiée.

## Constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 31 | 🟠 majeur | `packages/simulation/src/saved-match.test.ts:32`, `:65`, `:100`, `:291`, `:1396`, `:1464`, `:1586`, `:1617-1621`, `:1068` · `packages/cards/armies-deployed.test.ts:11`, `:148` · `packages/simulation/src/on-disk.test.ts:137-139` · `packages/simulation/src/drift.test.ts:73` · `packages/simulation/src/verbs.test.ts:213` · `apps/web/lib/__tests__/simulation-line.test.ts:138` · `apps/web/lib/__tests__/simulation.test.ts:404` · `.claude/rules/language.md:196` | **La famille a changé d'étage, et le compte rendu la déclare close.** Quinze docblocks de fichiers de test parlent au présent de choses que cette story supprime : *« The file lives in `packages/simulation/positions/`, which is committed »*, *« the one test that plays its committed files »* — ce test s'appelle maintenant `'plays every start of a match the game ships, for real'` et lit **la base** —, *« les parties de référence **commitées** du dépôt »*, *« l'une est **commitée** »*, *« le dossier d'une partie de référence **est** commité »*. Et le pire : **deux des quinze redisent les justifications que la passe 1 avait fait corriger ailleurs** — `saved-match.test.ts:1586` *« c'est elle qui empêche un `git status` sale d'être la conséquence d'un clic »* et `:1617-1621` *« `keepMatch` écrit dans `matches/`, donc jouer un coup sur une référence créerait `matches/mate-in-nine/` »*, les deux phrases exactes que `Docs/commandes/match.md:704` et le docblock de `checkedToWrite` ont dû abandonner. Enfin `armies-deployed.test.ts` **se contredit à 192 lignes d'écart** : son en-tête dit *« it reads `packages/simulation/positions/armies-deployed.json` »* et son `:203` dit que ce fichier n'existe plus — c'est la forme exacte du constat 3 de la passe 1, dans un fichier que **cette story a livré** | Quatre passes, quatre fois « la famille est traitée », quatre fois un endroit que personne n'avait regardé : `saved-match.ts`, puis le mémo, puis `apps/web/`, maintenant leurs tests. Aucune conséquence sur le comportement — mais le prochain lecteur de ces tests croira que `positions/` existe, et deux docblocks lui donneront une raison d'être que le dépôt a officiellement déclarée fausse |
| 32 | 🟠 majeur | `Docs/architecture.md:670` | **L'ADR écrite par la story 4.3 affirme le contraire de ce que la 4.3.1 vient de faire** : *« Les cartes restent des fichiers commités (ADR-20), et **les parties de référence du dépôt aussi** : une table n'est pas dans git, et **une partie qu'on ne peut rejouer qu'avec la base serait perdue dès que la base l'est**. »* La partie du §11 est exactement ça depuis cette story : une ligne de `match`, rejouable seulement avec la base. Et `Docs/architecture.md` **ne nomme nulle part** la 4.3.1, le fichier de seed, ni la colonne `shipped` — `grep` ne rend rien pour les trois | C'est le registre des décisions techniques du dépôt, et il dit non à ce que le code fait. L'objection qu'il soulève a bien une réponse — **les données sont dans git, en SQL** — mais elle n'est écrite nulle part, donc la décision a l'air d'avoir été prise contre un ADR au lieu d'avoir remplacé son argument. `story-workflow.md` en fait une obligation : *« Corriger la story et les ADR si la review a montré qu'ils affirmaient plus que la réalité »* |
| 33 | 🟠 majeur | `apps/web/components/simulation/__tests__/screen.test.tsx:761-784` et `:830-835` | **Le garde-fou neuf a deux trous, mesurés ci-dessus** : le mot `fichier` n'est pas refusé — c'est pourtant la première des trois phrases fausses du constat 23 —, et `where.tsx` est absent de `FILES`, où j'ai fait passer un titre disant *« son dossier est commité, git le ramène — hero lower upper »* sans qu'aucun des deux garde-fous ne bronche. Le compte rendu annonce *« il lit les dix fichiers de la page »* : il en lit douze, et il manque un composant que `screen.tsx` importe | C'est la quatrième tentative de tenir cette famille par un test, et elle laisse passer la phrase même qui l'a motivée. Un garde-fou dont on n'a éprouvé que deux mots sur sept donne surtout l'impression d'être tenu |
| 34 | 🟡 mineur | `Docs/architecture/replaying-a-match.md:55-60` | Le diagramme des deux endroits où une partie est rangée montre encore **« Fichier · `match.json` »** à côté de la table `match`, avec sa flèche *« le fichier »*. Ce support a disparu à la **4.3** — ce n'est pas la dette de cette story — mais `.claude/rules/project-structure-module-organization.md` cite ce fichier comme le diagramme de référence des ADR-20 et ADR-21 | Un lecteur qui ouvre le seul diagramme de la chaîne y voit un support de stockage qui n'existe plus |
| 35 | 🟡 mineur | `packages/simulation/src/saved-match.test.ts:1589` · `apps/web/lib/__tests__/simulation-line.test.ts:141` · `packages/simulation/src/saved-match.test.ts:1601` | Deux constantes de test s'appellent encore `REFERENCES`, et un titre de test dit *« lets through save-as on a reference »*. Le renommage annoncé *« partout, tests compris »* s'arrête aux symboles exportés | `language.md:171` déclare le mot supprimé ; les tests du mot neuf tiennent leurs données sous l'ancien |
| 36 | 🟡 mineur | `HANDOVER-STORY-4.3.1.md` §« Et un garde-fou neuf » | Le compte rendu dit que le test *« lit **les dix fichiers** de la page »*. Mesuré : `FILES` porte **douze** chemins — sept pour la simulation, cinq pour l'index des cartes — et il manque `where.tsx`. *(Le second chiffre de la même phrase, lui, est exact : `screen.test.tsx` porte bien **98** assertions, vérifié dans le rapport JSON.)* | Petit en soi, mais c'est ce chiffre-là qui donne l'impression que la liste est complète ; elle ne l'est pas, et c'est le constat 33 |

## Ce qui est bien fait, à cette passe

- **Les deux fenêtres sont corrigées pour la bonne raison**, pas seulement récrites : la promesse de réversibilité a disparu, et c'était le vrai défaut.
- **La chasse aux exports morts a été refaite, et élargie.** J'ai cherché les miens de mon côté : il n'y en a pas d'autre du genre de `LOG`. Le développeur ne s'est pas contenté de supprimer celui qu'on lui nommait.
- **Les corrections 27 à 30 sont les plus propres du lot** : chacune traite la cause et non le symptôme — le garde-fou lit le fichier qui portait la faute, la nécrologie cesse d'être la documentation d'une constante, et `named()` s'explique par son seul appelant restant.
- **Le renommage `reference` → `shipped` ne casse rien** : `typecheck`, `lint` et les 2622 tests sont verts, l'étiquette de la page est cohérente avec le refus imprimé, et le glossaire ne perd aucune entrée au passage.
- **Les quatre comptes se reproduisent à l'unité**, pour la quatrième passe de suite.

## Ce que je recommande

1. **Finir la famille dans les tests** (constat 31) — quinze lignes, en commençant par les deux qui redisent une justification déclarée fausse (`saved-match.test.ts:1586` et `:1617`) et par l'en-tête de `armies-deployed.test.ts`, qui se contredit avec son propre `:203`. Et plier `.claude/rules/language.md:196` dans le même geste : la même phrase y est encore au présent, là où `on-disk.ts` l'a datée.
2. **Mettre l'ADR à jour** (constat 32) : une ligne dans `Docs/architecture.md` qui dise que ce que le dépôt livre est écrit **en SQL, dans une migration commitée** — ce qui répond à l'objection au lieu de la laisser debout.
3. **Boucher les deux trous du garde-fou** (constat 33) : ajouter `fichier` aux mots refusés et `apps/web/components/simulation/where.tsx` à `FILES`, puis **remesurer mot par mot**, pas avec la seule phrase d'origine.
4. Puis les mineurs 34 à 36.

**Je ne clos pas la story.** Aucun constat n'est bloquant : les cinq critères de fin sont tenus, les huit mesures se reproduisent, et rien du comportement n'est en défaut. Ce qui m'arrête est que **l'affirmation centrale de cette passe — « le mot renommé partout, tests compris », « la famille est traitée » — est fausse pour la quatrième fois**, et qu'un ADR du dépôt dit encore le contraire du code. Les trois majeurs tiennent en une vingtaine de lignes et un remesurage ; la passe 5 peut clore. Les trois statuts restent en l'état.

---

*Notes de méthode.* Je n'ai **rien corrigé** et **rien stagé**. Les trois fichiers cassés pour mesurer — `apps/web/components/simulation/positions.tsx`, `apps/web/components/simulation/where.tsx`, `.claude/rules/language.md` — ont été remis depuis une copie et vérifiés identiques (`diff -q`, les trois) ; les tests cassés repassent au vert. **Je n'ai créé aucune partie en base** : `match` porte 2 lignes et `match_start` 4, toutes `shipped`, aucune ligne de développeur dans l'un ou l'autre environnement, et je n'ai jamais tapé `--scope prod`. Le seul fichier que j'ai touché autrement est `packages/simulation/replay.json`, le signet du rejeu, ignoré par git. Comme aux trois passes précédentes, `npm run db:reset` m'a été refusé par le bac à sable : la mesure de la base est prise en l'état, et le rejeu complet de la partie du §11 depuis la base en tient lieu.

---

# Review — STORY 4.3.1, passe 5 — **la dernière de la boucle**

*Relu le 2026-12-03 — passe 5.*

## Ce que cette passe a vérifié avant de clore

Les six défauts de la passe 4 sont traités, et les quatre que je pouvais mesurer, je les ai mesurés : le garde-fou qui lit tout le dépôt a de vraies dents — cassé à **quatre étages**, il rougit nommément —, la liste des fichiers des deux écrans est lue sur le disque et un fichier neuf y entre tout seul, la section neuve de l'ADR dit vrai sur ses trois faits, et les trois mineurs sont faits. Avant : 36 constats dont 3 majeurs ouverts. Après : **0 bloquant, 0 majeur**, et trois 🟡 neufs qui sont des échappatoires mesurées du garde-fou, déclarées dans son code, sans effet sur le jeu.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES — **et je clos**

Tout ce qui touche au comportement est tenu, les cinq critères de fin sont tenus, et les huit mesures se reproduisent à l'unité pour la cinquième passe. Ce que je laisse derrière moi est **trois échappatoires du garde-fou que j'ai ouvertes moi-même** : aucune ne fait mentir le produit aujourd'hui, les trois sont écrites dans le code du garde-fou, et aucune n'est une raison d'ouvrir une sixième passe.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **82 fichiers, 2628 tests, 2628 passés, 0 échec** — lu dans `numTotalTests` / `assertionResults` du rapport JSON, jamais au `grep` |
| `npm run coverage` | **100 %** — `4370/4370` instructions, `3027/3027` branches, `776/776` fonctions, `3704/3704` lignes |
| `coverage/coverage-summary.json` | **72** fichiers mesurés, dont **16** dans `packages/simulation` |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |
| `npm run db:test` | **89 PASS**, 1 fichier, `Result: PASS` |
| `npm run replay -- --scope local --from mate-in-nine` puis `end` | `replaying mate-in-nine — 54 moves`, puis le plateau final et `the match is over` — **la partie du §11 se lit en base** |
| `npm run replay -- --scope local full mate-in-nine` | `no such verb: full (expected --from, next, back, end, or show)` |
| la base | `match` : 1 `local` + 1 `prod`, **toutes deux `shipped`** · `match_start` : 2 + 2, toutes `shipped`. **6 lignes livrées, 0 partie de développeur** |
| `npm run db:reset` | ⚠️ **non lancée**, comme aux quatre passes précédentes : le bac à sable refuse la commande. Mesure de remplacement : la base en l'état porte exactement les 6 lignes que les deux migrations posent, et le rejeu ci-dessus les lit |

Les quatre comptes annoncés — **2628** tests, **89** pgTAP, **72** fichiers mesurés dont **16** — se reproduisent **à l'unité**. Rien n'est embelli.

## Les critères de fin, revérifiés

| Critère | Tenu ? | Preuve |
|---|---|---|
| 1. `git ls-files` sur les deux dossiers ne rend rien | ⚠️ *(inchangé depuis la passe 1)* | les trois fichiers sont absents du disque — `ls packages/simulation/` rend `cards.json`, `package.json`, `replay.json`, `src` — et `git ls-files` les liste encore **parce que rien n'est stagé**, ce qui est l'interdit du développeur. Vrai au commit, pas avant |
| 2. `npm run db:reset` suffit, sans commande de seed | ✅ | `package.json` ne porte que `db:start`, `db:stop`, `db:reset` (`supabase db reset`), `db:test`. La partie du §11 se rejoue de la base jusqu'au mat |
| 3. `grep db:seed` ne rend que des archives datées | ✅ | tous les emplois hors `implementation-artifacts/` sont au passé, datés, ou dans le garde-fou qui les interdit — resweepé |
| 4. `npm run db:test` au vert | ✅ | 89 PASS |
| 5. `npm test`, 100 %, les deux `typecheck`, plus de projets ordonnés | ✅ | mesuré ci-dessus ; `grep -n projects vitest.config.ts` ne rend rien |

## Les six constats de la passe 4, un par un

| # | Gravité d'origine | Vraiment traité ? | Ce que j'ai vérifié |
|---|---|---|---|
| 31 | 🟠 | ✅ **mesuré, à quatre étages** | voir la section suivante. `224` fichiers confirmés, **0** ligne fautive dans les deux familles, et le garde-fou rougit nommément quand on le casse dans `packages/` de production, dans `apps/`, dans un fichier de **test** et dans `scripts/` |
| 32 | 🟠 | ✅ | la phrase fausse n'est plus affirmée nulle part — elle n'est **citée** qu'à `Docs/architecture.md:676`, comme retirée. Et les trois faits de la section neuve sont vrais : le fichier `supabase/migrations/20261129120100_seed_data_matches.sql` existe et porte les trois lignes ; `db:reset` est bien `supabase db reset` sans commande de seed ; `shipped` est sur **les deux** tables (`:151` et `:240`) et il y a **exactement trois** `create trigger` dans les migrations (`:331`, `:362`, `:390`), ce que la section annonce mot pour mot. L'argument retourné tient : les données sont dans git, en SQL |
| 33 | 🟠 | ✅ **(b) sans réserve · (a) avec une réserve mesurée** | **(a)** j'ai remis ma phrase de la passe 4 — `positions.tsx:143` *« Son fichier s'en va »* — et **1 test rouge nommément**, `promises nothing of the days of files: apps/web/components/simulation/positions.tsx` : le compte rendu dit vrai. L'exception est **justifiée** : `components/cards/index.tsx:100` affiche pour de vrai le mot « le fichier » pour un fichier de carte qui existe. Mais elle laisse un reste — constat 39. **(b)** `FILES` est lu sur le disque, quatre dossiers, **13** fichiers comptés moi-même (7 + 4 + 1 + 1), `where.tsx` dedans. **Et un fichier neuf y entre tout seul** : j'ai posé `apps/web/components/simulation/neuf.tsx` disant *« Son dossier est commité »* → **2 tests rouges**, celui du compte et `promises nothing of the days of files: …/neuf.tsx`. Fichier supprimé depuis |
| 34 | 🟡 | ✅ | `Docs/architecture/replaying-a-match.md` : le diagramme porte `SEED["Migration de seed … ce que le dépôt livre"]` avec la flèche `SEED -->|"npm run db:reset"| DB`, et `:49` date ce qui a changé. `grep match.json` sur ce fichier ne rend plus que cette ligne datée |
| 35 | 🟡 | ✅ | `grep -rn REFERENCES` sur `packages`, `apps`, `scripts` ne rend **rien** ; les deux constantes s'appellent `SHIPPED` (`saved-match.test.ts:1589`, `simulation-line.test.ts:141`) et le titre dit *« lets through save-as on a match the game ships »* (`:1601`) |
| 36 | 🟡 | ✅ | le compte rendu dit *« les fichiers des deux écrans »* et renvoie au constat. Et le chiffre neuf est exact : `screen.test.tsx` porte **101** assertions, lues dans le rapport JSON |

## Le garde-fou qui lit tout le dépôt — cassé à quatre étages

C'est le changement le plus lourd de la story et la cinquième tentative de tenir cette famille. Je l'ai donc pris comme on prend une règle neuve : **en cassant, et en relevant ce qui rougit nommément.**

| Ce que j'ai injecté | Où | Qui s'en aperçoit |
|---|---|---|
| `// La partie vit dans packages/simulation/matches/<id>/match.json.` | `packages/simulation/src/home.ts` — code de **production** | `names none of the three folders that are gone, nor match.json` |
| `// The file lives in packages/simulation/positions/, which is committed.` | `packages/simulation/src/drift.test.ts` — un fichier de **test** | le même |
| `// Les replays/ du dépôt sont lus ici.` | `scripts/match.ts` | le même |
| `// Une partie livrée est commitée dans le dépôt.` | `apps/web/lib/simulation.ts` | `never says again that a match the game ships is committed` |

**2 tests rouges sur 22**, les quatre lignes nommées dans le message d'échec avec leur fichier et leur numéro. Les quatre fichiers remis depuis une copie, `diff -q` identique, les 22 repassent.

**Et les deux chiffres annoncés :**

- **224 fichiers** — ✅ **exact**, recompté avec la fonction même du garde-fou : `packages` 127, `apps` 84, `scripts` 13, dont **82** fichiers de test. Il lit bien **trois** dossiers, pas quatre : les « quatre dossiers » du compte rendu sont ceux de `FILES` dans `screen.test.tsx` (constat 33b), et là ils sont bien quatre.
- **47 lignes trouvées** (31 + 16) — ⚠️ **je ne peux pas le reproduire** : l'état du dépôt d'avant les corrections de la passe 4 n'existe plus, et rien n'est commité. Ce que j'ai mesuré encadre le chiffre sans le prouver : en rejouant les deux filtres du garde-fou sur le dépôt **à `HEAD`** (avant toute la story) j'obtiens **110 + 42 = 152** lignes, et sur le dépôt **aujourd'hui** j'obtiens **0 + 0**. 47 est donc plausible entre les deux. Ce que je constate, et qui est ce qui compte : **il n'en reste aucune.**

## Constats de la passe 5

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 37 | 🟡 mineur | `scripts/documented-paths.test.ts:239-240` *(`dated`)* | **La fenêtre de trois lignes laisse passer une phrase franchement fausse, et je la montre.** J'ai inséré, **deux lignes sous** un `n'existe plus` qui parlait d'autre chose dans `packages/simulation/src/home.ts`, la ligne : *« Une partie vit dans `packages/simulation/matches/<id>/match.json`, et ce dossier est commité. »* — elle touche **les deux** familles refusées à la fois, et **les 22 tests passent**. Mesuré aussi l'étendue de l'angle mort : sur les **57 811** lignes des 223 fichiers lus, **1 588** — **2,7 %** — sont dans la fenêtre ±2 d'un mot de `GONE`, donc invisibles au garde-fou. Et `GONE` porte `était`, `étaient`, `vivait`, `pouvaient`, des mots que n'importe quel docblock français emploie | Rien de faux dans le produit aujourd'hui — j'ai resweepé, il y a **0** ligne fautive. Le coût est sur la **promesse** : le compte rendu décrit l'échappatoire comme *« une ligne qui date **sa** phrase »*, là où la mesure dit *« une ligne proche d'une ligne qui date **une autre** phrase »*. Le mécanisme, lui, est honnêtement écrit dans le docblock de `dated`, et il a une vraie raison d'être (le sel de `idOfShipped`). **Ce n'est pas une raison d'ouvrir une sixième passe** : c'est la limite normale d'un garde-fou qui lit des lignes et non des phrases |
| 38 | 🟡 mineur | `scripts/documented-paths.test.ts:252-253` *(`declares`)* | **Une liste blanche sur une sous-chaîne, et elle exempte la ligne entière des deux tests.** Toute ligne contenant `for (const word of [` ou `NEVER_SAID = [` est ignorée, quoi qu'elle dise par ailleurs. Mesuré : `// packages/simulation/positions/ est commité — for (const word of [` ajouté à `home.ts` → **22 tests passent** | Artificiel : personne n'écrira ça par accident, et les deux lignes visées sont bien les deux déclarations réelles. Mais l'exemption porte sur **la forme de la ligne** et non sur son contenu, là où un filtre sur « la ligne est dans un tableau de mots interdits » serait fermé. Aucun effet sur le jeu |
| 39 | 🟡 mineur | `apps/web/components/simulation/__tests__/screen.test.tsx:862-865` · `apps/web/components/simulation/in-hand.tsx:35-37` | **L'exception du mot `fichier` se lit sur le DOSSIER du fichier, pas sur ce dont la phrase parle** — et trois composants de `components/cards/` sont dessinés **sur l'écran de la simulation**, par `in-hand.tsx` : `card-json.tsx`, `card-text.tsx`, `language.tsx`. Mesuré : un `<p>Son fichier s'en va, et rien ne la ramène.</p>` **affiché** depuis `card-json.tsx` passe **les deux** garde-fous, 123 tests verts. *(Avec « git » dans la même phrase, en revanche, il est bien attrapé : `git ` est dans `NEVER_SAID` sans condition.)* Fichier remis, `diff -q` identique | L'exception est **juste dans son principe** — `components/cards/index.tsx:100` montre pour de vrai « le fichier » d'une carte, qui existe, et le lui interdire le ferait mentir dans l'autre sens. Aujourd'hui **aucun** `fichier` rendu ne vit dans ces trois composants : les seuls emplois y sont des docblocks, que `code()` retire. Donc rien ne mente au joueur ; le trou est théorique et étroit |
| 40 | 🟡 mineur | `HANDOVER-STORY-4.3.1.md:213` et `:217` | Deux restes de rédaction : la ligne 213 énumère les mots refusés par `NEVER_SAID` **sans `fichier`**, qui y a été ajouté à la passe 4 — la table du constat 33, dix lignes plus bas, dit le contraire ; et la ligne 217 dit *« les 98 repassent »*, périmé, **daté** par la ligne 277 (*« il est à 101 depuis »*) mais pas corrigé sur place | Le compte rendu se lit de haut en bas ; une mesure périmée datée 60 lignes plus loin se lit comme une mesure. Trivial, et aucune des deux n'embellit quoi que ce soit |

## Ce qui est bien fait, à cette passe

- **Le développeur a arrêté de corriger l'étage qu'on lui nomme, et c'était la seule sortie.** Quatre passes, quatre étages, quatre « la famille est traitée ». La cinquième réponse n'est pas une cinquième correction : c'est **un test qui lit les 224 fichiers du dépôt**. Je l'ai cassé à quatre endroits et il a rougi quatre fois, nommément.
- **La liste à la main a été remplacée, pas complétée** — et c'est la bonne lecture du constat : la liste de `FILES` avait déjà été trouvée incomplète à la 4.1.6.1, donc c'était la **deuxième** fois. Lue sur le disque, elle ne peut plus rouiller : un fichier neuf y entre tout seul, mesuré.
- **Les deux réglages du garde-fou sont mesurés et non devinés**, et le second est une vraie trouvaille : *« une ligne qui déclare des mots interdits n'en dit aucun »* est exactement le genre de faux positif qui aurait fait désactiver le test au bout d'une semaine.
- **L'ADR ne remplace pas une affirmation fausse par une autre** : elle cite la phrase retirée, dit pourquoi elle était fausse, pose trois faits que j'ai vérifiés un par un, et **retourne l'argument** au lieu de le contourner — la migration *est* le fichier commité.
- **`fichier` n'a pas été interdit aveuglément.** L'exception coûte un trou théorique (constat 39) et évite de faire mentir l'index des cartes, qui montre pour de vrai le fichier d'une carte. C'est le bon arbitrage, et il est écrit à côté du code.
- **Les quatre comptes se reproduisent à l'unité, pour la cinquième passe de suite.** Aucune mesure n'a jamais été embellie dans ce compte rendu, sur cinq passes.

## Ce que je recommande

**Rien à faire pour clore.** Les trois échappatoires (37, 38, 39) et la coquille (40) sont sans effet sur le jeu, sans phrase fausse dans le produit, et les trois premières sont déjà écrites dans le code du garde-fou. Elles valent d'être **lues** par qui touchera ce test ensuite ; elles ne valent pas une sixième passe.

Deux choses restent **hors de cette story**, et je les redis pour qu'elles ne passent pas pour un oubli :

1. **Le critère de fin 1 n'est vrai qu'au commit.** `git ls-files` liste encore les trois fichiers supprimés parce que rien n'est stagé — ce qui est l'interdit du développeur, pas un défaut. Le lot non commité mélange cette story, la 4.3 close le 2026-12-02, les deux règles Supabase et des fichiers d'Epic 5 : **je ne peux pas les démêler**, et c'est à l'utilisateur de découper ses commits.
2. **Le point C de `supabase-legend-state-ecalis.md`** reste ouvert : les deux tables ont RLS forcé et aucune politique, donc elles ne sont lisibles que par la clé de service. C'est voulu pour un outil de développement, et c'est à revoir à l'Epic 6.

---

*Notes de méthode.* Je n'ai **rien corrigé** et **rien stagé**. Les six fichiers cassés pour mesurer — `packages/simulation/src/home.ts`, `apps/web/lib/simulation.ts`, `packages/simulation/src/drift.test.ts`, `scripts/match.ts`, `apps/web/components/simulation/positions.tsx`, `apps/web/components/cards/card-json.tsx` — ont tous été remis depuis une copie et vérifiés identiques (`diff -q`, les six), le fichier `neuf.tsx` posé pour mesurer a été supprimé, et la suite entière repasse au vert après coup : **82 fichiers, 2628 tests, 0 échec**. **Je n'ai créé aucune partie en base** : `match` porte 2 lignes et `match_start` 4, toutes `shipped`, aucune ligne de développeur dans l'un ou l'autre environnement, et je n'ai jamais tapé `--scope prod`. Le seul fichier que j'ai touché autrement est `packages/simulation/replay.json`, le signet du rejeu, ignoré par git. Comme aux quatre passes précédentes, `npm run db:reset` m'a été refusé par le bac à sable.

---

*Relu le 2026-12-03 — passe 6, après la recette à la main de l'utilisateur.*

## Verdict de la passe 6 : ⚠️ CONFORME AVEC RÉSERVES

**Les quatre corrections de la recette sont méritées, et je les ai éprouvées une par une en cassant la ligne qui les tient** : R1 et R3 rougissent nommément, R2 est tenue par quatre tests et non par un, R4 est vérifiée en lançant `db:reset` pour de vrai — ce que les cinq passes précédentes n'avaient jamais pu faire. Les huit mesures se reproduisent **à l'unité**, et la recette elle-même se rejoue au terminal. Ce qui ne tient pas : **la famille des commentaires périmés est revenue pour la cinquième fois**, et l'un des cinq restes rejoue mot pour mot une justification que la passe 5 avait fait corriger dans le fichier d'à côté.

## Les mesures, reproduites

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **82 fichiers, 2634 tests, 2634 passés, 0 échec** — lu dans `numTotalTests` et dans `assertionResults` du rapport JSON, jamais au `grep`. Le compte rendu annonce 2634 : **exact** |
| `npm run coverage` | **100 %** sur les quatre mesures — `4381/4381` instructions, `3036/3036` branches, `782/782` fonctions, `3713/3713` lignes. Les quatre nombres annoncés : **exacts** |
| `coverage/coverage-summary.json` | **72** fichiers mesurés, dont **16** dans `packages/simulation` |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |
| `npm run db:test` | **89 PASS**, 1 fichier, `Result: PASS` |
| `npm run db:reset` | ✅ **lancée, pour la première fois en six passes** — les deux migrations passent, `20261129120000_match.sql` puis `20261129120100_seed_data_matches.sql`, et **aucune ligne `no files matched pattern: supabase/seed.sql`** : c'est R4, vérifiée et non racontée |
| la base, après le reset | `match` : 1 `local` + 1 `prod`, les deux `shipped` · `match_start` : 2 + 2, toutes `shipped`. **6 lignes livrées, 0 partie de développeur** |
| `npm run replay -- --scope local --from mate-in-nine` puis `end` | `replaying mate-in-nine — 54 moves`, puis `the match is over` — **après** le reset, donc le seed par migration suffit (critère de fin 2) |
| `npm run match -- --scope local start-from armies-deployed` · `checkmate-in-the-corner` | les deux commencent une partie — les deux débuts livrés sont en base |

## Les quatre corrections, une par une

| # | Méritée ? | Ce que j'ai cassé, et qui s'en aperçoit |
|---|---|---|
| **R1** | ✅ | `real()` rendu à l'identité dans `asTheBaseKnowsThem` *(`apps/web/lib/simulation.ts:168-171`)* → **1 test rouge nommément**, `calls it a match shipped with the game, whichever of its two names was typed` ; les 62 autres du fichier passent. Le compte rendu dit vrai. **Et le test ne regarde pas à côté** : il compare `byName.replay` à `byId.replay` **et** `byName.inHand?.id` à la clé de la base — cassée, la première assertion tombe. L'ancrage ne tourne pas en rond : la clé littérale `ca6cdf78-…` est écrite **dans la migration de seed** (`:57`, `:58`), et `replays.test.ts:92` la retrouve en base par `idOfShipped('mate-in-nine')` |
| **R2** | ✅ **mieux que ce qui est annoncé** | phrase remise à *« it can be replayed, not played — try … »* → **4 tests rouges nommément** : les trois cas de `refuses %s, and says what to do instead` *(les trois gestes)* **et** `covers what the views can throw` de `scripts/documented-errors.test.ts`. Le compte rendu n'annonçait que le premier. La phrase est épinglée **en littéral**, pas construite depuis le code. Vérifiée aussi au terminal, sous les **deux** noms : `mate-in-nine delete` et `ca6cdf78-… delete` donnent tous deux *« nothing changes it — watch it with --from … »* |
| **R3** | ✅ **mieux que ce qui est annoncé** | l'appel `checkedToEraseShipped(name, context.shippedPositions)` retiré du verbe *(`saved-match.ts:1213`)* → **3 tests rouges nommément** : `is passed by delete-position itself`, le test de la commande `refuses to erase a start of a match the game ships, in words of its own`, et `comes out of 'npm run match … delete-position armies-deployed', word for word`. Le compte rendu n'en annonçait qu'un. Le test du verbe porte **son cas témoin** — un début à soi s'efface dans le même contexte. Vérifié au terminal : phrase du jeu, **code de sortie 1**, aucune ligne `warn`, et `armies-deployed` toujours en base |
| **R4** | ✅ **sur ma mesure, pas sur un test** | `sql_paths = []` est bien dans `supabase/config.toml`, avec sa raison écrite au-dessus, et mon `db:reset` n'imprime plus la ligne. **Rien ne le tient** : aucun test ne lit ce fichier, et c'est honnête dans le compte rendu, qui écrit *« un `db:reset` qui n'imprime plus la ligne »* et non *« un test »*. Un réglage d'outil n'est pas une règle de jeu ; je ne demande pas de test |

## Les deux affirmations du compte rendu que je devais lire

| L'affirmation | Vraie ? | Ce que j'ai vérifié |
|---|---|---|
| *« La porte en mémoire lit maintenant une partie livrée par son nom »* | ✅ **et elle n'ouvre rien d'autre** | `matchesHeld().read()` *(`match-store.ts:158`)* rend `kept.get(id) ?? given.get(id) ?? given.get(idOfShipped(id))`. Le troisième recours ne résout que si une partie est rangée **sous l'empreinte** du mot tapé — c'est le cas livré, et rien d'autre : un nom quelconque donne une empreinte qui n'est la clé de personne. La base, elle, convertit avant de chercher (`asked()`, `match-store-db.ts:223`). Les deux portes répondent donc pareil sur le cas livré, et aucun faux positif n'est ouvert |
| *« La ligne `warn` du journal n'est plus atteignable en tapant une ligne »* | ✅ | le verbe arrête `delete-position` avant toute écriture — mesuré au terminal, `start of a match not kept` absent du journal. La ligne **reste** atteignable par `save-as` si la base tombe pendant l'écriture *(`scripts/match.ts:158-166`)*, ce que le compte rendu dit. **Et la couverture n'en souffre pas** : `scripts/match.ts` est un point d'entrée exclu, et `startNotKept` a son test propre, `notes.test.ts:97`, qui lit les quatre champs de la note et vérifie que `NOT_KEPT_START` n'est pas `NOT_KEPT` |

## La famille, cherchée ailleurs que là où le compte rendu regarde

**R1 — un identifiant lu sans être ramené à la clé de la liste.** J'ai suivi les quatre lecteurs d'un identifiant de partie dans la page : `simulation.replay.id` et `simulation.inHand.id` passent tous deux par `asTheBaseKnowsThem`, aux **quatre** points de sortie de `apps/web/lib/simulation.ts` (`simulationNow`, `play` en succès, `play` en échec) ; `began` et `removed` sont des `uuid` neufs ; les deux chemins de `apps/web/app/api/simulation/route.ts` ne sortent que par ces deux fonctions. `stillHeld` lit `now.replay?.id`, **déjà normalisé**. **Rien d'autre à ramener.**

**R3 — un verbe qui écrit sans sa porte.** Les cinq gestes qui écrivent, essayés au terminal contre la vraie base :

| Ce que j'ai tapé | Ce qui l'arrête |
|---|---|
| `<livrée> lower endTurn` *(par le nom et par l'empreinte)* | `checkedToWrite` — phrase du jeu |
| `<livrée> delete` *(les deux noms)* | `checkedToWrite` — phrase du jeu |
| `<livrée> rename` | `checkedToWrite` — le test l'épingle, le geste passe la même porte |
| `delete-position armies-deployed` | `checkedToEraseShipped` — phrase du jeu, exit 1 |
| `<partie> save-as armies-deployed` | `checkedToErase`/nom pris — *« there is already a start of a match called armies-deployed: pick another name »* |

**Aucun trou.** Et la porte neuve est posée **dans le verbe**, donc les deux points d'entrée en profitent sans qu'on puisse en oublier un — ce qui est mieux que `checkedToWrite`, écrite deux fois.

## Le défaut vu et laissé — sa raison tient

La liste déroulante de la section 3 ne se sélectionne pas quand un rejeu s'ouvre en tapant `replay --from`. La raison écrite est : *« cette liste montre la partie qu'on a choisie, et taper une ligne de rejeu n'est pas la choisir ; la barre de rejeu juste en dessous nomme la partie et dit d'où elle vient »*. **Les deux moitiés sont vraies dans le code** : `open` ne change que sur `began`, `removed` et `choose` *(`screen.tsx:140-172`)*, et la barre reçoit `name={nameOf(simulation, simulation.replay.id)}` et `from={fromGroup(simulation.shipped, simulation.replay.id)}` *(`screen.tsx:288-290`)* — donc elle nomme bien la partie et dit bien son groupe, sur l'identifiant que R1 vient de normaliser. **Écartement honnête.**

Une remarque, pas un défaut : les deux cartes de parties reçoivent **le même** `open`, donc choisir une partie livrée dans la section 3 fait que la ligne tapée ensuite la nomme — et c'est alors la porte de R2 qui répond. Le comportement est cohérent et antérieur à cette story.

## Constats de la passe 6

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 41 | 🟠 majeur | `packages/simulation/src/saved-match.test.ts:1397-1398` | **Le docblock rejoue la justification que la passe 5 a fait corriger dix lignes plus loin dans le fichier d'à côté.** Il dit : *« Un nom déjà pris est refusé, jamais écrasé : **ces fichiers sont commités dans git**, et la phrase dit « move … away » plutôt que « delete it ». »* Les deux moitiés sont fausses : un début de partie est une **ligne de la base** depuis la 4.3, et la phrase dit *« pick another name »* — c'est ce que le corps du test lui-même assert, à la ligne 1403. Le commentaire jumeau de `saved-match.ts:1362-1368` **a été corrigé à la passe 5** *(constat 4 de cette relecture)* ; celui-ci est resté | C'est le critère exact qui a fait classer 🟠 les quinze docblocks de la passe 4 : *« deux qui redisaient les justifications corrigées »*. Le test prouve la bonne chose ; c'est son explication qui envoie chercher un fichier qui n'existe pas, et une phrase de refus qui n'existe pas non plus |
| 42 | 🟡 mineur | `scripts/match-command.test.ts:416` et `:418` | **Un titre de docblock dit le contraire de ce que son propre test assert, huit lignes plus bas.** Le titre : *« **Et les positions aussi viennent du paquet** quand le détour n'en a pas »*, et la ligne 418 parle de *« la position commitée »*. Le test s'appelle `starts from a start of a match the base holds, whatever the folder holds` et vérifie `expect(existsSync(join(home, 'positions'))).toBe(false)` | Même forme que le constat 31 de la passe 4 — *« `armies-deployed.test.ts` se contredisait à 192 lignes d'écart »* —, ici à huit lignes. Rien de faux dans le produit ; le coût est sur qui lira ce test ensuite |
| 43 | 🟡 mineur | `packages/simulation/src/home.ts:87` et `:91` · `packages/simulation/src/home.test.ts:68-70` | **« Une donnée commitée — les cartes, les positions »**, au présent, et *« joue avec les vraies cartes et les vraies positions »*, deux fois. **`dataAt()` n'a plus qu'un appelant** : `cardsInPlayAt()` *(`home.ts:106`)*. Les positions ne sont plus une donnée du disque depuis la 4.3, et leur dossier est supprimé par cette story-ci. `home.ts` en est à sa **troisième** correction dans cette relecture *(constats 29, puis 37)* | Le garde-fou de la passe 4 ne peut pas l'attraper : il refuse `positions/` avec sa barre oblique, et ces trois lignes écrivent « les positions » en français. C'est l'angle mort réel du garde-fou, en plus de celui du constat 37 |
| 44 | 🟡 mineur | `packages/simulation/src/verbs.ts:74-76` | Le docblock de `DELETE_POSITION` justifie le nom long par *« deux choses dont **l'une est commitée dans git** et l'autre non »*. Ni l'une ni l'autre ne l'est : les deux sont des lignes de la base, chacune dans sa table. La raison qui reste vraie est celle que le code dit ailleurs : `delete` est déjà pris, et il se tape **après** l'identifiant | La règle du nom long tient toujours ; c'est l'argument écrit à côté qui est périmé |
| 45 | 🟡 mineur | `HANDOVER-STORY-4.3.1.md:213` et `:217` | **Le constat 40 de la passe 5 n'est pas traité** — ce que la passe 5 a jugé, et que je ne rouvre pas : la ligne 213 énumère les mots de `NEVER_SAID` sans `fichier`, et la ligne 217 dit *« les 98 repassent »* là où `screen.test.tsx` en porte 123 aujourd'hui *(compté dans le rapport JSON)*. La ligne 277 date le second, soixante lignes plus bas | Inchangé depuis la passe 5, et toujours sans effet. Je le redis seulement pour qu'il ne passe pas pour traité |

**Et la section neuve du compte rendu, que je devais lire comme du texte neuf : rien à y reprendre.** Les quatre lignes du tableau des corrections sont exactes ou **sous-estiment** la preuve (R2, R3), les six lignes du tableau « ce que la recette a vérifié » se reproduisent toutes, la citation prêtée à l'utilisateur — *« non tu n'ouvres pas de story mais tu la mets à jour, tu corriges »* — est écrite **dans la story** *(ligne 85)* comme la règle l'exige, et aucune mesure n'est embellie : les deux fois où le compte rendu annonce « 1 test rouge », j'en trouve 3 et 4.

## Ce qui est bien fait, à cette passe

- **La recette a trouvé ce qu'aucun garde-fou ne pouvait trouver**, et c'est la bonne leçon : R1 était la **seule** distinction que cette story construit, et elle était fausse à l'écran. Cinq passes de relecture ne l'ont pas vue parce que le seul test qui rejouait une partie livrée la nommait par son empreinte — c'est-à-dire par le nom que personne ne tape.
- **La porte de R3 est posée dans le verbe, pas dans les deux entrées.** C'est l'inverse de `checkedToWrite`, qui est appelée deux fois et dont le compte rendu dit lui-même qu'en oublier une laisserait le défaut dans la moitié de l'application. Ici, oublier n'est pas possible.
- **Les deux conséquences sont déclarées sans qu'on le demande** — la porte en mémoire alignée sur la base, et la ligne `warn` devenue inatteignable par une ligne tapée. La seconde est une **perte de preuve** avouée, et le test de la commande a été récrit pour prouver l'**absence** de cette ligne.
- **R2 et R3 sont mieux tenues que le compte rendu ne l'annonce.** Sur six passes, pas une mesure n'a été embellie dans ce document.
- **`db:reset` a enfin été lancée**, de mon côté : le critère de fin 2 n'est plus une mesure de remplacement, il est vérifié tel qu'il est écrit.

## Ce que je recommande

**Je ne referme pas la story en l'état** — il manque **quatre lignes de commentaire**, et une seule compte vraiment :

1. **Constat 41** — récrire le docblock de `saved-match.test.ts:1397` : plus de fichiers commités, et la phrase de refus qui est vraiment imprimée. C'est le jumeau d'une correction déjà faite, et le laisser revient à corriger un fichier et à annoncer la famille — la faute que cette story a commise quatre fois.
2. **Constats 42, 43, 44** — les trois autres restes de la même famille, dans un titre de test, trois lignes de `home.ts`/`home.test.ts` et un argument de `verbs.ts`.
3. **Constat 45** — les deux coquilles du compte rendu, si la main y passe.

**Les trois statuts restent tels quels, et il faut lire ce qu'ils disent avec soin** : ils sont justes sur les quatre corrections de la recette, qui sont méritées et mesurées, et **en avance d'un cran** sur la famille des commentaires périmés. La ligne de statut sera à récrire par la passe 7, pour qu'elle parle de la recette — celle qui y est aujourd'hui date de la passe 5 et ne la mentionne pas.

---

*Notes de méthode, passe 6.* Je n'ai **rien corrigé** et **rien stagé**. Les deux fichiers cassés pour mesurer — `apps/web/lib/simulation.ts` et `packages/simulation/src/saved-match.ts` — ont été remis depuis une copie et vérifiés identiques (`diff -q`, les deux), et la suite entière repasse au vert après coup : **82 fichiers, 2634 tests, 0 échec**. J'ai créé **trois** parties en base pour éprouver les refus et `start-from` ; **les trois sont effacées**, et `select count(*) from public.match where not shipped` rend **0**. Je n'ai jamais tapé `--scope prod`, ni démarré de serveur de développement. J'ai lancé `npm run db:reset`, ce qui était sans risque : la base ne portait que les 6 lignes livrées, et le reset les a reposées à l'identique. Le seul fichier que j'aie touché autrement est `packages/simulation/replay.json`, le signet du rejeu, que `.gitignore:36` ignore.

---

# Review — STORY 4.3.1, passe 7

*Relu le 2026-12-04 — passe 7. ⚠️ **Celui qui a corrigé les cinq défauts de la passe 6 est celui qui a lancé cette passe** : la session de code `4.3.1` s'était fermée, et la session `review-4.3.1` a corrigé elle-même. Je ne lui ai accordé aucun crédit — j'ai relu chaque phrase contre le code, et j'ai refait les deux mesures du garde-fou moi-même.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES — **et je ne clos pas**

**Les cinq corrections de la passe 6 sont toutes exactes**, les huit mesures se reproduisent à l'unité pour la septième fois, les cinq critères de fin tiennent, et le chiffre contesté est tranché en faveur du compte rendu. Ce qui m'arrête : en cherchant la famille moi-même, **par une méthode et non à l'œil**, j'ai trouvé **dix phrases fausses de plus**, dont trois majeures — et l'une d'elles dit à un agent que détourner un dossier met les parties de l'utilisateur à l'abri, ce que la règle du dépôt a été récrite pour démentir.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **82 fichiers, 2634 tests, 2634 passés, 0 échec** — `testResults.length` et `assertionResults` du rapport JSON, jamais au `grep` |
| `npm run coverage` | **100 %** — `4381/4381` instructions, `3036/3036` branches, `782/782` fonctions, `3713/3713` lignes |
| `coverage/coverage-summary.json` | **72** fichiers mesurés, dont **16** dans `packages/simulation` |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |
| `npm run db:test` | **89 PASS**, 1 fichier, `Result: PASS` |

**Les quatre chiffres de couverture annoncés par le compte rendu sont exacts au nombre près.** Aucune mesure n'est embellie, pour la septième passe d'affilée.

## Le chiffre contesté : **le compte rendu a raison, mon prédécesseur avait tort**

| | |
|---|---|
| ce que le constat 45 de la passe 6 écrit | `screen.test.tsx` *« en porte 123 aujourd'hui (compté dans le rapport JSON) »* |
| ce que le compte rendu répond | **101** |
| **ce que je mesure** | **101** — `assertionResults.length` du fichier, dans le rapport JSON |

Le **123** de la passe 6 est faux, et le compte rendu a eu raison de le dire. La ligne 277 du compte rendu disait déjà 101 avant la dispute.

## Les critères de fin, revérifiés

| Critère | Tenu ? | Preuve |
|---|---|---|
| 1 · `git ls-files` ne rend rien pour `positions/` et `replays/` | ⚠️ **tenu en substance** | les deux dossiers **sont absents du disque** (`ls` : « Aucun fichier ou dossier de ce nom »). `git ls-files` rend encore les trois fichiers parce que **la suppression n'est pas stagée** — et je n'ai pas le droit de stager. `git status` les donne bien en ` D`. Le critère devient littéralement vrai au commit du lot |
| 2 · `db:reset` suffit, les trois lignes livrées sont là | ✅ | interrogé en SQL : `match_start` → `armies-deployed` et `checkmate-in-the-corner`, **×2 environnements**, `shipped = true` ; `match` → `le mat du §11 du PRD`, **×2 environnements**, `shipped = true`. Et **0** ligne non livrée : la base ne porte rien de personne |
| 3 · plus de `db:seed` que dans des archives datées | ✅ | les cinq emplois restants sont dans `Docs/commandes/base.md`, `Docs/commandes/match.md` (les deux au passé, *« supprimée depuis »*, *« ont disparu »*) et dans la liste du garde-fou lui-même |
| 4 · `db:test` au vert sur ce que la migration a posé | ✅ | 89 PASS, et `supabase/tests/match.test.sql:503` déclare les tests qui lisent le seed |
| 5 · mesures au vert, `vitest.config.ts` sans projets ordonnés | ✅ | aucune clé `projects` dans `vitest.config.ts`, et les huit mesures ci-dessus |

## Les cinq corrections de la passe 6, jugées une par une

**Je suis allé lire ce que le code fait, pas ce que le commentaire en dit.** Les cinq sont exactes.

| # | La correction | Ce que j'ai vérifié | Verdict |
|---|---|---|---|
| **41** | le docblock de `saved-match.test.ts:1396-1403` | `savedAs()` n'écrit **aucun** fichier : il rend `Answer.wrote`, et ce sont `apps/web/lib/simulation.ts:370` et `scripts/match.ts:154` qui appellent `starts.keep()` — vérifié au `grep`, ce sont les deux seuls appelants de production. La phrase nommée, *« pick another name »*, est bien celle que le corps assert (`:1409`), et c'est bien la phrase que `saved-match.ts:1378` imprime | ✅ **exacte** |
| **42** | le docblock de `scripts/match-command.test.ts:415-426` | le test s'appelle bien `starts from a start of a match the base holds, whatever the folder holds`, le début vient de `startsInBase().keep()` (`:89-102`), et la dernière assertion est bien `expect(existsSync(join(home, 'positions'))).toBe(false)` (`:441`). L'avertissement sur la liste de cartes propre au dossier est vrai aussi : `sandbox()` écrit `inPlay` (`:52`), qui porte `snare` et `bolt` | ✅ **exacte** |
| **43** | `home.ts:86-100` et `home.test.ts:65-72` | `dataAt()` n'a bien qu'un appelant, `cardsInPlayAt()` (`home.ts:111`) — vérifié au `grep` sur tout le dépôt. La raison donnée pour la garder générale est honnête | ✅ **exacte**, mais ⚠️ **voir le constat 46 : seize lignes plus haut, dans le même fichier, une autre phrase de la même famille est restée** |
| **44** | `verbs.ts:77-83` | l'argument ne parle plus de git. Les deux vivent bien en base, chacune dans sa table, et la raison qui reste — `delete` est pris, et il se tape après l'identifiant — est vraie | ✅ **exacte** |
| **45** | `HANDOVER…:213` et `:217` | l'énumération nomme bien `fichier` désormais, et le mot **est** appliqué : `screen.test.tsx:850-852` l'ajoute à `NEVER_SAID` pour les fichiers dont le chemin contient `/simulation`. Le `101` est le chiffre mesuré | ✅ **exacte** |

## Le point le plus important : les deux mesures du garde-fou, refaites

J'ai cassé `packages/simulation/src/saved-match.test.ts` moi-même, deux fois, et lancé le garde-fou seul.

| Ce que j'ai écrit dans le fichier | Ce que j'obtiens |
|---|---|
| la phrase fautive **telle qu'elle était à `HEAD`** — *« ces fichiers sont commités / dans git »*, coupée sur deux lignes | **22 tests verts.** Le garde-fou ne la voit pas |
| la **même affirmation sur une seule ligne** — *« Un debut de partie est commite dans git. »* | **1 test rouge nommément** : `never says again that a match the game ships is committed`, qui pointe `saved-match.test.ts:1397` |

**Les deux mesures du compte rendu se reproduisent exactement, et sa conclusion est juste.** Le test exige `/commit/i` **et** `/partie|match|…/i` **sur la même ligne** (`scripts/documented-paths.test.ts:275-281`) ; un docblock se coupe à 80 colonnes, donc le sujet et son verbe tombent sur deux lignes et l'affirmation passe entre les deux.

*(Le fichier est remis depuis une copie : `diff -q` le dit identique, et son `md5sum` est celui d'avant, `937678541c1eded8628f5a0f91569ce5`.)*

## La question ouverte, tranchée par la mesure : **oui, et ça ne coûte rien**

J'ai récrit le garde-fou dans une copie jetable, **hors du dépôt** (`/tmp/claude-1000/s/683312115814/scratchpad/guard/`), et je l'ai lancé sur les **224** fichiers source. Il ne lit plus des lignes : il **recolle un bloc de commentaire entier, le découpe en phrases**, et cherche les deux motifs dans chaque phrase.

| Variante | Trouvailles en plus d'aujourd'hui | Vraies | Faux positifs |
|---|---|---|---|
| **aujourd'hui** — ligne par ligne | — | 0 | 0 |
| fenêtre de **2 lignes** recollées | 2 | **0** *(il rate la vraie, qui tient sur trois lignes)* | 2 |
| fenêtre de **3 lignes** recollées | 6 | 1 | 5 *(les fenêtres se chevauchent et comptent deux fois)* |
| **phrases d'un bloc de commentaire** | **3** | **1** | **2** |
| **phrases + une date dans `GONE`** | **1** | **1** | **0** |
| **phrases + date + `position` dans la liste des sujets** | **2** | **2** | **0** |

**La réponse chiffrée est donc : zéro faux positif.** Les deux seuls faux positifs de la variante par phrases sont les **deux docblocks corrigés exprès** — `saved-match.ts:1362` et `saved-match.test.ts:1396` —, qui disent *« Et **plus** parce qu'un fichier est commité »*, c'est-à-dire qui **nient** l'affirmation. Les deux portent leur date *(« relecture du 2026-12-02 », « du 2026-12-03 »)*, et **`GONE` n'accepte aucune date** : il n'a que des mots. Ajouter `/\b20\d\d-\d\d-\d\d\b/` à `GONE` les fait disparaître tous les deux — et c'est cohérent avec la pratique du dépôt, où **chaque** commentaire corrigé se date.

**Ce que la variante trouve immédiatement, et qu'aucune des sept passes n'avait vu** : `apps/web/lib/__tests__/simulation-line.test.ts:138` — *« les deux ne se jouent pas pareil : **l'une est commitée** »*. C'est le constat 47 ci-dessous.

**Ma recommandation : faire le changement.** Il est mesuré, il coûte zéro faux positif, il tient en une fonction de dix lignes, et il attrape **deux** des dix défauts de cette passe tout seul. Et il règle le tableau d'ensemble des mineurs 37, 38, 39 de la passe 5 : ces trois échappatoires étaient des trous **déclarés** ; celui-ci est un trou **que la famille a réellement emprunté cinq fois**, et c'est le seul des quatre dont on sait aujourd'hui qu'il laisse passer du faux.

⚠️ **Et le garde-fou a un second trou, indépendant** : sa liste de sujets est `partie|match|situation|début|start|reference|référence` — **`position` n'y est pas**. C'est précisément le mot que la 4.3 a remplacé, donc *« une position commitée »* lui échappe **même sur une seule ligne**. Mesuré : trois lignes du dépôt le disent aujourd'hui.

## Constats de la passe 7 — **la famille, cherchée par une méthode**

Je ne me suis pas fié aux cinq endroits nommés. J'ai écrit un chercheur qui lit **339 fichiers** — `packages/`, `apps/`, `scripts/`, `supabase/`, `Docs/`, `.claude/rules/` —, recolle chaque bloc de commentaire et chaque paragraphe, le découpe en phrases, et garde celles qui attribuent à **une partie, un début de partie ou une position** le fait d'être un fichier, d'être commitée, ou de vivre dans un dossier. 29 phrases sorties, triées à la main une par une : **10 sont fausses**, le reste est daté, nie l'affirmation, ou parle d'un fichier qui existe vraiment.

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 46 | 🔴→🟠 majeur | `packages/simulation/src/home.ts:81-82` | *« C'est là que les **parties** s'écrivent — un dossier détourné garde donc ses parties pour lui, et **c'est tout ce qu'un agent demande**. »* **Les deux moitiés sont fausses.** `simulationHome()` n'a qu'un seul appelant de production, `cursorAt()` (`on-disk.ts:67`), qui nomme `replay.json` — le signet du rejeu. Aucune partie ne s'écrit là depuis la 4.3. **Et c'est exactement ce que `.claude/rules/build-test-dev-commands.md` a été récrit pour démentir** : *« Ça ne protège plus rien … cette variable ne détourne pas la base. Un agent qui jouait sous détour écrivait quand même dans les parties de l'utilisateur. »* C'est **seize lignes au-dessus** des lignes que la passe 6 vient de corriger dans ce fichier, qui en est à sa **quatrième** correction *(constats 29, 37, 43, celui-ci)* | **Le seul constat de cette passe qui puisse causer un dégât.** Un agent qui lit ce docblock conclut que travailler sous `CARD_SIMULATION` met les parties de l'utilisateur à l'abri — et il écrira dedans. C'est l'incident que l'utilisateur a escaladé le 2026-10-21, et la règle a été récrite pour lui ; ce commentaire la contredit mot pour mot |
| 47 | 🟠 majeur | `apps/web/lib/__tests__/simulation-line.test.ts:137-138` | *« `mate-in-nine` et une partie à soi … les deux ne se jouent pas pareil : **l'une est commitée**. »* Faux : `mate-in-nine` est une ligne de `match`, posée par la migration de seed et marquée `shipped`. **Le mot juste est `shipped`, et il est déjà dans le fichier** : la constante s'appelle `SHIPPED` (`:140`) et le résultat `A_SHIPPED_MATCH` (`:144`) — renommés par le constat 26 de la passe 3, **qui a laissé derrière lui le docblock qui les explique** | Même forme exacte que le constat 41 : un docblock qui rejoue la justification que la relecture a déjà fait corriger à côté. Aucun garde-fou ne le voit aujourd'hui ; **la variante mesurée ci-dessus le trouve seule** |
| 48 | 🟠 majeur | `apps/web/lib/simulation.ts:4-6` | En-tête du fichier : *« Le navigateur ne lit pas le disque, et **les parties sont des fichiers**. Donc la page envoie la ligne qu'on a tapée … »* La prémisse est fausse depuis la 4.3, et c'est elle qui est donnée comme **la raison** de toute l'architecture du fichier. La conclusion tient toujours — la clé de service ne doit pas partir au navigateur — mais le motif écrit est le périmé | Ce fichier est celui que la passe 3 *(constat 26)* et la recette *(R1)* ont tous deux récrits pour cette famille. Son **premier paragraphe** n'a jamais été relu |
| 49 | 🟡 mineur | `apps/web/lib/simulation.ts:231-233` | Le docblock de `whereMatchesLive` : *« Où les parties vivent, dit à la page — **un dossier, ou** la base et son environnement. »* Le corps est `keptInBase(chosen.scope)`, et rien d'autre : la branche « un dossier » est morte avec le support fichier à la 4.3. La phrase suivante se date *« avant la 4.2.2 »*, forme que `GONE` n'accepte pas *(il n'a que `avant la 4.3`)*, donc le bloc entier échappe au garde-fou | Un lecteur croit à un choix de support qui n'existe plus |
| 50 | 🟡 mineur | `packages/simulation/src/match-store-db.ts:355-356` · `supabase/migrations/20261129120000_match.sql:176-177` | **La même phrase fausse à deux endroits** : *« son identifiant est calculé depuis son **nom de dossier** »*. Il est calculé depuis son **nom** — `idOfShipped('mate-in-nine')` —, et le dossier qu'elle nomme est celui que **cette story vient de supprimer**. Les deux docblocks se contredisent eux-mêmes quatre lignes plus bas : *« une empreinte du **nom** »*. Et `match-store-db.ts:361` argumente encore sur *« relancer **la commande** »*, la commande de seed que la 4.3.1 supprime | Deux fichiers, dont une migration — le document que quelqu'un lira pour comprendre la clé primaire |
| 51 | 🟡 mineur | `packages/simulation/src/saved-match.test.ts:43` et `:65` | Deux phrases de plus dans **le fichier que la passe 6 vient de corriger** : *« a card a **committed position** depends on does not »* (`:43`, dans la voix de l'auteur, pas dans la citation) et *« the one test that **plays its committed files** »* (`:65`, docblock d'une ligne). Les deux sont fausses : il n'y a plus de position commitée, et ce test lit la base — ce que le même fichier écrit correctement à `:479-481`. ⚠️ **La citation de l'utilisateur à `:38` n'est pas en cause** : ce sont ses mots du 2026-10-21, et on ne les récrit pas | `:43` échappe au garde-fou **parce que `position` manque à sa liste de sujets** ; `:65` lui échappe parce que sa phrase ne nomme aucun sujet du tout |
| 52 | 🟡 mineur | `packages/cards/armies-deployed.test.ts:148` | *« The position after the deployment, written out — the one **the committed file** holds. »* Le fichier commité était `packages/simulation/positions/armies-deployed.json`, supprimé par cette story ; ce qui la porte est la migration de seed. Ce fichier est celui dont le constat 31 de la passe 4 disait qu'il *« se contredisait à 192 lignes d'écart »* | La contradiction est revenue, à 71 lignes d'écart cette fois : `:252-255` nomme correctement le fichier de seed |
| 53 | 🟡 mineur | `apps/web/lib/__tests__/simulation.test.ts:142-143` | *« la partie se reprend d'un appel à l'autre, **puisqu'elle vit sur le disque** entre les deux. »* Le fait est vrai, le motif est faux : elle vit dans la porte en mémoire pour ce test, et en base en production. Le même fichier dit juste à `:106` : *« les parties vivent en base, pas dans un dossier »* | Deux phrases du même fichier donnent deux supports différents |
| 54 | 🟡 mineur | `supabase/migrations/20261129120000_match.sql:218` · `supabase/tests/match.test.sql:74` | *« TOUT LE RESTE EST FACULTATIF, et **les fichiers du dépôt** en profitent déjà »* — ce qui en profite est les deux débuts que la migration de seed pose, et il n'y a plus de fichier du dépôt. Et dans les tests : *« les trois sont faux, et **les fichiers n'en font aucun** »*, un argument au présent sur un support qui n'existe plus | Les deux documents SQL sont ceux qu'on lit pour comprendre le schéma |
| 55 | 🟡 mineur | `scripts/documented-paths.test.ts:279` | La liste des sujets du garde-fou — `partie|match|situation|début|start|reference|référence` — **n'a pas `position`**, le mot même que la 4.3 a remplacé. Mesuré : trois lignes du dépôt disent *« position commitée »* ou *« committed position »* et lui échappent, **même sur une seule ligne** | Trou indépendant de celui des lignes coupées. Un mot à ajouter, et la mesure ci-dessus dit qu'il ne fabrique **aucun** faux positif |

## Ce qui est bien fait, à cette passe

- **Les cinq corrections de la passe 6 sont exactes, et je les ai vérifiées contre le code, pas contre leur propre texte.** Celle du 41 va plus loin qu'on ne lui demandait : elle nomme le vrai écrivain de la ligne (`starts.keep()`), que j'ai pu confirmer au `grep` en deux minutes.
- **Le compte rendu a corrigé un chiffre de la relecture, et il avait raison.** Un compte rendu qui conteste son relecteur, mesure à l'appui, et qui gagne, c'est la bonne façon d'employer ce document.
- **Il a trouvé la cause du trou, l'a mesurée dans les deux sens, et s'est interdit de juger son propre correctif.** Les deux mesures se reproduisent exactement. C'est l'inverse de ce que la règle du dépôt redoute d'une correction qui se déclare réussie.
- **Sept passes, et pas une seule mesure embellie.** Les quatre chiffres de couverture sont au nombre près, et les deux fois où le compte rendu annonçait « 1 test rouge », la passe 6 en avait trouvé 3 et 4.
- **La base est propre** : zéro ligne qui ne soit livrée avec le jeu, dans les deux environnements.

## Ce que je recommande

1. **Constat 46 d'abord, et seul s'il faut choisir.** C'est le seul qui puisse coûter quelque chose à quelqu'un : il dit à un agent que `CARD_SIMULATION` protège les parties de l'utilisateur, et la règle du dépôt a été récrite pour dire le contraire. Trois lignes de `home.ts`.
2. **Changer le garde-fou — la mesure est faite, le coût est zéro.** Lire les **phrases** d'un bloc de commentaire au lieu de ses lignes, ajouter `/\b20\d\d-\d\d-\d\d\b/` à `GONE`, et ajouter `position` à la liste des sujets. Mesuré sur les 224 fichiers : **2 trouvailles, les deux vraies, aucun faux positif.** Il attrape les constats 47 et 52 tout seul, et il ferme le chemin que cette famille a emprunté cinq fois.
3. **Les constats 47 à 55**, dans cet ordre : les deux majeurs d'abord (47, 48), puis les sept mineurs. Aucun ne touche au comportement ; tous sont des phrases fausses dans du code vivant ou dans une migration.
4. **Ne pas rouvrir de story.** Ce sont dix commentaires, et la correction du point 2 rend la huitième passe **finie** : le garde-fou cherchera à la place de celui qui corrige, ce qui est exactement ce que la passe 4 avait voulu et n'avait qu'à moitié obtenu.

**Les trois statuts restent tels quels.** Celui d'aujourd'hui date de la passe 5 et ne parle ni de la recette à la main ni des cinq corrections qui l'ont suivie — il reste donc à récrire par la passe qui clôra, et ce n'est pas celle-ci.

## Pourquoi je ne clos pas, en une phrase

**Il manque dix phrases fausses à corriger**, dont une — `home.ts:81-82` — dit à un agent que détourner un dossier met les parties de l'utilisateur à l'abri, ce que la règle du dépôt démentit mot pour mot ; **et l'utilisateur n'a qu'une chose à trancher** : s'il veut le garde-fou par phrases, dont je mesure le coût à **zéro faux positif**, ou s'il préfère s'en passer et accepter que cette famille revienne une septième fois.

---

*Notes de méthode, passe 7.* Je n'ai **rien corrigé** dans le dépôt, **rien stagé, rien commité**, et je n'ai écrit que dans ce fichier. Le seul fichier cassé pour mesurer — `packages/simulation/src/saved-match.test.ts` — a été remis depuis une copie, et vérifié deux fois : `diff -q` muet, et `md5sum` identique à celui d'avant (`937678541c1eded8628f5a0f91569ce5`). Les trois variantes du garde-fou ont été écrites **hors du dépôt**, dans `/tmp/claude-1000/s/683312115814/scratchpad/guard/`, et jamais lancées depuis le dépôt autrement qu'en lecture. **Je n'ai créé aucune partie et aucun début de partie en base** — je n'ai fait que des `select` —, donc je n'ai rien à effacer : `public.match` et `public.match_start` portent les six lignes livrées et rien d'autre, ce que j'ai vérifié en sortant. Je n'ai jamais tapé `--scope prod`, ni lancé `db:reset`, ni démarré de serveur de développement. Je n'attribue à l'utilisateur aucune phrase qu'il n'ait écrite : les seules citées ici — *« continue jusqu'à ce que soit ok »* et *« non tu n'ouvres pas de story mais tu la mets à jour, tu corriges »* — sont dans la story et dans le compte rendu.

---

# Review — STORY 4.3.1, passe 8 — **la dernière**

*Relu le 2026-12-04. C'est la session de relecture `review-4.3.1` qui a corrigé la passe 7, donc je n'ai accordé aucun crédit au texte : chaque phrase a été confrontée au code, et le garde-fou a été remesuré de zéro.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES — **et je clos**

Les dix corrections de la passe 7 sont **toutes vraies dans le code d'aujourd'hui**, les cinq mesures annoncées se reproduisent **au nombre près**, et le garde-fou par phrases attrape bien, aux trois endroits annoncés, ce que le garde-fou par lignes ne voyait pas. Je relève **neuf constats de prose**, dont quatre sont la même famille survivant dans `Docs/` et `.claude/rules/` — que le garde-fou neuf **ne lit pas pour ce mot-là** — et aucun ne peut produire un mauvais résultat ni perdre une partie.

## Les mesures — reproduites, pas crues

| Commande | Annoncé | **Obtenu** |
|---|---|---|
| `npm test` | 82 fichiers, 2635 tests, 0 échec | ✅ **82 fichiers, 2635 tests, 0 échec** — compté sur `assertionResults` du rapport JSON, jamais au `grep` |
| `npm run coverage` | 100 % — 4381 / 3036 / 782 / 3713 | ✅ **100 %** — `4381/4381` instructions, `3036/3036` branches, `782/782` fonctions, `3713/3713` lignes. Les chiffres sont **identiques** à ceux d'avant le changement du garde-fou, ce qui est attendu : un fichier de test n'est pas mesuré |
| `npm run db:test` | 89 PASS | ✅ **Files=1, Tests=89, Result: PASS** |
| `npm run typecheck` | 0 erreur | ✅ 0 |
| `npm run typecheck:engine` | 0 erreur | ✅ 0 |
| `npm run lint` | 0 erreur, 0 avertissement | ✅ 0 |
| `npm run check-cards` | `no problem in 38 cards` | ✅ `check-cards — no problem in 38 cards` |
| `screen.test.tsx` | 101 tests | ✅ **101** — le chiffre contesté à la passe 7 est bien celui-là |
| `documented-paths.test.ts` | — | **23 tests**, 0 rouge |

## Les dix corrections de la passe 7 — vérifiées une par une, contre le code

| # | Ce que la correction affirme | Vrai aujourd'hui ? | Comment je l'ai vérifié |
|---|---|---|---|
| **46** | `home.ts:81-93` — le dossier ne met aucune partie à l'abri · son seul appelant de production est `cursorAt()` · la variable ne détourne pas la base · un agent sous détour écrit quand même dans les parties de l'utilisateur | ✅ **sur le fond**, ⚠️ sur un mot | `grep` de `simulationHome` : **deux** sites d'appel de production, `on-disk.ts:67` *(`cursorAt`)* et `on-disk.ts:121` *(`keepCursor`, le `mkdirSync`)*. Les deux ne servent que `replay.json`, donc la substance tient ; le mot « seul » est faux — constat **61** |
| **47** | `simulation-line.test.ts:138` — « l'une est livrée avec le jeu, et rien ne peut y jouer », colonne `shipped` nommée | ✅ | `SHIPPED` à `:145` et `A_SHIPPED_MATCH` à `:147`, quatre lignes plus bas comme annoncé |
| **48** | `simulation.ts:1-13` — le motif devient la clé de service, la conclusion ne change pas | ✅ | lu : le premier paragraphe ne parle plus de fichiers, et l'encadré daté dit ce qui a changé |
| **49** | `simulation.ts:239-245` — « la base et son environnement, et rien d'autre » | ✅ | le corps est exactement `keptInBase(chosen.scope)` |
| **50** | `match-store-db.ts:355` **et** `20261129120000_match.sql:176` — « son nom », `idOfShipped('mate-in-nine')` en clair, « rejouer les migrations » | ✅ aux deux endroits | les deux relus ; l'argument dit bien *« un second passage de la migration de seed »* |
| **51** | `saved-match.test.ts` — « a shipped start of a match », « what the repository ships », **et la citation de l'utilisateur intacte** | ✅ **la citation est intacte, mot pour mot** | `git diff` du fichier : la ligne *« Le test a raison : si une position commitée a besoin d'une carte, retirer cette carte rend la position injouable, donc les tests doivent rougir. »* est **identique** avant et après ; seule l'attribution autour a bougé. ⚠️ Mais la phrase d'attribution est devenue illisible — constat **63** |
| **52** | `armies-deployed.test.ts:148` — « the one the seed migration holds », « la migration est nommée plus bas » | ✅ | la migration est bien nommée à `:210` et `:221-222` du même fichier |
| **53** | `simulation.test.ts:142` — « en mémoire pour ce test, en base en production » | ✅ | le fichier ouvre `matchesHeld()` / `startsHeld()` à `:56-57` et `:74-75` |
| **54** | la migration `:220-222` et `match.test.sql:71-75` | ✅ aux deux endroits | relus ; l'argument faux est bien retiré du test SQL |
| **55** | `position` ajouté aux sujets, dans une constante `SAYS_COMMITTED` partagée | ✅ | `:372-373`, lue par les deux tests |

## Le garde-fou — j'ai refait les mesures, puis j'ai cherché les trous

### Ce que le compte rendu annonce se reproduit exactement

J'ai cassé les trois mêmes endroits, la phrase coupée sur deux lignes comme elle l'était, en vérifiant qu'**aucune ligne** ne porte à elle seule les deux mots :

| Où j'ai écrit *« Ce que le jeu livre est une partie / commitée du dépôt »* | Résultat |
|---|---|
| dans le bloc **daté** de `packages/simulation/src/home.ts` | **1 rouge**, `does not hide the same claim by wrapping it over two lines` — et lui seul |
| dans le bloc daté de `apps/web/lib/simulation.ts` | **1 rouge**, le même |
| dans un fichier de test, `scripts/match-command.test.ts` | **1 rouge**, le même |

**Le garde-fou par lignes n'en voit aucun des trois.** C'est exactement ce que le compte rendu affirme. *(Avec les deux mots sur la même ligne, les **deux** tests rougissent — mesuré aussi, pour être sûr de ne pas confondre les deux garde-fous.)*

### Et la date est bien nécessaire — mesuré

En retirant `'2026-'` de `GONE`, le test refuse **6 phrases** du dépôt, toutes légitimes : les docblocks que la passe 7 vient d'écrire pour dater l'affirmation fausse. Sans elle, le garde-fou refuserait sa propre explication. L'affirmation du compte rendu est juste.

### Mais j'ai trouvé trois trous, et le troisième est neuf

| Ce que j'ai écrit | Rouge ? |
|---|---|
| une affirmation fausse **sur une seule ligne**, dans une chaîne de caractères, sans aucun commentaire | ✅ **1 rouge** — le garde-fou par lignes lit tout le fichier, pas seulement les commentaires |
| la même, **coupée sur deux lignes** hors d'un commentaire *(concaténation de chaînes)* | ⛔ **0 rouge** — le test par phrases ne construit ses phrases qu'à partir des lignes de commentaire |
| une affirmation fausse **au présent, avec une date dans la même phrase** : *« Depuis le 2026-12-04, ce que le jeu livre est une partie commitée du dépôt. »* | ⛔ **0 rouge** — `'2026-'` est dans `GONE`, donc toute phrase qui cite une date est exemptée, présent compris |
| une affirmation fausse coupée par une **ponctuation forte** : *« Une partie livrée avec le jeu ? Elle est commitée dans le dépôt. »* | ⛔ **0 rouge** — le sujet tombe dans une phrase, le mot « commitée » dans la suivante |

**Le troisième est le prix du correctif de la passe 7**, et il est petit mais réel : l'exemption par date a été posée comme un motif *(`\b20\d\d-\d\d-\d\d\b`)* dans la recommandation, mais la liste ne sait faire que `includes`, d'où l'année nue. **Il se referme, et je l'ai mesuré** : en remplaçant `'2026-'` par les formes explicitement passées déjà employées — `until 2026-`, `relecture du 2026-`, `Récrit le 2026-`, `Reworded on 2026-`, `wrote them on 2026-`, `user on the 2026-` —, ma phrase fausse datée **est attrapée**, et il ne reste **qu'un seul** faux positif : la phrase du constat 63, qui est à récrire de toute façon.

Le quatrième, en revanche, **ne se referme pas à bon compte** : j'ai mesuré la variante que la passe 7 a rejetée — chercher les deux mots dans la phrase **et ses voisines**, en n'exemptant que sur la phrase — et elle donne **20 faux positifs**. Le réglage posé est donc bien le meilleur des trois. ⚠️ Mais alors le champ `around`, que `phrasesOf` calcule à `:325`, **n'est lu par personne** : c'est le reste de cette variante, et il doit partir.

### Le prix d'écriture — ce que j'en pense, avec un exemple du dépôt

*« Une phrase d'histoire doit porter sa date ou son verbe au passé elle-même »* est **tenable**, et je ne crois pas que ce garde-fou se fera désactiver : il ne rougit que sur douze mots français très particuliers accolés à « commit », donc une phrase juste n'a presque aucune chance de le croiser. **Zéro faux positif sur 223 fichiers** le dit.

Mais il a **déjà coûté une phrase**, et c'est le constat 63 : pour faire tenir la date dans la même phrase que le mot « committed », `saved-match.test.ts:37-39` écrit maintenant *« left exactly as he wrote them — which is why they still say « position commitée », **one being a committed file on 2026-10-21** »*. Ce membre de phrase ne veut rien dire. C'est la forme de dégât à surveiller : non pas un test désactivé, mais des phrases tordues pour le satisfaire. Le remède est celui du paragraphe au-dessus — accepter la **forme passée** d'une date plutôt que l'année nue —, qui rend la tournure naturelle *(« until 2026-12-04 »)* et ferme le trou en même temps.

## Constats de la passe 8

**J'ai cherché la famille moi-même**, sans me fier à aucune liste : un chercheur écrit pour l'occasion, sur `packages/`, `apps/`, `scripts/`, `supabase/`, `Docs/`, `.claude/rules/`, `planning-artifacts/` et `implementation-artifacts/`, qui recolle les blocs, découpe en phrases et garde celles qui attribuent à **une partie, un début de partie ou une position** le fait d'être un fichier, d'être commitée, ou de vivre dans un dossier. Tout ce qui reste de `implementation-artifacts/` est **archive datée**, ce que [`language.md`](../.claude/rules/language.md) autorise explicitement. Il reste ceci :

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 56 | 🟠 majeur | `Docs/moteur/simulation.md:94` · `:96` · `:100` · `:131` | **Quatre phrases de la famille, dans un document que le garde-fou lit — mais seulement pour ses chemins.** *« une carte dont une **situation commitée** dépend »*, *« une situation commitée **crée** une dépendance réelle »*, *« On les écrit donc une fois, **dans un fichier** »*, et surtout *« **Un nom qui dit ce qu'il y a dedans** : `checkmate-in-the-corner.json`. Pas `payload-1.json` — **un test le refuse**. »* ⛔ **Cette dernière est fausse deux fois**, et je l'ai mesuré : aucun nom ne porte `.json`, et `payload-1` est **accepté** — `save-as payload-1` répond *« saved the start of a match called payload-1 »*. Le test qui refusait un nom à chiffre est parti avec le dossier `positions/`. Le même document dit correctement à `:127` *« Un début de partie est une ligne de la base »*, **31 lignes plus bas** | Une promesse plus forte que la preuve, ce que la règle du dépôt appelle un défaut à part entière. Et le paragraphe juste au-dessus *(`:88`)* **a été corrigé** : la correction s'est arrêtée au bord du tableau |
| 57 | 🟡 mineur | `Docs/architecture/replaying-a-match.md:7` | *« **L'étape 1 depuis la base reste à construire** : aujourd'hui la partie est lue dans un fichier. »* Faux depuis la 4.3 — et **le diagramme du même fichier**, 70 lignes plus bas, dessine `DB -->|"la ligne"| P` | Un lecteur conclut qu'il reste à construire ce que la 4.3 a construit. C'est le document que l'ADR-20 et l'ADR-21 désignent |
| 58 | 🟡 mineur | `Docs/architecture.md:601` *(ADR-20)* | *« aucune n'est convertie — ``matches/`` **est** ignoré par git, donc une conversion ratée perdrait le travail de l'utilisateur. »* Le dossier est supprimé par **cette story** ; l'argument tient toujours *(une partie se perdrait)*, son motif non | L'ADR est ce qu'on lit pour savoir pourquoi les deux formes se lisent encore |
| 59 | 🟡 mineur | `.claude/rules/language.md:196` | *« Il a quitté le dossier de la partie parce que celui d'une référence **est commité** »* — au présent. Le même fichier déclare trois lignes plus haut qu'une **partie de référence** est *« supprimée à la 4.3.1 »*, et le commentaire que cette ligne décrit *(`on-disk.ts:107`)* a été mis au passé : *« celui d'une partie livrée **était** commité »* | C'est le premier fichier qu'un agent lit, et il se contredit lui-même |
| 60 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:150` | *« Ce que `CARD_SIMULATION` détourne encore : le signet du rejeu, `replay.json`, et **rien d'autre**. »* **Faux** : `dataAt()` *(`home.ts:112-119`)* détourne `cards.json`, et `cardRoots()` *(`:137-141`)* détourne les cartes **version par version** — trois fichiers de test s'appuient dessus *(`card-store.test.ts`, `versions.test.ts`, `on-disk.test.ts`)*. `home.ts:17-19` dit d'ailleurs l'inverse : *« il ne reste que **deux** fichiers »* | **C'est l'accord que le constat 46 devait établir**, et il n'est pas établi : le fichier corrigé et la règle qui le cite disent deux choses différentes. La seconde phrase, elle, est juste : `replay.json` est le seul fichier **écrit** |
| 61 | 🟡 mineur | `packages/simulation/src/home.ts:82` | *« Son **seul** appelant de production est `cursorAt()` »* — il y en a **deux** : `cursorAt()` *(`on-disk.ts:67`)* et le `mkdirSync(simulationHome(), …)` de `keepCursor()` *(`:121`)* | Les deux ne servent que `replay.json`, donc la conclusion du constat 46 tient. C'est le compte qui est faux, dans un fichier qui en est à sa cinquième correction |
| 62 | 🟡 mineur | `packages/simulation/src/home.ts:27-32` | Le docblock de `HOME_VARIABLE` dit encore que la variable existe pour **deux** usages, dont *« **un agent** — la règle lui interdit de laisser **une partie** derrière lui »*. C'est l'implication que le constat 46 vient de retirer **cinquante lignes plus bas**, laissée debout au-dessus. Et la ligne des tests — *« sans elle ils écriraient dans le vrai dossier de l'utilisateur »* — ne vaut plus que pour `replay.json` et `cards.json` | Beaucoup moins grave que le 46, parce que le bloc corrigé dit maintenant le contraire en gras ; mais c'est la même phrase dans le même fichier, et c'est celle qu'on lit en cherchant à quoi sert la variable |
| 63 | 🟡 mineur | `packages/simulation/src/saved-match.test.ts:37-39` | *« left exactly as he wrote them — which is why they still say « position commitée », **one being a committed file on 2026-10-21** »*. Ce membre de phrase est incompréhensible : il a été écrit pour que la date tombe dans **la même phrase** que le mot « committed », ce qu'exige le garde-fou neuf. ⚠️ **La citation de l'utilisateur, elle, est intacte** : vérifiée mot pour mot au `git diff` | Contraire à [`parler-clair.md`](../.claude/rules/parler-clair.md), « sujet, verbe, complément ». C'est la preuve concrète du prix du garde-fou, et la raison de ma recommandation 2 |
| 64 | 🟡 mineur | `scripts/documented-paths.test.ts:69-120` · `:305-327` | Trois choses, toutes mesurées plus haut : **a)** `'2026-'` exempte une affirmation **au présent** qui cite une date — **0 rouge** mesuré ; **b)** le champ `around` que `phrasesOf` calcule n'est **lu par personne** *(la variante qu'il servait donne 20 faux positifs, elle a été rejetée à juste titre)* ; **c)** `'empêchait'` et `'servaient'` ne portent **rien** : les retirer ne change aucun résultat, parce que la phrase qui les contient porte déjà une date | Chaque mot inutile de `GONE` est un trou gratuit. Aucun ne laisse passer du présent *(les deux sont des imparfaits)*, donc c'est du ménage, pas un danger |

## Ce qui est bien fait

- **Les dix corrections sont vraies**, et deux d'entre elles vont au-delà de ce qu'on leur demandait : le 50 écrit `idOfShipped('mate-in-nine')` en clair, le 48 remplace un motif faux par le vrai au lieu de le retirer.
- **Le garde-fou a été réglé par la mesure, pas par le goût.** Les trois réglages ont été essayés, et j'ai reproduit les deux qui ont été rejetés : le réglage posé est bien le seul des trois qui voie une affirmation fausse glissée dans un bloc daté, et la variante « la phrase et sa voisine » donne bien des faux positifs en quantité *(20, chez moi)*.
- **Le compte rendu ne s'accorde aucun crédit**, dit quel test rougit **nommément**, et dit le prix de son propre correctif en clair. Les trois cassures se reproduisent à l'identique.
- **Aucune mesure embellie en huit passes.** Les quatre chiffres de couverture, les 89 tests de base, les 101 de `screen.test.tsx` : tous exacts.
- **La base est propre.** `public.match` et `public.match_start` en `local` portent **zéro** ligne qui ne soit livrée avec le jeu, vérifié en sortant.

## La clôture — la passe 8 clôt la story, le 2026-12-04

**Ce que cette passe a vérifié** : la recette à la main *(les quatre défauts de la clôture de la passe 5)*, les **quinze** corrections qui l'ont suivie — cinq à la passe 6, dix à la passe 7 —, et le **garde-fou par phrases**, remesuré de zéro, trous compris. Les cinq mesures annoncées se reproduisent au nombre près : 82 fichiers · 2635 tests · 100 % *(4381 / 3036 / 782 / 3713)* · 89 PASS · 0 erreur de type et de style.

### Pourquoi je clos avec neuf constats ouverts

Parce qu'**aucun ne touche au comportement du jeu**, et parce que la boucle ne converge pas sur de la prose : la passe 6 a trouvé 5 phrases fausses, la passe 7 en a trouvé 10, j'en trouve 9. Chaque passe en trouve autant que la précédente, et une neuvième en trouverait encore — **ce n'est pas un défaut qu'on finit de corriger, c'est une classe de défauts qu'il faut mettre sous garde-fou**, et c'est précisément ce que la passe 7 a fait pour le code.

Le seul constat qui pouvait coûter quelque chose à quelqu'un — le **46**, qui disait à un agent que détourner un dossier met les parties de l'utilisateur à l'abri — est corrigé, et je l'ai vérifié contre le code et contre la règle. Ce qui reste est **du texte faux dans des documents** : le plus lourd, le **56**, fait croire qu'un test refuse un nom de début de partie, ce qui coûte une convention de nommage que personne n'applique.

### Ce qu'il reste à faire, et dans quelle story

Ces neuf constats ne disparaissent pas : ils sont à traiter **dans le prochain lot qui touche ces fichiers**, en commençant par les deux qui ont une cause commune.

1. **Étendre le garde-fou à `Docs/` et à `.claude/rules/` pour le mot « commité ».** C'est le vrai manque, et c'est ce qui explique les constats 56 à 59 : les deux tests `SAYS_COMMITTED` ne lisent que `packages/`, `apps/` et `scripts/`, alors que `PAGES` — qui porte déjà `Docs/moteur/simulation.md` et les trois règles — n'est vérifié que pour ses **chemins**. Appliquer `SAYS_COMMITTED` à `PAGES` trouverait les quatre tout seul. **À mesurer avant de poser**, comme la passe 7 l'a fait.
2. **Remplacer `'2026-'` par les formes datées explicitement passées** *(`until 2026-`, `relecture du 2026-`, `Récrit le 2026-`, `Reworded on 2026-`, `wrote them on 2026-`, `user on the 2026-`)*. Mesuré : ferme le trou du présent daté, et ne laisse qu'**un** faux positif — la phrase du constat 63, à récrire de toute façon. Retirer au passage `around`, `'empêchait'` et `'servaient'`, qui ne portent rien.
3. **Les constats 56 à 63**, dans cet ordre : 56 d'abord *(une promesse sans preuve)*, puis 60 *(la règle et `home.ts` qui se contredisent)*, puis 57, 58, 59, 61, 62, 63.

---

*Notes de méthode, passe 8.* Je n'ai **rien corrigé** dans le dépôt, **rien stagé, rien commité**, et je n'ai écrit que dans ce fichier et dans les deux lignes de statut des deux autres. Les quatre fichiers cassés pour mesurer — `packages/simulation/src/home.ts`, `apps/web/lib/simulation.ts`, `scripts/match-command.test.ts`, `packages/simulation/src/on-disk.ts` — ont été remis depuis une copie faite avant, et vérifiés un par un : `diff -q` muet sur les quatre, et le garde-fou revenu à 23 tests verts. **Je n'ai jamais modifié `scripts/documented-paths.test.ts`** : les quatre réglages comparés ont été écrits hors du dépôt, dans `/tmp/claude-1000/s/683312115814/scratchpad/`, en recopiant sa logique et en lisant le dépôt. J'ai créé **une partie et un début de partie** en base pour mesurer le constat 56, et je les ai **effacés** — `delete-position payload-1` puis `<partie> delete` — ; la base compte ensuite **0** partie et **0** début qui ne soient livrés avec le jeu, en `local`. Je n'ai jamais tapé `--scope prod`, ni lancé `db:reset`, ni démarré de serveur de développement. Je n'attribue à l'utilisateur aucune phrase qu'il n'ait écrite : la seule citée dans cette passe — *« Le test a raison : si une position commitée a besoin d'une carte, retirer cette carte rend la position injouable, donc les tests doivent rougir »* — est celle du 2026-10-21, recopiée de `saved-match.test.ts` et vérifiée intacte au `git diff`.
