# Compte rendu — STORY 3.12 · Ce qu'un terrain donne à qui le tient

## Statut : ✅ **DONE** — relecture close le 2026-10-21, en une passe

> **L'état de la story, mesuré sur son lot seul** *(le 2026-10-21 à 17 h 24, avant que le second chantier n'arrive dans l'arbre)* : `npm test` **1889 tests · 44 fichiers · 0 échec** *(1872 avant la story)* · `npm run coverage` **100 % — 3331 · 2327 · 491 · 2864**.
>
> **L'état de l'arbre après les corrections de la relecture** : **1897 tests · 44 fichiers · 0 échec** · **100 % — 3331 · 2331 · 489 · 2862** · les deux `typecheck` à **0 erreur** · `npm run check-cards` propre, 7 cartes.
>
> ⚠️ **Les deux lignes diffèrent, et ce n'est pas la 3.12.** Deux **autres chantiers** sont arrivés dans le même arbre de travail pendant la relecture : le découpage de `Docs/commandes.md` en un dossier `Docs/commandes/`, demandé directement par l'utilisateur le 2026-10-21, puis la story 3.8.4. Les huit tests de plus et les chiffres de couverture déplacés sont les siens. **Les deux lots doivent être triés avant tout commit.**
>
> **Neuf lignes cassées exprès, neuf attrapées** — aucune survivante.
>
> **Au commit** : une règle de jeu neuve, visible en partie → **MINOR, `0.32.0` → `0.33.0`**. *(Pas encore appliqué : rien n'est stagé ni commité.)*

## Ce que la relecture a trouvé, et ce que j'en ai fait

**Trois constats, tous mineurs, tous traités. Aucun écarté.** Zéro bloquant, zéro majeur.

| # | Le constat | Ce que j'ai fait |
|---|---|---|
| 1 🟡 | **la story promettait un test du validateur de cartes** qui ne peut pas exister sans enfreindre son propre piège. Le compte rendu le déclarait, mais la story affirmait toujours plus que la réalité | la ligne est réécrite : *« la notation refuse »*, avec les quatre formes qu'elle refuse — et la raison, juste en dessous |
| 2 🟡 | **deux endroits répondaient « à qui est cette case »** — `groundGives` et `conquered`, chacun avec son `board.unitAt(square)?.side`. Le piège de la story disait de brancher au même endroit, pas à côté | **une seule fonction, `heldBy(board, square)`**, que les deux appellent. Cassée, **9 tests rougissent** — ceux de la forteresse **et** ceux de la fontaine, ce qui prouve qu'ils lisent bien la même ligne |
| 3 🟡 | **un doute faux dans ce compte rendu** : je craignais qu'un bonus non numérique passe en silence | refait moi-même : **deux erreurs de compilation**, pas zéro. Le point 2 ci-dessous est corrigé et dit **qui** s'en aperçoit |

## En une phrase

Un terrain peut **donner un cristal par tour au camp dont une pièce est dessus** — lu sur l'occupant à chaque fois, écrit sur personne — et la forme est faite pour qu'un second bonus coûte une clé et un lecteur, rien d'autre.

## Les deux décisions de l'utilisateur — le 2026-10-21

Elles sont écrites dans la story et dans [`Docs/PRD.md`](../../Docs/PRD.md) §3.1, avec ses mots.

| La question | Sa réponse |
|---|---|
| D'où vient un terrain qui rapporte ? | *« à priori déjà intégré au terrain mais on peut imaginer dans le futur qu'une carte pourrait créer un terrain qui donne un bonus, pourquoi pas. donc on ne l'exclut pas »* |
| Et s'il devient trop fort ? | *« on pourra introduire éventuellement une carte plus tard qui pourrait détruire un terrain et donc annuler cet effet, s'il devient trop fort »* |

**Deux faits mesurés qui répondent à ces deux phrases sans écrire une ligne :**

- `setup(rules, cards, choices, ground, seed)` prend **déjà** un plateau de terrain quelconque. Une fontaine est du terrain qu'on lui donne, comme un bois. **Rien à ajouter à l'installation.**
- **Le contre existe déjà** : l'effet `raze` détruit le terrain d'une case depuis la 3.9, et une carte qui rase **n'est pas tenue de nommer** le terrain qu'elle vise — elle exige `hasGround`, et c'est tout *(`cards/problems.ts` : `if (must.includes(HAS_GROUND)) return [];`)*. La carte d'équilibrage s'écrit sans toucher au moteur.

## Les fichiers livrés

| Fichier | Ce qui y est fait |
|---|---|
| `packages/engine/src/board/board.ts` | le type **`TerrainGives`** *(`crystals?`)* et `Terrain.gives?` |
| `packages/engine/src/board/index.ts` · `match/index.ts` | les deux exports |
| `packages/engine/src/board/notation.ts` | le mot **`gives-crystal-1`**, lu et écrit — par **une table, `GIVEN_WORD`**, que le lecteur et l'écrivain parcourent tous les deux |
| `packages/engine/src/match/in-force.ts` | **`groundGives(board, side)`** — le seul endroit qui répond *« que donne le terrain que ce camp tient ? »* —, sa lecture dans `crystalsGained`, et **`heldBy(board, square)`**, la seule fonction qui répond *« à qui est cette case ? »* *(relecture, constat 2)* |
| `scripts/saved-match.ts` | la légende de la table de jeu dit ce que le terrain rapporte |
| `Docs/PRD.md` §3.1 et §8.1 | la fontaine de mana, actée, avec les deux décisions |
| `Docs/moteur/reference.md` §2 | le mot dans la table des mots d'un terrain |
| `Docs/commandes.md` | le message d'erreur documenté, et **trois mots qui manquaient** aux deux tables du vocabulaire — ⚠️ le second chantier a depuis découpé ce fichier, et **les trois lignes ont suivi** dans `Docs/commandes/show-board.md` *(vérifié)* |
| `.claude/rules/language.md` | l'entrée du glossaire |

### Les tests — **+17**, comptés avec vitest

| Fichier | Combien | Ce qu'ils couvrent |
|---|---|---|
| `packages/engine/src/board/notation.test.ts` | **103** *(+9)* | le mot lu · **rangé dans `gives`, pas dans `rangeBonus`** · absent quand la case ne donne rien · l'aller-retour, seul et parmi les autres mots · dit une seule fois · zéro refusé à la lecture · un zéro non écrit · trois nombres refusés · cinq bonus inconnus refusés · le mot offert quand un autre est mal tapé |
| `packages/engine/src/match/in-force.test.ts` | **43** *(+7)* | **le cas témoin** : le même plateau sans le mot donne 1, avec le mot donne 2 · une case vide ne donne rien **aux deux camps** · l'ennemi dessus est **celui qui gagne** · deux fontaines s'additionnent · le plafond la borne · **la pièce meurt dessus et le tour suivant ne donne plus rien, `modifiers` toujours vide** · `groundGives` répond pour **toutes** les clés |
| `scripts/saved-match.test.ts` | **+1** *(le fichier en compte 80 aujourd'hui : le second chantier en a retiré deux, qui ne sont pas à moi)* | la légende dit ce que le terrain rapporte au camp, seul et parmi les autres mots |

## Ce que j'ai vérifié moi-même, et comment

### Les mutations — huit lignes cassées, **huit attrapées**

Chaque ligne réécrite dans son fichier, la suite lancée, le fichier restitué **depuis une copie gardée hors du dépôt** — jamais `git checkout`.

| La ligne cassée | Tests rouges |
|---|---|
| `crystalsGained` n'ajoute pas ce que le sol donne | **5** |
| n'importe quelle pièce tient la case, pas seulement celle du camp | **2** |
| une case vide paie aussi | **4** |
| le mot est lu puis jeté | **7** |
| le mot n'est jamais réécrit | **1** |
| un zéro est écrit, et ne pourrait plus être relu | **1** |
| un zéro est accepté à la lecture | **1** |
| la légende de la table de jeu ne dit rien du bonus | **1** |
| **`heldBy` ne trouve jamais d'occupant** *(ajoutée en traitant le constat 2)* | **9** — la forteresse **et** la fontaine |

**Chacune des neuf était une ligne que cette story écrit**, et c'est ce que la règle du projet demande : les six règles neuves de la 3.17 étaient justement les six seuls endroits cassables.

### La forme est générique — **mesuré, pas promis**

La story exigeait un chiffre : *« combien de lignes et combien de fichiers il a fallu toucher pour en ajouter un second — mesuré sur un bonus d'essai, écrit puis retiré »*. J'ai donc écrit un second bonus pour de vrai — **une carte piochée en plus** —, vérifié qu'il marche, puis je l'ai retiré.

| Le fichier | Ce qu'il a fallu y écrire |
|---|---|
| `board/board.ts` | **1 ligne** — la clé `cards?: number` sur `TerrainGives` *(plus une ligne de commentaire)* |
| `board/notation.ts` | **1 ligne** — une entrée dans la table `GIVEN_WORD` : `cards: 'card'` |
| `match/turn.ts` | **4 lignes** — l'import, la ligne qui calcule, et les deux emplois qui lisaient `rules.drawPerTurn` |

**Trois fichiers, six lignes, et aucune décision.** Rien dans le lecteur de la notation, rien dans son écrivain, rien dans `groundGives`, rien dans la légende de la table de jeu : les quatre parcourent les clés.

Et il marchait, mesuré avant d'être retiré :

```
"(no fountain)"      → hand: [ 'a' ]
"d4:gives-card-1 "   → hand: [ 'a', 'b' ]
```

### À la main, une vraie partie dans le terminal

Un plateau avec une fontaine sur `d4` et un piquier dessus, joué avec `npm run match` :

```
#  d4  crystals: +1 a turn to whoever holds it — the ground here

tour 1, le piquier est sur la fontaine     lower consecrates all 2 white
le piquier la quitte (d4 → d5)             lower moves pikeman from d4 to d5
tour 2, la fontaine est vide               lower consecrates it white
```

**Deux cristaux au tour 1, un seul au tour 2** — et rien n'a eu à être nettoyé entre les deux.

⚠️ **Cette vérification est venue APRÈS les tests, pas avant** — c'est la règle posée après la 3.17, et c'est elle qui a fait écrire les sept tests de `in-force.test.ts` avant que je voie la règle marcher.

**Et c'est elle qui a trouvé le défaut de la légende** : la table de jeu affichait `bare ground` sur une fontaine, c'est-à-dire **rien du tout de ce que cette case fait**. Corrigé, puis tenu par un test *(mutation 8)*.

## Les écarts par rapport à la story

**Trois, tous déclarés.**

1. 🔴 **Le validateur de cartes n'a rien reçu**, alors que la story l'annonçait : *« le validateur refuse un bonus qui n'est pas un nombre entier »*. **Parce qu'aucune carte ne peut imprimer `gives`** : le terrain qu'une carte pose est `Ground`, et je ne lui ai pas ajouté la clé. C'est la story elle-même qui l'impose, dans ses pièges — *« Ne pas écrire de clé qu'aucune carte n'emploie. Une clé qui ne fait rien ment sur ce que le moteur sait faire. »* La seule écriture possible est donc la notation, et c'est elle qui refuse : **dix formes fautives, dix refus**, tous testés — un zéro, trois nombres qui n'en sont pas, cinq bonus inconnus, et le mot dit deux fois.

   **Ce que ça coûtera le jour où une carte en posera une** : la clé sur `Ground`, sa validation, et l'écriture dans l'effet `ground`. Rien de plus — la porte reste ouverte, comme l'utilisateur l'a demandé.

2. 🟡 **La légende de la table de jeu a été reprise**, ce que la story ne listait pas dans ses fichiers mais exigeait dans son critère de fin — *« la table de jeu le montre »*. Une ligne dans `scripts/saved-match.ts`, un test.

3. 🟡 **Trois mots manquaient aux deux tables du vocabulaire de `Docs/commandes.md`** — `protects` *(3.9)* et `name-wood` *(3.16)* en plus du mien. Je les ai ajoutés tous les trois : ce sont des lignes de tableau, pas des exemples à rejouer, donc ça ne touche pas au chantier déclaré de ce fichier.

## Ce sur quoi je demande au relecteur d'insister

1. **Le cas témoin est-il le bon ?** Mon premier test compare deux plateaux à un mot près — `DRY` donne 1, `WET` donne 2. C'est ce que la règle du projet appelle un cas témoin, et c'est la parade à la *« cause voisine qui suffit »*. Mais les six autres tests de ce bloc n'en ont pas chacun un : ils s'appuient sur celui-là. **Est-ce que l'un d'eux resterait vrai si la règle de son titre était cassée ?** Les mutations disent non, mais les mutations ne couvrent pas tous les titres.

2. ~~**`groundGives` rend un `Record<string, number>` posé comme un `TerrainGives`** — un bonus qui ne serait pas un nombre casserait la somme en silence.~~ **Ce doute était faux, et c'est le relecteur qui l'a mesuré** *(constat 3)*. J'ai refait la mesure : mettre `immortal?: boolean` dans `TerrainGives` donne **deux erreurs de compilation**, pas zéro.

   ```
   notation.ts(97): TS2741  Property 'immortal' is missing … in Record<keyof TerrainGives, string>
   in-force.ts(100): TS2365  Operator '+' cannot be applied to types 'number' and 'number | boolean'
   ```

   **C'est le compilateur qui s'en aperçoit, pas un test** — et c'est une preuve plus forte, pas plus faible : elle vaut pour toutes les clés à venir, sans qu'aucune ait à être écrite. *(Et la leçon est celle de la règle du projet : dire **qui** s'en aperçoit. Je ne l'avais pas cherché.)*

3. **Le plafond : est-ce le bon choix ?** La question 2 de la story disait oui, et c'est ce qui est codé. Mais ça veut dire qu'un camp au plafond ne gagne **rien** à tenir une fontaine, et qu'un camp à sec gagne double. C'est voulu — un terrain qui paie chaque tour n'est pas une carte — mais c'est une règle d'équilibrage prise par un développeur, et elle mérite un œil.

4. **Lu sur `match.board`, pas sur `boardInForce`.** Donc une Dissipation ou des Chaînes de givre ne font **rien** à la possession : une pièce endormie tient toujours sa fontaine. C'est cohérent — occuper une case n'est pas la contrôler — mais ce n'est écrit nulle part dans le PRD, et personne ne l'a tranché.

## Ce qui n'a pas été fait

- **Aucune carte ne pose une fontaine**, et `Ground` n'a pas la clé. La porte est ouverte, elle n'est pas franchie *(écart 1)*.
- **Les autres bonus** — une carte de plus, une activation de plus. Le bonus d'essai prouve ce qu'ils coûteraient ; aucun n'est livré.
- **Aucune fontaine n'est posée sur un plateau de `simulation/positions/`** : la mécanique est livrée, pas une situation de jeu qui s'en sert.
- **Rien n'est stagé ni commité**, et la version n'a pas été bumpée.
