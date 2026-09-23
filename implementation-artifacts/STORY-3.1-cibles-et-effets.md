# STORY 3.1 — Ce qu'une carte vise, et ce qu'elle fait

*Epic : [EPIC-03 — Les cartes](../planning-artifacts/EPIC-03-cartes.md) — la première, et la plus délicate.*
*Dépend de : toute l'Epic 2. Décisions : ADR-05, ADR-04, ADR-17.*
*Écrite le 2026-09-22.*

## Statut : 🔨 **EN COURS** — validée le 2026-09-23

## Ce qu'elle fait, en une phrase

Donner au moteur **les mots pour lire une carte** : ce qu'un joueur doit choisir en la jouant *(« une unité ennemie à 4 cases »)* et ce qui arrive ensuite *(« elle meurt »)* — de sorte qu'une carte écrite avec ces mots se joue **sans une ligne de code de plus**, et que l'écran de jeu puisse demander au moteur *« sur quoi ai-je le droit de cliquer ? »*.

## Un exemple, pour fixer les idées

**Foudre** (`bolt`, Mage, 3 cristaux) : *« Tue une unité à portée 4, sans avoir besoin de la voir. »* En données :

```json
{
  "id": "bolt",
  "cost": { "generic": 3 },
  "spell": {
    "choices": [{ "what": "unit", "whose": "enemy", "role": "minion", "from": "hero", "range": 4 }],
    "effect": { "does": "kill", "what": 0 }
  }
}
```

Le joueur clique sur la carte. L'écran demande `squaresFor(choix, partie)` et reçoit **la liste des cases où il a le droit de cliquer** — ici les minions ennemis à quatre cases de son héros, à travers les murs puisque rien ne demande la ligne de vue. Il clique sur `d4`. L'écran envoie `play(match, { type: 'playCard', by: 'lower', card: 'bolt', choices: [d4] })`. Le moteur revérifie tout, dépense trois cristaux, et renvoie les événements : `crystalsSpent`, `killed`.

**Clignotement** (`blink`, Mage, 4 cristaux) : *« Ton héros se téléporte sur une case libre et non contrôlée à 3 cases. »*

```json
{
  "id": "blink",
  "cost": { "generic": 4 },
  "spell": {
    "choices": [{ "what": "square", "from": "hero", "range": 3, "must": ["empty", "uncontrolled"] }],
    "effect": { "does": "teleport", "who": "hero", "to": 0 }
  }
}
```

Rien de nouveau n'est calculé : « non contrôlée » est le `controlOfSide` de l'Epic 1, « libre » est le plateau.

## Le mot qui manquait, et pourquoi cette story est le gros morceau

Une carte doit dire **deux** choses, et l'ADR-05 les nomme déjà : **ce qu'elle vise** — un *sélecteur* — et **ce qu'elle fait** — un *effet*. Le moteur possède la liste des mots ; les cartes les combinent. Une carte qui n'emploie que des mots existants s'ajoute sans toucher au code ; une carte qui en demande un nouveau est un travail de moteur, et on le voit tout de suite.

Le travail de cette story n'est pas d'écrire du code compliqué : c'est de **choisir ces mots**. Trop peu, et nos 29 cartes ne s'écrivent pas. Trop, et on a réinventé un langage de programmation en JSON — ce que l'ADR-05 écarte explicitement.

## Ce que je propose : sept mots pour viser, huit pour agir

### Viser — un choix que le joueur fait

Un sort porte une **liste de choix**, dans l'ordre où l'écran les demande. Chacun se décrit avec ces mots :

