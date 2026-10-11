# Étude — comment un moteur de cartes empêche une suite de réactions de tourner sans fin

> Enquête demandée le 2026-10-10, à la relecture de la story 3.10. Dépôts lus dans `inspiration/`, hors du dépôt git de ce projet, dans leur version du 2026-09.
> Conventions, les mêmes que [`etude-lichess.md`](./etude-lichess.md) : **PRENDRE** = à transposer chez nous · **LIRE** = bonne architecture, mais on réécrit · **IGNORER** = hors sujet chez nous.

---

## 0. Ce que les licences autorisent — à lire avant le reste

| Dépôt | Licence | Ce qu'on a le droit d'en faire |
|---|---|---|
| `inspiration/duelyst` — OpenDuelyst | **CC0**, c'est-à-dire **dans le domaine public** : les auteurs ont renoncé à tous leurs droits | **Tout, copie comprise.** Mais c'est du CoffeeScript : c'est l'architecture qui vaut |
| `inspiration/SabberStone` | **AGPL-3**, c'est-à-dire **une licence qui contamine** : copier une ligne nous obligerait à publier tout notre code sous la même licence | **Lire seulement.** On comprend, on décrit avec nos mots, on réécrit de zéro |
| `inspiration/fireplace` | **AGPL-3**, même chose | **Lire seulement** |

**Dans cette étude, les seuls extraits de code recopiés viennent de Duelyst.** Pour SabberStone et Fireplace, tout est dit avec mes mots et chaque affirmation porte le fichier et la ligne où on peut aller vérifier.

---

## 1. La question

Quand une carte réagit à ce qui arrive, ce qu'elle fait peut faire réagir une autre carte : **comment ces trois moteurs empêchent-ils que ça tourne indéfiniment, et que montrent-ils au joueur quand ils arrêtent ?**

---

## 2. Ce que j'ai lu

### OpenDuelyst — lu en premier, c'est le seul des trois qui joue sur une grille

| Fichier | Lignes | Ce que j'y ai cherché |
|---|---|---|
| `inspiration/duelyst/app/sdk/gameSession.coffee` | 3607 | **lu en entier la partie qui exécute les actions** (lignes 1495-1960) et la partie qui distribue les événements (562-680). Le reste, survolé |
| `inspiration/duelyst/app/sdk/modifiers/modifier.coffee` | 2350 | **lu en entier les deux mécanismes qui m'intéressent** : la distribution des événements (251-285) et le garde-fou (1721-1740, 2060-2110). Le reste — 2000 lignes de calcul de caractéristiques et d'auras — survolé |
| `inspiration/duelyst/app/sdk/actions/action.coffee` | 911 | la chaîne « qui a provoqué cette action » (513-610) |
| `inspiration/duelyst/app/common/config.js` | 1380 | **cherché un plafond, il n'y en a aucun** sur les réactions enchaînées |
| `modifiers/modifierDyingWish.coffee` | 36 | un râle d'agonie, en entier |
| `modifiers/modifierDeathWatchSpawnEntity.coffee` | 58 | « à chaque mort, invoque une créature » — en entier, c'est exactement notre *Nécrose* |
| `modifiers/modifierOpeningGambit.coffee` | 51 | le « quand cette carte est jouée » — en entier |
| `actions/playCardSilentlyAction.coffee` | 29 | en entier |
| `modifiers/modifierMyAttackWatchGamble.coffee` | 39 | en entier — **la seule carte du jeu qui désactive le garde-fou**, et elle dit pourquoi |

**Ce que je n'ai pas lu de Duelyst :** les 718 fichiers de `modifiers/` un par un. J'ai échantillonné par recherche de texte — les 322 fichiers dont le nom contient `Watch` (« réagit quand ») sont tous bâtis sur la même classe de base, et seuls **trois** touchent au garde-fou (`modifierMyAttackWatchGamble`, `modifierOverwatch`, `modifierSentinelOpponentSummon`). Les 715 autres ne le mentionnent pas, donc ils l'héritent tel quel.

### SabberStone

| Fichier | Lignes | Ce que j'y ai cherché |
|---|---|---|
| `inspiration/SabberStone/SabberStoneCore/src/Model/Game.cs` | 1454 | la boucle qui résout les morts et les réactions (1086-1221) |
| `.../src/Model/TaskProcessor.cs` | 304 | la file d'attente des effets, en entier |
| `.../src/Triggers/Trigger.cs` | 618 | comment une réaction part (240-330) |
| `.../src/Model/TriggerManager.cs` | 399 | comment les événements sont distribués |
| `.../src/Model/TaskQueue.cs` | 162 | **entièrement mis en commentaire** : c'est une ancienne version, remplacée par `TaskProcessor.cs` |

