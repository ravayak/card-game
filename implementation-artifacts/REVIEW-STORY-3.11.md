# Review — STORY 3.11 : Donner de l'armure, et l'effet de zone

*Relu le 2026-10-11.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-12

**Les treize sont traités : 2 bloquants, 5 majeurs, 6 mineurs.** Le détail défaut par défaut est dans [HANDOVER-STORY-3.11](./HANDOVER-STORY-3.11.md), section *« Ce que la relecture a trouvé »*.

Les deux bloquants d'abord : le validateur lit maintenant le **numéro** du choix quoi qu'il arrive, zone ou pas, et un test joue les quatre effets qui portent une zone ; et `packages/cards/classes.test.ts` **importe les vrais fichiers de cartes** et joue les quatre — retirer `druid.json` de `check-cards.ts` fait échouer un test.

Les deux lignes que le relecteur avait pu casser sans que rien ne bronche — la zone lue sur un plateau vide, et la zone filtrée sur le plateau en vigueur — ont chacune leur test, et chacune a été **recassée pour le vérifier** : 3 tests échouent pour la première, 1 pour la seconde.

**Un seul point reste ouvert, et il n'est pas technique** : le prix de **Bois dur**. Le défaut 8 demandait de dire qui avait tranché les deux prix. La *Futaie* à 4, c'est l'utilisateur ; que Bois dur **reste** à 1, c'est ma lecture — c'est maintenant écrit en ⏳ dans `Docs/classes.md:344` et dans la story, et ça attend son mot.

| Mesure | Au moment de la relecture | Après les corrections |
|---|---|---|
| `npm test` | 40 fichiers, **1620** tests | 40 fichiers, **1645** tests |
| `npm run coverage` | 100 % — 2999 · 2024 · 453 · 2581 | **100 %** — 3001 · 2028 · 453 · 2583 |
| `npm run typecheck` · `:engine` | 0 · 0 | **0 · 0** |
| `npm run check-cards` | 5 fichiers propres | **5 fichiers propres, 32 cartes** |

> ⚠️ **Statut vérifié par une troisième passe le 2026-10-12** — les treize corrections ont été remesurées une par une, les six lignes cassées rejouées. **La clôture est justifiée.** Cinq lignes mineures restent à reprendre, dont une phrase du compte rendu qui affirme une correction qui n'existe pas : voir [Troisième passe](#troisième-passe--vérification-des-treize-corrections), à la fin de ce rapport.

## Verdict d'origine : ❌ NON CONFORME

*Ce qui suit est le rapport tel qu'il a été écrit le 2026-10-11, conservé sans retouche.*

L'armure et la zone marchent : j'ai joué les quatre vraies cartes sur de vraies parties, l'Écorce arme bien des **unités** depuis un clic sur une **case**, la Futaie pose bien du terrain sur des **cases** depuis un clic sur un **minion**, le jeton s'écrit sur le plateau et un coup le reprend — tout est vert et à 100 %. Mais deux choses ne tiennent pas : le validateur a **perdu une vérification** et laisse passer une carte qui **casse la partie**, et le critère de fin *« les trois cartes se jouent pour de vrai, en données, dans `packages/cards/` — pas en cartes d'essai »* n'est tenu par aucun test, les tests jouant des copies écrites dans le fichier de test.

## Les mesures

Toutes lancées par moi, sur l'arbre de travail tel quel. `npm test` a été lancé **quatre fois** (deux fois seul, une fois sous `coverage`, une fois avec le rapporteur JSON) : même résultat chaque fois.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **40 fichiers, 1620 tests, tous verts** |
| `npm run coverage` | **100 %** — 2999 instructions · 2024 branches · 453 fonctions · 2581 lignes |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **code 0**, 5 fichiers propres — generic 16, hunter 6, mage 6, priest 1, druid 3 |
| `npm run show-board -- names` | marche |
| `npm run match start …` | marche *(les dossiers de partie créés ont été effacés ensuite)* |

**La base annoncée est juste.** J'ai extrait le commit `a350f58` dans un dossier à part, avec ses propres liens de dépendances pour qu'il lise **son** moteur et pas celui de l'arbre de travail : **1590 tests, 40 fichiers, tous verts**. Donc **+30 tests**, et pas un fichier de test neuf.

