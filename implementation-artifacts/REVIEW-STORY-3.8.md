# Review — STORY 3.8 : Les douze sorts du Chasseur et du Mage

*Relu le 2026-10-04.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-04

> ⚠️ **Cette clôture a été posée un cran trop tôt**, et la relecture de la story 3.8.1 l'a mesuré : **deux des sept mineurs n'étaient pas traités** — le commentaire du `Terrain`, qui documentait encore la mauvaise chose, et le compte des phrases que le moteur peut casser, qui disait neuf alors qu'il en vaut onze. **Les deux sont traités le 2026-10-04**, avec les défauts de la 3.8.1. La règle dit que cette clôture *« constate un fait vérifiable : plus aucun défaut ouvert »* — alors il faut vérifier les mineurs un par un, pas seulement les majeurs.

Le bloquant, les huit majeurs et les sept mineurs sont traités, et les six décisions de jeu sont tranchées *(détail dans [`HANDOVER-STORY-3.8.md`](./HANDOVER-STORY-3.8.md), section « Les corrections de la relecture »)*.

**Avant** : 1235 tests · 2250/1532/345/1939 · six mutations survivantes · `Docs/commandes.md` muet sur l'objet de case · aucun test de la commande.
**Après** : **1239 tests** · **2252/1533/345/1941, 100 %** · **les six mutations tuées**, plus trois neuves sur le travail de correction · le paragraphe de `Docs/commandes.md` écrit · `scripts/board-views.test.ts` lance la commande sur un piège posé et un piège déclenché.

**Deux points où la relecture visait juste mais pas sur le bon auteur** : les renversements de plafond du PRD *(portée §4.1, armure §6.2)* ne sont pas des décisions de cette story — ils viennent de l'arbitrage de l'utilisateur du **2026-10-02** et dorment non commités depuis. Le défaut était le **silence du compte rendu**, et il est réparé.

**Un défaut de conception trouvé par la relecture et corrigé** : un second piège remplaçait le premier en silence. Le Piège exige désormais une case qui ne cache rien — `hidesNothing`, la cinquième condition d'un choix.

---

## Verdict d'origine : ⚠️ CONFORME AVEC RÉSERVES

Le cœur technique tient, et il tient bien : l'objet de case est propre, les cinq mesures annoncées sont exactes au chiffre près, le défaut de Second souffle est réel et réparé, et les 45 modifications que j'ai faites au moteur pour essayer de le casser ont presque toutes été attrapées par un test. Ce qui ne tient pas : **la moitié « commande » de la story n'existe pas** — aucun test ne lance `show-board` sur un piège et `Docs/commandes.md` ne dit pas un mot de l'objet de case, alors que la story l'exige dans « Comment on sait que c'est fini » —, un **chiffre du jeu a été retiré des réglages sans que le compte rendu le dise** (`maxRange: 4`), et **six modifications que j'ai faites n'ont fait rougir aucun test**, dont quatre sur les chiffres des douze cartes.

## Les mesures

