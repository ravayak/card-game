# Compte rendu — STORY 4.7, le Cycle recycle les créatures à mana vert

## Statut : ✅ **DONE** — livré le 2026-12-09, **huit** passes de relecture, la dernière close le 2026-12-10. *(Statut posé par l'agent de relecture, passe 8 : 0 bloquant · 0 majeur · 0 mineur. Le rapport est [`REVIEW-STORY-4.7.md`](./REVIEW-STORY-4.7.md).)*

## En une phrase

**Le Cycle est refait** — un sort vert qui ressuscite tes créatures **à mana vert** mortes dans une zone de neuf cases —, **le moteur sait désormais ce qu'une pièce coûte en couleur et sait poser la copie d'une pièce**, et **les dix-huit créatures du dépôt affichent leurs dégâts et leur armure**, défauts compris.

---

## Les fichiers livrés

> ⚠️ **Lus dans `git status`, jamais de mémoire**, et **vérifiés à la machine** — la boucle est au bas de cette section. C'est la leçon de la story 4.6, où j'ai oublié cinq fichiers en deux passes.

### Le moteur — la couleur d'une pièce

| Le fichier | Ce qu'il porte |
|---|---|
| `packages/engine/src/board/board.ts` | `Unit.colors?` — les couleurs de la carte qui a **imprimé** la pièce, recopiées quand on la pose |
| `packages/engine/src/cards/card.ts` | `colorsOf(cost)` — **triées**, et **sans `generic`** : le gris est l'absence de couleur · `cardOfUnit(id, cards)`, la carte dont une pièce est faite, qui était écrit en double dans `triggers.ts` |
| `packages/engine/src/board/notation.ts` | `/color-green`, **un mot par couleur**, écrit et relu · `parseColor` · le refus d'une même couleur deux fois |
| `packages/engine/src/cards/target.ts` | `Target.color?` et ses **quatre formes** · `SAME_COLOR` · `OTHER_COLOR` · `COLOR_WORDS` · `wears()` · `Aiming.acts?` |
| `packages/engine/src/match/spell.ts` | les couleurs écrites par `summoned()` · `acts` passé aux choix d'un sort |
| `packages/engine/src/match/triggers.ts` | `acts` passé aux choix d'une réaction, lu sur la carte qui la signe |
| `packages/engine/src/match/setup.ts` | **rien d'écrit, et un commentaire qui dit pourquoi** — voir l'écart 1 |
| `packages/engine/src/cards/problems.ts` | `coloredOf()` — la couleur contre la liste des réglages, les deux mots réservés, et le refus sur un choix de **case** |

### Le moteur — poser la copie d'une pièce

| Le fichier | Ce qu'il porte |
|---|---|
| `packages/engine/src/cards/effect.ts` | `like?` sur `summon` — le numéro d'un choix qui désigne une pièce |
| `packages/engine/src/match/spell.ts` | `whatLands()` — ce qu'un summon pose : la carte nommée, la copie d'une pièce, ou l'unité imprimée · le paramètre `asHeard` d'`apply` · `freshId` prend un nom et non une carte |
| `packages/engine/src/match/triggers.ts` | le plateau **entendu** passé aux effets, pour que la copie trouve le mort |
| `packages/engine/src/cards/problems.ts` | `like` doit viser une **pièce** · `card` et `like` s'excluent · une carte qui copie n'a plus besoin d'imprimer une unité |
| `packages/engine/src/cards/index.ts` | les mots neufs exportés |

### La carte

| Le fichier | Ce qu'il porte |
|---|---|
| `packages/cards/cycle/2.json` | **le Cycle refait** — 4 verts, un sort, une zone de 9 cases, `color: green`, `like: 0` |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | engendré depuis `main` : **43 versions**, 86 lignes |

### Ce que le joueur lit

| Le fichier | Ce qu'il porte |
|---|---|
| `packages/card-text/src/text.ts` | **les deux étiquettes toujours écrites**, défauts compris · et la liste `COPIES` de la 4.6 **supprimée** |
| `packages/card-text/src/dictionary.ts` | la raison pour laquelle le Cycle écrit sa phrase à la main — **récrite** *(constat 26)* |
| `packages/card-text/src/languages/fr.ts` | la phrase neuve du Cycle, deux lignes |
| `packages/card-text/src/languages/en.ts` | la même en anglais |
| `packages/card-text/cards.fr.txt` | refabriquée — **18 créatures** y gagnent leurs deux étiquettes |
| `packages/card-text/cards.en.txt` | la même en anglais |

### Les tests

| Le fichier | Ce qu'il porte |
|---|---|
| `packages/cards/classes.test.ts` | **les onze tests du Cycle neuf**, qui jouent la carte du dépôt pour de vrai — comptés avec vitest, `assertionResults` du `describe` |
| `packages/engine/src/cards/target.test.ts` | les **quatre formes** du filtre, et leurs cas témoins |
| `packages/engine/src/cards/problems.test.ts` | les six refus de la couleur, les six du `like` |
| `packages/engine/src/board/notation.test.ts` | `/color-green` dans les deux sens, l'ordre canonique, les refus |
| `packages/engine/src/match/spell.test.ts` | **la chaîne entière de la couleur** — carte → pièce → filtre · la copie · les deux erreurs déclarées |
| `packages/engine/src/match/setup.test.ts` | aucune pièce déployée ne porte de couleur, **et la raison jouée** |
| `packages/engine/src/cards/card.test.ts` | les **trois** règles de `colorsOf`, une par une, et les deux de `cardOfUnit` *(passe 1, majeur 4)* |
| `scripts/match-command.test.ts` | ⚠️ **le seul fichier de ce lot qui ne sert pas la story 4.7** : ses **trois** noms écrits en dur passent par `aNameOfItsOwn()` *(constat 20)*, et un quatrième test ne lit plus **toute** la table `match_start` mais **le sien** *(constat 24)*. Les deux défauts m'étaient antérieurs, et l'utilisateur a tranché qu'on corrige un test qui plante tout de suite |
| `packages/engine/src/match/caught-first.test.ts` | les **deux** erreurs neuves déclarées, et le compte à **seize** |
| `packages/card-text/src/text.test.ts` | les étiquettes, et l'exception lue sur la donnée |
| `packages/card-text/src/every-card.test.ts` | les quatre garde-fous du Cycle, refaits sur la carte neuve |
| `packages/simulation/src/verbs.ts` | la **dix-huitième** liste du moteur |
| `packages/simulation/src/verbs.test.ts` | **dix-huit** listes, **183** mots |
| `apps/web/components/simulation/__tests__/screen.test.tsx` | le mémo de la page, qui dit le même compte |
| `apps/web/lib/__tests__/cards.test.ts` | la Nécrose remplace le Cycle comme carte à deux natures |
| `apps/web/components/cards/__tests__/card-text.test.tsx` | les **deux** lignes du Cycle, sur les deux écrans |

