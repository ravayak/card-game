# Review — STORY 3.19 : L'événement nomme sa carte, et le Druide tourne autour de la forêt

*Relu le 2026-10-20.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-10-21

Trois passes, cinq constats. Les quatre premiers ont été fermés le 2026-10-20 *(seconde passe)* ; le cinquième — qui avait décidé d'élargir l'événement — l'a été le 2026-10-21, avec les mots de l'utilisateur du **2026-10-19** et ses deux raisons. **Mesures identiques du début à la fin** : 1837 tests · 43 fichiers · 0 échec · couverture 100 % *(3277 · 2275 · 485 · 2816)* · les deux `typecheck` à zéro · `check-cards` propre. Le seul chiffre qui a bougé en trois passes est celui d'une mutation : casser `card` sur `noSquareToPick` faisait tomber **1** test, il en fait tomber **2**.

## Verdict : ✅ CONFORME

*(⚠️ **CONFORME AVEC RÉSERVES** à la première passe, le 2026-10-20. Les réserves sont levées — elles ne portaient pas sur le code mais sur la trace des décisions. Ce qui suit est le rapport de la première passe, laissé tel quel.)*

**Tout ce qui se mesure est vert, et les chiffres du compte rendu sont exacts à l'unité près** : 1837 tests, 43 fichiers, zéro échec, couverture 100 % avec les mêmes dénominateurs, les deux `typecheck` à zéro, `check-cards` propre. Le champ neuf est juste, et son test neuf tient vraiment la règle — je l'ai cassé et c'est bien lui qui tombe.

**Ce qui manque n'est pas du code : c'est la trace de deux décisions de conception.** La story a été écrite après le code — le développeur le déclare —, et dans ce lot deux choix appartiennent à l'utilisateur : élargir l'événement d'un champ *(la 3.15 l'avait explicitement renvoyé à l'arbitrage)* et refaire six cartes du Druide. Un seul mot de l'utilisateur est consigné, et il ne couvre que la direction générale.

## Les mesures

Toutes lancées par moi, sur l'arbre de travail tel quel.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1837 tests · 43 fichiers · 0 échec** *(compté par `vitest --reporter=json`, pas par `grep`)* |
| `npm run coverage` | **100 %** — 3277/3277 instructions · 2275/2275 branches · 485/485 fonctions · 2816/2816 lignes |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **aucun problème** — Druide : 7 cartes |

Ventilation par fichier touché, lue dans le rapport JSON : `triggers.test.ts` **56**, `text.test.ts` **11**, `classes.test.ts` **50**. Les trois chiffres du compte rendu sont exacts.

### Les mutations, mesurées une par une

J'ai cassé `card: carrier.card.id` séparément sur chacun des deux événements, hors de l'arbre de travail, puis restitué le fichier — son empreinte md5 est redevenue celle de départ, et `git diff --stat` donne de nouveau 11 fichiers, 144 insertions, 45 suppressions.

| Ce que j'ai cassé | Tests qui échouent | Lesquels |
|---|---|---|
| `card` sur `triggered` *(ligne 527)* | **6** | les cinq épinglages existants **et** le test neuf — *« NAMES ITS CARD, because the square it acts from names nobody »* |
| `card` sur `noSquareToPick` *(ligne 516)* | **1** | `triggers.test.ts` › *« a death rattle says nothing when there is no square to pick »* — un épinglage de la 3.10, sur une réaction **imprimée sur une pièce** |

Les deux cassés ensemble font donc bien **7**, et le compte rendu dit vrai : 6 avant le test neuf, 7 après.

### La seconde phrase fautive de la 3.15 : rejouée, pas affirmée

Le compte rendu l'affirmait *« corrigée par construction »*. Je l'ai jouée. Partie montée sur le plateau du test de *Cycle* — un piège ennemi sur c4, le piquier du bas qui y marche —, et les lignes recopiées du terminal :

```
lower moves pikeman from c3 to c4
lower spends 1 activation — 0 left
upper's object on c4 springs, and is gone
killer kills pikeman on c4
lower's cycle reacts from d1 to killed on c4
lower lays cycle, which watches for turnBegan on c4 until the end of hand-over 3
```

puis, au début du tour suivant du camp bas :

