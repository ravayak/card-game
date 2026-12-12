import { describe, expect, it } from 'vitest';

import { BLOCKS_EVERYBODY, LOWER, UPPER, escapesOf, isCornered, isInCheck, parsePosition, renderPosition, squareFromName, squareName } from '../board';
import { type Action } from './action';
import { type Card } from '../cards';
import { type Event } from './event';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';
import { boardInForce } from './in-force';
import { withRules } from './with-rules';

/**
 * Moving and striking, through the door. Every value is written **in clear**
 * — see the note at the top of play.test.ts — and the rules are NOT the
 * game's: three activations a turn, so that "one more than the rules allow"
 * is not "three" by accident.
 */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
/**
 * Two heroes **without a class**, and that is deliberate since 3.13: a hero
 * reaches what his class gives him, so a hero with no class **holds nothing
 * and strikes nothing**. That is exactly what a hero did before this story,
 * so every test about walking, about control and about the mate keeps saying
 * what it said.
 *
 * The tests where a hero **strikes** give him a class — see `FIGHTERS` below.
 */
const HEROES = 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero';
/**
 * The same two, as **Warriors**: his power is his eight neighbours and it
 * kills, which is the rule a hero had before 3.13. ⚠️ He also **charges** —
 * the one hero who may end his step on a controlled square — so this pair is
 * only for the blows, never for the walking.
 */
const FIGHTERS = 'e1:king@lower/move-1/hero:warrior e8:queen@upper/move-1/hero:warrior';
const DECKS: Record<'lower' | 'upper', SideStart> = {
  lower: { deck: ['l1', 'l2', 'l3'] },
  upper: { deck: ['u1', 'u2'] },
};

const sq = squareFromName;
const move = (by: string, from: string, to: string): Action =>
  ({ type: 'move', by, from: sq(from), to: sq(to) } as Action);
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: sq(from), target: sq(target) } as Action);
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);

/** A match on that position, the lower camp having chosen: turn one, phase free, 3 activations. */
const ready = (more = '', rules = RULES): Match => {
  const fresh = newMatch(parsePosition(`${HEROES} ${more}`), rules, DECKS);
  return play(fresh.match, consecrate(LOWER, 'red')).match;
};
/** The same, then several actions in a row; the last one's answer. */
const after = (match: Match, ...actions: Action[]) =>
  actions.reduce((played, action) => play(played.match, action), { match, events: [] as readonly Event[] });

const types = (events: readonly Event[]) => events.map((event) => event.type);

/** Hand over, let the other camp choose its colour, and come back to this one. */
const bothTurns = (match: Match, color = 'red'): Match => {
  const theirs = play(play(match, endTurn(match.toPlay)).match, consecrate(match.toPlay === LOWER ? UPPER : LOWER, color)).match;
  return play(play(theirs, endTurn(theirs.toPlay)).match, consecrate(theirs.toPlay === LOWER ? UPPER : LOWER, color)).match;
};
/** The one reason of a single refusal — or nothing, when the action went through. */
const refusal = (events: readonly Event[]) => {
  const [only] = events;
  return events.length === 1 && only?.type === 'refused' ? only.because : undefined;
};

