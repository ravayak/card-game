# Les classes — kits de sorts

> La liste **vivante** des cartes de classe. Les **règles** vivent dans le [PRD](PRD.md), les cartes communes dans [cartes-communes.md](cartes-communes.md).
> Le deck piochable ne contient **que des cartes de classe** : les cartes communes s'achète en cristaux gris à l'installation et ne se pioche jamais (PRD §7.3).
> ## ⛔ Ces kits ne sont pas un chantier ouvert
>
> **Ce sont des illustrations, pas une conception.** Elles servent à une seule chose : prouver que les couleurs sont **exprimables** dans ce jeu — en cases et en activations, sans points de vie — et que le blanc du Prêtre ne ressemble pas au blanc du Druide.
>
> **L'équilibrage et la conception des cartes sont un travail à part entière, et ce n'est pas le moment.** La priorité est que **les mécaniques tournent** : le contrôle, l'échec, le mat, le tour, les cristaux. Tant que le mat n'est pas prouvé amusant, arbitrer entre le Prêtre blanc et le Prêtre noir est du temps dépensé sur du sable.
>
> Rien ici n'est à équilibrer, à chiffrer ni à discuter avant l'Epic 3. *(Cadré le 2026-09-10.)*

> **PROPOSITION** = non validé. Le **premier palier** ne retient que **Chasseur** et **Mage**, sans couleurs et **sans créature de classe** — uniquement des sorts. Le **second palier** ouvre la grille classe × couleur avec **Prêtre** et **Druide** (PRD §13).

> **Le nom français est une traduction, pas la donnée.** Chaque carte porte son **`id` anglais** à côté de son nom : c'est lui qui partira en JSON à l'Epic 3, et lui seul est stable. « Archer » et « Piquier » vivront dans un fichier de traduction ([règle de langue](../.claude/rules/language.md)). **Une carte ajoutée ici sans son `id` est incomplète.**

---

## Une carte de classe appartient à une case classe × couleur

**ADR-17.** Il n'existe pas de pool « blanc » partagé : le blanc du Prêtre et le blanc du Druide sont deux pools **sans une seule carte en commun**. C'est ce qui garantit qu'aucune règle n'a besoin d'interdire quoi que ce soit — deux classes jouant la même couleur ne peuvent pas converger.

| | Blanc — *ne rien perdre* | Noir — *payer avec ce qui est à toi* | Vert — *en avoir plus* |
|---|---|---|---|
| **Prêtre** — *ramener* | remettre en place | reprendre aux morts | — |
| **Druide** — *faire pousser* | ce qui pousse tient | pourrir pour pousser | croître |
| **Chasseur** — *atteindre* | *(couleur à attribuer)* | | |
| **Mage** — *déplacer* | *(couleur à attribuer)* | | |

> **Les kits du Chasseur et du Mage ont été écrits avant les couleurs.** Ils sont **mono-couleur par construction** — six sorts, une seule ligne de coût — mais **quelle** couleur n'est pas décidé, et ce n'est pas un oubli : rien dans leurs six cartes ne tranche entre les trois philosophies. **OUVERT** (PRD §12). Leur coût est donc noté sans couleur ci-dessous, et il en gagnera une le jour où la case sera choisie.

---

## Règles de deck · **OUVERT**

Valeurs de départ : **20 cartes**, **2 exemplaires maximum** par sort. Main de départ et pioche par tour : voir PRD §7.3.

**Un deck est une case, ou deux.** Un deck mono-couleur puise dans un seul pool et accède au haut de sa courbe ; un deck bicolore puise dans deux pools de **la même classe** et plafonne dans les deux (PRD §8.1). Les cartes **bicolores** — un coût dans chaque couleur — n'ont de sens qu'une fois les pools purs stabilisés : elles viennent après.

---

## Deux plafonds que rien ne dépasse

Ces deux-là sont **actés** dans le PRD, et aucune carte de ce fichier ne les franchit — je l'ai vérifié carte par carte :