Prises dans une copie complète du dépôt, hors du dépôt, sans jamais y lancer `npm install`.

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` | **1235 tests, 35 fichiers**, tous verts | 1235 / 35 | ✅ exact |
| `npm run coverage` | **100 %** — 2250/2250 instructions · 1532/1532 branches · 345/345 fonctions · 1939/1939 lignes | idem | ✅ exact |
| `npm run typecheck` | **0 erreur** (code 0) | 0 | ✅ |
| `npm run typecheck:engine` | **0 erreur** (code 0) | 0 | ✅ |
| `npm run check-cards` | **code 0** — `generic` 16 · `hunter` 6 · `mage` 6 | 16 + 6 + 6 | ✅ exact |
| `npm test` sur une copie de `71f9ea8` | **1182 tests, 34 fichiers** | « 1182 avant » | ✅ exact |

Ventilation par fichier, lue dans `assertionResults` de `npx vitest run --reporter=json` (jamais par `grep`). Les deux fichiers neufs et les plus gros mouvements :

| Fichier | Tests |
|---|---|
| `packages/cards/classes.test.ts` *(neuf)* | **19** |
| `packages/engine/src/match/spell.test.ts` | 66 |
| `packages/engine/src/board/notation.test.ts` | 85 |
| `packages/engine/src/board/board.test.ts` | 69 |
| `packages/engine/src/cards/problems.test.ts` | 42 |
| `packages/engine/src/match/in-force.test.ts` | 31 |
| `scripts/card-report.test.ts` | 12 |
| **Total** | **1235** sur 35 fichiers |

**Le seuil de couverture ne cache rien.** J'ai posé un fichier mort — une fonction que personne n'appelle — dans `scripts/`, `packages/cards/`, `packages/engine/src/cards/` et `packages/rules/`, l'un après l'autre. `npm run coverage` **est sorti en erreur les quatre fois** (99,86 % · 2250/2253). Les quatre fichiers morts ont été retirés.

**L'isolation du moteur tient.** `packages/engine/src/match/items.ts` n'importe que trois choses, toutes relatives et toutes par l'`index.ts` de leur dossier : `'../board'`, `'./event'`, `'./match'`. `npm run typecheck:engine` est vert et `dependencies.test.ts` passe.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 1235 / 1235 |
| `npm run coverage` reste à 100 % | ✅ | 2250/2250 · 1532/1532 · 345/345 · 1939/1939 |
| Les deux `typecheck` sont verts | ✅ | 0 et 0 |
| `npm run check-cards` sort en 0 sur les trois fichiers | ✅ | code 0, 16 + 6 + 6 |
| **Chacun des douze sorts est joué par un test**, pas seulement validé | ✅ | 16 tests dans `classes.test.ts`, un par sort au moins ; vérifié un par un ci-dessous |
| **Un piège ne tue jamais un héros**, et un test le dit | ✅ | deux tests, et retirer la ligne fait rougir 4 tests |
| Le glossaire connaît l'objet de case, le piège et l'événement | ✅ | `.claude/rules/language.md`, quatre lignes neuves |
| `Docs/classes.md` porte les couleurs décidées | ✅ | 6 + 6 lignes, lues par un test |
| **`Docs/commandes.md` documente ce que la commande montre de neuf** | ❌ | `grep -n "killer\|objet de case\|piège" Docs/commandes.md` → **aucune ligne** |

Et dans le tableau « Les tests » de la story :

| Test annoncé | Écrit ? |
|---|---|
| les douze passent le validateur | ✅ |
| les identifiants et les prix, lus dans le document | ✅ `inTheDocument()` lit `Docs/classes.md` |
| chaque sort, joué | ✅ |
| Second souffle : le joueur choisit · sans direction, refusé · la carte ne l'impose plus | ✅ les trois |
| le piège : tue le premier minion · jamais un héros · se pose dans son camp sur une case vide · un minion à soi ne le déclenche pas · poussé dessus | ✅ les cinq |
| **les dix façons d'arriver sur une case** : chacune est jouée | ⚠️ **huit sur dix** — voir §2 |
| la notation : une position avec un piège se relit à l'identique | ✅ |
| **la commande** : `show-board` montre un piège, et `play` en déclenche un | ❌ **aucun test** — `grep -rn killer scripts/` ne trouve rien |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `Docs/commandes.md` · `scripts/` | **La moitié « commande » de la story n'a pas été faite, et le compte rendu ne le dit pas.** `Docs/commandes.md` ne contient ni `killer`, ni « objet de case », ni « piège ». `scripts/board-views.ts` et `scripts/board-views.test.ts` **ne sont pas touchés** par le lot, et `grep -rn killer scripts/` ne trouve rien : **aucun test ne lance la commande sur un piège.** La commande marche pourtant — je l'ai lancée, §2 —, mais rien ne la retient. Le compte rendu liste `Docs/commandes.md` parmi les fichiers livrés et ne déclare aucun manque sur ces deux points | Un critère de « Comment on sait que c'est fini » n'est pas tenu, et un test du tableau de la story n'existe pas. Le jour où quelqu'un change `renderPosition`, la commande cessera de montrer les pièges sans qu'un test le dise |
| 2 | 🟠 majeur | `packages/rules/default.json:6` | **`maxRange: 4` a été retiré des réglages par défaut, et le compte rendu ne le dit pas.** L'écart n°2 du compte rendu décrit ce fichier par « j'ai ajouté `blue` et `red` » — or le `git diff` retire aussi une ligne. **J'ai mesuré que ce retrait n'est exigé par rien** : avec `maxRange: 4` remis, `npm run check-cards` sort en 0 sur les trois fichiers et **un seul test tombe**, `packages/rules/default.test.ts`, celui qui épingle la liste. Les douze sorts n'en ont aucun besoin | Un chiffre du jeu change en silence. La règle du compte rendu dit en toutes lettres qu'un écart tu est un défaut majeur. L'utilisateur doit trancher — voir §1 |
| 3 | 🟠 majeur | `packages/cards/hunter.json:40` · `mage.json` | **Quatre chiffres des douze cartes ne sont retenus par aucun test.** J'ai changé `hunters-eye` de **+2 à +1**, puis de **+2 à +5** : **aucun test ne tombe**, les deux fois, avec un typecheck propre. `dispel` de `turns: 1` à `turns: 9` : aucun test. `frost-chains` `cannotAct` de `turns: 2` à `turns: 9` : aucun test. Le test s'intitule *« hunters-eye gives a shooter **two** squares more of range »* mais mesure l'archer en c4 qui regarde le nord : à portée 3 il atteint déjà c7, et toute portée ≥ 4 s'arrête au bord du plateau en c8. **+1, +2 et +5 donnent le même résultat** | Un titre annonce un chiffre que son test ne peut pas distinguer. C'est le reproche exact de la relecture 3.6. Les prix, eux, sont bien épinglés : `snare` 2 → 5 et `bolt` portée 4 → 3 font tomber un test |
| 4 | 🟠 majeur | `packages/engine/src/cards/problems.ts:536-543` | **Deux modifications du code neuf ne font rougir aucun test**, typecheck propre les deux fois. (a) Supprimer `found.push(...keysOf(id, effect, LAY_KEYS))` du cas `LAY` : 0 test tombe — rien ne prouve qu'une clé de trop ou une clé manquante sur un `lay` est signalée. (b) Supprimer `aims(effect.where, SQUARE, 'where')` : 0 test tombe — rien ne prouve qu'un `lay` qui vise un choix d'**unité**, ou un numéro de choix qui n'existe pas, est refusé. **Le code est juste** : je lui ai donné cinq cartes mal écrites et il a sorti les cinq phrases attendues. Seuls les tests manquent | 100 % de couverture sur ces lignes, et deux garde-fous que personne ne tient. Un refactor les casserait en silence |
| 5 | 🟠 majeur | `packages/cards/classes.test.ts:139` | **Un titre de test ne dit pas ce que le test mesure.** `it('is paid in four colours, and the rules know all four')` puis `expect(used).toEqual(['blue', 'green', 'white'])` — **trois** couleurs, pas quatre. Et le test ne vérifie que les couleurs **employées** : `red` n'y est pas épinglé | Le défaut trouvé à chaque relecture depuis la 1.11. Un lecteur croit que quatre couleurs sont couvertes ; trois le sont |
| 6 | 🟠 majeur | `packages/engine/src/match/spell.test.ts` | **Deux des dix façons d'arriver sur une case ne sont jouées par aucun test** : l'**Escorte qui s'écarte** pour son héros (`letsHeroThrough`) et le pas **en ligne** du Cavalier (`IN_LINE`). La story les annonce — *« elle s'écarte pour lui »* — et l'en-tête d'`items.ts` compte l'Escorte qui s'écarte parmi ses neuf. **Je n'ai trouvé aucun trou de comportement** : les deux passent par le même `sprangOnAll` que des façons qui *sont* jouées (§2) | Le test du tableau de la story n'est pas écrit. Le jour où `letsHeroThrough` prendra son propre chemin, rien ne dira que le piège a cessé de se déclencher |
| 7 | 🟠 majeur | `packages/cards/package.json:7` | **Les deux fichiers de cartes neufs ne sont pas joignables par le nom du paquet.** `exports` ne liste toujours que `./generic.json`. J'ai mesuré : `import '@card/cards/generic.json'` marche, `import '@card/cards/hunter.json'` **échoue** — *« Package subpath './hunter.json' is not defined by "exports" »*. Rien ne casse aujourd'hui, parce que `classes.test.ts` importe en relatif et que la commande lit les fichiers par leur chemin | L'écran de l'Epic 4 lira les cartes par le nom du paquet, comme `generic.json` l'est déjà. Aucun test ne voit le manque |
| 8 | 🟠 majeur | `packages/engine/src/match/spell.ts:371` | **Le commentaire contredit le code, exactement là où le développeur demande d'insister.** Il écrit *« The order is written — `a` then `b` »* et la ligne suivante passe `[b, a]`. Or dans ce même bloc `a` et `b` sont des **cases** (`const a = at(effect.a)`), donc la phrase se lit comme « case a, puis case b », ce qui est faux. Le commentaire du test, lui, est juste : *« `b` first, then `a` »*. **L'ordre est bien épinglé** par un test sur des littéraux (§3) | Le seul endroit du lot où le mot ne suit pas le code. Un lecteur qui corrige « le commentaire » inversera l'ordre |
| 9 | 🟠 majeur | `implementation-artifacts/HANDOVER-STORY-3.8.md` | **« Les fichiers livrés » omet huit fichiers présents dans l'arbre de travail** : `Docs/PRD.md` (+34), `Docs/architecture.md` (+21, ADR-18 neuf), `Docs/classes.md` (+329), `Docs/babylon/README.md` (+183), `.claude/rules/parler-clair.md`, `.claude/rules/build-test-dev-commands.md`, `planning-artifacts/EPIC-03-cartes.md`, `planning-artifacts/piste-classes-couleurs.md`, plus quatre fichiers de planification non suivis. Plusieurs viennent de sessions antérieures, mais le compte rendu ne le dit pas | Le relecteur ne peut pas savoir ce que la story a livré sans refaire le tri. Voir « Ce qui est hors lot » |
| 10 | 🟡 mineur | `packages/engine/src/board/board.ts:202-211` | **Un commentaire a changé de propriétaire.** Le bloc qui documente `Terrain` — *« Terrain is a set of properties, never a card name… »* — se retrouve collé juste au-dessus de `export const KILLER`, parce que le bloc de l'objet de case a été inséré entre les deux. Un éditeur lira la documentation du terrain sur `KILLER` | Un commentaire trompeur |
| 11 | 🟡 mineur | `packages/engine/src/match/items.ts:5-10` | **L'en-tête d'`items.ts` se contredit avec le compte rendu, et il a tort.** Il dit *« A unit arrives on a square in **nine** ways »*, puis liste neuf choses dont *« or the match is set up with it there »*, puis affirme *« **Each of those** calls `sprang` »*. **L'installation n'appelle pas `sprang`** — je l'ai vérifié : `setup.ts:114` et `:134` posent les unités sans passer par là. Le compte rendu dit l'inverse et il a raison : « la dixième est l'installation, et elle ne peut rien déclencher » (`setup` part de `Board.empty()`, aucun objet ne peut y être) | L'en-tête est le seul endroit qui dit la règle, et il affirme plus que le code ne fait |
| 12 | 🟡 mineur | `packages/engine/src/cards/problems.ts:4-11` · `.claude/rules/language.md:192` | **Le compte des phrases que le moteur peut casser est faux dans ses deux énoncés.** Les deux disent *« neuf phrases, huit devancées par le validateur, la neuvième déclarée »*. Mesuré dans `caught-first.test.ts` : `REACHABLE` porte **9** entrées, toutes devancées, et `NOT_CAUGHT` en porte **2**. Donc **onze** phrases, **neuf** devancées, **deux** déclarées. Le compte était déjà faux à `71f9ea8` (9 et 2 aussi) : la 3.8 ne l'a pas créé, mais elle ne l'a pas corrigé et le glossaire le répète | Une promesse plus forte que la preuve, dans deux documents |
| 13 | 🟡 mineur | `packages/engine/src/board/board.ts:510` | **Poser un piège sur une case qui en cache déjà un remplace le premier, en silence.** J'ai joué le coup : la carte passe, un cristal est dépensé, l'événement `laid` sort, et il ne reste **qu'un** objet. La cause est que `must: ['empty']` ne regarde que les unités et le sol (`target.ts:174`) : une case qui cache un piège est « vide ». C'est écrit dans le commentaire de `withItem`, mais le compte rendu ne le signale pas — son point 4 ne parle que d'un objet **sous une unité** | Un joueur peut gâcher une carte sans aucun avertissement. À trancher, pas un défaut de code |
| 14 | 🟡 mineur | `Docs/classes.md` | Les deux titres de section portent encore **« PROPOSITION »** alors que les douze cartes sont désormais des données du dépôt. Et le texte de `precision-shot` et de `bolt` dit *« Tue une **unité** »* là où la donnée porte `role: "minion"` et refuse un héros — ce qu'un test prouve | Le document promet un peu plus que la carte ne fait ; le moteur est du bon côté |
| 15 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md` | **Une règle du projet a été assouplie.** Le lot retire la phrase *« Une troisième exclusion demande un nouvel arbitrage, pas une lecture de ces conditions »* et la remplace par *« il n'y a plus à le demander »*, en citant une décision de l'utilisateur datée du 2026-10-02 que je ne peux pas vérifier. **La réécriture ne profite pas à cette story** : la liste `exclude` de `vitest.config.ts` est inchangée — toujours `show-board.ts` et `check-cards.ts`, pas un de plus. Les trois conditions sont conservées et un avertissement plus strict est ajouté | Honnête en substance, mais elle repose sur une citation à confirmer, et elle défait un arbitrage que l'utilisateur avait rendu lui-même |
| 16 | 🟡 mineur | `package.json:3` | La racine est à **`0.19.0`** et `package.json` n'est pas dans le lot. Le lot ajoute des règles de jeu visibles en partie : c'est un `feat:`, donc un bump **MINOR** → **`0.20.0`**, à appliquer et à stager **dans le même commit**. Rien n'est commité, donc ce n'est pas encore une faute | À ne pas oublier au moment du commit |

