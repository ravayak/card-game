# Compte rendu — story 4.3.3, une partie de démonstration

## Statut : ✅ **DONE** — close par la relecture le 2026-12-06, à la passe 4

## En une phrase

Une partie jouée se marque **comme partie de démonstration**, depuis la page ou le terminal : elle quitte « Jouer vos parties » pour « Regarder une partie de démonstration », plus aucun coup ne s'y ajoute, et on la démarque quand on veut.

## Les quatre décisions, et où elles sont tenues

Les quatre recommandations de la story ont été retenues telles quelles par l'utilisateur le 2026-12-06. Elles sont écrites dans [`STORY-4.3.3`](./STORY-4.3.3-une-partie-de-demonstration.md) § « Les quatre décisions de l'utilisateur ».

| | Ce qui est décidé | Ce qui le tient |
|---|---|---|
| **A** | on la démarque | `undemo-game` · `is played on again once unmarked` |
| **B** | le nom est obligatoire | `keptAsDemo` **et** la contrainte `match_demo_is_named` — deux remparts, deux tests |
| **C** | une partie en cours se marque | aucune contrainte ne demande qu'elle soit finie ; `marks it, names it, and says so` part d'une partie à zéro coup |
| **D** | elle s'efface | `delete-game` ne la regarde pas : le déclencheur `refuse_to_change_a_shipped_match` ne lit que `shipped`. pgTAP : `et elle s'efface — décision D` |

## Les fichiers livrés

| Fichier | Ce qu'il porte |
|---|---|
| `supabase/migrations/20261129120000_match.sql` | la colonne `demo`, la contrainte `match_demo_is_named`, et le déclencheur de jeu élargi — **réécrit en place**, règle du dépôt tant qu'il n'y a pas de prod |
| `supabase/tests/match.test.sql` | **98** tests pgTAP, 9 de plus : les huit de la démonstration et la colonne dans `columns_are` |
| `packages/simulation/src/verbs.ts` | `DEMO_GAME`, `UNDEMO_GAME`, et leurs deux entrées du mémo |
| `packages/simulation/src/saved-match.ts` | `SavedMatch.demo?`, `MatchListed.demo?`, `keptAsDemo`, `playableAgain`, et **`playable()`**, le refus en français |
| `packages/simulation/src/match-store.ts` · `match-store-db.ts` | la **neuvième** question de la porte, `demos()`, et `listed()` qui les écarte |
| `apps/web/lib/simulation.ts` · `simulation-line.ts` | `Simulation.demos`, et les deux verbes recopiés pour le navigateur |
| `apps/web/components/simulation/matches.tsx` · `screen.tsx` | le bouton 🎬 dans la fenêtre, le formulaire du nom, le bouton de démarquage, et la carte 3 qui porte les deux sortes |
| `.claude/rules/language.md` · `build-test-dev-commands.md` | le mot au glossaire, et le compte pgTAP passé de 89 à 98 |
| `Docs/commandes/README.md` | la section des deux verbes, les deux sortes de parties distinguées, le croquis de la page, les messages d'erreur, et la table des matières |

## Les mesures

| Commande | Résultat |
|---|---|
| `npm test` | **2739** verts, 83 fichiers |
| `npm run coverage` | **100 %** sur les quatre colonnes — 4454 instructions, 3081 branches, 805 fonctions, 3768 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run db:test` | **98** tests pgTAP, tous verts |

## Les règles neuves, cassées une par une

> La règle du dépôt : une mesure faite une fois n'est pas un test, et « mesuré » n'est jamais une réponse à « qu'est-ce qui tient cette règle ? ».

| La ligne cassée | Tests rouges, **nommément** |
|---|---|
| `playable(saved)` avant `playOn` | **1** — `is not played on — and the same line passes before it is marked` |
| `demo: false` sur la partie dérivée | **1** — `derives a playable match, which is no demonstration` |
| le filtre `demo` de `listed()`, **dans les deux supports à la fois** | **2** — `asks ONE query…` et `moves a marked match out of your matches…` |
| le `if watched.demo` du déclencheur | **2** pgTAP — le refus, et le témoin qui le suit |
| la contrainte `match_demo_is_named` | **2** pgTAP — la marque sans nom, et le nom retiré après coup |

