# STORY 4.2.0 · Le journal de chaque partie, en local

## Statut : ❌ **REMPLACÉE le 2026-11-29** par [STORY 4.2 — Les parties dans la base](./STORY-4.2-les-parties-dans-la-base.md)

> *Garder les parties en local dans un fichier et en déployé dans la base faisait **deux mécanismes pour la même chose**. L'utilisateur l'a tranché le 2026-11-29 : une seule story, une seule porte, et une colonne `scope` pour distinguer les environnements.*

> *Ce document reste comme archive : il porte ce qui a été écrit le 2026-10-27, et la story 4.2 reprend ce qui valait la peine.*

<details><summary>Le texte d'origine</summary>

### Statut d'origine : ⏳ **À VALIDER** — écrite le 2026-10-27, récrite le même jour

*Demandée par l'utilisateur le 2026-10-27 :*

> *« regarde si dans le moteur de jeu, actuellement il produit des logs pour chaque coup joué pour chaque partie. Le but est de pouvoir produire un max de logs en debut sous un ID de match pour que ce soit retrouvé chque coup produit par le moteur pour chaque partie jouée »*
>
> *« ces logs devrront pouvoir être retrouvés que ce soitt si on héeberge notre front sur vercel ou ailleurs. Choisit bien la librairie de logs si toutefois tu juges qu'il en faut une. Inspire toi de ce qui a été fait dans le dossier inspiration notamment dans le jeu duelyst qui a été réellement en prod »*

*Découpée le 2026-10-27, à la demande de l'utilisateur : « on a rien de déployé en local pour le moment à part le moteur et meme pas de colyseus donc comment tu veux la réaliser ? », puis « il faut découper la story ou renvoyer vers une autre story puisqu'elle n'est qu'à moitié réalisable ».*

**Cette story ne fait que ce qui tourne aujourd'hui, sur la machine du développeur.** L'écriture du journal dans une base de données attend le serveur Colyseus, qui n'existe pas encore : elle est la [story 4.2.1](./STORY-4.2.1-le-journal-de-partie-en-base.md).

*« en debut » est lu comme « en debug » : le plus de détail possible quand on cherche un défaut. À confirmer — décision D1.*

## En une phrase

**Chaque coup d'une partie jouée avec `npm run match` ou sur la page `/simulation` — ce qui a été joué, à quelle heure, par quel camp, et tout ce que le moteur a répondu — est écrit dans un fichier rangé avec la partie ; et chaque incident du programme est écrit avec l'identifiant de la partie.**

---

## Les deux journaux

| | **Le journal de partie** — `matchLog` | **Le journal technique** — `logger` |
|---|---|---|
| **Ce qu'il raconte** | **les coups** : qui a joué quoi, à quelle heure, tout ce que le moteur a répondu, et la position d'après | **les incidents du programme** : « le journal de partie n'a pas pu s'écrire », « le moteur a planté sur ce coup », et, en mode `debug`, chaque coup joué |
| **À quoi il sert** | retrouver n'importe quel coup, rejouer la partie | comprendre une panne — y compris une panne du journal de partie |
| **Qui l'écrit** | `npm run match` et la page `/simulation` — les deux programmes qui appellent le moteur aujourd'hui | les mêmes |
| **Où** | `packages/simulation/matches/<id>/match-log.jsonl`, **dans le dossier de la partie, à côté de son `match.json`** | le terminal où tourne `npm run match` ou `npm run dev` |
| **Quand** | à chaque coup, une ligne ajoutée à la fin du fichier | dès qu'un incident arrive |
| **Combien de temps** | tant que la partie existe : `delete` efface tout le dossier, journal compris | jusqu'à la fermeture du terminal |
| **Écrit avec** | notre code, dans `packages/match-log` | la bibliothèque **pino** |
| **Plus tard** | le serveur Colyseus l'écrira dans la base — voir [story 4.2.1](./STORY-4.2.1-le-journal-de-partie-en-base.md) | le serveur Colyseus l'écrira, avec la même bibliothèque |

**Le moteur n'écrit ni l'un ni l'autre.** Il calcule le coup et rend la liste de ce qui s'est passé (ADR-02) ; c'est le programme qui l'appelle qui écrit.

---

## Ce qui existe aujourd'hui — mesuré le 2026-10-27

**Le moteur rend déjà tout ce qu'il faut garder.** `play(match, action)` rend la partie d'après **et la liste des événements** (`Played`, `match/turn.ts:40`). Ces événements s'écrivent en JSON tels quels.

**Chaque partie a déjà son dossier et son `match.json`** — la mise en place, la graine, les cartes et **les lignes tapées**. Mais :

