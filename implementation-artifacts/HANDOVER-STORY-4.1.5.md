# Compte rendu — STORY 4.1.5 · L'index des cartes, et la carte qu'on ouvre

## Statut : ✅ **DONE** — le 2026-11-02, relecture close après vérification des corrections

> Le développeur ne clôt rien lui-même *(`.claude/rules/story-workflow.md`, encadré ⛔)*. Les trois fichiers de la story restent 🔨 jusqu'à ce que la relecture ait vérifié que c'est mérité.
>
> **La relecture du 2026-10-31 a rendu ❌ NON CONFORME** — 3 bloquants, 3 majeurs, 5 mineurs. **Les onze sont traités** ; le détail est à la section « Ce que la relecture a trouvé », et **toutes les mesures de ce document ont été reprises après la dernière modification**.

---

## En une phrase

**Une page `/cards` qui liste les 38 cartes du dépôt par classe, chacune dans un dépliant qui montre son fichier au caractère près ; sur la simulation, la main et la pioche de chaque camp en pastilles qu'on clique pour ouvrir la même carte ; et une phrase que `deck` imprime pour dire ce qu'un camp vient de recevoir.**

---

## Les fichiers livrés

### Neufs

| Fichier | Son rôle |
|---|---|
| `apps/web/lib/cards.ts` | **ce qui décide** : ranger par classe, résumer un prix, dire ce qu'une carte est, découper le JSON en morceaux colorés. **Mesuré à 100 %** |
| `apps/web/lib/__tests__/cards.test.ts` | ses tests — dont celui qui tient *« le JSON montré est le fichier »*, carte par carte |
| `apps/web/app/cards/page.tsx` | la page — composant serveur, lit le catalogue par `CardStore`, le passe en prop |
| `apps/web/components/cards/index.tsx` | les sept sections et leurs dépliants |
| `apps/web/components/cards/card-json.tsx` | un JSON coloré, le résumé d'une carte, et le bouton copier — **lu par les deux pages** |
| `apps/web/components/cards/__tests__/index.test.tsx` | le critère de fin de la story, que rien d'autre ne tient |
| `apps/web/components/simulation/in-hand.tsx` | le panneau des pastilles, sur `/simulation` |
| `apps/web/components/ui/dialog.tsx` | la fenêtre qui ouvre une carte depuis une pastille |

### Renommés

| Avant | Après | Pourquoi |
|---|---|---|
| `apps/web/lib/simulation-path.ts` | `apps/web/lib/no-account.ts` | il ne parle plus d'une seule page : `/cards` y entre, donc le fichier répond à *« quels chemins passent sans compte ? »* |
| `apps/web/lib/__tests__/simulation-path.test.ts` | `apps/web/lib/__tests__/no-account.test.ts` | idem |
| `isTheSimulation(pathname)` | `needsNoAccount(pathname)` + `OPEN_TO_ALL` | un concept, un mot *(`language.md`)* |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `packages/simulation/src/saved-match.ts` | `Held`, `HeldInMatch`, `cardsHeld(match)`, `gotCards(side, held)`, `heldInMatch(id, context)` · `Answer.held` et `Replayed.held`, remplis **à un seul endroit** · `standing()` lit `cardsHeld` · la phrase de `deck` |
| `packages/simulation/src/saved-match.test.ts` | les tests de la phrase et des deux listes · le helper `session` rend `held` |
| `apps/web/lib/simulation.ts` | `Simulation.inHand`, câblé depuis `onMatch`, `onReplay` **et** le chemin d'une ligne refusée |
| `apps/web/lib/__tests__/simulation.test.ts` | neuf tests de `inHand`, dont le rejeu et les lignes refusées |
| `apps/web/components/simulation/screen.tsx` | pose le panneau, reçoit le catalogue |
| `apps/web/app/simulation/page.tsx` | charge le catalogue et le passe |
| `apps/web/components/simulation/__tests__/screen.test.tsx` | cinq tests du panneau · **les quatre fichiers neufs rejoignent la garde des mots interdits** |
| `apps/web/app/page.tsx` | un second bouton, vers `/cards` |
| `apps/web/proxy.ts` | appelle `needsNoAccount` |
| `Docs/commandes/match.md` · `simulation.md` · `README.md` | la phrase de `deck`, le panneau, la page `/cards` |
| `.claude/rules/language.md` | cinq entrées de glossaire |
| `.claude/rules/project-structure-module-organization.md` | les fichiers neufs de `apps/web/` |
| `planning-artifacts/EPIC-04-application-et-plateau.md` | 4.1.5 passe 🔨 ; **et la ligne de la 4.1.7 passe ✅**, pour suivre ce que sa relecture avait déjà décidé le 2026-10-30 — ce n'est pas une clôture, c'est un pointeur resté en retard |

