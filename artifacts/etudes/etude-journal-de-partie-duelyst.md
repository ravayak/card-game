# Étude d'OpenDuelyst — comment on retrouvait tout ce qu'une partie avait produit

> Retour d'étude demandé le 2026-10-27. Source : `inspiration/duelyst` (OpenDuelyst), lu dans l'état du dépôt cloné. Coup d'œil comparatif sur `inspiration/SabberStone` et `inspiration/fireplace`.
> Conventions : **PRENDRE** = idée ou code à transposer · **LIRE** = architecture à imiter, code à ne pas copier · **IGNORER** = hors sujet chez nous, avec la raison.

**Point de licence, d'abord.** OpenDuelyst est en **CC0** — dans le domaine public : on peut tout en copier, sans rien demander ni créditer. Mais c'est du CoffeeScript, donc ce qui vaut est l'**architecture**, pas les lignes. Fireplace et SabberStone sont en **AGPL-3**, une licence qui contamine : copier une seule ligne obligerait à publier tout notre code sous la même licence. Je les ai seulement **lus**, quelques minutes, pour comparer ; rien n'en est repris ici, pas même un nom.

---

## 1. La question

**Quand une partie de Duelyst s'était mal passée en production, comment retrouvait-on, à partir de son seul identifiant, tout ce que le moteur avait fait pendant cette partie — et qu'est-ce que ça nous apprend pour notre propre journal ?**

---

## 2. Ce que j'ai lu

Tous les chemins sont relatifs à `inspiration/duelyst/`.

| Fichier | Lignes | Lu | Ce qu'on y trouve |
|---|---|---|---|
| `server/game.coffee` | 1 544 | 105-120, 160-300, 460-530, 650-680, 1030-1320, 1425-1544 | le serveur de partie en ligne : réception d'un coup, sauvegarde, fin de partie, arrêt du serveur |
| `server/single_player.coffee` | 2 148 | les lignes qui sauvegardent (`grep`) : 658, 1111, 1199-1217, 1384-1408, 1464 | le serveur des parties contre l'ordinateur — **la même mécanique, recopiée** |
| `server/redis/r-gamemanager.coffee` | 124 | **en entier** | la sauvegarde d'une partie en cours dans Redis *(une base en mémoire, très rapide, où les clés expirent seules)* |
| `worker/jobs/archive-game.coffee` | 47 | **en entier** | la tâche de fond qui archive une partie finie |
| `worker/upload_game_to_s3.coffee` | 73 | **en entier** | l'envoi de l'archive sur S3 *(le stockage de fichiers d'Amazon)* |
| `server/lib/data_access/games.coffee` | 277 | 28-90, 250-277 | la ligne de la partie dans Postgres, et le partage d'un rejeu |
| `server/migrations/20170709161751_create_replays.js` | 18 | **en entier** | la table des rejeux partagés |
| `server/migrations/20150716164611_create_schema.js` | — | `grep` sur `games` | la colonne qui pointe vers l'archive |
| `server/routes/api/replays/replays.coffee` | 91 | **en entier** | la route qui sert un rejeu partagé |
| `server/routes/api/me/games.coffee`, `server/routes/api/users/games.coffee` | — | 165-215 et 40-80 | l'historique d'un joueur, et le téléchargement de ses rejeux |
| `app/sdk/gameSession.coffee` | 3 607 | 340-445, 1530-1620, 1780-1800, 2420-2440, 3395-3607 | la partie elle-même : ses tours, sa sérialisation *(sa mise en texte JSON)*, son tirage au sort |
| `app/sdk/step.coffee` | 157 | **en entier** | le « step » : un coup, tel que le journal le garde |
| `app/sdk/gameTurn.coffee` | 49 | **en entier** | un tour : la liste de ses coups |
| `app/sdk/actions/action.coffee` | — | 20-30, 95-106, 400-480, 885-910 | comment une action garde la trace des actions qu'elle a provoquées |
| `app/sdk/gameSetup.coffee` | — | 205-275 | reconstruire la mise en place d'une partie depuis l'archive |
| `app/replay/replayEngine.coffee` | 455 | 1-140, 257-400 | le lecteur de rejeu, côté joueur |
| `app/application.coffee` | — | 1835-1900 | le lancement d'un rejeu dans le jeu |
| `app/common/logger.coffee` | 156 | **en entier** | le journal technique, celui de la console |
| `server/winston.coffee` | 68 | **en entier** | la bibliothèque de journal côté serveur — **jamais branchée**, voir §3.5 |
| `config/config.js` | — | 185-210 | la durée de vie dans Redis, le niveau de journal |
| `app/common/utils/utils_game_session.coffee` | — | 342-372 | ce qu'on retire d'une archive avant de la montrer à un joueur |

**Ce que je n'ai pas lu.** Le reste de `gameSession.coffee` (la boucle d'exécution entre 1620 et 2140 en survol seulement) ; les 22 autres tâches de `worker/jobs/` sauf leurs noms ; les modificateurs, les cartes et l'IA — hors sujet ici. Pour SabberStone : `SabberStoneCore/src/Model/Logger.cs` (37 lignes) et les lignes 190-300 et 1230-1260 de `Model/Game.cs`. Pour Fireplace : `fireplace/logging.py` (22 lignes) et les lignes 1-80 de `fireplace/managers.py`.