1. **sans les événements**, ni l'heure de chaque coup ;
2. **sans les réglages** : ils sont relus dans `packages/rules/default.json` à chaque rejeu (`packages/simulation/src/on-disk.ts:51`). Changer un chiffre de ce fichier fait rejouer **autrement** toutes les parties gardées, et rien ne le signale *(trouvé par l'étude Duelyst, vérifié le 2026-10-27)* ;
3. **il est réécrit en entier à chaque coup**, au lieu qu'on ajoute une ligne à la fin.

**Aucune bibliothèque de journalisation n'est installée.**

---

## Ce que Duelyst faisait — [`planning-artifacts/etude-journal-de-partie-duelyst.md`](../planning-artifacts/etude-journal-de-partie-duelyst.md)

- **Deux journaux, jamais un seul** : des messages pour déboguer, avec l'identifiant de la partie tapé à la main en tête de chacun ; et la partie entière en JSON, pour la rejouer. C'est la seconde qui servait aux enquêtes.
- **Ils gardaient toutes les conséquences d'un coup parce qu'ils ne pouvaient pas les recalculer** : leur tirage au sort n'avait pas de graine. **Nous, si** (ADR-18) : rejouer les coups redonne exactement les mêmes événements.
- **Ce qu'on ne reprend pas** : leur journal technique maison, sans niveaux, dont l'heure était figée au démarrage.

---

## Ce qu'on construit

### 1. Le journal de partie

**Une ligne par coup, qu'on ne réécrit jamais : on ajoute à la fin.** Chaque ligne est un objet JSON (le format s'appelle JSON Lines).

La première ligne dit comment la partie a commencé :

```json
{"kind":"setup","match":"2026-10-27T07-49-11-053Z","at":"2026-10-27T07:49:11.053Z","engine":"0.4.0","position":"…","opening":"lower","seed":3141592653,"rules":{…},"cards":[…],"decks":{…}}
```

Puis une ligne par coup :

```json
{"kind":"move","match":"2026-10-27T07-49-11-053Z","n":7,"at":"2026-10-27T07:52:40.118Z","by":"lower","action":{"move":{"from":4,"to":12}},"events":[{"moved":…},{"activationsSpent":…}],"after":"<position en notation>"}
```

| Champ | Ce qu'il dit |
|---|---|
| `match` | l'identifiant de la partie — **sur chaque ligne**, pour qu'une ligne seule se retrouve |
| `n` | le numéro du coup, à partir de 1 |
| `at` | l'heure, écrite par le programme qui appelle le moteur |
| `by` · `action` | ce qui a été joué, et par quel camp |
| `events` | **tout** ce que le moteur a répondu, refus compris |
| `after` | la position après le coup — pour lire une partie sans la rejouer |
| `engine` | la version du jeu (`package.json` de la racine) |
| `rules` | les réglages de la partie — ce qui ferme le défaut n° 2 |

**Ce qui fait foi : la mise en place et les actions.** `events` et `after` servent de **contrôle** : au rejeu, on les recalcule et on les compare. S'ils diffèrent, le moteur a changé depuis la partie, et le journal le dit **au coup près**.

**Le format est écrit pour durer** : le serveur Colyseus reprendra ces mêmes entrées, et les rangera dans la base au lieu d'un fichier.

### 2. Le journal technique — pino

