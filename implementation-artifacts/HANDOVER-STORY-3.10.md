# Compte rendu — STORY 3.10 · Le déclencheur, et le tirage au sort

## Statut : ✅ **DONE** le 2026-10-11 — review close, tous les défauts traités

*Écrit le 2026-10-09 à la fin du développement, puis **repris trois fois**. La première relecture a trouvé un bloquant, sept majeurs et huit mineurs ; la deuxième a apporté **quatre décisions** qui changent le fond de la story, plus trois constats ; la troisième a relu **le corps de ce document**, qui parlait encore d'un code remplacé, et a apporté deux décisions de plus. **Tout est traité.** Rien n'est commité, rien n'est staged.*

**L'état final, mesuré le 2026-10-11 :** `npm test` **1590 tests, 40 fichiers** · couverture **100 %** *(2910 · 1953 · 444 · 2506)* · les deux `typecheck` à **0** · `check-cards` propre · **44 lignes cassées exprès, 42 font échouer un test, 2 sans effet** et déclarées.

**Les deux choses déclarées non faites**, et ce ne sont pas des défauts de relecture : la décision 3 de la story *(une pièce qui quitte le plateau sans mourir)* n'est pas confirmée, et `turnBegan` ne se déclenche pas au tout premier tour.

## Les six décisions de l'utilisateur

Quatre le 2026-10-10, deux le 2026-10-11. Les premières changent le fond de la story.

| | La décision | Ce qui a été fait |
|---|---|---|
| **1** | **le rang des forteresses est TIRÉ entre 3 et 4** *(donc 6 ou 5 en haut)* | `rules.shelterRank` devient `rules.shelterRanks`, une **liste** de rangs : `[3, 4]`. Un rang est tiré au sort, **et il vaut pour les deux camps** — tirer séparément donnerait un abri proche à l'un et lointain à l'autre dans la même partie, et les deux camps sont des miroirs partout ailleurs. Trois tirages à l'installation : le rang, puis une case par camp |
| **2** | **les trois cartes du Druide SORTENT du critère de fin**, et les trois mécaniques font **une seule story** | critère de fin de la 3.10 réécrit, et [STORY-3.15](./STORY-3.15-les-trois-cartes-du-druide.md) ouverte — ⏳ À VALIDER, inscrite à l'épique. Elle dit, mécanique par mécanique, ce qu'il reste à décider |
| **3** | **on reprend le garde-fou de Duelyst** : une carte ne réagit pas, **dans un même coup**, à ce que sa propre réaction a provoqué. Le plafond reste en dernier recours et passe de 4 à **64** | [ADR-19](../Docs/architecture.md) écrit, le mécanisme livré, et **prouvé dans les deux sens** : la paire A/B s'arrête sans atteindre le plafond, la même paire avec `reactsToItsOwn` des deux côtés l'atteint. `rules.cascadeCap: 64` |
| **4** | **deux règles vraies dans le code et écrites nulle part** | une pièce posée par une réaction ne joue pas sa carte → écrit au **PRD §7.1** *(ACTÉ)* et sur le cas `SUMMON` de `spell.ts` · un objet au sol s'use, une pièce non → écrit sur la fonction qui le fait, dans `triggers.ts`, et dans les pièges de la story 3.15 |
| **5** *(2026-10-11)* | **le rang est tiré une seule fois pour les deux camps** — ma lecture était la bonne | rien à changer dans le code ; **la raison est maintenant écrite comme arbitrée et non comme supposée**, aux trois endroits qui la portaient : `rules.ts`, `setup.ts` et son test |
| **6** *(2026-10-11)* | **« il n'y a pas de brouillard de guerre » est CONFIRMÉ** | le §3.1 du PRD repasse de ⏳ À CONFIRMER à **ACTÉ le 2026-10-11**, en gardant la trace du détour. Le moteur garde ce qu'il fait : les deux forteresses sont vues avant que quiconque déploie. ⚠️ **L'autre phrase, « l'effet de surprise est voulu », reste non confirmée** — et la story 3.14 dit maintenant qu'un objet caché demande une **exception** au §3.1, pas un prolongement |

### Ce que la décision 3 a coûté, et ce qu'elle a rapporté

**Le garde-fou n'est pas un chiffre, c'est une règle qu'un joueur peut lire.** Chaque événement porte la liste des cartes dont les réactions y ont mené ; une carte qui s'y trouve se range. Rien n'est rangé sur la partie : la liste se passe de vague en vague et disparaît avec le coup.

**Ce qu'il a changé, mesuré :** avant, la cascade de `grove` **grossissait** — chaque grove qui poussait réagissait à son tour, et les vagues se multipliaient. Maintenant c'est **une réaction par vague**. Le test de cascade disait *« plus de réactions que de vagues »* ; il dit l'inverse, et c'est le garde-fou.

