# STORY 1.10 — Le déplacement compté en points

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [`Docs/PRD.md`](../Docs/PRD.md) §3.1 (le terrain coûte), **§5.1 (tous les héros se déplacent d'1 case)**, §6 *(« il n'y a pas de vitesse standard, chaque unité porte la sienne, de 0 à 4 »)* · [architecture](../Docs/architecture.md) ADR-04 (aucun nombre en dur), ADR-15.
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — le 2026-09-12, sur accord de l'utilisateur. Option **A** retenue à la validation

## Pourquoi elle existe

`EPIC-01` annonce depuis le début, dans la liste de ce qu'elle contient : *« Le déplacement compté en **points**, pas en cases. »* **Aucune des neuf stories ne l'a pris.** Le plateau sait ce que coûte une case — `moveCost`, story 1.4 — mais rien ne sait répondre à :

> *« Cette unité a 3 points de déplacement. Où peut-elle aller ? »*

C'est le dernier trou de l'epic. Trouvé le 2026-09-12, en la fermant.

## Un exemple, pour fixer les idées

Un piquier en **d4** avec **2 points**, et un marais en **c3** qui coûte 2 au lieu de 1. Voici ce que l'affichage `reach` dessine :

```
     a  b  c  d  e  f  g  h
 6   .  ×  ×  ×  ×  ×  .  .     × = il peut y aller
 5   .  ×  ×  ×  ×  ×  .  .     T = il peut y aller, et il y a du terrain
 4   .  ×  ×  ⊙  ×  ×  .  .     ⊙ = là où il se tient
 3   .  ×  T  ×  ×  ×  .  .
 2   .  .  ×  ×  ×  ×  .  .
```

- **c3 est atteignable** : elle coûte 2, il a exactement 2 points. Il s'y arrête.
- **c2 aussi**, alors qu'elle est derrière le marais — il n'y passe pas, il fait le tour par d3 : 1 + 1 = 2. **Le chemin le moins cher gagne.**
- **b2 ne l'est pas** : sa seule entrée est c3, et 2 + 1 = 3 dépasse le budget.

**Le prix d'une case est celui de la case où l'on entre**, jamais celui de celle d'où l'on part. Et **on ne traverse personne** : un ami comme un ennemi ferme sa case et le passage.

## Ce qu'on construit

`packages/engine/src/board/movement.ts` — une fonction, et une seule :

```ts
/** Les cases où cette unité peut se rendre, en dépensant au plus sa vitesse. */
reachableFrom(unit: Unit, board: Board): SquareSet;
```

La même forme que `controlOf(unit, board)` de la story 1.7 : l'unité porte ce qu'elle sait faire, la fonction le lit.

Elle part de la case de l'unité, avance de voisine en voisine dans les **huit** directions, additionne le `moveCost` de chaque case où elle entre, et s'arrête quand le budget est dépassé. C'est un parcours qui garde le **chemin le moins cher** vers chaque case — plusieurs chemins mènent au même endroit, et seul le moins cher compte.

