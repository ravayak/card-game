# Compte rendu — Story 4.3.1, « Un seul fichier de seed, et plus aucun dossier de données »

## Statut : ✅ **DONE** — le 2026-12-04, close par la relecture à la passe 8 *(la recette à la main, les quinze corrections qui l'ont suivie, et le garde-fou par phrases vérifiés)*

## En une phrase

Ce que le dépôt livre — deux débuts de partie et la partie du §11 du PRD — est écrit **en SQL dans une migration à elle**, et les deux dossiers de fichiers JSON, la commande qui les recopiait, son calcul, et les deux verbes qui écrivaient encore sur le disque sont **supprimés**.

## Pourquoi cette story existe

La story 4.3 s'appelle « Tout en base, plus rien en fichier » et avait laissé les données de départ dans deux dossiers de fichiers. L'utilisateur, le 2026-12-02 : *« les fichiers locaux doivent disparaitre. Tu t'es complètement planté. C'est un 0 / 20 — regarde le nom de la story comment elle s'appelle ????? »*, puis *« il faut un fichier de seed dédié »*.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| **`supabase/migrations/20261129120100_seed_data_matches.sql`** *(neuf)* | **le fichier de seed** : deux débuts de partie et la partie du §11, une ligne par environnement, `shipped = true` |
| `supabase/migrations/20261129120000_match.sql` | réécrit en place *(décision E de la 4.3)* : un **troisième déclencheur**, qui refuse qu'on change ou qu'on efface un début de partie livré |
| `supabase/tests/match.test.sql` | **86 tests** : les quatre tests du seed sont remplacés par cinq qui épinglent le déclencheur neuf et son cas témoin |
| `packages/simulation/src/start-store.test.ts` *(neuf)* | **la porte des débuts de partie, contre la vraie base** — elle n'avait aucun test à elle |
| `packages/simulation/src/replays.test.ts` | récrit : il lit la partie livrée **en base**, et la rejoue ligne par ligne |
| `packages/cards/armies-deployed.test.ts` | le garde-fou lit maintenant **le fichier de seed** au lieu du JSON supprimé |
| `scripts/documented-paths.test.ts` | les trois dossiers et la commande ne peuvent plus être nommés que pour dire qu'ils sont partis |
| `vitest.config.ts` | les **deux projets ordonnés disparaissent** : plus de commande qui écrit pendant que les autres tests lisent |

### Ce qui est supprimé

`packages/simulation/positions/` · `packages/simulation/replays/` · `scripts/db-seed.ts` · `scripts/db-seed.test.ts` · `packages/simulation/src/seed.ts` · `packages/simulation/src/seed.test.ts` · le script `db:seed` · le verbe `keep-as` · le verbe `full` · `keepReference` · `keepFullReplay` · `fullReplay` · `startsOnDisk` · `shippedOnDisk` · `positionsOnDisk` · `replaysOnDisk` · `positionAt` · `positionsAt` · `replayAt` · `replayRoots` · `replaysToWriteAt` · `replaysToWriteNamed` · `matchesAt` · `matchesNamed` · `POSITIONS` · `REPLAYS` · `MATCHES` · `FULL` · `FULL_LOG` · `FULL_DATA` · `Answer.kept` · `Replayed.wrote` · `FullReplay` · `FullMove` · le bouton « écrire toute la partie dans un fichier » de la page.

**Ce qui reste de `seed.ts`** est parti dans les deux portes à qui ça appartenait : la forme d'un début de partie dans `start-store.ts`, et `idOfShipped` dans `match-store-db.ts`.

## Les mesures

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2628 tests, 0 échec** *(après la passe 4)* |
| `npm run coverage` | **100 %** sur les quatre mesures — lignes, instructions, fonctions, branches |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **89 PASS** *(après la passe 1)* |
| `npm run db:reset` | les deux migrations passent, et la base porte les 6 lignes livrées *(2 débuts × 2 environnements, 1 partie × 2)* |

**Vérifié à la main**, et pas seulement par les tests :

- `npm run db:reset` seul suffit : `replay --from mate-in-nine` rejoue les 54 coups, `start-from armies-deployed` et `start-from checkmate-in-the-corner` commencent une partie.
- `delete-position armies-deployed` est **refusé** par la base : `a start of a match shipped with the game is not changed: armies-deployed`.
- Une partie jouée puis effacée : la base est à **0 partie à moi** en `local`.

## Trois branches mortes supprimées, et c'est ce qui a demandé le plus de soin

Supprimer `full` a rendu **inatteignables** trois « et s'il n'y en a pas ? » que ce verbe était le seul à atteindre. Je ne les ai pas couvertes par un test de complaisance : je les ai supprimées en rendant l'invariant vrai **par le type**.

| Où | Ce qui n'était plus atteignable | Ce que j'ai fait |
|---|---|---|
| `saved-match.ts` | `heldReplaying` demandait une seconde fois si un rejeu était ouvert, après que `replayedLine` l'avait déjà exigé | `replayedLine` est coupé en **`replayFrom`** et **`onOpenReplay`** ; `replayAnswer` ouvre le rejeu **une seule fois** et pose la main lui-même |
| `saved-match.ts` | `Replayed.held` était facultative | elle est **obligatoire** : toute ligne du rejeu se lit sur un rejeu ouvert, donc il y a toujours une main |
| `store-open.ts` | `shippedAsTyped` demandait « et si aucun mot ne nomme une partie livrée ? » | la liste est rendue sans condition : elle ne sert qu'à `includes`, donc un nom en double ne change aucune réponse |

## La ligne `warn` du journal — ma justification était fausse, et le défaut était réel

*(Passe 1 de la relecture, constats 6 et 7.)*

J'avais écrit, ici et dans un docblock : *« rien de ce qu'on peut taper n'est accepté par le verbe puis refusé par la base »*. **C'est faux, et la relecture l'a mesuré** — `npm run match -- --scope local delete-position armies-deployed` passe la porte du programme, puis le déclencheur le refuse. Le même compte rendu l'écrivait lui-même deux sections plus haut, dans « vérifié à la main ». C'est exactement la faute que [`story-workflow.md`](../.claude/rules/story-workflow.md) nomme : **une raison d'écartement non essayée**.

**Et derrière cette phrase fausse il y avait un vrai défaut** : quand l'écriture d'un **début de partie** ratait, le journal technique n'écrivait **aucune** ligne, ni `info` ni `warn`. Le mot qu'il nommait, `which`, ne regardait que `done.match` et `done.removed`.

C'est corrigé, pas écarté :