**Ce que je n'ai pas lu :** les 20 000 lignes de `CardSets/` (la définition des cartes). J'ai cherché par texte un plafond, une limite, une protection : rien.

### Fireplace

| Fichier | Lignes | Ce que j'y ai cherché |
|---|---|---|
| `inspiration/fireplace/fireplace/game.py` | 462 | **lu en entier** — c'est là qu'est toute la mécanique d'enchaînement |
| `inspiration/fireplace/fireplace/entity.py` | 169 | **lu en entier** |
| `inspiration/fireplace/fireplace/actions.py` | 2252 | la distribution des événements (164-190) et une action complète en exemple (`Attack`, 225-290) |

### Chez nous

`implementation-artifacts/STORY-3.10-le-declencheur.md`, `implementation-artifacts/HANDOVER-STORY-3.10.md`, `packages/engine/src/match/triggers.ts` (379 lignes, en entier), `packages/engine/src/cards/trigger.ts` (131 lignes, en entier), `packages/engine/src/match/rules.ts`, `packages/rules/default.json`, les tests de cascade de `packages/engine/src/match/triggers.test.ts`, et les ADR-02, 04, 05, 15 de `Docs/architecture.md`.

---

## 3. OpenDuelyst — un garde-fou qui n'est pas un chiffre

### 3.1 D'abord, la forme : une file d'attente, pas un appel récursif

Chez Duelyst, une action jouée ne s'appelle pas elle-même. Elle est **mise dans une liste**, et une boucle vide la liste :

```coffee
# gameSession.coffee:1665-1680
_executeStepQueue: (actionQueue) ->
    if @_private.step? and !@_private.actionQueue? and actionQueue?
      @_private.actionQueue = actionQueue
      while actionQueue.length > 0
        actionToExecute = actionQueue[0]
        @_executeActionForStep(actionToExecute, @_private.step)
        actionQueue.shift()
      @_endStep(@_private.step)
```

*(CC0, recopiable.)* Une carte qui réagit n'appelle donc rien : elle **ajoute une action à la fin de la liste** (`gameSession.coffee:1600`), et la boucle y arrivera. Conséquence : une suite de mille réactions ne fait pas déborder la pile d'appels du langage — elle fait juste une liste de mille entrées. **Nous avons déjà cette forme** : `triggered()` dans `packages/engine/src/match/triggers.ts:89-117` est une boucle `for`, pas une fonction qui s'appelle elle-même.

### 3.2 Ensuite, le vrai mécanisme : **une carte ne réagit jamais à ce que sa propre réaction a provoqué**

C'est la trouvaille de cette étude. Deux fonctions, dix-neuf lignes, dans `modifiers/modifier.coffee` :

```coffee
# modifier.coffee:1721-1740 — CC0, recopiable
getIsAncestorForAction: (action) ->
    if action?
      triggeringModifier = action.getTriggeringModifier()
      if @ == triggeringModifier
        return true
      else
        return @getIsAncestorForAction(action.getResolveParentAction())
    return false

getCanReactToAction: (action) ->
    appliedByAction = @getAppliedByAction()
    if appliedByAction? and appliedByAction.getTarget() != @getCard()
      return appliedByAction.getIndex() < action.getIndex() and !@getIsAncestorForAction(action)
    else
      return !@getIsAncestorForAction(action)
```

**En clair.** Chaque action du jeu retient deux choses : **quelle carte l'a provoquée** (`getTriggeringModifier`) et **de quelle action elle découle** (`getResolveParentAction`, posé en `gameSession.coffee:1571-1574`). On obtient une chaîne de causes : *cette mort découle de cette invocation, qui découle de cette autre mort, qui découle du sort que le joueur a lancé.*

Avant de laisser une carte réagir, Duelyst **remonte cette chaîne**. Si la carte s'y trouve déjà — si c'est elle qui, trois crans plus haut, a mis la machine en marche — **elle ne réagit pas**. C'est le test `getCanReactToAction`, appelé aux quatre moments où une carte peut réagir (`modifier.coffee:2080`, `2092`, `2099`, `2106`).

**Et ça règle exactement l'exemple qui a soulevé la question.** Prenons les deux cartes dont on parle : **A** = *« quand une pièce meurt, invoque une créature »*, posée sur une pièce P ; **B** = *« quand une créature arrive, tue une pièce »*, posée sur une pièce Q.

| | Ce qui arrive | La chaîne des causes | Ce que Duelyst décide |
|---|---|---|---|
| 1 | une pièce meurt | *(le coup du joueur)* | **A réagit** : une créature est invoquée |
| 2 | la créature arrive | invocation ← provoquée par **A** | **B réagit** : la créature est tuée |
| 3 | la créature meurt | mort ← tuerie par **B** ← invocation par **A** | **A ne réagit pas** : A est dans la chaîne. **Fin.** |