---

## § 1 — Les deux couleurs ajoutées aux réglages

**Ce que le fichier fait vraiment.** `packages/rules/default.json` ne change pas d'une ligne mais de deux :

```diff
-  "colors": ["white", "black", "green"],
+  "colors": ["white", "blue", "black", "green", "red"],
-  "maxRange": 4,
```

Le compte rendu ne déclare que la première.

**Le PRD liste-t-il cinq couleurs ?** Oui, depuis ce même lot. `Docs/PRD.md` §9.1 gagne deux lignes de tableau — **Bleu** *« ne pas être où l'on frappe »* et **Rouge** *« brûler »* — et la phrase **« La liste des couleurs n'est pas fermée. Cinq sont nommées, et le moteur n'en connaît aucune par cœur. »** Mais ce passage du PRD **est dans l'arbre de travail, pas dans un commit** : il n'a pas plus de valeur d'arbitrage que le reste du lot. La story 3.8, elle, dit que les couleurs ont été attribuées carte par carte les 2026-10-01 et 02 — donc dans une session de conception antérieure, pas dans celle-ci.

**Les douze sorts exigent-ils ces deux couleurs ? Mesuré, un par un.**

| Ce que j'ai enlevé | `check-cards` | `npm test` |
|---|---|---|
| `blue` **et** `red` *(retour à `white, black, green`)* | **code 1** — 7 cartes refusées : `retreat`, `second-wind`, `hunters-eye`, `dispel`, `swap`, `blink`, `bolt`, toutes *« no such colour: blue »* | **14 tests tombent**, dans 3 fichiers |
| **`red` seul** | **code 0** — aucun problème dans les trois fichiers | **1 seul test tombe** : `packages/rules/default.test.ts` |

Donc : **`blue` est indispensable** — sept des douze cartes le paient, la story le dit, c'est une conséquence mécanique de l'attribution des couleurs. **`red` n'est exigé par rien.** Le développeur l'écrit lui-même — *« `red` n'a aucune carte aujourd'hui »* — et le signale en deuxième point à relire. C'est honnête, et c'est **une décision de jeu prise sans arbitrage** : ajouter une couleur jouable que rien n'emploie.

**Et `maxRange: 4` ?** Mêmes mesures :

| Ce que j'ai remis | `check-cards` | `npm test` |
|---|---|---|
| `maxRange: 4` | **code 0** — aucun problème dans les trois fichiers | **1 seul test tombe** : `packages/rules/default.test.ts` |

