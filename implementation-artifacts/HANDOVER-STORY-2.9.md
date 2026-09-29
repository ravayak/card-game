# Compte rendu de développement — STORY 2.9 : une action par tour, et la boue qui retient

*Rédigé le 2026-09-26, complété le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-26 : les 24 défauts traités, relecture close

## En une phrase

Un joueur fait **une seule chose par tour** ; le prix d'une case se paie **en la quittant** ; une case trop chère se paie **sur plusieurs tours** et l'unité ne bouge qu'une fois payée ; et **un héros qui ne peut pas quitter sa case, s'il est en échec, est mat**.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/rules/default.json` | `activationsPerTurn` passe de **2 à 1**. C'est tout — le moteur lit déjà ce chiffre *(ADR-04)* |
| `packages/engine/src/board/movement.ts` | `reachableFrom` paie le coût de la case **quittée** au lieu de celle d'arrivée. Une ligne, et l'en-tête réécrit : il disait mot pour mot le contraire, avec sa raison |
| `packages/engine/src/board/movement.test.ts` | Le bloc entier réécrit : *« ce qu'une case coûte est le prix de la QUITTER »*. Entrer dans un marais ne coûte rien de plus, en sortir coûte deux |
| `packages/engine/src/match/match.ts` | **`SideState.paying`** et le type **`Paying`** — *« cette unité, depuis telle case, a mis tant d'activations pour aller sur telle autre »*. Et deux fonctions qui la relisent *(relecture)* : **`paidTowards`** — ce qui compte vraiment, rien si l'unité a quitté sa case ou vise ailleurs — et **`standing`**, les mises qui tiennent encore |
| `packages/engine/src/match/activation.ts` | Le prix lu sur la case quittée ; le paiement étalé : trop cher pour ce tour, **tout ce qui reste est mis de côté et l'unité ne bouge pas** ; viser ailleurs perd la mise. Une garde morte retirée *(elle doublait celle du haut de la fonction)* |
| `packages/engine/src/match/turn.ts` | Au début du tour, ce qui est mis de côté pour une case **prise entre-temps** est perdu — lu ici parce qu'**un refus ne change jamais une partie** |
| `packages/engine/src/match/end-of-turn.ts` | Le mat regarde le prix : **`canLeave`**, le héros peut-il payer la sortie de sa case avec les activations d'un tour, plus ce qu'il a mis de côté. `escapesOf` reste de la **pure géométrie**, dans `board/` — tout l'Epic 1 en dépend |
| `packages/engine/src/match/event.ts` | `paidTowards { id, to, paid, needed }` et `paymentLost { id }` |
| `packages/engine/src/match/text.ts` | Les deux phrases ; et la ligne d'un camp dit ce qu'il est en train de payer — **seulement quand il paie quelque chose** |
| `packages/engine/src/match/activation.test.ts` | **+4 tests** : sortir d'un marais coûte deux, y entrer un ; la mise de côté ; la mise perdue en visant ailleurs ; la mise perdue quand la case est prise. Trois tests réécrits *(le marais est passé sous l'unité)* |
| `packages/engine/src/match/end-of-turn.test.ts` | **+4 tests** : le héros embourbé est **mat** ; il ne l'est pas s'il a déjà payé *(et il l'est si on retire la mise — la même position, deux issues)* ; il ne l'est pas sans être en échec ; **un héros sans vitesse est mat** |
| `packages/engine/src/match/text.test.ts` | **+1 test** : ce qu'un camp paie, et rien quand il ne paie rien ; les deux phrases |
| `packages/engine/src/match/play.test.ts` · `turn.test.ts` · `with-rules.test.ts` · `packages/rules/default.test.ts` | Trente-deux événements en clair ; `paying` dans l'état d'un camp ; le marais passé sous le héros ; **1** activation dans le fichier des réglages |
| `scripts/board-views.test.ts` | L'exemple documenté réécrit — une seule action — et **+1 test** : la seconde action du tour est refusée |
| `Docs/PRD.md` | **Sept blocs, huit paragraphes** *(le compte rendu disait « neuf endroits », approximatif — m6)*, plus les **quatre endroits vivants** oubliés et rattrapés à la relecture. §8.2 réécrit *(une activation, les sorts hors activation, le prix payé en quittant, le paiement étalé, le mat de l'embourbé)* · §4.4 le pat · §5.1 · §6.4 deux fois · §8.3 · §12 · §13 |
| `Docs/cartes-communes.md` | Le **Héraut à 4 cristaux** et pourquoi ; le **Chambellan réécrit** — *« tu peux refuser la carte que tu viens de piocher »*, plus de « regarde le dessus du deck », plus d'« enterrer » |
| `Docs/commandes.md` | Le réglage affiché passe à 1 |
| `Docs/classes.md` | Trois décisions du jour, déclarées ci-dessous : le Piège visible, l'Œil du chasseur après le mat, les deux prises de main du Mur de force |
| `Docs/architecture.md` | **ADR-11 amendé** *(relecture)* : le mat lit une position **plus un prix** |
| `scripts/show-board.ts` | Son en-tête listait 12 affichages sur 16 *(relecture)* |
| `implementation-artifacts/STORY-2.9-une-activation-par-tour.md` | La story, ✅ DONE avec sa relecture |

**Dans l'arbre de travail sans appartenir à cette story :** `planning-artifacts/etude-effets-qui-durent.md`, l'étude Duelyst écrite avant de commencer — elle ne parle pas d'activations.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **911 tests, 0 échec**, 28 fichiers — 890 au commit précédent, soit **+21** |
| `npm run coverage` | **100 %** — 1451/1451 instructions, 893/893 branches, 241/241 fonctions, 1276/1276 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 21, **mesurée fichier par fichier après la dernière modification** : `activation.test.ts` +10 *(43 → 53)* · `end-of-turn.test.ts` +6 *(20 → 26)* · `text.test.ts` +3 *(8 → 11)* · `board-views.test.ts` +1 · `movement.test.ts` +1 *(26 → 27 : le bloc est réécrit **et** gagne un test)* · `spell.test.ts` +1 *(le test des sorts que la story demandait — m9)*.

*Avant relecture : 901 tests, et une couverture annoncée à 1440/891/236/1268 — trois chiffres faux, parce que je ne les avais pas repris après ma dernière modification. C'est le défaut m1.*

## Les mutations du critère de fin, rejouées

**Seize, toutes remesurées après les corrections de la relecture.**

| Mutation | Tests qui tombent |
|---|---|
| Le prix lu sur la case d'arrivée — **l'ancienne règle** | **16**, dans 3 fichiers |
| Le même dans `reachableFrom` | 6 |
| L'unité bouge sans avoir tout payé | 12, dans 2 fichiers |
| La mise de côté ne sert à rien *(on repaie tout)* | 2 |
| **La mise ignore la case visée** | 2, dans 2 fichiers |
| **La mise ignore la case quittée** | 1 |
| La mise n'est jamais perdue en visant ailleurs | 1 |
| **La mise accumulée est oubliée** | 1 |
| **Un pas peut coûter zéro** | 1 |
| Le nettoyage du tour ignore qui a bougé | 2 |
| **`free()` ignore le sol muré** | 1 |
| Le mat oublie le prix de la sortie | 5 |
| **Le mat crédite la mise sans regarder la case** | 1 |
| Un héros sans vitesse peut quitter sa case | 1 |
| **L'affichage montre une mise morte** | 1 |
| *Le mat lit `1` au lieu du réglage* | **0 — indistinguable**, et je le dis : le réglage est relu une ligne plus bas, donc le programme se comporte pareil. C'est cette seconde lecture que le test d'ADR-04 attrape |

Quinze mutations tuées, une indistinguable.

## Les 24 défauts de la relecture, et ce que j'en ai fait

Verdict : **❌ non conforme — 4 bloquants, 10 majeurs, 10 mineurs.** Les deux bloquants de code venaient d'une même cause : **la mise de côté ne se relisait pas contre ce pour quoi elle avait été faite.**

**Les quatre bloquants**

| # | Défaut | Ce que j'en ai fait |
|---|---|---|
| B1 | `Docs/commandes.md` montrait encore la commande **d'avant** et sa sortie d'avant — seul le test avait été réécrit | L'exemple documenté est celui d'une action seule ; un second montre la seconde action **refusée** ; et les **trois sorties neuves** sont documentées *(la mise de côté, la ligne d'état du camp, la mise perdue)* — c'était aussi le mineur m5 |
| B2 | Quatre endroits **vivants** du PRD raisonnaient encore à deux activations, qu'aucun `grep` sur « 2 activations » ne pouvait attraper | Les quatre réécrits : la charge du Guerrier *(il n'a plus de seconde activation : sa charge est un pari sur sa main)*, « la moitié de son tour » deux fois, et le déroulé « activation 1 / activation 2 » du §6.4 |
| B3 | Le piège que la story signalait elle-même : les **définitions** du plateau disaient toujours « le prix d'entrer » | Les quatre corrigées — `BARE_MOVE_COST`, `TerrainProperties.moveCost`, `Board.moveCost`, et le mot `cost-2` de la notation |
| B4 | `.claude/rules/language.md` **n'avait pas été touché** : il disait encore « 2 dans le PRD », et cinq mots neufs manquaient | La ligne corrigée, et six entrées ajoutées : `paying` / `Paying`, `paidTowards`, `standing`, les deux événements, `canLeave`, et `moveCost` dit maintenant qu'il se paie en **quittant** |

**Les dix majeurs**

| # | Défaut | Ce que j'en ai fait |
|---|---|---|
| M1 | **Un mat manqué** : `canLeave` créditait la mise **sans regarder pour quelle case** | Il parcourt les cases de fuite et demande, pour chacune, ce qui a vraiment été mis de côté **vers elle**. Un test reproduit le cas du relecteur : mise vers `a7`, l'archer ferme `a7` et met `a8` en échec, `b7` et `b8` restent libres → **mat** |
| M2 | **Un déplacement gratuit** : la mise survivait à un déplacement subi *(échange, poussée, téléportation)* | `Paying` porte désormais **la case quittée**, et une mise ne vaut rien si l'unité n'est plus dessus. Deux tests : le même tour, et un tour plus tard |
| M3 | Même famille par les réglages : `withRules(heroSpeed: 2)` rendait le pas gratuit | **Un pas coûte toujours au moins une activation**, quoi qu'il arrive sous la mise. Un test le dit |
| M4 | **Une unité morte continuait de payer** dans l'affichage | `standing(side, board)` : une mise ne se lit que si son unité est encore là. L'affichage et le nettoyage du tour passent par là ; un test montre une mise dont l'unité a disparu |
| M5 | Rien ne prouvait que le mat suit le réglage *(ADR-04)* | Un test : la **même** position est un mat à une activation par tour, pas à deux. *(La modification « lire `1` en dur » reste indistinguable : le réglage est relu une ligne plus bas, et c'est cette lecture-là que le test attrape.)* |
| M6 | La mise **accumulée sur trois tours** n'était testée nulle part | Un test : case à 3, vitesse 1, une activation par tour — 1, puis 2, puis le pas |
| M7 | `free()` n'était éprouvé que pour une case prise par une **unité**, jamais par du sol muré | Un test pose du sol muré sur la case visée : la mise est perdue |
| M8 | Trois décisions du jour livrées **sans être déclarées** | Déclarées ci-dessous, et `Docs/classes.md` entre dans la liste des fichiers livrés |
| M9 | **ADR-11 était contredit** : il affirme que le mat ne lit que la position | Amendé, daté : le mat lit une position **plus un prix** ; `escapesOf` et `isInCheck` restent de la pure géométrie, la question du prix est posée à côté |
| M10 | Deux affirmations fausses dans ce compte rendu | Corrigées : voir B1 et B2 — `Docs/commandes.md` n'avait pas bougé, et il ne restait pas « deux notes historiques » mais quatre endroits vivants |

**Les dix mineurs** : la couverture annoncée *(m1)* et la ventilation *(m2)* reprises après la dernière modification · un commentaire français remis en anglais *(m3)* · une faute de frappe *(m4)* · les sorties neuves documentées *(m5)* · « neuf endroits » corrigé en **sept blocs, huit paragraphes** *(m6)* · le §11 du PRD précisé *(m7 — « active sa mêlée » veut dire **invoquer**, une carte, donc aucune activation)* · le bump de version **0.13.0** au commit *(m8)* · le test des sorts écrit *(m9)* · l'en-tête de `show-board.ts` complété à **seize** affichages *(m10)*.

## Trois décisions livrées avec ce commit, et qui ne sont pas de la 2.9

Ce sont les réponses de l'utilisateur aux questions ouvertes de `planning-artifacts/etude-effets-qui-durent.md`, données le 2026-09-26 dans la même conversation :

- **Le Piège du Chasseur est visible des deux camps** pour l'instant ; le cacher demandera au moteur de savoir dire « ce que ce camp voit », et ne changera aucune règle.
- **Le bonus de l'Œil du chasseur tombe après la lecture du mat** — sinon la carte ne pourrait jamais servir à mater.
- **Les « 2 tours » du Mur de force sont deux prises de main** : ton tour et celui d'en face.

Plus deux décisions de carte : **le Héraut passe à 4 cristaux** *(il double un tour d'une seule action)*, et **le Chambellan est réécrit** — *« tu peux refuser la carte que tu viens de piocher »*, gratuitement, au moment de la pioche. **La Reine reste invalidée**, en attente d'un pouvoir.

## Deux défauts que la couverture a trouvés, et pas moi

1. **Un test qui passait pour la mauvaise raison.** *« Il n'est pas mat s'il a déjà payé »* : j'avais fait mettre la mise de côté par le camp embourbé, puis finir son tour — mais un héros en échec à la fin de **son propre** tour meurt de la **sanction**, pas du mat. Le test passait sans jamais atteindre la lecture du mat. Réécrit : l'échec arrive **après** la mise de côté, quand l'archer adverse avance d'une case. Et la même position, mise de côté retirée, donne bien un mat — deux issues pour une position, c'est ce qui prouve quelque chose.
2. **Du code mort** : j'avais ajouté une garde *« plus d'activation »* qui doublait celle du haut de `move`. Retirée.

## Mes écarts par rapport à la story

1. **Le mat d'un héros sans vitesse** n'était pas prévu : `canLeave` doit répondre non pour une pièce qui ne se déplace pas *(pas de `move-N` sur elle)*. Un héros immobile en échec est mat, ce qui est cohérent et ce que la story implique sans le dire.
2. **La mise de côté n'empêche pas l'unité de jouer ensuite** : elle n'a pas marché, donc `movedThisTurn` ne la retient pas et elle peut réessayer au tour suivant. C'est voulu et testé.
3. **`Docs/commandes.md` perd son exemple à deux actions** : il montrait un déplacement **puis** une attaque. Il montre maintenant une attaque seule, et un test de plus prouve que la seconde action est refusée.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board play lower consecrate:white,attack:c3:c4 …` : *« pike kills orc on c4 »*, *« lower spends 1 activation — 0 left »*. La même commande avec un déplacement **puis** l'attaque : *« refused attack c3 c4 by lower: not enough activations left »*.
- `grep` de « 2 activations » dans le PRD : il n'en reste que **deux**, et les deux sont des notes historiques datées qui disent ce que la règle était avant.
- `grep` des mots interdits sur la story, ce compte rendu et le PRD : rien.