---

## 3. Ce qu'ils font

### 3.1 Il n'y a pas de journal à part : la partie **est** son journal

C'est la surprise de l'étude. Duelyst n'écrit aucun fichier de journal coup par coup. **L'objet « partie » contient, en plus de son état, la liste complète de tout ce qui s'est passé**, et c'est cet objet entier qu'on enregistre.

La partie déclare, dans `app/sdk/gameSession.coffee` lignes 360 et 363 :

```coffee
gameSetupData: null # sparse snapshot of player state after game was first setup, usually used for replays
turns:null # master list of turns in this game, where each turn contains a list of steps played during its time
```

Trois niveaux s'emboîtent :

- **la partie** porte `gameSetupData` — les decks, la main de départ et les pièces posées au début (`app/sdk/gameSetup.coffee` 261-275) — et `turns`, la liste des tours ;
- **un tour** (`app/sdk/gameTurn.coffee`, 49 lignes) porte le camp qui jouait, deux dates, et `steps`, la liste de ses coups ;
- **un coup** — un *step* (`app/sdk/step.coffee`, 157 lignes) — porte le joueur, un **numéro d'ordre**, l'**heure** à laquelle le serveur l'a accepté (ligne 46-48, `addSignature`), et **l'action que le joueur a faite**.

Et cette action n'est pas seule. `app/sdk/actions/action.coffee` 409-422 (`addSubAction`) range sous elle **toutes les actions qu'elle a provoquées**, groupées par le moment où elles sont parties : jouer une carte → la créature arrive → son effet d'arrivée tue une pièce → le râle d'agonie de cette pièce pioche une carte. Tout l'arbre est là, dans `subActionsOrderedByEventType`.

**Donc l'archive d'une partie, c'est : l'état final + la mise en place + tous les coups + toutes leurs conséquences.** Un seul fichier JSON.

### 3.2 La sérialisation : `JSON.stringify`, rien de plus

`app/sdk/gameSession.coffee` 3400-3401 :

```coffee
serializeToJSON: (source) ->
  return JSON.stringify(source)
```

Juste en dessous, onze lignes commentées montrent une version plus soignée qu'ils ont abandonnée — celle qui retirait les champs privés et ne gardait que ce qui différait des valeurs par défaut. Ce qui protège les champs internes, c'est une convention : tout ce qui ne doit pas partir est rangé sous `_private` (`getPrivateDefaults`, ligne 402 et suivantes).

L'inverse, `deserializeSessionFromFirebase` (3418-3567), est **150 lignes** : recréer les joueurs, les modificateurs, les cartes, les tours, refaire l'index des actions en largeur d'abord *« parce que c'est l'ordre d'exécution »* (commentaire 3498-3499), raccrocher chaque carte à l'action qui l'a jouée, reposer les cartes sur le plateau, raccrocher les modificateurs. C'est le prix d'un état fait d'objets vivants qui se pointent les uns les autres.

