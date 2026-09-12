# Compte rendu de développement — STORY 1.6 : Les formes de portée et l'orientation

*Rédigé le 2026-09-10 par l'agent de développement.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — 2026-09-10

Review close, ses treize constats traités. État final : **286 tests**, couverture **100 %** (479/479 · 199/199 · 115/115 · 428/428), les deux vérifications de types vertes, **zéro mutation survivante**.

## En une phrase

Une unité posée quelque part, avec une forme, une portée et une orientation, sait dire quelles cases elle couvre — et l'angle mort, qui distribue les rôles de toutes les cartes, sort de la géométrie sans qu'aucune règle ne l'écrive.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/coverage.ts` | Les six formes comme jeux de directions · `coveredFrom` · `needsFacing` |
| `packages/engine/src/board/coverage.test.ts` | **45 tests** |
| `packages/engine/src/board/index.ts` | Réexporte les formes, le type `Coverage` et les deux fonctions |
| `scripts/board-views.ts` · `board-views.test.ts` | La vue `coverage` et sa notation `forme:portée[:orientation]` · **44 tests** *(30 avant)* |
| `Docs/PRD.md` | **§4.2** — le héros est retiré du plateau quand on calcule ses cases de fuite · **§4.5 et §11** — l'archer passe en h2 |
| `Docs/commandes.md` · `.claude/rules/*` | La vue, le tableau des six formes, quatre messages d'erreur · quatre entrées de glossaire |

## Les mesures que j'annonce

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 9 fichiers, **286 tests**, tous passants *(le premier jet annonçait 276 : chiffres figés avant le dernier lot, voir le constat 5)* |
| `npm run coverage` | **100 %** — instructions **479/479** · branches **199/199** · fonctions 115/115 · lignes **428/428** |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| Décompte des tests | `grep -c "^\s*it("` : 56 · **45** · 43 · 42 · 25 · 14 · 13 · 2 · **44** = **286** |
| Aucun nom de carte dans le moteur | contrôle mécanique de l'epic relancé : **aucun**, commentaires exclus |

## Ce que j'ai vérifié moi-même, et comment

**Le piège de la story est traité et prouvé.** Faire lire `blocksMovement` au rayon au lieu de `blocksSight` **fait tomber la suite** — et lui faire lire `occupied` aussi. Ce sont deux façons de se tromper de masque, et les deux meurent.

**Les six colonnes « contrôle » du catalogue tombent juste.** C'est le contrôle qui m'a convaincu que la forme est bien un paquet de rayons :

| Forme | Rayons × portée | Ce que la carte annonce | Vérifié |
|---|---|---|---|
| rayon droit | 1 × 4 | 4 | ✅ |
| 2 diagonales avant | 2 × 3 | 6 | ✅ |
| cône | 3 × 2 | 6 | ✅ |
| croix courte | 4 × 2 | 8 | ✅ |
| mêlée orthogonale | 4 × 1 | 4 | ✅ |
| mêlée large | 8 × 1 | 8 | ✅ |

Et deux recoupements avec la story 1.3, par un chemin de code différent — les tables précalculées d'un côté, la marche le long des rayons de l'autre : **la croix à portée 1 est exactement `orthogonalNeighbors`**, **l'étoile à portée 1 exactement `neighbors`**.

**Neuf positions, pas une.** Un premier jet ne testait que le mat de référence, ce qui était insuffisant. Le fichier porte maintenant :

| Position | Ce qu'elle éprouve |
|---|---|
| Le mat du **§4.5** | les cinq cases de fuite fermées, aucune unité adjacente au héros |
| **L'archer une case plus bas** | h6 reste ouverte — le déplacement était nécessaire, pas cosmétique |
| Le héros au **centre** | les mêmes deux unités ne ferment que 4 cases de fuite sur 8 : **e3, e4, e5 restent ouvertes** |
| Le héros au **coin** | trois cases de fuite au lieu de cinq, fermées par les mêmes deux unités |
| L'évasion du **voleur, §5.2** | h6 est *occupée* par son propre garde mais **pas couverte** — il échange avec lui. Il faut une unité de plus, en g7 |
| Un **mur posé par l'attaquant lui-même** | son propre rayon s'arrête dessus : h4, h5, h6 ne sont plus tenues |
| Une **herse** sur la ligne de tir | le rayon passe : les quatre cases tombent |
| Un tireur **pivoté du mauvais côté** | h4 et h6 rouvertes, sans que rien n'ait bougé |
| **Fermée sans être couverte** | c4 n'est pas couverte — une unité ne couvre jamais sa propre case — et elle est fermée quand même, parce que quelqu'un s'y tient |

