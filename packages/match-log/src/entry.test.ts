import type { Event } from '@card/engine';
import { describe, expect, it } from 'vitest';

import { type MoveRecorded, checkedToAppend, driftOf, driftSays, moveRecorded, nextMoveNumber, theyAgree, written } from './entry';

const moved = { type: 'moved', side: 'lower', id: 3, from: 4, to: 12 } as unknown as Event;
const spent = { type: 'activationsSpent', side: 'lower', count: 1, left: 0 } as unknown as Event;
const refused = { type: 'refused', side: 'lower', because: 'notYourTurn' } as unknown as Event;

const move = (n: number, typed: string, events: readonly Event[]): MoveRecorded => ({
  n,
  at: `2026-11-29T14:0${n}:00.000Z`,
  side: 'lower',
  typed,
  events,
});

/** A three-move match, which every test here uses as its reference. */
const PLAYED: readonly MoveRecorded[] = [
  move(1, 'lower consecrate:white', [{ type: 'consecrated', side: 'lower', count: 1 } as unknown as Event]),
  move(2, 'lower move d2 d3', [moved, spent]),
  move(3, 'lower endTurn', [{ type: 'drew', side: 'upper' } as unknown as Event]),
];

describe('a match that replays exactly as it was played', () => {
  it('has drifted nowhere', () => {
    expect(driftOf(PLAYED, PLAYED)).toBeUndefined();
  });

  it('has drifted nowhere even when it is empty', () => {
    expect(driftOf([], [])).toBeUndefined();
  });

  it('does not care about the hour, which the host posed and not the engine', () => {
    // ⚠️ The case that matters: two replays never fall on the same
    // millisecond. If the time entered the comparison, EVERY match would look
    // to have drifted, and the guard would be good for nothing.
    const later = PLAYED.map((one) => ({ ...one, at: '2027-01-01T00:00:00.000Z' }));

    expect(driftOf(PLAYED, later)).toBeUndefined();
  });
});

describe('where a replay no longer gives the same thing', () => {
  it('names the move whose answer changed, and both answers', () => {
    const now = [...PLAYED];
    now[1] = move(2, 'lower move d2 d3', [{ ...moved, to: 20 } as unknown as Event, spent]);

    const drift = driftOf(PLAYED, now);

    expect(drift?.n).toBe(2);
    expect(drift?.typed).toBe('lower move d2 d3');
    expect(drift?.says).toContain('"to":20');
    expect(drift?.says).toContain('"to":12');
  });

  it('names the move that answers a different number of things', () => {
    const now = [...PLAYED];
    now[1] = move(2, 'lower move d2 d3', [moved]);

    expect(driftOf(PLAYED, now)?.says).toBe('the engine answers 1 event(s) where it answered 2');
  });

  it('says when the replay stops before the end', () => {
    const drift = driftOf(PLAYED, PLAYED.slice(0, 2));

    expect(drift?.n).toBe(3);
    expect(drift?.says).toBe('the replay stops before this move');
  });

  it('says when the replay plays one move too many', () => {
    const drift = driftOf(PLAYED.slice(0, 2), PLAYED);

    expect(drift?.n).toBe(3);
    expect(drift?.says).toBe('the replay plays one move more than was recorded');
  });

  it('says when the replay plays another line altogether', () => {
    const now = [...PLAYED];
    now[0] = move(1, 'lower consecrate:black', PLAYED[0]?.events as readonly Event[]);

    expect(driftOf(PLAYED, now)?.says).toBe(
      'the line typed is now "lower consecrate:black" where it was "lower consecrate:white"',
    );
  });

  it('stops at the FIRST move that differs, not the last', () => {
    // Once the match has gone astray, everything differs. A list of fifty
    // divergences says nothing more than the first one, and it would hide the
    // one we are looking for.
    const now = PLAYED.map((one) => move(one.n, one.typed, [refused]));

    expect(driftOf(PLAYED, now)?.n).toBe(1);
  });

  it('sees a refusal that was not refused before', () => {
    // The likeliest case of a real defect: a rule has changed, and a move
    // that used to go through is now refused.
    const now = [...PLAYED];
    now[1] = move(2, 'lower move d2 d3', [refused]);

    const drift = driftOf(PLAYED, now);

    expect(drift?.n).toBe(2);
    expect(drift?.says).toContain('1 event(s) where it answered 2');
  });
});

describe('what we print when a match has drifted', () => {
  it('leads with the move number, which is the one to go and read', () => {
    const now = [...PLAYED];
    now[2] = move(3, 'lower endTurn', []);

    expect(driftSays(driftOf(PLAYED, now) as never)).toBe(
      'move 3 ("lower endTurn"): the engine answers 0 event(s) where it answered 1',
    );
  });

  it('cuts an answer that is too long to read, and says how long it was', () => {
    const huge = { type: 'summoned', where: 'x'.repeat(400) } as unknown as Event;
    const was = [move(1, 'lower play bolt', [huge])];
    const now = [move(1, 'lower play bolt', [{ ...huge, where: 'y'.repeat(400) } as unknown as Event])];

    const says = driftOf(was, now)?.says as string;

    expect(says).toContain('…');
    expect(says).toContain('characters)');
    // Cut, but not so far that we can no longer see what it is about.
    expect(says).toContain('summoned');
  });
});

describe('the number a new move must carry', () => {
  it('starts at 1 on a match that has nothing kept yet', () => {
    expect(nextMoveNumber(0)).toBe(1);
  });

  it('is one more than what is kept', () => {
    expect(nextMoveNumber(17)).toBe(18);
  });
});