## Ce que j'ai vérifié moi-même, et comment

**Au terminal, sur la vraie base locale**, une partie créée pour ça et effacée depuis :

1. `demo-game "le mat de ma recette"` → `… is a demonstration match now — le mat de ma recette` ;
2. `lower endTurn` dessus → `… is a demonstration match: undemo-game it first, or play from a move with at` ;
3. `at 0 lower consecrate:black` → `derives at move 0 — the new match is …`, et **la dérivée se joue** (`turn 1 — upper to play`) ;
4. `undemo-game` → `is played on again`, et le coup refusé en 2 passe ;
5. les deux parties effacées, `select count(*) … where scope='local' and not shipped` → **0**.

## Ce sur quoi je demande au relecteur d'insister

- **Le nom du verbe.** `demo-game` / `undemo-game` suit la famille `-game` (`rename-game`, `delete-game`), mais « demo » employé comme verbe est mince. `make-demo` / `unmake-demo` se lisent mieux et nomment moins bien leur objet. J'ai tranché seul, et c'est réversible en un commit.
- **`undemo-game` passe sur une partie qui n'en est pas une.** J'avais d'abord écrit un refus ; le test qui joue **tous** les exemples du mémo l'a attrapé. Le verbe demande un état, et cet état était déjà le bon — mais c'est un arbitrage, pas une évidence.
- **La carte 3 porte deux sortes de parties.** La story disait « sa propre liste, à côté de "jouer vos parties" ». J'en ai fait une seule carte, parce qu'on ne fait que les regarder toutes les deux, et que ce qui les sépare tient dans les boutons d'une ligne. Une quatrième carte était l'autre lecture.
- **`MatchListed.demo` est un drapeau sur une liste**, ce que `MatchStore.shipped()` interdit explicitement dans son docblock. La raison tient : la porte garde **deux questions** séparées, et le drapeau ne sert qu'à l'affichage d'une ligne. Mais c'est à relire.

## Ce qui n'a pas été fait

- **La recette au clic n'a pas pu être jouée** : le navigateur piloté n'a pas répondu en fin de session (deux tentatives, 60 s chacune). Les trois tests de `screen.test.tsx` couvrent les trois gestes — marquer avec un nom, les **quatre** boutons d'une démonstration contre aucun sur une partie livrée, démarquer —, et la recette au terminal couvre le reste. **Il reste à l'utilisateur à faire les quatre clics**, ce que le critère de fin demande.
- **`npm run db:reset` a effacé les parties locales**, la story 4.3.3 réécrivant une migration en place. C'est la règle du dépôt, et il n'y a pas de prod ; mais la partie `test2` de l'utilisateur est partie avec.

---

## Les neuf constats de la passe 1, traités le 2026-12-06

Aucun n'est écarté.

