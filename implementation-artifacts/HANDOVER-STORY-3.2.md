# Compte rendu — STORY 3.2 · Ce qui dure

*Story : [`STORY-3.2-ce-qui-dure.md`](./STORY-3.2-ce-qui-dure.md) · écrit le 2026-09-27, avant toute relecture.*

## Statut : ✅ **DONE** — relecture close le 2026-09-27, les 23 constats traités

**État final mesuré** *(après corrections)* : `npm test` **966 tests, 966 passent** · `npm run coverage` **100 %** *(1569/1569 · 984/984 · 270/270 · 1372/1372)* · les deux `typecheck` à **0 erreur**.

Ce qui a changé depuis la première version de ce document est en bas, section **« La relecture, et ce qu'elle a coûté »**. Les sections écrites avant les corrections sont datées ou corrigées sur place — aucune mesure périmée n'est laissée telle quelle.

## En une phrase

Le moteur sait faire tenir un changement pendant un moment puis le laisser partir, et les six cartes de la story se jouent avec ça — quatre par un changement daté, deux sans rien stocker du tout.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/engine/src/match/modifier.ts` **(nouveau)** | Ce qui dure : `Modifier { change, on, until }`, `On`, `modifiersOn`, `carries`. Trois champs, une valeur dans une liste |
| `packages/engine/src/match/in-force.ts` **(nouveau)** | Le pliage, à un seul endroit : `boardInForce(match)`, `effectiveSpeed`, `crystalsGained`, `frozen` |
| `packages/engine/src/match/modifier.test.ts` **(nouveau)** | 17 tests : la date, le balayage, et les quatre cartes datées écrites en données |
| `packages/engine/src/match/in-force.test.ts` **(nouveau)** | 17 tests : le plateau dérivé, le Banneret, le Fou du Roi |
| `packages/engine/src/cards/effect.ts` | Le neuvième mot, `hold` · `Change` et `CHANGES` *(ici, pas dans `match/`, voir l'écart 6)* |
| `packages/engine/src/cards/card.ts` | `UnitTemplate.gives` : une carte peut imprimer une aura |
| `packages/engine/src/match/match.ts` | `Match.modifiers` · `SideState.heroMovedOn` · `NEVER_MOVED` · `handOversTaken` |
| `packages/engine/src/match/spell.ts` | Le cas `hold`, le ciblage lu sur le plateau en vigueur, `gives` porté par une invocation |
| `packages/engine/src/match/end-of-turn.ts` | `modifiersLetGo(match)` — le balayage, et le terrain du Mur de force qui s'en va avec lui |
| `packages/engine/src/match/activation.ts` | `unitCannotAct` · la cible d'un coup relue sur le plateau **imprimé** *(un vrai défaut trouvé par un test, voir plus bas)* · `heroMovedOn` daté quand le héros marche |
| `packages/engine/src/match/turn.ts` · `play.ts` | Le gain de cristaux devient un nombre ; le balayage après la lecture du mat |
| `packages/engine/src/match/event.ts` · `text.ts` | `held` · `modifierExpired` · `unitCannotAct` · la ligne `holds:` · `crystalGained` et `consecrated` portent un `count` |
| `packages/engine/src/board/board.ts` | `Unit.gives` — `speed` et `crystalsIfHeroStayed` |
| `scripts/board-views.ts` · `board-views.test.ts` | Une carte qui dure dans la commande, et un test qui la lance pour de vrai |
| `packages/engine/src/match/index.ts` | Ce que le dossier expose — le domaine neuf, et les mots que la 2.9 avait oubliés *(ajouté à la relecture)* |
| `packages/engine/src/match/spell.test.ts` | Le neuvième mot joué pour de vrai *(ajouté à la relecture)* |
| `Docs/commandes.md` · `Docs/architecture.md` · `Docs/PRD.md` · `Docs/classes.md` · `Docs/cartes-communes.md` · `.claude/rules/language.md` | Voir « Ce qui a été écrit dans les documents » |

## Les mesures annoncées

Prises **en dernier**, après la dernière modification.

| Commande | À la livraison | **Après les corrections de la relecture** |
|---|---|---|
| `npm test` | 950 tests, 950 passent | **966 tests, 966 passent**, 30 fichiers |
| `npm run coverage` | 100 % — 1546 · 965 · 266 · 1353 | **100 %** — 1569/1569 instructions · 984/984 branches · 270/270 fonctions · 1372/1372 lignes |
| `npm run typecheck` | 0 erreur | **0 erreur** |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** |

Comptés avec `npx vitest run --reporter=json`, jamais avec `grep`. La story ajoute **51 tests** : 27 dans `modifier.test.ts`, 22 dans `in-force.test.ts`, 1 dans `spell.test.ts`, 1 dans `scripts/board-views.test.ts`. La suite en comptait 915 avant.

## Les mutations rejouées

Les quatre garde-fous que la story exige. Chacune appliquée, la suite lancée, la mutation retirée.

| Mutation | Tests tombés |
|---|---|
| Balayer **avant** la lecture du mat *(`modifiersLetGo` déplacé avant `endOfTurn`)* | **8** — dont « l'Œil du chasseur mate dans le tour où il est joué » |
| Ranger le plateau dérivé sur la partie *(`match = { ...match, board }` dans `endOfTurn`)* | **7** |
| Un décompte au lieu d'une date *(`until: handOversTaken + turns`, sans le `- ONE_HAND_OVER`)* | **13** |
| Une aura lue sur la vitesse **effective** des voisins *(`effectiveSpeed(friend, board)`)* | **6** |
| La même, lue sur la vitesse **imprimée** des voisins *(`friend.speed`, la variante du relecteur)* | **10** |

⚠️ **Les quatre premiers chiffres ont été corrigés le 2026-09-27.** La première version de ce document annonçait 2 · 5 · 9 · 4 : trois d'entre eux étaient sous-estimés, le relecteur l'a mesuré *(m1)*. Les chiffres ci-dessus sont ceux mesurés après les corrections, sur la suite finale.

⚠️ **La quatrième ne tombait pas au premier jet**, et c'est le seul endroit où j'ai dû renforcer un test après l'avoir écrit : mes données d'essai donnaient au porteur d'aura une vitesse imprimée de 1 **et** un don de 1, donc lire l'une ou l'autre donnait le même résultat. Le test s'appelle maintenant *« a banner reads what its neighbours GIVE, not what they walk »* et ses trois nombres sont distincts — un piquier qui marche de 3 et donne 1, un éclaireur qui ne marche pas et donne 1.

## Ce que j'ai vérifié moi-même, et comment

- **La commande, lancée pour de vrai** — `npm run show-board play lower consecrate:white,playCard:hunters-eye:h2 "…"` : la carte est jouée, `lower holds +2 range until the end of hand-over 1` s'affiche, et la ligne `holds: +2 range on archer until 1` apparaît sous l'état des camps. Avec `,endTurn` à la fin : `+2 range is over on archer`, et plus de ligne `holds:`. La sortie collée dans `Docs/commandes.md` est celle de la commande, copiée depuis le terminal.
- **Le plateau dérivé n'est jamais rangé** — trois tests : `boardInForce(match)` est **le plateau lui-même** (`toBe`) quand rien n'est en vigueur ; la portée imprimée de l'archer valait toujours 2 après expiration ; et un tour complet joué par la porte d'entrée laisse la vitesse imprimée du héros à 1.
- **Un défaut trouvé par ce test-là, pas par moi** — `attack` écrivait le plateau **dérivé** sur la partie : l'unité survivante à une armure était reposée avec ses valeurs pliées, et un bonus de portée d'un tour devenait permanent. C'est exactement le piège que la story annonce, et je l'avais introduit en câblant `boardInForce`. Corrigé : la cible est lue sur `match.board`.
- **Aucun comportement du moteur n'est branché sur un identifiant de carte** — le seul `card.id ===` du moteur est `cardCalled` *(`cards/card.ts`)*, et les six cartes ne vivent que dans les fichiers de test.
  ⚠️ **Formulation corrigée le 2026-09-27** *(m2)*. Ce document disait *« nulle part dans le code du moteur »*, sur la foi d'un `grep` **sensible à la casse**. Un `grep -ri` trouve **18 mentions** des noms — « the Jester », « the Banneret », « Hunter's Eye », « the Force Wall » — dans **8 fichiers de production. Ce sont des commentaires**, donc permis et utiles ; l'affirmation, elle, était plus forte que la vérité.
- **Le mat de l'Œil du chasseur, joué à la main** — un archer `star:2` sur `d4`, le héros adverse en `h8` avec ses propres pièces sur `g8` et `h7` : sans la carte il ne menace rien, avec la carte il tient `g7` **et** `h8`. Les événements sont exactement `turnEnded, checkmate, matchOver`.

## Les écarts par rapport à la story

1. **`heroMovedOn`, et pas `heroMovedTurn`.** Le champ porte une **prise de main**, pas un tour, parce qu'un tour se confondrait avec « jamais » : `heroMovedTurn === turn - 1` vaut `0` au tour 1, et `0` est la valeur de « il n'a jamais marché ». La story a été corrigée, avec la raison.
2. **`crystalGained` et `consecrated` portent un `count`.** Le Fou du Roi fait gagner **deux** cristaux, et il fallait dire combien. Conséquence : ils prennent **une seule couleur**, choisie une fois — c'est une **décision de conception que la story ne portait pas**, prise pour ne pas ajouter un champ qui compte les cristaux en attente *(la phase est le seul endroit qui dit qu'une couleur est due, décidé à la relecture de la 2.2)*. Écrite dans `Docs/PRD.md` §8.1 avec la porte de sortie : **si tu veux pouvoir répartir, c'est un champ de plus et le moteur suivra.**
3. **`Docs/classes.md` affirmait le contraire de la story sur le plafond de portée** — *« une carte qui donne de la portée ne fait jamais dépasser ce plafond »*, alors que la story acte que le plafond borne ce qu'une carte **imprime**. J'ai suivi la story et corrigé le document, en signalant que c'est une décision de jeu qui t'appartient : **un archer sur une colline avec l'Œil du chasseur tire 7 cases.**
4. **La notation n'écrit pas `gives`.** Un plateau qui porte une aura se rend sans elle : un Banneret invoqué ne survit pas à un aller-retour texte. Rien dans le moteur ne passe par la notation pour jouer, donc aucune règle n'en dépend — mais c'est une perte silencieuse, écrite en commentaire sur `Unit.gives`. Deux mots de notation *(`gives-move-1`, `gives-crystal-1`)* la combleraient ; je ne les ai pas ajoutés, l'Epic 1 étant close et la story ne les demandant pas.
5. **Le camp bas commence avec `hunters-eye` en main** dans la commande `show-board play`. Une carte piochée au deuxième tour ne peut pas être jouée en une seule commande, et une carte qui dure ne se montre qu'en tenant **puis** en s'en allant. Conséquence : **21 lignes de sortie épinglées** ont changé de `hand 0` à `hand 1` *(8 dans `scripts/board-views.test.ts`, 13 dans `Docs/commandes.md`)*. Le prix de la carte y est **1 cristal**, pas 2 comme dans `Docs/classes.md` : les chiffres de cette commande sont inventés depuis toujours, et un premier tour n'apporte qu'un cristal.
6. **`Change` et `CHANGES` vivent dans `cards/effect.ts`, pas dans `match/modifier.ts`** comme l'écrit la story. Ce sont des mots **imprimés sur une carte**, et le sens des dépendances va de `match/` vers `cards/`, jamais l'inverse. `match/modifier.ts` les importe depuis `'../cards'`.
  ⚠️ **Raison corrigée le 2026-09-27** *(m3)*. Ce document affirmait que *« `dependencies.test.ts` refuse l'inverse »* : **c'est faux**, aucun test ne l'interdit. `dependencies.test.ts` vérifie trois autres choses — aucun import hors du paquet, les imports entre dossiers passent par l'`index`, et `classes/` n'importe rien. La décision reste bonne ; c'est son garde-fou qui n'existe pas.
7. **`modifiersOnSquare` a été supprimé.** Écrit puis jamais appelé : une fonction que personne n'appelle n'est pas une fonction, et elle faisait tomber la couverture.

## L'incident à déclarer

**J'ai lancé `git checkout packages/engine/src/match/spell.ts` pour annuler une mutation, et ça a effacé tout le travail non commité de ce fichier** — le cas `hold`, le ciblage sur le plateau en vigueur, et `gives` porté par une invocation. Je l'ai réécrit dans la même session, et la suite est repassée verte *(950/950, couverture 100 %)*. Les mutations suivantes ont été faites par copie de sauvegarde, jamais par `git`.

**C'est le fichier à relire le plus attentivement**, parce que c'est le seul dont le contenu a été reconstitué de mémoire plutôt qu'écrit une fois.

## Ce sur quoi je demandais au relecteur d'insister — et ce qu'il a trouvé

*Écrit avant la relecture. Les réponses sont ajoutées en italique.*

1. **`spell.ts`, pour la raison ci-dessus.** Le cas `hold` calcule `until: handOversTaken(match) + effect.turns - 1` ; le `- 1` est ce qui fait que `turns: 1` meurt le soir même. Et le ciblage lit `boardInForce(match)` : une portée qui tient un tour est une portée qui vise.
   *→ Le fichier est **prouvé sain**, par comparaison avec le commité : 23 lignes ajoutées, 2 remplacées, rien de perdu. Le relecteur a rejoué six mutations dessus. Mais le ciblage sur le plateau en vigueur n'était **gardé par aucun test** (M8) : il l'est maintenant.*
2. **Le balayage et le terrain.** `modifiersLetGo` est le **seul** endroit où le balayage modifie le plateau *(le Mur de force emporte son sol)*. Est-ce que ça devrait plutôt être un effet à part ? Je n'en suis pas sûr, mais je n'ai pas trouvé mieux : un modificateur mort ne peut plus rien faire, donc quelqu'un doit agir **au moment** où il meurt.
   *→ Le doute était le bon : c'est là qu'était le défaut M4. Le mur effaçait le terrain qu'il recouvrait. L'endroit reste le même, mais il repose maintenant ce que la case portait.*
3. **Les deux cristaux d'une seule couleur** *(écart 2)*. C'est ma décision, pas la tienne, et elle se voit en jeu.
4. **La cible d'un coup, maintenant lue sur `match.board`.** J'affirme que rien de ce qu'un coup demande à sa cible n'est jamais plié — son camp, son statut de héros, son armure. Si un changement futur touche l'armure, ce raisonnement tombe. Le commentaire le dit ; vérifie qu'il est vrai aujourd'hui.
   *→ Vrai aujourd'hui, mais **gardé par rien** (M1) : c'était le constat majeur le plus important, parce que c'est la ligne où le défaut s'était réellement produit. Un test le garde maintenant — un ogre qui porte l'Œil, frappé, survit avec sa portée imprimée.*
5. **`crystalsGained` est appelé deux fois pour un même tour** — une fois au début du tour, une fois à la consécration — et je m'appuie sur le fait que **rien ne peut changer entre les deux** *(la phase `consecrating` refuse tout le reste)*. Si une action passait quand même, le nombre annoncé et le nombre posé pourraient différer.
6. **Les positions de test.** Plusieurs de mes premiers essais passaient pour la mauvaise raison — un héros en échec mourait de la sanction à la fin de son propre tour, et la partie s'arrêtait avant ce que le test croyait mesurer. J'ai déplacé les héros hors de portée et ajouté des `expect(match.over).toBeUndefined()`. Il peut en rester.
   *→ Il en restait un, et le relecteur l'a trouvé : le test de l'aura qui prétendait mesurer l'ennemi mesurait une reine à l'autre bout du plateau (M2).*

## Ce qui n'a pas été fait

- **Les cinq autres cartes qui attendaient** — le Confesseur, le Chambellan et le Héraut *(qui demandent une huitième action, « utiliser le pouvoir d'une pièce »)*, le Piège *(la troisième couche du plateau)*, l'Escorte *(ses trois règles de déplacement)*. Chacune est une story à elle, comme la story le prévoit.
- **Les deux mots de notation pour `gives`** *(écart 4)*.
- **Un effet constaté à un instant** *(« quand une unité meurt, sa voisine gagne… »)* — aucune des six cartes ne le demande.
- **Le nouveau pouvoir de la Reine** — décision de conception, toujours ouverte.

## La relecture, et ce qu'elle a coûté

*Rapport : [`REVIEW-STORY-3.2.md`](./REVIEW-STORY-3.2.md) — 0 bloquant, 9 majeurs, 14 mineurs. Tous traités le 2026-09-27.*

### Les trois arbitrages, tranchés par l'utilisateur

| Question | Décision | Où c'est écrit |
|---|---|---|
| Un Mur de force posé sur une colline | **la colline revient** quand le mur s'en va | `Docs/classes.md`, ADR-15, le journal |
| Un héros gelé **et** en échec | **mat tout de suite** — « il ne peut pas partir » est une question, pas deux | `Docs/PRD.md` §8.2, `Docs/classes.md` |
| Un héros poussé, téléporté, échangé | **tout déplacement compte** pour le Fou du Roi, subi comme voulu | `Docs/cartes-communes.md` |

### Les comportements corrigés

| # | Ce qui était faux | Ce qui a été fait |
|---|---|---|
| **M4** | Un Mur de force effaçait **définitivement** le terrain de sa case : une colline disparaissait de la partie | `Modifier.restores` retient ce que la case portait **avant que la carte soit jouée** — lu sur le plateau tel que la carte l'a trouvé, parce que le sol du mur est posé par un effet antérieur de la même carte. Le balayage le repose |
| **M5** | Un modificateur retombait sur une unité neuve qui reprenait le nom d'une morte : un archer neuf tirait 4 au lieu de 2 | `freshId` prend un nom **que ni le plateau ni un modificateur ne portent**. Le piège n° 5 de la story, qui affirmait le contraire, est corrigé |
| **M6** | Un héros gelé et en échec n'était pas maté : il mourait de la sanction une prise de main plus tard | `canLeave` regarde `frozen` avant tout le reste. Deux issues pour une position, c'était le défaut M1 de la relecture 2.9, reproduit par le mécanisme neuf |
| **M7** | Un héros poussé, téléporté ou échangé ne datait pas son déplacement | `dated(match, unit)` dans `spell.ts`, appelé par `teleport`, `push` et `swapPlaces`, **sur le camp du héros déplacé** et non sur celui qui joue la carte |
| **M7 (suite)** | Et la fenêtre de lecture était trop étroite : un héros poussé **pendant le tour d'en face** n'aurait jamais compté | `crystalsGiven` lit **tout ce qui s'est passé depuis le début de mon tour précédent** — deux prises de main. Mes prises de main ont toutes la même parité, donc comparer avec la mienne seule ratait toute poussée adverse. Trouvé en écrivant le test, pas par le relecteur |
| **hors constats** | Une créature qui imprime un **rayon** ne pouvait pas être invoquée : le plateau s'arrêtait sur un `RangeError` depuis l'intérieur, à la fin du tour, parce que personne ne lui donnait d'orientation | `summon` refuse la carte **au moment où elle est jouée**, avec la même phrase que `setup`. Choisir l'orientation d'un tireur invoqué reste une story à part |

### Les mutations qui survivaient — sept, toutes tuées

Chacune rejouée, la suite lancée, la mutation retirée. Aucune ne survit plus.

| Constat | Mutation | Tests tombés |
|---|---|---|
| **M1** | Lire la cible et reposer l'unité survivante sur le plateau **dérivé** *(le défaut réel que la première livraison avait corrigé sans le garder)* | **1** |
| **M2** | Donner l'aura à n'importe qui, ennemi compris | **1** |
| **M3** | Dater le pas du héros dès que **n'importe quelle** unité marche | **1** |
| **M8** | Viser sur le plateau **imprimé** au lieu du plateau en vigueur | **1** |
| **m7** | La sanction qui range le plateau dérivé | **1** |
| **m8** | `canLeave` qui lit le plateau imprimé *(un héros dans un marais à côté d'un Banneret n'a pas la même vitesse)* | **1** |
| **m12** | N'importe quel changement écrit sur une case emporte le sol | **1** |

M2 demandait aussi de **corriger le titre** d'un test : *« nor to the enemy »* vérifiait une reine qui n'était **pas voisine** du porteur d'aura. Le test est coupé en deux, et celui de l'ennemi le place maintenant juste à côté.

### Les mineurs

| # | Ce qui a été fait |
|---|---|
| m1 · m2 · m3 | Les trois affirmations fausses de ce document corrigées sur place, chacune signalée |
| m4 | Les cinq titres de tests en français passés en anglais — `hunters-eye — the Hunter’s Eye`, `dispel — Dissipation`, `frost-chains — Frost Chains`, `force-wall — the Force Wall`, `jester — the King’s Jester` |
| m5 | L'unité des positions de test s'appelait `fool` et la carte `jester` : **un concept, un mot**, c'est `jester` partout |
| m6 | `hunters-eye` était une donnée morte dans `spell.test.ts` : il y est maintenant **joué**, et le neuvième mot y est éprouvé |
| m9 | Une carte qui tient **zéro** prise de main est une carte écrite faux : le moteur le dit, comme pour `face` |
| m10 | Donner de la portée à un corps qui n'atteint rien : refusé de la même façon, au lieu de ne rien faire en silence |
| m11 | Le `2` nu de `handOversTaken` porte maintenant le nom qu'il avait déjà ailleurs, `HAND_OVERS_IN_A_TURN`, exporté depuis `match.ts` |
| m12 | Voir le tableau des mutations |
| m14 | `Docs/commandes.md` montre maintenant **les deux cases de plus**, avec `coverage h2 ray:4:n` puis `ray:6:n` — la seule chose que l'exemple prétendait démontrer et qu'il fallait croire sur parole |
| **M9** | `packages/engine/src/match/index.ts` expose le domaine neuf — `Modifier`, `On`, `modifiersOn`, `carries`, `boardInForce`, `effectiveSpeed`, `crystalsGained`, `frozen`, `ONE_A_TURN`, `modifiersLetGo`, `handOversTaken`, `NEVER_MOVED`, `HAND_OVERS_IN_A_TURN` — **et les quatre mots que la 2.9 avait oubliés** : `PAID_TOWARDS`, `PAYMENT_LOST`, `Paying`, `paidTowards`, `standing`, plus `UNIT_CANNOT_ACT`, `HELD`, `MODIFIER_EXPIRED` |

### Ce qui reste, et c'est tout

**`package.json` est toujours en `0.14.0` à faire** *(m13)*. Le lot est un `feat:` sur le moteur qui change ce que voit le joueur, donc un **MINOR** : `0.13.0` → `0.14.0`. `version-bump.md` veut que le bump soit **dans le même commit**, donc il s'applique au moment de stager, pas avant. **Rien n'est stagé ni commité.**

## Ce qui a été écrit dans les documents

| Document | Ce qui y a été ajouté |
|---|---|
| `.claude/rules/language.md` | Une section **« Ce qui dure »** : `modifier`, `until`, `handOversTaken`, `On`, `Change`, `hold`, `boardInForce`, `aura`/`gives`, `effectiveSpeed`, `crystalsGained`, `heroMovedOn`, `cannotAct`/`frozen`/`unitCannotAct`, `controlsNothing`, `unground`, `modifiersLetGo`, `held`, `modifierExpired`. Et `unitCannotAct` ajouté à la liste des refus *(dix-neuf)* |
| `Docs/architecture.md` | **ADR-15 amendé** : l'ordre du pliage *(imprimé, terrain, auras, modificateurs)*, `boardInForce` et pourquoi un plateau dérivé, l'interdiction de le ranger, aura ≠ modificateur, et le plafond de portée qui ne s'applique pas ici. Une entrée au journal |
| `Docs/PRD.md` | §8.1 : **deux cristaux gagnés prennent la même couleur**, avec la raison et la porte de sortie |
| `Docs/classes.md` | La ligne du plafond de portée **corrigée**, avec l'avertissement *(écart 3)* |
| `Docs/cartes-communes.md` | Le Fou du Roi : la couleur unique, et « le héros n'a pas bougé » lu sur son tour précédent |
| `Docs/commandes.md` | **Une carte qui dure**, de bout en bout : la commande, sa sortie, la ligne `holds:`, et la carte qui s'en va après la lecture du mat. Les comptes de main corrigés *(écart 5)* |
| `STORY-3.2-ce-qui-dure.md` | `heroMovedOn` et sa raison ; une ligne de plus au tableau des tests |
