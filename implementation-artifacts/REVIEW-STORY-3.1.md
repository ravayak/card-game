# Review — STORY 3.1 : ce qu'une carte vise, et ce qu'elle fait

*Relu le 2026-09-24.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-09-24, **après deux passages**

**Le premier passage (❌ non conforme, 2 bloquants) :** ses 13 défauts sont traités, un par un, dans `HANDOVER-STORY-3.1.md`. Les deux bloquants étaient réels : l'inertie était **affichée** sans être implémentée, et Second souffle ne s'écrivait pas avec le vocabulaire livré. L'inertie existe maintenant *(`SideState.inert`, le refus `unitIsInert`)* ; un sort porte **une liste d'effets**, parce que c'est le modèle qui devait plier, pas la carte. `giveActivation` vise une unité et lit son nombre sur la carte, `BARS_*` a disparu au profit des mots du plateau, et `uncontrolled` ne retire du plateau que celui qui s'apprête à partir.

**Le second passage (⚠️ conforme avec réserves, aucun bloquant neuf) :** il a montré que j'avais clos trop vite — j'ai marqué ce rapport DONE alors que deux défauts ne l'étaient qu'à moitié, et surtout **je n'avais pas relu les sections d'origine du compte rendu**, qui portaient six chiffres et deux descriptions périmés. C'est une consigne explicite de `story-workflow.md`. Ses trois défauts sont traités : le compte rendu est relu ligne par ligne, `giveActivation` est éprouvé sur **deux** unités, et le second titre trompeur est renommé. Un risque qu'il a cherché sans le trouver — une partie laissée à moitié modifiée quand un effet lève au milieu — est maintenant **prouvé par un test**.

**Mesures, après les deux passages :** 881 → **890 tests**, couverture **100 %** (1412/870/230/1245), les deux `typecheck` verts, **vingt-quatre** modifications volontaires rejouées et tuées.



## Verdict : ❌ NON CONFORME

Le vocabulaire est là, les quatre commandes sont vertes, et les tests des deux fichiers neufs sont solides — j'ai rejoué trente-neuf modifications du moteur, trente-six sont attrapées par un test. Mais **deux promesses de la story ne sont pas tenues** : la créature invoquée n'est pas inerte alors que le moteur écrit « inert this turn » à l'écran, et **Second souffle**, l'un des six sorts que la story demandait de jouer d'un coup, ne s'écrit pas avec le vocabulaire livré — coupé en deux cartes dans le test, sans que l'écart soit déclaré.

## Les mesures