**Elle ne rend jamais la case de départ.** *« Rester sur place n'est jamais une échappatoire »* (`Docs/PRD.md` §4.3) : on répond où l'on peut **aller**, pas où l'on est.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **On ne traverse personne** | Ni ami ni ennemi. `Docs/PRD.md` §5.1 le dit du Guerrier, qui est celui qui a le plus le droit de forcer : *« il ne traverse jamais une case où quelqu'un se tient »*. Ça tombe bien : `board.blocksMovement(side)` porte déjà les unités **et** le terrain qui barre ce camp — une seule question à poser |
| **Les huit directions coûtent pareil** | Le héros a **8** cases de fuite, pas 4 *(`Docs/PRD.md` §5.1, et c'est déjà ce que fait `escapesOf`)*. Faire coûter la diagonale plus cher serait une règle nouvelle, non décidée |
| **Le coût est celui de la case d'arrivée** | Sinon un marais où l'on se tient rendrait tout départ coûteux, et le terrain punirait deux fois |
| **Le moins cher gagne** | Deux chemins vers d5 : par le marais *(2)* ou par e5 puis d5 *(1 + 2 = 3)*. On garde 2. Sans ça, la réponse dépendrait de l'ordre dans lequel on regarde les voisines — un bug qui ne se voit qu'une fois sur dix |
| **Un budget de 0 ne rend rien** | Une unité à vitesse 0 existe *(`Docs/PRD.md` §6 : « de 0 à 4 »)*. Elle ne bouge pas, elle contrôle |
| **La case de départ n'est jamais rendue** | Voir plus haut |
| **`escapesOf` n'est pas réécrit avec** | Les cases de fuite du héros retirent **aussi le contrôle adverse**, ce qui n'a rien à voir avec un budget. Les deux fonctions se ressemblent et ne répondent pas à la même question. Un commentaire dans chacune renverra à l'autre |

## Ce que je te demande de trancher

**Où vit la vitesse d'une unité ?** C'est la seule vraie question de cette story, et elle a des conséquences au-delà.

**A — sur l'unité, comme la portée.** `Unit` gagne un champ `speed`, et la notation de la story 1.5 apprend à l'écrire. `reachableFrom(unit, board)` la lit toute seule.

```
d4:pike@lower/cross:1/move-3      un piquier : croix à portée 1, trois points de déplacement
d4:wall@lower/cross:1             pas de « /move- » : il ne bouge pas
```

- **Pour** : c'est cohérent avec la portée, qui est déjà sur l'unité. Et surtout, **les tests s'écrivent en une ligne de notation** — ce pour quoi la notation existe. Sinon chaque test de déplacement construit ses unités à la main, ce que le dépôt a arrêté de faire à la story 1.5.
- **Contre** : ça touche `board.ts` et `notation.ts`, deux fichiers clos et relus. Trois fichiers de plus à modifier.

**B — en argument.** `reachableFrom(unit, board, 3)`. Rien ne change ailleurs.

- **Pour** : la story ne touche qu'un fichier neuf. La vitesse viendra des cartes à l'Epic 3, et l'appelant la passera.
- **Contre** : aucun test ne peut décrire une position **et** les vitesses en une ligne. Et le jour où deux unités bougent dans le même calcul, il faudra bien que chacune porte la sienne.

**A est retenu** *(2026-09-12)*. Raison donnée par l'utilisateur : la vitesse n'a pas d'autre endroit où vivre. Et la mienne : ce qui ne s'écrit pas en une ligne n'est pas testé sérieusement — c'est ce qui avait fait remonter la notation en story 1.5.

**Ce que A coûte, en clair :** `Unit` gagne un champ `speed`, la notation apprend à lire et à écrire `/move-3`, et `Docs/commandes.md` le documente. Trois fichiers clos rouverts — `board.ts`, `notation.ts`, `board-views.ts` — plus leurs tests.

## Le piège de cette story

**Le chemin le moins cher, et rien d'autre.** Écrire ce parcours de façon naïve — je regarde mes voisines, je marque, je recommence — donne la bonne réponse **presque** toujours. Il se trompe exactement quand une case est atteignable par un chemin cher **avant** de l'être par un chemin bon marché, et alors elle est marquée au mauvais prix, ce qui ferme des cases plus loin.

Ce défaut ne se voit **pas** sur un plateau nu, où toutes les cases coûtent 1. Il faut du terrain à coûts différents pour le faire sortir, et c'est exactement ce que le test doit poser.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **plateau nu** | 1 point → les 8 voisines · 2 points → les 24 cases du deuxième anneau · 3 → 48 |
| **au bord, au coin** | d'un coin, 1 point → 3 cases ; 2 points → 8 |
| **budget 0** | aucune case, jamais |
| **le coût est celui de l'arrivée** | un marais **sous** l'unité ne change rien à ce qu'elle atteint |
| **un marais coûte 2** | 1 point ne suffit pas à y entrer · 2 oui · 3 permet d'aller au-delà |
| **le moins cher gagne** | la case derrière un marais, atteignable par un détour moins cher, est bien rendue — et **c'est le test qui attrape le piège** |
| **on ne traverse personne** | un ami et un ennemi ferment leur case **et** le passage · un mur d'unités enferme complètement |
| **le terrain qui barre** | une forteresse adverse ferme la case · **sa propre** forteresse ne la ferme pas |
| **la case de départ** | jamais dans la réponse, quel que soit le budget |
| **chaque case rendue est acceptée par le plateau** | on repose l'unité sur chacune avec `withUnit` : aucune ne doit être refusée. C'est la vérification qui a manqué à la story 1.8 |
| **un budget énorme** | 99 points sur un plateau nu → les 63 autres cases, ni plus ni moins |
| **les refus** | une unité qui n'est pas sur ce plateau · un budget négatif |
| **l'affichage** | `npm run show-board reach <case> "<position>"` dessine, et son exemple marche — **les points sont dans la position**, pas sur la ligne de commande *(corrigé le 2026-09-12 : cette ligne portait encore la signature de l'option B)* |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Marquer une case au prix du premier chemin trouvé, au lieu du moins cher, fait tomber la suite.** C'est le critère qui prouve que le piège est traité.
- **Ignorer `blocksMovement` fait tomber la suite**, et sur des cases différentes selon qu'on oublie les unités ou le terrain.
- `npm run show-board reach` dessine l'exemple de cette story et donne ce qu'elle annonce, **vérifié à la main**.
- `Docs/commandes.md` documente le nouvel affichage, et son message de refus est dans le tableau — donc `scripts/documented-errors.test.ts` le lance.

## Ce qui n'est pas dedans

- **Dépenser réellement le déplacement** — l'activation, ce qu'elle coûte, l'ordre des actions. C'est la story **2.3** de l'Epic 2. Ici on répond « où peut-elle aller », pas « elle y va ».
- **Les déplacements particuliers** — le saut type cavalier *(`Docs/PRD.md` §6)*, qui ne suit pas de chemin et ignore donc les coûts. Il faudra une forme de déplacement, comme il y a des formes de portée ; ce n'est pas un budget.
- **Les traits de classe** : la charge du Guerrier qui accepte une case contrôlée, l'échange du Voleur, le clignotement du Mage. Crochets de classe, story **2.5**.
- **Le déplacement forcé** — la poussée du Chasseur. Ce n'est pas un déplacement de l'unité, c'est un effet de carte.
