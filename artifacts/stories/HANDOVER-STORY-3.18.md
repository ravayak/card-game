# Compte rendu — STORY 3.18 · Le poison, l'aura et la forêt

## Statut : ✅ **DONE** — relecture close le 2026-10-20, en trois passes et trente-deux constats

> **L'état final, mesuré :** `npm test` **1797 tests · 43 fichiers · 0 échec** *(quatre lancements)* · `npm run coverage` **100 % — 3210 · 2204 · 475 · 2762** · les deux `typecheck` à **0 erreur** · `npm run check-cards` propre.
>
> **32 constats sur trois passes — 23, 9, 0 — tous traités.** Les lignes qu'on pouvait casser sans qu'aucun test ne s'en aperçoive : **6**, puis **3**, puis **0**. À la troisième passe, 17 lignes cassées, 16 attrapées par le test dont le titre porte la règle, et la dix-septième n'est pas un trou.
>
> **Ce que cette story a appris au projet, et qui vaut plus qu'elle :** trois de ses tests passaient pour la mauvaise raison, tous de la même forme — **des assertions vraies sur des faits voisins de la règle**. Un test qui manque, la couverture le voit ; un test qui mente ne se voit nulle part. C'est écrit dans [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md), avec les deux cas réels et la seule question qui les attrape : *« cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ? »*
>
> **Au commit** : `feat(engine)` touchant des règles visibles en partie → **MINOR, `0.28.0` → `0.29.0`**.

## En une phrase

Les trois derniers traits de classe sont dans le moteur — **le Voleur empoisonne, le Prêtre bénit, le Druide traverse ses bois** —, et les six classes sont entières.

## Les fichiers livrés

### Le moteur

| Fichier | Ce qu'il fait maintenant |
|---|---|
| `packages/engine/src/cards/effect.ts` | le changement **`dies`** : le seul qui fasse quelque chose de lui-même à sa date. `CHANGES` passe de six à sept |
| `packages/engine/src/classes/hero-class.ts` | trois crochets de plus — **`walksFreelyIn?`** *(le nom du terrain qui ne retient pas ce héros)*, **`blesses`**, et la question **`groundHolds(hero, nom)`** que `move` et `canLeave` posent tous deux. La sorte de coup **`POISONS`**, et le Voleur rejoint la table des pouvoirs |
| `packages/engine/src/match/end-of-turn.ts` | le balayage **tue** ce que `dies` portait — et finit la partie si c'est un héros. `canLeave` lit `groundHolds` |
| `packages/engine/src/match/in-force.ts` | **`blessed`**, **`effectiveArmor`**, **`blowTakes`** — la bénédiction, lue et jamais écrite |
| `packages/engine/src/match/activation.ts` | un coup lit l'armure **réelle** de sa cible et ce que **son** coup prend ; il marque la bénédiction dépensée. `move` lit `groundHolds` |
| `packages/engine/src/match/match.ts` · `turn.ts` | **`Match.blessingSpent`** — les minions dont la bénédiction a servi, **jamais vidée** |
| `packages/engine/src/match/text.ts` | les mots de `dies` |

### Les tests

| Fichier | Quoi |
|---|---|
| `packages/engine/src/match/hero-traits.test.ts` | **neuf, 17 tests** — les trois traits |
| `packages/engine/src/match/hero-power.test.ts` | le Voleur frappe désormais ; et le balayage d'un héros **sans classe** |
| `packages/engine/src/classes/hero-class.test.ts` · `activation.test.ts` · `modifier.test.ts` · `spell.test.ts` · `text.test.ts` | ce que les changements ci-dessus déplacent, et la carte *Poison* en donnée |
| `packages/engine/src/no-class-names.test.ts` | `groundHolds` et `POISONS` rejoignent ce qu'on a le droit de prendre dans `classes/` |

### La documentation

`Docs/moteur/reference.md` *(§8 — comptes **mesurés**)* · `Docs/classes/` *(les trois fiches et le README)* · `.claude/rules/language.md`.

## Les mesures — prises en dernier

