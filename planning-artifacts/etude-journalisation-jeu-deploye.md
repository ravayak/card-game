# Étude d'OpenDuelyst — comment un jeu de cartes **déployé** journalise, et où ses journaux atterrissent

> Étude demandée le 2026-11-29. Source : `inspiration/duelyst` (OpenDuelyst), lu dans l'état du dépôt cloné (version `1.97.13`, `package.json` ligne 4).
> Conventions : **PRENDRE** = idée ou code à transposer · **LIRE** = architecture à imiter, code à ne pas copier · **IGNORER** = hors sujet chez nous, avec la raison.

**Point de licence, d'abord.** OpenDuelyst est en **CC0** — *dans le domaine public* : les auteurs ont renoncé à tous leurs droits, on peut copier leur code sans rien demander ni créditer. Chaque fois que je propose plus bas de reprendre une forme de chez eux, je le dis explicitement. Mais c'est du CoffeeScript, donc ce qui vaut est l'**architecture**, pas les lignes. **Fireplace et SabberStone sont en AGPL-3** — *une licence qui contamine* : copier une seule ligne obligerait à publier tout notre code sous la même licence. **Je ne les ai pas ouverts pour cette étude** : la question porte sur l'infrastructure d'un jeu hébergé, et ces deux dépôts sont des moteurs de règles sans serveur ni déploiement. Rien ici n'en vient.

⚠️ **Cette étude ne refait pas [`etude-journal-de-partie-duelyst.md`](./etude-journal-de-partie-duelyst.md)**, qui porte sur **le format du journal d'une partie** — ce qu'ils gardaient d'un coup pour pouvoir le rejouer. Ici, la question est l'**infrastructure** : quelle bibliothèque, combien de journaux, où les lignes vont, combien de temps elles vivent, et ce que ça coûte. Les deux études se touchent en un point (le journal de partie est *aussi* un journal), et je renvoie à l'autre plutôt que de la recopier.

---

## 1. La question

