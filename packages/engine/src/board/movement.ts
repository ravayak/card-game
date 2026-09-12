/**
 * Where a unit can walk, counted in points.
 *
 * There is no standard speed (PRD 6): each unit carries its own, 0 to 4
 * depending on the card. And a square is not worth one point everywhere — a
 * marsh costs two (PRD 3.1). So the question is not "how many squares away"
 * but **"how much does the cheapest way there cost"**.
 *
 * This answers where the unit could go. It does not move it, and it does not
 * know what moving costs in a turn — that is the turn, Epic 2.
 */
import { MOTIONLESS, type Board, type Unit } from './board';
import { neighbors } from './geometry';
import { SquareSet } from './square-set';
import { type Square, squareName } from './square';

/**
 * The squares this unit can reach, spending at most its speed.
 *
 * The same shape as `controlOf(unit, board)`: the unit carries what it can do,
 * the function reads it.
 *
 * **The price of a square is the price of stepping onto it**, never of the one
 * being left — otherwise standing in a marsh would make every departure dear,
 * and the ground would punish twice. The starting square is therefore free,
 * and it is never part of the answer: the question is where the unit can
 * **go** (PRD 4.3, "standing still is never a way out").
 *
 * **Nobody is walked through**, friend or enemy, and neither is ground that
 * bars this side. `board.blocksMovement(side)` already carries both, which is
 * why one question is enough — the same one `escapesOf` asks. The two look
 * alike and answer differently: a hero's escapes also subtract what the other
 * camp controls, which has nothing to do with a budget.
 */
export function reachableFrom(unit: Unit, board: Board): SquareSet {
  const budget = unit.speed ?? MOTIONLESS;

  if (!Number.isInteger(budget) || budget < MOTIONLESS) {
    throw new RangeError(`unit ${unit.id} has a speed of ${budget}: expected a whole number, zero or more`);
  }
  // The camp is checked too, not only the name: what bars the way depends on
  // it, so a unit handed over with the wrong camp would be told it may walk
  // into the fortress that stops its real one.
  const standing = board.unitAt(unit.square);
  if (standing?.id !== unit.id || standing.side !== unit.side) {
    throw new Error(
      `unit ${unit.id} does not stand on this board: nothing of that name and camp is on ${squareName(unit.square)}`,
    );
  }

  const barred = board.blocksMovement(unit.side);
  /** The cheapest way found so far to each square. */
  const spent = new Map<Square, number>([[unit.square, MOTIONLESS]]);
  let growing = [unit.square];

  // Whenever a cheaper way to a square turns up, that square is walked out of
  // again. Marking a square at the price of the FIRST way found would be wrong
  // as soon as two ways lead to it — and it would be right on a bare board,
  // where every square costs the same, which is what makes the mistake hard to
  // see. Costs are positive, so this ends.
  while (growing.length > 0) {
    const next: Square[] = [];

    for (const from of growing) {
      const already = spent.get(from) as number;

      for (const to of neighbors(from).squares()) {
        if (barred.has(to)) continue;

        const cost = already + board.moveCost(to);
        const known = spent.get(to);
        if (cost > budget || (known !== undefined && known <= cost)) continue;

        spent.set(to, cost);
        next.push(to);
      }
    }
    growing = next;
  }

  spent.delete(unit.square);
  return SquareSet.of(...spent.keys());
}
