# Compte rendu — STORY 4.1.2 · Le plateau que l'écran dessine

## Statut : ✅ **DONE** — codé le 2026-11-28, les cinq constats de la relecture traités, **vérifiés et clos par la relecture le 2026-11-29**

> ⚠️ **Je ne touche à aucun statut.** C'est la relecture qui clôt les trois fichiers.

---

## En une phrase

**Le choix du plateau que l'écran dessine vit maintenant dans une fonction nommée, `shownBoard(match)`, et trois tests la tiennent — là où la relecture de la 4.1 en comptait zéro.**

---

## Les fichiers livrés

| Fichier | Ce qui change |
|---|---|
| `apps/web/lib/game.ts` | **`shownBoard(match)`**, exportée ; `asText` et `piecesOf` la traversent toutes les deux. Et le commentaire faux est corrigé |
| `apps/web/lib/__tests__/game.test.ts` | **trois tests** sous *« the board the screen draws »* |
| **`packages/simulation/src/saved-match.test.ts`** | **un test de plus** — la forteresse prise, dans le dessin **qu'un humain lit** *(ajouté après la relecture, constat n°4)* |
| `planning-artifacts/EPIC-04-application-et-plateau.md` | la dette n°1 passe en ✅ **fermée**, avec le compte de rouges |
| `implementation-artifacts/STORY-4.1.2-…md` | statut 🔨 **EN COURS** |

---

## Les mesures

*Toutes reprises après la dernière modification.*

| Commande | Résultat |
|---|---|
| `npm test` | **68 fichiers · 2493 tests · 0 échec** *(2489 avant la story : quatre tests neufs)* |
| `npm run coverage` | **100 %** — 4189 / 2914 / 722 / 3554 |
| `npm run typecheck` · `:engine` · `:web` · `lint` | **0** |
| `npm run build` | ⚠️ **échoue à la première tentative**, passe à la seconde — voir *« hors lot »* en bas |
| `npm run check-cards` | `no problem in 38 cards` |

### Les deux mutations, mesurées sur la suite entière

`npx vitest run --reporter=json`, chacune suivie d'un `sha256sum -c` **vert** : les fichiers sont rendus intacts.

| # | La ligne cassée | Rouges | Lesquels, nommément | Avant |
|---|---|---|---|---|
| **M1** | `boardInForce(match)` → `match.board` dans `shownBoard`, `apps/web/lib/game.ts` | **3** | *« folds a Priest's blessing onto the piece beside him »* · *« closes an occupied fortress on the screen's board »* · *« never reaches for the printed board anywhere in game.ts »* | **0** |
| **M2** | les **deux** `boardInForce(match)` de `packages/simulation/src/saved-match.ts` → `match.board` | **1** | *« draws a taken fortress as closed, which the printed board does not say »* | **0** |

**M1 rejouée trois fois** — après l'écriture des tests, après le changement de l'écart n°1, et après le commentaire ajouté. Trois rouges les trois fois.

**M2 n'existait pas dans la story.** C'est la relecture qui l'a demandée, et le **0 rouge d'avant est mesuré** : c'est le constat qui portait la vraie valeur du lot *(voir l'écart n°4)*.

## Ce que j'ai vérifié moi-même, et comment

**Les deux mesures que la story annonce, je les ai reproduites avant d'écrire une ligne de test** — un fichier jetable à la racine, les deux positions données au moteur :

```
=== d2   (d1:priest@lower/hero:priest d2:pikeman@lower e8:mage@upper/hero:mage)
  armure   imprimé / en vigueur : undefined / 1

=== c4   (c4:protects c4:pikeman@lower e1:warrior@lower/hero:warrior e8:mage@upper/hero:mage)
  terrain  imprimé    : {"blocksMovement":"nobody","blocksSight":false,"moveCost":1,"protects":true}
  terrain  en vigueur : {"blocksMovement":"enemies","blocksSight":false,"moveCost":1,"protects":true,"owner":"lower"}
```

**Les deux se reproduisent exactement**, un mois après avoir été prises. Elles ne venaient pas de ma mémoire et je ne les ai pas crues sur parole.

