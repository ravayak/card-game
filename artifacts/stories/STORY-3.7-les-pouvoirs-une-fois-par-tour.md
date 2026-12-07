# STORY 3.7 · Les trois pièces dont le joueur déclenche le pouvoir

## Statut : ✅ **DONE** — deux relectures closes, la seconde le 2026-10-01, tous les défauts traités

*Écrite et validée le 2026-09-29.*

## En une phrase

Le Héraut, le Chambellan et le Confesseur — les trois dernières cartes communes jouables — demandent une chose que le moteur ne sait pas faire : **une pièce déjà posée sur le plateau, dont le joueur déclenche le pouvoir une fois par tour, gratuitement.**

## Ce que le moteur sait, et ce qui manque

Aujourd'hui, une carte fait des choses **au moment où on la joue depuis la main** : elle porte des choix et des effets, le joueur clique, le moteur applique *(story 3.1)*. Une fois la carte posée, la pièce ne fait plus rien d'elle-même — elle marche, elle frappe, elle tourne, et c'est tout.

Les trois cartes qui restent ont besoin de l'inverse : **la pièce est là depuis cinq tours, et le joueur lui demande d'agir.**

Voici les trois, telles que [`Docs/cartes-communes.md`](../../Docs/cartes-communes.md) les écrit :

| Carte | Son pouvoir | Coût |
|---|---|---|
| **Héraut** `herald` | Une fois par tour, **offre une activation** à une unité amie voisine — elle peut agir même si elle a déjà marché | 4 |
| **Chambellan** `chamberlain` | Une fois par tour, gratuitement : **tu peux refuser la carte que tu viens de piocher.** Elle repart **sous** le paquet et tu en pioches une autre | 2 |
| **Confesseur** `confessor` | Chaque tour, **annule le contrôle ennemi sur une case voisine** de son choix | 3 |

## Ce qu'on construit

### 1. Une pièce peut porter un pouvoir

La carte l'imprime, exactement comme un sort :

```ts
readonly power?: Spell;   // des choix, puis des effets — la forme de la story 3.1
```

Et une action pour le déclencher :

```ts
{ type: 'usePower', by: Side, from: Square, choices: Square[] }
```

La pièce est nommée par sa case, comme pour marcher, frapper et tourner. Ce que le joueur clique ensuite, ce sont les choix que le pouvoir demande.

**Ça ne coûte aucune activation** — les trois cartes disent « gratuitement » ou « une fois par tour », jamais « pour une activation ». Ce qui borne le pouvoir, c'est **une fois par tour** : une liste sur le camp, `usedPowerThisTurn`, vidée au début du tour comme les trois autres listes du même genre.

**Un mot neuf pour les choix : `self`.** Un choix se compte aujourd'hui depuis **le héros**, ou depuis un choix déjà fait. Les trois pouvoirs se comptent depuis **la pièce elle-même** — « une unité amie voisine », c'est voisine du Héraut, pas du héros.

Les refus :

| Refus | Quand |
|---|---|
| `notYourUnit` | la case est vide, ou la pièce est à l'adversaire |
| `noPowerToUse` | cette pièce n'imprime aucun pouvoir — un piquier n'en a pas |
| `powerUsedThisTurn` | elle l'a déjà déclenché ce tour-ci |
| `unitCannotAct` | elle est gelée par les Chaînes de givre |
| `badChoice` | une case que le pouvoir n'autorise pas |

**Une pièce qui vient d'arriver peut se servir de son pouvoir** *(ACTÉ le 2026-09-29)*. L'inertie interdit de **marcher** et de **frapper** le tour où on arrive *(PRD §7.1)* ; un pouvoir n'est ni l'un ni l'autre. Un Héraut posé donne son activation tout de suite.