La suite s'arrête d'elle-même à la troisième réaction, **sans aucun plafond**, et par une règle qu'un joueur peut lire.

### 3.3 La preuve que ce garde-fou existe et qu'il mord : la seule carte qui le désactive

Il y a dans tout Duelyst **une** carte dont l'intérêt est précisément de s'enchaîner avec elle-même — *« chaque fois que cette créature attaque, une chance sur deux qu'elle attaque encore »*. Elle est obligée de rouvrir la porte à la main, et son auteur l'écrit noir sur blanc :

```coffee
# modifierMyAttackWatchGamble.coffee:35-37 — CC0
# special case - this needs to be able to react to attack actions that it creates (so it can keep chaining attacks)
getCanReactToAction: (action) ->
    return super() or action instanceof ForcedAttackAction and @getIsAncestorForAction(action)
```

*Cas particulier : cette carte doit pouvoir réagir aux attaques qu'elle crée elle-même, pour continuer à enchaîner.* Et cette carte-là **n'a aucune limite du tout** : elle s'arrête quand le tirage au sort le dit (`Math.random() > .5`, ligne 18). Une chance sur deux à chaque réaction : vingt réactions de suite ont une chance sur un million. Le moteur accepte donc, pour une carte et une seule, une terminaison qui n'est que probable.

### 3.4 Un troisième garde-fou, discret mais important : une créature invoquée par une réaction ne joue pas sa carte

Chez Duelyst, une créature posée sur le plateau **par une réaction** est posée *« en silence »*, et le commentaire de la carte-type le dit :

```coffee
# modifierDeathWatchSpawnEntity.coffee:17 — CC0
spawnSilently: true # most reactive spawns should be silent, i.e. no followups and no opening gambits
```

Techniquement, le « quand cette carte est jouée » ne part que si l'action en cours est bien *un joueur qui joue cette carte* :

```coffee
# modifierOpeningGambit.coffee:40 — CC0
if !executingAction? or (executingAction instanceof PlayCardAction and executingAction.getCard() == @getCard())
```

Une créature arrivée par une réaction passe par `PlayCardSilentlyAction`, qui n'est pas un `PlayCardAction` — donc son propre effet d'arrivée ne part pas. C'est une **coupure de branche** : sans elle, invoquer une créature pourrait déclencher tout ce que sa carte sait faire, et l'arbre des réactions doublerait de largeur à chaque étage.

**Nous avons déjà ce garde-fou par construction**, et personne ne l'a décidé : chez nous `summon` pose l'unité sur le plateau, un point (`packages/engine/src/match/spell.ts:308-322`). Le sort d'une carte ne part que quand un joueur la joue. **Ça vaut d'être écrit comme une décision**, sinon quelqu'un ajoutera un jour un effet « la créature invoquée joue sa carte » sans voir ce qu'il ouvre.

### 3.5 Et un quatrième : la partie finie arrête tout

```coffee
# gameSession.coffee:1524-1527 — CC0
# don't allow any actions if the game is over
if @status == GameStatus.over
  return
```

