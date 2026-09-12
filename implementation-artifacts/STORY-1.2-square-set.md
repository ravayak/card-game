# STORY 1.2 — `SquareSet` : un ensemble de cases

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) ADR-03 (bitboards en `BigInt`), ADR-02 (moteur pur) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — 2026-09-09

Relecture close, ses huit défauts traités.

## Objectif

Représenter **un ensemble de cases** — les cases contrôlées par un camp, les cases occupées, les cases de fuite d'un héros — par **un seul nombre**, et savoir les combiner.

C'est la brique sur laquelle tout le moteur repose. Une fois qu'elle existe, le cœur du jeu s'écrit en trois lignes :

```ts
const enemyControl = enemies.reduce((set, unit) => set.union(controlOf(unit)), SquareSet.empty());
const inCheck      = enemyControl.has(heroSquare);
const escapes      = neighbors(heroSquare).minus(occupied).minus(enemyControl);
const cornered     = escapes.isEmpty();
```

## Pourquoi un nombre plutôt qu'une liste

Le plateau a exactement **64 cases**, et un entier en a exactement **64 bits**. Un bit allumé = une case dans l'ensemble.

Du coup, « fusionner deux ensembles » n'est pas une boucle sur des tableaux : c'est **un OU binaire**, une seule instruction. Idem pour l'intersection et la différence. C'est ce qui rend le calcul du contrôle et la recherche de mat instantanés, alors qu'ils touchent tout le plateau à chaque action.

## Ce qu'on construit

`packages/engine/src/board/square-set.ts` — une **classe immuable** enveloppant un `bigint`.

```ts
class SquareSet {
  // construire
  static empty(): SquareSet
  static full(): SquareSet
  static of(...squares: Square[]): SquareSet
  static fromSquare(square: Square): SquareSet

  // interroger
  has(square: Square): boolean
  isEmpty(): boolean
  size(): number
  equals(other: SquareSet): boolean

  // combiner — chacune renvoie un nouvel ensemble
  with(square: Square): SquareSet
  without(square: Square): SquareSet
  union(other: SquareSet): SquareSet
  intersect(other: SquareSet): SquareSet
  minus(other: SquareSet): SquareSet
  complement(): SquareSet

  // parcourir
  squares(): Square[]              // par ordre croissant, a1 en premier
  [Symbol.iterator](): Iterator<Square>
  first(): Square | undefined
  singleSquare(): Square | undefined   // la case unique, ou rien s'il y en a 0 ou 2+
}
```

Plus, dans `board/text.ts`, un rendu pour lire un ensemble à l'œil — et un troisième affichage de `show-board` qui s'en sert :

```
$ npm run show-board set h4,h5,h6
     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  .  .  ×
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .
```

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Une classe**, pas un simple alias sur `bigint` | Se lit : `neighbors(hero).minus(occupied).minus(enemyControl)`. Et le compilateur refuse qu'on passe un `bigint` quelconque à la place. Le coût — un objet créé par opération — n'a aucune importance à notre échelle |
| **Immuable** | Aucune méthode ne modifie l'ensemble : chacune en renvoie un nouveau. C'est l'ADR-02, et ça évite la classe de bugs où un masque partagé est modifié par erreur |
| **`squares()` par ordre croissant**, a1 d'abord | Un ordre stable rend les tests lisibles et reproductibles |
| **`singleSquare()`** dès maintenant | La recherche de mat en aura besoin : *« y a-t-il exactement un attaquant ? »* décide si l'on peut le capturer ou l'intercepter |
| Le rendu texte vit dans **`board/text.ts`**, pas dans `square-set.ts` | Un fichier, un rôle. `square-set.ts` ne sait pas afficher, il calcule |

## Le piège à ne pas rater

**Un `BigInt` n'a pas de taille.** `~0n` ne vaut pas « 64 bits allumés » mais `-1n`. Et JavaScript calcule les opérations binaires sur un `BigInt` négatif **comme si** le bit de signe s'étendait sans limite : l'astuce `bits &= bits - 1n`, qui éteint le bit allumé le plus bas, n'atteint alors jamais zéro (`-1 → -2 → -4 → -8 …`). Sans précaution, le moteur ne se trompe pas, **il se bloque**.

La parade : un masque de 64 bits, appliqué **une seule fois, dans le constructeur**.

```ts
const ALL_BITS = (1n << BigInt(SQUARE_COUNT)) - 1n;   // les 64 bits, et pas un de plus

private constructor(bits: bigint) {
  this.bits = bits & ALL_BITS;      // aucune valeur hors plateau ne peut exister
}
```

*(Décidé pendant l'implémentation. On avait d'abord masqué **aussi** dans `complement()` — mais le masque du constructeur devenait alors intestable : le retirer ne changeait plus rien d'observable. Un garde qu'on ne peut pas éprouver ne protège de rien. Le raisonnement complet : [arithmetique-binaire / utilisation du BigInt](../Docs/arithmetique-binaire/utilisation-du-big-int.md).)*

Ce que la suite garantit, exactement : **aucune valeur hors plateau ne peut exister**. Les tests observent `size()` et les indices rendus — pas le signe, `bits` étant privé.

⚠️ **Le mode d'échec n'est pas un test rouge.** Si le masque saute, `size()` ne rend jamais la main : la suite se fige au lieu d'échouer. Le garde est réel — elle ne peut pas virer au vert — mais il faut le savoir pour diagnostiquer.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| ensemble vide, ensemble plein | taille 0 et 64, `isEmpty` cohérent |
| appartenance | pour les 64 cases : `with(s).has(s)` vrai, `without(s).has(s)` faux |
| immuabilité | après `a.union(b)`, `a` et `b` sont inchangés |
| union, intersection, différence | sur des cas nommés (`a1,b1` ∪ `b1,c1` = `a1,b1,c1`) |
| **complément** | `full.minus(x).equals(x.complement())`, et **aucun bit au-delà de 63, jamais négatif** |
| parcours | `squares()` croissant ; l'itérateur donne la même chose |
| `first`, `singleSquare` | vide → rien · un seul → la case · deux → rien |
| `equals` | deux ensembles construits différemment mais égaux |
| rendu texte | un ensemble connu produit la grille attendue |

## Comment on sait que c'est fini

- `npm test` passe.
- `npm run coverage` reste à **100 %** sur les quatre indicateurs.
- `npm run typecheck` et `npm run typecheck:engine` ne signalent rien.
- `npm run show-board set <cases>` affiche un ensemble de cases, et refuse une entrée invalide avec un code de sortie 1.
- `Docs/commandes.md` documente le nouvel affichage.
- [arithmetique-binaire / utilisation du BigInt](../Docs/arithmetique-binaire/utilisation-du-big-int.md) explique le choix du `BigInt` et son piège, et est cité depuis l'ADR-03 et l'en-tête de `square-set.ts`.

## Ce qui n'est pas dedans

Les tables de voisinage et d'alignement (1.3) · le plateau et ses trois jeux de cases (1.4) · les formes de portée (1.6) · le contrôle (1.7). Cette story ne connaît rien au jeu : elle manipule des ensembles de cases, sans savoir ce qu'est une unité.

## Les arbitrages, tranchés le 2026-09-09

1. **Une classe** plutôt qu'un alias sur `bigint` — ✅ retenu.
2. **Le vocabulaire de chessops** : `union`, `intersect`, `minus`, `with`, `without`, `complement` — ✅ retenu.
3. **`show-board` gagne un troisième affichage** — ✅ retenu, à faire dans cette story.
