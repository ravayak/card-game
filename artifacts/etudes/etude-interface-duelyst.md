# Étude d'OpenDuelyst — comment son interface était construite, et ce qu'on en garde

> Retour d'étude demandé le 2026-12-07, pour préparer la maquette que l'utilisateur va dessiner lui-même *(Epic 5, « La maquette — faite par l'utilisateur, avant les composants »)*. Source : `inspiration/duelyst` (OpenDuelyst), lu dans l'état du dépôt cloné.
> Conventions : **PRENDRE** = l'idée passe chez nous telle quelle · **ADAPTER** = l'idée passe, mais transformée pour nos règles · **IGNORER** = hors sujet chez nous, avec la raison.

**Point de licence, d'abord.** OpenDuelyst est en **CC0** — dans le domaine public : on peut tout en copier, sans rien demander ni créditer. **Fireplace et SabberStone** sont en **AGPL-3**, une licence qui contamine : copier une seule ligne obligerait à publier tout notre code sous la même licence. **Ils n'ont pas d'interface** : je ne les ai pas ouverts pour cette étude.

Le verdict **LIRE** des autres études *(« bonne architecture, licence qui interdit la copie »)* ne sert donc pas ici. Et rien de l'interface de Duelyst ne se copie de toute façon : son plateau est dessiné avec **Cocos2d**, un moteur de jeu 2D qui dessine dans une zone de dessin du navigateur, et ses menus avec **Backbone**, une bibliothèque de pages HTML de 2014. Nous aurons Babylon et React. **Ce qui vaut, c'est la disposition et les comportements**, pas une ligne.

**Comment distinguer les sources dans ce document.** Chaque affirmation porte l'une de ces trois marques :

| Marque | Ce qu'elle veut dire |
|---|---|
| **[lu]** | je l'ai lu dans le code, et le chemin du fichier est à côté |
| **[mémoire]** | je le sais du jeu tel qu'il se jouait, sans l'avoir vérifié dans le code |
| **[proposition]** | c'est mon avis pour notre jeu, rien de plus |

---

## Deux captures d'écran, fournies après l'étude *(2026-12-07)*

L'utilisateur les a ajoutées et demande de les garder en référence. L'étude, elle, avait été faite **sans aucune image**.

![Ma main et une carte survolée](./references-ui/duelyst-1-ma-main-carte-survolee.png)

![Le tour de l'adversaire](./references-ui/duelyst-2-tour-de-l-adversaire.png)

| Ce qu'on voit | Par rapport à l'étude |
|---|---|
| les deux joueurs dans les coins du haut, la main en bas, la fin de tour à droite de la main, le menu dessous | confirmé |
| **la main n'est pas faite de cartes** : six ronds, chacun avec la figurine ou le dessin et le prix dessous | **manquait dans l'étude** |
| la carte entière apparaît **au-dessus** du rond survolé | confirmé, et précisé |
| le journal est replié en une flèche contre le bord gauche | confirmé (il est repliable) |
| le compte de la pioche, *DECK 22 / 40*, est écrit sur le rond à gauche de la main | précision : l'étude ne le plaçait que dans le cadre du joueur |
| le bandeau *ENEMY TURN* traverse le plateau, et le bouton de fin de tour dit la même chose, en gris | confirmé |
| la parole de l'adversaire sort en bulle de son portrait | confirmé |
| deux chiffres sous chaque unité : son attaque et sa vie | confirmé |

---

## 1. La question

**Comment l'interface de Duelyst était-elle construite et agencée — ses écrans, son écran de partie zone par zone, ses comportements, son constructeur de deck — et qu'est-ce qu'on doit en retenir pour la nôtre ?**

---

## 2. Ce que j'ai lu

Tous les chemins sont relatifs à `inspiration/duelyst/app/`. ⚠️ Le dossier `ui/` est en **JavaScript** (le dépôt l'a converti depuis le CoffeeScript), seul `application.coffee` est resté en CoffeeScript.

### L'écran de partie

| Fichier | Lignes | Lu | Ce qu'on y trouve |
|---|---|---|---|
| `ui/templates/layouts/game.hbs` | 18 | en entier | les huit zones HTML posées par-dessus le plateau |
| `ui/templates/layouts/game_player.hbs` | 29 | en entier | le cadre d'un joueur : portrait, nom, main, pioche, mana |
| `ui/templates/layouts/game_*_popover.hbs` | 7 à 24 | en entier | la bulle des émotes |
| `ui/templates/composite/game_bottom_bar.hbs` | 21 | en entier | le bouton de fin de tour, et les commandes du rejeu |
| `ui/styles/layouts/game.scss` | 1 383 | 1-60, 84-180, 536-800, 1110-1240, et les positions par `grep` | les tailles et positions des zones |
| `ui/views/layouts/game.js` | 823 | 1-480, 486-726, 728-823 | l'enchaînement mulligan → partie, la pendule, les rappels |
| `ui/views/layouts/game_player.js` | 571 | 350-370, 555-571 | ce qui s'affiche au survol du portrait |
| `ui/views/composite/game_bottom_bar.js` | 328 | 55-330 | les trois états du bouton de fin de tour |
| `view/layers/game/GameLayer.js` | 6 811 | 982-1085, 1696-1840, 5133-5300, 6274-6480, 6662-6700 ; la liste des fonctions par `grep` | le clic, l'annulation, les refus, la bannière de tour, l'aperçu d'une mort, la carte en grand |
| `view/layers/game/BottomDeckLayer.js` | 569 | 1-140 | la main |
| `view/layers/game/BattleLog.js` | 510 | 1-40, et les positions par `grep` | le journal des coups à l'écran |
| `view/Player.js` | 2 311 | 1301-1470, 1557-1700 | quelles cases s'allument, de quelle couleur, au survol et à la sélection |
| `common/utils/utils_engine.js` | 951 | 800-960 | **les positions calculées** de la main, des cadres, de la carte en grand |
| `common/config.js` | 1 380 | 34-74, 280-310, 330-420, 480-720, 809-870, 1319-1331 | les chiffres : tailles, durées, couleurs, réglages par défaut |
| `ui/managers/navigation_manager.js` | 906 | 85-150, 683-760 | les touches du clavier, l'annulation |

### Les autres écrans

| Fichier | Lignes | Lu |
|---|---|---|
| `application.coffee` | 3 973 | la liste des fonctions `show…` par `grep` ; 1573-1600, 1968-1994, 2069-2087 *(reprise et reconnexion)* |
| `ui/templates/item/main_menu.hbs` · `finding_game.hbs` · `game_choose_hand.hbs` · `game_starting_hand.hbs` · `game_followup.hbs` · `esc_game_menu.hbs` · `utility_game_menu.hbs` · `victory.hbs` · `reconnect_to_game.hbs` · `resume_game.hbs` · `game_invite.hbs` | 7 à 95 | en entier |
| `ui/templates/item/settings_menu.hbs` | 184 | 1-80 en entier, le reste par les étiquettes |
| `ui/templates/layouts/play.hbs` · `composite/deck_select.hbs` · `deck_select_friendly.hbs` | 3 à 60 | les 60 premières lignes |
| `ui/styles/layouts/utility.scss` | 381 | les positions par `grep` |
| `view/layers/postgame/VictoryLayer.js` | 274 | par `grep` |
| `ui/views/item/esc_game_menu.js` | 70 | 20-66 |

### Le constructeur de deck

| Fichier | Lignes | Lu |
|---|---|---|
| `ui/views2/collection/templates/collection.hbs` · `deck.hbs` · `deck_metadata.hbs` · `deck_preview.hbs` · `histogram.hbs` · `deck_cards.hbs` · `decks_collection.hbs` | 5 à 96 | en entier |
| `ui/views2/collection/styles/collection.scss` | 749 | les positions par `grep` |
| `ui/views2/collection/cards_collection.js` | 781 | 60-70, 368-430, 470-560 |
| `ui/views2/collection/collection_card.js` | 183 | 60-110 |
| `ui/views2/collection/deck_cards.js` | 56 | en entier |
| `ui/models/deck.js` | 460 | 150-200 |
| `ui/templates/composite/card.hbs` | — | 1-60 |

### Les textes

`localization/locales/en/` : `battle.json` (51 lignes), `game_ui.json` (24), `validators.json` (30), `settings.json` (52), `collection.json` (61), `game_setup.json` (24) **en entier** ; `main_menu.json` (50) et `game_tips.json` (69) par `grep`.

### Ce que je n'ai pas lu

- **Les 600 autres fichiers de `ui/` et `view/`** : la boutique, les coffres, le « Codex » *(l'histoire du monde)*, les quêtes, l'arène, le classement, les tutoriels. Ils n'ont rien à voir avec nos écrans.
- **Le rendu d'une unité et d'une carte en détail** : `EntityNode.js` (77 Ko), `CardNode.js` (121 Ko). Je n'ai lu que ce que `GameLayer.js` en appelle.
- **Le reste de `GameLayer.js`** : la mise en scène des animations, lignes 2117 à 4600. Je n'en ai lu que les noms de fonctions.
- **Les images** de `resources/ui/` : j'en ai ouvert une seule, le bouton de fin de tour à l'état « terminé ». **Il n'y a aucune capture d'écran dans le dépôt** : `find -iname "*screenshot*"` ne rend rien, et `docs/` ne parle que d'installation.

---

## 3. Ce qu'ils font

### 3.1 Les écrans, et comment on passe de l'un à l'autre

**[lu]** `application.coffee` porte une fonction par écran : `_showLoginMenu` (l.633), `_showMainMenu` (739), `showPlay` (814), `showWatch` (857), `showCollection` (884), `_findingGame` (1472), `_resumeGame` (1573), `_onReconnectToGame` (1968), `_startGame` (2140), `showVictory` (2634), `_startGameForReplay` (1809), puis une douzaine d'écrans de récompenses (2674 à 3240).

```
Connexion ──► Menu principal ─┬─► Jouer ──► choix du mode ──► choix du deck ──► Recherche ──► Adversaire trouvé ──► Partie
                              │                                                  (pendule)     (deux généraux,
                              │                                                                 « chargement »)
                              ├─► Regarder (les parties des autres, en direct)
                              ├─► Collection ──► Constructeur de deck
                              ├─► Coffres · Codex                 (hors sujet)
                              └─► Amis (en bas à droite, partout) ──► défier un ami ──► invitation ──► choix du deck ──► Partie

Partie ──► Mulligan ──► Partie en cours ──► Fin (effet sur le plateau) ──► Victoire / Défaite ──► récompenses ──► Menu
```

| Écran | Ce qu'il montre — **[lu]** sauf mention |
|---|---|
| **Menu principal** — `main_menu.hbs` | cinq gros boutons : Jouer, Regarder, Collection, Coffres, Codex |
| **Choix du mode** — `play.hbs`, `main_menu.json` l.21-32 | des panneaux qui glissent : Entraînement contre l'ordinateur, Classement, Défis solo, Arène, Faille… |
| **Choix du deck** — `deck_select.hbs` | des onglets *(mes decks · decks de départ)*, une recherche, un filtre par faction et par couleur, des pages de decks, et le bouton « Jouer » |
| **Recherche** — `finding_game.hbs` | « Recherche », une **pendule qui compte** (`#clock`, 00:00), le temps d'attente moyen, un bouton Annuler, et **une astuce de jeu** en bas (`game-tip`) |
| **Adversaire trouvé** — même fichier, `found-mode` | les deux joueurs côte à côte, nom et général, et « Chargement de la bataille » |
| **Invitation d'un ami** — `game_invite.hbs` | une fenêtre : le message, le nom, Accepter / Refuser — ou Annuler si c'est moi qui invite |
| **Reprise** — `resume_game.hbs` | au retour sur le jeu : « Partie en cours », les deux joueurs, un bouton **Continuer** et l'heure où elle a commencé |
| **Reconnexion** — `reconnect_to_game.hbs` | « Erreur réseau — reconnexion à la bataille », sur le plateau flouté *(`application.coffee` l.1977)* |
| **Victoire / Défaite** — `victory.hbs`, `VictoryLayer.js` | le résultat en grand, l'illustration du général, le nom de l'adversaire, et trois boutons : l'ajouter en ami, lui donner un pourboire, le signaler |
| **Rejeu** — `game_bottom_bar.hbs` l.4-20 | la partie rejouée avec, à la place du bouton de fin de tour : pause, lecture, vitesse (1×, 1,5×, 2×), et « temps réel » qui garde ou coupe les attentes |

### 3.2 L'écran de partie, zone par zone

**[lu]** Il est fait de **deux couches superposées**.

- **Dessous, la zone de dessin Cocos2d** : le plateau, les unités, **la main**, le journal des coups, la carte en grand, la bannière de tour. Tout ce qui bouge.
- **Dessus, du HTML** : les cadres des deux joueurs, le bouton de fin de tour, la barre de temps, les fenêtres par-dessus le jeu, le menu.

Les positions sont **calculées pour une fenêtre de référence de 1 280 × 720 pixels** (`config.js` l.70) et recalculées à chaque changement de taille (`utils_engine.js` l.800-960). Sur un écran plus grand, la main et les cadres **s'écartent** du plateau d'au plus 100 pixels (`cardsExpandX`, `playerFramesExpandX`), mais ne grossissent pas.

#### Le schéma, dans la fenêtre de référence

Les chiffres viennent des formules de `utils_engine.js` l.807-900, appliquées à 1 280 × 720. Le plateau de Duelyst a **9 colonnes et 5 rangées** (`config.js` l.72-73), une case fait **95 pixels** (l.287) : le plateau fait donc **855 × 475 pixels**, centré, remonté de 10 pixels.

```
x=0                                                                                  x=1280
┌──────────────────────────────────────────────────────────────────────────────────────┐ y=0
│ ┌Cadre J1──────────────────┐        ┌─────────────┐        ┌──────────────────Cadre J2┐│
│ │(portrait) nom  · ● ● ● 3/3│        │ YOUR TURN   │        │3/3 ● ● ● · nom (portrait)││
│ │ général    main 4/6       │        │ (bannière,  │        │       main 5/6   général ││
│ │ (sa vie)   pioche 34/40   │        │  au centre, │        │     pioche 33/40  (vie)  ││
│ └───────────────────────────┘        │  1,35 s)    │        └──────────────────────────┘│
│   [sort du général]                  └─────────────┘                [sort du général]   │
│   [artefacts ×3]                                                     [artefacts ×3]     │
│      ┌──────────────────────── plateau 9 × 5 ─────────────────────────┐                 │
│◀ ▢   │                                                                │                 │
│  ▢   │        855 × 475 px, cases de 95 px, centré                     │                 │
│journal│        J1 à gauche, J2 à droite, jamais retourné                │                 │
│  ▢   │                                                                │                 │
│  ▢   └────────────────────────────────────────────────────────────────┘                 │
│                                                                                         │
│ [Remplacer] [carte][carte][carte][carte][carte][carte]          [ FIN DE TOUR ]         │
│             ══════════════ barre de temps (20 dernières s) ═══════                      │
│                                                                       [Menu] [Amis]    │
└──────────────────────────────────────────────────────────────────────────────────────┘ y=720
```

#### Chaque zone, avec ce que le code en dit

| Zone | Où | Ce qu'elle contient — **[lu]** |
|---|---|---|
| **Le plateau** | au centre, 855 × 475 px, remonté de 10 px (`config.js` l.287-292) | les cases, les unités. Le plateau est **légèrement incliné** : 16° pour le sol, 26° pour les figurines (`XYZ_ROTATION`, `ENTITY_XYZ_ROTATION`, `config.js` l.575, 577) |
| **Le cadre de chaque joueur** | dans **les deux coins du haut** : 200 px à l'extérieur du plateau, 122 px au-dessus (`utils_engine.js` l.837-844) | le portrait du général **et ses points de vie** dans une pastille, le nom, la mana en gemmes avec `3 / 3`, la main `4 / 6`, la pioche `34 / 40`, et un point qui dit si le joueur est connecté (`game_player.hbs`). **Le même cadre pour les deux joueurs** : on voit la main et la pioche **de l'adversaire**, en nombre |
| **Les détails cachés par défaut** | dans le cadre | la main et la pioche n'apparaissent **qu'au survol du portrait** (`game_player.js` l.555-568), sauf si le réglage « Détails des joueurs » est coché (`settings.json` l.36-37) |
| **Le sort du général** | sous chaque cadre, 170 px vers le centre, 190 px plus bas (`utils_engine.js` l.900-910) | le pouvoir du héros, avec son temps de recharge |
| **Les artefacts** | sous chaque cadre, en colonne, trois au plus (`MAX_ARTIFACTS`, `config.js` l.343) | les objets portés par le général |
| **La main** | sous le plateau, au centre. Six emplacements de 140 px (`MAX_HAND_SIZE`, `HAND_CARD_SIZE`, l.299, 305). Elle s'étend de x≈248 à x≈1 018, à 76 px du bas | **seulement ma main**. Celle de l'adversaire n'est jamais dessinée, même de dos : on n'en voit que le nombre, dans son cadre |
| **Remplacer** | à gauche de la première carte (`BottomDeckLayer.js` l.84-87) | on y glisse une carte pour l'échanger contre une autre, **une fois par tour** (`MAX_REPLACE_PER_TURN`, `config.js` l.372) |
| **Fin de tour** | au bout droit de la main, 255 × 102 px (`game.scss` l.1222-1231, `game_bottom_bar.js` l.55-70) | voir « Les comportements », plus bas |
| **La barre de temps** | juste sous la main, de la même largeur (`game.js` l.94-103) | elle n'apparaît que dans les **20 dernières secondes** d'un tour de **90** (`TURN_TIME_SHOW`, `TURN_DURATION`, `config.js` l.524-525). Bleue pour moi, rouge pour l'adversaire |
| **Le journal des coups** | contre le bord gauche, au milieu de la hauteur, repliable (`BattleLog.js` l.122-130) | les **six** derniers coups, en icônes de 70 px (`MAX_BATTLELOG_ENTRIES`, `BATTLELOG_ENTRY_SIZE`, `config.js` l.335-341). Survoler une icône montre la carte **dans l'état où elle était à ce coup-là** (`GameLayer.js` l.5252-5260). Réglage pour le masquer |
| **La carte en grand** | sous le cadre de son propriétaire quand elle vient du plateau, juste au-dessus quand elle vient de la main (`GameLayer.js` l.5285-5300) | la carte complète, avec **à côté, l'explication de chaque mot-clé** qu'elle emploie (`card.hbs` l.20-31) |
| **La bannière de tour** | au centre de l'écran (`GameLayer.js` l.1791-1806) | « YOUR TURN » ou « ENEMY TURN » (`game_ui.json` l.20-22) |
| **Menu et Amis** | en bas à droite, à 10 px du bord (`utility.scss` l.10-13, `utility_game_menu.hbs`) | Menu ouvre : Quitter la partie, Abandonner, Réglages, Amis (`esc_game_menu.hbs`). Amis ouvre la liste et la messagerie, avec le nombre de messages non lus |
| **Les émotes** | une bulle qui s'ouvre **en cliquant son propre portrait** (`game_my_player_popover.hbs`) | des images et des phrases toutes faites, rangées en trois catégories. Elles s'affichent en bulle au-dessus du portrait de celui qui les envoie, 3 secondes (`EMOTE_DURATION`, l.380) |
| **L'avis aux spectateurs** | en haut, au centre (`game.hbs` l.12, `game.js` l.762-800) | « X regarde la partie », puis un œil et le nombre de spectateurs |

**[lu]** **Il n'y a pas de chat libre pendant la partie.** Le seul écrit vers l'adversaire, ce sont les émotes. La messagerie entre amis existe, mais par le bouton Amis, dans une fenêtre à part.

### 3.3 Les comportements

#### Survoler

| Ce qu'on survole | Ce qui se passe — **[lu]** |
|---|---|
| **une de mes unités**, rien n'étant choisi | ses cases s'allument en **plus pâle** : là où elle peut marcher en blanc, ce qu'elle peut frapper en jaune (`Player.js` l.1320-1325, `MOVE_COLOR`, `AGGRO_COLOR`, `config.js` l.825-829) |
| **une unité ennemie** | les cases qu'elle peut frapper s'allument **en rouge** — y compris après un déplacement : c'est toute sa menace (`Player.js` l.1386-1389, `AGGRO_OPPONENT_COLOR`) |
| **n'importe quelle unité** | sa carte s'affiche en grand, et ses chiffres restent écrits sous elle (`alwaysShowStats`, vrai par défaut, `config.js` l.1319) |
| **une case, avec une de mes unités choisie** | le **chemin** qu'elle prendra se dessine, case par case (`Player.js` `showTilePath`, l.1972) |
| **un ennemi, avec une de mes unités choisie** | la case se colore en jaune, une flèche part de mon unité, et **une tête de mort apparaît sur chaque unité que ce coup tuerait** (`GameLayer.js` l.5133-5180, `showEntitiesKilledByAttack`) |
| **une case, avec une carte de ma main choisie** | une **ligne droite** part de la carte jusqu'à la case. Pour un sort, toutes les cases qu'il touchera s'allument d'un coup (`Player.js` l.1656-1675) |
| **le bouton de fin de tour** | **chaque unité qui pouvait encore agir se marque** (`game_bottom_bar.js` l.205-214, `tagUnusedEntities`) |

#### Ce que l'adversaire voit de moi, et moi de lui

**[lu]** Pendant le tour de l'autre, **on voit ce qu'il survole et ce qu'il choisit**. Chaque mouvement de souris est envoyé (`GameLayer.js` l.6463-6470, `network_game_hover`) et dessiné chez l'autre en rouge (`Player.js` l.1621-1645). Pour une carte de sa main, on voit **laquelle des six** il a prise — sa place, pas son contenu — et une ligne rouge part de son général vers la case qu'il vise.

#### Choisir, jouer, annuler

| Geste | Ce qui se passe — **[lu]** sauf mention |
|---|---|
| **Cliquer une de mes unités** | elle est choisie : un carré blanc l'entoure, ses cases s'allument franchement (`Player.js` l.1367) |
| **Cliquer ensuite une case allumée** | le coup part (`GameLayer.js` l.6385-6420) |
| **Glisser au lieu de cliquer** | marche aussi : on tient l'unité ou la carte, on la lâche sur la case (`getMouseDragging`, l.6300, 6400) |
| **Clic droit, ou Échap** | annule ce qui est choisi (`GameLayer.js` l.6308-6313, `navigation_manager.js` l.126-130) |
| **Espace · Entrée** | « passer » et « confirmer » dans les fenêtres (`navigation_manager.js` l.131-145). **[mémoire]** Espace ne finissait pas le tour |
| **Après un coup** | l'unité n'est **plus** choisie. Le réglage « Ciblage collant » la garde choisie pour enchaîner un déplacement et une attaque (`settings.json` l.38-39, faux par défaut, `config.js` l.1327) |
| **Une carte qui demande une seconde case** | le reste de l'écran s'efface, et une fenêtre dit **« Cliquez une case allumée pour terminer »**, avec **Annuler** et **Passer** (`game_followup.hbs`, `game.js` l.199-226) |
| **Avant de valider** | pas de bouton « valider » : le clic joue. L'aperçu, c'est le chemin, la flèche et la tête de mort, **pendant le survol** |

#### Les refus

**[lu]** `GameLayer.js` l.982-1028. Quand un coup est refusé :

- une **bulle de texte** apparaît **au-dessus de l'unité** qui a voulu agir — ou au-dessus de la case visée, ou de la carte, ou de mon portrait, selon ce que le refus désigne ;
- un **son d'erreur** joue ;
- la main se remet comme avant, si la carte en était partie.

Les phrases sont courtes et parlent au joueur : *« This unit cannot move there! »*, *« You don't have enough Mana. »*, *« Cannot do that during your opponent's turn. »* (`validators.json`). Quand la main est pleine, c'est **le général qui parle** : *« My hand is full! »* (`game_ui.json` l.8).

#### Le changement de tour

**[lu]** `GameLayer.js` l.1696-1830.

1. Le joueur clique « Fin de tour ». **Tout clic est bloqué** jusqu'à la fin de l'annonce (`requestPlayerSelectionLocked('turn_change')`, l.1707).
2. La bannière « YOUR TURN » ou « ENEMY TURN » grandit au centre en 0,35 s, reste 1 s, puis glisse et s'efface (`NOTIFICATION_TRANSITION_DURATION`, `NOTIFICATION_DURATION`, `config.js` l.461-462).
3. Un son de début de tour joue.

**C'est le seul moment où l'interface bloque le joueur.** Les animations d'un coup ne le bloquent pas : un clic **coupe** l'affichage d'une carte jouée (`skipShowActionCardSequence`, l.6305).

#### Le bouton de fin de tour a trois états

**[lu]** `game_bottom_bar.js` l.245-322, et les images de `resources/ui/` :

| État | Quand | Image |
|---|---|---|
| **Tour adverse** | ce n'est pas à moi | `button_end_turn_enemy.png`, gris, texte « ENEMY TURN » |
| **Mon tour** | il me reste quelque chose à faire | `button_end_turn_mine.png`, texte « END TURN » |
| **Terminé** | **il ne me reste rien à faire** : aucune carte jouable, aucun remplacement, aucune unité qui puisse encore agir (`getIsPlayerFinished`, l.284-312) | `button_end_turn_finished.png`, **vert vif** |

#### La carte jouée par l'adversaire

**[lu]** `GameLayer.js` l.5399-5450, `config.js` l.596-601. Quand l'adversaire joue une carte, elle **part de son général et vient s'afficher au centre de l'écran**, environ 2 secondes. La mienne s'affiche plus brièvement, à côté de mon cadre.

#### Le mulligan

**[lu]** `game_choose_hand.hbs`, `GameLayer.js` l.6315-6360, `BottomDeckLayer.js` l.96-110.

- Cinq cartes au **centre de l'écran**, côte à côte (`STARTING_HAND_SIZE`).
- Titre « Choisissez votre main de départ », et la consigne *« Cliquez pour remplacer jusqu'à 2 cartes »*.
- Un clic marque une carte, un second clic la démarque. Au-delà de deux, une bulle le dit au-dessus de la carte.
- Un bouton **Confirmer**, et en bas : **« Adversaire en cours de connexion »** ou **« Adversaire connecté »**.
- Après confirmation : « En attente de l'adversaire — il choisit encore sa main » (`game_starting_hand.hbs`).

#### Les rappels pour les débutants

**[lu]** `game.js` l.303-360, `config.js` l.410-414. Pendant les **20 premières parties**, si le joueur n'a pas utilisé le sort de son général depuis 3 tours, une bulle le lui rappelle. De même pour « Remplacer » après 2 tours. Un réglage coupe ces astuces.

#### La fin de partie

**[lu]** `GameLayer.js` l.1557-1620. D'abord **sur le plateau** : si la partie finit par un abandon, le général qui abandonne **dit une phrase** ; puis un effet lumineux monte au-dessus du général gagnant. **Ensuite seulement**, l'écran de victoire, à part (`App.showVictory`).

#### La reprise et la reconnexion

**[lu]** `application.coffee` l.1573-1600, 1968-1994, 2069-2087.

- **Le réseau coupe** : le plateau se floute, l'écran dit « Erreur réseau — reconnexion à la bataille », et la partie reprend quand la connexion revient.
- **Le serveur de jeu s'arrête** : le client se reconnecte **tout seul** à un autre serveur, avec le même écran.
- **On revient sur le jeu** alors qu'une partie n'est pas finie : « Partie en cours » et un bouton **Continuer**.
- **Dans la partie** : le point de connexion de l'adversaire, dans son cadre, passe de « connecté » à « déconnecté » (`game_ui.json` l.17-18).

### 3.4 Le constructeur de deck

**[lu]** `collection.hbs`, `deck*.hbs`, `collection.scss`, `cards_collection.js`, `models/deck.js`.

```
┌───────────────────────────────────────────────────────────────┬──────────────────────┐
│ [◀ retour] [Lyonar][Songhai][…][Neutre]  [recherche…]  [⚙]    │ ┌ Nom du deck ───── 🗑┐│
│                                                               │ │ couleur · dos       ││
│   ┌────┐ ┌────┐ ┌────┐ ┌────┐                                 │ └─────────────────────┘│
│   │    │ │    │ │    │ │    │   au moins 4 colonnes            │  histogramme des prix │
│   └────┘ └────┘ └────┘ └────┘   × 2 rangées, plus si l'écran   │  ▂▅█▃▂▁ 1 2 3 4 5 6+ │
│   ┌────┐ ┌────┐ ┌────┐ ┌────┐   le permet                      │ unités 18 · sorts 9 · │
│   │    │ │    │ │ ×3 │ │    │   (une carte au maximum          │ artefacts 3 · 31/40   │
│   └────┘ └────┘ └────┘ └────┘    est grisée)                   │ ─────────────────────│
│                     zone centrale : 84 % de la hauteur        │ 2 ▸ Nom de carte   ×3 │
│                                                               │ 3 ▸ Nom de carte   ×2 │
│ [◀ page]            [Fabrication 🔧]               [page ▶]   │ …                     │
│                                                               │ [Annuler] [Enregistrer]│
│                                                               │ [importer] [exporter] │
└───────────────────────────────────────────────────────────────┴──────────────────────┘
                                                                  colonne de 320 px
```

| Élément | Ce que le code en dit — **[lu]** |
|---|---|
| **La colonne de droite**, 320 px (`collection.scss` l.77-80) | d'abord **la liste de mes decks**, avec pour chacun : couleur, portrait du général, nom, `18 unités – 9 sorts – 3 artefacts`, un triangle d'alerte si le deck n'est pas valable, une corbeille. En bas, « Nouveau deck » (`deck_preview.hbs`, `decks_collection.hbs`) |
| **Un deck ouvert** | son nom modifiable, une couleur pour le reconnaître, le dos de ses cartes, la corbeille ; **un histogramme du nombre de cartes par prix** ; **quatre compteurs** — unités, sorts, artefacts, et `31 / 40` ; la liste des cartes ; **Annuler** et **Enregistrer** (`deck_metadata.hbs`, `deck.hbs`) |
| **Commencer un deck** | la grille ne montre d'abord **que les généraux** : on choisit le héros **avant** toute carte. Ensuite la grille ne montre que sa faction **et** les cartes neutres (`cards_collection.js` l.477-515). Enregistrer sans général est refusé : *« You cannot save a deck without a general. »* |
| **Ajouter une carte** | un clic, ou la glisser dans la colonne. **Trois exemplaires au plus** (`MAX_DECK_DUPLICATES`), un seul général, 40 cartes en tout (`config.js` l.393, 404 ; `deck.js` l.163-170) |
| **Une carte déjà au maximum** | elle est **grisée dans la grille** et ne se clique plus (`collection_card.js` l.77-86). Le message *« MAX copies added to deck. »* existe aussi (`collection.json`) |
| **Retirer une carte** | la glisser hors de la colonne (`deck_card.js` l.20, `draggableScope: 'remove'`). **[mémoire]** un clic dans la liste la retirait aussi |
| **La recherche** | elle cherche dans le texte entier de la carte, chaque mot devant y être ; **un nombre seul cherche le prix** (`cards_collection.js` l.400-427) |
| **Les pages** | la grille se découpe en pages selon la taille de l'écran, au moins 4 × 2 (`MIN_COLUMNS_CARDS`, `MIN_ROWS_CARDS`, `config.js` l.382-383). Des flèches de page en bas |
| **Importer, exporter** | un deck s'écrit en une ligne de texte, qu'on copie et colle (`deck.js` l.174-260) |

---

## 4. Les verdicts

Les trois différences qui comptent ici, rappelées chaque fois qu'elles changent le verdict :

- **Notre héros ne meurt pas d'une barre de vie, il meurt de sa position.** Tout ce que Duelyst affiche autour des points de vie ne nous dit rien sur l'échec et le mat. **Sur l'affichage de la menace contre le héros, ce dépôt n'a rien à nous apprendre.**
- **Notre plateau est un carré de 8 × 8 vu du bout**, avec un camp en bas et un en haut. Duelyst a un plateau **large** — 9 × 5 —, un joueur à gauche, l'autre à droite, et de la place **sur les côtés** pour les cadres. Chez nous, la place libre est **en haut et en bas**, ou sur les côtés si le plateau est vu de biais.
- **Une seule activation par tour** chez nous. Duelyst laisse chaque unité marcher **et** frapper, chaque tour : beaucoup de ses aides servent à gérer dix unités à la fois.

### L'écran de partie

| Ce que fait Duelyst | Verdict | Pourquoi | Story |
|---|---|---|---|
| **Le plateau au centre, la main dessous, les infos des joueurs dans les coins** | **PRENDRE** | c'est la disposition que tous les jeux de cartes ont trouvée, et elle laisse le plateau au milieu de l'œil | 5.5 |
| **Les deux cadres de joueur identiques**, l'un en miroir de l'autre | **PRENDRE** | le joueur lit l'adversaire là où il lit sa propre situation, avec les mêmes formes | 5.9 |
| **Cadres à gauche et à droite du plateau** | **ADAPTER** | notre plateau est haut, pas large. Avec un camp en bas et l'autre en haut, **[proposition]** mon cadre va en bas, près de ma main, et celui de l'adversaire en haut, près de son camp. Le plateau, la main et le cadre de chacun se lisent alors du même côté | 5.5, 5.9 |
| **Le plateau incliné** (16° pour le sol, 26° pour les figurines, debout face à la caméra) | **PRENDRE** | c'est exactement l'idée de `etude-babylon-js.md` §5 : des figurines plates debout sur leur case. Duelyst montre qu'elle a tenu des années | 5.14 |
| **Le plateau jamais retourné** : le joueur 1 toujours à gauche | **ADAPTER** | aux échecs, chacun voit **son** camp en bas, et c'est ce que lichess fait. Duelyst ne retourne pas parce que gauche et droite se valent sur un plateau large. **Chez nous, haut et bas ne se valent pas** : le joueur attend ses pièces devant lui | 5.14 |
| **La main de l'adversaire en nombre seulement**, jamais en dos de cartes | **PRENDRE** | un nombre suffit, et une rangée de dos de cartes prendrait de la place qu'on n'a pas au-dessus du plateau | 5.8 |
| **Le nombre de cartes en main et en pioche de l'adversaire, visible** | **PRENDRE** | c'est une information légitime : elle est publique dans tous les jeux de cartes. Voir les points ouverts de la 5.9 | 5.9 |
| **Ces nombres cachés jusqu'au survol du portrait** | **IGNORER** | Duelyst gagnait de la place. Nous en avons moins besoin, et la règle « tout ce qui est sur le plateau est vu » appelle la même franchise pour ce qui est public | 5.9 |
| **La mana en gemmes avec `3 / 3`** | **ADAPTER** | nos cristaux ont **une couleur chacun**. Une rangée de gemmes colorées, pleines quand elles sont disponibles et vides quand elles sont dépensées, dit les trois choses de `interface-attendus.md` §5.1 d'un coup d'œil : combien, de quelle couleur, lesquels sont dépensés | 5.9 |
| **La pastille de points de vie du général** | **IGNORER** | notre héros n'a pas de points de vie. Il meurt de sa position. À la même place, **[proposition]** : la classe du héros, et l'avertissement d'échec | 5.9, 5.18 |
| **Le sort du général, à part, sous le cadre** | **IGNORER** | notre pouvoir de héros ne se clique pas à part : **on clique le héros, puis une case ennemie** (`Docs/interface.md`). Un bouton de pouvoir casserait « un clic, pas de mode » | — |
| **Les artefacts sous le cadre** | **IGNORER** | nous n'avons pas d'artefacts. **Mais la place est la bonne** pour ce que `interface-attendus.md` §5.1 appelle *« les effets qu'un de mes sorts a posés et qui attendent encore »* | 5.9 |
| **Le bouton de fin de tour au bout de la main** | **PRENDRE** | il est là où la main finit de travailler, et l'œil le trouve sans le chercher | 5.10 |
| **Ses trois états, dont « terminé » en vert** | **ADAPTER** | chez nous « il ne reste rien à faire » veut dire : l'activation est dépensée **et** aucune carte de la main n'est payable. C'est un calcul que le moteur sait faire. Il évite le tour qui traîne parce que le joueur cherche ce qu'il a oublié | 5.10 |
| **Marquer, au survol du bouton, les unités qui pouvaient encore agir** | **ADAPTER** | chez nous il n'y a qu'une activation. **[proposition]** au survol, rappeler seulement si l'activation n'a **pas** été dépensée — c'est l'oubli qui coûte | 5.10 |
| **La barre de temps des 20 dernières secondes** | **ADAPTER** | Duelyst chronomètre **chaque tour** (90 s). Le PRD §4.4 veut **une pendule par joueur**, comme aux échecs, et la repousse après la première version. Il faudra **deux** temps restants, toujours visibles, comme aux échecs — pas une barre qui surgit | plus tard |
| **Le journal des six derniers coups**, au bord gauche, en icônes | **ADAPTER** | l'idée de **survoler un coup passé pour voir la carte telle qu'elle était** est la bonne. Mais six icônes ne racontent pas un mat qui se construit sur neuf tours *(PRD §11)*. **[proposition]** une liste écrite, comme celle des coups aux échecs | 5.10 |
| **La carte jouée par l'adversaire, au centre, 2 s** | **PRENDRE** | c'est le seul moment où le joueur voit ce qui vient de lui arriver. Chez nous une carte jouée peut changer qui contrôle quelle case, donc qui est en échec | 5.20 |
| **Un clic coupe cette animation** | **PRENDRE** | le joueur qui a compris ne doit pas attendre | 5.20 |
| **Les émotes** | **IGNORER pour l'Epic 5** | elles relèvent de l'Epic 6. ⚠️ **L'absence de chat libre en partie n'est pas à reprendre** : l'utilisateur a tranché l'inverse — *« les joueurs doivent pouvoir dialoguer s'ils le souhaitent »* ([Epic 6](../epics/EPIC-06-messagerie-et-adversaires.md)). La maquette de l'écran de partie doit donc garder une place au dialogue |
| **L'avis aux spectateurs** | **IGNORER** | nous n'avons pas de spectateurs | — |
| **Menu et Amis en bas à droite** | **ADAPTER** | le menu, oui : Abandonner, Réglages, Quitter. **Abandonner doit demander confirmation** (`interface-attendus.md` §5.5) ; chez Duelyst, le bouton « Concede » du menu abandonne **au premier clic**, sans confirmation **[lu]** (`ui/views/item/esc_game_menu.js` l.50-63) | 5.10 |

### Les comportements

| Ce que fait Duelyst | Verdict | Pourquoi | Story |
|---|---|---|---|
| **Cliquer une pièce, puis une case** | **PRENDRE** | c'est notre règle fondatrice, et Duelyst l'avait déjà : il n'y a aucun bouton « attaquer » chez lui non plus | 5.17 |
| **Une couleur pour marcher, une pour frapper** (blanc, jaune) | **PRENDRE** | chez nous c'est la **case** qui décide : vide, la pièce y va ; ennemie, elle frappe. Deux couleurs disent la même chose **avant** le clic | 5.17 |
| **Survoler un ennemi allume en rouge ce qu'il atteint** | **PRENDRE** | c'est exactement `interface-attendus.md` §5.4 *« les cases qu'une unité atteint, au survol »*. Chez nous, **ce rouge EST le contrôle**, donc les cases où mon héros ne peut pas aller | 5.18 |
| **Le rouge de Duelyst compte aussi le pas que l'ennemi peut faire avant de frapper** | **IGNORER** | chez nous une pièce ne marche pas **et** frappe dans la même activation, et le contrôle se lit **sur la position** (ADR-11). Allumer « où il pourrait frapper après avoir bougé » montrerait une menace qui n'existe pas | 5.18 |
| **Le chemin dessiné case par case au survol** | **ADAPTER** | utile pour un minion qui marche plusieurs cases et s'arrête sur ce qui gêne. Inutile pour un héros, qui fait **un pas**, même de deux cases pour le Mage : rien n'est jamais en chemin. Et le Cavalier **saute**, donc son chemin serait une ligne droite, pas des cases | 5.17 |
| **La tête de mort sur ce que le coup va tuer** | **ADAPTER** | chez Duelyst c'est un calcul de points de vie. Chez nous un coup **tue** ou **retire un jeton d'armure**. **[proposition]** au survol d'un ennemi : une tête de mort s'il meurt, un jeton barré s'il perd une armure. Et pour le Guerrier, **dire que la seconde cible sera tirée au sort** (`Docs/interface.md`) — le joueur doit voir le risque qu'il prend | 5.17 |
| **Clic droit et Échap annulent** | **PRENDRE** | `interface-attendus.md` §5.5 demande d'annuler tant que le geste n'est pas fini, sans dire comment. Ce sont les deux gestes que tout joueur essaie en premier | 5.17 |
| **Glisser-déposer en plus du clic** | **ADAPTER** | bon pour les cartes de la main. Pour les pièces, **[proposition]** pas dans la première version : sur un plateau incliné en 3D, savoir sur quelle case on lâche est plus difficile qu'un clic | 5.17, 5.20 |
| **« Ciblage collant »**, en réglage | **IGNORER** | il sert à enchaîner marcher puis frapper avec la même unité. Avec une activation par tour, il n'y a rien à enchaîner | — |
| **La fenêtre « Cliquez une case allumée pour terminer », avec Annuler et Passer** | **ADAPTER** | c'est notre cas : une carte demande plusieurs cases, **une par une** (`interface-attendus.md` §5.5). Mais une fenêtre par-dessus le plateau en cache une partie. **[proposition]** la même consigne, en une ligne au-dessus du plateau : *« Choisis la case de la deuxième Escorte (2 sur 3) »*, avec Annuler. **Passer n'existe pas chez nous** : aucune carte ne permet de sauter un choix | 5.19, 5.20 |
| **Un refus dit en bulle au-dessus de ce qui l'a causé**, avec un son | **PRENDRE** | c'est mieux qu'un message en haut de l'écran : l'œil est déjà sur la pièce. Notre moteur rend **une raison par refus** (`Docs/moteur/reference.md` §4) ; chacune a besoin d'**une phrase et d'un endroit** | 5.10 |
| **Des phrases de refus qui parlent au joueur** (*« You don't have enough Mana. »*) | **PRENDRE** | même règle que `packages/card-text` : un joueur qui n'a jamais vu le jeu doit comprendre la phrase seul | 5.3, 5.10 |
| **La bannière « Ton tour » au centre, 1,35 s, qui bloque les clics** | **PRENDRE** | **mais chez nous elle tombe sur une pause** : le début du tour **attend la couleur du cristal** (PRD §8.3), et rien d'autre ne passe. **[proposition]** la bannière, puis tout de suite la question de la couleur, à la même place | 5.12 |
| **Aucune animation ne bloque, sauf le changement de tour** | **PRENDRE** | le joueur ne perd jamais la main pour un effet visuel. C'est d'autant plus juste que l'Epic 5 n'a **pas** d'animations | 5.17 |
| **Voir ce que l'adversaire survole et choisit** | **IGNORER pour l'instant** | c'est vivant, et ça rend la partie à distance moins solitaire. Mais chez nous **un objet caché** et le **déploiement caché** existent : envoyer la souris de l'autre pourrait trahir où il vise avant le tour 1. Voir les points ouverts | 5.24 |
| **Remplacer une carte par tour** | **IGNORER** | ce n'est pas une règle de notre jeu. Notre seul échange de cartes est le mulligan | — |
| **Le mulligan : la main au centre, cliquer pour marquer, Confirmer** | **ADAPTER** | même geste, deux différences. Chez nous **autant de cartes qu'on veut**, et pas « jusqu'à 2 » (PRD §7.3) ; et le mulligan a lieu **pendant le déploiement**, pas seul (`interface-attendus.md` §4) | 5.21 |
| **« Adversaire connecté / en cours de connexion », pendant le mulligan** | **PRENDRE** | pendant notre déploiement, l'adversaire est invisible. Le joueur doit savoir **s'il est là**, et **s'il a fini** | 5.21 |
| **Rappels aux débutants** | **IGNORER pour l'Epic 5** | il faudra une aide, plus tard. Voir « Ce qui manque » | plus tard |
| **La fin de partie jouée d'abord sur le plateau** | **ADAPTER** | chez nous le mat se lit **sur la position** : le plateau final **est** l'explication. **[proposition]** le résultat s'affiche **par-dessus le plateau**, sans le cacher, avec les cases qui ferment le héros allumées. `interface-attendus.md` §6 le demande déjà : *« le plateau final reste visible »* | 5.11 |
| **L'écran de victoire séparé, avec récompenses** | **IGNORER** | nous n'avons ni récompenses ni progression | — |
| **Reconnexion automatique, « Partie en cours — Continuer »** | **PRENDRE** | c'est la story 5.25. Duelyst montre **les trois écrans** dont elle aura besoin : la reconnexion sur le plateau flouté, le retour à une partie non finie, et l'adversaire marqué déconnecté | 5.25 |

### Les écrans autour de la partie

| Ce que fait Duelyst | Verdict | Pourquoi | Story |
|---|---|---|---|
| **Choisir le deck juste avant de jouer** | **PRENDRE** | c'est ce que `interface-attendus.md` §3 prévoit | 5.24 |
| **Inviter un ami : une fenêtre Accepter / Refuser** | **ADAPTER** | chez nous on donne un **identifiant** à son ami *(story 5.24)*. Ce qui se prend : l'écran d'attente montre **les deux joueurs côte à côte**, et ce qui manque encore | 5.24 |
| **Une astuce de jeu pendant l'attente** | **PRENDRE, plus tard** | ça ne coûte qu'une liste de phrases, et ça apprend le jeu pendant qu'on attend | plus tard |
| **Les panneaux de modes de jeu** | **IGNORER** | nous n'avons qu'un mode | — |
| **Le rejeu avec pause, lecture et vitesse** | **ADAPTER** | notre simulation le fait déjà, coup par coup *(`npm run replay`)*. Un rejeu pour le joueur, plus tard, voudra ces trois boutons | plus tard |

### Le constructeur de deck

| Ce que fait Duelyst | Verdict | Pourquoi | Story |
|---|---|---|---|
| **La grille de cartes au centre, le deck en colonne à droite** | **PRENDRE** | la disposition que tous les jeux de cartes ont gardée : on voit à la fois ce qu'on peut prendre et ce qu'on a pris | 5.7 |
| **Choisir le héros d'abord**, puis ne montrer que ses cartes | **PRENDRE** | c'est notre « choix de la classe » (`interface-attendus.md` §2). Chez nous la grille montrera **les cartes de cette classe**, sans les grises, qui ne vont pas dans le deck | 5.7 |
| **Un compteur `31 / 40`** | **PRENDRE** | `12 / 30` chez nous | 5.7 |
| **Unités / sorts / artefacts en compteurs** | **ADAPTER** | **Créatures / Sorts** chez nous — les deux seuls types que `packages/card-text` nomme | 5.7 |
| **L'histogramme du nombre de cartes par prix** | **ADAPTER** | notre prix a **une couleur** (ADR-17). `interface-attendus.md` §2 demande *« la répartition par couleur et par prix »* : **[proposition]** l'histogramme par prix, avec des barres **empilées par couleur** | 5.7 |
| **Une carte au maximum est grisée dans la grille** | **PRENDRE** | le joueur voit qu'il ne peut plus la prendre **avant** de cliquer. Chez nous le maximum est 2 | 5.7 |
| **La liste du deck : prix, nom, nombre d'exemplaires** | **PRENDRE** | c'est la forme la plus courte qui dise tout | 5.7 |
| **La recherche dans le texte, un nombre cherchant le prix** | **PRENDRE, plus tard** | avec 14 cartes par classe *(EPIC-05, « Le deck »)*, une recherche n'est pas encore utile | plus tard |
| **Les pages** | **IGNORER pour l'instant** | 14 cartes tiennent sur un écran | — |
| **Le nom, une couleur pour reconnaître le deck, une corbeille** | **PRENDRE** | la story 5.7 se demande déjà s'il y aura *« plusieurs decks par joueur, avec un nom »* | 5.7 |
| **Un triangle d'alerte sur un deck non valable** | **ADAPTER** | un deck incomplet est **accepté** chez nous. Le signe devient une information : *« 12 / 30 »* visible dans la liste des decks, pas une alerte | 5.7 |
| **Importer, exporter en une ligne de texte** | **IGNORER pour l'instant** | utile pour partager un deck ; personne ne le demande encore | — |
| **La fabrication, les cartes possédées, les dos de cartes** | **IGNORER** | pas de collection (EPIC-05, « Le deck ») | — |

### La carte

| Ce que fait Duelyst | Verdict | Pourquoi | Story |
|---|---|---|---|
| **La carte en grand, avec l'explication de chaque mot-clé à côté** | **PRENDRE** | nos cartes parlent de « portée en croix », d'« armure », d'« immobilisé ». Un joueur nouveau a besoin de la définition **là où il lit le mot** | 5.6 |
| **La carte en grand au survol, du côté de son propriétaire** | **PRENDRE** | `interface-attendus.md` §5.3 le demande : *« au survol ou à la sélection : la carte de l'unité »*. Duelyst ajoute **où** : du côté du camp à qui elle est | 5.6, 5.17 |
| **Les chiffres toujours écrits sous l'unité** | **ADAPTER** | nous n'avons ni attaque ni vie. Ce qui reste écrit sous une figurine : **ses jetons d'armure, la direction d'un tireur, et les états** de `interface-attendus.md` §5.3 | 5.15 |

---

## 5. Ce que je propose pour notre interface

Ce n'est pas la maquette : **c'est l'utilisateur qui la fait**. Ce sont les zones dont la maquette aura besoin, rangées comme Duelyst les rangeait, et retournées pour un plateau qui se lit de bas en haut. **Tout ce qui suit est [proposition].**

### 5.1 L'écran de partie, en un schéma

```
┌───────────────────────────────────────────────────────────────────┐
│  ┌ Adversaire ────────────────────────────────────────────────┐   │
│  │ classe · nom · ●connecté   cristaux ◆◆◇ (couleurs)          │   │
│  │ main 5 · pioche 21 · ses effets qui attendent              │   │
│  └────────────────────────────────────────────────────────────┘   │
│                 [ bannière de tour · question du début de tour ]  │
│ ┌journal─┐   ┌──────────── plateau 8 × 8 ─────────────┐ ┌carte──┐ │
│ │ 1. …   │   │            camp haut (adversaire)       │ │en grand│ │
│ │ 2. …   │   │                                         │ │au survol│ │
│ │ 3. …   │   │                                         │ │+ mots- │ │
│ │ …      │   │            camp bas (moi)               │ │clés    │ │
│ └────────┘   └─────────────────────────────────────────┘ └───────┘ │
│        [consigne en cours : « Choisis la case… (2 sur 3) » Annuler]│
│  ┌ Moi ──────────────────────────────────────────────────────────┐│
│  │ classe · ÉCHEC · activation ● · cristaux ◆◆◆◇ · pioche 21     ││
│  │ [carte][carte][carte][carte][carte]          [ FIN DE TOUR ]  ││
│  └───────────────────────────────────────────────────────────────┘│
│                                                         [Menu]    │
└───────────────────────────────────────────────────────────────────┘
```

Ce qui change par rapport à Duelyst, et pourquoi :

| Changement | Raison |
|---|---|
| **Les cadres en haut et en bas**, pas dans les coins | notre plateau est haut et carré, et chaque camp est à un bout |
| **Le journal à gauche et la carte en grand à droite**, dans les deux colonnes libres | sur un écran large, ce sont les seules places qui ne mangent pas le plateau |
| **L'activation** dans mon cadre | Duelyst n'en a pas : chaque unité y a la sienne. Chez nous, c'est **la** ressource du plateau (PRD §8.2) |
| **L'échec** dans mon cadre, en plus du plateau | c'est l'information qui décide de la partie. Duelyst n'a rien de tel à montrer |
| **Une ligne de consigne** sous le plateau, à la place de la fenêtre de Duelyst | une carte à plusieurs cases ne doit pas cacher le plateau qu'on vise |

### 5.2 Les zones, et ce qu'elles reçoivent

Les noms anglais sont ceux que je donnerais aux composants ; le mot français à côté est celui du glossaire.

| Zone | Nom proposé | Ce qu'elle montre | `interface-attendus.md` | Story |
|---|---|---|---|---|
| le cadre d'un camp *(moi ou l'adversaire)* | `SidePanel` — **camp** `side` | classe, nom, connexion, cristaux par couleur, activation, main, pioche, effets qui attendent, échec | §5.1 | 5.9 |
| la main | `Hand` — **main** `hand` | mes cartes ; jouable · trop chère · choisie | §5.7 | 5.8 |
| le bouton de fin de tour | `EndTurnButton` | trois états : pas mon tour · mon tour · rien à faire | §5.5 | 5.10 |
| la consigne en cours | `Prompt` | ce que le geste attend encore, et Annuler | §5.5 | 5.19, 5.20 |
| les refus | `RefusalBubble` — **refus** `refused` | une phrase, au-dessus de ce qui l'a causé | §5.6 | 5.10 |
| la bannière et les deux pauses | `TurnBanner` | « Ton tour », puis la couleur du cristal, puis le Chambellan | §5.5 | 5.12 |
| le journal | `MoveList` | les coups écrits, du plus ancien au plus récent ; survoler un coup montre la carte | §5.6 | 5.10 |
| la carte en grand | `CardDetail` | la carte, et la définition des mots-clés à côté | §5.7 | 5.6 |
| la fin | `OutcomeOverlay` — **issue** `Outcome` | gagné · perdu · nulle, et pourquoi, **par-dessus le plateau** | §6 | 5.11 |
| la reconnexion | `ReconnectingOverlay` | le plateau flouté, « reconnexion… » | §5.6 | 5.25 |

### 5.3 Les couleurs des cases, à décider une fois pour toutes

Duelyst tient **une couleur par intention** : blanc pour marcher, jaune pour frapper, rouge pour ce que l'ennemi menace, jaune encore pour une carte (`config.js` l.825-843). C'est ce qui le rend lisible. Chez nous, **[proposition]** cinq intentions suffisent :

| Intention | Quand |
|---|---|
| **marcher ici** | ma pièce choisie, case vide |
| **frapper ici** | ma pièce choisie, case ennemie |
| **tenu par l'adversaire** | toujours autour de mon héros ; partout au survol d'un ennemi |
| **tenu par moi** | toujours autour du héros adverse |
| **la carte vise ici** | une carte de ma main est choisie |

La maquette décide des couleurs ; il faut seulement que **ces cinq-là ne se confondent jamais**.

---

## 6. Ce qui manque dans `Docs/interface-attendus.md`

Ce sont des **points à poser dans la story concernée**, pas des questions à trancher aujourd'hui. Chacun dit d'où il vient : de Duelyst **[lu]**, ou d'une réflexion sur un vrai joueur **[proposition]**.

### Story 5.5 — la disposition

- **La taille d'écran de référence.** Duelyst dessinait pour 1 280 × 720 et écartait les zones sur un écran plus grand, sans les grossir **[lu]**. Il faudra dire pour quelle taille la maquette est faite, et ce qui se passe au-dessus et en dessous.
- **Ce que la story note déjà** : ordinateur seulement, ou téléphone aussi.

### Story 5.6 — la carte

- **La définition des mots-clés à côté de la carte en grand** **[lu]**. `interface-attendus.md` §5.7 ne la prévoit pas.
- **Où s'affiche la carte en grand** : du côté de son propriétaire, ou à un seul endroit **[lu]**.

### Story 5.7 — le constructeur de deck

- **Une carte au maximum de deux, grisée dans la grille** **[lu]**.
- **Retirer une carte du deck** : par un clic dans la liste, ou en la glissant hors de la colonne. Le document ne dit pas comment on retire.
- **Annuler les changements**, pas seulement enregistrer **[lu]** — et ce qui se passe si on quitte sans enregistrer.
- **Les compteurs Créatures / Sorts**, en plus du `12 / 30` **[lu]**.

### Story 5.9 — les informations des joueurs

- **La connexion de l'adversaire**, dans son cadre **[lu]**. Le document la cite seulement comme message (§5.6).
- **Ce que l'adversaire montre**, déjà noté comme point ouvert : chez Duelyst, **sa main et sa pioche se voient en nombre, et sa mana aussi** **[lu]**.
- **Ses cristaux** : le nombre, mais aussi **les couleurs** ? Chez nous elles disent quelles cartes il peut payer. C'est public dans le moteur ; reste à savoir si l'écran le montre.

### Story 5.10 — les boutons et les messages

- **Le bouton de fin de tour qui dit « il ne reste rien à faire »** **[lu]**, et le rappel quand l'activation n'a pas été dépensée **[proposition]**.
- **Où s'affiche un refus** : au-dessus de la pièce, de la case ou de la carte en cause **[lu]**.
- **L'historique des coups**, déjà noté comme point ouvert : Duelyst en montrait six, avec la carte telle qu'elle était à ce coup **[lu]**.
- **Le menu de partie** : abandonner, réglages, quitter. `interface-attendus.md` n'a que « abandonner ».

### Story 5.11 — la fin de partie

- **Rejouer contre le même adversaire**, en un clic. Le critère de fin de l'Epic 5 est que deux joueurs *« veulent en faire une quatrième »* : il faut que ce soit facile **[proposition]**.
- **Comment le mat se montre** sur le plateau final : les cases qui ferment le héros, allumées **[proposition]**.

### Story 5.12 — les deux pauses du tour

- **La bannière de début de tour, et son lien avec la question de la couleur** **[lu]** pour la bannière, **[proposition]** pour le lien.
- **Ce que l'adversaire voit pendant que je choisis ma couleur** : « il choisit », ou rien.

### Story 5.17 — le clic

- **Comment on annule** : clic droit, Échap, ou un bouton **[lu]**. Le document dit seulement *« annuler, tant que le geste n'est pas terminé »*.
- **Ce qui se passe quand on clique une case qui n'est pas allumée** : rien, un refus, ou un changement de pièce choisie. Duelyst **choisit la pièce cliquée** à la place **[lu]** (`GameLayer.js` l.6425-6435).
- **L'aperçu du résultat au survol** : la tête de mort, le jeton perdu, et pour le Guerrier, le fait qu'une seconde cible sera tirée au sort **[proposition]**.

### Story 5.18 — les menaces

- **La différence entre « ce qu'il atteint » au survol et « ce qu'il tient » en permanence.** Chez nous c'est la même chose, et c'est voulu (`Docs/interface.md`) ; il faut le dire dans la maquette pour qu'aucune des deux couleurs ne mente.

### Story 5.20 — jouer une carte

- **La carte jouée par l'adversaire, montrée en grand quelques secondes**, et un clic pour passer **[lu]**. Le document la cite comme message (§5.6), pas comme affichage.
- **La consigne qui compte les cases** : *« 2 sur 3 »* **[proposition]**.

### Story 5.21 — le déploiement

- **Savoir que l'adversaire est connecté, et s'il a fini** **[lu]**.
- **Le mulligan, en même temps que le déploiement** : marquer les cartes, puis confirmer **[lu]** pour le geste.

### Story 5.24 — se connecter à une partie

- **Voir ce que l'adversaire survole pendant son tour** **[lu]**. C'est vivant, mais à vérifier contre les objets cachés et le déploiement caché.
- **Les deux joueurs côte à côte avant la partie**, avec leur classe **[lu]**.

### Story 5.25 — la reconnexion

- **Les trois affichages** : le plateau flouté pendant la reconnexion ; « Partie en cours — Continuer » au retour ; l'adversaire marqué déconnecté **[lu]**.
- **Combien de temps on attend un joueur parti**, et ce que l'autre voit pendant ce temps : un décompte, ou rien **[proposition]**.

### Plus tard, hors de l'Epic 5 — mais à prévoir dans la maquette

| Ce qui manque | D'où ça vient |
|---|---|
| **Les réglages** : volume, langue, afficher le journal ou non, afficher les astuces | Duelyst en avait quatre catégories : Affichage, Jeu, Son, Compte **[lu]** (`settings_menu.hbs`). Nos réglages de **jeu** *(story 5.26, les chiffres du moteur)* sont autre chose : ce sont ceux **du joueur** |
| **Le son** : un clic, une erreur, un début de tour, la fin d'une partie | Duelyst jouait un son à **chaque** clic, survol de bouton et refus **[lu]** (`navigation_manager.js` l.110-120). L'Epic 5 l'exclut ; la maquette peut lui garder une place dans les réglages |
| **L'aide** : une page des règles, la liste des mots-clés, et des rappels pour les premières parties | Duelyst rappelait le pouvoir du général pendant 20 parties **[lu]**. Chez nous, **[proposition]** le rappel le plus utile serait *« ton héros est en échec : s'il y est encore à la fin du tour, il meurt »* |
| **La pendule** : deux temps restants, comme aux échecs | PRD §4.4. Duelyst chronométrait le tour, pas la partie : son affichage ne se reprend pas |
| **Les raccourcis clavier** : finir le tour, annuler | Duelyst n'avait qu'Échap, Espace et Entrée **[lu]** |
| **L'accessibilité** : des cases qui se distinguent **autrement que par la couleur** | **[proposition]** — un joueur sur douze voit mal le rouge et le vert. Nos cinq intentions de case ne doivent pas reposer sur ces deux seules couleurs |
| **Le dialogue en partie** *(et peut-être des émotes en plus)* | décidé pour l'[Epic 6](../epics/EPIC-06-messagerie-et-adversaires.md), story 6.3 ; Duelyst, lui, n'avait que des émotes **[lu]** |
