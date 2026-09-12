# STORY 1.8 — L'échec, les cases de fuite, l'acculé

> Dérivée de [EPIC-01 — Le noyau géométrique](../planning-artifacts/EPIC-01-noyau-geometrique.md).
> Décisions applicables : [PRD](../Docs/PRD.md) §4.1 (le contrôle), **§4.2 (case fermée)**, §4.3 (échec), **§4.4 (acculé)** · [architecture](../Docs/architecture.md) ADR-15 (l'ordre de calcul).
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — le 2026-09-12, sur accord de l'utilisateur

> **Elle avait été rouverte.** Passée DONE le 2026-09-11 en invoquant « sa relecture étant close », elle est revenue en arrière le même jour : une **seconde relecture** a montré que deux de ses critères de fin ne tenaient plus — la correction du défaut bloquant avait rendu une ligne du code morte, et casser cette ligne ne faisait plus rien tomber. Les 25 défauts des deux relectures sont traités, les quatre critères rejoués un par un, et **c'est l'utilisateur qui la referme**, comme il se doit.

## Objectif

Trois questions, et le plateau seul suffit à y répondre.

| La question | Ce que ça veut dire |
|---|---|
| **Le héros est-il en échec ?** | une unité adverse contrôle la case où il se tient |
| **Où peut-il aller ?** | la liste de ses cases de fuite |
| **Est-il acculé ?** | plus aucune case de fuite, **et pas** en échec — il perd au coup suivant |

## Ce qu'on ne fait pas ici, et il faut le dire tout de suite

**On ne dit pas « mat ».** Dire à quelqu'un qu'il est mat demande d'essayer, un par un, tous les coups qu'il pourrait jouer à son tour : déplacer son héros, déplacer ou faire attaquer chacune de ses unités, jouer son pouvoir de classe s'il peut le payer, jouer chaque carte de sa main. Pour ça il faut le tour et les cartes, qui n'existent pas encore (Epic 2 et 3).

Cette story livre **la première chose qu'on essaiera** : déplacer le héros. C'est déjà l'essentiel.

## Ce qu'est une case de fuite, exactement

Le PRD §4.2 donne la règle. Une case voisine du héros est **fermée** si elle est :

- **hors du plateau**, ou
- **occupée par une unité — amie ou ennemie**, ou
- **barrée par le terrain pour son camp** — une forteresse adverse, ou
- **contrôlée par une unité ennemie**.

Une case de fuite, c'est une case voisine qui n'est fermée par aucun des quatre.

> **La troisième cause a été ajoutée le 2026-09-11, après ce que le relecteur a trouvé de bloquant.** La story ne l'avait pas : elle recopiait le PRD §4.2, qui ne l'avait pas non plus. Résultat, `escapesOf` annonçait comme cases de fuite des cases où `moveUnit` refusait ensuite de poser le héros — le moteur se contredisait sur la condition de victoire. Le PRD §4.2 et l'ADR-15 portent la règle complète : **là où le sol barre le camp d'une unité, cette unité ne se pose pas, ne se déplace pas, et ne fuit pas.**

**Trois choses que ça implique, et qui surprennent :**

**Ses propres unités l'enferment.** C'est voulu : *« ta propre garde peut devenir ton cercueil »* (§4.2). Le mat du couloir des échecs existe donc ici.

**Une case occupée par un ennemi n'est pas une case de fuite.** Fuir, c'est aller sur une case **libre**.

Tuer cette unité et prendre sa place est **un autre coup**, que le héros ne peut faire **qu'à son propre tour** et en dépensant une activation. Le §4.3 le range parmi les façons de résoudre un échec, pas parmi les cases de fuite.

**Occupée et contrôlée sont deux choses.** C'est la distinction des échecs :

| La case voisine du héros est… | Exemple aux échecs | Fuite ? |
|---|---|---|
| **occupée** par une unité **amie** | le roi ne se met pas sur sa propre tour | **non** |
| **occupée** par une unité **ennemie** | — *(la prise est un autre coup)* | **non** |
| **contrôlée à distance** par une unité **amie** | le roi va sur une case que sa tour défend | **oui** |
| **contrôlée à distance** par une unité **ennemie** | le roi ne se met pas en échec | **non** |

**Il n'existe pas de pièce « défendue ».** Aux échecs, un pion qui couvre une case interdit au roi d'y prendre. Ici la question ne se pose pas : une case occupée est fermée de toute façon. Une carte pourra un jour créer une protection de ce genre — et elle portera sur la **capture**, pas sur la case de fuite, donc elle se branchera à l'Epic 2 sans reprendre cette story.

## Le piège : ce sont deux plateaux, pas un

Pour répondre aux deux questions, on ne regarde **pas le même plateau**.

| La question | Sur quel plateau |
|---|---|
| **Le héros est-il en échec ?** | le plateau **tel qu'il est** — le rayon qui le vise s'arrête sur lui, donc sa case est bien contrôlée |
| **Cette case de fuite est-elle contrôlée ?** | le plateau **sans le héros** |

C'est la règle du §4.2, celle des échecs : *le héros ne se cache pas derrière lui-même.* S'il restait sur le plateau, il bloquerait le rayon qui le vise, et la case **derrière lui** paraîtrait sûre.

```
 6   .  .  ×      h6 est contrôlée : le rayon traverse la case du héros
 5   .  .  ♚  ←   échec
 4   .  .  ×
 3   .  .  A      l'archer, orienté au nord
```

**Calculer le contrôle adverse une seule fois et s'en servir pour les deux est le bug silencieux de cette story.** Tout marcherait, sauf la case derrière le héros — et c'est précisément celle par laquelle il s'échappe.

**Et une seule fois suffit pour toutes les cases de fuite.** Le plateau sans le héros est le même quelle que soit la case examinée : on le construit une fois, on calcule le contrôle adverse une fois, on teste les huit voisines dessus.

## Ce qu'on construit

`packages/engine/src/board/check.ts`

```ts
/** Tout ce que ce camp contrôle, sur ce plateau. */
controlOfSide(side: Side, board: Board): SquareSet;

/** La case du héros est-elle contrôlée par le camp d'en face ? */
isInCheck(hero: Unit, board: Board): boolean;

/** Les cases voisines où le héros peut aller. */
escapesOf(hero: Unit, board: Board): SquareSet;

/** Plus une seule case de fuite, et pas en échec. */
isCornered(hero: Unit, board: Board): boolean;
```

**Le héros est passé en argument**, il n'est pas marqué sur le plateau. Une unité ne porte aujourd'hui qu'un identifiant, un camp, une case et sa portée ; lui ajouter « je suis le héros » ne servirait qu'ici, alors que l'appelant sait toujours de qui il parle. *(Le jour où le tour de jeu en aura besoin — Epic 2 — ce sera sa décision, pas celle de la géométrie.)*

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Deux plateaux, jamais un** | L'échec se lit sur le plateau tel quel, les cases de fuite sur le plateau sans le héros (§4.2). C'est le piège de la story |
| **Rien n'est mis en cache** | Même raison qu'en 1.7 : on essaiera un par un tous les coups possibles, ce qui déplace des unités des milliers de fois, et chaque déplacement change ce que les unités tiennent (ADR-15) |
| **Le contrôle adverse est calculé une fois par appel**, pas une fois par case voisine | Le plateau sans le héros ne dépend pas de la case examinée. Huit calculs identiques seraient huit fois le même |
| **Acculé = aucune case de fuite ET pas en échec** | Le PRD §4.4 est explicite : c'est l'état à signaler *avant* le mat, celui qu'on installe en silence puis qu'on referme |
| **Une case occupée par un ennemi est fermée** | Fuir et tuer sont deux coups différents (§4.2, §4.3) |
| **Une case de fuite est une case où le plateau accepterait vraiment le héros** *(ajouté le 2026-09-11, après la relecture)* | `escapesOf` soustrait `blocksMovement(side)` en plus de `occupied()`. Un test vérifie la promesse case par case : chaque case de fuite rendue est repassée à `withUnit`, qui doit l'accepter |
| **Le héros est un argument, pas une propriété du plateau** | Rien ici n'a besoin de savoir lequel est le héros à part l'appelant |

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **le contrôle d'un camp** | c'est bien la réunion de ce que tiennent ses unités · une unité sans portée n'y ajoute rien · le camp d'en face n'y est pas |
| **l'échec** | un archer qui atteint le héros → échec · un obstacle sur la ligne → plus d'échec · une unité **amie** qui contrôle la case du héros → **pas** d'échec |
| **les cases de fuite d'un héros au centre** | 8 cases sur un plateau vide |
| **au bord** | 5 · **dans un coin** | 3 |
| **ses propres unités l'enferment** | une unité amie voisine retire une case de fuite |
| **une unité ennemie voisine aussi** | elle occupe la case : ce n'est pas une case de fuite |
| **une case contrôlée par un ami reste une case de fuite** | un archer ami qui contrôle h4 n'interdit pas à son héros d'y aller |
| **la case derrière le héros** | le mat du §4.5 : sans retirer le héros, h6 paraît libre ; en le retirant, elle est contrôlée. **Deux résultats différents sur la même position** |
| **le terrain compte** | une colline sous un tireur adverse ferme une case de fuite de plus · une forteresse ne coupe pas son rayon |
| **le terrain qui barre ferme la case de fuite** | un héros muré en a1 est **acculé** · une forteresse adverse voisine ferme la case, **la sienne non** · un sol qui ne fait que coûter ou cacher la laisse ouverte |
| **acculé** | la position du §4.4 — trois mêlées en f5, g3 et g7 → **cinq cases de fuite fermées, pas d'échec** |
| **acculé n'est pas l'échec** | la même position avec l'archer en h2 → en échec, donc **pas** acculé |
| **ni l'un ni l'autre** | un héros au milieu d'un plateau vide |
| **les refus** | un héros dont la case n'est pas sur le plateau · une unité qui n'est pas sur le plateau qu'on interroge |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Calculer les cases de fuite sans retirer le héros fait tomber la suite** — c'est le critère qui prouve que le piège est traité.
- **Oublier que les unités amies ferment les cases fait tomber la suite.**
- **Traiter une case occupée par un ennemi comme une case de fuite fait tomber la suite.**
- **Oublier le terrain qui barre la route au héros fait tomber la suite.**
- `npm run show-board escapes <case> "<position>"` dessine la position du §4.4.
- `Docs/commandes.md` documente le nouvel affichage, **et la règle qu'il énonce a bien ses quatre causes**.

> **Ce que ces critères désignent, depuis le 2026-09-11.** `escapesOf` ne pose plus qu'**une seule** soustraction pour les trois premières : `blocksMovement(side)`, qui contient déjà les unités *(il est construit à partir de `occupied()`, voir `board.ts`, `movementMasks`)*. Retirer `occupied()` en plus ne retirait rien — la ligne était morte, et les deux critères du milieu passaient au vert quoi qu'on casse. Le lien est maintenant écrit et tenu par un test nommé dans `board.test.ts`, et les quatre critères ci-dessus ont été rejoués : **rouge à chaque fois**.

## Ce qui n'est pas dedans

- **Le mat** — c'est essayer tous les coups du défenseur, donc le tour (Epic 2) et les cartes (Epic 3).
- **Les deux moments** du §4.3 — preuve à la fin du tour de l'attaquant, sanction à la fin de celui du défenseur. Il n'y a pas de tour ici.
- **La capture** — tuer une unité voisine et prendre sa place est un coup, pas une case de fuite.
- **Le trait du Guerrier** — il peut, lui, terminer son déplacement sur une case contrôlée. C'est un crochet de classe, Epic 2.
- **Les pouvoirs réactifs** — le râle d'agonie, l'effet qui sauve le héros in extremis. Ce sont des mécaniques de cartes, elles existeront, et **elles ne sont pas du ressort de cette story ni de ce moteur pour l'instant**.
- **La pièce « défendue »** — à concevoir, et ça portera sur la capture, pas sur la case de fuite.

## Les arbitrages, tranchés le 2026-09-11

1. **Occupée et contrôlée sont deux choses** — ✅ le tableau ci-dessus, qui suit les échecs à la lettre.
2. **Les pouvoirs réactifs sont hors de cette story et du moteur** pour l'instant — ✅.
3. **La pièce « défendue »** viendra par une carte et portera sur la capture — ✅.

4. **`controlOfSide(side, board)`** comme nom, à côté de `controlOf(unit, board)` — ✅ retenu.
5. **L'affichage s'appelle `escapes`** et marque la case du héros d'un `⊙` — ✅ retenu.
