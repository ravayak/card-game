# Les opérations binaires — le mémo

> Tout ce qu'il faut pour lire le code de `SquareSet` sans rien deviner : les quatre opérations, les décalages, les deux compléments, et les astuces employées dans le moteur.
> Le cas concret du projet : [utilisation-du-big-int.md](utilisation-du-big-int.md).
> Tous les chiffres de ce document ont été calculés, pas estimés.

---

## Comment lire un nombre binaire

Un nombre binaire se lit **de droite à gauche**. Chaque position vaut deux fois la précédente.

```
position :  7    6    5    4    3    2    1    0
valeur   : 128   64   32   16   8    4    2    1
bits     :  0    0    0    0    1    1    0    1     =  8 + 4 + 1  =  13
```

**La position 0 est celle de droite.** C'est la source de confusion la plus fréquente : « le bit le plus bas » désigne le bit le plus à **droite**, pas le premier qu'on lit.

Et attention : « le bit **allumé** le plus bas » n'est pas forcément celui de la position 0 — c'est le premier `1` qu'on rencontre en partant de la droite.

```
   0 1 0 1 1 0
             ↑  position 0 : c'est un ZÉRO, pas allumé
           ↑    position 1 : le bit ALLUMÉ le plus bas
```

---

## Les quatre opérations

Elles travaillent **bit à bit** : la position 0 avec la position 0, la position 1 avec la position 1, et ainsi de suite. Aucune retenue, aucun report d'une colonne à l'autre.

### `&` — le ET : garder ce qui est dans les deux

Un bit du résultat vaut 1 seulement si les **deux** bits d'entrée valent 1.

```
   00001101      13
&  00000110       6
=  00000100       4
```

**On l'utilise pour :** l'intersection de deux ensembles · masquer (ne garder qu'une zone) · tester un bit.

### `|` — le OU : garder ce qui est dans l'un ou l'autre

Un bit vaut 1 si **au moins un** des deux vaut 1.

```
   00001101      13
|  00000110       6
=  00001111      15
```

**On l'utilise pour :** l'union de deux ensembles · allumer un bit.

### `^` — le OU EXCLUSIF : garder ce qui diffère

Un bit vaut 1 si les deux entrées sont **différentes**.

```
   00001101      13
^  00000110       6
=  00001011      11
```

**On l'utilise pour :** basculer un bit (l'inverser) · le complément avec un masque · comparer deux ensembles.