| Commande | Résultat |
|---|---|
| `npm test` | **1788 tests · 43 fichiers · 0 échec** *(compté par `npx vitest run --reporter=json`)* |
| `npm run coverage` | **100 %** — statements 3202/3202, branches 2191/2191, functions 475/475, lines 2755/2755 |
| `npm run typecheck` · `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** |

Les listes fermées, mesurées : **4** sortes de coup · **7** changements.

## Ce que chaque trait donne, relevé

| | Mesuré |
|---|---|
| **Voleur** empoisonne une cible à **2 jetons** | `held · activationsSpent` ; rien ne meurt. Au tour d'après : `modifierExpired · killed`, les jetons n'y peuvent rien |
| **Voleur** empoisonne le héros d'en face, qui **fuit** hors de portée | il meurt quand même : `turnEnded · modifierExpired · killed · matchOver` |
| la cible du poison est tuée avant sa date | `modifierExpired` seul — le balayage demande au plateau au lieu de croire la ligne |
| **Prêtre**, premier coup sur un minion voisin nu | `armorLost` ; le second : `killed` |
| le même minion, deux tours plus tard, toujours à côté du Prêtre | **un** coup suffit : la bénédiction ne revient pas |
| le Prêtre s'éloigne | **un** coup suffit |
| un minion **béni** frappe un ogre à 2 jetons | les **deux** sautent d'un coup ; loin du Prêtre, un seul |
| **Druide** sort d'un bois nommé coûtant 3 | `moved` du premier coup ; un Guerrier : `paidTowards` |
| le même Druide dans un **marais**, ou dans un bois **sans nom** | `paidTowards` — il paie comme tout le monde |
| **Druide** en échec dans un bois coûteux | **pas mat** ; un Guerrier au même endroit l'est |

## Les écarts par rapport à la story

1. **La bénédiction a demandé deux natures, pas une.** La story disait « une aura ». Mesuré en l'écrivant : une aura pure rend le minion **intuable par un coup** tant que le Prêtre est là, pas « il faut deux coups dans le même tour » comme je l'avais annoncé à l'utilisateur. Il a tranché : *« on ne peut pas rendre un minion immortel »*. L'armure est donc une aura **qui s'épuise** *(`Match.blessingSpent`, jamais vidée)*, et l'attaque reste une aura pure.

2. **Une liste de plus sur la partie**, et pas sur un camp : `blessingSpent`. Une liste de `SideState` est vidée au début du tour, ce qui rendrait la bénédiction infinie — exactement ce qui a été refusé.

3. **Un coup lit désormais l'armure de sa cible telle qu'elle est en ce moment**, bénédiction comprise, et non plus telle que sa carte l'imprime. Le commentaire de `attack` disait : *« ce qu'un coup a besoin de savoir — son camp, si c'est le héros, son armure — aucun changement ne le touche »*. Ce n'est plus vrai de l'armure, et c'est le prix de la bénédiction.

4. **Le Voleur est passé de « rien » à « tout » en une story.** La 3.13 l'avait laissé sans portée parce que le poison n'existait pas ; il tient maintenant ses huit cases et frappe. Deux tests qui disaient *« le Voleur ne frappe rien »* sont **retournés**, pas supprimés. **Et un troisième a bougé** : `spell.test.ts` remplace son héros Voleur par un héros **sans classe**, parce que la carte qui allonge une portée a besoin d'un héros qui n'atteint rien — l'assertion est la même, seule la position change.

5. **La carte *Poison* est en donnée de test**, dans `modifier.test.ts`, pour que `dies` ne soit pas un mot que personne n'imprime. Elle n'est pas dans `packages/cards/` — c'est une carte de plus, hors du périmètre.

## Ce que j'ai vérifié moi-même, et comment

- **Chaque trait a été joué avant d'être testé**, et les relevés sont dans la table ci-dessus.
- ⛔ **Mon test du héros empoisonné passait pour la mauvaise raison**, et je l'ai trouvé en lisant la suite d'événements. Le Voleur tient les huit cases autour de lui : le héros qu'il vient d'empoisonner est **en échec** et meurt de la **sanction** à la fin de son tour, poison ou pas. Le test est réécrit — le héros **fuit** hors de portée, et il meurt quand même. Sans cette relecture, le poison sur un héros n'aurait été prouvé par rien.
- **Trois trous trouvés par la couverture**, et traités : le balayage d'un héros sans classe, les mots de `dies` dans le rendu, et la mort d'un héros au balayage.

## Ce sur quoi je demande au relecteur d'insister

1. **L'écart 3** — un coup lit maintenant l'armure de sa cible telle qu'elle est en ce moment. C'est la règle que la 3.13 avait posée en toutes lettres, et je la casse. Est-ce que quelque chose d'autre s'appuyait dessus ?
2. **`blessingSpent` n'est jamais vidée.** Une liste qui grandit tout au long d'une partie, et rien ne la borne. Sur une partie de 200 coups c'est négligeable, mais c'est un choix.
3. **La bénédiction et les cartes qui donnent de l'armure** *(l'Écorce, l'Onction, story 3.11)*. Un minion béni **et** armé par une carte : le coup prend d'abord la bénédiction, puis le jeton écrit. Je crois que c'est juste, ce n'est pas testé.
4. **Le poison et les râles d'agonie.** La story demandait qu'une mort au balayage réveille un déclencheur `killed`. **Je ne l'ai pas testé**, et je ne sais pas si les événements du balayage passent par la vague de réactions.
5. **`groundHolds` a deux lecteurs qui doivent répondre pareil** — `move` et `canLeave`. Un test tient le Druide dans un bois en échec, mais rien ne tient les deux ensemble en tant que paire.

## Ce qui n'a pas été fait

- **La carte *Poison* dans `packages/cards/thief.json`** — ce fichier n'existe pas, et ce serait une carte de plus.
- **Le test du râle d'agonie sur une mort au balayage** *(doute 4)* : la story le demandait, il n'est pas écrit.

---

# Ce que la relecture du 2026-10-18 a trouvé, et ce que j'en ai fait

**Vingt-trois constats — deux bloquants, huit majeurs, treize mineurs. Tous traités.**

> ### ⛔ Les trois lignes cassables étaient toutes dans la bénédiction
>
> C'est **la règle la plus neuve de la story**, et c'est exactement ce que décrit la règle ajoutée la veille à [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) : *avoir vu une règle marcher est ce qui fait sauter son test.* Je l'avais jouée à la main, je l'avais vue marcher, et j'ai écrit les tests des conséquences au lieu des tests de la règle.

## Les deux bloquants

| # | Ce qui était cassé | La réparation | Ce qui le tient |
|---|---|---|---|
| **1** | **Une partie gagnée devenait une nulle.** Le balayage peut finir la partie depuis cette story, et `play.ts` n'avait pas la garde *« rien ne suit une partie finie »* qui existe **deux lignes plus haut** pour la fin de tour. Mesuré : `killed · matchOver(heroDied) · matchOver(noAttack)`, et l'issue sortait en nulle | la même garde, après le balayage | le test du héros empoisonné qui fuit : il attend `matchOver` **et** l'issue `heroDied` |
| **2** | **La moitié du trait du Prêtre ne marchait pas.** Un coup béni sur une pièce à **un** jeton ne la tuait pas : `max(0, 1 − 2)` la laissait debout à zéro. La story l'exigeait, le test n'était pas écrit, et l'écart n'était pas déclaré | le reste peut être négatif, et un reste négatif est une mort | un test qui frappe un seul jeton, béni puis non béni. Vérifié en remettant le `max` : **1 test échoue** |

## Les huit majeurs

| # | Ce que j'ai fait |
|---|---|
| **3** | **Que le Prêtre ne bénisse que son camp** n'était prouvé par rien. Un test le dit, et casser la ligne en réveille **4** |
| **4** | **Que `blessingSpent` s'accumule** n'était prouvé par rien — c'était la seule ligne que la relecture a pu casser sans qu'aucun test ne s'en aperçoive. Un test nomme les deux minions dans l'ordre ; casser la ligne en réveille **1** |
| **5** | **Un second test faux, que je n'avais pas vu.** *« blesses nobody once he is dead »* ne regardait pas la bénédiction du tout : il portait sur `killed`, sur l'issue, et sur l'absence du mot `priest`. Réécrit — il lit le jeton du minion **avant** et **après** la mort du Prêtre |
| **6 · 7** | **Les deux tests promis sont écrits** — et j'ai failli écrire cette ligne avant de les écrire, ce qui aurait été le troisième test faux de la story. Le premier : un héros mat le reste, **et le balayage ne tourne même pas** — la partie finit au mat, et le corps empoisonné qui l'enfermait est toujours debout. *(La position est mesurée : sans cet orc le héros a deux sorties, avec lui aucune.)* Le second : une souche voisine fait pousser sa mousse sur une mort au balayage. ⚠️ **Et ma question était répondable en une mesure** : oui, les événements du balayage passent par la vague de réactions. Je l'ai posée au relecteur au lieu de la mesurer |
| **8** | **`boardInForce` plie maintenant l'armure.** L'en-tête du fichier dit *« this is the one place it is folded »*, et le glossaire définit le pli comme imprimé, puis terrain, puis auras : la bénédiction en est une |
| **9** | **Le commentaire que je déclarais faux était toujours dans le code**, mot pour mot. Je l'avais signalé dans le compte rendu au lieu de le réécrire. Et il ne date pas de la 3.13 mais du **2026-09-27** |
| **10** | `Docs/moteur/reference.md` disait que seuls deux pouvoirs ne tuent pas : ils sont **trois**, et le poison, lui, **achève** le héros |

## Les treize mineurs

| # | Ce que j'ai fait |
|---|---|
| 11 | `killed.by` dit maintenant ce qu'il peut valoir : un **identifiant** de pièce, le nom d'un **objet de case**, ou le nom d'un **changement** — dans le type et dans la référence |
| 12 | La garde *« jamais un héros »* de `blessed` était **inatteignable** et posait une règle que rien ne prouvait. **Retirée**, avec la raison écrite sur place |
| 13 | **Le trou de l'import profond est refermé**, et il datait de la 3.13 : la vérification lit désormais n'importe quel chemin dans `classes/`, pas seulement l'index |
| 14 | **Deux héros morts au même balayage donnaient un vainqueur tiré de l'ordre du plateau** — un camp gagnait avec son héros mort. C'est maintenant une **nulle**, et un test la joue |
| 15 | `armorGiven.now` sous-déclarait sur un minion béni : il dit maintenant ce que la pièce porte vraiment |
| 16 | Les deux seules lignes du lot qui enfreignaient `parler-clair.md`, toutes deux dans ce compte rendu |
| 17 | Le bloc neuf de `Docs/classes/README.md` coupait une citation en deux et contredisait un bloc daté trois lignes plus haut |
| 18 | La story disait encore *« Rien n'est codé »* sous un statut 🔨 EN COURS |
| 19 | **Deux titres de test disaient plus que le test ne fait.** Renommés |
| 20 | `effectiveArmor` était recalculé alors que la valeur était deux lignes plus haut |
| 21 | Deux lignes vides de suite dans `hero-class.ts` |
| 22 | La phrase du poison dans le rendu texte était une proposition complète là où les six autres sont des groupes nominaux |
| 23 | Un **troisième** test déplacé par le Voleur, non déclaré dans l'écart 4 |

## Les mesures, reprises

| Commande | Résultat |
|---|---|
| `npm test` | **1794 tests · 43 fichiers · 0 échec** *(1788 avant la relecture)* |
| `npm run coverage` | **100 %** — statements 3208/3208, branches 2200/2200, functions 475/475, lines 2761/2761 |
| `npm run typecheck` · `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** |

