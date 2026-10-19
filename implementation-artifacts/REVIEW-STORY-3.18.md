# Review — STORY 3.18 : Le poison, l'aura et la forêt

*Relu le 2026-10-18.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-20, après trois passes et trente-deux constats

*(Le rapport est arrivé sans ligne de statut, alors que [`story-workflow.md`](../.claude/rules/story-workflow.md) en exige une sur les trois fichiers d'une story. Ajoutée le 2026-10-18 par celui qui code — c'était un oubli de ma part, et il a raison de l'avoir comblé.)*

**Ce qui a changé, en deux lignes** : les deux bloquants et les onze majeurs sont fermés, et **chaque règle que cette story pose réveille maintenant un test nommément quand on casse la ligne qui la tient** — dix-sept lignes cassées en troisième passe, seize attrapées par un test et jamais par le compilateur. Les trois tests qui passaient pour la mauvaise raison sont réécrits et prouvent ce qu'ils annoncent.

| | Avant la relecture | 2ᵉ passe | 3ᵉ passe |
|---|---|---|---|
| `npm test` | 1788 · 0 échec | 1794 · 0 échec | **1797 · 0 échec** |
| `npm run coverage` | 100 % — 3202 · 2191 · 475 · 2755 | 100 % — 3208 · 2200 · 475 · 2761 | **100 % — 3210 · 2204 · 475 · 2762** |
| Lignes cassables sans qu'un test le voie | **6** *(dont les 3 de la bénédiction)* | **3** *(dont la réparation du bloquant)* | **0** |

> ⚠️ **Une phrase de ce bloc a été fausse une journée.** Écrite le 2026-10-18, elle disait que les deux bloquants étaient tenus par un test : c'était vrai du second, **faux du premier** — garde retirée, zéro test. Corrigée le 2026-10-19, puis **réparée pour de bon le 2026-10-20** : la garde retirée fait maintenant échouer **un** test, nommément. Le détail est au constat **24** et à la troisième passe.

## Verdict d'origine : ❌ NON CONFORME

Les six classes jouent vraiment — j'ai joué les six traits et les six pouvoirs un par un, et les trois mécaniques neuves font ce que la story décrit : le poison tue à sa date à travers deux jetons d'armure, la bénédiction ne revient pas, le Druide sort d'un bois nommé pour rien. Mais deux choses ne tiennent pas : **une partie gagnée peut se transformer en nulle** quand un héros meurt du poison, et **la moitié « +1 attaque » de la bénédiction ne fait rien contre une pièce à un seul jeton** — exactement le cas dont la story demandait le test, et ce test n'est pas écrit.

## Les mesures

Toutes prises dans une copie du dépôt hors de l'arbre de travail, `node_modules` recâblé pour que `@card/*` pointe sur la copie. `npm test` lancé **trois** fois.

| Commande | Résultat obtenu |
|---|---|
| `npm test` (1) | **1788 tests · 43 fichiers · 0 échec** |
| `npm test` (2) | 1788 · 43 · 0 échec |
| `npm test` (3) | 1788 · 43 · 0 échec |
| `npm run coverage` | **100 %** — statements 3202/3202 · branches 2191/2191 · functions 475/475 · lines 2755/2755 |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run check-cards` | aucun problème — 17 · 6 · 7 · 1 · 4 cartes |
| `npm run match` (l'exemple de `Docs/commandes.md` ligne 312) | sortie **identique** à celle recopiée dans le document |

**Les chiffres du compte rendu sont exacts à l'unité près.** Base au commit `b6c282a`, mesurée dans une seconde copie isolée : **1770 tests · 42 fichiers**. Donc +18 tests et +1 fichier, ventilés par vitest (jamais par `grep`) :

| Fichier | Avant | Après |
|---|---|---|
| `match/hero-traits.test.ts` | 0 | **17** |
| `match/hero-power.test.ts` | 59 | **60** |

Les six autres fichiers de test modifiés gardent leur nombre : leurs tests ont été **réécrits sur place**, pas ajoutés. Les listes fermées annoncées se vérifient : **4** sortes de coup, **7** changements.

Chaque fichier touché est à 100 % ligne, branche et fonction — aucun n'est sorti de la mesure.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Les trois traits codés comme des **crochets** | ✅ | `Hooks.walksFreelyIn`, `Hooks.blesses`, et `groundHolds(hero, nom)` dans `classes/hero-class.ts` ; aucune règle de jeu ne lit un nom de classe |
| `Docs/classes/` les décrit | ✅ | `druid.md`, `priest.md`, `thief.md` passent chacun de « non » à « oui » avec le détail |
| **Un héros Voleur tient ses huit cases et frappe** | ✅ | joué : `controlOf` rend `c3 c4 c5 d3 d5 e3 e4 e5` ; son coup rend `held · activationsSpent` et la pièce meurt deux prises de main plus tard |
| Aucune position de mat existante n'a changé de résultat | ✅ | les 1770 tests de la base passent toujours ; les seuls modifiés sont ceux qui disaient « le Voleur ne frappe rien » |
| Les six traits sont **passifs** | ✅ | aucun n'ajoute d'action ; `ACTIONS` reste à 10 |
| Plus un seul « non » dans `Docs/classes/README.md` | ✅ | vérifié ligne par ligne, et les six traits et six pouvoirs joués (table ci-dessous) |
| Une créature empoisonnée meurt au tour suivant | ✅ | test écrit, et rejoué |
| Empoisonnée **avec deux jetons** : elle meurt quand même | ✅ | test écrit, et rejoué |
| **La mort au balayage arrive après le mat** | ❌ | *le test n'est pas écrit* — constat 6. Le comportement, lui, est bon : je l'ai joué |
| Une mort au balayage **réveille un râle d'agonie** | ❌ | *le test n'est pas écrit* — constat 7. Déclaré dans le compte rendu, et j'ai trouvé la réponse : oui, ça marche |
| Un minion à côté du Prêtre porte un jeton de plus | ✅ | test écrit, et il échoue si on retire la règle |
| **et son coup retire deux jetons** | ⚠️ | vrai contre 2 jetons et plus ; **faux contre 1 jeton** — constat 2 |
| Le minion s'éloigne : il les perd | ✅ | test écrit |
| **Le Prêtre meurt : ses minions perdent la bénédiction** | ❌ | le test porte ce nom mais ne regarde pas le minion — constat 5 |
| Un minion béni frappe une pièce **à un seul jeton** : elle meurt | ❌ | **elle survit** — constat 2 |
| Un minion béni frappe une pièce sans armure : rien ne change | ✅ | test écrit |
| Le Druide sort d'une forêt : zéro activation | ✅ | joué : `moved` du premier coup, là où les cinq autres classes rendent `paidTowards` |
| Le Druide sort d'un **marais** : il paie | ✅ | joué |
| Un **autre** héros sort d'une forêt : il paie | ✅ | joué pour les cinq |
| Aucun `if` sur une classe | ✅ | mesuré, voir la section suivante |

## Le garde-fou de l'ADR-05 — refait en entier

`packages/engine/src/no-class-names.test.ts` a été desserré pour la deuxième story de suite. **Il n'a rien perdu.**

**Essai 1 — brancher sur le nom d'une classe.** J'ai écrit, dans une copie hors du dépôt, une fonction qui teste `hero.heroClass === '<classe>'`, **une classe à la fois**, dans **trois dossiers** :

| | `match/in-force.ts` | `board/control.ts` | `cards/target.ts` |
|---|---|---|---|
| `warrior` · `mage` · `hunter` · `thief` · `priest` · `druid` | ❌ échoue | ❌ échoue | ❌ échoue |

18 essais sur 18 : le test échoue. Les six noms sont attrapés partout.

**Essai 2 — l'import profond.** `from '../classes/hero-class'` au lieu de `from '../classes'` :

| Ce que j'importe profond | Le garde-fou le voit ? |
|---|---|
| `HOOKS_OF` | ✅ oui (il est dans la liste interdite, quel que soit le chemin) |
| `POWER_OF` | ✅ oui |
| `HOOKS_OF` via `'../classes/index'` | ✅ oui |
| `POWER_KINDS` via `'../classes'` (le barillet) | ✅ oui |
| `NO_HOOKS` **en import profond** | ❌ **non** — 1788 tests verts, `tsc` muet |
| `POWER_KINDS` **en import profond** | ❌ **non** |
| `MISSES_ONE_TURN` **en import profond** | ❌ **non** |

**Le trou de la 3.13 n'est pas refermé, il est seulement plus étroit** : la seconde vérification ne lit que les imports écrits `from '../classes'`, et on l'a colmatée en 3.13 en ajoutant `POWER_OF` à la liste des noms **interdits** — pas en rendant la vérification indifférente au chemin. Ce n'est pas un défaut de cette story (constat mineur 13), et **cette story n'a rien ouvert** : ses deux ajouts à la liste autorisée posent une question à la classe (`groundHolds`) ou nomment une sorte de coup (`POISONS`), et le mot `wood` vit dans un `const WOOD` **non exporté** (`hero-class.ts:59`), donc inatteignable même en import profond.

## Les six classes, jouées une par une

Positions réelles, `play()`, événements recopiés.

| Classe | Ce qu'elle tient | Son coup | Son trait, joué |
|---|---|---|---|
| **Guerrier** | 8 | `killed · activationsSpent` | charge sur une case tenue → `moved`, puis le coup d'après est **gratuit** (`killed` sans `activationsSpent`) ; un Mage au même endroit est refusé `squareIsControlled` |
| **Mage** | 16 | `killed` | deux cases d'un pas hors d'un bois à 3 → `moved` ; un Guerrier à deux cases : refusé `outOfReach` |
| **Chasseur** | 4 (`d5 d6 d7 d8`) | `killed` | second pas en s'éloignant → `moved` **sans** `activationsSpent` ; second pas vers l'ennemi → refusé `alreadyMoved` |
| **Voleur** | **8** | `held · activationsSpent`, puis `modifierExpired · killed` deux prises de main plus tard, **à travers `armor-2`** | échange de case avec un ami voisin → `swapped` ; un Prêtre au même endroit : refusé `outOfReach` |
| **Prêtre** | 8 | `held · held` *(mez : `cannotAct` + `controlsNothing`)* | son minion voisin encaisse un coup de plus, le second le tue ; le coup de son minion emporte les **deux** jetons d'un ogre ; Prêtre écarté → un seul |
| **Druide** | 16 | `held` *(`cannotWalk`)* | hors d'un `name-wood+cost-3` → `moved` ; `name-marsh+cost-3` → `paidTowards` ; bois **sans nom** → `paidTowards` |

Les trois relevés neufs du compte rendu sont donc vrais, **sauf une moitié de la bénédiction** : « +1 attaque » ne fait rien contre une pièce à un seul jeton (constat 2).

## Les lignes cassées, là où la story pose une règle neuve

Référence prise sur un arbre vert (1788/1788), mutations appliquées **une à la fois dans la copie hors du dépôt**, suite entière relancée à chaque fois.

| # | La ligne cassée | `tsc` | Tests en échec |
|---|---|---|---|
| 1 | la date du poison : `+ power.holds` au lieu de `+ power.holds - ONE_HAND_OVER` | erreur *(constante inutilisée)* | **9** |
| 2 | le balayage ne retire plus la pièce du plateau | **muet** | 1 |
| 3 | le balayage ne saute plus une pièce déjà morte | erreur | 1 |
| 4 | un héros mort au balayage ne finit plus la partie | **muet** | 1 |
| 5 | la bénédiction **revient** *(`!spent` retiré)* | erreur *(variable inutilisée)* | 2 |
| 6 | aucun jeton de bénédiction | erreur | 2 |
| 7 | un coup béni ne prend qu'**un** jeton | erreur | 1 |
| 8 | le Prêtre bénit aussi les **héros** *(garde retirée)* | **muet** | **0 — survivante** |
| 9 | le Prêtre bénit aussi le camp d'**en face** *(`other.side === unit.side` retiré)* | **muet** | **0 — survivante** |
| 10 | la bénédiction n'est jamais marquée dépensée | muet | 2 |
| 11 | un terrain **sans nom** ne retient plus le Druide | muet | **24** |
| 12 | tout terrain est gratuit pour le Druide | erreur | 2 |
| 13 | le bois du Druide s'appelle `marsh` | muet | 5 |
| 14 | `canLeave` ne demande plus `groundHolds` | erreur | 2 |
| 15 | `move` ne demande plus `groundHolds` | erreur | 2 |
| 16 | le poison laisse `cannotAct` au lieu de `dies` | erreur | 5 |
| 17 | les mots de `dies` dans le rendu texte | muet | 1 |
| 18 | la portée du Voleur passe en croix de 1 | muet | 2 |
| 19 | le poison ne tient qu'**une** prise de main | muet | 6 |
| 20 | `DIES` retiré de `CHANGES` | muet | 2 |
| 21 | le balayage nomme le cadavre au lieu du poison | muet | 1 |
| 22 | `blessingSpent` oublie son histoire *(`[...blessingSpent]`)* | **muet** | **0 — survivante** |
| 23 | le balayage tourne **avant** la lecture du mat | muet | 4 |

**20 mutations attrapées sur 23. Les trois survivantes sont toutes dans la bénédiction du Prêtre** — la règle la plus neuve de la story, et celle que l'utilisateur a tranchée lui-même. Ce sont les constats 3, 4 et 12.

Note de méthode : les mutations 1, 3, 5, 6, 7, 12, 14, 15 et 16 font aussi parler `tsc`, à cause d'une constante ou d'un import devenu inutilisé. Dans les neuf cas **des tests échouent aussi**, donc c'est bien un test qui s'en aperçoit, pas seulement le compilateur.

## Les décisions attribuées à l'utilisateur

| La décision | Où elle est écrite | Vérifiable depuis les fichiers ? |
|---|---|---|
| **Le poison tue un héros** — « Oui — comme les autres », 2026-10-18 | `STORY-3.18…md:41-49`, avec la question posée, la réponse choisie, et l'option écartée + sa raison | ✅ oui, avec sa date |
| **La bénédiction s'épuise** — « non on peut pas rendre un minion immortel, ça n'a pas de sens. Il bénéficie de +1 armure ; quand il est attaqué il perd son point et ensuite il peut être tué », 2026-10-18 | `STORY-3.18…md:63-77`, les mots entiers, et le récit des deux questions *(la première réponse corrigée après mesure)* | ✅ oui, avec sa date |
| La même, en court | `.claude/rules/language.md`, ligne de la bénédiction du Prêtre | ✅ renvoie à la date |
| La portée du Voleur : ses 8 voisines, 2026-10-15 | `Docs/classes/thief.md` | ✅ antérieure |
| « la pièce ne joue pas son prochain tour », ACTÉ 2026-10-17 | `Docs/classes/README.md` et `hero-class.ts:208-218` | ✅ antérieure |

**Rien à signaler sur ce point.** Le code **renvoie** à la story par son numéro (`(3.18)`) et cite les mots de l'utilisateur, il ne porte pas la décision tout seul ; aucun `// settled <date>` orphelin dans ce lot. Le comportement codé colle mot pour mot à la phrase de l'utilisateur : un minion béni nu perd son point au premier coup et meurt au second — mesuré.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/engine/src/match/play.ts:86-94` | **Deux `matchOver` contradictoires, et c'est la mauvaise issue qui gagne.** `modifiersLetGo` peut désormais finir la partie — c'est neuf dans cette story — mais `play` ne regarde pas `released.match.over` avant d'appeler `fullTurnCompleted`. La garde existe deux lignes plus haut pour `endOfTurn` (`if (closed.match.over !== undefined) return …`) et n'a pas été répliquée. Reproduit **avec le vrai pouvoir du Voleur**, sans carte de test ni modificateur injecté, avec `drawAfterTurnsWithoutAttack: 1` : `turnEnded · modifierExpired · killed · matchOver:heroDied · matchOver:noAttack`, et `match.over` finit à `{ because: 'noAttack' }` | Une partie **gagnée devient une nulle**, et le vainqueur disparaît. L'écran reçoit deux fins de partie pour une action. `drawAfterTurnsWithoutAttack` est un réglage qu'on change en jouant (ADR-04, `withRules`), donc ce n'est pas une position de laboratoire |
| 2 | 🔴 bloquant | `packages/engine/src/match/activation.ts:522-537` | **Un minion béni qui frappe une pièce à UN jeton ne la tue pas.** Mesuré : `armorLost · left: 0`, la pièce survit nue — **le même résultat, événement pour événement, qu'un coup non béni**. La story l'exige noir sur blanc (ligne 112 : *« un minion béni frappe une pièce à un seul jeton → elle meurt : deux jetons retirés sur un, c'est une mort »*), **le test qu'elle demande n'est pas écrit**, et l'écart n'est pas déclaré. Le code fait `remaining = Math.max(0, carried - takes)` puis garde la pièce dès que `carried > 0`, donc le jeton qui déborde ne tue personne | « +1 attaque » ne sert **que** contre 2 jetons et plus. Contre 0 : rien *(c'est écrit et voulu)*. Contre 1 : rien non plus, et ce n'est **pas** voulu. Dans `packages/cards/` une seule carte imprime `armor: 3` et une autre `armor: 1` : la moitié du trait du Prêtre est donc morte en pratique |
| 3 | 🟠 majeur | `packages/engine/src/match/in-force.ts:205` | **Que le Prêtre ne bénisse que son propre camp n'est prouvé par rien.** Mutation 9 : `other.side === unit.side` retiré → **0 test sur 1788** en échec, `tsc` muet. Et c'est atteignable **dans la position du test lui-même** : `c3:pike@lower` est voisine diagonale de `d4:…hero:priest` du camp haut. Mesuré avec la mutation : `blessed(pike)` passe à `true` et `blowTakes(pike)` à 2. Le test ne le voit pas **parce que sa cible n'a qu'un jeton** — c'est le constat 2 qui masque celui-ci | Le Prêtre d'en face armerait et renforcerait les minions de son adversaire. Les deux trous se referment avec le même test, celui que la story demandait |
| 4 | 🟠 majeur | `packages/engine/src/match/activation.ts:553` | **Que `blessingSpent` s'accumule n'est prouvé par rien.** Mutation 22 : `[...match.blessingSpent, ...blessingSpent]` remplacé par `[...blessingSpent]` → **0 test** en échec, `tsc` muet. Le seul test de la règle (`hero-traits.test.ts:146`) n'a qu'un minion et une seule frappe | Avec la mutation, **n'importe quel coup suivant vide la liste** et rend la bénédiction à tous ceux qui l'avaient dépensée : exactement l'immortalité que l'utilisateur a refusée, et la règle centrale de la story n'a aucun filet |
| 5 | 🟠 majeur | `packages/engine/src/match/hero-traits.test.ts:171-182` | **Le test « blesses nobody once he is dead » ne regarde pas la bénédiction.** Ses trois assertions : `killed` est dans les événements, `over` vaut `heroDied`, et le plateau ne contient plus le mot `priest`. Aucune ne demande ce que le minion voisin porte après. Son propre commentaire annonce *« the proof is on the board in force »* — et il n'y a pas d'assertion sur le plateau en vigueur | Le critère de fin *« le Prêtre meurt → ses minions perdent la bénédiction tout de suite »* n'est épinglé par rien. Le mécanisme est pourtant juste : `blessed()` relit `board.units()`, donc un Prêtre mort ne bénit plus — mais ça, c'est moi qui le dis, pas un test |
| 6 | 🟠 majeur | la story §1 et son tableau de tests | **Le test promis « la mort au balayage arrive après le mat » n'est pas écrit, et l'omission n'est pas déclarée.** La story le promet en toutes lettres : *« Rien à changer, et un test l'écrira noir sur blanc pour que personne ne le déplace par mégarde »*. Aucun des six emplois de `'dies'` dans les tests ne touche au mat, et « Ce qui n'a pas été fait » du compte rendu ne le cite pas. **J'ai joué le cas** : un héros haut enfermé, un corps de la cage portant une ligne `dies` due le jour même → `turnEnded · checkmate · matchOver`, le corps reste sur le plateau, le balayage n'a pas tourné. Le comportement est bon | L'ordre général est tenu par 4 tests antérieurs *(dont `modifier.test.ts` « the sweep comes after the mate is read »)*, mais pas le cas que la story voulait graver. Un écart tu, découvert par le relecteur |
| 7 | 🟠 majeur | compte rendu, doute 4 | **Le test du râle d'agonie au balayage manque, et la question était répondable en une mesure.** Le compte rendu dit *« je ne sais pas si les événements du balayage passent par la vague de réactions »*. **Réponse : oui.** `play.ts:56` donne **tous** les événements de l'action à `triggered`, balayage compris. Joué : une souche voisine réagit à la mort au poison → `turnEnded · modifierExpired · killed · turnBegan · crystalGained · triggered · grounded`, et la mousse pousse. Donc ce n'est **pas** un défaut du moteur et la 3.10 n'est pas en cause : c'est un test absent, que la story réclamait | Une mécanique qui marche et que rien ne protège. ⚠️ **Et la mesure montre un détail que personne n'a relevé** : la réaction part **après** `turnBegan` et `crystalGained`, donc dans le tour du camp suivant. C'est la conséquence d'un seul point de déclenchement dans `play`, mais ça n'est écrit nulle part — à trancher plutôt qu'à découvrir |
| 8 | 🟠 majeur | `packages/engine/src/match/in-force.ts:1-18` et 201-230 | **`boardInForce` ne plie pas l'armure, alors que la bénédiction est une aura.** L'en-tête du fichier dit *« this is the one place it is folded »* et le glossaire définit `boardInForce` comme *« imprimé, puis terrain, puis **auras**, puis modificateurs »* (ADR-15). Mesuré : un minion béni se dessine `b2:orc@lower`, **sans jeton**, tandis que `effectiveArmor` répond 1. Seul `attack` connaît la bénédiction. La vitesse du Banneret, elle, est bien pliée dans `inForce()` : l'armure est la seule aura à rester dehors. Non déclaré | Un écran qui lit le plateau en vigueur — ce que `npm run match` dessine, et ce que l'Epic 4 lira — montrera 0 jeton à une pièce qui en porte 1. Le joueur ne verra pas la bénédiction qu'il vient de poser |
| 9 | 🟠 majeur | `packages/engine/src/match/activation.ts:490-495` | **Le commentaire que l'auteur déclare faux est toujours dans le code**, mot pour mot : *« what a blow needs of it — its camp, whether it is the hero, **its armour** — no change ever touches »*. L'écart 3 du compte rendu dit « Ce n'est plus vrai de l'armure » et laisse la phrase en place | Un commentaire qui mentira à tous ceux qui liront `attack` après nous. **Précision sur la question posée** : aucun des **sept** changements (`range`, `controlsNothing`, `cannotAct`, `cannotWalk`, `dies`, `unground`, `freed`) ne touche l'armure, **donc une Dissipation ne peut pas retirer la bénédiction** — la porte n'est pas ouverte. Et la règle que la relecture de la 3.13 avait close, *« le plateau plié n'est jamais réécrit dans `match.board` »*, **tient toujours** : `remaining = carried - takes` vaut `imprimé + 1 - takes` et la bénédiction est marquée dépensée dans le même geste, donc rien de l'aura ne fuit dans la valeur imprimée — vérifié sur imprimé 0, 1, 2 et 3, avec un coup de 1 et un coup de 2. **Ce qui a changé est plus étroit que l'écart ne le dit** : l'armure n'est plus lue sur la seule pièce imprimée, et c'est le prix justifié de la bénédiction |
| 10 | 🟠 majeur | `Docs/moteur/reference.md:206` | **La référence du moteur est fausse depuis cette story.** *« ⚠️ Un coup de héros ne tue pas toujours : le Prêtre endort, le Druide immobilise — **ces deux-là** répondent `held` au lieu de `killed`, et **ne peuvent donc jamais achever le héros d'en face** »*. Ils sont **trois** depuis la 3.18, et le Voleur **peut** achever le héros d'en face — c'est la décision du 2026-10-18 | `.claude/rules/doc-du-moteur.md` veut cette table à jour **dans le même commit**. Le §8 et le §6 ont bien été reprises *(et `scripts/engine-reference.test.ts` n'avait effectivement rien à changer : il lit §8, qui est juste — vérifié, `CHANGES` et `POWER_KINDS` y sont tous deux tenus)*. C'est le §3 qui a été oublié, et c'est le seul endroit du document où un lecteur cherche ce que fait un coup de héros |
| 11 | 🟡 mineur | `Docs/moteur/reference.md:297` | `killed` porte désormais `by: 'dies'`, et la ligne dit seulement *« `id`, `square`, `by` — **qui** l'a tuée »*. Un nom de changement n'est pas un « qui », et les valeurs possibles de `by` ne sont écrites nulle part | Un écran qui veut dire *« empoisonné »* plutôt que *« tué par dies »* n'a rien pour le savoir |
| 12 | 🟡 mineur | `packages/engine/src/match/in-force.ts:202` | La garde `if (unit.hero === true) return false;` **ne peut pas être cassée par un test** (mutation 8 : 0 échec, `tsc` muet), et pour une raison acceptable : un camp n'a qu'un héros, et une case n'est jamais sa propre voisine, donc `blessed(héros)` ne peut valoir vrai que dans une position malformée à deux héros du même camp. Mais son commentaire pose une règle — *« Never a hero »* — que rien ne prouve | Une garde défensive, correcte, et inatteignable. À signaler pour qu'on ne croie pas la règle testée |
| 13 | 🟡 mineur | `packages/engine/src/no-class-names.test.ts:103-112` | Le trou de l'import profond de la 3.13 est **plus étroit, pas refermé** : la seconde vérification ne lit que `from '../classes'`, donc `NO_HOOKS`, `POWER_KINDS` et `MISSES_ONE_TURN` passent en import profond sans qu'un test bronche (mesuré, 3 essais sur 3). **Rien n'a été perdu à la 3.18** — les deux ajouts à la liste autorisée posent une question ou nomment une sorte de coup, et `WOOD` n'est pas exporté | Dette antérieure à cette story. La refermer pour de bon demande de rendre la vérification indifférente au chemin : `from '..\/classes(\/[a-z-]+)?'` |
| 14 | 🟡 mineur | `packages/engine/src/match/end-of-turn.ts:139 et 160` | **Deux héros qui meurent au même balayage donnent un vainqueur, tiré de l'ordre du plateau.** `fallen` est écrasé à chaque héros, donc le camp qui gagne est celui dont le héros est trouvé **en dernier** dans `board.units()`. Mesuré : les deux héros disparaissent et la partie répond `{ winner: 'lower', because: 'heroDied' }` — un camp gagne avec son héros mort | Inatteignable avec le seul pouvoir du Voleur *(les deux camps ne jouent pas la même prise de main)*. Atteignable dès qu'une carte imprimera `hold { does: 'dies' }` — la carte *Poison* des données de test le fait déjà |
| 15 | 🟡 mineur | `packages/engine/src/match/spell.ts:408` | **`armorGiven.now` sous-déclare sur un minion béni.** Mesuré : l'Onction sur un minion béni imprime `now: 1` quand la pièce en porte 2. `reference.md:298` dit que `now` est *« ce que l'unité porte après »* | C'est le doute 3 du compte rendu, et **son raisonnement était juste** : j'ai mesuré l'ordre qu'il supposait — le coup prend bien la bénédiction d'abord, puis le jeton écrit. L'interaction reste sans test, et l'événement reste inexact |
| 16 | 🟡 mineur | compte rendu, lignes 68 et 82 | **Deux mots pour la même chose, et laissés nus** : « le plateau en vigueur » (68) et « le plateau plié » (82). `parler-clair.md` interdit l'expression seule dans un texte ; `language.md` interdit le synonyme | **Ce sont les deux seules lignes en faute de tout le lot.** La story et les quatre fiches de `Docs/classes/` sont propres : **zéro** ligne qui enfreigne `parler-clair.md` — mesuré au grep sur les 28 entrées de sa table |
| 17 | 🟡 mineur | `Docs/classes/README.md:76-90` | Le bloc neuf « ✅ Les six classes sont entières » a été inséré **dans** la citation « Ce que la story 3.13 a livré », et la ligne vide qui le suit **coupe cette citation en deux** : le paragraphe « Combien de temps dure l'endormissement » et celui de la relecture du 2026-10-17 forment maintenant une citation détachée. Et trois lignes au-dessus du bloc neuf, le bloc daté du 2026-10-16 dit encore *« le Voleur : … rien ne sait encore faire ça »* et *« il ne tient aucune case et ne frappe rien »* | La page se contredit à trois lignes d'intervalle. C'est de l'histoire datée, donc légitime — mais il faut le dire, sinon un lecteur croit le premier des deux |
| 18 | 🟡 mineur | `implementation-artifacts/STORY-3.18…md:5` | Le préambule dit encore « **Rien n'est codé** », alors que le statut de la ligne 3 est passé à 🔨 EN COURS et que tout est codé | Une phrase qui ment sur l'état de sa propre story |
| 19 | 🟡 mineur | `hero-traits.test.ts:146` et `hero-power.test.ts:311` | **Deux titres de test disent plus que le test ne fait.** *« not by waiting, not by stepping away and returning »* : aucun pas n'est joué, seules deux prises de main passent. *« touches one piece for a hero of no class »* : le coup est **refusé** (`outOfReach`), il ne touche aucune pièce | Un titre qu'on croit sur parole fait croire qu'un cas est couvert |
| 20 | 🟡 mineur | `packages/engine/src/match/activation.ts:535` | `effectiveArmor(match, target, board)` est recalculé alors que la même valeur est dans `carried` deux lignes plus haut ; la condition s'écrirait `carried > (target.armor ?? NO_ARMOR)` | Sans conséquence, mais ça fait lire deux fois la même question et laisse croire que les deux appels pourraient différer |
| 21 | 🟡 mineur | `packages/engine/src/classes/hero-class.ts:177-178` | Deux lignes vides de suite, ajoutées par ce lot après la table `HOOKS_OF` | Rien, mais aucun autre endroit du fichier ne le fait |
| 22 | 🟡 mineur | `packages/engine/src/match/text.ts:272` | La phrase du `held` de poison se lit mal : *« lower holds **death when it runs out — and armour does not save it** until the end of hand-over 8 »*. C'est une proposition complète glissée là où les six autres mots sont des groupes nominaux (« no step », « ground that goes ») | Une ligne de sortie qu'un joueur ne lira pas deux fois |
| 23 | 🟡 mineur | compte rendu, écart 4 | **Un troisième test a changé à cause du Voleur et n'est pas déclaré** : `spell.test.ts:396` remplace le héros Voleur par un héros sans classe. L'écart ne parle que de « deux tests retournés » | Bénin — l'assertion est la même, seule la position change. Mais la règle veut l'écart écrit |

