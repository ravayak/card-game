# EPIC-05 — Le jeu à deux, par le réseau

> **Ouverte le 2026-12-01, refaite le même jour.** La première version de cette epic faisait jouer deux personnes sur le même écran. L'utilisateur l'a refusée :
>
> > *« on ne va pas développer un mode de jeu spécifique pour que les 2 joueurs jouent sur le même écran, on passe par la couche réseau, on revoit tout ça »*
>
> **Il n'y a pas de mode un-écran.** Chaque joueur a son écran, relié à une salle Colyseus qui porte le moteur. Pour essayer seul, on ouvre deux onglets. Les titres ci-dessous sont des **pistes à étudier**, pas des stories validées : aucune n'a de fichier.

## Objectif

Deux joueurs, chacun sur son écran, du déploiement au mat — avec le serveur **Colyseus** (ADR-09) et le plateau en **Babylon.js** (ADR-06). Moche, mais complet.

## Comment les données circulent *(déjà décidé — `Docs/colyseus/README.md` §4, ADR-09, ADR-16)*

```
SERVEUR : Room.state ── correctifs ──► colyseus.js ──► game$ (Legend State) ──► React + Babylon
NAVIGATEUR ── une intention (room.send) ──► le moteur, dans la salle, valide et applique
```

| | |
|---|---|
| **Le moteur** | tourne **dans la salle**, côté serveur, et fait autorité. Le navigateur n'envoie que des intentions |
| **Le temps réel** | Colyseus. **Pas Supabase Realtime** : écarté par l'ADR-09 |
| **`game$`** | reçoit ce que Colyseus fait descendre. Colyseus s'arrête là : ni le plateau ni la main ne le connaissent |
| **Supabase** | la base et l'authentification, pas le transport. `onAuth` de la salle vérifie le jeton Supabase |
| **Ce que chacun voit** | `StateView` : sa main, jamais celle de l'autre ; les objets cachés d'un camp ne descendent pas vers l'autre |

Les règles de base de données et de synchronisation Legend State sont dans [`.claude/rules/supabase-legend-state-ecalis.md`](../.claude/rules/supabase-legend-state-ecalis.md).

## Ce dont elle dépend

L'[Epic 4](./EPIC-04-application-et-plateau.md) close : la 4.3 *(tout en base)* et la 4.4 *(les cartes en base)*. Le serveur lit ses cartes dans la base.

⚠️ **Les stories 5.3 et 5.4 sont du moteur pur** et peuvent démarrer avant la fin de la 4.3 : elles ne touchent ni `packages/simulation` ni `supabase/`.

## Les décisions qui s'appliquent déjà

| Décision | Où la lire |
|---|---|
| Pas d'étape en grille CSS : le premier plateau écrit est le bon, en Babylon.js | [`EPIC-04`](./EPIC-04-application-et-plateau.md) · ADR-06 |
| Un clic, pas de mode | [`Docs/interface.md`](../Docs/interface.md) |
| Le joueur ne reçoit jamais ce qu'il ne doit pas voir *(tranché le 2026-10-24)* | [`EPIC-04`](./EPIC-04-application-et-plateau.md) · `StateView` |
| L'écran dessine `boardInForce(match)`, jamais `match.board` | story 4.1.2 · ADR-15 |
| Le plateau ne connaît aucune règle | story 5.10 · ADR-06 |
| Pas de mode un-écran *(2026-12-01)* | PRD §13 · ADR-09 |

## Ce qui n'y est pas

L'art · le son · l'horloge et les cadences · le matchmaking par niveau · l'IA et le solo.

## Les stories à étudier

### A. Ce qu'il faut savoir avant de coder

- **5.1 — Étude Babylon.js.** La version, l'intégration avec Next 16 et React 19, un composant client sans rendu serveur, les figurines dessinées comme des images plates, debout sur leur case et toujours tournées vers la caméra *(`SpriteManager`)*, comment la scène suit `game$`.
- **5.2 — Étude Colyseus.** **À trancher d'abord : recopier l'état du moteur dans un `Schema`, ou faire descendre ses événements** *(`Docs/colyseus/README.md` §9 ; le penchant est les événements)*. Plus : le moteur dans la salle, `onAuth` avec Supabase, `@colyseus/testing`, l'hébergement, la reconnexion.

### B. Ce que le moteur doit offrir

