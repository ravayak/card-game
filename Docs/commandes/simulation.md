# La simulation dans le navigateur — `/simulation` et `/cards`

> Arrivée avec la [story 4.1.1](../../implementation-artifacts/STORY-4.1.1-la-simulation-sur-une-page.md), le 2026-10-25.

**Tout ce que [`npm run match -- --scope local`](./match.md) et [`npm run replay -- --scope local`](./replay.md) font, dans une page** — avec le même plateau en texte et les mêmes verbes, **sur la même base**. Une partie commencée au terminal s'ouvre ici, et l'inverse, à condition que la page lise le même environnement — sa liste déroulante en haut à droite choisit `local` ou `prod`, comme `--scope`.

```bash
npm run dev
```

puis **<http://localhost:3000/simulation>**.

## Ce qu'on y voit

> Refaite à la [story 4.1.3](../../implementation-artifacts/STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md), après la recette à la main du 2026-10-25, puis **reprise le 2026-10-26** — voir l'annexe de cette story.

```
La simulation                                              --scope [ local ▾ ]

┌─ Les commandes                    ▾ ─┐  ┌─ Les mots du moteur          ▾ ─┐
│ Cliquez sur un exemple : il s’écrit  │  │ 17 listes · 181 mots · le détail │
│ dans le champ du bas.                │  │ est dans Docs/moteur/reference.md│
└──────────────────────────────────────┘  └──────────────────────────────────┘
        ↑ repliées au départ ; dépliées, un dépliant par verbe

┌─ 1 · Choisir un début de partie ─────────────────────────────────────────┐
│ Les pièces sont posées et les cartes sont données. Personne n’a joué.    │
│ ┌────────────────────────────┐                                           │
│ │ checkmate-in-the-corner  ▾ │                                           │
│ └────────────────────────────┘                                           │
│ 1 lower · 1 upper · lower commence · 0 terrain · 2 cartes…               │
│ … · seed 2026                                                            │
│ ▸ la position, en toutes lettres        ← repliée : trois lignes de mots │
│ [ écrire la ligne start-game-from ]  [ supprimer ce début de partie ]    │
└──────────────────────────────────────────────────────────────────────────┘

┌─ 2 · Jouer vos parties ──────────────────────────────────────────────────┐
│ Ce sont les vôtres, et vous seul les jouez.                              │
│ ┌──────────────────────────────────────────────────────┐                 │
│ │ le mat du PRD                             [ rejouer ]│                 │
│ │ 01a24585-d150 · 05/12 10:25 · 5 coups                │                 │
│ └──────────────────────────────────────────────────────┘                 │
│ [ mes parties · 3 ]   ← ouvre la fenêtre                                 │
└──────────────────────────────────────────────────────────────────────────┘

   la fenêtre :
   ┌─ Toutes vos parties ───────────────────────────────────────────────┐
   │ Cliquez une partie pour l’ouvrir.                                  │
   │ ☐  le mat du PRD  01a24585-d150   05/12 10:25   5 coups  ✎  ⊞  🗑  │
   │ ☑  01994f12-7a01                  04/12 18:02   0 coups  ✎  ⊞  🗑  │
   │ [ 🗑 supprimer 1 partie ]                                          │
   └────────────────────────────────────────────────────────────────────┘

┌─ 3 · Regarder une partie de démonstration ───────────────────────────────┐
│ Ces parties sont finies. Vous ne pouvez pas y jouer.                     │
│ [ les démonstrations · 1 ]   ← la même fenêtre, sans case ni bouton      │
└──────────────────────────────────────────────────────────────────────────┘

┌─ Revoir « le mat du §11 du PRD » ────────────────────────┐
│ coup 3 sur 54 · une partie de démonstration              │
│ [ ⇤ début ] [ ← back ] [ next → ] [ ⇥ end ]              │
└──────────────────────────────────────────────────────────┘

┌─ ▸ Les cartes en jeu ────────────────────────────────────┐
│ le mat du §11 du PRD — cliquez sur une carte pour la lire │
└──────────────────────────────────────────────────────────┘

┌─ La partie ──────────────────────────────── [ vider ] ───┐
│ > lower consecrate:white                                 │
│   lower consecrates it white                             │
│                                                          │
│        a  b  c  d  e  f  g  h                            │
│    8   .  .  .  .  m  .  .  .                            │
│    1   T  .  .  .  .  .  .  a                            │
│                                                          │
│   turn 1 — lower to play, free · one activation left     │
│   …                                            ▲ ça suit │
└──────────────────────────────────────────────── le bas ──┘

  le mat du PRD >  ▌                              [ jouer ]
  Choisissez une partie, ou commencez-en une.
```

