# Review — STORY 3.13 : Le pouvoir de base de chaque classe

*Relu le 2026-10-17.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-17, en deux passes

**Dix-sept constats à la première passe, six à la seconde. Tous traités, aucun écarté.**

Le seul des six qui touchait le code — une correction annoncée que **rien ne prouvait** — est désormais tenu par un test qui lit la phrase en clair, et la ligne a été cassée exprès pour le vérifier. Les cinq autres étaient des documents qui mentaient : une table coupée en deux, deux versions d'un même incident, un écart périmé que mes propres lignes démentaient, une liste de fichiers livrés sans le cœur de la réparation, et un statut DONE sous un chapeau disant « Rien n'est codé ».

**Et l'échec que je n'avais pas su lire est expliqué** : un `npm test` lancé au milieu d'une modification, moteur à jour et `Docs/moteur/reference.md` pas encore. Le garde-fou faisait son travail.

| | Première passe | Après la seconde |
|---|---|---|
| `npm test` | 1734 · 0 échec | **1744 · 0 échec** |
| couverture | 3118 · 2112 · 462 · 2685 | **3124 · 2120 · 463 · 2689**, 100 % |

Le détail de chaque constat est dans [`HANDOVER-STORY-3.13.md`](./HANDOVER-STORY-3.13.md).

⛔ **Ce rapport avait été marqué ✅ DONE le 2026-10-17 ; la seconde relecture le rouvre.** Non pas parce que les dix-sept constats de la première passe seraient restés ouverts — **ils sont tous traités, et vérifiés un par un** —, mais parce que vérifier les corrections en a trouvé six autres : **un majeur** *(une correction annoncée que rien ne prouve)* et **cinq mineurs** *(une table de la story cassée, et quatre endroits où le compte rendu se contredit ou a vieilli)*. Le détail est en bas, sous **« Seconde passe — le 2026-10-17 »**.

**Ce qui n'est plus un motif de réouverture** : l'échec de tests que le développeur annonçait sans avoir pu le lire. Il est **expliqué et reproduit** — ce n'est pas une instabilité. Voir la section dédiée.

Les **dix-sept constats** sont traités, aucun écarté, et les **deux décisions** de l'utilisateur appliquées : la citation du Guerrier est sourcée dans la story, et la durée — *la pièce ne joue pas son prochain tour* — est **ACTÉE**, écrite en tours dans `Docs/classes/`.

| | Avant | Après |
|---|---|---|
| `npm test` | 1734 · 0 échec | **1744 · 0 échec** |
| couverture | 100 % — 3118 · 2112 · 462 · 2685 | **100 % — 3124 · 2120 · 463 · 2689** |
| les deux `typecheck` | 0 erreur | 0 erreur |

**Les deux bloquants avaient la même racine**, et elle est refermée : le pli du plateau part désormais de ce que la pièce **atteint vraiment** — sa classe, pour un héros — et la pièce pliée porte un mot, `Unit.inForce`, qui empêche `controlOf` de redemander sa classe et de jeter le pli. Le Prêtre qui endort le héros d'en face **gagne par le mat** au lieu de mourir ; le Druide qui immobilise un héros en échec **mate**, comme les Chaînes de givre. Chacun a le test de la position qui l'a trouvé.

Le détail de chaque constat et de sa réparation est dans [`HANDOVER-STORY-3.13.md`](./HANDOVER-STORY-3.13.md).

---

## Verdict d'origine : ❌ NON CONFORME

