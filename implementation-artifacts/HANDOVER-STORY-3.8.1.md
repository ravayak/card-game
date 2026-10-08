# Compte rendu — STORY 3.8.1 · La table de jeu

## Statut : ✅ **DONE** — le 2026-10-04, relecture close et tous ses défauts traités

## En une phrase

`npm run match` garde une partie entre deux appels : on pose un plateau, on donne une pioche à chaque camp, et on joue **coup par coup, des deux camps**. Le mat se rejoue à la main, ce qui était impossible avant.

## Les mesures

Prises en dernier, après la dernière modification.

| Commande | Résultat |
|---|---|
| `npm test` | **1264 tests, 36 fichiers**, tous verts *(1239 avant la story)* |
| `npm run coverage` | **100 %** — 2413/2413 instructions · 1628/1628 branches · 371/371 fonctions · 2081/2081 lignes |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **code 0** |

Comptés avec `npx vitest run --reporter=json`, jamais avec `grep`.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `scripts/actions.ts` **(neuf)** | **la lecture d'action, partagée** : `actionOf`, `paid`, `sideOf`, `squareOf`, `directionOf`. Extraite de `board-views.ts`, qui l'importe maintenant |
| `scripts/match-table.ts` **(neuf)** | tout ce que la commande calcule : les cartes de la simulation, la table, le rejeu, le dessin du plateau, `where`, et les six verbes |
| `scripts/match.ts` **(neuf)** | le point d'entrée : il lit `process.argv`, il écrit le fichier, il imprime, il rend un code de sortie. Rien d'autre |
| `scripts/match-table.test.ts` **(neuf)** | **36 tests** |
| `simulation/cards.json` **(neuf)** | les 28 identifiants en jeu aujourd'hui — tenu à jour à la main |
| `scripts/board-views.ts` | ses cinq fonctions de lecture d'action sont parties dans `actions.ts` |
| `package.json` · `vitest.config.ts` · `.gitignore` | le script `match`, l'exclusion du point d'entrée, `parties/` ignoré |
| `Docs/commandes.md` · `.claude/rules/build-test-dev-commands.md` | la commande documentée de bout en bout, la partie du mat comprise |

## Les écarts par rapport à la story

1. **Il n'y a plus de verbe pour la main**, et c'est le changement le plus important. La story en proposait un, à côté de la pioche. Tu as demandé ce que ça voulait dire, et la réponse était qu'il ne voulait rien dire : **la main vient de la pioche**. Une seule liste, dont les quatre premières cartes sont distribuées en main — comme l'installation d'une vraie partie.

2. **La table n'écrit pas la partie, elle écrit son histoire** — et la partie est **rejouée** à chaque appel depuis la mise en place et les lignes tapées. Deux raisons :

   - **tu l'as demandé** : une partie doit se rejouer plus tard même si la liste des cartes a changé. Le fichier porte donc les **définitions complètes** des cartes employées, figées à `start` ;
   - **rien d'un `Match` ne part en JSON.** Un plateau est une classe avec ses propres tables ; l'écrire et le relire serait une seconde vérité sur une position, ce que le premier piège de la story nomme. Il n'y a plus d'aller-retour à prouver, parce qu'il n'y en a plus.

3. **Un coup refusé est gardé dans le fichier.** L'historique est ce qu'on a tapé, pas ce qui a marché, et il se rejoue à l'identique — le refus est refusé de nouveau.

4. **Le fichier des cartes vit dans `simulation/`**, pas dans `packages/cards/`, parce que tu l'as tranché : il n'a rien à voir avec les cartes du jeu en ligne, qui iront en base à l'Epic 5.

5. **`where` a gagné un garde-fou que la story ne prévoyait pas.** Demander *« où pour le choix 2 »* avant d'avoir nommé le choix 1 **cassait la commande** : `squaresFor` arrête le moteur sur `a choice counts from choice 0, which has not been made`. Trouvé en écrivant le test. La commande rend la question au lieu de casser : `name choice 1 first: where force-wall <square>`.

6. **La lecture d'action a dû être extraite avant tout le reste.** La story l'exige — *« une seule lecture d'action, partagée »* — et elle était privée dans `board-views.ts`. C'est donc un remaniement de 109 tests existants, fait d'abord, et ils sont restés verts.

7. **L'identifiant d'une partie est la date et l'heure, toujours.** La story parlait de `start <nom>` pour en choisir un ; avec le camp qui ouvre déjà facultatif, un troisième argument positionnel devenait ambigu. Le fichier se renomme à la main.

## Ce que j'ai vérifié moi-même, et comment