**Et la dette était bien encore ouverte** : avant de commencer, `grep` sur `game.ts` montrait **deux** appels à `boardInForce` à deux endroits, et **aucune** mention de `boardInForce` ni de `shownBoard` dans le fichier de test.

---

## Les écarts par rapport à la story

### 1. ~~Le test de la forteresse ne lit plus « à qui elle est »~~ — ⚠️ **ma raison était fausse**

**Ce que j'avais écrit ici, et dans le code livré** : que le type public `Terrain` ne déclare pas `owner`.

**C'est faux.** `Terrain` le déclare — `packages/engine/src/board/board.ts:335` :

```ts
export type Terrain =
  | (TerrainProperties & { readonly blocksMovement: typeof BLOCKS_NOBODY | typeof BLOCKS_EVERYBODY })
  | (TerrainProperties & { readonly blocksMovement: typeof BLOCKS_ENEMIES; readonly owner: Side });
```

Une **union discriminée** : `owner` est sur la branche `BLOCKS_ENEMIES`, et le `TS2339` venait de l'union **non resserrée**, pas d'un champ absent. Vérifié par la relecture, puis par moi.

**Le test lit maintenant les deux**, l'union resserrée par un `if` — la forme qu'emploie déjà `board/notation.ts:694` :

```ts
expect(taken?.blocksMovement).toBe(BLOCKS_ENEMIES);
if (taken?.blocksMovement === BLOCKS_ENEMIES) expect(taken.owner).toBe('lower');
```

Le `if` ne peut rien cacher : l'assertion du discriminant est juste au-dessus et ferait échouer le test avant lui.

**Ce que cette faute coûte, et ce qu'elle ne coûte pas.** La preuve du test n'était pas entamée — `conquered()` écrit `blocksMovement` et `owner` dans la même ligne, donc lire l'un prouvait déjà l'autre. Ce qui était en cause, c'est **une affirmation fausse livrée dans un commentaire de code**, qui aurait découragé le suivant d'essayer. C'est exactement ce que la règle du dépôt interdit : *« on n'écrit jamais "impossible" ; on écrit ce qu'on a essayé et ce que ça a donné »*. Je ne l'avais pas essayé.

⚠️ **Et je n'ai pas élargi le type du moteur** : `packages/engine` n'a aucune ligne de diff dans ce lot.

### 2. Le garde-fou compte les appels au lieu de compter les occurrences

La story écrivait `expect(code).not.toContain('.board')`. Elle y est. J'ai ajouté **trois** assertions à côté — et mon compte rendu n'en déclarait que deux *(relecture, mineur)* —, parce que `not.toContain` **passerait aussi si quelqu'un supprimait les deux dessins** :

```ts
expect(code).toContain('boardInForce(match)');          // la ligne existe encore
expect(code).toContain('export const shownBoard');      // la fonction est là
expect(code.match(/shownBoard\(match\)/g)).toHaveLength(2);  // les deux dessins la traversent
```

Déclarée une fois, appelée deux fois — un par dessin. C'est le cas témoin du garde-fou.

### 3. L'epic était déjà à moitié corrigé

La story demandait de corriger la recette fausse de la colline dans l'epic 4. **Elle l'était déjà**, faite le 2026-10-25 en même temps que la story : l'epic porte son propre avertissement, avec la mesure. Je n'ai donc eu qu'à **fermer la dette** et y écrire le compte de rouges.

Le commentaire faux de `game.ts` — *« auras and ground folded in »* —, lui, était bien encore là. Il dit maintenant les six choses que `in-force.ts` plie, et **que le bonus de portée d'un terrain n'en fait pas partie**.

---

### 4. ⚠️ La story travaillait un fichier que personne n'importe

**Relevé par la relecture, et c'est le constat qui porte la vraie valeur du lot.**

Vérifié moi-même : depuis le 2026-10-28, **rien n'importe `apps/web/lib/game.ts`** en dehors de son propre test — la seule mention qui reste dans `app/page.tsx` est un **commentaire**.

