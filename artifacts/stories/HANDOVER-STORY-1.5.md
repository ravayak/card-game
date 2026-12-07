# Compte rendu de développement — STORY 1.5 : Écrire une position en une ligne

*Rédigé le 2026-09-10 par l'agent de développement.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — 2026-09-10

Review close, ses onze constats traités. État final : **226 tests**, couverture **100 %** (394/394 · 154/154 · 106/106 · 348/348), les deux vérifications de types vertes, **zéro mutation survivante**.

## En une phrase

Une position s'écrit et se relit en une ligne — `h5:hero@upper f5:melee@lower h1:archer@lower` — et `show-board` la prend en argument, ce qui fait disparaître la position écrite en dur dans le script.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/notation.ts` | `parsePosition` et `renderPosition`, et le vocabulaire du terrain |
| `packages/engine/src/board/notation.test.ts` | **42 tests** |
| `packages/engine/src/board/index.ts` | Réexporte les deux fonctions |
| `scripts/board-views.ts` | Les trois vues de masque prennent une position · `commandFor` met un exemple entre guillemets · la position en dur a disparu |
| `scripts/board-views.test.ts` | **31 tests** *(28 avant — voir le constat 7 : j'avais écrit 22, le chiffre d'avant les corrections de la 1.4)* |
| `scripts/show-board.ts` | L'en-tête documente le nouvel argument |
| `Docs/commandes.md` | La notation, son vocabulaire, les grilles, cinq messages d'erreur nouveaux |

## Les mesures que j'annonce

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 8 fichiers, **220 tests**, tous passants |
| `npm run coverage` | **100 %** — instructions 385/385 · branches 152/152 · fonctions 105/105 · lignes 339/339 |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| Décompte des tests | mesuré avec `grep -c "^\s*it("` : 56 · 43 · **37** · 25 · 14 · 13 · 2 · **30** = **220** |
| Aucun nom de carte dans le moteur | contrôle mécanique de l'epic relancé : **aucun**, commentaires exclus |

## Ce que j'ai vérifié moi-même, et comment

**Le piège de la story est traité et prouvé.** J'ai miroité les cases **dans `parsePosition` et dans `renderPosition` en même temps** (`63 - square` des deux côtés). L'aller-retour reste parfait — c'est tout l'intérêt de la mutation — et **la suite tombe quand même**, parce que les positions sont épinglées sur du texte littéral écrit en clair dans les tests.

**Trois de mes attentes littérales étaient fausses, et les tests les ont attrapées.** C'est arrivé au premier lancement :

| Ce que j'avais écrit | La réalité |
|---|---|
| `c5:cost-2 e4:blocks-all …` | e4 est la case **28**, c5 la **34** : e4 vient d'abord |
| `d4:pikeman@lower f4:blocks-upper+cost-3` | le terrain vient **avant** les unités |
| `'h5:hé ro@upper'` → « placement malformé » | l'espace coupe le placement en deux, le message parle du mot de terrain `hé` |

Aucune n'aurait été vue par un aller-retour. C'est exactement l'argument de la story.

**Dix-huit mutations appliquées puis restaurées. Dix-huit tuées, toutes par les tests** — aucune ne s'en est tirée avec le seul concours de `tsc` :