---

## Les mesures annoncées

> ⚠️ **Toutes reprises le 2026-10-31, après la dernière modification**, et **aucune n'est recopiée d'un chiffre précédent.** La table d'avant annonçait quatre commandes vertes qui étaient rouges dans l'arbre livré ; le pourquoi est à la section « Ce que la relecture a trouvé », défaut n° 2.

| Commande | Résultat |
|---|---|
| `npm test` | **60 fichiers · 2335 tests · 0 échec** |
| `npm run coverage` | **100 %** — `Statements 3916/3916` · `Branches 2641/2641` · `Functions 661/661` · `Lines 3330/3330` |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run typecheck:web` | 0 erreur |
| `npm run lint` | 0 erreur, **0 avertissement** |
| `npm run build` | `✓ Compiled successfully` — **`○ /cards`**, pré-fabriquée, et `ƒ /simulation` inchangée |
| `npm run check-cards` | `no problem in 38 cards` |

**Le dénominateur de branches est 2641**, le même que celui que la relecture n'a pas retrouvé — les deux branches qui manquaient étaient bien celles de la correction absente.

### Les mutations — casser la ligne, compter les rouges **par leur nom**

Chaque mutation a été lancée sur **la suite entière** (`packages scripts apps/web`), les rouges relevés par leur nom dans le rapport JSON de vitest, **et le `sha256` du fichier comparé avant/après pour prouver la restauration**. **Dix-huit mutations, aucune survivante.**

| | La ligne cassée | Rouges | Le test, nommément |
|---|---|---|---|
| M1 | le rangement cache les classes vides | **3** | `makes one section for the common cards and one per class, empty ones included` + 2 |
| M2 | les cartes communes avalent toutes les cartes | **5** | `puts a card that names no class among the common ones, and nowhere else` + 4 |
| M3 | le JSON est rendu sans indentation | **2** | `is indented with two spaces, as the file is` · `is the file itself, character for character` |
| M4 | le garde du morceau vide saute | **1** | `yields no empty piece, even when the json begins with a value` |
| M5 | le dernier morceau du JSON est perdu | **2** | `loses nothing: the pieces put back together are the json again` + 1 |
| M6 | une clé n'est plus reconnue comme une clé | **1** | `calls a key a key, and the string beside it a text` |
| M7 | `cardsHeld` échange la main et la pioche | **18** | voir ci-dessous |
| M8 | la phrase de `deck` recopie ce qui a été tapé | **1** | `splits what is over the hand into the deck: five cards, four in hand` |
| M9 | `held` survit à un `delete` | **2** | `are absent after a delete, and absent on a line that names no match` + 1 |
| M10 | `/cards` n'est plus exemptée du proxy | **1** | `are the simulation, its route and the index of the cards, and nothing more` |
| M11 | le rejeu rend la main du coup zéro | **1** | `follow a replay: its own match, at the move it stopped on` |
| M12a | la rangée « main » montre la pioche | **4** | `names every card of both camps, and says which match they belong to` + 3 |
| **M12b** | main et pioche **échangées** à l'écran | **3** | `puts the hand in the hand row and the deck in the deck row, camp by camp` + 2 |
| M13 | une ligne refusée efface le panneau | **1** | `survive a line the command refuses, on a match and on a replay alike` |
| M14 | une ligne de rejeu refusée ignore son rejeu | **1** | le même |
| **M15** | `draw()` ne pose pas la réponse | **2** | `appears as soon as a match is chosen, with nothing typed` · `follows the match one switches to, cards and label together` |
| **M16** | le panneau saute à la fin du rejeu au lieu du coup atteint | **1** | `survive a line the command refuses, on a match and on a replay alike` |
| **M17** | un rejeu refusé ne retrouve plus sa partie | **1** | le même |
| **MX** | `Accordion type="multiple"` → `type="single"` | **1** | `keeps two cards of the SAME section open at once` |

**Les six dernières sont celles de la relecture et des correctifs du 2026-10-31.** M12b et MX étaient **survivantes** chez le relecteur ; M13 et M14, qu'aucune relecture n'avait pu jouer, le sont pour la première fois ; M15, M16 et M17 tiennent les correctifs d'aujourd'hui.

> ### M7 est celle qui compte, et voilà pourquoi
>
> Échanger la main et la pioche dans `cardsHeld` fait rougir **18** tests, dont **des tests écrits avant cette story** — `the command itself starts from a position written down, in one call, and plays the mate out`, `full, which writes the whole match out…`, `a position written down once puts the head of each deck in the hand…`
>
> C'est la preuve de *« une lecture, deux lecteurs »* : la ligne imprimée sous le plateau et les pastilles de la page passent par **la même fonction**, donc elles ne peuvent plus dire deux choses différentes. Si `standing()` avait gardé sa propre lecture, cette mutation n'aurait rougi que les tests neufs — et les deux affichages auraient pu dériver sans que rien ne le voie.
>
> ⚠️ **Le compte annoncé a monté deux fois** : 15 au premier compte rendu, 16 chez le relecteur, **18** aujourd'hui. Les trois sont justes à leur date : le relecteur comptait sur un arbre où un test était déjà rouge, et depuis, cette journée a ajouté des tests qui lisent ces mêmes listes.

---

## Les écarts par rapport à la story

| # | L'écart | Pourquoi |
|---|---|---|
| 1 | **La couleur d'un prix n'est pas traduite** : `3 generic`, pas `3 gris` comme la maquette de la story l'écrivait | La liste des couleurs **n'est pas fermée** : elle vient des réglages, et le moteur n'en connaît aucune *(`language.md`)*. Une table de noms français dans l'application se périmerait **en silence** à la première couleur ajoutée. Et cette page existe pour montrer la donnée telle qu'elle est écrite. Un test tient le cas témoin : une couleur qu'aucune carte du dépôt ne porte s'écrit telle quelle |
| 2 | **`Answer.held` et `Replayed.held` sont remplis par un seul endroit**, pas par chaque verbe | La story ne disait pas où. `answer()` enveloppe la réponse de `answered()` et remplit `held` au-dessus : un verbe neuf l'a gratuitement, et aucun ne peut l'oublier. **Le prix est déclaré** : la partie est rejouée une seconde fois pour ça. C'est celui d'un outil de développement — la page rejoue déjà la partie entière à chaque ligne |
| 3 | **Le panneau porte l'identifiant de sa partie** — `HeldInMatch` a un champ `id` que la story ne demandait pas | Un rejeu ne parle pas de la partie que la page a ouverte. Sans ce nom, le panneau aurait montré la main d'une partie sous l'étiquette d'une autre |
| 4 | **Le panneau n'apparaît pas avant la première interaction** — mais **choisir une partie suffit**, et c'est un clic, pas une frappe | ⚠️ **La version d'avant de cette ligne était fausse**, et c'est le bloquant 3 de la relecture : elle disait *« choisir une partie dans la liste dessine son plateau, donc remplit le panneau »* alors que `draw()` n'appelait **jamais** `setSimulation`. Corrigé **dans le code** : `draw()` pose la réponse comme `run()` le fait, et deux tests le tiennent *(M15)*. Ce qui reste est le tout premier rendu, avant qu'on ait cliqué quoi que ce soit : rien n'y est dessiné, la fenêtre de la partie non plus. Dessiner la partie présélectionnée au chargement rejouerait une partie entière à chaque ouverture, ce que personne n'a demandé. **Écrit dans le critère de fin de la story** |
| 5 | **Après un `at <n>`, le panneau montre la main du dernier coup**, pas celle du coup `n` | `at` est un coup d'œil dans le passé ; le panneau dit où la partie en est. Écrit dans le commentaire de `heldAfter`. ⚠️ **Un rejeu, lui, montre bien le coup atteint** — et une ligne de rejeu **refusée** aussi, depuis le 2026-10-31 : elle sautait à la fin de la partie *(M16)* |
| 6 | **`AlertDialog` n'a pas été réutilisé** : `components/ui/dialog.tsx` est écrit | La story laissait le choix. Une fenêtre qui montre une carte n'est pas une alerte — `role="alertdialog"` interrompt un lecteur d'écran pour rien — et elle veut une croix pour fermer. **Rien n'a été installé** : `radix-ui` est déjà une dépendance et porte `Dialog` |
| 7 | **`apps/web/lib/simulation-path.ts` a été renommé `no-account.ts`**, et `isTheSimulation` → `needsNoAccount` | Voir le défaut n° 1 ci-dessous : il fallait y ajouter `/cards`, et le fichier ne parlait plus d'une seule page |
| 12 | **`heldInMatch` prend un `string`, pas un `string | undefined`** *(2026-10-31)* | En rassemblant les trois endroits qui rejouaient une partie en une seule fabrique, son garde `id === undefined` est devenu **inatteignable** : plus aucun appelant ne peut lui passer `undefined`. La couverture est tombée à 99,97 % et l'a dit. Garde retiré plutôt que laissé mort |
| 8 | **Le test qui épingle « le JSON montré est le fichier » vit dans `apps/web/lib/__tests__/cards.test.ts`**, pas dans `packages/cards/` | C'est une affirmation sur `jsonOf`, donc elle est à côté de `jsonOf`. Elle lit les 38 fichiers par `cardRoots()`, sans construire un chemin à la main |
| 9 | **Rien n'a été ajouté à `scripts/documented-errors.test.ts`** malgré la ligne de la story | Aucun message jeté n'a été ajouté ni modifié : la phrase de `deck` est une **réponse**, pas une erreur. Les comptes `SENTENCES_WATCHED` et `ROWS_WRITTEN_DOWN` sont donc inchangés, et c'est vérifié — la suite est verte |
| 10 | **Rien n'a été ajouté à `scripts/measured.test.ts`** malgré le piège 4 de la story | Ce test nomme les **trois fichiers déménagés par la 4.1.1** dans `packages/simulation/src/`. Cette story n'y crée aucun fichier ; les fichiers neufs sont dans `apps/web/lib/`, que `include` prend par `apps/web/lib/**/*.ts` — et la couverture à 100 % le confirme fichier par fichier |
| 11 | **La version n'est pas bumpée**, bien que `apps/web/app/page.tsx` soit touchée | `/cards` est un outil de développement, comme `/simulation`. **Mais la story prévenait que le bouton sur `/` bumpe**, et c'est vrai : `/` est la page du joueur. **Le choix est laissé au commit**, qui n'est pas demandé. Si le bouton part dans le même lot que le reste, ce lot est un `feat:` visible et bumpe MINOR ; s'il part seul, lui seul bumpe. **À trancher en committant, pas maintenant** |

---

## Deux défauts que la recette à la main a trouvés, et que les tests ne voyaient pas

### 1. `/cards` était renvoyée vers la page de connexion

**Le plan de la story ne le mentionnait nulle part.** Le proxy du modèle Supabase redirige vers `/auth/login` **tout** ce qui n'est ni `/`, ni `/login`, ni `/auth` — `/simulation` en était exemptée depuis la 4.1.1, `/cards` ne l'était pas. La page était écrite, testée, verte… et inatteignable dans un navigateur.

Trouvé en lisant `apps/web/proxy.ts` avant la recette, confirmé ensuite : `curl /cards` rend **200** et aucune redirection. Tenu par un test et par M10.

### 2. Une ligne refusée effaçait le panneau des cartes

Trouvé **en me trompant** : j'ai tapé `replay show`, qui veut `show board`. La commande refuse, et le panneau disparaissait jusqu'à la ligne suivante. Une ligne refusée ne change aucune partie : celle dont elle parlait est toujours là, et ses cartes avec.

Réparé dans la couche mesurée — `heldInMatch(id, context)` dans le paquet, `stillHeld(words, now)` dans `lib/simulation.ts` —, pour la partie que la ligne nomme **et** pour celle qu'un rejeu montre. Tenu par M13 et M14.

### 3. ⚠️ Et un de mes propres tests mentait

Celui qui annonçait *« le rejeu rend la main au coup atteint »* s'écrivait :

```ts
expect(after.inHand?.sides.lower.hand).not.toEqual(atTheStart);
```

**`undefined` n'est égal à aucune liste** : il passait donc aussi quand `inHand` était **absent**. C'est mot pour mot la forme que [`build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md) appelle *« une assertion qui regarde à côté »* — l'assertion était vraie, mais pas pour la raison annoncée.

