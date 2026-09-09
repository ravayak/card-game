---
description: Lance l'agent de review sur une story et écrit un rapport dans implementation-artifacts/
argument-hint: <numéro de story> [remarques libres à transmettre au relecteur]
allowed-tools: Agent, Read, Glob, Bash(ls:*), Bash(git status:*), Bash(git diff:*)
---

Arguments reçus : **$ARGUMENTS**

## 1. Comprendre ce qu'on te demande

Dans `$ARGUMENTS`, le **premier mot est le numéro de la story** (par exemple `1.2`). **Tout ce qui suit, s'il y a quelque chose, est un message de l'utilisateur** destiné au relecteur : un point sur lequel insister, un doute, une remarque de l'agent de développement. Transmets-le mot pour mot.

Trouve le fichier de la story : `implementation-artifacts/STORY-<numéro>-*.md`.

- Aucun fichier ne correspond → **arrête-toi**, liste les stories existantes et demande laquelle relire.
- Plusieurs correspondent → demande laquelle.

## 2. Rassembler ce qui sera relu

- `git status --short` et `git diff --stat` pour savoir ce qui a bougé, et distinguer ce qui est commité de ce qui ne l'est pas.
- Cherche le **compte rendu du développeur** : `implementation-artifacts/HANDOVER-STORY-<numéro>.md`.
  - S'il existe, donne son chemin au relecteur : c'est ce que le développeur affirme avoir fait, et le relecteur doit **le confronter au code réel**.
  - S'il n'existe pas, dis-le au relecteur, qui relira sans lui.

## 3. Lancer l'agent

Lance l'agent **`story-reviewer`** avec, dans son prompt :

- le **chemin exact** du fichier de la story et son numéro,
- le chemin du **compte rendu du développeur** s'il existe, en précisant que c'est une **affirmation à vérifier**, pas une source de vérité,
- la **liste des fichiers modifiés ou créés**, en indiquant lesquels sont commités,
- **les remarques de l'utilisateur** relevées à l'étape 1, telles quelles,
- la consigne d'écrire son rapport dans `implementation-artifacts/REVIEW-STORY-<numéro>.md`.

Rappelle-lui ses deux interdits : **il ne corrige rien** et **il ne stage ni ne commite jamais**.

## 4. Restituer

En quelques lignes seulement :

- le **verdict**,
- les **mesures réelles** (tests, couverture, vérifications de types),
- les **constats bloquants et majeurs**, un par ligne — les mineurs restent dans le rapport,
- si un compte rendu existait : **les écarts entre ce qu'il affirme et ce que le relecteur a constaté**,
- le **lien vers le rapport**.

N'entreprends **aucune correction** de toi-même. Si des constats appellent une action, propose-la et attends la décision de l'utilisateur.
