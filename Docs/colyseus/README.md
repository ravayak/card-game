# Colyseus — présentation et premier audit

> **But de ce document** : comprendre ce qu'est Colyseus, comment il est bâti, et ce qu'on en utilisera. Une présentation, pas un manuel.
> Contexte : [architecture.md](../architecture.md) ADR-09 (Colyseus acté), ADR-02 (le moteur pur), ADR-16 (Legend State).
> Statut : **premier audit**. Colyseus arrive **dans l'Epic 5** *(avancé le 2026-12-01 : il n'y a pas de mode « deux joueurs sur un écran », tout passe par le réseau)*. Les règles sont figées : le moteur et les cartes sont finis.
> Version au moment de l'audit : **0.18.5**, licence **MIT**.

---

## 1. Ce que Colyseus est — et ce qu'il n'est pas

**C'est un serveur de jeu multijoueur en Node.** Il tient les connexions, range les joueurs dans des **salles**, synchronise l'état d'une salle vers tous ses occupants, et fournit le matchmaking.

**Ce n'est pas un moteur de jeu.** Il ne connaît aucune règle, ne calcule rien, ne dessine rien. Il ne sait pas ce qu'est un échec ou une case contrôlée — et il n'a pas à le savoir.

C'est exactement le partage qu'on a choisi : **nos règles vivent dans notre moteur** (ADR-02), Colyseus n'est que l'hôte qui l'exécute côté serveur et qui distribue le résultat. Le récap le disait déjà : *« Go redevient pertinent uniquement si on abandonne Colyseus »* — parce que le moteur tourne **dans** la salle, donc dans Node.

Trois faits qui comptent :

- **Serveur autoritaire par construction.** Le client n'envoie que des intentions ; c'est le serveur qui décide. C'est notre protection anti-triche et la garde de l'information cachée.
- **Généraliste, pensé pour le temps réel.** Il est calibré pour des jeux à soixante images par seconde. Le nôtre échange une trentaine d'actions par partie : on n'utilisera qu'une fraction de sa puissance, sans surcoût.
- **Un vrai outillage** : panneau de supervision, bac à sable, test de charge, rechargement à chaud, et un paquet de test unitaire pour les salles.

---

## 2. Les trois objets à comprendre

```mermaid
graph TD
    S["Server<br/>le processus Node<br/>écoute les connexions"] --> M["Matchmaker<br/>range les joueurs"]
    M --> R1["Room « partie »<br/>une instance = une partie"]
    M --> R2["Room « partie »<br/>une autre partie"]
    R1 --> ST["state<br/>l'état synchronisé"]
    R1 --> C1["Client A"]
    R1 --> C2["Client B"]
    ST -.->|"patches binaires"| C1
    ST -.->|"patches binaires"| C2
```

**`Server`** — le processus Node qui tourne en permanence. On y **déclare des types de salles** (`gameServer.define("partie", MaPartie")`).

**`Room`** — le cœur. **Une instance de `Room` = une partie.** Elle contient l'état, la liste des joueurs, et le code qui réagit à leurs messages. C'est là que notre moteur sera logé.

**`Client`** — un joueur connecté à une salle, vu du serveur. À ne pas confondre avec le SDK client, qui est la bibliothèque tournant dans le navigateur.

---

## 3. Le cycle de vie d'une salle

```mermaid
sequenceDiagram
    participant N as Navigateur
    participant M as Matchmaker
    participant R as Room (serveur)

    N->>M: joinOrCreate("partie")
    M->>R: crée la salle si besoin → onCreate()
    M-->>N: réservation de place
    N->>R: se connecte
    R->>R: onAuth() — a-t-il le droit ?
    R->>R: onJoin() — il s'assoit
    Note over R: la partie se joue
    N->>R: message « je joue la carte X sur h6 »
    R->>R: le moteur valide et applique
    R-->>N: nouvel état / événements
    N->>R: se déconnecte → onLeave()
    Note over R: allowReconnection() laisse<br/>une fenêtre pour revenir
    R->>R: plus personne → onDispose()
```

