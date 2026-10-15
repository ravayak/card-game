# STORY 3.16 · Un terrain porte son nom

## Statut : ✅ **DONE** — le 2026-10-13

*Écrite le 2026-10-11 pour l'Animation, **réécrite le même jour** : l'utilisateur a décrit une famille entière de cartes qui détruisent un terrain précis, et c'est elle le vrai sujet. **Trois décisions de plus le 2026-10-12**, en relisant la story avec ce que la 3.11 a appris. Livrée le 2026-10-12, relue le même jour, **les treize constats de la relecture traités le 2026-10-13** — avec une cinquième décision, l'événement `noSquareToTouch`. [REVIEW-STORY-3.16](./REVIEW-STORY-3.16.md) est close, [HANDOVER-STORY-3.16](./HANDOVER-STORY-3.16.md) porte les mesures finales.*

⚠️ **Une question reste ouverte, et elle dépasse cette story** : `raze` et `armor` portent une zone eux aussi et **restent muets** quand elle ne trouve rien, là où les trois autres effets parlent depuis la décision 5. Le silence de `armor` avait été décidé exprès à la 3.11.

## En une phrase

Un terrain **porte son nom**, et une carte peut dire de quel terrain elle parle — ce qui débloque d'un coup l'*Animation* et toutes les cartes qui détruisent un terrain précis.

## Le problème

### Ce que le moteur sait d'un terrain : rien, sinon ce qu'il fait

C'est l'ADR-05, et c'est voulu. Un terrain est un jeu de propriétés, jamais un nom :

```ts
{ blocksMovement: 'nobody', blocksSight: true,  moveCost: 1 }                  // un bois
{ blocksMovement: 'nobody', blocksSight: true,  moveCost: 1, rangeBonus: 1 }   // une montagne
{ blocksMovement: 'nobody', blocksSight: false, moveCost: 2 }                  // un marais
```

Le mot « bois » vit dans `Docs/classes.md` et dans les données d'une carte. Le moteur ne l'a jamais lu.

### Donc aucune carte ne peut dire « un bois »

La seule condition qui approche est `hasGround`, livrée à la 3.9 : *« cette case porte du terrain »*. Elle ne distingue rien.

## Ce qui a changé : ce n'est pas une carte, c'est une famille

Le plan, décrit le 2026-10-11 : **chaque terrain a son destructeur, et chaque classe reçoit celui qui lui ressemble.**

| La carte | Ce qu'elle détruit | À qui |
|---|---|---|
| **Bélier** | une **forteresse** | carte commune |
| **Incendie** | un **bois** | le Mage, et une version par classe |
| **Assèchement** | un **marais** | — |
| **Animation** | un **bois**, et il se lève en créature | le Druide blanc |

**Toutes posent la même question, et aucune ne s'écrit sans la réponse.** C'est pourquoi cette story ne s'appelle plus *« un terrain qui se lève »* : l'Animation n'est que la première carte à en avoir eu besoin.

### Deux conséquences, à dire tout de suite

**1. Le prix se juge terrain par terrain.** Il n'y a pas de prix pour « détruire un terrain ». Le **Bélier ouvre un mat** — la story 3.9 l'a écrit : *la réponse à un héros planqué dans une forteresse, c'est raser le sol sous lui* — donc il est cher. L'incendie répond au Druide, donc il est bon marché. Deux cartes, deux prix, deux raisons.

**2. Un destructeur de zone ne coûte rien à construire.** Dès que la story [3.11](./STORY-3.11-armure-et-zone.md) livre la zone, un incendie qui brûle plusieurs bois d'un coup s'écrit sans un effet de plus :

```json
{ "does": "raze", "where": 0, "zone": { "shape": "star", "range": 1 } }
```

C'est le miroir de la *Futaie*, qui plante huit bois pour 4.

## Ce qu'on construit

### Le terrain porte un mot, et le moteur ne le comprend pas

**Le précédent est déjà dans le moteur : les couleurs.** `rules.colors` est une liste de mots — `['white', 'blue', 'black', 'green']` — et **le moteur n'en connaît aucune** : il ne fait que comparer. Ajouter une couleur ne coûte pas une ligne de code.

