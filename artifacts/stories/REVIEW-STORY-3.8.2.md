# Review — STORY 3.8.2 : Rejouer une partie, coup par coup, dans les deux sens — et poser une situation écrite d'avance

*Relu le 2026-10-04.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-04

**3 bloquants, 9 majeurs, 21 mineurs et les 2 mutations survivantes : tous traités, aucun écarté.** Le détail défaut par défaut est dans `HANDOVER-STORY-3.8.2.md`, section « Les corrections de la relecture ».

Les trois bloquants portent chacun un test en sous-processus qui joue le cas exact du rapport : deux coups d'affilée après un rejeu, un `matches/ghost/replay.json` sans journal, un `match.json` valant `{}`. Les deux mutations survivantes tuent maintenant **3** et **1** tests. Mesures avant → après : **1383 → 1429 tests**, 37 → **38 fichiers**, couverture **100 %** sur les quatre mesures *(2615 · 1779 · 402 · 2247)*, les deux `typecheck` à 0, `check-cards` à 0. Et *« retirer une carte de `simulation/cards.json` »* ne rougit plus rien : `snare` **23 → 0**, `bolt` **21 → 0**, `blink` **1 → 0**.

**Trois décisions ont été portées à l'utilisateur sans être tranchées** : la réécriture de `version-bump.md` *(que ce rapport avait justement renvoyée)*, le nom `start-from`, et le chiffre refusé dans un nom de situation.

## Verdict d'origine : ❌ NON CONFORME

Le rejeu marche et il est agréable : j'ai joué le cas complet de la story à la main, ligne par ligne, et il sort **mot pour mot** ce qu'elle annonce — cinq coups, le mat, trois `next`, un `back`, un `show deck`, un `end`, la dérivation, les deux journaux séparés, le curseur unique. Les quinze modifications que le développeur dit avoir jouées pour casser son code tuent bien quinze fois, et les quatre mutations du dessin que la relecture précédente avait vues survivre tombent maintenant.

Ce qui ne tient pas : **la dérivation se déclenche quand il ne faut pas**. Après un rejeu, le **deuxième** coup qu'on tape scinde la partie en deux sans un mot, et le coup d'avant n'est pas sur la ligne qu'on continue — et aucun des 26 tests ne passe par là. Et deux des défauts de la relecture 3.8.1, marquée *« tous les défauts traités »*, sont encore là : un journal de forme fausse imprime toujours du JavaScript brut, et le garde-fou du document — celui qui avait perdu onze de ses vingt vérifications — peut en reperdre **quarante et une** sans que la suite rougisse.

---

## Les mesures

