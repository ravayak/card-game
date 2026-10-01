# Compte rendu — STORY 3.7 · Les trois pièces dont le joueur déclenche le pouvoir

*Story : [`STORY-3.7-les-pouvoirs-une-fois-par-tour.md`](./STORY-3.7-les-pouvoirs-une-fois-par-tour.md) · écrit le 2026-09-30, avant toute relecture.*

## Statut : ✅ **DONE** — deux passages de relecture, tous les défauts traités le 2026-10-01

**État final mesuré** *(après les deux passages)* : `npm test` **1182 tests, 1182 passent**, 34 fichiers · `npm run coverage` **100 %** *(2157/2157 · 1487/1487 · 326/326 · 1860/1860)* · les deux `typecheck` à **0 erreur** · `npm run check-cards` : `no problem in 16 cards`, code **0**.

> ⚠️ **J'ai marqué ces trois fichiers DONE une première fois alors que sept majeurs étaient ouverts.** Le second passage l'a relevé, et il avait raison. Ce qui suit est écrit après les deux passages.

Ce que les relectures ont coûté est en bas : **« La relecture, et ce qu'elle a coûté »** pour le premier passage, **« Le second passage »** pour le second.

**État final mesuré** *(après corrections)* : `npm test` **1172 tests, 1172 passent**, 34 fichiers · `npm run coverage` **100 %** *(2151/2151 · 1485/1485 · 324/324 · 1854/1854)* · les deux `typecheck` à **0 erreur** · `npm run check-cards` : `no problem in 16 cards`, code **0**.

Ce que la relecture a coûté est en bas, section **« La relecture, et ce qu'elle a coûté »**.

## En une phrase

Une pièce posée sur le plateau peut porter un **pouvoir** que le joueur déclenche, gratuitement, une fois par tour — et les trois cartes qui l'attendaient sont là : le **Héraut**, le **Chambellan** et le **Confesseur**. Seize des dix-sept cartes communes existent maintenant.

## Ce qu'on a construit

### Le mécanisme, commun aux trois

| Ce que c'est | Où |
|---|---|
| Le pouvoir imprimé sur la carte — **la forme d'un sort** : des choix, puis des effets | `UnitTemplate.power` |
| L'action qui le déclenche | `usePower { by, from, choices }` |
| Ce qui le borne : **une fois par tour, par pièce** | `SideState.usedPowerThisTurn`, vidée au début du tour |
| Un choix compté **depuis la pièce**, jamais depuis le héros | `Target.from: 'self'` |
| Les refus | `noPowerToUse` · `powerUsedThisTurn` · plus `notYourUnit`, `unitCannotAct`, `badChoice` |

**Ça ne coûte ni cristal ni activation.** Un test le mesure des deux côtés : le compteur d'activations ne descend pas, et la pièce peut encore marcher ce tour-ci.

**Une pièce qui vient d'arriver peut s'en servir.** L'inertie interdit de marcher et de frapper, pas d'agir — ta décision. Aucun mot n'a été écrit pour une carte qui devrait attendre : le jour où il en faudra une, ce sera un mot de plus sur la carte.

### Le Héraut — rien de neuf, comme annoncé

Sa carte est de la donnée pure : le choix est *« une unité amie voisine »*, l'effet est `giveActivation`, écrit à la story 3.1 pour le sort Second souffle.

**Un ajout quand même, et il vient d'un test.** `from: 'self'` **exclut la pièce elle-même** — sans ça le Héraut se servait sa propre activation, parce qu'une portée de 1 comptée depuis sa case inclut sa case. Une case n'est pas sa propre voisine : c'est la seule exception cachée du calcul des choix, et elle est écrite là où on la lit.

### Le Chambellan — le tour s'arrête à la pioche

Une phase neuve, `discarding`, entre la pioche et les activations. Deux réponses la referment :

- `usePower` sur le Chambellan → la carte piochée est **retirée**, une autre est tirée ;
- `keep` → la main ne bouge pas.

Pendant l'attente, **toutes** les autres actions sont refusées par `awaitingDiscard`. Deux Chambellans font attendre deux fois : c'est la même règle, lue à la pioche et après chaque réponse.

### Le Confesseur — une case libérée

