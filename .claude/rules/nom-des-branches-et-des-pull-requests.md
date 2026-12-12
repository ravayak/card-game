# Le nom d'une branche et celui d'une pull request — en anglais, et ils disent ce qui change

> Posée le 2026-12-12, après la **première** pull request du dépôt. Son commit de fusion dit :
>
> ```
> Merge pull request #1 from ravayak/story-4.9-la-forteresse-s-expose
> ```
>
> Les mots de l'utilisateur : *« ce qui ne veut strictement rien dire, le nom étant extrait du nom du ticket qui est aussi stupide »*.
>
> **Il a raison deux fois.** Cette ligne est en français dans un historique git qui est en anglais *(voir [`language.md`](./language.md) et [`commentaires-en-anglais.md`](./commentaires-en-anglais.md))*, et elle ne dit pas ce que la branche a changé — il faut ouvrir la story pour l'apprendre. Et c'est **moi** qui avais fabriqué ce nom, en recopiant le titre du fichier de la story.
>
> Cette règle complète [`branche-avant-de-coder.md`](./branche-avant-de-coder.md), qui dit qu'il **faut** une branche, et [`version-bump.md`](./version-bump.md), qui donne les types de Conventional Commits.

## La règle, en une ligne

**Une branche et une pull request se nomment comme un commit : en anglais, avec un type, et la phrase dit ce qui change — jamais le titre d'une story.**

| | |
|---|---|
| **le nom d'une branche** | `<type>/<ce-qui-change-en-anglais>` — minuscules, mots séparés par des tirets, trois à six mots |
| **le titre d'une pull request** | **exactement la ligne de titre du commit principal** : `<type>(<portée>): <ce qui change>` |
| **le corps d'une pull request** | en anglais, **quatre sections**, voir plus bas — et il n'est jamais vide |

## Pourquoi le nom de la branche compte autant que celui de la pull request

**Parce que GitHub écrit le commit de fusion avec le nom de la branche**, et pas avec le titre de la pull request :

```
Merge pull request #<n> from <propriétaire>/<nom de la branche>
```

Ce commit reste dans `main` **pour toujours**. Le titre de la pull request, lui, vit sur une page web qu'on ne relit jamais. Donc **c'est le nom de la branche qui finit dans l'historique**, et c'est lui qu'il faut écrire pour quelqu'un qui lira `git log` dans six mois sans rien connaître de la story.

⚠️ **Et un nom de branche ne se corrige plus après la fusion.** Une fois le commit de fusion écrit, il faudrait récrire l'historique. Le nom se choisit donc **avant la première ligne de code**, au moment où `branche-avant-de-coder.md` demande la branche.

## Le nom d'une branche

```
<type>/<ce-qui-change-en-anglais>
```

- **`<type>`** est un type de Conventional Commits : `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `chore`, `perf`, `style`, `ci`.
- **Ce qui suit dit ce qui change**, à l'impératif ou en groupe nominal, **en anglais**, en minuscules, les mots séparés par des tirets.
- **Trois à six mots.** Moins ne dit rien ; plus ne se lit pas dans une ligne de `git log`.
- **Aucun numéro de story, aucun accent, aucune majuscule.** Le lien vers la story est dans le **corps** de la pull request, qui est fait pour ça.

| ❌ Ce qu'il ne faut pas | ✅ Ce qu'il faut |
|---|---|
| `story-4.9-la-forteresse-s-expose` | `feat/fortress-exposes-its-holder` |
| `story-4.10-ce-qu-une-piece-est` | `feat/piece-categories-on-cards` |
| `fix-bug` | `fix/local-stack-starts-again` |
| `claude/4.11` | `docs/translate-comments-to-english` |
| `ma-modif` | `refactor/one-card-store-for-both-pages` |

⚠️ **Pourquoi pas le numéro de la story dans le nom.** Un numéro ne dit rien à qui lit l'historique, et il fait croire que la branche porte **toute** la story — ce qui est faux dès qu'une story prend deux lots. Le numéro est dans le corps de la pull request, où il est cliquable.

## Le titre d'une pull request

**C'est la ligne de titre du commit principal de la branche, recopiée telle quelle.**

```
feat(engine): acting from a fortress exposes you, and a height only arms shooters
```

- **En anglais**, comme tous les messages de commit *(voir [`language.md`](./language.md))*.
- **Un type et une portée**, les mêmes que le commit.
- **À l'impératif ou au présent**, et **sous 72 caractères** quand c'est possible.
- **Jamais** « Story 4.10 », « WIP », « quelques corrections », ni le titre français d'une story.

⚠️ **Et si la branche porte plusieurs intentions** — ce qui arrive, un `fix` d'intendance à côté d'un `feat` —, le titre est celui de **l'intention principale**, et le corps nomme les autres. Il ne se transforme pas en liste.

## Le corps d'une pull request — quatre sections, et il n'est jamais vide

En anglais, et dans cet ordre :

```markdown
## What changes
<Ce que la branche fait, en deux ou trois phrases. Ce qu'un relecteur doit
comprendre sans ouvrir un fichier.>