Prises sur `1b63312`, arbre de travail propre (`git status` vide).

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **881 tests, 0 échec, 28 fichiers** — conforme au compte rendu |
| `npm run coverage` | **100 %** — 1399/1399 instructions · 857/857 branches · 228/228 fonctions · 1235/1235 lignes — conforme au chiffre près |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run show-board play lower consecrate:white,playCard:bolt:d2 …` | sort exactement les trois lignes documentées dans `Docs/commandes.md` |
| `npx vitest run --reporter=json` sur `8830bd4` *(le commit d'avant)* | **811 tests, 26 fichiers** — donc **+70**, et la ventilation du compte rendu est juste au test près *(spell +39 · target +17 · no-class-names +6 · board-views +4 · documented-errors +2 · setup +1 · text +1)* |

**Version.** `0.10.1` → `0.11.0` dans le commit `feat(engine)`, avec `package-lock.json` dans le même lot ; les trois commits `docs:`/`chore:` qui suivent ne bumpent pas. Conforme à `version-bump.md`.

**Mutations rejouées.** Sur une copie du dépôt hors de l'arbre de travail, jamais dedans. Les onze du compte rendu, plus vingt-huit de mon cru. **36 tuées**, 1 que le programme ne peut pas distinguer *(poser `rangeBonus: 0` au lieu d'omettre la clé — la notation ignore un bonus nul, donc rien ne peut le voir)*, **2 survivantes** : constat n° 4.

Une seule différence avec le compte rendu : « les cases reçues ne sont plus revérifiées » y est annoncé à **7 tests qui tombent**, j'en mesure **8** — rejoué sous deux formes, même chiffre.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 881 / 0 échec |
| `npm run coverage` reste à 100 % | ✅ | 1399/1399 · 857/857 · 228/228 · 1235/1235 |
| Les deux `typecheck` sont verts | ✅ | 0 erreur chacun |
| **Les six sorts se jouent sans une ligne de code écrite pour eux** | ❌ | Cinq sur six. **Second souffle** est coupé en deux cartes dans le test — constat n° 2 |
| Ne pas revérifier un choix reçu fait tomber la suite | ✅ | mutation rejouée : **8 tests** tombent |
| Oublier de dépenser les cristaux fait tomber la suite | ✅ | mutation rejouée : 2 tests tombent |
| Ignorer `sight` quand il est demandé fait tomber la suite | ✅ | mutation rejouée : 2 tests tombent |
| Le glossaire connaît les quinze mots | ⚠️ | les quinze y sont ; `BARS_*`, `Bars`, `DOES`, `Aiming`, `FROM_HERO`, `OWN_HERO` — six noms exportés de plus — n'y sont pas. Constat n° 5 |
| `Docs/commandes.md` documente `play … playCard` | ✅ | la ligne du tableau, l'exemple de bout en bout, le message d'erreur, et une ligne de plus dans `documented-errors.test.ts` |
| *(table des tests)* chaque effet, dont **`summon` inerte** | ❌ | l'inertie n'existe nulle part dans le moteur — constat n° 1 |
| *(table des tests)* un choix qui dépend du précédent | ✅ | `target.test.ts:80` : la portée 1 autour de `d5` choisi, pas autour du héros en `d4` |
| *(piège)* la carte qui n'a ni unité ni sort, **interdite par le type** | ⚠️ | le type l'autorise, le moteur casse la partie à l'exécution. Écart déclaré au compte rendu, mais la story dit toujours le contraire — constat n° 10 |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/engine/src/match/spell.ts:219-225` · `match/text.ts:159` · `match/spell.test.ts:344` | **La créature invoquée n'est pas inerte.** *Inerte* veut dire : elle ne se déplace ni n'attaque le tour où elle arrive (PRD §7.1). Le moteur ne pose aucune marque sur l'unité qu'il invoque ; le mot `inert` n'existe que dans des commentaires et dans la phrase affichée. J'ai joué la partie : un `pikeman` invoqué en `c2` marche en `c3` **dans le même tour** et dépense une activation. La story range « une créature invoquée arrive inerte » dans ses décisions et « `summon` *(inerte…)* » dans ses tests ; le test porte le mot dans son titre et ne vérifie rien à ce sujet | Le moteur **affiche une phrase fausse** au joueur — « — inert this turn ». Une carte créature donne un tempo gratuit que le PRD interdit, et le compte rendu ne signale pas l'absence |
| 2 | 🔴 bloquant | `packages/engine/src/cards/effect.ts:37-46` · `match/spell.test.ts:78-83` et `:111-116` | **Une carte ne peut faire qu'une seule chose**, le type `Effect` étant un objet unique. Or `Docs/classes.md:69` imprime **Second souffle** : *« un de tes tireurs pivote et tire gratuitement — une activation offerte »*, c'est-à-dire `face` **et** `giveActivation`. Le test écrit `second-wind` avec `face` seul, et invente une seconde carte `herald-call` pour l'autre moitié. Le commentaire de la ligne 78 annonce pourtant *« turns one of your shooters, and gives an activation back »* : il décrit une carte que le fichier n'écrit pas | Le critère de fin « les six sorts d'un coup » est tenu pour cinq. Le vocabulaire ne sait pas écrire une des vingt-neuf cartes du jeu, et **rien ne le dit** : ni la story, ni la liste des écarts du compte rendu. Le prochain qui écrira les vraies cartes le découvrira en 3.6 |
| 3 | 🟠 majeur | `packages/engine/src/cards/effect.ts:27` et `:45` · `match/spell.ts:270-277` | **`giveActivation` rend l'activation au camp, pas à une unité.** La table de la story dit *« rend une activation à une unité amie »* ; l'effet livré ne porte aucun choix et ajoute 1 à `camp.activations`. Écart non déclaré. Au passage, le nombre **1** est écrit en dur dans le moteur au lieu d'être imprimé sur la carte | Le **Héraut** (`Docs/cartes-communes.md:122`, *« offre une activation à une unité amie adjacente »*) ne peut pas s'écrire : ni le voisin, ni l'unité visée. Et une carte qui voudrait en offrir deux n'a pas de mot pour le dire |
| 4 | 🟠 majeur | `packages/engine/src/cards/effect.ts:31` et `:53` | **`DOES` — les huit mots pour agir — et `BARS` ne sont tenus par aucun test.** Mesuré : réduire `DOES` de huit mots à trois fait tomber **0 test** ; même chose pour `BARS` ; la même amputation sur `MUSTS` en fait tomber 1, parce que `target.test.ts:43` l'écrit en clair. Ces deux listes ne sont employées nulle part ailleurs dans le code | La couverture reste à 100 % parce qu'un tableau n'est ni une fonction ni une branche. La liste centrale de la story — *« huit mots pour agir »* — peut perdre un mot sans que rien ne bronche. C'est la famille de défaut que la relecture de la 2.8 avait déjà relevée : du code mort qui ne fait pas baisser la mesure |
| 5 | 🟠 majeur | `packages/engine/src/cards/effect.ts:49-53` vs `board/board.ts:68-72` | **`BARS_NOBODY` / `BARS_EVERYBODY` / `BARS_ENEMIES` sont des jumeaux de `BLOCKS_NOBODY` / `BLOCKS_EVERYBODY` / `BLOCKS_ENEMIES`** — mêmes chaînes `'nobody'`, `'everybody'`, `'enemies'`. Le commentaire les justifie par *« une carte est une donnée, elle ne doit pas importer un morceau du plateau »*, mais `effect.ts:11` importe déjà `Direction` depuis `../board`. Aucun des six noms n'entre au glossaire du commit 4, alors que `BLOCKS_*` y est déjà | `language.md` pose « un concept, un mot, jamais de synonyme », et « un nouveau terme du domaine ? l'ajouter au glossaire dans le même commit ». Deux jeux de constantes pour un concept, et le glossaire ne dit pas lequel employer |
| 6 | 🟠 majeur | `packages/engine/src/cards/target.ts:149-153` | **`uncontrolled` retire toujours le héros du camp qui joue, même quand le choix ne le concerne pas.** La règle du PRD §4.2 — *« le héros ne se cache pas derrière lui-même »* — est écrite pour **ses cases de fuite à lui**. Ici elle s'applique à n'importe quel choix : une Tour de guet ou une créature posée sur une case « non contrôlée » seraient jugées sur un plateau dont le héros a été ôté. Le commentaire dit *« he is about to leave »*, ce qui n'est vrai que des deux cartes de téléportation | Aucune carte n'est fausse aujourd'hui *(seuls Clignotement et Retraite emploient le mot)*. Mais le mot est défini plus large que ce qui le justifie, et la première carte qui s'en servira pour autre chose que le héros autorisera une case qui ne l'est pas |
| 7 | 🟡 mineur | `Docs/commandes.md:912` et `:1340` | Les deux phrases disent encore que le deck du bas est *« `card-1` à `card-6` »* et listent cinq cartes factices. Depuis la 3.1 le deck commence par `bolt` et il y a six cartes. La sortie affichée trois lignes plus bas dit `lower holds pavise, bolt, …` — la prose se contredit elle-même | Le lecteur ne sait plus laquelle des deux croire |
| 8 | 🟡 mineur | `packages/engine/src/match/spell.test.ts:407` et `:313` | Deux tests s'intitulent « refuses… » alors qu'ils prouvent une **erreur qui casse la partie**, pas un refus. La story distingue les deux : *« chacun est un refus, pas une exception »* | Un titre qui annonce autre chose que ce que le test mesure |
| 9 | 🟡 mineur | `packages/engine/src/match/spell.test.ts:414`, `:437`, `:446` | Le `describe('a push that lands nowhere')` — « une poussée qui n'aboutit nulle part » — contient deux tests où la poussée aboutit très bien *(`carries diagonally from a corner`, `carries diagonally when the hero is not on the same line`)* | Même défaut que celui relevé par la relecture de la 1.11 dans `board-views.test.ts`, corrigé depuis : un test rangé sous un titre qui ne le décrit pas |
| 10 | 🟡 mineur | `implementation-artifacts/STORY-3.1-cibles-et-effets.md:148` vs `packages/engine/src/cards/card.ts:48-53` | La story dit *« la carte qui n'a ni unité ni sort : le type doit l'interdire »*. Le type l'autorise *(`unit?` et `spell?` tous deux facultatifs)* et c'est une erreur qui casse la partie à l'exécution qui l'attrape. L'écart est déclaré au compte rendu (n° 4) mais la story affirme toujours le contraire | Une promesse plus forte que la preuve, laissée dans le document qui sert de référence |
| 11 | 🟡 mineur | `implementation-artifacts/STORY-3.1-cibles-et-effets.md:180-188` | La section **« À trancher »** porte quatre questions ouvertes, dont trois que le code a tranchées : `awayFromEnemies` est gardé, le paiement prend les couleurs dont le camp a le plus **et** voyage dans l'action, l'epic a été redécoupé. Seule la décision « une créature arrive dans son camp » figure quelque part — dans le compte rendu, pas dans la story | Un lecteur de la story croit ces questions encore ouvertes |
| 12 | 🟡 mineur | `packages/engine/src/cards/target.ts:46` et `:107-108` | `FROM_HERO` est exporté, documenté, et **jamais comparé** : `originOf` ne teste que `typeof target.from !== 'number'`. Une carte qui écrirait `from: 'hero'` et une qui l'omet prennent la même branche, et aucun test n'écrit `from: 'hero'` | Une constante décorative : la renommer ou la supprimer ne casserait rien |
| 13 | 🟡 mineur | `packages/engine/src/match/spell.ts:29-49` | Deux instructions `import` de suite depuis `'../cards'` — la seconde ne ramène que `BARS_ENEMIES` et `BARS_EVERYBODY` | Coquille de relecture |

