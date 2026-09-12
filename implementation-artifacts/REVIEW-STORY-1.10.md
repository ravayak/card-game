# Review — STORY 1.10 : le déplacement compté en points

*Relu le 2026-09-12.*

## Statut : ✅ **DONE** — les 14 défauts traités le 2026-09-12

Les quatre majeurs : le trou du « 3 permet d'aller au-delà » comblé par un couloir où la seule sortie est un marais · la phrase de légende retenue **pour tous les affichages à la fois**, avec un garde-fou qui refuse qu'un affichage soit absent de la table — c'était la troisième récidive, la classe de défaut est fermée · `escapesOf` renvoie enfin à `reachableFrom` dans le code, et non seulement dans le compte rendu · la décision de vocabulaire et les 22 documents réécrits sont déclarés, et `HANDOVER-STORY-1.8.md` porte l'amendement qui dit que sa promesse n'est plus vraie à la lettre.

Merci pour le second calcul indépendant, que je n'avais pas écrit : 4 000 positions, zéro désaccord.

**Avant** : 470 tests, cinq lignes du moteur cassables sans que rien ne rougisse, un fichier source binaire pour git · **après** : **485 tests en 2,0 s**, treize lignes cassées une à une et **aucune ne survit**, couverture 100 % (596 · 300 · 129 · 541).

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

La règle est juste — j'ai réécrit le calcul moi-même, autrement, et comparé sur 4 000 positions tirées au hasard : **aucun désaccord** — le piège annoncé est traité et un test le prouve, les huit mesures du compte rendu sont exactes au test près, et les quatre rapports de relecture retouchés n'ont **rien** perdu de leurs défauts *(vérifié mécaniquement)*. Mais une ligne du tableau des tests de la story n'est pas écrite et une modification du code passe inaperçue à cause d'elle, une phrase affichée à l'utilisateur n'est tenue par aucun test, une décision de la story est faite à moitié pendant que le compte rendu la déclare faite, et le compte rendu ne dit rien d'une vingtaine de documents réécrits.

## Les mesures

Toutes lancées par moi, dans le dépôt, à l'instant. **Elles concordent exactement avec ce que le compte rendu annonce.**

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **14 fichiers, 470 tests**, tous passants, 1,82 s |
| `npm run coverage` | **100 %** — instructions **594/594** · branches **298/298** · fonctions **129/129** · lignes **539/539** |
| `npm run typecheck` | aucune erreur, code de sortie 0 |
| `npm run typecheck:engine` | aucune erreur, code de sortie 0 |
| `npm run show-board reach d4 "d4:pike@lower/move-2 c3:cost-2"` | code 0, et le dessin est **identique caractère pour caractère** à `Docs/commandes.md:941-970` et au dessin de la story |
| `npm run show-board reach a1 "d4:pike@lower/move-2"` | `no unit on a1: reach is where a unit can walk, so there has to be one`, **code 1** |
| `npm run show-board reach d4 "d4:tower@lower/cross:1"` | code 0, *« with 0 points? »*, grille vide |
| `npm run show-board zzz` | la liste des treize affichages contient bien `reach`, mot pour mot comme `Docs/commandes.md:825` |

**Décompte par fichier**, obtenu par le rapport JSON de vitest, pas à la main : board-views 63 · board 57 · check 35 · control 23 · coverage 47 · dependencies 2 · documented-errors 30 · geometry 44 · mate-positions 30 · **movement 22** · notation 65 · square-set 25 · square 14 · text 13 = **470**. Les quatorze chiffres du compte rendu sont justes.

**Avant la 1.10 : 435 tests, 13 fichiers.** *(Le 434 de ta note est à un test près : `REVIEW-STORY-1.9` mesurait 431 avant ses corrections, et `HANDOVER-STORY-1.9` 435 après.)* Les 35 tests ajoutés se répartissent exactement comme annoncé : movement 22, notation +6, board-views +5, documented-errors +2.

### Rien n'est sorti de la mesure

