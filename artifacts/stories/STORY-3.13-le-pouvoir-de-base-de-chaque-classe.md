# STORY 3.13 · Le pouvoir de base de chaque classe

## Statut : ✅ **DONE** — le 2026-10-17, sa relecture close après deux passes

*Écrite le 2026-10-08, pendant la discussion de la story 3.9. **Reprise le 2026-10-15**, quand l'utilisateur a séparé le **trait** du **pouvoir** et nommé les six pouvoirs. **Codée le 2026-10-16, relue deux fois les 2026-10-17** — le chapeau disait encore « Rien n'est codé » sous un statut DONE, relevé à la seconde relecture.*

> ## ⚠️ Le trait n'est pas le pouvoir
>
> | | **Le trait** | **Le pouvoir** |
> |---|---|---|
> | Ce que c'est | un **pouvoir spécial** — il change une règle du jeu pour ce héros-là | ce qu'on joue **quand on sélectionne le héros et qu'on le fait attaquer** |
> | Ce qu'il coûte | **rien** | **une activation**, comme un pas |
>
> **Cette story ne livre que les pouvoirs.** Les traits existent déjà sur le papier *(deux sur six sont codés)* et ne bougent pas. Le détail de chaque classe est dans [`Docs/classes/`](../../Docs/classes/README.md), un fichier par classe depuis le 2026-10-15.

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

### ✅ Ce que l'utilisateur a tranché le 2026-10-15 : **un héros tient exactement ce que son pouvoir atteint**

**Comme un roi aux échecs.** Les cases que son pouvoir peut frapper sont celles où le héros d'en face ne peut pas mettre les pieds. Ni plus, ni moins.

| | Avant | Après |
|---|---|---|
| un héros **sans** forme écrite | tient **rien** · frappe ses voisines | tient et frappe **ce que sa classe donne** |
| un héros **avec** une forme écrite dans la notation | tient sa forme · frappe ses voisines | **sa classe gagne** ; la forme écrite est un héritage qu'on ignore |

> ⛔ **La première version de cette story proposait l'inverse** — *« un héros ne tient jamais rien »* — et s'appuyait sur le PRD §5, acté le 2026-09-19 : *« il ne porte pas de portée et ne contrôle rien, deux héros peuvent se tenir côte à côte »*.
>
> **Cette ligne a été prise quand un héros n'avait aucun pouvoir** et ne frappait que ses voisines. Lui donner ses huit cases aurait alors rendu impossible qu'un héros en tue un autre — donc aurait supprimé une des cinq fins de partie. **Ce n'est plus vrai** : chaque classe frappe désormais à distance, donc deux héros s'atteignent sans jamais se toucher.
>
> *(Et j'avais présenté cette lecture comme non négociable. C'était faux : c'était une décision de jeu, elle appartient à l'utilisateur, et elle a changé.)*

**Trois conséquences, et elles portent le reste de la story :**

1. **Deux héros ne se collent plus** — sauf le **Guerrier**, qui charge. Sa charge, inutile jusqu'ici, devient sa raison d'être.
2. **Le Prêtre et le Druide ne tuent personne**, donc ils n'achèvent aucun héros : ils gagnent par le mat. ✅ Et ils peuvent **viser un héros** avec leur pouvoir *(tranché le 2026-10-15)* — un héros endormi ou immobilisé **et** en échec meurt à la fin de son tour.
3. **La portée d'un pouvoir est devenue un chiffre d'équilibrage**, parce qu'elle dit deux choses à la fois : jusqu'où il frappe, et combien de cases il ferme.

> ✅ **Et la géométrie équilibre toute seule, sans règle à écrire** *(mesuré le 2026-10-15)*. **Une étoile est symétrique** : si B est sur un des huit rayons de A, alors A est sur un des huit rayons de B. Donc **aucun héros à étoile ne peut en frapper un autre sans se mettre à sa portée** — c'est un duel, et c'est le risque que l'utilisateur voulait : *« je veux que chaque héros puisse se tuer en prenant le risque de jouer sa pièce »*.
>
> **Le Chasseur casse la symétrie** — son rayon de 4 dépasse l'étoile de 2 d'un Mage, donc il tire sans être atteint. **Son contrepoids** : il ne tient que 4 cases, les moins du jeu, et on vient se coller à lui par les sept autres directions.


## Ce qu'on construit

### 1. La classe porte le pouvoir de base

`classes/` tient déjà les **crochets** d'une classe — des questions que le moteur pose sur le **pas** du héros, et que sa classe répond *(`endsOnControlled` pour le Guerrier, `swapsWithFriend` pour le Voleur)*. Le pouvoir de base se range au même endroit, et c'est la bonne place : **le moteur ne teste jamais le nom d'une classe.**