*(Attention au piège que j'ai failli rapporter comme un défaut : extrait avec le `node_modules` du dépôt, le commit `a350f58` donne 3 tests rouges — il lit alors le moteur modifié avec l'ancienne documentation. Ce n'est pas un vrai rouge.)*

**Les 30 tests sont tous dans un seul fichier**, mesuré avec le rapporteur JSON de vitest, pas avec `grep` :

| Fichier | Avant | Après |
|---|---|---|
| `packages/engine/src/match/spell.test.ts` | 79 | **109** |
| tous les autres | inchangés | inchangés |

Le compte rendu annonce exactement ces chiffres. **Les mesures du compte rendu sont exactes, toutes.**

**Les listes de mots, mesurées et non recomptées** (`EVENTS` 45 · `DOES` 13 · `REFUSALS` 29 · `MUSTS` 7 · `PROBLEM_KINDS` 20 · `WHENS` 4) : elles correspondent au §8 de `Docs/moteur/reference.md`, et `scripts/engine-reference.test.ts` est vert.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| L'Onction, l'Écorce et la Futaie **se jouent pour de vrai, en données**, dans `packages/cards/` — *pas en cartes d'essai* | ❌ | **Aucun fichier de test n'importe `priest.json` ni `druid.json`** *(vérifié par recherche sur tout le dépôt)*. Les tests jouent des copies écrites dans `spell.test.ts` : `anointing` et `bark` y coûtent du gris au lieu du blanc et **n'ont pas le `from: "hero"` des vraies cartes**, et la Futaie y s'appelle `grove-of-woods` quand la vraie carte s'appelle `grove`. J'ai joué les quatre vraies cartes moi-même : elles marchent — mais rien dans `npm test` ne le prouve. Constat 2 |
| `npm run check-cards` les accepte | ✅ | code 0, 5 fichiers, 0 problème — lancé |
| **Une partie qui les emploie se rejoue à l'identique** | ❌ | Rien ne le montre. Et `npm run match` **ne peut pas les distribuer** : `simulation/cards.json` ne les nomme pas, et c'est de ce fichier que la table de jeu tire les cartes d'une partie — vérifié, le `match.json` créé par `npm run match start` porte les 28 cartes d'avant. *(En revanche le jeton **survit à l'écriture d'une position** : j'ai obtenu `c4:pikeman@lower/cross:1/armor-1` et l'aller-retour par `parsePosition` rend le même texte.)* Constats 2 et 9 |
| `npm test`, les deux `typecheck`, `coverage` à 100 %, `check-cards` propre | ✅ | tableau ci-dessus |

### Les tests que la story promettait

Onze des douze lignes du tableau « Les tests » sont écrites et sérieuses. **Une manque, et c'est celle qui aurait trouvé une erreur** :

| Le test promis | Écrit ? |
|---|---|
| l'Onction donne un jeton · un coup le reprend · deux Onctions font deux jetons | ✅ |
| l'Écorce : les neuf cases, le héros compris, rien à l'adversaire, le coin du plateau, personne autour | ✅ |
| la Futaie pose des bois sur les cases **vides** voisines | ✅ |
| les événements d'une zone sortent dans l'ordre des cases | ✅ |
| une zone en croix et une zone en étoile | ✅ *(la croix est jouée ; les comptes 4 et 9 ne sont pas affirmés tels quels)* |
| **une zone de portée 2 — 25 cases, et elle se coupe au bord** | ❌ **absent**, et le chiffre est faux. Constat 3 |
| le validateur refuse une zone sur un effet qui n'en veut pas, un `count` à zéro, un `armor` sur une case | ✅ |

### Les pièges que la story signalait

| Le piège | Traité ? |
|---|---|
| une zone n'est pas une portée — le glossaire doit le dire | ✅ `language.md` porte les trois entrées neuves, et elles disent les noms du code |
| l'ordre dans la zone doit être écrit | ✅ et **un test le tient** : j'ai renversé l'ordre dans le code, un test échoue |
| un effet de zone qui ne touche rien doit se taire proprement | ✅ décidé *(le silence)* et écrit dans un test |
| **le plafond de portée s'applique-t-il à une zone ?** | ❌ **abandonné en silence.** Constat 5 |
| le validateur doit refuser l'incohérent | ✅ sauf un trou neuf — constat 1 |
| `within` d'un déclencheur et `zone` se mesurent tous deux en cases | ✅ le glossaire les sépare |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/engine/src/cards/problems.ts:745-753` | **Avec une zone, le validateur ne vérifie plus que le choix nommé existe.** `aims()` répond sur la zone puis **sort** (`return`), sautant les deux contrôles d'après : « le numéro est-il un entier » et « ce choix existe-t-il ». Mesuré : `{ "does": "armor", "to": 7, "count": 1, "zone": … }` avec **un seul** choix donne `problemsWith → []` *(sans zone, le même effet donne bien `noSuchChoice`)*. Et la partie jouée avec cette carte **casse net** : `RangeError: not a square: undefined (expected 0 to 63)`. Même résultat pour les quatre effets qui portent une zone — `armor`, `ground`, `raze`, `summon` | C'est exactement ce que `match/caught-first.test.ts` existe pour empêcher : *« une carte que le moteur ne sait pas résoudre casse la partie, donc `problemsWith` doit les attraper toutes avant »*. Le garde-fou ne peut pas voir celle-là : il ne lit que les erreurs de `spell.ts`, `target.ts` et `triggers.ts`, et celle-ci sort de `board/`. `npm run check-cards` dit « no problem » sur une carte qui tue la partie |
| 2 | 🔴 bloquant | `packages/cards/priest.json` · `packages/cards/druid.json` · `packages/cards/classes.test.ts` *(intouché)* | **Les quatre vraies cartes ne sont jouées par aucun test.** Aucun fichier de test n'importe les deux fichiers neufs. Les tests jouent des **copies** dans `spell.test.ts:121-158` — prix en gris au lieu de blanc, `from: "hero"` absent, et `grove-of-woods` au lieu de `grove`. Pire, **même la liste que lit la commande n'est tenue par rien** : j'ai retiré `priest.json` et `druid.json` de `scripts/check-cards.ts:15-21`, **0 test échoue**. Et `scripts/card-report.test.ts:83` affirme encore *« reads all three files of the repository »* alors qu'il y en a cinq | Le critère de fin de la story demandait l'inverse mot pour mot. Et `packages/cards/classes.test.ts` dit pourquoi, en tête de fichier : *« le validateur qui dit oui ne prouve rien — onze de ces douze cartes l'ont passé pendant deux stories entières pendant que Second Souffle tournait tous les tireurs vers l'est »*. Aujourd'hui, casser `priest.json` ou `druid.json` laisse `npm test` vert. L'écart n'est déclaré nulle part dans le compte rendu |
| 3 | 🟠 majeur | `STORY-3.11:68`, `:100`, `:111`, `:129` | **La story se trompe sur la géométrie d'une zone, et le test qui l'aurait montré est le seul qui manque.** Elle écrit *« le carré de 5 sur 5 \| 25 \| `{shape: star, range: 2}` »*, *« 25 pour une étoile de portée 2 »* et *« une zone de `range: 4` couvrirait 81 cases »*. Mesuré : `star:2` donne **17** cases, `star:4` en donne **33** au plus. `star` est une **étoile** — huit rayons —, pas un carré plein ; à portée 1 seulement les deux se confondent (9 cases), et c'est de là que vient l'erreur | Le code est juste, la décision écrite est fausse. Qui écrira l'*Animation* — *« la case et ses huit voisines »* sur une zone plus large — obtiendra une étoile et pas un carré. Et la ligne *« une zone de portée 2 \| 25 cases »* du tableau des tests n'a pas été écrite : c'est le seul test manquant, et c'était celui qui mesurait |
| 4 | 🟠 majeur | `packages/engine/src/match/spell.ts:349-355` *(summon)* · `:405-419` *(raze)* | **Les deux effets de zone qu'aucune carte n'emploie ne sont joués par aucun test** — seulement validés. J'ai cassé deux lignes, chacune à son tour : (a) chaque créature d'une zone nommée depuis la **première** partie et non la partie en cours → **aucun test n'échoue**, et la carte jouée casse la partie (`unit awaken-1 already stands on b3: two units never share an id`) ; (b) une zone qui détruit du terrain lue depuis le **premier** plateau → **aucun test n'échoue**, et la carte ne détruit plus qu'un seul terrain au lieu de trois | Deux chemins neufs tenus par rien, alors que le validateur les accepte aujourd'hui : j'ai joué une carte qui invoque sur neuf cases et une qui brûle trois bois, les deux passent `problemsWith` sans un mot. La couverture reste à 100 % parce que la boucle est partagée avec le cas sans zone |
| 5 | 🟠 majeur | `packages/engine/src/cards/problems.ts:577-580` | **Le piège « le plafond de portée s'applique-t-il à une zone ? » est abandonné sans réponse.** `zoneOf` ne vérifie que « entier ≥ 1 ». Mesuré avec `maxRange: 4` : une zone de `range: 20` est **acceptée**, là où une portée de 20 **imprimée sur une unité** est refusée *(`rangeTooFar: range 20 exceeds the 4 the rules allow`)*. La story penchait pour « oui, la même borne » ; le compte rendu n'en parle pas, ni dans ses écarts, ni dans « ce qui n'a pas été fait » | Un piège que la story avait vu passe à la trappe en silence. *(À décharge : le `range` d'un **choix** n'est pas borné non plus — « non » est peut-être la bonne réponse. Mais elle n'est écrite nulle part)* |
| 6 | 🟠 majeur | `Docs/commandes.md:51` et `:433-447` · `scripts/card-report.test.ts:83` | **La documentation de `npm run check-cards` dit encore « les trois fichiers ».** Le tableau de résumé *(ligne 51)*, la phrase *« sans argument, elle lit **les trois** du dépôt — les cartes communes, le kit du Chasseur et celui du Mage »* et le bloc de sortie recopié *(trois fichiers)* sont faux depuis que la commande en lit cinq | `.claude/rules/build-test-dev-commands.md` demande que `Docs/commandes.md` suive une commande dans le même commit. Ici le comportement d'une commande documentée change et le document reste en arrière — avec un test dont le titre répète l'erreur |
| 7 | 🟠 majeur | `.claude/rules/parler-clair.md` · `Docs/PRD.md` · `planning-artifacts/EPIC-03-cartes.md` | **Trois fichiers de documentation changent et le compte rendu ne les déclare pas.** Sa section « La documentation » ne nomme que `reference.md`, `language.md` et `classes.md`. Manquent : l'**entrée de règle neuve** *« une carte qui rase »* ajoutée à `parler-clair.md`, la correction de `Docs/PRD.md:203`, et deux lignes de `EPIC-03-cartes.md` — dont la **réécriture de la ligne 3.14**, qui retire *« quand l'utilisateur a tranché que l'effet de surprise était voulu »* au profit de *« Rien n'y est tranché »* | La correction de la 3.14 est bonne — c'est une décision attribuée à l'utilisateur qui disparaît, exactement ce que les relectures 3.9 et 3.10 avaient reproché. Mais elle ne relève pas de cette story et n'est déclarée nulle part : un lot de documentation non annoncé, le troisième de suite |
| 8 | 🟡 mineur | `Docs/classes.md:344-345` · `STORY-3.11:104` | **Deux prix changent dans le document de conception, présentés comme tranchés, sans qu'on sache par qui.** *« ✅ Futaie passe de 3 à 4 (tranché le 2026-10-11) »* et *« ✅ Bois dur reste à 1 (tranché le 2026-10-11) »*. Le compte rendu les présente comme **sa propre** correction : *« j'avais recommandé Bois dur à 2 … Mauvaise recommandation, corrigée »* | Un prix de carte est une décision de jeu, et `Docs/classes.md` est le document de l'utilisateur. **À confirmer auprès de lui** : si c'est bien lui qui a tranché, rien à faire ; sinon le mot « tranché » dit plus que ce qui s'est passé |
| 9 | 🟡 mineur | `simulation/cards.json` | **Les quatre cartes neuves n'y sont pas**, donc aucune partie du terminal ne peut les distribuer. Le compte rendu écrit que les deux fichiers *« entrent dans la liste que le validateur et les commandes lisent »* : la commande charge bien les kits *(`scripts/match.ts:21-22`)*, mais les cartes d'une partie viennent de `simulation/cards.json` | Une demi-vérité dans le compte rendu, et le critère *« une partie qui les emploie se rejoue à l'identique »* qu'on ne peut même pas essayer à la main |
| 10 | 🟡 mineur | `packages/engine/src/match/spell.test.ts:1600-1745` | **Les 19 vérifications du validateur sont écrites loin de ce qu'elles jugent.** Elles portent sur `cards/problems.ts` et vivent dans `match/spell.test.ts`, pendant que `cards/problems.test.ts` — 830 lignes, juste à côté du fichier — n'est pas touché. Idem pour `squaresOfZone`, ajouté à `cards/target.ts` sans une ligne dans `cards/target.test.ts` | `.claude/rules/project-structure-module-organization.md` : *« le test est à côté de ce qu'il teste »*. Les tests sont bons — c'est leur adresse qui est fausse, et c'est ce qui a fait croire, en lisant la liste des fichiers modifiés, que la règle neuve n'était prouvée par rien |
| 11 | 🟡 mineur | `packages/engine/src/match/spell.ts:320-328` · `packages/engine/src/cards/target.ts:221` | **Deux décisions écrites partout et tenues par rien** — les deux déclarées honnêtement par le compte rendu, ce qui est à son crédit. J'ai mesuré : (a) remplacer `boardInForce(match)` par le plateau brut dans `over()` → **0 test** ne le voit ; (b) remplacer le plateau **vide** de `squaresOfZone` par le vrai plateau → **0 test** ne le voit, alors que « pure géométrie » est affirmé dans la story, dans le glossaire **et** dans `Docs/moteur/reference.md` | (b) est inobservable tant qu'aucune zone ne dépasse la portée 1 : la ligne de code n'a rien « entre ». C'est le même test manquant que le constat 3 — une zone de portée 2 l'aurait rendue visible |
| 12 | 🟡 mineur | `HANDOVER-STORY-3.11:96` · `STORY-3.11:104` et `:149` · `Docs/classes.md:201` | **Quatre lignes enfreignent `parler-clair.md`**, dont l'entrée que cette story vient d'ajouter : *« est épinglé »* dans le compte rendu *(il faut « un test échoue si ça change »)* ; *« le Druide plante plus vite que l'autre ne rase »* et *« (raser, et atteindre ce qui s'abrite) »* dans la story — le verbe sans son objet, interdit depuis ce matin ; et `classes.md:201`, *« la colline revient au moment où l'on rase »*, qui est resté en arrière pendant que `PRD.md`, `language.md` et `reference.md` étaient nettoyés | Trois lignes sur quatre sont de la main qui a écrit la règle. Pour comparaison, la relecture 3.10 en comptait 24 dans la documentation du moteur et 5 dans le compte rendu : c'est une nette amélioration |
| 13 | 🟡 mineur | `Docs/PRD.md:434` | Le PRD écrit, du héros : *« Des buffs, bonus ou points d'**armure** temporaires pourront lui être conférés par des cartes »*. Le jeton livré, lui, **n'expire jamais** : il tient jusqu'à ce qu'un coup le prenne | §6.2 donne raison au code — *« on retire un jeton, on n'additionne jamais rien »*, *« encaisser ne rend rien »*, pas de plafond — et c'est bien ce que fait `spell.ts`. Mais le compte rendu affirme *« c'est exactement ce que le PRD dit »*, et une ligne du PRD se lit autrement. Une phrase à aligner, d'un côté ou de l'autre |