```
lower's cycle reacts from c4 to turnBegan on c4
lower summons cycle-1 on c4 — inert this turn
```

**Les deux phrases que ma relecture de la 3.15 citait sont corrigées, et c'est mesuré.** La seconde — `lower's piece on c4 hears turnBegan on c4`, où rien ne se tenait sur c4 — dit maintenant `lower's cycle reacts from c4 to turnBegan on c4`. L'affirmation du compte rendu était juste ; elle est désormais prouvée.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Le rejeu d'une vraie partie imprime le nom de la carte | ✅ | les deux blocs recopiés ci-dessus, joués par moi |
| Un test nommé tient la règle sur une réaction **posée** | ✅ | mutation sur `triggered` → le test neuf échoue nommément |
| `npm test` vert | ✅ | 1837 / 0 échec |
| Couverture à 100 % | ✅ | 3277/3277 · 2275/2275 · 485/485 · 2816/2816 |
| Les deux `typecheck` à zéro | ✅ | mesuré |
| `check-cards` propre | ✅ | 7 cartes Druide, aucun problème |
| `triggered` et `noSquareToPick` portent `card` | ✅ | `event.ts:447-472`, `triggers.ts:516` et `:527` |
| La Futaie passe du blanc au vert | ✅ | `druid.json:140` → `{"green": 4}`, et **deux** tests le tiennent *(voir plus bas)* |
| `Docs/moteur/reference.md` à jour | ✅ | §5, les deux lignes ; **les comptes du §8 n'avaient pas à bouger** — aucun mot neuf, seulement un champ |

À propos du §8 : `scripts/engine-reference.test.ts` confronte les **listes** du moteur au tableau, pas les champs des événements. Aucun mot n'a été ajouté à `EVENTS`, donc ce fichier n'avait aucune raison d'être modifié, et il est vert dans les 1837. **C'est normal.**

### Ce que le changement de couleur de la Futaie change vraiment

| | Avant | Après |
|---|---|---|
| **En données** (`druid.json`) | blanc : `hardwood`, `bark`, `cycle`, **`grove`**, `awaken` *(5)* · vert : **aucune** | blanc : `hardwood`, `bark`, `cycle`, `awaken` *(4)* · vert : **`grove`** *(1)* |
| **Dans `Docs/classes/druid.md`** | blanc 7 cartes · vert 6 *(dont Ramure)* | blanc **6** · vert **6** *(Ramure retirée, Futaie arrivée)* |

**Le blanc reste jouable** : il garde six cartes au document, quatre en données, et son plan — *Bois dur* plante, le *Gardien du bosquet* pousse, l'*Animation* lève — tient toujours. Ce qu'il perd est la carte qui plantait huit bois d'un coup ; le document le dit et a corrigé son compte *(« un seul plan, pas six cartes »)*, qui est juste : j'ai compté six lignes blanches.

**Et la couleur est tenue par deux tests, pas un** : l'épinglage littéral `expect(cardCalled('grove').cost).toEqual({ green: 4 })`, et le test *« each carry the price `Docs/classes/` prints for them »*, qui lit la ligne `| **Futaie** \`grove\` | 4 vert |` du document et la confronte à la donnée. Le document et la donnée ne peuvent plus se contredire.

