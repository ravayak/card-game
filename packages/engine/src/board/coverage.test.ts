import { describe, expect, it } from 'vitest';

import { LOWER, UPPER } from './board';
import { SquareSet } from './square-set';
import {
  CONE,
  CROSS,
  FORWARD_DIAGONALS,
  NOTHING,
  RAY,
  SHAPES,
  STAR,
  type Shape,
  coveredFrom,
  needsFacing,
} from './coverage';
import { DIRECTIONS, neighbors, orthogonalNeighbors } from './geometry';
import { parsePosition } from './notation';
import { allSquares, fileOf, rankOf, squareFromName, squareName, squareOf } from './square';

const s = squareFromName;
const at = (text: string) => parsePosition(text);
const empty = at('');
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();

describe('the blind spot — the principle the whole card set rests on', () => {
  it('covers the four squares up the file, and nothing else on the whole board', () => {
    const covered = coveredFrom(empty, s('h2'), { shape: RAY, range: 4, facing: 'n' });

    expect(names(covered)).toEqual(['h3', 'h4', 'h5', 'h6']);

    // Said the other way round: 60 of the 64 squares are safe from this archer.
    expect(covered.size()).toBe(4);
    for (const square of allSquares()) {
      if (!['h3', 'h4', 'h5', 'h6'].includes(squareName(square))) {
        expect(covered.has(square), squareName(square)).toBe(false);
      }
    }
  });

  it('leaves the flank open — a melee unit walks up the next file untouched', () => {
    const covered = coveredFrom(empty, s('h2'), { shape: RAY, range: 4, facing: 'n' });
    for (const safe of ['g2', 'g3', 'g4', 'g5', 'g6']) {
      expect(covered.has(s(safe)), safe).toBe(false);
    }
  });

  it('never covers the square the unit stands on', () => {
    for (const shape of SHAPES) {
      const facing = needsFacing(shape) ? { facing: 'n' as const } : {};
      expect(coveredFrom(empty, s('d4'), { shape, range: 4, ...facing }).has(s('d4')), shape).toBe(false);
    }
  });
});

describe('what stops a ray', () => {
  const archer = 'h2:archer@lower';
  const upTheFile = { shape: RAY, range: 4, facing: 'n' } as const;

  it('stops on the obstacle, and covers it — one shoots at it, not through it', () => {
    const covered = coveredFrom(at(`${archer} h4:wall@upper`), s('h2'), upTheFile);
    expect(names(covered)).toEqual(['h3', 'h4']); // h4 included, h5 and h6 not
  });

  it('is stopped by a unit of either camp', () => {
    for (const side of [LOWER, UPPER]) {
      const covered = coveredFrom(at(`${archer} h4:body@${side}`), s('h2'), upTheFile);
      expect(names(covered), side).toEqual(['h3', 'h4']);
    }
  });

  it('stops SHORT of cover — the ground that stops a ray hides whoever is on it', () => {
    // A walled ground stops everyone; a wood stops nobody. Both are cover.
    for (const ground of ['blocks-all+blocks-sight', 'blocks-sight']) {
      const covered = coveredFrom(at(`${archer} h4:${ground}`), s('h2'), upTheFile);
      expect(names(covered), ground).toEqual(['h3']); // h4 is cover, two steps away: not reached
    }
  });

  it('covers the cover right beside it — one sees what is next to oneself', () => {
    for (const ground of ['blocks-all+blocks-sight', 'blocks-sight']) {
      const covered = coveredFrom(at(`${archer} h3:${ground}`), s('h2'), upTheFile);
      expect(names(covered), ground).toEqual(['h3']); // covered, and the ray stops there
    }
  });

  it('does not reach a unit hiding in cover — but a neighbour does', () => {
    const hidden = `${archer} h4:blocks-sight h4:body@upper`;
    expect(names(coveredFrom(at(hidden), s('h2'), upTheFile))).toEqual(['h3']);

    // The same wood, the same body, a melee unit right beside it.
    const beside = coveredFrom(at(hidden), s('h3'), { shape: RAY, range: 4, facing: 'n' });
    expect(names(beside)).toEqual(['h4']);
  });

  it('goes straight through ground that bars one camp and stops no arrow', () => {
    // The trap: barring feet lives in blocksMovement, stopping arrows in
    // blocksSight. Reading the wrong mask would stop the ray here, and nowhere
    // else. A **fortress** does both since 3.9 — this ground does only the first.
    const covered = coveredFrom(at(`${archer} h4:blocks-upper`), s('h2'), upTheFile);
    expect(names(covered)).toEqual(['h3', 'h4', 'h5', 'h6']);
  });

  it('goes through a ravine — nobody crosses it, arrows fly over', () => {
    const covered = coveredFrom(at(`${archer} h4:blocks-all`), s('h2'), upTheFile);
    expect(names(covered)).toEqual(['h3', 'h4', 'h5', 'h6']);
  });

  it('goes through a marsh, which only costs', () => {
    const covered = coveredFrom(at(`${archer} h4:cost-3`), s('h2'), upTheFile);
    expect(names(covered)).toEqual(['h3', 'h4', 'h5', 'h6']);
  });

  it('stops on the first obstacle, not the nearest one it likes', () => {
    const covered = coveredFrom(at(`${archer} h3:first@upper h5:second@upper`), s('h2'), upTheFile);
    expect(names(covered)).toEqual(['h3']);
  });
});

