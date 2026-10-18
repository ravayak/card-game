# Review — STORY 3.17 : Le pas des héros

*Relu le 2026-10-17.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-18, en trois passes

**Vingt-six constats — dix-huit à la première passe, huit à la seconde —, tous traités, un seul écarté avec sa raison.**

| | Première passe | Seconde passe | Troisième passe |
|---|---|---|---|
| `npm test` | 1760 · 0 échec | 1768 · 0 échec | **1770 · 42 fichiers · 0 échec** |
| couverture | 3163 · 2155 · 469 · 2723 | 3164 · 2159 · 469 · 2724 | **100 % — 3164 · 2159 · 469 · 2724** |
| lignes cassées sans qu'un test réagisse | **4** | **2** | **0** |

La base au commit `98253a5` était de **1744** tests. Le détail de chaque passe est au bas de ce fichier ; le détail de chaque correction est dans [`HANDOVER-STORY-3.17.md`](./HANDOVER-STORY-3.17.md).

⚠️ **Une ligne attend l'utilisateur, et elle ne rouvre rien** : a-t-il choisi, le 2026-10-17, *« Non — le pas gratuit n'emmène personne »* ? La question est citée mot pour mot à `STORY-3.17:131`. Si la réponse est non, c'est ce paragraphe de la story qui se réécrit, **pas le code** — la correction se justifie seule, et la seconde passe l'a établi.

*Ce rapport est passé par ✅ DONE le 2026-10-17, puis ⛔ OUVERT le 2026-10-18 — la seconde passe avait trouvé huit constats, dont deux réparations de bloquants que rien ne tenait. Les deux sont maintenant tenues par un test que j'ai cassé pour le vérifier.*

> *Ce qui suit, jusqu'au trait horizontal, est le résumé écrit par le développeur le 2026-10-17 en clôturant. Je le laisse tel quel ; ce que la seconde passe en confirme et ce qu'elle corrige est au bas du fichier.*

**Dix-huit constats, tous traités, aucun écarté**, et les deux décisions de l'utilisateur appliquées : le critère de mat de la story est corrigé *(deux positions changent, elles sont nommées)*, et les treize décisions qui lui sont attribuées restent en place.

**Les deux bloquants sont fermés** : le second pas du Chasseur n'est gratuit que sur une case ordinaire — un marais le retient comme tout le monde —, et le balayage ne tire plus que parmi les pièces qu'il peut réellement frapper, donc une forteresse ne retire plus son attaque au Guerrier.

**Et les quatre lignes qu'on pouvait casser sans rien réveiller sont tenues.** Le relecteur avait nommé le point commun : c'étaient les quatre règles neuves de la story. Chacune a été cassée exprès, un test échoue, et le fichier a été restauré par copie.

| | Avant la relecture | Après |
|---|---|---|
| `npm test` | 1760 · 0 échec | **1768 · 0 échec** |
| couverture | 100 % — 3163 · 2155 · 469 · 2723 | **100 % — 3164 · 2159 · 469 · 2724** |

Le détail de chaque constat est dans [`HANDOVER-STORY-3.17.md`](./HANDOVER-STORY-3.17.md).

---

## Verdict d'origine : ❌ **NON CONFORME**

Les trois traits sont là, les quatre chiffres annoncés sont justes au chiffre près, et la position de mat qui a changé **devait** changer — j'ai rejoué la position dans les deux sens, le Mage s'échappe bien par `h7` et une unité de plus le mate. Mais **deux règles du jeu sont fausses** — le second pas du Chasseur sort d'un marais gratuitement alors que la story a tranché l'inverse, et le balayage du Guerrier est **refusé** quand le moteur tire une pièce abritée, ce qui rend son coup injouable —, **trois tests promis sont absents sans que l'écart soit déclaré**, et quatre lignes cassées exprès n'ont réveillé aucun test.

## Les mesures

Toutes prises par moi, sur l'arbre tel que je l'ai trouvé.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1760 tests · 42 fichiers · 0 échec** — lancé **cinq** fois (deux fois dans le dépôt, une dans une copie isolée, plus la passe de couverture), même résultat chaque fois |
| `npm run coverage` | **100 %** — statements **3163/3163**, branches **2155/2155**, functions **469/469**, lines **2723/2723** |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** *(6 + 7 + 1 + 4 cartes, et les fichiers précédents)* |
| `npm run show-board` | répond ; la vue `escapes` suit le trait du Mage *(24 cases, voir plus bas)* |
| `npm run match` puis `npm run replay` | **le balayage tiré se rejoue à l'identique** *(l'essai est détaillé plus bas)* |

**La base est confirmée à 1744.** Mesurée sur une extraction du commit `98253a5` dans un dossier isolé, avec ses **propres** liens d'espace de travail : 1744 tests, 42 fichiers, **0 échec**.

> ⚠️ **Et un piège de mesure, qui mérite d'être écrit ici.** Ma première extraction de `98253a5` donnait **1 échec** (`engine-reference.test.ts`, *« says 31 refus: expected 31 to be 30 »*). C'était faux : `node_modules/@card/engine` est un lien **relatif** (`../../packages/engine`), donc une copie qui emprunte le `node_modules` du dépôt lit le moteur **du dépôt** et les documents **de la copie**. Toute mesure prise dans une copie qui partage `node_modules` tel quel est à jeter. Refaite avec un `@card/` propre : 1744 · 0 échec.

**Ventilation du `+16`**, mesurée avec vitest *(`--reporter=json`, `assertionResults` par fichier)*, jamais avec `grep` :

| Fichier | Avant | Après |
|---|---|---|
| `match/hero-power.test.ts` | 38 | **49** *(+11)* |
| `board/geometry.test.ts` | 44 | **48** *(+4)* |
| `board/mate-positions.test.ts` | 39 | **40** *(+1)* |

Aucun autre fichier ne change de compte. `1744 + 16 = 1760`. **Le compte rendu est exact à l'unité**, et ses quatre chiffres de couverture aussi — ce qui n'était pas le cas à la 3.13.

**Les listes fermées, mesurées et non recomptées** : 10 actions · **30** refus · 46 événements · 6 changements · 7 conditions · 4 moments · 20 problèmes · 6 formes · 6 classes · 3 sortes de coup. **Les douze nombres du §8 de `Docs/moteur/reference.md` sont justes**, et `scripts/engine-reference.test.ts` les tient.

## Les quatre anomalies de la liste des fichiers

| | Ce que j'ai constaté | Verdict |
|---|---|---|
| **1. La story renommée** | L'ancienne, `STORY-3.17-les-six-traits-de-classe.md`, était **⏳ À VALIDER** — jamais validée, donc jamais engagée. La neuve est **🔨 EN COURS**, validée le 2026-10-17, et sa première ligne dit la coupe : *« Coupée en deux le 2026-10-17, sur décision de l'utilisateur »*. Les trois traits partis — poison du Voleur, Prêtre, Druide — sont nommés dans « Ce qui n'est pas dedans » et pointent vers la 3.18, qui existe | ✅ **la coupe est déclarée, pas un rétrécissement caché.** Le périmètre a bien rétréci de six traits à trois, et c'est écrit trois fois. ⚠️ **Mais le critère de fin dangereux a survécu à la coupe sans être relâché** — *« aucun test de mat existant n'a changé de résultat »* — et il n'est pas tenu : constat 3 |
| **2. `Docs/interface.md`** | Fichier neuf de 99 lignes : la règle du clic unique, le trait passif, et un journal de sept décisions toutes datées du 2026-10-17 | ⚠️ **déclaré dans le compte rendu**, absent de la story. Un document permanent de `Docs/` qui naît pendant une story devrait être dans son « Ce qu'on construit ». Et **il contient déjà une phrase fausse** : constat 11 |
| **3. Les documents de la 3.13 rouverts** | Le `git diff` ne porte que **trois** lignes : deux liens vers l'ancien nom de fichier de la story, et une note disant qu'elle a été coupée en deux | ✅ **légitime** — sans ça deux liens de la 3.13 seraient morts. ⚠️ **Mais non déclaré** : ni dans la table des fichiers livrés, ni dans les écarts. Et l'auteur a corrigé la ligne 136 de ce fichier en laissant les lignes 7, 135 et 193, qui pointent encore le poison du Voleur vers la 3.17 : constat 10 |
| **4. `.claude/rules/parler-clair.md`** | Une entrée ajoutée, datée du 2026-10-17 : *« payer le prix d'une case »* → *« une case difficile à quitter retient la pièce plusieurs tours »*, avec une citation de l'utilisateur | ✅ **elle relève bien de cette story** — c'est le vocabulaire de ses décisions 1 et 2 sur le marais. ⚠️ **Et la story elle-même l'enfreint**, le jour où elle est écrite : constat 15 |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Les trois traits sont codés comme des **crochets** | ⚠️ **deux sur trois vraiment** | `HOOKS_OF` porte sept crochets ; `walksAgainAway`, `stepsUpTo`, `groundNeverHolds`, `endsOnControlled`, `chargeCarriesItsBlow` sont lus par le moteur. **`jumps` ne l'est par personne** — constat 4 |
| **Aucun `if (classe === …)`** dans le moteur | ✅ | `no-class-names.test.ts` *(69 tests)* est inchangé et vert. J'ai écrit `unit.heroClass === 'mage'` dans `activation.ts` : **attrapé** |
| `Docs/classes/` les décrit | ✅ | `mage.md`, `hunter.md`, `warrior.md` passent de « Codé ? non » à « oui, story 3.17 » avec le nom du crochet |
| **Aucun test de mat existant n'a changé de résultat** | ❌ | `mate-positions.test.ts:306` retire `hero:mage` de la liste des matés ; `end-of-turn.test.ts:89` remplace `hero:mage` par `hero:priest`. **Deux endroits, pas un** — constat 3 |
| Un Mage encerclé par ses propres hommes s'en va | ✅ | mesuré : **16** sorties, contre **0** pour le Guerrier, le Chasseur, le Prêtre et le Druide, et **8** pour le Voleur *(il échange)* |
| Un Guerrier qui charge peut enfin frapper au lieu de mourir | ✅ | mesuré : `moved · activationsSpent` puis `killed` **seul**, 0 activation restante, et `endTurn` ne finit pas la partie |
| Un héros d'une case garde ses huit voisines | ✅ | `check.test.ts` est **inchangé** et écrit les trois jeux en clair — 8 au centre, 5 au bord, 3 dans un coin |
| `npm run coverage` à 100 %, `check-cards` propre, les deux `typecheck` | ✅ | voir les mesures |