## Ce qui est bien fait

- **Les tests des deux fichiers neufs tiennent le choc.** Trente-neuf modifications du moteur rejouées *(portée ignorée, ligne de vue ignorée, couleur payée avec n'importe quoi, poussée à l'envers, numérotation figée, forteresse qui ne barre plus l'ennemi, armure perdue, paiement suggéré à l'envers, cases reçues non revérifiées, `awayFromEnemies` en « au moins un » puis en « pas plus près »…)* : trente-six attrapées, une seule que le programme ne peut pas distinguer. C'est le meilleur résultat des stories que j'ai relues.
- **Les tests sont écrits sur des valeurs en clair**, jamais sur des symboles repris au code : `expect(names(allowed)).toEqual(['c3', 'd3', 'e3', …])`, et des `Rules` volontairement différentes de celles du jeu.
- **Les chiffres du compte rendu sont exacts**, au test près, y compris la ventilation des +70 par fichier — vérifiée en remesurant le commit d'avant.
- **`scripts/show-board.ts` n'a pas bougé** : l'entrée ne contient toujours que la lecture des arguments. Le calcul est dans `board-views.ts`, mesuré.
- **L'isolation du moteur tient** : `Match.cards` est **reçue**, jamais lue d'un fichier (ADR-02), `typecheck:engine` passe, et la commande paie pour le joueur sans que le moteur décide quoi que ce soit.
- **La correction de l'ADR-05 et de l'objectif de l'epic est juste** : l'ancien modèle du mat — le moteur qui essaie les sorts de la main — est retiré des deux endroits, daté, avec la phrase remplacée citée en entier.