`coverage/coverage-summary.json`, lu fichier par fichier : **`packages/engine/src/board/movement.ts` est mesuré** — 24/24 instructions, **15/15 branches**, 1/1 fonction. Treize fichiers de production sont mesurés, plus deux `index.ts` à 0/0 qui ne font que réexporter. `vitest.config.ts:29` n'exclut toujours que `scripts/show-board.ts`, avec le commentaire qui interdit d'en ajouter. Aucune exception nouvelle.

## Mon propre calcul, écrit autrement

C'est ce que le compte rendu désigne lui-même comme *« le trou le plus large de cette story »* (point 2 de ce sur quoi il demande d'insister). Je l'ai comblé.

J'ai réécrit `reachableFrom` depuis la règle seule, avec une forme délibérément différente : **voisinage construit par arithmétique colonne/rangée**, sans toucher à la table `neighbors()` du moteur ; **relâchement répété sur les 64 cases dans l'ordre numérique** jusqu'à ce que plus rien ne bouge, au lieu d'une frontière qui avance ; terrain et occupation lus dans mon propre modèle, pas dans les jeux de cases préparés par le plateau.

- **4 000 positions tirées au hasard** : jusqu'à 14 terrains, prix tirés de 1 à 4, les trois façons de barrer *(`nobody`, `everybody`, `enemies` avec son propriétaire)*, jusqu'à 10 unités des deux camps, vitesse de 0 à 6, départ n'importe où.
- **Zéro désaccord.** Y compris sur les départs au bord et au coin, donc **aucun chemin ne sort d'un bord pour réapparaître de l'autre côté** — le défaut numéro un de ce moteur.

Le calcul est dans `/tmp/claude-1000/…/scratchpad/crosscheck.ts`, avec un tirage reproductible.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 470 tests |
| `npm run coverage` reste à 100 % | ✅ | 594/298/129/539, `movement.ts` compris |
| Les deux `typecheck` sont verts | ✅ | code 0 pour les deux |
| **Marquer une case au prix du premier chemin trouvé, au lieu du moins cher, fait tomber la suite** | ✅ | `movement.ts:68` : `known !== undefined && known <= cost` remplacé par `known !== undefined` → **1 test rouge**, `walks ON from a square once a cheaper way to it turns up`. C'est exactement ce que le compte rendu annonce |
| **Ignorer `blocksMovement` fait tomber la suite, et sur des cases différentes selon qu'on oublie les unités ou le terrain** | ✅ | `barred` privé de son contenu → **6 rouges** · `barred` = `occupied()` *(le terrain ne barre plus)* → **4 rouges** · `barred` = `blocksMovement(side).minus(occupied())` *(les unités ne barrent plus)* → **3 rouges**. Trois listes différentes |
| `npm run show-board reach` dessine l'exemple de la story, **vérifié à la main** | ✅ | lancé par moi : c3 atteignable, c2 atteignable par d3, b2 absente — les trois choses que la story annonce |
| `Docs/commandes.md` documente l'affichage, et son message de refus est dans le tableau, donc `documented-errors.test.ts` le lance | ✅ | `Docs/commandes.md:865` porte la ligne, `ROWS_WRITTEN_DOWN` passe de 21 à 22, et le nombre de lignes attendu est **écrit en dur et comparé à l'égalité** — en enlever une comme en ajouter une rend la suite rouge |

**Les treize lignes du tableau « Les tests » sont écrites, sauf une et demie** — voir les défauts 2 et 5.

## L'option retenue est bien celle qui a été construite

L'option **A** — *la vitesse vit sur l'unité* — est celle du code : `Unit` gagne `speed?: number` (`board.ts:88`), la notation lit et écrit `/move-3`, et `reachableFrom(unit, board)` n'a pas d'argument de budget. L'option B *(le budget en argument)* n'a laissé qu'une trace, au défaut 7.

## Le renommage de la story 1.8 : rien n'a été perdu

`STORY-1.8-echec-et-fuites.md` → `STORY-1.8-echec-et-cases-de-fuite.md` : **160 lignes avant, 160 lignes après.** J'ai normalisé les deux versions *(« fuite », « fuites », « case de fuite », « cases de fuite » réduits à un même jeton)* puis comparé ligne à ligne : **hors ce mot, deux lignes seulement changent**, et ce sont les deux lignes du statut *(🔨 EN COURS rouverte → ✅ DONE le 2026-09-12, sur accord de l'utilisateur, et l'encadré qui l'explique)*. **Aucune condition de fin n'a été affaiblie ni retirée.** Le défaut qu'une relecture précédente avait trouvé sur `EPIC-01` ne s'est pas reproduit.

