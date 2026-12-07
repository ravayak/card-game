# Review — STORY 3.6 : Les cartes communes, et la direction des tireurs

*Relu le 2026-09-29.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-29

Le bloquant, les 6 majeurs et les 9 mineurs sont traités.

**Les trois cartes sont jouées** *(B1)* : l'Éclaireur marche quatre cases et ne tient plus rien, puis tient de nouveau au début de son tour suivant ; le Pavois est frappé **quatre** fois — `armorLost 2`, `armorLost 1`, `armorLost 0`, `killed` — sur quatre tours de l'ennemi ; le héros emmène son Escorte, le Hallebardier qu'on essaie d'emmener est refusé `cannotFollow`, et dans le coin l'Escorte s'écarte là où le Hallebardier donne un mat. **Tes quatre mutations tombent maintenant**, une chacune.

**Le titre du Pavois était faux d'une unité**, et c'est le document qui avait raison : *« quatre attaques »*. Trois coups partent de l'armure, le quatrième tue.

**Le compte des erreurs du moteur est à jour partout** *(M1, M2, M3, m5)* : `needsAFacing` retiré du glossaire, et **huit phrases, sept devancées, la huitième déclarée** dans `language.md`, dans l'en-tête de `problems.ts` et dans `Docs/commandes.md`.

**`Docs/commandes.md` dit ce que la commande fait** *(M4, M5)* : `no problem in 13 cards`, les quatre cartes qui manquent nommées avec leur raison, **huit actions** au lieu de sept, une ligne complète pour `face:<case>:<direction>` avec ses huit refus, un exemple qui tourne un archer, et l'avertissement que `playCard` ne sait pas porter de direction dans la commande.

**Le choix expliqué par un commentaire est prouvé** *(M6)* : un archer sous un modificateur de portée qu'on tourne garde **4** imprimé et **6** en vigueur. Ta mutation fait tomber ce test-là.

**Le test lit maintenant le document** *(m4)* : les dix-sept identifiants sont extraits de `Docs/cartes-communes.md`, et les quatre qui attendent sont nommés à part. Retirer une carte du document fait rougir — mesuré.

**Tu avais raison sur la citation réécrite** *(m7)* : les trois citations retrouvent les mots d'origine, avec une note qui dit que le verbe est interdit depuis et pourquoi on ne corrige pas une citation.

**Et raison sur ce qui ne m'appartient pas** *(m6)* : `Docs/babylon/README.md` et la ligne « cuire » viennent d'une autre session ; je ne les avais pas déclarés. Ils sont déclarés dans le compte rendu et feront leur propre commit.

**Le point que tu corriges dans la story est juste** : le validateur refusait bien cette carte, avec `needsAFacing`. Il refusait **trop**, pas trop peu. La story est corrigée.

**Mesures après corrections** : `npm test` **1134/1134**, 34 fichiers · `npm run coverage` **100 %** *(2014/2014 · 1369/1369 · 311/311 · 1741/1741)* · les deux `typecheck` à **0** · `npm run check-cards` code **0**.

**Huit mutations rejouées** pour les corrections — les quatre du bloquant, plus M6, m1, m2 et le mot `followsHero` : toutes tuées.

Les trois trous annoncés existaient vraiment, je les ai reproduits sur une copie du dépôt à `0555445` et ils sont tous les trois fermés ; l'action de tourner un tireur est solide, ses sept mutations annoncées sont **exactes au chiffre près** et la ventilation des tests l'est aussi. Mais le critère central de la story — *« chacune des treize est jouée par un test, pas seulement validée »* — n'est **pas tenu pour trois cartes** : l'Éclaireur, le Pavois et l'Escorte n'ont que leurs mots lus sur l'unité, et j'ai retiré du moteur les trois règles correspondantes sans qu'un seul test de `generic.test.ts` rougisse.

## Les mesures

Toutes prises dans une copie du dépôt placée **hors du dépôt**, `node_modules` compris, sans jamais lancer `npm install`.

| Commande | Résultat obtenu | Annoncé par le développeur |
|---|---|---|
| `npm test` | **1129 tests, 1129 passent**, 34 fichiers | 1129/1129, 34 fichiers ✅ |
| `npm run coverage` | **100 %** — 2014/2014 instructions · 1369/1369 branches · 311/311 fonctions · 1741/1741 lignes | les mêmes quatre chiffres ✅ |
| `npm run typecheck` | **0 erreur** | 0 ✅ |
| `npm run typecheck:engine` | **0 erreur** | 0 ✅ |
| `npm run check-cards` | `check-cards — no problem in 13 cards`, code **0** | code 0 ✅ |
| `npm run check-cards` sur un fichier écrit faux | 7 problèmes imprimés, code **1** | — |
| `npm run show-board play lower "consecrate:white,face:h2:n" …` | sort **mot pour mot** ce que le compte rendu montre, ligne `position:` comprise | ✅ |