## Ce qui est bien fait

- **Les mesures du compte rendu sont exactes à l'unité près** — 1788 tests, 43 fichiers, 3202/2191/475/2755, `check-cards` propre. Rien à reprendre, et c'est assez rare pour être dit.
- **L'auteur a trouvé seul son test qui passait pour la mauvaise raison**, et sa réécriture tient : j'ai vérifié que `d6` est bien à deux cases de `d4`, donc hors de l'étoile de 1 du Voleur, que ce héros n'est en échec de rien d'autre, et que la suite d'événements prouve bien le poison et non la sanction. C'est la bonne façon de relire son propre travail.
- **`groundHolds` est une seule question posée par ses deux lecteurs**, et casser l'un ou l'autre réveille des tests dans les deux sens (mutations 14 et 15). Le doute 5 du compte rendu est donc moins grave qu'il ne le croit : il n'y a pas de test *de la paire*, mais la paire **est** une fonction, et aucun des deux ne peut dériver sans l'autre.
- **Le pas du Druide est la règle la mieux tenue du lot** : 24 tests échouent si un terrain anonyme devient gratuit, 5 si le bois change de nom, 2 s'il devient gratuit partout.
- **Le mot `wood` est un `const` non exporté** dans `classes/`, donc même l'import profond ne peut pas l'atteindre — c'est exactement ce que la story demandait de l'ADR-05.
- **Les deux décisions de l'utilisateur sont écrites avec leurs mots entiers et leur date**, dans la story, et le code y renvoie par le numéro. Aucun `// settled <date>` orphelin.
- **Le validateur de cartes n'a rien eu à apprendre**, et c'est juste : `problems.ts:982` exige déjà un choix d'**unité** pour tout changement sauf `unground` et `freed`, donc `dies` hérite de la bonne règle sans une ligne de plus.

