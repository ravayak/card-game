import { describe, expect, it } from 'vitest';

import { type Card, GENERIC, cardCalled, cardOfUnit, colorsOf, totalCost } from './card';

/** Made-up cards, at made-up prices — see the note at the top of play.test.ts. */
const CARDS: readonly Card[] = [
  { id: 'pike', cost: { generic: 2 }, unit: { coverage: { shape: 'cross', range: 1 }, speed: 1 } },
  { id: 'wall', cost: { generic: 1 }, unit: {} },
  { id: 'rite', cost: { white: 2, black: 2 }, unit: {} },
];

describe('finding a card by its id', () => {
  it('gives the card, or nothing — the list is what it was handed', () => {
    expect(cardCalled('wall', CARDS)).toEqual({ id: 'wall', cost: { generic: 1 }, unit: {} });
    expect(cardCalled('ghost', CARDS)).toBeUndefined();
    expect(cardCalled('wall', [])).toBeUndefined();
  });
});

describe('what a card costs in all', () => {
  it('adds up the crystals of every colour — generic or not', () => {
    expect(totalCost(CARDS[0]!)).toBe(2);
    expect(totalCost(CARDS[2]!)).toBe(4);
    expect(totalCost({ id: 'free', cost: {}, unit: {} })).toBe(0);
  });

  it('names the colour anything may pay in clear', () => {
    expect(GENERIC).toBe('generic');
  });
});

/**
 * **The colours a cost is made of** (4.7) — what gets written on a piece when
 * it is laid down, and what `same` and `other` compare.
 *
 * ⚠️ **The three rules of this function are each proved one by one**, because
 * its comment states them as rules and **two of them turned nobody red** —
 * review of 2026-12-10, major 4. A line executed at 100 % is not a line that
 * has been proved.
 */
describe('the colours a cost is made of', () => {
  it('gives the colours, and nothing for a cost of nothing', () => {
    expect(colorsOf({ green: 3 })).toEqual(['green']);
    expect(colorsOf({})).toEqual([]);
  });

  /**
   * **Sorted**, because a canonical position is unique: two pieces wearing the
   * same colours must be written the same way, whatever the order in which
   * their card wrote its cost.
   */
  it('sorts them, whatever order the cost was written in', () => {
    expect(colorsOf({ white: 1, green: 2, black: 1 })).toEqual(['black', 'green', 'white']);
    // The control case: the order it was written in is indeed the reverse of the one we get.
    expect(Object.keys({ white: 1, green: 2, black: 1 })).toEqual(['white', 'green', 'black']);
  });

  /**
   * **A colour at zero is not a colour.** The validator refuses `{ green: 0 }`
   * on a card, but a cost built by hand can say it, and a piece must not come
   * out green from it.
   */
  it('leaves out a colour the cost asks none of', () => {
    expect(colorsOf({ green: 0 })).toEqual([]);
    expect(colorsOf({ green: 0, black: 2 })).toEqual(['black']);
  });

  /**
   * ⚠️ **Grey is not a colour** — it is the absence of a colour. So the
   * creature of a generic card wears none at all, exactly like the hero, and
   * neither `same` nor `other` ever designates it.
   */
  it('leaves out `generic` — grey is the absence of a colour', () => {
    expect(colorsOf({ generic: 3 })).toEqual([]);
    expect(colorsOf({ generic: 1, red: 2 })).toEqual(['red']);
  });
});

/**
 * **The card a piece is made from** (4.7) — its id, then its id without its
 * number, because a piece that has been laid down is numbered.
 */
describe('the card a piece was made from', () => {
  it('reads the id, then the id without its number', () => {
    expect(cardOfUnit('wall', CARDS)?.id).toBe('wall');
    expect(cardOfUnit('wall-3', CARDS)?.id).toBe('wall');
    // The control case: a name the list does not know gives nothing back.
    expect(cardOfUnit('ghost-1', CARDS)).toBeUndefined();
  });

  it('strips only the number at the END, never a dash inside a name', () => {
    const dashed: readonly Card[] = [{ id: 'old-stump', cost: { generic: 1 }, unit: {} }];

    expect(cardOfUnit('old-stump-2', dashed)?.id).toBe('old-stump');
    expect(cardOfUnit('old-stump', dashed)?.id).toBe('old-stump');
  });
});