**Le retrait n'était exigé par rien.** On pouvait penser que `precision-shot` l'imposait, puisqu'elle vise à portée 6 — mais non : `maxRange` borne ce qu'une carte **imprime** sur une unité (`setup.ts:166`, `withinRange`), pas la portée d'un **choix**. Aucune des douze n'imprime d'unité. Le réglage lui-même existe toujours, il est testé (`rules.test.ts`), et `setup.ts` le lit ; seule sa valeur par défaut a disparu.

Ce retrait vient avec deux **renversements de règles actées** dans le PRD, tous deux dans ce lot :

- §4.1 : *« ACTÉ — Les rayons ont une portée maximale (4 cases) »* devient **« ACTÉ — aucune portée n'est plafonnée »** ;
- §6.2 : *« Armure totale plafonnée à 3 »* devient **« ACTÉ — l'armure n'est pas plafonnée »** — et celui-là n'a **aucun rapport** avec la story 3.8 : aucune des douze cartes ne touche à l'armure.

`Docs/architecture.md` et `Docs/commandes.md` ont été alignés sur le premier.

**Un ajout de couleurs change-t-il l'équilibre de l'installation ?** Non, et c'est vérifiable sans test : `setup` ne lit `rules.colors` nulle part pour répartir quoi que ce soit — le plafond de cristaux, la main de départ et le stock de cristaux gris sont des nombres indépendants de la longueur de la liste. La liste sert à valider une consécration et le prix d'une carte. J'ai lancé l'exemple d'installation de `Docs/commandes.md` : il sort inchangé, code 0.

**`default.test.ts` épingle-t-il sur des littéraux ?** Oui, correctement. Il écrit `expect(defaultRules).toEqual({ colors: ['white', 'blue', 'black', 'green', 'red'], crystalCap: 10, … })` — des valeurs en clair, pas une relecture du JSON par lui-même. C'est bien ce test, et lui seul, qui tombe dans les trois mesures ci-dessus : il fait son travail. En revanche `classes.test.ts:139` ne vérifie que les couleurs **employées** (constat 5), donc `red` n'est tenu que par `default.test.ts`.

> **À trancher par l'utilisateur, trois décisions de jeu :**
> 1. **`red` dans les couleurs par défaut** alors qu'aucune carte ne l'emploie *(déclaré)*.
> 2. **`maxRange: 4` retiré** des réglages par défaut, et le plafond de portée du PRD §4.1 renversé *(non déclaré)*.
> 3. **Le plafond d'armure de 3 retiré** du PRD §6.2 *(non déclaré, et sans rapport avec la story)*.

---

## § 2 — L'objet de case

### Les façons d'arriver sur une case, une par une

La story en annonce **dix** ; le compte rendu en annonce **dix dont neuf câblées** ; l'en-tête d'`items.ts` en annonce **neuf, l'installation comprise** (constat 11). Voici ce que j'ai trouvé en cherchant moi-même **tous** les endroits du code de production où une unité se retrouve sur une case qu'elle n'occupait pas — `grep` sur `.moveUnit(`, `.swapUnits(`, `.withUnit(` :

| # | La façon d'arriver | Où le code décide | `sprang` appelé ? | Joué par un test ? |
|---|---|---|---|---|
| 1 | **elle marche** *(un pas)* | `activation.ts:176` `moveUnit` → `:187` | ✅ | ✅ *« kills the first enemy minion that WALKS in »* |
| 2 | **elle marche en ligne** *(le Cavalier, `IN_LINE`)* | même ligne, même appel | ✅ | ❌ **aucun test** |
| 3 | **l'ami que le Voleur déplace** *(`swapsWithFriend`)* | `activation.ts:176` `swapUnits`, case `action.from` | ✅ | ✅ *« springs on the friend a Thief displaces »* |
| 4 | **l'Escorte qui s'écarte** *(`letsHeroThrough`)* | `activation.ts:120-121`, **même branche `trading`** | ✅ | ❌ **aucun test** |
| 5 | **le héros qui échange sa place** *(cases 3 et 4, côté héros)* | `activation.ts:187`, case `action.to` | ✅ | ✅ *(le même test que 3)* |
| 6 | **l'Escorte qui suit** *(`followsHero`)* | `activation.ts:277` → `landed` → `:187` | ✅ | ✅ *« springs on the Escort that FOLLOWS its hero »* |
| 7 | **une invocation** | `spell.ts:313` | ✅ | ✅ *« springs on a creature SUMMONED onto it »* |
| 8 | **une téléportation** | `spell.ts:347` | ✅ | ✅ *« does not spring on a hero TELEPORTED onto it »* — en négatif seulement, mais **aucune carte ne téléporte autre chose qu'un héros** (`Effect` impose `who: 'hero'`), donc le cas positif est inatteignable aujourd'hui |
| 9 | **une poussée** | `spell.ts:361` | ✅ | ✅ *« springs on a minion PUSHED onto it »* **et** *« never touches a hero PUSHED onto it either »* |
| 10 | **un échange de places par carte** *(deux arrivées)* | `spell.ts:375` `[b, a]` | ✅ | ✅ *« springs on each of two units that TRADE places »* |
| — | **l'installation** | `setup.ts:114` et `:134` | ❌ | sans objet — `setup` part de `Board.empty()`, aucun objet ne peut y être |

**Il y en a donc dix, et non neuf, et les dix passent toutes par `items.ts`.** Je n'ai trouvé **aucun endroit oublié** : les trois autres appels à `withUnit` du moteur ne sont pas des arrivées — `activation.ts:331` repose le survivant d'un coup sur **sa propre case**, `activation.ts:391` et `spell.ts:482` tournent un tireur **sur place**, `with-rules.ts:39` et `in-force.ts:109` refabriquent une unité **sans la bouger**.

Deux ne sont pas jouées (constat 6), mais aucune des deux n'a de chemin propre : la 2 passe par le même `moveUnit` que la 1, et la 4 par la même branche `trading` que la 3 — `activation.ts:121` écrit `const trading = friend ?? escort;`, un seul chemin pour les deux.

**Les mutations.** J'ai modifié `items.ts` sept fois. **Les sept ont fait rougir des tests** :

| Ce que j'ai cassé | Tests tombés |
|---|---|
| l'immunité du héros supprimée | **4** |
| le camp inversé *(un piège tue les siens)* | **8** |
| l'objet reste *(il servirait deux fois)* | **6** |
| le minion survit | **6** |
| `sprung` et `killed` inversés | **7** |
| `by: item.does` → `by: arrived.id` | **3** |
| `sprung` porte le camp de la victime | **1** |

Donc : *« il agit une fois, il s'en va »* est prouvé, l'ordre `sprung` puis `killed` est prouvé, et `by: 'killer'` est épinglé sur un littéral — `expect(events[2]).toEqual({ type: 'killed', side: 'upper', id: 'orc', square: s('b2'), by: 'killer' })`.

### Un objet ferme-t-il une case ? — non, et j'ai cherché plus loin que lui

Le développeur affirme qu'un objet ne ferme aucune case et dit avoir levé le doute lui-même. **C'est vrai, et c'est vrai plus largement qu'il ne le dit.** J'ai monté deux positions identiques, l'une avec un piège en c5, l'autre sans, et comparé **dix** lectures du plateau :

