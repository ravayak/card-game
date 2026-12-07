# Compte rendu de développement — STORY 1.3 : Les tables précalculées

*Rédigé le 2026-09-09 par l'agent de développement.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — 2026-09-09

Relecture faite, les douze constats traités. État final : **97 tests**, couverture **100 %** (159/159 · 50/50 · 47/47 · 140/140), les deux vérifications de types vertes.
*(La story, elle, reste 🔨 EN COURS : son statut appartient à l'utilisateur.)*

## En une phrase

La géométrie du plateau — voisines, rayons, entre-deux, distance — est calculée une fois au démarrage et lue dans des tables, avec trois nouvelles vues de `show-board` pour la regarder.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/geometry.ts` | Les huit directions, `step`, `neighbors`, `orthogonalNeighbors`, `rayFrom`, `ray`, `between`, `distance`, `areAligned` |
| `packages/engine/src/board/geometry.test.ts` | **43 tests** |
| `packages/engine/src/board/index.ts` | Réexporte le tout |
| `scripts/show-board.ts` | **Réécrit** : chaque vue déclare le nombre d'arguments qu'elle attend. Trois vues nouvelles — `neighbors`, `between`, `ray` |
| `Docs/commandes.md` | Les trois vues, avec leurs sorties et leurs messages d'erreur |

## Les mesures que j'annonce

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 5 fichiers, **94 tests**, tous passants |
| `npm run coverage` | **100 %** — instructions 158/158 · branches 50/50 · fonctions 47/47 · lignes 139/139 |
| `npm run typecheck` · `typecheck:engine` | aucune erreur |
| `npm run show-board neighbors d4` | 8 voisines, la case marquée `⊙` |
| `npm run show-board neighbors a1` | **3 voisines** |
| `npm run show-board between h1 h5` | h2, h3, h4 en `×`, h1 et h5 en `⊙` |
| 7 cas d'erreur | code 1, avec un message et un exemple |
| glossaire | aucune occurrence de `cell`, `cells` ou `tile` |
| imports du moteur | aucun import extérieur dans le code de production |

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **`show-board` entièrement réécrit** | La story ne demandait que d'accepter deux arguments. J'ai remplacé le `switch` par une table où **chaque vue déclare `takes` et son exemple**, parce qu'ajouter trois vues au `switch` aurait multiplié les gardes à la main. Effet secondaire voulu : le message d'erreur cite maintenant un exemple correct pour chaque vue |
| Les vues `neighbors`, `between` et `ray` marquent d'un **`⊙`** les cases interrogées | Sans ça on ne sait pas de quelle case on parle. La story le montrait dans son illustration sans le spécifier |
| `areAligned` ajoutée | Pas dans la story, mais c'est la question que 1.7 posera en boucle, et elle se dérive de `ray` en une ligne |
| **`DIRECTIONS` exporté** | La story n'annonçait que `type Direction`, `ORTHOGONAL` et `DIAGONAL`. Le type se dérive du tableau, donc exporter le tableau évite de le redéclarer — mais c'est un écart, et je ne l'avais pas déclaré |
| **Trois fonctions ne sont pas des tables** | `step`, `distance` et `areAligned` calculent à l'appel. C'est de l'arithmétique en temps constant, une table n'irait pas plus vite — mais la story affirmait le contraire, et je ne l'avais pas relevé |

## Ce que j'ai vérifié moi-même, et comment

**Le piège du débordement de colonne est bien attrapé.** J'ai remplacé la vérification par colonne/rangée par une vérification du seul numéro de case (`0 ≤ n < 64`), celle qui laisse passer le bug. **La suite tombe.**

**Neuf mutations appliquées puis restaurées**, avec une limite de temps :

| Mutation | Verdict |
|---|---|
| `step` ne vérifie que le numéro, pas la colonne *(le piège)* | ✅ tuée |
| direction `'n'` pointe en diagonale | ✅ tuée |
| distance de Manhattan au lieu de Tchebychev | ✅ tuée |
| `orthogonalNeighbors` renvoie les 8 voisines | ✅ tuée |
| `between` inclut l'extrémité `b` | ✅ tuée |
| `rayFrom` ne fait qu'un seul pas | ✅ tuée |
| `ray` oublie l'extrémité `a` | ✅ tuée |
| `neighbors` inclut la case elle-même | ✅ tuée |
| **`opposite()` se trompe de direction** | ❌ **survivait** → corrigé, voir ci-dessous |

**La mutation qui a survécu, et ce qu'elle a révélé.** En rendant `opposite()` faux (`+2` au lieu de `+4`), les 91 tests passaient encore. Mes deux cas de `ray` étaient `h1/h5` et `a1/d4` — deux positions **au bord**, où le rayon opposé est vide, donc où l'erreur ne se voit pas.

J'ai ajouté trois tests :

- `ray(d4, d6)`, `ray(d4, f4)`, `ray(d4, e5)` — **depuis le milieu du plateau**, là où les deux rayons existent ;
- « toutes les cases d'une même ligne partagent la même ligne » — `ray(a, c) === ray(a, b)` pour tout `c` sur la ligne, sur les 4 096 paires ;
- « une ligne ne contient jamais de case hors ligne ».

La mutation est maintenant tuée. **94 tests.**

**Un bug réel trouvé dans `show-board`.** La constante `EXAMPLES` était déclarée *après* la fonction qui l'utilisait : toute erreur d'argument affichait `Cannot access 'EXAMPLES' before initialization` au lieu du message utile. Corrigé en repliant l'exemple dans la table des vues.

Ce bug est passé parce que **`show-board.ts` n'est pas dans la mesure de couverture** — il vit dans `scripts/`, hors de `packages/`. C'est le constat 11 de la review 1.1, qui s'est réalisé.

## Ce sur quoi je demande au relecteur d'insister

1. **`show-board` reste hors couverture, et vient de produire un bug.** Le constat 11 de la review 1.1 disait « la story 1.5 devra trancher ». Je n'ai pas tranché ici — je l'ai seulement corrigé à la main. Faut-il le faire maintenant ? Deux voies : élargir la mesure à `scripts/`, ou extraire la logique des vues dans un module testable et ne laisser dans le script que l'affichage.
2. **Le test « toutes les cases d'une même ligne partagent la même ligne » boucle sur 4 096 paires × la longueur de chaque ligne.** Il prouve beaucoup, mais est-il lent au point de gêner ? Et prouve-t-il vraiment ce que je crois ?
3. **Les tables occupent 64 × 64 × 2 = 8 192 objets `SquareSet`**, construits au chargement du module. Je n'ai pas mesuré le temps ni la mémoire. Est-ce négligeable comme je le suppose ?
4. **`ray(a, b)` renvoie la ligne entière, jusqu'aux bords** — pas seulement le segment entre `a` et `b`. C'est ce que fait scalachess, mais est-ce ce dont 1.6 et 1.7 auront besoin ? Si non, mieux vaut le savoir maintenant.

## Corrections après la review — 2026-09-09

Les douze constats de [REVIEW-STORY-1.3.md](REVIEW-STORY-1.3.md) sont traités.

| # | Constat | Correction |
|---|---|---|
| 1 🟠 | La story affirmait que **toutes** les fonctions lisent une table ; trois calculent | La story dit maintenant lesquelles sont des tables (4) et lesquelles restent calculées (3), avec la raison. Deux écarts ajoutés au compte rendu. **Et un test épingle la répartition** : les tables rendent *le même objet* à deux appels, les autres non — personne ne le vérifiait |
| 2 🟡 | « 35 tests » pour `geometry.test.ts` | Corrigé en **43** *(les tests ajoutés par ces corrections compris)*. C'est le même défaut qu'au constat 2 de la review 1.2 : **je compte à la main au lieu de mesurer.** Désormais je compte avec `grep -c "^\s*it("` |
| 3 🟡 | « Douze mutations » annoncées, neuf listées | Corrigé en **neuf**. Le chiffre venait de mes trois tentatives ratées, qui n'avaient rien muté du tout |
| 4 🟡 | Les gardes n'étaient testées que sur le **premier** argument | Un test éprouve les **six** appels dans les deux positions. Vérifié : retirer `assertSquare(a)` de `between` ou `assertSquare(b)` de `ray` **fait maintenant tomber la suite** — les deux mutations survivantes sont tuées |
| 5 🟡 | Un message d'erreur documenté que la commande ne produit plus | `Docs/commandes.md` montre les **deux** messages réels : `takes 1 argument, got 0` pour `set` sans argument, `needs squares` pour `set ,,` |
| 6 🟡 | Le résumé de la règle listait 3 vues sur 6 | Les six vues y sont |
| 7 🟡 | `DIRECTIONS` exporté sans être déclaré | Ajouté aux écarts |
| 8 🟡 | Ternaire mort `SQUARE_COUNT === 64 ? 8 : 8` | Remplacé par `DIRECTIONS.length`, et l'import inutile retiré |
| 9 🟡 | Le `+4` en dur dans `opposite()` | Devient `DIRECTIONS.length / 2`, avec un commentaire disant pourquoi l'ordre du tableau compte |
| 10 🟡 | `neighbours` et `neighbors` cohabitaient | Une seule orthographe, celle du glossaire. **12 occurrences renommées**, y compris l'identifiant venu de la 1.2 |
| 11 🟡 | `Docs/arithmétique binaire/` : accent et espace | Renommé **`Docs/arithmetique-binaire/`**. Les cinq liens n'ont plus besoin d'encodage d'URL, et je les ai vérifiés un par un |
| 12 🟡 | Le test `agrees with areAligned` recopiait le corps de la fonction | Remplacé par six cas nommés — même colonne, même rangée, même diagonale, cavalier, non alignées, et la case avec elle-même sur les 64 |

### Mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **97 tests** (43 pour `geometry`), tous passants |
| `npm run coverage` | **100 %** — 159/159 · 50/50 · 47/47 · 140/140 |
| `npm run typecheck` · `typecheck:engine` | aucune erreur |
| glossaire | une seule orthographe de `neighbors` ; aucun `cell`, `cells` ni `tile` |

### Ce que cette review m'apprend

**Je compte à la main ce que je pourrais mesurer.** Deux reviews de suite ont relevé un décompte de tests faux dans mon compte rendu, et cette fois aussi un décompte de mutations. La correction du constat 2 en 1.2 n'a rien changé parce que je n'avais corrigé que le chiffre, pas la méthode.

**Et je n'avais pas relu la story avant de la déclarer tenue.** Le constat 1 est le même défaut sous une autre forme : la phrase centrale du document était fausse, et je ne l'ai pas vue parce que je vérifiais le code, pas ce que la story en disait.

## Ce qui n'a pas été fait

Rien n'est **stagé ni commité**. Le plateau et ses obstacles (1.4), la notation (1.5), les formes de portée (1.6) et le contrôle (1.7) restent hors périmètre, comme prévu.