### ⚠️ Deux choses différentes, et il faut les distinguer

| Ce que c'est | Où ça vit | Ce qu'on en fait |
|---|---|---|
| **une partie** | une ligne de la table `match` | elle porte des coups, elle change, on peut l'effacer |
| **un début de partie** | une ligne de la table `match_start` | il ne se joue jamais : on en **commence** une partie |
| **une partie de démonstration** | une ligne de `match` avec `shipped = true`, posée par le fichier de seed | **on la regarde, on n'y joue pas** : un déclencheur de la base refuse tout coup |

C'est pour ça qu'elles sont dans **deux cartes séparées** : *« Pourquoi différencier checkmate-in-the-corner des autres matchs affichés au-dessus ? On n'en comprend pas »* — l'utilisateur, le 2026-10-25, quand elles étaient collées l'une sous l'autre.

**Et ni l'une ni l'autre ne commence quoi que ce soit** : on commence une partie **en tapant `start-game` ou `start-game-from`** dans le champ du bas, comme tout le reste.

| | |
|---|---|
| **1 · choisir un début de partie** | une liste déroulante. Celle qu'on choisit montre **ce qu'elle contient** : les pièces, le camp qui ouvre, le terrain, les objets, les pioches, et **`seed`**, le nombre dont partent tous les tirages *(le mot du code, et c'est voulu : cette page n'a pas de joueur, elle a un testeur, qui lit aussi la colonne `seed` de `match_start` — tranché le 2026-12-06, après « graine 2026 » et « les tirages partent de 2026 », refusés tous les deux)* — tout **compté dans ce qui est enregistré**, rien n'y est écrit. Elle **ne commence rien** : un bouton **écrit** `start-game-from <nom>` dans le champ du bas, et c'est vous qui l'envoyez |
| **supprimer ce début de partie** | un bouton, et une confirmation. Sa ligne s'en va ; les parties déjà commencées depuis elle n'en souffrent pas, chacune en porte sa propre copie ; et un début **livré avec le jeu** ne s'efface pas du tout — la base le refuse *(4.3.1)* |
| **2 · jouer vos parties** *(redessinée le 2026-12-06)* | **la partie ouverte**, en clair — son nom, son identifiant, sa date, ses coups — et le seul bouton qui s'y joue, **rejouer**, grisé quand elle ne porte aucun coup, avec la raison au survol. Il n'y a **plus de liste déroulante** : *« pourquoi on a encore cette liste déroulante de merde ? »* |
| **la fenêtre, `mes parties · N`** | **toutes** les parties, une par ligne. On clique une ligne pour l'ouvrir, et chacune porte **trois boutons** : ✎ renommer, ⊞ en faire un début de partie, 🗑 supprimer. **« en faire un début de partie »** écrit la position **en base**, dans `match_start`, sous un nom qu'on tape, et elle apparaît aussitôt dans la carte du dessus |
| **les cases à cocher** *(4.3.4)* | pour en supprimer **plusieurs d'un coup** : un bouton apparaît, la confirmation **les nomme une par une**, et autant de `delete-game` partent que de parties cochées |
| **3 · regarder une partie de démonstration** *(4.1.7)* | **une troisième carte**, et c'est demandé en ces mots : *« attention la simulation dans l'interface doit faire la différence entre "Vos parties" et les replay prêts à jouer »*. Celles-ci sont **livrées avec le jeu** — `mate-in-nine`, la partie du §11 du [PRD](../PRD.md), du déploiement au mat. **Sa fenêtre n'a ni case à cocher ni bouton** : un seul geste, ouvrir la partie, puis « rejouer ». Renommer et supprimer ne sont même pas dessinés : le paquet les refuserait, et montrer un bouton qu'on refusera est une promesse qu'on ne tient pas |
| **les cartes en jeu** *(4.1.5)* | la main et la pioche de chaque camp, **une pastille par carte**, et **cliquer une pastille ouvre la carte** — son fichier, tel qu'il est écrit dans le dépôt. **Le panneau est replié au départ**, et se déplie d'un clic sur son titre. Demandé en ces mots le 2026-10-28 : *« rajouter un lien par carte dans l'affichage (ou on voir snare, bolt etc) qui ouvre une popup et affiche les caractéristiques de la carte »*. ⚠️ **Les noms ne sont pas cherchés dans le texte affiché** : la page les reçoit en données, sinon `bolt` se ferait attraper au milieu d'un refus et les pastilles disparaîtraient en silence le jour où une phrase change. Le panneau **dit de quelle partie il parle**, parce qu'un rejeu ne parle pas de celle qui est ouverte — et pendant un rejeu, il montre la main **au coup atteint** |
| **la barre du rejeu** | elle n'apparaît que pendant un rejeu, **porte le nom de la partie dans son titre**, et dit **où l'on en est** : `coup 3 sur 54`, **et de quel groupe la partie vient** — « une partie de démonstration », « une des vôtres ». Quatre boutons : début, back, next, end. Flèches ← et → au clavier, hors des champs de saisie |
| **la partie** | **une seule fenêtre**, et tout y passe : la ligne tapée, puis **la réponse entière**, plateau compris, exactement comme au terminal. Elle suit le bas et se remonte pour relire. **Le bouton « vider »** la remet à zéro — c'est de l'affichage : **rien n'est effacé de la base**, la partie garde sa ligne et tous ses coups, et elle reste ouverte |
| **la ligne de saisie** | **le seul endroit où l'on tape**, et elle prend tout : on y écrit **exactement ce qu'on écrit au terminal, sans l'identifiant**. `start-game`, `start-game-from` et `delete-position` y partent **sans rien devant** — ils ne parlent d'aucune partie ouverte |
| **le mémo** | un dépliant par verbe, avec ses paramètres. **Cliquer un exemple le pose dans la ligne du bas**, sans son `<match>` de tête — la page met l'identifiant devant elle-même. **Tous les verbes**, sans exception |
| **l'index des mots du moteur** | les 17 listes et leurs 181 mots, lues du moteur lui-même. Le détail est dans [`Docs/moteur/reference.md`](../moteur/reference.md) |

