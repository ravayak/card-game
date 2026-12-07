# Compte rendu — STORY 3.17 · Le pas des héros

## Statut : ✅ **DONE** — relecture close le 2026-10-18, en trois passes et 26 constats

> **L'état final, mesuré :** `npm test` **1770 tests · 42 fichiers · 0 échec** *(cinq lancements)* · `npm run coverage` **100 % — 3164 · 2159 · 469 · 2724** · les deux `typecheck` à **0 erreur** · `npm run check-cards` propre.
>
> **26 constats sur trois passes — 18, 8, 0 — tous traités, un seul écarté avec sa raison** *(`stepsOf` reste dans `check.ts`)*. Les lignes qu'on pouvait casser sans qu'aucun test ne s'en aperçoive : **4** à la première passe, **2** à la seconde, **0** à la troisième. Dix-huit lignes cassées sur les six endroits où cette story pose une règle neuve, dix-sept réveillent un test, et la dix-huitième est une ligne qui ne fait rien — mesuré sur 448 cas, pas raisonné.
>
> **Au commit** : `feat` touchant `packages/engine` → **MINOR, `0.27.0` → `0.28.0`**.
>
> **Les deux leçons de cette relecture sont devenues des règles du projet**, parce qu'elles valent plus que la story : *« une décision de l'utilisateur s'écrit là où on peut la retrouver »* dans [`story-workflow.md`](../../.claude/rules/story-workflow.md), et *« une règle neuve se teste avant d'être vérifiée à la main »* dans [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).

## En une phrase

Les trois traits qui touchent le déplacement sont dans le moteur — le Mage **saute**, le Chasseur **marche deux fois**, le Guerrier **frappe en chargeant** — et le calcul du mat a été rouvert pour que le premier soit possible.

## Les fichiers livrés

### Le moteur

| Fichier | Ce qu'il fait maintenant |
|---|---|
| `packages/engine/src/board/geometry.ts` | **`within(square, steps)`** — les cases à N pas de héros, comptées comme un héros marche : `within(d4, 2)` est le bloc de cinq sur cinq *(24 cases)*, **pas** une étoile de 2 *(16)* |
| `packages/engine/src/classes/hero-class.ts` | `Hooks` passe de deux crochets à **sept** : `chargeCarriesItsBlow`, `stepsUpTo`, `jumps`, `groundNeverHolds`, `walksAgainAway` s'ajoutent aux deux anciens |
| `packages/engine/src/board/check.ts` | **`stepsOf(hero)`** — où son pas peut se poser, lu sur sa classe. `escapesOf` part de là au lieu des huit voisines. ⚠️ L'échange du Voleur et l'Escorte qui s'écarte restent à **une** case : leurs deux règles disent « voisine » |
| `packages/engine/src/match/activation.ts` | le pas d'un héros part de `stepsOf` · le sol ne retient pas le Mage · le second pas du Chasseur · la charge qui emmène son coup · **`sweptWith`**, qui tire les autres cibles d'un balayage |
| `packages/engine/src/match/end-of-turn.ts` | `canLeave` lit `groundNeverHolds` — **la même lecture que `move`**, ou le Mage serait déclaré mat sur une case qu'il peut quitter |
| `packages/engine/src/match/match.ts` · `turn.ts` | deux listes sur `SideState`, vidées au début du tour : **`walkedAgain`** *(le second pas est pris)* et **`mayStrikeFree`** *(la charge a payé le coup)* |
| `packages/engine/src/match/action.ts` · `event.ts` · `text.ts` | **`also` disparaît** de l'action `attack`, et le refus **`tooManyTargets`** avec lui — on repasse de 31 refus à 30 |
| `packages/engine/src/cards/target.ts` | `farther` est exporté : « plus loin de **chaque** ennemi » avait déjà sa définition, le Chasseur la réutilise au lieu d'en écrire une seconde |
| `scripts/actions.ts` | `attack:` reprend **deux** cases et deux seulement |

### Les tests

| Fichier | Quoi |
|---|---|
| `packages/engine/src/match/hero-power.test.ts` | **49 tests** — les trois traits, et le balayage réécrit autour du tirage |
| `packages/engine/src/board/geometry.test.ts` | `within` : égal à `neighbors` à un pas, et les quatre chiffres du mat écrits en clair |
| `packages/engine/src/board/mate-positions.test.ts` | le Mage s'échappe de la position de l'Epic 2, **et il coûte une unité de plus à mater** — le même couple que le Voleur avait déjà |
| `packages/engine/src/match/end-of-turn.test.ts` · `activation.test.ts` · `turn.test.ts` · `text.test.ts` · `play.test.ts` · `scripts/board-views.test.ts` | ce que les changements ci-dessus déplacent |