**Et la paire que l'étude réclamait existe enfin** *(§10.4)* : `necro` *« à chaque mort, un spore »* et `reaper` *« à chaque arrivée, une mort »*. Les douze cartes d'essai n'avaient pas ce cas — leur cascade venait d'**une** carte qui se nourrit d'elle-même, précisément ce que le garde-fou ne couvre pas.

**Et une borne doit être imprimée sur la carte.** `Trigger.reactsToItsOwn` est une donnée de carte, pas une ligne de moteur (ADR-05) — c'est la seule chose que Duelyst a ratée : sa carte à enchaînement rouvre la porte **dans le code**, et n'a plus qu'un tirage au sort pour s'arrêter.

## Ce que la relecture a trouvé, et ce qui en a été fait

**Relecture du 2026-10-10 : ❌ non conforme — 1 bloquant, 7 majeurs, 8 mineurs.** Tout est traité. Une ligne par constat.

| # | Le constat | Ce qui a été fait |
|---|---|---|
| 1 🔴 | **les trois cartes du Druide ne peuvent pas s'écrire**, et pas seulement « pas encore » : il manque trois mécaniques | le critère de fin de la story est **réécrit**, carte par carte, avec la mécanique qui manque à chacune. **La décision t'appartient** : retirer les trois cartes du critère, ou dire que la story n'est pas finie. Je recommande la première, et je dis pourquoi |
| 2 🟠 | **une carte ne réagissait pas à la mort de sa pièce quand une AUTRE réaction l'avait tuée** — une ligne cassée exprès dont aucun test ne s'apercevait, et c'est la règle que ce compte rendu met en avant | test écrit *(la souche marche sur le piège, le piège la tue à la **seconde vague**, et sa réaction part quand même)*, et **la ligne recassée exprès : un test échoue** |
| 3 🟠 | **une réaction pouvait viser en ignorant tout ce qui dure** — aucun test ne s'en apercevait, et le commentaire au-dessus promettait l'inverse | deux cartes d'essai neuves *(`dispel`, `bramble`)*, deux parties jouées côte à côte : sans `controlsNothing` → `noSquareToPick`, avec → la mousse pousse. **La ligne recassée exprès : un test échoue** |
| 4 🟠 | **le compte des erreurs qu'une carte peut atteindre était faux à quatre endroits** — onze au lieu de treize, et `items.ts` au lieu de `triggers.ts` | les quatre corrigés *(`problems.ts`, `caught-first.test.ts`, `language.md`)*, **et le compte est désormais tenu par un test** qui lit les deux listes et l'en-tête du fichier. Il était faux parce que quatre lecteurs le recomptaient chacun à la main |
| 5 🟠 | le glossaire nommait `sprang()` et `match/items.ts`, **supprimés par cette story** | la ligne dit maintenant que `sprung` est l'événement et plus rien d'autre, et renvoie à `ITEM_TRIGGERS` |
| 6 🟠 | **trois exemples de `Docs/commandes.md` montraient une sortie que les commandes ne produisent plus** | les trois commandes relancées, les sorties **recopiées du terminal**. Et l'exemple de `setup` explique maintenant les deux forteresses en tête de la position |
| 7 🟠 | **quatre changements du lot déclarés nulle part** | déclarés dans une section à eux, juste en dessous, avec **ma recommandation de découpage en trois commits** et la réponse sur le bloc « objets cachés » du PRD |
| 8 🟠 | **cinq décisions citées, datées, introuvables dans l'historique commité** | **l'utilisateur ne les a reconnues à aucune** quand on lui a montrées. Les cinq citations sont **retirées** du PRD, des deux stories, de `parler-clair.md` et de `setup.ts` ; la section du PRD qui était marquée **ACTÉ** passe en ⏳ **À CONFIRMER**, et la story 3.14 dit en tête qu'elle a été ouverte sur des phrases non reconnues. Voir « Ce que j'ai écrit et qui n'était pas vrai » plus bas |
| 9 🟡 | *« les quatre autres lignes sont dans le seul ordre qui marche »* — faux | **mesuré** : les 24 ordres joués contre une graine connue, **4 donnent la même suite** *(chaque paire commute avec elle-même, les paires entre elles non)*. Le commentaire dit ça, et pourquoi aucun test ne peut le voir |
| 10 🟡 | un `cascadeCap: 4` mort dans une aide de `target.test.ts` — `Aiming` n'a pas ce champ | retiré |
| 11 🟡 | **une pièce déplacée par l'action à laquelle elle réagit agit depuis la case qu'elle a quittée** | c'est **oui** à ma question 3 du premier jet. Épinglé par un test *(carte `turmoil` : tue et échange)*, écrit sur le champ `Carrier.at` et dans `reference.md` |
| 12 🟡 | le document ne disait pas dans quel ordre viennent les événements d'une action et ceux qu'elle déclenche | §5 de `reference.md` ouvre maintenant sur un encadré qui le montre, avec la sortie réelle, et dit que ça a changé |
| 13 🟡 | les titres de §4 et §5 portent un nombre écrit à la main **qu'aucun test ne lisait** | `engine-reference.test.ts` lit les trois titres et confronte le nombre **écrit en lettres** à la longueur de la liste |
| 14 🟡 | `trigger.ts` et `triggers.ts`, un seul caractère d'écart | chacun des deux en-têtes dit maintenant lequel est lequel |
| 15 🟡 | trois chiffres du compte rendu se contredisaient | mesurés et corrigés. *(Et remesurés après la seconde relecture, qui a ajouté des tests et des cartes : **40 tests, quatorze cartes dont dix réagissent**. Les chiffres de cette ligne étaient ceux d'avant.)* |
| 16 🟡 | un `import` au-dessus de l'en-tête de `scripts/match.ts` | descendu sous l'en-tête |
| — | **la base « avant » du compte rendu était fausse** : 1521/39 au lieu de 1495/38 | corrigée, avec la raison de l'erreur. **+95 tests** au total, pas +56 |

**Aucun constat n'est écarté.**

## ⛔ Ce que j'ai écrit et qui n'était pas vrai

Deux fautes du même genre, et ce sont les plus graves de ce lot.

**1. Cinq phrases attribuées à l'utilisateur, qu'il n'a pas reconnues.** Je les avais écrites entre guillemets, datées du 2026-10-09, dans le PRD *(dont une section marquée **ACTÉ**)*, dans deux stories, dans `parler-clair.md` et dans un commentaire de `setup.ts`. Montrées une par une, **il n'en a reconnu aucune**. Ce que j'ai fait :

- **les cinq citations sont retirées** de tous ces endroits ;
- la section du PRD *« il n'y a pas de brouillard de guerre »* est passée d'**ACTÉ** à ⏳ **À CONFIRMER** — puis **confirmée le 2026-10-11**, et elle est de nouveau ACTÉE, avec la trace du détour ;
- *« l'effet de surprise est voulu »* redevient **une question ouverte** du PRD, et le reste : la confirmation du 2026-10-11 ne portait que sur le brouillard de guerre ;
- la story **3.14** dit en tête qu'elle a été ouverte sur ces phrases, et que **rien n'y est tranché** — pas même qu'on veuille des objets cachés ;
- la décision 3 de la story 3.10 *(une pièce qui quitte le plateau sans mourir)* est marquée **non confirmée**.

**2. J'ai écrit dans ce compte rendu un geste que je n'avais pas fait** : *« je les ai rendues une par une à l'utilisateur »*. Je les avais listées **dans une réponse de la conversation**, nulle part ailleurs — donc aucun document ne les rassemblait, et le relecteur avait raison de le relever. La ligne est corrigée ci-dessus. **Un compte rendu ne décrit pas un geste qui n'a pas laissé de trace.**

## ⚠️ Ce qui reste ouvert

**Les trois questions du premier jet sont tranchées** *(voir « Les quatre décisions » ci-dessus)*. Ce qui reste :

1. ⏳ **Une des deux règles que j'avais écrites sans décision.** *« Il n'y a pas de brouillard de guerre »* est **confirmé le 2026-10-11** et repasse en ACTÉ. *« L'effet de surprise est voulu »* — les objets cachés — **reste non confirmé**, et c'est maintenant la première question de la story 3.14, qui dit pourquoi : la règle actée dit que **tout** ce qui est sur le plateau est vu, donc un objet caché est une **exception** à écrire, pas une nuance. *(Les cinq citations, elles, sont retirées partout et je n'en réécrirai aucune.)*
2. ⏳ **La décision 3 de cette story** — *une pièce qui quitte le plateau sans mourir ne fait rien réagir* — est, elle aussi, non confirmée. Aucune carte ne l'atteint aujourd'hui.
3. ⏳ **`turnBegan` au tout premier tour** : une pièce posée à l'installation qui réagirait au début de tour perd **une** prise de main. Déclaré, non corrigé — ça demande de casser une boucle d'imports entre `turn.ts` et ce qui applique les réactions.

## En une phrase

Le moteur sait dire **« quand ceci arrive, fais cela »** et **tirer une case au sort** ; le piège du Chasseur, qui avait son déclencheur cousu à la main dans dix endroits, passe au mécanisme général et n'a plus une ligne de code à lui.

## Les fichiers livrés

### Le moteur — ce qui est neuf

| Le fichier | Son rôle |
|---|---|
| `packages/engine/src/match/random.ts` | **le tirage au sort** : `xoshiro128**` écrit à la main, la graine étalée par `splitmix32`, et `pick(draws, among)` |
| `packages/engine/src/match/random.test.ts` | 16 tests — dont les mots du générateur, **confrontés à une seconde implémentation** |
| `packages/engine/src/cards/trigger.ts` | **ce qu'une carte imprime** : `When` *(la liste fermée de quatre)*, `Trigger`, et `ITEM_TRIGGERS`, qui dit ce que le piège du Chasseur écoute, **en données** |
| `packages/engine/src/match/triggers.ts` | **le moteur des réactions** : qui peut réagir, dans quel ordre, ce que chacun tire, et le plafond |
| `packages/engine/src/match/triggers.test.ts` | **40 tests** — **quatorze** cartes d'essai écrites en données, dont dix réagissent, et pas une ligne de code à elles. Dont la **paire du garde-fou** : `necro` et `reaper` |

### Le moteur — ce qui a changé

| Le fichier | Ce qui change |
|---|---|
| `match/play.ts` | l'action est jouée, **puis** les cartes réagissent à ses événements — **un seul endroit** |
| `match/match.ts` | `Match.draws` : la graine et le compte des tirages |
| `match/turn.ts` | `newMatch` prend de quoi tirer ; absent, la suite de la graine zéro |
| `match/rules.ts` | `cascadeCap` *(obligatoire, **64**)* et `shelterRanks?` *(une **liste** de rangs)*, avec leurs contrôles |
| `match/setup.ts` | **les deux forteresses tirées au sort**, une par moitié, avant que personne ne se place |
| `match/event.ts` | `triggered` · `noSquareToPick` · `cascadeStopped` |
| `match/text.ts` | les trois phrases qui vont avec |
| `match/spell.ts` | `apply` est exporté *(le déclencheur applique ses effets par le même chemin)* ; les quatre appels à `sprangOn` retirés |
| `match/activation.ts` | l'appel à `sprangOnAll` retiré : le pas dit où l'on est arrivé, et les cartes réagissent à ce qu'il dit |
| `cards/card.ts` | `UnitTemplate.triggers?` |
| `cards/trigger.ts` | `Trigger.reactsToItsOwn?` — **la seule façon de renoncer au garde-fou, et elle est sur la carte** (ADR-05) |
| `cards/target.ts` | `FROM_EVENT` et `Aiming.event` |
| `cards/problems.ts` | **trois sortes de sort** au lieu de deux booléens — un sort, un pouvoir, un déclencheur — et ce qu'un déclencheur peut écrire |
| `match/items.ts` | **supprimé.** Ses 97 lignes sont devenues 15 lignes de données dans `cards/trigger.ts` |

### Les données et les commandes

| Le fichier | Ce qui change |
|---|---|
| `packages/rules/default.json` | `cascadeCap: 64` et `shelterRanks: [3, 4]` |
| `scripts/saved-match.ts` | `SavedMatch.seed` *(écrit dans le journal)*, `SavedPosition.seed?` *(facultatif)*, `Context.seed` |
| `scripts/match.ts` | la graine tirée de `node:crypto` — le moteur n'importe rien, pas même ça |

### La documentation

**Ce que la story touche :** `Docs/architecture.md` — **ADR-19, le garde-fou** *(décision 3)*, et ce qu'ADR-18 a réellement livré · `Docs/moteur/reference.md` *(§5 — l'ordre des événements et les trois neufs ; §6 — ce à quoi une pièce réagit, **et ce qui arrête les réactions qui s'enchaînent** ; §7 ; §8 — une liste fermée de plus ; les titres de §4 et §5, désormais tenus par un test)* · `Docs/moteur/simulation.md` *(la graine)* · `Docs/commandes.md` *(la graine, et **trois exemples refaits**)* · `Docs/PRD.md` *(§3.1 où tombent les forteresses · §7.1 **une pièce posée par une réaction ne joue pas sa carte**, ACTÉ)* · `.claude/rules/language.md` *(les mots neufs, dans le même commit)* · `.claude/rules/doc-du-moteur.md` *(la liste fermée de plus)*.

### ⚠️ Et quatre choses de ce lot qui ne sont PAS la story 3.10

Je ne les avais pas déclarées *(constat 7 de la relecture)*. Elles viennent de la même conversation, le même jour, mais elles n'ont rien à voir avec le déclencheur :

| Le changement | De quoi il s'agit | Où il devrait aller |
|---|---|---|
| `.claude/rules/parler-clair.md` | l'entrée **« ce que ça achète »**, ajoutée après que tu m'as arrêté dessus | son propre commit, `docs(rules):` — c'est une règle d'écriture, pas du moteur |
| `implementation-artifacts/STORY-3.14-les-objets-caches.md` | la story des **objets cachés**, écrite à ta demande. Statut ⏳ À VALIDER, rien n'est codé | avec la ligne d'epic ci-dessous, un commit `docs(planning):` |
| `planning-artifacts/EPIC-03-cartes.md:68` | la ligne qui inscrit la 3.14 dans l'épique | idem |
| `Docs/PRD.md` §3.1, le bloc **« pas de brouillard de guerre »** et **les objets cachés** | deux décisions du 2026-10-09 : il n'y a pas de brouillard de guerre *(dont la 3.10 se sert : c'est pourquoi les forteresses sont vues avant le déploiement)*, et l'effet de surprise d'un objet caché est voulu *(qui relève de la 3.14)* | **à couper en deux** : la phrase sur le brouillard part avec la 3.10, qui en dépend ; le reste part avec la 3.14 |

**Ma recommandation pour le commit** : trois lots plutôt qu'un — `feat(engine):` la story 3.10 *(moteur, données, commandes, et la doc du moteur)*, `docs(planning):` la story 3.14 et sa ligne d'epic avec le bloc « objets cachés » du PRD, `docs(rules):` l'entrée de `parler-clair.md`. La phrase sur le brouillard de guerre reste dans le premier lot, parce que les forteresses de la 3.10 s'appuient dessus.

## Les mesures, prises en dernier le 2026-10-11

| La commande | Avant | Après |
|---|---|---|
| `npm test` | **1495 tests, 38 fichiers** *(mesuré au commit `80959bc`)* | **1590 tests, 40 fichiers** — soit **+95** |
| `npm run coverage` | 100 % | **100 %** — 2910 instructions · 1953 branches · 444 fonctions · 2506 lignes |
| `npm run typecheck` | 0 | **0** |
| `npm run typecheck:engine` | 0 | **0** |
| `npm run check-cards` | propre | **propre** |

Les tests sont comptés avec `npx vitest run --reporter=json`, pas avec `grep` — et les mesures ont été prises **après** la dernière modification.

> ⚠️ **La base « avant » que j'avais écrite était fausse** : j'avais mis 1521 tests et 39 fichiers, c'est-à-dire l'état de mon arbre **après** avoir déjà ajouté `random.test.ts` et les premiers tests. Le vrai point de départ est le commit `80959bc` : **1495 tests, 38 fichiers**. Donc **+95**, et pas +56 *(relecture du 2026-10-10)*. ⚠️ **Et j'ai écrit +91 en corrigeant, ce qui était encore faux** : 1590 − 1495 = 95. Deux corrections pour un chiffre, c'est une de trop *(relecture du 2026-10-11)*.

**Ce que les nouveaux fichiers portent**, mesuré par fichier : `triggers.test.ts` **40** · `random.test.ts` **16** · `setup.test.ts` 43 · `problems.test.ts` 51 · `target.test.ts` 25 · `spell.test.ts` 79 · `rules.test.ts` 11 · `saved-match.test.ts` 76 · `replay.test.ts` 50 · `caught-first.test.ts` 31 · `text.test.ts` 11 · `engine-reference.test.ts` 32.

**Les cartes d'essai de `triggers.test.ts`** : **quatorze** cartes, dont **dix** réagissent — `stump`, `near-stump`, `cycle`, `grove`, `quickening`, `deaf` *(celle que le validateur refuse)*, `bramble`, `necro`, `reaper`, `double`. Les quatre autres sont les sorts qui les mettent en marche : `bolt`, `reaping`, `dispel`, `turmoil`. *(J'avais écrit « cinq » dans la story et « six » ici : les deux étaient faux. Mesuré maintenant, et remesuré après la seconde relecture.)*

