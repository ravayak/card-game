# Étude — marier le moteur avec Colyseus : l'état, les tests, la reconnexion, l'hébergement

*Écrite le 2026-12-13. C'est la story 5.2 de [`artifacts/epics/EPIC-05-ecran-de-jeu.md`](../epics/EPIC-05-ecran-de-jeu.md).*

> **Ce qu'elle tranche.** [ADR-09](../../Docs/architecture.md) et [`Docs/colyseus/README.md` §9](../../Docs/colyseus/README.md) posent une question depuis un an et la renvoient explicitement à cette étude : **recopier l'état du moteur dans un `Schema` Colyseus, ou faire descendre ses événements ?** Les deux documents écrivent que *« le penchant est la seconde »*. **Cette étude renverse ce penchant**, et dit pourquoi, avec des mesures.
>
> Elle prépare les stories **5.13** *(le contrat du plateau)*, **5.22** *(la salle)*, **5.23** *(l'enregistrement)*, **5.24** *(se connecter)* et **5.25** *(les parties survivent au serveur)*.
>
> **Comment lire ce document.** Chaque affirmation qui compte porte sa source entre crochets — **[S7]** — qui renvoie à la liste de la fin. Les versions, les tailles et les comptes ont été **mesurés le 2026-12-13**, avec `npm view`, en lançant du code dans ce dépôt, et en lisant le code source des paquets téléchargés depuis npm. Ce qui est **mon avis** est marqué *« avis »* ; tout le reste a été lu dans une source ou mesuré.

---

## La question

Le moteur de ce dépôt rend, à chaque action, **un état complet et neuf plus une liste d'événements** — il ne modifie rien sur place ([ADR-02](../../Docs/architecture.md)). Colyseus, lui, veut un état décrit en classes `Schema`, **qu'on modifie sur place** : sa documentation l'écrit, *« The room's `state` is mutable. You should not reassign the `state` object »* **[S6]**.

Les deux ne se recouvrent pas. **Comment les marie-t-on, et qu'est-ce que ça coûte ?**

Et quatre questions que le dépôt a laissées ouvertes avec elle **[S17]** : comment on teste une salle · comment on reprend une partie après une coupure · où on héberge · comment les tests de salle cohabitent avec les tests du moteur pur.

---

## La réponse courte — neuf décisions

1. **⛔ Le dépôt nomme le mauvais paquet client.** `Docs/colyseus/README.md` §4 écrit `import { Client } from "colyseus.js"`. **`colyseus.js` n'est pas le client de la 0.18** : il est figé à **0.16.22**, publié pour la dernière fois le **2025-10-22**, et le client de la branche 0.18 s'appelle **`@colyseus/sdk`**, en **0.18.10** **[S14]**. La preuve est dans le manifeste de `@colyseus/testing@0.18.6`, qui exige `"@colyseus/sdk": "0.18.x"` **[S15]** : avec l'ancien paquet, les aides de test côté navigateur n'existent pas, donc aucun test de salle ne s'écrit. ⚠️ **Et c'est la seule raison que j'aie vérifiée** — je n'ai pas essayé de faire parler `colyseus.js` à un serveur 0.18, voir le §1. **À corriger avant la première ligne de la 5.22.**

2. **On ne recopie pas `Match` dans un `Schema` — c'est impossible, et mesuré.** Le moteur exporte **69 types**, dont **23 sont des unions de mots** ; `Effect`, `Event` et `Target` sont des unions discriminées. Or `Schema` **n'a pas de type union** : *« You can't mix types inside `ArraySchema` »* **[S2]**, et un `@type` ne prend pas d'union. Un miroir fidèle n'est pas seulement coûteux : il ne s'écrit pas.

3. **✅ Et on ne fait pas descendre les événements seuls non plus.** La voie des événements porte **un trou que Colyseus ne bouche pas** : à l'arrivée d'un joueur comme après une reconnexion, Colyseus renvoie **l'état complet tout seul** — `sendFullState(client)` dans son code **[S12]**, *« the server sends a full state snapshot »* dans sa documentation **[S7]**. Il n'existe **aucun** mécanisme de rejeu des messages passés. En voie « événements », trois pièces sont à écrire, tester et maintenir : l'envoi de la partie entière à l'arrivée d'un joueur, le même envoi quand il revient, et une numérotation des messages pour s'apercevoir qu'il en manque un.

4. **✅ La décision : le `Schema` porte ce que l'ÉCRAN DESSINE, pas ce que le moteur calcule.** C'est la synthèse, et elle lève la contradiction entre 2 et 3. Le moteur reste la seule source de vérité : il calcule, il rend un état neuf, et la salle **recopie, dans l'état que Colyseus envoie aux deux navigateurs, seulement ce que l'écran a besoin de dessiner** — où sont les pièces, à qui le tour, quelles cases sont permises. C'est cette recopie, et rien d'autre, que ce document décrit. Ce `Schema` n'est pas un miroir du moteur : c'est **le contrat du plateau**, que la story 5.13 écrit déjà. Donc **la forme du `Schema` se décide à la 5.13, pas ici** — et c'est le bon endroit, parce que c'est celui qui sait ce qu'il faut dessiner.

5. **Les événements descendent quand même, pour ce qui ne dure pas** : un refus, une mort, un échec annoncé, la fin de partie. C'est exactement la table que Colyseus publie lui-même — *l'état* pour ce qui doit persister et ce qu'un arrivant doit retrouver, *les messages* pour un fait ponctuel **[S10]**.

6. **⚠️ Et tout message descendant porte `afterNextPatch: true`.** Mesuré dans le code : un `broadcast` part **tout de suite**, le correctif d'état attend la prochaine tranche de `patchRate` — **50 ms par défaut** **[S6]**. Donc un message envoyé après avoir modifié l'état **arrive avant lui**, jusqu'à 50 ms avant. *« This message will arrive only after new state has been applied »*, dit la documentation de ce drapeau **[S6]**. Sans lui, l'écran animerait une mort avant de savoir que la pièce est morte.

7. **La recopie par identité est gratuite, et le code le garantit.** Les trois affectateurs engendrés par `@colyseus/schema` portent tous la garde `if (value === previousValue) return;`, et `MapSchema.set` aussi **[S11]**. Réécrire la même valeur **n'envoie rien**. Un plateau de 64 cases où un seul pion a bougé produit le correctif d'une seule case — **à condition de modifier les valeurs simples des instances en place, et de ne jamais remplacer une instance enfant ni une collection**, ce qui déclencherait un `DELETE_AND_ADD`, donc la retransmission de tout le sous-arbre. ⚠️ **Et aucun outil ne le fait pour vous** : `assign()` affecte champ par champ sans descendre, et `restore()` **empile** dans les collections au lieu de les vider — lu dans la source, et **non documenté** **[S11]**.

8. **⛔ La reprise après la mort du processus est à nous, et Colyseus ne l'a pas.** Son annuaire de salles ne garde **aucun état** — le mot n'apparaît pas une fois dans son fichier **[S13]** — et au démarrage il **efface** les salles du processus mort. Une reprise existe bien, `onCacheRoom` / `onRestoreRoom`, mais **elle ne tourne qu'en mode développement**, que la documentation interdit en production **[S8]**. C'est un faux ami : il ressemble à la solution. **Et il n'y en aura pas d'autre** : le ticket qui demandait une vraie reprise — *« Persist room state between restarts »* — est **fermé depuis le 2020-10-20**, en `completed` **[S16]**. Ce que Colyseus répond à la place est une recette, et elle est dans sa foire aux questions : *« Load state in `onCreate()`, save in `onDispose()` »* **[S10]** — autrement dit, **à toi de garder l'état, Colyseus ne le garde pas**. **Et le dépôt a déjà de quoi le faire** : chaque coup est écrit en base dès qu'il est joué, et `packages/match-log` rejoue une partie et dit où un rejeu a dérivé. **Reconstruire une salle est donc un `onCreate` qui relit les coups et les redonne au moteur.** C'est la story 5.25, et elle ne dépend de rien chez Colyseus.

9. **Les tests de salle tiennent sous vitest, et la couverture les mesure — vérifié en lançant une vraie suite.** ⚠️ **Hors de ce dépôt, et sous `vitest@5.1.2` là où il résout `4.1.11` : voir l'encadré du §5.** `@colyseus/testing` démarre **un vrai serveur sur un vrai port** (2568 par défaut) avec de vrais WebSockets sur la boucle locale **[S15]**. Six tests sont passés au vert en 517 ms, et `@vitest/coverage-v8` a bien instrumenté le code de la salle. **Deux pièges mesurés, à régler dès le premier fichier** : le port par défaut contre le parallélisme de vitest, et les décorateurs `@type` qui ne se transpilent pas.

---

## 1. Les versions, et la correction qu'elles imposent

Mesuré le 2026-12-13 avec `npm view` **[S14]** :

| Paquet | Version | Remarque |
|---|---|---|
| `colyseus` | **0.18.12** | licence **MIT** |
| `@colyseus/core` | **0.18.30** | le cœur bouge plus vite que le méta-paquet |
| `@colyseus/schema` | **5.0.53** | exigé par la 0.18 |
| `@colyseus/testing` | **0.18.6** | |
| **`@colyseus/sdk`** | **0.18.10** | **le client de la 0.18** |
| `colyseus.js` | 0.16.22 | **l'ancien nom, figé depuis le 2025-10-22** |

Et les deux manifestes déclarent `"engines": { "node": ">= 22.x" }` **[S15]**. Ce dépôt tourne sous **Node 24.16.0** : rien à faire.

> ### ⛔ Ce que ça corrige dans le dépôt
>
> [`Docs/colyseus/README.md` §4](../../Docs/colyseus/README.md) montre `import { Client } from "colyseus.js"`. **Cette ligne est périmée.** Le paquet existe encore et il s'installe. ⚠️ **Et je n'ai pas vérifié qu'il refuse de parler à un serveur 0.18** : npm ne le marque pas déprécié, les deux paquets portent la même description, et je n'ai monté aucun essai qui les fasse dialoguer. La seule raison **prouvée** de changer de nom est celle-ci : `@colyseus/testing` **ajoute ses aides d'attente au prototype `Room` de `@colyseus/sdk`**, et son manifeste exige `"@colyseus/sdk": "0.18.x"` **[S15]**. Avec l'ancien paquet installé à sa place, `room.waitForNextPatch()` et `room.waitForMessage()` **n'existent pas côté navigateur** — donc aucun test de salle ne s'écrit.
>
> *(L'audit de ce fichier datait de la 0.18.5 ; la correction est faite dans le même lot que cette étude.)*

---

## 2. Pourquoi un miroir de `Match` ne s'écrit pas

### Ce que le moteur rend

`play(match, action)` rend `{ match, events }`, et le type `Match` porte **quinze champs** — lus sur le type, `packages/engine/src/match/match.ts` : `blessingSpent board cards draws lastAttackTurn modifiers opening phase rules shown sides toPlay turn watching` **et `over?`**.

⚠️ **Le quinzième ne s'imprime pas sur une partie en cours**, et c'est ce qui l'avait fait manquer : `over?` est l'issue, *« Absent while the match is being played »*, donc imprimer les clés d'une partie qu'on vient de créer en rend **quatorze**. **Cette ligne a écrit « quatorze clés » comme un fait sur le type jusqu'au 2026-12-14** ; c'est un compte mesuré sur une valeur et présenté comme un compte de type. *(Relevé à la sixième passe de relecture, après que personne ne l'avait comparé au type en cinq passes.)*

**Et ça ne change rien à la conclusion** : l'issue ne descend pas dans le `Schema`, elle descend comme événement — décision 5.

Mais le nombre de clés n'est pas le problème. Le problème est **leur forme** :

| Ce qu'il faudrait décrire | Pourquoi `Schema` ne peut pas |
|---|---|
| `Effect`, `Event`, `Target` | ce sont des **unions discriminées** — `Event` a **48 branches**, mesurées. `Schema` n'a pas d'union **[S2]** |
| les **23 unions de mots** du moteur | `Side`, `Phase`, `Does`, `When`, `Must`… chacune dérivée d'une liste `as const`. Il faudrait les aplatir en chaînes et perdre la vérification du compilateur |
| `cards` | les cartes entières, sorts imbriqués compris. **Et elles n'ont rien à faire là** : le navigateur les lit déjà dans la base à la story 5.4 |
| `board` | une classe qui range ses pièces dans des `ReadonlyMap`. **Mesuré, et le résultat est pire que prévu : `JSON.stringify(matchSeenBy(partie, camp))` ne rend rien du tout — il lève `Do not know how to serialize a BigInt`.** Le plateau porte **neuf** masques de cases en `bigint` : `occupiedMask.bits`, `blocksSightMask.bits`, `coverMask.bits`, et les deux moitiés de `freedMask`, `unitsOfMask` et `blocksMovementMask`. Avec un remplaçant qui les convertit en chaînes, le texte fait **1339 caractères** — et **aucune pièce n'y figure** : `unitsBySquare`, `terrainBySquare` et `itemsBySquare` sont des `Map`, qui s'écrivent `{}`. ⚠️ **Le chiffre se donne avec sa position**, parce que les masques s'écrivent en chiffres décimaux et que leur longueur dépend donc des cases occupées : les 1339 sont ceux de `e1:king@lower/hero d8:queen@upper/hero`, et la longueur va de 1333 à 1345 selon où sont les deux héros. **Ce n'est pas le chiffre qui compte, c'est qu'aucune pièce n'y soit** |

### La piste du texte, et pourquoi elle tombe

Le moteur sait déjà écrire une position en texte ([ADR-10](../../Docs/architecture.md)), et une partie enregistrée est **exactement ça** : une position écrite, plus la liste des coups tapés — `SavedMatch` porte `position`, `rules`, `decks`, `cards`, `played`, et **aucune copie de l'état en cours de partie**.

D'où l'idée : un seul champ `@type("string")` portant la position entière. Colyseus le traite comme une valeur simple, et une valeur simple inchangée **n'envoie rien** **[S11]**.

**Mesuré dans ce dépôt**, sur une position de 16 pièces, 4 terrains et 2 objets cachés. ⚠️ **Le chiffre dépend presque entièrement de la longueur des identifiants d'unités**, qui est libre — donc il se donne par ses deux bouts, et avec de quoi le refaire :

| La position écrite | Taille | Écrire, relire, réécrire |
|---|---|---|
| identifiants courts — `a1:u1@lower`… | **338 octets** | rend **exactement le même texte** |
| identifiants réalistes — `a1:archer-lower-1@lower`… | **528 octets** | idem |

**Les deux positions, en entier** — ce sont elles qui ont été mesurées, et les deux sont déjà sous forme canonique, donc l'écrire puis la relire rend **exactement** le même texte :

```
c4:name-wood+blocks-sight d4:name-marsh+cost-2 e5:name-fortress+protects f5:name-wood+blocks-sight b3:killer@lower/hidden g6:killer@upper/hidden a1:u1@lower b1:u2@lower c1:u3@lower d1:u4@lower e1:h1@lower/hero f1:u5@lower g1:u6@lower a8:u7@upper b8:u8@upper c8:u9@upper d8:u10@upper e8:h2@upper/hero f8:u11@upper g8:u12@upper h8:u13@upper
```

```
c4:name-wood+blocks-sight d4:name-marsh+cost-2 e5:name-fortress+protects f5:name-wood+blocks-sight b3:killer@lower/hidden g6:killer@upper/hidden a1:archer-lower-1@lower b1:pikeman-lower-1@lower c1:escort-lower-1@lower d1:shieldbearer-lower-1@lower e1:mage-lower@lower/hero f1:halberdier-lower-1@lower g1:scout-lower-1@lower a8:archer-upper-1@upper b8:pikeman-upper-1@upper c8:escort-upper-1@upper d8:shieldbearer-upper-1@upper e8:priest-upper@upper/hero f8:halberdier-upper-1@upper g8:scout-upper-1@upper h8:herald-upper-1@upper
```

Même au bout haut, à trente coups par partie, cela ferait **seize kilo-octets** pour toute la partie. **Le débit n'est pas un sujet**, et c'est tout ce que cette mesure sert à dire.

**⛔ Et pourtant elle tombe, sur une mesure.** Cette écriture ne sait pas dire deux choses dont l'écran a besoin :

- **`inForce`** — *« les caractéristiques de cette pièce ont déjà été calculées, donc la portée écrite à côté d'elle est la bonne »*. Le mot n'apparaît **pas une fois** dans le fichier de la notation.
- **`exposed`** — *« elle a tiré depuis son abri, elle n'y est plus protégée »*. Il y apparaît une fois, dans un commentaire qui dit précisément qu'il n'y est pas : *« what the engine writes, never a word of a position »*.

C'est cohérent : **la notation écrit une position, pas le plateau en vigueur** — celui dont les caractéristiques de chaque pièce ont été calculées. L'écran, lui, dessine le plateau en vigueur ([ADR-15](../../Docs/architecture.md), story 4.1.2). Faire descendre du texte perdrait donc de l'information, et la rattraper demanderait d'ajouter des mots à la notation — c'est-à-dire de changer la notation du jeu pour les besoins du réseau. *(Avis : c'est le mauvais sens. La notation sert à écrire une partie pour la rejouer ; elle n'a pas à porter ce qu'un écran affiche.)*

---

## 3. Pourquoi les événements seuls ne suffisent pas non plus

### Ce que Colyseus donne gratuitement, et seulement à l'état

| Moment | Ce que Colyseus fait tout seul |
|---|---|
| **un joueur rejoint** | *« When a client joins a room, the server sends all the types that compose the room's state, followed by the full state »* **[S1]**. Dans le code : `if (this.state) { this.sendFullState(client); }` **[S12]** |
| **un joueur se reconnecte** | *« On a successful reconnection the server sends a full state snapshot »*, et *« The SDK reconciles that snapshot into the existing state tree rather than rebuilding it »* **[S7]** |

**Il n'y a aucun équivalent pour les messages.** Rien, chez Colyseus, ne rejoue les messages qu'un client a manqués.

Donc une voie « événements seuls » oblige à écrire soi-même : **(a)** l'envoi d'un état complet à l'arrivée, **(b)** le même après une reconnexion, **(c)** une numérotation des événements pour qu'un client sache qu'il en a manqué un. Les trois sont gratuites du côté de l'état.

*(Avis : ce n'est pas un détail d'optimisation. Un joueur qui recharge sa page est le cas ordinaire, pas le cas rare, et avec Babylon dans la page il le fera.)*

### Le piège d'ordre, mesuré dans le code

C'est le point qui m'a le plus surpris, et il vaut pour **n'importe quelle** voie qui envoie des messages :

> **Un `broadcast` part immédiatement. Le correctif d'état attend jusqu'à 50 ms.**

Lu dans `Room.ts` : `broadcastMessageType` appelle `client.enqueueRaw(encodedMessage)` **tout de suite**, sauf si `afterNextPatch` est posé ; dans ce cas le message est mis en file et vidé **à l'intérieur de `broadcastPatch()`, juste après `applyPatches`** **[S12]**. Et `patchRate` vaut **50 ms** par défaut **[S6]**.

**La règle qui en sort, et elle n'est pas négociable : tout message descendant porte `afterNextPatch: true`.** Sinon l'écran reçoit *« le piquier est mort »* avant de recevoir le plateau où il a disparu.

---

## 4. La décision — le `Schema` est le contrat du plateau

**Le `Schema` ne décrit ni `Match` ni une position : il décrit ce que l'écran doit dessiner.**

```
le moteur                     la salle                      le navigateur
──────────                    ────────                      ─────────────
play(match, action)
  → un état neuf    ──►   matchSeenBy(match, camp)
  → des événements         puis RECOPIE dans le Schema  ──correctifs──► game$ ──► React + Babylon
                           eventsSeenBy(events, camp)    ──messages───►
                              avec afterNextPatch: true
```

Trois choses à dire sur ce dessin.

**Un.** La salle garde l'état du moteur **tel quel, en mémoire**, dans une variable ordinaire — c'est la source de vérité, immuable, et le moteur ne sait toujours pas qu'un réseau existe.

**Deux.** **Cette recopie est le seul endroit du projet où l'on modifie quelque chose sur place.** Elle retrouve chaque instance `Schema` par son identifiant et lui écrit ses valeurs simples. Elle ne remplace **jamais** une instance ni une collection *(point 7 de la réponse courte)*. C'est du code à nous, mesuré comme le reste.

**Trois. La forme du `Schema` ne se décide pas ici.** Elle est le **contrat du plateau**, et la story 5.13 l'écrit déjà : *« ce qu'il reçoit — unités, cases permises, surlignages, échec, dernier coup — et ce qu'il renvoie — une case cliquée »*. Cette étude dit seulement : **ce contrat-là est ce que le `Schema` portera**, et il doit donc être écrit en pensant qu'il voyagera.

### Et l'information cachée : pas forcément `StateView`

**`StateView` ne filtre que l'état, jamais les messages.** Lu dans le code : elle vit dans l'encodeur de l'état, et `client.send` / `broadcast` passent par un chemin qui **ne mentionne pas `client.view`** **[S12]**. C'est un fait à connaître avant de compter dessus.

Deux chemins marchent, donc :

| Chemin | Ce que ça donne |
|---|---|
| **un `Schema` par camp**, recopié depuis `matchSeenBy(match, camp)` | le moteur décide ce qu'un camp sait, la salle ne décide rien. **C'est déjà écrit** : c'est la story 5.1 |
| un seul `Schema`, les champs secrets marqués `.view()` | le filtrage est chez Colyseus, et il faut l'alimenter carte par carte |

**Je recommande le premier** *(avis)*, et pour une raison qui n'est pas technique : **la story 5.1 a déjà tranché qui décide**. Le moteur rend la partie telle qu'un camp a le droit de la voir ; la salle ne fait que transporter. Mettre la main dans un `Schema` partagé puis la cacher avec `StateView` remettrait la décision chez Colyseus, et obligerait à faire confiance à un filtre qu'un oubli ouvre en silence.

La démo officielle de jeu de cartes de Colyseus fait d'ailleurs **les deux** : la main est un champ `.view()`, mais **la pioche n'est pas dans l'état du tout** — `private drawPile: UnoCard[]`, dont seul le nombre est synchronisé **[S9]**. *« Ce qui doit rester invisible n'entre pas dans l'état »* est la leçon de sa propre source.

⚠️ **Deux avertissements sur `StateView`, si on la prend quand même.** *« Avoid relying on StateView for large datasets: it is not optimized for that yet »*, et *« A single `.view()` field anywhere in the state tree changes the cost model for the whole room »* — le serveur encode alors **par client** au lieu d'une fois **[S3]**. À deux clients par salle, cela veut dire encoder deux fois : l'avertissement vise les salles à cinquante joueurs, pas la nôtre.

### Les limites du `Schema` à connaître

| Limite | Ce qu'elle dit |
|---|---|
| **63 champs** par `Schema`, héritage compris. En 0.18 le 64ᵉ est **refusé à la définition de la classe** **[S4]** | bonne nouvelle : avant, il se passait et désynchronisait les clients en silence |
| le nombre de champs **ne coûte rien** sur le réseau **[S3]** | un champ d'index 62 coûte autant qu'un champ d'index 0 |
| `MapSchema` : **clés `string` uniquement**, et *« keep them short, the key is written on every insertion »* **[S2]** | nos cases s'appellent `d4` : deux caractères |
| `sort()` sur un `ArraySchema` **retransmet tout le tableau** **[S3]** | ne jamais trier côté serveur |
| les identifiants internes ne sont **jamais recyclés** **[S3]** | compte pour une salle qui vit des heures, pas pour une partie |
| `@type("string")` écrit en chaîne brute **lève à la définition** en 0.18 **[S2]** | il faut le style sans décorateur, voir §5 |
| un message **montant** est borné à **4 Ko** par le transport par défaut (`maxPayload = 4 * 1024`), réglable **[S12]** | une intention fait quelques dizaines d'octets |
| aucune limite de **profondeur** documentée | je n'en ai trouvé aucune mention |

---

## 5. Tester une salle — mesuré, pas supposé

> ### ⚠️ D'où vient ce que cette section prescrit, et ce qui lui manque
>
> Tout ce qui suit sur **le code de `@colyseus/testing`** est lu dans l'archive npm de `0.18.6` **[S15]**, et se revérifie en l'ouvrant.
>
> **Les deux pièges, eux, sont des observations**, faites en montant un projet d'essai **hors de ce dépôt**, qui **n'est pas livré** : il n'y a donc rien à relancer ici. Et ce projet tournait sous **`vitest@5.1.2`**, là où **ce dépôt déclare `"vitest": "^4.0.0"` et résout `4.1.11`** — une majeure d'écart, sur l'outil même dont les deux pièges décrivent le comportement.
>
> **Ce que ça veut dire pour la story 5.22** : les remèdes ci-dessous valent le coup d'être posés dès le premier fichier — ils ne coûtent rien et ils règlent un symptôme réel —, mais **le premier fichier de test de salle doit vérifier les deux pour de bon sous le vitest du dépôt**, et dire ce qu'il a vu. Une consigne dont la preuve a été prise ailleurs, sur une autre version, n'est pas une mesure.

### Ce que `@colyseus/testing` démarre vraiment

La documentation ne le dit pas. **Le code, si** **[S15]** : `boot()` démarre un **vrai serveur HTTP** sur un **vrai port TCP** — `DEFAULT_TEST_PORT = 2568` — et le client de test pointe sur `ws://127.0.0.1:<port>`. Ce n'est pas une imitation en mémoire : les clients envoient vraiment des octets et attendent vraiment la réponse, par le réseau de la machine elle-même.

`boot()` force `devMode: false`, `greet: false`, `gracefullyShutdown: false`, `displayLogs: false`.

### Le patron qui marche

**Vérifié en montant un projet et en lançant vitest** : `colyseus@0.18.12` + `@colyseus/testing@0.18.6` + `@colyseus/sdk` + `@colyseus/schema@5.0.53` + `vitest@5.1.2`, sous Node 24.16.0. **Six tests verts, trois fichiers, 517 ms, code de sortie 0, aucune option particulière.**

```ts
import { boot, type ColyseusTestServer } from '@colyseus/testing';

let colyseus: ColyseusTestServer;
beforeAll(async () => { colyseus = await boot(appConfig, 2599); });  // un port par fichier
afterAll(async () => { await colyseus.shutdown(); });
beforeEach(async () => { await colyseus.cleanup(); });
```

### ⛔ Le piège du port — à régler dès le premier fichier

**Vitest lance ses fichiers en parallèle. `boot()` prend 2568 par défaut. Deux fichiers, et ils se battent pour le port.** Reproduit :

```
Error: listen EADDRINUSE: address already in use :::2568
HookTimeoutError: Hook timed out in 10000ms.
TypeError: Cannot read properties of undefined (reading 'shutdown')
      Tests  1 passed | 1 skipped (2)
```

Trois choses à voir là-dedans, et c'est pour ça que ce piège mérite un paragraphe :

1. la cause est en haut, mais **l'erreur qu'on lit en premier est la dernière** — un `TypeError` dans le `afterAll`, parce que la variable est restée vide ;
2. le `beforeAll` **pend dix secondes** avant d'abandonner ;
3. le compte final dit **`1 passed | 1 skipped`**, pas *« 1 failed »*. **Un fichier sauté n'est pas rouge** — et une suite qui saute un fichier en silence est exactement ce que ce dépôt refuse.

**Deux remèdes, les deux vérifiés verts** : un port distinct par fichier, ou `--no-file-parallelism`. **Le port par fichier est meilleur** *(avis)* : il garde le parallélisme, et la suite parle déjà à la base locale, elle n'a pas besoin d'être sérialisée en plus.

### Les décorateurs ne passent pas, et le message ne le dit pas

Écrit en style classique, `@type('string') toPlay: string`, le fichier entier échoue avant le premier test :

```
SyntaxError: Invalid or unexpected token
```

**Le message ne nomme ni la ligne ni le décorateur.** Esbuild, le transpileur de vitest, ne les transforme pas sans qu'on le lui demande.

⚠️ **Et Colyseus répond à ce piège, sur la page que cette étude cite déjà deux fois** *(relevé par la relecture, et vérifié à la source)*. `docs.colyseus.io/faq` porte **deux** entrées là-dessus — *« TypeScript decorators aren't working »* et *« Why is my room state not synchronizing with the client? »* — et elles demandent **deux réglages, pas un** **[S10]** :

```json
{ "compilerOptions": { "experimentalDecorators": true, "useDefineForClassFields": false } }
```

Le second compte autant que le premier : *« This flag makes sure the decorators define property accessors properly »*, et sans lui l'état **ne se synchronise pas** — en silence, ce qui est pire que le `SyntaxError` ci-dessus. Le renvoi est `colyseus/colyseus#510`.

**Et la même page dit pourquoi la recommandation ne change pas** : *« The `schema()` builder does not need any tsconfig flags »*. L'API sans décorateur ne demande **aucun** réglage, c'est celle que la 0.18 recommande **[S2]**, et elle marche sous le vitest du dépôt sans rien configurer. Mais la story 5.22 doit savoir que l'autre chemin existe, et qu'il coûte deux réglages dont l'un se paie en panne muette :

```ts
import { schema, t } from '@colyseus/schema';
export const TurnState = schema({ toPlay: t.string(), moves: t.number() });
```

⚠️ **Et un sous-piège mesuré** : `t.string('lower')` **ne pose pas de valeur par défaut**. L'état du serveur reste vide, un nombre vaut `undefined`, puis `NaN` après un `+= 1`. **Les valeurs initiales se passent au constructeur** : `new TurnState({ toPlay: 'lower', moves: 0 })`.

### La couverture mesure bien le code d'une salle

```
File      | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
 app.ts   |     100 |       50 |      80 |     100 | 17
```

`@vitest/coverage-v8` instrumente le code de la salle, et la ligne non couverte était **exactement** le crochet de déconnexion. **Pour un dépôt à 100 %, cela veut dire que la branche de déconnexion devra être jouée par un vrai test** — et elle l'est : voir §6.

⚠️ **Non vérifié** : le fournisseur `istanbul`. Seul `v8` a été essayé, et c'est celui du dépôt.

### Une seule attente à la fois

Lu dans le code : `waitForNextMessage` **écrase** le champ qui porte l'attente **[S15]**. Deux attentes concurrentes sur la même salle, et la première n'est jamais résolue. Même chose pour l'attente d'un correctif. Et le délai de rejet est de **3000 ms**, en dur côté serveur, non réglable depuis TypeScript — l'interface déclarée ne porte pas le second paramètre que l'implémentation accepte.

### Ce que ça ajoute au dépôt

`apps/` ne contient que `web`, et **ni les tests ni la couverture ne regardent `apps/server`** : `vitest.config.ts` inclut `packages/*/**/*.test.ts`, `scripts/**` et `apps/web/**/__tests__/**`, et rien d'autre. La story 5.22 devra donc ajouter, dans le même lot :

- le dossier `apps/server` et son manifeste, qui dépend de `@card/engine` comme `@card/web` le fait ;
- son motif dans `test.include` **et** dans `coverage.include` de `vitest.config.ts` ;
- un `typecheck:server` dans le `package.json` de la racine, et sa ligne dans `verify` — parce que `typecheck` n'enchaîne aujourd'hui que la racine et le web.

---

## 6. La reconnexion, et la mort du processus — deux problèmes, pas un

### Ce qu'`allowReconnection` fait

```ts
public allowReconnection(previousClient: Client, seconds: number | "manual"): Deferred<Client>
```

⚠️ **Et ce n'est plus `onLeave` qu'il faut écrire : c'est `onDrop`.** En 0.18, `Room` porte `onDrop?(client, code?)`, et le code choisit `(this.onDrop || this.onLeave)`, `onDrop` d'abord **[S12]**. **`onDrop` ne reçoit que les départs non consentis** ; `onLeave` reçoit tout, y compris celui qui quitte volontairement.

Ce que le corps fait, lu **[S12]** : `"manual"` vaut l'infini · rejet immédiat si le client n'a jamais fini d'entrer, ou si la salle se démonte · **deux appels pour le même jeton rendent le même objet**, *« may occur during network switches »* · à la réussite, l'authentification, les données du joueur et la vue sont recopiées, **et le `sessionId` est conservé**.

**Vérifié en le jouant** — ⚠️ **dans le projet d'essai hors dépôt, sous `vitest@5.1.2`, comme tout le §5 : voir son encadré.** Ce qui suit est donc une observation, pas une mesure que ce dépôt sait refaire :

```
✓ an unconsented leave reaches onDrop and the seat is held, then reclaimed (167ms)
    after drop, clients: 0
    after reconnect, clients: 1 sessionId same? true
✓ a consented leave does NOT hold the seat (70ms)
```

Et sur un départ consenti, le serveur imprime de lui-même : `❌ room "…" has been disposed. Did you miss .allowReconnection()?`

**Donc la branche de déconnexion est atteignable par un test**, et le 100 % du dépôt tient.

### ⛔ Ce qu'il ne couvre pas — et ce n'est pas un oubli de Colyseus

**Si le processus Node meurt, les salles meurent avec lui.**

| Ce qu'on pourrait espérer | Ce que c'est vraiment |
|---|---|
| l'annuaire des salles (*driver*) garderait l'état | **non** : il porte le nom, l'identifiant, le processus, le nombre de clients, les verrous — et **le mot « state » n'y apparaît pas une seule fois** **[S13]**. Au démarrage, Colyseus **efface** les salles du processus mort |
| la *presence* le garderait | **non** : c'est un canal de messages entre processus plus un magasin clé-valeur, pour coordonner plusieurs processus |
| `onCacheRoom` / `onRestoreRoom` seraient faits pour ça | **ils existent, ils restaurent vraiment un état — et ils ne tournent qu'en mode développement.** Tous leurs points d'appel sont derrière un `if (isDevMode)`, et la documentation écrit *« Do not use devMode in a production environment »* **[S8]** |

Et à l'arrêt, le code choisit son message selon le mode : `MAY_TRY_RECONNECT` en développement, **`SERVER_SHUTDOWN` en production** **[S12]**. En production, tout le monde est déconnecté et les salles sont détruites.

**La recette officielle, elle, existe — et elle dit que c'est à nous.** La foire aux questions de Colyseus porte une entrée *« How do I persist room data? »* : *« Rooms are ephemeral by default. To persist data: Use a database (Postgres, MongoDB, Redis) to save game state · Load state in `onCreate()`, save in `onDispose()` »* **[S10]**. C'est **trois lignes et un renvoi** : la forme est donnée, le contenu est à écrire. Et le ticket qui demandait que Colyseus le fasse lui-même est **fermé depuis le 2020-10-20** **[S16]** — la réponse du projet est celle-là, et elle ne changera pas.

> ### ✅ Et le dépôt a déjà l'ingrédient que cette recette réclame
>
> La recette demande une base qui porte l'état ; le dépôt en a une, et mieux que ça : **chaque coup est écrit en base dès qu'il est joué** *(story 4.2, reprise par la 5.23)*, et **`packages/match-log` rejoue une partie et dit où un rejeu a dérivé**. Une partie enregistrée **n'est rien d'autre** qu'une position écrite plus la liste des coups : `SavedMatch` ne porte aucune copie de l'état en cours de partie.
>
> **Reconstruire une salle est donc un `onCreate` qui relit les coups de la partie et les redonne au moteur.** C'est la story 5.25, et elle ne dépend de rien chez Colyseus. `onCacheRoom` / `onRestoreRoom` **ne doivent pas y entrer**.

### Cinq notes de version qui comptent

Entre `colyseus@0.18.12` *(2026-11-07)* et `@colyseus/core@0.18.30` *(2026-11-25)*, la version que le §1 annonce installée **[S16]** :

| Version | Ce qu'elle corrige |
|---|---|
| `@colyseus/core` 0.18.26 | *« Awaiting `allowReconnection()` in `onLeave()` no longer keeps a consented `room.leave()` waiting »* |
| `@colyseus/core` 0.18.27 | une demande de partie pendant un arrêt propre échoue proprement, code 503 |
| `@colyseus/core` 0.18.28 | l'exception d'un `onLeave()` ou d'un `onDrop()` est **affichée** au lieu d'être avalée — ⚠️ **en développement seulement** : *« In development (when `NODE_ENV` isn't `production`) … You used to need `DEBUG=colyseus:errors` to see either »*. **En production, il faut toujours ce drapeau** |
| `@colyseus/core` 0.18.29 | une réponse HTTP volumineuse ne reste plus suspendue sur un client lent, et une erreur ne laisse plus fuir sa cause au navigateur — **rien à faire pour nous**, le serveur du jeu ne sert aucun fichier |
| `@colyseus/core` 0.18.30 | *« Hardened how room input is decoded. **Update `@colyseus/schema` to 5.0.51 or later as well.** »* — ⚠️ **c'est une contrainte sur une seconde dépendance**, et le §1 l'annonce en 5.0.53, donc elle est satisfaite |

⚠️ **Et la 0.18.28 porte autre chose, qui touche la décision 6.** Elle ajoute `autoBatchMessages` : tous les messages d'un même battement partent en une seule écriture de socket, **dans le même ordre**. C'est éteint par défaut, et il faut le transport assorti (`@colyseus/ws-transport` 0.18.5). **Nous n'en avons pas besoin** — un coup au tour par tour envoie quelques messages, pas des centaines. ⚠️ **Et ce n'est pas une garantie générale sur l'ordre des messages** : la note dit que le groupement **conserve** l'ordre d'un même battement, elle ne dit rien de l'ordre hors groupement. La décision 6 ne s'appuie pas dessus — elle s'appuie sur `afterNextPatch`, qui règle un autre problème : l'avance du message sur le correctif d'état.

⚠️ **La première est un vrai défaut, et elle vise `onLeave`.** Écrire `onDrop`, comme le dit le point ci-dessus, l'évite. Mais `colyseus@0.18.12` ne déclare que `"@colyseus/core": "^0.18.10"` : la résolution donnera une version récente, **la version n'est pas fixée**. *(Avis : fixer `@colyseus/core` à une version exacte, sans `^`. ⚠️ **Le dépôt n'a aucun précédent à invoquer ici** : Babylon n'est pas installé, et aucun de ses dix manifestes ne fixe une version exacte — `grep -rn babylon --include=package.json` ne rend rien. C'est donc un avis, pas une pratique maison.)*

---

## 7. L'hébergement

> ### ✅ Tranché par l'utilisateur le 2026-12-13 : **on ne l'héberge pas, on le fait tourner en local**
>
> Ses mots : *« pour l'instant on se fout de savoir ou on va héberger colyseus, on va fle faire tourner en local »*.
>
> **Ce que ça veut dire pour le dépôt** : la salle tourne sur la machine du développeur, en `ws://localhost`, et **aucune story de l'Epic 5 n'a besoin d'un hébergeur**. Deux joueurs sur le même réseau suffisent à jouer les parties d'essai que la story 5.24 demande.
>
> **Et ce que ça ne retire pas** : la question se reposera le jour où quelqu'un jouera depuis ailleurs — un certificat, donc `wss://`, donc un nom de domaine. Ce qui suit reste écrit pour ce jour-là.

### Colyseus Cloud — et le chiffre qui n'est pas publié

Lu sur leur page de tarifs le 2026-12-13 **[S5]** :

| | |
|---|---|
| prix d'entrée | **« starts at $15/mo »** |
| base de facturation | **par localisation** — chacune est facturée à part |
| module « grappe » | **$100/mo**, marqué en version d'essai |
| limites de joueurs | **aucune** — ni connectés, ni par jour, ni par mois |
| bande passante | illimitée |
| localisations · engagement de service | **32** · **99,9 %** |
| inclus | déploiement en une commande, déploiement sans coupure, certificat géré, surveillance, journaux, alertes |
| offre gratuite | **aucune** — leur foire aux questions répond *« Not at the moment »* |

⛔ **Le détail des offres — nom, prix, processeurs, mémoire — n'est publié nulle part en texte.** Leur page de documentation en nomme quatre et **ne donne ni prix, ni processeur, ni mémoire** **[S5]**. Il faut ouvrir leur simulateur ou un compte pour les obtenir. **Ça n'a pas été fait.**

### Un serveur à soi

Ce qu'il faut, lu dans leur documentation de déploiement **[S5]** :

| Pièce | Ce qu'ils disent |
|---|---|
| **Node** | 22 dans leur modèle Docker — les manifestes exigent `>= 22.x` |
| **Gestionnaire de processus** | **PM2**, en mode `fork`. Leur documentation écrit en majuscules : **« IMPORTANT: DO NOT use 'cluster' mode »** |
| **Reverse proxy** | **nginx**, avec les en-têtes de montée en WebSocket et **`proxy_read_timeout 86400s`** |
| **Certificat** | *« It's recommended to acquire your certificate from LetsEncrypt »* |

⚠️ **Ces 24 heures de délai ne sont pas un détail.** Le défaut de nginx est de **60 secondes**, et un jeu au tour par tour reste silencieux plus longtemps que ça. Sans cette ligne, le proxy coupe des connexions saines.

**Et deux bonnes nouvelles** : les sessions collantes **ne sont pas nécessaires** — la réservation de place lie déjà chaque joueur au processus qui tient sa salle **[S5]** — et tant qu'il n'y a qu'un processus, ni annuaire partagé ni canal entre processus ne sont utiles.

**Docker** : un modèle minimal, et rien d'autre. Pas de composition officielle, pas d'image publiée **[S5]**.

### Les prix, et ce qu'ils valent

⚠️ **Ces chiffres viennent de comparatifs tiers, pas des pages de tarif des hébergeurs. Plusieurs se contredisent. À confirmer avant de budgéter** **[S18]**.

| Hébergeur | Chiffre lu | Réserve |
|---|---|---|
| **Hetzner** | **≈ 3,79–4,35 €/mois** pour 2 cœurs / 4 Go | deux sources, deux chiffres |
| **Fly.io** | $10,70/mois pour 1 cœur / 2 Go | aucune source claire pour 2 cœurs |
| **Render** | $25/mois = 2 Go mais **1 cœur** ; $85/mois = 4 Go / 2 cœurs | **aucun palier à 2 cœurs / 2 Go** |
| **Railway** | $5 de base, puis la consommation | pas de prix fixe par construction |

> *Avis.* Pour une salle à deux joueurs et un moteur en TypeScript pur, la charge processeur est négligeable : il n'y a pas de boucle de simulation, rien ne tourne entre deux coups. **Le plus petit nœud de n'importe lequel suffira.** Le choix se joue sur l'exploitation — certificat, redémarrage, journaux —, pas sur la puissance. Les 15 $ de Colyseus Cloud achètent le certificat géré, le déploiement sans coupure et un engagement de service ; les ~4 € d'un Hetzner laissent tout cela à notre charge.

### Next.js sur Vercel qui parle à un Colyseus hébergé ailleurs

**Personne ne l'a documenté de bout en bout.** Les points de friction ci-dessous sont recoupés, pas recopiés d'un guide **[S19]**.

| Sujet | Ce qui se passe |
|---|---|
| **le WebSocket** | **aucun problème, et c'est le point à retenir** : le navigateur l'ouvre **directement** vers le serveur Colyseus. Il ne passe pas par Vercel, qui ne sert que des fichiers et des fonctions HTTP |
| **le certificat** | **obligatoire** : une page en `https://` ne peut pas ouvrir une connexion en clair, le navigateur refuse. Le client de Colyseus passe automatiquement en `wss://` quand on lui donne une adresse en `https://` **[S7]** |
| **le domaine** | un sous-domaine à nous, pointé sur le serveur, pour obtenir le certificat |
| **CORS** | concerne **le HTTP qui cherche une partie**, pas le WebSocket — sa poignée de main n'y est pas soumise. À régler côté Colyseus, en nommant l'origine |
| **les variables** | l'adresse du serveur doit être lisible par le navigateur, donc préfixée `NEXT_PUBLIC_`. ⚠️ **Et une par environnement** : chaque déploiement d'aperçu a son propre domaine, ce qui alourdit la liste d'origines autorisées |
| **la protection des aperçus** | les adresses d'aperçu renvoient **401** quand elle est active |

⚠️ **Une piste à écarter** : réécrire un sous-chemin de Vercel vers le serveur WebSocket pour n'avoir qu'une seule origine. *Avis : ça ferait repasser la connexion par Vercel, ce que la première ligne du tableau évite justement.* Non vérifié, et douteux.

*(Et pour mémoire : `endel/colyseus-vercel` existe, écrit par l'auteur de Colyseus, et son propre texte dit **« Demo-grade »** et **« Single-instance only »**, en citant la documentation de Vercel : *« WebSocket connections close when a Vercel Function reaches its maximum duration »* **[S20]**. Une partie au tour par tour dépasse ces durées sans qu'un coup soit joué. Rien là-dedans ne rouvre ADR-09.)*

---

## 8. Ce que je n'ai pas trouvé

1. **Les prix et les gabarits des offres Colyseus Cloud.** Seulement *« starts at $15/mo »* et quatre noms. Le reste est dans un simulateur.
2. **Aucun exemple public de test de salle écrit avec vitest.** Les exemples officiels sont tous écrits avec d'autres outils ; ceux de cette étude ont été écrits pour elle.
3. **Aucun exemple de salle reconstruite depuis un journal de coups.** La recette officielle existe et tient en deux lignes — *« Load state in `onCreate()`, save in `onDispose()` »* **[S10]** — mais **aucun code public ne la montre appliquée à un rejeu**, qui est notre cas : nous n'enregistrons pas un état, nous enregistrons des coups.
4. **Aucun guide Vercel + Colyseus.**
5. **Aucune documentation** d'`assign()`, `restore()`, `toJSON()` ni `clone()` : tout ce que cette étude en dit vient de la lecture du code **[S11]**.
6. **Aucune limite de profondeur** du `Schema`, nulle part.
7. **Aucune limite de taille** documentée pour un message serveur → navigateur.
8. **Aucun projet** qui branche un moteur immuable, de style journal d'événements, sur Colyseus et en rende compte. Un fil de discussion s'en approche ; sa réponse n'a pas pu être lue, donc elle n'est pas citée.
9. **La couverture avec le fournisseur `istanbul`**, et la page `deployment/graceful-shutdown` de Colyseus, qui **renvoie 404** — la question a été tranchée en lisant la source.

---

## 9. Ce que cette étude change dans le dépôt

| Fichier | Ce qui change |
|---|---|
| [`Docs/colyseus/README.md`](../../Docs/colyseus/README.md) | §4 : le paquet client est `@colyseus/sdk` · §9 : la question est **tranchée**, ce fichier renvoie ici · §10 : les quatre points « à creuser » sont instruits |
| [`Docs/architecture.md`](../../Docs/architecture.md) | ADR-09 : *« le penchant est la seconde »* devient la décision prise, avec son renvoi |
| story **5.13** | **elle devient plus importante qu'elle n'en avait l'air** : le contrat du plateau est aussi la forme du `Schema`. Elle s'écrit en sachant qu'il voyagera |
| story **5.22** | `apps/server`, les deux motifs de `vitest.config.ts`, `typecheck:server` dans `verify`, un port de test par fichier, `onDrop` et non `onLeave`, `afterNextPatch: true` sur tout message |
| story **5.25** | la reprise est **à nous** : un `onCreate` qui relit les coups. `onCacheRoom` / `onRestoreRoom` n'y entrent pas |

**Et la décision qui restait à l'utilisateur est prise** : **on fait tourner la salle en local**, tranché le 2026-12-13 *(§7)*. Aucune story de l'Epic 5 ne dépend donc d'un hébergeur.

---

## Les sources

| | |
|---|---|
| **[S1]** | https://docs.colyseus.io/state — synchronisation, poignée de main, état complet à l'arrivée |
| **[S2]** | https://docs.colyseus.io/state/schema — les types, les 63 champs, les clés de `MapSchema`, l'absence d'union |
| **[S3]** | https://docs.colyseus.io/state/optimization — le coût d'une vue, les identifiants internes, le nombre de champs, `sort()` |
| **[S4]** | https://docs.colyseus.io/migrating/0.18 — 63 champs refusés à la définition, passage à `@colyseus/schema` 5.0.x |
| **[S5]** | https://colyseus.io/pricing · https://docs.colyseus.io/cloud/compute-plans · https://docs.colyseus.io/cloud/pricing-billing · https://docs.colyseus.io/deployment/ · https://docs.colyseus.io/faq |
| **[S6]** | https://docs.colyseus.io/room — `patchRate` à 50 ms, `broadcast` et `afterNextPatch`, l'état modifiable |
| **[S7]** | https://docs.colyseus.io/room/reconnection — `allowReconnection`, la partie entière renvoyée au retour, les codes de fermeture |
| **[S8]** | https://docs.colyseus.io/server/devmode — *« Do not use devMode in a production environment »* |
| **[S9]** | https://github.com/colyseus/turnbased-cards-demo — son état, sa vue, et sa pioche hors de l'état |
| **[S10]** | https://docs.colyseus.io/faq — la table « état ou message » |
| **[S11]** | https://github.com/colyseus/schema — `src/Schema.ts` (`assign`, `restore`, `toJSON`, `clone`), `src/annotations.ts` (les trois affectateurs et leur garde), `src/types/custom/MapSchema.ts` |
| **[S12]** | https://github.com/colyseus/colyseus — `packages/core/src/Room.ts` (`sendFullState`, `broadcastPatch`, `allowReconnection`, `onDrop`, `onBeforeShutdown`), `src/MatchMaker.ts`, `packages/transport/ws-transport/src/WebSocketTransport.ts` (`maxPayload`) |
| **[S13]** | `@colyseus/core`, `src/matchmaker/driver.ts` et `src/presence/Presence.ts` — lus dans l'archive npm |
| **[S14]** | `npm view`, le 2026-12-13 — les six versions du §1 |
| **[S15]** | `@colyseus/testing@0.18.6`, lu dans l'archive npm — `src/index.ts`, `src/TestServer.ts`, `src/Room.ext.ts`, `package.json` |
| **[S16]** | https://api.github.com/repos/colyseus/colyseus/releases · https://github.com/colyseus/colyseus/issues/341 — *« Persist room state between restarts »*, **fermé le 2020-10-20**, `state_reason: completed` |
| **[S17]** | [`Docs/colyseus/README.md`](../../Docs/colyseus/README.md) §9 et §10, et [`Docs/architecture.md`](../../Docs/architecture.md) ADR-09 — la question posée |
| **[S18]** | comparatifs tiers de prix d'hébergement, **à confirmer** : getdeploying.com, betterstack.com, sota.io |
| **[S19]** | https://community.vercel.com — la demande de WebSocket natif · https://vercel.com/kb/guide/how-to-enable-cors |
| **[S20]** | https://github.com/endel/colyseus-vercel — son propre texte : *« Demo-grade »*, *« Single-instance only »* |

**Les mesures faites dans ce dépôt**, le 2026-12-13 : les clés de `Match` et la taille du JSON d'une vue · les 69 types exportés et les 23 unions de mots · les 48 sortes d'événements · les 338 et 528 octets d'une position, écrite puis relue sans qu'un caractère change · l'absence de `inForce` et d'`exposed` dans la notation · l'état de `vitest.config.ts` et des commandes de la racine.
