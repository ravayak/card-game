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

## Ce qu'il y a dedans

**Ce document tient deux choses** : ce qu'un **héros** sait faire du seul fait de sa classe, et les **cartes** de chaque croisement classe × couleur.

### Les règles, avant les cartes

| | Ce qu'on y trouve |
|---|---|
| [**Les six traits de héros**](#les-six-traits-de-héros--la-table-et-où-se-trouve-le-détail) | **la table des six**, et ce qui est codé. Le détail en prose est dans [`PRD.md` §5.1](./PRD.md#51-différencier-les-héros--par-la-forme-jamais-par-la-distance) |
| &nbsp;&nbsp;&nbsp;[Aucun trait ne coûte d'activation](#aucun-trait-ne-coûte-dactivation-et-cest-voulu) | pourquoi il n'y a pas de bouton de pouvoir héroïque |
| [Un jeu de cartes par couleur](#chaque-classe-a-un-jeu-de-cartes-par-couleur) | une classe n'a pas **une** couleur : elle en a autant qu'il y a de couleurs |
| [Règles de deck](#règles-de-deck--ouvert) | **OUVERT** — combien de cartes, combien d'exemplaires |
| [Ni l'armure ni la portée ne sont plafonnées](#ni-larmure-ni-la-portée-ne-sont-plafonnées) | c'est le **prix** d'une carte qui la borne, pas un plafond |
| [Ce qu'un sort a le droit de faire](#ce-quun-sort-a-le-droit-de-faire) | la liste des effets permis — **à lire avant d'écrire une carte** |

### Les kits, classe par classe

Les deux du **premier palier** — ce sont eux qui existent en JSON :

| | |
|---|---|
| [**Le Chasseur**](#le-chasseur--il-tue-de-loin-ce-qui-sapproche--proposition) — *il tue de loin ce qui s'approche* | [blanc](#chasseur-blanc--il-tient-lennemi-à-distance-de-son-terrain) · [bleu](#chasseur-bleu--il-frappe-de-loin-et-ne-se-laisse-pas-rejoindre) · [vert](#chasseur-vert--il-voit-plus-loin-que-tout-le-monde) |
| [**Le Mage**](#le-mage--il-change-les-pièces-de-place-la-sienne-comprise--proposition) — *il change les pièces de place* | [blanc](#mage-blanc--il-arrête-ce-qui-vient) · [bleu](#mage-bleu--il-nest-jamais-là-où-on-le-frappe) · [noir](#mage-noir--lalchimiste--idée-notée-le-2026-10-03) · [rouge](#mage-rouge--il-brûle-ce-qui-le-gêne) |
| [Contraste des deux kits](#contraste-des-deux-kits) | ce qui distingue le Chasseur du Mage, en une table |

Ceux du **second palier**, pas encore en JSON :

| | |
|---|---|
| [**Prêtre**](#prêtre--ramener--proposition) — *ramener* | [blanc](#prêtre-blanc--remettre-en-place) · [noir](#prêtre-noir--reprendre-aux-morts) |
| [**Druide**](#druide--faire-pousser--proposition) — *faire pousser* | [blanc](#druide-blanc--ce-qui-pousse-tient) · [noir](#druide-noir--pourrir-pour-pousser) · [vert](#druide-vert--croître) |
| [Le test qui décide de tout](#le-test-qui-décide-de-tout--les-deux-blancs) | les deux blancs : si le Prêtre blanc ressemble au Druide blanc, la grille ne tient pas |

Et [**Guerrier et Voleur**](#guerrier-et-voleur--hors-mvp-esquisses) — hors MVP, deux esquisses, pas de couleurs décidées.

[**Journal des décisions**](#journal-des-décisions) — ce qui a été tranché, et quand.

---

## Les six traits de héros — la table, et où se trouve le détail

**Le détail de chacun est dans [`PRD.md` §5.1](./PRD.md), en prose.** Cette table est là pour ne plus avoir à le chercher, et elle dit en plus **ce qui est codé**.

| Classe | Son trait | Ce qu'il coûte | Codé ? |
|---|---|---|---|
| **Guerrier** | il **charge** : seul héros qui traverse une case contrôlée **et y termine son pas**. Il entre volontairement en échec, et doit le résoudre dans le tour — avec des cristaux, puisqu'il a dépensé son activation à charger. Trait secondaire : **immunisé au déplacement forcé** | son pas, comme tout le monde | **oui** — `endsOnControlled` |
| **Voleur** | il **échange sa case avec une unité amie voisine**. Ses propres troupes ne le mettent donc jamais en cage ; seules les cases **contrôlées** l'enferment | son pas | **oui** — `swapsWithFriend` |
| **Chasseur** | il **décroche** : un **second pas dans le tour**, à condition que la case d'arrivée soit **strictement plus loin de chaque** unité ennemie que celle qu'il quitte. C'est la seule exception à « une unité ne se déplace qu'une fois par tour » | **rien** — pas d'activation | **non** |
| **Mage** | il **traverse ses propres murs** | rien, c'est une immunité | **non** |
| **Prêtre** | quand une de ses unités meurt, **la case reste consacrée jusqu'à son prochain tour**, et ses cartes de retour peuvent y ramener quelqu'un. Sa sortie n'existe que **là où l'adversaire a tué** | rien, c'est un effet passif | **non** |
| **Druide** | **une fois par tour, il pose une créature voisine d'un de ses minions** au lieu de son camp. Il fait pousser un bloqueur là où il a déjà quelqu'un | le prix de la créature | **non** |

⚠️ **Quatre des six ne sont pas codés.** Le moteur ne connaît que deux crochets — `endsOnControlled` et `swapsWithFriend` *(`packages/engine/src/classes/`)*. Le décrochage du Chasseur, les murs du Mage, la case consacrée du Prêtre et l'invocation du Druide **n'existent que sur le papier**. *(Constaté le 2026-10-08.)*

### Aucun trait ne coûte d'activation, et c'est voulu

**Il n'y a pas de « pouvoir héroïque » qu'on déclenche contre une activation.** Le PRD §12 l'a acté le 2026-09-22 :

> **Le pouvoir de héros — hors du MVP.** Un bouton réutilisable chaque tour, à la Hearthstone, **n'existe pas** dans ce jeu et n'est pas prévu pour l'instant. On le rouvrira **si les traits de classe se révèlent trop maigres pour différencier les héros**.

Et si on le rouvre, deux formes sont déjà notées, **dont aucune n'est une activation** : un pouvoir qui coûte des **cristaux**, ou — l'idée retenue — **une carte qui revient en main à chaque tour**. La seconde n'ajoute rien au moteur : c'est une carte comme les autres, avec un mot de plus.

**Donc l'activation d'un héros sert à deux choses, et deux seulement** : un pas, ou un coup. Ce que la story 3.13 change, c'est **la portée du coup** — pas le nombre d'actions.

---

## Chaque classe a un jeu de cartes par couleur

**Une classe n'a pas une couleur : elle en a autant qu'il y a de couleurs.** La couleur dit **quel genre** de cette classe on joue, et chaque croisement classe × couleur est un **jeu de cartes à part entière**.

| Le croisement | Ce que ça donne |
|---|---|
| **Prêtre** + blanc | le prêtre classique |
| **Prêtre** + noir | le nécromancien |
| **Prêtre** + vert | le chaman |
| **Guerrier** + blanc | le défenseur |
| **Guerrier** + noir | le chevalier noir |
| **Guerrier** + rouge | le berserker, le guerrier de sang |

Choisir son héros, c'est donc choisir **deux choses** : la classe — ce que le héros sait faire quand il est à une case du mat — et la couleur — avec quoi il paie et comment il joue. Un joueur qui veut un Prêtre ne joue pas « le Prêtre » : il joue le Prêtre blanc, ou le noir, ou le vert, et ce ne sont pas les mêmes cartes.

**ADR-17 — aucun jeu de cartes n'est partagé.** Il n'existe pas de jeu « blanc » commun : le Prêtre blanc et le Druide blanc n'ont **pas une seule carte en commun**. C'est ce qui garantit qu'aucune règle n'a besoin d'interdire quoi que ce soit — deux classes qui jouent la même couleur ne peuvent pas finir avec le même deck.

**Cinq couleurs sont nommées aujourd'hui** : blanc, bleu, noir, vert, rouge. La liste n'est pas fermée, et le moteur n'en connaît aucune par cœur — elle lui est donnée dans les réglages.

| | Blanc — *ne rien perdre* | Bleu — *ne pas être là où l'on frappe* | Noir — *payer avec ce qui est à toi* | Vert — *en avoir plus* | Rouge — *brûler* |
|---|---|---|---|---|---|
| **Le Prêtre** — il ramène ce qui est mort | remettre en place | — | reprendre aux morts | — | — |
| **Le Druide** — il fait pousser | ce qui pousse tient | — | pourrir pour pousser | croître | — |
| **Le Chasseur** — il tue de loin ce qui s'approche | tenir l'ennemi à distance de son terrain | frapper de loin sans se laisser rejoindre | — | — | — |
| **Le Mage** — il change les pièces de place | arrêter ce qui vient | n'être jamais là où on le frappe | *idée : l'alchimiste, qui élève des hordes* | — | *à écrire : le feu* |

**Une classe n'a pas forcément toutes les couleurs**, et une couleur n'a pas forcément toutes les classes. Les cases vides sont à écrire, ou resteront vides.

> **Les kits du Chasseur et du Mage ont été écrits avant ce principe**, et c'est pour ça qu'ils tiennent en six sorts sans couleur. Ce ne sont donc pas « les cartes du Chasseur » : ce sont les cartes **d'un seul** croisement, celui qu'on leur attribuera. Les autres croisements du Chasseur restent à écrire, et ce sont des cartes neuves, pas une réécriture de celles-ci. **OUVERT** (PRD §12).

---

## Règles de deck · **OUVERT**

Un deck fait **30 cartes** *(PRD §7.3, ACTÉ le 2026-09-20)*, **2 exemplaires au plus** par sort. Main de départ et pioche par tour : voir PRD §7.3.

**Dans quel jeu de cartes on pioche.** Choisir son héros, c'est choisir une **classe** et une **couleur** — par exemple le Prêtre, et le noir. Ces deux choix désignent **un jeu de cartes**, celui du Prêtre noir, et c'est le seul dans lequel on construit son deck. Le Prêtre blanc et le Prêtre noir n'ont pas une carte en commun, et le Prêtre blanc et le Druide blanc non plus.

**Deux couleurs à la fois, plus tard.** Piocher dans deux jeux d'une même classe est une idée notée, pas une règle : elle n'a de sens qu'une fois chaque jeu stabilisé. Les cartes qui coûteraient **deux couleurs à la fois** viennent après, pour la même raison.

---

## Ni l'armure ni la portée ne sont plafonnées

Les deux l'ont été un moment dans ce fichier, et c'était faux : **le PRD ne pose aucun plafond**, ni sur l'une ni sur l'autre. Ce qui borne une carte, c'est son prix *(corrigé le 2026-10-02)*.

- **L'armure n'est pas plafonnée** (PRD §6.2). Ce qui empêche une pièce de redevenir une barre de vie n'est pas un chiffre maximum : c'est qu'encaisser ne rend rien, et que chaque jeton se paie sur le prix de la carte. *Onction* et *Écorce* en donnent à une pièce déjà posée ; le *Gardien du bosquet* et les arbres que lève l'*Animation* en portent d'imprimée. C'est leur coût qui les borne.
- **La portée n'est pas plafonnée** (PRD §4.1) : une carte imprime la portée qu'elle veut, et c'est son prix qui la borne. *Œil du chasseur* et *Pacte* en donnent sans buter sur quoi que ce soit — et ce sont les **seules** depuis le 2026-10-03 : la portée est au Chasseur et au Mage, le Druide n'y touche plus.

  > ⚠️ **Corrigé le 2026-09-27, à l'implémentation de la story 3.2.** Cette ligne disait *« une carte qui donne de la portée ne fait jamais dépasser ce plafond »*. C'est faux dans le moteur, et volontairement : un **bonus** de portée s'ajoute par-dessus, comme le `+1` d'une colline. Un archer à 4 cases, sur une colline, avec l'Œil du chasseur, tire **7 cases** — ce qui est déjà le cas d'un archer sur une colline, qui tire 5. Le plafond borne l'impression d'une carte, pas la somme du terrain et des cartes jouées. **Si ce n'est pas ce que tu veux, c'est une décision de conception à prendre, et le moteur suivra.**

---

## Ce qu'un sort a le droit de faire

> **Un sort agit sur une pièce qui est déjà posée. Il ne fabrique pas une menace sur une case vide.**

Un exemple de chaque côté de la ligne :

- **permis** — tourner un archer qui est là depuis quatre tours. L'adversaire le voyait, il savait jusqu'où il tire, il pouvait calculer que le tireur se tournerait vers lui. La menace a **marché** jusqu'à lui ;
- **interdit** — une carte qui, d'un coup, rendrait dangereuses quatre cases où il n'y a rien. L'adversaire n'avait rien à voir venir.

C'est ce qui protège l'invariant d'anticipation *(PRD §7.4)* : **on doit pouvoir voir arriver ce qui nous tue.**

Corollaire pour les cartes cachées : **une carte jouée depuis la main peut coûter du matériel, jamais la partie.** Un piège tue un minion, jamais un héros.

---

## Le Chasseur — il tue de loin ce qui s'approche · **PROPOSITION**

**Trait du héros** (PRD §5.1) : **il décroche**. Un **second pas dans le tour, sans activation**, à condition qu'il l'éloigne de toute unité ennemie — la seule exception à « une unité ne se déplace qu'une fois par tour ». *(Rétabli le 2026-09-22, tel qu'il était avant le 19, pour voir ce qu'il donne en jouant.)*

Ses six sorts se rangent en **deux croisements**, et chacun a sa façon de ne pas se laisser atteindre *(attribués le 2026-10-01)*.

### Chasseur blanc — il tient l'ennemi à distance de son terrain

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Repousser** `push-back` | 2 blanc | Pousse une unité **ou un héros** d'une case, portée 4. Peut le pousser dans une case contrôlée |
| **Piège** `snare` | 2 blanc | Sur une case vide de son camp. Le premier **minion** ennemi qui y entre meurt. **Ne touche jamais un héros** |

### Chasseur bleu — il frappe de loin et ne se laisse pas rejoindre

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Retraite** `retreat` | 1 bleu | Ton héros se déplace de 2 cases, **en s'éloignant** de toute unité ennemie |
| **Second souffle** `second-wind` | 2 bleu | Un de tes tireurs **se tourne où tu veux et tire gratuitement** — une activation offerte |
| **Œil du chasseur** `hunters-eye` | 2 bleu | Jusqu'à la fin du tour, un de tes tireurs gagne **+2 de portée**. *Le bonus tombe **après** la lecture du mat (ACTÉ le 2026-09-26) : sans ça, la carte ne pourrait jamais servir à mater* |

### Chasseur vert — il voit plus loin que tout le monde

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Tir de précision** `precision-shot` | 3 vert | Tue une unité à portée 6, **en ignorant les obstacles** |

> **Le vert, c'est la portée poussée au bout** *(ACTÉ le 2026-10-02)*. Les tireurs ordinaires voient à quatre cases ; celui-ci tue à six, à travers tout. C'est la carte des douze qui dit le mieux *« j'atteins plus loin que les autres »*, et c'est exactement la philosophie du vert — le nombre et la portée montent. Ça évite aussi d'entasser les deux sorts d'attaque dans la même couleur.

**Le Piège** *(blanc)* est la seule carte cachée du kit, et il ne tue que des minions — c'est ce qui le rend compatible avec l'anticipation. **Pour l'instant il est visible des deux camps** *(ACTÉ le 2026-09-26)*. Le cacher demandera au moteur de savoir répondre « voilà ce que ce camp voit », ce qu'il ne sait pas faire ; et le cacher ne changera aucune règle, le PRD l'ayant déjà désarmé.

**Notes de conception**

- **Repousser** est la carte signature. C'est elle qui exécute l'arc stratégique du jeu : acculer le héros adverse au bord, où il n'a plus que 3 cases de fuite au lieu de 8. Elle peut le pousser **dans** les cases déjà fermées — il n'y va pas de son plein gré, ce n'est donc pas le suicide interdit par §4.1 ; il aura son tour entier pour s'en sortir. **Carte à surveiller en priorité.**
- **Second souffle** offre une activation, la ressource la plus rare. Bordé par le fait qu'il ne sert qu'à un tireur déjà posé : il accélère une menace existante, il n'en crée pas.

---

## Le Mage — il change les pièces de place, la sienne comprise · **PROPOSITION**

**Trait du héros** (PRD §5.1) : il **traverse ses propres murs**.

Ses six sorts se rangent en **deux croisements** *(attribués le 2026-10-01)*.

### Mage blanc — il arrête ce qui vient

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Mur de force** `force-wall` | 2 blanc | Une case vide adjacente à une de tes unités devient **infranchissable et opaque** pendant **deux prises de main** — ton tour et celui d'en face *(ACTÉ le 2026-09-26 : « 2 tours » se lit ainsi, et pas « deux tours pleins », qui en ferait quatre)* : personne n'y entre, aucun rayon ne la traverse. **Le Mage seul traverse les siens** *(trait de classe, PRD §5.1)*. **Le mur peut être rasé avant sa date** *(3.9)* — et alors **ce qu'il recouvrait est de nouveau là, tout de suite** *(ACTÉ le 2026-10-09)* : posé sur une colline puis rasé, la colline revient au moment où le mur est détruit, et le changement qui devait la rendre s'en va avec le mur. **Le mur recouvre le terrain, il ne le détruit pas** *(ACTÉ le 2026-09-27)* : posé sur une colline, il s'en va deux prises de main plus tard et la colline est de nouveau là. Une carte qui ne dure pas ne doit pas effacer un élément permanent du plateau |
| **Chaînes de givre** `frost-chains` | 2 blanc | Une unité ennemie est **endormie** jusqu'au prochain tour adverse : elle ne peut pas être activée **et elle ne contrôle plus aucune case** *(ACTÉ le 2026-10-03 — la carte gardait son contrôle depuis le 2026-09-27, ce n'était pas l'intention)*. Sur le **héros** adverse, c'est une carte de mat : un héros endormi et en échec ne peut pas partir |

### Mage bleu — il n'est jamais là où on le frappe

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Dissipation** `dispel` | 1 bleu | Annule le contrôle d'une unité ennemie jusqu'à la fin de ton tour *(passée de 2 à 1 le 2026-10-03 : les Chaînes de givre font ça **et** endorment, pour 2)* |
| **Permutation** `swap` | 3 bleu | Échange les positions de **deux de tes unités**, n'importe où sur le plateau |
| **Clignotement** `blink` | 4 bleu | Ton héros se téléporte sur une case **libre et non contrôlée** à 3 cases |
| **Foudre** `bolt` | 3 bleu | Tue une unité à portée 4, **sans ligne de vue** |

> **La Foudre est bleue pour l'instant** *(ACTÉ le 2026-10-02)*. Le **Mage rouge** aura ses propres sorts de feu — mur de flammes, boule de feu — et on ne veut pas lui donner un troisième sort de dégâts par-dessus. Le bleu la prend : frapper à travers les murs, c'est tuer de là où l'on ne peut pas être touché.

### Mage noir — l'alchimiste · *idée notée le 2026-10-03*

**Il élève des hordes et les lâche.** L'image est **Saroumane** du *Seigneur des anneaux* : on ne combat pas soi-même, on fabrique une armée dans ses caves et on la déverse.

*Aucune carte encore.* Ce qui est posé, c'est le genre du croisement **Mage × noir** — comme Prêtre noir donne le nécromancien.

Il fabriquera des corps en nombre, comme le Druide vert, et **ce n'est pas un problème** : deux classes ont le droit d'exploiter la même mécanique *(tranché le 2026-10-03)*. Ce qui les sépare est l'ADR-17 — aucune **carte** partagée — pas l'interdiction d'un thème.

### Mage rouge — il brûle ce qui le gêne

*À écrire : le mur de flammes, la boule de feu. Aucune carte encore.*

**Notes de conception**

- **Clignotement** est bordé comme l'exige l'invariant n°1 : distance plafonnée, case d'arrivée libre et non contrôlée. On le contre en **couvrant son anneau d'arrivée**. À 4 cristaux pour une seule case de fuite, il ne se joue pas deux fois par partie sans y consacrer son économie.
- **Mur de force** doit être posé **adjacent à une de tes unités** : le mur a donc « marché » jusque-là, il ne surgit pas de nulle part.
- **Chaînes de givre** est la carte à surveiller du kit, et elle fait deux choses : elle prive l'adversaire de l'unité qui portait son plan, **et elle ouvre le passage** — l'unité endormie ne tient plus rien. Dans un jeu à une activation par tour, endormir la bonne pièce vaut presque un tour.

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
| **Onction** `anointing` | 1 blanc | Donne un jeton d'**armure** à une de tes unités — **le héros compris** |
| **Rappel** `recall` | 1 blanc | Une de tes unités retourne sur la case qu'elle occupait au **début de ton tour précédent** |
| **Relève** `raise` | 2 blanc | Une unité alliée morte **ce tour-ci** revient sur sa case consacrée, **inerte** |
| **Sanctuaire** `sanctuary` | 2 blanc | Jusqu'à ton prochain tour, une case de ton choix **ne peut pas être attaquée** |
| **Bénédiction** `blessing` | 2 blanc | Jusqu'à ton prochain tour, **aucune carte adverse ne peut toucher** un de tes minions — ni le tuer, ni le pousser, ni le geler, ni le faire taire. **Jamais le héros.** Un coup porté par une unité, lui, l'atteint toujours |
| **Veille** `vigil` | 3 blanc | Choisis une de tes unités : la prochaine fois qu'elle mourrait, **elle survit** et perd cet effet |
| **Résurrection** `resurrection` | 4 blanc | Une unité alliée morte **à n'importe quel moment** revient dans ton camp, **inerte** |

> **Onction et Écorce donnent le même jeton, et ne sont pas la même carte** *(ACTÉ le 2026-10-03)*. L'*Onction* touche **une** unité pour 1 cristal ; l'*Écorce* du Druide touche **tout un carré de trois sur trois** pour 2. Elles se départagent par **la forme et le prix**, et sur rien d'autre : les deux peuvent protéger leur héros *(ACTÉ le 2026-10-03)*. La note du 2026-10-02, qui les séparait sur *Bois dur* — devenu une carte de terrain — et qui réservait le héros au Prêtre, est périmée.

> **Bénédiction est la carte de protection qui manquait** *(ouverte le 2026-10-02)*. Trois bornes, et chacune a sa raison :
>
> - **un minion, jamais le héros.** Un héros que les cartes ne peuvent plus toucher, c'est Repousser, les Chaînes de givre et le Clignotement adverse qui cessent de fonctionner — et les Chaînes sur un héros en échec sont une carte de mat *(PRD §8.2)*. On ne retire pas une façon de gagner.
> - **les cartes, pas les coups.** Elle protège de ce que l'adversaire **joue**, pas de ce qu'il **frappe** : une unité bénie qu'on attaque meurt comme les autres. Sinon c'est une pièce invincible.
> - **jusqu'au prochain tour.** Comme tout ce qui dure dans ce jeu. Une protection permanente ne se contourne pas, elle se subit.
>
> **Et elle coûte 2, pas 3** *(ACTÉ le 2026-10-02)* : on la joue **avant** de savoir ce que l'adversaire fera. Payer trois cristaux à l'aveugle pour peut-être arrêter une carte qui en coûte trois, c'est un marché que personne ne prend — la carte serait morte. À 2, elle est au prix du **Sanctuaire**, et les deux se répondent : l'un met une **case** à l'abri des coups, l'autre met un **minion** à l'abri des cartes.
>
> Elle remplace *Enracinement*, retiré le même jour : une carte qui ne répondait qu'à Repousser. Celle-ci répond à **toute une famille** — et à celles qui n'existent pas encore.

### Prêtre noir — *reprendre aux morts*

Il paye avec ses propres corps, et prend ceux de l'adversaire.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Offrande** `offering` | 1 noir | Tue une de tes unités : **pioche deux cartes** |
| **Legs** `bequest` | 2 noir | Tue une de tes unités : **une autre de tes unités reçoit une activation**, où qu'elle soit sur le plateau |
| **Charnier** `charnel` | 2 noir | Un **minion ennemi** mort ce tour-ci revient dans **ton** camp, sous ton contrôle, inerte |
| **Pacte** `pact` | 2 noir | Une de tes unités gagne **+2 de portée** jusqu'à la fin du tour, puis **meurt** |
| **Rançon** `ransom` | 3 noir | Tue une de tes unités : une unité ennemie à **portée 3** meurt |
| **Nécromancie** `necromancy` | 4 noir | Un **minion ennemi** mort à n'importe quel moment revient dans ton camp, sous ton contrôle, **inerte** |

**Notes de conception**

- **Legs est la carte signature du noir** *(renommée le 2026-10-02 — elle s'appelait « Ligne de tir », un nom de chasseur, et elle ne servait qu'à un archer)*. Une unité meurt, et **son tour passe à une autre**. C'est le noir dit en une phrase : on paye avec ce qui est à soi.

  **Elle fait deux choses d'un coup, et la seconde est invisible.** La première est l'activation offerte — la ressource la plus rare du jeu. La seconde est **le corps qui s'en va**, et ça, c'est de la géométrie. Mesuré sur un plateau *(le 2026-10-02)* : un archer en `a1` qui tire vers l'est, son propre piquier en `c1`, le héros adverse en `e1` :

  ```
  avec le piquier     1   ⊙  ×  U  .  u        l'archer tient 2 cases
  sans le piquier     1   ⊙  ×  ×  ×  U        il en tient 4 — et la quatrième
                          a  b  c  d  e        est la case du héros : échec
  ```

  *Tuer son propre bloqueur pour ouvrir sa propre ligne de tir* est un geste que ce jeu rend possible et qu'aucun autre jeu de cartes ne peut exprimer. C'est elle qui donne le mat qu'on ne voyait pas.

  **Et elle coûte 2, pas 1.** Je l'avais baissée à 1 parce qu'elle faisait la même chose que le **Second souffle** du Chasseur en payant un corps en plus. Ce n'est plus vrai : elle donne l'activation à **n'importe quelle** unité, **où qu'elle soit**, là où Second souffle ne sert qu'à un tireur, à portée 4. L'effet s'est élargi, le prix remonte.

- **Offrande donne deux cartes, pas une** *(ACTÉ le 2026-10-02)*. Une unité vaut deux à trois cristaux à l'installation ; une carte en vaut un, peut-être deux. Tuer un corps pour en piocher une seule était un marché perdant dans toutes les parties.
- **Charnier** et **Nécromancie** ne donnent pas une unité, elles **retournent une case contrôlée** — double effet géométrique. Ce sont les cartes les plus fortes du kit et **les premières à surveiller**.
- **Nécromancie, ce qu'elle vaut.** Elle ne retire rien à l'adversaire — le minion était déjà mort — : elle **achète un corps à 4**, et le joueur choisit le meilleur cadavre du plateau, l'archer adverse s'il y en a un. Trois choses la bornent, et c'est ce qui la rend jouable : il faut qu'un minion ennemi soit **déjà** mort, donc qu'une bataille ait eu lieu ; elle arrive **inerte**, donc un tour en retard ; et 4 cristaux, c'est près de la moitié du plafond d'un tour. **Son prix est juste.**

- **Le prix d'une carte ne monte pas parce qu'on l'a déjà jouée** *(ACTÉ le 2026-10-02)*. Ce document a porté un temps l'idée que les cartes de retour coûteraient plus cher à chaque usage dans la partie. **Abandonné** : ça oblige le joueur à tenir un compte dans sa tête, et ça rend la carte illisible. Si une carte est trop forte pour son prix, on change son prix une fois pour toutes, ou on change la carte.
- **Ce qui reste une bonne idée, c'est qu'une carte change le prix d'une autre.** Une carte posée qui rend les suivantes moins chères, ou une qui rend celles d'en face plus chères : c'est un **combo**, il se voit sur le plateau, et Hearthstone en vit. **Gardé pour plus tard** — mais pas sur les cartes de retour du Prêtre.

- **Prêtre + noir reste le meilleur concept du système et son futur problème d'équilibrage** (ADR-17) : sacrifier ne coûte rien quand on sait ramener. Le réglage se fera sur les **prix** et sur les **conditions** des cartes — par exemple ce que Charnier exige déjà *(un minion mort **ce tour-ci**)* — pas sur un prix mouvant.
- **Sanctuaire** protège **une case**, pas une unité. C'est la traduction exacte du corollaire du PRD §6.4 : *on ne rend jamais résistant, on protège de l'espace.*

---

## Druide — *faire pousser* · **PROPOSITION**

**Trait du héros** (PRD §5.1) : **une fois par tour, il pose une créature adjacente à l'un de ses minions** au lieu de son camp.

*(Adjacente à un **minion**, jamais au héros : sinon la condition serait toujours remplie quand c'est lui qui est menacé, et l'échappatoire deviendrait inconditionnelle — ce que l'invariant n°1 interdit.)*

### Druide blanc — *ce qui pousse tient*

Il fait pousser du **bois**, et le bois tient : il arrête les projectiles, il **abrite** ce qui s'y tient, et il ne s'en va pas. Au bout, il se lève et il marche.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Racines** `roots` | 1 blanc | Une unité **ennemie** ne peut plus avancer jusqu'à ton prochain tour. **Elle frappe toujours, et elle tient toujours ses cases** : on la cloue au sol, on ne l'endort pas |
| **Bois dur** `hardwood` | 1 blanc | Une case vide voisine d'un de tes minions devient un **bois**. Les flèches ne le traversent pas, **les unités si** — on y marche comme sur une case normale —, et **il reste là** : seule une carte qui détruit du terrain l'enlève |
| **Écorce** `bark` | 2 blanc | Chacune de tes unités sur une case que tu choisis **et sur ses voisines** gagne un jeton d'**armure** — **le héros compris**, s'il est dans le carré |
| **Cycle** `cycle` | 3 blanc | Quand une de tes unités meurt, **une créature pousse sur sa case** au début de ton prochain tour — une petite, qui occupe la case et ne tire pas |
| **Futaie** `grove` | 4 blanc | **Toutes** les cases vides voisines d'un de tes minions deviennent des bois — le même bois que *Bois dur*, huit d'un coup |
| **Gardien du bosquet** `grove-warden` | 4 blanc | **Une créature** : 1 d'armure, elle tient ses quatre voisines — et **une fois par tour, gratuitement, elle fait pousser un bois** sur une case vide voisine |
| **Animation** `awaken` | 6 blanc | Choisis une case : **chaque bois sur cette case et sur ses voisines se lève**. Chacun devient une créature à toi, **inerte**, 1 d'armure, qui tient ses quatre voisines — et sa case **n'est plus un bois** |

> **Ce que fait un bois, exactement** *(mesuré dans le moteur le 2026-10-03)*. Il fait **deux** choses, et la seconde est la plus forte : le rayon ne passe pas derrière, **et celui qui se tient dedans n'est pas atteignable de loin** — le rayon s'arrête *avant* la case. Seule une unité **voisine** l'atteint. C'est la différence avec un corps : un corps arrête aussi le rayon, mais **sa case est atteinte**, parce qu'on tire *sur* l'obstacle.

> **Le kit est un seul plan, pas sept cartes** *(ACTÉ le 2026-10-03)*. *Bois dur* plante un bois, le *Gardien* en pousse un par tour gratuitement, *Futaie* en plante huit d'un coup pour 4 — et l'**Animation** les lève tous et les fait marcher. C'est le combo du blanc du Druide, et il se voit venir pendant des tours : les bois sont sur le plateau, visibles, avant que la carte qui les anime ne sorte.
>
> **Et l'Animation se borne elle-même** : tes bois t'aveuglaient l'adversaire ; en les levant, **tu perds ton écran**. Tu échanges une forêt qui coupe les lignes de tir contre des corps qui tiennent des cases. Ce n'est pas un gain gratuit, c'est un changement de nature.

> **Trois boutons de réglage, nommés d'avance.**
>
> - ✅ **Bois dur reste à 1** *(confirmé par l'utilisateur le 2026-10-12, à l'essai — « pour l'instant on reste à 4, on verra bien »)*. Le monter à 2 rendrait la *Futaie* cinq fois plus efficace par bois, et Bois dur ne se jouerait plus. Le levier de débit n'est pas là : c'est **le prix de la carte qui détruit un terrain**, qui n'est pas encore écrite. Le monter à 2 rendrait la *Futaie* cinq fois plus efficace par bois, et Bois dur ne se jouerait plus. Le levier de débit n'est pas là : c'est **le prix de la carte qui détruit un terrain**, qui n'est pas encore écrite.
> - ✅ **Futaie passe de 3 à 4** *(tranché par l'utilisateur le 2026-10-11, confirmé à l'essai le 2026-10-12)*. À 3, huit bois d'un coup pour trois cristaux écrasait Bois dur et toutes les autres façons de planter.
> - **La zone de l'Animation** : la case et ses huit voisines, ou seulement la croix ? Neuf arbres debout d'un coup peut gagner la partie sur une carte.
> - **L'inertie des arbres animés** est acquise *(ACTÉ le 2026-10-03)* : ils ne frappent pas le tour où ils se lèvent. Sans ça, la carte gagne la partie d'un coup.

> **Ce kit n'est pas jouable tant que la story 3.9 n'est pas faite.** Un plateau couvert de bois permanents est **imbattable pour un adversaire à longue portée**, et rien dans le jeu n'y répond aujourd'hui. Il faut d'abord **détruire un terrain** et **atteindre ce qui s'abrite** — les deux sont dans [`STORY-3.9`](../implementation-artifacts/STORY-3.9-le-terrain.md). La réponse naturelle existe déjà en partie : un bois n'abrite que des **tirs**, donc une pièce qui vient se poster à côté tue ce qui est dedans.

> **Racines et les Chaînes de givre du Mage ne font pas la même chose, et ne coûtent pas pareil** *(ACTÉ le 2026-10-02)*.
>
> | | Ce qu'on retire à l'unité | Ce qui lui reste | Coût |
> |---|---|---|---|
> | **Chaînes de givre** *(Mage blanc)* | avancer **et** frapper | elle tient toujours ses cases | **2** |
> | **Racines** *(Druide blanc)* | avancer | elle frappe, et elle tient ses cases | **1** |
>
> **Le moins fort coûte un de moins**, et c'est la règle générale : deux cartes qui se ressemblent se départagent par ce qu'elles laissent à l'adversaire, et l'écart de prix suit l'écart d'effet. C'est aussi ce qui garde le blanc du Druide distinct du blanc du Mage.

> **Écorce et l'Onction du Prêtre donnent le même jeton, et ce ne sont pas les mêmes cartes** *(ACTÉ le 2026-10-03, remplace la note du 2026-10-02 sur Bois dur)*. L'*Onction* touche **une** unité pour 1 ; l'*Écorce* touche **tout un carré de trois sur trois** pour 2. Elles se départagent par la forme et par le prix, pas par une restriction.
>
> **Et l'Écorce touche le héros** *(ACTÉ le 2026-10-03)*. Le Prêtre avait un privilège depuis le 2026-10-02 — *lui seul protège le héros* — et il **tombe** : le Druide protège le sien aussi. Les deux cartes se départagent donc sur **la forme et le prix**, et sur rien d'autre : une unité pour 1, ou neuf cases pour 2. C'est suffisant — l'ADR-17 interdit la même carte dans deux jeux, pas deux cartes qui touchent la même chose.

> **Symbiose a été retirée** *(le 2026-10-03)*. Elle coûtait **2** pour donner, **plus tard** et **sous condition**, un jeton d'armure que *Bois dur* donnait alors pour 1 : il fallait qu'une de tes unités meure ce tour-ci, et qu'une amie soit voisine de la morte. Payer le double pour un effet conditionnel, retardé et moins fort — personne ne la met dans son deck.

> **Grand chêne a été retiré le jour où il a été proposé** *(le 2026-10-03)*. C'était une case qui devenait un terrain donnant +1 de portée à qui s'y tient — autrement dit **une colline**, que le Druide aurait fait pousser pour grimper dedans. La fiction ne tient pas, et le +1 de portée appartient déjà au Druide vert : c'est *Croissance*.

> **Enracinement a été retiré** *(le 2026-10-02)*. Il coûtait 3 pour protéger tout un camp du **déplacement forcé** — être poussé, téléporté ou échangé de place par une carte d'en face. Une seule carte du jeu fait ça aujourd'hui, Repousser : une carte entière qui ne répond qu'à **une** autre carte est une carte morte la plupart des parties.
>
> **L'idée de se protéger d'un sort adverse, elle, est bonne et reste à écrire.** Ce qu'il faut, c'est une carte qui **protège ses unités d'un effet, quel qu'il soit** — pas une carte taillée contre une classe. Une seule couvre toute une famille de menaces à venir, au lieu d'une carte morte par menace. **À concevoir** *(PRD §12)*.

### Druide noir — *pourrir pour pousser*

Ce qui meurt nourrit ce qui pousse.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Décomposition** `decay` | 2 noir | Tue une de tes unités : **fais pousser deux corps** adjacents à sa case |
| **Nécrose** `necrosis` | 2 noir | Jusqu'à ton prochain tour, chaque **minion ennemi** qui meurt fait pousser un **spore** à toi **sur sa case** |
| **Pourriture** `rot` | 2 noir | Une case voisine d'une de tes unités — **occupée ou non** — devient un bourbier : **en sortir coûte 3**. Le terrain reste après que l'occupant est parti |
| **Terreau** `humus` | 3 noir | Tue une de tes unités : la prochaine créature que tu poses ce tour est **gratuite** |
| **Ronces** `brambles` | 3 noir | Jusqu'à ton prochain tour, **toutes les cases voisines d'une de tes unités sont contrôlées** |
| **Vieille souche** `old-stump` | 4 noir | Choisis une de tes créatures. **Chaque fois qu'une unité meurt** — **des deux camps** — un **spore** pousse sur une case vide voisine d'elle. **Tant que la créature vit** |

> **Un spore** *(nouveau mot, le 2026-10-03)* : un **corps qui ne peut pas bouger**. Il occupe sa case, il arrête les rayons, il ferme le passage, et il ne marchera jamais. Deux cartes en posent — *Nécrose* et *Vieille souche*.
>
> **Il ne demande rien au moteur** : une unité sans vitesse est déjà immobile *(`MOTIONLESS`, qui vaut 0)*, comme le Pavois des cartes communes.

> **Décomposition est passée de 1 à 2** *(ACTÉ le 2026-10-03)*, et deux mesures le disent.
>
> | Carte | Coût | Ce qu'elle donne | Ce qu'elle demande |
> |---|---|---|---|
> | **Prolifération** *(Druide vert)* | **3** | deux corps | deux de tes unités **vivantes** |
> | **Décomposition** *(Druide noir)*, avant | **1** | deux corps | une de tes unités **à tuer** |
>
> Dans la même classe, deux corps coûtaient 3 d'un côté et 1 de l'autre : Décomposition était strictement meilleure. Et *Carnivorous Cube*, la même carte chez Hearthstone — *« détruis un de tes minions, puis invoque deux copies de lui »* — y coûte **5**.
>
> **Le défaut de fond, lui, reste** : un sacrifice qu'on **choisit** n'est pas un sacrifice. On nourrit toujours la carte avec sa pièce la moins chère, donc « je tue une des miennes » ne coûte jamais plus que le pire corps du plateau. Si 2 ne suffit pas, le remède est celui du *Cube* : **repousser le gain** — les deux corps ne poussent qu'à la mort d'autre chose. *(Piste, pas une décision.)*

> **Ronces ne tue plus rien** *(ACTÉ le 2026-10-03)*. Elle coûtait 3 **et** une unité pour fermer les cases autour d'elle ; elle ferme désormais les cases voisines d'une unité **vivante**. Le prix se tient : c'est prêter une **étoile de portée 1** à une pièce pendant un tour, et *Ramure* coûte déjà 3 pour donner +1 de portée à tout un camp pendant un tour.

> **Spores est devenue Nécrose** *(le 2026-10-03)*. *Spores* rendait une unité ennemie « inerte » pendant un tour — ce que font déjà les **Chaînes de givre** du Mage, au même prix. La nouvelle carte ne ressemble à rien d'autre : **le cadavre ennemi nourrit ton champignon**, et le mot « spore » désigne maintenant la pièce, pas la carte.

> **Vieille souche est devenue un râle d'agonie** *(ACTÉ le 2026-10-03)*. Elle donnait +1 de portée définitif à une créature à chaque mort amie — une carte de croissance de portée de plus, sur le levier le plus dangereux du jeu. Elle fait pousser des spores à la place, **à chaque mort des deux camps**, ce qui double la cadence et en fait un moteur dans une bataille. On l'arrête en tuant la souche.

> ⚠️ **Quatre cartes attendent un déclencheur que le moteur n'a pas.** *Nécrose* et *Vieille souche* ici, *Cycle* chez le Druide blanc, *Piège* chez le Chasseur blanc. Rien dans le moteur ne sait dire « quand ceci arrive, fais cela ». La famille entière, les combos qu'elle porte et la façon dont Duelyst s'y prend sont dans [`piste-rales-d-agonie.md`](../planning-artifacts/piste-rales-d-agonie.md).

> **Pourriture, ce que « coûte 3 à quitter » veut dire.** Quitter une case nue coûte **1** point de déplacement. Une case à 3 oblige une unité de vitesse 1 à **mettre de côté** un point par tour sans bouger, jusqu'à avoir payé les trois : **trois tours sur place**. C'est la boue — elle retient à la sortie, elle ne gêne pas à l'entrée *(PRD §3.1)*.

### Druide vert — *croître*

Il grossit : son revenu, son nombre, et l'emprise de ses pièces. **Il ne touche jamais à la portée** — c'est au Chasseur et au Mage *(ACTÉ le 2026-10-03)*.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Pousse** `sprout` | 1 vert | Fais pousser un corps sur une case vide **voisine d'un de tes minions** |
| **Croissance** `growth` | 2 vert | **Ton maximum de cristaux monte de un, une fois pour toutes** : au tour 7 tu en as 8 au lieu de 7, et ça ne monte pas davantage les tours suivants |
| **Ramure** `canopy` | 3 vert | Une de tes unités tient désormais ses **huit** voisines au lieu de ses quatre, **définitivement** |
| **Prolifération** `proliferation` | 3 vert | Fais pousser un corps voisin de **chacune de deux** de tes unités |
| **Sous-bois** `undergrowth` | 4 vert | **Un corps pousse sur chaque bois libre du plateau** — les tiens, ceux d'en face, et ceux que la carte du plateau portait déjà |
| **Ancien** `elder` | 4 vert | Une créature **immobile** : armure 3, elle tient ses **huit** voisines, et elle ne marchera jamais |

> **Le vert a perdu la portée, et il a gagné le revenu** *(ACTÉ le 2026-10-03)*. Trois cartes donnaient de la portée — *Croissance*, *Ramure*, *Saison* — sur le levier que l'invariant n°6 désigne comme le cadran d'équilibrage du jeu. Elles n'en donnent plus aucune : **grandir en portée est au Chasseur et au Mage**, grandir en nombre et en revenu est au Druide.

> **Croissance est le *Wild Growth* de Hearthstone**, et c'est voulu : 2 cristaux pour **un** cristal de plus, gagné une seule fois et gardé jusqu'à la fin de la partie. Elle ne se cumule pas d'elle-même — au tour *n* on a *n* cristaux *(PRD §8.1)*, et avec elle *n+1*, point. Le plafond de 10 borne le gain **ordinaire** d'un début de tour, pas ce qu'une carte ajoute par-dessus.
>
> *(Formulation corrigée le 2026-10-03 : la première disait « +1 cristal au début de chacun de tes tours », qui se lit comme un cumul. Ce n'est pas ça.)*
>
> C'est aussi la seule carte du fichier qui **paie plus tard** : jouée au tour 2 elle rapporte huit tours, jouée au tour 8 elle ne rapporte presque rien. Une carte dont la valeur dépend du moment où on la joue est une bonne carte.

> **Ramure ne touche plus la portée, elle épaissit** *(ACTÉ le 2026-10-03)*. Une pièce qui tenait ses quatre voisines en croix tient désormais ses huit. **Elle n'atteint pas plus loin, elle tient plus serré** — l'arbre ne grandit pas, il se ramifie. C'est l'idée de *« gagner une case de contrôle »* portée à son terme utile : quatre cases de plus, et définitivement.
>
> À comparer avec *Ronces* du Druide noir : huit cases fermées pour 3, mais **un seul tour**. Ici c'est pour toujours, sur une pièce qui peut mourir.

> **L'Ancien, ce qu'il est.** La version d'avant disait *« une créature de grande portée qui redessine la géométrie »* — une phrase que je ne sais pas défendre, et qui reposait justement sur la portée *(retirée le 2026-10-03)*.
>
> Ce qu'il est maintenant est simple : **un arbre**. Il ne bouge pas, il encaisse trois coups, et il tient tout ce qui l'entoure. C'est le bout de la croissance — la chose dans laquelle on grandit.
>
> **Son prix se lit sur les cartes communes, et 6 était trop cher** *(corrigé le 2026-10-03)*. Le Hallebardier tient ses huit voisines **et marche**, pour **3** ; le Pavois encaisse trois coups et ne tient rien, pour **2**. L'Ancien fait les deux, donc 5 — moins l'immobilité, qui est un vrai défaut : il ne suit pas son héros, il ne va pas fermer une case, il ne tient que le sol où il est planté. **4.**

> **Les bois ne sont pas réservés au blanc** *(ACTÉ le 2026-10-03)*. Un Druide vert sans aucun rapport avec une forêt ne tient pas debout. Ce qui sépare les deux couleurs n'est pas la forêt, c'est ce qu'on en fait :
>
> | | La forêt est… |
> |---|---|
> | **Druide blanc** | **un abri qu'il plante** — elle arrête les projectiles, elle cache ses pièces, et au bout elle se lève et marche |
> | **Druide vert** | **une récolte** — chaque bois est un corps de plus, d'où qu'il vienne |
>
> *Sous-bois* récolte **tous** les bois libres du plateau : ceux qu'un adversaire a plantés, et ceux que la carte du plateau portait déjà. C'est la carte qui dit le mieux *« en avoir plus »*, et elle ne demande **aucun déclencheur** — elle agit tout de suite.
>
> **Son prix est un pari.** Sur un plateau sans forêt elle ne fait rien ; sur une carte boisée elle peut poser six corps pour 4 cristaux. Les deux boutons si ça dérape : **la borner à trois corps**, ou ne récolter que les bois **voisins de tes unités**.
>
> *(L'autre version proposée le 2026-10-03, non retenue : « au début de chacun de tes tours, un bois pousse à côté d'un de tes minions » — le vert plantant lentement et gratuitement ce que le blanc plante vite et cher. Elle demandait le déclencheur, et elle refaisait le métier du blanc au lieu d'en inventer un.)*
>
> **Croissance, elle, n'attend presque rien** : ce qu'un camp gagne au début de son tour est déjà **déduit**, et somme déjà ce que ses pièces donnent *(`crystalsGained`)*. Il manque un changement qui s'écrit sur un camp et ne finit jamais.

**Notes de conception**

- **Le vert n'a pas de sortie de secours.** Un Druide mono-vert compte sur son trait et sur **Pousse** à 1 — c'est peu cher, et c'est voulu : la vraie condition, c'est **d'avoir un minion au bon endroit**, ce qui se prépare plusieurs tours à l'avance. Même logique que le Voleur (§5.2).
- **Deux cartes définitives, et ce sont les deux à surveiller** : *Croissance* et *Ramure*. Ce sont les seules du fichier qui changent quelque chose **pour toujours**, et rien ne les borne par le haut — deux *Croissance* montent le maximum de deux. Leur prix et les tours qu'il faut y consacrer sont tout ce qui les tient.
- **Sous-bois est la carte la plus variable du fichier.** Son rendement ne dépend ni de son prix ni de son tour, mais **du plateau** : rien sur une plaine, six corps dans une forêt. C'est intéressant et c'est risqué — à relire dès qu'on aura des cartes de plateau boisées.

---

## Le test qui décide de tout : les deux blancs

Le Prêtre et le Druide ont tous les deux du blanc, et ce sont **deux pools séparés**. C'est le banc d'essai du modèle (PRD §13).

> **Si leurs cartes blanches se ressemblent, le système ne vaut rien.**

Elles ne se ressemblent pas, et voici pourquoi, en une ligne :

| | Le blanc du **Prêtre** | Le blanc du **Druide** |
|---|---|---|
| **Le geste** | il **intervient** | il **laisse faire** |
| **Le moment** | **après** la perte — il défait | **avant** — il rend la perte impossible |
| **Sur le sol** | il n'y touche jamais | il en **fait pousser**, et ça reste *(Bois dur, Futaie)* |
| **Sur l'armure** | un jeton, sur **une** unité *(Onction, 1)* | un jeton sur **neuf cases** à la fois *(Écorce, 2)* — les deux peuvent protéger leur héros |
| **Sur la mort** | il **ramène** l'unité *(Relève, Résurrection)* | il fait pousser **autre chose** à sa place *(Cycle)* |
| **Contre la poussée** | il **remet** l'unité où elle était *(Rappel)* | l'unité **ne bouge pas** *(Racines)* |
| **Son gros sort** | *Résurrection*, 4 — un mort revient | *Animation*, 6 — la forêt se lève et marche |

**On devine la classe sans lire son nom.** Le Prêtre agit sur le passé, le Druide sur le sol. C'est le critère que le PRD §13 pose, et il est tenu sur ces **quatorze** cartes.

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
- **2026-10-03** — **Le blanc du Druide est refait en entier.** Il ne donnait que de l'armure, et sa carte à 1 était une *Onction* rabotée : séparer deux cartes **en retirant** quelque chose à l'une donne toujours une carte plus faible au même prix. Le kit devient **le bois** : *Bois dur* en plante un, le *Gardien du bosquet* en pousse un par tour gratuitement, *Futaie* en plante huit, et l'**Animation** les lève et les fait marcher. *Symbiose* et *Grand chêne* retirés, *Écorce* ajoutée — le premier **sort de zone** du jeu.
- **2026-10-03** — **Un prix peut dépasser 4.** Rien ne l'interdisait : l'échelle va de 1 à 10, le plafond de cristaux est 10, et au tour *n* on a *n* cristaux *(PRD §8.1)*. L'*Animation* est à **6**, et le vrai frein aux cartes chères n'est pas le prix mais **la couleur** — six cristaux consacrés en blanc, c'est un plan de deck entier.
- **2026-10-03** — **Le bois abrite, et ça change la valeur du kit.** Mesuré dans le moteur : un terrain qui arrête les rayons **n'est pas atteint** — le rayon s'arrête avant, et seule une unité voisine entre. Un plateau couvert de bois est donc **imbattable pour un adversaire à longue portée**, et rien n'y répondait. D'où la story 3.9 : **détruire un terrain**, et les unités qui **atteignent ce qui s'abrite**.
- **2026-10-03** — **Le Prêtre n'est plus seul à protéger son héros.** Le privilège posé le 2026-10-02 tombe : l'*Écorce* du Druide donne son jeton à toute unité du carré, **héros compris**. Deux cartes qui touchent la même chose ne violent pas l'ADR-17 — il interdit la même **carte** dans deux jeux, pas deux cartes qui se ressemblent. Ici elles se départagent sur la forme et le prix : une unité pour 1, neuf cases pour 2.
- **2026-10-03** — **Le noir du Druide est revu carte par carte.** *Décomposition* passe de 1 à **2** — deux corps coûtaient 3 chez le Druide vert *(Prolifération)* et 5 chez Hearthstone *(Carnivorous Cube)*. *Spores* devient **Nécrose** : elle faisait déjà ce que font les Chaînes de givre. *Ronces* ne tue plus l'unité dont elle ferme les voisines. *Vieille souche* devient un **râle d'agonie** et cesse d'être une troisième carte de croissance de portée. Et un mot neuf, le **spore** : un corps qui ne bouge jamais.
- **2026-10-03** — **Les râles d'agonie sont une famille à exploiter, et le moteur n'a aucun déclencheur.** Quatre cartes l'attendent déjà, dont le *Piège* du premier palier. La famille, les cinq formes de combo de Hearthstone et l'architecture de Duelyst — 51 râles sur une seule classe, chacun une carte qui réagit — sont dans [`piste-rales-d-agonie.md`](../planning-artifacts/piste-rales-d-agonie.md).
- **2026-10-03** — **Les Chaînes de givre endorment pour de bon.** L'unité visée **ne contrôle plus aucune case** : c'est donc une carte qui **ouvre un passage**, ce que la note du 2026-09-27 refusait. Conséquence : **Dissipation** passe de 2 à **1**, puisqu'elle ne fait que la moitié du travail. Le moteur a déjà les deux changements — `cannotAct` et `controlsNothing` —, endormir est les deux à la fois.
- **2026-10-03** — **Le vert du Druide perd la portée et gagne le revenu.** *Croissance*, *Ramure* et *Saison* en donnaient toutes les trois : **grandir en portée est au Chasseur et au Mage**. *Croissance* devient le *Wild Growth* de Hearthstone — un cristal de plus par tour, définitivement. *Ramure* **épaissit** au lieu d'allonger : huit voisines au lieu de quatre, pour toujours. *Saison* devient **Sous-bois** et **récolte la forêt** — un corps sur chaque bois libre du plateau : les bois ne sont pas réservés au blanc, le blanc les **plante et s'y abrite**, le vert les **récolte**. Et l'**Ancien** cesse d'être une phrase creuse : un arbre immobile, armure 3, qui tient ses huit voisines, à **4** et non 6 — le Hallebardier tient huit voisines et marche pour 3.
- **2026-10-03** — **Mage × noir = l'alchimiste**, idée notée : élever des hordes et les lâcher, à la Saroumane. Aucune carte encore. Et une règle posée au passage : **deux classes ont le droit d'exploiter la même mécanique** — l'ADR-17 interdit une carte partagée, pas un thème partagé.