Cette dernière est celle qui m'a appris quelque chose : **fermée et couverte sont deux questions différentes**, et deux de mes attentes étaient fausses au premier lancement pour cette raison. C'est précisément ce que la story 1.7 devra réunir.

**Et le périmètre de la 1.9 est borné dans l'epic** : pour chaque mat, **la même position à une case près qui n'en est pas un**. Un test qui ne montre que des mats ne prouve pas qu'on sait les distinguer.

**Vingt-trois mutations appliquées puis restaurées.**

| Mutation | Verdict |
|---|---|
| **le rayon lit `blocksMovement`** *(le piège)* · lit `occupied` | ✅ 2 tuées |
| la case qui arrête n'est plus incluse · le rayon ne s'arrête plus | ✅ 2 tuées |
| la portée compte une case de trop · la case de départ est incluse | ✅ 2 tuées |
| le cône perd un rayon · les diagonales deviennent orthogonales · la croix devient les diagonales · l'étoile perd une direction · `nothing` couvre l'orientation | ✅ 5 tuées |
| l'orientation est ignorée · une forme directionnelle prend le nord par défaut · une croix accepte une orientation | ✅ 3 tuées |
| une portée négative passe · une portée décimale passe | ✅ 2 tuées |
| la vue lit ses arguments dans le désordre · la vue accepte une orientation inconnue | ✅ 2 tuées |
| une forme perd sa symétrie *(le cône penche à droite)* | ✅ tuée |

**Deux survivantes au premier passage, et les deux disaient quelque chose.**

1. **Inverser le sens du cran** (`start - turn` au lieu de `start + turn`) ne changeait rien. Ce n'est pas un trou de test : **les six formes sont symétriques autour de leur orientation**, donc le sens est réellement inobservable. C'est une **mutation équivalente**, et aucun test ne peut la tuer. J'ai épinglé la propriété qui la rend équivalente — un test vérifie que chaque forme directionnelle est son propre miroir — de sorte que **le jour où une forme asymétrique sera ajoutée, ce test tombera** et le sens devra être tranché à ce moment-là. La mutation « le cône penche à droite » le prouve : elle est tuée.
2. **Le contrôle d'orientation de la vue faisait double emploi** avec celui du moteur, au message près. Je l'ai **retiré** plutôt que de le tester : deux copies d'une règle, c'en est une de trop. La mutation correspondante meurt maintenant grâce au moteur.

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **La vue prend la portée en un seul argument**, `ray:4:n` | Une vue déclare un nombre d'arguments fixe, et l'orientation est facultative. Un argument compact règle les deux, et il reprend le `:` de la notation de la 1.5 |
| **`coveredFrom`, pas `coverage`, pour la fonction** | Le type s'appelle `Coverage` — deux choses du même nom dans le même fichier se lisent mal |
| **La vue ne vérifie pas l'orientation**, contrairement à la forme et à la portée | Conséquence de la mutation survivante n°2. C'est une asymétrie assumée : le moteur refuse déjà, avec le même message |
| **Le PRD a été corrigé, pas seulement lu** | §4.2 gagne une règle, §4.5 et §11 changent une case. La story annonçait l'arbitrage ; je note ici que le document a bougé |
| **`Docs/commandes.md` est réécrit, pas complété** | La story n'en demandait qu'une ligne. Rien n'expliquait `n`, `upper`, `lower`, ni ce que valait l'identifiant `archer` : la doc était inutilisable pour qui n'avait pas écrit le code. Elle porte maintenant une table des matières et une section « Écrire une position » qui décortique chaque morceau |
| **`Docs/pool-gris.md` devient `Docs/cartes-communes.md`** | « pool » est de l'anglais dans un nom de fichier français, et le nom ne disait pas ce que le fichier contient |
| **Neuf positions au lieu d'une** | Le premier jet en testait une seule, ce qui ne prouvait rien sur la capacité à distinguer un mat d'un presque-mat |

## Ce sur quoi je demande au relecteur d'insister

