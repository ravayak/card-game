# Compte rendu de développement — STORY 3.1 : ce qu'une carte vise, et ce qu'elle fait

*Rédigé le 2026-09-23.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : 🔨 **EN COURS** — en attente de relecture

## En une phrase

Le moteur a les mots pour lire une carte : **sept pour viser**, **huit pour agir** — et les neuf cartes du test se jouent **sans une ligne de code écrite pour elles**, du clic proposé au cristal dépensé.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/cards/target.ts` | **Nouveau.** Les mots pour viser — `what`, `whose`, `role`, `from`, `range`, `sight`, `must` — et **`squaresFor(target, aiming)`** : les cases où le joueur a le droit de cliquer. `uncontrolled` se lit sur un plateau **sans le héros du camp**, comme les cases de fuite (PRD §4.2) : il est sur le départ, il ne se cache pas derrière lui-même |
| `packages/engine/src/cards/effect.ts` | **Nouveau.** Les mots pour agir — `summon`, `ground`, `kill`, `teleport`, `push`, `swapPlaces`, `giveActivation`, `face` — le type `Spell` *(les choix, puis l'effet)* et `Ground`, le terrain qu'une carte pose. **Que des données** : appliquer change une partie, donc ça vit dans `match/` |
| `packages/engine/src/cards/card.ts` | `Card` gagne `spell?`, et `unit` devient facultatif. **Une carte qui ne dit rien est une créature** : posée sur une case libre de son camp, inerte |
| `packages/engine/src/cards/target.test.ts` | **Nouveau, 17 tests** : chacun des sept mots, chaque condition, le choix qui dépend du précédent, la ligne dégagée *(un mur, un corps, une case qui n'est sur aucune ligne)* |
| `packages/engine/src/match/spell.ts` | **Nouveau.** `playCard` : la carte est-elle en main, les cristaux paient-ils, chaque case est-elle permise — puis l'effet. Et **`crystalsFor`**, le paiement qu'un écran proposera en un clic : les couleurs dont le camp a le plus, pour garder les rares |
| `packages/engine/src/match/spell.test.ts` | **Nouveau, 39 tests** : les six sorts de la story écrits en JSON dans le test, plus le Mur de force, la Tour de guet et une créature ; les paiements ; les refus ; les cartes écrites de travers |
| `packages/engine/src/match/action.ts` | `playCard { by, card, choices, pay }` — septième action. **Le paiement est dans l'action** : c'est le choix du joueur *(tranché le 2026-09-22)* |
| `packages/engine/src/match/event.ts` | Neuf événements de plus, trois refus de plus |
| `packages/engine/src/match/play.ts` | `playCard` passe par `play` comme le reste : camp, phase, puis `spell.ts` répond un refus ou la partie d'après |
| `packages/engine/src/match/match.ts` · `turn.ts` | **`Match.cards`** : les cartes de la partie, **reçues** comme les règles (ADR-02). `newMatch(…, cards)`, et `setup` les passe |
| `packages/engine/src/match/setup.ts` | Une carte qui n'imprime pas d'unité ne se déploie pas : *« a spell is played from the hand, never deployed »* |
| `packages/engine/src/match/text.ts` · `text.test.ts` | Les neuf phrases et les trois refus ; **+1 test** |
| `packages/engine/src/match/play.test.ts` | Sept actions, trente événements, dix-sept refus — en clair |
| `scripts/board-views.ts` · `board-views.test.ts` | `play … playCard:<carte>[:<case>…]` ; la commande **paie pour le joueur** avec `crystalsFor` ; un sort factice, `bolt`, sur le dessus du deck du bas · **+4 tests** |
| `Docs/commandes.md` | La septième action dans le tableau ; une carte jouée de bout en bout, avec sa sortie ; le nouveau message d'erreur |
| `Docs/architecture.md` | **ADR-05 corrigé** : lister les cibles sert à l'écran, **plus à chercher un mat** — l'ancien modèle, abandonné le 2026-09-12. L'exemple de Repousser est réécrit tel que le moteur le lit. Journal du 23 |
| `planning-artifacts/EPIC-03-cartes.md` | Le même contresens corrigé dans l'objectif et « le point difficile » ; **sept stories au lieu de cinq** |
| `.claude/rules/language.md` | Les quinze mots, `Match.cards`, `crystalsFor`, `spell.ts`, les trois refus |
| `implementation-artifacts/STORY-3.1-cibles-et-effets.md` | La story, 🔨 EN COURS |

**Dans l'arbre de travail sans appartenir à cette story :** rien.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **881 tests, 0 échec**, 28 fichiers — 811 au commit précédent, soit **+70** |
| `npm run coverage` | **100 %** — 1399/1399 instructions, 857/857 branches, 228/228 fonctions, 1235/1235 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 70, par différence avec la même commande sur le commit précédent : `spell.test.ts` +39 *(nouveau)* · `target.test.ts` +17 *(nouveau)* · `no-class-names.test.ts` +6 *(trois fichiers de production de plus, deux règles par fichier)* · `board-views.test.ts` +4 · `documented-errors.test.ts` +2 · `setup.test.ts` +1 · `text.test.ts` +1.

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

| Mutation | Tests qui tombent |
|---|---|
| Les cases reçues ne sont plus revérifiées | **7** |
| Les cristaux ne sont pas dépensés | 2 |
| `sight` ignoré même quand la carte le demande | 2 |
| Un coût de couleur payé avec n'importe quoi | 1 |
| La carte ne quitte pas la main | 1 |
| `uncontrolled` lu avec le héros encore sur le plateau | 1 |
| `awayFromEnemies` : un seul ennemi suffit, au lieu de tous | 2 |
| Une créature se pose n'importe où, hors de son camp | 1 |
| Le nombre de cases reçues n'est pas compté | 1 |
| La portée d'un choix est ignorée | 8, dans 2 fichiers |
| Jouer une carte coûte une activation | 2 |

Onze mutations, onze tuées.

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
- **Le vocabulaire ne sait pas dire « un tireur »** : une carte qui fait pivoter un corps sans portée est une carte écrite de travers, et le moteur lève une erreur au lieu de ne rien faire.
- **Rien n'est commité.** Aucune demande.
