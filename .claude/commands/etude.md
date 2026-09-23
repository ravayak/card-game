---
description: Fait lire les moteurs clonés dans inspiration/ pour répondre à une question de conception, et écrit planning-artifacts/etude-<sujet>.md
argument-hint: <sujet en quelques mots> [la question précise, les fichiers à regarder]
allowed-tools: Agent, Read, Glob, Bash(ls:*), Bash(du:*), Bash(head:*)
---

Arguments reçus : **$ARGUMENTS**

## 1. Comprendre ce qu'on te demande

`$ARGUMENTS` décrit **un sujet de conception**, pas un dépôt à résumer. Par exemple : `les effets qui durent`, `la cascade d'événements`, `comment une carte déclare ses cibles`.

Tu en tires deux choses :

- un **nom de fichier** en kebab-case pour l'étude : `planning-artifacts/etude-<sujet>.md` *(« les effets qui durent » → `etude-effets-qui-durent.md`)* ;
- la **question précise** à laquelle l'étude doit répondre. Si les arguments sont trop vagues pour qu'une réponse soit utile — un mot seul, sans contexte —, **demande la question avant de lancer quoi que ce soit**. Une étude qui ne sait pas ce qu'elle cherche revient avec un résumé, et un résumé ne sert à rien.

Si une étude porte déjà ce nom, dis-le et demande : la compléter, ou en ouvrir une autre.

## 2. Vérifier que les dépôts sont là

```bash
ls inspiration/
```

On attend `duelyst`, `fireplace`, `SabberStone`. S'il en manque un, dis-le — l'étude se fera sans lui.

## 3. Rassembler le contexte à transmettre

- **La story en cours**, s'il y en a une : son chemin dans `implementation-artifacts/`.
- **Les ADR qui mordent sur le sujet** (`Docs/architecture.md`).
- **Ce que l'utilisateur a ajouté** dans `$ARGUMENTS` après le sujet : transmets-le mot pour mot.

## 4. Lancer l'agent

Lance l'agent **`etude-inspiration`** avec, dans son prompt :

- **la question**, en une phrase, telle que tu l'as comprise à l'étape 1 ;
- **le nom exact du fichier** à écrire ;
- le chemin de la **story en cours**, s'il y en a une, et les **ADR** concernés ;
- les **remarques de l'utilisateur**, telles quelles ;
- l'ordre de lecture : **OpenDuelyst d'abord** — c'est le seul qui joue sur une grille —, puis Fireplace et SabberStone **seulement si la question porte sur le moteur** *(les effets qui durent, les cascades, la façon de déclarer une carte)*, jamais pour une question de plateau.

Rappelle-lui ses trois interdits : **il ne code rien**, **il ne commite jamais**, et **il ne copie pas une ligne de Fireplace ni de SabberStone** — les deux sont en AGPL, contrairement à Duelyst qui est en CC0.

## 5. Restituer

En quelques lignes seulement :

- **ce qu'on prend**, et ce que ça change pour la story en cours ;
- **ce qu'on laisse**, et pourquoi ;
- **ce qui reste à trancher** par l'utilisateur ;
- le **lien vers l'étude**.

N'entreprends **aucune modification du moteur** de toi-même. Si l'étude appelle un changement de story ou d'ADR, propose-le et attends la décision.