Ce sera à chaque carte de dire le contraire si elle en a besoin — comme à Hearthstone, où *Ruée* agit dès la pose et un *râle d'agonie* attend forcément. **Aucune des trois cartes de cette story n'en a besoin**, donc ce mot n'est pas écrit aujourd'hui : il le sera le jour où une carte le demandera.

**Et en pratique la question se pose peu.** Les cartes communes s'achètent **au tour zéro** avec le stock de cristaux gris, et on **pose** ce qu'on veut, gratuitement. Ce qu'on ne pose pas reste en main et se paie plus tard **en cristaux de couleur, les siens**. Un Héraut est donc sur le plateau dès le tour 1 dans presque toutes les parties.

### 2. Le Héraut — rien de neuf à écrire

Son pouvoir s'écrit entièrement avec ce qui existe déjà :

```json
"power": {
  "choices": [{ "what": "unit", "whose": "friend", "from": "self", "range": 1 }],
  "effects": [{ "does": "giveActivation", "to": 0, "count": 1 }]
}
```

La ligne `choices` est **le clic du joueur**. Plusieurs unités amies peuvent toucher le Héraut, et **c'est lui qui désigne laquelle reçoit l'action** — le moteur n'en choisit jamais aucune.

```
 4   .  .  .  .        Hé  le Héraut
 3   .  A  P  .        A   un archer à moi, qui le touche
 2   .  Hé E  .        P   un piquier à moi, qui le touche
 1   .  .  .  .        E   une escorte à moi, qui le touche
     a  b  c  d
```

Trois unités amies le touchent — l'archer en b3, le piquier en c3, l'escorte en c2. L'écran les propose toutes les trois, **le joueur en clique une**, et c'est elle qui joue une seconde fois. Le moteur vérifie ensuite que la case cliquée était bien l'une des trois ; sinon il refuse *(`badChoice`)*.

C'est le mécanisme des choix de la story 3.1, tel quel : une carte n'a jamais décidé à la place du joueur, et un pouvoir non plus.

`giveActivation` est l'effet du sort **Second souffle**, écrit à la story 3.1 : il ajoute une activation au camp et met l'unité désignée dans la liste de celles qui **peuvent marcher de nouveau**. C'est mot pour mot ce que la carte promet.

**C'est la carte la plus dangereuse du set, et le document le dit** : avec une seule activation par tour, offrir une activation ne donne pas la moitié d'un tour de plus, ça **double le tour**. Son prix est déjà passé de 3 à 4 pour ça. À surveiller dès les premières vraies parties.

### 3. Le Chambellan — le tour s'arrête à la pioche

**À la pioche, et pas quand le joueur veut** *(ACTÉ le 2026-09-29)*. Le tour s'arrête juste après la pioche et attend sa réponse.

**Ce qu'il jette : la carte qu'il vient de piocher, et elle seule.** Elle est **retirée** — elle ne repart pas sous le paquet, comme le document le disait jusqu'ici — et **il en pioche une autre à la place**. Sa main garde donc sa taille, et il a creusé son paquet d'une carte.

C'est exactement la forme qui existe déjà pour la couleur d'un cristal. Le début de tour se déroule aujourd'hui comme ça :

```
les cristaux reviennent · un cristal est gagné
        ↓
   ⏸  on attend la couleur          ← la phase « consecrating », qui existe
        ↓
la pioche
        ↓
le moteur prévient si le héros est en échec · les activations reviennent
```

Et il devient ça :

```
les cristaux reviennent · un cristal est gagné
        ↓
   ⏸  on attend la couleur
        ↓
la pioche
        ↓
   ⏸  on attend le Chambellan        ← la phase neuve
        ↓
le moteur prévient si le héros est en échec · les activations reviennent
```

Pendant cette attente, **rien d'autre ne passe** : les actions du tour — avancer, attaquer, tourner, jouer une carte, finir son tour, déclencher un autre pouvoir — sont refusées par `awaitingDiscard`, le frère de `awaitingConsecration`. *(Consacrer est refusé aussi, mais par son propre mot, `nothingToConsecrate` : il n'y a pas de couleur due.)* Le joueur répond avec le pouvoir de son Chambellan :

