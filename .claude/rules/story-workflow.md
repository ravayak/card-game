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
5. **S'arrêter et rendre compte.** Ni commit, ni statut DONE. **Et prévenir la session de relecture** si elle est ouverte — voir « La boucle entre la session de code et la session de relecture », plus bas.
6. L'utilisateur relit, éventuellement via `/review-story <n>`.
7. **DONE quand la review est close par l'agent de relecture** — ou, sans review, quand l'utilisateur le dit. **Jamais par celui qui a écrit le code**, même après avoir tout corrigé *(voir plus bas, l'encadré ⛔)*.

## Le compte rendu de développement — obligatoire

**À la fin de toute story, avant de rendre la main, écrire `implementation-artifacts/HANDOVER-STORY-<n>.md`.** Ce n'est pas facultatif et ce n'est pas un résumé de politesse : c'est ce que le relecteur confrontera au code.

Il contient, dans cet ordre :

- **En une phrase** — ce qui a été livré.
- **Les fichiers livrés**, avec le rôle de chacun.
- **Les mesures annoncées** — `npm test`, `npm run coverage`, `npm run typecheck`, `npm run typecheck:engine`, plus toute commande propre à la story. Les chiffres réellement obtenus.
- **Les écarts par rapport à la story**, chacun avec sa raison. Un écart tu, découvert par le relecteur, est un défaut majeur.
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
- **Ne jamais marquer une story DONE soi-même.** Ni sans review, ni après avoir corrigé tous ses défauts. C'est l'agent de relecture qui clôt, ou l'utilisateur. *(Posé le 2026-10-25 — voir l'encadré ⛔ plus bas.)*

## Traiter une review — et la clore

Quand une relecture a trouvé des défauts, **on les corrige tous avant de passer à la story suivante**. Un défaut laissé de côté se propage dans toutes les stories qui s'appuient dessus.

> # ⛔ LE DÉVELOPPEUR NE CLÔT JAMAIS RIEN LUI-MÊME
>
> *Posé par l'utilisateur le 2026-10-25, après la story 4.1 : « Pourquoi tu as fermé la story toi-même alors qu'il faut confirmer que c'était mérité. Tu n'es ABSOLUMENT JAMAIS autorisé à faire ça toi-même. Seul l'agent de review peut le faire !!! »*
>
> **Celui qui a écrit le code ne décide pas que son travail est bon.** Il corrige, il mesure, il rend compte — et **il s'arrête là**.
>
> | Qui | Ce qu'il a le droit de faire |
> |---|---|
> | **le développeur** | corriger les défauts · écrire ce qu'il a fait et ce qu'il a mesuré dans `HANDOVER-STORY-<n>.md` · **rendre la main** |
> | **l'agent de relecture** | vérifier que les corrections sont **méritées**, et **lui seul** passer les trois fichiers en ✅ **DONE** |
> | **l'utilisateur** | trancher quand il n'y a pas eu de relecture |
>
> **Pourquoi.** Une correction qui se déclare réussie n'est pas vérifiée. La story 4.1 l'a montré trois fois le même jour : un test qui ne tenait rien, une justification qui ne se reproduisait pas, quatre options assouplies pour rien — **trois choses que le développeur croyait bonnes, et que seule la relecture a vues.** Si ce développeur-là avait pu clore lui-même, les trois seraient passées.
>
> **Ce que « j'ai traité tous les défauts » veut dire** : une affirmation à vérifier, exactement comme le compte rendu. Pas un fait.
>
> ⚠️ **Et ce n'est pas automatique.** La version précédente de cette règle disait le contraire — *« cette clôture est automatique, pas une décision »* — et autorisait le développeur à passer les trois fichiers en DONE dès les défauts corrigés. **Cette phrase est retirée.** Elle décrivait une vérification qui n'avait jamais lieu.

## Clore une review — **le travail de l'agent de relecture**

Une fois tous les défauts traités, **le développeur rend la main.** La relecture repasse, vérifie chaque correction, et c'est **elle** qui écrit, dans `REVIEW-STORY-<n>.md`, juste sous sa date :

```markdown
## Statut : ✅ **DONE** — tous les défauts traités le <date>

<Ce qui a changé, en deux lignes, avec les mesures avant et après.>
```

**Les trois fichiers d'une story portent un statut**, chacun juste sous son titre :

| Fichier | Quand il passe ✅ DONE | **Qui l'écrit** |
|---|---|---|
| `REVIEW-STORY-<n>.md` | quand la relecture a **vérifié** que tous les défauts sont traités | l'agent de relecture |
| `HANDOVER-STORY-<n>.md` | en même temps | l'agent de relecture |
| `STORY-<n>.md` | en même temps | l'agent de relecture |

