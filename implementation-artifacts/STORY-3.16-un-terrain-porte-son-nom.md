# STORY 3.16 · Un terrain porte son nom

## Statut : ⏳ **À VALIDER**

*Écrite le 2026-10-11 pour l'Animation, **réécrite le même jour** : l'utilisateur a décrit une famille entière de cartes qui détruisent un terrain précis, et c'est elle le vrai sujet. Rien n'est codé.*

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

**Toutes posent la même question, et aucune ne s'écrit sans la réponse.** C'est pourquoi cette story ne s'appelle plus *« un terrain qui se lève »* : l'Animation n'en est que la première cliente.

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
le plateau dit     a4:wood+blocks-sight
le Bélier dit      "ground": "fortress"   → ne touche pas a4
l'Incendie dit     "ground": "wood"       → touche a4
le moteur fait     deux chaînes comparées, et rien d'autre
```

**ADR-05 est tenu à la lettre** : aucun nom de terrain n'entre dans le code. `wood`, `fortress`, `marsh` sont des **données**, comme `white` et `black`.

| Ce qui change | Où |
|---|---|
| un terrain porte son nom | un champ de plus sur `Terrain` — **facultatif** : un terrain sans nom est anonyme, et aucune carte nommée ne le touche |
| le nom se lit et s'écrit dans une position | à côté des mots qui disent ce que le terrain fait |
| une carte dit de quel terrain elle parle | un mot de plus sur le choix, à côté de `hasGround` |
| le validateur refuse l'incohérent | une carte qui nomme un terrain sans demander `hasGround` ne toucherait jamais rien |

⚠️ **La liste des noms n'est pas fermée.** Comme les couleurs : elle vient des données. Un terrain neuf ne demande aucune décision de code.

### L'Animation, une fois ça décidé

**Il n'y a presque rien à construire.** Les morceaux existent après la 3.11 :

| Ce que la carte dit | Ce qui le fait |
|---|---|
| *« sur cette case et ses voisines »* | la **zone** de la 3.11 |
| *« chaque **bois** »* | le nom du terrain, cette story |
| *« sa case n'est plus un bois »* | `raze`, livré à la 3.9 |
| *« devient une créature à toi, inerte, 1 d'armure »* | `summon`, qui pose l'unité que la carte imprime |

```json
{
  "id": "awaken",
  "cost": { "white": 6 },
  "unit": { "coverage": { "shape": "cross", "range": 1 }, "armor": 1 },
  "spell": {
    "choices": [{ "what": "square", "range": 2, "must": ["hasGround"], "ground": "wood" }],
    "effects": [
      { "does": "raze", "where": 0, "zone": { "shape": "star", "range": 1 } },
      { "does": "summon", "where": 0, "zone": { "shape": "star", "range": 1 } }
    ]
  }
}
```

⚠️ **Le piège de la story** : le premier effet détruit tout le terrain de la zone, donc quand le second s'applique, **plus rien ne dit où un arbre se levait**. Il faut soit calculer la zone **une fois**, avant les effets, soit que `summon` ne pose que là où `raze` a retiré quelque chose. **La seconde lecture est plus sûre et plus lisible.**

**L'inertie est acquise** *(ACTÉ le 2026-10-03)* — les arbres levés ne frappent pas le tour où ils se lèvent, et `summon` les marque inertes déjà.

## La décision, prise le 2026-10-11

✅ **A : le terrain porte son nom.** Une étiquette là où le terrain est posé, un mot sur la carte, et le moteur compare — comme il compare `white` et `black` sans savoir ce qu'est une couleur.

| | Pour | Contre |
|---|---|---|
| **A. le terrain porte son nom** | **une définition, un seul endroit**, et un mot par carte. La liste n'est pas fermée, comme les couleurs | un champ de plus sur `Terrain`, et un mot de plus dans une position |
| **B. la carte décrit les propriétés** | rien de neuf sur le terrain | **chaque carte répète une définition**, et un bois ne diffère d'une montagne que par `rangeBonus`. Dix cartes finiraient par ne pas l'écrire pareil |

**B a été écartée** parce qu'avec dix cartes elle ne tient pas : si un incendie oublie d'écrire *« et aucun bonus de portée »*, **il brûle aussi les montagnes** — et la dixième carte l'écrira de travers. *(Je recommandais B tant qu'il n'y avait qu'une carte.)*

## Les pièges de cette story

- **Un nom n'est pas une propriété.** Le moteur doit continuer à décider *ce qu'un terrain fait* sur ses propriétés, **jamais sur son nom**. Si une seule règle du moteur se met à lire le nom, l'ADR-05 tombe et on y revient dans six mois.
- **La forme canonique d'une position.** Un terrain gagne un mot : la place de ce mot doit être fixée, sinon deux écritures de la même position cessent d'être identiques — et tous les tests d'aller-retour tombent.
- **Les terrains qui existent déjà n'ont pas de nom**, et c'est très bien : ils restent anonymes. **Mais les deux forteresses posées à l'installation, si** — sinon le Bélier n'a rien à casser. C'est le seul terrain que le moteur pose lui-même, donc le seul qu'il doive nommer.
- **Neuf créatures d'un coup** *(l'Animation)*. `summon` numérote les pièces une par une ; neuf dans la même action, c'est neuf appels à `freshId`, et le même code a déjà mordu deux fois *(relectures 3.2 et 3.7)*.
- **Le plafond d'unités.** `rules.unitCap` est facultatif. S'il est posé, neuf créatures d'un coup le dépassent — la carte doit-elle en poser moins, ou rien ? ⏳ À décider.
- **Les réactions de la 3.10 vont partir neuf fois.** Neuf `summoned` dans la même vague. Le garde-fou de l'ADR-19 ne s'y oppose pas — ce sont neuf arrivées réelles, pas un enchaînement — mais c'est la plus grosse vague que le jeu produira.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| une carte qui nomme `wood` détruit un bois | le nom se compare |
| la même carte **ne touche ni une forteresse, ni une montagne, ni un marais** | **le test qui justifie toute la story** |
| une carte qui ne nomme rien détruit n'importe quel terrain | le nom est facultatif, et son absence ne filtre rien |
| un terrain **sans nom** n'est touché par aucune carte qui nomme | les terrains d'avant restent intacts |
| un nom que le jeu n'a jamais vu | le moteur compare et ne trouve rien : il ne tient aucune liste |
| le nom s'écrit et se relit dans une position | l'aller-retour, et la forme canonique |
| l'Animation lève les bois de sa zone | chacun devient une créature inerte à 1 d'armure |
| l'Animation sur une zone sans aucun bois | rien ne se lève, et c'est dit |
| le validateur refuse une carte qui nomme un terrain sans demander `hasGround` | elle ne toucherait jamais rien |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

**Deux cartes se jouent pour de vrai, en données**, dans `packages/cards/` : une qui détruit **un seul type de terrain** *(un incendie, ou le Bélier)*, et l'**Animation**. Et le test qui compte est celui qui prouve qu'une carte nommée **ne touche pas** le terrain qu'elle ne nomme pas.

## Ce qui n'est pas dedans

- **L'armure et la zone** — story [3.11](./STORY-3.11-armure-et-zone.md), dont l'Animation dépend.
- **Les cartes de la famille, une par une.** Bélier, incendies par classe, assèchement : cette story livre le mécanisme et **deux** cartes pour le prouver. Le reste est du dessin de cartes, dans `Docs/classes.md` et `Docs/cartes-communes.md`.
- **Leurs prix.** Chacun se juge sur le terrain visé, et le Bélier est le plus délicat : il ouvre un mat.
- **Une créature qui redevient un terrain.** L'inverse n'existe sur aucune carte.

## Où cette story se place

**Dans l'Epic 3.** L'*Animation* a besoin de la zone de la 3.11 ; **le reste, non** — une carte qui détruit un seul terrain n'a besoin que du nom.

⚠️ **Et elle débloque plus qu'une carte.** Tant qu'elle n'est pas faite, **aucune** carte ne peut détruire un terrain précis : ni le Bélier contre une forteresse, ni un incendie contre un bois. Le kit du Druide blanc n'a donc aucune réponse écrite — et c'est exactement ce que `Docs/classes.md:347` redoutait.
