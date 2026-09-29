# Étude — sous quelle forme on écrit une carte, et qui l'empêche de mentir

> Étude demandée avant de coder la story 3.5 (`implementation-artifacts/STORY-3.5-le-schema-d-une-carte.md`).
> Sources : `inspiration/fireplace`, `inspiration/SabberStone`, `inspiration/duelyst`, dans leur version clonée le 2026-09-22.
> Conventions de verdict : **PRENDRE** = à transposer chez nous · **LIRE** = bonne architecture, licence ou langage qui interdit la copie, on réécrit · **IGNORER** = hors sujet chez nous.

---

## La question

**Une carte s'écrit-elle en donnée ou en code, qu'est-ce qui refuse une carte incohérente avant la partie, et qu'est-ce qui empêche un joueur de prétendre que son archer tire à neuf cases ?**

---

## Ce que la licence autorise, et c'est la première chose à dire

| Dépôt | Licence | Ce que j'ai le droit d'en faire |
|---|---|---|
| `inspiration/duelyst` | **CC0** — domaine public | **tout**, copier compris. Je cite son code dans cette étude, et je dis où |
| `inspiration/fireplace` | **AGPL-3** | **lire seulement**. Copier une ligne obligerait à ouvrir tout notre code. Je décris, je ne reproduis rien |
| `inspiration/SabberStone` | **AGPL-3** | même règle |

Une **idée** ne se protège pas ; sa **mise en mots** si. Donc : « Hearthstone décrit une carte comme un sac d'étiquettes » est une idée, je la reprends librement. Les lignes de C# qui l'implémentent, non — je ne les copie pas.

**Un cas à part, et il compte** : `inspiration/SabberStone/SabberStoneCore/resources/Data/CardDefs.xml` (22,8 Mo, 8 303 cartes) et `PlayErrors.xml` (11 Ko, 46 entrées) ne sont pas le code de SabberStone. Ce sont **les fichiers de données du jeu Hearthstone lui-même**, extraits du client par l'outil `hsdata` et redistribués. L'AGPL de SabberStone ne les couvre pas. Je les décris comme un format de fichier, en réécrivant les extraits plutôt qu'en les recopiant — c'est le format qui nous intéresse, pas le contenu.

---

## Ce que j'ai lu

### Fireplace — Hearthstone en Python, AGPL

| Fichier | Lignes | Ce que j'y ai cherché |
|---|---|---|
| `inspiration/fireplace/fireplace/cards/__init__.py` | 281 | **le cœur du sujet** : comment la donnée officielle et le code d'une carte sont recollés |
| `inspiration/fireplace/fireplace/targeting.py` | 135 | le vocabulaire de ciblage, et comment une cible proposée est revérifiée |
| `inspiration/fireplace/fireplace/enums.py` | 223 | la liste `PlayReq` — les 46 conditions de jeu de Hearthstone |
| `inspiration/fireplace/tests/test_carddb.py` | 66 | **le seul validateur de cartes des trois dépôts** |
| `inspiration/fireplace/helper/requirements.py` | 58 | le script qui recopie les conditions de la donnée vers le code |
| `inspiration/fireplace/helper/generator.py` | 139 | le script qui fabrique le squelette d'une carte à partir de sa donnée |
| `inspiration/fireplace/kettle/kettle.py` | 389 | **ce qu'un client envoie sur le réseau** |
| `inspiration/fireplace/fireplace/cards/classic/mage.py` | 216 | à quoi ressemble une carte écrite à la main |
| `inspiration/fireplace/fireplace/cards/classic/hunter.py` | 236 | idem, avec des conditions de ciblage |
| `inspiration/fireplace/fireplace/dsl/selector.py` | 747 | leur façon de désigner des cibles — comparée à notre `Target` |

**Je n'ai pas pu lire `inspiration/fireplace/fireplace/cards/CardDefs.xml`** : le dépôt le stocke en Git LFS et le clone n'a récupéré que le pointeur de 133 octets à la place du fichier de 25,6 Mo. J'ai lu le même fichier dans SabberStone, qui l'a en clair.

**Je n'ai pas lu** : `actions.py` (71 Ko), `card.py` (55 Ko) autrement qu'en ciblant la classe `BaseCard`, ni les ~25 dossiers de cartes. J'ai échantillonné deux fichiers de cartes (mage, chasseur) sur environ deux mille.

### SabberStone — Hearthstone en C#, AGPL

| Fichier | Lignes | Ce que j'y ai cherché |
|---|---|---|
| `SabberStoneCore/resources/Data/CardDefs.xml` | 22,8 Mo | **le vrai format d'une carte Hearthstone** |
| `SabberStoneCore/resources/Data/PlayErrors.xml` | 11 Ko | **le vocabulaire des refus, écrit en donnée** — la trouvaille la plus réutilisable |
| `SabberStoneCore/src/Loader/CardLoader.cs` | 98 | comment le XML devient des objets, et ce qui n'est pas vérifié en le faisant |
| `SabberStoneCore/src/Loader/CardDef.cs` | 51 | la coupure entre les conditions de jeu et le comportement |
| `SabberStoneCore/src/Model/Card.cs` | 1 027 | comment les conditions de la donnée sont transformées une fois pour toutes en tests exécutables |
| `SabberStoneCore/src/Model/Entities/Playable.Targeting.cs` | 454 | **lister les cibles / revérifier une cible** — notre `squaresFor` / `badChoice` |
| `SabberStoneCore/src/Enchants/Power.cs` | 54 | les emplacements nommés d'un comportement de carte |
| `SabberStoneCore/src/CardSets/Standard/CoreCardsGen.cs` | 2 894 | à quoi ressemblent 200 cartes écrites en code |
| `SabberStoneCore/src/Tasks/PlayerTasks/PlayCardTask.cs` | 105 | ce que contient l'action « jouer une carte » |
| `core-extensions/SabberStoneKettle/src/KettleProtocol.cs` | 547 | **ce qui passe sur le câble** |
| `core-extensions/SabberStoneBuildCardSet/src/Generate.cs` | 577 | le générateur qui écrit les fichiers de cartes depuis la donnée |

**Je n'ai pas lu** : `src/Auras/` (les auras — c'est le sujet de `etude-effets-qui-durent.md`, déjà faite), les 95 fichiers de `src/Tasks/SimpleTasks/`, ni les 7 autres fichiers `*CardsGen.cs` (30 499 lignes en tout). J'ai lu 200 lignes autour d'une carte dans `CoreCardsGen.cs` et compté le reste.

### OpenDuelyst — un jeu de cartes sur grille, CC0