Donc une classe dit **ce que son héros atteint** — une forme, une portée, et s'il faut une orientation. Le reste du moteur ne change pas : frapper coûte une activation, personne ne bouge en tuant, l'armure encaisse, et un minion ne peut toujours pas frapper un héros.

### 2. Les six pouvoirs — **leur nature est donnée, leur forme reste à trancher**

**Ce que fait chaque pouvoir est tranché** *(par l'utilisateur, le 2026-10-15)*. Ce qui reste, c'est **la géométrie** : quelles cases, et jusqu'où.

| Classe | Son pouvoir | Ce qu'il atteint — **donc ce qu'il tient** |
|---|---|---|
| **Guerrier** | il **balaie** : un coup sur **deux** de ses 8 voisines, qu'il choisit. Un coup ordinaire, donc **l'armure encaisse** — une pièce sans armure meurt, une pièce avec armure perd un jeton | **8** |
| **Chasseur** | il **tire à l'arc** — un rayon droit qu'il **oriente**, et tourner coûte une activation | **4** |
| **Mage** | il **lance un projectile magique** — une étoile, et **il n'a rien à viser** | **16** |
| **Prêtre** | il **endort** — un `mez` : la pièce ne marche plus, ne frappe plus, **et ne tient plus rien** | **8** |
| **Druide** | il **immobilise** — un `root` : la pièce ne marche plus, **mais tient toujours ses cases** | **16** |
| **Voleur** | il **empoisonne** **une** créature : elle meurt **à son prochain tour**, et **le poison perce l'armure** | ⏳ portée à trancher |

**Tous tranchés par l'utilisateur, les 2026-10-08 et 2026-10-15.** Ne reste que la portée du Voleur.

> ### Le coup du Guerrier, dans les mots de l'utilisateur — 2026-10-15
>
> > « précision: le guerrier inflige des dégats à 2 créatures en meme temps (si elles ont de l'armure, leur armure va sauter d'un point de base. **il faudra prévoir que le guerrier ou une classe puisse faire plus d'impact**…) »
>
> **C'est pour ça que l'action porte une liste et pas une seconde case.** Deux aujourd'hui, et le nombre vient de la classe : une classe qui en toucherait trois ne demanderait aucune reprise du moteur.
>
> *(Cette phrase ne vivait que dans un commentaire de `match/action.ts`, où personne ne pouvait la retrouver. Déplacée ici le 2026-10-17, sur demande de l'utilisateur, à la relecture.)*

> ⚠️ **L'ordre du Prêtre et du Druide est une règle.** Endormir est **plus fort** qu'immobiliser — l'un ferme les cases de la pièce, l'autre les lui laisse —, donc le Prêtre a la **plus courte** portée. Les deux chiffres ont bougé le 2026-10-15, le jour où la portée est devenue aussi ce que le héros tient : le Druide de 24 à 16, le Prêtre de 16 à 8.

> **Ce qui sépare le Mage du Chasseur, puisque les deux frappent loin** : **le Chasseur doit viser** — son rayon ne couvre qu'une direction, et tourner coûte une activation. **Le Mage, non** : son étoile part dans les huit, et il n'a rien à régler. Donc le Chasseur porte **plus loin** *(4 contre 2)* et le Mage **plus large** *(16 cases contre 4)*.
>
> *(La version du 2026-10-08 donnait `cross:1` au Mage — quatre voisines, « plus court que l'épée du Guerrier ». Elle est tombée le 2026-10-15 : un projectile qui vole moins loin qu'une épée ne se défend pas.)*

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

### 2 quater. ⛔ La charge du Guerrier ne sert aujourd'hui qu'à mourir

*(Trouvé le 2026-10-15, en lisant le moteur pour répondre à une question de l'utilisateur.)*

Son trait dit : *« seul héros qui peut terminer son pas sur une case contrôlée »*, et le crochet ajoute, en toutes lettres, *« he is still in check there »*. Or il y a **une activation par tour**. Donc :

```
il charge  ->  son tour s'arrête  ->  il est en échec  ->  HERO_DIED
```

`end-of-turn.ts:49` est sans appel — en échec à la fin de **son propre** tour, le héros meurt, sans condition. Il ne peut pas charger **et** frapper, donc **il n'existe aucun chemin où la charge serve à quelque chose**, sauf si l'adversaire perd son contrôle entre-temps.

⏳ **À trancher, et deux pistes :** qu'il **survive un tour** sur une case contrôlée, ou que **charger et frapper tiennent dans une seule activation**. ⚠️ La première touche la sanction de fin de tour, qui est le cœur du mat.

**Deux questions transversales qui restent :**

1. ✅ **Le Chasseur oriente son arc** *(tranché le 2026-10-15)*. Tourner coûte une activation, comme pour un tireur ordinaire — l'action `face` existe déjà.
2. ✅ **Oui, un pouvoir peut viser un héros — les six** *(tranché le 2026-10-15)*. Un héros endormi ou immobilisé **et** en échec meurt à la fin de son tour, donc le Prêtre et le Druide ont une voie vers la victoire comme les quatre autres. **Chaque héros peut tuer l'autre en prenant le risque de jouer sa pièce**, et c'est voulu.

   **J'avais recommandé non**, en craignant un mat en un coup gratuit. **La mesure m'a donné tort** : une étoile est **symétrique** — si B est sur un des huit rayons de A, A est sur un des huit rayons de B. Donc le Prêtre doit se mettre **à portée** du héros qu'il endort, et celui-ci le tient en retour. Le risque est dans la géométrie, il n'y a rien à écrire.

   ⚠️ **Le seul vrai déséquilibre restant** : le **Guerrier**, dont la portée est 1 et que personne ne laisse approcher. Sa seule entrée est la **charge** — et la charge le tue *(§2 quater)*. Elle doit donc être réparée, et ce n'est plus facultatif.

### 3. Le PRD change, et c'est une ligne ACTÉE

`Docs/PRD.md` §4.1, acté le 2026-09-19 :

> **ACTÉ** — Le héros peut tuer une unité ennemie **adjacente**, à son tour, et il reste où il est. Ce n'est pas un privilège : **toute unité fait ça, chacune à la portée de sa carte.**

La seconde phrase reste vraie et devient même plus vraie : le héros aussi frappe à sa portée. C'est la première qui se réécrit — **adjacente** devient **à sa portée**, et la portée vient de sa classe, puisqu'un héros n'a pas de carte.

**Et il faut écrire noir sur blanc qu'un héros ne tient aucune case**, ce que le PRD ne dit nulle part — c'est ce silence qui a laissé le moteur en décider tout seul.

## ⛔ Ce que les traits ont ouvert, et qui est parti en 3.17

En reprenant les six classes le 2026-10-15, l'utilisateur a aussi **réécrit deux traits** et précisé les quatre autres. Trois d'entre eux demandent une mécanique qui n'existe pas, **dont une qui touche le calcul du mat** :

| Ce qu'il faut | D'où ça vient |
|---|---|
| les **cases de fuite** ne sont plus les huit voisines | le Mage **se téléporte de 2** — et `escapesOf` le déclarerait mat alors qu'il peut partir |
| un changement qui **tue** à sa date | le Voleur **empoisonne** |
| **changer le camp** d'une pièce | le Prêtre **convertit** |

✅ **La coupe a été validée le 2026-10-15** : tout ça part dans la story **[3.17 — le pas des héros](./STORY-3.17-le-pas-des-heros.md)**, et **celle-ci ne garde que les pouvoirs**. *(La 3.17 s'appelait « les six traits de classe » ; elle a été coupée en deux le 2026-10-17, le reste allant en [3.18](./STORY-3.18-le-poison-l-aura-et-la-foret.md).)*

**Pourquoi la coupe tient** : la 3.13 répare un défaut mesuré, et **elle ne touche ni le mat ni le camp d'une pièce**. La 3.17, elle, ouvre `escapesOf`, qui est le code le plus sensible du projet. Les mélanger aurait fait dépendre une réparation sûre d'un chantier qui ne l'est pas.

⚠️ **Et une carte attend ailleurs** : le **Double** du Mage *(`Docs/classes/mage.md`)*, qui remplace le Clignotement. Il demande qu'une pièce **mente sur ce qu'elle est**, donc une position vue d'un camp — c'est la story **[3.14](./STORY-3.14-les-objets-caches.md)**, et il est la deuxième carte à en dépendre.

## Les pièges de cette story

- **Le mat se lit sur le contrôle, et le contrôle change.** Si un héros se met à tenir des cases, l'échec, les cases de fuite, l'acculé et le mat changent tous en même temps. ⛔ **Ce piège disait au départ « le contrôle ne doit pas changer » et demandait un test qui échoue si un héros se met à tenir quelque chose** — c'est la première version de la story. Depuis l'arbitrage du 2026-10-15, **un héros tient ce que son pouvoir atteint**, et le test à écrire est l'inverse : la grille de chaque classe, mesurée.
- **`heroDied` doit rester atteignable.** Deux héros voisins, l'un frappe l'autre : c'est une des cinq fins de partie, et elle est testée. Elle doit le rester.
- **Un héros ne peut toujours pas être frappé par un minion** — `heroIsNotATarget`. Donner une portée au héros ne doit rien changer à ça.
- **La notation écrit déjà une forme sur un héros**, et elle continuera : `e1:archer@lower/ray:4:n/hero:hunter` se relit. Mais cette forme **ne doit plus rien tenir**, et c'est précisément le défaut à refermer. Un test de l'aller-retour ne suffira pas : il faut un test du **contrôle**.
- **Deux sources pour la portée d'un héros.** Sa classe la donne ; une forme écrite dans la notation la donne aussi. **Laquelle gagne ?** Je propose : la classe, toujours — et la forme écrite sur un héros devient un héritage qu'on ignore. À trancher.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| **ce que tient un héros de chaque classe** | les six grilles, écrites en clair — et **la forme écrite dans la notation ne change rien** |
| chaque classe frappe ce qu'elle doit | six tests, un par classe, sur un vrai plateau |
| un héros Chasseur tue à **quatre** cases | et **pas à cinq** |
| un héros Chasseur tourne son arc | une activation, et il frappe dans la nouvelle direction |
| un héros Mage ne touche rien **hors de ses huit rayons** | une case plus proche mais en dehors lui échappe |
| un héros Prêtre **endort** à **une** case dans les huit directions | la pièce ne marche plus, ne frappe plus, **et ne tient plus rien** |
| un héros Druide **immobilise** à **deux** cases | la pièce ne marche plus, **mais tient toujours ses cases** |
| **la différence entre les deux** | la même pièce, immobilisée puis endormie : elle ferme des cases dans un cas, pas dans l'autre |
| **un héros Druide ne peut pas tuer le héros d'en face** | il gagne par le mat, jamais par un coup |
| **deux héros voisins** | celui qui a le trait tue l'autre, et la partie finit sur `heroDied` |
| **un minion ne frappe pas un héros** | `heroIsNotATarget`, inchangé |
| **le mat ne change pas** | les positions de mat du PRD §4 et des stories 2.x donnent **exactement** le même résultat qu'avant |
| une forteresse *(story 3.9)* | un héros Chasseur y tire par-dessus le mur, un héros Guerrier n'y frappe rien |

⛔ **Quatre lignes de cette table portaient les chiffres du 2026-10-08** — « le Chasseur tue à deux cases », « le Mage ne tue pas en diagonale », « le Prêtre endort à deux cases », « le Druide immobilise à trois » — et contredisaient la table du §2 de cette même story. Corrigées le 2026-10-17, à la relecture.

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

Les six pouvoirs sont arbitrés et écrits dans [`Docs/classes/`](../../Docs/classes/README.md), un fichier par classe, le §4.1 du PRD est réécrit, un test écrit en clair **ce que tient un héros de chaque classe**, et échoue si un chiffre bouge — huit, seize, quatre, et rien pour le Voleur —, **aucun test de mat existant n'a changé de résultat**, et `npm run show-board control` sur un héros de chaque classe montre la grille que sa classe annonce.

⛔ **Cette ligne disait l'inverse** — *« montre une grille vide »* — et c'était le reste de la première version de la story, celle où un héros ne tenait rien. Corrigée le 2026-10-16.

Et le mot **`snare` n'apparaît nulle part** pour le Druide ni pour le Prêtre : il est pris par la carte du Chasseur.

## Ce qui n'est pas dedans

- **Les six traits de classe** — stories [3.17](./STORY-3.17-le-pas-des-heros.md) et [3.18](./STORY-3.18-le-poison-l-aura-et-la-foret.md), coupées d'ici le 2026-10-15. Y compris la **charge** du Guerrier, qui doit emmener son coup.
- **Le poison du Voleur.** Son pouvoir est tranché — il empoisonne une voisine, elle meurt au tour d'après, l'armure n'y peut rien — mais **la mort à retardement est une mécanique neuve**, donc elle part en 3.17 avec les autres. ⚠️ **Tant qu'elle n'est pas là, le Voleur n'a pas de pouvoir jouable**, et il est hors MVP de toute façon.
- **Les sorts des classes** : ils se jouent avec des cristaux, le pouvoir de base avec une activation. Deux choses séparées.
- **Le Guerrier et le Voleur en entier** : leurs kits sont hors MVP *([`warrior.md`](../../Docs/classes/warrior.md), [`thief.md`](../../Docs/classes/thief.md))*. Seul leur pouvoir de base entre ici, parce qu'un héros sans pouvoir ne peut pas jouer.

## Ce dont elle dépend, et ce qui dépend d'elle

- **Elle ne dépend de rien** : les crochets de classe existent depuis la story 2.5.
- **La story 3.9 ne l'attend pas.** Sa règle de forteresse — *« dans une forteresse, une unité ne tient ni ne frappe les cases qui la touchent »* — marche avant comme après : aujourd'hui un héros ne frappe que ses voisines, donc il ne frappe pas d'une forteresse ; demain un héros Chasseur tirera par-dessus le mur. **Rien à réécrire.**
