# Compte rendu de développement — STORY 2.7 : la fin de partie — l'horloge, et la nulle par inaction

*Rédigé le 2026-09-21, complété le même jour après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-21 : les 10 défauts traités, relecture close

## En une phrase

Deux fins de plus, et une partie finit toujours : `timeout { by }` — le verdict de la pendule, que l'écran ou le serveur envoie et que le moteur enregistre sans compter le temps — et la nulle quand `rules.drawAfterTurnsWithoutAttack` tours pleins ont passé sans qu'aucune unité n'en attaque une autre — le tour de la dernière attaque, qui tue ou n'entame qu'une armure, ne comptant pas.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/match/match.ts` | `TIMEOUT`, `NO_ATTACK` ; `OUTCOMES` en compte cinq ; **`Outcome.winner` facultatif** — une nulle n'a pas de vainqueur ; **`Match.lastAttackTurn`** *(0 = jamais)* et `turnsWithoutAttack(match)`, le compte **lu dessus** : les tours complets écoulés depuis, celui de l'attaque ne comptant pas *(relecture — un seul champ, pas de compteur à remettre à zéro)* |
| `packages/engine/src/match/action.ts` | `timeout { by }` — le mot est celui de la raison, importé de `match.ts` : un fait, un mot |
| `packages/engine/src/match/event.ts` | `timedOut { side }` ; `matchOver.winner` facultatif |
| `packages/engine/src/match/rules.ts` · `rules.test.ts` | `drawAfterTurnsWithoutAttack?`, un ou plus, ou rien ; **+1 test** |
| `packages/engine/src/match/end-of-turn.ts` | `fullTurnCompleted(match)` : à chaque tour plein, lit le compte — et la partie est nulle quand il atteint le réglage — **après** `endOfTurn` |
| `packages/engine/src/match/activation.ts` | Un `attack` accepté — `killed` ou `armorLost` — marque son tour : `lastAttackTurn: match.turn`. Un `move` ne marque rien |
| `packages/engine/src/match/play.ts` | `timeout` : comme `resign`, à tout moment, l'autre camp gagne · `endTurn` : après `endOfTurn`, si le camp qui ouvre reprend la main, `fullTurnCompleted` ; une nulle ne passe pas la main |
| `packages/engine/src/match/turn.ts` | `lastAttackTurn: NO_ATTACK_YET` à la création |
| `packages/engine/src/match/text.ts` | `over — draw by noAttack` — les mêmes mots pour l'en-tête et l'événement, `outcomeWords(outcome: Outcome)` ; le compte dans l'en-tête dès qu'il n'est pas nul : `· 12 turns without an attack` ; `upper ran out of time` |
| `packages/engine/src/match/index.ts` | `TIMEOUT`, `NO_ATTACK`, `TIMED_OUT` exposés |
| `packages/engine/src/match/end-of-turn.test.ts` | **+7 tests** : le tour plein — première moitié continue, seconde finit —, le haut qui ouvre, sans réglage, le compte *(création, tour plein, refus, **déplacement**, coup qui tue, coup qui entame)*, **le tour de l'attaque qui ne compte pas** *(nulle à la fin du tour 4, pas 3)*, **la sanction qui passe avant**, le mat qui passe avant |
| `packages/engine/src/match/play.test.ts` | **+3 tests** : `timeout` à son tour, hors de son tour, pendant la consécration, dans les deux sens ; refusé après la fin et pour un camp inconnu ; la partie d'avant intacte · six actions, vingt et un événements, cinq issues en clair ; `seen()` regarde le compte |
| `packages/engine/src/match/text.test.ts` | **+1 test** : le compte dans l'en-tête ; la phrase de `timedOut`, `over — draw by noAttack` pour l'événement et pour la partie |
| `scripts/board-views.ts` · `board-views.test.ts` | `DEMO_RULES.drawAfterTurnsWithoutAttack: 50` ; `timeout` se lit comme `resign`, le commentaire d'`actionOf` le nomme ; le message des actions inconnues en compte six · **+1 test** : `play upper timeout` |
| `Docs/commandes.md` | Six actions, `timeout` ; la nulle par inaction dans les règles qui se lisent ; 50 parmi les réglages de la commande |
| `Docs/PRD.md` | §4.4 : **plus de points ni de plafond de tours** — la règle des 50 tours, d'office, ACTÉ le 2026-09-21 ; toute partie est chronométrée ; **l'algorithme de la pendule à reprendre de lichess** · §4.6 : la pendule à zéro et la nulle par inaction dans le tableau · §12 : la question du départage rayée, tranchée · §13 : l'horloge, règle actée, implémentation après |
| `planning-artifacts/EPIC-04-application-et-plateau.md` · `EPIC-02-regles-de-partie.md` | L'horloge dans « ce qui n'y est pas » de l'epic 4, avec le renvoi à lichess ; un « test papier » ancien corrigé · l'epic 2 ne dit plus « la limite de tours » mais la pendule et la nulle par inaction |
| `.claude/rules/language.md` | `timeout`, `timedOut`, `noAttack`, `lastAttackTurn` et `turnsWithoutAttack(match)`, `drawAfterTurnsWithoutAttack`, `fullTurnCompleted` ; `Reason` complète ; `winner?` |
| `implementation-artifacts/STORY-2.7-la-fin-de-partie.md` | La story, réécrite après les décisions du 21 ; le tour de l'attaque qui ne compte pas ; la lecture confirmée passée en « tranché » ; ✅ DONE avec la relecture |