Le plateau qu'un humain lit aujourd'hui sort de **`drawMatch`**, dans `packages/simulation/src/saved-match.ts` : c'est ce que `/simulation` et `npm run match` impriment. Il porte **le même choix**, à deux endroits, et **rien ne le tenait** — remplacer les deux appels par `match.board` : **0 rouge sur 2492**, mesuré.

Donc la story, telle qu'écrite, fermait la dette là où elle ne se lit pas. **Un test de plus la ferme là où elle se lit** : la légende de `drawMatch` imprime *« stops enemies »* pour une forteresse prise, et rien pour une forteresse vide — le cas témoin. M2 → **1 rouge**, nommé.

⚠️ **Et mon lot avait supprimé la phrase qui justifiait de tenir quelque chose dans ce fichier.** L'ancien commentaire disait *« this file is what stories 4.3 to 4.5 will copy »* ; je l'avais perdue en récrivant. Elle est de retour, avec ce qu'on sait de plus : le fichier n'a aucun consommateur, il est gardé comme la frontière que les stories 4.3 à 4.5 reprendront, et le plateau lu aujourd'hui est ailleurs.

### 5. Deux phrases de l'epic ne pouvaient pas être vraies ensemble

La dette y était marquée ✅ **fermée**, et quatre lignes plus bas une phrase **au présent** disait *« aucun test ne pourrait le voir aujourd'hui »*. Récrit : le défaut **tel qu'il était**, puis un tableau de ce qui le tient maintenant, **aux deux endroits**, avec les rouges avant et après.

---

## Ce sur quoi je demande au relecteur d'insister

1. **`shownBoard` est une fonction d'une ligne qui n'ajoute aucun calcul.** La story prévient que ce n'est pas un enrobage inutile — ce qu'elle ajoute est **un nom qu'un test peut appeler**. À juger : est-ce que ça vaut une fonction exportée, ou est-ce que le garde-fou par lecture de fichier aurait suffi seul ? Mon avis est non, et la story le dit avant moi : un test de texte ne prouve aucune règle de jeu.

2. **Le troisième test lit un fichier source.** C'est un filet, pas une preuve, et je ne prétends pas l'inverse. Mais il est le seul à attraper quelqu'un qui écrirait `match.board` directement dans `asText`. À vérifier qu'il ne passe pas pour plus qu'il n'est.

3. **Le cas témoin de la bénédiction.** `expect(match.board.unitAt(d2)?.armor).toBeUndefined()` — sans cette ligne, le test passerait aussi si l'armure était imprimée sur la carte du Piquier. À vérifier que je l'ai mise au bon endroit et qu'elle porte bien sur le plateau **imprimé**.

---

## Ce qui n'a pas été fait

- **Rien n'est visible à l'écran**, et c'est voulu : montrer une portée est la story 4.5. Cette story rend seulement le choix **tenable par un test**.
- **La graine fixe reste fixe.** `FIRST_SEED = 2026`, la seconde dette de la 4.1, n'est pas touchée — elle demande `seedNow()` au moment où une vraie partie commence, donc le déploiement de la story 4.6. La story 4.1.2 le dit explicitement.
- **Aucun bump de version** : le joueur ne voit aucune différence.
- **Rien n'est commité**, l'index est vide.

---

## ⚠️ Hors lot, et c'est une décision de l'utilisateur

**`npm run build` échoue à la première tentative**, sur un `SecurityFatalError` de Next.js :

> *« Your version of Next.js is affected by a known security vulnerability. »*

`next@16.4.3` *(déclaré `^16.4.2` dans `apps/web/package.json`)*. **Relancer la commande passe** — le build réussit, code de sortie 0, les seize pages se fabriquent et `/cards` reste en `○ (Static)`.

Le message propose `next upgrade --agent=security`. **Je ne l'ai pas lancé** : mettre à jour une dépendance est une décision, pas une mesure, et celle-ci traverse git → Vercel → production. La relecture avait vu la même chose et a pris la même décision.

⚠️ **Ce n'est pas la story qui l'a causé** : `packages/` et `apps/web/package.json` n'ont aucune ligne de diff touchant Next dans ce lot.
