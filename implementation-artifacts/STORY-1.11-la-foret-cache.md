# STORY 1.11 — La forêt cache celui qui est dedans

*Epic : [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md) — une correction de règle, après coup.*
*Écrite le 2026-09-22, sur décision de l'utilisateur le jour même.*

## Statut : ✅ **DONE** — le 2026-09-23, sa relecture étant close

## Ce qu'elle corrige, en une phrase

Aujourd'hui un archer contrôle la case de forêt elle-même, donc aucun héros ne peut s'y réfugier. **C'est faux** : si la forêt arrête la flèche, on est à l'abri dedans.

## La règle, telle qu'elle est décidée

> **Une case de couvert — une forêt, tout terrain qui arrête les tirs — cache celui qui s'y tient. On ne peut le frapper que depuis une case voisine.**

Le rayon d'un tireur **s'arrête avant** le couvert. Une unité de mêlée juste à côté, elle, le voit et le frappe.

## Avant / après, sur le plateau

Un archer du camp haut en **e5**, qui tire vers le sud, portée 4. Une forêt en **e3**.

```
        aujourd'hui                        après cette story

 5   .  .  .  .  A  .  .  .          5   .  .  .  .  A  .  .  .
 4   .  .  .  .  ×  .  .  .          4   .  .  .  .  ×  .  .  .
 3   .  .  .  .  ×  .  .  .          3   .  .  .  .  T  .  .  .
 2   .  .  .  .  .  .  .  .          2   .  .  .  .  .  .  .  .

 e4 et e3 contrôlées                 e4 seule est contrôlée
 aucun héros ne peut aller en e3     un héros peut se réfugier en e3
```

## Ce qui ne change pas — et c'est le piège de cette story

**Une unité arrête aussi les tirs.** Si toute case qui arrête un tir cessait d'être couverte, **un archer ne pourrait plus tuer personne** : sa cible est elle-même l'obstacle. Donc :

| La case visée | Couverte ? |
|---|---|
| une unité en terrain découvert, à n'importe quelle distance | **oui** — c'est ainsi qu'un tireur tue |
| une forêt **vide**, à deux cases ou plus | **non** — le rayon s'arrête avant |
| une forêt vide **voisine** du tireur | **oui** — on voit ce qui est à côté de soi |
| une unité **dans** une forêt, à deux cases ou plus | **non** — elle est cachée |
| une unité dans une forêt, **voisine** du tireur | **oui** — la mêlée d'à côté la voit |

## Ce qu'on construit

- **Un mot de plus au domaine : le couvert** — `cover`. C'est le terrain qui arrête les tirs, vu du côté de celui qui s'y cache. `Board.cover()` rend ces cases ; `blocksSight()` continue de rendre *tout* ce qui arrête un rayon, unités comprises.
- **`coveredFrom` change de quatre lignes** : arrivé sur une case de couvert, le rayon s'arrête — et ne la couvre **que** si c'est son premier pas.
- **Rien d'autre ne bouge.** Le contrôle, l'échec, les cases de fuite, le mat lisent tous `coveredFrom` : ils héritent de la correction sans une ligne.

## Ce que ça change au jeu — à savoir avant de dire oui

**Une forêt devient un refuge pour n'importe quel héros.** Un héros traqué court au bois le plus proche, et seule la mêlée l'y déloge. C'est voulu, mais ça **affaiblit le mat** : il faudra que les forêts soient rares sur un plateau, et elles coûtent déjà double à traverser.

**Aujourd'hui ça ne se voit pas** : aucune carte ne pose de forêt, les plateaux sont nus. La correction prépare le terrain, elle ne change aucune partie jouable tout de suite.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **le rayon s'arrête avant le couvert** | archer en e5 vers le sud, forêt en e3 : il couvre e4, pas e3 |
| **le couvert voisin est couvert** | le même archer avec la forêt en **e4** : il la couvre |
| **une unité dans le couvert est cachée** | un piquier en e3 dans la forêt : l'archer en e5 ne le couvre pas ; une mêlée en e2 le couvre |
| **une unité en terrain découvert est couverte de loin** | rien n'a changé pour le cas normal — sinon plus aucun tireur ne tue |
| **le héros se réfugie dans le bois** | `escapesOf` : e3 est une case de fuite avec la forêt, elle ne l'était pas sans |
| **le sol muré aussi** | un sol muré arrête les tirs **et** les gens : personne n'y entre, donc la question ne se pose pas — un test le dit |
| **l'affichage** | `npm run show-board control` et `coverage` montrent la nouvelle règle |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Couvrir le couvert à toute distance fait tomber la suite.**
- **Ne jamais couvrir le couvert, même voisin, fait tomber la suite.**
- **Cesser de couvrir une unité en terrain découvert fait tomber la suite** *(le garde-fou : sans lui, plus aucun tireur ne tue)*.
- Le **PRD §3.1 et §4.1** disent la règle noir sur blanc — elle n'y était pas, c'est ce qui a permis au moteur de la trancher tout seul.
- Le glossaire connaît `cover`, et `Docs/commandes.md` montre l'exemple.

## Ce qui n'est pas dedans

- **Les cartes qui posent une forêt** — Epic 3.
- **Le trait du Chasseur** — il reste à définir ; « se cacher dans le couvert » n'en est plus un, puisque tout le monde le fait.
