import { describe, expect, it } from 'vitest';

import {
  DIAGONAL,
  DIRECTIONS,
  type Direction,
  ORTHOGONAL,
  areAligned,
  between,
  distance,
  neighbors,
  orthogonalNeighbors,
  ray,
  rayFrom,
  step,
  within,
} from './geometry';
import { allSquares, fileOf, rankOf, squareFromName, squareName } from './square';

const s = squareFromName;
const names = (set: { squares(): number[] }) => set.squares().map(squareName);

describe('stepping off the board', () => {
  it('refuses to walk past the right file — the silent bug', () => {
    // +1 from h1 would land on a2: a valid square number, the wrong square.
    expect(step(s('h1'), 'e')).toBeUndefined();
    expect(step(s('h4'), 'e')).toBeUndefined();
    expect(step(s('h8'), 'e')).toBeUndefined();
  });

  it('refuses to walk past the left file', () => {
    expect(step(s('a1'), 'w')).toBeUndefined();
    expect(step(s('a4'), 'w')).toBeUndefined();
    expect(step(s('a8'), 'w')).toBeUndefined();
  });

  it('refuses to walk past the top and bottom ranks', () => {
    expect(step(s('d8'), 'n')).toBeUndefined();
    expect(step(s('d1'), 's')).toBeUndefined();
  });

  it('refuses the diagonals out of every corner', () => {
    for (const [square, out] of [
      ['a1', ['sw', 'w', 'nw', 's', 'se']],
      ['h1', ['se', 'e', 'ne', 's', 'sw']],
      ['a8', ['nw', 'w', 'sw', 'n', 'ne']],
      ['h8', ['ne', 'e', 'se', 'n', 'nw']],
    ] as const) {
      for (const direction of out) {
        expect(step(s(square), direction as Direction), `${square} ${direction}`).toBeUndefined();
      }
    }
  });

  it('never lands more than one file away', () => {
    for (const square of allSquares()) {
      for (const direction of DIRECTIONS) {
        const landed = step(square, direction);
        if (landed === undefined) continue;
        expect(Math.abs(fileOf(landed) - fileOf(square))).toBeLessThanOrEqual(1);
        expect(Math.abs(rankOf(landed) - rankOf(square))).toBeLessThanOrEqual(1);
      }
    }
  });

  it('refuses squares that are not squares', () => {
    for (const value of [-1, 64, 1.5]) {
      expect(() => step(value, 'n')).toThrow(RangeError);
      expect(() => neighbors(value)).toThrow(RangeError);
      expect(() => orthogonalNeighbors(value)).toThrow(RangeError);
      expect(() => rayFrom(value, 'n')).toThrow(RangeError);
    }
  });

  it('refuses a bad square in either position, not just the first', () => {
    // Guarding only the first argument passes this suite otherwise, and the
    // caller then gets "cannot read properties of undefined" instead of a
    // message naming the square.
    for (const value of [-1, 64, 1.5]) {
      for (const call of [
        () => ray(value, 0),
        () => ray(0, value),
        () => between(value, 0),
        () => between(0, value),
        () => distance(value, 0),
        () => distance(0, value),
      ]) {
        expect(call).toThrow(RangeError);
      }
    }
  });
});

describe('neighbors', () => {
  it('gives eight in the open', () => {
    expect(names(neighbors(s('d4')))).toEqual(['c3', 'd3', 'e3', 'c4', 'e4', 'c5', 'd5', 'e5']);
  });

  it('gives five along an edge', () => {
    expect(neighbors(s('a4')).size()).toBe(5);
    expect(neighbors(s('d1')).size()).toBe(5);
    expect(neighbors(s('h4')).size()).toBe(5);
    expect(neighbors(s('d8')).size()).toBe(5);
  });

  it('gives three in a corner — why the edge kills', () => {
    for (const corner of ['a1', 'h1', 'a8', 'h8']) {
      expect(neighbors(s(corner)).size(), corner).toBe(3);
    }
    expect(names(neighbors(s('a1')))).toEqual(['b1', 'a2', 'b2']);
  });

  it('never holds the square itself', () => {
    for (const square of allSquares()) {
      expect(neighbors(square).has(square)).toBe(false);
    }
  });

  it('is symmetric across the whole board', () => {
    for (const a of allSquares()) {
      for (const b of neighbors(a)) {
        expect(neighbors(b).has(a), `${squareName(a)} / ${squareName(b)}`).toBe(true);
      }
    }
  });

  it('counts 210 pairs in total — 8 in the open, 5 on edges, 3 in corners', () => {
    const total = allSquares().reduce((sum, square) => sum + neighbors(square).size(), 0);
    expect(total).toBe(36 * 8 + 24 * 5 + 4 * 3);
  });
});