1. **La mutation équivalente.** J'affirme qu'aucun test ne peut tuer l'inversion du cran, parce que les six formes sont symétriques. **Si c'est faux, c'est un trou, pas une équivalence** — et c'est la première chose à éprouver.
2. **`cross` et `star` refusent une orientation, et je n'en suis pas certain.** Une croix lue depuis le nord donne les quatre orthogonales ; lue depuis le nord-est, les quatre diagonales. J'ai choisi de **refuser** plutôt que d'ignorer, mais on pourrait vouloir un Bastion orienté en diagonale un jour, et ce serait alors une forme à part.
3. **Rien n'est précalculé, et je n'ai rien mesuré.** Chaque appel parcourt au plus 8 rayons × la portée. La recherche de mat (1.8) appellera ça des milliers de fois. Est-ce que ça tiendra, ou faut-il une table par (case, forme, portée, orientation) sur plateau vide, intersectée ensuite avec les obstacles ?
4. **La portée maximale de 4 n'est pas dans le moteur**, et c'est volontaire (ADR-04 : tous les nombres injectés). `coveredFrom` accepte une portée de 99. Rien ne rappelle la règle du PRD à ce niveau — est-ce le bon endroit pour ne pas la rappeler ?
5. **`needsFacing` est une donnée du tableau, pas un calcul.** J'aurais pu la dériver — une forme lit son orientation si son jeu de directions change par rotation — mais la croix change par rotation de 45° et pas de 90°, donc la dérivation aurait été fausse ou compliquée. Déclarer est-il le bon choix ?
6. **Le test « les huit orientations donnent huit ensembles différents » compare des chaînes**, pas des ensembles. C'est commode et ça marche, mais ce n'est pas ce qu'on croit lire.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- La story reste 🔨 **EN COURS** : aucune review n'a encore été faite.
- Hors périmètre comme prévu : le **contrôle** (1.7) — ici on dit quelles cases sont couvertes, pas ce que ça interdit à qui, ni ce que le terrain ajoute à l'occupant · l'échec et les cases de fuite (1.8) · le saut de cavalier, qui ignore les obstacles et sert à se déplacer (2.3) · le coût du pivot, qui est une activation (Epic 2).


## Corrections après la review — 2026-09-10

Les treize constats de [REVIEW-STORY-1.6.md](REVIEW-STORY-1.6.md) sont traités. Aucun n'est écarté.

| # | Constat | Correction |
|---|---|---|
| 1 🟠 | Le compte rendu affirmait qu'un test « tombera le jour où une forme asymétrique sera ajoutée ». **Faux** : le test énumérait `[RAY, FORWARD_DIAGONALS, CONE]` à la main. Le relecteur a ajouté une forme asymétrique, la suite est restée verte | Les trois tests concernés **dérivent** désormais leur liste de `SHAPES.filter(needsFacing)`. Un test de plus épingle que la coupe est **exhaustive** — aucune forme ne peut passer entre les deux moitiés. **Mutation rejouée en ajoutant vraiment une forme asymétrique à `SHAPES` : tuée** |
| 2 🟠 | `refuses a square that is not one` passait même sans `assertSquare(from)` : `geometry.step()` jetait le même message. Et avec `nothing` ou une portée 0, aucun pas n'étant fait, une case hors plateau **passait silencieusement** | Le test éprouve maintenant `nothing`, la portée 0, **et les six formes**, cas où le garde est le seul à pouvoir refuser. Un commentaire dans `coverage.ts` dit pourquoi il est là. **Mutation rejouée — le garde ne s'applique plus qu'au-delà de la portée 0 : tuée** |
| 3 🟠 | Cinq blocs de `commandes.md` dessinaient `×` là où le programme écrit `U`/`T`/`t`, et le tableau des symboles **omettait `U` et `T`** | Les neuf sorties sont **régénérées depuis la commande réelle**. Le tableau porte les sept symboles, avec la règle « majuscule = oui, minuscule = non ». Les phrases qui commentaient les grilles sont réécrites — « trois croix » devient « trois `U` », « `×` cette fois » devient « `T` cette fois » |
| 4 🟠 | Les trois phrases « oui » des masques (`a ray stops here`…) étaient **inatteignables** : ces affichages ne marquent jamais une case vide, et la phrase ne sortait que sur `×`. L'une était publiée dans la doc comme sortie réelle | La phrase de l'affichage est maintenant **portée par tous les symboles « oui »**, `U` et `T` compris : `U yes — a ray stops here, and a unit is here`. Trois tests l'épinglent pour les trois masques. La couverture était à 100 % sur une ligne dont le texte ne sortait jamais — **la preuve que couvert ne veut pas dire atteignable** |
| 5 🟠 | Aucune mesure du compte rendu n'était reproductible : 276 vs 282 tests, 456/185/407 vs 479/199/429 | Corrigées à la source, avec la raison. **C'est la troisième story de suite** — donc je change la méthode, pas le chiffre : les mesures du compte rendu se prennent **en dernier**, après la dernière modification, et jamais avant |
| 6 🟠 | Le contrôle `unknown shape` de la vue était une **copie morte** de celui du moteur : supprimé, la suite restait verte, y compris le test censé l'éprouver | Retiré, avec le commentaire qui dit pourquoi — même règle que pour l'orientation en 1.5. **Mutation rejouée en retirant le contrôle du moteur : tuée**, ce qui prouve que c'est bien lui qui tient |
| 7 🟡 | La doc annonçait 16 cases pour `cross:4` et 32 pour `star:4` — **impossibles** sur 8 colonnes | Remplacés par les **vrais maxima mesurés sur les 64 cases** : 14 et 27, avec la phrase qui explique que le bord découpe toujours |
| 8 🟡 | La story demandait un test devenu impossible : « croix et étoile ignorent l'orientation » alors que le code la **refuse** | La ligne est corrigée, avec la note de ce qui s'est passé |
| 9 🟡 | Deux blocs de commentaires empilés, restes de remaniement · ordre des imports cassé | Les orphelins sont retirés, les vingt imports triés |
| 10 🟡 | Intervertir unité et terrain dans le choix du symbole laissait la suite verte | Un test fixe la priorité sur `c3:cost-2 c3:wader@lower` : c'est l'unité qui s'affiche. **Mutation rejouée : tuée** |
| 11 🟡 | `rulesOf` testait `=== undefined`, donc `shape: 'toString'` renvoyait une fonction et jetait un `TypeError` illisible | La question se pose à la **liste**, pas à la table : `SHAPES.includes(shape)`. Un test éprouve `toString`, `constructor`, `hasOwnProperty` et `__proto__`. **Mutation rejouée : tuée** |
| 12 🟡 | La doc disait que vitest ne trouve que `packages/` — 44 des 286 tests étaient invisibles pour qui lisait cette phrase | `scripts/**/*.test.ts` ajouté |
| 13 🟡 | Le terme « pool gris » survivait dans 9 fichiers après le renommage | **Un seul nom : les « cartes communes », `generic`.** Sweep sur les 8 fichiers vivants, et le glossaire dit désormais que « set commun » et « pool gris » sont deux noms essayés puis abandonnés |

