/**
 * **Reading a card in a human language**, wherever it comes from.
 *
 * The package imports nothing but `@card/engine` — its types and its lists —
 * and nothing else: no `node:fs`, no DOM, no npm dependency. It runs in the
 * terminal, in the browser, and tomorrow on the server. `dependencies.test.ts`
 * pins that down.
 */
export * from './dictionary';
export * from './message';
export * from './text';
export * from './sheet';
export * from './languages';
