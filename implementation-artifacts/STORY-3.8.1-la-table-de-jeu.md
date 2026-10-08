# STORY 3.8.1 · La table de jeu — jouer une partie à deux camps, coup par coup

## Statut : ✅ **DONE** — le 2026-10-04

*Écrite le 2026-10-02, reprise et validée le 2026-10-04 — six décisions tranchées, la main et la pioche réunies, l'historique des cartes et le dessin du plateau ajoutés.*

## En une phrase

Une commande qui **garde une partie en cours** entre deux appels, pour poser une position, puis la jouer **coup par coup, des deux camps**, et lire ce que le moteur répond à chaque fois.

## Pourquoi

`npm run show-board play` existe, et elle a une limite qui la rend inutilisable pour ce qu'on veut faire : **toutes les actions d'une liste sont du même camp**. Elle fabrique une partie, joue la liste, imprime, et oublie tout.

Conséquence concrète : **on ne peut pas lui faire montrer un mat.** Le mat se lit quand l'attaquant passe la main — il faut donc que les deux camps aient joué. Aujourd'hui, pour voir un mat, il faut écrire un fichier de test. C'est ce que j'ai fait le 2026-10-02 pour répondre à une question, et ça n'est pas une façon d'explorer son propre jeu.

## Ce qu'on construit

Une commande, `npm run match`, qui **se souvient**. **Cinq verbes**, et le dernier en prend plusieurs d'un trait.

### Poser la table

```bash
npm run match -- start "<position>" [camp qui ouvre]
npm run match -- lower deck snare,bolt,archer,pikeman,orc
npm run match -- upper deck blink,bolt,orc,orc
```

**Le camp est facultatif : sans lui, c'est le bas qui ouvre** *(PRD, `OPENING_SIDE`)*.

**Une seule liste par camp, et c'est la pioche.** La commande en distribue les **quatre premières cartes en main** *(`rules.handSize`)*, comme l'installation d'une vraie partie ; le reste est la pioche. Le moteur ne mélange jamais rien, donc **on contrôle sa main en ordonnant sa pioche**. Un camp sans pioche joue avec ses pièces et rien d'autre — c'est ce qu'il faut pour regarder un mat.

> **Il n'y a pas de verbe pour la main** *(ACTÉ le 2026-10-04)*. Une première version en proposait un, à côté de la pioche. C'est une facilité qui ne correspond à rien dans le jeu — la main **vient** de la pioche — et elle rend la commande incompréhensible. Elle est retirée.

**Tant qu'aucun coup n'est joué, ces lignes se rejouent** : le fichier garde la mise en place et la partie est refabriquée à chaque changement. Au premier coup, la mise en place se **fige**, et une pioche donnée plus tard est refusée en une phrase.

### Les cartes de la simulation

```json
// simulation/cards.json
{ "cards": ["archer", "pikeman", "snare", "second-wind", "blink", "bolt"] }
```

Un **dossier à part**, et c'est voulu : la simulation n'a rien à voir avec les cartes du jeu en ligne, qui iront en base à l'Epic 5 *(ACTÉ le 2026-10-04)*. Le fichier liste des **identifiants** ; la commande va chercher leur définition dans `packages/cards/`. Ajouter ou retirer une carte de la simulation, c'est ajouter ou retirer **une ligne**, sans toucher aux kits.

Un identifiant qu'aucun fichier de `packages/cards/` ne porte est **refusé**, en nommant la carte : ça attrape les fautes de frappe et les cartes supprimées d'un kit.

### Chaque partie garde les cartes avec lesquelles elle a été jouée

**C'est ce qui rend l'historique utilisable** *(ACTÉ le 2026-10-04)*. Le fichier d'une partie n'écrit pas des identifiants mais **les définitions complètes** des cartes employées, figées à `start` :

```json
{
  "id": "2026-10-04T10-19-52-014Z",
  "position": "e1:king@lower/move-1/hero c2:pike@lower/cross:1/move-2 …",
  "opening": "lower",
  "decks": { "lower": ["snare", "bolt", "archer"], "upper": [] },
  "cards": [ { "id": "snare", "cost": { "white": 2 }, "spell": { … } }, … ],
  "played": [
    { "by": "lower", "action": "consecrate:white" },
    { "by": "lower", "action": "move:c2:c3" }
  ]
}
```

**Le fichier est plat, et il ne porte aucune partie** : il porte la mise en place, les **lignes tapées**, et les cartes. La partie est **rejouée** depuis tout ça à chaque appel.

Donc une partie se rejoue **des mois plus tard**, même si `simulation/cards.json` a changé, même si une carte a été retirée d'un kit, même si son prix a bougé. La partie porte sa propre vérité. C'est exactement ce que l'ADR-02 dit du moteur : **on lui donne ses cartes**, il n'en lit aucune.

