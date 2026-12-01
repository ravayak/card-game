# STORY · Les parties en cours survivent au serveur

## Statut : 💭 **IDÉE** — écrite le 2026-11-29, **non numérotée**

*Pas de numéro, parce qu'on ne sait pas quand elle sera développée. Elle attend le serveur Colyseus.*

---

## D'où elle vient

L'utilisateur, le 2026-11-29, en discutant de la [story 4.2](./STORY-4.2-les-parties-dans-la-base.md) :

> *« pourquoi ne pas sauvegarder l'état de la partie en mémoire tampon (plus tard un redis éventuel) et envoyer tout le lot (la partie jouée) afin de ne réaliser qu'une insertion »*

**Comme façon d'enregistrer une partie, l'idée a été écartée** : la partie qu'on veut analyser est celle qui a planté, et un serveur qui tombe emporte sa mémoire. C'est le défaut de Duelyst, mesuré dans [l'étude](../planning-artifacts/etude-journalisation-jeu-deploye.md).

**Mais elle répond à une autre question, et celle-là reste entière.**

---

## La question

**Un joueur coupe sa connexion au milieu d'une partie. Le serveur redémarre. Que se passe-t-il ?**

Aujourd'hui, la réponse serait : la partie est perdue. Rien ne la tient à part la mémoire du programme.

Ce n'est pas la même question que la story 4.2. Il faut distinguer deux choses :

| | À quoi ça sert | Quand on le lit |
|---|---|---|
l'**enregistrement** *(story 4.2)* | comprendre après coup une partie qui a mal tourné | des jours plus tard, par nous |
l'**état en cours** *(cette story)* | **continuer à jouer** | dans la seconde, par les joueurs |

Le premier est une donnée qu'on garde. Le second est une position de travail, qui disparaît dès la partie finie.

---

## Ce qu'il faudrait

**Trois cas à tenir :**

1. **Un joueur a coupé** — mauvais réseau, onglet fermé, téléphone verrouillé. Il revient, il retrouve sa partie où elle était, et son adversaire n'a pas gagné par forfait entre-temps.
2. **Le serveur redémarre** — on déploie une version, une machine tombe. Les parties en cours ne doivent pas s'évaporer.
3. **Plusieurs serveurs** — le jour où il y en a deux, une partie commencée sur l'un doit pouvoir continuer sur l'autre.

Le troisième cas est celui qui impose un magasin **partagé** : la mémoire d'un seul programme ne suffit plus.

---

## Les pistes, et ce qu'elles coûtent

| | Comment | Ce que ça tient |
|---|---|---|
**la mémoire du serveur seule** | ce que Colyseus fait déjà de lui-même | le cas 1, tant que le serveur vit. Rien du cas 2, rien du cas 3 |
**Redis** | l'état de chaque partie sous une clé, avec une date de péremption | les trois cas. Un service de plus à faire tourner et à payer |
**la base** | la même table que l'enregistrement, avec une colonne « en cours » | les trois cas, sans service de plus. Mais on écrit à chaque coup là où Redis répond en microsecondes |

⚠️ **Et ce que notre graine change** : une partie se **recalcule** depuis sa position de départ et ses coups. Donc l'état en cours n'a pas besoin d'être écrit en entier — on peut le **rejouer** depuis l'enregistrement que la story 4.2 pose déjà. C'est plus lent qu'une lecture de Redis, mais ça demande zéro service supplémentaire, et ça peut suffire longtemps.

**C'est la piste à examiner la première**, et elle n'était pas visible avant que la 4.2 existe.

---

## Ce qu'il faudra trancher le jour où on l'écrira

- Combien de temps un joueur a le droit de disparaître avant de perdre la partie.
- Ce qui arrive à une partie que personne ne reprend : elle meurt, elle est nulle, l'autre gagne ?
- Si une partie en cours est visible dans la base, ou seulement dans un magasin qui s'efface.
- Si on rejoue l'enregistrement pour reconstruire l'état, ou si on garde l'état tel quel.

---

## Ce qui n'y est pas

L'enregistrement d'une partie finie, qui est la [story 4.2](./STORY-4.2-les-parties-dans-la-base.md) · le serveur Colyseus lui-même · les parties classées et le niveau des joueurs.