| | |
|---|---|
| `packages/simulation/src/notes.ts` | `startNotKept(name, why)` et `NOT_KEPT_START`, à côté de `notKept`. Les deux `warn` passent par la même fonction |
| `scripts/match.ts` | il nomme maintenant **deux** choses : `done.match?.id ?? done.removed` pour une partie, `done.wrote?.name ?? done.erased` pour un début |
| les tests | `notes.test.ts` lit la ligne rendue ; `scripts/match-command.test.ts` lance la commande pour de vrai et lit la ligne `warn` dans sa sortie d'erreur |

⚠️ **Mon premier choix était le mauvais, et la relecture l'a tranché** *(passe 2)*. J'avais mis le nom du début dans le champ `match`, pour éviter un type en union. **L'alternative n'était pas une union** : c'est un champ `start?: string` facultatif, que personne n'est obligé de lire. Et les deux arguments du relecteur sont justes — un `match` qui vaut `armies-deployed` fait mentir la définition de ce champ, que `language.md` écrit noir sur blanc, et le dépôt sépare `match` et `match_start` partout ailleurs : un concept, un mot.

**`Note` porte donc deux champs, et jamais aucun des deux** : `match` pour une partie, `start` pour un début. Mesuré en remettant le nom dans `match` : **2 tests rouges nommément** — *« says which start of a match could not be kept, at the warn level »* et *« says which start of a match could not be erased, and fails rather than going on »*. Un cas témoin a été ajouté pour l'autre sens : une **partie** qu'on n'a pas pu garder porte `match` et pas `start`.

## Ce sur quoi je demande au relecteur d'insister

1. **Le fichier de seed lui-même.** Ses valeurs ont été **produites** par le code qui écrivait déjà ces lignes — `rowOfStart`, `rowOfMatch`, `idOfShipped`, lancés une fois sur les fichiers avant leur suppression — puis le script jetable a été supprimé. Rien n'a été recopié à la main. Deux tests le confrontent au moteur : `replays.test.ts` rejoue la partie, et `armies-deployed.test.ts` confronte le début de partie au récit du PRD. **Mais personne n'a relu les 11 Ko de SQL.**
2. **Le déclencheur neuf.** Il refuse `update` **et** `delete` sur un début livré. **Mesuré en cassant sa ligne** — le `create trigger` retiré, puis `db:reset` :

   | Ce qui s'en aperçoit | Combien |
   |---|---|
   | `npm run db:test` | **2 rouges sur 86** — *« effacer un début de partie livré avec le jeu est refusé »* et *« et le changer aussi »* |
   | `packages/simulation/src/start-store.test.ts` | **1 rouge sur 4** — *« refuses to forget a start of a match the game ships »* |
   | `scripts/match-command.test.ts` | **1 rouge** — *« refuses to erase a start of a match the game ships »* |

   Les trois autres tests pgTAP du lot ne rougissent pas, et c'est juste : ils épinglent la **colonne** et son défaut, pas le déclencheur. La ligne remise, les 86 repassent.
3. **La coupe de `replayedLine`.** C'est le changement le plus structurel du lot, et il est fait pour supprimer une branche morte. Les 35 tests de `scripts/replay.test.ts` et les 138 de `saved-match.test.ts` passent sans modification d'assertion.
4. **Ce que `replay.json` reste.** C'est le dernier fichier que la simulation écrive. Je ne l'ai pas mis en base : c'est un signet propre à la machine où l'on regarde, pas une donnée. À trancher si l'utilisateur veut qu'il disparaisse aussi.

## Ce qui n'a pas été fait

- **La page n'a pas été ouverte dans un navigateur.** Ses tests passent — 62 pour `lib/simulation.ts`, 86 pour l'écran, dont un neuf qui vérifie qu'aucun bouton n'écrit plus la partie dans un fichier —, mais je n'ai pas lancé `npm run dev` : le port 3000 est celui de l'utilisateur.
- **Aucun statut n'a été touché** dans les trois fichiers d'une story, et **rien n'est stagé ni commité**.
- `planning-artifacts/EPIC-04-application-et-plateau.md` porte la ligne de la 4.3.1 en ⏳ à relire.

---

# Passe 1 de la relecture — les 15 défauts, un par un

*Traités le 2026-12-02. Le rapport est [`REVIEW-STORY-4.3.1.md`](REVIEW-STORY-4.3.1.md).*

## Les trois bloquants

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **1** | `.claude/rules/build-test-dev-commands.md` annonçait encore le verbe `full <partie>` dans la ligne de `npm run replay` | la ligne ne porte plus que les cinq verbes vivants, et dit entre parenthèses que `full` est supprimé à la 4.3.1 |
| **2** | la liste des exclusions de couverture nommait `scripts/db-seed.ts` et `scripts/db-seed.test.ts`, et `Docs/commandes/coverage.md` écrivait « les **cinq** points d'entrée » avec un historique inversé | **quatre** partout, les deux fichiers retirés des deux documents, et l'historique récrit : le cinquième y est entré le matin du 2026-12-02 et en est sorti le soir |
| **3** | `Docs/moteur/simulation.md` disait que `packages/simulation/` garde « les débuts de partie que le dépôt livre » et « les deux affichages de `npm run replay -- full` », et son tableau du §7 les rangeait dans `matches/<partie>/` — en se contredisant 280 lignes plus loin | les deux endroits récrits : **deux fichiers**, la liste des cartes et le signet du rejeu. Le tableau nomme le fichier de seed à la place |

