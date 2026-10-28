import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, parsePosition } from '../board';
import { type Action } from './action';
import { FIRST_TURN, type Match, OPENING_SIDE, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/**
 * The start of a turn, reached the only way there is: `newMatch` for the
 * opening camp, `endTurn` for the other. Every value is written **in clear**
 * — see the note at the top of play.test.ts — and the rules are NOT the
 * game's: a cap of 4, three activations, two colours the PRD does not have.
 */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
const BOARD = 'e1:king@lower/hero e8:queen@upper/hero';
/** An archer on e4 shoots south at the lower king. */
const THREATENED = 'e1:king@lower/hero e8:queen@upper/hero e4:archer@upper/ray:4:s';
const DECKS: Record<'lower' | 'upper', SideStart> = {
  lower: { deck: ['l1', 'l2', 'l3'] },
  upper: { deck: ['u1', 'u2'] },
};

const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);

/** A match just made: turn one, the lower camp owing a colour. */
const fresh = (position = BOARD, start = DECKS, rules = RULES) => newMatch(parsePosition(position), rules, start);
/** The same, once the lower camp has chosen: turn one, phase free. */
const ready = (position = BOARD, start = DECKS) =>
  play(fresh(position, start).match, consecrate(LOWER, 'red')).match;
/** Upper's start of turn, on a match where lower is ready to end its own. */
const upperBegins = (upper: SideStart, position = BOARD) =>
  play(ready(position, { ...DECKS, upper }), endTurn(LOWER));

/** End the turn, and have the next camp choose its colour if it owes one. */
const nextTurn = (match: Match, color = 'red'): Match => {
  const handed = play(match, endTurn(match.toPlay)).match;
  return handed.phase === 'consecrating' ? play(handed, consecrate(handed.toPlay, color)).match : handed;
};

const types = (events: readonly { type: string }[]) => events.map((event) => event.type);

describe('a new match', () => {
  it('starts at turn one, with the opening camp owing a colour, and nobody has won', () => {
    const { match, events } = fresh();

    expect(match.turn).toBe(1);
    expect(match.toPlay).toBe('lower');
    expect(match.phase).toBe('consecrating');
    expect(match.over).toBeUndefined();
    expect(events).toEqual([{ type: 'crystalGained', side: 'lower', count: 1 }]);
  });

  // ⚠️ **Not because of the sample game**, which this title claimed until the
  // 2026-10-21: in PRD 11 the upper camp keeps more grey crystals and opens
  // (measured in `packages/cards/armies-deployed.test.ts`). The lower camp is the
  // default **when the two keep the same**, and that is all this pins.
  it('opens with the lower camp when neither kept more — the default of a tie', () => {
    expect(OPENING_SIDE).toBe('lower');
    expect(FIRST_TURN).toBe(1);
  });

  it('gives each camp what it was handed, and nothing else', () => {
    const { match } = fresh();

    expect(match.sides.lower).toEqual({
      crystals: { available: [], spent: [] },
      hand: [],
      deck: ['l1', 'l2', 'l3'],
      activations: 0,
      movedThisTurn: [], mayWalkAgain: [], walkedAgain: [], mayStrikeFree: [], usedPowerThisTurn: [], inert: [], paying: [], heroMovedOn: 0,
    });
    expect(match.sides.upper).toEqual({
      crystals: { available: [], spent: [] },
      hand: [],
      deck: ['u1', 'u2'],
      activations: 0,
      movedThisTurn: [], mayWalkAgain: [], walkedAgain: [], mayStrikeFree: [], usedPowerThisTurn: [], inert: [], paying: [], heroMovedOn: 0,
    });
  });

  it('refuses a board where a camp has no hero — there would be nobody to put in check', () => {
    expect(() => fresh('e1:king@lower/hero e8:queen@upper')).toThrow(
      'upper has no hero on this board: mark one unit with /hero',
    );
    expect(() => fresh('e1:king@lower e8:queen@upper/hero')).toThrow('lower has no hero');
  });

  it('refuses rules it cannot play with — the whole list is in rules.test.ts', () => {
    expect(() => fresh(BOARD, DECKS, { ...RULES, colors: [] })).toThrow('at least one colour');
  });
});

