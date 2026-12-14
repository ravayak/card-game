# Le chemin d'un coup, du clic à l'écran

> Écrit le 2026-10-27, pendant la rédaction de la [story 4.2.0](../../artifacts/stories/STORY-4.2.0-le-journal-de-chaque-partie-en-local.md).
> ⚠️ **Rien de ceci n'est construit.** C'est l'Epic 5, décidé par l'**ADR-09** ([`architecture.md`](../architecture.md)) et avancé le 2026-12-01 : il n'y a pas de mode « deux joueurs sur le même écran », tout passe par la salle. Aujourd'hui, seule la simulation (`/simulation`) appelle le moteur depuis le navigateur.

> ⚠️ **Et depuis le 2026-12-13, ce qui circule entre le serveur et les deux navigateurs est dessiné à part** : [`a-match-over-the-network.md`](./a-match-over-the-network.md) — l'entrée des deux joueurs, le démarrage, un coup dans les deux sens, et la perte du réseau. Ce fichier-ci garde la chaîne **entière**, l'hébergeur et la base compris ; l'autre ne regarde que **le tableau partagé et les messages**.

## Les six étapes

1. **Le joueur ouvre le jeu.** L'hébergeur de l'application (Vercel ou un autre) lui envoie la page, une seule fois. Son rôle s'arrête là.
2. **La page se connecte au serveur Colyseus**, et la connexion reste ouverte pendant toute la partie (une WebSocket).
3. **Le joueur clique** : « mon archer va en c4 ». Le navigateur envoie cette action au serveur.
4. **Le serveur la donne au moteur**, qui calcule le coup et renvoie les événements.
5. **Le serveur écrit le coup dans la base, dès qu'il est joué** *(une écriture par coup, pas par fin de tour : un serveur qui tombe ne perd rien — story 5.23)* et **envoie le résultat aux deux navigateurs**. Chacun ne reçoit que ce que son camp a le droit de voir : pas les pièges cachés de l'adversaire.
6. **Les deux écrans se redessinent.**

## Le diagramme

```mermaid
sequenceDiagram
    autonumber
    actor A as Joueur A
    participant NA as Navigateur A
    participant H as Hébergeur de l'application<br/>(Vercel ou autre)
    participant S as Serveur Colyseus
    participant M as Moteur<br/>(packages/engine)
    participant DB as Base de données<br/>(la table match_move)
    participant NB as Navigateur B

    A->>NA: ouvre le jeu
    NA->>H: demande la page
    H-->>NA: envoie la page, une seule fois

    NA->>S: ouvre la connexion (WebSocket)
    Note over NA,S: la connexion reste ouverte toute la partie

    A->>NA: clique « archer en c4 »
    NA->>S: envoie l'action
    S->>M: play(partie, action)
    M-->>S: la partie d'après + les événements

    S-->>NA: le résultat, tel que le camp A le voit
    S-->>NB: le résultat, tel que le camp B le voit
    Note over NA,NB: les deux écrans se redessinent

    S->>DB: écrit le coup, dès maintenant
```

## Ce que le diagramme ne montre pas

- **Le journal technique** (pino) : le serveur y écrit ses incidents — « base injoignable », « le moteur a planté sur ce coup ». Il n'est pas sur le chemin d'un coup.
- **Le moteur n'écrit rien** : il calcule, et c'est le serveur qui écrit.