- **L'armure totale est plafonnée à 2**, toutes sources confondues (PRD §6.2). Au-delà, on empile et les points de vie reviennent par la fenêtre. *Bois dur*, *Symbiose* et *Gardien du bosquet* s'y arrêtent.
- **La portée maximale d'un rayon est de 4 cases** (PRD §4.1) — et ce plafond porte sur ce qu'une **carte imprime**, vérifié au moment de l'installation. *Croissance*, *Saison*, *Ramure*, *Œil du chasseur* et *Pacte* impriment toutes une portée sous le plafond.

  > ⚠️ **Corrigé le 2026-09-27, à l'implémentation de la story 3.2.** Cette ligne disait *« une carte qui donne de la portée ne fait jamais dépasser ce plafond »*. C'est faux dans le moteur, et volontairement : un **bonus** de portée s'ajoute par-dessus, comme le `+1` d'une colline. Un archer à 4 cases, sur une colline, avec l'Œil du chasseur, tire **7 cases** — ce qui est déjà le cas d'un archer sur une colline, qui tire 5. Le plafond borne l'impression d'une carte, pas la somme du terrain et des cartes jouées. **Si ce n'est pas ce que tu veux, c'est une décision de conception à prendre, et le moteur suivra.**

---

## Ce qu'un sort a le droit de faire

> **Un sort peut rediriger ou accélérer ce qui est déjà sur le plateau. Il ne peut pas faire apparaître du contrôle depuis rien.**

C'est la frontière qui protège l'invariant d'anticipation (PRD §7.4). Un archer qu'on fait pivoter était visible, sa portée était connue, son pivot était prévisible : la menace a « marché ». Un tir de barrage qui conjure du contrôle sur du vide, non.

Corollaire pour les cartes cachées : **une carte jouée depuis la main peut coûter du matériel, jamais la partie.** Un piège tue un minion, jamais un héros.

---

## Chasseur — *atteindre* · **PROPOSITION**

**Trait du héros** (PRD §5.1) : **il décroche**. Un **second pas dans le tour, sans activation**, à condition qu'il l'éloigne de toute unité ennemie — la seule exception à « une unité ne se déplace qu'une fois par tour ». *(Rétabli le 2026-09-22, tel qu'il était avant le 19, pour voir ce qu'il donne en jouant.)*

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Retraite** `retreat` | 1 | Ton héros se déplace de 2 cases, **en s'éloignant** de toute unité ennemie |
| **Repousser** `push-back` | 2 | Pousse une unité **ou un héros** d'une case, portée 4. Peut le pousser dans une case contrôlée |
| **Second souffle** `second-wind` | 2 | Un de tes tireurs **pivote et tire gratuitement** — une activation offerte |
| **Piège** `snare` | 2 | Sur une case vide de ton camp. Le premier **minion** ennemi qui y entre meurt. **Ne touche jamais un héros**. *Pour l'instant **visible des deux camps** (ACTÉ le 2026-09-26) — **il devra être caché plus tard**, ce qui demande au moteur de savoir répondre « voilà ce que ce camp voit », qu'il ne sait pas faire aujourd'hui. Le cacher ne changera aucune règle : le PRD l'a déjà désarmé* |
| **Œil du chasseur** `hunters-eye` | 2 | Jusqu'à la fin du tour, un de tes tireurs gagne **+2 de portée**. *Le bonus tombe **après** la lecture du mat (ACTÉ le 2026-09-26) : sans ça, la carte ne pourrait jamais servir à mater* |
| **Tir de précision** `precision-shot` | 3 | Tue une unité à portée 6, **en ignorant les obstacles** |

**Notes de conception**

- **Repousser** est la carte signature. C'est elle qui exécute l'arc stratégique du jeu : acculer le héros adverse au bord, où il n'a plus que 3 cases de fuite au lieu de 8. Elle peut le pousser **dans** les cases déjà fermées — il n'y va pas de son plein gré, ce n'est donc pas le suicide interdit par §4.1 ; il aura son tour entier pour s'en sortir. **Carte à surveiller en priorité.**
- **Second souffle** offre une activation, la ressource la plus rare. Bordé par le fait qu'il ne sert qu'à un tireur déjà posé : il accélère une menace existante, il n'en crée pas.
- **Le Piège** est la seule carte cachée du kit, et il ne tue que des minions. C'est ce qui le rend compatible avec l'anticipation.

---

## Mage — *déplacer* · **PROPOSITION**