**Quand un jeu de cartes tourne en ligne et que des joueurs jouent, qu'est-ce qui écrit quoi, où ça atterrit, combien de temps ça reste, et comment on retrouve une partie précise des semaines plus tard — et qu'est-ce que ça nous dit des deux choix de la story 4.2.0 (pino pour le journal technique, un paquet sans dépendance pour le format d'une entrée) ?**

---

## 2. Ce que j'ai lu

Tous les chemins sont relatifs à `inspiration/duelyst/`.

| Fichier | Lignes | Lu | Ce qu'on y trouve |
|---|---|---|---|
| `app/common/logger.coffee` | 156 | **en entier** | **le seul journal technique qui serve** — un `console.log` déguisé, sans niveau |
| `server/winston.coffee` | 68 | **en entier** | la vraie bibliothèque de journal, et le service en ligne qui devait la recevoir — **jamais branchée** |
| `config/config.js` | 419 | 175-220, 300-310, 405-415 | les cinq réglages de journalisation, et leur valeur par défaut |
| `terraform/modules/ecs_service/main.tf` | 107 | 80-107 | **où les lignes atterrissent en production**, et **combien de temps elles y restent** |
| `terraform/staging/ecs.tf` | 149 | `grep` sur les noms et les variables | les quatre services déployés, et ce qu'on leur passe |
| `terraform/staging/alarms.tf` | 39 | **en entier** | ce qui réveille quelqu'un la nuit |
| `terraform/modules/alarms/*` | — | `grep` sur `alarm_name` et `metric_name` | les onze alarmes, toutes sur des mesures d'infrastructure |
| `terraform/modules/load_balancer/load_balancer.tf` | 13 | **en entier** | le journal des requêtes HTTP du répartiteur de charge — **désactivé** |
| `docker-compose.yaml` | 114 | **en entier** | les six processus, et le fait qu'aucun ne monte un dossier de journaux |
| `server/middleware/basic.coffee` | 46 | **en entier** | le journal des requêtes HTTP, format Apache, **désactivé par défaut** |
| `server/middleware/errors.coffee` | 66 | **en entier** | ce qui est écrit quand une requête échoue — **et le défaut qui l'empêche** |
| `server/game.coffee` | 1 544 | 1-40, 460-520, 760-860, 975-1050, 1180-1275, 1420-1450, 1485-1544, et les 99 lignes de journal en `grep` | le serveur de partie en ligne : ce qu'il écrit par coup |
| `server/single_player.coffee` | 2 148 | `grep` : les 111 lignes de journal, 640-670, 1200-1240, 1395-1420 | le serveur des parties contre l'ordinateur — **la même mécanique recopiée** |
| `server/api.coffee` | 110 | 90-110 | le serveur web, et son filet pour un plantage non attrapé |
| `server/shutdown.coffee` | 15 | **en entier** | ce qu'on écrit avant de mourir |
| `app/sdk/gameSession.coffee` | 3 607 | 1580-1720, 1990-2090, 2375-2390, et les 165 lignes de journal en `grep` | **le moteur, qui journalise lui-même** — une ligne par action exécutée |
| `app/sdk/step.coffee` | 157 | 1-70 | l'heure d'un coup, posée par le serveur |
| `worker/worker.coffee` | 92 | 1-92 | les tâches de fond, et la seule ligne qui dit qu'une tâche a échoué |
| `worker/worker-ui.coffee` | 25 | **en entier** | l'écran des tâches — **pas déployé** |
| `worker/jobs/archive-game.coffee` | 47 | **en entier** | l'archivage d'une partie finie, et ses quatre lignes de journal |
| `worker/upload_game_to_s3.coffee` | 73 | **en entier** | l'envoi de l'archive, compressée, **en lecture publique** |
| `worker/creategame.coffee` | 139 | 14, 60-130 | **où le numéro de version d'une partie est écrit** |
| `server/redis/r-gamemanager.coffee` | 124 | **en entier** | la partie en cours, compressée, avec sa date d'expiration |
| `server/redis/r-jobs.coffee` | 25 | **en entier** | la file des tâches de fond |
| `server/lib/data_access/games.coffee` | 277 | 20-140, 245-277 | la ligne d'index d'une partie en base, et les trois endroits où elle est écrite |
| `server/migrations/20150716164611_create_schema.js` | — | les tables `games` et `user_games` | ce que l'index porte, colonne par colonne |
| `app/common/analytics.coffee` | 102 | 1-85 | le troisième journal : **ce que le navigateur raconte de la partie du joueur** |
| `app/common/analyticsTracker.coffee` | 148 | **en entier** | ce qu'elle disait d'une partie et d'un coup |
| `app/common/analyticsModules/loggerAnalyticsModule.coffee` | 31 | **en entier** | **sa seule destination, désactivée en dur** |
| `app/application.coffee` | 3 973 | 20-30, 2010-2065, 2395-2410, 2540-2550 | le navigateur : ce qu'il journalise (rien, en production) et ce qu'il détecte |
| `cli/analytics_cli.coffee` | 303 | 1-60, 130-150 | l'outil de rapport : des requêtes SQL, pas un journal |
| `server/ai/phase_ii_ai.js` | 2 403 | 1-30, 480-630 | l'interrupteur global du journal, et pourquoi c'est un piège |

**Ce que je n'ai pas lu.** Le reste de `single_player.coffee` (2 148 lignes, dont j'ai confirmé par `grep` qu'il recopie la mécanique de `game.coffee` sans la changer) ; les 21 autres tâches de fond, sauf leurs noms ; les 718 fichiers de `app/sdk/modifiers/` et les cartes, hors sujet ici ; tout `app/ui/` et `app/view/` ; les tests. **Je n'ai rien exécuté** : il n'y a pas de partie enregistrée dans le dépôt, donc aucune de mes affirmations sur la **taille** d'un journal ne vient d'une mesure — je le redis au §8.

---

## 3. Ce que Duelyst faisait

### 3.1 Le décor : six processus, et une seule sortie

Le jeu déployé est fait de **cinq programmes** qui tournent séparément (`docker-compose.yaml`, et `terraform/staging/ecs.tf` lignes 23, 54, 79, 103, 131) :

| Le programme | Ce qu'il fait | Son port |
|---|---|---|
| **api** | le serveur web : comptes, decks, boutique, historique | 3000 |
| **game** | **le serveur de partie** entre deux joueurs | 8001 |
| **sp** | le serveur des parties contre l'ordinateur | 8000 |
| **worker** | les tâches de fond : archiver une partie, mettre à jour les classements | — |
| **migrate** | les changements de schéma de la base | — |

Plus **le navigateur du joueur**, qui est le sixième endroit où du code tourne.

**Et il n'y a qu'une seule façon d'écrire une ligne : l'imprimer.** J'ai cherché toute écriture de fichier dans `server/` et `worker/` : les deux seules sont le téléchargement de la page d'accueil (`server/api.coffee` 52 et 72). **Aucun journal n'est jamais écrit sur le disque.** La seule destination d'une ligne est la **sortie standard** — ce que le programme imprime, et que le système d'exploitation lit. La ligne qui aurait écrit dans un fichier existe, et elle est **commentée** (`server/winston.coffee` ligne 14) :

```coffee
# loggerTransports.push(new (winston.transports.File)(filename: "server/server.log"))
```

⚠️ **C'est le premier enseignement, et il tombe pile sur notre contrainte.** Un jeu réellement déployé en 2017 avait déjà pour seule sortie ce que le programme imprime, parce que son disque était celui d'un conteneur — *un programme emballé avec tout ce qu'il lui faut, qu'on jette et qu'on recrée* — donc **jetable**, exactement comme celui de Vercel. Ils n'ont rien perdu à ne pas écrire de fichier : le conteneur lit ce que le programme imprime et l'envoie ailleurs.

### 3.2 Où les lignes atterrissent — et **sept jours**

C'est écrit dans la description de l'infrastructure, `terraform/modules/ecs_service/main.tf` lignes 91-96 et 104-107 :

```hcl
logConfiguration = {
  logDriver = "awslogs"
  options = {
    awslogs-region = data.aws_region.current.name
    awslogs-group  = aws_cloudwatch_log_group.log_group.name
  }
}
…
resource "aws_cloudwatch_log_group" "log_group" {
  name              = var.name
  retention_in_days = 7
}
```

Autrement dit : **le conteneur lit tout ce que chaque programme imprime et l'envoie à CloudWatch Logs** — *le service d'Amazon qui reçoit, garde et cherche des lignes de journal* — **et gardé sept jours**. Au-delà, c'est effacé automatiquement.

**Un groupe de journaux par programme**, nommé comme lui : `duelyst-api-staging`, `duelyst-game-staging`, `duelyst-sp-staging`, `duelyst-worker-staging` (`terraform/staging/ecs.tf` 25, 56, 81, 105). Donc **quatre journaux séparés**, qu'on ouvre un par un, et aucun outil pour les croiser.

**Voilà la réponse à la question « quelle bibliothèque » : aucune.** Pas de winston branché, pas de bibliothèque qui envoie les lignes ailleurs. C'est `console.log` → la sortie standard → le conteneur → CloudWatch → sept jours. Le choix de bibliothèque est remplacé par un choix d'**hébergement**.

### 3.3 La bibliothèque qu'ils avaient installée, et dont ils ne se sont jamais servis

`server/winston.coffee` (68 lignes) prépare **winston** — *une bibliothèque de journal pour Node, avec des niveaux et plusieurs destinations* — vers deux endroits : la console, et **Papertrail**, *un service en ligne qui reçoit les journaux et permet de les chercher* (lignes 17-38). Les deux au niveau `info` par défaut (`config/config.js` 205-208).

Et sa fonction `setup` fait une chose brutale (lignes 44-64) : elle **remplace `console.log`, `console.debug`, `console.warn` et `console.error`** par les fonctions de winston. Donc si elle avait été appelée, **tout** le journal maison du jeu serait parti vers Papertrail sans qu'une seule ligne d'appel change. C'était malin.

**Elle n'est appelée nulle part.** J'ai cherché le mot `winston` dans tout le dépôt hors `node_modules` : il apparaît dans `package.json` (deux dépendances installées), dans `config/config.js` (deux réglages), et dans ce fichier. **Nulle part ailleurs.** Et le réglage qui l'aurait activée est à `false` par défaut (`config/config.js` 199-204) et **n'est passé à aucun des quatre services déployés** (`terraform/staging/ecs.tf`, où j'ai cherché `WINSTON` : rien).

Trois commentaires `# TODO : need better override method ?` (lignes 43, 49, 55, 61) sont restés dans le fichier pendant toute la vie du jeu.

**Deux dépendances installées, téléchargées, jamais exécutées.** C'est le premier des coûts inutiles.

### 3.4 Le journal qui servait vraiment : `console.log` avec un préfixe de couleur

`app/common/logger.coffee` (156 lignes) est leur outil maison, et le seul vivant. `Logger.module("IO")` rend un objet dont les méthodes sont des `console.log` déjà garnis d'un préfixe : le nom du module, tronqué à dix caractères, aligné, **colorié**.

**Il n'a pas de niveau.** Les lignes 92-99 montrent que `log`, `debug`, `warn`, `error` et `info` sont tous attachés à la fonction correspondante de la console, sans aucun filtre :

```coffee
['log', 'debug', 'warn', 'error', 'info'].forEach (f)->
  logFunction = console[f] || console['log']
  logfn[f] = logFunction.bind(console, modulePrefix, moment().unix())
```

**Il n'y a qu'un interrupteur, et il est global** : `Logger.enabled` (ligne 22). Quand il est à `false`, `Logger.module(name)` rend un objet dont toutes les méthodes ne font rien (lignes 59-69).

**Combien de lignes ça représente.** J'ai compté les appels à `Logger.module` dans `app/`, `server/` et `worker/` :

| | Nombre |
|---|---|
| appels écrits dans le code | **1 524** |
| **appels commentés** — mis en silence à la main | **236** (15 %) |
| au niveau `debug` | **600** |
| au niveau `log` | **356** |
| au niveau `error` | **170** |
| au niveau `warn` | **19** |

⚠️ **Et les 600 lignes `debug` partaient en production comme les autres**, puisqu'aucun niveau ne filtre. La seule façon de faire taire une ligne trop bavarde était de **la commenter dans le code source** — ce qui a été fait 236 fois. Dans le moteur seul (`app/sdk/`), c'est **89 lignes commentées sur 165**, soit **plus de la moitié**.

**C'est le coût le plus visible de l'absence de niveaux** : on ne règle pas le détail au démarrage, on le règle en modifiant le programme et en le redéployant.

### 3.5 Le navigateur ne journalise rien, et n'envoie rien

`app/application.coffee` ligne 24, la toute première chose que le jeu fait au démarrage :

```coffee
Logger.enabled = process.env.NODE_ENV != 'production'
```

**En production, le journal du navigateur est éteint en entier.** Le joueur qui ouvre la console de son navigateur ne voit rien ; et le développeur qui reçoit un rapport de bug ne reçoit aucune trace technique.

**Et rien ne remonte au serveur.** J'ai cherché :

- **une route qui recevrait des erreurs de client** : j'ai listé les 37 fichiers de `server/routes/` — aucune ;
- **un attrape-tout d'erreur du navigateur** (`window.onerror`, `unhandledrejection`) : aucun, hors les bibliothèques tierces ;
- **un service de remontée d'erreurs** (Sentry ou équivalent) : aucune trace dans `package.json`.

Il existe bien une **intention** : un réglage `recordClientLogs` dont la description dit, mot pour mot (`config/config.js` 304-308) :

> *« Buffer 500 log lines on the client to be able to submit to server. »*
> *(« Garder les 500 dernières lignes du journal chez le joueur, pour pouvoir les envoyer au serveur. »)*

Le code qui garde ces 500 lignes existe (`app/common/logger.coffee` 31-36 et 116-125). **Le code qui les envoie n'existe pas**, et le réglage est à `false` par défaut.

⚠️ **Et même activé, il ne pourrait rien enregistrer en production.** `Logger.module(name)` sort au plus tôt quand le journal est éteint (ligne 59), **avant** d'atteindre l'enveloppe qui enregistre (ligne 116). Comme la production éteint le journal (ligne 24 de `application.coffee`), l'enregistrement est **inatteignable**. C'est du code mort qui a l'air vivant.

### 3.6 Deux pièges dans cet outil, à retenir comme leçons

**L'heure est calculée une fois pour toutes.** `app/common/logger.coffee` ligne 99 : `moment().unix()` est évalué **au moment où un module demande son journal**, puis figé dans la fonction. Toutes les lignes du module `IO` portent donc l'heure à laquelle ce module a parlé pour la première fois, c'est-à-dire en pratique l'heure de démarrage du serveur. *(Déjà relevé par l'étude précédente ; je le confirme à la lecture, je ne l'ai pas exécuté.)*

**L'interrupteur global plus un cache rendent le silence définitif.** Ligne 71-72, `Logger.module(name)` **garde en mémoire** l'objet qu'il a rendu pour un nom donné :

```coffee
if @_modules[name]
  return @_modules[name]
```

Donc un module dont le journal a été demandé **pendant que l'interrupteur était à `false`** garde pour toujours l'objet qui ne fait rien, même quand on rallume. Et l'interrupteur est bien manipulé en cours de route : `server/ai/phase_ii_ai.js` lignes 487, 541, 620, 626, 765, 872 l'éteint et le rallume autour de chaque simulation. Je n'ai pas vérifié qu'un module y est réellement perdu — c'est un programme de développement, pas le serveur de partie —, mais la forme est fausse : **un interrupteur global plus un cache donnent un silence qu'on ne peut plus annuler.**

### 3.7 Ce qu'un coup joué produisait comme lignes

C'est la question du volume, et la réponse est inattendue.

**Vocabulaire de chez eux**, pour que la suite se lise : un **step** est un coup au sens où le journal l'entend — une action de haut niveau et tout ce qu'elle entraîne. Une **action** est une opération élémentaire du moteur : poser une carte, infliger des dégâts, piocher. Un seul *step* porte **un arbre d'actions** : jouer une carte → la créature arrive → son effet tue une pièce → le râle d'agonie de cette pièce fait piocher. Et tout ça est rangé **sous** le step (`app/sdk/actions/action.coffee`, détaillé dans l'autre étude).

Voici ce qui s'imprime, par step, dans le serveur de partie :

| Où | Ligne | Niveau | Combien de fois |
|---|---|---|---|
| `server/game.coffee` 983 | `emitGameEvent -> step <n> with timestamp <t> and action <type>` | `log` | **1 par step** |
| `server/game.coffee` 1022 | `emitGameEvent -> transmitting step <n> … to opponent` | `log` | 1 par step |
| `server/game.coffee` 993 | `… to origin` | `debug` | 1 par step |
| `app/sdk/gameSession.coffee` 1626 | `GS._queueStep -> <n>` | `debug` | 1 par step |
| `app/sdk/gameSession.coffee` 1641 | `GS._startNextStep -> <n> w/ action <type>` | `debug` | 1 par step |
| `app/sdk/gameSession.coffee` 1654 | `GS._startStep -> <n>` | `debug` | 1 par step |
| `app/sdk/gameSession.coffee` 2019 | `GameSession.p_resolveStep` | `debug` | 1 par step |
| `app/sdk/gameSession.coffee` 2082 | `GS._endStep <n>` | `debug` | 1 par step |
| **`app/sdk/gameSession.coffee` 1709** | `GS._executeActionForStep -> <type> <index>` | `debug` | **1 par action, sous-actions comprises** |

⚠️ **La dernière est la seule qui compte vraiment.** `_executeActionForStep` est appelée pour **chaque** action de l'arbre. Donc **le volume du journal ne suit pas le nombre de coups du joueur : il suit la taille des conséquences.** Un coup banal fait neuf lignes ; une carte qui tue trois pièces à râle d'agonie en fait des dizaines. Et il n'y a aucun moyen de couper cette ligne-là sans couper les huit autres, puisque `debug` n'est pas filtrable.

**Et ce n'est pas seulement le coup du joueur.** Un *step* est créé pour toute action de haut niveau, les automatiques comprises (`app/sdk/gameSession.coffee` 1604-1618) : le début de tour, la pioche, la fin de tour. Un tour en produit donc plusieurs, avant même que le joueur ait touché à quoi que ce soit.

**Un coup refusé laisse une ligne — mais pas celle qu'on croit.** Côté serveur, la ligne qui l'aurait dit est **commentée** (`server/game.coffee` 1262). Côté **moteur**, elle est vivante (`app/sdk/gameSession.coffee` 2002, au niveau `log`) :

```coffee
Logger.module("SDK").log "[G:#{@.gameId}]", "GS.validateAction INVALID ACTION: #{action.getLogName()} / VALIDATED BY: #{validatorType} / MESSAGE: #{validationMessage}"
```

Comme le moteur tourne **dans** le serveur de partie, la ligne sort bien. **C'est leur moteur qui journalise, pas leur serveur** — ce qui est l'inverse exact de notre ADR-02.

**Ce qui ne produit rien, et c'est heureux.** Le serveur envoie le temps restant **chaque seconde** (`server/game.coffee` 773 et 851). Ce message-là ne passe pas par la branche qui journalise (`emitGameEvent` ne parle que pour les *steps*, ligne 982) : **aucune ligne par seconde.** En revanche, une partie **regardée** par des spectateurs fait tourner un second battement toutes les 500 ms qui, lui, écrit une ligne `debug` (`server/game.coffee` 862 et 966).

**Par partie**, en plus des coups : l'arrivée de chaque joueur (170, 217, 263), la fin de partie et ses mises à jour (1317, 1322, 1408, 1484), l'archivage (1429-1441 puis les quatre lignes de `worker/jobs/archive-game.coffee` 23, 40, 41, 44). Une quinzaine de lignes, nommées — un titre en toutes lettres marque la fin, `server/game.coffee` 1317 :

```coffee
Logger.module("GAME-OVER").log "[G:#{gameId}]", "---------- ======= GAME #{gameId} OVER ======= ---------".green
```

### 3.8 Comment on retrouvait une partie précise

**Il faut distinguer deux choses qu'on peut vouloir retrouver**, et elles ne se trouvent pas au même endroit.

**Pour retrouver *ce qui s'est passé* dans une partie**, on n'ouvre pas le journal technique : on ouvre **l'archive de la partie**, et le chemin est le suivant (détaillé dans l'autre étude, résumé ici parce que c'est la réponse à la question).

1. La partie en cours vit dans **Redis** — *une base de données en mémoire, très rapide, où les clés s'effacent toutes seules au bout d'un temps donné* —, compressée, sous la clé `<environnement>:games:<identifiant>` (`server/redis/r-gamemanager.coffee` 10-11 et 51-61), avec **72 heures** d'espérance de vie (`config/config.js` 193-197).
2. À la fin, une tâche de fond envoie l'archive sur **S3** — *le service de stockage de fichiers d'Amazon* — sous `<environnement>/<identifiant>.json`, compressée (`worker/upload_game_to_s3.coffee` 37 et 43-52).
3. Et une **ligne d'index** est écrite en base Postgres, table `games` : l'identifiant, le type, la version du jeu, qui a gagné, les deux joueurs, les deux decks, la durée, et **l'adresse de l'archive** dans la colonne `game_data_json_url` (`server/lib/data_access/games.coffee` 76-100 ; la table est créée dans `server/migrations/20150716164611_create_schema.js`).

Donc : **une requête SQL sur `games` trouve la partie, et l'archive est au bout d'une adresse.** C'était faisable en pratique, et c'est ce que faisait leur outil de rapport — `cli/analytics_cli.coffee` ligne 138 est une simple requête `knex("games").where('created_at', …).count()`.

**Pour retrouver *ce que le serveur a vécu* pendant cette partie — une panne, une lenteur —**, la réponse est beaucoup moins bonne.

- Il faut ouvrir **CloudWatch**, choisir **le bon groupe de journaux parmi quatre** (`api`, `game`, `sp`, `worker`), et chercher le texte `[G:<identifiant>]`.
- **Ce préfixe est tapé à la main dans chaque message.** `server/game.coffee` en compte des dizaines. Rien ne l'impose : les lignes 581, 615, 659 emploient un module nommé `"..."`, et les lignes 538, 544, 548 n'ont **pas** le préfixe du tout.
- ⚠️ **Et la recherche par numéro de coup ne marche pas.** Les messages sont coloriés par le paquet `colors`, qui ajoute des codes invisibles autour des mots (`server/game.coffee` ligne 8, et `app/common/logger.coffee` 139-153 pour le préfixe). Ligne 983, le numéro du coup est écrit `#{eventData.step?.index?.toString().yellow}` : le journal porte donc `step ␛[33m7␛[39m`, où `␛[33m` est le code qui dit « en jaune ». **Chercher `step 7` dans CloudWatch ne trouve rien**, parce que les codes de couleur sont entre les deux mots. Je le déduis de la lecture du code ; je ne l'ai pas vérifié sur un journal réel.
- **Au-delà de sept jours, il n'y a plus rien** (§3.2).

**Les deux journaux ne se croisent pas**, et c'est le constat central de cette étude. L'archive de la partie porte des numéros de coups et des heures ; le journal technique porte des phrases où le numéro de coup est illisible. Rien ne permet de dire *« voici le coup 7, et voici ce que le serveur faisait à cette seconde-là »* autrement qu'à l'œil, sur l'heure.

### 3.9 Le journal des requêtes HTTP : désactivé deux fois

`server/middleware/basic.coffee` branche **morgan** — *une bibliothèque qui écrit une ligne par requête HTTP reçue* — au format Apache (ligne 45), vers le journal maison (lignes 13-16). Mais la ligne 15 ne l'écrit **que** si le réglage `expressLoggingEnabled` est vrai, et ce réglage est à `false` par défaut (`config/config.js` 194-198) et **n'est passé à aucun service déployé**.

Et du côté du répartiteur de charge — *la machine d'entrée qui distribue les requêtes aux serveurs* —, le journal des requêtes est **explicitement coupé** (`terraform/modules/load_balancer/load_balancer.tf` 9-12) :

```hcl
access_logs {
  enabled = false
  bucket  = ""
}
```

**Donc en production, aucune requête HTTP n'était journalisée, ni par l'application ni par l'infrastructure.** Morgan reste installé et exécuté à chaque requête, pour jeter son texte.

### 3.10 Le défaut qui m'a le plus frappé : les erreurs 500 ne sont pas journalisées

`server/middleware/errors.coffee` lignes 10-21 est l'attrape-tout du serveur web : la dernière chose qui voit une requête qui a échoué. Son travail est d'écrire l'erreur et sa pile d'appels.

```coffee
module.exports.logError = (err, req, res, next) ->
  err.status = err.status || 500

  # don't log 4xx outside of localdev
  if (config.get('env') != 'development' && err.status >= 400 && err.status <= 500)
    return next(err)

  Logger.module("EXPRESS").log "ERROR: #{err.status} #{err.message} for client #{req.ip}"
  Logger.module("EXPRESS").log err.stack
```

Le commentaire dit *« ne pas journaliser les 4xx hors du poste de développement »* — les **4xx** étant les erreurs dont le **client** est responsable : une page qui n'existe pas, un mot de passe faux. L'intention est juste : ces erreurs sont nombreuses et sans intérêt.

**Mais la condition écrite est `err.status <= 500`, bornes comprises.** Elle attrape donc aussi le **500**, qui est l'erreur dont **le serveur** est responsable — celle qu'on veut absolument voir. Et comme la ligne 12 met `500` par défaut à toute erreur qui n'a pas de code, **une exception non prévue dans une route du serveur web ne laissait, en production, aucune ligne de journal.** Seules les erreurs 501 à 599 étaient écrites, et elles sont rares.

Résultat : le serveur web pouvait rendre des 500 en rafale, l'alarme sur les 5xx du répartiteur de charge envoyait un courriel (`terraform/modules/alarms/load_balancer/main.tf` 30-34), et le journal ne disait **pas lesquelles**.

⚠️ **C'est un défaut d'une seule borne d'intervalle, invisible à la relecture, qui annule la moitié de l'intérêt du journal.** Je le déduis de la lecture ; je ne l'ai pas exécuté.

### 3.11 Ce qui réveillait quelqu'un, et ce qui ne le réveillait pas

Onze alarmes, toutes décrites dans `terraform/staging/alarms.tf` et `terraform/modules/alarms/` :

| Sur quoi | Ce qu'elle surveille |
|---|---|
| le répartiteur de charge | des serveurs qui ne répondent plus · **des 5xx en nombre** |
| chacun des quatre services | le processeur · la mémoire |
| Redis, Postgres | le processeur · la mémoire |
| la facture | le montant estimé du mois · le trafic sortant |

Elles partent toutes vers **une adresse de courriel** (`terraform/staging/alarms.tf` 1-4, module `email_sns_topic`).

⚠️ **Et aucune ne regarde le contenu d'un journal.** J'ai cherché `metric_filter` et `log_metric` dans tout `terraform/` : rien. Donc *« le nombre de parties qui finissent en erreur a triplé »* ou *« une exception apparaît mille fois par heure »* ne pouvait déclencher aucune alerte. On ne surveillait que la **santé des machines** et la **facture**, jamais la santé du **jeu**.

### 3.12 Le troisième journal : ce que le navigateur raconte de la partie, et il est mort aussi

À côté du journal technique et de l'archive de partie, il y a une troisième chose, et c'est la seule qui parle du **joueur** : `app/common/analytics.coffee` (102 lignes), un répartiteur qui envoie des événements nommés à une liste de destinations, avec cinq degrés d'importance (`analyticsEventPriority.coffee`).

Ce que le navigateur envoyait, et quand :

| Quand | L'événement | Ce qu'il porte |
|---|---|---|
| **à chaque carte jouée** | `played card` | la partie, l'identifiant de la carte, le numéro du tour (`analyticsTracker.coffee` 90-97) |
| à chaque carte remplacée, à chaque carte du mulligan | `replace card`, `mulliganed card` | la même chose (99-118) |
| **à la fin d'une partie** | `played game` | la durée en secondes, le nombre de tours, le type de partie, l'issue, qui commençait, s'il a abandonné, les deux factions, les deux généraux, le coût du deck (60-77) |
| **quand le joueur et le serveur ne sont plus d'accord** | `player desync` | rien que son nom (`app/application.coffee` 2026) |
| à chaque fin de tour | — | *« Not tracking anything yet »* (131) |

**Sa seule destination est désactivée en dur.** `app/common/analyticsModules/loggerAnalyticsModule.coffee` ligne 7 :

```coffee
@_deactivate: true
```

et `analytics.coffee` 28-29 ne l'ajoute à la liste que si `isActive()` répond oui. Elle répond toujours non. Ce module ne faisait d'ailleurs qu'imprimer dans la console (lignes 16-28).

Il reste donc : un répartiteur, cinq degrés d'importance, des catégories, une vingtaine d'appels bien placés dans le code du jeu — **et zéro destination**. Dans la version fermée, ces événements partaient visiblement vers un service extérieur, retiré avant la publication. Ce qui est publié est une **tuyauterie sans sortie**.

⚠️ **Et c'est la moins défendable des trois.** Ces comptes rendus étaient envoyés par le **navigateur**, donc par le camp qui n'est pas digne de confiance — alors que le serveur avait toutes ces informations sous la main. *« La partie a duré 312 secondes »* calculé chez le joueur n'est pas une mesure, c'est une déclaration.

### 3.13 Le dernier endroit où regarder : l'écran des tâches de fond, pas déployé

`worker/worker-ui.coffee` (25 lignes) lance l'écran de **kue** — *la file de tâches de fond qu'ils employaient, posée sur Redis* — sur le port 4000. C'est là qu'on voit les tâches qui ont échoué, avec leur message d'erreur.

Il est dans la description des conteneurs avec la mention `profiles: [donotstart]` (`docker-compose.yaml`), c'est-à-dire **« ne pas démarrer par défaut »**. Et il n'est **pas** dans les services déployés : `terraform/staging/ecs.tf` n'en déclare que cinq, et celui-là n'y est pas.

Donc en production, une tâche d'archivage qui échoue laissait **une seule ligne** dans le journal du worker (`worker/worker.coffee` 30-33) :

```coffee
worker.on "job failed", (id, errorMessage) ->
  Logger.module("WORKER").error "[J:#{id}] has failed: #{errorMessage}".red
```

— le numéro de la tâche, et son message. Pas l'identifiant de la partie, pas la pile d'appels. Et **pas d'écran pour la relancer.** Le détail de la tâche était bien dans Redis… mais la tâche d'archivage est créée avec `removeOnComplete(true)` (`server/game.coffee` 1441) : effacée dès qu'elle réussit. Celles qui échouent restent, mais sans écran pour les voir.

⚠️ **Et l'archivage est précisément ce qui met l'archive à l'abri.** Une tâche d'archivage qui échoue sans qu'on s'en aperçoive laisse la partie dans Redis, où elle **s'effacera toute seule 72 heures plus tard** (§3.8). Trois jours de silence suffisaient à perdre définitivement une partie. Je n'ai aucune preuve que ça soit arrivé ; la possibilité, elle, est dans le code.

### 3.14 Ce qu'ils ont tout de même bien fait, et qui vaut d'être pris

Quatre choses, en contraste avec tout ce qui précède.

**La version du jeu est écrite sur chaque partie, au moment où la partie naît.** `worker/creategame.coffee` ligne 14 lit `version.json`, et la ligne 64 l'écrit sur la partie : `newGameSession.version = version`. Elle se retrouve ensuite dans la colonne `games.version` (`server/lib/data_access/games.coffee` 77) et dans `user_games.game_version` (`worker/creategame.coffee` 106 et 123). C'est exactement ce qu'il faut pour savoir, des mois plus tard, **quel moteur a produit cette partie**.

⚠️ *Une nuance : la version écrite sur un rejeu **partagé** est celle du jour du partage, pas celle de la partie — `server/lib/data_access/games.coffee` ligne 259 pose `version: config.version`, lu au moment du partage. Et l'étude précédente a relevé que la version écrite n'est **jamais relue** au rejeu.*

**Un identifiant unique, ordonné dans le temps, qui suit la partie partout.** Vingt caractères, fabriqués par `generatePushID` (`server/redis/r-gamemanager.coffee` 38-42). C'est la clé dans Redis, le nom du fichier sur S3, la clé primaire en base, et le texte qu'on cherche dans le journal.

**Un compteur de coups sert de détecteur de désaccord.** Le serveur envoie, avec le temps restant, **le nombre de coups qu'il a joués** (`server/game.coffee` 849-851). Le navigateur compare avec le sien ; s'il est en retard pendant plus de dix secondes, il dit au joueur de se reconnecter (`app/application.coffee` 2039-2052). **Un seul nombre, et il prouve que les deux côtés racontent la même partie.** C'est l'idée la plus réutilisable de tout le dépôt.

⚠️ **Mais le serveur n'écrit rien quand ça arrive.** Le désaccord est détecté deux fois — par le serveur quand il refuse une action qu'un joueur croyait légale (`server/game.coffee` 1270-1272, le champ `desync`), et par le navigateur sur le compteur — et dans les deux cas **aucune ligne de journal côté serveur**. La seule trace était un compte rendu nommé `player desync`, envoyé par le navigateur à un service désactivé (§3.12). **La pire panne possible d'un jeu en réseau ne laissait aucune trace.**

**La partie est enregistrée à chaque fin de tour, pas à chaque coup, et avec un demi-délai.** `server/game.coffee` 1215-1222 : l'enregistrement est repoussé de 500 ms *« pour ne pas retarder l'envoi du coup aux joueurs »*. C'est le compromis que la story 4.2.1 a déjà retenu (option B).

---

## 4. Le tableau : chaque journal, qui l'écrit, où il va, comment on le retrouve

| Le journal | Qui l'écrit | Où il va | Ce qu'il porte | Combien de temps | Comment on le retrouve | Était-il vivant ? |
|---|---|---|---|---|---|---|
| **le journal technique** | les 4 programmes serveur, **et le moteur** | ce qu'ils impriment → le conteneur → **CloudWatch**, un groupe par programme | des phrases pour un humain, avec `[G:<identifiant>]` tapé à la main, et des codes de couleur | **7 jours** *(`ecs_service/main.tf` 106)* | ouvrir le bon groupe sur quatre, chercher le texte de l'identifiant | **oui — c'est le seul** |
| **l'archive d'une partie** | le serveur de partie, puis une tâche de fond | **Redis** compressé *(72 h)*, puis **S3** compressé *(pour toujours)* | tout : la mise en place, les coups, leurs conséquences, les heures | Redis **72 h** · S3 **sans limite** | construire l'adresse depuis l'identifiant | **oui** |
| **l'index des parties** | la tâche d'archivage | **Postgres**, table `games` ; une ligne par joueur dans `user_games` ; et en plus dans **Firebase** | qui, quand, la version, le vainqueur, les decks, la durée, **l'adresse de l'archive** | sans limite | une requête SQL | **oui** |
| **les mouvements de souris** | le serveur de partie | Redis puis **S3**, `<env>/ui_events/<identifiant>.json` | chaque survol, chaque sélection, chaque émote, horodatés | Redis 72 h · S3 sans limite | adresse construite depuis l'identifiant | **oui** |
| **les requêtes HTTP** *(morgan)* | le serveur web | le journal technique — **si un réglage est vrai** | une ligne au format Apache par requête | — | — | **non** : réglage à `false`, jamais passé |
| **les requêtes du répartiteur de charge** | l'infrastructure | nulle part | — | — | — | **non** : `enabled = false` |
| **winston → Papertrail** | — | la console **et un service en ligne cherchable** | ce que `console.log` aurait écrit | ce que garde le service | la recherche du service | **non** : `setup` jamais appelée |
| **ce que le navigateur raconte de la partie** | **le navigateur** | une destination qui n'imprime que dans la console | une carte jouée · une partie finie · un désaccord | — | — | **non** : `@_deactivate: true` |
| **les 500 dernières lignes du navigateur** | le navigateur | *devait* partir au serveur | les lignes de console du joueur | — | — | **non** : aucun code ne les envoie, et le journal est éteint en production |
| **l'écran des tâches de fond** | kue | un écran web, port 4000 | les tâches échouées, avec leur message | ce que garde Redis | ouvrir l'écran | **non** : pas déployé |

**Dix journaux conçus. Quatre vivants.** Et des quatre, **un seul** — le journal technique — porte ce qui se passe à la seconde près, avec les deux défauts du §3.8 et du §3.10.

---

## 5. Les verdicts

| # | L'idée de Duelyst | Verdict | Pourquoi |
|---|---|---|---|
| 1 | **Un journal n'est jamais un fichier : le programme imprime, et l'hébergeur enregistre ailleurs** | **PRENDRE** | Un jeu réellement déployé, dont le disque était jetable comme celui de Vercel, n'a jamais écrit un fichier de journal (§3.1). Ça confirme pino, qui imprime par défaut. Ça **condamne** par avance toute idée d'écrire un journal technique dans un fichier au moment où l'on déploiera |
| 2 | **Une ligne de journal est une ligne de JSON**, pas une phrase coloriée | **PRENDRE** — par contraste | Leurs lignes sont des phrases avec des codes de couleur, et chercher un numéro de coup dedans ne marche pas (§3.8). Une ligne de JSON porte des **champs** : on cherche `match = "…"`, pas un morceau de texte. C'est exactement ce que pino fait |
| 3 | **L'identifiant de la partie est un champ, posé une fois, jamais tapé dans la phrase** | **PRENDRE** | Chez eux `[G:<id>]` est retapé des dizaines de fois, et il manque aux lignes 538, 544, 548 (§3.8). `logger.child({ match })` le pose une fois pour toutes. **La story 4.2.0 a déjà raison là-dessus** |
| 4 | **Des niveaux réglables au démarrage, pas dans le code** | **PRENDRE** | 236 lignes de journal commentées à la main, dont **89 sur 165 dans le moteur** (§3.4), parce que la seule façon de faire taire une ligne était de la modifier et de redéployer. C'est l'argument le plus fort en faveur de pino, et il est mesuré |
| 5 | **Un compteur de coups que les deux côtés comparent** | **PRENDRE** | Un seul nombre qui prouve que le joueur et le serveur racontent la même partie (§3.14). Transposable tel quel chez nous : la longueur de la liste des coups joués. Chez eux, personne ne l'écrivait dans le journal quand il divergeait — **c'est ça qu'il faut corriger, pas l'idée** |
| 6 | **La version du jeu écrite sur chaque partie, à sa naissance** | **PRENDRE** | `worker/creategame.coffee` 64. C'est la seule chose qui dit, des mois plus tard, quel moteur a produit cette partie. La story 4.2.0 l'a déjà, sous le nom `engine` |
| 7 | **Un identifiant unique et ordonné dans le temps, clé de tout** | **PRENDRE** | C'est déjà notre cas. À garder quand la base arrivera — avec la réserve de D5 (deux parties peuvent naître la même milliseconde) |
| 8 | **Un compte rendu par partie finie, écrit en base, cherchable en SQL** | **PRENDRE** — à l'Epic 5 | Leur table `games` est ce qui rend une enquête faisable : on trouve la partie par requête, et l'archive est au bout d'une adresse (§3.8). C'est la story 4.2.1 |
| 9 | **Une bibliothèque de journal installée « pour plus tard »** | **IGNORER** | winston + Papertrail : deux dépendances installées, jamais exécutées, trois `# TODO` restés quatre ans (§3.3). **Si on prend pino à la 4.2.0, le même commit doit l'utiliser pour de vrai**, sinon on recopie leur faute |
| 10 | **Un compte rendu de partie envoyé par le navigateur** | **IGNORER** | Deux raisons. Ce système est **mort** chez eux (`@_deactivate: true`, §3.12) : un répartiteur, cinq degrés d'importance, vingt points d'appel, zéro destination. Et surtout le navigateur est **le camp dont on ne se fie pas** : la durée d'une partie et son issue se mesurent sur le serveur, qui les a. Chez nous, les événements du moteur disent déjà tout ça |
| 11 | **Remplacer `console.log` par la bibliothèque** | **IGNORER** | C'est leur astuce de `server/winston.coffee` 44-64, et elle est habile : tout le code existant part ailleurs sans qu'une ligne change. Mais elle rend impossible de savoir, en lisant un fichier, où part une ligne. Notre code est neuf : on appelle le journal par son nom |
| 12 | **Un interrupteur global `enabled`, et un cache des journaux par module** | **IGNORER** — à retenir comme leçon | Les deux ensemble donnent un silence qu'on ne peut plus annuler (§3.6). Avec pino, le niveau est une donnée du journal, pas un interrupteur partagé |
| 13 | **Ne pas journaliser les erreurs dont le client est responsable** | **PRENDRE** — l'intention · **IGNORER** — la condition | L'intention est juste : les 4xx sont nombreuses et sans intérêt. **La condition écrite attrape aussi les 500** (§3.10), donc en production une erreur du serveur ne laissait aucune ligne. La leçon : une borne d'intervalle dans un filtre de journal se teste comme une règle de jeu |
| 14 | **Le moteur journalise lui-même** | **IGNORER** | 165 appels dans `app/sdk/`, dont la ligne qui dit qu'une action a été refusée (§3.7). Notre moteur n'importe rien et n'a pas de `console` (ADR-02, tenu par `npm run typecheck:engine`). Ce qu'il a à dire, il le **rend** : les événements. C'est l'hôte qui écrit |
| 15 | **Une ligne de journal par action du moteur** | **IGNORER** | `gameSession.coffee` 1709 : une ligne par action, **sous-actions comprises** (§3.7). Le volume suit la taille des conséquences, pas le nombre de coups. Chez nous l'équivalent serait une ligne par événement : ça n'a pas de sens, puisque **tous les événements d'un coup tiennent dans une seule ligne de journal de partie** |
| 16 | **Aucune alarme qui regarde le contenu d'un journal** | **IGNORER** — et c'est leur trou | Onze alarmes, toutes sur le processeur, la mémoire et la facture (§3.11). Rien sur *« les parties qui finissent en erreur ont triplé »*. À l'Epic 5, une requête sur la table des parties répondra à ça sans aucun outil de plus |
| 17 | **Les requêtes HTTP journalisées** | **IGNORER** pour le moment | Chez eux, coupé des deux côtés (§3.9). Et chez nous, Vercel montre déjà les requêtes qu'il sert : écrire une ligne de plus par requête ne dirait rien de neuf |
| 18 | **Un écran pour les tâches de fond** | **IGNORER** | Nous n'avons pas de tâches de fond, et nous n'en aurons pas avant longtemps. Mais la leçon vaut : **ce qui met une partie à l'abri ne doit pas pouvoir échouer en silence** (§3.13) — chez eux, trois jours de silence suffisaient à perdre une partie |
| 19 | **Sept jours de conservation du journal technique** | **PRENDRE** — comme ordre de grandeur | C'est le seul chiffre de politique de conservation du dépôt, et il vient d'un jeu qui a tourné des années (§3.2). Il dit une chose utile : **le journal technique est un outil de dépannage à court terme**. Ce qui doit durer, c'est le journal de partie, qui est une donnée |
| 20 | **Garder les 500 dernières lignes chez le joueur pour les joindre à un rapport de bug** | **LIRE** | L'idée est bonne et le code est là (`logger.coffee` 31-36). Mais rien ne les envoie, et le journal est éteint en production, donc l'enregistrement est **inatteignable** (§3.5). À reprendre, écrit autrement, le jour où il y aura un bouton « signaler un problème » — pas avant |
| 21 | **Les mouvements de souris dans un fichier à part** | **IGNORER** | Déjà écarté par l'autre étude. Sans rapport avec retrouver ce que le moteur a fait |
| 22 | **Une archive de partie en lecture publique sur S3** | **IGNORER** | `ACL: 'public-read'` (`upload_game_to_s3.coffee` 48 et 59) : l'archive brute, **avec la main de l'adversaire**, était lisible par quiconque devinait l'identifiant. La story 4.2.1 l'a déjà tranché |

---

## 6. Ce que je propose, et ce que ça dit des deux choix de la story 4.2.0

### 6.1 Les deux choix de la 4.2.0 : Duelyst les **confirme** tous les deux

**pino pour le journal technique — confirmé, et pour une raison mesurée.**

Duelyst n'avait pas de bibliothèque, et ça leur a coûté trois choses concrètes, chacune chiffrée plus haut : **236 lignes de journal commentées à la main** faute de niveau réglable (§3.4), **un numéro de coup introuvable** dans CloudWatch à cause des couleurs (§3.8), et **un identifiant de partie retapé des dizaines de fois**, oublié trois fois (§3.8). Les trois sont exactement ce qu'une ligne de JSON avec des niveaux fait disparaître.

Et le choix de **ne pas** prendre winston est confirmé par l'autre bout : ils l'avaient installé, et il n'a **jamais tourné**.

⚠️ **Mais Duelyst ajoute une condition que la story ne porte pas encore.** Leur faute n'est pas d'avoir mal choisi : c'est d'avoir choisi **sans brancher**. Donc : **le commit qui ajoute pino au `package.json` est celui qui le fait écrire pour de vrai.** Si la 4.2.0 devait livrer le format d'une entrée sans l'écrire nulle part, mieux vaudrait n'installer pino que plus tard.

**Un paquet `packages/match-log` sans dépendance — confirmé, et c'est la bonne frontière.**

Chez eux, le format d'un coup (`app/sdk/step.coffee`) vit **dans le moteur**, et c'est le moteur qui pose l'heure (`step.coffee` 46-48, `addSignature`). Donc leur moteur lit l'horloge, donc il ne peut pas être déterministe — *rendre toujours le même résultat pour la même entrée* —, donc une partie ne se recalcule pas, donc il faut garder toutes les conséquences. **Toute leur architecture découle de cette seule ligne.**

Notre découpage — le **format** dans un paquet sans dépendance, l'**heure** posée par l'hôte, le **moteur** qui ne sait rien de tout ça — coupe cette chaîne au premier maillon. C'est la bonne décision, et leur dépôt en est la démonstration par l'absurde.

### 6.2 Trois choses à ajouter au format d'une entrée

Chacune vient d'un trou de leur dépôt, pas d'une envie.

**Le nombre de coups, sur chaque ligne.** C'est leur `stepCount` (§3.14), le seul nombre qui prouve que deux côtés racontent la même partie. La story 4.2.0 a déjà un champ `n`, le numéro du coup : il suffit. **Ce qui manque, c'est de l'écrire quand il ne correspond pas** — voir ci-dessous.

**Une entrée qui dit que deux côtés ne sont plus d'accord.** Chez eux, le désaccord était détecté deux fois et journalisé zéro fois (§3.14). C'est la pire panne possible d'un jeu en réseau, et et c'est celle dont ils n'avaient aucune trace.

| En français | En anglais | Où |
|---|---|---|
| les deux côtés ne racontent plus la même partie | `desync` — une entrée du journal : le coup que l'hôte attendait, celui qu'on lui a envoyé | `packages/match-log` |

**Ce que je propose de ne PAS ajouter : une entrée par événement du moteur.** C'est leur ligne 1709, une par action, sous-actions comprises (§3.7). Chez nous, **tous les événements d'un coup tiennent dans le champ `events` d'une seule entrée**. Un coup, une ligne. C'est le bon grain, et c'est ce que la story propose déjà.

### 6.3 Trois règles pour le journal technique, chacune contre une faute mesurée

**L'identifiant de la partie n'est jamais dans la phrase.** Il est un champ, posé une fois (`logger.child({ match })`). *Contre §3.8 : un préfixe tapé à la main, oublié trois fois.*

**Aucune couleur, aucun caractère invisible, dans ce qui part en production.** `pino-pretty` est pour le terminal du développeur, et pour lui seul. *Contre §3.8 : `step ␛[33m7␛[39m`, qu'on ne retrouve pas.*

**Un filtre qui décide de ne pas journaliser quelque chose est une règle, et une règle se tient par un test.** Le filtre de Duelyst se trompait d'une borne et avalait toutes les erreurs du serveur (§3.10). Si la 4.2.0 écrit *« on ne journalise pas tel refus »*, c'est un test, nommément — et conformément à `.claude/rules/build-test-dev-commands.md`, un **cas témoin** : le même cas, sans la condition, qui doit écrire la ligne.

### 6.4 Et ce qu'il faudra décider quand il y aura un serveur — **pas maintenant**

Duelyst répond très bien à la question *« où atterrissent les lignes »*, et sa réponse ne se transpose pas directement, parce que leur hébergement n'est pas le nôtre. Ce qui se transpose, c'est **la forme** de la réponse :

| Ce qu'ils avaient | Ce que ça veut dire chez nous |
|---|---|
| **le programme imprime, le conteneur lit et envoie ailleurs** | ⚠️ **ce n'est PAS identique sur Vercel.** Vercel **affiche** ce qu'une route imprime ; il n'en garde rien par défaut. Pour que les lignes survivent, il faut brancher un *log drain* — *un service extérieur à qui Vercel recopie les lignes*. **Il y a donc quelque chose à construire, et ce n'est pas le code : c'est le branchement** |
| **CloudWatch, 7 jours** | ⚠️ **chez nous, il n'y a pas de « 7 jours » du tout tant qu'on n'a rien branché.** Une ligne imprimée par une route Vercel s'**affiche** et ne se garde pas. Les sept jours de Duelyst sont donc un **objectif** à atteindre, pas un acquis. ⚠️ **Je n'ai pas vérifié ce que les offres de Vercel gardent au 2026-11-29**, et je ne l'invente pas : c'est à lire sur leur documentation le jour où ça compte |
| **un groupe de journaux par programme, qu'on ouvre un par un** | ⚠️ **le piège à éviter.** Chez nous, l'application Next.js et le serveur Colyseus seront deux endroits, hébergés séparément. Si leurs journaux ne se croisent pas, on refait leur §3.8 |
| **winston → Papertrail, jamais branché** | la question qui se pose au même moment : faut-il envoyer les lignes vers un service qui les garde et les cherche ? Vercel appelle ça un *log drain*. **Rien n'oblige à trancher avant qu'il y ait un serveur** — mais pino est précisément ce qui rend ce branchement possible sans toucher au code, et c'est un argument de plus en sa faveur |
| **onze alarmes, zéro sur le contenu du journal** | à l'Epic 5, une requête sur la table des parties répond à *« combien finissent en erreur »* sans aucun outil de plus. **Le journal de partie est notre outil de surveillance** ; le journal technique ne l'est pas |

---

## 7. Ce que notre graine change — ce qu'on peut cesser de journaliser

**Le fait.** Leur tirage au sort est `Math.random()`, sans graine — *un nombre de départ à partir duquel tous les tirages suivants sont calculés, donc reproductibles* (`app/sdk/gameSession.coffee` 2431-2435, cité par l'autre étude). Rejouer les mêmes coups ne redonnait **pas** la même partie. Nous avons une graine, rangée dans la partie (ADR-18).

**Ce que ça leur a coûté, en une chaîne de conséquences.** Comme un coup ne se recalcule pas, il faut garder **toutes ses conséquences** → donc l'arbre des actions sous chaque coup → donc l'état entier de la partie, puisque les objets se pointent les uns les autres → donc 150 lignes pour relire une archive (`gameSession.coffee` 3418-3567, mesuré par l'autre étude) → donc une archive trop grosse pour être écrite à chaque coup → donc **un enregistrement à chaque fin de tour seulement** → donc **un serveur qui tombe au milieu d'un tour perd ce tour.**

**Chez nous, la chaîne est coupée au premier maillon.** Un coup se recalcule : il suffit de garder **ce qui a été décidé** — la mise en place, la graine, les cartes, les réglages, et la liste des coups.

| Ce qu'ils journalisaient | Chez nous | Pourquoi |
|---|---|---|
| l'arbre complet des conséquences d'un coup | **rien** — on le recalcule | la graine le rend identique à chaque fois |
| l'état de la partie à chaque fin de tour | **rien** | il se recalcule depuis la mise en place et les coups |
| le résultat de chaque tirage au sort | **rien** — la graine seule | deux nombres (la graine, et combien de tirages ont été faits) ne peuvent pas se contredire ; un état rangé à côté, si |
| les coups joués, dans l'ordre | **ça, et c'est tout ce qui fait foi** | — |
| l'heure de chaque coup | **oui**, posée par l'hôte | elle ne se recalcule pas, et c'est la seule chose qui relie une ligne du journal de partie à une ligne du journal technique |

**Et il y a une chose que la graine ne donne pas gratuitement, et qu'il faut garder exprès.** *« Les conséquences se recalculent »* est vrai **tant que le moteur ne change pas**. Le jour où une règle bouge, une partie gardée se rejoue **autrement**, en silence : le même coup qui tuait ne tue plus.

C'est pour ça que garder `events` et `after` à côté de chaque coup — la décision D3 de la story 4.2.0 — **n'est pas une redondance** : c'est un **contrôle**. Ils ne font pas foi, ils se comparent. Et c'est l'exact inverse de chez Duelyst, où les conséquences étaient **la source** et où la version écrite à côté n'était jamais relue (relevé par l'autre étude, §4 n° 8).

**Donc, en une phrase :** la graine nous permet de journaliser **moins** (pas d'état, pas de conséquences comme source, pas de résultats de tirages) et nous oblige à journaliser **une chose en plus** qu'ils n'avaient pas : de quoi savoir que le rejeu a dérivé.

**Et c'est le même raisonnement qui ferme le trou que l'autre étude a trouvé chez nous** : `SavedMatch` ne porte **pas** les réglages — je l'ai revérifié le 2026-11-29 sur `packages/simulation/src/saved-match.ts`, où les clés sont `id`, `name?`, `position`, `opening`, `decks`, `cards`, `played`, `seed` et `derivedFrom?` — **et pas `rules`**. Les réglages sont relus dans `packages/rules/default.json` à chaque rejeu. Une graine identique et des **réglages différents** donnent une autre partie, exactement comme un moteur différent. **La graine ne vaut que si tout ce qu'elle nourrit est figé avec elle.**

---

## 8. Ce que je n'ai pas pu établir

Dit franchement, parce qu'une question sans réponse vaut mieux qu'une réponse inventée.

1. **Je n'ai rien exécuté.** Tout ce qui précède vient de la lecture. Les quatre affirmations les plus fragiles pour cette raison sont : l'heure figée du §3.6, le silence définitif après un rallumage du §3.6, les codes de couleur qui empêchent la recherche du §3.8, et le filtre qui avale les 500 du §3.10. Les quatre se lisent dans trois lignes de code chacune, mais **aucune n'est mesurée**.

2. **Je ne sais pas ce que pesait une archive de partie.** Il n'y a aucune partie enregistrée dans le dépôt — j'ai cherché tous les fichiers JSON, les plus gros sont des traductions. Donc je ne peux pas dire si une archive faisait 50 ko ou 5 Mo, et donc je ne peux pas dire **ce que ça coûterait chez nous**. Pour le savoir, il faudrait jouer une vraie partie chez nous et mesurer — c'est à faire dans la story 4.2.0, pas dans une étude.

3. **Je ne sais pas combien de lignes de journal une partie produisait vraiment.** J'ai le compte des appels **écrits** (§3.4) et la liste de ceux qui sont sur le chemin d'un coup (§3.7), mais le nombre dépend de la taille de chaque enchaînement de conséquences, et il n'y a pas de partie à lire.

4. **Je n'ai lu que l'infrastructure de l'environnement de pré-production** (`terraform/staging/`). Il n'y a pas de dossier `production/` dans le dépôt. Les sept jours de conservation, les quatre groupes de journaux et l'absence d'alarme sur le contenu valent pour la pré-production ; **je ne peux pas affirmer que la production du jeu en 2017 était réglée pareil**, et c'est une réserve sérieuse, parce que le jeu publié en CC0 est ce qui restait après qu'on en ait retiré ce qui était propre à l'éditeur.

5. **Je ne sais pas où partaient ces comptes rendus dans la version fermée.** Le répartiteur et les points d'appel sont là ; la destination a été retirée. Les cinq degrés d'importance suggèrent un service payant à la mesure, mais c'est une déduction.

6. **Je n'ai pas vérifié la durée de conservation des journaux de Vercel au 2026-11-29.** Je sais qu'elle est courte et qu'elle dépend de l'offre ; je ne donne pas de chiffre que je n'ai pas lu. À faire le jour où quelqu'un compte dessus.

7. **Je n'ai pas cherché s'ils échantillonnaient ou limitaient le débit du journal** autrement qu'en commentant des lignes. Je n'ai rien trouvé en lisant ; je n'ai pas cherché systématiquement.

---

## 9. Ce qui reste à trancher par l'utilisateur

1. **pino à la 4.2.0, ou plus tard ?** ⚠️ **Et d'abord : pino ne répond qu'à la moitié de la question.** Il **met en forme une ligne et l'imprime** ; il ne garde rien. Savoir *où les journaux atterrissent* demande, en plus, de dire **qui lit ces lignes imprimées et où elles sont enregistrées** — et sur Vercel, la réponse d'aujourd'hui est *« nulle part »* tant qu'aucun service extérieur n'est branché. Duelyst confirme le choix de la bibliothèque et ajoute une condition : **ne pas l'installer sans l'utiliser** (verdict n° 9). Deux lectures se défendent. **Installer maintenant** : la 4.2.0 a de quoi l'employer pour de vrai — le journal de partie qui n'arrive pas à s'écrire, le coup qui casse la partie — et la commande imprime déjà sur la sortie d'erreur. **Attendre le serveur** : aujourd'hui il n'y a pas de production, donc aucune ligne ne part nulle part, et le terminal du développeur se lit très bien sans bibliothèque. **Je recommande d'installer maintenant**, parce que le format des lignes est précisément ce qui coûte cher à changer plus tard.

2. **La durée de conservation d'un journal de partie en base** — c'est D6 de la story 4.2.1, encore ouverte. Duelyst donne deux repères : **sept jours** pour le journal technique, et **sans limite** pour l'archive d'une partie. Je recommande la même asymétrie : le journal technique est un outil de dépannage, le journal de partie est une donnée du joueur.

3. **Les réglages dans le journal d'une partie** (§7, dernier paragraphe). L'autre étude le recommandait déjà ; celle-ci le confirme par un autre chemin — une graine ne sert à rien si ce qu'elle nourrit n'est pas figé avec elle. C'est un trou **ouvert aujourd'hui** dans `packages/simulation/src/saved-match.ts`.

4. **Faut-il une entrée de journal pour « les deux côtés ne sont plus d'accord »** (§6.2), ou cette question attend-elle le serveur ? Elle n'a de sens que quand il y a deux côtés. Mais le mot et le champ coûtent moins cher à poser maintenant, avec le reste du format, qu'à ajouter après.
