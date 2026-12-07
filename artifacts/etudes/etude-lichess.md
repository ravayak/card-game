# Étude de l'écosystème lichess — ce qu'on en prend pour notre moteur

> Retour d'étude demandé avant d'attaquer le noyau géométrique. Sources : [lichess.org/source](https://lichess.org/source), dépôts `lichess-org/scalachess`, `niklasf/chessops`, `lichess-org/chessground`, lus dans leur version du 2026-09.
> Conventions : **PRENDRE** = idée ou code à transposer · **LIRE** = architecture à imiter, code à ne pas copier (licence) · **IGNORER** = hors sujet.

---

## 1. La carte de l'écosystème

Lichess n'est pas un dépôt, c'est une trentaine. Quatre nous concernent, un cinquième plus tard.

| Dépôt | Rôle | Langage | Licence | Pour nous |
|---|---|---|---|---|
| **scalachess** | Les **règles** du jeu : plateau, coups légaux, échec, mat, variantes | Scala 3 | **MIT** | **PRENDRE** — architecture *et* code transposables |
| **chessops** | Les mêmes règles, réécrites en TypeScript pour le navigateur | TypeScript | GPL-3 | **LIRE** — preuve que l'architecture tient en TS ; ne rien copier |
| **chessground** | Le **plateau à l'écran** : rendu, surlignage, glisser-déposer. Ne connaît aucune règle | TypeScript | GPL-3 | **LIRE** — c'est exactement le composant qu'on veut ; ne rien copier |
| **lila** | Le serveur : parties, comptes, matchmaking, tout le site | Scala | AGPL-3 | Phase 3 (réseau). Hors MVP |
| **lila-ws** | Les WebSockets, sortis du serveur principal dans un processus à part | Scala | AGPL-3 | Phase 3. Confirme la séparation « porte réseau / cerveau » du récap |

Le reste — Stockfish compilé en WebAssembly, tablebases, détection de triche, appli mobile, explorateur d'ouvertures — n'a aucun rapport avec notre problème. **IGNORER.**

**Point de licence à ne pas rater :** scalachess est en MIT, on peut en copier ce qu'on veut. chessops et chessground sont en **GPL-3** — copier une ligne obligerait à ouvrir tout notre code. On les lit comme des manuels, on réécrit.

---

## 2. Ce que scalachess nous apprend — et où j'avais tort

### 2.1 Un moteur d'échecs cherche bien le mat, et voici comment

Tu avais raison : un moteur ne se contente pas de constater l'échec. La définition, dans `Variant.scala`, est littéralement :

```scala
def checkmate(position: Position): Boolean =
  position.check.yes && position.legalMoves.isEmpty
```

*Mat = en échec ET aucun coup légal.* Et « aucun coup légal » suppose d'avoir **généré tous les coups** et vérifié qu'aucun ne sauve le roi. C'est une recherche — de profondeur 1, mais une recherche.

Ce qui la rend bon marché, ce sont trois astuces qu'on va reprendre :

1. **`attackers(case, couleur, occupation)`** — la primitive centrale : *qui attaque cette case, compte tenu de ce qui bloque ?* Tout en découle : `checkers` = les attaquants de la case du roi.
2. **Les évasions seulement.** En échec, on n'énumère pas tous les coups. `Standard.validMoves` ne génère que trois familles : **bouger le roi**, **capturer l'attaquant**, **s'interposer** sur les cases `between(attaquant, roi)`. Le reste est ignoré d'office.
3. **Le filtre de sûreté par simulation.** Pour chaque candidat, on joue le coup sur une copie et on regarde si le roi est encore attaqué :
   ```scala
   def kingSafety(m: Move): Boolean =
     kingThreatened(m.afterWithoutHistory.board, m.color).no
   ```
   Pas d'intelligence : on essaie, on regarde.

### 2.2 Ce que ça change pour nous

Notre **règle** reste simple et je la maintiens : l'échec se constate en fin de tour, s'il persiste le héros meurt. Le jeu fonctionne sans aucune recherche.

Mais le **produit** en a besoin, pour quatre raisons que j'avais sous-estimées :

- **Annoncer « mat » et pas seulement « échec »** — le PRD exige un mat lisible ; montrer au joueur qu'il n'a plus d'issue *est* la lisibilité.
- **Terminer la partie immédiatement** — sinon le joueur maté doit jouer un tour qu'il ne peut pas gagner.
- **Montrer les issues restantes** — surligner les cases de fuite, les interpositions possibles.
- **Une IA plus tard** — impossible sans générateur de coups légaux.

Et notre recherche de profondeur 1 est **plus large qu'aux échecs** : le défenseur dispose de 2 activations en séquence *et* de ses sorts. Ce n'est pas un problème de calcul — quelques centaines de combinaisons sur 64 cases, c'est instantané. **C'est un problème de complétude :** le générateur doit connaître *toutes* les façons de résoudre un échec, sorts compris.

**Conséquence directe sur le format des cartes :** chaque effet de sort doit être **énumérable**, pas seulement exécutable. Un sort défini comme « une fonction qui modifie l'état » ne peut pas être exploré ; un sort défini comme « une liste de cibles légales → un effet » peut l'être. Le JSON des cartes devra être assez déclaratif pour ça. C'est la contrainte de conception la plus importante que cette étude fait remonter.

### 2.3 L'astuce des évasions, transposée

Comme aux échecs, on n'énumère pas tout. Les résolutions d'un échec dans notre jeu sont déjà listées au PRD §4.3, et chacune est un petit ensemble :

| Résolution | Ce qu'on énumère | Taille |
|---|---|---|
| **Fuir** | `voisines(héros) & ~occupées & ~contrôle_ennemi` | ≤ 8 |
| **Bloquer** | pour chaque tireur qui contrôle la case du héros : les cases `between(tireur, héros)`, croisées avec ce qu'une unité amie peut atteindre en une activation | petit |
| **Éliminer** | pour chaque contrôleur : les unités amies qui l'ont en portée | petit |
| **Neutraliser** | les sorts en main dont la cible est un contrôleur ou la case du héros | ≤ main |
| **Trait de classe** | le crochet de la classe (téléportation, échange, charge…) | ≤ 24 |

Puis les **paires** d'activations. Ça reste minuscule.

---

## 3. Les bitboards — l'outil qui tombe pile

scalachess et chessops représentent le plateau par des **bitboards** : un entier de 64 bits, un bit par case. Une union de cases = un `OR`, une intersection = un `AND`, « cette case est-elle dedans ? » = un test de bit.

**Notre plateau fait 8×8 = 64 cases. Exactement.** L'outil s'applique sans adaptation, et il exprime notre mécanique centrale avec une élégance presque suspecte :

```
contrôle_ennemi        = OR de contrôle(u) pour chaque unité ennemie u
en_échec               = contrôle_ennemi.has(case_héros)
cases_de_fuite         = voisines(case_héros) & ~occupées & ~contrôle_ennemi
acculé                 = cases_de_fuite.isEmpty && !en_échec
interpositions(tireur) = between(tireur, héros)
```

Chaque ligne est une opération. Tout le cœur du jeu tient en une poignée d'opérations sur des entiers.

**Comment ils calculent un rayon bloqué par le premier obstacle** — c'est exactement notre règle de contrôle (PRD §4.1). scalachess :

```scala
private def slidingAttacks(square: Int, occupied: Long, deltas: Array[Int]): Long =
  var attacks = 0L
  deltas.foreach: delta =>
    var sq = square
    while
      sq += delta
      val con = (sq < 0 || 64 <= sq || distance(sq, sq - delta) > 2)
      if !con then attacks |= 1L << sq
      !(occupied.contains(sq) || con)
    do ()
  attacks
```

*On avance d'un pas dans une direction, on marque la case, on s'arrête au bord ou à la première case occupée.* C'est notre Archer. Il suffit d'y ajouter **une portée maximale** (ils n'en ont pas, la tour va jusqu'au bord) et **une orientation** (ils émettent dans toutes les directions de la pièce, nous dans celle que l'unité regarde).

**Ce qu'on ne prend pas :** scalachess accélère ça avec des *magic bitboards* (88 772 entrées précalculées) parce qu'il évalue des millions de positions par seconde. Nous en évaluons une par clic. La boucle ci-dessus, telle quelle, suffit.

**Le bitboard en JavaScript :** un nombre JS n'a que 53 bits utiles. chessops résout ça avec **deux entiers de 32 bits** (`lo` pour les cases 0-31, `hi` pour 32-63). Alternative moderne : `BigInt`, plus simple à écrire, plus lent — irrélevant à notre échelle. On tranchera à l'implémentation ; dans les deux cas c'est une classe de 100 lignes.

Deux tables précalculées à reprendre telles quelles : **`between(a, b)`** (les cases strictement entre deux cases alignées — nos interpositions) et **`ray(a, b)`** (la ligne complète passant par deux cases).

---

## 4. L'architecture de scalachess — un modèle pour notre noyau

Quatre couches, chacune immuable, chacune ignorant celle du dessus :

| Couche | Contient | Notre équivalent |
|---|---|---|
| **`Board`** | Les bitboards par couleur et par rôle, `occupied`. Sait `attackers()`, `pieceAt()`, `put/move/take` | Le plateau : unités, occupation, terrain, **contrôle** |
| **`Position`** | Board + trait + variante + historique. Sait `legalMoves`, `check`, `checkMate`, `end`, `winner` | La situation : plateau + tour + cristaux + activations restantes + classes |
| **`Move`** | Un coup **avec la position résultante** (`after`). Valeur immuable, rejouable | Notre action → événements + nouvel état |
| **`Game`** | Position + liste des coups + horloge | La partie |

Trois choix à imiter :

**Tout est immuable.** Un coup ne modifie rien, il **produit** une nouvelle position. C'est ce qui rend le filtre de sûreté trivial (on simule sur une copie sans rien défaire), les tests exhaustifs possibles, et plus tard la synchronisation réseau saine (un état = une valeur qu'on envoie). Notre `(état, action) → événements + nouvel état` est déjà ça.

**Les règles sont injectées par une `Variant`.** La `Position` ne connaît pas les règles : elle délègue à un objet `variant` qui expose `validMoves`, `checkmate`, `winner`, `specialEnd`… Dix variantes (Atomic, Crazyhouse, Antichess…) ne sont que des surcharges de ces crochets.

**Pour nous, ce pattern est celui des classes de héros.** Le Guerrier surcharge *« peut terminer son déplacement sur une case contrôlée »*, le Voleur surcharge *« peut se déplacer sur la case d'un allié »*, le Mage *« traverse ses propres murs »*. Des crochets, pas des `if` dans le moteur. C'est aussi ce qui permettra le **panneau de réglages** : des règles comme objets qu'on remplace à chaud, pas des constantes compilées.

**Une notation textuelle des positions.** Les échecs ont le FEN — une ligne de texte qui décrit tout le plateau. Toute leur batterie de tests s'écrit `position("...") → assert(mat)`. Il nous faut la nôtre dès le début : sans elle, écrire un test de mat demande vingt lignes de mise en place ; avec elle, une.

---

## 5. chessops — la preuve en TypeScript

La même architecture, réécrite en TS. Ce qui compte pour nous : **ça tient en TypeScript sans compromis**, et le vocabulaire est le même.

Le mécanisme central est un `Context` calculé une fois par position, puis passé à tous les générateurs :

```typescript
interface Context {
  king: Square | undefined;
  blockers: SquareSet;   // les pièces clouées
  checkers: SquareSet;   // les pièces qui donnent échec
  variantEnd: boolean;
  mustCapture: boolean;
}
```

et le mat s'écrit `checkers.nonEmpty() && !hasDests(ctx)`, où `hasDests` s'arrête au premier coup légal trouvé — pas besoin de tous les générer pour savoir qu'il en existe un.

Notre `Context` à nous : `héros`, `contrôleurs` (les unités ennemies qui contrôlent la case du héros), `contrôle_ennemi` (le masque global), `activations_restantes`, `cristaux`. Calculé une fois, passé partout.

*(GPL-3 : on s'inspire du découpage, on n'ouvre pas le fichier pendant qu'on écrit le nôtre.)*

---

## 6. chessground — le plateau qu'on veut, et il est en DOM

Le point qui règle une de nos questions ouvertes : **lichess ne dessine pas son échiquier dans un canvas.** chessground est du **DOM pur** — des `<square>` et des `<piece>` positionnés par `transform: translate()`, un algorithme de diff maison pour toucher le moins possible au DOM, 10 Ko gzippés, zéro dépendance. Le rendu 2D/3D se change **en CSS**.

Ma recommandation « grille CSS pour le MVP » n'est donc pas un pis-aller : c'est ce que fait le plus gros site d'échecs du monde en production.

Ce qu'on reprend de son architecture — sans son code :

**Le plateau ne connaît aucune règle.** Il reçoit un état et émet des intentions. Le moteur lui donne une carte des destinations légales, `movable.dests: Map<case, case[]>`, et le plateau se contente de les surligner et de refuser le reste. Les règles ne circulent jamais — c'est la §3 du récap, appliquée.

**Le surlignage, c'est des classes CSS sur des cases.** `move-dest`, `check`, `last-move`, `selected`, plus un `highlight.custom: Map<case, classe>` libre. La fonction `computeSquareClasses(state)` calcule, pour chaque case, la chaîne de classes à poser. C'est tout.

**Pour nous, `highlight.custom` est la clé de l'UI de menace** (PRD §12). Le moteur fournit, pour chaque case, *contrôlée par qui* ; le plateau colore. Au survol d'une unité ennemie, on ne montre que ses rayons à elle. En permanence, on ne montre que le contrôle **au voisinage du héros**. Deux `Map`, deux couleurs, zéro logique côté rendu.

**Le contrat du composant, en une ligne :** entrée `{ unités, destinations légales, surlignages, échec, dernier coup }`, sortie `{ origine, destination }`. Notre plateau minimal aura ce contrat dès le premier jour ; PixiJS ou Babylon, plus tard, ne changeront que ce qu'il y a derrière.

---

## 7. lila — pour la phase réseau, pas maintenant

Survolé, pas étudié : le MVP n'a pas de réseau. Deux choses à retenir pour la phase 3 :

- **lila-ws** est un processus séparé qui ne gère *que* les sockets. Le serveur de jeu ne parle pas au navigateur, il parle à lila-ws. C'est la « porte réseau » du récap §3, incarnée.
- Le module **round** de lila traite une partie comme une suite d'événements : un coup entre, une liste d'événements sort vers les deux joueurs, chacun filtré. C'est le modèle `actions montent / événements descendent` qu'on a déjà.

Lecture à reprendre quand on posera Colyseus.

---

## 8. Ce qu'on prend, en une page

| | Quoi | D'où |
|---|---|---|
| **PRENDRE** | Bitboards 64 bits pour le plateau, le contrôle, les cases de fuite | scalachess (MIT), pattern chessops |
| **PRENDRE** | `slidingAttacks` — le rayon bloqué au premier obstacle — augmenté d'une portée max et d'une orientation | scalachess (MIT) |
| **PRENDRE** | Tables `between(a,b)` et `ray(a,b)` | scalachess (MIT) |
| **PRENDRE** | `attackers(case, camp, occupation)` comme primitive unique du contrôle | scalachess |
| **PRENDRE** | État immuable, action → nouvel état, `Move` porte son `after` | scalachess |
| **PRENDRE** | Couches Board / Position / Move / Game | scalachess |
| **PRENDRE** | Règles injectées par des crochets (`Variant`) → nos classes de héros, et notre panneau de réglages | scalachess |
| **PRENDRE** | Mat = échec ∧ aucune résolution ; énumérer les **évasions**, pas tous les coups | scalachess, chessops |
| **PRENDRE** | Une notation textuelle des positions (notre FEN) dès le premier test | scalachess |
| **LIRE** | `Context` calculé une fois et passé aux générateurs ; `hasDests` qui s'arrête au premier | chessops (GPL) |
| **LIRE** | Plateau DOM, zéro règle, `dests: Map`, surlignage par classes CSS, `highlight.custom` | chessground (GPL) |
| **IGNORER** | Magic bitboards, roque, prise en passant, promotion, FEN/PGN/SAN tels quels, Stockfish, tout le reste | — |

---

## 9. Ce que ça impose à notre noyau géométrique

Aperçu — le plan détaillé vient dans un second temps.

1. **Un paquet `engine/` en TypeScript pur, sans aucune dépendance**, qui n'importe ni React ni Supabase, jamais. Testable en ligne de commande.
2. **`SquareSet`** — notre bitboard, ~100 lignes. Deux `int32` ou `BigInt`, à trancher.
3. **Tables précalculées** : voisines (8 directions), `between`, `ray`. Calculées au démarrage, en quelques millisecondes.
4. **`controlOf(unité, occupation) → SquareSet`** — la boucle `slidingAttacks` avec forme de portée (rayon, cône, croix, mêlée), orientation, portée max. Une fonction, toutes les unités.
5. **`Board`** immuable : unités par camp, occupation, terrain, et le **contrôle par camp** dérivé.
6. **`Position`** immuable : board + tour + cristaux + activations + classes. Expose `enÉchec`, `cases de fuite`, `acculé`, `résolutions()`, `mat`.
7. **Crochets de classe** (`Variant`) : les quatre traits de héros, plus les réglages numériques, injectés et remplaçables à chaud.
8. **Générateur de résolutions** : les cinq familles du §2.3, puis les paires d'activations. `mat = enÉchec && résolutions.isEmpty`.
9. **Notation textuelle** des positions, pour que chaque test tienne en une ligne.
10. **Effets de cartes énumérables** : le format JSON des sorts doit exposer ses cibles légales, pas seulement son exécution — sinon le générateur est aveugle.

Le dernier point est celui qui coûte le plus à concevoir et qu'il faut trancher *avant* d'écrire la première carte.