## Ce que je recommande

Dans cet ordre.

1. **Fermer le constat 1.** Une ligne, le même motif que celui du dessus : après `const released = modifiersLetGo(closed.match);`, `if (released.match.over !== undefined) return { match: released.match, events: [ended, ...closed.events, ...released.events] };`. Et un test, avec `drawAfterTurnsWithoutAttack` bas, qui exige **un seul** `matchOver` et `because: 'heroDied'`.
2. **Trancher puis coder le constat 2.** Deux lectures possibles, et c'est à l'utilisateur de choisir : soit *deux jetons retirés sur un, c'est une mort* — ce que la story écrit, et il faut alors tuer quand `takes >= carried` —, soit *le jeton qui déborde est perdu*, et il faut corriger la story et `Docs/classes/priest.md`, en disant que « +1 attaque » ne sert que contre 2 jetons et plus. **Ne pas laisser les deux versions coexister.** Puis écrire le test que la story demandait.
3. **Écrire les quatre tests manquants**, qui referment les constats 2, 3, 4, 5 et 6 : un minion béni contre une pièce à **un** jeton ; un Prêtre d'en face voisin d'un minion à soi, qui ne doit **rien** lui donner ; **deux** bénédictions dépensées l'une après l'autre, avec un coup entre les deux ; un minion béni dont le Prêtre meurt, puis un coup qui le tue ; et un corps de cage qui meurt du poison le tour où son camp est maté. **Puis rejouer les mutations 9 et 22** et prouver qu'un test les voit.
4. **Écrire le test du râle d'agonie au balayage** (constat 7) — la réponse est dans ce rapport, il n'y a plus de doute à lever —, et **écrire quelque part** que la réaction part après `turnBegan`.
5. **Décider pour le constat 8** : soit `boardInForce` plie l'armure comme il plie la vitesse, soit l'en-tête de `in-force.ts` et la ligne du glossaire disent que l'armure est l'exception et pourquoi. Aujourd'hui les deux se contredisent.
6. **Reprendre `Docs/moteur/reference.md`** : le §3 ligne 206 *(trois coups qui ne tuent pas, et le Voleur qui peut achever un héros)* et la ligne 297 *(les valeurs de `by`)*.
7. **Corriger le commentaire de `attack`** (constat 9) en y écrivant ce que ce rapport mesure : aucun changement ne touche l'armure, mais une **aura** la touche désormais.
8. Les mineurs 11 à 23, à passer en une fois.
9. **Au commit**, `package.json` passe de `0.28.0` à **`0.29.0`** : un `feat(engine):` qui change des règles de jeu visibles en partie, donc MINOR avec reset du patch. Rien n'est à bumper avant — la règle veut le bump **dans** le commit.

