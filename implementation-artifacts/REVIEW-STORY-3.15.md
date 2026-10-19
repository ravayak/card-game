# Review — STORY 3.15 : Les trois cartes du Druide

*Relu le 2026-10-19.*

## Statut : ✅ **DONE** — les treize constats fermés le 2026-10-19

*(Onze l'étaient à la seconde passe. Les deux derniers, tous deux dans des documents : les trois tournures que `parler-clair.md` interdit — reprises dans `HANDOVER-STORY-3.15.md` et dans les deux lignes neuves de `Docs/moteur/reference.md` —, et la date du 2026-10-20 sur `packages/cards/classes.test.ts:152`, ramenée au 2026-10-19. Après : **1836 tests, 0 échec**, couverture **100 %**, les deux `typecheck` à zéro, `check-cards` propre.)*

| | Avant la relecture | Après la première passe |
|---|---|---|
| `npm test` | 1828 · 0 échec | **1836 · 0 échec**, deux fois |
| `npm run coverage` | 100 % — 3272 · 2269 · 484 · 2813 | **100 % — 3277 · 2275 · 485 · 2816** |
| Le rejeu de *Cycle* | `until the end of hand-over undefined` | `until the end of hand-over 8` |
| Règles de carte tenues par rien | **4** | **1**, et elle est expliquée, pas maquillée |

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le mécanisme neuf — une réaction que rien sur le plateau ne porte — est solide : je l'ai cassé à dix endroits et un test nommé s'en aperçoit à chaque fois, et les trois cartes se jouent pour de vrai depuis `packages/cards/druid.json`, ce que j'ai vérifié au terminal. Mais **une carte livrée imprime `until the end of hand-over undefined` dans le rejeu**, et **quatre règles de ces trois cartes ne sont tenues par aucun test** — dont un second test qui passe pour une raison voisine, exactement la forme que le développeur disait n'avoir rencontrée qu'une fois.

## Les mesures

Lancées moi-même, trois fois pour `npm test`. L'arbre de travail portait **deux** stories non commitées (3.18 close, 3.15 à relire) ; il est ressorti **identique à l'octet** (empreinte SHA-256 des 291 fichiers suivis + `git status` comparés avant/après).

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(3 fois)* | **1828 tests · 43 fichiers · 0 échec**, les trois fois — conforme aux 1828 annoncés *(1797 à la fin de la 3.18)* |
| `npm run coverage` | **100 %** — 3272 instructions · 2269 branches · 484 fonctions · 2813 lignes. Les quatre chiffres annoncés sont exacts |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run check-cards` | 0 problème — 17 communes · 6 Chasseur · 7 Mage · 1 Prêtre · **7 Druide**. Exact |
| `npm run match` + `npm run replay -- full` | une partie jouée à la main avec *Nécrose* puis *Cycle* : 547 lignes, **rejouée deux fois à l'identique** |

### Les comptes par fichier de test, mesurés avec vitest

| Fichier | Mesuré | Annoncé |
|---|---|---|
| `packages/cards/classes.test.ts` | 46 | 46 ✅ |
| `packages/engine/src/match/triggers.test.ts` | 53 | 53 ✅ |
| `packages/engine/src/cards/problems.test.ts` | 86 *(+8 tests neufs, pas +7)* | 86, « +7 » ⚠️ |
| `packages/engine/src/match/spell.test.ts` | 122 | 122 ✅ |
| `packages/engine/src/match/text.test.ts` | 11 | 11 ✅ |
| `packages/engine/src/match/play.test.ts` | 24 | 24 ✅ |

### Les listes du moteur, mesurées et non recomptées

`ACTIONS` 10 · `REFUSALS` 30 · `EVENTS` **48** · `DOES` **15** · `CHANGES` 7 · `MUSTS` 7 · `PROBLEM_KINDS` 20 · `WHENS` 4 · `POWER_KINDS` 4 · `ITEM_KINDS` 1.

Les dix-huit lignes du §8 de `Docs/moteur/reference.md` correspondent. Et le garde-fou marche : j'ai écrit `47` à la place de `48` dans le tableau, `scripts/engine-reference.test.ts` a rougi *(« gives the right number for événements »)*, puis j'ai restitué le fichier.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Les trois cartes se jouent **pour de vrai, en données** | ✅ | `packages/cards/druid.json` ; `packages/cards/classes.test.ts` fait `import druid from './druid.json'`. Retirer `old-stump` du fichier fait rougir **4 tests** : la mesure de la 3.11 tient |
| `npm run check-cards` les accepte | ✅ | 7 cartes Druide, aucun problème |
| **Une partie avec les trois se rejoue à l'identique** | ⚠️ | Vrai en fait, **tenu par aucun test**. Aucun test n'enregistre puis rejoue une partie avec les trois cartes ; j'ai vérifié à la main avec *Nécrose* + *Cycle* (547 lignes identiques deux fois), et `old-stump` n'a jamais été dans une partie enregistrée. Le seul test de tirage reproductible emploie une carte d'essai (`graft`), pas les trois. **Écart non déclaré** — constat 5 |
| **Le plafond des réglages ne sonne jamais** | ✅ | Aucun `cascadeStopped` dans les 1828 tests avec les trois cartes, et aucun dans les 12 tours que j'ai joués avec *Cycle* en boucle |

### Les douze tests que la story demandait

Onze sont écrits et font ce qu'ils annoncent. Le douzième non :

| La ligne de la story | Tenu ? |
|---|---|
| *Nécrose*, un minion ennemi meurt → un spore sur sa case | ✅ |
| *Nécrose*, le tour d'après → plus rien | ✅ |
| *Nécrose*, une pièce amie meurt → rien | ✅ |
| *Vieille souche*, une unité meurt → un spore à côté de la créature choisie | ✅ |
| la créature choisie meurt → la réaction s'arrête | ✅ |
| *Cycle*, une unité amie meurt → rien, puis une créature au début du tour suivant | ✅ |
| *Cycle*, la case reprise → c'est dit | ✅ |
| **le garde-fou tient — « chacune des trois est reconnue dans une chaîne de causes »** | ❌ **non** : seule une carte d'essai (`blight`) l'éprouve, et la moitié du garde-fou qui sert à *Vieille souche* n'est tenue par rien — constat 4 |
| une partie se rejoue à l'identique | ⚠️ voir ci-dessus |
| *Nécrose*, un minion ami meurt → rien | ✅ |
| une réaction accrochée à une pièce réagit une dernière fois à sa mort | ✅ |
| le validateur refuse `on`+`where`, `on`+`turns`, `where` sans `turns` | ✅ |

## Ce que j'ai cassé, et qui s'en est aperçu

Chaque ligne a été réécrite dans le fichier source, `npx vitest run` lancé sur les 1828 tests, le fichier restitué puis comparé octet à octet à sa copie. **Aucun de ces nombres ne vient du compilateur** : vitest ne vérifie pas les types, donc chaque échec est un test.

| La ligne cassée | Où | Tests qui échouent | Le développeur annonçait |
|---|---|---|---|
| le cadavre n'est jamais remis sur sa case | `triggers.ts:426` | **4** | 5 |
| le cadavre est remis **par-dessus** une pièce vivante | `triggers.ts:429` | **1**, celui qui le nomme | 1 ✅ |
| le premier choix est tiré sur le vrai plateau | `triggers.ts:~520` | **4** | 5 |
| la case retenue (`watch.at`) est ignorée | `triggers.ts:324` | **1** | 1 ✅ |
| une réaction portée par le camp n'agit de nulle part | `triggers.ts:325` | **6** | 5 |
| `watchers()` ne lit plus la seconde source | `triggers.ts:290` | **12** | — |
| le garde-fou ne reconnaît plus une réaction **portée par le camp** | `triggers.ts:342` | **2**, les deux qui le nomment | 2 ✅ |
| le garde-fou ne reconnaît plus **aucune** réaction posée | `triggers.ts:342` | **2**, les mêmes → constat 4 | — |
| une réaction dont la pièce est partie est gardée | `end-of-turn.ts:222` | **2** | 2 ✅ |
| une réaction datée n'est jamais balayée | `end-of-turn.ts:221` | **3** | — |
| la date d'une réaction posée est décalée d'une prise de main | `spell.ts:625` | **6** | 6 ✅ |
| `import type { Trigger }` redevient `import { type Trigger }` | `cards/effect.ts:18` | **24** | 27 |
| **`role: "minion"` retiré de `necrosis`** | `druid.json:235` | **0** → constat 2 | — |
| **`whose: "friend"` retiré de `cycle`** | `druid.json:90` | **0** → constat 3 | — |
| `whose: "enemy"` retiré de `necrosis` | `druid.json:234` | **1**, celui qui le nomme | — |
| `must: ["empty"]` retiré du second `watch` de `cycle` | `druid.json` | **5** | — |
| `from: "self"` → `from: "event"` sur `old-stump` | `druid.json` | **1**, celui qui le nomme | — |
| `old-stump` retiré du fichier de données | `druid.json` | **4** | — |

Et le garde-fou de l'ADR-05, refait en entier : les six noms de classe insérés un par un dans `match/activation.ts` font rougir `no-class-names.test.ts` **à chaque fois** (6/6), et l'import profond `from '../classes/hero-class'` le fait rougir aussi — le trou refermé par la 3.18 est bien refermé.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/engine/src/match/text.ts:268` | `howLongItWatches(on, until)` ne connaît que deux formes sur trois. Quand une réaction est portée par le **camp sans date** — c'est-à-dire **`cycle`, une carte que cette story livre** — il tombe dans la branche `until` et imprime `String(undefined)`. Mesuré au terminal, pas déduit : `lower lays cycle, which listens for killed until the end of hand-over undefined` *(ligne 523 du `full-replay.log` d'une partie que j'ai jouée)*. `text.test.ts` éprouve la forme datée et la forme accrochée à une pièce, jamais la troisième — d'où 100 % de couverture avec une sortie fausse | La seule surface lisible du moteur imprime un mot de JavaScript à la place d'une durée, sur la carte même que la story ajoute. Et le compte rendu annonce « leurs deux phrases » sans signaler le trou |
| 2 | 🟠 majeur | `packages/cards/classes.test.ts:651` | Le test *« grows NOTHING when the enemy minion that dies is a HERO — nor on the next turn, its date having come »* **ne tue aucun héros**. Son corps joue deux passages de main pour que la date de *Nécrose* arrive, puis tue l'orc — un minion. L'assertion est vraie **parce que la date est passée**, pas parce que la victime est un héros. Mesuré : retirer `"role": "minion"` de `necrosis` *(`druid.json:235`)* ne fait échouer **aucun** test sur 1828. Le titre est de surcroît contradictoire — un minion n'est pas un héros | C'est **le second test de la forme des trois faux tests de la 3.18**, celui que le développeur dit avoir cherché sans le trouver : une cause voisine qui suffit. Le filtre `role: minion` de *Nécrose*, lui, n'est tenu par rien : on peut l'enlever et le jeu change sans que `npm test` bouge |
| 3 | 🟠 majeur | `packages/cards/druid.json:90` | *Cycle* dit *« Quand une de tes unités meurt »* *(`Docs/classes/druid.md:71`)*, et la donnée l'écrit `"whose": "friend"`. Retirer ce mot ne fait échouer **aucun** test : la carte réagirait à **toutes** les morts, amies et ennemies, et rien ne le verrait | Une règle imprimée sur une carte livrée, tenue par zéro test. Aucun test ne fait mourir une pièce **ennemie** avec *Cycle* posée, qui est le cas témoin qui manque |
| 4 | 🟠 majeur | `packages/engine/src/match/triggers.ts:342` | `knownAs` a deux branches, et une seule est éprouvée. Rendre un nom au hasard **uniquement** pour la réaction portée par le camp fait échouer 2 tests ; rendre un nom au hasard **pour toutes** fait échouer **les deux mêmes**. Donc la branche `watch.on` — la règle écrite juste au-dessus d'elle : *« la pièce dont elle est accrochée… ce que veut dire Vieille souche : deux souches sont deux cartes »* — n'est tenue par **rien** | La ligne de la story *« le garde-fou tient : chacune des trois est reconnue dans une chaîne de causes »* est fausse pour *Vieille souche*, et aucune des **trois cartes réelles** n'est jamais mise dans une chaîne de causes : seule la carte d'essai `blight` l'est. Et rien ne protège la règle « deux souches sont deux cartes », qui est une règle de jeu |
| 5 | 🟠 majeur | `implementation-artifacts/STORY-3.15…md:117` · `HANDOVER-STORY-3.15.md` | Le critère de fin *« une partie avec les trois se rejoue à l'identique »* n'est tenu par aucun test, et le compte rendu **ne le mentionne pas** — ni comme fait, ni comme manque. Le test de reproductibilité qui existe *(`triggers.test.ts`, « draws the same square from the same seed »)* emploie la carte d'essai `graft` | Un critère de fin qui n'est ni mesuré ni déclaré. J'ai pu le vérifier à la main pour deux cartes sur trois ; la prochaine story ne saura pas qu'il faut le refaire |
| 6 | 🟡 mineur | `packages/engine/src/match/triggers.test.ts:1164` | Le commentaire du test du garde-fou affirme : *« Give it a name that changes between two readings and this runs to the bound of the rules »*. **Mesuré faux** : avec `knownAs` rendu aléatoire, la chaîne fait **une vague de plus** puis s'arrête — `triggered · summoned` en trop, et rien d'autre. Ce qui l'arrête alors est le garde-fou lu **sur le `reaper`**, dont l'identifiant est déjà dans la chaîne de causes, pas le plafond des réglages. Le test est honnête (il échoue nommément), le commentaire est trop fort. De même, le compte rendu écrit *« seul le garde-fou peut arrêter la chaîne »* : c'est vrai au sens où c'est toujours l'ADR-19, pas au sens où la carte d'essai `blight` serait seule en cause | Un commentaire plus affirmatif que la mesure, sur la seule ligne du lot où un faux test a déjà été attrapé |
| 7 | 🟡 mineur | `packages/engine/src/match/text.ts:261` | Le rendu de `triggered` nomme une pièce qui n'a rien à voir, et **sous deux formes, pas une**. Recopié de deux parties que j'ai jouées : `lower's piece on d1 hears killed on c4` *(d1 est le héros ; c'est de sa case qu'une réaction portée par le camp agit — c'est la forme que le compte rendu signale)* et `lower's piece on c4 hears turnBegan on c4` *(c4 est la case que Cycle retient, et **rien ne s'y tient** à cet instant — forme non signalée)* | Le rejeu attribue au héros, ou à une case vide, un travail que fait la carte. Ce n'est **pas** une règle fausse : le moteur se comporte bien, c'est la phrase qui ment. **Question de conception pour l'utilisateur** — voir plus bas |
| 8 | 🟡 mineur | 10 lignes du lot | `.claude/rules/parler-clair.md` interdit *« une pièce entend / une pièce écoute »* : **7 emplois** — `STORY-3.15…md:69`, `HANDOVER-STORY-3.15.md:78` ×2, `:134`, `:140`, et `Docs/moteur/reference.md` ×2 *(« ce qu'elle écoute », « qui écoute est lu sur le plateau »)*. Il interdit *« une prise de main »* seule : **2 emplois** — `HANDOVER:108` et `:140`. Il interdit *« le plateau en vigueur »* seul dans un texte : **1** — `STORY:31`. Et `.claude/rules/language.md:318` introduit *« sur le tir »* pour `Firing`, un mot français neuf sans entrée au glossaire | La règle qui prime sur toutes les autres, enfreinte dix fois dans les documents de la story |
| 9 | 🟡 mineur | `packages/engine/src/match/match.ts:282` · `packages/cards/classes.test.ts:749` | `.claude/rules/story-workflow.md` dit : *« Le code y renvoie, il ne la porte pas : `// see STORY-3.17 §…`, et non `// settled 2026-10-17` »*. Les deux commentaires portent la date : `*two sources, one reader*, settled 2026-10-20` et `The decision of the 2026-10-20: « rien ne pousse, et c'est dit »`. Par ailleurs les **trois** décisions sont bien écrites dans la story, sous un titre et avec leur date — mais **aucune ne cite les mots de l'utilisateur** ; la seule citation du lot *(« rien ne pousse, et c'est dit »)* vit dans un test, pas dans la story | Les décisions sont vérifiables depuis les fichiers, donc l'essentiel de la règle est tenu. Ce qui manque est la forme : la citation, et le renvoi plutôt que la date |
| 10 | 🟡 mineur | `HANDOVER-STORY-3.15.md` | Trois chiffres du tableau de mutations ne se reproduisent pas : *« le cadavre n'est jamais remis »* donne **4** et non 5 ; *« le premier choix est tiré sur le vrai plateau »* donne **4** et non 5 ; l'import circulaire rouvert casse **24** tests et non 27. Et `problems.test.ts` gagne **8** tests, pas 7 *(le total de 86 est juste)* | Des écarts de comptage, pas de nature. Mais le compte rendu est ce que la prochaine relecture croira |
| 11 | 🟡 mineur | `packages/engine/src/match/spell.ts:615` | `standing(board, at(effect.on))` **casse la partie** quand un effet antérieur du même sort a tué la pièce visée, et le validateur ne le devance pas. Mesuré : `problemsWith` répond `[]` sur une carte qui tue le choix 0 puis fait `watch { on: 0 }`, et `play` lève *« nothing stands on c4 any more »*. La même porte existe déjà pour `face` et `armor`, donc 3.15 n'invente pas le défaut — mais elle en ouvre une de plus, sans test et sans le dire | Une carte que le validateur accepte peut arrêter net une partie. Le projet classe ces erreurs en « treize phrases, chacune jouée par un test » : le nouveau point d'appel n'est joué par aucun |
| 12 | 🟡 mineur | `packages/engine/src/match/triggers.test.ts:98` | Deux cartes différentes s'appellent `cycle` dans le dépôt : la vraie, dans `druid.json`, et une carte d'essai de la 3.10 qui fait pousser de la mousse à côté d'elle au début de son tour. L'identifiant vient du document, donc la vraie carte a raison ; c'est la carte d'essai qui devrait changer de nom | Qui lit les deux fichiers croira que c'est la même carte |
| 13 | 🟡 mineur | les trois fichiers de la story, et le glossaire | Les dates écrites sont **2026-10-20** ; nous sommes le **2026-10-19**. La clôture de la 3.18 porte la même date, donc ce n'est pas propre à ce lot | Une date en avance rend l'historique faux à la relecture |

## Les trois écarts déclarés, un par un

| L'écart | Écrit dans la story ? | Un test ? |
|---|---|---|
| **1. Une troisième façon de dire d'où une réaction agit** — `where` sur la carte, `at` sur la partie, et elle exige `turns` | ✅ oui, §67-71, ajouté par le développeur pendant l'implémentation — plus `Docs/moteur/reference.md` et le glossaire | ✅ oui : ignorer `watch.at` fait échouer le test de *Cycle* qui le nomme. Le validateur a trois tests pour `where`+`turns` |
| **2. À une mort, le premier choix doit voir le mort** | ✅ oui, §73-81 | ✅ oui, et bien : 4 tests sur le remettre, 4 sur le lire dessus, **1 nommé** sur le garde-fou qui l'empêche de recouvrir un vivant |
| **3. Le validateur accepte une réaction sans date et sans pièce** | ❌ **non**. La story dit l'inverse en creux — §71 : la forme `where` *« exige une date »* — et sa ligne de tests ne liste que des refus. L'assouplissement n'est écrit que dans le compte rendu | ✅ oui : `expect(kinds(laying({}))).toEqual([])` |

**L'écart 3 ouvre-t-il la porte à une carte absurde ?** Oui, et *Cycle* **est** cette carte — ce n'est pas une hypothèse, c'est ce que j'ai mesuré *(section suivante)*. À noter aussi, et c'est antérieur à cette story : le validateur **n'exige aucune borne imprimée** d'une carte qui écrit `reactsToItsOwn: true`, alors que le glossaire le promet *(« qui l'écrit doit à sa carte une borne imprimée »)*. Une réaction portée par le camp, **sans date**, **avec** `reactsToItsOwn` passerait `check-cards` et irait taper le plafond des réglages à chaque coup. Aucune carte du dépôt ne le fait.

## Les deux questions de conception — pour l'utilisateur

### 1. La phrase du rejeu, et elle a deux formes

Lancé pour de vrai, recopié du terminal :

```
pikeman kills orc on c4
lower spends 1 activation — 0 left
lower's piece on d1 hears killed on c4
lower summons necrosis-1 on c4 — inert this turn
```

**C'est une phrase mal tournée, pas une règle fausse.** Il y a bien une pièce sur d1 — le héros —, et le moteur a raison de partir de sa case : c'est de là qu'une réaction portée par un camp se compte. Mais le héros n'a rien fait, et la phrase le lui attribue. Et il y a une **seconde** forme, que le compte rendu ne signale pas :

```
lower's piece on c4 hears turnBegan on c4
lower summons cycle-1 on c4 — inert this turn
```

Ici c4 est la case que *Cycle* retient du cadavre, et **rien ne s'y tient** : la phrase nomme une pièce qui n'existe pas. Trois façons d'y répondre, du moins cher au plus cher : laisser tel quel ; écrire `lower's necrosis hears killed on c4` *(le nom de la carte est déjà dans l'événement `triggered`… non, il n'y est pas — il faudrait l'y mettre)* ; ou élargir `triggered` d'un champ qui dit si la réaction est posée ou imprimée. Le développeur a choisi la première et demande l'arbitrage.

### 2. *Cycle* ne s'arrête jamais — ce que ça donne, mesuré

J'ai joué la carte et compté. Position : une pièce du camp bas sur c4, un orc d'en face qui la frappe, *Cycle* jouée une fois pour **3 cristaux blancs**.

| Tour | Ce qui se passe | Créatures produites |
|---|---|---|
| 1 | la pièce meurt sur c4 ; au début de mon tour suivant, une créature pousse sur c4 | 1 |
| 2 | l'orc la tue ; au début de mon tour suivant, **une autre** pousse sur c4 | 2 |
| … | identique, tour après tour | … |
| 12 | identique | **12** |

**Ce n'est pas borné.** *Cycle* se nourrit d'elle-même : la créature qu'elle pose est une de tes unités, donc sa mort relance la carte. Un cristal n'est dépensé qu'une fois ; aucune date ne la lâche ; la liste `Match.watching` contient toujours exactement deux lignes *(la carte, et la mémoire du dernier cadavre)*. La seule réponse d'en face est **de ne pas tuer la créature** — ou d'occuper sa case et d'y rester, ce qui immobilise une pièce pour toujours.

Et la créature n'est pas un spore : c'est une pièce de mêlée, `cross:1` et vitesse 1 — elle tient ses quatre voisines et elle marche. Les deux chiffres sont inventés par le développeur *(écart déclaré, point 3 de son compte rendu)*.

**Comparaison avec les deux autres.** *Nécrose*, 2 noir, porte une date — elle tient un passage de main et son tour, puis elle lâche, et j'ai vu `watchOver` arriver. *Vieille souche*, 4 noir, tient tant que la créature choisie vit, et j'ai vu la ligne balayée au tour où elle meurt. *Cycle*, 3 blanc, ne lâche jamais.

**Je ne tranche pas.** Trois leviers, s'il faut en poser un : une date sur la carte *(`turns`, comme *Nécrose*)* ; une limite *« une fois par tour »* ; ou accrocher la réaction à une pièce *(comme *Vieille souche*)*, ce qui donne quelque chose à tuer.

## Ce qui est bien fait

- **Le mécanisme neuf est éprouvé, pas seulement exécuté.** Douze lignes du moteur cassées, douze fois un test nommé qui rougit, et jamais le compilateur. C'est le niveau que la section neuve de `build-test-dev-commands.md` demande.
- **Le développeur a trouvé son propre faux test et l'a réparé avec un cas témoin.** La carte d'essai `blight` est bien construite : rien d'autre que l'ADR-19 n'arrête la chaîne, et la mutation fait échouer **2** tests, exactement comme annoncé.
- **La story a été corrigée pendant l'implémentation**, pas après : les trois décisions, les deux manques trouvés, et trois lignes de tests qu'elle ne demandait pas y sont écrites.
- **La documentation est à jour dans le même lot** : `Docs/moteur/reference.md` §5, §6 et les comptes de §8 *(mesurés, et tenus par un test que j'ai fait rougir exprès)*, sept entrées neuves au glossaire, et les deux lectures qu'il a fallu trancher écrites dans `Docs/classes/druid.md`.
- **Les trois cartes tiennent leurs promesses au terminal.** Le spore de *Nécrose* pousse sur la case du cadavre ; celui de *Vieille souche* pousse à côté de la créature choisie *(c4, voisine de c3)* et non à côté du mort *(g7)*, elle râle une dernière fois à la mort de sa porteuse puis la ligne est balayée ; la créature de *Cycle* pousse sur la case du cadavre au début du tour suivant.

## Ce que je recommande

1. **Réparer `howLongItWatches`** et lui écrire son test : une réaction portée par le camp **sans date** doit dire quelque chose en anglais, pas `undefined`. C'est une carte livrée qui l'imprime *(constat 1)*.
2. **Réécrire le test de `classes.test.ts:651`** : soit il tue un héros ennemi avec *Nécrose* posée et prouve que rien ne pousse, soit son titre cesse de le promettre. Et ajouter le cas témoin qui tient `role: "minion"` *(constat 2)*.
3. **Ajouter le cas témoin de `whose: "friend"` sur *Cycle*** : une mort ennemie, et rien ne pousse *(constat 3)*.
4. **Éprouver la branche `watch.on` du garde-fou** — deux *Vieilles souches* sur deux pièces, chacune réagissant à ce que l'autre a provoqué —, et mettre au moins une des trois cartes réelles dans une chaîne de causes, ce que la story demandait *(constat 4)*.
5. **Trancher les deux questions de conception** ci-dessus : la phrase du rejeu, et la durée de *Cycle*. Les deux sont pour l'utilisateur, pas pour celui qui code.
6. **Déclarer le critère de rejeu** : soit un test l'enregistre et le rejoue avec les trois cartes, soit le compte rendu écrit que le critère n'est tenu qu'à la main *(constat 5)*.
7. **Reprendre les dix lignes de langue** *(constat 8)*, les deux commentaires qui portent une date au lieu d'un renvoi *(constat 9)*, et les quatre chiffres du compte rendu qui ne se reproduisent pas *(constat 10)*.
8. **Écrire l'écart 3 dans la story** — le validateur accepte une réaction sans date et sans pièce —, parce que la story dit aujourd'hui le contraire en creux.
9. **À prévoir, pas dans cette story** : le validateur devrait refuser `reactsToItsOwn` sans borne imprimée, et devrait voir qu'un effet vise une pièce qu'un effet antérieur du même sort a tuée *(constats 11 et 3 de la section des écarts)*.

## Sur le bump de version, et sur l'arbre

`package.json` est à **0.28.0**, et c'est aussi sa valeur au dernier commit : **rien n'a été bumpé, et c'est correct** — `.claude/rules/version-bump.md` veut que le bump soit appliqué *dans* le commit qu'il accompagne, et rien n'est commité.

Deux lots attendent, tous deux `feat(engine)` et tous deux visibles en partie *(une règle de jeu change)*. La règle dit : *« Commits multiples dans une session : appliquer le bump avant chaque commit, l'un après l'autre. »* Donc :

- **deux commits** → **deux** bumps MINOR : `0.28.0` → `0.29.0` *(le lot 3.18)* → `0.30.0` *(le lot 3.15)* ;
- **un seul commit** portant les deux → **un** bump : `0.29.0`.

Deux `feat:` consécutifs ne demandent donc pas deux bumps *par principe* : ils en demandent un **par commit**.

**L'arbre n'a pas bougé.** Chaque ligne cassée l'a été dans le fichier source puis restituée depuis une copie gardée hors du dépôt, et vérifiée deux fois : l'empreinte SHA-256 des 291 fichiers suivis est identique avant et après, et `git status --porcelain` rend exactement les mêmes 44 lignes. Le seul dossier créé est la partie que j'ai jouée dans `matches/`, ignoré par git, et je l'ai retiré. **Rien n'a été stagé, rien n'a été commité.**

---

# Seconde passe — le 2026-10-19

*Passe courte et ciblée. Tout ce qui était bon à la première passe et que rien n'a touché n'est pas refait : le garde-fou de l'ADR-05, les comptes du §8, les trois cartes jouées au terminal, la mesure de la 3.11.*

## Les mesures de cette passe

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(2 fois)* | **1836 tests · 43 fichiers · 0 échec**, les deux fois — exactement les 1836 annoncés |
| `npm run coverage` | **100 %** — 3277 instructions · 2275 branches · 485 fonctions · 2816 lignes |
| `npm run typecheck` · `npm run typecheck:engine` | 0 erreur, les deux |
| `npm run check-cards` | 0 problème, 7 cartes Druide |
| `npm run match` + `npm run replay -- full` | une partie jouée à la main, *Cycle* posée pour 3 cristaux blancs |

## Les deux accidents du développeur

**`packages/engine/src/board/text.ts` est intact.** Comparé octet à octet à `git show HEAD:packages/engine/src/board/text.ts` : **aucune différence**, et `git diff` sur ce fichier est vide. Rien de commité n'a été perdu.

**`packages/engine/src/match/triggers.test.ts` a été relu comme s'il était neuf.** Il porte maintenant **55** tests (53 avant, plus deux neufs), et j'ai cassé chacune des règles que ses titres annoncent pour vérifier que **ce test-là** échoue. Les quinze tests réécrits de mémoire tiennent, et deux d'entre eux tiennent **mieux** qu'avant :

| La règle cassée | Où | Tests qui échouent | Lequel |
|---|---|---|---|
| le cadavre n'est jamais remis sur sa case | `triggers.ts:426` | **5** *(4 à la première passe)* | dont *« READS THE CORPSE »*, qui le nomme |
| le cadavre est remis par-dessus un vivant | `triggers.ts:429` | **1** | *« DOES NOT put the corpse back over whoever has taken its square »* |
| le premier choix est tiré sur le vrai plateau | `triggers.ts:~520` | **5** *(4 avant)* | dont *« READS THE CORPSE »* |
| `watchers()` ne lit plus la seconde source | `triggers.ts:290` | **15** *(12 avant)* | les quinze de la story |
| la case retenue (`watch.at`) est ignorée | `triggers.ts:324` | **1** | le test de *Cycle* qui la nomme |
| une réaction du camp n'agit de nulle part | `triggers.ts:325` | **7** *(6 avant)* | |
| la date ne balaie jamais | `end-of-turn.ts:221` | **4** *(3 avant)* | dont *« WATCHES TWO OF YOUR TURNS »* |
| une réaction dont la pièce est partie est gardée | `end-of-turn.ts:222` | **2** | les deux qui le nomment |
| `import type` redevient `import { type … }` | `cards/effect.ts:18` | **26** | *(le compte rendu dit 26 : exact)* |

**Aucun de ces nombres ne vient du compilateur** : vitest ne vérifie pas les types.

## Les cinq constats de fond, un par un

### 🔴 1 — `hand-over undefined`. **Fermé, et les deux moitiés tiennent.**

Recopié du terminal, partie jouée pour de vrai :

```
lower plays cycle
lower pays white, white, white
lower lays cycle, which watches for killed until the end of hand-over 8
```

Et les quatre formes, rendues ensemble :

```
lower lays necrosis,  which watches for killed    until the end of hand-over 4
lower lays old-stump, which watches for killed    as long as pikeman stands
lower lays cycle,     which watches for turnBegan on c4 until the end of hand-over 3
lower lays cycle,     which watches for killed    for as long as the match lasts
```

La quatrième ligne est celle qu'aucune carte validée ne peut produire, et elle dit quelque chose. **La case retenue est imprimée en plus** *(`on c4`)*, ce que l'ancien rendu taisait.

**La seconde moitié marche aussi** : donné à `problemsWith`, une carte d'essai qui pose une réaction sans date et sans pièce est refusée —

```
{ "card": "forever", "is": "missingKey",
  "says": "a watch hangs from a piece **or** lasts a number of turns: this one says neither" }
```

Les deux moitiés cassées une par une : remettre la date en première lecture fait échouer **1** test *(« events, written out »)* ; rendre au validateur son ancienne condition fait échouer **2** tests, dont *« REFUSES one that says neither a piece nor a date »*.

**Conséquence sur le jeu, et elle est voulue** : *Cycle* porte désormais `turns: 4` — deux de vos tours. La décision est dans la story §75 avec sa date et les mots de l'utilisateur *(« Cycle veille deux de tes tours, et reste à 3 cristaux blancs »)*, et dans `Docs/classes/druid.md` avec le raisonnement de prix. Le document de la classe a été corrigé en même temps : la ligne de la carte dit maintenant *« Pendant deux de tes tours »*. La carte que j'avais mesurée à **une créature par tour pendant douze tours** s'arrête donc.

### 🟠 2 — le faux test du héros. **Fermé, et la ligne non attrapable est honnête.**

Le titre est corrigé : *« lets go at its date: the same kill grows nothing once your next turn has come »*, qui est ce que le test fait.

La règle qu'il prétendait tenir a maintenant son test, dans le moteur : *« does not hear a HERO die, because its first choice says `minion` »* *(`triggers.test.ts`)*, qui tue le héros d'en face par un sort d'essai. **Vérifié** : retirer du moteur la ligne qui filtre sur `minion` *(`cards/target.ts:273`)* fait échouer **11** tests, et celui-là est du nombre.

**Et sa seconde affirmation est vraie.** Il écrit qu'avec les cartes de ce dépôt, aucune mort de héros n'atteint jamais une réaction. Je l'ai vérifié en lisant les cinq fichiers de cartes : **deux cartes seulement tuent** — `precision-shot` et `bolt` —, et toutes deux portent `"role": "minion"` sur leur choix, donc aucune ne peut viser un héros. Un héros abattu par l'autre héros termine la partie avant que les réactions ne soient lues. **Donc `role: "minion"` sur *Nécrose* est une ligne qu'aucun test ne peut attraper aujourd'hui, pas un trou** — et c'est bien ce que le compte rendu dit, sans la maquiller.

### 🟠 3 — `whose: "friend"` de *Cycle*. **Fermé.**

Retirer le mot de `druid.json` fait échouer **1** test, et c'est celui qui le nomme : *« HEARS NOTHING WHEN AN ENEMY DIES — the card says *one of your units* »*. Avant : **0** sur 1828.

### 🟠 4 — la branche `watch.on` du garde-fou. **Fermé, et les deux moitiés sont bien distinctes.**

C'était le défaut précis : les deux mutations tombaient sur les deux mêmes tests. Mesuré de nouveau :

| La mutation | Tests qui échouent |
|---|---|
| `knownAs` ignore la pièce *(toujours `carte@camp`)* | **1** — *« IS TOLD APART FROM ANOTHER OF THE SAME CARD — two pieces, two watchers »* |
| `knownAs` ne reconnaît plus celle que le camp porte | **2** — *« IS RECOGNISED BY THE GUARD »* et *« is ONE watcher for the guard »* |

**Trois tests, aucun recoupement.** La règle *« deux souches sont deux cartes »* est maintenant tenue par un test qui la nomme.

### 🟠 5 — le critère de rejeu. **Fermé, avec une réserve de forme.**

Deux tests neufs dans `packages/cards/classes.test.ts`, et les deux emploient des **cartes réelles** :

- *« NÉCROSE STANDS DOWN in a chain of causes: its own spore springing a snare »* — une carte du jeu dans une chaîne de causes, ce que la story demandait et que seule une carte d'essai faisait ;
- *« replays square for square: the same seed gives the same match, another gives another »* — *Vieille souche* est celle des trois qui tire au sort, et le test compare la position rendue, les événements et les deux nombres du tirage entre deux parties de même graine.

**La réserve** : c'est un test de **reproductibilité du tirage**, pas un aller-retour par `npm run match` puis `npm run replay`. C'est la même preuve que donne `scripts/replay.test.ts` pour la machinerie, et le test le dit. J'ai refait l'aller-retour à la main : la partie où *Cycle* est posée se rejoue à l'identique.

## Les huit mineurs

| # | État | Preuve |
|---|---|---|
| 6 — commentaire trop fort sur le garde-fou | ✅ fermé | il dit maintenant *« the chain runs one wave further »*, ce que j'avais mesuré |
| 7 — la phrase du rejeu nommait une pièce qui n'y est pas | ✅ fermé | `lower reacts from b2 to killed on b3`, et `reference.md` §5 explique que `at` peut ne porter personne |
| 8 — les dix lignes de langue | ⚠️ **ouvert, en partie** | voir ci-dessous |
| 9 — le code portait la date au lieu d'un renvoi | ⚠️ **ouvert, en partie** | voir ci-dessous |
| 10 — les chiffres du compte rendu | ✅ fermé | les trois contestés se reproduisent maintenant : **5**, **5**, **26** |
| 11 — une carte validée qui casse la partie | ✅ fermé | `caught-first.test.ts` déclare la **troisième** porte sur `nothing stands on` et la joue : *« breaks the match, and the validator does not see it coming »* |
| 12 — deux cartes nommées `cycle` | ✅ fermé | la carte d'essai de `triggers.test.ts` a été renommée |
| 13 — les dates du 2026-10-20 | ✅ fermé dans les trois fichiers de la story | mais il en reste une, voir ci-dessous |

## Ce qui reste ouvert — deux mineurs, aucun dans le code

1. **`.claude/rules/parler-clair.md`, entrée *« une pièce entend / une pièce écoute »* : 3 emplois restants.** La story est propre *(0, contre 1 avant)*, mais `HANDOVER-STORY-3.15.md` en garde **1**, et les lignes neuves de `Docs/moteur/reference.md` et `.claude/rules/language.md` en ajoutent **2**. Et l'entrée *« une prise de main »* seule est passée de **2** à **3** emplois dans le compte rendu *(lignes 111, 139, 169)*. En revanche *« le plateau en vigueur »* seul a disparu de la story, et *« sur le tir »* a disparu du glossaire : ces deux-là sont bien fermés.

2. **`packages/cards/classes.test.ts:152` porte la date `2026-10-20`**, qui n'existe pas — les trois fichiers de la story ont été ramenés au 2026-10-19, ce commentaire-là non. *(Deux autres emplois du même code portent une date plutôt qu'un renvoi : `classes.test.ts:795`, dans un **titre** de test, ce qui est défendable. `match.ts:282` renvoie désormais à la story : fermé.)*

**Rien d'autre.** Les deux sont des documents et des commentaires ; aucun ne change ce que le moteur fait. **La review se clôt dès qu'ils sont reprises** — trois phrases à reformuler et une date à corriger.

## Sur l'arbre

Les douze lignes cassées cette passe l'ont été dans le fichier source puis restituées depuis une copie gardée hors du dépôt, et chaque restitution a été comparée octet à octet. L'arbre est vérifié **deux fois** : l'empreinte SHA-256 des 292 fichiers suivis est identique avant et après, et `git status --porcelain` rend exactement les mêmes lignes. Le seul dossier créé est la partie jouée dans `matches/`, ignoré par git, et il est retiré. **Rien n'a été stagé, rien n'a été commité**, et ni la story ni le compte rendu n'ont été touchés.
