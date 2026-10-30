# Review — STORY 4.1.4 : Les cartes versionnées, et d'où elles viennent

*Relu le 2026-10-28.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-28

Les douze constats sont traités, le onzième par une déclaration honnête plutôt que par un test, et j'ai vérifié cette déclaration moi-même. **Avant** : `npm run coverage` en erreur à 99,96 % de branches *(2 559/2 560)*, quatre phrases de refus hors de `REFUSING`, deux assertions tautologiques, une raison d'écartement fausse. **Après** : `npm run coverage` → **100 % sur les quatre mesures**, code de sortie **0** ; `card-store.ts` dans `REFUSING` avec ses quatre phrases documentées ; les deux assertions rougissent nommément à leur propre ligne quand on casse la règle qu'elles annoncent.

## Verdict de clôture : ✅ CONFORME

---

# Passe de clôture — le 2026-10-28

*Passe courte et ciblée, sur les trois points que le développeur demande, plus la mesure de couverture. Le rapport de la première passe est conservé intégralement plus bas — c'est une archive datée.*

## Les mesures, reprises

| Commande | Résultat obtenu |
|---|---|
| `npm run coverage` | ✅ **`Statements 100% (3777/3777)` · `Branches 100% (2563/2563)` · `Functions 100% (622/622)` · `Lines 100% (3215/3215)`**, **code de sortie 0** |
| `npm test` *(dans la même exécution)* | **57 fichiers · 2 225 tests · 0 échec** |

Les quatre totaux sont **exactement** ceux que le compte rendu annonce. Le constat 1 — le seul qui portait sur une commande en erreur — est fermé : la branche `v === undefined ? id` de `saved-match.ts` est tenue par un test, et par son cas témoin.

## 1. Les mutations, rejouées avec le texte exact du compte rendu

J'ai cassé chaque ligne moi-même, lancé la suite entière (`npx vitest run --reporter=json`) et relevé les rouges **par leur nom** et **par leur ligne**. Les deux fichiers mutés ont été restaurés depuis une copie prise avant le premier essai ; `md5sum` les dit identiques à l'octet *(`e9c22ac8…` pour `saved-match.ts`, `b42f5e3d…` pour `card-store.ts`)*.

### A. La mutation que le compte rendu avait déclarée impossible, et que j'avais refusée

La ligne, dans `cardsOfMatch` — le texte exact du compte rendu :

```ts
return saved.cards.every(isRef) ? store.read(store.latest((saved.cards as readonly CardRef[]).map((ref) => ref.id))) : (saved.cards as readonly Card[]);
```

**3 rouges annoncés, 3 obtenus, les trois nommés :**

| Le test qui rougit | Où | Son message |
|---|---|---|
| `does not change that match — it replays the version it wrote down` | `versions.test.ts:94:58` | `expected { white: 9 } to deeply equal { white: 2 }` |
| `says so when the version a match named has been deleted` | `versions.test.ts:115:55` | `expected [Function] to throw an error` |
| **`freezes what a drawing card may draw, so a bigger catalogue changes nothing`** | **`versions.test.ts:193:72`** | **`expected [ 'caller', 'wolf', 'cub' ] to deeply equal [ 'caller', 'wolf' ]`** |

Le message et le numéro de ligne sont **au caractère près** ceux que le compte rendu cite. Mon refus de la première passe était fondé, et la réparation l'est aussi : le compte rendu ne dit plus *« impossible »*, il donne la ligne, les trois rouges et l'assertion. C'est exactement ce que la règle du dépôt exige — *« l'essai passe avant le motif »*.

### B. La branche de l'affichage sans version — celle qui fermait le constat de couverture

La ligne, dans `cardsOf` : `return \`${id} v${v}\``, la branche sans version retirée.

**1 rouge annoncé, 1 obtenu, et c'est le bon, tout seul :**

- `a match written before the versions existed > shows its cards by their name alone, because nothing wrote a version down` — et **rien d'autre**.

C'est la preuve que demandait le constat 1 : la branche n'est plus seulement **exécutée**, elle est **éprouvée**, et par un test qui ne tient qu'à elle.

### C. La mutation de `read()` — celle qui porte les deux assertions récrites

La ligne : `const grown = this.latest(refs.map((r) => r.id))`, puis lire `grown` au lieu de `refs`.

**8 rouges annoncés, 8 obtenus :**

