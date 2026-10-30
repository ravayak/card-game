# Compte rendu · STORY 4.1.4 — Les cartes versionnées, et d'où elles viennent

## Statut : ✅ **DONE** — le 2026-10-28, review close par l'agent de relecture

---

## En une phrase

**Une partie n'emporte plus les 38 cartes du jeu dans son `match.json` : elle emporte la liste de celles dont elle se sert, avec leur numéro de version** — et les cartes sont lues par une couche, `CardStore`, qui lit un dossier aujourd'hui et pourra lire une base demain.

---

## La mesure qui résume la story

Une partie à deux héros, **sans aucune carte jouable** :

| | avant | après |
|---|---|---|
| `match.json` après `start` | **~900 lignes · 18 301 octets** | **12 lignes · 231 octets** |
| le même après `lower deck snare,bolt,archer` | idem | **29 lignes · 423 octets** |

*(Mesuré à la main le 2026-10-28, dans un dossier détourné — le « avant » est le fichier de la recette de l'utilisateur, celui qui a déclenché la story.)*

---

## Les fichiers livrés

### Neufs

| Fichier | Son rôle |
|---|---|
| `packages/cards/<carte>/1.json` | **38 dossiers**, un fichier chacun — la migration des cinq fichiers plats |
| `packages/simulation/src/card-store.ts` | `CardRef`, `CardStore`, `cardStore()`, `catalogueOf()`, `cardsOnDisk()` |
| `packages/simulation/src/card-store.test.ts` | 15 tests — les versions, la cascade, le filtre, le disque |
| `packages/simulation/src/versions.test.ts` | 7 tests — **le test qui tient la story** et son cas témoin |

### Modifiés — le code

| Fichier | Ce qui change |
|---|---|
| `packages/engine/src/cards/card.ts` | `Card.heroClass?` · `Card.brings?` · `Brings` · `BringsFilter` · `fits()` |
| `packages/engine/src/cards/problems.ts` | `bringsNobody` · `bringsInCircles` · `bringsNothing` · la classe vérifiée |
| `packages/simulation/src/home.ts` | `CARDS` · `cardRoots()` · `cardsNamed()` |
| `packages/simulation/src/saved-match.ts` | `SavedCards` · `cardsOfMatch()` · `pinned()` · `cardsInPlay()` rend des **ids** · `withDeck` demande au store · `matchOf`/`whatLineDid`/`playOn`/`shown`/`fullReplay` prennent les cartes · `Context.store` · `Replaying.store` · `cardsOf` imprime la version |
| `packages/simulation/src/on-disk.ts` | `theCards()` remplace `KITS` · les deux contextes portent le store |
| `scripts/check-cards.ts` | lit **tout le catalogue en une fois**, par le store |
| `packages/cards/package.json` · `packages/simulation/package.json` | les exports du premier · `@card/cards` retiré du second |

### Modifiés — la documentation

`Docs/architecture.md` *(**ADR-20**, neuf)* · `Docs/moteur/reference.md` *(§6 les deux clés, §8 les 23 problèmes)* · `Docs/commandes/match.md` *(ce que `cards` contient, `show deck`)* · `Docs/commandes/check-cards.md` · `.claude/rules/language.md` *(six entrées de glossaire)* · `.claude/rules/project-structure-module-organization.md`

---

## Les mesures annoncées — toutes relancées le 2026-10-28, après la dernière modification

| La commande | Le résultat |
|---|---|
| `npm test` | **57 fichiers · 2 225 tests · 0 échec** *(55 et 2 183 avant la story)* |
| `npm run coverage` | **100 %** — 3 777 instructions, **2 563 branches**, 622 fonctions, 3 215 lignes |
| `npm run typecheck` | 0 |
| `npm run typecheck:engine` | 0 |
| `npm run lint` | 0 |
| `npm run build` | `✓ Compiled successfully`, `ƒ /simulation` |
| `npm run check-cards` | `packages/cards/` — `no problem in 38 cards` |

> ### ⚠️ Ces deux lignes étaient fausses, et la relecture avait raison *(constat 1)*
>
> Ce que j'avais écrit : *« 2 219 tests, couverture 100 % — 3 770 / 2 557 / 620 / 3 209 »*. La relecture a relancé `npm run coverage` **deux fois** et obtenu **99,96 % de branches (2 559/2 560)**, donc la commande en **erreur** — et des totaux qui ne sont pas les miens.
>
> **Les deux faits, séparément :**
>
> 1. **La branche nue était réelle.** `saved-match.ts` : `v === undefined ? id` — l'affichage d'une partie d'avant la story. C'est le point 4 de ma recette à la main, et *une mesure faite une fois n'est pas un test*. **Deux tests l'écrivent maintenant**, avec leur cas témoin.
> 2. **Mes totaux n'ont pas été pris sur l'arbre remis**, contrairement à ce que le titre de cette section affirmait. Les chiffres ci-dessus le sont, après la dernière modification du 2026-10-28 — et le tableau des constats, plus bas, dit ce qui a bougé depuis.

---

## Les mutations — la ligne cassée, les rouges **par leur nom**

> ⚠️ **Ce tableau a été récrit le 2026-10-28** *(constats 6 et 10)*. L'ancienne version donnait un nombre de rouges **sans dire comment la ligne avait été cassée** : trois de ses chiffres ne se reproduisent pas, et la relecture a eu raison d'écrire qu'*« un tableau de mesures qu'on ne peut pas refaire n'est pas une mesure »*. Les comptes ci-dessous sont **ceux de la relecture**, qui a cassé chaque ligne elle-même ; là où ils diffèrent des miens, c'est le sien qui est écrit, et le mien est rappelé à côté.

| La ligne cassée — **le texte exact** | Rouges | Annoncé | Nommément |
|---|---|---|---|
| `newest()` : `Math.max` → `Math.min` | **4** | 4 ✅ | *« is the greatest number of its folder »* · *« is read from one folder per card »* · *« adds a version without hiding the committed one »* · *« IS taken by a match begun after it »* |
| `pinned()` : `return { ...saved, cards: [] }` | **20** | *14 — non reproduit* | les 7 de `versions.test.ts`, les 5 de `where`, *« says what the chamberlain is waiting for »*, *« replays a match after the card has been dropped »*, trois de `full`, *« show, in both commands »*, *« the whole case, the way the story writes it »* |
| `cardsOfMatch` : `store.read(store.latest(refs.map((r) => r.id)))` au lieu de `store.read(refs)` | **3** | 2 — *la relecture en a eu 2 en cassant la ligne autrement ; celle-ci déroule aussi les `brings`, d'où le troisième rouge* | *« does not change that match — it replays the version it wrote down »* · *« says so when the version a match named has been deleted »* · *« freezes what a drawing card may draw »* |
| `read()` : `return catalogue.get(id)?.get(newest(...))` au lieu de refuser une version absente | **2** | 2 ✅ | *« says so when a version has been deleted, instead of failing silently »* · son jumeau de bout en bout |
| `cardsOfMatch` : la branche `every(isRef)` retirée, les corps ne sont plus lus | **2** | 2 ✅ | *« hands the engine the bodies it carries »* · *« still replays, board and deck alike »* |
| `cardsOfMatch` : `return store.everything()` | **3** | *6 — non reproduit* | *« is told apart from the new form by what its entries carry »* · les deux centraux de `versions.test.ts` |
| `latest()` : la boucle de cascade ne fait qu'un tour | **1** | *6 — non reproduit* | *« comes along in cascade, and not only the first step »* |
| `problemsWith` : `bringsNobody` n'est plus levé | **1** | 1 ✅ | *« refuses a card it brings that nothing answers »* |
| **`read()` : `const grown = this.latest(refs.map((r) => r.id))`, puis lire `grown`** *(2026-10-28)* | **8** | — | dont *« resolves a shape ONCE »* **à sa ligne 113** et *« freezes what a drawing card may draw »* — les deux assertions récrites du constat 7 |
| **`cardsOf` : `return \`${id} v${v}\``, la branche sans version retirée** *(2026-10-28)* | **1** | — | *« shows its cards by their name alone, because nothing wrote a version down »* |

> ### ⚠️ La mutation que j'avais déclarée impossible — **la relecture l'a écrite, et j'avais tort**
>
> Ce que j'avais écrit : *« Il n'y a aucune ligne à casser : rien ne résout quoi que ce soit au tirage. »* **Je ne l'avais pas essayé.** La règle du dépôt est littérale — *« on n'écrit jamais intestable, impossible, aucun test ne pourrait : on écrit ce qu'on a essayé et ce que ça a donné »*, et *« l'essai passe avant le motif »*.
>
> **Ce qui a été essayé, et ce que ça a donné.** La ligne suivante, dans `cardsOfMatch` :
>
> ```ts
> return saved.cards.every(isRef) ? store.read(store.latest((saved.cards as readonly CardRef[]).map((ref) => ref.id))) : (saved.cards as readonly Card[]);
> ```
>
> Elle résout les versions **et** les `brings` sur le catalogue du jour. **Trois tests rougissent**, et le troisième est celui dont il s'agit : *« freezes what a drawing card may draw, so a bigger catalogue changes nothing »*, à sa ligne **193** —
>
> ```
> AssertionError: expected [ 'caller', 'wolf', 'cub' ] to deeply equal [ 'caller', 'wolf' ]
> ```
>
> **La règle était bien tenue ; c'est ma phrase qui était fausse.** Elle est retirée.

---

## Ce que j'ai vérifié moi-même, et comment

**Dans un dossier détourné** (`CARD_SIMULATION`), à la main, le 2026-10-28 :

1. `start` → `"cards": []`, **12 lignes**. Puis `lower deck snare,bolt,archer` → trois `CardRef`, **29 lignes**.
2. Écrit un `cards/archer/2.json` à la main, coût 9. Puis, **dans la même session** :
   - la partie d'hier : `show deck lower` → `hand snare v1, bolt v1, archer v1` ;
   - une partie **neuve**, même position, même pioche → `hand archer v2`.
   C'est la story entière, vue à l'œil.
3. Un `match.json` qui nomme `archer v7` → `archer v7 is gone: a version is never deleted`, **et pas une pile d'appels**.
4. Le même `match.json` remis à **la forme d'avant la story** (les corps entiers, 82 lignes) → il se rejoue, et `show deck` imprime les noms **sans version**, ce qui est la réponse honnête : rien ne l'a écrite.
5. La migration des cinq fichiers, vérifiée **carte par carte avant de les supprimer** : 38 cartes, `heroClass` conforme au fichier d'origine pour les quatre classes et absente pour les 17 communes, **0 écart sur les corps**.
6. `packages/simulation/matches/` : vide à la fin. Rien laissé.

---

## Les constats de la relecture — ce qui a été fait le 2026-10-28

*La relecture a rendu **douze constats, dont quatre bloquants**. L'utilisateur a dit d'ignorer le constat 3 — la partie disparue de `packages/simulation/matches/` : ses mots, le 2026-10-28, « on s'en fout complètement de cette partie, tu peux ignorer ça ».*

| # | Le constat | Ce qui a été fait | Ce qui le tient |
|---|---|---|---|
| **1** | 🔴 `npm run coverage` échoue — `saved-match.ts` : la branche `v === undefined ? id` n'est tenue par aucun test, et mes totaux ne sont pas ceux de l'arbre | **deux tests écrits** : la partie d'avant la story imprime `snare, bolt` **sans** ` v1`, et son **cas témoin** imprime `snare v1, bolt v1`. Les quatre totaux sont refaits | *« shows its cards by their name alone »* — 1 rouge, nommément, en cassant la ligne |
| **2** | 🔴 quatre phrases de refus de `card-store.ts` ni documentées ni surveillées | les quatre sont dans **`Docs/commandes/match.md`**, sous un titre à elles — *« Ceux qui viennent du dossier des cartes »* —, et `packages/simulation/src/card-store.ts` est entré dans `REFUSING` : `FILES_WATCHED` **4 → 5**, `SENTENCES_WATCHED` **73 → 77**, **mesurés** | `documented-errors.test.ts` : retirer le fichier de `REFUSING` rougit, et chacune des quatre phrases est confrontée au document |
| 3 | 🔴 la partie de l'utilisateur a disparu de `matches/` | **écarté à sa demande.** Je ne peux pas dire qui l'a effacée ; je n'ai lancé aucune commande hors `CARD_SIMULATION`, et je ne le prouve pas davantage que la relecture | — |
| **4** | 🔴 cinq suppressions stagées sans demande | **dé-stagées** — `git restore --staged packages/cards/{druid,generic,hunter,mage,priest}.json`. L'index est vide ; les cinq fichiers restent supprimés **dans l'arbre de travail**, ce qui est la migration | `git status --short \| grep -c '^D '` → **0** |
| 5 | 🟠 l'exemple de `Docs/commandes/check-cards.md` ne marche pas | récrit : l'argument attend un fichier qui porte **une liste** de cartes, et un encadré montre **la sortie réelle** de l'exemple fautif, recopiée du terminal | la sortie est celle du 2026-10-28, pas écrite de tête |
| 6 | 🟠 la raison d'écartement de la mutation était fausse, et n'avait pas été essayée | le paragraphe est **remplacé** par la ligne exacte, les trois rouges et le message d'assertion | ci-dessus, dans le tableau des mutations |
| 7 | 🟠 deux assertions tautologiques | **remplacées par une relecture au travers du store** — `cardsOfMatch(before, cardsOnDisk())` et `after.read(taken)`, sur le catalogue **grossi** | la mutation de `read()` : **8 rouges**, dont les deux lignes récrites, aux lignes 113 et 193 |
| 8 | 🟠 `bringsNothing` à la place de `doesNothing`, écart non déclaré | **déclaré** *(écart 10 ci-dessous)*, et la story est corrigée avec la raison | — |
| 9 | 🟡 trois commentaires citent des fichiers supprimés | repointés : `grove/1.json`, `hardwood/1.json`, `awaken/1.json` pour le mot du Druide ; `cycle/1.json` ; `snare/1.json` | `grep` sur `cards/druid.json` et `cards/hunter.json` hors archives : **aucun** |
| 10 | 🟡 trois comptes de rouges non reproductibles | le tableau des mutations porte désormais **le texte exact de chaque ligne cassée**, et les comptes de la relecture | — |
| 11 | 🟡 `where` et `show` peuvent dessiner deux plateaux | **resserré** : le plateau de la partie, plus la carte demandée seule. ⚠️ **Et je dis ce que ça vaut** : en remettant la ligne large, **zéro test ne rougit** — c'est un danger retiré, pas un défaut visible réparé *(écart 3 ci-dessous)* | rien ne le tient, et c'est écrit |
| 12 | 🟡 `cardsOf(..., written: SavedCards = [])` : valeur par défaut inemployée | **retirée** ; l'unique appelant passait déjà `saved.cards` | `npm run typecheck` → 0 |

**Les trois arbitrages**, pour mémoire : `brings` dans le moteur **accepté** *(et `fits()` avec lui, que je n'avais pas déclaré)* · les pièces de la position **acceptées**, comme défaut réparé et non comme décision · la mutation *« impossible »* **refusée**, à juste titre.

**Rien n'a été commité, et je ne touche à aucun des trois statuts** *(`.claude/rules/story-workflow.md`)*.

---

## Les écarts par rapport à la story — **dix, et chacun avec sa raison**

### 1. ⚠️ La vérification de `brings` est dans le MOTEUR, pas dans `packages/simulation`

La story écrit : *« `brings` se lit dans `packages/simulation`, jamais dans le moteur »*.

**La résolution** y est bien — `broughtBy()`, dans `card-store.ts`. **La vérification**, elle, est dans `packages/engine/src/cards/problems.ts`, avec trois `ProblemKind` neufs.

**Pourquoi** : `check-cards` est bâti sur `problemsWith()`, qui est la seule fonction à voir **la liste entière**. Or *« cette carte en amène une qui n'existe pas »* et *« A amène B, B amène A »* sont des questions sur la liste entière. La mettre ailleurs demandait un second type de rapport à côté de `CardProblem`, et un second format de sortie pour une seule commande.

**Ce que ça coûte** : le moteur connaît la *forme* de `brings`, sans jamais la résoudre ni s'en servir — exactement comme il connaît la forme de `power` ou de `triggers`.

> ⚠️ **Et ce n'est pas que la vérification — je ne l'avais pas déclaré** *(arbitrage 1 de la relecture)*. `fits(card, filter)`, **la résolution** d'un filtre, vit aussi dans le moteur et est exportée par `@card/engine` : `broughtBy()` l'appelle depuis `card-store.ts`. C'est un prédicat **pur** — *cette carte entre-t-elle dans cette forme ?* — dont le moteur a besoin pour lever `bringsNothing`, donc le mettre deux fois aurait été pire. **La relecture l'a accepté pour cette raison**, et la phrase de la story est récrite.

**Relu par la relecture** : `packages/engine` **n'importe toujours rien** — ni `node:`, ni `require`, ni `@card/` —, `dependencies.test.ts` est vert sans avoir été touché, et `Card` n'a gagné **aucun champ d'affichage ni de `v`**.

### 2. Les pièces de la position de départ sont des cartes — **pas dans la story**

Un Chambellan posé par la position sur `c1`, dans une partie **sans pioche**, perdait son pouvoir : le moteur n'avait plus sa carte. Le plateau ne savait même plus le nommer.

`pinned()` écrit donc **les cartes des pièces de la position** en plus de celles des deux pioches. C'est un test existant qui l'a trouvé — *« says what the chamberlain is waiting for »* —, pas moi.

### 3. `<camp> where <carte>` lit la liste en jeu, pas les cartes de la partie — **resserré le 2026-10-28**

Sinon `where` ne répondait plus que sur les cartes d'une pioche — alors que le verbe sert justement à regarder **avant** de constituer une pioche.

**Ce qui a changé après le constat 11** : le plateau est désormais **celui de la partie**, et **la carte demandée seule** le rejoint, si la simulation l'offre. J'avais écrit *« je crois que c'est sans effet »* — et la relecture a eu raison de répondre que c'est *« à vérifier plutôt qu'à croire »*.

**Ce que j'ai essayé, et ce que ça a donné.** J'ai remis la ligne large et relancé la suite entière : **zéro rouge**. Donc **aucun test ne tient ce resserrage**, et voilà pourquoi — `boardInForce()` ne lit **jamais** `match.cards` *(`grep` sur `packages/engine/src/match/in-force.ts` : aucune occurrence)*. Les cartes en trop ne peuvent atteindre ni le contrôle, ni les cases de fuite, ni ce que `where` calcule : elles ne servent qu'à `power` et `triggers`, qu'un `where` ne joue pas.

**Donc ce n'est pas un défaut réparé, c'est un danger retiré** : le jour où une carte changera le plateau en vigueur, les deux verbes auraient divergé en silence. Je le déclare tel quel plutôt que de prétendre qu'un test le garde.

### 4. `cardsInPlay()` n'a pas disparu : elle a changé de type

La story disait qu'elle disparaissait. Elle rend maintenant **les identifiants** en jeu au lieu des corps, et `withDeck` s'en sert pour refuser une carte hors simulation. C'était plus petit que de la supprimer, et le sens de `cards.json` est bien celui que la story décrit.

### 5. L'ordre des cartes est désormais **alphabétique**

Un dossier n'a qu'un ordre : le sien. Trois assertions de `packages/cards/` tenaient l'ordre **éditorial** des cinq fichiers. Deux comparent maintenant sans ordre *(un objet, des listes triées)*, et la troisième épingle la liste alphabétique en clair, avec la raison écrite au-dessus.

### 6. Le test qui compare l'ancien contenu au nouveau **ne pouvait pas survivre**

La story en demandait un. Il aurait comparé à cinq fichiers qui n'existent plus ; le faire lire `git show HEAD:…` serait un test sur l'historique de git, pas sur le dépôt.

**La vérification a donc eu lieu avant la suppression** *(point 5 de la recette ci-dessus : 38 cartes, 0 écart)*, et la donnée est désormais tenue par `classes.test.ts`, `generic.test.ts`, `armies-deployed.test.ts` et `check-cards`, qui la lisent carte par carte.

### 7. `cardsOnDisk()` relit le disque à chaque appel — **aucun cache**

D8 dit *« charge tout le catalogue au démarrage »*. Ce que cette décision règle est la **synchronie** : les trois méthodes rendent des valeurs, et `answer()` n'est pas devenue asynchrone.

Un cache de module serait **faux ici** : `CARD_SIMULATION` change d'un test à l'autre, et la recette de la story écrit un `archer/2.json` **pendant** la session et attend qu'il soit vu. Trente-huit petits fichiers, à côté des fichiers de partie qu'une ligne lit déjà. **La raison est écrite au-dessus de `theCards()`.**

### 8. Les dépendances des paquets se sont inversées

`packages/simulation` ne dépend plus de `@card/cards` : il lit les dossiers **par chemin**. Et `packages/cards` déclare `@card/simulation` en **devDependency**, parce que ses trois tests lisent le catalogue par le store — ce que la règle du dépôt autorise explicitement pour un test.

### 9. Le moteur a gagné deux clés

`Card.heroClass` et `Card.brings`. **Obligatoire** : le validateur refuse toute clé qu'il ne connaît pas, donc sans elles les 38 cartes devenaient fautives. Le moteur ne lit ni l'une ni l'autre.

### 10. `bringsNothing` plutôt que `doesNothing` — **écart que je n'avais pas déclaré** *(constat 8)*

La story écrivait : *« un filtre qui ne rend aucune carte \| la carte ne ferait rien, et c'est `doesNothing` »*. Le code a créé **trois noms de problème neufs** — `bringsNobody`, `bringsInCircles`, `bringsNothing` — et `PROBLEM_KINDS` passe de **20 à 23**.

**Pourquoi** : `doesNothing` dit *« cette carte n'a ni unité ni sort »*, ce qui se corrige tout autrement. Une carte dont le filtre ne ramène rien **a** un sort ; c'est sa liste qui est vide, et la renvoyer vers `doesNothing` l'enverrait chercher au mauvais endroit.

**Pourquoi c'est un défaut quand même** : la story disait le contraire, et elle a continué à le dire. Elle est corrigée, avec la raison.

---

## Ce sur quoi je demande au relecteur d'insister

1. **L'écart n° 1** — la vérification de `brings` dans le moteur. C'est le seul endroit où j'ai sciemment pris le contre-pied d'une phrase de la story. Si la relecture la veut ailleurs, c'est `card-report.ts` qu'il faut rouvrir.
2. **`pinned()` et le radical d'un identifiant.** `archer-2` → `archer`. Une pièce dont le nom n'est **aucune** carte est ignorée en silence *(c'est le cas de `king` et `queen` des positions de test)*. Est-ce le bon choix, ou faut-il une phrase ? Je penche pour le silence : une position est libre de nommer ses pièces comme elle veut, c'est écrit dans `Docs/moteur/reference.md` §1.
3. **`cardsOfMatch` distingue les deux formes par `every(isRef)`.** Une liste **vide** satisfait `every` → elle est traitée comme des références → `store.read([])` → `[]`. C'est juste, mais ça se lit deux fois avant d'en être sûr.
4. **L'écart n° 7**, le non-cache : 38 lectures de fichier par ligne tapée, et par requête web. Je l'ai mesuré nulle part — je n'ai pas vu de lenteur, ce qui n'est pas une mesure.
5. ~~**`allOf` dans `where`**~~ — **traité le 2026-10-28** *(constat 11)*. Le plateau est celui de la partie ; la carte demandée le rejoint seule. Et j'ai mesuré ce que ça vaut au lieu de le croire : **zéro rouge** en remettant la ligne large, parce que `boardInForce()` ne lit jamais `match.cards`.
6. **Le resserrage du `where` lui-même**, du coup : rien ne le tient. S'il faut qu'un test le garde, il faudra une carte qui change le plateau en vigueur — et aucune n'existe.

---

## Ce qui n'a pas été fait

- **L'implémentation Supabase du store** — la story l'exclut explicitement : c'est la [story 5.1](./STORY-5.1-les-cartes-en-base.md), et `supabase/migrations/` est vide.
- **Aucune carte ne se sert de `brings`** — la story l'exclut aussi. La clé, la cascade et les trois refus sont écrits et éprouvés ; la première carte viendra de l'Epic 3.
- **Forcer une ancienne version dans une partie neuve** — tranché **non** par l'utilisateur le 2026-10-27.
- **La migration des parties déjà écrites** — tranché **non** (D9) : on lit les deux formes.
- ⚠️ **Et la [story 4.1.7](./STORY-4.1.7-les-parties-de-reference.md) demande une ligne de plus ici** : le jour où `packages/simulation/replays/` existera, il portera des `match.json` à migrer comme les autres. Rien n'est à faire tant que ce dossier n'existe pas ; **la lecture des deux formes les couvre déjà**.

---

## La version du dépôt

**Aucun bump.** Tout ce qui bouge est `packages/cards/`, `packages/simulation/`, `scripts/`, la documentation — et, dans le moteur, deux clés qu'aucune règle ne lit. **Rien de ce que voit le joueur ne change** *(`.claude/rules/version-bump.md`)*.

---

## Critère de fin — où il en est

| Ce que la story demande | |
|---|---|
| une partie laisse la liste des cartes qu'elle utilise avec leur version, et rien d'autre | ✅ mesuré : 29 lignes contre ~900 |
| écrire une version neuve ne change pas son rejeu | ✅ *« does not change that match »*, et à la main |
| une partie neuve prend la neuve | ✅ le cas témoin, et à la main |
| une carte qui en amène une autre emporte ce qu'il lui faut | ✅ la cascade, éprouvée sur trois niveaux |
| …et rejoue pareil après qu'on a grossi le catalogue | ✅ deux tests, avec leur cas témoin |
| les parties d'avant la story se rejouent | ✅ trois tests, et à la main |
| `npm test` · `coverage` 100 % · `typecheck` · `typecheck:engine` · `check-cards` | ✅ tous verts |
