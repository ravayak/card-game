/**
 * **One entry of a match's log** — story 4.2.
 *
 * One entry per move: what was typed, by which side, at what time, and
 * **everything the engine answered**.
 *
 * ## ⚠️ Why we keep what the engine answered
 *
 * The moves alone would be enough to replay: the engine is deterministic, so
 * the same moves give back the same events. But *« déterministe »* is a
 * **claim about the engine**, not a guarantee — the user said so on
 * 2026-11-29:
 *
 * > *« c'est déterministe sauf si c'est buggé, d'où l'utilité d'avoir des
 * > logs »*
 *
 * If a date, a random draw or a traversal order slips into the engine, the
 * replay does not give back what happened — and that is exactly the day we
 * need it. Without what was recorded, we would replay, obtain a clean result,
 * and conclude that all is well.
 *
 * What the entry keeps therefore serves as a **witness**, not as a source: at
 * the replay we recompute, we compare, and **the first move that differs is
 * the defect**.
 */
import type { Event, Side } from '@card/engine';

/** What a move leaves behind it. */
export type MoveRecorded = {
  /** The move's number, starting at 1. */
  readonly n: number;
  /**
   * The time, in ISO 8601.
   *
   * ⚠️ **It never comes from the engine**: the engine does not know it, and
   * that is what keeps it deterministic. It is the host that sets it.
   */
  readonly at: string;
  readonly side: Side;
  /** The line typed, as it stands. **It is the one that is authoritative.** */
  readonly typed: string;
  /**
   * What the engine answered, refusals included.
   *
   * A refused line is a move like any other: it is recorded, with its
   * `refused` event. We want to know what the player tried.
   */
  readonly events: readonly Event[];
};

/** Where a replay no longer gives back what had been recorded. */
export type Drift = {
  /** The move's number, the one we will go and read. */
  readonly n: number;
  /** The line that had been typed at that move. */
  readonly typed: string;
  /** What does not match, in one sentence. */
  readonly says: string;
};

/** How many characters of an event we show before cutting. */
const SHOWN = 300;

/**
 * **An event is always written the same way, whatever its keys.**
 *
 * ⚠️ **Without this, EVERY match of the database looked to have drifted**
 * *(review of 2026-11-30, second pass)*. A Postgres `jsonb` column **does not
 * keep the order of the keys**: it arranges them its own way. So
 * `{"type":"moved","side":"lower"}` came back from the database as
 * `{"side":"lower","type":"moved"}` — two different texts for **the same
 * event**, and the replay cried wolf over a match nothing had broken.
 *
 * Invisible on files, which keep the order of writing. **Systematic in the
 * database.** It is exactly the kind of fault one support hides from the
 * other, and that is why the gate compares its three supports.
 *
 * **The keys are therefore sorted, at every level** — an event carries objects
 * inside objects, and a different order three levels down counts as much as on
 * the surface. An array, on the other hand, keeps its order: `[a, b]` is not
 * `[b, a]`, and two squares the other way round **are** a difference.
 */