| Le test qui rougit | Où |
|---|---|
| `is read back exactly, so an old match plays the card it played` | `card-store.test.ts:55` |
| `says so when a version has been deleted, instead of failing silently` | `card-store.test.ts:63` |
| **`resolves a shape ONCE, so a catalogue that grows later changes nothing`** | **`card-store.test.ts:113`** |
| `is read from one folder per card and one file per version` | `card-store.test.ts:139` |
| `adds a version of a committed card without hiding the committed one` | `card-store.test.ts:155` |
| `does not change that match — it replays the version it wrote down` | `versions.test.ts:94` |
| `says so when the version a match named has been deleted` | `versions.test.ts:115` |
| **`freezes what a drawing card may draw, so a bigger catalogue changes nothing`** | **`versions.test.ts:193`** |

Les deux lignes récrites du constat 7 sont bien là, **chacune à son propre numéro de ligne** — 113 et 193, ceux que le compte rendu annonce.

## 2. Les deux assertions récrites — **elles ne sont plus des tautologies**

La seule question qui vaille : *seraient-elles encore vraies si la règle que leur titre annonce était cassée ?* **Non**, et je l'ai mesuré pour chacune.

| L'assertion | Ce que son titre annonce | Ce qu'elle lit maintenant | Cassée, elle rougit ? |
|---|---|---|---|
| `card-store.test.ts:113` — `expect(after.read(taken).map(…))` | *« résout une forme **une fois**, un catalogue qui grossit ensuite n'y change rien »* | la liste figée, **relue par le store grossi** | ✅ mutation C — `expected [ 'chaos', 'bolt', 'frost' ] to deeply equal [ 'chaos', 'bolt' ]`, **à la ligne 113** |
| `versions.test.ts:193` — `expect(cardsOfMatch(before, cardsOnDisk()).map(…))` | *« fige ce qu'une carte qui tire peut tirer »* | la partie d'hier, **relue au travers du store du jour** | ✅ mutations A **et** C — `expected [ 'caller', 'wolf', 'cub' ] to deeply equal [ 'caller', 'wolf' ]`, **à la ligne 193** |

Les anciennes lignes relisaient un tableau JavaScript déjà rendu — la forme que la règle du dépôt appelle *« une assertion qui regarde à côté »*. Les neuves repassent par le store sur un catalogue **grossi**, donc elles nomment la grandeur que la règle change et la lisent. Et chacune des deux porte, dans son commentaire, la raison de sa forme, avec le numéro du constat. **Point tenu.**

## 3. La formulation du constat 11 — **elle me suffit, et je l'ai vérifiée**

Le développeur écrit, pour le resserrage de la branche `where` : *« j'ai remis la ligne large et relancé la suite entière : **zéro rouge**. Donc **aucun test ne tient ce resserrage**, et voilà pourquoi — `boardInForce()` ne lit **jamais** `match.cards` »*, puis : *« ce n'est pas un défaut réparé, c'est un danger retiré »*.

**Les deux moitiés de cette phrase sont vraies, vérifiées séparément :**

1. **La mesure.** J'ai remis la ligne large moi-même — `const held = allOf(own, context.store.read(context.store.latest(cardsInPlay(context.inPlay, context.store))))` — et lancé la suite entière : **0 rouge, code de sortie 0**. Le fichier a été restauré, `md5sum` identique.
2. **La raison.** `grep -n cards packages/engine/src/match/in-force.ts` : **deux occurrences, et aucune n'est le champ** — un commentaire ligne 14, et l'import du module `'../cards'` ligne 22. Le plateau en vigueur ne peut donc pas voir une carte de trop.

**C'est la bonne façon de l'écrire**, et c'est précisément celle que la règle du dépôt réclame : *« on n'écrit jamais intestable, impossible, aucun test ne pourrait — on écrit ce qu'on a essayé et ce que ça a donné, la commande et sa sortie »*. Elle ne prétend pas qu'un test garde le resserrage ; elle dit que rien ne le garde, pourquoi ça ne coûte rien aujourd'hui, et ce que ça éviterait demain. **Un défaut peut rester écarté sur une raison honnête** — celle-là l'est, parce qu'elle a été essayée.

## Les constats de la première passe — où ils en sont

