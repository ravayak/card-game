import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, parsePosition, renderPosition } from '../board';
import { ACTIONS, type Action } from './action';
import { EVENTS, REFUSALS } from './event';
import { FIRST_TURN, type Match, OPENING_SIDE, OUTCOMES, newMatch } from './match';
import { play } from './play';

/**
 * Every name the engine hands out — event types, refusal names, the reason a
 * match ended — is written **in clear** in these tests, never imported from the
 * module under test. An `expect` that compares `TURN_ENDED` to `TURN_ENDED`
 * would pass whatever the constant held, and these are the very values the
 * interface and the server will read tomorrow. (Reviews 1.4, 1.5 and 2.1 all
 * found the same hole; this file is where it stops.)
 */
const start = () => newMatch(parsePosition('h5:hero@upper d4:pike@lower/cross:1'));

/**
 * Everything one can observe about a match, as plain values. Comparing two of
 * these is comparing two matches field by field — which is what "the match
 * handed in has not moved" has to mean, since the board is a class and a
 * shallow look at it would prove nothing.
 */
const seen = (match: Match) => ({
  position: renderPosition(match.board),
  toPlay: match.toPlay,
  turn: match.turn,
  over: match.over,
});

const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const resign = (by: string): Action => ({ type: 'resign', by } as Action);

describe('a new match', () => {
  it('starts at turn one, with the opening camp to play, and nobody has won', () => {
    const match = start();

    expect(match.turn).toBe(1);
    expect(match.toPlay).toBe('lower');
    expect(match.over).toBeUndefined();
  });

  it('opens with the lower camp — what the sample game of PRD 11 does', () => {
    // Not a rule of the PRD yet, so it is one named constant, and this test is
    // what will fall the day it is decided otherwise.
    expect(OPENING_SIDE).toBe('lower');
    expect(FIRST_TURN).toBe(1);
  });
});

describe('the match handed in is never touched', () => {
  it('is the same, field by field, after a turn has been ended', () => {
    const before = start();
    const snapshot = seen(before);

    play(before, endTurn(LOWER));

    expect(seen(before)).toEqual(snapshot);
  });

  it('is the same after a resignation too', () => {
    const before = start();
    const snapshot = seen(before);

    play(before, resign(UPPER));

    expect(seen(before)).toEqual(snapshot);
    expect(before.over).toBeUndefined();
  });

  it('comes back as ANOTHER match when something happened', () => {
    const before = start();

    expect(play(before, endTurn(LOWER)).match).not.toBe(before);
    expect(play(before, resign(LOWER)).match).not.toBe(before);
  });
});

describe('ending a turn', () => {
  it('hands the move to the other camp, and back', () => {
    const one = play(start(), endTurn(LOWER)).match;
    const two = play(one, endTurn(UPPER)).match;

    expect(one.toPlay).toBe('upper');
    expect(two.toPlay).toBe('lower');
  });

  it('counts a turn when the opening camp gets the move back, not at every hand-over', () => {
    const one = play(start(), endTurn(LOWER)).match;
    const two = play(one, endTurn(UPPER)).match;
    const three = play(two, endTurn(LOWER)).match;

    expect(one.turn).toBe(1); // upper still plays turn 1
    expect(two.turn).toBe(2); // lower opens turn 2
    expect(three.turn).toBe(2);
  });

  it('says the turn ended, then that the next one began — and nothing else', () => {
    const { events } = play(start(), endTurn(LOWER));

    expect(events).toEqual([
      { type: 'turnEnded', side: 'lower' },
      { type: 'turnBegan', side: 'upper', turn: 1 },
    ]);
  });

  it('says the number of the turn that begins', () => {
    const one = play(start(), endTurn(LOWER)).match;
    const { events } = play(one, endTurn(UPPER));

    expect(events[1]).toEqual({ type: 'turnBegan', side: 'lower', turn: 2 });
  });

  it('is only for the camp whose move it is', () => {
    const before = start();
    const { match, events } = play(before, endTurn(UPPER));

    expect(match).toBe(before); // the same one, not a copy
    expect(events).toEqual([
      { type: 'refused', action: { type: 'endTurn', by: 'upper' }, because: 'notYourTurn' },
    ]);
  });

  it('leaves the board alone', () => {
    const before = start();
    const after = play(before, endTurn(LOWER)).match;

    expect(after.board).toBe(before.board);
  });
});

