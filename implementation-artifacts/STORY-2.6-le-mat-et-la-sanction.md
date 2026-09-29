# STORY 2.6 — Le mat, et la sanction en fin de tour

*Epic : [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md)*
*Dépend de : 2.3 (`endTurn`, `move`) · 2.5 (`escapesOf` lit la classe) · 1.8 (`isInCheck`, `escapesOf`, `isCornered`)*
*Écrite le 2026-09-20.*

## Statut : ✅ **DONE** — le 2026-09-21, sa relecture étant close

## Ce qu'elle fait, en une phrase

À la fin de chaque tour, le moteur **lit la position** et tranche : le camp qui finit son tour **en échec perd son héros** ; sinon, si le héros adverse est **en échec sans aucune case de fuite, c'est mat** ; et s'il n'a aucune case de fuite sans être en échec, il est **acculé**, et on le dit.

## Ce que le PRD dit — tout est acté

- **Les deux moments** *(§4.3)* :
  1. **Fin du tour de l'attaquant** — le moteur regarde **la position**. Le héros adverse est en échec et n'a aucune case de fuite : **mat, partie terminée, le défenseur ne joue pas.** Il ne bloque pas, ne tue pas, ne joue aucune carte : ce n'est pas son tour.
  2. **Fin du tour du défenseur** — s'il est **encore** en échec, **il meurt**. Il avait ses quatre manières de s'en sortir — fuir, bloquer, éliminer, neutraliser — et ne les a pas prises.
- **Rester sur place n'est jamais une échappatoire** : un héros en échec qui ne résout rien meurt à la fin de **son propre** tour, il ne voit même pas rejouer l'adversaire *(§4.3)*.
- **Le Guerrier charge** sur une case contrôlée à son tour ; *« l'échec se constate à la fin de son propre tour : il doit donc le résoudre dans la foulée, sinon il meurt »* *(§5.1)*.
- **Pas de pat, mais un état acculé** *(§4.4)* : toutes les cases voisines fermées, sa propre case ouverte — *« l'interface doit l'annoncer aussi fort qu'un échec »*. Une position perdante à un coup près, aucune règle de plus.
- **Ce qui termine une partie** *(§4.6)* : le mat, la mort du héros, l'abandon — et, depuis la 2.3, le héros frappé par le héros adverse voisin *(§5)*. Le §4.6 ne le dit pas encore : à écrire dans le même commit.
- **Ce que le moteur ne fait pas** *(ADR-11)* : essayer les coups du défenseur. Le mat se lit, il ne se cherche pas. Le seul jour où quelque chose s'en mêlera, ce sera un sort réactif — Epic 3.

## Un exemple, pour fixer les idées

Le tour 12 de la partie type *(PRD §11)*. Le héros de B, camp du haut, est en h5. A active sa mêlée en f5 — elle contrôle g4, g5, g6 — puis monte son archer en h2, qui tire vers le nord : h3, h4, **h5**, et h6 derrière le héros.

A joue `endTurn`. Le moteur lit la position : le héros de B est en échec, ses cinq cases de fuite sont fermées. **`checkmate`, `matchOver { winner: lower, because: checkmate }`.** Le tour ne passe pas à B : il ne joue pas.

Le même tour 12, l'archer une case plus loin, en h1 : il tire jusqu'en h5 mais **pas** h6. À `endTurn` de A : échec, une case de fuite — pas mat. Le tour passe, B est prévenu (`inCheck`, comme depuis la 2.2). B fuit en h6, ou tue l'archer, ou interpose — ou ne fait rien. S'il finit son tour toujours en échec : à son `endTurn`, **`heroDied`, `matchOver { winner: lower, because: heroDied }`.**

Et sans l'archer, avec trois mêlées en f5, g3 et g7 qui ferment g4, g5, g6, h4, h6 sans atteindre h5 : à `endTurn` de A, **`cornered`** pour B. Rien d'autre : la partie continue, B est prévenu qu'un seul tir le mate.

## Ce qu'on construit

**`endOfTurn(match, side) → Played`** — `packages/engine/src/match/end-of-turn.ts`, appelé par `play` sur `endTurn`, **avant** de passer la main. Dans cet ordre :

