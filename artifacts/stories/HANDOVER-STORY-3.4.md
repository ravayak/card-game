# Compte rendu — STORY 3.4 · L'Escorte s'écarte quand le héros fuit

*Story : [`STORY-3.4-l-escorte-s-ecarte.md`](./STORY-3.4-l-escorte-s-ecarte.md) · écrit le 2026-09-28, avant toute relecture.*

## Statut : ✅ **DONE** — relecture close le 2026-09-28, les 12 constats traités

**État final mesuré** *(après corrections)* : `npm test` **1028 tests, 1028 passent** · `npm run coverage` **100 %** *(1675/1675 · 1090/1090 · 278/278 · 1461/1461)* · les deux `typecheck` à **0 erreur**.

Ce que la relecture a coûté est en bas, section **« La relecture, et ce qu'elle a coûté »**. Les affirmations fausses de la première version sont corrigées sur place, chacune signalée.

## En une phrase

Un héros **en échec** prend la case de son Escorte voisine et elle prend la sienne — donc le coup qui le visait — et **le moteur ne prononce plus le mat** tant qu'une Escorte est à côté de lui sur une case que l'ennemi ne tient pas.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/engine/src/board/check.ts` | **Le cœur de la story.** `escapesOf` compte la case d'une Escorte voisine **quand le héros est en échec** ; `isCornered` la compte **comme si le coup était déjà arrivé** |
| `packages/engine/src/board/board.ts` | Le mot imprimé : `Unit.letsHeroThrough` |
| `packages/engine/src/board/notation.ts` | Le quatrième mot d'une position : `/lets-hero-through`, lu **et** réécrit |
| `packages/engine/src/board/notation.test.ts` | Les quatre mots, un par un, l'ordre d'écriture, et chacun refusé en double |
| `packages/engine/src/cards/card.ts` | Ce qu'une carte imprime |
| `packages/engine/src/match/spell.ts` | Une invocation porte le mot |
| `packages/engine/src/match/activation.ts` | Le pas du héros échange les places — le même chemin que le pas du Voleur |
| `packages/engine/src/match/activation.test.ts` | 8 tests : le mat qui n'en est pas un, l'échange, son pas gardé, inerte et gelée, hors échec, sans le mot, la boue, « acculé » |
| `scripts/board-views.test.ts` | La sortie de `show-board escapes` épinglée : le `U` de l'Escorte, et son absence quand le mot n'est pas là |
| `Docs/PRD.md` · `Docs/cartes-communes.md` · `Docs/commandes.md` · `.claude/rules/language.md` | Voir « Ce qui a été écrit dans les documents » |

## Les mesures annoncées

Prises **en dernier**, après la dernière modification.

| Commande | À la livraison | **Après les corrections de la relecture** |
|---|---|---|
| `npm test` | 1023 tests, 1023 passent | **1028 tests, 1028 passent**, 30 fichiers |
| `npm run coverage` | 100 % — 1674 · 1088 · 278 · 1460 | **100 %** — 1675/1675 instructions · 1090/1090 branches · 278/278 fonctions · 1461/1461 lignes |
| `npm run typecheck` | 0 erreur | **0 erreur** |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** |

La suite en comptait **1014** après la 3.3 : la story ajoute **14 tests**. Ventilation, mesurée avec `npx vitest run --reporter=json` :

| Fichier | Avant → après |
|---|---|
| `match/activation.test.ts` | 74 → **86** *(+12)* |
| `scripts/board-views.test.ts` | 99 → **101** *(+2)* |
| `board/notation.test.ts` | 82 → **82** *(assertions ajoutées à trois tests existants)* |
| `match/in-force.test.ts` | 30 → **30** *(une assertion de plus)* |

## Les mutations rejouées

Dix, chacune appliquée par copie de sauvegarde *(jamais par `git`)*, la suite lancée, la mutation retirée. **Ces chiffres sont ceux de la suite finale** ; deux de ceux annoncés à la livraison étaient sous-estimés d'une unité *(constat 5)*.

| Mutation | Tests tombés |
|---|---|
| Une Escorte n'ouvre jamais sa case | **9** |
| Elle l'ouvre **hors échec** aussi | **2** |
| N'importe quel ami s'écarte, qu'il imprime le mot ou non | **20** |
| Une Escorte **ennemie** ouvre sa case aussi | **1** |
| Une Escorte **n'importe où sur le plateau** ouvre la sienne | **1** |
| Une case tenue par l'ennemi redevient une sortie | **69** |
| « Acculé » est lu sans supposer le coup | **2** |
| Le héros marche **sur** l'Escorte au lieu d'échanger | **3** |
| L'Escorte dépense son propre pas en s'écartant | **5** |
| Le refus perd son nom *(`outOfReach` au lieu de `squareIsControlled`)* | **1** |

## Ce que j'ai vérifié moi-même, et comment

- **La position du mat, montée à la main et jouée.** Le héros du bas en `h8`, son Escorte en `h7`, l'archer du haut en `a8` qui tire vers l'est : `h8` est en échec, `g8` est tenue par ce même rayon, `g7` par un piquier. Sa seule sortie est `h7`. La partie **ne se termine pas** quand le haut passe la main ; en retirant le seul mot `lets-hero-through` de sa carte, **la même position est mat**. Un mot d'écart, et rien d'autre.
- **La commande, lancée pour de vrai.** `npm run show-board escapes h8 "…"` affiche `U  yes — the hero on h8 may flee here, and a unit is here` sur la case de l'Escorte. La sortie collée dans `Docs/commandes.md` vient du terminal, et un test l'épingle — y compris le fait que le `U` disparaît sans le mot.
- **L'aller-retour de la notation.** `d4:all@lower/cross:1/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero` se relit et se réécrit à l'identique, et la même position écrite dans un autre ordre donne la même ligne.
- **La boue tient toujours.** Un héros en échec sur un marais qu'il ne peut pas payer reste **mat**, Escorte ou non : s'écarter ne dispense pas de payer la sortie de sa case *(story 2.9)*.
  ⚠️ **Corrigé le 2026-09-28** *(constat 1)*. Ce document affirmait *« un test le dit »* : **le test ne mesurait rien**. Il finissait sur la fin de tour du camp **bas**, donc c'était la **sanction** qui tombait, pas le mat — et il passait à l'identique sans marais du tout. Le test réécrit fait passer la main au camp **haut**, obtient bien `checkmate`, et vérifie en plus que **sans le marais la même position n'est pas mat**.

## Les écarts par rapport à la story

1. **Aucun sur les règles.** Les trois points que la story annonçait — en échec seulement, une case que l'ennemi ne tient pas, « acculé » compté comme si le coup était là — sont codés tels quels.
2. **`escapesOf` a été coupée en deux.** Elle appelle maintenant une fonction interne, `escapesWith(hero, board, threatened)`, et `isCornered` l'appelle avec `true` — *« aurait-il où aller si le coup arrivait ? »*. La signature publique n'a pas changé. Sans ça, « acculé » — qui exige que le héros **ne soit pas** en échec — n'aurait jamais pu voir la case de l'Escorte.
3. **Le mot `/lets-hero-through` est entré dans la notation**, comme les trois de la 3.3 et pour la même raison : sans lui, une position portant une Escorte se réécrit en perdant sa règle, et aucun test lisible n'est possible. Le message d'erreur des placements passe de « sept `/` au plus » à « huit », avec sa ligne dans `Docs/commandes.md`.

## Ce sur quoi je demandais au relecteur d'insister — et ce qu'il a trouvé

*Écrit avant la relecture. Les réponses sont ajoutées en italique.*

1. **Le partage entre `escapesOf` et `isCornered`.** Les deux passent par `escapesWith`, avec `threatened` lu dans un cas et supposé vrai dans l'autre. C'est le point où une erreur changerait la condition de victoire sans qu'aucun test existant ne bouge.
   *→ Le partage est juste, et le relecteur a cherché un raisonnement circulaire sans en trouver : l'échec ne lit jamais les cases de fuite, et le pas relit l'échec sur le même plateau. Mais **deux moitiés de la ligne qui choisit les Escortes n'étaient retenues par rien** : « de mon camp » et « à côté de moi » (constats 2 et 3). Sans elles, une Escorte ennemie, ou une Escorte à l'autre bout du plateau, défaisait un mat.*
2. **`trading = friend ?? escort` dans `activation.ts`.** Le pas du Voleur et le pas-derrière-l'Escorte partagent maintenant le même chemin d'écriture *(`swapUnits`)* et le même événement *(`swapped`)*. Vérifie qu'un Voleur qui a **aussi** une Escorte voisine ne fait rien d'inattendu : je n'ai pas écrit ce croisement.
   *→ Joué par le relecteur : un seul échange, rien d'inattendu. En revanche le **nom du refus** n'était retenu par rien (constat 11) — un test le tient maintenant.*
3. **L'Escorte qui s'écarte et `bring`.** Un échange refuse les Escortes emmenées *(`traded` vaut vrai)*. C'était déjà la règle pour le Voleur ; je l'ai étendue sans la tester pour ce cas précis.
4. **« Acculé » avec deux Escortes voisines, ou avec une Escorte sur une case tenue.** Mon test n'en pose qu'une, sur une case libre.
   *→ Joué par le relecteur : le moteur répond juste dans les deux cas. Toujours pas de test — ce sont des positions de plus sur une règle déjà éprouvée, je ne les ai pas ajoutées.*
5. **Le mot sur un héros.** Rien n'empêche une carte d'imprimer `letsHeroThrough` sur un héros. Il s'écarterait alors pour lui-même — probablement sans effet, puisqu'on ne cherche que les **voisins**, mais je ne l'ai pas éprouvé.

## Ce qui n'a pas été fait

- **Revoir l'Escorte au-delà de ça.** Tu as dit qu'elle n'est pas encore bien pensée ; cette story ne fait que ce que tu as demandé.
- **Les croisements du point 4** ci-dessus — joués par le relecteur, justes, mais sans test.
- **Le bump de version** : `0.15.0` → **`0.16.0`**, au moment de stager.
  ⚠️ **Corrigé le 2026-09-28** *(constat 12)*. Ce document annonçait *« `0.14.0` → `0.15.0` pour le lot 3.3 + 3.4 »* : faux, la 3.3 a déjà porté la racine à `0.15.0`. Deux `feat` sur le moteur ne partent pas sous le même numéro.

## La relecture, et ce qu'elle a coûté

*Rapport : [`REVIEW-STORY-3.4.md`](./REVIEW-STORY-3.4.md) — ⚠️ conforme avec réserves : 0 bloquant, 4 majeurs, 8 mineurs. Tous traités le 2026-09-28.*

**La règle était juste ; c'est la preuve qui manquait.** Le relecteur a joué une quinzaine de positions à la main, et le moteur répond correctement partout — y compris dans tous les cas que ce document déclarait ne pas avoir éprouvés.

### Les quatre majeurs

| # | Ce qui n'allait pas | Ce qui a été fait |
|---|---|---|
| **1** | **Le test de la boue ne mesurait pas la boue.** Il finissait sur la fin de tour du camp **bas**, donc c'était la sanction qui tombait — et il passait à l'identique sans marais | Réécrit : la main passe au camp **haut**, on obtient `checkmate`, et **sans le marais la même position n'est pas mat**. Le piège de la story est enfin prouvé |
| **2** | **« C'est une Escorte de mon camp » n'était retenu par aucun test** : une Escorte **ennemie** voisine aurait ouvert sa case comme case de fuite | Un test le tient : la même position avec une Escorte du camp d'en face est mat, et le pas vers sa case est refusé |
| **3** | **« Elle est voisine du héros » non plus** : une Escorte amie **n'importe où** aurait ouvert sa case, et plus aucun héros n'aurait jamais été mat | Un test le tient : l'Escorte sur `a4`, une garde ordinaire sur `h7`, et c'est mat |
| **4** | **L'ADR-11 disait encore** qu'un seul trait de classe change le sens de « case de fuite » | Amendé : **deux** choses le changent, et celle de la 3.4 est la première **conditionnelle** — elle ne vaut qu'en échec. Avec son entrée au journal |

### Les huit mineurs

| # | Ce qui a été fait |
|---|---|
| 5 | Les dix chiffres de mutation rejoués et mesurés *(deux étaient sous-estimés d'une unité)* |
| 6 | Un titre annonçait *« les trois mots imprimés »* et en vérifiait quatre : il ne compte plus |
| 7 | Un titre promettait *« et elle prend le coup à sa place »* sans qu'aucun coup soit tiré. **Le coup est tiré** : l'archer la tue sur `h8`, le héros survit, la partie continue |
| 8 | `Docs/cartes-communes.md` promettait *« le moteur ne prononce plus le mat »* sans réserve. **Deux exceptions écrites** : un héros embourbé qui ne peut pas payer sa sortie, et un héros gelé — et un test de plus pour le gelé |
| 9 | Le commentaire public de `escapesOf` disait encore que seule la **classe** du héros ouvre la case d'un ami. Il dit maintenant les **deux** choses qui l'ouvrent, dont le mot imprimé et sa condition |
| 10 | La commande `escapes` pouvait se lire comme une contradiction — *« ni en échec ni acculé »* sans aucune case de fuite. Elle dit maintenant **« nothing is open to him until he is attacked »**, c'est documenté et épinglé |
| 11 | Le **nom** du refus n'était retenu par rien : un héros en échec qui vise l'Escorte sur une case tenue doit lire `squareIsControlled`, pas `outOfReach`. Un test le tient |
| 12 | Le bump corrigé : `0.15.0` → **`0.16.0`** *(voir plus haut)* |

## Ce qui a été écrit dans les documents

| Document | Ce qui y a été ajouté |
|---|---|
| `Docs/PRD.md` | §4.3 : la case d'une Escorte compte comme une case où aller, **en échec seulement**, et pas si l'ennemi la tient. §4.4 : « acculé » est un fait que le moteur nomme — **le PRD ne promet plus d'affichage**, comme tu l'as demandé |
| `Docs/cartes-communes.md` | L'Escorte : sa colonne « Faiblesse » dit maintenant *« sauf quand il est en échec »*, et une note donne la règle entière avec ses trois conséquences. Sa note d'équilibrage est réécrite : le bunker n'est jamais une cage, mais chaque sortie coûte le corps d'une garde |
| `Docs/commandes.md` | **Une Escorte s'écarte, et ce n'est plus un mat** — la commande, sa sortie entière, et ce que le `U` majuscule veut dire. Le message d'erreur des placements passe à huit `/` |
| `.claude/rules/language.md` | `letsHeroThrough` et `/lets-hero-through`, avec la règle en une ligne et le renvoi à l'événement du Voleur |
| `Docs/architecture.md` | **ADR-11 amendé** *(constat 4)* : deux choses changent ce que « case de fuite » veut dire, et celle-ci est la première **conditionnelle**. Plus son entrée au journal |
