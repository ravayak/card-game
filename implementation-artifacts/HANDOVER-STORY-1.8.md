# Compte rendu de développement — STORY 1.8 : L'échec, les cases de fuite, l'acculé

*Rédigé le 2026-09-11, réécrit deux fois le même jour : après la première relecture, puis après la seconde.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-12 : deux relectures, leurs 25 défauts traités, accord de l'utilisateur donné

## En une phrase

Le moteur sait dire si un héros est menacé, où il peut encore aller, et s'il est enfermé sans être menacé — et les deux positions de référence du PRD répondent juste.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/check.ts` | `controlOfSide`, `isInCheck`, `escapesOf`, `isCornered` |
| `packages/engine/src/board/check.test.ts` | **35 tests** |
| `packages/engine/src/board/board.test.ts` | **+1 test** : le lien dont `escapesOf` dépend, écrit là où il doit tenir |
| `packages/engine/src/board/index.ts` | Réexporte les quatre |
| `scripts/board-views.ts` · `board-views.test.ts` | L'affichage `escapes`, qui dit aussi l'état du héros · **58 tests** |
| `scripts/documented-errors.test.ts` | **Nouveau** — compare le tableau des messages d'erreur de `Docs/commandes.md` au vrai programme, dans les deux sens · **28 tests** |
| `vitest.config.ts` | Ajoute le rapport par fichier, pour qu'un fichier sorti de la mesure se voie |
| `Docs/PRD.md` · `Docs/architecture.md` · `Docs/classes.md` · `Docs/commandes.md` | La règle des cases de fuite à **quatre** causes, l'ADR-15, le mur de force du Mage |

## Les mesures que j'annonce

**Prises en dernier, et comptées par vitest** — pas par `grep`, qui ne voit pas les tests engendrés dans une boucle.

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 12 fichiers, **404 tests**, tous passants, en **2,1 s** *(7,2 s avant que je regroupe les 21 vérifications de documentation dans un seul processus)* |
| `npm run coverage` | **100 %** — instructions 549/549 · branches 265/265 · fonctions 126/126 · lignes 496/496, sur **12 fichiers mesurés** |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| Décompte par fichier | board 57 · board-views 58 · **check 35** · control 23 · coverage 47 · dependencies 2 · **documented-errors 28** · geometry 43 · notation 59 · square 14 · square-set 25 · text 13 = **404** |

## Les quatre critères de fin de la story, rejoués un par un

C'est ce qui a manqué la première fois : j'avais corrigé le code sans revérifier que les critères de la story tenaient encore. Ils ne tenaient plus, et c'est la seconde relecture qui l'a vu.

| Le critère | Ce que j'ai cassé | Verdict |
|---|---|---|
| calculer les cases de fuite **sans retirer le héros** fait tomber la suite | `board.withoutUnit(hero.square)` → `board` | ✅ **2 rouges** |
| **oublier que les unités amies ferment les cases** fait tomber la suite | `blocksMovement(hero.side)` → `unitsOf(camp adverse)` | ✅ **5 rouges** |
| **traiter une case occupée par un ennemi comme une case de fuite** fait tomber la suite | `blocksMovement(hero.side)` → `unitsOf(son camp)` | ✅ **4 rouges** |
| **oublier le terrain qui barre la route** fait tomber la suite | `blocksMovement(hero.side)` → `occupied()` | ✅ **3 rouges** |

## Ce que j'ai vérifié moi-même, et comment

**Les deux positions de référence du PRD répondent juste**, et c'est la commande qui le montre :

```
escapes h5 "<le mat du §4.5>"    → he is in CHECK,      aucune case de fuite
escapes h5 "<l'acculé du §4.4>"  → he is CORNERED,      aucune case de fuite, pas d'échec
```

**Le piège de la story est traité et prouvé.** Calculer les cases de fuite sans retirer le héros du plateau fait tomber la suite. C'est la seule chose qui ferme h6 dans le mat du §4.5 : tant que le héros est là, il bloque le rayon qui le vise, et h6 paraît libre.

**J'ai cassé volontairement une ligne du code à la fois, puis relancé les tests, puis remis la ligne.** Le tableau ci-dessous en montre **vingt-deux qui rendent la suite rouge et un qui passe**. Les sept derniers — les six sur le vérificateur de documentation et celui sur `movementMasks` — ont été faits après la seconde relecture, en même temps que les quatre critères de fin rejoués plus haut. Les autres viennent des versions précédentes, et les deux relecteurs ont refait chacun.