**Dans l'arbre de travail sans être de cette story :** rien — la 2.6 est commitée.

## Les mesures que j'annonce

Prises **après la dernière modification**, avec `npx vitest run --reporter=json` pour le compte.

| Commande | Résultat |
|---|---|
| `npm test` | **775 tests, 0 échec**, 24 fichiers — 762 à la clôture de la 2.6, soit **+13** |
| `npm run coverage` | **100 %** — 1095/1095 instructions, 663/663 branches, 191/191 fonctions, 986/986 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |

Répartition des 13 : `end-of-turn.test.ts` +7 · `play.test.ts` +3 · `text.test.ts` +1 · `rules.test.ts` +1 · `board-views.test.ts` +1.

*Avant relecture : 773 tests, 1094/663/190/985.*

## Les 10 défauts de la relecture, et ce que j'en ai fait

| # | Défaut | Ce que j'ai fait |
|---|---|---|
| 1 | Un déplacement qui remettrait le compte à zéro passait inaperçu | Test : après un tour plein, un pas laisse le compte à 1 ; la mutation tombe |
| 2 | La story disait « nulle au tour 62 », le moteur donnait 61 : le tour de l'attaque comptait pour un | **Tranché par la règle elle-même** — *« aucune unité n'en a attaqué une autre »* : un tour avec une attaque n'est pas un tour sans attaque, il ne compte pas ; c'est aussi ce que font les échecs, où le coup de la prise ne compte pas. Le moteur retient **le tour de la dernière attaque** et lit le compte dessus ; plus de compteur à remettre à zéro. Le test dit : attaque au tour 2, nulle à la fin du tour 4 ; la story et le PRD sont d'accord |
| 3 | « Après le mat **et la sanction** » : seul le mat était joué | Un test où le camp qui clôt le tour finit en échec : `heroDied`, pas de nulle |
| 4 | Le test `play` avec `timeout` promis, absent | Écrit : `play upper timeout` — *« upper ran out of time »*, *« over — lower wins by timeout »* |
| 5 | PRD §12 disait encore « critère aux points à définir » | Rayé, tranché |
| 6 | L'epic 2 disait « la limite de tours » | La pendule et la nulle par inaction |
| 7 | La story rangeait dans « à trancher » ce que le PRD disait acté | « Tranché le 2026-09-21 », comme le PRD |
| 8 | `opposite` à côté d'`opposing` ; une constante lue avant sa déclaration | `opposing` de `../board`, et plus rien à déclarer |
| 9 | `outcomeWords` prenait un type plus lâche qu'`Outcome` | `outcomeWords(outcome: Outcome)` |
| 10 | Le commentaire d'`actionOf` ne nommait pas `timeout` | Corrigé |

## Les mutations du critère de fin, rejouées

Chaque ligne : je modifie le moteur, je lance toute la suite, je remets les fichiers à l'identique *(vérifié par `diff`)*.

Rejouées **après la relecture**, sur le compte lu depuis `lastAttackTurn` :

