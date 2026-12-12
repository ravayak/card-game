/**
 * **The door to the matches, on the database** — story 4.2.
 *
 * ⚠️ **None of these tests needs Docker.** They judge **the translation** —
 * which table, which columns, which filter — against a test database that
 * keeps whatever is handed to it. That is where the faults live: a query that
 * forgets `scope` would cross both environments in silence, and only a test
 * that reads the filter can see it.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { MoveRecorded } from '@card/match-log';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  MATCH_TABLE,
  MOVE_TABLE,
  type Rows,
  type SupabaseLike,
  matchOfRow,
  matchesInDatabase,
  moveOfRow,
  rowOfMatch,
  rowOfMove,
  rowsInSupabase,
} from './match-store-db';
import { LOCAL, PROD } from './store-chosen';
import { RULES } from './on-disk';
import { type MatchStore, appendAll, matchesHeld } from './match-store';
import { HOME_VARIABLE } from './home';
import type { SavedMatch } from './saved-match';

const ENGINE = '0.36.0';
/** An hour of birth **written out in full**: the date is compared, it is not guessed. */
const BORN = '2026-12-05T09:14:20.778Z';
const MOTHER = '01a23000-0000-7000-8000-00000000a0a0';
const CHILD = '01a23000-0000-7000-8000-00000000c41d';
const MINE = '01a23000-0000-7000-8000-00000000m1ne'.replace(/[mn]/g, 'd');
const THEIRS = '01a23000-0000-7000-8000-00000000d1e5';

/**
 * ⚠️ **The identifiers are `uuid`s**, and not `'one'` as before *(4.3)*. The
 * door to the database now refuses what is not one, without going off to ask:
 * typing `lower endTurn` without naming its match made Postgres answer —
 * *« invalid input syntax for type uuid »* — in the middle of a match.
 */

/**
 * The "files" support writes on the disk: every test works inside a temporary
 * folder, and nothing lands in the repository.
 */
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'match-store-db-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

const saved = (id: string, more: Partial<SavedMatch> = {}): SavedMatch => ({
  id,
  position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
  opening: 'lower',
  rules: RULES,
  decks: { lower: ['archer'], upper: [] },
  cards: [{ id: 'archer', v: 1 }],
  played: [],
  seed: 7,
  ...more,
});

const move = (n: number, typed: string): MoveRecorded => ({
  n,
  at: '2026-11-29T14:00:00.000Z',
  side: 'lower',
  typed,
  events: [{ type: 'moved' } as never],
});

/**
 * **A test database that keeps the rows**, and notes every query made to it.
 * The filters are what we come here to read.
 *
 * ## ⚠️ It cascades, because the real one cascades
 *
 * `match_move.match_id` is `on delete cascade`, and the pgTAP tests prove it —
 * *« effacer une partie efface ses coups »*. The first version of this fake
 * database did not do it, and that is **exactly** what let through a `keep()`
 * that deleted the match's row before writing it again: all its moves went
 * with it, the test went green, and the real database said the opposite
 * *(review of 2026-11-30, findings 1 and 5)*.
 *
 * **The repository held both halves of the proof, in two languages, and nobody
 * had put them face to face.**
 */