Un changement neuf, `freed`, écrit sur une **case** — le cinquième après `range`, `controlsNothing`, `cannotAct` et `unground`. Il tient deux prises de main : son tour, et celui d'en face, parce que **le mat se lit à la fin du tour de l'attaquant**.

**Où vit l'information.** Le moteur ne garde jamais en mémoire quelles cases sont tenues : il les recalcule. La case libérée est donc portée par le **plateau que le moteur fabrique à la demande** *(ADR-15)*, et retirée **là où le contrôle d'un camp se rassemble** — une seule ligne, dans `controlOfSide`. Conséquence : le pas du héros, ses cases de fuite, l'échec, le mat et l'écran en profitent tous **sans qu'aucun ait à connaître le Confesseur**.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/engine/src/cards/card.ts` | `UnitTemplate.power` |
| `packages/engine/src/cards/target.ts` | `from: 'self'`, et la pièce exclue d'elle-même |
| `packages/engine/src/cards/effect.ts` | l'effet `discard`, le changement `freed` |
| `packages/engine/src/cards/problems.ts` | un pouvoir est vérifié **comme un sort** ; `self` et `freed` acceptés |
| `packages/engine/src/board/board.ts` | `freed()` · `withFreed(square)` |
| `packages/engine/src/board/check.ts` | une case libérée est retirée du contrôle d'un camp |
| `packages/engine/src/match/action.ts` | `usePower`, `keep` |
| `packages/engine/src/match/event.ts` | `powerUsed`, `discarded`, `kept` · quatre refus |
| `packages/engine/src/match/match.ts` | la phase `discarding`, la liste `usedPowerThisTurn` |
| `packages/engine/src/match/turn.ts` | le tour s'arrête à la pioche · `chamberlains(match, side)` |
| `packages/engine/src/match/play.ts` | les deux réponses, et tout le reste refusé pendant l'attente |
| `packages/engine/src/match/spell.ts` | `usePower(match, action)` · l'effet `discard` |
| `packages/engine/src/match/in-force.ts` | la case libérée pliée dans le plateau en vigueur |
| `packages/cards/generic.json` · `generic.test.ts` | **seize cartes**, et **55** tests |
| `scripts/board-views.ts` · `board-views.test.ts` | `usePower:<case>` dans la commande, et un Héraut pour la montrer |
| `Docs/cartes-communes.md` · `Docs/commandes.md` · `.claude/rules/language.md` | les décisions, les dix actions, le début de tour à deux arrêts, le glossaire |

## Les mesures annoncées

Prises **en dernier**, après la dernière modification.

| Commande | À la livraison | **Après les deux passages de relecture** |
|---|---|---|
| `npm test` | 1159 tests | **1182 tests, 1182 passent**, 34 fichiers |
| `npm run coverage` | 100 % — 2128 · 1457 · 323 · 1835 | **100 %** — 2157/2157 · 1487/1487 · 326/326 · 1860/1860 |
| `npm run typecheck` | 0 erreur | **0 erreur** |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** |
| `npm run check-cards` | 16 cartes, code **0** | **idem** |

La suite en comptait **1134** à la fin de la 3.6 : la story ajoute **48 tests** en tout — 25 à la livraison, 13 au premier passage de relecture, 10 au second. Ventilation **finale**, mesurée après la dernière modification :

| Fichier | Avant → après |
|---|---|
| `packages/cards/generic.test.ts` | 22 → **55** *(+33)* |
| `scripts/board-views.test.ts` | 102 → **108** *(+6)* |
| `match/caught-first.test.ts` | 21 → **26** *(+5)* |
| `scripts/documented-errors.test.ts` | 73 → **75** *(+2)* |
| `cards/target.test.ts` | 19 → **21** *(+2)* |
| `match/text.test.ts` · `play.test.ts` · `modifier.test.ts` · `spell.test.ts` | inchangés en nombre — leurs listes épinglées ont été mises à jour |

## Les mutations rejouées

Sept, chacune appliquée par copie de sauvegarde *(jamais par `git`)*, la suite lancée, la mutation retirée.