Récrit sur les deux mains **écrites en clair et mesurées** contre le serveur, coup par coup :

| Coup | La main du camp bas |
|---|---|
| 0 | `retreat, second-wind, hunters-eye, precision-shot` |
| 4 | les mêmes **plus `push-back`** — le camp bas a pioché |

C'est la grandeur que la règle change, et elle est lue. M11 a été **rejouée** contre le test corrigé : 1 rouge, nommément celui-là.

---

## Ce que la relecture du 2026-10-31 a trouvé — les onze, et ce qui a changé

**Verdict rendu : ❌ NON CONFORME, 3 bloquants, 3 majeurs, 5 mineurs.** Tous traités. Le rapport est dans [`REVIEW-STORY-4.1.5.md`](./REVIEW-STORY-4.1.5.md).

### 🔴 Bloquant 1 — la correction du panneau n'était dans l'arbre qu'à moitié

`stillHeld` prenait `words[0]` pour un identifiant de partie : sur une ligne de rejeu, `words[0]` vaut `replay`, donc le panneau s'effaçait. La ligne est remise, et **M13, M14, M16 et M17 la tiennent** — quatre mutations, parce que quatre choses peuvent y casser.

### 🔴 Bloquant 2 — quatre mesures annoncées vertes étaient rouges, et c'est mon outil qui l'a causé