## Ce que j'ai vérifié moi-même, et qui tient

**Les quatre vraies cartes, jouées sur de vraies parties** *(données lues dans `packages/cards/`, moteur appelé directement)* :

- **Onction** sur un ami : `armorGiven {id: pikeman, square: c4, now: 1}`, et le plateau porte `armor-1`. Sur son **propre héros** : accepté, `now: 1`. Sur un ennemi : **refusé**, `badChoice`.
- **Écorce**, cliquée sur **la case** d4 : trois `armorGiven` pour les trois amis du carré, **rien** pour l'ennemi dedans, **rien** pour l'ami dehors, et les événements sortent dans l'ordre des cases *(20, 26, 35)*. Cliquée à côté du héros, **elle l'arme aussi** — vérifié sur la vraie carte, pas sur sa copie.
- **Futaie**, cliquée sur **un minion** : six `grounded` sur les six cases vides voisines, rien sous les unités, rien sous le minion lui-même.
- **Bois dur** : deux choix, un seul bois posé. La lecture du compte rendu est juste — rien ne sait dire « voisine de n'importe lequel de tes minions », donc deux choix sont nécessaires.

**Le défaut de conception que le compte rendu met en avant est bien réparé**, et les deux lignes qu'il dit avoir recassées échouent pour de vrai : `mustBeEmpty` qui relit le choix au lieu de la zone → **2 tests** échouent ; `mustCarryGround` → **1**. Ses chiffres sont exacts.