Un terrain marche exactement pareil :

```
le plateau dit     a4:name-wood+blocks-sight
le Bélier dit      "name": "fortress"   → ne touche pas a4
l'Incendie dit     "name": "wood"       → touche a4
le moteur fait     deux chaînes comparées, et rien d'autre
```

**ADR-05 est tenu à la lettre** : aucun nom de terrain n'entre dans le code. `wood`, `fortress`, `marsh` sont des **données**, comme `white` et `black`.

| Ce qui change | Où |
|---|---|
| un terrain porte son nom | un champ de plus sur `Terrain` — **facultatif** : un terrain sans nom est anonyme, et aucune carte nommée ne le touche |
| le nom se lit et s'écrit dans une position | à côté des mots qui disent ce que le terrain fait |
| une carte dit de quel terrain elle parle | `name`, un mot de plus sur le **choix** et sur la **zone**, à côté de `hasGround` |
| **le moteur sait lever un terrain en créature** | **`raise`**, un effet de plus : il retire le terrain et pose l'unité imprimée **d'un seul geste** *(décision 2)* |
| le validateur refuse l'incohérent | une carte qui nomme un terrain sans demander `hasGround` ne toucherait jamais rien. Et `raise`, comme `summon`, exige une case libre |
| les deux forteresses de l'installation portent un nom | sinon le Bélier n'a rien à casser. C'est le seul terrain que le moteur pose lui-même — **et le nom vient des réglages**, jamais d'une constante du code |

⚠️ **La liste des noms n'est pas fermée.** Comme les couleurs : elle vient des données. Un terrain neuf ne demande aucune décision de code.

### L'Animation, une fois ça décidé

**Il n'y a presque rien à construire.** Les morceaux existent après la 3.11 :

| Ce que la carte dit | Ce qui le fait |
|---|---|
| *« sur cette case et ses voisines »* | la **zone** de la 3.11 |
| *« chaque **bois** »* | le nom du terrain, cette story |
| *« sa case n'est plus un bois »* | `raze`, livré à la 3.9 |
| *« devient une créature à toi, inerte, 1 d'armure »* | `summon`, qui pose l'unité que la carte imprime |

⛔ **Et la première écriture de cette carte ne marchait pas.** Elle enchaînait deux effets — détruire le terrain, puis invoquer :

```json
{ "does": "raze",   "where": 0, "zone": { "shape": "star", "range": 1 } },
{ "does": "summon", "where": 0, "zone": { "shape": "star", "range": 1 } }
```

Quand le second s'applique, le premier a déjà retiré les bois : **plus rien ne dit où un arbre se levait**, donc l'invocation pose une créature sur toutes les cases vides de la zone. Et aucune des deux zones ne porte de condition, alors que la 3.11 a montré que **c'est la zone qui doit les poser**.

Deux réparations ont été pesées le 2026-10-12 — inverser l'ordre sans toucher au moteur, ou apprendre un mot neuf au moteur. **C'est la décision 2 ci-dessous**, et elle a été tranchée en faveur du mot neuf. Voici la carte telle qu'elle s'écrit avec lui :

```json
{
  "id": "awaken",
  "cost": { "white": 6 },
  "unit": { "coverage": { "shape": "cross", "range": 1 }, "armor": 1 },
  "spell": {
    "choices": [{ "what": "square", "range": 2, "must": ["hasGround"], "name": "wood" }],
    "effects": [
      {
        "does": "raise",
        "where": 0,
        "zone": { "what": "square", "shape": "star", "range": 1, "must": ["empty", "hasGround"], "name": "wood" }
      }
    ]
  }
}
```

**Un seul effet, une seule zone, un seul filtre, aucun ordre à respecter.**

**L'inertie est acquise** *(ACTÉ le 2026-10-03)* — les arbres levés ne frappent pas le tour où ils se lèvent, et `summon` les marque inertes déjà.

## Les décisions

### 1 ✅ Le terrain porte son nom *(le 2026-10-11)*

**A : le terrain porte son nom.** Une étiquette là où le terrain est posé, un mot sur la carte, et le moteur compare — comme il compare `white` et `black` sans savoir ce qu'est une couleur.