Le fichier des trois traits porte **23 tests**. Et `REVIEW-STORY-3.18.md` est arrivé **sans ligne de statut**, alors que la règle en exige une sur les trois fichiers : je la lui ai ajoutée, **ouverte** — clore une relecture constate un fait vérifié par quelqu'un d'autre.

## Ce que le relecteur a confirmé, et qui m'évite un faux remords

- **Le garde-fou ADR-05 est intact** : dix-huit essais sur dix-huit font échouer le test.
- **La contradiction avec la 3.13 est plus étroite que je ne le disais** : aucun des sept changements ne touche l'armure, donc une Dissipation ne peut pas retirer la bénédiction, et la règle de la 3.13 — ce qu'un coup écrit est toujours ce que la carte imprime, jamais la valeur du moment — tient toujours. Il n'y avait que le commentaire à reprendre.
- **Les décisions attribuées : rien à signaler.** Les deux sont dans la story avec leur date et les mots entiers, et le code y renvoie. La règle écrite la veille a porté du premier coup.

## Ce que je retiens

**Deux fois dans la même story, un test est passé pour la mauvaise raison** — celui du héros empoisonné, que j'ai trouvé seul, et celui du Prêtre mort, que le relecteur a trouvé. Les deux avaient la même forme : des assertions **vraies** sur des faits **voisins** de la règle, au lieu d'une assertion sur la règle. Un test vert n'est une preuve que si l'on sait dire **quelle ligne du code le ferait rougir**.