## Les sept majeurs

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **4** | `scopeChosen` n'avait plus aucun appelant de production | **supprimée**, avec son test et son entrée de glossaire |
| **5** | « partie de référence » / « reference match » survivait dans le refus, dans la page et dans la doc, alors que le glossaire le déclarait mort | le mot est **partout** devenu « partie livrée avec le jeu » / « a match shipped with the game » : le refus, `A_REFERENCE`, le libellé de la liste, les trois tests qui les lisent, et la ligne de `Docs/commandes/match.md` — dont la raison, *« une référence est commitée »*, était fausse depuis la 4.3 |
| **6** | ma justification de l'écart était fausse, et mesurable fausse | voir la section ci-dessus : la phrase est retirée, et le défaut qu'elle cachait est corrigé |
| **7** | un échec d'écriture sur un début de partie ne laissait aucune ligne de journal | `startNotKept` + `NOT_KEPT_START`, et `scripts/match.ts` nomme les deux sortes de sujets |
| **8** | **protection asymétrique** : le déclencheur de `match_start` couvrait `update or delete`, celui de `match` seulement `update` — `delete from match where shipped` rendait `DELETE 1` | le déclencheur de `match` couvre **`update or delete`**. Et le test pgTAP qui gardait le trou ouvert — *« le seed peut la reposer, parce qu'il l'efface d'abord »*, pour une commande qui n'existe plus — est remplacé par un `throws_ok`, un `is` qui vérifie qu'elle est toujours là, et **un cas témoin** sur une partie à nous |
| **9** | six docblocks de `saved-match.ts` décrivaient ce que cette story a supprimé, dont celui de `checkedToWrite`, **vivant** | les six récrits. Celui de `checkedToWrite` dit maintenant ce que la fonction fait vraiment : elle double le refus de la base **pour que le joueur lise une phrase qui parle de son jeu** au lieu d'une erreur de Postgres. Son paramètre `references` est renommé `shipped` |
| **10** | dans l'arbre du dépôt, `mate-in-nine/match.json` était resté orphelin sous `cards.json` | la ligne est retirée ; `replay.json` est annoncé comme **le seul** fichier que la simulation écrive |

## Les cinq mineurs

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **11** | deux documents annonçaient **85** tests pgTAP | **89** — mesuré, après les trois tests ajoutés par cette passe |
| **12** | aucun test pgTAP ne lisait les lignes de la migration, ce que le critère de fin 4 promet | **deux tests neufs** les lisent, et ils comptent sans nommer : ajouter un début livré est une ligne de migration, et personne n'ira corriger un test qui épingle « deux » |
| **13** | le test du déploiement ne lisait que la ligne `local`, et cherchait `2026` n'importe où dans 1,5 Ko | il lit **les deux lignes**, une par environnement, et cherche la graine **entre ses virgules**. Les pioches sont vérifiées sur les deux lignes — et le test dit pourquoi **quatre** lignes du fichier les portent : la partie livrée a été commencée depuis ce début |
| **14** | sept endroits expliquaient encore leur raison d'être par `npm run db:seed` | les cinq qui restaient sont récrits — deux en-têtes de `supabase/tests/match.test.sql`, deux commentaires de `saved-match.ts`, un de `apps/web/lib/simulation.ts`, et la ligne de `Docs/commandes/README.md`. **Et le garde-fou est élargi** : `scripts/documented-paths.test.ts` lit maintenant `Docs/moteur/simulation.md` en plus de `Docs/commandes/`, et interdit les formes `db-seed` et `full-replay` autant que `db:seed`. C'est lui qui aurait dû attraper les constats 2, 3 et 14 ; il les attrape désormais, **et il a trouvé deux liens morts de plus** dans le sommaire de `Docs/moteur/simulation.md` |
| **15** | trois trous de lignes vides dans `home.ts`, dont une nécrologie posée entre deux exports qu'elle ne concernait pas | bouchés, et la nécrologie dit maintenant les deux vagues de suppressions avec leurs dates |

## Les mesures, après la passe 1

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2606 tests, 0 échec** |
| `npm run coverage` | **100 %** sur les quatre mesures |
| `npm run db:test` | **89 PASS** |
| `npm run typecheck` · `typecheck:engine` · `lint` · `check-cards` | 0 erreur, 0 avertissement, `no problem in 38 cards` |
| la base, après `db:reset` | les 6 lignes livrées, **0 partie à moi** |

**Aucun défaut n'est écarté.** Les 15 sont traités, et le seul arbitrage que je laisse ouvert est celui du champ `match` qui porte un nom de début de partie — dit au-dessus, avec ce qu'il coûte.

**Je n'ai touché à aucun des trois statuts, rien n'est stagé, rien n'est commité.**

---

# Passe 2 de la relecture — les sept défauts, un par un

*Traités le 2026-12-03. Verdict de la passe : ⚠️ conforme avec réserves, 0 bloquant, 3 majeurs, 4 mineurs. La relecture a confirmé mes trois corrections de comportement en cassant chaque ligne, et reproduit les huit mesures.*

**Et elle a relevé que quatre des quinze constats de la passe 1 n'étaient traités qu'à moitié** — 5, 9, 14 et 15 —, alors que mon compte rendu annonçait « les six récrits » pour les docblocks. C'est la faute que la règle nomme : une correction qui se déclare faite n'est pas vérifiée.

## Les trois majeurs

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **16** | l'entrée du glossaire s'appelait encore *« rien n'écrit jamais une partie de référence »*, expliquait la porte par `matches/<le même nom>/`, et donnait la signature `checkedToWrite(words, done, references)` — trois choses mortes, dans le fichier qui déclare ce mot supprimé 24 lignes plus haut | l'entrée est récrite : *« on ne joue pas sur une partie que le jeu livre »*, la vraie raison *(doubler le refus de la base pour que le joueur lise une phrase qui parle de son jeu)*, et la signature `(words, done, shipped)` |
| **17** | **le constat 9 était à moitié traité, et plus large que ce que la passe 1 avait listé.** Sur du code **vivant** : `readPosition` était documenté comme rendant « the text of `simulation/positions/<name>.json`, or throws if there is no such file » ; le type d'un début de partie disait « `simulation/positions/<name>.json` holds one » ; le docblock de `A_TYPED_NAME` parlait d'une « reference match's », de `keep-as` et de « nothing to look for in `replays/` » ; l'en-tête du module disait « The file under `matches/<id>/` holds what was decided » ; le titre de `CURSOR` annonçait « Where a match is kept: a folder of its own » ; et `notesFor` promettait « cinq faits » dont « une partie a été gardée comme référence », alors qu'il en pose quatre | **les sept endroits récrits**, et cette fois je les ai relus un par un après coup. `readPosition` dit qu'il ne lit rien et que `inHandOf()` charge tout d'avance ; le type dit qu'un début est une ligne de `match_start` ; `A_TYPED_NAME` dit ce que le nom est vraiment — **la clé d'une ligne**, et un argument qu'on retape ; l'en-tête parle de la ligne de `match` ; le titre de `CURSOR` annonce le signet, **le seul fichier que la simulation écrive** ; et `notesFor` promet quatre faits, avec la cinquième ligne datée |
| **18** | **le mémo que la page `/simulation` affiche au joueur nommait un dossier supprimé** : la forme de `delete-position` disait *« efface positions/<nom>.json »*, et l'explication de son paramètre *« le nom d'une situation, sans son .json »*. Ce sont des **données**, lues par la page, pas des commentaires | récrits : *« efface sa ligne ; aucune partie déjà commencée n'en souffre, et un début livré avec le jeu est refusé »*, et *« le nom d'un début de partie, tel que la liste le montre »* |

