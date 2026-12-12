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
      // **And the API route** *(4.2.2)*. It held no logic before that story;
      // it now carries two pieces of it — re-reading the two choices the way
      // the command re-reads them, and building a refusal's answer —, and
      // **the parity of refusals between the page and the terminal lives
      // there**. A test imports it and runs it for real, so it is measured
      // like the rest: review of 2026-12-01, finding 3.
      include: ['packages/**/*.ts', 'scripts/**/*.ts', 'apps/web/lib/**/*.ts', 'apps/web/app/api/**/*.ts'],
      exclude: [
        // Test files, of course.
        '**/*.test.ts',
        // **And what serves the tests alone** *(4.3)*: `db.testing.ts` gives a
        // test what it needs to talk to the real database and to erase what it
        // has written. It is not game code, and its name says so.
        //
        // ⚠️ **The file, not the pattern** *(review of 2026-12-02, finding
        // 10)*. It used to be `**/*.testing.ts`, and a pattern **widens by
        // itself**: the next file named that way would have left the measure
        // without anyone deciding it, in the only measure that proves
        // anything. One more file is named here, by hand.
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
        // Story 4.4. It reads its branch, writes a file, prints where. The SQL
        // it writes is in `scripts/card-seed.ts`, which IS measured, and it is
        // run for real by `write-card-seed-command.test.ts`.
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
