# Review — STORY 1.11 : la forêt cache celui qui est dedans

*Relu le 2026-09-23.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-23

Les 9 défauts sont traités, un par un, dans `HANDOVER-STORY-1.11.md`. Le majeur a révélé un trou réel : l'affichage `control` avec un couvert n'était testé par rien — il l'est maintenant, dans son bloc, et le test de `coverage` est rangé dans le sien, comparé ligne par ligne. La mutation survivante du relecteur est tuée par la suppression de l'export mort. Le nombre `taken > 0` est désormais déclaré volontairement fixe au journal de l'ADR-04, avec ce que donneraient deux cases ou zéro. Mesures : 810 tests → **811**, couverture 100 % avant et après (1125/686/196/1011), les deux `typecheck` verts, six mutations rejouées et tuées.

## Verdict : ⚠️ **CONFORME AVEC RÉSERVES**

La règle est juste, elle est prouvée, et **toutes les mesures annoncées par le compte rendu sont exactes** — je les ai reprises une par une, y compris les cinq mutations, et j'en ai ajouté cinq autres, toutes tuées. Ce qui ne tient pas : un test d'affichage qui ne montre pas l'affichage qu'annonce son titre, un commentaire de code qui dit exactement le contraire de la fonction qu'il surplombe, et deux ou trois bavures de documentation.

## Les mesures

Toutes prises par moi, sur l'arbre de travail tel qu'il est.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **810 tests, 26 fichiers, 0 échec** — identique à l'annonce |
| `npm run coverage` | **100 %** — 1125/1125 instructions · 686/686 branches · 196/196 fonctions · 1011/1011 lignes — identique à l'annonce |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run show-board control e5 "e5:archer@upper/ray:4:s e3:blocks-sight+cost-2"` | `e4` porte `×`, `e3` porte `t` *(non tenue)* |
| `npm run show-board escapes e3 "e3:king@lower/move-1/hero e5:archer@upper/ray:4:s e2:blocks-sight"` | `(he is in CHECK)`, et `e2` porte `T` *(case de fuite)* |
| `npm run show-board coverage d1 ray:5:n "d4:blocks-sight+cost-2"` | `d2` et `d3` en `×`, `d4` en `t` — exactement la sortie écrite dans `Docs/commandes.md` |

### L'avant / après, rejoué pour de vrai

J'ai remis les trois fichiers du moteur dans leur état d'avant la story (`git show 8e92cba:…`, dans une copie **hors du dépôt**) et relancé les deux mêmes commandes. Ce que ça donne :

| | avant la story | maintenant |
|---|---|---|
| `control e5` avec forêt en `e3` | `e3` porte **`T`** — *held by the unit on e5* | `e3` porte **`t`** — *terrain is here*, non tenue |
| `escapes e3` avec forêt en `e2` | `e2` porte **`t`** — fermée au héros | `e2` porte **`T`** — *the hero on e3 may flee here* |

L'exemple donné par le développeur est donc exact, dans les deux sens. La suite de tests d'avant la story passe aussi à 802 tests, 0 échec : le point de départ était sain.

### Le compte des tests, par fichier

Mesuré avec `npx vitest run --reporter=json`, jamais avec `grep`, sur l'arbre actuel **et** sur l'état d'avant la story.

| Fichier | avant | maintenant | écart |
|---|---|---|---|
| `packages/engine/src/board/board.test.ts` | 64 | 67 | **+3** |
| `packages/engine/src/board/check.test.ts` | 40 | 42 | **+2** |
| `packages/engine/src/board/coverage.test.ts` | 47 | 49 | **+2** |
| `scripts/board-views.test.ts` | 89 | 90 | **+1** |
| `packages/engine/src/board/control.test.ts` | 23 | 23 | 0 *(un test réécrit)* |
| **Total** | **802** | **810** | **+8** |

La ventilation annoncée dans le compte rendu est exacte, au test près.

### Les mutations

Une **mutation**, ici, c'est une modification volontaire du code faite pour voir si les tests s'en aperçoivent. Toutes ont été jouées dans une copie du dépôt placée dans un répertoire de travail temporaire, **jamais dans le dépôt lui-même**.

Les cinq du compte rendu, rejouées :

