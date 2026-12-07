# Compte rendu de développement — STORY 1.7 : Le contrôle

*Rédigé le 2026-09-10 par l'agent de développement.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — 2026-09-10

Review close, ses quinze constats traités. État final : **333 tests**, couverture **100 %** (528/528 · 253/253 · 120/120 · 476/476), les deux vérifications de types vertes, **zéro mutation survivante**.

## En une phrase

Une unité sait dire quelles cases elle contrôle — et la réponse dépend de la case où elle se tient, jamais d'une valeur retenue quelque part.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/control.ts` | `effectiveCoverage` *(l'étape 1 de l'ADR-15)* et `controlOf` |
| `packages/engine/src/board/control.test.ts` | **23 tests** |
| `packages/engine/src/board/board.ts` | `Unit.coverage` *(facultatif)* · `Terrain.rangeBonus` *(facultatif)* |
| `packages/engine/src/board/notation.ts` | `/ray:4:n` sur une unité · `range-up-1` et `range-down-1` sur du terrain · **`parseCoverage` remonte du script dans le moteur** |
| `packages/engine/src/board/notation.test.ts` | **54 tests** *(42 avant)* |
| `scripts/board-views.ts` · `board-views.test.ts` | L'affichage `control` · **49 tests** *(44 avant)* |
| `Docs/commandes.md` · `.claude/rules/*` | L'affichage, les deux mots de terrain, trois entrées de glossaire |

## Les mesures que j'annonce

**Prises en dernier, après la dernière modification** — c'est la correction du constat 5 de la review 1.6.

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 10 fichiers, **326 tests**, tous passants |
| `npm run coverage` | **100 %** — instructions 518/518 · branches 243/243 · fonctions 120/120 · lignes 466/466 |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| Décompte des tests | **compté par vitest**, plus par `grep` — voir le constat 12 |
| Aucun nom de carte dans le moteur | contrôle mécanique de l'epic relancé : **aucun** |
| Commandes de `Docs/commandes.md` | toutes relancées : **toutes marchent**, aucune sortie périmée |

## ⚠️ Ce que j'ai trouvé en cours de route, et qui compte plus que la story

**Le lien du paquet pointait vers un dossier temporaire.**

```
node_modules/@card/engine -> /tmp/claude-1000/…/595e9c4b-…/scratchpad/mut/packages/engine
```

C'est l'isolation des tests de mutation de l'**agent de review** qui l'a laissé derrière elle, datée de **19 h 43**. Tout ce qui passe par `@card/engine` — c'est-à-dire `scripts/board-views.test.ts` et la commande `npm run show-board` — a donc tourné contre **une copie figée du moteur** pendant plusieurs heures, y compris pendant que je corrigeais les treize constats de la review 1.6.

**Ce que ça n'a pas faussé.** Les tests du moteur s'importent entre eux par chemin relatif : ils ont toujours vu les vrais fichiers. Les mutations appliquées à `coverage.ts` étaient donc bien jugées par eux.

**Ce que j'ai vérifié après réparation**, plutôt que de le supposer :
- `npm install` remet le lien sur `../../../packages/engine` ;
- les **9 sorties documentées** ont été régénérées contre le vrai moteur : **aucune n'avait changé** ;
- toutes les commandes de la doc relancées : toutes marchent ;
- les mutations de la 1.6 qui traversent la frontière `scripts/` ↔ moteur rejouées : tuées.

**Ce que je n'ai pas fait :** chercher si d'autres sessions ont laissé des liens du même genre. À signaler au relecteur.

## Ce que j'ai vérifié moi-même, et comment

**L'exemple de la story tient**, et c'est la commande qui le montre :

```
control d1 "d1:archer@lower/ray:4:n"                        → 4 cases
control d2 "d2:range-up-1 d2:archer@lower/ray:4:n"          → 5 cases
```

**Dix-sept mutations appliquées puis restaurées, toutes tuées.**

| Mutation | Verdict |
|---|---|
| **on lit la portée imprimée au lieu de l'effective** *(le piège)* | ✅ tuée |
| le terrain de la case **visée** au lieu de celle du tireur | ✅ tuée |
| le bonus est soustrait · la portée descend sous zéro | ✅ 2 tuées |
| une unité sans portée contrôle quand même · la forme est écrasée par le bonus | ✅ 2 tuées |
| `range-down` lu comme un bonus positif | ✅ tuée |
| la portée de l'unité n'est pas relue · pas réécrite · le bonus de terrain pas réécrit | ✅ 3 tuées |
| la vue `control` lit le mauvais argument | ✅ tuée |
| *(1.6, rejouées contre le vrai lien)* le moteur cesse de refuser une forme inconnue, et les quatre autres de la review | ✅ tuées |

**La mutation qui a survécu au premier passage** : la vue `control` prenait `board.units()[0]` au lieu de l'unité de la case demandée. Aucun test n'avait deux unités sur le plateau. Corrigé : les tests de cette vue en posent deux et vérifient qu'on répond bien sur celle qu'on interroge.

