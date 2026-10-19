import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, parsePosition, renderPosition, squareFromName } from '../board';
import { ACTIONS, type Action } from './action';
import { EVENTS, REFUSALS } from './event';
import { type Match, OUTCOMES, PHASES, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/**
 * Every name the engine hands out — event types, refusal names, phases, the
 * reason a match ended — is written **in clear** in these tests, never
 * imported from the module under test. An `expect` that compares `TURN_ENDED`
 * to `TURN_ENDED` would pass whatever the constant held, and these are the very
 * values the interface and the server will read tomorrow.
 *
 * And the rules used here are NOT the game's: two colours that are not in the
 * PRD, a cap of 4, three activations. A test at cap 10 would pass just as well
 * if the engine had 10 written inside it.
 *
 * This file is about the door: which actions pass, which are refused, and
 * why. What the start of a turn does is in turn.test.ts; the rules a match is
 * made with, in rules.test.ts.
 */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
// The lower hero is a **Warrior**: since 3.13 a hero strikes what his class
// reaches, and the Warrior's eight neighbours are the rule a hero had before.
const BOARD = 'e1:king@lower/move-1/hero:warrior e8:queen@upper/move-1/hero d2:orc@upper';
const DECKS: Record<'lower' | 'upper', SideStart> = {
  lower: { deck: ['l1', 'l2', 'l3'] },
  upper: { deck: ['u1', 'u2'] },
};

/** A match just made: turn one, the lower camp owing a colour. */
const fresh = (position = BOARD, start = DECKS) => newMatch(parsePosition(position), RULES, start);
/** The same, once the lower camp has chosen: turn one, phase free. */
const ready = (position = BOARD, start = DECKS) =>
  play(fresh(position, start).match, consecrate(LOWER, 'red')).match;

const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const resign = (by: string): Action => ({ type: 'resign', by } as Action);
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const move = (by: string, from: string, to: string): Action =>
  ({ type: 'move', by, from: squareFromName(from), to: squareFromName(to) } as Action);
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: squareFromName(from), target: squareFromName(target) } as Action);

/** End the turn, and have the next camp choose its colour if it owes one. */
const nextTurn = (match: Match, color = 'red'): Match => {
  const handed = play(match, endTurn(match.toPlay)).match;
  return handed.phase === 'consecrating' ? play(handed, consecrate(handed.toPlay, color)).match : handed;
};

/**
 * Everything one can observe about a match, as plain values. Comparing two of
 * these is comparing two matches field by field — which is what "the match
 * handed in has not moved" has to mean.
 */
const seen = (match: Match) => ({
  position: renderPosition(match.board),
  toPlay: match.toPlay,
  opening: match.opening,
  turn: match.turn,
  lastAttackTurn: match.lastAttackTurn,
  phase: match.phase,
  over: match.over,
  sides: match.sides,
});

const types = (events: readonly { type: string }[]) => events.map((event) => event.type);

describe('the match handed in is never touched', () => {
  it('is the same, field by field, after every kind of action', () => {
    for (const [label, match, action] of [
      ['consecrate', fresh().match, consecrate(LOWER, 'red')],
      ['endTurn', ready(), endTurn(LOWER)],
      ['resign', ready(), resign(UPPER)],
      ['move', ready(), move(LOWER, 'e1', 'f1')],
      ['attack', ready(), attack(LOWER, 'e1', 'd2')],
    ] as const) {
      const snapshot = JSON.stringify(seen(match));

      play(match, action);

      expect(JSON.stringify(seen(match)), label).toBe(snapshot);
    }
  });

  it('comes back as ANOTHER match when something happened', () => {
    const before = ready();

    expect(play(before, endTurn(LOWER)).match).not.toBe(before);
    expect(play(before, resign(LOWER)).match).not.toBe(before);
    expect(play(before, move(LOWER, 'e1', 'f1')).match).not.toBe(before);
    expect(play(before, attack(LOWER, 'e1', 'd2')).match).not.toBe(before);
    expect(play(fresh().match, consecrate(LOWER, 'red')).match).not.toBe(fresh().match);
  });
});