| Mutation | Annoncé | Mesuré |
|---|---|---|
| Le couvert redevient couvert à toute distance *(l'ancienne règle)* | 5 tests, 4 fichiers | **5 tests, 4 fichiers** ✅ |
| Le couvert n'est jamais couvert, même voisin | 5 tests, 3 fichiers | **5 tests, 3 fichiers** ✅ |
| Le rayon s'arrête **avant** le corps qui le bloque *(le garde-fou : plus aucun tireur ne tue)* | 77 tests, 9 fichiers | **77 tests, 9 fichiers** ✅ |
| `cover()` compte les unités, comme `blocksSight()` | 58 tests, 9 fichiers | **58 tests, 9 fichiers** ✅ |
| Tout terrain devient un couvert *(même un marais)* | 8 tests, 4 fichiers | **8 tests, 4 fichiers** ✅ |

**Les 77 tests du garde-fou sont réels**, et ils tombent dans neuf fichiers, du plateau jusqu'au tour de jeu : `board`, `check`, `control`, `coverage`, `mate-positions`, `activation`, `end-of-turn`, `text`, `turn`, plus les affichages. C'est bien la preuve que la nouvelle règle n'a pas mangé l'ancienne.

Les cinq que j'ai ajoutées moi-même :

| Ma mutation | Tests qui tombent |
|---|---|
| `taken > 0` devient `taken > 1` — *le décalage d'un rang que le compte rendu redoutait* | **3**, dans 2 fichiers — tuée |
| Le couvert ne cache que s'il est **vide** *(une unité dans un bois resterait visible de loin)* | **1** — tuée, par le test écrit exprès pour ça |
| Le rayon **traverse** le couvert et continue derrière | **4**, dans 3 fichiers — tuée |
| Seul un sol muré est un couvert *(une forêt ne cacherait plus)* | **7**, dans 5 fichiers — tuée |
| `coverMask` retiré du fichier `index.ts` de `board/` | **0** — **survivante**, voir le constat 3 |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 810 / 810 |
| `npm run coverage` reste à 100 % | ✅ | 1125/686/196/1011, et `coverage/coverage-summary.json` montre les 29 fichiers mesurés, aucun en dessous de 100 % |
| Les deux `typecheck` sont verts | ✅ | 0 erreur chacun |
| Couvrir le couvert à toute distance fait tomber la suite | ✅ | 5 tests |
| Ne jamais couvrir le couvert, même voisin, fait tomber la suite | ✅ | 5 tests |
| Cesser de couvrir une unité en terrain découvert fait tomber la suite | ✅ | 77 tests |
| Le PRD §3.1 et §4.1 disent la règle noir sur blanc | ✅ | `Docs/PRD.md:69-79` et `:102` |
| Le glossaire connaît `cover` | ✅ | `.claude/rules/language.md:66` |
| `Docs/commandes.md` montre l'exemple | ✅ | la sous-section « Sauf le couvert », et j'ai vérifié que la sortie affichée est bien celle que la commande produit |

### Les tests que la story demandait

| Test demandé | Écrit ? | Où |
|---|---|---|
| Le rayon s'arrête avant le couvert | ✅ | `coverage.test.ts:72` — deux terrains, forêt et sol muré |
| Le couvert voisin est couvert | ✅ | `coverage.test.ts:80` |
| Une unité dans le couvert est cachée, mais pas de la case d'à côté | ✅ | `coverage.test.ts:87` |
| Une unité en terrain découvert reste couverte de loin | ✅ | pas de test neuf, mais les 77 tests de la mutation 3 le prouvent, et la story disait elle-même « rien n'a changé pour le cas normal » |
| Le héros se réfugie dans le bois | ✅ | `check.test.ts:153` — la même position sans bois lui refuse la case |
| Le sol muré est un couvert où personne n'entre | ✅ | `check.test.ts:170` |
| L'affichage : `show-board control` **et** `coverage` montrent la nouvelle règle | ⚠️ **à moitié** | seul `coverage` est testé — voir le constat 1 |

### Les trois limites annoncées comme écrites dans le PRD

Chacune est bien dans `Docs/PRD.md` §3.1, et chacune a son test.

| La limite | Dans le PRD ? | Prouvée par un test ? |
|---|---|---|
| Une unité n'est pas un couvert | ✅ `PRD.md:73` | ✅ `board.test.ts:199` *(`blocksSight` garde l'unité, `cover` non)* + les 77 tests de la mutation 3 |
| Le couvert n'arrête pas la mêlée | ✅ `PRD.md:74` | ✅ `coverage.test.ts:80` et `:87` *(la moitié « beside »)* |
| Un sol muré est un couvert où personne n'entre | ✅ `PRD.md:75` | ✅ `check.test.ts:170` |