**Deux messages d'erreur de la notation ont changé**, parce qu'un placement se coupe désormais à son **premier** deux-points — ce que la portée d'une unité imposait, `d1:archer@lower/ray:4:n` en portant elle-même. `h5:hero@upper:extra` disait « malformed placement », il dit maintenant « unknown camp "upper:extra" ». Les deux nouveaux messages nomment précisément la faute ; les tests le disent.

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **`range-up-1` / `range-down-1`**, et non `range+1` | Le `+` sépare déjà deux mots : `range+1` se coupait en `range` et `1`. Le signe s'écrit en toutes lettres. La story annonçait `range+1` |
| **`parseCoverage` a quitté le script pour le moteur** | La notation en a besoin — `/ray:4:n` — et deux grammaires pour la même chose auraient divergé. Le script l'importe désormais |
| **Un placement se coupe à son premier `:`**, plus à tous | Conséquence directe de `/ray:4:n`. Deux messages d'erreur changent, tous les deux en mieux |
| **`Unit.coverage` et `Terrain.rangeBonus` sont facultatifs** | Ça garde valables toutes les positions écrites depuis la 1.4, sans une retouche. La story l'annonçait pour l'unité, pas pour le terrain |
| **`effectiveCoverage` peut renvoyer `undefined`** | Une unité sans portée n'a pas de portée effective. La story montrait une signature qui rendait toujours un `Coverage` |

## Ce sur quoi je demande au relecteur d'insister

1. **Le lien de paquet cassé.** C'est le point le plus grave de cette story et il ne vient pas d'elle. Est-ce que d'autres sessions ont laissé des liens vers `/tmp` ? Et faut-il un garde-fou — un test qui vérifie que `@card/engine` résout bien dans le dépôt ?
2. **Je n'ai pas mesuré le coût.** `controlOf` refait tout à chaque appel, par choix. La story 1.8 appellera ça pour chaque unité, à chaque déplacement simulé, sur des milliers de positions. À quel moment faut-il regarder ?
3. **`effectiveCoverage` ne fait qu'additionner une portée.** Les auras et les sorts doivent s'y brancher (ADR-15). Est-ce que la forme actuelle — une fonction qui prend `(unit, board)` — suffira, ou faudra-t-il qu'elle prenne aussi la liste des effets actifs ?
4. **Le bonus s'applique même à `nothing`** : une unité de forme `nothing` sur une colline a une portée effective plus grande et ne contrôle toujours rien. C'est cohérent mais inutile ; fallait-il court-circuiter ?
5. **Rien ne vérifie qu'un `rangeBonus` reste petit.** L'ADR-15 dit « petits (±1) et rares ». `range-up-9` est accepté. C'est une règle de conception des cartes, pas du moteur (ADR-04) — mais elle n'est écrite nulle part dans le code.
6. **Le test « deux appels sur deux plateaux différents »** prouve qu'aucun cache n'existe *aujourd'hui*. Il ne prouve pas qu'on ne pourra pas en ajouter un demain sans le voir.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- La story reste 🔨 **EN COURS** : aucune review n'a encore été faite.
- Hors périmètre comme prévu : le contrôle **par camp**, l'échec, les cases de fuite, l'acculé (1.8) · l'asymétrie héros / minion, qui est une règle de déplacement · la **forêt intouchable à distance** de l'ADR-15, qui est une propriété de la cible et change la forme du calcul · les **auras et les sorts** · **tuer**, qui n'est pas contrôler (PRD §6.2).


## Corrections après la review — 2026-09-10

Les quinze constats de [REVIEW-STORY-1.7.md](REVIEW-STORY-1.7.md) sont traités. Aucun n'est écarté.

