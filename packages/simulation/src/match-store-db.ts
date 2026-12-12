/**
 * **The door of the matches, held by the database** — story 4.2.
 *
 * ## ⚠️ Two halves, and that is the whole point
 *
 * | | |
 * |---|---|
 * | `matchesInDatabase(rows, scope)` | **what translates**: which table, which columns, which filter. That is where the mistakes live, and it is measured line by line |
 * | `rowsInSupabase(client)` | **what calls**: four lines that speak to `@supabase/supabase-js`. Measured too, against a test client, because a mistyped method name is a mistake like any other |
 *
 * Without this cut, no test could judge the translation without Docker — and
 * the whole suite of the repository runs without installing anything.
 *
 * ## ⚠️ Where this file lives, and why not in the application
 *
 * **The story announced this backing store in `apps/web`.** It is here, and
 * here is the reason: `npm run match` needs it as much as the `/simulation`
 * page does. A script in `scripts/` cannot import `apps/web` — the direction
 * of dependencies is one-way, `apps/*` → `packages/*` —, so the only place the
 * two share is `packages/`.
 *
 * And `packages/simulation` is the package that has **the right** to read the
 * disk and the environment: it is not the engine. It still carries no game
 * rule.
 *
 * ## ⚠️ Every read carries its scope
 *
 * The same database carries `local` and `prod`. **No query from here goes out
 * without `scope`** — neither a read, nor a write, nor an erasure. That is the
 * whole point of the column, and a single query that forgot it would cross the
 * two scopes in silence.
 */
import { createHash } from 'node:crypto';

import { type MoveRecorded, checkedToAppend } from '@card/match-log';
import type { MatchStore } from './match-store';
import { type SavedMatch, listedMatch } from './saved-match';
import type { Scope } from './store-chosen';

/** The table of a match, and that of a move. */
export const MATCH_TABLE = 'match';
export const MOVE_TABLE = 'match_move';

/**
 * **What we ask of a Postgres client, and nothing more.**
 *
 * Four verbs — `insert`, `update`, `select`, `remove`. Writing them here
 * rather than taking the whole Supabase client type is what makes the
 * translation measurable: a test hands in four functions, and reads what was
 * passed to them.
 */
export type Rows = {
  insert(table: string, rows: readonly Readonly<Record<string, unknown>>[]): Promise<void>;
  /**
   * **Changes the given columns, on the rows the filter designates.**
   *
   * ⚠️ **It exists because deleting then re-inserting is NOT the same thing.**
   * `match_move` cascades on `match`, so deleting the row of a match took
   * **all its moves** with it — the witness, which is the only reason the
   * story exists, no longer existed beyond the last command. Measured by the
   * review of 2026-11-30, finding 1: four commands, **one** move kept. And
   * `created_at` was rewritten every time, so the list "from the oldest to the
   * newest" was wrong.
   */
  update(
    table: string,
    where: Readonly<Record<string, unknown>>,
    values: Readonly<Record<string, unknown>>,
  ): Promise<void>;
  select(
    table: string,
    where: Readonly<Record<string, unknown>>,
    order?: { readonly by: string; readonly ascending: boolean },
  ): Promise<readonly Readonly<Record<string, unknown>>[]>;
  remove(table: string, where: Readonly<Record<string, unknown>>): Promise<void>;
};

/**
 * **The row of a match, as the table carries it** — what we write at its
 * birth, and never again.
 */
export const rowOfMatch = (saved: SavedMatch, scope: Scope, engine: string): Readonly<Record<string, unknown>> => ({
  // **A match we play does not come with the game** (4.3). The database
  // already sets it by default; we write it anyway, so that the column exists
  // on the row — without it, "the matches that are not shipped" found none,
  // and the three backing stores no longer answered alike.
  shipped: false,
  id: asked(saved.id),
  scope,
  position: saved.position,
  opening: saved.opening,
  seed: saved.seed,
  engine,
  // ⚠️ **BOTH columns of the derivation** are in `changingIn`. Reading back
  // only the identifier lost the move number, and since the match is
  // rewritten from what was read back, the whole link disappeared on the next
  // move — review of 2026-11-30, finding 2.
  ...changingIn(saved),
});

/**
 * **The columns that move after the birth of a match.**
 *
 * ⚠️ **There were only two of them, and that was a defect** *(found on
 * 2026-12-01, story 4.3)*. `keep()` only rewrote the name and the typed lines
 * — so giving a deck to a match, through `<match> lower deck snare,bolt`,
 * **was written nowhere**: the command answered "lower got 5 cards", and the
 * next command showed an empty hand. Invisible with files, where `keep()`
 * rewrites the whole log.
 *
 * What does not move, and why: `id` and `scope` designate the row,
 * `created_at` gives the order of the list, and `shipped` says where the match
 * comes from — none of the four is in the hands of whoever plays.
 */