| Mutation | Tests tombés |
|---|---|
| **L'attente du Chambellan ne se referme jamais** | **6** |
| **L'attente ne s'ouvre jamais** | **4** |
| Une action passe pendant l'attente | **1** |
| Une case libérée reste tenue | **1** |
| Le plateau en vigueur ignore le changement | **1** |
| Le pouvoir n'est plus borné à une fois par tour | **4** *(corrigé : j'avais annoncé 1, le relecteur en a mesuré 4)* |
| Le Héraut peut s'activer lui-même | **2** |

## Ce que j'ai vérifié moi-même, et comment

- **Le risque que j'avais annoncé est celui que j'ai éprouvé le plus.** Une attente qui ne se referme pas tue la partie. Les deux réponses la referment, elle ne s'ouvre pas pour un camp sans Chambellan, pas quand rien n'a été pioché, pas deux fois pour la même pièce ; et **les cinq autres actions d'un tour** — avancer, attaquer, tourner, jouer une carte, finir son tour — sont refusées une par une, chacune dans le même test. Les deux mutations qui ouvrent ou ferment mal l'attente font tomber **dix** tests à elles deux.
- **Le Confesseur empêche un mat, et la même position sans lui est un mat.** Deux positions identiques à un mot près : sur b2, le Confesseur ou un Hallebardier. Avec le Confesseur, l'attaquant tourne son arc pour fermer a2 et le héros l'a quand même ; avec le Hallebardier, `checkmate`.
- **Le Héraut ne peut pas se servir lui-même** — trouvé en écrivant le test, pas en relisant : il le pouvait. Corrigé dans le calcul des choix, et une mutation le prouve.
- **La commande, à la main.** `npm run show-board play lower "consecrate:white,usePower:c2:c1"` dit *« lower sets off the power of herald »*.
- **Le compilateur m'a tenu quatre fois** : la clé `power` manquante dans le validateur, les mots neufs absents de `text.ts`, et les deux listes épinglées des actions et des refus.

## Les écarts par rapport à la story

1. **Le Chambellan ne se déclenche pas avec `usePower` seul : il a fallu une seconde action, `keep`.** La story disait *« un seul mot d'action dans les deux cas »*. C'est faux : jeter et garder sont deux réponses, et une action qui ne dit pas laquelle ne peut pas les distinguer. `keep` est refusée hors de l'attente *(`nothingToKeep`)*.
2. **Le validateur a dû s'ouvrir sur deux points**, et c'est lui qui les a trouvés : `from: 'self'` était refusé, et `hold` exigeait un choix qui vise une **unité** alors que le Confesseur vise une **case**. Les deux sont maintenant acceptés, et le message du premier dit les trois valeurs possibles.
3. **`packages/cards/generic.json` porte seize cartes, pas dix-sept.** La Reine reste dehors : son pouvoir n'existe pas.
4. **La commande a gagné un Héraut dans ses cartes de démonstration.** Sans lui elle ne pouvait montrer aucun pouvoir, et la ligne de `Docs/commandes.md` aurait été une promesse sans exemple.

## Ce sur quoi je demande au relecteur d'insister

1. **L'attente du Chambellan est-elle inviolable ?** C'est le seul endroit de cette story où un bug tue la partie. J'ai couvert les cinq autres actions, les deux réponses, le camp sans Chambellan, le paquet vide, les deux Chambellans, et le tour d'après. **Cherche le chemin auquel je n'ai pas pensé** — en particulier un mat, un abandon ou une pendule à zéro qui arriveraient pendant l'attente.
   → *Réponse de la relecture : l'attente ne peut pas tuer une partie — treize chemins joués, l'abandon et la pendule la traversent, la consécration gagne quand les deux attentes se croisent. **Mais trois chemins passaient entre le pouvoir et l'attente**, et ce sont les trois bloquants. Ma liste de cas était celle de l'attente seule ; je n'avais pas cherché ce que le pouvoir en faisait.*
2. **Une case libérée l'est-elle partout où il faut, et nulle part où il ne faut pas ?** Je l'ai retirée dans `controlOfSide` seulement. Donc une unité peut toujours **frapper** dans une case libérée — c'est voulu *(libérer n'est pas protéger)* mais ce n'est éprouvé par aucun test.
   → *Réponse de la relecture, et elle a trouvé plus grave : la case était libérée **pour les deux camps**, donc le héros adverse pouvait y entrer. C'était une faute de règle — voir « La règle que j'avais fausse » plus bas. Corrigé, et deux tests l'écrivent maintenant.*
