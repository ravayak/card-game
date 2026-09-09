import { describe, expect, it } from 'vitest';

import { SquareSet } from './square-set';
import { SQUARE_COUNT, allSquares, squareFromName } from './square';

/** Shorthand so the tests read like the board: `set('a1', 'h5')`. */
const set = (...names: string[]) => SquareSet.of(...names.map(squareFromName));

describe('building', () => {
  it('starts empty', () => {
    expect(SquareSet.empty().isEmpty()).toBe(true);
    expect(SquareSet.empty().size()).toBe(0);
    expect(SquareSet.empty().squares()).toEqual([]);
  });

  it('holds every square when full', () => {
    expect(SquareSet.full().isEmpty()).toBe(false);
    expect(SquareSet.full().size()).toBe(SQUARE_COUNT);
    expect(SquareSet.full().squares()).toEqual(allSquares());
  });

  it('holds exactly the square it was built from', () => {
    for (const square of allSquares()) {
      const one = SquareSet.fromSquare(square);
      expect(one.squares()).toEqual([square]);
    }
  });

  it('holds exactly the squares it was built from, in board order', () => {
    expect(set('h5', 'a1', 'd4').squares()).toEqual([
      squareFromName('a1'),
      squareFromName('d4'),
      squareFromName('h5'),
    ]);
  });

  it('ignores a square given twice', () => {
    expect(set('d4', 'd4').size()).toBe(1);
  });

  it('refuses anything that is not a square', () => {
    for (const value of [-1, 64, 1.5, Number.NaN]) {
      expect(() => SquareSet.empty().with(value)).toThrow(RangeError);
      expect(() => SquareSet.empty().has(value)).toThrow(RangeError);
      expect(() => SquareSet.fromSquare(value)).toThrow(RangeError);
    }
  });
});

describe('membership', () => {
  it('answers for every square of the board', () => {
    for (const square of allSquares()) {
      expect(SquareSet.empty().with(square).has(square)).toBe(true);
      expect(SquareSet.full().without(square).has(square)).toBe(false);
      expect(SquareSet.empty().has(square)).toBe(false);
      expect(SquareSet.full().has(square)).toBe(true);
    }
  });

  it('leaves the other squares alone', () => {
    const one = SquareSet.empty().with(squareFromName('d4'));
    expect(one.size()).toBe(1);
    expect(SquareSet.full().without(squareFromName('d4')).size()).toBe(SQUARE_COUNT - 1);
  });
});

describe('immutability', () => {
  it('never changes the sets an operation is given', () => {
    const a = set('a1', 'b1');
    const b = set('b1', 'c1');

    a.union(b);
    a.intersect(b);
    a.minus(b);
    a.with(squareFromName('h8'));
    a.without(squareFromName('a1'));
    a.complement();

    expect(a.squares()).toEqual(set('a1', 'b1').squares());
    expect(b.squares()).toEqual(set('b1', 'c1').squares());
  });
});

describe('combining', () => {
  const a = set('a1', 'b1');
  const b = set('b1', 'c1');

  it('unions', () => {
    expect(a.union(b).equals(set('a1', 'b1', 'c1'))).toBe(true);
  });

  it('intersects', () => {
    expect(a.intersect(b).equals(set('b1'))).toBe(true);
  });

  it('subtracts', () => {
    expect(a.minus(b).equals(set('a1'))).toBe(true);
    expect(b.minus(a).equals(set('c1'))).toBe(true);
  });

  it('subtracts squares it does not hold without complaining', () => {
    expect(a.minus(set('h8')).equals(a)).toBe(true);
  });

  it('reads the way the engine will use it', () => {
    // escapes = neighbors minus occupied minus enemy control
    const neighbors = set('g4', 'g5', 'g6', 'h4', 'h6');
    const occupied = set('h6');
    const enemyControl = set('g4', 'g5', 'g6');
    expect(neighbors.minus(occupied).minus(enemyControl).equals(set('h4'))).toBe(true);
  });
});