⚠️ **Et j'ai corrigé deux lignes que la relecture excluait explicitement** — *« pas à cette story de les porter »* : `delete` disait *« son dossier entier »* et `rename` *« sans toucher à son dossier »*. Ce sont des phrases **fausses affichées au joueur**, elles tiennent en deux mots, et les laisser pour une autre story aurait voulu dire les laisser. Si le relecteur préfère un lot séparé, les deux se retirent facilement.

## Les quatre mineurs

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **19** | `documented-paths.test.ts` ne lisait que `Docs/` — donc la moitié du constat 2 qui vivait dans `.claude/rules/` restait tenue par rien, et le garde-fou **n'aurait pas attrapé ce qui l'a motivé** | il lit maintenant **les deux règles** en plus des huit documents, chemins depuis la racine du dépôt. ⚠️ **Et il a immédiatement attrapé une ligne de plus** : `build-test-dev-commands.md` nommait encore `scripts/db-seed.ts` dans son explication de l'historique. Récrite sans nommer le fichier |
| **20** | `Docs/commandes/coverage.md` annonçait **73** fichiers mesurés dont 17 dans `packages/simulation` | **72** et **16** — mesurés avec la commande que ce document donne lui-même. Le compte avait été écrit sans être mesuré, deux lignes sous un paragraphe qui dit *« il se mesure, il ne se recopie pas »* ; la parenthèse le raconte maintenant |
| **21** | `startNotKept` et `NOT_KEPT_START` n'étaient pas au glossaire | ajoutés à l'entrée du journal technique, avec les six mots de `says` |
| **22** | `idOfShipped` sale son empreinte avec `card-game/replays/${name}`, un dossier supprimé, et **rien ne disait pourquoi on ne doit pas le « nettoyer »** | un commentaire le dit : ce n'est pas un chemin, c'est le **sel** de l'empreinte. Le changer donnerait un autre identifiant à la même partie, et celui d'aujourd'hui est écrit en clair dans le fichier de seed — `--from mate-in-nine` chercherait une ligne qui n'existe pas |

## Les mesures, après la passe 2

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2609 tests, 0 échec** |
| `npm run coverage` | **100 %** sur les quatre mesures |
| `npm run db:test` | **89 PASS** |
| `npm run typecheck` · `typecheck:engine` · `lint` · `check-cards` | 0 erreur, 0 avertissement, `no problem in 38 cards` |

**Aucun défaut n'est écarté**, et le seul arbitrage ouvert de la passe 1 est tranché — dans le sens du relecteur.

**Je n'ai touché à aucun des trois statuts, rien n'est stagé, rien n'est commité.**

---

# Passe 3 de la relecture — les huit défauts, un par un

*Traités le 2026-12-03. Verdict de la passe : ⚠️ conforme avec réserves, 0 bloquant, 4 majeurs, 4 mineurs. Les sept défauts de la passe 2 sont confirmés traités, et les trois mesurables remesurés par le relecteur.*

**Ce que cette passe a mis au jour, et qui est la vraie leçon** : j'avais nettoyé `packages/simulation/src/saved-match.ts` et cru la famille traitée. **Personne n'avait regardé `apps/web/`** — ni les deux fenêtres qui demandent confirmation au joueur, ni cinq docblocks de code vivant, ni quatre noms de symboles. Corriger un fichier et annoncer la famille est la même faute qu'à la passe 2, à un dossier près.

## Les quatre majeurs

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **23** | **la fenêtre qui demande confirmation avant d'effacer un début de partie disait trois choses fausses en une phrase** : *« Son fichier s'en va… Et le dossier est commité, donc git la ramène. »* Elle promettait au joueur que son geste était **réversible** | *« Sa ligne s'en va, et rien ne la ramène. Les parties déjà commencées depuis elle n'en souffrent pas : chacune en garde une copie. »* |
| **24** | la même fenêtre pour une partie : *« Son dossier entier s'en va »* — mot pour mot la phrase du mémo que j'avais corrigée. Le joueur lisait la version fausse et le mémo la version vraie, **dans le même écran** | *« Sa ligne et tous ses coups s'en vont, et rien ne les rattrape. »* |
| **25** | `export const LOG = 'match.json'` n'avait plus aucun appelant — le dernier partait dans ce lot même, et il était déclaré **sous le docblock que je venais de récrire**. C'est le constat 4 de la passe 1, au même endroit du même paquet | **supprimé**, avec un commentaire qui dit pourquoi |
| **26** | la famille du constat 17 survivait dans **cinq docblocks de code vivant hors de `saved-match.ts`** — `apps/web/lib/simulation.ts`, `on-disk.ts`, `drift.ts`, `matches.tsx`, `replay-bar.tsx` —, tous appelant une partie livrée « commitée ». Et le mot restait un **nom de code** : `Simulation.references`, `MatchesKind = 'yours' \| 'reference'`, `A_REFERENCE`, `fromGroup(references, …)` | les cinq docblocks récrits, et **le mot renommé partout** : `Simulation.shipped`, `MatchesKind = 'yours' \| 'shipped'`, `A_SHIPPED_MATCH`, `fromGroup(shipped, …)` — huit fichiers, tests compris. `on-disk.ts` porte maintenant la même phrase datée que le docblock de `CURSOR` |

## Et un garde-fou neuf, parce que rien ne tenait ces deux phrases

Le relecteur l'a dit : *« Aucun test ne tient cette phrase. »* C'était vrai des deux fenêtres, et c'est ce qui leur a permis de mentir au joueur pendant deux stories.

`apps/web/components/simulation/__tests__/screen.test.tsx` porte donc un test de plus — *« promises nothing of the days of files »* —, qui lit **les fichiers des deux écrans** et refuse les mots du temps des fichiers *(j'avais écrit « les dix fichiers » : la liste en portait douze et il en manquait un — voir la passe 4)* : `dossier`, `git `, `commité`, `commitée`, `match.json`, `positions/`, `replays/`, **et `fichier`**, ajouté à la passe 4 *(corrigé ici le 2026-12-03, constat 40 : cette énumération l'oubliait, alors que la table du constat 33 dix lignes plus bas le nommait)*. Il tourne dans le même `it.each` que le garde-fou existant, celui qui interdit les mots du moteur.

⚠️ **Pas `.json` tout court** : `said.json()` lit une réponse HTTP, ce qui n'a rien à voir avec un fichier.

