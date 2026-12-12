# STORY 4.9 — La forteresse : agir de loin, c'est s'exposer

## Statut : ⏳ **À VALIDER** — écrite le 2026-12-10, toutes ses décisions tranchées le même jour, rien n'est codé

---

## En une phrase

Qui **tire ou lance un sort** depuis une forteresse **perd sa protection**
pendant son tour et celui de l'adversaire, qui peut donc répondre. La forteresse
descend du rang 3-ou-4 au **rang 3 seul**, et elle **donne une case de portée**.
Et la portée qu'un terrain donne ne va plus qu'à **ceux qui tirent** — ce qui
corrige la Tour de guet, qui l'offrait aussi aux piquiers.

---

## ⚠️ Ce qui était déjà vrai, et que j'avais mal résumé

**Cette story part d'une phrase fausse de moi.** En décrivant la forteresse à
l'utilisateur le 2026-12-10, j'ai écrit *« qui s'y tient ne frappe plus rien
autour de lui »*. Il l'a lu comme *« ne frappe plus rien »* et a demandé quatre
corrections. **Trois portaient sur des règles qui existent déjà.**

| Ce qu'il a demandé | L'état réel, mesuré avant d'écrire |
|---|---|
| un archer doit pouvoir tirer depuis une forteresse | **il le fait déjà**, au-delà de la case voisine. `controlOf` ne retire que `neighbors(case)` — `board/control.ts:112`. Le commentaire du code le dit depuis la 3.9 : *« a shooter still holds — and strikes — what lies beyond the wall »* |
| la forteresse doit pouvoir être visée par des sorts | **elle l'est**, et le **Bélier** la rase déjà : `packages/cards/ram/1.json` vise une case `hasGround` nommée `fortress`. Catapulte et trébuchet n'auront rien de neuf à demander au moteur |
| personne ne frappe au corps à corps depuis une forteresse | **déjà vrai**, et pour tout le monde : `minus(neighbors)` ne regarde pas qui se tient là |

**Il reste donc deux changements, et deux seulement** : où la forteresse tombe,
et l'exposition.

---

## Les décisions de l'utilisateur, le 2026-12-10

### 1. ✅ Où elle tombe — **rang 3, et plus rien d'autre**

> *« Ah oui ok on la laisse au rang 3 alors de chaque côté mais pas rang 4 car
> elles seraient trop proches de l'ennemi »*

`packages/rules/default.json` passe de `"shelterRanks": [3, 4]` à `[3]`.

**Deux voies ont été écartées en chemin, et il faut dire pourquoi** :

- le **rang 1-2**, qu'il avait demandé d'abord *(« plus proche du pop des
  créatures »)*, mettait la forteresse **dans la zone de déploiement** : on y
  posait une pièce au tour zéro, donc elle ne se conquérait plus, et surtout le
  **héros pouvait s'y asseoir dès le premier coup et devenir infrappable chez
  lui**. Et la raison d'origine tombait d'elle-même : les créatures apparaissent
  déjà au rang 1-2, puisque la zone d'invocation **est** les rangées 1-2
  (`homeZoneDepth: 2`) ;
- le **rang 4** n'était pas demandé, et il approche la forteresse du camp d'en
  face.

⚠️ **Conséquence à ne pas rater : le rang n'est plus tiré au sort.** Une seule
valeur dans la liste. Les deux forteresses tombent aux rangs **3** et **6** du
plateau, à toutes les parties. **La case, elle, reste tirée au sort** sur ce
rang — un tirage parmi huit, pas parmi deux rangs. Le code de `sheltering()` ne
change pas ; c'est la donnée qui rétrécit.

### 2. ✅ L'exposition — **le seul vrai changement**

> *« chaque lanceur de sorts doit pouvoir jeter des sorts à distance mais
> personne ne peut frapper au corps à corps dans une forteresse sauf s'il sort
> de la forteresse et s'expose. Frapper à distance (archer) ou jeter un sort à
> distance demande à s'exposer lors de son tour et du tour de l'adversaire qui
> peut donc répondre. »*

**La règle** : une pièce qui, **depuis une forteresse**, frappe ou joue une
carte qui désigne une case autre que la sienne, **perd sa protection** pour son
tour et celui de l'adversaire.

C'est **un changement qui dure** (ADR-15), de la même forme que les Chaînes de
givre :

| | |
|---|---|
| le changement | `exposed`, écrit sur la pièce qui vient d'agir |
| sa date | `turns: 2` — une prise de main pour son tour, une pour celui de l'adversaire. C'est mot pour mot *« lors de son tour et du tour de l'adversaire »* |
| qui le lit | `activation.ts:505` et `cards/target.ts:326`, les deux endroits qui refusent aujourd'hui sans condition |