**Trait du héros** (PRD §5.1) : il **traverse ses propres murs**.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Dissipation** `dispel` | 2 | Annule le contrôle d'une unité ennemie jusqu'à la fin de ton tour |
| **Mur de force** `force-wall` | 2 | Une case vide adjacente à une de tes unités devient **infranchissable et opaque** pendant **deux prises de main** — ton tour et celui d'en face *(ACTÉ le 2026-09-26 : « 2 tours » se lit ainsi, et pas « deux tours pleins », qui en ferait quatre)* : personne n'y entre, aucun rayon ne la traverse. **Le Mage seul traverse les siens** *(trait de classe, PRD §5.1)*. **Le mur recouvre le terrain, il ne le détruit pas** *(ACTÉ le 2026-09-27)* : posé sur une colline, il s'en va deux prises de main plus tard et la colline est de nouveau là. Une carte qui ne dure pas ne doit pas effacer un élément permanent du plateau |
| **Chaînes de givre** `frost-chains` | 2 | Une unité ennemie ne peut pas être activée au prochain tour adverse. **Elle continue de contrôler ses cases** — ce n'est pas une carte qui ouvre un passage. Mais sur le **héros** adverse, elle est une carte de mat : un héros gelé et en échec ne peut pas partir, donc il est mat *(ACTÉ le 2026-09-27 — PRD §8.2)* |
| **Permutation** `swap` | 3 | Échange les positions de **deux de tes unités**, n'importe où sur le plateau |
| **Foudre** `bolt` | 3 | Tue une unité à portée 4, **sans ligne de vue** |
| **Clignotement** `blink` | 4 | Ton héros se téléporte sur une case **libre et non contrôlée** à 3 cases |

**Notes de conception**

- **Clignotement** est bordé comme l'exige l'invariant n°1 : distance plafonnée, case d'arrivée libre et non contrôlée. On le contre en **couvrant son anneau d'arrivée**. À 4 cristaux pour une seule case de fuite, il ne se joue pas deux fois par partie sans y consacrer son économie.
- **Mur de force** doit être posé **adjacent à une de tes unités** : le mur a donc « marché » jusque-là, il ne surgit pas de nulle part.
- **Chaînes de givre** est la carte à surveiller du kit. Elle ne retire pas une activation, mais elle prive l'adversaire de l'unité qui portait son plan. Dans un jeu à 2 activations, geler la bonne pièce vaut presque un tour.

---

## Contraste des deux kits

Le **Chasseur** agit **sur l'adversaire, à distance** : il pousse, il tue de loin, il piège. Le **Mage** agit **sur le plateau et sur lui-même** : il coupe, il déplace, il annule. Aucun des deux ne se bat au corps à corps — c'est le rôle des cartes communes.

C'est le couple choisi pour le MVP parce qu'il oppose directement les deux moitiés de la mécanique centrale : **l'un ferme les cases, l'autre s'en échappe.**

---

## Prêtre — *ramener* · **PROPOSITION**

**Trait du héros** (PRD §5.1) : quand une de ses unités meurt, **la case reste consacrée jusqu'à son prochain tour**. Ses cartes de retour peuvent y ramener quelqu'un.

C'est ce trait qui porte le verbe, dans les deux couleurs. Ce que la couleur change, c'est **avec quoi il paye**.

### Prêtre blanc — *remettre en place*

Il intervient. Ce qui est à lui le reste, et ce qu'on lui a pris revient.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Onction** `anointing` | 1 blanc | Rend son jeton d'armure à une unité alliée qui l'a dépensé |
| **Relève** `raise` | 2 blanc | Une unité alliée morte **ce tour-ci** revient sur sa case consacrée, **inerte** |
| **Sanctuaire** `sanctuary` | 2 blanc | Jusqu'à ton prochain tour, une case de ton choix **ne peut pas être attaquée** |
| **Rappel** `recall` | 2 blanc | Une de tes unités retourne sur la case qu'elle occupait au **début de ton tour précédent** |
| **Veille** `vigil` | 3 blanc | Choisis une de tes unités : la prochaine fois qu'elle mourrait, **elle survit** et perd cet effet |
| **Résurrection** `resurrection` | 4 blanc | Une unité alliée morte **à n'importe quel moment** revient dans ton camp, **inerte** |

### Prêtre noir — *reprendre aux morts*

Il paye avec ses propres corps, et prend ceux de l'adversaire.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Offrande** `offering` | 1 noir | Tue une de tes unités : **pioche une carte** |
| **Ligne de tir** `clear-shot` | 2 noir | Tue une de tes unités : un de tes tireurs **tire immédiatement, gratuitement** |
| **Charnier** `charnel` | 2 noir | Un **minion ennemi** mort ce tour-ci revient dans **ton** camp, sous ton contrôle, inerte |
| **Pacte** `pact` | 2 noir | Une de tes unités gagne **+2 de portée** jusqu'à la fin du tour, puis **meurt** |
| **Rançon** `ransom` | 3 noir | Tue une de tes unités : une unité ennemie à **portée 3** meurt |
| **Nécromancie** `necromancy` | 4 noir | Un **minion ennemi** mort à n'importe quel moment revient sous ton contrôle |

**Notes de conception**

