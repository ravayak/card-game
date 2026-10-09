/**
 * What a unit controls — the squares the enemy hero may not step onto.
 *
 * The whole game rests on this one sentence, from PRD §4.1:
 *
 * > The enemy hero cannot set foot on a controlled square. That is the only
 * > effect control has on a hero — and it is the only thing that mates.
 *
 * **Control depends on the square the unit stands on**, never on the unit
 * alone. A hill gives its occupant one more square of range; a marsh takes one
 * away. So the order is fixed (ADR-15):
 *
 *   1. effective characteristics = the card's values + the terrain underfoot
 *      (+ auras and spells, later — they will be added here and nowhere else);
 *   2. the mask, computed from the **effective** values, never from the card's;
 *   3. check and escapes (story 1.8);
 *   4. the mate, read on the position at the end of a turn (ADR-11) — nothing
 *      is simulated; the effective values of step 1 are what it reads.
 *
 * Step 4 is what forbids remembering anything on the unit: moving onto a marsh
 * changes the unit, so a control set kept from an earlier board would be wrong
 * — and wrong in silence.
 */
import type { Board, Unit } from './board';
import { type Coverage, coveredFrom } from './coverage';
import { neighbors } from './geometry';
import { SquareSet } from './square-set';

/** A range can be brought down to nothing, never below it. */
const NO_RANGE = 0;

/**
 * The unit's coverage once the square it stands on has had its say.
 *
 * Only the range moves: a hill does not turn a ray into a cone, nor spin a
 * shooter around. And the card's own values are never touched — this returns a
 * new coverage, the printed one stays as it is.
 */
export function effectiveCoverage(unit: Unit, board: Board): Coverage | undefined {
  if (unit.coverage === undefined) return undefined;

  // The terrain that counts is the one under the shooter, not the one under
  // what it is aiming at.
  const bonus = board.terrainAt(unit.square)?.rangeBonus ?? 0;
  const range = Math.max(NO_RANGE, unit.coverage.range + bonus);

  return { ...unit.coverage, range };
}

/**
 * The squares this unit controls, on this board.
 *
 * Takes the board and not a mask, because the terrain underfoot is part of the
 * answer. A unit with no coverage controls nothing.
 *
 * **From a fortress, it holds nothing that touches it** (3.9). A body whose
 * whole reach is adjacent therefore holds nothing at all and must step out to
 * fight, while a shooter still holds — and strikes — what lies beyond the wall.
 * The same sentence governs the blow, in `match/activation.ts`: a unit strikes
 * where it holds (PRD 6.2), and that stays true here.
 */
export function controlOf(unit: Unit, board: Board): SquareSet {
  const coverage = effectiveCoverage(unit, board);
  if (coverage === undefined) return SquareSet.empty();

  const held = coveredFrom(board, unit.square, coverage);
  return board.terrainAt(unit.square)?.protects === true ? held.minus(neighbors(unit.square)) : held;
}
