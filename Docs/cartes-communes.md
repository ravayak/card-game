# Les cartes communes

> La liste **vivante** des **cartes communes** : les seules cartes que toutes les classes partagent, achetées avec le **stock de cristaux gris** de l'installation (§7.2 du [PRD](PRD.md)). Elles ne se piochent jamais.
> Les **règles** vivent dans le [PRD](PRD.md) ; ce document ne contient que du **contenu ajustable**. À terme, il devient la définition des cartes en données (une carte = un objet JSON).
> Statut de chaque famille indiqué en tête de section. **PROPOSITION** = non validé, sujet à coupe.

---

## Barème de prix

**Un prix, en cristaux, de 1 à 10** *(PRD §6.3, acté le 2026-09-20)*. Le même chiffre sert aux deux moments : acheter la carte à l'installation avec le stock de cristaux gris, ou la jouer plus tard depuis sa main en cristaux de n'importe quelle couleur. **Deux prix pour une carte n'avaient pas de sens** — c'était l'ancienne échelle en points *(alignement du 2026-09-22 : la colonne « en main » de ce document **était** déjà ce prix en cristaux ; les points, qui allaient de 12 à 48, ont disparu)*.

Quatre paliers de référence : **terrain 2** · **troupe 2-3** · **spécialiste 3-4** · **pièce maîtresse 5 et plus**.

Pour **classer** les cartes entre elles, la formule reste l'outil : `2 × (cases contrôlées) + 2 × (portée max) + 3 × (déplacement) + effets − faiblesses`. Elle donne un rang, pas un prix ; le prix est le palier où ce rang tombe. Elle n'est pas une vérité, c'est une discipline : elle oblige à justifier chaque carte. Détail et raisonnement : PRD §6.3.

**Stock d'installation : 18 cristaux gris pour commencer** *(ACTÉ le 2026-09-20, à ajuster)*, disponibles au seul tour d'installation et perdus ensuite. Ce qui n'est pas dépensé achète **l'initiative** : le camp qui garde le plus ouvre la partie.