| La ligne que j'ai cassée | Verdict |
|---|---|
| **les cases de fuite se calculent sans retirer le héros** *(le piège)* | ✅ rouge |
| **les cases de fuite ignorent le terrain qui barre la route** | ✅ rouge, 3 tests |
| **les unités amies ne ferment plus les cases** · **une case ennemie devient une case de fuite** | ✅ 5 et 4 rouges |
| **`movementMasks` ne part plus de `occupied()`** *(le lien dont `escapesOf` dépend)* | ✅ rouge, 10 tests |
| le contrôle ennemi ne ferme plus les cases | ✅ rouge |
| `controlOfSide` ne rend plus jamais rien | ✅ rouge, 20 tests |
| le contrôle d'un camp prend aussi celui d'en face · l'échec regarde le mauvais camp | ✅ 2 rouges |
| acculé ne vérifie plus l'absence d'échec · ni l'absence de case de fuite | ✅ 2 rouges |
| un héros venu d'un autre plateau passe | ✅ rouge |
| l'affichage lit le mauvais argument · confond échec et acculé | ✅ 2 rouges |
| la seconde moitié des messages `escapes` et `control` est vidée | ✅ 2 rouges |
| **une ligne du tableau des messages d'erreur est supprimée** *(deux lignes différentes essayées)* | ✅ 2 rouges |
| une ligne du tableau est falsifiée · un message change dans le programme | ✅ 2 rouges |
| **un refus court ajouté sans être documenté** · **un refus documenté en prose seulement** | ✅ 2 rouges |
| **l'échec se calcule en retirant le héros** | ⚪ **le programme ne peut pas faire la différence** |

**Le seul essai qui passe, et pourquoi aucun test ne peut l'attraper.** Retirer le héros avant de regarder **sa propre case** ne change jamais la réponse : il se tient au **bout** du rayon, pas au milieu, donc le retirer ne peut qu'allonger les rayons au-delà de lui, jamais les raccourcir avant lui. Les deux plateaux sont donc toujours d'accord sur sa case — et en désaccord sur ses cases de fuite, ce qui est tout l'intérêt de la distinction.

**Ce que le test de cette propriété prouve, exactement.** Il l'éprouve sur **huit positions, dont quatre où le héros est réellement atteint**, et **chaque ligne écrit noir sur blanc la réponse attendue** en plus de comparer les deux plateaux. Sans ces réponses écrites, une série de positions qui répondent toutes « non » serait d'accord avec elle-même même si le programme ne trouvait jamais rien — et c'est ce que ma première version faisait : cinq positions, dont **quatre comparaient « non » avec « non »**. Un neuvième test montre les deux plateaux **en désaccord** derrière le héros, pour que « ils sont toujours d'accord » ne se lise pas « le retirer ne change rien ».

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **`escapesOf` et `isInCheck` refusent un héros venu d'un autre plateau** | La story listait « une unité qui n'est pas sur le plateau qu'on interroge » dans les refus, sans le demander explicitement. C'est un vrai piège d'appel : une unité lue sur un plateau et interrogée sur un autre donnerait une réponse silencieusement fausse |
| **L'affichage dit l'état du héros dans sa question** | *« where can the hero on h5 flee to? (he is in CHECK) »*. La story ne demandait que les cases. Sans l'état, une grille vide ne dit pas si c'est un échec ou un acculé |
| **Le contrôle adverse des cases de fuite est calculé une fois, pas huit** | C'était dans les décisions de la story, pas dans les tests. Rien ne l'éprouve : c'est invisible du dehors |
| **`scripts/documented-errors.test.ts` et le réglage de `vitest.config.ts` n'étaient dans aucune story** | Ajoutés en corrigeant les relectures. Le tableau des messages d'erreur n'était vérifié par rien, et la couverture n'affichait aucun détail par fichier |
| **Le message de refus de `check.ts` nomme la case, pas son numéro** | Il disait *« nothing of that name is on 39 »*. Puisque je devais de toute façon le vérifier en entier, je l'ai rendu lisible : *« on h5 »* |

## Les 25 défauts des deux relectures, et ce que j'en ai fait

### Première relecture — 1 bloquant, 4 majeurs, 3 mineurs