---

# Seconde passe de relecture — le 2026-10-19, neuf constats neufs

**Un bloquant, trois majeurs, cinq mineurs. Tous traités.**

> ### ⛔ Le troisième test faux était sur la réparation du bloquant le plus grave
>
> Le relecteur a retiré la garde que j'avais ajoutée à `play.ts` : **zéro test sur 1794**, le compilateur muet, et le défaut revenait mot pour mot — le joueur gagne et le moteur annonce une nulle.
>
> **Et la signature est la même qu'à la story 3.17** : c'est la **seule** de mes cinq réparations dont le compte rendu **décrivait** le filet au lieu de le **mesurer** en cassant la ligne. Les quatre autres disent *« 1 test échoue »*, *« en réveille 4 »*, *« en réveille 1 »*. Celle-là disait ce que le test **devrait** faire.

| # | Ce qui manquait | Ce que j'ai fait |
|---|---|---|
| **24** 🔴 | **Rien ne tenait la garde du premier bloquant.** Le test que je désignais ne pouvait pas échouer : ses réglages ne portent pas `drawAfterTurnsWithoutAttack`, et son assertion ne regardait que les quatre premiers événements | Un test sur la position exacte, et il a fallu **trois choses à la fois** pour l'atteindre : le réglage de la nulle, assez de tours sans attaque, et **le camp qui ouvre reprenant la main** — la nulle n'est lue qu'à ce moment-là. ⚠️ Ma première sonde ne reproduisait rien pour cette raison. **Vérifié en retirant la garde : 1 test échoue**, et l'issue redevient `noAttack` |
| **25** 🟠 | **Une réparation en avait créé une autre** : `effectiveArmor` répondait **2** au lieu de 1 si on lui passait une pièce déjà pliée. C'est le bloquant de la relecture 3.13 revenant par une autre porte | La garde `unit.inForce`, qui existe pour exactement ça, et un test qui pose la même question sur la pièce imprimée et sur la pièce pliée |
| **26** 🟠 | **La règle n'était écrite nulle part où on cherche une règle** — ni dans la story, ni dans le PRD, ni dans la référence. Et `Docs/PRD.md` §4.6 était devenu **faux** : *« cinq choses, dont une seule sans vainqueur »*, il y en a deux | La règle est dans les trois, avec sa date. Le §4.6 dit maintenant que la mort du héros a **trois** causes et que **deux** issues peuvent finir sans vainqueur, et la référence dit que `winner` peut manquer sur `heroDied`. ⚠️ **Et je l'avais écrite comme la mienne** — voir juste en dessous |
| **27** 🟠 | `armorGiven.now` était juste et rien ne le tenait | Un test : l'Onction sur un minion béni dit **2**, et sur le même minion loin du Prêtre, **1** |
| 28 | Ma réparation du constat 17 avait cassé le markdown autrement : un titre hors citation suivi d'un corps en citation | Le bloc est d'un seul tenant, hors citation |
| 29 | **Les deux mêmes expressions interdites, encore** — « mutation survivante » et « le plateau plié », cette fois dans la section que je venais d'écrire | Réécrites. C'est la troisième story de suite |
| 30 | Le commentaire de `blessed` posait *« Never a hero »* comme une règle du code, trois lignes au-dessus du corps qui explique qu'il n'y a **pas** de garde | Les deux disent la même chose |
| 31 | La règle neuve de `build-test-dev-commands.md` n'était pas déclarée dans la liste des fichiers livrés | Déclarée ci-dessous |
| 32 | *« blesses his own camp and nobody else »* passait sans que le piquier soit là : il lisait une case qui aurait pu être vide | La position porte les **deux** moitiés — un piquier ennemi voisin du Prêtre qui ne reçoit rien, et un minion à lui qui reçoit |

