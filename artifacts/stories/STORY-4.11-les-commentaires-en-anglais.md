# STORY 4.11 — Traduire en anglais les commentaires des 135 fichiers

## Statut : ✅ **DONE** — le 2026-12-13, **par décision de l'utilisateur**, sans relecture

> **Pourquoi elle est restée ⏳ si longtemps, puisque le travail était fait.**
> L'utilisateur a posé la question le 2026-12-13 : *« ferme la story 4.11, je ne
> ocmprends pourquoi elle n'est pas à done ? »*
>
> La réponse est que **personne ne l'avait close** : le gros du travail — 112
> fichiers, commit `7ca2de0` du 2026-12-11 — a été fait par une autre session,
> qui n'a ni touché le statut ni écrit de compte rendu ; le reste l'a été le
> 2026-12-12, avec le compte rendu. Et **le développeur ne clôt jamais lui-même**
> *(voir `story-workflow.md`)* : il faut une relecture, ou le feu vert de
> l'utilisateur. Elle n'a **pas été relue** ; c'est donc lui qui tranche, et il
> vient de le faire.
>
> ⚠️ **Et la ligne d'avant disait « rien n'est traduit »**, ce qui était faux
> depuis le 2026-12-11. C'est ce mensonge-là qui rendait la story illisible.

### Ce qui est fait, et ce qui ne l'est pas

| | |
|---|---|
| les commentaires français **interdits par la règle** | **0**, mesurés — c'était 131 dans 46 fichiers avant le dernier lot |
| ce qui reste en français, et que la règle autorise | les citations de l'utilisateur entre « … », les renvois à un document français, les identifiants cités entre `` ` `` |
| ce qui **tient** la règle | `scripts/english-comments.test.ts` — il lit tous les `.ts` et `.tsx` et échoue sur le premier commentaire français interdit, en nommant son fichier et sa ligne |
| ⛔ **ce qui n'a pas été fait** | **les titres de `describe` et de `it`.** La règle les veut en anglais aussi ; ils ne sont pas mesurés par ce test, et personne n'a compté combien sont encore en français. C'est le seul écart, il est déclaré dans le compte rendu, et il reste ouvert |

---

## En une phrase

Repasser sur les **135 fichiers de code** qui portent des commentaires français et les écrire en anglais — et poser le test qui empêchera la dette de remonter.

---

## Ce que l'utilisateur a demandé, le 2026-12-10

> *« c'est la cata je vois que tous les commentaires sont en français dans le code… Écris une rule qui prescrit que tous les commentaires doivent être en anglais mais que tu t'adresses à moi en français. Les docs et les stories doivent être rédigées en français également. »*

puis, aussitôt après :

> *« et évidemment il faut repasser sur chaque fichier de code et retraduire tous les commentaires en anglais »*

**La règle est écrite** — [`commentaires-en-anglais.md`](../../.claude/rules/commentaires-en-anglais.md), le même jour. **Cette story est la seconde moitié : l'existant.**

---

## L'ampleur, mesurée

Au dernier commit, le 2026-12-11 :

```
fichiers .ts/.tsx                        : 230
  dont au moins un commentaire français  : 135
lignes de commentaire, toutes langues    : 14598
  dont françaises                        : 6064
```

**Comment c'est compté** : une ligne de commentaire est tenue pour française si elle porte **un accent**, **ou** au moins **deux mots qui n'existent qu'en français** — `le`, `les`, `dans`, `pour`, `qui`, `donc`, `jamais`, `chaque`… Les chaînes de caractères et le code sont écartés ; seul l'intérieur des `//` et des `/* */` est lu.

### ⚠️ Trois mesures fausses avant celle-là — et les deux façons de se tromper

| Quand | Combien | Pourquoi c'était faux |
|---|---|---|
| 2026-12-10 | 4578 | **trop bas** — seules les lignes **à accent** étaient comptées, donc *« on ne lit pas la carte ici »* n'y était pas |
| 2026-12-11, le matin | 4567 · 4545 | la même méthode, deux jours plus tard : les fichiers avaient changé |
| 2026-12-11, midi | 7525 | **trop haut** — la liste de mots français employée contenait `a`, `on`, `car`, `plus`, `si`, qui sont **aussi des mots anglais**. Des lignes déjà traduites étaient comptées françaises |
| **2026-12-11** | **6064** | **la mesure retenue**, avec une liste de mots sans homographe anglais |

**La leçon vaut mieux que le nombre** : un compte mesuré une fois est un compte faux le lendemain, et une méthode non relue est une méthode fausse tout court. Les deux erreurs sont de mon fait, et la seconde a été écrite dans deux fichiers avant d'être vue.

⚠️ **Donc 6064 est encore un nombre recopié à la main, périmé au prochain commit.** La première tâche de cette story est **un test qui porte le compte et échoue s'il remonte**. Tant qu'il n'existe pas, ce document n'écrit qu'un ordre de grandeur, et il le dit.