**Mesuré en remettant l'ancienne phrase** — *« le dossier est commité, donc git la ramène »* : **1 test rouge nommément**, `promises nothing of the days of files: apps/web/components/simulation/positions.tsx`. La phrase remise, le fichier repasse entier — **101 tests** aujourd'hui *(corrigé sur place le 2026-12-03, constat 40 : cette ligne disait « les 98 repassent », le compte d'alors, et elle était datée soixante lignes plus bas au lieu d'être récrite ici. ⚠️ **Le 101 est mesuré**, `assertionResults` de ce fichier dans le rapport JSON : le constat 45 de la passe 6 annonçait 123, et c'est faux — la ligne 277 disait déjà 101.)*.

## Les quatre mineurs

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **27** | `language.md` disait au présent *« `matches/` est ignoré par git »* — mot pour mot la forme que mon garde-fou cherche, **dans le seul fichier de règle qu'il ne lisait pas** | la ligne est datée, et `language.md` est entré dans la liste du garde-fou. ⚠️ **Il a immédiatement attrapé une seconde ligne** du même fichier, qui envoyait fouiller `packages/simulation/matches/` dans l'explication d'un refus |
| **28** | **le constat 15 en était à sa troisième passe** : la nécrologie de `home.ts` était encore orpheline devant `CARDS_IN_PLAY`, et il y avait **huit lignes vides de suite** dans `saved-match.ts`, le trou de `fullReplay` | la nécrologie est devenue un commentaire `//` attaché aux deux noms de fichiers qu'elle conclut — un docblock `/** */` devant une constante **est** sa documentation, et c'est ce qui le rendait orphelin trois fois de suite. Zéro trou de plus de deux lignes vides dans le fichier, mesuré |
| **29** | `home.ts` s'expliquait encore avec `matches/` à deux endroits, dont le tableau de `named()`, et citait un refus qui n'existe plus | les deux récrits sur **les cartes**, qui sont le seul appelant qui reste de `named()` — et le docblock le dit |
| **30** | `notes.ts` disait que pino est appelé *« dans la route de `/simulation` »* — `grep pino apps/web` ne rend rien | récrit : pino est appelé dans `scripts/match.ts`, **et nulle part ailleurs**. La page ne journalise pas encore |

## Les mesures, après la passe 3

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2622 tests, 0 échec** |
| `npm run coverage` | **100 %** sur les quatre mesures · **72** fichiers mesurés, **16** dans `packages/simulation` — mesurés, pas recopiés |
| `npm run db:test` | **89 PASS** |
| `npm run typecheck` · `typecheck:engine` · `lint` · `check-cards` | 0 erreur, 0 avertissement, `no problem in 38 cards` |

**Aucun défaut n'est écarté.** Et sur la ligne `## Statut` de `REVIEW-STORY-4.3.1.md` : je n'y touche pas, elle appartient à la passe qui clôra.

**Je n'ai touché à aucun des trois statuts, rien n'est stagé, rien n'est commité.**

---

# Passe 4 de la relecture — les six défauts, un par un

*Traités le 2026-12-03. Verdict de la passe : ⚠️ conforme avec réserves, 0 bloquant, 3 majeurs, 3 mineurs. Les huit défauts de la passe 3 sont confirmés traités, les quatre mesurables remesurés.*

## La famille a échappé à quatre passes. Elle n'est plus à moi de chercher.

Quatre fois de suite j'ai corrigé **l'étage que la relecture nommait** et annoncé la famille traitée : les règles, puis `Docs/moteur/`, puis `packages/simulation/src/`, puis `apps/web/`, puis les fichiers de test. Chaque fois il en restait un étage.

**Alors j'ai écrit le garde-fou qui la cherche à ma place.** `scripts/documented-paths.test.ts` porte deux tests de plus, qui lisent **tout le code du dépôt** — `packages/`, `apps/`, `scripts/`, tests compris, **224 fichiers** — et refusent :

| Ce qui est refusé | Combien il en restait |
|---|---|
| les trois dossiers supprimés, et `match.json` | **31 lignes** |
| « une partie livrée est **commitée** » | **16 lignes** |

Les 47 sont corrigées. Ce que le garde-fou laisse passer, et il faut le dire : **une ligne qui date sa phrase** — `GONE`, la même liste que pour la documentation, élargie aux formes anglaises (`until 4.`, `used to`, `were removed`) et aux **verbes au passé** (`vivait`, `était`, `pouvaient`). Chacun est précis : j'ai écarté `avant` et `maintenant`, qu'une phrase fausse emploie aussi bien.

Deux réglages honnêtes, mesurés plutôt que devinés :

- **un mot qui date peut être sur la ligne d'à côté** — on regarde la ligne et ses deux voisines. Sans ça le garde-fou refusait sa propre explication : le sel de `idOfShipped` porte son avertissement sur quatre lignes ;
- **une ligne qui DÉCLARE des mots interdits n'en dit aucun.** Il y en a deux dans le dépôt, les deux garde-fous de l'écran.

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **31** | quinze docblocks de test nommaient `simulation/positions/` au présent, dont **deux qui redisaient les justifications corrigées à la passe 1** ; et `armies-deployed.test.ts` se contredisait à 192 lignes d'écart | les 47 lignes corrigées, **trouvées par le garde-fou neuf** et non par mon grep |
| **32** | `Docs/architecture.md` affirmait encore que *« les parties de référence du dépôt restent des fichiers commités : une table n'est pas dans git »*. L'ADR ne nommait ni la 4.3.1, ni le fichier de seed, ni `shipped` | la phrase est **retirée et remplacée par une section qui dit pourquoi elle était fausse**, avec les trois faits : où ce que le dépôt livre est écrit, comment il arrive en base, et ce qui le distingue de vos parties. ⚠️ **Et l'argument retourné** : une donnée qu'on ne peut rejouer sans la base serait perdue avec elle — c'est pour ça qu'elle est **dans git, en SQL**. La migration *est* le fichier commité |
| **33** | mon garde-fou neuf avait deux trous : **(a)** le mot `fichier` n'était pas refusé — le relecteur a remis « Son **fichier** s'en va » et **aucun test n'a rougi** ; **(b)** `where.tsx`, que `screen.tsx` importe, était absent de la liste | **(a)** `fichier` est refusé, mais **sur les fichiers de la simulation seulement** : l'index des cartes montre pour de vrai le fichier d'une carte, qui existe. Mesuré en remettant la phrase : **1 test rouge nommément**. **(b)** la liste n'est plus écrite à la main : elle est **lue sur le disque**, quatre dossiers, et un test épingle son compte (13) et la présence de `where.tsx`. Une liste à la main avait déjà été trouvée incomplète à la 4.1.6.1 |

## Les trois mineurs

| # | Ce qui était faux | Ce que j'ai fait |
|---|---|---|
| **34** | le diagramme de `Docs/architecture/replaying-a-match.md` montrait encore un support « Fichier `match.json` » | remplacé par **la migration de seed**, avec la flèche `npm run db:reset` vers la base, et une ligne datée qui dit ce qui a changé |
| **35** | deux constantes de test `REFERENCES` et un titre « on a reference » | `SHIPPED`, et *« on a match the game ships »* |
| **36** | mon compte rendu disait « les dix fichiers de la page » : il y en avait douze, et il en manquait un | la phrase dit maintenant « les fichiers des deux écrans », et renvoie à ce constat. *(Le « 98 » de la même phrase était exact ; il est à 101 depuis.)* |

## Les mesures, après la passe 4

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2628 tests, 0 échec** |
| `npm run coverage` | **100 %** sur les quatre mesures · 72 fichiers mesurés, 16 dans `packages/simulation` |
| `npm run db:test` | **89 PASS** |
| `npm run typecheck` · `typecheck:engine` · `lint` · `check-cards` | 0 erreur, 0 avertissement, `no problem in 38 cards` |

**Aucun défaut n'est écarté.** Et je n'ai touché à aucun des trois statuts — ni à la ligne `## Statut` de la relecture, qui appartient à la passe qui clôra. Rien n'est stagé, rien n'est commité.

---

# La recette à la main — le 2026-12-03, après la clôture

La story était close. L'utilisateur a demandé une recette ; elle a trouvé **trois défauts et un bruit**, et il a répondu : *« non tu n'ouvres pas de story mais tu la mets à jour, tu corriges »*. Les quatre sont corrigés. Le détail de chacun est dans la story, section « Ce que la recette à la main a trouvé après la clôture ».

## Ce que la recette a vérifié, et comment

| Vérifié | Comment | Résultat |
|---|---|---|
| le seed arrive par les migrations | `npm run db:reset` sur une base rejouée de zéro, puis `psql` | 2 débuts × 2 environnements, 1 partie × 2 environnements, tous `shipped` |
| la partie du §11 se rejoue | `replay --from mate-in-nine`, puis `end` | les 54 coups, jusqu'au mat |
| la base refuse ce qu'elle doit refuser | 4 écritures en SQL direct : `update`, `delete`, `delete` d'un début, un coup | **4 refus**, rien n'a bougé |
| les dossiers et les verbes supprimés | `ls`, `grep` sur tout le dépôt | `positions/`, `replays/`, `matches/`, `keep-as`, `full` : plus rien que des commentaires datés |
| la page | les trois sections, le rejeu, les listes déroulantes | aucune erreur de console |
| ce que la recette a créé | une partie, un début | **effacés** — 0 partie et 0 début à moi en base |

## Les quatre corrections

| # | Le défaut | La correction | Ce qui la tient |
|---|---|---|---|
| **R1** | une partie livrée ouverte par son **nom** s'affichait *« mate-in-nine · une des vôtres »* ; par son empreinte, *« le mat du §11 du PRD · une partie livrée avec le jeu »*. La même partie, deux étiquettes, dont une fausse | `asTheBaseKnowsThem()` dans `apps/web/lib/simulation.ts` : l'identifiant d'une partie livrée est ramené à la clé que la liste porte, pour le rejeu **et** pour le panneau des cartes | le test *« calls it a match shipped with the game, whichever of its two names was typed »*. **Cassé exprès** (`real` rendu à l'identité) : **1 test rouge nommément** |
| **R2** | `<partie livrée> delete` répondait *« it can be replayed, not played »* à qui n'avait pas demandé à jouer | la phrase devient *« nothing changes it — watch it with --from … »*, vraie pour les trois gestes qui passent la porte | le test existant *« refuses %s, and says what to do instead »*, qui joue les trois gestes et épingle la phrase |
| **R3** | `delete-position` sur un début livré renvoyait la phrase de Postgres | `checkedToEraseShipped()`, appelée **par le verbe** : `Context.shippedPositions`, `StartNamed.shipped`, `StartsInHand.shipped` | trois tests, dont *« is passed by delete-position itself »* avec son cas témoin. **Cassé exprès** (appel retiré du verbe) : **1 test rouge nommément** |
| **R4** | `no files matched pattern: supabase/seed.sql` à chaque `db:reset` | `sql_paths = []` dans `supabase/config.toml`, avec la raison écrite au-dessus | un `db:reset` qui n'imprime plus la ligne |

