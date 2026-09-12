# Review — STORY 1.2 : `SquareSet` : un ensemble de cases

*Relu le 2026-09-09.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-09-09

Le majeur et les sept mineurs sont corrigés. Le document orphelin est rangé, déclaré et cité depuis l'ADR-03 et le code ; la story décrit désormais ce qui a été implémenté ; `show-board` rejette les arguments surnuméraires ; le mot `cells` a disparu, et la clôture erronée de la story 1.1 porte un avertissement.
54 tests, couverture 100 %, les deux vérifications de types vertes. Détail : [HANDOVER-STORY-1.2.md](HANDOVER-STORY-1.2.md), section « Corrections après la review ».

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Les cinq critères de fin sont tenus, les chiffres du compte rendu sont exacts (54 tests, 82/82 · 32/32 · 37/37 · 71/71), les quatre invocations de `show-board` se comportent comme annoncé, et le code est **réellement** éprouvé : j'ai appliqué **26 mutations** à `square-set.ts` et `text.ts`, **les 26 sont tuées**, y compris le piège du masque. La réserve ne porte pas sur le code : un fichier de 167 lignes a été livré sans figurer au compte rendu, et la story porte encore un extrait de code qui contredit ce qui a été implémenté.

## Les mesures

Toutes lancées par moi, depuis la racine, sur le code présent sur le disque.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **4 fichiers, 54 tests, 54 passés**, 215 ms — code 0 |
| `npm run coverage` | **100 %** — instructions 82/82 · branches 32/32 · fonctions 37/37 · lignes 71/71 — code 0 |
| `npm run typecheck` | aucune sortie, code 0 |
| `npm run typecheck:engine` | aucune sortie, code 0 |
| `npm run show-board set h4,h5,h6` | grille 8 rangées, trois `×` sur la colonne h aux rangées 4, 5, 6 — **code 0** |
| `npm run show-board set` | `the "set" view needs squares, for example: npm run show-board set h4,h5,h6` — **code 1** |
| `npm run show-board set z9` | `not a square name: "z9" (expected a1 to h8, lowercase)` — **code 1** |
| `npm run show-board bogus` | `unknown view: bogus (expected "numbers", "names" or "set")` — **code 1** |
| `npm run show-board` · `names` · `numbers` | inchangés depuis la 1.1 — **aucune régression**, code 0 |
| `npx tsx scripts/show-board.ts set ",,,"` | message d'aide, **code 1** — la garde après `filter` sert bien |
| `npx tsx scripts/show-board.ts set "h4, h5"` | fonctionne — l'écart 3 du compte rendu est vrai |

Répartition réelle des tests (reporter JSON) : `dependencies` 2 · `square` 14 · `text` **13** · `square-set` **25**.