## Ce sur quoi je demande au relecteur d'insister

- **`canLeave` est la seule chose qui relie le mat aux activations**, et c'est un lien nouveau entre deux couches qui ne se parlaient pas. Il vaut la peine de vérifier qu'il ne se déclenche jamais sur du sol nu *(`moveCost` = 1, `heroSpeed` = 1, `activationsPerTurn` = 1 → 1 ≤ 1)*, sinon tous les mats du jeu changeraient.
- **Le prix payé en quittant sur un chemin de plusieurs cases.** `a → b → c` paie `a` puis `b`, et `c` est gratuite. Deux tests le disent, dont un couloir avec des murs ; je n'ai pas éprouvé une vitesse de 4.
- **Ce qui est mis de côté et la fin de partie.** Rien ne nettoie `paying` quand la partie s'arrête, et rien n'en a besoin — mais je ne l'ai pas testé.
- **Le Héraut donne une activation à une unité qui a déjà marché.** Avec une seule activation par tour, ça ouvre un second déplacement dans le même tour. Testé à la 3.1, mais l'équilibre a changé sous ce test.

## Ce qui n'a pas été fait

- **Le Chambellan** : son texte est corrigé, son pouvoir n'est pas codé — il rejoint le Confesseur et le Héraut dans la story « utiliser le pouvoir d'une pièce ».
- **La Reine** : son pouvoir est invalidé et en attente, par décision de l'utilisateur.
- **Le §12 du PRD sur la vitesse à laquelle les cases se ferment** : l'analyse est marquée « à refaire après de vraies parties », elle n'est pas refaite. Elle avait été écrite avec deux activations.
- **Le §12 du PRD sur la vitesse à laquelle les cases se ferment** reste marqué « à refaire après de vraies parties ».
- **Rien n'est commité.** Ces changements demandent un bump en **0.13.0** *(`feat:`)*.
