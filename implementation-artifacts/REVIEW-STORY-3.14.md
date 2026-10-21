# Review — STORY 3.14 : Les objets cachés

*Relu le 2026-10-21.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-21

**Les quatre constats sont fermés, aucun écarté.** Le validateur refuse maintenant un `hidden` qui n'est ni oui ni non, le test de rejeu que la story demandait est écrit, la dette des événements est déclarée dans la story avec un test qui la garde, et `show board <camp>` est documenté dans les trois endroits qui l'ignoraient.

| | Avant (première passe) | Après (seconde passe) |
|---|---|---|
| `npm test` | 1867 tests · 44 fichiers · 0 échec | **1872 tests · 44 fichiers · 0 échec** |
| `npm run coverage` | 100 % — 3288 · 2297 · 485 · 2825 | **100 % — 3290 · 2301 · 485 · 2827** |
| `npm run typecheck` · `typecheck:engine` | zéro erreur | **zéro erreur** |
| `npm run check-cards` | aucun problème | **aucun problème** |
| `problemsWith` sur `hidden: "oui"` | `[]` — accepté en silence | **`[{ is: 'wrongType', says: 'its hidden is not yes or no' }]`** |

**Le verdict ci-dessous est celui de la première passe**, conservé comme trace de ce qui avait été trouvé. Ce qui a été vérifié à la seconde passe est en bas du document, sous *« La seconde passe »*.

## Verdict : ❌ NON CONFORME

