# Review — STORY 3.8.3 : Le déroulé complet d'une partie, dans un fichier

*Relu le 2026-10-05.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-06

**Le majeur et les cinq mineurs : traités, aucun écarté.** Le détail est dans [`HANDOVER-STORY-3.8.3.md`](./HANDOVER-STORY-3.8.3.md), section « Les corrections de la relecture ».

Le majeur portait juste : le plateau du bloc zéro n'était tenu par rien. Un test épingle maintenant l'orientation de l'archer, les cristaux des deux camps et la phase du tour ; la mutation que ce rapport avait vue survivre — le bloc zéro dessinant la position d'après le coup 4 — **tue 1 test**. Et le doute n° 1 du développeur se referme comme ce rapport le disait : pas en gardant le compte de lignes, mais en écrivant le test qui manquait — le compte de lignes, lui, était **faux de un** et il est corrigé.

Mesures avant → après : **1450 → 1452 tests**, 38 fichiers, couverture **100 %** sur les quatre mesures *(2655 · 1793 · 409 · 2283)*, les deux `typecheck` à 0, `check-cards` à 0. `replay.test.ts` passe de 48 à **50**.

Une trouvaille de plus, en recomptant : ma correction du compte de lignes avait introduit une **branche morte** *(`?? []` sur un texte sans saut de ligne)*, qui a fait tomber la couverture à 99,94 %. Réécrite sans branche.

## Verdict d'origine : ⚠️ **CONFORME AVEC RÉSERVES**

Le verbe `full` marche, les deux fichiers sont écrits, et le `.log` que j'ai fabriqué moi-même est identique, ligne pour ligne, à l'échantillon de la story — y compris sur une partie que personne n'a jouée. Mais **le plateau du coup zéro n'est prouvé par aucun test** : je lui ai fait dessiner la position d'après le coup 4, et les 1450 tests sont restés verts avec 100 % de couverture ; s'y ajoutent quatre petites inexactitudes dans ce que la commande imprime et dans la documentation.

## Les mesures

Toutes lancées par moi, sur l'arbre tel qu'il est.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1450 tests, 38 fichiers, 0 échec** — conforme au compte rendu |
| `npm run coverage` | **100 %** — 2653/2653 instructions · 1793/1793 branches · 408/408 fonctions · 2282/2282 lignes. Conforme aux quatre chiffres annoncés |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **code 0**, « no problem » sur les quatre fichiers de cartes |

Comptés avec vitest (`--reporter=json`), jamais avec `grep`. Par fichier de `scripts/` : `replay.test.ts` **48** · `saved-match.test.ts` **74** · `documented-errors.test.ts` **137** · `engine-reference.test.ts` **27** · `board-views.test.ts` **109** · `card-report.test.ts` **12**. **Les six chiffres annoncés sont exacts.**

### La commande, lancée pour de vrai

J'ai fabriqué une partie hors du dépôt — `npm run match -- start-from checkmate-in-the-corner`, puis les cinq coups du mat — et lancé **les six verbes** :

| Ce que j'ai tapé | Ce que j'ai obtenu |
|---|---|
| `replay -- --from <partie>` | `replaying <partie> — 5 moves` |
| `replay -- next` | `> 1/5   lower consecrate:white` |
| `replay -- back` | `< 2/5   undone: lower endTurn` |
| `replay -- end` | `at the end — 5 moves played` |
| `replay -- show board` · `show deck lower` | le plateau · `hand    snare, bolt` |
| `replay -- full <partie>` | les deux fichiers écrits, **code 0** |

Le `.log` obtenu fait **163 lignes** et se lit d'un bout à l'autre : en-tête, coup zéro, cinq blocs, pied. **Il est identique à l'échantillon de la story** — j'ai comparé l'en-tête, le bloc du coup 1 et le bloc du coup 5 mot pour mot. Le `.json` se relit (`JSON.parse`), porte **6 coups** pour 5 lignes tapées, les événements en objets, les 28 définitions de cartes, et `outcome: {"winner":"upper","because":"checkmate","atMove":5}`.

