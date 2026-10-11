import { describe, expect, it } from 'vitest';
import { LOWER, UPPER, parsePosition, renderPosition, squareFromName } from '../board';
import { type Action } from './action';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';
import { withRules } from './with-rules';

/** Not the game's numbers, on purpose — see the note at the top of play.test.ts. */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
/** Both heroes with everything a hero can carry, so that a rewrite that drops something is seen. */
const BOARD = 'e1:king@lower/move-1/hero:thief/armor-1 e8:queen@upper/move-1/hero d2:orc@upper';
const DECKS: Record<'lower' | 'upper', SideStart> = {
  lower: { deck: ['l1', 'l2', 'l3'] },
  upper: { deck: ['u1', 'u2', 'u3'] },
};

const sq = squareFromName;
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: sq(from), to: sq(to) } as Action);
const resign = (by: string): Action => ({ type: 'resign', by } as Action);

/** A match just made: turn one, the lower camp owing a colour. */
const fresh = (position = BOARD, start = DECKS) => newMatch(parsePosition(position), RULES, start).match;
/** The same, once the lower camp has chosen red: turn one, phase free, one red crystal. */
const ready = (position = BOARD, start = DECKS) => play(fresh(position, start), consecrate(LOWER, 'red')).match;
/** End the turn, and have the next camp choose its colour if it owes one. */
const nextTurn = (match: Match, color = 'red'): Match => {
  const handed = play(match, endTurn(match.toPlay)).match;
  return handed.phase === 'consecrating' ? play(handed, consecrate(handed.toPlay, color)).match : handed;
};
const types = (events: readonly { type: string }[]) => events.map((event) => event.type);

