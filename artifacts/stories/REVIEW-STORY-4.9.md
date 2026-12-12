# Review — STORY 4.9 : La forteresse, agir de loin c'est s'exposer

*Relu le 2026-12-12. **Passe 10, et dernière.** La passe 1 avait trouvé 14 défauts, la passe 2 trois de plus (15-17), la passe 3 sept de plus (18-24) et s'était arrêtée sur le **majeur 22** — l'exposition n'atteignait ni l'échec, ni le mat, ni la sanction, donc un héros exposé restait immatable. La passe 4 a rendu six mineurs (25-30) ; la passe 5, quatre mineurs (31-34) ; la passe 6, deux majeurs et deux mineurs (35-38) ; la passe 7, deux majeurs et quatre mineurs (39-44) ; la passe 8, sept mineurs (45-51) ; la passe 9, trois mineurs (52-54). **Les trente constats des passes 4 à 9 étaient tous de la prose : pas une ligne de règle n'a changé depuis la passe 5.** Cette passe juge les trois constats de la passe 9, rejoue **les douze brisures avec le tableau sans numéros**, refait le balayage sur les deux vocabulaires et dans les endroits qu'on ne relit pas, rejoue le déroulé en trois temps, et reprend les six mesures.*

> ⚠️ **La boucle ne s'arrête pas à cinq passes.** Tranché par l'utilisateur le 2026-12-12 : *« s'il reste des défauts tu continues jusqu'à ce qu'il n'y en ai plus »*. Je n'ai donc pas compté les passes : je relis, et je clos quand tout est mérité. **Ce jour est venu.**

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-12, vérifiés à la passe 10

**Ce qui a changé depuis la passe 9** : le docblock du `describe('a fortress')` de `match/activation.test.ts` porte sa réserve et renvoie à `match/shelter.test.ts` *(52)* ; **le tableau des brisures ne porte plus un seul numéro de ligne** — chaque brisure nomme le fichier, la fonction et le texte remplacé *(53)* ; les deux phrases de `board/board.test.ts` et de `Docs/cartes-communes.md` sont récrites *(54)*.

**Les mesures, avant et après** : identiques, et c'est attendu — aucune ligne de code n'a bougé depuis la passe 7. **2922 tests · 89 fichiers · 0 rouge** · couverture **100 %** (4700 / 3302 / 863 / 3972) · typecheck **0** · typecheck:engine **0** · lint **0** · `db:test` **120, PASS**. Et **les douze brisures rendent les douze chiffres annoncés, à l'unité, retrouvées cette fois par le texte et non par un numéro.**

## Verdict : ✅ CONFORME

**Les trois constats de la passe 9 sont traités, et les trois sont mérités** — le 53 par la voie radicale que je recommandais, qui est la bonne : j'ai retrouvé les douze brisures en cherchant le texte de la troisième colonne, sans ouvrir une seule fois un numéro de ligne, et les douze chiffres se reproduisent. **Et mon balayage, refait sur les deux vocabulaires dans les en-têtes, les titres de `describe`, les docblocks de test et les tables recopiées, ne trouve plus une seule phrase qui dise une règle fausse** — quatre endroits examinés et écartés avec leur raison, plus bas.

## Les mesures