describe('the six shapes of the catalogue give the figures it announces', () => {
  const cases: Array<[string, Shape, number, string[]]> = [
    ['a straight ray — archer, range 4, controls 4', RAY, 4, ['d5', 'd6', 'd7', 'd8']],
    ['two forward diagonals — slinger, range 3, controls 6', FORWARD_DIAGONALS, 3, ['a7', 'b6', 'c5', 'e5', 'f6', 'g7']],
    ['a cone — arquebus, range 2, controls 6', CONE, 2, ['b6', 'c5', 'd5', 'd6', 'e5', 'f6']],
  ];

  for (const [title, shape, range, expected] of cases) {
    it(title, () => {
      expect(names(coveredFrom(empty, s('d4'), { shape, range, facing: 'n' }))).toEqual(expected.sort());
    });
  }

  it('a short cross — sentinel, range 2, controls 8', () => {
    expect(names(coveredFrom(empty, s('d4'), { shape: CROSS, range: 2 }))).toEqual(
      ['b4', 'c4', 'd2', 'd3', 'd5', 'd6', 'e4', 'f4'].sort(),
    );
  });

  it('orthogonal melee is the cross at range 1 — pikeman, controls 4', () => {
    const covered = coveredFrom(empty, s('d4'), { shape: CROSS, range: 1 });
    expect(covered.size()).toBe(4);
    expect(covered.equals(orthogonalNeighbors(s('d4')))).toBe(true);
  });

  it('wide melee is the star at range 1 — halberdier, controls 8', () => {
    const covered = coveredFrom(empty, s('d4'), { shape: STAR, range: 1 });
    expect(covered.size()).toBe(8);
    expect(covered.equals(neighbors(s('d4')))).toBe(true);
  });

  it('gives shape × range squares on an open board, for every shape', () => {
    const rays: Record<string, number> = { [RAY]: 1, [FORWARD_DIAGONALS]: 2, [CONE]: 3, [CROSS]: 4, [STAR]: 8 };
    for (const [shape, count] of Object.entries(rays)) {
      const facing = needsFacing(shape as Shape) ? { facing: 'n' as const } : {};
      const covered = coveredFrom(empty, s('d4'), { shape: shape as Shape, range: 3, ...facing });
      expect(covered.size(), shape).toBe(count * 3);
    }
  });
});

describe('the edge of the board cuts the shape', () => {
  it('gives three squares, not four, when the file runs out', () => {
    expect(names(coveredFrom(empty, s('h5'), { shape: RAY, range: 4, facing: 'n' }))).toEqual(['h6', 'h7', 'h8']);
  });

  it('gives nothing at all when the ray points off the board', () => {
    expect(coveredFrom(empty, s('h5'), { shape: RAY, range: 4, facing: 'e' }).isEmpty()).toBe(true);
  });

  it('leaves a corner star with three squares', () => {
    expect(names(coveredFrom(empty, s('a1'), { shape: STAR, range: 1 }))).toEqual(['a2', 'b1', 'b2']);
  });
});