**Le « avant », remesuré par moi** : copie de `0555445` hors du dépôt → **1103 tests**. La story en ajoute donc **26**, exactement comme annoncé. La ventilation par fichier du compte rendu est **juste, fichier par fichier** — c'est la première fois de suite :

| Fichier | Avant → après, mesuré par moi | Annoncé |
|---|---|---|
| `packages/cards/generic.test.ts` | 2 → **20** | +18 ✅ |
| `match/activation.test.ts` | 86 → **93** | +7 ✅ |
| `match/spell.test.ts` | 48 → **49** | +1 ✅ |
| `match/play.test.ts` | 24 → **24** | 24 ✅ |
| `scripts/board-views.test.ts` | 101 → **102** | +1 ✅ |
| `scripts/documented-errors.test.ts` | 70 → **72** | +2 ✅ |
| `cards/problems.test.ts` | 36 → **36** | 36 ✅ |
| `match/caught-first.test.ts` | 24 → **21** | −3 ✅ |

**Les liens du dépôt sont intacts.** `node_modules/@card/` contient toujours `cards -> ../../../packages/cards`, `engine -> ../../../packages/engine`, `rules -> ../../../packages/rules`, inchangés du début à la fin. `HEAD` est toujours `0555445`, `git status` donne les mêmes 63 lignes qu'au départ, et la racine est toujours à `0.17.0`. **Aucun `npm install` lancé nulle part.**

**Le bump dû** : `feat:` → **MINOR**, donc `0.17.0` → `0.18.0`. `package.json` n'est pas dans le lot, ce qui est **conforme** : rien n'est commité, et `version-bump.md` fait du bump la dernière étape avant le commit. Le compte rendu le dit déjà.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 1129/1129 |
| `npm run coverage` reste à 100 % | ✅ | 2014/2014 · 1369/1369 · 311/311 · 1741/1741 |
| Les deux `typecheck` sont verts | ✅ | 0 erreur chacun |
| `npm run check-cards` sort en 0 sur les treize cartes | ✅ | `no problem in 13 cards`, code 0 |
| **Chacune des treize est jouée par un test, pas seulement validée** | ❌ | Dix le sont. Trois — Éclaireur, Pavois, Escorte — n'ont que leurs mots lus sur l'unité. J'ai retiré du moteur les trois règles correspondantes : `generic.test.ts` reste **vert, 20/20** dans les trois cas *(constat B1)* |
| Un archer posé peut changer de direction | ✅ | `activation.test.ts:1163` ; rejoué à la main avec `npm run show-board play` |
| Un archer joué de la main regarde où on lui dit | ✅ | `generic.test.ts:168`, `modifier.test.ts:594` ; rejoué à la main |
| Le glossaire connaît l'action `face` et les refus neufs | ✅ | `language.md:257-258`, `:275-278` — mais il porte deux lignes périmées, constats M1 et M2 |
| Le document dit de combien avancent les cartes de la cour | ✅ | `Docs/cartes-communes.md`, encadré « La cour avance d'une case » du 2026-09-29 |

---

## 1. Les trois trous — ce que j'ai reproduit

J'ai mis une copie du dépôt à `0555445` (le lot défait), j'y ai joué les trois cas, puis je les ai rejoués sur le lot. Voici ce qui sort.

### Trou n° 1 — l'archer gardé en main était injouable

**Avant.** Jouer depuis la main une carte qui imprime `ray:2` : le moteur **casse la partie** — `Error: sniper prints a ray, which needs a facing: it cannot be summoned`. Ce n'est pas un refus : l'erreur traverse `play` et il n'y a plus de partie. Donner une direction ne changeait rien, l'action n'en portait pas.

**Après.** Sans direction → un refus propre `noFacingGiven`, la carte reste en main, les cristaux ne sont pas dépensés. Avec `facing: 'n'` → `cardPlayed, crystalsSpent, summoned`, et le plateau porte `d2:sniper-1@lower/ray:2:n`.

**« Trois cartes sur dix-sept »** : compté moi-même dans `Docs/cartes-communes.md`. Les formes qui lisent une direction sont `ray`, `forwardDiagonals` et `cone` ; elles sont portées par l'**Archer**, le **Frondeur** et l'**Arquebusier**, et par personne d'autre. Le chiffre est juste.

**Le validateur de la 3.5 aurait-il dû l'attraper ?** Il l'attrapait — c'était précisément le nom `needsAFacing` — mais il attrapait **trop**, pas trop peu : il déclarait impossible une carte parfaitement jouable. La story 3.5 avait raison de dire que le validateur et le moteur devaient s'accorder ; ce qui était faux, c'était le moteur. Le développeur a corrigé du bon côté. Ce que la story 3.6 écrit à sa ligne 44 — *« le validateur accepte cette carte, et le moteur casse la partie en la jouant »* — est donc **inexact** : le validateur la refusait aussi. Sans conséquence sur le code.