const aDatabase = (
  /** The clock of `created_at` — handed in, so that a date can be compared *(4.3.4, review)*. */
  now: () => string = () => new Date().toISOString(),
) => {
  const tables = new Map<string, Record<string, unknown>[]>();
  const asked: { what: string; table: string; where?: Record<string, unknown> | undefined; order?: string | undefined }[] = [];
  const matches = (row: Record<string, unknown>, where: Record<string, unknown>) =>
    Object.entries(where).every(([column, value]) => row[column] === value);

  const rows: Rows = {
    async insert(table, given) {
      asked.push({ what: 'insert', table });
      // ⚠️ **`created_at` is set at insertion** *(4.3.4)*, like the `default
      // now()` of the real table: without it, this imitation would answer
      // without a date where Postgres gives one, and the comparison of the two
      // supports would be worthless.
      const born = now();
      const rows = (given as Record<string, unknown>[]).map((row) => ({ created_at: born, ...row }));
      tables.set(table, [...(tables.get(table) ?? []), ...rows]);
    },
    async select(table, where, order) {
      asked.push({ what: 'select', table, where, order: order?.by });
      const found = (tables.get(table) ?? []).filter((row) => matches(row, where));
      return order === undefined
        ? found
        : [...found].sort((a, b) => String(a[order.by]).localeCompare(String(b[order.by])));
    },
    async update(table, where, values) {
      asked.push({ what: 'update', table, where });
      tables.set(
        table,
        (tables.get(table) ?? []).map((row) => (matches(row, where) ? { ...row, ...values } : row)),
      );
    },
    async remove(table, where) {
      asked.push({ what: 'remove', table, where });
      const gone = (tables.get(table) ?? []).filter((row) => matches(row, where));
      tables.set(table, (tables.get(table) ?? []).filter((row) => !matches(row, where)));
      // **The cascade**, as in the database: the moves of a deleted match go
      // with it.
      if (table === MATCH_TABLE) {
        const ids = new Set(gone.map((row) => row.id));
        tables.set(MOVE_TABLE, (tables.get(MOVE_TABLE) ?? []).filter((row) => !ids.has(row.match_id)));
      }
    },
  };
  return { rows, tables, asked };
};