La mécanique est juste : un objet caché l'est partout où il doit l'être, le journal garde la vérité entière, et **j'ai joué une partie entière avec un piège caché puis je l'ai rejouée — elle se rejoue à l'identique**. Mais le piège que la story annonçait elle-même — *« le validateur de cartes devra refuser l'incohérent »* — n'est pas traité : une carte qui écrit `"hidden": "yes"` passe `check-cards` sans un mot et pose un objet **visible**.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1867 tests, 44 fichiers, 0 échec** |
| `npm run coverage` | **100 %** — 3288 instructions · 2297 branches · 485 fonctions · 2825 lignes |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run check-cards` | aucun problème, 7+1+7 cartes |

Et les comptes par fichier, mesurés avec vitest (pas avec `grep`) :

| Fichier | Mesuré | Annoncé |
|---|---|---|
| `packages/engine/src/board/notation.test.ts` | **94** | 94 |
| `packages/engine/src/match/spell.test.ts` | **126** | 126 |
| `scripts/saved-match.test.ts` | **81** | 81 |

**Toutes les mesures du compte rendu sont exactes.** Je n'ai trouvé aucun chiffre embelli.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| l'exception au §3.1 du PRD est écrite et actée | ✅ | `Docs/PRD.md:140-160` — les cinq réponses en tableau, la raison qui protège le mat |
| les décisions 2 et 3 écrites dans `Docs/PRD.md` | ✅ | `Docs/PRD.md:148-152` |
| une carte d'essai pose un objet caché | ✅ | `hidden-snare`, `spell.test.ts:184-190` |
| les deux camps en ont une vue différente | ✅ | mesuré : `show board lower` montre `b3`, `show board upper` ne le montre pas |
| **une partie avec un objet caché se rejoue à l'identique** | ✅ **en fait**, ❌ **par un test** | je l'ai jouée et rejouée moi-même (ci-dessous). Aucun test ne la tient — constat 2 |
| les quatre commandes passent | ✅ | tableau ci-dessus |

### Le test manquant : j'ai mesuré ce qu'il manque

J'ai joué la partie de bout en bout avec `npm run match`, puis je l'ai rejouée avec `npm run replay`.

Mise en place : `b3:killer@lower/hidden e1:hunter@lower/move-1/hero:hunter b4:pikeman@upper/cross:1/move-1 e8:mage@upper/move-1/hero:mage`, quatre coups joués, le piquier du camp haut marche sur `b3`.

Ce que j'ai obtenu, recopié du terminal :

```
upper moves pikeman from b4 to b3
upper spends 1 activation — 0 left
lower's object on b3 springs, and is gone
killer kills pikeman on b3
```

Et au rejeu :

| Ce que j'ai regardé | Ce que j'ai vu |
|---|---|
| `matches/<id>/match.json` | `"position": "b3:killer@lower/hidden …"` — **la vérité entière est dans le journal** |
| `npm run replay -- show board` | la ligne porte `b3:killer@lower/hidden` |
| `npm run replay -- show board upper` | `b3` est vide, la légende n'en parle pas, et la ligne « to start again from here » ne le porte pas |
| `npm run replay -- end` | 4 coups rejoués, le piquier meurt au même coup |
| `npm run replay -- full <id>` | 134 lignes, le mot `hidden` 4 fois dans le `.log` et 5 fois dans le `.json` — l'archive garde tout, et c'est ce qu'il faut |

**Donc : le caché reste caché au rejeu, et rien ne fuite.** Le comportement est bon ; c'est le test qui manque.

*(Cela a marché parce que le rejeu et la table de jeu partagent le même lecteur, `shown()` dans `scripts/saved-match.ts:739`. Un seul chemin, donc un seul endroit où ça pourrait casser — mais aucun test ne passe par le rejeu.)*

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/engine/src/cards/problems.ts:860-866` | **Le validateur ne vérifie jamais le type de `hidden`.** Mesuré avec `problemsWith` : `hidden: "oui"`, `hidden: 1` et `hidden: false` rendent tous `[]`, aucun problème. Or `effect.hidden === true` est alors faux, donc le moteur pose un objet **visible**. Tous les frères de ce booléen sont vérifiés — `blocksSight` rend *« its blocksSight is not yes or no »*, `sight` rend *« a `sight` is yes or no »*, `followsHero` rend *« its followsHero is not yes or no »* | Celui qui écrira la prochaine carte à piège caché aura un piège **annoncé** à l'adversaire, `check-cards` lui dira « no problem », et il ne le verra qu'en jouant. C'est le piège écrit noir sur blanc par la story : *« Le validateur de cartes devra refuser l'incohérent : un objet caché qui serait écrit visible, ou l'inverse »*. La correction est trois lignes, sur le modèle de la ligne 1053 |
| 2 | 🟠 majeur | la suite de tests | **Le test que la story demandait n'existe pas** — *« le journal le porte toujours / la partie se rejoue à l'identique, caché ou pas »*. Le compte rendu le déclare honnêtement (point 3). Le piège correspondant est signalé par la story — *« Le journal doit rester la vérité entière … sinon tout ce que la story 3.8.2 a construit tombe »* — et rien ne le tient : le journal a la vérité entière **par construction**, parce qu'on a oublié de passer le camp, et non parce qu'un test l'exige | Le jour où quelqu'un passera un camp à `renderPosition` dans `stateOf` (`scripts/saved-match.ts:1079`) ou dans le journal, la partie cessera de se rejouer et **rien ne rougira**. J'ai mesuré que le comportement est bon aujourd'hui ; une mesure faite une fois n'est pas un test |
| 3 | 🟠 majeur | `packages/engine/src/match/spell.ts:484` · le test `spell.test.ts:1279` | **L'événement `laid` porte la case, et aucun filtrage des événements par camp n'existe nulle part.** `grep seenBy` dans tout le moteur ne trouve que `renderPosition`. Le test s'appelle *« says the same thing as a visible one — the event tells no secret »* et vérifie `{ type: 'laid', side: 'lower', square: b1 }` : c'est vrai, mais ça prouve seulement que l'événement **ne porte pas le mot `hidden`** — il porte la case, qui est tout le secret. Appliquée à ce test, la question de la règle (*« cette assertion serait-elle encore vraie si la règle du titre était cassée ? »*) répond **oui** | Le compte rendu affirme *« `laid` est dit au camp qui l'a posé »* : rien dans le code ne le fait, c'est une promesse adressée à un appelant qui n'existe pas. Aucune fuite aujourd'hui — `match` et `replay` montrent la vérité entière exprès — mais c'est une dette **de la même famille que celle qui est déclarée** (le refus), et elle n'est écrite nulle part. La story ne note pour l'Epic 4 que *« il devra savoir pour qui il dessine »* : dessiner et recevoir des événements sont deux choses |
| 4 | 🟡 mineur | `Docs/moteur/simulation.md:33` et `:170` | Le document qui dit **comment jouer une partie dans le terminal** ignore `show board <camp>`. Sa table des six verbes dit encore `show board \| montre le plateau`, et son §5 *« Lire le plateau »* ne montre que `npm run match -- show board`. Or la story dit de ce verbe : *« c'est comme ça qu'on vérifie à la main qu'un objet caché l'est »*. Même retard dans la table résumé de `.claude/rules/build-test-dev-commands.md`, qui écrit `show` *(`board` ou `deck <camp>`)* | `Docs/commandes.md` est juste, donc la référence exigée par la règle est tenue. C'est le mode d'emploi qui est en retard, et c'est lui qu'on lit pour vérifier à la main |