3. **`usedPowerThisTurn` retient des identifiants de pièces.** Deux Hérauts donnent deux activations, et un test le dit pour deux Chambellans. Vérifie qu'aucun chemin ne vide cette liste trop tôt.
4. **`cardOf` cherche la carte d'une pièce par son identifiant, puis sans son numéro** *(`herald-1` → `herald`)*. C'est une expression régulière, et une carte dont l'identifiant finirait par un nombre se ferait attraper par erreur. Aucune ne le fait ; `check-cards` ne l'interdit pas.
   → *La relecture ne l'a pas retenu comme défaut. Le point reste ouvert pour le jour où une carte portera un chiffre à la fin de son nom.*
5. **La phase `discarding` s'ouvre dans `finishTurnStart` et se referme dans `play`.** Deux endroits pour une même règle, tenus par une fonction partagée, `chamberlains`. Regarde si les deux lisent bien la même chose.

## Ce qui n'a pas été fait

- **La Reine** — son pouvoir n'existe pas.
- **Les 12 sorts du Chasseur et du Mage** — la story 3.8.
- **Le terrain du plateau** — la 3.9.
- **Un pouvoir qui se déclenche tout seul** *(quand une unité meurt, quand un ennemi entre)*. Les trois d'ici sont déclenchées par le joueur ou demandées par le moteur ; le Piège du Chasseur, lui, se déclenche seul, et c'est la 3.8.
- **Le bump de version** : `0.18.0` → **`0.19.0`**, au moment de stager.

---

## La relecture, et ce qu'elle a coûté

Verdict : ❌ **non conforme**. Trois bloquants, six majeurs, sept mineurs. **Tous traités.**

Les trois bloquants disaient la même chose sous trois formes : **le pouvoir et l'attente ne se parlaient pas.** J'avais écrit deux mécanismes — un pouvoir que le joueur déclenche, une attente que le moteur ouvre — sans jamais écrire ce qui se passe quand les deux se croisent.

### Les trois bloquants

| Défaut | Ce qui a changé |
|---|---|
| **B1 — une carte que `check-cards` déclare bonne cassait la partie.** Le validateur acceptait `from: 'self'` dans le **sort** d'une carte jouée depuis la main, où il n'y a aucune pièce d'où compter : `target.ts` s'arrêtait sur une erreur au lieu de répondre | Seul un **pouvoir** peut compter depuis lui-même. Le validateur refuse `self` dans un sort, avec la raison écrite en toutes lettres : *« only a power counts from `self`: a spell has no piece to count from »* |
| **B2 — le tour basculait en attente sans qu'on ait rien demandé.** La phase était recalculée après **chaque** pouvoir réussi. Paquet vide, donc aucune attente ouverte : déclencher un Héraut mettait quand même la partie en attente de défausse | La phase n'est recalculée **que si l'action répondait à l'attente**. Un pouvoir joué sur un tour libre laisse le tour libre |
| **B3 — hors de l'attente, le Chambellan jetait une carte quelconque de la main.** L'effet prenait la dernière carte sans jamais regarder la phase. Deux chemins normaux y menaient : un paquet vide, et un Chambellan posé en cours de tour. Main vide, l'événement sortait **sans sa carte**, alors que son type l'exige | L'effet exige que le tour soit **arrêté sur la question**, sinon il refuse *(`nothingToDiscard`)*. Et si la main est vide il refuse aussi, au lieu d'émettre un événement qui ment sur son propre type |

### Les six majeurs

