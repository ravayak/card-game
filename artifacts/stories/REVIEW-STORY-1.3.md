# Review — STORY 1.3 : Les tables précalculées : voisines, rayons, entre-deux

*Relu le 2026-09-09.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-09-09

Le majeur et les onze mineurs sont corrigés. La story dit désormais lesquelles de ses fonctions sont des tables et lesquelles calculent, **et un test l'épingle** ; les gardes sont éprouvées dans les deux positions d'argument, donc les deux mutations survivantes sont tuées ; `neighbours` a disparu ; le dossier est renommé sans accent ni espace.
94 → **97 tests**, couverture 100 %. Détail : [HANDOVER-STORY-1.3.md](HANDOVER-STORY-1.3.md), section « Corrections après la review ».

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Les quatre critères de fin sont tenus au chiffre près, le piège du débordement de colonne est traité **et** éprouvé (17 tests tombent quand on le retire), et j'ai vérifié les **quatre tables case par case contre une implémentation indépendante** : 64 voisinages, 512 rayons, 4 096 paires — **aucun écart**. La réserve : la story affirme que ses fonctions « ne calculent rien à l'appel », or trois d'entre elles calculent, sans que l'écart soit déclaré ; et le compte rendu contient deux chiffres faux (35 tests au lieu de 40, douze mutations pour neuf listées).

## Les mesures

