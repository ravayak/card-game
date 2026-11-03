# Review — STORY 4.1.5 : L'index des cartes, et la carte qu'on ouvre

*Relu le 2026-10-31.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-11-02

Les **onze** constats sont traités, et le développeur en a ajouté deux que cette relecture n'avait pas vus. Les **huit** commandes sont vertes, remesurées une par une : `npm test` **60 fichiers · 2335 tests · 0 échec**, `npm run coverage` **100 % — 3916 / 2641 / 661 / 3330**, `typecheck`, `typecheck:engine`, `typecheck:web` et `lint` à **0** *(0 avertissement)*, `npm run build` ✓, `check-cards` **no problem in 38 cards**. Le dénominateur de branches est bien **2641** : les deux qui manquaient étaient celles de la correction absente, et l'explication se vérifie.

**Les trois mutations qui comptaient ont été rejouées ici, et les trois sont tuées, nommément** :

| Mutation | Rouges | Le test qui tombe |
|---|---|---|
| **MX** — `Accordion type="multiple"` → `"single" collapsible` | 1 | *« keeps two cards of the SAME section open at once »* — un test **neuf**, sur deux cartes de la même section |
| **M12b** — main et pioche échangées dans `ROWS` | 3 | *« puts the hand in the hand row and the deck in the deck row, camp by camp »* — chaque rangée lue **par le mot affiché**, en valeurs écrites, avec son cas témoin |
| **le bloquant 1** — le rejeu n'est plus reconnu dans `stillHeld` | 1 | *« survive a line the command refuses, on a match and on a replay alike »* |

Les deux premières **survivaient** à la passe du 2026-10-31 ; la troisième tenait la correction qui manquait à l'arbre. Les trois fichiers mutés sont restaurés et recontrôlés au `sha256` — `Réussi` sur les trois.

**Les trois bloquants sont levés** : `stillHeld` lit `now.replay` et son coup `at` *(une faute de frappe pendant un rejeu ne saute plus à la main de la dernière prise de main)* · la table des mesures du compte rendu dit maintenant ce que les commandes rendent · `draw()` pose la réponse comme `run()`, donc choisir une partie remplit le panneau et le fait suivre, étiquette comprise.

**Les mineurs aussi**, chacun daté et renvoyant à son numéro : `cardsOf` a retrouvé sa documentation, le compte de fichiers dit **dix**, `PAINTED` passe par les noms exportés, la recette dit **sept** sections, et le test *« are the very lists the drawing prints under the board »* porte enfin des valeurs écrites des deux côtés au lieu de se comparer à lui-même.

**Ce qui reste ouvert, déclaré par le développeur et non mesuré** : le double rejeu de la partie à chaque ligne. Ce n'est pas un défaut de cette story — c'est un coût qu'il annonce sans l'avoir chiffré, et il a eu raison de le dire tel quel plutôt que de l'habiller.

**Une remarque, qui ne vaut pas un constat** : le garde au `sha256` qui a prouvé cette passe est **sa méthode de travail**, pas un fichier du dépôt. Il a protégé ce lot ; rien dans le dépôt ne le tiendra au suivant.

---

## Verdict : ❌ NON CONFORME

La page `/cards` est faite, bien faite, et son contenu est le fichier des 38 cartes au caractère près — mesuré, et vu dans un navigateur. Mais **quatre des huit commandes que le compte rendu annonce vertes sont rouges dans l'arbre livré** : une ligne de correction que le compte rendu décrit en détail n'y est pas, et avec elle tombent `npm test`, `npm run coverage`, `npm run typecheck` et `npm run build`.

---

## Les mesures