- **5.3 — Les cases permises.** Une fonction qui rend, pour une pièce choisie, chaque case où elle peut aller avec l'action que le clic produit. Aujourd'hui il faudrait rejouer `play()` sur 64 cases.
- **5.4 — La partie vue par un camp.** Un objet, pas du texte : main et pioche de l'adversaire cachées, objets invisibles retirés. Elle sert de base à la `StateView`.

### C. Le serveur

- **5.5 — La salle de partie.** `apps/server`, une `Room` à deux joueurs qui héberge le moteur : intentions montantes, événements descendants, `onAuth`, refus renvoyés.
- **5.6 — L'enregistrement de la partie.** La salle écrit chaque coup en base **dès qu'il est joué** *(une écriture par coup, pas par fin de tour : un serveur qui tombe ne perd rien)*, avec la clé de service. Reprend la 4.2.
- **5.7 — Les parties en cours survivent au serveur.** La reconnexion d'un joueur, le redémarrage du serveur. Reprend la story non numérotée *« les parties en cours survivent au serveur »*.

### D. Le client

- **5.8 — Se connecter à une partie.** Créer ou rejoindre une salle, inviter un ami par identifiant *(`joinById`)*, la connexion Supabase, `game$` alimenté par Colyseus. **Les deux joueurs sont identifiés par une session anonyme** *(`signInAnonymously`)*, décidé le 2026-12-01 : *« on ne définit pas de droit uniquement pour les tests en local ici, dès lors qu'on mettra en ligne on reverra tout ça. le but est de pouvoir identifier 2 joueurs même anonymement afin de les faire jouer dans notre modèle local »*. Les droits sont provisoires et seront revus à la mise en ligne. La page `/game`, ajoutée aux chemins ouverts du proxy.
- **5.9 — Les cartes côté navigateur.** Le client reçoit ses cartes du serveur ou de la base, selon la 4.4.
- **5.10 — Le contrat du plateau.** Ce qu'il reçoit *(unités, cases permises, surlignages, échec, dernier coup)* et ce qu'il renvoie *(une case cliquée)*.
- **5.11 — La scène Babylon.** Les 64 cases, la caméra, les figurines d'essai.
- **5.12 — Le clic.** Sélectionner, allumer, envoyer l'intention, recevoir le résultat.
- **5.13 — L'affichage des menaces.** Les cases contrôlées autour du héros, les rayons d'une unité au survol, l'échec, l'acculé.

### E. Ce que le tour demande en plus d'un coup

- **5.14 — Les deux pauses du tour.** La couleur à consacrer et la question du Chambellan : rien d'autre ne passe tant que le joueur n'a pas répondu.
- **5.15 — Les gestes qui ne sont pas « une pièce vers une case ».** Tourner un tireur, placer les Escortes, déclencher le pouvoir d'une pièce posée.
- **5.16 — La main et les cartes.** Jouer une carte, puis cliquer ses choix un par un.

### F. La partie

- **5.17 — Le déploiement.** Chaque joueur compose son armée sur **son** écran : budget de cristaux gris, cases du camp, main de départ, mulligan. Le serveur attend les deux, puis appelle `setup()` une fois.
- **5.18 — Le panneau de réglages.** Changer un chiffre en cours de partie pour voir l'effet. ⚠️ Le moteur vit sur le serveur : **à trancher** — un réglage de développement de la salle, ou une salle d'essai.
- **5.19 — L'internationalisation de l'application.** **Demandée le 2026-10-28** : *« dans tout le jeu il faut de l'internationalisation »*. Elle charge les langues des cartes *(story 4.1.6)* telles quelles.

## L'ordre

```
5.1 ─┐
5.2 ─┼─ 5.5 ─ 5.6 ─ 5.7
5.3 ─┤        │
5.4 ─┘        └─ 5.8 ─ 5.9 ─ 5.10 ─ 5.11 ─ 5.12 ─ 5.13 ─ 5.14 ─ 5.15 ─ 5.16 ─ 5.17 ─ 5.18
                                                    5.19 : en parallèle, dès que 5.8 existe
```

## Comment on sait que c'est fini

Deux personnes, **chacune sur son écran**, jouent trois parties d'affilée **et veulent en faire une quatrième** *([PRD §13](../Docs/PRD.md))*. Et on peut changer un chiffre pendant une partie et voir l'effet.

## Ce qui vient après

- **Epic 6 — Les comptes et la collection** : decks sauvegardés, historique des parties, langue du joueur lue sur son compte. L'authentification de base est tirée dans l'Epic 5 par `onAuth`.
- **Plus tard** : l'horloge, le matchmaking par niveau, Redis pour plusieurs processus.