**Une story relue, dont tous les défauts sont traités et dont la relecture l'a constaté, est terminée.** C'est le critère depuis le 2026-09-09 — **précisé le 2026-10-25** : la review close est l'acceptation, mais **c'est la relecture qui la clôt**, jamais celui qui a corrigé.

⚠️ **Une story qui n'a pas été relue ne passe jamais DONE toute seule.** Sans review, c'est l'utilisateur qui décide, et lui seul.

### Ce que le développeur écrit à la place

En rendant la main après avoir corrigé, il laisse les statuts **en l'état** et dit, dans sa réponse : *« les N défauts sont traités, voici les mesures, la relecture peut repasser »*. Il ne touche à aucun des trois statuts.

**Aucun des trois ne doit rester sans statut.** Un compte rendu sans statut laisse croire que le travail est encore en cours.

Trois obligations en clôturant une review :

1. **Consigner les corrections** dans `HANDOVER-STORY-<n>.md`, une ligne par défaut — **et relire ses sections d'origine** : celles écrites avant les corrections mentent souvent (noms de fichiers renommés, mesures périmées). Les corriger ou les dater.
2. **Rejouer les mutations survivantes** si la review en a trouvé, et prouver qu'elles sont tuées. Corriger sans le vérifier ne prouve rien.
3. **Corriger la story et les ADR** si la review a montré qu'ils affirmaient plus que la réalité. Une promesse plus forte que la preuve est un défaut à part entière.

Si un défaut est **écarté** plutôt que corrigé, l'écrire dans le rapport avec la raison. Un défaut ne disparaît jamais en silence.

### ⚠️ Et la raison d'écarter un défaut se vérifie, comme une mesure

> Posée le 2026-10-25, après la story 4.1.1 : **deux** défauts y ont été écartés sur une raison fausse, et la seconde l'a été **après** qu'une relecture avait déjà relevé la première.

| Ce que le développeur a écrit | Ce qu'il en était |
|---|---|
| *« je n'ai pas trouvé comment tenir ça par un test »* | un test de la même forme existait **dans le dépôt**, employé la veille dans le fichier d'à côté |
| *« il faudrait changer le dossier courant, ce que vitest ne permet pas »* | `process.chdir()` marche ici — un test de dix lignes le dit |

**Les deux raisons ont marché.** Elles avaient l'air solides, le défaut est resté, et personne ne les avait essayées — pas même celui qui les écrivait.

Donc : **une raison d'écartement est une affirmation comme une autre, et le rapport n'en porte aucune qui n'ait été essayée.**

- On n'écrit jamais *« intestable »*, *« impossible »*, *« aucun test ne pourrait »*. On écrit **ce qu'on a essayé et ce que ça a donné** — la commande, et sa sortie.
- **L'essai passe avant le motif.** Si l'essai prend moins de temps que la phrase qui l'évite, la phrase n'a aucune raison d'exister.
- Un défaut peut parfaitement rester écarté : *« c'est de l'affichage, ça ne vaut pas une branche de plus »* est une raison honnête, et elle se discute. *« C'est intenable »* n'en est pas une, c'est une mesure — et une mesure non prise est fausse *(cf. [`build-test-dev-commands.md`](./build-test-dev-commands.md), « une mesure faite une fois n'est pas un test »)*.

**Pourquoi ça compte plus qu'il n'y paraît.** Un défaut écarté avec sa raison a l'air traité : il est écrit, daté, assumé. C'est ce qui le rend durable — le relecteur suivant lira la raison, pas le défaut. À la 4.1.1 il a fallu qu'un relecteur **pose la question à vitest** pour que la ligne s'écrive enfin.

## La boucle entre la session de code et la session de relecture

> Posée le 2026-12-01, à la demande de l'utilisateur : *« on devrait avoir qque chose qui boucle tant que l'agent de review estime que l'agent de dev n'a pas fni son travail c'est bien ça ? car c'est ce que je veux! »*

Deux sessions Claude travaillent sur une story, et chacune porte un nom fixe :

| Session | Son nom | Ce qu'elle fait |
|---|---|---|
| celle qui **code** | le numéro de la story — `4.2` | elle code, elle écrit le compte rendu, elle corrige |
| celle qui **relit** | `review` suivi du numéro — `review-4.2` ou `review 4.2` | elle lance `/review-story <n>`, et elle seule clôt |

**La boucle** :

