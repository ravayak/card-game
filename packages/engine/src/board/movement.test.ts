import { describe, expect, it } from 'vitest';

import { Board, IN_LINE, LOWER, MOVE_KINDS, UPPER, type Unit, WALKS } from './board';
import { reachableFrom } from './movement';
import { parsePosition } from './notation';
import { squareFromName, squareName } from './square';

const s = squareFromName;
const at = (text: string) => parsePosition(text);

/** The unit standing there, on the board that text describes. */
const read = (text: string, square: string): { board: Board; unit: Unit } => {
  const board = at(text);
  const unit = board.unitAt(s(square));
  if (unit === undefined) throw new Error(`no unit on ${square} in "${text}"`);
  return { board, unit };
};

const walksTo = (text: string, square: string): string[] => {
  const { board, unit } = read(text, square);
  return reachableFrom(unit, board).squares().map(squareName).sort();
};

describe('on a bare board, every square costs one', () => {
  it('walks one ring per point', () => {
    // 8, then 16 more, then 24 more: the rings around a square with room on
    // every side. Pinned on the numbers, not on a formula the code also knows.
    expect(walksTo('d4:pike@lower/move-1', 'd4')).toHaveLength(8);
    expect(walksTo('d4:pike@lower/move-2', 'd4')).toHaveLength(24);
    expect(walksTo('d4:pike@lower/move-3', 'd4')).toHaveLength(48);
  });

  it('walks the eight directions, diagonals included and at the same price', () => {
    expect(walksTo('d4:pike@lower/move-1', 'd4')).toEqual([
      'c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5',
    ]);
  });

  it('has less room in a corner', () => {
    expect(walksTo('a1:pike@lower/move-1', 'a1')).toEqual(['a2', 'b1', 'b2']);
    expect(walksTo('a1:pike@lower/move-2', 'a1')).toHaveLength(8);
  });

  it('has five neighbours against an edge, and never steps off it', () => {
    // Between the corner's three and the middle's eight. Each of the four
    // edges, because a walk that ran off one side would only run off that one.
    expect(walksTo('a4:pike@lower/move-1', 'a4')).toEqual(['a3', 'a5', 'b3', 'b4', 'b5']);
    expect(walksTo('h4:pike@lower/move-1', 'h4')).toEqual(['g3', 'g4', 'g5', 'h3', 'h5']);
    expect(walksTo('d1:pike@lower/move-1', 'd1')).toEqual(['c1', 'c2', 'd2', 'e1', 'e2']);
    expect(walksTo('d8:pike@lower/move-1', 'd8')).toEqual(['c7', 'c8', 'd7', 'e7', 'e8']);
  });

  it('stops at the board, however many points are left', () => {
    expect(walksTo('d4:pike@lower/move-99', 'd4')).toHaveLength(63);
  });

  it('never gives back the square it starts on', () => {
    for (const points of ['move-1', 'move-4', 'move-99']) {
      expect(walksTo(`d4:pike@lower/${points}`, 'd4'), points).not.toContain('d4');
    }
  });
});

describe('a unit that does not move', () => {
  it('reaches nothing with a speed of zero', () => {
    expect(walksTo('d4:tower@lower/move-0', 'd4')).toEqual([]);
  });

  it('reaches nothing when no speed is written at all', () => {
    // Same reading as the coverage: what is not written is not there.
    expect(walksTo('d4:tower@lower/cross:1', 'd4')).toEqual([]);
  });
});