export function written(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(written).join(',')}]`;
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  const held = value as Record<string, unknown>;
  const keys = Object.keys(held).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${written(held[key])}`).join(',')}}`;
}

const short = (written: string): string =>
  written.length <= SHOWN ? written : `${written.slice(0, SHOWN)}… (${written.length} characters)`;

/**
 * **The first move where the replay no longer gives back the same thing**, or
 * nothing if the match replays identically.
 *
 * Three ways of diverging, and each one says itself:
 *
 * - the replay **stops earlier** than the recording, or goes further;
 * - a move answers **a different number** of events;
 * - a move answers **something else**.
 *
 * ⚠️ **We stop at the first one.** The following ones are the consequence of
 * that one: once the match has gone astray, everything differs, and a list of
 * fifty divergences says nothing more than the first.
 */
export function driftOf(recorded: readonly MoveRecorded[], replayed: readonly MoveRecorded[]): Drift | undefined {
  const shared = Math.min(recorded.length, replayed.length);

  for (let i = 0; i < shared; i += 1) {
    const was = recorded[i] as MoveRecorded;
    const now = replayed[i] as MoveRecorded;

    if (was.typed !== now.typed) {
      return { n: was.n, typed: was.typed, says: `the line typed is now "${now.typed}" where it was "${was.typed}"` };
    }

    if (was.events.length !== now.events.length) {
      return {
        n: was.n,
        typed: was.typed,
        says: `the engine answers ${now.events.length} event(s) where it answered ${was.events.length}`,
      };
    }

    for (let e = 0; e < was.events.length; e += 1) {
      // ⚠️ **`written`, never `JSON.stringify`**: see its comment. A `jsonb`
      // column reorders the keys, and comparing two texts whose order differs
      // made every match of the database drift.
      const before = written(was.events[e]);
      const after = written(now.events[e]);
      if (before === after) continue;
      return {
        n: was.n,
        typed: was.typed,
        says: `the engine answers ${short(after)} where it answered ${short(before)}`,
      };
    }
  }

  if (replayed.length < recorded.length) {
    const missing = recorded[shared] as MoveRecorded;
    return { n: missing.n, typed: missing.typed, says: 'the replay stops before this move' };
  }

  if (replayed.length > recorded.length) {
    const extra = replayed[shared] as MoveRecorded;
    return { n: extra.n, typed: extra.typed, says: 'the replay plays one move more than was recorded' };
  }

  return undefined;
}

/**
 * **What we print when a match has drifted.**
 *
 * One sentence, with the move's number first: that is the one we will go and
 * read.
 */
export const driftSays = (drift: Drift): string => `move ${drift.n} ("${drift.typed}"): ${drift.says}`;

/**
 * **The number a fresh move must carry**: one more than what is already kept,
 * and it starts at 1.
 */
export const nextMoveNumber = (kept: number): number => kept + 1;

/**
 * **The gate of a move being appended** — it breaks if the number is not the
 * right one.
 *
 * ⚠️ **It exists so that both supports refuse the same thing.** The database
 * already refuses it on its own: `primary key (match_id, n)` makes a number
 * already taken impossible. A file, on the other hand, would accept anything —
 * it would write a second move 3, and the match would no longer replay.
 * Without this gate, the two supports would behave differently on the only
 * error that matters here, and the story promises the opposite.
 *
 * **A gap is refused too**, not only a duplicate: a move 5 written after move
 * 3 would give a match with a move missing in the middle, and nothing would
 * say so at the replay — the fourth move played would not be the one that had
 * been typed.
 */
export function checkedToAppend(move: MoveRecorded, kept: number): void {
  const expected = nextMoveNumber(kept);
  if (move.n !== expected) {
    throw new Error(`a match keeps its moves in order: move ${expected} was expected, not ${move.n}`);
  }
}

/** A typed line, as the setting up of a match keeps it. */
export type LineTyped = { readonly by: Side; readonly action: string };

/**
 * **Do the source and the witness say the same thing?**
 *
 * A recorded match keeps the typed lines **twice**, and the two roles are
 * different:
 *
 * | | |
 * |---|---|
 * | **the source** — the lines of the match | what we replay, in one block |
 * | **the witness** — one move per entry | what the engine answered, and at what time |
 *
 * Two places that can contradict each other are usually a defect. Here the
 * duplication is accepted **because it is watched over**: this function
 * confronts them, and a disagreement is a finding, not an accident.
 *
 * ⚠️ **An entry carries the WHOLE line, side included** — « lower
 * consecrate:white » — where the source keeps the side apart. So we compare
 * what the witness typed to *the side, a space, the action*, and not the other
 * way round: cutting the witness's line up again to take its side out is
 * precisely what we refused to do.
 */
export function theyAgree(source: readonly LineTyped[], witness: readonly MoveRecorded[]): boolean {
  if (source.length !== witness.length) return false;
  return source.every((line, i) => {
    const move = witness[i] as MoveRecorded;
    return move.side === line.by && move.typed === `${line.by} ${line.action}`;
  });
}

/**
 * **A move that has just been played, as the engine leaves it**: the side, the
 * line typed, and what the engine answered.
 *
 * ⚠️ **Two things are missing from it, and that is deliberate.** Its
 * **number** is known only to whatever keeps the match — it is one more than
 * what is already kept — and its **time** is known only to the host, because
 * the engine does not know the time and that is what keeps it deterministic.
 * Setting them here would force whoever plays to invent a number they cannot
 * know.
 */
export type LinePlayed = {
  readonly side: Side;
  readonly typed: string;
  readonly events: readonly Event[];
};

/** The whole move: the line played, its number, and the time the host sets. */
export const moveRecorded = (line: LinePlayed, n: number, at: string): MoveRecorded => ({
  n,
  at,
  side: line.side,
  typed: line.typed,
  events: line.events,
});