## Deux choses que la correction entraîne, et qu'il faut dire

- **La porte en mémoire lit maintenant une partie livrée par son nom.** `matchesHeld().read()` ne le faisait pas, alors que son métier déclaré est de **répondre comme la base** — qui le fait depuis le 2026-12-01, par `asked()`. Sans ça, aucun test de la page ne pouvait ouvrir une partie livrée comme un joueur l'ouvre, ce qui est précisément pourquoi R1 a survécu à cinq passes : le seul test qui rejouait une partie livrée la nommait par son empreinte.
- **La ligne `warn` du journal n'est plus atteignable en tapant une ligne.** Elle avait été ajoutée à la passe 1 parce que `delete-position` sur un début livré ratait **en base** sans rien dire. Le verbe l'arrête maintenant avant toute écriture : `startNotKept` et sa ligne `warn` **restent**, pour une base qui tombe pendant une écriture, mais plus aucune ligne tapée n'y mène. Le test de la commande a été récrit en conséquence — il prouve maintenant la phrase du jeu, le code de sortie, l'**absence** de ligne `warn`, et que le début est toujours en base.

## Un défaut vu et laissé, avec sa raison

La liste déroulante de la section 3 **ne se sélectionne pas** quand un rejeu s'ouvre en tapant `replay --from`. Elle le fait quand on clique dedans. Ce n'est pas le même fait que R1 : cette liste montre *la partie qu'on a choisie*, et taper une ligne de rejeu n'est pas la choisir. La barre de rejeu, juste en dessous, nomme la partie et dit d'où elle vient — c'est elle qui répond à la question. **Je laisse ça**, et je le signale plutôt que de l'élargir sans demander.

## Les mesures, après la recette

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2634 tests, 0 échec** |
| `npm run coverage` | **100 %** — 4381 instructions, 3036 branches, 782 fonctions, 3713 lignes |
| `npm run db:test` | **89 PASS** |
| `npm run typecheck` · `typecheck:engine` · `lint` · `check-cards` | 0 erreur, 0 avertissement, `no problem in 38 cards` |
| la recette rejouée sur les trois points | les trois phrases sont les bonnes, vues au terminal **et** dans le navigateur |