### 3.3 Quand on enregistre : à chaque fin de tour, et pas à chaque coup

Le serveur s'abonne aux coups de la partie (`server/game.coffee` 1291) et les traite dans `onStep` (1203-1249) :

- **chaque coup** est renvoyé aux deux joueurs (1211-1212) — **mais il n'est pas enregistré** ;
- **à chaque fin de tour**, la partie entière est réenregistrée dans Redis, avec 500 ms de retard *« pour ne pas retarder l'envoi du coup aux joueurs »* (1215-1222) ;
- **à la fin de la partie**, on lance l'archivage (1240-1249). Le commentaire 1239-1242 dit pourquoi ça se fait sur le dernier coup et pas sur l'annonce de fin : sinon le dernier coup ne serait pas encore signé.

Trois autres moments écrivent la partie :

- **un coup qui casse le serveur** (510) : la partie est enregistrée telle quelle, et les joueurs sont forcés de se reconnecter (513) ;
- **une partie abandonnée par tous** (653-675) : enregistrée inachevée ;
- **l’arrêt du serveur** (1489-1515) : toutes les parties en cours sont enregistrées dans Redis, puis les joueurs sont envoyés vers une autre machine, qui les recharge.

**Ce qui en découle : un serveur qui tombe au milieu d'un tour perd ce tour.** Redis n'a que l'état de la dernière fin de tour.

### 3.4 Où ça vit, et comment on le retrouve

L'identifiant d'une partie est une chaîne de 20 caractères, ordonnée dans le temps (`generatePushID`, `server/redis/r-gamemanager.coffee` 38-42). Il suit la partie partout.

| Étape | Où | Sous quel nom | Combien de temps |
|---|---|---|---|
| **en cours** | Redis, compressé gzip | `<env>:games:<gameId>` (`r-gamemanager.coffee` 10-11, 51-61) | **72 heures** (`config/config.js` 188-191, `REDIS_TTL`) |
| **fin de partie** | une tâche de fond, `archive-game` (`server/game.coffee` 1429-1441) | — | — |
| **archive** | S3, compressé gzip, **lisible par tout le monde** (`ACL: 'public-read'`) | `<env>/<gameId>.json` (`worker/upload_game_to_s3.coffee` 37, 43-60) | pour toujours |
| **index** | Postgres, table `games` : qui, quand, combien de temps, qui a gagné, et l'adresse S3 | colonne `game_data_json_url` (`server/lib/data_access/games.coffee` 76-86) | pour toujours |

La tâche d'archivage (`worker/jobs/archive-game.coffee` 17-47) fait trois choses dans l'ordre : relire la partie dans Redis, l'envoyer sur S3, puis écrire sa ligne dans Postgres **en relisant le JSON** pour en extraire les généraux, leurs points de vie, la durée, le vainqueur.

**Pour retrouver une partie**, on ne passe donc jamais par un journal : on construit l'adresse S3 à partir de l'identifiant. Trois routes le font, **chacune en recopiant la même chaîne de caractères** :

- `server/routes/api/me/games.coffee` 185 et 254 ;
- `server/routes/api/users/games.coffee` 55 ;
- `server/routes/api/replays/replays.coffee` 33-34.

Pour **partager** un rejeu, un joueur obtient un second identifiant, `replay_id`, rangé dans la table `user_replays` avec sa partie et le numéro de version du jeu (`server/migrations/20170709161751_create_replays.js` 3-10, `server/lib/data_access/games.coffee` 251-275).

Avant de montrer une archive, la route **retire ce que le joueur n'a pas le droit de voir** — les cartes encore en main ou dans le deck adverse, le fait que l'adversaire était l'ordinateur (`app/common/utils/utils_game_session.coffee` 342-368, appelé par `replays.coffee` 81).

### 3.5 Le journal technique : un préfixe à la main, et une bibliothèque jamais branchée

**Côté technique, il y a deux choses, et une seule sert.**

`app/common/logger.coffee` (156 lignes) est leur outil maison. `Logger.module("IO")` rend un `console.log` déguisé, qui ajoute devant chaque ligne le nom du module, colorié, et l'heure. **Il n'a pas de niveau réglable** : `log`, `debug`, `warn` et `error` vont tous dans la console, et la seule coupure est un interrupteur global, `Logger.enabled` (ligne 22, 59-69).

