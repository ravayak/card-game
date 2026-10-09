# STORY 3.13 · Le pouvoir de base de chaque classe

## Statut : ⏳ **À VALIDER**

*Écrite le 2026-10-08, pendant la discussion de la story 3.9. Rien n'est codé. **Six décisions t'appartiennent** — une par classe.*

## En une phrase

Un héros ne frappe plus « ce qui le touche » : il frappe **ce que sa classe lui donne**. Le Chasseur tire à l'arc, le Mage lance un sort de base, le Guerrier frappe au corps à corps — une activation, comme tout le monde.

## D'où vient cette story

De ta remarque du 2026-10-08, à propos de la forteresse :

> Si c'est un archer, il peut lancer des flèches par exemple donc oui il pourra. Chaque héros dispose d'un **pouvoir de base** en plus des sorts qu'il peut activer avec de la mana via des cartes.

Et de ce que j'ai trouvé en le vérifiant : **le moteur se contredit déjà.**

## Le défaut que cette story répare — mesuré le 2026-10-08

Un héros Chasseur en `d4`, à qui on écrit un rayon de 4 vers le nord. Voilà ce qu'il **tient** :

```
     a  b  c  d  e  f  g  h
 8   .  .  .  ×  u  .  .  .
 7   .  .  .  ×  .  .  .  .
 6   .  .  .  ×  .  .  .  .
 5   .  .  .  ×  .  .  .  .
 4   .  .  .  ⊙  .  .  .  .
```

*(Relevé avec `npm run show-board control d4 "d4:archer@lower/ray:4:n/hero:hunter e8:mage@upper/move-1/hero:mage"`.)*

**Il tient quatre cases.** Et voilà ce qu'il peut frapper — `match/activation.ts` :

```ts
// A unit strikes where it controls (PRD 6.2: the same reach, in the base
// rules). The hero carries no reach: he strikes what stands next to him.
const reach = unit.hero === true ? neighbors(action.from) : controlOf(unit, board);
```

**Ses quatre voisines, et rien d'autre.** Donc un héros-archer **ferme aujourd'hui quatre cases qu'il est incapable d'atteindre**. C'est un mensonge du plateau : le héros d'en face ne peut pas y mettre les pieds, alors que rien ne l'y menace.

Deux façons de lever la contradiction, et **elles ne se valent pas du tout.**

### Pourquoi « le héros frappe où il tient » serait un désastre

C'est la solution qui vient d'abord à l'esprit : retirer la ligne qui écrase sa portée, et laisser `contrôler = frapper` comme pour n'importe quelle pièce.

**Elle tue le duel des héros.** Contrôler une case veut dire une seule chose : *le héros d'en face ne peut pas y mettre les pieds* — c'est écrit en tête de `board/control.ts`, et c'est la seule chose qui mate. Donc si un héros Guerrier tient ses huit voisines :

- le héros d'en face **ne peut jamais devenir son voisin** ;
- donc il ne peut jamais le frapper ;
- donc `heroDied` — *« frappé par l'autre héros »*, une des cinq fins de partie — **devient impossible**.

Et ça s'étend : deux héros ne pourraient plus jamais se tenir côte à côte, quelle que soit leur classe.

### Ce que je propose : un héros ne tient jamais rien, et frappe ce que sa classe lui donne

| | Aujourd'hui | Après |
|---|---|---|
| un héros **sans** forme écrite | tient **rien** · frappe ses voisines | tient **rien** · frappe ce que sa classe donne |
| un héros **avec** une forme écrite | tient sa forme · frappe ses voisines | tient **rien** · frappe ce que sa classe donne |

**« Un héros ne tient aucune case » n'est pas une invention : c'est déjà la règle de fait.** Un héros sans forme — tous ceux des parties jouées jusqu'ici — ne tient rien. Le défaut est l'autre cas, celui où une forme écrite se met à peser sur le plateau.

Ce que ça achète :