| # | Constat | Correction |
|---|---|---|
| 1 🟠 | Trois messages documentés que le programme ne produit pas — dont deux **périmés par cette story même** : `control` manquait à la liste des affichages, et les deux mots de terrain au vocabulaire. Et mon compte rendu affirmait « toutes relancées, aucune sortie périmée » | Les **19 messages** sont **régénérés depuis le programme**, et le contrôle qui les vérifie existe maintenant. **C'est là mon erreur de méthode** : mon contrôle rejouait les *commandes* et comparait les *grilles*, jamais les **messages des tableaux**. Il compare les deux désormais |
| 2 🟠 | La section de référence de la notation **niait** le `/` que la section `control` documente 400 lignes plus bas | La section de référence gagne « Ce que l'unité atteint, après un `/` », avec son schéma, ses trois exemples et le renvoi vers les six formes. La phrase qui disait le contraire a disparu |
| 3 🟠 | **Le vrai défaut.** `parseCoverage` transtypait l'orientation sans la regarder : `/ray:4`, `/ray:4:up` et `/cross:1:n` traversaient la lecture, le rendu et le stockage, et n'échouaient qu'au premier `controlOf`. La story listait pourtant ce refus | La lecture valide l'orientation comme elle valide la forme et la portée, avec trois messages qui **nomment le texte lu** — c'est ce `in "…"` qui les distingue de ceux du moteur, qui regarde une valeur et ne peut pas savoir d'où elle vient. Quatre tests, **trois mutations rejouées : tuées**. Et l'écart est déclaré, ce qu'il n'était pas |
| 4 🟡 | « Les cinq mots » au-dessus d'un tableau qui en aligne sept | Sept, aux trois endroits |
| 5 🟡 | `rangeBonus: 0` était la seule case de fuite de l'aller-retour : `range-down-0` se réécrivait `range-up-0` | La lecture **refuse** un bonus nul — *une case qui ne donne rien ne le dit pas* — et le rendu l'**omet**, pour qu'un terrain construit en code avec 0 puisse toujours être relu. **Deux mutations : tuées** |
| 6 🟡 | Deux textes visibles que seule la doc tenait : la phrase du `×` nu et celle de la vue `control` | Les légendes sont épinglées **ligne entière**, plus par préfixe — un `toContain` laissait passer tout ajout en queue. **Deux mutations : tuées** |
| 7 🟡 | Un test rangé dans les refus de la notation éprouvait un message du moteur | Le bloc des refus de lecture liste ses huit messages et vérifie que chacun **cite le texte lu** ; celui du moteur ne garde que ce que lui seul peut voir |
| 8 🟡 | `it('shows the hill under the unit')` prouvait l'inverse de son nom | Renommé « hides the hill under the unit », et le test dit **où** la colline se lit : sur la ligne `position:` |
| 9 🟡 | Un commentaire énumérait les affichages qui marquent une case vide et avait manqué `control`, la vue de cette story | Corrigé : *les deux vues qui interrogent une portée* |
| 10 🟡 | Le glossaire portait deux fois `contrôle / contrôler`, dont un renvoi vers la section où il se trouvait | Doublon retiré |
| 11 🟡 | `'ray'` et `'cross'` recopiés en clair dans les tests · le paramètre `inside = written` non prouvé | Les valeurs s'importent. Deux tests éprouvent le paramètre, dont sa valeur par défaut. **Mutation : tuée** |
| 12 🟡 | La ventilation annoncée faisait **324** et non 326 : `grep` ne voit pas deux `it(` engendrés dans une boucle | **Comptés par vitest** (`--reporter=json`), et la règle est écrite dans `build-test-dev-commands.md` : *compter avec vitest, jamais avec `grep`* |
| 13 🟡 | L'ADR-15 nommait la fonction en français, `contrôleDe`, et ma story citait l'ADR en la corrigeant en silence | Les **4 occurrences** de l'ADR passent à `controlOf(unit, board)`, et la story dit qu'elle a retouché la citation |
| 14 🟡 | Quatre `as never` là où le fichier s'était donné un helper | Le helper partout |
| 15 🟡 | La story montrait toujours `range+1`, que le code refuse | Corrigée, avec la raison sur place |

### Les mutations rejouées

**Les quatre survivantes de la review sont mortes**, et quatre autres éprouvent les gardes ajoutées :

| Mutation | Verdict |
|---|---|
| l'orientation redevient transtypée sans contrôle · une orientation inconnue passe · une orientation sur une forme qui n'en veut pas passe | ✅ 3 tuées |
| un bonus nul redevient lisible · le rendu écrit un bonus nul | ✅ 2 tuées |
| le paramètre `inside` perd sa valeur par défaut | ✅ tuée |
| la phrase du `×` nu prend un suffixe · celle de la vue `control` est réduite | ✅ 2 tuées |

### Mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **333 tests** — board 56 · control 23 · coverage 47 · geometry 43 · **notation 59** · square-set 25 · square 14 · text 13 · dependencies 2 · **board-views 51** |
| `npm run coverage` | **100 %** — 528/528 · 253/253 · 120/120 · 476/476 |
| `npm run typecheck` · `typecheck:engine` | aucune erreur |
| Messages documentés | **19/19 exacts**, vérifiés en rejouant chaque commande |
| Mutations survivantes | **0** |

### Ce que cette review m'apprend

**Mon contrôle de documentation ne contrôlait qu'une moitié.** Il rejouait les commandes et comparait les **grilles** ; il ne regardait jamais les **messages** rangés dans des tableaux. D'où une affirmation — « aucune sortie périmée » — vraie pour ce qu'il mesurait et fausse pour le reste. Un contrôle qu'on écrit soi-même mérite qu'on se demande **ce qu'il ne regarde pas**.

**Et le constat 3 est le motif de la septième review de suite** : une promesse de la story que le code ne tient pas. Ici trois règles de validité sur quatre étaient différées au premier calcul, et une seule immédiate — sans que rien ne le dise. La forme du défaut change, la famille non.
