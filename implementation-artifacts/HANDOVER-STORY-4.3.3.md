# Compte rendu — story 4.3.3, une partie de démonstration

## Statut : ✅ **DONE** — close par la relecture à la **passe 9**, le 2026-12-07

## En une phrase

Une partie jouée se marque **comme partie de démonstration**, depuis la page ou le terminal : elle quitte « Jouer vos parties » pour « Regarder une partie de démonstration », plus aucun coup ne s'y ajoute, et on la démarque quand on veut.

## Les quatre décisions, et où elles sont tenues

Les quatre recommandations de la story ont été retenues telles quelles par l'utilisateur le 2026-12-06. Elles sont écrites dans [`STORY-4.3.3`](./STORY-4.3.3-une-partie-de-demonstration.md) § « Les quatre premières décisions de l'utilisateur ».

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
| `apps/web/components/simulation/__tests__/screen.test.tsx` | **cinq** tests de l'écran : les quatre boutons d'une démonstration contre aucun sur une partie livrée, le marquage depuis la fenêtre, depuis la partie ouverte, le refus dans une fenêtre, et le bouton absent de la carte qu'on ne fait que regarder |
| `apps/web/lib/__tests__/simulation.test.ts` · `scripts/match-command.test.ts` · `packages/simulation/src/saved-match.test.ts` · `match-store-db.test.ts` | les refus de nom, l'ordre des listes, les deux verbes et les deux supports |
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

- **La recette au clic n'a pas pu être jouée** *(à la livraison ; elle l'a été depuis, § plus bas)* : le navigateur piloté n'a pas répondu en fin de session (deux tentatives, 60 s chacune). Les **cinq** tests de `screen.test.tsx` couvrent les gestes — marquer avec un nom, les **quatre** boutons d'une démonstration contre aucun sur une partie livrée, démarquer —, et la recette au terminal couvre le reste. **Il reste à l'utilisateur à faire les quatre clics**, ce que le critère de fin demande.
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
| les cinq tests qui tiennent tout ça | `apps/web/components/simulation/__tests__/screen.test.tsx` · `apps/web/lib/__tests__/simulation.test.ts` · `scripts/match-command.test.ts` |
| **un bouton 🎬 sur la partie ouverte**, à côté de « rejouer », avec son champ de nom | `apps/web/components/simulation/matches.tsx` — `Opened` |

**Ce qui les tient :**

| Le test | Ce qu'il vérifie |
|---|---|
| `refuses to keep a second demonstration under a name already taken` | le refus, **et son cas témoin dans le même test** : sous un autre nom, la même ligne passe |
| `is kept from the open match itself, without opening the window` | le bouton de la carte 2 envoie `demo-game` avec le nom tapé, sans que la fenêtre soit ouverte |
| `says a refused name in a window, and keeps the field open` | le refus s'affiche **dans une fenêtre**, et le champ garde le nom tapé — huitième décision |
| `offers no marking on the card one only watches` | le bouton 🎬 **n'est pas** sur la carte des démonstrations — septième décision, second paragraphe |
| `refuses to keep a demonstration under a name another match carries` | l'appel du **terminal**, qui n'était tenu par rien — passe 5, constat 19 |