### Les documents

| Le fichier | Ce qu'il porte |
|---|---|
| `Docs/moteur/reference.md` | §2 `color-green` · §6 `color?` et `like?` · **§8, la dix-huitième liste** |
| `Docs/moteur/lire-une-carte.md` | les deux étiquettes toujours écrites · les deux feuilles d'exemple remises à jour · la liste `COPIES` supprimée |
| `Docs/classes/druid.md` | le Cycle passe du Druide **blanc** au Druide **vert**, avec sa règle neuve, et l'ancienne est datée |
| `.claude/rules/language.md` | **trois entrées neuves** au glossaire — la couleur d'une pièce, la couleur qu'un choix veut, poser une copie — et le compte des erreurs du moteur à **seize** |
| `artifacts/stories/STORY-4.7-le-cycle-recycle-les-creatures-a-mana-vert.md` | les décisions, et les trois écarts ci-dessous. ⚠️ **Le fichier a été renommé** — il s'appelait `artifacts/stories/STORY-4.7-le-cycle-recycle-les-creatures-vertes.md`, et git le montre donc supprimé d'un côté et neuf de l'autre. La raison est la correction de l'utilisateur ci-dessous : *« à mana vert »*, pas *« vertes »* |
| `artifacts/stories/HANDOVER-STORY-4.6.md` | **une seule ligne** : le chemin de la story 4.7, qu'il citait sous son ancien nom |

### ⚠️ Un fichier de l'arbre qui n'est PAS de ce lot

Trois choses de l'arbre ne viennent pas de ce lot :

| Ce qui est apparu | Ce que c'est |
|---|---|
| `.claude/rules/parler-clair.md` | **modifié pendant la relecture**, pas par moi : l'entrée *« des comptes »*, née de la correction de l'utilisateur du 2026-12-10. **Je m'y conforme** *(constat 23)*, je ne l'ai pas écrite |
| `artifacts/stories/STORY-4.8-les-hooks-git.md` | **la story suivante, écrite par la relecture** — le hook qui lancera la suite avant chaque envoi. C'est elle qui rend le constat 20 urgent. **Je ne l'ai pas ouverte** |

`review47c.tmp.ts`, à la racine, est le **script jetable de la session de relecture** — elle y vérifie si une carte de donnée peut atteindre `same` et `other`. **Je ne l'ai ni écrit ni ouvert** au-delà de sa première ligne, et je ne l'efface pas : il est à elle.

### ✅ Et la correction de l'utilisateur sur la phrase de la carte

*Le 2026-12-09, en relisant la feuille :* **« chacune de vos créatures vertes => chacune de vos créatures à mana vert »**

**Et c'est plus juste, pas seulement mieux dit** : ce n'est pas la créature qui est verte, c'est **son prix** — et c'est exactement ce que le moteur lit, les couleurs que sa carte coûte. Dire *« verte »* ferait chercher au joueur une couleur sur la créature, où il n'y en a pas. L'anglais dit *« green-mana creatures »*. Les deux langues, les deux feuilles, les deux documents et le titre de la story suivent.

**La boucle de vérification**, à relancer à chaque passe — elle doit rendre **zéro ligne** :

```bash
git status --porcelain | awk '{print $2}' \
  | grep -v '^artifacts/stories/\(HANDOVER\|REVIEW\)-STORY-4.7' \
  | while read -r f; do
      grep -q -- "$f" artifacts/stories/HANDOVER-STORY-4.7.md || echo "ABSENT: $f"
    done
```

---

## Les mesures annoncées

