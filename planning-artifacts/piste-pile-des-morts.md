# Piste — la pile des morts

> **Ouverte le 2026-10-02.** Ce n'est pas une epic ni une story : c'est une idée à creuser, et une **dette à payer avant** d'écrire la première carte qui ramène un mort.
>
> Elle vient d'une question simple posée en relisant le kit du Prêtre : *« comment on a prévu de laisser les cadavres sur le board ? »* La réponse était : on n'a rien prévu.

## Ce que le moteur fait aujourd'hui

**Rien.** Une unité tuée est retirée du plateau et **disparaît** :

```ts
match.board.withoutUnit(target.square)
```

Il n'en reste qu'un **événement**, `killed`, qui porte qui est mort, de quel camp et sur quelle case. L'écran le voit passer ; **la partie ne le garde pas**. Relire une partie depuis ses actions reconstruirait l'événement, mais rien dans l'état d'une partie ne dit « untel est mort ».

## Ce qui en dépend

Cinq choses du **Prêtre**, qui est au second palier *(PRD §13)* et n'est donc pas encore écrit :

| Ce qui en dépend | Ce qu'il lui faut |
|---|---|
| **Le trait du Prêtre** — *la case où meurt une de ses unités reste consacrée jusqu'à son prochain tour* | savoir **où** et **quand** |
| **Relève** — une unité alliée morte **ce tour-ci** revient sur sa case | qui, quand, où |
| **Résurrection** — une unité alliée morte **à n'importe quel moment** revient | qui, depuis le début |
| **Charnier** — un **minion ennemi** mort **ce tour-ci** revient sous ton contrôle | qui, quand, de quel camp |
| **Nécromancie** — un **minion ennemi** mort **à n'importe quel moment** revient | qui, depuis le début, de quel camp |

Aucune n'est écrite, et **le premier palier n'en a pas besoin** : ni le Chasseur ni le Mage ne ramènent qui que ce soit. La dette n'est donc pas urgente — elle est **inévitable**.

## L'idée à creuser

**Une pile de morts par camp.** Chaque fois qu'un minion meurt, il va sur la pile de son camp. Une carte qui ramène un mort pioche dans une de ces deux piles.

```
pile du camp bas     [ pikeman, archer ]
pile du camp haut    [ orc ]
```

**Et la nuance qui compte, posée en même temps que l'idée :** *« jouée mais plus sur le plateau »* ne veut **pas** dire *« morte »*. On peut très bien écrire un sort qui retire une unité du plateau et la **remet dans le deck** de son propriétaire. Une liste des cartes jouées avec un drapeau *vivante / morte* mélangerait donc deux choses différentes.

**Donc : une pile qui ne contient que des morts**, et rien d'autre. Ce qui quitte le plateau autrement ne l'approche pas.

## Ce qu'il faudra trancher

Rien de tout ça n'est décidé ; c'est le travail de l'étude.

1. **Que garde-t-on d'un mort ?** Son identifiant de carte suffit-il, ou faut-il aussi **la case** où il est tombé *(le trait du Prêtre en a besoin)* et **le tour** *(Relève et Charnier disent « ce tour-ci »)* ? *(Et ses bonus ? Voir « Garder les bonus d'un mort » plus bas.)*
2. **Les piles sont-elles visibles des deux joueurs ?** Au poker on voit la défausse ; à Hearthstone le cimetière n'est pas une zone jouable. Ici, tout est visible sur le plateau — une pile cachée serait la première information cachée du jeu après la main.
3. **Un héros mort y va-t-il ?** Non, par construction : quand un héros meurt, la partie est finie.
4. **Une unité ramenée est-elle la même pièce ?** Reprend-elle son identifiant, ou en reçoit-elle un neuf ? *(Le moteur numérote déjà les pièces invoquées, et un identifiant réutilisé a déjà causé deux défauts — relectures 3.2 et 3.7.)*
5. **La pile se vide-t-elle ?** Jamais, ou au bout de quelques tours ?
6. **Ramener depuis la pile l'en retire-t-il ?** Sinon le même mort revient trois fois.
7. **Le corps reste-t-il sur sa case ?** C'est l'autre forme possible, plus géométrique : au lieu d'une pile, un **objet de case** que les cartes visent — ce que le trait du Prêtre décrit déjà en parlant d'une **case** consacrée. Le moteur saura poser un objet de case à la story 3.8 *(le Piège)*, donc la brique existera.

## Ce que fait Duelyst — lu dans son code le 2026-10-03

Duelyst est le seul des trois moteurs clonés dans `inspiration/` qui joue sur une grille, et il est sous **CC0** : on a le droit d'en copier des lignes. Tout ce qui suit a été lu dans `inspiration/duelyst/app/sdk/`.