Toutes relancées moi-même, base locale démarrée *(CLI 3.6.0, API sur 54421, base sur 54422)*, **prises en dernier**, après ma dernière brisure et sa restauration.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2922 tests · 89 fichiers · 0 rouge** |
| `npm run coverage` | **100 %** — **4700** instructions · **3302** branches · **863** fonctions · **3972** lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run db:test` | **120 tests, Result: PASS** |
| parties laissées en base par ma relecture | **0** *(`select count(*) from public.match where scope='local' and not shipped` → `0`, relancé en dernier)* |

Comptés avec vitest et son rapport JSON, jamais avec `grep` : `numTotalTests: 2922`, `success: true`, `numFailedTests: 0`, et `assertionResults` recompté par fichier donne le même **2922** sur **89** fichiers. `packages/engine/src/match/shelter.test.ts` porte **31** tests, `packages/card-text/src/text.test.ts` **71** — les deux chiffres de la passe 9, inchangés.

⚠️ **Restauration vérifiée.** `git diff --shortstat`, en isolant `.claude/settings.json` **et `supabase/config.toml`**, rend **56 fichiers, 1126 insertions, 181 suppressions** — l'état de départ au chiffre près —, et chacun des **six** fichiers que j'ai cassés a été comparé par `cmp` à la copie prise avant la première brisure : **aucune différence**. Le fichier jetable écrit à la racine pour rejouer le déroulé *(`r10.tmp.ts`)* a été supprimé ; `git status` ne montre que les trois fichiers non suivis attendus.

## Le tableau des brisures sans numéros — **mon jugement, et c'est le point de cette passe**

Ce tableau est mon propre instrument de vérification depuis dix passes, et le constat 53 portait sur sa **forme**. Le développeur a pris la voie radicale : **plus un seul numéro de ligne**. Chaque ligne nomme le fichier, la fonction, et le texte qu'on remplace.

**Je l'ai employé tel quel, et il marche.** J'ai écrit un script qui, pour chacune des douze, **cherche le texte de la troisième colonne dans le fichier de la deuxième**, vérifie qu'il n'y est **qu'une fois**, le remplace, lance vitest sur `packages/engine packages/cards packages/simulation`, compte les rouges et restaure. Le script **a refusé de passer** si le compte d'occurrences n'avait pas valu exactement 1 : c'est ce qui rend la brisure non ambiguë, et il n'a jamais refusé.

| # | La règle cassée | Le fichier | Annoncé | Mesuré | Le rouge qui la nomme |
|---|---|---|---|---|---|
| 1 | un terrain qui élève ne retire plus les voisines | `board/control.ts` | 24 | **24** ✅ | *« leaves it holding nothing at all »*, *« controls four from a hill — one square further, and nothing at its feet »* et 22 autres |
| 2 | l'exposition ne lève plus l'abri | `board/board.ts` | 5 | **5** ✅ | *« lets the arrow in, where the cover used to stop it »* |
| 3 | l'échec ne voit plus l'exposition | `board/board.ts` | 3 | **3** ✅ | les trois de *« a hero who acts from his fortress can be checked »* |
| 4 | une voisine menace de nouveau l'abri | `board/check.ts` | 1 | **1** ✅ | *« while a halberdier against the wall threatens him with nothing, exposed or not »* |
| 5 | l'exposition n'est plus écrite après un tir | `match/activation.ts` | 12 | **12** ✅ | dont *« leaves the shooter exposed until the answering turn is over »* |
| 6 | un coup n'atteint plus l'exposé | `match/activation.ts` | 3 | **3** ✅ | *« lets a blow from afar through once it has fired »* |
| 7 | la portée d'un terrain redevient pour tout le monde | `board/control.ts` | 5 | **5** ✅ | *« and gives it to nobody who only strikes at arm's length »*, *« a hill under a melee unit leaves it holding nothing at all »* |
| 8 | jouer une carte n'expose plus | `match/spell.ts` | 2 | **2** ✅ | *« when the card names a square other than its own »* |
| 9 | un héros jugé sur sa portée imprimée | `board/control.ts` | 1 | **1** ✅ | *« so the Priest, who casts at one square, holds the ring two squares out »* |
| 10 | un sort n'atteint plus l'exposé | `cards/target.ts` | 1 | **1** ✅ | *« kills the archer that fired from its fortress »* |
| 11 | une carte qui ne vise que soi expose aussi | `match/spell.ts` | 1 | **1** ✅ | *« posting a watch on his own square leaves the hero sheltered »* |
| 12 | un pouvoir n'expose plus | `match/spell.ts` | 1 | **1** ✅ | *« when the power names a square beside it »* |

**Les douze chiffres se reproduisent à l'unité pour la sixième passe de suite**, et chaque rouge porte le nom de la règle cassée — relus un par un dans la sortie, pas comptés.

**Ce que la forme neuve rapporte, et pourquoi je la juge meilleure que des numéros justes** : un nom de fonction et un bout de code **sont** ce que le script remplace. Un numéro de ligne était une traduction de ce texte, refaite à la main à chaque passe, et périmée cinq fois *(constats 14, 19, 26, 49, 53)* — **toujours par les corrections de la passe en cours**, donc toujours après la remesure. La forme neuve n'a pas ce défaut : elle ne peut se périmer que si la ligne elle-même change, et alors la brisure n'existe plus.

⚠️ **Une seule précision, et je ne la compte pas comme un défaut.** La ligne 9 écrit le texte `if (unit.hero !== true)`, qui apparaît **deux fois** dans `board/control.ts` — à `shootsOrCasts()` et plus bas. La cellule nomme la fonction, donc la brisure est trouvable sans hésiter, et j'ai dû allonger le texte jusqu'à `if (unit.hero !== true) return printed >= SHOOTING_RANGE;` pour que mon script l'accepte. **Les onze autres textes sont uniques dans leur fichier**, et la 5 va plus loin que nécessaire en nommant ce qui la suit. C'est une remarque sur un outil, pas sur le jeu.

## Les trois constats de la passe 9, un par un

| # | Son sort | Ce que j'ai vérifié |
|---|---|---|
| **52** | ✅ **traité, et mérité** | `packages/engine/src/match/activation.test.ts:552-563` : le docblock garde sa phrase de 2026-10-08 avec sa date, puis dit en toutes lettres *« **Total for whoever keeps quiet there, and that is the whole of story 4.9.** Shooting or casting from the shelter writes `exposed` […] and then a shot or a spell reaches it and it is checked on its square — the PRD had to qualify this very sentence. **A blow from an adjoining square never gets in**, exposed or not, which is what the blocks below test. The exposed side of the rule is `match/shelter.test.ts`. »* **Les trois choses que je demandais y sont** : la réserve, ce que les quatre blocs du dessous tiennent vraiment, et le renvoi. Et les quatre tests du bloc sont justes : ils ne jouent qu'une pièce voisine — relus un par un |
| **53** | ✅ **traité par la voie radicale, et c'est la bonne** | Voir ma section ci-dessus. **Plus un numéro dans le tableau**, et les douze brisures se retrouvent par le texte. L'avertissement qui coiffe le tableau écrit la leçon pour le suivant, avec les cinq récidives nommées |
| **54** | ✅ **traité aux deux endroits** | `board/board.test.ts:825-827` : *« What it costs to leave, and what it gives — **to a shooter or a caster**, a terrain that lifts also **taking its occupant's neighbours away** (4.9). It is the same **data** either way, which is all these two assertions read. »* — la jumelle exacte de ce que le constat 46 avait fait récrire 456 lignes plus haut, et le commentaire nomme la donnée. Et `Docs/cartes-communes.md:196` écrit maintenant *« **donner** quelque chose à son occupant *(de la portée : à qui tire ou lance des sorts seulement, et contre ses cases voisines — 4.9)* »* |

**Les 51 constats des passes 1 à 8 restent traités** — repris par échantillon et par brisure : les douze brisures rougissent nommément ; `board/control.ts:10-12` porte l'en-tête récrit *(45)* ; `board/board.test.ts:39-61` la table courte avec ses deux paragraphes de réserve et la ligne sur les deux autres copies *(46)* ; `.claude/rules/language.md:166` le titre d'entrée récrit et `:159` l'entrée **montagne** *(47, 48)* ; `match/activation.ts:408-419` le commentaire **sans numéro de ligne** et sa leçon *(49)* ; `Docs/interface.md` la réserve dans le bon sens *(50)* ; `Docs/PRD.md` §3.1 ses cinq décisions et son paragraphe `ACTÉ` *(6, 35, 40)* ; `spell.test.ts:811-822` et `end-of-turn.test.ts:224` leurs réserves *(36, 37)* ; `cards/target.ts:316-330` la sienne. Le n° **9** *(`SHOOTING_RANGE = 2`, un nombre de règle de jeu dans le moteur)* reste **écarté**, avec sa raison écrite et l'aveu de ce qui n'a pas été essayé : la story 4.10 le remplace par `kinds`, et je le laisse écarté — **c'est le seul défaut de cette story qui survit à sa clôture, et il est écrit.**

## Ce que j'ai joué moi-même — le déroulé en trois temps

C'est la formule que l'utilisateur a **refusée** sous sa forme courte *(« Comment c'est fatal sur le champ ? dès que le héros se découvre il meurt aussitôt ? »)*. Rejoué sur le moteur avec un fichier jetable, un héros **Chasseur** abrité en `d4` *(`blocks-sight+protects`)*, un piquier ennemi en `d8`, un arc ennemi en `h4` :

| Le temps | Ce que le moteur rend |
|---|---|
| **0.** il se tait | `exposed: false` · `check: false` · `toPlay: lower` · `over: none` |
| **1.** il tire sur `d8` | `killed`, `held`, `activationsSpent` — le `held` étant `{"change":{"does":"exposed"},"until":2}` — **le héros est debout**, `exposed: true`, `check: true`, **`toPlay: lower`, c'est toujours son tour**, `over: none` |
| **2.** il finit son tour | `turnEnded`, `heroDied`, `matchOver{"winner":"upper","because":"heroDied"}` |

**La formule refusée est donc fausse, et le déroulé écrit dans la story, dans le compte rendu et dans `Docs/PRD.md` est vrai.** Et le mot *« fatal »* ne paraît nulle part dans le dépôt à propos de cette règle : la seule occurrence est une ligne de `Docs/recap-projet-jeu-cartes.md` sur l'art 3D.

**Et l'arithmétique de la durée tient aussi, mesurée sur le code** : la story annonce `turns: 2`, le moteur écrit `handOversTaken(match) + ANSWERING_TURN` avec `ANSWERING_TURN = 1`, et un `hold { turns }` de carte calcule `handOversTaken + turns - ONE_HAND_OVER`. Les deux donnent le même nombre : **la story et le code disent la même date**.

## Le balayage, refait par moi — **et il ne reste rien**

Cherché dans `packages/`, `apps/`, `scripts/`, `Docs/`, `.claude/` et `artifacts/`, **en lisant les en-têtes de fichier, les titres de section, les titres d'entrée de glossaire, les tables recopiées dans un commentaire, les docblocks de fichiers de test et les titres de `describe`** — c'est la famille qui a sorti trois constats de suite *(46, 37, 52)* :

- **le vocabulaire de l'abri** : `abri` · `forteresse` · `fortress` · `shelter` · `protects` · `cover` · `coverMask` · `exposed` · `jamais mat` · `immatable` · `cannot be struck` · `unstrikeable` · `nothing reaches` · `no blow lands` · `never mated` · `nobody is struck` · `total shelter` · `rien n'entre` · `fatal` ;
- **le vocabulaire de ce qu'un terrain donne** : `à qui s'y tient` · `qui s'y tient` · `whoever stands on it` · `whoever stands here` · `whoever stands there` · `whoever stands in it` · `its occupant` · `son occupant` · `elevates` · `rangeBonus` · `rangeMalus` · `range-up` · `shelterRangeBonus` · `colline` · `montagne` · `hill` · `mountain` · `marais` · `marsh`.

