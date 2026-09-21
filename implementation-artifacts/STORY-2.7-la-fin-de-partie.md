# STORY 2.7 — La fin de partie : l'horloge, et la nulle par inaction

*Epic : [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md)*
*Dépend de : 2.6 (`endOfTurn`) · 2.3 (`attack`) · 2.1 (`resign`, `Outcome`)*
*Écrite le 2026-09-21, réécrite le même jour après les décisions de l'utilisateur.*

## Statut : ✅ **DONE** — le 2026-09-21, sa relecture étant close

## Ce qu'elle fait, en une phrase

Une partie finit toujours : par le mat, la mort du héros ou l'abandon — déjà là —, par **la pendule qui tombe à zéro**, dont le moteur enregistre le verdict sans la tenir, et par **la nulle** quand cinquante tours ont passé sans qu'aucune unité n'en attaque une autre.

## Ce que l'utilisateur a décidé le 2026-09-21

- **Toute partie est chronométrée**, comme aux échecs : la pendule à zéro fait perdre. Un mode amical sans pendule pourra exister — c'est l'écran qui le décide, le moteur ne compte pas le temps.
- **Pas de victoire aux points.** Le « plafond dur de tours, puis victoire aux points » du PRD §4.4 est abandonné.
- **La nulle par inaction, comme aux échecs** : au bout d'un certain nombre de tours où aucune unité n'en a attaqué une autre, la partie est nulle. Le nombre vient des échecs.

## Ce que les échecs font, et ce qu'on en prend

- **La règle des 50 coups** : un joueur peut **réclamer** la nulle quand 50 coups de chaque camp ont passé sans prise ni coup de pion. Toute prise, tout coup de pion remet le compte à zéro.
- **La règle des 75 coups** *(FIDE, 2014)* : à 75, l'arbitre déclare la nulle **automatiquement**, réclamée ou non — le filet qui empêche une partie de dériver par ignorance ou par entêtement.
- **Chez nous** : pas de pion, pas de réclamation, pas d'arbitre. On prend **le nombre de la règle de base, 50**, et **l'automatisme de la règle de 75** : à 50 tours sans attaque, la partie est nulle, point. Un tour est les deux camps ayant joué — comme un « coup » aux échecs compte le coup de chaque joueur. **Une attaque** est un `attack` accepté — qui tue, ou qui enlève un point d'armure ; le coup du héros compte aussi.

## Un exemple, pour fixer les idées

Une partie où plus personne n'ose. Les règles disent `drawAfterTurnsWithoutAttack: 50`. Au tour 12, le bas tue un piquier : le compte repart à zéro. Puis les deux camps manœuvrent sans jamais frapper : à la fin du tour 62 — cinquante tours pleins après le dernier coup —, **`matchOver { because: noAttack }`**, sans vainqueur. `renderMatch` écrit `over — draw by noAttack`, et le compte se lisait dans l'en-tête tout du long.

Au tour 40 de cette même partie, le haut avait attaqué un mur et lui avait enlevé un point d'armure sans le tuer : c'est une attaque, le compte était reparti — la nulle serait tombée au tour 90.

Et la pendule : le bas réfléchit trop longtemps, sa pendule tombe à zéro. L'écran envoie `timeout { by: lower }`. **`timedOut { side: lower }`, `matchOver { winner: upper, because: timeout }`.** Le moteur n'a pas mesuré une seconde.

## Ce qu'on construit