- **le chapitre du mat ne bouge pas d'une ligne.** Le contrôle reste l'affaire des minions, et c'est ce que le PRD §4 décrit de bout en bout ;
- **le duel des héros survit** : deux héros peuvent se tenir côte à côte, et celui qui a le trait frappe ;
- **la portée du héros devient un vrai choix de classe**, lisible, et bornée par ce qu'on lui écrit.

## Ce qu'on construit

### 1. La classe porte le pouvoir de base

`classes/` tient déjà les **crochets** d'une classe — des questions que le moteur pose sur le **pas** du héros, et que sa classe répond *(`endsOnControlled` pour le Guerrier, `swapsWithFriend` pour le Voleur)*. Le pouvoir de base se range au même endroit, et c'est la bonne place : **le moteur ne teste jamais le nom d'une classe.**

Donc une classe dit **ce que son héros atteint** — une forme, une portée, et s'il faut une orientation. Le reste du moteur ne change pas : frapper coûte une activation, personne ne bouge en tuant, l'armure encaisse, et un minion ne peut toujours pas frapper un héros.

### 2. Les six pouvoirs — **à trancher, un par classe**

Ce que je propose, et la raison. **Chaque ligne est à arbitrer.**

| Classe | Son identité | Ce que je propose | Pourquoi |
|---|---|---|---|
| **Guerrier** | *tenir* | **ses 8 voisines** — `star:1` | C'est ce que fait un héros aujourd'hui. Le Guerrier garde la règle actuelle, et c'est lui qui tient le corps à corps |
| **Chasseur** | *tuer de loin ce qui s'approche* | **un rayon droit de 2, orientable** — `ray:2`, et il peut le tourner | Son identité est la distance. **2 et non 4** : un héros qui frappe à 4 cases tue un minion qui s'avance sans jamais s'exposer, et la partie se fige. Tourner coûte une activation, comme pour un tireur |
| **Mage** | *changer les pièces de place* | **ses 4 voisines en croix** — `cross:1` | Un sort de base, plus court que l'épée du Guerrier : il n'est pas là pour frapper, il est là pour déplacer. Les diagonales lui manquent, et ça se sent |
| **Voleur** | *contourner* | **ses 4 diagonales** | Le complément exact du Mage, et ça dit « il ne vient jamais en face ». Il frappe où personne ne l'attend |
| **Prêtre** | *ramener* | **il ne tue pas : il endort — un `mez`** — à `star:2`, **16 cases** | *« on va mez un adversaire avec le prêtre, mais de loin, 16 cases au lieu de 8 »* **(tranché le 2026-10-08)**. Endormir est le plus fort des deux, donc c'est lui qui a la portée la plus courte |
| **Druide** | *faire pousser* | **il ne tue pas : il immobilise — un `snare`** — à `star:3`, **24 cases** | *« pour le druide il lui faut une distance encore plus lointaine que le prêtre, car l'effet est moins fort »* **(tranché le 2026-10-08)**. Faire pousser, c'est retenir : des racines immobilisent, elles n'endorment pas |

**Immobiliser n'est pas endormir, et c'est le contrôle qui les sépare** *(écrit au glossaire le 2026-10-08)* :

| | Ce que la pièce ne peut plus faire | Tient-elle ses cases ? | Force |
|---|---|---|---|
| **snare** — le Druide | **marcher**, et rien d'autre | **oui** — elle gêne encore | le moins fort |
| **mez** — le Prêtre | marcher **et** frapper | **non** — elle ne ferme plus rien | le plus fort |

**Donc l'échange est juste** : le Prêtre obtient le plus fort des deux à la plus courte portée, le Druide le plus faible à la plus longue.

**Les deux formes, mesurées le 2026-10-08** avec `npm run show-board coverage d4 <forme> …` :

```
   Prêtre — star:2, 16 cases        Druide — star:3, 24 cases
 7   .  .  .  .  .  .  .  .       7   ×  .  .  ×  .  .  ×  .
 6   .  ×  .  ×  .  ×  .  .       6   .  ×  .  ×  .  ×  .  .
 5   .  .  ×  ×  ×  .  .  .       5   .  .  ×  ×  ×  .  .  .
 4   .  ×  ×  ⊙  ×  ×  .  .       4   ×  ×  ×  ⊙  ×  ×  ×  .
 3   .  .  ×  ×  ×  .  .  .       3   .  .  ×  ×  ×  .  .  .
 2   .  ×  .  ×  .  ×  .  .       2   .  ×  .  ×  .  ×  .  .
 1   .  .  .  .  .  .  .  .       1   ×  .  .  ×  .  .  ×  .
```