> ✅ **Fait le 2026-09-22 — les prix sont alignés sur les cristaux.** Une seule colonne **Coût**, de 1 à 10, pour l'achat comme pour la main. **Plafond d'unités sur le plateau, héros compris : *non fixé* — voir [PRD §6](PRD.md#6-les-unités).**

> ⚠️ **Ce fichier porte les cartes communes** *(anciennement « set commun »)*. C'est le **seul** pool partagé par toutes les classes. Il donne du **volume** — des corps, du blocage, du retrait simple — et **jamais d'identité** : pas de résurrection, pas de sacrifice, pas de croissance. Ces verbes appartiennent aux couleurs et n'en sortent pas (PRD §7.1, ADR-17).
>
> Il ne se pioche **jamais** : il s'achète à l'installation, en une fois.

> **Le nom français est une traduction, pas la donnée.** Chaque carte porte son **`id` anglais** à côté de son nom : c'est lui qui partira en JSON à l'Epic 3, et lui seul est stable. « Archer » et « Tour de guet » vivront dans un fichier de traduction ([règle de langue](../.claude/rules/language.md)). **Une carte ajoutée ici sans son `id` est incomplète.**

**Comment ces cartes entrent en jeu.** Les cristaux gris **achètent les cartes**, pas des unités déjà posées. Au tour d'installation, le joueur dépense son stock, obtient ses cartes, puis **pose celles qu'il veut** dans son camp — c'est son armée de départ. **Celles qu'il ne pose pas restent en main** et sont jouables à tout moment.

Poser à l'installation est **gratuit**. Jouer une carte gardée en main coûte **son prix en cristaux**, de **n'importe quelle couleur**, et l'unité arrive **inerte**. L'arbitrage : s'engager tout de suite gratuitement, ou garder de la souplesse et la payer plus tard.

Les cartes communes **ne se pioche jamais** : il s'achète. Seules les cartes de classe, qui portent une couleur, se piochent.

---

> **Un nom de carte doit dire ce que la carte fait.** S'il faut réexpliquer le nom, il est raté.

## Rappel de vocabulaire

**Contrôler une case = le héros adverse ne peut pas y mettre les pieds.** C'est le seul effet du contrôle sur un héros, et c'est uniquement ça qui mate. Un minion adverse, lui, peut entrer sur une case contrôlée — il y mourra simplement au tour suivant (PRD §4.1).

---

## Vocabulaire des formes de portée

Toute portée est **bloquée au premier obstacle**. Portée maximale : 4 cases (6 pour les pièces immobiles).

```
  RAYON DROIT                CÔNE                    CROIX COURTE
  1 direction, portée 4      3 dir. avant, portée 2  4 directions, portée 2

    .  .  ×  .  .              .  .  .  .  .            .  .  ×  .  .
    .  .  ×  .  .              .  ×  ×  ×  .            .  .  ×  .  .
    .  .  ×  .  .              .  ×  ×  ×  .            ×  ×  S  ×  ×
    .  .  ×  .  .              .  .  S  .  .            .  .  ×  .  .
    .  .  S  .  .              .  .  .  .  .            .  .  ×  .  .

    4 cases, très loin        6 cases, tout près       8 cases, tout autour
```

Deux formes supplémentaires en usage : **mêlée orthogonale** (les 4 cases voisines) et **mêlée large** (les 8 cases voisines).

Rappel structurant (PRD §4.1) : les rayons sont **directionnels**, donc tout tireur a des **angles morts**. On ne prend jamais un tireur de face, on le prend par le flanc — c'est ce qui donne son rôle à la mêlée.

---

## Famille 1 — Les tireurs · **PROPOSITION**

Ce sont eux qui matent. Leurs formes définissent le vocabulaire dont tout le reste hérite.

| Carte · `id` | Forme | Contrôle | Portée | Dépl. | Coût | Faiblesse structurelle |
|---|---|---|---|---|---|---|
| **Archer** `archer` | rayon droit | 4 | 4 | 1 | **3** | Angles morts totaux. Un corps interposé annule tout son travail. Pivoter coûte une activation |
| **Frondeur** `slinger` | 2 rayons diagonaux avant | 6 | 3 | 1 | **3** | **Aucune case orthogonale** : incapable de verrouiller une colonne. Il ne ferme que les coins |
| **Arquebusier** `arquebusier` | cône | 6 | 2 | 2 | **3** | Portée courte : il doit s'avancer pour servir, donc il s'expose. C'est le tireur d'assaut |
| **Sentinelle** `sentinel` | croix courte | 8 | 2 | **0** | **3** | **Immobile toute la partie.** Aucun angle mort, mais elle ne poursuivra jamais personne : elle tient un point, c'est tout |


**Écartée pour l'instant — à rétablir d'un mot :** la **Tourelle** (rayon droit, portée 6, immobile, **4**). Doublon fonctionnel avec l'Archer, dont elle n'est qu'une version immobile et plus longue. Conservée ici pour mémoire.

**Notes de conception**

> ### Tourner un tireur est une action, et elle coûte le tour — ACTÉ le 2026-09-29
>
> Un tireur tient **quatre cases sur une seule ligne**, et il y a **huit lignes** possibles au départ de sa case. Un archer sur d4 tourné vers le nord tient d5 d6 d7 d8 ; le même archer tourné vers l'est tient e4 f4 g4 h4. Le choix de la ligne est donc tout son intérêt.
>
> Le joueur le choisit **deux fois** :
>
> 1. **quand il pose la carte** — au tour zéro comme depuis sa main, il dit dans quelle direction elle tire. Sans direction, la carte est refusée ;
> 2. **plus tard, autant de fois qu'il veut** — il clique son tireur et donne une nouvelle direction. Cela coûte **une activation**, donc, à une activation par tour, **le tour entier** : ce tour-là il ne marche pas et il n'attaque pas.
>
> C'est le levier de réglage que le [PRD §12](PRD.md) désigne : si le mat tombe trop vite, on rend ce changement plus cher, on ne ralentit pas les déplacements. Les pièces dont la forme ne lit aucune direction — le Piquier, le Hallebardier, l'Escorte, le Pavois, la Sentinelle — n'ont rien à tourner, et le leur demander est refusé.

- Le **Frondeur** est le complément exact du Piquier : celui-ci contrôle les 4 orthogonales, celui-là les diagonales. Ensemble ils ferment les 8 cases autour d'un héros — séparément, jamais.
- La **Sentinelle** est l'exception assumée au principe de l'angle mort : elle n'en a pas. Acceptable uniquement parce qu'elle est immobile et de portée 2 — on ne la flanque pas, on passe à côté. Elle guette un point, elle ne chasse personne.
- **Propriété voulue :** tous les tireurs coûtent **3**. Sur un stock de **18 cristaux gris**, on peut s'en offrir quatre — mais il resterait 6 cristaux pour toute la troupe, et une armée de tireurs sans corps se fait flanquer. En pratique on en prend **deux**. Ce qui mate est donc structurellement rare.

---

## Famille 2 — La garde, les corps · **PROPOSITION**

Ils ne contrôlent presque rien : ils **prennent de la place**. Ils arrêtent les rayons, protègent les flancs des tireurs, et ferment les cases au contact.

| Carte · `id` | Forme | Contrôle | Portée | Dépl. | Coût | Faiblesse structurelle |
|---|---|---|---|---|---|---|
| **Éclaireur** `scout` | mêlée orthogonale | 4 | 1 | **4** | **2** | **Ne contrôle rien le tour où il s'est déplacé.** Il doit se poster pour exister |
| **Pavois** `pavise` | — | **0** | — | 1 | **2** | Ne tue jamais, ne contrôle rien. **Armure 3** *(ACTÉ le 2026-09-27)* : il encaisse trois coups avant de mourir, de la mêlée **comme d'un tir** |
| **Piquier** `pikeman` | mêlée orthogonale | 4 | 1 | 2 | **2** | Aucune diagonale : il ne ferme jamais un coin. L'étalon du barème |
| **Escorte** `escort` | mêlée large | 8 | 1 | **1** | **3** | Son corps ferme une case de fuite du héros — **sauf quand il est en échec** : là, elle s'écarte et il prend sa place |
| **Hallebardier** `halberdier` | mêlée large | 8 | 1 | 1 | **3** | Lent. Le vrai fermeur de cases, mais il n'attrape personne |

**Notes de conception**

- Le **Pavois** est le corps le plus dur à retirer du plateau : **3 d'armure**, et il ne rend jamais un coup. Dégager la ligne qu'il bloque coûte quatre attaques à l'adversaire — quatre tours, s'il n'a que de la troupe ordinaire, puisqu'un tour n'offre qu'une action. C'est la protection naturelle de ses propres tireurs. Il garde sa faiblesse : il ferme quand même les cases de fuite de son héros.
- Le **Limier** a été renommé **Éclaireur** (nom déjà employé dans la partie type du PRD).
- **Comment l'Escorte se déplace** *(ACTÉ le 2026-09-28)*. Elle **marche d'une case, comme le héros**, et **c'est le joueur qui la déplace** — jamais le moteur. Elle a donc deux façons d'avancer :
  1. **Toute seule**, comme n'importe quelle unité : une case, pour l'action du tour. Elle **frappe** aussi normalement — c'est une garde, son corps et ses 8 cases de contrôle sont tout son intérêt.
  2. **Avec son héros, gratuitement**, quand il marche : le joueur **peut** l'emmener sans dépenser l'action du tour, et **c'est lui qui la place**, sur une case **à côté du héros arrivé**. Il n'y est pas obligé ; s'il ne le fait pas, elle prend du retard et le rattrapera par ses propres pas.
  La case où il la met doit être **libre** : aucune unité dessus — ennemie comme amie — et aucun sol qui la barre. Une case **contrôlée** reste ouverte, comme pour n'importe quel minion *(PRD §4.1)* : l'Escorte peut s'y mettre, elle y mourra. Si aucune case à côté du héros n'est libre, elle ne peut pas suivre.
  Elle **ne suit jamais** une téléportation *(le Clignotement du Mage)* ni un échange de place *(le trait du Voleur)* : dans ces deux cas le héros part sans elle.
- **Elle s'écarte quand le héros fuit** *(ACTÉ le 2026-09-28)*. **Quand il est en échec**, il peut prendre la case de son Escorte : elle prend la sienne, et donc le coup qui le visait — il achète un tour avec le corps de sa garde. Trois conséquences :
  1. **Hors échec, elle ne s'écarte pas.** Son corps ferme sa case comme n'importe quel corps, et c'est ce qui garde la carte à double tranchant.
  2. **Si l'ennemi tient aussi la case de l'Escorte**, ce n'est pas une sortie : la règle générale ne change pas, un héros ne va jamais sur une case tenue. L'adversaire qui veut mater doit donc fermer une case de plus.
  3. **Le moteur ne prononce plus le mat** tant qu'une Escorte est à côté du héros sur une case libre — et il ne dit plus « acculé » non plus, puisque le coup qui viendrait ouvrirait justement cette case. **Deux exceptions**, et elles viennent d'ailleurs : un héros **embourbé** qui ne peut pas payer la sortie de sa case reste mat *(PRD §8.2)*, et un héros **gelé** par les Chaînes de givre aussi — s'écarter est un déplacement, et il ne peut pas se déplacer.
  Elle est **déplacée, pas activée** : elle garde son propre pas pour le tour. Et elle s'écarte même **inerte** ou **gelée** — on ne lui demande pas d'agir, on la pousse.
- L'**Escorte** est à double tranchant par construction : elle bloque les rayons qui visent le héros, mais son corps ferme une de ses cases de fuite **tant que rien ne le menace**. Dès qu'il est en échec, elle s'écarte — le bunker n'est donc jamais une cage, mais chaque sortie coûte le corps d'une garde.
- L'**Éclaireur** applique la règle « vitesse et contrôle sont antagonistes » (PRD §6.3) sous sa forme la plus littérale : il prend une position avant l'adversaire, il ne se bat pas.
- **Propriété voulue :** la troupe coûte **2 à 3**, les tireurs **3**. **Les corps sont bon marché, le contrôle est cher** — l'écart est plus serré qu'avant l'alignement sur les cristaux, et c'est à surveiller en jouant : si un tireur ne coûte qu'un cristal de plus qu'un piquier, l'armée de tireurs redevient tentante.

---

## Famille 3 — La cour · **PROPOSITION**

Chaque carte de cour touche **une seule** des six ressources du jeu : les cristaux, les activations, les cartes en main, le contrôle des cases, la mobilité, la survie.

> **La cour ne se bat pas.** Presque aucune de ces cartes ne contrôle ni ne tue. Ce sont des fardeaux qu'il faut escorter — acheter une carte de cour, c'est aussi acheter la garde qui la protège. C'est ce qui les équilibre.

| Carte · `id` | Ressource | Dépl. | Effet | Coût |
|---|---|---|---|---|
| **Fou du Roi** `jester` | cristaux | **1** | +1 cristal à chaque tour où le héros ne s'est pas déplacé. **Les deux cristaux du tour prennent la même couleur** *(ACTÉ le 2026-09-27 — PRD §8.1 : une consécration par tour, jamais deux)*. **Tout déplacement compte, subi comme voulu** *(ACTÉ le 2026-09-27)* : marcher, mais aussi être poussé, téléporté ou échangé de place par une carte — la tienne ou celle d'en face. Ce qui est regardé est **tout ce qui s'est passé depuis le début de ton tour précédent**, ton tour et celui d'en face : l'adversaire peut donc te couper ce cristal en te poussant. La première prise de main de la partie compte comme un tour sans déplacement | **2** |
| **Chambellan** `chamberlain` | cartes | **1** | **Une fois par tour, gratuitement : tu peux refuser la carte que tu viens de piocher.** Elle est **retirée**, et tu en pioches une autre à la place — ta main garde sa taille, et tu as creusé ton paquet d'une carte. **Le tour s'arrête à la pioche** pour te poser la question *(ACTÉ le 2026-09-29 : la carte refusée était « remise sous le paquet », elle est maintenant retirée)* | **2** |
| **Confesseur** `confessor` | contrôle *(défensif)* | **1** | Une fois par tour, **annule le contrôle ennemi sur une case voisine** de son choix : son héros peut de nouveau y aller, et il y est tranquille. Ça tient **jusqu'à la fin du tour d'en face**, parce que c'est là que le mat se lit. **Le contrôle ami n'est pas touché** — il n'a jamais barré son propre héros —, donc le héros adverse ne peut toujours pas y entrer *(ACTÉ le 2026-09-30)* | **3** |
| **Banneret** `banneret` | mobilité *(aura)* | **1** | Les unités amies adjacentes gagnent **+1 déplacement** | **3** |
| **Héraut** `herald` | activations | **1** | Une fois par tour, **offre une activation** à une unité amie voisine — elle peut agir même si elle a déjà marché. **C'est le joueur qui désigne laquelle** ; le Héraut ne peut pas se servir lui-même *(ACTÉ le 2026-09-30 : une case n'est pas sa propre voisine)* | **4** |
| **Cavalier** `rider` | mobilité | **3** | **Se déplace de 3 cases en ligne droite, dans une direction**, et **saute par-dessus ce qui se trouve en chemin** — un corps, un sol muré. Mêlée large à l'arrivée *(ACTÉ le 2026-09-27)* | **4** |
| **Reine** `queen` | contrôle *(offensif)* | **1** | ⛔ **effet invalidé le 2026-09-26 — à refaire.** Elle disait : *8 directions, portée 3, 24 cases contrôlées, elle ne tue pas*. Une pièce qui ne tue pas n'a pas paru jouable à l'usage ; un nouveau pouvoir est à trouver | **7** |

