# STORY 3.9 · Le terrain

## Statut : ⏳ **À VALIDER**

> ✏️ **Première ébauche, écrite le 2026-10-03** pour ne pas perdre une discussion de conception. **La story 3.8 passe avant celle-ci.** Rien n'est codé, et ce document est à reprendre : plusieurs points sont encore marqués « à trancher ».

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

### 2. Quels terrains arrêtent les projectiles — **à trancher**

La liste n'existe nulle part aujourd'hui. Proposition, à arbitrer ligne par ligne :

| Terrain | barre le passage | arrête les projectiles | abrite son occupant | donne |
|---|---|---|---|---|
| **sol muré** | tout le monde | **oui** | personne n'y tient | — |
| **forêt** | personne | **oui** | **oui** | — |
| **forteresse** | l'ennemi | **oui** | **oui** | à trancher *(PRD §12 laisse la question ouverte)* |
| **montagne** | personne | **oui** | **oui** | — |
| **ravin** | tout le monde | non | personne n'y tient | — |
| **marais** | personne | non | non | coûte 2 à quitter |
| **colline** | personne | non | non | +1 de portée |

Deux questions dans cette table :

- **la montagne et le sol muré se distinguent-ils ?** La montagne laisse passer, le sol muré non — donc oui, mais alors la montagne est exactement une forêt. Faut-il les deux ?
- **la forteresse donne-t-elle quelque chose à son occupant ?** Le PRD §12 la garde en question ouverte — *« de la portée ? une protection contre les tirs ? »*.

### 3. Détruire un terrain

**C'est la réponse qui manque au Druide blanc.** Un effet neuf : il **retire le terrain** d'une case choisie, **tout de suite**. Pas un modificateur à date, pas de retour en arrière.

**L'effet est un seul, et il n'appartient à personne.** Chaque croisement l'habillera à sa façon, comme `summon` se dit « invoquer » ailleurs et « faire pousser » chez le Druide : le **Mage rouge** brûle, le **Druide noir** fait pourrir, et d'autres suivront. Le moteur ne connaît que l'acte ; le nom et le prix sont l'affaire de la carte.

*(Attention : la **Pourriture** du Druide noir, telle qu'elle est écrite aujourd'hui, **pose** du terrain au lieu d'en retirer. Sa carte de destruction reste à écrire.)*

Trois choses à trancher :

- **comment il s'appelle.** `unground` existe déjà comme **changement** à date. Deux mots pour un même acte serait un piège, un seul mot pour deux durées en serait un autre.
- **ce qui arrive au Mur de force détruit avant sa date.** Le modificateur qui devait le retirer ne trouvera plus de terrain. **Ça ne doit pas casser la partie.**
- **ce qui arrive à l'unité qui se tient dessus.** Elle reste, et elle perd l'abri — à confirmer.

### 4. Atteindre ce qui s'abrite

Une propriété d'unité : elle **atteint ce qui est dans un abri**. Deux cartes la réclament déjà :

- **Tir de précision** *(Chasseur vert, 3)* — « tue une unité à portée 6, **en ignorant les obstacles** » ;
- **l'elfe des bois**, l'idée ouverte le 2026-10-03 : certaines créatures voient dans les bois.

C'est une **propriété de la pièce, pas une règle du terrain** : la contre-mesure reste un choix de deck, et personne n'a de règle de plus à retenir.

À trancher : **ignore-t-elle l'abri seulement** — le rayon s'arrête toujours sur un corps — **ou tous les obstacles** ? Les deux cartes ne demandent peut-être pas la même chose.

### 5. Une carte ne peut pas poser de forteresse

`Ground` — ce qu'une carte pose — n'a **pas de `owner`**, alors que `Terrain` en exige un dès que `blocksMovement` vaut « l'ennemi ». **Donc aucune carte ne peut poser une forteresse aujourd'hui.** À corriger seulement si une carte doit le faire ; sinon, à écrire comme une limite assumée.

## Les pièges de cette story

- **Le terrain est la seule chose permanente du jeu.** Tout le reste meurt à une date. C'est l'identité du Druide blanc — « ce qui pousse tient » — et c'est précisément pour ça que la destruction doit exister.
- **`coverMask` est recalculé pour chaque plateau.** Détruire un terrain doit passer par `withoutTerrain`, jamais par une retouche d'un masque déjà construit.
- **Ne pas confondre les deux abris.** Un **corps** arrête le rayon et **sa case est atteinte** — on tire *sur* l'obstacle. Un **terrain** qui arrête le rayon n'est **pas atteint** : le rayon s'arrête avant. C'est la seule exception du moteur, et c'est tout l'intérêt de l'abri.
- **La notation doit relire ce qu'elle écrit.** Un ravin écrit `blocks-all` seul ; si la relecture lui remet `blocks-sight` par défaut, le ravin devient un mur et aucun test ne le dira.

## Les tests

- **le ravin** : une flèche le traverse, personne n'y marche ;
- **la forteresse** : le rayon s'arrête **avant** elle, son occupant n'est frappé que d'une case voisine, et son propre camp y entre ;
- **détruire un bois** : ce qu'il cachait redevient atteignable **dans le même tour** ;
- **détruire le terrain d'un Mur de force avant sa date** : la partie ne casse pas ;
- **une unité qui ignore les abris** tue dans un bois, à distance ;
- `npm test`, `npm run typecheck`, `npm run typecheck:engine`, `npm run coverage` à 100 % sur `packages/` et `scripts/`, `npm run check-cards` propre.

## Comment on sait que c'est fini

Les cinq points ci-dessus sont écrits et prouvés par des tests, la table de la section 2 est arbitrée et recopiée dans `Docs/PRD.md`, le mot « grille » n'apparaît plus nulle part, et les quatre commandes passent.

## Ce qui n'est pas dedans

- **Donner de l'armure, et l'effet de zone.** Tous les deux validés le 2026-10-03, tous les deux réclamés par le kit du Druide blanc — *Écorce*, *Futaie*, *Animation*. **Ce n'est pas du terrain** : proposition d'ouvrir une **3.11** pour les deux *(la 3.10 est le déclencheur)*.
- **Les cartes du Druide blanc** elles-mêmes, et celles du Mage rouge.
- **Les cartes qui détruisent du terrain** : cette story livre l'effet, pas les cartes.

## Ce qui dépend de cette story

Le kit du **Druide blanc** en entier — *Bois dur*, *Futaie*, *Animation*, *Gardien du bosquet* — et la réponse rouge qui l'équilibre.