- **J'ai rejoué le mat à la main**, les six appels, et lu la sortie du dernier :

  ```
  upper turns rook to face w
  upper spends 1 activation — 0 left
  upper ended their turn
  lower is checkmated — in check, nowhere to go
  over — upper wins by checkmate
  ```

- **J'ai joué une carte pour de vrai** : deux tours pour avoir deux cristaux blancs, puis `playCard:snare:b2` — la carte sort de la main, les deux cristaux sont payés, l'objet est posé, et la position imprimée après porte `b2:killer@lower`.
- **J'ai lu la sortie de `where`** sur quatre cartes de forme différente, et corrigé deux fois sa phrase : elle disait `square and empty, homeZone, hidesNothing`, elle dit maintenant `a square — empty, in your own camp, hiding no object`.
- **Sept mutations, sept tuées**, par copie de fichier :

  | La mutation | Tests rouges |
  |---|---|
  | la main n'est plus distribuée depuis la pioche | **2** |
  | la table n'écrit plus ses cartes | **13** |
  | la mise en place ne se fige plus au premier coup | **1** |
  | une carte hors simulation est acceptée | **1** |
  | `where` n'est plus lu avec les clics déjà faits | **2** |
  | la légende ne nomme plus la carte d'une pièce | **2** |
  | les lignes tapées ne sont plus gardées | **7** |

## Ce sur quoi je demande au relecteur d'insister

1. **Le remaniement de `actions.ts` est la partie risquée**, pas la commande neuve. J'ai déplacé cinq fonctions et renommé trois d'entre elles — `side` → `sideOf`, `square` → `squareOf`, `direction` → `directionOf` — à travers un fichier de 1000 lignes, par substitution. Les 109 tests de `board-views` passent, mais c'est le genre de changement où une substitution attrape un mot de trop.

2. **La table se rejoue entièrement à chaque appel.** C'est ce qui rend l'historique honnête, et ça veut dire qu'une partie de cent coups rejoue cent coups pour en ajouter un. C'est instantané aujourd'hui ; je ne sais pas à quelle longueur ça se verra.

3. **`now` est l'identifiant de la table, et il vient de l'horloge.** Le point d'entrée le fabrique et le passe ; les tests en donnent un fixe. Deux `start` dans la même milliseconde écriraient le même fichier — je n'ai pas gardé ça.

4. **La table la plus récemment touchée est celle sur laquelle les coups tombent**, lue sur la date de modification du fichier. C'est pratique et c'est implicite : rien dans la ligne ne dit sur quelle partie on joue.

5. **Le dessin choisit une lettre par pièce**, d'abord dans les lettres de son identifiant, puis dans l'alphabet. Au-delà de vingt-six pièces d'un même camp il imprime `?`. C'est testé, mais c'est un affichage que je n'ai lu que sur de petits plateaux.

6. **`drawTable` lit le plateau en vigueur** *(`boardInForce`)*, donc ce qu'il montre est ce qui **s'applique**, modificateurs compris — alors que la ligne `position:` écrit le plateau **imprimé**. Les deux peuvent donc différer sous un modificateur, et c'est voulu. À confirmer que c'est le bon choix.

## Ce qui n'est pas dedans

- **Revenir en arrière.** Tranché le 2026-10-02 : non. Si on se trompe, on relance.
- **Choisir la partie sur laquelle on joue.** C'est toujours la dernière touchée.
- **Une interface.** C'est du terminal — l'écran de jeu est l'Epic 4.
- **Le terrain du plateau** *(story 3.9)* et **le déclencheur** *(story 3.10)*.

---

## Les corrections de la relecture — le 2026-10-04

Deux bloquants, sept majeurs, neuf mineurs, **plus les deux mineurs de la review 3.8 restés ouverts**. Tous traités. Les mesures après : **1311 tests**, 100 %, deux `typecheck` à 0, `check-cards` à 0.

### Les deux bloquants

| Le défaut | Ce qui a été fait |
|---|---|
| 🔴 **Le test qui garde `Docs/commandes.md` honnête avait perdu onze de ses vingt vérifications** | Il lisait **un** fichier ; il en lit **trois** — `board-views.ts`, `actions.ts`, `saved-match.ts` —, et la liste porte écrit pourquoi elle est une liste. Les **onze refus de la table de jeu** sont documentés, dans leur propre tableau, et **lancés** par le test contre trois états de partie. Trois refus parlent d'un fichier et non d'une ligne : ils ont un second tableau, vérifié contre les sources mais pas lancé. **Prouvé par mutation** : un refus neuf non documenté dans chacun des trois fichiers fait rougir le test |
| 🔴 **Le point d'entrée portait de la logique** | `newest()` est parti dans le fichier mesuré, sous le nom `newestOf`, et **il n'a plus besoin de l'horloge** : le nom d'une partie est le moment où elle a commencé, donc le nom le plus grand est la partie la plus récente. Plus de boucle, plus de comparaison de dates, plus d'erreur avalée. **Un fichier abîmé arrête la commande en le nommant** au lieu de retomber en silence sur une partie plus ancienne |

