# Piste — les râles d'agonie, et les combos qu'ils portent

> **Ouverte le 2026-10-03**, à la conception du **Druide noir**. Ce n'est ni une epic ni une story : c'est une famille de cartes à exploiter, et un manque du moteur à combler avant.
>
> Elle vient d'une demande : *« il faudra d'autres mécaniques de râles d'agonie pour ce Druide noir, on va l'exploiter pour créer des combos. »*

## Un **râle d'agonie**, c'est quoi

**Ce qu'une pièce fait en mourant.** On la tue, et quelque chose arrive : un corps pousse, un terrain apparaît, une carte est piochée. Le mot vient de Hearthstone *(« Deathrattle »)* ; Duelyst l'appelle *« Dying Wish »*.

C'est la mécanique qui **retourne l'incitation du jeu** : d'habitude on protège ses pièces, là on veut qu'elles meurent. Dans un jeu où tout se décide en cases fermées, une pièce qu'on ne gagne rien à tuer est une pièce très embarrassante.

## Ce que le moteur ne sait pas faire

**Rien dans `packages/engine` ne sait dire « quand ceci arrive, fais cela »** — mesuré le 2026-10-03 : aucun déclencheur, aucun râle. Les modificateurs tiennent un **état** pendant un temps *(ADR-15)* ; aucun ne réagit à un **événement**.

**Et quatre cartes déjà écrites l'attendent :**

| Carte | Ce qu'elle attend |
|---|---|
| **Piège** *(Chasseur blanc)* | qu'un minion ennemi **entre** sur la case |
| **Cycle** *(Druide blanc)* | qu'une de tes unités **meure** |
| **Nécrose** *(Druide noir)* | qu'un minion ennemi **meure** |
| **Vieille souche** *(Druide noir)* | que **n'importe quelle** unité meure |

Le **Piège** est déjà le point dur reconnu de la [story 3.8](../implementation-artifacts/STORY-3.8-les-sorts-du-chasseur-et-du-mage.md) — *« poser sur le plateau une chose qui se déclenche toute seule »*. C'est le même manque, et il porte quatre cartes au lieu d'une. **Le déclencheur mérite sa propre story**, plutôt que d'être bricolé dans la 3.8 pour un Piège.

## Comment Duelyst le fait — lu le 2026-10-03

**Cinquante et un** râles, et **une seule** classe de base — `app/sdk/modifiers/modifierDyingWish.coffee` :

```coffee
onAction: (e) ->
  action = e.action
  # quand notre pièce est morte
  if action instanceof DieAction and action.getTarget() is @getCard() and @getCard().getIsRemoved()
    @onDyingWish(action)
```