describe('what a square costs is the price of LEAVING it', () => {
  it('is paid on departure, so the ground underfoot is what counts', () => {
    // Settled 2026-09-26: the mud holds whoever stepped into it.
    const onBareGround = walksTo('d4:pike@lower/move-2', 'd4');
    const standingInAMarsh = walksTo('d4:pike@lower/move-2 d4:cost-2', 'd4');

    // From bare ground, two points reach the ring of two. From a marsh, the
    // first step eats both points, so only the eight neighbours are left.
    expect(onBareGround).toHaveLength(24);
    expect(standingInAMarsh).toHaveLength(8);
  });

  it('costs nothing more to step INTO a marsh — one point is enough', () => {
    expect(walksTo('d4:pike@lower/move-1 d5:cost-2', 'd4')).toContain('d5');
    expect(walksTo('d4:pike@lower/move-1 d5:cost-2', 'd4')).toHaveLength(8);
  });

  it('costs two to step OUT of one, so one point is not enough', () => {
    expect(walksTo('d4:pike@lower/move-1 d4:cost-2', 'd4')).toEqual([]);
    expect(walksTo('d4:pike@lower/move-2 d4:cost-2', 'd4')).toHaveLength(8);
  });

  it('walks OUT of dear ground and on, when there are points left', () => {
    // Two points buy the way out of the marsh, the third buys one square more —
    // and from a2 there are two of them, a3 and b3.
    const corridor = 'a1:pike@lower/move-3 a1:cost-2 b1:blocks-all b2:blocks-all';

    expect(walksTo(corridor, 'a1')).toEqual(['a2', 'a3', 'b3']);
  });

  it('tells ground at three from ground at two', () => {
    // The same corridor, the same three points. Leaving at 2 leaves one point
    // to spend; at 3 it leaves none; at 4 the unit cannot leave at all.
    const corridor = (cost: string) => `a1:pike@lower/move-3 a1:${cost} b1:blocks-all b2:blocks-all`;

    expect(walksTo(corridor('cost-2'), 'a1')).toEqual(['a2', 'a3', 'b3']);
    expect(walksTo(corridor('cost-3'), 'a1')).toEqual(['a2']);
    expect(walksTo(corridor('cost-4'), 'a1')).toEqual([]);
  });

  it('spends the way out and stops there when nothing is left', () => {
    const corridor = 'a1:pike@lower/move-2 a1:cost-2 b1:blocks-all b2:blocks-all';

    expect(walksTo(corridor, 'a1')).toEqual(['a2']);
    expect(walksTo('a1:pike@lower/move-1 a1:cost-2 b1:blocks-all b2:blocks-all', 'a1')).toEqual([]);
  });
});

describe('the cheapest way wins — the trap of this story', () => {
  it('finds a square through the long way round when the short way costs too much', () => {
    // c3 is a marsh, and it is the FIRST neighbour looked at (squares are
    // numbered from a1 up). Through it, c2 costs 2 + 1 = 3, over budget.
    // Round by d3 it costs 1 + 1 = 2, and it is reachable.
    //
    // Marking a square at the price of the first way found leaves c2 out for
    // ever. On a bare board the mistake is invisible, because every way costs
    // the same — it takes ground with different prices to show it.
    const roundabout = 'd4:pike@lower/move-2 c3:cost-2';

    expect(walksTo(roundabout, 'd4')).toContain('c2');
    expect(walksTo(roundabout, 'd4')).toContain('b3'); // by c4, not by c3
    expect(walksTo(roundabout, 'd4')).not.toContain('b2'); // no way under 3
  });

  it('walks ON from a square once a cheaper way to it turns up', () => {
    // This is the one that matters, and the two above do not catch it.
    //
    // Three points, a marsh on c3. c2 can be had two ways: through the marsh
    // for 3, or round by d3 for 2. Both fit the budget, so a walk that marks a
    // square at the price of the first way found keeps c2 at 3 — and then b1,
    // one step further, costs 4 and is lost.
    //
    // The right answer holds c2 at 2, so b1 costs 3 and is reachable. If this
    // test is green while the ones above are too, the cheapest way really wins.
    const roundabout = 'd4:pike@lower/move-3 c3:cost-2';

    expect(walksTo(roundabout, 'd4')).toContain('c2'); // at 2, not at 3
    expect(walksTo(roundabout, 'd4')).toContain('b1'); // only if c2 cost 2
    expect(walksTo(roundabout, 'd4')).toContain('a2'); // by c4, b3, a2
  });

  it('gives the same answer wherever the dear ground sits', () => {
    // The same shape turned half round: e5 is the LAST neighbour looked at
    // where c3 was the first, and e6 stands to e5 as c2 stood to c3 — two ways
    // in, one of them through the marsh. An order-dependent walk would answer
    // one of these two right and the other wrong.
    const mirrored = 'd4:pike@lower/move-2 e5:cost-2';

    expect(walksTo(mirrored, 'd4')).toContain('e6'); // by d5, not by e5
    expect(walksTo(mirrored, 'd4')).toContain('f5'); // by e4
    expect(walksTo(mirrored, 'd4')).not.toContain('f6'); // e5 is its only way in

    // 8 in the first ring, 16 in the second, less the one square whose only
    // way in is through the marsh — b2 in one, f6 in the other.
    expect(walksTo('d4:pike@lower/move-2 c3:cost-2', 'd4')).toHaveLength(23);
    expect(walksTo(mirrored, 'd4')).toHaveLength(23);
  });
});