| Défaut | Ce qui a changé |
|---|---|
| **M1** — `Docs/commandes.md` montrait `no problem in 13 cards` et annonçait trois cartes pour la 3.7. **Quatrième fois que cette ligne est périmée** | `no problem in **16** cards`, et une seule carte manque : la Reine |
| **M2** — *« cinq créatures factices »* alors que la commande en a sept | **Sept créatures et deux sorts**, et les deux qui portent un pouvoir sont nommées |
| **M3** — pendant l'attente, un autre pouvoir passait : un Héraut donnait son activation | Refusé par `awaitingDiscard`, comme tout le reste. Pendant l'attente, **le seul pouvoir accepté est celui qu'on attend** |
| **M4** — le test *« une partie de bout en bout à travers l'attente »*, listé deux fois par la story, n'existait pas — et c'est lui qui aurait trouvé B2 et B3 | Il existe, et il est joué **par la commande** : le tour s'arrête et le dit, les deux réponses le relancent, toute autre action est refusée, et un camp sans Chambellan n'est jamais arrêté. La commande a gagné un `chamberlain` dans ses cartes, sans quoi l'attente y était injouable |
| **M5** — le rendu texte ne disait jamais qu'on attend : une partie arrêtée s'affichait comme un tour normal | L'en-tête dit *« the Chamberlain is waiting »*, comme il disait déjà *« consecrating »* |
| **M6** — la case libérée l'était **pour les deux camps**, donc le héros adverse pouvait y entrer. Et rien ne l'écrivait | Voir ci-dessous : c'était une faute de règle, pas seulement un test manquant |

### La règle que j'avais fausse — le Confesseur

Le relecteur a mesuré que la case libérée l'était pour tout le monde, et m'a demandé de te le faire trancher. **Ma question n'avait pas de sens, et tu l'as dit.**

> *« Il libère un contrôle, donc forcément une case tenue par un ennemi. Une unité amie contrôle des cases mais n'empêche pas une autre unité amie (ou le héros) d'aller sur cette case. »*

C'est la règle du PRD §4.1, que j'avais sous les yeux : **contrôler une case veut dire une seule chose, le héros adverse ne peut pas y mettre les pieds.** Une pièce à moi n'a jamais barré mon propre héros — il n'y a donc rien de mien à annuler, et l'annuler ouvrait la porte dans l'autre sens.

Corrigé : un modificateur `freed` retient **le camp dont le contrôle est annulé**, et c'est toujours l'autre. Deux tests l'écrivent — le héros adverse reste refusé sur la case libérée, et le héros qui s'y tient n'est pas en échec pendant les deux prises de main. `Docs/cartes-communes.md` reprend le mot d'origine de la carte : *« annule le contrôle ennemi »*.

### Les sept mineurs

| Défaut | Ce qui a changé |
|---|---|
| m1 — le commentaire disait 53 à côté de la valeur 54 | **54**, avec la bonne raison |
| m2 — trois conversions qui cachaient un `undefined`, dont deux produisaient les événements malformés de B3 | Les trois sont parties : le moteur refuse au lieu de supposer, et deux tests couvrent ces refus |
| m3 — les treize cartes existantes reformatées sans que ce soit déclaré | **Déclaré ici** : en réécrivant le JSON pour y insérer trois cartes, les espaces à l'intérieur des accolades ont sauté sur les treize autres. Le relecteur a comparé les seize cartes clé par clé : aucune n'a changé de sens |
| m4 — `Docs/babylon/README.md` et la ligne « cuire » | Toujours pas à moi. Commit `docs:` à part, comme au lot précédent |
| m5 — le balayage de vocabulaire *(« échec annoncé »)* n'est pas de cette story | Commit `docs:` à part |
| m6 — j'annonçais 1 test tombé pour une mutation, il y en a 4 | **4**, corrigé dans la table |
| m7 — le bump | `0.18.0` → **`0.19.0`**, au moment de stager |

### Les mutations des corrections

| Mutation | Tests tombés |
|---|---|
| Le validateur accepte de nouveau `self` dans un sort | **1** |
| La phase bascule après n'importe quel pouvoir | **1** |
| Le Chambellan jette de nouveau hors de l'attente | **1** |
| Un autre pouvoir passe pendant l'attente | **1** |
| La case est libérée pour les deux camps | **1** |

### Ce que la relecture confirme