export const changingIn = (saved: SavedMatch): Readonly<Record<string, unknown>> => ({
  name: saved.name ?? null,
  // **The demonstration mark moves** (4.3.3): we set it, we take it off.
  // Written every time, like the name — otherwise `undemo-game` would answer
  // yes and change nothing in the database.
  demo: saved.demo === true,
  played: saved.played,
  position: saved.position,
  opening: saved.opening,
  seed: saved.seed,
  rules: saved.rules,
  cards: saved.cards,
  decks: saved.decks,
  derived_from: saved.derivedFrom?.id ?? null,
  derived_from_move: saved.derivedFrom?.atMove ?? null,
});

/**
 * **The match a row carries.**
 *
 * ⚠️ **`engine` and `scope` do not come back onto the match.** They say where
 * the row comes from, not what the match is: putting them back on it would
 * make two different matches depending on the backing store, and the door
 * promises the opposite.
 *
 * ⚠️ **And the derivation is read back IN FULL**, both its columns. The first
 * version read back only one, and since `keep()` rewrote the row from what it
 * had read back, the link went away in silence on the next move — review of
 * 2026-11-30, finding 2.
 */
export const matchOfRow = (row: Readonly<Record<string, unknown>>): SavedMatch => ({
  id: row.id as string,
  ...(row.name === null || row.name === undefined ? {} : { name: row.name as string }),
  ...(row.demo === true ? { demo: true } : {}),
  ...(row.derived_from === null || row.derived_from === undefined
    ? {}
    : { derivedFrom: { id: row.derived_from as string, atMove: Number(row.derived_from_move) } }),
  position: row.position as string,
  opening: row.opening as SavedMatch['opening'],
  rules: row.rules as SavedMatch['rules'],
  decks: row.decks as SavedMatch['decks'],
  cards: row.cards as SavedMatch['cards'],
  // ⚠️ **No fallback here, and it is the column that allows that**: `played`
  // is `not null default '[]'::jsonb`, so the database never returns nothing
  // in that place. A `?? []` was a branch no test could reach — dead code, in
  // a repository at 100 %.
  played: row.played as SavedMatch['played'],
  seed: Number(row.seed),
});

/**
 * **The hour of a write.**
 *
 * ⚠️ **Nothing to do with the hour of a move.** This one says when the row was
 * touched in the database; a move's says when the player typed. This
 * repository has no `handle_times` trigger, so `updated_at` does not fill
 * itself — it stayed empty, a gap reported by the developer and closed here.
 */
const nowInBase = (): string => new Date().toISOString();

/** The row of a move, as the table carries it. */
export const rowOfMove = (id: string, move: MoveRecorded, scope: Scope): Readonly<Record<string, unknown>> => ({
  match_id: id,
  n: move.n,
  scope,
  at: move.at,
  side: move.side,
  typed: move.typed,
  events: move.events,
});

/** The move a row carries. */
export const moveOfRow = (row: Readonly<Record<string, unknown>>): MoveRecorded => ({
  n: Number(row.n),
  at: row.at as string,
  side: row.side as MoveRecorded['side'],
  typed: row.typed as string,
  events: row.events as MoveRecorded['events'],
});

/**
 * **The door, over a database.**
 *
 * `engine` is the version of the game at the birth of the match — what says,
 * months later, which engine produced that match. It is **handed in**, not
 * read: this package does not know where the repository stores its version.
 */
/**
 * **The shape of a match identifier** — a `uuid`, and nothing else.
 *
 * ⚠️ **It exists for a reason of what is shown on screen** *(4.3)*. Typing
 * `lower endTurn` without naming a match makes us read a match called `lower`;
 * the database then answered *« invalid input syntax for type uuid »*, a
 * sentence of Postgres's in the middle of a match. An identifier that is not
 * one designates no match, and that is all one has to answer — the verb will
 * then say, in its own words, that the match must be named.
 */