describe('a match written to the database', () => {
  it('writes one row, in the match table, with its environment on it', async () => {
    const db = aDatabase();

    await matchesInDatabase(db.rows, LOCAL, ENGINE).keep(saved('01a23000-0000-7000-8000-000000000001'));

    const written = db.tables.get(MATCH_TABLE) as Record<string, unknown>[];
    expect(written.length).toBe(1);
    expect(written[0]?.id).toBe('01a23000-0000-7000-8000-000000000001');
    expect(written[0]?.scope).toBe('local');
    expect(written[0]?.engine).toBe('0.36.0');
    expect(written[0]?.rules).toEqual(RULES);
    expect(written[0]?.played).toEqual([]);
  });

  it('writes one row per move, in the move table, each with its environment', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));

    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower consecrate:white'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(2, 'lower endTurn'));

    const written = db.tables.get(MOVE_TABLE) as Record<string, unknown>[];
    expect(written.map((row) => [row.match_id, row.n, row.scope, row.typed])).toEqual([
      ['01a23000-0000-7000-8000-000000000001', 1, 'local', 'lower consecrate:white'],
      ['01a23000-0000-7000-8000-000000000001', 2, 'local', 'lower endTurn'],
    ]);
  });

  it('refuses a move number already taken, as the primary key would', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));

    await expect(store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'))).rejects.toThrow('move 2 was expected, not 1');
    expect((db.tables.get(MOVE_TABLE) as unknown[]).length).toBe(1);
  });

  it('changes the match row rather than writing it twice', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);

    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.keep(saved('01a23000-0000-7000-8000-000000000001', { played: [{ by: 'lower', action: 'endTurn' }] }));

    const written = db.tables.get(MATCH_TABLE) as Record<string, unknown>[];
    expect(written.length).toBe(1);
    expect(written[0]?.played).toEqual([{ by: 'lower', action: 'endTurn' }]);
  });

  it('NEVER deletes the match row to write it again, which would take its moves', async () => {
    // ⚠️ **The defect of the review of 2026-11-30, finding 1**, and the test
    // that holds it. `match_move` cascades on `match`: a `remove` followed by
    // an `insert` took away every move already recorded. Four commands left
    // **one** move in the database.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower consecrate:white'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(2, 'lower endTurn'));

    await store.keep(saved('01a23000-0000-7000-8000-000000000001', { played: [{ by: 'lower', action: 'endTurn' }] }));
    await store.append('01a23000-0000-7000-8000-000000000001', move(3, 'lower move d2 d3'));

    expect((await store.moves('01a23000-0000-7000-8000-000000000001')).map((m) => m.n)).toEqual([1, 2, 3]);
    // And no deletion was asked for on the table of matches.
    expect(db.asked.filter((one) => one.what === 'remove' && one.table === MATCH_TABLE)).toEqual([]);
  });

  it('leaves the hour of birth alone, so the list keeps its order', async () => {
    // `created_at` gives the order of `list()`. Writing the row again reset it
    // to now, so a renamed match went back to last place.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    const born = (db.tables.get(MATCH_TABLE) as Record<string, unknown>[])[0];

    await store.keep(saved('01a23000-0000-7000-8000-000000000001', { name: 'a name' }));

    const now = (db.tables.get(MATCH_TABLE) as Record<string, unknown>[]) [0] as Record<string, unknown>;
    // Nothing the insertion had set has changed, except the name — and nothing
    // was inserted again, so `created_at`, which the real database sets by
    // default, keeps its birth value.
    const { updated_at: _touched, ...rest } = now;
    expect({ ...rest, name: null }).toEqual(born);
    expect(typeof now.updated_at).toBe('string');
  });

  it('keeps both halves of a derivation, and still holds them a move later', async () => {
    // ⚠️ **Finding 2.** `matchOfRow` only read the identifier back; since
    // `keep()` writes the match again from what it has read, the whole link
    // disappeared at the next move.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    const branch = saved(CHILD, { derivedFrom: { id: MOTHER, atMove: 3 } });

    await store.keep(branch);
    const read = await store.read(CHILD);
    await store.keep(read as SavedMatch);

    expect(read?.derivedFrom).toEqual({ id: MOTHER, atMove: 3 });
    expect((await store.read(CHILD))?.derivedFrom).toEqual({ id: MOTHER, atMove: 3 });
    const row = (db.tables.get(MATCH_TABLE) as Record<string, unknown>[])[0];
    expect(row?.derived_from).toBe(MOTHER);
    expect(row?.derived_from_move).toBe(3);
  });

  it('gives back the match it was handed, and its moves in order', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    const one = saved('01a23000-0000-7000-8000-000000000001', { name: 'the mate of the PRD', played: [{ by: 'lower', action: 'endTurn' }] });
    await store.keep(one);
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));

    expect(await store.read('01a23000-0000-7000-8000-000000000001')).toEqual(one);
    expect((await store.moves('01a23000-0000-7000-8000-000000000001')).map((m) => m.n)).toEqual([1]);
    expect(await store.list()).toEqual(['01a23000-0000-7000-8000-000000000001']);
  });

  it('knows nothing of a match the base does not hold', async () => {
    const store = matchesInDatabase(aDatabase().rows, LOCAL, ENGINE);

    expect(await store.read('nope')).toBeUndefined();
    expect(await store.moves('nope')).toEqual([]);
    expect(await store.list()).toEqual([]);
  });

  it('forgets a match by its identifier AND its environment', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));

    await store.forget('01a23000-0000-7000-8000-000000000001');

    expect(await store.read('01a23000-0000-7000-8000-000000000001')).toBeUndefined();
    // The moves go with it, through `on delete cascade`: nothing here deletes
    // them, and deleting them would be a second truth about what deleting
    // means.
    expect(db.asked.filter((one) => one.what === 'remove').every((one) => one.table === MATCH_TABLE)).toBe(true);
  });
});

