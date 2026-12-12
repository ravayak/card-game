/**
 * **Where the starts of a match are kept** — story 4.3.
 *
 * A **start of a match** is the board before the first move: the pieces laid
 * out, the cards dealt, and nothing played. One does not play on it — one
 * **begins** a match from it, which is a brand new match.
 *
 * Same reasoning as `MatchStore` and as `CardStore` before it: one door, and
 * no caller that builds a file path.
 *
 * ## ⚠️ Its name is its key, not an identifier
 *
 * It is that name one types after `start-game-from`, and it is that name a
 * list shows. So there is nothing to translate between what the player reads
 * and what the database stores.
 */
import type { Rows } from './match-store-db';
import { type PositionSeen, seenPosition } from './saved-match';
import type { Scope } from './store-chosen';

/** The table of the starts of a match. */
export const START_TABLE = 'match_start';

/** A start of a match: the position, and what we know of it. */
export type StartWritten = {
  readonly position: string;
  readonly opening?: string | undefined;
  readonly decks?: unknown;
  /**
   * ⚠️ **Optional**, and a shipped start already takes advantage of it:
   * `checkmate-in-the-corner` carries none. Absent, the match begun from
   * there draws a fresh seed — we then want every attempt to differ.
   */
  readonly seed?: number;
};

/**
 * A start of a match, with the name under which it is typed.
 *
 * ⚠️ **`shipped` says the game ships it** *(recipe of 2026-12-03)*. Without
 * it, `delete-position armies-deployed` went through the verb and was only
 * stopped in the database: the player read Postgres's sentence instead of a
 * sentence that speaks of their game. It is the same rule as for a shipped
 * match, and it was missing on the starts' side.
 */
export type StartNamed = {
  readonly name: string;
  readonly written: StartWritten;
  readonly shipped?: boolean | undefined;
};

/**
 * A row of `match_start`, from the file that carries it.
 *
 * ⚠️ **It does not set `shipped`**, so the column takes its default, `false`.
 * That is deliberate: `startsInDatabase.keep()` writes through here what
 * `save-position` keeps, and that is **not** shipped with the game — only the
 * seed file sets that word.
 */
export const rowOfStart = (start: StartNamed, scope: Scope): Record<string, unknown> => ({
  name: start.name,
  scope,
  position: start.written.position,
  opening: start.written.opening ?? null,
  decks: start.written.decks ?? null,
  seed: start.written.seed ?? null,
});

/**
 * The door. **Three questions**, and not one more: read them all, keep one,
 * erase one.
 *
 * ⚠️ **`all()` returns them all**, and that is not laziness: there is a
 * handful of them, the page shows them all, and `answer()` needs the names
 * **and** their contents — which have to have been loaded in advance anyway,
 * since it is synchronous and reading the database is not.
 */
export type StartStore = {
  all(): Promise<readonly StartNamed[]>;
  keep(start: StartNamed): Promise<void>;
  forget(name: string): Promise<void>;
};

/** What the page shows: each start summarised, and an unreadable one does not bring it down. */
export const seenOf = (all: readonly StartNamed[]): readonly PositionSeen[] =>
  all.map((one) => seenPosition(one.name, JSON.stringify(one.written)));

/**
 * **The starts loaded in advance, ready for `answer()`** — which is
 * synchronous and must stay that way.
 */
export type StartsInHand = {
  /** Their names, so that `save-position` refuses one that is taken. */
  readonly names: readonly string[];
  /**
   * **The ones the game ships**, so that `delete-position` refuses them
   * itself *(recipe of 2026-12-03)*.
   */
  readonly shipped: readonly string[];
  /** The text of a start, or an error if there is none. */
  readonly read: (name: string) => string;
};

/** The same ones, in the shape `Context` expects. */
export function inHandOf(all: readonly StartNamed[]): StartsInHand {
  const held = new Map(all.map((one) => [one.name, JSON.stringify(one.written)]));
  return {
    names: [...held.keys()],
    shipped: all.filter((one) => one.shipped === true).map((one) => one.name),
    read: (name: string) => {
      const text = held.get(name);
      if (text === undefined) throw new Error(`there is no start of a match called ${name}`);
      return text;
    },
  };
}

/** What a row of the database says about a start of a match. */
export const startWritten = (row: Readonly<Record<string, unknown>>): StartWritten => ({
  position: row.position as string,
  ...(row.opening === null || row.opening === undefined ? {} : { opening: row.opening as string }),
  ...(row.decks === null || row.decks === undefined ? {} : { decks: row.decks }),
  ...(row.seed === null || row.seed === undefined ? {} : { seed: Number(row.seed) }),
});

/** The door, held by the database. */
export function startsInDatabase(rows: Rows, scope: Scope): StartStore {
  return {
    async all() {
      const found = await rows.select(START_TABLE, { scope }, { by: 'name', ascending: true });
      return found.map((row) => ({
        name: row.name as string,
        written: startWritten(row),
        shipped: row.shipped === true,
      }));
    },
    async keep(start) {
      // **Overwrites**: a name already taken is refused higher up, by the
      // verb, which reads the list of names.
      await rows.remove(START_TABLE, { name: start.name, scope });
      await rows.insert(START_TABLE, [rowOfStart(start, scope)]);
    },
    async forget(name) {
      await rows.remove(START_TABLE, { name, scope });
    },
  };
}

/**
 * **The door, held in memory** — without a database.
 *
 * It answers exactly what the database answers, and that is what makes it
 * useful: a test of the screen does not have to put rows in the database to
 * show three starts of a match.
 */
export function startsHeld(given: readonly StartNamed[] = []): StartStore {
  const kept = new Map(given.map((one) => [one.name, one]));
  return {
    async all() {
      return [...kept.keys()].sort().map((name) => kept.get(name) as StartNamed);
    },
    async keep(start) {
      kept.set(start.name, start);
    },
    async forget(name) {
      kept.delete(name);
    },
  };
}