## Ce qu'on y tape

Les **mêmes mots qu'au terminal**, moins l'identifiant de la partie :

| Au terminal | Dans la page |
|---|---|
| `npm run match -- --scope local start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` | `start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` |
| `npm run match -- --scope local start-game-from checkmate-in-the-corner` | `start-game-from checkmate-in-the-corner` — ou le bouton qui l'écrit |
| `npm run match -- --scope local delete-position checkmate-in-the-corner` | `delete-position checkmate-in-the-corner` — ou le bouton, qui demande confirmation |
| `npm run match -- --scope local <partie> lower consecrate:white` | `lower consecrate:white` |
| `npm run match -- --scope local <partie> show board upper` | `show board upper` |
| `npm run match -- --scope local <partie> at 3 upper endTurn` | `at 3 upper endTurn` |
| `npm run replay -- --scope local --from <partie>` | `replay --from <partie>` |
| `npm run replay -- --scope local next` | `replay next` |
| `npm run match -- --scope local <partie> rename-game "le mat du PRD"` | `rename-game "le mat du PRD"` — ou le bouton |
| `npm run match -- --scope local <partie> save-position mon-essai` | `save-position mon-essai` — ou le bouton **« en faire un début de partie »** |
| `npm run match -- --scope local <partie> delete-game` | `delete-game` — ou le bouton, qui demande confirmation |

### ⚠️ Une seule fenêtre — corrigé le 2026-10-27

*« tout se répète, c'est complètement stupide ???? pourquoi tu n'affiches pas tout dans la même fenêtre ??? »* — l'utilisateur.

Il y en avait **deux** : un plateau redessiné en place, et le journal sous lui. Mais **chaque réponse de la commande porte déjà le plateau** — un `start-game` comme un `endTurn`, et on le voit en lançant `npm run match -- --scope local`. La page le redemandait donc au serveur après chaque ligne, et l'affichait une seconde fois, à l'identique.

Le second affichage est retiré. Ce qu'on y gagne, en plus de l'écran : **un aller-retour au serveur en moins par ligne jouée**.

### ⚠️ Un seul champ, et il prend tout — corrigé le 2026-10-27

*« vire cet input … c'est plus source d'erreurs qu'autre chose, c'est très mal conçu. Quand on démarre une partie on la démarre en tapant toute la commande et non pas seulement "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" dans l'input en faisant "sauter" le start-game !!!! On garde qu'un seul input c'est suffisant pour entrer nos commandes »* — l'utilisateur.

