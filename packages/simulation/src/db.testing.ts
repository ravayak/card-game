/**
 * **What it takes to let a test speak to the REAL database** — story 4.3.
 *
 * The user settled it on 2026-12-01: *« c'est intolérable, il faut réaliser
 * des tests qui testent la vraie base »*. Before that, the tests that touched
 * the database spoke to some thirty lines of TypeScript that stored the rows
 * in an array — and that array knew none of the rules Postgres imposes, so it
 * accepted what Postgres refuses.
 *
 * ## ⚠️ This file is not game code
 *
 * It only serves the tests, and the coverage measurement excludes it for that
 * reason — just as it excludes the commands' entry points. It is named
 * `.testing.ts` so that this shows in its name.
 *
 * ## ⚠️ The seed's tests work in `prod`
 *
 * The seed erases what it had written before rewriting: that is what makes it
 * possible to run it again. Run in `local` while another test works there, it
 * carried away what that other test had just written — measured on 2026-12-01,
 * a red test one time out of two. Its own tests therefore go into `prod`,
 * which nobody else uses.
 *
 * ⚠️ **And what it erases has become narrow** *(2026-12-02)*: `{ scope,
 * shipped: true }`, so **what it wrote itself** and nothing else. Back when
 * the filter used to be `{ scope }` alone, it carried away the starts the user
 * had kept with `save-as` — that is blocker 1 of the third review pass of
 * story 4.3.
 *
 * ## ⚠️ A test never erases what it did not write
 *
 * The local database carries your matches. Each test therefore works under **a
 * name of its own**, drawn at random, and erases only what carries that name.
 */
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';

import { connectionIn } from './connection';
import { type Rows, type SupabaseLike, MATCH_TABLE, rowsInSupabase } from './match-store-db';
import { START_TABLE } from './start-store';
import { type Scope, LOCAL } from './store-chosen';

/** The real local database, through the variables of `.env.local`. */
export function theBase(): Rows {
  const { url, key } = connectionIn(process.env);
  return rowsInSupabase(createClient(url, key) as unknown as SupabaseLike);
}

/** A name no other test carries — so as to erase only its own. */
export const aNameOfItsOwn = (): string => `test-${randomUUID()}`;

/**
 * **Erases what this test wrote, and nothing else.**
 *
 * The starts by their name, the matches by their identifier. Whatever is not
 * named here survives — including the user's matches.
 */
export async function forgetWhatWasWritten(
  rows: Rows,
  what: { readonly starts?: readonly string[]; readonly matches?: readonly string[] },
  scope: Scope = LOCAL,
): Promise<void> {
  for (const name of what.starts ?? []) await rows.remove(START_TABLE, { name, scope });
  for (const id of what.matches ?? []) await rows.remove(MATCH_TABLE, { id, scope });
}
