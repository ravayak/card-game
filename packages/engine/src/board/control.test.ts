import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, type Unit } from './board';
import { CROSS, NOTHING, RAY } from './coverage';
import { controlOf, effectiveCoverage } from './control';
import { parsePosition } from './notation';
import { squareFromName, squareName } from './square';

const s = squareFromName;
const at = (text: string) => parsePosition(text);
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();

/** The unit standing on that square, on that board. */
const on = (text: string, square: string) => {
  const board = at(text);
  const unit = board.unitAt(s(square));
  if (unit === undefined) throw new Error(`no unit on ${square}`);
  return { board, unit };
};

describe('the example the whole story rests on', () => {
  // **`/kind-shooter`, since story 4.10**: high ground gives its range to a
  // piece that shoots or casts, and a piece says which it is on its card.
  const ARCHER = 'archer@lower/ray:4:n/kind-shooter';

  it('controls four squares from bare ground', () => {
    const { board, unit } = on(`d1:${ARCHER}`, 'd1');
    expect(names(controlOf(unit, board))).toEqual(['d2', 'd3', 'd4', 'd5']);
  });

  it('controls four from a hill — one square further, and nothing at its feet', () => {
    const { board, unit } = on(`d2:range-up-1 d2:${ARCHER}`, 'd2');
    // ⚠️ **Four, and not five** — this said five until story 4.9. The hill
    // still lengthens the ray, d3 to d7; but a terrain that lifts takes its
    // occupant's neighbours away, so d3 goes. High ground does not strike what
    // is at its feet: « on part du principe qu'en mélée on ne PEUT PAS taper
    // d'une tour d'une forteresse » (the user, 2026-12-10).
    expect(names(controlOf(unit, board))).toEqual(['d4', 'd5', 'd6', 'd7']);
  });

  it('controls three from a marsh', () => {
    const { board, unit } = on(`d1:range-down-1 d1:${ARCHER}`, 'd1');
    expect(names(controlOf(unit, board))).toEqual(['d2', 'd3', 'd4']);
  });
});

describe('the terrain that counts is the one under the shooter', () => {
  it('ignores a hill on a square it is aiming at', () => {
    const bare = on('d1:archer@lower/ray:4:n/kind-shooter', 'd1');
    const aimed = on('d3:range-up-1 d1:archer@lower/ray:4:n/kind-shooter', 'd1');

    expect(names(controlOf(aimed.unit, aimed.board))).toEqual(names(controlOf(bare.unit, bare.board)));
  });

  it('ignores a hill on a square nobody stands on', () => {
    const { board, unit } = on('h8:range-up-3 d1:archer@lower/ray:4:n/kind-shooter', 'd1');
    expect(controlOf(unit, board).size()).toBe(4);
  });

  it('gives each unit what its own square gives, and nothing else', () => {
    // Two up, so the hill still shows after the neighbour it costs (4.9).
    const POSITION = 'd2:range-up-2 d2:hill@lower/ray:4:n/kind-shooter f2:flat@lower/ray:4:n/kind-shooter';
    const hill = on(POSITION, 'd2');
    const flat = on(POSITION, 'f2');

    expect(controlOf(hill.unit, hill.board).size()).toBe(5);
    expect(controlOf(flat.unit, flat.board).size()).toBe(4);
  });
});

describe('nothing is remembered — units move, and the control is read again', () => {
  it('drops back to four when the unit steps off the hill', () => {
    const POSITION = 'd2:range-up-2 d2:archer@lower/ray:4:n/kind-shooter';
    const before = on(POSITION, 'd2');
    expect(controlOf(before.unit, before.board).size()).toBe(5);

    const moved = before.board.moveUnit(s('d2'), s('e2'));
    const after = moved.unitAt(s('e2'));
    expect(after).toBeDefined();
    expect(controlOf(after as Unit, moved).size()).toBe(4);
  });

  it('answers differently for the same unit on two different boards', () => {
    const { unit } = on('d1:archer@lower/ray:4:n/kind-shooter', 'd1');

    const bare = at('d1:archer@lower/ray:4:n/kind-shooter');
    const hilly = at('d1:range-up-2 d1:archer@lower/ray:4:n/kind-shooter');

    expect(controlOf(unit, bare).size()).toBe(4);
    // Six reached, less the one at its feet: five (4.9).
    expect(controlOf(unit, hilly).size()).toBe(5);
  });

  it('answers differently when an obstacle appears, without the unit changing', () => {
    const { unit } = on('d1:archer@lower/ray:4:n/kind-shooter', 'd1');
    const blocked = at('d1:archer@lower/ray:4:n/kind-shooter d3:wall@upper');

    expect(controlOf(unit, blocked).size()).toBe(2); // d2 and d3, the ray stops there
  });
});

describe('a range that reaches zero', () => {
  it('leaves a short-ranged unit controlling nothing on a marsh', () => {
    const { board, unit } = on('c3:range-down-1 c3:pike@lower/cross:1', 'c3');
    expect(controlOf(unit, board).isEmpty()).toBe(true);
  });

  it('never goes below zero, whatever the marsh takes away', () => {
    const { board, unit } = on('c3:range-down-9 c3:pike@lower/cross:1', 'c3');

    expect(effectiveCoverage(unit, board)).toEqual({ shape: CROSS, range: 0 });
    expect(controlOf(unit, board).isEmpty()).toBe(true);
  });
});

