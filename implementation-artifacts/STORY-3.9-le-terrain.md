# STORY 3.9 · Le terrain

## Statut : ✅ **DONE** — le 2026-10-09, **les deux relectures closes**

*Ouverte et codée le 2026-10-08. Relue le même jour : 2 bloquants, 5 majeurs, 6 mineurs, **tous traités le 2026-10-09** — `REVIEW-STORY-3.9.md`.*

**Ce que la relecture a montré de faux dans cette story, et qui est corrigé :**

- elle faisait un critère de fin du test *« détruire le terrain d'un Mur de force avant sa date »* — **ce test n'existait pas**, et le comportement était l'inverse de ce que la story annonçait ;
- son critère *« le mot grille n'apparaît plus nulle part »* n'était pas tenu : il restait dans deux titres de test et quatre lignes de document ;
- et elle disait *« on ne peut y être tué »* là où le moteur ne refusait que le **coup** — un sort qui tue traversait l'abri. L'utilisateur a tranché le 2026-10-09 : **on ne peut pas y être ciblé** non plus.

> ✏️ **Ébauche du 2026-10-03, reprise le 2026-10-08 avec tes décisions.** Rien n'est codé. **Plus rien n'est à trancher** : les sept questions sont arbitrées, et la section 4 est tombée d'elle-même.

## En une phrase

Le terrain devient une matière du jeu : ce qui **arrête les projectiles** se dit explicitement et ne se confond plus avec ce qui **barre le passage**, un terrain peut être **détruit**, et certaines unités **atteignent ce qui s'abrite**.

## D'où vient cette story

De la conception du **Druide blanc**, le 2026-10-03. Trois de ses cartes font pousser des **bois permanents** — *Bois dur*, *Futaie*, et le pouvoir du *Gardien du bosquet* — et un bois **abrite celui qui s'y tient**. Trois constats sont sortis de là :

1. **La forteresse des données d'essai était une grille** : elle barrait le passage sans arrêter les flèches, et un commentaire du moteur présentait ça comme la règle. Le PRD §3.1 dit le contraire — *« une montagne : qui s'y tient n'est pas atteignable à distance ; une forteresse aussi »*.
2. **Des bois en masse donnent un plateau imbattable** pour un adversaire à longue portée : ses tireurs ne voient plus rien, et les pièces du Druide ne sont plus atteignables à distance. **Rien dans le jeu ne répond à ça.**
3. **Le ravin est une bonne idée** *(tranché le 2026-10-03)* : une case qu'on ne traverse pas, mais au-dessus de laquelle les flèches et les sorts à distance passent. Donc **barrer le passage et arrêter les projectiles sont deux choses séparées**, et seuls certains terrains arrêtent les projectiles.

## Ce que le moteur sait déjà — mesuré le 2026-10-03

