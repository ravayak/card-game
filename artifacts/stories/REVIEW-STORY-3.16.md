# Review — STORY 3.16 : Un terrain porte son nom

*Relu le 2026-10-12.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-10-13

**Les treize sont traités : 5 majeurs, 8 mineurs.** Le détail constat par constat est dans [HANDOVER-STORY-3.16](./HANDOVER-STORY-3.16.md), section *« Ce que la relecture a trouvé »*.

**Les deux réserves du verdict d'abord.** Le garde-fou de l'ADR-05 vit maintenant à la racine du moteur — `packages/engine/src/terrain-names.test.ts`, à côté de `dependencies.test.ts` — et compare **deux positions entières**, nommée et anonyme : le plateau en vigueur, le contrôle des deux camps, l'échec, les cases de fuite, l'acculé, et deux coups portés. **Les trois règles que tu avais cassées font maintenant échouer un test** : `board/control.ts` → 1, `match/in-force.ts` → 1, `match/activation.ts` → 8. Et le validateur, la notation et `assertRules` posent désormais **la même question** — `isTerrainName` —, donc `"dark wood"` est refusé des trois côtés au lieu de produire une position illisible.

**Deux décisions de plus, du 2026-10-12.** Le constat 3 est tranché dans le sens le plus exigeant : un événement neuf, **`noSquareToTouch`**, et **pour les trois effets d'un coup** — `summon`, `ground`, `raise` —, pour que le moteur ne réponde pas de trois façons à la même question. Le trou était hérité de la 3.11 pour les deux premiers. Et le prix de l'Incendie est tranché à 1 rouge, donc les trois prix de la story le sont. Le constat 13 tombe aussi : **les cinq attributions ont été relues une par une et confirmées**.

⚠️ **Un seul point reste ouvert, et il est signalé, pas enterré** : `raze` et `armor` portent une zone eux aussi et **restent muets** quand elle ne trouve rien. La décision nommait trois effets ; le trou est le même pour ces deux-là, et le silence de `armor` avait été décidé exprès à la 3.11. C'est à trancher.

| Mesure | Au moment de la relecture | Après les corrections |
|---|---|---|
| `npm test` | 40 fichiers, **1682** tests | **41** fichiers, **1697** tests |
| `npm run coverage` | 100 % — 3045 · 2065 · 456 · 2626 | **100 %** — 3062 · 2079 · 458 · 2637 |
| `npm run typecheck` · `:engine` | 0 · 0 | **0 · 0** |
| `npm run check-cards` | 5 fichiers, 35 cartes | **5 fichiers, 35 cartes** |
| lignes cassées exprès | 13, toutes attrapées | **22**, toutes attrapées — plus les 3 du rapport, rejouées |

## Verdict d'origine : ⚠️ CONFORME AVEC RÉSERVES

*Ce qui suit est le rapport tel qu'il a été écrit le 2026-10-12, conservé sans retouche.*

Le mécanisme est là et il est prouvé : un terrain porte un mot, le moteur ne fait que le comparer, les trois cartes se jouent pour de vrai depuis leurs fichiers, et les treize lignes cassées que le compte rendu annonce donnent bien les chiffres qu'il annonce — j'en ai rejoué quatorze. Mais le piège que la story nomme en premier n'est fermé qu'à moitié : **j'ai fait lire le nom du terrain à trois vraies règles du moteur, et aucun test ne s'en aperçoit** ; et le validateur accepte un nom de terrain que la notation ne sait pas réécrire.

## Les mesures

Toutes prises par moi, sur l'arbre de travail tel que je l'ai trouvé (`HEAD` = `5a9ae21`, rien de stagé).

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(1re fois)* | **1682 tests, 40 fichiers, tous verts** |
| `npm test` *(2e fois)* | **1682 tests, 40 fichiers, tous verts** — même chiffre |
| `npm run coverage` | **100 %** — 3045 instructions · 2065 branches · 456 fonctions · 2626 lignes |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **5 fichiers, 35 cartes, aucun problème** — generic 17, hunter 6, mage 7, priest 1, druid 4 |
| `npm run show-board` | répond — `setup`, `sight`, `names`, `coverage` essayés |
| `npm run match` | répond — `start`, `start-from`, `consecrate`, `playCard`, `endTurn`, `show board` essayés |
| `npm run replay` | répond |

**La base annoncée est juste.** J'ai sorti le commit `5a9ae21` dans une copie hors du dépôt, avec ses propres liens de dépendances pour qu'elle ne lise pas le moteur d'aujourd'hui : **1645 tests, 40 fichiers, tous verts**. Donc 1682 − 1645 = **+37**, exactement ce que le compte rendu dit.