### 2 bis. Ce que le moteur sait faire des deux, et ce qui manque

| Ce dont on a besoin | Ce que le moteur en dit |
|---|---|
| **mez** *(le Prêtre)* | `cannotAct` **et** `controlsNothing`, posés ensemble. **Les deux existent et sont testés** |
| **snare** *(le Druide)* | **rien**. `cannotAct` retire aussi le coup, donc il est trop fort. Il faut **un changement qui ne retire que le pas** |

Donc cette story livre **un changement neuf** : *ne peut pas marcher*. C'est le seul morceau de moteur que les six pouvoirs demandent.

### 2 bis. Deux héros qui ne tuent pas — ce que ça entraîne

⚠️ **Le Druide et le Prêtre ne peuvent pas tuer avec leur pouvoir de base.** Donc, pour ces deux classes, **un héros ne peut jamais tuer le héros d'en face**. `heroDied` par un coup leur est fermé : ils gagnent **par le mat**, ou par la sanction de fin de tour qu'ils provoquent.

Ce n'est pas un défaut — c'est l'identité des deux classes, et le mat reste la voie principale du jeu. Mais il faut le savoir : **deux des six héros n'ont aucun moyen direct d'achever l'autre.**

### 2 ter. ⚠️ Le mot `snare` est déjà pris, et il faudra en trouver un autre

| Le mot | Ce qu'il désigne déjà |
|---|---|
| `snare` | **la carte du Chasseur** — elle tue le premier minion ennemi qui entre sur une case de son camp |
| `trap` | **un objet de case** qui paralyse — PRD §3.1, pas encore écrit |

Le français dit « snare » pour l'effet ; l'anglais du code ne peut pas, puisqu'une carte le porte. **Le changement neuf a donc besoin de son nom** — quelque chose comme *« ne peut pas marcher »* — et il le prendra à l'écriture de la story.

**Et « 1 tour » se lit comme pour les Chaînes de givre** : une **prise de main**, ton tour et celui d'en face *(ACTÉ le 2026-09-26 : « 2 tours » en vaut deux)*.

**Deux questions transversales qui restent :**

1. **Le Chasseur doit-il orienter son arc ?** Un rayon demande une direction. S'il l'oriente, il a une action de plus à jouer *(`face`, qui existe)* ; s'il ne l'oriente pas, il faut lui donner une forme sans direction — une croix, une étoile — et il perd ce qui le distingue.
2. **Le Druide et le Prêtre paralysent-ils un héros ?** Un héros paralysé ne peut pas fuir, donc il meurt à la fin de son tour s'il est en échec : **ce serait une carte de mat en un coup**. Je recommande **non** — comme `heroIsNotATarget` ferme déjà le coup d'un minion sur un héros.

### 3. Le PRD change, et c'est une ligne ACTÉE

`Docs/PRD.md` §4.1, acté le 2026-09-19 :

> **ACTÉ** — Le héros peut tuer une unité ennemie **adjacente**, à son tour, et il reste où il est. Ce n'est pas un privilège : **toute unité fait ça, chacune à la portée de sa carte.**

La seconde phrase reste vraie et devient même plus vraie : le héros aussi frappe à sa portée. C'est la première qui se réécrit — **adjacente** devient **à sa portée**, et la portée vient de sa classe, puisqu'un héros n'a pas de carte.

**Et il faut écrire noir sur blanc qu'un héros ne tient aucune case**, ce que le PRD ne dit nulle part — c'est ce silence qui a laissé le moteur en décider tout seul.

## Les pièges de cette story

