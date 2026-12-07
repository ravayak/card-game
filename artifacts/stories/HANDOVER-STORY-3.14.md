# Compte rendu — STORY 3.14 · Les objets cachés

## Statut : ✅ **DONE** — relecture close le 2026-10-21, en deux passes

> **L'état final, mesuré :** `npm test` **1872 tests · 44 fichiers · 0 échec** · `npm run coverage` **100 % — 3290 · 2301 · 485 · 2827** · les deux `typecheck` à **0 erreur** · `npm run check-cards` propre.
>
> **Quatre constats, tous traités, aucun écarté** *(1 bloquant, 2 majeurs, 1 mineur)*. Le bloquant était le piège que cette story écrivait elle-même : le validateur ne lisait jamais le **type** du mot qui cache un objet, donc une carte écrivant `hidden: "oui"` passait et posait un objet **visible**. Trois lignes, et un test qui épingle les cinq valeurs **par le nom du problème**, pas seulement par sa phrase.
>
> ## Ce que cette story a apporté au projet, et qui n'existait pas
>
> **Un test qui garde une dette, et non une règle.** La fuite par l'événement — l'événement qui dit qu'un objet est posé porte **la case**, et la case *est* le secret — ne se bouche pas ici : ce qu'on **montre** d'un plateau, cette story le livre ; **à qui l'on envoie quoi** est le travail de l'Epic 4. Au lieu de laisser la dette en commentaire, un test **épingle que la case y est**, pour qu'il rougisse le jour où quelqu'un filtrera.
>
> La forme est neuve et elle demande trois choses, vérifiées à la relecture : le **titre énonce un fait**, pas une règle voulue · le commentaire **dit le mot** — *« And that is a debt, not a proof »* · et il dit au lecteur **quoi faire** quand ça rougira. Un lecteur dans six mois doit comprendre qu'il faut le **changer**, pas le défendre.
>
> ⚠️ **Et une limite de méthode, reconnue ici et dite comme telle :** que l'exception au PRD ait été écrite **avant toute ligne de code** — ce que la story exigeait — est **invérifiable**. Un seul arbre de travail ne porte aucun ordre. Ça ne le deviendra que le jour où un lot sera découpé en commits dans cet ordre.
>
> **Au commit** : `0.31.0` → **`0.32.0`** *(MINOR)*.

## En une phrase

**Une position se lit désormais depuis un camp** : ce qu'une carte pose en le cachant n'est pas écrit pour l'autre — c'est la seule exception au *« tout ce qui est sur le plateau est vu »* du PRD, et elle est actée.

## Les cinq décisions de l'utilisateur — le 2026-10-21

Les cinq questions de la story lui ont été posées, et les intitulés ci-dessous sont **ses réponses, mot pour mot**. Elles sont écrites dans la story et dans `Docs/PRD.md` §3.1.

| La question | Sa réponse |
|---|---|
| veut-on de l'information cachée ? | **« Oui — une position se lit depuis un camp »** |
| un objet caché tient-il des cases ? | **« Non — il ne tient aucune case »** |
| que voit l'adversaire avant ? | **« Rien du tout »** |
| qu'est-ce qui le révèle ? | **« Seulement le fait qu'il serve »** |
| qu'apprend-il quand il part ? | **« Tout — comme aujourd'hui »** |

**Ce qui a fait pencher la première** : répondre non n'aurait rien coûté au *Piège* du Chasseur, qui marche déjà visible — mais aurait **supprimé le Double du Mage**, qui ne fait rien d'autre que cacher une identité, et qui a remplacé le Clignotement dans son kit.

## Les fichiers livrés

| Fichier | Ce qui y est fait |
|---|---|
| `Docs/PRD.md` §3.1 | **l'exception, actée** — la story disait qu'aucune ligne de code ne part avant elle, et elle a été écrite en premier |
| `packages/engine/src/board/board.ts` | `Item.hidden?` |
| `packages/engine/src/board/notation.ts` | le mot `/hidden`, et **`renderPosition(board, seenBy?)`** |
| `packages/engine/src/cards/effect.ts` · `match/spell.ts` · `cards/problems.ts` | l'effet `lay` porte `hidden?`, la carte le pose, le validateur connaît la clé |
| `scripts/saved-match.ts` | `drawMatch(match, cards, seenBy?)` et le verbe **`show board <camp>`** |
| `Docs/moteur/reference.md` · `.claude/rules/language.md` · `Docs/commandes.md` | le mot, les deux lectures d'une position, le verbe neuf |

### Les tests

| Fichier | Combien | Ce qu'ils couvrent |
|---|---|---|
| `packages/engine/src/board/notation.test.ts` | **94** *(+6)* | `/hidden` écrit et relu · **pas écrit pour l'autre camp** · écrit pour celui qui l'a posé · un objet visible inchangé · l'aller-retour **camp par camp** · un mot inconnu refusé |
| `packages/engine/src/match/spell.test.ts` | **126** *(+4)* | la carte pose un objet caché · l'événement ne trahit rien · **il se déclenche quand même** · le piège visible inchangé |
| `scripts/saved-match.test.ts` | **81** *(+4)* | `show board` dit la vérité entière · **`show board upper` ne montre rien du caché** · le camp qui l'a posé le voit · les deux refus |

## Les mesures