### La documentation

`Docs/interface.md` *(**neuf** — la règle du clic unique, le trait passif, le journal des décisions)* · `Docs/moteur/reference.md` *(§2, §3, §4, §8 — comptes **mesurés**)* · `Docs/PRD.md` *(§5.1)* · `Docs/classes/README.md` et **cinq** fiches — `warrior`, `hunter`, `mage`, `priest`, `druid` ; **`thief.md` n'a pas changé** · `Docs/commandes.md` · `.claude/rules/language.md` · `.claude/rules/parler-clair.md`.

**Et trois fichiers que la table ci-dessus ne nommait pas** *(relevé à la relecture)* : les trois réexports `board/index.ts`, `cards/index.ts` et `match/index.ts`. Plus **deux documents de la story 3.13** — `STORY-3.13-….md` et `HANDOVER-STORY-3.13.md` — qui ne portent que des **liens** : la 3.17 a été renommée et coupée en deux, donc leurs renvois pointaient vers un fichier qui n'existe plus.

## Les mesures — prises en dernier

| Commande | Résultat |
|---|---|
| `npm test` | **1760 tests · 42 fichiers · 0 échec** *(compté par `npx vitest run --reporter=json`)* |
| `npm run coverage` | **100 %** — statements 3163/3163, branches 2155/2155, functions 469/469, lines 2723/2723 |
| `npm run typecheck` · `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** |

Les listes fermées, mesurées et non recomptées : **10** actions · **30** refus · **46** événements · **6** changements.

## Ce que chaque trait donne, relevé

| | Mesuré |
|---|---|
| **Mage**, encerclé par ses huit propres corps | **16** sorties, là où tout autre héros en a **0** |
| **Mage**, sur une case chère à quitter *(3)*, une activation par tour | il part au **premier** tour ; un Guerrier y met **trois** |
| **Mage**, position de mat de l'Epic 2 | il s'en va par `h7`, en sautant son propre garde sur `h6` — et il faut **une unité de plus** pour le mater |
| **Chasseur**, second pas | `moved` **sans aucun `activationsSpent`** : rien n'est dépensé, donc rien n'est dit |
| **Chasseur**, second pas qui ne s'éloigne pas de tous | `alreadyMoved` |
| **Guerrier** charge puis frappe | `moved · activationsSpent`, puis `killed` **seul** — et il survit à la fin de son tour |
| **Balayage** sur trois ennemis | `killed · killed · activationsSpent`, **un** tirage compté ; deux parties sur la même graine donnent la même position |
| **Balayage** avec le héros d'en face voisin | il peut être tiré, et la partie finit sur `heroDied` |

## Les écarts par rapport à la story

1. **Deux listes neuves sur `SideState`, pas une.** La story annonçait trois traits sans dire ce qu'ils coûteraient en mémoire. `walkedAgain` et `mayStrikeFree` s'ajoutent à `movedThisTurn`, `mayWalkAgain` et `usedPowerThisTurn`. ⚠️ **`mayWalkAgain` ne pouvait pas servir** : un pas offert par le Héraut coûte une activation, celui du Chasseur n'en coûte aucune — les fondre aurait rendu le cadeau du Héraut gratuit.

2. **L'ordre des refus a changé, deux fois.** Pour le pas comme pour le coup, la pièce est désormais demandée **avant** les activations. Il le fallait : savoir si un geste est gratuit demande de savoir à qui il est, et refuser le Chasseur pour un compteur vide lui retirerait son trait exactement quand il sert. Les deux tests qui tenaient l'ancien ordre portent la raison du changement.

3. **Un geste gratuit n'émet plus `activationsSpent` du tout.** Ni le second pas du Chasseur, ni le coup d'après une charge. Dire « 0 activation dépensée » se lirait comme une activation partie. **La story ne le prévoyait pas.**

4. **`also` et `tooManyTargets` sont retirés**, défaisant une partie de la story 3.13 commitée la veille *(`3e1253a`)*. C'est la conséquence de la règle du clic unique, actée le 2026-10-17 — elle est dans la story, section « Un morceau du Guerrier est à reprendre ».

5. **La position de mat de l'Epic 2 n'est plus un mat pour le Mage.** La story disait *« aucun test de mat existant ne doit changer de résultat »* : **un a changé**, et c'était inévitable — c'est précisément ce que le trait fait. Les cinq autres classes y sont toujours matées, et le test porte maintenant le couple que le Voleur avait déjà : *il s'échappe* / *une unité de plus et il est mat*.

6. **Le trait du Druide et celui du Prêtre ont changé le 2026-10-17**, pendant cette story, et sont partis en 3.18 : la conversion du Prêtre devient une carte *(elle ne pouvait pas se jouer à l'écran)*, et la pousse du Druide est remplacée par « il traverse les forêts sans rien payer ».

## Ce que j'ai vérifié moi-même, et comment

- **`within` contre les quatre chiffres de la story** : 24 au centre, 14 au bord, 8 dans un coin, 48 à trois pas. Les quatre tombent juste, et ils sont écrits en clair dans le test — jamais relus depuis le code.
- **`within(square, 1)` est exactement `neighbors(square)`**, vérifié sur cinq cases dont les coins et les bords. C'est ce qui garantit que rien n'a bougé pour les cinq autres classes.
- **Les trois fichiers de mat** — `mate-positions.test.ts`, `check.test.ts`, `end-of-turn.test.ts` — ont été lancés après chaque étape, et seuls les deux endroits qui parlent du Mage ont changé.
- **Une ligne morte trouvée par la couverture** : `sweptWith` avait deux gardes pour la même chose. Retirée, pas testée.

## Ce sur quoi je demande au relecteur d'insister

1. **L'écart 5 — un mat a changé de résultat.** C'est la promesse la plus forte de la story, et elle n'est pas tenue à la lettre. Je crois que c'est juste *(le trait est fait pour ça)*, mais c'est au relecteur de dire si la façon dont je l'ai consigné suffit.

2. **`charged` dans `move()`** : je demande deux fois `escapesOf(unit, board)` pour distinguer une vraie charge d'un pas ordinaire sur une case permise. C'est correct mais c'est un calcul refait, et la condition est subtile.

3. **Le tirage du balayage et le rejeu.** `sweptWith` avance `match.draws`. Une partie rejouée doit tirer pareil — un test le dit, mais il compare deux parties neuves, pas un vrai rejeu par `npm run replay`. **À éprouver.**

4. **`stepsOf` est dans `board/check.ts`**, à côté de `escapesOf`. Est-ce sa place, ou appartient-il à `board/movement.ts` ?

5. **Le second pas du Chasseur et les Escortes.** Il peut en emmener avec son pas gratuit : je ne l'ai ni interdit ni testé, et je ne sais pas si c'est voulu.

## Ce qui n'a pas été fait

- **Les trois autres traits** — l'aura du Prêtre, la forêt du Druide, le poison du Voleur. Story [3.18](./STORY-3.18-le-poison-l-aura-et-la-foret.md).
- **Le Double du Mage**, qui attend la story 3.14, et le **Clignotement**, que le trait du Mage condamne : il reste en données.

---

# Ce que la relecture du 2026-10-17 a trouvé, et ce que j'en ai fait

**Dix-huit constats — trois bloquants, six majeurs, neuf mineurs — et deux décisions de l'utilisateur. Tous traités, aucun écarté.**

> **Le relecteur a nommé le dénominateur commun, et il avait raison** : les quatre lignes qu'on pouvait casser sans qu'un test s'en aperçoive étaient **les quatre endroits où cette story tient une règle neuve** — le trait du Mage, le mat qu'il change, le tirage du balayage et le pas gratuit du Chasseur. Chacun marchait ; aucun n'était prouvé.

## Les deux décisions de l'utilisateur

| | Ce qui a été tranché | Ce que j'ai fait |
|---|---|---|
| 1 | **C'est le critère de la story qui est faux, pas le code** : deux positions de mat changent, et il faut dire lesquelles et pourquoi | La section « Le morceau dangereux » porte un encadré ACTÉ qui nomme les deux endroits, et « Comment on sait que c'est fini » est réécrit. Les tests neufs restent : ils prouvent les **deux** sens — il s'échappe, *et* une unité de plus le mate |
| 2 | **Les treize décisions qui lui sont attribuées sont bien les siennes** | Rien à changer |

## Les deux bloquants

| # | Ce qui était cassé | La réparation | Ce qui le tient |
|---|---|---|---|
| 1 | **Le second pas du Chasseur sortait d'un marais pour rien**, alors que la décision du 2026-10-17 écrite dans la story dit l'inverse — et le commentaire du crochet affirmait le contraire de son propre code. Il recevait ainsi le trait du Druide dans une version **plus forte** : tous les terrains | Le pas n'est gratuit que **sur une case ordinaire** : `free = second && retreats && needed === ONE_ACTIVATION`. Au-dessus, le sol le retient comme tout le monde et il paie | mesuré : sur une case qui coûte 3 à quitter, son second pas répond **`notEnoughActivations`** |
| 2 | **Le balayage était refusé quand le moteur tirait une pièce abritée** — et de façon déterministe s'il n'y avait qu'un autre ennemi à portée : le Guerrier ne pouvait **jamais** frapper. Une forteresse posée à côté de lui lui retirait son attaque | `sweptWith` ne tire que parmi les pièces que le coup **peut** frapper. Le moteur nomme ces cases-là, pas le joueur : lui en donner une qu'il doit refuser jetterait un clic légal | mesuré sur une forteresse à portée : `killed · activationsSpent` |

## Les six majeurs

| # | Ce qui a été fait |
|---|---|
| **4** | **Le crochet `jumps` n'était lu par personne** — on pouvait le mettre à `false` et le Mage sautait toujours, parce que le saut tombe de la géométrie de `within`. **Retiré.** Un mot qu'aucune règle ne lit est un mot qui ment, et trois documents le répétaient |
| **5** | **La ligne de `canLeave` qui décide un mat** est tenue : un Mage en échec sur une case qui coûte 3 n'est **pas** mat, un Guerrier au même endroit l'est. Vérifié en retirant la ligne : le test échoue |
| **6** | **Rien ne prouvait que le balayage tire.** Mon test comparait deux parties neuves — il prouvait qu'une fonction pure est pure. Le neuf nomme la pièce tirée **par graine** : la graine 0 tire `alpha`, la graine 2 tire `omega`. Vérifié en remplaçant le tirage par « toujours le premier » : **un** test échoue — un seul `it`, à trois assertions |
| **7** | **Les trois tests promis sont écrits** : le Mage acculé dans un coin *(8 cases de fuite, et une position qui le mate quand même)*, le Mage qui franchit un bois, un sol muré et un ravin **sans pouvoir s'arrêter sur le sol muré**, et le Guerrier qui charge sans frapper et **meurt** |
| **8** | **Les deux listes vidées au début du tour** sont tenues. ⚠️ Celle du Guerrier est écrite **sur l'état** et non jouée, pour une raison qui mérite d'être sue : un Guerrier qui charge sans frapper est en échec à la fin de son tour et **meurt**, donc aucun chemin de partie ne fait survivre `mayStrikeFree` à un tour. La ligne est réelle, le test la tient. Vérifié en cassant les deux : deux tests échouent |
| **9** | **Le pas gratuit n'emmène plus d'Escorte.** Avant, il en déplaçait **deux** dans le tour pour une seule activation. ⚠️ **Cette ligne disait « tranché par l'utilisateur le 2026-10-17 » sans que la décision existe nulle part dans le dépôt** — elle ne vivait que dans une question posée en session, donc invérifiable pour qui lit les fichiers. La question et la réponse sont maintenant dans la story, et le commentaire du code y renvoie *(seconde passe, constat 19)* |

## Les neuf mineurs

| # | Ce que j'ai fait |
|---|---|
| 10 | **Le poison du Voleur pointait encore vers la 3.17** à dix endroits, dont **deux noms de tests**. Tous redirigés vers la 3.18 |
| 11 | `Docs/interface.md` décrivait comme à faire ce que la story venait de faire. Réécrit au passé, et il dit maintenant que le tirage **n'offre jamais une pièce que le coup refuserait** |
| 12 | L'en-tête de `hero-class.ts` disait *« Two hooks today »* devant six crochets, et annonçait quatre traits qui n'existent plus. Réécrit |
| 13 | La table « Les fichiers livrés » annonçait **six** fiches de classe : il y en a **cinq**, et cinq fichiers manquaient. Corrigée ci-dessus |
| 14 | L'assertion du message « case manquante » est revenue à côté de celle de la case en trop |
| 15 | La story enfreignait l'entrée que j'avais ajoutée à `parler-clair.md` le même jour *(« le prix de sa case »)*, et le compte rendu employait « épinglaient ». Les deux réécrits |
| 16 | **`stepsOf` reste dans `check.ts`** — le relecteur a vérifié que `movement.ts` n'est pas sa place non plus *(c'est la marche d'un minion)* et conclut que le coût d'un troisième fichier dépasse le gain. Signalé, pas corrigé |
| 17 | `within` est remis dans l'ordre alphabétique des réexports |
| 18 | La story disait **quatre** lecteurs de `escapesOf` : il y en a **cinq**, la vue `escapes` de `npm run show-board` était oubliée. Corrigé |

## Les mesures, reprises après les dix-huit

| Commande | Résultat |
|---|---|
| `npm test` | **1768 tests · 42 fichiers · 0 échec** *(1760 avant la relecture)* |
| `npm run coverage` | **100 %** — statements 3164/3164, branches 2159/2159, functions 469/469, lines 2724/2724 |
| `npm run typecheck` · `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** |