| Ce que j'ai lu sur c5 | Sans l'objet | Avec l'objet |
|---|---|---|
| `occupied` | `false` | `false` |
| `moveCost` *(le coût de sortie)* | `1` | `1` |
| `blocksSight` | `false` | `false` |
| `cover` *(un abri)* | `false` | `false` |
| `blocksMovement(lower)` | `false` | `false` |
| `terrainAt` | `undefined` | `undefined` |
| `controlOfSide(UPPER)` | vide | vide |
| `reachableFrom` du garde voisin | b3,b4,b5,c3,c5,d3,d5 | **identique** |
| `escapesOf` du héros | c3,c5,d3,d5,e3,e4,e5 | **identique** |
| `isInCheck` du héros | `false` | `false` |

**Un objet ne change rien à ce que le plateau calcule.** Et le test de la story va plus loin : huit pièges tout autour d'un héros ne changent ni son échec, ni ses cases de fuite, ni l'acculé.

**Le seul endroit où ça se retourne contre le joueur** est `must: ['empty']` : `target.ts:174` écrit `board.unitAt(square) === undefined && !board.blocksMovement(side).has(square)` — un objet n'y entre pas, donc **une case qui cache un piège est « vide »**. J'ai joué le coup : un second piège posé sur le premier passe, coûte un cristal, et le premier disparaît sans un mot (constat 13).

### Un objet survit-il au plateau en vigueur ?

Oui, et le test le tient. J'ai cassé la ligne pour voir : couper le report des objets dans `withUnit` fait tomber **17 tests** dans cinq fichiers, dont `in-force.test.ts` ; dans `withoutUnit`, **13 tests**. Et les cinq `with*` du plateau sont tous couverts :

| Ce que j'ai cassé | Tests tombés |
|---|---|
| `withUnit` perd les objets | **17** |
| `withoutUnit` perd les objets | **13** |
| `withTerrain` perd les objets | **1** |
| `withoutTerrain` perd les objets | **1** |
| `withFreed` perd les objets | **1** |
| `items()` rendu dans l'autre sens | **2** |
| `ITEM_KINDS` vidé | **23** |

**ADR-15 est respecté** : j'ai lu la liste complète des champs de `Match` (`match.ts`) — aucun plateau en vigueur n'y est rangé, et `grep boardInForce packages/engine/src/match/match.ts` ne trouve rien. Le plateau en vigueur reste calculé à la demande.

### L'objet et la notation

Tout tient, et j'ai essayé les cas que la story ne liste pas :

| Ce que j'ai écrit | Ce que le moteur a répondu |
|---|---|
| `b2:killer@lower g7:killer@upper …` | relu à l'identique, les deux camps retrouvés |
| un objet **et** une unité sur la même case | `c4:killer@upper c4:guard@lower/cross:1 …` → relu à l'identique |
| un objet **et** un terrain **et** une unité, tous trois sur c4 | `c4:cost-2 c4:killer@upper c4:guard@lower/…` → relu à l'identique |
| `c4:killer@lower/hero` *(un trait écrit sur un objet)* | **refusé** — *« no such camp "lower/hero" »* |
| `c4:killer@nobody` | **refusé** — *« no such camp "nobody" »* |
| `c4:killer@lower c4:killer@lower` *(deux objets)* | **refusé** — *« square c4 hides an object twice »* |
| `c4:freezer@lower` *(un mot inconnu)* | lu comme une **unité** nommée `freezer`, ce qui est le bon comportement : seuls les mots réservés font un objet |
| une carte dont l'`id` est `killer` | **refusée** par le validateur — *« killer is the word of a case object: no card carries it »* |

Les cinq mutations de `notation.ts` sont toutes tuées, y compris le garde-fou du doublon et celui du camp inconnu.

### Deux objets, le poseur qui meurt, le héros adverse

- **Deux objets sur une même case** : impossible — `withItem` remplace, et la notation refuse le doublon.
- **Le poseur meurt** : l'objet **reste**. Je l'ai vérifié — un `Item` ne porte que `does` et `side`, aucun lien vers l'unité ; retirer l'unité du camp bas laisse `{"does":"killer","side":"lower"}` en place. Correct, et **aucun test ne le dit**.
- **Le héros adverse marche dessus** : il ne meurt pas et l'objet reste. Deux tests le disent — marchant dessus, et **poussé** dessus —, et retirer `if (arrived.hero === true)` fait tomber 4 tests. C'est le test qui devait mordre, et il mord.
- **Le piège de la 3.2** *(une pièce neuve qui reprend l'identifiant d'une morte)* : **sans objet ici**. Un objet de case ne porte aucun identifiant d'unité, donc rien à hériter.

### La commande

J'ai lancé l'exemple du compte rendu, mot pour mot. Il sort exactement ce qu'il annonce :

```
> move:c2:c3
lower moves pike from c2 to c3
upper's object on c3 springs, and is gone
killer kills pike on c3
lower spends 1 activation — 0 left
```

**Mais aucun test ne le retient, et `Docs/commandes.md` n'en dit rien** (constat 1). Le compte rendu reconnaît qu'aucune grille ne donne de symbole à un objet — un manque mineur et assumé — mais pas que le test annoncé n'existe pas, ni que la documentation n'a pas été faite.

---

## § 3 — L'ordre des deux déclenchements d'un échange de places

C'est le point qui gêne le plus le développeur. **L'ordre est écrit, et il est prouvé** — c'est son commentaire qui est faux.

**La position montée par le test**, et ce que le moteur a répondu :

```
b2 : un piège du camp haut, et le garde du camp bas dessus
g7 : un piège du camp haut, et le mêlée du camp bas dessus
Le camp bas joue Permutation sur b2 et g7.
```

Les deux pièges se déclenchent, et le test épingle l'ordre **sur des littéraux** :

```ts
expect(events[4]).toEqual({ type: 'killed', side: 'lower', id: 'guard', square: s('g7'), by: 'killer' });
expect(events[6]).toEqual({ type: 'killed', side: 'lower', id: 'melee', square: s('b2'), by: 'killer' });
```

Le garde partait de b2 et meurt sur **g7** : c'est donc la case `b` qui se déclenche d'abord. **J'ai remplacé `[b, a]` par `[a, b]` dans `spell.ts:375` : un test tombe.** L'ordre n'est pas un hasard qui passerait dans les deux sens — il est tenu.

**Ce qui reste à trancher est le choix lui-même, et le commentaire.** `[b, a]` veut dire « la pièce qui venait de `a`, d'abord » : vu comme ça, l'ordre suit les **pièces** dans l'ordre que la carte les nomme, ce qui se défend très bien. Mais `a` et `b` sont des **cases** dans ce bloc, donc le commentaire *« The order is written — `a` then `b` »* dit le contraire du code (constat 8). Soit on écrit `[a, b]` et le commentaire devient vrai, soit on garde `[b, a]` et on écrit *« la pièce qui venait de `a` d'abord, donc la case `b` »*.