Prises dans une copie complète du dépôt, **hors du dépôt**, `node_modules` compris, et **sans jamais y lancer `npm install`**.

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` | **1383 tests, 37 fichiers**, tous verts, code 0 | 1383 / 37 | ✅ exact |
| `npm run coverage` | **100 %** — 2571/2571 instructions · 1738/1738 branches · 394/394 fonctions · 2217/2217 lignes, code 0 | les mêmes quatre chiffres | ✅ exact au chiffre près |
| `npm run typecheck` | **0 erreur**, code 0 | 0 | ✅ |
| `npm run typecheck:engine` | **0 erreur**, code 0 | 0 | ✅ |
| `npm run check-cards` | **code 0** — `generic` 16 · `hunter` 6 · `mage` 6 | code 0 | ✅ |
| `npm test` sur une copie de `ce3cb7e` | **1239 tests, 35 fichiers**, 0 rouge | — | mesuré |

### Lequel des deux jeux annoncés est juste

**Le second.** Le compte rendu écrit d'abord *« 1357 tests »* dans une version antérieure et *« 1383 tests »* dans sa section « Les mesures » ; c'est **1383** qui est juste, et les quatre chiffres de couverture de cette même section sont exacts au chiffre près. Le premier jeu était celui d'avant l'ajout du test de la dérivation à trois coups ; il n'est plus nulle part dans le fichier que j'ai lu, donc il n'y a pas de contradiction ouverte à signaler — seulement une mesure périmée dans l'historique de la rédaction.

**Le « 1313 avant » est invérifiable, et il est faux de deux.** Le chiffre que je peux mesurer est celui de `ce3cb7e` : **1239**. Le compte rendu de la 3.8.1, après ses corrections, annonce **1311**. Le compte rendu de la 3.8.2 dit *« 1313 avant la story »*. Les deux parlent du même arbre de travail non commité, et ils diffèrent de deux. Aucun des deux ne peut être rejoué, puisque la 3.8.1 n'est pas dans git. C'est le prix du choix de l'utilisateur — je ne le compte pas comme un défaut, mais il faut savoir que **« 1383 − 1313 = 70 »** ne prouve rien.

### Ventilation par fichier

Lue dans `assertionResults` de `npx vitest run --reporter=json`, jamais par `grep`.

| Fichier | Tests | Annoncé | |
|---|---|---|---|
| `scripts/replay.test.ts` *(neuf)* | **26** | 26 | ✅ |
| `scripts/saved-match.test.ts` | **66** | 66 | ✅ |
| `scripts/documented-errors.test.ts` | **127** | — | +63 depuis `ce3cb7e` (64) |
| `scripts/board-views.test.ts` | 109 | — | inchangé |

Dans `saved-match.test.ts`, le bloc `start-from` (« a position written down once ») porte **12** tests, plus **2** en sous-processus dans « the command itself » : **14**, là où le compte rendu annonce *« plus 15 tests pour `start-from` »*. Un test d'écart, sans conséquence, mais le chiffre n'est pas celui que je mesure.

### Couverture par fichier

Lue dans `coverage/coverage-summary.json` : `scripts/saved-match.ts` **100 %** sur les quatre mesures, `scripts/actions.ts` **100 %**, `scripts/board-views.ts` **100 %**, `scripts/card-report.ts` **100 %**. `scripts/match.ts` et `scripts/replay.ts` sont **absents** de la mesure, comme la règle le prévoit.

**Le motif d'exclusion ne cache rien.** J'ai posé un fichier mort — une fonction que rien n'appelle — dans `scripts/`, `packages/cards/`, `packages/engine/src/cards/` et `packages/rules/`. Les **quatre** fois, le seuil tombe : `Functions 99.74 % (394/395)` et `ERROR: Coverage for functions does not meet global threshold (100%)`.

### Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe · couverture à 100 % · les deux `typecheck` verts | ✅ | tableau ci-dessus |
| **Les trois sortes de tests sont écrites**, et le cas complet passe | ⚠️ | elles existent ; deux lignes du tableau ne sont pas tenues — constats M2 et M6, et le mineur 15 |
| **Le cas complet se refait à la main** et donne la même chose | ✅ | rejoué en entier, §1 ci-dessous : les deux journaux, 5 coups et 4 coups, `atMove: 3`, un seul curseur |
| **`Docs/moteur/simulation.md` l'explique**, et sa section « ce qu'elle ne sait pas faire » perd sa première ligne | ✅ | §8 « Revoir la partie, et dévier » ; la section des limites ne parle plus de rejeu |
| **`show board` a remplacé `show` partout** : les deux commandes, leurs tests, les deux documents | ✅ | `shown()` refuse `show` nu dans les deux ; `grep` : aucun `show` nu dans les documents hors tableau d'erreurs |
| `Docs/commandes.md` porte la commande et ses refus | ❌ | la section existe (+358 lignes), **le bloc du mat ne peut pas sortir de la commande montrée** et le tableau de résumé donne un message que la commande ne dit plus — constats M1 et M9 |
| **`simulation/positions/` existe, est commité, porte la situation du mat**, et un test ouvre chacun de ses fichiers | ✅ | `simulation/` est non suivi donc il partira au commit ; le test ouvre le fichier pour de vrai et refuse un nom à chiffre — vérifié, §3 |
| **`start-from` est dans les deux documents** | ✅ | `commandes.md` §« Une situation de départ écrite d'avance », `simulation.md` §2 bis |

---

## 1. La dérivation — chaque cas de bord joué

Le développeur la désigne comme son point le plus risqué. Il a raison, et pas pour la raison qu'il croit : la comparaison `upTo < saved.played.length` est **juste**. Ce qui ne va pas, c'est que **le curseur n'est jamais remis à jour quand un coup ne dérive pas**.

### Ce que j'ai joué, et ce que ça donne

Tout en sous-processus, dans des dossiers à part, hors du dépôt.

| Le cas | Ce qui se passe | |
|---|---|---|
| un coup **sans rejeu en cours** | ajouté au journal, aucune dérivation, aucun dossier de plus | ✅ |
| un coup **au dernier coup** du rejeu *(curseur = longueur)* | ajouté, aucune dérivation | ✅ |
| un coup **au coup 0** *(`--from` sans `next`)* | dérive, `atMove: 0`, le journal neuf porte **1** ligne | ✅ |
| un coup **au premier coup** | dérive, `atMove: 1`, journal neuf de **2** lignes | ✅ |
| **le journal d'origine**, dans les quatre cas de dérivation | identique, empreinte SHA-256 inchangée, `derivedFrom` absent | ✅ |
| **dériver d'une dérivation**, deux fois de suite | trois dossiers **à plat**, chacun disant d'où il vient | ✅ |
| **une partie de zéro coup**, rejouée | `--from` → `0 moves` ; `next`, `back`, `end`, `show board`, `show deck` : une phrase chacun, rien ne casse, curseur à 0 | ✅ |
| **le curseur dépasse le journal** *(`{"at":99}` sur 2 coups)* | borné à 2 : `next` dit « this is the end », un coup tapé est ajouté sans dériver | ✅ |
| **un curseur vidé** · **un curseur abîmé** *(« not json »)* | ignoré en silence, comme s'il n'y avait pas de rejeu — `replay next` répond `no replay in progress`, code 1 | ✅ |
| **rejouer A puis `--from B`** sans fermer le premier | le curseur de A est retiré, un seul rejeu à la fois ; `--from A` reprend la main | ✅ |
| **deux dérivations dans la même milliseconde** | le second journal **écrase le premier**, en silence | ❌ constat M7 |
| **la partie que le curseur nomme est supprimée** | **toute la commande `match` meurt**, `start` compris | ❌ constat B2 |
| **rejouer puis continuer à jouer** | le **deuxième** coup dérive sans qu'on l'ait demandé | ❌ constat B1 |

### Le cas qui casse — reproduit en six lignes

```bash
npm run match -- start-from checkmate-in-the-corner
npm run match -- lower consecrate:white     # le journal : 1 coup
npm run match -- lower endTurn              # le journal : 2 coups
npm run replay -- --from <id>               # on regarde la partie
npm run replay -- end                       # on va au bout : curseur = 2
npm run match -- upper consecrate:white     # coup ajouté. Journal : 3. Curseur : TOUJOURS 2
npm run match -- upper face:h1:w            # → « derives at move 2 »
```

Le dernier appel imprime :

```
2026-10-04T14-35-00-745Z derives at move 2 — the new match is 2026-10-04T14-35-03-749Z
```

**Trois choses s'ensuivent, et aucune n'est voulue.** La partie se scinde alors qu'on jouait tranquillement. Le coup d'avant — `upper consecrate:white` — **n'est pas sur la ligne qu'on continue** : il reste dans le journal d'origine, la dérivation reprend les deux premières lignes seulement. Et il n'existe **aucun moyen de fermer un rejeu** : pas de verbe `close`, et la story met « choisir la partie autrement » hors périmètre. Pour revenir à un jeu normal il faut supprimer `matches/<id>/replay.json` à la main.

La cause est en une ligne : `scripts/saved-match.ts:591`, la branche qui **ne** dérive pas, rend `playOn(saved, …)` sans curseur. La branche qui dérive, elle, en rend un (`:586`). Il manque le symétrique — avancer le curseur, ou le retirer — quand un coup est simplement ajouté pendant qu'un curseur existe pour cette partie.

Le compte rendu nomme exactement ce risque — *« soit on dérive quand il ne faut pas, soit on écrase un journal »* — et annonce cinq tests dessus. Les cinq couvrent : dérive · ne dérive pas sans curseur · ne dérive pas au bout · ignore un curseur d'une autre partie · le numéro suit le curseur. **Aucun ne joue deux coups de suite après un rejeu.** Le gros test non plus : il finit sur la dérivation.

### Les quinze modifications annoncées, rejouées

Chacune appliquée par copie de fichier, suite complète relancée, rouges comptés dans `assertionResults`.

| La modification | Annoncé | Mesuré | |
|---|---|---|---|
| le rejeu ne s'arrête plus au curseur | 2 | **2** | ✅ |
| `back` avance au lieu de reculer | 2 | **2** | ✅ |
| `end` va au début au lieu de la fin | 2 | **2** | ✅ |
| un coup au milieu d'un rejeu **écrase** au lieu de dériver | 2 | **3** | ✅ (≥) |
| la dérivation garde **toutes** les lignes | 2 | **3** | ✅ (≥) |
| `show` nu n'est plus refusé | 2 | **4** | ✅ (≥) |
| `show deck` compte au lieu de nommer | 3 | **3** | ✅ |
| un curseur abîmé est pris pour un curseur | 1 | **2** | ✅ (≥) |
| le coup où la partie dérive est une constante `3` | 1 | **1** | ✅ |
| le coup où elle dérive est la longueur du journal | 3 | **3** | ✅ |
| le camp qui ouvre du fichier est ignoré | 2 | **2** | ✅ |
| les pioches du fichier sont ignorées | 6 | **6** | ✅ |
| une clé inconnue du fichier passe en silence | 1 | **1** | ✅ |
| une position vide est acceptée | 1 | **1** | ✅ |
| la main ne vient plus de la pioche | 8 | **8** | ✅ |

**Quinze sur quinze tuées.** Les quatre écarts sont tous vers le haut : ma modification était un peu plus large que la sienne. Le compte rendu est honnête.

### Les miennes — dix-sept de plus

| La modification | Rouges | |
|---|---|---|
| `--from` met le curseur à la **fin** au lieu de 0 | **2** | ✅ |
| `next` à la fin va un cran trop loin *(`>` au lieu de `>=`)* | **3** | ✅ |
| la dérivation se déclenche un cran trop tôt *(`<=`)* | **4** | ✅ |
| un curseur qui nomme **une autre partie** est employé quand même | **1** | ✅ |
| `openCursor` prend le **plus ancien** curseur | **1** | ✅ |
| `newestOf` prend la partie **la plus ancienne** | **2** | ✅ |
| `replay.ts` ne retire plus les autres curseurs | **1** | ✅ |
| `match.ts` ne retire plus les autres curseurs | **1** | ✅ |
| `replay.ts` **écrase le journal** qu'il lit | **1** | ✅ *(et c'est le gros test, pas celui qui promet de le vérifier — M2)* |
| une erreur neuve non documentée dans `board-views.ts` | **1** | ✅ |
| … dans `actions.ts` | **1** | ✅ |
| … dans `saved-match.ts` | **1** | ✅ |
| `POSITION_KEYS` réduite à un seul élément | **9** | ✅ |
| une erreur neuve dans le moteur, sur `spell.ts` | **1** | ✅ *(`caught-first.test.ts`, comme son en-tête le promet)* |
| **`match.ts` ignore le curseur pour choisir la partie** | **0** | ❌ **survivante** — M6 |
| **`REFUSING` réduite à un seul fichier** | **0**, et 1383 → **1342** tests | ❌ **survivante** — M3 |
| le `Math.min` du curseur retiré dans `at()` | **0** | ⚠️ modification **équivalente** — mineur 13 |

---

## 2. Les deux bloquants de la relecture 3.8.1 — ils vivent dans les mêmes fichiers

### Le test du document, éprouvé sur cinq fichiers

J'ai posé une phrase d'erreur neuve et non documentée dans chacun des cinq fichiers de `scripts/`, un par un, et relancé la suite complète.

| Le fichier | Un test rougit ? |
|---|---|
| `scripts/board-views.ts` | ✅ **1 rouge** |
| `scripts/actions.ts` | ✅ **1 rouge** |
| `scripts/saved-match.ts` | ✅ **1 rouge** |
| `scripts/replay.ts` | ❌ **0** |
| `scripts/match.ts` | ❌ **0** |

**Trois sur cinq.** Les onze vérifications perdues sont revenues et la neuvième phrase mord comme les huit autres : le développeur dit vrai. Les deux points d'entrée ne portent **aucun** `new Error` aujourd'hui, donc rien n'est manqué dans l'instant — mais ils ne sont pas regardés, et ils sont par ailleurs **hors mesure de couverture**, donc un refus écrit là serait invisible deux fois.

Et la liste n'est déjà pas complète : **`scripts/card-report.ts` refuse quelque chose** (`… is not JSON — a comment in a .json file is the usual reason`) et n'est pas dans `REFUSING`. Sa phrase est bien dans `Docs/commandes.md`, mais hors de la section vérifiée, donc par chance.

**Et surtout, la liste ne se défend pas elle-même.** Je l'ai réduite de trois fichiers à un :

```ts
const REFUSING = ['scripts/board-views.ts'];
```

→ **0 test rouge**, suite **verte**, et le total passe de **1383 à 1342** tests. **Quarante et une vérifications disparaissent sans un bruit.** C'est mot pour mot le bloquant n° 1 de la 3.8.1 — *« un garde-fou qui lit une liste fixe rouille dès qu'un fichier déménage »* — qui peut se reproduire à l'identique. Son frère jumeau dans le même fichier, `ROWS_WRITTEN_DOWN = 76`, est **épinglé** et fait rougir si on retire une ligne du tableau. Le nombre de **fichiers relus** et le nombre de **fragments extraits** ne le sont par rien. Un `expect` sépare ce garde-fou de l'étanchéité. *(Et j'ai vérifié : les 76 lignes du tableau sont bien 76, et chacune rend sa phrase.)*

### `scripts/match.ts` : la logique est partie, les deux conséquences ne sont pas fermées

Le fichier fait maintenant **63 lignes** — contre « une quarantaine de lignes de code » avant, mais la boucle sur les dossiers, le filtre, la comparaison de dates de modification, la découpe de nom de fichier et le `try/catch` qui avalait tout ont bien disparu. `newestOf` et `openCursor` vivent dans `saved-match.ts`, mesuré à 100 %. **Le gros du bloquant est traité.**

Ce qui reste dans le point d'entrée : `folders()`, `fileIn()`, `logOf()` — trois lectures de fichier, acceptables —, **la boucle qui retire les autres curseurs** *(écrite deux fois, dans `match.ts:54` et `replay.ts:35`)*, et surtout **la ligne qui décide sur quelle partie la ligne tombe** :

```ts
const open = cursor === undefined ? newestOf(here, logOf) : newestOf([cursor.id], logOf);
```

C'est une **décision**, pas une lecture de fichier, et c'est la décision que la story exige de tester (§2, *« un test de plus, celui qui dit sur quelle partie la ligne tombe »*). Elle est dans le fichier hors mesure, et **ma modification la remplaçant par `newestOf(here, logOf)` ne fait rougir aucun test** (M6). Le comportement est juste — je l'ai joué : avec deux parties sur le disque, en rejouant la plus **ancienne**, le coup tapé dérive bien de l'ancienne et les deux journaux restent intacts —, mais rien ne le tient.

Les **deux conséquences** que la relecture 3.8.1 avait reproduites :

| Le fichier de la partie | 3.8.1 | Aujourd'hui |
|---|---|---|
| vidé à la main | `no match in progress` — faux | `matches/<id>/match.json is not readable: delete it, or begin a new match with start`, code 1 — **traité** ✅ |
| JSON cassé | `no match in progress` — faux | la même phrase, code 1 — **traité** ✅ |
| un fichier abîmé **à côté** d'un fichier valable | la partie valable devenait injoignable | la commande s'arrête en nommant le fichier abîmé ; la partie valable reste injoignable, mais on sait **pourquoi** — acceptable, c'est le choix écrit dans `newestOf` |
| **JSON valable, mauvaise forme** (`{}`, `[]`) | `Cannot read properties of undefined (reading 'lower')` | **`Cannot read properties of undefined (reading 'length')`** — ❌ **pas traité**, constat B3 |

La recommandation 2 de la relecture 3.8.1 disait : *« Faire descendre `newest()` … **avec la vérification de la forme d'une partie relue** »*. La descente est faite ; la vérification de la forme ne l'est pas. `logIn` (`saved-match.ts:723`) fait toujours `JSON.parse(read(id)) as SavedMatch` — un **forçage de type**, pas un contrôle. Et `REVIEW-STORY-3.8.1.md` porte `## Statut : ✅ DONE — tous les défauts traités`.

