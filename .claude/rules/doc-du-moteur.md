# La documentation du moteur se met à jour avec le moteur

> Posée le 2026-10-04, parce qu'un document de référence qui a trois semaines de retard est pire que pas de document : on le croit.

## La règle

**[`Docs/moteur/reference.md`](../../Docs/moteur/reference.md) est la référence de tout ce qu'on passe au moteur et de tout ce qu'il renvoie.** Elle se met à jour **dans le même commit** que le changement, jamais après.

## Ce qui déclenche une mise à jour

Dès qu'un de ces douze mots change — un ajouté, un retiré, un renommé :

| Ce qui change | Où c'est écrit dans le document |
|---|---|
| une **action** | §3 — la table des dix |
| un **refus** | §4 — la table des vingt-huit |
| un **événement** | §5 — les quatre tables, et ce qu'il porte |
| une **phase** d'un tour, une **raison** de fin | §5 |
| un **effet** de carte, un **changement** qui dure | §6 |
| une **condition** d'une case *(`Must`)*, un mot de `Target` | §6 |
| un **problème** de carte *(`ProblemKind`)* | §6 |
| une **forme** de portée, une **façon** de se déplacer | §2 |
| un mot de la **notation** d'une position | §2 |
| un **objet de case**, une **classe** de héros | §2 |
| un **moment où une carte réagit** *(`When`)* | §6 — et §8 |
| un **champ** d'une action, d'un événement, d'une carte | la table qui le porte |

**Et les comptes de §8.** Chaque liste y porte son nombre. Un mot ajouté sans toucher ce nombre laisse le document faux de la pire façon : il a l'air exact.

**Un test tient ce tableau** — `scripts/engine-reference.test.ts`. Il lit §8 et le confronte aux listes du moteur, par le nombre et par les valeurs : un mot ajouté fait échouer `npm test` jusqu'à ce que le tableau soit corrigé. *(Écrit le 2026-10-04 : le document promettait ce test depuis le début sans qu'il existe.)* Donc le compte ne se recopie plus à la main — **on lance les tests, et on obéit.**

## Comment le faire sans se tromper

**Les comptes se mesurent, ils ne se recomptent pas à la main.** Un fichier jetable à la racine du dépôt :

```ts
import { ACTIONS, REFUSALS, EVENTS, DOES, CHANGES, MUSTS, PROBLEM_KINDS, WHENS } from '@card/engine';
const show = (name: string, list: readonly string[]) => console.log(`${name} (${list.length}): ${list.join(' · ')}`);
show('ACTIONS', ACTIONS);
show('REFUSALS', REFUSALS);
// …
```

```bash
npx tsx lists.tmp.ts && rm lists.tmp.ts
```

*(À la racine, pas dans `/tmp` : les chemins `@card/*` ne se résolvent qu'à l'intérieur du dépôt.)*

Les **champs** d'une action ou d'un événement se lisent sur leur type — `match/action.ts`, `match/event.ts`, `cards/effect.ts` — jamais de mémoire.

## Les exemples du document doivent marcher

**Aucun exemple écrit de tête.** Chaque position du document a été donnée à `parsePosition` ; chaque sortie de commande a été recopiée du terminal.

**Et aucun exemple avec des noms de données de test.** `king`, `queen`, `orc`, `guard`, `pike`, `bow`, `melee` sont des noms inventés dans des fichiers de test : **ils ne sont pas des cartes**, et les montrer dans un document fait croire qu'ils existent. Les cartes réelles sont celles de `packages/cards/` — `archer`, `pikeman`, `escort`, `snare`, `bolt`… Le héros, lui, ne vient d'aucune carte : on lui donne le nom de sa classe.

*(C'est la faute relevée le 2026-10-04 : un exemple montrait une `queen`, et le jeu n'a pas de reine.)*

⚠️ **Où ça n'est pas encore vrai.** `Docs/moteur/reference.md` et `Docs/moteur/simulation.md` sont propres. Les sections de `Docs/commandes.md` qui portent sur `npm run match` et `npm run replay` le sont depuis le 2026-10-04. **Les sections `npm run show-board` du même fichier, elles, emploient encore `king`, `queen` et `pike` environ 130 fois** — des exemples antérieurs à cette règle, chacun recopié d'un vrai terminal. Les reprendre veut dire rejouer chaque bloc ; c'est un chantier à part, déclaré ici pour qu'il ne passe pas pour un oubli.

## Avant de committer un changement du moteur

- [ ] Le mot ajouté, retiré ou renommé est dans la table de `Docs/moteur/reference.md` qui le porte.
- [ ] **Le compte de §8 est à jour**, et il a été **mesuré**, pas recompté.
- [ ] Les exemples touchés marchent encore — donnés au moteur, pas relus.
- [ ] Aucun nom de donnée de test dans un exemple.

## Pourquoi

Le moteur n'a pas d'interface : on ne peut pas cliquer pour voir ce qu'il accepte. Sa seule surface lisible est ce document. S'il ment, la seule façon de s'en apercevoir est de lire le code — et alors le document n'a servi à rien.