**Le premier déclenchement tue-t-il ce que le second devait tuer ?** Non, et c'est structurel : `sprangOnAll` enchaîne les cases, chacune lue sur le plateau que la précédente a laissé, et `sprang` ne touche **que la case qu'on lui donne**. Tuer la pièce arrivée sur `b` ne retire rien de `a`. J'ai monté le cas où une seule des deux cases porte un piège : c'est bien la pièce arrivée sur cette case qui meurt, l'autre vit — c'est ce que mesure la mutation « `swapPlaces` ne déclenche rien » (1 test tombe) et celle de l'ordre.

**Le même problème existe-t-il pour le Voleur et pour l'Escorte qui s'écarte ?** Oui, et **les trois passent par le même endroit**, ce qui est le point fort de la livraison. Le Voleur et l'Escorte passent tous deux par `activation.ts:121` (`const trading = friend ?? escort;`), donc par la même liste écrite à la ligne 186 :

```ts
const landings = [action.to, ...(trading === undefined ? [] : [action.from]), ...brought.landed];
```

L'ordre y est aussi écrit : la case d'arrivée du héros, puis la case qu'il quitte *(où l'ami est déplacé)*, puis les Escortes. Il est joué par le test du Voleur ; il ne l'est pas par un test de l'Escorte qui s'écarte (constat 6).

---

## § 4 — Les douze sorts : joué, ou seulement validé ?

Le reproche qui a produit le bloquant de la review 3.6 ne se reproduit pas. **Les douze sont joués**, pas seulement passés au validateur — carte payée, choix donnés, effet lu sur le plateau. Le tableau, avec pour chacun la preuve que j'ai exécutée.

| Sort | Joué ? | Sur des littéraux ? | La preuve que j'ai exécutée |
|---|---|---|---|
| `push-back` **2 blanc** | ✅ deux fois | ✅ `{ type: 'pushed', side: 'upper', id: 'orc', from: s('d3'), to: s('d4') }` | retirer `role: minion` du *tir* de précision fait rougir ; le test « pousse un héros » lit `unitAt('g4')?.hero === true` |
| `snare` **2 blanc** | ✅ posé **et** déclenché | ✅ `{ does: 'killer', side: 'lower' }`, et `killed … by: 'killer'` | prix 2 → 5 : **1 test tombe** · `must` sans `homeZone` : **1 test tombe** · 7 mutations d'`items.ts` : **7 tuées** |
| `retreat` **1 bleu** | ✅ | ✅ `unitAt(s('b4'))?.hero === true`, et `'badChoice'` vers f2 | la condition `awayFromEnemies` est éprouvée dans les deux sens |
| `second-wind` **2 bleu** | ✅ trois tests | ✅ `{ shape: 'ray', range: 3, facing: 'w' }` et les **huit** directions une par une | voir §5 — la direction imprimée est supprimée, et `turnsOne = false` fait tomber **3 tests** |
| `hunters-eye` **2 bleu** | ✅ | ⚠️ **le chiffre n'est pas mesurable** | **+2 → +1 : 0 test tombe. +2 → +5 : 0 test tombe** (constat 3). La durée, elle, est tenue : un `endTurn` est joué et la portée revient |
| `precision-shot` **3 vert** | ✅ deux tests | ✅ `{ type: 'killed', side: 'upper', id: 'orc-3', square: s('d7'), by: 'precision-shot' }` | retirer `role: "minion"` : **1 test tombe** — le héros cesserait d'être protégé |
| `force-wall` **2 blanc** | ✅ deux tests | ✅ `blocksMovement`, `cover`, puis `terrainAt(c5)?.rangeBonus === 1` après deux prises de main | `turns: 2 → 9` : **1 test tombe** · la colline rendue est prouvée en jouant deux `endTurn` |
| `frost-chains` **2 blanc** | ✅ les **deux** moitiés | ✅ `frozen === true` **et** les quatre cases tenues passent de `['e4','f3','f5','g4']` à `[]` | ⚠️ `cannotAct` `turns: 2 → 9` : **0 test tombe** (constat 3) |
| `dispel` **1 bleu** | ✅ | ✅ les quatre cases tenues → `[]`, et `frozen === false` *(elle fait la moitié du travail des Chaînes)* | ⚠️ `turns: 1 → 9` : **0 test tombe** — le titre promet *« until the end of your turn »* et le test ne joue jamais la fin du tour (constat 3) |
| `swap` **3 bleu** | ✅ | ✅ `unitAt(h8)?.id === 'guard'`, `unitAt(a1)?.id === 'melee'` | l'ordre des déclenchements est épinglé, §3 |
| `bolt` **3 bleu** | ✅ | ✅ la victime partie, le corps traversé toujours là, et `'badChoice'` à cinq cases | portée 4 → 3 : **1 test tombe** |
| `blink` **4 bleu** | ✅ | ✅ `unitAt(s('d4'))?.hero === true`, et `'badChoice'` sur une case tenue | `uncontrolled` éprouvé dans les deux sens |

**Ce que `Docs/classes.md` promet est-il vérifié ?** Oui, et par un test qui **lit le document** plutôt que de le recopier : `inTheDocument()` ouvre `Docs/classes.md`, en extrait les lignes de tableau, et compare les identifiants et les prix aux données. J'ai vérifié que le découpage est honnête : le document porte **exactement 6** lignes de carte sous `## Le Chasseur` et **exactement 6** sous `## Le Mage`, les mêmes identifiants que les deux JSON, dans le même ordre. Et le test se garde du cas où la lecture ne trouverait rien : `expect(written.length).toBeGreaterThan(0)`.

**Les valeurs testées sont-elles relues depuis le JSON ?** Non pour ce qui compte. Les prix viennent de `Docs/classes.md`, les effets lus sur le plateau sont écrits en clair dans les tests. Seul `priceOf()` relit le coût de la carte pour savoir combien payer, ce qui est de la mise en place, pas une assertion.

**Et « enlever du moteur la règle qu'un sort utilise » ?** Fait, et ça rougit :

| Ce que j'ai retiré du moteur | Tests tombés |
|---|---|
| un seul effet appliqué au lieu de tous | **10**, dont `classes.test.ts` |
| l'ordre des effets inversé | **4** |
| chaque effet lit la partie d'avant | **8** |
| `turnsOne` toujours faux *(Second souffle ne demande plus sa direction)* | **3** |
| le camp de l'objet posé inversé | **2** |

---

## Les garde-fous des relectures précédentes — rejoués

Aucun n'est défait. Chaque ligne est une modification que j'ai faite au moteur, et le nombre de tests qu'elle a fait tomber.