**Nous l'avons aussi**, et c'est un test de la story 3.10 (`triggers.test.ts:622-639` : *« une partie finie ne déclenche rien, pas même un râle d'agonie sur le héros qui vient de mourir »*).

### 3.6 Ce que Duelyst n'a pas : aucun plafond, nulle part

J'ai cherché un chiffre de trois façons : par nom (`MAX_`, `LIMIT`, `depth`, `recursion`) dans tout `app/sdk/`, dans les 1380 lignes de `app/common/config.js`, et par comparaison numérique dans `gameSession.coffee` et `step.coffee`. **Il n'y en a pas.** Les seuls plafonds du jeu sont de règle — 9 cristaux, 6 cartes en main, 3 artefacts, 40 cartes de deck.

Duelyst a donc tourné des années en production **sans jamais compter les réactions enchaînées**. Sa protection est la chaîne des causes, plus un plateau fini de 9 × 5 cases.

---

## 4. SabberStone — aucune protection, et une boucle qui tourne jusqu'à ce que rien ne bouge plus

*(AGPL : tout ce qui suit est décrit avec mes mots, aucune ligne n'est recopiée.)*

**Ce que fait SabberStone**, dans `Model/Game.cs:1191-1221` : après chaque action, il refait trois choses dans l'ordre — il recalcule les auras, il laisse réagir ce qui réagit aux créatures arrivées, puis il entre dans une boucle *« tant qu'il reste des morts à traiter »*. Chaque passage de cette boucle ramasse les morts, fait partir leurs râles d'agonie, vide la file d'attente des effets, et recommence si de nouveaux morts sont apparus entre-temps. **La boucle n'a pas de compteur.** Sa condition d'arrêt est *« plus personne n'est mort »*, et rien d'autre.

La file d'attente elle-même (`Model/TaskProcessor.cs`, la classe `TaskQueue`) est une pile de files : un effet qui en provoque d'autres ouvre une nouvelle file, qui se vide avant qu'on revienne à la précédente. **Aucune profondeur n'est comptée**, et aucun commentaire du fichier ne parle du problème.

**Ce qui borne vraiment SabberStone, ce sont deux faits de règle, pas une protection :**

1. **Le plateau ne tient que sept créatures** — `MAX_MINIONS_ON_BOARD = 7`, `Model/Game.cs:65`. Une invocation sur un plateau plein échoue, et la suite s'épuise. C'est le vrai plafond de Hearthstone : *« l'enchaînement s'arrête parce qu'il n'y a plus de place »*.
2. **Une réaction peut se retirer après son premier départ** — `RemoveAfterTriggered`, `Triggers/Trigger.cs:61` et `304`. Ça se décide **carte par carte**, pas globalement : c'est le mot d'une carte, pas une règle du moteur.

**Un détail qui vaut pour nous :** SabberStone trie les morts avant de les traiter, **dans l'ordre où les pièces ont été jouées** (`Model/Game.cs:1099`). C'est exactement la décision que la story 3.10 a prise sous une autre forme — chez nous l'ordre est *la case la plus petite d'abord*. L'important est le même : **l'ordre est écrit, il ne dépend pas de la façon dont le moteur empile sa liste.**

**Ce qu'il n'y a pas dans SabberStone :** rien qui ressemble à la chaîne des causes de Duelyst. Les réactions sont de simples abonnements du langage C# (`Model/TriggerManager.cs:75-125`), et une carte peut parfaitement réagir à ce qu'elle a elle-même provoqué. Si deux cartes se répondent sans qu'une place manque, **SabberStone tourne jusqu'à ce que la machine s'arrête.**

---

## 5. Fireplace — la récursion, et un plantage pour seule limite

*(AGPL : décrit avec mes mots.)*

Fireplace est l'inverse de Duelyst sur la forme : **il s'appelle lui-même.** Jouer une carte ouvre un bloc (`fireplace/game.py:145-154`), qui exécute des effets, dont l'un diffuse un événement à **toutes** les cartes de la partie — plateau, mains et pioches comprises (`fireplace/actions.py:164-176`) —, et chaque carte qui réagit ouvre à son tour un bloc. La pile d'appels de Python grandit à chaque réaction.

Il y a bien un compteur, `_action_stack` (`fireplace/game.py:58`, `130`, `139`), mais **il ne sert pas à limiter** : il sert à savoir quand la pile est revenue à zéro, moment où Fireplace recalcule les auras et traite les morts (`game.py:140-142`). On ne le compare jamais à un maximum.

Je l'ai vérifié par recherche : ni `setrecursionlimit`, ni `RecursionError`, ni aucun plafond de réactions dans tout `fireplace/`. Les seuls maximums du fichier sont de règle : sept créatures sur le plateau, cinq secrets (`game.py:36-37`).

**Donc, si deux cartes de Fireplace se répondent sans fin, Python finit par refuser d'empiler un appel de plus et la partie plante** — sans message, sans événement, sans rien dire au joueur. C'est le plus mauvais des trois comportements, et c'est aussi un **argument direct pour notre choix d'une boucle plutôt que d'un appel récursif** : le même programme, écrit en boucle, aurait tourné pour l'éternité ; écrit en récursion, il s'arrête par accident, au bout d'un nombre de réactions qui dépend du langage et pas du jeu.

**Un mot de carte à retenir quand même :** une réaction de Fireplace peut être marquée *« une seule fois »* (`once`), et elle se désabonne après son premier départ (`fireplace/entity.py:86-87`). Même idée que le `RemoveAfterTriggered` de SabberStone : un bornage **par carte**.

---

## 6. Que se passe-t-il quand la limite est atteinte ? — la moitié de la question qui nous manquait

**Aucun des trois n'a de limite à atteindre.** Donc la question se retourne : *que font-ils quand quelque chose ne peut pas avoir lieu ?* Parce que c'est là qu'on voit leur geste.

| Moteur | Ce qui arrive | Ce que le joueur en sait |
|---|---|---|
| **Duelyst** | une action refusée pendant un événement qui l'interdit est **jetée en silence**, avec une ligne de journal technique mise en commentaire (`gameSession.coffee:1531-1534`). Idem pour une action sur une partie finie (`1524-1527`) | **rien** |
| **SabberStone** | un effet qui échoue écrit dans le journal *« Something really bad happend during proccessing, please analyze! »* et la boucle continue (`Model/Game.cs:1182`). En version de mise au point, l'exception est relancée avec le nom de l'effet (`Model/TaskProcessor.cs:239-247`) | **rien**, ou un plantage |
| **Fireplace** | Python refuse l'appel suivant | **rien**, la partie plante |

**Verdict sur notre `cascadeStopped` : c'est le bon geste, et c'est mieux que les trois.** Mais il faut être honnête sur ce que ça prouve : aucun des trois n'a eu à inventer ce geste, parce qu'aucun n'a de plafond. Notre événement ne copie donc personne — il vient de notre propre règle *« un refus est une réponse, et la partie continue »*, et il la respecte : la cascade s'arrête, elle le dit, la partie continue.

Un point reste ouvert et il n'est pas tranché par cette étude : **`cascadeStopped` ne dit pas ce qui n'a pas eu lieu.** Il dit *« ça s'est arrêté après N réactions »*. Si l'écran veut afficher *« le spore n'a pas poussé »*, il lui manque l'information. C'est un choix à faire quand l'écran existera, pas maintenant.

---

## 7. Le vrai Hearthstone et sa limite « autour de 80 ou 100 » — **je ne l'ai pas trouvée**

La consigne était de le vérifier dans le code et de ne rien écrire de mémoire. Je l'ai cherchée :

- par comparaison numérique autour des mots de réaction, dans les trois dépôts ;
- dans `inspiration/SabberStone/docs/` (dossiers `hslogs`, `readme`, `wiki`) et dans son `README.md`, aux mots *loop*, *infinit*, *cap* ;
- dans les 1380 lignes de réglages de Duelyst.

**Rien.** Aucun des trois dépôts ne mentionne un plafond de déclenchements par coup, ni ne cite le chiffre du jeu d'origine. SabberStone, qui est pourtant une réimplémentation fidèle de Hearthstone et qui reproduit jusqu'à ses phases de résolution, **n'a pas reproduit cette limite** — soit parce qu'elle n'existe pas, soit parce qu'elle ne se voit pas dans les parties qu'il simule. Je ne peux donc ni la confirmer ni la chiffrer.

---

## 8. À quelles conditions une boucle est-elle réellement sans fin — chez nous

La remarque de l'utilisateur est juste, et elle se vérifie dans le code. Reprenons les deux cartes : **A** *« quand une pièce meurt, un spore pousse »*, **B** *« quand une créature arrive, une pièce meurt »*. Pour que ça ne s'arrête jamais, il faut **trois** conditions, pas une.

| La condition | Pourquoi | Est-elle atteignable chez nous ? |
|---|---|---|
| **la pièce que A pose doit être celle que B tue** | sinon B mange le stock de pièces du plateau et s'arrête quand il n'y en a plus | **oui**, et c'est même le cas le plus naturel : le spore qui vient d'arriver est la seule créature voisine de B |
| **une case libre doit être disponible à chaque réaction** | A pose un spore, donc il faut une case | **oui, et c'est la même case** : B tue le spore, la case se libère, A y repose un spore. Le plateau ne grossit jamais, donc il ne sature jamais |
| **ni A ni B ne doivent s'user** | si l'un des deux disparaît après avoir servi, la suite s'épuise | **ça dépend de qui porte la réaction**, et c'est le point décisif — voir juste en dessous |

### Ce qui s'use chez nous, et ce qui ne s'use pas

| Le porteur de la réaction | S'use-t-il ? | Où ça se lit |
|---|---|---|
| **un objet de case** *(le piège du Chasseur)* | **oui.** Il sert une fois et s'en va : la case le perd au moment où il part | `packages/engine/src/match/triggers.ts:355` |
| **une pièce** | **non.** Ce qu'elle fait est relu sur sa carte à chaque fois, et rien n'est jamais rangé nulle part | `triggers.ts:186-215`, et c'est un choix de la story 3.10 |

**Conclusion, et c'est la réponse à la question posée.** Une boucle sans fin chez nous demande **deux cartes posées sur des pièces** qui se répondent — pas des objets de case, qui se consomment. Elle est **atteignable en principe** et **inatteignable avec les cartes d'aujourd'hui** : la seule carte réelle qui réagit est le piège du Chasseur (`packages/cards/hunter.json:25-45`), et il s'use. Le jour où une classe portera *« quand une créature ennemie arrive à côté de moi, elle meurt »* sur une **pièce**, la boucle devient constructible à deux cartes.

### Et aucun des mécanismes lus ne prouve qu'on termine

J'ai essayé de démontrer, pour chacun des mécanismes, qu'il garantit l'arrêt. **Aucun n'y arrive, et c'est le résultat le plus utile de cette étude.**

- **La chaîne des causes de Duelyst** arrête la boucle à deux cartes, de façon nette (§3.2). Mais elle n'arrête pas une suite qui fabrique à chaque réaction **une pièce neuve** qui réagit : la pièce neuve n'est pas dans la chaîne, donc elle a le droit de réagir. Chez Duelyst, ça finit par buter sur les 45 cases du plateau ; chez nous sur 64. Ça termine, mais ça termine **à cause du plateau**, pas à cause du garde-fou.
- **Le plateau fini** ne borne rien dès que la suite recycle la même case — tuer puis reposer sur la case libérée.
- **Un budget par pièce** *(« une pièce ne réagit que trois fois par coup »)*, que j'ai envisagé et qu'aucun des trois n'a : une pièce neuve arrive avec un budget neuf, donc la suite peut se nourrir de pièces neuves indéfiniment.
- **Reconnaître une position déjà vue** : notre état est une valeur figée, donc c'est techniquement possible. Mais le compte des tirages au sort avance à chaque réaction, donc deux positions ne sont jamais tout à fait identiques ; il faudrait comparer en ignorant ce compte, et comparer une position entière à chacune des précédentes. Cher, fragile, et ça n'arrête que les boucles **exactes**. **Écarté.**

**Donc le plafond n'est pas une précaution qu'on pourrait retirer un jour : c'est la seule chose qui garantisse que `play()` rende la main.** Le commentaire de `packages/engine/src/match/rules.ts` le dit déjà — *« ce n'est pas une précaution, c'est la condition pour que ça termine »* — et cette étude le confirme contre trois moteurs.

---

## 9. Les verdicts

| | L'idée | D'où elle vient | Pourquoi |
|---|---|---|---|
| **PRENDRE** | **Garder `rules.cascadeCap`, et le garder obligatoire.** C'est la seule garantie d'arrêt | notre propre code, confirmé par l'absence de preuve dans les trois | §8 : aucun autre mécanisme ne prouve qu'on termine |
| **PRENDRE** | **Monter sa valeur**, et lui donner une raison écrite | — | §10 : à 4, un enchaînement honnête se fait couper |
| **PRENDRE** | **Une boucle, jamais un appel récursif.** Déjà notre forme | Duelyst *(CC0, recopiable)*, et Fireplace par contre-exemple | Fireplace plante au bout d'un nombre de réactions qui dépend de Python et pas du jeu |
| **PRENDRE** | **Une pièce posée par une réaction ne joue pas sa carte.** Déjà vrai chez nous — **à écrire comme une décision** | Duelyst, `modifierDeathWatchSpawnEntity.coffee:17` et `modifierOpeningGambit.coffee:40` *(CC0)* | sans ça, l'arbre des réactions double de largeur à chaque étage |
| **PRENDRE** | **Une partie finie ne déclenche plus rien.** Déjà vrai, déjà testé | Duelyst, `gameSession.coffee:1524-1527` *(CC0)* | — |
| **PRENDRE** | **L'ordre des réactions est écrit, pas hérité d'une liste.** Déjà vrai *(la plus petite case d'abord)* | Duelyst *(par case)*, SabberStone *(par ordre de mise en jeu)* | une partie rejouée divergerait le jour où cet ordre changerait, et le tirage au sort divergerait avec elle |
| **PRENDRE** | **Garder `cascadeStopped`.** Les trois moteurs, eux, se taisent ou plantent | personne — c'est à nous | §6 |
| **LIRE** | **La chaîne des causes** — *« une carte ne réagit pas à ce que sa propre réaction a provoqué »*. Dix-neuf lignes, limpides, et **recopiables** puisque Duelyst est dans le domaine public | Duelyst, `modifier.coffee:1721-1740` | **à ne pas adopter maintenant**, et §11 dit pourquoi : ça change ce que fait une carte, en silence. À garder sous la main |
| **LIRE** | **Un mot de carte « une seule fois »** — la réaction part une fois puis disparaît | SabberStone `Triggers/Trigger.cs:61`, Fireplace `entity.py:86-87` *(AGPL : on réécrirait)* | un bornage honnête et lisible, **décidé carte par carte**. Nos objets de case l'ont déjà par nature ; une **pièce** ne l'a pas. À proposer le jour où une carte le demande |
| **IGNORER** | **Le plafond de sept créatures** de Hearthstone comme protection | SabberStone `Game.cs:65`, Fireplace `game.py:36` | chez nous le plateau fait 64 cases et une boucle recycle la même : ça ne borne rien |
| **IGNORER** | **Les phases de résolution** de Hearthstone — *Death Creation Step*, *Death Resolution Phase*, *Summon Resolution Step*, *Aura Update* | SabberStone `Game.cs:1191-1221` | c'est de la fidélité à un autre jeu. Nos deux moments de fin de tour sont déjà écrits (PRD §4.3) et notre résolution est une boucle de réactions, pas six phases nommées |
| **IGNORER** | **Le compteur de pile** de Fireplace | `game.py:58` | il ne limite rien ; il sert à savoir quand la pile est vide. Nous n'avons pas de pile |
| **IGNORER** | **La terminaison probable** — s'arrêter sur un tirage au sort | Duelyst, `modifierMyAttackWatchGamble.coffee:18` | une carte dont l'arrêt n'est que probable est une carte qu'on ne peut pas tester. Et notre tirage est reproductible à partir d'une graine, donc une partie rejouée rejouerait la même suite infinie |

---

## 10. Ce que je propose pour notre moteur

### 10.1 La valeur du plafond : **64**, et voici la raison

`rules.cascadeCap` compte **des vagues de réactions**, pas des réactions : une vague peut en contenir dix. C'est ce que fait `triggers.ts:97-114`, et le test `triggers.test.ts:608-609` le dit en clair — à la vague 4, plus de quatre réactions étaient déjà parties.

**Pourquoi 4 est trop bas — un enchaînement honnête, pas tiré par les cheveux.** *Vieille souche* dit : *« chaque fois qu'une unité meurt — des deux camps — un spore pousse sur une case vide voisine d'elle »*. Le piège du Chasseur dit : *« le premier minion ennemi qui entre meurt »*. Et chez nous, une case *libre* ne dit **rien** de ce qu'elle cache : un spore peut parfaitement pousser sur un piège caché. Donc :

```
 vague 1   une unité meurt            → un spore pousse, sur un piège
 vague 2   le spore arrive            → le piège part, le spore meurt
 vague 3   le spore est mort          → un spore pousse, sur un second piège
 vague 4   le spore arrive            → le second piège part, le spore meurt
 vague 5   le spore est mort          → un spore pousse            ← COUPÉ aujourd'hui
```

Trois pièges autour de la souche, et l'enchaînement fait **sept vagues**. Il termine tout seul — les pièges s'usent. Et avec `cascadeCap: 4` le joueur voit une règle de sa carte ne pas s'appliquer, **sans qu'aucune boucle n'ait eu lieu**.

**Pourquoi 64 et pas 100 ni 20.** C'est le nombre de cases du plateau, et c'est la seule quantité du jeu qui borne naturellement un enchaînement qui *grossit* : chaque réaction qui ajoute une pièce consomme une case libre, et il y en a 64. Un enchaînement plus long que ça a forcément recyclé une case, c'est-à-dire tué pour reposer au même endroit — et là, ce n'est plus une combinaison, c'est une boucle.

⚠️ **Et je ne prétends pas que ce soit une démonstration.** §8 montre qu'aucun bornage ne se démontre. 64 est un chiffre **avec une raison lisible**, choisi pour qu'aucune combinaison écrivable aujourd'hui ne l'atteigne, et assez petit pour que le moteur rende la main tout de suite. Ce que ça coûte au pire : 64 vagues × une trentaine de pièces à relire × quelques calculs de cases — quelques milliers d'opérations sur des entiers, donc bien moins d'une milliseconde. **Être généreux ne coûte rien.**

Et comme c'est un réglage (ADR-04), la valeur vit dans `packages/rules/default.json` et se change en jouant, depuis le panneau de réglages, sans recompiler. Le moteur, lui, ne connaît pas le chiffre 64 : il continue d'exiger seulement *« un entier, au moins un »* (`rules.ts`, `assertRules`).

```json
"cascadeCap": 64,
```

### 10.2 Deux décisions à écrire, qui sont déjà vraies dans le code

Elles ne coûtent pas une ligne de code. Elles coûtent deux phrases, et sans elles quelqu'un les défera sans le voir.

1. **Une pièce posée par une réaction ne joue pas la carte dont elle vient.** À écrire dans le PRD §7.1 à côté de *« une créature invoquée est inerte »*, et en tête de `spell.ts` au cas `SUMMON`.
2. **Un objet de case s'use, une pièce non.** C'est ce qui décide si une boucle est constructible (§8). À écrire dans la story qui livrera les cartes du Druide, parce que c'est là que la question se posera.

### 10.3 Ce que coûterait la chaîne des causes, si on la voulait un jour

Je ne la recommande pas maintenant (§11), mais autant que le chemin soit tracé — et puisque Duelyst est dans le domaine public, **les dix-neuf lignes de `modifier.coffee:1721-1740` peuvent être reprises telles quelles**, traduites en TypeScript.

Chez nous, elle n'a besoin d'aucun état rangé sur la partie : elle se passe **de main en main entre les vagues**, ce qui respecte l'ADR-02 (un état entre, un nouvel état sort).

| Français | Anglais proposé | Ce que c'est |
|---|---|---|
| **le porteur d'une réaction** | `Carrier` *(existe déjà, `triggers.ts:126-146`)* | la pièce ou l'objet de case qui réagit |
| **de quoi on reconnaît un porteur** | `carrierId(carrier)` | l'identifiant de l'unité *(`grove-3`)*, ou `` `${does}@${at}` `` pour un objet |
| **la chaîne des causes** | `Because` — une liste de `carrierId` | *« cette mort vient de l'arrivée du spore, qui vient de la réaction de la souche »* |
| **un événement avec sa chaîne des causes** | `Caused` — `event` · `because` | ce que `triggered()` passerait d'une vague à la suivante, au lieu d'une simple liste d'événements |
| **cette carte a déjà provoqué ce qui arrive** | `alreadyCaused(carrier, because)` | le test, dans `firings()` |

Le changement tient dans `triggers.ts` : la variable `round` devient une liste de `Caused` au lieu d'une liste d'`Event`, `firings()` reçoit la chaîne et saute un porteur qui y figure, et `fire()` étiquette ce qu'elle produit. Une vingtaine de lignes, un fichier, aucune donnée de carte touchée.

### 10.4 Le test à écrire, quelle que soit la décision

Un test qui **construit la boucle** avec deux cartes d'essai écrites en données — *« à chaque mort, un spore »* sur une pièce, et *« à chaque arrivée, une mort »* sur une pièce — et qui vérifie que `play()` rend la main. Aujourd'hui il doit finir sur `cascadeStopped`. Le jour où la chaîne des causes existe, **le même test doit finir sans `cascadeStopped`**, à la troisième vague : c'est la seule preuve que le garde-fou sert à quelque chose.

Les douze cartes d'essai de `triggers.test.ts` n'ont pas cette paire : la cascade y est engendrée par **une** carte qui se nourrit d'elle-même (`grove`, qui pose un `grove`), c'est-à-dire le cas que la chaîne des causes **n'attrape pas**. Donc le test actuel ne couvre pas la question de cette étude.

---

## 11. Ce qui reste à trancher — et c'est ta décision, pas la mienne

### Décision 1 — la valeur du plafond

**Ma recommandation : 64**, pour la raison du §10.1. Les deux autres lectures, honnêtement :

| | Ce que ça donne | Ce que ça coûte |
|---|---|---|
| **un plafond bas — 4 à 8** | l'enchaînement reste court, donc lisible à l'écran | **une carte voit sa règle coupée sans qu'aucune boucle n'ait eu lieu** (l'exemple des sept vagues, §10.1). Le joueur ne comprend pas pourquoi son spore n'a pas poussé |
| **un plafond haut — 64** | aucune combinaison honnête n'est coupée ; une vraie boucle est arrêtée en moins d'une milliseconde | **une vraie boucle produit 64 vagues d'animation** avant que l'écran dise que ça s'arrête. C'est un problème d'affichage — l'écran peut accélérer — pas un problème de règle |
| **très haut — 1000** | encore plus de marge | le temps devient perceptible, et on perd la raison lisible : 1000 ne correspond à rien du jeu |

### Décision 2 — prend-on la chaîne des causes de Duelyst ?

**Ma recommandation : non, pas maintenant.** Et la raison n'est pas la paresse, c'est que **ça change ce que fait une carte, en silence.**

*Vieille souche* dit *« chaque fois qu'une unité meurt »*. Avec la chaîne des causes, elle ne réagirait plus à la mort du spore **qu'elle a elle-même fait pousser** — l'enchaînement de sept vagues du §10.1 s'arrêterait à la deuxième. C'est une carte affaiblie par le moteur, sans que rien ne soit écrit sur la carte. Or notre règle est que la carte porte sa propre règle (ADR-05), et la story 3.10 vient justement de faire passer toute la règle du piège du Chasseur dans la carte.

Et Duelyst, lui, en a payé le prix : **la seule carte qui voulait s'enchaîner avec elle-même a dû rouvrir la porte à la main** (§3.3).

**Les deux lectures :**

| | |
|---|---|
| **on ne prend pas, le plafond suffit** | une carte fait exactement ce qu'elle dit ; le plafond est un fusible qu'aucune partie honnête ne touche. **C'est ce que je recommande** |
| **on prend, et le plafond devient un simple filet** | les boucles à deux cartes deviennent **impossibles à construire**, pas seulement coupées, et la règle se dit en une phrase à un joueur. Mais il faut alors **écrire sur les cartes concernées** qu'elles ne réagissent pas à leur propre ouvrage — sinon leur texte ment |

### Décision 3 — hors sujet de l'étude, mais je l'ai croisé

Le mot français employé partout dans la story 3.10 et dans son compte rendu est *« écouter »* — *« un modificateur qui écoute »*, *« ce qu'une pièce écoute »*. La règle d'écriture étendue le 2026-10-10 l'interdit en français : on écrit **une carte réagit quand quelque chose arrive**, et plusieurs réactions **s'enchaînent**. Les identifiants anglais du code (`watchers`, `heard`, `listening`) ne sont pas concernés — le code est en anglais. **Mais les deux documents français de la story 3.10 sont à reprendre**, et ce n'est pas le travail de cette étude.
