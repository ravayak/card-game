# Review — STORY 4.1.7 : Les parties de référence, commitées

*Relu le 2026-10-29.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-10-30

Les sept constats sont traités, et les corrections ont été **vérifiées**, pas crues.

- **Le bloquant.** `packages/simulation/replay.json` est désormais ignoré — `git check-ignore` rend 0, et le `git status` d'un `npm run replay -- --from mate-in-nine` **sans détour** ne montre plus rien. La règle est tenue par un test qui **demande à git**, pas à une chaîne recopiée, avec son cas témoin sur la partie de référence commitée. Retirer la ligne du `.gitignore` fait rougir ce test nommément : `1 failed | 40 passed`, *« is ignored by git where the package writes it, with no detour »*.
- **Le majeur.** Le refus « nom déjà pris » ne nomme plus aucun dossier, et l'arbitrage est écrit sur place : une référence se lit dans **deux** dossiers, donc en nommer un serait faux une fois sur deux.
- **Les cinq mineurs** sont traités, dont les trois sœurs de l'assertion toujours vraie, et les quatre comptes de rouges remesurés sur la suite entière — ils étaient comptés sur des suites partielles.

**Avant** : couverture en échec sur un `git status` sali, 2 278 tests. **Après** : **2 280 tests · 0 échec · 58 fichiers · couverture 100 % (3832 / 2601 / 635 / 3258)**, mesurés après la dernière modification.

## Verdict : ⚠️ **CONFORME AVEC RÉSERVES**

Le cœur de la story tient, et il tient bien : le dépôt livre enfin une vraie partie, c'est **exactement** celle du §11 du PRD, la porte qui refuse d'écrire une référence est posée aux **deux** points d'entrée et je l'ai franchie pour de vrai par les deux, et les quatorze mutations annoncées rougissent toutes — y compris celle qui compte, la règle du Mage. Mais **le déménagement du curseur rate son propre but** : il a quitté un dossier commité pour atterrir dans un autre, `packages/simulation/replay.json` n'est pas dans `.gitignore`, et un `npm run replay` sans détour salit maintenant un `git status` que l'ancien code gardait propre.

---

## Les mesures

Toutes refaites, aucune reprise du compte rendu.

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(compté par `npx vitest run --reporter=json`)* | **58 fichiers · 2 278 tests · 0 échec** — conforme |
| `npm run coverage` | **100 %** · `Statements 3832/3832` · `Branches 2601/2601` · `Functions 635/635` · `Lines 3258/3258` — les quatre chiffres annoncés, au test près |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run build` | `✓ Compiled successfully in 682ms` · `ƒ /simulation` · `ƒ /api/simulation` |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run replay -- --from mate-in-nine` *(bac à sable vide)* | `replaying mate-in-nine — 54 moves` |
| `git diff --cached --name-only \| wc -l` | **0** — l'index était vide en arrivant, il l'est en partant |
| `ls -A packages/simulation/matches/` | **vide**, avant et après ma relecture |