describe('resigning', () => {
  it('ends the match, and the other camp wins', () => {
    const { match, events } = play(start(), resign(LOWER));

    expect(match.over).toEqual({ winner: 'upper', because: 'resignation' });
    expect(events).toEqual([
      { type: 'resigned', side: 'lower' },
      { type: 'matchOver', winner: 'upper', because: 'resignation' },
    ]);
  });

  it('waits for nobody’s turn — the camp NOT to play may resign', () => {
    // The one action that does not look at whose move it is (PRD 4.6). It is
    // also what tells the two actions apart: treating them alike fails either
    // this test or the one that refuses `endTurn` to the wrong camp.
    const before = start();
    expect(before.toPlay).toBe('lower');

    const { match } = play(before, resign(UPPER));

    expect(match.over).toEqual({ winner: 'lower', because: 'resignation' });
  });

  it('does not touch the move or the turn', () => {
    const before = play(start(), endTurn(LOWER)).match;
    const after = play(before, resign(LOWER)).match;

    expect(after.toPlay).toBe(before.toPlay);
    expect(after.turn).toBe(before.turn);
  });
});

describe('a match that is over', () => {
  const finished = () => play(start(), resign(UPPER)).match;

  it('refuses everything, with the same match back', () => {
    const over = finished();

    for (const action of [endTurn(LOWER), endTurn(UPPER), resign(LOWER), resign(UPPER)]) {
      const { match, events } = play(over, action);

      expect(match, action.type).toBe(over);
      expect(events, action.type).toEqual([{ type: 'refused', action, because: 'matchIsOver' }]);
    }
  });

  it('was reached through the front door, not by writing the field by hand', () => {
    expect(finished().over?.because).toBe('resignation');
  });
});

describe('what is refused', () => {
  it('changes nothing and says only that', () => {
    const before = start();
    const { match, events } = play(before, endTurn(UPPER));

    expect(match).toBe(before);
    expect(events).toHaveLength(1);
    expect(events[0]?.type).toBe('refused');
  });

  it('includes an action the engine does not know — refused, never ignored', () => {
    // The type forbids it; a caller in plain JavaScript can still do it. Were
    // `play` to ignore the type and end the turn regardless, this would show.
    const before = start();
    const dance = { type: 'dance', by: 'lower' } as unknown as Action;
    const { match, events } = play(before, dance);

    expect(match).toBe(before);
    expect(events).toEqual([{ type: 'refused', action: dance, because: 'unknownAction' }]);
  });

  it('includes a camp that is not one — for BOTH actions, the same way', () => {
    // `opposing('red')` would quietly answer `lower`, and a resignation by
    // nobody would hand the lower camp the win. The unknown type was thought
    // of; the unknown camp had not been, and the two actions disagreed.
    const before = start();

    for (const action of [endTurn('red'), resign('red')]) {
      const { match, events } = play(before, action);

      expect(match, action.type).toBe(before);
      expect(events, action.type).toEqual([{ type: 'refused', action, because: 'unknownSide' }]);
    }
  });
});

describe('replaying', () => {
  it('gives the same matches and the same events, twice over', () => {
    const script: Action[] = [
      endTurn(LOWER),
      endTurn(UPPER),
      endTurn(UPPER), // refused
      endTurn(LOWER),
      resign(UPPER),
      endTurn(LOWER), // refused, over
    ];
    const run = () => {
      let match = start();
      const trail: unknown[] = [];
      for (const action of script) {
        const played = play(match, action);
        trail.push(seen(played.match), played.events);
        match = played.match;
      }
      return trail;
    };

    expect(run()).toEqual(run());
  });
});

describe('the names the engine hands out', () => {
  // Each list is pinned in clear. A story that adds to one has to come back
  // here — and a value that quietly changed would no longer match what the
  // interface and the server were written against.

  it('knows exactly these two actions', () => {
    expect([...ACTIONS]).toEqual(['endTurn', 'resign']);
  });

  it('can say exactly these five things', () => {
    expect([...EVENTS]).toEqual(['turnEnded', 'turnBegan', 'resigned', 'matchOver', 'refused']);
  });

  it('refuses for exactly these four reasons', () => {
    expect([...REFUSALS]).toEqual(['matchIsOver', 'notYourTurn', 'unknownAction', 'unknownSide']);
  });

  it('ends a match for exactly this one reason, so far', () => {
    expect([...OUTCOMES]).toEqual(['resignation']);
  });
});