| | Pour | Contre |
|---|---|---|
| **A. le terrain porte son nom** | **une définition, un seul endroit**, et un mot par carte. La liste n'est pas fermée, comme les couleurs | un champ de plus sur `Terrain`, et un mot de plus dans une position |
| **B. la carte décrit les propriétés** | rien de neuf sur le terrain | **chaque carte répète une définition**, et un bois ne diffère d'une montagne que par `rangeBonus`. Dix cartes finiraient par ne pas l'écrire pareil |

**B a été écartée** parce qu'avec dix cartes elle ne tient pas : si un incendie oublie d'écrire *« et aucun bonus de portée »*, **il brûle aussi les montagnes** — et la dixième carte l'écrira de travers. *(Je recommandais B tant qu'il n'y avait qu'une carte.)*

**Le mot, des deux côtés : `name`.** Sur le terrain, `Terrain.name` ; sur un choix et sur une zone, `name` aussi. Un seul mot pour un seul concept, et le validateur le rend sans ambiguïté : **`name` sans `hasGround` est refusé**, donc il ne peut parler que du terrain.

### 2 ✅ Un mot neuf au moteur : `raise` *(le 2026-10-12)*

**Le moteur apprend à lever un terrain en créature** — retirer le terrain et poser l'unité imprimée **d'un seul geste**, jamais l'un sans l'autre.

| | Pour | Contre |
|---|---|---|
| **A. inverser l'ordre, sans toucher au moteur** | zéro ligne de moteur : on invoque sur les bois vides, puis on efface tous les bois | **un bois où quelqu'un se tient disparaît sans que rien ne s'en lève.** Le joueur y verra un bug, et la carte retire au passage l'abri de l'ennemi qui s'y cache — un effet que personne n'a voulu |
| **B. un mot neuf : `raise`** | là où quelqu'un se tient, **il ne se passe rien** : le bois tient bon, l'abri avec. Un seul filtre, aucun ordre | un **quatorzième** mot dans la liste des effets *(elle en avait treize)* |

**B a été tranchée par l'utilisateur**, sur sa propre question : *et quelqu'un qui est sur un bois, comment on le gère ?* La réponse courte est qu'une case ne porte jamais deux pièces — le validateur refuse déjà toute carte qui invoque sans demander une case libre *(`mayBeTaken`, 3.9)* —, donc l'arbre ne se lève jamais sous personne, dans les deux options. **Ce qui les sépare, c'est le sort du bois**, et B le laisse tranquille.

*(J'avais recommandé A pour épargner une ligne au moteur, et j'ai changé d'avis en écrivant la comparaison.)*

### 3 ✅ Trois cartes, pas deux *(le 2026-10-12)*

| La carte | `id` | Ce qu'elle fait | Prix |
|---|---|---|---|
| **Animation** | `awaken` | lève en créature chaque bois libre de la zone — étoile de portée 1, donc **9 cases au plus** | **6 blancs** *(tranché par l'utilisateur, à l'essai)* |
| **Incendie** | `wildfire` | détruit **un** bois | ✅ **1 rouge** — tranché par l'utilisateur le 2026-10-12 |
| **Bélier** | `ram` | détruit **une** forteresse — carte commune | ✅ **4 gris** — tranché par l'utilisateur le 2026-10-12 |

**Le prix de l'Animation est à l'essai.** La *Futaie* plante 8 bois pour 4 ; à 6, Futaie puis Animation font 10 cristaux sur deux tours pour 8 créatures. C'est peut-être trop fort — on le saura en jouant, et c'est un chiffre de données qui se change sans toucher au moteur.

**Les trois prix sont tranchés.** Je les avais proposés et l'utilisateur les a confirmés le 2026-10-12, après la relecture : l'Incendie à 1 parce qu'il répond au Druide, et que les cartes bleues du Mage vont de 1 à 4 ; le Bélier à 4 parce qu'il **ouvre un mat** — c'est le haut de l'échelle des cartes communes, où le Héraut et le Cavalier sont déjà.

### 4 ✅ Le rouge entre dans les réglages *(le 2026-10-12)*

**L'Incendie est rouge**, parce que brûler *est* le verbe du rouge — PRD §9, *« Rouge — brûler : détruire, et c'est tout »*. Le mettre en blanc n'avait aucun sens *(c'était ma proposition, et l'utilisateur l'a écartée en une phrase)*.

