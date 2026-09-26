# Étude — les effets qui durent : ce qu'on prend des trois moteurs lus

> Retour d'étude demandé avant d'écrire la story **3.2**. Sources : `inspiration/duelyst` (OpenDuelyst), `inspiration/fireplace`, `inspiration/SabberStone`, lus le 2026-09-26.
> Conventions, comme dans [`etude-lichess.md`](etude-lichess.md) : **PRENDRE** = à transposer chez nous · **LIRE** = bonne architecture, licence ou langage qui interdit la copie, on réécrit · **IGNORER** = hors sujet chez nous, et on dit pourquoi.

---

## 0. La licence d'abord — ce qu'on a le droit de faire de chaque dépôt

| Dépôt | Langage | Licence | Ce qu'on peut en faire |
|---|---|---|---|
| **OpenDuelyst** `inspiration/duelyst` | CoffeeScript | **CC0** — domaine public | **Tout, y compris copier des lignes.** Mais c'est du CoffeeScript : c'est l'architecture qui vaut, pas le texte |
| **Fireplace** `inspiration/fireplace` | Python | **AGPL-3** | **Lire seulement.** Une ligne copiée obligerait à ouvrir tout notre code |
| **SabberStone** `inspiration/SabberStone` | C# | **AGPL-3** | **Lire seulement**, même règle |

**Une idée ne se protège pas ; sa mise en mots, si.** Tout ce que cette étude reprend de Fireplace et de SabberStone est **une idée reformulée**, jamais un extrait. Les seuls blocs de code recopiés ci-dessous, pour être lus, viennent de Duelyst (CC0) — et même ceux-là, je ne propose pas de les transposer ligne à ligne : ils sont là pour montrer ce qu'ils font.

---

## 1. La question

**Comment tenir les effets qui durent — les durées, les auras, les déclencheurs — quand un état entre et un nouvel état sort, sans rien muter ?**

Et, en dessous, une question plus étroite qui décide de la story : **où vit un effet qui dure dans un état immuable, et à quels moments du tour le moteur doit-il le relire ?**

---

## 2. Ce que j'ai lu

### OpenDuelyst — `inspiration/duelyst`

| Fichier | Taille | Ce que j'y ai cherché |
|---|---|---|
| `app/sdk/modifiers/modifier.coffee` | **2350 lignes** | la classe de base. **Lue en détail sur ~900 lignes** : 1-120 (les 88 champs), 240-420 (les événements, naissance et mort, activation), 1890-2350 (les auras, les durées, les phases). La liste complète de ses méthodes, elle, je l'ai parcourue en entier. **Non lues :** 420-1890 — accesseurs, noms et descriptions affichés, empilement, copie des objets de contexte, comptabilité des déclenchements, artefacts |
| `app/sdk/modifiers/modifierStunned.coffee` | 53 | une durée de deux tours, et son rattrapage |
| `app/sdk/modifiers/modifierCollectable.coffee` | 76 | une case qui se déclenche quand quelqu'un arrive dessus — le cas du piège |
| `app/sdk/modifiers/modifierOverwatch.coffee` | 94 | un effet **caché** qui attend un événement |
| `app/sdk/modifiers/modifierOverwatchHidden.coffee` · `modifierSentinelHidden.coffee` | 43 · 17 | le leurre qu'on montre à l'adversaire à la place du vrai |
| `app/sdk/modifiers/modifierAuraAboveAndBelow.coffee` | 24 | une aura de position sur une grille |
| `app/sdk/modifiers/modifierCannotMove.coffee` | 20 | interdire le déplacement, en données |
| `app/sdk/modifiers/modifierDynamicCountModifySelf.coffee` | 77 | « +1 par chose sur le plateau », maintenu à la main |
| `app/sdk/modifiers/modifierSummonWatchNearbyApplyModifiersOncePerTurn.coffee` | 43 | « une fois par tour » |
| `app/sdk/modifiers/modifierEnemyTeamMoveWatch.coffee` | 36 | réagir au déplacement d'un ennemi |
| `app/sdk/gameSession.coffee` | 3607 | **lu par morceaux** : 2028-2070 (les phases après chaque action), 3180-3300 (comment un modificateur naît et meurt). Le reste, en recherches ciblées |
| `app/sdk/cards/card.coffee` | 2400+ | **lignes 1900-1995 seulement** : comment une caractéristique est recalculée depuis sa valeur imprimée |
| `app/sdk/entities/tile.coffee` | 70 | lu en entier — la tuile et son occupant |
| `app/sdk/board.coffee` | 605 | la recherche par rayon autour d'une case (319-344) |
| `app/sdk/actions/action.coffee` | 911 | l'en-tête et la liste des méthodes — la cascade |
| `app/sdk/cards/factory/core/faction2.coffee` | 1000+ | **une carte**, ligne 707 : comment une carte déclare une durée |
| `app/common/utils/utils_game_session.coffee` | — | lignes 360-380 : comment l'état est **nettoyé** avant d'être envoyé à un joueur |

**Les 718 fichiers de `modifiers/` ne se lisent pas en entier.** J'en ai ouvert **dix**, choisis parce que chacun porte une des six familles de notre liste. Les 708 autres, je les ai **échantillonnés par leur nom** : `ls app/sdk/modifiers` suffit à voir la règle de nommage, `modifier<Événement>Watch<CeQueÇaFait>` — par exemple `modifierDealDamageWatchTeleportEnemyToYourSide.coffee`. C'est en soi un résultat, et j'y reviens au §7.

### Fireplace — `inspiration/fireplace` (AGPL, lecture seule)

