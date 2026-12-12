/**
 * **Does the replay give back what happened?** — story 4.2, end criterion
 * no. 3.
 *
 * ⚠️ **These tests exist because the review of 2026-11-30 found that `driftOf`
 * and `theyAgree` were called by nobody** (findings 4 and 7): the story
 * promised that the duplication of the typed lines was « gardée par un test »,
 * and nothing was holding it.
 */
import type { Card, Event } from '@card/engine';
import type { MoveRecorded } from '@card/match-log';
import { describe, expect, it } from 'vitest';

import { NO_HOUR, driftIn, replayedMoves } from './drift';
import { cardsOfMatch, type SavedMatch } from './saved-match';
import { cardsOnDisk } from './card-store';
import { RULES } from './on-disk';

const STORE = cardsOnDisk();

/** A two-move match, played for real against the engine. */
const PLAYED: SavedMatch = {
  id: 'a-match',
  position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
  opening: 'lower',
  rules: RULES,
  decks: { lower: [], upper: [] },
  cards: [],
  played: [
    { by: 'lower', action: 'consecrate:white' },
    { by: 'lower', action: 'endTurn' },
  ],
  seed: 7,
};

const CARDS: readonly Card[] = cardsOfMatch(PLAYED, STORE);

describe('a match replayed, move by move', () => {
  it('gives what the engine answers today, numbered from 1', () => {
    const now = replayedMoves(PLAYED, CARDS);

    expect(now.map((one) => [one.n, one.side, one.typed])).toEqual([
      [1, 'lower', 'lower consecrate:white'],
      [2, 'lower', 'lower endTurn'],
    ]);
    // The content, not the count: these are the engine's events.
    expect(now[0]?.events.map((e) => e.type)).toContain('consecrated');
  });

  it('carries no hour at all, because the engine does not know the hour', () => {
    // And that is why the comparison ignores it: two replays never fall on
    // the same millisecond.
    expect(replayedMoves(PLAYED, CARDS).map((one) => one.at)).toEqual([NO_HOUR, NO_HOUR]);
  });

  it('gives nothing for a match where nothing was played', () => {
    expect(replayedMoves({ ...PLAYED, played: [] }, CARDS)).toEqual([]);
  });
});

/** The witness, as it would have been written the day the match was played. */
const recordedOf = (saved: SavedMatch): readonly MoveRecorded[] =>
  replayedMoves(saved, CARDS).map((one) => ({ ...one, at: '2026-11-29T14:00:00.000Z' }));

describe('what we say when a match is reopened', () => {
  it('says nothing at all when the replay gives back exactly what happened', () => {
    // ⚠️ **Silence is the right answer.** An "all is well" line on every
    // replay would be noise.
    expect(driftIn(PLAYED, CARDS, recordedOf(PLAYED))).toEqual([]);
  });

  it('says nothing for a match that carries no witness', () => {
    // No match written before this story has one, and neither do the matches
    // the game ships — the seed file writes their typed lines, never one move
    // per row. Crying wolf over them would mean crying wolf over the only
    // matches the repository ships.
    expect(driftIn(PLAYED, CARDS, [])).toEqual([]);
  });

  it('names the move where the engine no longer answers the same thing', () => {
    // ⚠️ **The case the story asks for**: a match one of whose events was
    // changed by hand is reported **at the right move**.
    const recorded = recordedOf(PLAYED);
    const meddled = [...recorded];
    meddled[1] = {
      ...(recorded[1] as MoveRecorded),
      events: [{ type: 'moved', side: 'lower' } as unknown as Event],
    };

    const said = driftIn(PLAYED, CARDS, meddled);

    expect(said.length).toBe(1);
    expect(said[0]).toContain('the engine no longer answers what it answered');
    expect(said[0]).toContain('move 2');
    expect(said[0]).toContain('lower endTurn');
  });

  it('says the two halves no longer line up when the witness lost a move', () => {
    // Comparing the events would then make no sense: we would be comparing
    // two different moves. That is exactly the defect the review measured
    // against the database — four commands, one move kept.
    const said = driftIn(PLAYED, CARDS, recordedOf(PLAYED).slice(0, 1));

    expect(said.length).toBe(1);
    expect(said[0]).toContain('no longer line up');
    expect(said[0]).toContain('2 lines of its own, 1 moves recorded');
  });

  it('says the two halves no longer line up when the witness names another line', () => {
    const recorded = recordedOf(PLAYED);
    const other = [...recorded];
    other[0] = { ...(recorded[0] as MoveRecorded), typed: 'lower consecrate:black' };

    expect(driftIn(PLAYED, CARDS, other)[0]).toContain('no longer line up');
  });
});