Le fichier de la story porte **57 tests**.

## Ce que je retiens

**Une règle neuve qui marche n'est pas une règle prouvée.** Les quatre lignes que le relecteur a cassées sans réveiller personne étaient toutes des règles de cette story, et j'avais mesuré chacune **à la main** — les relevés du compte rendu sont tous justes, et c'est précisément ce qui m'a donné la fausse assurance. Une mesure faite une fois n'est pas un test.

---

# Seconde passe de relecture — le 2026-10-18, huit constats neufs

**La review a été rouverte : mon ✅ DONE n'était pas justifié.** Trois bloquants, un majeur, quatre mineurs. Tous traités.

> ### ⛔ Le constat qui fait mal, et il est juste
>
> **Mes deux réparations de bloquants n'étaient tenues par rien.** Le relecteur les a cassées toutes les deux, et les 1768 tests sont restés verts.
>
> Et ce sont **exactement** les deux seules lignes de mon tableau où j'avais écrit *« mesuré »* au lieu de *« un test »* — alors que ma propre conclusion disait, mot pour mot : *« une mesure faite une fois n'est pas un test »*. Je l'ai écrite et je ne l'ai pas appliquée aux deux endroits où elle comptait le plus.

## Les trois bloquants

| # | Ce qui manquait | Ce que j'ai fait | Vérifié en cassant |
|---|---|---|---|
| **20** | **Rien ne tenait le Chasseur retenu par le sol.** Aucun test ne mettait un Chasseur sur une case difficile à quitter — `cost-3` n'existait que pour le Mage | Un test qui le pose sur une case qui coûte 3 : son second pas, même en s'éloignant de tous, répond **`notEnoughActivations`** — et le même pas, depuis une case ordinaire, ne coûte rien | ✅ `&& needed === ONE_ACTIVATION` retiré → **1 test échoue** |
| **21** | **Rien ne tenait le filtre du tirage.** Le cas déterministe — un seul autre ennemi, abrité — n'était couvert par rien | Un test avec un abrité **seul** à portée : le coup part, l'orc meurt, l'abrité est intact, et **aucun tirage n'est compté** | ✅ `protects !== true` retiré → **1 test échoue** |
| **19** | **Une décision attribuée à l'utilisateur, introuvable dans le dépôt** — le pas gratuit qui n'emmène pas d'Escorte | ⚠️ **La décision est réelle** : je lui ai posé la question en session, et il a choisi *« Non — le pas gratuit n'emmène personne »*. **Mais elle ne vivait que là**, donc invérifiable pour un relecteur qui lit les fichiers. Elle est maintenant **dans la story**, avec la question telle que posée, et le commentaire du code y renvoie. Le code ne change pas |

