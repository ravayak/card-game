# Rejouer une partie : comment on retrouve les cartes qu'elle utilisait

> Écrit le 2026-11-29, pendant la rédaction de la [story 4.2](../../implementation-artifacts/STORY-4.2-les-parties-dans-la-base.md).
>
> **La décision qu'il illustre est l'[ADR-21](../architecture.md)**, « Où les parties sont gardées ». Ce fichier-ci ne décide rien : il **dessine** la chaîne, parce qu'elle traverse trois paquets et qu'un diagramme la montre mieux qu'un paragraphe. *(Le lien a été ajouté le 2026-11-30 : ce document n'était référencé de nulle part — relecture, constat 17.)*
>
> ⚠️ **Les étapes 2 et 3 existent déjà** — elles ont été construites à la [story 4.1.4](../../implementation-artifacts/STORY-4.1.4-les-cartes-versionnees.md). **L'étape 1 depuis la base reste à construire** : aujourd'hui la partie est lue dans un fichier.

## La question

Une partie jouée il y a six mois est enregistrée. Depuis, trois cartes ont changé. **Comment on la rejoue telle qu'elle a été jouée, et pas avec les cartes d'aujourd'hui ?**

## La réponse en une phrase

**La partie dit quelles cartes elle utilisait, le dépôt dit ce qu'elles contenaient, et le moteur ne sait ni l'un ni l'autre : on lui donne les cartes toutes faites.**

## Les trois étapes

### 1. La ligne de la partie porte les versions

La colonne `cards` contient une liste de **références** : un identifiant et un numéro de version. Rien d'autre — jamais le contenu d'une carte.

```json
[{"id": "archer", "v": 1}, {"id": "snare", "v": 2}, {"id": "bolt", "v": 1}]
```

Elle est écrite **à la naissance de la partie**, et plus jamais recalculée. C'est ce qui fait qu'une carte publiée depuis ne change pas une partie passée.

### 2. La porte des cartes résout chaque référence

`CardStore.read(refs)` ouvre, pour chaque référence, le fichier qui porte ce numéro :

```
packages/cards/archer/1.json
packages/cards/snare/2.json
packages/cards/bolt/1.json
```

**Un dossier par carte, un fichier par version, et on ne modifie jamais un fichier existant** : corriger une carte, c'est écrire `2.json` à côté de `1.json`. C'est l'[ADR-20](../architecture.md).

⚠️ **Aucun appelant ne construit ce chemin lui-même.** Tous passent par la porte, et c'est ce qui permettra de lire les cartes ailleurs un jour sans toucher au reste.

### 3. Le moteur reçoit les cartes comme valeurs

Il ne cherche aucune version, n'ouvre aucun fichier, et **ne sait même pas qu'un numéro de version existe**. On lui passe un tableau de cartes, il calcule. C'est l'[ADR-02](../architecture.md).

C'est ce qui fait que *rejouer* marche depuis la base ou depuis une carte inventée à l'exécution : le moteur ne voit que du contenu.

*(Le diagramme montrait un second support, « Fichier `match.json` », jusqu'au 2026-12-03 : une partie était un fichier avant la story 4.3, et ce qui l'écrivait a été supprimé.)*

## Le diagramme