| Garde-fou | Tests tombés |
|---|---|
| `spell.ts` — n'appliquer que le premier effet | **10** |
| `spell.ts` — inverser l'ordre des effets | **4** |
| `spell.ts` — chaque effet lit la partie d'avant | **8** |
| `board.ts` — le Confesseur libère la case pour **les deux** camps | **1** (`generic.test.ts`) |
| `activation.ts` — l'armure ignorée *(un coup tue toujours)* | **6** |
| `in-force.ts` — la règle de l'Éclaireur supprimée | **5**, dont `generic.test.ts` |
| `activation.ts` — la règle de l'Escorte supprimée | **2**, dont `generic.test.ts` |
| `turn.ts` — l'attente du Chambellan jamais posée | **20** |
| le plateau en vigueur jamais rangé sur une partie *(ADR-15)* | vérifié en lisant tous les champs de `Match` — il n'y est pas |

**`caught-first.test.ts` rougit maintenant, et pour les trois fichiers.** C'était le défaut du deuxième passage de la 3.7 : il promettait de rougir et ne rougissait pas. J'ai ajouté une phrase d'erreur neuve, une fois dans chacun des trois fichiers de `RESOLVING` :

| Où j'ai mis une erreur neuve | `caught-first.test.ts` |
|---|---|
| `items.ts` *(le fichier ajouté par la 3.8)* | **rouge** |
| `spell.ts` | **rouge** |
| `target.ts` | **rouge** |

Le garde-fou tient. Le compte qu'il annonce, lui, est faux (constat 12) : onze phrases et non neuf, deux déclarées et non une. **Le point 6 du compte rendu est donc bien jugé** : faire entrer `items.ts` dans cette liste alors qu'il ne contient aucune erreur est exactement ce qui fait que le garde-fou rougit ci-dessus. C'est une bonne décision, pas une bizarrerie.

**Les listes de constantes sont épinglées.** Réduites ou vidées, elles font tomber des tests : `DOES` ramené à un mot → **37 tests** ; `PROBLEM_KINDS` vidé → 1 ; `ITEM_KINDS` vidé → **23**. Et les comptes écrits dans les titres sont justes : `DOES` porte bien **11** mots *(« are these eleven »)*, `EVENTS` en porte bien **40** *(« exactly these forty things »)*, mesurés en important les listes.

---

## § 5 — Second souffle : le défaut reproduit, et sa réparation vérifiée

**J'ai reproduit le défaut sur une copie de `71f9ea8`.** La story et le compte rendu sont exacts, et même un peu en-dessous de la vérité :

```
player asks n         -> archer looks n   REFUSED: nothingToTurn
player asks w         -> archer looks n   REFUSED: nothingToTurn
player asks s         -> archer looks n   REFUSED: nothingToTurn
player asks (nothing) -> archer looks e
```

Donc : **tous les tireurs tournaient bien vers l'est**, parce qu'« est » était écrit sur la carte, et toute direction donnée par le joueur était **refusée**. C'était pire qu'un défaut passif : la carte interdisait au joueur de choisir.

**Après la 3.8**, mesuré sur le dépôt :

| Ce que j'ai essayé | Le moteur répond |
|---|---|
| les huit directions, une par une | le tireur regarde celle qu'on demande, les huit fois *(un test boucle dessus)* |
| aucune direction | refusé, `noFacingGiven` — et la carte reste en main, les cristaux intacts |
| `'up'` | refusé, `unknownFacing` |
| une **croix** désignée *(un piquier)* | refusé, `nothingToTurn`, et le plateau inchangé |
| un **pouvoir** qui tournerait un tireur *(`usePower`)* | refusé, `noFacingGiven`, et rien n'est écrit sur l'archer |

**La carte qui voudrait deux directions : je l'ai écrite et donnée à la commande.** Elle est refusée :

```
post-and-turn      it asks for two directions: it puts a shooter down and turns one
```

Et la clé `facing` écrite sur une carte est désormais une **clé inconnue** :

```
printed-direction  no such key: facing
```

Les deux garde-fous sont tenus : supprimer la vérification « deux directions » fait tomber 1 test, supprimer celle du pouvoir en fait tomber 2.

---

## § 6 — Les deux décisions codées sans arbitrage

Le compte rendu les signale honnêtement, et les deux sont prouvées par un test.

**1. Un piège se déclenche sur une unité qu'on y pousse.** Codé en (a), la recommandation de la story. Le test est écrit et il est littéral : la suite d'événements est `['cardPlayed', 'crystalsSpent', 'pushed', 'sprung', 'killed']`, le minion n'est plus là, l'objet non plus. **C'est cohérent avec le reste du jeu** : les dix façons d'arriver sont traitées au même endroit, donc traiter la poussée autrement demanderait une exception. Et c'est cohérent avec le kit annoncé par `Docs/classes.md` — *il pousse, il tue de loin, il piège*. Le PRD §3.1 ne dit rien de l'entrée forcée, donc il ne contredit pas ce choix. Basculer en (b) coûte bien une ligne : `items.ts` est le seul endroit qui décide.

**2. Un minion à soi ne déclenche pas son propre piège, et le piège reste.** Prouvé : *« ignores its own camp, and stays in place »* vérifie que le garde est bien sur b2 **et** que l'objet y est toujours. Inverser le test du camp fait tomber **8 tests**.

- **Et le héros à soi ?** La question ne se pose pas : la condition de camp est lue **avant** celle du héros (`items.ts:44` puis `:45`), donc un héros ami est épargné deux fois. Aucun test ne joue ce cas précis, mais il n'a pas de chemin propre.
- **Une unité amie d'un autre camp ?** Question vide à deux camps, et le code tient quand même : il compare `arrived.side === item.side`, pas « est-ce un ennemi », donc il n'y a pas d'implicite à deux camps.

> **À trancher par l'utilisateur :** ces deux réponses sont des **règles de jeu**, codées sur la recommandation de la story faute d'arbitrage explicite. Elles tiennent, elles sont testées, et elles se défont chacune en une ligne.

---

## Ce qui est hors lot

Le dernier commit est `71f9ea8` et **rien de la 3.8 n'est commité**. Le tri :

**Le lot de la story 3.8** — les douze cartes et leur test, `items.ts`, les six fichiers du moteur touchés et leurs tests, les deux scripts, `Docs/commandes.md`, le glossaire `.claude/rules/language.md`, `packages/rules/default.json` et son test, et les deux fichiers de story.

**Ce qui n'appartient pas à cette story** et dort dans l'arbre de travail :