**Prouvé par un test ?** Oui, deux : `generic.test.ts:213` (refus sans direction) et `modifier.test.ts:594` (posé avec direction, puis refusé sans). Retirer la ligne `NO_FACING_GIVEN` de `spell.ts` fait tomber **2 tests** ; ignorer la direction donnée en fait tomber **4**.

### Trou n° 2 — un tireur posé ne pouvait pas changer de direction

**Avant.** L'action n'existait pas : `play(match, { type: 'face', … })` répond `refused` *(`unknownAction`)*. Un archer posé au tour zéro vers le nord tirait vers le nord jusqu'à la fin.

**Après.** `faced, activationsSpent`, et le plateau passe de `h2:archer@lower/ray:4:e` à `h2:archer@lower/ray:4:n`. Détaillé au chapitre 2 ci-dessous.

### Trou n° 3 — le plateau écrit `cross:1:e`, et la partie morte

C'est le plus grave, et il est réel. **Reproduit sur `0555445`** : Second souffle joué sur un piquier *(une croix, qui tient ses quatre voisines quoi qu'il arrive et ne lit donc aucune direction)*.

```
events: cardPlayed,crystalsSpent,faced,activationGiven
position: c4:guard@lower/cross:1:e/…
controlOfSide  → TypeError
endTurn        → RangeError: the cross shape takes no facing:
                 it is read from n and turning it would give other squares
```

Et la position obtenue n'est même plus relisible : `parsePosition('c4:guard@lower/cross:1:e')` s'arrête sur `SyntaxError: unexpected facing "e" … the cross shape takes none`. Le moteur écrivait donc un plateau que le moteur refuse de lire. **La partie était morte à partir de là, sans le moindre message.**

**Après.** Refus `nothingToTurn`, et le plateau est rendu **identique** à celui d'avant — un test le compare écriture contre écriture *(`activation.test.ts:1200`)*.

**Les cousines, cherchées une par une.** Cinq endroits écrivent une direction sur une unité ; les cinq sont fermés :

| Où | Ce qui arrive à une forme qui ne lit pas de direction | Testé |
|---|---|---|
| l'effet de carte `face` *(`spell.ts:383`)* | refus `nothingToTurn` pour `cross`, `star` **et** l'absence de portée | ✅ `spell.test.ts:441`, `:478` |
| l'action `face` *(`activation.ts:364`)* | refus `nothingToTurn`, les trois cas dans un seul test | ✅ `activation.test.ts:1194` |
| `playCard` avec une `facing` *(`spell.ts:102`)* | refus `nothingToTurn` | ✅ `generic.test.ts:230` |
| `setup` *(`setup.ts:194`)* | s'arrête sur `${where} takes no facing` | ✅ déjà là avant le lot |
| la notation *(`notation.ts:394`)* | s'arrête sur `the cross shape takes none` | ✅ déjà là avant le lot |

`cross`, `star` et « aucune portée » sont donc **refusés et pas ignorés**, dans les trois chemins neufs. Zéro cousine ouverte.

### Le test qui épinglait le défaut

Je l'ai retrouvé. C'est `packages/engine/src/match/spell.test.ts`, *« second-wind does BOTH things the card prints »*. Avant le lot il exigeait, sur le garde `c4` qui porte une croix :

```ts
expect(events[2]).toEqual({ type: 'faced', side: 'lower', id: 'guard', facing: 'e' });
expect(match.board.unitAt(s('c4'))?.coverage).toEqual({ shape: 'cross', range: 1, facing: 'e' });
```

**Il exigeait donc exactement la corruption.** Un test qui garantissait que le moteur écrive une direction sur une croix.

Ce que le nouveau test exige : la carte est jouée sur un **vrai tireur** *(`c4:archer@lower/ray:3:n`)*, l'événement porte `id: 'archer'`, le plateau revient `{ shape: 'ray', range: 3, facing: 'e' }`, et une ligne de plus vérifie que **le plateau reste lisible** — `expect(() => controlOfSide(LOWER, match.board)).not.toThrow()`. À côté, un test neuf épingle le refus sur le piquier et compare le plateau d'avant et d'après.

**Mon avis : le nouveau test prouve bien le bon comportement.** Il ne se contente pas de déplacer l'assertion : il change la cible pour celle que la carte décrit *(« un de tes tireurs »)*, il ajoute le cas refusé, et il ajoute la lecture du contrôle qui était le symptôme. Le commentaire au-dessus raconte l'incident sans l'enjoliver. Mutation de contrôle : rouvrir le trou dans l'effet fait tomber **1 test**, le bon.

