# Review — STORY 3.12 : Ce qu'un terrain donne à qui le tient

*Relu le 2026-10-21.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-10-21

Les **trois mineurs** sont traités, aucun écarté. Constat 1 : la ligne de la story dit désormais *« la notation refuse »*, avec les quatre formes refusées et la raison. Constat 2 : **une seule fonction `heldBy(board, square)`** répond maintenant *« à qui est cette case »*, appelée par `conquered` **et** par `groundGives` — cassée, **9 tests rougissent**, ceux de la forteresse comme ceux de la fontaine. Constat 3 : le doute faux du compte rendu est corrigé, la mesure refaite — **deux erreurs de compilation**, et c'est le compilateur qui s'en aperçoit, pas un test.

**Avant** : 1889 tests · 100 % — 3331 · 2327 · 491 · 2864. **Après** : 1897 tests · 100 % — 3331 · 2331 · 489 · 2862 — l'écart venant du **second chantier** arrivé dans le même arbre, pas de ces corrections.

## Verdict : ✅ CONFORME

La règle centrale tient, et elle tient pour la bonne raison : j'ai joué six situations — une pièce dessus, la pièce tuée, poussée, téléportée, échangée, et l'ennemi venu s'y poster — et le revenu suit l'occupant **à chaque lecture**, avec `modifiers` vide dans les six cas. La forme générique n'est pas une promesse : j'ai ajouté un second bonus moi-même, il a demandé **trois fichiers et cinq lignes**, et il marchait de bout en bout — notation lue, notation réécrite, somme, légende, sans qu'une de ces quatre places ait eu à être touchée.

> ⚠️ **L'arbre de travail ne porte plus seulement la 3.12, et il a bougé PENDANT cette relecture.** À 17 h 29 il portait les 14 fichiers de la story ; à 17 h 40 il en porte **23**, plus un dossier non suivi `Docs/commandes/` (9 fichiers `.md`) et **`Docs/commandes.md` supprimé** — autrement dit, quelqu'un découpe en ce moment la documentation des commandes en un dossier, et touche aussi `scripts/board-views.ts`, `scripts/show-board.ts`, `vitest.config.ts`, `Docs/moteur/simulation.md` et trois fichiers de `.claude/rules/`. **Rien de tout cela n'est de moi** : les cinq fichiers que j'ai cassés pour mesurer sont restitués et vérifiés par empreinte, et je n'ai écrit que mon rapport.
>
> **Conséquence pour cette review** : tout ce que j'ai mesuré l'a été sur l'état de 17 h 29, celui de la 3.12 seule. Ce que je dis de `Docs/commandes.md` porte sur le fichier **tel qu'il était alors** ; j'ai vérifié que les lignes de vocabulaire ajoutées par la 3.12 ont bien suivi dans le nouveau dossier — `Docs/commandes/show-board.md:327` et `:393` portent `gives-crystal-1`. Et la 3.12 ne peut pas être commitée sans trier ces deux chantiers.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1889 tests · 44 fichiers · 0 échec** — exactement ce qu'annonce le compte rendu |
| `npm run coverage` | **100 %** — 3331 énoncés · 2327 branches · 491 fonctions · 2864 lignes. Les quatre chiffres annoncés, au chiffre près |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run check-cards` | propre — 7 + 1 + 7 cartes, aucun problème |
| `npm run match` · `npm run replay` | joués pour de vrai, voir ci-dessous |

**Les tests par fichier, comptés avec vitest** *(`--reporter=json`, pas `grep`)* : `notation.test.ts` **103**, `in-force.test.ts` **43**, `saved-match.test.ts` **82**. Les trois chiffres du compte rendu, et le total de +17 se recoupe avec 1889 − 1872.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| un terrain qui donne un cristal **se pose** | ✅ | `d4:gives-crystal-1` accepté par `parsePosition` et par `npm run match -- start` |
| il **se tient** | ✅ | piquier du bas dessus → `crystalsGained(lower) = 2`, `upper = 1` |
| il **change de main** quand l'autre camp s'y poste | ✅ | mesuré : après la mort du piquier, l'orc du haut marche sur la case → `lower = 1`, `upper = 2` |
| **rien n'est rangé nulle part** | ✅ | `match.modifiers.length = 0` dans les **six** situations jouées ; aucune écriture sur `SideState` |
| la **notation l'écrit** | ✅ | aller-retour mesuré : `d4:gives-card-1+gives-crystal-2` ressort `d4:gives-crystal-2+gives-card-1`, relisible |
| la **table de jeu le montre** | ✅ | `#  d4  crystals: +1 a turn to whoever holds it — the ground here` |
| `npm test` vert, couverture 100 % | ✅ | voir les mesures |
| la généricité **prouvée par une mesure** | ✅ | refaite par moi, et le chiffre du compte rendu se vérifie — voir ci-dessous |