| La commande | Ce qu'elle a répondu |
|---|---|
| `npm test` | **1872 tests, 44 fichiers, zéro échec** *(1853 avant la story)* |
| `npm run coverage` | **100 %** — 3290 instructions · 2301 branches · 485 fonctions · 2827 lignes |
| `npm run typecheck` · `typecheck:engine` | zéro erreur |
| `npm run check-cards` | aucun problème |

## Ce que j'ai vérifié moi-même, et comment

### Les mutations — cinq lignes cassées, et **une a survécu**

Chaque ligne réécrite dans son fichier, les 1867 tests lancés, le fichier restitué depuis une copie gardée hors du dépôt.

| La ligne cassée | Tests |
|---|---|
| la vérité entière n'écrit plus `/hidden` | **3** |
| `/hidden` est lu puis jeté | **3** |
| ce qui est caché est écrit pour l'autre camp | **2** |
| la carte pose un objet visible quand même | **1** |
| **la table de jeu montre le caché à l'autre camp** | **0 → 1** |

**La cinquième a survécu, et c'était le piège que la règle du projet décrit.** J'avais vérifié `show board upper` **à la main**, dans le terminal, vu que la case était vide, et je m'apprêtais à l'écrire comme une preuve. Aucun test ne la tenait. Le test est écrit, la mutation rejouée : **1 test rouge**, nommément.

### À la main, après les tests

```
show board                 ×  b3  lower's killer — …, and the other camp does not see it
show board upper           b3 est vide, et rien n'en parle
```

Et le piège caché joué : l'orc du camp haut marche sur une case que **sa** position dit vide, et meurt — `moved · activationsSpent · sprung · killed`.

## Les écarts par rapport à la story

**Un seul, et il change un comportement existant.** La story demandait de décider ce que `show board` affiche. J'ai décidé : **la vérité entière**, parce que la table de jeu est une personne qui joue les deux camps — et j'ai ajouté **`show board <camp>`**.

⚠️ **Ça retire un refus que trois tests épinglaient depuis la 3.8.2** : `show board lower` répondait *« show board takes nothing after it »*. Il a désormais un sens, et le refus se déplace d'un cran — `show board lower extra`. Les trois tests et `Docs/commandes.md` sont repris.

## Ce que la première relecture a trouvé, et ce que j'en ai fait

Quatre constats. **Aucun écarté.**

| # | Le constat | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | **le validateur ne vérifiait jamais le type de `hidden`** : `hidden: "oui"` passait sans un problème, et comme le moteur compare à `true`, la carte disait *caché* et le jeu **montrait**. Tous les booléens voisins sont vérifiés, celui-là non | trois lignes dans `problems.ts`, sur le modèle de `blocksSight`. Mesuré : `true` et `false` passent, `"oui"`, `1` et `null` rendent `wrongType`. Et un test l'épingle, avec les cinq valeurs |
| 2 🟠 | **le test que la story demandait n'existait pas** — je l'avais déclaré, et le relecteur l'a joué à ma place : ça marche | **écrit**, dans `scripts/replay.test.ts` : le journal porte `/hidden`, le piège se déclenche au rejeu du quatrième coup, et ce qu'on montre au camp adverse ne porte jamais la case |
| 3 🟠 | **une dette que je n'avais pas déclarée** : l'événement `laid` porte **la case**, et la case *est* le secret. Mon test *« l'événement ne dit aucun secret »* prouvait seulement qu'il ne porte pas le mot `hidden` | le titre est corrigé — il dit maintenant ce qu'il prouve —, **un second test épingle que la case y est**, et la dette est écrite dans la story : filtrer les événements par camp est la question de l'écran et du serveur, pas celle du plateau |
| 4 🟡 | `Docs/moteur/simulation.md` et la table de `build-test-dev-commands.md` ignoraient `show board <camp>` | les deux repris, plus une section du mode d'emploi qui montre les deux vues côte à côte |

## Ce sur quoi je demande au relecteur d'insister

1. **La fuite d'information par le refus, déclarée et non résolue.** Poser un objet sur une case où l'adversaire en cache déjà un : `hidesNothing` lit le **vrai** plateau, donc le refus révélerait qu'il y a quelque chose. **Aucune carte livrée ne l'atteint** — la seule qui pose un objet exige son propre camp, et les deux camps ne se rencontrent pas. C'est écrit dans la story, mais c'est une dette.

2. **« Un objet caché ne tient aucune case » ne coûte aucune ligne**, parce qu'aucun objet n'a jamais tenu de case : `board/control.ts`, `board/check.ts` et `match/in-force.ts` ne lisent aucun objet. **C'est une mesure, pas un raisonnement** — mais c'est une mesure sur l'absence, et je ne sais pas la tenir par un test. Si quelqu'un fait lire les objets au contrôle demain, rien ne rougira.

3. **Le Double du Mage n'est pas écrit**, et la story ne le livre pas : elle livre la mécanique pour les **objets**. Cacher **laquelle de deux pièces est le héros** est une autre question, qui touche les unités et pas les objets.

## Ce qui n'a pas été fait

- **Les cartes** qui posent des objets cachés : la story livre la mécanique, et la carte d'essai `hidden-snare` est dans les tests, pas dans `packages/cards/`.
- **Cacher une identité** — le Double du Mage.
- **L'écran** de l'Epic 4, qui devra savoir pour qui il dessine.