- **il jette** → la carte piochée est retirée, il en pioche une autre, et le tour reprend ;
- **il garde** → sa main ne bouge pas, et le tour reprend.

Un seul mot d'action dans les deux cas, comme pour la couleur : c'est la réponse qui met fin à l'attente. Comme il n'y a qu'une carte à jeter — celle qui vient d'arriver —, l'action n'a **rien à nommer** : la jeter ou la garder, c'est tout.

**Deux Chambellans, deux attentes** — chacun a son pouvoir une fois par tour, exactement comme deux Hérauts donnent deux activations.

**Ce que ça demande de neuf :** un mot de phase, un refus, et un effet qui **retire la carte piochée et en pioche une autre**.

| Refus | Quand |
|---|---|
| `awaitingDiscard` | une autre action pendant que le Chambellan attend |

**Et quand le paquet est vide ?** Il jette la carte piochée, il n'y a rien à tirer derrière : sa main perd une carte, et le moteur dit `deckEmpty` comme il le fait déjà à la pioche. Ça n'a aucun intérêt pour le joueur, mais ça doit être écrit, sinon quelqu'un le « corrigera » un jour.

### 4. Le Confesseur — le morceau difficile

C'est le seul anti-mat des cartes communes, et le document est net sur ce qu'il fait : *« il ne rend pas le héros résistant, il lui **rend une case où aller** »*.

**Rappel de la règle, en une phrase.** Un héros avance d'**une case** par tour. Une case **tenue** par l'ennemi — c'est-à-dire qu'une pièce d'en face l'atteint — est un mur pour lui : il n'a pas le droit d'y mettre les pieds. Quand toutes les cases où il pourrait avancer sont tenues, il ne peut plus bouger : **c'est mat, et il a perdu**.

Voilà ce que ça donne. Mon héros est dans le coin, en **a1**. De là, il ne peut avancer que sur trois cases : **a2**, **b1** et **b2**.

```
 4   .  .  ×  .        H   mon héros
 3   .  C  ×  .        C   mon Confesseur
 2   ×  ×  ×  .        ×   une case tenue par l'ennemi : un mur pour mon héros
 1   H  ×  .  .        .   une case libre
     a  b  c  d
```

**Les trois sont tenues — a2, b1 et b2 — donc je suis mat.**

Mon Confesseur est en **b3**. Son pouvoir : **ouvrir une case voisine de lui que l'ennemi tenait**. Il choisit **b2** ; cette case cesse d'être un mur, et mon héros peut de nouveau y avancer. Je ne suis plus mat.

Il n'a pas rendu mon héros plus solide. Il lui a **rendu une case**.

Ce qu'on écrirait :

```json
"power": {
  "choices": [{ "what": "square", "from": "self", "range": 1, "must": ["empty"] }],
  "effects": [{ "does": "hold", "change": { "does": "uncontrolled" }, "on": 0, "turns": 2 }]
}
```

`uncontrolled` est un **changement neuf**, écrit sur une case — le quatrième après `range`, `controlsNothing` et `cannotAct`. Il fait ce que la carte dit : **la case est libérée**, elle n'est plus tenue par personne.

`turns: 2` parce que **le mat se lit à la fin du tour de l'attaquant** : si le changement mourait à la fin du tour du Confesseur, la carte ne servirait à rien. Deux prises de main, donc — son tour, et celui d'en face.

**Là où c'est du travail.** Le moteur ne garde jamais en mémoire quelles cases sont tenues : il les **recalcule** chaque fois qu'on lui pose la question, en demandant à chaque pièce ce qu'elle atteint. Libérer une case demande donc qu'il retienne quelque part *« celle-ci, on ne la compte pas »*.

