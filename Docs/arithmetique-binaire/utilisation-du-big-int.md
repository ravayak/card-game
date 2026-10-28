# L'utilisation du `BigInt`

> **À quoi il sert dans ce projet, et le seul piège qu'il apporte.**
> Le code concerné : [`packages/engine/src/board/square-set.ts`](../../packages/engine/src/board/square-set.ts).

---

## À quoi sert un `BigInt` ici

### Le besoin

Le moteur doit répondre en permanence à des questions comme :

- *quelles cases mon adversaire contrôle-t-il ?*
- *où mon héros peut-il encore aller ?*

Ce sont des **ensembles de cases**. On pourrait les stocker dans une liste — `['g4', 'g5', 'h4']` — mais fusionner deux listes, chercher ce qu'elles ont en commun, ou soustraire l'une de l'autre demande à chaque fois de parcourir tous les éléments. Et le moteur fait ça des centaines de fois par action.

### L'idée

Le plateau a **exactement 64 cases**. Un nombre binaire, c'est **une suite de bits**. Il suffit donc de dire : *le bit n° 5 allumé = la case n° 5 est dans l'ensemble.*

```
cases :        h  g  f  e  d  c  b  a
ensemble :     0  0  0  0  1  0  1  1     ← les cases a, b et d
```

Un ensemble de cases devient **un seul nombre**. Et là, tout devient une opération unique du processeur :

| Ce qu'on veut | Avec des listes | Avec un nombre |
|---|---|---|
| réunir deux ensembles | parcourir, dédupliquer | `a \| b` |
| ce qu'ils ont en commun | parcourir, comparer | `a & b` |
| retirer l'un de l'autre | parcourir, filtrer | `a & ~b` |
| « la case h5 est-elle dedans ? » | chercher dans la liste | tester un bit |

C'est pour ça que les moteurs d'échecs travaillent tous ainsi depuis cinquante ans. Le mot consacré est *bitboard*.

### Pourquoi un `BigInt`, et pas un nombre ordinaire

Parce qu'**un `Number` ne peut pas tenir 64 cases**.

Les opérations binaires de JavaScript travaillent sur **32 bits**. Passé le 31ᵉ, le décalage repart à zéro :

```
case  0 (a1)  →  1 <<  0 = 1
case 31 (h4)  →  1 << 31 = 2147483648
case 32 (a5)  →  1 << 32 = 1              ← revenu sur le bit de a1 !
case 63 (h8)  →  1 << 63 = 2147483648     ← le bit de h4 !
```

Avec un `Number`, **`h8` et `h4` seraient la même case.** Toute la moitié haute du plateau écraserait la moitié basse.

Et même en oubliant les opérations binaires, un `Number` ne compte exactement que jusqu'à 2⁵³. Il en faudrait 2⁶³.

Le `BigInt`, lui, n'a pas de limite de taille :

```
case 63 (h8)  →  1n << 63n = 9223372036854775808     ✅
```

### L'alternative qu'on a écartée

On pourrait utiliser **deux `Number` de 32 bits** — un pour les rangées 1 à 4, un pour les rangées 5 à 8. C'est ce que fait chessops, la bibliothèque de lichess. C'est plus rapide, mais chaque opération s'écrit en double et il faut gérer la jonction entre les deux moitiés :

```js
union(other) {                                  //  deux Number
  return new SquareSet(this.lo | other.lo, this.hi | other.hi);
}

union(other) {                                  //  un BigInt
  return new SquareSet(this.bits | other.bits);
}
```

**On a choisi le `BigInt` pour la lisibilité** (décision ADR-03). Il est plus lent, mais on évalue une position par clic, pas un million par seconde : la différence est invisible. Et le choix est réversible — `SquareSet` fait cent lignes derrière une interface stable ; si la mesure disait un jour le contraire, on la réécrit sans toucher au reste.

### Ce que ça coûte

Une seule chose, et c'est tout le reste de ce document : **un `BigInt` n'a aucune largeur, donc rien ne tronque jamais à ta place.** Il faut poser la limite des 64 bits soi-même. C'est une ligne de code — et un piège si on l'oublie.

---

# Le piège : pourquoi un masque de 64 bits

## Le point de départ

Un ensemble de cases est **un nombre**. Un bit allumé = une case dans l'ensemble.