**Je n'ai touché à aucun des trois statuts.** Rien n'est stagé, rien n'est commité. Le serveur de dev que la recette a démarré est arrêté, et la base ne garde aucune partie de la recette.

---

# Passe 6 de la relecture — les cinq défauts, un par un

*Corrigés le 2026-12-03 par la session `review-4.3.1`, et il faut dire pourquoi : **la session de code `4.3.1` s'était fermée** entre la passe 6 et ces corrections, et l'utilisateur a demandé de continuer — *« continue jusqu'à ce que soit ok »*. Les cinq défauts étaient cinq commentaires périmés, sans une ligne de comportement en jeu. **Aucun statut n'a été touché** : la passe 7 juge ces corrections, comme toutes les autres.*

La passe 6 a jugé les **quatre corrections de la recette toutes méritées**, et les a éprouvées en cassant la ligne qui tient chacune : R1 → 1 test rouge nommément, R2 → **4** là où j'annonçais 1, R3 → **3** là où j'annonçais 1, R4 vérifiée en lançant `npm run db:reset` pour de vrai. Ce qui restait était ailleurs, et c'était la famille des commentaires périmés, pour la cinquième fois.

## Le majeur

| # | Le défaut | La correction |
|---|---|---|
| **41** | `packages/simulation/src/saved-match.test.ts:1397-1398` — le docblock affirmait *« ces fichiers sont commités dans git »* et citait la phrase *« move … away »*. **Les deux sont faux** : un début de partie est une ligne de la base depuis la 4.3, et la phrase dit *« pick another name »* — ce que le corps du test assert huit lignes plus bas. Son jumeau de `saved-match.ts:1362-1368` avait été corrigé à la passe 5 ; celui-ci était resté | le docblock reprend la raison du jumeau — écraser en silence le début de partie de quelqu'un d'autre est une perte, et taper un autre nom ne coûte rien — et **nomme la phrase que le test épingle** |

## Les quatre mineurs

| # | Le défaut | La correction |
|---|---|---|
| **42** | `scripts/match-command.test.ts:416` — le docblock disait *« Et les positions aussi viennent du paquet »*, **l'inverse** de ce que son test vérifie : le test s'appelle *« starts from a start of a match the base holds, whatever the folder holds »* | le docblock dit maintenant qu'un début de partie vient de **la base**, que le détour `CARD_SIMULATION` ne détourne plus que le signet du rejeu, et pourquoi la dernière assertion le montre |
| **43** | `packages/simulation/src/home.ts:87`/`:91` et `home.test.ts:68-70` — *« les cartes, les positions »* comme données commitées du disque, alors que `dataAt()` n'a plus qu'un appelant, `cardsInPlayAt()` | les deux docblocks disent **les cartes, et elles seules**, et celui de `home.ts` dit pourquoi la fonction reste générale : la question qu'elle pose — le détour d'abord, le paquet ensuite — ne dépend pas de ce qu'on cherche |
| **44** | `packages/simulation/src/verbs.ts:74-76` — l'argument du nom long de `delete-position` opposait *« deux choses dont l'une est commitée dans git et l'autre non »* | les deux vivent en base depuis la 4.3. L'argument garde ce qui suffit : ce ne sont pas les mêmes choses, et l'une s'efface par son identifiant, l'autre par son nom |
| **45** | `HANDOVER-STORY-4.3.1.md:213` et `:217` — le constat 40 de la passe 5, resté : l'énumération de `NEVER_SAID` oubliait `fichier`, et *« les 98 repassent »* était périmé, daté soixante lignes plus bas au lieu d'être récrit sur place | les deux récrits **sur place**, chacun avec sa date et son constat |

## ⚠️ Et un chiffre du rapport de la passe 6 est faux

Le constat 45 écrit que `screen.test.tsx` *« en porte 123 aujourd'hui (compté dans le rapport JSON) »*. **Il en porte 101**, mesuré sur `assertionResults` de ce fichier. La ligne 277 de ce compte rendu disait déjà 101, et c'est elle qui avait raison.

J'avais d'abord recopié le 123 du rapport — c'est précisément ce que la règle interdit, *« les comptes se mesurent, ils ne se recomptent pas »*. La correction porte le chiffre mesuré, et dit d'où venait le faux.

## Les mesures, après la passe 6

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2634 tests, 0 échec** — comptés sur `assertionResults` du rapport JSON |
| `apps/web/components/simulation/__tests__/screen.test.tsx` | **101 tests**, mesuré dans le même rapport |

## ⚠️ Et j'ai trouvé POURQUOI le garde-fou de la passe 5 n'a pas vu le défaut 41

C'est la question que personne n'avait posée : la passe 5 a écrit un test qui lit les 224 fichiers du dépôt **pour que cette famille ne revienne plus**, et la famille est revenue quand même. Mesuré, en deux essais :

| Ce que j'ai écrit dans `saved-match.test.ts` | Le garde-fou |
|---|---|
| la phrase fautive **telle qu'elle était** — *« ces fichiers sont commités / dans git »*, coupée sur deux lignes | **22 tests verts.** Il ne la voit pas |
| la **même affirmation sur une seule ligne** — *« Un debut de partie est commite dans git »* | **1 test rouge nommément**, `never says again that a match the game ships is committed` |

**La cause est là** : ce test exige les deux mots **sur la même ligne** — `/commit/i` **et** `/partie|match|situation|début|start|…/i`. Un docblock se coupe à 80 colonnes, donc le sujet et son verbe tombent sur deux lignes, et l'affirmation passe entre les deux.

Ce n'est pas la fenêtre `dated()` du constat 37 : c'est un **second** trou, du même genre — un garde-fou qui lit des lignes là où les phrases, elles, traversent les lignes. Et il explique les trois défauts de cette passe qui sont des affirmations sans chemin de fichier : 41, 43 et 44 ne nomment **aucun** dossier, donc le premier test ne les voit pas non plus.

**Je ne corrige pas le garde-fou**, et c'est un choix que je soumets : recoller les lignes d'un commentaire avant de les lire élargirait ce qu'il attrape, mais j'ignore combien de faux positifs ça fabrique, et je ne veux pas être celui qui mesure **et** qui juge. **C'est la question ouverte de la passe 7.**

Les deux fichiers cassés pour ces deux mesures sont remis, et `diff -q` les dit identiques.

