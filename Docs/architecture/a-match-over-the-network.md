# Une partie à deux, par le réseau : ce qui circule, et dans quel sens

> Écrit le **2026-12-13**, à la demande de l'utilisateur, après l'[étude Colyseus](../../artifacts/etudes/etude-colyseus.md) *(story 5.2)*.
>
> **Ce fichier ne décide rien** : il **dessine** ce que l'[ADR-09](../architecture.md) et cette étude ont tranché, parce que la chaîne traverse le navigateur, le serveur et le moteur, et qu'un diagramme la montre mieux qu'un paragraphe.
>
> ⚠️ **Rien de ceci n'est construit.** La salle est la story **5.22**, l'écriture en base la **5.23**, la connexion à une partie la **5.24**, la reconnexion la **5.25**.
>
> **Il complète [`move-flow.md`](./move-flow.md)**, qui dessine la chaîne entière — l'envoi de la page par l'hébergeur, le clic, le moteur, et l'écriture du coup en base. Celui-ci ne regarde qu'une chose : **ce qui voyage entre le serveur et les deux navigateurs, et sous laquelle des deux formes.**

## Les deux formes, et il n'y en a que deux

Le serveur parle aux navigateurs par **une seule liaison par joueur** — une connexion WebSocket ouverte à l'entrée dans la partie et gardée ouverte jusqu'à la fin. **Tout passe dedans**, sous l'une de ces deux formes :

