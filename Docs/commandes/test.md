# `npm test`

Lance tous les tests une fois, avec vitest, puis rend la main. C'est la commande à passer avant chaque commit.

```bash
npm test
```

Elle exécute les fichiers `packages/*/**/*.test.ts` et `scripts/**/*.test.ts`. Cette liste est écrite dans `vitest.config.ts`.

## Sommaire

- [Les options](#les-options)
- [Compter les tests](#compter-les-tests)
- [Et la couverture ?](#et-la-couverture-)

## Les options

| Option | Ce qu'elle change | Exemple |
|---|---|---|
| *un chemin de fichier* | ne lance que ce fichier | `npm test -- packages/engine/src/board/square.test.ts` |
| `-t "motif"` | ne lance que les tests dont le nom contient ce motif ; les autres sont marqués *skipped* | `npm test -- -t "corners"` |
| `--reporter=verbose` | affiche chaque test sur sa ligne, au lieu d'un résumé | `npm test -- --reporter=verbose` |
| `--bail=1` | s'arrête au premier test qui échoue | `npm test -- --bail=1` |
| `--no-color` | retire les couleurs, pour copier la sortie ailleurs | `npm test -- --no-color` |

## Compter les tests

On les compte avec vitest, jamais avec `grep`. Un `grep` ne voit pas les tests créés dans une boucle :

```bash
npx vitest run --reporter=json --outputFile=/tmp/v.json
```

Le nombre de tests de chaque fichier est dans le champ `assertionResults` du fichier produit.

## Et la couverture ?

Pour mesurer la couverture, on lance [`npm run coverage`](coverage.md), pas `npm test -- --coverage` : seule la première porte les réglages et le seuil de 100 %.