```mermaid
flowchart TD
    subgraph source["Où la partie est rangée"]
        DB[("Base de données<br/>table <b>match</b>")]
        SEED["Migration de seed<br/><b>…_seed_data_matches.sql</b><br/>ce que le dépôt livre"]
    end

    SEED -->|"npm run db:reset"| DB
    DB -->|"la ligne"| P

    P["<b>La partie</b><br/>la position de départ · de quoi elle tire au sort<br/>ses réglages · <b>la liste de ses cartes</b> · ses coups"]

    P -->|"① la liste des cartes est écrite<br/>quand la partie est créée,<br/>et plus jamais touchée"| REFS["<b>[{id: archer, v: 1},<br/>{id: snare, v: 2}]</b><br/>chaque carte, avec son numéro de version"]

    REFS --> STORE

    subgraph door["Où l'on demande une carte — packages/simulation"]
        STORE["<b>CardStore.read(refs)</b>"]
    end

    STORE -->|"② elle ouvre le fichier<br/>qui porte ce numéro"| FILES[("packages/cards/<br/>archer/<b>1</b>.json<br/>snare/<b>2</b>.json")]
    FILES -->|"le contenu"| CARDS["<b>Les cartes, lues en entier</b><br/>leur prix, la pièce qu'elles posent,<br/>leur sort, ce à quoi elles réagissent"]

    CARDS -->|"③ on passe les cartes au moteur,<br/>déjà lues"| ENGINE

    subgraph engine["Le moteur — packages/engine"]
        ENGINE["<b>play(partie, action)</b><br/><i>n'ouvre aucun fichier,<br/>ne connaît aucune version</i>"]
    end

    ENGINE -->|"ce que le moteur répond"| CHECK{"La même réponse que<br/>celle enregistrée ce jour-là ?"}
    CHECK -->|"oui"| OK["le coup est confirmé"]
    CHECK -->|"non"| BUG["<b>le premier coup qui diffère</b><br/>est le défaut qu'on cherchait"]

    style ENGINE fill:#1f2937,color:#f9fafb
    style BUG fill:#7f1d1d,color:#fef2f2
    style OK fill:#14532d,color:#f0fdf4
    style P fill:#1e3a5f,color:#eff6ff
    style CARDS fill:#1e3a5f,color:#eff6ff
```

## À quoi sert la comparaison de la fin

Les événements enregistrés ne servent **pas** à rejouer — les coups suffisent pour ça. Ils servent de **témoin**.

> *« c'est déterministe sauf si c'est buggé, d'où l'utilité d'avoir des logs »* — l'utilisateur, le 2026-11-29.

« Déterministe » est une affirmation sur le moteur, pas une garantie. Si une date, un tirage au hasard ou un ordre de parcours s'y glisse, le rejeu ne redonne pas ce qui s'est passé. Sans les événements enregistrés, on rejouerait, on obtiendrait un résultat propre, et on conclurait que tout va bien.

## Ce qui casserait la chaîne, et ce que ça dit

| Ce qui manque | Ce qui arrive |
|---|---|
une **version de carte** a été effacée du dépôt | la porte s'arrête et le dit en clair : `archer v1 is gone: a version is never deleted`. Pas de faux résultat |
les **réglages** ne sont pas dans la partie | elle se rejouerait avec les chiffres d'aujourd'hui, donc **autrement**, sans que rien le signale. C'est le défaut que la story 4.2 ferme, en posant `rules` sur la ligne |
le **moteur** a changé de comportement | la comparaison de l'étape finale le dit, **au coup près** |

⚠️ **Les trois sont des pannes différentes, et chacune a sa réponse.** La première s'arrête, la deuxième était silencieuse — c'est la pire —, la troisième est celle qu'on veut trouver.

## Pourquoi les cartes ne sont pas dans la base

Elles pourraient l'être : la porte existe pour ça. Mais une carte est un **fichier JSON commité dans git**, et ça donne deux choses précises.

**Pour rejouer une partie, le dépôt suffit.** On le clone, on a toutes les versions de toutes les cartes, et on rejoue. Si elles vivaient en base, il faudrait **aussi la base** : perdue, remise à zéro, ou simplement hors d'atteinte, et la partie n'est plus rejouable — même avec tout le code sous les yeux.

**Et une carte ne change qu'au vu de tout le monde.** Un fichier entre par un commit, qui se relit et se retrouve dans l'historique. Une ligne de base se modifie par une requête, sans relecture et sans trace.

C'est la raison pour laquelle `cards` ne garde que `{id, v}` : la partie dit **quelles** cartes, le dépôt dit **quoi**.