**La ventilation par fichier est juste aussi**, mesurée avec `npx vitest run --reporter=json` et non avec `grep` :

| Fichier | Annoncé | Mesuré |
|---|---|---|
| `match/spell.test.ts` | 110 | **110** |
| `board/notation.test.ts` | 88 | **88** |
| `board/board.test.ts` | 80 | **80** |
| `cards/problems.test.ts` | 77 | **77** |
| `packages/cards/generic.test.ts` | 58 | **58** |
| `cards/target.test.ts` | 36 | **36** |
| `packages/cards/classes.test.ts` | 36 | **36** |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| **Trois cartes se jouent pour de vrai, en données** — Incendie *(mage, 1 rouge)*, Bélier *(commune, 4 gris)*, Animation *(druide, 6 blancs)* | ✅ | `packages/cards/mage.json:173`, `generic.json:258`, `druid.json:100`. Les trois prix et les trois couleurs sont ceux annoncés |
| Elles sont **lues depuis leurs fichiers** par un test, pas recopiées | ✅ | `classes.test.ts:23-26` importe `mage.json` et `druid.json` ; `generic.test.ts:21` importe `generic.json`. **Mesuré** : j'ai retiré le Bélier de `generic.json` → **7 tests échouent** |
| **Le test qui compte** : une carte nommée ne touche pas le terrain qu'elle ne nomme pas | ✅ | `classes.test.ts:521` *(l'Incendie refuse la montagne et la forteresse)*, `generic.test.ts:1133` *(le Bélier refuse le bois et le terrain anonyme)*, `spell.test.ts:1903`. **Joué à la main** : voir ci-dessous |
| Un nom se lit et se réécrit dans une position, forme canonique tenue | ✅ | `notation.test.ts:621`. `c3:name-fortress+protects a4:name-wood+blocks-sight d4:cost-2` se relit identique, le nom en premier |
| Un terrain **sans nom** n'est touché par aucune carte qui nomme | ✅ | `target.test.ts:366`, `classes.test.ts:527`, `spell.test.ts:1879` |
| Un nom que le jeu n'a jamais vu ne trouve rien | ✅ | `target.test.ts:372` — `allowed('swamp')` rend `[]` |
| **`raise` est tout ou rien sur chaque case** | ✅ | `spell.test.ts:1854` et `classes.test.ts:554`. **Mesuré** : laisser le terrain → 4 tests échouent ; ne pas poser l'arbre → 2 tests échouent |
| Les deux forteresses de l'installation portent un nom | ✅ | `setup.ts:210`, nom venu de `rules.shelterName`. Vu dans le terminal : `a3:name-fortress+blocks-sight+protects` |
| Le validateur refuse un nom sans `hasGround` | ✅ | `problems.ts:628`, testé sur un choix *(`problems.test.ts:1026`)* et sur une zone *(`:1035`)* |
| Neuf créatures d'un coup, chacune son numéro | ✅ | `spell.test.ts:1843` · joué à la main : quatre arbres `awaken-1` … `awaken-4`, tous distincts, inertes, 1 d'armure |
| `npm run coverage` à 100 %, `check-cards` propre, les deux `typecheck` à zéro | ✅ | voir le tableau des mesures |
| **« l'Animation sur une zone sans aucun bois : rien ne se lève, et c'est dit »** *(story, ligne 198)* | ❌ | **Aucun test, et rien n'est dit.** Voir constat 3 |

## Ce que j'ai joué moi-même dans le terminal

Depuis `packages/cards/`, sur une vraie partie *(copie isolée hors du dépôt, pour ne rien y écrire)*. Plateau : quatre bois autour de `c4`, une montagne en `b4`, une forteresse en `a4`, un bois lointain en `g7`.

**L'Animation** sur `c4` :

```
lower plays awaken
lower pays white, white, white, white, white, white
lower razes the ground on c3 / lower summons awaken-1 on c3 — inert this turn
lower razes the ground on c4 / lower summons awaken-2 on c4 — inert this turn
lower razes the ground on d4 / lower summons awaken-3 on d4 — inert this turn
lower razes the ground on c5 / lower summons awaken-4 on c5 — inert this turn
```

Quatre arbres, chacun `holds cross 1 · armor 1`. La montagne de `b4`, la forteresse de `a4` et le bois de `g7` sont intacts.