### Les huit tests que la story listait

Sept sont écrits et portent chacun un titre qui dit la règle. Le huitième — *« le validateur refuse un bonus qui n'est pas un nombre entier »* — n'existe pas sous cette forme : c'est l'écart déclaré, et je le juste plus bas.

## Ce que j'ai mesuré moi-même

### 1. « Lu sur l'occupant à chaque fois, écrit sur personne »

Joué dans un script jetable, supprimé depuis. `lower` / `upper` sont ce que `crystalsGained` rend ; `mods` est `match.modifiers.length`.

| La situation | Le résultat |
|---|---|
| piquier du bas sur la fontaine | `lower=2 upper=1 mods=0` |
| **l'orc d'en face le tue** *(événement `killed`)* | `lower=1 upper=1 mods=0` — **immédiatement**, pas au tour suivant |
| le tour suivant | `lower=1 upper=1 mods=0` |
| **l'orc marche sur la case libérée** | `lower=1 upper=2 mods=0` |
| **poussé** hors de la fontaine *(`pushed`)* | `lower=1 upper=1 mods=0` |
| **téléporté** hors de la fontaine *(`teleported`)* | `lower=1 upper=1 mods=0` |
| **échange de place** avec un ami *(`swappedPlaces`)* — le piquier prend la case du héros | `lower=2 upper=1 mods=0`, et c'est bien `pikeman` qui est sur la case |
| personne dessus | `lower=1 upper=1 mods=0` |

Les trois déplacements forcés sont donc suivis sans une ligne de ménage, et la dernière ligne prouve ce qui compte le plus : **ce n'est pas la pièce qui porte le revenu, c'est la case** — on échange deux pièces, le camp garde son cristal.

**Et la ligne qui porte la règle est tenue par des tests** : je l'ai cassée — `crystalsGained` n'ajoute plus ce que le sol donne — et **5 tests tombent**, les cinq nommés pour cette règle dans `in-force.test.ts`. Le chiffre du compte rendu est exact.

### 2. La forme générique — refaite, pas crue

Le compte rendu affirme avoir écrit puis retiré un second bonus. Rien dans les fichiers ne peut le prouver, mais **sa conséquence, oui**. Les quatre endroits, lus un par un :

| L'endroit | Il **parcourt** ou il **nomme** ? |
|---|---|
| la notation qui lit — `givenOf`, `terrainOf` *(`notation.ts:634`, `:570`)* | **parcourt** `GIVEN_KEYS` |
| la notation qui écrit — `wordsOf` *(`notation.ts:705`)* | **parcourt** `GIVEN_KEYS` |
| la somme — `groundGives` *(`in-force.ts:92`)* | **parcourt** `Object.entries(terrain.gives ?? {})` |
| la légende de la table de jeu — `groundWords` *(`saved-match.ts:396`)* | **parcourt** `Object.entries(ground.gives ?? {})` |

Seul `crystalsGained` **nomme** `.crystals`, et c'est exactement ce que la story appelle *« un lecteur là où il s'applique »*.

Puis j'ai fait la mesure moi-même — une carte piochée en plus, hors de l'arbre de travail, restitué ensuite par empreinte :

| Le fichier | Ce qu'il a fallu écrire |
|---|---|
| `board/board.ts` | **1 ligne** — `cards?: number` |
| `board/notation.ts` | **1 ligne** *(une valeur dans `GIVEN_WORD`)* |
| `match/turn.ts` | **3 lignes** — l'import, le calcul, et un emploi corrigé |

**Trois fichiers, cinq lignes, `npm run typecheck` à zéro**, et ça marche :

```
"d4:king@lower/move-1"   -> hand: [ 'a' ]
"d4:gives-card-1 d4:k"   -> hand: [ 'a', 'b' ]
round trip: d4:gives-crystal-2+gives-card-1 d4:king@lower/move-1/hero e8:queen@upper/move-1/hero
```

L'affirmation du compte rendu est donc **vraie**, et même un peu plus : **le compilateur oblige** à ajouter l'entrée dans `GIVEN_WORD` *(`GIVEN_WORD` est un `Record<keyof TerrainGives, string>`)*, donc une clé neuve ne peut pas rester muette dans la notation par oubli.

### 3. L'écart principal — le validateur de cartes

Les deux moitiés du raisonnement tiennent, mesurées :