Prenons un plateau de **8 cases** pour que ça tienne à l'écran (le vrai en a 64, c'est la même chose en plus long) :

```
cases :        h  g  f  e  d  c  b  a
occupé a,b,d : 0  0  0  0  1  0  1  1
```

Ce nombre s'écrit `00001011` en binaire, soit **11 en décimal**.

> ⚠️ Attention à ne pas confondre les deux écritures. Dans tout ce qui suit, `occupied` vaut **onze**, le nombre — pas les chiffres « un-un ». En JavaScript on peut l'écrire des deux façons : `11n` (décimal) ou `0b00001011n` (binaire). C'est la même valeur.

```ts
const occupied = 0b00001011n;   // les cases a, b, d — soit 11 en décimal
```

---

## Ce qu'on veut : l'inverse

« Quelles cases sont **libres** ? » C'est l'inverse de l'occupation : allumer ce qui est éteint, éteindre ce qui est allumé.

```
occupé  : 00001011
libre   : 11110100      ← ce qu'on veut, soit 244
```

L'opérateur qui inverse les bits s'écrit `~`. Naturellement, on écrit `~occupé`.

**Et c'est là que ça casse.**

---

## Ce qui se passe vraiment

```js
~occupied   //  vaut -12, pas 244
```

**Attention à ne pas se tromper de coupable.** Le résultat négatif n'a rien à voir avec les `BigInt` : c'est la règle générale de l'inversion, `~x` vaut `-x - 1`, pour n'importe quel entier dans n'importe quel langage. Un `Number` ordinaire donne exactement pareil :

```js
~11    // -12   sur un Number
~11n   // -12   sur un BigInt   → même règle, même résultat
```

**Ce qui est propre au `BigInt`, c'est l'absence de largeur.**

Un `Number` a **32 bits** pour les opérations binaires — pas un de plus. Le résultat de `~11` tient donc dans 32 bits, et rien ne dépasse :

```
~11 sur un Number  :  11111111111111111111111111110100
                      └──────── 32 bits, et c'est tout ────────┘
```

Un `BigInt` s'étend autant qu'il faut. Il n'y a **aucune** largeur, donc rien ne tronque jamais, à aucun moment. Le résultat garde des bits allumés bien au-delà du plateau :

```
ce qu'on voulait :   11110100         (244)
ce qu'on obtient : …11111110100       (-12)
                   ↑
                   des bits allumés au-delà du plateau
```

Ces bits en trop ne correspondent à **aucune case**. Ils sont hors du plateau.

---

## La parade : le masque

Un masque est un nombre dont tous les bits du plateau sont allumés, et rien au-delà :

```
masque (8 cases) : 11111111      (255)
```

On applique un ET binaire avec le masque : ce qui dépasse est coupé net.

```
      …11111110100      le résultat brut
  ET     11111111       le masque
  =      11110100       ✅ 244, exactement ce qu'on voulait
```

En JavaScript :

```ts
const MASK = 0b11111111n;      // 255, sur notre plateau de démonstration
occupied ^ MASK                // 244  ✅
```

Dans le vrai code, le masque n'écrit pas `64` en dur : il se déduit du nombre de cases du plateau, pour qu'il suive tout seul si celui-ci changeait un jour.

```ts
const ALL_BITS = (1n << BigInt(SQUARE_COUNT)) - 1n;   // les 64 bits, et pas un de plus
```

**Un autre exemple, pour bien voir que le masque fait tout le travail.** Prenons 3 (`00000011`, les cases a et b) :

```
     00000011      3, les cases a et b
XOR  11111111      le masque
  =  11111100      252, les six cases libres : c d e f g h
```

**Et voici pourquoi `~3n` seul ne convient pas — alors que ses huit derniers bits sont pourtant justes.** Affichons-le plus large que le plateau :

```
                     ← au-delà du plateau →  ┃  plateau  ┃
~3n  =  -4      …  1 1 1 1 1 1 1 1 1 1 1 1 1 ┃1 1 1 1 1 1 0 0┃
                                              └─ ces 8 bits sont BONS ─┘
                   └── ces bits ne correspondent à aucune case ──┘
```