- `Terrain` porte `blocksMovement` *(personne · tout le monde · l'ennemi, et alors un `owner`)*, `blocksSight`, `moveCost`, `rangeBonus`.
- **`blocksMovement` et `blocksSight` sont déjà indépendants.** Un ravin — barre tout le monde, laisse passer les rayons — s'écrit aujourd'hui, **sans toucher au moteur**.
- **L'abri est déduit** : `coverMask` prend tout terrain dont `blocksSight` vaut vrai. C'est le PRD §3.1, acté le 2026-09-22 : *une case qui arrête les tirs abrite celui qui s'y tient*.
- `board.withoutTerrain(case)` et `board.withTerrain(case, terrain)` existent.
- Le changement `unground` **retire déjà du terrain** — mais **à une date**, au balayage de fin de tour : c'est comme ça que le Mur de force s'en va.
- Une carte pose du terrain avec l'effet `ground`, dont le `Ground` porte `blocksMovement`, `blocksSight`, `moveCost`, `rangeBonus`.
- **La notation écrit déjà tout ça** par ce que le terrain *fait* : `blocks-all`, `blocks-lower`, `blocks-upper`, `blocks-sight`, `cost-2`, `range-up-1`. Un ravin, c'est `blocks-all` **sans** `blocks-sight` ; une forteresse, `blocks-lower blocks-sight`. **Rien à ajouter.**

## Ce qu'on construit

### 1. La forteresse arrête les projectiles, le ravin non

**Il n'y a aucune règle neuve à écrire.** Le moteur sépare déjà les deux propriétés. Ce qui était faux, c'est **une ligne de données d'essai et deux commentaires**.

- `FORTRESS`, dans `packages/engine/src/board/board.test.ts` *(seul endroit du dépôt où elle existe)*, passe à `blocksSight: true`. Un bâtiment de pierre arrête les flèches, et il abrite qui le tient — PRD §3.1.
- **Nouvelles données d'essai : `RAVINE`** — `blocksMovement: BLOCKS_EVERYBODY`, `blocksSight: false`. On ne la traverse pas, les projectiles passent au-dessus, et la question de l'abri ne se pose pas puisque personne n'y tient.
- Les deux commentaires du moteur qui donnent *« une forteresse est une grille, les flèches passent »* comme exemple — dans `board/coverage.ts` et `board/check.ts` — parlent désormais du **ravin**.
- Les tests qui prouvaient qu'un rayon traverse un terrain qui barre le passage sont réécrits **sur le ravin**. **Le comportement du moteur ne change pas** : seul l'exemple qui le nomme change.

### 2. Les six terrains — **arbitré le 2026-10-08**

| Terrain | barre le passage | arrête les projectiles | abrite son occupant | donne |
|---|---|---|---|---|
| **forêt** | personne | **oui** | **oui** | — |
| **montagne** | personne | **oui** | **oui** | **+1 de portée** |
| **forteresse** | l'ennemi | **oui** | **oui** | **on ne peut y être tué, et on ne peut pas y tuer** |
| **ravin** | tout le monde | non | personne n'y tient | — |
| **marais** | personne | non | non | coûte 2 à quitter |
| **colline** | personne | non | non | +1 de portée |

**La montagne et la forêt se distinguent**, et c'est la portée qui les sépare : *« un tireur gagne une case de portée en plus en étant sur la montagne »*. Donc une montagne est une colline qui, en plus, arrête les flèches et abrite.

**Et un tireur sur une montagne tire normalement.** Vérifié dans le moteur le 2026-10-08 : le rayon part de la case **suivante**, la case de départ n'est jamais testée *(`board/coverage.ts`)*. Arrêter les projectiles n'empêche donc pas d'en lancer.

**Il n'y a plus de « sol muré »** *(retiré le 2026-10-08)*. Six terrains, pas sept. Une case qui barre tout le monde **et** arrête les projectiles existe encore, mais ce n'est pas un terrain du plateau : c'est **ce que la carte Mur de force pose**, et elle le pose pour deux prises de main. Ça ne coûte rien de lui retirer son nom, parce qu'**un terrain n'est jamais un nom, c'est un jeu de propriétés** (ADR-05) : la carte écrit `blocksMovement: everybody, blocksSight: true`, et personne n'a besoin d'un mot pour ça.

*(Reste à décider si on garde le nom `WALLED` dans les données d'essai du moteur, où il sert à écrire des tests. Il n'apparaît dans aucune carte et dans aucun document de conception.)*

### 2 bis. La forteresse : un refuge qui coûte tout — **arbitré le 2026-10-08**

> *« protection oui, on ne peut être tué mais on ne peut pas tuer ! »*

Un échange sec : **l'abri total contre la passivité totale**. Deux propriétés neuves sur le terrain, et chacune a déjà la moitié de sa mécanique dans le moteur :

- **on ne peut pas y tuer** — c'est exactement ce que le changement `cannotAct` fait déjà *(les Chaînes de givre)* : ni marcher ni frapper. Il existe, il est testé, il a son refus `unitCannotAct`.
- **on ne peut pas y être tué** — **ça, rien ne le fait aujourd'hui.** C'est la vraie nouveauté de cette story.

**Un héros dans sa forteresse n'est pas en échec, donc il n'est jamais mat** *(tranché le 2026-10-08)*.

> ⚠️ **J'avais écrit le contraire, et c'était incohérent.** J'avais proposé que la protection vaille « contre un coup, mais pas contre la sanction de fin de tour » — donc qu'un héros intouchable puisse être déclaré mat. **Ça ne tient pas** : le mat veut dire *menacé et nulle part où aller*, et une case où personne ne peut frapper n'est pas menacée. Ta phrase : *« le héros ne peut pas être attaqué mais il est déclaré mat ? Ce n'est pas cohérent. »*

Donc, et c'est simple à dire : **rien n'atteint la case, donc il n'y a pas d'échec, donc il n'y a ni sanction ni mat.**

**Et la réponse, c'est `raze`** — exactement ce que tu as pointé : *« la forteresse peut être détruite »*. On rase la forteresse, le héros est de nouveau à découvert, et le mat redevient possible. La contre-mesure n'est pas une exception dans la règle du mat : c'est une carte.

**Ce que ça coûte, dit franchement.** Si aucun des deux camps ne sait raser, un héros qui se terre dans sa forteresse **force la nulle** par la règle des 50 tours sans attaque. Donc `raze` cesse d'être une carte de Druide et de Mage rouge : ça devient **une réponse qu'un deck doit avoir**. C'est la même philosophie que la section 4 — *la contre-mesure est un choix de deck, pas une règle de plus à retenir* — mais il faut le savoir avant d'écrire les decks.

**Et les deux moitiés de la forteresse, côté moteur :**

- **on ne peut pas y tuer** → c'est `cannotAct`, qui existe et qui est testé *(les Chaînes de givre)* ;
- **on ne peut pas y être tué** → deux choses, dont une existe. La case ne doit **pas compter dans le contrôle du camp d'en face** : c'est `freed`, le changement du Confesseur, lu là où le contrôle d'un camp se rassemble — donc l'échec, le mat et les cases de fuite en profitent sans connaître la forteresse. Et **le coup lui-même doit être refusé** : ça, rien ne le fait, c'est la vraie nouveauté.

### 2 ter. La règle de la forteresse, en une phrase — **arbitré le 2026-10-08**

> **Dans une forteresse, une unité ne tient ni ne frappe les cases qui la touchent.** Le reste de sa portée marche normalement.

**D'où elle vient.** Ta remarque : *« ça me dérange qu'un archer ne puisse pas tirer d'une forteresse et se défendre. Une unité en corps à corps peut se couvrir, mais si elle veut attaquer elle doit sortir de la forteresse et encaisser éventuellement une attaque. »*

Et un fait du moteur, qui interdisait de dire « elle ne tient aucune case » **et** « un archer peut tirer » — `match/activation.ts` :

```ts
// A unit strikes where it controls (PRD 6.2: the same reach, in the base rules).
const reach = unit.hero === true ? neighbors(action.from) : controlOf(unit, board);
```

**Une unité frappe exactement là où elle tient.** Donc « ne tient rien » voulait dire « ne frappe rien », et aucun archer n'aurait tiré. La règle ci-dessus retire **les cases adjacentes** au lieu de tout, et ça donne exactement ce que tu décris :

| La pièce dans la forteresse | Ce qu'elle tient | Ce qu'elle peut frapper |
|---|---|---|
| **piquier** *(croix 1)* | rien — toute sa portée la touche | rien. **Il doit sortir pour se battre** |
| **archer** *(rayon 4)* | les cases 2, 3 et 4 de son rayon | les mêmes. **Il tire par-dessus le mur** |
| **héros, aujourd'hui** | rien | rien — il ne frappe que ses voisines |
| **héros Chasseur, après la 3.13** | rien *(un héros ne tient jamais rien)* | **au-delà de la première case** : il tire par-dessus le mur |

Trois raisons de la préférer à toute autre :

1. **Elle garde `contrôler = frapper`**, la règle de base du PRD §6.2. La casser pour ce seul cas coûterait cher partout ailleurs.
2. **Le pied du mur est une zone morte pour les deux.** Un rayon venu de l'extérieur s'arrête **avant** un abri, et seule une case voisine l'atteint — sauf que la protection de la forteresse ferme même ça. Personne ne frappe à travers le mur, dans aucun sens.
3. **Elle n'a aucune clause pour le héros**, et elle vieillit bien : la story 3.13 donnera une portée aux héros, et cette phrase-là les laissera tirer sans être retouchée.

### 2 quater. À qui est une forteresse — **arbitré le 2026-10-08**

**Il n'y a pas de carte qui construit une forteresse** *(retirée le 2026-10-08)*. **Deux par plateau, jamais plus**, posées à peu près au hasard à l'installation. *(Donc ma réponse à la question 7 tombe, et `Ground` n'a pas besoin d'un `owner` : une chose de moins à écrire.)*

⚠️ **Ça dépend de la story 3.10**, pas de celle-ci : « à peu près au hasard » demande le tirage au sort avec la graine rangée dans la partie (ADR-18). **La 3.9 livre le terrain ; la 3.10 le place.**

**Une forteresse vide est ouverte aux deux camps. Celui qui y met une unité la conquiert**, et elle se referme sur l'autre. La case se vide, la forteresse se rouvre.

> *« c'est celui qui y place une unité qui la conquiert — comme une fontaine de mana plus tard, ou un autre terrain »*

**Donc « conquérir un terrain » est une idée, pas une règle de forteresse.** C'est la même pour la fontaine de mana *(section 6)*, et sans doute pour ce qui viendra après. On l'écrit une fois.

**Et à qui elle est ne s'écrit nulle part : ça se lit.** Le moteur exige un `owner` dès qu'un terrain barre l'ennemi — mais le remplir à la main voudrait dire le réécrire à chaque fois qu'une pièce entre ou sort, et un terrain qui change tout seul est une seconde vérité sur le plateau. Donc :

- la **position** dit seulement « il y a une forteresse ici » ;
- **les pièces telles qu'elles sont en ce moment** — le plateau calculé à la demande, ADR-15 — disent à qui elle est : **le camp de qui s'y tient**, et personne si elle est vide.

C'est exactement ce que fait déjà une **aura** : le Banneret meurt, le bonus s'en va tout seul, parce que rien n'était écrit sur personne.

### 3. Détruire un terrain

**C'est la réponse qui manque au Druide blanc.** Un effet neuf : il **retire le terrain** d'une case choisie, **tout de suite**. Pas un modificateur à date, pas de retour en arrière.

**L'effet est un seul, et il n'appartient à personne.** Chaque croisement l'habillera à sa façon, comme `summon` se dit « invoquer » ailleurs et « faire pousser » chez le Druide : le **Mage rouge** brûle, le **Druide noir** fait pourrir, et d'autres suivront. Le moteur ne connaît que l'acte ; le nom et le prix sont l'affaire de la carte.

*(Attention : la **Pourriture** du Druide noir, telle qu'elle est écrite aujourd'hui, **pose** du terrain au lieu d'en retirer. Sa carte de destruction reste à écrire.)*

**Comment il s'appelle : `raze`, et l'événement `razed`** *(proposé le 2026-10-08, tu avais laissé le nom à ma charge)*.

« Raser » : mettre une construction ou un relief à plat, et il n'en reste rien. C'est l'acte, en un mot, et il ne se confond avec rien d'autre du glossaire.

**Pourquoi `unground` survit à côté, et ce n'est pas deux mots pour un acte.** Ce sont deux choses différentes, et c'est **quand** qui les sépare :

| | Ce que c'est | Quand le terrain s'en va |
|---|---|---|
| `raze` | un **effet** de carte | **tout de suite**, et pour toujours |
| `unground` | un **changement qui dure** | au **balayage** de fin de tour, à la date écrite dessus |

Le Mur de force se pose et s'en va tout seul : c'est `unground`. Une carte qui brûle une forêt : c'est `raze`.

**Le Mur de force rasé avant sa date : rien ne se passe, et rien ne casse.** Le changement qui devait retirer le terrain ne trouve plus de terrain, donc il ne fait rien et s'en va au balayage comme prévu. *(Ta réponse : « s'il est détruit il est détruit, un point c'est tout ».)* Un test le joue, parce que le moteur **casse la partie** sur un état impossible et qu'il ne doit pas le faire ici.

**L'unité qui se tient dessus reste, et elle perd ce que le terrain lui donnait** — l'abri, la portée, la protection de la forteresse. Rien n'est écrit sur elle : le plateau en vigueur relit le terrain à chaque fois, donc ça marche tout seul.

### 4. Atteindre ce qui s'abrite — **retiré de cette story le 2026-10-08**

**Aucune carte ne le réclame.** L'ébauche en citait deux ; vérifié dans le dépôt, les deux tombent :

**Tir de précision** *(`precision-shot`, Chasseur, 3 vert)* — *« tue une unité à portée 6, en ignorant les obstacles »* — **existe et marche depuis la story 3.8**. Il ne demande rien de neuf, parce que c'est un **sort**, et qu'un sort n'envoie pas de rayon :

```json
{ "what": "unit", "whose": "enemy", "role": "minion",
  "from": "hero", "range": 6, "sight": false }
```

`sight: false` veut dire *« ne demande aucune ligne de vue »*. La carte ne trace rien : elle regarde la distance, et c'est tout. Donc il n'y a **ni abri ni obstacle** à ignorer — il n'y en a jamais eu pour elle.

**L'elfe des bois** n'est qu'une idée, ouverte le 2026-10-03, et **aucune carte ne l'écrit**. Ce dont il aurait besoin est autre chose : une **unité** dont le tir ignore l'abri, donc une propriété qui change sa portée effective. C'est du travail réel, et personne n'en a besoin aujourd'hui.

**Donc on ne l'écrit pas.** Le jour où une carte le demande, elle aura sa story. *(C'est aussi ce qui règle la question que je t'avais posée sur « l'abri seulement ou tous les obstacles » : elle n'avait pas lieu d'être, puisque la carte que je citais ne trace pas de rayon.)*

### 5. Aucune carte ne pose de forteresse — **arbitré le 2026-10-08, et c'est l'inverse de ce que j'avais écrit**

J'avais noté le 2026-10-08 au matin qu'une carte pourrait en poser une, et que `Ground` gagnerait donc un `owner`. **Tu l'as retiré le même jour** : pas de carte de construction, deux forteresses par plateau posées à l'installation.

**Donc `Ground` ne change pas.** Il reste sans `owner`, et aucune carte ne peut écrire `blocksMovement: BLOCKS_ENEMIES` — le validateur de cartes doit le **refuser en le disant**, plutôt que de laisser passer un terrain que le moteur refusera plus tard en cassant la partie.

### 6. Ce qui n'est pas dans cette story, mais que le terrain devra porter

**La fontaine de mana** *(demandée le 2026-10-08)* : un terrain **qu'on acquiert en posant une unité dessus**, et qui donne **+1 cristal par tour** à celui qui le tient.

**Ce n'est pas du même ordre que les sept autres.** Les sept disent ce qu'une case fait à qui s'y tient ou à ce qui la traverse — du mouvement, des rayons, de la portée. La fontaine touche **l'économie**, et elle introduit une notion que le terrain n'a pas : **un terrain qu'on possède**. Trois choses à écrire pour elle, dont aucune n'existe :

- un terrain **donne quelque chose à son camp**, pas seulement à son occupant ;
- il faut **le tenir** pour le recevoir — donc le terrain retient à qui il est, et ça change au fil de la partie ;
- le gain entre dans ce qu'un camp gagne au début de son tour, là où aujourd'hui seules les **pièces** donnent *(`Unit.gives.crystalsIfHeroStayed`)*.

**Donc elle attend sa propre story**, et je la propose comme **3.12** — après le déclencheur (3.10) et après l'armure et l'effet de zone (3.11). Ce qui est acté aujourd'hui, c'est que **le terrain n'est pas une liste fermée** : les sept de la table ci-dessus sont ceux du PRD, et rien dans le moteur n'empêche d'en ajouter — un terrain est un jeu de propriétés, jamais un nom (ADR-05).

## Les pièges de cette story

- **Le terrain est la seule chose permanente du jeu.** Tout le reste meurt à une date. C'est l'identité du Druide blanc — « ce qui pousse tient » — et c'est précisément pour ça que la destruction doit exister.
- **`coverMask` est recalculé pour chaque plateau.** Détruire un terrain doit passer par `withoutTerrain`, jamais par une retouche d'un masque déjà construit.
- **Ne pas confondre les deux abris.** Un **corps** arrête le rayon et **sa case est atteinte** — on tire *sur* l'obstacle. Un **terrain** qui arrête le rayon n'est **pas atteint** : le rayon s'arrête avant. C'est la seule exception du moteur, et c'est tout l'intérêt de l'abri.
- **La notation doit relire ce qu'elle écrit.** Un ravin écrit `blocks-all` seul ; si la relecture lui remet `blocks-sight` par défaut, le ravin devient un mur et aucun test ne le dira.

## Les tests

**Les six terrains, un par un** — chacun joué sur un vrai plateau, pas déduit d'une table *(« sept » jusqu'au 2026-10-09 : le sol muré a été retiré de la liste et le compte n'avait pas suivi)* :

| Le terrain | Ce que le test prouve |
|---|---|
| **ravin** | une flèche le traverse, personne n'y marche |
| **forêt** | le rayon s'arrête **avant** elle ; son occupant n'est frappé que d'une case **voisine** ; on y marche |
| **montagne** | la forêt, **plus** un tireur qui atteint une case de plus en s'y tenant |
| **colline** | +1 de portée, mais la flèche passe et l'occupant est atteint de loin — ce qui la distingue de la montagne |
| **forteresse, vide** | **les deux camps y entrent** |
| **forteresse, occupée** | elle se referme sur l'autre camp, et se rouvre dès que la case se vide |
| **forteresse** | son occupant **ne peut pas être frappé**, même d'une case voisine |
| **forteresse, un piquier dedans** | il ne tient rien et ne frappe rien : **il doit sortir** |
| **forteresse, un archer dedans** | il ne tient ni ne frappe sa première case, **mais tire sur les suivantes** |
| **marais** | il coûte 2 à **quitter** |

**La forteresse et le mat** — le point le plus important de la story :

| Le test | Ce qu'il prouve |
|---|---|
| un héros dans sa forteresse | **il n'est pas en échec, donc il ne meurt pas** — rien n'atteint la case, donc ni sanction ni mat *(corrigé le 2026-10-09 : ces deux lignes disaient l'inverse, et c'est la raison pour laquelle j'ai d'abord codé la mauvaise règle)* |
| la même position, le sol rasé | **il est mat** — c'est la carte qui répond, pas une exception dans la règle |
| le héros d'en face à côté de la forteresse | son coup est **refusé** |
| l'occupant de la forteresse qui essaie de frapper | **refusé**, et par le refus que le moteur a déjà |

**Détruire :**

| Le test | Ce qu'il prouve |
|---|---|
| raser un bois | ce qu'il cachait redevient atteignable **dans le même tour** |
| raser le terrain d'un Mur de force **avant sa date** | la partie **ne casse pas**, et le balayage ne fait rien |
| raser une case où une unité se tient | elle reste, et elle perd l'abri et la portée |
| raser une case sans terrain | refusé par le validateur de cartes, ou refusé en jeu — à écrire |

**Et les mesures** : `npm test`, `npm run typecheck`, `npm run typecheck:engine`, `npm run coverage` à 100 % sur `packages/` et `scripts/`, `npm run check-cards` propre.

## Comment on sait que c'est fini

- Les **six terrains** et la forteresse sont prouvés par des tests, un terrain par test.
- **Un piquier en forteresse ne frappe rien ; un archer en forteresse tire** — la règle en une phrase, prouvée dans les deux sens.
- **Une forteresse vide s'ouvre aux deux camps, et se referme sur celui qui n'y est pas** — et à qui elle est n'est **écrit nulle part** : ça se lit sur qui s'y tient.
- **Raser** existe, et les quatre cas de la table des tests passent — dont le Mur de force rasé avant sa date.
- **Un héros dans sa forteresse n'est ni en échec ni mat**, et il le redevient dès qu'on rase la forteresse. C'est le test qui compte le plus de la story.
- La table des six terrains est **recopiée dans `Docs/PRD.md`**, et le mot « grille » n'apparaît plus nulle part.
- `Docs/classes.md` dit, sur le Mur de force, qu'il peut être **rasé** avant sa date.
- Les quatre commandes passent, et `npm run show-board` sait dessiner une forteresse et une montagne.

## Ce qui n'est pas dedans

- **Donner de l'armure, et l'effet de zone.** Tous les deux validés le 2026-10-03, tous les deux réclamés par le kit du Druide blanc — *Écorce*, *Futaie*, *Animation*. **Ce n'est pas du terrain** : proposition d'ouvrir une **3.11** pour les deux *(la 3.10 est le déclencheur)*.
- **La fontaine de mana** — voir la section 6. Proposition de **3.12**. ⚠️ Mais **« conquérir un terrain en y entrant » est écrit ici**, pour la forteresse : la fontaine s'en servira, elle ne le réinventera pas.
- **Poser les deux forteresses au hasard** : c'est la story **3.10**, qui apporte le tirage au sort (ADR-18). La 3.9 livre le terrain, la 3.10 le place.
- **Le pouvoir de base des héros** : story **3.13**, écrite le 2026-10-08 pendant cette discussion. La règle de forteresse est écrite pour marcher avant comme après.
- **Les cartes du Druide blanc** elles-mêmes, et celles du Mage rouge.
- **Les cartes qui détruisent du terrain** : cette story livre l'effet, pas les cartes. ⚠️ **Mais au moins une devra exister avant que la forteresse soit jouable**, sinon un héros qui s'y terre force la nulle.
- **Une unité qui tire dans un abri** — voir la section 4 : aucune carte ne la demande.

## Ce qui dépend de cette story

Le kit du **Druide blanc** en entier — *Bois dur*, *Futaie*, *Animation*, *Gardien du bosquet* — et la réponse rouge qui l'équilibre.