⚠️ **Il a un défaut visible à la lecture.** Ligne 99, côté serveur :

```coffee
logfn[f] = logFunction.bind(console, modulePrefix, moment().unix())
```

L'heure est **calculée une seule fois**, la première fois qu'un module demande son journal, puis figée dans la fonction. Toutes les lignes du module `IO` portent donc l'heure de démarrage du serveur. Je l'ai vu à la lecture ; je ne l'ai pas exécuté.

**La corrélation avec une partie se fait à la main**, en écrivant `"[G:#{gameId}]"` en tête de chaque message — `server/game.coffee` en compte des dizaines (170, 174, 217, 506, 659…), les tâches de fond font pareil avec `"[J:#{job.id}]"` (`archive-game.coffee` 23). Rien n'oblige à le faire : les lignes 581, 615, 659 utilisent un module nommé `"..."`.

Et surtout, **ce qui arrive pendant un coup n'est pas journalisé.** Les deux lignes qui l'auraient fait sont **commentées** (`server/game.coffee` 487-488), comme celle qui décrivait un coup refusé (1262). Un coup ne laisse une ligne dans la console **que s'il casse le serveur** (506-507 : le message et la pile d'appels).

`server/winston.coffee` (68 lignes) prépare une vraie bibliothèque, **winston** *(un journal Node avec des niveaux et des destinations)*, vers la console et vers **Papertrail** *(un service en ligne qui garde et cherche les journaux)*, au niveau `info` par défaut (`config/config.js` 205-208). **Aucun fichier du dépôt n'appelle sa fonction `setup`** : j'ai cherché `winston` partout hors `node_modules`, il n'apparaît que dans ce fichier, `package.json` et la config. Dans le code publié, elle est morte. Je ne trouve pas non plus de service de remontée d'erreurs (Sentry ou équivalent).

Côté joueur, `logger.coffee` 23-36 et 115-124 prévoit un enregistrement des 500 dernières lignes de console, activé par `RECORD_CLIENT_LOGS` — sans doute pour joindre aux rapports de bug. Je n'ai trouvé aucun code qui s'en sert.

### 3.6 Les deux journaux sont séparés, et c'est le second qui sert

| | Le journal technique | Le journal de partie |
|---|---|---|
| **Ce qu'il porte** | des phrases, pour un humain | des données, pour une machine |
| **Comment il nomme la partie** | un préfixe `[G:…]` tapé à la main | l'identifiant, clé du fichier |
| **Ce qu'il contient d'un coup** | rien, sauf une erreur | tout : l'action, ses conséquences, l'heure |
| **Où il va** | la console | Redis puis S3 |
| **Combien de temps** | ce que garde la machine | pour toujours |
| **Ce qu'on en fait** | déboguer un plantage | rejouer, compter, afficher l'historique |

**Pour enquêter sur une partie, c'était le journal de partie qu'on ouvrait**, pas la console : il est complet, il est structuré, et il se rejoue.

### 3.7 Le rejeu : on **relit** les conséquences, on ne les **recalcule** pas

Le lecteur (`app/replay/replayEngine.coffee`, 455 lignes) part d'une partie vide reconstruite depuis `gameSetupData` (`app/sdk/gameSetup.coffee` 215-238, appelée par `app/application.coffee` 1889), puis rejoue les coups un par un, en respectant l'écart d'heure entre deux coups (`replayEngine.coffee` 269, 355).

Et chaque coup rejoué **réexécute les conséquences enregistrées**, au lieu de les recalculer : `action.coffee` 456-472 (`executeNextOfEventTypeFromAuthoritativeSubActionQueue`) relit la liste rangée sous l'action et l'exécute telle quelle.

**C'est forcé, et c'est la clé de tout leur système.** Leur tirage au sort est `Math.random()`, sans graine (`gameSession.coffee` 2431-2435) : refaire la même action ne redonnerait pas la même partie. La seule façon de rejouer est donc de garder **le résultat** de chaque tirage — c'est-à-dire tout l'arbre des conséquences.

