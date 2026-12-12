/**
 * **Open the door the choice designates** — story 4.2.2.
 *
 * `storeChosen()` reads `--scope`; this very file turns it into a
 * `MatchStore`, and gives `answer()` what it needs to read the match we have
 * loaded.
 *
 * ## ⚠️ Why this lives neither in `scripts/` nor in `apps/web`
 *
 * All three callers need it: `npm run match`, `npm run replay`, and the
 * `/simulation` page. It was written **twice** at story 4.2, in both commands;
 * the page would have made a third copy of it. A rule of the repository
 * already says so — a verb of the simulation lives in `packages/simulation`,
 * never anywhere else.
 *
 * ## ⚠️ The match is loaded BEFORE `answer()`
 *
 * Reading the database is asynchronous; `answer()` and `replayAnswer()` are
 * synchronous and must stay that way — that is what keeps the command line,
 * the web route and all their tests simple. So we load **the** match the line
 * names, and hand it back through a synchronous reader that knows only it.
 */
import { createClient } from '@supabase/supabase-js';

import type { CardStore } from './card-store';
import { cardsInDatabase } from './card-store-db';
import { connectionIn, type Env } from './connection';
import type { MatchStore } from './match-store';
import { type SupabaseLike, matchesInDatabase, rowsInSupabase } from './match-store-db';
import type { Chosen, Scope } from './store-chosen';
import { START_GAME, START_GAME_FROM } from './verbs';
import type { SavedMatch } from './saved-match';
import { type StartStore, type StartsInHand, inHandOf, startsInDatabase } from './start-store';
import { idOfShipped } from './match-store-db';

/**
 * **The door the chosen backing store opens.**
 *
 * ⚠️ **One cast, and one only in the whole repository.** The Supabase client
 * type carries four generic parameters and TypeScript gives up comparing it to
 * `SupabaseLike` — "type instantiation is excessively deep". What that client
 * must be able to do is proven separately, against a test client, in
 * `match-store-db.test.ts`.
 */
export function storeOpened(chosen: Chosen, env: Env, version: string): MatchStore {
  const { url, key } = connectionIn(env);
  const client = createClient(url, key) as unknown as SupabaseLike;
  return matchesInDatabase(rowsInSupabase(client), chosen.scope, version);
}

/**
 * **The cards of this scope** — story 4.4.
 *
 * ⚠️ **It exists for the same reason as `storeOpened`**: three callers need it
 * — the two commands and the pages —, and opening a Supabase client in three
 * places would make three ways of configuring it.
 */
export async function cardsOpened(chosen: Chosen, env: Env): Promise<CardStore> {
  const { url, key } = connectionIn(env);
  return await cardsInDatabase(rowsInSupabase(createClient(url, key) as unknown as SupabaseLike), chosen.scope);
}

/**
 * **The match the line names**, or nothing when the line creates one.
 *
 * Every line except `start-game` and `start-game-from` starts with the
 * identifier of its match *(3.8.4)* — that is what allows loading it before
 * `answer()`.
 */
export const namedInLine = (words: readonly string[]): string | undefined =>
  words[0] === START_GAME || words[0] === START_GAME_FROM || words[0] === undefined ? undefined : words[0];

/**
 * **Where the matches live, in one sentence** — what the page prints under its
 * list, and what a refusal names when it did not find the match.
 */
export const keptInBase = (scope: Scope): string => `the database — ${scope}`;

/**
 * **The context, with the database behind it when that is what was chosen.**
 *
 * It serves both shapes — the one of `answer()` and the one of
 * `replayAnswer()` — because the two carry only one thing in common: `read`.
 * With files, nothing is replaced: the original path goes through
 * `checkedLog`, which says **which** file is not readable, and reading the
 * same match twice by two paths would take that message away.
 */
export function overStore<T extends { readonly read: (id: string) => string; readonly keptIn?: string | undefined }>(
  chosen: Chosen,
  disk: T,
  named: string | undefined,
  loaded: SavedMatch | undefined,
): T {
  return {
    ...disk,
    // **And the refusal says the database, not a folder** (4.2.2). Sending
    // somebody digging through a folder for a match that lives in the
    // database would make them doubt an identifier that is correct.
    keptIn: keptInBase(chosen.scope),
    read: (id: string) => {
      if (loaded === undefined || id !== named) throw new Error(`no match is called ${id} in ${chosen.scope}`);
      return JSON.stringify(loaded);
    },
  };
}

/**
 * **Everything a page or a command has to open** — story 4.3.
 *
 * The matches, the starts of a match, and the starts **loaded in advance**
 * because `answer()` is synchronous and reading the database is not.
 */
export async function simulationOpened(
  chosen: Chosen,
  env: Env,
  version: string,
): Promise<{ store: MatchStore; starts: StartStore; held: StartsInHand; cards: CardStore }> {
  const { url, key } = connectionIn(env);
  const rows = rowsInSupabase(createClient(url, key) as unknown as SupabaseLike);
  const starts = startsInDatabase(rows, chosen.scope);
  // ⚠️ **The cards TOO** *(4.4)*: this was the last thing the callers read
  // from the disk, and a single opening serves them all.
  const [all, cards] = await Promise.all([starts.all(), cardsInDatabase(rows, chosen.scope)]);
  return { store: matchesInDatabase(rows, chosen.scope, version), starts, held: inHandOf(all), cards };
}

/**
 * **The matches shipped with the game, under both names one can type.**
 *
 * The database stores them under a computed fingerprint; **we type them by
 * their name** — `mate-in-nine`. The door that refuses to write on them
 * compares what was typed against this list: without the name in it, playing
 * on a shipped match went through the door and was only stopped in the
 * database, by a message that shows the fingerprint instead of the name
 * *(review of 2026-12-01, blocker 2)*.
 */
export function shippedAsTyped(words: readonly string[], shipped: readonly string[]): readonly string[] {
  // ⚠️ **Every word, not just the first.** The name of a shipped match is
  // typed at the head of the line — `mate-in-nine lower endTurn` —, and
  // looking for it everywhere costs nothing: the list is only used by
  // `includes`, so a name appearing in it twice changes no answer. *(It
  // carried an "and what if there is none?" up to 4.3.1; that was only
  // reachable through `keep-as`, which has been removed.)*
  return [...shipped, ...words.filter((word) => shipped.includes(idOfShipped(word)))];
}