**Le code mort retiré l'était bien, et le retirer n'a rien ouvert.** `mustShelterNobody` n'est appelé que par `lay` *(`problems.ts:788`)*, et `LAY_KEYS` n'accepte pas la clé `zone` : j'ai essayé une carte qui poserait neuf pièges, elle est refusée deux fois — *« no such key: zone »* **et** *« its `where` needs a choice that asks for a square sheltering nobody »*. Le garde-fou de la relecture 3.9 est intact.

**Rien des stories antérieures n'est cassé** : 1620 verts, les deux `typecheck` à zéro, `check-cards` propre, `npm run show-board` et `npm run match` répondent, l'armure s'écrit et se relit dans une position.

**L'arbre de travail est rendu exactement tel que je l'ai trouvé** : les lignes cassées l'ont été dans une **copie isolée** du dépôt, jamais dans le projet ; empreintes des 97 fichiers de `packages/`, `scripts/` et `simulation/` identiques avant et après, et `git status` inchangé. Rien n'a été stagé ni commité.

## Ce qui est bien fait

- **Le compte rendu ne ment sur aucun chiffre.** Base, total, ventilation par fichier, couverture, `check-cards` : j'ai tout remesuré, tout concorde — y compris les 79 → 109 tests de `spell.test.ts`. C'est la première fois sur trois stories.
- **Il déclare deux de ses propres trous** *(constat 11)*, et les deux survivent effectivement à mes mesures. Dire « je n'ai pas de test pour ça » vaut mieux que de le laisser trouver.
- **Les tests de l'armure sont de vrais tests** : le jeton est posé, **puis un coup le reprend et l'unité survit**, avec `armorLost {left: 0}` lu dans l'événement. Les deux moitiés du mécanisme se parlent, et rien n'a eu à être ajouté du côté du coup.
- **Le vocabulaire suit le code**, et le glossaire a été étendu dans le même lot : `Zone`, `squaresOfZone`, `armor`, `armorGiven` y sont avec les champs exacts. `Docs/moteur/reference.md` porte l'événement, l'effet, une section neuve sur la zone, et les comptes du §8 sont justes — mesurés, pas recomptés.
- **Le moteur reste isolé** : aucune dépendance, `typecheck:engine` à zéro, et la boucle d'imports entre `cards/target.ts` et `cards/effect.ts` est purement de type, donc inexistante à l'exécution.

