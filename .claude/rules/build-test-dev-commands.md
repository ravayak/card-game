# Commandes de build, de test et de développement

> **La référence complète — chaque commande, chaque option, avec des exemples — est dans [`Docs/commandes.md`](../../Docs/commandes.md).** Ce fichier ne porte que les consignes : quand lancer quoi.

## Résumé

| Commande | Ce qu'elle fait |
|---|---|
| `npm test` | Lance tous les tests, une fois |
| `npm run test:watch` | Relance les tests à chaque enregistrement |
| `npm run coverage` | Mesure la couverture des tests, seuil à 100 % |
| `npm run typecheck` | Vérifie les types de tout le dépôt |
| `npm run typecheck:engine` | Vérifie l'isolation du moteur (ni DOM, ni Node) |
| `npm run show-board` | Affiche le plateau dans le terminal — seize affichages : `numbers`, `names`, `set <cases>`, `neighbors <case>`, `between <a> <b>`, `ray <a> <b>`, `occupied`, `movement <lower|upper>`, `homeZone <lower|upper>`, `sight`, `coverage <case> <forme:portée[:orientation]>`, `control <case>`, `reach <case>`, `escapes <case>`, `play <camp> <action[,action,…]>`, `setup <camp bas> <camp haut>` |

*(`npm run dev`, `npm run build`, `npm run lint` arrivent à l'Epic 4 ; les commandes Supabase à l'Epic 5.)*

## Les consignes

- **Après toute modification de `packages/engine`** : `npm test` **et** `npm run typecheck:engine`. Les tests sont la seule protection de cette logique et **aucune intégration continue ne les exécute** — ils doivent passer en local avant tout commit.
- **Après toute modification de types** : `npm run typecheck`. Zéro erreur est obligatoire.
- **Avant de proposer qu'une story soit terminée** : `npm run coverage`. Le seuil est à **100 %** sur `packages/` **et `scripts/`** — une fonction non exécutée par un test fait échouer la commande, et c'est la seule mesure qui vaut. **Un seul fichier de production est exclu**, `scripts/show-board.ts`, parce qu'une commande lancée dans un sous-processus n'est pas mesurable ; son comportement est prouvé autrement, en la lançant pour de vrai (`scripts/board-views.test.ts`). Rien d'autre ne doit rejoindre cette liste. Un `grep` qui trouve un nom dans un fichier de test ne prouve rien.
- **Compter les tests avec vitest, jamais avec `grep`.** `grep -c "^\s*it("` rate les tests engendrés dans une boucle — deux, à la story 1.7, d'où une ventilation fausse dans un compte rendu. La vraie :

  ```bash
  npx vitest run --reporter=json --outputFile=/tmp/v.json
  ```

  et lire `assertionResults` par fichier. **Les mesures d'un compte rendu se prennent en dernier**, après la dernière modification.
- **Ne jamais laisser une suite de tests rouge** derrière soi.
- **Toute nouvelle commande ajoutée au `package.json` est documentée dans [`Docs/commandes.md`](../../Docs/commandes.md) dans le même commit.** Sans ça la liste rouille en trois semaines.