describe('the rules, changed while the match is on', () => {
  it('are the new rules from then on — and nothing else about the match has moved', () => {
    const before = ready();
    const after = withRules(before, { ...RULES, drawAfterTurnsWithoutAttack: 7 });

    expect(after.rules).toEqual({ ...RULES, drawAfterTurnsWithoutAttack: 7 });
    expect({ ...after, rules: undefined, board: renderPosition(after.board) }).toEqual({
      ...before,
      rules: undefined,
      board: renderPosition(before.board),
    });
  });

  it('rewrites the speed of both heroes at once — ADR-04: the hero\'s points changed mid-match', () => {
    // The lower hero stands IN a marsh: leaving it costs two (PRD 3.1, settled
    // 2026-09-26). The hero always walks one square (2.3); his points say how
    // many activations that costs him — two with one point, one with two.
    const slow = ready(`${BOARD} e1:cost-2`);
    const fast = withRules(slow, { ...RULES, heroSpeed: 2 });

    expect(renderPosition(fast.board)).toBe(
      'e1:cost-2 e1:king@lower/move-2/armor-1/hero:thief d2:orc@upper e8:queen@upper/move-2/hero',
    );
    expect(play(slow, move(LOWER, 'e1', 'e2')).events).toContainEqual({ type: 'activationsSpent', side: 'lower', count: 2, left: 1 });
    expect(play(fast, move(LOWER, 'e1', 'e2')).events).toContainEqual({ type: 'activationsSpent', side: 'lower', count: 1, left: 2 });
  });

  it('leaves the rest of the hero as it was — class, armour, id, square', () => {
    const before = ready().board.unitAt(sq('e1'));
    const after = withRules(ready(), { ...RULES, heroSpeed: 3 }).board.unitAt(sq('e1'));

    expect(after).toEqual({ ...before, speed: 3 });
  });

  it('gives the new activations at the next start of a turn — the camp on the move keeps what it had', () => {
    const during = withRules(ready(), { ...RULES, activationsPerTurn: 5 });

    expect(during.sides.lower.activations).toBe(3);
    expect(nextTurn(during).sides.upper.activations).toBe(5);
  });

  it('reads the new draw at the next draw', () => {
    const during = withRules(ready(), { ...RULES, drawPerTurn: 2 });

    expect(nextTurn(during).sides.upper.hand).toEqual(['u1', 'u2']);
  });

  it('lets a camp above the new cap keep its crystals — it merely gains no more', () => {
    // Two turns of its own: the lower camp holds two crystals.
    const two = nextTurn(nextTurn(ready()));
    expect(two.sides.lower.crystals.available).toEqual(['red', 'red']);

    const capped = withRules(two, { ...RULES, crystalCap: 1 });
    const third = nextTurn(nextTurn(capped));
    expect(third.toPlay).toBe(LOWER);
    expect(third.sides.lower.crystals.available).toEqual(['red', 'red']); // kept, not cut
    expect(third.phase).toBe('free'); // and nothing gained, so no colour owed
  });

  it('accepts a colour added — it can be chosen from the next turn on', () => {
    const wider = withRules(ready(), { ...RULES, colors: ['red', 'blue', 'green'] });
    const handed = play(wider, endTurn(LOWER)).match;

    expect(types(play(handed, consecrate(UPPER, 'green')).events)).toEqual(['consecrated', 'drew']);
  });

  it('accepts a colour taken away when nobody holds a crystal of it — and refuses it from then on', () => {
    const narrower = withRules(ready(), { ...RULES, colors: ['red'] });
    const handed = play(narrower, endTurn(LOWER)).match;

    expect(play(handed, consecrate(UPPER, 'blue')).events).toEqual([
      { type: 'refused', action: consecrate(UPPER, 'blue'), because: 'unknownColor' },
    ]);
  });

  it('can be called while a crystal waits for its colour — the phase does not move', () => {
    const owed = fresh(); // turn one, lower owes a colour, holds no crystal yet
    const narrower = withRules(owed, { ...RULES, colors: ['red'] });

    expect(narrower.phase).toBe('consecrating');
    expect(play(narrower, consecrate(LOWER, 'blue')).events).toEqual([
      { type: 'refused', action: consecrate(LOWER, 'blue'), because: 'unknownColor' },
    ]);
    expect(types(play(narrower, consecrate(LOWER, 'red')).events)).toEqual(['consecrated', 'drew']);
    // And a colour added mid-consecration can be chosen at once.
    const wider = withRules(owed, { ...RULES, colors: ['red', 'blue', 'green'] });
    expect(types(play(wider, consecrate(LOWER, 'green')).events)).toEqual(['consecrated', 'drew']);
  });

  it('refuses to take away a colour a camp holds a crystal of — available or spent', () => {
    expect(() => withRules(ready(), { ...RULES, colors: ['blue'] })).toThrow(
      new RangeError('rules drop the colour red, which lower still holds a crystal of'),
    );
    const spent = fresh(BOARD, { ...DECKS, upper: { ...DECKS.upper, crystals: { available: [], spent: ['blue'] } } });
    expect(() => withRules(spent, { ...RULES, colors: ['red'] })).toThrow(
      new RangeError('rules drop the colour blue, which upper still holds a crystal of'),
    );
  });

  it('refuses rules that cannot be played with — the whole list is in rules.test.ts', () => {
    expect(() => withRules(ready(), { ...RULES, heroSpeed: -1 })).toThrow(
      new RangeError('rules.heroSpeed is -1: expected a whole number, zero or more'),
    );
  });

  it('refuses a match that is over — there is nothing left to tune', () => {
    const over = play(ready(), resign(UPPER)).match;

    expect(() => withRules(over, { ...RULES, heroSpeed: 2 })).toThrow('the match is over: there is nothing left to tune');
  });

  it('never touches the match handed in', () => {
    const before = ready();
    const snapshot = JSON.stringify({ ...before, board: renderPosition(before.board) });

    withRules(before, { ...RULES, heroSpeed: 2, colors: ['red', 'blue', 'green'], activationsPerTurn: 5 });

    expect(JSON.stringify({ ...before, board: renderPosition(before.board) })).toBe(snapshot);
  });
});
