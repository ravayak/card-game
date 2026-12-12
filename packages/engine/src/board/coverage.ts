/**
 * What a unit covers: the squares its range reaches from where it stands.
 *
 * This is the question the whole game rests on. A unit covers a square without
 * moving, without attacking, without anything happening — and that square
 * becomes one the enemy hero cannot step onto. It is what builds a mate.
 *
 * **A shape is a bundle of rays**, given as turns away from the unit's facing.
 * The six shapes the common set names all reduce to that, and their announced
 * control figures fall out of it exactly: a straight ray at range 4 covers 4
 * squares, two forward diagonals at range 3 cover 6, a cone at range 2 covers
 * 6, a short cross at range 2 covers 8. "Melee" is not a separate shape — it
 * is the cross or the star at range 1.
 *
 * Rays are directional, so **every shooter has blind spots** (PRD §4.1). An
 * archer on h2 facing north covers h3, h4, h5, h6 and nothing else on the
 * whole board; a melee unit walks up the g-file in perfect safety. That single
 * principle hands out the roles of the entire card set.
 */
import { type Board } from './board';
import { DIRECTIONS, type Direction, step } from './geometry';
import { SQUARE_COUNT, type Square, isSquare } from './square';
import { SquareSet } from './square-set';

/** One ray, the way it is facing. An archer. */
export const RAY = 'ray';
/** Two rays, 45° either side of the facing. A slinger. */
export const FORWARD_DIAGONALS = 'forwardDiagonals';
/** Three rays: the facing and its two neighbours. An arquebus. */
export const CONE = 'cone';
/** The four orthogonals. At range 1 this is what the catalogue calls orthogonal melee. */
export const CROSS = 'cross';
/** All eight directions. At range 1 this is what the catalogue calls wide melee. */
export const STAR = 'star';
/** Covers nothing at all — a body that stops rays and does nothing else. */
export const NOTHING = 'nothing';

export const SHAPES = Object.freeze([RAY, FORWARD_DIAGONALS, CONE, CROSS, STAR, NOTHING] as const);
export type Shape = (typeof SHAPES)[number];

/**
 * Each shape as turns away from the facing, in eighths of a circle. `DIRECTIONS`
 * runs clockwise from north, so `+2` is a quarter turn right and `-1` is 45° left.
 *
 * **All six shapes are symmetric about their facing**, so the sign of a turn
 * cannot be observed: reading `-1, 0, +1` clockwise or anticlockwise gives the
 * same three rays. Flipping the sign is therefore an equivalent mutation, and
 * no test can kill it. A test pins the symmetry instead — the day an asymmetric
 * shape is added, it fails, and whoever adds it has to fix the convention too.
 *
 * `needsFacing` says whether the shape reads its facing at all. A cross and a
 * star are written from north: read from north, `[0, 2, 4, 6]` is exactly the
 * four orthogonals. Handing them a diagonal facing would silently give the four
 * *diagonals* instead, so a facing is refused rather than ignored.
 */
const SHAPE_RAYS: Readonly<Record<Shape, { readonly turns: readonly number[]; readonly needsFacing: boolean }>> =
  Object.freeze({
    [RAY]: { turns: [0], needsFacing: true },
    [FORWARD_DIAGONALS]: { turns: [-1, 1], needsFacing: true },
    [CONE]: { turns: [-1, 0, 1], needsFacing: true },
    [CROSS]: { turns: [0, 2, 4, 6], needsFacing: false },
    [STAR]: { turns: [0, 1, 2, 3, 4, 5, 6, 7], needsFacing: false },
    [NOTHING]: { turns: [], needsFacing: false },
  });

/** The direction a shape without a facing is read from. */
const DEFAULT_FACING: Direction = DIRECTIONS[0];

/**
 * What a card says about what its unit covers. This is the shape a card will
 * declare in JSON at Epic 3, so it is passed around as one thing.
 */
export type Coverage = {
  readonly shape: Shape;
  readonly range: number;
  readonly facing?: Direction;
};

/** Whether this shape reads a facing — and therefore whether it has blind spots. */
export function needsFacing(shape: Shape): boolean {
  return rulesOf(shape).needsFacing;
}