## Ce que je recommande

1. **Rendre à `aims()` la vérification qu'il a perdue** *(constat 1)* : qu'une zone réponde sur *ce que* l'effet touche ne dispense pas de vérifier que le choix nommé **existe**. Puis une entrée dans `match/caught-first.test.ts` pour l'erreur de `board/` qu'une telle carte atteint, et un test qui joue le cas.
2. **Jouer les vraies cartes dans un test** *(constat 2)* : importer `priest.json` et `druid.json` là où `packages/cards/classes.test.ts` joue déjà les douze du Chasseur et du Mage, et confronter les prix à `Docs/classes.md` comme il le fait *(le document en annonce sept par kit, la donnée en livre une et trois : la comparaison devra accepter une liste partielle)*. Et épingler la liste par défaut de `scripts/check-cards.ts` dans `scripts/card-report.test.ts:83`, dont le titre est à corriger.
3. **Corriger la géométrie de la story et écrire le test de portée 2** *(constats 3 et 11)* : `star:2` fait 17 cases, pas 25 ; `star:4` en fait 33 au plus, pas 81. Le même test rendra visible « pure géométrie ».
4. **Jouer une zone de `summon` et une zone de `raze`** *(constat 4)*, les deux chemins que le validateur accepte déjà et qu'aucun test ne traverse — ids distincts d'une créature à l'autre, et plusieurs terrains détruits d'un coup.
5. **Répondre par écrit à la question du plafond** *(constat 5)* : soit `zoneOf` lit `rules.maxRange`, soit la story dit « non, et voilà pourquoi ». Pas le silence.
6. **Mettre `Docs/commandes.md` à jour** *(constat 6)* : cinq fichiers, et le bloc de sortie recopié d'un vrai terminal.
7. **Déclarer les trois fichiers de documentation non annoncés** dans le compte rendu *(constat 7)*, et **demander à l'utilisateur** qui a tranché les deux prix *(constat 8)*.
8. Les constats 9, 10, 12 et 13 sont des lignes à reprendre : `simulation/cards.json`, l'adresse des tests du validateur, les quatre tournures de `parler-clair.md`, la phrase du PRD sur l'armure « temporaire ».