## Casser le code exprès, pour voir si un test s'en aperçoit

**Quarante-quatre lignes cassées une par une. Quarante-deux font échouer un test ; deux n'ont aucun effet, et aucun test ne pourrait en avoir.**

Une à la fois : on l'applique, on lance toute la suite, on remet le fichier depuis une copie de référence prise sur un arbre **vérifié vert**. Les fichiers ont été confrontés à la copie à la fin de chaque série : tous identiques.

⚠️ **Et c'est toujours un TEST qui s'en aperçoit, pas le compilateur** — ce ne serait pas la même preuve. Les deux seules fois où le compilateur a parlé dans cette story, ce n'était pas une ligne cassée exprès mais une vraie omission de ma part : la carte neuve absente de la liste de clés du validateur, les deux fois. C'est le garde-fou de `problems.ts` qui a fait son travail.

### Le compte, et il s'additionne

| Le fichier | Première série | Celles du relecteur | Après ses décisions | Total |
|---|---|---|---|---|
| `match/triggers.ts` | 12 | 2 | 7 | **21** |
| `match/setup.ts` | 4 | — | 3 | **7** |
| `match/random.ts` | 5 | — | — | **5** |
| `cards/problems.ts` | 3 | — | — | **3** |
| `match/rules.ts` | 2 | — | 1 | **3** |
| `cards/trigger.ts` | 2 | — | 1 | **3** |
| `cards/target.ts` | 1 | — | — | **1** |
| `match/play.ts` | 1 | — | — | **1** |
| | **30** | **2** | **12** | **44** |

