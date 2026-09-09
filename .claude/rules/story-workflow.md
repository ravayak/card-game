# Le cycle de vie d'une story

> ## ⛔ LES TROIS FICHIERS PORTENT UN STATUT. AUCUNE EXCEPTION.
>
> `STORY-<n>.md` · `HANDOVER-STORY-<n>.md` · `REVIEW-STORY-<n>.md`
>
> **En clôturant une story, vérifier les trois, un par un.** En oublier un est une faute.
>
> ```bash
> grep -H "^## Statut" implementation-artifacts/*STORY-<n>*.md
> ```
>
> Trois lignes doivent sortir. Deux, c'est incomplet.

> S'applique à toute story numérotée de `implementation-artifacts/`. Ces règles priment sur toute envie d'aller plus vite.

## Les trois fichiers d'une story

| Fichier | Qui l'écrit | Quand |
|---|---|---|
| `STORY-<n>-<titre>.md` | avant de coder | le plan, discuté puis validé |
| `HANDOVER-STORY-<n>.md` | **le développeur, à la fin** | ce qu'il affirme avoir fait |
| `REVIEW-STORY-<n>.md` | l'agent de relecture | ce qui a été constaté |

## Le déroulé

1. **Écrire la story.** Objectif, ce qu'on construit, décisions, pièges, tests attendus, critère de fin. Statut ⏳ **À VALIDER**.
2. **Discuter, l'utilisateur tranche.** Rien n'est codé avant.
3. **Coder.** Statut 🔨 **EN COURS**.
4. **Écrire le compte rendu** — obligatoire, voir ci-dessous.
5. **S'arrêter et rendre compte.** Ni commit, ni statut DONE.
6. L'utilisateur relit, éventuellement via `/review-story <n>`.
7. **DONE quand la review est close** — ou, sans review, quand l'utilisateur le dit.

## Le compte rendu de développement — obligatoire

**À la fin de toute story, avant de rendre la main, écrire `implementation-artifacts/HANDOVER-STORY-<n>.md`.** Ce n'est pas facultatif et ce n'est pas un résumé de politesse : c'est ce que le relecteur confrontera au code.

Il contient, dans cet ordre :

- **En une phrase** — ce qui a été livré.
- **Les fichiers livrés**, avec le rôle de chacun.
- **Les mesures annoncées** — `npm test`, `npm run coverage`, `npm run typecheck`, `npm run typecheck:engine`, plus toute commande propre à la story. Les chiffres réellement obtenus.
- **Les écarts par rapport à la story**, chacun avec sa raison. Un écart tu, découvert par le relecteur, est un constat majeur.
- **Ce qui a été vérifié soi-même, et comment** — pas « ça marche », mais la manipulation faite et son résultat.
- **Ce sur quoi on demande au relecteur d'insister** — ses propres doutes, honnêtement. C'est la section la plus utile du document.
- **Ce qui n'a pas été fait**, et pourquoi.

**Le compte rendu ne doit jamais embellir.** Il sera confronté au code. Annoncer une mesure qu'on n'a pas obtenue, ou taire un écart, coûte plus cher que le défaut lui-même.

## Les statuts

Juste sous le titre de la story :

| Statut | Ce qu'il veut dire |
|---|---|
| ⏳ **À VALIDER** | Écrite, en attente d'arbitrage. Rien n'est codé |
| 🔨 **EN COURS** | Validée, en cours d'implémentation |
| ✅ **DONE** | Terminée **et acceptée par l'utilisateur**, avec la date |

**Une story ne passe DONE ni parce que le code compile, ni parce que les tests passent.** Il lui faut soit une **review close**, soit le feu vert explicite de l'utilisateur.

## Deux interdits

- **Ne jamais stager ni commiter sans demande explicite et actuelle de l'utilisateur.** Valider un travail (« go pour la story », « ça me va ») autorise à écrire du code, rien d'autre. Un `/stage-commit` couvre son lot, jamais le suivant.
- **Ne jamais marquer une story DONE sans review close ni accord explicite.**

## Traiter une review — et la clore

Quand une review a produit des constats, **on les corrige tous avant de passer à la story suivante**. Un constat laissé de côté se propage dans toutes les stories qui s'appuient dessus.

Une fois **tous** les constats traités, **marquer le rapport `REVIEW-STORY-<n>.md` en ✅ DONE**, juste sous sa date :

```markdown
## Statut : ✅ **DONE** — tous les constats traités le <date>

<Ce qui a changé, en deux lignes, avec les mesures avant et après.>
```

**Cette clôture est automatique, pas une décision.** Elle constate un fait vérifiable : plus aucun constat ouvert. C'est la différence avec le statut d'une story, qui, lui, appartient à l'utilisateur.

**Les trois fichiers d'une story portent un statut**, chacun juste sous son titre :

| Fichier | Quand il passe ✅ DONE |
|---|---|
| `REVIEW-STORY-<n>.md` | dès que **tous les constats sont traités** |
| `HANDOVER-STORY-<n>.md` | en même temps que la review, avec l'état final mesuré |
| `STORY-<n>.md` | **dès que sa review est DONE** |

**Une story relue et dont tous les constats sont traités est terminée.** C'est le critère, posé par l'utilisateur le 2026-09-09 : la review close *est* l'acceptation.

⚠️ **Une story qui n'a pas été relue ne passe jamais DONE toute seule.** Sans review, c'est l'utilisateur qui décide, et lui seul.

**Aucun des trois ne doit rester sans statut.** Un compte rendu sans statut laisse croire que le travail est encore en cours.

Trois obligations en clôturant une review :

1. **Consigner les corrections** dans `HANDOVER-STORY-<n>.md`, une ligne par constat — **et relire ses sections d'origine** : celles écrites avant les corrections mentent souvent (noms de fichiers renommés, mesures périmées). Les corriger ou les dater.
2. **Rejouer les mutations survivantes** si la review en a trouvé, et prouver qu'elles sont tuées. Corriger sans le vérifier ne prouve rien.
3. **Corriger la story et les ADR** si la review a montré qu'ils affirmaient plus que la réalité. Une promesse plus forte que la preuve est un défaut à part entière.

Si un constat est **écarté** plutôt que corrigé, l'écrire dans le rapport avec la raison. Un constat ne disparaît jamais en silence.

## Relire une story

```
/review-story <n> [remarques libres pour le relecteur]
```

L'agent lance les commandes lui-même, confronte le compte rendu au code, et écrit `REVIEW-STORY-<n>.md`. Il ne corrige rien et ne commite jamais. **L'absence de compte rendu est en soi un constat.**