## Ce que je recommande

Dans cet ordre, le plus grave d'abord.

1. **Trancher l'inertie** *(constat 1)*. Soit l'unité invoquée porte une marque que le déplacement et l'attaque lisent, avec un test qui prouve qu'elle ne bouge pas le tour de son arrivée ; soit l'inertie est reportée à la story « ce qui dure » — et alors **retirer « — inert this turn » de la phrase affichée**, retirer le mot du titre du test, et l'écrire dans la story et le compte rendu. Ce qu'on ne peut pas garder, c'est le moteur qui l'annonce sans le faire.
2. **Dire ce qu'on fait de Second souffle** *(constat 2)*. Soit un effet peut en enchaîner plusieurs, soit la carte est réécrite, soit elle rejoint les cartes en attente — mais l'écart s'écrit dans la story, dans le compte rendu, et le commentaire trompeur de `spell.test.ts:78` se corrige.
3. **Reprendre `giveActivation`** *(constat 3)* : nommer l'unité ou le camp, dire combien, et le consigner — ou écrire noir sur blanc que le Héraut attend une autre story.
4. **Épingler `DOES` et `BARS`** *(constat 4)* comme `MUSTS` l'est déjà : une ligne de test chacun, avec les mots en clair.
5. **Choisir entre `BARS_*` et `BLOCKS_*`** *(constat 5)*, et mettre le survivant au glossaire.
6. **Border `uncontrolled`** *(constat 6)* : soit le mot ne retire le héros que lorsque c'est lui qui part, soit le commentaire et le glossaire disent que ce mot est réservé aux déplacements du héros.
7. Les mineurs 7 à 13, qui se corrigent d'un trait : deux phrases de `Docs/commandes.md`, trois titres de tests, deux paragraphes de la story, un `import` en double, une constante décorative.

---

## Deuxième passage — 2026-09-24

*Relu une seconde fois le 2026-09-24, sur l'arbre de travail (les corrections ne sont pas commitées ; dernier commit `1b63312`).*

### Verdict du deuxième passage : ⚠️ CONFORME AVEC RÉSERVES

**Les deux bloquants sont réellement traités**, et je l'ai prouvé en exécutant, pas en lisant : l'inertie existe et sept modifications du moteur qui l'abîment font tomber un test chacune ; Second souffle est bien **une seule carte à deux effets**, et couper la liste, l'inverser ou faire lire à chaque effet la partie d'avant font tomber un test chacune. **Onze des treize défauts sont tenus ; deux ne le sont qu'à moitié** — le n° 3 *(rien ne distingue « rendre son activation à l'unité nommée » de « libérer tout le monde »)* et le n° 8 *(un des deux titres trompeurs n'a pas été renommé)*. Aucun défaut neuf bloquant.

### Les mesures, reprises par moi

| Commande | Annoncé par le développeur | **Mesuré** | Écart |
|---|---|---|---|
| `npm test` | 889 tests, 0 échec, 28 fichiers | **889 tests, 0 échec, 28 fichiers** | aucun |
| `npm run coverage` | 100 % — 1412/870/230/1245 | **100 % — 1412/1412 · 870/870 · 230/230 · 1245/1245**, sortie 0 | aucun |
| `npm run typecheck` | 0 erreur | **0 erreur** *(sortie 0)* | aucun |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** *(sortie 0)* | aucun |
| `npm run show-board play lower consecrate:white,playCard:bolt:d2 …` | les trois lignes documentées | **`lower plays bolt` · `lower pays white` · `bolt kills orc on d2`**, l'orc a disparu de la position d'après | aucun |
| Ventilation *(`npx vitest run --reporter=json`)* | spell 45 · target 19 · no-class-names 57 · board-views 95 · documented-errors 67 · setup 32 · text 9 | **identique, fichier par fichier** | aucun |
| « 881 → 889, soit +8 » | +8 | **+8** — et les huit tests neufs sont identifiables un par un | aucun |

