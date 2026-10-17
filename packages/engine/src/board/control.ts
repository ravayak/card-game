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
import { powerOf } from '../classes';
import { type Board, type Unit, facingOfSide } from './board';
import { type Coverage, coveredFrom, needsFacing } from './coverage';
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
  const printed = reachOf(unit);
  if (printed === undefined) return undefined;

  // The terrain that counts is the one under the shooter, not the one under
  // what it is aiming at.
  const bonus = board.terrainAt(unit.square)?.rangeBonus ?? 0;
  const range = Math.max(NO_RANGE, printed.range + bonus);

  return { ...printed, range };
}

/**
 * **What this unit reaches, before the ground has its say.**
 *
 * A minion reaches what its card prints. **A hero reaches what his class
 * gives him** (3.13), and a shape written on a hero in a position is ignored:
 * his class answers, always.
 *
 * ⚠️ **And what a hero reaches is also what he holds** — like a king in chess
 * *(settled by the user 2026-10-15)*. That is the whole of the change: this
 * one line gives the hero a coverage, and control, check, the escapes and the
 * mate follow without a word written for him.
 *
 * Before this, a hero reached nothing and a shape written on him **did** hold
 * squares he could not strike: an archer-hero closed four squares he was
 * unable to reach. That was the defect story 3.13 was opened on.
 */
export function reachOf(unit: Unit): Coverage | undefined {
  // **Already folded**: `boardInForce` has composed the class, the auras and
  // the modifiers into this one answer. Asking the class again here would
  // throw the modifiers away — which is exactly what it did until the review
  // of 3.13 measured it: a hero silenced by a Dispel went on holding his
  // squares, and a hero given range went on reaching his own.
  if (unit.inForce === true) return unit.coverage;
  if (unit.hero !== true) return unit.coverage;

  const power = powerOf(unit);
  if (power === undefined) return undefined;

  // **The class gives the shape and the range; the hero carries the facing.**
  // A ray needs a direction — the Hunter's bow — and a direction is not a
  // property of the class: it is where this hero happens to be looking, and
  // he pays an activation to turn (`face`). So the two come from two places,
  // and the shape written beside the facing is ignored.
  //
  // **Never turned, his bow is aimed at the enemy**: a camp's own direction,
  // which falls out of the end of the board it deploys on. Without this a
  // Hunter hero put down with no direction written on him broke the match —
  // `coveredFrom` throws on a ray with no facing, and nothing is a refusal
  // there: the position itself could not be read.
  if (!needsFacing(power.reaches.shape)) return power.reaches;
  return { ...power.reaches, facing: unit.coverage?.facing ?? facingOfSide(unit.side) };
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
