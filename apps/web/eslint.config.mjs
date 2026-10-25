/**
 * **A flat config with the plugins named, not `FlatCompat`.**
 *
 * The Supabase template ships a `FlatCompat` wrapper around
 * `next/core-web-vitals`, and it dies in this monorepo — ESLint cannot resolve
 * the shared config through the hoisted `node_modules`. ENRProCalc, in
 * production on the same stack, names its plugins instead, and that works
 * here too. Copied from it, trimmed to what this app has.
 */
import nextPlugin from '@next/eslint-plugin-next';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default [
  {
    ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', '*.config.mjs', '*.config.ts'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
    settings: { react: { version: 'detect' } },
  },
];
