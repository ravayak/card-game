# La simulation dans le navigateur — `/simulation` et `/cards`

> Arrivée avec la [story 4.1.1](../../implementation-artifacts/STORY-4.1.1-la-simulation-sur-une-page.md), le 2026-10-25.

**Tout ce que [`npm run match`](./match.md) et [`npm run replay`](./replay.md) font, dans une page** — avec le même plateau en texte et les mêmes verbes, **sur les mêmes fichiers**.

```bash
npm run dev
```

puis **<http://localhost:3000/simulation>**.

## Ce qu'on y voit

> Refaite à la [story 4.1.3](../../implementation-artifacts/STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md), après la recette à la main du 2026-10-25, puis **reprise le 2026-10-26** — voir l'annexe de cette story.

```
the simulation                 packages/simulation/matches

┌─ Les situations sauvegardées ─────────┐  ┌─ Les commandes ──────────┐
│ commitées dans le dépôt — on n'en│  │ ▸ start                  │
│ joue aucune, on en commence une  │  │ ▾ start-from             │
│ partie                           │  │    <nom> le nom d'une    │
│ ┌──────────────────────────────┐ │  │      situation           │
│ │ checkmate-in-the-corner    ▾ │ │  │  ┌────────────────────┐  │
│ └──────────────────────────────┘ │  │  │ start-from checkma…│  │
│ 1 lower · 1 upper · lower commence  │  └────────────────────┘  │
│ 0 terrain · 0 objets · 2 cartes… │  │     ↑ clic : remplit la  │
│ a1:thief@lower/hero:thief e8:…   │  │       ligne du bas       │
│ [ écrire start-from checkmate-…] │  │ ▸ delete-position        │
│ [ supprimer la situation ]       │  │ ▸ show · delete · rename │
└──────────────────────────────────┘  ├─ Les mots du moteur ─────┤
                                      │ ▸ les actions        10  │
┌─ Vos parties ────────────────────┐  │ ▸ les refus          30  │
│ ┌──────────────────────────────┐ │  │ ▸ les événements     48  │
│ │ le mat du PRD · 5 coups    ▾ │ │  │ … 17 listes · 181 mots   │
│ └──────────────────────────────┘ │  └──────────────────────────┘
│ 2026-10-25T21-57-31-739Z         │
│ [ rejouer ] [ renommer ]         │
│ [ sauvegarder la position ] [ supprimer ]
└──────────────────────────────────┘

┌─ Les parties de référence ───────┐
│ commitées dans le dépôt — on les │
│ rejoue, on n'y joue pas          │
│ ┌──────────────────────────────┐ │
│ │ le mat du §11 du PRD · 54  ▾ │ │
│ └──────────────────────────────┘ │
│ mate-in-nine                     │
│ [ rejouer ]                      │
│ [ sauvegarder la position ]      │
└──────────────────────────────────┘

┌─ Les cartes en jeu ──────────────────────────────────────┐
│ 2026-10-25T21-57-31-739Z — cliquez une carte pour l'ouvrir│
│ lower   main  [snare] [bolt] [archer]   pioche  —        │
│ upper   main  —                         pioche  —        │
└──────────────────────────────────────────────────────────┘

┌─ Rejeu · coup 3 sur 5 · mate-in-nine · une partie de référence ─┐
│ [ ← back ] [ next → ] [ ⇥ end ] [ show board ] [ full ]   │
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
  LE SEUL ENDROIT OÙ L'ON TAPE — une partie se commence ici
  avec start-from, et la liste complète est à droite
```

### ⚠️ Deux choses différentes, et il faut les distinguer

| Ce que c'est | Où ça vit | Ce qu'on en fait |
|---|---|---|
| **une partie** | `packages/simulation/matches/` — **ignorée par git** | elle porte des coups, elle change, on peut l'effacer |
| **une situation de départ** | `packages/simulation/positions/` — **commitée dans git** | elle ne se joue jamais : on en **crée** une partie |
| **une partie de référence** *(4.1.7)* | `packages/simulation/replays/` — **commitée dans git** | **on la rejoue, on n'y joue pas** : tout ce qui l'écrirait est refusé |