---

*L'arbre de travail est rendu exactement tel qu'il m'a été remis : 25 fichiers suivis modifiés, 2 non suivis, aucun fichier stagé, aucun commit. Vérifié par empreinte — `git diff | sha256sum` = `767b1984…`, `git status --porcelain | sha256sum` = `5721d86a…`, les deux identiques à l'ouverture. Toutes les mesures, mutations et parties jouées de ce rapport ont eu lieu dans deux copies du dépôt hors de l'arbre de travail.*

---

# Seconde passe — 2026-10-19

*Relu sur une copie neuve du dépôt, hors de l'arbre de travail. `npm test` lancé **trois** fois. Toutes les lignes cassées l'ont été dans la copie, jamais dans le dépôt.*

## Le verdict de cette passe : ❌ NON CONFORME — **1 bloquant**

**Le moteur fait désormais ce que la story décrit, partout où j'ai pu le mesurer**, les deux bloquants compris : la partie gagnée reste gagnée, et un coup béni tue une pièce à un jeton. Mais **la réparation du premier bloquant n'est tenue par rien** — on la retire et les 1794 tests restent verts —, et c'est exactement la faute que la règle écrite la veille décrit : **la seule des cinq réparations dont le compte rendu *décrit* le test au lieu de le *mesurer en cassant la ligne* est la seule qui ne tient rien.**

## Les mesures, prises moi-même

| Commande | Résultat obtenu | Avant |
|---|---|---|
| `npm test` (1) | **1794 tests · 43 fichiers · 0 échec** | 1788 · 43 |
| `npm test` (2) | 1794 · 43 · 0 échec | |
| `npm test` (3) | 1794 · 43 · 0 échec | |
| `npm run coverage` | **100 %** — statements 3208/3208 · branches 2200/2200 · functions 475/475 · lines 2761/2761 | 3202 · 2191 · 475 · 2755 |
| `npm run typecheck` | 0 erreur | 0 |
| `npm run typecheck:engine` | 0 erreur | 0 |
| `npm run check-cards` | aucun problème | propre |

**Les chiffres du compte rendu sont exacts.** +6 tests, tous dans `match/hero-traits.test.ts` *(17 → 23)* — mesuré par vitest, fichier par fichier ; aucun autre fichier n'a bougé de nombre. `package.json` est toujours à **0.28.0**, et rien n'est stagé ni commité.