---

## 2. L'action neuve : tourner un tireur

**Rejouée à la main**, sortie identique au mot près à celle du compte rendu :

```
> face:h2:n
lower turns archer to face n
lower spends 1 activation — 0 left
position: e1:king@lower/hero h2:archer@lower/ray:4:n e8:queen@upper/hero
```

**« Tourner n'est pas marcher »** — vérifié dans les deux sens. Tourner puis marcher : accepté, et le pas se fait *(`activation.test.ts:1176`)*. Marcher puis tourner : je l'ai joué moi-même, accepté. Tourner deux fois : accepté. L'unité n'entre pas dans `movedThisTurn` — la mutation « tourner compte comme avoir marché » fait tomber **1 test**. Un Éclaireur qui tourne continue donc de tenir ses cases, et une Escorte qui tourne peut encore suivre : c'est vrai par construction, mais **aucun test ne le dit** — les deux phrases ne sont qu'un commentaire.

**La mise de côté** *(une case trop chère payée sur plusieurs tours)* **survit** : `standing()` ne regarde que « l'unité de cet identifiant est-elle toujours sur la case quittée », et tourner ne change ni l'un ni l'autre. Correct, non testé, risque nul.

**Les trois refus neufs** sont chacun épinglés sur des littéraux, et j'ai tué chacun par mutation :

| Refus | Ce que j'ai cassé | Tests tombés |
|---|---|---|
| `nothingToTurn` *(action)* | la croix redevient acceptable | 1 |
| `unknownFacing` *(action)* | la ligne `DIRECTIONS.includes` retirée | 1 |
| `nothingToTurn` *(playCard)* | la ligne retirée | 1 |
| `unknownFacing` *(playCard)* | la ligne retirée | 1 |
| `noFacingGiven` | la ligne retirée | 2 |
| `notEnoughActivations` *(face)* | le contrôle retiré | 1 |
| `unitIsInert` *(face)* | le contrôle retiré | 1 |
| `unitCannotAct` *(face)* | le contrôle retiré | 1 |
| `notYourUnit` *(face)* | on tourne l'unité d'en face | 1 |

**« Le même mot, réexporté, pas un second à côté »** — vrai, mesuré : une seule déclaration `export const FACE` dans tout le dépôt *(`cards/effect.ts:34`)*, une seule liste `DIRECTIONS` *(`board/geometry.ts:16`)*, un seul type `Direction`. `action.ts` la réexporte, il n'en déclare pas de deuxième.

**Les autres interactions**, jouées par moi : tourner le héros de son camp s'il imprime un rayon → accepté *(cohérent : le héros n'a pas de privilège)* ; partie finie → le contrôle global de `play` répond `matchIsOver` ; pas son tour et couleur due → la branche est partagée avec `move` et `attack`.

**Le huitième cas que le développeur me demandait de chercher** : je ne l'ai pas trouvé. Les sept qu'il nomme sont couverts, et les quatre que j'ai ajoutés *(marcher puis tourner, tourner deux fois, le héros, la mise de côté)* se comportent tous correctement.

**Le mat en tournant** : rejoué. `escapesOf` rend bien `['b2']` avant et la liste vide après, et `checkmate` sort au passage de main. Casser la ligne qui écrit la nouvelle direction fait tomber ce test-là. Il prouve bien ce qu'il annonce — le mat ne vient pas « de toute façon », puisque la case b2 est ouverte tant que le tireur de b6 regarde à l'est.

---

## 3. Les treize cartes

Barème employé : **jouée** = la carte est posée *et* ce que `Docs/cartes-communes.md` promet est lu sur le plateau ; **posée seulement** = la carte est posée et l'on relit les mots écrits sur l'unité, pas son effet.