La veille, une carte « Commencer une partie » portait un champ qui prenait une position **sans son verbe** : on y collait `a1:thief@lower/…` et la page ajoutait `start-game` elle-même. C'était une syntaxe de plus, qui n'existe ni au terminal ni dans le mémo.

**Ce champ est supprimé, et la carte avec lui.** Il reste la ligne du bas, qui prend `start-game` et `start-game-from` comme elle prend le reste.

**Les guillemets tiennent quand même, comme dans un shell** — pour `rename-game "le mat du PRD"`, et pour une position tapée au terminal. Une position porte plusieurs pièces séparées par des espaces : sans guillemets, la seconde arriverait là où `start-game` attend le camp qui ouvre, et la commande répondrait *« not a side: e8:mage@upper/hero:mage »*. Les guillemets simples marchent aussi.

**L'identifiant est donné à chaque appel** — la règle de la story 3.8.4 tient mot pour mot : *« `match` ne devine jamais de quelle partie on parle. On le lui dit, à chaque commande. »* C'est la page qui le dit, pas les doigts de celui qui tape. Elle le peut parce qu'elle **reste ouverte**, là où chaque `npm run match -- --scope local` est un processus neuf qui meurt aussitôt et ne retient rien.

**Et sans partie ouverte, elle ne devine rien non plus** : elle le dit sous la ligne — *« Choisissez une partie, ou commencez-en une. »* — et n'envoie rien.

## Sept choses que le terminal ne fait pas

1. **L'identifiant se donne une fois**, en choisissant une partie dans la liste ou en en créant une.
2. **Les lignes déjà tapées se rappellent** — flèche haut et flèche bas, comme dans un shell.
3. **Des boutons écrivent la ligne à votre place** — rejouer, renommer, en faire un début de partie, supprimer, et les cinq verbes du rejeu.
4. **Le mémo est à côté de la ligne**, et ses exemples se recopient d'un clic.
5. **Supprimer demande confirmation**, et la confirmation nomme la partie et son nombre de coups.
6. **Vider remet l'affichage à zéro** sans rien effacer de la base : la partie garde sa ligne et tous ses coups.
7. **Les débuts de partie se lisent et s'effacent** à la souris, avec ce qu'ils contiennent sous les yeux ; au terminal il faut les afficher un par un.

Rien d'autre ne change. **Aucun verbe ne lui appartient** : la page envoie la ligne, le serveur appelle `answer()`, et c'est la même fonction que la ligne de commande appelle.

## La même base que le terminal

Une partie commencée au terminal **s'ouvre dans la page**, et l'inverse :

```bash
npm run match -- --scope local start-game-from checkmate-in-the-corner   # au terminal
#   … on la joue dans la page, jusqu'au mat …
npm run replay -- --scope local --from <partie>                     # et on la relit au terminal
```

Les deux lisent et écrivent **la même base**, dans le même environnement, et il n'en existe aucune copie.

## L'environnement de la base — le choix se fait sur la page

