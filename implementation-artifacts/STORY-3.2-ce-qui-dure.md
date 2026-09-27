# STORY 3.2 — Ce qui dure

*Epic : [EPIC-03 — Les cartes](../planning-artifacts/EPIC-03-cartes.md) — la deuxième.*
*Dépend de : la 3.1 *(les choix et les effets d'une carte)*. Décisions : ADR-04, ADR-05, ADR-11, ADR-15.*
*Écrite le 2026-09-26, après l'étude [`etude-effets-qui-durent.md`](../planning-artifacts/etude-effets-qui-durent.md).*

## Statut : ✅ **DONE** — relue et acceptée le 2026-09-27, tous les défauts traités

## Ce qu'elle fait, en une phrase

Donner au moteur **un changement qui tient pendant un moment puis s'en va** — et six cartes se jouent avec ça, dont trois sans rien stocker du tout.

## Un exemple, pour fixer les idées

**Œil du chasseur** (`hunters-eye`, 2 cristaux) : *« Jusqu'à la fin du tour, un de tes tireurs gagne +2 de portée. »*

```json
{ "id": "hunters-eye", "cost": { "generic": 2 },
  "spell": {
    "choices": [{ "what": "unit", "whose": "friend" }],
    "effects": [{ "does": "hold", "change": { "does": "range", "by": 2 }, "on": 0, "turns": 1 }]
  } }
```

Tu la joues sur ton archer : il tire deux cases plus loin. Il contrôle donc deux cases de plus — et **c'est ce qui peut mater**, parce que le bonus ne tombe qu'**après** la lecture du mat *(ta décision du 26)*. Au tour suivant, il est parti.

Rien n'est écrit sur l'archer. Le moteur retient une ligne — *« portée +2, sur cette unité, jusqu'à la fin du tour 7 »* — et la lit quand on lui demande ce que l'archer atteint.

## Les six cartes, et les trois façons dont elles tiennent

L'étude a montré que les onze cartes qui attendaient ne forment pas un sujet mais quatre. **Cette story en prend trois**, et six cartes avec :

| Comment ça tient | Les cartes | Ce que ça coûte |
|---|---|---|
| **Un changement daté** — il a une fin | **Œil du chasseur** *(+2 de portée)* · **Dissipation** *(une unité ennemie ne contrôle plus rien)* · **Chaînes de givre** *(une unité ennemie ne peut pas agir)* · **Mur de force** *(le sol muré s'en va au bout de deux prises de main)* | le vrai travail de la story |
| **Rien du tout** — ça se lit sur la position | **Banneret** *(+1 déplacement aux amis voisins)* | quelques lignes |
| **Un fait daté** — comme la nulle par inaction | **Fou du Roi** *(+1 cristal si le héros n'a pas bougé)* | quelques lignes |

**Les cinq autres restent dehors**, et chacune est un sujet à elle : le **Confesseur**, le **Chambellan** et le **Héraut** demandent une huitième action *(« utiliser le pouvoir d'une pièce »)* ; le **Piège** demande la troisième couche du plateau ; l'**Escorte** demande ses trois règles de déplacement, que tu as déjà tranchées mais qui touchent le pas du héros.

## Ce qu'on construit

### Le mot : `modifier`

**Un modificateur** — c'est le mot que l'ADR-15 emploie déjà, deux fois, en français. Le glossaire interdit les synonymes, donc pas d'autre mot.

**Mais le nom est partagé avec Duelyst, pas la conception.** Leur `Modifier` a 88 champs, il est vivant, il s'abonne à des événements. Le nôtre est **une valeur dans une liste**, avec trois champs :

```ts
// packages/engine/src/match/modifier.ts — nouveau

/** Ce qu'un modificateur change tant qu'il tient — une donnée, jamais du code (ADR-05). */
export type Change =
  | { does: typeof RANGE; by: number }      // Œil du chasseur
  | { does: typeof CONTROLS_NOTHING }       // Dissipation
  | { does: typeof CANNOT_ACT }             // Chaînes de givre
  | { does: typeof UNGROUND };              // Mur de force : le terrain s'en va

/** Sur quoi il est écrit. */
export type On = { unit: string } | { square: Square } | { side: Side };

export type Modifier = {
  change: Change;
  on: On;
  /** Le tour à la fin duquel il meurt — **une date, jamais un décompte**. */
  until: number;
};
```

**Une date, jamais un décompte**, et l'étude en donne la preuve : chez Duelyst, `modifierStunned` déclare deux tours puis corrige son compte **deux fois** selon qui joue. Un fait daté ne se corrige pas — c'est déjà ce que fait `lastAttackTurn` pour la nulle par inaction.

**Où ça vit : une liste sur la partie**, `match.modifiers`, à côté de `cards` et de `rules`. Pas sur l'unité *(un modificateur peut porter sur une case ou sur un camp, et `Board` ne connaît pas les tours)*, pas sur le camp *(la cible est souvent l'unité adverse)*.

### Le mot de plus sur une carte : `hold`

Un neuvième effet, à côté des huit de la 3.1 :

```ts
| { does: typeof HOLD; change: Change; on: number; turns: number }
```

`on` est le numéro d'un choix, comme partout. **`turns` compte les prises de main, celle en cours comprise** : `1` = jusqu'à la fin de ce tour-ci, `2` = ce tour-ci et celui d'en face *(ta décision du 26 sur le Mur de force)*. Le moteur en fait une date.

### Le plateau en vigueur

**C'est l'obstacle réel de cette story.** Un +2 de portée change le contrôle, et le contrôle fait le mat. Or **toutes** les fonctions qui calculent le contrôle reçoivent un `Board`, pas un `Match` : `controlOf`, `controlOfSide`, `isInCheck`, `escapesOf`, `coveredFrom`. Elles appartiennent à l'Epic 1, terminée, couverte à 100 %.

**La solution : un plateau dérivé, calculé à la demande.**

```ts
/**
 * Le plateau tel qu'il compte maintenant : les unités avec leurs caractéristiques
 * effectives — imprimé + terrain + auras + modificateurs (ADR-15, dans cet ordre).
 * Une valeur calculée, jamais rangée sur la partie.
 */
export function boardInForce(match: Match): Board;
```

Tout ce qui est en aval **garde sa signature**. `endOfTurn` lit le mat sur `boardInForce(match)` ; `squaresFor` le reçoit dans son `Aiming` ; `activation.ts` aussi. Le pliage se fait **à un seul endroit**.

**Le danger, et il est réel** : deux plateaux circulent, et quelqu'un finira par déplacer une unité sur le plateau dérivé et le ranger sur la partie — les valeurs imprimées seraient perdues. Trois garde-fous : le nom le dit *(« en vigueur »)*, il n'est **jamais** rangé sur un `Match`, et un test le vérifie.

### Le balayage : quand un modificateur meurt

**Dans `play`, cas `endTurn`, après `endOfTurn` et avant le début du tour suivant.** L'ordre compte, et il vient de ta décision : le mat est lu **d'abord**, les modificateurs expirent **ensuite** — sinon l'Œil du chasseur ne pourrait jamais mater.

Un événement le dit : `modifierExpired { change, on }`.

### Ce qui ne se stocke pas

**L'aura du Banneret se lit à la volée**, exactement comme `effectiveCoverage` lit déjà le terrain sous une unité : `effectiveSpeed(unit, board)` = ce que la carte imprime, plus ce que les amis voisins donnent.

Ça règle tout seul ce qui coûte cher aux trois moteurs lus : le Banneret meurt, le bonus disparaît, **personne n'a rien à retirer** ; il marche, ses voisins changent, la réponse change ; deux Bannerets côte à côte, les deux bonus s'ajoutent.

**Une règle à poser :** une aura se lit sur les valeurs **imprimées** des voisins, jamais sur leurs valeurs effectives. Sinon deux auras se nourriraient l'une l'autre. Aucune de nos cartes ne le demande.

### Le fait daté du Fou du Roi

*« +1 cristal à chaque tour où le héros ne s'est pas déplacé. »* Un champ sur le camp — **`heroMovedOn`**, la **prise de main** où son héros a marché pour la dernière fois — lu au début du tour, là où les cristaux reviennent. Comme `lastAttackTurn`, rien ne se remet à zéro.

> **Le champ s'appelle `heroMovedOn`, pas `heroMovedTurn` — corrigé le 2026-09-27, à l'implémentation.** Il porte une prise de main, pas un tour, et un tour ne marcherait pas : « il a marché au tour d'avant » s'écrirait `heroMovedTurn === turn - 1`, et au tour 1 ça vaut `0`, qui est justement la valeur de « il n'a jamais marché ». Les deux se confondraient. Compté en prises de main, « la mienne d'avant » vaut `handOversTaken - 2`, soit `-1` au premier tour : jamais `0`, donc jamais de confusion.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **`modifier`, et pas un mot neuf** | L'ADR-15 l'emploie déjà. Le glossaire interdit les synonymes |
| **Une date, pas un décompte** | Un décompte demande de savoir qui joue, et se corrige deux fois chez Duelyst |
| **Une liste sur la partie** | Un modificateur porte sur une unité, une case **ou** un camp ; seule la partie les tient tous |
| **Un plateau dérivé, pas une signature changée** | L'Epic 1 est terminée et couverte à 100 % ; et `control.ts` interdit déjà d'écrire quoi que ce soit sur une unité |
| **L'aura ne se stocke pas** | La lire coûte quelques centaines d'opérations sur des entiers ; la maintenir coûte des centaines de lignes et une classe de bugs |
| **Le balayage après la lecture du mat** | Ta décision du 26 : sinon un +2 de portée ne pourrait jamais mater |
| **`turns` compte les prises de main** | Ta décision du 26 sur le Mur de force : « 2 tours » = mon tour et celui d'en face |

## Le piège de cette story

**Le plateau dérivé rangé par erreur.** Si quelqu'un écrit `{ ...match, board: boardInForce(match) }`, les portées imprimées deviennent les portées effectives, et le +2 de l'Œil du chasseur ne partira jamais. Un test doit le dire : après expiration, l'archer retrouve **sa** portée.

**L'ordre du pliage.** ADR-15 le fixe : imprimé, puis terrain, puis auras, puis modificateurs. Un archer sur une colline avec l'Œil du chasseur a 4 + 1 + 2. Et le plafond du PRD §4.1 *(portée maximale)* ne s'applique **pas** ici : il porte sur ce qu'une carte imprime, vérifié à l'installation.

**`CANNOT_ACT` et le mat.** Une unité gelée ne peut pas agir — mais **contrôle toujours**, comme une créature inerte. Sinon les Chaînes de givre deviendraient une carte de mat, et ce n'est pas ce que la carte dit.

**Le Mur de force s'en va, et le terrain avec.** `UNGROUND` retire un terrain à la date dite. C'est le seul modificateur qui touche une **case** et non une unité.

**Une unité qui meurt avec son modificateur dessus.** Rien ne le retire, et la liste garde une ligne morte jusqu'au balayage — à dire dans un test, comme la mise de côté de la 2.9 l'a appris.

> ⚠️ **Ce piège était mal écrit, et corrigé le 2026-09-27 à la relecture.** Il affirmait : *« plus d'unité, plus personne à qui appliquer le changement »*. **C'est faux** : le nom d'une unité invoquée se calcule en comptant celles qui sont **sur le plateau**, donc après la mort d'`archer-1` la suivante s'appelle **aussi** `archer-1` — et la ligne laissée par l'Œil du chasseur lui retombe dessus. Un archer neuf tirait quatre cases au lieu de deux. **Corrigé à la cause** : un nom porté par un modificateur est pris, exactement comme un nom porté sur le plateau *(`freshId`, `spell.ts`)*.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **les mots retenus** | `CHANGES` en clair, et chacun employé par une carte du test |
| **la date, pas le décompte** | `turns: 1` posé au tour 7 meurt à la fin du tour 7 ; `turns: 2` survit au tour d'en face et meurt au retour |
| **l'Œil du chasseur mate** | un archer à qui il manque deux cases : la carte jouée, le mat est prononcé **ce tour-là** ; et le bonus est parti au tour suivant |
| **le plateau dérivé ne se range pas** | après expiration, l'unité a retrouvé sa portée imprimée — la preuve que rien n'a été écrit sur elle |
| **l'ordre du pliage** | un archer sur une colline avec l'Œil du chasseur : 4 + 1 + 2 |
| **Dissipation** | l'unité visée ne contrôle plus rien, et le héros adverse peut marcher là où elle tenait ; au tour suivant, elle tient de nouveau |
| **Chaînes de givre** | l'unité ne peut ni marcher ni frapper — un refus — **mais elle contrôle toujours** |
| **Mur de force** | le sol muré est là deux prises de main, puis il s'en va, et le rayon repasse |
| **le Banneret** | +1 déplacement aux amis voisins, additif à deux Bannerets, parti quand il meurt, changé quand il marche — **et rien dans `match.modifiers`** |
| **le Fou du Roi** | un cristal de plus le tour où le héros n'a pas bougé, pas l'autre — **ni** celui où il a été poussé, téléporté ou échangé *(tranché le 2026-09-27)* |
| **le héros gelé** | en échec et retenu par les Chaînes de givre, il est **mat** *(tranché le 2026-09-27)* |
| **le mur sur une colline** | la colline est de nouveau là quand le mur s'en va *(tranché le 2026-09-27)* |
| **un nom réutilisé** | une unité invoquée après la mort d'une autre n'hérite pas de son modificateur |
| **l'affichage** | ce qui tient, dans `renderMatch` ; `modifierExpired` en une phrase |
| **le gain de cristaux** | deux cristaux le tour où le héros n'a pas bougé, **une** couleur pour les deux, et le plafond qui borne le gain |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Balayer avant la lecture du mat fait tomber la suite.**
- **Écrire le bonus sur l'unité du plateau fait tomber la suite.**
- **Lire une aura sur les valeurs effectives des voisins fait tomber la suite.**
- **Un décompte à la place d'une date fait tomber la suite.**
- Le glossaire connaît `modifier`, `aura`, `boardInForce`, `hold`, `heroMovedTurn` ; `Docs/commandes.md` montre une carte qui dure.

## Ce qui n'est pas dedans

- **Le Confesseur, le Chambellan, le Héraut** — une huitième action, `useAbility` : leur propre story.
- **Le Piège** — la troisième couche du plateau : sa propre story.
- **L'Escorte** — ses règles sont tranchées, son code touche le pas du héros : sa propre story.
- **Un effet constaté à un instant** *(« quand une unité meurt, sa voisine gagne… »)* — aucune des six cartes ne le demande, et une aura recalculée ne peut pas le faire.

## À trancher

**Rien.** Les cinq questions de l'étude sont tranchées *(le 2026-09-26)* : l'Œil du chasseur compte dans le mat de son tour · « 2 tours » = deux prises de main · les trois cartes de cour sortent · le Piège est visible pour l'instant · l'Escorte suit le héros gratuitement, jamais une téléportation. Et le mot `modifier` est celui de l'ADR-15.