## Les quatre rapports de relecture : retouchés, mais rien n'est effacé

C'est le point sur lequel tu insistais le plus, et la réponse est nette.

J'ai normalisé la version enregistrée *(`git show HEAD:…`)* et la version actuelle des quatre fichiers en réduisant *« fuite / fuites / case de fuite / cases de fuite »* à un même jeton, et en ramenant le nouveau nom de la story 1.8 à l'ancien. **Les textes normalisés sont alors identiques, caractère pour caractère, pour les quatre.**

| Fichier | Ce qui a changé | Un défaut adouci ? |
|---|---|---|
| `REVIEW-STORY-1.2.md` | 1 emploi du mot, dans « Ce qui est bien fait » | **Non** |
| `REVIEW-STORY-1.7.md` | 1 emploi du mot, dans le défaut 5 🟡 | **Non** — un seul mot change dans le défaut 5, *« la seule **fuite** »* devient *« la seule **case de fuite** »* ; le reproche, la gravité et la ligne citée sont intacts |
| `REVIEW-STORY-1.8.md` | 13 emplois du mot · 2 renvois au nouveau nom de fichier | **Non** — verdict ❌ NON CONFORME inchangé, les huit défauts et leurs gravités inchangés, les chiffres *(369 → 403, 549/265/126/496)* inchangés |
| `REVIEW-STORY-1.8-seconde-relecture.md` | 20 emplois du mot | **Non** — verdict ❌ NON CONFORME inchangé, les 17 défauts inchangés, les deux ❌ du tableau des critères de fin **toujours ❌**, les 59 883 et 65 198 positions inchangées |

**Aucun verdict, aucune gravité, aucun chiffre, aucune recommandation n'a bougé.** Ce qu'il reste à reprocher n'est pas le contenu mais le silence : voir le défaut 4.

