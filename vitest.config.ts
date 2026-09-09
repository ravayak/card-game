import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: 'coverage',
      // Only the engine is measured: it is the code that must be fully tested.
      include: ['packages/*/src/**/*.ts'],
      // Only test files are excluded: an index.ts that stopped being a plain
      // barrel would otherwise slip out of the measurement unnoticed.
      exclude: ['**/*.test.ts'],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
});
