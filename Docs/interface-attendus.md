# L'interface — ce que le joueur doit voir et pouvoir faire

> Écrit le 2026-12-07 pour préparer la maquette. Les mots de l'utilisateur : *« tu devras être parfaitement au clair sur les attendus de l'UI de manière à ce que je ne maquette pas n'importe quoi. De quoi a besoin un joueur dans l'UI pour jouer sa partie »*.
>
> Ce document dit **ce qu'il faut montrer**, pas **comment le montrer** : le « comment » est la maquette. Il est tiré du [PRD](./PRD.md), de la [référence du moteur](./moteur/reference.md) et des [décisions d'interface](./interface.md), puis complété par les études des interfaces de [Hearthstone](../artifacts/etudes/etude-interface-hearthstone.md) et de [Duelyst](../artifacts/etudes/etude-interface-duelyst.md). Les mots de l'utilisateur : *« tu dois t'inspirer d'interfaces déjà existantes. Va voir dans Duelyst comment l'interface était construite, comment elle était agencée, imagine de quoi on a besoin »*.

**La référence principale est Hearthstone** *(décidé le 2026-12-07)* : *« je veux que tu t'inspires surtout en fait de hearthstone niveau UI c'est tres bien pensé, j'aimerais qu'on s'en inspire »*. Duelyst est aussi une référence pour l'interface, et éventuellement pour le plateau. **Pour le plateau**, la référence est le dossier [boards](../artifacts/etudes/references-ui/boards/) : ses images, sans rien de plus précis pour l'instant.

**Comment le lire** : chaque ligne est une chose que la maquette doit prévoir. Ce qui reste à préciser l'est **au moment de la story concernée**, dans l'[Epic 5](../artifacts/epics/EPIC-05-ecran-de-jeu.md).

## 0. Les trois règles qui contraignent tout dessin

1. **Un clic, pas de mode.** Le joueur clique une pièce à lui, puis une case. Case vide : la pièce y va. Ennemi : elle le frappe. **Aucun bouton « attaquer » ni « pouvoir ».**
2. **Un trait de classe ne s'active pas.** Il se voit seulement : le héros a d'autres cases allumées.
3. **Tout ce qui est sur le plateau est vu des deux joueurs.** Sont cachés : la main de l'autre, sa pioche, ses objets posés cachés, et son déploiement avant le tour 1.

## Un point de départ pour l'agencement

Voici la disposition de Hearthstone, adaptée à notre plateau carré où chaque camp tient un bout. **C'est ta maquette qui décide** ; ce schéma n'est pas à suivre.

```
┌──────────────────────────────────────────────────────────────────┐
│                    HÉROS ADVERSE : classe · nom · connecté       │
│  journal      ┌──────── plateau 8 × 8 ────────┐    carte         │
│  des coups    │          camp adverse         │    en grand      │
│               │                               │  [ Fin de tour ] │
│  dialogue     │          mon camp             │    ma pioche     │
│               └───────────────────────────────┘                  │
│           consigne : « choisis la case (2 sur 3) »  Annuler      │
│                 MON HÉROS : classe · échec · activation          │
│          [carte] [carte] [carte] [carte]     cristaux ◆◆◇  menu  │
└──────────────────────────────────────────────────────────────────┘
```

Hearthstone met chaque héros au milieu, le sien en haut et le mien en bas, la main sous le plateau, les cristaux en bas à droite, la fin de tour à droite à mi-hauteur et l'historique contre le bord gauche ([étude, §4.1](../artifacts/etudes/etude-interface-hearthstone.md)). Duelyst met les deux joueurs dans les coins du haut ([étude, §3.2](../artifacts/etudes/etude-interface-duelyst.md)).

**Deux captures de Duelyst, à garder sous les yeux** :

![Duelyst : ma main et une carte survolée](../artifacts/etudes/references-ui/duelyst-1-ma-main-carte-survolee.png)

