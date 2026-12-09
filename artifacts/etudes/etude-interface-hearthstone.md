# Étude de Hearthstone — comment son interface est pensée, et ce qu'on en garde

> Retour d'étude demandé le 2026-12-07, pour préparer la maquette que l'utilisateur dessinera lui-même *(Epic 5, « La maquette — faite par l'utilisateur, avant les composants »)*. Les mots de l'utilisateur, le même jour : *« je veux que tu t'inspires surtout en fait de hearthstone niveau UI c'est tres bien pensé, j'aimerais qu'on s'en inspire »*.
>
> Elle se lit à côté de l'[étude de l'interface de Duelyst](./etude-interface-duelyst.md) et de la liste de ce que le joueur doit voir et faire, [`Docs/interface-attendus.md`](../../Docs/interface-attendus.md).

**Hearthstone** est le jeu de cartes en ligne de Blizzard, sorti en 2014 sur ordinateur, puis sur tablette et téléphone. Deux joueurs s'affrontent avec des decks de 30 cartes ; les créatures se posent sur une rangée commune, **sans cases**.

**Rien ne se copie** : le code de Hearthstone n'est pas public, et ses images appartiennent à Blizzard. Ce qui vaut, ce sont **les idées de disposition et de comportement**.

**Comment distinguer les sources.** Chaque affirmation sur Hearthstone porte une marque :

| Marque | Ce qu'elle veut dire |
|---|---|
| **[source : lien]** | je l'ai lu sur cette page, le 2026-12-07 |
| **[mémoire]** | je le sais du jeu tel qu'il se joue, **sans l'avoir vérifié** |
| **[proposition]** | c'est mon avis pour notre jeu, rien de plus |

**Les verdicts**, pour chaque idée : **À REPRENDRE** = l'idée passe telle quelle · **À ADAPTER** = elle passe, transformée pour nos règles · **À ÉCARTER** = elle ne nous sert pas, avec la raison.

---

## 0. Ce qu'on retient

1. **Trouver d'abord la « graine »** : une image qui donne la direction à tout le reste. La leur est une boîte posée sur la table d'une taverne.
2. **L'équipe de Hearthstone a traité l'interface comme une partie de la règle.** Si l'écran devient compliqué, c'est que la règle l'est. Nous avons déjà la même règle : « un clic, pas de mode » ([`Docs/interface.md`](../../Docs/interface.md)).
3. **Ce qu'on peut faire s'allume, le reste non.** Une carte jouable et une pièce qui peut agir brillent ; le bouton de fin de tour change d'aspect quand il ne reste rien à faire. C'est l'idée la plus utile à reprendre.
4. **Le plateau ressemble à un objet qu'on touche** : les cartes penchent quand on les traîne, le plateau réagit au clic. Ça demande de l'art et des animations, que l'Epic 5 ne fait pas. On le note pour plus tard.
5. **La disposition** : mon héros en bas au centre, l'adversaire en haut, ma main sous le plateau, mes cristaux en bas à droite, le bouton de fin de tour à droite, l'historique des coups contre le bord gauche. Elle se transpose bien autour d'un plateau carré.
6. **Hearthstone ne résout rien de ce qui fait notre jeu** : marcher de case en case, voir les cases tenues par l'autre camp, tourner un tireur, lire un terrain, comprendre un mat. Pour le plateau, **la référence est le dossier [`references-ui/boards/`](./references-ui/boards/)** ; Duelyst, qui a un plateau en cases, n'en est qu'une source d'idées parmi d'autres.
7. **Une seule idée de Hearthstone contredit une décision déjà prise** : le pouvoir du héros y est **un bouton** à côté de son portrait. Chez nous, le pouvoir se joue en cliquant le héros puis un ennemi. On écarte le bouton.

---

## 1. La question

**Comment l'interface de Hearthstone est-elle pensée — ses principes, son écran de partie, ses comportements, son constructeur de deck — et qu'est-ce qu'on en garde pour un jeu qui, lui, se joue sur un plateau de 8 × 8 cases ?**

---

## 2. Ce que j'ai lu, et ce que je n'ai pas pu lire