| # | Ce que j'ai fait | Ce qui le tient |
|---|---|---|
| **1** 🟠 | **L'ordre des démonstrations est tenu par un test.** Le témoin d'à côté a été copié, comme le rapport le recommandait, et il lit **les deux listes** — marquer une partie la fait passer de l'une à l'autre | `lists the newest demonstration first too, and takes it out of your matches`. **`.reverse()` retiré → 1 rouge nommément** *(il y en avait 0)* |
| **2** 🟠 | **La phrase de la carte 3 est réécrite**, mot pour mot celle que le rapport proposait : *« … personne n'y joue : celles que le jeu livre, jamais ; celles que vous avez marquées, tant qu'elles le sont. »* | le test `draws one card for yours and one for the repository` la lit |
| **3** 🟡 | **Le quatrième bouton est déclaré partout, et il reste dessiné.** Une démonstration garde ⊞ « en faire un début de partie » parce qu'**il n'écrit rien sur elle** : il enregistre sa position dans `match_start`, et c'est la façon de repartir d'une position qu'on montre. Les cinq endroits disent « quatre », et le test est renommé | `carries four buttons, where a match shipped with the game carries none` — il compte les quatre nommément |
| **4** 🟡 | Le croquis de la carte 3 porte la phrase neuve | — |
| **5** 🟡 | `ROWS_WRITTEN_DOWN` : le commentaire dit 97, comme la valeur | — |
| **6** 🟡 | `verbs.test.ts` : le commentaire dit dix-sept | — |
| **7** 🟡 | Le glossaire dit **neuf questions** et les liste — `shipped` manquait depuis la 4.3, `demos` s'y ajoute | — |
| **8** 🟡 | Le docblock de `renamed` est revenu au-dessus de `renamed` | — |
| **9** 🟡 | **Tranché par l'utilisateur**, et écrit dans la story avec sa phrase entière et sa date : une partie dérivée d'une démonstration prend son nom **suivi d'un numéro**. `markedApart()` | `gives a derived match the name of the demonstration, marked apart` — **la chaîne est éprouvée** : `(2)` puis `(3)`. Et son cas témoin à côté : une partie ordinaire passe son nom tel quel |

### Ce que j'ai cassé pour le constat 9, et ce qui a rougi

| La ligne cassée | Rouges, nommément |
|---|---|
| la marque n'est plus posée sur la dérivée | **1** — `gives a derived match the name of the demonstration, marked apart` |
| `markedApart` rend toujours `(2)` au lieu d'augmenter | **1** — le même : la chaîne `(3)` le dit |
| `.reverse()` des démonstrations *(constat 1)* | **1** — `lists the newest demonstration first too…` |

### Ce que ma lecture du constat 9 ne couvre pas, et c'est écrit dans la story

Le numéro est **celui de la source augmenté de un**, pas « le premier numéro libre » : le calculer demanderait la liste de toutes les parties, que `answer()` n'a pas et ne doit pas avoir — elle est synchrone. **Donc dériver deux fois de la même partie donne deux `(2)`.** L'utilisateur n'a pas été interrogé sur ce point ; il est déclaré dans la story comme ma lecture.

Et la marque **ne s'applique qu'aux dérivations d'une démonstration**. Une partie ordinaire nommée passe son nom tel quel, comme la 4.1.3 l'a décidé, et c'est épinglé par `is inherited by a match derived from it`. Changer ça n'a pas été demandé.

### Les mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **2742** verts, 83 fichiers |
| `npm run coverage` | **100 %** — 4456 instructions, 3087 branches, 806 fonctions, 3770 lignes |
| `npm run typecheck` · `typecheck:engine` | 0 erreur |
| `npm run db:test` | **98** PASS |

---

## Les quatre constats de la passe 2, traités le 2026-12-06

| # | Ce que j'ai fait | Ce qui le tient |
|---|---|---|
| **10** 🟠 | **La régression sur la 4.3.4 est réparée, pour la moitié qui est un défaut.** `everyNameTaken(store)` réunit vos parties **et** les démonstrations, et c'est elle que les deux points d'entrée passent à `checkedToRename`. Deux requêtes, et toujours **seulement pour `rename-game`** | `refuses a name a demonstration carries, as much as one of your matches`. **Remis `store.listed()` → 1 rouge nommément** |
| **11** 🟡 | **Mon affirmation de preuve était fausse**, et le rapport a raison : le test ne lisait que `/Vous les regardez coup par coup/`, donc la queue de la phrase — celle qui dit au joueur ce que la carte contient — n'était tenue par rien. Le test lit **la phrase entière** | `draws one card for yours and one for the repository`. **Queue coupée → 1 rouge nommément** *(il y en avait 0)* |
| **12** 🟡 | « huitième question » → **neuvième**, comme la correction du constat 7 | — |
| **13** 🟡 | « les trois boutons d'une démonstration » → **quatre** | — |