![Duelyst : le tour de l'adversaire](../artifacts/etudes/references-ui/duelyst-2-tour-de-l-adversaire.png)

## 1. Les écrans

| Écran | À quoi il sert |
|---|---|
| Connexion et inscription | e-mail et mot de passe |
| Constructeur de deck | préparer son deck avant de jouer |
| Préparer une partie | créer, inviter, rejoindre, choisir son deck, attendre |
| Déploiement | acheter et poser son armée |
| Partie | jouer |
| Fin de partie | le résultat |
| Reprendre une partie | au retour d'un joueur : *partie en cours, continuer* |

**Plus tard, mais à garder en tête dans la maquette** : les réglages du joueur (son, langue, afficher ou non le journal et les astuces), l'aide (règles, mots-clés), la liste d'amis, les défis, la recherche d'un adversaire, les messages et les annonces ([Epic 6](../artifacts/epics/EPIC-06-messagerie-et-adversaires.md)).

## 2. Le constructeur de deck

**Au départ, une simple page web, à améliorer plus tard** *(2026-12-07)*. Ce n'est pas une priorité : l'interface dont on parle est celle de la partie.

- La liste de mes decks, et créer, modifier, supprimer.
- Le choix de la **classe** du héros.
- Les cartes de cette classe, avec pour chacune **0, 1 ou 2** exemplaires.
- Le compte : *12 cartes sur 30*. **Un deck incomplet est accepté** pour l'instant.
- La répartition par couleur et par prix.
- Lire une carte en grand.
- Le compte des créatures et des sorts.
- Voir qu'une carte est déjà prise deux fois.
- Retirer une carte du deck.
- Enregistrer, ou annuler ses changements.

Les cartes communes (grises) **ne vont pas dans le deck** : elles s'achètent au déploiement.

## 3. Préparer une partie

- Créer une partie, et obtenir l'identifiant à donner à son ami.
- Rejoindre avec un identifiant reçu.
- Choisir son deck.
- Voir qui est là : *en attente de l'adversaire*.
- Les deux joueurs et leur classe avant de commencer.

## 4. Le déploiement

| Le joueur voit | Le joueur fait |
|---|---|
| le plateau avec son terrain, **les deux forteresses comprises** | poser son héros |
| son camp : ses deux rangées | acheter des cartes grises (la même peut être achetée deux fois) |
| ses **18 cristaux gris**, et ce qui reste | poser une carte achetée, ou la garder en main |
| les cartes grises en vente, avec leur prix | choisir la direction d'un tireur |
| que garder des cristaux sert à **commencer** la partie | reprendre ce qu'il vient d'acheter ou de poser |
| ses 4 cartes de départ | en remettre sous le deck et en repiocher autant, **une seule fois** |
| *en attente de l'adversaire* | valider |

Le joueur sait aussi si l'adversaire est connecté et s'il a fini.

**L'adversaire ne se voit pas** avant le tour 1. À la fin, l'écran dit **qui commence et pourquoi** (qui a gardé le plus de cristaux gris).

## 5. La partie

### 5.1 En permanence

**Pour la partie** : à qui le tour · le numéro du tour · à quel moment du tour on est.

**Pour moi** :

- mon héros et sa classe ;
- mes cristaux : combien, **de quelle couleur**, lesquels sont dépensés ;
- mes activations restantes (une par tour) ;
- ma main ;
- le nombre de cartes restant dans ma pioche ;
- les effets qu'un de mes sorts a posés et qui attendent encore.

**Pour l'adversaire** : son héros, sa classe et sa connexion. Le reste se précise à la story 5.9.

### 5.2 Une case du plateau

Une case porte jusqu'à **trois choses à la fois** : une unité, un terrain, un objet.

| Chose | Ce qu'il faut distinguer |
|---|---|
| **Terrain** | forêt · montagne · forteresse (et à qui elle est) · ravin · marais · colline · fontaine de mana · mur posé par une carte |
| **Objet** | le piège · le mien, caché à l'autre, doit se distinguer d'un piège visible |
| **Case libérée** | le Confesseur : l'autre camp ne la tient plus |

### 5.3 Une unité

Toujours visible :

- laquelle c'est, et à quel camp elle est ;
- si c'est un héros, et sa classe ;
- ses jetons d'**armure** ;
- la **direction** d'un tireur.

Les états à montrer quand ils s'appliquent :

| État | Ce qu'il veut dire |
|---|---|
| vient d'arriver | ne marche ni ne frappe ce tour |
| endormie | ne marche ni ne frappe, et ne tient plus aucune case |
| immobilisée | ne marche plus, frappe encore |
| ne tient aucune case | le corps reste, il ne ferme rien |
| empoisonnée | mourra à un tour donné |
| bénie | voisine du héros Prêtre |
| embourbée | a payé une partie du prix pour sortir : *1 sur 2* |
| portée modifiée | un effet l'allonge ou la raccourcit |
| a déjà marché · pouvoir déjà utilisé | pour ce tour |
| porte un effet qui attend | une carte réagira à ce qui lui arrive |

Un effet qui dure doit aussi dire **combien de temps** il reste.

**Au survol ou à la sélection** : la carte de l'unité, et les cases qu'elle atteint.

**Ce qui peut agir se voit sans cliquer** : les pièces qui peuvent encore marcher ou frapper, et les cartes jouables. Pas par la couleur seule.

### 5.4 Les menaces — indispensable

- **L'échec** : mon héros est menacé.
- Les cases **que l'adversaire tient autour de mon héros**, et celles autour du sien.
- Les cases qu'une unité atteint, au survol.
- Quand je prends une pièce : **les cases où je peux cliquer**, allumées.

**Cinq sortes de cases allumées, à ne jamais confondre**, et pas seulement par la couleur (certains voient mal le rouge et le vert) : où je peux marcher · qui je peux frapper · ce que l'adversaire tient · ce que je tiens · ce que la carte vise.

**Avant de cliquer**, le survol annonce le résultat : qui mourra, qui perdra une armure, et pour le Guerrier qu'une seconde cible sera tirée au sort.

### 5.5 Les gestes

| Geste | Comment ça se joue |
|---|---|
| choisir la couleur du cristal gagné | au début du tour ; **rien d'autre ne passe** avant |
| garder ou jeter la carte piochée | avec le Chambellan ; **rien d'autre ne passe** avant |
| marcher | pièce, puis case vide |
| frapper | pièce, puis ennemi |
| le Voleur échange sa place | héros, puis unité amie voisine |
| le Chasseur marche une seconde fois | les cases du second pas s'allument |
| emmener des Escortes avec son héros | choisir la case de chacune |
| tourner un tireur | choisir une des **huit** directions |
| utiliser le pouvoir d'une pièce posée | Héraut, Confesseur, Chambellan : puis ses cases |
| jouer une carte | la carte, les cristaux donnés, puis ses cases une par une, et une direction pour un tireur |
| **annuler** | tant que le geste n'est pas terminé, par un geste simple (clic droit, Échap) ou un bouton. **Jamais en cliquant une case vide**, qui veut dire *marcher là* |
| finir son tour | un bouton |
| abandonner | un bouton, avec confirmation |

Pour payer une carte, l'écran **propose** des cristaux et le joueur peut les changer.

**Aider le joueur à ne rien oublier** : le bouton de fin de tour dit si c'est mon tour, celui de l'autre, ou s'il ne me reste rien à faire. Pendant un geste à plusieurs cases, une consigne dit ce qui manque.

**Le menu de partie** : abandonner, réglages, quitter.

### 5.6 Les messages

- **Pourquoi un coup est refusé**, en une phrase *(trente raisons, la liste est dans la référence du moteur §4)*.
- Échec · mat · héros mort.
- Ce qui s'est passé : une unité tuée, une armure perdue, un piège déclenché, une carte qui réagit, une carte jouée par l'adversaire.
- Une carte jouée qui n'a rien trouvé à toucher.
- La pioche est vide.
- L'adversaire est déconnecté, ou je me reconnecte.
- Le début de chaque tour, en grand : *ton tour* ou *tour adverse*.
- La carte que l'adversaire vient de jouer, montrée en grand quelques secondes.

Un refus s'affiche **à côté de ce qui l'a causé** : la pièce, la case ou la carte.

### Le dialogue

Les joueurs peuvent s'écrire pendant la partie ([Epic 6](../artifacts/epics/EPIC-06-messagerie-et-adversaires.md)). La maquette lui garde une place.

### 5.7 Une carte

**En grand**, la définition de chaque mot-clé s'affiche à côté.

**Contenu** : nom · prix et couleurs · Créature ou Sort · portée (forme et distance), déplacement, armure · son texte.

**Ses états** : en petit dans la main · soulevée au survol · en grand pour la lire · jouable · pas assez de cristaux · choisie.

## 6. La fin de partie

- Gagné, perdu ou nulle.
- Pourquoi : abandon · héros mort · mat · temps écoulé · 50 tours sans une attaque.
- Le plateau final reste visible, et pour un mat les cases qui ferment le héros.
- Rejouer contre le même adversaire.
- Quitter.
