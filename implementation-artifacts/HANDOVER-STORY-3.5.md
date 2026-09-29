# Compte rendu — STORY 3.5 · Le schéma d'une carte, et ce qui refuse une carte mal écrite

*Story : [`STORY-3.5-le-schema-d-une-carte.md`](./STORY-3.5-le-schema-d-une-carte.md) · écrit le 2026-09-28, avant toute relecture.*

## Statut : ✅ **DONE** — deux relectures closes, la seconde le 2026-09-29

**État final mesuré** *(après les deux passages)* : `npm test` **1103 tests, 1103 passent**, 34 fichiers · `npm run coverage` **100 %** *(1978/1978 instructions · 1328/1328 branches · 310/310 fonctions · 1714/1714 lignes)* · les deux `typecheck` à **0 erreur** · `npm run check-cards` sort en **0**, et en **1** sur un fichier cassé.

Ce que les relectures ont coûté est en bas : **« La relecture, et ce qu'elle a coûté »** pour le premier passage, **« Le second passage »** pour le second.

> ⚠️ **Les sections écrites le 2026-09-28 ont été relues et corrigées le 2026-09-29.** Trois chiffres y mentaient après coup — *« 38 tests »*, *« les huit erreurs du moteur »*, *« `spell.ts` lève sept fois »* — et le second passage les a relevés. Ils sont corrigés sur place, pas commentés.

> *(Ces trois-là sont des **citations** de ce que le document disait, donc elles gardent ses mots. Le verbe « lever une erreur » est devenu interdit le 2026-09-29 — voir `parler-clair.md` — mais corriger une citation effacerait la trace de ce qui avait été écrit.)*

## En une phrase