| Fichier | Lignes | Ce que j'y ai cherché |
|---|---|---|
| `app/sdk/validators/validatorPlayCard.coffee` | 61 | **la réponse à la question de la triche**, en clair, dans 6 lignes |
| `app/sdk/gameSession.coffee` | 3 607 | ciblé : `getExistingCardFromIndexOrCreateCardFromData`, `createCardForIdentifier`, `getIsRunningAsAuthoritative` |
| `app/sdk/cards/cardsLookup.coffee` | 1 165 | leur identifiant de carte : un entier |
| `app/sdk/cards/cardFactory.coffee` | 236 | comment on retrouve une carte à partir de son numéro |
| `app/sdk/cards/factory/core/faction1.coffee` | 1 219 | à quoi ressemble une carte écrite en code |
| `app/sdk/cards/card.coffee` | 2 376 | ce qu'une carte porte — et ce qu'elle ne devrait pas porter |
| `app/sdk/spells/spell.coffee` | 371 | leur façon de déclarer une cible sur une grille |
| `scripts/generate_packages.js` | 1 476 | ciblé : le prix payé pour avoir mis la donnée dans le code |

**Je n'ai pas lu** : les 718 fichiers de `modifiers/` (sujet déjà traité dans `planning-artifacts/etude-effets-qui-durent.md`), les 257 fichiers de `spells/`, ni les 37 998 lignes de `cards/factory/`. J'ai lu un fichier de cartes sur 68 et compté les autres.

### Mesures faites sur notre propre outillage

J'ai écrit quatre petits programmes jetables dans le bac à sable de la session pour **mesurer** ce que TypeScript attrape vraiment dans un fichier JSON — les résultats sont au §7. Rien n'a été écrit dans le dépôt.

---

## 1. Le modèle de Hearthstone, tel qu'il est vraiment

### 1.1 Une carte est un sac d'étiquettes, et rien d'autre

Voici la carte *Métamorphose* (« Transforme un serviteur en mouton 1/1 »), telle qu'elle est écrite dans le fichier de données du jeu — `SabberStoneCore/resources/Data/CardDefs.xml`, ligne 69461. J'ai retiré les quatorze traductions de chaque texte et gardé l'anglais, sinon l'entrée fait soixante-dix lignes :

```xml
<Entity CardID="CS2_022" ID="77" version="2">
  <Tag enumID="185" name="CARDNAME"  type="LocString"> <enUS>Polymorph</enUS> </Tag>
  <Tag enumID="184" name="CARDTEXT"  type="LocString"> <enUS>Transform a minion into a 1/1 Sheep.</enUS> </Tag>
  <Tag enumID="48"  name="COST"      type="Int" value="4"/>
  <Tag enumID="202" name="CARDTYPE"  type="Int" value="5"/>
  <Tag enumID="199" name="CLASS"     type="Int" value="4"/>
  <Tag enumID="203" name="RARITY"    type="Int" value="2"/>
  <Tag enumID="321" name="COLLECTIBLE" type="Int" value="1"/>
</Entity>
```

Quatre choses à en retenir :

1. **Il n'y a pas de forme par type de carte.** Une créature, un sort, une arme sont le même objet : une liste de paires étiquette/valeur. Qu'une carte ait une attaque ou des points de vie est simplement une question d'**étiquette présente ou absente**. « C'est un sort » est lui-même une étiquette (`CARDTYPE = 5`).
2. **L'étiquette est un numéro**, et son nom lisible (`COST`) est là pour les humains — le programme lit `enumID="48"`. C'est un choix de stabilité : renommer une étiquette ne casse rien.
3. **Le type de la valeur est écrit à côté d'elle** : `Int`, `String`, `LocString` (un texte traduit en quatorze langues). Le fichier se décrit donc partiellement lui-même.
4. **Aucun schéma.** Ni XSD, ni JSON Schema, ni classe générée. Rien, nulle part, ne dit qu'une carte *doit* avoir un coût.

### 1.2 Ce que la carte ne dit pas : ce qu'elle fait

Cherchez « transformer » dans l'extrait ci-dessus : il n'y a rien. « Transform a minion into a 1/1 Sheep » est un **texte d'affichage traduit**, pas une instruction. **La donnée officielle de Hearthstone ne contient pas le comportement des cartes.** Elle contient les chiffres, les mots-clés, le texte et les conditions de ciblage — et c'est tout.

C'est pour ça que les deux moteurs Hearthstone écrivent le comportement **en code**, et qu'ils n'ont pas le choix : personne ne le leur donne.

- **Fireplace** : une classe Python par carte, nommée d'après l'identifiant de la carte. Dans `fireplace/cards/classic/mage.py`, la classe `NEW1_012` (« Ver de mana ») tient en une ligne : un événement — *quand mon camp joue un sort* — auquel on accroche un effet — *renforcer cette créature*. Les opérateurs Python sont détournés pour que ça se lise comme une phrase.
- **SabberStone** : un objet `Power` par carte, dans un grand fichier par extension. `Power` (`src/Enchants/Power.cs`) est un **enregistrement à emplacements nommés** : une aura, un enchantement, un déclencheur, et cinq emplacements de tâche — `PowerTask` (ce que la carte fait quand on la joue), `DeathrattleTask` (quand elle meurt), `ComboTask`, `TopdeckTask`, `OverkillTask`. Un emplacement par **moment où la carte a la parole**. C'est un modèle clair, et je le reprends au §10.

### 1.3 En revanche, le **ciblage** est bel et bien dans la donnée — et c'est notre `Target`

C'est la trouvaille la plus utile des deux dépôts Hearthstone, et elle valide ADR-05 mieux que n'importe quel argument.

Hearthstone possède un vocabulaire fermé de **conditions de jeu** — les `PlayReq` —, chacune avec un numéro stable et un paramètre facultatif. Le fichier `SabberStoneCore/resources/Data/PlayErrors.xml` **est ce vocabulaire, écrit en donnée**, et il se décrit entièrement lui-même. Une entrée, réécrite en clair :

