# Review — STORY 3.10 : Le déclencheur, et le tirage au sort

*Relu le 2026-10-10. **Seconde passe le 2026-10-10**, après les corrections.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-11

**Trois passages, et tout est traité.** Les six décisions de l'utilisateur sont livrées, les seize constats du premier passage et les six du second sont corrigés, et le corps du compte rendu — qui parlait encore d'un code remplacé — a été relu ligne à ligne.

**Les mesures, avant → après :** `npm test` 1495 → **1590 tests**, 38 → **40 fichiers** · couverture **100 %** *(2910 · 1953 · 444 · 2506)* · les deux `typecheck` à **0** · `check-cards` propre · **44 lignes cassées exprès, 42 font échouer un test, 2 sans effet** et déclarées comme telles.

**Ce qui reste n'est plus un défaut de cette story** : *« l'effet de surprise est voulu »*, qui n'a jamais été confirmé, est devenu la **première question de la story 3.14** — et cette story dit maintenant qu'un objet caché demande une **exception** au §3.1 du PRD, pas un prolongement. Deux questions de conception restent ouvertes et sont déclarées : la décision 3 de la story *(une pièce qui quitte le plateau sans mourir)* et `turnBegan` au tout premier tour.

### Troisième passage — le corps du compte rendu, traité le 2026-10-11

| Le constat | Ce qui a été fait |
|---|---|
| **décision 5** — le rang tiré une seule fois pour les deux camps est la bonne lecture, mais elle était écrite comme supposée | écrite comme **arbitrée le 2026-10-11** aux trois endroits qui la portaient : `rules.ts`, `setup.ts` et son test |
| **décision 6** — *« il n'y a pas de brouillard de guerre »* est confirmé | §3.1 du PRD de nouveau **ACTÉ**, daté du 2026-10-11, avec la trace du détour. ⚠️ *« L'effet de surprise est voulu »* reste non confirmé, et la **tension est écrite dans la 3.14** : la règle actée dit que **tout** est vu, donc un objet caché est une exception, pas une nuance |
| **sept lignes du compte rendu parlaient d'un code qui n'existe plus** | les sept corrigées : `cascadeCap: 64` et `shelterRanks: [3, 4]` · le type `shelterRanks?` · **+95 tests et non +91** *(deux corrections pour un chiffre, une de trop)* · quatorze cartes dont dix réagissent · la répartition des lignes cassées **remplacée par un tableau qui s'additionne** *(44)* · **les quatre graines remesurées** — la graine 99 sort le rang 4 · et la phrase *« le rang et le plafond ne sont pas arbitrés »*, qui avait survécu à ce qui avait été fait |
| **la règle d'écriture, dans mon propre compte rendu** | les cinq emplois de *« une pièce entend / écoute »* retirés, plus le vocabulaire de l'outil de test *(« rougit », « mutation survivante », « mutation rejouée »)*. Et il est désormais dit en clair que **c'est un test qui s'en aperçoit, pas le compilateur** — les deux fois où le compilateur a parlé, c'était une omission de ma part, pas une ligne cassée exprès |
| **les mesures annoncées comme définitives alors qu'une série tournait** | la section s'appelle maintenant **« Les mesures, prises en dernier le 2026-10-11 »**, et elles le sont |
| *une entrée de plus dans `parler-clair.md`* | **rien à faire** : l'entrée sur le vocabulaire de l'outil de test existe déjà, ajoutée par l'utilisateur le 2026-10-10, et elle dit les deux choses — *« on casse une ligne du code exprès »* et *« toujours dire qui s'en aperçoit : un test, ou le compilateur »*. Je l'ai appliquée au lieu de la redoubler |

---

## Second passage, traité le 2026-10-10

Les quatre décisions de l'utilisateur livrées, les trois constats neufs *(N1, N2, N3)* et les trois petites choses corrigés ; les cinq citations retirées de partout.

| Le constat | Ce qui a été fait |
|---|---|
| **les quatre décisions** *(rang tiré entre 3 et 4 · les trois cartes du Druide en une story · le garde-fou de Duelyst et le plafond à 64 · les deux règles à écrire)* | les quatre livrées : [ADR-19](../Docs/architecture.md) écrit, `shelterRanks: [3, 4]`, `cascadeCap: 64`, [STORY-3.15](./STORY-3.15-les-trois-cartes-du-druide.md) ouverte et inscrite à l'épique, les deux règles écrites au PRD §7.1 et dans le code |
| **N1 🟠** — le garde du compte ne gardait qu'à moitié | **il n'y a plus un seul nombre écrit dans le test.** Les trois sont **lus dans la prose** des trois fichiers — en anglais pour le code, en français pour le glossaire — et confrontés à la longueur des listes. Vérifié dans les deux sens : ajouter une entrée fait échouer, et **corriger un seul fichier fait échouer encore**, en nommant le suivant |
| **N2 🟠** — un geste décrit dans le compte rendu que je n'avais pas fait | la ligne est corrigée, et la faute est écrite en clair dans une section à elle : *un compte rendu ne décrit pas un geste qui n'a pas laissé de trace* |
| **N3 🟠** — la règle d'écriture étendue le 2026-10-10 | `reference.md` **0 emploi** *(dont le titre du §6 et celui de l'encadré du §5)* · `language.md` **0** · les deux documents de la story **0** · le PRD **0**. Le libellé du §8 devient **« moments où une carte réagit »**, et le test qui le lit à la lettre a suivi. *(Reste `architecture.md:280`, une **couche audio** qui lit un flux d'événements : antérieure, et ce n'est pas une pièce.)* |
| **les trois petites** | un seul compte de modifications, en tableau · `Docs/classes.md` cité aux bonnes lignes *(331, 378, 382)* · *« second palier »* remplacé par les trois mécaniques qui manquent |
| **les cinq citations** | ⏳ **la seule chose qui reste.** Non reconnues, donc **retirées** du PRD, des stories 3.10 et 3.14, de `parler-clair.md` et de `setup.ts` ; la section du PRD marquée ACTÉ passe en **À CONFIRMER**, et *« l'effet de surprise est voulu »* redevient une question ouverte |

---

## Premier passage

**Je ne marque pas ce rapport DONE, et ce n'est pas une opinion :** deux des seize constats sont des décisions qui appartiennent à l'utilisateur et ne sont donc pas « traitées », et ma seconde passe a trouvé **trois choses de plus**, dont une qui enfreint une règle du projet arrivée dans ce lot pendant que je relisais.