### Ce que j'ai vérifié et qui est bon — les quatre points du compte rendu

**1. La fuite par le refus : les deux moitiés sont vraies.** Je l'ai fabriquée. Un objet caché du camp haut posé en `b1`, c'est-à-dire **dans le camp bas**, puis `npm run match -- lower where snare` :

```
snare — choice 1 of 1: a square — empty, in your own camp, hiding no object, sheltering nobody
  a1 c1 d1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2
```

**`b1` manque.** Le camp bas apprend qu'il y a quelque chose. La fuite est réelle, exactement comme déclarée.

Et aucune carte livrée ne l'atteint : j'ai lu les cinq fichiers de `packages/cards/`, **une seule** porte `"does": "lay"` — le `snare` de `hunter.json:43`, qui exige `["empty", "homeZone", "hidesNothing", "protectsNobody"]`. Le camp bas pose en rangées 1-2, le haut en 7-8 : ils ne se rencontrent pas. L'affirmation est juste.

**2. « Aucun objet n'a jamais tenu de case » : mesuré, et vrai.** Deux fois.

- `grep` de `itemAt`, `items()`, `Item` et `hidden` dans `board/control.ts`, `board/check.ts` et `match/in-force.ts` : **aucune occurrence**. Les seuls lecteurs d'objets du moteur sont `board.ts` (la méthode elle-même), `notation.ts`, `triggers.ts:274,492` et `target.ts:317`.
- Et sur le plateau, pas seulement dans le code : `npm run show-board escapes h5` sur la même position **avec** et **sans** trois objets posés autour du héros — un visible du bas, un caché du bas, un du haut — rend **exactement la même grille**, les mêmes cases de fuite (`h4`, `h6`) et la même phrase *« he is neither in check nor cornered »*. Un objet caché posé sur une case de fuite ne la ferme pas.

La décision 2 ne coûte effectivement aucune ligne. Le compte rendu a raison de dire que c'est une mesure sur une absence que rien ne tient — c'est le constat 2 sous une autre forme, et le PRD est le bon endroit pour elle.

**3. La mutation qu'il a trouvée, rejouée.** J'ai cassé `scripts/saved-match.ts:357` — la ligne qui saute l'objet caché dans la table de jeu. Résultat : **1 test rouge, nommément** `scripts/saved-match.test.ts > show, which plays nothing > from one camp > FROM THE OTHER CAMP, the hidden object is nowhere — not drawn, not named`. Il annonçait 1, c'est 1.

Et j'ai cassé la seconde moitié, `scripts/saved-match.ts:455` (`renderPosition(match.board, seenBy)` → sans camp, la ligne « to start again from here ») : **le même test, seul**, rougit. Les deux moitiés de l'affichage sont tenues.