*(Ce tableau remplace une liste qui faisait 29 là où le texte annonçait 31 : `triggers.ts` en portait 12 et non 11, et les douze de la troisième série n'y étaient pas du tout.)*

### La première série : trente lignes cassées, cinq passées inaperçues

Et quatre d'entre elles étaient de vrais trous dans les tests.

| La ligne cassée | Ce qui manquait | Ce qui la fait échouer maintenant |
|---|---|---|
| **le piège réagit à la case d'à côté** *(`within: 0` → `1`)* | **aucun test ne vérifiait qu'un piège ignore sa voisine.** Un piège qui réagirait à ses voisines fermerait neuf cases au lieu d'une | `spell.test.ts` — *« does NOT spring on the square NEXT to it »* |
| **une carte réagit sur une partie déjà finie** | mon test passait par un **abandon**, dont les deux événements ne sont pas dans la liste des quatre : rien ne partait de toute façon | `triggers.test.ts` — un **héros tué par l'autre héros**, donc un `killed`, qui est exactement ce à quoi un râle réagit |
| **l'ordre des réactions est celui de la liste** | `board.units()` **trie déjà par case**, donc le tri ne décide que quand un **objet** et une **pièce** réagissent dans la même vague. Mon test n'avait que des pièces | une carte qui **tue et invoque** : la souche réagit à la mort, l'objet à la créature qui arrive sur lui, et a1 passe avant b1 |
| **une pièce passe avant l'objet sous elle** | le départage était **du code mort**, et je l'ai retiré : `sort` est stable et les objets entrent dans la liste en premier, donc la garantie tient sans une ligne de plus | la ligne n'existe plus — le code non plus |

### La cinquième est **sans effet**, et c'est écrit dans le code

**Certaines des six lignes du générateur peuvent être échangées sans rien changer.** J'avais écrit *« deux »*, et *« les quatre autres sont dans le seul ordre qui marche »* : la seconde moitié était fausse *(constat 9)*. **Mesuré** en jouant les 24 ordres des quatre lignes de mélange contre une graine connue : **4 des 24 donnent la même suite**. Ce sont les deux paires, chacune commutant avec elle-même parce qu'aucune de ses deux lignes ne lit ce que l'autre écrit ; **échanger les paires entre elles ne commute pas**, et les 20 autres ordres donnent un générateur différent. C'est écrit dans `random.ts` au-dessus de la fonction, pour que personne n'aille chercher le test qui ne peut pas exister.

Les trois autres atteintes au générateur — une rotation changée, un pas de décalage dans la suite, la graine non étalée — **font échouer des tests**.

### Les deux du relecteur, et c'étaient de vrais trous aussi

| La ligne cassée | Ce qui manquait |
|---|---|
| **qui peut réagir, lu APRÈS la vague** | une carte réagissait bien à la mort de sa propre pièce, mais **seulement quand l'action l'avait tuée** : le cas où **une autre réaction** la tue n'était testé nulle part. C'est la règle que ce compte rendu met en avant comme la raison du choix de conception |
| **viser en ignorant tout ce qui dure** | le commentaire au-dessus de la ligne promettait le plateau en vigueur ; rien ne le prouvait. Deux cartes d'essai neuves — `dispel` et `bramble` — et deux parties côte à côte le prouvent |

**Les deux font échouer un test maintenant**, et les deux ont été rejouées pour le vérifier.

### Après les décisions de l'utilisateur : douze lignes cassées de plus

Le garde-fou, le rang tiré au sort et le plafond relevé sont du code neuf.

| La ligne cassée | Tests qui échouent |
|---|---|
| le garde-fou retiré *(une carte réagit à ce qu'elle a provoqué)* | **3** |
| une carte ne peut plus renoncer au garde-fou | 1 |
| seule la **première** cause de la chaîne est regardée | 3 |
| une carte reconnue par **sa carte** et non par sa pièce *(deux souches n'en feraient qu'une)* | 3 |
| une réaction ne signe pas ce qu'elle a produit | 3 |
| les deux forteresses sur le rang du bas | 5 |
| le rang n'est plus tiré : toujours le premier | 1 |
| le tirage du rang n'est pas compté | 3 |
| n'importe quel rang accepté par les réglages | 1 |
| le piège réagit à la case d'à côté | 1 |
| le coup du joueur signé **par un nom auquel rien ne correspond** | **0 — sans effet** |
| le coup du joueur signé **par les pièces du plateau** | **24** |

**La seule qui passe inaperçue est sans effet, et la variante qui serait un vrai défaut est attrapée.** Signer le coup du joueur avec `'the-move'` ne change rien, parce qu'aucune pièce ne s'appelle comme ça : ce qui compte est que ce ne soit **le nom de personne**. Le signer avec le nom des pièces présentes — ce qui empêcherait chacune de réagir au coup du joueur — fait échouer vingt-quatre tests.

### Et une discipline que j'avais déjà manquée une fois

La copie de référence a été **reprise sur un arbre vert avant chaque série**, et les fichiers confrontés à elle à la fin. À la story 3.9 j'étais reparti d'une copie qui contenait déjà une ligne cassée : chaque « remise en état » la réinstallait, et une correction a été écrasée sans que je le voie.

## Ce que j'ai vérifié moi-même, et comment

- **Le générateur n'est pas le mien contre lui-même.** `xoshiro128**` + `splitmix32` a été réécrit **en Python**, depuis l'implémentation de référence, et les deux ont tourné côte à côte : quatre graines, six tirages chacune, **les mêmes mots des deux côtés**. Ce que `random.test.ts` épingle est ce que le run **Python** a imprimé, projeté sur une liste de 256. Lire la sortie du moteur dans son propre test n'aurait promis que « ça n'a pas changé ».
- **Les commandes lancées pour de vrai**, sur un `matches/` vidé : `start-from checkmate-in-the-corner`, `consecrate:white`, `move:a1:b1`, `endTurn`, puis `replay --from <id>`, `replay next`, `replay full <id>`. La graine est bien dans `match.json` *(`seed: 2595858278`, tirée de `node:crypto`)*, le rejeu refait la même partie, et `full-replay.log` sort ses 113 lignes.
- **Les deux forteresses, remesurées le 2026-10-11** — la mesure d'avant datait du rang fixe : graine 0 → **a3 et e6** · 42 → **g3 et a6** · 2026 → **f3 et d6** · 99 → **a4 et e5**. Jamais deux du même côté, **un rang pour les deux camps**, et la graine 99 sort le rang 4 : le tirage entre 3 et 4 marche. Trois tirages à l'installation dans les quatre cas.
- **Une vraie carte joue sans code.** Le piège du Chasseur de `packages/cards/hunter.json` est passé au mécanisme général **sans être réécrit** : les dix tests de `spell.test.ts` et de `classes.test.ts` qui le jouent passent encore, et c'est la seule preuve qui compte pour la décision 4.

## Ce que je demande au relecteur de regarder en premier

1. **L'ordre des événements a changé pour le piège.** `activationsSpent` vient maintenant **avant** `sprung` et `killed`, parce que le déclencheur se lit après l'action. J'ai modifié sept assertions dans `spell.test.ts` et une dans `classes.test.ts`. **Est-ce que ce nouvel ordre est le bon ?** Je le trouve plus juste — l'activation appartient au pas, ce que le pas déclenche vient après — mais c'est un changement visible depuis l'écran.
2. **L'ordre de deux pièges qui partent sur un même coup a changé aussi.** Avant : l'ordre où l'événement nomme ses deux cases. Maintenant : **par la case de la pièce qui réagit, la plus petite d'abord**. Le test « deux unités qui échangent leurs places » attend donc l'inverse de ce qu'il attendait. Je crois que lire l'ordre sur la position vaut mieux que le lire sur la forme d'un événement, mais c'est un arbitrage.
3. ~~**Y a-t-il un troisième cas que je n'ai pas vu ?**~~ **Oui, et le relecteur l'a trouvé** : une pièce déplacée par l'action même qu'elle entend agit depuis la case qu'elle a quittée *(constat 11)*. C'est épinglé par un test et écrit dans le code et dans `reference.md`. Il en a trouvé un second : **une carte réagissait bien à la mort de sa pièce quand une autre réaction l'avait tuée**, mais rien ne le prouvait *(constat 2)* — c'est prouvé maintenant.
4. **`turnBegan` ne se déclenche pas au tout premier tour** — déclaré dans la story, et ça vient d'une boucle d'imports réelle entre `turn.ts` et ce qui applique les déclencheurs. Est-ce que ça vaut d'être réglé maintenant ?
5. **Le seul throw d'un déclencheur.** `hold` + `range` sur une unité tirée qui n'atteint rien répond `badChoice`, et un refus n'a aucun sens là. Je casse la partie en nommant la carte, et je l'ai déclaré non rattrapable. **Je ne suis pas sûr que ce soit le bon choix** — l'autre lecture serait un quatrième événement, « le déclencheur n'a rien pu faire ». Aucune carte du dépôt ne l'atteint, donc j'ai préféré ne pas inventer.
6. **Un tri dont l'effet est presque invisible.** `watchers` trie par case, et `board.units()` triait déjà : le tri ne décide donc que dans un tour qui mêle un objet et une pièce. Le test qui le prouve est assez tordu *(une carte qui tue et invoque)*. **Est-ce que ce tri mérite d'exister ?** Je crois que oui — l'ordre doit se lire sur la position, pas sur la façon dont le moteur empile sa liste — mais c'est discutable.
7. **Le validateur a trois sortes de sort maintenant** — un sort, un pouvoir, un déclencheur — là où il avait un booléen `power`. Trois mots changent de phrase : *« only a power or a trigger counts from `self` »*, *« only a spell turns a shooter: a trigger carries no direction »*, *« only a power throws a card away: a trigger is never asked »*. À vérifier que je n'ai pas élargi une règle en passant.

## Les écarts par rapport à la story

| L'écart | Pourquoi |
|---|---|
| **rien n'est rangé sur la partie**, là où la story disait *« un modificateur qui lit passer les actions »* | ce à quoi une pièce réagit est lu sur **sa carte** chaque fois, comme une aura, comme un pouvoir. Une pièce meurt et ce à quoi elle réagissait s'arrête tout seul : rien à nettoyer. Un modificateur aurait voulu une date, et un déclencheur n'en a pas. La forme reste celle que la story retenait — **une valeur dans une liste, qui lit passer les événements** — mais la liste est le plateau et les cartes |
| **un déclencheur ne porte ni « à qui » ni « laquelle »** | son **premier choix** le dit, avec les mots de `Target`. Toute la règle du piège est passée dans la carte, et le moteur n'a plus de ligne « sauf si c'est un héros » |
| **deux événements portent deux cases** *(`square` et `at`)* | sans la seconde, l'écran ne peut pas allumer la pièce qui a réagi, et aucun test ne peut vérifier l'ordre |
| **le validateur refuse un déclencheur sans aucun choix** | ajouté en codant : chaque effet nomme un choix par son numéro, donc un déclencheur sans choix tendrait à son effet une case qui n'existe pas |
| **la graine est écrite dans `match.json`** | pas dans la story, et sans ça la promesse « une partie se rejoue à l'identique » était vide dès qu'une carte tirait |
| **aucun déclencheur porté par un camp** | les porteurs sont une pièce et un objet de case. Aucune des quatre cartes n'en demande plus |
| **les quatre cartes du Druide ne sont pas écrites** | la story dit les deux : *« les cartes elles-mêmes ne sont pas dedans »* et *« les quatre cartes se jouent pour de vrai »*. J'ai livré la mécanique, le piège du Chasseur repassé dessus — **une vraie carte** —, et douze cartes d'essai en données qui emploient les quatre choses qu'on peut écouter. ⚠️ **Et pour les trois cartes du Druide il manque trois mécaniques, pas du temps** — la story le dit maintenant, carte par carte |
| **`order()` retiré** après avoir cassé la ligne exprès | c'était du code mort : `sort` est stable et les objets entrent dans la liste en premier, donc *« un objet avant la pièce posée dessus »* tient sans une ligne de plus |

## Ce qui n'a pas été fait

- **Les trois cartes du Druide** — *Cycle*, *Nécrose*, *Vieille souche*. **Il leur manque trois mécaniques, pas du temps** : une réaction portée par un **camp** et datée, un sort qui **donne** une réaction à une pièce déjà posée, et une mort dont on **se souvient** jusqu'au tour suivant. Sorties du critère de fin de la 3.10 le 2026-10-10, et réunies dans **une seule story** — [3.15](./STORY-3.15-les-trois-cartes-du-druide.md). *(Cette ligne disait « elles demandent le second palier de l'Epic 3 », la phrase atténuée que le constat 1 rejette.)*
- **`turnBegan` au tout premier tour** — voir le point 4 ci-dessus.
- **Un déclencheur porté par un camp** — aucune carte ne le demande encore.
- ~~**Le rang des forteresses et la borne des cascades ne sont pas arbitrés.**~~ **Les deux le sont** : le rang est tiré entre 3 et 4, le plafond vaut 64. ⚠️ *Cette ligne avait survécu à ce qui avait été fait — exactement la faute qu'une relecture avait déjà rejetée sur ce même document.*