Je le mets **sur le plateau que le moteur fabrique à la demande** — celui qui porte déjà le terrain, les auras et tout ce qui dure *(ADR-15)*. C'est le plateau qu'il donne à toutes ses questions, donc le pas du héros, ses cases de fuite, la lecture du mat et l'écran qui les montre en profitent tous **sans qu'aucun ait à connaître le Confesseur**. L'autre façon — apprendre la règle à chacune de ces questions — veut dire trois endroits à ne pas oublier, et un quatrième le jour où il y en aura un.

## Ce que tu as tranché — le 2026-09-29

| Question | Ta réponse |
|---|---|
| **Une pièce qui vient d'arriver peut-elle déclencher son pouvoir ?** | **Oui** — ça dépendra du pouvoir, comme à Hearthstone où *Ruée* agit dès la pose. Aucune des trois cartes d'ici ne demande d'attendre, donc rien n'est écrit pour ça aujourd'hui |
| **Le Chambellan, à la pioche ou quand il veut ?** | **À la pioche.** Le tour s'arrête et attend sa réponse |
| **Ce que fait le Chambellan** | **Il jette la carte qu'il vient de piocher**, et elle est retirée — elle ne repart pas sous le paquet. Il en pioche une autre à la place *(le document le disait déjà, et tu n'as retiré que le « sous le paquet »)* |
| **Ce que libère le Confesseur** | **Une case contrôlée est libérée.** Point |
| **Le découpage** | **Les trois dans la même story** |

**Une question technique retirée.** J'avais demandé où ranger *« cette case n'est plus tenue »* — ce n'était pas une question à te poser, c'est mon travail. C'est décidé et expliqué dans la section du Confesseur : sur le plateau que le moteur fabrique à la demande.

**Ce que ta réponse sur l'économie change.** Tu rappelles que les cartes communes s'achètent au tour zéro avec le stock de cristaux gris et se **posent** gratuitement, et que celles gardées en main se paient plus tard **en cristaux de couleur**. C'est bien ce que dit `Docs/cartes-communes.md`, et le moteur le fait déjà. Conséquence : un Héraut est sur le plateau **dès le tour 1** dans presque toutes les parties, donc la question de l'inertie ne se pose quasiment jamais.

## Les pièges de cette story

**Un pouvoir gratuit et répétable.** « Gratuitement » et « une fois par tour » sont ce qui tient ces cartes. Si la liste `usedPowerThisTurn` se vide au mauvais moment, ou si un chemin l'oublie, le Héraut donne une activation par clic et la partie n'a plus de sens. C'est le premier test à écrire, et il doit mordre.

**Le Héraut qui se sert lui-même.** Peut-il s'offrir sa propre activation ? Son choix dit « une unité amie voisine » — et une case n'est jamais sa propre voisine, donc non, par construction. **À prouver par un test**, parce que ça ne tient qu'à cette propriété-là.

**Deux Hérauts.** Chacun a son pouvoir une fois par tour, donc deux Hérauts donnent deux activations. C'est voulu — ils coûtent 8 cristaux sur 18 — mais il faut le vérifier : la liste retient des **identifiants de pièces**, pas des noms de cartes.

**Le Confesseur et le mat.** Son changement doit tenir **pendant le tour de l'attaquant**, sinon la carte ne sert à rien. Et le balayage des modificateurs se fait **après** la lecture du mat *(story 3.2)* — donc un changement qui expire ce tour-là protège encore. À éprouver dans les deux sens : avec le Confesseur, pas de mat ; sans lui, mat.

**Une partie qui ne repart pas.** C'est le vrai risque de cette story.

Quand le tour s'arrête pour demander au Chambellan, le joueur ne peut plus rien faire d'autre : ni avancer une pièce, ni attaquer, ni finir son tour. Il n'a que deux réponses possibles — **jeter la carte piochée**, ou **la garder** —, et c'est sa réponse qui remet le tour en marche.