## Ce que j'ai trouvé

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/board/check.ts:46-63` · `HANDOVER-STORY-1.10.md:110` · `STORY-1.10:61` | **Une décision de la story faite à moitié, et le compte rendu la déclare faite.** La story décide : *« `escapesOf` n'est pas réécrit avec [`reachableFrom`] … Un commentaire dans chacune renverra à l'autre »*, et le compte rendu affirme : *« Chacune renvoie à l'autre en commentaire. »* C'est vrai d'un côté seulement : `movement.ts:31` nomme bien `escapesOf`. Le commentaire de `escapesOf` (`check.ts:46-62`, vingt lignes) **ne nomme jamais `reachableFrom`** — le seul mot « movement » de `check.ts` est `movementMasks`, ligne 73. `check.ts` n'est d'ailleurs pas dans la liste des fichiers livrés, ce que le compte rendu se contredit à lui-même | Le motif que les dix relectures précédentes ont trouvé à chaque fois : **une phrase du compte rendu plus forte que la réalité**. Et le risque visé est réel : deux fonctions de quinze lignes qui parcourent les mêmes voisines, dont une seule soustrait le contrôle adverse. Celui qui ouvre `check.ts` ne saura pas que l'autre existe |
| 2 | 🟠 majeur | `packages/engine/src/board/movement.test.ts:74-87` · `STORY-1.10:100` | **Une ligne du tableau des tests n'est pas écrite, et une modification du code en profite.** La story promet : *« un marais coûte 2 : 1 point ne suffit pas à y entrer · **2 oui** · **3 permet d'aller au-delà** »*. Les deux premières clauses sont écrites, la troisième non : **aucun test ne fait franchir un terrain cher puis continuer**. J'ai ajouté à `movement.ts:61` la ligne `if (from !== unit.square && board.moveCost(from) > 1) continue;` — *« on peut entrer sur du sol cher, jamais en repartir »* — et les **470 tests restent verts**. Le comportement, lui, est juste : `a1:pike@lower/move-3 a2:cost-2 b1:blocks-all b2:blocks-all` rend bien `a2 a3 b3`, trois points dépensés 2 + 1. Rien ne le tient | C'est la moitié de la règle *« le prix se paye à l'entrée »* : la story a prouvé qu'on peut **entrer** dans un marais, pas qu'on peut en **sortir**. Une ligne de test, déjà écrite à 90 % juste au-dessus *(le corridor de `:80-87`, avec 3 points au lieu de 2)*, la ferme |
| 3 | 🟠 majeur | `scripts/board-views.ts:151` · `Docs/commandes.md:965-966` | **Une phrase affichée à l'utilisateur n'est tenue par aucun test.** J'ai remplacé `` `the unit on ${from} can walk here` `` par `` `held` `` : la sortie devient `× yes — held` au lieu de `× yes — the unit on d4 can walk here`, et les **470 tests restent verts**. Cette phrase est pourtant publiée mot pour mot dans `Docs/commandes.md:965` et `:966`. Les deux autres textes du même affichage, eux, sont bien tenus : salir la question rend 3 tests rouges, annoncer 9 points au lieu de 0 en rend 1 | **C'est la troisième fois.** `REVIEW-STORY-1.6` défaut 4 et `REVIEW-STORY-1.7` défaut 6 ont signalé exactement ça, sur exactement cette fonction, et le nouvel affichage le recopie. Les légendes sont vérifiées par un préfixe, jamais par la phrase entière |
| 4 | 🟠 majeur | `HANDOVER-STORY-1.10.md:13-24` · `.claude/rules/language.md:109` · `HANDOVER-STORY-1.8.md:142` | **Le compte rendu ne déclare pas une décision de vocabulaire et la réécriture d'une vingtaine de documents qu'elle a entraînée.** Sa liste de fichiers livrés mentionne `language.md` pour *« `speed`, `reachableFrom` au glossaire »* — elle ne dit rien de la règle ajoutée au même endroit : *« On écrit toujours « case de fuite », jamais « fuite » tout court … Corrigé partout le 2026-09-12 : 127 emplois du mot nu dans 24 documents »*. J'ai retrouvé **19 fichiers Markdown** effectivement réécrits pour ce seul mot, dont `Docs/PRD.md`, `architecture.md`, `cartes-communes.md`, `classes.md`, `recap-projet-jeu-cartes.md`, `etude-lichess.md`, **quatre comptes rendus, quatre stories et les quatre rapports de relecture** — ces derniers malgré `HANDOVER-STORY-1.8.md:142` : *« Les comptes rendus et les rapports de relecture … n'ont pas été réécrits … Ce sont des relevés **datés** … les réécrire les rendrait faux. »* | La règle du dépôt dit qu'un écart tu, découvert par le relecteur, est un défaut majeur. **Le contenu, lui, est intact** — je l'ai prouvé mécaniquement ci-dessus, et la décision de vocabulaire est bonne. Ce qui manque est la déclaration : sans elle, c'est le relecteur suivant qui doit refaire ce que je viens de faire pour savoir si un reproche a été effacé |
| 5 | 🟡 mineur | `packages/engine/src/board/movement.test.ts:183` | **Aucun test ne distingue un sol à 3 d'un sol à 2.** J'ai remplacé `board.moveCost(to)` par `Math.min(board.moveCost(to), 2)` : **470 verts**. Le seul `cost-3` de la série est `:183`, dans le test qui n'assère que *« le plateau accepte chaque case rendue »* et ne regarde pas lesquelles. Le comportement est juste *(`d4:pike@lower/move-2 d5:cost-3` laisse bien d5 dehors)*, rien ne le tient | Le jour où une carte posera un terrain à 3 ou 4 — `cost-4` s'écrit déjà — le moteur peut le compter comme 2 sans qu'un test rougisse |
| 6 | 🟡 mineur | `packages/engine/src/board/movement.test.ts:39-42` · `STORY-1.10:97` | La ligne *« **au bord**, au coin »* du tableau des tests n'a que le coin : `a1`, deux fois. **Aucun départ sur un bord non-coin** *(a4, d1, h4…)*, là où il y a 5 voisines et non 3 ou 8 | La propriété qui compte — ne pas sortir d'un bord pour réapparaître de l'autre côté — est tenue ailleurs *(`geometry.test.ts`, story 1.3)* et mes 4 000 positions la confirment. C'est la story qui promet une ligne qu'elle n'a pas |
| 7 | 🟡 mineur | `STORY-1.10:108` | **La story porte encore la signature de l'option B, celle qui n'a pas été retenue** : *« `npm run show-board reach <case> <points> "<position>"` »*. La commande ne prend pas de `<points>` : elle les lit sur l'unité *(`takes: 2`)*. Le compte rendu déclare pourtant l'écart comme réglé — *« La story avait été écrite avant, avec la signature de l'option B ; elle est corrigée »* | La correction est faite partout sauf là. Un lecteur qui recopie cette ligne obtient `the "reach" view takes 2 arguments, got 3` |
| 8 | 🟡 mineur | `.claude/rules/language.md:109` | **L'encadré ajouté coupe le tableau du glossaire en deux.** Il est inséré entre la ligne `\| case de fuite \| escape \|` et la ligne `\| résolution (d'un échec) \| resolution \|`. En Markdown, une citation au milieu d'un tableau le termine : les deux dernières lignes — **résolution** et **menace** — ne sont plus dans le tableau et se rendront comme un second tableau sans en-tête | Deux concepts du glossaire sortent visuellement du glossaire. L'encadré placé après `\| menace \| threat \|` dit la même chose sans rien casser |
| 9 | 🟡 mineur | `scripts/board-views.ts:148` · `packages/engine/src/board/index.ts` | **Le moteur nomme ce zéro, l'affichage le réécrit en chiffre.** `board.ts:65` déclare `MOTIONLESS = 0` *(« une unité qui ne bouge pas du tout »)*, mais `board/index.ts`, le fichier qui réexporte le dossier, ne l'exporte pas — il exporte `BARE_MOVE_COST`, son voisin immédiat. L'affichage écrit donc `unit.speed ?? 0` en dur. *(L'engin lui-même est propre : `movement.ts` ne contient **aucun chiffre de règle**, vérifié ligne à ligne. ADR-04 est respecté là où il s'applique.)* | Deux endroits disent la même chose, un seul la nomme. `scripts/` n'est pas le moteur, donc ADR-04 n'est pas enfreint — mais exporter `MOTIONLESS` coûte une ligne |
| 10 | 🟡 mineur | `Docs/commandes.md:809-866` | **Trois refus nouveaux ne sont pas dans la section « Tous les messages d'erreur »** : `bad speed "x" in "…": expected a whole number, zero or more, as in move-3`, `"…" says how far it walks twice: a placement says each thing once`, et `malformed unit "…": two / at most, for what it reaches and how far it walks`. Le titre promet tous les messages, et le message équivalent pour le terrain y est bien — `:847`, *« says the cost twice »*, exactement la même faute écrite sur une autre chose | `REVIEW-STORY-1.8` défaut 7 portait déjà sur cette promesse. `documented-errors.test.ts` ne relit que les refus de `board-views.ts`, donc rien ne réclamera ces trois-là |
| 11 | 🟡 mineur | `HANDOVER-STORY-1.10.md:106` | *« Le parcours est une **relaxation**, pas un **Dijkstra**. »* Deux mots qui ne se comprennent que de l'intérieur, dans la section que l'utilisateur lit pour décider si la story est finie. `.claude/rules/parler-clair.md` demande qu'un tel mot soit défini **dans la même phrase** : ici l'explication est dans la phrase suivante, et elle est bonne — *« il repasse sur une case dès qu'un chemin moins cher apparaît »* | Les deux mots sont de trop : la phrase suivante suffit et se lit sans eux |
| 12 | 🟡 mineur | `packages/engine/src/board/movement.ts:41-45` | **Le garde-fou compare l'identifiant, jamais le camp.** Sur `d4:pike@lower/move-1 d5:blocks-lower`, demander `reachableFrom({...unit, side: UPPER}, board)` — la même unité, le même plateau, le camp menti — rend **d5**, la forteresse qui barre son vrai camp. Le camp écrit sur l'objet l'emporte sur le plateau | C'est le même motif que `assertStanding` dans `check.ts:94`, donc ni nouveau ni introduit ici. À l'Epic 2, l'appelant sera le moteur de tour et non un test : comparer aussi le camp coûte une condition |
| 13 | 🟡 mineur | `packages/engine/src/board/notation.ts` *(`parseSpeed`)* | `move-007` est lu 7 et **réécrit `move-7`** : écrire puis relire ne rend pas la même ligne. C'est la même fuite que `REVIEW-STORY-1.7` défaut 5 avait trouvée sur `range-down-0`, et elle vient du `/^\d+$/` déjà employé pour la portée | Sans conséquence en partie. C'est la règle d'égalité de deux positions qui a une entrée où elle est fausse |
| 14 | 🟡 mineur | `scripts/documented-errors.test.ts` *(octet 3045)* | **Le fichier contient deux octets nuls bruts**, écrits tels quels au lieu de l'échappement `'\0'`, dans `.replace(/\$\{[^}]*\}/g, '…').split('…')`. Git le traite donc comme binaire : `git diff` affiche `Bin 4653 -> 4653 bytes` au lieu de montrer le seul changement de cette story, `ROWS_WRITTEN_DOWN` de 21 à 22. J'ai dû passer le fichier par `tr` pour le relire. **Le défaut est antérieur à la 1.10** *(il est déjà dans `HEAD`)* | Un fichier du dépôt dont aucun changement n'est relisible en diff. Deux caractères à échapper |

> **Le point 3 du compte rendu** — *« `move-99` est accepté, alors que le PRD §6 dit de 0 à 4 ; je ne l'ai pas tranché »* — est honnêtement déclaré, donc ce n'est pas un défaut. Mais il a une conséquence qu'il ne dit pas : **deux tests s'appuient sur `move-99`** (`movement.test.ts:45` et `:49`), c'est-à-dire sur une vitesse que le PRD interdit. Si tu tranches pour un plafond, ces deux tests changent.

## Ce qui est bien fait

- **Le piège central est traité et il est prouvé au test près.** `movement.ts:68` garde le chemin le moins cher, et la position qui l'attrape — `d4:pike@lower/move-3 c3:cost-2`, où c2 se gagne à 2 par d3 et non à 3 par le marais, ce qui ouvre b1 — est exactement celle qu'il faut. Le compte rendu explique **pourquoi ses trois premiers tests ne l'attrapaient pas** *(le chemin cher dépassait déjà le budget, donc il était écarté avant de marquer quoi que ce soit)* : c'est la section la plus utile du document, et elle est juste.
- **Les huit modifications de code du compte rendu donnent exactement le verdict annoncé.** J'en ai essayé vingt-sept. Les huit siennes tombent avec les chiffres exacts qu'il écrit — 1, 6, 13, 3, 12, 2, 1, 15 — y compris le *« 1 test, et c'est voulu »* du piège. Deux seulement de mes dix-neuf autres survivent, ce sont les défauts 2 et 5.
- **Mon second calcul, écrit autrement, est d'accord partout** : 4 000 positions tirées au hasard, terrain à quatre prix, les trois façons de barrer, les deux camps, départs au bord et au coin compris. Zéro désaccord. C'est ce que le compte rendu désignait comme son plus gros trou, et le trou n'en cachait pas d'autre.
- **La leçon de la story 1.8 est appliquée, et mieux que dans la 1.8.** Le test *« what it promises, the board accepts »* repose l'unité sur **chaque** case rendue avec `withUnit`, et il exige d'abord `squares.length > 0` — c'est précisément le défaut 11 de la seconde relecture de la 1.8 *(une position qui rendait zéro case, donc une boucle jamais exécutée)*, attrapé avant d'être commis.
- **ADR-04 est tenu dans le moteur.** `movement.ts` ne contient aucun chiffre de règle : le budget vient de l'unité, le prix d'une case de `board.moveCost`, le zéro de `MOTIONLESS`. Et le défaut que tu me demandais de chercher — `expect(moveCost(...)).toBe(BARE_MOVE_COST)`, le code comparé à lui-même — n'est pas là : `board.ts:59` porte même le commentaire qui l'interdit, et passer `BARE_MOVE_COST` de 1 à 2 rend **16 tests rouges**.
- **Le garde-fou de l'isolation couvre le fichier neuf sans qu'on ait rien à déclarer.** `dependencies.test.ts` parcourt l'arborescence : j'ai ajouté `import { readFileSync } from 'node:fs'` dans `movement.ts`, **1 test rouge**.
- **Le dessin de `Docs/commandes.md` est une vraie sortie.** Je l'ai relancé et comparé ligne à ligne : identique, légende comprise. Le compte rendu reconnaît spontanément que le premier dessin qu'il avait mis dans la story était faux *(« il montrait à peu près deux fois moins de cases qu'il n'en faut »)* et qu'il l'a découvert en lançant le code — c'est la bonne façon de le dire.
- **Le vérificateur de documentation a été durci au bon endroit** : `expect(rows.length).toBe(22)` au lieu d'un seuil, donc ajouter **ou** retirer une ligne rougit. C'est la réponse au défaut 3 de la seconde relecture de la 1.8.
- **La notation accepte les deux groupes dans n'importe quel ordre et les réécrit toujours dans le même**, ce qui garde une position égale à une ligne unique — et un test le dit (`notation.test.ts`, *« is written back in one order only »*).
- **Le reste de `STORY-1.3:112` est corrigé** : la ligne dit maintenant `between(h2, h5)` = h3 et h4, avec la note de correction. *(La ligne 105, `between(h1, h5)` = h2, h3, h4, reste : elle est juste, et ne prétend pas décrire le §4.5.)* Et le même défaut a été corrigé dans le code, `geometry.test.ts:195`, avec le cas h1 gardé à côté sans prétendre être le §4.5.
- **Rien des stories précédentes n'a été abîmé** : `mate-positions.test.ts` (1.9) est intact, `board.ts` n'a gagné qu'un champ facultatif et une constante, et les 435 tests d'avant sont toujours là.

## Ce que je recommande

1. **Écrire le test manquant** *(défaut 2)* : le corridor de `movement.test.ts:83` avec `move-3` au lieu de `move-2` doit rendre `['a2', 'a3', 'b3']`. Puis **rejouer la modification** `if (from !== unit.square && board.moveCost(from) > 1) continue;` et prouver qu'elle rougit. Corriger sans le revérifier ne prouve rien.
2. **Mettre le commentaire de `escapesOf` en accord avec ce que le compte rendu affirme** *(défaut 1)* — ou corriger la phrase du compte rendu. Les deux sont acceptables ; laisser les deux en désaccord ne l'est pas.
3. **Exiger la phrase entière de la légende du `×`** dans `board-views.test.ts` *(défaut 3)*, et pas seulement son préfixe. C'est le troisième rapport qui le demande : le faire cette fois pour les **trois** affichages qui ont ce trou, pas seulement pour `reach`.
4. **Ajouter au compte rendu la décision « case de fuite » et la liste des documents réécrits** *(défaut 4)*, en disant explicitement que les quatre rapports de relecture ont été touchés, pour ce seul mot, et que rien d'autre n'y a changé. La déclaration vaut ici plus que la correction, puisqu'il n'y a rien à corriger.
5. **Un test avec du sol à 3 ou 4** *(défaut 5)* et **un départ sur un bord non-coin** *(défaut 6)*.
6. **Corriger `STORY-1.10:108`** *(défaut 7)*, **déplacer l'encadré du glossaire après la dernière ligne du tableau** *(défaut 8)*, **exporter `MOTIONLESS`** et l'employer dans l'affichage *(défaut 9)*, **ajouter les trois refus au tableau de `Docs/commandes.md`** *(défaut 10)*, **retirer « relaxation » et « Dijkstra »** *(défaut 11)*.
7. **Trancher le plafond de vitesse** — le moteur accepte `move-99`, le PRD §6 dit « de 0 à 4 ». C'est une décision de jeu, elle te revient ; deux tests en dépendent.
8. Les défauts 12, 13 et 14 sont de l'entretien, et aucun n'appartient en propre à cette story.