> ### ⛔ L'effet de la Reine est invalidé — 2026-09-26
>
> *« Elle contrôle 24 cases et elle ne tue pas »* est **écarté par l'utilisateur** : une pièce qui ne tue jamais n'est pas jouable de son point de vue. Le **nom**, le **prix** *(7 cristaux, près de la moitié du stock)* et l'**intention** — la pièce maîtresse, celle autour de laquelle on construit son armée — restent. **Son pouvoir est à réécrire**, et c'est une décision de conception, pas de code.
>
> Ce qui suit décrit l'effet écarté. Conservé pour mémoire, parce que l'analyse des trous dans sa zone reste vraie de n'importe quelle pièce à longue portée.

**La Reine, en détail *(effet écarté)*.** Elle contrôle les 8 directions sur 3 cases :

```
    ×  .  .  ×  .  .  ×
    .  ×  .  ×  .  ×  .
    .  .  ×  ×  ×  .  .
    ×  ×  ×  R  ×  ×  ×      24 cases — plus d'un tiers du plateau
    .  .  ×  ×  ×  .  .
    .  ×  .  ×  .  ×  .
    ×  .  .  ×  .  .  ×
```

Là où elle se tient, le roi adverse ne s'approche pas. Mais **elle contrôle des lignes, pas une surface** : sa zone est pleine de trous, toutes les cases hors de ses huit rayons restent libres. Vérifié : même collé à elle, un héros garde deux cases de fuite. **Elle ne mate jamais seule** — elle prépare le mat, quelqu'un d'autre le porte.