describe('the facing', () => {
  it('gives eight different sets, one per direction', () => {
    const drawn = DIRECTIONS.map((facing) => names(coveredFrom(empty, s('d4'), { shape: RAY, range: 3, facing })).join());
    expect(new Set(drawn).size).toBe(8);
  });

  it('sweeps exactly what a star covers, once the eight are put together', () => {
    let swept = coveredFrom(empty, s('d4'), { shape: RAY, range: 3, facing: 'n' });
    for (const facing of DIRECTIONS) swept = swept.union(coveredFrom(empty, s('d4'), { shape: RAY, range: 3, facing }));

    expect(swept.equals(coveredFrom(empty, s('d4'), { shape: STAR, range: 3 }))).toBe(true);
  });

  it('is symmetric — no shape is left-handed or right-handed', () => {
    // This is what makes the sign of a turn unobservable: reading the turns
    // clockwise or anticlockwise gives the same rays. Add an asymmetric shape
    // and this test fails, which is exactly when the convention starts to matter.
    const mirrored = (origin: number, square: number) =>
      squareOf(2 * fileOf(origin) - fileOf(square), rankOf(square));

    // Derived from needsFacing, never listed by hand: a shape added tomorrow is
    // covered by this test the day it is added, which is the whole point.
    const directional = SHAPES.filter(needsFacing);
    expect(directional.length).toBeGreaterThan(0);

    for (const shape of directional) {
      const covered = coveredFrom(empty, s('d4'), { shape, range: 3, facing: 'n' });
      const flipped = covered.squares().map((square) => mirrored(s('d4'), square));

      expect(names(covered), shape).toEqual([...flipped].map(squareName).sort());
    }
  });

  it('is needed by the three directional shapes, and refused by the three others', () => {
    expect(SHAPES.filter(needsFacing)).toEqual([RAY, FORWARD_DIAGONALS, CONE]);
    expect(SHAPES.filter((shape) => !needsFacing(shape))).toEqual([CROSS, STAR, NOTHING]);
  });

  it('covers every shape there is, whichever way the list grows', () => {
    // The three tests above and below split SHAPES on needsFacing. This one
    // pins that the split is exhaustive, so no shape can slip between them.
    expect([...SHAPES.filter(needsFacing), ...SHAPES.filter((shape) => !needsFacing(shape))].sort()).toEqual(
      [...SHAPES].sort(),
    );
  });
});

describe('covering nothing', () => {
  it('is what the `nothing` shape does, at any range', () => {
    for (const range of [0, 1, 4, 99]) {
      expect(coveredFrom(empty, s('d4'), { shape: NOTHING, range }).isEmpty(), `range ${range}`).toBe(true);
    }
  });

  it('is what any shape does at range 0', () => {
    for (const shape of SHAPES) {
      const facing = needsFacing(shape) ? { facing: 'n' as const } : {};
      expect(coveredFrom(empty, s('d4'), { shape, range: 0, ...facing }).isEmpty(), shape).toBe(true);
    }
  });
});

describe('what it refuses', () => {
  it('refuses a shape it does not know', () => {
    expect(() => coveredFrom(empty, s('d4'), { shape: 'disk' as Shape, range: 2 })).toThrow(
      /unknown shape: disk \(expected ray, forwardDiagonals, cone, cross, star, nothing\)/,
    );
  });

  it('refuses a shape that happens to be a property of every object', () => {
    // `toString` is a key of Object.prototype: looking the table up by key
    // would hand back a function and fail later, with an unreadable message.
    for (const name of ['toString', 'constructor', 'hasOwnProperty', '__proto__']) {
      expect(() => coveredFrom(empty, s('d4'), { shape: name as Shape, range: 2 }), name).toThrow(
        new RegExp(`unknown shape: ${name.replace(/\$/g, '')}`),
      );
    }
  });

  it('refuses a directional shape with no facing', () => {
    for (const shape of SHAPES.filter(needsFacing)) {
      expect(() => coveredFrom(empty, s('d4'), { shape, range: 2 }), shape).toThrow(/needs a facing/);
    }
  });

  it('refuses a facing on a shape that would silently give other squares', () => {
    for (const shape of SHAPES.filter((shape) => !needsFacing(shape))) {
      expect(() => coveredFrom(empty, s('d4'), { shape, range: 2, facing: 'ne' }), shape).toThrow(/takes no facing/);
    }
  });

  it('refuses a facing that is not a direction', () => {
    expect(() => coveredFrom(empty, s('d4'), { shape: RAY, range: 2, facing: 'up' as never })).toThrow(
      /not a direction: up/,
    );
  });

  it('refuses a range that is not a whole number, zero or more', () => {
    for (const range of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => coveredFrom(empty, s('d4'), { shape: CROSS, range }), `${range}`).toThrow(/not a range/);
    }
  });

  it('refuses a square that is not one, even when no ray is ever walked', () => {
    // With `nothing`, or at range 0, not a single step is taken — so `step`
    // never runs and cannot refuse in its place. Only the guard can.
    for (const square of [-1, 64, 1.5]) {
      expect(() => coveredFrom(empty, square, { shape: NOTHING, range: 4 }), `nothing ${square}`).toThrow(
        /not a square/,
      );
      expect(() => coveredFrom(empty, square, { shape: CROSS, range: 0 }), `range 0 ${square}`).toThrow(
        /not a square/,
      );
      for (const shape of SHAPES) {
        const facing = needsFacing(shape) ? { facing: 'n' as const } : {};
        expect(() => coveredFrom(empty, square, { shape, range: 2, ...facing }), shape).toThrow(/not a square/);
      }
    }
  });
});