**C'est le constat le plus coûteux, et j'en suis la cause entière.** Mon harnais de mutation écrivait sa sauvegarde dans **un seul fichier partagé**, `backup.keep`. Deux exécutions qui se chevauchent écrasent la sauvegarde l'une de l'autre, et la restauration remet alors **la mutation** dans l'arbre. `apps/web/lib/simulation.ts` est resté sur M14, et avec lui tombaient `npm test`, `typecheck`, `build` et le seuil de couverture.

**Ce que je peux montrer, et ce que ça ne vaut pas.** J'ai une trace d'un `grep` montrant la ligne correcte juste avant de prendre mes mesures, et les chiffres de ce moment-là étaient ceux d'un arbre propre. **Ça ne change rien à la conclusion du relecteur** : une mesure qu'on ne peut pas reproduire sur l'arbre livré ne vaut rien, et le dénominateur de branches — 2641 annoncé contre 2639 mesuré — était le signe qu'il fallait lire. L'outil était à moi, le défaut est à moi.

**Ce qui a changé** : le harnais a une sauvegarde **par mutation** et compare le `sha256` du fichier avant et après, en l'imprimant à chaque ligne. Les dix-huit mutations de ce document portent ce contrôle, et toutes disent `sha256 restauré : OUI`.

### 🔴 Bloquant 3 — un critère de fin écarté sur une raison fausse