Ses contres : chaque rayon se bloque avec **un seul corps** ; elle ne tue rien ; n'importe quelle mêlée la tue en un coup. À **7 cristaux sur les 18** du stock, l'acheter, c'est **construire toute son armée autour d'elle** — il reste 11 cristaux, soit quatre corps et rien d'autre. C'est un choix stratégique entier.

> ### Les trois pouvoirs se déclenchent gratuitement, une fois par tour — ACTÉ le 2026-09-30
>
> Le Héraut, le Chambellan et le Confesseur ne coûtent **ni cristal ni activation** quand on les déclenche : ce qui les borne est **une fois par tour**, et ça compte par **pièce** — deux Hérauts donnent deux actions.
>
> **Une pièce qui vient d'arriver peut s'en servir tout de suite.** L'inertie interdit de marcher et de frapper le tour où l'on arrive, pas d'agir. Une carte qui devra attendre le dira sur sa carte ; aucune des trois n'en a besoin.

> ### La cour avance d'une case, et ne tient aucune case — ACTÉ le 2026-09-29
>
> Le document ne l'écrivait nulle part, et la story 3.6 en avait besoin pour écrire les cartes. Toutes les cartes de cour **avancent d'une case par tour** et **ne contrôlent aucune case**, à la seule exception du **Cavalier**, dont la règle était déjà écrite : 3 cases en ligne droite, et mêlée large à l'arrivée.
>
> C'est ce que le reste de la section disait déjà autrement : *« La cour ne se bat pas »*, *« ce sont des fardeaux qu'il faut escorter »*. Une pièce qui ne tient rien et qui avance d'une case ne se défend pas toute seule — acheter une carte de cour, c'est acheter la garde qui va avec.

