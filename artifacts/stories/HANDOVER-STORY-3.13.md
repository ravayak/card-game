# Compte rendu — STORY 3.13 · Le pouvoir de base de chaque classe

## Statut : ✅ **DONE** — deux relectures le 2026-10-17 : les dix-sept constats de la première et les six de la seconde, tous traités

## En une phrase

Un héros frappe désormais **ce que sa classe lui donne**, et il **tient exactement ce qu'il frappe** — cinq pouvoirs sur six sont dans le moteur, le sixième (le poison du Voleur) attend la story 3.18.

## Les fichiers livrés

### Le moteur

| Fichier | Ce qu'il fait maintenant |
|---|---|
| `packages/engine/src/classes/hero-class.ts` | porte **`Power`** — `reaches` *(forme + portée)*, `does`, `pieces`, et `holds` **sur le seul coup qui ne tue pas** : le type est une alternative entre les deux, donc un sommeil sans durée ne compile pas. La table `POWER_OF` des six, lue par `powerOf(hero)`. Les trois sortes de coup : `KILLS`, `SLEEPS`, `ROOTS` |
| `packages/engine/src/board/control.ts` | `reachOf()` — **exporté depuis la relecture** : un héros lit sa classe, jamais la forme écrite sur lui. **Une seule ligne donne au héros son contrôle** — l'échec, les cases de fuite, l'acculé et le mat suivent sans un mot écrit pour lui. Et il rend la main tout de suite sur une pièce **déjà pliée** |
| `packages/engine/src/board/board.ts` | **`Unit.inForce`** — le mot que `boardInForce` écrit, et personne d'autre : *« la portée écrite à côté de moi est la réponse »*. **C'est le cœur de la réparation des deux bloquants** : sans lui, `controlOf` redemandait sa classe au héros et jetait tout ce que le pli venait de composer |
| `packages/engine/src/board/board.ts` | **`facingOfSide(side)`** — le camp bas regarde le nord, le haut le sud. C'est la direction de départ de l'arc d'un Chasseur |
| `packages/engine/src/board/geometry.ts` | `NORTH` et `SOUTH`, nommés à côté de `DIRECTIONS` |
| `packages/engine/src/match/activation.ts` | `attack()` réécrit : la liste des cases visées, la boucle, et les trois sortes de coup. `move()` et `following()` refusent le pas d'une pièce immobilisée. `face()` lit le pouvoir d'un héros au lieu de sa coverage écrite |
| `packages/engine/src/match/action.ts` | l'action `attack` porte **`also?`** — les autres cases que le même coup touche |
| `packages/engine/src/cards/effect.ts` | le changement **`cannotWalk`** : le pas seul |
| `packages/engine/src/match/in-force.ts` | **`rooted(match, id)`**, à côté de `frozen`. Et le pli part de **ce que la pièce atteint vraiment** *(`reachOf`)* au lieu de ce qui est écrit sur elle, puis pose `inForce: true` |
| `packages/engine/src/match/end-of-turn.ts` | `canLeave()` lit **aussi** `rooted` : un héros immobilisé en échec est mat, comme un héros gelé |
| `packages/engine/src/match/spell.ts` | l'**effet de carte** `face` et la condition de l'effet `range` lisent `reachOf(unit)` : les deux portes répondent comme l'action |
| `scripts/actions.ts` | `attack:<de>:<cible>[:<cible>…]` — la ligne de commande passe les cases balayées au moteur, qui décide |
| `packages/engine/src/match/event.ts` | deux refus neufs : **`unitCannotWalk`**, **`tooManyTargets`** |
| `packages/engine/src/match/text.ts` | les mots des trois : le changement et les deux refus. Et un refus d'attaque **imprime toutes les cases visées**, pas la première |

### Les tests