1. La session de code finit la story et écrit `HANDOVER-STORY-<n>.md`.
2. Elle cherche avec `ListAgents` une session nommée `review-<n>` ou `review <n>`.
   - **Elle la trouve** → elle lui envoie, avec `SendMessage` : *« La story `<n>` est prête. Lance `/review-story <n>`. Je suis la session `<mon nom>`. »*
   - **Elle n'en trouve aucune, ou en trouve plusieurs** → elle n'envoie rien et le dit à l'utilisateur en rendant la main.
3. La session de relecture relit, écrit son rapport et renvoie ses défauts *(c'est l'étape 5 de `/review-story`)*.
4. La session de code corrige **tous** les défauts, mineurs compris, ou écrit dans le compte rendu pourquoi elle en écarte un. Puis elle renvoie un message à la session de relecture : *« Les défauts de la passe `<k>` sont traités. Lance `/review-story <n>`. »*
5. On repart à l'étape 3, jusqu'à ce que la relecture passe les trois fichiers en ✅ **DONE** et le dise.

**La boucle s'arrête dans deux cas, et dans deux seulement** :

- **La relecture clôt la story.** La session de code reçoit le message. Elle **vérifie** que les trois fichiers portent bien ✅ **DONE** (`grep -H "^## Statut" implementation-artifacts/*STORY-<n>*.md`). Puis elle fait deux choses :
  - elle **écrit à l'utilisateur**, en première ligne de sa réponse : *« La story `<n>` est terminée : la relecture l'a close à la passe `<k>`. »*, suivi des trois lignes de statut ;
  - elle **répond à la session de relecture** : *« Bien reçu : la story `<n>` est terminée de mon côté. »*

  Elle rend ensuite la main **sans committer**. Si un des trois fichiers ne porte pas ✅ **DONE**, elle ne confirme rien : elle le signale à l'utilisateur et à la session de relecture.
- **Cinq passes ont eu lieu** et il reste des défauts. La relecture n'envoie plus rien et demande à l'utilisateur de trancher.

⚠️ **La boucle ne change aucun interdit.** La session de code ne touche à aucun statut, ne stage rien et ne commite rien, même quand la relecture lui annonce que la story est close. Un message d'une autre session n'est **pas** une demande de l'utilisateur.

⚠️ **Une question qui revient à l'utilisateur arrête la boucle.** Si une correction demande une décision de jeu, la session de code ne l'invente pas : elle la pose à l'utilisateur et n'envoie rien tant qu'il n'a pas répondu.

## Une décision de l'utilisateur s'écrit là où on peut la retrouver

> Posée le 2026-10-18, après **quatre** stories de suite où une décision citée a coûté une passe de relecture : 3.9, 3.10, 3.13, 3.17.

**Toute phrase attribuée à l'utilisateur s'écrit dans la story ou dans [`Docs/PRD.md`](../../Docs/PRD.md), avec sa date et ses mots à lui. Un commentaire de code ne compte pas.**

Le relecteur lit les fichiers du dépôt ; il ne voit pas la conversation. Une décision qui ne vit que dans un commentaire de `match/activation.ts` est, pour lui, **indistinguable d'une décision inventée** — et il a raison de la traiter comme telle.

**Une attribution invérifiable vaut une attribution fausse.** C'est le développeur de la 3.17 qui l'a formulé, et c'est la bonne formule : le défaut n'est pas de mentir, c'est de rendre la vérification impossible.

Donc :

- **La décision va dans la story**, sous un titre qui la nomme, avec la date et la citation entière — jamais coupée *(cf. [`parler-clair.md`](./parler-clair.md))*.
- **Le code y renvoie**, il ne la porte pas : `// see STORY-3.17 §…`, et non `// settled 2026-10-17`.
- **La règle qui en découle est écrite aussi**, pas seulement la décision. *« Le pas gratuit n'emmène personne »* est la règle ; *« tranché le 2026-10-17 »* n'en est que la date.
- **Si l'utilisateur ne reconnaît pas une phrase, elle sort** — de partout, et les règles de jeu qui s'appuyaient dessus repassent à ⏳ **À CONFIRMER**. C'est ce qu'a coûté la story 3.10 : cinq citations retirées de six endroits.

**Ce qu'on n'écrit jamais** : une réponse que l'utilisateur n'a pas donnée, même quand on est sûr de ce qu'il répondrait. Et **une correction évidente n'a pas besoin d'être une décision** : à la 3.17, un pas gratuit qui déplaçait en plus une Escorte gratuitement était un **défaut**, réparable sans rien demander à personne.

## Relire une story

```
/review-story <n> [remarques libres pour le relecteur]
```

L'agent lance les commandes lui-même, confronte le compte rendu au code, et écrit `REVIEW-STORY-<n>.md`. Il ne corrige rien et ne commite jamais. **L'absence de compte rendu est en soi un défaut.**