**Les quatre commandes du critère de fin sont vertes, et les chiffres annoncés sont exacts au test près.** C'est le seul endroit du compte rendu où je n'ai rien à redire.

**Les liens `node_modules/@card/` sont intacts** — `engine -> ../../packages/engine`, `rules -> ../../packages/rules`. Je n'ai lancé **aucun** `npm install`. Les quarante-trois modifications du moteur ont été rejouées sur une copie complète du dépôt hors de l'arbre de travail *(`tar` depuis la racine, `node_modules` compris : les liens y sont relatifs, donc la copie s'exécute sur son propre code)*. `git status` du vrai dépôt est, à la fin, exactement celui du début : vingt et un fichiers modifiés, un non suivi.

### Les treize défauts, un par un

| # | Le défaut, en une ligne | État | La preuve **exécutée** |
|---|---|---|---|
| 1 🔴 | La créature invoquée n'était pas inerte | ✅ **traité** | Sept modifications rejouées, **sept tuées** : ne pas marquer l'unité · retirer le contrôle dans `move` · le retirer dans `attack` · ne jamais lever l'inertie au début du tour · marquer un mauvais identifiant · marquer le camp adverse · lire la liste du camp adverse. Chacune fait tomber `spell.test.ts` « arrives inert… ». Le test joue bien les quatre faits *(pas de marche, pas de frappe, le contrôle de `c1` tenu, la marche au tour d'après)*. `unitIsInert` est au glossaire, dans `REFUSALS` *(pinné en clair par `play.test.ts`, « eighteen reasons »)*, et sa phrase est pinnée par `text.test.ts`. La phrase affichée « — inert this turn » dit maintenant la vérité |
| 2 🔴 | Second souffle ne s'écrivait pas — `Effect` était unique | ✅ **traité** | `Spell.effects` est une liste. Trois modifications rejouées, **trois tuées** : n'appliquer que le premier effet · les appliquer à l'envers · faire lire à chaque effet la partie d'avant plutôt que celle que le précédent a laissée. `second-wind` est **une seule carte**, `effects: [face, giveActivation]`, et le test épingle l'ordre des événements en clair : `['cardPlayed','crystalsSpent','faced','activationGiven']`. J'ai vérifié à part qu'un **deuxième** effet sort bien son propre événement : une carte à deux `ground` donne `['cardPlayed','crystalsSpent','grounded','grounded']` |
| 3 🟠 | `giveActivation` rendait l'activation au camp, et le nombre 1 était en dur | ⚠️ **partiellement traité** | Traité côté code : `{ to, count }`, le Héraut s'écrit, une carte en donne deux. Trois modifications tuées *(« toujours une » · « ne libère pas l'unité » · « n'ajoute rien au camp »)*. **Mais une modification survit** : remplacer `movedThisTurn: camp.movedThisTurn.filter((id) => id !== unit.id)` par `movedThisTurn: []` ne fait tomber **aucun test** — voir constat N1 |
| 4 🟠 | `DOES` et `BARS` n'étaient tenus par aucun test | ✅ **traité** | Amputer `DOES` de cinq mots : 1 test tombe. **En changer l'ordre** : 1 test tombe. Et j'ai vérifié que ce n'est pas un cas isolé — `WHATS`, `WHOSES`, `ROLES`, `MUSTS` amputées font tomber un test chacune |
| 5 🟠 | `BARS_*` dupliquait `BLOCKS_*` | ✅ **traité** | Les six noms ont disparu de `effect.ts` **et** de `cards/index.ts`. `Ground.blocksMovement` est du type `MovementBlock` du plateau. Le glossaire ne donne plus qu'un jeu de mots |
| 6 🟠 | `uncontrolled` retirait toujours le héros | ✅ **traité** | `Aiming.leaving`, donné par `spell.ts` **seulement** quand la carte téléporte. Trois modifications tuées : lire le plateau tel quel *(2 tests)* · ne jamais dire qui part *(1)* · nommer le héros **adverse** comme partant *(1)*. Et j'ai refait la position à la main comme le compte rendu le demandait : `d4:king@lower/hero d7:archer@upper/ray:4:s` — sans personne qui part, `d3` est libre ; avec le héros de `d4` sur le départ, `d3` ne l'est plus. C'est juste |
| 7 🟡 | `Docs/commandes.md` disait encore « `card-1` à `card-6` » | ✅ **traité** | Les deux phrases corrigées, et elles disent vrai : `DEMO_DECKS[LOWER]` vaut bien `['bolt','card-2',…,'card-6']`, et la commande lancée pour de vrai affiche `deck 6` puis `lower draws bolt` |
| 8 🟡 | Deux tests intitulés « refuses… » prouvaient une erreur qui casse la partie | ❌ **partiellement traité** | Un seul des deux a été renommé. **`spell.test.ts:516` s'intitule toujours `it('refuses a card that neither prints a unit nor does anything')` et mesure un `.toThrow(...)`.** Le compte rendu écrit « Renommés » au pluriel — voir constat N2 |
| 9 🟡 | Deux poussées qui aboutissent sous « une poussée qui n'aboutit nulle part » | ✅ **traité** | `describe('a push, and what stops it')` — le titre couvre les deux |
| 10 🟡 | La story disait que le type interdit une carte sans unité ni sort | ✅ **traité** | La section « Le piège de cette story » porte la correction, datée, avec la raison |
| 11 🟡 | « À trancher » gardait quatre questions dont trois tranchées | ✅ **traité** | Remplacée par « Ce qui est tranché », trois dates, décision par décision |
| 12 🟡 | `FROM_HERO` exporté, documenté, jamais comparé | ✅ **traité**, avec une réserve | La comparaison est écrite et un test écrit `from: 'hero'` : prendre `'hero'` pour un numéro de choix fait tomber ce test. **Réserve :** revenir à l'ancienne écriture `typeof target.from !== 'number'` ne fait tomber personne — c'est une modification que le programme ne peut pas distinguer *(`'hero'` est la seule valeur non numérique du type)*, donc ce n'est pas un défaut, mais la comparaison neuve ne protège de rien par elle-même. Ce qui protège, c'est le test |
| 13 🟡 | Deux `import` de suite depuis `'../cards'` | ✅ **traité** | Un seul, trié |