| | **Le tableau partagé** *(« l'état », dans les mots de Colyseus)* | **Les messages** |
|---|---|---|
| **ce que c'est** | un tableau de données dont Colyseus garde une copie à jour dans chaque navigateur | une phrase envoyée une fois, gardée nulle part |
| **qui l'envoie** | **Colyseus, tout seul**, toutes les 50 ms *(`patchRate`)* | **le code de la salle**, qui appelle `broadcast` |
| **ce qui part** | **seulement les différences** — « d5 porte un piquier » | la liste des événements, telle quelle |
| **ce qu'un arrivant reçoit** | **le tableau entier**, sans que personne l'ait demandé | **rien** : les messages passés n'existent plus |
| **ce qu'on y met** | ce qui doit **rester vrai** — les pièces, le trait, les cristaux | ce qui n'arrive **qu'une fois** — un refus, une mort, un échec annoncé |

⚠️ **Tout message porte `afterNextPatch: true`.** Sans ce drapeau, un message part à l'instant où le code l'envoie, alors que la mise à jour du tableau attend le prochain top de 50 ms : l'écran animerait une mort avant de savoir que la pièce a bougé.

## Qui tient quoi

```mermaid
flowchart LR
    subgraph SERVEUR["Le serveur — apps/server, story 5.22"]
        M["Le moteur<br/>packages/engine"]
        P["LA PARTIE<br/>telle que le moteur la rend<br/>— tout : les deux mains,<br/>l'ordre des pioches, la graine —<br/>ne sort JAMAIS de la machine"]
        T["LE TABLEAU PARTAGÉ<br/>un par camp<br/>— seulement ce qui se dessine —"]
    end

    subgraph BAS["Navigateur — camp bas"]
        TB["sa copie du tableau"]
        FB["la file d'animations"]
    end

    subgraph HAUT["Navigateur — camp haut"]
        TH["sa copie du tableau"]
        FH["la file d'animations"]
    end

    M -->|"rend un état neuf<br/>+ les événements"| P
    P -->|"matchSeenBy(partie, camp)<br/>puis recopie de ce qui se dessine"| T
    T -->|"Colyseus, tout seul<br/>les différences"| TB
    T -->|"Colyseus, tout seul<br/>les différences"| TH
    P -.->|"eventsSeenBy — en MESSAGE<br/>afterNextPatch: true"| FB
    P -.->|"eventsSeenBy — en MESSAGE<br/>afterNextPatch: true"| FH
```

**Trois choses, et c'est ce qui se comprend mal** : la partie du moteur, le tableau partagé, et les messages. La première ne quitte jamais le serveur ; les deux autres sont ce que le navigateur reçoit.

## 1. Les deux joueurs entrent, la partie démarre

```mermaid
sequenceDiagram
    autonumber
    actor JB as Joueur du camp bas
    participant NB as Navigateur bas
    participant S as La salle<br/>apps/server
    participant M as Le moteur<br/>packages/engine
    participant NH as Navigateur haut
    actor JH as Joueur du camp haut

    JB->>NB: crée une partie et invite un ami
    NB->>S: joinOrCreate + son jeton de compte
    S->>S: onAuth — vérifie le compte (story 7.4)
    S-->>NB: tu es dans la salle, voici son identifiant
    S-->>NB: LE TABLEAU ENTIER (salle vide, en attente)

    JH->>NH: ouvre l'invitation
    NH->>S: joinById + son jeton de compte
    S-->>NH: LE TABLEAU ENTIER (un joueur déjà là)
    Note over NB,NH: les deux écrans savent que la salle est complète

    JB->>NB: compose son armée
    NB->>S: son déploiement
    JH->>NH: compose la sienne
    NH->>S: son déploiement

    Note over S: la salle attend LES DEUX déploiements
    S->>M: setup(règles, cartes, les deux choix)
    M-->>S: la partie du tour 1, et les événements du départ
    S->>S: range la partie, recopie dans les deux tableaux
    S-->>NB: mise à jour du tableau + les événements vus par le bas
    S-->>NH: mise à jour du tableau + les événements vus par le haut
```

⚠️ **`setup()` n'est appelé qu'une fois, et seulement quand les deux déploiements sont là.** C'est le moteur qui tire l'initiative, donc qui ouvre.

## 2. Un coup, dans les deux sens

Le joueur du bas clique son piquier en d4, puis d5. Le piquier y tue un archer.

```mermaid
sequenceDiagram
    autonumber
    actor JB as Joueur du camp bas
    participant NB as Navigateur bas
    participant S as La salle<br/>apps/server
    participant M as Le moteur<br/>packages/engine
    participant DB as La base<br/>match_move
    participant NH as Navigateur haut

    JB->>NB: clique d4, puis d5
    NB->>S: UN MESSAGE MONTANT — « d4 vers d5 »
    Note over NB,S: quelques dizaines d'octets.<br/>Le navigateur ne calcule rien.

    S->>M: play(partie, action)
    M-->>S: la partie d'après + [moved, killed]
    Note over S,M: aucun réseau ici : une fonction,<br/>la même mémoire, la même milliseconde.<br/>Les événements sont un TABLEAU : l'ordre est déjà dedans.

    S->>S: range la partie d'après à la place de l'ancienne
    S->>DB: écrit le coup, dès maintenant (story 5.23)
    S->>S: recopie dans les deux tableaux :<br/>d4 vide, d5 piquier, f6 vide, le trait passe

    par Colyseus envoie les différences, tout seul
        S-->>NB: d4 vide, d5 piquier, f6 vide, le trait
    and
        S-->>NH: la même chose
    end

    par puis les événements, en message
        S-->>NB: [moved, killed] — afterNextPatch: true
    and
        S-->>NH: [moved, killed] — afterNextPatch: true
    end

    NB->>NB: la file joue moved (0,4 s) PUIS killed (0,6 s)
    NH->>NH: la même file, les mêmes animations, le même ordre
    Note over NB,NH: l'ordre vient du moteur, pas du réseau :<br/>il n'existe pas deux ordres possibles.<br/>Seul le décalage diffère, quelques dizaines de ms.
```

**Et si le coup est refusé ?** Le moteur rend un événement `refused`, qui ne part **qu'au joueur qui a tapé** — l'autre camp n'a pas à savoir ce qu'on a essayé. Le tableau, lui, n'a pas changé : il n'y a rien à redessiner.

## 3. Le joueur perd le réseau

```mermaid
sequenceDiagram
    autonumber
    participant NH as Navigateur haut
    participant S as La salle

    rect rgb(238, 246, 238)
        Note over NH,S: Cas 1 — la liaison TIENT (un hoquet court) — NON MESURÉ
        S-->>NH: mise à jour du tableau
        S-->>NH: les événements
        Note over NH: TCP réémet et garde l'ordre :<br/>tout arrive, en retard.<br/>L'écran se fige, puis joue l'animation. Rien n'est perdu.
    end

    rect rgb(250, 240, 240)
        Note over NH,S: Cas 2 — la liaison SE FERME (veille, coupure longue)
        NH--xS: la connexion tombe
        S->>S: onDrop — allowReconnection : la place est gardée
        Note over S: les messages envoyés pendant l'absence<br/>sont perdus POUR TOUJOURS
        NH->>S: reconnect(jeton)
        S-->>NH: LE TABLEAU ENTIER, à jour
        Note over NH: le plateau est juste, mais SANS animation :<br/>il saute à l'arrivée. C'est voulu.
    end
```

> ### ⚠️ Le cas 1 n'a pas été mesuré, et il faut le dire ici
>
> **Je n'ai jamais coupé le réseau d'un navigateur connecté à une salle pour voir ce qui se passe.** Le cas 1 décrit ce que TCP fait en général — il réémet, il garde l'ordre, donc une courte interruption met les messages en retard sans les perdre — et c'est vrai de TCP, pas de Colyseus en particulier.
>
> **Ce qui n'est pas mesuré, précisément** : *à partir de combien de temps* une coupure fait tomber la connexion, donc on passe du cas 1 au cas 2. Ça dépend du système, du réseau et des réglages de chaque bout, et **aucun chiffre n'est donné ici pour cette raison**. Une demi-seconde a de bonnes chances de tenir ; la mise en veille d'une machine, non.
>
> **La story 5.25 doit le mesurer pour de bon**, avec un vrai navigateur et une vraie coupure, et écrire ce qu'elle a vu — **la 5.25 et pas la 5.22**, parce que ce qui sépare les deux cas est qu'`allowReconnection` parte ou non, et que c'est elle qui l'écrit *(voir la ligne 7 ci-dessus, et `EPIC-05` §5.25)*. Jusque-là, le cas 1 est une attente, pas un fait.

⚠️ **La reconnexion n'est pas automatique** : elle s'écrit côté serveur dans `onDrop` *(et non `onLeave`)*, et côté navigateur par un appel à `reconnect`. C'est la story 5.25, et avec elle la reprise après **la mort du processus** — que Colyseus ne fournit pas, et que le dépôt fera en relisant les coups de la base.

## Ce que ce diagramme ne montre pas

- **L'envoi de la page** par l'hébergeur de l'application, une seule fois, avant toute connexion — voir [`move-flow.md`](./move-flow.md).
- **Le journal technique** : le serveur y écrit ses incidents. Il n'est pas sur le chemin d'un coup.
- **Le moteur n'écrit rien et ne lit rien** : il calcule et rend une valeur. C'est l'ADR-02.