**Notes de conception**

- Le **Fou du Roi** mord dans le cœur du jeu : être traqué coûte aussi son économie. Le joueur acculé perd du terrain *et* des cristaux — l'écart se creuse au lieu de se combler, donc les parties se décident.
- Le **Héraut** est la carte la plus dangereuse du set, et il l'est devenu bien davantage le 2026-09-26 : avec **une seule activation par tour**, il ne donne plus la moitié d'un tour de plus, il **double le tour**. Son prix est passé de 3 à **4 cristaux** ce jour-là, et il reste le premier à surveiller. Cher, et contraint d'être **adjacent** à l'unité qu'il commande, donc de voyager au front sans défense. **À surveiller en priorité dès les premières vraies parties.**
- Le **Confesseur** n'est **pas un bouclier** : il ne rend pas le héros résistant, il lui **rend une case où aller**. Sur cette case-là, et pendant deux prises de main seulement, le héros n'est pas en échec — c'est tout l'intérêt de la carte, une case n'étant une sortie que si l'on peut y rester. Partout ailleurs il reste aussi fragile qu'avant, et le héros adverse peut toujours le tuer au contact. Rappel du principe (PRD §6.4) : *on ne protège jamais le héros, on lui ouvre de l'espace.* Il est le seul anti-mat des cartes communes. Sans lui, seules les classes à téléportation seraient viables face à un adversaire qui sait fermer les cases.
- **Écarté :** l'idée d'une carte « information » (révéler la main adverse). Dans un jeu où toute la menace est visible sur le plateau, elle n'a presque aucune valeur.