**Ce que je retiens du 19**, et c'est plus utile que l'incident : *une attribution invérifiable vaut une attribution fausse*. Écrire « tranché par l'utilisateur » sans que le dépôt en porte trace met le relecteur devant un mur, et après trois vrais précédents la bonne foi ne suffit plus — c'est la trace qui compte.

## Le majeur et les quatre mineurs

| # | Ce que j'ai fait |
|---|---|
| **22** | **`jumps` subsistait dans deux documents** — le glossaire et la fiche du Mage — alors que le crochet n'existe plus. Mon compte rendu disait *« trois documents le répétaient »* et je n'en avais corrigé qu'un. Les deux sont à jour, et le glossaire dit maintenant **pourquoi** il n'y a pas de crochet |
| **23** | *« deux tests échouent »* pour le tirage : il y en a **un**, à trois assertions. Corrigé |
| **24** | **La story se contredisait sur le mat** : son encadré ACTÉ nomme les deux positions qui changent, et sa table des tests exigeait toujours *« exactement le même résultat »*. La ligne est réécrite |
| **25** | *« The seven hooks »* au-dessus d'un test nommé *« answer the six hooks »* — le constat 12 qui se rejouait deux lignes plus bas. Corrigé |
| **26** | **Un dixième renvoi du poison du Voleur vers la 3.17**, là où j'avais écrit *« tous redirigés »*. Neuf sur dix |

## Les mesures, reprises

| Commande | Résultat |
|---|---|
| `npm test` | **1770 tests · 42 fichiers · 0 échec** *(1768 avant cette passe)* |
| `npm run coverage` | **100 %** — 3164 · 2159 · 469 · 2724 |
| `npm run typecheck` · `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** |