| Carte | Ce que le document promet | Jouée ? | Sur des littéraux ? |
|---|---|---|---|
| `archer` | rayon 4, une direction | ✅ jouée — tient `c3 c4 c5 c6` | ✅ |
| `slinger` | 6 cases, deux diagonales avant, **aucune orthogonale** | ✅ jouée — `a5 b4 c3 e3 f4 g5`, et `d3` exclue | ✅ |
| `arquebusier` | cône, 6 cases | ✅ jouée — `b4 c3 d3 d4 e3 f4` | ✅ |
| `bastion` | croix 2, **n'avance jamais** | ✅ jouée — 7 cases depuis d2 *(le bord coupe le bras sud)*, et `move` refusé `outOfReach` | ✅ |
| `scout` | avance de 4, **ne tient rien le tour où il a avancé** | ❌ **posée seulement** — il ne marche jamais dans le test | ✅ pour les cases à l'arrêt |
| `pavise` | ne tient rien, **encaisse 3 coups** | ❌ **posée seulement** — rien ne le frappe | ✅ pour `armor: 3` |
| `pikeman` | 4 voisines | ✅ jouée — `b2 c1 c3 d2` | ✅ |
| `escort` | **suit son héros** et **s'écarte** quand il est en échec | ❌ **posée seulement** — elle ne suit ni ne s'écarte dans le test | ✅ pour les 8 cases |
| `halberdier` | 8 voisines | ✅ jouée — `b1 b2 b3 c1 c3 d1 d2 d3` | ✅ |
| `jester` | +1 cristal par tour sans déplacement du héros | ✅ jouée — `crystalGained count: 2`, `consecrated count: 2` au tour suivant | ✅ |
| `banneret` | +1 case d'avance aux amis voisins | ✅ jouée — le piquier imprime 2 et marche 3 ; le héros voisin en diagonale passe à 2 ; le hallebardier à trois cases reste à 1 | ✅ |
| `rider` | 3 cases en ligne droite, **il saute** | ✅ jouée — c1 → c4 par-dessus l'orc de c2, et l'orc est intact | ✅ |
| `watchtower` | +2 de portée à qui s'y tient, dans son camp | ✅ jouée — l'archer passe de 4 à 6 cases ; hors camp, refusé `badChoice` | ✅ |

**Les identifiants et les prix sont épinglés en clair**, treize lignes chacun, et j'ai confronté le JSON au document colonne par colonne : **les treize concordent**, formes, portées, déplacements, armure, auras et prix. Aucune divergence.

**Les valeurs sont bien écrites en clair et non relues du JSON** — sauf le prix payé par l'action, qui est calculé depuis `card.cost['generic']` dans l'aide `playing()`. C'est acceptable : le prix lui-même est épinglé juste au-dessus sur des littéraux.

**`packages/cards` reste un paquet de données** : `generic.json`, `generic.test.ts`, `package.json`, rien d'autre. Son test appelle le moteur par une `devDependencies` déclarée — ce que la règle d'organisation autorise explicitement. La couverture le mesure comme il faut : il n'a aucun fichier de production `.ts`, et `vitest.config.ts` inclut bien `packages/**/*.ts`.

---

## 4. Les constats du deuxième passage de la 3.5

Le rapport `REVIEW-STORY-3.5.md` porte, sous son titre, `## Statut : ✅ DONE — les deux passages traités`. Les cinq constats avaient donc été traités **dans le lot de la 3.5** (`380ea43`), avant celui-ci. Je les ai rejoués tels quels.

| Constat | État | La preuve que j'ai exécutée |
|---|---|---|
| **B1** — trois erreurs traversent `play` sur une carte que le validateur accepte | ✅ **fermé, et toujours fermé** | J'ai écrit les trois cartes *(invoquer, téléporter, poser un terrain barrant sur un choix qui n'exige pas une case vide)* et lancé `check-cards` dessus : trois problèmes nommés, `its `where` needs a choice that asks for an empty square`, code 1. Les trois sont aussi dans `caught-first.test.ts`, **jouées pour de vrai** |
| **B2** — le validateur contrôle les clés du terrain, jamais ses valeurs | ✅ **fermé, et toujours fermé** | Carte avec `{ blocksMovement: "quiconque", blocksSight: "oui", moveCost: "beaucoup", rangeBonus: 1.5 }` → **quatre** problèmes nommés, code 1 |
| **M1** — la story 3.5 affirmait « les sept erreurs » | ✅ traité à l'époque | La story dit « neuf phrases, atteintes de dix façons ». ⚠️ **Ce lot rend ce chiffre périmé** : il en reste huit, atteintes de neuf façons — voir M2 et M3 ci-dessous |
| **M2** — la garantie du compilateur ne tenait ni `Effect` ni `Change` | ✅ **fermé** | Clé ajoutée à `Effect` → `tsc` échoue : `Property 'newKey' is missing … Record<"does" \| "where" \| "newKey", true>` |
| **M3** — les sections d'origine du compte rendu 3.5 mentaient | ✅ traité à l'époque | L'avertissement daté est en tête de `HANDOVER-STORY-3.5.md` |

**Rien des relectures 3.1 à 3.4 n'a été défait.** Le lot touche `spell.ts`, `activation.ts` et `play.ts` ; j'ai rejoué les sept garde-fous cités, tous tuent :

| Ce que j'ai cassé | Tests tombés |
|---|---|
| n'appliquer que le premier effet d'une carte | 6 |
| appliquer les effets dans l'ordre inverse | 2 |
| chaque effet lit la partie d'avant au lieu de celle que le précédent a laissée | 3 |
| `giveActivation` ne libère plus l'unité nommée | 2 |
| le ciblage lit le plateau imprimé au lieu du plateau en vigueur | 1 |
| `check.ts` — « une Escorte de mon camp » oublié | 1 |
| `check.ts` — « voisine du héros » oublié | 1 |

