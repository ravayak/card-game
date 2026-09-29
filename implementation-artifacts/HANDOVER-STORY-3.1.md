# Compte rendu de développement — STORY 3.1 : ce qu'une carte vise, et ce qu'elle fait

*Rédigé le 2026-09-23, complété le 2026-09-24 après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-24 : les 13 défauts traités, plus les 3 du second passage ; relecture close

## En une phrase

Le moteur a les mots pour lire une carte : **sept pour viser**, **huit pour agir** — et les neuf cartes du test se jouent **sans une ligne de code écrite pour elles**, du clic proposé au cristal dépensé.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/cards/target.ts` | **Nouveau.** Les mots pour viser — `what`, `whose`, `role`, `from`, `range`, `sight`, `must` — et **`squaresFor(target, aiming)`** : les cases où le joueur a le droit de cliquer. `uncontrolled` se lit sur un plateau **sans celui qui s'apprête à partir** — `aiming.leaving`, que seule une carte qui déplace quelqu'un donne —, comme les cases de fuite (PRD §4.2) |
| `packages/engine/src/cards/effect.ts` | **Nouveau.** Les mots pour agir — `summon`, `ground`, `kill`, `teleport`, `push`, `swapPlaces`, `giveActivation`, `face` — le type `Spell` *(les choix, puis **la liste** des effets)* et `Ground`, le terrain qu'une carte pose. **Que des données** : appliquer change une partie, donc ça vit dans `match/` |
| `packages/engine/src/cards/card.ts` | `Card` gagne `spell?`, et `unit` devient facultatif. **Une carte qui ne dit rien est une créature** : posée sur une case libre de son camp, inerte |
| `packages/engine/src/cards/target.test.ts` | **Nouveau, 19 tests** : chacun des sept mots, chaque condition, le choix qui dépend du précédent, la ligne dégagée *(un mur, un corps, une case qui n'est sur aucune ligne)* |
| `packages/engine/src/match/spell.ts` | **Nouveau.** `playCard` : la carte est-elle en main, les cristaux paient-ils, chaque case est-elle permise — puis l'effet. Et **`crystalsFor`**, le paiement qu'un écran proposera en un clic : les couleurs dont le camp a le plus, pour garder les rares |
| `packages/engine/src/match/spell.test.ts` | **Nouveau, 46 tests** : les six sorts de la story écrits en JSON dans le test, plus le Mur de force, la Tour de guet et une créature ; les paiements ; les refus ; les cartes écrites de travers |
| `packages/engine/src/match/action.ts` | `playCard { by, card, choices, pay }` — septième action. **Le paiement est dans l'action** : c'est le choix du joueur *(tranché le 2026-09-22)* |
| `packages/engine/src/match/event.ts` | Neuf événements de plus, **quatre** refus de plus *(`unitIsInert` est venu avec la relecture)* |
| `packages/engine/src/match/play.ts` | `playCard` passe par `play` comme le reste : camp, phase, puis `spell.ts` répond un refus ou la partie d'après |
| `packages/engine/src/match/match.ts` · `turn.ts` | **`Match.cards`** : les cartes de la partie, **reçues** comme les règles (ADR-02). `newMatch(…, cards)`, et `setup` les passe. Et **`SideState.inert`** *(relecture)* : les unités invoquées ce tour-là, vidées au début du tour suivant |
| `packages/engine/src/match/setup.ts` | Une carte qui n'imprime pas d'unité ne se déploie pas : *« a spell is played from the hand, never deployed »* |
| `packages/engine/src/match/text.ts` · `text.test.ts` | Les neuf phrases et les trois refus ; **+1 test** |
| `packages/engine/src/match/play.test.ts` | Sept actions, trente événements, **dix-huit** refus — en clair |
| `scripts/board-views.ts` · `board-views.test.ts` | `play … playCard:<carte>[:<case>…]` ; la commande **paie pour le joueur** avec `crystalsFor` ; un sort factice, `bolt`, sur le dessus du deck du bas · **+4 tests** |
| `Docs/commandes.md` | La septième action dans le tableau ; une carte jouée de bout en bout, avec sa sortie ; le nouveau message d'erreur |
| `Docs/architecture.md` | **ADR-05 corrigé** : lister les cibles sert à l'écran, **plus à chercher un mat** — l'ancien modèle, abandonné le 2026-09-12. L'exemple de Repousser est réécrit tel que le moteur le lit. Journal du 23 |
| `planning-artifacts/EPIC-03-cartes.md` | Le même contresens corrigé dans l'objectif et « le point difficile » ; **sept stories au lieu de cinq** |
| `.claude/rules/language.md` | Les quinze mots, `Match.cards`, `crystalsFor`, `spell.ts`, les trois refus |
| `implementation-artifacts/STORY-3.1-cibles-et-effets.md` | La story, ✅ DONE avec sa relecture ; sa section « À trancher » remplacée par ce qui a été tranché, daté |

**Dans l'arbre de travail sans appartenir à cette story :** rien.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **890 tests, 0 échec**, 28 fichiers — 811 avant la story, soit **+79** |
| `npm run coverage` | **100 %** — 1412/1412 instructions, 870/870 branches, 230/230 fonctions, 1245/1245 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 79 : `spell.test.ts` +46 *(nouveau)* · `target.test.ts` +19 *(nouveau)* · `no-class-names.test.ts` +6 *(trois fichiers de production de plus, deux règles par fichier)* · `board-views.test.ts` +4 · `documented-errors.test.ts` +2 · `setup.test.ts` +1 · `text.test.ts` +1.

*Avant relecture : 881 tests, 1399/857/228/1235.*

## Les 13 défauts de la relecture, et ce que j'en ai fait

Le verdict était **❌ non conforme**, et il était mérité : j'avais **affiché** « inert this turn » sans l'implémenter, et **coupé une carte en deux** au lieu de corriger le modèle.

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | **La créature invoquée n'était pas inerte.** Le mot n'existait que dans un commentaire, une phrase affichée et un titre de test. Un piquier invoqué marchait le même tour | `SideState.inert` porte les identifiants des unités invoquées ce tour-là, vidé au début du tour suivant ; `move` **et** `attack` répondent le refus **`unitIsInert`**. Un test joue les quatre faits : elle ne marche pas, elle ne frappe pas, **elle contrôle** *(PRD §7.1)*, et elle marche au tour d'après |
| 2 🔴 | **Second souffle ne s'écrivait pas** : `Effect` était un objet unique, la carte imprime *« pivote **et** tire gratuitement »*. Mon test l'avait coupée en deux cartes | **C'est le modèle qui plie, pas la carte** : `Spell.effects` est **une liste**, appliquée dans l'ordre, chaque effet lisant la partie que le précédent a laissée. Second souffle est une seule carte à deux effets, et un test vérifie les **deux** |
| 3 🟠 | `giveActivation` rendait l'activation **au camp**, pas à une unité ; et le nombre 1 était en dur | `{ does: giveActivation, to, count }` : le camp gagne `count` activations, et **l'unité nommée peut agir de nouveau** même si elle avait marché. Le Héraut s'écrit maintenant. Une carte du test en donne **deux**. *Le test d'origine ne regardait qu'une seule unité, donc « libérer toute l'armée » passait inaperçu (second passage)* : il en fait marcher **deux** et vérifie que l'autre reste bloquée |
| 4 🟠 | `DOES` et `BARS` n'étaient tenus par aucun test — les amputer ne faisait tomber personne | `DOES` est écrit en clair dans un test qui échoue si un mot disparaît, et un second test vérifie que **chacun des huit mots est employé par une carte** : plus de mot décoratif. La mutation « cinq mots en moins » tombe |
| 5 🟠 | `BARS_*` dupliquait `BLOCKS_*` mot pour mot | Supprimé. `Ground` emploie les mots du plateau, et le glossaire n'a plus deux jeux de noms pour un fait |
| 6 🟠 | `uncontrolled` retirait **toujours** le héros du plateau, même quand le choix ne le concernait pas | `Aiming.leaving` : la case qu'une unité s'apprête à quitter. `spell.ts` la donne **seulement** pour une carte qui téléporte. Deux tests : sans personne qui part, le plateau tel quel ; avec, le rayon qui se rouvre. Et un test de bout en bout sur le Clignotement |
| 7 🟡 | `Docs/commandes.md` disait encore « `card-1` à `card-6` » et cinq cartes factices | Corrigé aux deux endroits : le deck du bas commence par `bolt`, et il y a six cartes |
| 8 🟡 | Deux tests intitulés « refuses… » prouvaient une **erreur qui casse la partie** | **Un seul renommé au premier passage**, et j'avais écrit « Renommés » au pluriel *(second passage)*. Les deux disent maintenant *« throws on… »*, et leur bloc dit *« the engine throws, it does not refuse »* |
| 9 🟡 | Deux poussées qui aboutissent, rangées sous « une poussée qui n'aboutit nulle part » | Le bloc s'appelle *« a push, and what stops it »* |
| 10 🟡 | La story disait « le type interdit une carte sans unité ni sort » — faux | Corrigé dans la story, avec la raison : une créature peut porter les deux, donc c'est une erreur qui casse la partie, et le validateur de la 3.4 la refusera sur la donnée |
| 11 🟡 | La section « À trancher » de la story gardait quatre questions dont trois étaient tranchées | Remplacée par « Ce qui est tranché », daté, décision par décision |
| 12 🟡 | `FROM_HERO` exporté, documenté, **jamais comparé** | `originOf` le compare, un test écrit `from: 'hero'` et montre qu'il dit la même chose que l'omettre. La mutation tombe |
| 13 🟡 | Deux `import` de suite depuis `'../cards'` | Un seul, trié |

## Le second passage de relecture, et ce qu'il a trouvé

Verdict : ⚠️ conforme avec réserves, **aucun bloquant neuf** — les deux bloquants sont tenus, prouvés par dix modifications du moteur rejouées et tuées. Trois défauts, tous traités :

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 🟠 | **Ce compte rendu n'avait pas été relu.** Six affirmations périmées : « 17 tests » *(19)*, « 39 tests » *(46)*, `Spell` décrit au singulier, `uncontrolled` décrit comme avant sa correction, « dix-sept refus » *(dix-huit)*, la story encore 🔨 EN COURS. **C'est une consigne explicite de `story-workflow.md`, et je ne l'avais pas suivie** | Chaque ligne corrigée ci-dessus, et les mesures reprises après la dernière modification |
| 2 🟠 | `giveActivation` : « libérer toute l'armée » ne faisait tomber aucun test | Le test fait marcher **deux** unités et vérifie que seule celle qu'on nomme est libérée. La modification tombe |
| 3 🟡 | Un seul des deux titres trompeurs renommé | Le second l'est |

**Un risque qu'il a cherché et qui n'existe pas** — une partie laissée à moitié modifiée quand un effet lève au milieu — **n'était prouvé par aucun test**. Il l'est : une carte dont le second effet est écrit de travers lève, et la partie donnée en entrée reste intacte, octet pour octet.

**Et une chose qui n'est pas de la story :** les liens de `node_modules/@card/` pointaient vers une **copie du relecteur** dans un dossier temporaire — son `npm install` les avait réécrits. `npm run typecheck` échouait pour cette raison seule. Un `npm install` les a remis.

## Ce que j'ai décidé seul, et qu'il faut confirmer

1. ~~**Une créature jouée depuis la main arrive sur une case libre de son camp.**~~ **Confirmé par l'utilisateur le 2026-09-23** : *« le joueur doit placer lui-même la créature sur ses deux premières rangées, et s'il n'y a pas de place, il ne peut pas la placer »*. C'est mot pour mot ce que fait le code — le joueur choisit la case, l'écran lui montre les cases libres de son camp, et **camp plein, la carte ne se joue pas** : elle reste en main, aucun cristal n'est dépensé. Un test de plus le dit *(les seize cases prises)*. Le PRD §7.1 ne disait que « inerte », pas **où** ; c'est maintenant décidé.
2. **`Match.cards`** : la partie porte la liste des cartes. Il fallait bien que `play` puisse lire une carte à partir de son identifiant, et `play(match, action)` reste la seule porte — donc la liste voyage dans la partie, comme les règles. Une partie à qui on n'a rien donné refuse toute carte.
3. **Le paiement est dans l'action.** `pay: ['white', 'black']`, le choix du joueur, revérifié par le moteur. `crystalsFor` propose, personne n'est obligé de suivre.

## Mes écarts par rapport à la story

1. **Un mot de plus pour agir, `face`** — annoncé dans la story après relecture : Second souffle fait pivoter un tireur, et aucun des sept ne le disait. Huit mots, donc.
2. **Un mot de moins que prévu : `teleport` ne déplace que le héros.** La story le laissait viser n'importe quelle unité ; aucune de nos vingt-neuf cartes n'en a besoin, et du vocabulaire que rien n'emploie est du vocabulaire qu'on ne teste pas. Retiré.
3. **La case du héros n'est plus mise de côté.** Ma première version excluait la case d'où la portée se compte. La Permutation du Mage *(« échange deux de tes unités »)* ne pouvait alors pas nommer le héros. Ce sont les conditions qui décident : une destination demande `empty`, et la case du héros tombe d'elle-même.
4. **`Card` n'est plus « une unité **ou** un sort »** mais « une unité, un sort, ou les deux » : une créature qui voudrait se poser ailleurs que dans son camp portera son propre sort. Le validateur de la 3.2 refusera celle qui ne dit ni l'un ni l'autre ; ici, le moteur le dit à voix haute.
5. **Le jeu de cases d'un choix n'est pas dans `cards/`** pour ce qui touche à une partie : `cards/` ne connaît que le plateau, `match/spell.ts` applique. C'est ce qui garde `cards/` sans dépendance vers `match/`.

## Les mutations du critère de fin, rejouées

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets le fichier à l'identique *(script, restauration vérifiée par `git status`)*.

**Toutes remesurées le 2026-09-24**, après les corrections des deux relectures : les chiffres d'origine avaient vieilli de deux lignes.

| Mutation | Tests qui tombent |
|---|---|
| Les cases reçues ne sont plus revérifiées | **9** |
| Les cristaux ne sont pas dépensés | 2 |
| `sight` ignoré même quand la carte le demande | 2 |
| Un coût de couleur payé avec n'importe quoi | 1 |
| La carte ne quitte pas la main | 1 |
| `uncontrolled` ignore qui part | 2, dans 2 fichiers |
| `awayFromEnemies` : un seul ennemi suffit, au lieu de tous | 2 |
| Une créature se pose n'importe où, hors de son camp | 2 |
| Le nombre de cases reçues n'est pas compté | 1 |
| La portée d'un choix est ignorée | 9, dans 2 fichiers |
| Jouer une carte coûte une activation | 4 |

Onze mutations, onze tuées.

**Onze de plus, après les corrections de la relecture** — dont les trois qui ont d'abord **survécu**, et qui ont chacune révélé un test manquant :

| Mutation | Tests qui tombent |
|---|---|
| L'unité invoquée n'est pas inerte | 1 |
| Une unité inerte peut marcher · peut attaquer | 1 · 1 |
| L'inertie ne se lève jamais | 1 |
| **Seul le premier effet d'une carte est appliqué** *(a survécu : Second souffle n'était vérifié qu'à moitié)* | 1 |
| `giveActivation` ne libère pas l'unité | 1 |
| **`giveActivation` en donne toujours une, quoi que dise la carte** *(a survécu : aucune carte n'en donnait deux)* | 1 |
| `uncontrolled` ignore qui part | 1 |
| **Une carte qui téléporte ne dit pas qui part** *(a survécu : le Clignotement n'était pas éprouvé sur une case cachée derrière le héros)* | 1 |
| `DOES` amputé de cinq mots | 1 |
| `from: 'hero'` pris pour un numéro de choix | 1 |

**Deux de plus, au second passage :**

| Mutation | Tests qui tombent |
|---|---|
| `giveActivation` libère toute l'armée au lieu de l'unité nommée | 1 |
| Les effets d'une carte appliqués à l'envers *(pour éprouver la partie laissée intacte)* | 1 |

Vingt-quatre mutations en tout, vingt-quatre tuées. *(Le relecteur en a rejoué 43 de son côté au second passage : 40 tuées, 1 indistinguable, 2 survivantes — les deux ci-dessus, maintenant tuées.)*

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board play lower consecrate:white,playCard:bolt:d2 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero d2:orc@upper"` : *« lower plays bolt »*, *« lower pays white »*, *« bolt kills orc on d2 »*, et l'orc a disparu de la position d'après. C'est la sortie documentée, tenue par `board-views.test.ts`.
- **Un vrai défaut trouvé en essayant la commande** : un paiement **vide** passait pour un coût gris — la boucle ne regardait pas s'il restait quelque chose à prendre. Corrigé, et un test le tient.
- **Un second, trouvé par la couverture** : `terrainOf` posait un `as Terrain` qui masquait une forteresse **sans propriétaire**. Le `as` est parti, et le terrain qui barre l'ennemi appartient au camp qui l'a posé.
- `grep` des mots interdits sur la story, ce compte rendu, `Docs/commandes.md` et l'epic : rien.