`fireplace/aura.py` (81 lignes, lu en entier) · `fireplace/events.py` (16, en entier) · `fireplace/game.py` (462, lignes 130-145 et 270-300) · `fireplace/cards/classic/mage.py` et `priest.py` (les déclarations de cartes) · `fireplace/cards/utils.py` (l'aide `buff`).
**Non lus :** `actions.py` (2252 lignes), `card.py` (1705), le dossier `dsl/`.

### SabberStone — `inspiration/SabberStone` (AGPL, lecture seule)

`SabberStoneCore/src/Auras/Aura.cs` (l'en-tête, les champs, `Update`) · `Auras/AdjacentAura.cs` (~120 lignes lues) · `Enchants/AuraEffects.cs` (l'en-tête et le tableau d'indices) · `Model/Entities/Character.cs` (la lecture de l'attaque, lignes 630-655) · `Model/Game.cs` (lignes 76-81 et 925-975) · `Triggers/Trigger.cs` (la liste de ses champs).
**Non lus :** les 10 000 cartes, `TriggerManager`, `GenericEffect`, `ConditionalEffect`.

### Chez nous

`Docs/architecture.md` (ADR-02, 04, 05, 11, 15, 17), `Docs/PRD.md` (§3.1, §4.3, §7.1, §7.4), `Docs/cartes-communes.md`, `Docs/classes.md`, `implementation-artifacts/STORY-3.1-cibles-et-effets.md`, et tout `packages/engine/src/` : `cards/` (card, effect, target), `match/` (match, turn, end-of-turn, play, spell, activation, rules), `board/` (board, control, coverage), `classes/hero-class.ts`.

---

## 3. Ce qu'ils font — expliqué à qui n'a pas ouvert le code

### 3.1 Duelyst : un « modificateur » est un objet vivant collé à une carte

Chez eux, tout ce qui dure est un **modificateur** (`Modifier`) : un objet qu'on colle sur une carte et qui reste là. Il porte **88 champs** (`app/sdk/modifiers/modifier.coffee`, lignes 24-88). Un échantillon, pour donner l'échelle :

```coffee
durationEndTurn: 0        # combien de fins de tour peuvent passer avant qu'il soit retiré
durationStartTurn: 0      # combien de débuts de tour
numEndTurnsElapsed: 0     # combien de fins de tour ont déjà passé
numStartTurnsElapsed: 0   # combien de débuts de tour ont déjà passé
isAura: false             # est-ce que ça peut se comporter comme une aura
auraRadius: 0             # à combien de cases autour chercher les cibles de l'aura
isStacking: false         # est-ce que ça s'empile
maxStacks: CONFIG.INFINITY
```
*(`modifier.coffee` lignes 52, 57-62, 66, 73, 75 — CC0, recopié ici pour être lu, pas pour être transposé.)*

**Comment il naît.** `gameSession.applyModifierContextObject(...)` (`gameSession.coffee:3215`) : la partie fabrique l'objet, l'indexe dans une liste maîtresse, l'accroche à la carte, lui donne un parent si un autre modificateur l'a posé, puis appelle `modifier.onApplyToCard(card)` (`modifier.coffee:289`). La première chose que fait le modificateur, c'est **`@startListeningToEvents()`** : il s'abonne. À partir de là, il est vivant : chaque événement de la partie lui est présenté.

**Comment il meurt.** Trois façons. Il est retiré explicitement (`removeModifier`). Sa durée est écoulée. Ou son parent meurt — et alors il emmène ses enfants avec lui (`onRemoveFromCard`, `modifier.coffee:298-320`).

**Comment il compte les tours.** Après chaque fin de tour, la partie envoie un événement `modifier_end_turn_duration_change` à tous les modificateurs. Chacun **incrémente son propre compteur** et se retire quand il atteint sa durée :

```coffee
@setNumEndTurnsElapsed(@numEndTurnsElapsed + 1)
if @durationEndTurn > 0
  @durationEndTurn = @_getModifierDurationChangeInCaseOfBonusTurn(@durationEndTurn)
  if @numEndTurnsElapsed >= @durationEndTurn
    @onExpire(event)
    @getGameSession().removeModifier(@)
```
*(`modifier.coffee:2111-2131`.)*

**Et ce compte est faux, ils le savent, ils le rattrapent à la main.** Le gel de Duelyst — leur équivalent de nos Chaînes de givre — déclare deux tours, puis en ajoute un s'il a été posé pendant le tour de son propriétaire :

```coffee
durationEndTurn: 2 # stun effect lasts until end of owner's next turn

onApplyToCardBeforeSyncState: () ->
  # if your unit is stunned during your turn, they will remain stunned
  # until the end of your NEXT turn
  if @getCard().isOwnersTurn()
    @durationEndTurn = 3
```
*(`modifierStunned.coffee:30` et `38-39`.)*

Et il y a un second rattrapage, `_getModifierDurationChangeInCaseOfBonusTurn` : quand un joueur joue **deux tours de suite** (une carte de leur jeu le permet), la durée est allongée ou raccourcie d'un cran selon qui joue. **Deux corrections pour une seule question : « quand est-ce que ça meurt ? »** C'est le symptôme qui m'a le plus servi dans cette lecture, et j'y reviens au §5.

**Comment une aura sait qui elle touche.** Une aura, c'est « ce qu'une pièce donne à ses voisines ». Chez eux elle n'est pas calculée à la demande : elle est **maintenue**. Le modificateur garde dans son cache la liste des cartes qu'il touche (`_private.cachedCardsInAura`), et après chaque action la partie envoie **deux phases distinctes** :

```coffee
# activate state change phase: change active state of all modifiers
@pushBufferableEvent({type: EVENTS.modifier_active_change, …})
# remove aura phase: remove auras as needed
@pushBufferableEvent({type: EVENTS.modifier_remove_aura, …})
# add aura phase: add auras as needed
@pushBufferableEvent({type: EVENTS.modifier_add_aura, …})
```
*(`gameSession.coffee:2055`, `2059`, `2063`.)*

À la phase « retirer », l'aura recalcule qui elle touche, fait la différence avec la liste d'avant, et **retire un sous-modificateur** à chaque carte qui est sortie (`_removeAuraFromCardsLeaving`, `modifier.coffee:1926`). À la phase « ajouter », elle **pose un sous-modificateur** sur chaque carte entrée (`_addAuraToCards`). Donc : *Banneret donne +1 déplacement à ses voisins* devient, chez eux, **un objet par voisin**, créé et détruit à chaque déplacement.

**Ce qui arrive quand la pièce meurt ou se déplace.** Elle meurt : le modificateur d'aura est retiré, et `onRemoveFromCard` retire tous ses enfants (`modifier.coffee:305-311`). Elle se déplace : rien de spécial — la phase « retirer / ajouter » qui suit le déplacement recalcule, et les sous-modificateurs suivent. C'est correct. C'est aussi vingt lignes de comptabilité pour une question qu'une soustraction de cases répondrait.

**L'aura de position sur une grille**, `modifierAuraAboveAndBelow.coffee`, est le fichier le plus instructif des 718 parce qu'il est le plus court :

```coffee
_findPotentialCardsInAura: () ->
  general = @getGameSession().getGeneralForPlayerId(@getCard().getOwnerId())
  generalPosition = general.getPosition()
  for card in potentialCards
    entityPosition = card.getPosition()
    if Math.abs(entityPosition.x - generalPosition.x) == 0 && Math.abs(entityPosition.y - generalPosition.y) <= 1
      finalFilteredCards.push(card)
```
*(`modifierAuraAboveAndBelow.coffee:8-20`.)*

**Toute l'aura est une question de géométrie**, et une seule méthode est surchargée : *« quelles cases regarder ? »*. Le reste — poser, retirer, suivre les morts — est hérité. Par défaut, c'est un rayon : `getCardsWithinRadiusOfPosition(position, type, radius, …)` balaie le carré autour de la case (`board.coffee:319-344`). Chez nous, ce serait `neighbors(square)`, qui existe depuis l'Epic 1.

**Comment un modificateur apparu en cours de partie rattrape ce qu'il a manqué.** Je n'ai **pas** trouvé de mécanisme général qui rejoue les actions passées : `onActivate` (`modifier.coffee:336-367`) note qui l'a activé et vide les caches de la carte, il ne rejoue rien. Le rattrapage existe, mais **il est explicite et par carte** : celui qui a besoin du passé va le lire dans le **journal des actions**, qui est conservé en entier. Exemple, `gameSession.getDeadUnits` (`gameSession.coffee:3182-3202`) parcourt tous les tours, tous les pas, tous les arbres d'actions, et en extrait les morts. C'est ça, chez eux, « ce qui est arrivé » : **une liste d'actions qu'on relit**. Et l'autre forme de rattrapage, c'est de recompter l'état présent au lieu du passé : `modifierDynamicCountModifySelf` (*« +1/+1 par tuile d'ombre sur le plateau »*) compare le compte d'avant au compte de maintenant à chaque phase d'aura, et ajoute ou retire autant de sous-modificateurs que l'écart (`modifierDynamicCountModifySelf.coffee:26-58`).

**« Une fois par tour »** est un simple drapeau remis à vrai au début du tour :

```coffee
canApplyModifier: true # can apply modifier once per turn
…
onStartTurn: (actionEvent) ->
  super(actionEvent)
  @canApplyModifier = true
```
*(`modifierSummonWatchNearbyApplyModifiersOncePerTurn.coffee:12` et `38-40`.)* C'est exactement la forme de notre `movedThisTurn`.

**Ce qui est déjà juste chez eux, et qui est la seule chose qu'ils font comme nous.** Une valeur modifiée **n'est jamais écrite sur la carte**. Elle est recalculée depuis la valeur imprimée, en traversant la pile de modificateurs dans un ordre figé — d'abord ceux qui **redéfinissent la base**, puis les additions, puis les auras ; et un modificateur marqué « fixe » **coupe tout ce qui suit** :

```coffee
# separate modifiers into groups for order of application: rebasing, normal, auras
…
if !stopAtModifier and modifier.getIsAttributeFixed(buffKey)
  # FIRST fixed modifier blocks anything further
  stopAtModifier = modifier
```
*(`card.coffee:1907-1953`.)* C'est mot pour mot l'ordre de calcul que notre **ADR-15** a déjà acté : *caractéristiques effectives = base de la carte + terrain + auras + sorts, puis les cases contrôlées, puis l'échec, puis le mat.*

**Et l'effet caché.** Duelyst a des effets posés en secret qui attendent un événement (`ModifierOverwatch`). Deux mécanismes, et ils sont indépendants :

1. **On ne montre pas le vrai, on montre un leurre.** Le modificateur déclare `hideAsModifierType: ModifierOverwatchHidden.type` (`modifierOverwatch.coffee:26`). Quand l'état est préparé pour être envoyé à un joueur, chaque modificateur est demandé « es-tu cachable pour celui-là ? », et si oui **il est remplacé par un autre modificateur, du type leurre** : `hiddenModifier = modifier.createModifierToHideAs()` (`utils_game_session.coffee:378-379`). L'adversaire voit qu'il y a *quelque chose*, il ne voit pas quoi. Le leurre recopie même le coût de la carte source pour que le mensonge soit cohérent (`modifierOverwatchHidden.coffee:37-43`).
2. **Le déclenchement n'a lieu que sur la copie qui fait autorité.** `getCanReactToAction` exige `@getGameSession().getIsRunningAsAuthoritative()` **et** que ce soit le tour de l'adversaire (`modifierOverwatch.coffee:68-71`). Le client du joueur adverse ne peut pas déclencher le piège : il n'en connaît pas le contenu. C'est le serveur qui le déclenche, et qui redescend le résultat.

**Le piège posé sur une case, lui, n'écoute aucun événement.** C'est le point que je n'attendais pas. La tuile de mana de Duelyst — une case qui donne quelque chose au premier qui marche dessus — ne s'abonne pas au déplacement. Elle **regarde sa propre case** après chaque action :

```coffee
getCollectingEntity: () ->
  entities = @getGameSession().getBoard().getEntitiesAtPosition(@getCard().getPosition())
  for entity in entities
    if entity.getIsObstructing() and …
      return entity

_onActiveChange: (e) ->
  super(e)
  if @_private.cachedIsActive and !@depleted
    collectingEntity = @getCollectingEntity()
    if collectingEntity?
      @depleted = true
      …
      @onCollect(collectingEntity)
      @onDepleted()
```
*(`modifierCollectable.coffee:29-35` et `37-56`.)*

**C'est un constat sur l'état, pas un abonnement à un événement.** La question posée est *« est-ce que quelqu'un se tient sur moi maintenant ? »*, et elle est posée à un moment fixe du cycle. Ça, ça se transpose tel quel dans un moteur immuable.

Enfin, deux détails de forme qui valent d'être notés. **Interdire est déclaratif** :

```coffee
attributeBuffs:
  speed: 0
attributeBuffsAbsolute: ["speed"]
attributeBuffsFixed: ["speed"]
```
*(`modifierCannotMove.coffee:12-15` — « la vitesse vaut zéro, en absolu, et rien ne peut plus la changer ».)* Et **une durée est écrite sur la carte, pas dans le moteur** :

```coffee
customContextObject.durationEndTurn = 2 #lasts until end of opponent's next turn
```
*(`app/sdk/cards/factory/core/faction2.coffee:707`.)* C'est notre ADR-04 : « 2 tours » appartient à la carte.

### 3.2 Fireplace : une carte déclare trois choses, et la durée n'est pas un mécanisme

Fireplace écrit une carte en trois lignes au plus, et chaque ligne a un nom. Le Mage « Kirin Tor » en entier :

> `update = Refresh(FRIENDLY_HAND + SECRET, {GameTag.COST: SET(0)})`
> `events = Play(CONTROLLER, SECRET).on(Destroy(SELF))`
>
> *(`fireplace/cards/classic/mage.py:41-43`, AGPL — reformulé : la première ligne dit « tant que je suis là, les secrets de ma main coûtent zéro », la seconde « quand mon camp joue un secret, je disparais ».)*

Trois emplacements nommés, jamais un quatrième :

| L'emplacement | Ce qu'il veut dire |
|---|---|
| `play` | ce qui arrive **maintenant**, une fois — notre `effects` de la story 3.1 |
| `update` | ce qui est vrai **en continu** : un sélecteur *(quelles cartes)* et des étiquettes *(quoi changer)* |
| `events` | ce qui **attend** : un événement, et ce qu'on fait quand il arrive |

Et le quatrième, pour les cartes cachées : `secret`. L'*Ice Block* du Mage tient en une déclaration — *« quand mon héros est sur le point de subir un coup mortel : me révéler, le rendre invulnérable, et annuler le coup »* (`mage.py:186-189`).

**Le point le plus intéressant : Fireplace n'a aucun champ « durée ».** « Jusqu'à mon prochain tour » s'écrit comme un **déclencheur qui se détruit lui-même** : `events = OWN_TURN_BEGIN.on(Destroy(SELF))` (`fireplace/cards/classic/priest.py:113`, et le même motif six fois ailleurs). Un mécanisme au lieu de deux.

**Comment les auras tiennent.** Un compteur global, `game.tick`, avance d'un cran à chaque passe. À chaque passe, **toutes** les auras réévaluent leur sélecteur et re-tamponnent leurs effets avec le numéro du tour de passe courant ; puis tout effet dont le tampon est périmé est détruit :

```python
for entity, action in refresh_queue:
    action.trigger(entity)
buffs_to_destroy = []
for buff in self.active_aura_buffs:
    if buff.tick < self.tick:
        buffs_to_destroy.append(buff)
```
*(`fireplace/game.py:288-297`, AGPL — cité pour être expliqué, pas pour être repris.)*

Et cette passe a lieu **après chaque bloc d'actions**, quand la pile est vide : *« Empty stack, refreshing auras and processing deaths »* (`fireplace/game.py:141`). Autrement dit : **Fireplace recalcule toutes ses auras, en entier, après chaque action**, et s'en porte très bien — en Python. C'est la preuve chiffrée que le recalcul complet n'est pas un luxe.

### 3.3 SabberStone : deux étages, et il refuse d'écrire l'aura sur l'unité

SabberStone est réputé pour ses effets continus. Ce qu'il fait, en une phrase : **il sépare ce qui est définitif de ce qui est continu, et il ne stocke que le premier.**

- Un gain **définitif** est écrit sur l'unité : `_modifiedATK`.
- Une **aura** n'est pas écrite : elle vit dans un petit accumulateur à part, un par entité, *« un simple conteneur qui garde les perturbations de valeur venues des auras extérieures »* (`SabberStoneCore/src/Enchants/AuraEffects.cs:26`) — un tableau d'entiers indexé par caractéristique.
- Et la lecture **additionne les deux à la volée** : la valeur d'attaque part de `_modifiedATK`, puis ajoute `AuraEffects.ATK` (`SabberStoneCore/src/Model/Entities/Character.cs:637-639`).

**Le moteur le plus rapide de la famille refuse d'écrire une aura sur l'entité.** C'est la meilleure preuve extérieure de ce que je recommande plus bas.

Deuxième chose à retenir, et elle tombe pile sur notre question : **les effets « pour ce tour-ci » vivent dans une seule liste plate sur la partie**, `Game.OneTurnEffects` (`Model/Game.cs:76` et `81`), et ils sont **balayés en un endroit unique, à la fin du tour** :

```
// Removing one-turn-effects
if (OneTurnEffects.Count > 0) { foreach ((id, eff) in OneTurnEffects) eff.RemoveFrom(…); OneTurnEffects.Clear(); }
```
*(`Model/Game.cs:941-954`, AGPL — reformulé : une liste sur la partie, vidée d'un coup au même moment.)* Une liste, un balayage, un moment. C'est exactement la forme que je propose au §5, trouvée indépendamment par un moteur qui ne nous ressemble pas.

Et ce qu'il fait **mal** pour nous, c'est l'aura de voisinage. `AdjacentAura.Update()` (`Auras/AdjacentAura.cs:60-115`) tient deux références, `_left` et `_right`, et à chaque changement de plateau vérifie si le voisin de gauche est toujours le voisin de gauche, le retire sinon, prend le nouveau, puis pareil à droite. Cinquante lignes de réconciliation, pilotées par un drapeau `BoardChanged`. Et ça **dans un plateau à une dimension** : chez Hearthstone les créatures sont sur une ligne, donc « voisin » veut dire deux cases. Chez nous, un voisin c'est **huit** cases, et le plateau change à chaque déplacement. Transposer ça nous coûterait quatre fois plus pour un résultat identique à une soustraction de jeux de cases.

---

## 4. Les verdicts, un par idée

| # | L'idée | Verdict | Pourquoi |
|---|---|---|---|
| 1 | **Ne jamais écrire une valeur modifiée sur l'unité ; la recalculer depuis la valeur imprimée, dans un ordre figé** — Duelyst `card.coffee:1907-1953`, SabberStone `Character.cs:637-639` | **PRENDRE** *(CC0 pour Duelyst — et de toute façon c'est déjà notre ADR-15)* | C'est la seule chose que les trois font pareil, et c'est la seule que notre ADR-15 avait déjà devinée. `control.ts` porte déjà le commentaire : *« auras and spells, later — they will be added here and nowhere else »* |
| 2 | **Une aura est de la géométrie : une seule méthode dit quelles cases regarder** — `modifierAuraAboveAndBelow.coffee:8-20` | **PRENDRE** *(CC0)* | Chez nous cette méthode existe déjà et s'appelle `neighbors(square)`. Ce que Duelyst écrit en vingt lignes de comptabilité, nous le lisons |
| 3 | **Un piège est un constat sur l'état, pas un abonnement à un événement** : *« quelqu'un se tient-il sur moi maintenant ? »*, posé à un moment fixe — `modifierCollectable.coffee:37-56` | **PRENDRE** *(CC0)* | Se transpose tel quel dans un moteur immuable : une fonction pure qui lit la case. C'est la trouvaille la plus utile de cette lecture |
| 4 | **Une durée est écrite sur la carte, jamais dans le moteur** — `faction2.coffee:707` | **PRENDRE** *(CC0)* | ADR-04. « 2 tours » appartient au Mur de force |
| 5 | **« Une fois par tour » = un drapeau remis à zéro au début du tour** — `…OncePerTurn.coffee:38-40` | **PRENDRE** *(CC0)* | C'est déjà la forme de notre `movedThisTurn` et de notre `inert`. Rien à inventer |
| 6 | **Interdire se déclare en données**, pas en code — `modifierCannotMove.coffee:12-15` | **PRENDRE** *(CC0)* | ADR-05. Chaînes de givre doit être une donnée, pas une classe |
| 7 | **Compter les fins de tour écoulées** — `modifier.coffee:2111-2131` | **IGNORER — et c'est le contre-exemple le plus instructif** | Leur propre code le rattrape **deux fois** : `durationEndTurn: 2 → 3` selon qui joue (`modifierStunned.coffee:38-39`), plus un second rattrapage pour les tours doubles. Un compteur ne sait pas *quand* il est né. Une **date** le sait. Voir §5 |
| 8 | **Une seule liste plate sur la partie, balayée à un seul moment** — SabberStone `Game.cs:76`, `941-954` | **LIRE** *(AGPL — on réécrit)* | Exactement la forme qui convient à un état immuable, trouvée par un moteur mutable. Deux lignes de code chez nous |
| 9 | **Deux étages : le définitif écrit, le continu additionné à la lecture** — SabberStone `AuraEffects.cs`, `Character.cs:637-639` | **LIRE** *(AGPL)* | La leçon est juste. Chez nous, l'étage « écrit » n'existe même pas : nos quatre cartes qui durent ont toutes une fin |
| 10 | **Trois emplacements nommés sur une carte : maintenant · en continu · en attente** — Fireplace `mage.py:41-43` | **LIRE** *(AGPL — l'idée, jamais la ligne)* | C'est la forme que notre JSON de carte devrait avoir. On a déjà le premier (`spell.effects`) ; il en manque deux |
| 11 | **La durée n'est pas un mécanisme : c'est un déclencheur qui se détruit** — Fireplace `priest.py:113` | **LIRE, puis inverser** *(AGPL)* | Élégant chez eux parce qu'ils **ont** un système de déclencheurs. Nous n'en avons pas et n'en voulons pas : chez nous c'est **la date qui remplace le déclencheur**, pas l'inverse |
| 12 | **Recalculer toutes les auras après chaque action** — Fireplace `game.py:141`, `275-298` | **LIRE** *(AGPL)* | La preuve que le recalcul complet est abordable, en Python, sur un plateau plus petit que le nôtre. Nous irons plus loin : **ne rien matérialiser du tout** |
| 13 | **Un leurre montré à l'adversaire à la place du vrai effet caché** — `modifierOverwatch.coffee:26`, `utils_game_session.coffee:378-379` | **LIRE** *(CC0, donc copiable — mais pas maintenant)* | C'est le bon patron pour le Piège caché, le jour où le moteur saura répondre *« ce que ce camp voit »*. ADR-15 dit que ce jour n'est pas arrivé. Voir §6 |
| 14 | **L'aura maintenue par ajout/retrait de sous-objets**, un par voisin — Duelyst `_addAuraToCards` / `_removeAuraFromCardsLeaving`, SabberStone `AdjacentAura.Update()` | **IGNORER** | Toute cette comptabilité existe pour éviter un recalcul dont le coût, chez nous, est une intersection de deux entiers de 64 bits (ADR-03). Et SabberStone la fait sur une **ligne** ; nous sommes sur une **grille**, donc ce serait pire |
| 15 | **La cascade d'actions parent/enfant, la file d'attente, les neuf phases par action** — `action.coffee:19-24`, `gameSession.coffee:2028-2070` | **IGNORER** | Voir §7 |
| 16 | **`gameSession` mutable, que chaque modificateur garde en référence** — `@getGameSession()` partout | **IGNORER** | Voir §7 |
| 17 | **Une classe par effet de carte** — 718 fichiers | **IGNORER** | ADR-05, et c'est l'enseignement le plus clair de toute la lecture. Voir §7 |
| 18 | **Le cache d'état** : `cachedIsActive`, `cachedBuffedAttributes`, `flushCachedAttribute`, les phases `updateCachedStateBefore/AfterActive` | **IGNORER** | Un cache sert à ne pas recalculer un graphe mutable. Notre calcul complet coûte quelques centaines d'opérations sur des entiers (ADR-03) |
| 19 | **L'algèbre des empilements** : `attributeBuffsRebased`, `attributeBuffsAbsolute`, `attributeBuffsFixed`, `maxStacks`, `isStacking` — quatre façons dont un bonus se rapporte à sa base | **IGNORER** | Nous en avons besoin d'**une** : `+n`. Le plafond de portée à 4 est déjà une règle du PRD, pas une propriété de modificateur |
| 20 | **`durability` sur un modificateur** *(un bonus qui encaisse des dégâts)*, `resetsDamage`, `maxHP` | **IGNORER** | Nous n'avons pas de points de vie (PRD §6.1) |
| 21 | **La dissipation qui chasse les modificateurs** (`isRemovable`, `silence`, `cleanse`, `dispel`) | **IGNORER** | Notre **Dissipation** annule le **contrôle** d'une unité, elle ne retire pas des modificateurs. Ne pas construire un chasseur de modificateurs pour une carte qui n'en veut pas |
| 22 | **L'effet qui rattrape le passé en relisant le journal des actions** — `gameSession.coffee:3182-3202` | **IGNORER pour la 3.2, à garder en tête** | Aucune de nos onze cartes ne demande de relire le passé. Celles qui le demanderont sont les cartes de Prêtre (*« une unité morte ce tour-ci »*), et elles ne sont pas dans cette story. Le jour venu : un **fait daté** sur la partie, comme `lastAttackTurn`, pas un journal |

---

## 5. Ce que je propose pour notre moteur

### 5.1 Les onze cartes ne forment pas un sujet, elles en forment quatre

C'est le résultat que je crois le plus utile de cette étude. **Il ne faut pas un mécanisme pour les onze cartes ; il en faut quatre, et trois sont presque gratuits.**

| Famille | Les cartes | Ce que ça demande | Coût |
|---|---|---|---|
| **A · ce qui dure et qui a une fin** | Œil du chasseur, Dissipation, Chaînes de givre, Mur de force | **une liste sur la partie + un balayage** | le vrai travail de la 3.2 |
| **B · ce qui se lit sur la position** | Banneret | **rien à stocker** — une lecture de plus dans le calcul des caractéristiques effectives | quelques lignes |
| **C · un fait daté** | Fou du Roi | **un champ daté sur la partie**, comme `lastAttackTurn` | quelques lignes |
| **D · une capacité que le joueur active** | Confesseur, Chambellan, Héraut | **une action nouvelle** (`useAbility`) et de quoi dire « déjà servi ce tour-ci » | **une autre story** |
| **E · un objet posé sur une case** | Piège | **la troisième couche du plateau**, que l'ADR-15 a provisionnée et que personne n'a construite | **une autre story** |
| **F · une propriété imprimée sur l'unité** | Escorte | **un champ sur `UnitTemplate`** et un refus, dans l'esprit des crochets de classe | petit, mais ce sont des règles à trancher |

Autrement dit : **la story 3.2 peut livrer six cartes sur onze avec un seul mécanisme nouveau** (familles A, B, C), et les cinq autres sont trois sujets distincts qu'il vaut mieux ne pas mélanger — exactement le raisonnement que la story 3.1 a tenu pour se séparer des effets qui durent.

### 5.2 Le nom : `modifier`, et rien d'autre

Duelyst dit *modifier*, Hearthstone *enchantment*, SabberStone *aura*. **Je recommande `modifier`**, pour une raison qui n'est pas dans les trois dépôts : **notre propre ADR-15 l'a déjà nommé « modificateur »**, deux fois —

> *« Le terrain est une entité, comme une unité — le système de **modificateurs** et d'auras s'y appliquera sans second système (leçon Duelyst). »* et *« caractéristiques effectives = base de la carte + modificateurs du terrain occupé + auras + sorts »*.

Notre glossaire interdit les synonymes. Introduire `enchantment` ou `lasting` créerait un second nom pour une chose que le projet a déjà nommée. Donc : `modifier`, et la traduction reste **modificateur**.

**Mais le nom est partagé, pas la conception, et il faut le dire fort.** Le `Modifier` de Duelyst a 88 champs, il est vivant, il s'abonne, il garde un cache, il a des enfants. **Le nôtre a trois champs et c'est une valeur dans une liste :**

```ts
// packages/engine/src/match/modifier.ts   (nouveau)

/** Ce qu'un modificateur change tant qu'il tient — une donnée, jamais du code (ADR-05). */
export type Change =
  | { readonly does: typeof RANGE;           readonly by: number }   // Œil du chasseur : +2
  | { readonly does: typeof CONTROLS_NOTHING }                        // Dissipation, Confesseur
  | { readonly does: typeof CANNOT_ACT }                              // Chaînes de givre
  | { readonly does: typeof UNGROUND };                               // Mur de force : le terrain s'en va

/** Sur quoi il est écrit : une unité, une case, un camp. */
export type On = { readonly unit: string } | { readonly square: Square } | { readonly side: Side };

export type Modifier = {
  readonly change: Change;
  readonly on: On;
  /** Le tour à la fin duquel il meurt — **une date, jamais un décompte**. */
  readonly until: number;
};
```

Et `aura` entre au glossaire comme une notion **distincte** : *ce qu'une pièce donne à ses voisines, **jamais stocké, toujours recalculé***. Deux mots, deux choses, aucun recouvrement — c'est précisément ce que les trois dépôts ont raté en mettant les deux dans le même objet.

### 5.3 Où ça vit : **une liste plate sur la partie**, et je tranche

**Recommandation : `match.modifiers: readonly Modifier[]`.** Une seule liste, sur `Match`, à côté de `cards` et de `rules`.

**Pourquoi pas sur l'unité.** Trois raisons, dont une est bloquante. *(a)* Un modificateur peut porter sur une **case** (le Mur de force) ou sur un **camp** ; un champ sur `Unit` ne peut pas les tenir. *(b)* `until` nomme **un numéro de tour** : c'est une notion de partie, pas de plateau. Or `Board` est la couche géométrique de l'Epic 1, et elle ne connaît ni les tours ni les cristaux — lui faire porter une date de péremption la ferait sortir de son rôle. *(c)* Bloquant : `Unit` est une valeur dans une `Map` indexée par case, reconstruite à chaque `moveUnit`, `swapUnits`, `withoutUnit().withUnit(…)`. Chaque nouveau chemin de reconstruction serait une occasion d'oublier de recopier le champ, **en silence**.

**Pourquoi pas sur le camp** (`SideState`). Le propriétaire naturel serait « celui qui a joué la carte », mais la cible est souvent l'unité **adverse** (Dissipation, Chaînes de givre). Deux listes voudraient dire deux lectures partout. `movedThisTurn` et `inert` sont sur le camp parce qu'ils ne parlent **que** de ses propres unités, par définition ; ce n'est pas le cas ici.

**Une liste, ou un fait daté dont on déduit le reste ?** Les deux, et c'est le partage que je propose :

- **Un fait daté** quand on peut déduire la réponse d'une seule information — c'est ce que `lastAttackTurn` fait pour la nulle par inaction, et c'est **plus sûr qu'une liste** parce qu'il n'y a rien à maintenir. Le **Fou du Roi** est exactement ça : `Match.heroMovedTurn` par camp, *« le dernier tour où mon héros a marché »*, posé dans `move`, lu au début du tour. Aucun balayage, aucune expiration, aucun risque d'oubli.
- **Une liste** quand le fait porte un contenu qu'on ne peut pas déduire (quel bonus, sur qui, jusqu'à quand). Les quatre cartes de la famille A.

**Et à l'intérieur de la liste, la date, jamais le décompte.** C'est la leçon du §3.1 : Duelyst incrémente `numEndTurnsElapsed`, et doit rattraper deux fois parce qu'un compteur ne sait pas quand il est né. Une date le sait :

```ts
/** Combien de tours ont déjà été joués, par l'un ou l'autre camp. Déduit, jamais stocké. */
export function turnsTaken(match: Match): number {
  return (match.turn - 1) * 2 + (match.toPlay === match.opening ? 0 : 1);
}
```

Une carte qui dit « 2 tours » pose `until = turnsTaken(match) + 2`. Une carte qui dit « jusqu'à la fin de ce tour » pose `until = turnsTaken(match) + 1`. Le balayage garde ce dont la date n'est pas atteinte, et **il n'y a rien à rattraper** : le même calcul vaut que la carte soit jouée à son tour ou pendant celui d'en face, en début ou en fin de tour, et il resterait juste le jour où une carte donnerait deux tours de suite. `Match` ne gagne **aucun champ** pour ça : `turn`, `toPlay` et `opening` existent déjà.

> **Une note sur le vocabulaire, parce qu'elle mord.** Notre `turn` compte les **tours pleins** : il n'avance que quand le camp qui a ouvert reprend la main. « Le mur tient 2 tours » ne veut presque sûrement pas dire deux tours pleins (quatre prises de main), mais *« mon tour, le leur, et il est parti »*. D'où `turnsTaken`, qui compte les **prises de main**. Le mot est à ajouter au glossaire, et le sens de « 2 tours » sur une carte est à trancher — voir §8.

### 5.4 Le problème dur, et comment je propose de le régler

**Le voilà, et c'est le vrai obstacle de cette story.** Œil du chasseur donne +2 de portée. La portée fait le contrôle, le contrôle fait le mat. Or **toutes** les fonctions qui calculent le contrôle reçoivent un `Board`, pas un `Match` : `controlOf(unit, board)`, `controlOfSide(side, board)`, `isInCheck(hero, board)`, `escapesOf(hero, board)`, `coveredFrom(board, from, coverage)`, `squaresFor(target, aiming)`. Si le +2 vit sur `match.modifiers`, **le calcul du mat ne le voit pas**, et il mate sur la portée imprimée. Ce serait un bug silencieux sur la condition de victoire.

Trois façons d'en sortir, et je recommande la troisième.

**(a) Faire descendre les modificateurs dans la couche plateau** : `controlOf(unit, board, modifiers)`, et ainsi de suite sur six ou sept fonctions, plus tous leurs appelants. Honnête, mais ça touche l'Epic 1 et l'Epic 2, terminées et couvertes à 100 %.

**(b) Écrire le bonus sur l'unité du plateau** et le retirer à l'expiration. C'est `_modifiedATK` de SabberStone. **À écarter** : c'est le modèle mutable déguisé, la valeur imprimée est perdue, et `control.ts` l'interdit déjà noir sur blanc — *« Step 4 is what forbids remembering anything on the unit »*.

**(c) Un plateau dérivé, calculé à la demande.** Une fonction pure dans `match/` :

```ts
/**
 * Le plateau tel qu'il compte **maintenant** : les unités avec leurs caractéristiques
 * effectives — imprimé + terrain + auras + modificateurs (ADR-15, dans cet ordre).
 *
 * Une valeur calculée, jamais rangée sur la partie. `match.board` garde les valeurs
 * imprimées, et c'est lui qu'on modifie ; celui-ci, on ne fait que le lire.
 */
export function boardInForce(match: Match): Board;
```

Tout ce qui est en aval garde **exactement sa signature actuelle** et donne la bonne réponse : `endOfTurn` lit le mat sur `boardInForce(match)`, `squaresFor` reçoit ce plateau-là dans son `Aiming`, `activation.ts` aussi. Le pliage — terrain, auras, modificateurs — se fait **dans une seule fonction**, à l'endroit du code qui connaît les tours. `Board` reste de la géométrie pure et n'apprend jamais ce qu'est un modificateur.

**Le danger, et il est réel** : deux plateaux circulent, et quelqu'un finira par appeler `moveUnit` sur le plateau dérivé et le ranger sur la partie — les valeurs imprimées seraient perdues pour de bon. Trois garde-fous : le nom le dit (`inForce` = « en vigueur »), le plateau dérivé n'est **jamais** rangé sur la partie, et un test épingle qu'après avoir joué Œil du chasseur, `match.board` porte toujours la portée imprimée tandis que `boardInForce(match)` porte +2. Si ce danger se révélait ingérable à l'usage, on bascule sur (a) : le comportement serait identique, seules les signatures changeraient.

Et il y a une jolie coïncidence : `boardInForce` est **le `Context` que l'étude lichess avait déjà prévu** (`etude-lichess.md` §5) — *« calculé une fois, passé partout »*.

### 5.5 Comment une carte écrit tout ça

Un seul mot de plus dans la liste des huit de la story 3.1 :

```ts
/** Tenir un changement pendant un moment. `turns` est imprimé sur la carte (ADR-04). */
| { readonly does: typeof HOLD; readonly change: Change; readonly on: number; readonly turns: number }
```

`on` est le **numéro d'un choix** déjà fait, comme pour les huit autres effets. Et **`turns` compte les prises de main, celle en cours comprise** : `1` veut dire *« jusqu'à la fin de ce tour-ci »*, `2` *« ce tour-ci et celui d'en face »*. Le moteur en fait une date, `until = turnsTaken(match) + turns`, et ne garde jamais le nombre de la carte.

Les quatre cartes, en données, sans une ligne de moteur écrite pour elles :

```json
{ "id": "hunters-eye", "cost": { "generic": 2 }, "spell": {
  "choices": [{ "what": "unit", "whose": "friend" }],
  "effects": [{ "does": "hold", "on": 0, "turns": 1, "change": { "does": "range", "by": 2 } }] } }

{ "id": "dispel", "cost": { "generic": 2 }, "spell": {
  "choices": [{ "what": "unit", "whose": "enemy" }],
  "effects": [{ "does": "hold", "on": 0, "turns": 1, "change": { "does": "controlsNothing" } }] } }

{ "id": "frost-chains", "cost": { "generic": 2 }, "spell": {
  "choices": [{ "what": "unit", "whose": "enemy" }],
  "effects": [{ "does": "hold", "on": 0, "turns": 2, "change": { "does": "cannotAct" } }] } }

{ "id": "force-wall", "cost": { "generic": 2 }, "spell": {
  "choices": [{ "what": "unit", "whose": "friend" }, { "what": "square", "from": 0, "range": 1, "must": ["empty"] }],
  "effects": [
    { "does": "ground", "where": 1, "ground": { "blocksMovement": "everybody", "blocksSight": true } },
    { "does": "hold", "on": 1, "turns": 2, "change": { "does": "unground" } } ] } }
```

Le Mur de force est le cas qui valide le modèle : **il n'a besoin d'aucun mécanisme nouveau**. Il pose son terrain avec le `ground` de la story 3.1, puis il tient un modificateur qui, en mourant, retire ce terrain. Deux effets dans la liste — et la story 3.1 a déjà tranché qu'une carte porte **une liste** d'effets.

Et l'aura du Banneret n'est pas un effet du tout : c'est une **propriété imprimée sur l'unité**, lue à chaque question, jamais stockée :

```ts
// packages/engine/src/cards/card.ts — UnitTemplate gagne un champ
/** Ce que cette unité donne à ses voisines, tant qu'elle est là. Lu, jamais posé. */
readonly aura?: { readonly whose: Whose; readonly change: Change };
```

### 5.6 Ce qui se calcule au lieu de se stocker — **et c'est la solution la moins chère, il faut le dire fort**

**Oui : l'aura du Banneret se lit à la volée, exactement comme `effectiveCoverage` lit déjà le terrain sous une unité.** C'est la réponse la plus importante de cette étude, et elle nous économise tout le §3.1 — les deux phases, les sous-modificateurs, la liste des cartes qui entrent et qui sortent, le suivi des morts.

Ça tient en une fonction, en miroir de `effectiveCoverage` qui existe déjà :

```ts
/** La vitesse effective d'une unité : imprimée + ce que ses voisins lui donnent. */
export function effectiveSpeed(unit: Unit, board: Board): number {
  const printed = unit.speed ?? MOTIONLESS;
  const around = neighbors(unit.square);
  // chaque ami voisin qui porte une aura de déplacement ajoute son bonus
  …
}
```

**Ce que ça règle tout seul, et qui coûte cher aux trois autres :** le Banneret meurt → le bonus disparaît, personne n'a rien à retirer. Le Banneret marche d'une case → les voisins changent, la réponse change. Deux Bannerets côte à côte → les deux bonus s'additionnent parce que la boucle voit les deux. Le Banneret est **paralysé** → il donne toujours son aura, et c'est cohérent avec notre règle d'une unité inerte qui contrôle toujours (PRD §7.1).

**Et où ça casse.** Trois endroits, à connaître :

1. **Un effet qui doit être constaté à un instant** ne peut pas se recalculer. *« Quand une de tes unités meurt, une alliée voisine gagne un jeton d'armure »* (Symbiose, Druide blanc) doit être lu **au moment de la mort** : une fois l'unité retirée, plus personne ne sait qui était voisin. Ces cartes ne sont pas dans nos onze, mais la frontière est là, et elle est nette : **une aura se recalcule, un souvenir se stocke.**
2. **Une aura qui dépendrait d'une aura** ferait une boucle. Aucune de nos cartes ne le demande. À interdire par construction — le pliage lit les auras depuis les valeurs **imprimées** des voisins, jamais depuis leurs valeurs effectives. C'est un choix à écrire, sinon quelqu'un l'écrira dans l'autre sens.
3. **Le coût**, qui est le seul vrai argument d'en face. Chaque question de contrôle reconstruirait le plateau effectif. Ordre de grandeur, avec les chiffres de l'ADR-03 : vingt unités, huit voisins chacune, quelques centaines d'opérations sur des entiers — et une position par clic, pas un million par seconde. C'est gratuit à notre échelle, et Fireplace le fait déjà **en Python** après chaque action (`game.py:141`).

### 5.7 Quand le moteur repasse — famille par famille, moment par moment

Nos moments existants sont dans `packages/engine/src/match/` : `beginTurn` et `finishTurnStart` (`turn.ts`), `endOfTurn` et `fullTurnCompleted` (`end-of-turn.ts`), le tout enchaîné par `play` (`play.ts`, cas `END_TURN`).

| Famille | Quand le moteur repasse | Pourquoi là |
|---|---|---|
| **A — ce qui dure** (les 4 cartes) | **un balayage neuf**, dans `play`, cas `END_TURN`, **après `endOfTurn` et avant `beginTurn(next)`** | *Après* `endOfTurn` : sinon Œil du chasseur expirerait avant que le mat soit lu, et la carte ne pourrait **jamais** mater. *Avant* `beginTurn` : le camp suivant doit jouer dans un monde où le mur a disparu. Un fichier, une fonction, une comparaison de dates |
| **B — l'aura** (Banneret) | **jamais** | Rien n'expire. La réponse change parce que le plateau a changé |
| **C — le fait daté** (Fou du Roi) | **`beginTurn`**, là où les cristaux reviennent et où un cristal est gagné | C'est le seul endroit qui donne des cristaux. Il lit `heroMovedTurn` du camp et compare au tour qui vient de finir |
| **D — la capacité activée** (Confesseur, Chambellan, Héraut) | le drapeau « déjà servi ce tour-ci » se vide dans **`finishTurnStart`**, avec `movedThisTurn`, `inert` et les activations | C'est déjà l'endroit où le tour se remet à neuf. La capacité elle-même est une **action**, jouée pendant la phase `free` |
| **E — le piège** (Piège) | **après chaque déplacement** — à la fin de `move`, et aussi de `teleport`, `push` et `swapPlaces`, qui déplacent sans être des déplacements | Le motif de Duelyst : un **constat sur l'état**, une fonction pure `sprung(match, square)` qui répond *« cette case attrape-t-elle celui qui vient d'arriver ? »*. Quatre chemins, une fonction — sinon on posera un piège qu'une téléportation traverse |
| **F — la pièce liée** (Escorte) | **dans `move`** : un refus quand on l'active seule, et un déplacement de plus quand le héros marche | C'est la forme d'un crochet de classe : une question que `move` pose à l'unité |

`fullTurnCompleted` ne sert à **aucune** de nos onze cartes : il ne compte que la nulle par inaction. Ne rien y brancher.

### 5.8 Le découpage de fichiers que je propose

```
packages/engine/src/match/
  modifier.ts      Modifier, Change, On, turnsTaken, sweep(match) — la liste et son balayage
  in-force.ts      boardInForce(match) — le pliage : imprimé + terrain + auras + modificateurs
  turn.ts          inchangé, sauf beginTurn qui lit heroMovedTurn (Fou du Roi)
  play.ts          un appel de plus dans le cas END_TURN, entre endOfTurn et beginTurn
  spell.ts         un cas de plus dans `apply` : HOLD
packages/engine/src/cards/
  effect.ts        HOLD entre dans DOES ; Change y vit avec les autres mots de données
  card.ts          UnitTemplate gagne `aura?`
```

Deux principes du dépôt qui tiennent : **`board/` n'apprend rien** — il continue d'ignorer les tours ; et **le pliage est à un seul endroit**, ce que `control.ts` promettait déjà (*« they will be added here and nowhere else »*) et que `in-force.ts` honore.

---

## 6. Le Piège du Chasseur — le cas le plus dur, et ce qu'il coûte

Le Piège cumule les trois difficultés : il est **caché**, il se déclenche **pendant le tour de l'adversaire**, et il se déclenche **sur un déplacement**.

**Ce que Duelyst fait** (détaillé au §3.1) : deux mécanismes séparés, et c'est leur bonne idée.

1. **Le déclenchement est un constat, pas un abonnement.** La tuile regarde sa propre case après chaque action et demande *« quelqu'un se tient-il sur moi ? »* (`modifierCollectable.coffee:37-56`). Elle ne sait rien du déplacement qui l'a amené.
2. **Le secret est une substitution au moment d'envoyer l'état.** L'effet vrai déclare le type de leurre qui le remplacera (`hideAsModifierType`, `modifierOverwatch.coffee:26`), et l'état préparé pour l'adversaire contient le leurre à sa place (`utils_game_session.coffee:378-379`). L'adversaire voit qu'il y a quelque chose, sans savoir quoi. **Et il faut aussi empêcher le client adverse de le déclencher** : `getCanReactToAction` exige que ce soit la copie qui fait autorité — c'est-à-dire le serveur (`modifierOverwatch.coffee:68-71`).

**Ce que ça coûte chez nous, poste par poste.**

| Poste | Coût | Remarque |
|---|---|---|
| Le déclenchement | **petit** | Une fonction pure `sprung(match, square)` appelée sur les quatre chemins qui déplacent. Le motif de Duelyst se transpose tel quel |
| La **troisième couche du plateau** | **moyen, et déjà prévu** | ADR-15 l'a actée et décrite — *l'objet ne bloque rien, ne coûte rien, et **donne*** — mais **personne ne l'a construite** : `Board` n'a aujourd'hui que les unités et le terrain. C'est une story à part entière, purement additive |
| L'**information cachée** | **le gros morceau, et il n'existe pas** | `Match` ne sait pas répondre *« ce que ce camp voit »*. ADR-15 le dit noir sur blanc : *« le plateau devra un jour savoir répondre "ce que ce camp voit", ce qu'il ne sait pas faire aujourd'hui. **Non implémenté, à concevoir avec les objets.** »* Et ADR-09 range le transport du secret chez Colyseus |

**Et une bonne nouvelle, qui change le calendrier.** Le PRD a déjà **désarmé** le piège : *« Un objet ne tue jamais et ne modifie jamais le contrôle »* (§3.1), et `Docs/classes.md` : *« une carte jouée depuis la main peut coûter du matériel, jamais la partie. Un piège tue un minion, jamais un héros. »* **Donc un piège caché ne peut pas changer la géométrie du mat.** Le cacher est un problème de **présentation**, pas de règles — ce n'est pas le cas dans Duelyst, où un effet caché peut renverser une partie, d'où toute leur machinerie d'autorité.

**Recommandation : construire le Piège visible d'abord.** Les deux camps le voient, il se déclenche par constat, il meurt en se déclenchant. Le jour où le moteur saura répondre *« ce que ce camp voit »*, cacher le piège sera un filtre sur l'état sortant, et le patron à reprendre sera celui de Duelyst — le leurre substitué. **Rien dans le modèle « constat sur l'état » ne sera à reprendre** : c'est précisément parce que le déclenchement ne dépend d'aucun abonnement qu'il survivra à l'arrivée du secret.

---

## 7. Ce qu'il ne faut PAS prendre, et pourquoi

**La cascade d'actions parent/enfant.** Chaque action de Duelyst porte `parentActionIndex`, `resolveParentActionIndex`, `resolveSubActionIndices`, `subActionsOrderedByEventType` (`action.coffee:19-24`) : les actions forment un **arbre**, et une action déclenchée par une autre se souvient de qui l'a déclenchée, et à quelle phase. Ça existe pour trois raisons qu'on n'a pas. *(1)* Un objet vivant qui réagit à un événement peut en engendrer d'autres, à l'infini : il faut un arbre pour ne pas boucler. Notre `play` est **un appel qui rend une liste d'événements** — il n'y a pas d'action en vol à laquelle accrocher une réaction. *(2)* L'arbre est **rejoué par le client** pour animer la partie ; chez nous, `renderEvents` lit une liste plate. *(3)* Leur cause profonde est la **réaction pendant le tour de l'autre**, et notre **ADR-11** l'interdit : *au tour de l'attaquant, le défenseur est passif.*

**La file d'attente et les neuf phases par action.** `overwatch` → `before_action` → `action` → `after_action` → `cleanup_action` → `after_cleanup_action` → `modifier_active_change` → `modifier_remove_aura` → `modifier_add_aura` (`gameSession.coffee:2028-2070`). Neuf passages pour **maintenir la cohérence d'un graphe mutable**. Notre équivalent est : la fonction rend un nouvel état, qui est cohérent parce qu'il est neuf. **Une exception à reprendre, et une seule** : l'idée d'un **moment fixe où l'on constate** — c'est ce que fait la phase `modifier_active_change` pour le piège, et c'est ce que nos §5.7 rangent aux quatre chemins de déplacement.

**Le `gameSession` mutable que chaque modificateur garde en référence.** Il n'y a pas une méthode de `modifier.coffee` qui n'écrive `@getGameSession()`. Un modificateur est vivant : il s'abonne (`startListeningToEvents`), il garde des caches (`_private.cachedCardsInAura`), il exécute des actions sur la partie, il a des enfants qu'il tue en mourant. **ADR-02 interdit tout ça** : un état entre, un nouvel état sort. Notre modificateur est une valeur dans une liste ; il ne s'abonne à rien, il ne garde rien, il ne tue personne. C'est le moteur qui, à un moment nommé, lit la liste.

**Une classe par effet de carte.** 718 fichiers dans `modifiers/`, dont `modifierDealDamageWatchTeleportEnemyToYourSide.coffee`. Chacun est une carte. **ADR-05 l'interdit** *(une carte est une donnée, pas du code)*, et cette lecture donne la mesure de ce que l'ADR évite : notre modèle doit rendre les quatre cartes de la famille A **écrites en JSON, sans une ligne de moteur pour elles** — c'est le critère de fin de la story, comme les six sorts de la 3.1.

**Le cache.** `cachedIsActive`, `cachedBuffedAttributes`, `cachedCardsInAura`, `flushCachedAttribute`, `updateCachedStateBeforeActive` / `AfterActive`, `flushAllCachedData`. Des centaines de lignes de `modifier.coffee` et de `card.coffee` ne servent qu'à ça. Un cache protège un recalcul coûteux sur un graphe mutable ; notre recalcul complet est une poignée d'opérations sur des entiers de 64 bits (ADR-03).

**L'algèbre des empilements et les quatre relations à la base** (`attributeBuffs`, `…Absolute`, `…Rebased`, `…Fixed`, `maxStacks`, `isStacking`, `_getNumStacksPreceding`). Nous avons besoin de **`+n`**. Le plafond de portée à 4 est déjà une règle du PRD (§4.1), pas une propriété de modificateur, et les trois cartes qui s'en approchent sont dans des kits hors MVP.

**Enfin, deux choses de SabberStone.** La file à priorité d'instructions d'aura (`Aura.cs:23-26` et `67` : `RemoveAll`, `AddAll`, `Add`, `Remove`) et la réconciliation gauche/droite d'`AdjacentAura.Update()` : les deux n'existent que **parce que l'aura est stockée**. Ne pas la stocker les fait disparaître toutes les deux.

---

## 8. Ce qui reste à trancher par l'utilisateur

1. **Œil du chasseur compte-t-il dans le mat du tour où il est joué ?** Je propose **oui** : le modificateur expire *après* que `endOfTurn` a lu la position. Sinon un +2 de portée ne pourrait **jamais** mater, et la carte perdrait sa raison d'être dans un kit dont le verbe est *atteindre*. L'inverse est défendable — *« l'échec doit être tenable par la position nue »* — et c'est une décision de jeu, pas de code.

2. **« Le mur tient 2 tours » : deux quoi ?** Notre `turn` compte les **tours pleins** (les deux camps ont joué). Je propose de lire la carte en **prises de main** : je le pose, l'adversaire joue, et le mur a disparu quand je reprends la main — c'est `turns: 2`, et c'est la même fenêtre que Chaînes de givre. Deux autres lectures existent : *« deux de mes tours »* (quatre prises de main, `turns: 4`) ferait du mur une carte bien plus forte, et *« deux tours pleins »* dirait la même chose. C'est une décision de jeu : le moteur, lui, sait faire les trois sans changer d'une ligne.

3. **Les trois cartes de cour qui demandent une action nouvelle** — Confesseur, Chambellan, Héraut — sont une **capacité que le joueur active**, avec un choix, une fois par tour. Ça demande une huitième action (`useAbility`) et, pour le Chambellan, de regarder le dessus de son deck : de l'information cachée. Je propose de **les sortir de la 3.2** et de n'y garder que les familles A, B et C — six cartes sur onze, un seul mécanisme nouveau. C'est le même raisonnement que la 3.1 a tenu pour se séparer de ce qui dure.

4. **Le Piège : visible d'abord ?** Je propose oui, pour la raison du §6 : un piège qui ne peut ni tuer un héros ni changer le contrôle ne peut pas changer le mat, donc le cacher est un travail de présentation qu'on peut faire plus tard sans rien reprendre. Et la troisième couche du plateau (l'objet) est de toute façon une story à part.

5. **L'Escorte : trois règles à écrire avant de coder.** Quand le héros marche, sur quelle case l'Escorte va-t-elle ? S'il n'y en a aucune de libre, le héros est-il empêché de marcher, ou l'Escorte reste-t-elle sur place ? Et quand le héros **échange sa place** (le Voleur) ou se **téléporte** (Clignotement), l'Escorte suit-elle ? Aucun des trois dépôts n'a de pièce liée — je n'ai rien à en rapporter, ni en bien ni en mal.

6. **Le nom `modifier`**, arbitré au §5.2 parce que l'ADR-15 l'emploie déjà. Si l'utilisateur préfère un autre mot, c'est le moment : après, il faudra le changer dans l'ADR-15 aussi, et le glossaire interdit d'en avoir deux.

---

## 9. Ce qu'on prend, en une page

| | Quoi | D'où | Licence |
|---|---|---|---|
| **PRENDRE** | Recalculer depuis la valeur imprimée, dans un ordre figé — jamais écrire sur l'unité | Duelyst `card.coffee:1907-1953` *(et notre ADR-15)* | CC0 |
| **PRENDRE** | Une aura, c'est de la géométrie : une seule question, *« quelles cases ? »* | Duelyst `modifierAuraAboveAndBelow.coffee` | CC0 |
| **PRENDRE** | Un piège est un **constat sur l'état** posé à un moment fixe, pas un abonnement | Duelyst `modifierCollectable.coffee:37-56` | CC0 |
| **PRENDRE** | La durée est un nombre imprimé sur la carte | Duelyst `faction2.coffee:707` | CC0 |
| **PRENDRE** | « Une fois par tour » = un drapeau vidé au début du tour | Duelyst `…OncePerTurn.coffee:38-40` | CC0 |
| **PRENDRE** | Interdire se déclare en données | Duelyst `modifierCannotMove.coffee:12-15` | CC0 |
| **LIRE** | Une seule liste plate sur la partie, balayée à un seul moment | SabberStone `Game.cs:76`, `941-954` | AGPL |
| **LIRE** | Le continu n'est jamais écrit sur l'entité : il s'additionne à la lecture | SabberStone `Character.cs:637-639` | AGPL |
| **LIRE** | Une carte déclare trois choses nommées : maintenant · en continu · en attente | Fireplace `mage.py:41-43` | AGPL |
| **LIRE** | Recalculer toutes les auras après chaque action est abordable | Fireplace `game.py:141`, `275-298` | AGPL |
| **LIRE** | Le leurre substitué au moment d'envoyer l'état — pour le piège caché, plus tard | Duelyst `modifierOverwatch.coffee:26`, `utils_game_session.coffee:378-379` | CC0 |
| **IGNORER** | Compter les fins de tour écoulées *(ils le rattrapent deux fois)* | Duelyst `modifier.coffee:2111-2131`, `modifierStunned.coffee:38-39` | — |
| **IGNORER** | L'aura maintenue par ajout/retrait de sous-objets, un par voisin | Duelyst, SabberStone `AdjacentAura.cs` | — |
| **IGNORER** | La cascade d'actions, la file d'attente, les neuf phases, le `gameSession` mutable | Duelyst | — |
| **IGNORER** | Une classe par effet de carte *(718 fichiers)* | Duelyst | — |
| **IGNORER** | Les caches, l'algèbre des empilements, `durability`, la dissipation chasseuse de modificateurs | Duelyst | — |

**Et la phrase à retenir de toute la lecture :** les trois moteurs sont d'accord pour ne **jamais** écrire un effet continu sur l'entité, et les trois dépensent des centaines de lignes à **maintenir** ce qu'un moteur immuable peut simplement **relire**. Notre avantage n'est pas d'avoir un meilleur modèle d'effets — c'est que le nôtre n'a presque rien à tenir.