Les refus marchent aussi : `full` sans nom → code 1 ; `full nowhere` → code 1 ; un journal illisible → code 1 et une phrase lisible ; un journal qui est du JSON mais pas une partie → code 1 et `… n'a pas de position`.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 1450 tests, 0 échec |
| `npm run coverage` reste à 100 % | ✅ | les quatre chiffres à 100 % |
| les deux `typecheck` sont verts | ✅ | 0 erreur chacun |
| les trois sortes de tests sont écrites | ⚠️ | §1, §1 bis et §2 sont là — **un cas listé manque** (constat 5), **un cas listé n'est pas prouvé** (constat 1) |
| lancer la commande et lire le `.log` d'un bout à l'autre | ✅ | fait ci-dessus, 163 lignes |
| le `.json` se relit, et le nombre de coups est celui du journal | ✅ | `JSON.parse` sur le fichier du disque, 6 coups pour 5 lignes |
| `Docs/commandes.md` porte le verbe et ses refus, **dans la section vérifiée par le test** | ✅ | deux lignes dans `### Tous les messages d'erreur`, et `documented-errors.test.ts` les rejoue (`whatReplaySays`) |
| `Docs/moteur/simulation.md` dit quand s'en servir en trois lignes | ✅ | `simulation.md:315-329` |
| `.claude/rules/build-test-dev-commands.md` compte le bon nombre de verbes | ✅ | « six verbes », et les six y sont nommés |

### Les pièges de la story

| Le piège | Traité ? | Un test le couvre ? |
|---|---|---|
| 1. partie inexistante ou journal abîmé | ✅ `full` passe par `logOf` → `logIn`, comme `--from` | ⚠️ deux cas sur trois (constat 5) |
| 2. partie de zéro coup | ✅ lancé pour de vrai : `nothing played yet`, le coup zéro, `not over — lower to play, 0 moves played`, **pas d'erreur** | ✅ `replay.test.ts:532` |
| 3. écrire par-dessus un fichier déjà là | ✅ remplacé, jamais accumulé | ✅ `replay.test.ts:874-880`, qui liste les quatre fichiers du dossier |
| 4. le point d'entrée ne porte aucune logique | ✅ `replay.ts:40-45` : un `if`, un `mkdir`, deux écritures | ✅ prouvé par la commande en sous-processus |
| 5. le curseur ne doit pas bouger | ✅ vérifié à la main (`{"at":2}` avant et après) | ✅ octet pour octet, `replay.test.ts:869` |
| 6. les séparateurs ne se confondent pas avec le plateau | ✅ `═`×72 et `─`×40 | ✅ quatre lignes de `═` comptées, `replay.test.ts:489` |

## Les modifications que j'ai jouées moi-même

Copie de référence prise **après** avoir vérifié l'arbre vert (259 tests verts sur les trois fichiers touchés). Arbre restauré et vérifié par empreinte après chaque essai.

