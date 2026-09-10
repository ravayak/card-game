import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/src/**/*.test.ts', 'scripts/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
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
        // Nothing else may be added here: an index.ts that stopped being a
        // plain barrel would otherwise slip out of the measurement unnoticed.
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