**Où c'est écrit, et avec quelle date** : `Docs/classes/druid.md` l.84 — *« Elle est passée au vert le 2026-10-20 — planter en nombre est une récolte, pas un abri — et son prix n'a pas bougé »*. La date est là ; **l'auteur de la décision, non** — voir le constat 2.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | la story entière | **La story a été écrite après le code**, et deux décisions de conception n'ont aucune trace d'arbitrage. L'élargissement de l'événement : la story écrit *« Elle est tranchée le 2026-10-20 : on l'élargit »* — **sans dire par qui**, alors que ma relecture de la 3.15 l'avait nommément renvoyé à l'utilisateur *(« Question de conception pour l'utilisateur »)*. Le retrait de **Ramure** : décidé sur un argument du moteur, daté, non attribué | `story-workflow.md` demande l'ordre inverse — *« Écrire la story → discuter, l'utilisateur tranche → coder. Rien n'est codé avant. »* Une story postérieure ne peut rien contredire : elle ne prouve pas que c'était ce qu'il fallait faire. **Seul l'utilisateur peut fermer ce constat** |
| 2 | 🟠 majeur | `STORY-3.19` §2 · `Docs/classes/druid.md` l.134 | La story dit d'où viennent les six changements de cartes : *« L'utilisateur, le 2026-10-20, **carte par carte** »*. **Une seule citation est consignée** dans le dépôt — *« Je préfère l'idée générale d'axer la stratégie du Druide autour des forêts »* —, et elle porte sur la **direction**, pas sur les cartes. La Futaie au vert, Ramure retirée, Terreau de 3 à 2, Décomposition et Pourriture réécrites, l'Ancien qui marche de bois en bois : **six changements de règles, zéro mot de l'utilisateur** | `story-workflow.md` : *« Toute phrase attribuée à l'utilisateur s'écrit dans la story ou dans `Docs/PRD.md`, avec sa date et ses mots à lui »*, et *« une attribution invérifiable vaut une attribution fausse »*. Je ne peux pas distinguer un arbitrage réel d'un arbitrage supposé |
| 3 | 🟡 mineur | `packages/engine/src/match/triggers.ts:516` | Le champ sur `noSquareToPick` n'est tenu que par **un** test, et c'est l'épinglage de la 3.10 sur une réaction **imprimée sur une pièce** — le cas facile, celui où `at` nomme déjà ce qui agit. **Le cas qui justifie le champ** — une réaction posée, dont la case ne porte personne — n'est tenu par rien sur cet événement. Le seul test qui le joue *(`classes.test.ts` › « grows NOTHING when the square has been taken, AND SAYS SO »)* ne lit que le **type** de l'événement, jamais sa carte | C'est exactement la moitié de règle que le développeur signale lui-même, et la mesure lui donne raison. Le risque est faible — la ligne est jumelle de celle de `triggered`, qui est éprouvée — mais ajouter une assertion sur `card` dans le test de *Cycle* coûte une ligne |
| 4 | 🟡 mineur | `Docs/classes/druid.md:245` *(et l.180)* | **Ramure est retirée du tableau, et le document continue de parler d'elle comme d'une carte du jeu.** l.245 : *« **Deux cartes définitives, et ce sont les deux à surveiller** : *Croissance* et *Ramure* »*. l.180 : le prix de *Ronces* se compare à *Ramure*, *« qui coûte déjà 3 pour donner +1 de portée à tout un camp »* — un effet que la carte n'avait déjà plus depuis le 2026-10-03 | Un document de conception qui cite une carte inexistante se croit à jour. Les notes historiques *(l.201, l.207, l.215)*, elles, sont légitimes : elles racontent le retrait |
| 5 | 🟡 mineur | `STORY-3.19` §1, *« Ce qu'on construit »* | *« Pour un objet de case, c'est ce que l'objet fait — `killer` »*. **Vrai sur `noSquareToPick` seulement.** Un objet qui part avec succès n'émet pas `triggered` mais `sprung` *(`triggers.ts:527-528`)*, et `sprung` ne porte aucune carte. La phrase, placée sous le tableau des deux événements, laisse croire que `triggered` peut dire `killer` ; il ne peut pas | La story décrit une forme d'événement qui n'existe pas. Une incise de six mots suffit à la corriger |

### Ce que je n'ai pas trouvé

- **Aucun mot de la 3.19 ne manque à `Docs/moteur/reference.md`** — §5 porte le champ sur les deux lignes, et le §8 n'avait rien à changer.
- **Aucune trace restante de l'ancienne phrase** dans `Docs/` : j'ai cherché `reacts from`, `reacted from` et `hears` dans tout `Docs/` et `planning-artifacts/` — rien à reprendre.
- **Aucun autre endroit du dépôt ne lit la couleur de la Futaie** : les deux tests cités sont les seuls, et le reste du code ne lit jamais une couleur en clair *(`rules.colors`)*.
- **Rien n'est stagé ni commité**, ni par le développeur ni par moi.
- **La règle de version** : aucun bump n'est dû tant que rien n'est commité ; le commit à venir est un `feat(engine)` *(le champ est visible dans le rejeu)* **et** une règle de jeu *(la Futaie change de couleur)* → MINOR, `0.29.0` → `0.30.0`. À appliquer au moment du commit, pas avant.

## Ce qui est bien fait

- **Le test neuf est un vrai test.** Il répond oui à la seule question qui compte : cassée, la règle le fait tomber, nommément. Et il ne s'arrête pas à l'événement — il lit le plateau pour prouver que d1 porte **le héros** et que rien de la carte posée — `plague`, une carte de test — ne se tient nulle part, ce qui est précisément ce que son titre annonce.
- **Le compte rendu ne triche sur aucun chiffre.** J'ai repris les cinq mesures et la ventilation par fichier : tout concorde, y compris les dénominateurs de la couverture.
- **Les trois doutes que le développeur demande d'examiner sont les trois bons.** La mesure confirme les trois, dont deux à son désavantage. Un compte rendu qui pointe lui-même ses trous fait gagner une passe entière.
- **La Futaie est tenue par le document autant que par la donnée** — le test qui lit `Docs/classes/druid.md` empêche les deux de divergir.
- **Le retrait de Ramure est argumenté par le moteur, pas par le goût** : *« le moteur ne compte jamais les cases qu'une pièce tient, il lit une forme »*. C'est la bonne raison, et elle est écrite là où on la retrouvera.

## Ce que je recommande

1. **Faire trancher l'utilisateur sur les deux décisions de conception** *(constat 1)*, et écrire ses mots avec leur date — dans la story pour le champ de l'événement, dans `Docs/classes/druid.md` pour les cartes. Tant que ce n'est pas fait, la review reste ouverte : je ne peux pas clore un constat dont la réponse ne m'appartient pas.
2. **Attribuer, ou retirer, les six changements de cartes** *(constat 2)*. Si l'utilisateur ne reconnaît pas un de ces six choix, la règle du projet est claire : il sort, et la carte repasse à ⏳ **À CONFIRMER**.
3. **Ajouter une ligne au test de *Cycle*** qui lit `card: 'cycle'` sur le `noSquareToPick` *(constat 3)* — le test existe déjà, il ne lui manque que l'assertion. Puis rejouer la mutation : elle doit faire tomber deux tests au lieu d'un.
4. **Corriger les deux phrases qui parlent encore de Ramure** *(constat 4)*.
5. **Corriger l'incise sur l'objet de case dans la story** *(constat 5)*.

---

# Seconde passe — le 2026-10-20

*Courte, comme demandé : un `npm test`, une passe de couverture, une mutation rejouée. Rien d'autre n'a été refait.*

## Les quatre constats, un par un

| # | Gravité d'origine | État | Ce que j'ai mesuré ou lu |
|---|---|---|---|
| 1 | 🔴 | ✅ **fermé sur les six cartes** · 🟡 **un reste sur l'événement** | les six décisions sont dans `STORY-3.19` §2, **recopiées mot pour mot** — les fautes de frappe de l'utilisateur sont intactes *(« dudruide », « Terrau », « modifiations »)*, ce qui est la meilleure preuve qu'elles ne sont pas paraphrasées. Chacune porte un titre qui nomme sa carte, la date est dans le titre de la section, et `Docs/classes/druid.md` renvoie à la story depuis **quatre** notes *(l.138, 147, 211, 221)*. **Mais le second volet de ce constat n'est pas traité** — voir juste après |
| 2 | 🟡 | ✅ **fermé** | les deux endroits sont repris : la comparaison de *Ronces* dit maintenant *« la comparaison d'origine portait sur Ramure, retirée du vert le 2026-10-20 »*, et *« deux cartes définitives »* est devenu *« une carte définitive… *(Elles étaient deux jusqu'au 2026-10-20)* »*. `grep -rn "Ramure\|canopy" Docs/` sort **cinq** lignes, et les cinq racontent son retrait ou son passé *(l.182, 203, 209, 219, 249)*. **Plus une seule ne la présente comme une carte du jeu** |
| 3 | 🟡 | ✅ **fermé, mesuré** | mutation rejouée sur `triggers.ts:516` : **2** tests échouent au lieu d'un. Le nouveau est `classes.test.ts` › *« grows NOTHING when the square has been taken, AND SAYS SO »*, et il lit l'événement **en entier** — `card: 'cycle'`, `at: c4`. Et la ligne juste avant prouve que c4 porte **l'orc** : la case d'où la réaction agit nomme donc bien **une autre pièce** que la carte posée. Cassée, la règle fait tomber ce test-là nommément : l'assertion ne serait pas encore vraie |
| 4 | 🟡 | ✅ **fermé** | les deux endroits de la story disent maintenant vrai. §*« Ce qu'on construit »* : *« mais un objet n'émet jamais `triggered`, donc il ne peut le porter que sur `noSquareToPick` »*. §*« Les pièges »* : *« un objet qui part n'émet pas `triggered`, il émet `sprung`, qui ne porte aucune carte »*. C'est ce que fait `triggers.ts:527-528` |