describe('orthogonal neighbors', () => {
  it('keeps only the four sideways squares', () => {
    expect(names(orthogonalNeighbors(s('d4')))).toEqual(['d3', 'c4', 'e4', 'd5']);
    expect(names(orthogonalNeighbors(s('a1')))).toEqual(['b1', 'a2']);
  });

  it('is a subset of the eight neighbors', () => {
    for (const square of allSquares()) {
      expect(orthogonalNeighbors(square).minus(neighbors(square)).isEmpty()).toBe(true);
    }
  });

  it('splits the neighbors in two with the diagonals', () => {
    for (const square of allSquares()) {
      const diagonal = DIAGONAL.map((d) => step(square, d)).filter((x): x is number => x !== undefined);
      expect(orthogonalNeighbors(square).size() + diagonal.length).toBe(neighbors(square).size());
    }
  });
});

describe('rays from a square', () => {
  it('runs to the far edge', () => {
    expect(names(rayFrom(s('h1'), 'n'))).toEqual(['h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8']);
    expect(names(rayFrom(s('a1'), 'ne'))).toEqual(['b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8']);
  });

  it('is empty when the edge is right there', () => {
    expect(rayFrom(s('h1'), 'e').isEmpty()).toBe(true);
    expect(rayFrom(s('a1'), 's').isEmpty()).toBe(true);
    for (const direction of DIRECTIONS) {
      expect(rayFrom(s('h8'), direction).has(s('h8'))).toBe(false);
    }
  });

  it('covers the whole board from the centre, minus the square itself', () => {
    const all = DIRECTIONS.reduce((set, d) => set.union(rayFrom(s('d4'), d)), rayFrom(s('d4'), 'n'));
    expect(all.has(s('d4'))).toBe(false);
    expect(all.has(s('d8'))).toBe(true);
    expect(all.has(s('a1'))).toBe(true);
    expect(all.has(s('e3'))).toBe(true);
    expect(all.has(s('f5'))).toBe(false); // not on a line from d4
  });

  it('starts at the neighbor in that direction', () => {
    for (const square of allSquares()) {
      for (const direction of DIRECTIONS) {
        const line = rayFrom(square, direction);
        const next = step(square, direction);
        if (next === undefined) expect(line.isEmpty()).toBe(true);
        else expect(line.has(next)).toBe(true);
      }
    }
  });
});

describe('between', () => {
  it('gives the squares of a straight gap — the PRD interposition', () => {
    // PRD §4.5: the archer on h2 shoots at the hero on h5. These are the two
    // squares a unit can step onto to cut the line.
    //
    // It said h1 until 2026-09-12, and h1 is where the archer is NOT: from
    // there his four steps stop on the hero and h6 stays open, so it is no
    // mate at all. Story 1.9 made that a test.
    expect(names(between(s('h2'), s('h5')))).toEqual(['h3', 'h4']);
  });

  it('gives one more square from one square further back', () => {
    expect(names(between(s('h1'), s('h5')))).toEqual(['h2', 'h3', 'h4']);
  });

  it('gives the squares of a diagonal gap', () => {
    expect(names(between(s('a1'), s('d4')))).toEqual(['b2', 'c3']);
  });

  it('is empty between neighbors', () => {
    expect(between(s('h1'), s('h2')).isEmpty()).toBe(true);
    expect(between(s('d4'), s('e5')).isEmpty()).toBe(true);
  });

  it('is empty when the squares do not line up', () => {
    expect(between(s('a1'), s('c2')).isEmpty()).toBe(true);
    expect(between(s('d4'), s('f5')).isEmpty()).toBe(true);
  });

  it('is empty from a square to itself', () => {
    for (const square of allSquares()) {
      expect(between(square, square).isEmpty()).toBe(true);
    }
  });

  it('is symmetric across all 4096 pairs', () => {
    for (const a of allSquares()) {
      for (const b of allSquares()) {
        expect(between(a, b).equals(between(b, a)), `${squareName(a)} / ${squareName(b)}`).toBe(true);
      }
    }
  });

  it('never holds either end', () => {
    for (const a of allSquares()) {
      for (const b of allSquares()) {
        expect(between(a, b).has(a)).toBe(false);
        expect(between(a, b).has(b)).toBe(false);
      }
    }
  });

  it('holds exactly the squares one step apart', () => {
    for (const a of allSquares()) {
      for (const b of allSquares()) {
        const gap = between(a, b);
        if (gap.isEmpty()) continue;
        expect(gap.size()).toBe(distance(a, b) - 1);
      }
    }
  });
});