C'est pour ça qu'elles sont dans **deux cartes séparées** : *« Pourquoi différencier checkmate-in-the-corner des autres matchs affichés au-dessus ? On n'en comprend pas »* — l'utilisateur, le 2026-10-25, quand elles étaient collées l'une sous l'autre.

**Et ni l'une ni l'autre ne commence quoi que ce soit** : on commence une partie **en tapant `start` ou `start-from`** dans le champ du bas, comme tout le reste.

| | |
|---|---|
| **les situations sauvegardées** | une liste déroulante. Celle qu'on choisit montre **ce qu'elle contient** : les pièces, le camp qui ouvre, le terrain, les objets, les pioches, la graine — tout **compté dans le fichier**, rien n'y est écrit. Elle **ne commence rien** : un bouton **écrit** `start-from <nom>` dans le champ du bas, et c'est vous qui l'envoyez |
| **supprimer la situation** | un bouton, et une confirmation. Son fichier s'en va ; les parties déjà commencées depuis elle n'en souffrent pas, chacune en porte sa propre copie ; et `positions/` est commité, donc git la ramène |
| **la liste des parties** | une liste déroulante. Le **nom** d'abord, l'identifiant en petit dessous — c'est lui qu'on tape au terminal |
| **rejouer · renommer · sauvegarder la position · supprimer** | quatre boutons sur la partie choisie. **« rejouer » est grisé** quand elle ne porte aucun coup, et dit pourquoi au survol. **« sauvegarder la position »** écrit la position de cette partie dans le dépôt, sous un nom qu'on tape, et elle apparaît aussitôt dans la liste des situations |
| **les parties de référence** *(4.1.7)* | **une troisième carte**, et c'est demandé en ces mots : *« attention la simulation dans l'interface doit faire la différence entre "Vos parties" et les replay prêts à jouer »*. Celles-ci sont **commitées** — `mate-in-nine`, la partie du §11 du [PRD](../PRD.md), du déploiement au mat. **Deux boutons seulement** : « rejouer », et « sauvegarder la position », qui écrit une **situation** et non la partie. Renommer et supprimer ne sont même pas dessinés : le paquet les refuserait, et montrer un bouton qu'on refusera est une promesse qu'on ne tient pas |
| **les cartes en jeu** *(4.1.5)* | la main et la pioche de chaque camp, **une pastille par carte**, et **cliquer une pastille ouvre la carte** — son fichier, tel qu'il est écrit dans le dépôt. Demandé en ces mots le 2026-10-28 : *« rajouter un lien par carte dans l'affichage (ou on voir snare, bolt etc) qui ouvre une popup et affiche les caractéristiques de la carte »*. ⚠️ **Les noms ne sont pas cherchés dans le texte affiché** : la page les reçoit en données, sinon `bolt` se ferait attraper au milieu d'un refus et les pastilles disparaîtraient en silence le jour où une phrase change. Le panneau **dit de quelle partie il parle**, parce qu'un rejeu ne parle pas de celle qui est ouverte — et pendant un rejeu, il montre la main **au coup atteint** |
| **la barre du rejeu** | elle n'apparaît que pendant un rejeu, et dit **où l'on en est** : `coup 3 sur 5`, **et de quel groupe la partie vient** — « une partie de référence », « une des vôtres ». Flèches ← et → au clavier, hors des champs de saisie |
| **la partie** | **une seule fenêtre**, et tout y passe : la ligne tapée, puis **la réponse entière**, plateau compris, exactement comme au terminal. Elle suit le bas et se remonte pour relire. **Le bouton « vider »** la remet à zéro — c'est de l'affichage : rien n'est effacé sur le disque, et la partie reste ouverte |
| **la ligne de saisie** | **le seul endroit où l'on tape**, et elle prend tout : on y écrit **exactement ce qu'on écrit au terminal, sans l'identifiant**. `start`, `start-from` et `delete-position` y partent **sans rien devant** — ils ne parlent d'aucune partie ouverte |
| **le mémo** | un dépliant par verbe, avec ses paramètres. **Cliquer un exemple le pose dans la ligne du bas**, sans son `<match>` de tête — la page met l'identifiant devant elle-même. **Tous les verbes**, sans exception |
| **l'index des mots du moteur** | les 17 listes et leurs 181 mots, lues du moteur lui-même. Le détail est dans [`Docs/moteur/reference.md`](../moteur/reference.md) |