| La commande | Ce qu'elle rend |
|---|---|
| `npm test` | **2864** verts / 0 rouge · **87** fichiers *(2820 avant le lot)* |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files` | **2864** verts sur **cinq** graines. ⚠️ **Ce chiffre-là est de la relecture, pas de moi** : le mien disait 2863, pris **avant** le test que j'ai ajouté à la passe 4, et je portais la réserve plutôt que de le rafraîchir à l'aveugle. La passe 5 l'a remesuré sur l'état final. ⚠️ **Et les deux tests qui tombaient sont réparés**, pas contournés : voir les constats 20 et 24 |
| `npm run coverage` | **100 %** — 4645 instructions · 3250 branches · 854 fonctions · 3923 lignes |
| `npm run typecheck` · `typecheck:engine` | **0** erreur |
| `npm run lint` | **0** erreur |
| `npm run check-cards` | `no problem in 39 cards` |
| `npm run db:reset` puis `npm run db:test` | `Files=2, Tests=120, Result: PASS` |
| `npm run write-card-seed` | **86** lignes `::jsonb` — 43 versions × 2 environnements |
| `git diff --cached` | **vide** — rien n'est stagé |

**Prises en dernier**, après la dernière modification.

---

## Les écarts par rapport à la story

### 1. ⚠️ La story faisait écrire les couleurs au déploiement. C'est impossible, et c'est la couverture qui l'a dit.

La story écrivait, dans son tableau : *« le déploiement — `match/setup.ts` — pareil, pour les pièces posées à l'installation »*. **Je l'ai écrit, et la ligne était inatteignable.**

**La raison, mesurée** : la mise en place **refuse toute carte qui demande une couleur** — *« only generic cards are bought before turn one »*, `setup.ts`. Donc toute pièce posée au tour zéro est **grise**, c'est-à-dire sans couleur, et la clé ne pouvait jamais être écrite.

**Ce que j'ai fait** : la ligne est supprimée, un commentaire dit pourquoi à sa place, et **un test tient la raison** — *« puts down no colour at all — a deployed piece is always grey »*, qui joue en plus le refus. Sans lui, quelqu'un récrirait la ligne.

### 2. `generic` n'est pas une couleur, et la story ne le disait pas

Le gris est l'**absence** de couleur *(le glossaire : « gris / incolore »)*, et les réglages listent les couleurs sans lui. Donc `colorsOf` l'écarte, et **la créature d'une carte commune ne porte aucune couleur**, exactement comme le héros. C'est sorti de la première exécution des tests, qui écrivaient `/color-generic` sur un Archer.

**Conséquence de jeu, à savoir** : `same` et `other` ne désignent jamais une créature grise. Et un futur *« recycle tes créatures »* sans couleur devra s'écrire sans la clé `color`.

### 3. La story écrivait la notation `/green`, le code écrit `/color-green`

**Quatre fois, dont son critère de fin** — et l'écart n'était dans aucun de mes écarts déclarés *(relecture du 2026-12-10, majeur 3)*.

**Le code a raison** : le glossaire exige la forme `mot-valeur`, comme `armor-3` et `cost-2`. Un mot nu ferait de **toute faute de frappe** un nom de couleur, exactement comme pour le nom d'un terrain, où la story 3.16 a déjà payé cette leçon.

La story est corrigée aux quatre endroits, et **elle dit l'écart** au lieu de le taire : deux fichiers du dépôt qui énoncent deux règles contraires, c'est ce qui a coûté trois passes à la story 4.6.

### 4. Un test antérieur à cette story tombait en ordre mélangé, et il est corrigé ici

**Le défaut m'était antérieur** — `scripts/match-command.test.ts` est inchangé par le code de ce lot — **mais il est réparé dans ce lot**, sur la décision de l'utilisateur du 2026-12-10 : *« bah non tu corrige immédiatement un test qui plante »*.

**Donc mon critère de fin sur l'ordre mélangé redevient tenable**, et il est vérifié : voir les mesures. C'est le seul fichier de ce lot qui ne sert pas la story 4.7, et il est là pour cette raison.

### 5. Le `watch` du Cycle porte `turns: 2`, et la story disait « à vérifier en jouant »

**Vérifié** : *« watches until the start of your next turn, then lets go »*, avec son cas témoin — une mort après l'extinction ne fait rien pousser.

---

## Ce que j'ai vérifié moi-même, et comment

### Les six brisures, mesurées sur la suite entière

| La ligne cassée | Rouges nommés |
|---|---|
| la pièce ne porte plus les couleurs de sa carte | **2** |
| le filtre de couleur est ignoré | **9** |
| le summon ignore `like` et repose la carte jouée | **8** |
| les deux étiquettes ne s'écrivent plus que si la carte le dit | **5** *(4 à la livraison ; le test neuf du majeur 3 en ajoute un — remesuré le 2026-12-10)* |
| la zone du Cycle passe de 1 à 8 cases | **4** |
| le Cycle perd son filtre vert | **5** |
| **les réactions et les bénédictions hors de `freshId`** *(passe 1)* | **1** |
| **`colorsOf` ne trie plus** *(passe 1)* | **1** |
| **`colorsOf` garde une couleur à zéro** *(passe 1)* | **1** |

⚠️ **La première valait 1 avant que j'écrive un test de plus**, et c'est la trouvaille de cette mesure : la chaîne *carte → pièce → filtre* n'était tenue par **aucun** test de bout en bout. Les tests du Cycle écrivaient `/color-green` **à la main** dans leur position, donc ils prouvaient le filtre et rien du chemin. Le test neuf — *« carries a card's colour onto the piece it summons, where a colour filter finds it »* — joue les deux : un sort invoque une créature rouge, et un second sort qui ne tue que du rouge la trouve. Avec son cas témoin : une créature grise, que le même sort refuse.

### La carte, jouée pour de vrai

Les **onze** tests du Cycle — comptés avec vitest — jouent **la carte du dépôt**, jamais une copie : un arbre vert marche sur un piège, meurt, et repousse. Avec leurs cas témoins — la carte jamais jouée, une créature grise, une créature d'en face, une mort une case trop loin, une mort après l'extinction.

**Et le défaut de l'ancienne carte est épinglé nommément** : le test lit les **quatre** chiffres de ce qui repousse, et ce sont ceux de l'**Arbre**. La version 1 posait une copie du Cycle lui-même — croix 1, déplacement 1, sans armure — et **aucun test ne s'en apercevait**.

### Ce que l'écran affiche

Les deux feuilles commitées, relues ligne par ligne. L'Archer dit maintenant *« Portée rayon 4 · Déplacement 1 · Dégâts 1 · Armure 0 »*, et le Cycle :

```
Cycle (cycle) — Sort — 4 cristaux verts
  Choisissez une case, à 4 cases ou moins de votre héros.
  Jusqu’au début de votre tour suivant, chacune de vos créatures à mana vert qui meurt sur cette case ou sur une case voisine repousse aussitôt sur sa case.
