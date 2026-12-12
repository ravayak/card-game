import { describe, expect, it } from 'vitest';

import { LAST_MILLISECOND, RANDOM_BYTES, matchIdFrom, newMatchId } from './id';

/**
 * ⚠️ **The expected identifiers are written out literally**, never recomputed
 * by the test. A test that redoes the computation of the function it judges
 * proves nothing — it is the rule of the repository, « ne jamais tester le code
 * contre lui-même ».
 */
const TEN = Uint8Array.from([0x0a, 0x1b, 0x2c, 0x3d, 0x4e, 0x5f, 0x60, 0x71, 0x82, 0x93]);

describe('the identifier of a match', () => {
  it('writes the millisecond in its first six bytes', () => {
    // 1731000000000 ms is written 019307a3de00 in hexadecimal — checked
    // separately, not computed from memory: my first version of this literal
    // was wrong.
    expect(matchIdFrom(1731000000000, TEN)).toBe('019307a3-de00-7a1b-ac3d-4e5f60718293');
  });

  it('carries the version 7 and the variant, whatever the random bytes are', () => {
    const zeros = matchIdFrom(1731000000000, new Uint8Array(RANDOM_BYTES));
    const ones = matchIdFrom(1731000000000, new Uint8Array(RANDOM_BYTES).fill(0xff));

    expect(zeros).toBe('019307a3-de00-7000-8000-000000000000');
    expect(ones).toBe('019307a3-de00-7fff-bfff-ffffffffffff');

    // The version digit is the fourteenth character: always 7.
    // The variant is the nineteenth, and it is its TWO high bits that are
    // imposed, not the four — hence four possible values, and not one. My
    // first version wrote `8` for both, and randomness set to `ff` gives
    // `b`.
    for (const id of [zeros, ones]) {
      expect(id.charAt(14)).toBe('7');
      expect('89ab').toContain(id.charAt(19));
    }
    expect(zeros.charAt(19)).toBe('8');
    expect(ones.charAt(19)).toBe('b');
  });

  it('starts at the first millisecond, and holds the last one it can', () => {
    expect(matchIdFrom(0, TEN)).toBe('00000000-0000-7a1b-ac3d-4e5f60718293');
    expect(matchIdFrom(LAST_MILLISECOND, TEN)).toBe('ffffffff-ffff-7a1b-ac3d-4e5f60718293');
    expect(LAST_MILLISECOND).toBe(281474976710655);
  });

  it('sorts in the order the matches were born, compared as plain text', () => {
    // That is the whole reason for version 7, and it reads without decoding:
    // sorting the text is enough.
    const born = [1731000000000, 1731000000001, 1731000060000, 1799999999999];
    const ids = born.map((at) => matchIdFrom(at, TEN));

    expect([...ids].sort()).toEqual(ids);
  });

  it('refuses an hour it cannot write, rather than cutting it', () => {
    // A truncated identifier would be written to the database without anybody
    // noticing. An error is seen.
    expect(() => matchIdFrom(-1, TEN)).toThrow('cannot hold the millisecond -1');
    expect(() => matchIdFrom(LAST_MILLISECOND + 1, TEN)).toThrow('cannot hold the millisecond');
    expect(() => matchIdFrom(1.5, TEN)).toThrow('needs a whole millisecond, not 1.5');
    expect(() => matchIdFrom(Number.NaN, TEN)).toThrow('needs a whole millisecond');
  });

  it('refuses the wrong amount of randomness', () => {
    expect(() => matchIdFrom(0, new Uint8Array(9))).toThrow('needs 10 random bytes, got 9');
    expect(() => matchIdFrom(0, new Uint8Array(11))).toThrow('needs 10 random bytes, got 11');
    expect(RANDOM_BYTES).toBe(10);
  });
});

describe('a brand new identifier', () => {
  it('is made at the hour it is, and is never the same twice', () => {
    // ⚠️ **The time reads without a decoder**: the first twelve characters
    // are the millisecond in hexadecimal, and they are confronted with those
    // `matchIdFrom` gives for the time it is now. No reader of the repository
    // is called here — it used to be `timeOfMatchId`, removed as dead code on
    // 2026-11-30.
    const before = Date.now();
    const mine = newMatchId();
    const yours = newMatchId();
    const after = Date.now();

    expect(mine).not.toBe(yours);
    expect(mine.charAt(14)).toBe('7');
    expect('89ab').toContain(mine.charAt(19));

    const hours = new Set<string>();
    for (let at = before; at <= after; at += 1) hours.add(matchIdFrom(at, TEN).slice(0, 13));
    expect(hours).toContain(mine.slice(0, 13));
  });
});