| Mutation | Verdict |
|---|---|
| **`parse` ET `render` miroitent les cases ensemble** *(le piège)* | ✅ tuée |
| `parse` seul miroite les cases | ✅ tuée |
| les unités sont posées **avant** le terrain | ✅ tuée |
| `blocks-upper` désigne le propriétaire au lieu du camp barré *(à la lecture, puis à l'écriture)* | ✅ 2 tuées |
| `blocks-sight` est ignoré · le coût est ignoré | ✅ 2 tuées |
| le rendu omet un coût ≠ 1 · le rendu écrit toujours le coût | ✅ 2 tuées |
| un terrain qui ne fait rien disparaît au rendu | ✅ tuée |
| le rendu met les unités avant le terrain | ✅ tuée |
| deux mots de mouvement sont acceptés · un terrain écrit deux fois est accepté | ✅ 2 tuées |
| un coût négatif ou décimal est accepté · un id biscornu passe | ✅ 2 tuées |
| la vue `movement` lit le camp dans le mauvais argument | ✅ tuée |
| la position affichée n'est plus celle qu'on dessine | ✅ tuée |
| l'exemple n'est plus mis entre guillemets | ✅ tuée |

**Les vues lancées à la main**, avec leurs sorties et leurs codes :

```
$ npm run show-board sight "e4:blocks-all+blocks-sight c5:blocks-sight+cost-2"
position: e4:blocks-all+blocks-sight c5:blocks-sight+cost-2      → code 0

$ npm run show-board movement lower
the "movement" view takes 2 arguments, got 1 — for example: …    → code 1

$ npm run show-board occupied "h5:hero@red"
unknown camp "red" in "h5:hero@red": expected lower or upper     → code 1
```

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **Une case décrite deux fois comme terrain est refusée** | La story ne le disait pas. `withTerrain` **remplace** (ADR-15) — c'est juste pour le jeu, où le Sapeur érige une barricade sur un marais. Mais une *position* décrit un état : `e4:blocks-all e4:cost-2` est une contradiction, pas une mise à jour. Je refuse, avec un message qui le dit |
| **`cost-0` est accepté** | La story ne fixait pas de borne. Un entier positif ou nul, `cost-2.5` et `cost--1` refusés |
| **Un terrain sans effet s'écrit `cost-1`** | Sinon il n'aurait **rien** à écrire et disparaîtrait à la relecture, ce qui casserait l'aller-retour. Cas de bord non prévu par la story, testé |
| **`example` devient un tableau d'arguments**, plus une chaîne | Une position contient des espaces : `'occupied d4:x@lower e6:y@upper'.split(' ')` cassait le test qui rejoue chaque exemple. `commandFor()` remet les guillemets pour l'affichage, et le test appelle la vue directement |
| **La légende devient `position: <forme canonique>`** | La story disait seulement que la position en dur disparaît. Afficher ce que le moteur a **compris** montre tout de suite si ce qu'on a tapé dit ce qu'on croyait |
| **`show-board occupied` sans position ne marche plus** | Conséquence directe de l'arbitrage n°3, mais c'est une régression d'ergonomie : il faut désormais toujours taper une position, même pour un plateau vide (`""`) |

## Ce sur quoi je demande au relecteur d'insister

1. **L'id n'est pas encadré au-delà de sa forme.** `UNIT_ID` accepte lettres, chiffres, point, tiret, tiret bas — mais rien n'empêche `h5:blocks-all@upper`, une unité dont l'id est un mot du vocabulaire du terrain. Ça marche, mais c'est un piège pour la lecture.
2. ~~**`parsePosition` accepte n'importe quelle espace comme séparateur** […] testé implicitement par le test d'espacement.~~ **Faux, et c'est le constat 1 de la review.** Le seul test d'espacement n'employait que des espaces simples ; remplacer `split(/\s+/)` par `split(' ')` laissait 220/220 verts. Tranché depuis : **c'est une fonctionnalité**, une position peut s'écrire sur plusieurs lignes. Testée avec un retour à la ligne et une tabulation, documentée dans `commandes.md`.
3. **Rien ne limite la taille d'une position.** 64 placements, très bien ; 10 000 placements sur la même case aussi, le dernier gagnant pour les unités *(non — il y a le refus de doublon)*. Je n'ai pas cherché de cas pathologique.
4. **Le message d'erreur d'une unité sans camp est trompeur.** `h5:hero` donne « unknown terrain word "hero" ». C'est logique — pas de `@`, donc c'est du terrain — et le message énumère le vocabulaire, mais quelqu'un qui a juste oublié `@upper` ne verra pas tout de suite pourquoi.
5. **Je n'ai pas mesuré le coût de `parsePosition`.** Les stories 1.8 et suivantes s'en serviront peut-être dans des boucles de recherche. Chaque appel reconstruit le plateau placement par placement, donc reconstruit les quatre masques autant de fois.
6. **La forme canonique met tout le terrain avant toutes les unités.** C'est stable et testé, mais ça éloigne visuellement une unité de la case sur laquelle elle se tient. Un ordre par case aurait rapproché `c3:cost-2` de `c3:wader@lower`. J'ai choisi la simplicité de l'ordre en deux passes ; c'est discutable.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- La story reste 🔨 **EN COURS** : aucune review n'a encore été faite.
- Hors périmètre comme prévu : les formes de portée (1.6), le contrôle (1.7), l'échec (1.8). La notation ne dit **rien** de ce qu'une unité sait faire — pas de portée, pas d'orientation, pas de classe. Rien non plus sur le tour, la mana ou la main : ce n'est pas une sauvegarde de partie.


## Corrections après la review — 2026-09-10

Les onze constats de [REVIEW-STORY-1.5.md](REVIEW-STORY-1.5.md) sont traités. Aucun n'est écarté.

| # | Constat | Correction |
|---|---|---|
| 1 🟠 | `split(/\s+/)` → `split(' ')` laissait **220/220 verts**, et mon compte rendu affirmait que c'était « testé implicitement ». Ça ne l'était pas | **Tranché : c'est une fonctionnalité.** N'importe quelle espace sépare deux placements, retours à la ligne et tabulations compris, pour qu'une position longue s'écrive sur plusieurs lignes dans un test. Un test l'emploie avec `\n` **et** `\t`, `commandes.md` le dit, et le commentaire du code aussi. **Mutation rejouée : tuée** |
| 2 🟠 | La position d'exemple du script n'était épinglée par rien : le test en recopiait le littéral au lieu de l'importer, et `d4 → d5` laissait tout vert — alors que `commandes.md` la reproduit au caractère | `SAMPLE_POSITION` est **exportée**, le test l'**importe** et l'épingle deux fois : sur son texte littéral, puis sur ce qu'elle contient, case par case — c'est le test que la 1.4 avait (`is the position the legend describes`) et que j'avais laissé tomber. Il vérifie aussi que les trois vues l'offrent bien en exemple. **Deux mutations rejouées : tuées** |
| 3 🟠 | Trois traitements pour un même cas : `cost-2+cost-3` passait *(le dernier gagnant)*, `blocks-sight+blocks-sight` passait, `blocks-all+blocks-all` levait | **Tranché : un placement dit chaque chose une fois.** Les trois traits — qui est arrêté, `blocks-sight`, le coût — passent par la même garde et le même message : *« says … twice: a position describes a square, it does not update it »*. C'est l'argument qui refusait déjà `e4:blocks-all e4:cost-2`, appliqué partout. Un test le vérifie **dans un placement et entre deux**. **Trois mutations : tuées** |
| 4 🟠 | `notation`, `placement`, `position` absents du glossaire, alors que la règle exige de les y mettre dans le même commit | Les quatre entrées sont là, `canonical` comprise |
| 5 🟡 | `!Number.isSafeInteger(cost)` n'était jamais atteint en position vraie : les quatre coûts refusés échouaient tous sur l'expression régulière | `cost-99999999999999999999` ajouté — bien formé, et pourtant hors de ce qu'un nombre retient. Et `cost-9007199254740991` est accepté, ce qui fixe la borne des deux côtés. **Mutation rejouée : tuée** |
| 6 🟡 | Resserrer `UNIT_ID` survivait : `h5:-@upper` et `h5:...@upper` étaient des unités valides | **Un nom commence par une lettre ou un chiffre.** Le message le dit, un test accepte `pike_2.a` et `U1`, en refuse cinq. **Mutation rejouée : tuée**. Et le voisin que mon compte rendu soulevait — un id qui est un mot du terrain — est **épinglé** plutôt que corrigé : `e4:blocks-all@upper` est une unité, le `@` décide seul, et c'est écrit dans le test |
| 7 🟡 | « 30 tests *(22 avant)* » : c'était **28** avant, 22 étant le chiffre d'avant les corrections de la 1.4 | Corrigé dans le tableau des fichiers livrés, avec la raison. C'est la seule mesure fausse du compte rendu, et c'est **encore un chiffre pris de mémoire au lieu d'être mesuré** — la même faute qu'aux stories 1.2 et 1.3 |
| 8 🟡 | `it('text → board → the same text')` prouvait l'idempotence, pas ce que son titre annonçait | Renommé « text → board → text is settled after one pass », avec trois lignes qui disent ce qu'il prouve et où les littéraux sont épinglés |
| 9 🟡 | `c3:blocks-sight+` donnait *unknown terrain word ""* ; `h5:hero` (camp oublié) donnait *unknown terrain word "hero"* | Un `+` égaré a son propre message : *« empty word … one + between two words, none at either end »*. Et le vocabulaire proposé se termine désormais par **« or an id and its camp, as in h5:hero@lower »**, ce qui répond directement au camp oublié. **Deux mutations : tuées** |
| 10 🟡 | `commandes.md` affichait encore la couverture de la story 1.1 (`48/48 …`) | Remplacé par `( N/N )` avec une note : c'est la **forme** qui est documentée, pas le chiffre du jour. Un nombre figé dans une doc vieillit à chaque story |
| 11 🟡 | Les trois lignes nouvelles de l'en-tête de `show-board.ts` étaient alignées sur une autre colonne | Réalignées sur les six autres |

### Les mutations rejouées

**Les quatre survivantes de la review sont mortes**, et sept mutations nouvelles éprouvent les gardes ajoutées :

| Mutation | Verdict |
|---|---|
| le séparateur devient l'espace simple | ✅ tuée |
| la position d'exemple change de case · perd sa herse | ✅ 2 tuées |
| un mot répété redevient accepté · seul le mouvement est protégé · `blocks-sight` ne l'est plus | ✅ 3 tuées |
| la borne des grands nombres saute | ✅ tuée |
| un id peut commencer par n'importe quoi | ✅ tuée |
| le mot vide repasse comme mot inconnu · le message n'offre plus la forme d'une unité | ✅ 2 tuées |

### Mesures après correction

| Commande | Résultat |
|---|---|
| `npm test` | **226 tests** — board 56 · geometry 43 · **notation 42** · **board-views 31** · square-set 25 · square 14 · text 13 · dependencies 2 |
| `npm run coverage` | **100 %** — 394/394 · 154/154 · 106/106 · 348/348 |
| `npm run typecheck` · `typecheck:engine` | aucune erreur |
| Mutations survivantes | **0** |

### Ce que cette review m'apprend

**J'ai affirmé qu'une chose était testée sans le vérifier.** Le constat 1 n'est pas un trou dans les tests, c'est un **mensonge dans le compte rendu** : j'ai posé la bonne question — « fonctionnalité ou accident ? » — puis répondu que c'était couvert, sans lancer la mutation qui l'aurait démenti en dix secondes. Les reviews 1.2, 1.3, 1.4 et 1.5 ont toutes relevé la même chose sous une forme ou une autre : **une affirmation plus forte que la preuve**.

**Et j'ai encore donné un chiffre de mémoire.** 22 au lieu de 28, alors que la clôture de la review 1.4 — que j'ai écrite — porte « board-views 22 → 28 » noir sur blanc. La règle existe, la commande existe ; je ne l'ai pas lancée.

**Le constat 2 est le plus instructif.** En supprimant `DEMO`, j'ai supprimé le test qui l'épinglait *et* recopié son littéral ailleurs. Chacun des deux gestes se défend ; ensemble ils coupent le lien entre le script, sa doc et la preuve. **Quand on remplace une constante, il faut suivre ce qui la prouvait**, pas seulement ce qui l'utilisait.