J'avais écrit *« choisir une partie dans la liste dessine son plateau, donc remplit le panneau »*. `draw()` n'appelait **jamais** `setSimulation` : c'était faux, et **vérifiable en lisant cinq lignes du fichier que la raison décrivait**. C'est exactement ce que `story-workflow.md` interdit depuis la 4.1.1 — *« une raison d'écartement est une affirmation comme une autre »* — et je l'ai refait.

**Corrigé dans le code, pas dans le critère** : `draw()` pose la réponse comme `run()` le fait. Deux tests neufs, et **M15** les tient.

### 🟠 Majeur 4 — le panneau pouvait nommer la mauvaise partie

Même cause que le bloquant 3 : on tapait une ligne sur A, on choisissait B dans la liste, et le panneau restait sur A **avec son étiquette**. Réglé par la même correction, et tenu par `follows the match one switches to, cards and label together`.

### 🟠 Majeur 5 — le piège 2 de la story n'était tenu par aucun test

Mon test ouvrait `archer` et `snare` — **deux sections différentes**, donc deux `Accordion` différents : les deux restaient ouverts quel que soit le réglage. La mutation `type="single"` ne faisait rougir **aucun** test sur 2330.

Il ouvre maintenant `archer` et `bastion`, **tous deux des cartes communes**, donc dans le même dépliant. **MX** le fait tomber.