| Fichier | Ce qu'il fait vraiment |
|---|---|
| `Docs/babylon/README.md` **+183** | Un **sommaire** et un **§9 sur les animations** ajoutés à l'audit Babylon, **datés du 2026-09-28** dans le document lui-même. Aucun rapport avec la 3.8 — ni avec la 3.7 ni la 3.6. Le développeur dit depuis trois stories que ce n'est pas lui : **le contenu lui donne raison**, c'est un travail de conception 3D, et il traîne non commité depuis six jours |
| `Docs/classes.md` **+329** | **Les douze sorts n'en sont qu'une petite part.** Le gros est ailleurs : les kits du **Prêtre** et du **Druide** sont réécrits — une douzaine de cartes neuves (`awaken`, `bark`, `bequest`, `blessing`, `grove`, `necrosis`, `offering`…) et **quatre prix changés** sur des cartes hors story : `decay` 1 → 2, `elder` 5 → 4, `hardwood` 2 → 1, `recall` 2 → 1. Les deux kits de la 3.8 portent encore le titre **« PROPOSITION »** |
| `Docs/PRD.md` **+34** | Les lignes **Bleu** et **Rouge** du §9.1 · les **deux renversements de plafond** (portée §4.1, armure §6.2) · la nouvelle question ouverte « Où vont les morts » · le mot « case classe × couleur » remplacé par « croisement » |
| `Docs/architecture.md` **+21** | **L'ADR-18 est neuf** — *« Le moteur tire au sort, et la graine vit dans la partie »*, acté le 2026-10-03. Il dit lui-même qu'il appartient à la **story 3.10**. Plus l'alignement d'une note sur le plafond de portée retiré |
| `.claude/rules/parler-clair.md` **+5** | Cinq mots neufs, datés 2026-10-02 et 03, dont **« cuire »** pour Blender — même session que le README Babylon |
| `.claude/rules/build-test-dev-commands.md` | L'assouplissement de la règle d'exclusion de couverture (constat 15) |
| `planning-artifacts/EPIC-03-cartes.md` · `piste-classes-couleurs.md` | Le découpage de l'epic élargi aux stories 3.8.1, 3.9 et 3.10 ; le mot « croisement » |
| `piste-pile-des-morts.md` · `piste-rales-d-agonie.md` *(neufs)* | Deux pistes de conception, ouvertes les 2026-10-02 et 03, pour le Prêtre et le Druide noir. **Pas la 3.8** |
| `STORY-3.9-le-terrain.md` · `STORY-3.10-le-declencheur.md` *(neufs)* | Deux ébauches en ⏳ **À VALIDER**, qui disent toutes deux « rien n'est codé ». **Pas la 3.8** |

**Et `STORY-3.8.1-la-table-de-jeu.md` ?** C'est bien une **autre story**, en ⏳ À VALIDER, écrite le 2026-10-02, et **elle ne chevauche pas le lot relu** : elle propose une commande qui garde une partie en cours pour la jouer coup par coup des deux camps. Rien de son contenu n'est implémenté ici — `scripts/` n'a reçu que `reportFor` et la lecture de plusieurs fichiers de cartes. Le seul lien est que l'ADR-18, écrit pour la 3.10, cite la 3.8.1 comme bénéficiaire du rejeu déterministe.

---

## Ce qui est bien fait

- **L'objet de case est un bon morceau de conception.** Un quatrième habitant du plateau, reporté par les cinq `with*`, écrit dans la notation, et **un seul endroit qui décide** pour les dix façons d'arriver. Les sept mutations d'`items.ts`, les sept de `board.ts` et les cinq de `notation.ts` sont toutes tuées : dix-neuf sur dix-neuf.
- **Les douze sorts sont vraiment joués.** Le défaut de la 3.6 n'est pas reproduit, et le test confronte les prix au **document** au lieu de les recopier.
- **Le défaut de Second souffle est réel, trouvé par le développeur lui-même, et réparé.** Je l'ai reproduit sur `71f9ea8` : tous les tireurs tournaient vers l'est, et le joueur était refusé. Les huit directions sont maintenant jouées une par une.
- **Les cinq mesures annoncées sont exactes au chiffre près**, y compris le « 1182 avant » que j'ai mesuré moi-même.
- **`caught-first.test.ts` rougit enfin** — le défaut du deuxième passage de la 3.7 est réparé, et le fichier neuf y est entré de son plein gré, ce qui était la bonne décision.
- **Les doutes levés plutôt que délégués sont des vrais doutes**, et les deux réponses sont bonnes : l'objet survit au plateau en vigueur, et il ne ferme aucune case — j'ai vérifié dix lectures du plateau, pas trois.
- **Le compte rendu est honnête là où il parle.** Les écarts 1, 3, 4, 5, 6 et 7 sont exacts, et la section « ce sur quoi je demande d'insister » a visé juste six fois sur six. C'est son **silence** sur `maxRange` et sur la commande qui coûte, pas ce qu'il dit.

## Ce que je recommande

1. **Écrire les deux choses manquantes de la commande** *(constat 1)* : un test qui lance `show-board` sur une position avec un piège et sur un `play` qui en déclenche un — l'exemple du compte rendu est déjà prêt —, et le paragraphe de `Docs/commandes.md` qui explique `b3:killer@lower`.
2. **Trancher les trois décisions de jeu du §1** : `red` sans carte, le plafond de portée retiré, le plafond d'armure retiré. Les deux dernières ne sont déclarées nulle part.
3. **Corriger le compte rendu** : déclarer le retrait de `maxRange: 4`, et lister les fichiers livrés en entier *(constats 2 et 9)*.
4. **Tuer les six mutations survivantes** : les quatre chiffres de cartes *(déplacer l'archer d'`hunters-eye` loin du bord, jouer la fin du tour pour `dispel` et `frost-chains`)* et les deux garde-fous du `lay` *(une carte dont le `where` vise une unité, une carte avec une clé de trop)*. **Les rejouer après correction**, et montrer qu'elles tombent.
5. **Corriger le titre de `classes.test.ts:139`** — trois couleurs, pas quatre *(constat 5)*.
6. **Corriger les trois endroits où le mot ne suit pas le code** : le commentaire `a` puis `b` de `spell.ts:371`, l'en-tête d'`items.ts` qui affirme que l'installation appelle `sprang`, et le commentaire de `Terrain` qui a glissé sur `KILLER` *(constats 8, 10, 11)*.
7. **Ajouter `hunter.json` et `mage.json` aux `exports` de `packages/cards/package.json`** *(constat 7)*.
8. **Jouer les deux façons d'arriver qui manquent** : l'Escorte qui s'écarte, et le pas en ligne du Cavalier *(constat 6)*.
9. **Remettre d'aplomb le compte des phrases** — onze, neuf devancées, deux déclarées — dans `problems.ts` et dans le glossaire *(constat 12)*.
10. **Faire confirmer à l'utilisateur** la citation du 2026-10-02 qui a servi à assouplir `build-test-dev-commands.md`, et décider du sort des fichiers hors lot — en particulier `Docs/babylon/README.md`, qui traîne depuis trois stories *(constat 15)*.
11. **Au moment du commit** : bumper la racine en **`0.20.0`** et stager `package.json` avec le lot *(constat 16)*.

---

### Hygiène de cette relecture

Tout a été mesuré dans une **copie complète du dépôt hors du dépôt**, `node_modules` compris, et **`npm install` n'y a jamais été lancé**. Les liens du vrai dépôt sont **inchangés** :

```
cards  -> ../../packages/cards
engine -> ../../packages/engine
rules  -> ../../packages/rules
```

Les 51 modifications faites pour éprouver les tests l'ont été dans la copie, et toutes ont été annulées : la copie est revenue à son état d'origine *(33 fichiers, 1363 insertions, 171 suppressions)* et sa suite est repassée à **1235 / 1235**. Le vrai dépôt n'a reçu aucune écriture, hors ce rapport.