Deux propriétés utiles : `x ^ x = 0` (tout s'annule) et `x ^ 0 = x`.

### `~` — la NÉGATION : tout inverser

Le seul opérateur à un seul argument. Chaque 0 devient 1, chaque 1 devient 0.

```
~  00001101      13
=  11110010      … et c'est là que ça se complique, voir plus bas
```

---

## Le tableau de vérité, en une image

| `a` | `b` | `a & b` | `a \| b` | `a ^ b` | `~a` |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 |
| 1 | 1 | **1** | 1 | 0 | 0 |

Moyen mnémotechnique : **ET = les deux · OU = au moins un · OU EXCLUSIF = exactement un**.

---

## Les décalages

Décaler, c'est pousser tous les bits d'un cran vers la gauche ou vers la droite.

### `<<` — vers la gauche : multiplier

```
5 << 1  =  10        00000101  →  00001010
5 << 3  =  40        00000101  →  00101000
```

**`x << n` multiplie par 2ⁿ.** Chaque cran vers la gauche double la valeur — les bits montent vers des positions qui valent le double.

C'est ce qui sert à **désigner une case** : `1 << 5` allume uniquement le bit n° 5.

### `>>` — vers la droite : diviser

```
20 >> 1  =  10       00010100  →  00001010
20 >> 2  =   5       00010100  →  00000101
```

**`x >> n` divise par 2ⁿ**, en jetant le reste.

Sur un nombre négatif, `>>` **conserve le signe** : il recopie le bit de gauche.

```
-8 >> 1  =  -4       le signe est préservé
```

### `>>>` — vers la droite, sans signe

Identique à `>>`, mais il bourre des **zéros** à gauche au lieu de recopier le signe. Le résultat est donc toujours positif.

```
-8 >>  1  =  -4
-8 >>> 1  =  2147483644      les mêmes bits, lus comme un nombre positif
```

Cet opérateur n'existe **pas** pour les `BigInt` — ils n'ont pas de largeur fixe, donc « bourrer des zéros à gauche » n'a pas de sens.

---

## D'abord : comment lire un motif de bits

**Un même motif de bits peut valoir deux nombres différents.** Tout dépend de la convention de lecture, et c'est le premier point à régler avant de parler de compléments.

Prenons `11110010`.

### Lecture non signée — tous les poids sont positifs

```
poids :  128  64  32  16   8   4   2   1
bits  :    1   1   1   1   0   0   1   0
                                          =  242
```

C'est la lecture spontanée : on additionne les poids des bits allumés.

### Lecture signée — le bit de gauche pèse négatif

```
poids : -128  64  32  16   8   4   2   1
bits  :    1   1   1   1   0   0   1   0
        -128 + 64 + 32 + 16 + 2           =  -14
```

**C'est toute la différence** : en complément à 2, le bit le plus à gauche vaut **−2ⁿ⁻¹** au lieu de **+2ⁿ⁻¹**. Sur 8 bits : −128 au lieu de +128. Tous les autres gardent leur poids habituel.

### Le raccourci

Si le bit de gauche est à 1, prends la valeur non signée et **retire 2ⁿ** :

```
242 - 256 = -14
```

### Pourquoi ça marche

Le bit de gauche pèse à lui seul autant que **tous les autres réunis, plus un**. Sur 8 bits : 128 = 64+32+16+8+4+2+1 **+1**. Le rendre négatif suffit donc à couvrir exactement les valeurs de −128 à +127, sans trou ni doublon.

### Le tableau à garder en tête

| Motif | Lu non signé | Lu signé |
|---|---|---|
| `00000001` | 1 | 1 |
| `01111111` | 127 | 127 |
| `10000000` | 128 | **-128** |
| `11110010` | 242 | **-14** |
| `11111111` | 255 | **-1** |

Tant que le bit de gauche est à 0, les deux lectures coïncident. Dès qu'il passe à 1, elles divergent de 2ⁿ.

**En JavaScript**, les opérations binaires rendent des valeurs **signées** — d'où `~13 = -14`. Pour voir la lecture non signée, il faut masquer :

```js
~13         // -14   lecture signée, ce que JS affiche
~13 & 255   // 242   les 8 bits de droite, lus non signés
```

---

## Les nombres négatifs : les deux compléments

### D'abord, le piège — et il attrape tout le monde

On croit spontanément que **inverser les bits = prendre l'opposé**. C'est faux, et voici la preuve la plus courte.

Applique cette idée à **zéro** :

```
0             =  00000000
en inversant  =  11111111
```

Si inverser donnait l'opposé, `11111111` vaudrait « −0 », c'est-à-dire **0**. Or `11111111` n'est pas `00000000` : ce sont deux motifs différents, ils ne peuvent pas valoir tous les deux zéro.

**Donc inverser ne donne pas l'opposé.** L'idée tombe, sur l'exemple le plus simple qui soit.

### Ce qu'inverser fait vraiment

Inverser donne **l'opposé moins un**. Toujours un cran trop loin.

```
0    →  inversé  →  11111111  =  -1     et non 0
1    →  inversé  →  11111110  =  -2     et non -1
13   →  inversé  →  11110010  =  -14    et non -13
```

C'est précisément pour ça qu'il faut **rajouter 1** ensuite — et c'est la règle que tout le monde apprend :

```
opposé  =  inverse  +  1
```

Si l'inverse donnait déjà l'opposé, ce `+ 1` ne servirait à rien. **Sa présence dans la règle est la preuve que l'inverse seul ne suffit pas.**

### Les deux mots, maintenant qu'on sait ce qu'ils désignent

- **complément à 1** = l'inverse **seul**. C'est ce que fait l'opérateur `~`. Résultat : l'opposé moins un.
- **complément à 2** = l'inverse **+ 1**. C'est la vraie façon d'écrire un négatif, celle qu'on apprend.

Deux opérations différentes, deux noms différents. Les confondre est la source de presque toutes les erreurs de raisonnement sur le binaire signé.

### Le complément à 1 — inverser tous les bits, en détail


```
   00001101      13
~  11110010      le complément à 1 de 13, sur 8 bits
```

Ce motif `11110010` vaut **242 lu non signé** et **−14 lu signé** (voir la section précédente). JavaScript rend la lecture signée : `~13` vaut donc `-14`.

**Formule : `~x = -x - 1`.** Vérifions : `-13 - 1 = -14`. ✅

#### D'où sort ce `- 1` ?

D'une addition qu'on peut faire à la main. Additionne un nombre et son inverse :

```
     00001101      13
  +  11110010      ~13
  =  11111111
```

**Le résultat est toujours `11111111`, quel que soit le nombre.** La raison saute aux yeux une fois vue : `~` inverse chaque bit, donc dans chaque colonne il y a **exactement un 1** — jamais deux, jamais zéro. Aucune retenue nulle part.

```
  5  →  00000101 + 11111010 = 11111111
  0  →  00000000 + 11111111 = 11111111
200  →  11001000 + 00110111 = 11111111
```

Et `11111111` lu en signé vaut **−1** (dernière ligne du tableau plus haut). D'où :

```
x + ~x  =  -1
  ~x    =  -1 - x
  ~x    =  -x - 1
```

Le `- 1` n'est donc pas une correction arbitraire : c'est **la valeur de « tous les bits allumés »**, et elle tombe de l'addition.

Cette formule est **générale** — elle vaut pour tout entier, dans tout langage, `Number` comme `BigInt`. Ce n'est pas une bizarrerie de JavaScript.

### Le complément à 2 — en détail

L'inverse, **plus un**.

```
      00001101      13
~     11110010      complément à 1        (-14)
+1    11110011      complément à 2        (-13)  ← c'est ainsi que -13 est stocké
```

**Formule : `-x = ~x + 1`.** Vérifié : `~13 + 1 = -13`. ✅

**Pourquoi cette convention ?** Parce qu'elle permet d'additionner les négatifs comme les positifs, avec le même circuit, sans cas particulier. C'est aussi elle qui explique qu'il n'existe qu'un seul zéro, et un négatif de plus que de positifs.

### Un motif de bits ne dit RIEN de son signe

C'est le point le plus contre-intuitif, et le plus important.

```
10001010   lu non signé  →   138
10001010   lu signé      →  -118
```

Même motif, deux valeurs. **Impossible de trancher en regardant les bits.**

**C'est le programme qui décide, pas le motif.** Le signe n'est pas écrit quelque part dans le nombre : il est dans le **type** qu'on a choisi pour le lire.

- En C : `uint8_t` donne 138, `int8_t` donne −118. Les mêmes octets en mémoire.
- En JavaScript : les opérations binaires rendent toujours du **signé sur 32 bits**. C'est pour ça que `~13` affiche `-14` et non `4294967282`.

### Et une fois la convention choisie

**Si** — et seulement si — on a décidé de lire en signé, **alors** le bit le plus à gauche indique le signe :

```
00001101   =   13      bit de gauche à 0 → positif
11110011   =  -13      bit de gauche à 1 → négatif
```

Et un négatif est alors **plein de 1 à gauche** — c'est ce qui va tout expliquer plus bas.

> **Pour notre moteur, la question ne se pose jamais.** `SquareSet` ne demande pas « combien vaut ce nombre ? », seulement « le bit n° 5 est-il allumé ? ». Le signe lui est indifférent — sauf quand le masque saute et que la valeur part en négatif. C'est précisément là que tout casse.

### Le tableau à retenir

| Écriture | Nom | Formule | `x = 13` |
|---|---|---|---|
| `~x` | complément à 1 | `-x - 1` | `-14` |
| `~x + 1` | complément à 2 | `-x` | `-13` |
| `x ^ MASQUE` | complément **borné** | l'inverse **dans la largeur choisie** | `242` sur 8 bits |

La troisième ligne est celle qu'on utilise dans le moteur : c'est la seule qui reste **à l'intérieur du plateau**.

---

## La largeur : le point qui change tout

Un `Number` a **32 bits** pour les opérations binaires. Un `BigInt` n'a **aucune** largeur : il s'étend autant qu'il faut.

Ça n'a l'air de rien, mais ça décide de tout ce qui suit.

```
1 << 30   =   1073741824    ✅
1 << 31   =  -2147483648    ⚠️  le bit 31 est le bit de signe : le résultat sort négatif
1 << 32   =            1    ❌  revenu au départ ! le décalage repart à zéro
1n << 32n =   4294967296    ✅  le BigInt, lui, continue
```

Deux problèmes distincts se voient ici. Au 31ᵉ bit, on tombe sur le **bit de signe** : le nombre devient négatif alors qu'on voulait juste désigner une case. Au 32ᵉ, c'est pire — le décalage **recommence à zéro**.

**Conséquence pour nous :** avec un `Number`, les cases 32 à 63 écraseraient les cases 0 à 31. `h8` et `h4` seraient le même bit. C'est la raison d'être du `BigInt` dans ce projet.

---

## Les deux astuces employées dans le moteur

### `x & (x - 1)` — éteindre le bit allumé le plus bas

```
x       =  0 1 0 1 1 0      (22)
x - 1   =  0 1 0 1 0 1      (21)
x & (x-1) =  0 1 0 1 0 0    (20)   ← le bit de la position 1 a disparu
```

**Pourquoi ça marche.** Soustraire 1 fait exactement deux choses :

1. le **bit allumé le plus bas** passe de 1 à 0 ;
2. tous les bits **en dessous** passent de 0 à 1 ;
3. tout ce qui est **au-dessus** ne bouge pas.

C'est l'emprunt, comme en décimal : `1300 - 1 = 1299`. Le dernier chiffre non nul descend d'un, et les zéros à sa droite passent au maximum.

Le ET ne garde ensuite que ce sur quoi les deux nombres sont d'accord :

| Zone | `x` | `x - 1` | d'accord ? | résultat |
|---|---|---|---|---|
| au-dessus | inchangé | inchangé | oui | **conservé** |
| le bit le plus bas | 1 | 0 | non | **éteint** |
| en dessous | 0 | 1 | non | **éteint** |

**À quoi ça sert :** compter les bits allumés. On répète jusqu'à zéro, et le nombre de tours est le nombre de bits.

```
22  →  20  →  16  →  0        trois tours = trois bits allumés
```

C'est bien plus rapide que de tester les 64 positions une par une : on ne fait **qu'un tour par case réellement présente**.

### `x & -x` — isoler le bit allumé le plus bas

```
22 & -22  =  2      ne garde que le bit de la position 1
```

L'inverse de l'astuce précédente : au lieu de l'éteindre, on ne garde **que lui**. Ça marche grâce au complément à 2 : `-x` a tous ses bits inversés au-dessus du bit bas, et identiques en dessous.

**À quoi ça sert :** trouver la première case d'un ensemble, pour le parcourir case par case.

---

## Pourquoi la boucle s'arrête sur 32 bits et jamais sur un `BigInt`

C'est la conséquence pratique de tout ce qui précède, et le bug réel qu'on a rencontré.

Rappel : un nombre négatif est **plein de 1 à gauche**.

### Sur un `Number` — 32 cases, pas une de plus

```
11111111 11111111 11111111 11111011   -5
11111111 11111111 11111111 11111010   -6
11111111 11111111 11111111 11111000   -8
11111111 11111111 11111111 11110000   -16
                    ...
11000000 00000000 00000000 00000000   -1073741824
10000000 00000000 00000000 00000000   -2147483648    ← le tout dernier bit
00000000 00000000 00000000 00000000   0              ✅ 31 tours
```

Chaque tour éteint un bit, le front de zéros avance vers la gauche. Comme il n'y a que 32 positions, on finit par éteindre la dernière. **La boucle se termine.**

### Sur un `BigInt` — autant de cases qu'il faut

```
...111 11111111 11111111 11111111 11111011   -5
...111 11111111 11111111 11111111 11111010   -6
                    ...
...111 10000000 00000000 00000000 00000000   -2147483648
...111 (la fenêtre ne suffit plus)           -4294967296   ❌
```

Regarde le `...111` à gauche : **il reste toujours des 1 au-delà de la fenêtre**. Là où le `Number` atteint sa dernière position et tombe à zéro, le `BigInt` trouve encore un bit plus haut, l'éteint, et en trouve encore un.

**La boucle ne se termine jamais.**

> Imagine un mur de lumières que tu éteins une par une, de droite à gauche.
> **`Number`** : le mur fait 32 lumières, tu arrives au bout. **Fini.**
> **`BigInt`** : le mur s'allonge à mesure que tu avances. **Tu n'arrives jamais au bout.**

Le masque de 64 bits, c'est ce qui met un mur au bout du couloir. Voir [utilisation-du-big-int.md](utilisation-du-big-int.md).

---

## Le mémo, en une page

| Écriture | Nom | Ce que ça fait | Exemple |
|---|---|---|---|
| `a & b` | ET | garde ce qui est dans les **deux** | `13 & 6 = 4` |
| `a \| b` | OU | garde ce qui est dans **l'un ou l'autre** | `13 \| 6 = 15` |
| `a ^ b` | OU EXCLUSIF | garde ce qui **diffère** | `13 ^ 6 = 11` |
| `~a` | NÉGATION | inverse **tous** les bits | `~13 = -14` |
| `x << n` | décalage gauche | **multiplie** par 2ⁿ | `5 << 3 = 40` |
| `x >> n` | décalage droite | **divise** par 2ⁿ, garde le signe | `20 >> 2 = 5` |
| `x >>> n` | décalage droite non signé | idem, bourre des zéros | `-8 >>> 1 = 2147483644` |

**Les formules :**

```
~x      =  -x - 1          complément à 1
-x      =  ~x + 1          complément à 2
x << n  =  x × 2ⁿ
x >> n  =  x ÷ 2ⁿ          division entière
```

**Les astuces :**

```
x & (x - 1)     éteint le bit allumé le plus bas      → compter les bits
x & -x          isole le bit allumé le plus bas       → trouver le premier
x | (1 << n)    allume le bit n                       → ajouter une case
x & ~(1 << n)   éteint le bit n                       → retirer une case
x & (1 << n)    teste le bit n                        → « est-elle dedans ? »
x ^ MASQUE      inverse, borné à la largeur du masque → le complément propre
(1 << n) - 1    n bits allumés                        → fabriquer un masque
```