## Les mesures, avant et après

| Commande | Première passe | Seconde passe |
|---|---|---|
| `npm test` | 1837 · 43 fichiers · 0 échec | **1837 · 43 fichiers · 0 échec** |
| `npm run coverage` | 100 % — 3277 · 2275 · 485 · 2816 | **100 % — 3277 · 2275 · 485 · 2816** |
| `npm run typecheck` | 0 | **0** |
| `npm run typecheck:engine` | 0 | **0** |
| `npm run check-cards` | propre, 7 cartes Druide | **propre, 7 cartes Druide** |
| mutation sur `noSquareToPick` | **1** test tombe *(le cas facile)* | **2** tests tombent *(et le second est le cas difficile)* |

Le compte de tests n'a pas bougé : le développeur n'a pas ajouté un test, il a **remplacé une assertion faible par une forte** — `expect(types(events)).toContain('noSquareToPick')` est devenu un `toEqual` sur l'événement entier. C'est strictement mieux, et ça ne se voit pas dans un compte de tests.

Arbre de travail restitué par empreinte md5 après la mutation ; `git diff --stat` donne 11 fichiers, **162 insertions, 48 suppressions** *(144/45 à la première passe)*. Rien n'est stagé, rien n'est commité, et je n'ai touché ni la story ni le compte rendu.

