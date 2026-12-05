# `npm test`

Lance tous les tests une fois, avec vitest, puis rend la main. C'est la commande à passer avant chaque commit.

```bash
npm test
```

Elle exécute les fichiers `packages/*/**/*.test.ts`, `scripts/**/*.test.ts` et `apps/web/**/__tests__/**/*.test.{ts,tsx}`. Cette liste est écrite dans `vitest.config.ts`.

> ## Il faut que la base tourne — depuis la story 4.3
>
> **Les tests de la simulation parlent à la vraie base locale**, pas à une imitation. Trois choses, donc, avant `npm test` :
>
> 1. **Docker démarré** — c'est lui qui fait tourner Supabase en local.
> 2. **`npm run db:start`**, puis `npm run db:reset` : il crée les tables et pose ce que le dépôt livre. ⚠️ **À relancer aussi quand un lot change une migration** — le dernier en date est la story 4.3, qui ajoute une colonne et élargit deux clés primaires. Sans ça, des tests échouent sur une colonne qui n'existe pas dans votre base.
> 3. **Un fichier `.env.local` à la racine**, qui porte `NEXT_PUBLIC_SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`. `supabase status -o env` les donne, et `vitest.setup.ts` lit ce fichier pour les tests.
>
> **Sans ça, 13 tests rouges** — mesuré —, et leur message dit laquelle des deux variables manque. Le détail est dans [`base.md`](base.md).
>
> ### Ce que `npm test` fait à vos données
>
> | | |
> |---|---|
> | **vos parties** | **rien.** Aucun test ne les lit ni ne les touche |
> | **vos débuts de partie** *(ceux que `save-position` garde)* | **rien.** Ils survivent à la suite, graine comprise — un test le vérifie, dans l'environnement `local` où vous travaillez |
> | **ce que la suite écrit elle-même** | des parties et des débuts sous **des noms à elle**, tirés au hasard, qu'elle efface en finissant |
> | **ce que le dépôt livre** | **rien ne l'écrit** *(4.3.1)* : les deux débuts et la partie de démonstration sont posés par une migration, et la base refuse qu'on les change. Les tests les **lisent** |
>
> **Donc après une exécution, la base porte ce que le seed écrit, plus tout ce que vous y aviez mis.** *(Ça n'a pas toujours été vrai : jusqu'au 2026-12-02, le seed effaçait les débuts de partie gardés par `save-position`, et la suite était verte. Le détail est dans [`base.md`](base.md).)*
>
> **Pourquoi la base plutôt qu'une imitation.** C'est la décision de l'utilisateur à la story 4.3 — *« on va transférer les parties dans la base je ne veux plus de fichier en local »*. Il n'y a donc plus de support fichier, et rien à imiter : un test qui mentirait sur ce que la base accepte ne prouverait rien.

## Sommaire

- [Il faut que la base tourne — depuis la story 4.3](#il-faut-que-la-base-tourne--depuis-la-story-43)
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