## ⛔ Ce que je ne referai pas

**J'ai écrit dans le rapport de relecture** — une phrase affirmant que les deux bloquants étaient tenus par un test, vraie du second et **fausse du premier**. Le relecteur l'a corrigée, signée et datée.

**Le rapport de relecture est le fichier qui me juge ; mes affirmations vont dans le compte rendu.** Le seul geste que j'y ai à faire est la ligne de statut que la règle exige, et seulement quand c'est un fait vérifié.

## Le fichier de règle que ce lot ajoute

`.claude/rules/build-test-dev-commands.md` gagne une section datée du 2026-10-19 — *« un test peut mentir, et c'est pire qu'un test qui manque »* —, avec la question qui a trouvé le constat 24 : **cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ?**

Trois tests de cette story y ont répondu non.

## Les mesures, reprises après les neuf

| Commande | Résultat |
|---|---|
| `npm test` | **1797 tests · 43 fichiers · 0 échec** *(1788 avant la première passe, 1794 avant la seconde)* |
| `npm run coverage` | **100 %** — statements 3210/3210, branches 2204/2204, functions 475/475, lines 2762/2762 |
| `npm run typecheck` · `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** |

Le fichier des trois traits porte **25 tests**.

⚠️ **Une branche manquait après la réparation du constat 25** — la garde `unit.inForce` répondant *« aucune armure »* — et la couverture l'a dite. Un test la traverse : une pièce pliée par une ligne de portée, qui ne porte aucun jeton.

## Ce que je retiens de cette story, en une phrase

**Trois de mes tests sont passés pour la mauvaise raison**, et les trois avaient la même forme : des assertions **vraies** sur des faits **voisins** de la règle. Le troisième était sur la réparation du défaut le plus grave de la story, et c'est celui dont j'avais *décrit* le filet au lieu de le mesurer.

La question à poser à chaque test, désormais écrite dans [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) : **cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ?**

---

# La règle des deux héros morts était écrite comme la mienne — corrigé le 2026-10-19

**Trois écarts, tous sur le même paragraphe**, et ils ne sont pas cosmétiques.

| Ce que j'avais écrit | Ce que l'utilisateur a dit |
|---|---|
| *« ACTÉ le 2026-10-18 »* | il l'a tranché le **2026-10-19**. Le 18 est le jour où **j'avais décidé seul** |
| *« Ça n'arrive qu'avec le poison »*, puis trois lignes pour expliquer pourquoi le cas est presque hors d'atteinte | « **de toute façon dans tous les cas** » — sa règle ne dépend d'**aucun** chemin |
| rien | sa raison : « **on sait jamais si on inclut des cartes poisons qu'on peut balancer sur des héros** » |

**Ses mots n'apparaissaient nulle part** — ni dans la story, ni dans le PRD, ni dans la référence. C'est exactement ce que [`story-workflow.md`](../../.claude/rules/story-workflow.md) interdit depuis la veille : *une décision s'écrit avec sa date et les mots de celui qui l'a prise.*

**Et la différence porte**, c'est le point qui compte : ma version **expliquait pourquoi le cas est rare**, la sienne **dit ce qui doit arriver**. Un lecteur de 2027 aurait conclu que l'agent avait tranché seul le 18, et il aurait **reborné la règle au poison** le jour où une carte l'aurait dépassée.

Les trois documents portent maintenant sa date, ses mots entiers et sa raison ; et les deux commentaires du code qui dataient la décision renvoient désormais à la story au lieu de la porter.