| Le mot | Ce qu'il dit | Les cartes qui s'en servent |
|---|---|---|
| `what` | `square` *(une case)* ou `unit` *(ce qui s'y tient)* | toutes |
| `whose` | `friend` · `enemy` — absent : n'importe qui | Foudre *(ennemi)*, Second souffle *(ami)* |
| `role` | `hero` · `minion` — absent : les deux | Foudre *(un minion : un sort ne tue jamais un héros)*, Repousser *(les deux)* |
| `from` | d'où se compte la portée : `hero` *(ton héros)*, ou le numéro d'un choix déjà fait | Foudre *(depuis le héros)*, Mur de force *(à côté d'une de tes unités, choisie d'abord)* |
| `range` | à combien de cases — absent : tout le plateau | Permutation *(absente : n'importe où)* |
| `sight` | `true` : il faut voir la cible, donc une ligne dégagée. **Absent : on ignore les obstacles** | Repousser *(ligne de vue)* · Foudre et Tir de précision s'en passent, c'est écrit sur elles |
| `must` | des conditions sur la case : `empty` *(libre)*, `uncontrolled` *(que l'ennemi ne contrôle pas)*, `homeZone` *(dans ton camp)*, `awayFromEnemies` *(plus loin de tout ennemi qu'on ne l'était)* | Clignotement *(libre + non contrôlée)*, Piège *(libre + ton camp)*, Retraite *(en s'éloignant)* |

**`awayFromEnemies` est le mot dont je suis le moins sûr** : il n'existe que pour la Retraite du Chasseur. Un mot pour une carte, c'est le signe qu'on force. J'en parle plus bas.

### Agir — ce que le moteur fait ensuite

| Le mot | Ce qu'il fait | Les cartes |
|---|---|---|
| `summon` | pose l'unité imprimée sur la carte, sur la case choisie — **inerte** ce tour-là *(PRD §7.1)* | les 15 créatures des cartes communes |
| `ground` | pose un terrain sur la case choisie | Tour de guet *(+2 de portée)*, Mur de force *(sol muré)* |
| `kill` | retire l'unité choisie | Foudre, Tir de précision |
| `teleport` | déplace une unité sur une case choisie, sans passer par le chemin | Clignotement, Retraite |
| `push` | pousse l'unité choisie d'une case, en ligne droite depuis l'origine de la portée | Repousser |
| `swapPlaces` | échange deux unités choisies | Permutation |
| `giveActivation` | rend une activation à une unité amie | Second souffle, Héraut |
| `face` | tourne l'unité choisie vers une direction choisie | Second souffle *(« pivote et tire »)* |

Un effet nomme ses choix **par leur numéro** — `{ "does": "kill", "what": 0 }`. C'est ce qui permet à Mur de force de dire « à côté de l'unité que tu viens de choisir » sans aucun mot nouveau.

### Ce qui reste hors de ces mots — et c'est la moitié du problème

**Quinze des vingt-neuf cartes ne se disent pas avec ces mots**, et elles se partagent en **deux familles** qui n'ont rien à voir l'une avec l'autre. *(Recompté le 2026-09-22, carte par carte : la première version de cette story disait douze, et mélangeait les deux familles.)*

**Famille A — ça dure, ou ça attend un déclencheur** *(onze cartes)*

| Ce qui manque | Les cartes |
|---|---|
| un effet qui dure **jusqu'à la fin du tour** | **Œil du chasseur** *(+2 de portée à un tireur)*, **Dissipation** *(annule le contrôle d'une unité ennemie)* |
| un effet qui dure **un nombre de tours** | **Mur de force** *(le sol muré tient 2 tours)*, **Chaînes de givre** *(une unité ennemie ne peut pas être activée au prochain tour adverse)* |
| une **aura** — tant que la pièce est là | **Banneret** *(+1 déplacement aux amis voisins)* |
| **chaque tour**, ou **une fois par tour** | **Fou du Roi** *(+1 cristal si le héros n'a pas bougé)*, **Chambellan** *(regarde la carte du dessus du deck)*, **Confesseur** *(annule le contrôle ennemi sur une case voisine)*, **Héraut** *(offre une activation à un ami voisin)* |
| un **piège** — posé caché, il attend que quelqu'un entre | **Piège** du Chasseur |
| une pièce **liée** à une autre | **Escorte** *(elle se déplace avec le héros, jamais seule)* |

**Famille B — des pièces qui ont une règle à elles** *(quatre cartes)*. Elles se posent bien avec `summon`, mais le moteur ne sait pas encore ce qu'elles font ensuite :

| La carte | Sa règle |
|---|---|
| **Pavois** | **ne peut pas être tué par un tir** — seule la mêlée le détruit |
| **Reine** | contrôle 24 cases mais **ne tue jamais** |
| **Éclaireur** | **ne contrôle rien le tour où il s'est déplacé** |
| **Cavalier** | se déplace en **saut de cavalier**, en ignorant les obstacles |

**Je propose de ne traiter ni l'une ni l'autre ici.** La famille A est un autre sujet — de l'état qui vit sur la partie, et des moments où le moteur doit repasser. La famille B en est encore un autre — des propriétés d'unité, à ranger près de `UnitTemplate`. Les mélanger au vocabulaire des cibles ferait une story qu'on ne saurait pas relire. Voir « à trancher ».

**Et un mot me manque déjà pour une carte de cette story** : **Second souffle** dit *« un de tes tireurs pivote et tire gratuitement »*. Pivoter, c'est changer l'orientation — `facing` —, et aucun de mes sept mots ne le fait. J'ajoute **`face`** : *tourne l'unité choisie vers une direction choisie*. C'est un mot de plus, mais il sert aussi le jour où pivoter deviendra une action à part entière *(le PRD §12 dit que le pivot des tireurs est le levier du rythme)*.

## Ce qu'on construit

**Le dossier `packages/engine/src/cards/` s'étoffe** — il existe depuis la 2.4 avec `Card`, `Cost`, `UnitTemplate` :

- `target.ts` — les mots pour viser, et **`squaresFor(choice, match, side, alreadyChosen)`** : les cases où le joueur a le droit de cliquer, en `SquareSet`. C'est la fonction que l'écran appellera.
- `effect.ts` — les mots pour agir, et **`applyEffect(effect, match, side, chosen)`** : la partie d'après et ses événements.
- `card.ts` — `Card` gagne `spell?: { choices, effect }`. Une carte a **soit** une unité imprimée *(une créature)*, **soit** un sort. Le validateur de la 3.2 le refusera autrement ; ici le type le dit déjà.

**Une action de plus : `playCard { by, card, choices }`** — la dernière des sept, et elle passe par `play` comme les autres *(glossaire : « jouer une carte sera une action comme les autres »)*. Dans l'ordre des refus : la partie finie, le camp, la phase, **la carte n'est pas en main** *(`cardNotInHand`)*, **les cristaux manquent** *(`notEnoughCrystals`)*, **un choix n'est pas permis** *(`badChoice`)*. Jouer une carte **ne coûte pas d'activation** — le PRD §8.2 ne le demande nulle part, seuls les cristaux limitent.

**Payer : les cristaux, par couleur (ADR-17).** `{ generic: 3 }` se paie avec trois cristaux quelconques ; `{ white: 4 }` avec quatre blancs, et rien d'autre. Un événement le dit : `crystalsSpent { side, colors }` — les couleurs réellement dépensées, parce que le joueur qui a le choix doit pouvoir le lire. **Quels cristaux exactement le moteur prend quand il a le choix** : voir « à trancher ».

**Ce que ça change dans ce qui existe :** `ACTIONS` gagne `playCard`, `EVENTS` gagne `crystalsSpent`, `summoned`, `grounded`, `pushed`, `swappedPlaces`, `activationGiven` *(et réemploie `killed` et `moved`)*, `REFUSALS` gagne `cardNotInHand`, `notEnoughCrystals`, `badChoice`. `renderEvents` dit chacun en une phrase. La commande `play` sait jouer une carte.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Un sort porte une liste de choix, et l'effet les nomme par leur numéro** | C'est ce qui permet « à côté de l'unité que tu viens de choisir » sans mot nouveau, et ce qui donne à l'écran l'ordre exact des clics à demander |
| **Le moteur revérifie tout ce que l'écran a choisi** | L'écran propose, le moteur dispose : c'est ADR-06, et c'est la seule façon d'être sûr le jour où le serveur arrivera (ADR-09) |
| **`sight` est faux par défaut** | Nos cartes qui ignorent les obstacles sont plus nombreuses que celles qui les respectent, et surtout : une carte qui oublie ce mot est une carte trop forte, ce qui se voit en jouant — l'inverse *(une carte bloquée qu'on croyait libre)* ne se voit jamais |
| **Un sort ne vise jamais un héros pour le tuer** | `Docs/classes.md` : *« une carte jouée depuis la main peut coûter du matériel, jamais la partie »*. Le mot `role: minion` l'écrit sur la carte ; le moteur n'a pas besoin d'une règle de plus |
| **Jouer une carte ne coûte pas d'activation** | Le PRD §8.1 dit *« aucune limite au nombre de cartes jouées par tour — seuls les cristaux limitent »* |
| **Une créature invoquée arrive inerte** | PRD §7.1, déjà acté. Le mot `inert` existe au glossaire depuis l'Epic 1 |
| **Les effets qui durent sont une autre story** | Douze cartes sur vingt-neuf, un autre sujet : de l'état qui vit sur la partie. Les mélanger ferait une story illisible |

## Le piège de cette story

**Le vocabulaire qui gonfle.** Chaque fois qu'une carte demande un mot nouveau, il faut se demander si c'est la carte qui est mal écrite. `awayFromEnemies` est le cas limite : un mot pour une seule carte.

**L'ordre des choix.** Mur de force demande d'abord *une de tes unités*, puis *une case vide à côté d'elle*. Le second choix dépend du premier : `squaresFor` reçoit donc ce qui a déjà été choisi. Un test doit montrer que la liste du second choix **change** selon le premier.

**Le moteur qui fait confiance.** Un écran en JavaScript peut envoyer n'importe quoi : une carte qui n'est pas en main, trois choix pour un sort qui en demande un, une case hors de portée. Chacun est un **refus**, pas une exception.

**Payer en couleurs.** Un camp qui a deux blancs et trois noirs joue une carte à `{ generic: 3 }` : il peut payer de six façons. Le moteur en choisit une ; le joueur doit pouvoir la lire dans l'événement.

**La carte qui n'a ni unité ni sort.** Le type doit l'interdire, et un test doit le dire.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **les cases où l'on peut cliquer** | `squaresFor` pour chacun des sept mots de visée, sur une position écrite en clair : `what`, `whose`, `role`, `from`, `range`, `sight` *(avec et sans obstacle)*, chaque valeur de `must` |
| **un choix qui dépend du précédent** | Mur de force : le second choix n'est pas le même selon l'unité choisie d'abord |
| **chaque effet** | `summon` *(inerte, numéroté comme à l'installation)*, `ground`, `kill`, `teleport`, `push` *(et poussé contre un mur : il ne bouge pas)*, `swapPlaces`, `giveActivation` |
| **les six sorts d'un coup** | Foudre, Clignotement, Tir de précision, Permutation, Repousser, Second souffle, écrits en JSON dans le test, joués sur une position, avec les événements attendus |
| **les refus** | carte absente de la main · cristaux insuffisants, gris et couleur · un choix hors de la liste permise · trop ou trop peu de choix · pas son tour · pendant la consécration |
| **le prix, par couleur** | `{ generic: 3 }` payé avec trois cristaux quelconques ; `{ white: 4 }` refusé quand il n'y a que trois blancs, même avec dix noirs à côté |
| **la partie d'avant ne bouge pas** | comme pour toute action |
| **l'affichage** | chaque nouvel événement en une phrase ; `play` avec une carte, dans `board-views.test.ts` |
| **les listes retenues** | `ACTIONS` sept, `EVENTS`, `REFUSALS` — en clair |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Les six sorts d'un coup se jouent sans une ligne de code écrite pour eux** — ils ne sont que du JSON dans un test.
- **Ne pas revérifier un choix reçu fait tomber la suite.**
- **Oublier de dépenser les cristaux fait tomber la suite.**
- **Ignorer `sight` quand il est demandé fait tomber la suite.**
- Le glossaire connaît les quinze mots ; `Docs/commandes.md` documente `play … playCard`.

## Ce qui n'est pas dedans

- **Ce qui dure** — auras, durées, déclencheurs, pièges : la story suivante. Onze cartes l'attendent, et quatre de plus attendent leur règle propre.
- **Le schéma JSON et son validateur** — 3.2 : ici, c'est TypeScript qui tient la forme, dans des cartes écrites à la main dans les tests.
- **Les vraies cartes** — leurs stories à elles. Leurs **prix sont faits** *(le 2026-09-22)* : `Docs/cartes-communes.md` porte une seule colonne **Coût**, de 2 à 7 cristaux.
- **Le tour de jeu de l'écran** — quel clic, dans quel ordre : Epic 4. Le moteur donne la liste, il ne conduit pas.

## À trancher

1. **Découper ici.** Je propose que cette story ne traite que les effets qui se résolvent **en une fois**, et que les deux familles ci-dessus deviennent des stories à part, **avant** d'écrire les vraies cartes. L'ordre de l'epic deviendrait : 3.1 viser et agir · **3.2 ce qui dure** *(les onze de la famille A)* · **3.3 les pièces qui ont une règle à elles** *(les quatre de la famille B)* · 3.4 le schéma et son validateur · 3.5 les 17 cartes communes · 3.6 les 12 sorts · 3.7 le terrain. Deux stories de plus que ce que l'epic annonce.

2. **L'Epic 3 repose encore sur un modèle abandonné.** Son objectif dit que le moteur doit pouvoir *« explorer les cartes quand il cherche un mat »*, et l'ADR-05 le répète. **Ce n'est plus vrai depuis le 2026-09-12** : au tour de l'attaquant, le défenseur est passif, et seule une carte réactive **déjà en jeu** peut le sauver. Lister les cibles reste utile — **pour l'écran**, qui doit montrer où cliquer, et un jour pour une IA — mais ce n'est plus ce qui prononce le mat. Je propose de réécrire l'objectif de l'epic et l'ADR-05 dans ce sens, en gardant le vocabulaire énumérable.

3. **`awayFromEnemies`, le mot d'une seule carte.** La Retraite du Chasseur dit *« 2 cases en s'éloignant de toute unité ennemie »*. Trois sorties : garder le mot ; réécrire la carte *(« ton héros se téléporte sur une case libre à 2 cases » — plus simple, moins caractérisée)* ; ou la laisser de côté jusqu'à ce que le trait du Chasseur soit refait — il est marqué « à revoir » depuis le 2026-09-19.

4. **Quels cristaux le moteur prend quand il a le choix.** Un camp qui a deux blancs et trois noirs paie `{ generic: 3 }` : je propose que le moteur prenne **d'abord les couleurs dont il a le plus**, pour garder les rares. C'est un choix qui se joue, donc peut-être au joueur de le faire — mais ce serait un clic de plus à chaque carte.
