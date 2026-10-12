# Compte rendu — STORY 3.11 · Donner de l'armure, et l'effet de zone

## Statut : ✅ **DONE** — relecture close le 2026-10-12

*Écrit le 2026-10-11 à la fin du développement, **repris le 2026-10-12** après la relecture : **les treize défauts sont traités**, le détail est dans la section « Ce que la relecture a trouvé ». Rien n'est commité, rien n'est staged.*

## ⚠️ Ce qui reste ouvert

**Rien.** Le dernier point ouvert — le prix de **Bois dur** — a été tranché : l'utilisateur a confirmé les deux prix **à l'essai** le 2026-10-12, *« pour l'instant on reste à 4, on verra bien »*. Donc *Futaie* à 4 et *Bois dur* à 1, et on les regarde en jouant.

Les trois décisions de conception ont été prises pendant la discussion, et la quatrième — comment une carte dit **de quel terrain** elle parle — est partie dans la story [3.16](./STORY-3.16-un-terrain-porte-son-nom.md), qui attend ton arbitrage.

## En une phrase

Une carte peut **donner un jeton d'armure**, et un effet peut toucher **plus d'une case à la fois** — et quatre vraies cartes s'écrivent avec ça, sans une ligne de code à elles.

## Les décisions prises pendant la discussion

| | La décision | Ce qu'elle a changé |
|---|---|---|
| **1** | **la zone est une forme et une portée** | un simple nombre a été essayé et abandonné : `zone: 1` qui nomme neuf cases ne se lit pas, et il fermait la porte aux ensembles de 4 ou 16 cases, qui sont des formes |
| **2** | **l'Animation sort de la story** | elle demande qu'une carte sache dire *« un bois »*, et le moteur ne connaît aucun nom de terrain (ADR-05) → story **3.16** |
| **3** | **Bois dur reste à 1, Futaie passe de 3 à 4** | j'avais recommandé Bois dur à 2 : à 2, la Futaie devient cinq fois plus efficace par bois et Bois dur ne se joue plus. Mauvaise recommandation, corrigée |

## Les fichiers livrés

### Le moteur — ce qui est neuf

| Le fichier | Ce qui change |
|---|---|
| `cards/effect.ts` | l'effet **`armor`** — `to`, `count` — et le type **`Zone`** |
| `cards/target.ts` | **`squaresOfZone(zone, around, aiming)`** : la géométrie de la zone, lue sur un plateau **vide** |
| `match/spell.ts` | le cas `ARMOR`, et l'aide `over(choix, zone)` qui dit quelles cases un effet touche — employée par `summon`, `ground`, `raze` et `armor` |
| `match/event.ts` · `match/text.ts` | **`armorGiven`** — `id`, `square`, `now` |
| `cards/problems.ts` | ce qu'une zone peut dire *(`zoneOf`)*, et **la zone répond à la place du choix sur un seul point** : *ce que l'effet touche*. Le **numéro** du choix est vérifié dans tous les cas, avant que la zone ait la parole |
| `cards/index.ts` · `match/index.ts` | les exports |

### Les cartes — de vraies cartes, pas des cartes d'essai

| Le fichier | Les cartes |
|---|---|
| `packages/cards/priest.json` | **Onction** `anointing`, 1 blanc — un jeton à une unité amie, **le héros compris** |
| `packages/cards/druid.json` | **Écorce** `bark`, 2 blancs — un jeton sur tout un carré de trois sur trois · **Bois dur** `hardwood`, 1 blanc — **une** case vide voisine d'un de tes minions · **Futaie** `grove`, 4 blancs — **toutes** les cases vides voisines, d'un coup |
| `packages/cards/package.json` · `scripts/check-cards.ts` · `scripts/match.ts` | les deux fichiers entrent dans la liste que le validateur et les commandes lisent |

### La documentation