**Ce test tient vraiment.** Il porte trois négations et un témoin :

```ts
expect(text).not.toContain("lower's killer");
expect(text).not.toContain('b3:killer@lower');
expect(text).not.toContain('the other camp does not see it');
expect(text).toContain("upper's killer");   // et ce qu'il voit n'a pas bougé
```

Les deux premières nomment les deux grandeurs que la règle change — la légende et la ligne de reprise. La quatrième est un cas témoin : l'objet **visible** du camp haut est toujours là, donc le test ne passerait pas en cachant tout. C'est la bonne forme.

**4. Les appelants de `renderPosition` — tous comptés.** Cinq hors tests :

| L'appelant | Ce qu'il passe | Est-ce le bon choix ? |
|---|---|---|
| `scripts/saved-match.ts:455` — la ligne de reprise d'un affichage | **le camp**, quand on en donne un | ✅ |
| `scripts/saved-match.ts:1079` — `stateOf`, le journal de `full` | la vérité entière | ✅ le journal doit tout garder, sinon la partie ne se rejoue plus |
| `packages/engine/src/match/text.ts:117` — `renderMatch` | la vérité entière | ✅ son seul client est `scripts/board-views.ts:246,253,276`, c'est-à-dire `show-board play` et `setup` : un outil d'exploration à un seul lecteur, sans notion de « mon camp » |
| `scripts/board-views.ts:367` — l'en-tête des seize affichages | la vérité entière | ✅ le plateau vient de la ligne de commande, celui qui tape la connaît déjà |
| `scripts/saved-match.ts:375` — `drawMatch` → `standing` | il transmet son camp | ✅ |

**Aucun appelant ne passe la vérité entière là où il faudrait une vue.** Et le journal est bien le seul endroit où elle est obligatoire.

**5. Le changement de comportement de la commande, lancé pour de vrai.** Recopié du terminal :

```
$ npm run match -- show board          →  ×  b3  lower's killer — an object, and it goes once it
                                             has served, and the other camp does not see it
                                          to start again from here: b3:killer@lower/hidden …
$ npm run match -- show board lower    →  le même : b3 dessiné, la légende le dit, la ligne le porte
$ npm run match -- show board upper    →  b3 vide, aucune ligne de légende, et la ligne de reprise
                                          est « e1:hunter@lower/… » sans b3
$ npm run match -- show board lower extra →  show board takes nothing after the camp
$ npm run match -- show board middle      →  not a side: middle (expected lower or upper)
```

`Docs/commandes.md` dit exactement ça : la ligne neuve à `:201` et `:538`, et le refus déplacé à `:1820`. Le `grep` de l'ancienne phrase *« show board takes nothing after it »* dans tout le dépôt ne la trouve plus que dans `REVIEW-STORY-3.8.2.md`, qui est un compte rendu daté — c'est de l'histoire, pas de la documentation en retard.

**6. Les mots neufs dans la documentation du moteur.** `Docs/moteur/reference.md:188-205` porte une section `/hidden` entière, avec les deux lectures de `renderPosition` en tableau, et la ligne `lay` du §6 dit `where, item, hidden?`. **Et le §8 n'avait rien à changer** : `hidden` n'est ni un `ItemKind`, ni un effet, ni un changement, ni une condition — c'est un champ. Les dix-neuf comptes du §8 sont tenus par `scripts/engine-reference.test.ts`, qui a passé.

**7. Une chose que je ne peux pas vérifier, et je le dis comme telle.** Le compte rendu affirme avoir écrit l'exception au PRD **avant toute ligne de code**, comme la story l'exigeait. Rien n'est commité : il n'y a qu'un seul arbre de travail, sans ordre. **C'est invérifiable** — ni confirmé, ni rejeté. Ce que je peux dire, c'est que l'exception est bien écrite, complète, et conforme aux cinq décisions.

## Ce qui est bien fait