### Voir le plateau — `show`

```bash
npm run match -- show
```

Elle **dessine le plateau** avec toutes les pièces, et **nomme sous le dessin chaque pièce et la carte dont elle vient** *(demandé le 2026-10-04)*. C'est le même affichage que chaque coup imprime après lui, pour qu'on voie ce qui se passe à tout moment.

**Recopié du terminal**, après un `start` sur cette position et une pioche de deux cartes :

```
     a  b  c  d  e  f  g  h
 8   .  .  .  q  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  A  .  .  o  .  .
 3   .  .  .  .  .  .  .  .
 2   .  ×  .  .  .  .  .  .
 1   .  .  .  K  .  .  .  .

  K  d1  king@lower · hero
  A  c4  archer-1@lower · from archer · holds ray 3, facing n
  o  f4  orc@upper
  q  d8  queen@upper · hero
  ×  b2  lower's killer — an object, and it goes once it has served

turn 1 — lower to play, consecrating · awaiting a colour
lower  crystals none · hand snare, bolt · deck 0
upper  crystals none · hand none · deck 0
to start again from here: b2:killer@lower d1:king@lower/move-1/hero c4:archer-1@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero
```

**Chaque pièce porte la carte dont elle vient.** Pour une créature invoquée c'est dans son identifiant — `archer-1` vient de la carte `archer` —, et une pièce venue d'aucune carte n'en nomme aucune. Sans ça, un plateau de huit pièces est illisible.

**Deux plateaux, deux étiquettes.** Le dessin montre le plateau **en vigueur** — ce qui s'applique, auras et modificateurs compris. La ligne `to start again from here:` écrit le plateau **tel que les cartes l'impriment**, et c'est celle qu'on recolle dans `start`. Sous un modificateur, les deux diffèrent, et c'est voulu *(tranché le 2026-10-04)*.

### Savoir où l'on a le droit de cliquer — `where`

```bash
npm run match -- lower where snare
```

```
snare — choice 1 of 1: a square — empty, in your own camp, hiding no object
  a1 b1 c1 e1 f1 g1 h1 a2 c2 d2 e2 f2 g2 h2
```

