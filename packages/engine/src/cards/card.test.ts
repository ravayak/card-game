import { describe, expect, it } from 'vitest';

import { type Card, GENERIC, cardCalled, totalCost } from './card';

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