Toutes prises par moi, sur l'arbre de travail tel qu'il est (HEAD `ef83920`, index vide).

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | ❌ **60 fichiers · 2330 tests · 1 échec** | « 0 échec » |
| `npm run coverage` | ❌ **échec, et aucun rapport imprimé** *(vitest n'écrit pas la couverture quand un test tombe)*. Forcé avec `--coverage.reportOnFailure` : `Statements 3914/3914` · **`Branches 2638/2639` = 99.96 %** · `Functions 660/660` · `Lines 3328/3328` → `ERROR: Coverage for branches (99.96%) does not meet global threshold (100%)` | « 100 % — 3914/**2641**/660/3328 » |
| `npm run typecheck` | ❌ **échec** — `apps/web/lib/simulation.ts(172,46): error TS6133: 'now' is declared but its value is never read.` | « 0 erreur » |
| `npm run typecheck:engine` | ✅ 0 erreur | 0 erreur |
| `npm run typecheck:web` | ❌ même erreur | « 0 erreur » |
| `npm run lint` | ⚠️ code 0, mais **1 avertissement** : `172:46 'now' is defined but never used` | « 0 » |
| `npm run build` | ❌ **échec** — `Running TypeScript … lib/simulation.ts(172,46): error TS6133` → `Failed to type check.` **Aucune ligne `○ /cards` n'est imprimée : la fabrication s'arrête avant.** | « ✓ Compiled successfully — `○ /cards` » |
| `npm run check-cards` | ✅ `no problem in 38 cards` | idem |

**Le dénominateur de branches diffère : 2639 chez moi, 2641 annoncées.** Ce n'est pas un arrondi — c'est le signe que le fichier mesuré par le développeur portait **deux branches de plus** que celui qui est livré. Les deux branches manquantes sont exactement celles qu'aurait posées la correction décrite au §2 de son compte rendu.

### Le test qui tombe

```
apps/web/lib/__tests__/simulation.test.ts:672
> the cards each camp holds, as the page receives them
  > survive a line the command refuses, on a match and on a replay alike
AssertionError: expected undefined to be 'mate-in-nine'
```

Reproductible seul, hors de toute autre suite.

### Vérifié aussi, pour de vrai

- **Serveur de développement sur le port 3141** *(`next dev`, `CARD_SIMULATION` détourné)*, **tué avant de rendre la main** — plus rien n'écoute sur 3141, le 3000 de l'utilisateur n'a pas été touché.
- `/cards` → **200**, aucune redirection · `/simulation` → **200** · `/protected` → **307 → /auth/login**. L'exemption du proxy marche réellement.
- Dans le HTML servi : les **sept** titres *(Cartes communes, Guerrier, Mage, Chasseur, Voleur, Prêtre, Druide)*, `38 cartes`, `17 cartes`, `aucune carte pour l'instant` **deux fois**, et `killer` **une seule fois** — dans la donnée passée au navigateur, jamais dans un bloc de JSON déjà dessiné. Le dépliant ne fabrique bien son JSON qu'ouvert.
- **Les deux exemples de `Docs/commandes/match.md` rejoués au terminal**, dans un dossier détourné : `lower got 5 cards — 4 in hand, 1 in deck` et `upper got 3 cards — 3 in hand, 0 in deck`, et la ligne `lower  crystals none · hand snare, bolt, archer, blink · deck 1`. **Les trois sortent mot pour mot.**
- `packages/simulation/matches/` est **vide**, aucun `replay.json` à la racine du paquet, l'index git est **vide**, et `git status` porte les mêmes 28 entrées qu'au départ.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `/cards` liste les **six** classes et les **38** cartes, chacune dans un dépliant qui montre son JSON | ✅ | sept sections *(communes + six classes)* dans le HTML servi ; `counts the cards the repository holds, section by section` épingle 17/6/7/7/1 et leur somme ; `is the file itself, character for character, for every card of the repository` compare les 38 fichiers à `jsonOf` |
| Sur `/simulation`, la main et la pioche de chaque camp sont **visibles sans rien taper**, et chaque carte s'ouvre d'un clic | ❌ | `draw()` *(`screen.tsx:131-137`)* n'appelle **jamais** `setSimulation` — seul `run()` le fait *(ligne 117)*. Choisir une partie dans la liste n'alimente donc pas `simulation.inHand`, et le panneau reste absent jusqu'à ce qu'on **tape** une ligne. Voir constat 3 |
| `<camp> deck …` imprime une phrase qui dit combien de cartes sont en main et combien en pioche, **comptées sur le moteur** | ✅ | rejoué au terminal et par l'API ; M8 *(la phrase recopie ce qui a été tapé)* fait tomber `splits what is over the hand into the deck: five cards, four in hand`, et lui seul |
| Les mesures sont vertes, couverture à 100 % comprise | ❌ | quatre commandes rouges, couverture 99.96 % |

---

## Les mutations — rejouées, avec le texte exact du compte rendu

Chaque mutation a été appliquée sur **la suite entière**, les rouges relevés par leur nom dans le rapport JSON de vitest, puis le fichier restauré et son `sha256` recontrôlé. **La suite part de 1 rouge** *(le test ci-dessus)* : la colonne « rouges » en est nette.

| | La ligne cassée | Rouges mesurés | Annoncés | |
|---|---|---|---|---|
| M1 | le rangement cache les classes vides | **3** | 3 | ✅ |
| M2 | les cartes communes avalent toutes les cartes | **5** | 5 | ✅ |
| M3 | le JSON est rendu sans indentation | **2** | 2 | ✅ |
| M4 | le garde du morceau vide saute | **1** | 1 | ✅ |
| M5 | le dernier morceau du JSON est perdu | **2** | 2 | ✅ |
| M6 | une clé n'est plus reconnue comme une clé | **1** | 1 | ✅ |
| M7 | `cardsHeld` échange la main et la pioche | **16** | 15 | ✅ *(un de plus, pas un de moins)* |
| M8 | la phrase de `deck` recopie ce qui a été tapé | **1** | 1 | ✅ |
| M9 | `held` survit à un `delete` | **2** | 2 | ✅ |
| M10 | `/cards` n'est plus exemptée du proxy | **1** | 1 | ✅ |
| M11 | le rejeu rend la main du coup zéro | **1** | 1 | ✅ |
| M12a | la ligne « main » montre la pioche | **4** | 4 *(M12)* | ✅ |
| M13 · M14 | une ligne refusée efface le panneau | **non rejouables** | 1 · 1 | ❌ le test qu'elles tuent est **déjà rouge** |
| **M12b** *(la mienne)* | main et pioche **échangées** dans le panneau | **0** | — | ❌ **survivante** |
| **MX** *(la mienne)* | `Accordion type="multiple"` → `type="single" collapsible` | **0** | — | ❌ **survivante** |

**Les douze mutations rejouables du compte rendu tiennent, chiffre pour chiffre.** M7 en donne même une de plus que promis : les rouges comprennent `scripts/match-command.test.ts` et `scripts/replay.test.ts`, écrits avant cette story — la preuve de *« une lecture, deux lecteurs »* est réelle.

**Les deux points sur lesquels le compte rendu demandait d'insister sont confirmés :**

1. *« un de mes propres tests mentait »* — la version récrite de `follow a replay: its own match, at the move it stopped on` tombe bien sous M11, **nommément et seule**.
2. *« M7 ferait rougir 15 tests »* — comptés : 16.
3. *« `/cards` renvoyée vers la connexion »* — tenu par un test, et M10 le fait tomber nommément. Le bannissement du `startsWith` est éprouvé par `do not include a path that merely begins with the same words`, qui essaie sept chemins.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `apps/web/lib/simulation.ts:172-176` | **La correction du défaut n° 2 du compte rendu n'est dans l'arbre qu'à moitié.** `stillHeld(words, now)` prend `words[0]` pour un identifiant de partie : sur une ligne de rejeu refusée, `words[0]` vaut `replay`, `heldInMatch('replay', …)` ne trouve rien, et le panneau s'efface. Le paramètre `now` **n'est utilisé nulle part dans le corps** — c'est lui qui portait la réponse. Mesuré en direct contre le serveur : `POST {"words":["replay","show"]}` → `failed: true`, **`inHand: null`**, là où la même faute sur une partie rend bien ses cartes | `npm test` rouge, `npm run typecheck` rouge, `npm run typecheck:web` rouge, `npm run build` rouge, `npm run coverage` rouge *(99.96 %, branche non prise : `packages/simulation/src/saved-match.ts:903`, le garde `id === undefined` de `heldInMatch`, que plus aucun appelant n'atteint)*. **Quatre commandes et le seuil de couverture, pour une ligne** |
| 2 | 🔴 bloquant | `implementation-artifacts/HANDOVER-STORY-4.1.5.md`, table « Les mesures annoncées » | **Quatre mesures annoncées vertes sont rouges**, et une cinquième est inexacte : `npm test` *(« 0 échec » → 1)*, `npm run coverage` *(« 100 % · 2641 branches » → 99.96 % · 2639)*, `npm run typecheck` et `typecheck:web` *(« 0 erreur » → 1)*, `npm run build` *(« ✓ Compiled successfully — `○ /cards` » → `Failed to type check`, la ligne `○ /cards` n'est jamais imprimée)*, `npm run lint` *(« 0 » → 1 avertissement)*. Le dénominateur de branches **2641 contre 2639** dit que l'arbre mesuré n'est pas l'arbre livré | `story-workflow.md` : *« Annoncer une mesure qu'on n'a pas obtenue, ou taire un écart, coûte plus cher que le défaut lui-même. »* Un relecteur qui aurait cru la table n'aurait rien lancé |
| 3 | 🔴 bloquant | `apps/web/components/simulation/screen.tsx:117` et `131-137` | **Le critère de fin *« visibles sans rien taper »* n'est pas tenu, et la raison écrite pour l'écarter est fausse.** L'écart n° 4 du compte rendu dit : *« en pratique on ne le voit pas : choisir une partie dans la liste dessine son plateau, donc remplit le panneau »*. `draw()` appelle `ask([id,'show','board'])` et n'alimente que le journal : **`setSimulation` n'est appelé qu'à la ligne 117, dans `run()`**. Choisir une partie ne remplit donc **pas** le panneau, et il n'y a pas de dessin au montage. Rien n'apparaît avant qu'on ait tapé | `story-workflow.md`, encadré ⚠️ : *« une raison d'écartement est une affirmation comme une autre »*. Ici la raison était vérifiable en lisant cinq lignes du fichier qu'elle décrit |
| 4 | 🟠 majeur | `apps/web/components/simulation/screen.tsx` *(même cause que 3)* | **Le panneau peut montrer une autre partie que celle qui est ouverte.** On tape une ligne sur la partie A *(panneau = A)*, on choisit B dans la liste : le journal dessine B, `open` devient B, `simulation.inHand` reste **A** — étiquette comprise. C'est exactement ce que le champ `HeldInMatch.id` devait empêcher *(« sans ce nom le panneau aurait montré la main d'une partie sous l'étiquette d'une autre »)* : l'étiquette est juste, mais elle nomme la mauvaise partie | aucun test ne couvre le passage d'une partie à l'autre par la liste |
| 5 | 🟠 majeur | `apps/web/components/cards/index.tsx:64` · `__tests__/index.test.tsx` *(« keeps a card of one section open while another section is opened »)* | **Le piège 2 de la story n'est tenu par aucun test.** Mutation MX : `type="multiple"` → `type="single" collapsible` ⇒ **0 rouge sur 2330 tests.** Le test qui annonce la décision ouvre `archer` *(cartes communes)* puis `snare` *(Chasseur)* — **deux `Accordion` différents** : les deux restent ouverts quel que soit le `type`, et quel que soit le découpage. Il serait donc encore vert avec un `Accordion` unique pour la page, qui est précisément ce que la story interdit. La story l'exigeait : *« À décider en écrivant, et à tenir par un test »* | c'est la forme *« une assertion qui regarde à côté »* de `build-test-dev-commands.md` : vraie, voisine de la règle, et insensible à elle. Il faudrait deux cartes **de la même section** |
| 6 | 🟠 majeur | `apps/web/components/simulation/in-hand.tsx:88` et `92` | **Échanger la main et la pioche dans le panneau ne tue rien.** Mutation M12b ⇒ **0 rouge.** Les quatre tests du panneau cherchent les pastilles **dans tout le panneau** *(`within(getByLabelText('the cards in play'))`)*, jamais dans la ligne « main » ou la ligne « pioche » ; `writes a dash where a camp holds nothing` compte 2 tirets et 3 boutons, que l'échange conserve. M12a *(la ligne « main » montre la pioche)* tombe, le pur échange passe. La story demandait *« le test des pastilles, **par la valeur** »* : la valeur est tenue dans le paquet, **pas à l'écran** | une inversion des deux rangées partirait en production sans qu'un test bronche |
| 7 | 🟡 mineur | `packages/simulation/src/saved-match.ts:420-432` | **Le commentaire de `cardsOf` est devenu orphelin.** Les types `Held` / `HeldInMatch` ont été insérés **entre** le bloc `/** A camp's cards, named… */` et la fonction qu'il documentait : deux blocs JSDoc se suivent, le premier ne documente plus rien, et `cardsOf` n'a plus de documentation | un lecteur attribuera la phrase de `cardsOf` au type `Held` |
| 8 | 🟡 mineur | `apps/web/components/simulation/screen.tsx:28` | *« un test le vérifie en lisant les **six** fichiers »* — la garde des mots interdits en lit **dix** depuis cette story *(six + les quatre neufs)*. Le compte n'a pas suivi la liste | un commentaire qui a l'air exact et qui ne l'est pas |
| 9 | 🟡 mineur | `apps/web/components/cards/card-json.tsx:30-36` | `PAINTED` écrit ses clés en clair — `key:`, `text:`, `number:`, `word:`, `plain:` — alors que `lib/cards.ts` exporte `KEY`, `TEXT`, `NUMBER`, `WORD`, `PLAIN` **pour cela**. Le type `Record<Morsel, string>` fait que le compilateur attraperait une faute de frappe, mais la règle *« Pas de chaîne de caractères en dur »* de `language.md` demande les noms | un renommage de morceau se fait à deux endroits au lieu d'un |
| 10 | 🟡 mineur | `implementation-artifacts/STORY-4.1.5-…md:231` | La recette dit *« Ouvrir `/cards` : **six** sections »* ; la page en dessine **sept** *(les communes, puis six classes)*, et le compte rendu écrit d'ailleurs *« les sept sections »*. Le critère de fin, lui, dit bien *« les six classes »* | la story et son compte rendu ne donnent pas le même nombre |
| 11 | 🟡 mineur | `packages/simulation/src/saved-match.test.ts` *(« are the very lists the drawing prints under the board »)* | Les deux côtés de l'assertion viennent de `cardsHeld` : le test compare le résultat d'une fonction à lui-même, à un rejeu près. Il ne peut tomber que si les **deux** lectures de la même partie divergent. Ce que son titre annonce — *« une lecture, deux lecteurs »* — est en réalité tenu par M7, qui fait rougir des tests à valeurs littérales | pas un faux test au sens strict, mais il ne prouve pas ce que son titre promet |

**Rien à signaler sur le reste** : `packages/engine` n'importe toujours rien *(`typecheck:engine` vert, aucun fichier du moteur touché)* ; aucun nombre de règle en dur ; aucun fichier de code à la racine de `src/` ; la coloration ne fabrique aucun HTML *(`dangerouslySetInnerHTML` n'apparaît que dans un commentaire qui l'interdit)* ; `apps/web/lib/cards.ts` et `apps/web/lib/no-account.ts` sont bien **dans** la mesure et à 100 % *(lu dans `coverage-summary.json`, pas déduit)* ; aucune commande n'a été ajoutée au `package.json`, et `Docs/commandes/README.md` a tout de même reçu sa ligne pour `/cards` ; les deux fichiers supprimés sont **vraiment** partis, plus rien ne les importe, et ce qu'ils tenaient — les trois chemins, et le bannissement du `startsWith` — est repris et éprouvé dans `no-account.test.ts`.

**Les statuts** : `STORY-4.1.5` et `HANDOVER-STORY-4.1.5` portent tous deux 🔨 **EN COURS**, et le développeur n'a touché aucun des trois. C'est la règle, et elle est tenue. La ligne de la 4.1.7 passée ✅ dans l'epic est légitime : les trois fichiers de cette story-là sont ✅ depuis le 2026-10-30, relecture close comprise.

**Le bump** : rien n'est commité, la version reste `0.35.0`, et la question est laissée au commit. C'est correct — et le compte rendu a raison, `apps/web/app/page.tsx` est la page du joueur, donc le lot qui porte son second bouton bumpe MINOR.

---

## Ce qui est bien fait

- **`lib/cards.ts` est du travail propre et réellement éprouvé.** Douze mutations rejouées, douze mortes, chiffre pour chiffre. Le test `is the file itself, character for character, for every card of the repository` est celui qui compte : il transforme *« la page montre le fichier »* d'une promesse en une égalité, carte par carte, et il est le seul garde-fou contre un fichier indenté autrement.
- **Le piège principal de la story est traité pour de bon.** Aucun nom de carte n'est cherché dans le texte imprimé : le test `shows them although the answered text names no card at all` en est le cas témoin, et M7 prouve que la ligne sous le plateau et les pastilles passent par la même lecture — en faisant rougir des tests écrits avant cette story.
- **Les deux faux tests que le développeur a trouvés lui-même étaient de vrais faux tests**, et leurs versions récrites tombent nommément sous la mutation qui les vise.
- **La documentation ne ment pas.** Les deux exemples de `Docs/commandes/match.md` sortent du terminal mot pour mot, vérifié en les rejouant ; `simulation.md` décrit la page telle qu'elle est.
- **L'hygiène est irréprochable** : `matches/` vide, pas de curseur de rejeu égaré, index git vide.

---

## Ce que je recommande

1. **Remettre la correction manquante dans `stillHeld`** *(constat 1)* — la partie d'une ligne de rejeu refusée n'est pas `words[0]`, c'est le rejeu ouvert. Puis **relancer les cinq commandes** : `npm test`, `npm run coverage`, `npm run typecheck`, `npm run lint`, `npm run build`, et vérifier que la branche `saved-match.ts:903` redevient atteignable. Et **rejouer M13 et M14**, qu'aucune relecture n'a pu jouer jusqu'ici.
2. **Récrire la table des mesures du compte rendu sur des chiffres pris après la dernière modification** *(constat 2)* — `build-test-dev-commands.md` : *« Les mesures d'un compte rendu se prennent en dernier. »*
3. **Trancher le critère *« visibles sans rien taper »*** *(constats 3 et 4)*, et **retirer la raison fausse** de l'écart n° 4. Soit `choose()`/`draw()` posent la réponse par `setSimulation` — ce qui règle 3 et 4 d'un coup —, soit le critère est récrit dans la story en disant ce qu'il devient. Un test doit couvrir le passage d'une partie à l'autre par la liste.
4. **Donner un vrai test au piège 2** *(constat 5)* : deux cartes de **la même** section ouvertes en même temps. Puis rejouer MX et montrer qu'elle tombe.
5. **Éprouver quelle rangée porte quelle liste** *(constat 6)* : lire la ligne « main » et la ligne « pioche » séparément. Puis rejouer M12b.
6. Les mineurs 7 à 11 : rattacher le commentaire de `cardsOf`, corriger « six fichiers » → dix, employer les constantes dans `PAINTED`, accorder le compte de sections entre la story et la page, et soit renforcer soit déclasser le test du constat 11.