#### ⚠️ Ce que l'exposition N'ouvre PAS : le corps à corps

> *« Mais non ça n'a aucun sens !!! Une créature au corps à corps ne touche pas
> une créature dans une forteresse. »*

**Une attaque portée depuis une case voisine n'atteint jamais quelqu'un dans une
forteresse, exposé ou non.** L'exposition ne lève la protection que pour ce qui
vient **de loin** — un tir, un sort.

C'est la correction d'une phrase que j'avais écrite la veille, *« l'adversaire
peut lui répondre avec ce qu'il veut, y compris une pièce de corps à corps
collée à la forteresse »*, et qui était fausse.

**Donc la condition se lit sur une distance**, pas sur ce qu'une pièce est :
l'attaquant voisin est refusé, l'attaquant lointain passe si la cible est
exposée.

#### ⚠️ Et le frappeur qui veut frapper **sort** — il n'y a rien à coder

> *« NON elle ne tient pas les cases voisines dans la forteresse, mais le
> frappeur qui veut frapper SORT de la forteresse pour frapper par conséquent,
> il tient les cases autour de lui dès lors qu'il sort de la forteresse c'est
> logique »*

**« Sortir » est un déplacement ordinaire**, pas une règle neuve. Une pièce de
corps à corps postée dans une forteresse ne tient rien ; pour frapper, elle
marche sur une case hors de la forteresse, et dès lors elle tient ses voisines
comme n'importe qui, et n'est plus protégée puisqu'elle n'y est plus.

**Donc `minus(neighbors)` reste exactement comme la story 3.9 l'a écrit.** Une
version de cette story, écrite plus tôt dans la journée, proposait de la
supprimer pour laisser le frappeur frapper depuis l'abri : **c'était une faute
de lecture de ma part**, et elle aurait rendu à la pièce le contrôle de ses
cases voisines — donc un verrou sur le mat, depuis une case intouchable.

### 3. ✅ Ce qui compte comme « agir de loin »

> *« Ca me parait cohérent »*, en réponse au tableau ci-dessous.

| | |
|---|---|
| une **attaque** depuis une forteresse, sur une case non voisine | expose |
| une **carte jouée** par une pièce en forteresse, qui désigne une case autre que la sienne | expose |
| une carte qui ne vise **que soi-même** — s'armurer, se tourner | n'expose pas |
| **marcher, finir son tour, consacrer** | n'exposent pas |

### 4. ✅ Toute pièce, pas seulement le héros

> *« on est bien d'accord qu'une créature comme un archer pourra également viser
> par lui même une case distante et toucher en s'exposant durant le tour de
> l'adversaire? »*

**Oui. La règle est écrite sur la pièce qui agit.** Un archer posté en
forteresse tire sur sa propre activation, son coup porte normalement, et c'est
**lui** qui perd sa protection — pas son camp, pas son héros.

**Et le rythme devient le choix du joueur** :

| Ce qu'il fait | Ce qu'il est |
|---|---|
| il tire **tous les tours** | exposé en permanence — une tourelle qui tire sans arrêt n'est plus un abri |
| il tire **un tour sur deux** | intouchable la moitié du temps |
| il ne tire pas | intouchable, et il ne menace rien |

⚠️ **À une activation par tour** (`activationsPerTurn: 1`), tirer **est** son
tour entier : il ne peut pas tirer puis aller se poster ailleurs.

### 5. ✅ La portée que donne un terrain ne va qu'à ceux qui tirent

> *« il faut corriger cette carte [Tour de guet] […] Ça ne protège pas la
> créature mais par contre si le minion est un frappeur, lui donner une case de
> portée de plus n'est pas cohérent, la case qui doit être donnée est uniquement
> à celle d'un jeteur de sort ou archer. D'ailleurs il faut donner une case de
> portée en plus sur la forteresse au passage, j'avais oublié (la créature est
> en hauteur elle bénéficie d'un avantage) »* — 2026-12-10

**Deux changements, et ils se lisent au même endroit** — `board/control.ts:46`,
la seule ligne du moteur qui ajoute la portée d'un terrain :

```ts
const bonus = board.terrainAt(unit.square)?.rangeBonus ?? 0;
```

| | |
|---|---|
| **a.** un terrain ne donne sa portée qu'à une pièce **qui tire** | une condition sur cette ligne. Les **quatre** terrains qui en donnent obéissent d'un coup : Tour de guet, colline, montagne, forteresse |
| **b.** la forteresse en donne **une** | elle n'en donnait aucune |

#### ⚠️ Et ce qui élève retire les cases voisines — **la tour comme la forteresse**

> ### ✅ **Tranché le 2026-12-10**
>
> *« on part du principe qu'en mélée on ne PEUT PAS taper d'une tour d'une
> forteresse »*