describe('nobody is walked through', () => {
  it('is closed by a friend and by an enemy alike', () => {
    const between = 'd4:pike@lower/move-1 c4:friend@lower d3:foe@upper';

    expect(walksTo(between, 'd4')).toEqual(['c3', 'c5', 'd5', 'e3', 'e4', 'e5']);
  });

  it('cannot be passed through, not only stood on', () => {
    // Eight bodies around him: he has all his points and nowhere at all.
    const walled =
      'd4:pike@lower/move-4 c3:a@lower c4:b@lower c5:c@lower d3:d@lower' +
      ' d5:e@lower e3:f@lower e4:g@lower e5:h@lower';

    expect(walksTo(walled, 'd4')).toEqual([]);
  });
});

describe('ground that bars the way', () => {
  it('closes the square for the camp it bars', () => {
    expect(walksTo('d4:pike@lower/move-1 d5:blocks-lower', 'd4')).not.toContain('d5');
    expect(walksTo('d4:pike@lower/move-1 d5:blocks-all', 'd4')).not.toContain('d5');
  });

  it('leaves his own fortress open', () => {
    // blocks-upper bars the UPPER camp, so it is the lower camp's fortress.
    expect(walksTo('d4:pike@lower/move-1 d5:blocks-upper', 'd4')).toContain('d5');
  });

  it('is not passed through either', () => {
    const shutIn =
      'a1:pike@lower/move-4 a2:blocks-all b1:blocks-all b2:blocks-all';

    expect(walksTo(shutIn, 'a1')).toEqual([]);
  });
});

describe('what it promises, the board accepts', () => {
  it('never gives a square the board would refuse to put him on', () => {
    // The check that was missing from story 1.8, applied here from the start.
    const POSITIONS: Array<[string, string]> = [
      ['d4:pike@lower/move-2 c3:cost-2 e5:blocks-lower d5:friend@lower', 'd4'],
      ['a1:pike@lower/move-3 a2:cost-2 b2:foe@upper', 'a1'],
      ['h8:pike@upper/move-2 h7:blocks-lower g8:cost-3', 'h8'],
    ];

    for (const [position, where] of POSITIONS) {
      const { board, unit } = read(position, where);
      const squares = reachableFrom(unit, board).squares();

      expect(squares.length, position).toBeGreaterThan(0);
      for (const square of squares) {
        expect(
          () => board.withoutUnit(unit.square).withUnit({ ...unit, square }),
          `${position} → ${squareName(square)}`,
        ).not.toThrow();
      }
    }
  });
});

describe('what it refuses', () => {
  it('refuses a unit read off another board', () => {
    const { unit } = read('d4:pike@lower/move-2', 'd4');
    const elsewhere = at('h8:someone@upper');

    expect(() => reachableFrom(unit, elsewhere)).toThrow(
      'unit pike does not stand on this board: nothing of that name and camp is on d4',
    );
  });

  it('refuses a unit whose camp is not the one standing there', () => {
    // Not a nicety: what bars the way depends on the camp. Told the wrong one,
    // the walk would let a unit into the fortress that stops its real camp.
    const board = at('d4:pike@lower/move-1 d5:blocks-lower');
    const lying: Unit = { id: 'pike', side: UPPER, square: s('d4'), speed: 1 };

    expect(walksTo('d4:pike@lower/move-1 d5:blocks-lower', 'd4')).not.toContain('d5');
    expect(() => reachableFrom(lying, board)).toThrow(
      'unit pike does not stand on this board: nothing of that name and camp is on d4',
    );
  });

  it('refuses a speed that is not a whole number, zero or more', () => {
    const board = at('d4:pike@lower');
    const backwards: Unit = { id: 'pike', side: LOWER, square: s('d4'), speed: -1 };
    const halfway: Unit = { id: 'pike', side: LOWER, square: s('d4'), speed: 1.5 };

    expect(() => reachableFrom(backwards, board)).toThrow(
      'unit pike has a speed of -1: expected a whole number, zero or more',
    );
    expect(() => reachableFrom(halfway, board)).toThrow('has a speed of 1.5');
  });

  it('refuses a square that is not on the board', () => {
    const board = at('d4:pike@lower');
    const nowhere: Unit = { id: 'pike', side: UPPER, square: 99, speed: 1 };

    expect(() => reachableFrom(nowhere, board)).toThrow(/not a square: 99/);
  });
});