**Principe transversal issu de cette famille :**

> **Les cartes communes ne résout jamais la tension centrale du jeu.** « Mes gardes me protègent et m'emprisonnent » est le dilemme fondateur : il reste entier pour tout le monde. Ce sont les **classes** qui offrent chacune sa façon de s'en sortir, et c'est de là qu'elles tirent leur valeur. Aucune carte grise ne doit proposer une version bon marché du trait signature d'une classe.

---

## Famille 4 — Le terrain · **PROPOSITION**

Des cartes qui ne sont pas des créatures. Un terrain peut **coûter** plus qu'une case nue, **arrêter les rayons**, **donner** quelque chose à son occupant *(de la portée : à qui tire ou lance des sorts seulement, et contre ses cases voisines — 4.9)*, ou **barrer le passage** — et ce dernier blocage peut être asymétrique, laissant passer un camp et pas l'autre.

> **Le terrain ne contrôle rien, donc il ne peut jamais mater.** C'est la seule famille sûre par construction.

> **Une règle de terrain doit se déduire de l'objet.** Si l'on doit inventer une exception pour l'équilibrer, c'est que l'objet est mal choisi.

| Carte · `id` | Coût | Ce que c'est |
|---|---|---|
| **Tour de guet** `watchtower` | **2** | Une plateforme. Elle donne **+2 de portée** à qui **tire ou lance des sorts** — rien à un frappeur *(4.9)* — et **retire les cases voisines** à son occupant : de là-haut on ne frappe pas ce qui est à ses pieds. N'occupe rien, ne bloque rien |
| **Bélier** `ram` | **4** | Détruit **une forteresse**, et elle seule. Ne touche ni un bois, ni une montagne, ni un marais |