**La forteresse le fait déjà** — `minus(neighbors)`, story 3.9. **La tour s'y
range.** On est en hauteur : on ne frappe pas celui qui est à ses pieds.

⚠️ **Et ça se lit sur la donnée, jamais sur un nom** (ADR-05) : un terrain
retire les cases voisines s'il **protège** *(`protects`)* **ou s'il donne de la
portée** *(`rangeBonus`)*. La Tour de guet, la forteresse, la colline et la
montagne obéissent ensemble, et une carte future qui élèvera obéira sans qu'on
la connaisse.

**Et ça dit toute seule, en géométrie, ce que l'utilisateur voulait** — *« +1
sur le lancement des sorts, pas sur la mêlée »* :

| Le Prêtre | Ce qu'il endort |
|---|---|
| au sol | étoile 1 — ses huit voisins |
| **sur une tour** | étoile 1 **+1** = étoile 2, **moins les voisines** = **l'anneau à distance 2**, et plus personne à ses pieds |

Sa portée de sort gagne une case ; sa mêlée disparaît. **Aucune pièce n'a besoin
de deux portées** — une version de cette story, écrite plus tôt dans la journée,
annonçait ce chantier comme nécessaire : il ne l'est pas.

Et un frappeur sur une tour n'y gagne rien et y perd tout : pas de bonus
*(il n'est pas `caster` ni `shooter`)*, et plus de cases voisines — **il ne
tient rien**. C'est la règle, dite depuis l'autre bout.

#### Qui reçoit la portée — **la classe pour un héros, la portée imprimée pour une créature**

> ### ✅ **Tranché le 2026-12-10, en deux fois**
>
> *« le Prêtre est un lanceur de sorts de portée 1 […] il gagne 1 case de portée
> telle que la règle l'édicte comme tous les lanceurs de sorts »* · du Voleur :
> *« non c'est un frappeur à la base »* · puis, pour clore : *« druide et prêtre
> lanceurs de sorts également c'est réglé »*.

**Pour un héros, la règle lit sa CLASSE** — il le fallait : le Prêtre lance à
portée **1** *(`POWER_OF`)*, donc une règle qui regarderait sa portée lui
refuserait le bonus, l'inverse de ce qui est décidé.

| Classe | Portée de son pouvoir | Sa catégorie | Le bonus |
|---|---|---|---|
| **Prêtre** | 1 | `caster` | ✅ |
| **Druide** | 2 | `caster` | ✅ |
| **Mage** | 2 | `caster` | ✅ — ⏳ ma lecture |
| **Chasseur** | 4 | `shooter` | ✅ — ⏳ ma lecture |
| **Voleur** | 1 | `melee` | ❌ |
| **Guerrier** | 1 | `melee` | ❌ — ⏳ ma lecture |

⚠️ **Aucun héros n'est hybride** *(tranché le 2026-12-10 : « on facilite les
choses »)*. **Une catégorie par classe, un mot, pas une liste** — la forme en
liste n'était là que pour le Prêtre et le Druide, et ils sont `caster` tout
court. Une **table de six lignes** à côté de `POWER_OF` ; ce n'est pas la story
4.10, qui est le passage des 39 cartes.

⚠️ **Trois lignes sont ma lecture, pas ses mots** — Mage, Chasseur, Guerrier.
Présentées le 2026-12-10 avec *« je les prends, corrige-moi si je me trompe »*.

**Pour une créature, la règle lit sa PORTÉE IMPRIMÉE** — 2 ou plus —, et c'est
une approximation **assumée** :

- **aucune créature du dépôt ne lance de sort.** Les trois qui portent un
  pouvoir — Héraut, Confesseur, Chambellan — soignent un ami voisin, libèrent
  une case vide, ou n'ont aucune cible. *(Mesuré le 2026-12-10, à sa question :
  « est-ce qu'on a des créatures lanceuses de sorts ».)*
- donc, sur les seize créatures, **les deux lectures donnent le même
  résultat** :

| Portée imprimée | Les créatures | Le bonus |
|---|---|---|
| **2 et plus** | Archer 4 · Frondeur 3 · Arquebusier 2 · Sentinelle 2 | gardé — ce sont les tireurs |
| **1** | Piquier · Hallebardier · Escorte · Cavalier · Éclaireur · Arbre | perdu — ce sont les frappeurs |
| **aucune** | Banneret · Chambellan · Confesseur · Héraut · Fou · Pavois | sans objet : sans portée, `controlOf` rend un ensemble vide, le bonus ne changeait déjà rien |

Elles ne divergeront que le jour où une carte écrira **une créature qui lance à
portée 1**, ou **un frappeur de portée 2**. Ce jour-là, la story 4.10 remplacera
le chiffre par `kinds` — **et c'est écrit dans la 4.10 pour que le lien ne se
perde pas.**