## Ce qu'on y tape

Les **mêmes mots qu'au terminal**, moins l'identifiant de la partie :

| Au terminal | Dans la page |
|---|---|
| `npm run match -- start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` | `start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` |
| `npm run match -- start-from checkmate-in-the-corner` | `start-from checkmate-in-the-corner` — ou le bouton qui l'écrit |
| `npm run match -- delete-position checkmate-in-the-corner` | `delete-position checkmate-in-the-corner` — ou le bouton, qui demande confirmation |
| `npm run match -- <partie> lower consecrate:white` | `lower consecrate:white` |
| `npm run match -- <partie> show board upper` | `show board upper` |
| `npm run match -- <partie> at 3 upper endTurn` | `at 3 upper endTurn` |
| `npm run replay -- --from <partie>` | `replay --from <partie>` |
| `npm run replay -- next` | `replay next` |
| `npm run match -- <partie> rename "le mat du PRD"` | `rename "le mat du PRD"` — ou le bouton |
| `npm run match -- <partie> save-as mon-essai` | `save-as mon-essai` — ou le bouton **« sauvegarder la position »** |
| `npm run match -- <partie> delete` | `delete` — ou le bouton, qui demande confirmation |

### ⚠️ Une seule fenêtre — corrigé le 2026-10-27

*« tout se répète, c'est complètement stupide ???? pourquoi tu n'affiches pas tout dans la même fenêtre ??? »* — l'utilisateur.

Il y en avait **deux** : un plateau redessiné en place, et le journal sous lui. Mais **chaque réponse de la commande porte déjà le plateau** — un `start` comme un `endTurn`, et on le voit en lançant `npm run match`. La page le redemandait donc au serveur après chaque ligne, et l'affichait une seconde fois, à l'identique.

Le second affichage est retiré. Ce qu'on y gagne, en plus de l'écran : **un aller-retour au serveur en moins par ligne jouée**.

### ⚠️ Un seul champ, et il prend tout — corrigé le 2026-10-27

*« vire cet input … c'est plus source d'erreurs qu'autre chose, c'est très mal conçu. Quand on démarre une partie on la démarre en tapant toute la commande et non pas seulement "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" dans l'input en faisant "sauter" le start !!!! On garde qu'un seul input c'est suffisant pour entrer nos commandes »* — l'utilisateur.

La veille, une carte « Commencer une partie » portait un champ qui prenait une position **sans son verbe** : on y collait `a1:thief@lower/…` et la page ajoutait `start` elle-même. C'était une syntaxe de plus, qui n'existe ni au terminal ni dans le mémo.

**Ce champ est supprimé, et la carte avec lui.** Il reste la ligne du bas, qui prend `start` et `start-from` comme elle prend le reste.

**Les guillemets tiennent quand même, comme dans un shell** — pour `rename "le mat du PRD"`, et pour une position tapée au terminal. Une position porte plusieurs pièces séparées par des espaces : sans guillemets, la seconde arriverait là où `start` attend le camp qui ouvre, et la commande répondrait *« not a side: e8:mage@upper/hero:mage »*. Les guillemets simples marchent aussi.

**L'identifiant est donné à chaque appel** — la règle de la story 3.8.4 tient mot pour mot : *« `match` ne devine jamais de quelle partie on parle. On le lui dit, à chaque commande. »* C'est la page qui le dit, pas les doigts de celui qui tape. Elle le peut parce qu'elle **reste ouverte**, là où chaque `npm run match` est un processus neuf qui meurt aussitôt et ne retient rien.

**Et sans partie ouverte, elle ne devine rien non plus** : elle répond *« choose a match first, or begin one »*, et n'envoie rien.

## Sept choses que le terminal ne fait pas