À l'inverse, quand un coup arrive d'un joueur, le serveur **efface** ce que le joueur prétend en avoir déduit et recalcule tout lui-même (`server/game.coffee` 497-502, `action.coffee` 891-893, `resetForAuthoritativeExecution`). Le serveur seul fait foi.

### 3.8 À côté de la partie : les mouvements de souris

Chaque survol, chaque sélection, chaque émote est horodatée et gardée à part (`server/game.coffee` 1038-1045), enregistrée dans Redis sous `<env>:games_mouse_ui_data:<gameId>` et archivée sur S3 sous `<env>/ui_events/<gameId>.json`. Le rejeu les remontre entre les coups (`replayEngine.coffee` 377-400), pour qu'on voie l'adversaire hésiter.

### 3.9 Pour comparer, en deux phrases

**SabberStone** garde, si on l'active, une file de lignes datées avec un niveau parmi six, l'endroit du code et un texte (`SabberStoneCore/src/Model/Logger.cs`, `Model/Game.cs` 1238-1251), et **à part** un historique des changements d'état destiné à l'écran. **Fireplace** passe par la bibliothèque standard de Python et prévient des observateurs au début et à la fin de chaque action (`fireplace/managers.py` 59-78). Les deux font, comme Duelyst, **deux journaux distincts** : des phrases pour l'humain, des données pour la machine.

---

## 4. Les verdicts

| # | L'idée | Verdict | Pourquoi |
|---|---|---|---|
| 1 | **Deux journaux séparés** : des phrases pour déboguer, des données pour rejouer | **PRENDRE** | Les trois moteurs le font. Chez Duelyst, l'enquête passait par les données, jamais par la console |
| 2 | **L'identifiant de la partie est la clé de tout** — fichier, base, adresse | **PRENDRE** | C'est déjà notre cas (`matches/<id>/`). À garder tel quel quand la base arrivera |
| 3 | **Une seule fonction construit l'adresse d'une partie** | **PRENDRE** — par contraste | Duelyst la recopie à **quatre** endroits (§3.4). Chez nous, `home.ts` le fait déjà ; il faut que la base et le serveur passent par le même endroit |
| 4 | **Une ligne d'index par partie**, à part de l'archive : qui, quand, combien de temps, qui a gagné, et où est l'archive | **PRENDRE** — à l'Epic 5 | C'est ce qui permet un historique sans ouvrir chaque fichier. Postgres chez eux, Supabase chez nous (ADR-08) |
| 5 | **Enregistrer en cours de partie**, pour qu'un serveur qui tombe ne perde pas la partie | **PRENDRE** — en mieux | Duelyst enregistre à chaque fin de tour et perd le tour en cours. Notre journal n'est qu'une liste de lignes : on peut **ajouter une ligne à chaque coup**, ce que leur état de 3 600 lignes ne permettait pas |
| 6 | **Garder l'heure de chaque coup** | **PRENDRE** — hors du moteur | Elle sert au rejeu à vitesse réelle et à la durée de partie. Mais **le moteur ne lit pas l'heure** (ADR-02) : c'est la simulation, ou le serveur, qui l'écrit dans le journal à côté de la ligne |
| 7 | **Retirer d'une archive ce que le joueur n'a pas le droit de voir**, au moment de la lui montrer | **PRENDRE** — c'est déjà notre `renderPosition(board, seenBy)` | Même idée, même place : la vérité entière est gardée, la vue par camp est calculée à la lecture (3.14) |
| 8 | **Le numéro de version du jeu écrit avec la partie** | **PRENDRE** — et le lire | Ils l'écrivent (`user_replays.version`, `games.version`) mais **ne vérifient rien** au rejeu (`application.coffee` 1855-1862 ne regarde que `gameSetupData`). Voir §5.3 |
| 9 | **Archiver l'état complet de la partie**, objets sérialisés | **IGNORER** | Chez nous la partie n'est jamais écrite en JSON : un `Board` est une classe, l'écrire serait une seconde vérité sur la position (`packages/simulation/src/saved-match.ts`, en-tête). Et notre moteur ne mute rien (ADR-02) : il n'y a pas d'objet vivant à figer |
| 10 | **Enregistrer les conséquences de chaque coup** pour pouvoir rejouer | **IGNORER** comme source · **LIRE** comme contrôle | Ils y étaient forcés par `Math.random()` sans graine. Nous avons une graine dans la partie (ADR-18) : les coups **et** la graine suffisent, les conséquences se recalculent. Mais garder un **résumé** des événements permet de voir qu'un rejeu ne redonne plus la même partie — voir §5.2 |
| 11 | **Le serveur efface ce que le client a déduit et recalcule tout** | **LIRE** | Bonne règle, et c'est déjà la nôtre : le client n'envoie qu'une action, `play` est la seule entrée (ADR-09). Rien à transposer, une confirmation |
| 12 | **Un préfixe `[G:<id>]` tapé dans chaque message** | **IGNORER** | Rien ne l'impose, et on le voit oublié (`"..."`, §3.5). Si un journal technique arrive en phase 3, l'identifiant sera un **champ**, ajouté une fois à l'entrée de la salle, jamais tapé dans la phrase |
| 13 | **Un journal technique au niveau du moteur** | **IGNORER** | Notre moteur n'écrit rien et n'a pas de `console` (ADR-02, tenu par `typecheck:engine`). Ce qu'il a à dire, il le **rend** : les événements. Le journal technique vit dans l'hôte — la commande, la page, demain la salle Colyseus |
| 14 | **winston + Papertrail** | **IGNORER** pour l'instant | Mort dans leur code publié (§3.5). La question se posera en phase 3, avec le serveur ; elle n'a pas d'objet aujourd'hui, il n'y a pas de production |
| 15 | **S3 public, adresse construite depuis l'identifiant** | **IGNORER** | L'archive brute, **avec la main adverse**, est lisible par quiconque devine l'identifiant (`ACL: 'public-read'`, `upload_game_to_s3.coffee` 48 et 59) : le tri de §3.4 se contourne en allant chercher le fichier directement. Chez nous, l'archive restera privée et passera par la base |
| 16 | **Les mouvements de souris dans un fichier à part** | **IGNORER** | Utile pour un rejeu spectaculaire, sans rapport avec retrouver ce que le moteur a produit. À reconsidérer si un jour on veut regarder un adversaire hésiter |
| 17 | **Le mat** | **IGNORER** | Leur Général meurt d'une barre de 25 points de vie (`games.coffee` 61-62 en relit les dégâts pour l'historique). Notre héros meurt de sa position : rien dans leur journal ne parle de ce qui compte chez nous |
| 18 | **L'heure figée du journal technique** (`logger.coffee` 99) | **IGNORER** — à retenir comme leçon | Un horodatage se calcule **à chaque ligne**, jamais à la création du journal |

