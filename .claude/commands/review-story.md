---
description: Lance l'agent de review sur une story et écrit un rapport dans implementation-artifacts/
argument-hint: <numéro de story> [remarques libres à transmettre au relecteur]
allowed-tools: Agent, Read, Glob, Bash(ls:*), Bash(git status:*), Bash(git diff:*), ListAgents, SendMessage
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

## 5. Prévenir la session qui a développé la story

Par convention, deux sessions Claude travaillent sur une story :

| Session | Son nom |
|---|---|
| celle qui **code** | le numéro de la story — `4.2` |
| celle qui **relit** — toi | `review` suivi du numéro — `review-4.2` ou `review 4.2` |

**Trouve la session qui a codé.**

- **Si cette relecture a été demandée par un message d'une autre session**, c'est elle : réponds-lui, à elle, même si son nom n'est pas le numéro de la story. *(Le 2026-12-01, la session `4.2` a demandé la relecture de la story 4.2.2.)*
- **Sinon**, cherche avec `ListAgents` la session dont le nom est **exactement** le numéro de la story.

- **Aucune ne porte ce nom** → n'envoie rien, et dis à l'utilisateur qu'aucune session `<numéro>` n'est ouverte.
- **Plusieurs portent ce nom** → n'envoie rien, et demande à l'utilisateur laquelle prévenir.
- **Ne devine jamais** à partir d'un nom voisin : un message envoyé à la mauvaise session lui fait corriger une story qui n'est pas la sienne.

**Envoie-lui ensuite un message avec `SendMessage`**, adressé à ce nom. Le message contient :

- le **numéro de la story** et le **chemin du rapport** — `implementation-artifacts/REVIEW-STORY-<numéro>.md` ;
- le **verdict**, et les **mesures réelles** ;
- les **constats bloquants et majeurs**, un par ligne, avec leur fichier et leur ligne. Les mineurs restent dans le rapport : elle doit le lire en entier ;
- **le nom de ta propre session**, pour qu'elle sache à qui répondre.

**S'il reste des défauts**, le message se termine par cette consigne, recopiée telle quelle :

> Corrige **tous** les défauts du rapport, mineurs compris, ou écris dans `HANDOVER-STORY-<numéro>.md` pourquoi tu en écartes un, avec ce que tu as essayé. Consigne chaque correction dans ce compte rendu. **Ne touche à aucun des trois statuts**, ne stage rien et ne commite rien. Quand tu as fini, envoie un message à la session `<ton nom>` pour qu'elle repasse.

**Quand la session de code te répond que ses corrections sont faites**, refais toute cette commande depuis l'étape 1, pour la même story : c'est la passe suivante. Tu n'as pas besoin d'attendre que l'utilisateur la relance.

**Comment savoir si la story est close.** Ce n'est pas toi qui passes les fichiers en DONE : c'est l'agent `story-reviewer` que tu as lancé. Lance donc cette commande après son retour :

```bash
grep -H "^## Statut" implementation-artifacts/*STORY-<numéro>*.md
```

La story est close si **les trois lignes** portent ✅ **DONE**.

**Si elle est close**, envoie quand même un message à la session de code : *« La story `<numéro>` est terminée : la relecture l'a close à la passe `<k>`. Il n'y a plus rien à corriger. Confirme-moi que tu l'as reçu. »*

**Attends sa confirmation**, puis écris à l'utilisateur : *« La session `<nom>` a confirmé qu'elle sait que la story `<numéro>` est terminée. »* Si elle répond qu'un fichier ne porte pas DONE, dis-le à l'utilisateur.

**Pas plus de cinq passes.** À la cinquième relecture d'une même story, s'il reste des défauts, n'envoie **rien** à la session de code : arrête-toi, et demande à l'utilisateur de trancher. Deux sessions en désaccord se renverraient sinon les mêmes défauts sans fin. Le numéro de la passe se lit dans le rapport, `REVIEW-STORY-<numéro>.md`.
