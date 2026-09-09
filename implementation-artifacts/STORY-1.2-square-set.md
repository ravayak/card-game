# STORY 1.2 — `SquareSet` : un ensemble de cases

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [architecture](../Docs/architecture.md) ADR-03 (bitboards en `BigInt`), ADR-02 (moteur pur) · [règle de langue](../.claude/rules/language.md).
> **Rien n'est codé avant validation de cette story.**

## Statut : ⏳ **À VALIDER** — trois points à trancher en fin de document

## Objectif

Représenter **un ensemble de cases** — les cases contrôlées par un camp, les cases occupées, les fuites d'un héros — par **un seul nombre**, et savoir les combiner.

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

Plus, dans `board/text.ts`, un rendu pour lire un ensemble à l'œil :

```
    a  b  c  d  e  f  g  h
 6  .  .  .  .  .  .  ×  ×
 5  .  .  .  .  .  .  ×  ×
 4  .  .  .  .  .  .  ×  ×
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

**Un `BigInt` n'a pas de taille.** `~0n` ne vaut pas « 64 bits allumés » mais `-1n`, un nombre négatif de précision infinie. Sans précaution, le complément et les décalages débordent silencieusement au-delà de la 64ᵉ case et tous les calculs suivants sont faux.

La parade : un masque de 64 bits appliqué à toute opération qui peut déborder.

```ts
const ALL = (1n << 64n) - 1n;      // les 64 bits, et pas un de plus
complement() { return new SquareSet(this.value ^ ALL); }
```

Un test vérifie explicitement que `complement()` ne produit jamais de valeur négative ni de bit au-delà du 63ᵉ.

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
- `npm run show-board` sait afficher un ensemble de cases.

## Ce qui n'est pas dedans

Les tables de voisinage et d'alignement (1.3) · le plateau et ses masques (1.4) · les formes de portée (1.6) · le contrôle (1.7). Cette story ne connaît rien au jeu : elle manipule des ensembles de cases, sans savoir ce qu'est une unité.

## Ce que je te demande de trancher

1. **Une classe** plutôt qu'un alias sur `bigint` — je la recommande pour la lisibilité. D'accord ?
2. **Les noms des opérations** : `union`, `intersect`, `minus`, `with`, `without`, `complement`. C'est le vocabulaire de chessops, donc celui qu'on retrouvera dans leur code quand on s'en inspirera. Tu préfères autre chose ?
3. **`show-board` doit-il gagner une vue** pour afficher un ensemble (par exemple `npm run show-board set a1,b2,h5`) ? Utile pour bricoler à la main, mais ça n'a de sens qu'une fois qu'il y aura de vraies unités à montrer — on peut aussi attendre 1.5.