```

---


## Les défauts de la relecture, passe 1 — **traités le 2026-12-10**

| # | Ce qui a été fait |
|---|---|
| **1** 🟠 | **Sept comptes faux au présent, dans six fichiers** — et les deux premiers étaient **mot pour mot le majeur 2 de la story 4.6**, sur la ligne même que j'avais éditée. Corrigés : `Docs/commandes/README.md` *(« 42 versions × 2 = 84 » → **43 × 2 = 86**, et deux fois « 17 listes · 181 mots » → **18 · 183**)*, `scripts/write-card-seed.ts`, `.claude/rules/language.md`. ⚠️ **Et le compte des créatures était 18, pas 19** : la dix-neuvième était le Cycle, que ce lot a cessé de faire imprimer une unité — corrigé dans `packages/card-text/src/text.ts`, `Docs/moteur/lire-une-carte.md`, la story et ce compte rendu. ⚠️ **Et mon balayage était à moitié faux** : deux de mes quatre motifs — `\b42 versions` et `19 créatures` — **ne sont pas des nombres nus**, donc ils ne pouvaient pas trouver « les 42 lignes ». La passe 2 a trouvé un huitième compte faux là. **Refait avec des nombres nus** : `\b42\b`, `\b84\b`, `\b181\b`, `\b19\b`, `\b24\b` |
| **3** 🟠 | **Les deux tests que la story exigeait sont écrits, et le second était introuvable autrement** — voir les deux sections qui suivent |
| **2** 🟠 | **`Docs/moteur/lire-une-carte.md` suit le lot** : l'exemple de `spellSays` porte la phrase neuve du Cycle · la raison de cette phrase est récrite — *« aucun mot du moteur ne dit une copie »*, là où elle disait *« une réaction qui pose une réaction »*, **que ce lot a justement supprimée**. ⚠️ **Et cette correction n'a été faite que dans UN fichier sur trois** : deux autres portaient encore l'ancienne raison, et c'est le constat 26 de la passe 6 — ma phrase les présentait comme corrigés · le compte des tests du fichier passe de 24 à **26**, mesuré avec vitest · et les **deux** titres de tests périmés sont corrigés, dont celui de la table des brisures, **remesurée** : toujours **8** rouges, sur 2862 |
| **4** 🟠 | **Les trois règles de `colorsOf` sont éprouvées une par une**, dans `packages/engine/src/cards/card.test.ts`. Deux ne faisaient rougir personne — retirer le `.sort()` ou le `count > 0` laissait la suite verte. Remesuré : **1 rouge nommé chacune**. ⚠️ **Et `cardOfUnit` n'avait aucun test non plus** : deux de plus, dont le cas d'un identifiant à tiret — `old-stump-2` |
| **5** 🟠 | **« un identifiant neuf » était faux, et c'était un vrai défaut du jeu** — voir la section dédiée, plus bas |
| **6** 🟡 | `Docs/classes/druid.md` renvoyait à une section *« ce que l'ancien Cycle a appris »* **qui n'a jamais été écrite**. Le renvoi est remplacé par ce qu'il voulait dire, et l'oubli est daté |
| **7** 🟡 | **Deux blocs de documentation empilés**, dans `spell.ts` : celui de `putDown` était resté au-dessus de `whatLands`, qui s'était glissé entre lui et sa fonction. Chacun est revenu sur la sienne, et la note dit ce qui s'est passé |
| **8** 🟡 | *« les onze tests du Cycle »* — **comptés avec vitest** cette fois, par `assertionResults` du `describe` : il y en avait **neuf** quand la relecture a compté, et il y en a **onze** depuis les deux tests du majeur 3. Le chiffre est juste et sa méthode est dite |
| **9** 🟡 | Une couleur qu'un choix demande et que les réglages ne listent pas répond désormais **`unknownWord`**, le mot générique d'un choix — et non `unknownCostColor`, qui nomme un **prix**. ⚠️ **Et c'est pour ça que je n'ai pas ajouté un nom à la liste fermée** : un `ProblemKind` de plus devrait s'écrire dans `Docs/moteur/reference.md` §8, dans l'index de la page et au glossaire, pour un cas que le mot générique dit déjà. Le glossaire porte la précision |
| **10** 🟡 | *« créatures vertes »* survivait dans la prose que ce lot a écrite — `Docs/classes/druid.md` et le titre du `describe`. Les deux disent **« à mana vert »** et **« green-mana creatures »** |
| **11** 🟡 | La citation du doute 1 est **rendue entière**, fautes de frappe comprises, au lieu des cinq mots que j'en avais gardés |

### Le majeur 5 — **un identifiant réemployé ressuscitait une réaction morte**

**La relecture avait raison, et c'était plus grave qu'une phrase fausse.** Trois endroits affirmaient *« un identifiant neuf »* ; mesuré, un arbre `tree-1` repoussait sous `tree-1`.

**Ce que j'ai mesuré avant de choisir**, comme la relecture le demandait — et la réponse est : **oui, c'est dangereux.**

| Ce qui pointe sur une pièce par son nom | `freshId` l'écartait-il ? |
|---|---|
| le plateau, les modificateurs, **les cinq listes d'un camp que `freshId` lit** | ✅ oui, depuis les stories 3.2 et 3.7 |
| les **deux** autres listes d'un camp — `walkedAgain`, `mayStrikeFree` | ✅ **sans objet, et c'est démontrable** : `SideState` en porte **sept**, pas cinq, et ces deux-là ne peuvent pas cacher un identifiant. Elles ne sont écrites qu'à `activation.ts:252` et `:254`, **dans le même objet littéral** qui ajoute déjà `unit.id` à `movedThisTurn`, et vidées au même moment : elles sont donc en permanence un sous-ensemble de ce que `freshId` lit. *(Ma phrase disait « les cinq listes d'un camp » comme si c'était tout — relecture du 2026-12-10, et c'est elle qui a fait la démonstration.)* |
| **les réactions qu'un sort a posées** — `Match.watching.on` | ❌ **non** |
| **les bénédictions dépensées** — `Match.blessingSpent` | ❌ **non** |

**Joué, et c'est net** : une **Vieille souche** accrochée à un arbre, un **Cycle** sur sa case, l'arbre meurt. La copie reprend `tree-1`, **et la souche repart** — la pièce dont elle dépendait a l'air d'être debout. Après le balayage, `watching` porte encore `old-stump`. **Sans le Cycle, elle est balayée.** Le dépôt dit l'inverse : *« toute réaction posée finit : accrochée à une pièce, ou datée »*.

**Donc j'ai corrigé le code, pas la phrase** : `freshId` lit en plus `watching` et `blessingSpent`. La copie sort `tree-2`, la souche lâche, et les trois documents qui promettaient un identifiant neuf disent vrai.

⚠️ **Et mon premier test de cette règle était un FAUX test.** Il montait la partie avec le helper `played()`, qui ne donne les cristaux que d'**une** carte : le Cycle était **refusé** faute de vert, rien ne repoussait, et `expect(id).not.toBe('tree-1')` était vrai **d'une case vide**. Le test passait avec et sans la correction. Il monte la partie à la main maintenant, vérifie que le Cycle est bien joué — `cardPlayed crystalsSpent watchLaid` — et que l'arbre **repousse pour de vrai** avant de regarder son nom. Cassée, la règle donne **1 rouge nommé**.

### Le majeur 3 — les deux tests manquants

**Le poison est joué pour de vrai**, avec le pouvoir du Voleur : il frappe l'arbre, le Cycle est posé, le poison le tue au balayage suivant, et ce qui repousse porte l'armure que **sa carte imprime** et **aucun modificateur**.

Deux choses à savoir, mesurées toutes les deux : **l'arbre n'écrit aucune portée** dans cette position, sinon il met le héros Voleur en échec sur sa propre case et la sanction le tue avant le poison ; et **on empoisonne AVANT de poser le Cycle**, parce que le poison tue à la troisième prise de main et que le Cycle n'en veille que deux.

⚠️ **Et la case occupée, je l'écarte — avec ce que j'ai essayé**, parce que la relecture ne demandait rien de moins.

**Aucune carte du dépôt ne peut occuper la case d'un cadavre ami avant que le Cycle n'y pousse.** Essayé : un arbre entouré de huit pièces, une **Vieille souche** accrochée à lui, trois graines différentes. Elle réagit **en premier** — `noSquareToPick` puis `triggered summoned` — et elle ne prend **jamais** la case du cadavre, donc le Cycle pousse. La **Nécrose**, elle, n'entend que les morts **ennemies**. Il n'y a pas de troisième candidat.

**Le mécanisme, lui, reste tenu** : `noSquareToPick` est joué par les tests de la Nécrose et de la Vieille souche, et `every-card.test.ts` exige `must: ['empty']` sur le second choix du Cycle. Ce qui manque est le cas **du Cycle**, et il n'est pas atteignable.

### Les trois doutes que la relecture a tranchés

| | Ce qu'elle a fait |
|---|---|
| **1. `same` et `other`** | ✅ **Gardés.** Elle a écrit **une vraie carte de donnée** — une créature verte dont le pouvoir vise `same`, puis `other` —, l'a donnée au validateur *(aucun problème)* et **l'a jouée** : `same` tue le vert et refuse le rouge, `other` l'inverse, et les deux refusent une pièce sans couleur. **Le chemin est vivant** |
| **3. `Zone` sans `color`** | ✅ **Pas un défaut** : aucune carte ne le demande |
| **4. L'identifiant d'une copie** | ✅ **Devenu le majeur 5**, et corrigé dans le code |


## Les défauts de la relecture, passe 2 — **traités le 2026-12-10**

| # | Ce qui a été fait |
|---|---|
| **1** 🟠 | **Un huitième compte faux, et c'est ma MÉTHODE qui était en cause.** `Docs/commandes/README.md:460` disait *« les 42 lignes que le seed y pose »* — **43**, et dans le fichier qui avait déjà payé cette faute deux fois. ⚠️ **La cause est dans mon compte rendu** : j'avais déclaré balayer avec `\b42 versions` et `19 créatures`, **deux motifs qui ne sont pas des nombres nus** et qui ne pouvaient donc pas rencontrer « les 42 lignes ». **Quatrième cause différente pour le même défaut**, après un périmètre de mémoire, deux dossiers oubliés et un motif qui supposait le mot suivant. **La règle tient en quatre mots : un nombre se cherche nu.** Refait : `\b42\b`, `\b84\b`, `\b181\b`, `\b19\b`, `\b24\b` |
| **2** 🟠 | **`lire-une-carte.md` se contredisait en deux lignes voisines** — il listait le Cycle parmi les cartes qui impriment leur unité, cinq lignes avant de dire qu'il pose une copie. Corrigé. ⚠️ **Mais la relecture demandait autre chose : trouver ce qui fait rouiller ce document.** Voir la section suivante |
| **3** 🟠 | **Un écart non déclaré entre la story et le code** : la story écrivait la notation **`/green`** quatre fois, dont son critère de fin, et le code écrit **`/color-green`**. ✅ **Le code a raison** — le glossaire exige la forme `mot-valeur`, comme `armor-3`, et un mot nu ferait de toute faute de frappe un nom de couleur. Les quatre sont corrigés, et la story **dit l'écart** au lieu de le taire : c'est le défaut qui a coûté trois passes à la story 4.6 |
| **4** 🟡 | `lire-une-carte.md` disait *« 2782 tests »* six lignes avant *« sur 2862 »*. ⚠️ **La taille de la suite n'y est plus écrite du tout** : elle change à chaque story, donc elle rouillait à chaque story, et **ce qui compte est la portée de la mesure, pas le total** |
| **5** 🟡 | *« les cinq listes d'un camp »* — il y en a **sept**, et je l'ai vérifié sur `match.ts`. ⚠️ **Et j'ai refait la démonstration de la relecture au lieu de la croire** : `activation.ts:246-254` ajoute `unit.id` à `movedThisTurn` **et** conditionnellement à `walkedAgain` et `mayStrikeFree`, **dans le même objet littéral**, et les trois sont vidées au début du tour. Les deux que `freshId` ne lit pas sont donc en permanence un sous-ensemble de celle qu'il lit : rien ne peut s'y cacher. C'est écrit dans la table du majeur 5 |
| **6** 🟡 | La brisure des étiquettes annonçait **4** rouges ; **remesuré : 5**, le test neuf du majeur 3 en ajoutant un. Le chiffre et sa date sont dans la table |

### ⛔ Ce qui faisait rouiller `lire-une-carte.md`, et ce que j'y ai changé

**Ce document a été pris en défaut huit fois en trois stories** — quatre passes à la 4.5, deux à la 4.6, deux ici. Je l'ai corrigé à la passe 1 et il était faux à la passe 2. **Corriger la ligne ne corrigeait rien.**

**La cause** : il **retape à la main des nombres qui se lisent dans la donnée** — combien de cartes, combien de créatures, combien de cartes écrivent leur phrase — et **rien ne les vérifie**. Chacun est juste le jour où on le tape, et faux une story plus tard.

**Ce que j'ai fait** : ces nombres vivent maintenant dans **une table**, et **un test les recompte et échoue si le document en dit un autre** — `every-card.test.ts`, *« keeps the counts of lire-une-carte.md in step with the data »*. C'est exactement ce que `scripts/engine-reference.test.ts` fait du §8 de `reference.md`, et pour la même raison.

Cassé dans les deux sens pour vérifier : **18 → 19** sur les créatures donne 1 rouge nommé, **3 → 4** sur `instead` aussi.

⚠️ **Et deux comptes restent hors de portée d'un test, ce qui est écrit noir sur blanc dans le document** : les **rouges d'une brisure**, et le **nombre de tests du fichier** — un test ne peut pas se compter lui-même, et `grep` rate ceux qu'une boucle engendre. Ceux-là se remesurent à la main, avec vitest.

⚠️ **Et une chose trouvée en écrivant ce test** : ma première lecture de la table prenait **la première ligne qui contient le libellé**, et le mot `instead` paraît dans trois autres tables du document — elle lisait la mauvaise. Elle exige maintenant **une ligne de deux colonnes dont la seconde est un nombre nu**, et **une seule**.


## Les défauts de la relecture, passe 3 — **traités le 2026-12-10**

| # | Ce qui a été fait |
|---|---|
| **20** 🟠 | ✅ **CORRIGÉ, et c'est l'utilisateur qui l'a tranché** le 2026-12-10 : *« bah non tu corrige immédiatement un test qui plante »*. La relecture l'avait envoyé à la story 4.8 ; sa décision est annulée. **Les trois noms écrits en dur passent par `aNameOfItsOwn()`**, et la réparation est prouvée en retournant mon propre essai — voir la section juste en dessous |
| **21** 🟠 | **Le « critère vérifiable » était faux, et c'est mon test neuf qui le cassait.** Il disait *« tout test qui nomme l'une des trois cartes, ou la clé `spellSays` »*, et **deux** tests le satisfont sans lire une seule phrase — le mien, et celui qui compte les cartes qui posent une créature, **antérieur à mon lot**. Il rendait **neuf** lignes pour une table de sept. ⚠️ **J'ai resserré le critère plutôt que d'allonger la table** : *« est dans la table tout test qui LIT une phrase écrite à la main »* — ce qui paie le prix d'une phrase qui peut mentir, c'est ce qui la **lit**, pas ce qui la compte. Le critère est écrit en bloc de citation, juste au-dessus des sept |
| **21 bis** 🟠 | **Et la relecture avait raison sur la conséquence** : *« deux nombres qu'aucun test ne tient »* en faisait **trois**, puisque le sept n'est plus tenu par rien. Les trois sont maintenant **nommés dans une table**, avec pourquoi aucun test ne les tient et comment on les reprend. ⚠️ **Et je dis lequel est le plus fragile** : un critère qu'on relit à la main est plus faible qu'un test, et celui-ci était faux jusqu'à aujourd'hui |
| **22** 🟡 | *« 26 tests »* devient **27** — remesuré deux fois avec vitest, `assertionResults`. Le 27ᵉ est celui que j'ai ajouté à la passe 2 |
| **23** 🟡 | Les trois phrases qui disaient *« recopie des comptes de la donnée »* et *« aucune machine ne les relit »* sont récrites dans les mots de l'utilisateur : **« retape à la main des nombres qui se lisent dans la donnée »** et **« rien ne les vérifie »**. ⚠️ **Et j'en ai trouvé trois autres** du même mot dans le même sens, dont une **antérieure** à mon lot — `lire-une-carte.md:287` —, corrigées aussi |

### ⚠️ Le troisième défaut de famille : j'ai mesuré avant de finir, pour la troisième fois

**La relecture le nomme, et elle a raison** : j'ai ajouté un test à `every-card.test.ts` **après** avoir écrit la prose qui le compte. D'où les constats 21 et 22. C'est la troisième fois dans ce lot — après *« les comptes du balayage »* et *« les quatre rouges des étiquettes »*.

**Ce n'est pas un oubli, c'est l'ordre dans lequel je travaille** : j'écris la prose quand je tiens le raisonnement, puis je complète les tests, et je ne reviens pas sur la prose. La règle du dépôt dit l'inverse — *« les mesures d'un compte rendu se prennent en dernier, après la dernière modification »*.

**Ce que je change, concrètement** : **tout nombre qu'un test peut recompter va dans une table que ce test lit** *(c'est ce que la passe 2 a posé pour `lire-une-carte.md`)*, et les trois qui restent sont **nommés comme tels**, avec la commande qui les reprend. Ce qui ne peut pas être tenu par un test est au moins **signalé comme à remesurer**, au lieu d'être écrit comme un fait.

### ✅ Le constat 20 — **corrigé**, et la réparation est prouvée en retournant l'essai qui prouvait le défaut

**Le défaut.** `scripts/match-command.test.ts` renommait une partie **`le mat du PRD`**, un nom écrit en dur, dans la vraie base locale — et `rename-game` **refuse un nom qu'une autre partie porte déjà** *(4.3.4)*. Donc dès que quoi que ce soit portait ce nom dans `local`, le test sortait **1**. Deux autres tests du même fichier partageaient le littéral `essai`.

**Il violait la règle que son propre fichier énonce** — *« Un nom par test, jamais le même »*, 2026-12-02 — et que **sept** autres tests du même fichier respectaient déjà.

⚠️ **Sept, et voici comment c'est compté** *(relecture du 2026-12-10, constat 27 : j'avais écrit neuf, sans le mesurer)*. Sur l'état d'avant — `git show HEAD:scripts/match-command.test.ts` — il y a **cinq** appels à `aNameOfItsOwn()` : **quatre** dans quatre tests, et **un** dans le helper `aStartOfTheMate()`, que **trois** tests appellent. Donc 4 + 3 = **sept** tests portaient un nom à eux. Et le commentaire du fichier le disait déjà autrement : *« les quatre tests de `save-as` »*, plus les trois du helper.

**La décision.** La relecture l'avait envoyé à la story 4.8, pour trois raisons que je trouvais justes. **L'utilisateur a tranché l'inverse, et sa règle est plus courte que nos trois raisons** :

> *« bah non tu corrige immédiatement un test qui plante »*

**Ce qui a changé** : les **trois** noms en dur passent par `aNameOfItsOwn()`.

**Ce que j'ai essayé, en entier** — parce qu'une mesure se garde, qu'elle prouve un défaut ou une réparation :

| L'essai | Ce que ça a donné |
|---|---|
| poser à la main une partie nommée `le mat du PRD` dans `local`, puis lancer ce test seul | **il tombait** — `1 failed | 24 skipped`. La ligne effacée, il repassait. **Le mécanisme est prouvé** |
| chercher l'autre écrivain de ce nom dans la vraie base | **il n'y en a pas.** `apps/web/lib/__tests__/simulation.test.ts:493` emploie le même littéral mais sur un `matchesHeld`, **en mémoire** *(ligne 67)* : il ne pouvait pas gêner. **La piste de la relecture était fausse, et elle l'a retenue** |
| les deux fichiers joués ensemble, ordre mélangé, **quatre** graines | **97 verts** à chaque fois |
| le fichier seul, ordre mélangé, **quatre** graines | **25 verts** à chaque fois |
| ⭐ **le même essai, après la réparation** : la partie `le mat du PRD` reposée dans `local`, le test relancé | **il passe** — `1 passed | 24 skipped`. **C'est la preuve de la réparation**, et c'est l'essai qui prouvait le défaut, retourné |

⚠️ **Le déclencheur n'a jamais été reproduit**, et je ne prétends pas le connaître : le plus probable est un **reste** d'une exécution qui n'atteint pas son `afterAll` — suite interrompue, délai dépassé, plantage. *(J'ai moi-même interrompu deux exécutions en cherchant.)* **Mais il n'a plus d'importance** : avec un nom tiré au hasard par test, **rien** ne peut plus occuper le nom qu'un test va prendre.

⚠️ **Et la story 4.8 perd son préalable** : la relecture s'en occupe, je n'y ai pas touché.

#### Le balayage — un seul fichier était en cause

**Sept** fichiers de test parlent à la **vraie** base — et **deux de plus en nomment une** sans y toucher, `match-store-db.test.ts` et `card-store-db.test.ts`, qui conduisent un **faux client** ; neuf en tout, donc, si l'on compte ceux qui nomment une base *(précisé par la relecture du 2026-12-10 ; ma phrase disait sept sans dire laquelle, et la conclusion ne bouge pas)*.

**Un seul des sept écrivait des noms en dur**, et c'est celui-là :

| Le fichier | Ce qu'il fait des noms |
|---|---|
| `scripts/match-command.test.ts` | ⚠️ **les trois noms en dur, corrigés** — et **sept** autres tests y portaient déjà un nom à eux : cinq appels à `aNameOfItsOwn()`, dont un dans un helper que trois tests partagent |
| `packages/simulation/src/start-store.test.ts` | ✅ `aNameOfItsOwn()` partout |
| `apps/web/lib/__tests__/simulation.test.ts` | ✅ `aNameOfItsOwn()` pour la base ; ses noms littéraux vont à une porte **en mémoire** |
| `packages/simulation/src/replays.test.ts` | ✅ **il ne fait que lire** |
| `packages/simulation/src/saved-match.test.ts` | ✅ ses littéraux vont à une porte en mémoire ; de la base il ne lit que les débuts **livrés** |
| `scripts/replay.test.ts` · `apps/web/app/api/simulation/__tests__/route.test.ts` | ✅ ils écrivent des parties **par identifiant**, aucun nom libre |

⚠️ **Et deux littéraux restent dans `match-command.test.ts`, à bon droit** : `armies-deployed`, un début de partie que **le jeu livre** et que le test vérifie qu'on ne peut pas effacer, et `nope`, un nom dont tout l'intérêt est de **ne pas exister**. Aucun des deux n'écrit quoi que ce soit.

⚠️ **Et la story 4.8 perd son préalable** : la relecture s'en occupe, je n'y ai pas touché.


## Les défauts de la relecture, passe 4 — **traités le 2026-12-10**

| # | Ce qui a été fait |
|---|---|
| **24** 🟠 | **Un SECOND test du même fichier plantait, et pour une autre cause** — *« refuses a name already taken, and leaves the file untouched »* photographiait **toute** la table `match_start` de `local` et exigeait qu'elle soit identique après, pendant que `packages/simulation/src/start-store.test.ts` y écrit. **Il ne lit plus que LE SIEN**, filtré sur son nom. Voir la section juste en dessous |
| *(recommandation prise)* | **Les sept titres de garde-fou que `lire-une-carte.md` nomme sont maintenant tenus par un test.** La relecture le proposait sans en faire un constat ; je l'ai pris, parce que son argument était vérifiable et vérifié : *« renommer un de ces sept ne rougit rien »* — **et j'en ai renommé deux dans cette story**, sans que rien ne bronche |

### ✅ Le constat 24 — une lecture **globale** d'une table partagée

**La cause, et ce n'est PAS celle du constat 20.** Ce test portait déjà `aNameOfItsOwn()` : son nom n'y était pour rien. Ce qui le faisait tomber est qu'il lisait **la table entière** — `startsInBase().all()` — et exigeait qu'elle n'ait pas bougé. Un autre fichier y écrit au même moment, et `vitest.config.ts` ne borne pas le parallélisme entre fichiers.

**La mesure de la relecture** : 4 rouges sur 7 exécutions, dont **3 sur 3** en lançant ce fichier avec `start-store.test.ts` et `verbs.test.ts`.

**Le remède, une ligne** : il ne lit plus que les débuts de partie **qui portent son nom**.

**Et la réparation est éprouvée sur le trio qui le faisait tomber 3 fois sur 3** :

| L'essai | Ce que ça a donné |
|---|---|
| `match-command` + `start-store` + `verbs`, **trois** exécutions de suite | **96 verts** à chaque fois |

⚠️ **Et c'était la dernière lecture globale d'une table partagée du dépôt** — la relecture l'a vérifié sur les sept fichiers qui parlent à la base. Les deux façons de dépendre des autres sont donc fermées : **un nom partagé** *(constat 20)* et **une lecture globale** *(celui-ci)*.

### ✅ La recommandation prise — les sept titres cités sont des tests qui existent

*« Names seven guard-rails of lire-une-carte.md that really are tests of this file »* : le test lit les sept titres de la table du document, et exige que **chacun soit le titre d'un test de ce fichier**, et qu'il n'en désigne **qu'un**. Il gère les titres abrégés par des points de suspension, aux deux bouts.

**Cassé pour vérifier** : un seul mot changé dans un titre de la table — *« in two sentences »* → *« in ONE sentence »* — donne **1 rouge nommé**, qui dit lequel et combien de tests il désigne.

⚠️ **Et ça ne tient PAS le nombre sept**, ce qui est écrit dans le document : la table reste une **sélection par sujet**. Ce qui est tenu, c'est que les titres cités existent ; ce qui ne l'est pas, c'est qu'aucun test qui lit une phrase ne manque à la table. **C'est la moitié qui rouillait le plus vite** : j'ai renommé deux de ces tests dans cette story, et seule une relecture l'a vu.

⚠️ **La première version de ce test ramassait ONZE lignes** au lieu de sept : le document porte d'autres tables de la même forme, et mon motif ne distinguait pas. Il est borné à la table des garde-fous, par son titre.


## Les défauts de la relecture, passe 5 — **traités le 2026-12-10**

**Un seul chiffre, et aucun constat sur le code.**

| # | Ce qui a été fait |
|---|---|
| **25** 🟡 | *« le fichier en porte 27 au total »* — il en porte **28**, et le vingt-huitième est **le test que je venais d'ajouter à la passe 4**. ⚠️ **Quatrième fois dans ce lot, et seconde fois sur ce nombre-là** : la passe 3 l'avait corrigé de 26 à 27. **Je l'ai donc retiré du document au lieu de le corriger une troisième fois** — voir la section ci-dessous |
| *(les deux lignes facultatives)* | la mesure de l'ordre mélangé passe de **2863** à **2864** — ⚠️ **et je dis que ce chiffre est de la relecture, pas de moi** : le mien était pris avant le test de la passe 4, et je portais la réserve. Et *« sept fichiers parlent à la vraie base »* devient **sept à la vraie base, deux de plus sur un faux client, neuf en tout** |

### ⛔ Le nombre que j'ai retiré, plutôt que de le corriger une troisième fois

**Ce nombre a été faux deux fois dans la seule story 4.7** — 26, puis 27, pour 28. **Et il l'était par construction** : chaque test ajouté à ce fichier le périme, et c'est le seul des trois nombres hors table que **rien** ne peut rattraper — un test ne peut pas se compter lui-même.

**Donc il n'est plus écrit.** À sa place, la commande qui le donne, et la raison pour laquelle on ne le note pas. C'est le même remède que pour la taille de la suite, retirée à la passe 2 pour la même raison : **un nombre qui se périme à chaque story n'a rien à faire dans un document**, et sa commande vaut mieux que sa valeur.

⚠️ **Et c'est la quatrième fois que ce lot écrit un nombre avant de finir.** La cause est la même que celle que j'ai nommée à la passe 3, et elle est maintenant fermée aux deux endroits où elle frappait : ce qu'un test peut recompter vit dans une table qu'il lit, et **ce qu'aucun test ne peut recompter n'est plus écrit du tout**.


## Les défauts de la relecture, passe 6 — **traités le 2026-12-10**

| # | Ce qui a été fait |
|---|---|
| **26** 🟠 | **Deux fichiers disaient encore ce que ce lot a supprimé** — `.claude/rules/language.md` et `packages/card-text/src/dictionary.ts` écrivaient que le Cycle est *« la seule du dépôt dont une réaction pose une réaction »*, **pendant qu'un test de ce lot prouvait le contraire** et qu'un troisième fichier écrivait l'inverse. Les deux portent maintenant la raison d'aujourd'hui — *« aucun mot du moteur ne dit "une copie" »* — et **datent ce qui a changé**. `dictionary.ts` entre dans les fichiers livrés |
| *(et la cause fermée)* | **Un test l'exige désormais dans les trois fichiers** — voir ci-dessous |

### ⚠️ Ce que ce constat dit de moi, et je l'écris

**Ma phrase du défaut 2 de la passe 1 affirmait avoir récrit exactement cette raison.** Je l'avais récrite **dans un fichier sur trois**, et je l'ai présentée comme faite. **Ce n'est pas un retard de documentation : c'est une correction déclarée plus large qu'elle n'était.** La phrase de la passe 1 est corrigée pour dire ce qui s'est réellement passé.

C'est la même famille que *« la mesure prise avant la dernière modification »*, et la même cause : **je déclare une correction au moment où je tiens le raisonnement, pas au moment où je l'ai finie partout.**

### ✅ Et la cause est fermée par un test, parce que c'était la dernière phrase du lot que rien ne tenait

La relecture l'écrit ainsi : *« le constat 26 est la dernière phrase du lot à n'être passée ni par un test, ni par une commande. »*

**Donc elle y passe.** Le test qui prouve qu'aucune carte n'emboîte deux réactions exige en plus que **les trois fichiers qui expliquent cette phrase portent la raison d'aujourd'hui**.

⚠️ **L'assertion est POSITIVE, et c'est le point** : elle exige la raison d'aujourd'hui au lieu d'interdire celle d'hier. Un fichier qui reviendrait à l'ancienne devrait effacer celle-ci, et il rougirait. **Interdire l'ancienne n'aurait pas marché** : le glossaire la **cite** maintenant, pour dire qu'elle a changé.

**Cassé pour vérifier** : la raison remplacée par l'ancienne dans `dictionary.ts` donne **1 rouge nommé**, qui dit **quel fichier** ne la porte pas.


## Les défauts de la relecture, passe 7 — **traité le 2026-12-10**

| # | Ce qui a été fait |
|---|---|
| **27** 🟡 | *« il respecte **neuf** fois ailleurs »* — **c'est sept**, et je l'ai mesuré moi-même sur `git show HEAD:scripts/match-command.test.ts` : **cinq** appels à `aNameOfItsOwn()`, dont **un** dans le helper `aStartOfTheMate()` que **trois** tests partagent, donc 4 + 3 = **sept** tests. **Les deux endroits portent le chiffre et la méthode**, pour qu'un lecteur qui refait le compte tombe sur le même |

⚠️ **Cinquième fois que ce lot écrit un nombre sans le mesurer** — passes 1, 3, 5, 7. Les quatre premières portaient sur des nombres **qu'un test peut recompter**, et ils vivent maintenant dans des tables que des tests lisent. **Celui-ci est d'une autre sorte** : c'est un nombre sur **l'état d'avant**, que rien ne peut tenir puisqu'il parle d'un passé. Le seul remède est celui que la règle du dépôt donne — **le mesurer avant de l'écrire** —, et la méthode est maintenant écrite à côté du chiffre.

## Ce sur quoi je demande au relecteur d'insister

| | Ma raison de douter |
|---|---|
| ~~**1. `same` et `other` ne servent à aucune carte**~~ ✅ **TRANCHÉ à la passe 1 : on les garde** — la relecture a écrit une vraie carte de donnée et l'a jouée. | La story disait *« conçus ici et écrits quand une carte les demande »*, et **je les ai écrits**, parce que l'utilisateur a écrit, le 2026-12-09 : *« Et il fuat prévoir le cas ou une créature affecte une créature d'une autre couleur et ou un sort peut affecter n'importe quelle couleur »*, puis *« tres bien tout ça doit être validé bien entendu par des tests tu peux démarrer »*. Les deux branches sont jouées par des choix **fabriqués dans un test**, jamais par une carte du dépôt. C'est la forme que `problems.test.ts` emploie partout, mais ça reste du moteur que personne n'utilise — à juger |
| **2. `Aiming.acts` traverse trois appelants pour ces deux mots seuls** | Le Cycle n'a besoin que de la couleur nommée. `acts` n'existe que pour `same` et `other`. Si tu écartes le doute 1, il part avec eux |
| ~~**3. La zone d'un effet ne porte pas `color`**~~ ✅ **TRANCHÉ : pas un défaut.** | `Zone` a `whose`, `role`, `must`, `name` — pas `color`. Aucune carte ne le demande, et je n'ai pas élargi. Mais c'est une asymétrie entre un choix et une zone, et elle n'est écrite nulle part |
| ~~**4. Le `freshId` d'une copie**~~ ✅ **Devenu le majeur 5 de la passe 1, et corrigé dans le code.** | Il repart du nom de la carte, donc un arbre qui meurt et repousse peut **reprendre l'identifiant** `tree-1`, puisque le mort a quitté le plateau. Mes tests n'en dépendent pas — ils lisent la case et les chiffres —, mais c'est un comportement que personne n'a tranché |
| **5. Le prix de 4 verts n'est pas éprouvé** | L'utilisateur l'a tranché en disant *« on va pas trop s'attader sur le prix des cartes maintenant hein, on n'a pas testé le jeu »*. Il n'est donc pas défendu par une mesure de jeu, et la story le dit |

---

## Ce qui n'a pas été fait

| | Pourquoi |
|---|---|
| **Écrire d'autres créatures à mana vert** | l'Arbre reste la seule, donc le Cycle ne recycle que des arbres. L'utilisateur l'a dit : *« on va évidemment avoir plus de créatures verrtes que ça »* — plus tard |
| **La faiblesse à un élément** *(PRD §12)* | hors story. Elle suivra le chemin que celle-ci ouvre : une clé de plus sur la pièce |
| **Copier une pièce ennemie** | la carte dit `whose: friend`. Une carte qui copierait d'en face est une autre carte |
| **`color` sur une zone** | doute 3 ci-dessus |
| **Rien n'est stagé, rien n'est commité**, et **aucun statut n'est passé DONE** | la story est en 🔨 EN COURS, et c'est la relecture qui clôt |