*(Story 4.2.2, réduite à la 4.3 : il y avait deux listes déroulantes, `--store` et `--scope`. L'utilisateur a retiré la première — « tu me vires cette merde puisque la base est le choix par défaut ».)*

En haut à droite, **à côté du titre**, une liste déroulante porte le mot du terminal. *(Elle avait une carte à elle jusqu'au 2026-12-06 : *« ça bouffe un espace totalement déraisonnable »*.)*

| | |
|---|---|
| `--scope` | `local` ou `prod`, et **« choisissez » tant qu'on n'a pas choisi** |

C'est exactement ce que `npm run match -- --scope local` fait, et les deux passent par la **même relecture** : prendre la base sans dire l'environnement est refusé des deux côtés, avec la même phrase — *« --scope local or prod is needed: it is never guessed »*.

Ce que le choix change, tout de suite :

- **la liste des parties** n'est plus la même, donc celle qui était ouverte se referme ;
- un refus qui ne trouve pas une partie dit **où elle aurait dû être** : *« the database — local »*.

> ### ⚠️ Le choix part à chaque fois, il n'est rangé nulle part
>
> Chaque ligne envoyée porte ce mot, comme chaque commande du terminal porte son option. Si le serveur se souvenait, une requête perdue laisserait les deux côtés en désaccord sur l'environnement.
>
> ### ⚠️ Et c'est le serveur qui ouvre la base, jamais le navigateur
>
> Écrire demande la clé de service, qui passe le RLS. Le navigateur n'envoie qu'un mot — `local` —, qui n'est pas un secret.

### Les deux variables, dans `.env.local` à la racine

Les mêmes que pour le terminal, et **le même fichier** : `apps/web/next.config.ts` le lit, parce que Next.js ne lit de lui-même que celui du dossier de l'application.

⚠️ **Il y en avait un second, dans `apps/web/`**, posé par le modèle Supabase, et il portait **l'ancien port 54321** : la page ouvrait une base qui n'existait plus pendant que les commandes ouvraient la bonne. Il a été retiré le 2026-12-01 — **un seul fichier, à la racine**.

## Ailleurs que dans le dépôt — `CARD_SIMULATION`

```bash
CARD_SIMULATION=$(mktemp -d) npm run dev
```

**Depuis la 4.3, cette variable ne détourne plus les parties** : elles vivent en base, et c'est `--scope` qui sépare les environnements. **Depuis la 4.3.1 elle ne détourne plus qu'une chose** : le signet du rejeu, `replay.json`. Un agent qui veut ne rien laisser derrière lui travaille donc **en `--scope local`, et efface ses parties** — voir [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).

## Deux limites, dites franchement

- **Elle ne marche qu'en local.** La base qu'elle sait joindre est celle de la machine : il faut que `npm run db:start` tourne. Une base **déployée** viendra plus tard.
- **Elle ne demande aucun compte.** Le modèle Supabase renvoie vers la connexion tout ce qui n'est ni `/`, ni `/login`, ni `/auth` ; `/simulation`, sa route et `/cards` en sont exemptées (`apps/web/lib/no-account.ts`). C'est un outil de développement sur les fichiers du disque : il n'a pas d'utilisateur.

## L'index des cartes — `/cards`

> Story 4.1.5, demandée le 2026-10-28 : *« un index de toutes les cartes qui s'affichent dans une autre page […] je veux avoir un visuel par classe et par carte avec un dépliant pour chacune des cartes »*.

Une page à côté de celle-ci. **Les 38 cartes du dépôt, rangées par classe**, chacune dans un dépliant qui montre son fichier.

```
the cards                                      38 cartes · 6 classes

┌─ Cartes communes ─────────────────────────────── 17 cartes ─┐
│ ▸ archer           3 generic  unité  v1                     │
│ ▾ bastion          3 generic  unité  v1        [ copier ]   │
│     {                                                       │
│       "id": "bastion",                                      │
│       "cost": { "generic": 3 },                             │
│       "unit": { "coverage": { "shape": "cross",             │
│                               "range": 2 } }                │
│     }                                                       │
└─────────────────────────────────────────────────────────────┘

┌─ Guerrier ───────────────────────────────────────  0 cartes ┐
│ aucune carte pour l'instant                                 │
└─────────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| **les six classes, toutes nommées** | même celles sans carte. Le Guerrier et le Voleur n'en ont aucune au 2026-10-30, et une page qui les cacherait laisserait croire que le jeu en compte quatre. La liste vient du moteur, jamais retapée |
| **la ligne repliée** | l'identifiant de la carte — **c'est son nom, il n'y en a pas d'autre** —, son prix une pastille par couleur, ce qu'elle est *(unité, sort, ou les deux)*, et le numéro de sa version |
| **le dépliant** | **le fichier de la carte, au caractère près** : indenté à deux espaces, coloré, et un bouton qui le copie. Un test tient cette égalité, carte par carte |
| **un dépliant par section** | ouvrir une carte du Mage ne referme pas celle du Druide : on peut comparer deux cartes de deux classes côte à côte |

⚠️ **Rien n'est traduit** : *« de manière brute ce que présente la carte dans le json »*. **Écrire une carte en français est la [story 4.1.6](../../implementation-artifacts/STORY-4.1.6-une-carte-ecrite-en-francais.md)**, et l'utilisateur l'a voulue après celle-ci. La couleur d'un prix s'écrit donc avec le mot de la carte — `3 generic`, `2 white` — et pas « 3 gris » : la liste des couleurs **n'est pas fermée**, elle vient des réglages, et une table de noms français se périmerait en silence à la première couleur ajoutée.

**La même carte s'ouvre depuis la simulation**, en cliquant une pastille du panneau « Les cartes en jeu ».

## Et le vrai plateau ?

Il arrive aux stories 4.3 à 4.5, en Babylon.js. **Cette page garde le texte, pour toujours** : c'est son intérêt. Quand une partie tournera mal en 3D, on voudra la relire ici.