Toutes lancées par moi, depuis la racine, sur le code présent sur le disque.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **5 fichiers, 94 tests, 94 passés**, 453 ms — code 0 |
| `npm run coverage` | **100 %** — instructions **158/158** · branches **50/50** · fonctions **47/47** · lignes **139/139** — code 0 |
| `npm run typecheck` | aucune sortie, code 0 |
| `npm run typecheck:engine` | aucune sortie, code 0 |
| `npm run show-board neighbors d4` | 8 `×` autour d'un `⊙` en d4 — code 0 |
| `npm run show-board neighbors a1` | **3 `×`** (b1, a2, b2) autour du `⊙` en a1 — code 0 |
| `npm run show-board between h1 h5` | h2, h3, h4 en `×` · h1 et h5 en `⊙` — code 0 |
| `npm run show-board between a1 d4` | b2, c3 en `×` · a1 et d4 en `⊙` — code 0 |
| `npm run show-board ray d4 e5` | la grande diagonale a1–h8 entière, d4 et e5 en `⊙` — code 0 |
| `npm run show-board ray a1 c2` | grille sans `×`, deux `⊙` — **code 0** (non alignées, ce n'est pas une erreur) |
| `npm run show-board` · `names` · `set h4,h5,h6` | inchangés depuis la 1.2 — **aucune régression**, code 0 |
| 8 cas d'erreur (`nope`, `neighbors`, `neighbors d4 e5`, `between h1`, `set`, `set ,,`, `neighbors z9`, `names extra`) | message explicite + **code 1** pour les huit, codes relevés hors tube |

**Répartition réelle des tests** (reporter JSON de vitest) : `dependencies` 2 · `square` 14 · `text` 13 · `square-set` 25 · **`geometry` 40**.

**Couverture par fichier** (reporter `json-summary`, la table texte de vitest 4 sort vide) : `geometry.ts` **76/76 instructions · 18/18 branches · 10/10 fonctions · 68/68 lignes**. Le fichier est bien mesuré.

**Coût des tables** : le module se charge et construit ses 8 192 `SquareSet` en **8,3 ms**, heap à 10 Mo. Réponse à la question 3 du compte rendu : négligeable, comme supposé.

**Test le plus lent de la 1.3** : « gives one and the same line to every square standing on it » à **55,7 ms**. Réponse à la question 2 : non, ce n'est pas gênant.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 94/94, code 0 |
| `npm run coverage` reste à 100 % | ✅ | 158/158 · 50/50 · 47/47 · 139/139, code 0 |
| Les deux `typecheck` sont verts | ✅ | aucune sortie, code 0 sur les deux |
| `show-board neighbors <case>` affiche la bonne grille | ✅ | d4 → 8, a1 → 3, vérifié à l'œil contre l'illustration de la story |
| `show-board between <a> <b>` affiche la bonne grille | ✅ | h1/h5 → h2,h3,h4 · a1/d4 → b2,c3 |
| **Le test du débordement de colonne échoue si on retire la vérification** | ✅ | vérification remplacée par `0 ≤ n < 64` sur copie isolée → **17 tests rouges** |
| `Docs/commandes.md` documente les nouvelles vues | ✅ | `Docs/commandes.md:25-28` (table) et `:196-243` (sorties + 6 messages d'erreur) |

**L'API promise est livrée intégralement** : `Direction`, `ORTHOGONAL`, `DIAGONAL`, `step`, `neighbors`, `orthogonalNeighbors`, `rayFrom`, `ray`, `between`, `distance`, `areAligned` — les 11 éléments du bloc de la story, plus `DIRECTIONS` (constat 7).

**Les 15 tests promis sont tous écrits** : débordement de colonne (`geometry.test.ts:23,30,36,41,54`), voisines au centre (`:79`), au bord (`:83`), aux coins (`:90`), orthogonales (`:118`), symétrie (`:103`), `rayFrom` (`:138,143,151,160`), `between` en ligne (`:173`), en diagonale (`:179`), adjacentes (`:183`), non alignées (`:188`), symétrique sur 4 096 paires (`:199`), `ray` (`:228,232,271`), `distance` (`:289,295,301`), et la position du PRD §4.5 (`:173`, avec le renvoi en commentaire).

## Les tables lues par leurs valeurs, pas par leur forme

C'est le point où un test écrit à partir de la même erreur que le code passe au vert. J'ai donc écrit un **oracle indépendant** qui ne touche ni à la numérotation 0–63, ni à `OFFSETS`, ni aux tables : il travaille sur les noms (`'d'`, `'4'`), en coordonnées lettre/chiffre, et recalcule tout à la main.

Comparé au moteur, exhaustivement :

| Ce qui est comparé | Volume | Écarts |
|---|---|---|
| `step` dans les 8 directions | 512 appels | **0** |
| `rayFrom` dans les 8 directions | 512 rayons | **0** |
| `neighbors` · `orthogonalNeighbors` | 64 × 2 | **0** |
| `between` · `ray` · `distance` · `areAligned` | 4 096 paires × 4 | **0** |

Cases témoins recontrôlées à la main dans la sortie de `show-board` : **coin** a1 → `{b1, a2, b2}` (3) · **bord** a4 → 5 · **centre** d4 → `{c3,d3,e3,c4,e4,c5,d5,e5}` (8) · `between(h1,h5)` = `{h2,h3,h4}` · `between(a1,d4)` = `{b2,c3}` · `ray(d4,e5)` = la diagonale a1–h8 complète. Toutes justes.

## Ce que j'ai cassé, et ce que la suite a vu

**37 mutations** appliquées une par une sur une **copie isolée** du dépôt (jamais sur les fichiers du projet), chacune restaurée ensuite, un blocage comptant comme un échec. **27 tuées, 10 survivantes** — dont **8 sont des mutants équivalents**, vérifiés un par un.

| Mutation | Verdict |
|---|---|
| **`step` ne vérifie que `0 ≤ n < 64`** *(le piège de la story)* | tuée — **17 tests** |
| `step` : borne haute de colonne `>=` → `>` · borne basse de rangée `< 0` → `< -1` | tuées — **le module ne charge plus** |
| `step` : encodage transposé (`file * RANK_COUNT + rank`) | tuée — **blocage**, la construction des tables ne finit pas |
| `opposite()` : `+4` → `+2` · `+4` → `+0` | tuées (3 et 1 tests) |
| `DIRECTIONS` : `w` et `nw` échangés, l'invariant `+4` cassé | tuée (2 tests) |
| `OFFSETS` : `'n'` pointe en diagonale · `'sw'` pointe plein sud | tuées (19 et 14 tests) |
| `distance` : Manhattan au lieu de Tchebychev · `max` → `min` | tuées (4 et 3 tests) |
| `orthogonalNeighbors` renvoie les 8 · `ORTHOGONAL` contient `'ne'` · `DIAGONAL` perd `'nw'` | tuées |
| `neighbors` inclut la case elle-même | tuée (7 tests) |
| `between` inclut l'extrémité `b` · inclut l'extrémité `a` | tuées (6 et 7 tests) |
| `rayFrom` ne fait qu'un pas | tuée (9 tests) |
| `ray` oublie `a` · `ray` ne garde que la demi-ligne avant | tuées (3 et 1 tests) |
| `assertSquare` neutralisé · gardes retirées de `neighbors`, `orthogonalNeighbors`, `rayFrom`, `ray(a)`, `between(b)` | tuées |
| boucle des tables : s'arrête une case trop tôt | tuée — **le module ne charge plus** |

**Les 8 mutants équivalents** (le comportement observable ne change pas, ce n'est donc pas un trou de test) : `areAligned` sans la garde `a !== b` (`ray(a,a)` est déjà vide) · `step`, `distance` et `distance(b)` sans garde (`fileOf` s'arrête déjà sur le même `RangeError`) · `ORTHOGONAL.includes` → `!DIAGONAL.includes` · `break` retiré de la boucle `RAY` (une seule direction peut correspondre) · `between` construit depuis `b` (symétrique) · l'ordre de `DIRECTIONS` permuté en respectant l'invariant `+4`.

**Les 2 survivantes qui sont de vrais trous** : `between` sans `assertSquare(a)` et `ray` sans `assertSquare(b)` → 94/94 toujours vert. Voir constat 4.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `STORY-1.3:46` vs `geometry.ts:37-45,79-99` | **« Tout est calculé au chargement du module et rangé dans des tableaux. Aucune de ces fonctions ne calcule quoi que ce soit à l'appel : elle lit une case de tableau. »** C'est faux pour **trois** des onze fonctions du bloc : `step` recalcule colonne et rangée à chaque appel, `distance` fait deux `Math.abs` et un `Math.max`, `areAligned` fait un `ray().isEmpty()`. Vérifié par identité d'objet : `neighbors`, `rayFrom`, `ray` et `between` renvoient bien deux fois **le même objet** (donc table) ; les trois autres n'ont pas de table. L'écart n'est **ni dans la story ni dans le compte rendu** | Sur le fond le choix est défendable — `distance` est de l'arithmétique O(1), une table de 4 096 entrées n'irait pas plus vite. Mais la règle est explicite : « un écart tu, découvert par le relecteur, est un constat majeur », et la décision n°1 du tableau de la story (« Tout précalculé au chargement ») est le cœur du document. Aucun test ne pinne d'ailleurs la propriété : rendre `neighbors` calculatoire ne ferait rougir personne |
| 2 | 🟡 mineur | `HANDOVER-STORY-1.3.md:17` | **« 35 tests » pour `geometry.test.ts` : il y en a 40.** Compté au reporter JSON de vitest, confirmé par `grep -c "  it("` = 40 | Le total (94) est juste, l'erreur est locale — mais c'est **exactement** le constat 2 de la review 1.2, déclaré corrigé le jour même, qui se reproduit dans le compte rendu suivant |
| 3 | 🟡 mineur | `HANDOVER-STORY-1.3.md:48` | **« Douze mutations appliquées puis restaurées » — le tableau qui suit en liste neuf** (8 tuées + 1 survivante). Trois mutations sont annoncées et non produites | Une mesure qu'on ne peut pas recouper. Soit le tableau est incomplet, soit le chiffre est arrondi vers le haut |
| 4 | 🟡 mineur | `geometry.test.ts:65-75` | **Le test « refuses squares that are not squares » n'éprouve qu'une position d'argument sur deux.** Il écrit `ray(value, 0)`, `between(0, value)`, `distance(value, 0)` — jamais l'inverse. Conséquence mesurée : retirer `assertSquare(a)` de `between` ou `assertSquare(b)` de `ray` laisse **94/94 au vert** | Le code actuel est **juste** (j'ai vérifié les six appels : `RangeError` correct dans les deux positions). Ce qui manque, c'est la protection contre la régression : si un jour une garde saute, l'erreur devient un `TypeError: Cannot read properties of undefined` au lieu d'un message qui dit quelle case est en cause. Deux lignes de test le referment. À noter : la couverture de branches est à **100 %** pendant ce temps — la démonstration que le seuil ne prouve pas ce trou-là |
| 5 | 🟡 mineur | `Docs/commandes.md:232-233` | **Un message d'erreur documenté que la commande ne produit plus.** La doc montre `$ npm run show-board set` → `the "set" view needs squares, for example: …`. La sortie réelle est `the "set" view takes 1 argument, got 0 — for example: npm run show-board set h4,h5,h6`. Le message `needs squares` existe encore, mais pour `set ""` et `set ",,"` uniquement | La réécriture de `show-board` (écart 1 du compte rendu) a changé ce chemin, la doc a suivi partout sauf ici. Cinq des six exemples d'erreur sont exacts, celui-là non |
| 6 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:14` | **Le résumé des vues n'a pas suivi** : `(numbers, names, set <cases>)`. Il manque `neighbors`, `between` et `ray` | La règle du projet n'impose formellement que `Docs/commandes.md` (aucune commande npm n'a été ajoutée), et celle-ci est complète. Mais la ligne du fichier de règles a été mise à jour à la 1.2 puis oubliée à la 1.3 : elle rouille déjà |
| 7 | 🟡 mineur | `geometry.ts:16` · `board/index.ts:4` | **`DIRECTIONS` est exporté publiquement**, alors que le bloc « Ce qu'on construit » de la story n'annonce que `type Direction`, `ORTHOGONAL` et `DIAGONAL`. Le compte rendu déclare `areAligned` comme écart, mais pas celui-là | Petit, et le choix est raisonnable (le type se dérive du tableau). Mais l'inventaire des écarts se veut exhaustif, et il ne l'est pas |
| 8 | 🟡 mineur | `geometry.test.ts:329` | `expect(new Set(landed).size).toBe(SQUARE_COUNT === 64 ? 8 : 8);` — **les deux branches du ternaire valent 8**. `SQUARE_COUNT` est importé pour ne servir qu'ici, et ne sert à rien | Le test est juste, mais la ligne mime une dérivation qui n'en est pas une. Elle donne l'impression de tenir compte de la taille du plateau alors qu'elle code `8` en dur deux fois |
| 9 | 🟡 mineur | `geometry.ts:159` | `DIRECTIONS[(index + 4) % DIRECTIONS.length]` — **le `4` est un nombre en dur** qui vaut `DIRECTIONS.length / 2`, et qui n'a de sens que si les huit directions sont rangées dans l'ordre du cadran | L'invariant **est** éprouvé (permuter `w` et `nw` tue 2 tests, `+4` → `+2` en tue 3), donc rien de dangereux. Mais tout le reste du fichier dérive ses bornes de `FILE_COUNT` / `RANK_COUNT` / `SQUARE_COUNT` ; cette ligne est la seule exception, et l'esprit d'ADR-04 est de ne pas en laisser |
| 10 | 🟡 mineur | 12 occurrences, dont `geometry.ts:2,71` et `square-set.test.ts:107` | **`neighbour(s)`, orthographe britannique, cohabite avec l'identifiant `neighbors` du glossaire.** Onze sont en prose (commentaires, titres de `describe`/`it`), une est un **identifiant** : `const neighbours = set('g4', …)` | `language.md` dit « un concept, un mot, jamais de synonyme ». Deux orthographes d'un terme central, c'est un `grep` du glossaire qui rate la moitié des occurrences. L'identifiant de `square-set.test.ts:107` vient de la 1.2, la prose de la 1.3 |
| 11 | 🟡 mineur | `Docs/arithmetique-binaire/` | **Un nom de dossier avec un accent et une espace**, dans un dépôt dont `language.md` range « noms de fichiers et de dossiers » dans la colonne *anglais*. Conséquence concrète : chacun des cinq liens qui y mènent doit s'écrire `arithmetique-binaire/…` (`architecture.md:87`, `STORY-1.2:101,128`, `HANDOVER-STORY-1.2:26,27`) | La pratique du dépôt contredit déjà la règle pour les fichiers de doc (`commandes.md`, `set-commun.md`, `EPIC-01-noyau-geometrique.md`, `Docs/Synchronisation/`) — donc le français seul n'est pas l'écart. **L'espace et l'accent, si** : ils forcent l'encodage d'URL dans chaque lien, et `Docs/Synchronisation/` montre qu'on savait faire autrement. Un `Docs/arithmetique-binaire/` aurait le même sens sans le coût |
| 12 | 🟡 mineur | `geometry.test.ts:276-281` | **La boucle sur 4 096 paires du test « agrees with areAligned » recopie mot pour mot le corps de la fonction** : l'assertion est `toBe(a !== b && !ray(a, b).isEmpty())`, et `geometry.ts:79` est `return a !== b && !ray(a, b).isEmpty();` | Le test n'est pas creux — il épingle bien `areAligned` sur `ray`, lui-même prouvé par ailleurs — mais il ne prouve rien de plus que les trois ancrages concrets des lignes 282-284, qui, eux, valent quelque chose. Confirmation empirique : la mutation « `areAligned` perd la garde `a !== b` » survit à ce test comme aux autres |

Aucun constat bloquant. Le piège annoncé par la story est traité **et** couvert par un test qui tombe quand on le retire.

## La review de la story 1.2 : ses huit constats, un par un

`REVIEW-STORY-1.2.md` est clos en ✅ **DONE** le 2026-09-09. J'ai vérifié chaque constat sur le disque, sans faire confiance à la clôture.

| # | Constat 1.2 | État réel |
|---|---|---|
| 1 🟠 | Document orphelin, cité par personne | ✅ **traité, et bien.** Le fichier a migré en `Docs/arithmetique-binaire/`, **scindé en deux** (`utilisation-du-big-int.md`, `operations-binaires.md`), et il est cité depuis **cinq endroits** : `architecture.md:87` (ADR-03), `STORY-1.2:101,128`, `HANDOVER-STORY-1.2:26,27`, et l'**en-tête de `square-set.ts:13-15`**. La dérive est corrigée : plus aucun `(1n << 64n) - 1n`, le document écrit `(1n << BigInt(SQUARE_COUNT)) - 1n` (`utilisation-du-big-int.md:183`), la forme réellement employée. Réserve de forme : constat 11 ci-dessus |
| 2 🟡 | « 28 tests » au lieu de 25 | ✅ corrigé — `HANDOVER-STORY-1.2:20` dit **25 tests**, et j'ai recompté : 25 |
| 3 🟡 | La story montrait l'ancienne parade `^ ALL` | ✅ **corrigé, et au-delà.** `STORY-1.2` montre désormais le masque du constructeur, avec le raisonnement qui l'a fait préférer et un renvoi au document |
| 4 🟡 | Illustration fausse de `show-board set` | ✅ corrigé — la grille de la story est maintenant la sortie réelle, 8 rangées, colonne h seule |
| 5 🟡 | Le test « always terminates » ne prouve rien de plus | ⓘ informatif, aucune action attendue ; le test est resté, ce qui est sans risque |
| 6 🟡 | La story promettait un test observant le signe de `complement()` | ✅ **rectifié**. La phrase est remplacée par ce que la suite garantit réellement (« aucune valeur hors plateau ne peut exister »), et un avertissement en gras précise que **le mode d'échec est un blocage, pas un test rouge** |
| 7 🟡 | Phrase absolue de `Docs/commandes.md` | ✅ corrigé — et **vérifié en exécution** : `show-board set h4 g3` sort maintenant en **code 1** au lieu d'ignorer `g3` en silence |
| 8 🟡 | `cells` toujours dans `text.ts` | ✅ **traité.** `grep -rniE '\b(cell|cells|tile|tiles)\b'` sur `packages/` et `scripts/` : **zéro occurrence**. `cells` est devenu `rendered`, le commentaire dit `squares`. Et la clôture erronée de la 1.1 porte l'avertissement demandé (`REVIEW-STORY-1.1.md:7`, `HANDOVER-STORY-1.1.md:79`) |

**Les huit constats sont réellement traités.** Aucun n'a disparu en silence, et les deux qui portaient sur des affirmations trop fortes ont été corrigés dans le sens de la prudence, pas de l'oubli.

## Les règles du projet

| Règle | État |
|---|---|
| Identifiants, commentaires, clés en anglais | ✅ intégralement |
| Glossaire, un concept un mot | ⚠️ `square`, `neighbors`, `between`, `ray` respectés à la lettre ; `sight` n'apparaît pas encore (1.4). Réserve : la double orthographe `neighbours` — constat 10 |
| Aucun `cell` / `tile` / `case` | ✅ zéro occurrence, mesurée |
| Pas de code à la racine de `src/` | ✅ `geometry.ts` est dans `board/`, `geometry.test.ts` juste à côté |
| Un dossier, un `index.ts` | ✅ `board/index.ts` réexporte les 12 symboles de `geometry` ; `src/index.ts` reste `export * from './board'` |
| `packages/engine` n'importe rien | ✅ `geometry.ts` n'importe que `./square` et `./square-set`. `dependencies.test.ts` balaie récursivement les fichiers de production, donc il couvre bien le nouveau fichier ; `typecheck:engine` (`lib: ["ES2022"], types: []`) est vert |
| Pas de nombre de règle en dur (ADR-04) | ✅ sur le fond : aucune vitesse, portée, activation ou budget en dur — la story ne connaît pas le jeu. Bornes toutes dérivées de `FILE_COUNT` / `RANK_COUNT` / `SQUARE_COUNT`. Une exception de forme : le `+4` de `opposite()` — constat 9 |
| ADR-02 (moteur pur, immuable) | ✅ `geometry.ts` ne touche ni console ni horloge ni hasard ; les tables sont des `SquareSet` immuables, donc les renvoyer par référence ne peut pas les corrompre depuis l'extérieur |
| ADR-03 (bitboards) | ✅ tout passe par `SquareSet`, aucun `bigint` nu ne fuit de l'API |
| ADR-13 (tests vitest, sans interface) | ✅ et la position du PRD §4.5 est déjà un test nommé (`geometry.test.ts:173`) |
| Toute commande du `package.json` documentée | ✅ `package.json` n'a gagné **aucune** commande ; les trois nouvelles **vues** sont dans `Docs/commandes.md`. Réserve : le résumé du fichier de règles — constat 6 |
| Attendus de l'epic pour la 1.3 (« a1 a 3 voisines, d4 en a 8 · entre h1 et h5 : h2, h3, h4 ») | ✅ les trois sont des tests nommés |
| Rien n'est stagé ni commité | ✅ `git diff --cached` vide ; 10 fichiers modifiés, 6 non suivis, aucun index |

## Ce qui est bien fait

- **Le piège a été éprouvé, pas seulement traité.** Le compte rendu dit avoir remplacé la vérification par `0 ≤ n < 64` et vu la suite tomber : je l'ai refait, **17 tests rouges**. Et le test `never lands more than one file away` (`:54`) n'est pas la tautologie qu'il pourrait sembler — il fait l'aller-retour par l'encodage numérique, donc c'est précisément lui qui attrape le débordement.
- **La mutation qui avait survécu a été réellement tuée, et pour la bonne raison.** Le développeur a compris *pourquoi* `opposite()` était invisible depuis `h1`/`a1` (le rayon opposé est hors plateau) et a ajouté des cas **depuis d4**. J'ai vérifié : `+4` → `+2` tue 3 tests, et j'ai poussé plus loin en permutant `w` et `nw` dans `DIRECTIONS` pour casser l'invariant sans changer l'ensemble — **tuée aussi** (2 tests). Le couplage entre l'ordre du tableau et `opposite()` est bien protégé.
- **Le bug de `show-board` a été disclosé alors que rien n'obligeait à le dire.** `EXAMPLES` déclarée après son usage produisait `Cannot access 'EXAMPLES' before initialization`, et le compte rendu le raconte au lieu de le taire — en le rattachant au constat 11 de la review 1.1, qui prévoyait exactement ça.
- **Les tests croisent les fonctions entre elles au lieu de les répéter** : `gap.size() === distance(a, b) - 1` sur 4 096 paires (`:216`), `orthogonalNeighbors + diagonales = neighbors` sur 64 cases (`:129`), `distance(a,b) === 1 ⟺ neighbors(a).has(b)` (`:310`). Ce sont des relations indépendantes de l'implémentation, pas des recopies.
- **Aucune régression sur les 1.1 et 1.2** : les trois vues existantes sortent à l'octet près comme avant, et `text.ts` n'a pas bougé depuis la 1.2.

## Ce que je recommande

1. **Trancher le constat 1** : soit corriger la phrase de `STORY-1.3:46` (« les quatre tables sont lues ; `step`, `distance` et `areAligned` restent calculés, c'est de l'arithmétique O(1) »), soit tabuler `distance`. La première option est la bonne, mais il faut l'écrire. Et l'ajouter aux écarts du compte rendu.
2. **Refermer le constat 4** : trois lignes dans `geometry.test.ts:65-75` — `ray(0, value)`, `between(value, 0)`, `distance(0, value)` — et les deux mutations survivantes tombent. C'est le seul trou de test réel de la story.
3. **Corriger les deux chiffres du compte rendu** (constats 2 et 3) : 40 tests, et neuf mutations listées. Le constat 2 de la review 1.2 portait déjà sur ce point.
4. **Corriger `Docs/commandes.md:232-233`** (constat 5) et **compléter le résumé de `.claude/rules/build-test-dev-commands.md:14`** avec les trois vues (constat 6).
5. **Décider une fois pour toutes sur `neighbours` / `neighbors`** (constat 10) et renommer les 12 occurrences. Tant que le glossaire n'a qu'une orthographe, le code aussi.
6. **Renommer `Docs/arithmetique-binaire/`** en un nom sans espace ni accent (constat 11) tant qu'il n'y a que cinq liens à suivre.
7. Points de détail, à faire ou à assumer : le ternaire mort de `geometry.test.ts:329` (constat 8), le `+4` de `opposite()` (constat 9), l'export non déclaré de `DIRECTIONS` (constat 7), la boucle redondante de `:276` (constat 12).
8. **Réponses aux quatre questions du compte rendu.**
   1. *`show-board` hors couverture* — je confirme le fait et je maintiens que ce n'est **pas** une infraction : la règle fixe le seuil « sur `packages/` », et `vitest.config.ts:13` mesure `packages/*/src/**/*.ts`. Mais le bug d'initialisation est la deuxième alerte sur ce fichier. Ma recommandation pour la 1.5 : **extraire la table `VIEWS` et `draw()` dans le moteur** (c'est du rendu texte, `board/text.ts` est déjà là pour ça) et ne laisser dans `scripts/` que `console.log` et `process.exit`. Élargir la mesure à `scripts/` obligerait à tester des effets de bord ; déplacer la logique la rend testable sans rien changer au seuil.
   2. *Le test des 4 096 lignes est-il lent ?* Non : **55,7 ms**, le plus lent de la 1.3, contre 77,2 ms pour un test de la 1.2. Et il prouve bien ce que tu crois — c'est lui qui a tué la mutation `w`/`nw`.
   3. *Le coût des tables ?* **8,3 ms** au chargement, 10 Mo de heap total. Négligeable, mesuré.
   4. *`ray(a, b)` renvoie la ligne entière — est-ce ce dont 1.6 et 1.7 auront besoin ?* Non, pas directement. Une portée en rayon part d'une case, va dans **une** direction et s'arrête au premier obstacle : c'est `rayFrom(square, direction)` qu'elles consommeront, tronqué par les masques de la 1.4. `ray(a, b)` sert à la question inverse — « ces deux cases sont-elles sur la même ligne, et laquelle ? » — donc à `areAligned` et à l'interposition (`between`). Les deux ont leur usage ; garde-les. Ce qui manquera à la 1.6, c'est une fonction qui coupe un rayon au premier bit d'un masque bloquant, et elle n'est pas dans cette story — c'est normal.