**Le garde-fou de `caught-first.test.ts` n'est pas affaibli.** Il perd une entrée parce que la phrase correspondante a disparu du moteur — ce qui est le bon sens de la correction. Il continue de **jouer** chacune des huit cartes restantes et de **lire la source de `spell.ts`** ; une erreur neuve ou une erreur disparue le font rougir. Compté par moi : `spell.ts` porte maintenant **4** phrases *(5 avant)*, la liste en couvre 8 dont 7 distinctes, plus 1 déclarée hors de portée → **huit phrases, sept devancées, la huitième déclarée**. Le compte rendu le dit exactement ainsi. La règle de langue et l'en-tête du fichier, eux, ne l'ont pas suivi *(M2 et M3)*.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **B1** | 🔴 bloquant | `packages/cards/generic.test.ts:254`, `:265`, `:275` | **Trois des treize cartes ne sont pas jouées, et leurs titres disent le contraire.** *« the pavise holds nothing and **takes three blows before it dies** »* : rien ne la frappe. *« the scout walks four and **holds nothing on a turn it walked** »* : il ne marche jamais. *« the escort **follows its hero and steps aside for him** »* : elle ne fait ni l'un ni l'autre. Seuls les mots écrits sur l'unité sont relus. **Mesuré** : j'ai retiré du moteur `controlsNothingAfterMoving` *(`in-force.ts:126`)*, puis toute la gestion de l'armure *(`activation.ts:303`)*, puis `followsHero` **et** `letsHeroThrough` — les trois fois, `generic.test.ts` reste **vert, 20/20** | C'est le critère de fin de la story et son piège central : *« le seul test qui compte : chaque carte est achetée, posée ou jouée, et ce que le document promet est mesuré sur le plateau »*. Pour ces trois-là il ne l'est pas, et le titre laisse croire qu'il l'est. C'est le reproche fait à chaque relecture depuis la 1.11 |
| **M1** | 🟠 majeur | `.claude/rules/language.md:190` | **Le glossaire liste encore `needsAFacing` parmi les `ProblemKind`**, alors que ce lot l'a retiré du moteur — dix-huit noms, pas dix-neuf. Le développeur a pourtant édité ce fichier dans le même lot, pour y ajouter `face` et les trois refus | `language.md` dit : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit. »* La symétrie vaut pour un terme retiré. Quelqu'un lira un nom qui n'existe plus et le cherchera dans le code |
| **M2** | 🟠 majeur | `.claude/rules/language.md:188` | **Le glossaire dit toujours *« neuf phrases […] huit devancées par le validateur, la neuvième déclarée »***. Après ce lot il y en a **huit**, sept devancées, la huitième déclarée. Compté par moi dans `caught-first.test.ts` : 8 entrées dont deux partagent la même phrase, plus une déclarée | Le lot change le chiffre et ne change pas la règle qui l'annonce. C'est le défaut que la relecture de la 3.5 avait déjà nommé *(M1)* |
| **M3** | 🟠 majeur | `packages/engine/src/cards/problems.ts:4-12` | **L'en-tête du fichier livré dit encore *« nine sentences a card can reach »* et *« Eight of the nine are caught here; the ninth is declared »***. C'est huit et sept depuis ce lot — et c'est **ce fichier-là** que le lot modifie | Exactement le constat `m1` de la relecture de la 3.5, rouvert trois jours après avoir été fermé, dans le même fichier |
| **M4** | 🟠 majeur | `Docs/commandes.md:192-196` | **L'exemple de sortie de `npm run check-cards` ne sort plus.** Le document montre `check-cards — no problem in 1 card` et écrit *« aujourd'hui ce fichier ne porte qu'une carte, les dix-sept arrivent à la story 3.6 »*. La commande sort `check-cards — no problem in **13** cards`, et la story en livre treize, pas dix-sept. Aucun test ne l'attrape : `documented-errors.test.ts` ne vérifie que les lignes d'**erreur** | Le contrat de `Docs/commandes.md` est que chaque exemple sorte vraiment. C'est la troisième fois que cette ligne est périmée *(constat 11 de la relecture 3.5, corrigé, re-périmé ici)* |
| **M5** | 🟠 majeur | `Docs/commandes.md:934-946` | **L'action neuve n'est pas documentée.** Le document écrit *« Sept actions existent, et c'est le moteur qui les nomme »* et son tableau en liste sept ; le moteur en a **huit**. `face:<case>:<direction>` n'apparaît nulle part dans ce tableau — seulement dans la table des messages d'erreur, tout en bas. Un lecteur ne peut pas apprendre à s'en servir | `build-test-dev-commands.md` exige que la documentation suive dans le même commit. Et `npm run show-board play` ne sait toujours pas donner de direction à un `playCard`, donc les trois tireurs sont injouables depuis la main par la commande — ce n'est écrit nulle part |
| **M6** | 🟠 majeur | `packages/engine/src/match/activation.ts:361-363` | **Un choix expliqué par un commentaire, et prouvé par rien.** `face` lit la portée sur le plateau **imprimé** et non sur le plateau en vigueur, avec trois lignes de commentaire qui disent pourquoi. J'ai remplacé `match.board.unitAt(action.from)` par l'unité en vigueur : **34 fichiers passent, 1129/1129 verts**. Et la mutation n'est pas équivalente — je l'ai jouée : un archer sous l'Œil du chasseur *(+2 de portée pour un tour)* qu'on tourne se retrouve avec `range: 6` **imprimé pour de bon** au lieu de 4 | Le code est juste, le raisonnement aussi, mais rien ne les tient. Un jour quelqu'un simplifiera ces trois lignes et personne ne le verra |
| **m1** | 🟡 mineur | `packages/engine/src/match/spell.ts:100` | La moitié `spellOf(card).effects.some(… === SUMMON)` de `wantsFacing` **n'est prouvée par rien** : je l'ai retirée, 1129/1129 verts. Le commentaire juste au-dessus la justifie pourtant — *« une carte qui imprime une unité mais tue à la place n'en veut pas »* | Aucune carte n'atteint ce cas aujourd'hui. Le jour où l'une le fera, le joueur se verra réclamer une direction pour rien |
| **m2** | 🟡 mineur | `scripts/board-views.ts:543` | `parts.length > 2` dans la lecture de `face` **n'est épinglé par rien** : je l'ai retiré, 1129/1129 verts. `face:c2:n:nimporte` serait accepté en silence | Les mêmes contrôles pour `move` et `attack` ont, eux, leur ligne dans `Docs/commandes.md` et leur test |
| **m3** | 🟡 mineur | `packages/cards/generic.test.ts:157-159` | Le commentaire dit *« two archers and **four** bodies come to 18 »* ; la somme écrite juste dessous, `3 + 3 + 2 + 2 + 2 + 3 + 3`, compte **cinq** corps | Un commentaire faux dans le test qui sert de preuve au barème des 18 cristaux |
| **m4** | 🟡 mineur | `packages/cards/generic.test.ts:117-120` | Le commentaire promet *« a card added here **without its line in the document**, or renamed, turns this red »*. Le test **ne lit jamais le document** : il compare le JSON à une liste recopiée à la main. Une carte retirée de `Docs/cartes-communes.md` ne fait rien rougir | La story demandait *« un test doit épingler la correspondance »*. La moitié document → données est ouverte, et `scripts/documented-errors.test.ts` montre que lire un `.md` est faisable dans ce dépôt |
| **m5** | 🟡 mineur | `Docs/commandes.md:224` | *« pour chacune des **six** erreurs sur lesquelles le moteur s'arrête »* — je n'obtiens six par aucun compte : sept phrases devancées, huit atteintes, huit phrases en tout. Chiffre déjà faux avant le lot, et le paragraphe a été réécrit dans ce lot sans être corrigé | Une phrase de plus qui affirme davantage que la preuve |
| **m6** | 🟡 mineur | `Docs/babylon/README.md` *(+177 lignes)* | **Toujours dans l'arbre de travail, toujours non déclaré.** Le développeur avait dit à la relecture de la 3.5 que ce fichier venait d'une autre session ; il y est encore, avec son sommaire et son §9 sur les animations Blender daté du 2026-09-28 — et `parler-clair.md` gagne dans ce lot une ligne « cuire », qui ne parle que de lui. Le compte rendu de la 3.6 ne le mentionne pas | Un lot de 61 fichiers dont un n'appartient à personne. Il fera un commit `docs:` à part |
| **m7** | 🟡 mineur | `HANDOVER-STORY-3.5.md:11`, `:200` | Le remplacement de vocabulaire **réécrit des citations**. Les deux lignes citent, entre guillemets, ce que le document disait avant correction : *« `spell.ts` lève sept fois »* est devenu *« `spell.ts` casse la partie en sept endroits »*. `REVIEW-STORY-3.5.md:411`, lui, garde la formulation d'origine | Deux documents citent désormais la même phrase de deux façons. Une citation rapporte ce qui a été écrit ; la corriger efface la trace |
| **m8** | 🟡 mineur | 30 vieilles stories, comptes rendus et relectures | Le remplacement de vocabulaire *(« lever une erreur » → « casser la partie », « le filet » → « les cases fermées »)* n'a **rien à voir avec la story 3.6**. Vérifié ligne par ligne : ce sont bien des remplacements de mots, aucune gravité changée, aucun verdict adouci, aucun constat retiré — j'ai lu les ~40 lignes modifiées une par une | Ça fait un commit `docs:` à part, qui ne bumpe pas la version. Mélangé au `feat:`, il rend le lot illisible |
| **m9** | 🟡 mineur | `packages/cards/generic.test.ts:195-211` | **Réponse à la question 3 du développeur** : mesurer le Bastion depuis d2 est correct *(il ne peut être posé que dans son camp, rangées 1-2)*, et le commentaire est clair. Mais du coup **le « Contrôle 8 » du document n'est jamais mesuré** pour cette carte. Vérifié à la main : depuis d4, `cross:2` tient bien 8 cases | Une ligne de plus, sur un plateau écrit en notation plutôt que par la carte jouée, lèverait le doute pour de bon |