- **Les tests de la notation épinglent des littéraux, pas des aller-retours.** `expect(renderPosition(parsePosition(HIDDEN), 'upper')).toBe('g7:killer@upper d4:king@lower/hero')` — la ligne entière, écrite à la main. L'aller-retour par camp est **en plus**, à côté, pas à la place.
- **Un mot inconnu sur un objet casse la lecture** : `b2:killer@lower/sneaky` rend *« an object knows no word "sneaky" »*, avec son test. Sans ça, un `/hiden` mal tapé aurait donné un objet visible en silence — c'est la moitié du piège du validateur qui, elle, est traitée.
- **Le camp caché est retiré entièrement, pas marqué.** `continue` avant de pousser le placement : la case est absente de la ligne, donc on ne peut rien en déduire. C'est littéralement la décision *« rien du tout »*.
- **La clé `hidden` du validateur est tenue par le compilateur**, pas par un test, et c'est la bonne preuve pour elle : j'ai retiré `hidden: true` de `LAY_KEYS` et `tsc` s'arrête — `Record<"does" | "hidden" | "item" | "where", true>`.
- **Le compte rendu ne cache rien.** Il déclare la mutation qui avait survécu, le test qu'il n'a pas écrit, et la dette du refus. Les trois sont vrais, et je n'ai trouvé aucun écart tu.

## Ce que je recommande

1. **Vérifier le type de `hidden` dans le validateur** — `packages/engine/src/cards/problems.ts`, dans le `case LAY` de la ligne 860, sur le modèle exact de la ligne 1053 :
   ```ts
   if (effect.hidden !== undefined && typeof effect.hidden !== 'boolean') {
     found.push({ card: id, is: WRONG_TYPE, says: 'its hidden is not yes or no' });
   }
   ```
   Et un test, **avant** de le vérifier à la main : une carte avec `hidden: 'yes'` doit rendre un `wrongType`.

2. **Écrire le test que la story demandait** — enregistrer une partie avec un objet caché et la rejouer. La forme la plus courte : dans `scripts/replay.test.ts`, une partie dont la position de départ porte `/hidden`, rejouée jusqu'au déclenchement, avec les quatre événements vérifiés **et** `show board upper` qui ne porte pas la case. Casser `renderPosition(match.board)` en `renderPosition(match.board, 'upper')` dans `stateOf` doit alors faire rougir quelque chose.

3. **Déclarer la dette de l'événement**, à côté de celle du refus, dans la section *« Ce que les décisions laissent ouvert »* de la story : le moteur ne filtre pas les événements par camp, et l'appelant de l'Epic 4 devra le faire. **Et renommer le test** `says the same thing as a visible one — the event tells no secret` en ce qu'il prouve réellement : *l'événement ne porte pas le mot `hidden`*.

4. **Ajouter `show board <camp>` à `Docs/moteur/simulation.md`** — la table des six verbes et le §5 — et à la table résumé de `.claude/rules/build-test-dev-commands.md`.

---

*Rien n'a été modifié dans le dépôt. Les trois fichiers que j'ai cassés pour mesurer — `scripts/saved-match.ts` deux fois, `packages/engine/src/cards/problems.ts` une fois — ont été restitués et vérifiés par empreinte SHA-256. Les trois parties d'essai que j'ai jouées ont été retirées de `matches/`, qui est ignoré par git. **Une chose à signaler** : mon `npm run replay -- --from` a posé un curseur de rejeu, et poser un curseur retire les autres — si une partie antérieure en portait un, il n'y est plus. `matches/` n'est pas commité.*

---

# La seconde passe — le 2026-10-21

*Les quatre constats remesurés un par un. Rien n'a été modifié dans le dépôt ; les quatre fichiers cassés pour mesurer ont été restitués et vérifiés par empreinte SHA-256.*