### Les mutations rejouées

Les cinq survivantes de la review sont traitées : **quatre sont tuées**, la cinquième est **réellement équivalente**.

| Mutation | Verdict |
|---|---|
| une forme asymétrique entre dans `SHAPES` | ✅ tuée |
| le garde de case ne s'applique plus à portée 0 | ✅ tuée |
| le moteur cesse de refuser une forme inconnue | ✅ tuée |
| le terrain passe avant l'unité au dessin | ✅ tuée |
| la table est interrogée par clé plutôt que par la liste | ✅ tuée |
| `facing: undefined` traité comme la clé absente | ⚪ **équivalente** — les deux sont indiscernables en JavaScript, aucun test ne peut les séparer |

### Mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **286 tests** — board 56 · **coverage 45** · geometry 43 · notation 42 · square-set 25 · square 14 · text 13 · dependencies 2 · **board-views 44** |
| `npm run coverage` | **100 %** — 479/479 · 199/199 · 115/115 · 428/428 |
| `npm run typecheck` · `typecheck:engine` | aucune erreur |
| Mutations survivantes | **0**, hors une équivalente déclarée |

### Ce que cette review m'apprend

**Un test qui énumère à la main ne protège que ce qu'on a pensé à y écrire.** Le constat 1 est exactement ça : j'avais écrit un test *pour* le jour où une forme asymétrique arriverait, et il ne l'aurait pas vue. Trois autres tests du même fichier avaient le même défaut. **Quand une liste existe dans le code, le test la dérive.**

**Et j'ai encore affirmé plus que je n'avais prouvé** — quatre reviews de suite. Cette fois sous trois formes : une garantie fausse *(constat 1)*, un garde que le test ne tient pas *(constat 2)*, et des mesures prises trop tôt *(constat 5)*. La correction du constat 5 n'est pas le chiffre, c'est **l'ordre** : le compte rendu se mesure en dernier.

**Le constat 4 est le plus instructif sur la couverture.** Trois phrases de légende étaient inatteignables, et la couverture affichait 100 % — parce que la *ligne* était exécutée par un autre affichage. **Couvert ne veut pas dire atteignable**, et aucune mesure ne le dira à ma place.
