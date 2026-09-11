import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/src/**/*.test.ts', 'scripts/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // `text` prints the total; its per-file table comes out empty when
      // nothing is missing, so a file that silently dropped OUT of the
      // measurement would not show. `json-summary` writes the per-file
      // numbers to coverage/coverage-summary.json, which is how you check
      // that a given file was measured at all (see Docs/commandes.md).
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      // The engine AND the scripts. Leaving scripts out cost us a real bug in
      // story 1.3 (a constant used before it was declared), found by hand.
      include: ['packages/*/src/**/*.ts', 'scripts/**/*.ts'],
      exclude: [
        // Test files, of course.
        '**/*.test.ts',
        // And the one entry point. It holds nine lines and no branch of its
        // own: reading process.argv, printing, and the exit code. A coverage
        // run cannot see them, because board-views.test.ts proves them by
        // running the command in a subprocess, which v8 does not measure.
        // Everything it draws lives in board-views.ts, which IS measured.
        // Nothing else may be added here: an index.ts that stopped merely
        // re-exporting its folder would otherwise slip out of the measurement
        // unnoticed.
        'scripts/show-board.ts',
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