`packages/rules/default.json` ne connaît aujourd'hui que quatre couleurs sur les cinq que le PRD nomme. **Le rouge en a été écarté exprès le 2026-10-04**, avec sa condition de retour, écrite dans le commit `b667247` :

> *« red is named in the documents and waits for its first card — a colour no card uses does nothing »*

**L'Incendie est cette première carte**, donc la condition est remplie. Le rouge entre dans `rules.colors`, et le test qui fige la liste — `packages/rules/default.test.ts:16` — gagne son cinquième mot. Ce n'est pas une décision neuve : c'est celle de 2026-10-04 qui arrive à terme.

### 5 ✅ Un effet qui ne trouve rien le dit *(le 2026-10-12, après la relecture)*

La relecture a mesuré ce que la story avait promis sans l'écrire : l'**Animation sur un bois isolé où quelqu'un se tient** sort `cardPlayed`, `crystalsSpent`, et **plus rien**. Six cristaux blancs, la carte la plus chère du dépôt, et aucun moyen pour l'écran de prévenir le joueur.

**Un événement neuf, `noSquareToTouch`**, sur le modèle de `noSquareToPick` que la 3.10 a livré pour une carte qui réagit sans avoir où poser. Ce n'est **pas un refus** : la carte était permise, le clic aussi, c'est le plateau qui était vide.

⚠️ **Et pour les trois effets d'un coup** — `summon`, `ground`, `raise` —, parce que le moteur ne doit pas répondre de trois façons à la même question. Le trou est **hérité de la 3.11** pour les deux premiers, mais la promesse est celle de cette story.

⚠️ **`raze` et `armor` portent une zone aussi et restent muets.** Le silence de `armor` avait été **décidé exprès** à la 3.11 — *« la carte est jouée, les cristaux partent, et rien n'est dit »* — et personne n'y est revenu. Les deux ont exactement le même trou que les trois autres : c'est à trancher, et ce n'est pas tranché.

## Les pièges de cette story