- **Le mat se lit sur le contrôle, et le contrôle ne doit pas changer.** Si un héros se met à tenir des cases, l'échec, les cases de fuite, l'acculé et le mat changent tous en même temps, et aucune mesure du PRD §4 ne tient plus. **Un test doit épingler qu'un héros ne tient rien**, quelle que soit la forme qu'on lui écrit.
- **`heroDied` doit rester atteignable.** Deux héros voisins, l'un frappe l'autre : c'est une des cinq fins de partie, et elle est testée. Elle doit le rester.
- **Un héros ne peut toujours pas être frappé par un minion** — `heroIsNotATarget`. Donner une portée au héros ne doit rien changer à ça.
- **La notation écrit déjà une forme sur un héros**, et elle continuera : `e1:archer@lower/ray:4:n/hero:hunter` se relit. Mais cette forme **ne doit plus rien tenir**, et c'est précisément le défaut à refermer. Un test de l'aller-retour ne suffira pas : il faut un test du **contrôle**.
- **Deux sources pour la portée d'un héros.** Sa classe la donne ; une forme écrite dans la notation la donne aussi. **Laquelle gagne ?** Je propose : la classe, toujours — et la forme écrite sur un héros devient un héritage qu'on ignore. À trancher.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| **un héros ne tient aucune case** | pour les six classes, et **même avec une forme écrite** dans la notation |
| chaque classe frappe ce qu'elle doit | six tests, un par classe, sur un vrai plateau |
| un héros Chasseur tue à deux cases | et **pas à trois** |
| un héros Chasseur tourne son arc | une activation, et il frappe dans la nouvelle direction |
| un héros Mage ne tue pas en diagonale | ce que le Guerrier fait, lui |
| un héros Prêtre **endort** à deux cases dans les huit directions | la pièce ne marche plus, ne frappe plus, **et ne tient plus rien** |
| un héros Druide **immobilise** à trois cases | la pièce ne marche plus, **mais tient toujours ses cases** |
| **la différence entre les deux** | la même pièce, immobilisée puis endormie : elle ferme des cases dans un cas, pas dans l'autre |
| **un héros Druide ne peut pas tuer le héros d'en face** | il gagne par le mat, jamais par un coup |
| **deux héros voisins** | celui qui a le trait tue l'autre, et la partie finit sur `heroDied` |
| **un minion ne frappe pas un héros** | `heroIsNotATarget`, inchangé |
| **le mat ne change pas** | les positions de mat du PRD §4 et des stories 2.x donnent **exactement** le même résultat qu'avant |
| une forteresse *(story 3.9)* | un héros Chasseur y tire par-dessus le mur, un héros Guerrier n'y frappe rien |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

Les six pouvoirs sont arbitrés et écrits dans `Docs/classes.md`, le §4.1 du PRD est réécrit, un test épingle qu'un héros ne tient aucune case, **aucun test de mat existant n'a changé de résultat**, et `npm run show-board control` sur un héros de chaque classe montre une grille vide.

Et le mot **« snare » n'apparaît nulle part** pour le Druide ni pour le Prêtre : c'est `cannotAct`.

## Ce qui n'est pas dedans

- **Les traits de classe** — ils existent déjà et ne bougent pas. Cette story ajoute un pouvoir **à côté** du trait, elle ne le touche pas.
- **Les sorts des classes** : ils se jouent avec des cristaux, le pouvoir de base avec une activation. Deux choses séparées.
- **Le Guerrier et le Voleur en entier** : leurs kits sont hors MVP *(`Docs/classes.md`)*. Seul leur pouvoir de base entre ici, parce qu'un héros sans pouvoir ne peut pas jouer.

## Ce dont elle dépend, et ce qui dépend d'elle

- **Elle ne dépend de rien** : les crochets de classe existent depuis la story 2.5.
- **La story 3.9 ne l'attend pas.** Sa règle de forteresse — *« dans une forteresse, une unité ne tient ni ne frappe les cases qui la touchent »* — marche avant comme après : aujourd'hui un héros ne frappe que ses voisines, donc il ne frappe pas d'une forteresse ; demain un héros Chasseur tirera par-dessus le mur. **Rien à réécrire.**
