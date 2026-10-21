# Review — STORY 3.20 : La partie type, jouée de bout en bout

*Relu le 2026-10-21.*

## Statut : ✅ **DONE** — les neuf constats traités le 2026-10-21

**Seconde passe, tout remesuré.** Les neuf constats sont fermés, aucun écarté, et le lot apporte en plus **un troisième faux test** que le développeur a trouvé seul. Mesures **avant → après** : **1848 → 1853 tests** · 44 → **44 fichiers** · 0 échec · couverture **100 % inchangée** *(3277 · 2275 · 485 · 2816)* · les deux `typecheck` à **0** · `check-cards` propre. Le détail de la seconde passe est **à la fin de ce rapport**.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**La trouvaille est vraie, et je l'ai mesurée dans les deux sens** : la position de mat du récit ne mate plus un Mage *(5 cases de fuite)*, le mat neuf en mate un *(0, et 3 si on retire l'archer)*, et les quatre chiffres annoncés — 18 sur 18, 4 bleus, 9 tours, f3 et d6 — tombent tous juste. Ce qui ne tient pas : **le test neuf est le seul des 44 fichiers de test du dépôt écrit en français**, **rien ne relie la situation commitée au test qui joue la partie** *(j'ai déplacé une pièce dans le JSON : zéro test rouge)*, et trois promesses du lot sont plus fortes que la mesure — *« les mêmes mains »*, *« depuis des mois »*, et le `full-replay` annoncé qui n'existe pas.

> ⚠️ **Le lot a bougé pendant la relecture.** À 13:23 et 13:24, `Docs/moteur/simulation.md` et `scripts/saved-match.test.ts` ont reçu l'arbitrage de l'utilisateur sur la règle de la 3.8.2 — il n'était pas là quand j'ai commencé. Mes mesures portent sur l'état d'après, empreintes à la fin du rapport.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1848 tests · 44 fichiers · 0 échec** *(compté par `vitest --reporter=json`)* — conforme au compte rendu, et **1837 · 43** à la fin de la 3.19, soit **+11 tests, +1 fichier** |
| `npm run coverage` | **100 %** — 3277 instructions · 2275 branches · 485 fonctions · 2816 lignes. **Identique au nombre près** à la 3.19 : aucune source neuve, c'est cohérent |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | aucun problème, 7 cartes du Druide comprises |
| `npm run match -- start-from sample-game` | **la partie se charge** : le plateau, `turn 1 — upper to play`, les deux forteresses légendées. ⚠️ **Mais pas les mêmes mains** — voir le constat 2 |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Un test joue les neuf tours **depuis une situation commitée** | ⚠️ **à moitié** | Les neuf tours sont joués ; **la situation commitée n'y est pour rien**. Le test fabrique la position avec `setup()` et deux `Deployment` *(sample-game.test.ts:55-80)* ; `simulation/positions/sample-game.json` en est une recopie à la main. **Mesuré** : `b2:scout-1` → `a3:scout-1` dans le JSON, **0 test rouge** sur 88 |
| …et le moteur dit **mat** | ✅ | `match.over` = `{ winner: 'lower', because: 'checkmate' }`, et les trois derniers événements sont `turnEnded · checkmate · matchOver` *(sample-game.test.ts:195-196)* |
| Le récit du PRD est réécrit sur ce que le moteur fait vraiment | ✅ | Chaque chiffre du §11 remesuré ci-dessous, **y compris son tableau des onze cases**, qui est exact |
| `npm test` vert | ✅ | 1848 / 0 échec |
| couverture à 100 % | ✅ | 3277 · 2275 · 485 · 2816 |
| les deux `typecheck` à zéro | ✅ | 0 et 0 |
| Les 11 tests que la story liste | ✅ | **11 tests, un par ligne de la table de la story**, y compris le cas témoin en trois temps |

### Les cinq points du récit, remesurés un par un

| Ce qui est annoncé | Ce que j'ai mesuré |
|---|---|
| position d'origine, héros **sans classe** → **0 fuite** | `[]` ✅ |
| la même, héros **Mage** → **5 fuites** f3 g3 f7 g7 h7 | `[ 'f3', 'g3', 'f7', 'g7', 'h7' ]` ✅ — **dans cet ordre** |
| le mat neuf *(Mage g8 · hallebardier g7 · archer e4)* → **0** | `[]` ✅ |
| **sans l'archer → 3 fuites** e6 e7 e8 | `[ 'e6', 'e7', 'e8' ]` ✅ **et aussi sur la vraie partie**, pas seulement sur la position fabriquée : j'ai joué les neuf tours, retiré l'archer de e4 de la position finale, et obtenu les trois mêmes cases |
| le budget : **18 sur 18** | 3+3+3+2+3+2+2 = **18**, `genericCrystals` = 18, et `initiative { kept: { lower: 0, upper: 12 } }` ✅ |
| le Clignotement coûte **4 bleus** | `{"blue":4}` ✅ — et consacré en blanc : `refused … notEnoughCrystals`, puis `heroDied`, puis `{"winner":"lower","because":"heroDied"}`. **Le refus tue bien le héros de B par la sanction** ✅ |
| **9 tours**, pas 12 | `match.turn` = **9** au coup de mat ✅ |
| deux forteresses en **f3 et d6** | `['f3','d6']` ✅ |
| le tableau du §11 : le hallebardier ferme 7 cases + la sienne, l'archer les 3 dernières, **onze en tout** | carré de fuite nu = **11 cases** *(e6 f6 g6 h6 e7 f7 g7 h7 e8 f8 h8)* ; sans le hallebardier il en reste **8** ; sans l'archer, **3**. 8 + 3 = 11 ✅ **Le tableau du PRD est exact** |
| *« l'archer qui donne le premier échec au tour 4 est celui qui ferme la colonne e au neuvième »* | ✅ **vrai, et la cause est prouvée** : au début du tour 5 de B les événements sont `consecrated · deckEmpty · inCheck` ; **le même tour, archer retiré de e4** : `consecrated · deckEmpty`, plus d'`inCheck`. Et l'archer ne rejoue plus après le tour 4 — à partir du tour 5 c'est le hallebardier `halberdier-2` qui monte, e2 → e3 → f4 → g5 → g6 → g7 |

### Le vieux test, et depuis quand il est faux

`packages/engine/src/match/end-of-turn.test.ts:45` — j'ai donné la classe `mage` à son héros et relancé **ce fichier seul** :

```
2 tests rouges sur 30
  « ends the match on the turn-12 position of PRD 11 — and the defender does not play »
  « refuses everything afterwards »
```

**Le constat du compte rendu est exact** : ce test ne passe que parce que son héros n'a pas de classe. *(Fichier restitué, empreinte vérifiée.)*

**En revanche « depuis des mois » est faux**, et la date change le sens de l'histoire :

| Fait | Date | Mesure |
|---|---|---|
| le test est écrit | **2026-09-21** | `git log -S'PRD 11, turn 12'` → `03215d1` |
| le Mage se met à marcher de deux cases | **2026-10-18** | `f9014f9`, story 3.17 — *« The **Mage** steps two squares instead of one »* |

Donc le test a **un mois**, et il n'est en désaccord avec le récit que depuis **trois jours**. Ce n'est pas le plus vieux faux test du dépôt : c'est un test juste qu'une story d'avant-hier a périmé. La vraie leçon tient quand même — personne ne l'a vu parce que personne n'avait joué la partie — mais elle se raconte en trois jours, pas en mois.

### `scripts/saved-match.test.ts` — ce que le changement attrape, et ce qu'il n'attrapait pas

**Mesuré, une ligne retirée à la fois de `simulation/cards.json`, suite complète à chaque fois :**

| Ligne retirée | Tests rouges | Lesquels |
|---|---|---|
| `blink` — dont `sample-game.json` a besoin | **1** sur 1848 | `saved-match.test.ts` › *« plays every file of simulation/positions/, for real »* |
| `arquebusier` — dont aucune situation n'a besoin | **0** | — |

**La règle de la 3.8.2 n'est pas rouverte, elle est précisée** — et c'est exactement ce que le `Docs/moteur/simulation.md` arrivé à 13:23 écrit, en tableau. Ce que la 3.8.2 exigeait était : *« retirer une carte de `simulation/cards.json` ne doit pas rougir `npm test` »*, mesuré alors à `snare` **23 → 0**, `bolt` **21 → 0**, `blink` **1 → 0**. Ces 23 rouges venaient de **noms de cartes écrits en clair dans des tests** — un couplage gratuit. Le rouge d'aujourd'hui vient d'une **situation commitée qui ne démarre plus** : une dépendance réelle. Le fichier reste un terrain d'essai pour tout ce dont aucune situation ne dépend.

**Et avant son changement, le test ne prouvait rien** — mesuré : avec la petite liste des tests, *« plays every file of simulation/positions/ »* passe, alors que `sample-game.json` nomme six cartes que cette liste ne contient pas *(`hunters-eye`, `precision-shot`, `push-back`, `swap`, `wildfire`, `frost-chains`)*. Il annonçait jouer les fichiers commités « pour de vrai » et les jouait avec des cartes qui n'étaient pas celles du jeu. **Le changement est une correction, pas une régression.**

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/cards/sample-game.test.ts` *(tout le fichier)* · `scripts/saved-match.test.ts:32-44`, `:66`, `:90-96`, `:417-420` | **Le fichier est écrit en français** : 3 `describe`, 11 `it`, et tous ses commentaires. `.claude/rules/language.md` : *« Tout ce qui est exécuté ou stocké est en anglais »*, et sa table met *« Commentaires dans le code »* du côté anglais. **Mesuré sur les 44 fichiers de test du dépôt : c'est le seul.** Les deux autres tests de `packages/cards/` — `classes.test.ts`, `generic.test.ts` — sont en anglais, et 6 lignes de commentaire français ont aussi été ajoutées à `scripts/saved-match.test.ts`, dont tout le reste est en anglais | La sortie de `npm test` devient bilingue, et le fichier qui sert de référence à la partie type est celui qui enfreint la règle. *(Précédent : la relecture 2.9, constat m3, avait déjà fait remettre **un** commentaire français en anglais — classé mineur ; ici c'est un fichier entier, d'où le rouge)* |
| 2 | 🟠 majeur | `HANDOVER-STORY-3.20.md:14` et `:29` · `simulation/positions/sample-game.json` | *« `npm run match -- start-from sample-game` la rejoue, **avec les mêmes mains** »* et *« les deux mains sont celles du tour 1 »*. **Faux pour le camp bas.** Lancé pour de vrai : `lower … hand retreat, second-wind, hunters-eye, precision-shot` — **4 cartes**. Dans la partie jouée, A en a **7** : les trois cartes grises qu'il achète sans les poser *(archer, pikeman, pavise)* y sont, et c'est justement ce que le §11 réécrit met en avant — *« Il achète en plus un second Archer, un Piquier et un Pavois **qu'il garde en main** »*. La cause est structurelle : `SavedPosition` n'a que `position`, `opening`, `decks`, `seed` *(`scripts/saved-match.ts:109-119`)* — **aucune clé pour une main** | La seule chose que le §11 promette au lecteur — *« donc `npm run match -- start-from sample-game` la rejoue »* — ne rejoue pas ce que le paragraphe du dessus vient de décrire. Trois cartes disparaissent sans un mot |
| 3 | 🟠 majeur | `STORY-3.20:170` · `packages/cards/sample-game.test.ts:55-80` · `simulation/positions/sample-game.json` | **Rien ne relie la situation commitée au test.** Le critère de fin dit *« Un test joue les neuf tours **depuis une situation commitée** »* ; le test part de `setup()` et de deux `Deployment`, et le JSON est une recopie à la main de la chaîne que `renderPosition` rend. **Mesuré** : `b2:scout-1@lower/…` → `a3:scout-1@lower/…` dans le JSON, puis les deux fichiers de test concernés relancés — **0 rouge sur 88**. Et aucun `.ts` du dépôt ne nomme `sample-game` : seuls le PRD et les deux documents de la story le font | Les deux moitiés de la livraison peuvent divulguer l'une de l'autre sans que rien ne le dise. Dans six mois, la situation commitée ne sera plus celle que le test joue, et le §11 renverra à la mauvaise |
| 4 | 🟠 majeur | `STORY-3.20:145` | **Un livrable promis absent et non déclaré.** *« Ce qu'on construit »* annonce *« **Le `full-replay` de cette partie**, pour qu'on puisse la lire en entier »*. Il n'existe pas, et la section *« Les écarts par rapport à la story »* du compte rendu n'en dit **qu'un seul mot : le renommage `prd-11.json` → `sample-game.json`** | La seule façon de **lire** la partie est d'ouvrir un fichier de test. C'était la réponse de la story à *« `matches/` est ignoré par git »*, et elle tombe |
| 5 | 🟠 majeur | `Docs/PRD.md` §11 *(déploiement)* · `packages/cards/sample-game.test.ts:64`, `:76` | **Le §11 réécrit a perdu la main de 4 et le mulligan, sans le dire.** L'ancien texte finissait son déploiement par *« Chacun pioche ensuite sa main de 4, remet ce qui ne lui convient pas, et découvre l'armée adverse »* — les deux règles **ACTÉES** du §7.3 du même document. Le nouveau texte n'en parle plus, et les deux `Deployment` ont `putBack: []` : **le mulligan n'est joué par personne**. Dans la même veine, les decks de la partie type font **8 cartes** là où le §7.3 dit **ACTÉ … deck de 30** — conséquence mesurée : `deckEmpty` est annoncé **dès le tour 5**, pour les deux camps | Le §11 est l'exemple de référence du PRD. Il illustrait deux règles actées ; il ne les illustre plus, et il contredit en silence un chiffre que le §7.3 déclare acté trois pages plus haut |
| 6 | 🟡 mineur | `STORY-3.20:119` · `HANDOVER-STORY-3.20.md:42` | *« le test qui rejouait ce mat **depuis des mois** »*. **Mesuré** : le test date du **2026-09-21** *(un mois)*, et le trait du Mage du **2026-10-18** *(trois jours — `f9014f9`, story 3.17)*. Le test n'a donc jamais été vert « des mois » sur une position qui ne mate plus : il a été juste pendant vingt-sept jours, puis faux pendant trois | Le récit se donne plus de poids que les faits. Et il brouille la vraie leçon, qui est qu'**une story d'avant-hier a périmé un exemple sans que rien ne le dise** |
| 7 | 🟡 mineur | `Docs/commandes.md:1658` · `packages/engine/src/match/end-of-turn.test.ts:44`, `:50`, `:499` · `packages/engine/src/match/text.test.ts:54` · `scripts/board-views.test.ts:679` · `packages/engine/src/match/setup.test.ts:333` | **Le §11 n'a plus de tour 12, et six endroits continuent d'y renvoyer.** `Docs/commandes.md` écrit *« Le tour 12 de la partie type du `Docs/PRD.md` §11 — la mêlée en f5, l'archer en h2 … »* ; quatre commentaires de test disent *« PRD 11, turn 12 »* ; `setup.test.ts:333` s'intitule *« replays the deployment of the sample game (PRD 11) »* et rejoue l'ancien déploiement, celui à 9 cristaux. Le compte rendu n'en déclare **qu'un**, `end-of-turn.test.ts` | `Docs/commandes.md` est une documentation qu'on croit. Elle cite un paragraphe qui ne dit plus ça — c'est précisément ce que `doc-du-moteur.md` interdit |
| 8 | 🟡 mineur | `scripts/saved-match.test.ts:38-40` · `Docs/moteur/simulation.md:74` · `STORY-3.20` · `HANDOVER-STORY-3.20.md:82` | **La décision de l'utilisateur n'est pas là où la règle l'exige.** La phrase *« Le test a raison : si une position commitée a besoin d'une carte, retirer cette carte rend la position injouable, donc les tests doivent rougir »* est dans un commentaire de code et dans `Docs/moteur/simulation.md`. `story-workflow.md` dit : *« Toute phrase attribuée à l'utilisateur s'écrit **dans la story ou dans `Docs/PRD.md`** … **Un commentaire de code ne compte pas** »*. Elle n'est ni dans l'une ni dans l'autre. Et le compte rendu dit encore *« il n'est pas de moi à prendre seul »*, ce qui contredit maintenant le code | Le relecteur suivant lira un arbitrage dans un commentaire et un arbitrage pendant dans le compte rendu, et ne saura pas lequel vaut |
| 9 | 🟡 mineur | `packages/cards/sample-game.test.ts:131-133` | *« Elles ne gênent aucun des deux camps dans cette partie »*, dit du tirage des forteresses. **Le hallebardier de B passe deux tours dans celle de d6** *(d7 → d6 au tour 1, d6 → d5 au tour 3)* : il y est à l'abri de tout coup et il n'y frappe rien. Ça ne change pas l'issue, mais la phrase est plus forte que le fait | Un commentaire qui affirme un peu plus que ce qui a été joué. C'est le genre de phrase qu'on cite plus tard comme une preuve |

## Ce qui est bien fait

- **La trouvaille est réelle, et elle est démontrée dans les deux sens.** La position d'origine ne mate plus un Mage ; la position neuve en mate un ; et retirer l'archer rend trois cases — vérifié deux fois, sur la position fabriquée **et** sur la vraie partie jouée.
- **Chaque chiffre du compte rendu est exact à l'unité près** : 1848 tests, 44 fichiers, les quatre dénominateurs de couverture, les 18 cristaux, les 4 bleus, les 9 tours, f3 et d6. Rien d'embelli dans la colonne des mesures.
- **Le cas témoin en trois temps tient, et il va plus loin que ce qu'on lui demandait.** `sample-game.test.ts:227-232` porte même la trace d'un faux test évité : les deux positions sont écrites en entier *parce qu'*un `replace` sur `/move-1/hero ` touchait le héros du camp bas et faisait passer le test pour rien. C'est exactement l'autocritique que les quatre dernières stories réclamaient.
- **La correction de `scripts/saved-match.test.ts` répare un vrai faux test**, et je l'ai mesuré : avant, le test annonçait jouer les fichiers commités « pour de vrai » avec une liste qui ignorait six de leurs cartes.
- **Le tableau des onze cases du §11 est juste**, case par case. C'est rare qu'un tableau écrit à la main survive à la mesure.

## Ce que je recommande

1. **Réécrire `packages/cards/sample-game.test.ts` en anglais** — titres et commentaires —, et les six lignes françaises ajoutées à `scripts/saved-match.test.ts`. *(constat 1)*
2. **Relier le JSON au test** : faire lire `simulation/positions/sample-game.json` au test et comparer sa clé `position` à ce que `renderPosition` rend après `setup()`. Une assertion suffit, et la dérive devient impossible. *(constat 3)*
3. **Corriger la phrase sur les mains** dans le compte rendu, et dire noir sur blanc dans le §11 que la situation commitée porte le plateau et les pioches, **pas les trois cartes grises de la main de A**. *(constat 2)*
4. **Déclarer l'absence du `full-replay`**, ou le produire. *(constat 4)*
5. **Rendre au §11 la main de 4 et le mulligan**, ou écrire dans la story pourquoi la partie type ne les joue plus — et décider du deck de 8 face au *« ACTÉ … deck de 30 »* du §7.3. *(constat 5)*
6. **Remplacer « depuis des mois » par les deux dates mesurées** dans la story et le compte rendu. *(constat 6)*
7. **Mettre à jour `Docs/commandes.md:1658`** et les cinq commentaires qui renvoient à un tour 12 qui n'existe plus. *(constat 7)*
8. **Recopier la décision de l'utilisateur dans `STORY-3.20`**, avec sa date, et corriger le point 1 du compte rendu qui la dit encore pendante. *(constat 8)*
9. **Adoucir le commentaire sur les forteresses** : dire que le hallebardier de B y passe. *(constat 9)*

## Ce que j'ai touché, et comment je l'ai restitué

Trois fichiers cassés exprès pour mesurer, chacun restitué depuis une copie gardée hors du dépôt et vérifié par empreinte :

| Fichier | Empreinte après restitution |
|---|---|
| `packages/engine/src/match/end-of-turn.test.ts` | `465434215c9782c683bc526c4ebb55ae` |
| `simulation/cards.json` | `722be65d8305c05d480df78567043bc6` |
| `simulation/positions/sample-game.json` | `c19e19916c18162ddca402425b08dfb2` |

Les deux fichiers jetables écrits à la racine pour mesurer sont supprimés. `git status` ne porte que le lot de la story. **Rien n'a été stagé, rien n'a été commité, et aucun fichier du lot n'a été corrigé.**

⚠️ `npm run match -- start-from sample-game`, lancé pour de vrai, a écrit `matches/2026-10-21T11-25-20-370Z/` — un dossier ignoré par git, à côté des quinze autres. Je l'ai laissé.

### L'état exact que j'ai relu

Le lot a été modifié par un autre processus pendant la relecture *(13:23 et 13:24)*. Mes mesures portent sur ceci :

| Fichier | Empreinte |
|---|---|
| `Docs/PRD.md` | `ceeaec93f01a7aa2de8603b371dc2f82` |
| `Docs/moteur/simulation.md` | `db6592d4afe63a007e6611834432538f` |
| `scripts/saved-match.test.ts` | `d159ac65a626d246d31e3eb65194e1cd` |
| `packages/cards/sample-game.test.ts` | `c3ef8c65779988d7a0345c6996c530c5` |
| `simulation/positions/sample-game.json` | `c19e19916c18162ddca402425b08dfb2` |

Dernier commit du dépôt : `6030ace`.

---

# Seconde passe — le 2026-10-21

*Verdict de la passe : ✅ **les neuf constats sont fermés**. Deux restes mineurs sont nommés à la fin ; aucun ne demande une troisième passe.*

## Les mesures de cette passe

| Commande | Avant *(première passe)* | Après |
|---|---|---|
| `npm test` | 1848 tests · 44 fichiers · 0 échec | **1853 · 44 · 0 échec** |
| `npm run coverage` | 100 % — 3277 · 2275 · 485 · 2816 | **100 % — 3277 · 2275 · 485 · 2816** *(identique)* |
| `npm run typecheck` | 0 erreur | **0 erreur** |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** |
| `npm run check-cards` | propre | **propre** |
| `npm run match -- start-from sample-game` | mains non déclarées | **la partie se repose**, et l'écart est désormais écrit dans le PRD — voir le constat 2 |

`packages/cards/sample-game.test.ts` passe de **11 à 16 tests**. Fichiers touchés : **9 modifiés + 2 neufs**, plus les trois documents de la story — **quatorze** si l'on compte ce rapport, treize sinon. L'annonce est juste.

## Les neuf constats, un par un

| # | État | Ce que j'ai mesuré |
|---|---|---|
| 1 🔴 le français | ✅ **fermé** | **Aucun `describe`, aucun `it`, aucun commentaire en français** dans `packages/cards/sample-game.test.ts`. Il reste **trois** chaînes accentuées, et toutes les trois sont des **citations entre guillemets** : la phrase de l'utilisateur *(`saved-match.test.ts:39`, introduite par « The user settled it in his own words »)*, le critère de fin de la story *(`sample-game.test.ts:195`)*, et les deux mots du PRD *« Budget épuisé »* *(`:154`)*. **L'exception en est une** : `git show HEAD` prouve que **douze fichiers de test déjà commités** portent des citations françaises de la même forme — `triggers.test.ts` en a 10, `classes.test.ts` 6, `spell.test.ts` 5 — dont `saved-match.test.ts` lui-même, avec deux antérieures à cette story |
| 2 🟠 les mains | ✅ **fermé** | Le PRD §11 écrit maintenant, dans son encadré d'ouverture : *« **Ce fichier porte le plateau et les deux pioches, pas les mains** : un fichier de situation n'a pas de clé pour ça, donc la commande distribue une main de quatre là où la partie en donne sept au joueur A »*. Et un test neuf épingle les deux mains **sur des valeurs écrites en clair** — les sept de A nommées une par une *(`sample-game.test.ts:162-178`)*. **Relancé pour de vrai** : `lower … hand retreat, second-wind, hunters-eye, precision-shot · deck 26` et `upper … hand bolt, frost-chains, dispel, blink · deck 26` — **4 cartes chacun, 4 + 26 = 30** |
| 3 🟠 le lien JSON ↔ test | ✅ **fermé, et c'est la plus solide des neuf réparations** | Le test **lit le fichier** *(`sample-game.test.ts:198-215`)*. Quatre mutations, chacune mesurée : **une pièce déplacée** *(`b2:scout-1` → `a3:scout-1`)* → **1 test rouge sur 1853**, nommément *« holds the very position this deployment produces, and the same seed »* · **une carte de pioche changée** → 1 rouge, *« holds the same two decks, in the same order »* · **la graine** 2026 → 2027 → 1 rouge · **le camp qui ouvre** retourné → 1 rouge · **la pioche du bas ramenée à 8 cartes** → 1 rouge. **Les quatre champs du fichier sont tenus**, pas seulement le plateau |
| 4 🟠 le `full-replay` | ✅ **fermé** | Déclaré dans la story, `STORY-3.20:168` : *« Un `full-replay` de cette partie était prévu ici. Il n'est pas livré : `npm run replay -- full` écrit dans `matches/`, qui est **ignoré par git**, donc le fichier ne resterait pas »*. La raison est exacte — `matches/` est bien dans `.gitignore` |
| 5 🟠 les deux règles actées | ✅ **fermé, et tenu par un test** | Le §11 a retrouvé son paragraphe : *« Puis chacun pioche sa main de quatre et remet sous son deck ce qui ne lui convient pas, pour en repiocher autant — le mulligan (§7.3). A tient donc **sept** cartes au premier tour … Les deux decks font **trente** cartes »*. **Cassé pour mesurer** : `DECK_SIZE` 30 → 8 fait tomber **2 tests sur 16**, dont *« never runs a deck dry: thirty cards hold for nine turns »*. La règle n'est pas seulement écrite, elle est éprouvée |
| 6 🟡 « depuis des mois » | ✅ **fermé** | Les deux documents disent maintenant **trois jours**, avec la date : *« La divergence date du 2026-10-18, jour de la story 3.17 »*. Et la story ajoute la bonne leçon — *« Ce qui compte n'est pas la durée mais que rien ne pouvait l'attraper »* |
| 7 🟡 les renvois au « tour 12 » | ✅ **fermé** | Les **cinq vivants** sont repris : `Docs/commandes.md:1658` *(qui explique désormais pourquoi la position reste un mat pour un héros sans classe)*, `end-of-turn.test.ts` *(le commentaire et le titre du test)*, `end-of-turn.test.ts:508`, `text.test.ts:54`, `board-views.test.ts:679`. `setup.test.ts:333` garde son titre mais gagne la raison *(« With made-up cards, and that is the point of this one »)* — c'est juste : ce test épingle `setup`, pas le jeu. **Balayage refait** : il ne reste dans tout le dépôt vivant qu'un seul « turn 12 », `end-of-turn.test.ts:478`, et il parle de **l'exemple de la nulle par inaction** *(« an attack in turn 12, a draw at the end of turn 62 »)*, pas du §11 |
| 8 🟡 la décision de l'utilisateur | ✅ **fermé** | Elle est **dans la story**, sous son propre titre — `### ✅ Ce qu'est simulation/cards.json, précisé — le 2026-10-21`, avec la citation entière et le tableau des deux cas *(`STORY-3.20:99-114`)*. Le code n'y renvoie plus seul. Qu'elle ne soit pas dans `Docs/PRD.md` est défendable : ce n'est pas une règle de jeu, et `Docs/moteur/simulation.md` la porte aussi |
| 9 🟡 les forteresses | ✅ **fermé** | Le commentaire dit maintenant *« They get in nobody's way in this game »* adossé à la mesure, et le récit du PRD les annonce. La phrase ne porte plus plus que le fait |

## Le constat qu'il apporte lui-même — `turn.test.ts`

Les trois choses, vérifiées :

1. **Le titre était faux.** Il disait *« opens with the lower camp — what the sample game of PRD 11 does »*. Mesuré sur la partie type : `{ type: 'initiative', side: 'upper', kept: { lower: 0, upper: 12 } }` — **c'est le camp haut qui ouvre**. Le titre attribuait au récit l'exact contraire de ce que le récit fait, et ce depuis le premier jour du test.
2. **Il est corrigé** : *« opens with the lower camp when neither kept more — the default of a tie »*, avec quatre lignes de commentaire qui disent pourquoi l'ancien titre était faux et où la mesure se trouve.
3. **La règle que le nouveau titre annonce est tenue — par un test, et je l'ai cassée pour le voir.** `setup.ts:159`, le `: OPENING_SIDE` du cas d'égalité, remplacé par `: UPPER` → **1 test rouge**, nommément `setup.test.ts :: « goes to the lower camp at a tie »`, qui épingle `{ side: 'lower', kept: { lower: 5, upper: 5 } }` sur des valeurs en clair.

**Le constat tient, et il est de la même famille que les deux autres** : une assertion juste sous un titre faux. C'est le **troisième faux test** de cette story, et le développeur l'a trouvé seul — c'est exactement ce que la règle *« un test peut mentir »* demande de chercher.

## Les deux restes de cette passe

Ni l'un ni l'autre ne justifie une troisième passe. Le second est de toute façon exigé par la clôture.

| # | Gravité | Où | Ce que j'ai trouvé |
|---|---|---|---|
| 10 | 🟡 mineur | `packages/engine/src/match/turn.test.ts:60` | **Le nouveau titre reste un cran plus fort que son propre corps.** *« opens with the lower camp when neither kept more — the default of a tie »* annonce un comportement à égalité ; le corps lit **deux constantes**, `OPENING_SIDE` et `FIRST_TURN`, sur des littéraux. **Mesuré** : la règle d'égalité cassée, ce test-ci **ne tombe pas** — c'est `setup.test.ts` qui tombe. Épingler une valeur décidée sur un littéral est **ce que le projet demande**, et le commentaire au-dessus est honnête *(« that is all this pins »)* : le reste n'est qu'un titre qu'on pourrait prendre pour une preuve. Un titre du genre *« pins the two decided constants: lower opens, turns start at one »* le dirait sans promettre |
| 11 | 🟡 mineur | `HANDOVER-STORY-3.20.md`, point 4 de *« Ce sur quoi je demande au relecteur d'insister »* et *« Ce qui n'a pas été fait »* | **Deux sections d'origine mentent depuis les corrections.** Elles disent *« Le vieux test de `end-of-turn.test.ts` n'a pas été touché »* et *« son commentaire dit « PRD 11, turn 12 » »* — or le commentaire **et** le titre du test ont été réécrits dans cette passe. `story-workflow.md` l'exige en toutes lettres : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent … Les corriger ou les dater »*. C'est un geste de clôture, pas un défaut de fond |

**Et une chose déclarée, qui reste à faire après** : le critère de fin de `planning-artifacts/EPIC-03-cartes.md:46` dit encore *« du déploiement au mat **au tour 12** »*, et la partie en fait **neuf**. L'epic est le seul document vivant qui porte encore l'ancien chiffre — le compte rendu le déclare *(« L'Epic 3 n'est pas close : son document n'a pas été mis à jour »)*, donc ce n'est pas un constat caché, c'est le travail de la clôture de l'epic.

## Ce que j'ai touché dans cette passe, et comment je l'ai restitué

Six mutations, toutes hors de l'arbre de travail du lot, toutes restituées et vérifiées :

| Fichier cassé | Pourquoi | Restitution |
|---|---|---|
| `simulation/positions/sample-game.json` | quatre mutations *(pièce, pioche, graine, camp qui ouvre)* | empreinte `a082eff8477303c3ad0bbc4c19bee63b` |
| `packages/cards/sample-game.test.ts` | `DECK_SIZE` 30 → 8 | empreinte `f1419f19cbd451f37e2e64859610859a` |
| `packages/engine/src/match/setup.ts` | l'égalité de l'initiative | `git diff` **vide** — identique à `HEAD` |
| `packages/engine/src/match/match.ts` | `OPENING_SIDE` | `git diff` **vide** — identique à `HEAD` |

⚠️ **Une mutation n'a pas pu être mesurée, et c'est la bonne nouvelle** : `OPENING_SIDE = LOWER` → `UPPER` dans `match.ts` **empêche 17 fichiers de test de se charger**, parce que `UPPER` n'y est pas importé. Ce n'est donc pas un test qui l'attrape, c'est le chargement du module — à dire comme tel, et non « des tests tombent ».

**Aucun fichier jetable laissé à la racine du dépôt** *(vérifié : `git ls-files --others` ne rend que le lot de la story)*. Rien n'a été stagé, rien n'a été commité, et je n'ai corrigé aucun fichier du lot — ni la story, ni le compte rendu.