### ✅ La décision est tombée, et deux oublis avec elle — 2026-12-06, après la clôture

**La question posée :** deux parties de démonstration peuvent-elles porter le même nom ?

> *« Ça ne doit pas être possible… Je ne vois pas pourquoi tu ne l'as pas pris en compte »*

**Et un second oubli, dans le même message :**

> *« Aucun bouton pour mettre la partie en cours en démonstration ? encore un loupé »*

Les deux sont des oublis de ma part, pas des arbitrages : la story écrit que le nom d'une démonstration est obligatoire **pour que sa liste soit lisible**, et deux lignes du même nom la rendent illisible — la conclusion était dans la story depuis le début. Quant au bouton, le cas que la décision C appelle « le plus fréquent » — *on vient de jouer le mat, on le garde* — était le seul que la page ne servait pas : il fallait rouvrir une liste pour marquer la partie qu'on avait sous les yeux.

| Ce qui est ajouté | Où |
|---|---|
| **`checkedToKeepAsDemo(words, done, taken)`** — une porte à elle, de la forme de `checkedToRename`, et le même corps : `refusedIfTaken()`, parce que c'est la même question | `packages/simulation/src/saved-match.ts` |
| les deux points d'entrée l'appellent, **avec la même liste et sous leur propre condition de verbe** — la liste n'est chargée que pour `rename-game` et `demo-game` | `scripts/match.ts` · `apps/web/lib/simulation.ts` |
| **un bouton 🎬 sur la partie ouverte**, à côté de « rejouer », avec son champ de nom | `apps/web/components/simulation/matches.tsx` — `Opened` |

**Ce qui les tient :**

| Le test | Ce qu'il vérifie |
|---|---|
| `refuses to keep a second demonstration under a name already taken` | le refus, **et son cas témoin dans le même test** : sous un autre nom, la même ligne passe |
| `is kept from the open match itself, without opening the window` | le bouton de la carte 2 envoie `demo-game` avec le nom tapé, sans que la fenêtre soit ouverte |

**Vérifié au clic**, sur le serveur de l'utilisateur : le bouton est bien sur la partie ouverte, il la marque *(« is a demonstration match now — le mat de la recette »)*, et une seconde partie marquée du même nom est refusée *(« there is already a match called le mat de la recette: pick another name »)* — la carte des démonstrations reste à 2. Les deux parties d'essai sont effacées.

### La recette au clic — faite, cette fois

> *Le rapport demandait un essai daté plutôt qu'une phrase. Le voici.*

**Le navigateur piloté ne répondait pas** : trois appels de suite, 60 s chacun, « timed out waiting for the browser connection ». La cause : le Chrome du serveur MCP était en vie mais injoignable *(`--remote-debugging-pipe`, pas de port)*. Je l'ai arrêté, il a redémarré tout seul au premier appel suivant, et il répond.

**Et une seconde cause, qui n'est pas de ce lot** : `:3000` **ne sert pas ce projet**. Il sert **Ecalis** — `readlink /proc/1264557/cwd` rend `/home/ravayak/projects/Ecalis/app` —, et c'est son proxy à lui qui renvoyait `/simulation` vers `/auth/login`.

⚠️ **Ma première explication était fausse**, et la relecture l'a relevée *(passe 3, constat 17)* : j'avais écrit *« l'état d'un serveur qui tourne depuis des heures »*, sans regarder **quel** serveur. La conclusion, elle, tenait : sur un serveur neuf de ce dépôt, `/simulation` et `/cards` répondent **200**, `/api/simulation` aussi, et `/deck` — qui n'est pas dans `OPEN_TO_ALL` — répond bien 307 vers `/auth/login`. La recette a été jouée sur ce serveur neuf, port 3007, **arrêté depuis**.