const A_MATCH_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * **What one types to designate a match, translated into an identifier.**
 *
 * ⚠️ **A match shipped with the game is named by its NAME** — `mate-in-nine`,
 * the one the PRD writes, the one of the repository's folder, the one the
 * documentation gives as an example. Its identifier, on the other hand, is a
 * computed fingerprint nobody can guess.
 *
 * Without this translation, `npm run replay -- --from mate-in-nine` died, and
 * **the only way to replay that match was to compute a fingerprint by hand** —
 * review of 2026-12-01, blocker 2.
 *
 * A word that is neither a `uuid` nor the name of a shipped match designates
 * nothing, and that is all we answer: the verb will then say, in its own
 * words, that there is no match by that name.
 */
const asked = (word: string): string => (A_MATCH_ID.test(word) ? word : idOfShipped(word));

export function matchesInDatabase(rows: Rows, scope: Scope, engine: string): MatchStore {
  const movesOf = async (id: string): Promise<readonly MoveRecorded[]> => {
    const found = await rows.select(MOVE_TABLE, { match_id: asked(id), scope }, { by: 'n', ascending: true });
    return found.map(moveOfRow);
  };

  return {
    async keep(saved) {
      // ⚠️ **WE NEVER DELETE THE ROW OF A MATCH IN ORDER TO REWRITE IT.**
      // `match_move` cascades on it: the first version did a `remove` then an
      // `insert`, and **every move already recorded went away with the row**.
      // Measured by the review of 2026-11-30: four commands, a single move in
      // the database, renumbered 1. The witness — the only reason this story
      // exists — did not exist beyond the last command.
      //
      // So: an `insert` at birth, an `update` of only the columns that move
      // afterwards. `created_at` and the derivation stop being lost in the
      // same stroke.
      const already = await rows.select(MATCH_TABLE, { id: asked(saved.id), scope });
      if (already.length === 0) {
        await rows.insert(MATCH_TABLE, [rowOfMatch(saved, scope, engine)]);
        return;
      }
      await rows.update(MATCH_TABLE, { id: asked(saved.id), scope }, { ...changingIn(saved), updated_at: nowInBase() });
    },
    async append(id, move) {
      checkedToAppend(move, (await movesOf(id)).length);
      await rows.insert(MOVE_TABLE, [rowOfMove(id, move, scope)]);
    },
    async read(id) {
      const found = await rows.select(MATCH_TABLE, { id: asked(id), scope });
      const row = found[0];
      return row === undefined ? undefined : matchOfRow(row);
    },
    moves: movesOf,
    async list() {
      const found = await rows.select(MATCH_TABLE, { scope }, { by: 'created_at', ascending: true });
      return found.map((row) => row.id as string);
    },
    async shipped() {
      // **The matches shipped with the game** (4.3) — the ones we watch and
      // do not play on. They are not mixed in with yours: the page makes two
      // lists of them, and a flag on a common list would force every reader to
      // redo the sorting.
      const found = await rows.select(MATCH_TABLE, { scope, shipped: true }, { by: 'created_at', ascending: true });
      return found.map((row) => listedMatch(row.id as string, JSON.stringify({ played: row.played, name: row.name, born: row.created_at })));
    },
    async listed() {
      // ⚠️ **The matches shipped with the game are not in it** (4.3): they
      // have their own question, `shipped()`, and their own list on screen.
      //
      // **A single query** — story 4.2.2. Reading each match in full only to
      // count its lines would make one query per row of the list.
      //
      // ⚠️ **And it brings back the whole row, cards and rules included**:
      // `Rows.select` asks for `*`, and does not know how to choose its
      // columns. The comment promised "three columns" up to 2026-12-01, which
      // was false — review, finding 7. The day this weighs, it is the `Rows`
      // door that will have to be widened, not this line.
      const found = await rows.select(
        MATCH_TABLE,
        { scope, shipped: false, demo: false },
        { by: 'created_at', ascending: true },
      );
      return found.map((row) => listedMatch(row.id as string, JSON.stringify({ played: row.played, name: row.name, born: row.created_at })));
    },
    async demos() {
      // **The demonstration matches** (4.3.3) — marked from the page, never
      // shipped by the repository: `shipped` and `demo` are two columns, and a
      // row never carries both.
      const found = await rows.select(
        MATCH_TABLE,
        { scope, shipped: false, demo: true },
        { by: 'created_at', ascending: true },
      );
      return found.map((row) =>
        listedMatch(
          row.id as string,
          JSON.stringify({ played: row.played, name: row.name, born: row.created_at, demo: true }),
        ),
      );
    },
    async forget(id) {
      // The moves go away with it, through `on delete cascade`. Erasing them
      // here as well would be a second truth about what erasing means.
      await rows.remove(MATCH_TABLE, { id: asked(id), scope });
    },
  };
}

