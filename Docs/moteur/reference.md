# Le moteur : tout ce qu'on lui passe, tout ce qu'il répond

> **Référence exacte.** Les listes de ce document sont **complètes** : le moteur n'accepte **que** ces mots-là, et ne renvoie **que** ceux-là. Tout le reste, il le refuse. Les chiffres entre parenthèses sont les comptes d'aujourd'hui.
>
> ⚠️ **Ce document se met à jour dans le même commit que le moteur.** C'est une règle du dépôt : [`doc-du-moteur.md`](../../.claude/rules/doc-du-moteur.md).
>
> Pour **jouer** une partie dans le terminal : [`simulation.md`](simulation.md). Pour les **options** des commandes : [`Docs/commandes/`](../commandes/README.md).

## Ce qu'il y a dedans

- [1. On ne parle au moteur que par une seule fonction](#1-on-ne-parle-au-moteur-que-par-une-seule-fonction)
- [1 bis. Ce qu'un camp a le droit de savoir](#1-bis-ce-quun-camp-a-le-droit-de-savoir)
- [2. Écrire une position](#2-écrire-une-position)
  - [Une pièce — `case:nom@camp` puis ses mots](#une-pièce--casenomcamp-puis-ses-mots)
  - [`ray:4:n`, en clair : **forme : portée : direction**](#ray4n-en-clair--forme--portée--direction)
  - [Du terrain — `case:mots`, sans `@`](#du-terrain--casemots-sans)
  - [Un piège posé sur une case — `case:nom@camp`, avec un nom réservé](#un-piège-posé-sur-une-case--casenomcamp-avec-un-nom-réservé)
  - [Une position complète, qui marche](#une-position-complète-qui-marche)
- [3. Les dix actions](#3-les-dix-actions)
- [4. Les trente refus](#4-les-trente-refus)
- [5. Les quarante-huit événements](#5-les-quarante-huit-événements)
  - [Le tour](#le-tour)
  - [Les pièces](#les-pièces)
  - [Les cartes et le plateau](#les-cartes-et-le-plateau)
  - [La fin](#la-fin)
- [6. Comment une carte est écrite](#6-comment-une-carte-est-écrite)
  - [L'unité qu'une carte pose](#lunité-quune-carte-pose)
  - [Un sort : des choix, puis des effets](#un-sort--des-choix-puis-des-effets)
  - [Avant de jouer : `problemsWith(cartes, réglages)`](#avant-de-jouer--problemswithcartes-réglages)
  - [Savoir où le joueur a le droit de cliquer : `squaresFor`](#savoir-où-le-joueur-a-le-droit-de-cliquer--squaresfor)
- [7. Ce que le moteur ne connaît pas](#7-ce-que-le-moteur-ne-connaît-pas)
- [8. Tous les mots du moteur, et leur nombre](#8-tous-les-mots-du-moteur-et-leur-nombre)

## 1. On ne parle au moteur que par une seule fonction

```
play(partie, action)  →  { partie d'après, événements }
```

C'est tout. **Il n'y a pas d'autre fonction pour jouer.** On lui donne une partie et une action ; il rend une **nouvelle** partie et la liste de ce qu'il a fait. Il ne modifie jamais la partie qu'on lui a donnée — on garde l'ancienne si on veut.

Une action **refusée** rend la partie **inchangée** et un seul événement, `refused`, qui dit pourquoi.

## 1 bis. Ce qu'un camp a le droit de savoir

Une partie porte **tout** : les deux mains, les deux pioches **dans l'ordre où elles seront piochées**, et la graine dont sort chaque tirage. **Rien de tout ça ne doit arriver à un joueur.** Deux fonctions font le tri, et c'est le moteur qui le fait — pas le serveur, qui ne fera que transporter la distinction.

```
matchSeenBy(partie, camp)           →  la partie telle que ce camp la voit
eventsSeenBy(événements, camp, par) →  ce que ce camp a le droit qu'on lui dise
```

### Ce que `matchSeenBy` change, et rien d'autre

| | |
|---|---|
| **`sides`** | la main et la pioche de l'autre camp deviennent deux nombres, `inHand` et `inDeck`. **Le camp qui regarde garde sa main** — et pas sa pioche : son ordre est ses prochaines cartes |
| **`cards`** | seulement les cartes que ce camp peut connaître : les siennes, celles qui ont été **jouées**, celles dont une pièce du plateau est faite, celles qu'une réaction posée a signées, et ce que celles-là **amènent** |
| **pas de `draws`** | **la graine n'est pas là.** Ni vidée ni remplacée : absente, pour que rien ne puisse la lire |
| **`board`** | le **plateau en vigueur** — `boardInForce` : les caractéristiques de chaque pièce y sont déjà calculées —, et **sans les objets que l'autre camp cache** : leur case est vide, pas « il y a quelque chose » |
| **`seenBy`** | le camp à qui cette vue est destinée |

**Tout le reste est identique** : le tour, la phase, les réglages, ce qui dure, ce qui réagit. Tout ça vient de cartes jouées face visible, ou se lit sur le plateau — et ce qui est sur le plateau est vu de tous *(PRD §3.1)*.

⚠️ **Une vue ne se rejoue pas**, et c'est le compilateur qui le garantit : `play(vue, action)` ne compile pas. **Deux raisons, et chacune suffit à elle seule** *(mesuré le 2026-12-13, en remettant les champs un par un et en interrogeant les types)* : `sides` ne porte plus de pioche, donc un `SideSeen` n'est pas un `SideState` ; et il manque `draws` et `shown`. Donc retirer **un** de ces mots de l'`Omit` ne fait pas compiler la vue pour autant — les deux barrières sont indépendantes. Et ce qui s'en aperçoit est **`npm run typecheck`**, jamais `npm test` : vitest ne vérifie pas les types.

### Les cinq événements qu'un camp ne reçoit pas

`eventsSeenBy` reçoit **qui a joué** — `par` — parce qu'un refus est la réponse à celui qui a envoyé l'action, et qu'il porte cette action.

| Retiré, pour le camp d'en face | Ce qu'il dirait |
|---|---|
| `drew` | l'identifiant de la carte piochée |
| `discarded` · `kept` | la carte que le Chambellan jette ou garde |
| `laid` | la case où un objet vient d'être posé — et un objet peut être caché |
| `refused` | l'action refusée, carte comprise |

**Retiré en entier, jamais amputé** : un événement dont on aurait ôté la carte serait un événement que le moteur ne produit jamais. Ce que le camp d'en face a besoin de savoir est dans l'état — `inHand` dit que la main a grossi, et un objet qui n'est pas caché est sur le plateau.

### La mémoire de ce qui a été montré — `shown`

Une partie garde la liste des cartes **jouées**, par identifiant, et ne la vide jamais. Elle existe pour une seule raison : une carte qui ne laisse rien derrière elle — un Bélier, une Dissipation — ne se retrouve nulle part sur le plateau, et le camp d'en face doit pouvoir nommer ce qui vient d'être joué.

## 2. Écrire une position

Une position décrit tout ce qui est sur le plateau. **Un morceau par case**, séparés par des espaces. Trois sortes de morceaux, et c'est le `@` qui les distingue.

### Une pièce — `case:nom@camp` puis ses mots

```
e1:hunter@lower/move-1/hero:hunter
│  │      │     │      └── c'est le héros, de la classe « hunter »
│  │      │     └── il marche d'une case par tour
│  │      └── il est au camp bas
│  └── son nom sur le plateau
└── sa case
```

**Le nom est libre.** Une pièce posée par une carte porte l'identifiant de la carte — `archer`, et `archer-1` pour la deuxième. Le héros ne vient d'aucune carte : on le nomme soi-même, et le plus clair est de lui donner le nom de sa classe.

**Les deux camps s'appellent `lower` et `upper`** — le bas tient les rangées 1 et 2, le haut les rangées 7 et 8. Jamais « blanc » et « noir » : la couleur ne veut rien dire ici.

Les mots qu'une pièce peut porter, séparés par des `/` :

| Le mot | Ce qu'il dit |
|---|---|
| `ray:4:n` | **ce qu'elle atteint** : la forme, la portée, la direction — voir juste en dessous |
| `cross:1` | pareil, et une croix n'a pas de direction : elle tient ses quatre voisines quoi qu'il arrive |
| `move-2` | sa **vitesse** : deux points de déplacement par tour. Sans ce mot, elle ne bouge pas du tout |
| `armor-3` | elle encaisse **trois coups** avant de mourir. Sans ce mot, aucun |
| `damage-3` | **son coup retire trois jetons** d'armure *(4.6)*. Sans ce mot, **un** — ce que tout coup a toujours retiré — et un coup qui en retire exactement ce que la pièce porte la laisse **debout à zéro**. Deux au moins : écrire `damage-1` répéterait la règle |
| `color-green` | **une couleur que sa carte coûte** *(4.7)*. Un mot par couleur — `color-green/color-white` pour une pièce bicolore —, parce qu'une position s'écrit en mots séparés par des espaces et des `+`. Sans ce mot, **aucune couleur** : c'est le cas du héros, qui ne vient d'aucune carte, et de toute carte **grise**, le gris étant l'absence de couleur |
| `kind-shooter` | **ce que la pièce est** *(4.10)* — `kind-melee` · `kind-shooter` · `kind-caster`. Un mot par catégorie, comme `color-green`, parce qu'une carte en porte une **liste** : `kind-shooter/kind-melee` pour une créature hybride. ⚠️ **Refusé sur un héros** *(tranché le 2026-12-13 : « refuse le mot sur un héros »)* : sa **classe** dit ce qu'il est, et ce mot était accepté, réaffiché, et jamais lu — `hero:warrior/kind-shooter` affirmait qu'un Guerrier tire, et le moteur continuait de le traiter en frappeur. Sans ce mot, la pièce **ne dit rien de ce qu'elle est** — trois cas, et trois seulement : le **héros**, dont la **classe** répond pour lui ; une pièce d'une **position écrite à la main**, comme le mat `checkmate-in-the-corner` que le jeu livre, dont les pièces ne viennent d'aucune carte ; et une unité fabriquée par un **test**. ⚠️ **Une pièce qu'une carte a posée en porte toujours** — invoquée par un sort *ou* déployée au tour zéro : les deux recopient ce que la carte imprime, et le validateur refuse une carte qui n'imprime rien. Une catégorie ne s'écrit **pas deux fois** |
| `hero` | c'est le héros de son camp. **Il en faut un par camp** |
| `hero:hunter` | le héros, et sa **classe** — `warrior`, `mage`, `hunter`, `thief`, `priest`, `druid`. ⚠️ **Sur un héros, la classe l'emporte sur la forme écrite** — voir juste en dessous |
| `line` | elle va **en ligne droite** et saute ce qui est en chemin — seule la case d'arrivée doit être libre |
| `nothing-after-moving` | le tour où elle a marché, **elle ne tient aucune case** |
| `follows` | elle peut **avancer avec son héros**, gratuitement |
| `lets-hero-through` | **en échec seulement**, elle échange sa case avec son héros |

> ### ⚠️ Et c'est aussi sa classe qui dit **où il peut aller**
>
> Cinq héros sur six marchent d'**une** case. Le **Mage** va jusqu'à **deux**, et **rien n'est en chemin** : il saute par-dessus les pièces et le terrain, seule la case d'arrivée compte — libre, et non tenue par l'ennemi *(3.17)*.
>
> ```
>                      au centre      au bord      dans un coin
> marche d'1 case          8             5             3
> saute à 2 cases         24            14             8
> ```
>
> **Et aucun sol ne retient le Mage** : une case chère à quitter garde les autres plusieurs tours, lui part au premier.
>
> Deux autres traits touchent le pas : le **Chasseur** marche **une seconde fois** dans le tour, **gratuitement**, à condition que la case d'arrivée soit strictement plus loin de **chaque** ennemi ; le **Guerrier** est le seul à finir son pas sur une case tenue, et **ce pas emmène son coup** — une activation pour les deux.

> ### ⚠️ Sur un héros, la forme écrite ne tient rien — sa classe décide
>
> **Un héros n'a pas de carte : c'est sa classe qui lui donne sa portée** *(3.13)*. Donc écrire `star:4` sur un Prêtre ne lui donne pas 24 cases : il en tient **8**, celles de son pouvoir. Écrire `ray:7:e` sur un Mage ne lui en donne pas 7 : il en tient **16**.
>
> **Une seule chose est relue sur ce qui est écrit : la direction.** Un héros Chasseur écrit `ray:1:e` tire vers l'est — avec la portée **4** de sa classe, pas la portée 1 écrite. Et un héros Chasseur sans direction écrite **vise l'ennemi** : le camp bas regarde le nord, le haut le sud.
>
> Les six portées, classe par classe, sont dans [`Docs/classes/README.md`](../classes/README.md). Ce qu'un héros tient se relève avec `npm run show-board control`.

### `ray:4:n`, en clair : **forme : portée : direction**

C'est le mot le plus important, et le moins évident. Il dit **quelles cases la pièce atteint** — donc lesquelles elle **tient**, donc où le héros d'en face ne peut pas aller. *(Sur un héros, voir l'avertissement ci-dessus.)*

```
ray : 4 : n
 │    │   └── vers le nord — une des huit directions : n ne e se s sw w nw
 │    └── sur quatre cases
 └── en ligne droite
```

Les six formes (6) :

| La forme | Les cases qu'elle atteint | A-t-elle une direction ? |
|---|---|---|
| `ray` | une **ligne droite**, dans la direction donnée | **oui, obligatoire** |
| `forwardDiagonals` | les **deux diagonales avant** | **oui** |
| `cone` | un **cône** qui s'élargit devant elle | **oui** |
| `cross` | ses voisines en **croix** — haut, bas, gauche, droite | non |
| `star` | ses **huit** voisines | non |
| `nothing` | **aucune** case — une pièce qui occupe la sienne et c'est tout | non |

**Une forme sans direction en refuse une**, et une forme qui en demande une sans en recevoir est refusée aussi. Écrire `cross:1:e` est une faute, pas un détail : ça donnerait en silence les quatre **diagonales**.

### Du terrain — `case:mots`, sans `@`

Le terrain se dit par **ce qu'il fait**, jamais par le nom d'une carte. Plusieurs mots se collent avec des `+`.

| Le mot | Ce qu'il fait |
|---|---|
| `blocks-all` | **personne** n'entre sur cette case |
| `blocks-lower` | le camp **bas** n'entre pas ; le haut, si |
| `blocks-upper` | l'inverse |
| `blocks-sight` | **aucun tir ne traverse** — et celui qui s'y tient n'est atteint que depuis une case voisine. ⚠️ **Sauf s'il s'est exposé** *(4.9)* : agir de loin depuis un abri le fait sortir de ce que le terrain cache |
| `protects` | **personne n'y est frappé, et qui s'y tient ne frappe rien à côté de lui** *(3.9)*. ⚠️ **Mais agir de loin depuis l'abri le perd** *(4.9)* : voir §2, la forteresse. Et ce terrain **élève**, donc il retire les cases voisines de qui s'y tient, et il donne la portée que `rules.shelterRangeBonus` dit |
| `cost-2` | **en sortir** coûte 2 points de déplacement *(voir ci-dessous)* |
| `range-up-1` | qui s'y tient atteint **une case de plus** — ⚠️ **seulement s'il tire ou lance des sorts** *(4.9)*, un frappeur ne gagne rien de la hauteur. ⚠️ **Et un terrain qui élève RETIRE les cases voisines** à son occupant : il ne frappe pas ce qui est à ses pieds |
| `range-down-1` | une case de moins |
| `gives-crystal-1` | **ce que le terrain donne au CAMP qui le tient** *(3.12)* — un cristal de plus au début de son tour. À ne pas confondre avec `range-up-1`, qui va à la **pièce** qui s'y tient |
| `name-wood` | **comment ce terrain s'appelle** *(3.16)*. Le moteur ne le lit jamais : il le **compare** au mot qu'une carte imprime, comme il compare `white` et `black` sans savoir ce qu'est une couleur. Sans ce mot, le terrain est **anonyme**, et aucune carte qui nomme un terrain ne peut le toucher |

**`cost-2` est ce qu'il coûte de QUITTER la case, pas d'y entrer.** On y entre pour le prix normal, et on y reste collé. Une pièce qui a **1** point de déplacement met donc **deux tours** à en sortir : elle met son point de côté le premier tour sans bouger, et part le second.

> **Le moteur ne connaît que le nombre.** `cost-2` n'est pas « un marais » : c'est `moveCost: 2`. « Marais », « boue », « forêt » sont les noms que le [PRD](../PRD.md) donne à certaines combinaisons de ces mots — le moteur n'en sait rien et n'a pas à en savoir. Une « forêt », par exemple, c'est `blocks-sight+cost-2`.
>
> **Et `name-wood` ne change rien à ça** *(3.16)*. Le nom ne dit pas ce que le terrain fait : ce sont toujours les autres mots qui le disent. Il sert à **une seule chose** — qu'une carte puisse dire de quel terrain elle parle, pour qu'un Bélier casse une forteresse sans toucher un bois. Aucune règle du moteur ne lit ce mot ; il est comparé, et c'est tout.
>
> **Et `gives-crystal-1` est le seul mot qui parle du camp** *(3.12)*. Tous les autres parlent de la case ou de la pièce qui s'y tient. Celui-ci dit ce que **le camp** gagne tant qu'une de ses pièces est dessus — à qui la case appartient ne s'écrit nulle part, c'est lu sur l'occupant à chaque fois, exactement comme pour une forteresse. Une case vide ne donne rien à personne, et deux cases tenues s'additionnent.
>
> ⚠️ **Il s'écrit `name-wood` et pas `wood` tout court**, bien que le mot nu se lise mieux. Un mot nu ferait de **tout mot inconnu un nom de terrain**, et `block-sight` tapé avec une lettre en moins deviendrait en silence un terrain appelé « block-sight » au lieu de l'erreur qu'il est aujourd'hui.

### `protects` — la forteresse, et ce qu'elle échange

**L'abri total contre la passivité totale.** Une seule propriété, parce que les deux moitiés sont **un seul marché** : un terrain qui abriterait sans faire taire serait une tourelle que rien ne répond.

> ### ⚠️ Depuis la story 4.9 : **agir de loin depuis l'abri, c'est le perdre**
>
> Tirer ou lancer un sort depuis une forteresse pose le changement **`exposed`** sur la pièce, pour **son tour et celui de l'adversaire**. Tant qu'il tient, l'abri ne la cache plus — mais **seulement de loin** : un coup porté d'une case voisine n'entre jamais.
>
> ⚠️ **Et s'exposer lève aussi l'abri** *(tranché le 2026-12-12 : « Un tir OU un sort »)*. Une forteresse porte aussi `blocks-sight` : un rayon s'arrête **avant** elle, donc sans ça **aucun coup** n'aurait pu répondre et seuls les lanceurs de sorts auraient pu punir. Tant que la pièce se tait, elle est cachée de tout tir ; le tour où elle agit de loin, **un archer la trouve**. Le terrain continue d'arrêter un rayon qui ne fait que **passer** — ce qui est levé, c'est le fait de cacher, pas le mur. *(`coverMask(terrain, units)`.)*
>
> ⚠️ **Un pouvoir de pièce expose comme une carte** *(tranché le 2026-12-12)*, bien qu'il ne coûte ni cristal ni activation : ce qui compte est qu'il agisse sur ce qui se passe **hors** de l'abri.
>
> ⚠️ **Et l'échec voit l'exposition** *(tranché le 2026-12-12 : « oui et rappel il peut donc être tué par un sort du héros adverse ou un coup du héros adverse »)*. Un héros qui agit de loin depuis sa forteresse peut y être mis en échec, donc maté — et **la sanction du §4.3 le tue à la fin de son propre tour**. ⚠️ **Mais une pièce voisine ne menace rien** : un coup porté d'à côté n'entre jamais, donc il ne met pas en échec non plus — sans quoi un hallebardier collé au mur tuerait avec un coup qu'il n'a pas le droit de porter.

| Ce que ça fait | Comment le moteur le dit |
|---|---|
| **aucun coup ne l'atteint**, pas même d'une case voisine — ⚠️ **sauf si elle s'est exposée**, et alors seulement **de loin** *(4.9)* | le refus `targetIsProtected`, levé par le changement `exposed` pour un attaquant qui n'est pas voisin |
| **aucun sort ne CHOISIT la pièce qui s'y tient** — ni ennemi, ni ami — ⚠️ **sauf si elle s'est exposée** *(4.9)* | `squaresFor` ne propose pas la case ; un clic dessus est un `badChoice`. ⚠️ **Conséquence mesurée le 2026-12-12** : un héros abrité ne peut pas même se viser lui-même |
| **la case n'est tenue par personne** — donc ni échec, ni mat, ni sanction — ⚠️ **sauf si son occupant s'est exposé** *(4.9)*, et alors elle est tenue par ce qui la vise **de loin**, jamais par une pièce voisine | `board.sheltering()` laisse de côté les abris dont l'occupant est exposé ; `controlOfSide` retire en plus à chaque pièce les abris qui la **touchent** |
| **qui s'y tient ne tient ni ne frappe les cases qui la touchent** | `controlOf` retire les voisines ; frapper suit, puisqu'une unité frappe là où elle tient |

**Trois conséquences, voulues :**

- un **corps** — un piquier, qui n'atteint que ses voisines — n'y tient rien et n'y frappe rien : **il doit sortir pour se battre** ;
- un **archer** y tire par-dessus le mur, mais pas sur le pied du mur ;
- un **héros** y frappe ce que sa classe atteint **au-delà de ses voisines**, comme n'importe quelle pièce : un Chasseur y tire par-dessus le mur, un Guerrier — qui ne frappe que ses voisines — n'y frappe rien. *(Jusqu'au 2026-10-16 cette ligne disait « un héros n'y frappe rien » : c'était vrai quand un héros frappait ses voisines et rien d'autre, et la story 3.13 l'a rendue fausse.)*

**Deux choses que la protection ne fait PAS, et il faut les dire** *(précisé le 2026-10-09, après la seconde relecture : le document promettait plus que le code ne fait)* :

| Ce qui passe quand même | Pourquoi |
|---|---|
| **sortir de l'abri** — un héros se téléporte hors de sa forteresse *(Clignotement, Retraite)* | ces cartes choisissent **une case**, pas une pièce : le héros est nommé par l'**effet**. Et l'abri arrête ce qui **entre**, pas ce qui sort |

**Et ce qui ne passe pas du tout : un objet de case.** On n'en pose **aucun** dans une forteresse *(tranché le 2026-10-09)* — un piège y tuerait celui qui vient s'abriter. Toute carte qui pose un objet doit demander `protectsNobody`, et le validateur la refuse sinon : c'est le problème `mayShelter`.

**La CASE reste visable.** Une carte qui détruit un terrain nomme une **case**, pas une unité — sinon rien ne pourrait répondre à une forteresse. ⚠️ Et un sort **traversant** est à venir, qui ignorera cet abri : il n'a pas encore de mot *(noté le 2026-10-09)*.

**À qui elle est ne s'écrit nulle part.** Une forteresse vide est ouverte aux deux camps ; celui qui y met une unité la conquiert, et elle se referme sur l'autre. C'est **lu** sur l'occupant à chaque fois par `boardInForce`, comme une aura est lue sur sa pièce *(ADR-15)*. Donc la position écrit `blocks-sight+protects`, et jamais le camp.

**Et un héros qui s'y terre n'est jamais mat — tant qu'il s'y tait.** Rien n'atteint la case, donc il n'est pas en échec, donc ni sanction ni mat. ⚠️ **Mais agir de loin depuis l'abri le découvre** *(4.9, voir §2)* : ce qui le vise de loin tient alors sa case, et il est en échec, maté et puni comme partout ailleurs. **Deux réponses, donc** : **raser le sol sous lui** — l'effet `raze` —, ou **attendre qu'il agisse**. Ni l'une ni l'autre n'est une exception écrite dans la règle du mat. Il sera dit **acculé** *(`cornered`)* s'il ne peut aller nulle part, et ça ne termine rien.

### Un piège posé sur une case — `case:nom@camp`, avec un nom réservé

```
b2:killer@lower
```

Un **objet de case** attend sur une case, agit une fois, et disparaît. C'est la troisième chose qu'une case peut porter, à côté d'une pièce et du terrain. Un seul existe aujourd'hui : `killer` (1) — le piège du Chasseur. Il tue le premier **minion** ennemi qui entre sur la case, il ne touche **jamais** un héros, et il ignore les pièces de son propre camp.

`killer` est un mot **réservé** : aucune carte ne peut s'appeler comme ça, sinon on ne saurait plus si `b2:killer@lower` est un objet ou une pièce.

#### `/hidden` — un objet que l'autre camp ne voit pas *(3.14)*

```
b2:killer@lower/hidden
```

**C'est la seule chose du plateau qui ne soit pas vue des deux camps** *(PRD §3.1, acté le 2026-10-21)*. Sa case est **vide** pour l'autre camp — pas « il y a quelque chose ici », rien du tout —, et seul le fait qu'il serve le révèle.

**Donc une position se lit depuis un camp**, et c'est le second argument de `renderPosition` :

| L'appel | Ce qu'il rend |
|---|---|
| `renderPosition(board)` | **la vérité entière**, `/hidden` compris — ce que le journal d'une partie garde, sinon elle ne se rejoue plus |
| `renderPosition(board, 'upper')` | ce que le camp haut voit : les objets cachés du bas n'y sont **pas écrits du tout** |

⚠️ **La forme canonique n'est donc plus unique** : elle l'est **pour un camp donné**. Écrire ce qu'un camp voit, le relire et le réécrire redonne la même ligne — mais les deux camps n'ont pas la même.

⚠️ **Et un objet caché ne tient aucune case** — comme tous les objets : le contrôle se lit sur les unités, jamais sur les objets. C'est ce qui garde un mat lisible : on perd une **pièce** sur une surprise, jamais la partie.

### Une position complète, qui marche

```
e1:hunter@lower/move-1/hero:hunter c4:archer@lower/ray:4:n f6:pikeman@upper/cross:1 e8:mage@upper/move-1/hero:mage
```

Un héros Chasseur en e1, un archer en c4 qui tire vers le nord sur quatre cases, un piquier adverse en f6 qui tient ses quatre voisines, un héros Mage en e8.

## 3. Les dix actions

Toutes portent `by` : le camp qui joue. **Un camp ne joue qu'à son tour**, sinon c'est `notYourTurn`.

| L'action | Ce qu'elle porte en plus | Ce qu'elle coûte |
|---|---|---|
| `endTurn` | — | — · **c'est là que le moteur regarde si quelqu'un est mat** |
| `resign` | — | — |
| `consecrate` | `color` | — · le moteur l'**attend** au début de chaque tour |
| `move` | `from`, `to`, et `bring?` — les Escortes emmenées, chacune `{ from, to }` | **une activation** — sauf **le second pas du Chasseur**, qui ne coûte rien *(3.17)* |
| `attack` | `from`, `target` — **une seule case, même quand le coup en touche deux** : le Guerrier en balaie deux, et le moteur **tire la seconde au sort** parmi les ennemis à sa portée *(3.17)*. ⚠️ **Un coup de héros ne tue pas toujours** : le Prêtre **endort**, le Druide **immobilise**, le Voleur **empoisonne** — ces trois-là répondent `held` au lieu de `killed`. Les deux premiers n'achèvent jamais le héros d'en face ; **le poison, si**, à sa date *(3.18)* | une activation |
| `face` | `from`, `facing` | une activation — tourner n'est pas marcher |
| `playCard` | `card`, `choices` *(les cases cliquées, dans l'ordre que la carte demande)*, `pay` *(les cristaux donnés)*, `facing?` | des **cristaux** |
| `usePower` | `from`, `choices` | **rien** — mais une fois par tour et par pièce |
| `keep` | — | — · la réponse au Chambellan |
| `timeout` | — | — · la pendule à zéro, envoyée par l'écran ou le serveur |

**Une case s'écrit `a1` à `h8`** partout, et le moteur refuse tout le reste.

## 4. Les trente refus

Un refus est **un nom**, jamais une phrase. La partie ne bouge pas.

| Le refus | Quand |
|---|---|
| `matchIsOver` | la partie est finie |
| `notYourTurn` | ce n'est pas à ce camp de jouer |
| `unknownAction` | ce n'est pas une des dix |
| `unknownSide` | ce n'est ni `lower` ni `upper` |
| `nothingToConsecrate` | aucun cristal n'attend de couleur |
| `unknownColor` | cette couleur n'est pas dans les réglages |
| `awaitingConsecration` | un cristal attend sa couleur : rien d'autre ne passe |
| `awaitingDiscard` | le Chambellan attend sa réponse : rien d'autre ne passe |
| `nothingToKeep` | `keep` alors que rien n'est en attente |
| `nothingToDiscard` | jeter une carte hors de l'attente du Chambellan |
| `notEnoughActivations` | plus d'activation ce tour |
| `notYourUnit` | cette pièce n'est pas à ce camp |
| `alreadyMoved` | cette pièce a déjà marché ce tour |
| `outOfReach` | elle ne peut pas aller là |
| `squareIsControlled` | le **héros** ne va pas sur une case que l'ennemi tient |
| `nothingToAttack` | il n'y a rien à frapper là |
| `heroIsNotATarget` | cette carte ne vise pas un héros |
| `targetIsProtected` | **elle est dans une forteresse** : aucun coup n'y atteint personne, pas même d'une case voisine. Deux réponses : **raser** le sol sous elle, ou attendre qu'elle **s'expose** en agissant de loin *(4.9)* — et alors un coup venu d'une case **non voisine** passe |
| `unitIsInert` | elle vient d'arriver : elle ne marche ni ne frappe ce tour |
| `unitCannotAct` | elle est empêchée par un effet en cours — elle ne marche ni ne frappe |
| `unitCannotWalk` | **elle est immobilisée** : elle frappe toujours, et elle tient toujours ses cases ; seul le pas lui est retiré |
| `cannotFollow` | cette Escorte ne peut pas suivre là |
| `cardNotInHand` | cette carte n'est pas en main |
| `notEnoughCrystals` | les cristaux donnés ne paient pas la carte |
| `badChoice` | la case cliquée n'est pas une de celles que la carte propose — **ou** la pièce désignée ne peut pas recevoir l'effet |
| `nothingToTurn` | cette pièce ne lit aucune direction |
| `unknownFacing` | ce n'est pas une des huit directions |
| `noFacingGiven` | la carte pose ou tourne un tireur, et personne n'a dit où il regarde |
| `noPowerToUse` | cette pièce n'a pas de pouvoir |
| `powerUsedThisTurn` | elle l'a déjà déclenché ce tour |

## 5. Les quarante-huit événements

Ce que le moteur **a fait**, une ligne par chose. Il n'abrège pas. Tous portent `side`, sauf `matchOver`, `refused` et `modifierExpired`.

> ### ⚠️ L'ordre : l'action d'abord, ce qu'elle déclenche ensuite
>
> **Une action dit tout ce qu'elle fait, puis les cartes réagissent.** Depuis la 3.10, `play` applique l'action, **puis** lit ses événements pour les déclencheurs *(§6)*. Donc un pas qui déclenche un piège sort dans cet ordre :
>
> ```
> lower moves pikeman from c2 to c3
> lower spends 1 activation — 0 left     ← l'activation appartient au pas
> upper's object on c3 springs, and is gone
> killer kills pikeman on c3             ← ce que le pas a déclenché
> ```
>
> **Ça a changé avec la 3.10** : avant, le piège était cousu dans le pas, et `sprung` sortait **avant** `activationsSpent`. Qui écrit l'écran doit lire cet ordre ici, pas dans les tests.
>
> Et entre deux réactions d'une même vague, l'ordre est celui de **la case de la pièce qui réagit**, la plus petite d'abord — §6.

### Le tour

| L'événement | Ce qu'il porte en plus |
|---|---|
| `turnBegan` | `turn` |
| `crystalsReturned` | `count` — les cristaux dépensés qui reviennent |
| `crystalGained` | `count` — un par tour, plus ce que les pièces donnent |
| `consecrated` | `color`, `count` |
| `drew` | `card` |
| `deckEmpty` | — |
| `inCheck` | — · **un avertissement**, aucune règle ne s'applique là |
| `activationsSpent` | `count`, `left` |
| `turnEnded` | — |
| `initiative` | `kept` — les cristaux gris que chaque camp a gardés pour ouvrir |

### Les pièces

| L'événement | Ce qu'il porte en plus |
|---|---|
| `moved` | `id`, `from`, `to` |
| `swapped` | `id`, `with`, `from`, `to` — le Voleur, ou l'Escorte qui s'écarte |
| `followed` | `id`, `from`, `to` — une Escorte, gratuitement |
| `teleported` | `id`, `from`, `to` |
| `pushed` | `id`, `from`, `to` |
| `swappedPlaces` | `id`, `with`, `from`, `to` |
| `faced` | `id`, `facing` |
| `killed` | `id`, `square`, `by` — **ce qui l'a tuée**, et ce n'est pas toujours une pièce : l'**identifiant** de l'unité qui a frappé · le nom d'un **objet de case** — `killer`, le piège du Chasseur *(3.8)* · ou le nom d'un **changement** qui s'épuise, aujourd'hui `dies`, le poison du Voleur *(3.18)* |
| `armorGiven` | `id`, `square`, `now` — **un jeton d'armure donné** (3.11) ; `now` est ce que l'unité porte après. `side` est celui de **l'unité**, pas de qui a joué la carte |
| `armorLost` | `id`, `square`, `left`, `by` |
| `summoned` | `id`, `square` |
| `paidTowards` | `id`, `to`, `paid`, `needed` — elle met de côté et ne bouge pas |
| `paymentLost` | `id` — elle a quitté la case pour laquelle elle payait |

### Les cartes et le plateau

| L'événement | Ce qu'il porte en plus |
|---|---|
| `cardPlayed` | `card` |
| `crystalsSpent` | `colors` |
| `grounded` | `square` — du terrain posé |
| `razed` | `square` — **le terrain est parti**, tout de suite et pour toujours |
| `laid` | `square` — un objet posé |
| `sprung` | `square` — un objet a servi et s'en va |
| `activationGiven` | `id`, `left` |
| `powerUsed` | `id` |
| `triggered` | **`card`**, `when`, `square`, `at` — **une carte a réagi**, et `card` dit laquelle. `at` est **la case d'où elle agit**, `square` là où la chose est arrivée. Pour une réaction imprimée sur une pièce, `at` est là où **cette pièce se tenait au début de la vague** ; pour une réaction qu'un sort a posée, c'est la case du héros du camp, ou la case qu'elle retient — et **il peut n'y avoir personne dessus**, ce qui est la raison d'être de `card`. Ce qu'elle fait ensuite est dit juste après, événement par événement. *(Les deux ne diffèrent que si la même action l'a déplacée — une carte qui tue **et** échange deux pièces : elle agit alors depuis la case qu'elle a quittée, et `at` nomme celle-là. Aucune carte du dépôt ne le fait ; un test échoue si ça change.)* |
| `noSquareToPick` | `card`, `when`, `square`, `at` — elle a réagi, et **aucune case ne convenait**. Rien ne pousse. Ce n'est pas un refus : personne n'a rien tapé |
| `noSquareToTouch` | `does`, `square` — **l'effet n'a trouvé aucune case à toucher** *(3.16)*. Sa zone est revenue vide : l'Animation sur un bois isolé où quelqu'un se tient, l'Écorce dans un coin désert. Les cristaux sont partis, la carte aussi, et avant cet événement le moteur ne disait **rien** — l'écran n'avait aucun moyen de prévenir le joueur. Ce n'est pas un refus : la carte et le clic étaient permis, c'est le plateau qui était vide. **Les cinq effets qui portent une zone le disent** : `summon`, `ground`, `raze`, `raise`, `armor` |
| `cascadeStopped` | `count` — la chaîne de déclencheurs s'est arrêtée à la borne des réglages, après ce nombre de vagues de réactions. **Jamais en silence** |
| `discarded` | `card` |
| `kept` | `card` |
| `held` | `change`, `until` — un effet, et la **prise de main** à la fin de laquelle il s'en va. Une prise de main = un camp qui prend le trait ; un tour complet en vaut donc deux |
| `watchLaid` | `card`, `when`, `on?`, `at?`, `until?` — **un sort a posé une réaction** *(3.15)*. `when` est ce à quoi elle réagit ; `on` nomme la pièce à laquelle elle est accrochée, `at` la case où elle est retenue, et les deux manquent quand c'est le camp qui la porte ; `until` la date, et il manque quand elle vit aussi longtemps que la pièce — ou que la partie |
| `watchOver` | `card` — **la réaction a lâché** : sa date est venue, ou la pièce à laquelle elle était accrochée n'est plus là |
| `modifierExpired` | `change`, `on` — il s'en va |

### La fin

| L'événement | Ce qu'il porte en plus |
|---|---|
| `heroDied` | `square` — en échec à la fin de **son propre** tour |
| `checkmate` | — |
| `cornered` | — · plus de case où aller, mais **pas** en échec : ça ne finit pas la partie |
| `resigned` | — |
| `timedOut` | — |
| `matchOver` | `winner?` *(absent pour une nulle)*, `because` |
| `refused` | `action`, `because` |

**Les cinq raisons d'une fin** (5) : `resignation` · `heroDied` · `checkmate` · `timeout` · `noAttack` *(50 tours sans une seule attaque)*.

⚠️ **`winner` peut manquer sur deux d'entre elles.** `noAttack` n'en a jamais, et **`heroDied` non plus quand les deux héros meurent au même instant** — quelle qu'en soit la cause *(ACTÉ par l'utilisateur le 2026-10-19 : « de toute façon dans tous les cas »)*. La partie est alors nulle, et c'est une **issue sans vainqueur**, pas une sixième raison.

**Les trois moments d'un tour** (3) : `consecrating` *(un cristal attend sa couleur)* · `discarding` *(le Chambellan attend)* · `free` *(le tour proprement dit)*.

## 6. Comment une carte est écrite

Une carte est un objet JSON à six clés, dont quatre facultatives :

```json
{
  "id": "snare",
  "cost": { "white": 2 },
  "spell": {
    "choices": [{ "what": "square", "must": ["empty", "homeZone", "hidesNothing"] }],
    "effects": [{ "does": "lay", "where": 0, "item": "killer" }]
  }
}
```

| La clé | Ce qu'elle dit |
|---|---|
| `id` | son identifiant, en minuscules, mots joints par des tirets |
| `cost` | ce qu'elle coûte, **par couleur** : `{ "white": 2 }`, `{ "generic": 3 }` pour une carte commune |
| `unit?` | l'unité qu'elle **pose**, si elle en pose une |
| `spell?` | ce qu'elle **fait** quand on la joue |
| `heroClass?` | **à quelle classe elle appartient** *(4.1.4)* — absente, c'est une carte commune. **Le moteur ne la lit jamais** : elle était portée par le nom du fichier, et un dossier par carte l'a emportée |
| `brings?` | **ce qu'elle amène avec elle** *(4.1.4)* — une carte qu'elle peut invoquer et qu'aucune pioche ne porte. Soit les noms : `["wolf"]`. Soit une **forme** où tirer : `{ "cost": { "max": 3 }, "heroClass": "mage" }`. **Le moteur ne la résout pas** : il vérifie qu'elle nomme des cartes qui existent, et `packages/simulation` charge ce qu'elle désigne |

> ⚠️ **Une carte vit dans `packages/cards/<carte>/<version>.json`**, et le numéro de version **est le nom du fichier** *(4.1.4, [ADR-20](../architecture.md))*. On ne modifie jamais une carte : on en écrit une nouvelle version, et la partie d'hier garde la sienne.

### L'unité qu'une carte pose

`kinds` *(**ce qu'elle est** — une liste de `melee`, `shooter`, `caster` ; **obligatoire**, 4.10)* · `coverage` *(forme et portée)* · `speed` · `armor` · `damage` *(combien de jetons son coup retire — absent : un)* · `moves` *(`walk` ou `line`)* · `controlsNothingAfterMoving` · `followsHero` · `letsHeroThrough` · `gives` *(ce qu'elle donne autour d'elle)* · `power` *(un sort que le joueur déclenche, une fois par tour)* · `triggers` *(à quoi elle réagit — voir juste en dessous)*.

> ### ⚠️ `kinds` est **obligatoire**, et c'est le validateur qui le tient
>
> Tranché par l'utilisateur le 2026-12-12 : *« Toujours obligatoire »*. Une créature qui ne dirait pas ce qu'elle est ne serait visée par **aucun** choix filtré, et rien ne le signalerait. Le **Pavois** compris, qui n'a aucune portée et qui est `melee` — il ne frappe rien parce qu'il n'a aucune portée, pas parce qu'il serait d'une autre nature.
>
> **Une liste, et non un mot** : *« une liste ? si jamais une créature est hybride, il faut pouvoir prévoir le cas »*. Aucune pièce du jeu n'est hybride aujourd'hui ; la forme peut en accueillir une.
>
> ⚠️ **Une carte qui ne pose aucune créature n'écrit rien** — un sort n'a pas de créature dont parler. L'obligation porte sur l'unité imprimée, pas sur la carte.
>
> ⚠️ **Et le moteur ne lit jamais cette clé** : il lit `kindsOf(pièce)`, la **seule** question, qui répond par la classe pour un héros et par `kinds` pour une créature. Depuis cette story, c'est elle qui décide à qui un terrain donne sa portée — avant, le moteur devinait sur la portée imprimée, `>= 2`, et ce nombre était une règle de jeu dans le moteur, ce que l'ADR-04 interdit.

### À quoi une pièce réagit — `triggers`

« Quand ceci arrive, fais cela ». Une liste : une pièce peut réagir à plusieurs choses, et ses réactions partent **dans l'ordre imprimé**.

| La clé | Ce qu'elle dit |
|---|---|
| `when` | à quoi elle réagit, **une liste fermée de quatre** : `killed` *(une pièce est morte — c'est le râle d'agonie)* · `entered` *(une pièce est arrivée sur une case : marché, sauté, invoqué, téléporté, poussé, échangé — **arriver est arriver**)* · `summoned` *(une créature est arrivée d'une carte)* · `turnBegan` *(le tour de **son propre** camp commence)* |
| `within?` | à combien de cases de la pièce la chose doit s'être passée. **Absent : n'importe où sur le plateau.** `0` est sa propre case, et c'est le piège du Chasseur |
| `does` | des `choices` puis des `effects`, exactement comme un sort — **mais le joueur n'est pas là pour cliquer : chaque choix est tiré au sort** parmi les cases qu'il autorise |
| `reactsToItsOwn?` | **cette carte réagit même à ce qu'elle a provoqué elle-même**. Absent, et c'est le cas ordinaire, elle ne le fait pas — voir « ce qui arrête les réactions qui s'enchaînent », juste en dessous. Qui l'écrit doit à sa carte une borne **imprimée** |

**Le premier choix est le filtre.** Un déclencheur ne porte ni « à qui » ni « laquelle » : son premier choix dit `from: "event"`, et les mots de `Target` font le reste. Le piège du Chasseur s'écrit ainsi, et pas une ligne de sa règle n'est dans le moteur :

```json
{
  "when": "entered",
  "within": 0,
  "does": {
    "choices": [{ "what": "unit", "from": "event", "range": 0, "whose": "enemy", "role": "minion" }],
    "effects": [{ "does": "kill", "what": 0 }]
  }
}
```

Quand ce premier choix n'autorise rien — un ami est entré, ou un héros —, **le déclencheur ne part pas**, et rien n'est dit.

**L'ordre est écrit** : par la case de la pièce qui réagit, la plus petite d'abord, et un objet avant la pièce posée dessus. Jamais dans l'ordre d'une liste que le moteur construit : une partie rejouée divergerait le jour où cet ordre changerait, et le tirage avec elle.

**Qui peut réagir est fixé au début de chaque vague**, lu sur le plateau tel que cette vague l'a trouvé. Donc **une carte réagit à la mort de sa propre pièce** — un râle d'agonie, c'est d'abord « quand je meurs » — et une pièce qui vient d'arriver ne réagit pas à sa propre arrivée. Un **objet**, lui, est relu sur le plateau avant d'agir : il sert une fois et s'en va.

### Ce qui arrête les réactions qui s'enchaînent

**Une carte ne réagit pas, dans un même coup, à ce que sa propre réaction a provoqué** — [ADR-19](../architecture.md), repris de Duelyst. Chaque événement porte la liste des cartes dont les réactions y ont mené ; une carte qui s'y trouve se range.

```
 1   une pièce meurt              (le coup du joueur)          → A réagit : une créature est posée
 2   la créature arrive           posée par A                  → B réagit : la créature est tuée
 3   la créature meurt            tuée par B, posée par A      → A ne réagit pas. Fin.
```

**Ça ne vaut que dans un même coup.** Au coup suivant et au tour suivant, la carte réagit normalement : la règle borne un enchaînement immédiat, elle n'annule jamais ce que fait une carte. Rien n'est rangé sur la partie — la liste des causes se passe de vague en vague et disparaît avec le coup.

**Une carte qui veut s'enchaîner avec elle-même l'écrit sur la carte** : `reactsToItsOwn`. Et qui l'écrit doit à sa carte une borne **imprimée**, parce que le plafond ci-dessous n'est pas une règle qu'un joueur peut lire.

**Le plafond, en dernier recours** : `rules.cascadeCap` — combien de vagues de réactions un coup peut déclencher. Il couvre ce que la règle ci-dessus ne couvre pas, deux cartes qui se nourrissent l'une de l'autre ; les réglages du jeu le mettent à **64**, le nombre de cases. L'atteindre est dit, par `cascadeStopped`.

### Un sort : des choix, puis des effets

**`choices`** — ce que le joueur doit désigner, dans l'ordre. Chacun :

| La clé | Les valeurs |
|---|---|
| `what` | `square` ou `unit` (2) |
| `whose?` | `friend` ou `enemy` (2) |
| `role?` | `hero` ou `minion` (2) |
| `from?` | `hero`, `self` *(la pièce dont on déclenche le pouvoir, ou celle qui porte le déclencheur)*, `event` *(**la case où la chose est arrivée** — réservé à un déclencheur)*, ou **le numéro d'un choix déjà fait** |
| `range?` | à combien de cases de ce point |
| `sight?` | `false` : ça traverse ce qui est en chemin |
| `name?` | **de quel terrain il s'agit** — `wood` pour un incendie, `fortress` pour un Bélier *(3.16)*. Va avec `hasGround`, et le validateur le refuse sans. Absent : n'importe quel terrain convient |
| `kind?` | **ce que la pièce doit être** *(4.10)* — `melee`, `shooter` ou `caster`. Vrai si la pièce en **partage au moins une**, la même lecture que `color?` : une carte porte une liste, donc une créature hybride est touchée par une carte qui nomme l'une ou l'autre de ses catégories. Un héros répond avec la catégorie de sa classe. ⚠️ **Seulement sur un choix qui vise une `unit`** : une case n'est d'aucune catégorie, et le validateur le refuse |
| `color?` | **de quelle couleur la pièce doit être** *(4.7)* — quatre formes : **une couleur des réglages** *(`green`)* · **`same`**, ma couleur, elle en partage au moins une avec ce qui agit · **`other`**, une autre, elle n'en partage aucune · **absent**, n'importe laquelle. ⚠️ **Seulement sur un choix qui vise une `unit`** : une case n'a pas de couleur, et le validateur le refuse. ⚠️ **Et une pièce sans couleur n'est NI `same` NI `other`** — le héros ne vient d'aucune carte, et sans cette règle `other` serait vrai de lui |
| `must?` | les conditions que la case doit remplir (7) : `empty` *(personne dessus)* · `uncontrolled` *(l'ennemi ne la tient pas)* · `homeZone` *(dans son camp)* · `awayFromEnemies` *(plus loin de **chaque** ennemi qu'avant)* · `hidesNothing` *(aucun objet dessus)* · `hasGround` *(elle porte du terrain — ce que demande la carte qui détruit un terrain)* · `protectsNobody` *(elle n'abrite personne — **ce que toute carte qui pose un objet doit demander** : un piège dans une forteresse tuerait celui qui vient s'y abriter)* |

**`effects`** — ce que la carte fait, dans l'ordre. Chacun nomme les choix **par leur numéro**, à partir de 0 (15) :

| L'effet | Ce qu'il porte |
|---|---|
| `summon` | `where`, `card?`, `like?` — pose une unité : celle que la carte imprime, celle de **la carte que `card` nomme** *(4.6)*, ou **une copie de la pièce que `like` désigne** *(4.7, le numéro d'un choix qui vise une `unit`)*. La carte nommée doit être dans la partie, ce à quoi `brings` sert, et le validateur l'exige. ⚠️ **`card` et `like` s'excluent.** ⚠️ **Et une copie est sa carte posée à nouveau** : elle porte l'armure que sa carte **imprime** et non les jetons qui restaient, un identifiant neuf, et rien de ce qu'elle avait vécu |
| `ground` | `where`, `ground` — pose du terrain |
| `raze` | `where` — **retire le terrain**, tout de suite. Si un **Mur de force** était posé là, il **révèle ce que le mur cachait** *(acté le 2026-10-09)*, et le modificateur qui devait le faire s'en va avec. À ne pas confondre avec le changement `unground`, qui retire le terrain **à une date**, au balayage |
| `raise` | `where`, `card?` — **lève le terrain en créature** *(3.16)* : le terrain s'en va **et** une unité se pose — celle que la carte imprime, ou celle de **la carte que `card` nomme** *(4.6)*, sur la même case, dans le même geste. Jamais l'un sans l'autre, et c'est sa seule raison d'exister. Il exige donc les deux conditions à la fois — une case qui **porte du terrain** et une case **libre** |
| `lay` | `where`, `item`, `hidden?` — pose un objet de case ; avec `hidden`, **l'autre camp ne le voit pas** *(3.14)* |
| `armor` | `to`, `count` — **donne des jetons d'armure** (3.11). Le jeton s'écrit sur le plateau, là même où un coup vient le reprendre : rien n'expire, et il n'y a pas de modificateur |
| `kill` | `what` |
| `teleport` | `who` *(`hero` seulement, aujourd'hui)*, `to` |
| `push` | `who` — d'une case, en s'éloignant du point d'où la portée était comptée |
| `swapPlaces` | `a`, `b` |
| `giveActivation` | `to`, `count` |
| `face` | `who` — **la direction vient de l'action, pas de la carte** |
| `hold` | `change`, `on`, `turns` — fait tenir un changement un moment |
| `watch` | `trigger`, et **l'un des trois** ci-dessous — **pose une réaction que rien sur le plateau ne porte** *(3.15)*. `trigger` s'écrit exactement comme celui qu'une carte imprime sur une pièce *(plus haut)*, et il est lu par le même mécanisme |
| `discard` | — · réservé à un **pouvoir** |

**Où vit une réaction qu'un sort a posée.** Elle n'est sur aucune pièce : elle est rangée **sur la partie**, et `watchers()` la lit à côté de celles qu'une carte imprime — *deux sources, un seul lecteur*. Elle doit agir **depuis une case** — c'est de là que `within` se compte et que `from: "self"` part —, et la carte dit laquelle des trois :

| Ce que la carte imprime | D'où elle agit | Ce qui la fait lâcher |
|---|---|---|
| `on`, le numéro d'un choix qui nomme **une pièce** | la case de cette pièce | la pièce qui quitte le plateau — *Vieille souche* |
| `where`, le numéro d'un choix qui nomme **une case**, et `turns` | cette case | sa date — ce que *Cycle* retient du cadavre |
| `turns` seul | la case du **héros** du camp | sa date — *Nécrose*, *Cycle* |

**Toute réaction posée doit finir** : accrochée à une pièce, **ou** datée. Une carte qui n'imprime ni l'une ni l'autre est refusée — sans quoi elle pose une réaction que rien n'arrête, et si ce qu'elle produit peut mourir, elle se relance toute seule *(mesuré sur *Cycle* le 2026-10-19)*. **Jamais `on` et `where` ensemble** non plus, et jamais `turns` avec `on`. Et une réaction accrochée à une pièce **réagit une dernière fois à la mort de cette pièce**, exactement comme une réaction imprimée sur elle : ce qui réagit est lu sur le plateau tel que la vague l'a trouvé.

⚠️ **À une mort, le premier choix voit encore le mort.** Le premier choix d'une réaction est son **filtre**, et *« chaque minion ennemi qui meurt »* ne pourrait désigner personne si on le lisait sur un plateau d'où le cadavre a déjà été retiré. Le moteur remet donc la pièce morte sur sa case **pour ce seul choix** ; les cases que la réaction choisit ensuite sont lues sur le vrai plateau, où la case est de nouveau libre — c'est ce qui permet au spore de pousser **sur le cadavre**.

**Le terrain qu'un `ground` pose** : `blocksMovement` *(`nobody`, `everybody`, `enemies`)* · `blocksSight` · `moveCost` · `rangeBonus` · `name` *(comment il s'appellera — une carte qui plante un bois **doit le dire**, sinon ni un incendie ni l'Animation ne le trouveront jamais)*.

### Un effet qui touche plus d'une case — `zone`

Cinq effets peuvent en porter une : `summon`, `ground`, `raze`, `raise` et `armor` *(3.11, 3.16)*. **Les autres n'en prennent pas**, et le validateur refuse la clé.

```json
{ "does": "armor", "to": 0, "count": 1, "zone": { "what": "unit", "whose": "friend", "shape": "star", "range": 1 } }
```

| La clé | Ce qu'elle dit |
|---|---|
| `what` | `square` ou `unit` — **ce que l'effet touche**, et c'est la zone qui le dit, pas le choix |
| `shape` | comment elle s'étend : **`cross` ou `star` seulement**. Les autres formes lisent une direction, et une carte n'en imprime jamais *(3.6)* |
| `range` | à combien de cases, au moins 1 — et **au plus `rules.maxRange`** quand les réglages en posent un, exactement comme une portée imprimée sur une unité *(2026-10-12)* |
| `whose?` · `role?` · `must?` · `name?` | les mots d'un choix, et ils veulent dire la même chose ici |

**La case du choix est toujours dans la zone**, et ce sont les mots de la zone qui font le tri. L'Écorce est cliquée sur **une case** et donne un jeton aux **unités** amies autour ; la Futaie est cliquée sur **un minion** et pose du terrain sur les cases **vides** autour. ⚠️ **Donc avec une zone, le choix n'est que le centre** : c'est la zone qui doit dire ce que l'effet touche, et le validateur lit la zone à sa place **pour ça, et pour ça seulement** — *ce que l'effet touche*. Le **numéro** du choix, lui, est vérifié dans tous les cas, avant que la zone ait la parole : un effet nomme son choix par son numéro, et le moteur lit ce numéro. Sans cette limite, une carte qui armait avec `to: 7` et n'imprimait qu'un seul choix passait le validateur et **cassait la partie en jeu** *(trouvé par la relecture de la 3.11)*.

**Elle ne porte ni `from` ni `sight`** : d'où elle part est la case du choix que l'effet nomme, et un effet ne voyage pas jusqu'à sa case — il la touche. **Pure géométrie**, qui ne s'arrête sur aucun obstacle ; une carte qui veut une ligne dégagée le dit sur son **choix**.

**L'ordre est écrit** : par le numéro de la case, la plus petite d'abord. Neuf cases, c'est neuf événements, et une partie rejouée ne doit pas en changer l'ordre.

⚠️ **Une zone peut ne rien trouver, et alors le moteur le dit** *(3.16)*. L'Animation sur un bois isolé où quelqu'un se tient : le choix accepte la case *(elle porte un bois)*, la zone la refuse *(elle est occupée)*, et il ne reste rien à lever. L'effet rend alors **`noSquareToTouch`** et rien d'autre — les cristaux sont partis, la carte aussi, et c'est tout ce que l'écran a pour prévenir le joueur.

**Les cinq effets qui portent une zone le disent** : `summon`, `ground`, `raze`, `raise` et `armor`. Les trois premiers le 2026-10-12, les deux derniers le 2026-10-15 — une Écorce dans un coin vide et une Animation sur un bois occupé sont **le même cas**, et le moteur y répondait de deux façons.

**Ce qu'un `hold` peut faire tenir** (8) : `range` *(avec `by`)* · `controlsNothing` · `cannotAct` *(ni pas ni coup)* · `cannotWalk` *(le pas seul — elle frappe toujours et tient toujours ses cases)* · **`dies`** *(la pièce **meurt** quand il s'épuise, et l'armure ne la sauve pas — le poison du Voleur ; c'est le seul changement qui fasse quelque chose de lui-même à sa date)* · `unground` *(le terrain s'en va)* · `freed` *(un camp ne tient plus cette case)* · **`exposed`** *(4.9 — la pièce a tiré ou lancé un sort **depuis un abri**, donc l'abri ne la cache plus : ce qui vient **de loin** l'atteint, jamais ce qui frappe d'une case voisine. ⚠️ **Aucune carte ne l'imprime** : c'est le moteur qui l'écrit, dans `match/activation.ts` et `match/spell.ts`, pour **deux prises de main** — le tour de la pièce, et celui qui répond)*.

**`turns` compte les prises de main, celle en cours comprise** : `1` veut dire « jusqu'à la fin de ce tour », `2` « ce tour et celui d'en face ».

### Avant de jouer : `problemsWith(cartes, réglages)`

Elle rend **la liste** de tout ce qui ne va pas, jamais la première faute. Chaque problème porte un **nom** (23) : `unknownKey` · `missingKey` · `wrongType` · `unknownWord` · `sameIdTwice` · `badId` · `doesNothing` · `badCost` · `unknownCostColor` · `rangeTooFar` · `reachesNothing` · `cannotMove` · `noSuchChoice` · `nothingToSummon` · `holdsNoTurn` · `wrongKindOfChoice` · `givesNothing` · `mayBeTaken` · `mayCarryNothing` *(un effet détruit du terrain, et son choix n'exige pas une case qui porte du terrain)* · `mayShelter` *(un effet pose un objet, et son choix n'exige pas une case qui n'abrite personne)* · `bringsNobody` *(une carte en amène une qui n'existe pas — 4.1.4)* · `bringsInCircles` *(A amène B, B amène A)* · `bringsNothing` *(une carte tire dans une forme à laquelle aucune autre ne répond)*.

C'est ce que lance `npm run check-cards`.

### Savoir où le joueur a le droit de cliquer : `squaresFor`

On lui donne **un choix de la carte** et **l'état de la visée** — le plateau, le camp qui joue, et les cases déjà cliquées. Elle rend les cases que ce choix autorise.

L'écran l'appellera **avant** de jouer, pour allumer le plateau. Et le moteur la rappelle lui-même quand il reçoit l'action : **il ne fait jamais confiance à l'écran.**

## 7. Ce que le moteur ne connaît pas

Pour que ce qu'il **ne** fait pas soit aussi clair que le reste :

- **aucune carte.** On lui donne la liste des cartes d'une partie ; il n'en lit aucun fichier ;
- **aucun chiffre de réglage.** Les cristaux par tour, la taille de la main, la profondeur des camps : on lui donne ;
- **aucune couleur.** La liste vient des réglages ;
- **aucun nom de carte dans le plateau.** Le terrain dit ce qu'il fait, pas d'où il vient ;
- **aucune graine de hasard.** Il tire au sort *(depuis la 3.10, [ADR-18](../architecture.md))*, mais il n'invente pas de quoi : il n'importe rien, pas même `crypto`. L'écran, et demain le serveur, lui donnent une **graine** en créant la partie ; `play` reste déterministe, le hasard voyage dans l'état ;
- **aucun temps.** La pendule est ailleurs ; on lui envoie `timeout` ;
- **aucune dépendance.** Ni React, ni le DOM, ni Node : un test le vérifie.

## 8. Tous les mots du moteur, et leur nombre

| La liste | Combien | Les valeurs |
|---|---|---|
| camps | 2 | `lower` `upper` |
| directions | 8 | `n` `ne` `e` `se` `s` `sw` `w` `nw` |
| formes | 6 | `ray` `forwardDiagonals` `cone` `cross` `star` `nothing` |
| façons de se déplacer | 2 | `walk` `line` |
| classes de héros | 6 | `warrior` `mage` `hunter` `thief` `priest` `druid` |
| sortes de coup | 4 | `kills` `sleeps` `roots` `poisons` |
| objets de case | 1 | `killer` |
| actions | 10 | §3 |
| refus | 30 | §4 |
| événements | 48 | §5 |
| moments d'un tour | 3 | `consecrating` `discarding` `free` |
| raisons d'une fin | 5 | `resignation` `heroDied` `checkmate` `timeout` `noAttack` |
| effets d'une carte | 15 | §6 |
| changements qui durent | 8 | `range` `controlsNothing` `cannotAct` `cannotWalk` `dies` `unground` `freed` `exposed` |
| moments où une carte réagit | 4 | `killed` `entered` `summoned` `turnBegan` |
| conditions d'une case | 7 | `empty` `uncontrolled` `homeZone` `awayFromEnemies` `hidesNothing` `hasGround` `protectsNobody` |
| problèmes d'une carte | 23 | §6 |
| mots réservés d'une couleur | 2 | `same` `other` |
| ce qu'une pièce est | 3 | `melee` `shooter` `caster` |

**Chacun de ces nombres est vérifié par un test** — `scripts/engine-reference.test.ts`, qui lit ce tableau-ci et le confronte aux listes du moteur, par le nombre **et** par les valeurs. Ajouter ou retirer un mot fait échouer `npm test`, et celui qui le fait doit venir corriger ce tableau. *(Le test a été écrit le 2026-10-04 : cette phrase promettait jusque-là un test qui n'existait pas.)*