**Ce qui est propre, et je le nomme pour qu'on puisse clore** :

- **tous les fichiers de test du moteur que la story modifie**, docblocks et titres de `describe` compris : `activation.test.ts` *(52, traité)*, `board.test.ts` *(46 et 54, traités)*, `end-of-turn.test.ts` *(37)*, `spell.test.ts` *(passe 6)*, `control.test.ts`, `setup.test.ts`, `hero-class.test.ts`, `modifier.test.ts`, `rules.test.ts`, `in-force.test.ts`, `hero-power.test.ts`, `text.test.ts`, `shelter.test.ts` *(les 31)* ;
- **les fichiers de test VOISINS que la story ne touche pas** — `mate-positions.test.ts`, `notation.test.ts`, `terrain-names.test.ts`, `no-class-names.test.ts`, `saved-match.test.ts`, `board-views.test.ts`, `verbs.test.ts`, `default.test.ts`, `generic.test.ts`, `armies-deployed.test.ts` : relus sur les deux vocabulaires, aucune phrase fausse ;
- **tout `Docs/`** : `PRD.md` *(la table des six terrains, le paragraphe `ACTÉ` sous elle, la section de l'abri total, les six décisions du §3.1, la ligne de la Tour de guet, §4.3, §5.1)*, `moteur/reference.md`, `commandes/README.md`, `cartes-communes.md`, `architecture.md`, `classes/`, `interface.md` ;
- **le moteur, fonction par fonction** : `control.ts` *(en-tête, `given`, `shootsOrCasts`, `elevates`)*, `board.ts` *(`cover()`, `sheltering()`, `coverMask`, `rangeBonus`)*, `check.ts`, `coverage.ts`, `setup.ts`, `rules.ts`, `notation.ts`, `in-force.ts`, `target.ts`, `spell.ts`, `activation.ts` ;
- **le texte que le JOUEUR lit** : les deux modèles `ground.rangeBonus` et `ground.rangeMalus`, leurs quatre phrases, les deux feuilles commitées *(`cards.fr.txt:146`, `cards.en.txt:146`)* ;
- **la légende du terminal** : ses deux branches de portée, et la ligne `protects` qui dit *« nobody is struck here **unless it has acted from here**, and nobody strikes from here »* ;
- **les treize règles attendues par la story ont chacune leur test nommé** — relues une par une dans le rapport JSON de vitest, dont *« gives every class exactly one kind, and the six are written in clear »* pour les six classes, *« places them on the one rank the rules name, counted from each camp's own end »* pour le rang 3, et *« GIVES them the range the rules say, and none at all without it (4.9) »* pour la case de portée et son absence ;
- **aucun commentaire français neuf** dans un `.ts` ou `.tsx` : les cinq lignes accentuées ajoutées sont toutes des **continuations de citations de l'utilisateur**, ce que [`commentaires-en-anglais.md`](../../.claude/rules/commentaires-en-anglais.md) autorise nommément ;
- **aucune commande ajoutée** au `package.json` ; aucun fichier de code à la racine de `src/` ; aucune dépendance entrée dans `packages/engine` *(`typecheck:engine` à 0, et son test de dépendances vert)* ; **19 listes dans `ENGINE_WORDS`**, mesurées sur le fichier, et le test qui tient §8 est vert.

### Les quatre endroits que j'ai examinés et **écartés**, avec leur raison

Je les nomme pour qu'on ne les retrouve pas comme des oublis.

| L'endroit | Pourquoi ce n'est pas un défaut |
|---|---|
| `board/board.test.ts:223` — `describe('coverMask — the ground that hides its occupant')` · et `:304`, *« a wood: … whoever stands there is sheltered »* | **Mesuré sur le code** : `exposed` n'est écrit **que** sur une pièce qui se tient sur un terrain `protects` — `attack()` et `exposedByCasting()` testent tous deux `?.protects === true`. Donc l'occupant d'une forêt ou d'une montagne n'est **jamais** exposé, et ces deux phrases restent vraies. L'en-tête de ce fichier porte en plus la réserve de la forteresse en entier, depuis le constat 46 |
| `match/setup.test.ts:480` — `it('shelters whoever stands there, and stops arrows')` | L'assertion lit la **donnée** du terrain posé *(`{blocksMovement:'nobody', blocksSight:true, moveCost:1, protects:true}`)*, et le test d'à côté, `:424`, porte la décision du 2026-12-10 avec sa citation. Même nuance que le 54, à un degré de moins : il n'y a pas de jumelle corrigée dans ce fichier |
| `match/activation.test.ts:567` · `:574` — *« refuses every blow against whoever stands in it »* | Le docblock **deux lignes au-dessus** dit exactement ce que ces quatre tests tiennent et ce qu'ils ne tiennent pas. C'est le constat 52, traité |
| `packages/simulation/src/saved-match.ts:629` — *« stops shots, and shelters whoever stands here »* | Sur la forteresse que le moteur pose, **les deux lignes de légende s'impriment ensemble**, et la seconde porte la réserve — épinglé par `saved-match.test.ts:638`. Sur un terrain `blocks-sight` sans `protects`, l'occupant ne peut pas être exposé |

## Les décisions de l'utilisateur — revérifiées une dernière fois

**Les six règles de jeu sont dans `Docs/PRD.md` §3.1, avec la citation entière, la date, et les voies écartées** : le rang 3 *(2026-12-10)*, la case de portée, la portée aux seuls tireurs et lanceurs, pas de corps à corps depuis une hauteur, *« Un tir OU un sort »* **ACTÉ le 2026-12-12**, et *« oui et rappel il peut donc être tué par un sort du héros adverse ou un coup du héros adverse »* **ACTÉ le 2026-12-12** — cette dernière avec le bloc qui dit que le corps à corps n'entre toujours pas et qu'une pièce voisine ne menace rien, citation entière à l'appui.

**La septième est dans la story**, §3 bis — le pouvoir d'une pièce expose —, avec *« ok ton explication est assez convaincante »* et sa date, et l'argument qui l'a emportée écrit en clair. **Les trois déductions du développeur** *(Mage, Chasseur, Guerrier)* restent nommées comme telles, avec la phrase par laquelle elles ont été soumises.

**Aucune phrase n'est attribuée à l'utilisateur sans l'être de façon vérifiable** : chaque citation a été relue entière, et aucune n'est coupée.

## Les écarts entre le compte rendu et ce que j'ai constaté

| Ce que le compte rendu affirme | Ce que j'ai constaté |
|---|---|
| **2922 tests, 89 fichiers** · coverage **100 %** (4700 / 3302 / 863 / 3972) · typecheck 0 · typecheck:engine 0 · lint 0 · `verify` vert | **exacts, les six** — relancés un par un, pris en dernier |
| *« il n'y a plus un seul numéro de ligne dans ce tableau »* | **vrai, les douze** |
| *« Les douze sont remesurées, elles se reproduisent toutes »* | **vrai, les douze chiffres à l'unité**, retrouvées par le texte de la troisième colonne |
| *« chaque brisure nomme la fonction et le texte qu'on remplace »* | **vrai**, et onze des douze textes sont **uniques** dans leur fichier ; le douzième est désambiguïsé par le nom de la fonction dans la même cellule |
| le constat **52** traité, avec la réserve, ce que les blocs tiennent, et le renvoi | **vrai, les trois** |
| le constat **54** traité *« aux deux endroits »* | **vrai, les deux** |
| le déroulé en trois temps | **rejoué de bout en bout** : il est vrai, et la formule refusée est fausse |
| *« tu avais raison sur `control.ts` : la vraie ligne rend bien 5 rouges »* | **vrai** — et c'est ce que mon rapport de la passe 9 disait |
| **56 fichiers / 1126 / 181** dans le lot, hors les deux étrangers | **56 / 1126 / 181**, au chiffre près |
| la ligne de statut qui dit encore *« passes 1 à 3 »* *(constat 34)* | **laissée en l'état par le développeur, comme je le lui avais écrit trois fois.** Je la corrige en clôturant : c'est à moi |

**Pas un seul écart.** C'est la dixième passe de suite où le compte rendu n'annonce aucun chiffre qu'il n'a pas.

## Ce qui est bien fait

- **Le 53 a été traité à la racine, pas à la ligne.** Je proposais deux voies — remesurer les trois numéros, ou nommer les lignes. Le développeur a pris la seconde **et l'a appliquée aux douze**, pas aux trois qui étaient périmées. C'est ce qui ferme la récidive au lieu de la reporter d'une passe, et c'est la troisième fois de cette story qu'une correction va plus loin que le constat.
- **L'avertissement qui coiffe le tableau nomme les cinq récidives et dit pourquoi la forme était le défaut**, pas la négligence. Un lecteur dans six mois saura pourquoi ce tableau n'a pas de numéros.
- **Le 52 ne supprime pas la phrase de 2026-10-08, il la date et la qualifie à l'endroit même** — et il dit **ce que les quatre tests du dessous tiennent vraiment**. C'est exactement la forme que les constats 37 et 46 avaient demandée, appliquée sans discuter dans un fichier que la story n'avait jamais ouvert.
- **Les douze brisures se reproduisent à l'unité depuis la passe 5**, et chacune fait rougir un test dont le **titre** annonce la règle cassée. C'est la meilleure preuve de cette story, et elle a tenu six passes.
- **Le compte rendu déclare de lui-même** l'élargissement de deux garde-fous, un nombre de règle de jeu qu'il n'a pas déplacé **avec ce qu'il n'a pas essayé**, la modification d'un fichier qui n'est pas à lui, et ses quatre doutes propres. C'est ce qu'un compte rendu doit faire.

## Ce que je recommande

**Rien à faire.** Les 54 constats des dix passes sont traités ou écartés avec leur raison écrite ; les sept décisions de l'utilisateur sont codées, éprouvées par brisure et retrouvables dans `Docs/PRD.md` §3.1 ou dans la story ; les six mesures sont vertes et la couverture est à 100 %. **La story est close, et les trois fichiers passent en ✅ DONE.**

### ⏳ La seule chose qui reste, et elle n'est pas du jeu — **les deux lignes de `Docs/interface.md`**

`git diff -- Docs/interface.md` ne montre que **deux lignes ajoutées**, sous le paragraphe du tirage du balayage. **Elles disent le vrai** — je l'ai mesuré à la passe 9 et je ne le rejuge pas : le filtre écarte tout `protects === true`, le refus n'écarte que `protects === true && !reaches(...)`, donc le filtre est strictement **plus** restrictif et ne peut qu'écarter en silence une cible exposée permise ; et le seul pouvoir qui balaie est celui du Guerrier, à `star 1`, donc rien ne s'en voit aujourd'hui.

**Mais le fichier appartient à une session voisine**, et le compte rendu le signale lui-même. **Garder ces deux lignes dans cette story, ou les faire reprendre là-bas, est la décision de l'utilisateur, pas la mienne** — et elle ne tient pas la clôture : le contenu est juste, et la story est complète sans elles comme avec.

### Et un défaut que je n'attribue PAS à cette story

Repris des passes 3 à 9 : **un sort qui tue un héros ne termine pas la partie.** Antérieur à la 4.9, hors de son périmètre, et à ouvrir dans une story à lui.