**Onze traités, deux à moitié.** Aucun défaut écarté en silence.

### Les modifications du moteur rejouées

**Quarante-trois modifications**, sur la copie hors dépôt, une à la fois, le fichier remis à l'identique après chacune *(et la suite revérifiée verte à la fin)*. **Quarante tuées, une que le programme ne peut pas distinguer, deux survivantes.**

Les vingt-deux du compte rendu : rejouées, **toutes tuées**, avec deux chiffres différents des siens — « `uncontrolled` ignore qui part » fait tomber **2** tests et non 1, et « les cases reçues ne sont plus revérifiées » en fait tomber **9** *(le compte rendu dit 7, le premier passage en mesurait 8 : les corrections ont ajouté deux tests qui passent par là, et la ligne n'a pas été remesurée)*.

Vingt et une de mon cru, sur le code neuf et sur les règles des Epics 1 et 2 : ordre des effets, effet lisant la mauvaise partie, camp adverse marqué inerte, liste inerte lue du mauvais camp, événement `activationGiven` nommant la mauvaise unité, ordre de `cardPlayed`/`crystalsSpent` *(11 tests tombent)*, les cinq listes `as const`, et les onze du premier lot *(portée, ligne de vue, couleur payée, carte qui ne quitte pas la main, `awayFromEnemies`, `homeZone`, créature hors de son camp, nombre de cases, événement `summoned`…)* — **toutes tuées, et plusieurs tuent plus de tests qu'au premier passage.**

**Les deux survivantes sont les constats N1 et N3 ci-dessous.**

### Les défauts neufs

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| N1 | 🟠 majeur | `packages/engine/src/match/spell.ts:301` · `spell.test.ts:369-377` | **Rien ne prouve que `giveActivation` ne libère que l'unité nommée.** Remplacer `movedThisTurn: camp.movedThisTurn.filter((id) => id !== unit.id)` par `movedThisTurn: []` — « toutes les unités qui ont marché peuvent remarcher » — **ne fait tomber aucun test** : le seul test qui regarde ce champ n'a qu'une unité dans la liste. C'est précisément la moitié de la correction du défaut 3 qui n'est pas éprouvée | Un Héraut qui offre une activation à un garde rendrait son pas à **toute l'armée**, et la suite resterait verte. Le correctif se prouve en une ligne : faire marcher deux unités, en libérer une, et vérifier que l'autre est toujours dans `movedThisTurn` |
| N2 | 🟠 majeur | `implementation-artifacts/HANDOVER-STORY-3.1.md:16`, `:17`, `:19`, `:21`, `:28`, `:34`, et le tableau des mutations | **Les sections d'origine du compte rendu n'ont pas été relues, alors que `story-workflow.md` l'impose en toutes lettres** *(« relire ses sections d'origine : celles écrites avant les corrections mentent souvent… Les corriger ou les dater »)*. Six affirmations sont fausses depuis les corrections : `target.test.ts` « **17 tests** » *(j'en mesure **19**)* · `spell.test.ts` « **39 tests** » *(**45**)* · `Spell` « *(les choix, puis **l'effet**)* » *(c'est une liste depuis le défaut 2)* · `uncontrolled` « se lit sur un plateau **sans le héros du camp** » *(c'était le défaut 6, corrigé : il ne le retire que si quelqu'un part)* · `play.test.ts` « **dix-sept** refus » *(dix-huit)* · la story « 🔨 EN COURS » *(elle est ✅ DONE)*. Et la ligne « les cases reçues ne sont plus revérifiées → **7** » n'a pas été remesurée *(**9**)* | Le document que le prochain relecteur confrontera au code décrit, pour deux de ses lignes, **le défaut plutôt que le correctif**. Un lecteur pressé du tableau des fichiers repart avec l'ancien modèle en tête |
| N3 | 🟡 mineur | `packages/engine/src/match/spell.test.ts:473` | **Le motif du refus n'est pas épinglé du côté de l'attaque.** Le test vérifie `types(…) === ['refused']` sans regarder pourquoi : remplacer `return UNIT_IS_INERT` par `return NOT_YOUR_UNIT` dans `attack` **ne fait tomber aucun test**. Du côté du déplacement, la même modification tombe, parce que le test y compare l'événement entier | Le joueur pourrait lire « cette unité n'est pas à toi » à la place de « elle vient d'arriver » sans que rien ne bronche. Une ligne suffit : comparer l'événement entier, comme le fait la moitié « marche » du même test |
| N4 | 🟡 mineur | `packages/engine/src/match/text.ts:170` · `event.ts:239` | **La phrase affichée dit « an activation » quoi que la carte imprime.** Mesuré en appelant le rendu : une carte qui en offre **deux** donne `lower offers guard an activation — 5 left`. L'événement `activationGiven` ne porte pas `count` non plus, seulement `left` : l'écran ne peut pas dire mieux | C'est exactement le cas que la correction du défaut 3 vient d'ouvrir — « autant que la carte en imprime » — et c'est le seul endroit où le joueur le lirait |
| N5 | 🟡 mineur | `packages/engine/src/match/spell.ts:99-104` | **Un effet qui nomme ce qu'un effet précédent a détruit casse la partie, et rien ne le teste.** Vérifié en le jouant : une carte `effects: [kill 0, face 0]` sort `Error: nothing stands on f4 any more` **hors de `play`**. **Bonne nouvelle, mesurée aussi : la partie qu'on a passée en entrée n'est pas touchée** — main, cristaux et position identiques après l'erreur, l'immuabilité du moteur tient. Il n'y a donc pas de partie à moitié modifiée ; il n'y a pas non plus de test qui le dise | Le risque neuf de la liste d'effets ne se matérialise pas, mais personne ne le saura si quelqu'un rend un jour `apply` mutant. Un test d'une ligne le figerait |
| N6 | 🟡 mineur | `implementation-artifacts/STORY-3.1-cibles-et-effets.md:120` | La story dit encore **`Card` gagne `spell?: { choices, effect }`** — au singulier, alors que la section « Agir » de la même story annonce trois paragraphes plus haut que c'est **une liste**. La ligne 119 annonce par ailleurs une fonction `applyEffect(effect, match, side, chosen)` qui n'existe pas *(écart déclaré au compte rendu, jamais reporté dans la story)* | La story se contredit elle-même sur le point central de la correction |
| N7 | 🟡 mineur | `.claude/rules/language.md:134` et `:203` | **Deux lignes du glossaire donnent le même mot anglais `inert`** : l'une *(« ne bouge ni n'attaque, mais contrôle toujours »)* laisse croire à une propriété de l'unité, l'autre à `SideState.inert`. Il n'existe **aucune** propriété `inert` sur une unité dans le code | `language.md` pose « un concept, un mot ». Ici un mot porte deux entrées, dont une qui décrit quelque chose qui n'existe pas |
| N8 | 🟡 mineur | `package.json` *(0.11.0, non modifié)* | **Le bump reste à faire.** Les corrections font entrer une règle du jeu **visible en partie** — une créature invoquée ne joue plus le tour de son arrivée — donc `version-bump.md` en demande un au moment du commit. À trancher aussi : `Spell.effect` → `Spell.effects`, `SideState` qui gagne un champ **obligatoire**, et `activationGiven` qui gagne `id` sont trois ruptures pour qui consomme le paquet — c'est-à-dire un `feat!:` plutôt qu'un `feat:`. Rien n'est commité : **ce n'est pas encore une infraction**, c'est une décision due avant le commit | Commiter tel quel laisserait `0.11.0` désigner deux comportements différents du jeu |
| N9 | 🟡 mineur | `packages/engine/src/match/turn.test.ts:69` et `:76` | `movedThisTurn: [], inert: []` sur une seule ligne, là où tout le reste du fichier met une propriété par ligne | Coquille de relecture |