describe('ray through two squares', () => {
  it('runs the whole line, both ends included', () => {
    expect(names(ray(s('h1'), s('h5')))).toEqual(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8']);
  });

  it('holds everything that lies between', () => {
    for (const [a, b] of [['h1', 'h5'], ['a1', 'd4'], ['a1', 'h1']] as const) {
      expect(ray(s(a), s(b)).minus(between(s(a), s(b))).has(s(a))).toBe(true);
      expect(between(s(a), s(b)).minus(ray(s(a), s(b))).isEmpty()).toBe(true);
    }
  });

  it('runs the line and nothing else, from the middle of the board', () => {
    // h1/h5 hides a whole class of bug: the opposite ray is off the board
    // there, so a wrong "opposite" direction stays invisible. From d4 it does not.
    expect(names(ray(s('d4'), s('d6')))).toEqual(['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8']);
    expect(names(ray(s('d4'), s('f4')))).toEqual(['a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4']);
    expect(names(ray(s('d4'), s('e5')))).toEqual(['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8']);
  });

  it('gives one and the same line to every square standing on it', () => {
    for (const a of allSquares()) {
      for (const b of allSquares()) {
        const line = ray(a, b);
        if (line.isEmpty()) continue;
        for (const c of line) {
          if (c === a) continue;
          expect(ray(a, c).equals(line), `${squareName(a)} ${squareName(b)} / ${squareName(c)}`).toBe(true);
        }
      }
    }
  });

  it('never holds a square off the line', () => {
    for (const a of allSquares()) {
      for (const b of allSquares()) {
        for (const c of ray(a, b)) {
          if (c === a || c === b) continue;
          expect(areAligned(a, c) && areAligned(b, c), `${squareName(a)}-${squareName(b)}: ${squareName(c)}`).toBe(true);
        }
      }
    }
  });

  it('is empty when the squares do not line up, or are the same', () => {
    expect(ray(s('a1'), s('c2')).isEmpty()).toBe(true);
    expect(ray(s('d4'), s('d4')).isEmpty()).toBe(true);
  });

  it('agrees with areAligned', () => {
    // Anchored on named cases rather than on ray()'s own expression: repeating
    // the body of the function under test proves nothing about the function.
    expect(areAligned(s('h1'), s('h5'))).toBe(true);   // same file
    expect(areAligned(s('d4'), s('f4'))).toBe(true);   // same rank
    expect(areAligned(s('a1'), s('h8'))).toBe(true);   // same diagonal
    expect(areAligned(s('a1'), s('c2'))).toBe(false);  // knight's shape, no line
    expect(areAligned(s('d4'), s('f5'))).toBe(false);
    expect(areAligned(s('d4'), s('d4'))).toBe(false);  // a square is not aligned with itself
    for (const square of allSquares()) {
      expect(areAligned(square, square), squareName(square)).toBe(false);
    }
  });
});

describe('distance', () => {
  it('counts hero steps, not sideways ones', () => {
    // d4 to f6 is two diagonal steps, not four sideways ones.
    expect(distance(s('d4'), s('f6'))).toBe(2);
    expect(distance(s('d4'), s('e5'))).toBe(1);
  });

  it('spans the board in seven steps', () => {
    expect(distance(s('a1'), s('h8'))).toBe(7);
    expect(distance(s('a1'), s('a8'))).toBe(7);
    expect(distance(s('a1'), s('h1'))).toBe(7);
  });

  it('is zero to itself, and symmetric', () => {
    for (const a of allSquares()) {
      expect(distance(a, a)).toBe(0);
      for (const b of allSquares()) {
        expect(distance(a, b)).toBe(distance(b, a));
      }
    }
  });

  it('is one exactly for the neighbors', () => {
    for (const a of allSquares()) {
      for (const b of allSquares()) {
        expect(distance(a, b) === 1).toBe(neighbors(a).has(b));
      }
    }
  });
});

describe('what is a table and what is not', () => {
  // The story says the tables are read, not computed. Four of them are; three
  // functions stay arithmetic, and no test used to pin which was which.
  it('hands back the very same object for the four tables', () => {
    for (const square of allSquares()) {
      expect(neighbors(square)).toBe(neighbors(square));
      expect(orthogonalNeighbors(square)).toBe(orthogonalNeighbors(square));
      for (const direction of DIRECTIONS) {
        expect(rayFrom(square, direction)).toBe(rayFrom(square, direction));
      }
    }
    for (const a of [s('a1'), s('d4'), s('h8')]) {
      for (const b of allSquares()) {
        expect(ray(a, b)).toBe(ray(a, b));
        expect(between(a, b)).toBe(between(a, b));
      }
    }
  });

  it('leaves step, distance and areAligned computed — O(1) arithmetic, no table', () => {
    // Not a flaw: a 4096-entry table would not beat two subtractions. But the
    // story claimed otherwise, so the split is pinned here.
    expect(distance(s('d4'), s('f6'))).toBe(2);
    expect(step(s('d4'), 'n')).toBe(s('d5'));
    expect(areAligned(s('d4'), s('d6'))).toBe(true);
  });
});

describe('the direction lists', () => {
  it('holds eight directions, four of each kind', () => {
    expect(DIRECTIONS).toHaveLength(8);
    expect(ORTHOGONAL).toHaveLength(4);
    expect(DIAGONAL).toHaveLength(4);
    expect([...ORTHOGONAL, ...DIAGONAL].sort()).toEqual([...DIRECTIONS].sort());
  });

  it('walks somewhere different in each direction, from the middle', () => {
    const landed = DIRECTIONS.map((d) => step(s('d4'), d));
    expect(new Set(landed).size).toBe(DIRECTIONS.length);
  });
});

describe('within — the squares a hero reaches in so many steps of his own (3.17)', () => {
  const sorted = (set: { squares(): number[] }) => set.squares().map(squareName).sort();

  it('is exactly `neighbors` at one step, and the two never drift apart', () => {
    for (const name of ['d4', 'a1', 'h8', 'd1', 'a4']) {
      const square = squareFromName(name);
      expect(sorted(within(square, 1)), name).toEqual(sorted(neighbors(square)));
    }
  });

  it('counts the way a hero walks, so two steps is a block and not a star', () => {
    // Written in clear: these four numbers are what the mate was measured
    // against when the Mage's range was settled at two and not three (3.17).
    expect(within(squareFromName('d4'), 2).squares()).toHaveLength(24); // the middle
    expect(within(squareFromName('d1'), 2).squares()).toHaveLength(14); // an edge
    expect(within(squareFromName('a1'), 2).squares()).toHaveLength(8); // a corner
    expect(within(squareFromName('d4'), 3).squares()).toHaveLength(48); // why three was refused
  });

  it('reaches nothing at all below one step', () => {
    expect(within(squareFromName('d4'), 0).squares()).toEqual([]);
    expect(within(squareFromName('d4'), -1).squares()).toEqual([]);
  });

  it('never holds the square it starts from', () => {
    const d4 = squareFromName('d4');
    expect(within(d4, 2).has(d4)).toBe(false);
  });
});