### « Le héros en échec gagne une case de fuite : la forêt »

Vrai, et prouvé sur des valeurs écrites en toutes lettres : `check.test.ts:153` compare deux positions identiques à un mot près, et affirme `e2` fermée sans bois, ouverte avec. **Une réserve** : le test ne dit nulle part que le héros est *en échec* — il ne vérifie que les cases de fuite. J'ai confirmé l'échec à la main (`show-board escapes` imprime `(he is in CHECK)`), mais rien dans la suite ne le retiendra si ça change. Voir le constat 6.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `scripts/board-views.test.ts:412`, dans le bloc `describe('the control view')` ouvert ligne 389 | Le test s'appelle *« stops short of cover, and **holds** it only from right beside it »* — « holds » est le mot de l'affichage `control` — il est rangé dans le bloc de l'affichage `control`… et il appelle `draw('coverage', …)` deux fois. Il ne teste donc **pas** l'affichage qu'annoncent son titre et son emplacement. Or la story demandait explicitement *« `npm run show-board control` **et** `coverage` montrent la nouvelle règle »*, et le compte rendu ne signale aucun écart sur ce point | L'affichage `control` avec un couvert n'est prouvé par **aucun** test — seulement par la vérification à la main du développeur. Et un relecteur qui ouvre le bloc « the control view » croit lire un test de `control` |
| 2 | 🟡 mineur | `packages/engine/src/board/board.ts:423-424` | Deux commentaires de documentation se sont empilés au-dessus de `coverMask`. Le premier — `/** What stops a ray: every unit, plus the terrain that blocks sight. */` — appartenait à `sightMask` et n'a pas suivi. Résultat : la fonction dont **tout l'intérêt est de laisser les unités dehors** est surmontée d'une phrase qui dit « toutes les unités, plus le terrain » ; et `sightMask` (ligne 435) se retrouve sans aucune documentation | C'est le contresens exact que la story désignait comme son piège, écrit noir sur blanc au-dessus de la fonction neuve. Un éditeur affichera les deux phrases contradictoires au survol |
| 3 | 🟡 mineur | `packages/engine/src/board/index.ts:10` | `coverMask` est exporté par le fichier `index.ts` du dossier `board/` — donc par l'API publique du paquet. **Rien ne l'importe de là** : son seul usage hors de `board.ts` est son test, qui l'importe de `./board`. Et c'est le **seul** des cinq fabricants de masques à être exporté : `sightMask`, `movementMasks`, `unitMasks` et `barredSides` ne le sont pas. J'ai supprimé la ligne dans une copie : 0 test tombe, `tsc` reste vert | Un export mort, incohérent avec ses quatre frères, que rien ne retient. Élargit la surface publique du moteur sans raison |
| 4 | 🟡 mineur | `Docs/commandes.md:841` | La phrase *« Ce qui arrête un rayon est **exactement** ce qui répond `×` à l'affichage `sight` »* — et le titre juste au-dessus, *« Un rayon s'arrête au premier obstacle — **et cette case-là est couverte** »* — sont désormais faux pour le couvert : une forêt répond `×` à `sight` et n'est **pas** couverte. La sous-section suivante corrige, mais la phrase, elle, n'a pas été touchée. Le compte rendu affirme pourtant avoir traité la section « devenue à moitié fausse » | Un lecteur qui s'arrête à la fin de la section repart avec la règle inverse |
| 5 | 🟡 mineur | `implementation-artifacts/HANDOVER-STORY-1.11.md:23` | Le compte rendu décrit le test d'affichage comme *« l'exemple documenté, **à l'octet près** »*. Il ne l'est pas : le test compare la liste des cases marquées et cherche **une** ligne de légende par `toContain` sur la sortie entière. Le reste de la grille et les trois autres lignes de légende ne sont pas comparés — là où le fichier compare ailleurs des lignes entières (`split('\n')` puis `toContain`, ligne 424) | Une promesse plus forte que la preuve — exactement ce que la règle de clôture des reviews demande de corriger |
| 6 | 🟡 mineur | `packages/engine/src/board/check.test.ts:153` | Le test des cases de fuite interroge deux cases avec `.has(...)` au lieu de comparer la liste complète, comme le fait le reste du fichier (`expect(names(escapesOf(…))).toEqual([…])`, ligne 150). Et il n'affirme jamais `isInCheck(unit, board)`, alors que c'est le mot de l'annonce : *« le héros **en échec** gagne une case de fuite »* | Une case de fuite qui apparaîtrait en trop passerait inaperçue, et le jour où la position cesserait d'être un échec, le test resterait vert en ne prouvant plus rien d'intéressant |
| 7 | 🟡 mineur | `packages/engine/src/board/coverage.ts:134` | `taken > 0` fige dans le moteur une distance de règle du jeu : *le couvert reste visible depuis une case, et une seule*. Ce n'est ni un champ de `Rules`, ni une des valeurs que `Docs/architecture.md` (journal d'ADR-04, entrée du 2026-09-22) liste comme **volontairement fixes** — cette liste ne contient que le plateau 8 × 8 et le cristal par tour | Après la story 2.8 qui a fait de `Rules` « la configuration entière, injectée », un nouveau nombre de règle échappe au panneau de réglages sans que le choix soit écrit nulle part. À trancher : soit c'est structurel comme `neighbors()`, et l'ADR-04 doit le dire ; soit ça se règle |
| 8 | 🟡 mineur | `Docs/PRD.md` | Ce fichier porte à lui seul **deux lots** : la règle du couvert (§3.1, §4.1 — la story 1.11) et trois décisions qui n'en sont pas (le trait du Chasseur §5.1, le pouvoir de héros §12 et §13). Le compte rendu le dit, donc l'écart est déclaré — mais aucun autre fichier n'est dans ce cas | Le jour du commit, `Docs/PRD.md` ne pourra pas être ajouté d'un bloc : il faudra le découper morceau par morceau, ou accepter que deux lots voyagent ensemble |