- **Aucune carte ne peut imprimer ce bonus.** Le terrain qu'une carte pose est `Ground` *(`cards/effect.ts:320`)* : quatre clés plus `name`, pas de `gives`. Et le validateur le dit déjà — j'ai donné une carte qui essaie, et il répond `{ card: 'fountain', is: 'unknownKey', says: 'no such key: gives' }`. Donc il n'y a pas de trou : une carte qui tenterait le coup est **refusée aujourd'hui**.
- **La story interdit bien la clé d'avance** : *« Ne pas écrire de clé qu'aucune carte n'emploie. Une clé qui ne fait rien ment sur ce que le moteur sait faire. »* *(ses pièges)*.

**L'écart est justifié.** Et la règle que la story voulait tenir — *« un bonus qui n'est pas un nombre entier est refusé »* — est bien tenue, par la notation : dix formes fautives, dix refus, tous testés *(`gives-crystal-0`, `gives-crystal-1.5`, `gives-gold-1`, `gives-crystal--1`, le mot dit deux fois…)*. Il reste que **la ligne de la story est fausse telle qu'elle est écrite** : à corriger dans la story, pas dans le code.

### 4. Le défaut trouvé en jouant — la légende

Cassé : la boucle retirée de `groundWords`. **1 test tombe**, et c'est le bon :

```
× scripts/saved-match.test.ts > the grid itself > says what a terrain pays THE CAMP that holds it (3.12)
Tests  1 failed | 1888 passed (1889)
```

La question de la règle du projet — *« cette assertion serait-elle encore vraie si la règle du titre était cassée ? »* — se répond **non** : le test lit la phrase entière que la légende doit imprimer *(`'crystals: +1 a turn to whoever holds it'`)*, et il lit en plus le cas où le mot est mêlé aux autres *(`'a well, costs 2 to leave, crystals: +2 a turn to whoever holds it'`)*. **Le test neuf tient.**

### 5. La partie jouée, rejouée

Plateau : `d4:gives-crystal-1 d4:pikeman@lower/cross:1/move-1 e1:hunter@lower/move-1/hero:hunter e8:mage@upper/move-1/hero:mage`.

```
$ npm run match -- start "…"
  #  d4  crystals: +1 a turn to whoever holds it — the ground here

$ npm run match -- lower consecrate:white
lower consecrates all 2 white

$ npm run match -- lower move:d4:d5
lower moves pikeman from d4 to d5

$ npm run match -- upper endTurn
turn 2 — lower to play
lower gains 1 crystal — waiting for a colour
```

Les trois lignes du compte rendu, au mot près. **Et le rejeu rend la même chose** : `npm run replay -- full <partie>` écrit 6 coups / 185 lignes, où l'on relit `lower consecrates all 2 white` au tour 1 et `lower gains 1 crystal` au tour 2, la légende de la fontaine répétée à chaque bloc.

### 6. Les deux fichiers de règles modifiés