- **Un nom n'est pas une propriété.** Le moteur doit continuer à décider *ce qu'un terrain fait* sur ses propriétés, **jamais sur son nom**. Si une seule règle du moteur se met à lire le nom, l'ADR-05 tombe et on y revient dans six mois.
- **La forme canonique d'une position.** Un terrain gagne un mot : la place de ce mot doit être fixée, sinon deux écritures de la même position cessent d'être identiques — et tous les tests qui écrivent une position puis la relisent tombent.
- **Les terrains qui existent déjà n'ont pas de nom**, et c'est très bien : ils restent anonymes. **Mais les deux forteresses posées à l'installation, si** — sinon le Bélier n'a rien à casser. C'est le seul terrain que le moteur pose lui-même, donc le seul qu'il doive nommer.
- **Neuf créatures d'un coup** *(l'Animation)*. `raise` numérote les pièces une par une ; neuf dans la même action, c'est neuf appels à `freshId`, et le même code a déjà mordu deux fois *(relectures 3.2 et 3.7)*.
- **`raise` doit être tout ou rien sur chaque case.** C'est sa seule raison d'exister : si le terrain part et que la créature ne se pose pas, on a perdu un bois pour rien. Un test doit le prouver sur une case où l'invocation échoue.
- **Le nom ne doit entrer dans aucune règle.** Le moteur compare deux chaînes et s'arrête là. Si une seule règle se met à lire `'wood'`, l'ADR-05 tombe — et c'est un test qui doit l'interdire, pas une intention. ⚠️ **La première passe l'a raté** : son garde-fou n'interrogeait que le plateau, et la relecture a cassé trois règles de `board/control.ts`, `match/in-force.ts` et `match/activation.ts` sans qu'un test bronche. Le garde-fou vit maintenant **à la racine du moteur** — `src/terrain-names.test.ts` — et compare deux positions entières, nommée et anonyme.
- ~~**Le plafond d'unités.**~~ ✅ **Rien à décider** *(vérifié le 2026-10-12)* : `rules.unitCap` n'est lu qu'à l'installation — `match/setup.ts:120` — et il est absent des réglages par défaut. Neuf créatures d'un coup ne le rencontrent jamais. L'étendre au cours de la partie serait une story à part.
- **Les réactions de la 3.10 vont partir neuf fois.** Neuf `summoned` dans la même vague. Le garde-fou de l'ADR-19 ne s'y oppose pas — ce sont neuf arrivées réelles, pas un enchaînement — mais c'est la plus grosse vague que le jeu produira.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| une carte qui nomme `wood` détruit un bois | le nom se compare |
| la même carte **ne touche ni une forteresse, ni une montagne, ni un marais** | **le test qui justifie toute la story** |
| une carte qui ne nomme rien détruit n'importe quel terrain | le nom est facultatif, et son absence ne filtre rien |
| un terrain **sans nom** n'est touché par aucune carte qui nomme | les terrains d'avant restent intacts |
| un nom que le jeu n'a jamais vu | le moteur compare et ne trouve rien : il ne tient aucune liste |
| le nom s'écrit et se relit dans une position | on écrit, on relit, on retrouve la même ligne — la forme canonique tient |
| l'Animation lève les bois de sa zone | chacun devient une créature inerte à 1 d'armure, et chacun porte son propre numéro |
| **l'Animation sur une zone sans aucun bois** | rien ne se lève, **et le moteur le dit** — `noSquareToTouch` *(décision 5)*. Écrit le 2026-10-13, après la relecture : la première passe l'avait promis sans l'écrire |
| le même silence rompu pour `summon` et `ground` | les trois effets répondent la même chose à la même question |
| **l'Animation sur un bois où quelqu'un se tient** | **rien ne se lève, ET le bois est toujours là** — le test de la décision 2 |
| ~~`raise` sur une case où l'invocation ne passe pas~~ | ⛔ **Impossible, donc remplacé** *(constaté en codant, le 2026-10-12)*. La zone exige une case libre, et le validateur refuse toute carte qui ne le demande pas : il n'existe aucun chemin où le terrain part et l'arbre ne se pose pas. Ce qui le prouve, c'est **le validateur** — un `raise` qui n'exige pas une case libre est refusé, et un test le joue |
| le Bélier casse une forteresse, l'Incendie n'y touche pas | deux cartes, deux noms, le même mécanisme |
| le validateur refuse une carte qui nomme un terrain sans demander `hasGround` | elle ne toucherait jamais rien |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

**Trois cartes se jouent pour de vrai, en données**, dans `packages/cards/` : l'**Incendie** *(mage, 1 rouge)*, le **Bélier** *(commune, 4 gris)* et l'**Animation** *(druide, 6 blancs)*. Elles sont lues depuis leurs fichiers par un test — pas recopiées dans le test, c'est le bloquant de la relecture 3.11. Et le test qui compte est celui qui prouve qu'une carte nommée **ne touche pas** le terrain qu'elle ne nomme pas.

## Ce qui n'est pas dedans

- **L'armure et la zone** — story [3.11](./STORY-3.11-armure-et-zone.md), dont l'Animation dépend.
- **Les cartes de la famille, une par une.** Les incendies des autres classes, l'assèchement : cette story livre le mécanisme et **trois** cartes pour le prouver. Le reste est du dessin de cartes, dans `Docs/classes.md` et `Docs/cartes-communes.md`.
- **Leurs prix.** Chacun se juge sur le terrain visé, et le Bélier est le plus délicat : il ouvre un mat.
- **Une créature qui redevient un terrain.** L'inverse n'existe sur aucune carte.

## Où cette story se place

**Dans l'Epic 3.** L'*Animation* a besoin de la zone de la 3.11 ; **le reste, non** — une carte qui détruit un seul terrain n'a besoin que du nom.

⚠️ **Et elle débloque plus qu'une carte.** Tant qu'elle n'est pas faite, **aucune** carte ne peut détruire un terrain précis : ni le Bélier contre une forteresse, ni un incendie contre un bois. Le kit du Druide blanc n'a donc aucune réponse écrite — et c'est exactement ce que `Docs/classes.md:347` redoutait.