describe('the matches, as a list shows them', () => {
  it('asks ONE query, and gives the free name with the number of lines', async () => {
    // ⚠️ **One query, not one per match** (4.2.2): reading every match whole
    // just to count its lines would bring back its cards and its settings for
    // nothing.
    const db = aDatabase(() => BORN);
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep({ ...saved('01a23000-0000-7000-8000-000000000001'), name: 'the mate of the PRD', played: [{ by: 'lower', action: 'endTurn' }] });
    await store.keep(saved('01a23000-0000-7000-8000-000000000002'));
    db.asked.length = 0;

    const listed = await store.listed();

    // ⚠️ **The birth date is compared like the rest** *(review of 2026-12-05,
    // R1)*. This comment used to say the opposite — *« c'est une horloge, on
    // vérifie qu'elle y est puis on l'écarte »* — and that is the reasoning
    // pass 1 had taken apart: the clock is handed in.
    expect(listed).toEqual([
      { id: '01a23000-0000-7000-8000-000000000001', played: 1, name: 'the mate of the PRD', born: BORN },
      { id: '01a23000-0000-7000-8000-000000000002', played: 0, born: BORN },
    ]);
    expect(db.asked).toEqual([
      // ⚠️ **`shipped: false` and `demo: false`** (4.3, then 4.3.3): this list
      // is the list of YOUR matches — the ones one plays. The matches shipped
      // with the game and the demonstrations each have their own.
      {
        what: 'select',
        table: MATCH_TABLE,
        where: { scope: LOCAL, shipped: false, demo: false },
        order: 'created_at',
      },
    ]);
  });

  it('shows nothing of another environment', async () => {
    const db = aDatabase();
    await matchesInDatabase(db.rows, PROD, ENGINE).keep(saved('01a23000-0000-7000-8000-00000000e15e'));

    expect(await matchesInDatabase(db.rows, LOCAL, ENGINE).listed()).toEqual([]);
  });
});

describe('the environment, on every single request', () => {
  it('is in the filter of every read, every write and every delete', async () => {
    // ⚠️ **The rule of the story.** The same database holds both environments:
    // a single query that forgot it would make them cross in silence.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, PROD, ENGINE);

    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));
    await store.read('01a23000-0000-7000-8000-000000000001');
    await store.moves('01a23000-0000-7000-8000-000000000001');
    await store.list();
    await store.forget('01a23000-0000-7000-8000-000000000001');

    for (const one of db.asked) {
      if (one.what === 'insert') continue; // l'environnement est dans la ligne écrite, vérifié plus haut
      expect(one.where?.scope, `${one.what} ${one.table}`).toBe('prod');
    }
    expect(db.asked.length).toBeGreaterThan(5);
  });

  it('keeps the two environments apart in the same base', async () => {
    // The control case, and it is the whole point of the column.
    const db = aDatabase();
    const here = matchesInDatabase(db.rows, LOCAL, ENGINE);
    const there = matchesInDatabase(db.rows, PROD, ENGINE);

    await here.keep(saved(MINE));
    await there.keep(saved(THEIRS));

    expect(await here.list()).toEqual([MINE]);
    expect(await there.list()).toEqual([THEIRS]);
    expect(await here.read(THEIRS)).toBeUndefined();
  });
});