| Fichier | Quoi |
|---|---|
| `packages/engine/src/match/hero-power.test.ts` | **neuf, 38 tests** — ce que la story demande, plus les deux bloquants de la relecture et le sol sous un héros |
| `packages/engine/src/no-class-names.test.ts` | la liste de ce qu'on peut prendre dans `classes/` s'allonge de quatre **noms de sorte de coup** — jamais un nom de classe, que le garde-fou attrape toujours |
| `packages/engine/src/match/modifier.test.ts` | la carte *Racines* du Druide, en donnée, pour que `cannotWalk` ne soit pas un mot décoratif |
| `packages/engine/src/match/activation.test.ts` · `play.test.ts` · `triggers.test.ts` | les héros qui **frappent** ont reçu la classe `warrior` : sans classe, un héros ne frappe plus rien |
| `packages/engine/src/match/text.test.ts` | les trois phrases neuves, et **la phrase d'un balayage refusé**, qui doit porter chaque case visée |
| `packages/engine/src/match/spell.test.ts` | quatre tests : la carte qui tourne un héros Chasseur, celle qui l'allonge, et les deux refus |
| `scripts/board-views.test.ts` | `attack:` à trois cases n'est plus refusé par le lecteur de ligne de commande |
| `scripts/engine-reference.test.ts` | `trente-et-un` ajouté aux nombres en lettres |

### La documentation

`Docs/moteur/reference.md` *(§3, §4, §6, §8 — comptes **mesurés**)* · `Docs/PRD.md` *(§4.1 et la table des fins)* · `Docs/classes/README.md` et les six fichiers de classe · `.claude/rules/language.md` *(cinq entrées neuves, et le bloc snare/mez qui était périmé)* · la story elle-même, dont deux lignes promettaient encore l'inverse de ce qui a été tranché.

## Les mesures — prises en dernier, après la dernière modification