describe('consecrating', () => {
  it('gives the new crystal its colour and leaves the old ones theirs', () => {
    const start = { ...DECKS, lower: { ...DECKS.lower, crystals: { available: ['red'], spent: [] } } };
    const { match, events } = play(fresh(BOARD, start).match, consecrate(LOWER, 'blue'));

    expect(match.sides.lower.crystals.available).toEqual(['red', 'blue']);
    expect(match.phase).toBe('free');
    expect(events[0]).toEqual({ type: 'consecrated', side: 'lower', count: 1, color: 'blue' });
  });

  it('is for the camp whose move it is', () => {
    const before = fresh().match;
    const { match, events } = play(before, consecrate(UPPER, 'red'));

    expect(match).toBe(before);
    expect(events).toEqual([
      { type: 'refused', action: consecrate(UPPER, 'red'), because: 'notYourTurn' },
    ]);
  });

  it('is refused when nothing is owed — twice in a turn, or at the cap', () => {
    const once = ready();
    const twice = play(once, consecrate(LOWER, 'blue'));

    expect(twice.match).toBe(once);
    expect(twice.events).toEqual([
      { type: 'refused', action: consecrate(LOWER, 'blue'), because: 'nothingToConsecrate' },
    ]);

    const atCap = { ...DECKS, lower: { ...DECKS.lower, crystals: { available: ['red', 'red', 'blue', 'blue'], spent: [] } } };
    const capped = fresh(BOARD, atCap).match;
    const refused = play(capped, consecrate(LOWER, 'blue'));

    expect(refused.match).toBe(capped);
    expect(refused.events).toEqual([
      { type: 'refused', action: consecrate(LOWER, 'blue'), because: 'nothingToConsecrate' },
    ]);
  });

  it('refuses a colour the rules do not list — the game’s own colours included', () => {
    // The rules of these tests know red and blue. 'white' is a colour of the
    // game, and it is refused here: the engine has no colour of its own.
    const before = fresh().match;

    for (const color of ['white', 'green', 'RED', '']) {
      const { match, events } = play(before, consecrate(LOWER, color));
      expect(match, color).toBe(before);
      expect(events, color).toEqual([
        { type: 'refused', action: consecrate(LOWER, color), because: 'unknownColor' },
      ]);
    }
  });
});

describe('while a colour is owed', () => {
  it('the turn cannot be ended', () => {
    const before = fresh().match;
    const { match, events } = play(before, endTurn(LOWER));

    expect(match).toBe(before);
    expect(events).toEqual([{ type: 'refused', action: endTurn(LOWER), because: 'awaitingConsecration' }]);
  });

  it('and the other camp is told it is not its turn — not that a colour is owed', () => {
    // The colour owed is the business of the camp that owes it. To anyone
    // else, the answer is the same as at any other moment: not your turn.
    const before = fresh().match;
    const { match, events } = play(before, endTurn(UPPER));

    expect(match).toBe(before);
    expect(events).toEqual([{ type: 'refused', action: endTurn(UPPER), because: 'notYourTurn' }]);
  });

  it('one may still give up', () => {
    const { match } = play(fresh().match, resign(LOWER));

    expect(match.over).toEqual({ winner: 'upper', because: 'resignation' });
  });

  it('the other camp may give up too', () => {
    const { match } = play(fresh().match, resign(UPPER));

    expect(match.over).toEqual({ winner: 'lower', because: 'resignation' });
  });
});