describe('a match and a row, one turned into the other', () => {
  it('writes every column the table demands', async () => {
    expect(rowOfMatch(saved('01a23000-0000-7000-8000-000000000001', { name: 'a name' }), LOCAL, ENGINE)).toEqual({
      id: '01a23000-0000-7000-8000-000000000001',
      scope: 'local',
      name: 'a name',
      position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
      opening: 'lower',
      seed: 7,
      rules: RULES,
      cards: [{ id: 'archer', v: 1 }],
      decks: { lower: ['archer'], upper: [] },
      engine: '0.36.0',
      derived_from: null,
      derived_from_move: null,
      played: [],
      // **A match one plays does not come with the game** (4.3), and it is not
      // a demonstration until somebody has marked it (4.3.3).
      shipped: false,
      demo: false,
    });
  });

  it('writes null where a match says nothing, since a column cannot be absent', () => {
    const row = rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE);

    expect(row.name).toBeNull();
    expect(row.derived_from).toBeNull();
  });

  it('writes the match a derivation came from, and only that', () => {
    // ⚠️ The column does not carry the number of the move: it is read on the
    // original match, which keeps all its lines.
    const row = rowOfMatch(saved('01a23000-0000-7000-8000-000000000001', { derivedFrom: { id: 'older', atMove: 3 } }), LOCAL, ENGINE);

    expect(row.derived_from).toBe('older');
  });

  it('reads a row back into the very match that was written', () => {
    const one = saved('01a23000-0000-7000-8000-000000000001', { name: 'a name' });

    expect(matchOfRow({ ...rowOfMatch(one, LOCAL, ENGINE), played: one.played })).toEqual(one);
  });

  /**
   * **A demonstration written then read back** *(4.3.3)* — and the control case
   * with it, in the same test: an ordinary match does not carry the mark at all,
   * it does not carry it "set to `false`". That is what lets the rest of the code
   * write `demo === true` without ever wondering whether the key exists.
   */
  it('reads the demonstration mark back, and leaves it off a match that has none', () => {
    const shown = saved('01a23000-0000-7000-8000-000000000001', { name: 'a name', demo: true });
    const plain = saved('01a23000-0000-7000-8000-000000000002', { name: 'a name' });

    expect(matchOfRow({ ...rowOfMatch(shown, LOCAL, ENGINE), played: shown.played }).demo).toBe(true);
    expect('demo' in matchOfRow({ ...rowOfMatch(plain, LOCAL, ENGINE), played: plain.played })).toBe(false);
  });

  it('leaves the environment and the engine version off the match', () => {
    // They say where the row comes from, not what the match is: putting them
    // back on it would make two different matches depending on the support.
    const read = matchOfRow({ ...rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), PROD, ENGINE), played: [] });

    expect('scope' in read).toBe(false);
    expect('engine' in read).toBe(false);
  });

  it('reads a row with no name as a match with no name', () => {
    const read = matchOfRow({ ...rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE), played: [] });

    expect('name' in read).toBe(false);
  });

  it('reads a seed back as a number, which a bigint column gives as text', () => {
    // ⚠️ `bigint` comes back as a string from the Postgres driver, and a seed
    // as a string would draw something else — or nothing.
    const read = matchOfRow({ ...rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE), seed: '7', played: [] });

    expect(read.seed).toBe(7);
  });

  it('reads the played lines the column always carries', () => {
    // The column is `not null default '[]'`, so it is always there: a new
    // match carries an empty list, not nothing.
    expect(matchOfRow(rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE)).played).toEqual([]);
    const two = [{ by: 'lower' as const, action: 'endTurn' }];
    expect(matchOfRow(rowOfMatch(saved('01a23000-0000-7000-8000-000000000001', { played: two }), LOCAL, ENGINE)).played).toEqual(two);
  });
});

describe('a move and a row, one turned into the other', () => {
  it('writes every column the table demands', () => {
    expect(rowOfMove('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'), PROD)).toEqual({
      match_id: '01a23000-0000-7000-8000-000000000001',
      n: 1,
      scope: 'prod',
      at: '2026-11-29T14:00:00.000Z',
      side: 'lower',
      typed: 'lower endTurn',
      events: [{ type: 'moved' }],
    });
  });

  it('reads a row back into the very move that was written', () => {
    const one = move(2, 'lower consecrate:white');

    expect(moveOfRow(rowOfMove('01a23000-0000-7000-8000-000000000001', one, LOCAL))).toEqual(one);
  });

  it('reads the move number back as a number', () => {
    expect(moveOfRow({ ...rowOfMove('01a23000-0000-7000-8000-000000000001', move(3, 'x'), LOCAL), n: '3' }).n).toBe(3);
  });
});

/**
 * **The four calls made to the Supabase client.**
 *
 * ⚠️ **Measured against a test client, and that is not zeal.** A mistyped
 * method name, a forgotten `eq`, an ignored `error` are faults no other test
 * would see — and the last one is the worst: one believes one has written, the
 * row is not there, and nobody knows for weeks.
 */
