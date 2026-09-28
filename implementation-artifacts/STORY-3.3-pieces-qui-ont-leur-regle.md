# STORY 3.3 — Les pièces qui ont leur propre règle

*Epic : [EPIC-03 — Les cartes](../planning-artifacts/EPIC-03-cartes.md) — la troisième.*
*Dépend de : la 3.1 *(ce qu'une carte vise et fait)* et la 3.2 *(ce qui dure)*. Décisions : ADR-04, ADR-05, ADR-15.*
*Écrite le 2026-09-27.*

## Statut : ✅ **DONE** — relue et acceptée le 2026-09-28, tous les défauts traités

## Ce qu'elle fait, en une phrase

Trois pièces ne se décrivent pas avec le vocabulaire existant — l'**Éclaireur**, le **Cavalier** et l'**Escorte** — et chacune demande **un mot imprimé sur sa carte**, que le moteur lit.

## Un exemple, pour fixer les idées

**L'Éclaireur** (`scout`, 2 cristaux) : *« Il se déplace de 4 cases. Le tour où il se déplace, il ne contrôle aucune case. »*

```json
{ "id": "scout", "cost": { "generic": 2 },
  "unit": { "speed": 4, "coverage": { "shape": "cross", "range": 1 },
            "controlsNothingAfterMoving": true } }
```

Il traverse le plateau en un tour et va boucher le trou par lequel le héros adverse s'échappait. Mais il arrive **les mains vides** : ce tour-là, les quatre cases autour de lui ne sont tenues par personne. **C'est au début de son tour suivant qu'il les tient.**

Rien de neuf dans le moteur : la story 3.2 sait déjà retirer sa portée à une unité *(c'est ce que fait la Dissipation du Mage)*. Ici c'est la même chose, décidée par un fait que la partie porte déjà — la liste des unités qui ont marché ce tour-ci.

## Les trois pièces, et le mot que chacune demande

| Pièce | Ce qu'elle dit | Le mot imprimé | Ce que ça coûte |
|---|---|---|---|
| **Éclaireur** `scout` | ne contrôle aucune case le tour où il a marché | `controlsNothingAfterMoving: true` | se branche sur le plateau en vigueur de la 3.2 |
| **Cavalier** `rider` | avance tout droit jusqu'à 3 cases, et saute ce qui est en chemin | `moves: 'line'` | une seconde façon de se déplacer |
| **Escorte** `escort` | avance avec le héros, gratuitement | `followsHero: true` | touche le pas du héros — le vrai morceau |

### Deux pièces sont sorties de cette story

- **Le Pavois** ne demande plus rien : sa règle est **3 d'armure**, trois coups à encaisser, de la mêlée comme d'un tir. L'armure existe dans le moteur depuis la story 2.3, et le plafond du PRD §6.2 est passé à 3. **Le Pavois est un nombre sur une carte.**
- **La Reine** : son pouvoir est à écrire *(`Docs/cartes-communes.md`)*. Il n'y a rien à coder avant.

## Ce qu'on construit

### 1. L'Éclaireur — il doit se poster pour tenir une case

Un mot sur l'unité, `controlsNothingAfterMoving`, et **le plateau en vigueur de la 3.2 fait tout le travail**.

```
boardInForce(match) : pour chaque unité,
  … si elle imprime controlsNothingAfterMoving et que son camp l'a dans
    movedThisTurn, elle ne contrôle plus aucune case.
```

**Jusqu'au début de son tour suivant** *(ta décision du 2026-09-27)*. Donc il ne contrôle rien pendant son propre tour **et pendant tout le tour de l'adversaire**, qui peut passer devant lui librement. C'est ce que le moteur fait déjà tout seul : la liste `movedThisTurn` est vidée au début du tour de son camp, et nulle part ailleurs.

**Ce que ça lui coûte, et ce que ça lui rapporte.** Un piquier va à quatre cases en deux tours, et il tient sa case en arrivant. L'Éclaireur y va en un tour et la tient au tour suivant : **même délai pour quatre cases**. Mais à huit cases, le piquier met quatre tours et l'Éclaireur deux. C'est une pièce qui rattrape, pas une pièce qui se bat.

### 2. Le Cavalier — il avance tout droit et saute ce qui gêne

**Il choisit une direction, avance jusqu'à trois cases en ligne droite, et rien de ce qui est en chemin ne l'arrête** — ni un corps, ami ou ennemi, ni un sol muré, ni une forteresse.

```
     a   b   c   d   e   f   g   h
 7   .   .   .   ×   .   .   .   .
 6   ×   .   .   ×   .   .   ×   .        C = le Cavalier, en d4
 5   .   ×   .   ×   .   ×   .   .        × = où il peut aller
 4   ×   ×   ×   C   ×   ×   ×   .
 3   .   ×   .   ×   .   ×   .   .
 2   ×   .   .   ×   .   .   ×   .
 1   .   .   .   ×   .   .   .   .
```

Huit directions, jusqu'à trois cases dans chacune : **vingt-quatre arrivées au maximum**, et le chemin n'a pas besoin d'être libre.

**La case d'arrivée, elle, n'est pas sautée.** Elle obéit à tout le reste : elle doit être **libre**, et son sol ne doit pas barrer son camp. *Il saute par-dessus un mur, il n'atterrit pas dedans.*

Aujourd'hui une seule façon de se déplacer existe : `reachableFrom` dépense un budget de case en case, et **rien ne se traverse**. Le mot `moves: 'line'` en ajoute une seconde, imprimé sur l'unité, jamais dans le moteur.

> **Pourquoi pas un effet de carte.** Le vocabulaire de la 3.1 dit ce qu'une carte fait **quand on la joue**. Déplacer une unité déjà posée n'est pas ça : c'est une **activation**, et c'est `reachableFrom` qui répond. Le mot vit donc sur l'unité.

**Sa mêlée large à l'arrivée** ne demande rien : c'est un `coverage` de forme `star`, portée 1, qui existe depuis l'Epic 1.

### 3. L'Escorte — elle avance avec le héros

L'Escorte **marche d'une case, comme le héros**, et **c'est le joueur qui la déplace**. Elle avance donc de deux façons : **toute seule**, pour l'action du tour, comme n'importe quelle unité — et elle frappe normalement, c'est une garde ; ou **avec son héros, gratuitement**, quand il marche. Dans ce second cas le joueur **peut** l'emmener, il n'y est pas obligé, et **c'est lui qui la place** sur une case **à côté du héros arrivé**.

Le héros est en **d4** avec son Escorte en **c4**. Il marche en **d5**. Le joueur a le choix entre les huit cases autour de `d5`, toutes celles qui sont libres :

```
     b    c    d    e
 6   .    ×    ×    ×
 5   .    ×    H    ×          H = le héros arrive ici
 4   .    E    ×    ×          E = l'Escorte, avant le pas
                               × = où le joueur peut la mettre
```

Une case est ouverte à l'Escorte si **aucune unité ne s'y trouve** — ennemie comme amie — et si **le sol ne la barre pas**. Une case **contrôlée** reste ouverte : l'Escorte est un minion, elle peut s'y mettre et elle y mourra *(PRD §4.1)*. Si aucune case autour du héros n'est libre, l'Escorte ne peut pas suivre.

**Le moteur sait déjà répondre à cette question** : c'est le même test que la story 3.1 emploie pour « une case vide » — personne dessus, et le sol ne barre pas ce camp.

Un mot sur l'unité, `followsHero: true`. Et une chose que le moteur ne sait pas encore faire : **un déplacement qui en entraîne un autre, choisi par le joueur.**

Le choix voyage avec l'action :

```ts
move { from, to, bring?: readonly { from: Square; to: Square }[] }
```

Chaque ligne de `bring` dit **quelle Escorte** *(la case où elle se tient avant le pas du héros)* et **où elle va**. Le moteur vérifie chacune : elle imprime `followsHero`, elle est du camp qui joue, elle était **voisine du héros** avant son pas, sa case d'arrivée est **voisine du héros arrivé**, vide et non barrée. Sinon l'action **entière** est refusée — jamais à moitié jouée.

Plusieurs Escortes peuvent suivre dans le même pas, chacune sur sa case. Le pas gratuit les inscrit dans `movedThisTurn` comme n'importe quel pas : elles ne marchent pas deux fois dans le tour.

Elle **ne suit jamais** une téléportation *(le Clignotement)* ni un échange de place *(le trait du Voleur)* : dans ces deux cas le héros part sans elle.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Un mot imprimé sur l'unité, pas un effet de carte** | Ces règles valent **tant que la pièce est là**, sans que personne ne joue quoi que ce soit. Ce n'est ni un `Effect` *(qui se résout une fois)* ni un `Modifier` *(qui a une date)* |
| **L'Éclaireur passe par le plateau en vigueur** | La 3.2 a construit l'endroit exact où une unité perd sa portée. Une seconde voie ferait deux vérités |
| **Il ne contrôle rien jusqu'à son tour suivant** | Ta décision du 2026-09-27, et c'est ce que le moteur fait déjà : `movedThisTurn` est vidé au début du tour de son camp |
| **Le Cavalier saute le chemin, pas l'arrivée** | *« Il saute par-dessus ce qui gêne »* parle de la route. Atterrir dans un mur n'est pas un obstacle survolé, c'est une case interdite |
| **Le choix d'emmener l'Escorte voyage dans l'action** | C'est une décision du joueur, et `play(match, action)` est la seule porte (ADR-02). Une Escorte qui suivrait d'office retirerait au joueur l'arbitrage qui fait la carte |
| **C'est le joueur qui choisit la case de l'Escorte** | Ta décision, deux fois : il l'emmène ou non, et il la place. Le moteur ne décide jamais pour lui — il dit seulement quelles cases sont ouvertes |
| **Une case contrôlée lui reste ouverte** | Elle est un minion, et une case contrôlée n'est un mur que pour le héros (PRD §4.1). Aucune exception à écrire : c'est le test « case libre » de la 3.1 |

## Le piège de cette story

**L'Escorte et le mat.** Le pas du héros est lu par `escapesOf` et par `canLeave` pour prononcer le mat. L'Escorte ne change **rien** aux cases où le héros peut aller — elle le suit, elle ne l'emmène pas — mais son corps **ferme** une case autour de lui à l'arrivée. Un test doit dire qu'emmener son Escorte peut **se refermer sur soi**.

**L'Escorte et l'action unique.** Elle avance **gratuitement**, donc la suivre ne consomme pas l'action du tour. Mais elle ne doit pas non plus marcher **deux fois** — une fois avec le héros, une fois par une activation.

**Le Cavalier et la boue.** Il quitte sa case comme tout le monde, donc **il paie le prix de la case qu'il quitte** : sortir d'un marais lui coûte ce que ça coûte. Ce qu'il ignore, c'est ce qu'il y a **en chemin**. *À trancher autrement si tu veux que la boue ne retienne jamais un Cavalier.*

**L'Éclaireur invoqué.** Une unité invoquée arrive **inerte** *(elle ne marche ni ne frappe, mais elle contrôle — PRD §7.1)*. Un Éclaireur invoqué n'a pas marché, donc **il contrôle dès qu'il arrive**. Les deux mots ne se contredisent pas, et un test doit le montrer.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **les mots retenus** | `MOVES` en clair, et chacun employé par une carte du test |
| **l'Éclaireur** | il contrôle, il marche, il ne contrôle plus aucune case ; il contrôle de nouveau au début de son tour suivant |
| **l'Éclaireur pendant le tour d'en face** | il ne contrôle toujours rien : le héros adverse passe devant lui |
| **l'Éclaireur et le mat** | un mat qui reposait sur son contrôle n'est **pas** prononcé s'il a marché ce tour-là |
| **l'Éclaireur invoqué** | inerte, mais il contrôle : il n'a pas marché |
| **le Cavalier** | ses vingt-quatre arrivées, par-dessus un corps et par-dessus un sol muré |
| **le Cavalier n'atterrit pas n'importe où** | ni sur une unité, ni sur un sol qui barre son camp |
| **le Cavalier ne tourne pas** | trois cases **en ligne droite**, jamais un coude |
| **le Cavalier et la boue** | il paie le prix de la case qu'il quitte |
| **l'Escorte** | elle suit gratuitement, l'action du tour reste entière, et elle ne marche pas deux fois |
| **l'Escorte qu'on n'emmène pas** | elle reste où elle est ; rien n'est automatique |
| **l'Escorte qui ne peut pas suivre** | case occupée *(par un ami comme par un ennemi)* ou sol qui la barre : l'action **entière** est refusée |
| **l'Escorte sur une case contrôlée** | elle y va : une case contrôlée n'est un mur que pour le héros |
| **deux Escortes qui suivent** | chacune sur sa case, dans le même pas, et toujours gratuitement |
| **l'Escorte et la téléportation** | le Clignotement et l'échange du Voleur partent sans elle |
| **l'Escorte et le mat** | l'emmener peut fermer sa propre case de fuite |
| **l'affichage** | le pas d'une Escorte dans les événements ; les cases d'un Cavalier dans `show-board` |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Laisser contrôler une case à un Éclaireur qui a marché fait tomber la suite.**
- **Faire atterrir un Cavalier sur un mur ou sur une unité fait tomber la suite.**
- **Lui faire tourner en chemin fait tomber la suite.**
- **Faire suivre l'Escorte d'office, ou lui faire coûter une activation, fait tomber la suite.**
- Le glossaire connaît `controlsNothingAfterMoving`, `moves`, `line`, `followsHero`, `bring` ; `Docs/commandes.md` montre un Cavalier qui saute et une Escorte qui suit.

## Ce qui n'est pas dedans

- **Le Pavois** — 3 d'armure, rien à coder.
- **La Reine** — son pouvoir est à écrire.
- **Le Confesseur, le Chambellan, le Héraut** — ils demandent une huitième action, *« utiliser le pouvoir d'une pièce »* : leur propre story.
- **Le Piège** — la troisième couche du plateau : sa propre story.
- **Le Bastion et les quatre tireurs** — ils se décrivent déjà avec le vocabulaire existant : `speed: 0` et un `coverage`.

## À trancher

**Rien.** Les trois questions sont tranchées : l'Éclaireur ne contrôle rien jusqu'à son tour suivant · le Cavalier avance de trois cases en ligne droite et saute ce qui gêne · le joueur place lui-même son Escorte sur une case libre à côté du héros.

*Y compris le dernier : une case contrôlée reste ouverte à l'Escorte, comme à n'importe quel minion.*
