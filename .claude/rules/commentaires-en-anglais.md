# Les commentaires du code sont en anglais — et rien d'autre ne l'est

> Posée le 2026-12-10, quand l'utilisateur a ouvert `apps/web/lib/language.ts` : *« c'est la cata je vois que tous les commentaires sont en français dans le code… Écris une rule qui prescrit que tous les commentaires doivent être en anglais mais que tu t'adresses à moi en français. Les docs et les stories doivent être rédigées en français également. »*
>
> ⚠️ **Cette règle n'est pas neuve.** [`language.md`](./language.md) range « commentaires dans le code » du côté anglais **depuis le début du projet**. Elle n'a jamais été tenue, et **rien ne la vérifiait** : au 2026-12-11, **135 fichiers sur 230** portent au moins un commentaire français, pour **6064 lignes** sur les 14 598 lignes de commentaire du dépôt *(mesuré : une ligne est comptée française si elle porte un accent **ou** au moins deux mots qui n'existent qu'en français)*.
>
> Ce fichier existe pour que la règle cesse d'être une intention.

## La frontière, en une ligne

**Ce qu'un développeur lit DANS le code est en anglais. Ce qu'un humain lit À PROPOS du projet est en français.**

| En **anglais**, sans exception | En **français** |
|---|---|
| **les commentaires** — `//`, `/* */`, et les blocs `/** */` | `Docs/` — PRD, architecture, référence du moteur, commandes |
| les noms de variables, fonctions, types, fichiers | `artifacts/` — epics, stories, comptes rendus, relectures, études |
| les titres de `describe(...)` et de `it(...)` | `.claude/rules/` — ces règles |
| les messages de commit, les noms de branches | **mes réponses à l'utilisateur**, toujours |
| ce qu'une commande de développement **affiche** | les messages des **hooks git**, qui parlent au développeur de ce dépôt |
| les clés et valeurs du JSON des cartes, les tables SQL | le texte que le **joueur** lit, via l'internationalisation |

## Les trois exceptions, et il n'y en a pas d'autres

1. **Une citation de l'utilisateur** reste dans ses mots. On ne traduit pas quelqu'un. Elle s'écrit entre guillemets, avec sa date, et le commentaire autour est en anglais :

   ```ts
   // Settled by the user on 2026-12-09: « non on garde degats ».
   ```

2. **Un renvoi à un document français** garde son titre : `// see Docs/moteur/reference.md §8`, `// see STORY-4.7 §3`.

3. **Un mot du domaine qui n'a pas d'équivalent** — il n'y en a aucun aujourd'hui, le glossaire de [`language.md`](./language.md) donne les deux langues de chaque notion. Si le cas se présente, il entre dans ce glossaire **avant** d'entrer dans un commentaire.

## Pourquoi, et ce n'est pas du purisme

- **Le code se lit avec des bibliothèques anglaises.** Un commentaire français au-dessus d'une signature anglaise oblige à changer de langue toutes les trois lignes.
- **Un commentaire est du code**, pas de la documentation : il vit à côté de ce qu'il explique, il est lu par qui modifie ce fichier, et il voyage avec lui. La documentation, elle, est dans `Docs/` — en français, et c'est là que les explications longues doivent aller.
- **Le jeu est international** *(décidé le 2026-11-03)*. Les données des cartes sont en anglais pour ça ; le code qui les manipule doit l'être aussi.

## Ce que ça ne change pas

**Je parle français à l'utilisateur, dans toutes mes réponses, toujours.** Et les stories, les comptes rendus, les relectures et `Docs/` restent en français. Cette règle ne porte **que** sur ce qui est écrit dans un fichier de code.

⚠️ **Et elle n'autorise pas à raccourcir un commentaire en le traduisant.** Ce dépôt écrit de longs commentaires qui disent *pourquoi*, avec des dates et des mesures. Traduire veut dire **dire la même chose en anglais**, pas dire moins.

## Comment on la tient

**À l'écriture** : tout commentaire neuf est en anglais, dès maintenant. C'est la seule partie de cette règle qui s'applique sans travaux.

**Sur l'existant** : les 6064 lignes se traduisent fichier par fichier — c'est une story à part entière, et il faut qu'un test suive la dette pour qu'elle ne remonte pas.

⚠️ **Sans test, cette règle se reperdra exactement comme la première fois.** Un test qui compte les lignes de commentaire françaises et **échoue si le nombre augmente** est ce qui rend la règle vraie ; tant qu'il n'existe pas, la règle est une intention, et ce fichier le dit en toutes lettres.

## À faire avant de committer

- [ ] Aucun commentaire français **neuf** dans un fichier `.ts` ou `.tsx`.
- [ ] Les titres de `describe` et `it` sont en anglais.
- [ ] Une citation de l'utilisateur est restée dans ses mots, avec sa date.