Trois traits communs à tout le terrain : **ça ne contrôle rien** (donc ça ne mate jamais), **ça ne meurt pas**, et **ça ne compte pas dans le plafond d'unités**. Posable uniquement dans son propre camp.

**Notes de conception**

- La **Tour de guet** est statique : le tireur doit venir à elle, ce qui l'immobilise. Elle échange de la portée contre de la liberté.
- ⚠️ **Et depuis la 4.9, elle n'est bonne que pour un tireur ou un lanceur de sorts** : un frappeur n'y gagne rien, et **y perd tout** — un piquier posé dessus ne tient plus **aucune** case, puisqu'il n'atteignait que ses voisines et qu'elles lui sont retirées *(mesuré)*. C'est la carte que l'utilisateur a prise en main pour trancher cette règle. La phrase que le joueur lit le dit, et un test l'épingle dans les deux langues.
- **Elle se pose aussi sous une pièce déjà là** *(ACTÉ le 2026-09-29)* — glisser la plateforme sous son propre archer est permis. Elle ne barre personne et ne pèse rien : le refuser demanderait une exception qui ne se déduit pas de l'objet, et le principe de cette famille est l'inverse.
- **À concevoir** : un terrain qui **protège** son occupant — une citadelle, une tour. Retenu sur le principe, forme ouverte : de quoi protège-t-il, et à quel prix ([PRD §12](PRD.md)).
- **Le Bélier est la réponse à la forteresse, et il est cher pour ça** *(3.16, prix proposé le 2026-10-12)*. Un héros abrité dans une forteresse n'est ni frappé ni ciblé par un sort **tant qu'il s'y tait** : la réponse est de **détruire le sol sous lui**, donc le Bélier ouvre un mat. ⚠️ **Il y en a une seconde depuis la story 4.9** — attendre qu'il tire ou lance un sort, ce qui le découvre pour un tour —, mais elle dépend de lui, et le Bélier est la seule qui n'en dépende pas. C'est ce qui garde son prix. À **4** il est au niveau du Héraut et du Cavalier, le haut de l'échelle des cartes communes. Il nomme `fortress` et rien d'autre : c'est ce qui l'empêche de servir de carte de dégagement contre les bois du Druide, qui ont leur propre réponse.