describe('moving a minion', () => {
  it('walks it there, and spends one activation', () => {
    const before = ready('c2:pike@lower/cross:1/move-2');
    const { match, events } = play(before, move(LOWER, 'c2', 'c3'));

    expect(renderPosition(match.board)).toBe(
      'e1:king@lower/move-1/hero c3:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero',
    );
    expect(events).toEqual([
      { type: 'moved', side: 'lower', id: 'pike', from: sq('c2'), to: sq('c3') },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);
  });

  it('goes as far as its speed, for the same one activation', () => {
    const { events } = play(ready('c2:pike@lower/move-2'), move(LOWER, 'c2', 'c4'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
  });

  it('is refused beyond its speed, or through what stands in the way', () => {
    expect(refusal(play(ready('c2:pike@lower/move-2'), move(LOWER, 'c2', 'c5')).events)).toBe('outOfReach');
    // The three squares between c2 and c4 taken by friends: no way through in two.
    expect(
      refusal(play(ready('c2:pike@lower/move-2 b3:w@lower c3:x@lower d3:y@lower'), move(LOWER, 'c2', 'c4')).events),
    ).toBe('outOfReach');
    expect(refusal(play(ready('c2:tower@lower/move-0'), move(LOWER, 'c2', 'c3')).events)).toBe('outOfReach');
    expect(refusal(play(ready('c2:tower@lower'), move(LOWER, 'c2', 'c3')).events)).toBe('outOfReach');
  });

  it('is refused onto a neighbour that is taken or barred — refused, never thrown', () => {
    // These squares are one step away, so they miss `reachableFrom` and reach
    // the dear-square path; that path has to keep them out too, or the board
    // would throw on the way in instead of the door answering.
    for (const [more, why] of [
      ['c2:pike@lower/move-1 c3:friend@lower', 'a friend stands there'],
      ['c2:pike@lower/move-1 c3:orc@upper', 'an enemy stands there'],
      ['c2:pike@lower/move-1 c3:blocks-all', 'walled ground'],
      ['c2:pike@lower/move-1 c3:blocks-lower', 'the enemy fortress'],
      ['c2:pike@lower/move-1 c3:cost-2 c3:orc@upper', 'a marsh with an enemy in it'],
    ] as const) {
      const before = ready(more);
      const { match, events } = play(before, move(LOWER, 'c2', 'c3'));
      expect(refusal(events), why).toBe('outOfReach');
      expect(match, why).toBe(before);
    }
    // and the hero, onto his own unit or a wall, the same way
    expect(refusal(play(ready('e2:friend@lower'), move(LOWER, 'e1', 'e2')).events)).toBe('outOfReach');
    expect(refusal(play(ready('e2:blocks-all'), move(LOWER, 'e1', 'e2')).events)).toBe('outOfReach');
  });

  it('may end on a controlled square — a wall for a hero, not for a minion', () => {
    // The archer on e5 shoots south: e4 to e1 are its squares.
    const { events } = play(ready('d3:pike@lower/move-1 e5:archer@upper/ray:4:s'), move(LOWER, 'd3', 'e3'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
  });
});

describe('a dear square is taken alone', () => {
  it('costs a speed-1 unit two activations to LEAVE a marsh', () => {
    // Settled 2026-09-26: a square is paid for on the way out, not on the way in.
    const { match, events } = play(ready('c2:pike@lower/move-1 c2:cost-2'), move(LOWER, 'c2', 'c3'));

    expect(events).toEqual([
      { type: 'moved', side: 'lower', id: 'pike', from: sq('c2'), to: sq('c3') },
      { type: 'activationsSpent', side: 'lower', count: 2, left: 1 },
    ]);
    expect(match.sides.lower.activations).toBe(1);
  });

  it('costs nothing more to step INTO one', () => {
    const { events } = play(ready('c2:pike@lower/move-1 c3:cost-2'), move(LOWER, 'c2', 'c3'));

    expect(events[1]).toEqual({ type: 'activationsSpent', side: 'lower', count: 1, left: 2 });
  });

  it('sets aside what it can when one turn does not pay for the way out', () => {
    const one = ready('c2:pike@lower/move-1 c2:cost-2', { ...RULES, activationsPerTurn: 1 });
    const { match, events } = play(one, move(LOWER, 'c2', 'c3'));

    expect(events).toEqual([
      { type: 'paidTowards', side: 'lower', id: 'pike', to: sq('c3'), paid: 1, needed: 2 },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 0 },
    ]);
    expect(match.board.unitAt(sq('c2'))?.id).toBe('pike'); // it has not moved
    expect(match.sides.lower.paying).toEqual([{ id: 'pike', from: sq('c2'), to: sq('c3'), paid: 1 }]);
    expect(match.sides.lower.movedThisTurn).toEqual([]); // it may try again next turn
  });

  it('loses what was set aside when another square is aimed at', () => {
    const one = ready('c2:pike@lower/move-1 c2:cost-2', { ...RULES, activationsPerTurn: 1 });
    const towardsC3 = play(one, move(LOWER, 'c2', 'c3')).match;

    // Next turn, the same unit is sent somewhere else: the mud keeps the first
    // activation, and the count starts again.
    const mine = bothTurns(towardsC3);
    const { match, events } = play(mine, move(LOWER, 'c2', 'd3'));

    expect(types(events)).toEqual(['paymentLost', 'paidTowards', 'activationsSpent']);
    expect(match.sides.lower.paying).toEqual([{ id: 'pike', from: sq('c2'), to: sq('d3'), paid: 1 }]);
  });

  it('loses it too when the square aimed at gets taken', () => {
    const one = ready('c2:pike@lower/move-1 c2:cost-2', { ...RULES, activationsPerTurn: 1 });
    const towardsC3 = play(one, move(LOWER, 'c2', 'c3')).match;

    // c3 is taken while the camp waits — read at the start of its next turn,
    // because a refusal never changes a match.
    const taken = { ...towardsC3, board: towardsC3.board.withUnit({ id: 'foe', side: UPPER, square: sq('c3') }) };
    const mine = bothTurns(taken);

    expect(mine.sides.lower.paying).toEqual([]);
  });

  it('adds up over three turns when a square costs three', () => {
    // Settled 2026-09-26: the payment accumulates. A cost-3 square, a speed-1
    // unit, one activation a turn: three turns to take one step.
    const one = { ...RULES, activationsPerTurn: 1 };
    const first = play(ready('c2:pike@lower/move-1 c2:cost-3', one), move(LOWER, 'c2', 'c3'));
    expect(first.events[0]).toEqual({ type: 'paidTowards', side: 'lower', id: 'pike', to: sq('c3'), paid: 1, needed: 3 });

    const second = play(bothTurns(first.match), move(LOWER, 'c2', 'c3'));
    expect(second.events[0]).toEqual({ type: 'paidTowards', side: 'lower', id: 'pike', to: sq('c3'), paid: 2, needed: 3 });

    const third = play(bothTurns(second.match), move(LOWER, 'c2', 'c3'));
    expect(types(third.events)).toEqual(['moved', 'activationsSpent']);
    expect(third.match.board.unitAt(sq('c3'))?.id).toBe('pike');
  });

  it('loses what was set aside when the square aimed at is walled off, not only taken', () => {
    // `free()` asks two things: nobody on it, and the ground does not bar this
    // camp. Walled ground put there by a card closes it just as a body does.
    const one = { ...RULES, activationsPerTurn: 1 };
    const set = play(ready('c2:pike@lower/move-1 c2:cost-2', one), move(LOWER, 'c2', 'c3')).match;
    const walled = {
      ...set,
      board: set.board.withTerrain(sq('c3'), { blocksMovement: BLOCKS_EVERYBODY, blocksSight: true, moveCost: 1 }),
    };

    expect(bothTurns(walled).sides.lower.paying).toEqual([]);
  });

  it('counts for nothing the moment the unit is carried off the square it paid from — same turn', () => {
    // Two activations a turn and a cost-3 square: the pike sets 2 aside towards
    // g5. Next turn the thief swaps with it — and the pike, asked for that very
    // g5 from its new square, pays the full price: it paid to leave h6, not h5.
    const two = { ...RULES, activationsPerTurn: 2 };
    const board = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero:thief h6:pike@upper/move-1 h6:cost-3';
    const theirs = play(play(newMatch(parsePosition(board), two, DECKS).match, consecrate(LOWER, 'red')).match, endTurn(LOWER)).match;
    const set = play(play(theirs, consecrate(UPPER, 'red')).match, move(UPPER, 'h6', 'g5'));
    expect(set.events[0]).toEqual({ type: 'paidTowards', side: 'upper', id: 'pike', to: sq('g5'), paid: 2, needed: 3 });

    // Their next turn: the swap, then the pike's own step, in the same turn.
    const mine = bothTurns(set.match);
    const swapped = play(mine, move(UPPER, 'h5', 'h6'));
    expect(types(swapped.events)).toEqual(['swapped', 'activationsSpent']);

    const walk = play(swapped.match, move(UPPER, 'h5', 'g5'));
    expect(walk.events).toContainEqual({ type: 'activationsSpent', side: 'upper', count: 1, left: 0 });
    expect(walk.match.board.unitAt(sq('g5'))?.id).toBe('pike');
  });

  it('cannot reuse a payment from another square, even a dear one', () => {
    // The pike sets 4 aside towards g5 from a cost-5 square. The thief then
    // swaps with it, and the pike lands on h5 — dear too, at 2. Asked for that
    // same g5, it pays h5's own price in full: 2 activations, not one.
    const four = { ...RULES, activationsPerTurn: 4 };
    const board = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero:thief h5:cost-2 h6:pike@upper/move-1 h6:cost-5';
    const theirs = play(play(newMatch(parsePosition(board), four, DECKS).match, consecrate(LOWER, 'red')).match, endTurn(LOWER)).match;
    const set = play(play(theirs, consecrate(UPPER, 'red')).match, move(UPPER, 'h6', 'g5'));
    expect(set.events[0]).toEqual({ type: 'paidTowards', side: 'upper', id: 'pike', to: sq('g5'), paid: 4, needed: 5 });

    const mine = bothTurns(set.match);
    const swapped = play(mine, move(UPPER, 'h5', 'h6')); // the thief leaves h5: two activations
    expect(swapped.events).toContainEqual({ type: 'activationsSpent', side: 'upper', count: 2, left: 2 });

    const walk = play(swapped.match, move(UPPER, 'h5', 'g5'));
    expect(walk.events).toContainEqual({ type: 'activationsSpent', side: 'upper', count: 2, left: 0 });
  });

  it('loses it when the unit is carried off the square it paid from', () => {
    // The thief swaps places with a pike standing in a marsh: the pike lands on
    // bare ground, and what it had put aside for LEAVING the marsh is worth
    // nothing — otherwise the next step would be free (review 2.9).
    const one = { ...RULES, activationsPerTurn: 1 };
    const board = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero:thief h6:pike@upper/move-1 h6:cost-2';
    const theirs = play(play(newMatch(parsePosition(board), one, DECKS).match, consecrate(LOWER, 'red')).match, endTurn(LOWER)).match;
    const upperReady = play(theirs, consecrate(UPPER, 'red')).match;

    const set = play(upperReady, move(UPPER, 'h6', 'g5'));
    expect(types(set.events)).toEqual(['paidTowards', 'activationsSpent']);

    // The thief swaps with it: the pike is now on h5, bare ground.
    const swapped = bothTurns(set.match);
    const carried = play(swapped, move(UPPER, 'h5', 'h6'));
    expect(types(carried.events)).toEqual(['swapped', 'activationsSpent']);
    expect(carried.match.board.unitAt(sq('h5'))?.id).toBe('pike');

    // Asked for the VERY square it had paid towards, from its new home: the
    // payment counts for nothing, because it paid to leave h6, not h5.
    const mine = bothTurns(carried.match);
    const walk = play(mine, move(UPPER, 'h5', 'g5'));
    expect(walk.events).toContainEqual({ type: 'activationsSpent', side: 'upper', count: 1, left: 0 });
    expect(walk.match.board.unitAt(sq('g5'))?.id).toBe('pike');
  });

  it('never lets a step come out at nothing, whatever changed under the payment', () => {
    // The rules may change mid-payment (`withRules`): a hero who put 1 aside
    // for a two-activation way out, then given two points, still pays one.
    const one = { ...RULES, activationsPerTurn: 1, heroSpeed: 1 };
    const stuck = play(ready('e1:cost-2', one), move(LOWER, 'e1', 'e2')).match;
    const faster = withRules(stuck, { ...one, heroSpeed: 2 });
    const mine = bothTurns(faster);

    const { events } = play(mine, move(LOWER, 'e1', 'e2'));
    expect(events).toContainEqual({ type: 'activationsSpent', side: 'lower', count: 1, left: 0 });
  });

  it('is refused only when there is nothing left to set aside', () => {
    const one = ready('c2:pike@lower/move-1 c2:cost-2', { ...RULES, activationsPerTurn: 1 });
    const spent = play(one, move(LOWER, 'c2', 'c3')).match;

    expect(refusal(play(spent, move(LOWER, 'c2', 'c3')).events)).toBe('notEnoughActivations');
  });

  it('costs a speed-2 unit one activation — but never marsh AND a bare square in one go', () => {
    // Marsh on b3, c3 and d3: every way to c4 costs 3.
    const board = 'c2:pike@lower/move-2 b3:cost-2 c3:cost-2 d3:cost-2';

    expect(types(play(ready(board), move(LOWER, 'c2', 'c3')).events)).toEqual(['moved', 'activationsSpent']);
    // c4 would be 3 points: not a single dear square, a path — the sprint
    expect(refusal(play(ready(board), move(LOWER, 'c2', 'c4')).events)).toBe('outOfReach');
  });

  it('is only ever a neighbour: a dear square two steps away is out of reach', () => {
    expect(refusal(play(ready('c2:pike@lower/move-1 c4:cost-2'), move(LOWER, 'c2', 'c4')).events)).toBe(
      'outOfReach',
    );
  });
});

describe('moving the hero', () => {
  it('is one square, in any of eight directions, for one activation', () => {
    const { events } = play(ready(), move(LOWER, 'e1', 'd2'));

    expect(events).toEqual([
      { type: 'moved', side: 'lower', id: 'king', from: sq('e1'), to: sq('d2') },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);
    expect(refusal(play(ready(), move(LOWER, 'e1', 'e3')).events)).toBe('outOfReach');
  });

  it('never ends on a square the enemy controls — and the same match comes back', () => {
    const before = ready('e5:archer@upper/ray:4:s'); // e4, e3, e2, e1
    const { match, events } = play(before, move(LOWER, 'e1', 'e2'));

    expect(match).toBe(before);
    expect(events).toEqual([{ type: 'refused', action: move(LOWER, 'e1', 'e2'), because: 'squareIsControlled' }]);
    expect(types(play(before, move(LOWER, 'e1', 'd2')).events)).toEqual(['moved', 'activationsSpent']);
  });

  it('does not hide behind himself: the square behind him on the line of fire is controlled too', () => {
    // King on e3 in the archer's line; e2 is behind him. `escapesOf` knows;
    // this proves `move` asks it.
    const position = 'e3:king@lower/move-1/hero e8:queen@upper/move-1/hero e5:archer@upper/ray:4:s';
    const hero = play(newMatch(parsePosition(position), RULES, DECKS).match, consecrate(LOWER, 'red')).match;

    expect(refusal(play(hero, move(LOWER, 'e3', 'e2')).events)).toBe('squareIsControlled');
    expect(refusal(play(hero, move(LOWER, 'e3', 'd3')).events)).toBeUndefined();
  });

  it('enters a marsh for one activation, and needs two to get out', () => {
    const { match, events } = play(ready('e2:cost-2'), move(LOWER, 'e1', 'e2'));
    expect(events).toEqual([
      { type: 'moved', side: 'lower', id: 'king', from: sq('e1'), to: sq('e2') },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);

    // Standing in the marsh, the next turn: out for two.
    const back = play(play(match, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const again = play(play(back, endTurn(UPPER)).match, consecrate(LOWER, 'blue')).match;
    expect(play(again, move(LOWER, 'e2', 'e3')).events[1]).toEqual({
      type: 'activationsSpent',
      side: 'lower',
      count: 2,
      left: 1,
    });
  });

  it('gets out of a marsh over two turns, when a turn holds one activation', () => {
    // The example of the story: he walks in, then flounders a turn, then leaves.
    const one = { ...RULES, activationsPerTurn: 1 };
    const inTheMud = play(ready('e2:cost-2', one), move(LOWER, 'e1', 'e2')).match;

    const nextTurn = (match: Match, by: string, color: string) =>
      play(play(match, endTurn(by)).match, consecrate(by === LOWER ? UPPER : LOWER, color)).match;
    const second = nextTurn(inTheMud, LOWER, 'red');
    const his = nextTurn(second, UPPER, 'blue');

    // First try: one activation set aside, and he stays in the mud.
    const stuck = play(his, move(LOWER, 'e2', 'e3'));
    expect(types(stuck.events)).toEqual(['paidTowards', 'activationsSpent']);
    expect(stuck.match.board.unitAt(sq('e2'))?.id).toBe('king');

    // The turn after: the second activation takes him out.
    const later = nextTurn(nextTurn(stuck.match, LOWER, 'red'), UPPER, 'blue');
    const out = play(later, move(LOWER, 'e2', 'e3'));
    expect(types(out.events)).toEqual(['moved', 'activationsSpent']);
    expect(out.match.board.unitAt(sq('e3'))?.id).toBe('king');
    expect(out.match.sides.lower.paying).toEqual([]);
  });

  it('does not move at all without a speed written on him', () => {
    const still = play(
      newMatch(parsePosition('e1:king@lower/hero e8:queen@upper/hero'), RULES, DECKS).match,
      consecrate(LOWER, 'red'),
    ).match;

    expect(refusal(play(still, move(LOWER, 'e1', 'e2')).events)).toBe('outOfReach');
  });
});

describe('the hero’s class, through its hooks', () => {
  // PRD 5.2: the upper hero on h5, his guards on g5 and h6; an archer on h1
  // shooting north, melees on f6 and f3. Upper OPENS the match (the bid went
  // its way) and consecrates: were lower to end a turn on this position, the
  // hero would be mated (2.6) and upper would never play.
  const NET = 'g5:guard1@upper/move-1 h6:guard2@upper/move-1 h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1';
  const upperToPlay = (crown: string) => {
    const position = `e1:king@lower/move-1/hero h5:hero@upper/move-1/${crown} ${NET}`;
    return play(newMatch(parsePosition(position), RULES, DECKS, UPPER).match, consecrate(UPPER, 'red')).match;
  };

  it('lets the thief swap places with his guard — one activation, the guard keeps his own step', () => {
    const before = upperToPlay('hero:thief');
    const { match, events } = play(before, move(UPPER, 'h5', 'h6'));

    expect(events).toEqual([
      { type: 'swapped', side: 'upper', id: 'hero', with: 'guard2', from: sq('h5'), to: sq('h6') },
      { type: 'activationsSpent', side: 'upper', count: 1, left: 2 },
    ]);
    expect(match.board.unitAt(sq('h6'))?.id).toBe('hero');
    expect(match.board.unitAt(sq('h5'))?.id).toBe('guard2');
    expect(match.sides.upper.movedThisTurn).toEqual(['hero']);
    // the guard was displaced, not moved: he may still walk
    expect(types(play(match, move(UPPER, 'h5', 'h4')).events)).toEqual(['moved', 'activationsSpent']);
  });

  it('never swaps onto a held square, nor with an enemy — and nobody else swaps at all', () => {
    // g5: his guard, but f6 holds it
    expect(refusal(play(upperToPlay('hero:thief'), move(UPPER, 'h5', 'g5')).events)).toBe('squareIsControlled');
    // an enemy next to him: out of reach, as for everyone
    const withEnemy = play(newMatch(parsePosition('e1:king@lower/move-1/hero h5:hero@upper/move-1/hero:thief h6:orc@lower g5:guard1@upper'), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const upperNext = play(play(withEnemy, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    expect(refusal(play(upperNext, move(UPPER, 'h5', 'h6')).events)).toBe('outOfReach');
    // a mage, a hero without a class: a friend's square is out of reach
    expect(refusal(play(upperToPlay('hero:mage'), move(UPPER, 'h5', 'h6')).events)).toBe('outOfReach');
    expect(refusal(play(upperToPlay('hero'), move(UPPER, 'h5', 'h6')).events)).toBe('outOfReach');
  });

  it('only swaps with a friend NEXT to him — a friend further away, or his own square, is out of reach', () => {
    const before = upperToPlay('hero:thief');
    // h7: his guard's square? No — put a friend two squares away instead.
    const far = play(newMatch(parsePosition('e1:king@lower/move-1/hero h5:hero@upper/move-1/hero:thief h7:guard@upper'), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const upperNext = play(play(far, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;

    expect(refusal(play(upperNext, move(UPPER, 'h5', 'h7')).events)).toBe('outOfReach');
    expect(refusal(play(before, move(UPPER, 'h5', 'h5')).events)).toBe('outOfReach');
  });

  it('pays for leaving his own square like anyone else: a marsh costs its two activations', () => {
    // The rule of the dear square applies to the swap, and since 2026-09-26 it
    // is the square LEFT that costs — here the thief's own h5.
    const marsh = play(newMatch(parsePosition('e1:king@lower/move-1/hero h5:hero@upper/move-1/hero:thief h6:guard@upper h5:cost-2'), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const upperNext = play(play(marsh, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const { events } = play(upperNext, move(UPPER, 'h5', 'h6'));

    expect(types(events)).toEqual(['swapped', 'activationsSpent']);
    expect(events[1]).toEqual({ type: 'activationsSpent', side: 'upper', count: 2, left: 1 });
  });

  it('swaps with a friend who has already walked this turn — he is displaced, not moved again', () => {
    const clean = play(newMatch(parsePosition('e1:king@lower/move-1/hero h5:hero@upper/move-1/hero:thief g5:guard@upper/move-1'), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const upperNext = play(play(clean, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const guardMoved = play(upperNext, move(UPPER, 'g5', 'g6')).match; // the guard walks, and stays next to the hero
    expect(guardMoved.sides.upper.movedThisTurn).toEqual(['guard']);

    const { match, events } = play(guardMoved, move(UPPER, 'h5', 'g6'));
    expect(types(events)).toEqual(['swapped', 'activationsSpent']);
    expect(match.sides.upper.movedThisTurn).toEqual(['guard', 'hero']); // the guard's own walk, then the hero's
    expect(refusal(play(match, move(UPPER, 'h5', 'h4')).events)).toBe('alreadyMoved'); // the guard, now on h5, walked already
  });

  it('lets the warrior charge onto a held square — still in check, on purpose', () => {
    const { match, events } = play(upperToPlay('hero:warrior'), move(UPPER, 'h5', 'h4')); // h4: the archer's

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
    expect(match.board.unitAt(sq('h4'))?.id).toBe('hero');
    // but never through a body: his own guard's square stays closed to him
    expect(refusal(play(upperToPlay('hero:warrior'), move(UPPER, 'h5', 'h6')).events)).toBe('outOfReach');
  });

  it('refuses the held square to everyone else', () => {
    for (const crown of ['hero', 'hero:mage', 'hero:hunter', 'hero:thief', 'hero:priest', 'hero:druid']) {
      expect(refusal(play(upperToPlay(crown), move(UPPER, 'h5', 'h4')).events), crown).toBe('squareIsControlled');
    }
  });
});

describe('a unit moves once a turn', () => {
  const board = 'c2:pike@lower/cross:1/move-1 c4:orc@upper';

  it('refuses the second move of the same unit, whatever is left', () => {
    const once = play(ready(board), move(LOWER, 'c2', 'c3'));
    const twice = play(once.match, move(LOWER, 'c3', 'c4'));

    expect(once.match.sides.lower.activations).toBe(2);
    expect(refusal(twice.events)).toBe('alreadyMoved');
    expect(twice.match).toBe(once.match);
  });

  it('lets it strike after walking, walk after striking, and strike twice — only the second walk is out', () => {
    const walked = play(ready(board), move(LOWER, 'c2', 'c3')).match;
    const struck = play(walked, attack(LOWER, 'c3', 'c4'));
    expect(types(struck.events)).toEqual(['killed', 'activationsSpent']);

    const strikeFirst = ready('c2:pike@lower/cross:1/move-1 c3:orc@upper');
    const thenWalk = after(strikeFirst, attack(LOWER, 'c2', 'c3'), move(LOWER, 'c2', 'c3'));
    expect(types(thenWalk.events)).toEqual(['moved', 'activationsSpent']);
    expect(thenWalk.match.sides.lower.movedThisTurn).toEqual(['pike']);

    const twice = after(ready('c2:pike@lower/cross:1 c3:orc@upper b2:goblin@upper'), attack(LOWER, 'c2', 'c3'), attack(LOWER, 'c2', 'b2'));
    expect(types(twice.events)).toEqual(['killed', 'activationsSpent']);
  });

  it('lets a different unit move, and the same one again next turn', () => {
    const walked = play(ready(board), move(LOWER, 'c2', 'c3')).match;
    expect(types(play(walked, move(LOWER, 'e1', 'd1')).events)).toEqual(['moved', 'activationsSpent']);

    const upper = play(play(walked, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const next = play(play(upper, endTurn(UPPER)).match, consecrate(LOWER, 'blue')).match;
    expect(next.sides.lower.movedThisTurn).toEqual([]);
    expect(types(play(next, move(LOWER, 'c3', 'b3')).events)).toEqual(['moved', 'activationsSpent']);
  });
});

describe('striking', () => {
  it('kills the target where it stands, and the striker stays put', () => {
    const before = ready('c3:pike@lower/cross:1 c4:orc@upper');
    const { match, events } = play(before, attack(LOWER, 'c3', 'c4'));

    expect(renderPosition(match.board)).toBe('e1:king@lower/move-1/hero c3:pike@lower/cross:1 e8:queen@upper/move-1/hero');
    expect(events).toEqual([
      { type: 'killed', side: 'upper', id: 'orc', square: sq('c4'), by: 'pike' },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);
    expect(match.sides.lower.activations).toBe(2); // the state, not only the event
    expect(match.sides.lower.movedThisTurn).toEqual([]); // striking is not walking
    expect(match.over).toBeUndefined();
  });

  it('reaches exactly what the unit controls — not the diagonal of a cross, not behind a blocker', () => {
    expect(refusal(play(ready('c3:pike@lower/cross:1 d4:orc@upper'), attack(LOWER, 'c3', 'd4')).events)).toBe(
      'outOfReach',
    );
    // The ray stops on the first body: a2 is struck, a3 is safe behind it.
    const ray = ready('a1:archer@lower/ray:4:n a2:shield@upper a3:orc@upper');
    expect(refusal(play(ray, attack(LOWER, 'a1', 'a3')).events)).toBe('outOfReach');
    expect(types(play(ray, attack(LOWER, 'a1', 'a2')).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('needs an enemy on the square', () => {
    const board = ready('c3:pike@lower/cross:1 c2:friend@lower');

    expect(refusal(play(board, attack(LOWER, 'c3', 'c4')).events)).toBe('nothingToAttack');
    expect(refusal(play(board, attack(LOWER, 'c3', 'c2')).events)).toBe('nothingToAttack');
  });

  /**
   * **A fortress: no blow lands on its holder, and he lands none beside him**
   * (3.9, settled 2026-10-08). Total shelter against total passivity.
   *
   * ⚠️ **Total for whoever keeps quiet there, and that is the whole of story
   * 4.9.** Shooting or casting from the shelter writes `exposed` on the piece
   * until the answering turn is over, and then a shot or a spell reaches it and
   * it is checked on its square — the PRD had to qualify this very sentence.
   * **A blow from an adjoining square never gets in**, exposed or not, which is
   * what the blocks below test. The exposed side of the rule is
   * `match/shelter.test.ts`.
   */
  describe('a fortress', () => {
    const FORTRESS = 'c4:blocks-sight+protects';

    it('refuses every blow against whoever stands in it, even from beside it', () => {
      // `pike` reaches its four neighbours, and c3 touches c4.
      const board = ready(`${FORTRESS} c4:orc@upper/cross:1 c3:pike@lower/cross:1`);

      expect(refusal(play(board, attack(LOWER, 'c3', 'c4')).events)).toBe('targetIsProtected');
    });

    it('refuses the blow of whoever stands in it against anything beside it', () => {
      // The same two pieces, the other way round: it is the sheltered one that
      // strikes now, and it must step out of the walls to fight.
      const board = ready(`${FORTRESS} c4:pike@lower/cross:1 c3:orc@upper/cross:1`);

      expect(refusal(play(board, attack(LOWER, 'c4', 'c3')).events)).toBe('outOfReach');
    });

    it('lets a shooter in it strike beyond the wall, and not at its foot', () => {
      // A ray of 3 north from c4: c5 touches the fortress, c6 does not. c5 is
      // left EMPTY on purpose — a body there would stop the ray on itself, and
      // the test would prove the fortress rule where the ordinary rule applies.
      const board = ready(`${FORTRESS} c4:bow@lower/ray:3:n c6:ogre@upper`);

      expect(types(play(board, attack(LOWER, 'c4', 'c6')).events)).toContain('killed');
    });

    it('refuses the shooter the square at the foot of its wall', () => {
      // The same shooter, the enemy one square away instead of two.
      const board = ready(`${FORTRESS} c4:bow@lower/ray:3:n c5:orc@upper`);

      expect(refusal(play(board, attack(LOWER, 'c4', 'c5')).events)).toBe('outOfReach');
      // And on bare ground the very same blow lands: the wall is the reason.
      const bare = ready('c4:bow@lower/ray:3:n c5:orc@upper');
      expect(types(play(bare, attack(LOWER, 'c4', 'c5')).events)).toContain('killed');
    });

    it('refuses the HERO any blow from inside, and that is a consequence', () => {
      /**
       * A Warrior's reach is his eight neighbours, so from a fortress he
       * strikes nothing at all — not by a clause written for him, but because
       * the one rule takes the squares that touch him away (3.9).
       *
       * ✅ **And the sentence this comment promised holds.** It said: *« the
       * day a class gives him a range, the same sentence will let him shoot
       * over the wall »*. Story 3.13 gave him one, nothing here changed, and
       * the last line below shows a Hunter doing exactly that.
       */
      // The lower hero stands on e1; the fortress is written under him.
      const inside = (more: string): Match => {
        const made = newMatch(parsePosition(`${FIGHTERS} e1:blocks-sight+protects ${more}`), RULES, DECKS);
        return play(made.match, consecrate(LOWER, 'red')).match;
      };

      expect(refusal(play(inside('d1:orc@upper'), attack(LOWER, 'e1', 'd1')).events)).toBe('outOfReach');

      // Off the walls, the very same blow lands.
      const bare = newMatch(parsePosition(`${FIGHTERS} d1:orc@upper`), RULES, DECKS).match;
      expect(types(play(play(bare, consecrate(LOWER, 'red')).match, attack(LOWER, 'e1', 'd1')).events)).toContain('killed');

      // **And a Hunter shoots OVER the wall**: his ray reaches past the squares
      // that touch him, so the fortress takes nothing from him beyond its edge.
      const archer = parsePosition('e1:king@lower/move-1/hero:hunter/ray:4:n e1:blocks-sight+protects e3:orc@upper e8:queen@upper/move-1/hero');
      const shooting = play(newMatch(archer, RULES, DECKS).match, consecrate(LOWER, 'red')).match;
      expect(types(play(shooting, attack(LOWER, 'e1', 'e3')).events)).toContain('killed');
    });

    /**
     * **Hero against hero, the case the 3.9 review found untested.**
     *
     * Only a hero may strike a hero (`heroIsNotATarget`), so this is the only
     * blow that can ever reach one — and a fortress closes it, in both
     * directions. The two heroes of `ready` stand on e1 and e8, so the match
     * is built by hand to put them side by side.
     */
    it('closes the duel of the heroes, in both directions', () => {
      const side = (position: string): Match => {
        const made = newMatch(parsePosition(position), RULES, DECKS, LOWER);
        return play(made.match, consecrate(LOWER, 'red')).match;
      };
      // Both are Warriors: a hero strikes what his class reaches (3.13).
      const SHELTERED = 'd4:blocks-sight+protects d4:king@lower/move-1/hero:warrior d5:queen@upper/move-1/hero:warrior';
      const BARE = 'd4:king@lower/move-1/hero:warrior d5:queen@upper/move-1/hero:warrior';

      // The lower hero is in the fortress: he strikes nothing beside him.
      expect(refusal(play(side(SHELTERED), attack(LOWER, 'd4', 'd5')).events)).toBe('outOfReach');
      // And he is struck by nobody — the upper hero's blow is refused too.
      const theirs = play(play(side(SHELTERED), endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
      expect(refusal(play(theirs, attack(UPPER, 'd5', 'd4')).events)).toBe('targetIsProtected');

      // On bare ground, the very same duel kills — and ends the match.
      const duel = play(side(BARE), attack(LOWER, 'd4', 'd5'));
      expect(types(duel.events)).toContain('killed');
      expect(duel.match.over).toEqual({ winner: LOWER, because: 'heroDied' });
    });

    it('strikes normally from bare ground — the refusal is the fortress, not the piece', () => {
      const board = ready('c4:pike@lower/cross:1 c3:orc@upper/cross:1');

      expect(types(play(board, attack(LOWER, 'c4', 'c3')).events)).toContain('killed');
    });
  });

  it('is refused to a minion aiming at the hero — a minion puts him in check, no more', () => {
    // The pike on e7 has the upper hero on e8 in its cross.
    const { match, events } = play(ready('e7:pike@lower/cross:1'), attack(LOWER, 'e7', 'e8'));

    expect(refusal(events)).toBe('heroIsNotATarget');
    expect(match.over).toBeUndefined();
  });
});

/**
 * **Every hero here is a Warrior** (3.13): a hero strikes what his class
 * reaches, and the Warrior's power — his eight neighbours — is the rule a
 * hero had before this story. A hero with no class strikes nothing at all.
 */
describe('the hero striking', () => {
  const fighting = (more = '', rules = RULES): Match => {
    const made = newMatch(parsePosition(`${FIGHTERS} ${more}`), rules, DECKS);
    return play(made.match, consecrate(LOWER, 'red')).match;
  };

  it('kills what stands next to him — a minion, or the other hero, and then the match is over', () => {
    const minion = play(fighting('d2:orc@upper'), attack(LOWER, 'e1', 'd2'));
    expect(types(minion.events)).toEqual(['killed', 'activationsSpent']);
    expect(minion.match.over).toBeUndefined();

    // The upper hero came down to e2, next to the lower one.
    const position = 'e1:king@lower/move-1/hero:warrior e2:queen@upper/move-1/hero:warrior';
    const duel = play(newMatch(parsePosition(position), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const { match, events } = play(duel, attack(LOWER, 'e1', 'e2'));

    expect(events).toEqual([
      { type: 'killed', side: 'upper', id: 'queen', square: sq('e2'), by: 'king' },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
      { type: 'matchOver', winner: 'lower', because: 'heroDied' },
    ]);
    expect(match.over).toEqual({ winner: 'lower', because: 'heroDied' });
    expect(refusal(play(match, move(LOWER, 'e1', 'd1')).events)).toBe('matchIsOver');
  });

  it('reaches no further than his neighbours', () => {
    expect(refusal(play(fighting('e3:orc@upper'), attack(LOWER, 'e1', 'e3')).events)).toBe('outOfReach');
  });

  it('the Thief poisons instead of killing: his blow holds a line, and nothing falls yet (3.18)', () => {
    const position = 'e1:king@lower/move-1/hero:thief d2:orc@upper e8:queen@upper/move-1/hero';
    const thief = play(newMatch(parsePosition(position), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const { match, events } = play(thief, attack(LOWER, 'e1', 'd2'));

    expect(types(events)).toEqual(['held', 'activationsSpent']);
    expect(renderPosition(match.board)).toContain('d2:orc@upper');
  });

  it('walks up to the other hero and strikes him in the same turn — control is the only shield', () => {
    // Queen on e3, a Warrior: she holds e2, so the king may not step there…
    // except that he is a Warrior too, and a Warrior CHARGES. Two activations,
    // one dead hero.
    const position = 'e1:king@lower/move-1/hero:warrior e3:queen@upper/move-1/hero:warrior';
    const start = play(newMatch(parsePosition(position), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const { match } = after(start, move(LOWER, 'e1', 'e2'), attack(LOWER, 'e2', 'e3'));

    expect(match.over).toEqual({ winner: 'lower', because: 'heroDied' });
  });
});

describe('armour', () => {
  it('takes the blow: one token off, the unit still there, the next blow kills', () => {
    const first = play(ready('c3:pike@lower/cross:1 c4:ogre@upper/armor-1'), attack(LOWER, 'c3', 'c4'));

    expect(first.events).toEqual([
      { type: 'armorLost', side: 'upper', id: 'ogre', square: sq('c4'), left: 0, by: 'pike' },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);
    expect(renderPosition(first.match.board)).toContain('c4:ogre@upper'); // and no armour written any more
    expect(renderPosition(first.match.board)).not.toContain('armor');
    expect(first.match.sides.lower.activations).toBe(2); // the blow cost the same as a kill

    const second = play(first.match, attack(LOWER, 'c3', 'c4'));
    expect(types(second.events)).toEqual(['killed', 'activationsSpent']);
  });

  it('counts down from two', () => {
    const { match, events } = play(ready('c3:pike@lower/cross:1 c4:ogre@upper/armor-2'), attack(LOWER, 'c3', 'c4'));

    expect(events[0]).toEqual({ type: 'armorLost', side: 'upper', id: 'ogre', square: sq('c4'), left: 1, by: 'pike' });
    expect(renderPosition(match.board)).toContain('c4:ogre@upper/armor-1');
  });

  it('protects a hero from the other hero too', () => {
    // Both Warriors: a hero strikes what his class reaches (3.13).
    const position = 'e1:king@lower/move-1/hero:warrior e2:queen@upper/move-1/armor-1/hero:warrior';
    const duel = play(newMatch(parsePosition(position), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
    const { match, events } = play(duel, attack(LOWER, 'e1', 'e2'));

    expect(types(events)).toEqual(['armorLost', 'activationsSpent']);
    expect(match.over).toBeUndefined();
  });
});

/**
 * **What a blow takes** (4.6) — one token, unless the card printed otherwise.
 * The user's word is *dégâts*, and he settled it twice; the Tree takes three.
 *
 * ⚠️ **This is the only thing that holds `damage`.** The key was written, the
 * notation read it, the validator judged it and the card showed it — and
 * breaking `unit.damage ?? ONE_TOKEN` in `blowTakes` made **nothing** go red
 * until these tests existed. Measured before writing them, which is the point.
 */
describe('the damage of a blow', () => {
  /** A Tree against a body with that much armour: what the first blow does. */
  const struck = (armour: number) =>
    play(ready(`c3:tree@lower/cross:1/damage-3 c4:ogre@upper/armor-${armour}`), attack(LOWER, 'c3', 'c4'));

  it('takes what the card prints: three tokens off a piece carrying five', () => {
    const { match, events } = struck(5);

    expect(events[0]).toEqual({ type: 'armorLost', side: 'upper', id: 'ogre', square: sq('c4'), left: 2, by: 'tree' });
    expect(renderPosition(match.board)).toContain('c4:ogre@upper/armor-2');
  });

  it('leaves it standing at zero when it takes exactly what it carries', () => {
    // **The rule does not change** (PRD 6.1), and the user said so on
    // 2026-12-08: *« 3 - 3 = 0 armure il manque bien un coup pour tuer la
    // créature on reste à là dessus »*. A Tree strips a three-token body and
    // does not kill it; a second blow does.
    const first = struck(3);

    expect(types(first.events)).toEqual(['armorLost', 'activationsSpent']);
    expect(renderPosition(first.match.board)).toContain('c4:ogre@upper');
    expect(renderPosition(first.match.board)).not.toContain('armor');

    expect(types(play(first.match, attack(LOWER, 'c3', 'c4')).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('kills outright what carries less than it takes', () => {
    expect(types(struck(2).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('is one when the card prints none — what every blow has always taken', () => {
    // ⚠️ **The control case.** Without it, `blowTakes` could read nothing at
    // all and the three tests above would still pass on a hard-coded three.
    const { match, events } = play(ready('c3:pike@lower/cross:1 c4:ogre@upper/armor-3'), attack(LOWER, 'c3', 'c4'));

    expect(events[0]).toEqual({ type: 'armorLost', side: 'upper', id: 'ogre', square: sq('c4'), left: 2, by: 'pike' });
    expect(renderPosition(match.board)).toContain('c4:ogre@upper/armor-2');
  });

  it('adds the blessing of a Priest: a blessed Tree takes four, and an unblessed one three', () => {
    // The two numbers add up, and nothing had to be written for that (3.18).
    // ⚠️ **With its control case**, the same Tree out of the Priest's reach:
    // without it the test would pass on a Tree that takes four by itself.
    const beside = (tree: string) => {
      const position = `e1:bishop@lower/move-1/hero:priest ${tree} e3:ogre@upper/armor-5 e8:queen@upper/move-1/hero`;
      const fresh = newMatch(parsePosition(position), RULES, DECKS);
      return play(play(fresh.match, consecrate(LOWER, 'red')).match, attack(LOWER, 'e2', 'e3'));
    };

    // Next to its own Priest: three of its own, one of the blessing.
    expect(renderPosition(beside('e2:tree@lower/cross:1/damage-3').match.board)).toContain('e3:ogre@upper/armor-1');
  });

  it('is not blessed by a Priest it does not stand beside', () => {
    // The control case of the one above: the Priest is four squares away, so
    // the blessing gives nothing and the Tree takes its own three.
    const position = 'a1:bishop@lower/move-1/hero:priest e2:tree@lower/cross:1/damage-3 e3:ogre@upper/armor-5 e8:queen@upper/move-1/hero';
    const fresh = newMatch(parsePosition(position), RULES, DECKS);
    const { match } = play(play(fresh.match, consecrate(LOWER, 'red')).match, attack(LOWER, 'e2', 'e3'));

    expect(renderPosition(match.board)).toContain('e3:ogre@upper/armor-2');
  });
});

describe('the activations', () => {
  it('run out: one action more than the rules give is refused, and costs nothing', () => {
    const board = 'a2:a@lower/move-1 b2:b@lower/move-1 c2:c@lower/move-1 d2:d@lower/move-1';
    const three = after(ready(board), move(LOWER, 'a2', 'a3'), move(LOWER, 'b2', 'b3'), move(LOWER, 'c2', 'c3'));
    expect(three.match.sides.lower.activations).toBe(0);

    const fourth = play(three.match, move(LOWER, 'd2', 'd3'));
    expect(refusal(fourth.events)).toBe('notEnoughActivations');
    expect(fourth.match).toBe(three.match);

    // Striking is no cheaper.
    const struck = play(after(ready(`${board} e2:orc@upper`), move(LOWER, 'a2', 'a3'), move(LOWER, 'b2', 'b3'), move(LOWER, 'c2', 'c3')).match, attack(LOWER, 'e1', 'e2'));
    expect(refusal(struck.events)).toBe('notEnoughActivations');
  });

  it('come back in full at the next turn of that camp', () => {
    const spent = after(ready('a2:a@lower/move-1'), move(LOWER, 'a2', 'a3'), move(LOWER, 'e1', 'd1')).match;
    expect(spent.sides.lower.activations).toBe(1);

    const upper = play(play(spent, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const next = play(play(upper, endTurn(UPPER)).match, consecrate(LOWER, 'blue')).match;
    expect(next.sides.lower.activations).toBe(3);
  });
});

describe('what is refused before anything is looked at', () => {
  it('needs a unit of one’s own on the square, for both actions', () => {
    const board = ready('c3:pike@lower/cross:1 c5:orc@upper');

    for (const action of [move(LOWER, 'c4', 'c5'), move(LOWER, 'c5', 'c6'), attack(LOWER, 'c4', 'c5'), attack(LOWER, 'c5', 'c3')]) {
      expect(refusal(play(board, action).events), JSON.stringify(action)).toBe('notYourUnit');
    }
  });

  it('waits for the colour, like everything but resigning', () => {
    const owed = newMatch(parsePosition(`${HEROES} c2:pike@lower/move-1`), RULES, DECKS).match;

    expect(refusal(play(owed, move(LOWER, 'c2', 'c3')).events)).toBe('awaitingConsecration');
    expect(refusal(play(owed, attack(LOWER, 'c2', 'c3')).events)).toBe('awaitingConsecration');
  });

  it('answers the camp before the phase, for both — the colour owed is the business of the camp that owes it', () => {
    const owed = newMatch(parsePosition(`${HEROES} c2:pike@lower/move-1 e7:orc@upper`), RULES, DECKS).match;

    expect(refusal(play(owed, move(UPPER, 'e8', 'd8')).events)).toBe('notYourTurn');
    expect(refusal(play(owed, attack(UPPER, 'e8', 'e7')).events)).toBe('notYourTurn');
  });

  it('answers whether the square can be reached before what it costs', () => {
    // A marsh two steps away, one activation left: out of reach — not unpaid.
    const one = ready('c2:pike@lower/move-1 c4:cost-2', { ...RULES, activationsPerTurn: 1 });
    expect(refusal(play(one, move(LOWER, 'c2', 'c4')).events)).toBe('outOfReach');
    // A controlled marsh next to the hero, one activation left: controlled — not unpaid.
    const hero = ready('e2:cost-2 e5:archer@upper/ray:4:s', { ...RULES, activationsPerTurn: 1 });
    expect(refusal(play(hero, move(LOWER, 'e1', 'e2')).events)).toBe('squareIsControlled');
  });

  /**
   * ⚠️ **The order changed with story 3.17**, for the same reason as the move
   * below: the Warrior's charge brings his blow along, so that blow costs
   * nothing — and knowing whether a blow is free means knowing whose it is.
   */
  it('answers, for a strike: the unit, then activations, then the target, then reach, then who may be struck', () => {
    const board = 'a2:a@lower/move-1 b2:b@lower/move-1 c2:c@lower/move-1 d2:pike@lower/cross:1 d3:orc@upper';
    const dry = after(ready(board), move(LOWER, 'a2', 'a3'), move(LOWER, 'b2', 'b3'), move(LOWER, 'c2', 'c3')).match;

    // nothing left AND no unit of mine there: the unit
    expect(refusal(play(dry, attack(LOWER, 'h1', 'd3')).events)).toBe('notYourUnit');
    // my own unit, nothing left AND nothing to attack: the activations
    expect(refusal(play(dry, attack(LOWER, 'd2', 'd4')).events)).toBe('notEnoughActivations');
    // no unit of mine AND nothing to attack: the unit
    expect(refusal(play(ready(board), attack(LOWER, 'h1', 'h2')).events)).toBe('notYourUnit');
    // nothing to attack AND out of reach: the target
    expect(refusal(play(ready(board), attack(LOWER, 'd2', 'h8')).events)).toBe('nothingToAttack');
    // the hero out of reach: out of reach — the reach first, as for a move onto
    // a controlled square far away; the standing rule only when the blow could land
    expect(refusal(play(ready(board), attack(LOWER, 'd2', 'e8')).events)).toBe('outOfReach');
    expect(refusal(play(ready('e7:pike@lower/cross:1'), attack(LOWER, 'e7', 'e8')).events)).toBe('heroIsNotATarget');
  });

  /**
   * ⚠️ **The order changed with story 3.17**: it used to be camp, activations,
   * unit, …, and the activations now come **after** the unit is known.
   *
   * The reason is the Hunter: his second step costs nothing, so refusing him
   * for an empty counter would take his trait away exactly when it is meant to
   * serve — and knowing whether a step is free means knowing whose it is. The
   * new order reads better besides: one cannot be short of activations on a
   * square where one has no unit at all.
   */
  it('answers in a fixed order: camp, unit, activations, already moved, then the square', () => {
    const board = 'a2:a@lower/move-1 b2:b@lower/move-1 c2:c@lower/move-1';
    const dry = after(ready(board), move(LOWER, 'a2', 'a3'), move(LOWER, 'b2', 'b3'), move(LOWER, 'c2', 'c3')).match;

    // wrong camp AND nothing left: the camp
    expect(refusal(play(dry, move(UPPER, 'e8', 'e7')).events)).toBe('notYourTurn');
    // no unit of his there AND nothing left: the unit
    expect(refusal(play(dry, move(LOWER, 'h8', 'h7')).events)).toBe('notYourUnit');
    // his own unit, which has NOT moved, and nothing left: the activations
    expect(refusal(play(dry, move(LOWER, 'e1', 'e2')).events)).toBe('notEnoughActivations');
    // already moved AND out of reach: already moved
    const once = play(ready(board), move(LOWER, 'a2', 'a3')).match;
    expect(refusal(play(once, move(LOWER, 'a3', 'a8')).events)).toBe('alreadyMoved');
  });
});

describe('the Rider, through the door (3.3)', () => {
  it('walks three squares in a line, over a body, for one activation', () => {
    const before = ready('d2:rider@lower/move-3/line d3:pike@lower/cross:1/move-1');
    const { match, events } = play(before, move(LOWER, 'd2', 'd5'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
    expect(match.board.unitAt(sq('d5'))?.id).toBe('rider');
    expect(match.board.unitAt(sq('d3'))?.id).toBe('pike'); // it flew over, it did not push
    expect(match.sides.lower.activations).toBe(2);
  });

  it('is refused off its lines, whatever its speed would allow on foot', () => {
    const before = ready('d2:rider@lower/move-3/line');

    expect(refusal(play(before, move(LOWER, 'd2', 'e4')).events)).toBe('outOfReach');
    expect(refusal(play(before, move(LOWER, 'd2', 'd6')).events)).toBe('outOfReach');
  });

  it('pays the price of the square it leaves, like everybody', () => {
    // A marsh under it: leaving costs two, and a turn here buys three.
    const before = ready('d2:cost-2 d2:rider@lower/move-3/line');
    const { match, events } = play(before, move(LOWER, 'd2', 'd5'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
    expect(match.sides.lower.activations).toBe(2); // ceil(2 / 3) = 1 activation
  });
});

describe('the Escort (3.3)', () => {
  /** The hero of `HEROES` stands on e1; an Escort on either side of him. */
  const BOARD = 'd1:escort@lower/star:1/move-1/follows f1:escort-2@lower/star:1/move-1/follows';
  const walking = (more = '') => ready(`${BOARD} ${more}`.trim());
  const bring = (by: string, from: string, to: string, ...follows: [string, string][]): Action =>
    ({ type: 'move', by, from: sq(from), to: sq(to), bring: follows.map(([a, b]) => ({ from: sq(a), to: sq(b) })) } as Action);

  it('follows the hero where the player puts it, and costs nothing', () => {
    const { match, events } = play(walking(), bring(LOWER, 'e1', 'e2', ['d1', 'd2']));

    expect(types(events)).toEqual(['moved', 'followed', 'activationsSpent']);
    expect(match.board.unitAt(sq('e2'))?.hero).toBe(true);
    expect(match.board.unitAt(sq('d2'))?.id).toBe('escort');
    // One activation for the hero's step, and not one more for the Escort.
    expect(match.sides.lower.activations).toBe(2);
  });

  it('stays where it is when the player says nothing', () => {
    const { match, events } = play(walking(), move(LOWER, 'e1', 'e2'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
    expect(match.board.unitAt(sq('d1'))?.id).toBe('escort');
  });

  it('brings both Escorts in the same step, each on its own square', () => {
    const { match, events } = play(walking(), bring(LOWER, 'e1', 'e2', ['d1', 'd2'], ['f1', 'f2']));

    expect(types(events)).toEqual(['moved', 'followed', 'followed', 'activationsSpent']);
    expect(match.board.unitAt(sq('d2'))?.id).toBe('escort');
    expect(match.board.unitAt(sq('f2'))?.id).toBe('escort-2');
    expect(match.sides.lower.activations).toBe(2);
  });

  it('walks once and no more: it has had its step', () => {
    const walked = play(walking(), bring(LOWER, 'e1', 'e2', ['d1', 'd2'])).match;

    expect(refusal(play(walked, move(LOWER, 'd2', 'd3')).events)).toBe('alreadyMoved');
  });

  it('may be put on a square the enemy holds — it is a minion, and it will die there', () => {
    // The orc on c3 holds d2. A hero could not end there; an Escort may.
    const { match, events } = play(walking('c3:orc@upper/star:1'), bring(LOWER, 'e1', 'e2', ['d1', 'd2']));

    expect(types(events)).toEqual(['moved', 'followed', 'activationsSpent']);
    expect(match.board.unitAt(sq('d2'))?.id).toBe('escort');
  });

  it('refuses the whole step when one Escort cannot go where it was put', () => {
    const cases: [string, string][] = [
      ['d2:pike@lower/move-1', 'd2'], // somebody is already there
      ['d2:blocks-all', 'd2'], //        the ground bars it
      ['', 'c1'], //                     not next to where the hero arrives
    ];

    for (const [position, to] of cases) {
      const { match, events } = play(walking(position), bring(LOWER, 'e1', 'e2', ['d1', to]));

      expect(refusal(events)).toBe('cannotFollow');
      expect(match.board.unitAt(sq('e1'))?.hero).toBe(true); // the hero did not move either
    }
  });

  it('refuses one that was not beside the hero, and one that is no Escort', () => {
    const far = walking('a4:escort-3@lower/star:1/move-1/follows f2:pike@lower/move-1');

    expect(refusal(play(far, bring(LOWER, 'e1', 'e2', ['a4', 'd2'])).events)).toBe('cannotFollow');
    expect(refusal(play(far, bring(LOWER, 'e1', 'e2', ['f2', 'd2'])).events)).toBe('cannotFollow');
  });

  it('refuses an Escort of the other camp', () => {
    // Their Escort stands right beside our hero, on d2, and holds nothing.
    const theirs = ready('d2:escort-9@upper/follows');

    expect(refusal(play(theirs, bring(LOWER, 'e1', 'e2', ['d2', 'd3'])).events)).toBe('cannotFollow');
  });

  it('does not walk twice, whichever step comes first', () => {
    // It walked on its own — one square, like the hero, for the action of the
    // turn — and then the hero tries to bring it: refused, the whole step
    // (review 3.3, finding 1). The other order was already refused.
    const walked = play(walking(), move(LOWER, 'd1', 'd2')).match;
    expect(walked.board.unitAt(sq('d2'))?.id).toBe('escort');

    expect(refusal(play(walked, bring(LOWER, 'e1', 'e2', ['d2', 'd3'])).events)).toBe('cannotFollow');
  });

  it('does not follow the Thief when he trades places — that is not a step', () => {
    // The Thief's own step goes through this very action, and an Escort stays put
    // (`Docs/cartes-communes.md`): the same is true of a teleport, which is a
    // card and never comes through `move` at all.
    const swapping = newMatch(
      parsePosition('e1:thief@lower/move-1/hero:thief d1:friend@lower/move-1 d2:escort@lower/follows e8:queen@upper/move-1/hero'),
      RULES,
      DECKS,
    );
    const ready2 = play(swapping.match, consecrate(LOWER, 'red')).match;

    const traded = play(ready2, { type: 'move', by: LOWER, from: sq('e1'), to: sq('d1'), bring: [{ from: sq('d2'), to: sq('c1') }] } as Action);
    expect(refusal(traded.events)).toBe('cannotFollow');

    // Without the Escort, the trade itself goes through as before.
    const alone = play(ready2, move(LOWER, 'e1', 'd1'));
    expect(types(alone.events)).toEqual(['swapped', 'activationsSpent']);
  });

  it('is refused, never thrown, when the same Escort is named twice', () => {
    const twice: Action = {
      type: 'move',
      by: LOWER,
      from: sq('e1'),
      to: sq('e2'),
      bring: [
        { from: sq('d1'), to: sq('d2') },
        { from: sq('d1'), to: sq('e3') },
      ],
    } as Action;

    expect(() => play(walking(), twice)).not.toThrow();
    expect(refusal(play(walking(), twice).events)).toBe('cannotFollow');
  });

  it('does not follow the turn it was summoned, nor frozen, nor rooted', () => {
    // Inert means it neither walks nor strikes (PRD 7.1), and following is
    // walking. The same is true of the Frost Chains (review 3.3, findings 5, 6)
    // — and of a root, which takes the step and nothing else (3.13).
    const one = walking();
    const inert = { ...one, sides: { ...one.sides, lower: { ...one.sides.lower, inert: ['escort'] } } };
    expect(refusal(play(inert, bring(LOWER, 'e1', 'e2', ['d1', 'd2'])).events)).toBe('cannotFollow');

    for (const does of ['cannotAct', 'cannotWalk'] as const) {
      const held = { ...one, modifiers: [{ change: { does }, on: { unit: 'escort' }, until: 9 }] } as typeof one;
      expect(refusal(play(held, bring(LOWER, 'e1', 'e2', ['d1', 'd2'])).events), does).toBe('cannotFollow');
    }
  });

  it('follows again when a step was offered to it — once, and once only', () => {
    // An Escort that walked and was then given an activation (the Herald, 3.1)
    // may follow: what the card gives is a second step. **State built by hand**,
    // because the Herald is a card and this file plays no card.
    const one = walking();
    const offered = {
      ...one,
      sides: { ...one.sides, lower: { ...one.sides.lower, movedThisTurn: ['escort'], mayWalkAgain: ['escort'] } },
    };

    const followed = play(offered, bring(LOWER, 'e1', 'e2', ['d1', 'd2']));
    expect(types(followed.events)).toEqual(['moved', 'followed', 'activationsSpent']);
    // The step offered is spent, so it cannot be used a second time.
    expect(followed.match.sides.lower.mayWalkAgain).toEqual([]);
    expect(followed.match.sides.lower.movedThisTurn).toEqual(['escort', 'king', 'escort']);
  });

  it('is left behind by a teleport: a card is not a step', () => {
    // The Clignotement moves the hero without `move`, so no Escort can be named
    // and none follows — the rule of `Docs/cartes-communes.md`, held by the shape
    // of the action itself (review 3.3, finding 4).
    const blink: readonly Card[] = [
      {
        id: 'blink',
        cost: { generic: 1 },
        spell: { choices: [{ what: 'square', range: 3, must: ['empty'] }], effects: [{ does: 'teleport', who: 'hero', to: 0 }] },
      },
    ];
    const start: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['l1'], hand: ['blink'], crystals: { available: [], spent: [] } },
      upper: { deck: ['u1'] },
    };
    const made = newMatch(parsePosition('e1:king@lower/move-1/hero d1:escort@lower/follows e8:queen@upper/move-1/hero'), RULES, start, LOWER, blink);
    const held = play(made.match, consecrate(LOWER, 'red')).match;

    const gone = play(held, { type: 'playCard', by: LOWER, card: 'blink', choices: [sq('e3')], pay: ['red'] } as Action);

    expect(types(gone.events)).toEqual(['cardPlayed', 'crystalsSpent', 'teleported']);
    expect(gone.match.board.unitAt(sq('e3'))?.hero).toBe(true);
    expect(gone.match.board.unitAt(sq('d1'))?.id).toBe('escort'); // it stayed
  });

  it('strikes after it has followed — walking is not striking', () => {
    const followed = play(walking('c3:orc@upper'), bring(LOWER, 'e1', 'e2', ['d1', 'd2'])).match;

    expect(types(play(followed, attack(LOWER, 'd2', 'c3')).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('follows a hero, and nobody else', () => {
    const led = walking('c2:pike@lower/move-1 c1:escort-4@lower/star:1/move-1/follows');

    expect(refusal(play(led, bring(LOWER, 'c2', 'c3', ['c1', 'c2'])).events)).toBe('cannotFollow');
  });
});

describe('an Escort brought along, and its own hero\'s escape squares (3.3)', () => {
  it('closes one of them — the bunker is the cage', () => {
    /**
     * The hero of `HEROES` walks from `e1` to `e2`, his Escort standing on `d2`.
     * Brought onto `d3`, it stands on a square he could have fled to: the mate is
     * read on the squares around him, so his own guard shuts one of them.
     */
    // Its own hero, in the middle of the board: `c3` is beside him and `c6` is
    // beside where he lands, so the Escort really shuts one square more.
    const middle = (): Match => {
      const made = newMatch(
        parsePosition('d4:king@lower/move-1/hero c3:escort@lower/follows e8:queen@upper/move-1/hero'),
        RULES,
        DECKS,
      );
      return play(made.match, consecrate(LOWER, 'red')).match;
    };
    const bring = (...follows: [string, string][]): Action =>
      ({ type: 'move', by: LOWER, from: sq('d4'), to: sq('d5'), bring: follows.map(([a, b]) => ({ from: sq(a), to: sq(b) })) } as Action);
    const escapes = (one: Match) => {
      const hero = one.board.heroOf(LOWER);
      return hero === undefined ? [] : escapesOf(hero, one.board).squares().map(squareName).sort();
    };

    const alone = play(middle(), bring()).match;
    expect(escapes(alone)).toEqual(['c4', 'c5', 'c6', 'd4', 'd6', 'e4', 'e5', 'e6']);

    const closed = play(middle(), bring(['c3', 'c6'])).match;
    expect(escapes(closed)).toEqual(['c4', 'c5', 'd4', 'd6', 'e4', 'e5', 'e6']);
  });
});

describe('a hero whose card prints `line` (3.3)', () => {
  it('walks one square all the same: the word is not read on a hero', () => {
    // A hero's path is his escape squares, never `reachableFrom` (PRD 6). No card
    // gives a hero that word today; the day one does, this test says what happens.
    const marching = newMatch(
      parsePosition('e1:king@lower/move-1/line/hero e8:queen@upper/move-1/hero'),
      RULES,
      DECKS,
    );
    const one = play(marching.match, consecrate(LOWER, 'red')).match;

    expect(types(play(one, move(LOWER, 'e1', 'e2')).events)).toEqual(['moved', 'activationsSpent']);
    expect(refusal(play(one, move(LOWER, 'e1', 'e4')).events)).toBe('outOfReach');
  });
});

describe('an Escort steps aside for her hero (3.4)', () => {
  /**
   * The hero of the lower camp in the corner on `h8`, his Escort on `h7`. The
   * upper archer on `a8` shoots east along the eighth rank: `h8` is in check and
   * `g8` is held by that very ray. A pike on `f6` holds `g7`.
   *
   * So his only way out is his Escort's square — and she will take the ray there.
   */
  const CORNER = [
    'h8:king@lower/move-1/hero',
    'h7:escort@lower/star:1/move-1/follows/lets-hero-through',
    'a8:archer@upper/ray:7:e',
    'f6:pike@upper/star:1',
    'a1:queen@upper/move-1/hero',
  ].join(' ');
  /** That position, with the camp named to play and its colour chosen. */
  const corner = (position = CORNER, toPlay: 'lower' | 'upper' = LOWER): Match => {
    const made = newMatch(parsePosition(position), RULES, DECKS, toPlay);
    return play(made.match, consecrate(toPlay, 'red')).match;
  };
  const escapes = (one: Match) => {
    const hero = one.board.heroOf(LOWER);
    return hero === undefined ? [] : escapesOf(hero, one.board).squares().map(squareName).sort();
  };

  it('is the difference between mate and no mate', () => {
    // The mate is read at the end of the ATTACKER's turn (ADR-11), so it is the
    // upper camp that hands over here.
    const withHer = corner(CORNER, UPPER);
    expect(escapes(withHer)).toEqual(['h7']);
    expect(play(withHer, endTurn(UPPER)).match.over).toBeUndefined();

    // The same position with the word taken off her card — one word of difference,
    // nothing else — and it is mate: her body closes `h7` like any other.
    const plain = corner(CORNER.replace('/follows/lets-hero-through', '/follows'), UPPER);
    expect(escapes(plain)).toEqual([]);
    expect(play(plain, endTurn(UPPER)).match.over).toEqual({ winner: UPPER, because: 'checkmate' });

    // And with her on a square the enemy holds too, it is mate again: the general
    // rule wins — a hero never ends on a held square.
    const held = corner(CORNER.replace('f6:pike@upper/star:1', 'g6:pike@upper/star:1'), UPPER);
    expect(escapes(held)).toEqual([]);
    expect(play(held, endTurn(UPPER)).match.over).toEqual({ winner: UPPER, because: 'checkmate' });
  });

  it('trades places with him, and takes the blow in his stead', () => {
    const { match, events } = play(corner(), move(LOWER, 'h8', 'h7'));

    expect(types(events)).toEqual(['swapped', 'activationsSpent']);
    expect(match.board.unitAt(sq('h7'))?.hero).toBe(true);
    expect(match.board.unitAt(sq('h8'))?.id).toBe('escort');

    // And the blow is really fired: the archer that was aiming at the hero kills
    // her on `h8`, and the hero lives. That is what the trade buys.
    const theirTurn = play(play(match, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const fired = play(theirTurn, attack(UPPER, 'a8', 'h8'));

    expect(types(fired.events)).toEqual(['killed', 'activationsSpent']);
    expect(fired.match.board.unitAt(sq('h8'))).toBeUndefined();
    expect(fired.match.board.unitAt(sq('h7'))?.hero).toBe(true);
    expect(fired.match.over).toBeUndefined();
  });

  it('keeps her own step: she was displaced, not activated', () => {
    const traded = play(corner(), move(LOWER, 'h8', 'h7')).match;

    expect(traded.sides.lower.movedThisTurn).toEqual(['king']);
    expect(types(play(traded, move(LOWER, 'h8', 'g8')).events)).toContain('moved');
  });

  it('steps aside even when she is inert or frozen: nobody asks her to act', () => {
    const one = corner();
    const inert = { ...one, sides: { ...one.sides, lower: { ...one.sides.lower, inert: ['escort'] } } };
    expect(types(play(inert, move(LOWER, 'h8', 'h7')).events)).toEqual(['swapped', 'activationsSpent']);

    const chained = { ...one, modifiers: [{ change: { does: 'cannotAct' as const }, on: { unit: 'escort' }, until: 9 }] } as typeof one;
    expect(types(play(chained, move(LOWER, 'h8', 'h7')).events)).toEqual(['swapped', 'activationsSpent']);
  });

  it('does not open her square while nothing threatens him', () => {
    // The same position without the archer: he is not in check, so her body
    // closes her square like any other — which is what keeps the card two-edged.
    const quiet = corner(CORNER.replace('a8:archer@upper/ray:7:e', 'a8:archer@upper/ray:7:w'));
    expect(escapes(quiet)).not.toContain('h7');
    expect(refusal(play(quiet, move(LOWER, 'h8', 'h7')).events)).toBe('outOfReach');
  });

  it('does nothing for a guard that does not print the word', () => {
    const plain = corner(CORNER.replace('/follows/lets-hero-through', '/follows'));

    expect(escapes(plain)).toEqual([]);
    expect(refusal(play(plain, move(LOWER, 'h8', 'h7')).events)).toBe('outOfReach');
  });

  it('does not save a hero who cannot pay his way out of his square', () => {
    /**
     * A marsh under him: leaving `h8` costs two activations, and a turn buys one.
     * So the way out his Escort opens is a way he cannot afford — and the mate
     * stands (2.9). Read at the end of the UPPER camp's turn, which is where the
     * mate is read (ADR-11); at the end of his own turn it would be the sanction,
     * and the marsh would prove nothing (review 3.4, finding 1).
     */
    const bogged = corner(`h8:cost-2 ${CORNER}`, UPPER);
    expect(escapes(bogged)).toEqual(['h7']);

    const tight = withRules(bogged, { ...RULES, activationsPerTurn: 1 });
    expect(play(tight, endTurn(UPPER)).match.over).toEqual({ winner: UPPER, because: 'checkmate' });

    // And the marsh is what does it: on bare ground, the very same position with
    // the very same one activation a turn is **not** mate.
    const dry = withRules(corner(CORNER, UPPER), { ...RULES, activationsPerTurn: 1 });
    expect(play(dry, endTurn(UPPER)).match.over).toBeUndefined();
  });

  it('opens her square for HER camp only — an enemy Escort opens nothing', () => {
    // Her own word, read on an enemy piece, would open the hero's way out and
    // unmake a mate that is one (review 3.4, finding 2).
    const theirs = corner(CORNER.replace('h7:escort@lower', 'h7:escort@upper'), UPPER);

    expect(escapes(theirs)).toEqual([]);
    expect(play(theirs, endTurn(UPPER)).match.over).toEqual({ winner: UPPER, because: 'checkmate' });
    const mine = corner(CORNER.replace('h7:escort@lower', 'h7:escort@upper'));
    expect(refusal(play(mine, move(LOWER, 'h8', 'h7')).events)).toBe('outOfReach');
  });

  it('opens nothing from across the board: she has to be beside him', () => {
    // An Escort of his own camp, far away on `a4`. Without the neighbour test, her
    // square would count as a way out and no hero would ever be mate again
    // (review 3.4, finding 3).
    // A plain guard stands on `h7` in her place, so the square is shut.
    const far = corner(
      CORNER.replace(
        'h7:escort@lower/star:1/move-1/follows/lets-hero-through',
        'h7:guard@lower/star:1/move-1 a4:escort@lower/star:1/move-1/follows/lets-hero-through',
      ),
      UPPER,
    );

    expect(escapes(far)).toEqual([]);
    expect(play(far, endTurn(UPPER)).match.over).toEqual({ winner: UPPER, because: 'checkmate' });
  });

  it('is told apart from a square out of reach: hers, but held, is `squareIsControlled`', () => {
    // The name of the refusal is what a screen shows the player (finding 11).
    const held = corner(CORNER.replace('f6:pike@upper/star:1', 'g6:pike@upper/star:1'));

    expect(refusal(play(held, move(LOWER, 'h8', 'h7')).events)).toBe('squareIsControlled');
  });

  it('does not save a hero who is frozen: stepping aside is a step', () => {
    // The Frost Chains (3.2) stop a unit walking, and taking his Escort's square
    // is walking. So he is mate, Escort or not — what the card of the Escort says
    // out loud since the review of this story.
    const chained = corner(CORNER, UPPER);
    const frozen = {
      ...chained,
      modifiers: [{ change: { does: 'cannotAct' as const }, on: { unit: 'king' }, until: 9 }],
    } as typeof chained;

    expect(escapes(frozen)).toEqual(['h7']); // geometry still says she is a way out
    expect(play(frozen, endTurn(UPPER)).match.over).toEqual({ winner: UPPER, because: 'checkmate' });
  });

  it('is enough for the hero not to be cornered', () => {
    // Not in check — the archer looks the other way — and every square around him
    // is closed but hers. `cornered` must not be said: the blow that would mate
    // him is exactly what opens her square (3.4).
    // The upper pike on `f7` holds `g8` and `g7` — and not `h8`, which is not one
    // of its neighbours. So nothing threatens the hero, and his only free square
    // is his Escort's.
    const boxed = [
      'h8:king@lower/move-1/hero',
      'h7:escort@lower/star:1/move-1/follows/lets-hero-through',
      'f7:pike@upper/star:1',
      'a1:queen@upper/move-1/hero',
    ].join(' ');
    const one = corner(boxed);
    const hero = one.board.heroOf(LOWER)!;
    expect(isInCheck(hero, one.board)).toBe(false);
    expect(isCornered(hero, one.board)).toBe(false);

    // The same, with a body of her own camp that does not step aside: cornered.
    const shut = corner(boxed.replace('/follows/lets-hero-through', ''));
    expect(isCornered(shut.board.heroOf(LOWER)!, shut.board)).toBe(true);
  });
});

describe('turning a shooter (3.6)', () => {
  /**
   * A shooter holds four squares on ONE of the eight lines that leave its
   * square, so which line it is is the whole of its usefulness — and the PRD
   * §12 names it the first lever of the game's pace. Before 3.6 there was no
   * way to say it: an archer put down at setup facing north faced north until
   * the match ended.
   */
  const face = (by: string, from: string, facing: string): Action =>
    ({ type: 'face', by, from: sq(from), facing } as Action);

  it('changes the squares it holds, and costs an activation like a step', () => {
    const match = ready('c2:archer@lower/ray:4:n');
    const before = match.board.unitAt(sq('c2'));
    expect(before?.coverage).toEqual({ shape: 'ray', range: 4, facing: 'n' });

    const turned = play(match, face(LOWER, 'c2', 'e'));
    expect(types(turned.events)).toEqual(['faced', 'activationsSpent']);
    expect(turned.events[0]).toEqual({ type: 'faced', side: LOWER, id: 'archer', facing: 'e' });
    expect(turned.match.board.unitAt(sq('c2'))?.coverage).toEqual({ shape: 'ray', range: 4, facing: 'e' });
    expect(turned.match.sides.lower.activations).toBe(match.sides.lower.activations - 1);
  });

  it('does not count as having walked: the unit may still walk this turn', () => {
    // Only the activation counter separates turning from walking. A Scout that
    // turned goes on holding its squares, an Escort that turned may still follow.
    const match = ready('c2:archer@lower/ray:4:n/move-1');
    const both = after(match, face(LOWER, 'c2', 'e'), move(LOWER, 'c2', 'c3'));

    expect(types(both.events)).toEqual(['moved', 'activationsSpent']);
    expect(both.match.board.unitAt(sq('c3'))?.coverage).toEqual({ shape: 'ray', range: 4, facing: 'e' });
  });

  it('refuses an empty square, and the other camp’s unit', () => {
    const match = ready('c2:archer@lower/ray:4:n f7:bow@upper/ray:4:s');

    expect(refusal(play(match, face(LOWER, 'd5', 'e')).events)).toBe('notYourUnit');
    expect(refusal(play(match, face(LOWER, 'f7', 'e')).events)).toBe('notYourUnit');
  });

  it('refuses a unit whose shape reads no direction — a cross, a star, a bare body', () => {
    // Refused and not ignored: writing a direction on a cross would silently
    // give it its four DIAGONALS instead of its four orthogonals.
    const match = ready('c2:pike@lower/cross:1 c3:guard@lower/star:1 c4:pavise@lower');

    expect(refusal(play(match, face(LOWER, 'c2', 'e')).events)).toBe('nothingToTurn');
    expect(refusal(play(match, face(LOWER, 'c3', 'e')).events)).toBe('nothingToTurn');
    expect(refusal(play(match, face(LOWER, 'c4', 'e')).events)).toBe('nothingToTurn');
    // And the board is left exactly as it was — no direction written anywhere.
    expect(renderPosition(play(match, face(LOWER, 'c2', 'e')).match.board)).toBe(renderPosition(match.board));
  });

  it('refuses something that is not one of the eight directions', () => {
    const match = ready('c2:archer@lower/ray:4:n');
    expect(refusal(play(match, face(LOWER, 'c2', 'north')).events)).toBe('unknownFacing');
    expect(refusal(play(match, face(LOWER, 'c2', 'nne')).events)).toBe('unknownFacing');
  });

  it('refuses when no activation is left, when the unit has just arrived, and when it is held', () => {
    // Three activations a turn in these rules: the fourth turn of the same
    // archer has nothing left to pay with.
    const three = ready('c2:archer@lower/ray:4:n');
    const spent = after(three, face(LOWER, 'c2', 'e'), face(LOWER, 'c2', 's'), face(LOWER, 'c2', 'w'));
    expect(spent.match.sides.lower.activations).toBe(0);
    expect(refusal(play(spent.match, face(LOWER, 'c2', 'n')).events)).toBe('notEnoughActivations');

    // Inert: summoned this turn, it neither walks, strikes, nor turns (PRD 7.1).
    const arrived = ready('c2:archer@lower/ray:4:n');
    const inert = { ...arrived, sides: { ...arrived.sides, lower: { ...arrived.sides.lower, inert: ['archer'] } } };
    expect(refusal(play(inert, face(LOWER, 'c2', 'e')).events)).toBe('unitIsInert');

    // Frost Chains: it cannot act, so it cannot turn either.
    const frozen = {
      ...arrived,
      modifiers: [{ change: { does: 'cannotAct' as const }, on: { unit: 'archer' }, until: 9 }],
    };
    expect(refusal(play(frozen, face(LOWER, 'c2', 'e')).events)).toBe('unitCannotAct');
  });

  it('writes on the printed board, so a range held for one turn is not made permanent', () => {
    // `face` asks its questions on the board in force — ground, auras, modifiers —
    // but writes on `match.board`, which holds what the CARDS print. Writing the
    // folded unit back down would turn a range lent for one turn into a range
    // printed for good. Three lines of comment used to say so, and nothing
    // proved it: reading the unit in force instead left all 1129 tests green
    // (review 3.6, M6).
    const match = ready('c2:archer@lower/ray:4:n');
    const lent = {
      ...match,
      modifiers: [{ change: { does: 'range' as const, by: 2 }, on: { unit: 'archer' }, until: 9 }],
    };
    expect(boardInForce(lent).unitAt(sq('c2'))?.coverage?.range).toBe(6);

    const turned = play(lent, face(LOWER, 'c2', 'e'));
    // The card still prints four. What is lent is still lent, not owned.
    expect(turned.match.board.unitAt(sq('c2'))?.coverage).toEqual({ shape: 'ray', range: 4, facing: 'e' });
    expect(boardInForce(turned.match).unitAt(sq('c2'))?.coverage?.range).toBe(6);
  });

  it('can mate: one shooter turned closes the last square the hero had', () => {
    // The lower hero in the corner on a1. Three upper archers:
    //   a5 looking south holds a4 a3 a2 a1 — so he is already in check, and a2 is shut;
    //   d1 looking west holds c1 b1 a1 — b1 is shut;
    //   b6 looking EAST holds c6 d6 e6 f6 — nothing of his, so **b2 is open**.
    // Turning that last one south closes b2, and he has nowhere left to go.
    const boxed =
      'a1:king@lower/move-1/hero a5:bow@upper/ray:4:s d1:rook@upper/ray:4:w b6:sling@upper/ray:4:e e8:queen@upper/move-1/hero';
    const fresh = newMatch(parsePosition(boxed), RULES, DECKS, UPPER);
    const upper = play(fresh.match, consecrate(UPPER, 'red')).match;

    // Before turning, one square is left, and it is b2.
    expect(escapesOf(upper.board.heroOf(LOWER)!, upper.board).squares().map(squareName)).toEqual(['b2']);

    const closed = play(upper, face(UPPER, 'b6', 's'));
    expect(types(closed.events)).toEqual(['faced', 'activationsSpent']);
    expect(escapesOf(closed.match.board.heroOf(LOWER)!, closed.match.board).squares()).toEqual([]);

    // The position is read when the move is handed over, exactly as after a step.
    const ended = play(closed.match, endTurn(UPPER));
    expect(types(ended.events)).toContain('checkmate');
    expect(ended.match.over).toEqual({ winner: UPPER, because: 'checkmate' });
  });
});