describe('the escape squares a hero has, position by position', () => {
  /**
   * Everything here is coverage only: which squares the attacker holds. Saying
   * "this is mate" needs the check rule and the search over the defender's own
   * turn, which is story 1.8, and the full battery of positions is story 1.9.
   * What is pinned here is the half that geometry alone decides.
   */

  /** The five squares a hero on h5 could step onto. */
  const ESCAPES_FROM_H5 = ['g4', 'g5', 'g6', 'h4', 'h6'];

  /** What the attacker holds, hero taken off the board first (PRD §4.2). */
  const heldAgainst = (position: string, hero: string, shooters: Array<[string, Parameters<typeof coveredFrom>[2]]>) => {
    const board = at(position).withoutUnit(s(hero));
    return shooters.reduce((held, [from, shape]) => held.union(coveredFrom(board, s(from), shape)), SquareSet.empty());
  };

  it('closes all five from the edge, with two units and neither of them adjacent', () => {
    // PRD §4.5 — the reference mate.
    const held = heldAgainst('h5:hero@upper f5:melee@lower h2:archer@lower', 'h5', [
      ['f5', { shape: STAR, range: 1 }],
      ['h2', { shape: RAY, range: 4, facing: 'n' }],
    ]);

    for (const escape of ESCAPES_FROM_H5) expect(held.has(s(escape)), escape).toBe(true);
    expect(held.has(s('h5'))).toBe(true); // and the hero's own square: that is the check
  });

  it('leaves h6 open if the archer stands one square lower', () => {
    const held = heldAgainst('h5:hero@upper f5:melee@lower h1:archer@lower', 'h5', [
      ['f5', { shape: STAR, range: 1 }],
      ['h1', { shape: RAY, range: 4, facing: 'n' }],
    ]);

    expect(held.has(s('h6'))).toBe(false); // five steps away, and the range is four
    expect(held.has(s('h4'))).toBe(true);
  });

  it('closes far less in the middle of the board — the edge is what kills', () => {
    // The same two units around a hero on d4, which has eight escapes, not five.
    const position = at('d4:hero@upper c4:melee@lower d1:archer@lower');
    const board = position.withoutUnit(s('d4'));
    const held = coveredFrom(board, s('c4'), { shape: STAR, range: 1 }).union(
      coveredFrom(board, s('d1'), { shape: RAY, range: 4, facing: 'n' }),
    );

    const escapes = ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'];
    expect(escapes.filter((square) => held.has(s(square)))).toEqual(['c3', 'c5', 'd3', 'd5']);

    // Three of the eight stay wide open: e3, e4, e5. The hero walks out.
    for (const open of ['e3', 'e4', 'e5']) expect(held.has(s(open)), open).toBe(false);
  });

  it('closes a square by standing on it, which coverage alone never shows', () => {
    // c4 is not *covered* — a unit never covers the square it stands on — and it
    // is still closed to the hero, because something is standing there (PRD §4.2).
    // Closed and covered are two different questions; this is why 1.7 exists.
    const position = at('d4:hero@upper c4:melee@lower');
    const held = coveredFrom(position.withoutUnit(s('d4')), s('c4'), { shape: STAR, range: 1 });

    expect(held.has(s('c4'))).toBe(false);
    expect(position.occupied().has(s('c4'))).toBe(true);
  });

  it('needs one more unit against a hero whose own guard can be swapped with — PRD §5.2', () => {
    // A thief on h5 with guards on g5 and h6 trades places with one of them, so
    // his own guards never cage him: h6 must be *covered*, not merely occupied.
    const position = 'h5:hero@upper g5:guard-a@upper h6:guard-b@upper h1:archer@lower f6:melee-a@lower f3:melee-b@lower';
    const withoutThief = at(position).withoutUnit(s('h5'));

    const held = coveredFrom(withoutThief, s('h1'), { shape: RAY, range: 4, facing: 'n' })
      .union(coveredFrom(withoutThief, s('f6'), { shape: STAR, range: 1 }))
      .union(coveredFrom(withoutThief, s('f3'), { shape: STAR, range: 1 }));

    expect(held.has(s('h5'))).toBe(true); // check: four steps from h1
    expect(held.has(s('h4'))).toBe(true);
    for (const escape of ['g4', 'g5', 'g6']) expect(held.has(s(escape)), escape).toBe(true);

    expect(held.has(s('h6'))).toBe(false); // occupied by his own guard, but not covered
    expect(held.union(coveredFrom(withoutThief, s('g7'), { shape: STAR, range: 1 })).has(s('h6'))).toBe(true);
  });

  it('closes nothing behind a wall the attacker put up himself', () => {
    const held = heldAgainst('h5:hero@upper h2:archer@lower h3:blocks-all+blocks-sight', 'h5', [
      ['h2', { shape: RAY, range: 4, facing: 'n' }],
    ]);

    expect(held.has(s('h3'))).toBe(true); // the wall itself is covered
    for (const behind of ['h4', 'h5', 'h6']) expect(held.has(s(behind)), behind).toBe(false);
  });

  it('shoots straight through ground that bars a camp and stops no arrow', () => {
    // ⚠️ **Not a fortress** (3.9): one stops arrows too. This ground only bars
    // feet, and that is what the test is about.
    const held = heldAgainst('h5:hero@upper h2:archer@lower h3:blocks-upper', 'h5', [
      ['h2', { shape: RAY, range: 4, facing: 'n' }],
    ]);

    for (const square of ['h3', 'h4', 'h5', 'h6']) expect(held.has(s(square)), square).toBe(true);
  });

  it('closes a corner with the same two units — three escapes instead of five', () => {
    const held = heldAgainst('h8:hero@upper f7:melee@lower h5:archer@lower', 'h8', [
      ['f7', { shape: STAR, range: 1 }],
      ['h5', { shape: RAY, range: 4, facing: 'n' }],
    ]);

    for (const escape of ['g7', 'g8', 'h7']) expect(held.has(s(escape)), escape).toBe(true);
    expect(held.has(s('h8'))).toBe(true); // check
  });

  it('is not closed by a friendly shooter facing the wrong way', () => {
    const held = heldAgainst('h5:hero@upper f5:melee@lower h2:archer@lower', 'h5', [
      ['f5', { shape: STAR, range: 1 }],
      ['h2', { shape: RAY, range: 4, facing: 's' }], // pivoted away
    ]);

    for (const open of ['h4', 'h6']) expect(held.has(s(open)), open).toBe(false);
  });
});

