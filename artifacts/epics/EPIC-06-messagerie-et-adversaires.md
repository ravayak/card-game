# EPIC-06 — Messagerie, notifications et recherche d'adversaire

> **Ouverte le 2026-12-07.** Rien n'est codé et aucune story n'a de fichier : les titres sont des **pistes à étudier**.

## Les décisions de l'utilisateur — 2026-12-07

| Décision | Ses mots |
|---|---|
| Les joueurs s'écrivent librement, y compris en partie | *« les joueurs doivent pouvoir dialoguer s'ils le souhaitent »* |
| L'administration diffuse des messages en temps réel | *« la partie administrative (moi ou x) pourra communiquer en broadcast avec les joueurs pour leur envoyer des messages en temps réel »* |
| Pas de Supabase Realtime | *« il n y ayura pas de supabase realtime, si le jeu se développe davantage, je ne veux pas de surcout supplémentaire. »* |
| La messagerie a sa propre epic | *« il faut dédier une epic à ce topic »* |
| Supabase garde les messages des absents ; ils sont marqués lus puis supprimés, en s'inspirant d'Ecalis | *« il faut mettre en place le système de notification avec supabase qui va conserver les messages pour les absents au moment ou ils vont se reco et prévoir que les messages soient bien marqués comme lus pour être supprimés. »* |
| Un défi expire, puis disparaît | *« S'il est absent le défi sera annulé au bout d'un certain temps, on peut considérer quelques minutes (à définir précisément) et alors la notification est supprimée. »* |
| Les messages ont un historique, puis une purge | *« Je pense qu'on peut conserver un histoirque pendant un temlps après quoi il y a une purge »* |
| Défis personnels, et recherche d'un adversaire au hasard, classée ou amicale | *« on va proposer des défis personnels mais il faudra un mode ou on recherche un adversaire random (à son niveau "élo" ou dans le cadre d'une partie amicale) »* |
| Aucune session anonyme : chaque joueur a un compte | *« oui aucune session anonyme autorisée »* |
| La recherche d'adversaire n'est pas dans la première version ; l'invitation d'un joueur, si | *« dans la premiere version on se fout du matchmaking, mais ca n'empeche pas qu'o nveuille m le mettre en place? il est évident que je veux pouvoir faire des parties de test entre moi et un autre joueur que je vais inviter »* |

L'invitation d'un joueur pour une partie de test appartient donc à l'[Epic 5](./EPIC-05-ecran-de-jeu.md), story 5.24.

## Comment ça marche

**Colyseus** est notre serveur. Chaque page web ouvre avec lui une ligne qui reste ouverte. Une **room** est un groupe de lignes, dans le serveur ; le joueur ne la voit pas. Chaque joueur est dans une room commune à tous les connectés, et pendant une partie il est aussi dans celle de la partie.

| Ce qui circule | Chemin | Supabase |
|---|---|---|
| **Message de discussion** | le serveur le transmet au destinataire connecté | **il l'enregistre**, pour l'historique et pour les absents |
| **Annonce** | le serveur l'envoie à toutes les lignes ouvertes | **il l'enregistre**, pour ceux qui se connectent plus tard |
| **Défi** | Alice → serveur → fenêtre « Accepter / Refuser » chez Bob | **non** : le défi vit dans la mémoire du serveur et expire |
| **Recherche d'adversaire** | file d'attente dans le serveur, puis room de partie | seulement le niveau du joueur |

## Ce qui a été vérifié sur Colyseus (version 0.18.12)

- Un navigateur peut être dans deux rooms à la fois — **vérifié par un essai**.
- Colyseus n'a aucune commande « envoie à tel joueur » : le serveur doit tenir la liste « tel joueur, telle ligne ».
- Il ne garde rien pour un absent — **vérifié par un essai** : le message est perdu, même pendant le délai de reconnexion.
- Pas de fonction « défi », ni de messagerie, ni d'amis. Il fournit la réservation d'une place dans une room et une file d'attente (`QueueRoom`) — **lu dans son code, pas essayé**.
- Avec plusieurs serveurs, il faudra Redis, et écrire soi-même le routage vers un joueur connecté ailleurs.

## Le modèle d'Ecalis pour les messages gardés

| Besoin | Chez Ecalis |
|---|---|
| Notification personnelle | table `notifications`, avec la liste des destinataires |
| Lu | table `notification_reads` ; une notification lue n'est plus renvoyée |
| Suppression | purge chaque nuit (1 jour après lecture par tous, sinon 7 jours) |
| Annonce pour tous | table à part, et une date par joueur « dernières annonces vues » |
| Absent | Legend State relit ce qui est nouveau à la reconnexion |

**Ce qui change chez nous** : c'est le serveur Colyseus qui prévient la page, et non Supabase. Le serveur écrit les messages. Pour envoyer une annonce en direct, il faut une page ou une commande d'administration, qu'Ecalis n'a pas.

## Les stories à étudier

- **6.1 — La room commune** : connexion, liste « tel joueur, telle ligne », présence en ligne.
- **6.2 — Les messages gardés** : tables, droits, lu, purge, lecture par Legend State.
- **6.3 — Le dialogue en partie et hors partie.**
- **6.4 — Les annonces de l'administration.**
- **6.5 — Les défis personnels**, avec leur expiration.
- **6.6 — La liste d'amis** : trouver un joueur par son pseudo, l'inviter, accepter.
- **6.7 — La recherche d'un adversaire** : amicale, au hasard.
- **6.8 — La partie classée** : le niveau « Elo », écrit par le serveur seulement.
- **6.9 — La modération** : couper la parole, bloquer, signaler, limiter longueur et débit.
- **6.10 — La conservation des données** : durées et effacement avec le compte.

## Ce dont elle dépend

L'Epic 5 pour le serveur Colyseus, et l'[Epic 7](./EPIC-07-comptes.md) pour les comptes et le rôle d'administrateur.

## À trancher

| | Question | Proposition |
|---|---|---|
| 1 | Combien de temps avant qu'un défi expire ? | 5 minutes |
| 2 | Combien de temps garde-t-on l'historique ? | 30 jours, lu ou non |
| 3 | Les annonces et notifications lues sont-elles supprimées avec les mêmes délais qu'Ecalis ? | à discuter |

## Tranché ensuite — 2026-12-07

| Question | Réponse de l'utilisateur |
|---|---|
| À qui peut-on écrire hors partie ? | *« hors partie à tout les amis et pas à tout le monde (sauf pour l'admin biensur) »* — **aux amis seulement** ; l'administration écrit à tous |
| Un défi personnel compte-t-il pour le niveau ? | **non** |