⚠️ **Et j'ai retiré une promesse du composant** : sous `type="multiple"`, rien ne se referme jamais, donc un `Accordion` unique pour la page se comporterait pareil. Le découpage par section est un choix de **lisibilité**, pas une règle qu'un test peut attraper — le commentaire le dit, au lieu de prétendre le contraire.

### 🟠 Majeur 6 — échanger main et pioche à l'écran ne tuait rien, **et mon premier correctif non plus**

Mes quatre tests cherchaient les pastilles dans **tout** le panneau, où un échange garde exactement les mêmes boutons.

**Premier correctif : j'ai nommé chaque rangée d'après `of`**, la liste qu'elle montre. L'étiquette suivait donc l'échange et restait juste : **M12b donnait encore 0 rouge**. Le trou avait changé de place, rien de plus — et **c'est la mutation qui l'a dit, pas moi.**

Les rangées sont nommées par **le mot qu'on lit** — `main`, `pioche` —, parce que c'est ça qui compte pour qui regarde l'écran. **M12b fait maintenant tomber 3 tests.**

### 🟡 Les cinq mineurs

| # | Ce qui a changé |
|---|---|
| 7 | le commentaire de `cardsOf` est **redescendu sur sa fonction** — mes quatre blocs s'étaient insérés entre les deux |
| 8 | *« un test le vérifie en lisant les six fichiers »* devient **dix** |
| 9 | `PAINTED` emploie `KEY`, `TEXT`, `NUMBER`, `WORD`, `PLAIN` au lieu des mots en clair |
| 10 | la story dit **sept** sections à deux endroits — la recette disait six, la page en dessine sept |
| 11 | le test *« are the very lists the drawing prints under the board »* comparait `cardsHeld` à lui-même. **Les deux côtés sont maintenant épinglés sur la même liste écrite à la main** : si l'un des deux lecteurs dérive, l'une des deux assertions tombe |

### Et un cinquième défaut que la couverture a trouvé