| Le fichier | Ce qui change |
|---|---|
| `Docs/moteur/reference.md` | §5 — `armorGiven` ; §6 — l'effet `armor`, et une section neuve sur la zone ; §8 — treize effets, quarante-cinq événements |
| `.claude/rules/language.md` | les mots neufs, dans le même commit |
| `Docs/classes.md` | les deux prix, **qui les a tranchés**, et **Bois dur réécrit** : sa phrase d'origine était du charabia |
| `Docs/commandes.md` | `npm run check-cards` lit **cinq** fichiers et non trois — le tableau de résumé, la phrase et le bloc de sortie recopié |
| `simulation/cards.json` | les quatre cartes neuves, pour qu'une partie du terminal puisse les distribuer |

⚠️ **Et trois fichiers que ce compte rendu avait oublié de déclarer** *(relevé par la relecture, ajouté le 2026-10-12)* :

| Le fichier | Ce qui change | Est-ce de cette story ? |
|---|---|---|
| `.claude/rules/parler-clair.md` | une **entrée de règle neuve** : *« une carte qui rase »* → *« une carte qui détruit un terrain »*. Le verbe sans son objet veut dire *se raser* | **oui** — l'utilisateur l'a demandée pendant la discussion de cette story |
| `Docs/PRD.md` | deux lignes. §3.1, *« une carte qui rase »* corrigé au passage ; §5, la ligne de l'armure du héros **alignée sur le §6.2** *(le 2026-10-12, défaut 13)* | la seconde, oui ; la première est le ménage de la règle ci-dessus |
| `planning-artifacts/EPIC-03-cartes.md` | la ligne **3.11** renvoie à la story et dit que l'Animation en sort ; la ligne **3.16** est ajoutée ; la ligne **3.14** est réécrite — elle attribuait à l'utilisateur une décision qu'il n'a pas prise | **non pour la 3.14.** C'est du ménage profité de l'occasion, et il aurait dû être annoncé |

## Les mesures, prises en dernier le 2026-10-12

**Après la relecture.** Les chiffres d'avant *(1620 tests, 2999 instructions)* sont périmés et remplacés ici.

| La commande | Avant *(commit `a350f58`)* | Après |
|---|---|---|
| `npm test` | 1590 tests, 40 fichiers | **1645 tests, 40 fichiers** — soit **+55** |
| `npm run coverage` | 100 % | **100 %** — 3001 instructions · 2028 branches · 453 fonctions · 2583 lignes |
| `npm run typecheck` | 0 | **0** |
| `npm run typecheck:engine` | 0 | **0** |
| `npm run check-cards` | 3 fichiers propres | **5 fichiers propres, 32 cartes** — generic 16, hunter 6, mage 6, **priest 1, druid 3** |

Les tests sont comptés avec `npx vitest run --reporter=json`, pas avec `grep`. Par fichier : `match/spell.test.ts` **103**, `cards/problems.test.ts` **66**, `cards/target.test.ts` **32**, `packages/cards/classes.test.ts` **28**.

⚠️ **Et ces trois adresses ont changé le 2026-10-12** : les dix-neuf vérifications du validateur ont quitté `match/spell.test.ts` pour `cards/problems.test.ts`, et `squaresOfZone` a reçu ses propres tests dans `cards/target.test.ts`. C'est le défaut 10 — *le test est à côté de ce qu'il teste*.

## Casser le code exprès, pour voir si un test s'en aperçoit

**Dix-huit lignes cassées, une par une.** Treize faisaient échouer un test tout de suite ; cinq ne faisaient échouer personne, et c'est ce qui les rendait intéressantes. Quatre ont reçu le test qui manquait, la cinquième était du code mort et a été retirée. **Aujourd'hui, dix-sept des dix-huit font échouer un test.**

Une à la fois : on l'applique, on lance toute la suite, on remet le fichier depuis une copie de référence prise sur un arbre **vérifié vert**. Les fichiers ont été confrontés à la copie à la fin : tous identiques. ⚠️ **Et c'est toujours un test qui s'en aperçoit, pas le compilateur.**

Les quatorze premières lignes ont été mesurées le **2026-10-11**, sur une suite de 1620 tests ; les deux dernières le **2026-10-12**, sur 1645. Les comptes d'une ligne ancienne sont donc ceux de la suite de la veille — le *79*, en particulier, serait plus élevé aujourd'hui.

