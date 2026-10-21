# Compte rendu — STORY 3.19 · L'événement nomme sa carte, et le Druide tourne autour de la forêt

## Statut : ✅ **DONE** — relecture close le 2026-10-21, en trois passes

> **L'état final, mesuré :** `npm test` **1837 tests · 43 fichiers · 0 échec** · `npm run coverage` **100 % — 3277 · 2275 · 485 · 2816** · les deux `typecheck` à **0 erreur** · `npm run check-cards` propre, 7 cartes.
>
> **Cinq constats, tous traités** *(1 bloquant, 1 majeur, 3 mineurs)*. Le bloquant portait sur **la trace**, jamais sur le code : la story a été écrite après le code — une faute reconnue en tête de ce document — et deux décisions de l'utilisateur y étaient datées sans auteur. Les deux sont désormais écrites avec ses mots et leurs raisons.
>
> **Ce que cette story a appris, et qui vaut plus qu'elle :** *un test de plus peut être un test de moins.* Le constat 3 a été fermé **sans ajouter un seul test** — une assertion faible remplacée par une forte, et la ligne cassée qui ne faisait tomber qu'un test en fait tomber **deux**. 1837 avant, 1837 après, couverture identique au nombre près. **Aucun garde-fou du projet ne voit ce progrès-là** : tous comptent des tests.
>
> **Au commit** : champ visible au rejeu **et** une règle de jeu changée → **MINOR, `0.29.0` → `0.30.0`**.

> ⚠️ **À lire en premier, parce que c'est le principal défaut du lot : la story a été écrite APRÈS le code.** *(Et le second, de la même famille : la décision d'élargir l'événement avait été prise par l'utilisateur le 2026-10-19, je l'avais perdue, et j'ai affirmé le lendemain qu'il n'avait pas répondu. C'est la relecture qui l'a retrouvée.)* L'utilisateur l'a relevé — *« je t'avais dit pas de code sauvage comme ça. On doit en avoir la trace »* — et il a raison : rien n'a été discuté avant d'être écrit, et la story 3.19 est une reconstitution. Le relecteur doit la traiter comme telle : **elle décrit ce qui a été fait, elle ne prouve pas que c'était ce qu'il fallait faire.**

## En une phrase

`triggered` et `noSquareToPick` portent désormais **`card`**, le nom de ce qui a réagi — et le kit du Druide est recentré sur la forêt, dont une seule ligne de donnée.

## Les fichiers livrés

### Le moteur

| Fichier | Ce qui y est fait |
|---|---|
| `packages/engine/src/match/event.ts` | le champ **`card`** sur `triggered` et sur `noSquareToPick`, et le commentaire qui dit pourquoi `at` ne suffisait pas |
| `packages/engine/src/match/triggers.ts` | les deux endroits qui construisent ces événements le remplissent, depuis `carrier.card.id` |
| `packages/engine/src/match/text.ts` | la phrase du rejeu nomme la carte |

### Les données

| Fichier | Ce qui y est fait |
|---|---|
| `packages/cards/druid.json` | **une ligne** : le coût de `grove`, `{"white": 4}` → `{"green": 4}` |

### Les tests

| Fichier | Combien | Ce qui a changé |
|---|---|---|
| `packages/engine/src/match/triggers.test.ts` | **56** *(+1)* | le test neuf qui **vise** la règle sur `triggered`, plus six épinglages qui gagnent le champ |
| `packages/engine/src/match/text.test.ts` | **11** | les deux lignes imprimées |
| `packages/cards/classes.test.ts` | **50** | le prix de la Futaie en vert — et, depuis la relecture, **le `noSquareToPick` de *Cycle* lu en entier** |

### La documentation

