# Les classes

> Les **règles** vivent dans le [PRD](../PRD.md), les cartes communes dans [cartes-communes.md](../cartes-communes.md).
> Le deck piochable ne contient **que des cartes de classe** : les cartes communes s'achètent en cristaux gris à l'installation et ne se piochent jamais (PRD §7.3).

> ## ⛔ Ces kits ne sont pas un chantier ouvert
>
> **Ce sont des illustrations, pas une conception.** Elles servent à une seule chose : prouver que les couleurs sont **exprimables** dans ce jeu — en cases et en activations, sans points de vie — et que le blanc du Prêtre ne ressemble pas au blanc du Druide.
>
> **L'équilibrage et la conception des cartes sont un travail à part entière, et ce n'est pas le moment.** La priorité est que **les mécaniques tournent** : le contrôle, l'échec, le mat, le tour, les cristaux. Tant que le mat n'est pas prouvé amusant, arbitrer entre le Prêtre blanc et le Prêtre noir est du temps dépensé sur du sable.
>
> Rien ici n'est à équilibrer, à chiffrer ni à discuter avant l'Epic 3. *(Cadré le 2026-09-10.)*

> **PROPOSITION** = non validé. Le **premier palier** ne retient que **Chasseur** et **Mage**, sans couleurs et **sans créature de classe** — uniquement des sorts. Le **second palier** ouvre la grille classe × couleur avec **Prêtre** et **Druide** (PRD §13).

> **Le nom français est une traduction, pas la donnée.** Chaque carte porte son **`id` anglais** à côté de son nom : c'est lui qui part en JSON. « Archer » et « Piquier » vivront dans un fichier de traduction ([règle de langue](../../.claude/rules/language.md)). **Une carte ajoutée sans son `id` est incomplète.**

---

## ⚠️ Un héros a DEUX choses, et il ne faut jamais les confondre

*(Posé le 2026-10-15, parce que ce document les mélangeait depuis le début — une seule colonne « son trait » portait tantôt l'un, tantôt l'autre.)*

| | **Le trait** | **Le pouvoir** |
|---|---|---|
| **Ce que c'est** | une règle du jeu **différente pour ce héros-là** — **passif**, il ne se joue pas | ce qu'on joue **quand on sélectionne le héros sur le plateau et qu'on le fait attaquer** une créature |
| **Ce qu'il coûte** | **rien** — et il n'y a **rien à activer** *(voir juste en dessous)* | **une activation**, comme le pas d'une unité |
| **Exemple** | le Guerrier **charge** : il est le seul à pouvoir finir son pas sur une case contrôlée | le Guerrier **balaie et frappe deux créatures** parmi ses voisines |

### ⛔ Le trait est PASSIF. Le pouvoir est ce qu'on joue.

**ACTÉ le 2026-10-17**, et ça **remplace** ce que ce document disait depuis le 2026-10-15 — *« les six traits sont actifs »*. C'était faux et illisible, et c'est une question d'écran qui l'a montré : *« dans le cas du Prêtre, comment on sait en cliquant sur une unité si c'est le trait ou le pouvoir qu'on veut activer ? »*

**Un trait ne s'active jamais. Il change ce qui est permis à ce héros-là, et ça se voit sur le plateau.**

| Le trait | Ce que le joueur fait pour l'avoir | Ce qu'il voit |
|---|---|---|
| [**Guerrier**](warrior.md) — charger | **rien** — il déplace son héros comme tout le monde | une case tenue par l'ennemi est allumée |
| [**Voleur**](thief.md) — échanger sa case | **rien** | la case d'un ami est allumée |
| [**Mage**](mage.md) — se téléporter | **rien** | les cases à deux pas sont allumées |
| [**Chasseur**](hunter.md) — marcher deux fois | **rien** — il déplace une seconde fois, et c'est gratuit | les cases qui l'éloignent restent allumées après son pas |
| [**Prêtre**](priest.md) — son aura | **rien** | ⚠️ **rien ne s'allume** : l'aura est sur ses **minions**, pas sur ses cases. Elle se montrera sur les pièces — *un liseré*, piste retenue le 2026-10-17 |
| [**Druide**](druid.md) — traverser les forêts | **rien** | une forêt est allumée alors qu'elle ne le serait pas pour un autre |