describe('the two ways of going from one square to another (3.3)', () => {
  it('are these two, and no others', () => {
    // Written in clear: a way lost from the list turns this red.
    expect([...MOVE_KINDS]).toEqual(['walk', 'line']);
    expect(WALKS).toBe('walk');
    expect(IN_LINE).toBe('line');
  });

  it('are both employed by a unit of the tests — neither is decoration', () => {
    // `walk` is what a unit does when its card says nothing, so it is never
    // written down: the pike above walks, the rider below goes in a line.
    expect(parsePosition('d4:pike@lower/move-1').unitAt(s('d4'))?.moves).toBeUndefined();
    expect(parsePosition('d4:rider@lower/move-3/line').unitAt(s('d4'))?.moves).toBe(IN_LINE);
  });
});

describe('a unit that goes in a line — the Rider (3.3)', () => {
  it('goes straight ahead in the eight directions, up to its speed', () => {
    // Three squares in each of the eight directions from d4, and not one square
    // off the lines: twenty-four, because from d4 every direction has room.
    expect(walksTo('d4:rider@lower/move-3/line', 'd4')).toEqual([
      'a1', 'a4', 'a7', 'b2', 'b4', 'b6', 'c3', 'c4', 'c5',
      'd1', 'd2', 'd3', 'd5', 'd6', 'd7',
      'e3', 'e4', 'e5', 'f2', 'f4', 'f6', 'g1', 'g4', 'g7',
    ]);
  });

  it('jumps over a body, friend or enemy', () => {
    // A pike right in front of it, and an orc behind that: it lands past both.
    const packed = 'd4:rider@lower/move-3/line d5:pike@lower d6:orc@upper';
    const landings = walksTo(packed, 'd4');

    expect(landings).toContain('d7');
    // And it does not land ON them.
    expect(landings).not.toContain('d5');
    expect(landings).not.toContain('d6');
  });

  it('jumps over walled ground, and over a fortress', () => {
    const barred = 'd5:blocks-all d6:blocks-upper d4:rider@lower/move-3/line';

    expect(walksTo(barred, 'd4')).toContain('d7');
  });

  it('does not land on ground that bars its camp', () => {
    // Walled ground stops everybody, a fortress stops the camp it is not.
    expect(walksTo('d5:blocks-all d4:rider@lower/move-3/line', 'd4')).not.toContain('d5');
    expect(walksTo('d5:blocks-lower d4:rider@lower/move-3/line', 'd4')).not.toContain('d5');
    // The same fortress is open to the camp it belongs to.
    expect(walksTo('d5:blocks-upper d4:rider@lower/move-3/line', 'd4')).toContain('d5');
  });

  it('never turns: three squares in ONE direction, and nothing beside them', () => {
    const landings = walksTo('d4:rider@lower/move-3/line', 'd4');

    // Two north then one east would be e6 — a walk of 3 reaches it, a line does not.
    expect(landings).not.toContain('e6');
    expect(landings).not.toContain('c6');
    expect(landings).not.toContain('f5');
  });

  it('stops at the edge of the board, and nowhere else', () => {
    // From the corner, only three directions lead anywhere: north, east, and the
    // diagonal between them — three squares each, nine in all.
    expect(walksTo('a1:rider@lower/move-3/line', 'a1')).toEqual(['a2', 'a3', 'a4', 'b1', 'b2', 'c1', 'c3', 'd1', 'd4']);
  });

  it('pays nothing for what it flies over — a marsh on the way is not a marsh', () => {
    // Leaving a square is what costs (PRD 3.1), and it leaves a bare square
    // here: the marsh on d5 is only passed over.
    expect(walksTo('d5:cost-2 d4:rider@lower/move-3/line', 'd4')).toContain('d7');
  });

  it('is motionless when its card says so, line or no line', () => {
    expect(walksTo('d4:rider@lower/line', 'd4')).toEqual([]);
  });
});