**[pino](https://getpino.io)**, version `10.4.0` *(la dernière au 2026-10-27, publiée le 2026-10-02)*, épinglée exactement. `pino-pretty` `13.2.0` pour rendre les lignes lisibles en développement.

- **Une ligne JSON par message**, que n'importe quel hébergeur sait ramasser le jour où le serveur existera : rien à changer de bibliothèque à ce moment-là.
- **Des niveaux**, réglés par une variable d'environnement : `LOG_LEVEL=debug` pour tout voir.
- **L'identifiant de la partie est posé une fois** — `logger.child({ match })` — et il est ensuite sur chaque message. Duelyst le retapait à la main dans chacun.

| Niveau | Ce qu'on lit |
|---|---|
| `debug` | chaque coup : la partie, le numéro, le camp, l'action, **tous les événements** |
| `info` | chaque coup, en une ligne : la partie, le numéro, le camp, l'action, le refus s'il y en a un |
| `warn` | le journal de partie n'a pas pu s'écrire — la partie continue |
| `error` | un coup qui a cassé la partie, avec l'action qui l'a provoqué |

**Écartés** : winston, plus lourd, et que Duelyst avait installé sans s'en servir ; consola, fait pour être lu par un humain, pas trié par une machine ; OpenTelemetry, qui demande un service de plus pour recevoir les messages.

---

## Les frontières

- **`packages/engine` n'importe ni pino ni rien d'autre.** Le test de dépendances le vérifie déjà.
- **`packages/match-log`** porte le format d'une entrée, son écriture en une ligne, sa lecture, et la comparaison au rejeu. **Aucune dépendance, aucun accès au disque** : le serveur Colyseus le reprendra tel quel.
- **`packages/simulation`** écrit le fichier, à côté de `match.json` — c'est déjà lui qui écrit tout le dossier d'une partie (`on-disk.ts`).
- **pino vit dans les programmes qui jouent** : `scripts/match.ts` et la route de `/simulation` (`apps/web/app/api/simulation/`). Jamais dans `packages/`.

---

## Les décisions à trancher

| | La question | Ce que je recommande |
|---|---|---|
| **D1** | « en debut » voulait-il dire « en debug » — le plus de détail possible ? | oui |
| **D3** | Garde-t-on `events` et `after` dans chaque ligne, ou seulement les actions ? | **les garder** : quelques kilo-octets par coup, et ce sont eux qui disent quand un rejeu ne redonne plus la même partie |
| **D4** | `match-log.jsonl` remplace-t-il `match.json` ? | **non, il s'ajoute à côté.** `match.json` porte les lignes **tapées**, dont `/simulation` et `npm run replay` se servent pour revenir à un coup ; fusionner les deux est un chantier à part |

*D2, D5, D6 et D7 portaient sur la base de données : elles sont dans [story 4.2.1](./STORY-4.2.1-le-journal-de-partie-en-base.md), D7 tranchée.*

---

## Les pièges

- **L'heure ne vient jamais du moteur.** Il ne la connaît pas, et c'est ce qui le garde déterministe.
- **Une ligne s'ajoute, elle ne se réécrit pas.** Un programme coupé en plein coup garde tous les coups précédents.
- **Un journal de partie qui n'arrive pas à s'écrire ne casse pas la partie.** L'échec est dit par le journal technique, au niveau `warn`.
- **`npm run match` imprime déjà sa réponse dans le terminal.** Le journal technique écrit donc **sur la sortie d'erreur**, pour ne pas se mêler à ce que la commande répond — et les tests qui lisent cette réponse ne doivent pas bouger.
- **Une partie dérivée** (on rejoue depuis un coup antérieur, et le moteur crée une nouvelle partie) **a son propre journal**, qui commence par sa propre ligne `setup`.
- **Les réglages changés en cours de partie** (`withRules`) devront s'écrire aussi, sur une ligne à part. Personne ne les change encore en partie : la story 4.7 l'écrira.
- **Un agent qui vérifie quelque chose écrit dans un dossier temporaire** (`CARD_SIMULATION`), jamais dans `packages/simulation/matches/`.
- **Les mots neufs** — `matchLog`, `logger`, `MatchLogEntry`… — entrent dans le glossaire de [`.claude/rules/language.md`](../.claude/rules/language.md) dans le même commit.

---

## Les tests attendus

- **Une partie jouée avec `npm run match` écrit une ligne `setup` puis une ligne par coup**, dans l'ordre, `n` montant de 1 en 1 — valeurs écrites en dur dans le test. La même chose pour une partie jouée par la route de `/simulation`.
- **Un refus est une ligne comme une autre**, avec son événement `refused`.
- **Rejouer un journal redonne les mêmes `events` et la même `after`** à chaque coup.
- **Un journal dont un événement a été modifié à la main est signalé au bon coup.** Cas témoin : le même journal non modifié ne signale rien.
- **Changer les réglages par défaut après une partie ne change pas son rejeu.** Cas témoin : un journal sans réglages est refusé.
- **Une ligne illisible au milieu du fichier** est dite avec son numéro, et la lecture ne tombe pas.
- **`delete` efface le journal avec le reste du dossier.**
- **Chaque message de pino porte l'identifiant de la partie** — lu sur la sortie, pas supposé.
- **La réponse de `npm run match` ne change pas** : le journal technique n'y apparaît pas.
- **`packages/engine` n'importe toujours rien.**
- Pour chaque règle neuve : **casser la ligne qui la tient**, et nommer le test qui échoue.

## Ce qui n'y est pas

L'écriture du journal dans une base de données *(serveur Colyseus — [story 4.2.1](./STORY-4.2.1-le-journal-de-partie-en-base.md))* · un écran pour lire un journal · Sentry.

## Critère de fin

Une partie jouée avec `npm run match` ou sur la page `/simulation` laisse, dans son dossier, un `match-log.jsonl` qui dit, coup par coup, ce qui a été joué, à quelle heure, et tout ce que le moteur a répondu ; le rejeu de ce journal signale au coup près un moteur qui a changé ; chaque message du journal technique porte l'identifiant de la partie. `npm test`, `npm run coverage` (100 %), `npm run typecheck` et `npm run typecheck:engine` passent.


</details>
