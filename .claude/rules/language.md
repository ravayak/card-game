# Langue : code en anglais, documentation en français

## La règle

**Tout ce qui est exécuté ou stocké est en anglais. Tout ce qui est lu par un humain pour discuter du projet est en français.**

| En **anglais** | En **français** |
|---|---|
| Noms de variables, fonctions, classes, types | `Docs/` — PRD, architecture, audits |
| Noms de fichiers et de dossiers | `artifacts/epics/` — les epics |
| **Clés et valeurs du JSON des cartes** | `artifacts/stories/` — les stories |
| Identifiants de cartes (`id`) | Les échanges avec l'utilisateur |
| **Commentaires dans le code** — voir [`commentaires-en-anglais.md`](./commentaires-en-anglais.md), qui ne dit que ça *(2026-12-10)* | Le texte affiché au joueur *(via i18n)* |
| Messages de commit, noms de branches | |
| **Ce qu'un script de développement affiche** | |
| Tables et colonnes SQL, codes d'erreur | |

## Exemples

```ts
// ❌
const grille = { c3: { bloqueDeplacement: "ennemis", bloqueRayons: false } };
function controleDe(unite, plateau) { … }

// ✅
const board = { c3: { blocksMovement: "enemies", blocksSight: false } };
function controlOf(unit: Unit, board: Board): SquareSet { … }
```

```json
// ❌ des clés en français, et le nom affiché dans la donnée
{ "nom": "Archer", "portee": 4, "forme": "rayon", "cout": { "points": 19 } }

// ✅ la même carte : un id anglais stable, des clés anglaises, un coût par couleur
{ "id": "archer", "range": 4, "shape": "ray", "cost": { "generic": 3 } }
```

**Chaque carte porte son `id` anglais, dès le document de conception.** [`Docs/cartes-communes.md`](../../Docs/cartes-communes.md) et [`Docs/classes/`](../../Docs/classes/README.md) sont écrits en français, mais leur colonne `id` est la donnée : c'est elle qui partira en JSON à l'Epic 3. Une carte ajoutée à l'un de ces deux fichiers **sans son `id`** est une carte incomplète — sinon quelqu'un l'inventera plus tard à partir du nom français, et deux traductions du même mot donneront deux identifiants.

> ### ⚠️ Une exception, et une seule — le mémo de la simulation
>
> *Tranché par l'utilisateur le 2026-10-25, en écrivant la story 4.1.3 — voir sa table « Les huit décisions de l'utilisateur ».*
>
> La page `/simulation` porte un **mémo des commandes** : un dépliant par verbe, avec ses paramètres expliqués. **Ses phrases sont en français**, comme [`Docs/commandes/`](../../Docs/commandes/README.md), parce que c'est de la documentation et que la documentation de ce dépôt est en français.
>
> **Ce qu'on tape, lui, reste en anglais** — `lower consecrate:white`, `replay --from <match>` : ce sont les mots du moteur, et on les recopie tels quels.
>
> La frontière est donc : **l'explication en français, l'exemple en anglais**. Elle est tenue par les données elles-mêmes — `Verb.does` et `Form.does` sont des phrases françaises, `Form.example` est une ligne de commande.

**Ce qu'un script affiche est en anglais.** `npm run show-board` est un outil de développement, pas un écran de jeu : ses messages d'erreur, ses légendes et ses en-têtes sont dans la langue du code. Mélanger les deux dans une même commande — un message d'erreur en anglais sous une légende en français — donne une sortie qui ne ressemble à rien. *(Tranché le 2026-09-10, après la relecture de la story 1.4.)*

**Le nom affiché ne vit pas dans la carte.** La carte porte un `id` stable en anglais ; le nom français (« Archer », « Piquier ») vit dans un fichier de traduction. C'est ce qui permettra de traduire le jeu sans toucher aux données.