Les six grilles annoncées sont exactes, les tests sont parmi les meilleurs du dépôt — **26 lignes cassées sur 26, un test s'en aperçoit à chaque fois** — et le garde-fou ADR-05 n'a rien perdu de sa prise. Mais donner des cases au héros sans rebrancher les deux endroits qui les lui reprennent laisse **deux règles de jeu cassées en silence** : un héros endormi tient toujours ses cases *(donc un Prêtre qui joue son pouvoir sur le héros d'en face se tue lui-même)*, et un héros immobilisé en échec n'est pas déclaré mat.

---

## Les mesures

Prises dans le dépôt, deux fois chacune pour les tests et la couverture.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1734 tests · 42 fichiers · 0 échec** *(deux lancements, `npx vitest run --reporter=json`)* |
| `npm run coverage` | **100 %** · statements **3118/3118** · branches **2112/2112** · functions **462/462** · lines **2685/2685** *(deux lancements, chiffres identiques)* |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** · 35 cartes dans 5 fichiers |
| `npm run show-board control …` | les six grilles relevées — voir plus bas |

### La base de départ, mesurée elle aussi

Le commit `d33106e` a été extrait à part *(`git archive`, avec ses propres liens `@card/*` — sans cette précaution les tests lisent le moteur de l'arbre de travail et la mesure ne vaut rien)* :

| | Tests | Fichiers | Échecs |
|---|---|---|---|
| `d33106e` *(commit de documentation)* | **1699** | 41 | 0 |
| arbre de travail | **1734** | 42 | 0 |
| **la story apporte** | **+35** | **+1** | — |

*(Le chiffre de 1682 cité pour la 3.16 n'est plus la base : 17 tests sont entrés entre les deux.)*

### Les six grilles, relevées une par une

`npm run show-board control d4 "d4:king@lower/move-1/hero:<classe> h8:queen@upper/move-1/hero"` :

| Classe | Cases tenues | Lesquelles |
|---|---|---|
| Guerrier | **8** | ses voisines |
| Prêtre | **8** | ses voisines |
| Mage | **16** | deux cases sur chacun de ses huit rayons |
| Druide | **16** | les mêmes |
| Chasseur | **4** | `d5 d6 d7 d8` — son arc, vers l'ennemi |
| Voleur | **0** | aucune |

Les six chiffres annoncés sont justes. Et ils **ferment vraiment** les cases : un héros Mage en `e6` tient `d5`, et le héros d'en face qui tente `c4 → d5` reçoit `squareIsControlled` — mesuré sur une vraie partie, pour quatre classes. *(Seul le Guerrier passe quand même : c'est sa charge, et c'est correct.)*

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Les six pouvoirs écrits dans `Docs/classes/`, un fichier par classe | ✅ | les six fichiers portent leur ligne « Codé ? » à jour |
| Le §4.1 du PRD est réécrit | ✅ | `Docs/PRD.md:344` et la ligne neuve du §5 (`:434`) |
| Un test épingle ce que tient un héros de chaque classe — 8, 16, 4, rien pour le Voleur | ✅ | `hero-power.test.ts:88-110` : les cases sont **écrites en clair**, jamais lues dans `POWER_OF` |
| Aucun test de mat existant n'a changé de résultat | ✅ | `mate-positions.test.ts`, `check.test.ts`, `end-of-turn.test.ts` : **aucun des trois n'est modifié**, les trois sont verts |
| `show-board control` montre la grille que la classe annonce | ✅ | les six grilles ci-dessus |
| Le mot `snare` n'apparaît nulle part pour le Druide ni le Prêtre | ✅ | seule occurrence : la mise en garde de `druid.md:30` |
| Les mesures : tests, deux `typecheck`, couverture 100 %, `check-cards` propre | ✅ | tableau des mesures |
| **Piège 1 — « l'échec, les cases de fuite, l'acculé et le mat changent tous en même temps »** | ❌ | le mat ne lit pas `cannotWalk` *(constat 2)* |
| **Piège 2 — `heroDied` doit rester atteignable** | ✅ | `hero-power.test.ts:321` |
| **Piège 3 — un minion ne frappe toujours pas un héros** | ✅ | `hero-power.test.ts:316` |
| **Piège 4 — la forme écrite sur un héros ne doit plus rien tenir** | ✅ | mesuré sur cinq positions écrites à la main : la classe gagne à chaque fois |
| **§2 — « un pouvoir peut viser un héros », et un héros endormi ne tient plus rien** | ❌ | le mez ne retire rien à un héros *(constat 1)* |

---

## Le garde-fou ADR-05 — ce qu'il attrape encore, mesuré

C'était la priorité. J'ai écrit du code dans une copie hors du dépôt et lancé `no-class-names.test.ts` à chaque fois.

| Ce que j'ai écrit, et où | Le test l'attrape-t-il ? |
|---|---|
| `h.heroClass === 'warrior'` dans `match/activation.ts` | ✅ |
| idem avec `'mage'`, `'hunter'`, `'thief'`, `'priest'`, `'druid'` | ✅ les six |
| `'druid'` dans `board/control.ts` · `'priest'` dans `cards/effect.ts` | ✅ |
| `import { WARRIOR } from '../classes'` | ✅ *(deux tests échouent)* |
| `import { POWER_OF } from '../classes'` | ✅ |
| `import { HOOKS_OF } from '../classes/hero-class'` *(chemin profond)* | ✅ |
| `import { POWER_OF } from '../classes/hero-class'` *(chemin profond)* | ❌ **passe** — constat 10 |
| `h.heroClass === ("war" + "rior")` | ❌ passe — trou de toujours, et irréaliste |

**Les expressions qui attrapent un nom de classe n'ont pas bougé d'une ligne** : le diff ne touche que la liste de ce qu'on a le droit d'importer. L'élargissement est donc beaucoup plus étroit que « desserrer le garde-fou » ne le laissait craindre.

### `KILLS` / `SLEEPS` / `ROOTS` sont-ils des classes déguisées ?

**Non, et je l'ai prouvé en jouant.** `KILLS` est déjà partagé par **trois** classes — Guerrier, Mage, Chasseur. Pour `SLEEPS`, qui n'a qu'un client aujourd'hui, j'ai donné ce coup au Voleur **sans toucher une ligne hors de `classes/`** :

```
a Thief given SLEEPS holds: c3 c4 c5 d3 d5 e3 e4 e5
his blow: held(cannotAct) · held(controlsNothing) · activationsSpent
```

Une seconde classe reçoit le même coup sans que le moteur apprenne son nom. C'est exactement la propriété que l'ADR-05 protège.

### `dependencies.test.ts` — la frontière du moteur tient

Il a été assoupli pour laisser passer **un import de type seulement** (`import type { Coverage }` dans `classes/hero-class.ts`). Mesuré :

| Ce que j'ai écrit dans `classes/hero-class.ts` | Attrapé ? |
|---|---|
| `import { SquareSet } from '../board'` *(une valeur)* | ✅ |
| `import { type Shape } from '../board'` *(type en ligne)* | ✅ |
| `import '../board'` *(pour l'effet de bord)* | ✅ |
| `import type { Side } from '../board'` | passe, et c'est voulu |

Seule la forme `import type { … } from` passe. L'assouplissement est minimal et bien gardé, et `npm run typecheck:engine` reste à zéro.

---

## Les lignes que j'ai cassées, et ce qui s'en est aperçu

28 modifications, chacune dans une copie hors du dépôt, suite complète relancée à chaque fois, référence verte à 1734/0.

**26 attrapées par un test. 2 « survivantes », et les deux sont des modifications que le programme ne peut pas distinguer** — `aimed.length >= pieces + 1` est la même chose que `aimed.length > pieces` sur des entiers, et ma seconde réécrivait la portée 4 du Chasseur en… 4. Donc **aucun vrai trou trouvé par cette voie.**

Les plus parlantes :

| Ce que j'ai cassé | Qui s'en aperçoit |
|---|---|
| le héros relit la forme écrite sur lui au lieu de sa classe | 2 tests, `hero-power.test.ts` |
| le Guerrier balaie une pièce · trois pièces | 4 tests · 1 test |
| `rooted()` lit `cannotAct` au lieu de `cannotWalk` | 3 tests, dans deux fichiers |
| les deux camps regardent du mauvais côté (`facingOfSide`) | 4 tests |
| le Chasseur sans direction écrite n'a plus de direction par défaut | 2 tests |
| la durée passe à une · à trois prises de main | 5 tests · 3 tests |
| le sommeil perd son `controlsNothing` · la racine devient un gel | 3 tests · 2 tests |
| un coup qui n'est pas censé tuer tue quand même | 6 tests |
| le héros mort ne termine plus la partie | 5 tests, dans trois fichiers |
| un minion peut frapper un héros | 3 tests |
| la forteresse ne retire plus les voisines | 7 tests, dans trois fichiers |
| le balayage joué à moitié · la même case visée deux fois | 5 tests · 1 test |
| la date du sommeil décalée d'une prise de main | 3 tests |

C'est un résultat remarquable, et il faut le dire : **le fichier de tests neuf est solide.**

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `match/in-force.ts:179` · `board/control.ts:69` | **Endormir un héros ne lui retire aucune case.** `boardInForce` applique « ne tient plus rien » en **effaçant `unit.coverage`** — et depuis cette story la portée d'un héros ne vient plus de là, elle vient de sa classe. Le modificateur est posé, et il ne fait rien. | Mesuré sur une vraie partie : un Prêtre en `d4` endort le héros Mage en `d5` ; le Mage **garde ses 15 cases**, le Prêtre reste en échec, et **il meurt à la fin de son propre tour** — `heroDied`, l'adversaire gagne. Le pouvoir du Prêtre sur un héros **tue son porteur**. Les deux vraies cartes du dépôt tombent pareil : `dispel` jouée sur le héros d'en face dépense son cristal et ne lui retire rien *(mesuré)*, et la moitié `controlsNothing` de `frost-chains` non plus — alors que `Docs/classes/mage.md` en dit *« sur le héros adverse, c'est une carte de mat »*. **C'est le piège §2 de la story, signalé et non traité**, et aucun test ne joue le mez sur un héros : celui de `hero-power.test.ts:260` le joue sur un minion. |
| 2 | 🔴 bloquant | `match/end-of-turn.ts:89` | **`cannotWalk` n'est pas branché sur la lecture du mat.** `canLeave()` lit `frozen` *(`cannotAct`)* et pas `rooted` *(`cannotWalk`)*, alors que le commentaire juste au-dessus dit : *« "He cannot leave" is one question with several causes »*. La story ajoute une cause et ne la branche pas. | Mesuré sur la même position — héros en échec, **une** case de fuite : avec `cannotAct` le moteur dit `checkmate` ; avec `cannotWalk` il ne dit **rien**, alors que le héros reçoit `unitCannotWalk` dès qu'il essaie de bouger et meurt une prise de main plus tard en `heroDied`. Le Druide, dont la story dit qu'il *« gagne par le mat »*, n'obtient donc **jamais** de mat par son pouvoir. Premier piège de la story : *« l'échec, les cases de fuite, l'acculé et le mat changent tous en même temps »*. |
| 3 | 🔴 bloquant | `Docs/moteur/reference.md:140` | Le document dit : *« un **héros** n'y frappe rien, parce qu'il ne frappe que ses voisines — **conséquence, pas exception** »*. **C'est faux depuis cette story**, et le test `hero-power.test.ts:334` prouve exactement le contraire : un héros Chasseur dans une forteresse tire sur `d7`. `.claude/rules/doc-du-moteur.md` exige la mise à jour **dans le même commit**, et avertit qu'un document faux « a l'air exact ». | La story écrivait *« La story 3.9 ne l'attend pas… Rien à réécrire »* : la prédiction était fausse, et la phrase du document est restée. |
| 4 | 🟠 majeur | `match/in-force.ts:163-165` + `board/control.ts:86` | **Le changement `range` n'atteint pas un héros non plus** — même cause que le constat 1. Mesuré avec la vraie carte `hunters-eye` *(+2 de portée, 2 cristaux bleus)* : sur un héros Chasseur **qui a déjà tourné**, elle est **acceptée**, les cristaux partent, l'événement `held` est émis — et il tient toujours ses 4 cases. Sur un Chasseur **qui n'a jamais tourné**, la même carte répond `badChoice` *(`spell.ts:577`)*. | Deux réponses opposées pour la même carte sur le même héros, selon qu'il a tourné ou non, et dans un cas le joueur paie pour rien. |
| 5 | 🟠 majeur | `match/spell.ts:613` | **Seule l'**action** `face` a été réparée, pas l'**effet de carte** `face`.** `activation.ts:464` lit le pouvoir du héros ; `spell.ts:613` lit toujours `unit.coverage`. Mesuré : `second-wind` jouée sur un héros Chasseur qui n'a jamais tourné → `nothingToTurn`. | L'écart 3 du compte rendu annonce la réparation de `face` sans dire qu'elle ne couvre qu'une des deux portes. Deux comportements pour un même mot. |
| 6 | 🟠 majeur | `scripts/actions.ts:62` · `Docs/commandes.md:1453` et `:1766` | **Le balayage du Guerrier ne se joue pas en ligne de commande.** `attack:d4:d5:e5` répond `attack needs two squares after colons`, mesuré. `Docs/commandes.md:1766` **documente ce refus comme le bon comportement**, et `:1453` décrit `attack:<de>:<cible>` comme la syntaxe complète. | La fonctionnalité phare de la story est injouable dans `npm run match` et `npm run show-board play`, les deux outils que `Docs/moteur/simulation.md` donne pour éprouver une règle à la main. Écart non déclaré. |
| 7 | 🟠 majeur | `Docs/moteur/reference.md` §2 *(lignes 64-79)* | Le document explique `ray:4:n` comme *« ce qu'elle atteint — donc ce qu'elle tient »* et `hero:hunter` comme *« le héros, et sa classe »*. **Nulle part il ne dit que sur un héros la classe l'emporte et que la forme écrite est ignorée** — sauf sa direction. C'est pourtant le cœur de la story. | Qui lit la référence pour écrire une position croira encore qu'il règle la portée d'un héros en l'écrivant. Mesuré : `star:4` sur un Prêtre donne 8 cases, `ray:7:e` sur un Mage en donne 16. |
| 8 | 🟡 mineur | `Docs/moteur/reference.md` §8 · `scripts/engine-reference.test.ts:39-56` | **`POWER_KINDS` (3 : `kills` `sleeps` `roots`) est une liste fermée neuve du moteur, absente du §8 et de la liste `COUNTED`.** Le test ne peut pas s'en apercevoir : il compare §8 à une liste tenue à la main dans le test lui-même. Le glossaire, lui, la nomme. | Le compte de §8 reste juste pour les listes qu'il porte ; c'est la liste des listes qui a vieilli. *(Pour mémoire, les trois comptes touchés sont justes et mesurés : 31 refus, 6 changements, 46 événements.)* |
| 9 | 🟡 mineur | `classes/hero-class.ts:139-150` | **Les formes sont écrites en clair** — `{ shape: 'star', range: 1 }` cinq fois — alors que `STAR` et `RAY` existent dans `board/coverage.ts`. `.claude/rules/language.md` l'interdit. Et **le commentaire du fichier (lignes 23-27) affirme le contraire** : il présente « écrire la forme en chaîne nue » comme une solution **écartée**. | Le seul endroit du moteur hors tests où une forme est écrite en clair. La contrainte est réelle — importer la **valeur** `STAR` ferait un cycle — mais alors c'est le commentaire qu'il faut corriger, pas le lecteur. |
| 10 | 🟡 mineur | `no-class-names.test.ts:31-39` et `:81` | **`POWER_OF` passe par un import profond.** La liste interdite `FORBIDDEN` porte `HOOKS_OF` et pas `POWER_OF` ; l'autre test ne lit que les imports écrits `from '../classes'`. Donc `import { POWER_OF } from '../classes/hero-class'` dans `match/` **n'est vu par personne** *(mesuré)*, là où le même import de `HOOKS_OF` est attrapé. | La seconde table de `classes/` est moins protégée que la première. Un mot dans `FORBIDDEN` suffit. |
| 11 | 🟡 mineur | la story, lignes 221-225 | **Quatre lignes de la table « Les tests » portent encore les chiffres de la version du 2026-10-08** : *« le Chasseur tue à deux cases »* (il en tue quatre), *« le Mage ne tue pas en diagonale »* (une étoile tue en diagonale), *« le Prêtre endort à deux cases »* (une), *« le Druide immobilise à trois cases »* (deux). Elles contredisent la table §2 de la même story. | Deux autres lignes périmées de la story ont bien été corrigées et marquées ⛔ ; ces quatre-là ont été oubliées, et le compte rendu ne les déclare pas. |
| 12 | 🟡 mineur | `HANDOVER-STORY-3.13.md:48` | **Les chiffres de couverture sont faux de 2** : le compte rendu annonce 3120 / 2114 / 2687, j'ai mesuré **3118 / 2112 / 2685**, deux fois, dans deux copies. Seul `functions: 462` tombe juste. | Le compte rendu dit *« prises en dernier, après la dernière modification »* ; elles ne l'ont pas été. Le fait important — 100 % — est vrai. |
| 13 | 🟡 mineur | la story, lignes 209 et 237 | **« un test épinglant » / « un test épingle »**, deux fois, dans des lignes **ajoutées** par ce lot. `.claude/rules/parler-clair.md` interdit « épingler » et demande *« écrire un test qui échoue si ça change »*. *(« aller-retour » à la ligne 212 est antérieur.)* Le compte rendu, lui, est propre : zéro mot interdit. | — |
| 14 | 🟡 mineur | `board/control.ts:46` | **Un héros reçoit le bonus de portée du terrain, et la pénalité aussi** — conséquence neuve, non déclarée, non testée. Mesuré : un Guerrier sur `range-up-1` tient **16** cases au lieu de 8 ; sur `range-down-1` il tient **zéro** et **ne frappe plus rien du tout**. | Le second cas est un chiffre d'équilibrage que personne n'a tranché : un héros posé sur le mauvais sol perd son pouvoir entier. |
| 15 | 🟡 mineur | `match/action.ts:83` | Un commentaire du moteur cite l'utilisateur : *« il faudra prévoir que le guerrier ou une classe puisse faire plus d'impact » (2026-10-15)*. **Cette phrase n'existe nulle part dans le dépôt à `d33106e`** *(`git grep` sur `Docs/`, `planning-artifacts/`, `implementation-artifacts/`)*. | À confirmer ou à sourcer — c'est la faute qui a coûté deux et trois passes aux stories 3.9 et 3.10. |
| 16 | 🟡 mineur | `no-class-names.test.ts:9` et `:28` | Le même fichier attribue sa règle à **ADR-04** dans son en-tête *(ligne antérieure)* et à **ADR-05** dans le commentaire ajouté ici. `Docs/architecture.md` : ADR-04 = réglages injectés, ADR-05 = cartes déclaratives, *« la règle est sur la carte, jamais cachée dans le moteur »*. | Deux numéros pour une règle dans vingt lignes. |
| 17 | 🟡 mineur | `board/board.ts:59-60` · glossaire | Deux lignes vides de suite après `facingOfSide`. Et le mot **`power`** porte désormais deux notions dans le moteur — `UnitTemplate.power` / `usePower` *(3.12)* et `Power` / `powerOf` *(3.13)* — sans qu'aucune des deux entrées du glossaire ne renvoie à l'autre. | Risque de confusion à la lecture ; `un concept = un mot` n'est pas enfreint, mais l'inverse l'est. |

---

## La durée de deux prises de main — de quoi trancher, sans trancher à ta place

Le développeur le dit lui-même : personne n'a fixé ce chiffre.

**Où il est écrit** : `classes/hero-class.ts:102`, `const UNTIL_HIS_NEXT_TURN = 2;`, avec un commentaire qui l'annonce comme une lecture à discuter. Il vaut **pour le sommeil du Prêtre et pour l'immobilisation du Druide à la fois** — une seule constante pour les deux.

**Ce que la carte *Racines* imprime** : la carte n'existe **pas** dans `packages/cards/druid.json` *(qui porte `bark`, `hardwood`, `grove`, `awaken`)*. Elle n'existe que comme donnée d'essai dans `modifier.test.ts:83-90`, avec `turns: 2`, écrite par cette story. **Le chiffre ne vient donc pas d'une carte existante** — contrairement à ce que laissent entendre le commentaire du code et l'écart 1 du compte rendu. Ce qui existe vraiment avec `turns: 2`, ce sont les **Chaînes de givre** du Mage *(`packages/cards/mage.json`)*.

**Ce que le PRD dit de la durée d'un endormissement** : rien. Le mot `mez` n'y est pas.

**Ce que deux prises de main veulent dire à la table** : une prise de main = un camp qui prend le trait. Le Prêtre endort pendant **son** tour ; la pièce est endormie pendant **tout le tour d'en face** ; elle se réveille au tour suivant du Prêtre. Autrement dit : **l'adversaire perd l'usage de cette pièce pendant un tour plein.** À `1`, l'effet serait fini avant même que l'adversaire ne joue, donc inutile ; à `3`, l'adversaire la perdrait deux de ses tours. **`2` est le plus petit chiffre qui fasse quelque chose** — mais c'est un choix de jeu, et il t'appartient.

---

## Les décisions attribuées à quelqu'un — à confirmer en un passage

| Où | Ce qui est affirmé | Vérifié ? |
|---|---|---|
| `.claude/rules/language.md` *(entrée `Power`)* | *« `reaches` est aussi ce que le héros TIENT … tranché le 2026-10-15 »* | ✅ déjà écrit dans `Docs/PRD.md:434` et les six fichiers de classe, commités à `d33106e` |
| `Docs/PRD.md` *(§4.1, ligne neuve)* | *« ACTÉ le 2026-10-15 — tous les coups ne tuent pas »* | ✅ même source |
| `.claude/rules/language.md` *(bloc snare/mez)* | *« Le changement a donc pris un troisième nom, le 2026-10-16 : `cannotWalk` »* | ⚠️ **le nom est le choix du développeur** — la story le prévoyait *(« il le prendra à l'écriture de la story »)*, mais le mot lui-même n'a pas été soumis |
| `classes/hero-class.ts:102` | la durée de **deux prises de main** | ⚠️ **déclarée comme sa propre décision** — section ci-dessus |
| `match/activation.ts:300` *(« a blow is never half played »)* | le balayage refuse tout ou ne refuse rien | ⚠️ **déclarée** comme un choix de jeu dans le doute n° 3 du compte rendu. Le comportement est testé *(`hero-power.test.ts:229`)* et tenu : casser la ligne fait échouer 5 tests |
| `match/action.ts:83` | *« il faudra prévoir que le guerrier ou une classe puisse faire plus d'impact » (2026-10-15)* | ❌ **introuvable dans le dépôt** — constat 15 |
| `STORY-3.13…md:3` | Statut passé de ⏳ À VALIDER à 🔨 **EN COURS — validée le 2026-10-16** | ⚠️ à confirmer : le fichier a été passé en EN COURS, et **deux de ses critères ont été réécrits le même jour** par celui qui code. Les deux réécritures sont marquées ⛔ et déclarées dans le compte rendu, et elles suivent bien le PRD déjà commité — mais c'est l'auteur qui a changé la barre |

---

## Ce qui est bien fait

- **Les tests.** 26 lignes cassées sur 26 réveillent un test ; les deux « survivantes » sont des réécritures que le programme ne peut pas distinguer. Les cases de chaque grille sont **écrites en clair** et non relues dans `POWER_OF` — le piège que la mémoire du projet appelle « tester le code contre lui-même » est évité explicitement, et le fichier le dit en tête.
- **Les tests existants n'ont pas été affaiblis pour passer.** Les trois fichiers de mat — `mate-positions.test.ts`, `check.test.ts`, `end-of-turn.test.ts` — ne sont **pas modifiés** et restent verts. Là où un test a dû bouger *(`activation.test.ts`, `spell.test.ts`, `triggers.test.ts`)*, chaque changement porte un commentaire qui dit pourquoi, et celui de `spell.test.ts:1341` fait même **mieux** qu'avant : l'échec vient désormais d'un minion, comme dans une vraie partie.
- **Le garde-fou ADR-05 n'a rien perdu de sa prise sur les noms de classe** — vérifié pour les six, en minuscules, en capitales, dans trois dossiers. Et `SLEEPS` est bien une sorte de coup : une seconde classe le reçoit sans qu'une ligne du moteur bouge.
- **`reachOf` est une seule fonction de quatre lignes**, et tout en découle : le contrôle, l'échec, les cases de fuite, le mat, et le coup. C'est la bonne forme pour un changement de cette taille.
- **La réparation du Chasseur sans direction** — qui cassait vraiment la partie — est juste, et deux tests la tiennent : `hero-power.test.ts:94` et `:124`. Elle n'entre pas dans le compte de `caught-first.test.ts`, et c'est correct : ce fichier ne couvre que ce qu'une **carte** peut atteindre, pas ce qu'une classe peut atteindre.
- **Le compte rendu ne cache rien d'important et ne flatte pas.** Ses cinq doutes sont de vrais doutes, et le premier — l'élargissement du garde-fou — est précisément le bon endroit où regarder, même s'il s'est avéré sain.

---

## Ce que je recommande

1. **Brancher « ne tient plus rien » sur le héros** *(constat 1)*. Aujourd'hui `boardInForce` répond à la question en effaçant `unit.coverage` ; il faut que `reachOf` réponde `undefined` quand la pièce est `hushed`, héros compris. **Et un test qui joue le mez sur un héros**, pas sur un minion. Tant que ce n'est pas fait, le pouvoir du Prêtre sur un héros se retourne contre lui, et deux cartes du dépôt mentent.
2. **Ajouter `cannotWalk` à `canLeave()`** *(constat 2)*, avec un test qui pose la même position deux fois — `cannotAct` et `cannotWalk` — et attend `checkmate` dans les deux cas.
3. **Corriger `Docs/moteur/reference.md:140`** *(constat 3)* et dire au §2 que sur un héros la classe l'emporte sur la forme écrite *(constat 7)*.
4. **Décider ce qu'un `range` et une carte `face` font à un héros** *(constats 4 et 5)* — les deux portes doivent répondre la même chose, et un paiement sans effet n'est jamais acceptable.
5. **Ouvrir `attack:` à plus de deux cases dans `scripts/actions.ts`** et reprendre les deux lignes de `Docs/commandes.md` *(constat 6)* — sinon le balayage ne pourra jamais être éprouvé à la main.
6. **Trancher la durée de deux prises de main** *(section dédiée)*, en sachant que *Racines* n'existe pas encore comme carte.
7. Le reste des mineurs d'un seul passage : `POWER_KINDS` au §8 et dans `COUNTED`, `POWER_OF` dans `FORBIDDEN`, les quatre lignes périmées de la table « Les tests » de la story, les chiffres de couverture du compte rendu, les deux « épingle », le commentaire de `hero-class.ts` qui dit l'inverse de son code, le numéro d'ADR, et la phrase de `action.ts:83` à sourcer ou à retirer.
8. **Au commit** : le lot change une règle de jeu visible en partie, donc `feat` → bump **MINOR**, `0.26.0` → `0.27.0` dans le `package.json` racine, stagé avec le reste. Rien n'est stagé ni commité à cette heure, et `package.json` n'est pas modifié.

---

*Rien n'a été modifié dans le dépôt en dehors de ce fichier. Les lignes cassées l'ont été dans deux copies hors du dépôt, restaurées et comparées à l'original. Empreinte de l'arbre de travail avant et après la relecture : `09dcdfa7beec3e44ef5047070d9fdd0317af963d4d3011ea8f14e33d38929e1b` — identique. `git status` identique, rien de stagé, rien de commité.*

---

# Seconde passe — le 2026-10-17

*Tout ce qui suit a été mesuré par le relecteur, dans le dépôt pour les commandes, dans deux copies hors du dépôt pour les lignes cassées. Aucun chiffre n'est repris du compte rendu.*

## Les mesures de la seconde passe

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` × **8** | **1744 tests · 42 fichiers · 0 échec, les huit fois** — 13 952 assertions exécutées, **aucune non verte** | 1744 · 0 échec ✅ |
| `npm run coverage` × 2 | **100 %** · statements **3124/3124** · branches **2120/2120** · functions **463/463** · lines **2689/2689**, identique aux deux passages | 3124 · 2120 · 463 · 2689 ✅ **exact** |
| `npm run typecheck` | 0 erreur | ✅ |
| `npm run typecheck:engine` | 0 erreur | ✅ |
| `npm run check-cards` | aucun problème, 35 cartes dans 5 fichiers | ✅ |
| base `d33106e` | 1699 tests → la story en apporte **+45** | +45 ✅ |
| comptes par fichier | `hero-power` **38** · `spell` **120** · `activation` **102** · `board-views` **109** | ✅ les quatre justes |

**Les 41 fichiers mesurés sont tous à 100 %**, y compris les six touchés par les corrections : `classes/hero-class.ts`, `board/control.ts`, `board/board.ts`, `match/in-force.ts`, `match/end-of-turn.ts`, `match/spell.ts`, `scripts/actions.ts`.

---

## L'échec que personne n'avait lu — trouvé

Le développeur annonçait **quatre tests en échec dans une passe**, sans avoir pu les nommer, la sortie étant tronquée. C'était la priorité de cette relecture.

**1. Je n'ai reproduit aucune instabilité.** Huit passes complètes, chacune écrite dans son propre fichier JSON pour qu'aucune ne soit tronquée : **1744 / 1744 les huit fois, zéro échec, zéro test non vert**. Une de ces huit a tourné pendant qu'une autre série occupait la machine — le pire cas — et elle est verte aussi.

**2. La signature « quatre échecs » est reproductible à volonté, et ce n'est pas une instabilité.** `scripts/engine-reference.test.ts` confronte `Docs/moteur/reference.md` au moteur. J'ai remis dans une copie les trois endroits que cette story a changés dans le document — le titre du §4, et deux lignes du §8 — en laissant le moteur à jour. Résultat :

```
failed=4 of 34
 - says the right number in words: "## 4. Les trente-et-un refus"
 - the table of §8 gives the right number for refus
 - the table of §8 gives the right number for changements qui durent
 - the table of §8 writes out every value of changements qui durent
```

**Exactement quatre, exactement dans ce fichier** — et exactement les quatre que j'avais relevées en première passe en mesurant le commit `d33106e`. C'est ce qu'on obtient en lançant `npm test` **au milieu d'une modification** : le moteur a reçu `cannotWalk` et les deux refus neufs, le document pas encore. **Le test fait son travail**, et la « passe rouge » était un instantané d'un état à moitié écrit, pas un aléa.

**3. Ce n'est donc pas un défaut ouvert** — mais le compte rendu en parle de deux façons différentes, et c'est le constat N3 ci-dessous.

**4. Ce que j'ai cherché d'autre, et qui n'explique rien** *(écarté, mesuré)* :

| Piste | Ce que j'ai mesuré |
|---|---|
| un délai qui manque — le défaut de la 3.9 | `saved-match.test.ts` *(7 tests)* et `replay.test.ts` *(9 tests)* portent **tous** `SLOW = { timeout: 120_000 }`. Il reste **10 tests qui lancent un sous-processus sans délai explicite** — 4 dans `board-views.test.ts`, 6 dans `card-report.test.ts` — donc avec les 5 000 ms de vitess par défaut. **Mais un de ces lancements coûte 310-424 ms**, mesuré cinq fois machine chargée : treize fois de marge. Je le signale comme un risque à surveiller, pas comme la cause |
| deux tests qui écrivent au même endroit | non : `replay.test.ts` et `saved-match.test.ts` travaillent chacun dans un dossier temporaire à eux *(`mkdtempSync`)*, et `matches/` est ignoré par git |
| les tests les plus lents | `replay.test.ts` 54,7 s au total *(un test à 18,1 s)*, `saved-match.test.ts` 17,2 s — tous sous `SLOW`, donc très loin de leur limite |

---

## Les trois mesures du développeur, rejouées sur mes positions

**1. Le Prêtre qui endort le héros d'en face** — `d4:king@lower/move-1/hero:priest d5:queen@upper/move-1/hero:mage`

```
avant la correction : le héros endormi gardait ses 15 cases · le Prêtre restait en échec · heroDied, upper gagne
après, mesuré       : le héros endormi tient ""  ·  le Prêtre n'est plus en échec
                      fin de son tour -> turnEnded, checkmate, matchOver:checkmate — lower gagne
```

✅ Conforme à ce qui est annoncé. Et la vraie carte `dispel` de `packages/cards/mage.json`, jouée sur le héros d'en face, lui retire bien ses 16 cases : `AFTER : ""`.

**2. Le Druide qui immobilise un héros en échec, une seule case de fuite** — `h8:q@upper/move-1/hero h4:archer@lower/ray:4:n g6:m1@lower/star:1 a1:king@lower/move-1/hero:warrior`

```
rien de posé  ->  turnEnded, turnBegan, crystalGained          (pas mat, et c'est juste)
cannotAct     ->  turnEnded, checkmate, matchOver:checkmate
cannotWalk    ->  turnEnded, checkmate, matchOver:checkmate     (ne disait RIEN avant)
```

✅ Conforme.

**3. `attack:d4:d5:e5` à la table** — joué pour de vrai, `npx tsx scripts/show-board.ts play lower "consecrate:white,attack:d4:d5:e5" …`

```
> attack:d4:d5:e5
king kills orc on d5
king kills pike on e5
lower spends 1 activation — 0 left
```

✅ Mot pour mot ce qui est annoncé. Et une case de trop est refusée **par le moteur**, pas par le lecteur de la ligne de commande : `refused attack d4 d5 e5 c5 by lower: more pieces named than one blow touches`. Une seule case reste une erreur de frappe : `attack needs at least two squares after colons`.

**4. Et ce que le compte rendu n'annonçait pas, mais qui tombait du même trou** : la carte `hunters-eye` *(+2 de portée, 2 cristaux bleus)*, qui était acceptée pour rien.

```
héros Chasseur en d1, jamais tourné :  4 cases (d2 d3 d4 d5)  ->  6 (d2 … d7)
le même après avoir tourné à l'est  :  4 cases               ->  6
héros Mage                          : 16 cases               -> 27
héros Voleur, sans pouvoir          :  refused:badChoice      (et la carte reste en main)
```

✅ Les deux réponses opposées ont disparu. ⚠️ **Attention au bord du plateau en mesurant** : sur `d4`, un Chasseur tourné au nord ou à l'est tient 4 cases **avant comme après** la carte, parce que le plateau s'arrête. C'est ce qui m'a d'abord fait croire la correction absente ; il faut poser le héros en `d1` ou `a4`. Le test de `spell.test.ts` évite le piège en mesurant les deux.

**5. `second-wind`, la carte qui tourne un tireur, sur un héros Chasseur jamais tourné** : `cardPlayed, crystalsSpent, faced, activationGiven`, et il tient ensuite `e4 f4 g4 h4`. Refusée — `nothingToTurn` — sur un héros Mage et sur un héros sans classe. ✅

---

## `Unit.inForce` — le mot neuf, relu

C'est le cœur de la réparation : `boardInForce` écrit `inForce: true` sur la pièce qu'il a composée, et `reachOf` s'arrête dessus au lieu de redemander sa classe au héros.

**Ce que j'ai cherché, et ce que j'ai trouvé :**

| La question | La réponse, mesurée |
|---|---|
| **Qui l'écrit ?** | **Trois endroits dans tout le dépôt, et c'est tout** : la déclaration sur `Unit` *(`board/board.ts:166`)*, l'écriture *(`match/in-force.ts:178`)*, la lecture *(`board/control.ts:74`)*. Le glossaire affirme *« écrit par `boardInForce` et par personne d'autre, jamais par la notation »* — **c'est vrai** |
| **La notation peut-elle l'écrire ou le relire ?** | Non : `board/notation.ts` ne le mentionne nulle part, donc `renderPosition` ne l'imprime pas et `parsePosition` ne peut pas le poser |
| **Peut-il fuir dans le plateau imprimé ?** | Non. Les neuf endroits qui appellent `boardInForce` le rangent dans une variable locale ou dans `Aiming.board` ; **aucun ne l'écrit dans `match.board`**. Toutes les écritures passent par `match.board` : `move()`, `attack()`, `face()` et les effets de `spell.ts` *(où `const board = match.board`)* |
| **Une pièce pliée deux fois ?** | Impossible : `boardInForce` prend une **partie**, et la partie ne porte jamais un plateau plié |
| **Un minion ordinaire le porte-t-il ?** | Oui, dès qu'un modificateur le touche — et c'est sans effet : `reachOf` rend alors `unit.coverage`, exactement ce qu'il rendait avant |
| **Une pièce jamais pliée ?** | Elle ne le porte pas *(`untouched` rend la pièce reçue telle quelle)*, donc `reachOf` interroge la classe. Les deux chemins donnent la même réponse — vérifié sur les six grilles |
| **Le bonus de terrain est-il compté deux fois ?** | Non : le pli n'ajoute que le `range` des modificateurs ; le terrain est ajouté une seule fois, dans `effectiveCoverage` |

**Et les lignes qui le lisent, cassées exprès :**

| Ce que j'ai cassé | Qui s'en aperçoit |
|---|---|
| `reachOf` ne s'arrête plus sur une pièce déjà pliée | **3 tests**, `hero-power.test.ts` et `spell.test.ts` |
| `boardInForce` n'écrit plus le mot | **3 tests**, les deux mêmes fichiers |
| `reachOf` prend une pièce **jamais** pliée pour pliée *(`!== false`)* | **40 tests**, dans quatre fichiers |
| le pli repart de ce qui est **écrit** au lieu de `reachOf` | 1 test, `spell.test.ts` |
| une pièce sans rien en cours est pliée quand même *(`untouched` ne part plus)* | 1 test, `in-force.test.ts` |

---

## Les lignes cassées de la seconde passe — 14 de plus

Référence verte : 1744 / 0, dans une copie hors du dépôt. **13 attrapées par un test sur 14.**

| Ce que j'ai cassé | Qui s'en aperçoit |
|---|---|
| les cinq modifications de `Unit.inForce` ci-dessus | ✅ 3 · 3 · 40 · 1 · 1 tests |
| `canLeave` oublie `rooted` *(le bloquant 2 remis)* | ✅ 1 test, `hero-power.test.ts` |
| `canLeave` oublie `frozen` et garde `rooted` | ✅ 4 tests, trois fichiers |
| la carte de portée relit la forme écrite *(le majeur 4 remis)* | ✅ 1 test, `spell.test.ts` |
| l'effet de carte `face` relit la forme écrite *(le majeur 5 remis)* | ✅ 1 test, `spell.test.ts` |
| la ligne de commande refuse une troisième case *(le majeur 6 remis)* | ✅ 1 test, `board-views.test.ts` |
| la durée du sommeil tombe à une prise de main | ✅ 5 tests |
| un héros ne lit plus le sol sous lui *(le mineur 14 remis)* | ✅ 1 test |
| `POWER_KINDS` quitte la liste que le test du §8 confronte | ✅ 1 test, `engine-reference.test.ts` |
| **`POWER_OF` quitte la liste interdite du garde-fou** | ❌ **aucun test** — et c'est normal : affaiblir un garde-fou ne casse rien. On le vérifie autrement, et je l'ai fait *(ci-dessous)* |

**Le garde-fou ADR-05, revérifié en écrivant le code interdit** — c'est le trou de la première passe :

| Ce que j'ai écrit dans `match/activation.ts` | Attrapé ? |
|---|---|
| `import { POWER_OF } from '../classes/hero-class'` *(le chemin profond, qui passait en première passe)* | ✅ **attrapé** |
| `import { POWER_OF } from '../classes'` | ✅ 2 tests |
| le mot `POWER_OF` tout seul, sans aucun import | ✅ attrapé |
| `h.heroClass === "druid"` | ✅ attrapé |

Le trou est refermé.

**Et la défense des formes écrites en clair tient** *(constat 9)*. Le commentaire de `classes/hero-class.ts` dit désormais que `'star'` et `'ray'` **sont** écrits en clair, et pourquoi : importer la **valeur** `STAR` depuis `board/` ferait un vrai cycle à l'exécution, puisque `board/control.ts` importe `powerOf` de ce dossier. Il affirme aussi que *« le type les vérifie quand même »* — **c'est vrai, et c'est le compilateur, pas un test** : j'ai écrit `shape: 'starr'`, et `npm run typecheck:engine` répond `error TS2322`.

---

## Les dix-sept constats, un par un

| # | Gravité | Traité ? | Comment je l'ai vérifié |
|---|---|---|---|
| 1 | 🔴 | ✅ **corrigé** | Mesuré sur ma position : le héros endormi tient `""`, le Prêtre n'est plus en échec, et il gagne par `checkmate`. `hero-power.test.ts:322` l'écrit, et deux lignes cassées le réveillent |
| 2 | 🔴 | ✅ **corrigé** | `canLeave` lit `frozen(...) || rooted(...)` *(`end-of-turn.ts:89`)*. Mesuré : `cannotWalk` donne `checkmate` comme `cannotAct`. Le test `hero-power.test.ts:357` fait les deux **et** prouve que la position n'est pas mat sans rien de posé — c'est la bonne construction |
| 3 | 🔴 | ✅ **corrigé** | `Docs/moteur/reference.md:148` dit maintenant qu'un héros y frappe ce que sa classe atteint au-delà de ses voisines, avec la date du changement |
| 4 | 🟠 | ✅ **corrigé** | 4 → 6 cases pour un Chasseur, 16 → 27 pour un Mage, `badChoice` pour un Voleur. Deux tests dans `spell.test.ts`, une ligne cassée les réveille |
| 5 | 🟠 | ✅ **corrigé** | `second-wind` tourne un héros Chasseur ; refusée sur un Mage et sur un sans-classe. Deux tests, une ligne cassée les réveille |
| 6 | 🟠 | ✅ **corrigé** | Le balayage joué pour de vrai à la ligne de commande, et `Docs/commandes.md` repris aux deux endroits *(la syntaxe, et la table des erreurs)*. ⚠️ **Mais la phrase imprimée n'est prouvée par rien** — constat **N1** |
| 7 | 🟠 | ✅ **corrigé** | Un encadré au §2 de la référence, avec les deux exemples *(`star:4` sur un Prêtre → 8, `ray:7:e` sur un Mage → 16)* que j'ai mesurés et qui sont justes |
| 8 | 🟡 | ✅ **corrigé** | `| sortes de coup | 3 | kills sleeps roots |` au §8, **et** `POWER_KINDS` dans la liste que le test confronte. Le retirer fait rougir `engine-reference.test.ts` |
| 9 | 🟡 | ✅ **corrigé** | Le commentaire dit l'inverse de ce qu'il disait, et sa raison est vraie *(cycle à l'exécution)*. Vérifiée : le compilateur refuse `'starr'` |
| 10 | 🟡 | ✅ **corrigé** | `/\bPOWER_OF\b/` dans `FORBIDDEN`. Vérifié en écrivant les quatre formes interdites |
| 11 | 🟡 | ✅ **corrigé** | Les quatre lignes portent 4, « hors de ses huit rayons », 1 et 2. ⚠️ **Mais la table est cassée en deux** — constat **N2** |
| 12 | 🟡 | ✅ **corrigé** | 3124 / 2120 / 463 / 2689, mesuré deux fois : **exactement** ce que le compte rendu annonce |
| 13 | 🟡 | ✅ **corrigé** | Plus aucun « épingler » dans la story. *(« aller-retour » reste à la ligne 220 — il est antérieur à ce lot, et je l'avais dit tel quel.)* |
| 14 | 🟡 | ✅ **corrigé** | `hero-power.test.ts:346` écrit 16 et 0 en clair. Mesuré pareil ; une ligne cassée le réveille |
| 15 | 🟡 | ✅ **corrigé** | La citation est dans la story avec sa date et son texte entier ; `match/action.ts:82` y renvoie au lieu de la porter |
| 16 | 🟡 | ✅ **corrigé** | ADR-05 dans les deux fichiers, avec la phrase de l'ADR |
| 17 | 🟡 | ✅ **corrigé** | Les deux lignes vides sont parties, et les deux entrées `power` du glossaire se renvoient l'une à l'autre |

**Les deux décisions de l'utilisateur sont écrites comme des décisions datées, pas comme des suppositions :**

- la durée → `Docs/classes/priest.md:40` et `druid.md:27` portent *« la pièce ne joue pas son prochain tour **(ACTÉ le 2026-10-17)** »*, **en tours** et non en prises de main ; la constante s'appelle `MISSES_ONE_TURN` ; `parler-clair.md` gagne l'entrée qui interdit « prise de main » employé seul ;
- la citation → la story porte la phrase entière sous *« Le coup du Guerrier, dans les mots de l'utilisateur — 2026-10-15 »*.

---

## Constats neufs de la seconde passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| N1 | 🟠 majeur | `match/text.ts:214` | **La correction annoncée « `text.ts` imprime les cases balayées » n'est prouvée par aucun test.** J'ai retiré le `.map(…)` qui imprime les cases de `also` : **les 1744 tests restent verts.** Le seul test qui joue un coup à trois cases — `board-views.test.ts:792` — se contente de `.not.toThrow()` et ne regarde jamais la phrase ; `text.test.ts:203` n'éprouve qu'un `attack` **sans** `also`. La branche est **exécutée** *(d'où les 100 %)*, le comportement n'est **pas** éprouvé | La conséquence en partie est petite — une phrase d'un outil de développement. Le défaut, non : c'est un test qui passerait encore si on cassait la fonction, et le compte rendu le présente comme une réparation livrée |
| N2 | 🟡 mineur | la story, ligne 235 | **La correction du constat 11 a cassé la table.** Le ⛔ qui explique les quatre lignes périmées est inséré **au milieu** du tableau « Les tests » : les lignes 227-233 forment une table, puis la note, puis les lignes 236-241 forment une **seconde table sans en-tête** — « la différence entre les deux » devient un titre de colonne | La liste des tests de la story ne se lit plus. Il suffit de déplacer la note sous la table |
| N3 | 🟡 mineur | `HANDOVER-STORY-3.13.md:53` | **Deux versions du même incident.** Le compte rendu écrit *« une passe sur **neuf** a échoué quatre fois … les **huit** passes complètes qui ont suivi sont vertes »* ; ce qui a été rapporté au coordinateur dit *« une passe sur **six** … **cinq** passes complètes depuis sont vertes »*. Les deux ne peuvent pas être vraies | Un incident qu'on raconte de deux façons n'est plus une observation. *(Sur le fond, il est expliqué : voir plus haut.)* |
| N4 | 🟡 mineur | `HANDOVER-STORY-3.13.md`, lignes 30, 72 | **Le compte rendu se contredit lui-même, à trois endroits.** Ligne 30 : le fichier neuf porte *« 34 tests »* ; ligne 51 : *« 38 tests »* — c'est 38, mesuré. Ligne 72 *(écart 1)* : la durée est *« une décision que j'ai prise seule »*, *« **À confirmer** »*, la constante s'appelle *« `UNTIL_HIS_NEXT_TURN` »*, et le chiffre *« est celui que la carte Racines imprime déjà »* — les trois sont démentis plus bas dans le même fichier *(lignes 134 et 178)* : la décision est ACTÉE, la constante s'appelle `MISSES_ONE_TURN`, et la carte *Racines* n'existe pas | `story-workflow.md` l'exige en toutes lettres : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent … Les corriger ou les dater »*. C'est le défaut qui a coûté une passe à la story 3.10 |
| N5 | 🟡 mineur | `HANDOVER-STORY-3.13.md`, lignes 13-24 | **La table « Les fichiers livrés » est celle du 2026-10-16.** Il y manque six fichiers que les corrections ont touchés : `match/end-of-turn.ts`, `match/spell.ts`, `scripts/actions.ts`, `scripts/board-views.test.ts`, `Docs/commandes.md`, `.claude/rules/parler-clair.md`. Et la ligne de `board/board.ts` ne nomme que `facingOfSide` : **`Unit.inForce`, qui est le cœur de la réparation, n'apparaît dans aucune ligne de cette table** | C'est la table qu'un lecteur ouvre pour savoir ce qui a bougé. Les corrections sont bien décrites plus bas, mais pas là |
| N6 | 🟡 mineur | la story, ligne 5 | La story est ✅ **DONE** et son chapeau dit encore *« Rien n'est codé. »* | — |

### Deux choses que je signale sans en faire un constat

- **Dix tests lancent un sous-processus sans délai explicite** — 4 dans `scripts/board-views.test.ts`, 6 dans `scripts/card-report.test.ts` — donc avec les 5 000 ms par défaut de vitest. Un lancement coûte 310-424 ms *(mesuré cinq fois, machine chargée)*, soit treize fois de marge, et je n'ai vu aucun échec en huit passes. C'est antérieur à cette story ; `saved-match.test.ts` et `replay.test.ts` ont, eux, reçu leur `SLOW` à la story 3.9.
- **La liste `Refusal` du glossaire compte 30 des 31 refus du moteur** : `targetIsProtected` *(3.9)* et `nothingToDiscard` *(3.7)* n'y sont pas. Les deux mots que **cette** story ajoute — `unitCannotWalk` et `tooManyTargets` — y sont bien. C'est un retard antérieur, et aucun test ne tient cette liste-là *(seul le §8 de `Docs/moteur/reference.md` est tenu par un test)*.

---

## Ce qui est bien fait, à la seconde passe

- **Les deux bloquants avaient bien une seule racine, et elle est refermée au bon endroit.** Le pli du plateau part désormais de ce que la pièce **atteint** et non de ce qui est **écrit** sur elle ; `Unit.inForce` est confiné à trois lignes dans tout le dépôt, ne peut pas atteindre le plateau imprimé, et cinq lignes cassées sur cinq réveillent un test.
- **Le test du mat par immobilisation est construit comme il faut** : la même position avec `cannotAct` puis `cannotWalk`, **et** la preuve que sans rien de posé ce n'est pas un mat. Sans cette troisième assertion, la paire ne dirait rien.
- **Les chiffres annoncés sont justes cette fois, au chiffre près** — y compris la couleur de la mesure qui avait été fausse de 2, et les quatre comptes par fichier.
- **Les deux décisions sont écrites en tours, pas en prises de main**, et la règle de langue qui l'impose a été écrite en même temps.
- **Le garde-fou est plus serré qu'avant la story** : le trou par import profond que la première passe avait trouvé est fermé, et vérifié en écrivant les quatre formes du code interdit.

## Ce que je recommande

1. **Éprouver la phrase du balayage** *(N1)* : un test qui attend `refused attack d4 d5 e5 c5 by lower: more pieces named than one blow touches`, ou `attack d4 d5 e5` dans la phrase d'un coup accepté. Aujourd'hui, retirer l'impression ne fait rougir personne.
2. **Déplacer le ⛔ sous la table** des tests de la story *(N2)*.
3. **Reprendre le compte rendu** : les deux versions de l'incident *(N3)*, les trois contradictions internes *(N4)*, la table des fichiers livrés *(N5)*. Et retirer *« Rien n'est codé »* du chapeau de la story *(N6)*.
4. Rien à faire sur l'échec de tests : il est expliqué, et huit passes le disent.
5. **Au commit** : le lot change une règle de jeu visible en partie, donc **MINOR**, `0.26.0` → `0.27.0` dans le `package.json` racine, stagé avec le reste. À cette heure rien n'est stagé, rien n'est commité, et `package.json` est toujours à `0.26.0`.

---

*Seconde passe : rien n'a été modifié dans le dépôt en dehors de ce fichier. Les lignes cassées l'ont été dans deux copies hors du dépôt — `wt2` et `p2` —, restaurées et comparées fichier par fichier à l'original. Le diff des 41 fichiers suivis est resté **41 fichiers, 779 insertions, 160 suppressions** du début à la fin de la relecture, et `git status` est inchangé. Rien de stagé, rien de commité.*