### Ce que le commit devra bumper

`packages/engine` gagne une règle de jeu visible en partie — une carte peut donner de l'armure — donc `feat:` et un bump **MINEUR** : `0.24.0` → **`0.25.0`**, `package.json` stagé avec le reste. *(La racine n'est pas modifiée aujourd'hui, ce qui est normal : le bump se fait au moment du commit.)*

---

# Troisième passe — vérification des treize corrections

*Relu le 2026-10-12. Je n'ai rien corrigé : j'ai mesuré.*

## Le statut ✅ DONE est justifié

**Les treize défauts sont traités**, les treize vérifiés un par un ci-dessous — pas seulement les six que le compte rendu détaille. Les deux bloquants sont réellement fermés, et je les ai rejoués moi-même. Il reste **cinq lignes à reprendre**, toutes neuves et toutes mineures : aucune ne rouvre un des treize, et l'une est **une phrase du compte rendu qui affirme une correction qui n'a pas été faite** *(résidu A)*.

## Les mesures, relancées

| Commande | Première passe *(2026-10-11)* | Maintenant *(mesuré)* |
|---|---|---|
| `npm test` | 40 fichiers, 1620 tests | **40 fichiers, 1645 tests, tous verts** — lancé trois fois |
| `npm run coverage` | 100 % — 2999 · 2024 · 453 · 2581 | **100 %** — 3001 · 2028 · 453 · 2583 |
| `npm run typecheck` · `:engine` | 0 · 0 | **0 · 0** |
| `npm run check-cards` | 5 fichiers, 0 problème | **5 fichiers, 0 problème, 32 cartes** *(16+6+6+1+3)* |

**+55 tests depuis `a350f58`** *(1590, remesuré dans une copie isolée à la première passe)*, comptés avec le rapporteur JSON de vitest. La ventilation annoncée par le compte rendu est **exacte, aux quatre fichiers près** :

| Fichier | `a350f58` | 1ʳᵉ passe | Maintenant |
|---|---|---|---|
| `packages/engine/src/match/spell.test.ts` | 79 | 109 | **103** *(−6 : les tests du validateur sont partis, huit tests neufs sont arrivés)* |
| `packages/engine/src/cards/problems.test.ts` | 51 | 51 | **66** |
| `packages/engine/src/cards/target.test.ts` | 25 | 25 | **32** |
| `packages/cards/classes.test.ts` | 19 | 19 | **28** |
| tous les autres | — | — | inchangés |

Les listes de mots du moteur sont inchangées — `EVENTS` 45, `DOES` 13, `PROBLEM_KINDS` 20, mesurées —, donc le §8 de `Docs/moteur/reference.md` reste juste.

## Les quatre lignes qui survivaient, et les deux annoncées

Cassées une par une dans une **copie du dépôt hors du projet**, suite entière relancée à chaque fois, fichier remis depuis sa copie de référence. **C'est un test qui s'en aperçoit dans les six cas, jamais le compilateur** — vitest ne vérifie pas les types, et chacune de ces lignes reste valide pour `tsc`.

| La ligne cassée | 1ʳᵉ passe | Maintenant | Le test qui l'attrape |
|---|---|---|---|
| `check-cards` oublie `priest.json` et `druid.json` | **0** | **1** | `scripts/card-report.test.ts` |
| une zone qui invoque nomme toutes ses créatures depuis le premier plateau *(identifiants en double)* | **0** | **1** | `spell.test.ts` › *summons one creature per square of the zone* |
| une zone qui détruit du terrain ne garde que la dernière case | **0** | **1** | `spell.test.ts` › *destroys the terrain of a whole zone* |
| la zone filtrée sur le plateau brut au lieu du plateau en vigueur | **0** | **1** | `spell.test.ts` › *is filtered on the board IN FORCE* |
| la zone lue sur le vrai plateau au lieu d'un plateau vide | **0** | **3** | `target.test.ts` ×2 *(dont « NOTHING STOPS IT »)* · `spell.test.ts` ×1 |
| `mustBeEmpty` / `mustCarryGround` relisent le choix | 2 / 1 | 2 / 1 *(déjà vérifié le 2026-10-11)* | `problems.test.ts` |

