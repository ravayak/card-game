/**
 * **What every test receives before it starts** — story 4.3.
 *
 * The tests that touch the database talk to **the real local database** since
 * 2026-12-01, and they need its address and its key. They live in `.env.local`,
 * at the root, as they do for the two commands and for Next.js.
 *
 * ⚠️ **So `npm test` requires the Supabase stack to be running** — `npm run
 * db:start`. It is the user's decision: *« c'est intolérable, il faut réaliser
 * des tests qui testent la vraie base »*.
 *
 * ⚠️ **What is already in the environment wins**: `loadEnvFile` replaces
 * nothing, so aiming at another database for one run stays possible.
 */
import { join } from 'node:path';

import { beforeEach } from 'vitest';

/**
 * **Every test starts with a browser that has kept nothing** — asked for by the
 * user on 2026-12-09, after story 4.6.
 *
 * ⚠️ **The chosen language is kept in `localStorage`**, and it leaked from one
 * test to the next: a test clicking « English » left `'en'` behind it, so every
 * test played **after** it opened its cards in English — and the same test
 * played **alone** opened them in French. **Five tests fell in shuffled order**
 * *(`--sequence.shuffle.tests`)*, across three files, and none of them noticed
 * in the usual order.
 *
 * **So it is here and not in a test file**: a `beforeEach` per file cures that
 * file and leaves the next one sick. A test that depends on its rank in the
 * suite will lie one day in the other direction.
 *
 * ⚠️ **And there are tests with no browser** — the engine, the commands, the
 * database: `localStorage` does not exist there, hence the question asked
 * before clearing.
 */
beforeEach(() => {
  if (typeof localStorage !== 'undefined') localStorage.clear();
});

try {
  process.loadEnvFile(join(import.meta.dirname, '.env.local'));
} catch {
  // No file: the tests that need one will say so, naming the variable that is
  // missing.
}