En rassemblant les trois endroits qui rejouaient une partie en **une seule fabrique** `heldOf`, le garde `id === undefined` de `heldInMatch` est devenu inatteignable. La couverture est passée à 99,97 % et l'a dit ; le garde est retiré. *(Écart n° 12.)*

---

## Ce que j'ai vérifié moi-même, et comment

**Dans un dossier détourné, sur le build de production** — ports 3137 puis 3143 et **3147 pour l'arbre final**. Le serveur de l'utilisateur sur le 3000 n'a jamais été touché *(vérifié : il répond 200 après mon ménage)*, et chacun des miens a été tué avant de rendre la main.

⚠️ **La dernière passe a été refaite sur un build de l'arbre livré**, après la dernière modification — c'est la discipline qui manquait la première fois.

| Ce que j'ai fait | Ce que j'ai obtenu |
|---|---|
| `curl -w '%{http_code} -> %{redirect_url}' /cards` | `200 -> ` — servie, aucune redirection |
| compté les titres dans le HTML servi | `Cartes communes`, `Guerrier`, `Mage`, `Chasseur`, `Voleur`, `Prêtre`, `Druide` — **sept**, et `aucune carte pour l’instant` **deux fois** (Guerrier, Voleur) |
| cherché `38 cartes` et `17 cartes` | les deux présents |
| cherché la ligne repliée de `bastion` | `3 generic`, `unité`, et `v<!-- -->1` *(React coupe le nœud de texte au rendu serveur)* |
| cherché `"killer"` dans la page servie | **0 occurrence** — le JSON n'est fabriqué que déplié. Et `killer` apparaît **une** fois, dans la donnée que la page passe au navigateur : exactement ce qui est voulu |
| `POST /api/simulation` avec `<partie> lower deck snare,bolt,archer` | première ligne : `lower got 3 cards — 3 in hand, 0 in deck` · `inHand` : `{"id":"…","sides":{"lower":{"hand":["snare","bolt","archer"],"deck":[]},"upper":{"hand":[],"deck":[]}}}` |
| `replay --from mate-in-nine` puis neuf `next` | `at` monte de 0 à 9, et la main passe de **4** à **5** cartes au coup 4 — c'est de là que viennent les valeurs du test corrigé |
| `npm run match -- <partie> lower deck …` au terminal | la phrase sort devant le plateau, et les deux exemples du document ont été **recopiés du terminal**, pas écrits de tête |
| `npm run build` | `○ /cards` — **pré-fabriquée**, comme le piège 1 de la story le prévoyait |
| **sur l'arbre final (port 3147)** : `/cards`, `/simulation`, `/protected` | `200`, `200`, et `307 → /auth/login` — l'exemption du proxy porte sur les deux pages et **sur rien d'autre** |
| **le geste exact qui avait trouvé le défaut** : `replay --from mate-in-nine`, puis `replay show` *(qui veut `show board`)* | `failed: true`, et `inHand` = `mate-in-nine → retreat, second-wind, hunters-eye, precision-shot` — **quatre cartes, au coup 0**. Quatre `next` plus loin : **cinq**, `push-back` en plus. Le panneau ne clignote plus et ne saute plus à la fin |
| les sept titres et les deux comptes, sur le build final | tous présents ; `"killer"` déjà dessiné : **0 fois** |

**Hygiène** : `packages/simulation/matches/` **vide**, aucun `replay.json` à la racine de la simulation, le bac à sable effacé, **l'index vide**, aucun fichier `.bak`.

---

## Ce sur quoi je demande au relecteur d'insister

1. **L'écart n° 2 — le double rejeu de la partie à chaque ligne.** `answer()` rejoue la partie une seconde fois pour remplir `held`, et une ligne **refusée** la rejoue aussi. J'ai choisi un seul endroit de remplissage plutôt que la performance, et je l'ai écrit. **Mais je ne l'ai toujours pas mesuré** : je ne sais pas ce que ça coûte sur `mate-in-nine` (54 coups) dans la page. Si c'est perceptible, le remède est de remplir `held` dans les branches qui ont déjà un `Match` en main — plus de code, et un risque qu'une branche l'oublie. **C'est le seul doute de ce document qui reste entier.**

