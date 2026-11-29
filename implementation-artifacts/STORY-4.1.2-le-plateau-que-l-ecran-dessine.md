# STORY 4.1.2 · Le plateau que l'écran dessine

## Statut : ✅ **DONE** — écrite le 2026-10-25, codée le 2026-11-28, **close par la relecture le 2026-11-29**

*Demandée par l'utilisateur le 2026-10-25, après que la relecture de la 4.1 a trouvé la dette et qu'il a demandé si on pouvait la fermer tout de suite : « est ce qu'on peut faire en sorte que le test catch l'erreur alors? », puis « inclue tout ça dans une prochaine story maintenant de manière à ce que ce soit consigné parfaitement ».*

## En une phrase

**Un test qui échoue si l'écran se met à dessiner les pièces telles que les cartes les impriment, au lieu de telles qu'elles sont en ce moment.**

---

## Le défaut, tel qu'il a été mesuré à la relecture de la 4.1

**Il y a deux plateaux possibles**, et le moteur les donne tous les deux :

| Le plateau | Ce qu'il dit | Comment on l'obtient |
|---|---|---|
| **imprimé** | ce que les cartes disent — l'Archer a une portée de 4 parce que c'est écrit sur sa carte | `match.board` |
| **en vigueur** | ce qui compte maintenant — auras, modificateurs et forteresses pliés dedans | `boardInForce(match)` |

**L'écran lit le bon.** Deux fonctions de [`apps/web/lib/game.ts`](../apps/web/lib/game.ts) le font, `asText` et `piecesOf`, et chacune appelle `boardInForce(match)` dans son corps.

**Mais rien ne tient ce choix.** Remplacer les deux appels par `match.board` : **aucun test n'échoue** — mesuré à la relecture de la 4.1.

**Et aucun test ne pourrait l'attraper aujourd'hui**, parce que l'écran n'affiche qu'une lettre par pièce :

```ts
const letter = unit.id.charAt(0);
return unit.side === LOWER ? letter.toUpperCase() : letter.toLowerCase();
```

Le nom de la pièce et son camp. Or `boardInForce` remet chaque pièce **sur sa propre case** — `board.withoutUnit(unit.square).withUnit(changed)` — et ne touche ni au nom, ni au camp. Les deux plateaux donnent donc **exactement les mêmes lettres aux mêmes endroits** : il n'y a rien à voir.

---

## ⚠️ Ce que la dette consignée dans l'epic affirme de faux

L'[epic 4](../planning-artifacts/EPIC-04-application-et-plateau.md) dit, en consignant cette dette :

> *« Une position où une pièce se tient sur une colline suffit : sa portée vaut `+1` sur le plateau en vigueur, et la portée imprimée sur l'autre. »*

**C'est faux, et c'est mesuré le 2026-10-25.** Un archer de portée 4 posé sur une colline :

```
imprimé    : {"shape":"ray","range":4,"facing":"n"}
en vigueur : {"shape":"ray","range":4,"facing":"n"}
```

**Le bonus de portée d'un terrain n'est pas plié par `boardInForce`.** Il est lu au moment où on s'en sert, par `effectiveCoverage(unit, board)`. Ce que `boardInForce` plie, c'est la liste du paragraphe suivant — et la colline n'y est pas.

**Donc le commentaire de `game.ts` est faux lui aussi**, à moitié :

> *« the board in force is what counts now, auras and ground folded in »*

Les auras, oui. **Le terrain, non** — sauf la forteresse et la case libérée. À corriger dans le même lot.

---

## Ce que les deux plateaux changent vraiment — la liste, lue dans le code

Lue dans [`packages/engine/src/match/in-force.ts`](../packages/engine/src/match/in-force.ts), pas de mémoire :

| Ce qui change | Sur quoi | D'où ça vient |
|---|---|---|
| la **vitesse** | la pièce | l'aura d'un Banneret voisin |
| l'**armure** | la pièce | la bénédiction d'un Prêtre voisin |
| la **portée** | la pièce | un modificateur posé par une carte |
| **ne tient plus rien** | la pièce | Dissipation, ou l'Éclaireur qui vient de marcher |
| la **forteresse se ferme** | le terrain | une pièce se tient dedans |
| la **case libérée** | la case | le Confesseur |

**Deux de ces six n'ont besoin d'aucune carte**, donc d'aucun deck, donc d'aucun coup joué — ce sont celles dont le test doit se servir. Les deux sont **mesurées**, le 2026-10-25 :

### La bénédiction du Prêtre

```
position   : d1:priest@lower/hero:priest  d2:pikeman@lower  e8:mage@upper/hero:mage
sur d2 —
imprimé    : armor = undefined
en vigueur : armor = 1
```

### La forteresse occupée

```
position   : c4:protects  c4:pikeman@lower  e1:warrior@lower/hero:warrior  e8:mage@upper/hero:mage
sur c4 —
imprimé    : {"blocksMovement":"nobody", "blocksSight":false,"moveCost":1,"protects":true}
en vigueur : {"blocksMovement":"enemies","blocksSight":false,"moveCost":1,"protects":true,"owner":"lower"}
```

---

## Ce qu'on construit

### 1. Le choix du plateau sort des deux fonctions et devient lisible

```ts
/**
 * **Le plateau que l'écran dessine** — tel qu'il est maintenant, jamais tel
 * que les cartes l'impriment (ADR-15).
 *
 * Sorti ici pour qu'un test puisse le lire : tant que le choix était enterré
 * dans `asText` et `piecesOf`, rien ne pouvait l'attraper (relecture 4.1).
 */
export const shownBoard = (match: Match): Board => boardInForce(match);
```