Après les seize mutations, l'arbre a été restauré et la suite relancée : **2 278 tests, 0 échec**. `packages/simulation/replays/` ne porte que `mate-in-nine/match.json`, `packages/simulation/matches/` est vide, aucun serveur ne tourne.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `replays/mate-in-nine/match.json` est commité, et un test le rejoue jusqu'au mat | ✅ | Le fichier est là, non suivi, prêt à committer. `replays.test.ts:78` lit `played.over` et obtient `{ winner: LOWER, because: 'checkmate' }` sur 54 coups |
| La simulation lit les deux dossiers ; `matches/` passe devant | ✅ | `readMatch` *(`on-disk.ts:88-89`)*. Mutation M1 *(ne regarde plus que `matches/`)* : **5 rouges**. Mutation M2 *(ternaire inversé)* : **1 rouge**, `lets a match of ones own win over a reference of the same name` |
| Une collision de noms est impossible | ✅ | `A_TYPED_NAME = /^[a-z0-9][a-z0-9-]*$/` *(`saved-match.ts:1109`)* ; une horloge porte un `T` et un `Z`. Vérifié : `keep-as 2026-10-28T11-17-54-595Z` est refusé |
| **Aucune ligne n'écrit jamais dans `replays/`, sauf `keep-as` — curseur et rejeu complet compris** | ✅ **à la lettre** | Après `--from`, `next`, `back`, `end`, `full`, `save-as`, `rename`, `delete` et un coup joué sur la référence, `find $W` ne montre que `$W/replay.json`, `$W/positions/`, `$W/matches/mate-in-nine/full-replay.*`. Le dossier commité ne gagne rien |
| …mais **le curseur ne salit pas `git status`** *(le but affiché du §2)* | ❌ | **Constat 1.** Mesuré : `npm run replay -- --from mate-in-nine` sans détour fait apparaître `?? packages/simulation/replay.json` |
| `/simulation` montre deux cartes, et la barre dit de quel groupe vient la partie | ✅ | Page servie sur 3177 et lue : « Vos parties » / « Les parties de référence », deux `aria-label` distincts, et la barre imprime `coup 0 sur 54 · mate-in-nine · une partie de référence` |
| `sample-game` s'appelle `armies-deployed`, partout sauf dans les archives | ✅ | Commit `73b4a4e`. Aucun `sample-game` hors `implementation-artifacts/` *(constat 7 pour l'exception)* |
| Les mesures sont vertes, couverture à 100 % comprise | ✅ | Tableau ci-dessus |

### La partie de référence est bien celle du §11 — vérifié ligne à ligne

C'est le point sur lequel j'ai le plus insisté, et il est propre.

- **Les pièces sont celles du document.** `f3` et `d6` forteresses, `d1:hunter@lower/hero:hunter`, `e8:mage@upper/hero:mage`, archer `b1` en `ray:4:n`, éclaireur `b2`, hallebardiers `c2`/`e2`/`d7`, fronde `f7`. Le héros d'en face est bien un **Mage**, pas un héros sans classe — c'est précisément ce qui avait rendu un faux test invisible trois jours à la 3.20.
- **Les 54 coups viennent de `packages/cards/armies-deployed.test.ts`**, et je les ai confrontés un par un au tableau `turn(...)` des lignes 229-244 : même ordre, même `blink:g8` au tour 5, même `attack:d3:c2` au tour 7, même `g6:g7` au tour 9. Neuf tours × six lignes = 54. Rien n'est inventé.
- **Le titre porte le numéro de section** : `mate-in-nine — the game PRD §11 tells, from the deployment to the mate`.
- **Le test épingle ce que le récit démontre**, pas seulement le mat : `halberdier-2` en `g7`, **`archer-1` toujours en `e4`**, héros adverse en `g8`. C'est la leçon du §11 — ce n'est pas la pièce qui donne l'échec qui tue.
- **Et il sert à quelque chose** : `[MAGE]: { …, stepsUpTo: 3 }` le fait rougir *(mutation M14)*.

---

## Les mutations — rejouées une par une, la suite entière, rouges nommés

Les quatorze du compte rendu, plus deux à moi. **Aucune ne survit.**