---

# Passe 7 de la relecture — les dix défauts, et le garde-fou refait

*Corrigés le 2026-12-04 par la session `review-4.3.1`, la session de code `4.3.1` étant fermée. **Aucun statut n'a été touché** : la passe 8 juge.*

La passe 7 a jugé **les cinq corrections de la passe 6 toutes exactes**, tranché le chiffre contesté — `screen.test.tsx` porte bien **101** tests, le « 123 » du rapport était faux —, et trouvé **dix phrases fausses de plus**, par une méthode et non à l'œil.

## Les trois majeurs

| # | Le défaut | La correction |
|---|---|---|
| **46** | `packages/simulation/src/home.ts:81-82` — *« C'est là que les parties s'écrivent — un dossier détourné garde donc ses parties pour lui, et c'est tout ce qu'un agent demande. »* **Les deux moitiés fausses**, et `.claude/rules/build-test-dev-commands.md` a été récrite pour démentir exactement ça. **Le seul défaut de cette story qui pouvait causer un dégât** : un agent qui le lit croit ses parties à l'abri et écrit dans celles de l'utilisateur | le docblock dit maintenant l'inverse, nomme son seul appelant de production — `cursorAt()`, qui écrit `replay.json` —, dit que **la variable ne détourne pas la base**, et renvoie à la règle |
| **47** | `apps/web/lib/__tests__/simulation-line.test.ts:138` — *« les deux ne se jouent pas pareil : l'une est commitée »*, alors que `SHIPPED` et `A_SHIPPED_MATCH` portent le bon mot quatre lignes plus bas | *« l'une est livrée avec le jeu, et rien ne peut y jouer »*, avec la colonne `shipped` nommée |
| **48** | `apps/web/lib/simulation.ts:4` — l'en-tête du fichier donnait *« les parties sont des fichiers »* comme **la raison** de toute son architecture | le motif devient le vrai : la clé qui ouvre la base est la clé de service, et elle ne part jamais au navigateur. La conclusion ne change pas |

## Les sept mineurs

| # | Le défaut | La correction |
|---|---|---|
| **49** | `simulation.ts:231` — *« un dossier, ou la base »*, branche morte depuis la 4.3 | *« la base et son environnement, et rien d'autre »* |
| **50** | `match-store-db.ts:355` **et** `20261129120000_match.sql:176` — *« son nom de dossier »*, à deux endroits, et les deux se contredisaient quatre lignes plus bas | *« son nom »*, avec `idOfShipped('mate-in-nine')` écrit en clair ; l'argument sur *« relancer la commande »* devient *« rejouer les migrations »* |
| **51** | `saved-match.test.ts:43` et `:65` — *« a committed position »*, *« plays its committed files »* | *« a shipped start of a match »*, *« what the repository ships »*. ⚠️ **La citation de l'utilisateur du 2026-10-21 est intacte** : seule son attribution a été datée, pour dire pourquoi ses mots disent encore « position commitée » |
| **52** | `packages/cards/armies-deployed.test.ts:148` — *« the one the committed file holds »* | *« the one the seed migration holds »* |
| **53** | `apps/web/lib/__tests__/simulation.test.ts:142` — *« puisqu'elle vit sur le disque »* | la porte la garde — en mémoire pour ce test, en base en production |
| **54** | la migration `:218` et `supabase/tests/match.test.sql:74` — deux arguments au présent sur *« les fichiers du dépôt »* | les deux débuts que la migration de seed pose ; et l'argument faux est retiré du test SQL |
| **55** | `scripts/documented-paths.test.ts:279` — `position` manquait aux sujets du garde-fou, le mot même que la 4.3 a remplacé | ajouté, dans une constante `SAYS_COMMITTED` que les deux tests partagent |

## Le garde-fou lit maintenant des PHRASES, et c'est mesuré

La passe 7 avait chiffré la question laissée ouverte — *zéro faux positif* — et recommandé le changement. Il est fait, et **le réglage a demandé trois essais**, chacun mesuré :

| Ce qu'on exempte quand une date est écrite | Ce que ça donne |
|---|---|
| le **bloc** de commentaire entier | ⛔ une affirmation fausse glissée dans un docblock daté passe — **0 test rouge**, mesuré |
| la phrase **et sa voisine** | ⛔ la même, écrite à côté de la phrase datée, passe — **0 test rouge**, mesuré |
| **la phrase seule** | ✅ elle est vue, et **aucun faux positif** sur les 224 fichiers |

C'est le troisième qui est posé. **Et je l'ai cassé aux trois endroits qui comptent**, la phrase coupée sur deux lignes comme elle l'était :

| Où | Résultat |
|---|---|
| dans le bloc **daté** de `home.ts`, celui que je venais de corriger | **1 test rouge nommément** — `does not hide the same claim by wrapping it over two lines` |
| dans le bloc daté de `apps/web/lib/simulation.ts` | **1 test rouge nommément**, le même |
| dans un fichier de **test**, `scripts/match-command.test.ts` | **1 test rouge nommément**, le même |

**Les trois rougissent par le test NEUF, et par lui seul** : l'ancien, qui lit des lignes, ne les voit dans aucun des trois cas. C'est la preuve que ce test attrape ce qui est passé cinq fois, et pas autre chose.

Trois mots entrent dans `GONE` avec lui — `empêchait`, `servaient`, `back then` —, et **une date**, `2026-`. Sans elle le garde-fou refusait les docblocks écrits exprès pour le satisfaire : ils citent l'affirmation fausse pour dire qu'elle l'était.

**Le prix, dit en clair** : une phrase d'histoire doit désormais porter sa date ou son verbe au passé **elle-même**, et non trois lignes plus loin. C'est une contrainte d'écriture, et c'est ce qu'on veut d'un commentaire.

## Les mesures, après la passe 7

| Commande | Résultat |
|---|---|
| `npm test` | **82 fichiers, 2635 tests, 0 échec** *(un test de plus : le garde-fou par phrases)* |
| `npm run coverage` | **100 %** — 4381 instructions, 3036 branches, 782 fonctions, 3713 lignes |
| `npm run db:test` | **89 PASS** |
| `npm run typecheck` · `typecheck:engine` · `lint` · `check-cards` | 0 erreur, 0 avertissement, `no problem in 38 cards` |
| `screen.test.tsx` | **101** tests, mesuré — le chiffre contesté |

Les quatre fichiers cassés pour mesurer sont remis, `diff -q` muet. Rien n'est stagé, rien n'est commité. Aucune partie créée en base.