describe('complement', () => {
  it('is what is left of the full board', () => {
    for (const x of [SquareSet.empty(), SquareSet.full(), set('a1'), set('a1', 'h8', 'd4')]) {
      expect(SquareSet.full().minus(x).equals(x.complement())).toBe(true);
      expect(x.complement().complement().equals(x)).toBe(true);
      expect(x.union(x.complement()).equals(SquareSet.full())).toBe(true);
      expect(x.intersect(x.complement()).isEmpty()).toBe(true);
    }
  });

  it('never lets a bit escape the board', () => {
    // A BigInt has no width: without the mask, ~0n is -1n, and JavaScript
    // treats a negative BigInt's sign bit as extending without limit.
    for (const x of [SquareSet.empty(), set('a1'), SquareSet.full()]) {
      const complement = x.complement();
      expect(complement.size()).toBe(SQUARE_COUNT - x.size());
      for (const square of complement) {
        expect(square).toBeGreaterThanOrEqual(0);
        expect(square).toBeLessThan(SQUARE_COUNT);
      }
    }
    expect(SquareSet.empty().complement().equals(SquareSet.full())).toBe(true);
    expect(SquareSet.full().complement().isEmpty()).toBe(true);
  });
});

describe('walking', () => {
  it('yields squares ascending', () => {
    expect(set('h8', 'a1', 'e5').squares()).toEqual([
      squareFromName('a1'),
      squareFromName('e5'),
      squareFromName('h8'),
    ]);
  });

  it('gives the iterator and squares() the same answer', () => {
    for (const x of [SquareSet.empty(), set('a1'), set('a1', 'd4', 'h8'), SquareSet.full()]) {
      expect([...x]).toEqual(x.squares());
    }
  });

  it('counts what it yields', () => {
    for (const x of [SquareSet.empty(), set('a1'), set('a1', 'd4', 'h8'), SquareSet.full()]) {
      expect(x.size()).toBe(x.squares().length);
    }
  });
});

describe('first and singleSquare', () => {
  it('finds the lowest square, or nothing', () => {
    expect(SquareSet.empty().first()).toBeUndefined();
    expect(set('h8', 'd4').first()).toBe(squareFromName('d4'));
    expect(SquareSet.full().first()).toBe(0);
    for (const square of allSquares()) {
      expect(SquareSet.fromSquare(square).first()).toBe(square);
    }
  });

  it('answers only when exactly one square is held', () => {
    expect(SquareSet.empty().singleSquare()).toBeUndefined();
    expect(set('a1', 'b1').singleSquare()).toBeUndefined();
    expect(SquareSet.full().singleSquare()).toBeUndefined();
    for (const square of allSquares()) {
      expect(SquareSet.fromSquare(square).singleSquare()).toBe(square);
    }
  });
});

describe('equals', () => {
  it('compares contents, not the way the set was built', () => {
    expect(set('a1', 'b1').equals(set('b1', 'a1'))).toBe(true);
    expect(SquareSet.empty().with(squareFromName('a1')).equals(set('a1'))).toBe(true);
    expect(SquareSet.full().minus(SquareSet.full()).equals(SquareSet.empty())).toBe(true);
  });

  it('tells different sets apart', () => {
    expect(set('a1').equals(set('b1'))).toBe(false);
    expect(set('a1').equals(set('a1', 'b1'))).toBe(false);
    expect(SquareSet.empty().equals(SquareSet.full())).toBe(false);
  });
});

describe('the 64-bit invariant', () => {
  const samples = [
    SquareSet.empty(),
    SquareSet.full(),
    set('a1'),
    set('h8'),
    set('a1', 'h8'),
    set('a1', 'd4', 'e5', 'h8'),
  ];

  it('never yields a square outside the board, whatever the operation', () => {
    for (const a of samples) {
      for (const b of samples) {
        for (const result of [a.union(b), a.intersect(b), a.minus(b), a.complement(), b.complement()]) {
          expect(result.size()).toBeLessThanOrEqual(SQUARE_COUNT);
          for (const square of result) {
            expect(square).toBeGreaterThanOrEqual(0);
            expect(square).toBeLessThan(SQUARE_COUNT);
          }
        }
      }
    }
  });

  // Documentation exécutable, pas un garde-fou : ce test ne peut pas échouer,
  // il ne peut que bloquer. Le vrai garde est le masque du constructeur, dont
  // la suppression fige la suite entière (voir la story 1.2).
  it('always terminates, even after chained complements', () => {
    // Clearing the lowest lit bit of a negative BigInt never reaches zero:
    // the value goes -1, -2, -4, -8, doubling forever. These walks would not
    // end if a value escaped the 64-bit mask.
    let x = SquareSet.full();
    for (let round = 0; round < 20; round++) {
      x = x.complement().union(set('d4')).minus(set('a1')).complement();
      expect(x.size()).toBeLessThanOrEqual(SQUARE_COUNT);
    }
    expect([...x].every((square) => square >= 0 && square < SQUARE_COUNT)).toBe(true);
  });
});
