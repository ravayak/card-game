# PRD — Jeu de cartes tactique sur grille

> *Nom de code : à trouver.*
> **Ce document décrit CE QU'ON FAIT** (règles, boucle de jeu, public, différenciateur). Il n'est pas technique — l'architecture vit dans [recap-projet-jeu-cartes.md](recap-projet-jeu-cartes.md).
> Conventions : **ACTÉ** = stable · **OUVERT** = à trancher · *(valeur de départ)* = chiffre proposé, à valider en jouant de vraies parties.
> Version 1 — issue des sessions de conception. Sert de base au MVP.

---

## Ce qu'il y a dedans

**Si tu ne lis qu'une chose, lis le [§4](#4-condition-de-victoire--le-cœur-du-jeu)** : c'est la condition de victoire, et tout le reste du jeu en découle.

| | Ce qu'on y trouve |
|---|---|
| [1. Vision](#1-vision) | ce qu'est ce jeu en quelques phrases |
| [2. Public & différenciateur](#2-public--différenciateur) | pour qui, et ce qui le distingue des autres |
| [3. Le plateau](#3-le-plateau) | la grille, et [**ce qu'une case peut porter**](#31-ce-quune-case-peut-porter--trois-choses-pas-une) — une unité, du terrain, un objet |
| [**4. Condition de victoire**](#4-condition-de-victoire--le-cœur-du-jeu) | **le cœur du jeu** |
| &nbsp;&nbsp;&nbsp;[4.1 Le contrôle](#41-le-contrôle) | *le héros d'en face ne peut pas y mettre les pieds* — et c'est la seule chose qui mate |
| &nbsp;&nbsp;&nbsp;[4.2 Case fermée](#42-case-fermée) | ce qui bouche une case : un corps, du terrain, du contrôle |
| &nbsp;&nbsp;&nbsp;[4.3 Échec et mat](#43-échec-et-mat) | les deux moments de la fin d'un tour, et la sanction |
| &nbsp;&nbsp;&nbsp;[4.4 Pas de pat, mais un « acculé »](#44-pas-de-pat--mais-un-état--acculé-) | pourquoi il n'y a pas de pat ici |
| &nbsp;&nbsp;&nbsp;[4.5 Un mat en deux unités](#45-illustration--un-mat-en-deux-unités) | l'exemple à lire avant de discuter du mat |
| &nbsp;&nbsp;&nbsp;[4.6 Ce qui termine une partie](#46-ce-qui-termine-une-partie) | les cinq fins, mat et nulle comprises |
| [5. Le héros](#5-le-héros) | une pièce qui meurt par sa position, jamais par des dégâts |
| &nbsp;&nbsp;&nbsp;[**5.1 Les six traits de classe**](#51-différencier-les-héros--par-la-forme-jamais-par-la-distance) | **le détail des six pouvoirs héroïques** — la table est dans [`classes/`](./classes/README.md#la-table-des-douze--six-traits-six-pouvoirs) |
| &nbsp;&nbsp;&nbsp;[5.2 Mater un Voleur](#52-exemple--mater-un-voleur-coûte-exactement-une-unité-de-plus) | ce qu'un trait coûte à l'adversaire, chiffré |
| [6. Les unités](#6-les-unités) | |
| &nbsp;&nbsp;&nbsp;[**6.1 Pas de points de vie**](#61-pas-de-points-de-vie) | **un coup tue** — l'armure encaisse des coups, jamais des dégâts |
| &nbsp;&nbsp;&nbsp;[6.2 La grille de conception](#62-ce-quune-unité-fait--la-grille-de-conception-des-cartes) | tout ce qu'une carte a le droit de faire |
| &nbsp;&nbsp;&nbsp;[6.3 Les deux règles d'équilibrage](#63-les-deux-règles-déquilibrage) | ce qu'on refuse d'écrire sur une carte |
| &nbsp;&nbsp;&nbsp;[6.4 Les grosses cartes](#64-les-grosses-cartes-dans-un-jeu-sans-points-de-vie) | comment une carte chère se justifie sans points de vie |
| [7. Les cartes](#7-les-cartes) | |
| &nbsp;&nbsp;&nbsp;[7.1 Deux pools, deux moments](#71-deux-pools-deux-moments) | les cartes communes, et celles d'un croisement classe × couleur |
| &nbsp;&nbsp;&nbsp;[7.2 La liste d'armée et la garde](#72-la-liste-darmée-et-la-garde) | ce qu'on apporte, et ce qu'on garde |
| &nbsp;&nbsp;&nbsp;[7.3 Main et pioche](#73-main-et-pioche) | combien en main, combien par tour |
| &nbsp;&nbsp;&nbsp;[7.4 L'invariant de l'anticipation](#74-linvariant-de-lanticipation) | pourquoi rien ne doit se jouer en réaction, sauf exception écrite |
| [8. Économie du tour](#8-économie-du-tour) | |
| &nbsp;&nbsp;&nbsp;[8.1 Les cristaux](#81-les-cristaux--gouvernent-la-main) | ils gouvernent la main — un par tour, une couleur à la fois |
| &nbsp;&nbsp;&nbsp;[8.2 Les activations](#82-les-activations--gouvernent-le-plateau) | elles gouvernent le plateau — **une seule par tour** |
| &nbsp;&nbsp;&nbsp;[8.3 Structure d'un tour](#83-structure-dun-tour) | l'ordre exact des étapes |
| [9. Les classes et les couleurs](#9-les-classes-et-les-couleurs) | |
| &nbsp;&nbsp;&nbsp;[9.1 Deux axes](#91-deux-axes-qui-ne-disent-pas-la-même-chose) | la classe dit quoi, la couleur dit comment |
| &nbsp;&nbsp;&nbsp;[9.2 Le verbe de chaque classe](#92-le-verbe-de-chaque-classe) | tenir · déplacer · atteindre · contourner · ramener · faire pousser |
| [10. Invariants de conception](#10-invariants-de-conception) | les règles qu'aucune carte ne doit casser |
| [11. Une partie type](#11-une-partie-type-de-bout-en-bout) | douze tours, du déploiement au mat |
| [**12. Questions ouvertes**](#12-questions-ouvertes) | **ce qui n'est pas tranché** — à lire avant de proposer une règle |
| [13. Périmètre du MVP](#13-périmètre-du-mvp) | ce qui est [inclus](#inclus), le [deuxième palier](#le-deuxième-palier--prêtre-et-druide-et-les-couleurs), ce qui est [exclu](#exclu--explicitement) |

**Les autres documents** : les cartes de classe dans [`classes/`](./classes/README.md) — **un fichier par classe** · les cartes communes dans [`cartes-communes.md`](./cartes-communes.md) · les décisions techniques dans [`architecture.md`](./architecture.md) · ce que le moteur accepte dans [`moteur/reference.md`](./moteur/reference.md).

---

## 1. Vision

Un jeu de cartes tactique sur une grille 8×8, jouable dans un navigateur, en duel.

Chaque joueur commande un **héros** et une petite armée. Le héros n'a pas de barre de vie : il meurt **par la position**, comme un roi aux échecs — quand il est menacé et qu'il ne lui reste aucune case où fuir.

Tout le jeu consiste à **fermer une à une les cases autour du héros adverse** tout en rouvrant celles qui se ferment autour du sien.

**Pitch en une phrase :** *Les échecs, si vous pouviez choisir vos pièces et lancer des sorts.*

---

## 2. Public & différenciateur

**Public.** Joueurs de jeux de cartes lassés du manque d'interaction, et joueurs de tactique au tour par tour (Into the Breach, Hero Academy, Duelyst). Amateurs d'échecs curieux d'un format plus permissif.

**Différenciateur — la mort par la position.** Aucun CCG existant ne le propose. Partout ailleurs (Hearthstone, Duelyst, Runeterra), on tue le héros adverse en vidant une barre de points de vie ; c'est une course arithmétique. Ici on le tue en l'**enfermant** : c'est un problème d'espace, et la partie a la forme d'une traque.

**Ce que ça change concrètement :**
- On ne joue pas pour « faire des dégâts », on joue pour **prendre du terrain**.
- La menace est **visible et lente à construire**, donc anticipable et donc juste.
- Le bord du plateau est mortel : l'arc dramatique d'une partie est une poussée vers le bord.
- Un joueur en difficulté n'est jamais « à 3 PV » — il est **acculé**, ce qui se lit d'un coup d'œil.

**Ce que ce jeu n'est pas.** Pas un jeu de collection à boosters. Plus proche d'un tactics avec draft d'armée que d'un CCG. Modèle économique cohérent avec ça : cosmétiques et classes, pas des paquets aléatoires.

---

## 3. Le plateau

- **ACTÉ** — Grille **8×8**, cases carrées, comme un échiquier.
- Chaque joueur a un **camp** : les rangées 1-2 pour le joueur A — le **camp bas** — et 7-8 pour le joueur B — le **camp haut**. Le moteur les nomme `LOWER` et `UPPER` ; **jamais « blanc » et « noir »**, qui ne veulent rien dire ici (voir le [glossaire](../.claude/rules/language.md)). *Combien de rangées est un réglage — `homeZoneDepth`, 2 aujourd'hui (ADR-04, le 2026-09-22). Le plateau 8×8, lui, ne l'est pas : c'est le socle du moteur.*
- **Zone d'invocation** : un joueur ne peut faire apparaître une créature que **dans son propre camp** *(rangées 1-2 / 7-8)*.
- Le bord du plateau **ferme** les cases : un héros collé au bord a 5 cases de fuite au lieu de 8, dans un coin il en a 3.

### 3.1 Ce qu'une case peut porter — trois choses, pas une

**ACTÉ — une case porte jusqu'à trois choses à la fois, et ce sont trois notions distinctes.**

| | Ce que c'est | Exemples | Durée |
|---|---|---|---|
| **Une unité** | quelqu'un se tient là | héros, minion | tant qu'elle vit |
| **Un terrain** | ce que la case **est** | marais, forêt, colline, tour de guet | permanent |
| **Un objet** | ce que la case **cache** | cristal à ramasser, piège qui paralyse | **se déclenche une fois, puis disparaît** |

Une unité peut se tenir dans une forêt qui cache un piège. Les trois ne se déduisent jamais l'un de l'autre.

**Le terrain modifie qui passe et ce que ça coûte. L'objet se déclenche quand quelqu'un arrive, puis s'efface.** C'est cette différence-là qui les sépare, pas leur thème.

**Le terrain ne contrôle rien, donc il ne mate jamais.** Ce qu'il peut faire, et chaque ligne est indépendante des autres :

| Ce qu'un terrain peut faire | Exemple |
|---|---|
| **coûter** plus qu'une case nue | un marais |
| **arrêter les rayons**, donc le contrôle — **et cacher celui qui s'y tient** | une forêt |
| **donner quelque chose à son occupant** | une colline : +1 de portée — ⚠️ **aux tireurs et aux lanceurs de sorts seulement**, et elle lui retire ses cases voisines *(ACTÉ le 2026-12-10, §3.1)* |
| **donner quelque chose au CAMP qui le tient** | une **fontaine de mana** : +1 cristal par tour *(ci-dessous)* |
| **barrer le passage** — et ce blocage peut être **asymétrique** | une **forteresse** : les siens passent, l'ennemi non |
| **abriter son occupant des tirs** — **c'est désormais l'abri, ci-dessous** | une **montagne** : qui s'y tient n'est pas atteignable à distance, mais tire normalement ; une forteresse aussi |

**ACTÉ le 2026-09-22 — une case qui arrête les tirs abrite celui qui s'y tient : c'est un abri.** Un terrain qui arrête les rayons — une forêt, un sol muré — **n'est pas visé de loin** : le rayon s'arrête **avant** lui. Celui qui s'y tient n'est frappé que **depuis une case voisine** : on voit ce qui est à côté de soi, pas ce qui se cache à quatre cases.

*(Le mot est **abri**, et pas « couvert » : « couvert » ne dit rien à qui n'a pas écrit le code, et il se confond avec « les cases couvertes » d'un tireur. Tranché le 2026-09-27.)*

Trois précisions, parce que la règle est plus étroite qu'elle n'en a l'air :

- **Une unité n'abrite personne.** Elle arrête bien un rayon, mais elle ne cache personne — surtout pas elle-même : un tireur doit pouvoir tuer le corps qui lui barre la ligne, sinon aucun tireur ne tuerait jamais rien.
- **Un abri ne protège pas de la mêlée.** Une unité voisine frappe normalement celui qui s'y tient.
- **Un sol muré abrite aussi, mais personne n'y entre** : la question ne se pose pas.

**Ce que ça change.** Une forêt devient un **refuge**, pour n'importe quel héros : traqué, il y court, et seule la mêlée l'en déloge. C'est voulu, et ça **affaiblit le mat** — d'où : peu de forêts par plateau, et elles coûtent déjà double à traverser.

*(Cette règle n'était écrite nulle part avant le 2026-09-22. Le moteur en avait donc choisi une tout seul, à l'Epic 1 — l'inverse de celle-ci : il couvrait la case de forêt, si bien qu'aucun héros ne pouvait s'y réfugier. Corrigé par la story 1.11. La « montagne » de la ligne ci-dessus reste à concevoir, mais son idée principale — abriter des tirs — est désormais celle de l'abri ; il lui restera à donner de la portée.)*

**ACTÉ le 2026-09-11 — la Barricade et la Herse sont supprimées, la mécanique reste.** Sur un plateau de 8 × 8, une carte qui ferme une case était trop forte pour la place disponible. Mais **le blocage asymétrique reste au modèle** : c'est ce dont la **forteresse** avait besoin, et elle l'a pris.

### Un terrain qui rapporte au camp qui le tient — **ACTÉ le 2026-10-21**

**Une case peut donner un cristal de plus, chaque tour, au camp dont une pièce est dessus.** C'est la **fontaine de mana**.

**À qui elle est ne s'écrit nulle part** — exactement comme pour une forteresse. Une pièce entre : le camp gagne. Elle meurt ou s'en va : il ne gagne plus. L'autre camp vient s'y poster : c'est lui qui gagne.

Quatre points, pour que la règle soit entière :

- **N'importe quelle pièce la tient**, pas seulement le héros : une seconde règle de possession serait un mot de plus pour la même idée.
- **Une case vide ne donne rien à personne.**
- **Deux fontaines tenues s'additionnent** — en tenir deux coûte deux pièces.
- **Le plafond de cristaux la borne**, comme tout ce qu'un début de tour rapporte *(§8.1)*. Une **carte** peut passer au-dessus du plafond ; un terrain qui paie chaque tour, non.

**D'où elle vient.** Du plateau, posée à l'installation comme les forteresses *(décision de l'utilisateur, le 2026-10-21 : « à priori déjà intégré au terrain mais on peut imaginer dans le futur qu'une carte pourrait créer un terrain qui donne un bonus, pourquoi pas. donc on ne l'exclut pas »)*. **Aucune carte livrée n'en pose**, et rien n'interdit qu'une le fasse un jour.

**Si elle devient trop forte, le contre est une carte qui détruit le terrain** *(même décision : « on pourra introduire éventuellement une carte plus tard qui pourrait détruire un terrain et donc annuler cet effet, s'il devient trop fort »)*. Cette carte s'écrit sans rien changer au moteur : détruire un terrain est un effet qui existe depuis la 3.9.

*(Et ce n'est pas le `+1 de portée` d'une colline, qui va à **la pièce** qui s'y tient. Deux questions, deux mots — voir [`Docs/moteur/reference.md`](./moteur/reference.md) §2.)*

### Il n'y a pas de brouillard de guerre — **ACTÉ le 2026-10-11**

> *Cette section avait été marquée ACTÉE le 2026-10-09 sans décision écrite, puis ramenée à « à confirmer » le 2026-10-10 quand la relecture a montré qu'aucune des phrases citées n'était retrouvable. **Elle est confirmée le 2026-10-11**, et le moteur garde ce qu'il faisait.*

**Tout ce qui est sur le plateau est vu des deux camps, tout le temps** : les unités, le terrain, les objets de case, les orientations des tireurs. Personne ne découvre une pièce en s'en approchant, et **rien ne se cache par la distance**.

**L'information cachée est la main et la pioche** — ce qu'un joueur *pourrait* faire, jamais ce qui *est*. C'est ce qui rend l'anticipation possible : **un mat n'est juste que si on pouvait le voir venir** (§9.2), et on ne peut pas le voir venir sur un plateau qu'on ne voit pas.

Conséquence immédiate : les **forteresses** posées à l'installation sont vues avant qu'on déploie — sinon on déploie à l'aveugle contre un terrain qui décide de la partie.

#### ✅ Mais une carte CACHE ce qu'elle pose — **ACTÉ le 2026-10-21**

> *Noté « à concevoir » le 2026-10-09, et tranché le 2026-10-21 avec la [story 3.14](../artifacts/stories/STORY-3.14-les-objets-caches.md), question par question.*

**C'est la seule exception à la règle ci-dessus, et elle est étroite** : ce qu'une carte **pose délibérément en le cachant** n'est pas vu de l'adversaire. Tout le reste — les unités, le terrain, les orientations — reste vu des deux camps, tout le temps.

| La question | La réponse |
|---|---|
| **Veut-on de l'information cachée ?** | **oui** — une position se lit **depuis un camp** |
| **Un objet caché tient-il des cases ?** | **non**, aucune |
| **Que voit l'adversaire avant qu'il serve ?** | **rien du tout** : la case est vide pour lui |
| **Qu'est-ce qui le révèle ?** | **seulement le fait qu'il serve** — pas de carte de révélation |
| **Qu'apprend l'adversaire quand il part ?** | **tout** : qu'il y en avait un, et lequel |

**Ce qui protège le mat, c'est la deuxième réponse.** Un objet caché ne ferme aucune case, donc **on ne perd jamais la partie sur une case qu'on croyait ouverte** : on y perd une pièce. Le corollaire du §9.2 — *« un mat n'est juste que si on pouvait le voir venir »* — tient entier.

> **Et aucun objet de case n'a jamais tenu de case**, caché ou non : le contrôle se lit sur les unités, jamais sur les objets *(mesuré le 2026-10-21 : `board/control.ts`, `board/check.ts` et `match/in-force.ts` ne lisent aucun objet)*. La décision ne change donc rien au moteur — elle **interdit de le changer**.

**Ce que ça coûte au reste** : une position cesse d'être **une** chaîne de caractères. Elle se lit depuis un camp, la forme canonique devient unique *pour un camp donné*, et le journal d'une partie garde la vérité entière — sinon elle ne se rejoue plus.

**Ce que ça ouvre** : le **Piège** du Chasseur devient un vrai piège, et le **Double** du Mage devient jouable — il ne fait rien d'autre que cacher **laquelle** de deux pièces identiques est le héros.

**L'absence de brouillard de guerre n'interdirait pas qu'une carte cache délibérément ce qu'elle pose.** Un piège qu'on voit n'est pas un piège : l'adversaire fait le tour.

**Ce n'est pas le cas aujourd'hui** : un **objet de case est visible des deux camps**, et le Piège du Chasseur se lit dans la notation comme le reste. C'est la décision du 2026-09-26, et elle tient.

**La mécanique a sa story : [3.14](../artifacts/stories/STORY-3.14-les-objets-caches.md).**

**Trois choses à décider le jour où on s'y met**, et aucune n'est petite :

1. **Qui voit quoi.** Aujourd'hui une position est **une** chaîne de caractères, la même pour tout le monde. Un objet caché veut dire que le plateau se lit **depuis un camp** — donc une position par point de vue, et deux façons de la dessiner. C'est le vrai coût, et il touche la commande, l'écran et le serveur.
2. **Ce qui le révèle.** Marcher dessus ? Une carte qui révèle ? Rien, et il reste caché jusqu'à ce qu'il serve ?
3. **Ce que l'adversaire apprend quand il se déclenche.** Qu'il y avait un piège là, ou aussi *lequel* ?

⏳ **Quatrième chose à décider : est-ce que l'effet de surprise est voulu ?** Un objet caché qui ferait autre chose que tuer rendrait **un mat imprévisible** — un joueur marche dessus et déclenche l'effet. C'est peut-être l'intérêt de la chose, et c'est peut-être ce qu'on ne veut pas. **Non tranché.**

*Ce que ça n'enfreindrait pas*, si on le voulait : l'invariant n° 3 (§10), *« aucune carte ne crée une menace mortelle dans le tour où elle est jouée »* — un piège posé des tours plus tôt est une menace qui existait déjà sur le plateau ; ce qui change, c'est qu'on ne la voyait pas. Et la phrase du §9.2 *« un mat n'est juste que si on pouvait le voir venir »* n'est pas un invariant : écrite le 2026-09-09 comme un corollaire sur les **sorts**, elle ne figure pas dans la liste du §10 et n'a jamais été validée à part. **Aucune des deux ne décide, dans un sens ni dans l'autre.**

### Les six terrains — **ACTÉ le 2026-10-08**

**Un terrain n'est jamais un nom** : c'est un jeu de propriétés, et le moteur ne connaît que les propriétés (ADR-05). Ces six-là sont les combinaisons que le jeu emploie.

| Terrain | barre le passage | arrête les projectiles | abrite son occupant | donne |
|---|---|---|---|---|
| **forêt** | personne | **oui** | **oui** | — |
| **montagne** | personne | **oui** | **oui** | **+1 de portée** — aux tireurs et aux lanceurs seulement, et **elle retire les cases voisines** *(ACTÉ le 2026-12-10)* |
| **forteresse** | l'ennemi, **une fois prise** | **oui** | **oui** | **personne n'y est frappé — sauf s'il a agi de loin depuis l'abri (§3.1, ACTÉ le 2026-12-10) — et qui s'y tient ne frappe rien à côté** · **+1 de portée** |
| **ravin** | tout le monde | **non** | personne n'y tient | — |
| **marais** | personne | non | non | coûte 2 à **quitter** |
| **colline** | personne | non | non | +1 de portée — aux tireurs et aux lanceurs seulement, et **elle retire les cases voisines** *(ACTÉ le 2026-12-10)* |

**Barrer le passage et arrêter les projectiles sont deux choses séparées**, et le ravin est ce qui le prouve : on ne le traverse pas, les flèches passent au-dessus.

**La montagne n'est pas une forêt** : elle donne **une case de portée**. Et arrêter les projectiles ne l'empêche pas d'en lancer — un rayon part de la case **suivante**.

⚠️ **À qui elle la donne, et ce qu'elle prend en échange — ACTÉ le 2026-12-10**, et ça vaut pour **tout terrain qui donne de la portée** : la case de plus va aux **tireurs** et aux **lanceurs de sorts**, jamais à un frappeur, et le terrain **retire ses cases voisines** à son occupant — de là-haut, on ne frappe pas ce qui est à ses pieds. Donc un piquier sur une colline ne tient **rien du tout**. Un terrain qui *retire* de la portée, lui, gêne tout le monde : le marais retient un hallebardier comme un archer. *(Les trois lignes de la table ci-dessus donnaient la portée à tout le monde jusqu'au 2026-12-12 — relecture de la story 4.9, passe 7.)*

**Il n'y a pas de « sol muré » parmi eux.** Une case qui barre tout le monde et arrête les flèches existe, mais ce n'est pas un terrain du plateau : c'est ce que la carte **Mur de force** pose, pour deux prises de main.

### La forteresse : l'abri total contre la passivité totale — **ACTÉ le 2026-10-08**

**Personne n'y est frappé, personne n'y est ciblé ; et qui s'y tient ne frappe rien à côté de lui.** Les deux moitiés sont **un seul marché** : un abri qui ne ferait pas taire serait une tourelle que rien ne répond.

> ⚠️ **Et c'est exactement cette tourelle qui a été fermée le 2026-12-10**, plus bas dans ce §3.1 : **agir de loin depuis l'abri le perd**. Tirer ou lancer un sort de là découvre la pièce pour son tour et celui de l'adversaire — un tir ou un sort l'atteint alors, et elle est en échec sur sa case. **Un coup porté d'une case voisine, jamais.** Donc le marché n'est total que pour qui se tait, et les phrases absolues de ce paragraphe se lisent avec cette réserve.
>
> *(Ajouté le 2026-12-12 : ce paragraphe disait le marché total sans réserve, et son argument de la tourelle décrivait la règle qui venait d'être actée quarante lignes plus bas — relecture de la story 4.9, passe 5.)*

**ACTÉ le 2026-10-09 — une pièce dans une forteresse ne peut pas être CHOISIE par un sort.** Ni par l'adversaire, ni par son propre camp : rien n'entre, donc rien ne vient aider non plus. C'est le même marché que le reste.

⚠️ **Sauf si elle a agi de loin depuis l'abri** *(ACTÉ le 2026-12-10, plus bas dans ce §3.1)* : un sort la choisit alors, comme un tir l'atteint. Et **son propre camp aussi** — rien ne distingue les deux, le camouflage est tombé pour tout le monde. *(Cette phrase disait « rien n'entre » sans réserve jusqu'au 2026-12-12 ; relecture de la story 4.9, passe 6.)*

**Ce que ça ne fait pas : sortir reste possible.** Un héros se téléporte hors de son abri — ces cartes choisissent une **case** et non une pièce, et un abri arrête ce qui entre, il n'enferme pas celui qui s'abrite.

**ACTÉ le 2026-10-09 — on ne pose aucun objet de case dans une forteresse.** Un piège y tuerait celui qui vient s'y abriter, ce qui est tout ce qu'un abri sert à faire. Toute carte qui pose un objet doit donc demander une case qui **n'abrite personne**, et le validateur de cartes le refuse sinon.

**Mais la CASE reste visable** : une carte qui détruit un terrain nomme une case, pas une unité — sinon rien ne pourrait jamais répondre à une forteresse.

⚠️ **Un sort « traversant » est à venir** *(noté le 2026-10-09)*, qui passera à travers les obstacles et **ignorera cet abri**. Il n'a pas encore de mot, et aucune carte ne l'écrit.

Une règle, et elle n'a pas de clause :

> **Dans une forteresse, une unité ne tient ni ne frappe les cases qui la touchent.** Le reste de sa portée marche normalement.

Trois conséquences :

- un **corps** — un piquier, qui n'atteint que ses voisines — n'y tient rien et n'y frappe rien : **il doit sortir pour se battre** ;
- un **archer** y tire par-dessus le mur, mais pas sur le pied du mur ;
- un **héros** n'y frappe rien, parce qu'il ne frappe que ses voisines. **Conséquence, pas exception** — le jour où une classe lui donnera une portée (§5.1), la même phrase le laissera tirer.

**Un héros dans une forteresse n'est jamais mat — tant qu'il s'y tait.** Rien n'atteint la case, donc il n'est pas en échec, donc ni sanction ni mat. Il sera dit **acculé** s'il ne peut aller nulle part, et ça ne termine rien (§4.4).

⚠️ **Mais s'il agit de loin depuis l'abri, il est mat comme n'importe où** *(ACTÉ le 2026-12-10, plus bas)*. Tirer ou lancer un sort de là le découvre : ce qui le vise de loin tient sa case, il est en échec, et la sanction le tue à la fin de son propre tour s'il n'a pas réparé. **Ce n'est toujours pas une exception dans la règle du mat** — c'est le mat ordinaire, appliqué à une case qui a cessé d'être un abri.

**Deux réponses, donc, et non une.** **Raser le sol sous lui** — l'effet `raze` —, ou **attendre qu'il agisse** et le viser dans la fenêtre que ça ouvre. La première reste la seule qui ne dépende pas de lui : une carte qui détruit du terrain n'est pas un luxe, **c'est une réponse qu'un deck doit porter.** *(Ce passage disait « la réponse est de raser le sol sous lui » jusqu'au 2026-12-12 ; relecture de la story 4.9, passe 6.)*

**Deux forteresses par plateau, jamais plus**, posées à peu près au hasard à l'installation. **Une forteresse vide est ouverte aux deux camps ; celui qui y met une unité la conquiert**, et elle se referme sur l'autre jusqu'à ce que la case se vide. On prend un terrain en y entrant — et ce sera la même idée pour tout terrain qu'on possède.

**Il n'y a pas de carte qui construit une forteresse.**

**Où elles tombent — ACTÉ le 2026-12-10 : le rang 3, et lui seul.** Une par moitié de plateau, tirée au sort parmi les cases d'**un rang**, et ce rang est un **réglage** : on le change en jouant, sans toucher une ligne de code. Le rang est le **3** pour le camp bas — donc le 6 pour le haut, le même rang compté de l'autre bout.

> ✅ **Les mots de l'utilisateur**, le 2026-12-10 : *« on la laisse au rang 3 alors de chaque côté mais pas rang 4 car elles seraient trop proches de l'ennemi »*.
>
> **Deux voies ont été écartées en chemin.** Le **rang 1-2**, qu'il avait demandé d'abord *(« plus proche du pop des créatures »)*, met la forteresse **dans la zone de déploiement** : on y pose une pièce au tour zéro, donc elle ne se conquiert plus, et surtout **le héros s'y assied dès le premier coup et devient infrappable chez lui**. Et la raison d'origine tombe d'elle-même — les créatures apparaissent déjà au rang 1-2, puisque la zone d'invocation **est** les rangées 1-2. Le **rang 4**, lui, n'était pas demandé et approche la forteresse du camp d'en face.
>
> ⚠️ **Donc le rang ne se CHOISIT plus** : une seule valeur dans la liste. Le tirage a bien lieu — il consomme la graine comme avant, et le moteur en compte toujours trois avant le premier tour — il n'a simplement plus rien à choisir. **La case, elle, se tire vraiment** : parmi les huit de ce rang.

### Ce qu'une forteresse donne, et ce qu'agir coûte — **ACTÉ le 2026-12-10**

Quatre règles tranchées le même jour, en lisant la carte *Tour de guet*.

**1. Elle donne une case de portée.** *« il faut donner une case de portée en plus sur la forteresse au passage, j'avais oublié (la créature est en hauteur elle bénéficie d'un avantage) »*.

**2. La portée qu'un terrain donne ne va qu'à ceux qui tirent ou lancent des sorts.** *« si le minion est un frappeur, lui donner une case de portée de plus n'est pas cohérent, la case qui doit être donnée est uniquement à celle d'un jeteur de sort ou archer »*. Ça corrige la *Tour de guet*, qui l'offrait aussi aux piquiers — et ça vaut pour **tout** terrain qui donne de la portée. ⚠️ **Ce qu'un terrain RETIRE, lui, vaut pour tout le monde** : un marais retient le frappeur comme l'archer.

**3. On ne frappe pas au corps à corps depuis une hauteur.** *« on part du principe qu'en mélée on ne PEUT PAS taper d'une tour d'une forteresse »*. Un terrain qui **abrite** ou qui **donne de la portée** retire les cases voisines de qui s'y tient. Un frappeur qui veut frapper **sort** — un déplacement ordinaire —, et dès lors il tient ses voisines comme n'importe qui.

> **Et cette seule règle dit, en géométrie, ce qu'il voulait pour le Prêtre** : *« il gagne 1 de portée sur le lancement des sorts […] pas sur la mélée »*. Sur une tour, son étoile de 1 passe à 2, moins ses voisines : il endort **l'anneau à distance 2**, et plus personne à ses pieds. Aucune pièce n'a besoin de deux portées.

**4. Agir de loin depuis un abri, c'est le perdre.** *« chaque lanceur de sorts doit pouvoir jeter des sorts à distance mais personne ne peut frapper au corps à corps dans une forteresse sauf s'il sort de la forteresse et s'expose. Frapper à distance (archer) ou jeter un sort à distance demande à s'exposer lors de son tour et du tour de l'adversaire qui peut donc répondre. »*

Et la limite, dite le même jour : *« Une créature au corps à corps ne touche pas une créature dans une forteresse »* — **l'exposition n'ouvre que ce qui vient de loin.**

> ✅ **Un tir OU un sort — ACTÉ le 2026-12-12.** Il a fallu une seconde question : une forteresse **arrête aussi les tirs**, donc un rayon s'arrête avant elle et seule une pièce voisine l'atteindrait — ce que la règle ci-dessus interdit. Tel quel, *« l'adversaire peut donc répondre »* n'aurait valu que pour les lanceurs de sorts, et un camp sans sort n'aurait jamais pu punir une pièce qui tire.
>
> **Donc s'exposer lève aussi l'abri** : tant qu'elle se tait, la forteresse la cache de tout tir ; le tour où elle tire ou lance, un archer la trouve. Le terrain continue d'arrêter un rayon qui ne fait que **passer** — ce qui est levé, c'est le fait de cacher.

**5. L'échec et le mat voient l'exposition — ACTÉ le 2026-12-12.** Un héros qui agit de loin depuis sa forteresse peut y être mis en **échec**, donc maté, donc tué par la sanction. Ses mots, en réponse à la question :

> *« oui et rappel il peut donc être tué par un sort du héros adverse ou un coup du héros adverse »*

Sans ça, l'exposition ouvrait le coup et le sort mais pas l'échec : un héros pouvait lancer ses sorts depuis un abri toute la partie et rester **immatable**.

> ⚠️ **Mais le corps à corps n'entre toujours pas, et une pièce voisine ne menace rien.** Ouvrir l'échec mettait aussi en échec depuis une case voisine — d'où un hallebardier collé au mur qui **tuait le héros par la sanction avec un coup qu'il n'avait pas le droit de porter** *(mesuré le 2026-12-12)*. Ses mots :
>
> > *« un héros qui s'expose dans une forteresse peut être ciblé par toute créature (y compris héros adverse) et peut être tué directement par un héros qui peut tirer de loin ou lancer un sort qui fait des dégâts ! […] donc par exemple un guerrier ne pourra pas tuer un héros adverse dans une forteresse au corps à corps. Il pourra essayer de le tuer avec un sort néanmoins s'il en a »*
>
> ⚠️ **Et la sanction du §4.3 s'applique sans rien de neuf.** Un héros qui tire depuis un abri qu'un ennemi couvre **de loin** se met lui-même en échec.
>
> **⚠️ Il ne meurt pas en se découvrant.** Il tire, il est en échec, **et il est vivant** ; c'est toujours son tour, et il a tout le reste pour s'en sortir — tuer l'unité qui le vise, couper la ligne, l'endormir —, mais **par ses cartes**, son activation étant partie dans le tir. **S'il finit son tour en échec, alors il meurt.**
>
> **C'est exactement la charge du Guerrier (§5.1)** — un pari sur sa main.
>
> ⚠️ **Et ça ne vaut que pour le héros.** Une créature qui se découvre ne risque rien à la fin de son tour : l'adversaire doit **venir la tuer** à son tour. L'échec et la sanction ne parlent que du héros.

**6. Un pouvoir de pièce expose comme une carte — ACTÉ le 2026-12-12.** La règle 4 dit *« une carte jouée »*, et un pouvoir n'en est pas une : il est gratuit et borné à une fois par tour. Il expose quand même.

> **La raison n'est pas que c'est un sort, c'est que ça agit sur ce qui se passe dehors.** Le Confesseur, depuis sa forteresse, libère une case **hors** de l'abri — et c'est un outil de mat. Sans l'exposition il le ferait tous les tours, gratuitement, indéfiniment, depuis un endroit où rien ne l'atteint.
>
> ⚠️ **Même limite que pour une carte** : un pouvoir qui ne viserait que sa propre case n'expose pas.

Les deux camps les voient avant de déployer — c'est la conséquence directe de « il n'y a pas de brouillard de guerre » *(§3.1, acté le 2026-10-11)* : déployer à l'aveugle contre un terrain qui décide de la partie n'aurait pas de sens.

### Détruire un terrain — **ACTÉ le 2026-10-08**

**Le terrain est la seule chose permanente du jeu** : tout le reste meurt à une date. C'est pour ça qu'il faut pouvoir le détruire, et **tout de suite** — pas à une date, pas réversible.

**L'effet est un seul, et il n'appartient à personne.** Chaque classe l'habille à sa façon : le Mage rouge brûle, le Druide noir fait pourrir.

**ACTÉ le 2026-10-09 — raser un Mur de force révèle ce qu'il cachait, et tout de suite.** Le mur **recouvre** le terrain, il ne le détruit pas *(acté le 2026-09-27)* : posé sur une colline puis rasé, la colline est de nouveau là — **au moment où le mur est détruit**, pas au balayage. Sans ça, une carte à deux cristaux effacerait pour de bon un élément permanent du plateau, en deux coups : la poser sur une forêt, puis la raser.

*(Cette ligne disait l'inverse quand elle a été écrite le 2026-10-08 — « ne laisse rien derrière lui » — et elle contredisait le moteur. Corrigée à la relecture de la story 3.9.)*

**L'unité qui se tenait dessus reste**, et elle perd ce que le sol lui donnait : l'abri, la portée, la protection.

**Les objets** — **ACTÉ sur le principe, à concevoir (§12).** Deux usages d'emblée :

- **Un cristal à ramasser** — il donne une raison géométrique de s'exposer, et il alimente la consécration (§8.1).
- **Un piège qui paralyse** — il rend son occupant **inerte** pour un ou plusieurs tours. L'état existe déjà (§6) : une unité inerte ne se déplace pas et n'attaque pas, **mais continue de contrôler ses cases**.

**Un objet ne tue jamais et ne modifie jamais le contrôle.** C'est ce qui lui permet d'être caché sans contredire l'invariant du §7.3 — *le hasard ne touche jamais la géométrie de la mort*. Un piège coûte du **tempo**, il ne change pas qui menace qui.

**Conséquence de conception, importante :** cette asymétrie centre/bord n'est écrite nulle part comme une règle. Elle sort de la géométrie et suffit à créer tout l'arc stratégique du jeu. Ne pas la contrarier.

---

## 4. Condition de victoire — le cœur du jeu

### 4.1 Le contrôle

Chaque unité **contrôle** les cases situées dans sa portée d'attaque.

**Ce que « contrôler » veut dire, en une phrase : le héros adverse ne peut pas mettre les pieds sur une case contrôlée.** Il n'en a pas le droit, l'interface refuse le déplacement. C'est le seul effet du contrôle sur un héros — et c'est uniquement ça qui mate. *Mater, c'est avoir contrôlé toutes les cases où le héros pouvait encore aller.*

- **ACTÉ** — Les portées à distance s'expriment en **rayons** (lignes, diagonales, cônes), **pas en disques**, et sont **bloquées par le premier obstacle** rencontré (unité amie ou ennemie). **Le rayon s'arrête *sur* le corps qui le bloque** — c'est ainsi qu'un tireur tue — **mais *avant* une case qui abrite** : une forêt cache celui qui s'y tient *(§3.1, acté le 2026-09-22)*.

Trois raisons, toutes structurantes :
1. La surface totale menacée sur le plateau reste maîtrisée. En disque, deux archers de portée 3 couvrent plus d'un tiers du plateau et le héros n'a plus de case légale.
2. **L'interposition devient une vraie mécanique** : placer une unité sur la ligne de tir rouvre réellement la case. Tes propres unités sont des boucliers utiles, pas seulement des bouchons.
3. C'est lisible : le joueur voit des rayons partir des unités, pas une tache rouge informe.

- **ACTÉ — aucune portée n'est plafonnée.** Une carte imprime la portée qu'elle veut, et c'est son **prix** qui la borne : une portée longue coûte cher, et ce qui est cher se paie en cases qu'on n'a pas achetées ailleurs. Un tireur qui tient une colonne entière existe donc, et il coûte ce qu'il vaut.
  Le moteur porte un réglage facultatif, `maxRange`, pour celui qui voudrait un plafond en jouant. **Il est absent des réglages par défaut** : par défaut, rien n'est plafonné.

C'est exactement le dosage des échecs : beaucoup de pièces à portée 1, peu de pièces à longue portée, toutes bloquables.

**ACTÉ — Une case contrôlée est un mur pour un héros, pas pour un minion.** C'est l'asymétrie fondatrice du système.

- **Pour un héros** : infranchissable. Il ne peut pas y terminer son déplacement, c'est un coup illégal que l'interface refuse. Il n'a pas de points de vie et sa mort finit la partie : la règle lui interdit le suicide.
- **Pour un minion** : franchissable. Il s'y pose librement — il mourra simplement au tour de l'adversaire. Il est consommable, donc le jeu autorise à le sacrifier exprès.

C'est cette asymétrie qui fait exister l'interposition (§4.3) : une unité posée sur une ligne de tir va mourir, mais elle **coupe le rayon** et rouvre les cases au-delà. On échange une unité contre un tour de survie.

**ACTÉ — Un tireur ne menace qu'une seule cible à la fois sur sa ligne**, puisque son rayon s'arrête au premier obstacle. Il ne fauche jamais une colonne entière : il tient le premier arrivé.

**ACTÉ — Celui qui est dans la portée de l'autre meurt en premier ; l'initiative décide.** Il n'y a **ni prise par déplacement, ni riposte** : un archer tire sans bouger, une unité de mêlée frappe la case voisine sans y aller. La règle de jeu qui en découle : *ne pose jamais une unité dans une zone ennemie sans une raison qui vaut sa mort.*

**Conséquence — le principe de l'angle mort.** Les rayons étant **directionnels**, un tireur ne couvre rien sur ses flancs. Un Archer en h1 orienté au nord contrôle h2, h3, h4, h5 et rien d'autre sur tout le plateau : une unité de mêlée passe par g2 en parfaite sécurité et la tue en diagonale au tour suivant.

> **On ne prend jamais un tireur de face, on le prend par le flanc — et c'est pour ça qu'un tireur a besoin d'une garde qui couvre ses angles morts.**

Ce seul principe distribue les rôles de toute la production de cartes : les tireurs ferment les lignes, la mêlée contourne, la garde protège les flancs des tireurs. C'est aussi la raison décisive de préférer les rayons aux disques — **un disque n'a pas d'angle mort, et rendrait la mêlée inutile.**

### 4.2 Case fermée

Une case adjacente au héros est **fermée** si elle est :
- hors du plateau, **ou**
- occupée par une unité, **amie ou ennemie**, **ou**
- **barrée par le terrain** pour son camp — une forteresse adverse, **ou**
- contrôlée par une unité ennemie.

*(La troisième cause a été ajoutée le 2026-09-11 : elle manquait, et le moteur annonçait des cases de fuite que le plateau refusait ensuite.)*

**Ces cases sont celles où le héros peut *fuir*. Tuer une unité adverse est un autre coup**, pas une case de fuite — il est listé au §4.3 parmi les façons de résoudre un échec. Une case occupée par un ennemi est donc bien **fermée** : le héros ne s'y réfugie pas, il peut seulement **tuer ce qui s'y trouve, sans y aller**, et **à son tour** — la case se libère, il ira au coup d'après s'il lui reste une activation.

*(Précisé le 2026-09-11. Le §4.2 et le §4.3 semblaient se contredire ; ils parlent de deux coups différents.)*

**ACTÉ** — Les unités amies ferment les cases. Le mat du couloir des échecs existe donc ici : **ta propre garde peut devenir ton cercueil**. C'est un piège tactique voulu, pas un effet de bord.

**ACTÉ — le héros ne se cache pas derrière lui-même.** Pour savoir si une case de fuite est contrôlée, **on calcule le contrôle ennemi sur un plateau où le héros n'est pas**. Sinon il bloquerait le rayon qui le vise et la case **derrière lui** paraîtrait sûre alors qu'elle ne l'est pas.

C'est la règle des échecs, mot pour mot : un roi en échec par une tour ne peut pas reculer sur la ligne d'échec, et tous les moteurs la mettent en œuvre en **retirant le roi** avant de calculer ses cases.

```
 6   .  .  ×      h6 est contrôlée : le rayon traverse la case du héros
 5   .  .  ♚  ←   échec
 4   .  .  ×
 3   .  .  A      l'archer, orienté au nord
```

**Mais ici la ressemblance s'arrête, et la différence est structurante.** Une tour d'échecs couvre **toute** la colonne ; nos tireurs ont une **portée** *(4 au maximum, §4.1)*. Retirer le héros ne suffit donc jamais à soi seul : encore faut-il que le tireur soit **assez près** pour que la case derrière le héros tombe dans sa portée. C'est ce qui rend l'encerclement plus cher ici qu'aux échecs, et c'est voulu.

### 4.3 Échec et mat

- **Échec** = la case occupée par le héros est contrôlée par une unité ennemie.
- **Mat** = le héros est en échec et **n'a aucune case où aller**. Prononcé par le moteur **à la fin du tour de l'attaquant**, partie terminée à l'instant.
- **La case d'une Escorte à lui compte comme une case où aller** *(ACTÉ le 2026-09-28)*. Elle ne compte **que lorsqu'il est en échec** : l'Escorte s'écarte, il prend sa place et elle prend la sienne — donc le coup qui le visait. Hors échec, son corps ferme sa case comme n'importe quel corps. Et si l'ennemi tient aussi la case de l'Escorte, ce n'est pas une sortie : un héros ne va jamais sur une case tenue *(`Docs/cartes-communes.md`)*.

> ## ACTÉ le 2026-09-12 — au tour de l'attaquant, le défenseur est **passif**
>
> Quand le héros est attaqué, **ce n'est pas au défenseur de jouer**. Il ne bloque pas, il ne tue pas, il ne joue aucune carte. Il ne fait rien.
>
> **Le mat se lit donc sur la position, comme aux échecs** : le héros est en échec, et aucune de ses cases voisines n'est ouverte. C'est le **mat de base**, et il ne demande ni le tour, ni les cartes.
>
> **La seule chose qui puisse lui rendre une option à cet instant est un sort réactif** — une carte qu'il a jouée **plus tôt, à son propre tour**, et qui se déclenche au moment où le héros est attaqué. Elle entre alors dans le calcul de ses options.
>
> **C'est cela, et rien d'autre, qui distinguera notre mat de celui des échecs.** Sans sort réactif en jeu, les deux sont identiques.

**ACTÉ — L'échec se constate, et le joueur a son tour entier pour le résoudre.** Quatre manières de le faire :
1. **Fuir** — déplacer le héros sur une case libre non contrôlée.
2. **Bloquer** — interposer une unité sur la ligne de tir.
3. **Éliminer** — tuer ou repousser l'unité qui donne l'échec.
4. **Neutraliser** — un sort de classe qui annule la menace (bouclier, mur, étourdissement).

Si l'échec persiste à la fin de son tour, le héros meurt. **Partie terminée.**

**ACTÉ — Les deux moments.**

1. **Fin du tour de l'attaquant** — le moteur regarde **la position**. Le héros est-il en échec, et lui reste-t-il une case où aller ? En échec sans aucune case : **mat, partie terminée**, le défenseur ne joue pas. *(Sauf s'il a un sort réactif en jeu, qui lui rend une option — voir l'encadré du 2026-09-12 ci-dessus.)*
2. **Fin du tour du défenseur** — s'il a pu jouer et qu'il est **encore** en échec, il meurt. Là, il avait ses quatre manières de s'en sortir et ne les a pas prises, ou a fait un pari.

**La différence entre les deux moments est celle entre la position et le tour.** Au premier, le défenseur ne fait rien : on ne lit que le plateau. Au second, il a joué : on lui demande des comptes.

*(Corrigé le 2026-09-12. La version précédente disait que le moteur vérifiait, au premier moment, si le défenseur « dispose d'au moins une résolution pendant son tour à venir », sorts en main compris. C'était faux : au tour de l'attaquant, le défenseur est passif.)*

**ACTÉ — Rester sur place n'est jamais une échappatoire.** Un héros en échec qui ne résout rien meurt à la fin de **son propre** tour, pas au tour suivant. Il ne voit même pas rejouer l'adversaire.

**Tout pouvoir de classe est une manière de plus de résoudre un échec** — la téléportation du mage, l'échange du voleur, la charge du guerrier, le repli du chasseur. C'est la grille de lecture à appliquer à chaque nouvelle carte : un pouvoir qui résout un échec *sans condition* casse le jeu (invariant n°1).

**Mais ces pouvoirs se jouent à son tour, donc ils ne servent que contre un échec qui n'est pas déjà un mat.** Un héros maté ne joue pas : il n'a pas de tour où sortir sa carte. C'est ce qui donnera leur place aux **sorts réactifs**, joués d'avance et déclenchés par l'attaque — les seuls qui puissent défaire un mat.

- **ACTÉ** — Le héros ne peut jamais terminer son déplacement sur une case contrôlée par l'ennemi. L'interface doit le refuser, pas le punir.
- **ACTÉ** — Le héros peut frapper une unité ennemie **à la portée de sa classe**, **à son tour**, et **il reste où il est** : personne ne bouge en tuant *(§4.1 ; tranché le 2026-09-19 — cette ligne disait « et prendre sa place », c'était une contradiction avec le §4.1)*. Ce n'est pas un privilège : **toute unité fait ça**, chacune à la portée de sa carte ; le héros n'a pas de carte, et c'est sa **classe** qui la lui donne *(ACTÉ le 2026-10-15, §5 — cette ligne disait « adjacente », ce qui n'était vrai que du Guerrier)*. Ça coûte une activation, comme le reste.
- **ACTÉ le 2026-10-15 — tous les coups ne tuent pas.** Trois des six classes tuent ; le **Prêtre endort** et le **Druide immobilise**, donc **ces deux-là ne peuvent jamais achever le héros d'en face**. Ils gagnent par le mat, ou par la sanction de fin de tour qu'ils provoquent.
- **ACTÉ — il n'existe pas de pièce « défendue ».** Aux échecs, un pion qui couvre une case en diagonale interdit au roi d'y prendre. Ici, rien de tel : la question ne se pose pas. **À prévoir** : une carte pourra un jour protéger une unité de cette façon, et le modèle doit pouvoir l'accueillir sans être repris.

### 4.4 Pas de pat — mais un état « acculé »

**ACTÉ — Le pat n'existe pas.** Un héros immobile n'est pas un joueur bloqué : il lui reste sa main, ses cristaux et l'activation de son tour, qu'il peut donner à un minion. Et surtout, un encerclement sans échec est **une position perdante à un coup près** — il suffit à l'adversaire d'ajouter une seule unité contrôlant la case du héros pour la transformer en mat. Aucune nulle : il meurt le tour suivant.

**Mais cet état mérite un nom.** Quand toutes les cases adjacentes au héros sont fermées sans que sa propre case le soit, le héros est **acculé** : immobile, mais pas encore en échec. **Le moteur le reconnaît et le dit** — c'est l'événement `cornered`.

**Ce que l'interface en fait n'est pas décidé** *(précisé le 2026-09-28)*. Elle n'est **pas obligée** de l'afficher, et sûrement pas de le crier. Le moteur fournit le fait ; l'écran choisira quoi en montrer, à l'Epic 4.

**C'est une manœuvre, pas un accident.** Fermer le cercle *sans* donner l'échec est une tactique légitime et forte : on installe le piège en silence — l'adversaire n'étant pas en échec, rien ne l'oblige à réagir — puis on referme quand on veut. Ça donne à la traque un rythme en deux temps, **construire puis frapper**, et c'est le pendant direct de la façon dont on construit un mat aux échecs.

Géométriquement c'est atteignable et bon marché. Reprendre le diagramme du §4.5 et retirer l'archer de h2 : trois unités de mêlée en **f5**, **g3** et **g7** contrôlent ensemble g4, g5, g6, h4 et h6 — les cinq cases de fuite — sans qu'aucune n'atteigne **h5**. Héros enfermé, pas en échec, trois unités.

**Le seul vrai risque restant** est une **partie infinie** où aucun camp ne parvient à mater.

- **ACTÉ** — Réponse principale : **une horloge**, comme aux échecs, avec plusieurs cadences (rapide / classique). Le temps tranche.

  > **Noté le 2026-09-21 — l'algorithme d'une pendule n'est pas évident, et il existe déjà.** Compensation du délai réseau, incrément par coup, temps ajouté par l'arbitre, pendule qui tombe pendant que l'adversaire est absent, reprise après déconnexion : **le reprendre de lichess** — `lila`, sa classe `Clock`, et la façon dont le serveur fait autorité sur le temps — plutôt que le réinventer. **Ce n'est pas pour tout de suite** (§13) : le moteur ne fait que recevoir le verdict de la pendule, `timeout` (story 2.7).
- **ACTÉ le 2026-09-21 — pas de victoire aux points, et pas de plafond de tours.** À la place, **la nulle par inaction, comme aux échecs** : quand **50 tours pleins** — les deux camps ayant joué — ont passé sans qu'aucune unité n'en attaque une autre, la partie est **nulle**, automatiquement. Toute attaque acceptée — qui tue, ou qui n'entame qu'une armure, le coup du héros compris — remet le compte à zéro. *(Aux échecs : la règle des 50 coups, que le joueur réclame, et celle des 75, que l'arbitre applique d'office. Ici ni réclamation ni arbitre : 50, d'office. Le nombre est un réglage.)*
- **ACTÉ le 2026-09-21 — toute partie est chronométrée** : la pendule à zéro fait perdre. Un mode amical sans pendule est l'affaire de l'écran, pas du moteur, qui ne fait que recevoir le verdict.

### 4.5 Illustration — un mat en deux unités

Le héros du **camp haut** est en **h5**, collé au bord droit. Le **camp bas** a une unité de mêlée en **f5** (portée 1, 8 directions) et un archer en **h2** (rayon droit, **portée 4**, orienté au nord).

```
    a  b  c  d  e  f  g  h
 8  .  .  .  .  .  .  .  .
 7  .  .  .  .  .  .  .  .
 6  .  .  .  .  .  .  ×  ×
 5  .  .  .  .  .  M  ×  ♚   <- échec (archer h2)
 4  .  .  .  .  .  .  ×  ×
 3  .  .  .  .  .  .  .  ·   <- sur le rayon, mais ce n'est pas une case de fuite
 2  .  .  .  .  .  .  .  A
 1  .  .  .  .  .  .  .  .
```

Le héros au bord n'a que **5** cases de fuite : g4, g5, g6, h4, h6.

- La mêlée en **f5** contrôle ses 8 voisines, dont **g4, g5, g6**. Trois cases de fuite fermées avec une seule unité.
- L'archer en **h2** tire vers le nord. Son rayon fait **4 pas** : h3, h4, h5 — et **h6**, parce que le héros est retiré du plateau quand on calcule ses cases de fuite (§4.2). Les deux dernières cases de fuite fermées, et l'échec est donné.

**Pourquoi h2 et pas h1.** De h1, le rayon atteindrait h2, h3, h4, h5 : **h6 serait hors de portée** et le héros s'échapperait par là. Une case plus haut, et les quatre pas tombent exactement où il faut. **La portée limitée est ce qui distingue ce jeu des échecs** : une tour couvre toute la colonne, notre archer non — il doit s'avancer, donc s'exposer.

**Mat en deux unités.** Aucune n'est adjacente au héros : il ne peut même pas en tuer une.

Au centre du plateau, ces deux mêmes unités n'auraient fermé que 5 cases de fuite sur 8. **C'est le bord qui tue.**

**Mesuré le 2026-09-12** *(story 1.9)*, en cherchant le plus petit nombre de pièces qui ferment toutes les cases d'un héros, avec deux sortes d'unités seulement — la mêlée *(étoile, portée 1)* et l'archer *(rayon droit, portée 4)* :

| Le héros est | Il faut, sans qu'aucune unité ne le touche |
|---|---|
| au **coin** | **2** unités |
| au **bord** | **2** unités |
| au **centre** | **3** unités |

*« Sans qu'aucune unité ne le touche »* est la seule mesure qui vaille : une unité **collée** au héros mate au bord comme au coin avec une seule pièce, mais il la tue et prend sa place. Le mat qui compte est celui qu'il ne peut pas casser.

**Le coin ne coûte pas moins cher que le bord** — trois cases à fermer au lieu de cinq, mais il faut toujours deux unités. Ce qui coûte, c'est le centre.

---

### 4.6 Ce qui termine une partie

Cinq choses — la mort du héros ayant **trois** causes —, et **deux** d'entre elles peuvent finir sans vainqueur.

| Ce qui arrive | Quand | Qui gagne |
|---|---|---|
| **Mat** | à la fin du tour de l'attaquant : le héros adverse est en échec et n'a aucune case de fuite | l'attaquant |
| **Le héros meurt** | à la fin de son **propre** tour, s'il est encore en échec — **d'où que vienne l'échec** *(ACTÉ le 2026-09-20 : subi, ou provoqué en chargeant ou en écartant son propre bloqueur)* · **frappé par le héros adverse** qui l'atteint avec son pouvoir *(§5 ; « qui se tient à côté de lui » jusqu'au 2026-10-15, où chaque classe a reçu sa portée)* · ou **empoisonné**, à la date où le poison s'épuise *(§5, le 2026-10-18)* | l'autre camp — **ou personne**, voir juste en dessous |
| **Abandon** | quand le joueur le décide | l'autre camp |
| **La pendule à zéro** *(le 2026-09-21)* | quand l'horloge le dit — le moteur ne compte pas le temps | l'autre camp |
| **La nulle par inaction** *(le 2026-09-21)* | à la fin du 50ᵉ tour plein sans qu'aucune unité n'en ait attaqué une autre (§4.4) | personne |

**ACTÉ le 2026-10-19 — si les deux héros meurent au même instant, personne ne gagne.** **La partie est nulle**, et ce n'est pas une sixième façon de finir : c'est la mort du héros, sans vainqueur.

> **Dans les mots de l'utilisateur** *(2026-10-19)* : « **de toute façon dans tous les cas** », et sa raison : « **on sait jamais si on inclut des cartes poisons qu'on peut balancer sur des héros** ».

**La règle ne dépend d'aucun chemin.** Peu importe par quoi les deux héros meurent ensemble, et peu importe que ce soit rare aujourd'hui : le jour où une carte le rendra courant, la règle sera déjà la bonne.

*(Deux corrections de cette ligne. Le moteur désignait un gagnant **tiré de l'ordre des pièces sur le plateau** — un camp gagnait avec son propre héros mort —, défaut trouvé à la relecture de la story 3.18 et réparé le 2026-10-18 **par celui qui code, seul**. Le 19, l'utilisateur a tranché la règle elle-même, et sa portée est plus large que ce qui avait été écrit la veille : celle du 18 l'adossait au poison, la sienne vaut dans tous les cas.)*

**ACTÉ le 2026-09-12 — un joueur peut abandonner.** C'est une décision, pas un coup : elle ne coûte ni activation ni cristal, elle ne se joue pas sur le plateau, et **elle ne demande pas d'être à son tour**. On abandonne quand on a compris qu'on a perdu, y compris pendant que l'adversaire réfléchit.

C'est la seule action du jeu qui ne dépend pas de savoir à qui est le trait. Toutes les autres attendent leur tour.

> **Ce qui reste OUVERT** : faut-il une confirmation, et faut-il empêcher d'abandonner au tout premier tour pour décourager les départs immédiats en partie classée ? Ce sont des questions d'interface et de classement, pas de moteur.

---

## 5. Le héros

- **ACTÉ** — Le héros n'a **pas de points de vie** et n'encaisse pas. Il est fragile et doit le rester.
- **ACTÉ** — Il se déplace d'**1 case par tour**, dans les **8 directions**, comme un roi d'échecs. Lent et vulnérable.
- **ACTÉ** — Il porte les **cristaux** et joue les cartes.
- **ACTÉ le 2026-10-15 — il frappe à la portée de sa classe, et il tient exactement ce qu'il frappe.** Comme un roi aux échecs : les cases que son **pouvoir** atteint sont celles où le héros d'en face ne peut pas mettre les pieds. Ni plus, ni moins. Le détail des six, classe par classe, est dans [`classes/`](./classes/README.md).

  ⚠️ **Ça remplace la ligne du 2026-09-19**, qui disait : *« Il ne porte pas de portée et ne contrôle rien : deux héros peuvent se tenir côte à côte, et celui qui a le trait frappe. »* Elle a été prise quand **un héros n'avait aucun pouvoir** et ne frappait que ses voisines : lui donner le contrôle de ses huit cases aurait alors rendu impossible qu'un héros en tue un autre, donc aurait supprimé une des cinq fins de partie. **Ce n'est plus vrai** — chaque classe frappe désormais à distance, donc deux héros s'atteignent sans jamais se toucher.

  Trois conséquences à assumer : **deux héros ne se collent plus**, sauf le **Guerrier**, qui charge ; **le Prêtre et le Druide ne peuvent achever personne**, puisque leurs pouvoirs ne tuent pas ; et **la portée d'un pouvoir est devenue un chiffre d'équilibrage**, parce qu'elle dit à la fois jusqu'où il frappe et combien de cases il ferme.
- Des buffs, bonus ou **jetons d'armure** pourront lui être conférés par des cartes — jamais une barre de vie permanente. Un jeton **n'a pas de date** : il tient jusqu'à ce qu'un coup le prenne, et il ne revient pas *(précisé le 2026-10-12 : le mot « temporaires » laissait croire à une date de fin, et le §6.2 dit l'inverse — « on retire un jeton, on n'additionne jamais rien », « encaisser ne rend rien ». C'est le §6.2 que le moteur applique)*.

**Conséquence à assumer.** Un héros à 8 directions est difficile à enfermer. C'est ce qui **oblige** les unités à longue portée à exister et à être fortes : une seule d'entre elles doit pouvoir fermer plusieurs cases d'un coup. Sans elles, les cases ne se ferment jamais. C'est le rôle de la tour et du fou aux échecs.

> ### ⛔ ACTÉ le 2026-10-17 — un trait est PASSIF, et ça vient de l'écran
>
> **Un trait ne s'active jamais** : il change ce qui est permis à ce héros-là, et ça se voit sur le plateau. **Seul le pouvoir se joue**, en cliquant une case où se tient un ennemi.
>
> La raison n'est pas une préférence d'affichage, c'est une **contrainte de conception** : le joueur clique une case, et ce qui se passe dépend de la case — vide, il y va ; un ennemi, il frappe. Un trait qui demanderait de choisir entre deux choses sur la même case obligerait à un bouton, donc à un mode, et la règle tomberait.
>
> **Le test, en une phrase** : *si le joueur doit choisir entre deux choses sur la même case, ce n'est pas un trait.* C'est ce qui a retiré la conversion du Prêtre, et tout est dans [`Docs/interface.md`](./interface.md).

### 5.1 Différencier les héros — par la forme, jamais par la distance

**ACTÉ — Tous les héros se déplacent d'1 case.** La distance de déplacement du héros est **le curseur le plus sensible du jeu**, parce que la condition de victoire est purement géométrique : un héros à 1 case a **8** cases de fuite à fermer, un héros à 2 cases en a **24**. Ce n'est pas une nuance de saveur, c'est un facteur 3 sur la difficulté du mat — avec le petit nombre d'unités que ce jeu met sur le plateau, un héros à 2 cases est en pratique **immatable**. Donner 2 cases à une classe, c'est recréer l'échappatoire inconditionnelle que l'invariant n°1 interdit.

**ACTÉ le 2026-09-19 — une unité, héros compris, ne se déplace qu'une fois par tour.** Il n'y a pas de sprint. *(Depuis l'activation unique du 2026-09-26, la règle ne mord plus que dans un cas : quand une carte offre une activation de plus — le Héraut.)* Autrefois : les deux activations allaient à deux unités différentes, ou à un déplacement puis une attaque de la même. *(Cette ligne disait l'inverse — « n'importe quel héros peut se déplacer deux fois dans le tour, au prix de son tour entier ».)* Ce qu'on différencie, c'est **ce qu'un déplacement coûte et ce qu'il permet**.

On différencie donc par la **forme**, les **immunités** et les **conditions** :

- **Guerrier** — il est le seul héros autorisé à **traverser une case contrôlée et à y terminer son déplacement**. Il ne traverse en revanche **jamais** une case où quelqu'un se tient : ce n'est pas un passe-muraille, il accepte seulement d'être menacé. Il ne fuit pas, il **charge** : il entre volontairement en échec. Mais l'échec se constate à la fin de **son propre** tour (§4.3) — il doit donc le résoudre dans la foulée — **avec des cristaux, puisqu'il n'a qu'une activation et qu'il l'a dépensée à charger** *(corrigé le 2026-09-26 : cette phrase disait « avec sa seconde activation », qui n'existe plus)*. Sa charge est donc un **pari sur sa main**, sinon il meurt sans même avoir vu rejouer l'adversaire. Charger engage **tout le reste du tour**. C'est une prise de tempo brutale, pas une porte de sortie : il n'est pas immatable, il est **plus cher à mater**. Trait secondaire : **immunisé au déplacement forcé** (voir la poussée du Chasseur, §9).
- **Voleur** — il **échange sa case avec une unité amie adjacente**. Ses propres troupes ne le mettent donc **jamais** en cage : seules les cases **contrôlées** l'enferment.
- **Mage** — **il se téléporte jusqu'à 2 cases au lieu de marcher** *(ACTÉ le 2026-10-15 ; il traversait ses propres murs jusque-là, et ce trait est retiré)*. Rien de ce qui est entre les deux ne le concerne. ⚠️ **Deux conséquences sont ouvertes** : sa carte *Clignotement* fait la même chose pour 4 cristaux et doit changer, et **les cases de fuite d'un héros ne peuvent plus être ses huit voisines** — sinon le moteur le déclare mat alors qu'il peut partir.
- **Chasseur** — **il marche deux fois pour s'enfuir.** Son héros, et lui seul, a droit à **un second pas dans le tour, gratuit — c'est-à-dire sans activation —, à condition qu'il l'éloigne de tout ennemi**. C'est l'exception, assumée, à la règle « une unité ne se déplace qu'une fois par tour » ci-dessus. *(Rétabli le 2026-09-22 : ce trait avait été retiré le 19 faute de second déplacement ; l'utilisateur le remet tel quel, pour voir ce qu'il donne en jouant.)* **À préciser avant de le coder** : « l'éloigne de tout ennemi » se lit *la case d'arrivée est strictement plus loin de **chaque** unité ennemie que celle qu'il quitte*. L'intention reste : il recule mieux que les autres sans jamais avancer plus vite.
- **Prêtre** — déplacement ordinaire. Son trait est une **aura de bénédiction** : ses minions voisins gagnent **+1 armure** et **+1 attaque** — leur coup retire **2 jetons d'armure** au lieu d'1 *(ACTÉ le 2026-10-17)*. ⚠️ **Ça remplace la conversion**, actée le 2026-10-15, qui **ne pouvait pas se jouer** : endormir et convertir se cliquaient tous les deux sur une unité ennemie, et rien à l'écran ne disait laquelle le joueur voulait *(voir [`interface.md`](./interface.md))*. La conversion devient une **carte**.
- **Druide** — son trait est dans son pas : **une forêt ne le retient pas**, il en sort pour **zéro activation** là où tout le monde y met plusieurs tours *(ACTÉ le 2026-10-17)*. C'est son propre kit qui fait sa carte — il plante les bois, et il est le seul à y circuler. ⚠️ **Ça remplace** « une fois par tour, il pose une créature adjacente à l'un de ses minions ».

Chacun se déplace différemment, aucun ne casse la géométrie du mat.

**Le trait porte le verbe de la classe, pas la couleur.** Un Prêtre blanc et un Prêtre noir ramènent tous les deux ; ce qui change, c'est **avec quoi ils payent** — le blanc remet en place ce qu'il avait, le noir prend aux morts, y compris à ceux de l'adversaire. C'est pour ça qu'une classe reste jouable dans chacune de ses couleurs : **l'échappatoire vient du trait, la matière vient de la couleur.**

**Et les deux nouveaux traits respectent la frontière du §7.4** : le Prêtre ramène sur une case où quelqu'un se tenait, le Druide pousse à côté d'une unité déjà visible. Ni l'un ni l'autre ne conjure du contrôle depuis rien.

**Voleur et mage ne font pas la même chose, et la distinction est structurante.** Le mage passe **à travers l'espace** : distance plafonnée, case d'arrivée libre et non contrôlée — on le contre en **couvrant son anneau d'arrivée**. Le voleur passe **par ses alliés** : il lui faut une unité amie bien placée, visible plusieurs tours à l'avance — on le contre en **tuant ses alliés ou en contrôlant leurs cases**. Deux géométries bornées, deux parades distinctes. C'est l'invariant n°1 appliqué.

Et dans les deux cas, **rester sur place n'est jamais une échappatoire** (§4.3). Un pouvoir de case de fuite n'est pas un droit de rester : c'est une manière de plus de résoudre l'échec.

**Ce que le trait du voleur annule exactement, et à quel prix : voir §5.2.**

**Deuxième condition de mort — ACTÉ le 2026-09-19 pour le corps à corps, OUVERT à distance.** Un héros tue le héros adverse **qui se tient à côté de lui**, d'une activation, et la partie s'arrête là. Un héros à deux cases de l'autre, au tour de ce dernier, meurt — un pas, une frappe — **sauf si la case intermédiaire est contrôlée** par ses propres unités : le contrôle est le bouclier du héros contre l'autre héros. **Seuls les héros se tuent** : un minion met le héros en échec, il ne le tue jamais. La frappe **à distance** (flèche d'un chasseur), qui exigerait une ligne dégagée, reste **repoussée après le MVP**.

**Nuance importante pour l'équilibrage.** Fermer des cases n'est donc pas l'*unique* voie vers la victoire. Mais c'est la seule qui n'exige pas d'exposer son propre héros — elle reste donc le terme dominant du calcul de prix (§6.3).

### 5.2 Exemple — mater un voleur coûte exactement une unité de plus

Le trait du voleur ne le rend pas insaisissable. Il annule **une seule** chose : le mat du couloir.

- Pour tout le monde, une unité **amie** adjacente ferme une case de fuite. Pour lui, non — il échange avec elle. **Sa propre garde ne peut jamais devenir sa cage.**
- Une unité **ennemie** adjacente ferme bien sa case : on n'échange pas avec un ennemi.
- Une case **contrôlée** lui reste inaccessible, même occupée par un ami.

Le héros voleur du **camp haut** est en **h5**, ses gardes en **g5** et **h6**. Le **camp bas** a un archer en **h1** (tir nord, arrêté au premier obstacle), une mêlée en **f6**, une mêlée en **f3**.

```
    a  b  c  d  e  f  g  h
 8  .  .  .  .  .  .  .  .
 7  .  .  .  .  .  .  .  .
 6  .  .  .  .  .  M  ×  g     g = garde amie · M = mêlée ennemie
 5  .  .  .  .  .  .  g  ♚     <- échec
 4  .  .  .  .  .  .  ×  ×
 3  .  .  .  .  .  M  .  .
 2  .  .  .  .  .  .  .  .
 1  .  .  .  .  .  .  .  A     A = archer ennemi
```

L'archer contrôle h2, h3, **h4** et **h5** — son tir s'arrête sur le héros. **Échec.** La mêlée en f6 contrôle **g5**, **g6** et g7 ; celle en f3 contrôle **g4**.

Les cinq cases de fuite du héros :

| Case | État |
|---|---|
| **g4** | contrôlée par f3 — fermée |
| **g5** | occupée par un ami **et** contrôlée par f6 : échange illégal — fermée |
| **g6** | contrôlée par f6 — fermée |
| **h4** | contrôlée par l'archer — fermée |
| **h6** | occupée par un ami, **non contrôlée** |

**Pour n'importe quel autre héros, c'est mat** : h6 est fermée par sa propre garde. Le voleur, lui, **échange avec son garde** et se retrouve en h6, hors d'échec.

Pour le mater aussi, le **camp bas** doit **contrôler h6** — une mêlée en **g7** suffit. Conclusion chiffrée : **mater un voleur coûte une unité de plus.** Rien d'autre ne change dans le système.

---

## 6. Les unités

- **ACTÉ — il existe un plafond d'unités simultanées par camp, héros compris. OUVERT — sa valeur.** Aucun chiffre n'a été arrêté : ce qui est décidé, c'est qu'un plafond existe et qu'il est **indépendant des cristaux** — sans lui, la fin de partie se transforme en cohue et le rythme s'effondre. L'ordre de grandeur se lit sur le stock d'installation (§7.2) : à 1 à 6 cristaux l'unité, un stock de 18 en achète cinq ou six ; il faut ensuite laisser de la place aux renforts invoqués en cours de partie. Le chiffre se calera en jouant de vraies parties (§12), et **aucun document ne doit en afficher un tant qu'il n'est pas tranché**.
- **Il n'y a pas de vitesse standard.** Le héros se déplace d'1 case ; **chaque unité porte la sienne**, de 0 à 4 selon la carte (voir [cartes-communes.md](cartes-communes.md)). Certaines se déplacent de façon particulière : le **Cavalier** va **en ligne droite, dans une direction, jusqu'à 3 cases**, et il **saute par-dessus ce qui se trouve en chemin**.
- **ACTÉ — Équilibrage par le rôle, pas par les chiffres.** Chaque unité a une faiblesse structurelle : le garde ne peut pas attaquer, la rapide est fragile, la puissante est lente.
- **ACTÉ — Une activation = une attaque = une cible.** Tout l'équilibre du jeu repose là-dessus : c'est ce qui fait qu'**occuper coûte moins cher que tuer**, et donc qu'une unité bon marché peut taxer le tour d'une créature bien plus chère (§6.4).
- **ACTÉ — Une créature invoquée n'est pas active le tour de son arrivée.** Elle ne peut ni se déplacer ni attaquer. **Mais sa zone de contrôle est active immédiatement** : elle contrôle ses cases dès qu'elle se pose. Elle paye donc son prix sans devenir un outil d'assassinat.
- **ACTÉ — L'activation immédiate est un mot-clé d'exception**, réservé à de très rares cartes chères (l'équivalent des légendaires). Une créature qui le porte peut se déplacer et attaquer le tour de son arrivée.
- **ACTÉ — Ne pas transposer littéralement les pièces d'échecs.** La dame est équilibrée parce que *les deux* joueurs l'ont ; en carte à choisir, elle devient un choix évident. On transpose la **logique des rôles**, pas les pièces.

Ligne de conduite : autant que possible, les unités puisent dans un **vocabulaire géométrique commun** (mêmes formes de portée, mêmes vitesses). Ça n'est pas une règle absolue — un joueur expérimenté finit par tout connaître — mais c'est ce qui rend le jeu lisible pendant les premières heures.

### 6.1 Pas de points de vie

**ACTÉ — Une attaque = une mort.** Aucune unité n'a de points de vie. Ça supprime une couche entière d'arithmétique et garde le jeu géométrique : on ne calcule pas, on compte des cases.

**ACTÉ — L'armure se compte en coups encaissés, pas en dégâts.** Une unité avec 1 armure survit à la première attaque et perd son armure ; elle est à nouveau mortelle au coup suivant. On retire un jeton, on n'additionne jamais rien.

Trois garde-fous :

- **Pas d'armure sur la troupe.** Toute unité ordinaire meurt en un coup. L'armure conférée par une carte ou un sort est toujours un **événement**, jamais un acquis — c'est ce qui la garde précieuse.
- **Armure imprimée : réservée aux cartes chères.** Une créature de haut coût peut porter 1 ou 2 d'armure sur sa carte. C'est la traduction correcte de « énorme » dans un jeu sans points de vie : la tuer coûte deux ou trois activations à l'adversaire, soit un tour et demi où il ne fait rien d'autre. Ça reste l'exception, jamais la norme.
- **ACTÉ — l'armure n'est pas plafonnée.** Une carte imprime l'armure qu'elle veut, et c'est son prix qui la borne, comme pour la portée. Ce qui empêche une pièce de redevenir une barre de vie n'est pas un chiffre maximum : c'est qu'**encaisser ne rend rien** — une pièce à trois jetons coûte trois coups à l'adversaire et ne lui en rend aucun, elle ne se soigne pas, et elle ne protège que la case où elle se tient.

> **Le Pavois est l'exemple à garder en tête** *(`cartes-communes.md`)* : une pièce qui **ne peut pas attaquer** n'a que son armure pour exister. Ses trois jetons coûtent quatre attaques à l'adversaire, soit quatre tours, et il ne rend jamais un coup. C'est son prix — deux cristaux — et son incapacité à frapper qui l'équilibrent, pas un maximum écrit quelque part.
>
> **Et un coup ne retire pas forcément un seul jeton.** Rien n'interdit à une carte de retirer deux jetons d'un coup — un tireur spécial, un rayon de Mage, un sort du héros. C'est ce qui empêche une armure 3 d'être une muraille : elle coûte cher à l'adversaire **s'il n'a que de la troupe ordinaire**, et beaucoup moins s'il a payé la bonne carte. *(Le moteur ne retire qu'un jeton par coup aujourd'hui : aucune carte n'en retire deux. Le jour où l'une le fera, c'est un mot de plus dans le vocabulaire des effets.)*

**Mais la vraie réponse à « comment rendre une grosse carte solide » n'est pas l'armure — c'est la géométrie. Voir §6.4.**

### 6.2 Ce qu'une unité fait — la grille de conception des cartes

Une unité posée sur le plateau fait jusqu'à **trois choses indépendantes**. Les cartes mémorables sont celles qui n'en font pas trois.

**Elle prend une place.** Elle occupe une case, donc elle **arrête les rayons** qui la traversent, et si elle est à côté de son propre héros, elle lui **ferme une case de fuite**. Elle fait ça même si elle est incapable de se battre.

**Elle contrôle des cases.** Toute case à sa portée devient une case où le héros ennemi **ne peut pas mettre les pieds**. Elle n'a besoin ni de bouger, ni d'attaquer, ni qu'il se passe quoi que ce soit. **C'est ce qui construit un mat.**

**Elle tue des unités.** Même portée, mais l'effet sur les minions adverses au lieu du héros.

Dans les règles de base, « contrôler » et « tuer » sont la même portée. Les cartes intéressantes sont celles où on les **sépare** :

| Carte | Prend une place | Contrôle | Tue |
|---|---|---|---|
| **Piquier** (l'étalon) | oui | oui | oui |
| **Reine** | oui | **oui** | **non** — les minions traversent sa zone ; elle n'existe que pour menacer un héros |
| **Pavois** | **oui** | non | non — un corps pur, qui arrête les rayons et rien d'autre |
| **Tour de guet** (terrain) | non | non | non — elle ne fait que **donner +2 de portée** à qui **tire ou lance des sorts**, en lui **retirant ses cases voisines** *(ACTÉ le 2026-12-10, §3.1)* |
| **Bourreau** | oui | une seule case | **oui**, même à travers l'armure |

Méthode pour inventer une carte : se demander **laquelle des trois on lui retire**.

### 6.3 Les deux règles d'équilibrage

**Vitesse et contrôle ne vont jamais ensemble.** Une unité à la fois rapide et contrôlante rattrape le héros à chaque case de fuite et referme la case qu'il vient d'atteindre : il ne rompt jamais le contact, et le mat devient automatique. Donc **ce qui court vite ne tient pas de terrain ; ce qui ferme beaucoup de cases est lent ou immobile.**

**Le prix se calcule** — indicatif, à retoucher après de vraies parties :

`Prix = 2 × (cases contrôlées) + 2 × (portée max) + 3 × (déplacement) + effets − faiblesses`

> **ACTÉ le 2026-09-20 — une seule échelle de prix pour toutes les cartes : des cristaux, de 1 à 10.** Grises ou de couleur, à l'installation ou en partie, une carte coûte un nombre entier de cristaux, et 10 — le plafond d'une partie (§8.1) — est le prix le plus élevé qui existe. La formule ci-dessus est l'outil du concepteur pour *décider* d'un prix ; son résultat est ramené sur cette échelle avant d'être écrit sur la carte. Repères : **standard 1-2** *(la troupe, la garde)* · **moyenne 3-4** *(les spécialistes)* · **forte 5-6** *(les pièces maîtresses)* · **légende 8-10**, presque un tour entier de cristaux. Les prix en points de `Docs/cartes-communes.md` sont à réécrire sur cette échelle.

Ce n'est pas une vérité, c'est une **discipline** : la formule oblige à dire *pourquoi* une carte coûte ce qu'elle coûte, au lieu de poser un chiffre à l'instinct qu'on ne saura plus justifier. Seuls les rapports entre les termes sont défendables :

- les **cases contrôlées** dominent, parce que c'est la voie principale vers le mat — et la seule qui n'oblige pas à exposer son propre héros (§5) ;
- la **portée** compte à part, parce que fermer une case *de loin* est strictement supérieur : même effet, sans s'exposer en retour ;
- le **déplacement** compte, parce qu'une unité mobile peut **re-fermer** la case où le héros vient de fuir. Son contrôle est réutilisable, celui d'une unité immobile ne l'est pas.

Les coefficients, eux, sont arbitraires. **Alternative plus simple et peut-être meilleure :** quatre paliers fixés à la main — *terrain 5* · *troupe 12-16* · *spécialiste 18-22* · *pièce maîtresse 26+* — la formule ne servant plus qu'à trancher les cas douteux.

### 6.4 Les grosses cartes dans un jeu sans points de vie

Une créature payée très cher meurt-elle en un coup comme n'importe quelle autre ? **Oui — et c'est sain, à trois conditions.**

Aux échecs, la dame meurt d'un coup de pion. Ça ne déséquilibre rien : sa valeur est dans **ce qu'elle fait**, pas dans ce qu'elle encaisse. Perdre sa dame contre un pion est une faute, pas un accident.

**Condition 1 — la mort doit toujours être évitable par le placement.** Tuer exige d'être en portée, donc en position, donc d'avoir passé des tours à y arriver. Le joueur qui perd sa grosse carte l'a mal placée. Contrainte pour toute la production de cartes : **aucun effet ne doit jamais tuer à travers le plateau sans exposition préalable.**

**Condition 2 — une grosse carte doit se rembourser à l'arrivée.** Soit par un effet immédiat au moment où elle est jouée, soit parce que sa seule présence a déjà changé la partie. Même morte au tour suivant, elle a payé.

**Pourquoi une grosse créature n'est pas si facile à toucher.** L'intuition « n'importe quoi la tue en un coup » est fausse dans ce système, pour une raison purement mécanique : *celui qui est dans la portée de l'autre meurt en premier* (§4.1), et une activation sert à se déplacer **ou** à attaquer, jamais les deux. Une unité de mêlée envoyée au contact d'une créature qui contrôle ses cases adjacentes se fait tuer **avant d'avoir pu frapper**. Elle ne peut donc pas être abattue au corps à corps par une seule unité.

Et **envoyer deux unités de mêlée ne suffit pas non plus** : le défenseur en tue une à son tour, l'autre au suivant, et les deux meurent sans avoir frappé.

**Ce qui la tue vraiment, ce sont les armes combinées.** Rappel décisif : l'activation vaut pour **l'armée entière**, pas par unité. Chaque intrus envoyé au contact coûte donc au défenseur **tout son tour de son tour** rien que pour le nettoyer.

- *Mon tour* — j'amène un piquier au contact. *(Réécrit le 2026-09-26 : ce déroulé jouait deux actions par tour. Avec une action par tour, il prend un tour de plus, et c'est tout ce qui change.)*
- *Son tour* — il doit tuer le piquier, sinon celui-ci frappe : **tout son tour y passe**, et l'archer qui arrive derrière reste hors de portée.
- *Mon tour suivant* — j'amène l'archer, qui tire au tour d'après depuis l'extérieur de sa zone.

> **La mêlée n'est pas là pour tuer la grosse créature, elle est là pour l'obliger à regarder ailleurs pendant que le tireur travaille.**

Pendant ce temps son armée n'avance pas, ne ferme aucune case, ne poursuit personne. L'attaquant perd du **matériel**, le défenseur perd du **temps** — et dans un jeu où l'on gagne en fermant des cases, le temps est la ressource la plus chère.

Les trois voies, donc :

- **un tireur qui la surpasse en portée**, qui frappe depuis l'extérieur de sa zone — c'est pour ça que la zone d'une grosse créature doit rester à portée 2 ou 3 : au-delà, plus rien ne l'atteint et elle devient invincible ;
- **une manœuvre combinée** mêlée + tir, qui coûte des unités *et* plusieurs tours ;
- **un angle mort**, si sa zone est directionnelle.

Elle est donc difficile à tuer **parce que sa zone est grande**, pas parce qu'elle a des points de vie. Même protection, exprimée en géométrie.

**Équilibre en triangle, émergent :** la mêlée tue les tireurs par le flanc · les tireurs tuent la mêlée à distance · la mêlée ne peut rien contre ce qui contrôle tout autour de soi. Personne ne l'a écrit, c'est sorti du système.

**L'attaque de zone — l'effet le plus dangereux du jeu.** Une attaque qui tue 3 unités en une activation **vaut 3 activations**, soit plus d'un tour entier offert à son propriétaire. Ce n'est pas « un gros effet », c'est de la **monnaie de tempo imprimée**.

- **ACTÉ — Mot-clé d'exception**, très rare et très cher, réservé aux légendaires.
- **ACTÉ — Une zone d'effet n'est jamais omnidirectionnelle.** Toujours un cône ou une ligne, avec une **orientation** comme un tireur ; la tourner vers une autre direction coûte une activation — donc, à une activation par tour, le tour entier. La créature a donc des flancs, et le principe de l'angle mort (§4.1) s'applique à elle : on ne l'approche pas de face. Engager son souffle sur une aile, c'est découvrir l'autre.

Effet secondaire, plus précieux que les morts infligées : **une zone d'effet ne tue pas plus, elle disperse.** L'adversaire cesse de grouper ses unités et doit approcher en éventail, ce qui lui coûte des tours. Dans un jeu où l'on gagne en fermant des cases, **forcer l'adversaire à s'éparpiller est une forme de défense**.

**Soupapes, dans cet ordre**, si de vraies parties montrent que les grosses cartes restent trop fragiles : (1) **armure imprimée 1 ou 2** — tuer une armure 2 coûte 3 activations, soit un tour et demi de l'adversaire entier ; (2) en dernier recours seulement, des points de vie sur les légendaires — mais cela rouvre l'arithmétique que §6.1 avait fermée.

**Condition 3 — ici, « grosse » veut dire grande zone, pas grande santé.** Une créature qui **contrôle 12 cases** redessine la géométrie du plateau à la seconde où elle se pose : le héros adverse doit revoir toutes ses cases de fuite, et l'adversaire doit dépenser un tour entier *et* exposer une unité pour la tuer. Elle a déjà gagné son prix.

**Corollaire défensif — on ne protège jamais le héros, on lui ouvre de l'espace.** Il n'a pas de points de vie et le mat n'est pas un coup reçu : aucune carte ne peut le « rendre résistant ». Les seules défenses possibles sont géométriques — lui rendre une case, couper une ligne, tuer un contrôleur, le déplacer.

> **Gros = grande empreinte, pas grande résistance.** L'armure est un ajustement de confort ; la zone est la vraie monnaie.

---

## 7. Les cartes

### 7.1 Deux pools, deux moments

**ACTÉ — il n'existe qu'un seul pool partagé : les cartes communes.** Toutes les autres cartes appartiennent à une **croisement classe × couleur** (§9.1) et ne sortent jamais de cette case.

| Pool | Contenu | Payé avec | Quand |
|---|---|---|---|
| **Gris** | Unités de base, la garde, pièces à déplacement particulier | **cristaux gris**, au tour d'installation | **avant** la partie |
| **Cartes de classe** | Créatures et sorts propres à une croisement classe × couleur | **cristaux de la couleur de la carte** | **pendant**, piochées |

C'est la séparation qui rend le jeu lisible : **le plateau s'ouvre incolore, l'identité arrive avec la pioche.** Deux Prêtres, l'un blanc l'autre noir, déploient la même armée au tour 1 et divergent à partir du tour 2.

**Le gris est délibérément plus faible à coût égal**, et il ne porte **jamais d'identité** : des corps, du blocage, du retrait simple. Jamais de résurrection, jamais de sacrifice, jamais de croissance — ces verbes appartiennent aux couleurs et n'en sortent pas. C'est la seule chose qui empêche la classe de redevenir un décor.

**ACTÉ — Les cristaux gris achètent des cartes, pas des unités posées.** Au tour d'installation, chaque joueur dépense son stock dans les cartes communes et **obtient ces cartes**. Elles lui appartiennent pour toute la partie.

**ACTÉ — Il pose ensuite celles qu'il veut, et garde les autres en main.** Les cartes posées à l'installation forment son armée de départ. Celles qu'il conserve restent jouables **à n'importe quel moment** de la partie.

> ### ACTÉ le 2026-10-10 — **une pièce posée par une réaction ne joue pas sa carte**
>
> Quand une carte réagit à quelque chose et **pose une créature**, cette créature arrive, et c'est tout : le sort de la carte dont elle vient n'est pas joué. Elle est **inerte** le tour de son arrivée, comme n'importe quelle créature invoquée.
>
> **C'est ce qui empêche un enchaînement de grossir tout seul.** Une carte qui pose une créature, dont la créature rejouerait la carte, serait un enchaînement sans fin que seul le plafond des réglages arrêterait — et le joueur verrait sa carte s'arrêter au milieu, sans raison lisible. *(Déjà vrai dans le moteur depuis la 3.1 ; écrit ici le 2026-10-10 parce que personne ne l'avait écrit, et que c'est le genre de chose qu'on défait sans voir ce qu'on ouvre. Duelyst a la même règle, pour la même raison — étude de la boucle de réactions, §3.4.)*

**ACTÉ — Poser à l'installation est gratuit ; jouer une carte grise gardée coûte son prix en cristaux**, de **n'importe quelle couleur** *(le 2026-09-20 : plus de « prix ÷ 7 » — une seule échelle, §6.3)*. Sans ce coût, garder serait toujours supérieur à poser — même prix, mais en voyant d'abord ce que fait l'adversaire — et la phase d'installation ne servirait plus à rien. L'arbitrage réel est donc : **s'engager tout de suite gratuitement, ou garder de la souplesse et la payer plus tard.** Une carte gardée arrive en outre **inerte** (§6), au fond de son camp.

- **ACTÉ** — Les cartes communes est **partagé par toutes les classes**. C'est le meilleur allié de l'équilibrage en solo : la grammaire de la menace est universelle, apprise une fois, valable partout.
- **ACTÉ** — Chaque croisement classe × couleur a **aussi** ses propres créatures. Introduites **une par une**, et **après** que le gris a prouvé que le mat est fun.
- **ACTÉ — le gris ne se pioche pas, les couleurs ne s'achètent pas.** Les cartes communes n'entre jamais dans le deck ; les cartes de couleur ne s'achètent jamais à l'installation. Cette étanchéité est ce qui empêche une grise chère de devenir le socle commun de tous les decks — le défaut historique de Hearthstone, où la classe finissait en décoration.

### 7.2 La liste d'armée et la garde

**ACTÉ — Avant le premier tour, chaque joueur compose et déploie une armée de départ, payée en cristaux gris.** C'est le modèle du jeu de figurines : le plus lisible qui soit, et le plus facile à équilibrer seul.

- **Un stock de cristaux gris** — **18 pour commencer** *(ACTÉ le 2026-09-20 : de quoi acheter trois cartes standards, deux moyennes et une forte ; à ajuster après de vraies parties)* —, identique pour les deux joueurs, disponible **au seul tour d'installation** et **perdu ensuite**. Chaque carte des cartes communes a un prix en cristaux ; on achète ce qu'on veut dans la limite du stock.
- Les cartes achetées que l'on décide de poser le sont **librement sur le plateau**, dans son propre camp, avec le héros. C'est la position d'ouverture. **Celles qu'on ne pose pas partent en main** et restent jouables à tout moment (§7.1).
- **ACTÉ le 2026-09-20** — Le déploiement est **caché** : chacun compose et pose son armée sans voir l'autre, et **découvre l'armée adverse au tour 1**. *(Cette ligne disait « visible », avec la pose alternée en option : tranché dans l'autre sens.)*
- **ACTÉ** — Les unités déployées comptent dans le **plafond d'unités** (§6).

La **garde** est le sous-ensemble défensif de cette liste : des unités bon marché dont le rôle est de **boucher les lignes de tir** et de fermer les approches du héros.

**Une seule monnaie, trois usages, jamais mélangés :** les **cristaux gris de l'installation** achètent l'armée de départ, avant la partie et une seule fois · les **cristaux consacrés** payent ce qu'on joue depuis la main, pendant (§8.1) · les **activations** font bouger le plateau (§8.2).

**Le dosage de la garde est la première décision de la partie, et elle coûte dans les deux sens.** Trop peu : sur un plateau vide rien ne bloque les rayons, ton héros est exposé tôt. Trop : tu fermes tes **propres** cases de fuite (§4.2) et tu te construis ta cage.

**ACTÉ le 2026-09-20 — les cristaux gris non dépensés achètent l'initiative.** Sans contrepartie, tout le monde dépenserait tout son stock et le déploiement léger n'existerait jamais. Ce qui reste est une **enchère** : **le camp qui a gardé le plus de cristaux gris ouvre la partie** ; à égalité, le camp du bas. Pas de taux de change à inventer — ce sont les joueurs qui fixent le prix de l'initiative en déployant moins. C'est ce qui fait exister le pari offensif. Une carte de plus en main ou un cristal consacré d'avance, envisagés d'abord, attendent d'avoir mesuré ce qu'ils valent.

### 7.3 Main et pioche

- **ACTÉ** — Pioche **aléatoire**, 1 carte par tour, **main de départ de 4 cartes** et **deck de 30** *(le 2026-09-20 : 4, comme un huitième du deck — ce que font Hearthstone, Runeterra ou Duelyst ; à revoir après de vraies parties)*.
- **ACTÉ le 2026-12-07 — deux exemplaires au plus** d'une même carte dans un deck. À la question *« Combien d'exemplaires d'une même carte ? »*, l'utilisateur répond : *« 2 »*.
- **ACTÉ le 2026-12-07 — un deck de moins de 30 cartes est accepté tant qu'il manque des cartes** : *« oui verra par la suite, on rajoutera des cartes au fur et à mesure qu'on testera »*.
- **ACTÉ le 2026-09-20 — le mulligan** : avant le tour 1, une fois, le joueur **remet les cartes de sa main de départ qui ne lui conviennent pas** — autant qu'il veut — **sous son deck**, et en repioche autant. Les cartes grises gardées à l'installation ne se remettent pas : elles n'ont pas été piochées.
- **ACTÉ** — Le **deck** (ce qu'on pioche pendant la partie) porte les **cartes de classe** : sorts et créatures de la croisement classe × couleur du héros. Les cartes grises ne se piochent pas — elles sont **achetées à l'installation** (§7.1), donc toutes disponibles dès le premier tour, posées ou en main.
- **La main de départ, c'est 4 cartes de classe piochées, plus les grises gardées** : la taille totale dépend de ce qu'on a choisi de ne pas poser.
- **ACTÉ le 2026-09-18 — un deck vide ne punit pas.** Quand il n'y a plus rien à piocher, le joueur ne pioche pas et **continue avec ce qu'il a**. Ni fatigue — le héros n'a pas de points de vie — ni défaite : perdre sur le deck vide serait une seconde condition de victoire, étrangère à la position, alors que tout le jeu repose sur *« on le tue en l'enfermant »*. Une partie qui traîne, c'est la limite de tours qui la termine. **Le moteur le signale** tout de même, pour que l'interface puisse l'afficher.

**Pourquoi le hasard est sain ici.** Le hasard ne touche jamais la géométrie de la mort : la menace est visible sur le plateau et met plusieurs tours à se construire. La pioche décide de tes **moyens**, jamais de ton **danger**. C'est de l'aléatoire *connu avant de décider*, le seul type sain.

Sans hasard, on obtient des échecs habillés en cartes : information parfaite, donc le moindre déséquilibre 55/45 devient visible et oppressant — invivable pour un développeur solo.

### 7.4 L'invariant de l'anticipation

> **ACTÉ — Aucune carte ne peut créer une menace mortelle dans le tour où elle est jouée.**

**Pourquoi l'activation immédiate ne casse pas cet invariant.** Une créature invoquée apparaît dans son propre camp (§3). Même porteuse du mot-clé d'exception, elle ne peut pas atteindre le héros adverse le tour de son arrivée : la distance l'en empêche. Le seul cas où elle le pourrait est celui d'un héros qui s'est **avancé dans le camp adverse** — et celui-là connaissait le risque, la zone d'invocation étant publique et fixe. L'invariant tient par la géométrie, sans règle supplémentaire.

Tout ce qui tue doit avoir marché jusque-là.

**Corollaire pour les sorts (voir [`classes/`](classes/README.md)) :** un sort peut **rediriger ou accélérer** ce qui est déjà sur le plateau — faire pivoter un tireur, offrir une activation, pousser une unité. Il ne peut pas **faire apparaître du contrôle depuis rien**. Un archer qu'on fait pivoter était visible et sa portée connue : la menace avait marché. Un tir de barrage qui conjure du contrôle sur du vide, non. C'est la règle qui permet à l'information cachée et à l'anticipation de coexister : les créatures apparaissent dans leur propre camp, donc jamais à côté du héros adverse. Un mat n'est juste que **si on pouvait le voir venir**.

---

## 8. Économie du tour

Pendant la partie, deux économies **séparées**, sans recouvrement — c'est ce qui rend le tour lisible. (Le stock de cristaux gris, lui, se joue avant le tour 1 et disparaît : §7.2.)

### 8.1 Les cristaux — gouvernent la main

- **ACTÉ** — Les cristaux appartiennent au héros. Il les dépense comme il veut : poser des créatures, lancer un sort, plusieurs sorts, ou un mélange.
#### Combien de cristaux, et ce qui leur arrive d'un tour à l'autre

Un joueur possède un **nombre de cristaux**, et ce nombre monte de **1 par tour** : 1 au tour 1, 2 au tour 2, et ainsi de suite **jusqu'à 10**, où il cesse de monter.

**Au début de chaque tour, tous tes cristaux redeviennent disponibles — y compris ceux que tu as dépensés au tour précédent.** C'est ça, et rien d'autre.

Un exemple, tour par tour :

| | Tu possèdes | Tu dépenses | En fin de tour |
|---|---|---|---|
| **Tour 4** | 4 cristaux | 3 | il t'en reste 1 |
| **Tour 5** | **5** — le nouveau, **plus les 3 dépensés qui reviennent** | 5 | il t'en reste 0 |
| **Tour 6** | **6**, tous disponibles | 2 | il t'en reste 4 |
| **Tour 7** | **7**, tous disponibles — **les 4 restants ne s'ajoutent pas** | | |

**Deux choses à retenir, et elles sont opposées :**

- **Ce que tu as dépensé revient.** Sans ça, tu serais à sec au tour 5 et le jeu s'arrêterait.
- **Ce que tu n'as pas dépensé ne s'accumule pas.** Au tour 7 tu as 7 cristaux, pas 11. Sinon ne rien faire serait récompensé, et un joueur pourrait garder ses cristaux trois tours pour lâcher un tour d'explosion que personne ne voit venir.

**Le « 1 par tour » est un plancher, pas un plafond.** Une pièce peut en ajouter — le Fou du Roi, tant que le héros n'a pas bougé — et un terrain tenu aussi — la **fontaine de mana** *(§3.1)*. Tout ce qui s'ajoute ainsi **reste borné par le plafond de 10**.

Le cristal gagné est **utilisable dans le tour même** : au tour 1, tu peux dépenser ton unique cristal.

**À prévoir — l'accélération des cristaux** *(décidé le 2026-09-22, à concevoir avec les cartes, Epic 3)*. Un cristal par tour est la règle de base, pas un réglage. Mais des cartes pourront **faire gagner un cristal de plus** — ce que Hearthstone fait avec la croissance de mana —, et **passer au-dessus du plafond de 10** : le plafond arrête le gain du début de tour, pas ce qu'un joueur peut posséder. Le moteur est déjà bâti ainsi ; les cartes qui le font, leur prix et un éventuel plafond absolu restent à concevoir.
- Aucune limite au **nombre** de cartes jouées par tour — seuls les cristaux limitent, et le plafond d'unités empêche le débordement.

#### La consécration — le cristal gagné choisit sa couleur, définitivement

**ACTÉ — on ne consacre que le cristal qu'on vient de gagner.** Sa couleur est choisie une fois et ne se reprend jamais. Les cristaux que tu possédais déjà **gardent la couleur qu'ils ont** : ils redeviennent disponibles, ils ne rechoisissent rien.

Reprenons l'exemple. Tour 4, tu as consacré 2 blancs et 2 noirs. Tour 5 :

- tu gagnes **un** cristal, et **c'est le seul dont tu choisis la couleur** — disons blanc ;
- tes 4 anciens reviennent tels quels : toujours 2 blancs et 2 noirs ;
- tu joues donc le tour 5 avec **3 blancs et 2 noirs**.

**Au tour 11 tu n'en gagnes plus** — tu es au plafond de 10. Tes dix cristaux redeviennent disponibles chaque tour, mais **tu ne consacres plus jamais** : ta répartition est figée pour le reste de la partie.

C'est la même courbe que sans les couleurs ; ce qui s'ajoute, c'est que chaque cristal en porte une.

> **Et si une carte fait gagner deux cristaux ? Ils prennent la même couleur — ACTÉ le 2026-09-27, à l'implémentation de la story 3.2.** Le **Fou du Roi** *(`Docs/cartes-communes.md`)* donne un cristal de plus les tours où le héros n'a pas bougé. On gagne alors **deux** cristaux, et **une seule couleur est choisie, pour les deux**. Un camp gagne ses cristaux ensemble et les consacre ensemble : une consécration par tour, jamais deux.
>
> Pourquoi c'est ce choix-là. « Où en est le tour » est dit par **une seule chose**, la phase *(« un cristal attend sa couleur »)* — et rien ne compte combien en attendent, décidé à la relecture de la story 2.2 : deux champs pour un fait, c'est un champ qui peut se tromper. Laisser choisir deux couleurs demanderait ce compte. **Si tu veux pouvoir répartir, dis-le : c'est un champ de plus sur le camp, et le moteur suivra.**

- **Zéro hasard sur les ressources.** Pas de terrains à piocher, donc ni main pleine de cartes injouables, ni tour où l'on ne tire que des ressources. Tout est décision.
- **L'engagement devient un arc de partie.** On commence généraliste, on se spécialise sous la pression.
- **La répartition adverse est visible** et trahit un plan. C'est un axe de lecture et de bluff.

**ACTÉ — une carte colorée se paie uniquement dans sa couleur**, sans part générique. Une carte grise se paie avec **n'importe quels cristaux**, mélangés si besoin — c'est le seul liant du système, ce qui absorbe une répartition mal tombée et évite les tours morts.

| Carte | Coût | Se paie avec |
|---|---|---|
| Résurrection *(Prêtre blanc)* | 4 blanc | 4 cristaux blancs |
| Relever un mort *(Prêtre noir)* | 3 noir | 3 cristaux noirs |
| Charognard *(grise)* | 3 | 3 cristaux, n'importe lesquels |
| Rituel impie *(bicolore)* | 2 blanc + 2 noir | 2 blancs **et** 2 noirs |

**La conséquence, et c'est le cœur du système :** ta répartition plafonne le coût des cartes que tu peux jouer, **couleur par couleur**. Au tour 8, huit cristaux répartis 5 blanc / 3 noir : la carte blanche à 5 passe, la noire à 3 passe, **la bombe noire à 6 ne passera jamais**.

> **Mono-couleur = accès au haut de la courbe. Bicolore = tu joues petit dans les deux.**

Une troisième couleur ne s'interdit pas, elle **s'auto-limite** : 3 ou 4 cristaux dans chacune, donc un plan de jeu très court dans les trois directions. **Rien n'est interdit ; c'est le coût qui filtre.**

**OUVERT** — une carte rare permettant de **reconsacrer** un cristal. Levier d'équilibrage propre, et carte immédiatement désirable.

### 8.2 Les activations — gouvernent le plateau

- **ACTÉ le 2026-09-26 — UNE activation par tour.** Une activation = déplacer **ou** attaquer avec **une** unité, héros compris. **Un joueur fait une seule chose par tour**, comme aux échecs, et c'est là tout son arbitrage. *(C'était 2 jusqu'à cette date. Le mat devient beaucoup plus lent — « aussi lent qu'aux échecs » —, ce qui est accepté ; et c'est un réglage, `rules.activationsPerTurn`, donc ça se retourne si le mat ne tombe jamais.)*
- **Les sorts ne coûtent pas d'activation** : seuls les cristaux les limitent. Le héros peut donc lancer un ou plusieurs sorts **et** garder son action.
- Le héros n'a **aucun privilège** : le bouger consomme l'activation du tour.
- **ACTÉ le 2026-09-19** — **Une unité ne se déplace qu'une fois par tour.** Elle peut se déplacer puis attaquer, ou attaquer deux fois ; jamais marcher deux fois (§5.1).
- **ACTÉ le 2026-09-19, corrigé le 2026-09-26** — **Un déplacement va jusqu'à la vitesse de l'unité, pour une activation** — deux cases ou une, même prix. **Le prix d'une case se paie en la QUITTANT**, pas en y entrant : **la boue retient celui qui y est entré**. Jamais un chemin de plusieurs cases sur une activation — ce serait le sprint.
- **ACTÉ le 2026-09-26 — une case trop chère se paie sur plusieurs tours**, et l'unité ne bouge **que lorsque le prix est payé en entier**. Le héros, qui a 1 point et 1 activation, **entre** dans un marais *(coût 2)* normalement ; pour **en sortir** il dépense son activation *(rien ne bouge)*, et il ne sort qu'au tour suivant. **Il perd un tour dans la boue**, et l'adversaire joue deux tours pendant ce temps. Ce qui est mis de côté est **perdu** s'il vise une autre case, ou si celle-là se fait prendre.
- **ACTÉ le 2026-09-26 — un héros qui ne peut pas quitter sa case à son tour, et qui est en échec, est mat.** Embourbé et menacé, il n'a nulle part où aller, même si des cases libres l'entourent.
- **ACTÉ le 2026-09-27 — et peu importe *pourquoi* il ne peut pas partir.** « Il ne peut pas quitter sa case » est **une** question, et elle a plusieurs causes : le prix de la case *(la boue)*, et une carte qui le retient — les **Chaînes de givre** du Mage *([`Docs/classes/mage.md`](./classes/mage.md))*, qui empêchent une unité d'être activée. Un héros gelé et en échec est **mat**, comme un héros embourbé et en échec. Sinon la même position donnerait deux issues différentes selon la cause, et le défenseur gagnerait un tour entier pour s'en sortir — ce que la lecture du mat lui refuse *(ADR-11 : le défenseur est passif)*.
- **ACTÉ le 2026-09-19** — **Personne ne bouge en tuant** (§4.1). L'attaquant reste où il est, la cible disparaît — ou perd un point d'armure (§6.1).

**Pourquoi ce point est décisif.** Si le déplacement du héros était gratuit, fuir ne coûterait rien et le mat n'arriverait jamais — le héros danserait indéfiniment pendant que ses minions travaillent. Avec un budget commun, fuir te coûte **tout ton tour** — c'est une action, et un tour n'en a qu'une *(depuis le 2026-09-26)*. Être traqué doit faire mal.

### 8.3 Structure d'un tour

1. **Tu gagnes un cristal** *(jusqu'à 10)*, et **tu choisis sa couleur** — définitivement. Au plafond, tu n'en gagnes plus, donc tu n'en consacres plus.
2. **Tes cristaux dépensés reviennent.** Tous redeviennent disponibles, avec la couleur qu'ils avaient déjà. Ce que tu n'avais pas dépensé ne s'ajoute pas.
3. **Pioche** d'une carte.

   > **ACTÉ le 2026-09-18 — la couleur se choisit AVANT de piocher, donc à l'aveugle.** Ce n'est pas un détail d'ordre : qui pioche d'abord voit sa nouvelle carte et choisit sa couleur en fonction. L'ordre écrit ici est l'ordre joué. Le moteur rend les cristaux dépensés, donne le nouveau, attend la couleur, **puis** fait piocher.
4. **Échec annoncé** — si le héros est menacé, l'interface le dit.
5. **Phase libre** — jouer des cartes *(limitées par les cristaux, pas par l'activation)* et dépenser **son activation**, dans l'ordre voulu.
6. **Fin de tour** — si l'échec persiste, le héros meurt.

---

## 9. Les classes et les couleurs

Une classe **ne change pas** la géométrie du jeu, elle la **plie**. Chaque classe est un verbe : une façon propre de fermer la dernière case de fuite adverse, et une façon propre de sortir quand c'est soi qu'on enferme.

### 9.1 Deux axes qui ne disent pas la même chose

**ACTÉ — chaque classe a un jeu de cartes par couleur, et c'est dans un seul de ces jeux qu'on construit son deck.**

La couleur ne décore pas la classe : elle dit **quel genre** de cette classe on joue. Le Prêtre blanc est le prêtre classique, le Prêtre noir est le nécromancien, le Prêtre vert est le chaman ; le Guerrier rouge est le berserker, le Guerrier blanc le défenseur, le Guerrier noir le chevalier noir. **Ce sont six jeux de cartes différents, pas six habillages.**

Choisir son héros, c'est donc choisir deux choses : la **classe** — ce qu'il sait faire quand il est à une case du mat — et la **couleur** — avec quoi il paie et comment il joue.

| | Ce que ça définit | La question à laquelle ça répond |
|---|---|---|
| **La classe** | un **verbe géométrique** | *quand ton héros est à une case du mat, comment tu sors ?* |
| **La couleur** | une **philosophie de ressource** | *avec quoi tu payes ce que tu fais ?* |

Les deux ne se recouvrent jamais, et c'est ce qui fait que la case produit quelque chose qu'aucun des deux axes ne produirait seul.

**ACTÉ — aucun jeu de cartes n'est partagé.** Il n'existe **pas** de jeu « blanc » commun : « Prêtre blanc » et « Druide blanc » sont deux jeux distincts, sans une seule carte en commun. Conséquence directe : deux classes jouant la même couleur **ne peuvent pas converger vers le même deck**. L'identité de classe est garantie *par construction*, sans aucune règle de quota. Le seul pool partagé du jeu est le gris (§7.1).

**Les cinq couleurs, dites en cases et en activations — jamais en dégâts.**

| Couleur | La philosophie | Ce que ça donne dans un jeu où l'on meurt par la position |
|---|---|---|
| **Blanc** — *ne rien perdre* | ce qui est à toi le reste | rendre un jeton d'armure · sanctuariser une case pour un tour · reposer une unité sur la case qu'elle tenait |
| **Noir** — *payer avec ce qui est à toi* | tes propres corps sont une ressource | tuer ton bloqueur pour ouvrir **ta** ligne de tir · relever un mort **ennemi** sous ton contrôle, ce qui retourne une case contrôlée |
| **Vert** — *en avoir plus* | le nombre et la portée montent avec le temps | poser des corps · une unité qui gagne 1 de portée par tour, donc de la surface menacée |
| **Bleu** — *ne pas être où l'on frappe* | se dérober plutôt qu'encaisser | se téléporter · échanger deux de ses pièces · faire taire ce qui menace, le temps d'un tour |
| **Rouge** — *brûler* | détruire, et c'est tout | tuer à distance à travers les murs · le Guerrier rouge, le berserker, est l'autre exemple qui l'appelle |

**La liste des couleurs n'est pas fermée.** Cinq sont nommées, et le moteur n'en connaît aucune par cœur : elle lui est donnée dans les réglages (`rules.colors`), ce qui permet d'en ajouter une sans toucher une ligne de code.

**ACTÉ — aucune couleur ne rend une unité plus résistante autrement que par l'armure** (§6.1). Il n'y a pas de points de vie, donc pas de soin, pas de drain, pas de régénération. « Soigner », ici, veut dire **rendre un jeton d'armure** : ça coûte une activation de plus à l'attaquant, et ça ne demande aucune addition.

**Les cartes bicolores existent** — par exemple 2 blanc + 2 noir. Ce ne sont pas des cartes d'identité, l'identité étant déjà garantie par le verrouillage : ce sont des cartes d'**orientation hybride**, et elles arrivent tard par construction, puisqu'elles exigent des cristaux des deux côtés.

**Le filtre est économique, jamais réglementaire.** Rien n'interdit de glisser dans son deck une carte qu'on aura du mal à lancer. C'est le droit du joueur ; sa répartition de cristaux ferme d'elle-même l'accès au haut de la courbe de l'autre couleur.

**OUVERT — combien de couleurs par classe.** Deux ou trois. Trois donne plus d'archétypes et multiplie d'autant la production.

### 9.2 Le verbe de chaque classe

Reprenons la position de mat du §4.5 — héros du camp haut en h5, mêlée du camp bas en f5, archer du camp bas en **h2**. Voici comment chaque classe s'en tire :

### Guerrier — *tenir*
Il bouche le tir : il déplace un garde en **h4**. La ligne de l'archer s'arrête là, h5 n'est plus en échec, et h6 se rouvre. Coût : une unité immobilisée pour toujours. Variante propre à la classe : son bouclier rend h6 vivable malgré la menace, et le héros y monte.
En attaque, ses unités sont des **ancres** : impossibles à pousser ou téléporter, donc une case qu'il ferme ne se rouvre pas.

### Mage — *déplacer*
Il coupe sans rien dépenser : un mur de force sur **h3** produit le même effet que le garde du guerrier, sans engager d'unité, et disparaît en deux tours. Sortie de secours plus chère : le héros clignote en c3 et toutes les cases fermées par le camp bas ne servent plus à rien.
En attaque, il ferme des cases **sans unité** — le mur verrouille une case de fuite sans exposer personne.

### Chasseur — *atteindre*
Il repousse le fermeur : un tir sur la mêlée en f5 la renvoie en **e5**. Elle ne contrôle plus g4, g5 ni g6 — trois cases de fuite rouvertes d'un coup, le héros sort en g6.
En attaque, ses rayons ferment des cases **de loin, sans jamais s'exposer**, et sa poussée exécute l'arc stratégique du jeu : acculer le héros adverse au bord.

### Voleur — *contourner*
Il n'était jamais piégé — mais il avait préparé le coup. Sa **Substitution** *(portée 3)* échange son héros avec une unité amie proche : il quitte le coin sans traverser une seule case menacée. La condition est exigeante et c'est ce qui l'équilibre — il faut avoir posté cet allié sur une case sûre plusieurs tours à l'avance.
En attaque, ses unités se glissent derrière les lignes adverses, et il ouvre un cercle **de l'intérieur** en forçant un minion ennemi à se déplacer d'une case.

### Prêtre — *ramener*
Il ne fuit pas et il ne crée rien : il **remet en place ce qu'on lui a retiré**. Une unité est morte en **h4** au tour précédent, tuée justement pour dégager la ligne de l'archer ? Il l'y ressuscite. La ligne se rebouche, h5 n'est plus en échec, h6 se rouvre.
Sa condition est exigeante et c'est ce qui l'équilibre : **il lui faut un mort sur la bonne case.** Son échappatoire n'existe que parce que l'adversaire a dû tuer pour fermer ses cases — plus le mat est propre, plus le Prêtre a de matière. En attaque, il rend ses fermeurs increvables : tuer une case qu'il tient coûte deux fois.

### Druide — *faire pousser*
Il fait apparaître de la matière là où il n'y en avait pas : un corps **adjacent à l'une de ses unités**. Un minion à lui traîne en g3 ? Il fait pousser un bloqueur en **h4**, et la ligne de l'archer s'arrête là.
La différence avec le mur du Mage est nette : le mur est **immatériel et temporaire**, il coupe une ligne et disparaît ; la pousse du Druide est **un corps**, elle occupe, elle contrôle, elle peut être tuée — et elle reste. Sa condition à lui : **avoir une unité vivante à côté de la bonne case.**
*(Point d'équilibrage à surveiller : si la pousse est autorisée à côté du **héros**, la condition est toujours remplie quand c'est lui qui est menacé, et l'échappatoire devient inconditionnelle — ce que l'invariant n°1 interdit. Elle est donc adjacente à un **minion**.)*

**Le vrai bénéfice.** Le même plateau, les mêmes cases fermées, six sorties totalement différentes. Connaître la classe adverse change ta façon de construire ton mat : contre un mage tu ne perds pas ton temps à fermer le bord, contre un guerrier tu attaques la colonne de tir. Ça crée une couche de lecture de l'adversaire **sans une seule créature exclusive**.

**ACTÉ — les classes s'ajoutent, elles ne se remplacent pas.** Guerrier, Mage, Chasseur et Voleur restent tels qu'ils sont ; Prêtre et Druide viennent s'y ajouter. Le travail sur les couleurs commence par **Prêtre et Druide seulement** (§13) : ce sont les deux dont le verbe se décline le plus visiblement en blanc, en noir et en vert.

---

## 10. Invariants de conception

Règles à ne jamais enfreindre en créant une carte. Chacune ferme un trou identifié.

1. **Toute échappatoire a une géométrie et un coût.**
   Une classe dont la case de fuite est inconditionnelle est immatable, donc casse le jeu. Le mage ne se téléporte pas « ailleurs » mais **à 3 cases** — son anneau d'arrivée est lui-même matable. Le voleur a besoin d'une **unité amie** pour échanger — cette unité est visible, donc tuable ou repoussable. Contre un mage on mate par le contrôle du territoire ; contre un voleur on s'occupe d'abord de ses minions.

2. **L'échappatoire est le pouvoir de classe du héros, et il se paye.**
   Ce n'est **pas** une carte tirée au hasard : le joueur l'a **en main dès le premier tour et toute la partie**. Ce qui la borne n'est donc pas la pioche, c'est le **prix** — très élevé — et le fait qu'un second usage coûte encore plus cher.

   La conséquence est que **le mat n'arrive pas quand l'adversaire n'a plus la carte, mais quand il ne peut plus la payer.** Une grande partie du jeu consiste à **le forcer à dépenser**, puis à frapper pendant qu'il est à sec.

   **OUVERT** — le prix exact, la façon dont un second usage renchérit, et si le pouvoir est **passif** *(il se déclenche seul)* ou **joué** *(le joueur décide)*. Voir §12.

3. **Aucune carte ne crée une menace mortelle dans le tour où elle est jouée.** (§7.4)

4. **Les bonus inclinent, ils n'obligent jamais.**
   Test : *un joueur pourrait-il raisonnablement s'en passer ?* Si la réponse est « jamais », la carte est trop forte.

5. **Le plafond d'unités est indépendant des cristaux.**
   Peu d'unités + mobilité = un tour jouable et rapide. Si le nombre d'unités dérape, le rythme s'effondre et le jeu meurt sur mobile.

6. **La surface totale menacée est le cadran d'équilibrage du jeu.**
   Avant d'ajouter une unité à longue portée, mesurer combien de cases elle ferme. C'est la métrique n°1 à surveiller.

---

## 11. Une partie type, de bout en bout

> ✅ **Cette partie est jouée pour de vrai par le moteur** *(réécrite le 2026-10-21, [story 3.20](../artifacts/stories/STORY-3.20-la-partie-type-jouee.md))*. Chaque coup ci-dessous est dans `packages/cards/armies-deployed.test.ts`, avec les cartes de `packages/cards/` et les réglages de `packages/rules/default.json` ; la position de départ est écrite dans le fichier de seed, `supabase/migrations/20261129120100_seed_data_matches.sql`, sous le nom `armies-deployed`, et `npm run match -- --scope local start-game-from armies-deployed` la repose dans la simulation pour qu'on la rejoue à la main. ⚠️ **Ce début de partie porte le plateau et les deux pioches, pas les mains** : un fichier de situation n'a pas de clé pour ça, donc la commande distribue une main de quatre là où la partie en donne sept au joueur A — ses quatre piochées **plus les trois cartes qu'il a achetées sans les poser**.
>
> ✅ **Et le dépôt livre cette partie TOUT JOUÉE** — `mate-in-nine`, ses 54 coups, du déploiement au mat. Écrite dans le fichier de seed depuis la [story 4.3.1](../artifacts/stories/STORY-4.3.1-un-seul-fichier-de-seed.md) ; c'était un dossier commité depuis la 4.1.7 :
>
> ```bash
> npm run replay -- --scope local --from mate-in-nine   # puis next, back, end, show board
> ```
>
> On la regarde coup par coup, en avant et en arrière, sans rien jouer. `start-game-from armies-deployed` reste là pour **rejouer** le récit soi-même ; `--from mate-in-nine` sert à **le relire**. Un test la rejoue à chaque `npm test` et exige le mat : le jour où une règle du moteur change, elle ne cessera pas de mater en silence.
>
> **Le récit précédent ne se jouait pas**, et il a fallu le réécrire : il nommait deux cartes qui n'existent pas *(le « Lancier » et la « Gargouille »)*, il donnait au joueur A un budget qui ne tombait pas juste, il comptait deux activations par tour alors qu'il n'y en a qu'une depuis le 2026-09-26 — et surtout **sa position de mat ne mate plus un Mage**, qui marche de deux cases depuis la story 3.17. Ce que le jeu fait vraiment est ci-dessous.

**Joueur A — Chasseur** (camp bas, rangées 1-2). **Joueur B — Mage** (camp haut, rangées 7-8).

### Déploiement — avant le tour 1

Chacun dépense ses dix-huit cristaux gris dans les cartes communes et pose son armée dans son camp, sans voir l'autre. **Deux forteresses sont tirées au sort** avant que personne ne se place : ici **f3** et **d6**.

**A joue solide, et il dépense tout** : héros en **d1**, deux Hallebardiers en **c2** et **e2**, un Archer en **b1** qui tire vers le nord, un Éclaireur en **b2**. Il achète en plus un second Archer, un Piquier et un Pavois qu'il garde en main — **dix-huit cristaux, il ne lui reste rien**.

**B joue léger** : héros en **e8**, un Hallebardier en **d7**, une Fronde en **f7**. **Six cristaux dépensés, douze gardés** — c'est lui qui ouvrira la partie. Il parie sur ses sorts et sur le tempo plutôt que sur ses murs.

**Puis chacun pioche sa main de quatre** et remet sous son deck ce qui ne lui convient pas, pour en repiocher autant — le mulligan (§7.3). A tient donc **sept** cartes au premier tour : ses quatre piochées et les trois qu'il a achetées sans les poser. Les deux decks font **trente** cartes, et aucun des deux ne se vide de la partie.

Les lignes de B sont moins bien bouchées. C'est un pari assumé, et il le paiera au tour 4.

### Tours 1 à 3 — le développement

Les deux camps avancent. B pousse son Hallebardier vers le centre — d7, d6, d5 — et descend sa Fronde en f6. A ne fait qu'une chose, mais toujours la même : **il remonte son Archer vers la colonne e**, b1, c1, d2, e3.

Rien de spectaculaire — mais c'est ici que la partie se joue. **À une activation par tour, un plan est une suite de coups qu'on ne peut pas interrompre**, et A en a choisi un : amener un tireur à portée du héros adverse.

### Tour 4 — le premier échec

A pose son Archer en **e4**. Il tire vers le nord : e5, e6, e7 — et **e8**, où se tient le héros de B. **Échec.**

B a son tour entier pour répondre — le suivant, puisque c'est lui qui ouvre chaque tour et A qui le ferme (§4.3).

### Tour 5 — la sortie du Mage

B joue son **Clignotement**, pour quatre cristaux bleus : son héros se téléporte de e8 en **g8**, hors de la colonne que l'Archer tient.

**Et ça marche.** L'échec est levé, le héros est en sûreté, et A n'a rien gagné d'autre qu'un Archer bien placé. **Mais B a brûlé sa carte, et A le sait.**

### Tours 6 à 8 — la traque

A ne déplace plus son Archer : **il le laisse exactement où il est**. La colonne e restera fermée jusqu'à la fin, et c'est elle qui tuera. Son second Hallebardier monte par le centre droit — e2, e3, f4, g5, g6.

B contre-attaque au tour 7 : son Hallebardier descend et **tue celui de A resté en c2**. C'est sa seule vraie chance — obliger A à défendre. A ne défend pas et continue de monter.

### Tour 9 — le mat

Le Hallebardier de A arrive en **g7**. Il tient les huit cases qui l'entourent, dont **g8**, où se tient le héros de B. **Échec** — et A finit son tour.

Le moteur lit la position (§4.3, le premier moment). **Le héros de B marche de deux cases**, c'est le trait du Mage : il peut donc sauter par-dessus tout et retomber n'importe où dans le carré de cinq sur cinq autour de lui. Onze cases de ce carré sont sur le plateau :

| Les cases | Qui les ferme |
|---|---|
| f6, g6, h6, f7, h7, f8, h8 | le **Hallebardier** en g7 |
| g7 | il y est |
| e6, e7, e8 | l'**Archer**, toujours en e4 |

**Aucune case de fuite. Mat, à la fin du tour de A. B ne joue pas** — il n'aurait rien pu faire : plus de Clignotement, et ce n'est de toute façon pas son tour, le défenseur est passif.

Partie terminée en **neuf tours**.

### Ce que ce déroulé démontre

- **La menace est lente et visible.** À une activation par tour, A a mis quatre tours à amener un seul tireur. B l'a vu venir et a eu le temps de répondre.
- **La sortie du Mage a fonctionné**, une fois, et elle a coûté quatre cristaux. Elle n'était ni inutile ni infaillible.
- **Ce n'est pas la pièce qui donne l'échec qui tue.** Le Hallebardier arrive au dernier tour, mais le mat n'existe que parce que l'Archer n'a plus bougé depuis le tour 4. **Une pièce qui ne fait rien pendant cinq tours peut être celle qui gagne.**
- **Un héros qui marche de deux cases ne se mate pas comme les autres** : il faut fermer onze cases, pas huit. C'est le bord du plateau qui rend la chose possible.
- L'issue s'est jouée sur le **territoire**, pas sur des points de vie.

---

## 12. Questions ouvertes

- **Chiffres** — **plafond d'unités** *(jamais fixé ; le moteur le lit dans sa configuration, ADR-04)*, taille de la main, cartes piochées par tour, nombre de cartes de garde, courbe des cristaux. À caler en jouant de vraies parties.
- **Installation** — le stock de cristaux gris *(18 pour commencer)*, à ajuster après de vraies parties ; le déploiement caché et l'enchère d'initiative sont actés (§7.2).
- 🔴 **Où vont les morts** *(ouvert le 2026-10-02)*. Le moteur **ne garde rien** : une unité tuée sort du plateau et disparaît. Or cinq choses du Prêtre en dépendent — son trait de classe, Relève, Résurrection, Charnier, Nécromancie. L'idée retenue à creuser est **une pile de morts par camp**, à ne pas confondre avec une liste des cartes jouées : *quitter le plateau* n'est pas *mourir*, et un sort pourra très bien renvoyer une unité dans son deck. **À payer avant la première carte qui ramène un mort**, donc avant l'epic du second palier. Détail et questions ouvertes : [`artifacts/etudes/piste-pile-des-morts.md`](../artifacts/etudes/piste-pile-des-morts.md).
- ✅ **Une carte qui protège de ce que l'adversaire joue** — **écrite le 2026-10-02** : *Bénédiction*, chez le Prêtre blanc *([`classes/priest.md`](./classes/priest.md))*. Elle met **un minion** à l'abri de toute carte adverse jusqu'au tour suivant, jamais le héros, et jamais d'un coup porté par une unité. La première tentative, *Enracinement*, ne protégeait que du déplacement forcé, donc d'une seule carte du jeu : retirée le même jour.
- **Les couleurs** — lesquelles existent *(cinq nommées, la liste n'est pas fermée)*, et quel genre chaque croisement classe × couleur donne · le plafond de coût des cartes communes et son quota par deck, seul endroit où un quota reste probablement nécessaire (§7.1) · la **reconsécration** : carte rare, ou mécanique de base (§8.1) · le coût maximum d'une carte, piste **10**, qui tombe sur le plafond de cristaux et n'est pas un hasard.
- **Les objets de case** — un cristal à ramasser, un piège qui paralyse. Décidé sur le principe (§3.1), à concevoir : qui les pose, sont-ils visibles, que devient un piège déclenché.
- **Les créatures sensibles au feu, à la foudre, ou à ce qu'on voudra** — **ACTÉ sur le principe le 2026-12-08**, reste à concevoir. L'**Animation** du Druide anime un bois : ses arbres deviennent des créatures qui marchent, frappent, et portent **trois jetons d'armure** — donc quatre coups à encaisser avant de mourir, puisqu'un coup qui retire exactement ce qui reste laisse la pièce debout à zéro. L'utilisateur veut qu'une carte de feu en vienne à bout d'un seul geste. Ses mots, le 2026-12-08 :

  > *« il faut leur donner 5 points d'armure au passage mais ils sont sensibles au feu, je ne sais pas comment on pourra implémenter ça mais il faudra pouvoir les faire mourir sur une boule de feu par exemple du magicien. Mais je pense que ce n'est pas implémenté encore dans le moteur cependant il faut noter l'idée au passage!! »*

  **Et le moteur ne sait pas faire ça** : un coup retire **un** jeton d'armure, et rien ne distingue un coup d'épée d'un incendie. Il n'y a pas de type de dégât dans ce jeu, parce qu'il n'y a pas de dégât du tout (§6.1).

  ⚠️ **La carte de feu qui existe n'aide pas.** L'*Incendie* du Mage rouge **détruit un terrain**, elle ne touche aucune unité : elle brûle le bois **avant** qu'il soit animé. Une fois les arbres levés, le terrain a disparu et l'Incendie n'a plus rien à brûler. Donc il faudra bien une carte neuve, et un mot neuf.

  **Ce que l'utilisateur a tranché, le 2026-12-08** — *« le but est de créer des matchs up intéressants donc on aura des cartes sensibles au feu, donc on indiquera sur les cartes "sensible au feu / à la foudre ou ce qu'on veut" et on l'implémentera »*, et *« Ici les arbres sont sensibles au feu pour le moment »*.

  **La faiblesse est écrite sur la créature, pas sur le sort qui frappe.** C'était la première des deux pistes, et c'est celle qui crée les oppositions voulues : une créature sensible au feu l'est face à **toutes** les cartes de feu, celles qui existent et celles qui viendront, et c'est ce qui fait qu'un deck de feu est bon contre un Druide et mauvais ailleurs. L'autre piste — *« ce sort ignore l'armure »* — est écartée : elle aurait ignoré l'armure de **tout le monde**, donc elle n'aurait opposé personne à personne.

  **Ce qui reste à concevoir, et qui n'est pas tranché :**

  - **La liste des éléments** — le feu et la foudre sont nommés, la liste n'est pas fermée. Comme les couleurs, elle vivra dans les données, jamais dans le moteur.
  - **Ce que la faiblesse fait exactement.** Deux lectures possibles, et il faudra choisir : la créature **meurt** du premier coup de cet élément, armure ou non ; ou son armure **ne compte pas** contre lui, ce qui n'est pas la même chose dès qu'une carte rendra des jetons.
  - **Comment une carte dit qu'elle frappe par le feu.** Un sort porte son élément, et une créature porte ce à quoi elle est sensible : deux mots neufs sur les cartes, que le moteur comparera **sans savoir ce qu'est le feu** — exactement comme il compare les couleurs aujourd'hui.
  - **Le prix.** Une faiblesse rend une créature moins chère, et la formule du §6.3 n'en tient pas compte.

  **Aujourd'hui, une seule créature en porte une** : les arbres de l'Animation, sensibles au feu. **Et rien n'est implémenté** — le mot n'existe ni sur les cartes ni dans le moteur.

- **Trait du Guerrier** — charger sur une case contrôlée reste le trait le plus puissant des quatre, même borné par l'obligation de résoudre l'échec dans le tour même (§5.1). À surveiller en jouant : s'il rend le mat sensiblement plus cher, le restreindre (une fois par tour, ou conditionné à de l'armure).
- **Portée de la Substitution du voleur** — 3 cases est une hypothèse. Son déplacement de base (échange adjacent) est en revanche **ACTÉ** et suffit à le caractériser.
- **Coefficients de la formule de prix** (§6.3) — arbitraires par construction. C'est le premier réglage à revoir après de vraies parties.
- **Portée maximale des rayons** — 4 cases est une hypothèse ; c'est le réglage qui décide si un héros mal gardé est puni tôt ou tard.
- **À quelle vitesse les cases se ferment** — il n'existe pas de « vitesse des unités » globale : chaque carte a la sienne. La vraie question est le rapport entre ce que l'attaquant referme **avec son activation** et la **seule case** que le héros ouvre en fuyant. *(Depuis le 2026-09-26 c'est une contre une : l'analyse qui suit a été écrite avec deux activations, et reste à refaire après de vraies parties.)* Sur les cartes actuelles, un Archer qui **pivote** referme jusqu'à 4 cases sans bouger, un Piquier qui avance en ferme jusqu'à 4 autres : l'attaquant tient à peu près le rythme. **Ce sont les tireurs qui ferment vite, en changeant de direction, pas les troupes en marchant** — si le mat tombe trop vite, le levier est donc de rendre le pivot plus cher, pas de ralentir les déplacements.
- **Attaque héros contre héros** — validée sur le principe, à concevoir après le MVP.
- ~~**Départage d'une partie infinie** — critère aux points à définir (§4.4).~~ **Tranché le 2026-09-21** : pas de points ; la nulle au bout de 50 tours pleins sans attaque, et la pendule (§4.4).
- **Classes ou peuples** — la structure retenue (cartes communes + créatures et sorts par croisement classe × couleur) permet de trancher plus tard. Une classe qui marche peut devenir un peuple en recevant des unités ; l'inverse est impossible.
- **UI de signalement des menaces** — indispensable, et c'est un gros poste. Comment montrer les cases contrôlées sans noyer le plateau de rouge ? Piste : n'afficher que le contrôle **au voisinage du héros**, et les rayons à la demande.
- **Le pouvoir de héros — hors du MVP, noté le 2026-09-22.** Un bouton réutilisable chaque tour, à la Hearthstone, **n'existe pas** dans ce jeu et n'est pas prévu pour l'instant. On le rouvrira **si les traits de classe se révèlent trop maigres pour différencier les héros** — c'est la solution de repli du §5.1. Deux formes possibles si on y vient : un pouvoir qui coûte des cristaux à chaque usage ; ou, idée retenue le 2026-09-22, **une carte qui revient en main à chaque tour** — jouée, elle revient au tour suivant ; pas jouée, elle reste simplement en main. La seconde a l'avantage de ne rien ajouter au moteur : c'est une carte comme les autres, avec un seul mot de plus *(« elle revient »)*. Reste ouvert dans les deux cas : le prix, et si le pouvoir dépend de la classe seule ou aussi de la couleur dominante.
- **Survivre une fois à un mat** — **ACTÉ que les pouvoirs de héros se jouent à son propre tour** : le mage se téléporte, le voleur échange sa place, le druide fait pousser un bloqueur. Aucune fenêtre de réponse n'est nécessaire pour ça, et il n'y en a pas.

  Ce qui reste ouvert est plus étroit : **un effet qui se déclenche quand le héros est attaqué et lui laisse un tour de survie**, une fois dans la partie. Deux choses à trancher :

  1. **Le prix.** L'invariant n°1 (§10) interdit l'échappatoire inconditionnelle. Une immunité doit donc coûter — une carte dépensée, une fois par partie, et rien d'autre.
  2. **Ce qui la borne, c'est le prix.** Ce qui rend cette immunité acceptable est l'invariant n°2 : elle est toujours là, mais **elle se paye**, et un second usage coûte plus cher. Gratuite, elle sauverait le héros à chaque fois et l'invariant n°1 tomberait.

     *(Corrigé le 2026-09-12. Cette phrase disait que « le moteur essaie tout ce que le défenseur pourrait faire, traits passifs de classe et cartes en main compris (§4.3) ». C'était l'ancien modèle, et elle citait le §4.3 comme autorité alors qu'il dit le contraire depuis le même jour : **au tour de l'attaquant, le défenseur est passif**, et seule une carte réactive **déjà jouée** peut le sauver. C'est exactement l'effet dont parle ce paragraphe.)*
- ~~**La forteresse**~~ — **tranchée le 2026-10-08**, voir §3.1. Ce qu'elle donne : personne n'y est frappé *(sauf s'il a agi de loin depuis l'abri, ACTÉ le 2026-12-10)*, et qui s'y tient ne frappe rien à côté de lui. Deux par plateau, posées à l'installation, conquises en y entrant, et il n'y a pas de carte qui en construit.
- **Nom du jeu.**

---

## 13. Périmètre du MVP

Le MVP répond à **une seule question** : *le mat géométrique est-il amusant ?* Tout ce qui ne sert pas à y répondre est exclu.

### Inclus
- Plateau 8×8, en cases grises. Aucun art.
- Le héros, son déplacement, l'échec, le mat.
- Le contrôle des cases et l'affichage des menaces (même moche — mais il **doit** être là, sinon on ne teste rien).
- Une dizaine d'unités des **cartes communes**, dont au moins deux à longue portée, toutes en rayons directionnels (pour que l'angle mort existe).
- Pas de points de vie : une attaque tue.
- Cristaux et consécration, pioche, main, **une activation par tour**.
- L'installation en cristaux gris : stock fixe, pose libre dans son camp. **Version minimale** — pas d'écran de composition d'armée, on choisit dans une liste de 10 unités.
- **Deux classes seulement : Chasseur et Mage.** Ce sont les plus directement opposées sur la mécanique centrale — l'une ferme et pousse, l'autre s'échappe. C'est exactement le couple qui teste la boucle mat/évasion, pour une fraction du coût d'équilibrage de six classes.
- **Deux joueurs, chacun sur son écran, par le serveur** *(Colyseus, ADR-09)*, chacun son tour. **Changé le 2026-12-01** — ce paragraphe disait « deux joueurs sur la même machine ». Les mots de l'utilisateur : *« on ne va pas développer un mode de jeu spécifique pour que les 2 joueurs jouent sur le même écran, on passe par la couche réseau, on revoit tout ça »*. Pour essayer le jeu seul, on ouvre deux onglets sur le même serveur.

### Le deuxième palier — Prêtre et Druide, et les couleurs

Le MVP ci-dessus teste **une seule chose** : le mat est-il amusant ? Il n'a pas besoin de couleurs, et les y mettre brouillerait la réponse. Le palier suivant teste **la deuxième** : la grille classe × couleur produit-elle des decks différents ?

| | Blanc — *ne rien perdre* | Noir — *payer avec ce qui est à toi* | Vert — *en avoir plus* |
|---|---|---|---|
| **Prêtre** — *ramener* | remettre en place | reprendre aux morts | — |
| **Druide** — *faire pousser* | ce qui pousse tient | pourrir pour pousser | croître |

Cinq cases, plus le gris. Le blanc apparaît chez les deux classes, et **c'est fait exprès** : c'est le banc d'essai du modèle.

> **Le test qui valide ou tue le concept.** Si le blanc du Prêtre et le blanc du Druide se ressemblent, le système ne vaut rien — deux pools distincts contenant les mêmes cartes, c'est du travail en double pour rien.
>
> Ils doivent être lisiblement différents. **Le blanc du Prêtre remet en place ce qui a été retiré** : il intervient, il ressuscite, il rend l'armure. **Le blanc du Druide fait que ce qui pousse tient** : ses corps arrivent déjà durs, ils ne se laissent pas déplacer.
>
> **À écrire en premier, avant tout le reste.** Si l'on devine la classe rien qu'en lisant la carte, le modèle fonctionne. Sinon on le saura au bout de vingt cartes au lieu de quatre cents.

### Exclu — explicitement
- Tout art, animation, effet, son.
- ~~Le réseau. On ne débogue pas « jeu » et « réseau » en même temps.~~ **Retiré de la liste le 2026-12-01** : le réseau est dans le MVP, voir « Inclus ». Restent exclus : les cadences et l'horloge.
- La collection, le matchmaking *(prévu après, Epic 6)*, la progression. *(« Les comptes » étaient dans cette liste : **retirés le 2026-12-07** — chaque joueur a un compte, aucune session anonyme. « Le deckbuilder » aussi : **retiré le 2026-12-07** — *« il faudra bien un moyen pour qu'on puisse créer un deck avant »*.)*
- L'attaque héros contre héros.
- Les créatures spécifiques aux classes.
- L'armure — elle arrive avec le Guerrier, hors MVP.
- Les cartes légendaires et le mot-clé d'activation immédiate.
- Le voleur et le guerrier.
- **Le pouvoir de héros** — le bouton réutilisable à la Hearthstone. Les traits de classe (§5.1) font le travail pour l'instant ; s'ils ne suffisent pas, §12 dit sous quelles formes on le rouvrira.
- L'horloge et les cadences — **la règle est actée** (§4.4 : toute partie est chronométrée, la pendule à zéro fait perdre), l'implémentation vient après, reprise de lichess. Le moteur sait déjà recevoir le verdict de la pendule (story 2.7).
- Le mode solo et l'IA.
- Le mobile.

### Critère de réussite
Deux personnes jouent trois parties d'affilée **et veulent en faire une quatrième**. Si le mat tombe par accident, ou s'il ne tombe jamais, on règle les chiffres — pas le code.

---

*Prochaines étapes : (1) jouer le MVP sur un vrai échiquier avec des jetons de papier pour caler les chiffres du §12 ; (2) en déduire les ADR au moment de bâtir.*