| Commande | Résultat après corrections |
|---|---|
| `npm test` | **1744 tests, 42 fichiers, 0 échec** *(compté par `npx vitest run --reporter=json`, pas par `grep`)* |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run coverage` | **100 %** sur les quatre lignes — statements **3124/3124**, branches **2120/2120**, functions **463/463**, lines **2689/2689** |
| `npm run check-cards` | **aucun problème** |

Le fichier neuf porte **38 tests**. `spell.test.ts` en a 120, `activation.test.ts` 102, `board-views.test.ts` 109.

⚠️ **Une passe a échoué quatre fois, et la relecture l'a expliquée** *(seconde passe, 2026-10-17)*.

J'avais lancé `npm test` **au milieu d'une modification** : le moteur portait déjà `cannotWalk` et les deux refus neufs, `Docs/moteur/reference.md` pas encore. Les quatre échecs étaient donc **exactement** ceux de `scripts/engine-reference.test.ts`, le garde-fou qui confronte le document aux listes du moteur. Le relecteur l'a reproduit à volonté en remettant les trois passages du document dans une copie.

**Ce n'était ni une instabilité ni un défaut : le test faisait son travail.** Les huit passes complètes qui ont suivi sont vertes à 1744.

⛔ **Mais la faute reste la mienne, et elle est ailleurs** : j'ai marqué les trois fichiers DONE **avant** d'avoir identifié ces quatre échecs. Clore une relecture constate un fait vérifié ; un échec qu'on n'a pas lu n'en est pas un.

⛔ **Les chiffres de couverture annoncés le 2026-10-16 étaient faux de 2** — 3120 / 2114 / 2687 au lieu de 3118 / 2112 / 2685 *(constat 12)*. Le compte rendu disait que les mesures avaient été prises en dernier ; elles ne l'avaient pas été. Le fait important — 100 % — était vrai, et l'est toujours.

## Ce que chaque classe tient — relevé, pas deviné

`npm run show-board control d4 "d4:king@lower/move-1/hero:<classe> h8:queen@upper/move-1/hero"` :

| Classe | Cases tenues | Lesquelles |
|---|---|---|
| Guerrier | **8** | ses voisines |
| Prêtre | **8** | ses voisines |
| Mage | **16** | deux cases sur chacun de ses huit rayons |
| Druide | **16** | les mêmes |
| Chasseur | **4** | `d5 d6 d7 d8` — son arc, vers l'ennemi |
| Voleur | **0** | il n'a pas de pouvoir |

## Les écarts par rapport à la story

1. **La durée de l'endormissement et de l'immobilisation n'était écrite nulle part.** Ni la story, ni `priest.md`, ni `druid.md` ne disaient combien de temps ça tient. J'ai posé **la pièce rate un tour**, et je l'ai annoncé comme une décision prise seule, à confirmer.

   ✅ **Tranchée par l'utilisateur le 2026-10-17**, dans le même sens. La constante s'appelle désormais `MISSES_ONE_TURN`, et `priest.md` et `druid.md` portent la ligne ACTÉE, **en tours**.

   ⛔ **Et je m'étais trompé sur sa source** : j'écrivais que c'était « le chiffre que la carte *Racines* imprime déjà ». La relecture l'a démenti — *Racines* n'existe pas dans `packages/cards/druid.json`, et son `turns: 2` a été écrit **par cette story**, dans une donnée d'essai. Le chiffre ne venait donc d'aucune carte existante.

2. **Un héros Chasseur sans direction écrite cassait la partie.** Un rayon sans direction fait s'arrêter le moteur — ce n'est pas un refus, la position elle-même devient illisible. Trouvé en mesurant, pas par un test. Réparé par `facingOfSide(side)` : l'arc vise l'ennemi tant qu'il n'a pas tourné. **La story ne prévoyait pas ce point**, qui n'existe que parce qu'une classe porte une forme qui lit une direction.

3. **`face()` ne marchait pas sur un héros.** Il lisait la forme écrite sur l'unité ; un héros n'en a pas. Il lit maintenant le pouvoir. La story demandait le test *« un héros Chasseur tourne son arc »* sans voir que le code ne le permettait pas.

4. **Deux refus neufs, et non un.** La story n'annonçait que le changement `cannotWalk`. Il a fallu `unitCannotWalk` *(répondre `unitCannotAct` dirait à l'écran que la pièce dort alors qu'elle est seulement clouée)* et `tooManyTargets` *(viser trois cases avec un Guerrier)*.

5. **Le garde-fou ADR-05 a été élargi**, de quatre noms à huit : `KILLS`, `SLEEPS`, `ROOTS` et `Lasting` peuvent sortir de `classes/`. Ce ne sont **pas des noms de classe** — deux classes pourraient tuer de la même façon — et les expressions qui attrapent un nom de classe n'ont pas bougé. **C'est le point que je demande qu'on relise en premier.**

6. **Le Guerrier balaie, mais sa charge n'emmène toujours pas son coup.** Le §2 quater de la story décrit un trait qui ne sert qu'à mourir ; la réparation est partie en 3.17 avec les autres traits, comme la story le dit dans « ce qui n'est pas dedans ».

7. **La carte *Racines* n'a pas été ajoutée à `packages/cards/druid.json`.** Elle existe en donnée **dans le test** de `modifier.test.ts`, ce qui suffit à prouver que le changement est jouable par une carte. L'ajouter au vrai paquet est une carte de plus, hors du périmètre de cette story.

## Ce que j'ai vérifié moi-même, et comment

- **Les six grilles de contrôle**, relevées une par une avec `npm run show-board control` et recopiées dans les tests. Aucun chiffre n'est lu depuis `POWER_OF` : un test qui lit la table que le moteur lit ne prouve rien.
- **Deux de mes propres chiffres étaient faux**, et les tests me l'ont dit : les cases de fuite d'un héros menacé par un Mage *(cinq, pas deux)*, et le Chasseur dans une forteresse *(la pièce sur sa première case bloque son rayon)*. Corrigés d'après la mesure.
- **Le Chasseur tire bien par-dessus le mur de sa forteresse** : `d5` lui est retiré — c'est une voisine —, `d7` non. Deux positions séparées, parce qu'un corps sur `d5` arrête son rayon.
- **Les trois listes fermées ont été mesurées**, pas recomptées : `npx tsx lists.tmp.ts` à la racine, puis le fichier supprimé. 31 refus, 6 changements, 46 événements inchangés.
- **Une Escorte immobilisée ne suit pas son héros** — la ligne manquait à la couverture, et c'est ce qui me l'a fait trouver.

## Ce sur quoi je demandais au relecteur d'insister — **et ce qu'il en a dit**

> *Section écrite le 2026-10-16, avant la relecture. Les réponses sont ajoutées le 2026-10-17 ; les questions restent telles quelles, c'est ce qu'elles valaient.*
>
> | | Réponse |
> |---|---|
> | 1 · le garde-fou ADR-05 | ✅ **infondé** — il n'a rien perdu, vérifié en écrivant du code exprès hors du dépôt, et `SLEEPS` a bien été donné à une seconde classe sans toucher au moteur |
> | 2 · la durée | ✅ **tranchée par l'utilisateur** le 2026-10-17 : la pièce ne joue pas son prochain tour |
> | 3 · la direction de départ de l'arc | ✅ **rien à redire** — le relecteur ne l'a pas relevée, et deux tests la tiennent |
> | 4 · ce qu'un Chasseur écrit après avoir tourné | ⚠️ **non relevé non plus**, et le doute **tient toujours** : la forme et la portée écrites sur lui sont ignorées, donc une vieille position peut en garder une périmée |
>
> ⛔ **Et il a trouvé ce que je n'avais pas vu** : les deux mécanismes qui retirent ses cases à une pièce lisaient encore l'unité et pas la classe. C'est le vrai trou de ce lot, et il n'est dans aucune de ces questions.

1. **L'élargissement du garde-fou ADR-05** *(écart 5)*. C'est le seul endroit où j'ai desserré une protection. Est-ce que `SLEEPS` et `ROOTS` dans `activation.ts` sont bien « ce que fait un coup » et pas « quelle classe joue » déguisé ?

2. **La durée de deux prises de main** *(écart 1)*. C'est un chiffre d'équilibrage que personne n'a tranché, et il est long : un Prêtre endort, et la pièce ne se réveille qu'après le tour d'en face.

3. **Le balayage du Guerrier refuse tout ou ne refuse rien.** Si la deuxième case ne peut pas être frappée, la première ne l'est pas non plus et l'activation n'est pas dépensée. Je crois que c'est juste — on ne joue jamais la moitié d'un coup — mais c'est un choix de jeu, pas une évidence technique.

4. **La direction de départ de l'arc.** `facingOfSide` est une règle neuve, et je l'ai écrite dans `board/`. Est-ce sa place, ou le départ d'un arc appartient-il à l'installation ?

5. **Ce qu'un héros Chasseur écrit dans la notation après avoir tourné.** `face()` pose sur lui une `coverage` complète — forme, portée **et** direction —, alors que seule la direction est relue : la forme et la portée sont redemandées à sa classe à chaque fois. Si quelqu'un change la portée du Chasseur, une vieille position en garde l'ancienne, **écrite mais ignorée**. Je n'ai pas trouvé mieux sans ajouter un champ `facing` à `Unit`.

## Ce qui n'a pas été fait

- **Le pouvoir du Voleur.** Son poison tue **à une date**, et aucun changement ne sait faire ça. `POWER_OF.thief` vaut `undefined` **exprès**, et un héros Voleur ne tient rien et ne frappe rien — le moteur le dit plutôt que de lui inventer une portée. Story 3.18.
- **Les six traits**, dont la charge du Guerrier qui doit emmener son coup. Coupés vers la [story 3.17](./STORY-3.17-le-pas-des-heros.md) le 2026-10-15, elle-même coupée en deux le 2026-10-17 — le reste en [3.18](./STORY-3.18-le-poison-l-aura-et-la-foret.md).
- **La carte *Racines* dans `packages/cards/`** *(écart 7)*.

---

# Ce que la relecture du 2026-10-17 a trouvé, et ce que j'en ai fait

**Verdict de départ : ❌ NON CONFORME.** Dix-sept constats — trois bloquants, quatre majeurs, dix mineurs — plus deux décisions de l'utilisateur. **Tous traités, aucun écarté.**

## Les deux décisions de l'utilisateur

| | Ce qui a été tranché | Ce que j'ai fait |
|---|---|---|
| 1 | **La citation du Guerrier est bien de lui** — mais elle doit se retrouver ailleurs que dans un commentaire de code | Elle est dans [`STORY-3.13`](./STORY-3.13-le-pouvoir-de-base-de-chaque-classe.md), sous *« Le coup du Guerrier, dans les mots de l'utilisateur »*, avec sa date. `match/action.ts` renvoie là au lieu de la porter |
| 2 | **La durée est confirmée : la pièce rate un tour** — et ça s'écrit **en tours** dans ce que lit le joueur, pas en prises de main | La constante s'appelle `MISSES_ONE_TURN` *(elle s'appelait `UNTIL_HIS_NEXT_TURN`)*, `priest.md` et `druid.md` portent une ligne **ACTÉ le 2026-10-17**, et [`parler-clair.md`](../../.claude/rules/parler-clair.md) interdit désormais « prise de main » employé seul |

## Les trois bloquants

| # | Ce qui était cassé | La réparation | Ce qui le tient |
|---|---|---|---|
| 1 | **Endormir un héros ne lui retirait aucune case.** `boardInForce` appliquait « ne tient plus rien » en effaçant la portée **écrite sur l'unité** — or depuis cette story la portée d'un héros vient de sa **classe**. Mesuré : le Prêtre jouait son pouvoir sur le héros d'en face, restait en échec, et **mourait à la fin de son propre tour** | Le pli part désormais de **ce que la pièce atteint vraiment** *(`reachOf`)*, et la pièce pliée porte un mot — `Unit.inForce` — qui dit *« la portée écrite à côté de moi est la réponse »*, pour que `controlOf` ne redemande pas sa classe et ne jette pas le pli | `hero-power.test.ts` — le Prêtre endort le héros Mage : celui-ci ne tient plus rien, le Prêtre n'est plus en échec, et il **gagne par le mat**. Et la Dissipation sur un héros, qui tombait pareil |
| 2 | **`cannotWalk` n'était pas branché sur le mat.** `canLeave()` lisait `frozen` et pas `rooted`, donc le Druide ne matait jamais | Une ligne : `frozen(…) \|\| rooted(…)` | `hero-power.test.ts` — la même position deux fois, `cannotAct` et `cannotWalk`, mat dans les deux cas ; et sans rien de posé, **pas** de mat, pour que la paire dise quelque chose |
| 3 | `Docs/moteur/reference.md:140` disait qu'un héros ne frappe rien depuis une forteresse | Réécrit : il y frappe ce que sa classe atteint **au-delà de ses voisines** — un Chasseur tire par-dessus le mur, un Guerrier n'y frappe rien | le test de forteresse de la story, qui disait déjà le contraire du document |

## Les quatre majeurs

| # | Ce qui était cassé | La réparation |
|---|---|---|
| 4 | **La carte qui allonge une portée n'atteignait pas un héros** — même racine que le bloquant 1. `hunters-eye` sur un héros Chasseur qui avait tourné : acceptée, cristaux dépensés, **rien**. Sur un qui n'avait pas tourné : `badChoice`. Deux réponses opposées | Le pli corrigé règle la première ; `spell.ts` lit maintenant `reachOf(unit)` au lieu de la portée écrite, ce qui règle la seconde. **Deux tests** : la carte allonge un héros Chasseur, et elle est refusée sur un héros sans pouvoir |
| 5 | **Seule l'action `face` avait été réparée, pas l'effet de carte.** Second souffle répondait `nothingToTurn` sur un héros Chasseur | `spell.ts` lit le pouvoir du héros, comme l'action. **Deux tests** : il tourne un héros Chasseur, et il refuse un héros Mage et un héros sans classe |
| 6 | **Le balayage du Guerrier ne se jouait pas en ligne de commande** — `attack:d4:d5:e5` était refusé, et `Docs/commandes.md` documentait ce refus comme correct | `scripts/actions.ts` passe les cases qui suivent ; `Docs/commandes.md` décrit la syntaxe et la vraie erreur. Et `text.ts` **imprime les cases balayées** dans un refus, qui n'en montrait qu'une. Joué pour de vrai : `npm run match` → *« king kills orc on d5 / king kills pike on e5 / lower spends 1 activation »* |
| 7 | `Docs/moteur/reference.md` §2 ne disait nulle part que la classe l'emporte sur la forme écrite | Un encadré : `star:4` sur un Prêtre donne **8** cases, `ray:7:e` sur un Mage **16**, et la **seule** chose relue sur ce qui est écrit est la direction |

## Les dix mineurs

| # | Ce que j'ai fait |
|---|---|
| 8 | `POWER_KINDS` entre au §8 de la référence *(3 : `kills` `sleeps` `roots`)* **et** dans la liste que le test confronte |
| 9 | Le commentaire de `hero-class.ts` disait l'inverse de son code. Réécrit : les formes **sont** écrites en clair, et pourquoi — importer la valeur `STAR` ferait un vrai cycle, puisque `board/control.ts` importe `powerOf` de ce dossier |
| 10 | `POWER_OF` rejoint `HOOKS_OF` dans la liste interdite : l'import profond passait sans que personne le voie |
| 11 | Les **quatre lignes périmées** de la table « Les tests » de la story portent les bons chiffres, avec un ⛔ qui dit d'où elles venaient |
| 12 | Les chiffres de couverture du compte rendu sont corrigés, et refaits après la dernière modification |
| 13 | Les deux « épingler » de la story sont remplacés par *« un test qui échoue si… »* |
| 14 | **Un héros lit le sol sous lui comme n'importe qui** — un Guerrier sur `range-up-1` tient 16 cases, sur `range-down-1` il n'en tient **aucune**. Conséquence que personne n'avait mesurée : un test l'écrit en clair, pour que la changer soit une décision et pas un accident |
| 15 | La citation est sourcée dans la story *(décision 1)* |
| 16 | Un seul numéro d'ADR dans `no-class-names.test.ts` : **ADR-05**, avec la phrase de l'ADR |
| 17 | Les deux lignes vides sont parties, et les **deux** entrées `power` du glossaire se renvoient l'une à l'autre |

## Ce que la relecture a confirmé, et que je ne referai pas

- **Le garde-fou ADR-05 n'a rien perdu.** Le relecteur a écrit du code hors du dépôt pour le vérifier : les six noms de classe sont attrapés partout, et il a donné `SLEEPS` au Voleur **sans toucher une ligne hors de `classes/`**. Mon doute n° 1 était infondé.
- **26 lignes cassées sur 28 réveillent un test** ; les 2 autres sont des réécritures qu'aucun test ne peut distinguer.
- La base à `d33106e` est **1699 tests**, donc la story en apporte **+45** après les corrections.

## Ce qui reste dehors, et c'était déjà le cas

- **Le pouvoir du Voleur** — son poison tue à une date, et rien ne sait faire ça. Story 3.18.
- **Les six traits**, dont la charge du Guerrier qui doit emmener son coup. Story 3.17.
- **La carte *Racines* dans `packages/cards/druid.json`.** Elle n'existe que comme donnée d'essai dans `modifier.test.ts`. ⚠️ **Et le relecteur a corrigé une affirmation du compte rendu** : le `turns: 2` de cette carte a été écrit **par cette story**, il ne vient donc pas d'une carte qui existait avant. La durée est maintenant tranchée par l'utilisateur, pas déduite d'une carte.

---

# Seconde relecture — le 2026-10-17, six constats neufs

**Verdict de départ : ⚠️ CONFORME AVEC RÉSERVES.** Les dix-sept premiers constats sont vérifiés traités un par un, aucun écarté. Six neufs, dont **un seul touche le code**. Tous traités.

| # | Ce qui a été trouvé | Ce que j'en ai fait |
|---|---|---|
| **N1** 🟠 | **`match/text.ts:214` — ma correction n'était prouvée par aucun test.** J'avais écrit qu'un refus d'attaque imprime toutes les cases visées ; le relecteur a retiré la ligne et les 1744 tests sont restés verts. La branche était exécutée *(d'où les 100 %)*, le comportement non | Le test de `text.test.ts` lit maintenant la phrase **en clair** : *« refused attack e2 e3 f3 d3 by lower »*. **Vérifié en cassant la ligne exprès** : un test échoue, et la ligne est remise par copie de fichier |
| **N2** 🟡 | Ma correction du constat 11 avait **coupé la table « Les tests » en deux** : le ⛔ était inséré au milieu, et les six dernières lignes devenaient une seconde table sans en-tête | La table est d'un seul tenant, le ⛔ est passé dessous |
| **N3** 🟡 | **Deux versions du même incident** : « une passe sur neuf » dans le fichier, « une passe sur six » dans ce que j'avais rapporté | Une seule version, et **l'explication** : c'était un `npm test` lancé au milieu d'une modification, moteur à jour et document pas encore. Le relecteur l'a reproduit à volonté |
| **N4** 🟡 | **Trois contradictions internes** : 34 contre 38 tests, et mon écart 1 disait encore « décision prise seule », « à confirmer », `UNTIL_HIS_NEXT_TURN`, et « le chiffre que *Racines* imprime déjà » — les quatre démentis par mes propres lignes plus bas | L'écart 1 porte la décision du 2026-10-17 et dit **ce que j'avais faux** : *Racines* n'existe pas comme carte, son `turns: 2` a été écrit par cette story |
| **N5** 🟡 | La table « Les fichiers livrés » était celle du 2026-10-16 : **six fichiers manquaient**, et `Unit.inForce` — le cœur de la réparation — n'y figurait nulle part | Les six y sont, et `Unit.inForce` a sa ligne |
| **N6** 🟡 | La story portait ✅ DONE sous un chapeau qui disait **« Rien n'est codé »** | Le chapeau dit ce qui s'est passé, et à quelles dates |

## Ce que cette passe m'apprend, et que je ne referai pas

**J'ai marqué les trois fichiers DONE avant d'avoir identifié quatre échecs.** C'est la vraie faute de cette passe, et elle n'est dans aucun des six constats : clore une relecture **constate un fait vérifié**, et un échec qu'on n'a pas lu n'en est pas un. Les statuts sont donc repassés 🔨 le temps de traiter N1 à N6.

**Et une correction annoncée sans test n'est pas une correction.** N1 est exactement ça : la ligne était juste, la phrase du compte rendu était vraie, et rien ne l'aurait retenue.

## Les mesures, reprises après N1 à N6

| Commande | Résultat |
|---|---|
| `npm test` | **1744 tests · 42 fichiers · 0 échec** |
| `npm run coverage` | **100 %** — 3124 · 2120 · 463 · 2689 |
| `npm run typecheck` · `npm run typecheck:engine` | 0 erreur |
| `npm run check-cards` | aucun problème |

## Ce que la relecture a confirmé

- **`Unit.inForce` est sain** : trois lignes dans tout le dépôt, il ne peut pas atteindre le plateau imprimé, la notation ne peut ni l'écrire ni le relire, et **cinq lignes cassées sur cinq réveillent un test**.
- **Les trois mesures que j'annonçais sont conformes**, rejouées : le Prêtre gagne par le mat, le Druide mate, et le balayage se joue à la table — avec une case de trop refusée par **le moteur**, pas par le lecteur de ligne de commande.
- **Sur 14 lignes cassées de plus, 13 réveillent un test** ; la quatorzième ne peut pas l'être.
- ⚠️ **Un piège de mesure à retenir** : pour voir qu'une carte allonge la portée d'un héros, il ne faut pas le poser en `d4` — le bord du plateau masque le gain. `d1` ou `a4`.