| Le fichier | Ce qui est ajouté | Est-ce de cette story ? |
|---|---|---|
| `.claude/rules/language.md` | une ligne de glossaire, *« ce qu'un terrain donne au camp qui le tient (3.12) »* | **oui**, sans ambiguïté |
| `.claude/rules/parler-clair.md` | **deux** entrées, datées du 2026-10-21 : **« bon marché »** *(avec la phrase de l'utilisateur : « C'est du français ça ou une autre langue ??? »)* et **« un don »** *(pour ce qu'un terrain donne)* | **oui, les deux** — la seconde porte sur le mot même de la story, la première cite une réaction datée du jour. Aucun reste d'une autre story : les entrées précédentes sont datées du 2026-10-15 et avant |

### 7. La documentation du moteur

`Docs/moteur/reference.md` §2 porte le mot neuf `gives-crystal-1`, avec la phrase qui le sépare de `range-up-1` *(au camp, pas à la pièce)*. **Aucune liste du moteur n'a bougé** — pas d'action, de refus, d'événement, de changement ni de `When` neuf —, donc les comptes du §8 n'avaient rien à changer, et le test qui les tient *(`scripts/engine-reference.test.ts`)* passe. `Docs/commandes.md` documente le mot, son absence d'affichage dans `show-board`, et le message d'erreur mis à jour.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟡 mineur | `STORY-3.12 §Les tests`, dernière ligne | La story promet un test du **validateur de cartes** qui n'existe pas, et ne peut pas exister sans enfreindre son propre piège. L'écart est déclaré dans le compte rendu, mais **la story affirme toujours plus que la réalité** | Rien au code. La story est le document qu'on relira dans six mois : une ligne à reformuler — *« la notation refuse un bonus qui n'est pas un nombre entier »* |
| 2 | 🟡 mineur | `in-force.ts:92` *(`groundGives`)* face à `in-force.ts:177` *(`conquered`)* | **Deux endroits répondent « à qui est cette case »**, chacun avec son `board.unitAt(square)?.side`. Le piège de la story disait : *« Le plateau en vigueur lit déjà l'occupant d'une forteresse : il faut brancher au même endroit, pas à côté »* — c'est le même fichier et la même technique, mais pas le même lecteur | Nul aujourd'hui *(j'ai vérifié : `boardInForce` ne déplace ni ne retire aucune pièce, et il ne lit pas `unground` — lire `match.board` ou le plateau en vigueur donne la même réponse)*. Le jour où « tenir » gagnerait une règle, deux lignes devront changer au lieu d'une |
| 3 | 🟡 mineur | `HANDOVER §Ce sur quoi je demande au relecteur d'insister`, point 2 | Le compte rendu se croit plus faible qu'il n'est : *« si quelqu'un y met un booléen, rien ne rougira »*. **Mesuré : le compilateur rougit.** J'ai mis `immortal?: boolean` dans `TerrainGives` → `in-force.ts(100): error TS2365: Operator '+' cannot be applied to types 'number' and 'number \| boolean'`, plus `notation.ts(97): TS2741` qui exige l'entrée dans `GIVEN_WORD` | Rien au code. Mais un doute faux dans un compte rendu fait chercher un trou qui n'existe pas : à corriger en une ligne, en disant **qui** s'en aperçoit — le compilateur, pas un test |

**Et une remarque qui n'est pas un constat** : la légende de la table de jeu imprime la **clé** du type (`crystals: +1 a turn…`) là où la notation emploie le **mot** (`gives-crystal-1`). Rien ne tient les deux ensemble, mais rien n'en dépend non plus, et les deux sorties restent lisibles pour un second bonus. À laisser tel quel.

Le doute n° 4 du compte rendu — *« lu sur `match.board`, pas sur `boardInForce` »* — est **sans conséquence aujourd'hui** : voir le constat 2. Le doute n° 3 — le plafond — est la question 2 de la story, tranchée dans la story : rien à relire.

## Ce qui est bien fait

- **Le cas témoin est au bon endroit.** `DRY` et `WET` sont le même plateau à un mot près, et le test lit **1 puis 2** : c'est exactement la parade que la règle du projet demande contre la « cause voisine qui suffit ». Les cinq autres tests de ce bloc nomment chacun une grandeur différente — le camp, l'addition, le plafond, la mort du porteur —, et la mutation de la ligne centrale les fait tomber **tous les cinq**.
- **Le test de généricité est un vrai test**, pas une phrase : `groundGives` est interrogé sur un terrain qui porte deux clés et doit rendre les deux. S'il nommait `crystals`, il échouerait.
- **Les refus de la notation sont exhaustifs et nommés** : le zéro refusé à la lecture **et** omis à l'écriture, les trois nombres qui n'en sont pas, les cinq bonus inconnus, le mot dit deux fois, et le cas tordu `gives-crystal--1` avec son commentaire qui explique pourquoi il tombe là et pas ailleurs.
- **Le compilateur fait une partie du travail**, et c'est la meilleure preuve de généricité : une clé neuve dans `TerrainGives` casse la compilation jusqu'à ce qu'elle ait son mot dans la notation.

## Ce que je recommande

1. **Corriger la ligne du validateur dans `STORY-3.12 §Les tests`** *(constat 1)* — la story est le seul document qui mente encore.
2. **Corriger le doute n° 2 du compte rendu** *(constat 3)* : le compilateur tient ce que le développeur croyait non tenu, avec les deux erreurs ci-dessus comme preuve.
3. **Écarter ou noter le constat 2** — un seul lecteur de « qui tient cette case » serait plus propre, mais rien ne le demande aujourd'hui. Si on l'écarte, l'écrire ici avec la raison.
4. **Trier le dossier non suivi `Docs/commandes/`** avant de committer : il n'appartient pas à cette story.

*Rien n'a été modifié, rien n'est stagé, rien n'est commité. Les cinq fichiers cassés pour les mesures ont été restitués depuis des copies gardées hors du dépôt et vérifiés par empreinte (`sha256sum -c` : cinq « Réussi »), les scripts jetables sont supprimés, et la partie d'essai `matches/2026-10-21T15-36-02-935Z` est effacée — la table de jeu ouverte redevient donc celle qui l'était avant la relecture, et **aucun curseur de rejeu n'a été reposé** : `npm run replay -- full` n'a écrit que dans la partie d'essai.*
