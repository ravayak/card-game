# Compte rendu — STORY 4.1.7 · Les parties de référence, commitées

## Statut : ✅ **DONE** — 2026-10-30, review close

*Écrit le 2026-10-28, **récrit le 2026-10-30** après la relecture. **Rien n'est commité, rien n'est stagé.***

> ### Ce que la relecture a trouvé, et ce que j'en ai fait
>
> Verdict de la première passe : ⚠️ **CONFORME AVEC RÉSERVES** — 1 bloquant, 1 majeur, 5 mineurs. **Les sept sont traités.** Le rapport est dans [`REVIEW-STORY-4.1.7.md`](./REVIEW-STORY-4.1.7.md).
>
> | # | Ce qu'elle a trouvé | Ce que j'ai fait |
> |---|---|---|
> | 1 🔴 | **le curseur ratait ce pour quoi il avait déménagé** : `packages/simulation/replay.json` n'était dans aucune règle de `.gitignore`, donc la story **dégradait** le code d'avant — l'ancien curseur vivait dans `matches/`, que git ignore | la ligne posée dans `.gitignore`, **et un test qui demande à git** — `git check-ignore` sur le chemin que `cursorAt()` rend, avec son **cas témoin** sur la référence commitée. Les deux moitiés éprouvées par mutation |
> | 2 🟠 | le refus « nom déjà pris » imprimait le dossier du **paquet**, donc conseillait de déplacer un dossier qui n'existe pas sous `CARD_SIMULATION` | **plus aucun dossier n'est nommé.** `replaysToWriteNamed()` n'aurait pas été plus juste : une référence se lit dans **deux** dossiers, donc nommer l'un serait faux une fois sur deux |
> | 3 🟡 | **trois sœurs** de l'assertion toujours vraie que j'avais corrigée moi-même | les trois remplacées par une lecture de ce que **cette exécution** écrit, ou de la **grandeur** que la règle change — le nom libre et les 54 coups que la page montre encore |
> | 4 🟡 | **quatre comptes de rouges sous-déclarés** dans le tableau ci-dessous | remesurés **sur la suite entière** : c'était la faute, j'avais compté sur des suites partielles. Les quatre sont corrigés, et le tableau dit maintenant d'où vient chaque chiffre |
> | 5 🟡 | deux fichiers du moteur modifiés qui appartiennent au lot de la **4.1.4** | ce sont des **commentaires seuls** — des chemins de cartes devenus `grove/1.json`, `cycle/1.json`. Je ne les touche pas ; **ils sont à committer avec la 4.1.4, pas avec celle-ci**, et c'est dit ici pour que le découpage du commit le sache |
> | 6 🟡 | un **onzième écart** non déclaré : le piège 6 se fermait tout seul, comme les 4 et 10 | écrit dans la liste des écarts de la story, à côté des deux autres |
> | 7 🟡 | le **PRD §11** ne disait pas que le récit est désormais livré tout joué, et le §6 de la story nommait un fichier renommé | une entrée ajoutée à l'encadré du PRD, avec la ligne de commande ; le nom de fichier corrigé, avec la date du renommage |

---

## En une phrase

Le dépôt livre désormais **une vraie partie à rejouer** — `packages/simulation/replays/mate-in-nine/`, la partie du §11 du PRD, 54 coups, mat au dernier — lue en plus du bac à sable `matches/`, avec le verbe `keep-as` pour en fabriquer d'autres, une carte à part dans la page, et une porte qui refuse tout ce qui écrirait une référence.

---

## Les mesures, prises en dernier