- **L'attente ne peut pas tuer une partie** : treize chemins joués par le relecteur, l'abandon et la pendule la traversent, la consécration gagne quand les deux attentes se croisent.
- **L'architecture du Confesseur est juste** : casser la ligne fait tomber ce test-là et lui seul, et les cinq « cousines » de *une case n'est pas sa propre voisine* étaient déjà correctes.
- **Le bloquant de la 3.6 tient toujours** : retirer du moteur l'armure, la règle de l'Éclaireur ou celle de l'Escorte fait rougir les tests des cartes les trois fois.


---

## Le second passage

Verdict : ⚠️ **conforme avec réserves**. Treize des seize constats du premier passage réellement traités, deux partiels, **sept majeurs neufs**. Tous traités.

**Et le reproche de fond est juste** : j'avais marqué les trois fichiers ✅ DONE alors que sept majeurs étaient ouverts. Le plus gênant des sept le dit bien — **le moteur imprimait au joueur une règle qu'il n'appliquait plus**.

| Défaut | Ce qui a changé |
|---|---|
| **N1 — le garde-fou promettait de rougir le jour où une neuvième erreur apparaîtrait. Elle est apparue, et il est resté vert.** `caught-first.test.ts` ne lisait qu'un fichier, `spell.ts`, et qu'un genre d'erreur, `Error` ; la neuvième est un `RangeError` dans `target.ts` | Il lit maintenant **les deux fichiers qui résolvent une carte** — `spell.ts` et `target.ts` — et **les deux genres d'erreur**. La neuvième phrase est dans la liste, jouée pour de vrai ; une dixième ferait rougir. Les deux comptes périmés — l'en-tête de `problems.ts` et le glossaire — disent **neuf, huit devancées** |
| **N2 — « c'est ce test qui aurait trouvé B2 et B3 » était faux**, et le relecteur l'a mesuré | La phrase est corrigée là où je l'avais écrite, avec ce qui tue vraiment ces deux défauts |
| **N3 — un titre promettait cinq actions, le test en jouait une** | Les cinq sont jouées, une par une, chacune avec son message |
| **N4 — la partie de bout en bout n'allait pas jusqu'au mat**, que la story demande deux fois. Et la commande ne sait pas faire jouer les deux camps | Le test vit dans le moteur, là où les deux camps jouent : deux tours pleins, l'attente ouverte **deux fois** — gardée puis jetée —, et le mat lu au bout |
| **N5 — la règle du Confesseur n'avait été corrigée qu'en un endroit.** Cinq autres disaient encore le contraire, dont le glossaire et **le texte que le moteur imprime au joueur** | Les cinq disent la même chose que la carte : *le camp d'en face ne la tient plus*, jamais le sien |
| **N6 — deux sections d'origine de ce compte rendu mentaient** après les corrections | Corrigées et datées ; la ventilation est celle d'après la dernière modification |
| **N7 — le piège de la relecture 3.2 mordait sur la liste neuve** : une pièce qui reprenait l'identifiant d'une morte héritait de son « déjà servi son pouvoir ce tour » | Un nom neuf évite désormais **toutes les lignes qu'un camp garde** — qui a marché, qui peut remarcher, qui vient d'arriver, qui met de côté, qui a servi son pouvoir. Et le commentaire qui affirmait le contraire est corrigé |
| **N8** *(mineur)* — un **sort** qui jette une carte passait le validateur, alors qu'il ne pourrait jamais rien faire | Refusé, avec sa raison : *« only a power throws a card away: a spell is never asked »* |
| **N9** *(mineur)* — consacrer pendant l'attente est refusé par son propre mot, pas par `awaitingDiscard` | La story dit maintenant lesquelles sont refusées par quel mot |
| **N10** *(mineur)* — deux tests que la story liste n'existaient pas | **Deux Hérauts donnent deux actions**, et **le voisin servi marche vraiment une seconde fois** |
| **N11 · N12** *(mineurs)* — un garde que le compilateur exige et qui ne prouve rien ; le texte imprimé nomme la carte alors que le mécanisme ne la connaît pas | Pris pour ce qu'ils sont : rien de cassé. Le second se reprendra le jour où une seconde carte portera cet effet |

### Les mutations du second passage

| Mutation | Tests tombés |
|---|---|
| Le validateur accepte de nouveau `self` dans un sort *(le garde-fou élargi)* | **1** |
| Un nom neuf ne regarde plus qui a servi son pouvoir | **1** |