/**
 * The squares this coverage reaches from `from`, on this board.
 *
 * A ray stops at the first square that **blocks sight**, and that square is
 * covered: one shoots *at* the obstacle, not *through* it. It never stops on
 * `blocksMovement` — **a ravine is not crossed and arrows fly over it**. The
 * two properties are separate, and this is what the separation buys (3.9).
 *
 * One exception, and it is the whole point of cover: ground that stops a ray —
 * a wood — **hides whoever stands on it** (PRD 3.1, settled 2026-09-22). The
 * ray stops *before* it, and the square is covered only when the shooter is
 * right beside it: one sees what is next to oneself. ⚠️ **Unless its occupant
 * is `exposed`** (4.9), in which case `Board.cover()` does not carry the square
 * at all and a ray reaches it from any distance. A unit standing in the
 * way is not cover and is covered as ever, at any distance — otherwise no
 * shooter would ever kill anything, the target being the obstacle itself.
 *
 * The board is passed in whole rather than a mask, so that a caller looking for
 * a hero's escapes can ask the question on a board the hero has been taken off
 * (PRD §4.2) — otherwise the hero would block the very ray aiming at him, and
 * the square behind him would look safe.
 */
export function coveredFrom(board: Board, from: Square, coverage: Coverage): SquareSet {
  // Checked here and not left to `step`: a shape that walks no ray at all —
  // `nothing`, or any shape at range 0 — would otherwise accept a square that
  // is not on the board and quietly hand back an empty set.
  assertSquare(from);
  const rules = rulesOf(coverage.shape);
  assertRange(coverage.range);
  const facing = facingOf(coverage, rules.needsFacing);

  const start = DIRECTIONS.indexOf(facing);
  let covered = SquareSet.empty();

  for (const turn of rules.turns) {
    const direction = DIRECTIONS[(start + turn + DIRECTIONS.length) % DIRECTIONS.length] as Direction;
    covered = covered.union(coveredAlong(board, from, direction, coverage.range));
  }

  return covered;
}

/** One ray: up to `range` steps, stopping on the first square that blocks sight. */
function coveredAlong(board: Board, from: Square, direction: Direction, range: number): SquareSet {
  let covered = SquareSet.empty();
  let square = from;

  for (let taken = 0; taken < range; taken++) {
    const next = step(square, direction);
    if (next === undefined) break; // the edge of the board

    // Cover hides its occupant from everything but its neighbours: beyond the
    // first step, the ray stops short of it. `taken` is 0 on that first step,
    // the neighbouring square. "One square" is geometry, like `neighbors()` —
    // deliberately not a setting (ADR-04, journal of 2026-09-23).
    if (taken > 0 && board.cover().has(next)) break;

    covered = covered.with(next);
    if (board.blocksSight().has(next)) break; // covered, and the ray stops there

    square = next;
  }

  return covered;
}

// ------------------------------------------------------------------ plumbing

function rulesOf(shape: Shape): { readonly turns: readonly number[]; readonly needsFacing: boolean } {
  // Asked against the list, not against the table: `toString` is a key of every
  // object, and looking it up would hand back a function instead of refusing.
  if (!SHAPES.includes(shape)) {
    throw new RangeError(`unknown shape: ${shape} (expected ${SHAPES.join(', ')})`);
  }
  return SHAPE_RAYS[shape];
}

function facingOf(coverage: Coverage, needed: boolean): Direction {
  if (needed) {
    if (coverage.facing === undefined) {
      throw new RangeError(`the ${coverage.shape} shape needs a facing (expected ${DIRECTIONS.join(', ')})`);
    }
    if (!DIRECTIONS.includes(coverage.facing)) {
      throw new RangeError(`not a direction: ${coverage.facing} (expected ${DIRECTIONS.join(', ')})`);
    }
    return coverage.facing;
  }

  if (coverage.facing !== undefined) {
    throw new RangeError(
      `the ${coverage.shape} shape takes no facing: it is read from ${DEFAULT_FACING} and turning it would give other squares`,
    );
  }
  return DEFAULT_FACING;
}

function assertRange(range: number): void {
  if (!Number.isSafeInteger(range) || range < 0) {
    throw new RangeError(`not a range: ${range} (expected a whole number, zero or more)`);
  }
}

function assertSquare(square: Square): void {
  if (!isSquare(square)) {
    throw new RangeError(`not a square: ${square} (expected 0 to ${SQUARE_COUNT - 1})`);
  }
}