**Et une remarque de procédure, qui n'est pas un constat de code :** `REVIEW-STORY-3.1.md` a été marqué ✅ **DONE** — « tous les défauts traités » — alors que le défaut 8 ne l'est qu'à moitié et que le 3 laisse une modification survivante. `story-workflow.md` dit que cette clôture « constate un fait vérifiable : plus aucun défaut ouvert ». Le fait n'était pas vérifié. **Je ne touche pas à cette ligne** : c'est à l'utilisateur de trancher au vu de ce qui précède.

### Ce que le développeur affirme, et ce que je constate

| Son affirmation | Ce que je mesure |
|---|---|
| « Les 13 défauts sont traités » | **11 sur 13.** Le 8 est à moitié fait *(un titre sur deux)*, le 3 laisse une modification survivante |
| « L'inertie existe : `SideState.inert`, le refus `unitIsInert`, et un test qui joue les quatre faits » | **Exact**, et solide : sept modifications distinctes le prouvent |
| « Un sort porte une liste d'effets. Second souffle est une seule carte, et le test vérifie les deux moitiés » | **Exact**, ordre des effets et ordre des événements compris |
| « Trois mutations ont d'abord survécu… les trois tests sont écrits, les trois mutations tombent » | **Exact, vérifié une par une** : « seul le premier effet », « `giveActivation` en donne toujours une », « une carte qui téléporte ne dit pas qui part » — chacune fait bien tomber un test |
| « 889 tests, 0 échec · couverture 100 % (1412/870/230/1245) · les deux typecheck verts » | **Exact au chiffre près** |
| « 22 mutations rejouées, 22 tuées » | **Vrai** — mais deux de ses chiffres sont périmés *(1 au lieu de 2, 7 au lieu de 9)*, et ses vingt-deux ne couvraient pas les deux trous que je trouve |
| « Renommés : "throws on…" » *(au pluriel)* | **Faux** : un seul des deux titres l'a été |
| « Les liens de `node_modules/@card/` pointaient vers la copie du relecteur » | **Plausible et sans conséquence aujourd'hui** : ils sont corrects, et je n'ai lancé aucun `npm install` |
| « Rien n'est commité, le commit `0f8e76d` porte la version d'avant » | **Exact.** `git status` montre les 21 fichiers, `package.json` n'y est pas — d'où le constat N8 |

