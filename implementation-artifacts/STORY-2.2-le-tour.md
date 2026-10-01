# STORY 2.2 — Le tour : cristaux, consécration, pioche, activations

> Dérivée de [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md).
> Décisions applicables : [`Docs/PRD.md`](../Docs/PRD.md) **§8.1** *(les cristaux)*, **§8.2** *(les activations)*, **§8.3** *(la structure d'un tour)*, §7.3 *(main et pioche)* · [architecture](../Docs/architecture.md) ADR-02, **ADR-04** *(aucun chiffre en dur)*, **ADR-17** *(les couleurs et la consécration)*.
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — le 2026-09-19, sa relecture étant close

## Ce qu'elle fait, en une phrase

Quand un camp prend la main, **il se passe des choses avant qu'il joue** : ses cristaux reviennent, il en gagne un et choisit sa couleur, il pioche, on lui dit s'il est en échec, et il reçoit ses deux activations. Cette story écrit ce début de tour — et rien de ce qui se passe *pendant* le tour, qui est la 2.3.

## Le tour, tel que le PRD §8.3 l'écrit

```
1. tu gagnes un cristal (jusqu'à 10), et tu choisis sa couleur — définitivement
2. tes cristaux dépensés reviennent
3. pioche d'une carte
4. le moteur prévient si le héros est en échec — une pièce d'en face atteint sa case
5. phase libre — cartes et 2 activations, dans l'ordre voulu       ← 2.3, Epic 3
6. fin de tour — si l'échec persiste, le héros meurt               ← 2.6
```

Les étapes **1 à 4** sont cette story. La 5 est la story 2.3 et l'Epic 3. La 6 est la story 2.6.

## Un exemple, pour fixer les idées

Le camp du bas finit son tour 4. Le camp du haut prend la main : il possédait 4 cristaux — 2 blancs, 2 noirs — et en avait dépensé 3.

```ts
const { match, events } = play(before, { type: 'endTurn', by: 'lower' });

// events :
//   turnEnded        lower
//   turnBegan        upper, tour 4
//   crystalsReturned upper — les 3 dépensés sont de nouveau disponibles
//   crystalGained    upper — un 5ᵉ cristal, pas encore de couleur
//
// match.phase vaut 'consecrating' : le camp du haut doit choisir une couleur —
// et il n'a PAS encore pioché. Il choisit à l'aveugle.
```

Puis il choisit, et le reste du début de tour se déroule :

```ts
const { match: ready, events } = play(match, { type: 'consecrate', by: 'upper', color: 'white' });

// events :
//   consecrated      upper, white
//   drew             upper, 'frost-chains'
//   inCheck          upper            ← seulement si son héros est menacé
//
// ready.phase vaut 'free' — 3 blancs, 2 noirs, tous disponibles, 2 activations
```

**Au tour 11, il n'y a plus rien à choisir** : dix cristaux, le plafond. `endTurn` mène directement à la phase libre, et `consecrate` est refusé — *rien à consacrer*.

## Ce qu'on construit

Tout dans `packages/engine/src/match/`, qui existe depuis la 2.1.

**`Match` grandit.** Ce qu'il porte après cette story :

```
board            le plateau                                  (2.1)
toPlay           le camp au trait                            (2.1)
turn             le numéro du tour                           (2.1)
over             qui a gagné, ou personne                    (2.1)
phase            'consecrating' ou 'free'                    ← nouveau
sides            ce que chaque camp possède :                ← nouveau
  crystals         disponibles et dépensés, chacun avec sa couleur
  hand             les cartes en main, dans l'ordre d'arrivée
  deck             les cartes à piocher, dans l'ordre
  activations      ce qu'il reste à dépenser ce tour
rules            les chiffres réglables                      ← nouveau
```

> **Corrigé après relecture (2026-09-19).** La première version portait aussi `pending` sur chaque camp — *« un cristal gagné et pas encore consacré »*. C'était le même fait que `phase: 'consecrating'` écrit deux fois, et deux champs pour un fait finissent par se contredire. **Seule la phase le dit**, et seul le camp au trait peut devoir une couleur.

**`newMatch(board, rules, start)` rend `{ match, events }`, pas seulement une partie** : le tour 1 commence à la création — le camp qui ouvre gagne son premier cristal — donc **une partie neuve est déjà en phase `consecrating`**, avec un événement `crystalGained` à rendre. Rien ne se joue avant que le camp du bas ait choisi sa couleur.

**`Rules` — les chiffres, injectés.** ADR-04 dit qu'aucun chiffre de règle ne vit en dur dans le moteur, et l'ADR-17 que le moteur ne connaît que la **liste** des couleurs, jamais leurs noms. Donc `newMatch` reçoit :

```ts
{
  colors: ['white', 'black', 'green'],   // la liste, et rien d'autre
  crystalCap: 10,                          // PRD §8.1
  activationsPerTurn: 2,                   // PRD §8.2
}
```

La story 2.8 fera de `Rules` la configuration complète ; ici on la commence avec ce dont cette story a besoin. **Aucun de ces trois chiffres n'est écrit ailleurs.**

**Deux actions de plus :**

| Action | Ce qu'elle fait | Refusée quand |
|---|---|---|
| `consecrate` `{ by, color }` | donne sa couleur au cristal gagné | rien à consacrer · couleur inconnue · pas son tour |
| `endTurn` *(déjà là)* | … et **déclenche le début de tour** du camp d'en face | pendant `consecrating` — on ne finit pas un tour sans avoir choisi |

**Ce qui se passe, dans l'ordre, pour le camp qui prend la main :**

À `endTurn` de l'adversaire :

1. ses cristaux dépensés reviennent — `crystalsReturned` ;
2. s'il est sous le plafond, il en gagne un, sans couleur — `crystalGained`, et `phase` passe à `consecrating`. Le moteur **s'arrête là et attend sa couleur**.

À `consecrate` *(ou tout de suite, s'il est au plafond)* :

3. le cristal prend sa couleur — `consecrated` ;
4. il pioche la première carte de son deck — `drew` ;
5. si son héros est en échec — `inCheck` ;
6. ses activations reviennent au nombre réglé, et `phase` passe à `free`.

> **Pourquoi la couleur AVANT la pioche, et pas après.** Ce n'est pas un détail d'ordre : si l'on pioche d'abord, on voit sa nouvelle carte et on choisit la couleur en fonction ; si l'on choisit d'abord, on choisit **à l'aveugle**. Ce sont deux règles différentes. Le PRD §8.3 écrit la couleur en premier — donc à l'aveugle — et c'est ce que fait le moteur. *(La première version de cette story proposait l'inverse en affirmant que ça ne changeait rien. C'était faux.)*

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Un cristal est sa couleur, et rien d'autre** | `crystals.available: ['white', 'white', 'black']`. Compter, c'est lire la longueur ; payer une carte, c'en retirer. Pas de compteur par couleur à tenir synchronisé |
| **Ce qu'on a dépensé revient, ce qu'on n'a pas dépensé ne s'accumule pas** | PRD §8.1, les deux choses opposées. Au début du tour, `available = available + spent`, et le total ne bouge que par le cristal gagné. Au tour 7 on a 7 cristaux, jamais 11 |
| **On ne consacre que le cristal qu'on vient de gagner** | PRD §8.1, ACTÉ. Les anciens gardent leur couleur. Un seul cristal, sans couleur, en attente — et c'est la **phase** qui le dit, rien d'autre *(corrigé après relecture : voir plus haut)* |
| **La carte piochée va à la fin de la main** | La main est dans l'ordre d'arrivée : une main de départ `h1 h2` devient `h1 h2 l1`. Tranché à la relecture, parce que rien ne le tenait |
| **Pendant la consécration, l'autre camp reçoit `notYourTurn`, pas `awaitingConsecration`** | La couleur due regarde le camp qui la doit. Pour l'autre, la réponse est la même qu'à tout autre moment : ce n'est pas son tour. Le camp est vérifié avant la phase, et un test le tient |
| **Le début de tour est une phase, et elle bloque** | Tant que la couleur n'est pas choisie, seules `consecrate` et `resign` passent. Sinon un joueur pourrait jouer tout son tour et consacrer à la fin, en sachant ce dont il a eu besoin — ce qui contredit *« définitivement »* |
| **Au plafond, pas de phase** | Rien à choisir, donc `free` tout de suite. Le §8.1 : *« tu ne consacres plus jamais »* |
| **Le deck est une liste ordonnée, et le moteur ne mélange rien** | ADR-02 : tout ce qui est impur est injecté. « Pioche aléatoire » veut dire que l'ordre a été tiré **avant** — par l'installation (2.4) ou par l'appelant. Ici, piocher, c'est prendre la première |
| **Une carte est un identifiant, et rien de plus** | L'Epic 3 donnera un sens aux cartes. Ici `'frost-chains'` est une chaîne que le moteur déplace du deck à la main sans la lire |
| **Le héros est une pièce du plateau, marquée comme telle** | Tranché par l'utilisateur : *« le héros est sur le plateau comme une autre pièce »*. L'unité porte donc une marque, `hero`, écrite dans la notation comme la vitesse — `e1:king@lower/hero`. **Un seul par camp**, et c'est le plateau qui refuse le second, comme il refuse deux unités de même identifiant. Ça rouvre `board.ts` et `notation.ts`, comme la 1.10 l'a fait |
| **Les activations sont un compteur qui revient, et personne ne le dépense encore** | La story 2.3 le fera descendre. Ici on prouve qu'il revient au bon nombre |
| **`turnBegan` reste ce qu'il est** | Les cinq choses qui suivent ont chacune leur événement. Un événement qui dit tout est un événement que personne ne peut écouter |

## Le piège de cette story

**Le retour des cristaux dépensés ne peut pas être atteint par la porte d'entrée.** Rien ne dépense un cristal avant l'Epic 3. Pour éprouver *« ce que tu as dépensé revient »*, le test devra **poser des cristaux dépensés à la main** dans la partie de départ — exactement ce que la 2.1 a refusé de faire pour `over`.

Je ne vois pas comment l'éviter sans écrire une action factice, qui serait pire. Donc : **c'est le seul endroit de la story où un état est construit à la main**, le test le dit dans son nom, et le compte rendu le déclarera. Le jour où l'Epic 3 fait dépenser un cristal, ce test doit être réécrit par la porte d'entrée.

**Et un second, plus discret :** un test qui vérifie *« 5 cristaux au tour 5 »* passe aussi bien si le moteur compte `turn` au lieu de gagner un cristal par tour. Les deux coïncident tant que personne n'atteint le plafond ni ne commence avec des cristaux. Le test doit donc partir d'une partie **où les deux nombres diffèrent**.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **le cristal gagné** | 0 → 1 au premier tour d'un camp, et un de plus à chacun de ses tours suivants |
| **le plafond** | à 10, plus rien n'est gagné, `phase` est `free` d'emblée, et `consecrate` est refusé |
| **la consécration** | le cristal prend la couleur choisie ; les anciens gardent la leur ; `phase` passe à `free` |
| **une seule consécration par tour** | consacrer deux fois est refusé |
| **une couleur inconnue** | refusée, et la liste est celle des `rules` — pas un nom en dur |
| **la phase bloque** | pendant `consecrating`, `endTurn` est refusé ; `resign` passe |
| **ce qui est dépensé revient** | *(état construit à la main, voir le piège)* 2 disponibles + 3 dépensés → 5 disponibles + le gagné |
| **ce qui n'est pas dépensé ne s'accumule pas** | avec 4 disponibles et 0 dépensé, le tour suivant donne 5, pas 8 |
| **le nombre de cristaux n'est pas le numéro du tour** | une partie qui commence avec 3 cristaux : au tour 2 il en a 4 |
| **la pioche** | la première carte du deck passe en main, dans l'ordre ; le deck raccourcit |
| **l'avertissement d'échec** | `inCheck` est émis quand le héros du camp qui prend la main est menacé, et pas sinon — **après** la consécration, jamais avant |
| **la pioche vient après la couleur** | à `endTurn`, la main n'a pas bougé ; c'est `consecrate` qui pioche. Piocher avant fait tomber la suite |
| **le héros, sur le plateau** | `e1:king@lower/hero` se lit et se réécrit ; un second héros du même camp est refusé par le plateau ; une partie sans héros pour un camp est refusée à la création |
| **les activations reviennent** | à `rules.activationsPerTurn`, quel que soit le reste |
| **la partie d'avant ne bouge pas** | comme en 2.1, sur tout le nouvel état — c'est là que le piège de la 2.1 attendait |
| **rejouer donne le même résultat** | la même suite d'actions, deux fois |
| **les listes retenues mot pour mot** | `ACTIONS` gagne `consecrate`, `EVENTS` gagne six noms *(cinq à l'écriture de la story ; `deckEmpty` a été tranché après)*, `REFUSALS` gagne trois — écrits en clair |
| **l'affichage** | `play` montre les cristaux, la main, la phase, et l'exemple documenté marche |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Faire compter les cristaux d'après le numéro du tour fait tomber la suite.**
- **Laisser passer `endTurn` pendant la consécration fait tomber la suite.**
- **Oublier de rendre les cristaux dépensés fait tomber la suite** — même si c'est par un état construit à la main.
- **Écrire `10` ou `2` en dur dans le moteur** au lieu de lire `rules` fait tomber la suite : les tests emploient des chiffres différents de ceux du PRD.
- `Docs/commandes.md` documente ce que l'affichage `play` montre de plus, et ses nouvelles erreurs sont dans le tableau.

## Ce qui n'est pas dedans

- **Dépenser** — un cristal, une activation. Rien ne dépense encore : les cartes sont l'Epic 3, le déplacement la 2.3.
- **L'installation** — les cristaux gris, l'armée de départ, la main de départ, le mulligan : story **2.4**. Ici la partie commence avec ce qu'on lui donne.
- **La sanction** — le héros en échec qui n'a rien résolu meurt en fin de tour : story **2.6**. Ici on **annonce** l'échec au début du tour, on ne punit rien.
- **Ce qu'un joueur voit** — la carte piochée est dans l'événement `drew`, et l'adversaire n'a pas à la voir. C'est l'ADR-09, le réseau.

## Ce qui est tranché, et ce qui reste à trancher

**Tranché le 2026-09-18 :**

- **Le héros est une pièce du plateau**, marquée `/hero`, un par camp — décision de l'utilisateur.
- **`Rules` commence maintenant**, avec `colors`, `crystalCap`, `activationsPerTurn`. Ce n'était pas une décision de jeu mais de plomberie, et elle m'appartenait : sinon j'écrivais `10` dans le moteur aujourd'hui pour le déplacer à la 2.8.

**Tranché le 2026-09-18, par l'utilisateur :**

- **Le deck vide ne punit pas.** Le joueur continue avec ce qu'il a, et le moteur le dit — un événement `deckEmpty`. Écrit au PRD §7.3.
- **La couleur se choisit avant de piocher**, donc à l'aveugle. Écrit au PRD §8.3.