| La ligne cassée | Tests qui échouent | Mesurée le |
|---|---|---|
| une carte donne toujours **un** jeton, quoi qu'elle imprime | 1 | 2026-10-11 |
| une case vide de la zone **arrête** tout l'effet | 1 | 2026-10-11 |
| un effet **sans** zone ne touche rien | 79 | 2026-10-11 |
| la zone est filtrée du point de vue du **camp d'en face** | 5 | 2026-10-11 |
| la case choisie est **hors** de sa propre zone | 4 | 2026-10-11 |
| le `whose` de la zone est ignoré : elle touche les deux camps | 3 | 2026-10-11 |
| les conditions de la zone sont ignorées | 3 | 2026-10-11 |
| le `role` de la zone est ignoré : elle touche le héros aussi | 1 | 2026-10-11 |
| la zone s'étend **une case plus loin** | 1 | 2026-10-11 |
| ce que la zone touche n'est **jamais** jugé | 5 | 2026-10-11 |
| une zone peut être un **rayon**, sans direction à suivre | 1 | 2026-10-11 |
| n'importe quelle distance est acceptée pour une zone | 1 | 2026-10-11 |
| une carte peut donner **zéro** jeton | 1 | 2026-10-11 |
| **`mustBeEmpty` lit le choix au lieu de la zone** | **0 → 2** | 2026-10-11 |
| **`mustCarryGround` lit le choix au lieu de la zone** | **0 → 1** | 2026-10-11 |
| **`mustShelterNobody` lit le choix au lieu de la zone** | **0 — et c'était du code mort** | 2026-10-11 |
| **la zone est lue sur le vrai plateau au lieu d'un plateau vide** | **0 → 3** | 2026-10-12 |
| **la zone est filtrée sur le plateau imprimé au lieu du plateau en vigueur** | **0 → 1** | 2026-10-12 |

### Les trois qui passaient inaperçues, et ce qu'elles ont appris

**Aucun test ne jouait une carte dont la ZONE doit porter la condition.** Les trois aides qui exigent *« une case vide »*, *« une case qui porte du terrain »* et *« une case qui n'abrite personne »* lisaient la zone, et rien ne le prouvait.

- **`mustBeEmpty` et `mustCarryGround` sont des cas réels** : une carte qui invoque sur toute une zone — l'*Animation* — et un incendie qui brûle plusieurs bois. Deux tests écrits, et les deux lignes recassées pour le vérifier : **elles font échouer un test maintenant**.
- **`mustShelterNobody`, non.** `lay` est le seul effet qui l'exige, et `lay` **ne porte pas de zone** : poser neuf objets d'un coup n'est pas une carte qu'on veut, parce qu'un second objet remplacerait le premier en silence. Lire la zone là était **du code mort**, et je l'ai retiré plutôt que d'écrire un test pour une carte impossible.

### Les deux dernières, trouvées par la relecture le 2026-10-12

Je les avais **déclarées** comme des trous dans ce compte rendu, sans écrire les tests. La relecture a mesuré que les deux lignes pouvaient être cassées sans que rien ne bronche. Les deux ont maintenant leur test, et les deux ont été recassées pour le vérifier.

- **Une zone est de la pure géométrie.** `squaresOfZone` lit la forme sur un plateau **vide** : un effet ne voyage pas jusqu'à sa case, il la touche. Remplacer ce plateau vide par le vrai → **3 tests échouent**. Le test qui compte est dans `cards/target.test.ts` : un garde se tient sur d5, qui arrête les rayons, et d6 **juste derrière lui est touché quand même**. ⚠️ **Ça ne se voit qu'à partir de la portée 2** — à portée 1 il n'y a rien « entre » —, et aucune carte du dépôt n'a de zone aussi large.
- **Une zone est filtrée sur le plateau en vigueur**, comme le clic d'un joueur l'est (ADR-15). Remplacer `boardInForce(match)` par le plateau brut dans `over()` → **1 test échoue** : un archer ennemi tient e4, une carte lui pose `controlsNothing`, et la zone qui demande *une case non contrôlée* prend e4. Huit cases sans la dissipation, neuf avec.

## Ce que j'ai vérifié moi-même, et comment