⚠️ **Il y a donc deux lectures dans le moteur en sortant de cette story, et il
faut le dire franchement** : la classe pour un héros, la portée pour une
créature. Ce n'est pas élégant. C'est le prix de ne pas relire les 39 cartes
maintenant, et la 4.10 les réunira.

#### ⚠️ La carte Tour de guet ne change pas

Sa donnée dit `rangeBonus: 2`, et c'est juste. **C'est la règle qui change, pas
la carte** — donc aucune nouvelle version, et rien à écrire dans
`packages/cards/`.

#### ⚠️ Et le `1` de la forteresse ne s'écrit pas dans le moteur

`SHELTER`, la constante de `match/setup.ts` qui fabrique le terrain, ne porte
aucune portée — et **l'ADR-04 interdit d'y écrire un nombre** : tout ce qui se
règle vit dans les réglages. Donc un réglage de plus, à côté de `shelterName` et
`shelterRanks` qui y sont déjà :

| | |
|---|---|
| le réglage | `rules.shelterRangeBonus?` — absent, la forteresse ne donne rien |
| sa valeur | **1** dans `packages/rules/default.json` |

---

## Ce qu'on ne fait PAS dans cette story

- **Les catégories de pièces** — archer, mage, frappeur. Elles étaient dans
  cette story jusqu'à ce que la décision 2 rende la règle de la forteresse
  purement géométrique : le moteur n'a plus besoin de savoir ce qu'une pièce
  **est**, seulement à quelle distance elle frappe. Elles partent dans
  **[STORY-4.10](./STORY-4.10-ce-qu-une-piece-est.md)**, à la demande de
  l'utilisateur : *« oui ok »*.
- **La catapulte et le trébuchet.** Le moteur sait déjà raser une forteresse.
  Ce sont des cartes à écrire, pas du moteur.
- **Toucher à `minus(neighbors)`** — voir ci-dessus.

---

## Les tests attendus

Une règle neuve se tient par un test, et la mesure se fait en **cassant la ligne
qui la tient** et en comptant les tests qui rougissent **nommément**. Pas
l'inverse : le test d'abord, la vérification à la main ensuite.

| La règle | Ce qui doit la tenir |
|---|---|
| tirer de loin depuis une forteresse expose | le tir, puis la riposte lointaine qui **passe** — et un **cas témoin** sans le tir, où la même riposte est refusée `targetIsProtected` |
| jouer une carte qui désigne une autre case expose | la carte jouée, puis la riposte — et un cas témoin avec une carte qui ne vise que soi, qui **n'expose pas** |
| le corps à corps ne passe jamais, exposé ou non | la même position, la même pièce exposée, un attaquant **voisin** : refusé |
| l'exposition dure son tour et celui de l'adversaire | la riposte passe au tour de l'adversaire, et **plus au suivant** |
| marcher n'expose pas | un pas depuis la forteresse… qui en sort, donc un pas **dans** la forteresse s'il y en a deux cases, sinon le cas n'existe pas et il faut le dire |
| la forteresse tombe au rang 3 des deux côtés | les deux cases, sur une graine écrite en dur |
| un terrain ne donne sa portée qu'à une créature de portée 2 ou plus | un Archer sur une Tour de guet, et un **cas témoin** : un Piquier sur la même case, qui ne gagne rien |
| un terrain qui élève retire les cases voisines | un Piquier sur une Tour de guet : **il ne tient rien** — et un cas témoin au sol, où il tient ses quatre |
| le Prêtre sur une tour endort l'anneau à distance 2, et personne à ses pieds | les deux ensembles, case par case |
| et pour un héros, sa **classe** le dit | **les six, une par une** — dont le **Prêtre**, portée 1, qui gagne quand même, et le **Voleur**, portée 1, qui ne gagne pas. Ces deux-là sont le cœur de la règle : sans eux, une lecture par la portée passerait tous les tests |
| et les quatre terrains obéissent | Tour de guet, colline, montagne, **et forteresse** |
| la forteresse donne une case de portée | lue sur un Archer qui s'y tient — et **zéro** quand le réglage est absent |

⚠️ **Et le mot neuf suit dans le même commit** : `Docs/moteur/reference.md` §6
et §8, son test, `.claude/rules/language.md`, et l'index des mots de la page.

---

## Critère de fin

- `npm test` vert, `npm run coverage` à 100 %, `npm run typecheck` et
  `npm run typecheck:engine` sans erreur.
- Chaque règle ci-dessus tenue par un test **nommé**, vérifié en cassant sa
  ligne.
- Un compte rendu `HANDOVER-STORY-4.9.md`, et la relecture close par l'agent de
  relecture — **jamais par moi**.