Une attente qui ne se referme pas tue la partie : le joueur clique, rien ne se passe, il reclique, toujours rien. **Aucun moyen d'en sortir** — même abandonner passerait par une action, et toutes les actions sont refusées pendant l'attente.

C'est donc l'endroit du moteur le plus lourdement éprouvé de cette story. Ce qu'il faut prouver, un par un :

- les **deux** réponses remettent le tour en marche, et la partie se joue normalement après ;
- l'attente **ne s'ouvre pas** quand le camp n'a pas de Chambellan sur le plateau ;
- elle **ne s'ouvre pas** quand son Chambellan a déjà répondu ce tour-ci ;
- elle **ne s'ouvre pas** quand la partie est finie — mat lu au tour d'avant, abandon, pendule à zéro ;
- elle **ne s'ouvre pas** quand le paquet était vide et que rien n'a été pioché ;
- pendant l'attente, **toutes** les autres actions sont refusées, chacune par son test — avancer, attaquer, tourner, jouer une carte, finir son tour ;
- et une partie jouée **de bout en bout** traverse l'attente et va jusqu'au mat, pour prouver que rien ne se grippe sur la durée.

**Un Chambellan qui meurt entre-temps.** Il est sur le plateau au début du tour, et le moteur s'arrête pour lui. Peut-il mourir avant d'avoir répondu ? Non, puisque rien ne se joue pendant l'attente. Mais c'est le genre de chose qu'on croit vraie sans l'avoir écrite ; un test le dira.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **une fois par tour** | le pouvoir passe, le second est refusé `powerUsedThisTurn`, et il repasse au tour suivant |
| **ça ne coûte aucune activation** | le compteur ne bouge pas, et la pièce peut encore marcher ou frapper ce tour-ci |
| **les six refus** | un par un, sur des littéraux |
| **le Héraut** | il offre une activation à son voisin ; celui-ci marche une seconde fois ; **il ne peut pas se servir lui-même** ; deux Hérauts donnent deux activations |
| **le Chambellan** | le tour s'arrête après la pioche · toute autre action est refusée `awaitingDiscard` · jeter retire la carte piochée et en tire une autre, main de même taille · garder ne change rien · avec un paquet vide, la main maigrit et `deckEmpty` sort · deux Chambellans font attendre deux fois |
| **le Confesseur** | la case voisine choisie cesse d'être un mur pour son héros · le changement tient jusqu'à la fin du tour d'en face · **avec lui pas de mat, sans lui mat** — la même position à un mot près |
| **les dix-sept cartes** | `generic.json` porte enfin seize des dix-sept ; le test qui lit `Docs/cartes-communes.md` ne laisse dehors que la Reine |
| **la commande** | `usePower:<case>[:<case>…]` dans `npm run show-board play`, et une partie qui traverse l'attente du Chambellan de bout en bout |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **`npm run check-cards` sort en 0 sur seize cartes.**
- **Les trois pouvoirs sont déclenchés par un test**, et ce que le document promet est lu sur le plateau.
- **Le Confesseur empêche un mat**, et la même position sans lui est un mat.
- Le glossaire connaît `usePower`, `power`, `self`, `discard`, `uncontrolled`, la phase neuve et les refus neufs ; `Docs/commandes.md` documente l'action **et le début de tour qui a gagné une attente**.

## Ce qui n'est pas dedans

- **La Reine.** Son pouvoir n'existe pas ; tu l'as laissée dehors, et elle y reste jusqu'à ce que tu en décides un.
- **Les 12 sorts du Chasseur et du Mage** — la story 3.8.
- **Le terrain du plateau** — la 3.9.
- **Un pouvoir qui se déclenche tout seul** *(quand une unité meurt, quand un ennemi entre…)*. Les trois cartes de cette story sont déclenchées **par le joueur**. Le Piège du Chasseur, lui, se déclenche seul : c'est la 3.8.
