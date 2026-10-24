import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/**/*.test.ts', 'scripts/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // `text` prints the total; its per-file table comes out empty when
      // nothing is missing, so a file that silently dropped OUT of the
      // measurement would not show. `json-summary` writes the per-file
      // numbers to coverage/coverage-summary.json, which is how you check
      // that a given file was measured at all (see Docs/commandes/coverage.md).
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      // The engine AND the scripts. Leaving scripts out cost us a real bug in
      // story 1.3 (a constant used before it was declared), found by hand.
      // `packages/**`, not `packages/*/src/**`: a data package keeps its files
      // at its own root (`packages/rules`), and one that says `src` would let
      // a production file posted there slip out of the measurement — found by
      // the review of story 2.8, with a dead file that kept the run at 100%.
      // This list and the one above must stay the same shape.
      include: ['packages/**/*.ts', 'scripts/**/*.ts'],
      exclude: [
        // Test files, of course.
        '**/*.test.ts',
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