| Mutation | Tests qui tombent |
|---|---|
| Un déplacement marque le tour comme une attaque *(la survivante de la relecture)* | **1** |
| Le tour de l'attaque compté *(`turn - lastAttackTurn` au lieu de `turn - 1 - …`)* | 12, dans 3 fichiers |
| Le compte lu à chaque demi-tour | 4 |
| L'armure entamée ne marque pas le tour · le coup qui tue ne le marque pas | 1 · 2 |
| La nulle lue **avant** le mat et la sanction | 2 |
| `50` écrit dans le moteur | 3 |
| La nulle un tour trop tard *(`>` au lieu de `>=`)* | 3 |
| Un vainqueur donné à la nulle | 3 |
| Le camp dont la pendule tombe déclaré vainqueur | 2, dans 2 fichiers |

Dix mutations, dix tuées.

## Mes écarts par rapport à la story

1. **Les mots de la nulle** : la story écrivait `over — draw: 50 turns without an attack` ; le moteur écrit `over — draw by noAttack`, comme `lower wins by checkmate` — la raison telle quelle, la même phrase pour l'en-tête et pour l'événement. Le compte, lui, est dans l'en-tête tant que la partie dure.
2. **Le compte se lit même sans réglage** — `turnsWithoutAttack(match)` répond toujours, la nulle ne tombe que si `drawAfterTurnsWithoutAttack` est là : l'écran peut afficher le compte dans un mode sans nulle. La story ne le disait pas.
3. **Pas de compteur : le tour de la dernière attaque.** La première version gardait un compteur remis à zéro et incrémenté ; il comptait le tour de l'attaque *(relecture, défaut 2)*. `lastAttackTurn` dit un fait, et le compte s'en déduit.
4. **`timeout` est un seul mot pour l'action et la raison**, comme `heroDied` et `checkmate` pour l'événement et la raison : `action.ts` importe la constante de `match.ts` au lieu d'en déclarer une seconde.
5. **Le §11 du PRD n'est pas rejoué de bout en bout** — dit dans la story : il faut le Clignotement, une carte. L'epic le dira à sa fermeture.

## Ce que j'ai vérifié moi-même, et comment

- `npm run show-board play lower consecrate:white,timeout "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero"` — *« lower ran out of time »*, *« over — upper wins by timeout »*, l'état d'après dit `over`.
- La règle des 50 coups vérifiée sur deux sources avant d'écrire la story — Wikipedia, Chess Programming Wiki : 50 réclamable, 75 d'office depuis 2014, toute prise ou coup de pion remet à zéro.
- `grep` des mots interdits et du « fuite » nu sur la story, `Docs/commandes.md`, `Docs/PRD.md`, l'epic 4, le glossaire : rien, après un « test papier » ancien corrigé dans l'epic 4.

## Ce sur quoi je demande au relecteur d'insister

- **Le moment du compte** est tenu par les deux premiers tests du bloc de la nulle ; le relecteur devrait relire que « le camp qui ouvre reprend la main » est bien la seule condition, et que le tour du haut qui ouvre passe par le même chemin.
- **`turnsWithoutAttack(match)` lit `turn - 1 - lastAttackTurn`** : « turn − 1 » parce que le tour en cours n'est pas complet. À la fin d'un tour plein, `fullTurnCompleted` ajoute un, parce que `turn` n'a pas encore bougé. Deux endroits qui doivent dire la même chose ; la mutation « off by one » tombe sur 12 tests.
- **La nulle sur une partie où le haut ouvre**, testée une fois. Le compte est dans `Match`, pas par camp : c'est voulu, la règle est commune.
- **`Outcome.winner` facultatif** touche tout ce qui lit une issue : `renderMatch`, `renderEvents`, l'écran demain. Je n'ai trouvé que ces deux lecteurs dans le dépôt.
- **La commande ne montre pas la nulle** — cinquante tours en une ligne d'actions ne se tapent pas. Le test du moteur la règle à 2 ; l'affichage n'en a que le réglage.

## Ce qui n'a pas été fait

- **La pendule elle-même et les cadences** — l'écran, puis le serveur ; l'algorithme est à reprendre de lichess, c'est écrit au PRD §4.4 et dans l'epic 4.
- **La répétition de position** — trois fois la même position est une nulle aux échecs ; personne ne l'a demandée.
- **Confirmer l'abandon, l'interdire au premier tour** — l'écran.
- **La partie type du §11 rejouée de bout en bout** — Epic 3.
- **Rien n'est commité.** Aucune demande.