**Les deux chiffres annoncés par le compte rendu — 3 et 1 — sont exacts.**

## Les treize, un par un

| # | Le défaut | État | Ce que j'ai mesuré |
|---|---|---|---|
| 1 | 🔴 le validateur sautait le **numéro** du choix quand l'effet portait une zone | ✅ **corrigé** | `problems.ts:758-773` lit les deux vérifications **avant** de donner la parole à la zone. Rejoué sur les quatre effets : `armor to: 7` → `noSuchChoice: it names choice 7, and there is none` ; idem `ground where: 7`, `raze where: 4`, `summon where: 9`. Avant : `[]` dans les quatre cas. Un test les joue tous les quatre, plus le cas du numéro qui n'est pas un nombre — `problems.test.ts:867` |
| 2 | 🔴 aucun test n'importait les vrais fichiers de cartes | ✅ **corrigé** | `packages/cards/classes.test.ts` importe `priest.json` et `druid.json` et **joue les quatre cartes** : +9 tests, dont Onction sur un ami et sur le héros, Onction refusée sur un ennemi, Écorce 3 jetons et rien à l'ennemi, Bois dur une case et ses deux refus, Futaie sept bois, et les prix confrontés à `Docs/classes.md` **carte par carte** *(liste partielle, et c'est écrit)*. Ma mesure décisive est passée : retirer les deux fichiers de `check-cards.ts` **fait échouer un test** |
| 3 | 🟠 la story se trompait sur la géométrie *(25 au lieu de 17)* | ✅ **corrigé, et mesuré** | La story dit **17** en quatre endroits *(lignes 65, 72, 107, 136)* et explique pourquoi — « une forme est un faisceau de rayons, pas un bloc plein ». Le test manquant existe des deux côtés : `target.test.ts` › *a star of range 2 covers SEVENTEEN, not twenty-five*, et son jumeau dans `spell.test.ts`. Les 81 cases de la ligne 111 ont disparu avec la question du plafond, réécrite |
| 4 | 🟠 `summon` et `raze` avec une zone joués par aucun test | ✅ **corrigé** | Deux tests dans `spell.test.ts:1663-1719` : huit créatures, **huit identifiants distincts**, huit inertes, rien sous le garde ; quatre bois détruits autour de c4 et celui de g7 intact. Les deux lignes recassées font échouer chacune son test |
| 5 | 🟠 le plafond de portée ne s'appliquait pas à une zone | ✅ **corrigé** | Avec `maxRange: 4`, une zone de portée 20 est maintenant refusée : *« its zone spreads 20 squares, more than the 4 the rules allow »* — avant : `[]`. Le test pose aussi la borne exacte *(portée 4 acceptée)*. Et la story répond enfin à son propre piège, ligne 118 |
| 6 | 🟠 `Docs/commandes.md` disait « les trois fichiers » | ⚠️ **corrigé, à un mot près** | Les trois endroits du document sont justes — tableau de résumé, phrase, et le bloc de sortie **recopié d'un vrai terminal** avec les cinq fichiers. Mais le **titre du test** n'a pas changé : `scripts/card-report.test.ts:79` dit encore *« reads all three files »* alors que son corps en vérifie cinq, et le compte rendu affirme *« et le titre du test aussi »*. Résidu A |
| 7 | 🟠 trois fichiers de documentation non déclarés | ✅ **corrigé** | Le compte rendu leur donne un tableau *(lignes 56-62)* et dit pour chacun s'il relève de cette story — y compris *« non pour la 3.14 »*, assumé comme du ménage qui aurait dû être annoncé |
| 8 | 🟡 deux prix présentés comme tranchés sans dire par qui | ✅ **corrigé** | `Docs/classes.md:344` : Bois dur en **⏳ « ma lecture, le 2026-10-11 — à confirmer »** ; Futaie en **✅ « tranché par l'utilisateur »**. Même partage dans la story *(ligne 111)*, dans le compte rendu *(ligne 9)* et en tête de la story. **La question reste ouverte et elle est posée** |
| 9 | 🟡 les quatre cartes absentes de `simulation/cards.json` | ✅ **corrigé** | Les quatre identifiants y sont, et les kits des quatre tests de commandes *(`saved-match`, `replay`, `documented-errors`, `match.ts`)* chargent le Prêtre et le Druide |
| 10 | 🟡 les tests du validateur écrits loin de ce qu'ils jugent | ✅ **corrigé, rien de perdu** | J'ai compté des deux côtés : **14** blocs dans la section d'origine, **13** sont arrivés dans `problems.test.ts`, **1 est resté** à sa place avec la raison écrite *(c'est le seul qui a besoin de la liste de cartes de `spell.test.ts`)*, et **2 neufs** s'y sont ajoutés. Les **18** phrases attendues de la première passe sont **toutes** encore vérifiées, et toutes dans `problems.test.ts` : **aucune perdue**. `squaresOfZone` a sept tests à lui dans `target.test.ts` |
| 11 | 🟡 deux décisions écrites partout et tenues par rien | ✅ **corrigé** | Mesuré ci-dessus : 3 tests et 1 test. Le test de la pure géométrie est le bon — un garde sur d5 arrête les rayons, et d6 derrière lui **est touché quand même**, à la portée 2 ; et la comparaison avec `sight: true` sur un choix montre la différence |
| 12 | 🟡 quatre tournures contre `parler-clair.md` | ✅ **corrigé, et une cinquième trouvée** | Plus un seul « rase » sans son objet dans `Docs/`, la story ou le compte rendu — les occurrences restantes ont toutes leur complément, ou citent la règle pour l'expliquer. « épinglé » a disparu du compte rendu. Et le développeur a trouvé `Docs/PRD.md:221`, que je n'avais pas vue |
| 13 | 🟡 le §5 du PRD parlait d'armure « temporaire » | ✅ **corrigé** | `Docs/PRD.md:434` dit maintenant *« un jeton n'a pas de date : il tient jusqu'à ce qu'un coup le prenne »*, avec la raison et la date. Et la story ne dit plus *« exactement ce que dit le PRD »* mais *« ce que dit le §6.2 »*, en signalant que le §5 se lisait autrement |