2. **L'écart n° 4 — le tout premier rendu de la page.** Le fond est corrigé : choisir une partie remplit le panneau, et deux tests le tiennent. Reste qu'à l'ouverture, avec une partie déjà sélectionnée dans la liste, **rien n'est dessiné** — ni le panneau ni la fenêtre. J'ai écrit dans le critère de fin de la story ce que *« sans rien taper »* veut dire, et pourquoi je n'ai pas dessiné la partie présélectionnée au chargement *(une partie entière rejouée à chaque ouverture)*. **Si ça ne tient pas, c'est à trancher**, et ce n'est pas à moi de le faire seul.

3. **Le test qui épingle « le JSON montré est le fichier ».** Il compare `jsonOf(card)` à `readFileSync(…).trimEnd()`. **Le `trimEnd()` est un choix** : les fichiers finissent par un saut de ligne que `JSON.stringify` ne produit pas. Je crois que c'est honnête — ce qui est montré est le contenu, pas le saut de ligne final — mais c'est une tolérance, et elle mérite d'être regardée.

4. **L'écart n° 11, le bump.** Je n'ai pas bumpé, et je n'ai pas committé. Si le bouton de `/` part dans le même lot, ce lot bumpe MINOR. **Je demande qu'on me dise comment découper avant de committer**, plutôt que de le décider seul.

6. ~~**Mon harnais de mutation, maintenant qu'il est réparé.**~~ **Essayé plutôt que demandé.** J'allais écrire ici *« je n'ai pas éprouvé le garde `sha256` »* — exactement l'affirmation non essayée que la 4.1.1 m'a reprochée. Donc je l'ai essayée : un script qui **reproduit le bug du 2026-10-30 à l'identique** — il applique la mutation **et** écrase la sauvegarde avec la version mutée. Sortie :

   ```
   === SABOTAGE === 0 red
      sha256 restauré : *** NON *** debf3801fd8d -> cd5a2099ca73
   ```

   ⚠️ **Et `0 red` est le point important** : la mutation choisie était anodine, donc la suite restait verte. C'est le cas dangereux — celui où une mutation oubliée ne se signale par rien. Le garde l'attrape quand même, parce qu'il ne regarde pas les tests, il regarde le fichier. Le fichier a été restauré depuis une copie à part, et la sauvegarde empoisonnée retirée.

5. **`priceOf` sur un coût à deux couleurs.** Le trou existait — aucune carte du dépôt n'en porte, donc rien n'éprouvait l'ordre des pastilles. **Bouché** : un test pose `{ white: 2, blue: 1 }` et exige les deux pastilles dans l'ordre que la carte écrit. J'ai d'abord cru qu'un coût multicolore était interdit par l'ADR-17 ; `problemsWith` ne vérifie que deux choses, que chaque couleur soit connue et que le total tienne entre 1 et le plafond — **il est donc légal**, et le test est légitime.

---

## Ce qui n'a pas été fait

- **Écrire une carte en français.** C'est la [story 4.1.6](./STORY-4.1.6-une-carte-ecrite-en-francais.md), et l'utilisateur l'a explicitement mise après celle-ci : *« ca on peut le faire dans la prochaine story et le moteur d'avant dans une story plus tardive »*.
- **L'illustration d'une carte.** Signalée comme oubliée par la 4.1.4 ; elle le reste, volontairement.
- **Chercher une carte, filtrer par couleur ou par prix.** 38 cartes tiennent sur un écran.
- **Modifier une carte depuis la page.** Une carte entre par un commit, jamais par un écran.
- **Rien d'autre.** Le seul trou que j'avais signalé — `priceOf` sur un coût à deux couleurs — a été bouché plutôt que laissé au relecteur.