### La réponse courte : il n'y a pas de pile

**Duelyst ne garde aucune liste de morts.** Le mot `graveyard` n'apparaît qu'une fois dans tout son moteur, et c'est dans un fichier de textes d'ambiance (`app/sdk/cards/cardLore.coffee`). Ni `gameSession.coffee` ni `board.coffee` ne le connaissent.

À la place, **il recalcule la liste des morts chaque fois qu'une carte en a besoin, en relisant toute la partie depuis le début** :

```coffee
# app/sdk/gameSession.coffee — getDeadUnits
turns = [].concat(@getGameSession().getTurns(), currentTurn)
for turn, i in turns by -1
  for step in turn.getSteps()
    actions = actions.concat(step.getAction().getFlattenedActionTree())

for action in actions
  if action instanceof DieAction
    card = action.getTarget()
    if card instanceof Unit and card.getIsRemoved() and …
      deadUnits.push(card)
```

En clair : il parcourt **tous les tours**, et dans chaque tour **toutes les actions** — y compris celles qu'une action en a déclenché, ce que `getFlattenedActionTree` veut dire : « mets à plat l'arbre des actions ». Il ne garde que celles qui sont une mort (`DieAction`), et de chacune il prend la pièce visée.

Le commentaire posé juste au-dessus par ses auteurs : *« NOTE: this is an expensive method, so it is recommended that the return value be cached whenever possible! »* — « coûteuse, mettez son résultat de côté dès que possible ». **Les sept endroits qui l'appellent le font tous**, chacun dans son propre coin.

### Pourquoi lui peut se le permettre, et nous pas

C'est le constat qui décide, et il est net.

Une partie Duelyst **est** son historique : `gameSession` garde la liste de tous ses tours, chaque tour garde ses pas, chaque pas garde son action, et par-dessus ça `cardsByIndex` est *« master map of cards in this game »* — **toutes** les cartes de la partie, par numéro, jamais vidée. Une pièce morte y est encore ; elle porte juste `isRemoved: true` et ne figure plus dans la liste des unités du plateau.

Notre moteur, lui, ne garde que le présent. `play(match, action)` rend `{ match, events }`, et **personne ne conserve les `events`** : un `Match` porte le plateau, les camps, les réglages, les modificateurs, le tour, et c'est tout. Il n'y a ni historique à relire, ni annuaire des pièces.

**Donc la technique de Duelyst ne se transpose pas.** Soit on garde l'historique — un bouleversement de l'état d'une partie, de son écriture et de sa relecture —, soit **on tient une pile**. L'idée ouverte en haut de ce document est la bonne ; Duelyst ne l'infirme pas, il montre juste qu'un moteur qui garde tout n'en a pas besoin.

### Ce qu'il garde d'un mort : la pièce entière, par accident

Rien n'est rangé exprès. La pièce morte est l'objet de départ, encore dans l'annuaire, avec son drapeau `isRemoved` levé. **Sa dernière case est donc encore dessus** (`getPosition()` répond toujours) — mais **aucune carte ne la lit**.

### Trois exclusions, écrites dans la condition

| Ce qui ne compte pas comme mort | Comment c'est écrit |
|---|---|
| Le héros | `!card.getWasGeneral()` — et c'est **`was`**, pas `is` : une pièce qui a été héros *à un moment* ne compte jamais |
| Ce qu'une carte a invoqué | `!(card.getRarityId() is Rarity.TokenUnit)` — un jeton ne se ressuscite pas |
| Une pièce morte mais encore sur le plateau | `card.getIsRemoved()` — morte **et** réellement sortie |

*(« General » est le mot de Duelyst pour le héros.)*

### « mort ce tour-ci » et « mort depuis le début » : un seul mécanisme, une borne

C'est la trouvaille la plus directement utile. Les deux paliers ne sont pas deux codes : c'est **la même lecture, avec un argument qui dit où s'arrêter**.

```coffee
getDeadUnits: (playerId, searchUntilLastTurnOfPlayerId) ->
```

Il remonte les tours **à l'envers** (`for turn, i in turns by -1`) et s'arrête au dernier tour du joueur nommé. Sans cet argument, il va jusqu'au premier tour de la partie. Et « ce tour-ci » se dit donc, chez lui, **« depuis mon tour précédent »** — ce qui est la bonne borne, parce que c'est exactement la fenêtre pendant laquelle l'adversaire a pu tuer.

Les quatre cartes qui s'en servent, dans leur formulation d'origine *(`app/localization/locales/en/cards.json`)* :