Rien de 🔴 bloquant.

### Ce que j'ai vérifié et qui est bon

- **La répartition des lots est honnête.** J'ai lu chaque fichier modifié : `Docs/cartes-communes.md` ne parle que des prix en cristaux, `Docs/classes.md` que du Chasseur, `EPIC-04` que du Chasseur et du pouvoir de héros, `.gitignore` que de `inspiration/`, les deux fichiers `/etude` sont un outil de lecture de dépôts tiers, et `STORY-3.1` ne contient pas une ligne sur le couvert. Aucun morceau de la 1.11 ne se cache dans un « autre lot ». Le seul fichier qui mélange est `Docs/PRD.md` — et il est déclaré.
- **Le moteur reste isolé.** `npm run typecheck:engine` vert, `packages/engine/src/dependencies.test.ts` passe, et le seul nouveau code du moteur n'importe rien de neuf.
- **Le constat laissé ouvert par la review 2.8 est réglé, et la 1.11 n'y a pas touché.** `vitest.config.ts:22` mesure bien `packages/**/*.ts` et non plus `packages/*/src/**`. J'ai lu `coverage/coverage-summary.json` : 29 fichiers mesurés, aucun en dessous de 100 %. `packages/rules` n'y apparaît pas parce qu'il ne contient aucun fichier `.ts` de production — seulement `default.json` et son test. Le chiffre de 100 % porte donc bien sur ce qu'il prétend couvrir.
- **Aucune commande n'a été ajoutée ni modifiée** dans `package.json` ; `scripts/show-board.ts` n'a pas bougé et ne contient toujours que l'entrée.
- **La règle se propage à l'action d'attaque sans une ligne** : `packages/engine/src/match/activation.ts:143` lit `controlOf`, qui lit `coveredFrom`. Un tireur ne peut donc plus frapper dans un bois à distance, une mêlée voisine le peut. C'est ce que la story promettait.
- **Le PRD reste cohérent avec lui-même.** §3.1, §4.1, la ligne de la « montagne » et la note du 2026-09-22 disent la même chose ; la partie type du §11 ne pose aucun terrain, elle n'est donc pas contredite. Aucune carte du catalogue ne pose de forêt aujourd'hui — la règle ne change effectivement aucune partie jouable.
- **Le glossaire a reçu le mot** : `cover` est entré dans `.claude/rules/language.md`, et `blocksSight` y est précisé du même coup.
- **Les tests portent sur des valeurs écrites en toutes lettres** — `['h3']`, `['e4', 'c5']`, `['d2', 'd3']` — jamais sur une valeur recalculée par le code testé.