## Les mesures de la seconde passe

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **1872 tests · 44 fichiers · 0 échec** | 1872 · 44 · 0 |
| `npm run coverage` | **100 % — 3290 instructions · 2301 branches · 485 fonctions · 2827 lignes** | 3290 · 2301 · 485 · 2827 |
| `npm run typecheck` | zéro erreur | zéro |
| `npm run typecheck:engine` | zéro erreur | zéro |
| `npm run check-cards` | aucun problème, les cinq fichiers | propre |

**Tous les chiffres sont exacts.** +5 tests pour +4 constats : un pour le validateur, trois pour le rejeu, un pour la dette — moins un, parce que le refus déplacé de `show board` était déjà compté.

## Les quatre constats, un par un

### 1. 🔴 → ✅ Le validateur vérifie le type de `hidden`

`packages/engine/src/cards/problems.ts:867-872`. Je lui ai donné les cinq valeurs moi-même :

| Ce que la carte écrit | Ce que `problemsWith` rend |
|---|---|
| `hidden: true` | `[]` |
| `hidden: false` | `[]` |
| `hidden: "oui"` | `[{ card: 'snare', is: 'wrongType', says: 'its hidden is not yes or no' }]` |
| `hidden: 1` | le même |
| `hidden: null` | le même |

**Et un test l'épingle.** J'ai supprimé les trois lignes neuves : **1 test rouge, nommément** `packages/engine/src/cards/problems.test.ts > the case object a card lays > refuses a 'hidden' that is not yes or no`.

**Il lit bien le nom du problème, pas seulement la phrase.** `kinds()` rend `problem.is`, et le test écrit `expect(kinds(laying(1))).toEqual(['wrongType'])` ainsi que la même chose pour `null`. La phrase n'est lue que pour `"oui"`, par `says()`. Les deux formes de preuve sont là, et les tests tiennent au nom comme le projet le demande.

### 2. 🟠 → ✅ Le test de rejeu est écrit, et il tient

`scripts/replay.test.ts:1032-1076` — *« a hidden object, through a recorded match »*, trois tests.

**Il joue bien une partie, pas une position fabriquée** : quatre lignes tapées — `lower consecrate:white`, `lower endTurn`, `upper consecrate:white`, `upper move:b4:b3` —, et le curseur est posé à `at: 3` pour que `next` rejoue **le quatrième coup**. Ce que le test attend du rejeu est `springs, and is gone` puis `killer kills orc on b3`.

J'ai cassé deux choses, et mesuré ce que chaque test tient exactement :

