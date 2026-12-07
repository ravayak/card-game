import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // **`@/` is the application's own root**, the alias its `tsconfig.json`
  // declares. This file lives at the repository root, so it has to be said
  // again here — ENRProCalc says it in its own config, which sits inside the
  // app and can write `.`.
  resolve: { alias: { '@': resolve(import.meta.dirname, 'apps/web') } },
  test: {
    setupFiles: ['./vitest.setup.ts'],
    include: ['packages/*/**/*.test.ts', 'scripts/**/*.test.ts', 'apps/web/**/__tests__/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**'],
    coverage: {
      provider: 'v8',
      // `text` prints the total; its per-file table comes out empty when
      // nothing is missing, so a file that silently dropped OUT of the
      // measurement would not show. `json-summary` writes the per-file
      // numbers to coverage/coverage-summary.json, which is how you check
      // that a given file was measured at all (see Docs/commandes/README.md).
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      // The engine AND the scripts. Leaving scripts out cost us a real bug in
      // story 1.3 (a constant used before it was declared), found by hand.
      // `packages/**`, not `packages/*/src/**`: a data package keeps its files
      // at its own root (`packages/rules`), and one that says `src` would let
      // a production file posted there slip out of the measurement — found by
      // the review of story 2.8, with a dead file that kept the run at 100%.
      // This list and the one above must stay the same shape.
      // **And what we wrote in the application** (story 4.1). `apps/web/lib/**`
      // and not `apps/web/**`: the rest of the folder is either the Supabase
      // template's own code — which we did not write and do not make work — or
      // a component, which a test cannot run today and which Babylon will make
      // impossible to run tomorrow (story 4.4). It is the same line as for
      // `scripts/`: the entry point is out, what it computes is in.
      // **Et la route de l'API** *(4.2.2)*. Elle n'avait aucune logique avant
      // cette story ; elle en porte maintenant deux morceaux — relire les deux
      // choix comme la commande les relit, et fabriquer la réponse d'un refus
      // —, et **la parité des refus entre la page et le terminal vit là**. Un
      // test l'importe et la lance pour de vrai, donc elle se mesure comme le
      // reste : relecture du 2026-12-01, constat 3.
      include: ['packages/**/*.ts', 'scripts/**/*.ts', 'apps/web/lib/**/*.ts', 'apps/web/app/api/**/*.ts'],
      exclude: [
        // Test files, of course.
        '**/*.test.ts',
        // **Et ce qui ne sert qu'aux tests** *(4.3)* : `db.testing.ts` donne à
        // un test de quoi parler à la vraie base et d'effacer ce qu'il a
        // écrit. Ce n'est pas du code du jeu, et son nom le dit.
        //
        // ⚠️ **Le fichier, pas le motif** *(relecture du 2026-12-02, constat
        // 10)*. C'était `**/*.testing.ts`, et un motif **s'élargit tout
        // seul** : le prochain fichier ainsi nommé serait sorti de la mesure
        // sans que personne le décide, dans la seule mesure qui prouve
        // quelque chose. Un fichier de plus se nomme ici, à la main.
        'packages/simulation/src/db.testing.ts',
        // And the command entry points — and ONLY those. Each holds a handful of
        // lines and no branch of its own: reading `process.argv` or a data file,
        // printing, and the exit code. A coverage run cannot see them, because
        // each is proven by running the command in a subprocess, which v8 does
        // not measure. Everything they draw lives in a file that IS measured —
        // `board-views.ts`, `card-report.ts`, `saved-match.ts`.
        //
        // **The bar to join this list**: be the `scripts/*.ts` a `package.json`
        // script points at, hold no logic of its own, and be run for real by a
        // test. Nothing else: an index.ts that stopped merely re-exporting its
        // folder would otherwise slip out of the measurement unnoticed.
        'scripts/show-board.ts',
        'scripts/check-cards.ts',
        'scripts/match.ts',
        'scripts/replay.ts',
        // Story 4.4. Il lit sa branche, écrit un fichier, imprime où. Le SQL
        // qu'il écrit est dans `scripts/card-seed.ts`, qui EST mesuré, et il
        // est lancé pour de vrai par `write-card-seed-command.test.ts`.
        'scripts/write-card-seed.ts',
        // The Supabase template's own files, shipped by `create-next-app` and
        // untouched by us. We do not measure code we did not write and do not
        // exercise — and the day we do touch one of them, it comes off this
        // list in the same commit.
        'apps/web/lib/utils.ts',
        'apps/web/lib/supabase/**',
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
});