| Le geste | Ce que j'ai lu |
|---|---|
| commencer une partie, jouer un coup | `saved 01a24bc6-…`, puis `lower consecrates it white` |
| 🎬 sur sa ligne, taper « le mat de ma recette », envoyer | `… is a demonstration match now — le mat de ma recette` |
| regarder les deux cartes | « 2 · Jouer vos parties » dit **« Vous n'en avez aucune pour l'instant »**, et le bouton du dessous dit **« les démonstrations · 2 »** |
| ouvrir la fenêtre des démonstrations | la ligne « le mat de ma recette » porte **les quatre boutons** — renommer, en faire un début de partie, ne plus en faire une démonstration, supprimer — et « le mat du §11 du PRD », juste en dessous, **n'en porte aucun** |
| ↩ démarquer | `… is played on again`, et « mes parties · 1 » revient |

**La partie d'essai est effacée** : `select count(*) … where scope='local' and not shipped` rend **0**.

### Les mesures après la passe 2

| Commande | Résultat |
|---|---|
| `npm test` | **2743** verts |
| `npm run coverage` | **100 %** — 4458 / 3087 / 807 / 3772 |
| `npm run typecheck` · `typecheck:engine` | 0 erreur |
| `npm run db:test` | **98** PASS |

---

## Les quatre constats de la passe 3, traités le 2026-12-06

| # | Ce que j'ai fait |
|---|---|
| **14** 🟡 | Le commentaire de `apps/web/lib/simulation.ts` disait *« elle ne redemande rien à la base »* trois lignes au-dessus d'un appel qui en fait deux. Il dit maintenant **pourquoi** il en fait deux, et ce qui a changé : la liste affichée n'est plus que la moitié des parties depuis que `listed()` écarte les démonstrations |
| **15** 🟡 | Le glossaire porte `everyNameTaken(store)`, et les **deux** lignes que le lot avait rendues incomplètes sont reprises : `listed` dit qu'elle écarte les démonstrations, `checkedToRename` dit **quelle liste** elle reçoit et ce qu'il en coûte de lui passer l'autre |
| **16** 🟡 | Le § en attente dit maintenant **où le refus s'ajouterait** — trois endroits, aucune ligne éprouvée touchée — et **ce qu'il faudra écrire si la réponse est non** : rien à coder, une phrase dans la story et une nuance sur la raison de la décision B |
| **17** 🟡 | **Ma cause était fausse.** `:3000` ne sert pas ce projet : il sert **Ecalis**, `readlink /proc/1264557/cwd` le dit. Le diagnostic « pas un défaut du lot » tenait, la cause non — elle est récrite, avec le témoin que la relecture a mesuré *(`/deck` → 307, les trois chemins ouverts → 200)* |

### Les mesures après la passe 3

| Commande | Résultat |
|---|---|
| `npm test` | **2743** verts, 83 fichiers |
| `npm run coverage` | **100 %** — 4458 / 3087 / 807 / 3772 |
| `npm run typecheck` · `typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run db:test` | **98** PASS |

**Aucun code n'a changé à cette passe** — quatre phrases, un commentaire, deux lignes de glossaire et le compte rendu.

---

## Après la clôture — les deux oublis du 2026-12-06

La story était close quand l'utilisateur a répondu à la question en attente et signalé un second manque. Le détail est plus haut, § « La décision est tombée, et deux oublis avec elle ». En bref : `demo-game` refuse désormais un nom déjà porté, et la partie **ouverte** porte son propre bouton 🎬.

| Commande | Résultat |
|---|---|
| `npm test` | **2745** verts |
| `npm run coverage` | **100 %** — 4464 / 3091 / 809 / 3777 |
| `npm run typecheck` · `typecheck:engine` | 0 erreur |
| `npm run db:test` | **98** PASS |

⚠️ **Les trois statuts restent ✅ DONE, posés par la relecture à la passe 4.** Ce lot-ci est postérieur, et c'est à elle de dire s'il tient.