| Ce que j'ai cassé | Ce qui tombe |
|---|---|
| `notation.ts:282` — le caché est écrit pour tout le monde | **4 tests, dans quatre fichiers**, dont `scripts/replay.test.ts > a hidden object… > and what the other camp is shown never carries that square` |
| `saved-match.ts:215` — **le journal n'enregistre que ce qu'un camp voit** | **les trois** tests du groupe, dont *« writes the hidden object into the journal, whole »* et *« replays the moves, and the trap still springs on the fourth »* |
| `notation.ts:261` — la lecture jette `hidden` *(le journal garde le mot, mais l'objet redevient visible)* | **un seul** : *« …never carries that square »*. Les deux autres passent |

**Ce que ça dit, honnêtement.** Le troisième essai est le plus instructif : *« la partie se rejoue et le piège part au quatrième coup »* est tenu par le deuxième test, mais **le fait que l'objet soit encore caché au rejeu** est tenu par le troisième, et par lui seul. Les titres ne promettent ni l'un ni l'autre de travers — chacun dit exactement ce qu'il vérifie. La question de la règle (*« cette assertion serait-elle encore vraie si la règle du titre était cassée ? »*) répond **non** pour les trois. Le trio couvre le critère de fin ; pris un par un, aucun ne le couvre seul, et c'est écrit dans leurs titres.

### 3. 🟠 → ✅ La dette est déclarée, et le titre trompeur a disparu

**L'ancien titre n'existe plus** : `grep` de *« tells no secret »* dans tout le dépôt ne trouve plus rien. Il est devenu *« says exactly what a visible one says — laying hidden changes no event »*, qui est exactement ce que ses deux assertions prouvent.

**Le second test fait ce qu'il annonce** : j'ai retiré `square` de l'événement `laid` (`spell.ts:485`), et `CARRIES THE SQUARE ALL THE SAME — nothing filters events by camp` devient rouge.

**Mon jugement sur cette forme neuve — un test qui garde une dette.** Elle tient, pour trois raisons :

- **le titre énonce un fait, pas une règle voulue.** *« nothing filters events by camp »* se lit comme un constat ; il ne dit pas que c'est bien ;
- **le commentaire au-dessus dit le mot** — *« And that is a debt, not a proof »* — et explique pourquoi la case *est* le secret ;
- **il dit au lecteur quoi faire** : *« Written down so that the day events are filtered, this turns red and somebody reads the note above »*. Quelqu'un qui le verra rougir ouvrira le fichier et tombera sur la note juste au-dessus du `it`.

Un lecteur dans six mois comprendra qu'il doit **changer** ce test, pas le réparer. La seule réserve que je formule, et elle ne vaut pas un constat : le titre seul, lu dans une liste d'échecs, ne porte ni *« aujourd'hui »* ni *« dette »* — c'est la note qui le dit, et il faut ouvrir le fichier pour la lire.

**Et la dette est écrite là où on la retrouvera** : `STORY-3.14`, section *« Les deux dettes que cette story laisse »*, avec la frontière énoncée — *« Ce qu'on montre d'un plateau, cette story le livre ; à qui l'on envoie quoi, non »*, renvoyé à l'Epic 4.

### 4. 🟡 → ✅ Les deux tables et la section neuve

| Où | Ce qui y est |
|---|---|
| `.claude/rules/build-test-dev-commands.md:19-20` | `show` *(`board`, `board <camp>` ou `deck <camp>`)*, pour `match` **et** pour `replay` |
| `Docs/moteur/simulation.md:33-34` | la table des verbes porte les deux lignes, et dit *« la vérité entière »* pour l'une |
| `Docs/moteur/simulation.md:176-188` | une section *« Le plateau tel qu'un camp le voit »*, avec les deux vues côte à côte |
| `Docs/commandes.md:201` et `:538` | déjà juste à la première passe |

**Et la commande imprime bien ce que le document montre.** Lancée pour de vrai sur `b3:killer@lower/hidden …` :

```
$ npm run match -- show board         ×  b3  lower's killer — an object, and it goes once it has
                                            served, and the other camp does not see it
                                      rang 3 de la grille :   3   .  ×  .  .  .  .  .  .
$ npm run match -- show board upper   le mot « killer » apparaît 0 fois
                                      rang 3 de la grille :   3   .  .  .  .  .  .  .  .
```

Le document abrège la première ligne par `…` et décrit la seconde en français — c'est une élision honnête, pas un exemple écrit de tête.

## Ce qui reste invérifiable, et le restera

Que l'exception au PRD ait été écrite **avant toute ligne de code** : le lot est toujours un seul arbre de travail, sans ordre. Le compte rendu le reconnaît de lui-même. Rien à faire, sinon découper le lot en commits dans cet ordre si l'on veut que ça se prouve un jour.

## Propreté

Rien modifié hors ce rapport, rien stagé, rien commité. Les quatre fichiers cassés pour mesurer — `problems.ts`, `notation.ts` (deux fois), `spell.ts`, `saved-match.ts` — restitués et vérifiés par empreinte SHA-256. Aucun fichier jetable à la racine. La partie d'essai retirée de `matches/`.

**Et cette fois aucun curseur de rejeu n'a été posé** : je n'ai lancé que `npm run match`. Il n'y a plus aucun `replay.json` dans `matches/` — celui que la première passe avait effacé n'est pas revenu, et `matches/` n'est pas commité.
