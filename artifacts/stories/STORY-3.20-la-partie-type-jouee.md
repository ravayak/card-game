# STORY 3.20 · La partie type, jouée de bout en bout

## Statut : ✅ **DONE** — le 2026-10-21, sa relecture close en deux passes

## En une phrase

Jouer les douze tours du [PRD §11](../../Docs/PRD.md#11-une-partie-type-de-bout-en-bout) **dans le moteur, avec les vraies cartes**, du déploiement au mat — et garder la partie dans le dépôt pour qu'elle se rejoue.

## D'où vient cette story

C'est le **critère de fin de l'Epic 3**, hérité de l'Epic 2 à sa clôture le 2026-09-22, et c'est le seul qui n'est pas rempli :

> *« la partie type du PRD §11 rejouée de bout en bout, du déploiement au mat au tour 12. L'Epic 2 en a rejoué le déploiement et le tour 12 ; les tours 1 à 11 demandent le Clignotement, donc une carte — c'est ici que ça se joue. »*

**Toutes les autres stories de l'epic sont DONE** — la 3.14 exceptée, et rien n'y est tranché.

### Ce qui en est déjà joué, et ce qui ne l'est pas

| Ce que le PRD §11 décrit | État |
|---|---|
| **qui ouvre** — B garde plus de cristaux, donc il commence | ✅ `turn.test.ts`, *« opens with the lower camp »* |
| **le déploiement** | ⚠️ `setup.test.ts` le rejoue **avec des cartes inventées** — `pike`, `bow`, `wall` — et sans l'Éclaireur |
| **les tours 1 à 11** | ❌ rien |
| **le mat du tour 12** | ⚠️ `end-of-turn.test.ts` rejoue **la position**, avec une mêlée inventée — pas le coup qui y mène |

**Rien n'a jamais été joué d'un seul tenant.** Ce sont trois photos, prises avec des cartes qui n'existent pas, et il manque les onze tours entre les deux premières et la dernière.

## Ce que l'implémentation va trouver — déjà vu, avant d'écrire une ligne

Le §11 a été écrit **avant** la liste des cartes et **avant** la règle d'une activation par tour. Quatre choses ne tombent pas juste, et il faut les trancher avant de jouer.

### 1. Deux cartes du §11 n'existent pas

| Le mot du §11 | Ce qu'il en est |
|---|---|
| **Lancier** *(A en pose deux, B un)* | aucune carte de ce nom. Le **Piquier** `pikeman` est la seule qui lui ressemble — croix de 1, vitesse 2, **2 cristaux** |
| **Gargouille** *(B en pose une, « qui contrôle deux diagonales »)* | aucune carte de ce nom, **et aucune carte ne tient deux diagonales** : les formes sont le rayon, les diagonales avant, le cône, la croix, l'étoile, rien |

### 2. Le budget du déploiement ne tombe pas juste

Le §11 dit : *« Budget épuisé »* pour A. Avec les vraies cartes et les 18 cristaux gris des réglages :

| A achète | Prix |
|---|---|
| deux Piquiers | 2 + 2 |
| un Archer | 3 |
| un Éclaireur | 2 |
| **total** | **9** sur 18 |

Il lui en reste **neuf** — or le §11 veut qu'il ait tout dépensé, **et** que B en garde plus que lui, puisque c'est ce qui donne l'initiative à B.

### 3. Le §11 ne donne pas les coups

Les tours 1 à 3 et 5 à 11 sont racontés, pas écrits : *« A avance ses lanciers vers le centre »*, *« A referme méthodiquement »*. **Aucune case.** Les seuls points fixes sont :

| Tour | Ce que le §11 affirme |
|---|---|
| 4 | l'Archer de A sur la colonne e, tir au nord, contrôle **e8** — **échec** |
| 4 | B fuit en **f8** |
| 6 | B joue **Clignotement**, son héros va de f6 à **c5** |
| 12 | héros de B en **h5**, mêlée de A en **f5**, A monte son archer en **h2** — **mat** |

### 4. La mêlée du tour 12 est une carte précise

Le §11 dit qu'elle *« contrôle g4, g5 et g6 »* depuis f5 : c'est une **étoile de 1**, donc le **Hallebardier** `halberdier`, à 3 cristaux. Le test d'aujourd'hui emploie une carte inventée nommée `melee`.

## ✅ Ce que l'utilisateur a tranché — le 2026-10-21

**La règle commune aux quatre décisions : c'est le récit qui s'adapte, jamais le jeu.**

> *« faut adapter le scénario pour que la story colle avec les cartes qu'on a »*

### Le Lancier n'existe pas, et on ne l'écrit pas

> *« entre hallebardier et lancier franchement, on ne conserve que le hallebardier puisqu'il est écrit. »*

Il avait d'abord été défini — *« le lancier doit tenir toutes les cases devant lui »*, c'est-à-dire un **cône d'une case**, les trois cases devant —, puis écarté : le **Hallebardier** existe, il est écrit, il suffit. Partout où le récit dit *« Lancier »*, c'est un Hallebardier.

**Et ça règle un second problème** : le récit veut au tour 12 une mêlée en f5 qui tient g4, g5 et g6. C'est une **étoile d'une case**, donc le Hallebardier — la même carte. Le récit cesse d'en demander deux là où une suffit.

### La Gargouille n'est définie nulle part

> *« la gargouille je n'ai aucune idée de ce qu'elle fait ? Où elle est définie ? on la remplace pour le moment »*

**Vérifié : deux occurrences, dans le même paragraphe du PRD, et rien d'autre dans tout le dépôt.** Ni fiche, ni prix, ni forme.

Elle est remplacée par la **Fronde** `slinger`, qui existe et coûte 3 : sa forme est `forwardDiagonals:3`, c'est-à-dire **deux diagonales** — exactement ce que le récit prête à la Gargouille.

### Une activation par tour, et le récit se réécrit

> *« OK pour les activations »*

Le chiffre reste à **1**, comme acté le 2026-09-26. Donc douze tours font **douze coups par camp**, et le récit, qui en décrit davantage, est réécrit pour tenir dans ce budget.

### Le budget du déploiement

Même règle : le récit dira ce que chaque camp achète vraiment, pour que *« budget épuisé »* soit vrai des cartes qui existent.

### ✅ Ce qu'est `simulation/cards.json`, précisé — le 2026-10-21

Le test qui joue **tous les fichiers commités** de `simulation/positions/` les jouait avec une petite liste de cartes propre aux tests, et pas avec celle du jeu : il ne les jouait donc pas vraiment. Je l'ai fait lire la vraie liste, en signalant que ça touchait une règle posée à la relecture de la 3.8.2 — *« retirer une ligne de `simulation/cards.json` ne doit pas rougir `npm test` »*.

L'utilisateur a choisi **« le test a raison »**, avec sa raison :

> *« si une position commitée a besoin d'une carte, retirer cette carte rend la position injouable, donc les tests doivent rougir »*

**La règle de la 3.8.2 n'est pas contredite, elle se précise** :

| Ce qu'on retire de `simulation/cards.json` | Ce qui se passe |
|---|---|
| une carte dont **aucune** position n'a besoin | rien ne rougit |
| une carte dont une **position commitée** dépend | les tests rougissent, **et ils ont raison** |

**Pourquoi la version d'avant existait** : `cards.json` est un terrain d'essai, et on doit pouvoir y ajouter ou y retirer une carte sans que les tests protestent. Ce qui change, c'est qu'**une position commitée crée une dépendance réelle** — ce n'est plus du terrain d'essai, c'est de la donnée dont quelque chose a besoin.

*(Écrit aux deux endroits où la règle vit : [`Docs/moteur/simulation.md`](../../Docs/moteur/simulation.md) et l'en-tête de `scripts/saved-match.test.ts`.)*

## Deux choses que je décide, et qui ne sont pas des règles de jeu

| | |
|---|---|
| **Les coups des tours racontés** | je les écris, en respectant les quatre points fixes ci-dessus. ⚠️ **Ce que la story prouve est donc** : une partie *de cette forme* se joue et finit par un mat au tour 12 — pas que le récit est reproduit coup par coup, puisqu'il ne les donne pas |
| **Où vit la partie gardée** | `matches/` est **ignoré par git**, donc une partie qui y vit ne prouve rien demain. Ce sera **un test** qui joue les douze tours, plus la situation de départ dans `simulation/positions/`, qui est commitée |

## 🔴 Ce que la partie a révélé — la vraie trouvaille

**La position de mat du récit ne mate plus**, et ce n'est pas un détail de prose : c'est une règle du jeu qui a changé sous elle.

Le récit faisait mater le héros de B en **h5**, par une mêlée en f5 et un archer en h2. Mesuré, les deux cas côte à côte :

| La position du récit, mot pour mot | Cases de fuite |
|---|---|
| le héros est **sans classe** | **0** → mat |
| le héros est un **Mage** | **5** — f3, g3, f7, g7, h7 |

**Le Mage marche de deux cases depuis la story 3.17**, et le pas d'un héros est de la pure géométrie : il saute par-dessus tout. Deux pièces ne l'enferment donc plus — il lui faut un carré de cinq sur cinq fermé, pas huit voisines.

⚠️ **Et le test qui « rejouait le mat du tour 12 » passe pour une seule raison : il emploie un héros sans classe.** Le récit, lui, fait mater un Mage.

**La divergence date du 2026-10-18**, jour de la story 3.17 qui a donné son second pas au Mage : **trois jours**. Ce qui compte n'est pas la durée mais que rien ne pouvait l'attraper — couverture à 100 %, mutations tuées, test vert. Il a fallu jouer la partie.

### Ce qui mate un Mage, et c'est plus beau

```
Mage en g8 · hallebardier en g7 + archer en e4   →  0 fuite  →  MAT
Mage en g8 · hallebardier en g7, sans l'archer   →  3 fuites (e6 e7 e8)
```

Le bord du plateau coupe le carré de fuite à onze cases : le hallebardier en ferme huit, et **l'archer ferme les trois dernières depuis e4 — la case d'où il avait donné le premier échec au tour 4, et dont il n'a plus bougé.**

C'est une meilleure histoire que celle d'origine : *la pièce qui donne l'échec final n'est pas celle qui gagne la partie.*

## Les quatre autres choses que la partie a corrigées

| | Ce qui n'allait pas | Ce que ça devient |
|---|---|---|
| **le budget** | A dépensait 9 cristaux et le récit disait *« budget épuisé »* | il en achète pour **18 sur 18**, dont trois cartes gardées en main |
| **le Clignotement** | — | il coûte **4 bleus**, pas du blanc : B doit consacrer en bleu dès le tour 1, sinon la carte est refusée et **son héros meurt de la sanction** *(mesuré en jouant)* |
| **le nombre de tours** | 12 | **9** — à une activation par tour, le plan de A tient en neuf coups |
| **les forteresses** | le récit ne les connaissait pas | **deux sont tirées au sort** à l'installation, ici en f3 et d6. Elles ne gênent personne dans cette partie, mais elles sont là |

## Ce qu'on construit

- **Une situation de départ commitée** — `simulation/positions/prd-11.json` : le plateau d'après déploiement, les decks, qui ouvre.
- **Un test qui joue les douze tours d'affilée**, et qui lit à chaque point fixe ce que le §11 affirme : l'échec au 4, le Clignotement au 6, le mat au 12.
- **Le récit du PRD corrigé** là où la prose et les cartes se contredisent.

*(Un `full-replay` de cette partie était prévu ici. Il n'est pas livré : `npm run replay -- full` écrit dans `matches/`, qui est **ignoré par git**, donc le fichier ne resterait pas. Ce qui tient la partie est le test.)*

## Les tests — `packages/cards/sample-game.test.ts`

| Le test | Ce qu'il prouve |
|---|---|
| le déploiement | la position d'après déploiement, écrite en entier, et **B ouvre** parce qu'il a gardé 12 cristaux contre 0 |
| les deux forteresses | elles sont tirées, et le récit d'origine ne les connaissait pas |
| les dix-huit coups | **aucun n'est refusé** |
| le tour 4 | `inCheck` est dit au début du tour de B |
| le tour 5 | le Clignotement téléporte le héros en g8, **et l'échec est levé** |
| le tour 7 | B contre-attaque et tue un Hallebardier |
| le tour 9 | **mat**, et les trois derniers événements sont `turnEnded · checkmate · matchOver` |
| le rejeu | la même graine donne la même partie, position et événements |
| **le cas témoin, en trois temps** | la position d'origine mate un héros **sans classe** · elle **ne mate pas** un Mage, et les cinq cases sont nommées · le mat joué tient **parce que** l'archer ferme la colonne e, et sans lui il reste trois fuites |

## Les pièges de cette story

- **Une activation par tour.** Le §11 a déjà été corrigé une fois pour ça *(le 2026-09-26, sur le tour 12)*. Les tours 5 à 11 décrivent A qui *« referme méthodiquement »* — à une activation par tour, douze tours font **douze coups**, pas davantage. C'est la contrainte la plus serrée de la story, et c'est elle qui dira si la partie type est encore jouable telle qu'elle est racontée.
- **Le mat doit tomber au tour 12, pas avant.** Si la position est matable au tour 10, ce n'est plus la partie type — et c'est un fait sur l'équilibre du jeu, pas un détail de test.
- **Ne pas écrire une carte pour sauver l'exemple.** C'est la tentation de la Gargouille.
- **Ce qui est raconté n'est pas ce qui est prouvé.** Le §11 est une prose ; ce que le test tiendra, ce sont ses quatre points fixes et le mat final.

## Comment on sait que c'est fini

✅ Un test joue les neuf tours depuis une situation commitée, et le moteur dit **mat**. Le récit du PRD est réécrit sur ce que le moteur fait vraiment. `npm test` vert, couverture à 100 %, les deux `typecheck` à zéro.

**Et l'Epic 3 peut être close** : c'est son dernier critère non rempli.

## Ce qui n'est pas dedans

- **La story 3.14** *(les objets cachés)*, qui demande d'abord une décision sur une exception au PRD §3.1.
- **La story 3.12** *(un terrain qu'on possède)*, notée le 2026-10-08 et jamais écrite.
- **Les quatre cartes du Druide réécrites le 2026-10-20** — *Pourriture* est écrivable tout de suite, les trois autres demandent chacune un mot neuf au moteur.
