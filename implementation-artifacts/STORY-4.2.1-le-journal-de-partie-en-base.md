# STORY 4.2.1 · Le journal de partie dans la base de données

## Statut : ❌ **REMPLACÉE le 2026-11-29** par [STORY 4.2 — Les parties dans la base](./STORY-4.2-les-parties-dans-la-base.md)

> *Garder les parties en local dans un fichier et en déployé dans la base faisait **deux mécanismes pour la même chose**. L'utilisateur l'a tranché le 2026-11-29 : une seule story, une seule porte, et une colonne `scope` pour distinguer les environnements.*

> *Ce document reste comme archive : il porte ce qui a été écrit le 2026-10-27, et la story 4.2 reprend ce qui valait la peine.*

<details><summary>Le texte d'origine</summary>

### Statut d'origine : ⏳ **À VALIDER** — écrite le 2026-10-27

*Découpée de la [story 4.2.0](./STORY-4.2.0-le-journal-de-chaque-partie-en-local.md), qui ne fait que ce qui tourne en local. L'utilisateur : « La moitié base de données tu l'écris dans une autre story .4.21 par exemple ».*

> ⚠️ **Elle ne peut pas se réaliser avant le serveur Colyseus** (ADR-09) : c'est lui qui écrira dans la base, et il n'existe pas encore.

## Ce qui est décidé

**Le serveur Colyseus écrit le journal de partie dans la base Supabase.** Le format est celui de la [story 4.2.0](./STORY-4.2.0-le-journal-de-chaque-partie-en-local.md) — les mêmes entrées, venues de `packages/match-log`. Seul l'endroit change : une ligne en base au lieu d'un fichier.

### D7 — une ligne par partie, écrite à chaque fin de tour — ✅ **tranché le 2026-10-27**

**Une seule ligne par partie**, dont une colonne JSON porte tout le journal. Le serveur garde le journal en mémoire pendant la partie, et réécrit cette ligne **à la fin de chaque tour**, puis **une dernière fois à la fin de la partie**.

L'utilisateur :

> *« Ca risque de faire beaucoup trop d'appels... On ne devrait pas faire ça. on devrait stocker le journal de la partie d'un coup dans une seule ligne sous forme de json? Proposition à débattre »*

Trois façons d'écrire cette ligne lui ont été proposées :

| | Quand on écrit | Écritures pour une partie de 100 coups | Si le serveur plante en cours de partie |
|---|---|---|---|
| **A** | une seule fois, à la fin de la partie | 1 | toute la partie est perdue |
| **B** | à la fin de chaque tour, plus à la fin de la partie | environ 50 | seul le tour en cours est perdu |
| **C** | une ligne par coup | environ 100 | rien n'est perdu |

> *« ok pour B »*

C'est ce que faisait Duelyst en production ([`etude-journal-de-partie-duelyst.md`](../planning-artifacts/etude-journal-de-partie-duelyst.md)).

## Ce qui reste à trancher

| | La question | Ce que je recommande |
|---|---|---|
| **D5** | L'identifiant d'une partie reste-t-il l'heure de création (`2026-10-27T07-49-11-053Z`) ? | **non, en base.** Deux parties peuvent commencer à la même milliseconde : un identifiant tiré au hasard (`crypto.randomUUID()`) |
| **D6** | Combien de temps garde-t-on un journal en base ? | à trancher avec la story |

## Ce que la story devra respecter

- **Le journal est privé.** Il porte toute la vérité — la main de chacun, les pièges cachés (3.14). Il ne se montre jamais tel quel à un joueur : la table est fermée à la lecture publique (RLS). Duelyst rangeait ses parties en lecture publique sur S3, ce qui montrait la main de l'adversaire à qui devinait l'adresse.
- **Le journal technique (pino) dit quand l'écriture en base échoue**, avec l'identifiant de la partie. La partie continue.
- **Les règles Supabase du dépôt s'appliquent** : [`.claude/rules/destructive-migrations.md`](../.claude/rules/destructive-migrations.md), [`.claude/rules/rpc-onchangeremote.md`](../.claude/rules/rpc-onchangeremote.md).


</details>