### Les tests promis, un par un

| Le test que la story liste | Écrit ? |
|---|---|
| le mat ne change pas | ❌ *(constat 3)* |
| un héros qui marche d'une case : ses huit voisines | ✅ `check.test.ts:133-143`, `geometry.test.ts` *(`within(·,1)` = `neighbors(·)` sur cinq cases)* |
| un Mage entouré de huit corps amis : 16 cases | ✅ `hero-power.test.ts:413` |
| un Mage en échec s'échappe à deux cases, pas mat | ✅ `mate-positions.test.ts:316`, `end-of-turn.test.ts:100` |
| **un Mage acculé dans un coin : 8 cases de fuite, et il reste matable** | ❌ **absent** — `geometry.test.ts` tient `within(a1,2)` = 8 par un test, mais c'est de la géométrie : rien ne passe par `escapesOf`, et **rien ne dit qu'il reste matable**. C'est pourtant l'argument qui a fait choisir 2 et non 3 |
| **un Mage saute par-dessus un bois, un sol muré, un ravin — et ne s'arrête pas sur un sol muré** | ❌ **absent** — aucun `blocks-all` ni `blocks-sight` dans les tests du Mage. *(J'ai vérifié le comportement à la main : il saute les trois, et `blocks-all` lui répond `outOfReach`.)* |
| un Chasseur marche deux fois, et seulement en s'éloignant | ✅ `hero-power.test.ts:457` |
| un Chasseur s'approche au second pas : refusé | ✅ `hero-power.test.ts:472` |
| un Chasseur essaie un troisième pas : refusé | ✅ `hero-power.test.ts:481` |
| un Guerrier charge et frappe, une activation, il survit | ✅ `hero-power.test.ts:496` |
| **un Guerrier charge sans frapper : permis, et il meurt** | ❌ **absent**. *(Vérifié à la main : `{ winner: 'upper', because: 'heroDied' }`.)* |
| aucun `if` sur une classe | ✅ |

**Trois des douze tests promis ne sont pas écrits, et aucun des trois n'est déclaré** — le compte rendu ne liste sous « Ce qui n'a pas été fait » que les autres traits et le Double du Mage. Constat 7.

## La position de mat qui a changé de résultat

C'est ce qu'il fallait regarder de plus près, et **le test ne s'est pas affaibli pour passer**. Je l'ai recalculé à la main, puis joué.

La position du critère de l'Epic 2 : `h5:hero@upper/<classe> g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1`.

```
cases à 2 pas de h5         f3..h7, soit 15 cases moins h5
occupées                    g5 · h6 · f6 · f3   -> il en reste 10
tenues par le bas           h3 h4 (l'arc)  f5 g6 f7 g7 (f6)  g3 f4 g4 (f3)
il reste                    h7
```

**Donc le Mage s'échappe par `h7`, en sautant son propre garde de `h6`.** Le trait fait exactement ce pour quoi il a été écrit — c'était **inévitable**, et aucune autre lecture n'était possible.

Et l'autre sens tient aussi : `g8:m3@lower/star:1` ferme `f7 g7 h7 f8 h8`, donc `h7`, et **`escapesFrom` revient vide**. Une unité de plus, et il est mat.

Ce que le nouveau test vaut, comparé à l'ancien :

| | Avant | Après |
|---|---|---|
| le Mage | une ligne dans un `it.each` de six : *« est un mat »* | **deux tests** : `expect(escapesFrom(…)).toEqual(['h7'])` — la **case**, pas un booléen — et le couple *« une unité de plus et il est mat »* |
| les cinq autres | cinq lignes du même `it.each` | **inchangées**, et elles passent |

**C'est plus fort qu'avant, pas plus faible** : l'ancien test disait *« mat »*, le nouveau nomme la case par laquelle il part. J'ai cassé `stepsOf` pour le vérifier — en lui faisant ignorer la classe, **trois** tests tombent, dont ces deux-là. Et en portant le Mage à trois cases, **six** tombent.

**Il reste que la story promettait le contraire**, et c'est à l'utilisateur de dire si la promesse se corrige ou si le résultat se refuse. C'est le constat 3, et je ne le classe pas plus bas que bloquant : un critère de fin non tenu est un critère non tenu, même quand ce qui le remplace est juste.

## Les quatre relevés du compte rendu, remesurés

| Ce qu'il annonce | Ce que j'ai mesuré |
|---|---|
| **Mage** encerclé par ses huit propres corps : 16 sorties, 0 pour tout autre héros | ✅ **16** — `b2 b3 b4 b5 b6 c2 c6 d2 d6 e2 e6 f2 f3 f4 f5 f6`, le second anneau exactement. Guerrier **0**, Chasseur **0**, Prêtre **0**, Druide **0**. ⚠️ Le Voleur en a **8** *(il échange)*, ce que « tout autre héros en a zéro » laisse croire faux |
| **Mage** sur une case chère à quitter (3) : il part au premier tour, un Guerrier en met trois | ✅ Mage : `moved · activationsSpent` au tour 1. Guerrier : `paidTowards` au tour 1, `paidTowards` au tour 2, `moved` au tour 3 |
| **Chasseur**, second pas : `moved` **sans aucun** `activationsSpent` | ✅ `['moved']`, et `activations` reste à 0. Troisième pas : `alreadyMoved` |
| **Chasseur**, refusé s'il ne s'éloigne pas de **chaque** ennemi | ✅ depuis `d4`, ennemis en `d8` et `h8` : `d5` **refusé**, `c4` **refusé**, `e4` **refusé** *(aussi loin, pas plus loin)*, `c3` et `e3` **permis** |
| **Guerrier** charge, frappe, survit | ✅ `moved · activationsSpent` → `mayStrikeFree: ['king']` → `killed` seul → `endTurn` : partie non finie. Et **sans frapper** : `{ winner: 'upper', because: 'heroDied' }` |
| **Balayage** : un tirage compté, deux parties sur la même graine donnent la même position | ✅ `draws.made` passe de 0 à **1**, et **à 2 au second balayage de la même partie** : deux coups ne tirent pas la même case |
| **Balayage** : le héros d'en face peut être tiré | ✅ `killed · killed · activationsSpent · matchOver`, `{ winner: 'lower', because: 'heroDied' }` |

**Le tirage est bien du hasard**, et non la première case de la liste : sur la même position, la graine `1` et la graine `7` tirent `c4`, les graines `0` et `1626502012` tirent `c5`.

### Le rejeu, fait pour de vrai

Le compte rendu demandait de l'éprouver autrement que par deux parties neuves. Fait, avec les commandes :

```
npm run match -- start "d4:king@lower/move-1/hero:warrior d5:orc@upper e5:pike@upper c5:guard@upper e4:bow@upper h8:queen@upper/move-1/hero"
npm run match -- lower consecrate:white
npm run match -- lower attack:d4:d5          ->  l'orc de d5 et le GARDE de c5 meurent
npm run replay -- full <partie>              ->  « king kills orc on d5 » puis « king kills guard on c5 »
```