---

## Ce qui est bien fait

- **Les sept chiffres de mutation annoncés sont exacts, tous les sept** — 2, 1, 1, 4, 2, 1, 1. Je les ai rejoués un par un, par copie de sauvegarde, et j'obtiens exactement les mêmes. C'est la deuxième fois de suite après la 3.5, et il n'y a plus d'écart.
- **La ventilation des tests est juste, fichier par fichier**, et le « avant » annoncé *(1103)* est celui que je mesure sur une copie de `0555445`.
- **Les trois trous sont réels, et trouvés en jouant, pas en relisant.** Le troisième — le plateau écrit `cross:1:e` — était une corruption silencieuse d'un plateau que le moteur refuse ensuite de relire. Personne ne l'aurait vue sans essayer les cartes.
- **L'aveu du test qui garantissait le défaut est exact et complet**, et le test qui le remplace prouve mieux que l'ancien : vraie cible, cas refusé ajouté, et le symptôme *(la lecture du contrôle)* épinglé.
- **Les trois refus neufs sont chacun tués par mutation**, et les trois formes qui ne lisent aucune direction — croix, étoile, corps nu — sont refusées **et pas ignorées**, dans les trois chemins.
- **Le mat obtenu en tournant est prouvé des deux côtés** : `escapesOf` rend `['b2']` avant, la liste vide après, et `checkmate` au passage de main.
- **Rien des relectures 3.1 à 3.4 n'a été défait** : les sept garde-fous rejoués tuent tous.
- **Le remplacement de vocabulaire est honnête.** J'ai lu les quarante lignes modifiées des trente vieux documents : ce sont des mots, pas des jugements. Aucun constat adouci, aucune gravité changée, aucun verdict touché.
- **Les écarts déclarés sont justes.** Ne pas ajouter de réglage pour le prix du changement de direction est cohérent : `attack` écrit le même `const count = 1;` à trois lignes de là, et le levier est bien `activationsPerTurn`. Retirer `needsAFacing` est le bon geste : le validateur refusait une carte devenue jouable.