describe('gaining a crystal', () => {
  it('is one per turn of one’s own, starting from none', () => {
    let match = ready(); // lower: 1 crystal
    expect(match.sides.lower.crystals.available).toHaveLength(1);

    match = nextTurn(match); // upper's turn 1: 1 crystal
    expect(match.sides.upper.crystals.available).toHaveLength(1);
    expect(match.sides.lower.crystals.available).toHaveLength(1); // lower gains nothing on upper's turn

    match = nextTurn(match); // lower's turn 2
    expect(match.sides.lower.crystals.available).toHaveLength(2);
  });

  it('is counted from the crystals held, not from the turn number', () => {
    // A camp handed three crystals has four on its first turn, not one. A test
    // that started from nothing could not tell the two apart.
    const start = { ...DECKS, lower: { ...DECKS.lower, crystals: { available: ['red', 'red', 'blue'], spent: [] } } };
    const match = ready(BOARD, start);

    expect(match.turn).toBe(1);
    expect(match.sides.lower.crystals.available).toEqual(['red', 'red', 'blue', 'red']);
  });

  it('stops at the cap — nothing gained, nothing owed, straight to the free phase', () => {
    const atCap = { ...DECKS, lower: { ...DECKS.lower, crystals: { available: ['red', 'red', 'blue', 'blue'], spent: [] } } };
    const { match, events } = fresh(BOARD, atCap);

    expect(match.phase).toBe('free');
    expect(match.sides.lower.crystals.available).toHaveLength(4); // RULES.crystalCap, written in clear
    expect(types(events)).toEqual(['drew']); // no crystalGained: the rest happened at once
  });

  it('reads the cap from the rules — a different cap, a different answer', () => {
    const three = { ...DECKS, lower: { ...DECKS.lower, crystals: { available: ['red', 'red', 'blue'], spent: [] } } };

    expect(fresh(BOARD, three, { ...RULES, crystalCap: 3 }).match.phase).toBe('free');
    expect(fresh(BOARD, three, { ...RULES, crystalCap: 4 }).match.phase).toBe('consecrating');
  });
});