| # | La ligne cassée | Rouges mesurés | Annoncés |
|---|---|---|---|
| M1 | `readMatch` → `readFileSync(matchesAt(id, LOG), 'utf8')` | **5** | 4 — *un de moins qu'en réalité* |
| M2 | `readMatch` → ternaire inversé | **1** `lets a match of ones own win over a reference of the same name` | 1 ✅ |
| M3 | `replaysOnDisk` → `replayRoots().slice(0, 1)` | **6** | 6 ✅ |
| M4 | `checkedToWrite`, premier refus → `if (false)` | **6** | 6 ✅ |
| M5 | `checkedToWrite`, second refus → `if (false)` | **1** | 1 ✅ |
| M6 | `keptAs` → `kept: { ...saved }` | **2** | 2 ✅ |
| M7 | `keepCursor` écrit **aussi** dans `matchesAt(id, CURSOR)` | **4** | 4 ✅ |
| M8 | `keepReference` sans `{ flag: 'wx' }` | **1** | 1 ✅ |
| M9 | `keptAs` → `void upTo` *(`at` accepté)* | **3** | 1 — *deux de plus, dans `documented-errors`* |
| M10 | `keptAs` → `void name` | **4** | 2 — *idem* |
| M11 | `replayAnswer` lit le journal sans `replayOpen` | **1** | 1 ✅ |
| M12 | `fromGroup` → ternaire inversé | **4** | 4 ✅ |
| M13 | `openCursor` → `return { id: id as string, at }` | **1** | 1 ✅ |
| M14 | **règle du moteur** : `[MAGE]: { …, stepsUpTo: 3 }` | **12**, dont `mate-in-nine — the game PRD §11 tells… ends on a checkmate, won by the lower camp` | 1 — *le compte rendu n'a compté que celui-là* |
| **M15** *(à moi)* | **piège 1 de la story** : `replaysToWriteAt` → `dataAt(REPLAYS, …)` | **3**, dont `writes a reference where THIS run writes, and never over one that is there` | — |
| **M16** *(à moi)* | le curseur dans `.gitignore` | **0** — *rien ne lit `.gitignore`, voir constat 1* | — |

Le piège 1 — *« `replaysAt` n'est pas `replaysToWriteAt` »*, celui que la story dit avoir déjà payé deux fois — est donc bien tenu par des tests. *(M15 a écrit quatre dossiers dans `packages/simulation/replays/` pendant son tour : je les ai retirés, le dossier ne porte plus que `mate-in-nine`.)*

---

## La porte, essayée pour de vrai — par les deux bouts

La story insiste : *« en oublier un laisse le défaut silencieux dans la moitié de l'application »*. Les deux appellent `checkedToWrite` **avant** la première écriture — `scripts/match.ts:49` et `apps/web/lib/simulation.ts:161` — et ce sont les deux seuls endroits du dépôt qui appellent `keepMatch`, `forgetMatch` ou `keepReference`.

| Essayé, sous `CARD_SIMULATION=$(mktemp -d)` | Ligne de commande | Page *(`POST /api/simulation`)* |
|---|---|---|
| `mate-in-nine lower endTurn` | refusé, **code 1** | `failed: true`, même phrase |
| `mate-in-nine rename "x"` | refusé | refusé |
| `mate-in-nine delete` | refusé | refusé |
| `mate-in-nine keep-as copie` | refusé | refusé |
| `mate-in-nine at 3 lower consecrate:white` *(dériver)* | refusé, **code 1** | — |
| `mate-in-nine save-as <nom>` | **accepté** — écrit une position | **accepté** |
| **`matches/mate-in-nine/match.json` est-il né ?** | **non** | **non** |

La phrase est la même partout : `mate-in-nine is a reference match: it can be replayed, not played — try --from mate-in-nine`.

---

## La recette du navigateur — faite, celle que le compte rendu n'avait pas faite

Le développeur l'a déclarée non cliquée. Je l'ai faite : `npx next start apps/web -p 3177` sur la version construite, sous `CARD_SIMULATION` pointant un dossier vide. **Jamais le port 3000**, et le serveur est éteint — `ss -ltn` ne montre plus rien sur 3177.

| Ce que j'ai vu | |
|---|---|
| deux cartes, deux titres, deux phrases | `Vos parties` / `jouées sur cette machine` · `Les parties de référence` / `commitées dans le dépôt — on les rejoue, on n'y joue pas` |
| deux listes déroulantes **distinctes** | `aria-label="a match to open"` et `aria-label="a reference match to open"` |
| `mate-in-nine` visible depuis un bac à sable **vide** | `GET /api/simulation` → `references: [{id: 'mate-in-nine', played: 54, name: 'le mat du §11 du PRD'}]`, `matches: []` |
| la carte des références n'a ni « renommer » ni « supprimer » | `matches.tsx:160,174` — `kind === 'reference' ? null : …` |
| la barre de rejeu nomme le groupe | `coup 0 sur 54 · mate-in-nine · une partie de référence` |
| rien n'est sorti du bac à sable | `find $W2` → `replay.json`, `positions/depuis-ref.json`, et rien d'autre |

