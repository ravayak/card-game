import { describe, expect, it } from 'vitest';

import {
  FILE_COUNT,
  RANK_COUNT,
  SQUARE_COUNT,
  allSquares,
  fileOf,
  isSquare,
  rankOf,
  squareFromName,
  squareName,
  squareOf,
} from './square';

describe('the board', () => {
  it('has 64 squares', () => {
    expect(FILE_COUNT).toBe(8);
    expect(RANK_COUNT).toBe(8);
    expect(SQUARE_COUNT).toBe(64);
  });

  it('lists every square once, from a1 to h8, in order', () => {
    // Pins the contents, not just the length: every exhaustive test below
    // loops over this, so a lying allSquares() would hollow them all out.
    expect(allSquares()).toEqual([...Array(SQUARE_COUNT).keys()]);
    expect(allSquares()[0]).toBe(0);
    expect(allSquares().at(-1)).toBe(63);
  });
});

describe('square names', () => {
  it('round-trips through every square', () => {
    for (const square of allSquares()) {
      expect(squareFromName(squareName(square))).toBe(square);
    }
  });

  it('numbers the corners from the bottom left', () => {
    expect(squareFromName('a1')).toBe(0);
    expect(squareFromName('h1')).toBe(7);
    expect(squareFromName('a8')).toBe(56);
    expect(squareFromName('h8')).toBe(63);
  });

  it('places h5 on 39, as the PRD diagrams do', () => {
    expect(squareFromName('h5')).toBe(39);
    expect(squareName(39)).toBe('h5');
  });

  it('rejects anything that is not a square name', () => {
    for (const name of ['z9', 'h', '', 'h9', 'i1', 'a0', 'H5', 'h5 ', '39', 'h5\n', ' h5', 'h55']) {
      expect(() => squareFromName(name)).toThrow(RangeError);
    }
  });

  it('rejects callers that are not even strings', () => {
    // The package is consumed from JavaScript too, where types guarantee nothing.
    for (const value of [null, undefined, 39, ['h5'], { toString: () => 'h5' }]) {
      expect(() => squareFromName(value as unknown as string)).toThrow(RangeError);
    }
  });

  it('still answers RangeError on values that cannot become a string', () => {
    // A regexp coerces its argument, and coercion itself can blow up: a symbol
    // raises TypeError, an object whose toString throws raises whatever it throws.
    // The `typeof` guard is what keeps a single, predictable error for callers.
    const explosive = { toString: () => { throw new Error('boom'); } };
    for (const value of [Symbol('h5'), explosive]) {
      expect(() => squareFromName(value as unknown as string)).toThrow(RangeError);
    }
  });

  it('says what it received and what it expected', () => {
    // "A clear error, not a silent NaN" — the story promises both halves.
    expect(() => squareFromName('z9')).toThrow(/not a square name.*z9.*expected a1 to h8/s);
    expect(() => squareName(64)).toThrow(/not a square.*64.*expected 0 to 63/s);
    expect(() => squareOf(8, 0)).toThrow(/file out of range.*8.*expected 0 to 7/s);
    expect(() => squareOf(0, 8)).toThrow(/rank out of range.*8.*expected 0 to 7/s);
  });
});

describe('coordinates', () => {
  it('splits a square into file and rank', () => {
    expect(fileOf(39)).toBe(7);
    expect(rankOf(39)).toBe(4);
    expect(fileOf(0)).toBe(0);
    expect(rankOf(0)).toBe(0);
    expect(fileOf(63)).toBe(7);
    expect(rankOf(63)).toBe(7);
  });

  it('rebuilds every square from its coordinates', () => {
    for (const square of allSquares()) {
      expect(squareOf(fileOf(square), rankOf(square))).toBe(square);
    }
  });

  it('rejects coordinates off the board', () => {
    for (const [file, rank] of [
      [-1, 0],
      [8, 0],
      [0, -1],
      [0, 8],
      [1.5, 0],
      [0, Number.NaN],
    ] as const) {
      expect(() => squareOf(file, rank)).toThrow(RangeError);
    }
  });
});

describe('isSquare', () => {
  it('accepts the 64 squares and nothing else', () => {
    expect(allSquares().every(isSquare)).toBe(true);
    for (const value of [-1, 64, 1.5, Number.NaN, '0', null, undefined, {}]) {
      expect(isSquare(value)).toBe(false);
    }
  });

  it('guards the functions that take a square', () => {
    for (const value of [-1, 64, 1.5]) {
      expect(() => fileOf(value)).toThrow(RangeError);
      expect(() => rankOf(value)).toThrow(RangeError);
      expect(() => squareName(value)).toThrow(RangeError);
    }
  });
});
