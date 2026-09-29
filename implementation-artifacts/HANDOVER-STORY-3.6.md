# Compte rendu — STORY 3.6 · Les cartes communes, et la direction des tireurs

*Story : [`STORY-3.6-les-cartes-communes.md`](./STORY-3.6-les-cartes-communes.md) · écrit le 2026-09-29, avant toute relecture.*

## Statut : ✅ **DONE** — relecture close le 2026-09-29, les 16 défauts traités

**État final mesuré** *(après corrections)* : `npm test` **1134 tests, 1134 passent**, 34 fichiers · `npm run coverage` **100 %** *(2014/2014 · 1369/1369 · 311/311 · 1741/1741)* · les deux `typecheck` à **0 erreur** · `npm run check-cards` : `no problem in 13 cards`, code **0**.

Ce que la relecture a coûté est en bas, section **« La relecture, et ce qu'elle a coûté »**.

## En une phrase

Treize des dix-sept cartes communes sont des données, **chacune jouée par un test**, et un tireur peut enfin choisir la direction dans laquelle il tire — ce qui a demandé de réparer trois trous du moteur, dont un qui abîmait la partie en silence.

## Les trois trous, mesurés avant d'être réparés

Je les ai trouvés en écrivant les treize cartes et en les donnant au moteur, pas en relisant du code.

| # | Ce qui se passait | Comment je l'ai constaté |
|---|---|---|
| **1** | **Un Archer gardé en main était injouable.** Le moteur cassait la partie : `archer prints a ray, which needs a facing: it cannot be summoned`. Trois cartes sur dix-sept étaient dans ce cas — Archer, Frondeur, Arquebusier | En jouant la carte depuis la main, dans un test jetable |
| **2** | **Un tireur déjà posé ne pouvait pas changer de direction.** Aucune action pour ça. Un archer posé au tour zéro vers le nord tirait vers le nord jusqu'à la fin de la partie | En cherchant l'action dans `ACTIONS` : il y en avait sept, aucune ne tournait |
| **3** | **Second souffle joué sur un piquier abîmait la partie.** La carte était acceptée, l'effet posé, et le plateau écrit `c2:pike@lower/cross:1:e` — une croix portant une direction qu'elle ne peut pas lire. **Toute lecture du contrôle cassait ensuite**, donc la partie était morte à partir de là | En jouant la carte sur un piquier, puis en lisant le contrôle du camp. `RangeError: the cross shape takes no facing` |