*(En anglais : c'est ce qu'une commande de développement imprime — `language.md`. Et `b2` manque de la liste, parce qu'un objet y est déjà.)*

Elle **ne joue rien**. Elle appelle `squaresFor`, la fonction par laquelle l'écran de jeu allumera les cases à l'Epic 4 — c'est la première fois qu'on s'en sert pour de vrai, puisque aujourd'hui seul le moteur l'appelle pour se vérifier lui-même.

Une carte à plusieurs choix imprime **un bloc par choix**, et un choix compté depuis un autre demande qu'on nomme l'autre d'abord :

```
$ npm run match -- lower where force-wall
force-wall — choice 1 of 2: a friend unit
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  name choice 1 first: where force-wall <square>

$ npm run match -- lower where force-wall e1
force-wall — choice 1 of 2: a friend unit — you clicked e1
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  d1 f1 d2 e2 f2
```

Sans elle, on tape une case au hasard, on lit `refused — badChoice`, et on recommence à l'aveugle.

### Jouer un coup

Un appel par coup, pour le camp nommé :

| Ce qu'on tape | Ce que ça coûte |
|---|---|
| `lower consecrate:white` | — *(le moteur l'attend, rien d'autre ne passe)* |
| `lower playCard:snare:b2` · `lower playCard:second-wind:c4:w` | des **cristaux**, jamais une activation |
| `lower move:d4:d3` · `lower move:d4:d3:c4-c3` *(avec une Escorte)* | **une activation** |
| `lower attack:c3:c4` | une activation |
| `lower face:h1:w` | une activation — tourner n'est pas marcher |
| `lower usePower:c2:c1` | **rien**, mais une fois par tour par pièce |
| `lower keep` | — *(la réponse au Chambellan)* |
| `lower endTurn` | — **c'est là que le moteur lit le mat** |

Chaque coup imprime **ce que le moteur a répondu**, un événement par ligne, puis **l'affichage de `show`**. Et il imprime **ce que le moteur attend ensuite** — une couleur, la réponse du Chambellan, ou le camp au trait avec ses activations.

Un coup refusé imprime son refus et **ne change rien** : la partie reste où elle était, on tape autre chose.

### La partie du mat, rejouée à la main

C'est la position que tu m'as demandé de montrer le 2026-10-02. Les trois pièces hautes ferment presque tout ; la tour de `h1` regarde au **nord**, donc `b1` reste libre et le héros bas n'est pas en échec.

```bash
npm run match -- start "a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero"
npm run match -- lower consecrate:white
npm run match -- lower endTurn
npm run match -- upper consecrate:white
npm run match -- upper face:h1:w
npm run match -- upper endTurn
```

Et le dernier appel imprime :

```
upper turns rook to face w
upper spends 1 activation — 0 left
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

## Les pièges de cette story

**Une partie gardée dans un fichier n'est plus une partie du moteur.** Le moteur ne connaît que des valeurs figées ; écrire une partie en JSON et la relire doit rendre **exactement** la même — sinon la commande ment sur ce qu'elle montre. C'est un aller-retour, et c'est le premier test : poser une position, l'écrire, la relire, et retrouver la même chose au caractère près.

**Un fichier qui traîne entre deux séances.** Lancer un coup sans avoir fait `start` doit le dire clairement, pas planter. Et une partie finie doit le dire aussi, au lieu d'accepter des coups dans le vide.

**Deux commandes qui divergent.** `show-board play` et `match` liront les mêmes actions et imprimeront les mêmes phrases. Si les deux lecteurs d'action se mettent à diverger, on aura deux syntaxes pour une seule chose — donc **une seule lecture d'action, partagée**, et un test qui le vérifie.

**Ce que la commande calcule reste mesuré.** `scripts/match.ts` ne lira que les arguments et imprimera ; **tout ce qui réfléchit** — poser une partie, l'écrire, la relire, jouer un coup — vit à côté, dans un fichier à 100 % comme le reste du dépôt. C'est le défaut de la story 1.3 qui l'impose : une constante utilisée avant sa déclaration était passée à travers parce que `scripts/` était hors mesure.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **l'aller-retour** | une position posée, écrite, relue : la même partie, au caractère près — plateau, cristaux, mains, decks, tour, phase |
| **la partie du mat, rejouée** | les cinq coups ci-dessus, un par un, et `over — upper wins by checkmate` au dernier |
| **chaque camp joue à son tour** | un coup du mauvais camp est refusé, et la partie ne bouge pas |
| **sans `start`** | un coup joué sans partie en cours le dit en une phrase, et sort en code 1 |
| **une partie finie** | un coup de plus le dit, et ne change rien |
| **une seule lecture d'action** | la même chaîne `face:h1:w` donne la même action dans les deux commandes |
| **la pioche distribue la main** | une pioche de six cartes donne **quatre** en main et deux dans le deck ; une pioche de deux donne deux en main et rien dessous |
| **la mise en place se fige** | une pioche donnée **après** le premier coup est refusée, et la partie ne bouge pas |
| **les cartes sont figées dans le fichier** | une partie jouée avec une carte, puis la carte **retirée** de `simulation/cards.json` : la partie se rejoue à l'identique |
| **une carte qui n'existe pas** | un identifiant de `simulation/cards.json` qu'aucun kit ne porte est refusé **en le nommant** |
| **le dessin du plateau** | chaque pièce a son symbole et sa ligne de légende, et une **pièce invoquée nomme sa carte** ; un objet de case y figure aussi |
| **`where`** | les cases qu'il imprime sont **exactement** celles que `playCard` accepte — une case hors de la liste est refusée, une case de la liste passe. Et une carte à deux choix imprime deux blocs |
| **les messages d'erreur** | chacun dans `Docs/commandes.md`, et le test qui les y confronte les couvre |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **La partie du mat se rejoue à la main**, les cinq coups, et le dernier annonce le mat.
- **`where` est juste** : ce qu'il imprime est ce que `playCard` accepte, prouvé dans les deux sens.
- **Une partie se rejoue après qu'une carte a été retirée de la simulation.**
- **`Docs/commandes.md` l'explique**, avec cette partie-là de bout en bout, et dit en une phrase ce que `show-board play` sait faire et ce que `match` sait faire — pour qu'on sache laquelle prendre.
- `matches/` est dans `.gitignore` ; `simulation/cards.json` est **commité**, c'est une donnée qu'on tient à jour.
- **Le dossier, le type et le fichier portent un seul mot, en anglais** : `matches/`, `SavedMatch`, `saved-match.ts` *(corrigé le 2026-10-04 : le dossier s'appelait `parties/`, un mot français, et la même chose portait trois noms)*.

## Ce qui n'est pas dedans

- **Revenir en arrière.** Tranché le 2026-10-02 : non, pas pour le moment. Si on se trompe, on relance.
- **Une interface.** C'est du terminal, pour regarder le moteur travailler — l'écran de jeu est l'Epic 4.
- **Les douze sorts** — la story 3.8, qui passe **avant** celle-ci.
