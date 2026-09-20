# STORY 2.5 — Les crochets de classe

*Epic : [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md)*
*Dépend de : 2.3 (`move`, `escapesOf`) · 2.4 (`setup`, le héros posé) · 1.8 (`escapesOf`)*
*Écrite le 2026-09-20.*

## Statut : ✅ **DONE** — le 2026-09-20, sa relecture étant close

## Ce qu'elle fait, en une phrase

Le héros porte sa **classe**, et la classe change **ce qu'il peut faire de ses pas** — sans un seul `if (classe === …)` dans le moteur : chaque classe est un jeu de **crochets** que le déplacement et les cases de fuite lisent.

## Ce que le PRD et les ADR disent

- **Le moteur ne contient pas les règles de classe en dur : il expose des crochets qu'un objet de règles implémente** — *le héros peut-il terminer son déplacement sur une case contrôlée ? peut-il aller sur la case d'un allié ?* Chaque classe est un jeu de crochets *(ADR-04, le modèle des variantes de scalachess)*.
- **Voleur — contourner.** *« Il échange sa case avec une unité amie adjacente. Ses propres troupes ne le mettent donc jamais en cage : seules les cases contrôlées l'enferment. »* Une case contrôlée lui reste inaccessible, même occupée par un ami ; on n'échange pas avec un ennemi *(§5.1, §5.2)*.
- **Guerrier — tenir.** *« Le seul héros autorisé à traverser une case contrôlée et à y terminer son déplacement. Il ne traverse jamais une case où quelqu'un se tient. Il ne fuit pas, il charge : il entre volontairement en échec »* — et doit le résoudre dans la foulée, sinon il meurt en fin de tour. *« Il n'est pas immatable, il est plus cher à mater. »* Trait secondaire : immunisé au déplacement forcé *(§5.1)*.
- **Mage** — déplacement ordinaire ; il traverse **ses propres murs** *(le mur de force, une carte — Epic 3)*. **Chasseur** — trait **à revoir** depuis le 2026-09-19. **Prêtre**, **Druide** — leurs traits ne touchent pas le déplacement : ils viendront avec la mort d'une unité et l'invocation.
- **Le critère de fin de l'Epic 2** : la position du §5.2 — héros en h5, ses gardes en g5 et h6, l'ennemi en h1, f6 et f3 — est **un mat pour tout héros, et pas pour le Voleur**, à qui il reste h6.

## Un exemple, pour fixer les idées

La position du PRD §5.2, le héros du haut en h5 :

```
    a  b  c  d  e  f  g  h
 6  .  .  .  .  .  M  ×  g     g = garde amie · M = mêlée ennemie · × = contrôlée
 5  .  .  .  .  .  .  g  ♚     <- échec, par l'archer en h1
 4  .  .  .  .  .  .  ×  ×
 3  .  .  .  .  .  M  .  .
 1  .  .  .  .  .  .  .  A
```

- **Un héros sans classe, un Mage, un Chasseur, un Guerrier** : g4, g6, h4 sont contrôlées, g5 et h6 sont prises par ses gardes. **Aucune case de fuite, en échec : mat.**
- **Un Voleur** : h6 est prise par un ami et **n'est pas contrôlée** — il échange avec sa garde. **Une case de fuite : pas mat.** g5 est prise par un ami mais contrôlée par f6 : pas d'échange possible.
- Le camp du bas ajoute une mêlée en **g7**, qui contrôle h6 : **le Voleur est mat aussi.** *« Mater un voleur coûte une unité de plus. »*

Et à son tour, en phase libre :

- Le Voleur joue `move h5 → h6` : lui et sa garde **échangent** — un événement `swapped`, une activation, la garde n'a pas dépensé la sienne.
- Le Guerrier joue `move h5 → h4`, une case contrôlée par l'archer : **accepté** — il charge, il est toujours en échec, c'est à lui de le résoudre avec sa seconde activation. Tout autre héros reçoit `squareIsControlled`.

## Ce qu'on construit

**La classe s'écrit sur le héros.** Dans la notation, la marque devient `hero` ou `hero:<classe>` : `h5:king@upper/hero:thief`. Sur l'unité, `heroClass?: HeroClassId`. Un héros sans classe écrite est le héros de base, sans trait — tout ce qui existe continue de marcher.

**Le dossier `classes`** — `packages/engine/src/classes/`, à côté de `board`, `cards`, `match` :