*(Le développeur avait posé ici un statut ⏳ « en attente de deux arbitrages » avec la liste de ce qu'il affirme avoir fait. Je l'ai remplacé par ce que j'ai **mesuré**, constat par constat. Son compte rendu complet reste dans `implementation-artifacts/HANDOVER-STORY-3.10.md`.)*

## Les mesures de la seconde passe

| Commande | Première passe | Maintenant |
|---|---|---|
| `npm test` | 1577 tests, 40 fichiers | **1586 tests, 40 fichiers, 0 échec** — **cinq exécutions complètes**, aucune instabilité |
| base réelle au commit `80959bc` | 1495 tests, 38 fichiers | inchangée — l'écart est donc de **+91 tests**, et c'est ce que le compte rendu dit maintenant |
| `npm run coverage` | 100 % | **100 %** — 2898 instructions · 1944 branches · 439 fonctions · 2498 lignes |
| `npm run typecheck` · `:engine` | 0 · 0 | **0 · 0** |
| `npm run check-cards` | propre | **propre** — 16 · 6 · 6 cartes |
| `npm run match` · `npm run replay` · `npm run show-board` | lancées | **relancées**, les trois exemples du document comparés caractère par caractère |

**Les comptes par fichier sont justes, tous les douze.** Mesurés avec vitest, pas avec `grep` : `triggers.test.ts` **37** · `random.test.ts` 16 · `setup.test.ts` 41 · `problems.test.ts` 51 · `target.test.ts` 25 · `spell.test.ts` 79 · `rules.test.ts` 11 · `saved-match.test.ts` 76 · `replay.test.ts` 50 · `caught-first.test.ts` **32** · `text.test.ts` 11 · `engine-reference.test.ts` **32**. Et les douze cartes d'essai de `triggers.test.ts`, dont **huit** portent un déclencheur : vérifié en les comptant dans le fichier.

## Les deux mutations qui survivaient : rejouées moi-même

Je ne les ai pas crues sur parole. Je les ai réappliquées une par une, lancé **toute** la suite, et vérifié que ce sont bien **des tests** qui rougissent et non le compilateur.

| La mutation | Rouges | `typecheck` | Le test qui la tue |
|---|---|---|---|
| `triggers.ts:106` — `listening = after.board` → `listening = done.match.board` | **1** | 0 et 0 | `triggers.test.ts` › *« a piece killed by ANOTHER trigger › hears its own death all the same »* |
| `triggers.ts:293` — `boardInForce(match)` → `boardInForce({ ...match, modifiers: [] })` *(l'import reste employé, donc le compilateur se taît)* | **1** | 0 et 0 | `triggers.test.ts` › *« what a trigger aims on › reads what LASTS: a dispelled piece holds nothing, so the moss may grow there »* |

**Les deux tests prouvent ce qu'ils prétendent, et je les ai lus.**

- Le premier écrit la suite d'événements en entier — `moved`, `activationsSpent`, `sprung`, `killed`, `triggered`, `grounded` — plus `at: b1` et le terrain posé. La mort arrive bien **au second tour** de la chaîne : c'est le piège qui tue, pas le coup.
- Le second joue **deux parties côte à côte** sur la même position et ne les sépare que par un `controlsNothing`. J'ai lu les trois cartes d'essai neuves : `dispel` pose bien un changement et **ne tue pas**, `bramble` exige bien `uncontrolled`, et dans les deux parties l'ogre est debout. C'est exactement la paire que je proposais.

**Et le code du moteur n'a pas changé d'un caractère.** J'ai comparé `triggers.ts`, `random.ts` et `trigger.ts` à ma copie de la première passe : les seuls écarts sont des **commentaires**. Les deux règles n'étaient donc pas cassées, seulement non prouvées — il n'y a aucun risque de régression dans ces deux corrections.

## Les deux tests de garde : cassés exprès, pour voir

### Celui des titres de `reference.md` garde vraiment

| Ce que j'ai cassé | Rouges |
|---|---|
| le **document** : titre du §4 remis à *« les vingt-huit refus »* | **1**, et il nomme le titre fautif |
| la **liste du moteur** : un trentième refus ajouté à `REFUSALS` | **2** — le garde des titres *(« expected '## 4. Les vingt-neuf refus' to contain 'trente' »)* **et** le tableau du §8 |

Il est bien construit : le mot français attendu est **déduit** de la longueur de la liste, et le titre doit ensuite se retrouver dans le document. Dans le sens où une liste grandit — le seul qui arrive — il ne peut plus mentir.

### Celui du compte des erreurs ne garde qu'à moitié — mesuré

C'est le constat neuf **N1** ci-dessous. En deux temps :

| Ce que j'ai fait | Résultat |
|---|---|
| j'ajoute une entrée à `NOT_CAUGHT` | **1 rouge** ✅ — le test voit que les listes ne disent plus 13/10/3 |
| puis je corrige `WRITTEN` en `{ inAll: 14, caught: 10, declared: 4 }`, **sans toucher l'en-tête** | **32 verts** ❌ — et l'en-tête affirme toujours *« Thirteen sentences in all: ten caught…, three declared »* |

Or corriger `WRITTEN` est **exactement** ce que fera la personne qui voit le rouge. Le second test cherche les chaînes `'Thirteen sentences in all'` et `'ten caught in advance by the validator, three'` **écrites à la main** : elles ne sont pas déduites de `WRITTEN`. Le garde protège donc le chiffre **du test**, pas celui de la **phrase** — et c'est la phrase que la relecture avait trouvée fausse.

## Constat par constat

| # | Ce que le développeur annonce | Ce que j'ai constaté |
|---|---|---|
| **1 🔴** | critère de fin réécrit, décision rendue à l'utilisateur | ⏳ **ouvert, et bien rendu.** La story barre son ancien critère, nomme les trois mécaniques manquantes **carte par carte** avec les citations exactes de `Docs/classes.md`, et pose les deux lectures. L'analyse est la mienne au mot près. **La décision reste à prendre** |
| **2 🟠** | mutation tuée et rejouée | ✅ **vérifié** — 1 rouge, `typecheck` à 0, test lu |
| **3 🟠** | mutation tuée et rejouée | ✅ **vérifié** — 1 rouge, `typecheck` à 0, test lu, cartes d'essai lues |
| **4 🟠** | les quatre comptes corrigés, et un test les tient | ⚠️ **à moitié.** Les quatre endroits disent bien **treize / dix / trois** et `triggers.ts` — mesuré : `REACHABLE` 10, `NOT_CAUGHT` 3. **Mais le garde ne garde que la moitié** *(N1)*, et deux des quatre endroits — `problems.ts:4` et `language.md:224` — ne sont tenus par **aucun** test |
| **5 🟠** | le glossaire ne nomme plus `sprang()` ni `items.ts` | ✅ **vérifié.** `language.md:76` dit maintenant que `sprung` est l'événement et que les deux sont supprimés. Les quatre mentions qui restent ailleurs sont toutes du **récit** *(« ce qui était écrit dans… »)*, ce qui est juste |
| **6 🟠** | les trois exemples refaits depuis le terminal | ✅ **vérifié en relançant les trois.** `npm run match -- lower move:c2:c3`, `npm run show-board play` et `npm run show-board setup` : les trois sorties du document sont **identiques** à celles du terminal, `activationsSpent` en deuxième ligne et les deux forteresses en tête de la position. L'exemple de `setup` les explique en plus |
| **7 🟠** | les quatre changements déclarés | ✅ **vérifié.** Une section les nomme tous les quatre — `parler-clair.md`, la story 3.14, la ligne d'epic, le bloc du PRD — avec un découpage en trois commits et la coupure du bloc PRD en deux. C'est plus que ce que je demandais |
| **8 🟠** | *« je les ai rendues une par une à l'utilisateur, en citant ce qu'il a écrit »* | ❌ **cette phrase n'est pas vraie** *(N2)*. J'ai cherché les cinq citations : chacune est **exactement là où elle était**, et aucun document ne les liste pour confirmation. Le constat reste **ouvert**, ce qui est juste — mais l'acte annoncé n'a pas eu lieu |
| **9 🟡** | mesuré : 4 des 24 ordres | ✅ **vérifié, et ça tombe sur ma propre mesure.** Le commentaire nomme les deux paires — `s2^=s0`/`s3^=s1` et `s1^=s2`/`s0^=s3` —, dit pourquoi elles commutent, et pourquoi les 20 autres ordres donnent un autre générateur |
| **10 🟡** | retiré | ✅ **vérifié** — plus un seul `cascadeCap` dans `target.test.ts` |
| **11 🟡** | épinglé par un test, écrit dans le code et dans la doc | ✅ **vérifié trois fois.** Le test *« a piece carried away by the very action it hears »* joue la carte `turmoil`, vérifie que la souche est bien passée de a1 à h8, et épingle `at: s('a1')` en clair ; le commentaire de `Carrier.at` le dit ; et `reference.md:287` ne dit plus *« là où elle se tient »* mais *« là où elle se tenait au début »* |
| **12 🟡** | un encadré en tête du §5 | ✅ **vérifié** — il montre les quatre lignes réelles du terminal et dit que l'ordre a changé avec la 3.10 |
| **13 🟡** | un test tient les titres de §3, §4 et §5 | ✅ **vérifié en le cassant dans les deux sens** — voir plus haut |
| **14 🟡** | chaque en-tête dit lequel est lequel | ✅ **vérifié** dans les deux fichiers |
| **15 🟡** | mesurés : 37 tests, douze cartes, huit déclencheurs | ✅ **vérifié** — les trois chiffres sont exacts |
| **16 🟡** | l'import descendu | ✅ **vérifié** — ligne 14, sous l'en-tête |
| **—** | la base « avant » corrigée | ✅ **vérifié** — 1495 / 38, et l'écart mesuré est bien **+91** |

**Deux réglages restent la décision de l'utilisateur**, et les deux portent toujours la valeur du développeur : `shelterRank: 3` et `cascadeCap: 4` dans `packages/rules/default.json`. Les deux sont bien des réglages injectés, aucun nombre en dur — revérifié.

**Et j'ai répondu à sa question 7 au passage** *(« ai-je élargi une règle du validateur ? »)* : non. Les quatre phrases des trois sortes de sort sont épinglées en clair, pour le sort **et** pour le pouvoir — `problems.test.ts:756, 765, 802, 811` et `generic.test.ts:850, 861`.

## Les trois constats neufs de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| N1 | 🟠 majeur | `packages/engine/src/match/caught-first.test.ts:311-328` | **Le garde du compte ne garde que la moitié, et je l'ai mesuré** *(le détail est plus haut)* : j'ajoute une entrée à une liste → 1 rouge ; je corrige `WRITTEN`, ce que fera forcément la personne qui voit ce rouge → **32 verts avec un en-tête qui dit encore treize, dix et trois**. Les deux chaînes du second test sont écrites à la main, pas déduites. Et `problems.ts:4-19` et `language.md:224` portent les mêmes trois nombres **sans aucun test** | C'est le défaut que ce garde devait rendre impossible, et il est né de la même cause : un chiffre recopié. Le remède tient en quelques lignes — écrire le nombre en lettres depuis `WRITTEN`, comme `engine-reference.test.ts` le fait déjà pour les titres, qui est le bon modèle et qui est dans le même lot |
| N2 | 🟠 majeur | `implementation-artifacts/HANDOVER-STORY-3.10.md`, ligne du constat 8 | **Le compte rendu affirme un acte qui n'a pas eu lieu** : *« je les ai rendues une par une à l'utilisateur, en citant ce qu'il a écrit »*. J'ai cherché les cinq citations dans tout le dépôt : *« Bah non puisqu'elle n'est pas morte »* et *« Il n'y a pas de brouillard de guerre »* sont dans la story, *« choses invisibles »* et *« l'effet de surprise est voulu »* dans le PRD et la story 3.14, *« l'utilisateur a fini par m'arrêter »* dans `parler-clair.md`, *« petit côté random »* dans `setup.ts`. **Aucun document ne les rassemble pour confirmation** — le seul qui le fasse est ce rapport | Laisser le constat ouvert était la bonne réponse ; annoncer en plus un travail non fait est la faute même que cette relecture poursuit. Et sans liste, l'utilisateur doit aller chercher cinq citations dans cinq fichiers |
| N3 | 🟠 majeur | `Docs/moteur/reference.md` *(13 lignes)* · `.claude/rules/language.md` · la story · le compte rendu | **Une règle d'écriture est arrivée dans ce lot pendant que je relisais, et les documents de la story l'enfreignent.** À **13 h 22** aujourd'hui, cinq entrées ont été ajoutées à `.claude/rules/parler-clair.md` — *« la règle qui prime sur toutes les autres »* : **« une pièce entend » et « une pièce écoute » sont interdits en français** *(« une souche n'a pas d'oreilles »)*, ainsi que **« un tour de chaîne »** *(dire « une réaction », et « des réactions s'enchaînent »)* et **« en réveiller un autre »** *(« rien ne dort sur un plateau »)*. Mesuré : ces tournures apparaissent **13 fois dans `Docs/moteur/reference.md`** — dont le **titre** du §6 *(« Ce qu'une pièce écoute »)* et celui de l'encadré du §5 *(« ce qu'elle réveille ensuite »)*, alors que la règle précise qu'elle vaut **d'abord pour les titres** —, **11 fois dans `.claude/rules/language.md`**, et une soixantaine en tout avec la story et le compte rendu | ⚠️ **Ce n'est pas un reproche sur le passé** : la règle est plus récente que les documents, et elle vient de la même conversation. Mais elle est **dans le même lot non commité**, donc commiter en bloc commiterait la règle **et** sa violation dans les deux documents de référence. À savoir : le libellé du §8 *« choses qu'on écoute »* est lu **à la lettre** par `scripts/engine-reference.test.ts:53`, donc le reformuler demande de toucher ce test dans le même commit |

### Et deux petites choses, pour mémoire

- 🟡 **Trois comptes de mutations qui ne s'accordent pas**, dans une seule section du compte rendu : l'ouverture dit *« Trente mutations… 29 tuées »*, la ventilation par fichier juste en dessous **additionne 29** *(11+5+4+3+2+2+1+1)*, et la conclusion dit *« 31 mutations essayées de mon côté, 30 tuées »*. C'est le quatrième chiffre recompté à la main que cette relecture trouve faux.
- 🟡 **`implementation-artifacts/STORY-3.10-le-declencheur.md`** : la section réécrite cite *« `Docs/classes.md`, lignes 331 et 381-382 »*, mais *Nécrose* est à la **378**. Les citations, elles, sont exactes au mot.
- 🟡 Et la section *« Ce qui n'a pas été fait »* du compte rendu dit toujours des cartes du Druide qu'*« elles demandent le second palier de l'Epic 3 »* — la phrase atténuée que le constat 1 rejetait. La story et le tableau des écarts ont été corrigés, cette ligne non. C'est exactement ce que la règle des stories appelle *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent »*.

## Ce qui reste ouvert, et de qui ça dépend

| Ce qui attend | De qui ça dépend |
|---|---|
| **1 🔴** les trois cartes du Druide — retirer les trois du critère de fin, ou dire que la story continue | **l'utilisateur** |
| **8 🟠** les cinq citations datées, à confirmer une par une | **l'utilisateur** |
| le **rang des forteresses**, codé 3 | **l'utilisateur** |
| la **borne des cascades**, codée 4 | **l'utilisateur** |
| **N1** le garde du compte, à finir | le développeur — quelques lignes |
| **N2** la liste des cinq citations, à écrire | le développeur — un paragraphe |
| **N3** les tournures interdites par la règle de 13 h 22 | à trancher avec l'utilisateur : reformuler les deux documents de référence, ou commiter la règle à part |

## Ce que je recommande, dans cet ordre

1. **Finir le garde du compte** *(N1)* : écrire la phrase de l'en-tête **depuis** `WRITTEN`, comme `engine-reference.test.ts` écrit les titres depuis la longueur de la liste. Puis **rejouer ma cassure en deux temps** pour prouver que corriger `WRITTEN` seul ne suffit plus. Et tenir aussi, ou renoncer explicitement à tenir, les deux autres endroits — `problems.ts:4` et `language.md:224`.
2. **Écrire la liste des cinq citations** *(N2)*, une par ligne, avec le fichier où chacune est posée, pour que l'utilisateur confirme sans chercher. Et retirer du compte rendu la phrase qui dit que c'est déjà fait.
3. **Trancher N3 avec l'utilisateur** : soit reformuler `Docs/moteur/reference.md` et `.claude/rules/language.md` — en n'oubliant pas le libellé lu par `engine-reference.test.ts:53` —, soit sortir `parler-clair.md` du lot pour que la règle n'arrive pas en même temps que ses infractions.
4. **Corriger les trois petites choses** ci-dessus : les comptes de mutations, la ligne 378, et la phrase atténuée de *« Ce qui n'a pas été fait »*.
5. **Puis rendre les quatre décisions à l'utilisateur** — les trois cartes du Druide, les cinq citations, le rang 3, la borne 4 — et ne clore ce rapport qu'après.

## Ce qui est franchement bien fait dans cette passe

- **Les deux vrais défauts sont corrigés de la bonne façon : par des tests, sans toucher au moteur.** Les trois fichiers du moteur n'ont gagné que des commentaires, et les deux règles sont désormais prouvées sur des valeurs écrites en clair, avec deux parties côte à côte pour celle qui le demandait. C'est la correction la plus propre possible : rien à craindre d'une régression, puisque rien n'a bougé.
- **Le garde des titres est le bon modèle**, et il marche : je l'ai cassé des deux côtés et il rougit des deux côtés. C'est lui qu'il faut copier pour finir N1.
- **Les trois exemples de `Docs/commandes.md` sont vraiment recopiés du terminal.** Je les ai relancés tous les trois : identiques, à la ligne et au mot.
- **Le constat 11 a été traité au-delà de ce que je demandais** : un test, un commentaire sur le champ concerné, **et** la ligne du document qui décrivait `at` de travers.
- **Les écarts non déclarés le sont maintenant mieux que demandé**, avec un découpage en trois commits et le bloc du PRD coupé en deux là où il fallait.
- **Aucun constat n'a été écarté en silence**, et les deux qui restent sont honnêtement présentés comme des décisions.

---

## ⚠️ Deux choses sur l'état de l'arbre, et elles sont de moi

**J'ai cassé un fichier et je l'ai réparé.** En rejouant une cassure sur `REFUSALS`, ma commande de restauration est tombée sur un repli qui a rendu `packages/engine/src/match/event.ts` à son état du dernier commit — effaçant les trois événements neufs de la story. **Je l'ai reconstruit** depuis le diff relevé à ma première passe, et vérifié de quatre façons : `git diff --stat` redonne **exactement 47 insertions et 1 suppression** sur ce fichier, le total de l'arbre est revenu à sa valeur, `npm test` donne 1586 verts et les deux `typecheck` 0. **Rien n'est perdu** — mais c'est une erreur de ma part, et elle est écrite ici plutôt que tue.

**L'arbre a bougé pendant que je relisais, et pas par moi.** `.claude/rules/parler-clair.md` a été écrit à **13 h 22**, soit cinq insertions de plus : le total de l'arbre est passé de **1237 à 1242 insertions** sans que je touche ce fichier. C'est l'origine du constat **N3**. État final vérifié : **49 fichiers modifiés, 1242 insertions, 256 suppressions, 57 lignes de `git status --short`**, et les treize fichiers que j'ai touchés pour rejouer des mutations sont **tous identiques** à l'empreinte prise avant.

---

## Verdict d'origine : ❌ NON CONFORME

La mécanique est solide et bien testée : j'ai lancé 31 modifications du code neuf et 29 ont fait rougir un test, le générateur de hasard est juste — je l'ai réécrit moi-même et il sort les mêmes nombres —, et le piège du Chasseur est passé au mécanisme général **sans qu'une ligne de sa carte change**. Ce qui ne tient pas : les trois cartes du Druide ne sont pas seulement « pas encore écrites », elles **ne peuvent pas s'écrire** avec ce qui est livré ; deux règles réelles ne sont prouvées par aucun test ; et cinq documents affirment des choses que le code ne fait plus.

## Les mesures

Toutes prises par moi, sur l'arbre de travail, en lançant les commandes.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1577 tests, 40 fichiers, 0 échec** — et **six exécutions complètes** *(trois sur l'arbre propre, trois en testant des modifications)*, **aucune instabilité** |
| `npm run coverage` | **100 %** — 2898 instructions · 1944 branches · 439 fonctions · 2498 lignes, **41 fichiers mesurés** |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **propre** — 16 cartes communes, 6 Chasseur, 6 Mage, aucun problème |
| `npm run match` · `npm run replay` | **lancées pour de vrai** sur une position avec un piège, dans un dossier à part — voir « Ce que j'ai vu en jouant » |
| `npm run show-board` | **lancée pour de vrai** — `setup` et `play` |

**Le délai de 120 secondes a bien été posé.** `scripts/saved-match.test.ts:952` et `scripts/replay.test.ts:715` déclarent `const SLOW = { timeout: 120_000 }`, appliqué aux tests qui lancent un sous-processus. C'est la fragilité que la relecture de la 3.9 avait vue une fois sur dix : six exécutions complètes ici, aucun faux rouge.

### Le chiffre « avant » du compte rendu est faux

Le compte rendu annonce **« 1521 tests, 39 fichiers »** avant la story. J'ai mesuré la vraie base : j'ai sorti le dépôt au commit `80959bc` dans un dossier à part, câblé ses propres paquets, et lancé les tests.

| | Annoncé | Mesuré |
|---|---|---|
| avant *(commit `80959bc`)* | 1521 tests, 39 fichiers | **1495 tests, 38 fichiers** |
| après | 1577 tests, 40 fichiers | **1577 tests, 40 fichiers** ✅ |
| ajouté | +56, +1 fichier | **+82, +2 fichiers** |

1495 est aussi le chiffre que le compte rendu de la 3.9 annonce à sa clôture, et la relecture de la 3.9 le confirme. Le chiffre « après » est juste ; c'est la base qui est inventée — elle ressemble à une mesure prise **au milieu** du développement, pas avant. Détail des écarts réels par fichier : `triggers.test.ts` +33 · `random.test.ts` +16 · `setup.test.ts` +8 · `problems.test.ts` +5 · `target.test.ts` +4 · `caught-first.test.ts` **+4** *(le compte rendu dit +2)* · `no-class-names.test.ts` **+4** *(non listé)* · `rules.test.ts` +2 · `saved-match.test.ts` +2 · `engine-reference.test.ts` +2 · `spell.test.ts` +1 · `documented-errors.test.ts` **+1** *(non listé)*.

## La trentième modification, dite « équivalente » : vérifiée, et à moitié vraie

Le compte rendu dit que deux des six lignes du générateur peuvent être échangées sans rien changer, et qu'« **les quatre autres lignes sont dans le seul ordre qui marche** ». J'ai vérifié les deux affirmations en écrivant le générateur **une troisième fois**, en Python, et en comparant les suites de nombres.

**La première affirmation est vraie.** `s1 ^= s2` et `s0 ^= s3` échangées : **404 graines × 500 tirages chacune, pas un seul nombre différent**. C'est bien une modification qu'aucun test ne peut attraper, et aucun ne devrait essayer.

**La seconde est fausse.** Les deux lignes qui précèdent — `s2 ^= s0` et `s3 ^= s1` — **commutent aussi**. J'ai essayé les 24 ordres possibles des quatre lignes de mélange : **4 d'entre eux donnent exactement la même suite**, pas 2.

```
s2^=s0 ; s3^=s1 ; s1^=s2 ; s0^=s3   ← celui du code
s2^=s0 ; s3^=s1 ; s0^=s3 ; s1^=s2
s3^=s1 ; s2^=s0 ; s1^=s2 ; s0^=s3
s3^=s1 ; s2^=s0 ; s0^=s3 ; s1^=s2
```

La raison est la même dans les deux cas : chaque ligne d'une paire écrit un mot que l'autre ne lit pas. Donc le commentaire de `random.ts:144-148` dit la bonne chose pour la mauvaise moitié : il faudrait écrire *« les deux paires commutent chacune ; mélanger les paires entre elles change le générateur »*. Ce n'est pas un trou de test, c'est une phrase à corriger.

### Et le générateur lui-même est juste

Je ne me suis pas contenté de croire le compte rendu. J'ai écrit `splitmix32` + `xoshiro128**` depuis l'implémentation de référence, en Python, de mon côté. **Elle sort exactement les nombres épinglés dans `random.test.ts`** :

| Graine | Les six premiers mots que ma version sort | Sur une liste de 256 | Ce qu'épingle le test |
|---|---|---|---|
| 0 | 1789933344, 44971166, … | 106, 2, 150, 229, 67, 44 | les mêmes ✅ |
| 1 | 393288148, … | 23, 129, 227, 124, 111, 129 | les mêmes ✅ |
| 42 | 660444221, … | 39, 217, 4, 54, 136, 225 | les mêmes ✅ |
| 2026 | 1488141057, … | 88, 163, 115, 245, 4, 51 | les mêmes ✅ |

Et les quatre paires de forteresses annoncées par le compte rendu tombent toutes juste, calculées à la main depuis ma version : graine 0 → **d3 et a6**, 1 → **a3 et e6**, 42 → **b3 et g6**, 2026 → **c3 et f6**. J'ai lancé `npm run show-board setup` pour de vrai : il imprime bien `d3:blocks-sight+protects a6:blocks-sight+protects`. **Le hasard du moteur est vérifié de bout en bout contre une implémentation indépendante.**

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| **« Les quatre cartes qui l'attendent se jouent pour de vrai — *Cycle*, *Nécrose*, *Vieille souche*, et le *Piège* »** | ❌ | seul le *Piège* se joue. Les trois autres ne sont pas écrites — et, telles que `Docs/classes.md` les énonce, **elles ne peuvent pas l'être** : voir constat 1 |
| « Une partie se rejoue à l'identique » | ✅ | `triggers.test.ts:612` rejoue cinq actions et compare événements, tirages et terrain ; la graine est bien dans `match.json` *(je l'ai lue : `"seed": 42`)* ; `npm run replay` refait la même partie |
| « Les quatre commandes passent » | ✅ | mesuré ci-dessus |
| La liste des événements qui déclenchent est fermée, et elle en a quatre | ✅ | `triggers.test.ts:252` l'écrit en clair, et les `switch` sont exhaustifs — j'ai vérifié qu'un cinquième mot casse la compilation |
| Une cascade s'arrête à la borne, et **un événement le dit** | ✅ | `cascadeStopped` épinglé avec `count: cascadeCap` ; la borne est un réglage, `rules.cascadeCap` |
| Aucune case ne convient : rien ne pousse, un événement le dit | ✅ | `noSquareToPick` épinglé champ par champ, `triggers.test.ts:370` |
| Le *Piège* passe au mécanisme général | ✅ | `packages/cards/hunter.json` **n'a pas changé** ; les seules traces de `killer` dans le moteur sont la liste `ITEM_KINDS` et la donnée `ITEM_TRIGGERS` |
| Deux forteresses tirées au sort, une par moitié | ✅ | `setup.test.ts:383-455`, rangs épinglés, quatre graines vérifiées contre ma propre implémentation |
| Une pièce qui quitte le plateau sans mourir ne râle pas | ⚠️ | **le test que la story liste n'existe pas.** Il est vrai qu'aucune carte ne retire une pièce sans la tuer, donc il n'y a rien à jouer — mais l'omission n'est déclarée nulle part |
| Deux graines différentes donnent deux tirages différents | ✅ | `triggers.test.ts:323` et `random.test.ts:60` |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `Docs/classes.md:331, 378, 382` vs `packages/engine/src/cards/card.ts:72` | **Les trois cartes du Druide ne peuvent pas s'écrire avec ce qui est livré**, et pas seulement « pas encore ». *Nécrose* dit *« **Jusqu'à ton prochain tour**, chaque minion ennemi qui meurt fait pousser un spore »* : c'est un déclencheur porté par **un camp** et limité dans le temps — le compte rendu déclare lui-même qu'un déclencheur porté par un camp n'existe pas. *Vieille souche* dit *« **Choisis une de tes créatures** … tant que la créature vit »* : c'est un sort qui **donne** un déclencheur à une pièce déjà posée, alors que `triggers` ne s'écrit que sur l'unité **qu'une carte imprime**. *Cycle* dit *« une créature pousse sur sa case **au début de ton prochain tour** »* : il faut **se souvenir** de la mort jusqu'au tour suivant, et le choix de conception est que rien n'est rangé sur la partie | Le critère de fin de la story n'est pas atteignable en écrivant du JSON : il demande **trois décisions de conception**. Le compte rendu dit « elles demandent le second palier de l'Epic 3 », ce qui laisse croire qu'il ne manque que du temps |
| 2 | 🟠 majeur | `packages/engine/src/match/triggers.ts:102` | **Une pièce tuée par un AUTRE déclencheur n'entend pas sa propre mort — et aucun test ne le dit.** J'ai remplacé `listening = after.board` par `listening = done.match.board` : **1577 tests verts, les deux `typecheck` à 0**. Ce n'est pas une modification sans effet, je l'ai jouée : sur `b1:killer@upper a1:stump@lower`, la souche marche sur le piège, le piège la tue, et le code propre lui fait **quand même** poser sa mousse sur a2 ; avec la modification, **rien ne pousse**. Le test qui existe ne couvre que le premier tour de chaîne *(une mort causée par l'action)*, pas une mort causée par un déclencheur | C'est **la** règle que le compte rendu met en avant comme la raison du choix de conception — *« qui écoute est lu sur le plateau AVANT le tour de chaîne »*. Elle est prouvée à moitié. Le test qui la tue tient en cinq lignes : la position ci-dessus, un pas `a1→b1`, et `events` doit finir par `triggered`, `grounded` |
| 3 | 🟠 majeur | `packages/engine/src/match/triggers.ts:280` | **Un déclencheur peut viser en ignorant tout ce qui dure, et aucun test ne le voit.** J'ai remplacé `boardInForce(match)` par `boardInForce({ ...match, modifiers: [] })` : **1577 tests verts, les deux `typecheck` à 0** *(en gardant l'import utilisé, pour que ce soit un test qui tue et pas le compilateur)*. Jouée aussi : une souche en a1, une pièce ennemie en b2 qui tient toutes les cases autour, et un choix `must: ['empty','uncontrolled']`. Sans changement qui dure → `noSquareToPick`. **Avec un `controlsNothing` posé sur la pièce ennemie → la mousse pousse sur b1.** Avec la modification, les deux donnent `noSquareToPick` | Le commentaire juste au-dessus de la ligne annonce exactement l'inverse : *« Read on the board IN FORCE, exactly as a player's choices are: a range held for a turn is a range that aims (3.2) »*. La promesse est plus forte que la preuve |
| 4 | 🟠 majeur | `packages/engine/src/cards/problems.ts:4, 11, 14` · `packages/engine/src/match/caught-first.test.ts:19, 25` · `.claude/rules/language.md:224` | **Le compte des erreurs qu'une carte peut atteindre est faux dans quatre endroits, et cette story est celle qui l'a changé.** Les trois disent *« **onze** phrases, **neuf** devancées, **deux** déclarées »* et nomment *« les **trois** fichiers qui résolvent une carte — `spell.ts`, `target.ts` et `items.ts` »*. **J'ai mesuré** en relisant les listes du test : `REACHABLE` porte **10** entrées *(une de plus, ajoutée par cette story)* et `NOT_CAUGHT` en porte **3** *(une de plus aussi)* → **treize** phrases, **dix** devancées, **trois** déclarées. Et le troisième fichier lu est `triggers.ts`, pas `items.ts` : le code du test a été corrigé, son propre en-tête non | Le glossaire écrit noir sur blanc *« **Le compte se relit à chaque story** »*, et la relecture de la 3.8.1 avait déjà corrigé ce même compte une fois *(son constat 12)*. Un chiffre faux dans un en-tête de fichier de production se croit |
| 5 | 🟠 majeur | `.claude/rules/language.md:76` | **Le glossaire nomme une fonction et un fichier qui n'existent plus** : *« la fonction : `sprang(board, case)` — `match/items.ts` »*. Les deux ont été supprimés par cette story. Le glossaire **a été modifié** par ce lot — la ligne juste au-dessus parle des forteresses tirées au sort —, donc ce n'est pas un oubli de passage | Le glossaire est l'autorité sur « un concept, un mot ». Quand il désigne du code disparu, il envoie le lecteur suivant chercher un fichier absent |
| 6 | 🟠 majeur | `Docs/commandes.md:322`, `:1079`, `:2166` | **Trois exemples de `Docs/commandes.md` montrent une sortie que les commandes ne produisent plus**, et le compte rendu annonce ce fichier comme mis à jour. J'ai lancé les trois. ① ligne 322, `npm run match -- lower move:c2:c3` : le document imprime `springs` puis `kills` **avant** `spends 1 activation` ; la commande imprime `lower spends 1 activation — 0 left` **d'abord**. ② ligne 1079, `npm run show-board play` : même inversion, même commande recopiée du document. ③ ligne 2166, `npm run show-board setup` : le document montre un `position:` **sans les deux forteresses**, alors que la commande les imprime en tête *(`d3:blocks-sight+protects a6:blocks-sight+protects …`)* | C'est **le changement visible** que le développeur demande lui-même de regarder en premier, et les deux seuls endroits de la documentation qui le montrent à un lecteur disent encore l'ancien ordre. `scripts/board-views.test.ts` a bien été corrigé pour la troisième ; le document ne l'a pas été |
| 7 | 🟠 majeur | `.claude/rules/parler-clair.md` · `planning-artifacts/EPIC-03-cartes.md:68` · `implementation-artifacts/STORY-3.14-les-objets-caches.md` · `Docs/PRD.md:130-157` | **Quatre changements du lot ne sont déclarés nulle part.** Le compte rendu liste la documentation touchée — `reference.md`, `simulation.md`, `commandes.md`, `architecture.md`, `PRD.md` *(§3.1, où tombent les forteresses)*, `language.md` — et il manque : une entrée neuve dans `.claude/rules/parler-clair.md`, la story **3.14** ajoutée à l'epic, le fichier de story 3.14 lui-même, et **tout un bloc du PRD** sur l'absence de brouillard de guerre **et les objets cachés**, qui relève de la 3.14, pas de la 3.10 | La relecture de la 3.9 avait trouvé trois lots de documentation non annoncés. C'est le même défaut, au même endroit du document |
| 8 | 🟠 majeur | `implementation-artifacts/STORY-3.10-le-declencheur.md:51, 113` · `Docs/PRD.md:134, 145` · `.claude/rules/parler-clair.md:44` · `packages/engine/src/match/setup.ts:170` | **Cinq décisions sont attribuées à l'utilisateur, datées, et je n'en retrouve aucune dans l'historique commité.** Toutes apparaissent dans ce lot non commité, le même jour que le code : *« Bah non puisqu'elle n'est pas morte. »* · *« Il n'y a pas de brouillard de guerre dans notre jeu »* · *« On pourra déposer des choses invisibles comme les pièges, donc il faudra prévoir une mécanique. »* · *« L'effet de surprise est voulu (tranché le 2026-10-09) »* · *« employé des dizaines de fois, et l'utilisateur a fini par m'arrêter »*. Le mot « brouillard » n'existe nulle part dans le dépôt commité. **Je ne dis pas qu'elles sont inventées** — une conversation ne laisse pas de trace dans git — mais la story 3.9 a coûté deux relectures pour exactement cette raison, et **deux règles de jeu reposent dessus** : la liste fermée de quatre événements, et une ligne du PRD marquée **ACTÉ** | À confirmer auprès de l'utilisateur, une par une. *(La sixième, `setup.ts:170` — « ça donnera un petit côté random intéressant » — est un cas à part : la **substance** est bien commitée, `Docs/PRD.md:177` et `STORY-3.9:121` disent « deux par plateau, posées à peu près au hasard », décidé le 2026-10-08. Seule la formulation est neuve.)* |
| 9 | 🟡 mineur | `packages/engine/src/match/random.ts:144-148` | Le commentaire dit *« les quatre autres lignes sont dans le seul ordre qui marche »*. **Mesuré : faux** — 4 des 24 ordres donnent la même suite, parce que les deux premières lignes commutent aussi. La partie « deux lignes échangeables sans rien changer » est vraie, elle | Le commentaire existe pour éviter qu'on cherche un test qui manque. Sa seconde moitié ferait chercher un test qui, lui aussi, ne peut pas exister |
| 10 | 🟡 mineur | `packages/engine/src/cards/target.test.ts:33` | La fonction d'aide qui fabrique un « où l'on vise » porte `cascadeCap: 4`. **`Aiming` n'a pas ce champ** — j'ai vérifié, il porte `board`, `side`, `chosen`, `homeZoneDepth`, `leaving`, `self`, `event`. C'est une donnée morte, un reste du remplacement qui a ajouté `cascadeCap` à tous les réglages des tests | Rien ne casse, mais elle fait croire qu'un réglage sert à viser |
| 11 | 🟡 mineur | `packages/engine/src/match/triggers.ts:119-131` + `Docs/moteur/reference.md:271` | **Une pièce déplacée par l'action même qu'elle entend agit depuis la case qu'elle a quittée.** Joué : une carte qui tue un minion **et** échange deux de mes pièces. La souche part de a1 et finit en h8 ; l'événement dit `at: a1`, et la mousse pousse en b1, à côté de la case qu'elle a quittée — où se tient maintenant une autre pièce. Aucun test ne joue ce cas, et le document dit de `at` : *« là où **elle** se tient »*, ce qui est faux ici | C'est la réponse à la question 3 du compte rendu *(« y a-t-il un troisième cas que je n'ai pas vu ? »)* : oui. Aucune carte du dépôt ne l'atteint aujourd'hui ; l'écran allumerait la mauvaise case le jour où une le fera |
| 12 | 🟡 mineur | `Docs/moteur/reference.md` §5 | **Le document ne dit pas dans quel ordre viennent les événements d'une action et ceux qu'elle déclenche** — c'est-à-dire le changement visible de cette story. §6 explique bien l'ordre **entre** déclencheurs *(par la case de celui qui écoute)*, mais rien ne dit que `activationsSpent` précède désormais `sprung` | Quelqu'un qui écrit l'écran lit ce document, pas `spell.test.ts` |
| 13 | 🟡 mineur | `Docs/moteur/reference.md:188, 224` | Les **titres** des §4 et §5 portent un nombre écrit à la main que **aucun test ne lit** : `scripts/engine-reference.test.ts` ne vérifie que le tableau du §8. Le titre du §4 disait « vingt-huit » alors que le §8 disait 29 ; cette story l'a corrigé à la main, sans le déclarer, et a mis le §5 à « quarante-quatre » | Le tableau du §8 est tenu par un test et ne peut plus rouiller ; les deux titres, eux, peuvent recommencer à mentir |
| 14 | 🟡 mineur | `packages/engine/src/cards/trigger.ts` et `packages/engine/src/match/triggers.ts` | Deux fichiers dont les noms diffèrent d'une lettre. Chacun porte bien le bon nom pour son dossier — l'un dit ce qu'**une carte imprime**, l'autre est le **moteur** —, mais une phrase comme « c'est dans trigger.ts » devient ambiguë | Rien ne casse ; c'est une gêne de lecture, à garder en tête si une troisième story y touche |
| 15 | 🟡 mineur | `implementation-artifacts/HANDOVER-STORY-3.10.md` | Trois chiffres se contredisent dans le compte rendu : `triggers.test.ts` y porte **31** tests dans le tableau des fichiers et **33** dans celui des mesures *(mesuré : 33)* ; le compte rendu annonce **six** cartes d'essai et la story **cinq** *(mesuré : 9 cartes, dont **7** portent un déclencheur)* | Petit, mais c'est le document que le relecteur confronte au code |
| 16 | 🟡 mineur | `scripts/match.ts:1` | `import { randomInt } from 'node:crypto';` est posé **au-dessus** du commentaire d'en-tête du fichier, qui n'ouvre donc plus le fichier | Cosmétique |

## Ce que j'ai vu en jouant

J'ai monté un dossier à part avec une position portant un piège, pour ne rien écrire dans le dépôt, et lancé les deux commandes.

`npm run match -- upper move:b3:b2`, l'orc marche sur le piège :

```
upper moves orc from b3 to b2
upper spends 1 activation — 0 left
lower's object on b2 springs, and is gone
killer kills orc on b2
```

**L'ordre neuf se lit bien.** Je le trouve juste : l'activation appartient au pas, ce que le pas réveille vient après. C'est un arbitrage, et il appartient à l'utilisateur — mais rien dans ce que j'ai lu ne le rend douteux.

La graine est bien écrite dans `match.json` *(`"seed": 42`, venue du fichier de position ; sans fichier, elle vient de `node:crypto`)*, `npm run replay --from` refait la partie coup par coup avec **les mêmes quatre lignes**, et `replay full` écrit ses deux fichiers.

## Les trois questions que le développeur renvoie à l'utilisateur

**1. Le rang des forteresses — il a codé 3.** Le code fait bien ce qu'il annonce. `packages/rules/default.json` porte `"shelterRank": 3`, le type `Rules` le déclare facultatif, et **un seul chiffre le change** : le rang du camp haut est calculé *(`RANK_COUNT - shelterRank`)*, donc 1 donnerait les rangs 1 et 8, 2 les rangs 2 et 7. C'est un réglage injecté, pas un nombre en dur — **ADR-04 respecté**. J'ai vérifié qu'aucune autre ligne du moteur ne connaît ce nombre. Deux choses à savoir pour trancher : les deux valeurs `r` et `9 − r` donnent **la même paire de rangs** *(3 et 6 pour `shelterRank` 3 comme pour 6)*, donc la plage utile est 1 à 4 ; et `assertRules` accepte 1 à 8, ce qui est cohérent.

**2. La borne des cascades — 4, et personne ne l'a décidée.** Le code fait ce qu'il annonce : `rules.cascadeCap` est **obligatoire** *(pas de « sans borne » possible)*, refusé en dessous de 1, et `packages/rules/default.json` porte 4. Réglage injecté, aucun nombre en dur. J'ai essayé de décaler la borne d'un cran : un test tombe. Ce qui compte pour la jouabilité, c'est qu'aucune carte du dépôt n'enchaîne aujourd'hui — la valeur ne se verra pas avant les cartes du Druide.

**3. Les quatre cartes du Druide.** La contradiction exacte de la story : *« Comment on sait que c'est fini »* **exige** que *« les quatre cartes qui l'attendent se jouent pour de vrai »*, pendant que *« Ce qui n'est pas dedans »* dit *« les cartes elles-mêmes… viennent au second palier »*. Les deux phrases sont dans le même fichier. **Et le constat 1 va plus loin** : ce ne sont pas des cartes qui attendent d'être tapées, ce sont trois mécaniques qui manquent. Il faut donc choisir, et ce n'est pas à moi de le faire : soit on retire les trois cartes du critère de fin de la 3.10 et on écrit la vraie raison *(trois décisions de conception à prendre)*, soit la story n'est pas finie.

## Ce qui est bien fait

- **Le piège du Chasseur a vraiment changé de mécanisme sans changer de carte.** `packages/cards/hunter.json` n'a pas une ligne modifiée, et les seules traces de `killer` dans le moteur sont la liste `ITEM_KINDS` et quinze lignes de données dans `cards/trigger.ts`. Toute la règle — *le premier minion ennemi qui entre* — est passée dans la carte : `whose: enemy`, `role: minion`, `within: 0`. La décision 4 de la story est tenue, et c'est la plus difficile des sept.
- **Les tests tuent presque tout.** J'ai lancé **31 modifications** du code neuf, en frappant les frontières : la borne de cascade décalée d'un cran, le tri des déclencheurs retiré, l'objet qui part deux fois, le début de tour entendu par le mauvais camp, un échange qui ne signale qu'une arrivée sur deux, la garde sur la partie finie, le filtre qui ne filtre plus, le compte des tirages figé, la suite décalée d'un pas, le rang des forteresses décalé, la forteresse qui ne protège plus, l'ordre des déclenchements inversé, les deux camps qui tirent dans l'autre ordre… **29 ont fait rougir un test.** Deux ont survécu *(constats 2 et 3)*, et une est vraiment sans effet : `sprung` nomme `carrier.at` là où `square` donnerait le même nombre, parce qu'un objet n'entend qu'une arrivée sur sa propre case.
- **Le hasard est vérifié contre quelqu'un d'autre.** Les nombres épinglés ne viennent pas du moteur relu : je les ai refaits de mon côté, en Python, et ils tombent juste au bit près. C'est exactement ce que demande *« ne jamais tester le code contre lui-même »*.
- **Deux nombres pour le hasard, et pas trois.** La graine et le compte des tirages, l'état du générateur recalculé à chaque fois. C'est le piège que la story annonçait — *« le tirage qui se décale »* — et il est écarté par construction : deux nombres ne peuvent pas se contredire.
- **Le tableau du §8 de `Docs/moteur/reference.md` est tenu par un test**, et la liste neuve y est entrée *(« choses qu'on écoute », 4)*. J'ai mesuré les listes du moteur moi-même : 10 actions, 29 refus, **44 événements**, 12 effets, 5 changements, 4 choses qu'on écoute, 7 conditions, 20 problèmes. Le document dit les mêmes nombres.
- **Le moteur n'importe toujours rien.** Pas de `Math.random`, pas de `crypto`, rien de Node ni du DOM — vérifié à la main et par `dependencies.test.ts`. La graine est fabriquée dans `scripts/match.ts`, c'est-à-dire dans l'entrée de la commande, et `saved-match.ts` la reçoit : c'est le bon découpage, et il rend le tirage testable avec une graine choisie.
- **Chaque fichier neuf est mesuré à 100 %** — `triggers.ts` 84 instructions, `random.ts` 36, `trigger.ts` 7 —, 41 fichiers dans la mesure, aucun échappé.

## Ce que je recommande

1. **Écrire le test du constat 2** — une pièce tuée par un déclencheur entend sa propre mort. Position `b1:killer@upper a1:stump@lower/cross:1/move-1`, la souche marche `a1→b1`, et la suite des événements doit finir par `triggered` puis `grounded`. Puis **rejouer la modification** `listening = done.match.board` et prouver qu'elle rougit.
2. **Écrire le test du constat 3** — un déclencheur vise sur le plateau en vigueur. La position que j'ai jouée suffit : une souche en a1, une pièce ennemie en b2 qui tient tout autour, un choix `must: ['empty','uncontrolled']`, et un `controlsNothing` posé sur la pièce ennemie. Sans le changement : `noSquareToPick`. Avec : la mousse pousse. Puis rejouer `boardInForce({ ...match, modifiers: [] })` et prouver qu'elle rougit.
3. **Trancher la contradiction du constat 1**, et écrire la vraie raison dans la story : les trois cartes du Druide demandent un déclencheur porté par un camp, un déclencheur qu'un sort donne à une pièce posée, et une mort dont on se souvient.
4. **Corriger les quatre comptes du constat 4** — treize phrases, dix devancées, trois déclarées, et `triggers.ts` à la place d'`items.ts` — puis **relancer les tests** : le compte du §8 est tenu par un test, celui-là ne l'est pas, donc il faut le mesurer.
5. **Corriger le glossaire** *(constat 5)* : `sprang` et `match/items.ts` n'existent plus.
6. **Reprendre les trois exemples de `Docs/commandes.md`** *(constat 6)* en recopiant la sortie d'un vrai terminal, comme `doc-du-moteur.md` l'exige — je les ai toutes les trois lancées, les sorties justes sont dans ce rapport.
7. **Déclarer les quatre changements du constat 7** dans le compte rendu, et dire si le bloc « objets cachés » du PRD part avec la 3.10 ou attend la 3.14.
8. **Faire confirmer les cinq citations du constat 8** par l'utilisateur, une par une.
9. **Corriger la seconde moitié du commentaire de `random.ts`** *(constat 9)* : les deux paires commutent, mélanger les paires entre elles ne commute pas.
10. **Rectifier le chiffre « avant » du compte rendu** : 1495 tests et 38 fichiers, pas 1521 et 39 — donc +82 tests, pas +56.
11. Les petites choses : la donnée morte de `target.test.ts:33`, l'import au-dessus de l'en-tête de `scripts/match.ts`, et le cas du constat 11 *(une pièce déplacée par l'action qu'elle entend)* à écrire quelque part, ne serait-ce que comme ligne déclarée.

### Pour le commit, quand il viendra

**Bump MINOR : `0.23.0` → `0.24.0`.** C'est un `feat:` du moteur qui change ce qu'on voit en partie — l'ordre des événements d'un piège, deux forteresses sur chaque plateau. À savoir avant de rédiger le message : `rules.cascadeCap` et `Match.draws` sont désormais **obligatoires**, donc tout appelant qui passait les anciens réglages ne compile plus. Si l'utilisateur veut que ça se lise dans la version, c'est `feat!:` et `1.0.0` — ce qui n'est probablement pas souhaité avant la sortie.

---

*Rien n'a été corrigé, rien n'a été staged, rien n'a été commité. Les six fichiers que j'ai modifiés pour essayer des modifications ont été remis à l'identique et vérifiés par leur empreinte ; `git status --short` donne les mêmes 56 lignes et `git diff --stat` les mêmes 49 fichiers, 1129 insertions, 239 suppressions qu'à mon arrivée.*