*(Les trois dernières lignes ont été ajoutées à la passe 6 : la table n'en portait que deux, et trois ajouts sur cinq étaient déclarés — constat 29.)*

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

---

## Les huit constats de la passe 5, traités le 2026-12-06

> *L'utilisateur a levé la limite des cinq passes : « on autorise autant de passes que nécessaire go ».*

### Le bloquant

| # | Ce que j'ai fait |
|---|---|
| **18** 🔴 | **Les trois décisions qui ne vivaient que dans des commentaires de code sont dans la story**, chacune sous son titre, avec sa date et les mots entiers de l'utilisateur : § « Une sixième décision » *(deux démonstrations ne portent pas le même nom)*, § « Une septième » *(le bouton sur la partie en cours, et pourquoi il ne s'affiche pas sur une partie qu'on regarde)*, § « Une huitième » *(un refus se lit devant le joueur, et le champ reste ouvert)*. **Et la règle y est écrite, pas seulement la citation.** Le glossaire dit maintenant « les **huit** tranchées le 2026-12-06 », et porte `checkedToKeepAsDemo` et `refusedIfTaken`. C'était la cinquième fois de cet Epic, et le reproche est juste |

### Le majeur

| # | Ce que j'ai fait |
|---|---|
| **19** 🟠 | **L'appel du terminal est tenu par un test.** `refuses to keep a demonstration under a name another match carries`, dans `scripts/match-command.test.ts` — le jumeau exact de celui de `rename-game`, qui était le cas témoin. **Rendu aveugle → 1 rouge nommément**, là où il y en avait 0 |
| **20** 🟠 | **Le lot commité est maintenant décrit.** Les trois changements de code que ni la story ni le compte rendu ne connaissaient — le garde `playable`, le refus montré dans le champ, le bouton d'envoi renommé « enregistrer » — sont les septième et huitième décisions ci-dessus, écrites dans la story avec les mots de l'utilisateur |

### Les cinq mineurs

| # | Ce que j'ai fait |
|---|---|
| **21** 🟡 | `everyNameTaken` et le glossaire disent **« les deux verbes qui posent un nom »**, et le « comme avant » est retiré — il était faux |
| **22** 🟡 | `matches.tsx:141` et la documentation disent **deux** boutons sur la partie ouverte, et le croquis de la carte 2 montre le 🎬 |
| **23** 🟡 | Le tableau des refus porte **sa ligne** pour un nom de démonstration déjà pris, et celle de `rename-game` dit « les deux verbes qui POSENT un nom » |
| **24** 🟡 | `checkedToKeepAsDemo` et `refusedIfTaken` sont au glossaire |
| **25** 🟡 | `README.md:332` dit **quatre** boutons. *(La passe 2 avait déclaré le constat 3 traité « partout » sur la foi d'un `grep` : il en restait un, et c'était celui-là.)* |

### Les mesures après la passe 5

| Commande | Résultat |
|---|---|
| `npm test` | **2769** verts |
| `npm run coverage` | **100 %** |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run db:test` | **120** PASS |

⚠️ **Les chiffres ont bougé depuis la passe 4** parce que la story 4.4 est dans le même arbre : elle ajoute la table `card`, ses 22 tests pgTAP et ses tests TypeScript. Les deux lots se mesurent ensemble.

---

## Les quatre mineurs de la passe 6, traités le 2026-12-06

| # | Ce que j'ai fait |
|---|---|
| **26** 🟡 | **Le croquis de la carte 2 est redressé, et mesuré** — les huit lignes font **76** colonnes, l'emoji compté pour deux. Ma réparation du mineur 22 l'avait cassé : le `│` de fermeture avait sauté sur les deux lignes de contenu, qui débordaient par-dessus le cadre. Troisième défaut du même croquis, et **le premier qu'une de mes réparations ait introduit** |
| **27** 🟡 | **La quatrième citation a son adresse** : § « Une neuvième décision » dans la story, avec les mots entiers et la règle — *un bouton qui ouvre un champ et celui qui valide ne portent pas le même mot*. Le commentaire du code y renvoie au lieu de la porter |
| **28** 🟡 | Le renvoi du compte rendu pointe sur le titre tel qu'il est : « Les quatre **premières** décisions » |
| **29** 🟡 | **Les cinq tests sont nommés**, et `screen.test.tsx` est dans la table des fichiers livrés. Elle n'en portait que deux : trois ajouts sur cinq étaient déclarés |

### Les mesures après la passe 6

| Commande | Résultat |
|---|---|
| `npm test` | **2772** verts |
| `npm run coverage` | **100 %** — 4506 / 3101 / 821 / 3811 |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run db:test` | **120** PASS |

⚠️ **Les chiffres montent parce que la story 4.4 est dans le même arbre.** Les deux lots se mesurent ensemble.

---

## Les quatre constats de la passe 7, traités le 2026-12-06

### Le majeur

| # | Ce que j'ai fait |
|---|---|
| **30** 🟠 | **Les deux tests ne tirent plus leur résultat au sort.** Leurs identifiants sont **écrits en clair**, par un `beginAs(id)` qui pose la partie sous l'identifiant qu'on choisit — le chemin que le dossier emploie déjà neuf lignes plus bas. **Mesuré : douze exécutions isolées du fichier, zéro échec**, là où la relecture en comptait 4 sur 12 et 2 sur 6. Le docblock de `beginAs` porte le chiffre du relecteur : 1987 paires sur 2000 partagent la milliseconde, et 1007 se trient à l'envers |

**Et le second est une dette de la 4.3.4, payée par ce lot en passant** : `lists the newest match first` n'est pas de cette story, mais **la cause est la même** — un `uuid` de version 7 dont les 48 premiers bits sont la milliseconde — et la réparer pour un seul des deux ne tiendrait rien.

### Les trois mineurs

| # | Ce que j'ai fait |
|---|---|
| **31** 🟡 | **Les croquis sont mesurés, tous**, pas seulement celui qu'on me signalait : un script parcourt le fichier, repère chaque bloc encadré et compare les largeurs, l'emoji compté pour deux. **Trois blocs étaient faux** — la fenêtre des parties *(74 contre 73)*, « Les commandes » *(77 contre 78)* et « Les cartes en jeu » *(61 contre 60)*. Les trois sont d'aplomb, et le seul bloc irrégulier qui reste est une légende à flèches, qui l'est exprès |
| **32** 🟡 | Le glossaire dit **neuf** décisions |
| **33** 🟡 | `screen.test.tsx` est **dans la table des fichiers livrés**, avec ce qu'il porte, et les deux autres fichiers de test avec lui. J'avais écrit « il y est » en ajoutant les noms dans une **autre** table |

### ⚠️ Ce que ces trois constats disent de ma façon de corriger

**Trois réparations sur quatre se sont déclarées faites « partout » sans l'être** — ici le 31 et le 33, et le 20 sur la story 4.4. À chaque fois le même geste : changer **une** occurrence, ou en ajouter une **ailleurs**, puis écrire « c'est fait ».

Et le cas le plus net est le 20 : la phrase que je laissais en place disait quoi faire — ***« il se lit sur `vitest.config.ts`, il ne se recopie pas »***. Un document qui porte sa propre consigne, et qu'on ne suit pas.

**Ce que je fais maintenant, et qui a servi tout de suite** : après avoir changé une ligne, **compter ce qui reste** — `grep -c`, ou un script qui mesure. C'est comme ça que les trois croquis faux du constat 31 sont sortis, au lieu du seul qu'on me signalait.

### Les mesures après la passe 7

| Commande | Résultat |
|---|---|
| `npm test` | **2772** verts |
| le fichier `simulation.test.ts` **seul**, douze fois | **0 échec** *(4 sur 12 avant)* |
| `npm run coverage` | **100 %** |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run db:test` | **120** PASS |

---

## Le mineur de la passe 8, traité le 2026-12-06

| # | Ce que j'ai fait |
|---|---|
| **34** 🟡 | `Docs/commandes/README.md` dit **120** tests pgTAP, dans deux fichiers, et **dit comment le savoir** : *« il se mesure en lançant la commande, il ne se recopie pas — il est resté à 89 pendant deux stories »*. Mon compte rendu disait vrai de la règle et faux du document qu'elle désigne comme la référence |

**Et le balayage a sorti un second chiffre faux dans la même famille** : *« sans la base, **13** tests rouges »*, écrit dans la règle **et** dans le document. Mesuré en retirant `.env.local` : **38**. Il datait de la story 4.3, et la base a gagné les débuts de partie, les démonstrations et les cartes depuis. Le détail est dans [`HANDOVER-STORY-4.4.md`](./HANDOVER-STORY-4.4.md), § « Les deux que le balayage a trouvés ».

### Les mesures après la passe 8

| Commande | Résultat |
|---|---|
| `npm test` | **2772** verts |
| `npm run coverage` | **100 %** — 4506 / 3101 / 821 / 3811 |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run db:test` | **120** PASS |

---

## Les mesures du 2026-12-07 — **aucun constat neuf sur cette story**

> La passe 8 n'a laissé aucun défaut ouvert ici. Mais l'arbre a bougé le 2026-12-07 : la story **4.4** y a posé les **deux liens d'environnement** de `/cards`, décidés par l'utilisateur ce matin, et ce lot touche `apps/web/lib/simulation.ts`, un fichier que les deux stories partagent. **Les chiffres de la passe 8 sont donc périmés**, et les voici remesurés — c'est le geste que les huit passes ont réclamé : remesurer après la dernière modification, plutôt que laisser un nombre juste la veille.

| Commande | Passe 8 | Le 2026-12-07 |
|---|---|---|
| `npm test` | 2772 | **2776** verts, **86** fichiers |
| `npm run coverage` | 4506 / 3101 / 821 / 3811 | **100 %** — 4509 / 3101 / 823 / 3813 |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 | **0** erreur |
| `npm run db:test` | 120 | **120** PASS |

**Les quatre tests de plus sont ceux des liens**, tous dans le lot de la 4.4 : deux dans `apps/web/lib/__tests__/simulation.test.ts`, deux dans `apps/web/components/cards/__tests__/index.test.tsx`. **Rien de ce que cette story-ci livre n'est touché** — ni `matches.tsx`, ni `saved-match.ts`, ni `scripts/match.ts`, ni les verbes `demo-game` / `undemo-game`.

**La base est propre avant de rendre la main** : **0** partie `local` non livrée, **38** cartes `local`.