/**
 * **The three supports, set against each other** — and it is finding 5 of the
 * review of 2026-11-30 that makes it necessary.
 *
 * ⚠️ **The previous comparison only covered the files and the memory** — never
 * the database, which was **the only support where the equality was false**. A
 * door whose supports do not answer the same way is useless.
 */
describe('what the TWO supports must answer identically', () => {
  const AT = '2026-11-29T14:00:00.000Z';
  const line = (typed: string) => ({ side: 'lower' as const, typed, events: [{ type: 'moved' } as never] });

  it('gives the same match, the same moves, the same list AND the same listing', async () => {
    // ⚠️ **One single clock, handed to both** *(review of 2026-12-05, finding
    // 2)*. That is what puts the birth date **inside** the comparison: before,
    // it was taken out of it on the grounds that two clocks do not fall on the
    // same millisecond — true, and that was a reason to hand in the clock, not
    // to set the value aside.
    const stores: readonly (readonly [string, MatchStore])[] = [
      ['memory', matchesHeld([], () => BORN)],
      ['database', matchesInDatabase(aDatabase(() => BORN).rows, LOCAL, ENGINE)],
    ];
    const one = saved('01a22806-e06e-7ccb-b84a-e83665923523', { name: 'a name' });

    for (const [, store] of stores) {
      await store.keep(one);
      await appendAll(store, one.id, [line('lower consecrate:white'), line('lower endTurn')], AT);
      // The match keeps its typed lines: it is the entry point that does it,
      // and the comparison must do it too.
      await store.keep({ ...one, played: [{ by: 'lower', action: 'consecrate:white' }, { by: 'lower', action: 'endTurn' }] });
    }

    const answers = await Promise.all(
      stores.map(async ([what, store]) => [
        what,
        {
          read: await store.read(one.id),
          moves: await store.moves(one.id),
          list: await store.list(),
          // ⚠️ **The seventh question, and it is this story that adds it**
          // *(review of 2026-12-01, finding 4)*. It was missing here, and yet
          // it is this comparison that allows the page's tests to replace the
          // database with the memory.
          // ⚠️ **The birth date included** *(review of 2026-12-05, finding
          // 2)*: one reads it in `created_at`, the other sets it at the first
          // write, and both must say the same thing about it.
          listed: await store.listed(),
          // **And the demonstrations** *(4.3.3)*: an eighth question, which
          // must answer the same way on both sides like the other seven.
          demos: await store.demos(),
        },
      ] as const),
    );
    const [first] = answers;
    for (const [what, given] of answers) {
      expect(given, `${what} answers otherwise than ${first?.[0]}`).toEqual(first?.[1]);
    }
    // And this is not an equality of nothings: both moves are really there,
    // and the list carries the free name of the match with its number of lines.
    expect(first?.[1].moves.map((m) => m.n)).toEqual([1, 2]);
    expect(first?.[1].listed).toEqual([{ id: one.id, played: 2, name: 'a name', born: BORN }]);
    expect(first?.[1].demos).toEqual([]);
  });

  /**
   * **A marked match leaves your matches for the demonstrations** — story
   * 4.3.3, and both supports must say it the same way.
   *
   * ⚠️ **Both lists are read, not only the one that wins**: an implementation
   * that put the match in both would pass a test that only read `demos()`.
   */
  it('moves a marked match out of your matches and into the demonstrations, the same way on both doors', async () => {
    const db = aDatabase(() => BORN);
    const stores = [
      ['la mémoire', matchesHeld([], () => BORN)],
      ['la base', matchesInDatabase(db.rows, LOCAL, ENGINE)],
    ] as const;
    const one = saved('01a23000-0000-7000-8000-00000000dec0', { name: 'le mat du PRD' });

    for (const [, store] of stores) await store.keep(one);
    const before = await Promise.all(stores.map(async ([what, s]) => [what, await s.listed(), await s.demos()] as const));
    for (const [, store] of stores) await store.keep({ ...one, demo: true });
    const after = await Promise.all(stores.map(async ([what, s]) => [what, await s.listed(), await s.demos()] as const));

    const row = { id: one.id, played: 0, name: 'le mat du PRD', born: BORN };
    for (const [what, listed, demos] of before) {
      expect(listed, `${what}, avant la marque`).toEqual([row]);
      expect(demos, `${what}, avant la marque`).toEqual([]);
    }
    for (const [what, listed, demos] of after) {
      expect(listed, `${what}, après la marque`).toEqual([]);
      expect(demos, `${what}, après la marque`).toEqual([{ ...row, demo: true }]);
    }
  });

  /** The question the database asks for the demonstrations — one query, two filters. */
  it('asks for the demonstrations of this environment alone', async () => {
    const db = aDatabase(() => BORN);
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    db.asked.length = 0;

    await store.demos();

    expect(db.asked).toEqual([
      {
        what: 'select',
        table: MATCH_TABLE,
        where: { scope: LOCAL, shipped: false, demo: true },
        order: 'created_at',
      },
    ]);
  });

  /**
   * ⚠️ **The matches shipped with the game too** *(review of 2026-12-05,
   * finding 8)*. The comparison above only covers **your** matches, and the
   * memory answered without a date where the database reads one in
   * `created_at`: the "demonstration match" card therefore showed a date with
   * one and nothing with the other, without any test saying so.
   */
  it('gives a shipped match the same way, birth date included', async () => {
    const demo = saved('01a22806-e06e-7ccb-b84a-e8366592ffff', { name: 'le mat du §11 du PRD' });
    const db = aDatabase(() => BORN);
    await db.rows.insert(MATCH_TABLE, [
      { id: demo.id, scope: LOCAL, shipped: true, name: demo.name, played: 0, engine: ENGINE, match: demo },
    ]);

    const answers = await Promise.all(
      [matchesHeld([demo], () => BORN), matchesInDatabase(db.rows, LOCAL, ENGINE)].map((store) => store.shipped()),
    );

    expect(answers[0]).toEqual([{ id: demo.id, played: 0, name: 'le mat du §11 du PRD', born: BORN }]);
    expect(answers[1]).toEqual(answers[0]);
  });

  it('puts the matches in the same ORDER, whatever holds them', async () => {
    // ⚠️ **The three of them sort by different fields** — the files by the name
    // of the folder, the memory by identifier, the database by `created_at` —
    // and that is precisely why it must be checked: the page shows this list
    // the other way round, so "the most recent" must mean the same thing
    // everywhere. Version 7 identifiers sort in the order of births, which
    // makes all three coincide.
    const older = '01a22806-e06e-7ccb-b84a-e83665923523';
    const newer = '01a22807-0000-7ccb-b84a-e83665923523';

    for (const store of [matchesHeld(), matchesInDatabase(aDatabase().rows, LOCAL, ENGINE)]) {
      await store.keep(saved(older));
      await store.keep(saved(newer));

      expect((await store.listed()).map((one) => one.id)).toEqual([older, newer]);
    }
  });

  it('refuses the same wrong move number', async () => {
    for (const store of [matchesHeld(), matchesInDatabase(aDatabase().rows, LOCAL, ENGINE)]) {
      await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
      await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));

      await expect(store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'))).rejects.toThrow('move 2 was expected, not 1');
    }
  });
});