### Un troisième chemin, neuf, et pire

La 3.8.2 ajoute le curseur, et le curseur peut nommer un dossier sans journal :

```bash
mkdir -p matches/ghost && echo '{"at":1}' > matches/ghost/replay.json
npm run match -- show board     → code 1, « matches/ghost/match.json is not readable: … or begin a new match with start »
npm run match -- start "…"      → LA MÊME ERREUR
npm run match -- start-from …   → LA MÊME ERREUR
```

**Toute la commande est morte, `start` compris** — et le message conseille `start`, qui ne marche pas. Avant la 3.8.2, `start` passait (le point d'entrée ne lisait pas de curseur). La story nomme ce piège en toutes lettres : *« Un curseur orphelin. Le fichier d'une partie qu'on a supprimée. »* Il n'est pas traité, et aucun test ne l'essaie. Constat B2.

---

## 3. `start-from` — chaque mauvais fichier essayé

### Le test sur lequel il demande d'insister

*« Chaque fichier commité est joué pour de vrai »* — `saved-match.test.ts:299`. Il lit **le vrai dossier** `simulation/positions/`, exige qu'il ne soit pas vide, démarre une partie avec le contenu réel de chaque fichier, et vérifie le nom.

**Sa vérification refaite** : j'ai copié `checkmate-in-the-corner.json` en `payload-1.json` et relancé. **1 test rouge**, en nommant le fichier :

```
payload-1.json is not named after what it holds:
  expected 'payload-1.json' to match /^[a-z][a-z-]*[a-z]\.json$/
```

Le garde-fou mord. ✅

**Refuser un chiffre dans un nom est-il une bonne règle ?** Oui, mais la règle réelle est plus large que ce qui est écrit, et c'est tant mieux. L'expression refuse en fait les majuscules, les tirets bas, les points et les noms d'une seule lettre, autant que les chiffres. Le motif est honnête — un compteur dans un nom (`payload-1`, `test2`) est le symptôme d'un fichier qui ne dit pas ce qu'il contient, et c'est bien le mal qu'on veut empêcher. **La seule chose arbitraire est le cas d'un chiffre qui porte du sens** : `checkmate-in-2.json` ou `mate-in-3-moves.json` seraient refusés alors qu'ils disent exactement ce qu'ils portent. Un mat en deux coups est un nom de situation parfaitement légitime aux échecs. Je garderais la règle et je la relâcherais le jour où ce cas se présente — mais il se présentera.

### Les dix-neuf mauvais fichiers

Tous lancés **pour de vrai**, en sous-processus, avec le vrai `npm run match -- start-from`.

| Le fichier | Ce qu'elle répond | Code |
|---|---|---|
| vide | `simulation/positions/empty.json is not readable JSON` | 1 |
| pas du JSON *(« this is not json at all »)* | `… is not readable JSON` | 1 |
| `null` · `[]` · `"une chaîne"` | `… must hold { "position": "…" }` | 1 |
| pas de clé `position` · `position: ""` · `position: 42` | `… needs a "position": the board, written as one line` | 1 |
| `deck` écrit pour `decks` | `… has keys that mean nothing: deck (expected position, opening, decks)` | 1 |
| deux clés inconnues | `… keys that mean nothing: hand, facing` | 1 |
| `opening: "sideways"` · `opening: 7` | `not a side: sideways (expected lower or upper)` | 1 |
| `decks: ["snare"]` · `decks: "snare"` | `… decks holds a list per camp, as in { "lower": ["snare"], "upper": [] }` | 1 |
| `decks: { middle: … }` | `not a side: middle` | 1 |
| `decks: { lower: "snare" }` · `[["snare"]]` · `["snare", 7]` | `… the deck of lower holds card names, as in ["snare", "bolt"]` | 1 |
| une pioche qui nomme une carte inconnue | `not in this simulation: dragon` | 1 |
| **une position sans héros** | `lower has no hero on this board: mark one unit with /hero` | 1 |
| **deux héros du même camp** | `lower already has a hero, king on d1: one hero per camp` | 1 |
| le camp haut sans héros | `upper has no hero on this board: mark one unit with /hero` | 1 |
| sans nom du tout | `start-from needs a name, as in start-from checkmate-in-the-corner` | 1 |
| un nom sans fichier | `there is no position called nope: look in simulation/positions/` | 1 |

**Dix-neuf sur dix-neuf : une phrase lisible, en anglais, et le code 1. Rien ne casse la partie.** C'est solide.

Un seul reproche : **les trois refus de position ne nomment pas le fichier**. « lower has no hero on this board » vient du moteur et ne dit pas de quel fichier on parle. Avec vingt situations écrites d'avance, c'est une minute de perdue — mineur 12.

### « La main, ce sont les quatre premières de la pioche » — d'où vient le quatre

**De `rules.handSize`, mesuré.** J'ai mis `handSize` à **2** dans `packages/rules/default.json` et rejoué la même ligne :

```
avant : lower  crystals none · hand snare, bolt, archer, pikeman · deck 2
après : lower  crystals none · hand snare, bolt · deck 4
```

Et la suite devient rouge sur 6 tests, dont `packages/rules/default.test.ts :: are the numbers of the PRD, and nothing else` — c'est-à-dire **au bon endroit** : le chiffre est épinglé sur la donnée, pas sur le code. `matchOf` écrit `deck.slice(0, rules.handSize)`. **ADR-04 respecté.**

### Les cinq modifications annoncées, et le fichier commité

Les cinq sont tuées (tableau du §1). Et le fichier commité est bien celui du cas complet : `simulation/positions/checkmate-in-the-corner.json` porte la position du mat, `opening: "lower"`, `decks: { lower: ["snare","bolt"], upper: [] }`, et `start-from` imprime `hand snare, bolt · deck 0` — ce que le test épingle.

---

## 4. Les six règles du projet

| La règle | Ce qu'elle disait | Ce qu'elle dit | Mon jugement |
|---|---|---|---|
| `build-test-dev-commands.md` *(+8)* | deux commandes de plus dans la table ; la liste des fichiers hors mesure portait `show-board.ts` et `check-cards.ts` | `match` et `replay` entrent dans la table et dans la liste hors mesure | **Honnête, mais une des trois conditions n'est pas remplie.** La règle elle-même autorise déjà toute commande neuve *(tranché le 2026-10-02)* : ce n'est donc pas une règle taillée pour le lot, et la troisième réécriture en quatre stories n'est que l'application mécanique d'une décision déjà prise. **Mais la deuxième condition est « ne porter aucune logique »**, et `match.ts:35` porte la décision de savoir sur quelle partie la ligne tombe — ma modification de cette ligne survit à toute la suite. La règle est appliquée sans que la condition soit vérifiée. *(Et une virgule manque : « `check-cards.ts` *(ajouté le 2026-09-29)* `scripts/match.ts` et … ».)* |
| `project-structure-module-organization.md` *(+11)* | l'arborescence ignorait `simulation/` et `matches/`, et ne connaissait que deux fichiers de `scripts/` | `simulation/`, `matches/<id>/`, les quatre fichiers de `scripts/` et les deux `Docs/moteur/` sont entrés | **Honnête et en retard d'une story** : c'était le mineur 14 de la relecture 3.8.1. Une seule chose rouille encore : la règle nomme le garde-fou du moteur `no-dependencies.test.ts`, le fichier s'appelle `dependencies.test.ts` *(antérieur au lot)* |
| `version-bump.md` *(+1 ligne réécrite)* | « un commit entièrement sous `supabase/`, ou entièrement dans `Docs/`… ne bumpe pas » | **`scripts/` et `simulation/` entrent dans la liste, avec « même si c'est un `feat:` »** | ⚠️ **À trancher par l'utilisateur, et ça ne l'a pas été.** La relecture 3.8.1 avait écrit noir sur blanc, à son constat 17 : *« les deux lectures de `version-bump.md` donnent deux réponses opposées … **À trancher par l'utilisateur** »*. Le compte rendu 3.8.1 répond lui-même, à sa ligne 140, et **réécrit la règle** pour que sa réponse devienne la règle. Le raisonnement est bon — une commande de développement n'est pas une fonctionnalité pour qui joue —, mais ce n'est pas au développeur de clore une question que le relecteur a renvoyée à l'utilisateur. Et **`HANDOVER-STORY-3.8.2.md` ne mentionne pas du tout ce changement de règle.** La racine reste à `0.21.0`, et `package.json` n'est modifié que pour ajouter les deux scripts : **cohérent avec la nouvelle règle**, et donc incohérent avec l'ancienne |
| `parler-clair.md` *(+4)* | la liste des mots qui ne veulent rien dire | deux entrées de plus — « une seule porte », « le plateau en vigueur » — et un avertissement : la liste vaut **d'abord pour les titres** | **Honnête**, et c'est un durcissement : elle rend plus difficile d'écrire un titre obscur. ⚠️ Une contradiction à régler : `language.md` **prescrit** « le plateau en vigueur » comme le mot français de `boardInForce`, et `parler-clair.md` le range maintenant parmi les mots à remplacer. Deux règles donnent la consigne inverse sur la même expression — mineur 19 |
| `doc-du-moteur.md` **(neuve)** | — | `Docs/moteur/reference.md` se met à jour **dans le même commit** que le moteur ; les comptes se **mesurent** ; aucun exemple écrit de tête ; **aucun nom de donnée de test** dans un exemple | **Honnête, et c'est la plus exigeante des six** : elle crée une obligation permanente pour toutes les stories à venir et ne facilite rien dans celle-ci. ⚠️ Deux réserves. Elle n'est **déclarée dans aucun compte rendu** (M8). Et son propre interdit — pas de `king`, `queen`, `orc`, `pike`, `bow` dans un exemple — est enfreint **18 fois** dans la plus grosse section neuve du lot, `Docs/commandes.md` ; le développeur l'a appliqué au message de `start` et pas au document. *(`Docs/moteur/reference.md` et `simulation.md`, eux, sont propres : zéro nom de donnée de test — vérifié par `grep`.)* |
| `language.md` *(+1 ligne réécrite)* | « **neuf** phrases … **huit** devancées, la neuvième déclarée … les **deux** fichiers qui résolvent une carte » | « **onze** phrases … **neuf** devancées, **deux** déclarées … les **trois** fichiers », et **« le compte se relit à chaque story »** | **Honnête** : c'est le mineur 12 de la relecture 3.8 et le même de la 3.8.1, enfin corrigé, et le glossaire porte maintenant la consigne de le remesurer. **Mesuré** : `REACHABLE` 9 + `NOT_CAUGHT` 2 = 11, `RESOLVING` 3 fichiers. ⚠️ Mais `packages/engine/src/cards/problems.ts:14` dit encore *« the **two** files that resolve a card »* — le compte rendu 3.8.1 annonce ce point corrigé dans `problems.ts` ; il ne l'est qu'à moitié (mineur 17) |

### Et `REVIEW-STORY-3.8.md`, modifié de deux lignes

Lu mot pour mot. Les deux lignes ajoutées sous le statut DONE disent que **la clôture a été posée un cran trop tôt**, que deux des sept mineurs n'étaient pas traités, lesquels, qu'ils le sont depuis le 2026-10-04, et quelle leçon en tirer.

**Ce n'est pas un adoucissement, c'est un durcissement**, et c'est exactement ce que `story-workflow.md` autorise : *« consigner les corrections »*. Un rapport clos qu'on rouvre pour avouer qu'il était clos trop tôt est la bonne façon de le toucher. **Rien à reprocher ici.**

---

## Constats

### 🔴 Bloquants

| # | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|
| **B1** | `scripts/saved-match.ts:576` et `:591` | **On dérive quand il ne faut pas.** Après un rejeu, le **premier** coup tapé est ajouté au journal mais **le curseur n'avance pas** ; le journal fait alors une ligne de plus que le curseur, et le **deuxième** coup dérive. Reproduit en sous-processus, six lignes, §1 : `replay --from` · `replay end` · un coup *(ajouté)* · un coup *(« derives at move 2 »)*. Le coup d'avant n'est **pas** sur la ligne qu'on continue, et il n'existe aucun verbe pour fermer un rejeu : il faut supprimer `matches/<id>/replay.json` à la main. **Aucun des 26 tests ne joue deux coups de suite après un rejeu** — le gros test finit sur la dérivation | La partie se scinde en silence dans l'enchaînement le plus ordinaire qui soit : regarder une partie, puis continuer à la jouer. C'est le risque n° 1 que le compte rendu désigne lui-même, et les cinq tests qu'il annonce dessus passent tous à côté |
| **B2** | `scripts/match.ts:34-35` · `saved-match.ts:697` | **Un curseur qui nomme un dossier sans journal tue toute la commande `match`, `start` compris.** `mkdir matches/ghost ; echo '{"at":1}' > matches/ghost/replay.json` → **tous** les verbes sortent en code 1 sur `matches/ghost/match.json is not readable: delete it, or begin a new match with start` — y compris `start` et `start-from`, donc **le conseil que le message donne ne marche pas**. Avant la 3.8.2, `start` passait. La story nomme ce piège : *« Un curseur orphelin. Le fichier d'une partie qu'on a supprimée. »* Aucun test ne l'essaie | Un piège signalé par la story n'est pas traité, et la commande devient inutilisable jusqu'à ce que l'utilisateur devine qu'il faut supprimer un fichier dans un dossier ignoré par git |
| **B3** | `scripts/saved-match.ts:723-729` | **Un `match.json` de forme fausse imprime toujours du JavaScript brut.** `{}` ou `[]` → `Cannot read properties of undefined (reading 'length')`, code 1. La relecture 3.8.1 a trouvé la même chose *(`reading 'lower'`)*, l'a classée 🔴, et a recommandé *« la vérification de la forme d'une partie relue »*. `logIn` fait toujours `JSON.parse(read(id)) as SavedMatch` — un forçage de type. Un fichier **vide**, lui, est bien attrapé ; un `played` qui tient n'importe quoi rend une phrase du lecteur d'action, ce qui va. **`REVIEW-STORY-3.8.1.md` porte « ✅ DONE — tous les défauts traités »** | La ligne du tableau de tests de la story — *« un fichier abîmé → une phrase lisible, code 1 »* — n'est pas tenue pour ce cas. Et une relecture est close sur un défaut vivant, pour la deuxième fois de suite |

### 🟠 Majeurs

| # | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|
| **M1** | `Docs/commandes.md`, § « La partie du mat, de bout en bout » | **Le bloc du mat attribue au dernier appel la sortie de deux appels.** Le document montre six appels séparés et écrit *« et le dernier appel imprime »* cinq lignes. **Mesuré** : `npm run match -- upper endTurn` imprime **trois** lignes ; les deux premières *(« upper turns rook to face w », « upper spends 1 activation — 0 left »)* sortent de l'appel **précédent**. Les cinq lignes ensemble sortent d'**un seul** appel : `upper face:h1:w,endTurn`. Même faute que le majeur 3 de la relecture 3.8.1 et le N1 de la 3.7 ; elle vient du compte rendu 3.8.1, qui l'annonce comme sa propre vérification | Le document est la référence, et son exemple de conclusion ne se reproduit pas. Un lecteur qui tape les six lignes ne reconnaît pas la cinquième sortie |
| **M2** | `scripts/replay.test.ts:169` | **Le test « never touches the log » ne touche aucun journal.** Il appelle une fonction pure vingt fois sur un objet **en mémoire**, que le `read` de son contexte **re-analyse à chaque appel** : il ne peut pas échouer. La story demandait *« le fichier de la partie est identique **octet pour octet** »*. **Mesuré** : quand je fais écrire le journal par `replay.ts`, **un** test rougit — et c'est le gros test de bout en bout, pas celui-là | Un titre de test qui promet plus que ce que le test mesure : le reproche de chaque relecture depuis la 1.11. La garantie existe, mais elle ne tient qu'à un test qui en fait vingt autres choses |
| **M3** | `scripts/documented-errors.test.ts:93` | **La liste des fichiers relus n'est épinglée par rien.** Réduite de trois fichiers à un : **0 test rouge**, suite verte, **1383 → 1342 tests**. Quarante et une vérifications disparaissent en silence. C'est le bloquant n° 1 de la 3.8.1 reproductible à l'identique ; son frère `ROWS_WRITTEN_DOWN = 76`, dans le même fichier, **est** épinglé. Et la liste est déjà incomplète : `scripts/card-report.ts` refuse quelque chose et n'y figure pas | Le garde-fou du document a été élargi mais pas rendu étanche. La prochaine fois qu'un refus déménage, rien ne le dira — exactement ce qui vient d'arriver |
| **M4** | `simulation/cards.json` · `Docs/commandes.md` · `scripts/replay.test.ts` | **« Retirer une carte de la simulation, c'est retirer une ligne » est faux pour au moins trois cartes sur vingt-huit.** **Mesuré**, une ligne retirée à la fois : `snare` → **23 rouges**, `bolt` → **21**, `blink` → **1**, `arquebusier` → **0**. Et parmi les 23, le test intitulé *« are a free choice: removing a line is all it takes, **and nothing else turns red** »*. Le majeur 4 de la 3.8.1 est à moitié traité — le test-miroir est parti —, et la 3.8.2 a **resserré** le couplage en écrivant `snare` et `bolt` en clair dans `replay.test.ts` | La chose qui justifie l'existence du fichier reste interdite pour les cartes qui servent aux tests, et le test qui promet le contraire est l'un de ceux qui tombent |
| **M5** | `scripts/saved-match.ts:565` vs `:547` | **`where` ne lit pas le curseur, `show board` le lit.** `WHERE` appelle `matchOf(saved, rules)` sans borne ; `SHOW` passe `at(saved, context)`. **Mesuré** : sur une partie où un piquier marche de `b1` à `b2`, pendant un rejeu au coup **0**, `npm run match -- lower where snare` répond sur le plateau de **la fin** du journal — il propose `b1` et pas `b2`, alors que le piquier est sur `b1` à cet instant. Écart non déclaré | Deux verbes de la même commande répondent sur deux instants différents de la même partie, sans que rien ne le dise. `where` est précisément la fonction dont la story 3.8.1 dit qu'elle sera celle de l'écran de jeu |
| **M6** | `scripts/match.ts:35` | **Le test exigé par la story — « sur quelle partie la ligne tombe » — n'est pas écrit.** La story l'ajoute explicitement le 2026-10-04 : *« s'il y a un rejeu en cours, elle tombe sur la partie rejouée ; sinon sur la plus récemment commencée … ça n'était écrit nulle part »*. **Mesuré** : remplacer cette ligne par `newestOf(here, logOf)` — ignorer le curseur — tue **0 test**. Le comportement est juste, je l'ai joué à la main avec deux parties sur le disque ; mais `newestOf` et `openCursor` sont testés **séparément**, et la ligne qui les joint vit dans le fichier hors mesure | Un test nommément exigé par la story n'existe pas, et le compte rendu ne le déclare pas. La seule chose qui tient la décision est le gros test, où une seule partie est sur le disque — donc la mutation y est équivalente |
| **M7** | `scripts/match.ts:48-49` · `replay.ts:36-37` | **Deux dérivations dans la même milliseconde écrasent le premier journal, en silence.** Prouvé en figeant l'horloge : la seconde dérivation réécrit `matches/<même nom>/match.json`, et la première branche n'existe plus. `writeFileSync` sans contrôle d'existence. La story écrit en gras : **« Rien n'est jamais perdu »** | Une promesse plus forte que la preuve — ce que `story-workflow.md` appelle un défaut à part entière. Déclaré en doute n° 2 par le compte rendu, ce qui est honnête ; un `existsSync` le fermerait |
| **M8** | `Docs/moteur/reference.md` *(neuf, 19,5 ko)* · `.claude/rules/doc-du-moteur.md` *(neuve)* · `.claude/rules/parler-clair.md` · `.claude/rules/version-bump.md` | **Un document de référence neuf et une règle de projet neuve ne sont déclarés dans aucun compte rendu.** `grep` sur les deux comptes rendus : `reference.md`, `doc-du-moteur` et `parler-clair` n'y apparaissent pas une seule fois, et aucune story ne les mentionne. `version-bump.md` est déclaré dans le compte rendu 3.8.1 seulement | *« Un écart tu, découvert par le relecteur, est un défaut majeur »* — la règle du compte rendu, mot pour mot. Un document de référence de 19,5 ko et une règle qui engage toutes les stories à venir ne sont pas des détails |
| **M9** | `Docs/commandes.md`, § « Ce qu'elle refuse, et ce qu'elle dit » | **Le tableau de résumé donne un message que la commande ne dit plus.** Il écrit `start needs a position, as in start "a1:king@lower/move-1/hero …"` ; la commande dit `start needs a position, as in start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"`. Le compte rendu, écart 6, dit précisément que ce message a changé. Ce tableau est **hors** de la section vérifiée par `documented-errors.test.ts`, dont le filtre n'accepte que les lignes commençant par `` `npm run … ` `` | Six lignes de documentation que rien ne confronte au code, dans un document dont une section entière est vérifiée dans les deux sens. L'une des six est déjà fausse |

### 🟡 Mineurs

| # | Où | Ce que j'ai trouvé |
|---|---|---|
| 1 | `documented-errors.test.ts:93` | Le garde-fou ne regarde que **3 des 5** fichiers de `scripts/` : une erreur neuve rougit dans `board-views.ts`, `actions.ts`, `saved-match.ts`, **pas** dans `match.ts` ni `replay.ts` — qui sont aussi hors mesure de couverture, donc invisibles deux fois |
| 2 | `Docs/commandes.md:194` et `:504` · `build-test-dev-commands.md` | **Deux titres `### Les six verbes`** dans le même document, donc deux ancres identiques. Et celui de `replay` annonce six verbes alors que le message de la commande en nomme **cinq** : `--from, next, back, end, or show`. Dans la même table de la règle, `show` est compté **deux** fois pour `replay` et **une** pour `match`. C'est le mineur 11 de la relecture 3.8.1 qui revient |
| 3 | `Docs/commandes.md:19` | L'entrée de table des matières de `replay` porte **deux** descriptions collées, dont celle de `match` — *« rejouer une partie enregistrée … — **la table de jeu** : une partie gardée entre deux appels »* —, et l'entrée de `match` n'en a aucune |
| 4 | `Docs/commandes.md`, § « Jouer un coup au milieu d'un rejeu » | Le schéma de la dérivation montre encore `2026-…Z.json` **à plat**, trois paragraphes au-dessus de la section qui explique `matches/<id>/match.json`. Reste de la première version |
| 5 | `Docs/commandes.md`, avant le tableau des erreurs de fichier | Deux phrases d'introduction contradictoires pour le **même** tableau : *« **Un** refus de plus ne se provoque pas depuis la ligne de commande »* puis *« **Dix** refus de plus ne parlent pas d'une ligne mais d'un fichier »* |
| 6 | `Docs/commandes.md`, § `where` | Le bloc de `where snare` est pris sur une position où le héros est en **`d1`** *(il propose `e1`, pas `d1`)*, que la page ne donne pas — deux paragraphes au-dessus d'un bloc qui annonce explicitement *« une position où le héros bas est seul en `e1` »*. Vérifié en lançant les deux |
| 7 | `Docs/commandes.md`, sections neuves | **Dix-huit emplois de noms de données de test** : `king` 6, `pike` 5, `queen` 4, `rook` 2, `bow` 1. La règle neuve `doc-du-moteur.md` l'interdit nommément *(« ils ne sont pas des cartes »)* et le développeur l'a appliqué au message de `start`, pas au document |
| 8 | `Docs/moteur/reference.md` §8 | *« **Chacun de ces nombres est vérifié par un test.** Ajouter ou retirer un mot fait échouer `npm test`, et celui qui le fait doit venir corriger ce tableau. »* **Aucun test ne lit ce document** *(`grep` sur tous les `*.test.ts`)*. Les **listes** sont bien épinglées — j'ai ajouté un 29ᵉ refus, 1 test rouge — mais les **nombres du tableau** ne le sont par rien, et rien n'oblige personne à venir ici. *(Les quinze comptes sont justes aujourd'hui : mesurés un par un contre les listes du moteur.)* |
| 9 | `scripts/saved-match.ts:626` | `begun(written, context, said, from?)` — le paramètre `said` vaut `` `saved` `` aux **deux** seuls appels. Un paramètre qui ne varie jamais, et une chaîne imprimée écrite en clair là où tous les autres mots de la commande sont des constantes nommées |
| 10 | `scripts/saved-match.ts:825-831` | `logOf` lit le fichier **deux fois** : `context.read(id)` dont le résultat est jeté, puis `logIn(id, context.read)` qui relit |
| 11 | `scripts/documented-errors.test.ts:166` et `:191` | `whatMatchSays` recopie mot pour mot le corps de `wordsOf`, déclaré vingt-cinq lignes plus bas, et ne l'appelle pas |
| 12 | `scripts/saved-match.ts:622` | Trois refus d'un fichier de position **ne nomment pas le fichier** : pas de héros, deux héros du même camp, le camp haut sans héros rendent la phrase du moteur sans dire d'où elle vient. Les treize autres nomment le fichier |
| 13 | `scripts/saved-match.ts:659` | Retirer le `Math.min` qui borne le curseur dans `at()` ne fait rougir **aucun** test — mais c'est une modification **équivalente** : `slice` borne déjà, et `upTo < length` est faux quand `upTo` dépasse. Ceinture et bretelles, pas un trou. Dit pour qu'on ne le cherche pas deux fois |
| 14 | `scripts/saved-match.ts:659` · `replay.test.ts:361` | La branche `cursor.id !== saved.id` est **inatteignable depuis la vraie commande** : `match.ts:35` construit toujours `open` à partir de `cursor.id`. Un test l'atteint en appelant `answer` directement. Le développeur a rendu `readPosition` **obligatoire** pour éviter exactement ce genre de branche *(écart 6)* ; ici il en a gardé une |
| 15 | `saved-match.test.ts` · `replay.test.ts` | **Deux verbes de `match` ne passent par le point d'entrée dans aucun test** — `show deck <camp>` et `show` tout seul — alors que la story écrit *« La 3.8.1 en a laissé trois qui ne passaient pas par le point d'entrée. **Tous y passent désormais** »*. Relevé en listant les 35 appels `run(home, …)` des deux fichiers |
| 16 | le dépôt, `matches/2026-10-04T12-23-47-218Z/replay.json` | **Un curseur traîne dans le vrai dépôt.** Le prochain `npm run match` de l'utilisateur tombera sur cette partie-là *(12-23-47)*, pas sur la plus récente *(12-58-54)*. `matches/` est ignoré par git, donc rien ne partira au commit — mais la surprise est posée |
| 17 | `packages/engine/src/cards/problems.ts:14` | Dit encore *« the **two** files that resolve a card, `spell.ts` and `target.ts` »* alors que `RESOLVING` en liste **trois** et que le glossaire dit trois. Le compte rendu 3.8.1 annonce ce point corrigé *« dans `problems.ts`, dans le glossaire, et dans l'en-tête de `caught-first.test.ts` »* : il ne l'est que dans deux des trois. Et la phrase du dessus est coupée au mauvais endroit — *« declared, not hidden.** The \n list, »* |
| 18 | `project-structure-module-organization.md` | La règle nomme le garde-fou du moteur `no-dependencies.test.ts` ; le fichier s'appelle `dependencies.test.ts`. Antérieur au lot, mais la règle vient d'être réécrite sans le voir |
| 19 | `parler-clair.md` vs `language.md` | `parler-clair.md` range **« le plateau en vigueur »** parmi les mots à remplacer ; `language.md` le **prescrit** comme le mot français de `boardInForce`. Deux règles, deux consignes opposées sur la même expression |
| 20 | `build-test-dev-commands.md` | Virgule manquante : *« `scripts/check-cards.ts` (ajouté le 2026-09-29) `scripts/match.ts` et `scripts/replay.ts` »* |
| 21 | `scripts/saved-match.ts:649-651` | `show deck lower nonsense` **ignore** le mot de trop et répond *(code 0)*, alors que `show board lower` le **refuse** *(code 1, « show board takes nothing after it »)*. Deux moitiés du même verbe, deux rigueurs |

---

## Ce qui est bien fait

- **Le cas complet de la story se rejoue à la main, mot pour mot.** Les cinq coups, le mat, `--from`, trois `next`, un `back`, `show deck upper`, `end`, le retour au coup 3, la dérivation : le journal d'origine garde ses cinq lignes, la dérivation en porte quatre, `derivedFrom: { id, atMove: 3 }`, le curseur passe à la branche puis revient à l'original avec `--from`, et les deux se rejouent séparément — l'original finit sur le mat, l'autre non. **Tout est exact.**
- **Quinze modifications annoncées, quinze tuées**, aux chiffres annoncés ou au-dessus. Les mesures du compte rendu sont honnêtes.
- **Le rejeu ne demande rien de neuf au moteur**, et c'est la bonne idée de la story : `matchOf(saved, rules, upTo)` est toute la machine, un troisième paramètre à valeur par défaut. Reculer coûte exactement ce qu'avancer coûte.
- **Dix-neuf mauvais fichiers de position, dix-neuf phrases lisibles en anglais et le code 1.** Aucun ne casse la partie. `start-from` est la partie la mieux finie du lot.
- **Le garde-fou de `simulation/positions/` mord** : un nom à chiffre fait rougir un test en nommant le fichier.
- **Les quatre mutations du dessin que la relecture 3.8.1 avait vues survivre tombent toutes** : le signe `×` *(2 rouges)*, l'objet qui écrase la lettre de la pièce *(1)*, la case vide *(1)*, la casse des deux camps *(3)*. L'aide `letterAt` qui lit la grille case par case est la bonne réponse.
- **Le quatre de la main vient de `rules.handSize`**, mesuré en le passant à 2. ADR-04 respecté, et le chiffre est épinglé sur `packages/rules/default.json`, au bon endroit.
- **Le motif d'exclusion de la couverture ne cache rien** : un fichier mort fait tomber le seuil dans les quatre dossiers essayés.
- **Les garde-fous du moteur mordent toujours** : une erreur neuve dans `spell.ts` → 1 rouge *(`caught-first.test.ts`, comme son en-tête le promet)* · un objet de case qui ne se déclenche plus → 10 · un objet qui tue aussi le héros → 4 · une case libérée par le Confesseur ignorée → 2 · libérée pour les **deux** camps → 1 · `escapesOf` qui ne lit plus l'échec → 9. **Le plateau en vigueur n'est jamais rangé sur une partie** : `Match` porte `board` *(l'imprimé)* et rien d'autre, et les dix endroits qui en ont besoin appellent `boardInForce(match)` à l'usage — ADR-15 respecté. **L'isolation du moteur tient** : `npm run typecheck:engine` à 0, et `dependencies.test.ts` refuse tout import qui ne commence pas par un point.
- **`REVIEW-STORY-3.8.md` est touché pour la bonne raison** : avouer que sa clôture était prématurée. C'est l'inverse d'un adoucissement.
- **`doc-du-moteur.md` est une règle qui coûte, et qui ne sert pas ce lot.** C'est la marque d'une règle écrite de bonne foi.

---

## Ce que je recommande

1. **Fermer B1 — la dérivation involontaire.** Quand un coup est **ajouté** à une partie pour laquelle un curseur existe, le curseur doit suivre *(ou disparaître)*. Et il faut **un test qui joue deux coups de suite après un rejeu** : c'est le seul enchaînement que les 26 tests ne traversent pas. Pendant qu'on y est, un verbe `replay -- close` rendrait la chose explicite au lieu de la rendre implicite.
2. **Fermer B2 et B3 d'un seul geste : vérifier la forme d'un journal relu.** Une fonction `logOf(text)` qui contrôle `position`, `opening`, `decks`, `cards` et `played` avant de rendre un `SavedMatch`, dans `saved-match.ts` donc **mesurée**, avec deux tests : `{}` et `[]`. Et **un curseur qui nomme une partie illisible doit être ignoré comme un curseur abîmé l'est déjà** — c'est un regard, pas une donnée, et perdre un regard ne doit pas coûter la commande.
3. **Épingler la liste du garde-fou du document** *(M3)* — un `expect(REFUSING).toHaveLength(3)` et un compte des fragments extraits, comme `ROWS_WRITTEN_DOWN = 76` le fait déjà des lignes. Et y entrer `scripts/card-report.ts`.
4. **Recopier du terminal le bloc du mat de `Docs/commandes.md`** *(M1)* : soit montrer `upper face:h1:w,endTurn` en un appel, soit couper le bloc en deux. Et corriger le message de `start` du tableau de résumé *(M9)*, le chemin `matches/x.json` du tableau des fichiers, et les quatre blocs périmés des mineurs 2 à 6.
5. **Écrire le test « sur quelle partie la ligne tombe »** *(M6)* — deux parties sur le disque, un rejeu sur l'ancienne, un coup tapé — et faire descendre la ligne de décision de `match.ts` dans `saved-match.ts` si l'on veut la mesurer.
6. **Faire du test « le journal n'est jamais touché » un vrai test de fichier** *(M2)*, ou renommer son titre pour qu'il dise ce qu'il mesure.
7. **Trancher ce qu'est `simulation/cards.json`** *(M4)* : soit on peut en retirer une ligne, et alors les tests cessent d'écrire `snare` et `bolt` en clair *(une constante locale par fichier de test suffit)* ; soit on ne peut pas, et les deux documents cessent de le promettre.
8. **Faire lire le curseur à `where`** *(M5)*, comme `show board` le lit — une ligne.
9. **Ajouter un contrôle d'existence avant d'écrire un journal neuf** *(M7)*, pour que « rien n'est jamais perdu » soit vrai.
10. **Déclarer `Docs/moteur/reference.md`, `doc-du-moteur.md`, `parler-clair.md` et `version-bump.md`** dans `HANDOVER-STORY-3.8.2.md` *(M8)*.
11. **Les décisions sans arbitrage, à porter à l'utilisateur** : la réécriture de `version-bump.md` *(que la relecture 3.8.1 lui avait nommément renvoyée)*, le nom `start-from` plutôt que `--start-from-payload`, et le fait qu'un chiffre porteur de sens dans un nom de situation *(`mate-in-3`)* est refusé.
12. **Nettoyer le curseur qui traîne dans `matches/`** du vrai dépôt *(mineur 16)* avant la prochaine séance.

---

## Hygiène

Tout le travail a été fait dans une **copie complète du dépôt, hors du dépôt**, `node_modules` compris, et **`npm install` n'y a jamais été lancé**. Les mesures de `ce3cb7e` ont été prises dans une seconde copie, faite par `git archive`.

Les liens du vrai dépôt sont **inchangés** à la fin, exactement comme au début :

```
cards  -> ../../../packages/cards
engine -> ../../../packages/engine
rules  -> ../../../packages/rules
```

Les seize fichiers de code et de données que j'ai modifiés dans ma copie pour jouer les mutations ont tous été comparés octet pour octet au dépôt à la fin : **identiques**. Aucun fichier mort ne reste. L'arbre de travail du dépôt est tel qu'au début — dix-sept fichiers modifiés et treize non suivis —, `matches/` porte toujours ses six fichiers, et **aucun fichier du projet n'a été touché, hors ce rapport. Rien n'a été stagé ni commité.**