> ### ⛔ La Barricade, la Herse et le Sapeur sont supprimés — 2026-09-11
>
> Un terrain qui ferme physiquement une case est **trop fort sur 8 × 8** : il n'y a pas assez de place pour qu'un mur soit une décision plutôt qu'une sentence. Le **Sapeur** part avec eux : son seul pouvoir était d'ériger une Barricade.
>
> **Mais la mécanique reste**, et c'est la différence avec une suppression pure : le blocage **asymétrique** — laisser passer son camp, arrêter l'autre — sera repris par la **forteresse**, à concevoir. Le moteur la garde donc en état de marche.

## Journal des décisions

- **2026-12-10** — **Bastion → Sentinelle** `bastion` → `sentinel`, nom affiché et identifiant. Les mots de l'utilisateur : *« le bastion n'est une créature? un bastion est comme une forteresse!!?? »*, puis *« oui il faut la renommer, ça n'a aucun sens, plutot sentinelle »*. **La faute était un croisement de vocabulaire** : le jeu a une **forteresse**, qui est du terrain, que le moteur tire au sort à l'installation et qu'aucune carte ne construit — et cette carte-ci est une **créature**. « Bastion » annonçait un mur et livrait un corps. C'est le même principe que la ligne du 2026-09-04 ci-dessous, *un nom de carte doit dire ce que la carte fait*, appliqué trois mois plus tard à la carte que cette ligne-là venait justement de nommer. **Le genre change avec le nom** : « la Sentinelle ».

- **2026-09-22** — **Les prix sont alignés sur les cristaux.** Les deux colonnes « prix » *(en points, de 12 à 48)* et « en main » *(en cristaux)* n'en font plus qu'une : **Coût**, de 1 à 10, la même pour acheter à l'installation et pour jouer depuis la main. Les valeurs retenues sont celles de l'ancienne colonne « en main » — elles étaient déjà sur la bonne échelle. Les paliers deviennent : terrain 2 · troupe 2-3 · spécialiste 3-4 · pièce maîtresse 5 et plus ; la Reine passe de 48 points à **7 cristaux**, toujours près de la moitié du stock de 18.

- **2026-09-04** — Création du document. Barème et vocabulaire des portées arrêtés. Familles 1 (tireurs), 2 (corps) et 3 (cour) proposées.
- **2026-09-04** — Renommages : **Sentinelle → Archer**, **Guetteur → Bastion**, **Limier → Éclaireur**. En découle le principe *un nom de carte doit dire ce que la carte fait*. Tourelle écartée (doublon de l'Archer).
- **2026-09-04** — **Dame de compagnie** supprimée. **Reine** revue à la hausse : 8 directions portée 3, 24 cases, 48 points — elle était sous-payée face au Hallebardier.
- **2026-09-04** — Famille 4 (terrain) arrêtée : **Barricade** (mur plein, bloque tout y compris les rayons) et **Herse** (grille : les siens passent, héros compris ; les rayons passent). Rempart et Poterne supprimés — c'étaient ces deux cartes sous d'autres noms. Principe retenu : *une règle de terrain doit se déduire de l'objet*. **En tout : 20 cartes.**
- **2026-09-11** — **Barricade, Herse et Sapeur supprimés.** Un terrain qui ferme physiquement une case est trop fort sur 8 × 8. **En tout : 17 cartes.** Le **blocage asymétrique reste au moteur** : c'est la **forteresse** — citadelle, tour — qui le reprendra, en laissant passer son camp et en donnant quelque chose à qui l'occupe. À concevoir.
- **2026-09-04** — Les points **achètent des cartes**, pas des unités posées. On pose ce qu'on veut à l'installation (gratuit), on garde le reste en main (payé en cristaux plus tard). Les cartes communes ne se pioche pas ; seules les cartes de classe se piochent.
- **2026-09-04** — Le **Pavois** perd l'échange de case avec le héros : doublon avec le trait signature du Voleur. Il devient le corps le plus dur à retirer du plateau *(3 d'armure depuis le 2026-09-27)*. En découle le principe « les cartes communes ne résout jamais la tension centrale du jeu ».