## Le compte rendu, relu en entier

Ses chiffres sont **tous** justes : 1645, +55, 3001 · 2028 · 453 · 2583, 5 fichiers et 32 cartes, et les quatre comptes par fichier *(103, 66, 32, 28)*. Ses sections d'origine ont été reprises et datées, les mesures périmées sont déclarées comme telles *(ligne 66)*, et sa section « ce qui n'a pas été fait » est exacte — j'ai vérifié que le *Gardien du bosquet* et *Racines* ne sont ni dans les données ni dans le code.

**Une seule décision y est attribuée à l'utilisateur, et c'est la bonne** : la *Futaie* à 4. Le prix de **Bois dur** est présenté partout comme une lecture du développeur, en attente d'un mot — c'est exactement ce que la troisième passe devait vérifier. Aucune citation de l'utilisateur, aucun geste sans trace : les six affirmations de son tableau de corrections sont vérifiables et cinq sont vérifiées sans réserve.

## Les cinq lignes qui restent — aucune ne rouvre un défaut

| | Où | Ce que j'ai trouvé |
|---|---|---|
| **A** 🟡 | `scripts/card-report.test.ts:79` · `HANDOVER:152` | Le titre du test dit *« reads all three files »*, son corps en vérifie **cinq**, et le compte rendu affirme que le titre a été corrigé. **Une des deux phrases doit changer** : le titre, ou la ligne du compte rendu |
| **B** 🟡 | `Docs/moteur/reference.md:433` · `HANDOVER:35` et `:166` | *« le validateur lit la zone à sa place »* — écrit sans sa limite, qui est pourtant le bloquant 1 : la zone répond sur **ce qui est touché**, jamais sur **quel choix**, et le numéro est lu quoi qu'il arrive. Trois endroits décrivent encore la règle comme avant la correction |
| **C** 🟡 | `Docs/moteur/reference.md:430` | La table de la zone dit *« `range` : à combien de cases, au moins 1 »*. Depuis aujourd'hui elle a aussi un **plafond**, `rules.maxRange`, et le document n'en parle pas |
| **D** 🟡 | `packages/engine/src/cards/problems.test.ts:960` | Le commentaire du test du plafond dit *« With `maxRange: 5` »* ; les réglages du fichier disent 4, et la phrase vérifiée dit 4 |
| **E** 🟡 | `HANDOVER:90` | Dans le tableau des lignes cassées, le « 79 » de *« un effet sans zone ne touche rien »* a été mesuré à la première passe, quand `spell.test.ts` portait 79 tests. Les deux lignes neuves sont datées, les anciennes non : relancée aujourd'hui, celle-là donnerait un autre nombre |

**Et une suite possible, pas un défaut** : l'erreur `not a square: undefined` qu'une carte au mauvais numéro de choix atteint vient de `board/`, et `match/caught-first.test.ts` nomme une par une les erreurs de `board/` qu'une carte peut atteindre — celle-ci n'y est pas. Le validateur l'attrape maintenant, donc la partie est protégée ; l'inscrire là serait la ceinture en plus des bretelles, comme pour les trois entrées `mayBeTaken`.

## Ce que je recommande

1. **Trancher le prix de Bois dur** — c'est la seule chose qui attend l'utilisateur, et elle est correctement posée comme une question.
2. **Reprendre les cinq lignes A à E**, qui tiennent en cinq modifications d'une ligne chacune. A est la plus importante : une phrase du compte rendu affirme une correction qui n'existe pas.
3. **Committer** : `feat:` sur `packages/engine`, bump **MINEUR** `0.24.0` → **`0.25.0`**, `package.json` stagé avec le lot.

*Arbre de travail rendu exactement tel que trouvé : empreintes des 249 fichiers de `packages/`, `scripts/`, `simulation/`, `Docs/`, `.claude/`, `implementation-artifacts/` et `planning-artifacts/` identiques avant et après — à l'exception de ce rapport —, `matches/` inchangé. Les lignes ont été cassées dans une copie hors du dépôt. Rien n'a été stagé ni commité.*