**Et `.claude/rules/commentaires-en-anglais.md` porte le même nombre**, corrigé le 2026-12-11 sur demande de l'utilisateur, alors que ce fichier appartient au lot de la story 4.8, close la veille. C'était sa décision : ce qui sera commité du lot 4.8 diffère donc de ce que la relecture a lu, sur ces deux lignes et sur elles seules.

---

## ⚠️ Le vrai danger : **quinze tests lisent le code source**

Ce n'est pas une traduction mécanique. **Quinze fichiers de test ouvrent des fichiers `.ts` et lisent ce qu'il y a dedans** — y compris des commentaires :

| Le test | Ce qu'il lit dans la source |
|---|---|
| `scripts/documented-paths.test.ts` | **les chemins et les justifications que le code nomme** — il lit les commentaires, et il épingle leur nombre |
| `scripts/documented-errors.test.ts` | les erreurs déclarées |
| `packages/engine/src/match/caught-first.test.ts` | la source des trois fichiers qui résolvent une carte, pour qu'une erreur neuve ne passe pas en silence |
| `packages/engine/src/no-class-names.test.ts` | les noms de classe écrits en clair |
| `scripts/measured.test.ts` · les quatre `dependencies.test.ts` | ce qui est mesuré, ce qui est importé |

**Donc une traduction peut casser des tests sans toucher une ligne de code exécutable.** C'est ce qui rend cette story longue, et c'est ce qu'il faut annoncer : **on ne la fait pas d'un `sed`.**

---

## Comment la faire

### 1. Mesurer pour de vrai, d'abord

Un compte qui n'attrape que les accents est faux. Il faut une détection plus large — des mots français fréquents dans les commentaires (`le`, `la`, `une`, `qui`, `pas`, `donc`…) — et **écrire le nombre dans un test**, pas dans un document.

### 2. Fichier par fichier, dossier par dossier

Dans cet ordre, du plus isolé au plus lu :

1. `packages/engine/` — il n'importe rien, et c'est le cœur
2. `packages/card-text/`, `packages/match-log/`, `packages/rules/`, `packages/cards/`
3. `packages/simulation/`
4. `scripts/`
5. `apps/web/`

**`npm run verify` après chaque dossier**, jamais seulement à la fin : un test qui lit la source cassera, et on veut savoir lequel et pourquoi.

### 3. Traduire veut dire **dire la même chose**

⚠️ **Le piège de cette story, et il est sérieux.** Ce dépôt écrit de longs commentaires qui portent des dates, des citations de l'utilisateur, des mesures, et le récit de défauts passés. **Un résumé en anglais détruirait tout ça**, et personne ne s'en apercevrait — aucun test ne compte les idées.

- **une citation de l'utilisateur reste dans ses mots**, en français, entre guillemets, avec sa date ;
- **un renvoi à un document français garde son titre** ;
- **un commentaire de quinze lignes reste de quinze lignes.**

### 4. Le test qui empêche la rechute

**Sans lui, cette règle se reperdra exactement comme la première fois** — `language.md` la portait depuis le début du projet, et des milliers de lignes se sont écrites quand même.

Un test qui compte les lignes de commentaire françaises et **échoue si le nombre augmente**. Le nombre descend à mesure que la story avance, et finit à zéro.

---

## Les questions à trancher

| | La question |
|---|---|
| **A0** | ✅ **Tranchée le 2026-12-11 par l'utilisateur : tout de suite.** Les deux lignes de `commentaires-en-anglais.md` portent **6064**, corrigées avant le commit du lot 4.8. |
| **A** | **Tout d'un coup, ou dossier par dossier sur plusieurs lots ?** 135 fichiers font un commit illisible. Je recommande **un commit par dossier**, six en tout, chacun vert. |
| **B** | **Les titres de `describe` et `it` sont déjà en anglais** — vérifié par sondage. Faut-il le vérifier partout dans cette story, ou le supposer ? |
| **C** | **Les commentaires des migrations SQL** (`supabase/migrations/`) sont en français eux aussi. La règle ne parle que des fichiers de code ; une migration en est-elle un ? Je recommande **oui**, mais ce n'est pas tranché. |
| **D** | **Et les fichiers de `artifacts/` et `Docs/` ne bougent pas** — c'est dans la règle, mais je le redemande parce qu'une story qui touche 135 fichiers a vite fait de déborder. |

---

## Critère de fin

- **Zéro commentaire français** dans `packages/`, `apps/`, `scripts/` — hors les trois exceptions de la règle.
- Un **test** qui le tient, et qui échoue si une ligne française revient.
- `npm run verify` vert, `npm run coverage` à 100 %.
- Un compte rendu, et la relecture close par l'agent de relecture — **jamais par moi**.