### Les sept majeurs

| Le défaut | Ce qui a été fait |
|---|---|
| Le bloc de sortie principal ne pouvait pas sortir de la commande montrée | **Les trois illustrations du document et les trois de la story sont recopiées du terminal**, commandes comprises |
| Retirer une ligne de `simulation/cards.json` rendait `npm test` rouge | Le test qui en faisait le **miroir** des kits est retiré — c'était une erreur, le fichier est une **sélection libre**. Le test qui le remplace **retire une ligne** et vérifie que rien ne casse |
| Le dessin n'était retenu que par sa légende : sept mutations survivantes | **Un bloc de tests qui lit la grille**, case par case, à travers une aide `letterAt`. Les cinq mutations que la relecture avait fait survivre tombent, dont *« un objet écrase la lettre de la pièce qui se tient dessus »* |
| Deux commentaires orphelins | Retirés. Et le commentaire du `Terrain` *(mineur 10 de la review 3.8, resté ouvert)* est remis au-dessus de ce qu'il documente |
| `squareOf` était deux fonctions différentes, dont un export public du moteur | La mienne s'appelle `squareNamed` |
| Le dossier `parties/`, en français, et trois noms pour une chose | **Un seul mot, en anglais** : `matches/`, `SavedMatch`, `saved-match.ts` |
| Le test « une partie finie » n'était pas écrit | Il l'est : après un `resign`, un coup de plus dit `the match is over`, ne change rien, et **la ligne est quand même gardée** |

### Les neuf mineurs

Les exports que personne n'importait retirés · **cinq verbes et non six**, dans la règle et le document · le garde-fou de `where` compare maintenant **les deux bornes** *(`Math.min(at, chosen.length)`)*, le numéro du choix comme le nombre de clics · les illustrations de la story recopiées · `simulation/` et `matches/` entrés dans la règle du dépôt · **l'issue n'est plus imprimée deux fois** — le dessin dit seulement `the match is over` · `0 activation(s) left` devient `no activation left`, `one activation left`, `2 activations left` · **les cinq verbes passent par le point d'entrée**, et un fichier abîmé y est joué aussi.

### Les deux mineurs de la review 3.8, restés ouverts

- **Le commentaire du `Terrain`** est remis au-dessus du type qu'il documente.
- **Le compte des phrases que le moteur peut casser disait neuf ; il en vaut onze.** Mesuré : `REACHABLE` en porte neuf, `NOT_CAUGHT` en porte deux. Corrigé dans `problems.ts`, dans le glossaire, et dans l'en-tête de `caught-first.test.ts` — qui disait aussi ne lire qu'`un` fichier alors qu'il en lit trois. Le glossaire porte désormais **« le compte se relit à chaque story »**, pour que ce ne soit plus un chiffre qu'on recopie.

### Les quatre décisions de jeu, tranchées

| | |
|---|---|
| **Le type du commit** | `feat(scripts)` **sans bump**. Le cas particulier de `version-bump.md` l'emporte : une commande de développement ne change pas ce que voit le joueur. **Et la règle le dit maintenant** — `scripts/` et `simulation/` sont entrés dans sa liste, avec *« même si c'est un `feat:` »*, pour que les deux lectures ne se contredisent plus |
| **`parties/`** | Renommé `matches/`, et un seul mot pour la chose |
| **`simulation/cards.json`** | Une **sélection libre**. Le test-miroir est retiré |
| **Le doute n° 6** | **On garde les deux, et on les nomme** : le dessin montre ce qui s'applique, la ligne `to start again from here:` est ce qu'on recolle dans `start` |

### Les mutations rejouées

| La mutation | Tests rouges |
|---|---|
| un refus neuf non documenté dans `board-views.ts` | **1** |
| un refus neuf non documenté dans `actions.ts` | **1** *(zéro avant la correction)* |
| un refus neuf non documenté dans `saved-match.ts` | **1** *(zéro avant)* |
| le signe d'un objet devient `!` | **1** *(zéro avant)* |
| une case vide devient `_` | **1** *(zéro avant)* |
| un objet écrase la lettre de la pièce | **1** *(zéro avant)* |
| les deux camps ont la même casse | **1** *(zéro avant)* |
| la grille n'est plus dessinée | **6** |