- **Ligne de tir** est la carte signature du noir : *tuer son propre bloqueur pour ouvrir sa propre ligne de tir* est un geste que ce jeu rend possible et qu'aucun autre jeu de cartes ne peut exprimer. Elle paye un corps pour **une activation**, la ressource la plus rare.
- **Charnier** et **Nécromancie** ne donnent pas une unité, elles **retournent une case contrôlée** — double effet géométrique. Ce sont les cartes les plus fortes du kit et **les premières à surveiller**.
- **Prêtre + noir est le meilleur concept du système et son futur problème d'équilibrage** (ADR-17) : sacrifier ne coûte rien quand on sait ramener. **Onction, Relève, Résurrection, Charnier et Nécromancie doivent voir leur coût monter à chaque usage dans la partie.** C'est la soupape prévue ; elle n'est pas encore chiffrée.
- **Sanctuaire** protège **une case**, pas une unité. C'est la traduction exacte du corollaire du PRD §6.4 : *on ne rend jamais résistant, on protège de l'espace.*

---

## Druide — *faire pousser* · **PROPOSITION**

**Trait du héros** (PRD §5.1) : **une fois par tour, il pose une créature adjacente à l'un de ses minions** au lieu de son camp.

*(Adjacente à un **minion**, jamais au héros : sinon la condition serait toujours remplie quand c'est lui qui est menacé, et l'échappatoire deviendrait inconditionnelle — ce que l'invariant n°1 interdit.)*

### Druide blanc — *ce qui pousse tient*

Il n'intervient pas : ce qu'il a poussé encaisse et ne bouge pas.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Racines** `roots` | 1 blanc | Une de tes unités devient **immunisée au déplacement forcé** — et ne peut plus se déplacer elle-même |
| **Bois dur** `hardwood` | 2 blanc | Une de tes unités gagne un jeton d'**armure** *(plafond global : 2)* |
| **Symbiose** `symbiosis` | 2 blanc | Quand une de tes unités meurt ce tour, une unité alliée **adjacente** gagne un jeton d'armure |
| **Enracinement** `rooting` | 3 blanc | **Aucune** de tes unités ne peut être déplacée de force jusqu'à ton prochain tour |
| **Cycle** `cycle` | 3 blanc | Quand une de tes unités meurt, **un corps pousse sur sa case** au début de ton prochain tour |
| **Gardien du bosquet** `grove-warden` | 4 blanc | Une de tes unités gagne un jeton d'armure **à la fin de chacun de tes tours**, maximum 2 |

### Druide noir — *pourrir pour pousser*

Ce qui meurt nourrit ce qui pousse.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Décomposition** `decay` | 1 noir | Tue une de tes unités : **fais pousser deux corps** adjacents à sa case |
| **Spores** `spores` | 2 noir | Une unité ennemie adjacente à l'une des tiennes devient **inerte** au prochain tour adverse |
| **Pourriture** `rot` | 2 noir | Une case adjacente à une de tes unités devient un terrain qui **coûte 3** à qui y entre |
| **Terreau** `humus` | 3 noir | Tue une de tes unités : la prochaine créature que tu poses ce tour est **gratuite** |
| **Ronces** `brambles` | 3 noir | Tue une de tes unités : toutes les cases **adjacentes à la sienne** deviennent contrôlées jusqu'à ton prochain tour |
| **Vieille souche** `old-stump` | 4 noir | Une créature qui, **chaque fois qu'une de tes unités meurt**, gagne +1 de portée — jamais au-delà du plafond de 4 |

### Druide vert — *croître*

Le nombre et la portée montent avec le temps.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Pousse** `sprout` | 1 vert | Fais pousser un corps sur une case vide **adjacente à un de tes minions** |
| **Croissance** `growth` | 2 vert | Une de tes unités gagne **+1 de portée, définitivement** — jamais au-delà du plafond de 4 |
| **Ramure** `canopy` | 3 vert | **Toutes** tes unités gagnent +1 de portée jusqu'à ton prochain tour |
| **Prolifération** `proliferation` | 3 vert | Fais pousser un corps adjacent à **chacune de deux** de tes unités |
| **Saison** `season` | 4 vert | Au début de chacun de tes tours, une de tes unités gagne **+1 de portée** — jamais au-delà du plafond de 4 |
| **Ancien** `elder` | 5 vert | Une créature de grande portée, qui redessine la géométrie à la seconde où elle se pose (PRD §6.4) |

**Notes de conception**

- **La croissance de portée est le levier le plus dangereux du jeu** : la portée fait le contrôle, le contrôle fait le mat, et l'invariant n°6 dit que *la surface totale menacée est le cadran d'équilibrage*. **Croissance**, **Saison** et **Vieille souche** sont donc les trois cartes à surveiller avant toutes les autres, et les seules de ce fichier à modifier une caractéristique **définitivement**. Elles butent toutes les trois sur le plafond de 4 — ce qui veut dire qu'elles valent beaucoup sur un piquier à portée 1 et rien du tout sur un archer déjà à 4. **C'est ce qui les rend jouables** : leur puissance dépend de la cible, pas du nombre de tours.
- **Le vert n'a pas de sortie de secours.** Un Druide mono-vert compte sur son trait et sur **Pousse** à 1 — c'est peu cher, et c'est voulu : la vraie condition, c'est **d'avoir un minion au bon endroit**, ce qui se prépare plusieurs tours à l'avance. Même logique que le Voleur (§5.2).
- **Ronces** est la seule carte de ce fichier qui contrôle des cases **sans unité**. À surveiller : c'est exactement le genre d'effet que la frontière du §7.4 borde — il est acceptable parce que l'unité qui meurt était **visible et bien placée** depuis des tours.

---

## Le test qui décide de tout : les deux blancs

Le Prêtre et le Druide ont tous les deux du blanc, et ce sont **deux pools séparés**. C'est le banc d'essai du modèle (PRD §13).

> **Si leurs cartes blanches se ressemblent, le système ne vaut rien.**

Elles ne se ressemblent pas, et voici pourquoi, en une ligne :

| | Le blanc du **Prêtre** | Le blanc du **Druide** |
|---|---|---|
| **Le geste** | il **intervient** | il **laisse faire** |
| **Le moment** | **après** la perte — il défait | **avant** — il rend la perte impossible |
| **Sur l'armure** | il **rend** le jeton dépensé *(Onction)* | le jeton **repousse** tout seul *(Gardien du bosquet)* |
| **Sur la mort** | il **ramène** l'unité *(Relève, Résurrection)* | il fait pousser **autre chose** à sa place *(Cycle)* |
| **Contre la poussée** | il **remet** l'unité où elle était *(Rappel)* | l'unité **ne bouge pas** *(Racines, Enracinement)* |

**On devine la classe sans lire son nom.** Le Prêtre agit sur le passé, le Druide sur le sol. C'est le critère que le PRD §13 pose, et il est tenu sur ces douze cartes.

---

## Guerrier et Voleur · *hors MVP, esquisses*

**Guerrier — tenir.** Trait : seul héros autorisé à terminer son déplacement sur une case contrôlée, et immunisé au déplacement forcé. Ses sorts tournent autour de l'armure (§6.1), du blocage et de la provocation.

**Voleur — contourner.** Trait : il échange sa case avec une unité amie adjacente. Sorts : **Substitution** (échange à portée 3), **Ordre** (force un minion ennemi à se déplacer d'une case).

Leurs couleurs ne sont pas décidées non plus, et pour la même raison que le Chasseur et le Mage : rien dans ces esquisses ne tranche entre les trois philosophies.

---

## Journal des décisions

- **2026-09-04** — Création. Kits Chasseur et Mage proposés (6 sorts chacun, sans créature de classe). Frontière posée : *un sort redirige ou accélère ce qui est sur le plateau, il ne conjure pas de contrôle depuis rien*.
- **2026-09-10** — **Les couleurs entrent** (ADR-17). Une carte de classe appartient désormais à une case **classe × couleur**, et les pools sont **verrouillés** : aucune carte commune entre le blanc du Prêtre et le blanc du Druide.
- **2026-09-10** — **Prêtre** (*ramener*) et **Druide** (*faire pousser*) ajoutés, avec leur trait de héros et **cinq pools de six sorts** : Prêtre blanc/noir, Druide blanc/noir/vert. Les classes **s'ajoutent**, elles ne remplacent pas Guerrier, Mage, Chasseur et Voleur.
- **2026-09-10** — **Le trait porte le verbe, pas la couleur.** C'est ce qui permet à une classe de rester jouable dans chacune de ses couleurs : sans ça, un Druide blanc n'aurait aucune sortie et un Druide vert serait immatable.
- **2026-09-10** — **Aucune carte ne parle de points de vie.** Le jeu n'en a pas (PRD §6.1). « Soigner » veut dire **rendre un jeton d'armure** ; tous les effets se disent en **cases** et en **activations**.
- **2026-09-10** — Couleur du Chasseur et du Mage laissée **OUVERTE** : leurs kits datent d'avant les couleurs et aucune de leurs six cartes ne tranche.