## Ce qui reste — deux mots à dire, et zéro ligne de code

### 1. Le prix de Terreau, 2 — je ne tranche pas

**C'est déclaré honnêtement, et le calcul tient.** L'utilisateur a écrit *« il faudrait que ça coute 1 ou 2 »* ; le développeur a pris **2** et l'a signalé comme **son** choix dans la story — *« Le choix de 2 plutôt que 1 est le mien, pas le sien »* — et dans son compte rendu. Le calcul de `Docs/classes/druid.md:153-159` est juste : 2 cristaux **plus** un bois qui en valait 1 contre 3 de rabais, donc zéro cristal gagné, et ce que la carte vend est du tempo. L'autre bouton, 1, est nommé.

**Une seule réserve de forme** : dans `Docs/classes/druid.md`, le titre dit *« ✅ Terreau mange un bois lui aussi, et il descend à 2 (tranché le 2026-10-20) »*, et le document **ne distingue pas** ce que l'utilisateur a tranché *(la fourchette)* de ce que le développeur a choisi *(2)*. Il faut suivre le lien vers la story pour l'apprendre. Un lecteur du seul document croira que 2 vient de l'utilisateur.

### 2. L'autre volet du constat 1 : l'élargissement de l'événement n'est toujours pas attribué — 🟡

Mon constat 1 portait sur **deux** décisions sans trace, pas une. La seconde est traitée *(Ramure)*. La première ne l'est pas : `STORY-3.19` §1 dit toujours **« Elle est tranchée le 2026-10-20 : on l'élargit »**, sans dire par qui — alors que ma relecture de la 3.15 avait écrit noir sur blanc *« Question de conception pour l'utilisateur »*, et que le champ a été codé avant qu'une story existe.

**Je le descends de 🔴 à 🟡** : la forme d'un événement du moteur est le domaine du développeur, la story explique longuement pourquoi `at` ne suffisait pas, et l'utilisateur a vu le lot — sa phrase *« il faut faire toutes ces modifiations »* est dans la story. Mais elle porte sur les cartes du Druide, pas sur le champ. **Un mot de l'utilisateur ferme ce reste ; aucune ligne de code n'est en jeu.**

## Peut-on clore ?