`asText` et `piecesOf` l'appellent **toutes les deux**. Un seul endroit décide.

### 2. Le test qui le tient

Il ne lit pas des lettres — elles sont identiques sur les deux plateaux. Il lit **une valeur qui diffère vraiment** :

```ts
it('rend le plateau tel qu’il est, pas tel que les cartes l’impriment', () => {
  // Un pion à côté du Prêtre : son armure vaut 1 en vigueur, rien d'imprimé.
  const match = matchOn('d1:priest@lower/hero:priest d2:pikeman@lower e8:mage@upper/hero:mage');
  const d2 = squareFromName('d2');

  expect(match.board.unitAt(d2)!.armor).toBeUndefined();      // le témoin
  expect(shownBoard(match).unitAt(d2)!.armor).toBe(1);        // la règle
});
```

⚠️ **Les deux lignes, pas une.** La première est le **cas témoin** exigé par [`build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md) : sans elle, le test passerait aussi si la bénédiction était imprimée sur la carte, et il ne prouverait plus rien sur le choix du plateau.

**Et la preuve de ce test, c'est de casser la ligne** : remplacer `boardInForce(match)` par `match.board` dans `shownBoard`, lancer la suite, et relever **combien de tests rougissent et lequel**. Zéro rouge = la règle n'est tenue par rien, et la story n'est pas finie.

### 3. Le garde-fou qui interdit de contourner `shownBoard`

Le test du point 2 tient `shownBoard`. Il ne tient pas le dessin : quelqu'un pourrait écrire `match.board` **directement** dans `asText` et passer à côté.

**Le dépôt a déjà cette parade, dans le même fichier de test** — celle de la version (`game.test.ts`, 2026-10-25) lit `next.config.ts` et exige qu'il ne porte pas le numéro en clair :

```ts
expect(config).toContain("'../../package.json'");
expect(config).not.toContain(root.version);
```

Même forme ici : lire `game.ts`, **retirer les commentaires**, et exiger qu'il ne reste aucun `.board`.

C'est exact aujourd'hui, et vérifié : les **deux** seules occurrences de `.board` dans `game.ts` sont dans des commentaires, lignes 144 et 173.

### 4. Les deux commentaires faux sont corrigés

- `game.ts` — *« auras and ground folded in »* : dire ce qui est plié, et dire que le bonus de portée d'un terrain **ne l'est pas**.
- `EPIC-04` — la recette de la colline, qui ne marche pas, remplacée par celle du Prêtre, qui est mesurée.

---

## Les pièges

**Ne pas faire passer le test par `asText`.** Sa sortie est identique sur les deux plateaux : un test qui la compare serait **vert dans les deux cas**, donc un faux test — exactement la forme que [`build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md) décrit comme *« une assertion qui regarde à côté »*.

**Ne pas plier le code de production pour le test.** `freshMatch(seed)` est collé à la position `OPENING` : il ne faut **pas** lui ajouter un paramètre de position pour les besoins d'un test. Le test construit sa propre partie, comme le fait déjà `game.test.ts`, avec `newMatch(parsePosition(…), …)`.

**`shownBoard` n'est pas un enrobage inutile.** Elle n'ajoute rien au calcul, et c'est voulu : ce qu'elle ajoute, c'est **un nom qu'un test peut appeler**. Le jour où l'écran affichera une portée, elle reste le seul endroit à lire.

**Le garde-fou par lecture du fichier est un filet, pas une preuve.** Il attrape un contournement ; il ne prouve aucune règle de jeu. S'il était seul, la story serait un test de texte — d'où le point 2 **avant** lui.

---

## Les tests attendus

| Où | Ce qu'il prouve |
|---|---|
| `apps/web/lib/__tests__/game.test.ts` | le plateau rendu plie la bénédiction — **avec son cas témoin sur le plateau imprimé** |
| idem | la forteresse occupée se ferme sur le plateau rendu, et pas sur l'imprimé |
| idem | `game.ts`, commentaires retirés, ne porte aucun `.board` |

**Et la mutation, à rejouer et à écrire dans le compte rendu** : `boardInForce` → `match.board` dans `shownBoard`, puis le nombre de tests rouges **et leurs noms**.

---

## Comment on sait que c'est fini

1. **`shownBoard` existe, exportée**, et `asText` comme `piecesOf` passent par elle.
2. **Casser sa ligne fait rougir au moins deux tests nommés** — le chiffre est dans le compte rendu, mesuré, pas estimé.
3. **Les deux commentaires faux sont corrigés**, dans `game.ts` et dans l'epic.
4. `npm test` · `npm run coverage` (100 %) · `npm run typecheck` · `npm run typecheck:engine` · `npm run lint` · `npm run build` — tous au vert, les chiffres dans le compte rendu.

## Ce que cette story ne fait pas

- **Elle n'affiche rien de neuf.** Montrer une portée à l'écran est la story 4.5 ; ici on rend seulement le choix du plateau **tenable par un test**, sans attendre.
- **Elle ne touche pas à la graine fixe** (`FIRST_SEED = 2026`), la seconde dette de la 4.1. Celle-là ne se ferme pas maintenant : une vraie partie doit prendre `seedNow()` au moment où on la commence, ce qui arrive avec le déploiement de la story 4.6.