`Docs/classes/druid.md` *(les six cartes, et les notes qui disent ce que chacune demandera au moteur)* · `Docs/classes/README.md` *(une ligne)* · `Docs/moteur/reference.md` *(§5, les deux événements)* · `.claude/rules/language.md` *(l'entrée `triggered`)*.

## Les mesures

Prises en dernier, sur l'arbre final.

| La commande | Ce qu'elle a répondu |
|---|---|
| `npm test` | **1837 tests, 43 fichiers, zéro échec** *(1836 avant ce lot)* |
| `npm run coverage` | **100 %** — 3277 instructions · 2275 branches · 485 fonctions · 2816 lignes |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run check-cards` | aucun problème — 7 cartes Druide |

## Les écarts par rapport à la story

**Un seul, et c'est celui qui compte : la story n'existait pas quand le code a été écrit.** Tout le reste du document a été rédigé en regardant le diff, donc il décrit exactement ce qui est là — ce qui est précisément le problème : une story écrite après ne peut pas avoir été contredite par l'implémentation.

## Ce que j'ai vérifié moi-même, et comment

### La mutation, et ce qu'elle a montré

`card: carrier.card.id` remplacé par `card: 'nobody'` aux deux endroits, les 1837 tests lancés, le fichier restitué depuis une copie gardée hors du dépôt.

| | Tests qui échouent |
|---|---|
| avant d'écrire le test neuf | **6** |
| après | **7** |

**Les six premiers ne prouvaient pas la règle.** Ce sont les épinglages `toEqual` qui existaient déjà, et ils portent **tous** sur une réaction imprimée sur une pièce — c'est-à-dire le cas où `at` nomme bien ce qui agit, et où le champ n'apporte rien. Le cas qui justifie le champ — une réaction **posée**, dont la case porte le héros ou personne — n'était tenu par rien.

Le septième est le test neuf, et c'est le seul qui la vise :
*« NAMES ITS CARD, because the square it acts from names nobody »*. Il lit l'événement en entier, puis vérifie deux choses sur le plateau : d1 porte bien **le héros**, et **aucune pièce du nom de la carte ne se tient nulle part**.

### À la main, dans le terminal

Partie jouée avec `npm run match`, *Nécrose* posée, le piquier tue l'orc sur c4, et `npm run replay -- full` recopié tel quel :

```
pikeman kills orc on c4
lower spends 1 activation — 0 left
lower's necrosis reacts from d1 to killed on c4
lower summons necrosis-1 on c4 — inert this turn
```

*(La partie d'essai a été retirée de `matches/`, qui est ignoré par git.)*

## Ce que la première relecture a trouvé, et ce que j'en ai fait

Quatre constats. **Aucun écarté.** Et le fond était confirmé : les six changements du Druide sont bien les décisions de l'utilisateur, Ramure comprise.

| # | Le constat | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | la story écrivait *« l'utilisateur, carte par carte »* et ne citait **qu'une seule** de ses phrases — celle où il me reproche d'avoir codé sans trace. Rien dans le dépôt ne montrait que les cinq autres cartes venaient de lui | les **six** décisions sont écrites dans la story, chacune sous son titre, avec **ses mots recopiés** et sa raison. Et `Docs/classes/druid.md` renvoie à cette section depuis chacune de ses quatre notes |
| 2 🟡 | deux endroits de `druid.md` parlaient encore de Ramure comme d'une carte du jeu | les deux repris : la comparaison de *Ronces* ne s'appuie plus sur elle, et *« deux cartes définitives »* est devenu *« une »* |
| 3 🟡 | sur `noSquareToPick`, casser le champ ne faisait tomber qu'un épinglage de la 3.10 — le cas facile. Le cas qui justifie le champ n'était tenu par rien sur **cet** événement | le test de *Cycle* dans `classes.test.ts` lit maintenant l'événement **en entier** : `card: 'cycle'`, et la case d'où il agit porte l'orc qui a pris la place du cadavre. **Mesuré après coup : la mutation fait tomber 2 tests au lieu d'un**, et le second est le cas difficile |
| 4 🟡 | la story affirmait qu'un objet de case donne `card: 'killer'` — vrai sur `noSquareToPick` seulement | corrigé aux deux endroits de la story : un objet qui part émet `sprung`, qui ne porte aucune carte |

### ⚠️ Un progrès qu'aucune mesure ne montre, et c'est pour ça que je l'écris

**Je n'ai ajouté aucun test pour fermer le constat 3.** J'ai remplacé une assertion **faible** par une **forte** : `toContain('noSquareToPick')` est devenu un `toEqual` sur l'événement entier.

Le compte de tests dit **1837 avant** et **1837 après**. Les quatre mesures de couverture sont identiques au nombre près. Rien, dans aucun chiffre de ce compte rendu, ne dit que ce lot est meilleur qu'avant — et il l'est : une assertion qui restait vraie quand la règle était cassée ne l'est plus.

C'est la forme même des quatre faux tests de la série *(3.17, 3.18, 3.15)*, et c'est aussi pourquoi un compte de tests ne prouve jamais rien : **un test de plus peut être un test de moins.**

### Ce que le relecteur a vérifié et que je n'avais pas mesuré

La **seconde phrase fautive de la 3.15** — celle de la réaction que *Cycle* retient d'un cadavre — a été **rejouée** par le relecteur, là où je l'affirmais corrigée *« par construction »* :

```
lower's cycle reacts from c4 to turnBegan on c4
```

C'est juste, et j'avais raison de signaler que ce n'était pas une mesure.

## Ce sur quoi je demande au relecteur d'insister

1. **Le fait que la story soit postérieure au code.** C'est le défaut du lot, et je ne sais pas le réparer autrement qu'en le disant. Si la reconstitution embellit quoi que ce soit, c'est là qu'il faut chercher.

2. **Le prix de Décomposition, 2.** C'est un arbitrage que j'ai écrit dans `Docs/classes/druid.md` avec son calcul, et il n'a été ni ratifié ni joué — la carte n'existe pas en données. *(Celui de Terreau, lui, a été ratifié par l'utilisateur le 2026-10-20 : la fourchette est de lui, le 2 est de moi, et les deux temps sont écrits sur place.)*

3. **Le passage de la Futaie au vert est une règle de jeu, pas de la documentation.** Qui jouait du blanc perd une carte de son jeu. Le test de prix a suivi ; rien d'autre dans le dépôt ne lisait sa couleur, et je l'ai vérifié par `grep` — ce qui ne prouve rien d'autre que l'absence du mot.

## Ce qui n'a pas été fait

- **Les quatre cartes réécrites ne sont pas en données.** Chacune demande quelque chose au moteur, listé dans la story.
- **`Docs/interface.md` n'a pas été touché**, alors que le champ existe pour l'écran : ce qu'il faut en faire à l'affichage — surligner la carte, la pièce, ou les deux cases — reste à décider.