describe('the reference mate of the PRD §4.5', () => {
  const position = 'h5:hero@upper f5:melee@lower h2:archer@lower';
  const upTheFile = { shape: RAY, range: 4, facing: 'n' } as const;

  it('gives check: the archer reaches the hero, and stops on him', () => {
    const covered = coveredFrom(at(position), s('h2'), upTheFile);

    expect(covered.has(s('h5'))).toBe(true); // check
    expect(names(covered)).toEqual(['h3', 'h4', 'h5']); // and h6 is behind him
  });

  it('closes h6 too, once the hero is taken off the board (§4.2)', () => {
    const withoutHero = at(position).withoutUnit(s('h5'));
    const covered = coveredFrom(withoutHero, s('h2'), upTheFile);

    expect(names(covered)).toEqual(['h3', 'h4', 'h5', 'h6']);
  });

  it('would leave h6 open from h1 — which is why the archer stands on h2', () => {
    const fromH1 = at('h5:hero@upper f5:melee@lower h1:archer@lower').withoutUnit(s('h5'));
    const covered = coveredFrom(fromH1, s('h1'), upTheFile);

    expect(names(covered)).toEqual(['h2', 'h3', 'h4', 'h5']);
    expect(covered.has(s('h6'))).toBe(false); // out of range: five steps, not four
  });

  it('closes the hero five escapes between the two units', () => {
    const board = at(position).withoutUnit(s('h5'));
    const melee = coveredFrom(board, s('f5'), { shape: STAR, range: 1 });
    const archer = coveredFrom(board, s('h2'), upTheFile);
    const closed = melee.union(archer);

    for (const escape of ['g4', 'g5', 'g6', 'h4', 'h6']) {
      expect(closed.has(s(escape)), escape).toBe(true);
    }
  });
});