describe('ending a turn', () => {
  it('hands the move over, counts a turn when the opening camp gets it back, and begins the next', () => {
    const one = play(ready(), endTurn(LOWER));
    expect(one.match.toPlay).toBe('upper');
    expect(one.match.turn).toBe(1);
    expect(types(one.events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);
    expect(one.events[1]).toEqual({ type: 'turnBegan', side: 'upper', turn: 1 });

    const two = nextTurn(nextTurn(ready()));
    expect(two.toPlay).toBe('lower');
    expect(two.turn).toBe(2);
  });

  it('is only for the camp whose move it is', () => {
    const before = ready();
    const { match, events } = play(before, endTurn(UPPER));

    expect(match).toBe(before);
    expect(events).toEqual([{ type: 'refused', action: endTurn(UPPER), because: 'notYourTurn' }]);
  });
});

describe('the clock running out — said from outside, like resigning', () => {
  const timeout = (by: string): Action => ({ type: 'timeout', by } as Action);

  it('ends the match against the camp whose clock fell, whoever’s turn it is, whatever the phase', () => {
    for (const [label, match] of [
      ['its own turn', ready()],
      ['the other camp’s turn', play(ready(), endTurn(LOWER)).match],
      ['while a colour is owed', fresh().match],
    ] as const) {
      const { match: after, events } = play(match, timeout(LOWER));
      expect(after.over, label).toEqual({ winner: 'upper', because: 'timeout' });
      expect(events, label).toEqual([
        { type: 'timedOut', side: 'lower' },
        { type: 'matchOver', winner: 'upper', because: 'timeout' },
      ]);
    }
    expect(play(ready(), timeout(UPPER)).match.over).toEqual({ winner: 'lower', because: 'timeout' });
  });

  it('is refused once the match is over, and for a camp that is not one', () => {
    const over = play(ready(), resign(LOWER)).match;
    expect(play(over, timeout(UPPER)).events).toEqual([{ type: 'refused', action: timeout(UPPER), because: 'matchIsOver' }]);
    expect(play(ready(), timeout('red')).events).toEqual([{ type: 'refused', action: timeout('red'), because: 'unknownSide' }]);
  });

  it('leaves the match handed in untouched', () => {
    const before = ready();
    const snapshot = JSON.stringify(seen(before));
    play(before, timeout(LOWER));
    expect(JSON.stringify(seen(before))).toBe(snapshot);
  });
});

describe('resigning', () => {
  it('ends the match, the other camp wins, and it waits for nobody’s turn', () => {
    const { match, events } = play(ready(), resign(UPPER));

    expect(match.over).toEqual({ winner: 'lower', because: 'resignation' });
    expect(events).toEqual([
      { type: 'resigned', side: 'upper' },
      { type: 'matchOver', winner: 'lower', because: 'resignation' },
    ]);
  });
});

describe('a match that is over', () => {
  it('refuses everything, with the same match back', () => {
    const over = play(ready(), resign(UPPER)).match;

    for (const action of [endTurn(LOWER), resign(LOWER), consecrate(LOWER, 'red')]) {
      const { match, events } = play(over, action);

      expect(match, action.type).toBe(over);
      expect(events, action.type).toEqual([{ type: 'refused', action, because: 'matchIsOver' }]);
    }
  });
});

describe('what is refused', () => {
  it('includes an action the engine does not know — refused, never ignored', () => {
    const before = ready();
    const dance = { type: 'dance', by: 'lower' } as unknown as Action;
    const { match, events } = play(before, dance);

    expect(match).toBe(before);
    expect(events).toEqual([{ type: 'refused', action: dance, because: 'unknownAction' }]);
  });

  it('includes a camp that is not one — for every action, the same way', () => {
    const before = ready();

    for (const action of [endTurn('red'), resign('red'), consecrate('red', 'red'), move('red', 'e1', 'f1'), attack('red', 'e1', 'd2')]) {
      const { match, events } = play(before, action);

      expect(match, action.type).toBe(before);
      expect(events, action.type).toEqual([{ type: 'refused', action, because: 'unknownSide' }]);
    }
  });
});

describe('replaying', () => {
  it('gives the same matches and the same events, twice over', () => {
    const script: Action[] = [
      consecrate(LOWER, 'red'),
      endTurn(LOWER),
      endTurn(UPPER), // refused: a colour is owed
      consecrate(UPPER, 'blue'),
      endTurn(UPPER),
      consecrate(LOWER, 'blue'),
      resign(UPPER),
      endTurn(LOWER), // refused, over
    ];
    const run = () => {
      let match = fresh().match;
      const trail: unknown[] = [];
      for (const action of script) {
        const played = play(match, action);
        trail.push(seen(played.match), played.events);
        match = played.match;
      }
      return JSON.stringify(trail);
    };

    expect(run()).toBe(run());
  });
});

describe('the names the engine hands out', () => {
  it('knows exactly these ten actions', () => {
    expect([...ACTIONS]).toEqual([
      'endTurn',
      'resign',
      'consecrate',
      'move',
      'attack',
      'playCard',
      'face',
      'usePower',
      'keep',
      'timeout',
    ]);
  });

  it('can say exactly these forty-eight things', () => {
    expect([...EVENTS]).toEqual([
      'turnEnded',
      'turnBegan',
      'resigned',
      'matchOver',
      'refused',
      'crystalsReturned',
      'crystalGained',
      'consecrated',
      'drew',
      'deckEmpty',
      'inCheck',
      'moved',
      'swapped',
      'followed',
      'killed',
      'sprung',
      'armorLost',
      'armorGiven',
      'activationsSpent',
      'initiative',
      'heroDied',
      'checkmate',
      'cornered',
      'timedOut',
      'cardPlayed',
      'crystalsSpent',
      'summoned',
      'grounded',
      'razed',
      'laid',
      'teleported',
      'pushed',
      'swappedPlaces',
      'activationGiven',
      'faced',
      'powerUsed',
      'triggered',
      'noSquareToPick',
      'noSquareToTouch',
      'cascadeStopped',
      'discarded',
      'kept',
      'paidTowards',
      'paymentLost',
      'held',
      'watchLaid',
      'watchOver',
      'modifierExpired',
    ]);
  });

  it('refuses for exactly these thirty reasons', () => {
    expect([...REFUSALS]).toEqual([
      'matchIsOver',
      'notYourTurn',
      'unknownAction',
      'unknownSide',
      'nothingToConsecrate',
      'unknownColor',
      'awaitingConsecration',
      'notEnoughActivations',
      'notYourUnit',
      'alreadyMoved',
      'outOfReach',
      'squareIsControlled',
      'nothingToAttack',
      'heroIsNotATarget',
      'targetIsProtected',
      'unitIsInert',
      'unitCannotAct',
      'unitCannotWalk',
      'cannotFollow',
      'cardNotInHand',
      'notEnoughCrystals',
      'badChoice',
      'nothingToTurn',
      'unknownFacing',
      'noFacingGiven',
      'noPowerToUse',
      'powerUsedThisTurn',
      'awaitingDiscard',
      'nothingToKeep',
      'nothingToDiscard',
    ]);
  });

  it('has exactly these three phases, and ends a match for these five reasons', () => {
    expect([...PHASES]).toEqual(['consecrating', 'discarding', 'free']);
    expect([...OUTCOMES]).toEqual(['resignation', 'heroDied', 'checkmate', 'timeout', 'noAttack']);
  });
});