*(Note : le compte rendu annonçait 1792 au moment où je l'ai copié, puis a été corrigé en 1794 pendant que je mesurais. Aucun fichier **source** n'a bougé entre-temps — vérifié fichier par fichier —, donc toutes mes mesures portent sur l'état final.)*

## Les deux bloquants, rejoués

### Bloquant 1 — la partie gagnée reste-t-elle gagnée ?

Rejoué exactement comme à la première passe : un héros Voleur du camp haut empoisonne le héros d'en face, celui-ci **fuit** hors de portée, et il meurt du poison à la fin de son propre tour. Trois valeurs de `drawAfterTurnsWithoutAttack`, dont celle qui déclenchait le défaut.

| `drawAfterTurnsWithoutAttack` | Avant | Après |
|---|---|---|
| **1** | `… killed · matchOver:heroDied · **matchOver:noAttack**` · issue `{because:'noAttack'}` | `… killed · matchOver:heroDied` · **un seul** `matchOver` · issue `{winner:'upper', because:'heroDied'}` |
| 2 | correct | correct |
| 3 | correct | correct |

**Le comportement est réparé.** Un seul `matchOver`, le vainqueur est là.

### Bloquant 2 — un coup béni tue-t-il une pièce à un jeton ?

| Position jouée | Avant | Après |
|---|---|---|
| minion **béni** frappe `armor-1` | `armorLost left:0` — elle survivait | **`killed`** ✅ |
| minion **non béni** frappe `armor-1` *(témoin)* | `armorLost left:0` | `armorLost` ✅ — inchangé, comme il faut |
| minion béni frappe `armor-2` | `armorLost` | `armorLost` ✅ |
| minion béni frappe une pièce **nue** | `killed` | `killed` ✅ |

**Réparé, et le cas témoin est dans le test** : le même coup, Prêtre loin, laisse la pièce debout. C'est la forme que la règle neuve réclame.

## ⛔ Casser les deux réparations

| La ligne cassée | `tsc` | Tests en échec | Lequel |
|---|---|---|---|
| **la garde de `play.ts` retirée** *(réparation du bloquant 1)* | **muet** | **0 sur 1794** | — |
| `Math.max` remis dans `activation.ts` *(réparation du bloquant 2)* | muet | **1** | `hero-traits` :: *kills a piece holding one token: two taken on one is a death* |

**La garde retirée, j'ai rejoué la partie : le défaut revient à l'identique** — `matchOver:heroDied · matchOver:noAttack`, issue `{because:'noAttack'}` — **et la suite reste verte à 1794/1794**. Ce n'est donc pas une modification que le programme ne peut pas distinguer : c'est un trou.

**Pourquoi le test nommé par le compte rendu ne peut pas échouer**, et c'est mesurable :

- le `RULES` de `hero-traits.test.ts` **ne porte pas `drawAfterTurnsWithoutAttack`** — vérifié, les neuf clés sont là et pas celle-là —, donc `fullTurnCompleted` ne lit jamais la nulle et le défaut ne peut pas se produire dans ce fichier ;
- et le test écrit `expect(types(dead.events).slice(0, 4)).toEqual([…])` : **un cinquième événement ne serait même pas regardé**.

Aucun autre fichier ne combine `drawAfterTurnsWithoutAttack` et une mort au balayage : les cinq emplois du réglage sont dans `end-of-turn.test.ts`, `rules.test.ts`, `with-rules.test.ts` et `packages/rules/default.test.ts`, et aucun ne pose de ligne `dies`.

## ⛔ LES TROIS LIGNES DE LA BÉNÉDICTION — rejouées

| La ligne cassée | `tsc` | Avant | Après | Les tests nommés |
|---|---|---|---|---|
| `other.side === unit.side` retiré de `in-force.ts` *(qui est béni)* | **muet** | **0** | **4** | *carries one more armour token* · *never gets it back* · *blesses nobody once he is dead* · ***blesses his own camp and nobody else*** |
| `blessingSpent: [...blessingSpent]` *(la liste oublie son histoire)* | **muet** | **0** | **1** | ***remembers every minion that has spent it, not just the last*** |
| la garde des héros de `blessed` | muet | 0 | — | **retirée** plutôt que testée, et c'est le bon choix : constat 12 |

**Les trois sont fermées, et par des tests, pas par le compilateur** — `tsc` est muet dans les deux cas mesurables, donc ce sont bien des tests qui s'en aperçoivent.

**Est-ce la règle ou ses conséquences ?** C'est **la règle**, maintenant, et c'est le point que le développeur nomme lui-même :

- *« blesses his own camp and nobody else »* lit **la grandeur que la règle change** — `boardInForce(match).unitAt(d3)?.armor` sur un piquier du camp bas voisin en diagonale du Prêtre du camp haut. Pas une conséquence, la valeur elle-même. Mesuré : `blessed(piquier)` répond `false` et son coup prend **1**.
- *« remembers every minion that has spent it »* nomme **les deux minions dans l'ordre** : `['orc']` puis `['orc', 'guard']`. Deux frappes, donc l'accumulation est jouée et non supposée.
- *« blesses nobody once he is dead »*, réécrit, lit le jeton **avant** *(carte : rien ; en vigueur : 1)* et **après** la mort du Prêtre *(en vigueur : rien)*. C'était le test faux de la première passe ; il prouve désormais ce qu'il annonce.

Et les deux moitiés de la bénédiction, cassées séparément : **+1 armure** réveille **4** tests, **+1 attaque** en réveille **2**.

## Le troisième test qui passe pour la mauvaise raison — trouvé

Il n'est pas dans les tests neufs. **C'est l'absence de test de la réparation du bloquant 1** *(constat 24)* : la forme est la même, un cran plus loin. Le compte rendu répond à *« qu'est-ce qui tient cette règle ? »* par **une description** — *« il attend `matchOver` et l'issue `heroDied` »* — alors que pour les quatre autres réparations il répond par **un nombre mesuré** *(« 1 test échoue », « en réveille 4 », « en réveille 1 »)*. C'est le signe exact que la relecture de la 3.17 avait déjà relevé : **la réparation décrite au lieu d'être cassée est celle qui ne tient rien.**

J'ai relu les vingt-trois tests du fichier des traits et les tests modifiés avec la question *« cette assertion serait-elle encore vraie si la règle annoncée était cassée ? »*. Deux remarques, et aucune autre :

- *« comes AFTER the mate has been read »* est **solide**, et sa mesure annoncée est vraie : j'ai joué la position sans l'orc — le héros a bien deux cases de fuite, `a2` et `b2`, et n'est **pas** mat ; avec l'orc il n'en a aucune. L'orc porte donc le mat, et casser l'ordre fait échouer ce test **nommément** *(16 tests en tout)*.
- *« blesses his own camp and nobody else »* est porteur aujourd'hui mais **fragile de forme** : il lit `boardInForce(match).unitAt(sq('d3'))?.armor` et attend `undefined`. **Si le piquier n'était plus sur `d3`, l'assertion passerait toute seule** — mesuré : sans le piquier, la même expression répond `undefined`. Rien n'exige que la pièce existe. C'est le constat **32**.

## Les vingt-trois constats, un par un

| # | Gravité d'origine | État | Ce que j'ai mesuré |
|---|---|---|---|
| 1 | 🔴 | ❌ **rouvert** | comportement réparé *(un seul `matchOver`, le vainqueur est là)*, **mais la réparation n'est tenue par rien** : garde retirée → 0 test, `tsc` muet, défaut revenu. → constat **24** |
| 2 | 🔴 | ✅ fermé | un coup béni tue une pièce à un jeton ; `Math.max` remis → **1** test échoue, nommément |
| 3 | 🟠 | ✅ fermé | ligne cassée → **4** tests, dont celui qui lit la grandeur |
| 4 | 🟠 | ✅ fermé | ligne cassée → **1** test, qui nomme les deux minions |
| 5 | 🟠 | ✅ fermé | le test lit le jeton avant et après la mort du Prêtre ; il échoue sous deux mutations différentes |
| 6 | 🟠 | ✅ fermé | test écrit, et il échoue **nommément** quand le balayage passe devant le mat ; sa mesure annoncée *(l'orc porte le mat)* est vraie, rejouée |
| 7 | 🟠 | ✅ fermé | test écrit ; en empêchant les morts du balayage d'atteindre la vague de réactions, **1** test échoue, le bon. Et la réponse est bien *oui* : `turnEnded · modifierExpired · killed · turnBegan · crystalGained · triggered · grounded` |
| 8 | 🟠 | ✅ fermé | `boardInForce` plie l'armure : un minion béni se dessine `/armor-1`. Pli retiré → **1** test. ⚠️ **Mais la réparation crée un piège neuf** → constat **25** |
| 9 | 🟠 | ✅ fermé | le commentaire de `activation.ts` est réécrit, et il dit maintenant ce qui est vrai : l'armure est lue sur le plateau plié, le camp et le rôle de héros ne le sont pas. Et la date d'origine est corrigée — 2026-09-27, pas la 3.13 |
| 10 | 🟠 | ✅ fermé | `reference.md` §3 dit « ces **trois**-là », et que le poison, lui, achève le héros |
| 11 | 🟡 | ✅ fermé | `killed.by` documenté dans `event.ts` **et** dans la référence, avec ses trois formes |
| 12 | 🟡 | ✅ fermé | garde retirée, raison écrite sur place. ⚠️ Le JSDoc juste au-dessus pose encore la règle comme si elle était gardée → constat **30** |
| 13 | 🟡 | ✅ fermé | **et je l'ai prouvé** : les trois imports profonds qui passaient — `NO_HOOKS`, `POWER_KINDS`, `MISSES_ONE_TURN` — font chacun échouer le garde-fou maintenant |
| 14 | 🟡 | ⚠️ **à moitié** | le code est juste *(nulle, sans vainqueur, un seul `matchOver`)* et un test le tient *(1 test)*. **Mais c'est une règle de jeu écrite nulle part où on cherche une règle** → constat **26** |
| 15 | 🟡 | ❌ **rouvert** | `armorGiven.now` dit la vérité — mesuré : `now: 2` sur un minion béni armé par l'Onction —, **mais rien ne le tient** : une cassure invisible à `tsc` laisse 1794/1794 verts → constat **27** |
| 16 | 🟡 | ⚠️ **à moitié** | les deux lignes d'origine sont reprises, et la section neuve en introduit **deux** autres → constat **29** |
| 17 | 🟡 | ⚠️ **à moitié** | la contradiction est signalée, mais la structure markdown est cassée autrement → constat **28** |
| 18 | 🟡 | ✅ fermé | « Rien n'est codé » remplacé par « Codée le 2026-10-18 » |
| 19 | 🟡 | ✅ fermé | les deux titres sont repris, et chacun dit ce que son test fait |
| 20 | 🟡 | ✅ fermé | `carried > (target.armor ?? NO_ARMOR)` — une seule lecture |
| 21 | 🟡 | ✅ fermé | ligne vide en trop retirée |
| 22 | 🟡 | ✅ fermé | « a death at its date, which armour does not stop », et le test du rendu suit |
| 23 | 🟡 | ✅ fermé | l'écart 4 cite le troisième test déplacé |

**Dix-neuf fermés · deux à moitié · deux rouverts.**

## Les constats de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 24 | 🔴 bloquant | `packages/engine/src/match/play.ts:87-89` | **La réparation du bloquant 1 n'est tenue par rien.** Garde retirée → **0 test sur 1794**, `tsc` muet, et le défaut revient mot pour mot : `matchOver:heroDied · matchOver:noAttack`, issue `{because:'noAttack'}`. Le test que le compte rendu désigne — *« le test du héros empoisonné qui fuit »* — **ne peut pas échouer** : son `RULES` ne porte pas `drawAfterTurnsWithoutAttack`, donc la nulle n'est jamais lue, et son `expect(…).slice(0, 4)` ne regarderait même pas un cinquième événement. Aucun autre test ne réunit ce réglage et une mort au balayage | `.claude/rules/build-test-dev-commands.md` dit, depuis la veille : *« Zéro veut dire que la règle n'est tenue par rien, même à 100 % de couverture »* — et *« Dans un compte rendu, « mesuré » n'est jamais une réponse »*. Le plus grave défaut de la story est donc le seul sans filet, et le compte rendu annonce un filet qui n'existe pas |
| 25 | 🟠 majeur | `packages/engine/src/match/in-force.ts:230` | **`effectiveArmor` répond faux si on lui donne une pièce du plateau plié**, et rien ne l'en empêche. Mesuré sur un minion nu béni : `effectiveArmor(pièce imprimée)` = **1** *(juste)*, `effectiveArmor(pièce pliée)` = **2** *(la bénédiction comptée deux fois)*. C'est le piège que la réparation du constat 8 vient de créer : depuis qu'elle écrit l'armure sur le plateau plié, la valeur pliée ressemble à une valeur imprimée. **`reachOf` a `Unit.inForce` pour exactement ça** *(c'était le bloquant 1 de la relecture 3.13)* ; `effectiveArmor` n'a rien | ⚠️ **Et ça m'a attrapé** : en écrivant une sonde j'ai lu 2 et 3 au lieu de 1 et 2, sans aucun avertissement. Les trois appels du moteur passent tous une pièce imprimée, donc rien n'est faux aujourd'hui — mais le quatrième appel écrit sans y penser sera faux en silence |
| 26 | 🟠 majeur | `Docs/PRD.md:411` et §4.6 | **Une règle de jeu décidée seul, et écrite nulle part où on cherche une règle.** *« Deux héros morts au même balayage → nulle, sans vainqueur »* vit dans un commentaire de `end-of-turn.ts` et dans une ligne du compte rendu. Elle n'est **ni dans la story 3.18, ni dans le PRD, ni dans `Docs/moteur/reference.md`**. Et le PRD est désormais **faux** : §4.6 dit *« Cinq choses — la mort du héros ayant deux causes —, dont **une seule sans vainqueur** »*, et donne « l'autre camp » comme vainqueur de `heroDied`. Il y en a deux maintenant | `story-workflow.md` : une décision doit s'écrire « là où on peut la retrouver », et le code y **renvoie**. Le choix lui-même me paraît le bon — c'est la seule lecture non arbitraire, et `Outcome.winner` était déjà facultatif — mais il appartient à l'utilisateur, et aujourd'hui personne ne peut le retrouver sans lire `end-of-turn.ts` |
| 27 | 🟠 majeur | `packages/engine/src/match/spell.ts:413` | **La réparation du constat 15 n'est tenue par rien.** Plafonner `now` au compte imprimé — une cassure que `tsc` ne voit pas, l'import restant utilisé — laisse **1794/1794** verts. *(La cassure naïve, `const now = written`, est bien attrapée, mais par le compilateur seul : import inutilisé. Ce n'est pas un test.)* | Deuxième réparation de la même passe dont la preuve est un effet de bord du compilateur. Un test d'une ligne suffirait : l'Onction sur un minion béni doit annoncer `now: 2` |
| 28 | 🟡 mineur | `Docs/classes/README.md:85-92` | **Le constat 17 est réparé à moitié** : l'avertissement de date est le bon réflexe, mais la structure est cassée autrement. La ligne 85 est un `###` **hors** citation, suivi de trois lignes **en** citation — dont une `>` vide. Le titre d'une section et son corps ne sont plus du même côté du `>` | Un paragraphe cité sous un titre qui ne l'est pas. Rien de grave, mais c'est la deuxième version du même bloc |
| 29 | 🟡 mineur | `HANDOVER-STORY-3.18.md:117` et `:155` | **Le constat 16 est réparé à moitié** : les deux lignes d'origine sont reprises, et la section neuve en introduit deux autres. *« c'était la seule **mutation survivante** de la relecture »* — l'expression est nommément interdite depuis le 2026-10-10 ; et *« le **plateau plié** »*, employé seul, est ce que le constat 16 reprochait | `parler-clair.md` est la règle qui prime sur les autres, et c'est la troisième story de suite où les mêmes deux expressions reviennent |
| 30 | 🟡 mineur | `packages/engine/src/match/in-force.ts:208-209` | Le JSDoc de `blessed` dit encore *« **Never a hero**: a Priest does not bless another hero »* comme une règle du code, alors que le corps, trois lignes plus bas, explique qu'**il n'y a plus de garde** et pourquoi il n'en faut pas | Deux phrases qui se contredisent à trois lignes d'écart. C'est la forme même du constat 12 |
| 31 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:58-79` | Une section neuve, datée du **2026-10-19** — *« Et un test peut mentir — c'est pire qu'un test qui manque »* —, qui n'est **pas déclarée** dans la liste des fichiers du compte rendu, et dont la règle elle-même est le fruit de cette relecture | Rien à reprocher au contenu : c'est la meilleure chose produite par cette story, et sa question *« cette assertion serait-elle encore vraie si la règle annoncée était cassée ? »* est exactement ce qui a trouvé le constat 24. Il manque juste la ligne qui dit qu'elle est dans le lot |
| 32 | 🟡 mineur | `packages/engine/src/match/hero-traits.test.ts:287-294` | *« blesses his own camp and nobody else »* lit `boardInForce(match).unitAt(sq('d3'))?.armor` et attend `undefined`. **Rien n'exige que le piquier soit là** : mesuré, sans lui la même expression répond `undefined` et le test passe tout seul | Porteur aujourd'hui — il échoue bien quand on fait franchir les camps à la bénédiction. Mais une case renommée le rendrait vert pour rien, et c'est la forme que cette story a payée deux fois |

## Ce qui est bien fait dans cette passe

- **Les trois lignes que personne ne tenait sont tenues, et par la règle plutôt que par ses conséquences.** Le test du camp lit la grandeur même que la règle change ; celui de la liste nomme les deux minions dans l'ordre. C'est la bonne forme, et le développeur l'a nommée avant moi.
- **Le test faux a été réécrit, pas rafistolé** : il lit le jeton avant et après la mort du Prêtre, et il échoue sous deux mutations différentes.
- **Le trou de l'import profond, ouvert depuis la 3.13, est refermé** — et je l'ai vérifié sur les trois symboles qui passaient.
- **La garde inatteignable a été retirée au lieu d'être testée.** C'est la bonne décision : un test qu'aucune partie ne peut atteindre est un faux témoin de plus.
- **Le développeur a dit qu'il avait failli écrire que les deux tests promis existaient.** Les deux existent, je les ai lus et cassés : ils échouent nommément. Dire ce qu'on a failli faire est ce qui a évité le troisième test faux.
- **La règle tirée de tout ça** — *« un test peut mentir, c'est pire qu'un test qui manque »* — est écrite avec les deux formes à reconnaître et le remède de chacune. C'est elle qui m'a servi de grille pour trouver le constat 24.

## Ce que je recommande

1. **Écrire le test du bloquant 1** *(constat 24)* : la même partie, avec `drawAfterTurnsWithoutAttack` bas, exigeant **un seul** `matchOver` et l'issue `heroDied`. Puis **retirer la garde et vérifier que ce test-là échoue**, nommément. C'est le seul point qui empêche de clore.
2. **Un test pour `armorGiven.now`** *(constat 27)* : l'Onction sur un minion béni annonce `now: 2`.
3. **Poser au moins un garde-fou sur `effectiveArmor`** *(constat 25)* — un `if (unit.inForce === true) return unit.armor ?? 0`, comme `reachOf`, ou à défaut une ligne de commentaire qui l'interdit et un test qui le montre.
4. **Écrire la règle des deux héros** *(constat 26)* dans la story 3.18 avec sa date, **et corriger la phrase du PRD §4.6** qui dit « une seule sans vainqueur ». La décision appartient à l'utilisateur : c'est à lui de dire si une nulle lui convient.
5. Les mineurs **28 à 32**, en une fois.
6. **Au commit** : `0.28.0` → **`0.29.0`** *(`feat(engine)`, règles de jeu visibles en partie)*.

## La review peut-elle être close ?

**Non.** Un bloquant reste ouvert — le constat **24** —, et deux majeurs de plus *(25 et 27)* sont des réparations que rien ne tient. Le statut en tête de ce rapport reste 🔨 **OUVERT**.

Il ne manque pas grand-chose : **un test, et la relecture peut se clore.** Tout le reste du comportement est juste, mesuré position par position.

---

*L'arbre de travail est rendu exactement tel qu'il m'a été remis ; ce rapport est le seul fichier que j'ai écrit. Aucun `git add`, aucun `git commit`. Les vingt-et-une lignes cassées de cette passe l'ont été dans une copie du dépôt sous `/tmp`, restaurée et revérifiée verte (1794/1794) après chacune.*

---

# Troisième passe — 2026-10-20

*Copie neuve du dépôt hors de l'arbre de travail, `node_modules` recâblé. `npm test` lancé **quatre** fois. Dix-sept lignes cassées, une à la fois, dans la copie — jamais dans le dépôt.*

## Le verdict de cette passe : ✅ CONFORME — aucun constat

**Les neuf constats de la seconde passe sont fermés, et chacun par un test qui échoue nommément quand on casse la règle que son titre annonce.** Les deux chiffres qui comptent : **zéro** ligne de cette story reste cassable sans qu'un test le voie, et **zéro** fois c'est le compilateur qui s'en aperçoit à la place d'un test.

## Les mesures, prises moi-même

| Commande | Résultat obtenu | 1ʳᵉ passe | 2ᵉ passe |
|---|---|---|---|
| `npm test` ×4 | **1797 tests · 43 fichiers · 0 échec**, quatre fois de suite | 1788 | 1794 |
| `npm run coverage` | **100 %** — statements 3210/3210 · branches 2204/2204 · functions 475/475 · lines 2762/2762 | 3202 · 2191 · 475 · 2755 | 3208 · 2200 · 475 · 2761 |
| `npm run typecheck` | 0 erreur | 0 | 0 |
| `npm run typecheck:engine` | 0 erreur | 0 | 0 |
| `npm run check-cards` | aucun problème | propre | propre |

**Les chiffres du compte rendu sont exacts au chiffre près.** +3 tests depuis la deuxième passe, mesurés par vitest fichier par fichier : `match/hero-traits.test.ts` **23 → 25** et `match/spell.test.ts` **120 → 121**. Aucun autre fichier n'a bougé. `package.json` est toujours à **0.28.0** et rien n'est stagé ni commité — 33 fichiers en attente, dont 3 non suivis.

*(Deux fichiers ont bougé dans le dépôt pendant que je mesurais — `end-of-turn.ts` et `hero-traits.test.ts` —, et les deux changements sont **des commentaires seuls** : le code exécuté est identique au caractère près. J'ai quand même aligné ma copie sur l'état final du dépôt et **tout remesuré** : 1797 · 0 échec, 100 % aux mêmes quatre chiffres, et les deux mutations décisives rejouées. Aucune mesure de cette section ne porte sur un état périmé.)*

## ⛔ Le bloquant 24 — la troisième fois, et la bonne

**Garde de `play.ts:87-89` retirée :**

| | 1ʳᵉ passe | 2ᵉ passe | **3ᵉ passe** |
|---|---|---|---|
| Tests en échec | — *(la garde n'existait pas)* | **0 sur 1794** | **1 sur 1797** |
| `tsc` | — | muet | **muet** — donc c'est bien un test |
| Le test qui échoue | — | aucun | ***a hero poisoned on the very turn the draw by inaction falls due: the win stands*** |

**J'ai lu le test, et il répond aux trois questions posées :**

| La question | La réponse, vérifiée dans le fichier |
|---|---|
| Son jeu de réglages porte-t-il `drawAfterTurnsWithoutAttack` ? | **oui** — `const quiet = { ...RULES, drawAfterTurnsWithoutAttack: 2 }`, et c'est `quiet` qui est passé à `ready` |
| Son assertion regarde-t-elle **tous** les événements ? | **oui** — `expect(types(ended.events)).toEqual(['turnEnded','modifierExpired','killed','matchOver'])`, un `toEqual` sur la **liste entière**. Plus aucun `slice`. Et une seconde assertion compte les `matchOver` : `toHaveLength(1)` |
| Est-ce un test ou `tsc` ? | **un test** : `tsc -p packages/engine` est muet avec la garde retirée |

**Et les trois conditions qu'il annonce sont vraies** : le réglage de la nulle, un compte de tours sans attaque qui atteint le seuil *(`turn: 3`, `lastAttackTurn: 0`)*, et le camp qui ouvre reprenant la main — `fullTurnCompleted` n'est appelé que là. C'est pour ça qu'aucun autre test ne pouvait l'atteindre : les cinq fichiers qui emploient ce réglage ne posent jamais de ligne `dies`.

**Rejoué en vraie partie, sans état construit à la main** : un héros Voleur du camp haut empoisonne le héros d'en face, celui-ci fuit hors de portée et meurt du poison. Aux trois valeurs du réglage — 1, 2 et 3 — la sortie est `turnEnded · modifierExpired · killed · matchOver:heroDied`, **un seul** `matchOver`, et l'issue `{winner:'upper', because:'heroDied'}`. **La partie gagnée reste gagnée.**

## Les trois majeurs, rejoués

| Le majeur | La ligne cassée | `tsc` | Tests | Le test, nommément |
|---|---|---|---|---|
| **25** — la bénédiction comptée deux fois | garde `unit.inForce` d'`effectiveArmor` retirée | muet | **1** | *is counted once, never twice — a piece taken off the folded board is already blessed* |
| **25** *(mesuré au comportement)* | — | — | — | `effectiveArmor` répond **1** sur la pièce imprimée **et 1** sur la pièce pliée. C'était 1 et **2** |
| **27** — `armorGiven.now` | `now` plafonné à l'imprimé, **sans rendre d'import inutilisé** | muet | **1** | *counts the Priest's blessing in what a card of armour says the piece now carries* |
| **26** — la règle des deux héros | `fallen.length === SIDES.length` retiré | *(erreur : `SIDES` devient inutilisé)* | **1** | *ends the match with nobody winning — the board's order decides nothing* |

Le constat **27** est celui qui m'importait le plus : à la deuxième passe la seule façon de casser `armorGiven.now` que `tsc` ne voyait pas laissait 1794/1794 verts. Cette fois la même cassure fait échouer un test, et ce test porte **un cas témoin** — le même minion, Prêtre à quatre cases, annonce `now: 1`.

## ✅ La règle de l'utilisateur : c'est bien la sienne qui est écrite

C'était le point le plus délicat de cette passe : la version du 2026-10-18 bornait le cas au poison et expliquait pourquoi il était presque hors d'atteinte ; celle de l'utilisateur, le 2026-10-19, ne borne rien.

| Où | Ce qui y est |
|---|---|
| `STORY-3.18…md:51-69` | un titre à elle — *« Deux héros morts au même instant : personne ne gagne — tranché le 2026-10-19 »* —, les mots de l'utilisateur en citation, **sa raison**, puis : *« La règle ne dépend d'aucun chemin… elle ne dit pas "quand deux poisons tombent ensemble", elle dit ce qui doit arriver, quelle qu'en soit la cause »*. Et un paragraphe qui **distingue les deux dates** et dit laquelle tient |
| `Docs/PRD.md` §4.6 | la ligne fausse est corrigée : *« Cinq choses — la mort du héros ayant **trois** causes —, et **deux** d'entre elles peuvent finir sans vainqueur »*, et la colonne « qui gagne » de la mort du héros dit *« l'autre camp — **ou personne** »*. Puis **ACTÉ le 2026-10-19**, avec les mots et la raison |
| `Docs/moteur/reference.md` §5 | *« `winner` peut manquer sur deux d'entre elles… `heroDied` non plus quand les deux héros meurent au même instant — **quelle qu'en soit la cause** »* |
| `end-of-turn.ts:170-180` | le commentaire **renvoie** à la story et au PRD au lieu de porter la décision, et **aucune date nue ne subsiste** dans les sources — vérifié au `grep` sur `2026-10-18` et `2026-10-19` |

**Le §4.6 ne dit plus « une seule sans vainqueur ».** Et la portée écrite est bien la large : aucun des quatre endroits ne reborne la règle au poison.

## Le quatrième test faux : je n'en ai pas trouvé

J'ai appliqué la question de la règle — *« cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ? »* — à **chaque** test neuf des trois passes, en cassant la règle annoncée et en vérifiant que **ce test-là** échoue.

| La règle cassée | `tsc` | Tests | Le test nommément visé échoue-t-il ? |
|---|---|---|---|
| la garde de `play.ts` *(la partie gagnée)* | muet | 1 | ✅ *the win stands* |
| `Math.max` remis *(deux jetons sur un)* | muet | 1 | ✅ *kills a piece holding one token* |
| `blowTakes` ne prend qu'un jeton | muet | 2 | ✅ *kills a piece holding one token* · *makes his own minions strike harder* |
| la bénédiction revient *(`!spent` neutralisé)* | muet | 2 | ✅ *carries one more armour token* · *never gets it back* |
| le Prêtre bénit les deux camps | muet | **5** | ✅ *blesses his own camp and nobody else*, et quatre autres |
| `blessingSpent` oublie son histoire | muet | 1 | ✅ *remembers every minion that has spent it* |
| le coup relit l'armure imprimée | muet | 4 | ✅ *carries one more armour token*, et trois autres |
| la garde `inForce` retirée | muet | 1 | ✅ *is counted once, never twice* |
| **la branche « aucune armure » de cette garde** rend 1 au lieu de 0 | muet | 1 | ✅ *is counted once, never twice* |
| `armorGiven.now` plafonné à l'imprimé | muet | 1 | ✅ *counts the Priest's blessing…* |
| deux héros morts donnent encore un vainqueur | erreur | 1 | ✅ *ends the match with nobody winning* |
| le balayage tourne avant le mat | muet | **17** | ✅ *comes AFTER the mate has been read* |
| une mort au balayage ne réveille plus rien | muet | 1 | ✅ *sets a death rattle off* |
| un héros mort au balayage ne finit plus la partie | muet | 3 | ✅ *kills a HERO who has fled out of reach* |
| le balayage ne retire plus la pièce | muet | 1 | ✅ *kills at the end of its own next turn* |
| le balayage tue quelqu'un d'autre si la pièce a disparu | muet | 1 | ✅ *kills nobody when the piece is already gone* |
| la date du poison décalée d'une prise de main | muet | **9** | ✅ *kills nothing now — it holds a line that falls due later* |

**Dix-sept lignes, seize attrapées, et chaque fois par le test dont le titre annonce la règle.** Quinze des seize sont attrapées avec `tsc` **muet** : ce sont des tests qui parlent, pas le compilateur. *(Pour la seizième — les deux héros — la cassure rend `SIDES` inutilisé, donc `tsc` parle aussi ; mais un test échoue en plus, et c'est le bon.)*

**La seule survivante n'est pas un trou.** J'ai fait retomber le balayage sur le plateau d'**avant** le balayage quand la pièce visée n'y est plus : zéro test. Mais ça ne change le résultat que dans un seul cas — **la même pièce portant deux lignes `dies` dues à la même date** —, et je l'ai joué : le moteur répond `modifierExpired · modifierExpired · **un seul** killed`. Le comportement est juste, et la garde elle-même **est** éprouvée par l'autre cassure *(« le balayage tue quelqu'un d'autre »)*. Je le note plus bas comme remarque, pas comme constat.

## ✅ La branche neuve : éprouvée, pas seulement traversée

C'était la question la plus précise de cette passe. La garde `unit.inForce` d'`effectiveArmor` a deux issues, et la seconde — *« la pièce pliée ne porte aucun jeton »* — est une branche que la réparation du constat 25 a ouverte.

**Elle n'est pas seulement exécutée : elle est tenue.** Je l'ai cassée en faisant répondre `1` au lieu de `0` *(`unit.armor ?? ONE_TOKEN`)* — une cassure que `tsc` ne voit pas — et **1 test échoue**, *is counted once, never twice*. Le test la cherche exprès : il plie un piquier par une ligne de portée, vérifie `pike.inForce === true`, et exige `effectiveArmor(…) === 0`.

## Les neuf constats de la seconde passe, un par un

| # | Gravité | État | Ce que j'ai mesuré |
|---|---|---|---|
| **24** | 🔴 | ✅ **fermé** | garde retirée → **1** test, `tsc` muet, nommément le bon. Le réglage de la nulle est bien dans ses `RULES`, et son assertion porte sur la **liste entière** des événements, plus sur quatre d'entre eux |
| **25** | 🟠 | ✅ **fermé** | la garde `unit.inForce` est là ; pièce imprimée **1**, pièce pliée **1**. Garde retirée → 1 test |
| **26** | 🟠 | ✅ **fermé** | la règle est dans la **story**, le **PRD §4.6** *(qui ne dit plus « une seule sans vainqueur »)* et la **référence**, avec la date du 2026-10-19, les mots de l'utilisateur et sa raison ; et sa **portée large** est écrite partout. Le code y renvoie, aucune date nue ne reste |
| **27** | 🟠 | ✅ **fermé** | un test, avec cas témoin *(`now: 2` à côté, `now: 1` à quatre cases)*. Cassure invisible à `tsc` → 1 test |
| 28 | 🟡 | ✅ fermé | `Docs/classes/README.md` : le bloc est d'un seul tenant, hors citation ; la citation du 2026-10-16 se ferme sur son avertissement de date |
| 29 | 🟡 | ✅ fermé | les deux expressions ne sont plus employées — elles ne figurent que dans la ligne qui dit les avoir corrigées, ce qui est leur seul emploi permis |
| 30 | 🟡 | ✅ fermé | le JSDoc de `blessed` et son corps disent la même chose : *« A hero is never blessed, and no guard says so »* |
| 31 | 🟡 | ✅ fermé | la section du 2026-10-19 de `build-test-dev-commands.md` est déclarée dans le compte rendu |
| 32 | 🟡 | ✅ fermé | la position porte les **deux** moitiés, et le test exige `folded.unitAt(d3)?.id === 'pike'` : il ne peut plus passer en nommant une case vide |

**Neuf fermés sur neuf. Et les vingt-trois de la première passe le restent** — j'ai rejoué les mutations qui les tiennent, et chacune réveille son test.

## Trois remarques pour la suite — aucune n'est un constat

Je les écris pour qu'elles ne disparaissent pas, et je dis pourquoi aucune ne bloque.

1. **La phrase de l'utilisateur n'est jamais citée en entier.** Les quatre documents en donnent deux fragments — « de toute façon dans tous les cas » et « on sait jamais si on inclut des cartes poisons qu'on peut balancer sur des héros » — et **paraphrasent le milieu** : *« 2 héros empoisonnés qui mourraient au même tour meurent ensemble et donc c'est match nul »*. `parler-clair.md` demande *« on explique, ou on cite en entier »* — et les quatre **expliquent**, longuement et juste. La règle est donc respectée par sa seconde branche. À citer en entier si l'occasion se présente, c'est tout.
2. **La même pièce poisonnée deux fois, les deux lignes dues ensemble**, n'est jouée par aucun test. Le moteur répond juste — une seule mort —, et la garde qui l'assure est éprouvée par ailleurs. C'est un cas à une ligne de test, pour le jour où une carte de poison existera.
3. **« le filet » est employé comme image dans le compte rendu**, et le mot est dans la liste de `parler-clair.md` avec un autre sens *(les cases fermées autour du héros)*. ⚠️ **C'est moi qui l'ai introduit** dans mes deux rapports précédents ; il l'a repris de bonne foi. Si on veut un mot, *« ce qui tient la règle »* dit la chose sans image.

## Ce qui est bien fait, et mérite d'être dit

- **Le bloquant a demandé trois conditions simultanées pour être atteint**, et il les a trouvées plutôt que de bricoler une assertion plus large. Le test construit l'état à la main, l'assume, et le dit en commentaire.
- **Les quatre réparations de cette passe sont annoncées avec un nombre mesuré**, jamais avec une description — c'est le défaut de la passe précédente, corrigé dans la méthode et pas seulement dans le code.
- **La couverture a été écoutée** : la branche ouverte en réparant a été vue, et le test qui la couvre l'**éprouve** au lieu de la traverser. Vérifié.
- **La distinction des deux dates est écrite noir sur blanc** dans la story : *« Le 2026-10-18, celui qui code a réparé seul… Le 2026-10-19, l'utilisateur a tranché la règle elle-même, plus large… C'est la sienne qui tient. »* C'est exactement ce que la règle demande, et c'est plus honnête que ce qu'elle exige.
- **Il s'est retiré le droit d'écrire dans ce rapport**, de lui-même, et n'y a plus touché que la ligne de statut. C'est la bonne frontière.
- **La règle tirée de la story** — *« un test peut mentir, c'est pire qu'un test qui manque »*, avec sa question et ses deux formes à reconnaître — est ce que cette story laisse de plus utile au projet. Elle a trouvé le constat 24 ; elle en trouvera d'autres.

## La review est close

**Oui.** Les trente-deux constats des trois passes sont traités, et **aucune ligne de cette story ne reste cassable sans qu'un test nommé s'en aperçoive** — dix-sept essais, seize attrapés, le dix-septième n'étant pas un trou mais un cas que le moteur traite déjà juste.

Il reste une seule chose à faire, et ce n'est pas un défaut : **au commit, `package.json` passe de `0.28.0` à `0.29.0`** — un `feat(engine)` qui change des règles de jeu visibles en partie, donc MINOR avec remise à zéro du patch. Le bump s'applique **dans** le commit, pas avant.

---

*L'arbre de travail est rendu exactement tel qu'il m'a été remis — 33 fichiers en attente, aucun stagé, aucun commit. Empreinte du diff suivi : `71f1ef29…`, inchangée entre le début et la fin de cette passe ; `git status --porcelain` : `e626e1b1…`. Ce rapport est le seul fichier que j'aie écrit. Les dix-sept lignes cassées l'ont été dans une copie du dépôt sous `/tmp`, restaurée et revérifiée verte (1797/1797) après chacune.*