## Ce sur quoi je demande au relecteur d'insister

- **La règle que j'ai inventée** *(point 1 ci-dessus)* : une créature arrive dans son camp. C'est une décision de jeu prise dans une story de vocabulaire.
- **`uncontrolled` lu sans le héros.** C'est la subtilité du §4.2, et si je me suis trompé, le Clignotement enverra le héros sur une case qui n'est sûre qu'en apparence. Un test le dit ; le relecteur devrait refaire la position à la main.
- **`awayFromEnemies`** : *strictement plus loin de **chaque** unité ennemie*. C'est ma lecture, écrite au PRD §5.1 le 22 pour le trait du Chasseur. Deux ennemis de part et d'autre, et il n'y a aucune case : c'est voulu, ce n'est pas testé sur ce cas-là.
- **Le paiement.** `payment` vérifie deux choses d'affilée — le camp les a-t-il, et couvrent-ils exactement le coût. Les deux boucles sont courtes et je les ai réécrites deux fois ; c'est là que je me suis trompé une première fois.
- **Ce que `checked` fait quand un choix dépend d'un précédent refusé** : il s'arrête au premier refus, et n'évalue pas la suite. Voulu, pas testé pour lui-même.

## Ce qui n'a pas été fait

- **Ce qui dure** — les onze cartes de la famille A : story 3.2.
- **Les pièces qui ont une règle à elles** — le Pavois, la Reine, l'Éclaireur, le Cavalier : story 3.3.
- **Le schéma JSON et son validateur** — 3.4. Ici c'est TypeScript qui tient la forme, sur des cartes écrites à la main dans les tests.
- **Le vocabulaire ne sait pas dire « un tireur »** : une carte qui fait pivoter un corps sans portée est une carte écrite de travers, et le moteur casse la partie au lieu de ne rien faire.
- **Le commit `0f8e76d` porte la version d'avant la relecture.** Les corrections du 24 ne sont pas commitées ; elles feront leur propre commit.