**L'horloge, côté moteur : une action, `timeout { by }`** — *« le camp `by` n'a plus de temps »*. Comme `resign`, elle n'attend pas son tour et ne coûte rien ; ce n'est pas le joueur qui la joue, c'est l'écran ou le serveur qui tient la pendule. Refusée si la partie est finie ou si le camp n'existe pas. Événements : `timedOut { side }`, `matchOver { winner: l'autre, because: timeout }`.

**La nulle par inaction : un réglage, `rules.drawAfterTurnsWithoutAttack`**, facultatif — absent, pas de nulle par inaction ; 50 dans le PRD. La partie retient **le tour de la dernière attaque acceptée**, `Match.lastAttackTurn` *(0 tant qu'il n'y en a pas eu)*, et le compte se lit dessus — `turnsWithoutAttack(match)`, les tours complets écoulés depuis, le tour de l'attaque ne comptant pas. Il est lu à la fin de chaque tour complet — au `endTurn` du camp qui n'a pas ouvert —, après `endOfTurn` : le mat et la sanction passent avant. Quand il atteint le réglage : `matchOver { because: noAttack }`, sans vainqueur.

**Ce que ça change dans ce qui existe :** `Outcome.winner` devient **facultatif** — une nulle a une issue sans vainqueur ; `matchOver` de même ; `renderMatch` écrit `over — draw by noAttack` ; `ACTIONS` gagne `timeout`, `OUTCOMES` gagne `timeout` et `noAttack`, `EVENTS` gagne `timedOut`. La ligne d'état de la partie écrit le compte : `turn 62 — lower to play · 50 turns without an attack`.

**L'affichage `play`** montre l'horloge avec `timeout` dans une liste d'actions ; la nulle par inaction ne se montre pas en une commande, mais `DEMO_RULES` porte `drawAfterTurnsWithoutAttack: 50`, et un test du moteur la règle à 2.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Le moteur n'a pas d'horloge, il enregistre son verdict** | ADR-02 : le temps est impur, il est injecté. `timeout` est à l'horloge ce que `resign` est au joueur : une décision venue de dehors, retenue avec sa raison |
| **`timeout` n'attend pas son tour** | Une pendule peut tomber pendant que l'adversaire joue — celle d'un joueur absent. C'est le serveur qui sait |
| **Le mode amical est l'affaire de l'écran** | Sans pendule, `timeout` n'arrive jamais ; le moteur ne distingue pas les modes. La nulle par inaction s'applique dès que le réglage est là — aux échecs, la règle des 50 coups vaut en partie chronométrée aussi |
| **50, automatique** | Le nombre des échecs pour la règle de base ; l'automatisme de la règle de 75 parce qu'il n'y a ni réclamation ni arbitre chez nous. Un réglage : si 50 se révèle long ou court en jouant, c'est un chiffre à changer |
| **Une attaque, c'est un `attack` accepté — tuer ou entamer l'armure, héros compris** | *« Aucune unité n'en a attaqué une autre »*, mot pour mot. Un `attack` refusé n'est pas une attaque |
| **Le compte avance à la fin du tour complet, après le mat et la sanction** | Un tour est les deux camps. Et si le dernier `endTurn` mate, c'est un mat, pas une nulle |
| **Pas de victoire aux points** | Décision de l'utilisateur. Le §4.4 du PRD est à réécrire dans le même commit |

## Le piège de cette story

**Le moment exact.** « 50 tours sans attaque » se lit de trois façons : au début du 51ᵉ, à la fin de la première moitié du 50ᵉ, à la fin de la seconde. Un test doit finir la première moitié et voir la partie continuer, puis la seconde et la voir nulle. Et un autre où **le camp qui ouvre n'est pas le bas** — c'est l'enchère qui décide depuis la 2.4.

**La remise à zéro.** Un test où une attaque au milieu repousse la nulle d'autant ; et un où l'attaque n'entame qu'une armure. Sans le second, « remis à zéro par `killed` seulement » passerait.

**Le mat au dernier tour.** Si le `endTurn` qui atteint le compte mate aussi, c'est `checkmate` qui sort.

**La nulle traverse tout.** `over.winner` absent doit passer dans `renderMatch`, dans `matchOver`, et `play` doit tout refuser ensuite. Un test qui ne regarde que le compte laisserait passer un `winner: undefined` qui casse l'affichage.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **la nulle, au bon moment** | `drawAfterTurnsWithoutAttack: 2` : deux tours sans attaque — le `endTurn` du camp qui ouvre au tour 2 laisse la partie continuer, celui de l'autre la finit : `matchOver { because: noAttack }` sans `winner`, `over` posé, tout refusé ensuite |
| **avec le haut qui ouvre** | la même chose quand l'enchère a donné l'initiative au haut : c'est le `endTurn` du **bas** qui la finit |
| **sans réglage** | `drawAfterTurnsWithoutAttack` absent : cinq tours passent sans rien |
| **le compte** | `turnsWithoutAttack(match)` vaut 0 à la création, 1 après le premier tour complet, 0 après un `attack` qui tue, 0 après un `attack` qui n'entame qu'une armure, inchangé après un `attack` refusé **et après un déplacement** |
| **le tour de l'attaque ne compte pas** | réglage 2 : tour 1 calme, une attaque au tour 2 → 0 à la fin du tour 2, 1 à la fin du 3, nulle à la fin du 4 |
| **le mat passe avant, la sanction aussi** | le `endTurn` qui atteindrait le compte mate : `checkmate`, pas de nulle ; celui qui finit son tour en échec : `heroDied`, pas de nulle |
| **l'horloge** | `timeout { by: lower }` à son tour, hors de son tour, pendant la consécration : accepté, `timedOut`, `matchOver { winner: upper, because: timeout }` ; sur une partie finie : `matchIsOver` ; camp inconnu : `unknownSide` |
| **la partie d'avant ne bouge pas** | pour `timeout`, comme pour toute action |
| **l'affichage** | `renderMatch` d'une nulle ; le compte dans la ligne d'état ; la phrase de `timedOut` ; `play` avec `timeout`, dans `board-views.test.ts` |
| **les listes retenues** | `ACTIONS` six, `OUTCOMES` cinq, `EVENTS` vingt et un — en clair |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Compter à la première moitié du tour fait tomber la suite.**
- **Ne remettre à zéro que sur `killed` fait tomber la suite.**
- **Lire la nulle avant le mat fait tomber la suite.**
- **Écrire `50` dans le moteur fait tomber la suite.**
- Le PRD §4.4 dit la règle des 50 tours et plus de points ; `Docs/commandes.md` documente `timeout`.

## Ce qui n'est pas dedans

- **Les cadences et la pendule** — l'écran, puis le serveur (ADR-09). Le moteur ne compte pas le temps.
- **La répétition de position** — aux échecs, trois fois la même position est aussi une nulle. Personne ne l'a demandée ; à voir en jouant.
- **Confirmer l'abandon, l'interdire au premier tour** — *« des questions d'interface et de classement, pas de moteur »* (§4.6).
- **La partie type du §11 rejouée de bout en bout** — elle demande le Clignotement au tour 6 : une carte, Epic 3. Le tour 12 est rejoué (2.6) ; l'epic devra le dire quand on la fermera, à la 2.8.

## Ce qui est tranché

**Le 2026-09-21, par l'utilisateur** : toute partie est chronométrée ; pas de victoire aux points ; la nulle par inaction, avec le nombre des échecs ; et — confirmé d'un mot — **le compte repart à zéro sur toute attaque acceptée, y compris celle qui n'entame qu'une armure sans tuer**.

**Précisé à la relecture, le même jour : le tour où l'attaque a lieu ne compte pas.** *« Aucune unité n'en a attaqué une autre »* : un tour avec une attaque n'est pas un tour sans attaque. Le moteur ne garde pas un compteur qu'il remettrait à zéro — il retient **le tour de la dernière attaque** (`Match.lastAttackTurn`) et lit le compte dessus : les tours complets écoulés depuis. Attaque au tour 12, nulle à la fin du tour 62 — exactement l'exemple plus haut. *(La première version comptait la fin du tour de l'attaque pour un, et donnait le tour 61.)*
