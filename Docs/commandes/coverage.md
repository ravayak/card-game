# `npm run coverage`

Lance les tests et **compte les lignes de code qu'ils exécutent vraiment**. Il en faut 100 % : une seule ligne jamais exécutée fait échouer la commande.

```bash
npm run coverage
```

## Sommaire

- [Ce qu'elle affiche](#ce-quelle-affiche)
- [Vérifier qu'aucun fichier n'a échappé à la mesure](#vérifier-quaucun-fichier-na-échappé-à-la-mesure)
- [Ce qui est mesuré](#ce-qui-est-mesuré)
- [Pourquoi les points d'entrée des commandes sont exclus](#pourquoi-les-points-dentrée-des-commandes-sont-exclus)
- [Les options](#les-options)

## Ce qu'elle affiche

Quand tout est couvert :

```
 % Coverage report from v8
-----------|---------|----------|---------|---------|-------------------
File       | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------|---------|----------|---------|---------|-------------------
-----------|---------|----------|---------|---------|-------------------

Statements   : 100% ( 3331/3331 )
Branches     : 100% ( 2327/2327 )
Functions    : 100% ( 491/491 )
Lines        : 100% ( 2864/2864 )
```

*(Mesuré le 2026-10-21. Les totaux augmentent à chaque story ; les chiffres du jour sont dans le compte rendu de la dernière.)*

**Le tableau est vide, et c'est normal** : il ne liste que les fichiers où une ligne manque.

Dès qu'une ligne n'est pas exécutée, son fichier apparaît avec le numéro de la ligne, et la commande sort en erreur. Par exemple :

```
 square.ts |   96.29 |      100 |      90 |   96.15 | 93
ERROR: Coverage for functions (94.11%) does not meet global threshold (100%)
```

## Vérifier qu'aucun fichier n'a échappé à la mesure

Un tableau vide a un défaut : un fichier qui ne serait plus mesuré du tout n'y apparaîtrait pas non plus. Pour voir la liste des fichiers mesurés, on lit `coverage/coverage-summary.json`, réécrit à chaque lancement :

```bash
node -e "const s=require('./coverage/coverage-summary.json'); console.log(Object.keys(s).filter(k => k !== 'total').join('\n'))"
```

Le **2026-12-03**, il en sort **72** : 37 dans `packages/engine` (les cinq `index.ts` compris), 16 dans `packages/simulation`, 8 dans `packages/card-text`, 3 dans `packages/match-log`, 7 dans l'application (`apps/web/lib/` et `apps/web/app/api/`) et 1 dans `scripts/` — `card-report.ts`, le seul fichier de ce dossier qui ne soit pas un point d'entrée. Si le nombre baisse sans qu'on ait supprimé de fichier, un fichier est sorti de la mesure.

*(Il en sortait **quarante-deux** le 2026-10-25, et ce chiffre est resté écrit ici jusqu'au 2026-12-02 — relecture de la story 4.3. Puis **73** une journée, parce que je l'avais écrit sans le mesurer : la story 4.3.1 supprime `seed.ts`, donc `packages/simulation` en porte 16 et non 17 — relevé par la relecture, passe 2. Le compte se **mesure**, avec la commande ci-dessus ; il ne se recopie pas, et il ne se devine surtout pas.)*

## Ce qui est mesuré

Tout est réglé dans `vitest.config.ts`.

| Réglage | Valeur |
|---|---|
| Seuil | **100 %** des instructions, des branches, des fonctions et des lignes |
| Fichiers mesurés | `packages/**/*.ts`, `scripts/**/*.ts`, **`apps/web/lib/**/*.ts`** et **`apps/web/app/api/**/*.ts`** *(4.2.2)* |
| Fichiers exclus | les fichiers `*.test.ts` · les **quatre points d'entrée des commandes** — `scripts/show-board.ts`, `scripts/check-cards.ts`, `scripts/match.ts`, `scripts/replay.ts` · **l'échafaudage des tests de la base**, `packages/simulation/src/db.testing.ts` *(4.3 ; le fichier, pas un motif)* · et les **deux fichiers du modèle Supabase** que nous n'avons pas écrits, `apps/web/lib/utils.ts` et `apps/web/lib/supabase/**` |
| Rapport détaillé | `coverage/index.html`, à ouvrir dans un navigateur : chaque ligne y est colorée. Ce dossier est ignoré par git |

**Pourquoi 100 %.** Le moteur n'a ni interface ni réseau : chaque ligne peut être exécutée par un test. Avec ce seuil, la question « est-ce assez testé ? » ne se pose plus.

### L'application est mesurée elle aussi — **tranché par l'utilisateur le 2026-10-25**

*(Ce document disait le contraire jusqu'à cette date : « L'application de l'Epic 4, elle, ne sera pas mesurée. » C'est faux depuis la story 4.1.)*

**Ce qui est mesuré : `apps/web/lib/**`** — ce que l'application *calcule*. **Ce qui ne l'est pas : les composants et les pages**, parce qu'un test ne peut pas les exécuter dans une mesure de couverture, et que la scène Babylon de la story 4.4 le rendra impossible pour de bon.

**C'est exactement la règle déjà écrite pour `scripts/`** : le point d'entrée est hors mesure, ce qu'il calcule ne l'est pas.

⚠️ **Hors mesure ne veut pas dire sans test.** `apps/web/components/simulation/screen.tsx` a ses propres tests — avec testing-library, dans `components/simulation/__tests__/` —, ils tournent avec les autres, ils ne comptent simplement pas dans le pourcentage. *(L'exemple était `game-board.tsx` jusqu'au 2026-10-28, jour où la page d'accueil a perdu son plateau en texte.)*

**Les fonctions non exportées comptent aussi.** Une fonction interne qu'aucun test n'exécute fait échouer la commande comme les autres.

**Les fichiers `index.ts` ne sont pas exclus.** Ils ne font que réexporter leur dossier ; si quelqu'un y glissait une ligne de logique, elle doit être mesurée.

## Pourquoi les points d'entrée des commandes sont exclus

Chacun de ces **quatre** fichiers lit les arguments de la ligne de commande, imprime une réponse et rend un code de sortie. Il ne calcule rien : le calcul vit dans un fichier à côté, qui est mesuré. *(Ce compte a dit « cinq » une journée, le 2026-12-02 : un cinquième point d'entrée y est entré le matin et en est sorti le soir, supprimé avec la commande de seed par la story 4.3.1. **Il se lit sur `vitest.config.ts`, il ne se recopie pas.**)*

Les tests vérifient ces commandes en les lançant pour de vrai, dans un autre processus. Or l'outil de mesure ne voit pas ce qui s'exécute dans un autre processus : ces fichiers ne peuvent donc pas être mesurés.

Un fichier entre dans cette liste à trois conditions, écrites dans [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) : être le fichier qu'appelle un script du `package.json`, ne contenir aucune logique, et être lancé pour de vrai par un test.

⚠️ **Et `packages/simulation/src/db.testing.ts` n'est pas un point d'entrée** : c'est l'échafaudage des tests de la base, exclu pour la même raison que les fichiers `*.test.ts`. Il est nommé **fichier par fichier** dans `vitest.config.ts`, pas par un motif — un motif `*.testing.ts` ferait sortir de la mesure tout fichier futur ainsi nommé, sans que personne le décide.

Cette règle vient de la story 1.3. `scripts/` n'était pas mesuré, et une constante utilisée avant d'être déclarée est passée inaperçue.

## Les options

| Option | Ce qu'elle change |
|---|---|
| `--coverage.thresholds.lines=0` *(et de même `functions`, `branches`, `statements`)* | abaisse le seuil, pour voir l'état de la couverture sans que la commande échoue |
| `--reporter=verbose` | ajoute le nom de chaque test au rapport |

```bash
npm run coverage -- --coverage.thresholds.lines=0 --coverage.thresholds.functions=0 --coverage.thresholds.branches=0 --coverage.thresholds.statements=0
```
