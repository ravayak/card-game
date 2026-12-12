import { describe, expect, it } from 'vitest';

import { type Rules, assertRules } from './rules';

/** Not the game's numbers, on purpose — see the note at the top of play.test.ts. */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };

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
        cascadeCap: 4,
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

  it('take a cascade bound of one or more, and never none at all', () => {
    // There is no way to say "no bound" (3.10): a chain of triggers with nothing
    // to stop it is a match that may never finish, and the engine would hang.
    // A bound of zero is a game where four cards silently do nothing.
    expect(() => assertRules({ ...RULES, cascadeCap: 1 })).not.toThrow();
    for (const [wrong, written] of [
      [0, '0'],
      [-2, '-2'],
      [1.5, '1.5'],
    ] as const) {
      expect(() => assertRules({ ...RULES, cascadeCap: wrong }), written).toThrow(
        new RangeError(`rules.cascadeCap is ${written}: expected a whole number, one or more`),
      );
    }
  });

  it('take shelter ranks inside the board, or none at all', () => {
    // Left out — or empty — no sheltering square is placed at all, which is
    // every match whose board was handed in whole. A rank off the board would
    // place nothing anywhere, in silence.
    expect(() => assertRules({ ...RULES, shelterRanks: [1, 8] })).not.toThrow();
    expect(() => assertRules({ ...RULES, shelterRanks: [] })).not.toThrow();
    expect(() => assertRules({ ...RULES, shelterRanks: [3, 4] })).not.toThrow();
    for (const [wrong, written] of [
      [0, '0'],
      [9, '9'],
      [-1, '-1'],
      [3.5, '3.5'],
    ] as const) {
      // Checked rank by rank: a good one beside a bad one must not hide it.
      expect(() => assertRules({ ...RULES, shelterRanks: [3, wrong] }), written).toThrow(
        new RangeError(
          `rules.shelterRanks holds ${written}: expected whole numbers from 1 to 8 — or nothing, for no sheltering square`,
        ),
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

  it('take a shelter name the notation can write back, or none at all (3.16)', () => {
    // The engine writes this word onto the two shelters it lays, so it ends up
    // in a position — and a word a position cannot carry is a position nobody
    // can read again. The same shape the notation reads, asked here too.
    for (const wrong of ['dark fortress', 'fort+ress', '-fort', '', 7]) {
      expect(() => assertRules({ ...RULES, shelterName: wrong as never }), String(wrong)).toThrow(
        /rules\.shelterName is .*: expected one word/,
      );
    }
    expect(() => assertRules({ ...RULES, shelterName: 'fortress' })).not.toThrow();
    // Left out, the shelters are anonymous — and that is allowed.
    expect(() => assertRules(RULES)).not.toThrow();
  });

  it('take a shelter that gives range, one square or more, or none at all (4.9)', () => {
    // A shelter that took range away would be one nobody shoots from, and a
    // half square is not a square.
    for (const wrong of [0, -1, 1.5, 'one']) {
      expect(() => assertRules({ ...RULES, shelterRangeBonus: wrong as never }), String(wrong)).toThrow(
        /rules\.shelterRangeBonus is .*: expected a whole number, one or more/,
      );
    }
    expect(() => assertRules({ ...RULES, shelterRangeBonus: 1 })).not.toThrow();
    // Left out, a shelter gives nothing — which is what it did until 4.9.
    expect(() => assertRules(RULES)).not.toThrow();
  });
});