/**
 * **What we ask of the Supabase client** — four calls, and not one more.
 *
 * Written as a type of our own rather than by taking the one from
 * `@supabase/supabase-js`: this file therefore imports **nothing**, and a test
 * can hand it a test client. A mistyped method name is a mistake like any
 * other, and that is what makes it visible.
 */
export type SupabaseLike = {
  from(table: string): {
    insert(rows: readonly unknown[]): Promise<{ error: { message: string } | null }>;
    update(values: Readonly<Record<string, unknown>>): Filtered<{ error: { message: string } | null }>;
    delete(): Filtered<{ error: { message: string } | null }>;
    select(columns: string): Filtered<{ data: unknown[] | null; error: { message: string } | null }>;
  };
};

/** What a Supabase query returns while it can still be filtered. */
export type Filtered<T> = PromiseLike<T> & {
  eq(column: string, value: unknown): Filtered<T>;
  order(column: string, options: { ascending: boolean }): Filtered<T>;
};

/** Each equality of a filter, laid down one after the other. */
const narrowed = <T>(query: Filtered<T>, where: Readonly<Record<string, unknown>>): Filtered<T> =>
  Object.entries(where).reduce((so, [column, value]) => so.eq(column, value), query);

const orBreak = (error: { message: string } | null, what: string): void => {
  if (error !== null) throw new Error(`${what} failed: ${error.message}`);
};

/**
 * **The four verbs, held by a Supabase client.**
 *
 * ⚠️ **An error from the database breaks things right away.**
 * `@supabase/supabase-js` does not throw: it returns `{ data, error }`, and
 * ignoring `error` is the classic mistake — one believes one has written, the
 * row is not there, and nobody knows for weeks.
 */
export function rowsInSupabase(client: SupabaseLike): Rows {
  return {
    async insert(table, rows) {
      orBreak((await client.from(table).insert(rows)).error, `insert into ${table}`);
    },
    async select(table, where, order) {
      let query = narrowed(client.from(table).select('*'), where);
      if (order !== undefined) query = query.order(order.by, { ascending: order.ascending });
      const { data, error } = await query;
      orBreak(error, `select from ${table}`);
      return (data ?? []) as readonly Readonly<Record<string, unknown>>[];
    },
    async update(table, where, values) {
      orBreak((await narrowed(client.from(table).update(values), where)).error, `update ${table}`);
    },
    async remove(table, where) {
      orBreak((await narrowed(client.from(table).delete(), where)).error, `delete from ${table}`);
    },
  };
}

/**
 * **The identifier of a match shipped with the game**, computed from **its
 * name** — story 4.3. *("Its folder name" up to 2026-12-04, finding 50: the
 * folder was removed by 4.3.1, and the sentence contradicted itself four lines
 * below by saying "a fingerprint of the name".)*
 *
 * ⚠️ **It needs one, and always the same one.** The table of matches wants a
 * `uuid`; `mate-in-nine` is not one. And a randomly drawn identifier would
 * make a second run of the seed migration into a second match — we could no
 * longer replay the migrations without piling up duplicates.
 *
 * So we **compute** it: a fingerprint of the name, folded into the shape of a
 * version 5 `uuid`, the one the standard reserves for exactly that — an
 * identifier built from a name. The same name always gives the same
 * identifier, on every machine.
 *
 * ⚠️ **And nobody reads it on screen**: what the player sees is the free name
 * of the match, "le mat du §11 du PRD".
 */
export function idOfShipped(name: string): string {
  // ⚠️ **`card-game/replays/` IS NOT TO BE CLEANED UP**, even though that
  // folder used to exist and was removed at 4.3.1 *(reported by the review,
  // pass 2)*. It is not a path: it is **the salt of the fingerprint**, and
  // changing it would give another identifier to the same match. Today's one
  // is written in plain sight in the seed file, so the match of §11 would
  // become impossible to find — `--from mate-in-nine` would look for a row
  // that does not exist. The day it really had to be changed, the seed file
  // would have to be rewritten in the same commit.
  //
  // The folder it names used to be there, and it is gone since 2026-12-02.
  const print = createHash('sha1').update(`card-game/replays/${name}`).digest('hex');
  const version = `5${print.slice(13, 16)}`;
  // The two leading bits of the ninth byte say "this really is a variant of
  // the standard", and a `uuid` whose bits were wrong would not be read back.
  const variant = ((parseInt(print.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0');
  return [print.slice(0, 8), print.slice(8, 12), version, variant + print.slice(18, 20), print.slice(20, 32)].join('-');
}