`match.json` porte bien `"seed": 1626502012`, et le rejeu tire **la même case**. ✅ **Le doute du compte rendu est levé.**

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `match/activation.ts:191` | **Le second pas du Chasseur sort d'un marais pour rien, et la story a tranché l'inverse.** `const owed = free ? NOTHING_TO_PAY : Math.max(needed - towards, 1);` — quand le pas est gratuit, le moteur ne regarde **jamais** si la case est difficile à quitter. Mesuré : un Chasseur qui a marché sur une case coûtant 3 à quitter en repart au second pas, `['moved']`, 0 activation, rien mis de côté ; un Guerrier y met trois tours. La décision n°2 du 2026-10-17 dit : *« Un marais retient-il le second pas du Chasseur ? ✅ **Oui**, c'est un pas ordinaire, terrain compris. Dans un marais il ne s'éloigne donc pas du tout »*. Et `classes/hero-class.ts:88-91` affirme le contraire de son propre code : *« It is an ordinary step in every other way, so dear ground holds him exactly as it holds the others »* | Une décision de l'utilisateur, écrite dans la story, non appliquée — **et aucun test ne la couvre**. Par-dessus, le Chasseur reçoit ainsi le trait du Druide *(« il traverse les forêts sans rien payer », 3.18)* dans une version **plus forte** : tous les terrains, pas seulement les bois |
| 2 | 🔴 bloquant | `match/activation.ts:364` et `:457` | **Le balayage du Guerrier est refusé quand le moteur tire une pièce abritée.** `sweptWith` tire parmi *tous* les ennemis à portée, sans écarter ceux qui se tiennent dans une forteresse ; la boucle de `attack` répond alors `targetIsProtected` et **refuse tout le coup**, y compris la cible que le joueur avait cliquée légalement. Mesuré sur `c5:protects` + `c5:shield@upper` + `d5:orc@upper` : **les huit graines essayées répondent `targetIsProtected`**. Quand il n'y a qu'un autre ennemi à portée, la liste a un seul élément et c'est **déterministe** : le Guerrier ne peut **jamais** frapper l'orc, quoi qu'il fasse | La règle *« le premier qui ne peut pas être frappé refuse tout le balayage »* venait de la 3.13, où **le joueur** nommait la seconde case et pouvait donc en nommer une autre. Depuis que c'est le moteur qui la nomme, la même règle transforme un coup légal en refus **sans recours** : il n'existe aucune façon de demander un coup sur une seule cible. Une forteresse posée à côté d'un Guerrier lui retire son attaque. Ni la story ni le compte rendu n'en parlent |
| 3 | 🔴 bloquant | `STORY-3.17:56` et `:187` · `board/mate-positions.test.ts:306` · `match/end-of-turn.test.ts:89` | **Le critère de fin *« aucun test de mat existant n'a changé de résultat »* n'est pas tenu.** Deux endroits changent, pas un : la liste `it.each` de `mate-positions.test.ts` perd `hero:mage`, et la boucle de `end-of-turn.test.ts` remplace `hero:mage` par `hero:priest`. **J'ai vérifié que c'était inévitable** *(section ci-dessus)* et que les tests neufs sont **plus forts** que ceux qu'ils remplacent | L'écart est déclaré *(compte rendu, écart 5)* et le contenu est juste, donc ce qui reste à faire est de **corriger la story** — sa section « Le morceau dangereux » et son « Comment on sait que c'est fini ». Une promesse plus forte que la preuve est un défaut à part entière, et c'est à l'utilisateur de trancher, pas à celui qui code |
| 4 | 🟠 majeur | `classes/hero-class.ts:81` et `:111` | **Le crochet `jumps` n'est lu par personne.** Mesuré : en le passant à `false` pour le Mage **et** en corrigeant le littéral du test de la table, **les 1760 tests restent verts et le Mage saute toujours**. Le saut ne vient pas du crochet : il vient de ce que `within()` est de la pure géométrie, où rien n'est « en chemin » par construction. Trois documents disent le contraire — le commentaire du crochet *(« Nothing is on the way »)*, `.claude/rules/language.md:144` *(« `jumps` (rien n'est en chemin) »)* et `Docs/classes/mage.md` *(« Codé ? oui — `stepsUpTo: 2`, `jumps`, `groundNeverHolds` »)* | Une classe future à `stepsUpTo: 2, jumps: false` sautera quand même, en silence. Le seul test qui s'aperçoit du changement est celui qui compare les valeurs **littérales** de la table — donc un test de donnée, pas de comportement : c'est exactement le piège que la mémoire du projet appelle « tester le code contre lui-même » |
| 5 | 🟠 majeur | `match/end-of-turn.ts:103` | **La ligne qui décide un mat n'est couverte par aucun test.** En retirant `hooksOf(hero).groundNeverHolds ?` de `canLeave`, **les 1760 tests restent verts**. Or la ligne est bien porteuse : sur `h5:cost-3` avec un héros Mage en échec et `g6` libre, j'obtiens *« not over »* avec elle et **`{ winner: 'lower', because: 'checkmate' }`** sans elle | Le compte rendu dit de cette ligne : *« la même lecture que `move`, ou le Mage serait déclaré mat sur une case qu'il peut quitter »*. C'est exact, et rien ne le prouve. La couverture à 100 % n'y change rien : la condition est traversée, son **effet** ne l'est pas. C'est sur la condition de victoire, que la story appelle *« le code le plus sensible du projet »* |
| 6 | 🟠 majeur | `match/activation.ts:372` | **Rien ne prouve que le balayage tire.** En remplaçant `pick(draws, left)` par « toujours le premier de la liste, et le compteur avance quand même », **les 1760 tests restent verts**. Le test *« draws the same piece twice from the same seed »* compare deux parties neuves : il prouve qu'une fonction pure est pure, pas que le tirage tire | Le doute du compte rendu *(point 3)* est fondé, et il va plus loin que le rejeu : le rejeu, lui, marche *(je l'ai fait)*. Ce qui manque est un test qui **nomme la case tirée** pour une graine donnée — deux graines qui tirent deux cases différentes suffiraient |
| 7 | 🟠 majeur | `STORY-3.17:174`, `:175`, `:180` | **Trois tests promis ne sont pas écrits, et l'omission n'est pas déclarée** : le Mage acculé dans un coin *(8 cases, et il reste matable)*, le Mage qui saute par-dessus un bois / un sol muré / un ravin **sans pouvoir s'arrêter sur le sol muré**, et le Guerrier qui charge sans frapper et meurt. J'ai vérifié les trois comportements à la main : ils sont justes. **Mais rien ne les tient** | Le premier est l'argument même qui a fait choisir 2 et non 3 : il n'est tenu que comme géométrie *(`within(a1,2)` = 8)*, pas comme cases de fuite, et le « reste matable » n'est nulle part. Le compte rendu ne cite aucun des trois sous « Ce qui n'a pas été fait » : un écart tu, trouvé par le relecteur |
| 8 | 🟠 majeur | `match/turn.ts:144-145` | **Les deux listes neuves sont vidées au début du tour, et aucun test ne le vérifie.** Deux lignes cassées, deux survivantes : en laissant `walkedAgain` d'un tour sur l'autre, les 1760 tests restent verts ; en laissant `mayStrikeFree`, idem | Sans le vidage de `walkedAgain`, le Chasseur n'aurait **qu'un** second pas pour toute la partie au lieu d'un par tour. Sans celui de `mayStrikeFree`, un Guerrier qui charge sans frapper garderait son coup gratuit au tour suivant. Deux règles de jeu, zéro test |
| 9 | 🟠 majeur | `match/activation.ts:119-124` | **Le pas gratuit du Chasseur emmène une Escorte, gratuitement elle aussi.** Mesuré : avec deux Escortes, la première suit le premier pas *(`moved · followed · activationsSpent`)* et la seconde suit le pas gratuit *(`moved · followed`, 0 activation)* — **deux déplacements d'Escorte dans le même tour, dont un gratuit**. La même Escorte, elle, ne peut pas suivre deux fois : `cannotFollow` | Le compte rendu le signale comme doute *(point 5)* : *« je ne l'ai ni interdit ni testé, et je ne sais pas si c'est voulu »*. Il faut une décision de l'utilisateur, puis un test dans les deux cas — permis ou refusé |
| 10 | 🟡 mineur | dix endroits | **Le poison du Voleur pointe encore vers la 3.17**, alors qu'il est parti en 3.18 : `classes/hero-class.ts:195` *(« it waits for story 3.17 »)* · `match/hero-power.test.ts:95` et **`:187`, qui est un nom de test** *(« his poison waits for story 3.17 »)* · `match/activation.test.ts:704` · `.claude/rules/language.md:148` *(« c'est le cas du Voleur jusqu'à la 3.17 »)* · `Docs/classes/README.md:80` · `HANDOVER-STORY-3.13.md:7`, `:135`, `:193` | Deux noms de tests qu'un lecteur prendra au mot, et le glossaire. Et l'auteur a **rouvert** `HANDOVER-STORY-3.13.md` pour y corriger la ligne 136 en laissant les trois voisines |
| 11 | 🟡 mineur | `Docs/interface.md:77` | **Le document neuf décrit comme à faire ce que la story vient de faire** : *« ⚠️ Un morceau du moteur est à reprendre. L'action `attack` porte **aujourd'hui** `also` […] Il faut que ce soit le moteur qui tire »*. `also` a disparu et le moteur tire | Le journal des décisions d'un document de référence, faux dès sa naissance. Deux mots au passé suffisent |
| 12 | 🟡 mineur | `classes/hero-class.ts:6-12` | **L'en-tête du fichier dit « Two hooks today » devant sept crochets**, et énumère comme à venir des traits qui n'existent plus : *« the Mage's own walls (a card), the Hunter's push […], the Priest's consecrated square (a death), the Druid's sprout (a summon) »* — quatre descriptions périmées, dont deux réécrites par cette story même | La 3.13 avait déjà corrigé un commentaire de ce fichier qui disait l'inverse de son code *(review 3.13, constat 7)*. Celui-ci recommence vingt lignes plus haut |
| 13 | 🟡 mineur | `HANDOVER-STORY-3.17.md`, « Les fichiers livrés » | **La table est incomplète et un chiffre est faux.** Elle annonce `Docs/classes/` *« les six fiches et le README »* : **cinq** fiches ont changé, `thief.md` non. Et cinq fichiers livrés n'y sont pas : `board/index.ts`, `cards/index.ts`, `match/index.ts` *(les trois réexports)*, `HANDOVER-STORY-3.13.md` et `STORY-3.13-….md` | À la 3.13 la même table était périmée ; la consigne de `story-workflow.md` est de relire ses propres sections avant de clore |
| 14 | 🟡 mineur | `scripts/board-views.test.ts:789` | **Une assertion a été supprimée sans remplaçante.** L'ancien test vérifiait le message de `attack:e1` *(une case manquante)* ; le neuf ne garde que `attack:e1:e2:e3` *(une case en trop)*. Mesuré : en retirant `to === undefined` de la condition de `scripts/actions.ts:63`, **les 1760 tests restent verts** — la couverture ne descend pas, v8 ne compte pas les termes d'un `||` séparément. Le message a disparu aussi de `Docs/commandes.md:1766` | Les deux cas donnent aujourd'hui le même message, donc rien n'est cassé — mais plus rien ne tient le cas de la case manquante |
| 15 | 🟡 mineur | `STORY-3.17:100` et `HANDOVER-STORY-3.17.md:66` | **La story enfreint l'entrée que son auteur a ajoutée à `parler-clair.md` le même jour** : *« le **prix de sa case** se lit ailleurs, dans `canLeave` »*, là où la nouvelle entrée exige *« une case difficile à quitter retient la pièce plusieurs tours »*. Et le compte rendu écrit *« les deux tests qui **épinglaient** l'ancien ordre »*, alors que « épingler » est interdit depuis le début *(→ « écrire un test qui échoue si ça change »)* | Deux lignes sur l'ensemble des documents touchés : **les lignes ajoutées de `Docs/` sont propres**, c'est la story et son compte rendu qui ne le sont pas |
| 16 | 🟡 mineur | `board/check.ts:155` | **`stepsOf` vit dans un fichier qui parle d'autre chose.** Le compte rendu pose la question *(doute 4)* : `check.ts` porte `isInCheck`, `escapesOf`, `isCornered`, `controlOfSide` — l'échec et le mat. `stepsOf` est de la géométrie de déplacement, et `board/movement.ts` existe. Ma réponse : `movement.ts` est la marche d'un **minion** *(`reachableFrom`, qui lit `moves`, `speed`, le terrain)*, donc `stepsOf` n'y est pas chez lui non plus | *« Un nom de fichier dit ce que le fichier fait »*. Un troisième fichier — ou un renommage — serait plus juste, mais le coût dépasse le gain : à signaler, pas à corriger |
| 17 | 🟡 mineur | `board/index.ts:52` | `within` est inséré entre `neighbors` et `orthogonalNeighbors` : la liste de réexports était alphabétique, elle ne l'est plus | Une ligne à déplacer |
| 18 | 🟡 mineur | `STORY-3.17:56` | La story dit *« `escapesOf` est lu par **quatre** endroits »* et en liste quatre. Mesuré : **cinq** — elle oublie `scripts/board-views.ts:208` et `:221`, la vue `escapes` de `npm run show-board` | Aucune conséquence ici *(la vue suit le trait, je l'ai lancée)*, mais la liste est fausse et c'est celle sur laquelle le prochain lecteur s'appuiera |

## Les décisions attribuées à l'utilisateur

**Treize, toutes datées du 2026-10-17.** À confirmer ou à refuser en un seul passage.

| # | Où exactement | Ce qui est attribué |
|---|---|---|
| 1 | `STORY-3.17:5` | *« Coupée en deux le 2026-10-17, **sur décision de l'utilisateur** »* — trois traits ici, trois en 3.18 |
| 2 | `STORY-3.17:3` | *« Statut : 🔨 EN COURS — **validée le 2026-10-17** »* |
| 3 | `STORY-3.17:68`, `:83` | **Le Mage saute par-dessus tout** *« tranché le 2026-10-17 »*, **et** *« l'option « il saute, mais pas dans une forteresse » a été proposée et écartée le 2026-10-17 »*. ⚠️ **Conséquence mesurée** : une forteresse vide à deux cases est une case de fuite, donc un Mage voisin d'une forteresse libre est intouchable |
| 4 | `STORY-3.17:130` | **Décision 1** — un marais ne retient pas le Mage. ✅ codé |
| 5 | `STORY-3.17:131` | **Décision 2** — un marais **retient** le second pas du Chasseur. ❌ **non codé** *(constat 1)* |
| 6 | `STORY-3.17:132`, `:114` | **Décision 3** — charger n'oblige pas à frapper. ✅ codé |
| 7 | `STORY-3.17:138` · `Docs/interface.md:60` | **Le joueur ne clique qu'une cible**, le moteur tire la seconde — *« Décidé le 2026-10-17, à propos de l'interface »*. ✅ codé |
| 8 | `STORY-3.17:147-157` · `Docs/interface.md:69` | **Le tirage peut tuer le héros d'en face**, *« tranché le 2026-10-17 »*, avec une citation de l'utilisateur : *« c'est ce qui fait la force du guerrier… »*. Et la story note : *« J'avais recommandé l'inverse. L'utilisateur a tranché dans l'autre sens. »* ✅ codé |
| 9 | `Docs/interface.md:11` · `Docs/PRD.md:443` | **La règle du clic unique** — *« ACTÉ le 2026-10-17 »*. Une contrainte de conception permanente, dans un document neuf |
| 10 | `Docs/interface.md:35` · `Docs/classes/README.md:28` | **Le trait est passif** — *« ACTÉ le 2026-10-17 »*, et ça remplace *« les six traits sont actifs »*, écrit le 2026-10-15 |
| 11 | `Docs/PRD.md:463` · `Docs/classes/priest.md:5` | **Le trait du Prêtre devient une aura de bénédiction** *(+1 armure, +1 attaque)*, *« tranché par l'utilisateur le 2026-10-17 »*, et **la conversion devient une carte**. ⚠️ Hors du périmètre de cette story, et ça **réécrit le PRD** |
| 12 | `Docs/PRD.md:464` · `Docs/classes/druid.md:7` | **Le trait du Druide devient « il traverse les forêts sans rien payer »**, *« tranché par l'utilisateur le 2026-10-17 »*. ⚠️ Même remarque — et le constat 1 montre que le Chasseur l'a déjà, en plus fort |
| 13 | `.claude/rules/parler-clair.md:53` | Une entrée neuve, avec citation : *« l'utilisateur : « ça ne veut strictement rien dire » »* |

## Ce qui est bien fait

- **La position de mat a été regardée en face.** Le changement était inévitable, il est déclaré, et le test qui remplace l'ancien **nomme la case** par laquelle le Mage part au lieu de rendre un booléen. C'est plus fort qu'avant.
- **Les mesures du compte rendu sont exactes** : 1760, les quatre chiffres de couverture, les 49 tests de `hero-power.test.ts`, les quatre nombres de §8. Rien à reprendre, ce qui n'était pas le cas à la 3.13.
- **Les sept relevés annoncés sont tous vrais**, et j'ai pu reproduire les sept.
- **Le rejeu marche vraiment.** La graine est écrite dans `match.json`, et `npm run replay -- full` retire la même case que `npm run match`.
- **`within` est tenu par des nombres écrits en clair** — 24, 14, 8, 48 —, et son égalité avec `neighbors` à un pas est tenue par un test sur cinq cases dont les coins. C'est ce qui garantit que rien n'a bougé pour les cinq autres classes.
- **Le garde-fou des classes mord toujours** : j'ai écrit `unit.heroClass === 'mage'` dans `activation.ts`, il l'a attrapé.
- **Onze lignes cassées sur quinze réveillent un test**, et par un **test**, jamais par le compilateur. Les deux plus subtiles — la garde `!escapesOf(…)` qui distingue une vraie charge d'un pas permis, et le trait donné à la mauvaise classe — sont attrapées.
- **Le compte rendu n'embellit pas.** Ses cinq doutes sont honnêtes : trois sont fondés *(le tirage, l'Escorte, la place de `stepsOf`)*, un est levé *(le rejeu)*, et il déclare de lui-même l'écart le plus coûteux.
- `Docs/interface.md` est un bon document, et la raison qu'il donne — une question d'écran a montré qu'une règle de jeu ne tenait pas — mérite d'être consignée là plutôt que dans une story.

## Ce que je recommande

Dans cet ordre.

1. **Corriger le second pas du Chasseur** *(constat 1)* : une case difficile à quitter doit retenir le Chasseur même sur son pas gratuit, ou la décision n°2 doit être retournée par l'utilisateur. Dans les deux cas, un test, et le commentaire de `hero-class.ts:88-91` à remettre d'accord avec le code.
2. **Décider ce que fait le balayage quand le tirage tombe sur une pièce abritée** *(constat 2)* : l'écarter du tirage, ou l'ignorer sans refuser le coup. Un refus que le joueur ne peut pas éviter n'est pas tenable. Un test par branche.
3. **Trancher le critère de mat** *(constat 3)* : corriger la story — *« une position change, et voici laquelle »* — ou refuser le trait. C'est à l'utilisateur.
4. **Écrire les trois tests promis** *(constat 7)*, en commençant par le Mage acculé dans un coin : c'est l'argument qui a fait choisir 2 plutôt que 3.
5. **Faire dire quelque chose à `jumps`, ou le retirer** *(constat 4)*. S'il reste, `stepsOf` doit le lire et un test doit montrer la différence ; s'il part, les trois documents qui le citent partent avec lui.
6. **Couvrir les quatre lignes que personne ne surveille** *(constats 5, 6, 8)* : le `groundNeverHolds` de `canLeave`, la case tirée par le balayage *(deux graines, deux cases nommées)*, et le vidage des deux listes au début du tour.
7. **Décider pour l'Escorte du pas gratuit** *(constat 9)*, puis la tester dans le sens retenu.
8. **Les neuf mineurs**, d'un seul passage : les dix renvois vers la 3.17, la phrase périmée de `Docs/interface.md:77`, l'en-tête de `hero-class.ts`, la table des fichiers livrés, l'assertion `attack:e1`, les deux mots interdits, la place de `stepsOf`, l'ordre de `board/index.ts`, et le « quatre endroits » de la story.
9. **Au moment du commit** : `package.json` est à `0.27.0` et n'est pas modifié. Ce lot est un `feat` qui change une règle de jeu dans `packages/engine`, donc **MINOR → `0.28.0`**, `package.json` stagé avec le reste.

---

*Je n'ai modifié aucun fichier du dépôt en dehors de celui-ci, et je n'ai rien stagé ni commité. L'arbre est rendu tel quel : `git status` est identique à l'ouverture, et l'empreinte des 40 fichiers suivis modifiés est inchangée — `ad2dd1e9a493250b008d14648a55f0df` avant comme après. Seul `coverage/`, ignoré par git, a été réécrit par `npm run coverage`. Les parties jouées, les lignes cassées et les scripts de mesure vivent hors du dépôt, dans `/tmp/claude-1000/-home-ravayak-projects-card-game/1e3898f8-4bec-44db-85d9-d37a20be240e/scratchpad/rev/`.*

---

# Seconde passe — le 2026-10-18

## ⛔ Le rapport retourne à l'état OUVERT

**Le statut ✅ DONE posé le 2026-10-17 n'est pas justifié, et je le retire.** Trois défauts restent ouverts : **une décision attribuée à l'utilisateur qu'il n'a jamais prise**, et **les deux réparations bloquantes que rien ne tient** — chacune se casse sans qu'un seul test s'en aperçoive.

Ce qui est vrai, et qui mérite d'être dit d'abord : **les dix-huit constats ont bien été travaillés, aucun n'a été ignoré, et les corrections de fond sont justes.** J'ai rejoué les deux bloquants, le Mage, le Chasseur, le Guerrier et l'Escorte : **le code fait maintenant ce qu'il doit faire.** Le problème n'est pas le code, c'est ce qui le prouve — et une attribution qui n'existe pas.

| | Avant la première passe | Après les dix-huit |
|---|---|---|
| `npm test` | 1760 · 42 fichiers · 0 échec | **1768 · 42 fichiers · 0 échec** *(lancé **quatre** fois, plus la passe de couverture)* |
| `npm run coverage` | 3163 · 2155 · 469 · 2723 | **100 % — 3164 · 2159 · 469 · 2724** |
| `npm run typecheck` · `:engine` | 0 erreur | **0 erreur** |
| `npm run check-cards` | propre | **propre**, code de sortie 0 |
| `scripts/engine-reference.test.ts` | vert | **vert, 34 tests** |

**Les chiffres annoncés sont exacts au chiffre près** — 1768, les quatre nombres de couverture, et les **57** tests de `hero-power.test.ts`. La ventilation se tient : `hero-power.test.ts` passe de 49 à **57** *(+8)*, et aucun autre fichier ne change de compte. `1760 + 8 = 1768`.

## ⚠️ Une décision attribuée à l'utilisateur, qu'il n'a pas prise

**Elle est écrite à deux endroits :**

| Où | Ce qui est écrit |
|---|---|
| `HANDOVER-STORY-3.17.md:133` | *« Le pas gratuit n'emmène plus d'Escorte **(tranché par l'utilisateur le 2026-10-17)** »* |
| `packages/engine/src/match/activation.ts:301` | *« **Nor the Hunter's free second step** (settled 2026-10-17): his trait is to break away alone »* |

Le mot `settled <date>` est, dans ce dépôt, la marque d'une décision de l'utilisateur ou du PRD — on le lit ainsi dans `board/control.ts:60`, `match/setup.ts:170` et `:180`. Les deux lignes attribuent donc la même décision, et **l'utilisateur n'a répondu qu'à deux questions** : le critère de mat, et les treize attributions du 2026-10-17. Celle-ci n'était pas posée : mon constat 9 la présentait comme **un défaut à décider**, pas comme une décision prise.

**C'est la quatrième fois de la série** — stories 3.9, 3.10, 3.13, et celle-ci.

⚠️ **Et la règle n'est dans aucune story.** `STORY-3.17` ne parle de l'Escorte qu'à sa ligne 179, au sujet de `escapesOf`, et sa table des trois décisions du 2026-10-17 n'en porte que trois. Une règle du jeu neuve vit donc dans un commentaire de code et dans un compte rendu, et nulle part dans ce qui décide du jeu.

### Sur le fond, la correction se justifie toute seule

**Oui.** Ce que j'ai mesuré avant la correction : le Chasseur déplaçait **deux** Escortes dans le tour pour **une** activation — la première avec son pas payé, la seconde avec son pas gratuit. Son trait est *« il marche une seconde fois pour s'éloigner »* ; rien, nulle part, ne dit qu'il emmène sa garde en reculant. Un pas gratuit qui déplace en plus une pièce gratuitement **double le cadeau**, et le second étage n'a jamais été décidé par personne.

**Donc la réparation n'avait pas besoin d'un arbitrage** : c'était un défaut, et le refuser est la lecture étroite, celle qui n'ajoute aucune règle. **Il n'y a rien à revenir sur le code.** Ce qui est à corriger est l'**attribution** : deux lignes à réécrire en *« réparé à la relecture du 2026-10-17, faute d'avoir jamais été décidé »*, et la règle à inscrire dans la story. Si l'utilisateur préfère l'autre lecture — le Chasseur emmène sa garde en reculant —, alors c'est lui qui le dira, et c'est précisément pour ça que la phrase ne doit pas déjà prétendre qu'il l'a dit.

## Les quatre lignes cassées, remesurées

Cassées une par une dans une copie hors du dépôt, suite complète à chaque fois, fichier restauré par copie depuis le dépôt.

| Ligne cassée | Il annonce | **Mesuré** | |
|---|---|---|---|
| `groundNeverHolds` retiré de `canLeave` *(`end-of-turn.ts:103`)* | 1 test | **1 test** — *« is not mate on dear ground, where any other hero would be »* | ✅ |
| le tirage remplacé par « toujours le premier » *(`activation.ts:402`)* | **2 tests** | **1 test** — *« names a different piece for a different seed… »*. C'est **un seul `it`** portant trois assertions, pas deux tests | ⚠️ chiffre faux |
| `walkedAgain` non vidé au début du tour | 2 tests *(pour les deux)* | **2 tests** | ✅ |
| `mayStrikeFree` non vidé | — | **1 test** | ✅ |
| les **deux** listes non vidées ensemble | 2 tests | **2 tests** | ✅ |

**Le test du tirage est bon**, et c'est ce qui compte : il nomme la pièce tirée par graine — la graine 0 laisse `alpha` en vie, la graine 2 laisse `omega` — au lieu de comparer deux parties neuves. Seul le **compte** annoncé est faux.

Et le test de `mayStrikeFree` **écrit l'état au lieu de le jouer**, ce que le compte rendu déclare de lui-même avec sa raison : un Guerrier qui charge sans frapper meurt à la fin de son tour, donc aucune partie ne fait survivre la liste. J'ai vérifié le raisonnement, il tient. Déclaré, donc acceptable.

## ⛔ Les deux réparations bloquantes marchent, et rien ne les tient

**C'est le cœur de cette seconde passe.** Les deux corrections sont justes — je les ai jouées. Mais **je les ai cassées toutes les deux, et les 1768 tests sont restés verts.**

### Le second pas du Chasseur — réparé, non tenu

Ce que fait le code aujourd'hui, mesuré :

```
sur une case ordinaire        second pas -> « moved », 0 activation       le trait marche
sur une case qui coûte 2      second pas -> refusé : notEnoughActivations
sur une case qui coûte 3      second pas -> refusé : notEnoughActivations  le sol le retient
```

✅ **C'est exactement la décision n°2 de la story.** Mais en retirant `&& needed === ONE_ACTIVATION` de `activation.ts:192` — c'est-à-dire en remettant le défaut exact de la première passe —, **les 1768 tests passent**. Aucun test de la suite ne met un Chasseur sur une case difficile à quitter : `hero-power.test.ts` n'a de `cost-3` que pour le **Mage** *(lignes 463 et 480)*.

### Le balayage et la forteresse — réparé, non tenu

```
un seul autre ennemi, abrité, graines 0 1 2 3 7   killed · activationsSpent   ACCEPTÉ, 0 tirage
deux autres dont un abrité, graines 0 1 2 3 7     killed · killed · ...       l'abrité n'est jamais tiré
coup direct sur la pièce abritée                  targetIsProtected           inchangé, et juste
```

✅ **Le cas déterministe que j'avais trouvé est fermé** : le Guerrier frappe, et la forteresse ne lui retire plus rien. Mais en retirant le filtre `match.board.terrainAt(one.square)?.protects !== true` de `activation.ts:393`, **les 1768 tests passent**. Les seuls tests qui mêlent forteresse et balayage sont ceux de la story 3.9 *(`hero-power.test.ts:683`, `:688`, `:702`)*, et aucun ne met une pièce abritée **dans le tirage**.

> **Et c'est le piège que le compte rendu décrit lui-même, deux pages plus bas.** Sa dernière ligne dit : *« Une mesure faite une fois n'est pas un test. »* Les deux bloquants sont justement les deux seules réparations dont la colonne « ce qui le tient » dit **« mesuré »** et non « un test ». Les six majeurs, eux, sont tous tenus par un test et vérifiés en cassant la ligne. La leçon est tirée en mots, pas encore sur ces deux lignes-là.

## Les dix-huit constats, un par un

| # | Gravité | État | Preuve que j'ai prise |
|---|---|---|---|
| 1 | 🔴 | ⚠️ **corrigé, non tenu** | `activation.ts:192` porte `needed === ONE_ACTIVATION` ; joué : `cost-2` et `cost-3` donnent `notEnoughActivations`, une case ordinaire reste gratuite. **Ligne cassée → 1768 tests verts** |
| 2 | 🔴 | ⚠️ **corrigé, non tenu** | `activation.ts:393` filtre les pièces abritées ; joué sur cinq graines, avec un et deux autres ennemis. **Ligne cassée → 1768 tests verts** |
| 3 | 🔴 | ✅ **corrigé** | `STORY:58-70` porte un encadré ACTÉ qui nomme les deux positions ; « Comment on sait que c'est fini » est réécrit. ⚠️ **mais la table « Les tests » ligne 185 exige encore** *« le mat ne change pas — exactement le même résultat »* : la story se contredit à 120 lignes d'écart |
| 4 | 🟠 | ⚠️ **corrigé dans le code, deux documents en retard** | `Hooks` compte **6** clés, mesuré : `endsOnControlled · chargeCarriesItsBlow · swapsWithFriend · stepsUpTo · groundNeverHolds · walksAgainAway`. Le Mage saute toujours — par-dessus un ennemi, un bois, un sol muré —, et ne peut pas se poser sur un sol muré. La note de `hero-class.ts:84-87` explique le retrait, ce qui est la bonne façon. **Mais `jumps` est encore nommé dans `.claude/rules/language.md:144` et `Docs/classes/mage.md:16`** |
| 5 | 🟠 | ✅ **corrigé** | 1 test, mesuré |
| 6 | 🟠 | ✅ **corrigé** | 1 test *(pas deux)*, et il nomme la pièce par graine |
| 7 | 🟠 | ✅ **corrigé** | les trois tests existent et sont sérieux : `hero-power.test.ts:494` *(8 sorties dans un coin)*, `:503` *(et il est quand même mat, `escapesOf` vide)*, `:515` *(il franchit bois, sol muré, ravin, et `outOfReach` sur le sol muré)*, `:648` *(il charge sans frapper → `heroDied`)* |
| 8 | 🟠 | ✅ **corrigé** | 2 tests ; le premier est **joué** de bout en bout, le second écrit l'état et le déclare |
| 9 | 🟠 | ⚠️ **corrigé, attribution fausse** | 1 test — *« breaks away alone: his free step carries no Escort »* —, et joué : la seconde Escorte reçoit `cannotFollow`, le pas gratuit sans Escorte marche toujours. **Voir la section sur l'attribution** |
| 10 | 🟡 | ⚠️ **neuf sur dix** | `hero-power.test.ts:96` dit encore *« a death at a date waits for 3.17 »*. Les neuf autres sont passés à 3.18, y compris les deux noms de tests |
| 11 | 🟡 | ✅ **corrigé** | `Docs/interface.md:77` est au passé, et porte en plus le filtre du tirage |
| 12 | 🟡 | ⚠️ **corrigé, une ligne en retard** | l'en-tête dit *« Six hooks, for the four traits that touch the step »* ✅. **Mais `hero-class.test.ts:11` annonce « The seven hooks » au-dessus d'un test nommé « answer the six hooks »** — le défaut même que ce constat visait, deux lignes plus bas |
| 13 | 🟡 | ✅ **corrigé** | cinq fiches de classe et le README, vérifié par `git status` |
| 14 | 🟡 | ✅ **corrigé** | `board-views.test.ts:791` est revenue. **Ligne cassée → 1 test échoue** |
| 15 | 🟡 | ✅ **corrigé** | aucune des deux formes interdites ne subsiste |
| 16 | 🟡 | ✅ **écarté, avec sa raison** | `stepsOf` reste dans `check.ts`. C'est ce que mon propre constat concluait |
| 17 | 🟡 | ✅ **corrigé** | `within` est après `step`, l'ordre alphabétique est rétabli |
| 18 | 🟡 | ✅ **corrigé** | `STORY:56` dit **cinq** lecteurs et nomme la commande |

**Douze corrigés, quatre corrigés avec une réserve, un écarté avec sa raison, et un dont l'attribution est fausse.** Aucun n'a été ignoré, et la phrase générale du genre *« traités avec les majeurs dont ils dépendaient »* n'apparaît nulle part : chaque mineur a sa ligne et sa correction.

## Les constats de cette seconde passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 19 | 🔴 bloquant | `HANDOVER-STORY-3.17.md:133` · `match/activation.ts:301` | **Une décision attribuée à l'utilisateur qu'il n'a jamais prise** : *« le pas gratuit n'emmène plus d'Escorte (tranché par l'utilisateur le 2026-10-17) »*, et dans le code *« (settled 2026-10-17) »*. Mon constat 9 la posait comme un défaut à décider. ⚠️ Et **la règle n'est écrite dans aucune story** | Quatrième fois de la série. Sur le fond la correction se justifie seule — c'est la réparation étroite d'un défaut, et elle n'ajoute aucune règle. Il n'y a donc **rien à défaire dans le code** : deux lignes à réécrire, et la règle à inscrire dans la story |
| 20 | 🔴 bloquant | `match/activation.ts:192` | **La réparation du premier bloquant n'est tenue par aucun test.** En retirant `&& needed === ONE_ACTIVATION`, les **1768** tests restent verts. Aucun test ne met un Chasseur sur une case difficile à quitter | Le défaut peut revenir au prochain changement sans que rien ne le dise. C'est le défaut d'origine, et il se rouvrirait en silence |
| 21 | 🔴 bloquant | `match/activation.ts:393` | **La réparation du second bloquant n'est tenue par aucun test.** En retirant le filtre `protects !== true` du tirage, les **1768** tests restent verts. Le cas déterministe — un seul autre ennemi, abrité — n'est couvert par rien | Même chose : une forteresse à côté d'un Guerrier lui retirerait de nouveau son attaque, et la suite resterait verte |
| 22 | 🟠 majeur | `.claude/rules/language.md:144` · `Docs/classes/mage.md:16` | **Le glossaire et la fiche du Mage nomment encore `jumps`**, un champ de `Hooks` qui n'existe plus — mesuré, la table en compte six. Le compte rendu dit *« trois documents le répétaient »* et n'en a corrigé qu'un | Le glossaire est l'autorité du projet sur les mots du code. Il nomme un crochet introuvable : c'est, mot pour mot, *« un mot qu'aucune règle ne lit »*, le motif du retrait |
| 23 | 🟡 mineur | `HANDOVER-STORY-3.17.md:130` | **« deux tests échouent » pour le tirage : il y en a un.** C'est un seul `it` à trois assertions. Les trois autres comptes de la même table sont justes | Le compte rendu sera relu comme une mesure ; celui-là ne l'a pas été |
| 24 | 🟡 mineur | `STORY-3.17:185` | **La story se contredit sur le mat.** Son encadré ACTÉ *(lignes 58-70)* dit que la promesse est intenable et nomme les deux positions ; sa table « Les tests », ligne 185, exige toujours *« toutes les positions de mat existantes, exactement le même résultat »* | La décision de l'utilisateur est appliquée à deux endroits sur trois. Un lecteur qui va droit à la table des tests lit encore la promesse retirée |
| 25 | 🟡 mineur | `classes/hero-class.test.ts:11` | **« The seven hooks » au-dessus d'un test nommé « answer the six hooks »**, et de six valeurs écrites en clair | C'est le constat 12 qui se rejoue deux lignes plus bas : un commentaire qui dit un autre chiffre que son code |
| 26 | 🟡 mineur | `match/hero-power.test.ts:96` | **Un dixième renvoi vers la 3.17 pour le poison du Voleur**, là où le compte rendu dit *« tous redirigés »* | Neuf sur dix. Un commentaire qui enverra le prochain lecteur vers la mauvaise story |

## Ce qui est bien fait, dans cette seconde passe

- **Les corrections de fond sont justes, et je les ai toutes jouées** : le Chasseur retenu par le sol et libre ailleurs, le Guerrier qui frappe malgré la forteresse, le Mage qui saute sans son crochet, l'Escorte refusée sur le pas gratuit — et le pas gratuit qui marche toujours sans elle.
- **`jumps` a été retiré plutôt que rafistolé**, et le retrait est expliqué sur place *(`hero-class.ts:84-87`)* pour que personne ne le réinvente. C'est le bon choix, et la bonne façon de le laisser.
- **Les six majeurs sont chacun tenus par un test**, et chaque ligne a été cassée pour le vérifier. Les chiffres annoncés sont justes à une exception près.
- **Les trois tests promis qui manquaient sont écrits, et ils sont sérieux** : le Mage dans un coin porte les **deux** sens — huit sorties, et une position qui le mate quand même.
- **Les mesures ne sont pas embellies** : 1768, les quatre nombres de couverture et les 57 tests du fichier de la story tombent juste.
- **Aucun constat n'a été enterré sous une phrase générale.** Les neuf mineurs ont chacun leur ligne, et celui qui est écarté dit pourquoi.
- **Le test du tirage a été refait du bon côté** : il nomme la pièce par graine au lieu de comparer une fonction pure à elle-même.

## Ce que je recommande, pour clore

1. **Réécrire les deux lignes d'attribution** *(constat 19)* : `HANDOVER-STORY-3.17.md:133` et `match/activation.ts:301`. Rien à défaire dans le code — la correction est la bonne —, mais la phrase doit dire *« réparé à la relecture, faute d'avoir été décidé »*. **Et inscrire la règle dans `STORY-3.17`**, qui ne la porte nulle part. Si l'utilisateur veut l'autre lecture, il le dira.
2. **Un test par bloquant** *(constats 20 et 21)* : un Chasseur sur une case qui coûte 3, dont le second pas est refusé ; et un Guerrier dont le seul autre ennemi à portée est abrité, dont le coup passe. Casser les deux lignes ensuite, et montrer qu'un test tombe.
3. **Retirer `jumps` du glossaire et de `Docs/classes/mage.md`** *(constat 22)*.
4. **Les quatre mineurs** *(23 à 26)* : le compte « deux tests », la ligne 185 de la story, « The seven hooks », et le dernier renvoi vers la 3.17.
5. **Remettre les trois statuts à l'état ouvert** le temps de ces corrections — 🔨 EN COURS pour la story et le compte rendu, le présent rapport sans statut DONE.
6. **Au commit** : `package.json` est à `0.27.0`, valeur déjà en place au commit `98253a5` qui a clos la 3.13. Ce lot est un `feat` qui change une règle de jeu dans `packages/engine`, donc **MINOR → `0.28.0`**. Le niveau est juste, et rien n'est à bumper avant de préparer le commit.

---

*Seconde passe : je n'ai modifié que ce fichier, rien stagé, rien commité. Les lignes ont été cassées dans trois copies hors du dépôt et chaque fichier restauré par copie depuis le dépôt. L'arbre est rendu tel quel — `git status` est identique à l'ouverture de cette passe, et l'empreinte des 40 fichiers suivis modifiés est inchangée : `0995d8ab0b805fcddde9def3a0e1aef0` avant comme après. Seul `coverage/`, ignoré par git, a été réécrit par `npm run coverage`.*

---

# Troisième passe — le 2026-10-18

## ✅ La review est close

**Les huit constats de la seconde passe sont traités. Aucun défaut ne reste ouvert**, et les deux réparations que j'avais rouvertes sont désormais tenues chacune par un test que j'ai cassé moi-même pour le vérifier.

**J'ai fait un dernier tour complet des six endroits où cette story tient une règle neuve : dix-huit lignes cassées, dix-sept réveillent un test, et la dix-huitième est une réécriture que le programme ne peut pas distinguer** *(preuve plus bas)*. Les deux passes précédentes avaient trouvé six lignes cassables sans que rien ne s'en aperçoive. **Il n'en reste aucune.**

| | Première passe | Seconde passe | **Troisième passe** |
|---|---|---|---|
| `npm test` | 1760 · 0 échec | 1768 · 0 échec | **1770 · 42 fichiers · 0 échec** |
| `npm run coverage` | 3163 · 2155 · 469 · 2723 | 3164 · 2159 · 469 · 2724 | **100 % — 3164 · 2159 · 469 · 2724** |
| `npm run typecheck` · `:engine` | 0 erreur | 0 erreur | **0 erreur** |
| `npm run check-cards` | propre | propre | **propre, code de sortie 0** |
| lignes cassées sans qu'un test réagisse | **4** | **2** | **0** |

`npm test` lancé **cinq** fois, plus la passe de couverture : 1770 chaque fois. `hero-power.test.ts` passe de 57 à **59** tests, et aucun autre fichier ne change de compte — `1768 + 2 = 1770`. **Les chiffres annoncés sont exacts.**

## Les deux tests neufs, lus et cassés

C'étaient eux qui fermaient les deux bloquants rouverts. **Les deux sont du vrai travail** : chacun écrit en clair ce qu'il attend — les événements, le nom du refus, le compte des tirages —, et aucun ne se contente d'un `.not.toThrow()`.

### Le Chasseur retenu par le sol — `hero-power.test.ts:587`

```
premier pas sur la case qui coûte 3     ['moved', 'activationsSpent'], activations 0
second pas, en s'éloignant de tous      notEnoughActivations
le même pas depuis une case ordinaire   ['moved'], gratuit
```

**Quatre assertions, dont le refus par son nom et le cas témoin.** Le témoin est ce qui compte : sans lui, le test passerait aussi si le pas gratuit avait purement disparu.

| Ligne cassée | Mesuré |
|---|---|
| `&& needed === ONE_ACTIVATION` retiré *(`activation.ts:192`)* | **1 test échoue** — celui-ci |

⚠️ `tsc` se plaint aussi, mais **seulement** d'un `ONE_ACTIVATION` devenu inutilisé *(TS6133)* — un effet de ma façon de casser la ligne, pas le compilateur qui attrape le comportement. **C'est bien un test qui voit la règle.**

### Le tirage n'offre pas de pièce abritée — `hero-power.test.ts:277`

```
c5 abrite un shield, d5 porte l'orc que le joueur clique
le shield est le SEUL autre ennemi à portée
  -> ['killed', 'activationsSpent']      le coup part
  -> l'orc a disparu, c5:shield@upper intact
  -> draws.made === 0                    la liste filtrée était vide
```

**Trois assertions indépendantes**, et c'est exactement le cas déterministe que j'avais trouvé en première passe : un seul autre ennemi, abrité, donc tiré à coup sûr sans le filtre.

| Ligne cassée | Mesuré |
|---|---|
| `protects !== true` retiré du tirage *(`activation.ts:393`)* | **1 test échoue** — celui-ci, et **`tsc` reste muet** |

Celui-là est la meilleure preuve des deux : **rien que le test**.

## L'attribution, constat 19

Ce qui est maintenant dans le dépôt, à `STORY-3.17:129-135` :

- un titre : *« ✅ Le pas gratuit du Chasseur n'emmène aucune Escorte »* ;
- **la question telle qu'elle a été posée**, avec sa date — *« Question posée à l'utilisateur le 2026-10-17 — « Le Chasseur a un second pas gratuit. Peut-il emmener une Escorte avec ce pas-là ? » »* ;
- **la réponse choisie**, citée : *« Non — le pas gratuit n'emmène personne »* ;
- **la date à laquelle elle a été écrite**, et pourquoi : *« Inscrite ici le 2026-10-18, parce qu'elle ne vivait que dans la conversation : une décision qu'on ne peut pas retrouver dans le dépôt n'en est pas une »* ;
- **et la règle elle-même**, qui est ce qui manquait le plus : *« Le Chasseur marche deux fois ; seul le premier pas en emmène une. »*

Le commentaire de `activation.ts:301` ne porte **plus** la marque `settled 2026-10-17` toute seule : il explique la règle, donne la mesure d'avant, et renvoie à la story. *(Le `settled 2026-10-17` de `activation.ts:466` reste, et il est légitime : c'est le tirage qui peut tuer le héros d'en face, l'une des treize attributions que l'utilisateur a confirmées.)*

> ### ⚠️ Une ligne pour l'utilisateur, et une seule
>
> Le développeur affirme que la décision a bien été prise en session ; le message qui m'a lancé la seconde passe disait le contraire. **Je ne peux pas trancher entre les deux depuis les fichiers**, et ce n'est pas mon rôle.
>
> **Ce que je peux dire, et qui suffit** : le défaut que j'avais ouvert était *« une attribution que rien ne permet de vérifier »*, et il est fermé — la question est citée mot pour mot, avec sa date, et l'utilisateur peut répondre **oui ou non en une ligne**. C'est exactement l'état des treize attributions du 2026-10-17, qu'il a confirmées de la même façon.
>
> **Si la réponse est non**, c'est le paragraphe de la story qui se réécrit, **pas le code** : la correction se justifie toute seule, et je l'ai établi en seconde passe — un pas gratuit qui déplace en plus une pièce gratuitement double le cadeau, et le refuser est la lecture étroite, celle qui n'ajoute aucune règle.
>
> **Et la leçon que le compte rendu en tire est la bonne**, mieux que l'incident : *une attribution invérifiable vaut une attribution fausse.*

## Les huit constats de la seconde passe, un par un

| # | Gravité | État | Preuve que j'ai prise |
|---|---|---|---|
| 19 | 🔴 | ✅ **corrigé** | `STORY-3.17:129-135` porte la question, la date, la réponse citée, **la règle**, et la raison de son inscription tardive. `activation.ts:301` renvoie à la story et ne porte plus `settled` seul. ⚠️ Reste **une ligne de confirmation** de l'utilisateur, comme pour les treize |
| 20 | 🔴 | ✅ **corrigé et tenu** | `hero-power.test.ts:587`. Ligne cassée → **1 test échoue**, et c'est un test, pas le compilateur |
| 21 | 🔴 | ✅ **corrigé et tenu** | `hero-power.test.ts:277`. Ligne cassée → **1 test échoue**, **`tsc` muet** |
| 22 | 🟠 | ✅ **corrigé** | Plus aucun `jumps` dans `Docs/classes/mage.md` ni dans `Docs/moteur/reference.md`. Le glossaire *(`language.md:144`)* n'en parle plus que comme d'un fait passé — *« un crochet `jumps` a existé une journée et a été retiré, aucune règle ne le lisait »* —, ce qui est mieux que le silence : le prochain lecteur ne le réinventera pas |
| 23 | 🟡 | ✅ **corrigé** | `HANDOVER:130` dit maintenant *« **un** test échoue — un seul `it`, à trois assertions »*. Remesuré : 1 |
| 24 | 🟡 | ✅ **corrigé** | `STORY-3.17:195` dit *« le mat ne change que là où le Mage se tient »*, et renvoie à l'encadré ACTÉ. La contradiction à 120 lignes d'écart a disparu |
| 25 | 🟡 | ✅ **corrigé** | `hero-class.test.ts:11` dit *« The six hooks »*, d'accord avec le nom du test et avec les six valeurs écrites en dessous. Mesuré : `Hooks` compte **6** clés |
| 26 | 🟡 | ✅ **corrigé** | Plus aucun renvoi vers la 3.17 pour le poison du Voleur dans `packages/` ni `scripts/` |

**Huit sur huit, aucun écarté**, et aucun n'est couvert par une phrase générale : chacun a sa ligne et sa correction dans le compte rendu.

## Le dernier tour : dix-huit lignes cassées

Chacune dans une copie hors du dépôt, suite complète à chaque fois, fichier restauré par copie depuis le dépôt. **La colonne `tsc` est là parce qu'une erreur de compilation n'est pas la même preuve qu'un test.**

| Ce que j'ai cassé | Tests qui réagissent | `tsc` |
|---|---|---|
| le Chasseur gratuit sur une case chère | **1** | se plaint d'une constante inutilisée |
| le filtre des pièces abritées dans le tirage | **1** | muet |
| le pas du Mage ramené à 1 case | **7** | muet |
| `stepsOf` qui ignore la classe | **5** | muet |
| la condition d'éloignement toujours vraie | **1** | constante inutilisée |
| le garde-fou du troisième pas retiré | **1** | muet |
| la charge sans la garde `!escapesOf` | **1** | muet |
| la charge donnée au **Mage** | **1** | muet |
| le tirage remplacé par « toujours le premier » | **1** | constante inutilisée |
| les deux listes non vidées au début du tour | **2** | muet |
| `groundNeverHolds` retiré de `canLeave` | **1** | constante inutilisée |
| `groundNeverHolds` retiré de `move` | **1** | constante inutilisée |
| le coup gratuit du Guerrier jamais consommé | **1** | muet |
| l'Escorte permise sur le pas gratuit | **1** | muet |
| la charge donnée au **Chasseur** | **2** | muet |
| « une unité ne marche qu'une fois » retiré | **8** | muet |
| une activation qui en vaut deux | **5** | muet |
| le plancher de `within` retiré | **0** | constante inutilisée |

**Dix-sept sur dix-huit réveillent un test**, et dans les treize cas où `tsc` est muet, c'est un test et rien d'autre. Les cinq où `tsc` parle, il ne parle que d'une constante devenue inutilisée par ma façon de casser la ligne — jamais du comportement.

### La dix-huitième n'est pas un trou

`geometry.ts:69` — `if (steps < ONE_STEP) return SquareSet.empty();` — peut être retiré sans qu'un test bouge. **Ce n'est pas un test qui manque : c'est une ligne qui ne fait rien.** Mesuré, et non raisonné : j'ai comparé `within` avec le garde-fou à la même arithmétique sans lui, sur **les 64 cases × les pas de −3 à 3, soit 448 cas — aucune différence**. Les deux boucles rendent déjà l'ensemble vide pour un pas de 0 *(la case elle-même, exclue)* et pour un pas négatif *(la borne basse dépasse la borne haute, le corps ne tourne jamais)*.

C'est donc une **réécriture que le programme ne peut pas distinguer**, et aucun test ne pourra jamais l'attraper. La couverture la compte comme atteinte parce que `geometry.test.ts` appelle `within(d4, 0)` et `within(d4, -1)`. **Rien à corriger, rien à tester** — et si quelqu'un veut retirer la ligne un jour, il peut : le résultat est le même. Je l'écris ici pour que le prochain qui la casse ne cherche pas le test qui n'existe pas.

## Ce qui est bien fait

- **Les deux tests neufs visent juste.** Chacun reprend le cas exact que j'avais trouvé — un Chasseur sur une case qui coûte 3, un abrité **seul** à portée — et chacun porte son cas témoin. Celui du tirage est tenu par le test seul, `tsc` muet.
- **`jumps` est traité de la bonne façon dans le glossaire** : non pas effacé, mais expliqué comme un fait passé, avec la raison du retrait. C'est ce qui empêche qu'on le réinvente.
- **L'attribution est réparée au bon endroit** : la question est citée mot pour mot avec sa date, et la **règle** est écrite, ce qui manquait le plus. Et le code renvoie à la story au lieu de porter une marque seule.
- **La leçon tirée du 19 est juste et elle est générale** : *une attribution invérifiable vaut une attribution fausse.* Elle vaut mieux que l'incident.
- **Aucun chiffre embelli, sur trois passes.** Le seul faux de la série — « deux tests » pour le tirage — est corrigé et remesuré.
- **Les six endroits où cette story tient une règle neuve sont maintenant tous tenus.** C'était le dénominateur commun des six lignes cassables trouvées aux deux premières passes ; il n'en reste pas une.

## Ce qui reste à faire

1. **Une ligne de l'utilisateur** : a-t-il choisi *« Non — le pas gratuit n'emmène personne »* le 2026-10-17 ? La question est citée à `STORY-3.17:131`. **Si non, c'est ce paragraphe qui se réécrit, pas le code.**
2. **Au commit** : `package.json` est à `0.27.0`, valeur déjà en place à `98253a5`. Ce lot est un `feat` qui change une règle de jeu dans `packages/engine`, donc **MINOR → `0.28.0`**, `package.json` stagé avec le reste.
3. **Rien d'autre.** Les statuts de `STORY-3.17` et de `HANDOVER-STORY-3.17` appartiennent au développeur et à l'utilisateur ; je n'y touche pas.

---

## ⚠️ L'arbre a bougé pendant cette passe, et ce n'est pas moi

Mon empreinte d'ouverture des fichiers suivis modifiés était `e2043a6a384f927f1b2ab528c1799dd9` ; à la fin elle vaut `1f05142e14516b3dec6e6df6e7a53bb4`. **Je le dis parce qu'une empreinte qui change sans explication ne vaut rien.**

La cause est trouvée, et elle est bonne : **deux fichiers de règles que je n'ai pas touchés ont été modifiés pendant que mes tests tournaient**, à `11:34:47` et `11:35:00`, soit dans la première minute de la passe — mon `git status` d'ouverture est parti juste avant.

| Fichier | Ce qu'il a gagné |
|---|---|
| `.claude/rules/story-workflow.md` *(+19 lignes)* | *« Une décision de l'utilisateur s'écrit là où on peut la retrouver »* — une décision va dans la story ou le PRD avec sa date et ses mots, **le code y renvoie et ne la porte pas**, la règle qui en découle est écrite aussi, et une correction évidente n'a pas besoin d'être une décision |
| `.claude/rules/build-test-dev-commands.md` *(+14 lignes)* | *« Une règle neuve se teste avant d'être vérifiée à la main »* — le test d'abord, casser la ligne et compter les tests qui échouent, dire **qui** s'en aperçoit, et *« mesuré »* n'est jamais une réponse à *« qu'est-ce qui tient cette règle ? »* |

**Ce sont les deux leçons de cette relecture devenues des règles du projet**, et elles valent plus que la story : la première sort du constat 19, la seconde des six lignes cassables des deux premières passes. Les deux citent la 3.17 et les trois stories qui l'ont précédée.

⚠️ **Et ça ne périme aucune de mes mesures.** Vérifié : **aucun fichier de `packages/`, `scripts/`, `Docs/` ni `implementation-artifacts/` n'a été touché après le début de cette passe** — le plus récent est daté de `11:06:18`, et la passe a commencé à `11:34`. Le code, les tests, la story et le compte rendu que j'ai mesurés sont exactement ceux qui sont sur le disque.

---

*Troisième passe : je n'ai modifié que ce fichier, rien stagé, rien commité. Dix-huit lignes cassées dans trois copies hors du dépôt, chaque fichier restauré par copie depuis le dépôt. Les deux fichiers de règles ci-dessus ont changé **de leur fait et non du mien** ; tout le reste de l'arbre est rendu tel quel. Seul `coverage/`, ignoré par git, a été réécrit par `npm run coverage`. Les parties jouées et les scripts de mesure vivent hors du dépôt, dans `/tmp/claude-1000/-home-ravayak-projects-card-game/1e3898f8-4bec-44db-85d9-d37a20be240e/scratchpad/p3/`.*