---

## 5. Ce que je propose pour notre moteur

**La bonne nouvelle d'abord : notre journal de partie est déjà plus solide que le leur.** `packages/simulation/matches/<id>/match.json` garde la position de départ, le camp qui ouvre, les decks, **la définition complète des cartes**, la graine, et les lignes tapées (`SavedMatch`, `packages/simulation/src/saved-match.ts` 97-131). Une partie se rejoue depuis ça, et tout le reste — `full-replay.log`, `full-replay.json` — en est déduit. Duelyst, faute de graine, devait tout garder ; nous n'avons à garder que **ce qui a été décidé**.

Il reste trois trous, et deux ajouts.

### 5.1 Une règle, à écrire dans l'architecture

> **Le journal d'une partie est ce qui a été décidé, jamais ce qui en a résulté.** Les coups, la graine, les cartes, les réglages. Tout le reste se recalcule.

Proposition : un court paragraphe dans `Docs/architecture.md`, sous ADR-18 *(la graine dans la partie)*, puisque c'est elle qui le permet.

### 5.2 Un résumé des événements, pour voir qu'un rejeu a dérivé

Duelyst gardait toutes les conséquences parce qu'il ne pouvait pas les recalculer. Nous pouvons — **tant que le moteur ne change pas**. Le jour où une règle bouge, une partie gardée se rejoue **autrement**, en silence : le même coup qui tuait ne tue plus.

