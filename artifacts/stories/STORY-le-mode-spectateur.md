# STORY · Le mode spectateur

## Statut : 💭 **IDÉE** — écrite le 2026-12-09, **non numérotée**

*Pas de numéro, parce qu'on ne sait pas dans quelle epic elle ira. Elle a besoin du serveur Colyseus (Epic 5), des comptes (Epic 7), de la liste d'amis et de la partie classée (Epic 6). Rien n'est codé, et les décisions de la section « À trancher » ne sont pas prises.*

---

## D'où elle vient

L'utilisateur, le 2026-12-09 :

> *« ecrit moi une story sur un mode spectateur. L'idée est de pouvoir mettre en place un mode ou les joueurs peuvent se connecter à une partie pour l'observer (partie d'un ami, partie classée de n'importe qui) Les pspectateurs peuvent tchater entre eux, les joueurs ne voient pas le tchat mais seulement les spectateurs (un peu à la lichess en fait, on peut peut etre s'en inspirer) regarder du côté de duelyst s'il y a un mode spectateur. la story n'a pas besoin d'ere numérotée car je ne sais pas dans quel epic elle sera incluse »*

**Ce qui est demandé, en trois points :**

1. un joueur connecté peut **regarder une partie en cours** sans y jouer ;
2. il peut regarder **la partie d'un ami**, ou **une partie classée de n'importe qui** ;
3. les spectateurs **s'écrivent entre eux** dans un tchat que **les joueurs ne voient pas**.

---

## Ce que font Duelyst et Lichess

### Duelyst — lu dans le code (`inspiration/duelyst/`, licence CC0)

**Duelyst a un mode spectateur**, mais plus étroit que ce qu'on veut. Le seul de ses chemins d'entrée est celui d'un **ami** : on clique « Spectate » dans la liste d'amis.

| Ce que fait Duelyst | Où c'est écrit |
|---|---|
| **Seuls les amis regardent.** Le serveur refuse si le spectateur n'est pas dans la liste d'amis du joueur | `server/routes/api/me/spectate.coffee` |
| **Un joueur peut tout refuser** : réglage « Bloquer les spectateurs » (*« Do not allow friends to spectate your games »*) | `app/localization/locales/en/settings.json` · `spectate.coffee` |
| **Une autorisation de 30 secondes** : le serveur donne un jeton qui expire presque tout de suite, et la salle de jeu le vérifie à l'entrée | `spectate.coffee` · `server/game.coffee` `onGameSpectatorJoin` |
| **Dix spectateurs au plus** par partie | `server/game.coffee` |
| **Le spectateur ne voit jamais les decks**, pour qu'on ne puisse pas dire à un joueur ce qu'il va piocher (le code l'appelle *deck snipe*) | `app/common/utils/utils_game_session.coffee` `scrubGameSetupData` |
| **Un retard est prévu** : une copie de la partie, jouée avec 30 secondes de décalage. **Mais il est éteint** (`spectateIsDelayed: false`) | `server/game.coffee` l. 1082-1083 |
| **Le spectateur ne peut rien cliquer** : la barre du bas et les menus se cachent en mode spectateur | `app/ui/views/composite/game_bottom_bar.js` |
| **Les joueurs sont prévenus** : « X is now spectating », puis un œil et le nombre de spectateurs | `app/ui/views/layouts/game.js` l. 770-810 |
| **Pas de tchat de spectateurs.** Il n'y a pas de tchat libre pendant la partie, seulement des émotes | [`etude-interface-duelyst.md`](../etudes/etude-interface-duelyst.md) l. 195 |

**Ce qu'on prend** : le jeton de courte durée, le réglage pour tout refuser, l'avis aux joueurs, l'interface sans aucun bouton d'action.

⚠️ **Ce qu'on ne prend PLUS : la limite du nombre de spectateurs.** Elle était dans cette liste, et l'utilisateur l'a retirée le 2026-12-10 : *« Pourquoi? je vois pas pourquoi on militerait kle nombre de spectateurs »*. **Trois choses mesurées depuis :**

- **la limite de dix n'est pas une limite de coût, c'est une limite de PORTÉE.** Duelyst **et** Hearthstone l'ont choisie tous les deux — et les deux sont *amis seulement*. Dix suffit pour un cercle d'amis ; pour une partie classée ouverte à tous, le nombre n'a plus de sens ;
- **et ça contredirait ce qui est demandé** : regarder *« une partie classée de n'importe qui »*, c'est-à-dire précisément celle que beaucoup voudront voir. Le onzième arriverait et on lui fermerait la porte ;
- **ce qu'un spectateur coûte, mesuré dans la documentation de Colyseus** *(le 2026-12-10)* : **2 à 5 Ko de mémoire par connexion**, des patches qui ne portent **que ce qui a changé**, envoyés toutes les 50 ms par défaut, et trois limites à surveiller — processeur, mémoire, bande passante. ⚠️ **Et notre jeu est le cas favorable** : l'état ne change qu'**une fois par tour**, donc entre deux coups **il n'y a rien à envoyer**. Un jeu de tir envoie vingt positions par seconde à chaque client ; nous envoyons un coup toutes les trente secondes. **Aucun chiffre par spectateur n'est publié** : il se mesurera sur le vrai serveur.

**Donc s'il y a une limite un jour, c'est une soupape** — un plafond haut qui protège le serveur d'un cas extrême —, pas une règle du jeu qui décide qui a le droit de regarder. Et elle vit dans les réglages (ADR-04), jamais dans le code.
**Ce qu'on ne prend pas** : *amis seulement* (on veut aussi les parties classées de n'importe qui), et le retard éteint par défaut.

### Lichess — lu dans le code (`lila`, `lila-ws` et le front dans `lila/ui/`, licence AGPL : on lit, on ne copie rien)

*Première version de cette section : écrite d'après des messages du forum, **sans avoir ouvert le code**, alors qu'il est public. L'utilisateur l'a relevé le 2026-12-10 : « pourquoi tu n'es pas allé voir dans le code alors que tout est opensource? ». Elle est refaite d'après le code, **cloné dans `inspiration/lila` et `inspiration/lila-ws`** (versions du 2026-12-09 et du 2026-12-01).*

| Ce que fait Lichess | Où c'est écrit |
|---|---|
| **Deux tchats par partie, deux identifiants** : `<partie>` pour les joueurs, `<partie>/w` pour les spectateurs. Ce sont **deux conversations enregistrées séparément**, pas deux filtres sur une liste | `modules/round/src/main/Messenger.scala` (`chatWatcherId`, `gameWatcherId`) |
| **Un message de spectateur est marqué « spectateur » dès qu'il sort du serveur de jeu** : l'identifiant finit par `/w` | `modules/round/src/main/RoundSocket.scala` l. 221 |
| **Et c'est le serveur de connexions qui décide qui le reçoit**, pour chaque connexion : `msg.flags.watcher && state.player.isDefined` → le message est **jeté** pour un joueur. Le joueur ne le reçoit pas ; ce n'est pas son navigateur qui le cache | `lila-ws`, `src/main/scala/actor/RoundClientActor.scala` l. 54-57 |
| **Les joueurs n'ont le tchat des spectateurs qu'une fois la partie finie ou annulée** : tant qu'elle se joue, la page de chargement le refuse à quiconque joue dedans | `app/controllers/Round.scala` `getWatcherChat` : `game.finishedOrAborted \|\| !ctx.userId.exists(game.userIds.has)` |
| **La page du spectateur ne charge que son propre tchat**, celui des spectateurs. Celui des joueurs est chargé par l'autre page, celle d'un joueur | `Round.scala` : `getWatcherChat` côté spectateur, `getPlayerChat` côté joueur |
| **Un joueur peut écrire aux spectateurs** : un message qui commence par `/w` ou `/whisper` part dans le tchat des spectateurs | `Messenger.scala` `owner`, `whisperCommands` |
| **Dans une partie contre un inconnu, le joueur n'a que des phrases toutes faites** (« Good luck », « Well played »…) ; il écrit librement seulement contre un ami | `Messenger.scala` `owner(game, color, text)` : `game.sourceIs(_.Friend) \|\| presets.contains(text)` |
| **Un joueur peut empêcher quelqu'un de regarder, en le bloquant** : tant que la partie se joue, la page répond « introuvable » si l'un des deux joueurs a bloqué le visiteur | `Round.scala` `isBlockedByPlayer` → `relation.api.isBlockedByAny` |
| **Un spectateur peut être un visiteur sans compte** : le tchat lui est donné s'il est connecté ou si c'est un humain, pas un robot | `getWatcherChat` : `ctx.isAuth \|\| req.client.isHuman` |
| **La mise à l'écart d'un spectateur** (« timeout » d'un modérateur) vise le tchat `/w` seul | `RoundSocket.scala` l. 135 et 223 |

**Ce qu'on prend** : deux conversations distinctes, **et** le tri fait côté serveur, par connexion, au moment d'envoyer — c'est exactement la garantie qu'on veut. L'écran d'un spectateur sans aucun bouton. La possibilité d'écrire aux spectateurs, que je rangeais dans « pas maintenant » et qui n'est pas du tout une option bizarre.
**Ce qu'on ne prend pas** : le spectateur sans compte *(on a décidé « aucune session anonyme »)* ; les phrases toutes faites contre un inconnu, qui relèvent de la modération.

**Le JavaScript du navigateur, lu aussi** *(il manquait dans ma première lecture ; l'utilisateur l'a réclamé le 2026-12-10)* :

| Ce que fait le front | Où c'est écrit |
|---|---|
| **Le navigateur n'a aucun filtre.** Il ajoute à l'écran **toute ligne que le serveur lui envoie** : `onMessage` fait `lines.push(line)` et rien d'autre | `lila/ui/lib/src/chat/chatCtrl.ts` l. 142-150 |
| **Le tri est donc entièrement fait avant**, par deux drapeaux sur chaque événement de tchat : une ligne de joueur est marquée « réservée aux joueurs » (`owner = true`), une ligne de spectateur « réservée aux spectateurs » (`watcher = true`). Les deux sont **symétriques** : **un spectateur ne reçoit jamais le tchat des joueurs, et un joueur jamais celui des spectateurs**, en direct | `lila/modules/game/src/main/Event.scala` l. 240-250 · `lila-ws` `RoundClientActor.versionFor` |
| **Le même bouton « envoyer » sert aux deux** : le navigateur envoie un message `talk`, et **c'est le serveur qui regarde qui l'a envoyé** — un joueur écrit dans le tchat des joueurs, tout autre dans celui des spectateurs. Le navigateur ne choisit pas le destinataire | `lila-ws` `RoundClientActor.scala` l. 139-151 |
| **Un spectateur sans compte ne peut pas écrire** : `req.user.foreach` ne fait rien s'il n'y a pas de compte | même endroit |
| **La page d'un spectateur reçoit le seul tchat des spectateurs** ; le tchat des joueurs n'est chargé que pour un joueur | `Round.scala` `getWatcherChat` / `getPlayerChat` |

**Réponse à la question que je laissais ouverte :** non, un spectateur n'affiche pas le tchat des joueurs. Le serveur ne le lui envoie pas, sa page ne le charge pas, et le navigateur n'aurait aucun moyen de le deviner.

---

## ✅ Ce que l'utilisateur a tranché le 2026-12-10

> Cette section **renverse la recommandation n° 1 de la fin**, qui disait *« aucune main, jamais »*. Les décisions sont prises après avoir lu le code de Duelyst et de Lichess, **et le mode spectateur de Hearthstone**, que l'utilisateur a joué des années.

**Ses mots, dans l'ordre :**

> *« on voit le deck du joueur qu'on suit en fait il me semble »* — puis, après vérification : *« ok j'ai confondu donc impossibilité de voir les decks, possibilité de voir les mains »*

> *« mais dans hs en mode spectateur on voit seulement la main du joueur ami qui a accepté c'est ça? il faut donc faire la meme chose mais uniquement si l'invitation est lancée par le joeuru ou alors qu'il accepte qu'on regarde sa partie? »*

> *« ok pour les décisions dans ton tableau »*

**Et l'avertissement qu'il ajoute, à ne pas perdre :**

> *« pour le moment mais i ln'est pas du tout dit qu'on n'intègre pas un mode tournoi attention »*

### La règle, en une phrase

> **Voir ce qu'un joueur cache demande l'accord de CE joueur, et de lui seul.**

*(Formulée *« voir la main »* d'abord, élargie le 2026-12-10 : **sa main et ses objets de case cachés sont la même chose** — ce que ce joueur-là cache. Une seule règle, aucune exception à retenir.)*

| Ce que le spectateur voit | Ce qu'il faut | Pourquoi |
|---|---|---|
| **le plateau** — pièces, terrains, cristaux, **les nombres** de cartes en main et en pioche | **rien** : ouvert à tout joueur connecté, parties classées comprises | les deux joueurs le voient déjà, donc rien ne fuit |
| **la main d'un joueur** | **l'accord de ce joueur-là** : son réglage, ou son invitation | c'est le modèle de Hearthstone, et le consentement remplace le secret |
| **les deux mains** | l'accord **des deux** | Hearthstone le fait pour les commentateurs, les cartes de l'adversaire à l'envers |
| **la pioche** | ⛔ **jamais, pour personne** | voir plus bas — chez nous c'est voir l'avenir |
| **un objet de case caché** | **l'accord du joueur à qui il est** | ⚠️ **corrigé le 2026-12-10**, l'utilisateur : *« BEn non si l'accord des 2 on voit ce qu'il y a chez l'adversaire c'est logique »*. Un piège caché est **de la même nature qu'une main** : c'est ce que ce joueur-là cache, donc c'est à lui de le montrer. La première version disait *« jamais »* et en faisait une exception pour rien |

⚠️ **Et c'est symétrique, ce qui est le point important** : si tu regardes la partie de ton ami contre un inconnu, tu vois la main de **ton ami** et **pas** celle de l'inconnu. L'inconnu n'a rien consenti, et il n'a pas besoin de savoir que tu es là pour être protégé.

### ⚠️ La pioche ne se montre jamais, et ce n'est pas propre à ce jeu

**Montrer une pioche, c'est montrer l'avenir** — pas seulement ce que l'adversaire tient, mais ce qu'il va tirer aux prochains tours. **C'est vrai de tout jeu de cartes** : une pioche est mélangée une fois, et son ordre est fixé dès ce moment-là.

C'est pour ça que **Hearthstone ne montre que le nombre de cartes qui restent**, jamais leur contenu, et que **Duelyst efface le deck** avant d'envoyer l'état à un spectateur — son code appelle ça *« deck snipe »*.

⚠️ **Une version de ce paragraphe a écrit que c'était « plus grave chez nous », parce que notre pioche est gardée dans l'ordre où elle sera piochée** *(glossaire, `Held`)*. **C'est faux, et l'utilisateur l'a relevé le 2026-12-10** : *« Chez nous c'est plus grave? qu'est ce uqe tu racontes? c'est la meme chose??? une piochje st une pioche »*. **Chez eux aussi l'ordre est fixé** ; ce que notre glossaire décrit est la règle commune, pas une particularité.

### ✅ Aucun retard — et ce que ça rouvrirait

**Décidé : pas de retard, et rien à régler.** Trois raisons, dans l'ordre de poids :

1. **Personne ne pourrait le régler sur une partie publique.** Sur la partie d'un ami il n'y a rien à régler : le joueur a **choisi** qui regarde. Sur une partie classée entre inconnus, il n'y a **personne à qui demander** — un retard réglé par un joueur imposerait son choix aux autres, et un retard réglé par le jeu n'est plus un réglage, c'est une constante.
2. **Duelyst l'a écrit, puis éteint** — `spectateIsDelayed: false`.
3. **Hearthstone n'en a aucun dans le jeu**, et le consentement y tient le rôle que le retard tiendrait.

⚠️ **Et une erreur à ne pas refaire, relevée par l'utilisateur** : un article de 2018 jugeait les quinze minutes de retard des diffusions de tournoi *« trop courtes »*, et je l'avais cité comme si ça valait pour une partie. **C'est faux** — ses mots : *« une partie sur HS dure rarement plus de 15 minutes ????!! »*. L'article parlait d'un **match au meilleur des cinq** : ce qui se vole d'une partie sert pour les suivantes, et c'est le **match** qui dure plus longtemps que le retard. **Un retard plus long qu'une partie la rend simplement inintéressante : quand la diffusion commence, c'est fini.**

⚠️ **Donc la question du retard se rouvre avec un mode tournoi**, et seulement là — l'utilisateur prévient qu'il n'est pas écarté. **À ce moment-là, la question n'est plus « un spectateur triche-t-il ? » mais « peut-il renseigner un joueur pour la partie SUIVANTE du même match ? »**, et la réponse de tous les jeux de cartes est un retard sur la **diffusion**, hors du jeu.

---

## Le problème central : ce que le spectateur voit

C'est la seule vraie difficulté de la story. Aux échecs, tout se voit, donc Lichess n'a pas ce problème. **Ici une partie a trois choses cachées** : la main et la pioche de chaque camp (PRD §3, « l'information cachée est la main et la pioche »), et **les objets de case cachés** (un piège posé que l'autre camp ne voit pas, §3.1).

**Le risque est précis.** Un spectateur est souvent l'ami d'un des deux joueurs. S'il voit la main du joueur A et qu'il le dit à B par un autre canal, **B triche sans le savoir** — et le tchat « privé » des spectateurs ne change rien à ça : il suffit d'un message ailleurs.

**Donc le spectateur ne voit que ce que voit un tiers qui regarde la table de loin.**

| Ce qu'on regarde | Un joueur | **Un spectateur** |
|---|---|---|
| le plateau, les pièces, les terrains | tout | **tout** |
| la main de son camp | oui | ⚠️ **le nombre de cartes par défaut** — et **son contenu si CE joueur l'a permis** *(tranché le 2026-12-10)* |
| la main de l'autre camp | non | ⚠️ **le nombre** — et son contenu **seulement si cet autre joueur l'a permis aussi** |
| la pioche | non | **non — seulement le nombre, jamais le contenu, pour personne**. Elle est gardée **dans l'ordre où elle sera piochée** : la montrer, c'est montrer l'avenir |
| un objet de case caché de son camp | oui | ⚠️ **non par défaut** — et **oui si CE joueur l'a permis** *(corrigé le 2026-12-10)* |
| un objet de case caché de l'autre camp | non | ⚠️ **non** — et **oui seulement si cet autre joueur l'a permis aussi** |
| un objet de case qui vient de servir | oui | oui, **une fois qu'il a servi** (il est alors sur le plateau pour tout le monde) |
| les coups joués, les refus, les événements publics | oui | oui |
| le tchat des joueurs | oui | **non** |
| le tchat des spectateurs | **non** | oui |

**Pourquoi ça supprime le besoin d'un retard.** Tout ce que le spectateur voit **sans l'accord de personne**, les deux joueurs le voient déjà. Il ne peut donc rien leur apprendre de neuf, même en direct.

⚠️ **Et quand un joueur DONNE son accord** *(tranché le 2026-12-10)*, le retard ne revient pas non plus — pour une autre raison : **c'est lui qui a choisi qui regarde sa main.** S'il se croit renseigné contre lui, il retire son accord ou retire l'ami. Le consentement remplace le secret, et c'est exactement ce que fait Hearthstone. **Duelyst, lui, avait prévu un retard parce que ses spectateurs voyaient une main — et il l'a éteint.** *Il reste que quelqu'un peut **conseiller** un joueur — comme aux échecs, c'est un risque qu'on ne supprime pas, on le limite par la modération (Epic 6, story 6.9).*

### ⚠️ Le piège qui existe déjà dans le code

`renderPosition(board, seenBy?)` — `packages/engine/src/board/notation.ts` l. 309 — **montre tout quand `seenBy` est absent**, objets cachés compris (l. 323 : on ne cache qu'`if (… seenBy !== undefined && …)`). C'est voulu : le journal d'une partie garde la vérité entière, sinon elle ne se rejoue plus *(glossaire, « une position lue depuis un camp »)*.

**Donc « un spectateur = aucun camp » est la pire façon de l'écrire** : un spectateur recevrait la vérité entière, et la fuite serait invisible. Il faut **un point de vue nommé** — le glossaire l'appellera `spectator` — qui n'est ni un camp ni « absent », et que la vue par un camp (story 5.1 de l'[Epic 5](../epics/EPIC-05-ecran-de-jeu.md)) sait construire. **La story 5.1 doit donc être écrite en sachant qu'un troisième point de vue existe.**

---

## Le tchat des spectateurs

| Règle | Détail |
|---|---|
| **Qui lit, qui écrit** | uniquement les spectateurs de **cette** partie |
| **Les joueurs** | **ne reçoivent jamais** un message de spectateur — pas « ne l'affichent pas » : le serveur ne le leur envoie pas |
| **Ce que les spectateurs lisent du tchat des joueurs** | **rien.** Les joueurs peuvent se parler librement *(décision de l'Epic 6)* ; ce qu'ils s'écrivent ne regarde pas les spectateurs |
| **Qui est dans la liste** | le nombre de spectateurs est donné aux joueurs, **pas leurs pseudos** *(à confirmer, voir plus bas)* |
| **Longueur et débit** | les mêmes limites que le tchat des joueurs *(story 6.9)* |

**Où il vit.** Le serveur de la partie envoie chaque message **aux seuls clients qui sont spectateurs** (`client.send`, un par un). Une liste de destinataires est tenue par le serveur : **c'est le seul endroit où la règle « les joueurs ne voient pas » peut être garantie**, parce que ce que le navigateur d'un joueur ne reçoit pas, il ne peut pas l'afficher, même avec une extension.

---

## Qui peut regarder quoi

| La partie | Qui peut la regarder | Ce qu'il faut |
|---|---|---|
| **la partie d'un ami** | ses amis | la liste d'amis *(story 6.6)* · **un réglage « ne pas être regardé »**, à la façon de Duelyst |
| **une partie classée** | **tout joueur connecté**, ami ou non | la partie classée *(story 6.8)* · une **liste des parties classées en cours** pour la trouver |
| **un défi personnel entre deux joueurs** | à trancher | voir plus bas |

**Dans tous les cas, un compte** : aucune session anonyme *(décidé le 2026-12-07 : « oui aucune session anonyme autorisée »)*. Quelqu'un qui n'est pas connecté ne regarde rien.

---

## Où elle s'insère

```
joueur A ─┐                      ┌─ la salle de la partie (le moteur, l'autorité)
          ├── intentions ───────►│
joueur B ─┘                      │── événements + sa vue ──► A, B   (chacun sa main)
                                 │── événements + vue publique ──► spectateurs
spectateur ── « je regarde » ───►│── tchat ──► spectateurs seulement
```

- **Le spectateur entre dans la salle de la partie**, avec un rôle `spectator`. Il n'envoie **aucune intention de jeu** : la salle refuse tout ce qui n'est pas un message de tchat. C'est ce qui rend un mode spectateur sûr — **la porte est côté serveur**, jamais côté écran.
- **`maxClients = 2` ne suffit plus** : la limite de joueurs et celle de spectateurs sont deux nombres, dans les réglages (ADR-04) — pas dans le code.
- **L'entrée se vérifie** avec `onAuth` *(story 7.4)* : le compte, puis le droit de regarder cette partie-là (ami, ou partie classée).
- **Un spectateur qui arrive en retard** reçoit la vue publique d'**un seul coup**, puis les événements : il n'a pas besoin de rejouer la partie.
- **Ce que le spectateur affiche** est **le même écran de partie** que celui d'un joueur, sans main, sans boutons d'action, avec le tchat à la place. Il ne demande ni composant ni règle d'affichage de plus *(story 5.5 et suivantes)*.
- **Alternative écartée pour l'instant** : une deuxième salle par partie, réservée aux spectateurs, qui recevrait les événements publics. Elle sépare mieux les deux mondes mais double ce que le serveur doit synchroniser, et les deux se désaccorderaient un jour. À comparer avec la première dans l'étude de Colyseus *(story 5.2)*.

---

## À trancher — l'utilisateur décide

| | Question | Ma recommandation |
|---|---|---|
| ~~1~~ | ✅ **TRANCHÉE le 2026-12-10 : OUI, avec l'accord du joueur, et de lui seul.** Ma recommandation disait *« Non, en direct »* : **elle est renversée.** Le modèle est celui de Hearthstone — un spectateur voit la main du joueur qu'il suit **parce que ce joueur l'a permis**, par un réglage ou une invitation ; les deux mains s'il a l'accord des deux. **Et c'est symétrique** : la main d'un joueur qui n'a rien consenti ne se montre jamais. Voir la section « ✅ Ce que l'utilisateur a tranché le 2026-12-10 » | — |
| 2 | **Que voit-on quand la partie est finie ?** | Les spectateurs restent dans la salle quelques instants et le tchat reste ouvert. Les mains et les objets cachés se révèlent à tous **seulement quand la partie est terminée** *(rien n'est plus à protéger)*. **Lichess fait pareil pour le tchat** : les joueurs lisent le tchat des spectateurs une fois la partie finie. À décider : les joueurs doivent-ils pouvoir le lire à ce moment-là ? *(Tu as dit « les joueurs ne voient pas le tchat » — je prends ça pour « pendant la partie » tant que tu n'as pas dit le contraire.)* |
| 3 | **Peut-on regarder un défi personnel entre deux inconnus ?** | **Non** : seule une partie **classée** est publique, et seules les parties d'un ami se regardent par amitié. Un défi entre A et B ne se regarde que si l'un d'eux est ton ami |
| 4 | **Un joueur peut-il refuser d'être regardé ?** | Dans une partie d'ami : **oui**, un réglage. Dans une partie classée : **non**, sauf **bloquer un joueur précis** — c'est ce que fait Lichess (`isBlockedByPlayer` : un joueur qui en bloque un autre ne se fait pas regarder par lui). Ça suppose une liste de joueurs bloqués, que l'Epic 6 (story 6.9) pose peut-être |
| 5 | **Les joueurs voient-ils qui les regarde ?** | Le **nombre**, comme Duelyst (l'œil et un chiffre). Pas les pseudos — un joueur qui voit « Marc nous regarde » joue pour Marc. *(Duelyst dit les pseudos : « X is now spectating »)* |
| ~~6~~ | ✅ **TRANCHÉE le 2026-12-10 : aucune limite reprise de personne.** Ses mots : *« je vois pas pourquoi on militerait kle nombre de spectateurs »*. Les dix de Duelyst **et** de Hearthstone sont une limite de **portée**, pas de coût : les deux sont *amis seulement*. S'il y a un plafond un jour, c'est une **soupape mesurée sur le vrai serveur**, dans les réglages (ADR-04). Mesuré chez Colyseus : **2 à 5 Ko par connexion**, et **rien à envoyer entre deux coups** — notre état ne change qu'une fois par tour | — |
| 7 | **Le tchat des spectateurs est-il enregistré ?** | Lichess l'enregistre (c'est une conversation à part, `<partie>/w`, gardée comme celle des joueurs). Je recommande de **ne pas** l'enregistrer : il disparaît avec la partie. **Mais** un bouton « signaler » (story 6.9) **copie les dernières lignes** dans le signalement : sans ça, la modération ne voit rien |
| 8 | **Un joueur peut-il parler aux spectateurs** (comme `/w` à Lichess, où c'est une vraie fonction) ? | **Non** en première version, pour ne pas ouvrir de canal du joueur vers la foule d'une partie classée. Le serveur saura le faire : c'est un message de joueur envoyé aux spectateurs |
| 9 | **La liste des parties classées en cours** : tout, ou seulement les plus regardées / les mieux classées ? | Les mieux classées d'abord, c'est ce qui donne envie de regarder |
| ~~10~~ | ✅ **TRANCHÉE le 2026-12-10 : aucun retard, et rien à régler.** Personne ne pourrait le régler sur une partie publique ; Duelyst l'a écrit puis éteint ; Hearthstone n'en a aucun dans le jeu. ⚠️ **Se rouvre avec un mode tournoi**, que l'utilisateur n'écarte pas — et la question y devient *« peut-il renseigner un joueur pour la partie SUIVANTE du même match ? »*, à quoi tous les jeux de cartes répondent par un retard sur la **diffusion**, hors du jeu | — |

---

## Ce qu'il faut écrire

1. **Le point de vue `spectator`** dans le moteur : une vue sans main, sans pioche, sans objet caché, avec les nombres de cartes. **C'est la seule règle neuve, et c'est du moteur pur.** *(Elle se tient avec la 5.1 — une même fonction, trois points de vue.)*
2. **Le rôle de spectateur dans la salle** : entrée, liste des spectateurs, limite, sortie ; refus de toute intention de jeu.
3. **Le droit de regarder** : ami / partie classée / réglage « ne pas être regardé ».
4. **Le tchat des spectateurs** : envoi aux seuls spectateurs, limites, signalement.
5. **L'écran du spectateur** : l'écran de partie sans main ni boutons ; l'avis « N spectateurs » côté joueurs.
6. **La liste des parties à regarder** : celles des amis, et les classées en cours.

---

## Les pièges

- **`seenBy` absent = la vérité entière** *(plus haut)*. Un spectateur ne passe jamais par là.
- **Une fuite par un événement.** La vue d'un spectateur est sûre, mais **le flot d'événements** qui descend peut porter ce que la vue cache : « le Chasseur a posé un piège en b3 » **dit** l'objet caché. Chaque événement doit être **lu depuis un point de vue**, comme la position. C'est le cas qui a déjà fait écrire `Item.hidden` — *« la seule exception à "tout ce qui est sur le plateau est vu" »* — et il faut vérifier chaque événement que la 4.x a ajouté depuis.
- **Une fuite par les nombres.** « Le joueur A a 3 cartes » est public. « Le joueur A a 3 cartes **vertes** » ne l'est pas.
- **Le tchat des joueurs et celui des spectateurs sont deux conversations, et le tri se fait sur le serveur, destinataire par destinataire.** C'est ce que fait Lichess (`lila-ws`, `RoundClientActor.versionFor`). Un seul flot avec un filtre dans le navigateur montrerait le tchat des spectateurs à qui ouvre les outils du navigateur.
- **Un spectateur qui reste connecté après la fin** garde une place dans la salle : elle ne doit pas empêcher la salle de se fermer.
- **Un spectateur qui coupe sa connexion** n'est pas une partie perdue : la reconnexion des joueurs *(story 5.25)* est une affaire de joueurs. Un spectateur qui revient **recommence** par la vue d'un seul coup.

---

## Les tests attendus

> Chaque ligne nomme **ce qui s'en aperçoit** : un test, jamais « mesuré ».

| Ce qu'on prouve | Comment |
|---|---|
| **la vue d'un spectateur ne contient ni main, ni pioche, ni objet caché** | une position avec une main des deux côtés et un objet `/hidden` de chaque camp ; on lit la vue `spectator` et on cherche chaque identifiant de carte et chaque case cachée. **Cas témoin** : la même position vue depuis un camp doit montrer sa propre main et son propre objet |
| **aucun événement n'en dit plus que la vue** | on joue une partie entière du §11 du PRD, on garde les événements que reçoit un spectateur, et on vérifie qu'**aucun** ne porte un identifiant de carte de la main ni la case d'un objet avant qu'il serve |
| **un spectateur ne peut rien jouer** | dans la salle, il envoie chaque intention de jeu possible — `play`, `endTurn`, `resign`, `timeout` — et la partie ne change pas ; **cas témoin** : un joueur qui envoie la même intention la change |
| **les joueurs ne reçoivent jamais le tchat des spectateurs** | trois clients — deux joueurs, un spectateur ; le spectateur écrit ; la salle n'envoie rien aux joueurs. **Casser la ligne qui choisit les destinataires** et relever que ce test, **lui seul**, échoue |
| **les spectateurs ne reçoivent pas le tchat des joueurs** | l'inverse |
| **le droit de regarder** | un ami regarde une partie d'ami · un inconnu est refusé · n'importe qui regarde une partie classée · un ami refusé par le réglage est refusé |
| **la limite de spectateurs** | le n-ième + 1 est refusé, avec une phrase |
| **un spectateur qui arrive au milieu reçoit la même vue que celui qui était là depuis le début** | deux spectateurs, l'un entre au coup 1, l'autre au coup 20 ; leurs vues au coup 20 sont égales |
| **sans compte, rien** | une connexion sans jeton valide est refusée avant d'entrer dans la salle |
| **une partie du PRD qui se regarde** | **PRD §11** — la partie `mate-in-nine` (54 coups, du déploiement au mat) se joue avec un spectateur dans la salle, et ce qu'il a vu à chaque coup est comparé à ce que le §11 raconte du plateau |

> ⚠️ Le titre d'un test qui rejoue le §11 porte son numéro de section *(règle de [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md))*.

---

## Ce que ça touche dans le dépôt

- **Le glossaire** (`.claude/rules/language.md`) : *spectateur* → `spectator`, le point de vue, la salle des spectateurs, le tchat — **dans le même commit**.
- **[`etude-interface-duelyst.md`](../etudes/etude-interface-duelyst.md) l. 358** dit *« L'avis aux spectateurs : IGNORER — nous n'avons pas de spectateurs »* : à corriger quand la story est validée.
- **Le PRD** : une section sur ce que voit un spectateur, **avec les mots de l'utilisateur** et leur date, une fois les neuf questions tranchées.
- **`Docs/moteur/reference.md`** : le point de vue, s'il ajoute un mot au moteur *(la règle [`doc-du-moteur.md`](../../.claude/rules/doc-du-moteur.md) s'applique)*.
- **L'Epic 5** (la 5.1 et la 5.22) et **l'Epic 6** (6.9) citent cette story une fois qu'elle a un numéro.

---

## Ce qui n'y est pas

- **Voir une main.** Ni celle d'un joueur, ni les deux. Voir la section « À trancher », question 1.
- **Un retard de diffusion.** Inutile tant que le spectateur ne voit que le public ; à revoir si une main se montre un jour.
- **Rejouer une partie finie**, pas à pas, depuis une page d'historique : c'est l'Epic 8.
- **Les messages d'un joueur aux spectateurs**, le « `/w` » de Lichess *(question 8)*.
- **La modération elle-même** (couper la parole, bloquer, signaler) : c'est la story 6.9, que celle-ci appelle.
- **Une retransmission en vidéo**, les parties « à la une », les tournois.
- **L'intelligence artificielle** et le solo.

---

## Comment on saura qu'elle est finie

**Trois joueurs, chacun sur son écran** : deux jouent une partie classée du premier coup au mat, le troisième la regarde depuis la liste des parties en cours, **sans jamais voir une main ni un piège**, et écrit à un quatrième spectateur qui lit le message. **Aucun des deux joueurs ne le voit.** Puis le troisième se reconnecte au milieu d'une autre partie et retrouve la même vue.