- **Les quatre cartes passent le validateur**, et `npm run check-cards` les lit depuis `packages/cards/` : 5 fichiers, aucun problème.
- **Les trois mécaniques sont jouées pour de vrai** dans `spell.test.ts` : l'Onction donne un jeton, **un coup le reprend et l'unité survit** *(l'événement `armorLost` le dit, et le garde est toujours debout)*, deux Onctions font deux jetons, l'Écorce arme les quatre amis d'un carré **héros compris** et **rien** à l'ennemi qui s'y trouve, la Futaie pose six bois sur les six cases vides autour du minion et **rien** sous les unités.
- **L'ordre dans la zone ne peut plus changer sans qu'un test échoue** : quatre jetons, quatre événements, et le test lit les noms des cases — `e3`, `c4`, `d4`, `d5`, du plus petit numéro au plus grand. Une partie rejouée donne donc toujours le même ordre.
- **Le bord du plateau** : une Écorce sur a1 ne touche que a1 et b2, et ne casse rien.
- **Une Écorce qui ne touche personne** : la carte est jouée, les cristaux partent, et **rien n'est dit**. C'est écrit dans un test, pour que ce soit un choix et non un oubli.

## Ce que je demandais au relecteur de regarder — et ce qu'il a trouvé

Les cinq points que j'avais soulignés, et leur sort. **Le relecteur en a trouvé treize ; les cinq miens ne couvraient que trois d'entre eux.**

| Ce que je soulignais | Ce que la relecture en a fait |
|---|---|
| **1** le défaut de conception trouvé par un test — le choix et la zone ne parlent pas de la même chose | **un bloquant juste à côté** : avec une zone, le validateur sautait les deux vérifications du **numéro** du choix. Une carte avec `to: 7` passait et cassait la partie en jeu. Corrigé, et un test le joue |
| **2** `over()` lit le plateau en vigueur, et aucun test ne le prouve | **confirmé, et réparé** : la ligne pouvait être cassée sans que rien ne bronche. Un test la tient *(défaut 11)* |
| **3** une zone est de la pure géométrie, et ça ne se voit pas encore | **confirmé, et réparé** : un test le montre maintenant, à la portée 2 *(défaut 11)* |
| **4** `coverage` et `zone` portent tous deux une forme et une portée | **rien à signaler** |
| **5** Bois dur demande deux choix, faute d'un mot pour *« voisine de n'importe lequel de tes minions »* | **lecture confirmée** par le relecteur, qui a joué la carte |

## Ce que la relecture a trouvé, et ce que c'est devenu

**Treize défauts : 2 bloquants · 5 majeurs · 6 mineurs. Les treize sont traités.** Le rapport est [REVIEW-STORY-3.11](./REVIEW-STORY-3.11.md).

| | Le défaut | Ce qui a été fait |
|---|---|---|
| **1** 🔴 | avec une zone, le validateur sautait les vérifications du **numéro** du choix | les deux vérifications sont lues **quoi qu'il arrive**, et un test joue les quatre effets qui portent une zone |
| **2** 🔴 | **aucun test n'importait les vrais fichiers de cartes** | `packages/cards/classes.test.ts` les lit et joue les quatre cartes ; retirer `druid.json` de `check-cards.ts` fait maintenant échouer un test |
| **3** 🟠 | la story se trompait sur la géométrie d'une zone — 25 au lieu de 17 | la story est corrigée et **mesurée** ; quatre tests dans `spell.test.ts`, quatre de plus dans `cards/target.test.ts` |
| **4** 🟠 | `summon` et `raze` avec une zone n'étaient joués par aucun test | deux tests les jouent : la forme de l'*Animation*, et celle d'un incendie qui brûle quatre bois |
| **5** 🟠 | le plafond de portée ne s'appliquait pas à une zone | **il s'applique** : `zoneOf` reçoit les réglages, et `CardRules` traverse `spellOf` → `effectOf` → `zoneOf` |
| **6** 🟠 | `Docs/commandes.md` disait encore *« les trois fichiers »* | corrigé aux trois endroits. ⚠️ **Le titre de `scripts/card-report.test.ts` était annoncé corrigé ici alors qu'il ne l'était pas** — relevé par la troisième passe, corrigé le 2026-10-12. Une correction annoncée et non faite est pire que la faute |
| **7** 🟠 | trois fichiers de documentation changés et non déclarés | déclarés, dans un tableau à eux, avec ce qui relève de cette story et ce qui n'en relève pas |
| **8** 🟡 | deux prix présentés comme tranchés sans dire par qui | la *Futaie* à 4 est tranchée **par l'utilisateur** le 2026-10-11. Et il a **confirmé les deux prix à l'essai** le 2026-10-12 : *« pour l'instant on reste à 4, on verra bien »*. Les deux ⏳ sont donc levés, en gardant son *pour l'instant* |
| **9** 🟡 | les quatre cartes absentes de `simulation/cards.json` | ajoutées |
| **10** 🟡 | les tests du validateur écrits loin de ce qu'ils jugent | les dix-neuf vérifications sont passées dans `cards/problems.test.ts`, et `squaresOfZone` a ses tests dans `cards/target.test.ts` |
| **11** 🟡 | deux décisions écrites partout et tenues par rien | les deux ont leur test, et les deux lignes ont été recassées pour le prouver |
| **12** 🟡 | quatre lignes enfreignant `parler-clair.md`, dont l'entrée que cette story venait d'ajouter | les quatre réécrites |
| **13** 🟡 | le §5 du PRD parlait d'armure *« temporaire »*, là où le jeton n'a pas de date | la ligne du §5 est alignée sur le §6.2, et la phrase de la story qui disait *« exactement ce que dit le PRD »* est nuancée |

## Les écarts par rapport à la story

| L'écart | Pourquoi |
|---|---|
| **la zone porte ses propres mots** *(`what`, `whose?`, `role?`, `must?`)*, là où la story disait que le choix filtrerait | la story se trompait, et les deux cartes qu'elle nomme le prouvent. Corrigé dans la story **avant** de coder |
| **le validateur lit la zone à la place du choix** pour *ce que l'effet touche* — `aims`, `mustBeEmpty`, `mustCarryGround` — **et seulement pour ça** : le **numéro** du choix est lu dans tous les cas | sans ça, l'Écorce et la Futaie sont **refusées**. Trouvé par un test, pas par moi. ⚠️ Et c'est la version **sans** cette limite qui a produit le bloquant 1 : écrite *« la zone répond à la place du choix »*, elle m'a fait sauter la lecture du numéro |
| **`mustShelterNobody` ne lit pas la zone** | `lay` n'en porte pas : c'était du code mort |
| **Bois dur ajouté**, qui n'était pas dans la story | la story nomme l'Onction, l'Écorce et la Futaie. Bois dur est dans le même kit, et il coûtait une ligne de données |
| **`Docs/classes.md` : la phrase de Bois dur réécrite** | *« il arrête les projectiles, on y passe, et il ne s'en va pas »* ne voulait rien dire. Elle dit maintenant les trois choses séparément |
| **une ligne de `planning-artifacts/EPIC-03-cartes.md` qui ne relève pas de cette story** *(ajouté le 2026-10-12)* | la ligne **3.14** attribuait à l'utilisateur une décision qu'il n'a pas prise. Je l'ai corrigée en passant. La correction est bonne, mais elle aurait dû être annoncée, et elle ne l'était pas |

## Ce qui n'a pas été fait

- **L'Animation** — story [3.16](./STORY-3.16-un-terrain-porte-son-nom.md), avec la décision qui la débloque.
- **Les autres cartes du kit blanc du Druide** : *Racines* demande un changement qui ne retire que **le pas** *(le `snare` du glossaire, pas encore écrit)* ; le *Gardien du bosquet* est un pouvoir qui pose du terrain — **il est écrivable aujourd'hui**, et il n'est pas dans cette story.
- **Retirer plus d'un jeton d'un coup.** Le PRD l'ouvre *(§6.2)*, aucune carte ne le demande, le moteur en retire un.
- **Une zone qui ne part pas d'une case** — *« toutes tes unités »*, *« tout le plateau »*. Aucune carte ne le demande.
- **Le prix de la carte qui détruit un terrain**, qui règle tout le kit. Elle n'existe pas encore, et c'est la 3.16 qui la débloque.