**Les mesures globales du compte rendu sont exactes au chiffre près.** Aucune embellie sur les quatre commandes de fin. La table par fichier du reporter texte sort vide — c'est un travers de vitest 4, pas un défaut de mesure : le rapport HTML contient bien `coverage/src/board/square-set.ts.html`, donc le fichier est mesuré.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 54/54, code 0 |
| `npm run coverage` reste à 100 % sur les quatre indicateurs | ✅ | 82/82 · 32/32 · 37/37 · 71/71, code 0 |
| `npm run typecheck` et `typecheck:engine` ne signalent rien | ✅ | aucune sortie, code 0 sur les deux |
| `show-board set <cases>` affiche un ensemble et refuse une entrée invalide en code 1 | ✅ | les quatre invocations relevées ci-dessus, codes de sortie lus directement |
| `Docs/commandes.md` documente la nouvelle vue | ✅ | `Docs/commandes.md:25` (table) et `:178-203` (sortie complète + trois cas d'erreur) |

**L'API promise est livrée intégralement** : `empty`, `full`, `of`, `fromSquare`, `has`, `isEmpty`, `size`, `equals`, `with`, `without`, `union`, `intersect`, `minus`, `complement`, `squares`, `[Symbol.iterator]`, `first`, `singleSquare` — les 18 membres du bloc de la story, sans un de plus ni un de moins.

**Les neuf tests promis sont tous écrits** : ensemble vide/plein (`square-set.test.ts:10,16`), appartenance sur les 64 cases (`:51`), immuabilité (`:68`), union/intersection/différence sur cas nommés (`:88-99`), complément (`:115,124`), parcours (`:141,149`), `first`/`singleSquare` (`:163,172`), `equals` (`:183,189`), rendu texte (`text.test.ts:81`).

## La story a-t-elle été réécrite pour coller au code ?

Oui, elle a été modifiée (22 lignes), et **aucune promesse n'a été affaiblie** — j'ai relu le diff ligne à ligne :

- le critère `show-board` a été **renforcé** (« sait afficher » → « affiche, et refuse une entrée invalide avec un code de sortie 1 »), et un cinquième critère a été **ajouté** (`Docs/commandes.md`) ;
- le paragraphe du piège a été **corrigé vers le pire** : « tous les calculs suivants sont faux » → « le moteur ne se trompe pas, **il se bloque** ». C'est une découverte réelle, disclosée dans le compte rendu, et je l'ai reproduite ;
- les trois points ouverts ont été tranchés **dans le sens le plus exigeant** (la troisième vue de `show-board` est faite dans cette story au lieu d'être repoussée en 1.5).

Le seul reproche est en constat 3 : l'extrait de code de la parade n'a pas suivi.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `Docs/le-piege-du-bigint.md` (167 lignes, non suivi par git) | **Un fichier livré que le compte rendu ne mentionne pas.** Il n'est ni dans la table « Ce que j'ai livré », ni dans « Mes écarts », ni dans la story. Aucun autre document ne le référence : ni `architecture.md`, ni `STORY-1.2`, ni `square-set.ts` — c'est un orphelin | La règle est explicite : « Un écart tu, découvert par le relecteur, est un constat majeur ». Sur le fond le document est juste (j'ai vérifié `~11n = -12n`, `11 ^ 255 = 244`, `3n ^ 255n = 252`, la marche `22 → 20 → 16 → 0` et la marche `-5 → -6 → -8 → -16`), mais un document que rien ne cite se périme sans qu'on le voie. Il écrit d'ailleurs `(1n << 64n) - 1n` là où le code écrit `(1n << BigInt(SQUARE_COUNT)) - 1n` : la dérive commence déjà |
| 2 | 🟡 mineur | `HANDOVER-STORY-1.2.md:17` | **« 28 tests » pour `square-set.test.ts` : il y en a 25.** Compté par le reporter JSON de vitest, pas au `grep` | La mesure globale (54) est juste, l'erreur est locale. Mais c'est le genre de chiffre qu'on recopie de compte rendu en compte rendu |
| 3 | 🟡 mineur | `STORY-1.2-square-set.md:92-95` | **La story montre toujours `complement() { return new SquareSet(this.value ^ ALL); }` comme « la parade »**, alors que le code fait exactement l'inverse : masque unique dans le constructeur, `complement()` réduit à `~this.bits` (`square-set.ts:31,96`). La story a été éditée pendant l'implémentation, mais pas sur le point qui a changé | L'écart est déclaré dans le compte rendu, donc rien n'est caché — mais la story reste le document de référence, et elle décrit une solution qui n'a pas été retenue. `Docs/le-piege-du-bigint.md` explique le vrai choix ; la story, non |
| 4 | 🟡 mineur | `STORY-1.2-square-set.md:69-74` | **L'illustration de `show-board set h4,h5,h6` est fausse** : elle marque les colonnes **g et h** sur trois rangées seulement, quand la sortie réelle marque la seule colonne h sur une grille de 8 rangées | Une story dont l'exemple ne correspond pas à la commande qu'elle donne juste au-dessus |
| 5 | 🟡 mineur | `square-set.test.ts:220-230` | **Le test « always terminates » ne prouve rien que les autres ne prouvent déjà.** Je l'ai supprimé, puis j'ai réappliqué la mutation du masque : elle est détectée quand même. Et ce test **ne peut pas échouer** — il ne peut que bloquer | Réponse à la question 3 du compte rendu : le test est de la documentation exécutable, pas un garde-fou. Le garder est sans risque, mais il ne faut pas compter dessus |
| 6 | 🟡 mineur | `square-set.test.ts:124-137` · `STORY-1.2:97` | **La story affirme « Un test vérifie explicitement que `complement()` ne produit jamais de valeur négative ».** Aucune assertion n'observe le signe : `bits` est privé. Ce que le test observe, c'est `size()` et les indices — et si le masque saute, **`size()` ne rend jamais la main** avant d'avoir asserté quoi que ce soit. Vérifié : avec `this.bits = bits;` au constructeur, `npx vitest run` tourne 30 s **sans imprimer une seule ligne**, puis je le tue | Le garde est réel — la suite ne peut pas virer au vert. Mais son mode d'échec est un terminal figé sans diagnostic, pas un test rouge. La story promet une assertion qui n'existe pas |
| 7 | 🟡 mineur | `Docs/commandes.md:26` | **« `show-board` refuse tout argument inconnu et sort en code 1 » est faux d'un cas** : `show-board set h4 g3` **ignore `g3` en silence** et sort en code 0 (`scripts/show-board.ts:12` ne lit que `argv[2]` et `argv[3]`) | Petit, mais c'est une phrase absolue dans la doc de référence |
| 8 | 🟡 mineur | `text.ts:10,37,42,51` | **Le mot `cells` est toujours là**, dans un fichier que la 1.2 modifie. Le glossaire l'interdit nommément (`language.md` : « case → `square` *(jamais `cell`, `tile` ni `case`)* »). Ce n'est pas la 1.2 qui l'a introduit — mais `HANDOVER-STORY-1.1.md:79` affirme « Plus aucune occurrence de `cell`, `tile` ou `case` dans le code » et `REVIEW-STORY-1.1.md` est clos en ✅ DONE sur cette base | Un constat 🟠 déclaré traité alors qu'il ne l'est qu'à moitié. C'est la clôture de la 1.1 qui est en cause, pas la 1.2 |

## Ce que j'ai cassé, et ce que la suite a vu

26 mutations appliquées une par une sur une **copie isolée** du dépôt (jamais sur les fichiers du projet), chacune restaurée ensuite, avec une limite de 45 s pour qu'un blocage compte comme un échec. **Les 26 sont tuées.**

| Mutation | Verdict |
|---|---|
| constructeur sans masque *(le piège)* | tuée — **par blocage**, 0 ligne de sortie |
| `ALL_BITS` sur 63 bits · sur 65 bits | tuées (1 et 5 tests rouges) |
| `lowestBitIndex` décalé de un | tuée (9 tests) |
| `lowestBitIndex` sans `bits & -bits` *(donne le bit haut)* | tuée (4 tests) |
| `size()` compte double · saute le dernier bit | tuées (7 et 2 tests) |
| `singleSquare()` sans la garde des 2+ | tuée |
| `squares()` en ordre décroissant | tuée (4 tests) |
| `first()` sans la garde du vide | tuée |
| `minus` → intersection · `intersect` → union · `union` → ou exclusif | tuées |
| `has()` inversé · `isEmpty()` toujours faux | tuées |
| `with()` / `without()` sans effet · `complement()` identité · `full()` vide | tuées |
| `bitOf()` sans validation · `of()` ignore ses arguments · `equals()` compare les tailles | tuées |
| **`with()` et `union()` qui mutent `this` au lieu de renvoyer un nouvel ensemble** | tuées — l'immuabilité est réellement prouvée, pas seulement typée |
| `renderSquareSet` marques échangées · marques par défaut changées | tuées |

### Réponses aux quatre questions du compte rendu

1. **`lowestBitIndex` et la 63ᵉ case — ça tient.** `toString(2).length - 1` est correct sur les 64 bits, et c'est **prouvé** : `holds exactly the square it was built from` (`:22`) et `finds the lowest square` (`:167`) bouclent sur `allSquares()`, donc h8 (bit 63) inclus. La mutation `- 1` → rien tue 9 tests. C'est indirect à lire, mais éprouvé.
2. **`size()` et l'itérateur sont bien éprouvés indépendamment.** Le test `counts what it yields` (`:155`) est effectivement circulaire, mais il n'est pas seul : `size()` est épinglé sur des valeurs externes en `:12` (0), `:18` (64), `:38` (1), `:63` (63) ; et `squares()` est épinglé sur `allSquares()` en `:19` et sur des listes nommées en `:30,142`. Preuve empirique : la mutation « l'itérateur rend le bit haut » tue 4 tests **sans** toucher `size()`, et « `size()` saute le dernier bit » en tue 2 **sans** toucher l'itérateur. Doute levé.
3. **Le test « termine toujours » ne prouve rien de plus** — voir constat 5, mesuré.
4. **`scripts/show-board.ts` hors couverture : je le confirme, et ce n'est pas une infraction.** `vitest.config.ts:13` mesure `packages/*/src/**/*.ts`, et la règle fixe le seuil « sur `packages/` ». J'ai exercé les quatre chemins à la main, plus deux que le compte rendu ne cite pas : `set ",,,"` (la garde après `filter`, code 1) et `set ""` (code 1). Les deux fonctionnent. La 1.5 devra trancher, comme dit.

## Les règles du projet

| Règle | État |
|---|---|
| Identifiants, commentaires, clés en anglais | ✅ dans les fichiers de la 1.2 |
| Glossaire, un concept un mot | ⚠️ `cells` résiduel dans `text.ts` — constat 8. Rien à redire sur `square-set.ts` ni sur `show-board.ts` |
| Pas de code à la racine de `src/` | ✅ `square-set.ts` est dans `board/`, `square-set.test.ts` à côté de lui |
| Un dossier, un `index.ts` | ✅ `board/index.ts` réexporte `SquareSet` et `renderSquareSet` |
| `packages/engine` n'importe rien | ✅ `square-set.ts` n'importe que `./square` ; `dependencies.test.ts` balaie récursivement, donc il couvre bien le nouveau fichier |
| Pas de nombre de règle en dur (ADR-04) | ✅ `ALL_BITS` dérive de `SQUARE_COUNT` — aucun `64` littéral dans le code, seulement dans les commentaires |
| ADR-03 (bitboards en `BigInt`) | ✅ et à la lettre : l'ADR annonce « `SquareSet` est une classe de ~100 lignes derrière une interface stable », le fichier en fait 135 |
| Toute commande du `package.json` documentée | ✅ `package.json` n'a gagné aucune commande ; la nouvelle **vue** est documentée dans `Docs/commandes.md` et résumée dans `.claude/rules/build-test-dev-commands.md` |
| Rien n'est stagé ni commité | ✅ `git status` : 7 modifiés, 3 non suivis, aucun index |

## Ce qui est bien fait

- **Le piège a été traité mieux que la story ne le demandait.** Mettre le masque dans le constructeur privé plutôt que dans `complement()` transforme une précaution répétée en invariant qu'on ne peut pas violer de l'intérieur — et le raisonnement donné (« deux gardes dont un seul est prouvable valent moins qu'un seul garde prouvé ») est le bon, je l'ai vérifié en le cassant.
- **Les tests tiennent debout.** 26 mutations, 26 tuées, y compris les deux qui cassent l'immuabilité — c'est la propriété la plus facile à croire acquise parce que TypeScript la déclare, et elle est ici réellement testée.
- **Le test `reads the way the engine will use it`** (`:105`) rejoue la ligne des cases de fuite annoncée dans l'objectif de la story. C'est le test qui dit à quoi sert la classe.
- **Aucune régression sur la 1.1** : `numbers`, `names` et le défaut sortent exactement comme avant, et `text.ts` n'a gagné qu'une fonction et un `import type`.
- Les codes de sortie ont bien été relevés hors tube, comme annoncé — je les ai retrouvés à l'identique.

## Ce que je recommande

1. **Ajouter `Docs/le-piege-du-bigint.md` au compte rendu** (constat 1) et le rattacher à quelque chose : un lien depuis `STORY-1.2`, depuis l'ADR-03, ou depuis l'en-tête de `square-set.ts`. Et y remplacer `(1n << 64n) - 1n` par la forme réellement utilisée.
2. **Corriger la story sur les deux points où elle décrit autre chose que le code** : l'extrait de `complement()` (constat 3) et l'illustration de la vue `set` (constat 4).
3. **Corriger « 28 tests » en 25** dans le compte rendu (constat 2), et retirer de la story la phrase « ne produit jamais de valeur négative » ou la rendre exacte : ce que la suite garantit, c'est qu'aucune valeur hors plateau ne peut *exister*, pas qu'une assertion la surprenne (constat 6).
4. **Rouvrir la ligne `cells` de la 1.1** (constat 8) : quatre occurrences dans `text.ts`, un renommage de variable locale, aucune API touchée. Le compte rendu de la 1.1 affirme que c'est fait ; ça ne l'est pas.
5. **Nuancer la phrase absolue de `Docs/commandes.md:26`** ou faire rejeter les arguments surnuméraires (constat 7).
6. Rien à faire sur `square-set.ts`. Le code est bon.
