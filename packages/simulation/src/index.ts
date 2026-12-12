/**
 * **What the package exposes** — and nothing else: it re-exports its files.
 *
 * Two sorts of things come out of here:
 *
 * - **what computes** — `answer()`, `replayAnswer()`, and everything they use.
 *   Pure functions: they are given a `Context`, they give back text. That is
 *   what the command line and the web route both call;
 * - **where the files are** — `simulationHome()` and what follows from it. The
 *   package says **where**; the entry point and the web route are the ones that
 *   **read** (story 4.1.1);
 * - **what can be typed** — `VERBS` and `ENGINE_WORDS`, which the page reads to
 *   draw its cheat sheet, and on which `saved-match.ts` composes its refusals
 *   (4.1.3).
 *
 * ⚠️ **`verbs.ts` imports nothing but the engine**, so that a server component
 * can read that list without dragging `node:fs` along with it.
 */
export * from './card-store';
export * from './verbs';
export * from './home';
export * from './actions';
export * from './board-views';
export * from './saved-match';
export * from './on-disk';
export * from './match-store';
export * from './notes';
export * from './store-chosen';
export * from './match-store-db';
export * from './card-store-db';
export * from './connection';
export * from './drift';
export * from './store-open';
export * from './start-store';