| Champ | Valeur pour la condition n° 8 | Ce que ça veut dire |
|---|---|---|
| `reqID` | `8` | le numéro stable |
| `name` | `REQ_TARGET_MAX_ATTACK` | le nom symbolique |
| `description` | *« Target must have a max atk of: »* | **la phrase montrée au joueur** |
| `alwaysRequired` | `false` | vérifiée seulement si la carte la demande |
| `hasParam` | `true` | elle prend un nombre (ici : l'attaque maximale) |
| `isTargetDetail` | `true` | elle porte sur la cible, pas sur le droit de jouer |

46 conditions, de « la cible doit être une créature » à « il faut une place libre sur le plateau ». Une carte, dans la donnée du jeu, ne décrit pas son effet — mais elle **liste les numéros des conditions qu'elle impose**. Quand Fireplace décrit la carte *Maître-chien* dans `fireplace/cards/classic/hunter.py`, il n'écrit que trois conditions : cible amie, cible obligatoire s'il y en a une de disponible, et cible de race n° 20 (les bêtes). Aucune ligne de logique.

**C'est exactement notre `Target` de `packages/engine/src/cards/target.ts`** : `what` (case ou unité), `whose` (ami ou ennemi), `role`, `from`, `range`, `sight`, `must`. Un enregistrement de conditions, fermé, lisible des deux côtés. Nous avons inventé la même chose que Blizzard, en plus petit, et pour la même raison : **l'écran doit savoir où le joueur a le droit de cliquer avant qu'il clique, et le moteur doit pouvoir revérifier le clic reçu.**

Le fichier `PlayErrors.xml` contient une seconde section que je n'attendais pas, et qui est une bonne idée : **`DefaultRequirementOrder`**, l'ordre dans lequel les refus doivent être annoncés. « Ce n'est pas ton tour » avant « pas assez de mana », qui vient avant « la cible doit être une créature ». Quand plusieurs refus s'appliquent, le joueur reçoit le plus utile. **Cet ordre est une donnée, pas un `if`.**

*(Détail savoureux et instructif : la ligne 55 de ce fichier est écrite `<RequiremendID>` au lieu de `<RequirementID>` — une faute de frappe de Blizzard. Le chargeur de SabberStone cherche les éléments nommés `RequirementID` et **passe silencieusement à côté** : une condition disparaît de l'ordre d'annonce, sans un mot. C'est précisément ce qu'un contrôle de « clé inconnue » attrape, et c'est l'argument le plus concret en faveur de celui de notre story 3.5.)*

### 1.4 Comment les deux moteurs recollent la donnée et le code

**Fireplace** (`fireplace/cards/__init__.py`, la fonction `merge`, ligne 56) : pour chaque carte de la base, il cherche une classe Python du même nom dans les 25 dossiers de cartes, et **fabrique un type qui hérite des deux**. Puis il passe en revue **dix-sept** noms d'emplacements de comportement (`play`, `deathrattle`, `inspire`, `combo`, `outcast`, `overkill`…) et, quand la carte n'en déclare pas un, il y met une liste vide — le commentaire du code le dit : pour ne pas avoir à tester l'existence de l'attribut à chaque tour de boucle. Les chiffres viennent du XML, le comportement du Python, et les deux sont indissociables ensuite.

**SabberStone** fait l'inverse et va plus loin : un programme séparé, `core-extensions/SabberStoneBuildCardSet`, **lit la donnée et écrit les fichiers de code**. Pour chaque carte il produit un commentaire qui recopie le coût, l'extension, la rareté, le texte et la liste des conditions de jeu, puis une ligne `cards.Add(...)` avec ces conditions déjà remplies, et un `// TODO` en guise de comportement à écrire. Un humain remplit le trou. Résultat, dans `src/CardSets/Standard/CoreCardsGen.cs` à la ligne 762, *Métamorphose* est neuf lignes de commentaire généré suivies d'une ligne de code : les deux conditions de ciblage, et une tâche de transformation vers la carte « mouton ».

**Ce que ça achète :** la partie générée ne peut pas mentir sur le coût ni sur le texte, parce que personne ne la tape à la main. **Ce que ça coûte :** un générateur de 577 lignes, et un fichier de 2 894 lignes qu'on ne peut plus relire en entier.

---

## 2. OpenDuelyst — une carte est du code, et on peut mesurer ce que ça coûte

Duelyst est le seul des trois qui joue sur une grille, donc le seul dont la géométrie ressemble à la nôtre. Sur la question du jour, c'est aussi le contre-exemple le plus net.

**Un identifiant de carte est un entier.** `app/sdk/cards/cardsLookup.coffee` (1 165 lignes) est une table : `Faction1.SilverguardSquire = 14`, `Faction1.AzuriteLion = 21`. C'est tout ce qu'un identifiant est chez eux.

**Une carte est une branche d'un immense `si / sinon si`.** `app/sdk/cards/factory/core/faction1.coffee` est une seule fonction, `cardForIdentifier(identifier, gameSession)`, longue de 1 219 lignes, qui compare l'identifiant reçu à chaque carte de la faction, l'une après l'autre. Pour le général de la faction 1, la branche fait une trentaine de lignes, et **elle mélange tout** :

```coffee
if (identifier == Cards.Faction1.General)
  card = new Unit(gameSession)
  card.setIsGeneral(true)
  card.name = i18next.t("cards.faction_1_unit_argeon_name")
  card.manaCost = 0
  card.setPortraitResource(RSX.general_portrait_image_f1)
  card.setBaseSoundResource( walk : RSX.sfx_unit_run_charge_4.audio, … )
  card.setBaseAnimResource( breathing : RSX.f1GeneralBreathing.name, … )
  card.atk = 2
  card.maxHP = 25
```
*(`app/sdk/cards/factory/core/faction1.coffee`, lignes 81-110 — dépôt CC0, citable.)*

Les chiffres du jeu (`atk = 2`, `maxHP = 25`, `manaCost = 0`), le nom traduit, l'image du portrait, les six bruitages et les onze animations sont dans la même branche de la même fonction. Le dossier `cards/factory/` fait **37 998 lignes** au total.

**Le prix, et il est mesurable.** Le fichier commence par ce commentaire : *« do not add this file to a package — it is specifically parsed by the package generation script »* (« ne mettez pas ce fichier dans un paquet : il est spécifiquement analysé par le script de génération des paquets »). Le script en question, `scripts/generate_packages.js`, fait **1 476 lignes** et lit le code source des cartes **avec des expressions régulières** pour savoir quelles images chaque carte réclame — par exemple, à la ligne 270, il cherche dans le texte du fichier tout ce qui ressemble à `fxResource:` suivi d'un crochet fermant. Quand la donnée vit dans le code, tout outil qui a besoin de la donnée doit **relire le code comme du texte**.

**Aucun validateur de cartes.** Les tests de `test/unit/sdk/cards/` vérifient le **comportement** de cartes une par une, par extension. Rien ne vérifie la cohérence des définitions. Et comme `card.atk = 2` est une affectation de propriété en CoffeeScript, écrire `card.attack = 2` par erreur **crée une propriété que personne ne lit**, sans un mot d'avertissement.

**Une nuance importante, et en leur faveur.** Même chez eux, **le ciblage est déclaratif**. `app/sdk/spells/spell.coffee` (371 lignes) déclare le sort par des attributs de classe plats : `canBeAppliedAnywhere`, `targetType`, `spellFilterType`, `filterCardIds`, `filterRaceIds`, `filterNearGeneral`, `canTargetGeneral`, `radius`. Seul l'**effet** est une méthode qu'on redéfinit. Les trois dépôts convergent donc : **cibler se décrit, agir se programme.** Notre ADR-05 va un cran plus loin en mettant aussi l'effet en donnée — et le §10 dit pourquoi c'est tenable chez nous et ne l'était pas chez eux.

**Et une pièce vivante.** `app/sdk/cards/card.coffee` fait 2 376 lignes et la classe mélange trois choses : ce qui est imprimé sur la carte (`manaCost`, `factionId`, `rarityId`), l'état de la partie (`position`, `isPlayed`, `location`, `modifierIndices`) et huit index de comptabilité du genre `appliedToHandByActionIndex`. C'est un objet qu'on modifie. **ADR-02 l'interdit chez nous** : un état entre, un nouvel état sort. Rien de ce modèle-là ne se transpose.

---

## 3. La triche — ce qui passe réellement sur le câble

> *« quelle protection on aurait contre le fait qu'un joueur envoie une valeur distance modifiée pour une carte d'un archer ? comment le moteur va le savoir ? il doit avoir une valeur de référence ? »*

**Réponse courte : les trois moteurs répondent la même chose, et c'est la même que la nôtre. Un client n'envoie jamais de données de carte. Il envoie un identifiant, ou même seulement un numéro de choix dans une liste que le serveur a lui-même publiée.**

### 3.1 Hearthstone : le serveur publie les coups légaux, le client répond par des numéros

Le protocole de Hearthstone — celui que les deux moteurs reproduisent sous le nom de « Kettle » — fonctionne en deux temps.

**Le serveur envoie un « bloc d'options »** : la liste de tout ce que le joueur a le droit de faire maintenant. Chaque option porte l'identifiant de l'entité concernée et **la liste des identifiants d'entités qu'elle peut viser**. Chez Fireplace, `kettle/kettle.py` construit ça dans `refresh_options` en parcourant les entités jouables du joueur courant.

**Le client répond par cinq entiers.** Dans `core-extensions/SabberStoneKettle/src/KettleProtocol.cs`, le message de réponse porte exactement cinq champs, tous de type entier : l'identifiant du bloc, le numéro de l'option choisie, la cible, la sous-option, la position sur le plateau. **Il n'y a pas de champ où glisser une portée.** Chez Fireplace, `process_send_option` (ligne 195 de `kettle/kettle.py`) prend le numéro reçu et s'en sert pour indexer sa propre liste d'options — le client ne nomme jamais une carte, il désigne une ligne d'une liste que le serveur a écrite.

Et le moteur revérifie quand même. Un commentaire dans `kettle.py`, à propos des entités choisies, dit en substance : *inutile de vérifier ici, Fireplace lèvera une action invalide*. Deux barrières : le protocole ne permet pas de mentir, et le moteur refuserait quand même.

**Le défaut à ne pas reproduire** : `process_send_option` indexe la liste avec le numéro reçu **sans vérifier qu'il est dans les bornes**. Un client qui envoie le numéro 999 provoque une erreur brute du langage, pas un refus propre. Notre équivalent doit être un refus nommé.

### 3.2 SabberStone : lister les cibles, puis revérifier la cible reçue — les deux depuis la même description

`src/Model/Entities/Playable.Targeting.cs` expose deux choses côte à côte :

- **`ValidPlayTargets`** — la liste des personnages qu'on peut viser en jouant cette carte. C'est pour l'écran, et pour l'intelligence artificielle.
- **`IsValidPlayTarget(cible)`** — est-ce que *cette* cible-là est acceptable ? C'est pour la vérification.

Les deux lisent **les mêmes conditions de la même carte**. C'est mot pour mot la raison (2) de notre ADR-05, mise en œuvre dans un moteur qui a servi à des millions de simulations.

Et c'est déjà chez nous : `squaresFor(target, aiming)` liste les cases cliquables, et la fonction `checked` de `packages/engine/src/match/spell.ts` (ligne 210) refait `squaresFor` pour **chaque** choix reçu et rend `BAD_CHOICE` si la case envoyée n'y est pas.

Un détail d'implémentation que je reprends : au **chargement**, SabberStone transforme une fois pour toutes les conditions de la donnée en trois tests exécutables composés (`src/Model/Card.cs`, lignes 240-390) — un sur la cible, un sur « faut-il une cible », un sur « ai-je le droit de jouer ». On interprète la donnée une fois, on l'exécute mille fois.

**Le défaut à ne pas reproduire, et il est grave** : ce grand aiguillage sur les 46 conditions **n'a pas de cas par défaut**. Trois conditions y sont même mises en commentaire, non traitées. Une carte qui porte une condition que le moteur ne connaît pas est jouée **comme si la condition n'existait pas**. Silencieusement. Un aiguillage exhaustif — ce que notre règle `language.md` impose déjà avec ses listes de constantes — rend cette faute impossible à la compilation.

### 3.3 Duelyst : le serveur refuse par principe toute action qui porte des données de carte

Duelyst est en CC0, je peux donc citer. C'est la réponse la plus directe des trois, et elle tient en six lignes — `app/sdk/validators/validatorPlayCard.coffee`, lignes 25-27 :

```coffee
else if gameSession.getIsRunningAsAuthoritative() and action.cardDataOrIndex? and _.isObject(action.cardDataOrIndex)
  # playing card data instead of index
  @invalidateAction(action, targetPosition, i18next.t("validators.invalid_card_message"))
```

En clair : leur action « jouer une carte » porte un champ nommé `cardDataOrIndex`, qui peut être **soit un numéro** (quelle carte de ma main), **soit un objet de données de carte**. Et la règle est : **si la partie en cours est celle qui fait autorité — le serveur — et que le champ est un objet, l'action est refusée, point.** Côté serveur, seul un numéro est accepté.

Deux lignes plus bas (ligne 32) ils resserrent encore : le numéro reçu doit correspondre à ce que le **serveur** croit avoir dans la main du joueur à cette position. Une carte annoncée qui ne colle pas à la main du serveur est refusée.

Et même quand le chemin « données de carte » est ouvert — en partie locale, ou côté client —, la seule chose qui en est lue est le champ `id`. `gameSession.coffee`, ligne 2485 : `card = @createCardForIdentifier(cardDataOrIndex.id)`, qui appelle la fabrique du serveur. **Les chiffres de la carte viennent toujours de la fabrique, jamais du message.** Un client modifié ne se ment qu'à lui-même : le serveur fait tourner la même partie, avec sa propre copie des cartes, et c'est la sienne qui compte.

### 3.4 Chez nous, c'est déjà fait — et voilà où

L'action `playCard` de `packages/engine/src/match/action.ts` (lignes 58-64) porte exactement :

```ts
{ type: 'playCard', by: Side, card: CardId, choices: readonly Square[], pay: readonly Color[] }
```

**Un identifiant de carte, des cases, des couleurs.** Zéro donnée de carte. Le moteur retrouve la carte avec `cardCalled(id, match.cards)`, dans la liste qu'on **lui a donnée** (ADR-02) — et cette liste, en phase réseau, sera celle que le serveur a lue, jamais celle du navigateur.

**La valeur de référence, c'est donc `Match.cards`, la liste que le serveur injecte au moteur au début de la partie.** Un joueur qui modifie `packages/cards/archer.json` dans son navigateur change ce que *son* écran affiche, et rien de plus : le moteur qui compte tourne dans la salle Colyseus (ADR-09), avec la liste du serveur.

**Une différence avec Hearthstone, à assumer explicitement.** Nous envoyons des **cases nommées** (`choices: Square[]`), pas des numéros de lignes dans une liste publiée par le serveur. C'est plus lisible, ça se rejoue à la main, et c'est tout aussi sûr — **à condition que la revérification soit obligatoire, pas optionnelle**. Elle l'est : `checked` refuse par `BAD_CHOICE` toute case absente de `squaresFor`. Ce qu'il ne faut jamais introduire, c'est un chemin d'action qui contourne `checked`.

**Ce qu'il reste à faire, et c'est pour la phase 3, pas maintenant** : le jour où le serveur existe, deux garde-fous de plus, tous les deux copiés de Duelyst. **(a)** Le type de l'action interdit déjà tout champ de données de carte — le garder ainsi, et que la revue le vérifie à chaque story qui touche `action.ts`. **(b)** `card: CardId` doit être **dans la main que le serveur croit** au joueur : c'est déjà le cas (`CARD_NOT_IN_HAND`, `spell.ts` ligne 82), il suffit de ne jamais l'affaiblir.

---

## 4. La validation — personne ne le fait vraiment, et c'est un point pour la story 3.5

J'ai cherché un validateur de cartes dans les trois dépôts. Voilà ce qu'il y a.

**Duelyst : rien.** Aucun fichier ne vérifie la cohérence des définitions de cartes. Les tests testent des comportements.

**SabberStone : rien.** Aucun test ne parcourt la base de cartes. Le seul programme qui la parcoute est le générateur. Le chargeur (`src/Loader/CardLoader.cs`) traduit chaque numéro d'étiquette en valeur d'énumération d'une façon qui **échoue brutalement** sur un numéro inconnu — c'est une vérification, mais elle s'arrête à la première faute et ne dit rien d'utile. Un commentaire du chargeur reconnaît d'ailleurs que le fichier contient des étiquettes en double, et le code les élimine sans le signaler.

**Fireplace : le seul vrai validateur des trois, et il fait 66 lignes.** `tests/test_carddb.py` parcourt **toutes** les cartes de la base et vérifie quatre cohérences entre la **donnée** et le **code** :

| Ce qu'il vérifie | En clair |
|---|---|
| `test_play_scripts` | une carte qui a un comportement « quand on la joue » doit être d'un type qui se joue |
| `test_battlecry_scripts` | une carte dont la donnée dit « cri de guerre » doit avoir un comportement écrit — **avec une liste de 3 exceptions nommées** |
| `test_deathrattle_scripts` | une carte dont la donnée dit « râle d'agonie » doit avoir un comportement écrit — **5 exceptions nommées** |
| `test_card_docstrings` | le nom écrit dans le commentaire du code doit être le vrai nom de la carte |

**C'est le même patron que notre `packages/rules/default.test.ts`** : un test qui confronte la donnée au moteur. Et c'est exactement l'esprit de la story 3.5, en plus petit.

Deux leçons, une bonne et une mauvaise :

**La bonne : les exceptions sont nommées, une par une, dans le test.** Huit identifiants de cartes en tout. Pas de « on saute cette famille », pas de drapeau « à ignorer » dans la donnée : les huit cartes qui échappent à la règle sont écrites dans le test qui les laisse passer, où quiconque peut les compter. **À reprendre tel quel** si un jour une carte de `packages/cards/` doit échapper à une règle du validateur.

**La mauvaise : le contrôle le plus utile est mis en commentaire.** Les lignes 8 à 30 du fichier contiennent, désactivée, la vérification « toutes les étiquettes de la base sont connues de l'énumération » — c'est-à-dire **précisément le contrôle de clé inconnue de notre story 3.5**. Elle est morte parce que la donnée officielle de Hearthstone contient des étiquettes que leur énumération ignore, et qu'ils n'y peuvent rien : ce n'est pas leur donnée.

**La leçon pour nous est nette et va dans le bon sens** : un contrôle « clé inconnue » sur une donnée **étrangère** pourrit et finit en commentaire. Sur **notre** donnée — `packages/cards/`, que nous écrivons et que nous seuls écrivons — il ne pourrit jamais, parce que la seule façon d'y avoir une clé inconnue est d'en avoir tapé une de travers. **La story 3.5 a raison de le faire, et Fireplace en est la preuve par l'absurde.**

**Et un fait à dire simplement : aucun des trois ne rend une liste de problèmes.** Tous s'arrêtent à la première faute, parce que tous vérifient en s'arrêtant sur une erreur ou en posant une assertion de test. Le `problemsWith(cards, rules)` de la story 3.5, qui rend **tout ce qui ne va pas d'un coup**, ne ressemble à rien de ce que j'ai lu. C'est un choix meilleur, pas un choix risqué.

---

## 5. Le format avec des commentaires — ce que j'ai mesuré

> *« on pourrait utiliser un type json plus avancé avec les commentaires dedans par exemple ? je ne sais plus quel format ça s'appelle. Idéalement on aimerait que tout soit typé. »*

**Le format que tu cherches s'appelle JSONC** — « JSON with Comments », du JSON qui accepte les commentaires `//`. C'est celui de `tsconfig.json` et des réglages de VS Code. Son grand frère s'appelle **JSON5** : commentaires, virgule en trop tolérée, clés sans guillemets.

J'ai mesuré ce que notre outillage en fait, plutôt que de le supposer. Quatre essais dans le bac à sable de la session, avec **notre** version de TypeScript et **notre** exécuteur.

### 5.1 Un commentaire dans un `.json` : la compilation dit oui, l'exécution explose

Un fichier `a.json` avec `// the Archer shoots four squares` dedans, importé par un `.ts` :

| Outil | Résultat |
|---|---|
| `tsc` (notre TypeScript 5.9, `resolveJsonModule: true`) | **passe. Silence complet.** |
| `tsx` (ce que lancent nos scripts) | **`SyntaxError: Expected property name or '}' in JSON at position 4`** |
| `node` seul, en important le JSON | même erreur |

C'est la pire combinaison possible : **`npm run typecheck` est vert et `npm test` explose.** TypeScript est permissif parce qu'il utilise pour les `.json` le même analyseur tolérant que pour `tsconfig.json` ; Node applique le vrai JSON. **Un commentaire dans un fichier de `packages/cards/` casserait la suite de tests avec une erreur qui ne parle pas des cartes.**

### 5.2 Renommer le fichier en `.jsonc` : impasse

```
jsonc.ts(1,15): error TS2307: Cannot find module './a.jsonc' or its corresponding type declarations.
```

TypeScript ne résout pas l'extension `.jsonc`. Il faudrait un greffon de compilation **et** un greffon d'exécution. Deux dépendances et une étape de construction pour gagner des commentaires : non.

### 5.3 Ce que TypeScript attrape vraiment dans un `.json` typé — et le trou

C'est la mesure la plus importante, parce que la story 3.5 s'appuie dessus. J'ai écrit un `cards.json` fautif et je l'ai assigné à un type `Card`.

| La faute | `.json` importé et typé | La même donnée écrite en `.ts` |
|---|---|---|
| mauvais type — `"speed": "two"` au lieu d'un nombre | **attrapé** | attrapé |
| clé obligatoire absente — une carte sans `id` | **attrapé** | attrapé |
| **clé inconnue — `"portee": 4` au lieu de `"range"`** | **PAS attrapé** | attrapé |

La preuve tient en deux lignes du même fichier, toutes les deux assignées au même type :

```ts
const a: readonly Card[] = data;                                // JSON importé : PASSE
const b: readonly Card[] = [{ id: 'x', cost: {}, portee: 4 }];  // écrit à la main : ERREUR TS2353
```

**Pourquoi** : TypeScript ne refuse les clés en trop que sur un objet écrit **littéralement dans le source**. Un JSON importé n'est pas un objet littéral : c'est une valeur dont le type a été deviné, et l'assigner à un type plus étroit est autorisé tant que les champs communs collent.

**Conséquence directe sur la story 3.5.** Sa phrase de la ligne 135 — *« Un fichier JSON importé dans un test typé est déjà vérifié structurellement par TypeScript »* — **promet plus que la réalité**. Elle est vraie pour les types et pour les clés manquantes, **fausse pour les clés en trop**. La story s'en sort parce qu'elle fait quand même vérifier les clés en trop par le validateur ; mais la phrase doit être corrigée, sinon quelqu'un décidera un jour que le validateur de forme est redondant. **C'est le seul endroit où cette étude oblige à réécrire la story.**

### 5.4 Alors, où mettre les commentaires ?

Trois façons, toutes en JSON strict, donc sans casser quoi que ce soit :

1. **Une clé de commentaire dans la carte.** `"_note": "Archer — PRD §6.3, tire à 4"`. C'est du JSON valide. **Mais c'est une clé inconnue du type `Card`**, donc le validateur de la story 3.5 la refuserait. Si on veut cette possibilité, il faut décider **maintenant** que le validateur accepte une clé nommée, une seule, et que le type `Card` la porte.
2. **Un fichier voisin.** Les commentaires vont dans `Docs/cartes-communes.md`, qui existe déjà et qui est écrit pour être lu. C'est là qu'on explique *pourquoi* l'Archer tire à quatre ; le JSON dit seulement *qu'il* tire à quatre.
3. **Un nom de fichier par carte.** `packages/cards/archer.json` se commente par son nom.

**Ma recommandation : la 2, et la 1 seulement si tu la demandes.** Le raisonnement : un commentaire dans la donnée finit toujours par périmer sans que rien ne le signale, alors qu'une ligne du catalogue `Docs/cartes-communes.md` est relue chaque fois qu'on parle d'équilibrage. Et le seul commentaire qui compte vraiment — *« pourquoi ce chiffre »* — est une décision de conception, donc il appartient au PRD, pas à la donnée.

### 5.5 Et « tout typé » ?

**La mesure du §5.3 dit que le JSON typé couvre deux des trois fautes de forme sur trois, et que le validateur de la story couvre la troisième.** C'est donc « tout typé » à condition que les deux existent — et la story 3.5 les fait exister tous les deux.

Une option pour plus tard, que je mentionne pour qu'elle ne soit pas réinventée : **engendrer un fichier de schéma JSON depuis le type `Card`** (avec un outil du genre `ts-json-schema-generator`) et poser `"$schema": "..."` en tête de chaque fichier de carte. VS Code offre alors la complétion et souligne les fautes **pendant qu'on tape**. Point important : **ce schéma ne casserait pas ADR-02**, parce que le moteur ne le lirait jamais — il serait engendré, jamais écrit à la main, et servirait seulement à l'éditeur de texte. Ce n'est pas un troisième document à tenir à jour, c'est une sortie de compilation.

**Mais pas maintenant** : ça ajoute une dépendance de développement et une étape de construction pour un confort d'éditeur, alors que les cartes sont écrites par des développeurs qui ont le type `Card` sous la main. **Le jour où ce sera utile est le jour où quelqu'un écrira des cartes sans ouvrir le moteur** — un éditeur de cartes dans l'application (Epic 4 ou plus tard), ou une personne qui n'est pas développeuse.

---

## 6. Les verdicts

| Verdict | Quoi | D'où | Pourquoi |
|---|---|---|---|
| **PRENDRE** | **Un vocabulaire fermé de conditions de ciblage, en donnée, avec pour chacune son nom et sa phrase** | Hearthstone, `PlayErrors.xml` — donnée du jeu, pas du code AGPL | C'est notre `Target` + `Must`. Déjà fait à la story 3.1 ; l'étude confirme qu'on a visé juste, et que la phrase lisible doit vivre à côté du nom |
| **PRENDRE** | **L'ordre dans lequel on annonce les refus, écrit une fois** | Hearthstone, section `DefaultRequirementOrder` | Quand plusieurs refus s'appliquent, le joueur doit recevoir le plus utile. Chez nous : l'ordre dans lequel `play` teste, et l'ordre de la liste `Refusal` |
| **PRENDRE** | **Le serveur refuse par principe toute action qui porte des données de carte** | `duelyst/app/sdk/validators/validatorPlayCard.coffee`, lignes 25-27 — **CC0, copiable** | La réponse à la question de la triche. Chez nous c'est le **type** qui l'interdit, ce qui est plus fort qu'un test au moment de l'exécution |
| **PRENDRE** | **Les chiffres viennent toujours de la fabrique du serveur, même quand le message porte plus** | `duelyst/app/sdk/gameSession.coffee`, ligne 2485 — **CC0** | `cardCalled(id, match.cards)` est déjà exactement ça |
| **PRENDRE** | **Un test qui parcourt toute la donnée et confronte chaque carte au moteur, avec ses exceptions nommées une par une** | `fireplace/tests/test_carddb.py` — architecture, réécrite | Le patron de `packages/rules/default.test.ts`, étendu aux cartes. Les 8 exceptions nommées en clair sont la bonne façon de laisser passer une carte hors norme |
| **LIRE** | **Lister les cibles et revérifier la cible reçue depuis la même description de carte** | `SabberStone/src/Model/Entities/Playable.Targeting.cs` — AGPL | Notre `squaresFor` + `checked` le font déjà. L'étude prouve que le patron tient dans un moteur de production |
| **LIRE** | **Interpréter la donnée une fois au chargement, l'exécuter mille fois** | `SabberStone/src/Model/Card.cs`, lignes 240-390 — AGPL | Utile plus tard si la lecture des cartes coûte. Pas maintenant : on joue un coup par clic |
| **LIRE** | **Un enregistrement à emplacements nommés, un par moment où la carte a la parole** | `SabberStone/src/Enchants/Power.cs` — AGPL | Notre `Card` a `unit` et `spell`. L'epic 3 en ajoutera ; le modèle à imiter est « un emplacement nommé par moment », pas « un champ fourre-tout » |
| **LIRE** | **Engendrer du code depuis la donnée pour que la partie répétitive ne puisse pas mentir** | `SabberStone/core-extensions/SabberStoneBuildCardSet` — AGPL | Bonne idée, mauvais sens pour nous : chez nous c'est la donnée qui est la vérité. Le seul usage qui vaut serait d'engendrer le schéma JSON de l'éditeur depuis le type `Card` (§5.5) |
| **IGNORER** | **Une classe ou une branche de `si/sinon si` par carte** | Fireplace (une classe par carte), Duelyst (`cards/factory/`, 37 998 lignes) | **ADR-05 l'écarte explicitement.** Et Duelyst en montre le prix : 1 476 lignes de script qui relit le code source avec des expressions régulières parce que la donnée y est enfermée |
| **IGNORER** | **Une carte qui est un objet vivant qu'on modifie** | `duelyst/app/sdk/cards/card.coffee`, 2 376 lignes mêlant imprimé, état et comptabilité | **ADR-02 l'interdit** : un état entre, un nouvel état sort. Chez nous `Card` est la carte imprimée, `Match` porte l'état, et les deux ne se touchent pas |
| **IGNORER** | **Un sac d'étiquettes numérotées sans forme par type de carte** | Hearthstone, `CardDefs.xml` | Fait pour 8 303 cartes, quatorze langues et dix ans de compatibilité. Nous aurons quelques dizaines de cartes et un type TypeScript qui les décrit vraiment. Le sac d'étiquettes **perd** le typage, il ne l'apporte pas |
| **IGNORER** | **JSONC et JSON5 comme format de nos cartes** | — | Mesuré au §5 : `tsc` accepte un commentaire, Node explose. Et `.jsonc` n'est pas résolu du tout. Le prix est une dépendance de compilation et une d'exécution, pour des commentaires |
| **IGNORER** | **Le ciblage comme algèbre d'ensembles** | `fireplace/dsl/selector.py`, 747 lignes — AGPL | Chez eux, `+` est une intersection, `|` une union, `-` une différence : « les créatures amies, bêtes, sauf moi » s'écrit d'un trait. C'est élégant **et c'est du code** : ça ne se met pas en JSON sans inventer une écriture d'arbre d'expressions. Voir §7, dernier point |

---

## 7. Ce que je propose pour notre moteur

Rien de tout ça ne demande de refondre quoi que ce soit. Cinq propositions, de la plus utile à la plus lointaine.

### 7.1 `CardProblem` porte un nom, pas seulement une phrase

La story 3.5 propose :

```ts
export type CardProblem = { readonly card: CardId; readonly says: string };
```

Le `PlayErrors.xml` de Hearthstone porte **les deux** pour chaque condition : un nom symbolique stable (`REQ_TARGET_MAX_ATTACK`) et une phrase pour l'humain (*« Target must have a max atk of: »*). C'est ce qui permet de trier, de compter, de tester sans dépendre d'une chaîne de caractères, et d'afficher quand même quelque chose de lisible. Et notre règle `language.md` dit déjà : *« raison d'un refus : un nom, jamais une phrase »* — c'est ce qui a donné le type `Refusal`.

Je propose la même forme :

```ts
/** Everything one card gets wrong: a name to test on, a sentence to read. */
export type CardProblem = {
  readonly card: CardId;
  readonly is: ProblemKind;   // un nom de la liste PROBLEM_KINDS
  readonly says: string;      // la phrase, en anglais, pour la commande et pour l'écran
};
```

Ce que ça achète, concrètement : un test s'écrit `expect(problems.map(p => p.is)).toEqual([RANGE_TOO_HIGH])` au lieu de comparer une phrase — donc **reformuler un message ne casse aucun test**, et **oublier une règle du validateur ne peut pas passer inaperçu**, puisqu'il manquerait un nom de la liste. C'est la même mécanique que `Refusal`, et c'est le seul changement de signature que je propose à la story.

### 7.2 Le nom du validateur, et le nom de la commande

La story dit `problemsWith(cards, rules)` dans `packages/engine/src/cards/problems.ts`, et `npm run check-cards`. **Les deux sont bons, je ne propose rien d'autre.** `problemsWith` répond à *« tout ce qui ne va pas avec ces cartes »* ; le pluriel du nom dit à lui seul qu'on rend une liste, ce qu'`assertRules` ne pouvait pas dire.

À ajouter au glossaire de `.claude/rules/language.md`, dans une nouvelle section :

| Français | Anglais |
|---|---|
| ce qui ne va pas dans une liste de cartes *(une liste, jamais une exception : on veut les corriger toutes d'un coup)* | `problemsWith(cards, rules)` — `cards/problems.ts` |
| un problème sur une carte *(la carte, le nom du problème, la phrase)* | `CardProblem` — `card` · `is` · `says` |
| les noms de problèmes *(la liste ferme le type, comme `Refusal`)* | `ProblemKind` — la liste : `PROBLEM_KINDS` |
| vérifier les cartes du dépôt *(la commande)* | `check-cards` |

### 7.3 L'aiguillage du validateur doit être exhaustif, et le `Refusal` aussi

C'est la leçon du défaut de SabberStone (§3.2) : leur grand aiguillage sur les 46 conditions n'a pas de cas par défaut, donc **une condition inconnue est ignorée en silence**.

Chez nous, la protection existe déjà par construction — `DOES`, `CHANGES`, `MOVE_KINDS`, `ACTIONS` sont des listes figées dont le type dérive, et un `switch` sur la liste complète fait échouer la compilation si on oublie un cas. **La consigne à écrire dans la story est donc : le validateur passe en revue `DOES` et `CHANGES` par un aiguillage exhaustif, pas par une suite de `if`.** Ajouter un mot d'effet à l'epic 3 doit faire **échouer la compilation du validateur** tant qu'on ne lui a pas dit quoi en vérifier. Sans ça, le validateur laisse passer chaque nouveau mot, et il ne s'en aperçoit jamais.

### 7.4 Les exceptions nommées, si un jour il en faut

Copié de Fireplace : quand une carte doit échapper à une règle du validateur, **son identifiant est écrit en clair, une ligne par carte, à l'endroit qui la laisse passer**, avec la raison. Pas de drapeau « ignore-moi » dans le JSON de la carte — sinon la liste des passe-droits se disperse dans la donnée et personne ne peut plus la compter.

Aujourd'hui il n'en faut aucune, et il vaut mieux que ça reste ainsi. C'est une consigne pour le jour où.

### 7.5 `Target` : rester plat, et comment on cédera le jour où il faudra

Fireplace décrit ses cibles par une **expression** : intersections, unions, différences composées. C'est plus expressif que notre enregistrement plat, et c'est **du code** — ça ne se sérialise pas en JSON sans inventer un langage.

Notre `Target` est un enregistrement de conditions, avec une soupape : la liste `Must` (`empty`, `uncontrolled`, `homeZone`, `awayFromEnemies`). C'est le bon compromis, et il tient à une condition : **le jour où une carte demande quelque chose que `Target` ne sait pas dire, on ajoute un mot à `Must` — on n'invente pas une écriture d'expressions dans le JSON.** Quatre mots aujourd'hui, peut-être douze un jour : douze mots nommés restent lisibles et vérifiables, un arbre d'expressions en JSON ne l'est plus.

C'est déjà la logique de ADR-05 (*« le moteur possède le vocabulaire ; les cartes le combinent »*). L'étude ne fait que nommer la ligne rouge.

---

## 8. Ce que ça change à la story 3.5

**Trois choses, dont une seule est un défaut.**

| Ce qui change | Où, dans la story | Quoi |
|---|---|---|
| **À corriger — une promesse plus forte que la preuve** | ligne 135 : *« Un fichier JSON importé dans un test typé est déjà vérifié structurellement par TypeScript »* | **Mesuré faux pour les clés en trop** (§5.3) : TypeScript attrape le mauvais type et la clé manquante, **jamais** la clé inconnue, parce qu'un JSON importé n'est pas un objet littéral. La phrase doit dire lesquelles des trois fautes il attrape, et laquelle il laisse. Sinon quelqu'un supprimera un jour le contrôle de forme comme « redondant » |
| **À ajouter — un nom sur chaque problème** | ligne 50, le type `CardProblem` | Ajouter le champ `is: ProblemKind`, avec sa liste `PROBLEM_KINDS` (§7.1). Aligne les problèmes sur `Refusal`, permet de tester sans comparer des phrases, et rend impossible d'oublier une règle sans que ça se voie |
| **À ajouter — une consigne d'écriture** | section « Le piège de cette story » | Le validateur passe en revue `DOES` et `CHANGES` par un **aiguillage exhaustif**, pas par une suite de `if` (§7.3). Sinon il laissera passer en silence chaque mot d'effet ajouté après lui — c'est le défaut exact de SabberStone |

**Ce que l'étude confirme, et qu'il n'y a donc pas à rediscuter :**

- **Les cartes restent du JSON strict.** JSONC et JSON5 sont mesurés inutilisables chez nous (§5.1, §5.2). La décision de la ligne 144 tient, et elle a maintenant une mesure derrière elle plutôt qu'un avis.
- **Pas de fichier de schéma JSON.** La décision de la ligne 143 tient. L'étude ajoute une nuance à garder en tête : un schéma **engendré depuis le type `Card`**, lu seulement par l'éditeur de texte, ne casserait pas ADR-02 — c'est la porte à ouvrir le jour où quelqu'un écrira des cartes sans ouvrir le moteur (§5.5). Pas avant.
- **Le validateur vérifie aussi la forme.** La décision de la ligne 145 tient, et elle est maintenant **prouvée nécessaire** : mesure du §5.3 pour les clés en trop, et faute de frappe de Blizzard dans son propre fichier pour montrer ce que ça coûte quand personne ne vérifie (§1.3).
- **Une liste de problèmes, pas une exception.** Aucun des trois dépôts ne le fait : tous s'arrêtent à la première faute. C'est un choix meilleur que l'état de l'art, pas un risque.
- **Les sept erreurs de `spell.ts` restent.** La décision de la ligne 147 tient, et Duelyst en donne la raison la plus nette : leur serveur revérifie *quand même* ce que le protocole rend déjà impossible. Deux barrières valent mieux qu'une, parce que le moteur reçoit ses cartes de l'extérieur (ADR-02) et ne peut pas supposer qu'on les a validées.

**Sur la triche, rien à changer dans la story** — ce n'est pas son sujet, et le dépôt fait déjà ce qu'il faut : `playCard` ne porte qu'un identifiant, et `checked` revérifie chaque case. Les deux garde-fous supplémentaires sont pour la phase 3 (§3.4).

---

## 9. Ce qui reste à trancher par l'utilisateur

**Une seule question, et elle est petite.**

**Veux-tu pouvoir écrire une note dans un fichier de carte ?**

- **Non** *(ma recommandation)* — les commentaires vivent dans `Docs/cartes-communes.md`, qui est écrit pour être lu et qui est relu chaque fois qu'on parle d'équilibrage. Le JSON reste nu. Rien à faire.
- **Oui** — alors il faut le décider **maintenant**, avant d'écrire le validateur : le type `Card` porte une clé facultative, une seule *(par exemple `note?: string`)*, ignorée du moteur, et le validateur l'accepte. La décider après voudrait dire refuser d'un coup toutes les cartes déjà annotées.

*Les deux autres questions que cette étude aurait pu ouvrir sont déjà tranchées et je ne les rouvre pas : le format reste le JSON strict, et il n'y a pas de fichier de schéma. Les mesures du §5 vont dans le sens des deux décisions du 2026-09-28.*