/**
 * **A derived match** — restarted from an earlier move.
 *
 * ⚠️ **It carries its mother's lines in `played`**, which is exactly what
 * justifies the column. But those were played under ANOTHER identifier, so its
 * witness does not carry them.
 *
 * Without that offset, **every derived match that had played a move was
 * reported** as having decoupled — review of 2026-11-30, second pass.
 */
describe('a match derived from another one', () => {
  /** The mother's two lines, plus one of its own. */
  const BRANCH: SavedMatch = {
    ...PLAYED,
    id: 'a-branch',
    derivedFrom: { id: 'a-match', atMove: 2 },
    played: [...PLAYED.played, { by: 'upper', action: 'consecrate:black' }],
  };

  it('counts only the moves it played itself, from 1', () => {
    const now = replayedMoves(BRANCH, CARDS);

    expect(now.map((one) => [one.n, one.typed])).toEqual([[1, 'upper consecrate:black']]);
  });

  it('says nothing when its witness holds exactly those moves', () => {
    // ⚠️ **The witness is written by hand, never built by the function this
    // test judges.** Building it with `replayedMoves` made both sides slide
    // together: breaking the offset no longer turned that particular test red
    // — measured, a single red line instead of two.
    const witness: readonly MoveRecorded[] = [
      {
        n: 1,
        at: '2026-11-30T14:00:00.000Z',
        side: 'upper',
        typed: 'upper consecrate:black',
        events: replayedMoves(BRANCH, CARDS)[0]?.events as readonly Event[],
      },
    ];

    expect(driftIn(BRANCH, CARDS, witness)).toEqual([]);
  });

  it('says it decoupled when the witness holds its MOTHER’s lines too', () => {
    // ⚠️ **The case the defect produced.** Counting from the mother's first
    // line gives three lines for a witness of a single move.
    const witness: readonly MoveRecorded[] = [
      { n: 1, at: 'x', side: 'lower', typed: 'lower consecrate:white', events: [] },
      { n: 2, at: 'x', side: 'lower', typed: 'lower endTurn', events: [] },
      { n: 3, at: 'x', side: 'upper', typed: 'upper consecrate:black', events: [] },
    ];

    expect(driftIn(BRANCH, CARDS, witness)[0]).toContain('1 lines of its own, 3 moves recorded');
  });

  it('still says it when ITS own moves no longer line up', () => {
    // The control case: the offset must not make the comparison blind.
    const witness: readonly MoveRecorded[] = [
      { n: 1, at: 'x', side: 'upper', typed: 'upper consecrate:white', events: [] },
    ];

    expect(driftIn(BRANCH, CARDS, witness)[0]).toContain('no longer line up');
  });

  it('counts from the first line when it was derived from nothing', () => {
    expect(replayedMoves(PLAYED, CARDS).length).toBe(2);
  });
});

/**
 * **The comparison goes across all three supports** — and that is what was
 * missing.
 *
 * ⚠️ **The defect of the second pass was invisible with files.** A file keeps
 * the order in which an event's keys were written; a `jsonb` column reorders
 * them. The comparison was done on text, so **every** match from the database
 * looked as if it had drifted — and no test could see it, because none made
 * the witness come back through the database.
 */
describe('the comparison, with the witness coming back from each support', () => {
  const AT = '2026-11-30T14:00:00.000Z';

  /** What the database gives back: the same events, the keys ordered otherwise. */
  const asJsonbWould = (moves: readonly MoveRecorded[]): readonly MoveRecorded[] =>
    moves.map((one) => ({
      ...one,
      at: AT,
      events: one.events.map((event) => {
        const keys = Object.keys(event as object).sort().reverse();
        return Object.fromEntries(keys.map((key) => [key, (event as unknown as Record<string, unknown>)[key]]));
      }) as unknown as readonly Event[],
    }));

  it('says nothing when the witness came back from a jsonb column', () => {
    const witness = asJsonbWould(replayedMoves(PLAYED, CARDS));

    // The two texts DIFFER, and that is the whole trap.
    expect(JSON.stringify(witness[0]?.events)).not.toBe(JSON.stringify(replayedMoves(PLAYED, CARDS)[0]?.events));
    expect(driftIn(PLAYED, CARDS, witness)).toEqual([]);
  });

  it('still sees a real drift when the witness came back from a jsonb column', () => {
    // The control case: the fix must not make the comparison blind.
    const witness = [...asJsonbWould(replayedMoves(PLAYED, CARDS))];
    witness[1] = { ...(witness[1] as MoveRecorded), events: [{ type: 'moved' } as unknown as Event] };

    expect(driftIn(PLAYED, CARDS, witness)[0]).toContain('the engine no longer answers');
  });
});