describe('a unit that says nothing about what it reaches', () => {
  it('controls nothing at all', () => {
    const { board, unit } = on('d4:pavise@lower', 'd4');

    expect(effectiveCoverage(unit, board)).toBeUndefined();
    expect(controlOf(unit, board).isEmpty()).toBe(true);
  });

  it('controls nothing even on a hill', () => {
    const { board, unit } = on('d4:range-up-3 d4:pavise@lower', 'd4');
    expect(controlOf(unit, board).isEmpty()).toBe(true);
  });

  it('controls nothing when its shape covers nothing', () => {
    // ⚠️ **`watcher`, and not `pavise`** *(review of story 4.10, minor 12)*: the
    // piece has to say it shoots for the hill to lengthen it, and the Pavise is
    // `melee` on its card. A test datum called `pavise` carrying `/kind-shooter`
    // read as though the Pavise shot.
    const { board, unit } = on('d4:range-up-3 d4:watcher@lower/nothing:4/kind-shooter', 'd4');

    expect(effectiveCoverage(unit, board)).toEqual({ shape: NOTHING, range: 7 });
    expect(controlOf(unit, board).isEmpty()).toBe(true);
  });
});

describe('what the terrain does NOT change', () => {
  const HILL = 'd2:range-up-1';

  it('leaves the shape and the facing alone', () => {
    const { board, unit } = on(`${HILL} d2:archer@lower/ray:4:n/kind-shooter`, 'd2');
    expect(effectiveCoverage(unit, board)).toEqual({ shape: RAY, range: 5, facing: 'n' });
  });

  it('leaves the printed values untouched', () => {
    const { board, unit } = on(`${HILL} d2:archer@lower/ray:4:n/kind-shooter`, 'd2');
    effectiveCoverage(unit, board);

    expect(unit.coverage).toEqual({ shape: RAY, range: 4, facing: 'n' }); // still 4
  });

  it('leaves a shape that takes no facing without one', () => {
    // A cross of 2 that **says it shoots**: since story 4.10 the hill's range
    // goes to what a piece says it is, not to what its reach suggests — a reach
    // of 2 no longer stands in for a shooter.
    const { board, unit } = on(`${HILL} d2:watcher@lower/cross:2/kind-shooter`, 'd2');
    expect(effectiveCoverage(unit, board)).toEqual({ shape: CROSS, range: 3 });
  });
});

describe('control is blocked the way coverage is', () => {
  const ARCHER = 'd1:archer@lower/ray:4:n/kind-shooter';

  it('stops on a unit of either camp, and holds its square', () => {
    for (const side of [LOWER, UPPER]) {
      const { board, unit } = on(`${ARCHER} d3:body@${side}`, 'd1');
      expect(names(controlOf(unit, board)), side).toEqual(['d2', 'd3']);
    }
  });

  it('stops short of cover, and holds it only from right beside it', () => {
    const far = on(`${ARCHER} d3:blocks-sight`, 'd1');
    expect(names(controlOf(far.unit, far.board))).toEqual(['d2']);

    const next = on(`${ARCHER} d2:blocks-sight`, 'd1');
    expect(names(controlOf(next.unit, next.board))).toEqual(['d2']);
  });

  it('goes straight through ground that bars a camp and stops no arrow', () => {
    // ⚠️ **Not a fortress.** One does both since 3.9 — it stops arrows and
    // shelters its holder — so the ray would stop before it. What this ground
    // does is bar feet and nothing else, and that combination has no name.
    const { board, unit } = on(`${ARCHER} d3:blocks-upper`, 'd1');
    expect(names(controlOf(unit, board))).toEqual(['d2', 'd3', 'd4', 'd5']);
  });

  it('is stopped by a fortress, and does not hold it', () => {
    const { board, unit } = on(`${ARCHER} d3:blocks-sight+protects`, 'd1');
    // The ray stops **before** it — a shelter is not aimed at from afar — and
    // the fortress itself is held by nobody.
    expect(names(controlOf(unit, board))).toEqual(['d2']);
  });

  it('is cut by the edge of the board', () => {
    const { board, unit } = on('d6:archer@lower/ray:4:n/kind-shooter', 'd6');
    expect(names(controlOf(unit, board))).toEqual(['d7', 'd8']);
  });
});

/**
 * **High ground is useless to a piece that strikes at arm's length** — story
 * 4.9, and it reverses what this file said until then.
 *
 * It loses twice over: the ground's range goes only to what shoots or casts,
 * and a terrain that lifts takes its occupant's neighbours away. A pikeman on
 * a tower reaches **nothing at all**, and must step down to fight.
 */
describe('a hill under a melee unit', () => {
  it('leaves it holding nothing at all', () => {
    const { board, unit } = on('d4:range-up-1 d4:pike@lower/cross:1', 'd4');
    expect(controlOf(unit, board).isEmpty()).toBe(true);
  });

  // **The control case**, and without it the one above proves nothing: the
  // same pikeman on bare ground holds his four.
  it('while the same pikeman on bare ground holds his four', () => {
    const { board, unit } = on('d4:pike@lower/cross:1', 'd4');
    expect(names(controlOf(unit, board))).toEqual(['c4', 'd3', 'd5', 'e4']);
  });

  it('leaves a wide melee holding nothing either — eight neighbours, all taken', () => {
    const { board, unit } = on('d4:range-up-1 d4:halberd@lower/star:1', 'd4');
    expect(controlOf(unit, board).isEmpty()).toBe(true);
  });

  it('but a shooter keeps everything beyond its feet', () => {
    const { board, unit } = on('d4:range-up-1 d4:archer@lower/ray:4:n/kind-shooter', 'd4');
    expect(names(controlOf(unit, board))).toEqual(['d6', 'd7', 'd8']);
  });
});