| # | Gravité d'origine | État |
|---|---|---|
| 1 | 🔴 | ✅ **fermé** — couverture 100 % sur les quatre mesures, code 0 ; la branche est tenue par un test nommé et son cas témoin *(mutation B : 1 rouge, et lui seul)* |
| 2 | 🔴 | ✅ **fermé** — `card-store.ts` ligne 137 de `REFUSING`, `FILES_WATCHED = 5`, `SENTENCES_WATCHED = 77`, et les quatre phrases dans `Docs/commandes/match.md:583-590` sous leur propre titre |
| 3 | 🔴 | ⚠️ **écarté par l'utilisateur**, ses mots au compte rendu : *« on s'en fout complètement de cette partie, tu peux ignorer ça »*. `packages/simulation/matches/` est vide, et je n'y ai rien laissé non plus |
| 4 | 🔴 | ✅ **fermé** — `git status --short \| grep -c '^[MADR]'` → **0**. Les cinq suppressions sont dans l'arbre de travail, ce qui est la migration elle-même |
| 5 à 10, 12 | 🟠 / 🟡 | ✅ **fermés** — déjà vérifiés et mesurés ; les trois points de cette passe en étaient les derniers morceaux ouverts |
| 11 | 🟡 | ✅ **écarté sur une raison essayée** — voir le point 3 ci-dessus. Le resserrage est fait ; ce qui n'est tenu par aucun test est **écrit comme tel** |

## Ce qui est bien fait, dans cette passe

- **Le tableau des mutations porte désormais le texte exact de chaque ligne cassée.** Les trois mutations que j'ai rejouées sont tombées sur le bon nombre de rouges, les bons noms, les bonnes lignes et, pour l'une, le même message d'assertion au caractère près. C'est la différence entre un chiffre et une mesure.
- **Le compte rendu écrit que j'avais raison là où j'avais raison**, sans arrondir : *« je ne l'avais pas essayé »*, *« c'est ma phrase qui était fausse »*, *« mes totaux n'ont pas été pris sur l'arbre remis, contrairement à ce que le titre de cette section affirmait »*.
- **Le constat 11 est la réponse modèle à un défaut qu'on écarte** : l'essai, sa sortie, la raison technique vérifiable, et le refus explicite de prétendre qu'un test le garde.

## Ce que je rends

- **Aucun fichier du projet modifié**, hors ce rapport et les trois statuts que je pose. `saved-match.ts` et `card-store.ts` sont restaurés à l'octet *(`md5sum` vérifié après chaque essai)*.
- **Rien n'est stagé ni commité.** L'index est vide, comme je l'ai trouvé.
- **`packages/simulation/matches/` est vide.** Je n'ai joué aucune partie dans cette passe ; les mutations n'ont demandé que la suite de tests.
- **Aucun serveur de développement lancé.**

## Un seul détail, qui ne vaut pas un constat

Le tableau des mutations du compte rendu abrège un nom de test — *« adds a version without hiding the committed one »* au lieu de `adds a version of a committed card without hiding the committed one`. Le test existe, il rougit bien, et son nom entier est dans le tableau de la première passe ci-dessous.

---

# Première passe — le rapport d'origine, conservé

*Ce qui suit est le rapport du 2026-10-28, avant les corrections. Son verdict ❌ était celui de ce jour-là ; le verdict de clôture est en haut.*


## Verdict : ❌ NON CONFORME

Le cœur de la story est juste et vérifié à la main : une partie n'écrit plus que `{"id":"archer","v":1}`, la partie d'hier rejoue sa v1 pendant qu'une partie neuve prend la v2, et les huit règles annoncées sont réellement tenues par des tests nommés. Mais **`npm run coverage` échoue** — un critère de fin explicite de la story —, **quatre phrases de refus neuves ne sont ni documentées ni surveillées** alors que la story l'exigeait au piège 4, **la seule partie de l'utilisateur a disparu de `packages/simulation/matches/`**, et **cinq suppressions sont stagées** sans demande.

---

## Les mesures