| # | Ce qui a été trouvé | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | `escapesOf` annonçait comme cases de fuite des cases où le plateau refuse ensuite de poser le héros | **Corrigé**, puis re-corrigé *(voir 1 ci-dessous)*. Quatre tests, dont un qui repasse chaque case de fuite annoncée à `withUnit` |
| 2 🟠 | Le test de propriété comparait quatre fois « non » avec « non » | **Corrigé.** Huit positions, chacune avec sa réponse écrite, dont quatre « oui » |
| 3 🟠 | La moitié utile de deux messages d'erreur pouvait être vidée | **Corrigé** pour les deux nommés ; le même défaut existait dans `check.ts`, traité au n° 10 |
| 4 🟠 | Le refus d'un héros dont la case n'existe pas n'était testé par rien | **Corrigé.** Un test nomme les trois fonctions |
| 5-6 🟠🟡 | Mots interdits dans le compte rendu et la story | **Corrigé**, mais à moitié — voir le n° 6 ci-dessous |
| 7 🟡 | Deux messages d'erreur absents de la documentation | **Corrigé**, et un vérificateur écrit — lui-même défaillant, voir n° 3 et 4 |
| 8 🟡 | Trois mots français pour ce que le code appelle `control` | **Déclaré corrigé à tort** — voir le n° 5 ci-dessous |

### Seconde relecture — 1 bloquant, 7 majeurs, 9 mineurs

| # | Ce qui a été trouvé | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | Ma correction avait rendu `.minus(board.occupied())` **morte** : `blocksMovement(side)` part déjà de `occupied()`, donc deux critères de fin de la story ne protégeaient plus rien | **Corrigé à la racine.** La ligne morte est retirée, `check.ts` **explique** le lien, et `board.test.ts` porte un test nommé qui le tient. **Les quatre critères rejoués : rouges** (2, 5, 4 et 3 tests) |
| 2 🟠 | `Docs/commandes.md` énonçait encore la règle des cases de fuite à trois causes | **Corrigé** : un tableau à quatre causes, avec l'affichage qui montre chacune |
| 3 🟠 | « une ligne supprimée rend la suite rouge » était faux pour 12 lignes sur 21 — le garde-fou disait « au moins 20 » | **Corrigé** : le nombre de lignes est **écrit dans le test**. Deux suppressions différentes essayées : rouges |
| 4 🟠 | Le sens « rien ne manque » écartait 11 fragments sur 17 (seuil de 12 caractères), acceptait une documentation en prose, et ne couvrait qu'un fichier | **Corrigé** : plus de seuil — c'est **le plus long morceau fixe de chaque refus** qui est exigé, et il doit être dans une **ligne du tableau qu'on lance**, pas dans une phrase. Les deux essais sont rouges. La troisième limite *(le moteur et `show-board.ts`)* reste, et elle est **écrite dans `Docs/commandes.md`** au lieu d'être promise |
| 5 🟠 | « tenir / tenue » pour `control`, 14 fois | **Corrigé** : « contrôler » partout, dans la story 1.8 et `Docs/commandes.md`. `Docs/PRD.md` §4.5 disait « couverte », qui est un troisième mot : corrigé aussi |
| 6 🟠 | Les mots interdits n'étaient partis que des fichiers nommés par le premier relecteur | **Corrigé par une passe sur tout le dépôt**, y compris `.claude/rules/story-workflow.md`, d'où le mot « constat » venait. « masque » devient « jeu de cases » *(ou « question »)*, « vue » devient « affichage », « barillet », « catalogue », « aller-retour » et « épingler » disparaissent. **`STORY-1.4-plateau-et-masques.md` est renommé** `STORY-1.4-plateau-et-trois-questions.md`. Seul reste le « masque de 64 bits » de la story 1.2 : c'est une opération binaire, pas un jeu de cases |
| 7 🟠 | Le mur de force du Mage décrit de trois façons incompatibles | **Tranché par l'utilisateur le 2026-09-11 : il barre tout le monde.** `Docs/classes.md` était le seul à dire l'inverse, il est corrigé. Que le Mage traverse les siens est un **trait de classe**, pas une quatrième valeur de `blocksMovement` — c'est écrit dans l'ADR-15 |
| 8 🟠 | La suppression des cartes avait affaibli une condition d'`EPIC-01` | **Corrigé** : le blocage asymétrique est rendu à la liste, et « barre-t-elle le passage — **et à qui** » à la description du plateau |
| 9 🟡 | Trois « 32 cartes » restés faux dans `EPIC-03` | **Corrigé** : 29 cartes, et 59 au palier suivant |
| 10 🟡 | Le défaut n° 3 recopié dans `check.ts`, et un test qui passait par coïncidence de nom | **Corrigé** : les trois tests exigent le **message entier**, et l'unité d'essai s'appelle `scout`, donc le mot « hero » ne peut plus les sauver |
| 11 🟡 | Le test de `withUnit` avait une position qui ne rendait aucune case de fuite | **Corrigé** : quatre positions, **chacune avec le nombre de cases de fuite attendu écrit**, dont une avec une unité voisine **et** de la place. *(Le test m'a attrapé : j'avais écrit 1 là où il y en a 2 — une forteresse `blocks-lower` ne barre pas un héros du camp haut.)* |
| 12 🟡 | Les comptes rendus des stories précédentes parlent encore de la Herse et de la Barricade | **Écarté, et déclaré** — voir « ce qui n'a pas été fait » |
| 13 🟡 | « forteresse » et « sol muré » entrés sans passer par le glossaire, avec des synonymes | **Corrigé** : les deux sont au glossaire, avec l'avertissement qui bannit « citadelle », « tour » *(déjà pris par `turn`)*, « case pleine » et « terrain infranchissable ». « jeu de cases » y entre aussi |
| 14 🟡 | `npm test` passé de 1,9 s à 7,2 s à cause de 21 sous-processus | **Corrigé** : le vérificateur appelle `draw()` dans le processus courant. **2,1 s.** Le code de sortie réel reste prouvé par `board-views.test.ts`, qui lance la vraie commande |
| 15 🟡 | `npm run coverage` n'affiche aucun détail par fichier | **Corrigé** : `json-summary` est ajouté aux rapports, et `Docs/commandes.md` donne la commande qui liste les **douze** fichiers mesurés |
| 16 🟡 | `EPIC-01` citait `BARRICADE` et `PORTCULLIS`, qui n'existent plus | **Corrigé** : `WALLED` et `FORTRESS` |
| 17 🟡 | La story se déclarait DONE en invoquant la clôture automatique d'un rapport | **Corrigé** : elle est **rouverte** en 🔨 EN COURS, et c'est l'utilisateur qui la refermera |