| Commande | Résultat |
|---|---|
| `npm test` | **58 fichiers · 2 280 tests · 0 échec** *(2 de plus : le curseur contre git, et son cas témoin)* |
| `npm run coverage` | **100 %** — `Statements 3832/3832` · `Branches 2601/2601` · `Functions 635/635` · `Lines 3258/3258` |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run build` | `✓ Compiled successfully` · `ƒ /simulation` · `ƒ /api/simulation` |
| `npm run check-cards` | `no problem in 38 cards` |
| `ls -A packages/simulation/matches/` | **vide** |
| `git status --short \| grep -c '^[MADR]'` | **0** — rien n'est stagé |

---

## Les fichiers livrés

### Neufs

| Fichier | Son rôle |
|---|---|
| `packages/simulation/replays/mate-in-nine/match.json` | **la partie de référence, commitée** — 54 coups, 17 cartes figées, `{ "winner": "lower", "because": "checkmate" }` |
| `packages/simulation/src/replays.test.ts` | le test qui **rejoue** les références et exige le mat |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `packages/simulation/src/home.ts` | `REPLAYS` · `replayRoots()` · `replayAt()` · `replaysToWriteAt()` · `replaysNamed()` · `replaysToWriteNamed()` |
| `packages/simulation/src/on-disk.ts` | `readMatch` (les deux dossiers) · `cursorAt` (un fichier à la racine) · `keepReference` · `replaysOnDisk` · `referencesListedOnDisk` · `keepCursor` simplifié |
| `packages/simulation/src/saved-match.ts` | le verbe `keep-as` et `keptAs()` · `Answer.kept` · `checkedToWrite` · `openCursor` refait · `replayOpen` · `A_TYPED_NAME` partagé · la phrase qui nomme les deux dossiers |
| `packages/simulation/src/verbs.ts` | `KEEP_AS` et son entrée dans `MATCH_VERBS`, avec sa forme et son exemple |
| `scripts/match.ts` · `apps/web/lib/simulation.ts` | la porte `checkedToWrite`, puis `keepReference` |
| `apps/web/lib/simulation.ts` | `Simulation.references` |
| `apps/web/lib/simulation-line.ts` | `fromGroup` · `A_REFERENCE` · `ONE_OF_YOURS` |
| `apps/web/components/simulation/matches.tsx` | `MatchesKind` et `LOOKS` — **une seule carte pour les deux listes** |
| `apps/web/components/simulation/replay-bar.tsx` · `screen.tsx` | la seconde carte, et le groupe dans la barre |
| `Docs/commandes/match.md` · `replay.md` · `simulation.md` | le verbe, les deux dossiers, le curseur, la troisième carte, les six messages |
| `.claude/rules/language.md` · `project-structure-module-organization.md` · `build-test-dev-commands.md` | le glossaire, l'arborescence, la consigne de l'agent |
| `scripts/documented-errors.test.ts` | `SENTENCES_WATCHED` 77 → **83** · `ROWS_WRITTEN_DOWN` 95 → **99** |
| `.gitignore` | **la ligne du curseur** *(2026-10-30)* — et le mot « table de jeu » de son commentaire, interdit par `language.md`, remplacé par « simulation » |
| `Docs/PRD.md` §11 | l'encadré dit que le récit est **livré tout joué**, avec la ligne qui le rejoue |
| `planning-artifacts/EPIC-04-application-et-plateau.md` | la 4.1.7 en cours, **et les trois statuts périmés de la 4.1.1, 4.1.3 et 4.1.4 corrigés** |

Les tests touchés : `on-disk.test.ts`, `saved-match.test.ts`, `verbs.test.ts`, `replay.test.ts`, `simulation.test.ts`, `simulation-line.test.ts`, `screen.test.tsx`.

---

## Les deux comptes surveillés, et d'où ils viennent

**Ils ne sont pas recomptés à la main : ils sont mesurés, et chacun s'explique exactement.**

| | Avant | Après | Ce qui explique l'écart |
|---|---|---|---|
| `SENTENCES_WATCHED` | 77 | **83** | **six** `new Error` neufs : quatre dans `keptAs` *(nom manquant, second mot, nom mal écrit, `at` refusé)* et deux dans `checkedToWrite` |
| `ROWS_WRITTEN_DOWN` | 95 | **99** | **quatre** lignes de commande neuves dans `Docs/commandes/match.md`, celles de `keep-as` |

Les deux refus de `checkedToWrite` sont documentés dans le tableau des messages **sans ligne de commande** — aucune ligne du document ne les provoque, parce que le tableau se joue sur une partie ordinaire et qu'une partie ordinaire n'est pas une référence.

---

## Les mutations — la ligne cassée, et les rouges par leur nom

**Chaque règle que cette story pose a été éprouvée en cassant la ligne qui la tient.** Le texte exact de chaque mutation est donné, pour qu'elle se rejoue.

> ### ⚠️ Les comptes sont ceux de la SUITE ENTIÈRE — et quatre étaient faux
>
> *Corrigé le 2026-10-30, constat 4 de la relecture.*
>
> La première version de ce tableau comptait sur les **suites que j'avais lancées** — `packages/simulation`, `apps/web/lib`, parfois un seul fichier. Quatre chiffres étaient donc sous-déclarés, et le pire d'un facteur douze : la mutation du Mage rougit **12** tests, pas 1, parce que je ne l'avais jouée que contre `replays.test.ts`.
>
> **Les écarts allaient tous dans le bon sens — plus de preuve que promis —, et ça n'excuse rien** : un compte rendu se confronte au code, donc un chiffre faux oblige le relecteur à tout remesurer. Les quatre sont remesurés sur `packages scripts apps/web` ; les dix autres sont ceux que la relecture a rejoués sur la suite entière et confirmés.

| La ligne cassée | Rouges | Lesquels |
|---|---|---|
| `readMatch` → `readFileSync(matchesAt(id, LOG), 'utf8')` *(ne regarde plus que `matches/`)* | **5** *(remesuré)* | `reads a match out of either folder, the sandbox first` · `refuses to play on a reference…` · `replays one, and the cursor lands at the root…` · **`writes a full replay of a reference into matches/…`** · `keeps its position as a situation…` |
| `readMatch` → le ternaire inversé *(`replays/` passe devant)* | **1** | `lets a match of ones own win over a reference of the same name` |
| `replaysOnDisk` → `for (const root of replayRoots().slice(0, 1))` | **6** | `lists the ones the package ships, even from an empty sandbox` · `adds the ones the sandbox holds WITHOUT hiding…` · `shows them as a list does…` · `shows the ones the repository ships, in a list of their own` · `refuses to play on a reference…` · `refuses to rename or delete one` |
| `checkedToWrite` → `if (false)` *(premier refus)* | **6** | les quatre `refuses %s, and says what to do instead` · `refuses to play on a reference…` · `refuses to rename or delete one` |
| `checkedToWrite` → `if (false)` *(second refus)* | **1** | `refuses a keep-as whose name is already a reference, and never overwrites it` |
| `keptAs` → `kept: { ...saved }` *(l'identifiant n'est plus récrit)* | **2** | `hands back the same match under the name typed, which IS its id` · `writes a reference when keep-as is typed…` |
| `keepCursor` → le curseur écrit **aussi** dans `matchesAt(id, CURSOR)` | **4** | `plays a match, replays it in both directions…` · `writes both files, leaves the cursor alone…` · `is one file at the root, which the next cursor writes over` · `replays one, and the cursor lands at the root and not in the committed folder` |
| `keepReference` → sans `{ flag: 'wx' }` | **1** | `writes a reference where THIS run writes, and never over one that is there` |
| `keptAs` → `void upTo` *(`at` accepté)* | **3** *(remesuré)* | `refuses at: a reference is the whole match` · **`watches the number of files and of sentences…`** · **`comes out of \`npm run match -- … at 0 keep-as mon-essai\`, word for word`** |
| `keptAs` → `void name` *(n'importe quel nom accepté)* | **4** *(remesuré)* | `refuses a missing name, a second word, and a name that is not lowercase-and-hyphens` · `cannot take the name of a match, because a clock holds T and Z` · **`watches the number of files and of sentences…`** · **`comes out of \`npm run match -- … keep-as Ma_Partie\`, word for word`** |
| `replayAnswer` → lit le journal sans `replayOpen` | **1** | `plays on, start included, when a cursor names a match that is gone` |
| `fromGroup` → le ternaire inversé | **4** | les deux `which list a replayed match comes from` · `names the group the replayed match comes from` · `and says it is one of yours when it is` |
| `openCursor` → `return { id: id as string, at }` *(l'identifiant n'est plus vérifié)* | **1** | `is no replay at all when the cursor file says no match, or no move` |
| **une RÈGLE DU MOTEUR** : `[MAGE]: { …, stepsUpTo: 3 }` | **12** *(remesuré)* | dont `mate-in-nine — the game PRD §11 tells… ends on a checkmate, won by the lower camp` — celui que cette story ajoute. Les onze autres existaient déjà : `TURN 9 — THE MATE…`, `AND THE ARCHER IS WHAT MATES…`, `DOES NOT mate a Mage…`, `the Mage teleports two squares…` *(×2)*, `the Mage, cornered…`, `the classes of hero…` *(×2)*, `the criterion of Epic 2…` *(×2)*, `and the mate of the game played holds…` |
| **la ligne retirée de `.gitignore`** *(2026-10-30)* | **1** | `is ignored by git where the package writes it, with no detour` |
| **une règle trop large** : `packages/simulation/` ignoré en entier *(le cas témoin)* | **1** | `and the committed reference match beside it is NOT ignored` |
| `checkedToWrite` → le refus « nom déjà pris » renomme un dossier *(2026-10-30)* | **1** | `refuses a keep-as whose name is already a reference, without naming a folder` |

### ⚠️ Un de mes tests regardait à côté de ce que son titre annonce — et c'est la mutation qui l'a dit

Le test `replays one, and the cursor lands at the root and not in the committed folder` vérifiait qu'aucun `replay.json` n'apparaissait dans `packages/simulation/replays/mate-in-nine/`. **Cette assertion était vraie quoi qu'il arrive** : sous `CARD_SIMULATION`, un curseur posé « dans le dossier de la partie » atterrit dans le bac à sable, jamais dans le paquet. En cassant la ligne, ce test **ne rougissait pas**.

Corrigé : il vérifie maintenant `$home/matches/mate-in-nine/replay.json`, qui est l'endroit où la mauvaise version écrirait. Rejoué : le test rougit, et il passe de 3 rouges à 4.

C'est exactement la seconde forme que la règle du dépôt décrit — *« une assertion qui regarde à côté »* —, et c'est la mutation qui l'a trouvée, pas une relecture.

### Et les deux mutations que la relecture a ajoutées

| La ligne cassée | Rouges | Ce que ça dit |
|---|---|---|
| `replaysToWriteAt` → `dataAt(REPLAYS, …)` *(le piège 1 de la story)* | **3**, dont `writes a reference where THIS run writes, and never over one that is there` | le piège le plus cher de ce paquet est tenu |
| le curseur dans `.gitignore` | **0** à la première passe — **1 maintenant** | c'était le constat 1, et c'est fermé |

### Une mutation qui ne tue rien, et c'est normal

`[MAGE]: { …, stepsUpTo: ONE_SQUARE }` — un Mage **plus faible** — donne **0 rouge**. C'est juste : moins de cases de fuite laisse le mat intact. Ce test attrape une règle qui **casse** le mat, pas toute règle qui bouge, et c'est ce qu'on lui demande.

---

## Ce qui a été vérifié soi-même, et comment

**Toute la recette a tourné sous `CARD_SIMULATION=$(mktemp -d)`, dans un dossier vide, et le bac à sable a été rangé.**

| Ce que j'ai fait | Ce que j'ai vu |
|---|---|
| `replay --from mate-in-nine` depuis un dossier **vide** | `replaying mate-in-nine — 54 moves` — le paquet la livre, le détour ne la cache pas |
| `next` ×3, `back`, `end` | `> 3/54 upper endTurn`, puis `< 3/54 undone:`, puis `at the end — 54 moves played` |
| `replay full mate-in-nine` | les deux fichiers dans `$W/matches/mate-in-nine/` — **pas** dans le paquet |
| `mate-in-nine lower endTurn` | `mate-in-nine is a reference match: it can be replayed, not played — try --from mate-in-nine`, **code 1**, et `matches/mate-in-nine/` ne porte que les deux fichiers de rejeu complet, **aucun `match.json`** |
| `mate-in-nine rename` · `mate-in-nine delete` | refusés, même phrase |
| `mate-in-nine save-as depuis-la-reference` | **accepté** — `7 pieces, lower opens, seed 2026` |
| une partie à soi, puis `keep-as mon-essai` | `kept … — 2 moves` · `replay it with: --from mon-essai` · `commit it, or it stays on this machine only` |
| `replaysOnDisk()` sous le détour | `mate-in-nine · mon-essai` — **les deux**, alors que `$W/replays/` n'en porte qu'une. C'est la preuve que les deux dossiers sont lus |
| `replay --from mon-essai` | `replaying mon-essai — 2 moves` |
| `git status` sur `packages/simulation/replays/` | seule la référence neuve, non suivie. **Rien n'a sali le dépôt** |

**Comment la partie a été fabriquée.** Les 54 coups viennent de `packages/cards/armies-deployed.test.ts` *(story 3.20)* et n'ont **pas** été inventés : `start-from armies-deployed`, puis dix-huit lignes de `npm run match` — six actions par tour, neuf tours —, chacune vérifiée sans `refused`. Puis `rename "le mat du §11 du PRD"` et `keep-as mate-in-nine`. L'issue a été lue sur `full-replay.json` : `{"winner":"lower","because":"checkmate","atMove":54}`.

---

## Ce sur quoi je demande au relecteur d'insister

1. **Le désaccord que j'ai trouvé entre `standingOf` et `replayAnswer`**, et la façon dont je l'ai réglé. `replayOpen` **avale aussi un journal abîmé**, là où la commande disait avant *« match.json is not readable: delete it »*. J'ai jugé que la cohérence des deux lecteurs valait mieux que cette phrase-là, et que rien ne devient inatteignable — `delete` efface un journal illisible depuis la 4.1.3. **C'est un arbitrage, pas une évidence.**
2. **La carte des références porte « sauvegarder la position ».** Le croquis du §5 de la story n'en dessine qu'un bouton ; le tableau du §4 autorise `save-as`. J'ai suivi le tableau. À trancher.
3. ~~**La recette du navigateur n'a pas été cliquée**~~ — **la relecture l'a faite**, sur le port 3177, sans toucher au serveur de l'utilisateur. Ce point est levé.
4. **`checkedToWrite` lit `words[0]`**, donc elle juge la partie que la **ligne nomme**, et non celle que l'`Answer` écrit. Conséquence voulue : `<référence> at 3 lower move:…` est **refusé** alors qu'il écrirait une partie neuve avec un identifiant d'horloge. La story le demande *(« sur une référence, c'est refusé »)*, mais c'est la lecture la plus stricte, et elle se discute.
5. **J'ai corrigé quatre statuts périmés dans `EPIC-04`** — 4.1.1, 4.1.3 et 4.1.4 étaient encore marqués « à valider » alors qu'elles sont closes. Hors périmètre au sens strict ; je l'ai fait parce qu'un document faux est pire qu'un document vide.