Toutes relancées par moi, le 2026-10-28, sur l'arbre de travail tel qu'il m'a été remis.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **57 fichiers · 2 219 tests · 0 échec** — conforme au compte rendu |
| `npm run coverage` | ❌ **ÉCHEC.** `Statements 100% (3775/3775)` · **`Branches 99.96% (2559/2560)`** · `Functions 100% (622/622)` · `Lines 100% (3213/3213)` → `ERROR: Coverage for branches (99.96%) does not meet global threshold (100%)`. Reproduit **deux fois**, à l'identique |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run build` | `✓` — `ƒ /simulation` présent |
| `npm run check-cards` | `packages/cards/` · `check-cards — no problem in 38 cards`, code 0 |
| `npm run check-cards -- packages/cards/archer/1.json` *(l'exemple du document)* | ❌ `check-cards — 1 problem in 0 cards` · `cards are a list, and this is not one`, **code 1** |

**Comptés avec vitest, pas avec `grep`** *(`npx vitest run --reporter=json`)* : `card-store.test.ts` **15** tests, `versions.test.ts` **7** tests — conforme au compte rendu.

### La mesure de la story, refaite

| `match.json` d'une partie à deux héros | annoncé | mesuré par moi |
|---|---|---|
| après `start` | 12 lignes · 231 octets | **12 lignes · 233 octets** |
| après `lower deck snare,bolt,archer` | 29 lignes · 423 octets | **29 lignes · 425 octets** |
| la même partie à l'ancienne forme *(les 38 corps)* | ~900 lignes · 18 301 octets | **986 lignes · 18 892 octets** *(reconstruit depuis les 38 cartes du dépôt)* |

Les deux octets d'écart sont la graine, qui n'a pas la même longueur. La mesure du compte rendu est honnête.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| une partie laisse dans son `match.json` la liste des cartes qu'elle utilise avec leur version, et rien d'autre | ✅ | mesuré ci-dessus : 29 lignes contre 986 ; le fichier ne porte que trois `{id, v}` |
| écrire une version neuve d'une de ces cartes ne change pas son rejeu | ✅ | à la main : `show deck lower` → `hand snare v1, bolt v1, archer v1` après l'écriture d'un `archer/2.json`. Et le test `does not change that match — it replays the version it wrote down` |
| une partie neuve prend bien la neuve | ✅ | à la main : partie neuve, même position, même pioche → `hand snare v1, bolt v1, archer v2`. Et le cas témoin `IS taken by a match begun after it` |
| une carte qui en amène une autre emporte ce qu'il lui faut | ✅ | `comes along in cascade, and not only the first step` — cascade sur trois niveaux, vérifiée par mutation |
| …et rejoue pareil après qu'on a grossi le catalogue | ⚠️ **partiellement** | la règle est tenue *(mutation M9 ci-dessous : un test rougit)*, mais **une des deux assertions qui prétendent la prouver est une tautologie** — constat 7 |
| les parties d'avant la story se rejouent | ✅ | à la main, et trois tests ; mais **l'affichage de leur `show deck` n'est couvert par aucun test** — constat 1 |
| `npm test` | ✅ | 2 219 · 0 échec |
| **`npm run coverage` (100 %)** | ❌ | **99,96 % de branches, la commande sort en erreur** |
| `npm run typecheck` · `typecheck:engine` | ✅ | 0 |
| `npm run check-cards` | ✅ | `no problem in 38 cards` |
| *(piège 4)* une carte sans version, ou un fichier qui n'est pas un entier : refusé **avec sa phrase, et documenté dans `Docs/commandes/match.md`** | ❌ | refusé et testé, mais **documenté nulle part** — constat 2 |

---

## Les mutations — rejouées une par une

J'ai cassé chaque ligne moi-même et relevé les rouges **par leur nom**, sur la suite entière (`npx vitest run --reporter=json`). Les fichiers ont été restaurés à l'identique après chaque essai (`diff -q` vérifié).

| # | La ligne cassée | Rouges obtenus | Annoncé | Nommément |
|---|---|---|---|---|
| M1 | `newest()` : `Math.max` → `Math.min` | **4** | 4 ✅ | `is the greatest number of its folder…` · `is read from one folder per card…` · `adds a version of a committed card…` · `IS taken by a match begun after it…` |
| M2 | `pinned()` → `cards: []` | **20** | 14 | les 7 de `versions.test.ts`, les 5 de `where`, `says what the chamberlain is waiting for`, `replays a match after the card has been dropped…`, `full…` ×3, `show, in both commands…`, `the whole case, the way the story writes it…` |
| M3 | `cardsOfMatch` demande `latest()` au lieu des versions écrites | **2** | 2 ✅ | `does not change that match — it replays the version it wrote down` · `says so when the version a match named has been deleted` |
| M4 | `read()` rend la version courante au lieu de refuser une version absente | **2** | 2 ✅ | `says so when a version has been deleted, instead of failing silently` · `says so when the version a match named has been deleted` |
| M5 | la lecture tolérante des vieux `match.json` s'en va | **2** | 2 ✅ | `hands the engine the bodies it carries…` · `still replays, board and deck alike` |
| M6 | `cardsOfMatch` → `store.everything()` | **3** | 6 | `is told apart from the new form by what its entries carry` · les deux centraux de `versions.test.ts` |
| M7 | la cascade des `brings` s'arrête au premier niveau | **1** | 6 | `comes along in cascade, and not only the first step` |
| M8 | `check-cards` accepte un `brings` qui nomme une carte absente | **1** | 1 ✅ | `refuses a card it brings that nothing answers` |
| **M9** | **la mutation que le compte rendu déclare impossible** : `pinned()` n'écrit que les ids nommés, et `cardsOfMatch()` résout les `brings` sur le catalogue **du jour** | **1** | *« aucune ligne à casser »* | `freezes what a drawing card may draw, so a bigger catalogue changes nothing` |

**Toutes les règles sont tenues** : aucune mutation n'est passée à zéro rouge. Deux remarques, en constats ci-dessous : les comptes M2 / M6 / M7 ne se reproduisent pas *(le compte rendu ne dit pas comment il a cassé la ligne, donc ses chiffres ne sont pas vérifiables)*, et **M9 montre que la raison d'écartement du compte rendu est fausse**.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/simulation/src/saved-match.ts:434` | **`npm run coverage` échoue** : 2559/2560 branches. La branche morte est, précisément, `v === undefined ? id` — **l'affichage d'un `match.json` d'avant la story**, qui imprime les noms sans version. Aucun test n'appelle `cardsOf` avec une liste de corps : `a match written before the versions existed` ne vérifie que `cardsOfMatch` et `drawMatch`. C'est **exactement** le comportement que le compte rendu dit avoir « vérifié à la main » *(point 4)* — et la règle du dépôt est explicite : *« une mesure faite une fois n'est pas un test »*. En prime, les totaux annoncés *(3 770 / 2 557 / 620 / 3 209)* ne sont **pas** ceux de l'arbre *(3 775 / 2 560 / 622 / 3 213)* : la mesure du compte rendu n'a pas été prise sur l'état remis, contrairement à ce que son titre affirme | un critère de fin de la story n'est pas tenu, et la commande qui le mesure sort en erreur |
| 2 | 🔴 bloquant | `packages/simulation/src/card-store.ts:90,119,161,185` · `scripts/documented-errors.test.ts:125-133` · `Docs/commandes/match.md:521` | **Quatre phrases de refus neuves, aucune documentée, aucune surveillée.** `no card is called X: look in …cards/` · `X vY is gone: a version is never deleted` · `X has no version: a card is a folder of numbered files` · `X/Y.json is not a version: a version is a whole number`. Un `grep` sur `Docs/` ne les trouve nulle part, et la section *« Tous les messages d'erreur »* de `match.md` ne les porte pas. Surtout : `card-store.ts` n'a **pas** été ajouté à la liste `REFUSING` de `documented-errors.test.ts`, et `SENTENCES_WATCHED = 73` n'a pas bougé — le commentaire de ce test dit mot pour mot *« a file forgotten here is eleven sentences nobody checks (review 3.8.1) »*. Le piège 4 de la story demandait : *« refusé, avec sa phrase, **et documenté dans `Docs/commandes/match.md` comme les autres** »* | le garde-fou du dépôt a été contourné en silence ; quatre phrases peuvent dériver sans qu'un test s'en aperçoive, et le joueur qui les lit n'a aucun document où les retrouver |
| 3 | 🔴 bloquant | `packages/simulation/matches/` | **La partie de l'utilisateur a disparu.** Le dossier est **vide**. La relecture de la 4.1.3 l'avait pourtant constaté quatre fois : `2026-10-27T07-49-11-053Z`, `match.json` à l'empreinte `a4a33f3c…`, *« et c'est la seule »*. L'horodatage du dossier est `2026-10-28 13:06:49`, en plein dans la session de codage *(les fichiers livrés sont modifiés de 13:37 à 14:19)* ; mes quatre exécutions de la suite ne l'ont pas touché, et aucune de mes commandes `match` n'a tourné hors de `CARD_SIMULATION`. Elle n'est pas dans la corbeille de l'utilisateur. Le compte rendu écrit *« `packages/simulation/matches/` : vide à la fin. Rien laissé »* — en présentant « vide » comme une bonne nouvelle, sans dire qu'une partie y était. ⚠️ Je ne peux pas **prouver** qui l'a effacée ; je constate qu'elle y était, qu'elle n'y est plus, et que le compte rendu ne le signale pas. La règle du dépôt : *« `packages/simulation/matches/` appartient à l'utilisateur »* | du travail de l'utilisateur, qui n'est **nulle part ailleurs** *(`matches/` est ignoré par git)*, est perdu |
| 4 | 🔴 bloquant | l'index git | **Cinq suppressions sont stagées** : `packages/cards/{druid,generic,hunter,mage,priest}.json`. Rien dans la story ni dans le compte rendu ne fait état d'une demande de l'utilisateur. La règle : *« Ne jamais stager ni commiter sans demande explicite et actuelle de l'utilisateur. Valider un travail n'autorise à écrire du code, rien d'autre »* | une règle du dépôt enfreinte, et un index qui n'est plus celui de l'utilisateur. *(Je n'y touche pas.)* |
| 5 | 🟠 majeur | `Docs/commandes/check-cards.md:27` | **L'exemple écrit par cette story ne marche pas.** `npm run check-cards -- packages/cards/archer/1.json` répond `check-cards — 1 problem in 0 cards` / `cards are a list, and this is not one`, et sort en **code 1** : un fichier de carte est désormais un objet, pas une liste. La ligne d'au-dessus — *« On peut aussi lui donner les fichiers à lire »* — est donc fausse pour la nouvelle arborescence. Règle du dépôt : *« Les exemples du document doivent marcher. Aucun exemple écrit de tête »* | le premier qui suit le document croit avoir une carte fautive |
| 6 | 🟠 majeur | `HANDOVER-STORY-4.1.4.md:82` | **La raison d'écartement est fausse, et elle n'avait pas été essayée.** Le compte rendu écrit : *« Il n'y a aucune ligne à casser : rien ne résout quoi que ce soit au tirage »*. Je l'ai écrite en **deux lignes** — `pinned()` n'écrit que les ids nommés, `cardsOfMatch()` rappelle `store.latest()` et complète la liste depuis le catalogue du jour — et **un test rougit nommément** : `freezes what a drawing card may draw, so a bigger catalogue changes nothing`. La règle du dépôt est littérale : *« On n'écrit jamais intestable, impossible, aucun test ne pourrait. On écrit ce qu'on a essayé et ce que ça a donné »*, et *« l'essai passe avant le motif »*. **Bonne nouvelle** : la règle est bel et bien tenue — c'est la phrase qui est à retirer, pas le code à corriger | une phrase fausse, écrite dans un compte rendu, durera plus longtemps que le défaut qu'elle décrit |
| 7 | 🟠 majeur | `versions.test.ts:188-190` · `card-store.test.ts:106-110` | **Deux assertions qui ne prouvent rien.** Les deux tests écrivent une carte de plus dans le catalogue, puis **relisent le même tableau JavaScript déjà rendu** (`before.cards`, `taken`) et vérifient qu'il n'a pas changé. Un tableau rendu par une fonction ne peut pas changer parce qu'on a écrit un fichier : ces deux lignes seraient vraies **même si la règle annoncée par le titre était cassée**. Ce qui tient réellement la règle, c'est la paire *avant / après* qui les entoure — vérifié par M9. L'assertion honnête serait de **relire par le store** : `cardsOfMatch(before, cardsOnDisk())` après avoir grossi le catalogue | deux lignes décoratives au milieu de deux tests centraux ; le prochain lecteur croira que la preuve est là |
| 8 | 🟠 majeur | `packages/engine/src/cards/problems.ts:136-141` vs `STORY-4.1.4 §3` | **Écart non déclaré.** La story écrit : *« un filtre qui ne rend aucune carte \| la carte ne ferait rien, et c'est `doesNothing` »*. Le code crée un **nom de problème neuf**, `bringsNothing`, et porte `PROBLEM_KINDS` de 20 à 23. Le choix est défendable — la phrase est plus précise —, mais il n'est dans aucun des neuf écarts du compte rendu, et la story continue de dire le contraire | un relecteur qui confronte la story au code trouve une divergence qu'aucun des deux ne reconnaît |
| 9 | 🟡 mineur | `packages/engine/src/classes/hero-class.ts:57` · `packages/engine/src/match/triggers.test.ts:99` · `planning-artifacts/etude-boucle-de-reactions.md:259` | Trois commentaires citent des fichiers **supprimés par cette story** : `packages/cards/druid.json` (deux fois) et `packages/cards/hunter.json:25-45` (avec un numéro de ligne, désormais vide de sens) | un commentaire qui pointe sur rien se croit encore vrai |
| 10 | 🟡 mineur | `HANDOVER-STORY-4.1.4.md:71-80` | **Trois comptes de rouges ne se reproduisent pas** : M2 → 20 chez moi contre 14 annoncés, M6 → 3 contre 6, M7 → 1 contre 6. Les règles sont tenues dans les trois cas ; mais le compte rendu **ne dit pas comment il a cassé la ligne**, donc aucun de ses chiffres n'est vérifiable. Une mutation se rapporte avec le texte exact de la ligne cassée | un tableau de mesures qu'on ne peut pas refaire n'est pas une mesure |
| 11 | 🟡 mineur | `packages/simulation/src/saved-match.ts:845` | `where` compose le plateau avec `allOf(cartes de la partie, tout `cards.json`)`. Pour les cartes de la partie, rien ne change — la première liste gagne. Mais une **pièce du plateau** que la partie ne nomme pas et que `cards.json` nomme y retrouve son pouvoir, alors que `show` ne le lui donne pas : deux verbes, deux plateaux. Le cas est devenu rare depuis que `pinned()` écrit les pièces de la position, mais il reste pour une partie d'avant la story. *(Écart 3 du compte rendu ; j'ai vérifié que c'est bien sans effet sur les cartes de la partie elle-même)* | deux affichages qui peuvent diverger sans que rien ne le dise |
| 12 | 🟡 mineur | `packages/simulation/src/saved-match.ts:426` | `cardsOf(match, side, written: SavedCards = [])` : le paramètre par défaut n'est employé par **aucun** appelant — il n'y en a qu'un, ligne 1147, et il passe toujours `saved.cards` | une valeur par défaut qui ne sert à rien laisse croire que l'argument est facultatif |

---

## Les trois arbitrages demandés

### 1. La vérification de `brings` est dans le moteur — **accepté, mais la story doit être corrigée**

La story écrit : *« `brings` se lit dans `packages/simulation`, jamais dans le moteur »*. La raison donnée au compte rendu tient : *« cette carte en amène une qui n'existe pas »* et *« A amène B, B amène A »* sont des questions sur **la liste entière**, et `problemsWith` est la seule fonction à la voir. Le mettre ailleurs demandait un second type de rapport à côté de `CardProblem`.

**Ce que j'ai vérifié avant d'accepter :**

- `packages/engine` **n'importe toujours rien** — `grep` sur tout `src/` hors tests : pas un `node:`, pas un `require`, pas un `@card/`. `dependencies.test.ts` est vert sans avoir été touché *(piège 1 tenu)*.
- Le moteur **ne lit ni `heroClass` ni `brings`** en jeu : seul `problems.ts` les regarde, et seulement pour les juger. C'est exactement le statut qu'ont déjà `power` et `triggers`.
- `Card` n'a gagné **aucun** champ d'affichage, et **pas de `v`** *(piège 2 tenu)*.

⚠️ **Une nuance que le compte rendu ne déclare pas** : ce n'est pas seulement la *vérification* qui a glissé dans le moteur, c'est aussi `fits(card, filter)` — la **résolution** d'un filtre —, exportée par `@card/engine` et appelée par `broughtBy()` dans `card-store.ts`. Je l'accepte pour la même raison *(le moteur en a besoin pour `bringsNothing`, et c'est un prédicat pur)*, mais la phrase de la story est à récrire, et le glossaire la mentionne déjà correctement.

### 2. Les pièces de la position de départ sont des cartes aussi — **accepté**

Ce n'est pas une décision : c'est un **défaut réparé**. Sans cette ligne, un Chambellan posé par la position dans une partie sans pioche perdait son pouvoir, et le plateau ne savait plus le nommer. Un test existant l'a trouvé, et deux tests neufs le tiennent maintenant — `holds the cards of the pieces the position puts down, deck or no deck` et `undoes the number a summoned piece carries`. La règle du dépôt dit bien qu'*« une correction évidente n'a pas besoin d'être une décision »*.

**Sur le silence pour une pièce qui n'est aucune carte** *(le `king` des positions de test)* : je suis d'accord avec le choix du développeur. `Docs/moteur/reference.md` §1 laisse une position nommer ses pièces librement ; en faire une erreur casserait toutes les positions d'essai du dépôt.

**À faire** : ajouter la ligne à la story, qui ne la porte pas.

### 3. La mutation déclarée impossible — **refusé**

Voir le constat 6 et la ligne M9 du tableau. Elle est écrivable, je l'ai écrite, elle tient en deux lignes, et un test la voit. La règle est donc bel et bien tenue — mais le paragraphe du compte rendu doit être remplacé par ce qui a été essayé et par le nom du test qui rougit.

---

## Ce qui est bien fait

- **La migration des 38 cartes est exacte.** Je l'ai vérifiée moi-même contre `git show HEAD:packages/cards/*.json` : 38 cartes, 38 dossiers, **0 écart sur les corps**, et `heroClass` conforme au fichier d'origine pour les 21 cartes de classe, absente pour les 17 communes.
- **La recette à la main de la story marche, dans l'ordre, du premier pas au dernier.** `start` → `"cards": []` ; pioche → trois `CardRef` ; `archer/2.json` écrit dans le dossier détourné → la partie d'hier dit `archer v1`, la partie neuve dit `archer v2` ; une version absente → `archer v7 is gone: a version is never deleted` et **pas une pile d'appels** ; un `match.json` remis à l'ancienne forme → il se rejoue.
- **Le détour `CARD_SIMULATION` est version par version, pas carte par carte.** C'est ce qui permet d'ajouter une v2 dans un bac à sable sans recopier la v1 — pensé, commenté, et tenu par `adds a version of a committed card without hiding the committed one`.
- **Les tests ne testent pas le code contre lui-même.** Les versions, les prix et les noms de problèmes sont épinglés sur des **littéraux** ; le test des prix des cartes communes compare carte par carte à des nombres écrits en clair. Pas un aller-retour complaisant.
- **ADR-20 est écrit, daté, et il cite l'utilisateur mot pour mot.** La table SQL de la story 5.1 y est, ce qui confronte vraiment l'interface à son second cas.
- **Les tests des `brings` dans le moteur portent chacun leur cas témoin** — accepte / refuse, par le nom du problème **et** par la phrase. Le cercle de trois est éprouvé à part du cercle de deux, et le losange A→B,C→D est éprouvé comme **n'étant pas** un cercle.

---

## Ce que je recommande

1. **Couvrir la branche de `saved-match.ts:434`** — un test qui appelle `cardsOf` sur un `match.json` de l'ancienne forme et vérifie que la sortie porte `snare, bolt, archer` **sans** ` v1`. Puis relancer `npm run coverage` et reporter les quatre totaux réellement obtenus.
2. **Documenter les quatre phrases de `card-store.ts`** dans la section *« Tous les messages d'erreur »* de `Docs/commandes/match.md`, **et ajouter `packages/simulation/src/card-store.ts` à la liste `REFUSING`** de `scripts/documented-errors.test.ts`, avec les nouveaux `FILES_WATCHED`, `SENTENCES_WATCHED` et `ROWS_WRITTEN_DOWN` **mesurés**.
3. **Dire à l'utilisateur que `packages/simulation/matches/` est vide**, et que sa partie `2026-10-27T07-49-11-053Z` n'y est plus — elle n'est ni dans git ni dans sa corbeille. Lui seul peut dire si elle comptait.
4. **Dé-stager les cinq suppressions** *(`git restore --staged packages/cards/*.json`)* et attendre qu'il demande un commit. Je n'y ai pas touché.
5. **Corriger l'exemple de `Docs/commandes/check-cards.md`** : soit en donnant une ligne de commande qui marche vraiment, soit en disant que l'argument attend un fichier qui porte **une liste** de cartes.
6. **Récrire le paragraphe de la mutation « impossible »** du compte rendu avec ce qui a été essayé, et **remplacer les deux assertions tautologiques** par une relecture au travers du store.
7. **Mettre la story à jour** sur trois points : `bringsNothing` à la place de `doesNothing`, les pièces de la position écrites dans `cards`, et `fits()` qui vit dans le moteur.
8. **Nettoyer les trois commentaires** qui citent `packages/cards/druid.json` et `packages/cards/hunter.json`.

---

## Ce que j'ai touché, et ce que je rends

- **Aucun fichier du projet n'a été modifié**, hors ce rapport. Les trois fichiers que j'ai mutés — `card-store.ts`, `saved-match.ts`, `problems.ts` — ont été restaurés depuis une copie prise avant le premier essai, et `diff -q` dit qu'ils sont **identiques à l'octet**.
- **Aucune carte réelle n'a été écrite.** Mon `archer/2.json` d'essai vivait dans un dossier temporaire, sous `CARD_SIMULATION` ; il a été effacé. `git status` sur `packages/cards/` est exactement celui que j'ai trouvé.
- **Aucune partie laissée.** Mes trois parties d'essai ont été jouées sous `CARD_SIMULATION=$(mktemp -d)`, dans le dossier de travail de la session, et le dossier a été vidé. `packages/simulation/matches/` est dans l'état où je l'ai trouvé — **vide**, et c'est le constat 3.
- **Aucun serveur de développement lancé.** `npm run build` seulement, jamais `npm run dev` : le port 3000 n'a pas été pris.
- **Rien n'a été stagé ni commité.** Les cinq suppressions stagées sont telles quelles.