| Carte | Ce qu'elle dit | La borne |
|---|---|---|
| **Keeper of the Vale** | *« Summon a random friendly minion destroyed **this game** nearby this minion »* | depuis le début |
| **Death Knell** | *« Summon all friendly non-token Arcanysts destroyed **this game** nearby »* | depuis le début |
| **Nether Summoning** | *« Summon 2 non-token minions destroyed **since the end of your last turn** nearby »* | depuis mon tour précédent, **les deux camps** |
| **Corpse Combustion** | *« Summon all friendly minions with Dying Wish destroyed **since your last turn** on random spaces »* | depuis mon tour précédent, mes morts |

Nos quatre cartes du Prêtre tombent exactement dans ces deux cases : **Relève** et **Charnier** sur la borne courte, **Résurrection** et **Nécromancie** sans borne. Et **Charnier**, qui ramène un minion *ennemi*, a son jumeau chez Duelyst : Nether Summoning ne filtre pas le camp.

### Ramener n'épuise pas les morts

**Chez Duelyst, le même mort peut revenir autant de fois qu'on a de cartes pour le ramener.** La pièce morte reste `isRemoved` pour toujours, et ressusciter n'y change rien : la carte fabrique **une copie** et laisse l'originale dans l'annuaire.

Le seul dédoublonnage est **à l'intérieur d'une seule résolution** : Nether Summoning, qui en ramène deux, retire le premier de **sa copie locale** de la liste —

```coffee
@_private.deadUnits.splice(whichEntity,1) # remove this unit from the list of dead units (don't summon the same one twice)
```

— et cette copie est jetée en fin de résolution. La preuve que ce n'est pas une pile qui se vide : `ModifierMyAttackWatchSummonDeadMinions` relit la liste **à chaque attaque**, toujours complète.

### Une unité ramenée est une pièce neuve, aux valeurs imprimées

`createNewCardData()` ne recopie que l'identifiant de la carte, plus les modificateurs *devenus partie de la carte elle-même*. Le commentaire est explicite : *« this will not and should not copy non-inherent modifiers (ex external buffs) »* — **ce qu'un autre lui avait donné ne revient pas avec elle**. Elle reçoit un numéro neuf et arrive comme si on la posait de la main.

### Aucun mort ne revient sur sa case

Les sept endroits qui ramènent un mort choisissent sa case **autrement** : les trois voisines par trois autour de celui qui lance *(`PATTERN_3x3`)*, autour du héros, ou n'importe où sur le plateau. **La case où la pièce est tombée n'est jamais relue.**

Autrement dit : le trait du Prêtre — *la case où meurt une de ses unités reste consacrée* — n'a **aucun précédent** chez Duelyst. C'est à nous de l'inventer, et c'est la seule des cinq choses du kit qui demande de garder **une case**, pas seulement une carte.

### Ce que ça répond à nos sept questions

| | Chez Duelyst | Ce que ça nous suggère |
|---|---|---|
| **1.** Que garde-t-on ? | La pièce entière, par effet de bord. Sa case survit mais personne ne la lit ; le **tour** n'est pas gardé non plus — il est déduit de l'endroit où la mort se trouve dans l'historique | Nous n'avons pas d'historique : il faut écrire **l'identifiant de la carte, le tour, et la case** — les trois, explicitement |
| **2.** Les piles sont-elles visibles ? | Entièrement. Tout le monde relit le même historique, et les cartes qui en sortent un le tirent **au sort** | Reste à trancher, mais rien chez lui ne plaide pour cacher |
| **3.** Le héros y va-t-il ? | **Non**, exclu dans la condition — et même « a été héros une fois » suffit à exclure | Confirmé : non |
| **4.** Même pièce ou pièce neuve ? | **Pièce neuve**, aux valeurs imprimées, numéro neuf, sans ce qu'on lui avait donné | À prendre tel quel : ça règle la question, et ça évite le défaut de l'identifiant réutilisé (relectures 3.2 et 3.7) |
| **5.** La pile se vide-t-elle ? | Jamais | Lui n'a rien à vider. Chez nous la question reste entière |
| **6.** Ramener en retire-t-il ? | **Non** — sauf à l'intérieur d'une même carte, pour ne pas ramener deux fois le même d'un coup | Lui l'assume : ses cartes de résurrection sont rares et coûteuses. Chez nous, **retirer** reste plus lisible et évite de borner chaque carte. À trancher |
| **7.** Le corps reste-t-il sur sa case ? | **Non.** Rien n'est posé sur le plateau quand une pièce meurt | La forme « objet de case » n'a pas de précédent ici. Mais notre trait du Prêtre, lui, a besoin de la case — donc la pile doit la porter |

### Ce qu'on prend, ce qu'on laisse