Les huit bits du plateau sont exacts. Mais `~` a aussi allumé des bits **au-delà**, et comme un `BigInt` n'a pas de largeur, rien ne les arrête. Le nombre devient négatif — c'est la signature de ces bits parasites.

| Ce qu'on écrit | Résultat | |
|---|---|---|
| `~3n` | **-4** | les bons bits, **plus des bits hors plateau** |
| `3n ^ 255n` | **252** = `11111100` | ✅ les six cases libres, et rien d'autre |

« Inutilisable » ne veut donc pas dire « faux », mais **« porteur de bits hors plateau »** — et ce sont eux qui, plus loin, feront tourner la boucle de comptage sans fin.

---

## Pourquoi ce n'est pas juste « un résultat faux »

C'est le vrai enseignement de cette histoire. On pourrait croire qu'un bit qui dépasse donne simplement une réponse fausse. **En réalité, il bloque le programme.**

Voici comment on compte les cases d'un ensemble. L'astuce `bits = bits & (bits - 1)` **éteint le bit allumé le plus bas**. On répète jusqu'à ce qu'il ne reste rien, en comptant les tours.

**Sur un nombre normal, ça s'arrête :**

```
22  →  20  →  16  →  0        ✅ trois tours, donc trois cases
```

**Sur un nombre négatif, ça dépend du type — et c'est tout le sujet :**

```
-5  →  -6  →  -8  →  -16  →  -32  →  -64  →  -128  →  -256  →  …
```

Sur un `Number`, la valeur finit par heurter le 32ᵉ bit et **retombe à zéro en 31 tours**. La boucle se termine, même partie d'un négatif.

Sur un `BigInt`, il n'y a pas de 32ᵉ bit ni de 64ᵉ : la valeur double indéfiniment. Après cent tours elle dépasse déjà les onze chiffres, après mille elle en fait 302. **La boucle ne se termine jamais.**

| Type | Boucle depuis `-5` |
|---|---|
| `Number` (32 bits) | atteint 0 en **31 tours** ✅ |
| `BigInt` (sans largeur) | après 100 tours : `-25353012004…` ❌ jamais 0 |

C'est exactement ce qui s'est produit pendant les tests : le processus ne s'est pas arrêté sur une erreur, **il s'est figé**.

---

## Pourquoi négatif = sans fin, sur un `BigInt` seulement

Un nombre négatif se représente avec son bit de poids fort à 1, et JavaScript calcule **comme si ce bit se répétait vers la gauche** aussi loin qu'il faut. Il y a donc toujours un bit allumé au-dessus de celui qu'on vient d'éteindre.

Sur un type de largeur fixe, « aussi loin qu'il faut » s'arrête au 32ᵉ bit : la réserve de bits s'épuise et la boucle finit. Sur un `BigInt`, la réserve ne s'épuise pas.

Rien d'infini n'est stocké en mémoire — c'est simplement qu'aucune largeur ne vient jamais dire « stop ».

---

## Où le masque est posé, et pourquoi là

Dans `SquareSet`, **le masque est appliqué une seule fois : dans le constructeur.**

```ts
private constructor(bits: bigint) {
  this.bits = bits & ALL_BITS;
}
```

Comme le constructeur est privé, **aucune valeur hors plateau ne peut exister**. Toutes les opérations passent par lui, donc l'invariant tient tout seul.

**Pourquoi pas aussi dans `complement()` ?** On l'avait fait au début, aux deux endroits. Mais alors, retirer le masque du constructeur ne changeait plus rien d'observable — on ne pouvait plus prouver qu'il servait à quelque chose. Un garde qu'on ne peut pas tester ne protège de rien.

Un seul garde, prouvé, vaut mieux que deux dont un seul est vérifiable.

---

## En une phrase

> `~x = -x - 1` partout, sur tous les entiers — ça, ce n'est pas le problème. Le problème est qu'un `BigInt` **n'a aucune largeur** : plus personne ne tronque à ta place. Une boucle qui se serait arrêtée d'elle-même sur n'importe quel autre type ne s'arrête plus. Le masque de 64 bits, posé dans le constructeur, est la largeur qu'on choisit de lui donner.

*Le code : [`packages/engine/src/board/square-set.ts`](../../packages/engine/src/board/square-set.ts) · les tests correspondants sont dans la section « the 64-bit invariant ».*