**Aucun des six ne coûte d'activation.** Quatre se greffent sur un geste que le joueur faisait de toute façon, deux ne se jouent pas du tout.

> ### Le test, et il est simple
>
> **Si le joueur doit choisir entre deux choses sur la même case, ce n'est pas un trait.**
>
> C'est ce qui a tué la **conversion du Prêtre** — endormir et convertir se jouaient tous les deux en cliquant une unité ennemie. Elle devient une carte : une carte se clique **dans la main**, et il n'y a jamais d'ambiguïté. La règle complète est dans [`Docs/interface.md`](../interface.md).

### ⚠️ Un héros tient exactement ce que son pouvoir atteint

*(Tranché par l'utilisateur le 2026-10-15, et ça **remplace** le PRD §5 du 2026-09-19, qui disait qu'un héros ne contrôle rien.)*

**Comme un roi aux échecs** : les cases qu'un héros peut frapper sont celles où le héros d'en face ne peut pas mettre les pieds. Ni plus — il ne tient rien au-delà de sa portée —, ni moins.

Ce que ça entraîne, et qu'il faut avoir en tête :

- **Deux héros ne peuvent plus se coller**, sauf si l'un d'eux est le [Guerrier](warrior.md), qui **charge** — le seul pas qui entre sur une case tenue. Sa charge, inutile jusqu'ici, devient sa raison d'être.
- **On se tue donc à distance.** Le Chasseur à 4 cases, le Mage à 2. Le Prêtre et le Druide ne tuant personne, **ils ne peuvent pas achever un héros** : ils gagnent par le mat.
- **La portée d'un pouvoir est devenue un chiffre d'équilibrage**, parce qu'elle dit deux choses à la fois : jusqu'où il frappe, et combien de cases il ferme.

### La table des douze — six traits, six pouvoirs