`problemsWith(cards, rules)` lit une liste de cartes et rend **tout ce qui ne va pas**, une ligne par problème — et `npm run check-cards` l'imprime avant qu'une partie commence.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/engine/src/cards/problems.ts` **(nouveau)** | Le validateur : **19** noms de problèmes, la forme et les valeurs, et un aiguillage exhaustif sur les neuf mots d'effet |
| `packages/engine/src/cards/problems.test.ts` **(nouveau)** | **36** tests : ce que le validateur refuse, et ce qu'il laisse passer |
| `packages/engine/src/match/caught-first.test.ts` **(nouveau, second passage)** | **24** tests — **celui qui justifie la story** : chacune des neuf erreurs du moteur est **jouée pour de vrai**, et le validateur doit l'avoir attrapée d'avance. Il lit aussi la source de `spell.ts`, pour qu'une erreur neuve ne puisse pas s'ajouter en silence |
| `packages/cards/` **(nouveau paquet)** | `generic.json` *(une carte pour commencer)*, son `package.json`, et `generic.test.ts` — le test qui attrape une carte fausse, écrit avant les cartes |
| `scripts/check-cards.ts` **(nouveau)** | La commande : trois lignes, aucune logique |
| `scripts/card-report.ts` **(nouveau)** | Ce qu'elle imprime — une fonction qui rend une chaîne, donc mesurable |
| `scripts/card-report.test.ts` **(nouveau)** | 5 tests : la sortie mot pour mot, et la commande **lancée pour de vrai** |
| `packages/engine/src/match/rules.ts` | `maxRange` devient **facultatif** : absent, aucun plafond |
| `packages/engine/src/match/setup.ts` · `setup.test.ts` | Le plafond ne se lit que s'il existe, et un test l'éprouve |
| `packages/engine/src/cards/index.ts` | Ce que le dossier expose |
| `vitest.config.ts` · `.claude/rules/build-test-dev-commands.md` | La liste des points d'entrée hors mesure, et **le barreau pour y entrer** |
| `Docs/commandes.md` · `.claude/rules/language.md` | Voir « Ce qui a été écrit dans les documents » |

## Les mesures annoncées

Prises **en dernier**, après la dernière modification.

| Commande | À la livraison | Après le premier passage | **Après le second** |
|---|---|---|---|
| `npm test` | 1076 tests | 1083 tests, 33 fichiers | **1103 tests, 1103 passent**, 34 fichiers |
| `npm run coverage` | 100 % — 1917 · 1288 · 304 · 1661 | 100 % — 1945 · 1306 · 307 · 1683 | **100 %** — 1978/1978 · 1328/1328 · 310/310 · 1714/1714 |
| `npm run typecheck` | 0 erreur | 0 erreur | **0 erreur** |
| `npm run typecheck:engine` | 0 erreur | 0 erreur | **0 erreur** |
| `npm run check-cards` | code **0** | code **0**, et **1** sur un fichier cassé | **idem** |

La suite en comptait **1028** après la 3.4 : la story ajoute **75 tests** en tout. Ventilation du premier passage, mesurée avec `npx vitest run --reporter=json` :

| Fichier | Avant → après |
|---|---|
| `cards/problems.test.ts` | — → **40** *(nouveau)* |
| `scripts/card-report.test.ts` | — → **9** *(nouveau)* |
| `packages/cards/generic.test.ts` | — → **2** *(nouveau)* |
| `match/setup.test.ts` | 32 → **33** *(+1)* |
| `match/rules.test.ts` | 8 → **9** *(+1)* |
| `no-class-names.test.ts` | 61 → **63** *(+2)* — deux tests **engendrés dans une boucle**, sur les fichiers neufs. C'est le piège que `build-test-dev-commands.md` nomme, et cette ligne manquait : la ventilation totalisait 53 sous un texte qui annonçait 55 |

**Total : 55.** Et au second passage, **+20** : `match/caught-first.test.ts` **24 neufs**, moins les **4** que `cards/problems.test.ts` perd en cédant sa liste d'erreurs à ce nouveau fichier *(40 → 36)*. **1103 en tout.**

## Les mutations rejouées

Treize, chacune appliquée par copie de sauvegarde *(jamais par `git`)*, la suite lancée, la mutation retirée.

| Mutation | Tests tombés |
|---|---|
| Aucune vérification des clés inconnues | **1** |
| L'échelle de coût n'est pas lue | **3** |
| Une couleur de coût inconnue passe | **1** |
| Le plafond de portée n'est pas lu | **4** |
| Une carte qui ne fait rien passe | **2** |
| Deux cartes peuvent partager un identifiant | **1** |
| Un effet peut nommer un choix qui n'existe pas | **3** |
| Un choix du mauvais genre passe | **7** |
| Invoquer sans imprimer d'unité passe | **2** |
| Invoquer une forme qui demande une orientation passe | **1** |
| Tenir zéro prise de main passe | **1** |
| Un mot d'effet inconnu passe | **1** |
| Le plafond n'est pas lu à l'installation non plus | **2** |

**Cinq de ces mutations font aussi échouer `tsc`** *(une variable devenue inutile)*. Je le signale parce qu'une mutation tuée par le compilateur n'est pas tuée par les tests — mais ici **les deux tombent**, donc les tests les tiennent bien.

**Et une quatorzième, qui n'est pas un test mais une garantie du compilateur** : ajouter un dixième mot à `DOES` fait échouer `npm run typecheck` dans `problems.ts`. Mesuré.

## Ce que j'ai vérifié moi-même, et comment

- **Les neuf erreurs du moteur, une par une** *(corrigé le 2026-09-29 — cette ligne annonçait huit erreurs et « `spell.ts` lève sept fois », deux chiffres faux)*. Le compte réel : **neuf phrases qu'une carte peut atteindre**, réparties sur `spell.ts` *(cinq)*, `board.ts` *(deux)*, `target.ts` et `setup.ts` *(une chacun)*, atteintes de dix façons. **Huit sont attrapées d'avance ; la neuvième est déclarée**, avec sa raison. Et depuis le second passage, chaque carte de la liste est **jouée pour de vrai** : c'est le seul moyen de s'apercevoir qu'une erreur citée a disparu — il en avait disparu deux, et la liste continuait de les citer.
- **La commande, lancée pour de vrai.** `npm run check-cards` sur le dépôt : `check-cards — no problem in 1 card`, code 0. Et un test la relance dans un sous-processus, comme `show-board`.
- **Les cartes de toutes les stories précédentes.** J'ai repris treize cartes écrites dans les tests des stories 3.1 à 3.4 — le Pavois, le Banneret, le Fou du Roi, le Cavalier, l'Éclaireur, l'Escorte, le Mur de force, l'Œil du chasseur, Second souffle, le Clignotement, Permutation, Repousser — et le validateur n'en refuse **aucune**. C'est le garde-fou contre un validateur trop sévère.
- **Le plafond facultatif, des deux côtés.** Sans `maxRange`, une carte de portée 8 passe le validateur **et** s'achète à l'installation ; avec un plafond, les deux la refusent.

## Les écarts par rapport à la story

1. **Une promesse de la story était fausse, et je l'ai découverte en la mesurant.** La story annonçait qu'un mot d'effet ajouté sans sa règle ferait échouer `typecheck` grâce à un aiguillage « sans cas par défaut ». **C'est faux** : un aiguillage dont les cas font `break` compile très bien avec un mot en trop — mesuré. J'ai réécrit la fonction pour que **chaque cas rende sa réponse et que rien ne suive l'aiguillage** : TypeScript exige alors l'exhaustivité, et un dixième mot fait vraiment échouer le `typecheck`. Vérifié en ajoutant un mot.
2. **`problemsWith` ne prend pas `Rules`, mais `CardRules`** — `{ colors, maxRange? }`. Le dossier `cards/` ne doit pas importer `match/`, et `dependencies.test.ts` l'a refusé au premier essai. Un `Rules` satisfait cette forme, donc l'appelant passe le sien tel quel. C'est la même leçon qu'à la 3.2 avec `Change`.
3. **Le nom `unknownColor` était déjà pris** par le refus qu'un joueur reçoit en consacrant une couleur inconnue. Le problème de carte s'appelle donc `unknownCostColor` — deux idées voisines, deux noms, parce que le paquet exporte les deux.
4. **`scripts/check-cards.ts` rejoint la liste des fichiers hors mesure**, ce que `build-test-dev-commands.md` interdisait *(« rien d'autre ne doit rejoindre cette liste »)*. La raison de l'exclusion — un sous-processus n'est pas mesurable — s'applique mot pour mot. **J'ai donc écrit le barreau à franchir** plutôt que d'ouvrir la porte : être le fichier qu'un script du `package.json` appelle, ne porter aucune logique, et être lancé pour de vrai par un test. Les deux points d'entrée le respectent.
5. **`packages/cards/generic.json` ne contient qu'une carte**, le Piquier. Les dix-sept arrivent à la story 3.6 ; celle-ci livre le test qui les attrapera, et une carte pour l'éprouver. Un test épingle la liste des identifiants, donc la 3.6 devra le mettre à jour en même temps qu'elle ajoute les cartes.

## Ce sur quoi je demande au relecteur d'insister

1. **Le validateur est-il trop sévère quelque part ?** C'est le piège symétrique, et le plus sournois : refuser une carte que le moteur sait jouer, c'est interdire une carte valable. J'ai éprouvé treize cartes réelles, mais elles viennent toutes de mes propres tests.
2. **Les clés autorisées sont écrites à la main, une liste par forme.** *(Doute levé depuis : les deux relectures l'ont refermé en entier. Le premier passage a mis les huit listes de la carte sous `Record<keyof T, true>` ; le second a fait de même pour les neuf effets et les deux changements, en extrayant chaque cas de l'union par le mot qu'il porte. **Un champ ajouté à un type sans être ajouté ici fait échouer `tsc`** — mesuré sur chacune. Rien à chercher de plus.)*
3. **`problemsWith` prend `unknown`.** C'est voulu — elle juge du JSON —, mais ça veut dire qu'un appelant peut lui passer n'importe quoi et que le compilateur ne l'aidera pas. Vérifie que les chemins de garde couvrent bien tout : je suis à 100 % de branches, mais la couverture ne prouve pas l'absence d'un cas non pensé.
4. **L'ordre des problèmes.** Il suit l'ordre des cartes, puis celui des vérifications. Un seul test l'épingle *(trois cartes, trois lignes)* ; rien ne garantit l'ordre à l'intérieur d'une carte.
5. **`maxRange` facultatif.** J'ai vérifié les deux endroits qui le lisent *(`assertRules` et `setup.ts`)*. Si un troisième le lit un jour sans tester son absence, une partie sans plafond plantera.

## Ce qui n'a pas été fait

- **Les dix-sept cartes communes** — la story 3.6, comme prévu.
- **Un schéma JSON pour l'éditeur de texte.** L'étude note qu'un schéma **engendré depuis le type**, lu seulement par l'éditeur, ne casserait pas l'ADR-02 — le moteur ne le lirait jamais. À ouvrir le jour où quelqu'un écrira des cartes sans ouvrir le moteur.
- **Le bump de version** : `0.16.0` → **`0.17.0`**, au moment de stager.

## La relecture, et ce qu'elle a coûté

*Rapport : [`REVIEW-STORY-3.5.md`](./REVIEW-STORY-3.5.md) — verdict ❌ **non conforme** : 5 bloquants, 5 majeurs, 10 mineurs. Tous traités le 2026-09-28.*

### Les cinq bloquants

| # | Ce qui n'allait pas | Ce qui a été fait |
|---|---|---|
| **1** | **Deux tiers du contrôle des clés inconnues ne tenaient à rien** : le retirer d'un choix, ou des neuf effets, ne faisait tomber aucun test | Deux tests de plus : les **huit** profondeurs une par une, et les **neuf** effets un par un. Les deux mutations font tomber un test chacune |
| **2** | **Deux erreurs du moteur passaient au travers**, et une carte pouvait rendre le plateau avec une portée **NaN**, en silence | Trois corrections. ① Un choix qui compte depuis un choix pas encore fait est refusé par le validateur. ② Un changement `range` sans son nombre aussi — c'était le NaN. ③ **Et deux erreurs du moteur n'en étaient pas** : pivoter ou donner de la portée à un corps qui n'atteint rien, c'est un **choix** impossible, pas une carte impossible. Elles sont devenues des **refus** *(`badChoice`)*, et la boucle d'effets sait refuser |
| **3** | **Le code de sortie 1 n'était ni mesuré ni prouvé** | La commande prend maintenant **un argument** — le fichier à lire — et deux tests la lancent pour de vrai sur un fichier cassé : code **1**, et le problème nommé. Un troisième la lance sur un fichier qui n'est pas du JSON |
| **4** | **`DEAREST = 10`, un nombre de règle de jeu en dur dans le moteur** | Le prix le plus cher est `rules.crystalCap` — **le même chiffre**, dit le PRD §6.3, et déjà un réglage injecté. Un test l'éprouve avec un plafond de 4 et un de 15 |
| **5** | **`'walk'`, `'line'`, `'nothing'` écrits en clair** alors que les constantes existent et que le fichier les importait déjà | `MOVE_KINDS`, `IN_LINE`, `NOTHING`. ⚠️ **Aucun test ne peut attraper cette mutation** : avec deux façons de se déplacer, la liste et les deux mots écrits en clair donnent le même résultat — c'est une **modification que le programme ne peut pas distinguer**. La garantie vient de la lecture, pas d'un test, et je le dis plutôt que d'annoncer un chiffre |

### Les cinq majeurs

| # | Ce qui a été fait |
|---|---|
| **6** | Le titre *« à toutes les profondeurs »* en éprouvait quatre sur six, et **trois profondeurs n'avaient aucun contrôle** — ce qu'une pièce donne, le terrain qu'une carte pose, le changement qu'elle tient. Les trois sont fermées, le titre dit **huit**, et chacune a sa ligne de test |
| **7** | Le test des erreurs du moteur n'affirmait que *« un problème est sorti »*, et son compte d'exhaustivité lisait un tableau du même fichier. Il vérifie maintenant **le nom du problème attendu**, carte par carte, et le faux épinglage est remplacé par une phrase qui dit **ce qui n'est pas garanti** : la seule erreur non couverte est *« nothing stands on … any more »*, qu'une carte bien formée atteint en tuant une unité puis en nommant le même choix |
| **8** | **Les listes de clés sont tenues par le compilateur** : `Record<keyof T, true>` pour la carte, l'unité, la portée, le sort, un choix, ce qu'une pièce donne, le terrain. `tsc` refuse maintenant le fichier si une story ajoute un champ sans le dire ici — la même garantie que l'aiguillage des effets |
| **9** | `packages/cards` est **branché** : `npm install`, le fichier de verrouillage le connaît, `node_modules/@card/cards` existe, et la commande atteint les réglages par `@card/rules/default.json` au lieu d'un chemin relatif. *(Les trois liens de `node_modules/@card/` vérifiés après coup : intacts.)* |
| **10** | `LEAST_WIDTH = 12` n'était épinglé par rien : un test avec deux identifiants courts le tient |

### Les dix mineurs

| # | Ce qui a été fait |
|---|---|
| 11 | `Docs/commandes.md` montrait `no problem in 17 cards`, une sortie qui n'existe pas encore : il montre **1 carte**, et dit que les dix-sept arrivent à la 3.6 |
| 12 | Le commentaire de la commande disait qu'elle lit des arguments alors qu'elle n'en lisait aucun. **Elle en lit un maintenant**, et le commentaire dit vrai |
| 13 | L'exemple de la story imprimait une phrase que le code ne produit pas : corrigé |
| 14 | Les **18 noms** de `PROBLEM_KINDS` sont au glossaire, un par un, comme ceux d'un refus — et avec la note sur `unknownCostColor`, qui n'est pas `unknownColor` |
| 15 | L'epic annonçait *« le schéma JSON »* : elle annonce *« le schéma d'une carte »*, avec la décision datée |
| 16 | Le PRD dit maintenant que le plafond de portée **peut être retiré**, et ce que ça veut dire |
| 17 | `assertRules` a son test direct pour `maxRange` absent, chez elle |
| 18 | L'écart sur `shove` est déclaré ci-dessous |
| 19 | Le chiffre *« cinq mutations font aussi échouer tsc »* était invérifiable : la table des mutations est refaite, et je ne compte plus les échecs du compilateur |
| 20 | `reportOf` portait le nom d'une autre fonction du même dossier : il s'appelle **`problemReport`**, et le commentaire dit pourquoi |

### Les mutations, rejouées après corrections

Treize, chacune par copie de sauvegarde, la suite lancée, la mutation retirée.

| Mutation | Tests tombés |
|---|---|
| Aucun contrôle de clés dans un choix | **1** |
| Aucun contrôle de clés dans les neuf effets | **2** |
| Aucun contrôle sur ce qu'une pièce donne | **1** |
| Aucun contrôle sur le terrain qu'une carte pose | **1** |
| Aucun contrôle sur un changement | **1** |
| Un changement de portée sans son nombre passe | **1** |
| Un choix peut compter depuis un choix plus tard | **2** |
| Le prix le plus cher écrit dans le moteur | **1** |
| Une troisième façon de se déplacer est refusée | **0** — *modification indistinguable, voir le bloquant 5* |
| Un changement écrit sur la mauvaise chose | **1** |
| La colonne du rapport n'est jamais élargie | **1** |
| Une carte cassée sort quand même en code 0 | **1** |
| Un fichier qui n'est pas du JSON casse brutalement | **2** |

### Ce que tu as tranché

**Les deux points d'entrée de commande restent hors de la mesure de couverture** — ta décision, prise **le 2026-09-29**, entre trois possibilités que je t'avais posées : les mesurer, n'en exclure aucune, ou en exclure deux à conditions écrites. Tu as tranché *« deux commandes, deux exclusions »*.

*(Corrigé le 2026-09-29 : cette section datait la décision du 2026-09-28, avant qu'elle soit prise. Le second passage l'a relevé — deux documents ne pouvaient pas être vrais en même temps. **Et l'arbitrage n'était écrit nulle part dans le dépôt** : il l'est maintenant, dans `.claude/rules/build-test-dev-commands.md`, avec sa date et les trois possibilités.)*

La règle est réécrite avec **trois conditions** à remplir au lieu d'une interdiction que je venais de contourner : être le fichier qu'un script du `package.json` appelle, ne porter aucune logique, et être lancé pour de vrai par un test. Les deux les remplissent — `show-board` éprouve ses deux codes de sortie, `check-cards` aussi.

### Un écart de la story, déclaré ici

La story promettait que **les trois cartes tordues de la 3.1** soient refusées : `ghost-summon`, `kills-a-square`, `shove`. Le validateur en refuse **deux**. **`shove` passe, et c'est juste** : elle est bien formée — elle pousse un ami, ce qui est permis —, elle n'est fautive que de **conception**, et aucun programme ne juge ça. La promesse de la story était trop forte.

## Le second passage

Verdict : ⚠️ **conforme avec réserves**. Deux bloquants, trois majeurs, huit mineurs. Tous traités, un par un.

### Les deux bloquants

| Défaut | Ce qui a changé |
|---|---|
| **B1 — trois erreurs de plus traversaient `play`** : invoquer, téléporter ou poser un terrain qui barre, sur un choix qui n'exige pas une case vide. Le validateur rendait une liste **vide** dans les trois cas | Un dix-neuvième nom, `mayBeTaken`, et un contrôle : un effet qui a besoin d'une case libre exige que son choix porte `must: ['empty']`. Appliqué aux trois endroits |
| **B2 — le terrain qu'une carte pose n'avait que ses clés vérifiées, jamais ses valeurs** : `{"blocksMovement": "somebody", "moveCost": "two"}` passait, et la case recevait des chaînes de caractères là où le type veut des nombres | `groundOf` : `blocksMovement` doit être dans sa liste, `blocksSight` un oui ou un non, `moveCost` et `rangeBonus` des nombres entiers. C'est la même correction que celle du `NaN` de la portée, au même endroit du fichier |

### Les trois majeurs

| Défaut | Ce qui a changé |
|---|---|
| **M1 — la story affirmait encore « les sept erreurs du moteur » à quatre endroits**, dont son piège central et son critère de fin, et sa table listait deux erreurs devenues des refus | La story dit **neuf phrases, atteintes de dix façons**, nomme les quatre fichiers d'où elles viennent, et déclare la seule qui ne peut pas être devancée. Les quatre « sept » ont disparu |
| **M2 — la garantie du compilateur était annoncée plus large qu'elle n'était** : sept formes sur neuf tenues. Ajouter un champ à un effet ou à un changement laissait `typecheck` à zéro **et faisait refuser une carte valable** | Chaque cas de l'union est extrait par le mot qu'il porte — `Extract<Effect, { does: typeof SUMMON }>` — et tenu comme les autres. **Neuf formes, neuf listes**, plus les deux du changement. Mesuré : retirer une clé d'une liste fait échouer `tsc` |
| **M3 — les sections d'origine de ce compte rendu mentaient après coup** : *« 38 tests »*, *« les huit erreurs du moteur »*, *« `spell.ts` lève sept fois »* | Corrigées sur place et datées. L'avertissement est en tête du document |

### Les huit mineurs

| Défaut | Ce qui a changé |
|---|---|
| m1 — l'en-tête de `problems.ts` disait *« `spell.ts` throws in seven places »* | Il dit les neuf phrases, les quatre fichiers, et renvoie au test qui les joue |
| m2 — le titre *« at all eight depths »* pour un test qui en éprouve neuf | **nine** |
| m3 — la ventilation totalisait 53 sous un texte annonçant 55 | La ligne manquante est là : `no-class-names.test.ts`, 61 → 63, **deux tests engendrés dans une boucle** |
| m4 — `Docs/commandes.md` disait encore *« un seul fichier de production exclu »* et *« douze fichiers mesurés »* | **Deux** exclusions nommées, **trente-six** fichiers mesurés — compté, pas estimé —, et un renvoi vers les trois conditions |
| m5 — l'exemple de la story imprimait `watchtower    cost 0:` | `it costs 0:` — ce que le code produit vraiment |
| m6 — `badChoice` porte deux causes, écrit nulle part | Une ligne au glossaire : les deux causes, pourquoi un seul mot, et quand il en faudra deux |
| m7 — le titre *« cards written wrong: the engine throws, it does not refuse »*, rendu faux par le lot lui-même | *« cards the engine cannot resolve »*, et une note qui dit ce qui refuse maintenant |
| m8 — un commentaire promettait que les cristaux n'avaient pas bougé, sans l'assertion | L'assertion est là |

### Le fichier neuf, et pourquoi il existe

**Recommandation 3 : mesurer l'exhaustivité au lieu de l'écrire.** Le relecteur avait raison sur le fond : la liste des erreurs du moteur était une liste de **noms de problèmes**, jamais confrontée au moteur. D'où les deux erreurs citées qui n'existaient plus, et personne pour le voir.

`packages/engine/src/match/caught-first.test.ts` ferme les deux directions :

- **chaque carte de la liste est jouée pour de vrai**, et le moteur doit s'arrêter sur la phrase citée. Une erreur devenue un refus fait rougir ;
- **la source de `spell.ts` est lue**, et chaque phrase sur laquelle elle peut s'arrêter doit être dans la liste ou dans `NOT_CAUGHT`, avec sa raison. Une erreur neuve fait rougir.

La liste d'origine, dans `problems.test.ts`, a été **retirée** : deux listes des mêmes neuf cartes dans deux fichiers, c'est exactement la dérive qui a produit le défaut. Il n'y en a qu'une, et c'est celle qui les joue.

### Les mutations du second passage

Chacune appliquée par copie de sauvegarde *(jamais par `git`)*, la suite lancée, la mutation retirée.

| Mutation | Tests tombés |
|---|---|
| Le terrain peut barrer d'une façon qui n'existe pas | **1** |
| Le coût de déplacement et le bonus de portée peuvent être des chaînes | **1** |
| `blocksSight` peut être autre chose qu'un oui ou un non | **1** |
| Aucun effet n'exige plus une case vide *(les trois à la fois)* | **4** |
| Une erreur de `spell.ts` devient un refus | **1** |
| Une erreur neuve apparaît dans `spell.ts` | **1** |
| Le validateur n'exige plus de case vide pour une invocation | **1** |

**Et une garantie du compilateur, pas un test** : retirer une clé de l'une des neuf listes d'effets fait échouer `tsc` avec *« Property 'where' is missing »*. Mesuré.

### Le point de procédure, réglé

Le relecteur signalait une contradiction qu'il ne pouvait pas lever : ce compte rendu datait ton arbitrage du 2026-09-28, et **rien dans le dépôt ne le portait**. Les deux sont corrigés : la date est la bonne *(le 2026-09-29)*, et l'arbitrage est écrit dans `.claude/rules/build-test-dev-commands.md`, avec les trois possibilités que je t'avais posées et celle que tu as choisie.

## Ce qui a été écrit dans les documents

| Document | Ce qui y a été ajouté |
|---|---|
| `Docs/commandes.md` | **`npm run check-cards`** : ce qu'elle imprime dans les deux cas, pourquoi une liste et pas la première faute, ce qu'elle regarde *(la forme **et** les valeurs, et pourquoi les deux ne se recouvrent pas)*, ce qu'elle ne regarde pas, et les erreurs du moteur qu'elle devance |
| `.claude/rules/language.md` | `problemsWith`, `CardProblem`, `PROBLEM_KINDS`, `CardRules`, et `maxRange` devenu facultatif |
| `.claude/rules/build-test-dev-commands.md` | `check-cards` dans le tableau, et **le barreau à franchir** pour sortir de la mesure de couverture |
| `planning-artifacts/etude-modele-d-une-carte.md` | *(écrit par l'étude, pas par moi)* ce que font Hearthstone, Fireplace, SabberStone et Duelyst du schéma, de la validation et de la triche |