Ce que je propose : à côté de chaque ligne jouée, **ce que le moteur a répondu, en un mot court** — le nombre d'événements et leurs noms, par exemple `moved · activationsSpent`. Au rejeu, on compare ; s'ils diffèrent, la commande le dit, au coup près.

| En français | En anglais | Où |
|---|---|---|
| ce que le moteur a répondu à ce coup, en résumé | `Typed.answered?` — une liste de noms d'événements | `packages/simulation/src/saved-match.ts` |
| le rejeu ne redonne plus la même partie | `diverged` — au coup tant | ce que `replay` imprime |

**Absent veut dire « pas de contrôle »**, ce qui garde lisibles toutes les parties écrites avant. Rien ne change dans le moteur : ce sont les événements qu'il rend déjà.

### 5.3 Les réglages dans le journal — **le trou que l'étude a trouvé chez nous**

Aujourd'hui `match.json` garde les cartes, **mais pas les réglages**. Au rejeu, ils viennent de `packages/rules/default.json`, relu à chaque fois (`packages/simulation/src/on-disk.ts` 20, 67, 105 ; `matchOf(saved, rules, …)`, `saved-match.ts` 301). Changer `activationsPerTurn` ou `crystalCap` dans ce fichier fait rejouer **autrement** toutes les parties gardées.

C'est exactement le défaut de Duelyst : leurs cartes sont recréées depuis leur numéro avec le code du jour (`gameSession.coffee` 3569-3574), et leur numéro de version, écrit à côté, n'est jamais lu.

La règle que `saved-match.ts` applique déjà aux cartes — *« une partie se rejoue des mois plus tard, même si une carte a changé, parce que le fichier porte ses propres cartes »* — doit valoir pour les réglages : **`SavedMatch.rules`**, écrit à la création, lu au rejeu. Absent : `default.json`, comme aujourd'hui.

⚠️ Je n'ai pas vérifié comment un changement de réglages **en cours de partie** (`withRules`) s'écrit dans le journal, s'il s'écrit. C'est la première chose à regarder avant d'écrire la story.

### 5.4 L'heure de chaque coup, posée par l'hôte

`Typed.at?` — l'heure à laquelle la ligne a été acceptée, en millisecondes. **Écrite par la simulation, jamais par le moteur** (ADR-02). Elle donne la durée d'une partie et permettra un rejeu à vitesse réelle. Facultative, pour la même raison que 5.2.

### 5.5 Pour plus tard — l'index des parties (Epic 5) et le journal technique (phase 3)

- **Epic 5, Supabase.** Une table `matches` : l'identifiant, les deux joueurs, les deux classes, le début, la fin, l'issue (`Outcome` — vainqueur et raison), et le journal lui-même en `jsonb` *(une colonne qui stocke du JSON et sait le chercher)*. **Privé** : lisible par ses deux joueurs, par une politique de base, jamais par une adresse devinable. Ce que l'autre camp ne doit pas voir est retiré **à la lecture**, par `renderPosition(board, seenBy)`, comme Duelyst le faisait (§3.4).
- **Phase 3, la salle Colyseus.** Chaque coup ajouté au journal **dès qu'il est joué**, pas à la fin du tour — c'est ce qui fait qu'un serveur qui tombe ne perd rien. Le journal technique de la salle porte l'identifiant de la partie comme **champ**, posé une fois. Le choix de la bibliothèque attend cette phase.

---

## 6. Ce qui reste à trancher par l'utilisateur

1. **Les réglages dans le journal (§5.3).** Je recommande de les y écrire, comme les cartes. L'autre choix — rejouer avec les réglages du jour — se défend si on **veut** voir une vieille partie sous les nouvelles règles ; mais alors il faut le contrôle de §5.2, sinon on ne saura jamais qu'elle a changé.
2. **Le résumé des événements (§5.2).** Il alourdit `match.json` d'une liste courte par coup. Le vaut-il dès maintenant, ou à l'Epic 5, quand les parties gardées deviendront des parties de joueurs ?
3. **L'heure de chaque coup (§5.4).** Utile seulement si un rejeu à vitesse réelle ou la durée d'une partie vous intéresse.
