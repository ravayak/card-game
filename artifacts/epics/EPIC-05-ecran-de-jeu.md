# EPIC-05 — Le jeu à deux, par le réseau

> **Ouverte le 2026-12-01, refaite le même jour.** La première version de cette epic faisait jouer deux personnes sur le même écran. L'utilisateur l'a refusée :
>
> > *« on ne va pas développer un mode de jeu spécifique pour que les 2 joueurs jouent sur le même écran, on passe par la couche réseau, on revoit tout ça »*
>
> **Il n'y a pas de mode un-écran.** Chaque joueur a son écran, relié à une salle Colyseus qui porte le moteur. Pour essayer seul, on ouvre deux onglets. Les titres ci-dessous sont des **pistes à étudier**, pas des stories validées : aucune n'a de fichier.

## Objectif

Deux joueurs, chacun sur son écran, avec son deck, du déploiement au mat — avec le serveur **Colyseus** (ADR-09) et le plateau en **Babylon.js** (ADR-06). Moche, mais complet.

## Comment les données circulent *(déjà décidé — `Docs/colyseus/README.md` §4, ADR-09, ADR-16)*

```
SERVEUR : Room.state ── correctifs ──► @colyseus/sdk ──► game$ (Legend State) ──► React + Babylon
NAVIGATEUR ── une intention (room.send) ──► le moteur, dans la salle, valide et applique
```

| | |
|---|---|
| **Le moteur** | tourne **dans la salle**, côté serveur, et fait autorité. Le navigateur n'envoie que des intentions |
| **Le temps réel** | Colyseus. **Pas Supabase Realtime** : écarté par l'ADR-09 |
| **`game$`** | reçoit ce que Colyseus fait descendre. Colyseus s'arrête là : ni le plateau ni la main ne le connaissent |
| **Supabase** | la base et l'authentification, pas le transport. `onAuth` de la salle vérifie le jeton Supabase |
| **Ce que chacun voit** | `StateView` : sa main, jamais celle de l'autre ; les objets cachés d'un camp ne descendent pas vers l'autre |