**Non, pas encore — et il ne manque que deux phrases.** Les quatre constats de la première passe sont fermés, trois d'entre eux mesurés. Ce qui reste n'est ni du code ni de la documentation : c'est **l'accord de l'utilisateur sur 2 pour Terreau** *(la question lui est posée en parallèle)* et **un mot sur qui a décidé d'élargir l'événement**. Dès que les deux sont dits, ce rapport passe ✅ DONE sans qu'une mesure supplémentaire soit nécessaire — tout est vert et reproduit ci-dessus.

---

# Troisième passe — le 2026-10-21 · **close**

**Les deux mots sont écrits, et le troisième aussi.** L'élargissement de l'événement est désormais attribué : `STORY-3.19` §1 porte une section à part — *« ✅ Élargir l'événement — tranché par l'utilisateur, le 2026-10-19 »* —, ses mots *« ajouter le nom de la carte »*, et ses **deux** raisons *(l'écran de l'Epic 4 voudra surligner la carte qui part ; deux réactions sur la même case sont autrement indistinguables, et *Cycle* en produit pour de vrai)*. La date est bien le **19**, pas le 20. Et le paragraphe d'aveu qui suit **n'embellit rien** : il dit avoir perdu la trace, puis affirmé à l'utilisateur qu'il n'avait pas répondu, et avoir dû être corrigé. C'est plus dur envers lui-même que nécessaire.

**Terreau se lit sur place, sans suivre un lien** : son titre ne dit plus *« tranché »*, et le corps distingue les deux temps — la **fourchette** est citée de l'utilisateur *(« il faudrait que ça coute 1 ou 2 »)*, *« **C'est moi qui ai choisi 2** »* est écrit en clair, et la ratification est datée du 2026-10-20. Le calcul qui justifie 2 est juste et inchangé.

**Les trois attributions ajoutées de son propre chef sont les bonnes** — je les ai confrontées une par une aux citations de la story, et c'était la seule chose de cette passe qui pouvait rouvrir un constat : *« le noir tourne autour de la forêt »* tient à *« Décomposition décompose plutot une forêt… Pourriture agit également sur une forêt »* ; *« Ramure est retirée par l'utilisateur »* tient à *« J'ai rien compris à cette carte »* puis au choix **« La retirer »** parmi trois réponses ; *« l'Ancien ne marche que dans les bois »* tient à *« Ancien elder => il ne peut marcher que dans les forêts »*. **Aucune décision n'est attribuée à l'utilisateur sans ses mots en regard.**

**Le point 3 du compte rendu dit vrai** : aucun test ajouté, 1837 avant et après, couverture identique au nombre près, et une assertion faible remplacée par une forte. Sa phrase — *« un test de plus peut être un test de moins »* — n'affirme rien de faux : c'est exactement ce que ma mutation a mesuré, 1 test qui tombait, 2 maintenant, à compte de tests constant.

## Les mesures de cette passe

| Commande | Résultat |
|---|---|
| `npm test` | **1837 tests · 43 fichiers · 0 échec** |
| `npm run typecheck` · `typecheck:engine` | **0** · **0** |
| `npm run check-cards` | propre — 7 cartes Druide |

*(Pas de couverture ni de mutation rejouées : aucune ligne de code n'a changé depuis la seconde passe — `git diff --stat` passe de 162 à **164 insertions**, et les deux lignes sont dans `Docs/classes/druid.md`.)*

## Deux riens, pour l'exactitude du dossier — ils ne rouvrent aucun constat

- L'aveu de la story crédite *« la relecture de cette story »* d'avoir **retrouvé** la réponse de l'utilisateur. Elle ne l'a pas retrouvée : elle a constaté qu'aucune trace n'existait. La réponse du 2026-10-19 a été rapportée par l'utilisateur lui-même. Et la même phrase date du **2026-10-20** ce qui a été écrit dans le compte rendu de la 3.15, lequel est clos depuis le **2026-10-19** : deux moments sous une seule date.
- Pour Terreau, la **fourchette** est citée ; la **ratification** du 2026-10-20 porte une date mais pas de mots. C'est le seul endroit du lot où une approbation de l'utilisateur n'est pas citée.

**Rien à faire.** Les cinq constats sont fermés, le lot est vert de bout en bout, et les trois fichiers de la story peuvent prendre leur statut.