**Un modificateur qui écoute le flux des actions.** Chez Duelyst, tout « quand ceci arrive » est un modificateur avec un crochet `onAction` ; le râle n'est pas un cas particulier, c'est une sous-classe. *(Duelyst est dans le domaine public : ses auteurs ont renoncé à tous leurs droits, on peut en copier des lignes sans rien demander. Fireplace et SabberStone, eux, obligeraient à publier notre propre code sous la même licence — on les lit, on n'en copie rien.)*

C'est l'architecture à retenir : **le déclencheur n'est pas un effet de carte, c'est un modificateur qui regarde passer les actions.** Chez nous les modificateurs existent déjà *(`Match.modifiers`, ADR-15)* — il leur manque de pouvoir réagir.

**Les 51 de Duelyst, ceux qui se transposent chez nous** *(les autres parlent de dégâts, de points de vie ou de mana)* :

| Le leur | Ce que ça donne chez nous |
|---|---|
| `SpawnEntity`, `SpawnEntityAnywhere`, `SpawnEntityNearbyGeneral` | un **corps** pousse en mourant — c'est notre *Cycle* |
| `SpawnTile`, `SpawnTileAnywhere` | **laisser du terrain derrière soi** en mourant — pour le Druide noir, pourrir sa propre case |
| `SpawnEgg` | laisser un **œuf** qui éclôt plus tard |
| `RespawnEntity` | **elle revient elle-même** |
| `DispelNearestEnemy`, `DispelAllEnemyMinions` | en mourant, **annuler le contrôle** ennemi — notre `controlsNothing` |
| `DrawCard`, `PutCardInHand`, `AddCardToDeck` | la pioche, qu'on a |
| `ReduceManaCostOfDyingWish` | **une carte qui rend les autres râles moins chers** — le combo gardé le 2026-10-02 |
| `DrawMinionsWithDyingWish` | piocher tous ses porteurs de râle |
| `DestroyRandomEnemyNearby` | en mourant, **tuer un voisin** |

## Les combos de Hearthstone, et ce qu'ils donneraient ici

Lus dans la base complète *(`inspiration/SabberStone/…/CardDefs.xml`, 8303 cartes)*. **Cinq formes**, et aucune ne parle de dégâts ni de points de vie — elles se transposent toutes :

| La forme | Hearthstone | Ce que ça donne chez nous |
|---|---|---|
| **L'œuf** — un corps bon marché qui ne vaut que mort | *Nerubian Egg* **2** : en mourant, invoque un 4/4 · *Scarab Egg* **2** : trois corps · *Devilsaur Egg* **3** | Un corps à **1** dont la mort fait pousser une vraie pièce. **L'adversaire ne gagne rien à le tuer**, et il ferme une case en attendant |
| **Déclencher soi-même** | *Play Dead* **1** : déclenche le râle d'un de tes minions · *Terrorscale Stalker* **3** · *Necrium Vial* **5** : deux fois | **Le cœur du combo.** Une carte qui fait râler une pièce **sans la tuer**. À 1, c'est peu cher, et c'est ce qui transforme une famille de cartes en moteur |
| **Deux fois** | *Baron Rivendare* **4** : tes râles se déclenchent **deux fois** | Un multiplicateur pur, posé sur le plateau. La pièce à tuer en priorité, donc une pièce qui se défend |
| **Tout de suite en arrivant** | *Spiritsinger Umbra* **4** : après avoir invoqué un minion, déclenche son râle | Chaque invocation paie **deux fois**. Très fort, très lisible |
| **Tous d'un coup** | *N'Zoth* **10** : invoque tous tes porteurs de râle morts dans la partie · *Da Undatakah* **8** : reprend les râles de 3 morts | **Demande la pile des morts** — voir [`piste-pile-des-morts.md`](./piste-pile-des-morts.md). C'est la carte de fin de partie du Druide noir |

**Et une sixième, qui règle un problème qu'on a déjà :**

> *Carnivorous Cube*, **5** : « Cri de guerre : détruis un de tes minions. **Râle d'agonie** : invoque deux copies de lui. »

C'est **exactement notre Décomposition** — tuer une de ses unités pour en obtenir deux — et Hearthstone la facture **5**, avec le gain **repoussé** à la mort du Cube. Le sacrifice y est réel : il faut perdre **deux** pièces, et l'adversaire peut jouer autour. Chez nous elle coûtait **1** et payait tout de suite. *(Remise à 2 le 2026-10-03 ; le gain repoussé reste une piste si 2 ne suffit pas.)*

## Le tirage au sort est acté

**Les spores poussent sur une case tirée au sort, pas sur une case cliquée** — [ADR-18](../Docs/architecture.md), le 2026-10-03. La raison est une raison de joueur : un spore qui pousse à chaque mort, désigné au clic, c'est **un clic par tour, tous les tours**, pour une carte posée une fois.

La graine vit dans la partie, donc rejouer une partie depuis ses actions redonne la même partie, et un test choisit sa graine. La mécanique est dans la [story 3.10](../implementation-artifacts/STORY-3.10-le-declencheur.md), avec le déclencheur.

## Ce qu'il faudra trancher

1. **Le déclencheur est-il un modificateur qui écoute, comme chez Duelyst ?** C'est la forme qui marche, elle s'appuie sur ce qu'on a, et elle sert aussi le Piège.
2. **Quels événements peuvent déclencher ?** Une mort, une entrée sur une case, une invocation, un début de tour. **La liste doit être fermée** — un déclencheur sur n'importe quoi est impossible à relire.
3. **Un râle peut-il en déclencher un autre ?** Une cascade. Duelyst met l'arbre des actions à plat pour ça. **Et il faut une borne**, sinon deux cartes se déclenchent l'une l'autre sans fin.
4. **Un râle se déclenche-t-il quand la pièce meurt autrement qu'en combat** — téléportée hors du plateau, remplacée ? Chez Duelyst la condition est double : l'action est une mort **et** la pièce est réellement sortie.
5. **L'œuf à 1 est-il acceptable ?** Un corps que l'adversaire ne gagne rien à tuer change la lecture du plateau. C'est l'idée la plus forte de la liste, et la plus à surveiller.

## Quand

**Le déclencheur avant les cartes**, et il porte déjà quatre cartes dont une du premier palier *(le Piège)*. Les combos, eux, viennent avec le Druide noir, au second palier.