## Why
<La raison. Une décision de l'utilisateur se cite dans ses mots, avec sa date,
comme partout ailleurs — voir story-workflow.md.>

## How it is held
<Les mesures, avec leurs chiffres : `npm run verify`, `npm run coverage`, et les
tests qui tiennent chaque règle neuve. Pas « ça marche » : le nom d'un test.>

## The story
<Le lien vers `artifacts/stories/STORY-<n>-….md`, et vers son compte rendu.
« Aucune » quand le lot n'en a pas — un lot d'intendance, par exemple.>
```

⚠️ **« How it is held » n'est pas décoratif.** C'est la section qui empêche la pull request de promettre plus que le dépôt ne tient — la faute que [`story-workflow.md`](./story-workflow.md) relève story après story. Une mesure qu'on n'a pas prise ne s'y écrit pas.

⚠️ **Et le corps est en anglais, lui aussi.** Il vit sur GitHub, à côté des messages de commit, pas dans `Docs/`. **Mais une citation de l'utilisateur reste dans ses mots** — c'est l'exception de [`commentaires-en-anglais.md`](./commentaires-en-anglais.md), et elle vaut ici.

## Quand on fusionne à la main

Le hook d'envoi ne refuse pas `main` *(voir [`branche-avant-de-coder.md`](./branche-avant-de-coder.md))*, donc une fusion se fait parfois en local. Alors **le message de fusion s'écrit**, il ne se laisse pas deviner :

```bash
git switch main
git merge --no-ff ma-branche -m "feat(engine): acting from a fortress exposes you"
```

Sans `-m`, git écrit `Merge branch 'ma-branche'` — le même défaut qu'au point de départ de cette règle.

## Ce que ça ne change pas

- **Les stories, les comptes rendus, les relectures et `Docs/` restent en français.** Une story s'appelle `STORY-4.10-frappeur-tireur-lanceur-de-sorts.md`, et c'est bien.
- **Le titre d'une story ne se recopie pas en nom de branche.** C'est tout l'objet de cette règle : ce sont deux textes, pour deux lecteurs, dans deux langues.
- **Les règles de [`version-bump.md`](./version-bump.md) ne bougent pas** : le bump suit le type du commit, et un commit de fusion n'en déclenche aucun.

## ⚠️ Rien ne vérifie cette règle

Il n'y a **aucun hook sur le nom d'une branche**, et aucune intégration continue *(écartée le 2026-12-10, faute de déploiement)*. Donc cette règle est une consigne, et [`branche-avant-de-coder.md`](./branche-avant-de-coder.md) dit ce que ça vaut : **une consigne s'oublie.**

Un contrôle dans `.githooks/pre-commit` — refuser un nom de branche qui ne commence pas par un type, ou qui porte un accent — tiendrait la moitié de la règle. Il n'est pas écrit : à faire le jour où le nom d'une branche se trompe une seconde fois.

## À faire avant de pousser une branche

- [ ] Son nom est `<type>/<trois-à-six-mots-anglais>`, sans numéro de story ni accent.
- [ ] Le titre de la pull request est la ligne de titre du commit principal, en anglais.
- [ ] Son corps porte les quatre sections, et « How it is held » donne des chiffres mesurés.
- [ ] Une citation de l'utilisateur est restée dans ses mots, avec sa date.