Les règles de base de données et de synchronisation Legend State sont dans [`.claude/rules/supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md).

## Ce dont elle dépend

L'[Epic 4](./EPIC-04-application-et-plateau.md) close : la 4.3 *(tout en base)* et la 4.4 *(les cartes en base)*. Le serveur lit ses cartes dans la base.

## Les décisions qui s'appliquent déjà

| Décision | Où la lire |
|---|---|
| Pas d'étape en grille CSS : le premier plateau écrit est le bon, en Babylon.js | [`EPIC-04`](./EPIC-04-application-et-plateau.md) · ADR-06 |
| Un clic, pas de mode | [`Docs/interface.md`](../../Docs/interface.md) |
| Le joueur ne reçoit jamais ce qu'il ne doit pas voir *(tranché le 2026-10-24)* | [`EPIC-04`](./EPIC-04-application-et-plateau.md) · `StateView` |
| L'écran dessine `boardInForce(match)`, jamais `match.board` | story 4.1.2 · ADR-15 |
| Le plateau ne connaît aucune règle | story 5.13 · ADR-06 |
| Pas de mode un-écran *(2026-12-01)* | PRD §13 · ADR-09 |

## Ce qui n'y est pas

L'art *(les figurines sont des images d'essai)* · les animations *(une pièce saute d'une case à l'autre)* · le son · l'horloge et les cadences · la recherche d'un adversaire *(Epic 6)* · l'IA et le solo.

## La graine — la direction de tout le jeu *(2026-12-08)*

La **graine** est le point d'appui dont on décline tous les aspects du jeu *(l'idée vient de la [conférence sur l'interface de Hearthstone](../etudes/etude-interface-hearthstone.md), §3.1)*.

> *« L'idée que tu évoques à partir de boards/classique me parle, je veux qque chose sse sobre qui soit àla fois évocateur du jeu d'échec mais à la fois de l'heroic fantasy. Ca manqu une pue couleurs certes effectivement. Les autres boards sont trop estampillés "blizzard - heartstone" »*
>
> *« je ne veux pas qque chose d'aussi complexe que hs de toute manière, j'en ai pas les moyens. je ne veux pas de la 3D partout dans tous les coins. Et le but est d'arriver à produire déjà un premier baord jouable et satisfaisant visuellement mais avec une charte graphique cohérente sur l'ensemble de l'ui du jeu »*

| | |
|---|---|
| **La direction** | la sobriété de l'[encre sur parchemin](../etudes/references-ui/boards/classique/board-classique-dessin.png), qui évoque à la fois les échecs et l'heroic fantasy |
| **Ce qui lui manque** | de la couleur |
| **Le but** | un premier plateau jouable et satisfaisant à regarder, et **une charte graphique cohérente sur toute l'interface** |
| **Ce qu'on ne fait pas** | une interface aussi complexe que celle de Hearthstone, ni de la 3D partout |
| **Envisagé** | appliquer cette sobriété à toute l'interface : *« y compris notre / nos boards autour de cette sobriété, le deck builder, les pages des cartes. J'y trouve une grande élégance »* |

Hearthstone reste la référence pour **les comportements**, pas pour l'habillage.

## La maquette — faite par l'utilisateur, avant les composants *(décidé le 2026-12-07)*

> *« Je proposerai un design de l'ui que tu devras suivre pour ne pas faire une UI selon tes besoins, tes "désirs" ou caprices du moment. Je réaliserai le design avant, il faut donc inclure dans l'epic le fait que je vais maquetter l'ui et que tu vas t'en inspirer pour créer ensuite les composants que tu vas agencer ensuite toi même selon ton organisation »*

| Qui | Fait quoi |
|---|---|
| **L'utilisateur** | maquette l'interface **avant** qu'on la code |
| **Claude** | suit la maquette, crée les composants, et les agence dans le code selon sa propre organisation |

**La règle.** Aucun composant d'écran n'est codé sans sa maquette. Ce que la maquette ne montre pas se **demande**, il ne s'invente pas.

**Ce que le joueur doit voir et pouvoir faire est écrit dans [`Docs/interface-attendus.md`](../../Docs/interface-attendus.md)** : la maquette part de là. Ce qui reste à préciser est noté sous chaque story.

**La maquette et les références visuelles portent sur l'écran où les deux joueurs s'affrontent** *(2026-12-07)* :

> *« il est évident que la collection de cartes sera une page web au départ qu'on pourra améliorer par la suite, c'est vraiment pas une priorité, on parle ici de l'UI lorsque les joueurs s'affrontent pas autre chose »*

Le constructeur de deck *(story 5.7)* sera au départ **une simple page web**, qu'on améliorera plus tard.

**Ce qu'il faudra maquetter**, dans l'ordre où le code en aura besoin :

1. la disposition de l'écran de partie : où vont le plateau, les deux mains, les informations, les boutons ;
2. une carte : en main, et en grand ;
3. la main et la pioche ;
4. les informations des joueurs : à qui le tour, cristaux, activations ;
5. les boutons, les messages de refus, la fin de partie ;
6. les deux questions du début de tour : la couleur, le Chambellan ;
7. le déploiement.

## Les références visuelles *(décidé le 2026-12-07)*

> *« je veux que tu t'inspires surtout en fait de hearthstone niveau UI c'est tres bien pensé, j'aimerais qu'on s'en inspire »*

À propos de Duelyst et du plateau :

> *« non c'est une référence pour l'ui et éventuellement pour le plateau mais pas une UI de référence pour le board, je voudrais pour le plateau s'inspirer du dossier boards que j'ai rajouté dans @references-ui mais pour l'instant je ne vise rien de plus précis que les images que j'ai rajoutées là dedans qui purront servir de référence »*

| Pour | La référence |
|---|---|
| **L'interface** | **Hearthstone d'abord** |
| **L'interface**, en plus *(et éventuellement pour le plateau)* | **Duelyst** : [ma main et une carte survolée](../etudes/references-ui/duelyst-1-ma-main-carte-survolee.png) · [le tour de l'adversaire](../etudes/references-ui/duelyst-2-tour-de-l-adversaire.png) |
| **Le plateau** | les images du dossier [boards](../etudes/references-ui/boards/) : classique, cyberpunk, divers, inspiration Blizzard |

Les images de plateau servent de référence, **sans viser rien de plus précis** pour l'instant. Elles ne changent aucune règle : notre plateau reste un carré de 8 × 8.

La maquette reste celle de l'utilisateur. Ces références l'inspirent, elles ne la remplacent pas.

### Les deux études

| Étude | Les points à préciser, story par story |
|---|---|
| [l'interface de Hearthstone](../etudes/etude-interface-hearthstone.md) | son **§6** |
| [l'interface de Duelyst](../etudes/etude-interface-duelyst.md) | son **§6** |

Ces points se précisent **au moment d'aborder la story** : on relit les deux §6 en écrivant chacune.

## Les stories à étudier

> **Renumérotées le 2026-12-07 dans l'ordre de construction** : chaque story ne s'appuie que sur celles d'avant. La table de correspondance avec les anciens numéros est en bas de cette liste.

### A. Les fondations

- **5.1 — La partie vue par un camp.** Un objet, pas du texte : main et pioche de l'adversaire cachées, objets invisibles retirés. C'est ce que l'interface affiche, puis la base de la `StateView`. Du moteur pur.
- **5.2 — Étude Colyseus. ✅ ÉCRITE le 2026-12-13** : [`etude-colyseus.md`](../etudes/etude-colyseus.md), et le dessin de ce qui circule dans [`Docs/architecture/a-match-over-the-network.md`](../../Docs/architecture/a-match-over-the-network.md). **La question était : recopier l'état du moteur dans un `Schema`, ou faire descendre ses événements ?** *(`Docs/colyseus/README.md` §9 ; le penchant écrit était les événements)*. **Réponse : ni l'un ni l'autre — le `Schema` porte ce que l'ÉCRAN DESSINE**, donc le contrat du plateau de la story 5.13, et les événements descendent quand même pour ce qui ne dure pas. Ce qu'elle change ailleurs : le client est `@colyseus/sdk` et non `colyseus.js` · la **5.13** décide la forme du `Schema` · la **5.22** ajoute `apps/server`, ses deux motifs dans `vitest.config.ts` et `typecheck:server` dans `verify` · la **5.25** écrit la reprise elle-même, que Colyseus ne fournit pas. **Deux décisions de l'utilisateur, le 2026-12-13** : la salle **tourne en local**, on ne choisit pas d'hébergeur *(« pour l'instant on se fout de savoir ou on va héberger colyseus, on va fle faire tourner en local »)*, et **le joueur attend la fin de l'animation** avant de pouvoir jouer *(« Attendre qu'elle finisse. »)*.
- **Les comptes** : les stories **7.1 à 7.3** de l'[Epic 7](./EPIC-07-comptes.md). Sans compte, le navigateur ne peut ni lire les cartes ni enregistrer un deck.
- **5.3 — L'internationalisation de l'application.** **Demandée le 2026-10-28** : *« dans tout le jeu il faut de l'internationalisation »*. Elle charge les langues des cartes *(story 4.1.6)* telles quelles. Elle vient avant les composants pour qu'aucun texte ne soit écrit en dur.
- **5.4 — Les cartes dans le navigateur.** Lues dans la base avec la session du joueur, par Legend State.

### B. L'interface — sans plateau et sans serveur

Elle se construit sur une **partie préparée à l'avance**, donnée à `game$`. C'est un atelier de développement, **pas un mode de jeu**. À la place du plateau, un cadre vide : aucun plateau provisoire à jeter.

- **5.5 — La page d'atelier et la disposition.** Les zones de l'écran, vides, comme sur la maquette, et la partie préparée qui les alimente.
  - *À préciser quand on abordera la story* : ordinateur seulement, ou téléphone aussi.
- **5.6 — La carte.** Un seul composant, avec le texte de `packages/card-text`. La main et le constructeur de deck s'en servent.
- **5.7 — Le constructeur de deck.** Une simple page web au départ. Choisir sa classe, ses cartes, enregistrer. La table des decks avec ses droits, puis l'écran. Voir « Le deck », plus bas.
  - *À préciser quand on abordera la story* : plusieurs decks par joueur, avec un nom.
- **5.8 — La main et la pioche.** Sa main, le nombre de cartes qui restent, la main cachée de l'adversaire.
  - *À préciser quand on abordera la story* : la main montre-t-elle des cartes entières, comme Hearthstone, ou des ronds avec la figurine et le prix, comme Duelyst *(captures dans « Les références visuelles »)*.
- **5.9 — Les informations des joueurs.** À qui le tour, les cristaux et leurs couleurs, les activations, la classe.
  - *À préciser quand on abordera la story* : voit-on le nombre de cartes de l'adversaire et ses cristaux · réserve-t-on la place d'une pendule *(le PRD §4.4 chronomètre toute partie, le §13 exclut l'horloge de la première version)*.
- **5.10 — Les boutons et les messages.** Finir son tour, abandonner, et pourquoi un coup est refusé.
  - *À préciser quand on abordera la story* : un historique des coups à l'écran.
- **5.11 — La fin de partie.** Qui a gagné, et pourquoi.
- **5.12 — Les deux pauses du tour.** La couleur à consacrer et la question du Chambellan : rien d'autre ne passe tant que le joueur n'a pas répondu.

### C. Le plateau

**Les figurines en 2D ou en 3D : ce n'est pas décidé** *(2026-12-07)* : *« rien n'est décidé si on met en place des figurines en 3D ou en 2D, peut-être qu'on fera tout en 3D, on verra »*.

L'étude Babylon.js **est écrite** : [`etude-babylon-js.md`](../etudes/etude-babylon-js.md), 2026-12-02. **Si les figurines sont en 2D**, elle recommande de dessiner chacune comme un **panneau plat debout, tourné vers la caméra**, et non avec l'outil `Sprite` de Babylon, qui ne reste pas debout quand la caméra est inclinée. Elle laisse **quatre choix ouverts** sur la caméra et le clic, à trancher avant la 5.14.

- **5.13 — Le contrat du plateau.** Ce qu'il reçoit *(unités, cases permises, surlignages, échec, dernier coup)* et ce qu'il renvoie *(une case cliquée)*.
- **5.14 — La scène Babylon.** Les 64 cases, la caméra, la lumière, les figurines d'essai.
  - *À préciser quand on abordera la story* : figurines en 2D ou en 3D · chaque joueur voit-il son camp en bas.
- **5.15 — Ce qui est posé sur le plateau.** Les terrains, les forteresses, les objets de case, l'armure, la direction d'un tireur, le héros.
- **5.16 — Les cases permises.** Une fonction du moteur qui rend, pour une pièce choisie, chaque case où elle peut aller avec l'action que le clic produit. Aujourd'hui il faudrait rejouer `play()` sur 64 cases.
- **5.17 — Le clic.** Sélectionner, allumer, jouer le coup, voir le résultat.
- **5.18 — L'affichage des menaces.** Les cases contrôlées autour du héros, les rayons d'une unité au survol, l'échec, l'acculé.
  - *À préciser quand on abordera la story* : comment montrer un héros acculé.
- **5.19 — Les gestes qui ne sont pas « une pièce vers une case ».** Tourner un tireur, placer les Escortes, déclencher le pouvoir d'une pièce posée.
  - *À préciser quand on abordera la story* : comment déclencher « tourner » et « le pouvoir d'une pièce » avec la règle « un clic, pas de mode ».
- **5.20 — Jouer une carte.** La choisir dans la main, la payer, puis cliquer ses cases une par une.
- **5.21 — Le déploiement.** Chaque joueur compose son armée sur **son** écran : budget de cristaux gris, cases du camp, main de départ, mulligan.

### D. Le serveur

- **5.22 — La salle de partie.** `apps/server`, une `Room` à deux joueurs qui héberge le moteur : intentions montantes, événements descendants, refus renvoyés. La salle vérifie le compte à l'entrée *(story 7.4)*. Elle attend les deux déploiements, puis appelle `setup()` une fois.
- **5.23 — L'enregistrement de la partie.** La salle écrit chaque coup en base **dès qu'il est joué** *(une écriture par coup, pas par fin de tour : un serveur qui tombe ne perd rien)*, avec la clé de service. Reprend la 4.2.
- **5.24 — Se connecter à une partie.** Créer ou rejoindre une salle, choisir son deck, inviter un ami par identifiant *(`joinById`)*, `game$` alimenté par Colyseus à la place de la partie préparée. **Chaque joueur a un compte, aucune session anonyme** — décidé le 2026-12-07 : *« oui aucune session anonyme autorisée »* (ceci remplace la décision du 2026-12-01). Pour la première version : *« je veux pouvoir faire des parties de test entre moi et un autre joueur que je vais inviter »*. La page `/game` demande un compte : elle n'est **pas** ajoutée aux chemins ouverts du proxy.
- **5.25 — Les parties en cours survivent au serveur.** La reconnexion d'un joueur, le redémarrage du serveur. Reprend la story non numérotée *« les parties en cours survivent au serveur »*.

  > #### ⚠️ Un redémarrage prévu n'est pas le sujet — tranché le 2026-12-07
  >
  > *Les mots de l'utilisateur, à qui on demandait si le serveur serait redémarrable en production :*
  >
  > > *« non si on redémarre le serveur, on préviendra les utilisateurs avant, il faut pas être con !!!! reprendre une partie parceque un user a été déconnecté ou parceque le serveur a rebooté pour une raison ou une autre demande alors une véritable story à elle seule et ça devrait être consigné qque part »*
  >
  > **La règle que ça pose.** Un redémarrage **décidé** ne demande aucune technique : on prévient les joueurs avant, et on attend. Ce qui demande du travail, et **c'est cette story**, ce sont les deux cas qu'on ne choisit pas :
  >
  > | Ce qui arrive | Ce qu'il faut |
  > |---|---|
  > | **un joueur perd le réseau** | une fenêtre pour revenir — `allowReconnection`, déjà listé au §10 de [`Docs/colyseus/README.md`](../../Docs/colyseus/README.md) |
  > | **le serveur tombe sans qu'on l'ait voulu** | retrouver la partie et la reprendre. `allowReconnection` **n'y suffit pas** : elle couvre la coupure d'un client, pas la mort du processus |
  >
  > **Ce qui est déjà en place pour ça** : chaque coup est écrit en base dès qu'il est joué *(5.6, reprise de la 4.2)*, donc la matière existe — `match_move`, et `packages/match-log` qui rejoue une partie et dit où elle a dérivé. **Ce qui manque est la reprise elle-même**, et [`Docs/colyseus/README.md` §10](../../Docs/colyseus/README.md) l'écrit comme à creuser : *« comment reprendre une partie après reconnexion »*.

- **5.26 — Le panneau de réglages.** Changer un chiffre en cours de partie pour voir l'effet. ⚠️ Le moteur vit sur le serveur : **à trancher** — un réglage de développement de la salle, ou une salle d'essai.

### Les anciens numéros

Des documents écrits avant le 2026-12-07 citent les anciens numéros.

| Ancien | Nouveau | Ancien | Nouveau |
|---|---|---|---|
| 5.1 étude Babylon | écrite | 5.11 la scène | 5.14 |
| 5.2 étude Colyseus | 5.2 | 5.12 le clic | 5.17 |
| 5.3 les cases permises | 5.16 | 5.13 les menaces | 5.18 |
| 5.4 la vue par un camp | 5.1 | 5.14 les deux pauses | 5.12 |
| 5.5 la salle | 5.22 | 5.15 les gestes spéciaux | 5.19 |
| 5.6 l'enregistrement | 5.23 | 5.16 la main et les cartes | 5.8 et 5.20 |
| 5.7 les parties survivent | 5.25 | 5.17 le déploiement | 5.21 |
| 5.8 se connecter | 5.24 | 5.18 les réglages | 5.26 |
| 5.9 les cartes au navigateur | 5.4 | 5.19 l'internationalisation | 5.3 |
| 5.10 le contrat du plateau | 5.13 | | |

## Le deck *(décidé le 2026-12-07)*

| Décision | Les mots de l'utilisateur |
|---|---|
| Il faut pouvoir créer son deck | *« Pour la pioche, il faudra bien un moyen pour qu'on puisse créer un deck avant »* |
| **Deux exemplaires au plus** d'une même carte | à la question *« Combien d'exemplaires d'une même carte ? »* : *« 2 »* |
| On fait avec les cartes qui existent | *« Pour l'instant on fait avec on verra par la suite »* |

**Pas de collection** : toutes les cartes sont disponibles à tous.

**Un deck incomplet est accepté** *(décidé le 2026-12-07)*. À la proposition *« le constructeur accepte un deck incomplet tant qu'il manque des cartes »*, l'utilisateur répond : *« oui verra par la suite, on rajoutera des cartes au fur et à mesure qu'on testera »*. Avec deux exemplaires, aucune classe n'atteint 30 aujourd'hui : le Mage et le Druide montent à 14, le Chasseur à 12.

Les deux chiffres, 30 et 2, vont dans les réglages, pas dans le code (ADR-04).

## L'ordre

```
A  les fondations ── B  l'interface ── C  le plateau ── D  le serveur
                        ▲
        la maquette ────┘   (chaque morceau avant son composant)
```

## Comment on sait que c'est fini

Deux personnes, **chacune sur son écran**, jouent trois parties d'affilée **et veulent en faire une quatrième** *([PRD §13](../../Docs/PRD.md))*. Et on peut changer un chiffre pendant une partie et voir l'effet.

## Ce qui vient après

- **[Epic 6 — Messagerie, notifications et recherche d'adversaire](./EPIC-06-messagerie-et-adversaires.md)** *(ouverte le 2026-12-07)*.
- **[Epic 7 — Les comptes](./EPIC-07-comptes.md)** : ses stories 7.1 à 7.3 sont dans les fondations de cette epic, la 7.4 accompagne la 5.22.
- **Epic 8 — La collection** *(pas encore ouverte)* : les cartes possédées, historique des parties, langue du joueur lue sur son compte.
- **Plus tard** : l'horloge, Redis pour plusieurs processus.