Le troisième est le plus grave des trois : ce n'était pas une fonctionnalité manquante, c'était un **défaut du code déjà commité**, et un test existant **épinglait le comportement fautif** — il affirmait que le plateau devait revenir avec `{ shape: 'cross', range: 1, facing: 'e' }`.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/cards/generic.json` | Les **treize cartes**, en données. Une carte était là avant, le Piquier |
| `packages/cards/generic.test.ts` | **22 tests** *(20 à la livraison)* : le validateur, les identifiants **lus dans le document**, les prix en clair, et **chaque carte jouée pour de vrai** |
| `packages/engine/src/match/activation.ts` | `face(match, action)` — tourner un tireur, contre une activation |
| `packages/engine/src/match/action.ts` | L'action `face`, et `playCard` qui porte une `facing?` |
| `packages/engine/src/match/event.ts` | Trois refus : `nothingToTurn`, `unknownFacing`, `noFacingGiven` |
| `packages/engine/src/match/play.ts` | L'aiguillage : trois choses qu'une activation achète, plus deux |
| `packages/engine/src/match/spell.ts` | La direction contrôlée **une fois**, avant tout effet ; l'invocation qui la pose ; et le trou n° 3 fermé |
| `packages/engine/src/match/text.ts` | Les mots des trois refus, et l'action écrite en clair |
| `packages/engine/src/cards/problems.ts` | `needsAFacing` **retiré** — dix-huit noms au lieu de dix-neuf |
| `packages/engine/src/match/caught-first.test.ts` | Une phrase de moins : celle que le moteur ne dit plus |
| `scripts/board-views.ts` · `board-views.test.ts` | `face:c2:n` dans `npm run show-board play` |
| `Docs/cartes-communes.md` | La colonne « Dépl. » de la cour, la règle de la direction, la Tour de guet sous une pièce |
| `Docs/PRD.md` · `Docs/commandes.md` · `.claude/rules/language.md` | Le prix du changement de direction dit en clair, le message d'erreur neuf, le glossaire |
| `planning-artifacts/EPIC-03-cartes.md` | Le découpage revu : une 3.7 neuve, deux stories décalées |

## Les mesures annoncées

Prises **en dernier**, après la dernière modification.

| Commande | À la livraison | **Après les corrections de la relecture** |
|---|---|---|
| `npm test` | 1129 tests, 1129 passent | **1134 tests, 1134 passent**, 34 fichiers |
| `npm run coverage` | 100 % — 2014 · 1369 · 311 · 1741 | **100 %** — 2014/2014 · 1369/1369 · 311/311 · 1741/1741 |
| `npm run typecheck` | 0 erreur | **0 erreur** |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** |
| `npm run check-cards` | code **0**, 13 cartes | **idem** |

La suite en comptait **1103** à la fin de la 3.5 : la story ajoute **31 tests** en tout — 26 à la livraison, 5 de plus aux corrections. Ventilation, mesurée avec `npx vitest run --reporter=json` :

| Fichier | Avant → après |
|---|---|
| `packages/cards/generic.test.ts` | 2 → **20** *(+18)* |
| `match/activation.test.ts` | 86 → **93** *(+7)* |
| `match/spell.test.ts` | 48 → **49** *(+1)* |
| `match/play.test.ts` | 24 → **24** *(les deux listes épinglées mises à jour, pas de test neuf)* |
| `scripts/board-views.test.ts` | 101 → **102** *(+1)* |
| `scripts/documented-errors.test.ts` | 70 → **72** *(+2 — la ligne d'erreur neuve est jouée, et sa phrase est cherchée dans la source)* |
| `cards/problems.test.ts` | 36 → **36** *(un nom retiré de la liste en clair)* |
| `match/caught-first.test.ts` | 24 → **21** *(−3 : une phrase de moins à confronter, elle n'existe plus)* |

## Les mutations rejouées

Sept, chacune appliquée par copie de sauvegarde *(jamais par `git`)*, la suite lancée, la mutation retirée.

| Mutation | Tests tombés |
|---|---|
| Tourner ne coûte aucune activation | **2** |
| On peut tourner l'unité du camp d'en face | **1** |
| Une croix accepte une direction *(le trou n° 3, réouvert dans l'action)* | **1** |
| La direction donnée en posant la carte est ignorée | **4** |
| Un tireur se pose sans que personne dise où il regarde | **2** |
| Second souffle accepte un piquier *(le trou n° 3, réouvert dans l'effet)* | **1** |
| Tourner compte comme avoir marché | **1** |

## Ce que j'ai vérifié moi-même, et comment

- **Les treize cartes, jouées une par une.** Pas « le validateur dit oui » : chaque carte est achetée, posée ou jouée, et ce que `Docs/cartes-communes.md` promet est **lu sur le plateau**. Le Frondeur tient bien `a5 b4 c3 e3 f4 g5` depuis d2 et **aucune case orthogonale** ; le Pavois est frappé **quatre fois** et ne meurt qu'au quatrième coup *(corrigé à la relecture : à la livraison je ne faisais que relire son `armor: 3`, et mon titre annonçait trois coups là où le document en compte quatre)* ; le Cavalier saute l'orc de c2 pour atterrir en c4, et l'orc est intact ; l'archer sur une Tour de guet tient six cases au lieu de quatre.
- **Le mat obtenu en tournant.** Une position construite exprès : le héros bas en a1, trois tireurs hauts, une seule case de fuite — b2. Tourner le tireur de b6 vers le sud la ferme, et `checkmate` sort au passage de main. Le test l'affirme dans les deux sens : `escapesOf` rend `['b2']` avant, la liste vide après.
- **La commande, à la main.** `npm run show-board play lower "consecrate:white,face:h2:n" "… h2:archer@lower/ray:4:e"` : la sortie dit *« lower turns archer to face n »*, *« lower spends 1 activation — 0 left »*, et la position finale porte `ray:4:n`.
- **Le trou n° 3, avant et après.** Avant : le plateau revenait avec `cross:1:e` et `controlOfSide` cassait. Après : refusé, et le plateau est **identique** à celui d'avant — un test compare les deux écritures.
- **Le compilateur m'a tenu deux fois.** Ajouter l'action a fait échouer `typecheck` dans `text.ts`, dont l'aiguillage doit être complet ; et les deux listes épinglées de `play.test.ts` *(les actions, les refus)* ont rougi. Aucune des trois n'était un test que j'avais écrit pour l'occasion.

## Les écarts par rapport à la story

1. **Aucun réglage n'a été ajouté dans `Rules`.** La story proposait de mettre le prix du changement de direction dans les réglages. Je ne l'ai pas fait : tourner coûte **une** activation, exactement comme marcher et comme attaquer, et ni l'un ni l'autre n'a de réglage. Le levier existe déjà, c'est `activationsPerTurn`. Un prix à part serait un réglage neuf, à décider le jour où on le voudra. **C'est un écart avec ma propre recommandation, pas avec une décision de l'utilisateur** — sa réponse portait sur le coût, et le coût est bien d'une activation.
2. **Le nom de problème `needsAFacing` a été retiré du validateur.** La story ne le prévoyait pas. Il existait parce que l'invocation *« n'avait personne à qui demander »* la direction. Maintenant elle a quelqu'un, donc une carte qui pose un tireur n'est plus une carte impossible : elle est parfaitement valable. Laisser ce nom aurait fait refuser l'Archer. Dix-huit noms au lieu de dix-neuf.
3. **`caught-first.test.ts` perd une phrase, pas en gagne une.** La story annonçait *« la créature ordinaire qui tire rejoint la liste »*. Elle ne pouvait pas : la phrase a **disparu du moteur**, elle est devenue un refus. Il reste **huit** phrases qu'une carte peut atteindre, dont une déclarée hors de portée du validateur. Le test qui lit la source de `spell.ts` le garde honnête : la phrase ne peut pas réapparaître en silence.
4. **Le mot `face` n'est pas un mot neuf.** L'action réutilise le mot de l'effet de carte, réexporté depuis `cards/`, plutôt que d'en déclarer un second avec la même valeur. Tourner un tireur est une seule chose, qu'une carte le fasse ou qu'un joueur le fasse, et l'événement est le même — `faced`.
5. **Le Bastion n'a pas de vitesse du tout**, plutôt qu'une vitesse de zéro. Le document écrit « 0 » dans sa colonne ; le moteur dit la même chose en ne portant pas le mot, comme le Pavois ne porte pas de portée. Un test le montre : aucune case n'est à sa portée, et marcher est refusé.

## Ce sur quoi je demande au relecteur d'insister

1. **Est-ce que tourner permet de contourner quelque chose ?** C'est le geste le plus fort du jeu — quatre cases fermées sans bouger — et il est presque gratuit à écrire. J'ai couvert : l'unité d'en face, la case vide, la pièce qui vient d'arriver, la pièce gelée, plus d'activation, une forme qui ne lit rien, une direction qui n'en est pas une. **Cherche le huitième cas auquel je n'ai pas pensé.**
   → *Réponse de la relecture : aucun huitième cas trouvé. Le relecteur a joué en plus quatre situations — marcher puis tourner, tourner deux fois, tourner le héros s'il imprime un rayon, et la mise de côté d'une case chère — et les quatre se comportent bien.*
2. **Les treize cartes disent-elles vraiment ce que le document dit ?** J'ai comparé colonne par colonne et les comptes tombent juste, mais c'est moi qui ai lu les deux. Les cases que je fais tenir à chaque carte sont écrites en clair dans le test ; **vérifie-les contre le document**, pas contre mon test.
3. **Le Bastion depuis d2 tient sept cases, pas huit** — le bord du plateau coupe son bras sud. Le test l'écrit et l'explique, mais c'est un endroit où un lecteur pressé croira à une erreur. Dis-moi si ça doit être mesuré autrement.
   → *Réponse de la relecture : la mesure depuis d2 est correcte — une carte ne se pose que dans son camp, rangées 1-2 — mais du coup le « Contrôle 8 » du document n'était mesuré nulle part. Une ligne l'a été ajoutée : depuis d4, en plein plateau, `cross:2` tient bien ses huit cases.*
4. **La direction est contrôlée dans `playCard`, avant les effets.** C'est voulu : un refus ne coûte rien puisque rien n'a bougé. Mais ça veut dire que la condition *« la carte invoque **et** sa forme lit une direction »* est écrite à un endroit et employée à un autre. Si une carte invoquait deux unités un jour, une seule `facing` ne suffirait plus. Aucune carte ne le fait, aucune n'est prévue ; je le signale plutôt que de le taire.
   → *La relecture a trouvé que la moitié « la carte invoque » n'était prouvée par rien : la retirer laissait tout vert. Un test l'épingle maintenant — une carte qui **imprime** un tireur mais **tue** avec son sort ne réclame aucune direction.*
5. **Le test du mat par changement de direction.** J'ai construit la position à la main et je l'ai vérifiée dans les deux sens. Regarde si elle prouve bien ce qu'elle annonce, ou si le mat viendrait de toute façon.
   → *Réponse de la relecture : il prouve bien ce qu'il annonce. Le mat ne vient pas « de toute façon » — b2 reste ouverte tant que le tireur de b6 regarde à l'est —, et casser la ligne qui écrit la nouvelle direction fait tomber ce test-là.*

## Ce qui n'a pas été fait

- **La Reine, le Confesseur, le Héraut, le Chambellan** — quatre des dix-sept. La Reine attend un pouvoir, les trois autres attendent la story **3.7**, ouverte dans l'epic pour eux.
- **Les noms français des cartes.** Le JSON ne porte que des identifiants ; la traduction arrive à l'Epic 4.
- **Régler les prix.** Ce sont ceux du document.
- **Le bump de version** : `0.17.0` → **`0.18.0`**, au moment de stager.

---

## La relecture, et ce qu'elle a coûté

Verdict : ⚠️ **conforme avec réserves**. Un bloquant, six majeurs, neuf mineurs. **Tous traités.**

### Le bloquant

| Défaut | Ce qui a changé |
|---|---|
| **B1 — trois cartes sur treize n'étaient pas jouées, et leurs titres disaient le contraire.** Le Pavois *« encaisse trois coups »* sans que rien ne le frappe, l'Éclaireur *« ne tient rien le tour où il a marché »* sans jamais marcher, l'Escorte *« suit son héros et s'écarte pour lui »* sans faire ni l'un ni l'autre. Le relecteur l'a prouvé en retirant les trois règles du moteur : les tests restaient verts les trois fois | Les trois sont **jouées** maintenant. L'Éclaireur marche quatre cases et ne tient plus rien, puis tient de nouveau au début de son tour suivant. Le Pavois est frappé **quatre** fois par un orc, sur quatre tours : `armorLost 2`, `armorLost 1`, `armorLost 0`, `killed`. Le héros emmène son Escorte, et le Hallebardier — mêmes huit cases, même pas — est refusé `cannotFollow` ; puis l'Escorte s'écarte, et le même coin avec un Hallebardier à sa place est un **mat** |

**Et le titre du Pavois était faux d'une unité.** Le document dit *« Dégager la ligne qu'il bloque coûte **quatre** attaques »* : trois coups partent de l'armure, le quatrième tue. Mon titre annonçait trois. Corrigé, et c'est le document qui avait raison.

**Les quatre mutations du relecteur, rejouées après correction** — toutes tombent maintenant :

| Mutation | Tests tombés |
|---|---|
| L'Éclaireur tient ses cases même après avoir marché | **1** |
| L'armure n'encaisse plus rien | **1** |
| L'Escorte ne s'écarte plus pour son héros | **1** |
| Le mot `followsHero` de la carte est ignoré | **1** |

*(La quatrième ne tombait pas au premier essai : retirer ce contrôle rend le moteur **plus permissif**, donc un pas valable passe toujours. Il fallait prouver que **le mot sur la carte** est ce qui autorise le pas — d'où le Hallebardier qu'on essaie d'emmener et qui est refusé.)*

### Les six majeurs

| Défaut | Ce qui a changé |
|---|---|
| **M1** — le glossaire listait encore `needsAFacing` parmi les `ProblemKind` | Retiré. Dix-huit noms |
| **M2** — le glossaire disait *« neuf phrases, huit devancées »* | **Huit phrases, sept devancées, la huitième déclarée**, avec la raison du changement |
| **M3** — l'en-tête de `problems.ts`, le fichier même que le lot modifie, disait encore *« nine sentences »* | **Huit et sept**, et un paragraphe qui dit pourquoi il y en avait neuf jusqu'à la 3.6 |
| **M4** — `Docs/commandes.md` montrait `no problem in 1 card` et annonçait les dix-sept pour la 3.6 | `no problem in **13** cards`, et les quatre qui manquent sont nommées avec leur raison |
| **M5** — l'action neuve n'était pas documentée : *« Sept actions existent »*, et `face` nulle part dans le tableau | **Huit actions**, une ligne complète pour `face:<case>:<direction>` avec ses huit refus, un exemple qui tourne un archer, et l'avertissement que `playCard` ne sait pas porter de direction dans la commande — donc que les trois tireurs y sont injouables depuis la main |
| **M6** — `face` lit le plateau **imprimé** et non celui en vigueur, expliqué par trois lignes de commentaire et prouvé par rien. Le relecteur a remplacé la lecture : 1129/1129 verts | Un test : un archer sous un modificateur de portée *(+2 pour un tour)* qu'on tourne garde **4** imprimé et **6** en vigueur. La mutation du relecteur fait tomber ce test-là |

### Les neuf mineurs

| Défaut | Ce qui a changé |
|---|---|
| m1 — la moitié *« la carte invoque »* de la question de direction n'était prouvée par rien | Un test : une carte qui **imprime** un tireur mais **tue** avec son sort n'a pas besoin de direction. La mutation fait tomber ce test |
| m2 — `parts.length > 2` dans la lecture de `face` n'était épinglé par rien | Une ligne de plus dans la table des messages d'erreur *(53 lignes)*, et `face:c2:n:n` est refusé. La mutation fait tomber un test |
| m3 — le commentaire disait *« four bodies »* pour une somme qui en compte cinq | **cinq** |
| m4 — le test promettait de lire le document et ne le lisait pas | Il **lit** `Docs/cartes-communes.md` : les dix-sept identifiants en sont extraits, et les quatre qui attendent sont nommés à part. Retirer une carte du document fait rougir — mesuré |
| m5 — `Docs/commandes.md` disait *« six erreurs »* | **Huit phrases, sept devancées**, et le nom du test qui les joue |
| m6 — `Docs/babylon/README.md` toujours dans l'arbre, non déclaré | **Déclaré ici** : il ne vient pas de moi, il fera son propre commit `docs:`. Voir « Ce qui ne m'appartient pas » ci-dessous |
| m7 — le remplacement de vocabulaire avait réécrit des **citations** | Les trois citations retrouvent les mots du document d'origine, avec une note qui dit que le verbe est interdit depuis, et pourquoi on ne corrige pas une citation |
| m8 — le remplacement de vocabulaire des trente vieux documents n'a rien à voir avec la 3.6 | **Commit `docs:` à part**, sans bump de version |
| m9 — le « Contrôle 8 » du Bastion n'était jamais mesuré | Mesuré depuis d4, en plein plateau : `b4 c4 d2 d3 d5 d6 e4 f4`. Les sept cases depuis d2 restent, avec leur explication |

### Ce qui ne m'appartient pas

**`Docs/babylon/README.md`** *(+177 lignes)* et la ligne « cuire » de **`.claude/rules/parler-clair.md`** viennent d'une **autre session**, sur Blender. Je les avais laissés dehors au commit de la 3.5 et je ne les ai pas déclarés dans ce compte rendu — le relecteur a eu raison de le relever. Ils feront leur propre commit `docs:`, et ils ne sont dans aucun de mes lots.

### Un point de la relecture qui corrige la story

Le relecteur note que la story 3.6 écrit, à propos du premier trou : *« le validateur accepte cette carte, et le moteur casse la partie en la jouant »*. **C'est inexact** : le validateur la refusait aussi, avec le nom `needsAFacing`. Il refusait **trop**, pas trop peu — il déclarait impossible une carte parfaitement jouable. Le problème était du côté du moteur, et c'est là que la correction a été faite. La story est corrigée sur ce point.