describe('the four calls made to the Supabase client', () => {
  /** A test client, which notes the query that was built. */
  const aClient = (answer: { data?: unknown[] | null; error?: { message: string } } = {}) => {
    const built: string[] = [];
    const query = () => {
      const self = {
        eq(column: string, value: unknown) {
          built.push(`eq ${column}=${String(value)}`);
          return self;
        },
        order(column: string, options: { ascending: boolean }) {
          built.push(`order ${column} ${options.ascending ? 'up' : 'down'}`);
          return self;
        },
        then: (resolve: (given: unknown) => unknown) =>
          // ⚠️ **`data` is `null`, not `[]`, when nothing is asked for** —
          // that is what the real client gives back, and that is what
          // exercises the `?? []` of the door. Putting `[]` here made that
          // branch unreachable, and the coverage said so.
          Promise.resolve({ data: answer.data ?? null, error: answer.error ?? null }).then(resolve),
      };
      return self;
    };
    const client = {
      from(table: string) {
        built.push(`from ${table}`);
        return {
          async insert(rows: readonly unknown[]) {
            built.push(`insert ${rows.length}`);
            return { error: answer.error ?? null };
          },
          update(values: Readonly<Record<string, unknown>>) {
            built.push(`update ${Object.keys(values).sort().join(',')}`);
            return query();
          },
          delete() {
            built.push('delete');
            return query();
          },
          select(columns: string) {
            built.push(`select ${columns}`);
            return query();
          },
        };
      },
    };
    return { rows: rowsInSupabase(client as unknown as SupabaseLike), built };
  };

  it('inserts into the table it was given', async () => {
    const it = aClient();

    await it.rows.insert(MOVE_TABLE, [{ n: 1 }, { n: 2 }]);

    expect(it.built).toEqual(['from match_move', 'insert 2']);
  });

  it('selects with one equality per filter, and the order when there is one', async () => {
    const it = aClient({ data: [{ id: '01a23000-0000-7000-8000-000000000001' }] });

    const found = await it.rows.select(MATCH_TABLE, { id: '01a23000-0000-7000-8000-000000000001', scope: 'local' }, { by: 'n', ascending: true });

    expect(it.built).toEqual(['from match', 'select *', 'eq id=01a23000-0000-7000-8000-000000000001', 'eq scope=local', 'order n up']);
    expect(found).toEqual([{ id: '01a23000-0000-7000-8000-000000000001' }]);
  });

  it('selects without an order when none is asked for', async () => {
    const it = aClient();

    await it.rows.select(MATCH_TABLE, { scope: 'prod' });

    expect(it.built).toEqual(['from match', 'select *', 'eq scope=prod']);
  });

  it('gives an empty list where the base gives nothing at all', async () => {
    // `data` is `null` when the query gives nothing back, and a `null`
    // reaching the door would break the `.map` that follows.
    const it = aClient({ data: null });

    expect(await it.rows.select(MATCH_TABLE, {})).toEqual([]);
  });

  it('updates the columns it was given, with one equality per filter', async () => {
    const it = aClient();

    await it.rows.update(MATCH_TABLE, { id: '01a23000-0000-7000-8000-000000000001', scope: 'local' }, { name: 'a name', played: [] });

    expect(it.built).toEqual(['from match', 'update name,played', 'eq id=01a23000-0000-7000-8000-000000000001', 'eq scope=local']);
  });

  it('deletes with one equality per filter', async () => {
    const it = aClient();

    await it.rows.remove(MATCH_TABLE, { id: '01a23000-0000-7000-8000-000000000001', scope: 'local' });

    expect(it.built).toEqual(['from match', 'delete', 'eq id=01a23000-0000-7000-8000-000000000001', 'eq scope=local']);
  });

  it('breaks on an error the base reports, rather than carrying on', async () => {
    // ⚠️ `@supabase/supabase-js` DOES NOT THROW: it gives back `{ data, error }`.
    // Ignoring `error` is the classic fault, and it is silent.
    const broken = () => aClient({ error: { message: 'new row violates row-level security policy' } });

    await expect(broken().rows.insert(MATCH_TABLE, [{}])).rejects.toThrow(
      'insert into match failed: new row violates row-level security policy',
    );
    await expect(broken().rows.select(MATCH_TABLE, {})).rejects.toThrow('select from match failed:');
    await expect(broken().rows.remove(MATCH_TABLE, {})).rejects.toThrow('delete from match failed:');
    await expect(broken().rows.update(MATCH_TABLE, {}, {})).rejects.toThrow('update match failed:');
  });
});