| Source | Ce qu'elle apporte |
|---|---|
| [GDC Vault — *Hearthstone: How to Create an Immersive User Interface*](https://www.gdcvault.com/play/1022036/) | la conférence de Derek Sakamoto, concepteur principal de l'interface, à la GDC 2015 *(la GDC est la grande conférence annuelle des développeurs de jeux)*. **Lue en entier le 2026-12-07**, par les sous-titres automatiques de [la vidéo officielle](https://www.youtube.com/watch?v=axkPXCNjOh8) |
| [MMO-Champion — résumé de la table ronde Hearthstone, GDC 2015](https://www.mmo-champion.com/content/4753-Mar-4-Hotfixes-Level-100-Neutral-Pandaren-Hearthstone-at-GDC-Blue-Tweets-NerfNow) | le résumé le plus détaillé que j'aie trouvé, écrit par un site de fans d'après une vidéo |
| [Blizzard Watch — GDC 2015](https://blizzardwatch.com/2015/03/07/gdc-takes-a-look-behind-the-scenes-of-hearthstone-development) | deux phrases sur la conférence de Sakamoto |
| [Game Developer — les leçons d'Eric Dodds, GDC 2014](https://gamedeveloper.com/design/-iterate-fast-and-other-design-lessons-learned-from-i-hearthstone-i-) · [80.lv — les dix règles](https://80.lv/articles/hearthstone-10-rules-of-great-design) | la conférence du concepteur principal du jeu, *« 10 Bits of Design Wisdom »* |
| [PopMatters — les gestes physiques dans Hearthstone](https://popmatters.com/180652-playing-with-the-pieces-hearthstone-and-the-physical-aspects-of-play-2495669954.html) | la main qui bouge au survol, les décors qu'on touche |
| Wiki Hearthstone : [Plateau](https://hearthstone.wiki.gg/wiki/Game_board) · [Déroulé d'une partie](https://hearthstone.wiki.gg/wiki/Gameplay) · [Tour](https://hearthstone.wiki.gg/wiki/Turn) · [Mulligan](https://hearthstone.wiki.gg/wiki/Mulligan) · [Cible](https://hearthstone.wiki.gg/wiki/Target) · [Historique](https://hearthstone.wiki.gg/wiki/History) · [Émotes](https://hearthstone.wiki.gg/wiki/Emote) · [Collection](https://hearthstone.wiki.gg/wiki/Collection) · [Abandon](https://hearthstone.wiki.gg/wiki/Concede) | les comportements, un par un. Le wiki est écrit par des joueurs, pas par Blizzard |
| [Wikipédia — *Gameplay of Hearthstone*](https://en.wikipedia.org/wiki/Gameplay_of_Hearthstone) · [GamesBeat — l'équipe technique](https://gamesbeat.com/how-hearthstones-tech-team-tackled-making-an-online-game-that-runs-on-pc-and-mobile/) · [blog Blizzard — la version téléphone](https://hearthstone.blizzard.com/en-us/blog/16421347) | la tablette et le téléphone |

**La conférence de Sakamoto a été lue après la première version de cette étude.** Ce sont des sous-titres produits par une machine : des mots peuvent être faux, et **les images projetées n'ont pas été vues**. Elle parle des principes et de la façon de travailler, **pas des gestes en partie**. Je n'ai trouvé **aucune page** qui décrive la bannière « Your Turn », la carte jouée par l'adversaire montrée en grand, ni l'écran de victoire : ce que j'en dis reste **[mémoire]**.

---

## 3. Les principes, dits par l'équipe

### 3.1 La conférence de Derek Sakamoto

*Les repères entre crochets sont les minutes de [la vidéo](https://www.youtube.com/watch?v=axkPXCNjOh8).*

| Ce qu'il dit | Pour nous |
|---|---|
| **Trouver la « graine »** : une image, un film ou un objet que toute l'équipe regarde et qui donne la direction. La leur est **une boîte**, comme une boîte à bijoux, posée sur la table d'une taverne. Les tiroirs, les clés, les écrans d'attente en découlent. Les premiers essais, sans elle, étaient sans vie et compliqués. **La chercher tôt** [minutes 0 à 8] | **À REPRENDRE.** C'est la leçon principale de la conférence. Les images de [`references-ui/boards/`](./references-ui/boards/) vont dans plusieurs directions : la graine reste à trouver **[proposition]** |
| **Une interface « physique »** quand tout le monde passait au dessin plat : des matières qui ont de la valeur, des mouvements qui rebondissent de la même façon sur tous les écrans [8 à 10] | **À ADAPTER.** Il précise lui-même [16] : si ce n'est pas le bon trait pour votre jeu, trouvez le vôtre et poussez-le à fond |
| **Ce que ça coûte** : c'est difficile à agrandir *(« on conçoit pour aujourd'hui »)*, très long à fabriquer *(le gestionnaire de collection : deux ans)*, et on navigue en trop de clics, ce qu'il reconnaît comme un vrai problème. Le téléphone a demandé de tout refaire [14 à 16] | **À GARDER EN TÊTE.** L'Epic 5 vise « moche, mais complet » : ce niveau de finition n'y entre pas |
| **Le jeu, c'est l'interface** : il n'y a pas de monde à parcourir, seulement le plateau et la boîte, donc l'effort va là [14] | **À REPRENDRE.** Chez nous, le joueur doit **lire** les cases tenues pour jouer |
| **L'interface a la même place que les règles.** Les maquettes viennent d'une description de quelques lignes ; si elles sont compliquées, c'est la règle qu'on revoit [16 à 18] | **À REPRENDRE.** C'est déjà arrivé chez nous : la conversion du Prêtre est devenue une carte parce qu'elle demandait un second clic ([`Docs/interface.md`](../../Docs/interface.md)) |
| **Les règles changées à cause de l'écran** : 7 créatures au plus plutôt que de les rapetisser ; decks passés de 60 à 30 cartes, la liste défilant sur trois pages ; le pouvoir du Prêtre changé parce que ses bonus ajoutaient des chiffres sur le plateau ; les réponses en chaîne supprimées [18 à 20] | **À REPRENDRE** comme réflexe : devant un écran encombré, se demander quelle règle l'encombre |
| **Presque pas de texte** : celui de l'écran de choix du mode a été supprimé, *« personne ne lit »*. Les détails s'apprennent en jouant [18] | **À REPRENDRE** **[proposition]** : une explication au survol plutôt qu'écrite en permanence |
| **Donner envie à celui qui passe derrière** : il ne doit pas être rebuté par des mots et des chiffres partout [10] | **À REPRENDRE** **[proposition]** : l'échec, le tour et le mat se voient de loin |
| **La façon de travailler** : des croquis très grossiers, des allers-retours en 2D tant que tout ce qu'il faut montrer n'y est pas, puis la 3D vérifie que c'est faisable. Les maquettes changent en route quand un besoin apparaît [20 à 22] | **À REPRENDRE.** Une première maquette n'a pas besoin d'être belle, ni définitive |

### 3.2 D'autres paroles de l'équipe

| Ce que l'équipe a dit | Source | Pour nous |
|---|---|---|
| **« Tout ce que vous n'avez pas à expliquer au joueur est un cadeau. »** On garde les habitudes que le joueur connaît déjà | Eric Dodds, [Game Developer](https://gamedeveloper.com/design/-iterate-fast-and-other-design-lessons-learned-from-i-hearthstone-i-) | **À REPRENDRE** **[proposition]** : pour le plateau, l'habitude est celle des **échecs** (prendre une pièce, la poser) ; pour la main et les cartes, celle de **Hearthstone** |
| **Retirer la complexité, pas la profondeur.** Retirer une règle a parfois rendu le jeu moins bon, et l'équipe l'a remise | Eric Dodds, [Game Developer](https://gamedeveloper.com/design/-iterate-fast-and-other-design-lessons-learned-from-i-hearthstone-i-) · [80.lv](https://80.lv/articles/hearthstone-10-rules-of-great-design) | **À REPRENDRE** comme principe. C'est une règle de conception plus que d'écran |
| **Surveiller ce que ressent le joueur à chaque instant**, jusqu'à l'animation de recherche d'un adversaire | Eric Dodds, [Game Developer](https://gamedeveloper.com/design/-iterate-fast-and-other-design-lessons-learned-from-i-hearthstone-i-) | **À REPRENDRE** **[proposition]** : l'échec, le mat et un tirage au sort du Guerrier sont des moments forts, et l'écran doit les marquer |
| **Les boutons se pèsent** : *« si nous ajoutions un bouton chaque fois que quelqu'un le demande, Hearthstone ne serait que boutons et menus »* | réponse de Blizzard **rapportée** sur un forum de joueurs ([recherche](https://us.forums.blizzard.com/en/hearthstone/t/auto-squelch-option/4538)) — **source de seconde main** | **À REPRENDRE.** C'est l'esprit de « un clic, pas de mode » |

---

## 4. L'écran de partie

### 4.1 L'agencement

D'après [le wiki, « Plateau »](https://hearthstone.wiki.gg/wiki/Game_board) et [« Déroulé d'une partie »](https://hearthstone.wiki.gg/wiki/Gameplay), complété de **[mémoire]** là où c'est marqué :

```
┌──────────────────────────────────────────────────────────────────────┐
│                 main adverse (dos des cartes, en éventail)           │
│                         héros adverse  ● pouvoir         pioche adv. │
│ historique   ┌──────────────────────────────────────────┐            │
│ (petites     │  créatures adverses — 7 au plus           │  [ Fin    │
│  images,     │ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ │    de     │
│  la plus     │  mes créatures — 7 au plus                │    tour ] │
│  récente     └──────────────────────────────────────────┘            │
│  en haut)          arme ◆  MON HÉROS  ● pouvoir           ma pioche  │
│                  ┌ ma main, en éventail, sous le plateau ┐  cristaux │
│                  └───────────────────────────────────────┘  5/7  ⚙  │
└──────────────────────────────────────────────────────────────────────┘
```

| Zone | Où | Marque |
|---|---|---|
| mon héros · le sien | en bas · en haut, au centre | [source : [Plateau](https://hearthstone.wiki.gg/wiki/Game_board)] |
| le pouvoir du héros | à droite du portrait | [source : [Plateau](https://hearthstone.wiki.gg/wiki/Game_board)] |
| mes cristaux | en bas à droite | [source : [Plateau](https://hearthstone.wiki.gg/wiki/Game_board)] |
| ma main · la sienne | en bas · en haut | [source : [Plateau](https://hearthstone.wiki.gg/wiki/Game_board)] |
| les deux pioches | à droite du plateau | [source : [Plateau](https://hearthstone.wiki.gg/wiki/Game_board)] |
| l'historique | contre le bord gauche | [source : [Historique](https://hearthstone.wiki.gg/wiki/History)] |
| le bouton de fin de tour | à droite du plateau, à mi-hauteur | [source : [Déroulé](https://hearthstone.wiki.gg/wiki/Gameplay)] |
| le menu *(abandonner, réglages)* | une roue dentée en bas à droite | [source : [Abandon](https://hearthstone.wiki.gg/wiki/Concede)] |
| les secrets *(cartes posées face cachée)* | des petites icônes autour du portrait | [mémoire] |
| des décors qu'on touche, dans les quatre coins | une catapulte qu'on charge, des œufs qu'on casse : **sans effet sur la partie**, et l'adversaire ne les voit pas | [source : [Plateau](https://hearthstone.wiki.gg/wiki/Game_board), [PopMatters](https://popmatters.com/180652-playing-with-the-pieces-hearthstone-and-the-physical-aspects-of-play-2495669954.html)] |

**Pour nous** :

| Idée | Verdict | Pourquoi |
|---|---|---|
| **Moi en bas, l'adversaire en haut, la main sous le plateau** | **À REPRENDRE** | c'est aussi la disposition de Duelyst, et celle des échecs en ligne. Le joueur n'a rien à apprendre |
| **Les cristaux près de la main, en bas à droite** | **À REPRENDRE** | on dépense les cristaux pour jouer la main : les deux se lisent ensemble. Chez nous, chaque cristal a **une couleur**, et un cristal dépensé doit se distinguer d'un cristal disponible |
| **Le bouton de fin de tour à droite, à mi-hauteur** | **À REPRENDRE** | il se trouve sur le chemin de la main vers le plateau, et il ne se confond avec rien |
| **L'historique contre le bord gauche** | **À REPRENDRE** | c'est la place que `interface-attendus.md` donne déjà au journal. Duelyst la prenait aussi |
| **Le menu dans une roue dentée en bas à droite** | **À REPRENDRE** | il reste discret : on n'y va que pour abandonner ou régler |
| **Le pouvoir du héros comme un bouton rond à côté du portrait** | **À ÉCARTER** | chez nous le pouvoir se joue en cliquant le héros **puis** un ennemi : un bouton serait un mode, ce que [`Docs/interface.md`](../../Docs/interface.md) interdit. **[proposition]** On peut **montrer** le pouvoir et le trait de la classe près du portrait, comme une information qu'on survole, sans qu'on puisse cliquer dessus |
| **Des décors qu'on touche pour le plaisir** | **À ÉCARTER pour l'Epic 5** | il faut de l'art et des animations, que l'Epic 5 exclut. À garder en tête pour la suite |
| **Les secrets en icônes autour du portrait** | **À ADAPTER** | chez nous, un objet caché par l'adversaire **n'existe pas** pour moi : sa case est vide, sans aucun signe (PRD §3.1, acté le 2026-10-21). Donc **aucune icône** côté adversaire. **[proposition]** Pour **mes** effets qui attendent, une petite icône près de mon portrait, qu'on survole pour lire la carte |

### 4.2 Survoler

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **Survoler une carte ou un pouvoir en affiche le texte**, à tout moment | [source : [Déroulé](https://hearthstone.wiki.gg/wiki/Gameplay)] | **À REPRENDRE** — déjà dans `interface-attendus.md` §5.3 |
| **La carte grossit, et les mots-clés s'expliquent dans un encadré à côté** | [mémoire], confirmé par un message de joueur sur le [forum Blizzard](https://us.forums.blizzard.com/en/hearthstone/t/you-are-trying-to-get-new-players-into-the-game/122346) | **À REPRENDRE** — déjà demandé par `interface-attendus.md` §5.7 |
| **Dans la main, la carte survolée se soulève**, comme quand on trie des cartes en vrai | [source : [PopMatters](https://popmatters.com/180652-playing-with-the-pieces-hearthstone-and-the-physical-aspects-of-play-2495669954.html)] | **À REPRENDRE** — ça ne coûte qu'un déplacement de la carte |
| **L'adversaire voit ce que je survole** : la source est soulignée en rouge chez lui, et les dos de ma main se soulèvent quand je les survole | [source : [Déroulé](https://hearthstone.wiki.gg/wiki/Gameplay), [PopMatters](https://popmatters.com/180652-playing-with-the-pieces-hearthstone-and-the-physical-aspects-of-play-2495669954.html)] | **À ADAPTER** — Duelyst le fait aussi. Ça donne une présence : on voit l'autre hésiter. Mais chaque mouvement de souris passe par le serveur, et la question touche à ce qu'on cache. Voir §6, stories 5.2 et 5.17 |
| **Survoler une créature ennemie ne montre pas ce qu'elle menace** | [mémoire] — Hearthstone n'a pas de menace à montrer : une créature peut frapper n'importe quelle cible | **Hearthstone ne nous aide pas ici.** Pour mémoire, Duelyst allume en rouge tout ce qu'une unité ennemie peut frapper, et c'est ce que `interface-attendus.md` §5.4 demande |

### 4.3 Jouer : glisser-déposer, clic, ciblage

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **On joue une carte en la glissant sur le plateau** *(glisser-déposer : on tient la carte, on la lâche à l'endroit voulu)*. On peut aussi cliquer la source, puis la cible | [mémoire] pour les cartes ; [source : [Cible](https://hearthstone.wiki.gg/wiki/Target)] pour « tenir et glisser, **ou** cliquer puis cliquer », écrit pour les lieux | **À ADAPTER.** Notre règle est le clic : une pièce, puis une case. **[proposition]** Glisser la pièce jusqu'à la case peut donner **exactement le même coup**, sans rien changer à la règle. À trancher à la story 5.17 |
| **Une flèche rouge épaisse relie la source à la cible**, et suit la souris. L'adversaire la voit aussi | [source : [Cible](https://hearthstone.wiki.gg/wiki/Target)] | **À ADAPTER.** Sur un plateau, la case allumée dit déjà où l'on va. **[proposition]** La flèche sert pour **frapper** (qui frappe qui) et pour une carte qui vise une case loin de la main |
| **Une créature attaque en glissant d'elle vers sa cible** | [source : [Cible](https://hearthstone.wiki.gg/wiki/Target)] | **À REPRENDRE** sous notre forme : héros ou minion, puis l'ennemi. Pas de bouton « attaquer » |
| **Annuler : clic droit, ou clic dans le vide** | [source : [Cible](https://hearthstone.wiki.gg/wiki/Target)] | **À ADAPTER — attention.** Chez Hearthstone, une zone vide ne veut rien dire. **Chez nous, une case vide veut dire « marcher là »**. Donc un clic dans le vide ne peut annuler qu'**hors du plateau**. **[proposition]** Annuler = clic droit, Échap, re-cliquer la pièce choisie, ou cliquer hors du plateau |
| **Une créature à cri de guerre** *(un effet qui part quand on la pose)* : on la pose, **puis** une seconde flèche demande sa cible. Une cible vide la remet en main | [source : [Cible](https://hearthstone.wiki.gg/wiki/Target)] | **À REPRENDRE** pour nos cartes à plusieurs choix : la carte, puis ses cases une par une, et l'annulation la rend à la main. C'est le déroulé de la story 5.20 |
| **Un mauvais choix de cible affiche un message d'erreur** | [source : [Cible](https://hearthstone.wiki.gg/wiki/Target)] ; le héros qui **le dit à voix haute** (« pas assez de mana ») est [mémoire] | **À ADAPTER.** Le refus s'affiche **à côté de ce qui l'a causé**, comme décidé (`interface-attendus.md` §5.6). La voix du héros viendra avec le son, hors Epic 5 |
| **Aucun aperçu du résultat avant de frapper** | [mémoire] | **Hearthstone ne fait rien ici.** Duelyst, lui, pose une tête de mort sur chaque unité que le coup tuerait. Notre `interface-attendus.md` §5.4 le demande (qui mourra, qui perd une armure, le tirage du Guerrier) |

### 4.4 Ce qui peut agir s'allume

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **Les cartes jouables, le pouvoir du héros et les créatures qui peuvent attaquer brillent d'un liseré vert vif** | [source : [Déroulé](https://hearthstone.wiki.gg/wiki/Gameplay)] | **À REPRENDRE.** Chez nous : une carte brille si les cristaux **de la bonne couleur** suffisent ; une pièce brille si l'activation du tour n'est pas dépensée et qu'elle peut marcher ou frapper. **[proposition]** Une fois l'activation dépensée, plus aucune pièce ne brille : le joueur voit d'un coup qu'il ne peut plus agir sur le plateau |
| **Ce qui ne peut pas jouer ne brille pas**, sans autre signe | [mémoire] | **À ADAPTER.** `interface-attendus.md` §5.7 distingue « jouable » et « pas assez de cristaux ». **[proposition]** Pour une carte, dire **quelle couleur manque** : chez nous, c'est la cause la plus fréquente |
| **Le vert seul** | — | **À ADAPTER.** `interface-attendus.md` §5.4 interdit de distinguer par la couleur seule *(certains voient mal le rouge et le vert)*. Le liseré peut garder le vert, mais il lui faut aussi une forme : une épaisseur, un mouvement, une icône |

### 4.5 Le tour : la bannière, le bouton, la mèche

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **Le bouton de fin de tour s'allume quand toutes les actions possibles ont été faites**, souvent avec une voix (*« Job's done »*, « travail terminé ») | [source : [Tour](https://hearthstone.wiki.gg/wiki/Turn), [Déroulé](https://hearthstone.wiki.gg/wiki/Gameplay)] | **À REPRENDRE.** `interface-attendus.md` §5.5 le demande déjà. Chez nous, « plus rien à faire » veut dire : l'activation est dépensée **et** aucune carte n'est jouable |
| **Le bouton dit « Tour adverse » et ne se clique pas pendant le tour de l'autre** ; il est jaune quand il me reste à jouer, vert quand c'est fini | [mémoire] | **À REPRENDRE** — Duelyst a les trois mêmes états, lus dans son code |
| **Une bannière « Votre tour » au centre de l'écran** au début de mon tour | [mémoire] | **À REPRENDRE** — déjà dans `interface-attendus.md` §5.6. Chez nous, la question de la couleur du cristal vient juste après, et rien d'autre ne passe tant qu'on n'a pas répondu |
| **Un tour dure 75 secondes au plus.** À environ 20 secondes de la fin, une **mèche qui brûle** traverse le plateau ; quand elle atteint le bouton, le tour s'arrête | [source : [Tour](https://hearthstone.wiki.gg/wiki/Turn)] | **À ÉCARTER pour la première version** : l'horloge est exclue (PRD §13). L'idée est bonne pour plus tard : le temps ne s'affiche que quand il presse. Voir §6, story 5.9 |
| **Le numéro du tour n'est pas affiché** | [source : [Tour](https://hearthstone.wiki.gg/wiki/Turn)] | **À ÉCARTER** : chez nous il compte. La nulle tombe après 50 tours pleins sans attaque, et un effet dure « jusqu'au tour N ». `interface-attendus.md` §5.1 demande le numéro |

### 4.6 La carte jouée par l'adversaire, et l'historique

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **La carte que l'adversaire joue s'affiche en grand quelques instants**, à gauche, avant de partir dans l'historique | [mémoire] | **À REPRENDRE** — déjà dans `interface-attendus.md` §5.6. Duelyst la montrait au centre environ 2 secondes. **[proposition]** Un clic la fait disparaître, comme chez Duelyst |
| **L'historique est une colonne de petites images**, les 7 à 10 derniers coups, le plus récent en haut. **Survoler** une image montre le détail : la carte, sa cible, ce qu'elle a tué | [source : [Historique](https://hearthstone.wiki.gg/wiki/History)] | **À REPRENDRE.** Ça tient peu de place et ça répond à la question « qu'est-ce qui vient de se passer ? ». Chez nous, un coup **sans carte** — une pièce qui marche — a aussi besoin de son image : la pièce, et sa case d'arrivée |
| **Le bord de l'image est bleu pour mes coups, rouge pour les siens** | [source : [Historique](https://hearthstone.wiki.gg/wiki/History)] | **À ADAPTER** : encore une distinction par la couleur seule. **[proposition]** Les mettre aussi de deux côtés de la colonne, ou marquer le camp par une icône |
| **L'historique ne garde que les derniers coups** | [source : [Historique](https://hearthstone.wiki.gg/wiki/History)] | **À ADAPTER.** Pour une partie d'échecs, on veut parfois relire le coup d'il y a cinq tours. Voir §6, story 5.10 |

### 4.7 Le début de partie : le mulligan

*Le **mulligan** est le moment où l'on peut renvoyer des cartes de sa main de départ pour en piocher d'autres.*

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **Les cartes de départ s'étalent au centre de l'écran.** On marque celles qu'on veut changer, puis un bouton confirme | [source : [Mulligan](https://hearthstone.wiki.gg/wiki/Mulligan)] ; la croix sur une carte marquée est [mémoire] | **À REPRENDRE**, dans l'écran de déploiement : nos 4 cartes de départ, une seule fois (`interface-attendus.md` §4) |
| **65 secondes pour choisir**, puis le jeu confirme tout seul | [source : [Mulligan](https://hearthstone.wiki.gg/wiki/Mulligan)] | **À ÉCARTER** pour la première version : pas d'horloge |
| **Je ne vois pas ce que l'autre a renvoyé avant d'avoir confirmé moi-même.** Avant 2016 on le voyait, et chacun attendait que l'autre se décide | [source : [Mulligan](https://hearthstone.wiki.gg/wiki/Mulligan)] | **À REPRENDRE** — c'est déjà notre règle, et plus forte : l'adversaire **ne se voit pas du tout** avant le tour 1. Hearthstone montre qu'une information visible trop tôt crée de l'attente |
| **Le joueur qui commence en second reçoit une carte « La Pièce »** qui donne un cristal de plus, une fois | [source : [Mulligan](https://hearthstone.wiki.gg/wiki/Mulligan)] | **À ÉCARTER** : chez nous, commence celui qui a gardé le plus de cristaux gris. **[proposition]** Reprendre seulement l'idée de **dire pourquoi** : *« Tu commences : tu as gardé 4 cristaux gris, l'adversaire 2 »* |

### 4.8 Parler à l'adversaire

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **Six phrases toutes faites** *(les « émotes » : Merci, Bien joué, Salutations, Waouh, Oups, Menace)*, qu'on choisit par un clic droit sur son portrait. Ce sont, avec le dialogue entre amis, **le seul moyen de parler en partie** | [source : [Émotes](https://hearthstone.wiki.gg/wiki/Emote)] | **À ADAPTER, en plus du dialogue et jamais à sa place.** Le dialogue libre entre les deux joueurs est décidé. **[proposition]** Quelques phrases toutes faites à un clic peuvent s'ajouter au dialogue, pour ce qu'on dit sans prendre le temps d'écrire |
| **Le système a été pensé pour éviter le harcèlement et le temps passé à écrire** | [source : wiki, cité dans [Émotes](https://hearthstone.wiki.gg/wiki/emote)] — page écrite par des joueurs | **Information** : c'est la raison de leur choix, pas la nôtre. Chez nous, la première version fait jouer des gens qui s'invitent, mais la recherche d'un adversaire inconnu viendra ([Epic 6](../epics/EPIC-06-messagerie-et-adversaires.md)) : la question se posera |
| **On peut faire taire l'adversaire**, d'un clic droit sur son portrait. Il n'en est pas prévenu | [source : [Émotes](https://hearthstone.wiki.gg/wiki/Emote)] | **À ADAPTER** — voir §6, Epic 6 : faut-il un bouton pour ne plus voir les messages de l'autre ? |

### 4.9 Le constructeur de deck

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **La liste du deck à droite ; les cartes disponibles au centre**, en grille | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **À REPRENDRE** — Duelyst fait de même |
| **Un clic sur une carte de la grille l'ajoute ; un clic dans la liste en retire un exemplaire.** On peut aussi glisser | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **À REPRENDRE** — c'est le geste le plus court |
| **Les classes en onglets en haut ; un filtre par prix en bas ; une recherche au centre** | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **À ADAPTER.** Les onglets de classe ne servent pas : on choisit la classe **avant**, et seules ses cartes s'affichent. Le filtre par prix, **À REPRENDRE** avec un filtre par couleur à côté. La recherche, **plus tard** : une classe a 14 cartes aujourd'hui |
| **La courbe des prix** *(le nombre de cartes par prix, en barres)* au survol d'un deck | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **À ADAPTER** : chez nous les barres se découpent **par couleur**, comme l'étude de Duelyst le propose |
| **Deux exemplaires au plus, un seul pour une carte légendaire** | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **À ADAPTER** : deux au plus, décidé. Nous n'avons pas de rareté, donc pas d'exception |
| **Un deck de moins de 30 cartes ne peut pas jouer** : une croix rouge le marque, et un bouton « Compléter mon deck » le remplit | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **À ÉCARTER** : chez nous un deck incomplet est **accepté**. **[proposition]** Afficher « 12 / 30 » comme une information, sans croix ni alerte |
| **La fabrication de cartes, la poussière, les cartes possédées** | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **À ÉCARTER** : pas de collection, toutes les cartes sont à tous |
| **27 emplacements de deck** | [source : [Collection](https://hearthstone.wiki.gg/wiki/Collection)] | **Information** pour la story 5.7, qui se demande déjà s'il y aura plusieurs decks |

### 4.10 La fin de partie, l'abandon, la reconnexion

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **On abandonne depuis le menu**, la roue dentée en bas à droite | [source : [Abandon](https://hearthstone.wiki.gg/wiki/Concede)] | **À REPRENDRE.** Notre `interface-attendus.md` §5.5 ajoute une confirmation, que le wiki ne décrit pas chez Hearthstone |
| **Le portrait du héros vaincu se fissure et éclate sur le plateau, puis vient l'écran « Victoire » ou « Défaite »** | [mémoire] | **À ADAPTER.** L'idée de **finir sur le plateau** avant l'écran de résultat est bonne, et Duelyst fait pareil. Chez nous, le plateau final doit **rester lisible** : pour un mat, les cases qui ferment le héros (`interface-attendus.md` §6) |
| **Un joueur déconnecté a 60 secondes pour revenir, et la partie ne s'arrête pas** pendant ce temps | [source : [Déroulé](https://hearthstone.wiki.gg/wiki/Gameplay)] | **À ADAPTER** — un chiffre de référence pour la story 5.25. Chez nous il n'y a pas d'horloge, donc « la partie ne s'arrête pas » ne veut pas dire la même chose |

### 4.11 La tablette et le téléphone

| Hearthstone | Marque | Verdict pour nous |
|---|---|---|
| **La version téléphone n'est pas une copie de la version ordinateur.** L'équipe a pris un an de plus pour la refaire | [source : [GamesBeat](https://gamesbeat.com/how-hearthstones-tech-team-tackled-making-an-online-game-that-runs-on-pc-and-mobile/), [blog Blizzard](https://hearthstone.blizzard.com/en-us/blog/16421347)] | **Information** pour la story 5.5. Faire le téléphone, c'est une seconde disposition, pas un rétrécissement |
| **Sur téléphone, la main n'est visible qu'à moitié, en bas à droite.** On la touche pour l'agrandir ; un appui long montre une carte en plein écran | [source : [Wikipédia](https://en.wikipedia.org/wiki/Gameplay_of_Hearthstone)] | **À ADAPTER** si on fait le téléphone |
| **L'interface « physique » marchait déjà au toucher** : cartes qui penchent, poussière au clic | [source : [résumé MMO-Champion](https://www.mmo-champion.com/content/4753-Mar-4-Hotfixes-Level-100-Neutral-Pandaren-Hearthstone-at-GDC-Blue-Tweets-NerfNow)] | **Information.** Le vrai problème chez nous est ailleurs : **au toucher, il n'y a pas de survol**. Or une bonne part de nos menaces se lit au survol. Voir §6, story 5.5 |

---

## 5. Ce que Hearthstone ne résout pas

Hearthstone pose ses créatures sur **une rangée sans cases**. Une créature peut frapper n'importe quel ennemi qui n'est pas protégé. **Rien sur son écran ne dit « où »**, parce que la question ne s'y pose pas. Tout ce qui suit est notre jeu, et Hearthstone ne nous y aide pas.

| Ce que notre jeu demande | Hearthstone | Une idée ailleurs, à confronter aux plateaux de `references-ui/boards/` |
|---|---|---|
| **marcher de case en case**, et voir où l'on peut aller | rien : une créature ne bouge pas | **Duelyst** : les cases où l'on marche s'allument, et le chemin se dessine au survol *(étude Duelyst §3.3)* |
| **les cases tenues par l'adversaire**, autour de mon héros | rien | **Duelyst** allume en rouge tout ce qu'un ennemi menace. Chez nous c'est le cœur du jeu, story 5.18 |
| **l'échec et le mat** | rien de comparable : on perd quand la vie tombe à zéro | **les échecs en ligne** : un halo rouge sur le roi en échec. Le mat demande en plus de montrer **les cases qui le ferment** |
| **tourner un tireur** vers une des huit directions | rien | personne : ni Duelyst ni Hearthstone n'ont d'orientation. C'est à inventer à la story 5.19 |
| **le terrain** : forêt, marais, forteresse, ravin… | rien | **Duelyst** a quelques cases spéciales, peu nombreuses. Notre terrain est à dessiner nous-mêmes (story 5.15) |
| **un objet caché** sur une case | les secrets sont **visibles** comme icônes | notre règle est plus stricte : la case est vide pour l'autre |
| **des cristaux de couleur** | un seul type de cristal. Depuis 2022, la classe Chevalier de la mort a des **runes** de trois couleurs imprimées sur ses cartes | [mémoire] — à vérifier, mais c'est le seul endroit de Hearthstone où un prix porte une couleur. Une piste pour la story 5.6 |
| **les deux questions du début de tour** : la couleur du cristal, le Chambellan | rien au début du tour. Mais la **Découverte** *(trois cartes au centre de l'écran, on en choisit une)* et le **Choix des armes** du Druide *(deux cartes côte à côte, on en clique une)* bloquent l'écran jusqu'à la réponse | [mémoire] — **À ADAPTER** pour la story 5.12 : le même dessin, avec les couleurs à la place des cartes |
| **une seule activation par tour** | une créature attaque une fois, mais toutes peuvent attaquer | le liseré vert de Hearthstone s'adapte (§4.4) : **toutes** mes pièces brillent, puis **aucune** après mon activation |
| **un aperçu du résultat** : qui meurt, qui perd une armure | rien | **Duelyst** : une tête de mort sur ce qui mourra |

**En résumé** : pour **l'interface** — la main, les cartes, le tour, l'historique, le deck —, **Hearthstone est la référence, puis Duelyst**. Pour **le plateau**, la référence est le dossier [`references-ui/boards/`](./references-ui/boards/), sans rien de plus précis pour l'instant ; les idées de Duelyst ci-dessus ne s'y prennent qu'éventuellement.

---

## 6. Les points à préciser plus tard, story par story

*Chacun se tranche au moment où la story est abordée, pas maintenant. Tout ce qui suit est [proposition].*

### Story 5.2 — Étude Colyseus
- **Envoyer à l'autre ce que je survole** *(§4.2)* : chaque mouvement de souris devient un message. Combien en envoyer par seconde, et le serveur doit-il les relayer ?

### Story 5.5 — La page d'atelier et la disposition
- **Ordinateur seulement, ou téléphone aussi** *(déjà noté dans l'epic)*. Hearthstone montre que le téléphone demande **une seconde disposition**, pas une réduction *(§4.11)*.
- **Sans survol au toucher**, comment montrer les cases qu'une unité atteint ? Un appui long, comme la carte en plein écran de Hearthstone ?
- **Les décors qu'on touche pour le plaisir** *(§4.1)* : à garder en tête dans la maquette, pour plus tard.

### Story 5.6 — La carte
- **Comment écrire un prix en couleur** sur une petite carte. Les runes du Chevalier de la mort *(§5, [mémoire])* sont un modèle à regarder.
- **Le liseré « jouable »**, et le signe « pas assez de cristaux de cette couleur » *(§4.4)*.

### Story 5.7 — Le constructeur de deck
- **« 12 / 30 » sans alerte** *(§4.9)*, et le nombre de decks par joueur.
- **Le filtre par couleur** à côté du filtre par prix.

### Story 5.8 — La main et la pioche
- **La carte survolée se soulève** *(§4.2)* : sur la main de l'adversaire aussi, quand il survole ses cartes ? Ça montre qu'il hésite, sans rien montrer de ses cartes.

### Story 5.9 — Les informations des joueurs
- **Voit-on le nombre de cartes de l'adversaire et ses cristaux** *(déjà noté)* : Hearthstone les montre **[mémoire]**. Nos couleurs **trahissent un plan** (PRD §8.1) : les montrer fait partie du jeu.
- **Une pendule plus tard** : la mèche de Hearthstone ne s'affiche que quand le temps presse *(§4.5)*. Faut-il lui réserver une place ?
- **Le pouvoir et le trait de la classe** près du portrait, comme information qu'on survole, jamais comme bouton *(§4.1)*.
- **Les effets que l'adversaire a posés et qui attendent** : les voit-on ? Le PRD cache les objets, mais ne dit rien des réactions posées par un sort.

### Story 5.10 — Les boutons et les messages
- **L'historique** *(déjà noté)* : les derniers coups seulement, comme Hearthstone, ou toute la partie *(§4.6)* ?
- **Le camp d'un coup dans l'historique** sans s'appuyer sur la couleur seule.
- **Le bouton de fin de tour** : trois états, et ce que « plus rien à faire » veut dire chez nous *(§4.5)*.

### Story 5.11 — La fin de partie
- **Finir sur le plateau, puis l'écran de résultat** *(§4.10)* : combien de temps sur le plateau, et comment montrer les cases qui ferment le héros maté.

### Story 5.12 — Les deux pauses du tour
- **La couleur du cristal et la question du Chambellan** dessinées comme la Découverte de Hearthstone : des choix au centre, rien d'autre ne passe *(§5)*.
- **L'ordre** : la bannière « Ton tour », puis la question de la couleur.

### Story 5.17 — Le clic
- **Glisser la pièce** jusqu'à la case, en plus du clic, avec le même résultat *(§4.3)*.
- **Annuler** : clic droit, Échap, re-cliquer la pièce, cliquer hors du plateau — **jamais une case vide**, qui veut dire « marcher là » *(§4.3)*.
- **La flèche** : seulement pour frapper, ou aussi pour marcher ?

### Story 5.18 — L'affichage des menaces
- Hearthstone n'aide pas ici *(§5)*. On part des plateaux de [`references-ui/boards/`](./references-ui/boards/), et éventuellement des idées de Duelyst *(§5)*.

### Story 5.20 — Jouer une carte
- **Le déroulé d'une carte à plusieurs choix** comme le cri de guerre de Hearthstone : poser, puis viser, et l'annulation rend la carte à la main *(§4.3)*.

### Story 5.21 — Le déploiement
- **Le mulligan au centre**, avec une marque sur les cartes renvoyées *(§4.7)*.
- **Dire qui commence et pourquoi**, avec les deux nombres de cristaux gris gardés.

### Story 5.25 — Les parties en cours survivent au serveur
- **Combien de temps attendre un joueur déconnecté** : Hearthstone donne 60 secondes *(§4.10)*.

### Epic 6 — Messagerie
- **Des phrases toutes faites à un clic, en plus du dialogue libre** *(§4.8)*.
- **Un bouton pour ne plus voir les messages de l'adversaire**, comme le « faire taire » de Hearthstone.