1. **La sanction** — le héros du camp qui finit son tour est-il en échec ? Oui : il **meurt** — retiré du plateau, `heroDied { side, square }`, `matchOver { winner: l'autre, because: heroDied }`. Fin.
2. **Le mat** — le héros adverse est-il en échec **et** sans case de fuite ? Oui : `checkmate { side: l'adverse }`, `matchOver { winner: celui qui finit, because: checkmate }`. Fin.
3. **Acculé** — le héros adverse n'a aucune case de fuite sans être en échec ? `cornered { side: l'adverse }`. La partie continue.

Si la partie est finie, `play` ne passe pas la main : pas de `turnBegan`, pas de début de tour. Les événements de `endTurn` deviennent `turnEnded`, puis ce que `endOfTurn` dit, puis — si rien ne finit — `turnBegan` et le début de tour de l'autre.

**Ce que ça ajoute :** `OUTCOMES` gagne `checkmate` *(`heroDied` existe depuis la 2.3)* · `EVENTS` gagne `checkmate`, `heroDied`, `cornered` · `renderMatch` écrit `over — lower wins by checkmate` · `renderEvents` met des mots sur les trois.

**Ce que ça lit :** `isInCheck`, `escapesOf`, `isCornered` — les trois questions de l'Epic 1, avec la classe du héros dedans depuis la 2.5. **Rien de nouveau n'est calculé.**

**L'affichage `play`** montre déjà tout : un `endTurn` qui mate écrit `upper is checkmated` puis `over — lower wins by checkmate`. L'exemple documenté devient le tour 12.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **La sanction vient avant le mat** | Le camp qui finit son tour a eu son tour entier pour se sortir de l'échec ; s'il ne l'a pas fait, c'est lui qui meurt — même si, à cet instant, l'adversaire est mat aussi. Le §4.3 : *« il ne voit même pas rejouer l'adversaire »* |
| **En échec à la fin de son tour, c'est la mort, d'où que vienne l'échec** | Le PRD dit *« si l'échec persiste »* et, pour le Guerrier, *« l'échec se constate à la fin de son propre tour »* : la charge tue si elle n'est pas résolue. Même règle si le joueur retire lui-même l'unité qui coupait un rayon : son héros finit le tour en échec, il meurt. Une seule question, posée une fois — pas d'histoire de « qui a ouvert la ligne » |
| **Le héros mort quitte le plateau** | Comme sous le coup du héros adverse (2.3) : la position finale se lit, et une partie finie n'a plus besoin de deux héros |
| **Le mat ne retire personne** | Le héros maté reste sur sa case : c'est la position qui parle, et l'écran la montre telle quelle |
| **Acculé se dit à la fin du tour de l'attaquant, une fois** | C'est le moment où l'on lit la position — le même que le mat. Au début du tour du défenseur, `inCheck` continue de se dire comme depuis la 2.2 ; on n'y ajoute rien |
| **La limite de tours et l'horloge sont la 2.7** | §4.4 : la réponse principale à la partie infinie est l'horloge, et à défaut un plafond de tours — *« critère exact à définir »*. Pas cette story |
| **Le sort réactif n'existe pas** | ADR-11 : ce sera la seule chose qui puisse défaire un mat, un jour. Le mat d'aujourd'hui se lit, point |

## Le piège de cette story

**Le mat se lit sur le plateau *sans* le héros — et c'est déjà fait.** `escapesOf` retire le héros pour calculer le contrôle ennemi (PRD §4.2, la case derrière lui). Cette story ne doit **rien recalculer** : appeler `isInCheck` et `escapesOf`, et c'est tout. Un moteur qui réécrirait ici « le héros est-il menacé » avec `controlOf` sur le plateau tel quel raterait la case derrière lui.

**L'ordre des deux moments.** Un test où **les deux** héros sont en échec à la fin du tour, et où c'est celui qui finit son tour qui meurt. Sans lui, échanger les deux lectures ne fait rien tomber.

**La partie finie ne passe pas la main.** Après un mat, `toPlay` ne change pas, aucun cristal n'est gagné, aucune carte piochée. Un test qui ne regarde que `over` laisserait passer un moteur qui déclare le mat *et* commence le tour suivant.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **le tour 12 du PRD §11** | mêlée en f5, archer en h2 tirant nord, héros de B en h5 : `endTurn` de A → `checkmate`, `matchOver { winner: lower, because: checkmate }`, `over` posé, `toPlay` inchangé, pas de `turnBegan`, tout est refusé ensuite |
| **une case de fuite reste** | l'archer en h1 : `endTurn` de A → pas de mat, le tour passe, `inCheck` au début du tour de B |
| **le §5.2, à la fin du tour** | mat pour tout héros ; pas mat pour le Voleur — `endOfTurn` lit la classe parce que `escapesOf` la lit |
| **la sanction** | B en échec ne fait rien et joue `endTurn` : `heroDied { side: upper }`, `matchOver { winner: lower, because: heroDied }`, le héros retiré du plateau |
| **la sanction, résolue** | B fuit en h6 puis `endTurn` : rien ; B tue l'archer puis `endTurn` : rien ; B interpose un minion sur la ligne : rien |
| **la sanction après une charge** | un Guerrier charge sur une case contrôlée et finit son tour : il meurt |
| **la sanction après avoir ouvert sa propre ligne** | B retire le minion qui coupait le rayon ; son héros finit le tour en échec : il meurt |
| **les deux moments, dans l'ordre** | les deux héros en échec à la fin du tour de A, B mat : c'est **A** qui meurt |
| **acculé** | trois mêlées en f5, g3, g7 : `endTurn` de A → `cornered { side: upper }`, la partie continue ; le même avec un tir sur h5 → mat, pas `cornered` |
| **rien à dire** | un `endTurn` ordinaire n'émet ni `checkmate`, ni `heroDied`, ni `cornered` — les événements de la 2.2 mot pour mot |
| **la partie finie** | après un mat : `consecrate`, `move`, `endTurn` → `matchIsOver` ; `resign` aussi |
| **les listes retenues** | `OUTCOMES` : `resignation`, `heroDied`, `checkmate` ; `EVENTS` gagne trois noms — en clair |
| **l'affichage** | `play` rejoue le tour 12 ; la phrase de chaque événement ; `renderMatch` d'une partie matée |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Le critère de l'epic** : *« un héros en échec qui a une issue et ne la prend pas meurt en fin de son tour ; un héros sans aucune issue est déclaré mat à la fin du tour adverse et ne joue pas »* — deux tests, mot pour mot.
- **Échanger l'ordre des deux moments fait tomber la suite.**
- **Lire l'échec adverse sans retirer le héros fait tomber la suite** *(la case derrière lui)*.
- **Passer la main après un mat fait tomber la suite.**
- **Oublier `cornered` fait tomber la suite.**
- `Docs/commandes.md` montre le tour 12 ; le PRD §4.6 dit le coup du héros adverse.

## Ce qui n'est pas dedans

- **La limite de tours, l'horloge, la victoire aux points** — 2.7.
- **Le sort réactif** — Epic 3.
- **Un affichage `escapes` qui dirait « MATE »** — il dit déjà *« in CHECK »* et montre qu'aucune case n'est ouverte ; prononcer le mat est l'affaire d'une partie, donc de `play`.

## Ce qui est tranché

**Le 2026-09-20, par l'utilisateur : en échec à la fin de son tour, le héros meurt d'où que vienne l'échec** — y compris quand c'est le joueur lui-même qui a ouvert la ligne en déplaçant son bloqueur, ou le Guerrier qui a chargé. C'est ce que le PRD disait déjà pour le Guerrier ; c'est écrit au §4.6 comme ACTÉ. Une seule question à la fin du tour, plus simple qu'une règle qui distinguerait les échecs subis des échecs provoqués.

**Et deux choses que la relecture a fait remonter, le 2026-09-21 :** le §11 du PRD racontait encore le tour 12 dans l'ancien modèle — B jouait, cherchait une interposition, mourait « échec non résolu » ; il dit maintenant ce que le moteur fait : mat à la fin du tour de A, B ne joue pas. Et `endOfTurn` n'est pas exposée hors du paquet : `play` reste la seule porte.