### Ce qui est bien fait

- **Les deux bloquants ont été pris par le bon bout.** Le modèle a plié pour la carte, pas l'inverse : `Spell.effects` est une liste parce que Second souffle fait deux choses, et non parce que le test était plus commode à écrire.
- **Les tests neufs sont écrits sur des valeurs en clair** : la liste des huit mots mot à mot, `['cardPlayed','crystalsSpent','faced','activationGiven']`, `inert` comparé à `['pikeman-1']`, l'événement de refus comparé en entier.
- **Le test de l'inertie va jusqu'au bout de la règle du PRD** : pas de marche, pas de frappe, **et le contrôle tenu quand même** — c'est la moitié qu'on oublie toujours.
- **Le test « chacun des huit mots est employé par une carte »** interdit le vocabulaire décoratif. C'est mieux que ce que le défaut 4 demandait.
- **Les listes `as const` sont toutes épinglées**, pas seulement celle qu'on avait signalée.
- **La couverture ne bouge pas d'un point** et les quatre commandes sont vertes, sans exclusion nouvelle.

### Ce que je recommande

1. **Épingler « seulement l'unité nommée »** *(N1)* : faire marcher deux unités, en libérer une par `giveActivation`, vérifier que l'autre est toujours dans `movedThisTurn`. Puis rejouer `movedThisTurn: []` et montrer qu'elle tombe.
2. **Relire les six lignes périmées du compte rendu** *(N2)* — 17 → 19, 39 → 45, « l'effet » → « les effets », la phrase sur `uncontrolled`, « dix-sept refus » → dix-huit, « 🔨 EN COURS » → DONE — et remesurer la ligne « les cases reçues ne sont plus revérifiées » *(9)*.
3. **Finir le défaut 8** : renommer `spell.test.ts:516` en « throws on… », ou le déplacer dans le bloc « the engine throws, it does not refuse ».
4. **Comparer l'événement entier** dans la moitié « attaque » du test d'inertie *(N3)*, comme la moitié « marche » le fait déjà.
5. **Décider du bump avant de commiter** *(N8)* : au minimum une nouvelle règle visible ; à discuter, le `!` pour `Spell.effects`, `SideState.inert` et `activationGiven.id`.
6. Les finitions : `count` dans la phrase et dans l'événement `activationGiven` *(N4)*, un test sur l'effet qui nomme un mort *(N5)*, la ligne 120 de la story *(N6)*, la ligne 134 du glossaire *(N7)*, la mise en forme de `turn.test.ts` *(N9)*.