Ce qui reste non vérifié : **l'apparence** des deux cartes l'une sous l'autre, que seul un œil peut juger. Le reste du croquis du §5 est tenu, et par le HTML rendu et par les 65 tests de `screen.test.tsx`.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 **bloquant** | `packages/simulation/src/on-disk.ts:101` + `.gitignore` | **Le curseur rate le but pour lequel il a déménagé — et c'est une régression.** `cursorAt()` écrit `packages/simulation/replay.json` quand il n'y a pas de détour, et **ce fichier n'est dans aucune règle de `.gitignore`** : `git check-ignore -v packages/simulation/replay.json` rend 1. Mesuré en le lançant : `npm run replay -- --from mate-in-nine` sans détour fait apparaître `?? packages/simulation/replay.json`. L'ancien curseur, lui, s'écrivait dans `matches/<id>/replay.json`, et `packages/simulation/matches/` **est** ignoré *(`.gitignore:27`)* : l'ancien code gardait `git status` propre pour une partie à soi, le neuf le salit. Le §2 de la story dit mot pour mot *« un signet dedans salissait `git status` à chaque `replay --from` »* et `on-disk.ts:97` le répète — c'est encore vrai, le dossier a juste changé. La story écrit aussi *« Le `.gitignore` n'est pas touché »*, mais cette phrase est au §Contexte, écrite avant que le §2 ne déplace le curseur : les deux se contredisent | Une ligne `packages/simulation/replay.json` dans `.gitignore`, et **un test qui la lit** — aucun ne lit ce fichier aujourd'hui, et la recette a tourné sous détour, où le curseur tombe dans le bac à sable. C'est exactement le cas que *« une règle neuve se teste avant d'être vérifiée à la main »* décrit |
| 2 | 🟠 majeur | `saved-match.ts:1072` *(`checkedToWrite`)* | **Le refus « nom déjà pris » nomme un dossier qui n'existe pas, dans le mode que les agents sont obligés d'employer.** Le message imprime `replaysNamed()`, qui est **toujours celui du paquet** — son propre commentaire le dit : *« Toujours celui du PAQUET, jamais celui du détour »*. Mais la référence qui bloque peut être dans le bac à sable. Mesuré : sous `CARD_SIMULATION=$W`, après `keep-as mon-essai`, un second `keep-as mon-essai` répond *« move packages/simulation/replays/mon-essai/ away »* — or ce dossier n'existe pas, le fichier est dans `$W/replays/mon-essai/`. **C'est la même famille que le piège 1 que la story décrit** *(`replaysAt` ≠ `replaysToWriteAt`)*, reproduite une fonction plus loin : `replaysToWriteNamed()` existe déjà, est le bon, et est correctement employé par `keptAs` juste à côté | Suivre le conseil ne fait rien. `.claude/rules/build-test-dev-commands.md` **impose** `CARD_SIMULATION` à tout agent, donc c'est le cas courant pour la moitié des lecteurs. `Docs/commandes/match.md:623` fige la phrase fausse, et `documented-errors.test.ts` l'épingle : la corriger demande de toucher les deux |
| 3 | 🟡 mineur | `apps/web/lib/__tests__/simulation.test.ts` *(trois endroits)* | **Trois sœurs de l'assertion que le développeur a lui-même corrigée.** Sous `CARD_SIMULATION`, **rien n'écrit jamais** dans `packages/simulation/replays/`, donc ces trois-là ne peuvent pas échouer : `…/mate-in-nine/replay.json` `toBe(false)`, `…/mate-in-nine/full-replay.log` `toBe(false)`, `…/mate-in-nine/match.json` `toBe(true)`. Elles vont bien par paires, comme la règle du dépôt l'annonce. **Aucun test ne ment pour autant** : chacune est accompagnée d'une assertion réelle sur `home`, et M1, M3, M4 et M7 font rougir les trois tests. Mais la seconde porte *« never into the committed folder »* dans son **titre**, et c'est l'assertion toujours vraie qui est censée tenir cette moitié-là | Rien aujourd'hui. Le jour où quelqu'un retire l'assertion réelle en gardant celle-ci, le test devient vert pour rien |
| 4 | 🟡 mineur | `HANDOVER-STORY-4.1.7.md`, tableau des mutations | **Trois comptes de rouges sont sous-déclarés.** M1 : **5** mesurés contre 4 annoncés *(il manque `writes a full replay of a reference into matches/…`)*. M9 : **3** contre 1. M10 : **4** contre 2. M14 : **12** contre 1. Les écarts vont tous dans le bon sens — plus de preuve que promis —, et pour M14 le compte rendu ne comptait visiblement que le test du mat | Un compte rendu se confronte au code : un chiffre faux, même généreux, oblige le relecteur à tout remesurer. *(Le `SENTENCES_WATCHED 77 → 83`, lui, est juste : la valeur commitée est 73, la 4.1.4 l'a portée à 77 dans le même arbre.)* |
| 5 | 🟡 mineur | `packages/engine/src/classes/hero-class.ts:57` · `packages/engine/src/match/triggers.test.ts:99` | **Deux fichiers du moteur modifiés qui ne sont pas de cette story.** Les deux sont des **commentaires seuls** : ils remplacent `packages/cards/druid.json` par `packages/cards/grove/1.json`, `hardwood/1.json`, `awaken/1.json` et `cycle/1.json`. C'est **la 4.1.4** — un dossier par carte —, pas la 4.1.7. Ils sont légitimes et nécessaires, mais ils appartiennent à l'autre lot, qui est déjà relu et clos | Rien, hors le rangement du commit. Je les signale parce qu'on m'a demandé de les rattacher : ce n'est ni un reste de mutation ni une erreur, le moteur n'a bougé pour aucune raison de code |
| 6 | 🟡 mineur | `STORY-4.1.7`, piège 6, et sa liste des dix écarts | **Un onzième écart, non déclaré.** Le piège 6 dit : *« `verbs.test.ts` joue chaque `example` pour de vrai. L'exemple de `keep-as` écrirait donc une référence — il doit viser un dossier détourné »*. En fait l'exemple est joué par `answer()` *(`verbs.test.ts:212`)*, qui est **pure** et n'écrit rien : il n'y avait rien à détourner. Vérifié — après la suite complète, `packages/simulation/replays/` ne porte que `mate-in-nine`. Le piège se ferme tout seul, exactement comme les pièges 4 et 10, mais ces deux-là sont dans la liste des écarts et celui-ci n'y est pas | Un piège qui disparaît en silence ressemble à un piège oublié. Les trois auraient dû être écrits ensemble |
| 7 | 🟡 mineur | `Docs/PRD.md` §11 · `STORY-4.1.7` §6 | **Deux documents en retard d'un cran.** L'encadré du PRD §11 nomme `armies-deployed.test.ts`, `armies-deployed.json` et `npm run match -- start-from armies-deployed` — il ne dit nulle part que le dépôt **livre** désormais ce récit tout joué, ni que `npm run replay -- --from mate-in-nine` le rejoue. Et le §6 de la story elle-même écrit encore `packages/cards/sample-game.test.ts`, nom qui n'existe plus depuis le commit `73b4a4e` | Le lecteur du PRD ne saura pas que la partie est rejouable, ce qui est tout l'objet de la story. Une phrase dans l'encadré |

---

## Ce qui est bien fait

- **La partie livrée est la bonne, et ses coups ne sont pas inventés.** Je les ai comparés un à un au tableau de `armies-deployed.test.ts` : 54 lignes identiques, dans le même ordre. Les pièces sont celles du PRD, Mage compris.
- **Le test du mat sert à quelque chose, et c'est mesuré** : casser `stepsUpTo` du Mage le fait rougir nommément. C'était la seule question qui comptait sur ce test, et la réponse est oui.
- **La porte est aux deux points d'entrée**, et je l'ai franchie par les deux, par six lignes chacune. Aucun `matches/mate-in-nine/match.json` n'est né.
- **Le développeur a trouvé lui-même un de ses faux tests, en cassant une ligne**, et l'a écrit dans son compte rendu au lieu de le laisser trouver. C'est la bonne façon de faire, et elle a marché : la version corrigée rougit.
- **Les deux pièges déclarés faux le sont vraiment.** `measured.test.ts:33-36` ne nomme que les **trois** fichiers déménagés par la 4.1.1, pas « la liste des fichiers » : `replays.test.ts` et `card-store.ts` sont entrés sans le toucher, et la couverture est à 100 %. Et `replays/` est né au format versionné dès son premier fichier — `"cards": [{"id":"archer","v":1}, …]` —, donc la 4.1.4 n'a rien à migrer.
- **Le danger du nom d'horloge se ferme bien tout seul.** Une référence ne porte que `[a-z0-9-]`, une horloge porte un `T` et un `Z` : aucune référence ne peut masquer une partie. Vérifié à la main, et tenu par un test qui le dit dans son titre.
- **Les deux listes sont deux champs**, pas un drapeau sur une liste commune — la seule forme qui empêche un lecteur d'oublier le tri et de montrer un bouton d'écriture sur une partie commitée.

---

## Ce que je recommande

1. **Ajouter `packages/simulation/replay.json` à `.gitignore`, et écrire le test qui le lit.** *(Constat 1.)* Sans cette ligne, le §2 de la story n'atteint pas son but et la 4.1.7 **dégrade** ce que faisait le code d'avant. Le test doit lire `.gitignore`, pas lancer `replay` et regarder : une mesure faite une fois n'est pas un test. Et la phrase du §Contexte — *« Le `.gitignore` n'est pas touché »* — doit être corrigée en même temps, elle est devenue fausse au §2.
2. **Remplacer `replaysNamed()` par `replaysToWriteNamed()` dans le second refus de `checkedToWrite`** *(constat 2)*, et corriger `Docs/commandes/match.md:623` avec `documented-errors.test.ts` dans le même geste.
3. **Retirer ou remplacer les trois assertions toujours vraies** de `simulation.test.ts` *(constat 3)* — ou, mieux, les remplacer par une mesure du dossier où **cette exécution** écrit, qui est ce qu'elles prétendent regarder.
4. **Corriger les quatre comptes de mutations du compte rendu** *(constat 4)* avec les chiffres mesurés ci-dessus.
5. **Déclarer le onzième écart** *(constat 6)* à côté des pièges 4 et 10, qui sont de la même nature.
6. **Une phrase dans l'encadré du PRD §11** pour dire que le récit est livré et rejouable, et le nom de fichier périmé du §6 de la story *(constat 7)*.

Les constats 3 à 7 sont de la tenue de dossier et ne demandent pas de nouvelle discussion. **Le 1 en demande une** : il faut décider si le curseur est ignoré par git, ou s'il déménage encore une fois.

---

## Ce que j'ai laissé derrière moi

Rien. L'index est vide, `packages/simulation/matches/` est vide, `packages/simulation/replays/` ne porte que `mate-in-nine/match.json`, aucun fichier du projet n'a été modifié hors ce rapport, les seize mutations sont toutes restaurées *(suite relancée : 2 278 tests, 0 échec)*, et le serveur que j'ai lancé sur 3177 est éteint. Le port 3000 n'a jamais été touché.