7. **Le refus « nom déjà pris » ne nomme plus aucun dossier** *(2026-10-30)*. C'est un **arbitrage**, pas une évidence : `replaysToWriteNamed()` aurait été juste quand la référence qui bloque est dans le bac à sable, et faux quand c'est celle du dépôt — les deux arrivent. J'ai préféré retirer le conseil plutôt que le déplacer. Le refus de `save-as`, lui, garde son chemin : il porte le même défaut en plus petit, et il appartient à la 4.1.3.

8. **Le test du curseur demande à `git`**, par `spawnSync`. C'est le seul test du paquet qui lance un sous-processus, et il dépend donc d'un `git` présent et d'un dépôt. Les deux le sont ici ; si ça gênait, la forme de repli serait de lire `.gitignore` en texte — moins bonne, parce qu'elle ne répond pas à la question posée.
6. **`npm run replay -- full <une référence>`** écrit dans `matches/<nom>/`, donc crée un dossier **sans `match.json`**. `matchesOnDisk()` le filtre et il n'apparaît dans aucune liste — mais c'est un dossier orphelin que seul `delete` d'une partie du même nom emporterait, et il n'y en a pas. Vérifier que ça ne gêne personne.

---

## Ce qui n'a pas été fait

- **Plusieurs rejeux ouverts à la fois** — hors périmètre, et le fichier unique le rend définitivement impossible *(§2 de la story)*.
- **Dériver depuis une référence** — refusé, comme la story le demande. Le point 4 ci-dessus en discute la rigueur.
- **Plusieurs parties de référence livrées** — une seule, et `keep-as` permet d'en ajouter sans story.
- **Pas de bump de version** — tout est l'outil de développement *(`.claude/rules/version-bump.md`)*. `packages/simulation/`, `scripts/`, `apps/web/app/simulation/`, `apps/web/lib/simulation*.ts`, `apps/web/components/simulation/` : rien de ce que voit le joueur.
- **Les archives ne bougent pas** : la story 3.20 et ses fichiers gardent le vieux nom `sample-game` là où ils le portent.
- **Les deux fichiers du moteur ne sont pas de ce lot** *(constat 5)*. `packages/engine/src/classes/hero-class.ts` et `packages/engine/src/match/triggers.test.ts` ne portent que des **commentaires** — des chemins de cartes devenus `grove/1.json`, `hardwood/1.json`, `awaken/1.json`, `cycle/1.json`. C'est la **4.1.4** qui les a rendus nécessaires. Je ne les touche pas : **ils vont dans le commit de la 4.1.4**, et ce compte rendu le dit pour que le découpage le sache.

---

## Les écarts par rapport à la story

**Ils sont tous dans la story elle-même**, section « Les écarts par rapport au plan », avec leur raison — dix écarts, dont **deux pièges du plan qui étaient simplement faux** *(le 4 et le 10)*, et un qui se ferme tout seul par la règle du nom *(`freeName`)*. Chaque raison a été **essayée** avant d'être écrite : aucune ne dit « c'est intenable ».