describe('the door a move goes through before it is kept', () => {
  it('lets the very first move in', () => {
    expect(() => checkedToAppend(move(1, 'lower endTurn', []), 0)).not.toThrow();
  });

  it('lets the next one in', () => {
    expect(() => checkedToAppend(move(4, 'lower endTurn', []), 3)).not.toThrow();
  });

  it('refuses a number already taken, which the database refuses on its own', () => {
    expect(() => checkedToAppend(move(3, 'lower endTurn', []), 3)).toThrow(
      'a match keeps its moves in order: move 4 was expected, not 3',
    );
  });

  it('refuses a hole, which nothing would say at the replay', () => {
    // ⚠️ The case that justifies the gate: a move 5 written after move 3
    // gives a match with a move missing in the middle. A duplicate would be
    // seen; a gap would not — the fourth move replayed would not be the one
    // that had been typed, and nothing would point it out.
    expect(() => checkedToAppend(move(5, 'lower endTurn', []), 3)).toThrow('move 4 was expected, not 5');
  });

  it('refuses a move numbered 0, which no match ever has', () => {
    expect(() => checkedToAppend(move(0, 'lower endTurn', []), 0)).toThrow('move 1 was expected, not 0');
  });
});

describe('the source and the witness, confronted', () => {
  const line = (action: string) => ({ by: 'lower' as const, action });

  it('agree on a match whose two records were written together', () => {
    const source = [line('consecrate:white'), line('move d2 d3'), line('endTurn')];

    expect(theyAgree(source, PLAYED)).toBe(true);
  });

  it('agree on a match where nothing has been played', () => {
    expect(theyAgree([], [])).toBe(true);
  });

  it('disagree when one holds a line the other does not', () => {
    const source = [line('consecrate:white'), line('move d2 d3'), line('endTurn')];

    expect(theyAgree(source.slice(0, 2), PLAYED)).toBe(false);
    expect(theyAgree([...source, line('endTurn')], PLAYED)).toBe(false);
  });

  it('disagree when the same move names another action', () => {
    const source = [line('consecrate:white'), line('move d2 d4'), line('endTurn')];

    expect(theyAgree(source, PLAYED)).toBe(false);
  });

  it('disagree when the same move names another camp', () => {
    const source = [line('consecrate:white'), { by: 'upper' as const, action: 'move d2 d3' }, line('endTurn')];

    expect(theyAgree(source, PLAYED)).toBe(false);
  });
});

describe('a line just played, made into a kept move', () => {
  it('takes its number and its hour from outside, and keeps the rest', () => {
    const line = { side: 'upper' as const, typed: 'upper endTurn', events: [moved] };

    expect(moveRecorded(line, 7, '2026-11-29T14:00:00.000Z')).toEqual({
      n: 7,
      at: '2026-11-29T14:00:00.000Z',
      side: 'upper',
      typed: 'upper endTurn',
      events: [moved],
    });
  });

  it('carries nothing of its own beyond those five things', () => {
    // ⚠️ The control case: one extra key slipped into the line played must
    // not end up in the line kept — it is a column of the database, and an
    // unknown key is refused there.
    const line = { side: 'lower' as const, typed: 'x', events: [], took: true } as never;

    expect(Object.keys(moveRecorded(line, 1, 'now')).sort()).toEqual(['at', 'events', 'n', 'side', 'typed']);
  });
});

describe('an event written the same way whatever its keys', () => {
  it('writes the same text for two objects that differ only by the order of their keys', () => {
    // ⚠️ **The defect this closes**: a Postgres `jsonb` column does not keep
    // the order of the keys. Without this, EVERY match of the database looked
    // to have drifted.
    expect(written({ type: 'moved', side: 'lower', to: 12 })).toBe(written({ to: 12, side: 'lower', type: 'moved' }));
    expect(written({ type: 'moved', side: 'lower' })).toBe('{"side":"lower","type":"moved"}');
  });

  it('sorts the keys at every level, not only at the surface', () => {
    const one = { b: { y: 1, x: 2 }, a: 3 };
    const other = { a: 3, b: { x: 2, y: 1 } };

    expect(written(one)).toBe(written(other));
    expect(written(one)).toBe('{"a":3,"b":{"x":2,"y":1}}');
  });

  it('keeps the order of a list, because two squares the other way round ARE a difference', () => {
    expect(written([1, 2])).not.toBe(written([2, 1]));
    expect(written([{ b: 1, a: 2 }])).toBe('[{"a":2,"b":1}]');
  });

  it('writes what is not an object as JSON does', () => {
    expect(written('moved')).toBe('"moved"');
    expect(written(12)).toBe('12');
    expect(written(true)).toBe('true');
    expect(written(null)).toBe('null');
    expect(written(undefined)).toBe('null');
  });
});

describe('a replay whose events came back from a jsonb column', () => {
  it('has drifted nowhere, although every key came back in another order', () => {
    // The real case, and it was systematic: the database gives back the same
    // events, arranged differently.
    const shuffled = PLAYED.map((one) => ({
      ...one,
      events: one.events.map((event) => {
        const keys = Object.keys(event as object).reverse();
        return Object.fromEntries(keys.map((key) => [key, (event as Record<string, unknown>)[key]]));
      }) as unknown as readonly Event[],
    }));

    expect(driftOf(PLAYED, shuffled)).toBeUndefined();
  });
});