## Ce sur quoi je demande au relecteur d'insister

1. **`escapesOf` ne pose plus qu'une soustraction de blocage**, `blocksMovement(hero.side)`, parce qu'elle contient déjà les unités. C'est plus court et plus juste, mais c'est un **lien implicite entre deux fichiers**. J'ai écrit le commentaire dans `check.ts` et le test dans `board.test.ts`. Est-ce que ça suffit, ou faut-il que `Board` expose la garantie autrement ?
2. **`controlOfSide` parcourt toutes les unités à chaque appel**, et `escapesOf` l'appelle une fois. À l'Epic 2, chercher un mat voudra dire essayer un par un tous les coups possibles. Je n'ai **rien mesuré**.
3. **Le vérificateur de documentation ne couvre que `scripts/board-views.ts`** dans le sens « rien ne manque ». Les refus du moteur et de `scripts/show-board.ts` ne sont vérifiés que dans l'autre sens. C'est écrit dans `Docs/commandes.md`, mais c'est un trou réel.
4. **Rien ne teste que le contrôle adverse est calculé une seule fois pour les huit voisines.** Décision de la story, invisible du dehors, donc non prouvée.
5. **`isCornered` appelle `escapesOf` puis `isInCheck`**, donc calcule le contrôle adverse deux fois, sur deux plateaux différents. Correct, et du travail en double.
6. **L'affichage `escapes` ne montre pas pourquoi une case est fermée** — une grille vide ne distingue pas les quatre causes. La 1.9 en aura peut-être besoin.
7. **Les grilles de `Docs/commandes.md` restent vérifiées à la main.** Plusieurs sont volontairement abrégées ou montrent deux commandes côte à côte, donc elles ne sont pas comparables telles quelles. Elles peuvent encore vieillir sans bruit.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- **La story ne se referme pas d'elle-même.** Elle est en 🔨 EN COURS, et c'est l'utilisateur qui décide.
- **Les comptes rendus et les rapports de relecture des stories 1.4 à 1.7 n'ont pas été réécrits pour la suppression de la Barricade et de la Herse.** Ce sont des relevés **datés** de ce qui a été mesuré ce jour-là ; les réécrire les rendrait faux. Les stories, les epics, le PRD, l'architecture et `Docs/commandes.md`, eux, sont à jour.

  > **Amendement du 2026-09-12.** Ces mêmes fichiers **ont** été touchés depuis, par une correction de vocabulaire : « fuite » tout court y est devenu « case de fuite », partout. Ce n'est pas un retour sur ce qui précède — aucun verdict, aucune gravité, aucun chiffre n'a bougé, et le relecteur l'a vérifié en réduisant les deux mots à un seul : les versions avant et après sont alors identiques caractère pour caractère. Mais la phrase ci-dessus disait « n'ont pas été réécrits », et ce n'est plus vrai à la lettre.
- Hors périmètre comme prévu : **le mat**, qui demande d'essayer un par un tous les coups du défenseur, donc le tour (Epic 2) et les cartes (Epic 3) · les **deux moments** du §4.3 · la **capture** · le **trait du Guerrier**, qui peut terminer son déplacement sur une case contrôlée · les **pouvoirs réactifs** · la **pièce défendue**, qui portera sur la capture.