```ts
export const HERO_CLASSES = ['warrior', 'mage', 'hunter', 'thief', 'priest', 'druid'] as const;

export type Hooks = {
  /** The hero may end his move on a square the enemy controls — the Warrior's charge. */
  readonly endsOnControlled: boolean;
  /** The hero may step onto a friend's square: the two swap — the Thief. */
  readonly swapsWithFriend: boolean;
};

export const NO_HOOKS: Hooks = { endsOnControlled: false, swapsWithFriend: false };
export const HOOKS_OF: Readonly<Record<HeroClassId, Hooks>> = {
  warrior: { ...NO_HOOKS, endsOnControlled: true },
  thief: { ...NO_HOOKS, swapsWithFriend: true },
  mage: NO_HOOKS, hunter: NO_HOOKS, priest: NO_HOOKS, druid: NO_HOOKS,
};
export function hooksOf(hero: { heroClass?: HeroClassId }): Hooks;   // NO_HOOKS without a class — and classes/ imports nothing, pas même Unit
```

Deux crochets aujourd'hui, parce que deux traits touchent le pas du héros. Les autres viendront avec ce qu'ils touchent : le mur de force du Mage *(Epic 3 — « traverse ses propres murs »)*, la poussée du Chasseur et l'immunité du Guerrier *(Epic 3 — `push-back`)*, la case consacrée du Prêtre *(la mort d'une unité)*, la pousse du Druide *(l'invocation)*.

**Ce que les crochets changent, et où :**

| Crochet | `escapesOf` — les cases de fuite, donc le mat | `move` — le pas du héros |
|---|---|---|
| `swapsWithFriend` | une case voisine **prise par un ami et non contrôlée** est une case de fuite | y aller **échange** les deux : le héros arrive, l'ami prend la case quittée. Événement `swapped { side, id, with, from, to }` ; une activation ; `movedThisTurn` retient le héros, pas l'ami |
| `endsOnControlled` | **rien** — voir la décision ci-dessous | une case voisine libre et contrôlée est acceptée ; l'échec reste |

`escapesOf(hero, board)` garde sa signature : il lit `hooksOf(hero)`. `isCornered` suit. Les dix positions de mat de la 1.9 restent vraies pour un héros sans classe.

**`setup`** reçoit la classe avec le héros — `hero: { id, square, heroClass? }` — et la pose sur l'unité. L'affichage `setup` l'écrit `hero:d1:thief`.

**Pas de `if` sur une classe dans le moteur.** Un test lit les sources de `board/` et de `match/` et refuse d'y trouver le nom d'une classe : les noms n'existent que dans `classes/`, et le moteur ne lit que des crochets.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **La classe est sur le héros, pas sur le camp** | *« Joueur A — Chasseur »* : le héros **est** sa classe. Écrite dans la notation, elle voyage avec toute position : `escapes`, `play`, `setup`, les tests de la 1.9 — sans changer une signature |
| **Le crochet du Guerrier ne touche pas les cases de fuite** | Le PRD §5.2 dit *« mat pour n'importe quel autre héros »*, Guerrier compris, et §5.1 *« il n'est pas immatable »*. Une case contrôlée n'est pas une case **de fuite** : il y est toujours en échec. Son trait est un **tempo** — charger pour tuer l'attaquant avec la seconde activation —, il se joue à son tour, dans `move`. **L'ADR-11 dit le contraire** *(« crochets sur `escapesOf` : le Voleur et le Guerrier »)* : c'est l'ADR qui est à corriger, dans le même commit |
| **L'échange est un événement à lui, `swapped`** | Deux `moved` diraient que la garde a marché ; elle a été déplacée. Un mot pour une notion |
| **L'ami déplacé n'a pas dépensé son déplacement** | Le trait est celui du héros ; la garde subit. Elle peut encore bouger ce tour — et si elle a déjà marché, l'échange reste permis : elle ne marche pas, elle est déplacée *(précisé à la relecture)* |
| **L'échange paie la case comme tout pas** | La règle de la case chère (2.3) : entrer dans un marais coûte deux activations au héros, qu'un ami s'y tienne ou non. Aucune règle nouvelle — précisé et testé à la relecture |
| **L'ami doit être voisin, et ce n'est pas soi-même** | §5.2 : *« une unité amie adjacente »*. Un ami à deux cases, ou sa propre case : `outOfReach`, comme pour tout le monde *(corrigé à la relecture : la première version répondait `squareIsControlled`)* |
| **Pas d'échange avec un ennemi, ni vers une case contrôlée** | §5.2, mot pour mot : *« on n'échange pas avec un ennemi »*, *« une case contrôlée lui reste inaccessible, même occupée par un ami »* |
| **Six classes dans la liste, deux avec des crochets** | Les six existent au glossaire et au PRD ; quatre n'ont pas encore de trait branchable. La liste complète évite de la rouvrir ; `NO_HOOKS` dit clairement « pas encore » |
| **Une carte de classe peut nommer une classe inconnue ? Non** | `hero:elf` est refusé à la lecture, comme une forme inconnue |

## Le piège de cette story

**Le Voleur sur une case contrôlée occupée par un ami.** g5 dans le §5.2 : un ami *et* contrôlée. Un moteur qui ajoute « les cases d'amis » aux cases de fuite **avant** de retirer le contrôle la compterait. Le test du §5.2 l'attrape — c'est pour ça qu'il a g5 et h6.

**Le Guerrier et `escapesOf`.** Si quelqu'un branche son crochet sur les cases de fuite, le §5.2 n'est plus un mat pour lui : le test le dit. C'est le test qui tient la décision.

**Le nom d'une classe dans `match/`.** Un `if (hero.heroClass === 'thief')` passerait tous les tests de comportement. Seul le test qui lit les sources l'attrape.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **la notation** | `hero:thief` se lit et se réécrit ; `hero` seul reste valable ; `hero:elf` refusé ; `hero:thief:x` refusé |
| **le §5.2, classe par classe** | sans classe, `warrior`, `mage`, `hunter` : aucune case de fuite, échec — mat ; `thief` : `['h6']` ; avec une mêlée en g7 : `thief` aussi à zéro |
| **la 1.9 ne bouge pas** | les dix positions donnent la même chose qu'avant pour un héros sans classe ; l'entrée du §5.2 dit maintenant la seconde moitié de la règle au lieu de l'annoncer |
| **l'échange** | `move h5 → h6` par un Voleur : le héros en h6, la garde en h5, `swapped`, `activationsSpent`, `movedThisTurn = [héros]` ; la garde peut encore bouger |
| **pas d'échange** | vers un ennemi : `outOfReach` *(comme pour tout le monde)* ; vers un ami sur une case contrôlée : `squareIsControlled` ; un Mage vers un ami : `outOfReach` |
| **la charge** | un Guerrier vers une case libre contrôlée : `moved` ; un Mage, un Voleur, un héros sans classe : `squareIsControlled` ; un Guerrier vers une case occupée : `outOfReach` |
| **`isCornered`** | le Voleur entouré de ses gardes n'est pas acculé ; un autre héros l'est |
| **les trois clauses du §5.2 sur `escapesOf`** | un ami voisin ouvre sa case ; un ami à deux cases, non ; un ennemi voisin, non ; un ami sur une case contrôlée, non |
| **`setup`** | `hero: { …, heroClass: 'thief' }` pose `/hero:thief` ; sans classe, `/hero` |
| **pas de `if`** | dans les sources de tout dossier sauf `classes/`, commentaires retirés : aucun nom de classe en minuscules ni en capitales, pas de `HOOKS_OF`, et rien d'importé de `classes/` hors `hooksOf`, `HERO_CLASSES`, `HeroClassId` · et `classes/` n'importe rien |
| **les listes** | `HERO_CLASSES`, `HOOKS_OF` écrits en clair ; `EVENTS` gagne `swapped` |
| **l'affichage** | `escapes h5 "…/hero:thief …"` montre h6 ; `play` joue l'échange ; `setup` lit `hero:d1:thief` ; les erreurs dans le tableau |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Le §5.2 : mat pour tout héros, pas pour le Voleur** — le critère de l'epic, écrit dans `mate-positions.test.ts`.
- **Brancher le crochet du Guerrier sur `escapesOf` fait tomber la suite.**
- **Compter les cases d'amis avant de retirer le contrôle fait tomber la suite.**
- **Écrire `'thief'` dans `move` ou `escapesOf` fait tomber la suite.**
- **Faire dépenser son déplacement à la garde échangée fait tomber la suite.**
- `Docs/commandes.md` documente `hero:<classe>` et l'exemple du §5.2 ; l'ADR-11 est corrigé.

## Ce qui n'est pas dedans

- **Le mur de force et le Mage qui le traverse** — la carte est l'Epic 3 ; le crochet viendra avec elle.
- **La poussée du Chasseur et l'immunité du Guerrier** — `push-back`, Epic 3.
- **Le trait du Chasseur** — à revoir, sans remplaçant.
- **Prêtre et Druide** — leurs traits touchent la mort et l'invocation, pas le pas.
- **Le mat prononcé** — c'est la 2.6 ; ici on prouve seulement ce que `escapesOf` répond.

## Ce qui reste à trancher

Rien de jeu : les deux traits sont écrits au PRD mot pour mot. Une seule lecture à confirmer, la décision sur le Guerrier — **son trait ne compte pas comme case de fuite** : il charge, il reste en échec, il n'est pas immatable *(§5.1)* mais la position du §5.2 le mate *(§5.2)*. Si tu confirmes, l'ADR-11 est corrigé dans cette story.
