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
import { IN_LINE, MOTIONLESS, type Board, type Unit } from './board';
import { DIRECTIONS, neighbors, step } from './geometry';
import { SquareSet } from './square-set';
import { type Square, squareName } from './square';

/**
 * The squares this unit can reach, spending at most its speed.
 *
 * The same shape as `controlOf(unit, board)`: the unit carries what it can do,
 * the function reads it.
 *
 * **The price of a square is the price of LEAVING it** (PRD 3.1, settled
 * 2026-09-26): the mud holds whoever stepped into it. Entering a marsh costs
 * what the square left behind costs; getting out of one costs two. The square
 * arrived on is therefore free, and the starting square is never part of the
 * answer: the question is where the unit can **go** (PRD 4.3, "standing still
 * is never a way out").
 *
 * *(Until that day it was the other way round — one paid on entering. The rule
 * was reversed because a marsh that costs on entry stops a hero from ever
 * setting foot in it once a turn holds a single activation, where a marsh that
 * costs on the way out makes him lose a turn in it, which is what it is for.)*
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

  // A unit that goes in a line does not walk at all: it jumps over whatever is
  // on the way, so there is no budget to spend and no path to look for (3.3).
  if (unit.moves === IN_LINE) return inLine(unit, budget, barred);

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

        const cost = already + board.moveCost(from); // what it costs to leave `from`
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

/**
 * Straight ahead, in each of the eight directions, up to `budget` squares — and
 * **nothing on the way stops it**: a body, walled ground, a fortress, all are
 * jumped over. Only the square it lands on has to be free, which is the same
 * question every other unit answers.
 *
 * The edge of the board is the one thing that ends a direction: there is no
 * square past it to land on.
 */
function inLine(unit: Unit, budget: number, barred: SquareSet): SquareSet {
  let reached = SquareSet.empty();

  for (const direction of DIRECTIONS) {
    let square: Square | undefined = unit.square;

    for (let taken = MOTIONLESS; taken < budget; taken += 1) {
      square = step(square, direction);
      if (square === undefined) break;
      // One question, and it is the same one every other unit answers: `barred`
      // carries the bodies **and** the ground that stops this camp, so a landing
      // on somebody and a landing in a wall are refused together.
      if (!barred.has(square)) reached = reached.with(square);
    }
  }

  return reached;
}