Cinq crochets, et ils suffisent : **`onCreate`** (la salle naît), **`onAuth`** (a-t-il le droit d'entrer ? — c'est là qu'on branchera le jeton Supabase), **`onJoin`**, **`onLeave`**, **`onDispose`**.

Deux réglages utiles : **`maxClients`** (2 chez nous, la salle se verrouille toute seule quand elle est pleine) et **`patchRate`** (à quelle fréquence les changements partent — 50 ms par défaut, largement suffisant au tour par tour).

---

## 4. L'état synchronisé : `Schema`

C'est la mécanique signature de Colyseus. On décrit l'état de la salle avec des classes spéciales, et **Colyseus n'envoie que ce qui a changé**, en binaire.

```ts
class Unite extends Schema {
  @type("string") id: string;
  @type("uint8")  x: number;
  @type("uint8")  y: number;
}

class EtatPartie extends Schema {
  @type({ map: Unite }) unites = new MapSchema<Unite>();
  @type("string") tour: string;
}
```

On modifie `this.state` normalement, côté serveur ; les correctifs partent tout seuls. Côté navigateur, on reçoit les changements sous forme de rappels : **`onAdd`**, **`onRemove`**, **`onChange`**.

Tu remarqueras que **c'est exactement la même idée que Legend State** : on décrit une forme, on la modifie, et seul le delta voyage. Les deux se ressemblent au point qu'on peut les brancher l'un sur l'autre presque directement (voir §9).

Collections disponibles : `MapSchema` (par clé — nos unités), `ArraySchema` (ordonné — une main), `SetSchema`.

### Attention : deux choses s'appellent « client »

- **`Client`, côté serveur** — un joueur connecté, vu depuis la salle. Une poignée pour lui envoyer un message, et l'endroit où vit `client.view` (§5).
- **`colyseus.js`, côté navigateur** — la bibliothèque installée dans l'application web. Elle ouvre la connexion, reçoit les correctifs, **reconstruit l'état en local** et déclenche les rappels.

```ts
import { Client } from "colyseus.js";

const client = new Client("wss://…");
const room   = await client.joinOrCreate("partie", { deck });

room.state.unites.onAdd((unite, id) => { /* une unité est apparue */ });
room.onMessage("echec", (e) => { /* le serveur signale un échec */ });
room.send("action", { type: "deplacer", de: "h5", vers: "h6" });
```

**L'état côté navigateur est une copie en lecture seule.** On ne le modifie jamais : on envoie un message, le serveur décide, la copie se met à jour. C'est ça, le serveur autoritaire.

Et c'est là que se fera le pont avec Legend State :

```
SERVEUR                              NAVIGATEUR
Room.state  ──correctifs──►  colyseus.js  ──►  game$  ──►  React + Babylon
```

Les rappels de `colyseus.js` écrivent dans nos observables ; React et la scène Babylon lisent les observables. **Colyseus ne touche jamais l'interface directement** — il s'arrête à `game$`. C'est ce qui fera que le jour où le réseau arrive, ni le plateau ni la main ne changeront d'une ligne.

---

## 5. L'information cachée : `StateView`

**Le point qui rend Colyseus adapté à notre jeu.** Par défaut, tout l'état d'une salle part à tous ses occupants — ce qui trahirait la main de chaque joueur.

Les **StateView** (arrivées en 0.16) règlent ça proprement. Trois gestes :

```ts
// 1. chaque joueur a sa vue
onJoin(client) { client.view = new StateView(); }

// 2. un champ marqué .view() est invisible par défaut
const Carte = schema({
  id:      t.string(),           // visible de tous
  contenu: t.string().view()     // visible seulement de qui a la vue
}, "Carte");

// 3. on donne et on retire l'accès
client.view.add(saCarte);
client.view.remove(saCarte);
```

Il existe même une souscription à une collection entière (`view.subscribe`), qui inclut automatiquement ses éléments présents et futurs — parfait pour « toutes les cartes de ma main ».

Colyseus publie une **démo officielle de jeu de cartes au tour par tour** bâtie là-dessus : chacun voit sa main, les autres ne voient qu'un compteur (`handCount`). C'est littéralement notre besoin (PRD §7).

> **Dépôt : [github.com/colyseus/turnbased-cards-demo](https://github.com/colyseus/turnbased-cards-demo)**
>
> Elle montre aussi deux choses qui nous serviront : la **résolution automatique du tour** quand un joueur ne joue pas, et le **remplacement d'un humain par un bot en cours de partie**, sans réinitialiser la salle.
> *(L'autre démo officielle, [realtime-tanks-demo](https://github.com/colyseus/realtime-tanks-demo) — [jouable ici](https://colyseus.io/realtime-tanks-demo/) — est en temps réel, donc hors de notre sujet.)*

*(Ce mécanisme remplace les anciens `@filter()` / `@filterChildren()`, expérimentaux et abandonnés.)*

---

## 6. Les messages

Prenons un cas : **ton héros se déplace de h5 en h6.** Trois choses circulent, et elles ne voyagent pas de la même façon.

| Ce qui circule | Exemple | Comment ça passe | Qui l'écrit |
|---|---|---|---|
| **Une intention du joueur** | « je veux déplacer mon héros de h5 vers h6 » | un **message montant** — `room.send(…)` | nous |
| **L'état de la partie** | le héros est en h6, il reste 1 activation, 3 mana | des **correctifs automatiques** | **Colyseus, tout seul** |
| **Ce qui vient de se passer** | « échec ! », « le piquier est mort » | un **message descendant** — `broadcast(…)` | nous |

Le déroulé :

1. Le navigateur envoie une **demande**. Ce n'est pas un ordre : le serveur peut la refuser.
2. Le moteur, côté serveur, vérifie et applique.
3. L'état a changé → **Colyseus envoie la différence tout seul**, en binaire. Personne n'écrit ce code.
4. On **diffuse en plus** ce qui mérite d'être annoncé : l'échec, la mort d'une unité.

**Pourquoi le serveur renvoie-t-il deux choses au lieu d'une ?** Parce que « où en est la partie » et « ce qui vient de se passer » ne servent pas à la même chose. Le premier est une **photo** : où tout se trouve, maintenant. Le second est le **récit** : ce qui vient d'arriver.

> Le test qui tranche : **si un joueur recharge sa page, en a-t-il besoin ?**
> Savoir où sont les unités → c'est de l'**état**. Revoir l'animation du piquier mort il y a trois tours → c'était un **événement**, consommé sur le moment.

Sans les événements : la bonne position, mais aucune animation, aucun son, aucun « échec » affiché — les pièces se téléporteraient en silence. Sans l'état : impossible de reprendre une partie en cours.

C'est le schéma du récap §3 — les actions montent, les événements descendent. Colyseus y ajoute l'envoi de l'état, qu'il fait tout seul.

---

## 7. Le matchmaking

Fourni, et c'est une des grosses raisons de prendre Colyseus plutôt que d'écrire son serveur.

- **`joinOrCreate("partie")`** — trouve une salle compatible ou en crée une. La méthode qu'on utilisera.
- **`create` / `join` / `joinById`** — créer, rejoindre une salle existante, rejoindre par identifiant (pour inviter un ami).
- **`reconnect`** — reprendre une session interrompue.
- **`filterBy` / `sortBy`** — filtrer les salles candidates (par cadence, par niveau) et les ordonner.
- **Salon** (*lobby*) — une liste vivante des parties en attente, pour un écran de recherche.

Le matchmaker répond par une **réservation de place**, que le client consomme pour se connecter. C'est ce qui rend le passage à plusieurs processus transparent.

---

## 8. L'outillage, et l'hébergement

**Outillage** — panneau de supervision des salles en direct · bac à sable pour tester une salle sans écrire de client · `@colyseus/loadtest` pour simuler des centaines de joueurs · rechargement à chaud en développement · **`@colyseus/testing`** pour tester une salle en test unitaire, ce qui nous servira.

**Hébergement — le vrai coût de ce choix.** Colyseus exige un **processus Node qui tourne en permanence**. Ce n'est pas une fonction serverless : **Vercel ne peut pas l'héberger**. Trois voies :

| Option | Ce que c'est |
|---|---|
| **Colyseus Cloud** | L'offre des auteurs, tout géré. Le plus simple |
| **Un serveur à soi** | Node + gestionnaire de processus + reverse proxy pour le HTTPS + certificat |
| **Docker** | Modèles fournis, portable |

Et pour passer à **plusieurs processus** Node : chacun ne connaît que ses propres salles, il manque donc deux choses.

- **Un annuaire partagé des salles** (Colyseus l'appelle le *driver*) — sinon le matchmaking ne peut pas envoyer un joueur vers une partie qui vit dans un autre processus.
- **Un moyen pour les processus de se parler** (Colyseus l'appelle la *presence*) — pour joindre un joueur connecté ailleurs.

**Une instance de Redis fournit les deux**, plus une adresse publique par processus. À ne regarder que le jour où un processus ne suffira plus — il faudra des milliers de parties simultanées.

---

## 9. La question à trancher au début de l'Epic 5

Notre moteur produit un **état complet et figé** à chaque action (ADR-02). Colyseus, lui, veut un état décrit en classes `Schema` qu'on modifie sur place. Les deux ne se recouvrent pas exactement. Deux façons de les marier :

**A — Recopier l'état.** On tient un `Schema` qui reproduit l'état du moteur, et on le met à jour après chaque action. Avantage : la synchronisation est automatique, les correctifs binaires partent tout seuls, et le client reçoit un état déjà structuré. Inconvénient : deux représentations à garder d'accord, et le code de recopie est exactement le genre d'endroit où les bogues se cachent.

**B — Envoyer les événements.** Le `Schema` ne porte que le strict minimum (le tour, les compteurs) et le moteur diffuse ses **événements** en messages. Le client rejoue ces événements dans son propre état Legend State. Avantage : **le moteur reste la seule source de vérité**, et c'est déjà le modèle « les événements descendent » du récap. Inconvénient : la reconnexion demande de pouvoir renvoyer un état complet, à prévoir.

**Penchant** : B, pour la source de vérité unique. Mais la ressemblance entre `Schema` et Legend State (§4) rend A moins coûteux qu'il n'y paraît. À trancher sur pièces, quand les règles seront figées.

---

## 10. Premier audit : ce qu'on utilisera, ce qu'on laissera

| | Sujet | Décision |
|---|---|---|
| ✅ | `Room` avec `maxClients = 2` | Une salle = une partie |
| ✅ | `onAuth` branché sur le jeton Supabase | Qui a le droit d'entrer |
| ✅ | Messages montants / descendants | Les actions et les événements |
| ✅ | **`StateView`** | **L'information cachée — la main de chaque joueur** |
| ✅ | `joinOrCreate` + `joinById` | Partie rapide et invitation d'un ami |
| ✅ | `allowReconnection` | Une coupure réseau ne perd pas la partie |
| ✅ | `@colyseus/testing` | Tester une salle sans navigateur |
| ✅ | Panneau de supervision | Voir les parties en cours |
| 🕓 | `filterBy` / `sortBy`, salon | Quand il y aura des cadences et des niveaux |
| 🕓 | Redis pour plusieurs processus | Quand une machine ne suffira plus |
| ❌ | Prédiction, rollback, interpolation, compensation de latence (0.18) | Faits pour le temps réel. Au tour par tour, aucun intérêt |
| ❌ | `setSimulationInterval` / boucle de simulation | Rien ne tourne entre deux actions |
| ❌ | SDK Unity, Godot, Defold… | On reste sur le web |

**Ce qui reste à creuser**, le moment venu : recopier l'état ou envoyer les événements — le choix du §9 · comment reprendre une partie après reconnexion · où héberger · comment les tests de salle cohabitent avec les tests du moteur pur.

---

## 11. Où c'est décidé

- **[ADR-09](../architecture.md)** — Colyseus acté ; boardgame.io et Supabase Realtime écartés, avec les raisons.
- **[ADR-01](../architecture.md)** — pourquoi le moteur est en TypeScript : il vit **dans** son hôte, et tous les hôtes envisagés sont du JavaScript.
- **[ADR-02](../architecture.md)** — le moteur pur et immuable, ce qui lui permet de tourner aussi bien dans une salle Colyseus que dans le navigateur.
- **[ADR-16](../architecture.md)** — Legend State, qui recevra côté navigateur ce que Colyseus fait descendre.