## Ce qui est bien fait

Le cœur du travail est solide, et je le dis parce que je l'ai mesuré, pas parce qu'il se lit bien.

- **Le garde-fou est réel.** La crainte légitime de cette story était qu'en cachant le couvert, on cache aussi les corps et qu'aucun tireur ne tue plus. Les 77 tests qui tombent dans neuf fichiers quand on retire cette distinction ne laissent pas de place au doute.
- **Une seule ligne de moteur change.** `coveredAlong` gagne une condition, et le contrôle, l'échec, les cases de fuite, le mat et l'attaque en héritent sans être touchés. La story l'avait promis, c'est tenu à la ligne près.
- **La séparation `cover()` / `blocksSight()` est le bon découpage**, et le test `board.test.ts:199` va le vérifier à l'endroit exact où la règle peut se casser en silence : la même position, un masque qui garde l'unité, l'autre qui la laisse dehors.
- **Le compte rendu ne ment sur aucune mesure.** Dix chiffres annoncés, dix chiffres retrouvés — y compris les cinq scores de mutation, au test et au fichier près. C'est assez rare pour être écrit.
- **Le PRD explique pourquoi la règle manquait.** La note du 2026-09-22 dit que la règle n'était écrite nulle part, et que c'est ce qui avait laissé le moteur en choisir une tout seul. C'est le vrai enseignement de la story, et il est consigné.

## Ce que je recommande

Dans l'ordre, du plus grave au plus léger.

1. **Réparer le test d'affichage** (constat 1) : ou bien il teste `control` comme son titre et son bloc le disent, ou bien il descend dans `describe('the coverage view')` (ligne 343) et son titre cesse de dire « holds ». Le plus utile est de faire les **deux** affichages, puisque c'est ce que la story demandait : un `draw('control', …)` avec une forêt à deux cases, un avec une forêt voisine.
2. **Remettre le commentaire de `sightMask` au-dessus de `sightMask`** (constat 2, `board.ts:423`). C'est une ligne à déplacer, et elle dit aujourd'hui le contraire de ce que fait la fonction qu'elle surplombe.
3. **Trancher le sort de `coverMask` dans le fichier `index.ts`** (constat 3) : soit on l'enlève, comme ses quatre frères ; soit on écrit pourquoi il sort.
4. **Corriger la phrase et le titre de `Docs/commandes.md:812` et `:841`** (constat 4) — deux mots suffisent : « ce qui arrête un rayon » n'est plus « exactement » ce que couvre le rayon.
5. **Corriger le compte rendu** (constat 5) : remplacer « à l'octet près » par ce que le test compare vraiment. Et y ajouter l'écart du constat 1, qui n'y figure pas.
6. **Renforcer le test des cases de fuite** (constat 6) : comparer la liste complète comme le reste du fichier, et affirmer `isInCheck` — c'est le mot de l'annonce.
7. **Écrire quelque part si `taken > 0` se règle ou non** (constat 7), dans le journal d'ADR-04 ou dans `Rules`.
8. **Au moment de committer** : le lot 1.11 est `packages/engine/src/board/{board,coverage,index}.ts`, ses quatre fichiers de test, `scripts/board-views.test.ts`, `Docs/commandes.md`, `.claude/rules/language.md`, les hunks §3.1 et §4.1 de `Docs/PRD.md`, la story et son compte rendu. C'est un `fix(engine)` qui change une règle de jeu : la règle de version demande un **PATCH**, `0.10.0` → `0.10.1`, dans le même commit.

**Ce que je ne recommande pas de faire maintenant** : le compte rendu signale honnêtement qu'aucun test ne montre un mat qui *cesse* d'en être un à cause d'un bois. C'est vrai, et c'est sans objet tant qu'aucune carte ne pose de forêt. À reprendre à l'Epic 3, quand la carte existera.