1. **L'identifiant se donne une fois**, en choisissant une partie dans la liste ou en en créant une.
2. **Les lignes déjà tapées se rappellent** — flèche haut et flèche bas, comme dans un shell.
3. **Des boutons écrivent la ligne à votre place** — rejouer, renommer, supprimer, et les cinq verbes du rejeu.
4. **Le mémo est à côté de la ligne**, et ses exemples se recopient d'un clic.
5. **Supprimer demande confirmation**, et la confirmation nomme la partie et son nombre de coups.
6. **Vider remet l'affichage à zéro** sans rien effacer sur le disque.
7. **Les situations sauvegardées se lisent et s'effacent** à la souris, avec ce qu'elles contiennent sous les yeux ; au terminal il faut ouvrir le fichier.

Rien d'autre ne change. **Aucun verbe ne lui appartient** : la page envoie la ligne, le serveur appelle `answer()`, et c'est la même fonction que la ligne de commande appelle.

## Les mêmes fichiers que le terminal

Une partie commencée au terminal **s'ouvre dans la page**, et l'inverse :

```bash
npm run match -- start-from checkmate-in-the-corner   # au terminal
#   … on la joue dans la page, jusqu'au mat …
npm run replay -- full <partie>                       # et on la relit au terminal
```

Les deux lisent et écrivent **`packages/simulation/`**, et il n'en existe aucune copie.

## Les fichiers ou la base — le choix se fait sur la page (4.2.2)

En haut à gauche, deux listes déroulantes portent **les mots du terminal** :

| | |
|---|---|
| `--store` | `file` — les fichiers, c'est ainsi que la page s'ouvre — ou `db`, la base |
| `--scope` | `local` ou `prod`, et **« pick one » tant qu'on n'a pas choisi** |

C'est exactement ce que `npm run match -- --store db --scope local` fait, et les deux passent par la **même relecture** : prendre la base sans dire l'environnement est refusé des deux côtés, avec la même phrase — *« --store db needs --scope local or prod: it is never guessed »*.

Ce que le choix change, tout de suite :

- **la liste des parties** n'est plus la même, donc celle qui était ouverte se referme ;
- la ligne sous le titre dit **où elles vivent** — un dossier, ou *« the database — local »* ;
- une partie qu'on ne trouve pas renvoie vers **la base**, pas vers un dossier.

> ### ⚠️ Le choix part à chaque fois, il n'est rangé nulle part
>
> Chaque ligne envoyée porte les deux mots, comme chaque commande du terminal porte ses deux options. Si le serveur se souvenait, une requête perdue laisserait les deux côtés en désaccord sur l'endroit où vit la partie.
>
> ### ⚠️ Et c'est le serveur qui ouvre la base, jamais le navigateur
>
> Écrire demande la clé de service, qui passe le RLS. Le navigateur n'envoie que deux mots — `db` et `local` —, qui ne sont pas des secrets.

### Les deux variables, dans `.env.local` à la racine

Les mêmes que pour le terminal, et **le même fichier** : `apps/web/next.config.ts` le lit, parce que Next.js ne lit de lui-même que celui du dossier de l'application.

⚠️ **Il y en avait un second, dans `apps/web/`**, posé par le modèle Supabase, et il portait **l'ancien port 54321** : la page ouvrait une base qui n'existait plus pendant que les commandes ouvraient la bonne. Il a été retiré le 2026-12-01 — **un seul fichier, à la racine**.

## Ailleurs que dans le dépôt — `CARD_SIMULATION`

```bash
CARD_SIMULATION=$(mktemp -d) npm run dev
```

Les parties s'écrivent alors dans ce dossier. **Il peut être vide** : ce qu'il ne contient pas est lu dans le paquet — les vraies cartes, les vraies positions. C'est ce qu'un agent emploie pour ne rien laisser derrière lui, et c'est la même variable que la ligne de commande suit.

## Deux limites, dites franchement

- **Elle ne marche qu'en local.** Déployée, le serveur n'a pas de dossier de parties — et la base qu'elle sait joindre est celle de la machine. *(Depuis la 4.2.2 une partie peut vivre en base ; la base **déployée** est l'Epic 5.)* C'est le choix de l'utilisateur, le 2026-10-25 : *« pour l'instant on fait vivre les parties sur le disque car on fait du local, on verra plus tard si on a besoin de mettre en place quelque chose de plus évolué »*.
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