**On prend :**

- **Les deux bornes, un seul mécanisme.** « Depuis mon tour précédent » et « depuis le début » sont la même lecture avec un argument. Nos quatre cartes du Prêtre s'y rangent sans rien inventer.
- **Les deux exclusions** : ni le héros, ni ce qu'une carte a invoqué.
- **La pièce revient aux valeurs imprimées, avec un identifiant neuf**, et sans ce qu'on lui avait donné.

**On laisse :**

- **La reconstruction par l'historique** : notre partie ne garde pas son passé, donc ce n'est pas une option. **Une pile, bien une pile.**
- **Le hasard.** Duelyst tire au sort le mort et sa case. Chez nous le joueur choisit — c'est un jeu à information ouverte, et nos cartes visent avec un `Target`.
- **Les morts qui reviennent indéfiniment.** Lui n'a pas le choix ; nous l'aurons.

## Garder les bonus d'un mort — posé le 2026-10-03

La question : *« si jamais un jour on a besoin de savoir si un minion mort possédait tel ou tel bonus, est-ce faisable de conserver les bonus et les malus associés à ce minion ? »*

**Oui, et c'est déjà à moitié vrai aujourd'hui, par accident.** Quand une unité meurt, le moteur retire son corps du plateau (`board.withoutUnit`) et **ne touche pas** à `match.modifiers`. Les modificateurs écrits sur elle restent dans la liste jusqu'à leur date : `modifiersLetGo` les enlève à l'échéance, **jamais** parce que leur porteuse est morte. Donc pendant un tour ou deux, ce que ce mort portait est encore lisible — sans que personne l'ait voulu.

### Deux formes, deux prix

**A — la pile garde l'unité telle qu'elle était en mourant.**

La moins chère, et de loin. `boardInForce(match)` rend déjà les unités avec leurs valeurs **effectives** : l'imprimé, puis le terrain, puis les auras, puis les modificateurs. Mettre **cette** unité dans la pile au lieu du seul identifiant de sa carte est une ligne de plus.

Ce qu'on sait alors : *il avait 4 de portée en mourant*. Ce qu'on ne sait pas : **pourquoi** — l'imprimé, la colline sous ses pieds, ou l'Œil du chasseur.

**B — la pile garde en plus les modificateurs qui étaient écrits sur elle.**

On sait pourquoi, et ça coûte deux choses.

1. **Un modificateur porte `until`, une date qui sera déjà passée** quand on relira la pile. C'est donc une archive, pas quelque chose qu'on rapplique tel quel : ramener une pièce *avec* ses bonus demanderait de recalculer des dates neuves, et de trancher pour chacun s'il repart à zéro ou s'il est perdu.
2. **Le même fait écrit deux fois** — l'unité effective le dit déjà. Un fait, un endroit.

### Ce qu'on en fait

**A maintenant, B seulement le jour où une carte le demande.** Et il y a un précédent mesuré contre B : Duelyst refuse explicitement de ramener les bonus d'un mort, et son commentaire le dit comme une règle — *« this will not and should not copy non-inherent modifiers (ex external buffs) »*. Chez lui, un mort revient **aux valeurs imprimées**.

Savoir ce qu'un mort portait et le lui **rendre** sont deux questions séparées. La première est bon marché ; la seconde ouvre les dates, et attendra une carte qui la réclame.

### Le piège des identifiants, à ne pas rater

`freshId` — ce qui choisit le numéro d'une pièce invoquée — évite déjà tous les numéros qui apparaissent dans `match.modifiers`. Mais une fois les modificateurs du mort partis à l'échéance, **son numéro redevient libre**.

Donc : **la pile doit entrer dans la liste que `freshId` évite.** Sinon une pièce neuve reçoit le numéro d'un mort, et si un modificateur de ce mort traîne encore, elle en hérite. C'est le défaut des relectures 3.2 et 3.7, en pire — là il se verrait en partie.

## Quand

**Avant la première carte qui ramène un mort**, et pas plus tôt. Concrètement : avant l'epic qui ouvrira le Prêtre et le Druide *(second palier, PRD §13)*, qui n'est pas encore écrite.

La forme attendue : une **epic**, pas une story isolée — ça touche l'état d'une partie, donc sa relecture, son écriture, et la commande qui la rejoue.

Ce qui reste à lire avant de l'écrire : **Fireplace** et **SabberStone**, les deux moteurs Hearthstone de `inspiration/`, qui ont un vrai cimetière là où Duelyst n'en a pas. Attention, **ils sont sous AGPL** : on les lit pour comprendre, on n'en copie **pas une ligne** — contrairement à Duelyst, qui est sous CC0.