---

## Ce que je recommande

1. **Jouer vraiment les trois cartes qui ne le sont pas** *(B1)* : faire marcher l'Éclaireur et lire qu'il ne tient plus rien ; frapper le Pavois trois fois et voir le troisième coup le tuer ; faire marcher le héros avec son Escorte, puis le mettre en échec et lui faire prendre la case de sa garde. Et si l'on préfère s'en tenir aux mots écrits sur l'unité, **changer les trois titres** pour qu'ils disent ce qu'ils mesurent. Vérifier ensuite par les trois mutations ci-dessus qu'ils rougissent.
2. **Retirer `needsAFacing` du glossaire** *(M1)* et **corriger « neuf phrases » en « huit »** dans `language.md:188` *(M2)* et dans l'en-tête de `problems.ts` *(M3)*.
3. **Remettre `Docs/commandes.md` à jour** : la sortie `no problem in 13 cards` et la phrase qui l'entoure *(M4)*, et une ligne `face:<case>:<direction>` dans le tableau des actions, avec « Huit actions existent » *(M5)*. Dire aussi que `playCard` ne sait pas porter de direction dans la commande.
4. **Écrire le test qui manque à `face`** *(M6)* : tourner un archer qui porte un modificateur de portée, et vérifier que le plateau imprimé garde **4** et non 6.
5. **Couper le lot en trois commits** : le `feat:` du moteur et des cartes *(qui bumpe en `0.18.0`)*, un `docs:` pour le remplacement de vocabulaire des trente vieux artefacts *(m7, m8)*, et un `docs:` pour `Docs/babylon/README.md`, qui n'appartient à personne *(m6)*.
6. Les quatre mineurs restants — `m1`, `m2`, `m3`, `m4`, `m9` — quand la main y passera.