| Ce que j'ai cassé | Tests rouges | Attrapé par le compilateur ? |
|---|---|---|
| le `.json` perd les objets des événements *(`events: []`)* | **1** | non — `tsc` reste à 0 |
| le `.json` ne porte que les identifiants des cartes | **1** | aussi, mais **le test rougit tout seul** |
| un seul des deux fichiers est écrit *(le `.json` n'est plus écrit)* | **1** *(la commande en sous-processus)* | aussi (variable inutilisée), **le test rougit tout seul** |
| un bloc porte le plateau d'**avant** sa ligne | **2** | non |
| `full` déplace le curseur | **2** | non |
| le coup zéro manque dans les deux fichiers | **10** *(le compte rendu annonce 5 — édition différente, dans le bon sens)* | non |
| **le bloc du coup zéro porte le plateau d'après le coup 4** | **0** ⚠️ | non |

Les six premières sont bien tuées, et tuées **par les tests**, pas par le compilateur. La septième est à moi : c'est le constat 1.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `scripts/saved-match.ts:967` et `scripts/replay.test.ts:473-491` | **Le plateau du bloc « move 0 » n'est vérifié par aucun test.** Je lui ai fait dessiner la position d'après le coup 4 — l'archer tourné à l'ouest, les deux camps avec un cristal blanc, au lieu de la position de départ : **0 test rouge**, couverture toujours à 100 %. Les seuls contrôles sur ce bloc portent sur son **titre** (`replay.test.ts:482` et `538`). Un essai plus grossier (le plateau **final**) n'a été attrapé que par le `164 lines` écrit en dur, et seulement parce que le nombre de lignes change | La story liste « le coup zéro — porte le plateau de départ » parmi ses tests, et son piège « un bloc porte le plateau du coup suivant » est couvert pour les coups 1 à *n* mais **pas pour le coup zéro**. Le fichier est destiné à être lu : un plateau de départ faux ne se voit qu'à l'œil, et rien ne protège contre une régression. Un test qui épingle une ligne du bloc 0 — par exemple `facing n` et `crystals none` — suffit |
| 2 | 🟡 mineur | `scripts/saved-match.ts:1073` | **Le nombre de lignes annoncé dépasse de un.** `whole.log.split('\n').length` compte le morceau vide d'après le dernier saut de ligne. La commande dit `164 lines` ; `wc -l` sur le fichier dit **163**. Sur la partie de zéro coup : `35 lines` annoncées, **34** réelles. Le chiffre est épinglé tel quel par `replay.test.ts:462`, et recopié dans `Docs/commandes.md:535`, `Docs/commandes.md:536` et `Docs/moteur/simulation.md:321` | Un nombre affiché à l'utilisateur sur lequel aucun outil n'est d'accord. Le test et la documentation garantissent aujourd'hui l'erreur : les corriger demande de toucher quatre endroits |
| 3 | 🟡 mineur | `scripts/saved-match.ts:1074` | **`1 moves` au singulier.** La seconde ligne du message écrit `${whole.data.moves.length} moves` à la main, sans passer par `howMany`. Sur une partie que personne n'a jouée, j'ai obtenu pour de vrai : `full-replay.json — 1 moves, events as objects`. Le compte rendu présente `howMany` comme la fonction qui règle justement ce problème *(écart n° 4)* ; ce quatrième emploi lui a échappé. Le test « counts one move in the singular » (`replay.test.ts:544`) ne contrôle que la moitié `.log` du message | Une faute d'anglais dans ce qu'une commande affiche, sur le cas même que la story a demandé de faire sortir sans erreur |
| 4 | 🟡 mineur | `Docs/commandes.md:605` | **Un exemple qui ne correspond pas à la sortie.** Le document écrit `not over — upper to play, 3 played` ; le pied du fichier dit `not over — upper to play, 3 moves played` — c'est ce que le test épingle (`replay.test.ts:527`) et ce que le code produit (`saved-match.ts:1042`) | `.claude/rules/doc-du-moteur.md` demande que chaque sortie de commande soit recopiée d'un vrai terminal. Celle-ci a été abrégée à la main |
| 5 | 🟡 mineur | `scripts/replay.test.ts:560-568` et `886-907` | **Un cas de test listé par la story n'est pas écrit.** Le tableau « 2. La commande, pour de vrai » demande trois refus sur `full` : sans identifiant, identifiant inconnu, **journal abîmé**. Les deux premiers sont testés ; le troisième ne l'est pour aucun verbe `full` — le journal abîmé n'est éprouvé que sur `--from` (`replay.test.ts:127`) et sur `match show board` (`replay.test.ts:909`) | Faible : `full` passe bien par la même fonction de lecture, et j'ai vérifié à la main les deux formes d'abîmé (code 1, phrase lisible, aucun fichier neuf). Mais le piège n° 1 de la story n'a pas son test sur le verbe qu'elle visait |
| 6 | 🟡 mineur | `scripts/replay.test.ts:652-657` | **Un contrôle qui ne peut pas échouer.** « le fichier est du JSON relisible » fait `JSON.parse(JSON.stringify(data))` puis compare à `data`. Sur un arbre de chaînes, de nombres, de tableaux et d'objets simples, cette comparaison est toujours vraie — et `toEqual` ignore de surcroît les propriétés à `undefined` | Le vrai contrôle existe ailleurs : la commande en sous-processus lit le fichier **du disque** et le reparse (`replay.test.ts:866`). Celui-ci annonce plus qu'il ne prouve, sans rien casser |

## Les deux écarts annoncés — mon verdict

**1. `renderOutcome` exporté par le moteur : acceptable.**

La formulation `upper wins by checkmate` vivait dans une fonction privée de `packages/engine/src/match/text.ts`. La recopier dans `scripts/saved-match.ts` aurait donné deux formulations d'une même issue, qui finissent toujours par diverger. L'exporter est le bon choix, et il n'y a **aucun changement de comportement** : les deux appels existants (`renderMatch` et `renderEvent`) sont inchangés, les deux `typecheck` sont à 0 et `engine-reference.test.ts` reste vert.

**Et ça n'enfreint pas `.claude/rules/doc-du-moteur.md`**, contrairement à ce que la demande de relecture supposait. Les onze déclencheurs de cette règle sont des **mots** — actions, refus, événements, phases, raisons de fin, effets, changements, conditions d'une case, problèmes de carte, formes de portée, mots de la notation, objets de case, classes de héros, champs d'une action ou d'un événement. Une fonction d'affichage n'en est pas un, et `Docs/moteur/reference.md` **ne documente aucune des trois** : ni `renderOutcome`, ni `renderEvents`, ni `renderMatch`, ces deux dernières existant pourtant depuis longtemps. Les comptes de sa §8 ne portent que des listes de mots, et aucune n'a bougé. Rien à corriger.

*Une remarque qui dépasse cette story* : rien n'épingle la liste de ce que `packages/engine` expose. Élargir cette liste ne fait donc rougir aucun test. Ce n'est pas un défaut de la 3.8.3 — c'était déjà vrai avant elle.

**2. Le test remplacé : acceptable, et meilleur que ce que la story demandait.**

La story voulait comparer le texte d'un bloc de `full` à ce que `next` imprime. Les deux chemins appellent **les deux mêmes fonctions** — `whatLineDid` pour les phrases, `drawMatch` pour le plateau : la comparaison aurait été verte quoi qu'il arrive, y compris si les deux étaient faux ensemble. Le refus est le bon, et il est consigné dans la story comme dans le compte rendu.

Ce qui a été écrit à la place tient : les **six titres de blocs en clair** (`replay.test.ts:481-488`), **trois phrases d'événements en clair** (`replay.test.ts:502-509`), et les événements du `.json` posés en littéraux (`replay.test.ts:588-604`). Mes modifications le confirment : décaler le plateau d'un bloc fait rougir deux tests. C'est exactement la discipline « ne jamais tester du code contre lui-même ».

## Les trois doutes du développeur — mon verdict

**1. `164 lines` écrit en dur : acceptable sur le principe, mais c'est le mauvais filet — et il est faux.**

Le chiffre a effectivement servi : il a rougi sur trois de mes six modifications, et il a été le **seul** signal quand j'ai fait dessiner le plateau final au bloc zéro. Mais c'est un accident, pas une preuve : dès que le mauvais plateau a le même nombre de lignes que le bon, il ne voit plus rien (constat 1). Et le chiffre dépasse de un (constat 2). Le bon filet est un test sur **le contenu** du bloc zéro ; une fois qu'il existe, ce compte de lignes peut rester, mais corrigé.

**2. `fullReplay` quadratique : acceptable.**

Mesuré : les deux fichiers de la partie de cinq coups sortent sans attente perceptible. Aucune partie longue n'existe aujourd'hui, et le compte rendu dit pourquoi l'optimisation coûterait un second formatage de l'en-tête d'un coup — exactement le genre de duplication que l'écart n° 2 a servi à éviter. À reprendre le jour où une partie de deux cents coups existera, pas avant.

**3. Le `.json` qui répète les définitions des cartes : acceptable.**

C'est une décision écrite dans la story, avec sa raison — l'écran charge un seul fichier. Le prix mesuré : 18,5 Ko de `.json` contre 10,6 Ko de journal, pour 28 cartes. Négligeable, et le fichier se refabrique d'une commande.

## Les règles du projet

| La règle | Verdict |
|---|---|
| `doc-du-moteur.md` | ✅ aucun mot du moteur n'a changé, les comptes de §8 sont intacts et leur test est vert. Une inexactitude dans `commandes.md` (constat 4) |
| `language.md` | ✅ tout identifiant est en anglais, et **tout ce que la commande affiche est en anglais** — j'ai relu le `.log` entier, pas un mot de français. Aucun terme du domaine n'a pris de synonyme. *(La faute de la story, dont l'échantillon était écrit en français, a bien été corrigée.)* Réserve : `1 moves` (constat 3) |
| `build-test-dev-commands.md` | ✅ 100 % sur `packages/` et `scripts/`. `scripts/saved-match.ts` est **mesuré** à 100 % (vérifié dans `coverage/coverage-summary.json`). `scripts/replay.ts` remplit les trois conditions de l'exclusion : c'est le fichier que le script du `package.json` appelle, il ne porte que des lectures, des écritures et un code de sortie, et une dizaine de tests le lancent pour de vrai |
| `project-structure-module-organization.md` | ✅ l'entrée ne porte rien : les trois lignes de 3.8.3 dans `replay.ts` sont un `if`, un `mkdir` et deux `writeFileSync`. Tout le texte se fabrique dans `saved-match.ts`. Le fichier de la règle a été mis à jour avec les quatre fichiers d'un dossier de partie |
| `version-bump.md` | ✅ rien à bumper, et rien n'a été bumpé (`0.21.0` inchangé). Le lot est dans `scripts/`, `Docs/`, `.claude/rules/` et `implementation-artifacts/` ; la seule touche au moteur est un export, qui ne change aucune règle de jeu et ne se voit pas en partie |
| `parler-clair.md` | ✅ la story et le compte rendu sont lisibles, chaque mot du code y est expliqué à côté |
| `story-workflow.md` | ✅ la story et le compte rendu portent tous deux 🔨 **EN COURS**, rien n'est stagé, rien n'est commité — c'est l'état attendu avant relecture |

**Rien de 3.8.1 ni de 3.8.2 n'a été cassé** : les cinq verbes antérieurs répondent comme avant, j'ai vérifié chacun à la main, et les 48 tests de `replay.test.ts` comme les 74 de `saved-match.test.ts` passent.

## Ce qui est bien fait

- **Le fichier à lire tient sa promesse.** Je l'ai fabriqué et lu d'un bout à l'autre : les séparateurs ne se confondent pas avec le plateau, chaque bloc se lit seul, et il n'y a pas une ligne vide de trop. La correction que le compte rendu décrit — trois lignes vides vues à l'œil, pas par un test — a bien eu lieu.
- **Une seule boucle pour les deux fichiers.** `fullReplay` renvoie `{ log, data }` d'un seul parcours : les deux fichiers ne peuvent pas se contredire sur ce qui a été joué. C'est la bonne décision, et elle est tenue dans le code.
- **Les événements du `.json` sont posés en littéraux.** `{ type: 'consecrated', side: 'lower', color: 'white', count: 1 }` est écrit à la main dans le test, jamais comparé à ce que le moteur vient de rendre. Ma modification le confirme : vider les événements fait rougir ce test et lui seul.
- **L'aller-retour des positions.** Chaque `moves[].position` est redonnée à `start`, ce qui prouve qu'elle est **jouable** et pas seulement imprimable — complété par deux littéraux (`ray:7:n` avant, `ray:7:w` après) qui l'empêchent d'être une tautologie.
- **Le compte rendu est honnête.** Les six chiffres de tests par fichier sont exacts, les quatre chiffres de couverture aussi, les cinq écarts sont tous réels et consignés, et l'incident de la référence prise sur un arbre rouge est raconté avec sa leçon au lieu d'être tu. Les mesures finales **se reproduisent** : je les ai toutes relancées.

## Ce que je recommande

1. **Écrire le test qui manque sur le bloc du coup zéro** (constat 1). Une ligne du bloc 0 épinglée en clair suffit — par exemple que le bloc contienne `holds ray 7, facing n` et `lower  crystals none`, ce que le plateau d'après le coup 4 ne contient pas. C'est le seul constat de cette relecture qui laisse passer une vraie erreur en silence.
2. **Corriger le nombre de lignes** (constat 2) : retrancher le morceau vide final, puis reprendre les quatre endroits qui portent `164` — le test, deux lignes de `Docs/commandes.md` et une de `Docs/moteur/simulation.md`.
3. **Faire passer la seconde ligne du message par `howMany`** (constat 3), et étendre le test du singulier à la moitié `.json` du message.
4. **Rectifier `Docs/commandes.md:605`** : `3 moves played`, pas `3 played` (constat 4).
5. **Ajouter le refus manquant** : `full` sur un journal abîmé (constat 5).
6. **Facultatif** : remplacer la comparaison `JSON.parse(JSON.stringify(…))` par une lecture du fichier écrit, ou retirer le commentaire qui lui prête plus de valeur qu'elle n'en a (constat 6).

Les deux écarts annoncés sont acceptés tels quels, et les trois doutes du développeur aussi — mais le premier doute se referme en faisant la recommandation 1, pas en gardant le compte de lignes.
