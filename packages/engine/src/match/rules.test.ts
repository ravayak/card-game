import { describe, expect, it } from 'vitest';

import { type Rules, assertRules } from './rules';

/** Not the game's numbers, on purpose — see the note at the top of play.test.ts. */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };

describe('rules a match can be played with', () => {
  it('pass — and so do a single colour, zeros everywhere, and a unit cap of one', () => {
    expect(() => assertRules(RULES)).not.toThrow();
    expect(() =>
      assertRules({
        colors: ['red'],
        crystalCap: 0,
        activationsPerTurn: 0,
        drawPerTurn: 0,
        maxRange: 1,
        homeZoneDepth: 1,
        genericCrystals: 0,
        handSize: 0,
        heroSpeed: 0,
      }),
    ).not.toThrow();
    expect(() => assertRules({ ...RULES, unitCap: 1 })).not.toThrow();
  });

  it('need at least one colour', () => {
    expect(() => assertRules({ ...RULES, colors: [] })).toThrow(
      new RangeError('rules need at least one colour: a crystal has to take one'),
    );
  });

  it('cannot list a colour twice', () => {
    expect(() => assertRules({ ...RULES, colors: ['red', 'blue', 'red'] })).toThrow(
      new RangeError('rules list a colour twice: red, blue, red'),
    );
  });

  it('take a whole number, zero or more, for every count', () => {
    for (const [wrong, written] of [
      [-1, '-1'],
      [1.5, '1.5'],
      [Number.NaN, 'NaN'],
      [Number.POSITIVE_INFINITY, 'Infinity'],
    ] as const) {
      for (const name of ['crystalCap', 'activationsPerTurn', 'drawPerTurn', 'genericCrystals', 'handSize', 'heroSpeed'] as const) {
        expect(() => assertRules({ ...RULES, [name]: wrong }), `${name} ${written}`).toThrow(
          new RangeError(`rules.${name} is ${written}: expected a whole number, zero or more`),
        );
      }
    }
  });

  it('take a longest range of one or more — zero is a shape, `nothing`, not a range', () => {
    expect(() => assertRules({ ...RULES, maxRange: 1 })).not.toThrow();
    for (const [wrong, written] of [
      [0, '0'],
      [-4, '-4'],
      [3.5, '3.5'],
    ] as const) {
      expect(() => assertRules({ ...RULES, maxRange: wrong }), written).toThrow(
        new RangeError(`rules.maxRange is ${written}: expected a whole number, one or more`),
      );
    }
  });

  it('take no longest range at all: absent means no cap', () => {
    // Leaving `maxRange` out is a rule of the game, not an oversight (settled
    // 2026-09-28): nothing is capped, and a card may print any range.
    const { maxRange, ...uncapped } = RULES;

    expect(() => assertRules(uncapped)).not.toThrow();
  });

  it('take a home zone from one to four ranks deep — deeper, the two camps would meet', () => {
    expect(() => assertRules({ ...RULES, homeZoneDepth: 1 })).not.toThrow();
    expect(() => assertRules({ ...RULES, homeZoneDepth: 4 })).not.toThrow();
    for (const [wrong, written] of [
      [0, '0'],
      [5, '5'],
      [-1, '-1'],
      [2.5, '2.5'],
    ] as const) {
      expect(() => assertRules({ ...RULES, homeZoneDepth: wrong }), written).toThrow(
        new RangeError(`rules.homeZoneDepth is ${written}: expected a whole number from 1 to 4 — deeper, the two camps would meet`),
      );
    }
  });

  it('take a draw after one or more turns without an attack, or none at all', () => {
    expect(() => assertRules({ ...RULES, drawAfterTurnsWithoutAttack: 1 })).not.toThrow();
    for (const [wrong, written] of [
      [0, '0'],
      [-3, '-3'],
      [2.5, '2.5'],
    ] as const) {
      expect(() => assertRules({ ...RULES, drawAfterTurnsWithoutAttack: wrong }), written).toThrow(
        new RangeError(`rules.drawAfterTurnsWithoutAttack is ${written}: expected a whole number, one or more — or nothing, for no such draw`),
      );
    }
  });

  it('take a unit cap of one or more, or none at all — zero would leave no room for the hero', () => {
    for (const [wrong, written] of [
      [0, '0'],
      [-1, '-1'],
      [2.5, '2.5'],
    ] as const) {
      expect(() => assertRules({ ...RULES, unitCap: wrong }), written).toThrow(
        new RangeError(`rules.unitCap is ${written}: expected a whole number, one or more — or nothing, for no cap`),
      );
    }
  });
});