> ### ⛔ L'ANGLAIS EST LA LANGUE DE BASE DES CARTES — tranché le 2026-11-03
>
> *Les mots de l'utilisateur, en relisant la première sortie du lecteur de cartes :*
>
> > *« les cartes doivent toutes être écrites en anglais de base et ensuite avec des traductions proposées en français. Le jeu sera international rappelle toi. Donc il faut un système d'internationalisation en place »*
>
> **`en` est la première langue, `fr` en est une traduction.** Les deux sont complètes, et les deux passent le test de complétude.
>
> ⚠️ **« Première » veut dire première de la liste, pas « par défaut ».** `cardText(card, words)` **exige** sa langue, et `languageCalled(code)` rend `undefined` quand il ne la trouve pas : le paquet ne choisit jamais à la place de son appelant. C'est l'écran qui décidera, à la story 4.1.6.1. *(Relecture du 2026-11-03, constat 7 : cette ligne promettait un recours qui n'existe pas.)*
>
> ⚠️ **Ça ne change pas la règle du dessus** — un identifiant reste anglais, une documentation reste française. Ça ajoute une langue **de données**, à côté du français, pour le texte que le joueur lit.
>
> ⚠️ **Et le test qui confronte les noms aux documents de conception ne vaut que pour le français** : `Docs/` est écrit en français, et l'anglais n'y est écrit nulle part. `en.ts` est la seule source des noms anglais.

> ### ✅ Et ce fichier existe depuis la story 4.1.6 — `packages/card-text/src/languages/fr.ts`
>
> La règle ci-dessus promettait « un fichier de traduction » depuis le début du projet. **Il est là.** Il porte, pour chaque carte, son nom français **et son genre** — « la Vieille souche », « l'Archer » —, parce que les mots qui entourent un nom s'y accordent et qu'un genre est du français, pas une donnée de la carte.
>
> Il porte aussi **une phrase par mot du moteur**, et un test échoue si l'un manque. Le détail est dans [`Docs/moteur/lire-une-carte.md`](../../Docs/moteur/lire-une-carte.md).
>
> ⚠️ **Et les noms ne s'y recopient pas à la main** : un test confronte chacun à celui que [`Docs/cartes-communes.md`](../../Docs/cartes-communes.md) et [`Docs/classes/`](../../Docs/classes/README.md) écrivent à côté de son `id`. Sans lui, les documents de conception et le jeu diraient deux noms différents, et personne ne s'en apercevrait.

> ### ⚠️ On dit **la simulation**, jamais « la table de jeu »
>
> *Tranché par l'utilisateur le 2026-10-27, en lisant l'adresse de la page. Ses mots :*
>
> > *« Entre temps il faut sinon absolument changer ce endpoint "/table" qui a été choisi et qui est très mal nommé. on préfèrera "/simulation" par exemple »*
>
> *et, quand on lui a demandé jusqu'où aller :*
>
> > *« On ne dit pas table d'abord. ce n'est pas français c'est un plateau de jeu. ensuite en anglais table ne correspond pas à ce qu'on désire mettre dans la simulation !! On ne simule pas un plateau ; on simule un match ou une partie représentées sur un plateau. »*
>
> **Deux fautes dans un seul mot.** En français, le meuble sur lequel on joue est un **plateau de jeu**, pas une table de jeu. Et en anglais, `table` dit « un tableau de données » — là où ce qu'on fait est **simuler une partie**.
>
> | Ce qu'on simule | Le mot |
> |---|---|
> | une **partie**, coup par coup | `match` — c'est elle qu'on simule |
> | le **plateau** sur lequel elle se joue | `board` — il ne se simule pas, il se dessine |
> | l'outil qui fait les deux, au terminal **et** dans le navigateur | **la simulation** — `simulation` |
>
> | En français | En anglais |
> |---|---|
> | **la simulation** *(l'outil : `npm run match`, `npm run replay`, et la page)* | `simulation` — le paquet `packages/simulation`, la page `/simulation`, sa route `/api/simulation`, `apps/web/lib/simulation.ts` |
> | **l'écran de la simulation** *(ce que le navigateur dessine, et qui assemble les cinq morceaux)* | `SimulationScreen` — `apps/web/components/simulation/screen.tsx` |
> | **ce que la page reçoit à chaque échange** *(le texte, et de quoi se redessiner)* | `Simulation` — `apps/web/lib/simulation.ts` |
>
> ⚠️ **Mots interdits** : « table de jeu », « la table », `table`, `TableOfPlay`, `MatchOnTable`, `/table`.
>
> ### ⚠️ Où le vieux mot survit — **trois endroits, et pas un de plus**
>
> *Cette liste était à moitié écrite jusqu'au 2026-10-27 : elle ne nommait que la première ligne, et sa phrase de conclusion disait « l'epic 4 porte le mot neuf » alors que les comptes rendus de l'Epic 4 gardaient le vieux. **Elle disait donc le contraire du compte rendu de la 4.1.3**, qui exemptait en plus toutes les relectures. Relevé par la septième passe de relecture.*
>
> | Ce qui garde le vieux mot | Pourquoi |
> |---|---|
> | les stories, comptes rendus et relectures **clos de l'Epic 3** — `STORY-3.8.1-la-table-de-jeu.md` en tête — et la ligne de [`EPIC-03-cartes.md`](../../artifacts/epics/EPIC-03-cartes.md) qui nomme cette story | des **archives datées** : elles disent ce qui a été écrit ce jour-là |
> | **tous les `REVIEW-STORY-*.md`**, y compris ceux de l'Epic 4 | ce sont **les mots du relecteur**, pas les miens. On ne récrit pas ce qu'un autre a signé |
> | **le corps des comptes rendus de l'Epic 4** — les mesures, les chemins de fichiers, les constats, tels qu'ils étaient ce jour-là | un compte rendu est **le récit d'une journée** : `apps/web/lib/table.ts` **était** le nom du fichier le 2026-10-25, et le récrire ferait mentir le récit |
>
> ⚠️ **Mais le TITRE d'un compte rendu porte le mot neuf**, parce qu'un titre ne raconte rien : il **nomme sa story**, et les deux stories ont été renommées. Les titres de `HANDOVER-STORY-4.1.1.md` et `HANDOVER-STORY-4.1.3.md` ont été corrigés le 2026-10-27, après avoir été oubliés une première fois.
>
> **Tout le reste porte le mot neuf, sans exception** : le code, `Docs/` en entier, ces règles, `artifacts/` — **les études comprises** *(`etude-journal-de-partie-duelyst.md` écrivait « c'est la table de jeu qui l'écrit dans le journal » : corrigé le 2026-10-27)* —, l'Epic 4, et les stories ouvertes.

## Glossaire — à respecter à la lettre

Un concept, un mot. Ne jamais introduire un synonyme.

> ⚠️ **Le mot français « camp » recouvre deux notions**, et l'anglais en demande deux. *Les unités d'un camp* → `side`, l'appartenance. *Invoquer dans son camp* → `homeZone`, les rangées 1-2 ou 7-8. Ce n'est pas une moitié de plateau : c'est un quart, et le reste n'appartient à personne.
>
> ⚠️ **Les deux camps s'appellent `LOWER` et `UPPER`, jamais `white` et `black`.** Ce n'est pas une partie d'échecs : la couleur ne veut rien dire ici, et la classe (Chasseur, Mage…) se choisit partie par partie, donc elle ne peut pas nommer un camp non plus. Ce qui ne change jamais, c'est **le bout du plateau où l'on déploie** — `LOWER` tient les rangées 1-2, `UPPER` les rangées 7-8 (PRD §3, « camp bas » et « camp haut »).

### Le plateau
| Français | Anglais |
|---|---|
| plateau | `board` |
| case | `square` *(jamais `cell`, `tile` ni `case`)* |
| **croisement** *(une classe et une couleur — le Prêtre noir, le Guerrier rouge. **Jamais « case »**, qui est la case du plateau et rien d'autre)* | `pool` — le jeu de cartes de ce croisement |
| occupée | `occupied` |
| terrain | `terrain` |
| camp *(zone : rangées 1-2 / 7-8)* | `homeZone` |
| zone d'invocation | `homeZone` — **c'est la même zone**, le PRD n'en distingue pas deux |
| voisines | `neighbors` |
| entre deux cases | `between` |
| rayon | `ray` |
| ligne de vue | `sight` |
| bloquer les rayons | `blocksSight` — *tout* ce qui arrête un rayon, **unités comprises** |
| **un abri** *(un terrain qui arrête les tirs : le rayon s'arrête **avant** la case, et seule une unité voisine atteint celui qui s'y tient)* | `cover` — `board.cover()` · les terrains qui abritent : `coverMask(terrain)` |
| jeu de cases *(l'ensemble des cases qui répondent oui à une question)* | `SquareSet` |
| bloquer le déplacement | `blocksMovement` |
| position *(ce qu'il y a sur le plateau à un instant)* | `position` |
| placement *(une case et ce qui s'y trouve)* | `placement` |
| notation *(l'écriture textuelle d'une position)* | `notation` |
| **objet de case** *(la troisième chose qu'une case peut porter, à côté de l'unité et du terrain — 3.8. Il attend, il agit une fois, il s'en va. Le terrain, lui, est permanent ; une unité marche et tient des cases)* | `Item` — `does` · `side` · sur le plateau : `board.itemAt(case)` · `withItem` · `withoutItem` · `items()` |
| **le nom d'un objet de case** *(ce qu'il **fait**, comme un terrain, jamais le nom de la carte qui l'a posé — ADR-05. **Un nom, pas un verbe** : le mot se lit dans la notation `b3:killer@lower` **et** dans la phrase « killer kills pike on c3 ». `kills` donnait « kills kills pike », tranché le 2026-10-04)* | `ItemKind` — `killer` *(le Piège du Chasseur : le premier minion ennemi qui entre meurt)* · la liste : `ITEM_KINDS` |
| **poser un objet de case** *(l'effet de carte, et son événement)* | l'effet : `lay` — `where` · `item` · `hidden?` · l'événement : `laid` |
| **un objet que l'autre camp ne voit pas** *(3.14, ACTÉ le 2026-10-21 — la **seule** exception à « tout ce qui est sur le plateau est vu », PRD §3.1. Sa case est **vide** pour l'autre, pas « il y a quelque chose » : rien. Seul le fait qu'il serve le révèle, et alors l'autre apprend tout. ⚠️ **Il ne tient aucune case** — comme tous les objets : le contrôle se lit sur les unités, jamais sur les objets, et c'est ce qui garde un mat lisible)* | sur l'objet : `Item.hidden?` · dans la notation : `/hidden` — `b3:killer@lower/hidden` · sur l'effet : `lay { …, hidden? }` |
| **une position lue depuis un camp** *(3.14 — la forme canonique n'est plus unique : elle l'est **pour un camp**. Sans camp, c'est la vérité entière, et c'est ce que le journal d'une partie garde — sinon elle ne se rejoue plus)* | `renderPosition(board, seenBy?)` · dans la simulation : `show board <camp>` |
| **l'objet se déclenche** *(il a servi, il s'en va — l'événement porte le camp dont il était et la case ; la mort du minion est dite juste après, par `killed`, avec `by: 'killer'`)* | `sprung` — **l'événement, et plus rien d'autre.** Depuis la 3.10 aucune fonction ne s'appelle comme ça : `sprang()` et `match/items.ts` sont supprimés, et ce à quoi l'objet réagit est une donnée, `ITEM_TRIGGERS` |
| piège *(un objet de case, qui paralyse — PRD §3.1, pas encore écrit)* | `trap` |
| forme canonique *(l'unique écriture d'une position donnée)* | `canonical` |
| ne bloque personne | `blocksMovement: BLOCKS_NOBODY` |
| bloque tout le monde | `blocksMovement: BLOCKS_EVERYBODY` |
| bloque les ennemis | `blocksMovement: BLOCKS_ENEMIES` |
| forêt | `wood` |
| marais | `marsh` |
| **ravin** *(on ne le traverse pas, les flèches passent au-dessus — c'est lui qui prouve que barrer le passage et arrêter les projectiles sont deux choses)* | `RAVINE` *(données d'essai)* |
| **montagne** *(une forêt qui donne en plus une case de portée — **à qui tire ou lance des sorts**, et en retirant les cases voisines à son occupant : c'est un terrain qui élève, voir `rangeBonus`)* | `MOUNTAIN` *(données d'essai)* |
| **colline** *(la portée d'une montagne, sans son abri)* | `HILL` *(données d'essai)* |
| **forteresse** *(3.9 — personne n'y est frappé **ni ciblé par un sort**, et qui s'y tient ne frappe rien à côté de lui. ⚠️ **Sauf s'il s'est exposé** *(4.9)* : agir de loin depuis l'abri lève la protection, le camouflage **et** l'exemption d'échec, et alors un tir ou un sort l'atteint — jamais un coup porté d'une case voisine, qui ne le menace même pas. La **case**, elle, reste visable : c'est ce qui permet de la raser. Deux par plateau, **tirées au sort à l'installation** sur le rang que disent les réglages (3.10) ; **aucune carte n'en construit**)* | la propriété : `Terrain.protects` · dans la notation : `protects` · les cases : `board.sheltering()` · le refus d'un coup : `targetIsProtected` · les rangs où elle peut tomber : `rules.shelterRanks?` — **`[3]` depuis la 4.9**, donc le rang ne se **choisit** plus — le tirage a lieu et consomme la graine, il n'a plus rien à choisir —, la case si |
| **ce qu'une pièce est** *(4.9, **écrit sur la carte depuis la 4.10** — elle frappe au corps à corps, elle tire, ou elle lance des sorts. ⚠️ **Une LISTE sur une carte, un mot sur une classe** : l'utilisateur a tranché la liste le 2026-12-12, contre ma recommandation — *« une liste ? si jamais une créature est hybride, il faut pouvoir prévoir le cas »* —, alors qu'aucune pièce du jeu n'est hybride *(le Prêtre et le Druide l'ont été une heure le 2026-12-10 : « on facilite les choses, druide et prêtre lanceurs de sorts également c'est réglé »)*. ⚠️ **Donc une seule question**, `kindsOf(pièce)`, qui rend une liste dans les deux cas : la **classe** pour un héros — le Prêtre lance à portée 1, une règle qui lirait sa portée lui refuserait ce qu'il doit gagner — et `kinds` pour une créature. Lire `unit.kinds` directement serait aveugle à tout héros. ⚠️ **Obligatoire sur toute unité imprimée** — *« Toujours obligatoire »*, 2026-12-12 —, **tenu par le validateur et non par le type** : l'exiger sur `UnitTemplate` rendrait `{}` inécrivable, donc toute unité qu'un test fabrique. ⚠️ **Et une pièce qu'une carte a posée en porte TOUJOURS**, invoquée par un sort *ou* déployée au tour zéro : les deux recopient ce que la carte imprime. Une pièce sans catégorie est donc un **héros sans classe**, une pièce d'une **position écrite à la main** — le mat `checkmate-in-the-corner` que le jeu livre —, ou une unité de **test**, et rien d'autre. ⚠️ **Le Pavois est `melee`, le Chambellan est `caster`, et ce n'est pas la portée qui les sépare** *(tranché le 2026-12-13)* : ni l'un ni l'autre n'a de portée. Le Pavois **ne fait rien** — il occupe sa case, il arrête les rayons —, donc `melee` est ce qu'il est : un corps. Le Héraut, le Confesseur et le Chambellan **agissent** par un pouvoir qu'on déclenche, donc ils lancent des sorts. **La règle : on lit ce que la carte FAIT, jamais ce qui lui manque** — `melee` n'est pas un défaut par défaut. ⚠️ **Et le nombre a disparu du moteur** : la 4.9 devinait une créature sur sa portée imprimée, `>= 2`, ce qui était une règle de jeu dans le moteur — le constat 9 de sa relecture, le seul qui ait survécu à sa clôture)* | `PieceKind` — `MELEE` · `SHOOTER` · `CASTER` · la liste : `PIECE_KINDS` · sur la carte : `UnitTemplate.kinds` · sur la pièce posée : `Unit.kinds?` · dans la notation : `/kind-shooter`, **un mot par catégorie**, et **refusé sur un héros** *(tranché le 2026-12-13 : « refuse le mot sur un héros » — il était accepté, réaffiché et jamais lu)* · sur un choix : `Target.kind?`, vrai si la pièce en partage **au moins une** · la table des six classes : `KIND_OF` · **la seule lecture** : `kindsOf(unit)` — `board/control.ts` · pour un héros seul : `kindOf(hero)` — `classes/hero-class.ts` |
| **ce que cache un abri** *(4.9 — un terrain qui arrête les tirs cache qui s'y tient, **sauf s'il s'est exposé**. Le mur reste, ce qui tombe est le camouflage)* | `coverMask(terrain, units)` — `board/board.ts` · `board.cover()` |
| **un terrain qui élève** *(4.9 — une tour, une forteresse. Qui s'y tient **ne frappe pas ce qui est à ses pieds** : ses cases voisines lui sont retirées. ⚠️ **Lu sur la donnée, jamais sur un nom** (ADR-05) : un terrain élève s'il **protège** ou s'il **donne** de la portée — et « donne » strictement, un marais qui en retire n'élève personne. ⚠️ **Et ça dit tout seul, en géométrie, ce que l'utilisateur voulait pour le Prêtre** : sur une tour, étoile 1 **+1** moins les voisines = l'anneau à distance 2. Aucune pièce n'a besoin de deux portées)* | `elevates(ground)` — `board/control.ts` · ce qu'un terrain donne et à qui : `given(ground, unit)` · la question : `shootsOrCasts(unit)` — ⚠️ **les deux ont perdu leur paramètre `printed` à la 4.10**, qui a remplacé la devinette sur la portée imprimée par `kindsOf(unit)` |
| **agir de loin depuis un abri, c'est s'exposer** *(4.9 — tirer ou lancer un sort depuis une forteresse **ôte la protection** pour son tour et celui de l'adversaire. ⚠️ **Ça n'ouvre pas le corps à corps** : un coup porté d'une case voisine n'atteint jamais qui s'abrite, exposé ou non. ⚠️ **S'exposer lève l'abri, le camouflage ET l'exemption d'échec** *(tranché le 2026-12-12 : « Un tir OU un sort », puis « oui » à l'échec)*. ⚠️ **Mais une pièce VOISINE ne menace rien et ne frappe rien**, exposé ou non. Sans cette règle elle tuerait par la sanction avec un coup qu'elle n'a pas le droit de porter *(mesuré)*. ⚠️ **Et c'est le camouflage, pas le mur, que l'exposition lève.** La forteresse arrête les flèches : si elle les arrêtait encore, aucun tir n'aurait pu répondre à l'exposé, et seul un sort passerait. Donc un tir trouve l'exposé, et un rayon qui ne fait que **passer** sur son abri est toujours arrêté. ⚠️ **Et un pouvoir de pièce expose comme une carte**, parce qu'il agit sur ce qui se passe hors de l'abri. ⚠️ **Aucune carte ne l'imprime** : le moteur l'écrit)* | le changement : `exposed` · sur la pièce pliée : `Unit.exposed?` · ce qui l'écrit : `attack()` — `match/activation.ts` · `exposedByCasting()` — `match/spell.ts` · ce qui le lit : `reaches(target, from, square)` · `cards/target.ts` · la durée : `ANSWERING_TURN` |
| **ce qu'une forteresse donne à qui y tire ou y lance un sort** *(4.9 — une case de portée, parce qu'on y est en hauteur. ⚠️ **Pas à un frappeur**, et elle retire ses cases voisines à son occupant, comme tout terrain qui élève — voir `rangeBonus`. *(Le titre de cette entrée disait « à qui s'y tient » jusqu'au 2026-12-12, deux lignes au-dessus de l'entrée qui dit à qui — relecture, passe 8.)* ⚠️ **Dans les réglages, jamais dans le moteur** (ADR-04) : `SHELTER` ne porte aucun nombre. Absent, elle ne donne rien)* | `rules.shelterRangeBonus?` — **1** dans `packages/rules/default.json` |
| **un sort traversant** *(à venir, noté le 2026-10-09 : il passe à travers les obstacles et **ignore l'abri d'une forteresse**. Aucune carte ne l'écrit, et il n'a pas encore de mot)* | — |
| **on ne pose aucun objet de case dans une forteresse** *(tranché le 2026-10-09 : « IMPOSSIBLE ». Un piège y tuerait celui qui vient s'abriter, ce qui est tout ce qu'un abri sert à faire. Le validateur l'exige de **toute** carte qui pose un objet)* | la condition : `protectsNobody` · le problème : `mayShelter` |
| **conquérir un terrain** *(une forteresse vide est ouverte aux deux ; celui qui y met une unité la prend. **À qui elle est ne s'écrit nulle part** : c'est lu sur l'occupant par le plateau en vigueur, comme une aura est lue sur sa pièce)* | `boardInForce` — `in-force.ts` |
| **ce qu'un terrain donne au camp qui le tient** *(3.12 — la fontaine de mana : un cristal de plus au début du tour de celui dont une pièce est dessus. Le miroir exact de `Unit.gives` : **relu chaque fois, écrit sur personne**, donc entrer, sortir et mourir dessus ne demandent aucun ménage. ⚠️ **Au CAMP**, et c'est ce qui le sépare de `rangeBonus`, qui va à **la pièce**. Une case vide ne donne rien ; deux cases tenues s'additionnent ; le plafond de cristaux le borne comme le reste. **Un bonus de plus est une clé de plus sur ce type et un lecteur là où il s'applique** — la notation et `groundGives`, eux, ne bougent pas)* | sur le terrain : `Terrain.gives` — le type : `TerrainGives` *(`crystals`)* · la lecture : `groundGives(board, side)` — `in-force.ts` · dans la notation : `gives-crystal-1` |
| **raser un terrain** *(l'effet de carte : il retire le terrain d'une case, **tout de suite**. Sur un **Mur de force**, il **révèle ce que le mur cachait** — le mur recouvre, il ne détruit pas, acté le 2026-09-27. À ne pas confondre avec `unground`, le changement qui retire le terrain **à une date**, au balayage)* | l'effet : `raze` — `where` · l'événement : `razed` |
| **le sol porte du terrain** *(la condition qu'exige une carte qui détruit un terrain : sans elle, raser une case nue coûterait un cristal pour rien, en silence)* | `hasGround` |
| **la forme qu'un nom de terrain doit avoir** *(une seule question, posée par les trois qui la vérifient — la notation qui le lit, le validateur de cartes, et les réglages. Elle vient de la grammaire : une position s'écrit en mots séparés par des espaces et des `+`, donc un nom qui en porte un ne se relirait jamais. Une carte imprimant `"dark wood"` passait `check-cards` et produisait une position que le moteur refusait de lire — relecture 3.16)* | `isTerrainName(mot)` — `board/notation.ts` |
| **effacer une partie** *(4.1.3, **récrit à la 4.3** — tout ce qui était gardé d'elle : **sa ligne de la table `match` et ses coups**, un par un. Ne vaut **que** pour une partie : un début de partie s'efface avec `delete-position`, et une partie livrée avec le jeu ne s'efface pas du tout. ⚠️ Avant la 4.3 c'était un **dossier** qu'on retirait, et une porte étroite — `checkedToForget` — gardait `rmSync` ; les deux sont supprimés, il n'y a plus de dossier)* | le verbe : `delete-game` · ce qui efface : `MatchStore.forget(id)` · sur la réponse : `Answer.removed` |
| **le nom libre d'une partie** *(4.1.3 — « le mat du PRD ». **L'identifiant ne bouge jamais** : il reste le nom du dossier et ce qu'on tape. Absent veut dire « sans nom », et c'est le cas de toute partie écrite avant la 4.1.3 — `checkedLog` ne refuse aucune clé inconnue, donc aucune migration)* | sur la partie : `SavedMatch.name?` · le verbe : `rename-game` · ce que la liste en montre : `MatchListed` — `listedMatch(id, text)` |
| **un nom déjà porté par une autre partie** *(4.3.4 — `rename-game` le refuse, comme `save-position` refuse un début de partie déjà nommé. ⚠️ **C'est le verbe qui refuse, pas la base** : l'index sur `(scope, name)` n'est pas unique, et on ne le rend pas unique — le joueur doit lire une phrase qui parle de son jeu, pas une violation de contrainte. Se renommer de son propre nom passe : ce n'est pas un conflit, c'est une ligne qui ne change rien. Demandé par l'utilisateur le 2026-12-05, contre ma recommandation : *« on va se retrouver avec 36 parties du meme nom donc »*)* | la porte : `checkedToRename(words, done, taken)` — appelée par les **deux** points d'entrée, avant la première écriture. ⚠️ **Ce qu'elle reçoit est `everyNameTaken(store)`** *(4.3.3)* : vos parties **et** les démonstrations. Lui passer `listed()` la rend aveugle à la moitié des noms, puisque cette liste écarte les démonstrations depuis cette story. ⚠️ **Et elle a une jumelle** : `checkedToKeepAsDemo`, pour `demo-game`, qui pose un nom lui aussi — même corps, `refusedIfTaken` |
| **quand une partie est née** *(4.3.4 — lue dans la colonne `created_at`, **jamais décodée de l'identifiant**, qui dirait la même chose d'une façon que personne ne peut vérifier. La porte tenue en mémoire la pose à la première écriture, et son horloge **se donne**, sans quoi la date ne pourrait se comparer à aucune valeur écrite en clair)* | sur la partie listée : `MatchListed.born?` · l'horloge : `matchesHeld(comesWithTheGame, now)` |
| **ce qu'une ligne de la liste des parties dit** *(4.3.4 — le nom, **l'identifiant court toujours**, la date, les coups. ⚠️ **Dans `apps/web/lib/`, jamais dans un composant** : la couverture ne mesure pas les `.tsx`, donc ce qui décide vit là où il est mesuré)* | `MatchRow` — `name?` · `id` · `born?` · `played` · la lecture : `rowOf(one)` · mise bout à bout : `rowSays(one)` · `apps/web/lib/matches.ts` |
| **les douze premiers caractères d'un identifiant** *(4.3.4 — assez : les 48 premiers bits d'un `uuid` de version 7 sont la milliseconde de naissance, donc deux parties ne peuvent pas les partager, et trente-six caractères ne tiennent pas dans une liste)* | `shortId(id)` — `SHORT` |
| **une date écrite pour un humain** *(4.3.4 — `05/12 09:14`, **sans l'année** : la liste sert à reconnaître une partie parmi celles d'hier et d'aujourd'hui, pas à dater une archive. Une date illisible se rend telle quelle, jamais `Invalid Date`)* | `bornOn(iso)` |
| **comment on appelle une partie à l'écran** *(4.3.4 — son nom, ou son identifiant court. ⚠️ **Une seule façon, et elle est mesurée** : un `asClock` en faisait une seconde et ne savait lire que l'ancien identifiant d'horloge `2026-10-25T10-00-00-000Z` — devant un `uuid` il rendait les trente-six caractères bruts. Il est supprimé)* | `titleOf(one)` |
| **combien de parties, combien de coups** *(4.3.4 — deux comptes, deux mots : un bouton dit « supprimer 3 parties », une ligne dit « 3 coups ». Ils ont vécu sous `howMany` et `howMany2`, et le second ne disait rien)* | `howManyMatches(count)` · `howMany(count)` |
| **ce qu'une suppression groupée va effacer** *(4.3.4 — la phrase de la confirmation. ⚠️ **Elle les NOMME, une par ligne** : « supprimer 3 parties ? » ne dit pas lesquelles, et une case cochée par erreur ne se verrait jamais)* | `aboutToErase(chosen)` |
| **une partie de référence** *(4.1.7, **supprimée à la 4.3.1**. Le dossier `replays/` et le verbe `keep-as` qui y écrivait n'existent plus : ce que le dépôt livre est écrit dans **le fichier de seed**, et c'est la « partie livrée avec le jeu », plus bas)* | — |
| **garder une partie comme partie de référence** *(4.1.7, **supprimé à la 4.3.1**. Le verbe écrivait un dossier commité, et il avait servi une fois ; l'utilisateur, le 2026-12-02 : *« keep-as???????????????????????????? hein??? quoi???? »*. Pour livrer une deuxième partie, on écrira ce qu'il faut à ce moment-là)* | — |
| **un début de partie** *(4.3 — le plateau avant le premier coup : les pièces posées, les cartes données, et rien de joué. **On n'y joue pas** : on en COMMENCE une partie, qui est une partie neuve. Son **nom** est sa clé — c'est lui qu'on tape après `start-game-from` — et il vit en base depuis que l'utilisateur a tranché : *« je ne veux plus de fichier en local »*)* | la porte : `StartStore` — `all` · `keep` · `forget` · les deux supports : `startsInDatabase(rows, scope)` · `startsHeld()` · la table : `match_start` · ce que la page en montre : `seenOf(all)` · ce que `answer()` en reçoit, chargé d'avance : `StartsInHand` — `inHandOf(all)` |
| **une partie de démonstration** *(4.3.3 — marquée **depuis la page**, dans son environnement : on la regarde coup par coup, et plus aucun coup ne s'y ajoute. ⚠️ **Ce n'est pas une partie livrée avec le jeu** : celle-là est écrite en SQL, la même pour tout le monde, et rien ne peut la changer ; celle-ci, son joueur la démarque, la renomme et l'efface quand il veut. Elle **porte un nom obligatoirement** — une liste de démonstrations qui n'afficherait que des uuid ne servirait à rien —, elle peut être marquée **en cours de partie**, et ce qu'on en dérive par `at` n'en est pas une. Les **neuf** tranchées par l'utilisateur le 2026-12-06)* | sur la partie : `SavedMatch.demo?` · sur la ligne listée : `MatchListed.demo?` · la colonne : `match.demo` · les verbes : `DEMO_GAME` — `demo-game "<nom>"` · `UNDEMO_GAME` — `undemo-game` · la liste : `MatchStore.demos()` · le refus, **en français avant celui de la base** : `playable(saved)` — `saved-match.ts` · ce que la page en reçoit : `Simulation.demos` · ⚠️ **deux démonstrations ne portent pas le même nom** *(tranché le 2026-12-06 : « Ça ne doit pas être possible… ». Ce n'est pas la base qui refuse — l'index n'est pas unique, 4.3.4 — mais **les deux verbes qui posent un nom**, par la même porte)* : `checkedToKeepAsDemo(words, done, taken)` · le corps partagé avec `checkedToRename` : `refusedIfTaken(done, taken)` · **le nom de ce qu'on en dérive** *(tranché le 2026-12-06 : « elle prend le nom suivi d'une marque (« le mat du PRD (2) ») »)* : `markedApart(name)` — le numéro de la source augmenté de un, jamais le premier libre, qui demanderait la liste des parties |
| **une partie livrée avec le jeu** *(4.3 — elle est finie, on la regarde coup par coup, et **rien ne peut y jouer** : un déclencheur de la base le refuse, un second refuse qu'on change sa ligne, et un troisième protège les débuts de partie livrés *(4.3.1)*. Elle est écrite dans le fichier de seed)* | sur la ligne : `match.shipped` · sur un début : `match_start.shipped` · la liste : `MatchStore.shipped()` · son identifiant, calculé depuis son nom : `idOfShipped(name)` — `match-store-db.ts` |
| **le fichier de seed** *(4.3.1 — ce que le dépôt livre, écrit **en SQL** dans une migration à lui : deux débuts de partie et la partie du §11 du PRD, une ligne par environnement. `npm run db:reset` le joue avec les autres migrations, et **il n'y a plus de commande de seed**. ⚠️ **Pas `supabase/seed.sql`**, qui ne tourne qu'en local : la partie livrée doit exister dans tous les environnements)* | le fichier : `supabase/migrations/20261129120100_seed_data_matches.sql` · ce qui protège ce qu'il a posé : la colonne `shipped`, et trois déclencheurs |
| **ouvrir tout ce qu'une page ou une commande doit ouvrir** *(4.3 — les parties, les débuts, et les débuts chargés d'avance. Une seule fonction, parce que les trois appelants en ont besoin ensemble)* | `simulationOpened(chosen, env, version)` |
| **où les parties sont gardées** *(4.2 — la porte. Un fichier aujourd'hui, la base demain, et **la mémoire** pour une partie en cours. Même raisonnement que `CardStore` (ADR-20) : aucun appelant ne construit de chemin de fichier. ⚠️ **Asynchrone**, là où `CardStore` est synchrone — une écriture en base rend une promesse, et aucune astuce ne la rend immédiate. Ça ne contamine pas `answer()`, qui n'écrit rien : le programme répond au joueur, **puis** il garde)* | `MatchStore` — **neuf questions** *(sept jusqu'à la 4.3.3 : le compte oubliait `shipped`, arrivé à la 4.3, et `demos`)* : `keep` · `append` · `read` · `moves` · `list` · `listed` *(4.2.2 — les parties **telles qu'une liste les montre**, nom libre et nombre de lignes ; la base y répond d'une seule requête, là où lire chaque partie en ferait une par ligne. ⚠️ **Elle écarte les démonstrations depuis la 4.3.3**, qui ont leur propre question)* · `shipped` *(les parties livrées avec le jeu)* · `demos` *(4.3.3 — celles qu'on a marquées)* · `forget` · **et les deux listes réunies** : `everyNameTaken(store)` *(4.3.3 — tous les noms déjà portés, ce que `checkedToRename` **et** `checkedToKeepAsDemo` reçoivent ; deux requêtes, et seulement pour les **deux verbes qui posent un nom**)* · les deux supports : `matchesHeld()` · `matchesInDatabase(rows, scope, engine)` |
| **ouvrir la porte que le choix désigne** *(4.2.2 — le choix dit `--scope local`, ceci en fait un `MatchStore`. ⚠️ **Dans le paquet, jamais dans `scripts/` ni dans `apps/web`** : les trois appelants en ont besoin — les deux commandes et la page —, et c'était écrit deux fois avant cette story)* | `storeOpened(chosen, env, version)` — `store-open.ts` |
| **la partie que la ligne nomme** *(4.2.2 — le premier mot, sauf pour les deux verbes qui créent une partie. C'est ce qui permet de la charger **avant** `answer()`, qui est synchrone et doit le rester : lire la base ne l'est pas)* | `namedInLine(words)` |
| **le contexte, avec la base derrière** *(4.2.2 — il rend la **seule** partie qu'on a chargée, et refuse toute autre. Avec les fichiers il ne remplace rien : le chemin d'origine dit **quel** fichier n'est pas lisible)* | `overStore(chosen, disk, named, loaded)` |
| **où regarder quand une partie n'est pas là** *(4.2.2 — la phrase qu'un refus imprime. Envoyer quelqu'un fouiller un dossier pour une partie qui vit en base lui ferait douter d'un identifiant qui est juste — c'est ce que le refus faisait jusqu'à la 4.3, en nommant `packages/simulation/matches/`. Absente, le refus ne dit pas où regarder — et plus aucun chemin de production ne la laisse absente, depuis la relecture du 2026-12-01)* | sur les deux contextes : `Context.keptIn` · `Replaying.keptIn` · la phrase de la base : `keptInBase(scope)` |
| **le témoin d'un coup** *(4.2 — ce que le moteur a répondu, gardé à côté de la ligne tapée. **Il ne sert pas à rejouer** — les lignes suffisent — il sert à **vérifier** : au rejeu on recalcule, on compare, et le premier coup qui diffère est le défaut. Parce que *« déterministe »* est une affirmation sur le moteur, pas une garantie)* | `MoveRecorded` — `n` · `at` · `side` · `typed` · `events` · la table : `MOVE_TABLE` — `match_move`. ⚠️ **Et plus de fichier** *(4.3)* : `MOVES` — `moves.jsonl` — est supprimé, un coup est une ligne de la base |
| **un coup qui vient d'être joué** *(4.2 — sans son numéro ni son heure, et c'est voulu : le numéro n'est connu que de ce qui garde la partie, l'heure que de l'hôte. Les poser dans le moteur obligerait celui qui joue à inventer un numéro qu'il ne peut pas connaître)* | `LinePlayed` — `side` · `typed` · `events` · ce qui le complète : `moveRecorded(line, n, at)` · sur la réponse : `Answer.lines` · ce qui les ajoute en les numérotant : `appendAll(store, id, lines, at)` |
| **là où un rejeu a dérivé** *(4.2 — le **premier** coup qui ne redonne plus la même chose, et lui seul : les suivants en sont la conséquence, et une liste de cinquante divergences cacherait celle qu'on cherche)* | `Drift` — `n` · `typed` · `says` · la lecture : `driftOf(recorded, replayed)` · la phrase : `driftSays(drift)` · ⚠️ **l'écriture d'un événement, clés triées** : `written(value)` — sans elle, une colonne `jsonb` réordonnant ses clés faisait dériver **toute** partie de la base, et aucun fichier ne pouvait le montrer |
| **la source et le témoin se confrontent** *(4.2 — les lignes tapées sont gardées deux fois : la **source**, qu'on rejoue d'un bloc, et le **témoin**, un coup par entrée. Une duplication assumée **parce qu'elle est gardée** : un désaccord est une trouvaille, pas un accident. ⚠️ **Et « gardée » veut dire appelée** : la fonction a existé deux jours sans appelant, et la story affirmait pendant ce temps que la duplication était tenue — relecture du 2026-11-30, constat 7. C'est `npm run replay --from` qui la pose, à l'ouverture d'une partie)* | `theyAgree(source, witness)` · la source : `LineTyped` — `by` · `action` · ce qui l'appelle, avec la dérive : `driftIn(saved, cards, recorded)` — `drift.ts` · la partie rejouée : `replayedMoves(saved, cards)` |
| **l'identifiant d'une partie de la base** *(4.2 — un `uuid` de **version 7**, fabriqué **de notre côté** : les 48 premiers bits sont la milliseconde, donc il se trie dans l'ordre des naissances **comme du texte**, et les écritures restent groupées dans l'index. `pg_uuidv7` n'existe pas dans l'image Supabase locale et l'`uuidv7()` de Postgres arrive en **18** ; on est en 17)* | `newMatchId()` · fabriqué d'une heure et de hasard : `matchIdFrom(at, random)` · `RANDOM_BYTES` · `LAST_MILLISECOND`. ⚠️ **Aucun lecteur** : un `timeOfMatchId` a existé une journée et a été retiré le 2026-11-30, personne ne l'appelait. Que la milliseconde soit bien en tête est épinglé par des identifiants **écrits en dur** dans les tests |
| **le numéro d'un coup** *(4.2 — un de plus que ce qui est gardé, à partir de 1. La porte le refuse autrement, **doublon comme trou** : la base refuse déjà le doublon toute seule — `primary key (match_id, n)` — mais un fichier accepterait tout, et un trou ne se verrait nulle part au rejeu)* | `nextMoveNumber(kept)` · la porte : `checkedToAppend(move, kept)` |
| **l'environnement** *(4.2, demandé par l'utilisateur le 2026-11-29 : « on aura une colonne scope partout dans chaque table pour pouvoir distinguer nos environnements ». ⚠️ **Il se tape, il ne se devine pas** : la même base porte les deux, donc une valeur par défaut ferait lire `local` à qui voulait `prod` — ou, dans l'autre sens, **écrire dans les vraies parties**)* | `Scope` — `LOCAL` · `PROD` · `SCOPES` · l'option : `SCOPE_OPTION` — `--scope` · la colonne : `scope`, sur **les deux** tables |
| **ce qu'on tape avant tout** *(4.2, réduit à la 4.3 — il n'y a plus de choix de support : **les parties vivent en base**, et seulement là. Reste l'environnement, qui ne se devine toujours pas)* | la lecture : `storeChosen(argv)` — `Chosen` |
| **ce qu'on demande à un client Postgres** *(4.2 — quatre verbes, écrits comme un type à nous. C'est ce qui rend la traduction — quelle table, quelles colonnes, quel filtre — mesurable **sans Docker** : un test donne quatre fonctions et lit ce qu'on leur a passé. ⚠️ **`update` existe pour une raison précise** : effacer la ligne d'une partie pour la réécrire emportait **tous ses coups**, par `on delete cascade` — mesuré, quatre commandes et un seul coup gardé. ⚠️ **Une erreur de la base casse tout de suite** : `@supabase/supabase-js` ne lève pas, il rend `{ data, error }`, et ignorer `error` est la faute silencieuse classique)* | `Rows` — `insert` · `update` · `select` · `remove` · l'adaptateur : `rowsInSupabase(client)` · la forme qu'on attend du client : `SupabaseLike` |
| **le journal technique** *(4.2 — ce qu'un programme qui joue imprime pour qu'on puisse le dépanner. **Ce ne sont pas les parties** : une partie est une donnée, gardée sans limite ; le journal est cent fois plus bavard et ne sert que quelques jours, donc il **s'imprime** et l'hébergeur l'affiche. ⚠️ **Chaque ligne dit de quoi elle parle**, sans quoi elle ne sert à rien le jour où on cherche la partie de x contre y parmi dix mille — donc une ligne qui ne nomme rien **n'est pas écrite**. **Deux champs, et jamais aucun des deux** *(4.3.1)* : `Note.match` pour une partie, `Note.start` pour un début de partie. Les mettre dans un seul champ ferait mentir sa définition, et le dépôt sépare `match` et `match_start` partout ailleurs. Et il part sur la **sortie d'erreur** : la réponse du joueur est sur l'autre)* | `Note` — `level` · `match?` · `start?` · `says` · `typed` · `why` · ce qui décide : `notesFor(words, done)` · l'échec d'une écriture : `notKept(id, why)` · celui d'un début de partie : `startNotKept(name, why)` *(4.3.1)* · ce qui s'est passé : `BEGAN` · `PLAYED` · `CHANGED` · `FORGOTTEN` · `NOT_KEPT` · `NOT_KEPT_START` · les gravités : `LEVELS` — `INFO` · `WARN` · l'outil : **pino**, appelé dans `scripts/match.ts` |
| **comment on joint la base** *(4.2 — l'adresse et la clé, ou un refus qui **nomme** ce qui manque. ⚠️ **La clé de service, pas celle du navigateur** : les deux tables ont RLS activé et forcé et tous les droits retirés à `anon` et `authenticated`, donc la clé publiable ne peut rien. Et son nom ne commence **pas** par `NEXT_PUBLIC_`, ce qui est exactement ce qui l'empêche de partir au navigateur)* | `Connection` — `url` · `key` · `connectionIn(env)` · `URL_VARIABLE` · `KEY_VARIABLE` |
| **les parties livrées avec le jeu, sous les deux noms qu'on peut taper** *(4.3 — une partie livrée s'appelle `mate-in-nine` **et** porte l'identifiant que `idOfShipped` calcule de ce nom. La porte qui refuse d'écrire dessus doit connaître les deux, sinon elle laisse passer celui qu'on n'a pas listé)* | `shippedAsTyped(words, shipped)` — `store-open.ts` |
| **ouvrir la page, ou dire pourquoi la base n'a pas répondu** *(4.3 — la base éteinte doit donner **la phrase de la commande**, pas une page blanche. Il vit dans `apps/web/lib/`, qui est mesuré, et la page ne porte plus de `catch` : relecture du 2026-12-01, constat 15)* | `openedOr(open, chosen)` — `apps/web/lib/simulation.ts` · sur la réponse : `Simulation.failed` |
| **on ne joue pas sur une partie que le jeu livre** *(4.1.7, récrit à la 4.3.1 — la porte, passée par les **deux** points d'entrée avant la première écriture. ⚠️ **Ce n'est pas le seul rempart, et c'est voulu** : la base refuse la même chose par deux déclencheurs, en UPDATE **et** en DELETE — les deux événements de Postgres, pas des verbes. Celle-ci existe pour que le joueur lise **une phrase qui parle de son jeu** au lieu d'une erreur de Postgres qui lui montre une empreinte hexadécimale. ⚠️ **Appelée par l'entrée, pas par `answer()`**, qui reste pure et ne sait pas ce que le dépôt livre)* | `checkedToWrite(words, done, shipped)` |
| **où le rejeu en est, sur le disque** *(4.1.7 — **un seul fichier**, à la racine de la simulation, et il porte l'identifiant. Il a quitté le dossier de la partie parce que celui d'une référence est **commité** : un signet dedans salissait `git status` à chaque rejeu. Et c'est une simplification — il n'y a jamais eu qu'un rejeu à la fois, ce que l'ancien code fabriquait à la main en effaçant les autres curseurs)* | le fichier : `CURSOR` — `replay.json` · ce qui le lit : `openCursor(text)` · le rejeu ouvert, **une question et deux lecteurs** : `replayOpen(context)` |
| **sauvegarder une position comme situation de départ** *(4.1.3 — l'inverse exact de `start-game-from`. Il écrit le plateau, le camp au trait, ce que chaque camp possède et la graine. **Pas les cristaux, pas le tour** : une situation est un départ)* | le verbe : `save-position` · ce qui écrit : `keepPosition(name, written)` · le chemin d'écriture : `positionToWriteAt(name)` — **jamais `positionAt`** · sur la réponse : `Answer.wrote` |
| **effacer une situation de départ** *(2026-10-27 — **l'utilisateur est revenu sur son propre arbitrage** : *« non — git s'en occupe »* le 2026-10-25, puis *« une liste déroulante qu'on doit également pouvoir supprimer »* après avoir utilisé la page. **Deux portes** : le nom doit être un de ceux que le dossier liste lui-même, et le fichier doit être là où cette exécution écrit — sans quoi un agent sous `CARD_SIMULATION` effacerait une situation commitée du paquet)* | le verbe : `delete-position` — **jamais `delete-game`**, qui est celui d'une partie et se tape après son identifiant · ce qui efface : `forgetPosition(name)` · les deux portes : `checkedToErase(name, listed)` · `checkedToBeHere(name, here)` · sur la réponse : `Answer.erased` |
| **ce qu'on sait d'une situation de départ** *(4.1.3 — **compté dans le fichier**, jamais écrit dedans : les pièces, le terrain, les objets, les pioches, la graine. L'utilisateur a choisi ça plutôt qu'un champ `description`, « justement parce qu'elle ne peut pas mentir ». Une situation illisible porte `wrong`, la phrase même que la commande imprimerait, et la page ne tombe pas)* | `PositionSeen` — `name` · `facts?` · `wrong?` · les faits : `PositionFacts` · la lecture : `seenPosition(name, text)` |
| **où un rejeu en est** *(4.1.3 — la partie, le coup atteint, et combien elle en porte. Le serrage vit **à un seul endroit**, pour que la page et la commande ne puissent pas dire deux nombres différents)* | `Standing` — `id` · `at` · `played` · `standingIn(cursor, saved)` · `standingOf(context)` · sur le disque : `standingOnDisk()` |
| **ce qu'on peut taper** *(4.1.3 — la liste des verbes, lue **deux fois** : par les refus qui listent les verbes, et par le mémo de la page. Une liste, deux lecteurs, donc les deux ne peuvent plus se contredire)* | `Verb` — `words` · `needsMatch` · `after?` · `does` · `forms` · une façon de l'écrire : `Form` — `words` · `needs` · `takes` · `does` · `example` · un paramètre : `Parameter` — `written` · `says` · les listes : `MATCH_VERBS` · `REPLAY_VERBS` · `VERBS` |
| **ce qu'un camp tient** *(4.1.5 — sa main, et sa pioche **dans l'ordre où elle sera piochée**. Deux listes, pas deux comptes : la page en fait des pastilles qu'on clique pour ouvrir la carte, et un compte ne se clique pas. ⚠️ **Une lecture, deux lecteurs** : le dessin d'un plateau imprimait déjà ces deux listes en bas et les perdait aussitôt — les deux passent par `cardsHeld` maintenant, donc la ligne imprimée et les pastilles ne peuvent plus se contredire)* | `Held` — `hand` · `deck` · la lecture : `cardsHeld(match)` · avec la partie dont il parle : `HeldInMatch` — `id` · `sides` · sur les deux réponses : `Answer.held` · `Replayed.held` · sur ce que la page reçoit : `Simulation.inHand` |
| **ce qu'une pioche donnée répond** *(4.1.5 — « lower got 3 cards — 3 in hand, 0 in deck », devant le plateau. **Les trois nombres sont comptés sur le moteur**, jamais recopiés de ce qui a été tapé : une main est les `handSize` premières cartes de la pioche, donc trois cartes données atterrissent toutes en main — et c'était la confusion du 2026-10-28, *« l'affichage me dit que j'ai en main 3 cartes mais rien dans le deck ??? »*)* | `gotCards(side, held)` |
| **l'index des cartes** *(4.1.5 — la page qui montre les 39 cartes rangées par classe, chacune dans un dépliant qui porte **son fichier au caractère près**. ⚠️ **Rien n'y est traduit** : écrire une carte en français est la story 4.1.6, et la couleur d'un prix s'écrit avec le mot de la carte — `3 generic` — parce que la liste des couleurs n'est pas fermée)* | la page : `/cards` · une carte telle qu'on la montre : `CardShown` — `card` · `v` · le catalogue : `shownCards(store)` · une section : `CardsSection` — `title` · `cards` · le rangement : `cardsByClass(cards, classes)` · les cartes sans classe : `COMMON` · ce qu'une carte est : `whatItIs(card)` · son prix : `priceOf(cost)` — `Pill` |
| **un morceau de JSON coloré** *(4.1.5 — le JSON découpé en morceaux, chacun sachant ce qu'il est, pour le colorer **sans jamais fabriquer de HTML**. ⚠️ **Une clé se reconnaît à ce qui la SUIT** : `"id"` et `"sentinel"` sont la même chaîne pour JSON, et seuls les deux points qui viennent après font de la première une clé)* | `Piece` — `text` · `is` · ce qu'il peut être : `Morsel` — `key` · `text` · `number` · `word` · `plain` · la liste : `MORSELS` · le découpage : `piecesOf(json)` · le JSON d'une carte : `jsonOf(card)` |
| **les chemins qui passent le proxy sans compte** *(4.1.1, élargi à `/cards` à la 4.1.5 — ce sont des outils de développement sur les fichiers du disque, ils n'ont pas d'utilisateur. ⚠️ **Des égalités, jamais un `startsWith`** : la première version laissait passer tout chemin commençant par `/api/simulation`. ⚠️ **Et sans cette liste la page renvoie vers `/auth/login`** — le proxy du modèle Supabase redirige tout ce qui n'y est pas. S'appelait `isTheSimulation` jusqu'à la 4.1.5, quand une seconde page s'y est ajoutée)* | `needsNoAccount(pathname)` — `apps/web/lib/no-account.ts` · la liste : `OPEN_TO_ALL` — `SIMULATION` · `SIMULATION_ROUTE` · `CARDS` |
| **les mots du moteur, par liste** *(4.1.3 — les **dix-neuf** listes et leurs **187** mots *(la 4.7 en a ajouté une, les deux mots réservés d'une couleur ; la 4.9 une autre, ce qu'une pièce est, plus le changement `exposed`)*. **Trois lecteurs** : `Docs/moteur/reference.md` §8, le test qui le tient, et l'index de la page)* | `ENGINE_WORDS` — `says` · `words` |
| **le nom d'un terrain** *(3.16 — `wood`, `fortress`, `marsh`. **Le moteur ne le lit jamais** : il le compare au mot qu'une carte imprime, comme il compare `white` et `black` sans savoir ce qu'est une couleur. La liste n'est pas fermée et vit dans les données. Absent, le terrain est **anonyme**, et aucune carte qui nomme un terrain ne peut le toucher — c'est le cas de tous ceux écrits avant la 3.16)* | sur le terrain : `Terrain.name` · sur un choix et sur une zone : `name` · sur le terrain qu'une carte pose : `Ground.name` · dans la notation : `name-wood`, un mot clé comme `cost-2` et **pas un mot nu**, sinon toute faute de frappe deviendrait un nom de terrain |
| **comment s'appellent les deux forteresses que le moteur pose** *(3.16 — le seul terrain qu'il pose lui-même, donc le seul qu'il doive nommer : sans nom, aucun Bélier ne pourrait la casser. **Le mot vient des réglages**, jamais d'une constante du code)* | `rules.shelterName?` |
| **sol muré** *(ce que la carte Mur de force pose : barre tout le monde et arrête les flèches. **Ce n'est pas un terrain du plateau** — retiré de la liste le 2026-10-08)* | `WALLED` *(données d'essai)* |

> ⚠️ **Ces deux-là ont déjà eu quatre noms chacun. Un seul survit.**
> Pour le terrain qui barre tout le monde : **sol muré**, jamais « case pleine », « mur » ni « terrain infranchissable ».
> Pour celui qui barre l'ennemi : **forteresse**, jamais « citadelle » ni « **tour** » — *« tour » est déjà pris par `turn`*, et `Docs/cartes-communes.md` a déjà une carte « Tour de guet ».
> **« Mur de force » reste un nom de carte** (`force-wall`, `Docs/classes/mage.md`), pas un mot du domaine : c'est une carte qui pose un sol muré.
>
> ⚠️ **Et « forteresse » ne veut plus dire « barre l'ennemi ».** Depuis le 2026-10-08 c'est `protects` qui la fait : elle barre l'ennemi **par conséquence**, une fois prise, et ça se lit sur son occupant. Un terrain qui barre un camp **sans** `protects` existe toujours — la notation l'écrit `blocks-lower` ou `blocks-upper` — mais ce n'est pas une forteresse, et aucune carte n'en pose.

### Le contrôle et la victoire
| Français | Anglais |
|---|---|
| contrôle / contrôler | `control` |
| case contrôlée | `controlled` |
| portée | `range` |
| forme de portée | `shape` |
| ce qu'une unité atteint *(sa forme, sa portée, son orientation)* | `coverage` |
| portée effective *(carte + terrain)* | `effectiveCoverage` |
| ce qu'une case donne à son occupant | `rangeBonus` — ⚠️ **un bonus POSITIF ne va qu'aux tireurs et aux lanceurs de sorts** *(4.9)*, et le terrain qui en donne **retire les cases voisines** à son occupant ; un bonus négatif gêne tout le monde. Les lectures : `given(ground, unit)` · `elevates(ground)` — `board/control.ts` |
| contrôle d'un camp | `controlOfSide` |
| est en échec | `isInCheck` |
| cases de fuite | `escapesOf` |
| est acculé | `isCornered` |
| rayon droit · diagonales avant · cône | `ray` · `forwardDiagonals` · `cone` |
| croix · étoile · rien | `cross` · `star` · `nothing` |
| orientation | `facing` |
| échec | `check` |
| mat *(l'issue, et l'événement — le même mot)* | `checkmate` |
| la fin du tour *(la lecture de la position avant de passer la main : la sanction, le mat, l'acculé — « les deux moments » du PRD §4.3)* | `endOfTurn` — `end-of-turn.ts` |
| la sanction *(en échec à la fin de son propre tour, le héros meurt)* | `heroDied` — l'événement porte `square`, l'issue porte le mot |
| acculé *(l'état, et l'événement dit à la fin du tour de l'attaquant)* | `cornered` |
| case de fuite | `escape` |
| résolution (d'un échec) | `resolution` |
| menace | `threat` |

> ⚠️ **On écrit toujours « case de fuite », jamais « fuite » tout court.** *« Il lui reste une fuite »* ne veut rien dire en français : une fuite, c'est de l'eau qui coule. Ce dont on parle est une **case** — celle où le héros peut encore aller. *(Corrigé partout le 2026-09-12 : 127 emplois du mot nu dans 24 documents.)*

### Les pièces
| Français | Anglais |
|---|---|
| camp *(appartenance : à qui est cette unité)* | `side` |
| camp bas *(rangées 1-2)* | `LOWER` |
| camp haut *(rangées 7-8)* | `UPPER` |
| héros | `hero` |
| marque du héros *(dans la notation d'une position : `e1:king@lower/hero`)* | `/hero` · sur l'unité : `hero: true` · pour le trouver : `board.heroOf(side)` |
| unité | `unit` |
| minion | `minion` |
| classe *(du héros — écrite sur lui : `/hero:thief`)* | `heroClass` · la liste : `HERO_CLASSES` · le dossier : `classes/` |
| crochet *(une question que le moteur pose sur le pas du héros, et que sa classe répond — jamais un test sur son nom. **Un trait est passif** : rien à cliquer, il change seulement ce qui est permis — voir [`Docs/interface.md`](../../Docs/interface.md))* | `Hooks` — `endsOnControlled` *(le Guerrier charge)* · `chargeCarriesItsBlow` *(et sa charge emmène son coup)* · `swapsWithFriend` *(le Voleur échange)* · `stepsUpTo` *(jusqu'où son pas va — 1 partout, **2** pour le Mage. ⚠️ **Rien n'est jamais en chemin**, quel que soit le nombre : un pas de héros est lu comme de la pure géométrie. Un crochet `jumps` a existé une journée et a été retiré — aucune règle ne le lisait, donc une classe aurait pu dire `jumps: false` et sauter quand même)* · `groundNeverHolds` *(aucun sol ne le retient)* · `walksAgainAway` *(le second pas du Chasseur)* · `walksFreelyIn?` *(le nom du terrain qui ne retient pas ce héros — les bois du Druide)* · `blesses` *(le Prêtre bénit ses voisins)* · `hooksOf(hero)` · `NO_HOOKS` · la question que `move` et `canLeave` posent tous deux : `groundHolds(hero, nom du terrain)` |
| **les cases qu'un héros atteint d'un pas** *(3.17 — pure géométrie, comptée comme un héros marche : `within(case, 2)` est tout le bloc de cinq sur cinq, **pas** une étoile de 2. ⚠️ **Ce n'est pas `reachableFrom`**, qui est la marche d'un minion et s'arrête sur ce qui gêne)* | `stepsOf(hero)` — `board/check.ts` · la géométrie : `within(square, steps)` |
| **le second pas du Chasseur est pris** *(il n'y en a pas de troisième — vidée au début du tour, comme `movedThisTurn`)* | `SideState.walkedAgain` |
| **son prochain coup du tour ne coûte rien** *(le Guerrier qui vient de charger : une activation a payé le pas **et** le coup)* | `SideState.mayStrikeFree` |
| **le pouvoir d'une classe** *(3.13 — ce que le héros fait quand on le sélectionne et qu'on le fait frapper. Une activation, comme un pas. **Ce n'est pas le trait**, qui est gratuit et change une règle du jeu pour ce héros-là. ⚠️ **`reaches` est aussi ce que le héros TIENT** : il tient exactement ce que son pouvoir atteint, comme un roi aux échecs — tranché le 2026-10-15. Absent, le héros ne tient rien et ne frappe rien ; c'est le cas du Voleur jusqu'à la 3.18)* | `Power` — `reaches` · `does` · `pieces` *(combien de pièces un coup touche — **deux** pour le Guerrier)* · `holds` *(ce qu'il laisse derrière lui, **seulement sur un coup qui ne tue pas** : la pièce ne joue pas son prochain tour, ACTÉ le 2026-10-17, soit **2** prises de main)* · la table : `POWER_OF` · la question : `powerOf(hero)`. ⚠️ **À ne pas confondre avec `UnitTemplate.power`**, le pouvoir d'une **pièce posée** *(3.12, plus bas)* : celui-ci appartient à la **classe du héros** et se joue en le faisant frapper |
| **ce que fait le coup d'un héros** *(quatre mots, pas six : deux classes pourraient tuer de la même façon. Le moteur branche là-dessus, jamais sur la classe — ADR-05)* | `PowerKind` — `KILLS` · `SLEEPS` *(le Prêtre endort)* · `ROOTS` *(le Druide immobilise)* · `POISONS` *(le Voleur)* · la liste : `POWER_KINDS` |
| **la bénédiction du Prêtre** *(3.18 — ses minions voisins portent **un jeton d'armure de plus** et leur coup en retire **deux**. ⚠️ **Deux natures** : l'attaque est une vraie aura, relue à chaque fois ; l'armure est une aura **qui s'épuise**, parce qu'un jeton qui revient rendrait le minion intuable — *« on ne peut pas rendre un minion immortel »*, 2026-10-18)* | le crochet : `Hooks.blesses` · qui est béni : `blessed(unit, board)` · ce qu'il porte : `effectiveArmor(match, unit, board)` · ce que son coup prend : `blowTakes(unit, board)` · ceux qui l'ont dépensée : `Match.blessingSpent`, **jamais vidée** |
| **les autres pièces que le même coup touche** *(le Guerrier en balaie deux. **Le joueur n'en nomme qu'une** : le moteur tire les autres parmi les ennemis à portée, depuis la graine, donc un rejeu tire pareil. Le **héros** d'en face est du tirage comme n'importe qui — tranché le 2026-10-17. C'est la règle du clic unique qui l'impose, [`Docs/interface.md`](../../Docs/interface.md))* | `sweptWith(…)` — `match/activation.ts` · le tirage : `pick(draws, among)` |
| **la direction vers laquelle un camp regarde** *(vers l'autre : le bas regarde le nord, le haut le sud. C'est la direction de départ de l'arc d'un héros Chasseur, tant qu'il ne l'a pas tourné — **aucune classe n'imprime de direction**, celle-ci tombe du bout du plateau où le camp déploie, comme `homeZone`)* | `facingOfSide(side)` — `board/board.ts` · les deux mots : `NORTH` · `SOUTH` |
| échanger sa place *(le Voleur et un ami voisin ; l'ami est déplacé, pas déplacé de son propre chef)* | `swapped` · `board.swapUnits(a, b)` |
| guerrier · mage · chasseur · voleur | `warrior` · `mage` · `hunter` · `thief` |
| prêtre · druide | `priest` · `druid` |

> ⚠️ **Deux « pièges » différents, et il ne faut pas les confondre.** Le **`trap`** est un **objet de case** (§3.1 du PRD) : il est posé sur le plateau, il paralyse, il disparaît. Le **`snare`** est la **carte du Chasseur** : elle tue le premier minion ennemi qui entre sur une case de son camp. Même mot en français, deux notions distinctes — d'où deux identifiants.

> ### ⚠️ Immobiliser n'est pas endormir — **snare** et **mez**
>
> **Deux forces différentes, et c'est le CONTRÔLE qui les sépare.** *(Dit par l'utilisateur le 2026-10-08, après avoir dû le répéter : ce n'était écrit nulle part, et c'est la faute de celui qui tient ce glossaire.)*
>
> | Le mot | Ce que la pièce ne peut plus faire | Tient-elle encore ses cases ? | Force |
> |---|---|---|---|
> | **snare** — *immobiliser* | **marcher**, et rien d'autre | **oui** | le **moins** fort |
> | **mez** — *endormir* | marcher **et** frapper | **non — elle ne tient plus rien** | le **plus** fort |
>
> **C'est le contrôle qui fait la différence de prix.** Une pièce immobilisée ferme toujours ses cases au héros d'en face : elle gêne encore. Une pièce endormie ne ferme plus rien — d'où son emploi pour mater.
>
> **Ce que le moteur en a — les deux depuis la story 3.13 :**
>
> | Ce dont on a besoin | Son mot dans le code |
> |---|---|
> | **mez** | `cannotAct` **et** `controlsNothing`, posés ensemble |
> | **snare** | `cannotWalk` — le pas seul |
>
> ⚠️ **« snare » est le mot FRANÇAIS de l'effet, et ce n'est pas son nom dans le code.** `snare` y désigne déjà **la carte du Chasseur** *(la note juste au-dessus)*, et `trap` l'objet de case qui paralyse. Le changement a donc pris un troisième nom, le 2026-10-16 : **`cannotWalk`**, qui dit ce qu'il fait.
>
> **Les Chaînes de givre sont un mez, et elles le sont déjà.** La carte pose les **deux** changements — `cannotAct` **et** `controlsNothing` — depuis le 2026-10-03, et `Docs/classes/mage.md` le dit : *« sur le héros adverse, c'est une carte de mat »*. C'est la ligne `cannotAct` de ce glossaire qui était restée en retard, et elle est corrigée.
| blanc · bleu · noir · vert · rouge | `white` · `blue` · `black` · `green` · `red` — **le moteur n'en connaît aucune** : la liste vient des `rules`, et elle n'est pas fermée. *(Le **rouge** est entré dans les réglages par défaut le 2026-10-12, avec sa première carte, l'Incendie : une couleur dont aucune carte ne se sert ne fait rien — condition posée le 2026-10-04.)* |
| inerte *(ne bouge ni n'attaque, mais contrôle toujours)* | `inert` |
| armure *(des coups à encaisser, jamais des dégâts — `/armor-1` dans la notation, absent = aucune)* | `armor` |
| **dégâts** *(4.6 — combien de jetons d'armure le coup d'une pièce retire. Absent : **un**, ce que tout coup a toujours retiré ; l'Arbre en retire trois. ⚠️ **Le mot est « dégâts », tranché deux fois par l'utilisateur** le 2026-12-08 — *« non on garde degats »* — contre « la force d'un coup » et « Coup 3 », que j'avais proposés. ⚠️ **Et il n'y a toujours pas de points de vie** : le héros meurt par la position, un minion sans armure meurt en un coup, et un coup qui retire exactement ce que la pièce porte la laisse **debout à zéro** — *« il manque bien un coup pour tuer la créature »*. ⚠️ **Deux au moins** : `damage: 1` répéterait la règle, `damage: 0` serait une pièce qui frappe sans rien retirer. Un seul lecteur, et il reçoit **la pièce qui frappe**)* | sur la carte : `UnitTemplate.damage?` · sur le plateau : `Unit.damage?` · le lecteur : `blowTakes(unit, board)` — `match/in-force.ts` · dans la notation : `/damage-3` · l'étiquette : `stat.damage` — « Dégâts 3 ». ⚠️ **Elle s'écrit TOUJOURS, défaut compris** *(4.7)* : une créature muette dit « Dégâts 1 · Armure 0 », parce qu'un joueur n'a aucun autre moyen de connaître les deux défauts du jeu. La 4.6 ne l'écrivait que si la carte portait le chiffre, et c'est renversé |
| **la couleur d'une pièce** *(4.7 — les couleurs que sa carte coûte, **recopiées quand on la pose** et jamais relues sur la carte. ⚠️ **C'est la carte qui a IMPRIMÉ la pièce, pas celle qu'on a jouée** : l'Animation coûte 6 verts et pose des Arbres, qui sont une carte à eux à 3 verts, donc l'arbre porte les couleurs de l'Arbre — la couleur dit **ce qu'est la créature**, pas comment elle est arrivée. ⚠️ **`generic` n'est pas une couleur** : le gris est l'absence de couleur, donc une carte commune pose une créature **sans couleur**, comme le héros, qui ne vient d'aucune carte. ⚠️ **Et aucune pièce DÉPLOYÉE n'en porte** : la mise en place refuse toute carte qui demande une couleur, donc toute pièce du tour zéro est grise — écrire la clé là serait une ligne qu'aucune partie n'atteint, et c'est la couverture qui l'a dit)* | sur la pièce : `Unit.colors?` · la lecture : `colorsOf(cost)` — `cards/card.ts` · dans la notation : `/color-green`, **un mot par couleur** · ce qui l'écrit : `summoned()` — `match/spell.ts` |
| **de quelle couleur un choix veut sa cible** *(4.7 — quatre formes, les quatre demandées par l'utilisateur le 2026-12-09 : **une couleur** nommée · **`same`**, ma couleur, elle en partage au moins une avec ce qui agit · **`other`**, une autre, elle n'en partage aucune · **absente**, n'importe laquelle. ⚠️ **« Au moins une »**, parce qu'une carte bicolore touche les deux : *« elle pourra affecter toutes les couleurs dont elle est composée »*. ⚠️ **Une pièce sans couleur n'est NI l'une NI l'autre** — sans cette règle, `other` serait **vrai du héros**, et le pouvoir d'une créature viserait le héros adverse sans que personne l'ait voulu. ⚠️ **Et `same` existe pour que la carte ne répète pas sa propre couleur** : un Banneret vert écrit `color: 'green'` continuerait de ne frapper que du vert le jour où on le repasse au blanc, en silence)* | sur le choix : `Target.color?` · les deux mots réservés : `SAME_COLOR` · `OTHER_COLOR` · la liste : `COLOR_WORDS` · ce qui répond : `wears(asked, worn, acting)` — `cards/target.ts` · ce qui agit : `Aiming.acts?` · le refus d'une couleur que les réglages ne listent pas : **`unknownWord`**, le mot générique d'un choix — **jamais `unknownCostColor`**, qui nomme un **prix** |
| **poser la copie d'une pièce** *(4.7 — l'effet du Cycle : il ressuscite la créature qui vient de mourir. ⚠️ **Une copie est SA CARTE POSÉE À NOUVEAU**, et c'est tout le mécanisme : le moteur retrouve la carte dont la pièce désignée est faite et invoque celle-là. Donc la copie porte l'armure que sa carte **imprime** et non les jetons qui restaient, un identifiant neuf, et rien de ce qu'elle a vécu — une créature empoisonnée ne revient pas empoisonnée. ⚠️ **Elle lit la pièce sur le plateau que l'effet a ENTENDU**, pas sur celui qui est là : une réaction à une mort désigne le mort, que le plateau ne porte plus)* | sur l'effet : `like?` — le numéro d'un choix qui vise une pièce · ce qui résout : `whatLands(named, like, played, match, asHeard, at)` — `match/spell.ts` · le plateau entendu : le paramètre `asHeard` d'`apply` · la carte d'une pièce : `cardOfUnit(id, cards)` |
| **la carte dont un effet pose l'unité** *(4.6 — `summon` et `raise` peuvent **nommer** la carte dont ils posent l'unité, au lieu de poser celle que la carte jouée imprime. C'est ce qui permet à une créature d'exister **comme carte à elle** : l'Arbre était imprimé dans l'Animation, sans identifiant ni nom ni fichier, donc rien ne pouvait le désigner — ni une seconde carte qui en fait pousser, ni la carte de feu du PRD §12. ⚠️ **La carte nommée doit être dans la partie**, et c'est `Card.brings` qui l'y met : le validateur exige les deux)* | sur l'effet : `card?` · ce qui la résout : `putDown(named, played, match)` — `match/spell.ts` · ce qui l'exige : `summonsNamed(id, one, cards)` — `cards/problems.ts` |
| **ce qu'une carte dit de la créature qu'elle pose** *(4.6, décisions G et H — ses **dégâts** et son **armure**, en une phrase, après tout le reste : « Chaque Arbre a 3 dégâts et 3 jetons d'armure. » ⚠️ **Engendrée, jamais écrite à la main** : elle est lue sur la créature à chaque fois, donc elle ne peut pas mentir le jour où ses chiffres changent — là où un `spellSays` le peut. ⚠️ **Un seul chemin pour les deux sortes de cartes** *(tranché le 2026-12-09)* : qu'elle **nomme** une autre carte ou qu'elle **imprime** sa propre unité, la phrase est la même — deux codes qui écrivent la même phrase se contrediraient un jour. ⚠️ **Et les défauts du jeu se disent en clair** — « 1 dégât et aucune armure » : les trois cartes qui impriment leur unité n'en portent aucun, et leurs étiquettes ne les montraient pas. ⚠️ **Une carte qui pose une COPIE n'écrit rien** — les chiffres sont ceux de la copiée, inconnus à l'écriture. **Et c'est lu sur la donnée depuis la 4.7** : elle ne nomme aucune carte et n'imprime aucune unité, donc rien ne s'écrit. La liste `COPIES` de la 4.6 est supprimée, comme sa condition de sortie l'annonçait)* | le modèle : `summons.stats` · ce qui l'écrit : `summonsText(card, pen, brought)` · la créature et son nom : `creatureLaid(named, card, pen, brought)` · ce qu'un sort pose : `putsDown(value)` — `packages/card-text/src/text.ts` · les cartes à lire, **données** : le troisième paramètre de `cardText(card, words, brought)` |
| **comment s'appelle la créature qu'une carte fait pousser** *(4.6, H — *« un spore »*, *« une souche »* : le mot que la carte emploie déjà dans sa propre phrase, et que la ligne des dégâts reprend. ⚠️ **C'est du français, jamais une donnée de la carte**, comme le genre. Absent, c'est le **nom de la carte** qui sert — jamais son identifiant. ⚠️ **Aucune carte du dépôt n'est dans ce cas** : le **Cycle** n'en porte pas et n'écrit aucune ligne du tout, la garde `COPIES` passant avant `creatureLaid` — cette entrée le donnait en exemple, et c'était faux. Deux cartes en portent un, et un test tient la liste)* | `CardName.creature?` — `packages/card-text/src/languages/fr.ts` · `en.ts` |
| garde | `guard` |
| tireur | `shooter` |
| mêlée | `melee` |

### Les économies
| Français | Anglais |
|---|---|
| cristal | `crystal` |
| consacrer / consécration | `consecrate` |
| couleur | `color` |
| gris / incolore | `generic` |
| **le jeu de cartes d'un croisement classe × couleur** *(chaque classe en a un par couleur, et c'est le genre de la classe qu'on joue : Prêtre blanc = prêtre classique, Prêtre noir = nécromancien, Guerrier rouge = berserker. Aucun n'est partagé — ADR-17)* | `pool` |
| activation | `activation` |
| dépenser des activations *(l'événement : combien, et ce qui reste)* | `activationsSpent` — `count` · `left` |
| installation *(le tour zéro)* | `setup(rules, cards, choices)` — la fonction qui fabrique la partie |
| ce qu'un camp a décidé avant le tour 1 | `Deployment` — `hero` · `bought` · `placed` · `deck` · `putBack` |
| poser une carte *(laquelle, où, orientée comment — pas `Placement`, qui est le mot de la notation)* | `PlacedCard` — `card` · `square` · `facing` |
| acheter / poser / garder en main | `bought` / `placed` / *ce qui est acheté sans être posé* |
| remettre des cartes au mulligan | `putBack` — sous le deck, dans l'ordre remis |
| stock de cristaux gris *(gris = `generic`, comme partout)* | `genericCrystals` *(18 dans le PRD, `rules.genericCrystals` dans le moteur)* |
| main de départ | `handSize` *(4 dans le PRD)* |
| vitesse du héros *(ses points : le héros marche toujours d'une case, ses points disent ce qu'une case chère lui coûte)* | `heroSpeed` *(1 dans le PRD)* |
| cartes piochées par tour | `drawPerTurn` *(1 dans le PRD)* |
| portée maximale des rayons *(un réglage facultatif, pour qui veut un plafond en jouant. **Le PRD n'en pose aucun** — ni sur la portée, ni sur l'armure : c'est le prix de la carte qui borne. Absent des réglages par défaut. S'il est posé, il borne ce qu'une carte **imprime**, vérifié à l'installation et par `problemsWith` ; la colline ajoute son +1 par-dessus, et une carte qui donne de la portée aussi)* | `maxRange?` |
| profondeur du camp *(sur combien de rangées on déploie)* | `homeZoneDepth` *(2 dans le PRD)* · la plus grande : `HOME_ZONE_MAX_DEPTH`, la moitié du plateau |
| initiative *(qui ouvre — le camp qui a gardé le plus de cristaux gris ; l'événement le dit avec `kept`)* | `initiative` · `Match.opening` |
| liste d'armée | `army` |
| main | `hand` |
| pioche / piocher | `deck` / `draw` |
| plafond d'unités *(facultatif dans `Rules` : absent, pas de plafond)* | `unitCap` |
| coût de déplacement *(ce qu'il coûte de **quitter** une case, pas d'y entrer : la boue retient — PRD §3.1, acté le 2026-09-26)* | `moveCost` |
| vitesse *(les points de déplacement d'une unité)* | `speed` |
| cases où une unité peut marcher | `reachableFrom` |
| **comment une unité se déplace** *(3.3 — absent = `WALKS`, de case en case, et on ne traverse personne)* | `Unit.moves` — `WALKS` · `IN_LINE` · la liste : `MOVE_KINDS` |
| **en ligne droite** *(le Cavalier : une direction, tout droit, jusqu'à sa vitesse, et il **saute** ce qui est en chemin — seule la case d'arrivée doit être libre)* | `IN_LINE` · dans la notation : `/line` |
| **ne tient aucune case le tour où elle a marché** *(l'Éclaireur : il doit se poster ; il tient de nouveau au début de son tour suivant)* | `Unit.controlsNothingAfterMoving` · dans la notation : `/nothing-after-moving` |
| **avance avec son héros** *(l'Escorte : gratuitement, sur une case libre à côté de lui, et **c'est le joueur qui la place**)* | `Unit.followsHero` · dans la notation : `/follows` |
| **s'écarte pour son héros** *(l'Escorte encore, 3.4 : **en échec seulement**, il prend sa case et elle prend la sienne — donc elle prendra le coup. Hors échec son corps ferme sa case comme n'importe quel corps)* | `Unit.letsHeroThrough` · dans la notation : `/lets-hero-through` · l'événement est celui du Voleur : `swapped` |
| les Escortes qu'on emmène *(dans l'action : où chacune se tient, où elle va)* | `move { from, to, bring }` · le type : `Follow` |
| une Escorte a suivi *(l'événement — elle n'a rien coûté)* | `followed` |
| elle ne peut pas suivre là *(le refus — case occupée, sol qui la barre, pas voisine du héros, ou ce n'est pas une Escorte)* | `cannotFollow` |
| réglages *(ce qui se règle et que le moteur ne connaît pas par cœur — la liste complète est le type)* | `Rules` — `colors` · `crystalCap` · `activationsPerTurn` · `drawPerTurn` · `heroSpeed` · `maxRange` · `homeZoneDepth` · `genericCrystals` · `handSize` · `cascadeCap` · `shelterRanks?` · `shelterName?` · `shelterRangeBonus?` *(4.9)* · `unitCap?` · `drawAfterTurnsWithoutAttack?` — **quinze** |
| les réglages par défaut *(les chiffres du PRD, en données — le moteur ne lit pas ce fichier, on les lui donne)* | `packages/rules/default.json` |
| changer les réglages en cours de partie *(le bouton du panneau de réglages — pas une action : personne ne la joue)* | `withRules(match, rules)` — `with-rules.ts` |
| plafond de cristaux *(10 dans le PRD, `rules.crystalCap` dans le moteur — il borne le gain du début de tour, pas ce qu'on possède : une carte pourra faire monter au-dessus, Epic 3)* | `crystalCap` |
| activations par tour *(**1** dans le PRD depuis le 2026-09-26 : une seule action par tour, comme aux échecs)* | `activationsPerTurn` |
| une couleur *(le moteur n'en connaît aucune : la liste vient des `rules`)* | `Color` |
| cristaux disponibles / dépensés | `crystals.available` / `crystals.spent` |
| cristal en attente de sa couleur | `phase === 'consecrating'` — **et rien d'autre** : le camp ne le répète pas *(un `pending` a existé une journée, retiré à la relecture de la 2.2 : deux champs pour un fait)* |
| identifiant d'une carte *(dans un deck ou une main, le moteur ne fait que le déplacer ; au déploiement, il cherche la carte dans la liste reçue)* | `CardId` |
| les cartes d'une partie *(reçues, jamais lues d'un fichier — ADR-02)* | `Match.cards` |
| **une carte à une version** *(4.1.4 — ce qu'un `match.json` écrit, et la seule clé qui identifie une carte : dans le nom d'un fichier comme dans une table. ⚠️ **Le numéro ne vit jamais sur `Card`** : le moteur reçoit une carte et n'a aucune raison de savoir d'où elle sort)* | `CardRef` — `id` · `v` |
| **d'où viennent les cartes** *(4.1.4, ADR-20 — le « DAL ». Un dossier hier, **une table depuis la 4.4**, et rien d'autre n'a changé : **aucun appelant ne construit un chemin de fichier**. Il vit dans `packages/simulation`, jamais dans le moteur, qui n'importe rien)* | `CardStore` — `latest(ids)` · `read(refs)` · `everything()` · les deux supports : `cardsOnDisk()` · `cardsInDatabase(rows, scope)` — `card-store-db.ts` · le catalogue chargé : `Catalogue` · la table : `CARD_TABLE` — `card` |
| **les cartes de l'environnement choisi, ouvertes une fois** *(4.4 — le pendant de `storeOpened`. ⚠️ **Asynchrone pour charger, synchrone pour répondre** : le store reste synchrone *(D8)*, donc la fabrique lit la table **une fois** et rend un `CardStore` ordinaire. **Un store déjà ouvert** ne voit pas une carte neuve, et c'est voulu : une carte entre par un déploiement. ⚠️ **Et ce n'est pas « un serveur déjà démarré »**, ce que cette ligne écrivait jusqu'au 2026-12-07 : les deux pages sont `force-dynamic` et rouvrent un store à chaque requête, donc un serveur en marche la voit tout de suite — mesuré, et tenu par un test)* | `cardsOpened(chosen, env)` — `store-open.ts` · sur ce que la page ouvre : `simulationOpened(...).cards` |
| **le seed des cartes** *(4.4 — le SQL qui pose les 39 cartes du dépôt dans les deux environnements. ⚠️ **Engendré, jamais tapé** : `npm run write-card-seed` lit `packages/cards/`, **la source** *(tranché le 2026-12-06 : « le dépôt reste la source »)*, et **depuis la branche `main` seulement** — *« uniquement à partir de la branche main »*. ⚠️ **Et c'est une MIGRATION, pas `supabase/seeds/`** : `[db.seed]` n'est joué qu'au `db reset` local, et une carte doit exister dans tous les environnements)* | la commande : `npm run write-card-seed` · ce qu'elle écrit : `cardSeed(cards)` · **son nom, fixe** : `SEED_FILE` *(il a été horodaté une journée, et `db:reset` cassait sur le second fichier)* · ce qu'elle lit : `everyVersionOnDisk()` — **toutes** les versions, pas la seule courante · la branche : `MAIN` · les environnements : `SCOPES_SEEDED` — `scripts/card-seed.ts` |
| **ce qu'une partie écrit sous `cards`** *(4.1.4 — des références depuis cette story, les corps entiers avant. **Les deux se lisent, aucune ne se convertit** : convertir risquerait de perdre une partie, et rien ne pourrait retrouver la version d'une carte copiée trois semaines plus tôt. ⚠️ Jusqu'à la 4.3 c'était un fichier `match.json`, dans un dossier `matches/` que git ignorait ; c'est une **ligne de la table `match`** depuis)* | `SavedCards` · la lecture : `cardsOfMatch(saved, store)` · ce qui les fige : `pinned(saved, store)` |
| **la classe d'une carte** *(4.1.4 — absente, la carte est commune, ce que `generic` veut dire partout ailleurs. Elle était portée par le **nom du fichier** — `mage.json` — et un dossier par carte l'a emporté. ⚠️ **Surtout pas `pool`**, qui désigne un croisement classe × couleur)* | `Card.heroClass` |
| **ce qu'une carte amène avec elle** *(4.1.4 — une carte qui en invoque une autre, absente des pioches. Soit les noms, soit une **forme** où tirer. Le moteur ne la lit ni ne la résout : il la vérifie, et `packages/simulation` charge ce qu'elle nomme)* | `Card.brings` — `Brings` · la forme : `BringsFilter` *(`cost.min` · `cost.max` · `heroClass`)* · la question : `fits(card, filter)` |
| **lire une carte dans une langue humaine** *(4.1.6 — il reçoit **la carte comme valeur**, jamais un chemin, et **la langue comme donnée**. Il ne sait pas d'où la carte vient : un fichier, une base, ou une carte inventée à l'exécution)* | `cardText(card, words)` — le paquet `@card/card-text` · à plat, pour un terminal : `cardSheet` · `cardsSheet` |
| **une carte, telle qu'un joueur la lit** *(4.1.6 — ⚠️ **« Créature » ou « Sort », jamais « unité et sort »** : une carte qui pose une créature EST une créature, comme un serviteur à cri de guerre chez Hearthstone. Les caractéristiques sont des **étiquettes** — « Portée croix 1 · Déplacement 1 » —, pas des phrases)* | `CardText` — `id` · `name` · `cost` · `type` · `stats` · `keywords` · `text` |
| **la règle de compréhension** *(4.1.6, posée le 2026-11-03 après une première livraison illisible : **un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul ?**. Une phrase, un verbe à l'impératif, et **la cible DANS la phrase** — « Tue un minion ennemi à portée 4 », jamais « choisis un minion · tue la cible 1 ». Aucun mot du code : `watch`, `hold`, « cible 1 » n'existent pas — ⚠️ **mais « zone » en est sorti le 2026-12-08**, l'utilisateur l'employant lui-même comme mot du joueur *(« c'est un sort de zone !!! »)*, et toute carte à zone devant dire sa zone *(STORY-4.5, D8)* — ils n'existent pas pour le joueur)* | la story 4.1.6 · un test l'épingle : *« never says a word of the code to a player »* |
| **une langue** *(une table de modèles à trous en **ICU MessageFormat**, la syntaxe que l'internationalisation du reste du jeu chargera telle quelle. **Aucune phrase ne vit dans le code**)* | `Dictionary` — `code` · `locale` · `does` · `musts` · `changes` · `whens` · `shapes` · `moves` · `items` · `says` · `nouns` · `colors` · `grounds` · `cards` · la liste du jeu : `LANGUAGES` · la glu : `PHRASES` |
| **une phrase propre à une carte** *(2026-11-05 — rangée sous le mot du moteur qu'elle remplace, parce qu'un mot du moteur est générique et qu'une langue ne l'est pas. `raise` ne sait dire que « se lève en Animation » ; le français dit « s'anime » — *« on ne traduit pas littéralement »*. ⚠️ **Trois cartes en portent une** — le **Mur de force** *(`unground`, dont la phrase générique était en plus **fausse** : le moteur remet ce que le mur recouvrait)*, la **Nécrose** et la **Vieille souche** *(`summon`)*. L'**Animation** en avait une et écrit maintenant tout son sort, ci-dessous. ⚠️ **Cette ligne a dit « une seule carte » jusqu'au 2026-12-08, et c'était faux** ; le compte est désormais tenu par un test, *« names every card that writes its own sentence, and every card that replaces one word »*, qui épingle les deux listes dans les deux langues)* | `CardName.instead` — une table `Does | ChangeType` → modèle |
| **le sort d'une carte écrit à la main, en entier** *(4.5, 2026-12-07 — une liste de lignes qui remplace **tout** `Card.spell`. Elle existe pour les cartes que l'empilement des modèles rend illisibles : **trois** en portent une, le **Cycle** — ⚠️ **et sa raison a changé à la story 4.7** : il était *« la seule du dépôt dont une réaction pose une réaction »*, et la carte refaite **ne les emboîte plus** — aucune carte du dépôt ne le fait, et un test le dit. Ce qui rend sa phrase nécessaire est qu'**aucun mot du moteur ne dit « une copie »** : `like` est un numéro de choix, pas une phrase —, l'**Animation** et l'**Incendie** *(2026-12-08 : deux phrases dictées, et un verbe propre, « Brûlez ce bois » ; un `instead` perdait la ligne du choix, mesuré)*. ⚠️ **Elle ne couvre pas le pouvoir d'une pièce posée**, qui n'emboîte jamais de réaction. ⚠️ **Et elle peut mentir** : la phrase ne se recalcule pas quand la carte change, donc plusieurs garde-fous de `every-card.test.ts` les paient — les littéraux des phrases, chaque chiffre, la **créature** que la carte imprime, la **forme** et les **mots** du plateau, et **la liste des cartes qui en portent une**. ⚠️ **Leur compte ne s'écrit pas ici** : il est écrit **une seule fois**, dans [`Docs/moteur/lire-une-carte.md`](../../Docs/moteur/lire-une-carte.md), avec le titre de chacun. Recopié à la main, il s'est fauxé cinq fois dans la seule story 4.5)* | `CardName.spellSays` — `packages/card-text/src/dictionary.ts` |
| **remplir un modèle** *(trous nommés, `plural`, `select` — et rien d'autre. `Intl.PluralRules` sait que le russe a trois formes ; **rien ne se concatène jamais**, c'est le modèle qui décide de l'ordre des mots)* | `fill(template, values, plural)` — `message.ts` |
| **une ligne d'une carte lue** *(`depth` est une **donnée**, pas une marge inventée par un composant : une carte à tiroirs se lit comme des tiroirs)* | `Line` — `says` · `depth` · un prix : `Price` |
| **l'élision, et la majuscule** *(4.1.6 — deux choses que le code ne décide pas. Il dit seulement si le mot qu'il vient d'écrire commence par une **voyelle de cette langue**, et le modèle en tire « de » ou « d' ». La majuscule est de la typographie, et une écriture sans casse dirait non)* | `Dictionary.vowels` · `Dictionary.capitalizes` |
| **un nom, et ses quatre formes** *(comme on le **nomme** — « une unité » —, comme on y **renvoie** — « cette unité », qui est ce qui a tué « la cible 1 » —, **nu** — « chaque unité amie », ce que dit une zone — et au **pluriel** — « deux unités amies ». Le genre est du **français**, jamais de la carte : le moteur ne sait pas ce qu'est un genre, et l'anglais n'en a pas)* | `Noun` — `says` · `again` · `bare` · `many` · `gender` · la liste : `GENDERS` *(`f` · `m` · `n`)* · les quatre noms : `NOUNS` |
| **tout ce qui ne va pas dans une liste de cartes** *(une liste, pas une exception : on veut les corriger tous d'un coup)* | `problemsWith(cards, rules)` — `cards/problems.ts` |
| **les erreurs du moteur qu'une carte peut atteindre** *(**seize** phrases, sur `spell.ts`, `board.ts`, `target.ts`, `setup.ts` et `triggers.ts` ; **onze** devancées par le validateur, **cinq** déclarées. Chacune est **jouée** par un test, et la source des trois fichiers qui résolvent une carte — `spell.ts`, `target.ts` et `triggers.ts` — est lue pour qu'une erreur neuve ne passe pas en silence. **Le compte ne se recompte plus à la main : un test le tient** — il était faux à quatre endroits à la fois, parce que quatre lecteurs le recomptaient chacun de son côté, relecture 3.10)* | `match/caught-first.test.ts` |
| un problème de carte *(quelle carte, **un nom**, et la phrase à imprimer — les tests tiennent au nom)* | `CardProblem` — `card` · `is` · `says` |
| nom d'un problème de carte *(un nom, jamais une phrase — comme un refus)* | `ProblemKind` — `unknownKey` · `missingKey` · `wrongType` · `unknownWord` · `sameIdTwice` · `badId` · `doesNothing` · `badCost` · `unknownCostColor` *(pas `unknownColor`, qui est le refus d'une consécration)* · `rangeTooFar` · `reachesNothing` · `cannotMove` · `noSuchChoice` · `nothingToSummon` · `holdsNoTurn` · `wrongKindOfChoice` · `givesNothing` · `mayBeTaken` *(un effet a besoin d'une case libre, et son choix ne l'exige pas)* · `mayCarryNothing` *(un effet a besoin d'une case qui **porte du terrain** — celui qui en détruit — et son choix ne l'exige pas. Un nom à lui, pas `mayBeTaken` : qui se tient là et ce qu'est le sol sont deux questions)* · la liste : `PROBLEM_KINDS` |
| les réglages contre lesquels une carte se juge *(`cards/` ne connaît pas `match/`, donc pas `Rules` — mais un `Rules` satisfait cette forme)* | `CardRules` — `colors` · `crystalCap` *(le prix le plus cher qu'une carte peut porter : le même chiffre, PRD §6.3)* · `maxRange?` |

> ⚠️ **Le mot « mana » n'existe plus.** La ressource s'appelle **cristal** — `crystal`. On ne consacre pas un liquide : un joueur possède un nombre entier de cristaux dont **chacun porte une couleur** (ADR-17). De même, « point de déploiement » disparaît : c'est un **cristal gris**, disponible au seul tour d'installation.
>
> ⚠️ **Un seul nom : les « cartes communes », `generic`.** C'est le **seul** ensemble partagé entre les classes ; tout le reste appartient à une croisement classe × couleur. Ni « set commun », ni « pool gris » — deux noms qu'on a essayés et abandonnés. La liste est dans [`Docs/cartes-communes.md`](../../Docs/cartes-communes.md).

### Les cartes
| Français | Anglais |
|---|---|
| carte | `card` · le type : `Card` — `id` · `cost` · `unit` |
| ce qu'une carte coûte *(par couleur, ADR-17 — `{ generic: 3 }` pour une grise ; une seule échelle de 1 à 10 en tout)* | `cost: Cost` *(jamais `price`)* · le total : `totalCost(card)` |
| l'unité qu'une carte pose, telle qu'imprimée *(sans orientation)* | `UnitTemplate` |
| la carte qui porte cet identifiant, dans la liste reçue | `cardCalled(id, cards)` |
| cartes communes | `generic` |
| sort | `spell` |
| cible / sélecteur | `target` |
| effet | `effect` |
| invoquer | `summon` |
| jouer une carte *(l'action : la carte, les cases choisies, les cristaux donnés)* | `playCard { card, choices, pay }` |
| ce qu'une carte vise *(un choix que le joueur fait ; un sort en porte une liste, et l'effet les nomme par leur numéro)* | `Target` — `what` *(`square` · `unit`)* · `whose` *(`friend` · `enemy`)* · `role` *(`hero` · `minion`)* · `from` · `range` · `sight` · `must` · `name` *(de quel terrain — va avec `hasGround`, et le validateur le refuse sans)* |
| les conditions qu'une case doit remplir | `Must` — `empty` *(personne dessus, et le sol laisse entrer ce camp — il ne dit **rien** de ce que la case cache)* · `uncontrolled` · `homeZone` · `awayFromEnemies` *(plus loin de **chaque** ennemi que la case quittée)* · `hidesNothing` *(aucun objet de case : ce qu'exige la carte qui en **pose** un, pour qu'un second ne remplace pas le premier en silence — relecture 3.8)* |
| les cases où l'on a le droit de cliquer | `squaresFor(target, aiming)` — `target.ts` |
| ce qu'une carte fait | `Effect` — `summon` · `ground` · `raze` · `raise` *(lève un terrain en créature)* · `lay` *(un objet de case)* · `armor` *(donne des jetons)* · `kill` · `teleport` · `push` · `swapPlaces` · `giveActivation` *(à une unité, `count` imprimé sur la carte)* · `face` *(**sans direction imprimée** : c'est l'action qui la porte)* · `hold` · `discard` · `watch` *(pose une réaction que rien sur le plateau ne porte — 3.15)* |
| **donner un jeton d'armure** *(3.11 — l'Onction du Prêtre, l'Écorce du Druide. Le jeton s'**écrit sur le plateau**, là même où un coup vient le reprendre : rien n'expire, et il n'y a **pas de modificateur**. `count` est imprimé sur la carte)* | l'effet : `armor` — `to` · `count` · l'événement : `armorGiven` — `now`, ce que l'unité porte après |
| **lever un terrain en créature** *(3.16 — l'Animation du Druide lève une futaie en arbres qui marchent. **Un seul geste, jamais deux** : le terrain s'en va **et** l'unité imprimée se pose, sur la même case, ou rien ne se passe là. Écrit en deux effets ça ne marche pas — une fois les bois retirés, plus rien ne dit où un arbre se tenait ; et dans l'autre sens, un bois où quelqu'un se tient serait détruit sans que rien ne s'en lève. Exige les deux conditions à la fois : une case qui **porte du terrain** et une case **libre**)* | l'effet : `raise` — `where` · `zone?` · les événements : `razed` puis `summoned`, par case |
| **ce qu'un effet touche autour de la case qu'on lui a donnée** *(3.11 — l'Écorce arme un carré de trois sur trois, la Futaie pose du terrain sur toutes les voisines vides d'un minion. **Sur l'effet, pas sur le choix** : le joueur clique **une** case, et c'est ce que l'écran allume. Cinq effets en portent une : `summon`, `ground`, `raze`, `raise`, `armor`)* | `Zone` — `what` · `shape` *(`cross` ou `star` seulement : les autres liraient une direction, qu'une carte n'imprime jamais)* · `range` · `whose?` · `role?` · `must?` · `name?` *(de quel terrain)* · les cases : `squaresOfZone(zone, around, aiming)` |
| **la zone dit ce qui est touché, le choix n'est que le centre** *(l'Écorce se clique sur une **case** et arme des **unités** ; la Futaie se clique sur un **minion** et pose du terrain sur des **cases**. Lire le choix refusait les deux — défaut trouvé par un test, 3.11)* | `Zone.what` — et le validateur lit la zone à la place du choix |
| **une zone ne porte ni `from` ni `sight`** *(d'où elle part est la case du choix que l'effet nomme ; et un effet ne voyage pas jusqu'à sa case, il la touche — **pure géométrie**, qui ne s'arrête sur aucun obstacle. Une carte qui veut une ligne dégagée le dit sur son **choix**)* | — |
| ce qu'un sort porte *(les choix, puis les effets — **une liste** : Second souffle pivote **et** offre une activation)* | `Spell` — `choices` · `effects` |
| le terrain qu'une carte pose | `Ground` — `blocksMovement` *(les mots du plateau : `BLOCKS_NOBODY` · `BLOCKS_EVERYBODY` · `BLOCKS_ENEMIES`)* · `blocksSight` · `moveCost` · `rangeBonus` · `name` *(comment il s'appellera : une carte qui plante un bois **doit le dire**, sinon ni un incendie ni l'Animation ne le trouveront)* |
| **inerte** *(une créature invoquée : elle ne marche ni ne frappe le tour où elle arrive, mais elle contrôle — PRD §7.1)* | `SideState.inert` — les identifiants, vidés au début du tour · le refus : `unitIsInert` |
| la case qu'une unité s'apprête à quitter *(ce que `uncontrolled` lit en moins : le héros ne se cache pas derrière lui-même)* | `Aiming.leaving` |
| résoudre une carte jouée | `spell.ts` |
| un paiement que l'écran peut proposer *(le joueur reste libre de le changer)* | `crystalsFor(card, available)` |
| **l'effet n'a trouvé aucune case à toucher** *(3.16 — sa zone est revenue vide : l'Animation sur un bois isolé où quelqu'un se tient. Avant, le moteur ne disait **rien** : les cristaux partaient, la carte aussi, et l'écran n'avait aucun moyen de prévenir le joueur. **Pas un refus** : la carte et le clic étaient permis, c'est le plateau qui était vide — même forme que `noSquareToPick`. **Les cinq effets qui portent une zone le disent** : `summon`, `ground`, `raze`, `raise`, `armor` — les trois premiers le 2026-10-12, les deux derniers le 2026-10-15)* | `noSquareToTouch` — `does` · `square` |
| les événements d'une carte | `cardPlayed` · `crystalsSpent` · `summoned` · `grounded` · `razed` *(dit aussi par `raise`, juste avant son `summoned`)* · `noSquareToTouch` · `laid` · `armorGiven` · `teleported` · `pushed` · `swappedPlaces` · `activationGiven` · `faced` · `held` · `watchLaid` |
| les événements d'un déclencheur *(3.10)* | `triggered` · `noSquareToPick` · `cascadeStopped` — l'objet de case, lui, garde le sien : `sprung` |
| les événements d'une réaction posée *(3.15)* | `watchLaid` *(`card`, `when`, `on?`, `at?`, `until?`)* · `watchOver` *(`card`)* |

### Ce qui dure
| Français | Anglais |
|---|---|
| **modificateur** *(un changement qui tient un moment puis s'en va — le mot de l'ADR-15, et le seul)* | `Modifier` — `change` · `on` · `until` · la liste : `Match.modifiers` |
| **une date, jamais un décompte** *(le tour à la fin duquel le modificateur meurt)* | `Modifier.until` — un numéro de **prise de main** |
| prise de main *(ce que compte `until` et ce que compte le `turns` d'une carte : un tour plein en vaut deux)* | `handOversTaken(match)` |
| sur quoi un modificateur est écrit *(une unité, une case ou un camp)* | `On` — `{ unit }` · `{ square }` · `{ side }` |
| ce qu'un modificateur change | `Change` — `range` · `controlsNothing` · `cannotAct` · `cannotWalk` · `dies` · `unground` · `freed` · la liste : `CHANGES` |
| faire tenir un changement *(l'effet de carte : `turns` compte les prises de main, celle en cours comprise)* | `hold { change, on, turns }` |
| **poser une réaction** *(l'effet de carte, 3.15 : `trigger` s'écrit comme celui qu'une carte imprime sur une pièce. **`on` ou `where`, jamais les deux** ; `where` exige `turns`)* | `watch { trigger, on?, where?, turns? }` |
| **le plateau en vigueur** *(les unités avec leurs caractéristiques effectives : imprimé, puis terrain, puis auras, puis modificateurs — ADR-15. Calculé à la demande, **jamais rangé sur une partie**)* | `boardInForce(match)` — `in-force.ts` |
| **cette pièce a déjà été pliée** *(3.13 — écrit par `boardInForce` et par personne d'autre, jamais par la notation. Il dit : *la portée écrite à côté de moi est la réponse*. Sans ce mot, `controlOf` redemandait sa portée à la classe du héros et jetait tout ce que le pli venait de composer — une Dissipation sur un héros ne lui retirait rien, et une carte qui allonge sa portée était payée pour rien. Les deux mesurés à la relecture)* | `Unit.inForce` · ce qui le lit : `reachOf(unit)` — `board/control.ts` |
| **aura** *(ce qu'une pièce donne tant qu'elle est là — relu chaque fois, jamais écrit sur personne : le Banneret meurt, le bonus s'en va tout seul)* | `Unit.gives` — `speed` *(aux amis voisins)* · `crystalsIfHeroStayed` *(à son camp)* |
| la vitesse d'une unité, auras comprises *(lue sur les valeurs **imprimées** des voisins, jamais sur leurs valeurs effectives — sinon deux auras se nourriraient)* | `effectiveSpeed(unit, board)` |
| ce qu'un camp gagne au début de son tour *(un par tour, plus ce que ses pièces donnent, borné par le plafond — déduit, jamais rangé)* | `crystalsGained(match, side)` · un par tour : `ONE_A_TURN` |
| la prise de main où le héros a marché pour la dernière fois *(0 = jamais, `NEVER_MOVED` — un fait daté, comme `lastAttackTurn` ; le Fou du Roi le lit)* | `SideState.heroMovedOn` |
| ne peut pas agir *(ni marcher ni frapper — **mais contrôle toujours**, pris seul. C'est **la moitié** d'un mez : les Chaînes de givre posent `controlsNothing` avec, depuis le 2026-10-03, et c'est **bien** une carte de mat)* | le changement : `cannotAct` · la question : `frozen(match, id)` · le refus : `unitCannotAct` |
| **ne peut pas marcher** *(3.13 — **le pas seul** : elle frappe toujours, et elle tient toujours ses cases. C'est l'« immobiliser » du glossaire — le pouvoir du Druide et sa carte *Racines*. ⚠️ **Pas `snare`**, qui est déjà la carte du Chasseur, ni `trap`, qui est l'objet de case : un troisième mot, qui dit ce qu'il fait)* | le changement : `cannotWalk` · la question : `rooted(match, id)` · le refus : `unitCannotWalk` |
| **meurt à sa date** *(3.18 — le poison du Voleur : **le seul changement qui fasse quelque chose de lui-même** quand il s'épuise, tous les autres sont seulement lus tant qu'ils tiennent. **L'armure ne sauve pas** : seul un coup lit les jetons, et c'est une mort. Balayé **après** la lecture du mat, comme tout le reste)* | le changement : `dies` · l'événement : `killed` avec `by: 'dies'` |
| ne contrôle plus rien *(Dissipation — le corps reste, il ne tient plus aucune case)* | `controlsNothing` |
| le terrain s'en va *(le Mur de force : le seul changement qui laisse une trace, la case perd son terrain au balayage)* | `unground` |
| le balayage *(ce qui a tenu assez longtemps s'en va — **après** la lecture du mat, jamais avant)* | `modifiersLetGo(match)` — `end-of-turn.ts` |
| les événements de ce qui dure | `held` *(`change`, `until`)* · `modifierExpired` *(`change`, `on`)* |

### Les réactions, et le tirage au sort
| Français | Anglais |
|---|---|
| **déclencheur** *(« quand ceci arrive, fais cela » — 3.10. Ce qu'une **carte imprime** : à quoi elle réagit, à quelle distance, et ce qu'elle fait)* | `Trigger` — `when` · `within?` · `does` · `reactsToItsOwn?` · la liste des moments : `WHENS` |
| **le moment où une carte réagit** *(une liste **fermée de quatre** : en ajouter un cinquième casse la compilation jusqu'à ce que quelqu'un ait dit ce qu'il en fait)* | `When` — `killed` *(le **râle d'agonie**)* · `entered` *(une pièce est arrivée sur une case — marché, sauté, posé, téléporté, poussé, échangé : **arriver est arriver**)* · `summoned` · `turnBegan` *(celui de **son propre** camp)* |
| **râle d'agonie** *(pas un mécanisme à part : un déclencheur dont l'événement est la mort d'une pièce. Et **une carte réagit à la mort de sa propre pièce** — c'est d'abord ça, un râle)* | pas de mot à lui — c'est un `Trigger` avec `when: 'killed'` |
| **à quelle distance de sa pièce la chose doit arriver** *(absent : n'importe où sur le plateau. `0` est sa propre case, et c'est le piège du Chasseur)* | `Trigger.within?` |
| **à quoi une pièce réagit** *(lu sur sa carte chaque fois, écrit sur personne — comme une aura, comme un pouvoir)* | `UnitTemplate.triggers?` |
| **à quoi un objet de case réagit** *(donnée du moteur, une par `ItemKind` : le piège du Chasseur n'a plus une ligne de règle dans le code)* | `ITEM_TRIGGERS` · la carte dont son travail est signé : `cardOfItem(kind)` |
| **compté depuis la case où la chose est arrivée** *(le **premier choix** d'un déclencheur, et c'est lui qui filtre l'événement : s'il n'autorise rien, le déclencheur ne part pas)* | `Target.from: 'event'` — `FROM_EVENT` · la case, dans `Aiming.event` |
| **une carte a réagi** *(l'événement : **quelle carte**, à quel moment, où **la chose** est arrivée, et la case d'où la carte agit. ⚠️ **`at` ne dit pas ce qui agit** : une réaction qu'un sort a posée part de la case du héros, ou d'une case où rien ne se tient — d'où `card`, ajouté le 2026-10-20)* | `triggered` — `card` · `when` · `square` · `at` |
| **aucune case ne convient** *(elle a réagi et n'a rien où poser : rien ne pousse, et c'est **dit**. Jamais un refus — personne n'a rien tapé)* | `noSquareToPick` |
| **une vague de réactions** *(tout ce qui part d'un même lot d'événements ; ce que fait une vague donne la suivante)* | une boucle de `triggered()` — `match/triggers.ts` |
| **une réaction qu'un sort a posée** *(3.15 — Nécrose, Vieille souche, Cycle. **Rien sur le plateau ne la porte** : elle est rangée sur la partie, à côté des modificateurs. Deux métiers, deux listes — un modificateur **change une valeur** que le plateau en vigueur relit, une réaction **ajoute des effets**)* | `Watch` — `card` · `side` · `trigger` · `on?` · `at?` · `until?` · sur la partie : `Match.watching` |
| **d'où une réaction posée agit** *(il lui faut une case : `within` s'y compte, `from: 'self'` en part, et l'ordre dans lequel les réactions partent s'y lit. La case qu'elle retient, la pièce à laquelle elle est accrochée, ou le **héros** du camp)* | `whereItActs(watch, board)` — `match/triggers.ts` · sur l'effet : `on` · `where` |
| **toute réaction posée finit** *(3.15 — accrochée à une pièce, **ou** datée ; le validateur refuse une carte qui n'imprime ni l'une ni l'autre. Écrite sans date, une réaction que le camp porte ne s'arrête jamais, et si ce qu'elle produit peut mourir, elle se relance toute seule — mesuré sur *Cycle* le 2026-10-19, douze tours de suite)* | sur la carte : `on` ou `turns` · le problème : `missingKey` |
| **les deux sources d'une réaction, et le seul lecteur** *(ce qu'une carte imprime sur une pièce reste lu sur sa carte, à chaque fois ; ce qu'un sort a posé est lu sur la partie. `watchers()` lit les deux et rend une seule liste — tranché le 2026-10-19)* | `watchers(match, board, cards)` |
| **la réaction lâche** *(sa date est venue, ou la pièce à laquelle elle était accrochée n'est plus là — balayé où les modificateurs le sont, après la lecture du mat)* | `watchesLetGo(match)` — `end-of-turn.ts` · l'événement : `watchOver` |
| **à une mort, le premier choix voit encore le mort** *(3.15 — le filtre d'une réaction est son premier choix, et *« chaque minion ennemi qui meurt »* ne désignerait personne sur un plateau d'où le cadavre a été retiré. Le mort est remis sur sa case **pour ce seul choix** ; les cases choisies ensuite sont lues sur le vrai plateau, où la case est libre — c'est ce qui laisse le spore pousser sur le cadavre)* | `whereItHappened(…)` — `match/triggers.ts` · sur la réaction qui va partir : `Firing.asHeard` |
| **spore** *(3.15 — un corps qui ne peut pas bouger : il occupe sa case, il arrête les rayons, il ferme le passage, et il ne marchera jamais. Deux cartes en posent, Nécrose et Vieille souche)* | pas de mot à lui : une `UnitTemplate` vide, comme le Pavois |

> ### ⚠️ Ce qui arrête les réactions qui s'enchaînent — [ADR-19](../../Docs/architecture.md)
>
> **Une carte ne réagit pas, dans un même coup, à ce que sa propre réaction a provoqué.** Repris de Duelyst, qui est en CC0. Au coup suivant, elle réagit normalement : ça borne un enchaînement immédiat, ça n'annule jamais ce qu'une carte fait.

| Français | Anglais |
|---|---|
| **la chaîne des causes** *(la liste des cartes dont les réactions ont mené à cet événement — passée de vague en vague, **jamais rangée sur la partie**)* | `Because`, une liste de `carrierId` · rien ne l'a provoquée : `NOBODY` |
| **un événement avec sa chaîne des causes** | `Caused` — `event` · `because` |
| **ce qui réagit** *(une pièce, ou un objet de case)* | `Carrier` — `at` · `side` · `card` · `object?` · `piece?` |
| **de quoi une carte est reconnue dans la chaîne** *(l'identifiant de la pièce, ou ce que l'objet fait et où il est. **La pièce, pas sa carte** : deux souches sont deux cartes, et chacune réagit à ce que l'autre a provoqué)* | `carrierId(carrier)` |
| **cette carte a déjà provoqué ce qui arrive** | `alreadyCaused(carrier, because)` |
| **cette carte réagit même à ce qu'elle a provoqué** *(**écrit sur la carte**, jamais dans le moteur — ADR-05. Et qui l'écrit doit à sa carte une borne **imprimée**)* | `Trigger.reactsToItsOwn?` |
| **le plafond, en dernier recours** *(combien de vagues un coup peut déclencher. **Pas facultatif** : l'étude n'a trouvé aucune preuve qu'un enchaînement termine toujours. 64 dans les réglages, le nombre de cases)* | `rules.cascadeCap` · l'événement : `cascadeStopped` — `count` |

| Français | Anglais |
|---|---|
| **de quoi une partie tire** *(deux nombres, et pas trois : l'état du générateur n'est pas rangé à côté, il est recalculé depuis la graine — deux nombres ne peuvent pas se contredire)* | `Draws` — `seed` · `made` · sur la partie : `Match.draws` |
| graine *(ce dont les tirages partent — **le moteur ne la fabrique pas**, on la lui donne : il n'importe rien, pas même `crypto`)* | `seed` · aucune donnée : `UNSEEDED` · la partie qui n'a rien tiré : `drawsFrom(graine)`, `NOTHING_DRAWN` |
| tirer un élément d'une liste *(une liste vide ne tire rien et ne compte pas de tirage)* | `pick(draws, among)` — `chosen?` · `draws` |
| **les rangs où une forteresse peut tomber** *(comptés depuis le bout du plateau de chaque camp — **un est tiré au sort**, et il vaut pour les deux camps : le rang 3 en bas veut dire le rang 6 en haut. Une forteresse par moitié. Absent ou vide : aucune n'est posée)* | `rules.shelterRanks?` |

### Le tour
| Français | Anglais |
|---|---|
| tour | `turn` |
| joueur | `player` |
| action | `action` |
| événement | `event` |
| état | `state` |
| partie | `match` *(`game` est trop vague)* |
| jouer une action sur une partie | `play(match, action)` — **la seule porte** du moteur |
| camp au trait | `toPlay` |
| le camp qui ouvre *(cette partie-ci)* | `Match.opening` · à égalité et par défaut : `OPENING_SIDE`, le bas |
| finir son tour | `endTurn` |
| déplacer une unité *(une case de départ, une d'arrivée)* | `move { from, to }` |
| attaquer *(une case de départ, **une** cible ; personne ne bouge en tuant)* | `attack { from, target }` |
| ce qu'une activation achète *(le fichier)* | `activation.ts` — `move`, `attack`, `face` |
| **le pouvoir d'une pièce posée** *(ce que le joueur déclenche sur une pièce qui est déjà sur le plateau — le Héraut, le Confesseur. Même forme qu'un sort : des choix, puis des effets. Ne coûte **ni cristal ni activation** ; ce qui le borne est **une fois par tour**. ⚠️ **À ne pas confondre avec `Power` / `powerOf`**, le pouvoir d'une **classe** de héros (3.13, plus haut), qui coûte une activation et se joue en frappant)* | `UnitTemplate.power` · l'action : `usePower { from, choices }` · la liste : `SideState.usedPowerThisTurn`, vidée au début du tour · l'événement : `powerUsed` |
| **compté depuis la pièce elle-même** *(« une unité amie voisine » veut dire voisine de la pièce, pas du héros — et **jamais la pièce elle-même** : une case n'est pas sa propre voisine)* | `Target.from: 'self'` — `FROM_SELF` · la case, dans `Aiming.self` |
| **jeter la carte qu'on vient de piocher** *(le Chambellan : elle est **retirée**, et on en pioche une autre. Le tour s'arrête à la pioche pour poser la question)* | l'effet : `discard` · les événements : `discarded` · `kept` |
| **garder la carte piochée** *(l'autre réponse à la question du Chambellan — c'est elle qui remet le tour en marche quand on ne jette pas)* | l'action : `keep` |
| **le tour s'arrête et attend le Chambellan** *(entre la pioche et les activations. Rien d'autre ne passe ; deux Chambellans font attendre deux fois)* | `phase === 'discarding'` · qui attend : `chamberlains(match, side)` |
| **une case libérée** *(le Confesseur : **le camp d'en face** ne la tient plus. Jamais le sien — contrôler une case veut dire une seule chose, le héros adverse ne peut pas y mettre les pieds (PRD §4.1), et une pièce amie n'a jamais barré son propre héros. Lue **là où le contrôle d'un camp se rassemble**, donc le pas du héros, ses cases de fuite, l'échec et le mat en profitent tous sans connaître la carte)* | le changement : `freed` · le camp visé : `Modifier.against` · sur le plateau : `board.freed(side)` · `board.withFreed(square, against)` |
| **tourner un tireur** *(l'action : sa case, et la direction où il tire désormais. Un tireur tient quatre cases sur **une** des huit lignes qui partent de sa case, donc la ligne est tout son intérêt — PRD §12. Coûte une activation, comme un pas ; **tourner n'est pas marcher**, l'unité n'entre pas dans `movedThisTurn`)* | `face { from, facing }` — **le même mot que l'effet de carte**, réexporté, pas un second à côté |
| **la direction d'un tireur qu'on pose, et celle d'un tireur qu'une carte tourne** *(le joueur la donne avec l'action, comme `PlacedCard.facing` la donne à l'installation. **Une carte n'imprime jamais de direction** — Second souffle tournait tous les tireurs vers l'est parce que « est » était écrit dessus, corrigé à la 3.8. Une carte qui poserait un tireur **et** en tournerait un autre voudrait deux directions : le validateur la refuse)* | `playCard { …, facing? }` |
| une unité a marché *(l'événement)* | `moved` |
| une Escorte a marché avec son héros *(l'événement — gratuit, et c'est le joueur qui l'a voulu)* | `followed` |
| une unité est morte *(l'événement — `by` : qui l'a tuée)* | `killed` |
| une unité a encaissé un coup *(l'événement — `left` : l'armure qui reste)* | `armorLost` |
| les unités qui ont déjà bougé ce tour *(une liste sur `SideState`, vidée au début du tour — pas `moved`, qui est l'événement)* | `movedThisTurn` |
| **mettre de côté** *(une case trop chère pour un tour se paie sur plusieurs : l'unité met ce qu'elle peut et ne bouge pas. La mise porte la case **quittée** et la case **visée** — elle ne vaut rien si l'unité n'est plus dessus, ou si elle vise ailleurs)* | `SideState.paying` · le type `Paying` — `id` · `from` · `to` · `paid` |
| ce qu'une unité a vraiment mis pour une case | `paidTowards(side, board, id, to)` |
| les mises qui tiennent encore *(celles dont l'unité n'a pas quitté sa case — morte, poussée, téléportée, échangée)* | `standing(side, board)` |
| les événements de la mise | `paidTowards` *(l'unité ne bouge pas)* · `paymentLost` |
| le héros peut-il payer la sortie de sa case *(lu à la fin du tour, pas dans `board/` : `escapesOf` reste de la pure géométrie)* | `canLeave` — `end-of-turn.ts` |
| abandonner | `resign` · la raison : `RESIGNATION` |
| la pendule à zéro *(l'action que l'écran ou le serveur envoie, la raison, un seul mot — le moteur ne compte pas le temps)* | `timeout` · l'événement : `timedOut` |
| la nulle par inaction *(50 tours pleins sans attaque acceptée — la règle des 50 coups des échecs, d'office ; le tour de l'attaque ne compte pas)* | la raison : `noAttack` · le tour de la dernière attaque : `Match.lastAttackTurn` *(0 = jamais, `NO_ATTACK_YET`)* · le compte, lu dessus : `turnsWithoutAttack(match)` · le réglage : `rules.drawAfterTurnsWithoutAttack` |
| tour plein *(les deux camps ont joué)* | `fullTurnCompleted` — dans `end-of-turn.ts` |
| refus *(l'action n'est pas acceptée, et c'est un événement)* | `refused` |
| raison d'un refus *(un nom, jamais une phrase)* | `Refusal` — `matchIsOver` · `notYourTurn` · `unknownAction` · `unknownSide` · `nothingToConsecrate` · `unknownColor` · `awaitingConsecration` · `notEnoughActivations` · `notYourUnit` · `alreadyMoved` · `outOfReach` · `squareIsControlled` · `nothingToAttack` · `heroIsNotATarget` · `unitIsInert` · `unitCannotAct` · `cannotFollow` · `cardNotInHand` · `notEnoughCrystals` · `badChoice` · `nothingToTurn` · `unknownFacing` · `noFacingGiven` *(dit aussi quand un **pouvoir** essaie de tourner un tireur : `usePower` ne porte aucune direction)* · `noPowerToUse` · `powerUsedThisTurn` · `awaitingDiscard` · `nothingToKeep` · `unitCannotWalk` |
| **un choix que la carte n'autorise pas** *(deux causes sous un seul nom : la case cliquée n'est pas dans celles que la carte propose, **ou** l'unité désignée ne peut pas recevoir l'effet — allonger la portée d'un corps qui n'atteint aucune case. Les deux sont des erreurs du joueur, corrigées en cliquant ailleurs, d'où un seul mot ; le jour où l'écran devra les distinguer, il faudra deux noms)* | `badChoice` |
| **cette pièce ne lit aucune direction** *(un piquier tient ses quatre voisines quoi qu'il arrive, un pavois ne tient rien : ni l'un ni l'autre n'a de direction à tourner. **Refusé, pas ignoré** — écrire une direction sur une croix lui donnerait en silence ses quatre **diagonales**)* | `nothingToTurn` |
| **ce n'est pas une des huit directions** | `unknownFacing` |
| **la carte pose un tireur et personne n'a dit où il regarde** | `noFacingGiven` |
| issue *(qui a gagné, et pourquoi — `winner` absent pour une nulle)* | `Outcome` · `winner?` · `because` |
| raison d'une fin de partie | `Reason` — `resignation` · `heroDied` *(frappé par l'autre héros, ou laissé en échec en fin de tour)* · `checkmate` · `timeout` · `noAttack` |
| ce que `play` rend *(la partie d'après et les événements)* | `Played` |
| partie terminée | `over` |
| phase *(où en est le tour)* | `Phase` — `consecrating` *(un cristal attend sa couleur, rien d'autre ne passe)* · `discarding` *(le Chambellan attend sa réponse, rien d'autre ne passe)* · `free` *(le tour proprement dit)* |
| créer une partie *(le tour 1 déjà commencé pour le camp qui ouvre)* | `newMatch(board, rules, start)` |
| début de tour, première moitié *(les cristaux reviennent, un cristal est gagné, on attend la couleur)* | `beginTurn` |
| début de tour, seconde moitié *(la pioche ; l'attente du Chambellan s'il y en a un ; le moteur prévient si le héros est en échec ; les activations reviennent)* | `finishTurnStart` |
| ce qu'un camp a au départ *(son deck, et au besoin une main et des cristaux)* | `SideStart` |
| ce qu'un camp possède *(cristaux, main, deck, activations)* | `SideState` |
| les événements du début de tour | `crystalsReturned` · `crystalGained` *(`count` : un par tour, plus ce que les pièces donnent)* · `consecrated` *(`count` : les cristaux gagnés prennent **une** couleur, choisie une fois)* · `drew` · `deckEmpty` · `inCheck` |

> ⚠️ **`play` a un seul sens : appliquer une action à une partie.** Tranché le 2026-09-12 à la story 2.1. Jouer une carte sera une **action** comme les autres, `playCard`, qui passera par `play` comme tout le reste. Avant cette date, le glossaire donnait `play` pour « jouer une carte » : c'est corrigé ci-dessus.

## Pas de chaîne de caractères en dur

Une valeur du domaine ne s'écrit **jamais** en clair dans le code. Elle porte un nom, et le type se lit sur la liste des noms :

```ts
// ❌ la valeur et le type se répètent, et rien ne les tient ensemble
export type Side = 'lower' | 'upper';
if (feature.blocksMovement === 'everybody') { … }

// ✅ un nom par valeur, une liste, et le type dérivé de la liste
export const LOWER = 'lower';
export const UPPER = 'upper';
export const SIDES = [LOWER, UPPER] as const;
export type Side = (typeof SIDES)[number];

if (feature.blocksMovement === BLOCKS_EVERYBODY) { … }
```

Ce que ça rapporte : renommer une valeur se fait en un endroit, la liste sert à boucler sur tous les cas dans les tests, et un `switch` sur la liste complète devient **exhaustif** — TypeScript refuse d'oublier un cas.

C'est déjà la forme de `DIRECTIONS` / `Direction` dans `geometry.ts`.

## Pourquoi

- Le code se lit avec des bibliothèques anglaises : mélanger `controleDe(unite, plateau)` et `SquareSet.union()` produit une base illisible.
- Les données des cartes seront manipulées par des agents et, un jour peut-être, par d'autres personnes.
- Un glossaire figé évite qu'un même concept prenne quatre noms — le pire ennemi d'un moteur où « case contrôlée » est la notion centrale.

## À faire avant de committer

- [ ] Aucun identifiant en français dans le code ou les JSON.
- [ ] Les termes du domaine suivent le glossaire ci-dessus, sans synonyme.
- [ ] Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit.