**Le Bélier** : refusé sur le bois `c4` *(« that is not a square the card allows »)*, refusé sur la montagne `b4`, et il détruit la forteresse `a4`. La promesse « ne touche pas a4 » du compte rendu est donc vérifiée dans les deux sens.

**L'Incendie** : refusé sur la forteresse `a4`, refusé sur la montagne `b4`, et il détruit **un** bois, `c4`. ⚠️ *Il ne détruit qu'un seul bois — c'est la décision 3 de la story (« détruit **un** bois »), et la carte n'a pas de zone. Le mot « plusieurs bois d'un coup » de la story (ligne 46) est une possibilité décrite, pas la carte livrée.*

**Un bois où quelqu'un se tient reste intact**, avec son abri : vérifié à la main sur un bois occupé par un ennemi, le terrain est toujours dans la position après l'Animation.

## Sur les deux absences que tu signalais

| Ce qui ne change pas | Mon verdict |
|---|---|
| `match/event.ts` et `match/text.ts` | ✅ **Normal.** `raise` réemploie `RAZED` puis `SUMMONED`, qui existaient tous les deux. Et leurs phrases restent justes : `text.ts:219` et `:223` donnent *« lower razes the ground on c3 »* puis *« lower summons awaken-1 on c3 — inert this turn »*. Lues à la suite, par case, elles décrivent exactement ce qui s'est passé — je les ai lues dans le terminal |
| `Docs/PRD.md` | ✅ **Normal.** Le PRD nomme déjà les cinq couleurs et le verbe du rouge *(§9, ligne 829)*, et il dit déjà *« Cinq sont nommées, et le moteur n'en connaît aucune par cœur : elle lui est donnée dans les réglages (`rules.colors`) »* *(ligne 831)*. Le PRD décide des règles, pas du contenu de `packages/rules/default.json` — il n'avait donc rien à apprendre. **La condition du 2026-10-04 est bien remplie** : l'Incendie est la première carte rouge, `mage.json:173`, `"cost": { "red": 1 }`. *(Nit pré-existant, hors story : la ligne 821 du PRD annonce « Les trois couleurs » au-dessus d'un tableau de cinq.)* |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/board/board.test.ts:782-820` | **Le garde-fou de l'ADR-05 ne couvre que le plateau, pas les règles.** J'ai cassé trois vraies règles du moteur en leur faisant lire le nom du terrain, et **aucun test n'échoue** : `board/control.ts:44` *(la portée qu'une case donne à son occupant dépend du nom)* → **0 test** · `match/in-force.ts:143` *(une forteresse n'est conquise que si elle ne s'appelle pas `fortress`)* → **0 test** · `match/activation.ts:318` *(une pièce dans une forteresse peut être frappée si le terrain s'appelle `fortress`)* → **0 test**. Le garde-fou interroge `blocksMovement`, `blocksSight`, `cover`, `sheltering`, `occupied`, `moveCost`, `rangeBonus` — et rien de `match/` | La story dit : *« Si une seule règle se met à lire `'wood'`, l'ADR-05 tombe — et c'est **un test** qui doit l'interdire, pas une intention »*. Le test existe et attrape `sightMask`, mais pas là où ça compte le plus. Et comme `shelterName: "fortress"` est désormais dans les réglages par défaut, **toutes** les parties ont des forteresses nommées : la troisième brèche changerait la règle du mat de la 3.9 en silence |
| 2 | 🟠 majeur | `packages/engine/src/cards/problems.ts:1010` · `match/rules.ts:116-169` | **Le validateur promet plus qu'il ne vérifie.** Son message dit *« the terrain it lays is given a name that is **not a word** »*, mais le test est seulement `typeof === 'string'` et non vide. Vérifié de bout en bout : une carte avec `"name": "dark wood"` passe `npm run check-cards` **sans un problème**, je l'ai jouée, et la position qu'elle produit — `d4:name-dark wood+blocks-sight` — est **refusée** par `parsePosition`, par `npm run show-board` et par `npm run match start`. Le côté lecture est strict (`UNIT_ID`, `notation.ts:576`), le côté écriture (`notation.ts:600`) accepte tout. Même trou côté réglages : `assertRules` valide `shelterRanks`, `maxRange`, `unitCap` et `drawAfterTurnsWithoutAttack`, **et pas `shelterName`** | C'est le piège « forme canonique d'une position » de la story, par l'autre bout. La ligne *« to start again from here »* que `npm run match` imprime devient incollable, et l'erreur de frappe que le mot clé `name-` était censé préserver revient par la porte des données |
| 3 | 🟠 majeur | story ligne 198 · `match/spell.ts:432-446` | **Un test que la story promet n'existe pas, et l'écart n'est pas déclaré.** La story liste *« l'Animation sur une zone sans aucun bois : rien ne se lève, **et c'est dit** »*. Mesuré pour de vrai : sur un bois isolé et occupé, l'Animation sort `cardPlayed` + `crystalsSpent` et **plus rien** — six cristaux blancs, la carte la plus chère du dépôt, et aucun événement. Le compte rendu déclare **un** test remplacé (celui déclaré impossible) et pas celui-là | L'écran n'a aucun moyen de dire au joueur que son sort n'a rien fait. Le précédent existe pourtant : `noSquareToPick`, livré à la 3.10, dit exactement *« elle a réagi et n'a rien où poser : rien ne pousse, et c'est dit »*. ⚠️ Le trou est **hérité de la 3.11** — `summon` et `ground` avec une zone vide sont muets de la même façon — donc ce qu'il faut faire est une décision, pas une correction évidente |
| 4 | 🟠 majeur | `packages/cards/generic.test.ts:1139-1144` | **Un test dont le titre promet ce qu'il ne prouve pas.** Il s'appelle *« answers the shelter the engine lays itself, named from the rules »* et n'affirme que `expect(defaultRules.shelterName).toBe('fortress')` — il lit un champ de JSON, il ne touche pas au moteur. Et `rules.shelterName` n'est nommé dans **aucun test du moteur** : son comportement n'est épinglé que par deux chaînes de référence de `scripts/board-views.test.ts`. Mesuré : ignorer `rules.shelterName` dans `setup.ts` → **2 tests échouent, les deux dans `scripts/`** | `match/setup.test.ts` ne dit nulle part que la forteresse posée à l'installation porte le nom des réglages, ni qu'elle est anonyme sans lui. C'est le défaut 10 de la relecture 3.11 qui revient : le test doit être à côté de ce qu'il teste |
| 5 | 🟠 majeur | `packages/cards/generic.json` | **Reformatage non déclaré de tout le fichier.** Les 16 cartes existantes sont réécrites de la forme compacte à la forme développée : 230 lignes de diff pour une carte de 25. Ni la story ni le compte rendu n'en parlent | Le changement est défendable — les quatre autres fichiers de cartes étaient déjà dans ce style, donc il uniformise — mais il enterre le Bélier dans une réécriture complète, et c'est exactement ce qui rend une relecture coûteuse |
| 6 | 🟡 mineur | `cards/problems.ts:620` · `match/spell.ts:606-612` | **Deux commentaires orphelins.** Les deux fonctions neuves ont été insérées **entre** un bloc de documentation et la fonction qu'il décrivait. Résultat : `/** One choice the player makes… */` coiffe maintenant `namedGroundOf`, et `/** The unit a creature card puts down… A shooter reads a direction… */` coiffe `withoutGround`, qui ne pose aucune unité et ne lit aucune direction | Un lecteur croit le commentaire |
| 7 | 🟡 mineur | `scripts/saved-match.ts:369-376` | **Le nom du terrain n'arrive jamais à l'écran du terminal.** `groundWords` imprime `blocksMovement`, `blocksSight`, `moveCost` et `rangeBonus` — pas `name` *(ni `protects`, mais celui-là est antérieur)*. Mesuré : dans une partie avec quatre bois, une montagne et une forteresse, la légende donne six lignes où rien ne distingue un bois d'un terrain anonyme, et la forteresse s'affiche *« bare ground »* | C'est la commande par laquelle on joue le jeu aujourd'hui. Pour viser un Bélier il faut aller relire la ligne *« to start again from here »*. Absent de la section « ce qui n'a pas été fait » du compte rendu |
| 8 | 🟡 mineur | `cards/target.ts:279` | **La comparaison est sensible à la casse et rien ne le prouve.** Je l'ai rendue insensible *(`.toLowerCase()` des deux côtés)* : **0 test n'échoue**. Aucun test n'emploie un nom à casse mélangée | Le comportement de `Wood` face à `wood` n'est décidé nulle part. Un nom de carte écrit avec une majuscule changerait de sens sans que rien ne le dise |
| 9 | 🟡 mineur | story ligne 63 | **L'illustration centrale de la story ne marche pas.** Elle écrit `le plateau dit a4:wood+blocks-sight`, forme nue que le moteur refuse — je l'ai essayée : *« unknown terrain word "wood" »*. Les deux lignes suivantes ont bien été corrigées en `"name"`, celle-là non | L'écart `name-wood` au lieu de `wood` est bien déclaré *(compte rendu, ligne 128)*, mais la story garde l'exemple périmé — et `parler-clair.md` interdit *« un exemple qui ne marche pas au milieu d'une explication »* |
| 10 | 🟡 mineur | story ligne 148 | La décision 2 compte `raise` comme *« un **treizième** mot dans la liste des effets »*. C'est le **quatorzième** : `DOES` en avait 13, `Docs/moteur/reference.md` §8 dit 14, et `spell.test.ts:342` dit *« are these fourteen »* | Un chiffre faux dans le document qui porte la décision |
| 11 | 🟡 mineur | `board/notation.ts:578` | `wood` est écrit en clair dans un message d'erreur du moteur : *« expected a word, as in name-wood »*. C'est le **seul endroit de tout `packages/engine`** où un nom de terrain apparaît hors d'un commentaire. Tous les autres messages du fichier emploient un trou — `<n>`, `<class>`, `<word>` — et `VOCABULARY` écrit lui-même `name-<word>` | Ce n'est pas une règle, donc l'ADR-05 tient. Mais un `grep` d'audit tombera dessus à chaque fois, et c'est précisément le `grep` que cette story rend important |
| 12 | 🟡 mineur | story 179, 196 · compte rendu 112, 121 | **Quatre lignes emploient « aller-retour »**, que `parler-clair.md` interdit et traduit par *« écrire puis relire, et vérifier qu'on retrouve la même chose »* | La règle le nomme explicitement |
| 13 | 🟡 mineur | voir la section ci-dessous | **Cinq décisions sont attribuées à l'utilisateur**, et je ne peux pas les vérifier. L'une d'elles est écrite jusque dans la source du moteur | Les stories 3.9 et 3.10 ont coûté deux et trois passes pour cette raison exacte |

## À confirmer auprès de toi — les décisions qui te sont attribuées

Je ne peux pas vérifier une conversation. Voici où chacune est écrite, pour que tu puisses dire oui ou non en un passage.

| La décision | Où elle est écrite |
|---|---|
| **`raise`, un mot neuf, plutôt qu'inverser l'ordre des deux effets** — *« B a été tranchée par l'utilisateur, sur sa propre question : et quelqu'un qui est sur un bois, comment on le gère ? »* | STORY ligne 150 · HANDOVER ligne 20 · ⚠️ **`packages/engine/src/cards/effect.ts:52-54`**, dans la source : *« settled by the user, 2026-10-12, on his own question »* · `spell.test.ts:1858` et `classes.test.ts:556` : *« The decision of the 2026-10-12 »* |
| **Le terrain porte son nom** *(plutôt que chaque carte décrive les propriétés)* | HANDOVER ligne 19, « toi, le 2026-10-11 » |
| **Trois cartes au lieu de deux, et l'Animation à 6 blancs** | STORY ligne 158 *(« tranché par l'utilisateur, à l'essai »)* · HANDOVER ligne 21 |
| **L'Incendie est rouge** *(la version blanche « écartée en une phrase »)* | STORY ligne 168 · HANDOVER ligne 22 · `Docs/classes.md:233` |
| **La zone de l'Animation : la case et ses huit voisines** | `Docs/classes.md:355`, *« tranché par l'utilisateur le 2026-10-12 »* |

Le compte rendu est honnête sur les deux prix : il écrit en tête *« Deux prix, et ils sont les miens, pas les tiens »*, et la story les marque ⏳.

## Les deux prix, de quoi trancher

Tu ne m'as pas demandé de décider, donc voilà la matière.

**Le Bélier — `ram`, 4 gris.** Ce qu'il fait exactement : il détruit **un** terrain nommé `fortress`, choisi **à quatre cases de ton propre héros** (`"from": "hero", "range": 4`), et rien d'autre. Il n'invoque pas, ne touche aucune unité, et ne vise que ce seul nom.

**Le mat qu'il ouvre.** Une pièce dans une forteresse n'est ni frappée ni ciblée par un sort (`activation.ts:318`, refus `targetIsProtected`) : un héros qui s'y terre n'est jamais en échec, donc jamais mat. La seule réponse est de retirer le sol sous lui — c'est écrit dans `Docs/moteur/reference.md:154`. Le Bélier est aujourd'hui **la seule carte du dépôt** qui le fasse.

**Deux bornes naturelles**, à peser dans le prix :
- Il faut amener **ton** héros à quatre cases de la forteresse adverse pour le lancer. Ce n'est pas une carte qu'on joue de loin.
- Les deux forteresses sont posées **à l'installation**, une par moitié, sur un rang tiré au sort parmi `[3, 4]`, et **aucune carte n'en construit**. Il y en a donc exactement deux par partie.

**Contre quoi 4 se compare**, mesuré sur `packages/cards/generic.json` : Reine 7 *(pouvoir invalidé, pas écrite)* · **Héraut 4 · Cavalier 4 · Bélier 4** · Archer, Fronde, Arquebusier, Bastion, Escorte, Hallebardier, Banneret, Confesseur 3 · Éclaireur, Pavois, Piquier, Fou, Chambellan, Tour de guet 2. Donc 4 est bien le haut de l'échelle écrite, comme `Docs/cartes-communes.md:214` l'affirme.

**L'Incendie — `wildfire`, 1 rouge.** Détruit **un** bois, à quatre cases de ton héros. Les cartes bleues du Mage vont de 1 à 4 *(Dissipation 1, Échange 3, Trait 3, Clignement 4)* : la comparaison de la story tient. À noter pour la balance : la Futaie du Druide plante **huit** bois pour 4 blancs, l'Incendie en retire **un** pour 1 rouge — huit Incendies, huit tours et 8 cristaux pour défaire une Futaie.

**L'Animation — `awaken`, 6 blancs.** C'est la carte la plus chère du dépôt. Blanc du Druide : Bois dur 1, Écorce 2, Futaie 4, Animation 6.

## Casser des lignes exprès — ce que j'ai mesuré

Copie de référence prise sur un arbre **vérifié vert** (1682, hors du dépôt) ; une ligne à la fois, toute la suite relancée, le fichier remis, et l'identité de l'arbre revérifiée après chaque passe.

**Les trois chiffres phares du compte rendu se reproduisent exactement** :

| La ligne cassée | Annoncé | Mesuré |
|---|---|---|
| le nom n'est **jamais comparé** | 15 | **15** ✅ |
| la carte touche **tout sauf** le terrain qu'elle nomme | 16 | **16** ✅ |
| **une règle du moteur lit le nom** — `sightMask` | 1 | **1** ✅ |
| les forteresses de l'installation restent anonymes | 2 | **2** ✅ |
| `raise` pose l'arbre et **laisse le terrain** | 4 | **4** ✅ |
| une **zone** nomme un terrain sans en exiger un | 1 | **1** ✅ |
| `raise` n'exige plus une case libre | 1 | **1** ✅ |
| une carte qui plante un bois ne le nomme pas | 2 | **2** ✅ |

**Et les miennes :**

| Ma ligne cassée | Tests qui échouent |
|---|---|
| `raise` retire le terrain et **ne pose aucun arbre** | 2 |
| le nom écrit **en dernier** dans une position *(forme canonique)* | 3 |
| un nom est accepté quelle que soit sa forme *(`UNIT_ID` retiré)* | 1 |
| le nom d'une **zone** n'est pas passé au filtre | 8 |
| un terrain **anonyme** est touché par n'importe quelle carte qui nomme | 6 |
| le Bélier **retiré** de `generic.json` | 7 |
| **le nom comparé sans tenir compte de la casse** | ❌ **0** — constat 8 |
| **`control.ts` : la portée qu'une case donne dépend du nom** | ❌ **0** — constat 1 |
| **`in-force.ts` : une forteresse n'est conquise que si elle ne s'appelle pas `fortress`** | ❌ **0** — constat 1 |
| **`activation.ts` : on frappe dans une forteresse si elle s'appelle `fortress`** | ❌ **0** — constat 1 |

## Les règles du projet

| La règle | Verdict |
|---|---|
| `doc-du-moteur.md` | ✅ L'effet `raise`, `name` sur un choix, sur une zone et sur un `ground`, et le mot `name-wood` de la notation sont tous dans `Docs/moteur/reference.md` *(§2 et §6)*. Le compte de §8 passe de 13 à **14** effets, et **`scripts/engine-reference.test.ts` le vérifie** — je l'ai lancé seul, 32 tests verts, et il **échoue** sur la copie du commit précédent *(« says 13: expected 13 to be 14 »)*. C'est pour ça qu'il n'est pas dans la liste des fichiers modifiés : il lit le document, il ne le recopie pas. Aucune liste neuve n'échappe à son test — `raise` entre dans `DOES`, qui y est déjà ; aucun `ProblemKind` neuf |
| `language.md` | ✅ Un seul mot par concept, et c'est celui du code : `Terrain.name`, `Target.name`, `Zone.name`, `Ground.name`, `rules.shelterName`, l'effet `raise`, le mot `name-wood`. Pas de synonyme introduit. Les entrées neuves *(lignes 93, 94, 265)* correspondent au code |
| `build-test-dev-commands.md` | ✅ 100 % sur `packages/` **et** `scripts/`, config inchangée, aucune exclusion neuve. Aucune commande ajoutée au `package.json`, donc rien de neuf à documenter dans `Docs/commandes.md` — et le message d'erreur du vocabulaire, qui a gagné `name-<word>`, y est à jour *(ligne 1725)*, vérifié par `scripts/documented-errors.test.ts` |
| `project-structure-module-organization.md` | ✅ Aucun fichier neuf, rien à la racine de `src/`. `npm run typecheck:engine` à zéro et `dependencies.test.ts` vert : le moteur n'importe toujours rien |
| Aucun nombre ni nom de règle en dur dans le moteur | ⚠️ Tenu pour les règles — `rules.shelterName` vient des données, et aucune règle ne lit un nom. Une réserve de forme, constat 11 |
| `version-bump.md` | ⏳ Rien n'est commité, donc rien à reprocher. **Le niveau dû est MINOR** : `0.25.0` → **`0.26.0`** — un effet neuf dans `packages/engine`, une couleur de plus dans les réglages par défaut et trois cartes, tout cela visible en partie. `package.json` est intact, à bumper **dans** le commit |
| `parler-clair.md` | ⚠️ Rien des mots fraîchement interdits : aucun *« une pièce entend / écoute »*, aucun *« tour de chaîne »*, aucun *« en réveiller un autre »*, aucun *« rase »* sans son objet, et **aucun vocabulaire de mutation** — le compte rendu dit bien *« Casser le code exprès, pour voir si un test s'en aperçoit »* et *« font échouer un test »*. **Quatre lignes** emploient « aller-retour », constat 12 |
| `story-workflow.md` | ✅ Les trois fichiers existent, chacun porte un statut : story 🔨 EN COURS, compte rendu 🔨 EN COURS, et cette review. Rien n'est stagé, rien n'est commité, rien n'est passé DONE |

## Les écarts, déclarés et non déclarés

**Déclarés, et je les confirme tous les cinq** : le mot `name-wood` au lieu de `wood` · `Ground.name` ajouté · `rules.shelterName` ajouté · le test de `raise` jugé impossible et remplacé · `withoutGround` extrait de `raze`.

Sur le test jugé impossible — tu demandais si la preuve suffit : **oui pour le chemin du code, non pour la formulation**. Le validateur exige bien les deux conditions (`problems.ts:884-886`), et casser l'une ou l'autre fait échouer un test. Donc aucune carte valide ne peut retirer un terrain sans lever d'arbre. Mais `spell.ts:432-446` n'a pas de garde-fou propre : si un jour quelqu'un appelle `apply` sans passer par le validateur, le `raise` se déroule quand même. C'est le même contrat que les autres effets, et je ne compte pas ça comme un défaut.

**Non déclarés, trouvés par moi** :

| L'écart | Où |
|---|---|
| Le reformatage complet de `packages/cards/generic.json` *(230 lignes)* | constat 5 |
| Le test promis « l'Animation sur une zone sans aucun bois » absent | constat 3 |
| Une phrase dupliquée nettoyée dans `Docs/classes.md:351` *(« Le monter à 2 rendrait la Futaie… » apparaissait deux fois)* | nettoyage légitime, mais hors story et non dit |
| Un commentaire périmé corrigé dans `generic.test.ts:144-147` *(il parlait de « quatre cartes qui ne peuvent pas encore s'écrire » alors que `NOT_YET` n'en contient qu'une)* | correction légitime, non dite |
| Le nom du terrain absent de l'affichage du terminal | constat 7, et absent de « ce qui n'a pas été fait » |

## Le compte rendu, confronté au code

Je l'ai relu en entier, section par section.

**Ce qui est exact** : les mesures *(toutes, au chiffre près, y compris la ventilation par fichier et les 32 → 35 cartes)* · les huit lignes cassées que j'ai rejouées · les fichiers livrés et leur rôle · les quatre décisions et leurs dates · les cinq écarts déclarés · la section « ce qui n'a pas été fait » *(les autres cartes de la famille, les autres rouges du Mage, l'inverse de `raise`, la réaction jamais jouée par une Animation, le plafond d'unités — tout vérifié vrai)* · et les cinq doutes qu'il demande de regarder, qui sont les bons.

**Les deux endroits où il affirme plus que la preuve** :

- Ligne 114 : *« **Le nom n'entre dans aucune règle du moteur**, vérifié deux fois »*. La première vérification — la lecture du code — est juste : j'ai `grep`é `wood`, `fortress` et `marsh` dans tout `packages/engine/src` hors tests, et **chaque emploi est un commentaire**, à une exception près *(constat 11)* ; et le nom n'est lu qu'à trois endroits, tous hors des règles. La seconde — le test — ne couvre que les masques du plateau : **constat 1**.
- Ligne 101 : *« le nom d'un terrain n'est lu qu'à **trois** endroits »*. Exact si l'on parle de lecture. Il est en plus **écrit** à deux endroits, `setup.ts:210` et `spell.ts:773`, tous deux de simple passage. Une imprécision, pas une erreur.

**Rien de ce que j'ai lu ne décrit un code disparu** — le défaut de la 3.10 ne se reproduit pas.

## Ce qui est bien fait

- **Le cœur de la story tient.** Aucun nom de terrain n'est devenu une règle : pas un `switch`, pas une constante, pas une comparaison à un mot écrit en clair. `rules.shelterName` était le bon choix et il est bien justifié.
- **Les mesures du compte rendu sont honnêtes et reproductibles.** C'est rare et ça se dit : j'ai rejoué trois lignes cassées sur les treize annoncées et j'ai obtenu 15, 16 et 1 — les trois chiffres exacts. Les cinq autres que j'ai croisées tombent juste aussi.
- **`raise` est le bon mot.** Le refus de détruire un bois sous une pièce est épinglé deux fois, des deux côtés *(moteur et données réelles)*, et il se vérifie à la main en trois commandes.
- **Les trois cartes sont de vraies cartes.** Retirer le Bélier de son fichier fait échouer 7 tests : le bloquant de la relecture 3.11 ne se reproduit pas.
- **`withoutGround` extrait plutôt que recopié**, avec la révélation du Mur de force comprise. C'était la bonne décision et elle est documentée.
- Le compte rendu nomme lui-même ses doutes — le second, sur la vague de neuf arrivées jamais jouée, est le bon.

## Ce que je recommande

1. **Élargir le garde-fou de l'ADR-05 au-delà du plateau** *(constat 1)*. Le plus simple : jouer la même position deux fois — une fois avec `name-fortress`, une fois avec un `protects` anonyme — et exiger la même réponse de ce qui compte : la portée effective, `boardInForce`, le refus `targetIsProtected`, le pas du héros, ses cases de fuite, l'échec et le mat. Les trois lignes que j'ai cassées sont dans le rapport, à rejouer après coup pour prouver qu'elles sont attrapées.
2. **Faire tenir au validateur sa propre promesse** *(constat 2)* : qu'un nom de terrain soit vraiment un mot, sur `Ground.name`, sur `Target.name`, sur `Zone.name`, et dans `assertRules` pour `rules.shelterName` — avec le même motif que `notation.ts` emploie pour le relire, sinon le dépôt a deux définitions de « un mot ».
3. **Trancher ce qui se passe quand un sort de zone ne touche rien** *(constat 3)* : un événement, ou le silence assumé. C'est ta décision, pas la mienne — mais la story promettait un test, donc il faut soit le test, soit l'écart écrit. Et le trou est le même pour `summon` et `ground` depuis la 3.11.
4. **Déplacer la preuve de `rules.shelterName` dans `match/setup.test.ts`** *(constat 4)*, et corriger le titre du test de `generic.test.ts` pour qu'il dise ce qu'il fait.
5. **Dire le reformatage de `generic.json` dans le compte rendu** *(constat 5)*, ou le sortir du lot.
6. **Confirmer ou retirer les cinq décisions qui te sont attribuées** — et en particulier celle écrite dans `cards/effect.ts:52-54`, qui est dans la source du moteur.
7. **Les petites choses** : remettre les deux commentaires orphelins sur leur fonction *(6)* · faire dire au terminal comment un terrain s'appelle *(7)* · décider de la casse et l'épingler *(8)* · corriger l'exemple de la ligne 63 de la story *(9)* et le « treizième » de la ligne 148 *(10)* · le `wood` en clair du message d'erreur *(11)* · les quatre « aller-retour » *(12)*.
8. **Au commit** : bumper `package.json` de `0.25.0` à **`0.26.0`** avant de stager.

---

*Rien n'a été corrigé, rien n'a été stagé, rien n'a été commité. Les lignes cassées l'ont été dans une copie hors du dépôt. L'arbre de travail a été repris par empreinte après la relecture : **les 30 fichiers sont identiques, au bit près**, `HEAD` est toujours `5a9ae21`, et l'index est vide.*