| Classe | Son **trait** | Son **pouvoir** | Cases tenues | Codé ? |
|---|---|---|---|---|
| [**Guerrier**](warrior.md) | il **charge** — **et sa charge emmène son coup**, pour une seule activation | il **balaie et frappe deux créatures** parmi ses 8 voisines : le joueur en clique **une**, le moteur **tire la seconde au sort**, héros compris *(2026-10-17)*. Un coup, donc l'armure encaisse | **8** | ✅ les deux |
| [**Voleur**](thief.md) | il **échange sa case** avec une unité amie voisine | il **empoisonne** **une** de ses 8 voisines : elle meurt à son prochain tour, et **l'armure n'y peut rien** | **8** | ✅ les deux |
| [**Chasseur**](hunter.md) | il **marche deux fois** dans le tour, gratuitement — mais le second pas doit l'**éloigner de tous** | il **tire à l'arc** — un rayon de **4**, qu'il oriente | **4** | ✅ les deux |
| [**Mage**](mage.md) | il **se téléporte jusqu'à 2 cases** au lieu de marcher, par-dessus tout, et **aucun sol ne le retient** | il **lance un projectile magique** — étoile de **2** | **16** | ✅ les deux |
| [**Prêtre**](priest.md) | **une aura de bénédiction** — ses minions voisins gagnent **+1 armure** *(un seul jeton, qui ne revient pas)* et **+1 attaque** *(leur coup retire 2 jetons au lieu d'1)* | il **endort** — un *mez*, à ses **8 voisines** | **8** | ✅ les deux |
| [**Druide**](druid.md) | il **traverse les forêts sans rien payer** — zéro activation | il **immobilise** — un *root*, étoile de **2** | **16** | ✅ les deux |

> ### Ce que la story 3.13 a livré, le 2026-10-16
>
> **Cinq pouvoirs sur six sont dans le moteur**, et un héros tient exactement ce que le sien atteint. Ce qui manque :
>
> - **le Voleur** : son poison tue **à une date**, et rien ne sait encore faire ça *(story 3.18)*. En attendant il **ne tient aucune case et ne frappe rien** — le moteur le dit plutôt que de lui inventer une portée.
> - **les six traits** : ils sont partis en [story 3.17](../../implementation-artifacts/STORY-3.17-le-pas-des-heros.md) *(le pas du Mage, du Chasseur et du Guerrier)* et [story 3.18](../../implementation-artifacts/STORY-3.18-le-poison-l-aura-et-la-foret.md) *(le poison, l'aura du Prêtre, la forêt du Druide)*, sauf les deux déjà codés — la charge, l'échange.
>
> **Et un héros Chasseur qui n'a jamais tourné vise l'ennemi** : le camp bas regarde le nord, le camp haut le sud. `face` tourne l'arc pour une activation.
>
> ⚠️ **Les deux paragraphes ci-dessus datent du 2026-10-16 et sont dépassés** : ils disent que le Voleur ne tient aucune case et que rien ne sait tuer à une date. C'était vrai ce jour-là ; la story 3.18 l'a réglé le surlendemain. Ils restent comme trace, pas comme règle.

### ✅ Les six classes sont entières depuis la story 3.18

**Chacune a son trait et son pouvoir, et les six traits sont passifs** : aucun ne demande un clic, ce qui est la règle de [`interface.md`](../interface.md). Il n'y a plus un seul « non » dans la table ci-dessus.

Les trois derniers, le 2026-10-18 : le **poison** du Voleur — qui le rend enfin jouable, il était le seul à ne tenir aucune case —, la **bénédiction** du Prêtre, et les **bois** du Druide.

> **Combien de temps dure l'endormissement et l'immobilisation** — *ACTÉ le 2026-10-17* : **la pièce ne joue pas son prochain tour**. Le Prêtre l'endort pendant son tour à lui ; elle dort pendant tout le tour d'en face ; elle se réveille au tour suivant.
>
> ⛔ **Et la relecture du 2026-10-17 a trouvé deux règles cassées**, toutes deux parce que donner ses cases au héros n'avait pas rebranché les deux mécanismes qui les lui reprennent : un héros **endormi** gardait ses cases — le Prêtre qui jouait son pouvoir sur le héros d'en face **se tuait lui-même** —, et un héros **immobilisé** en échec n'était pas déclaré mat, donc le Druide ne matait jamais. Les deux sont réparées, chacune avec le test de la position qui l'a trouvée.

### ✅ Un pouvoir peut viser un héros — tous les six

*(Tranché par l'utilisateur le 2026-10-15 : « je veux que chaque héros puisse se tuer en prenant le risque de jouer sa pièce ».)*

Le Guerrier le frappe, le Chasseur le tire, le Mage l'atteint, le Voleur l'empoisonne — et **le Prêtre l'endort, le Druide l'immobilise**, ce qui revient au même : un héros qui ne peut plus bouger **et** qui est en échec meurt à la fin de son tour *(PRD §4.3)*. **Les six ont donc une voie vers la victoire**, et aucun n'est désarmé.

> ⚠️ **Et c'est la géométrie qui l'équilibre, pas une règle.** *(Mesuré le 2026-10-15.)*
>
> **Une étoile est symétrique.** Si B est sur un des huit rayons de A, alors A est sur un des huit rayons de B — toujours. Donc **aucun héros à étoile ne peut en frapper un autre sans se mettre à sa portée** : Mage, Prêtre et Druide s'atteignent en duel ou pas du tout. C'est exactement le risque voulu.
>
> **Le Chasseur casse cette symétrie, et c'est son avantage** : son rayon de 4 dépasse l'étoile de 2 d'un Mage, donc il tire sans être atteint. **Son contrepoids est qu'il ne tient que 4 cases** — les moins du jeu : on vient se coller à lui par les sept autres directions.
>
> **Le Guerrier n'atteint un héros qu'en chargeant**, puisque personne ne peut finir son pas sur une case tenue — et sa charge le tue aujourd'hui *([warrior.md](warrior.md))*. **C'est le déséquilibre à surveiller en premier**, et il est connu.

> **L'ordre du Prêtre et du Druide est une règle, pas un hasard** : endormir est **plus fort** qu'immobiliser *(l'un ferme les cases de la pièce, l'autre les lui laisse)*, donc le Prêtre a la **plus courte** portée. Les deux chiffres ont bougé le 2026-10-15 — le Druide de 24 à 16, le Prêtre de 16 à 8 — le jour où la portée est devenue aussi ce que le héros tient.

⚠️ **Dix des douze ne sont pas codés.** Le moteur ne connaît que deux crochets — `endsOnControlled` et `swapsWithFriend` *(`packages/engine/src/classes/`)*. Les six pouvoirs n'existent pas du tout : aujourd'hui **tout héros frappe ses quatre voisines**, quelle que soit sa classe. C'est la story [3.13](../../implementation-artifacts/STORY-3.13-le-pouvoir-de-base-de-chaque-classe.md) qui les livrera.

### Aucun trait ne coûte d'activation, et c'est voulu

**Il n'y a pas de « bouton de pouvoir héroïque » à la Hearthstone, qu'on déclenche contre une activation.** Le PRD §12 l'a acté le 2026-09-22 :

> **Le pouvoir de héros — hors du MVP.** Un bouton réutilisable chaque tour **n'existe pas** dans ce jeu et n'est pas prévu pour l'instant. On le rouvrira **si les traits de classe se révèlent trop maigres pour différencier les héros**.

⚠️ **Ce n'est pas en contradiction avec la colonne « pouvoir » ci-dessus**, et c'est là que les deux mots se confondaient. Le pouvoir d'une classe n'est pas un bouton de plus : c'est **le coup du héros**, celui que toute unité porte déjà pour une activation. Ce que la classe change, c'est **sa portée et sa nature** — pas le nombre d'actions. Un héros a toujours une activation par tour, et elle lui achète **un pas ou un coup**.

Et si on rouvre le bouton, deux formes sont notées, **dont aucune n'est une activation** : un pouvoir qui coûte des **cristaux**, ou — l'idée retenue — **une carte qui revient en main à chaque tour**.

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
| [**Le Prêtre**](priest.md) — il ramène ce qui est mort | remettre en place | — | reprendre aux morts | — | — |
| [**Le Druide**](druid.md) — il fait pousser | ce qui pousse tient | — | pourrir pour pousser | croître | — |
| [**Le Chasseur**](hunter.md) — il tue de loin ce qui s'approche | tenir l'ennemi à distance de son terrain | frapper de loin sans se laisser rejoindre | — | — | — |
| [**Le Mage**](mage.md) — il change les pièces de place | arrêter ce qui vient | n'être jamais là où on le frappe | *idée : l'alchimiste* | — | il brûle |

**Une classe n'a pas forcément toutes les couleurs**, et une couleur n'a pas forcément toutes les classes. Les cases vides sont à écrire, ou resteront vides.

> **Les kits du Chasseur et du Mage ont été écrits avant ce principe**, et c'est pour ça qu'ils tiennent en six sorts sans couleur. Ce ne sont donc pas « les cartes du Chasseur » : ce sont les cartes **d'un seul** croisement, celui qu'on leur attribuera. Les autres croisements restent à écrire, et ce sont des cartes neuves. **OUVERT** (PRD §12).

---

## Règles de deck · **OUVERT**

Un deck fait **30 cartes** *(PRD §7.3, ACTÉ le 2026-09-20)*, **2 exemplaires au plus** par sort. Main de départ et pioche par tour : voir PRD §7.3.

**Dans quel jeu de cartes on pioche.** Choisir son héros, c'est choisir une **classe** et une **couleur** — par exemple le Prêtre, et le noir. Ces deux choix désignent **un jeu de cartes**, celui du Prêtre noir, et c'est le seul dans lequel on construit son deck.

**Deux couleurs à la fois, plus tard.** Piocher dans deux jeux d'une même classe est une idée notée, pas une règle : elle n'a de sens qu'une fois chaque jeu stabilisé. Les cartes qui coûteraient **deux couleurs à la fois** viennent après, pour la même raison.

---

## Ni l'armure ni la portée ne sont plafonnées

Les deux l'ont été un moment dans ce document, et c'était faux : **le PRD ne pose aucun plafond**, ni sur l'une ni sur l'autre. Ce qui borne une carte, c'est son prix *(corrigé le 2026-10-02)*.

- **L'armure n'est pas plafonnée** (PRD §6.2). Ce qui empêche une pièce de redevenir une barre de vie n'est pas un chiffre maximum : c'est qu'encaisser ne rend rien, et que chaque jeton se paie sur le prix de la carte. *Onction* et *Écorce* en donnent à une pièce déjà posée ; le *Gardien du bosquet* et les arbres que lève l'*Animation* en portent d'imprimée. C'est leur coût qui les borne.
- **La portée n'est pas plafonnée** (PRD §4.1) : une carte imprime la portée qu'elle veut, et c'est son prix qui la borne. *Œil du chasseur* et *Pacte* en donnent sans buter sur quoi que ce soit — et ce sont les **seules** depuis le 2026-10-03 : la portée est au Chasseur et au Mage, le Druide n'y touche plus.

  > ⚠️ **Corrigé le 2026-09-27, à l'implémentation de la story 3.2.** Cette ligne disait *« une carte qui donne de la portée ne fait jamais dépasser ce plafond »*. C'est faux dans le moteur, et volontairement : un **bonus** de portée s'ajoute par-dessus, comme le `+1` d'une colline. Un archer à 4 cases, sur une colline, avec l'Œil du chasseur, tire **7 cases**. Le plafond borne l'impression d'une carte, pas la somme du terrain et des cartes jouées. **Si ce n'est pas ce que tu veux, c'est une décision de conception à prendre, et le moteur suivra.**

---

## Ce qu'un sort a le droit de faire

> **Un sort agit sur une pièce qui est déjà posée. Il ne fabrique pas une menace sur une case vide.**

Un exemple de chaque côté de la ligne :

- **permis** — tourner un archer qui est là depuis quatre tours. L'adversaire le voyait, il savait jusqu'où il tire, il pouvait calculer que le tireur se tournerait vers lui. La menace a **marché** jusqu'à lui ;
- **interdit** — une carte qui, d'un coup, rendrait dangereuses quatre cases où il n'y a rien. L'adversaire n'avait rien à voir venir.

C'est ce qui protège l'invariant d'anticipation *(PRD §7.4)* : **on doit pouvoir voir arriver ce qui nous tue.**

Corollaire pour les cartes cachées : **une carte jouée depuis la main peut coûter du matériel, jamais la partie.** Un piège tue un minion, jamais un héros.

---

## Contraste du Chasseur et du Mage

Le **Chasseur** agit **sur l'adversaire, à distance** : il pousse, il tue de loin, il piège. Le **Mage** agit **sur le plateau et sur lui-même** : il coupe, il déplace, il annule. Aucun des deux ne se bat au corps à corps — c'est le rôle des cartes communes.

C'est le couple choisi pour le MVP parce qu'il oppose directement les deux moitiés de la mécanique centrale : **l'un ferme les cases, l'autre s'en échappe.**

---

## Le test qui décide de tout : les deux blancs

Le Prêtre et le Druide ont tous les deux du blanc, et ce sont **deux pools séparés**. C'est le banc d'essai du modèle (PRD §13).

> **Si leurs cartes blanches se ressemblent, le système ne vaut rien.**

Elles ne se ressemblent pas, et voici pourquoi, en une ligne :

| | Le blanc du **Prêtre** | Le blanc du **Druide** |
|---|---|---|
| **Le geste** | il **intervient** | il **laisse faire** |
| **Le moment** | **après** la perte — il défait | **avant** — il rend la perte impossible |
| **Sur le sol** | il n'y touche jamais | il en **fait pousser**, et ça reste *(Bois dur en blanc, Futaie en vert)* |
| **Sur l'armure** | un jeton, sur **une** unité *(Onction, 1)* | un jeton sur **neuf cases** à la fois *(Écorce, 2)* — les deux peuvent protéger leur héros |
| **Sur la mort** | il **ramène** l'unité *(Relève, Résurrection)* | il fait pousser **autre chose** à sa place *(Cycle)* |
| **Contre la poussée** | il **remet** l'unité où elle était *(Rappel)* | l'unité **ne bouge pas** *(Racines)* |
| **Son gros sort** | *Résurrection*, 4 — un mort revient | *Animation*, 6 — la forêt se lève et marche |

**On devine la classe sans lire son nom.** Le Prêtre agit sur le passé, le Druide sur le sol. C'est le critère que le PRD §13 pose, et il est tenu sur ces **quatorze** cartes.

---

## Journal des décisions

- **2026-09-04** — Création. Kits Chasseur et Mage proposés (6 sorts chacun, sans créature de classe). Frontière posée : *un sort redirige ou accélère ce qui est sur le plateau, il ne conjure pas de contrôle depuis rien*.
- **2026-09-10** — **Les couleurs entrent** (ADR-17). Une carte de classe appartient désormais à une case **classe × couleur**, et les pools sont **verrouillés** : aucune carte commune entre le blanc du Prêtre et le blanc du Druide.
- **2026-09-10** — **Prêtre** (*ramener*) et **Druide** (*faire pousser*) ajoutés, avec leur trait de héros et **cinq pools de six sorts**. Les classes **s'ajoutent**, elles ne remplacent pas Guerrier, Mage, Chasseur et Voleur.
- **2026-09-10** — **Le trait porte le verbe, pas la couleur.** C'est ce qui permet à une classe de rester jouable dans chacune de ses couleurs : sans ça, un Druide blanc n'aurait aucune sortie et un Druide vert serait immatable.
- **2026-09-10** — **Aucune carte ne parle de points de vie.** Le jeu n'en a pas (PRD §6.1). « Soigner » veut dire **rendre un jeton d'armure** ; tous les effets se disent en **cases** et en **activations**.
- **2026-09-10** — Couleur du Chasseur et du Mage laissée **OUVERTE** : leurs kits datent d'avant les couleurs et aucune de leurs six cartes ne tranche.
- **2026-10-03** — **Le blanc du Druide est refait en entier**, le **noir du Druide est revu carte par carte**, le **vert perd la portée et gagne le revenu**, et **Mage × noir = l'alchimiste**. Le détail est dans [druid.md](druid.md) et [mage.md](mage.md).
- **2026-10-03** — **Un prix peut dépasser 4.** Rien ne l'interdisait : l'échelle va de 1 à 10, le plafond de cristaux est 10, et au tour *n* on a *n* cristaux *(PRD §8.1)*. L'*Animation* est à **6**, et le vrai frein aux cartes chères n'est pas le prix mais **la couleur**.
- **2026-10-03** — **Les râles d'agonie sont une famille à exploiter.** Quatre cartes l'attendaient. Le moteur a livré le déclencheur à la story 3.10. L'étude est dans [`piste-rales-d-agonie.md`](../../planning-artifacts/piste-rales-d-agonie.md).
- **2026-10-12** — **Le rouge entre dans les réglages**, avec sa première carte : l'*Incendie* du Mage rouge *(story 3.16)*.
- **2026-10-15** — **Le trait et le pouvoir sont séparés, et ce document est découpé par classe.** Une seule colonne « son trait » portait tantôt l'un tantôt l'autre, et le fichier faisait 520 lignes. Les six pouvoirs sont posés ici ; la story [3.13](../../implementation-artifacts/STORY-3.13-le-pouvoir-de-base-de-chaque-classe.md) les livrera au moteur.