describe('crystals from one turn to the next — STATE BUILT BY HAND', () => {
  // Nothing spends a crystal before Epic 3, so the spent ones are written into
  // the start of the match rather than reached through `play`. The one place
  // in this story where that happens. The day a card is paid for, these are to
  // be rewritten through the front door.

  it('what was spent comes back, and a crystal is gained on top when there is room', () => {
    const { match, events } = upperBegins({ ...DECKS.upper, crystals: { available: [], spent: ['red', 'red', 'blue'] } });

    expect(match.sides.upper.crystals).toEqual({ available: ['red', 'red', 'blue'], spent: [] });
    expect(match.phase).toBe('consecrating');
    // In this order: the return first, the gain second — and the draw waits.
    expect(events).toEqual([
      { type: 'turnEnded', side: 'lower' },
      { type: 'turnBegan', side: 'upper', turn: 1 },
      { type: 'crystalsReturned', side: 'upper', count: 3 },
      { type: 'crystalGained', side: 'upper', count: 1 },
    ]);
  });

  it('what was spent comes back — and reaching the cap that way means nothing is gained', () => {
    // One held, three spent, cap 4: the four come back, and that is the cap.
    // A fifth would be a cap of 4 read before the return.
    const { match, events } = upperBegins({ ...DECKS.upper, crystals: { available: ['blue'], spent: ['red', 'red', 'blue'] } });

    expect(match.sides.upper.crystals).toEqual({ available: ['blue', 'red', 'red', 'blue'], spent: [] });
    expect(match.phase).toBe('free');
    expect(events).toEqual([
      { type: 'turnEnded', side: 'lower' },
      { type: 'turnBegan', side: 'upper', turn: 1 },
      { type: 'crystalsReturned', side: 'upper', count: 3 },
      { type: 'drew', side: 'upper', card: 'u1' },
    ]);
  });

  it('says so for a single spent crystal too', () => {
    const { events } = upperBegins({ ...DECKS.upper, crystals: { available: ['red'], spent: ['blue'] } });

    expect(events[2]).toEqual({ type: 'crystalsReturned', side: 'upper', count: 1 });
  });

  it('what was not spent does not pile up', () => {
    const { match, events } = upperBegins({ ...DECKS.upper, crystals: { available: ['red', 'red'], spent: [] } });

    // two held, none spent, one gained and owed: three — never four
    expect(match.sides.upper.crystals.available).toHaveLength(2);
    expect(match.phase).toBe('consecrating');
    expect(types(events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);
  });
});

describe('drawing', () => {
  it('takes the top card into the hand, in order, and only AFTER the colour is chosen', () => {
    const owed = fresh().match;
    expect(owed.sides.lower.hand).toEqual([]); // nothing drawn yet: the choice is made blind
    expect(owed.sides.lower.deck).toEqual(['l1', 'l2', 'l3']);

    const chosen = play(owed, consecrate(LOWER, 'red'));
    expect(chosen.match.sides.lower.hand).toEqual(['l1']);
    expect(chosen.match.sides.lower.deck).toEqual(['l2', 'l3']);
    expect(chosen.events).toContainEqual({ type: 'drew', side: 'lower', card: 'l1' });
  });

  it('puts the drawn card after the ones already in hand', () => {
    const inHand = { ...DECKS, lower: { ...DECKS.lower, hand: ['h1', 'h2'] } };

    expect(ready(BOARD, inHand).sides.lower.hand).toEqual(['h1', 'h2', 'l1']);
  });

  it('says so when there is nothing left to draw, and the match goes on', () => {
    const empty = { ...DECKS, lower: { deck: [] } };
    const { match, events } = play(fresh(BOARD, empty).match, consecrate(LOWER, 'red'));

    expect(types(events)).toEqual(['consecrated', 'deckEmpty']);
    expect(match.over).toBeUndefined();
    expect(match.phase).toBe('free');
    expect(match.sides.lower.hand).toEqual([]);
  });

  it('draws as many cards as the rules say — one event per card, top of the deck first', () => {
    const two = fresh(BOARD, DECKS, { ...RULES, drawPerTurn: 2 }).match;
    const { match, events } = play(two, consecrate(LOWER, 'red'));

    expect(types(events)).toEqual(['consecrated', 'drew', 'drew']);
    expect(events.slice(1)).toEqual([
      { type: 'drew', side: 'lower', card: 'l1' },
      { type: 'drew', side: 'lower', card: 'l2' },
    ]);
    expect(match.sides.lower.hand).toEqual(['l1', 'l2']);
    expect(match.sides.lower.deck).toEqual(['l3']);
  });

  it('draws what is left when the deck is shorter, then says once that it is empty', () => {
    const three = fresh(BOARD, { ...DECKS, lower: { deck: ['l1', 'l2'] } }, { ...RULES, drawPerTurn: 3 }).match;
    const { match, events } = play(three, consecrate(LOWER, 'red'));

    expect(types(events)).toEqual(['consecrated', 'drew', 'drew', 'deckEmpty']);
    expect(match.sides.lower.hand).toEqual(['l1', 'l2']);
    expect(match.sides.lower.deck).toEqual([]);
  });

  it('draws nothing, and says nothing about it, when the rules say zero', () => {
    const none = fresh(BOARD, DECKS, { ...RULES, drawPerTurn: 0 }).match;
    const { match, events } = play(none, consecrate(LOWER, 'red'));

    expect(types(events)).toEqual(['consecrated']);
    expect(match.sides.lower.hand).toEqual([]);
    expect(match.sides.lower.deck).toEqual(['l1', 'l2', 'l3']);
    // And an empty deck is not worth a word either: nothing was asked of it.
    const emptyAndNone = fresh(BOARD, { ...DECKS, lower: { deck: [] } }, { ...RULES, drawPerTurn: 0 }).match;
    expect(types(play(emptyAndNone, consecrate(LOWER, 'red')).events)).toEqual(['consecrated']);
  });
});

describe('the check, told at the start of the turn', () => {
  it('is said when the hero of the camp taking the move is threatened — after the colour', () => {
    const owed = fresh(THREATENED);
    expect(types(owed.events)).not.toContain('inCheck'); // not yet: the colour first

    const chosen = play(owed.match, consecrate(LOWER, 'red'));
    expect(types(chosen.events)).toEqual(['consecrated', 'drew', 'inCheck']);
  });

  it('is said after an empty deck, in that order', () => {
    const empty = { ...DECKS, lower: { deck: [] } };
    const chosen = play(fresh(THREATENED, empty).match, consecrate(LOWER, 'red'));

    expect(types(chosen.events)).toEqual(['consecrated', 'deckEmpty', 'inCheck']);
  });

  it('is not said when nobody threatens him', () => {
    const chosen = play(fresh().match, consecrate(LOWER, 'red'));

    expect(types(chosen.events)).not.toContain('inCheck');
  });

  it('is about the camp taking the move, not the one leaving it', () => {
    // The archer on e4 shoots south at the lower king. Upper's own start of
    // turn has nothing to say about it.
    const handed = upperBegins(DECKS.upper, THREATENED);
    const chosen = play(handed.match, consecrate(UPPER, 'red'));

    expect(types(chosen.events)).not.toContain('inCheck');
  });
});

describe('activations', () => {
  it('come back to what the rules say at the start of each turn', () => {
    const match = ready();

    expect(match.sides.lower.activations).toBe(3); // RULES.activationsPerTurn, in clear
    expect(match.sides.upper.activations).toBe(0); // not their turn yet
    expect(nextTurn(match).sides.upper.activations).toBe(3);
  });

  it('read the number from the rules', () => {
    const one = fresh(BOARD, DECKS, { ...RULES, activationsPerTurn: 1 });

    expect(play(one.match, consecrate(LOWER, 'red')).match.sides.lower.activations).toBe(1);
  });
});
