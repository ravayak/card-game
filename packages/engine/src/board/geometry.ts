/**
 * Pure board geometry: which squares neighbor which, what lies between two
 * squares, how far a ray reaches. None of it depends on what stands on the
 * board, so all of it is computed once when the module loads and read from
 * tables afterwards — the same approach as scalachess (MIT).
 *
 * The one trap, and it is silent: squares are numbered a1 = 0 up to h8 = 63,
 * so a step east is +1 — except from the h-file, where +1 lands on the a-file
 * one rank up. Checking that the number stays within 0..63 is not enough: that
 * number is a perfectly valid square, just the wrong one. Every step therefore
 * checks that the file has not jumped by more than one.
 */
import { FILE_COUNT, RANK_COUNT, SQUARE_COUNT, type Square, fileOf, isSquare, rankOf } from './square';
import { SquareSet } from './square-set';

export const DIRECTIONS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** The two ends of the board, named: `LOWER` looks north, `UPPER` looks south. */
export const NORTH: Direction = 'n';
export const SOUTH: Direction = 's';

/** The four directions a rook would take. */
export const ORTHOGONAL: readonly Direction[] = ['n', 'e', 's', 'w'];
/** The four directions a bishop would take. */
export const DIAGONAL: readonly Direction[] = ['ne', 'se', 'sw', 'nw'];

/** How each direction moves, in files and ranks. */
const OFFSETS: Record<Direction, { file: number; rank: number }> = {
  n: { file: 0, rank: 1 },
  ne: { file: 1, rank: 1 },
  e: { file: 1, rank: 0 },
  se: { file: 1, rank: -1 },
  s: { file: 0, rank: -1 },
  sw: { file: -1, rank: -1 },
  w: { file: -1, rank: 0 },
  nw: { file: -1, rank: 1 },
};

/** One step in a direction, or nothing when it would leave the board. */
export function step(square: Square, direction: Direction): Square | undefined {
  assertSquare(square);
  const offset = OFFSETS[direction];
  const file = fileOf(square) + offset.file;
  const rank = rankOf(square) + offset.rank;
  if (file < 0 || file >= FILE_COUNT || rank < 0 || rank >= RANK_COUNT) return undefined;
  return rank * FILE_COUNT + file;
}

/** The squares touching this one — eight in the middle, five on an edge, three in a corner. */
export function neighbors(square: Square): SquareSet {
  assertSquare(square);
  return NEIGHBORS[square] as SquareSet;
}

/**
 * **The squares a hero reaches in `steps` of his own** — counted the way a hero
 * walks, one square in any of the eight directions, so `within(d4, 2)` is the
 * whole five-by-five block around `d4` and not a star of 2 (3.17).
 *
 * `within(square, 1)` is exactly `neighbors(square)`, and a test holds the two
 * together rather than letting them drift apart.
 *
 * Nothing is **on the way**: this is pure geometry, and what may be stood on is
 * the caller's question.
 */
export function within(square: Square, steps: number): SquareSet {
  assertSquare(square);
  if (steps < ONE_STEP) return SquareSet.empty();

  const file = fileOf(square);
  const rank = rankOf(square);
  let set = SquareSet.empty();
  for (let f = Math.max(0, file - steps); f <= Math.min(FILE_COUNT - 1, file + steps); f += 1) {
    for (let r = Math.max(0, rank - steps); r <= Math.min(RANK_COUNT - 1, rank + steps); r += 1) {
      const other = r * FILE_COUNT + f;
      if (other !== square) set = set.with(other as Square);
    }
  }
  return set;
}

/** The shortest step there is: one square. Below it, a piece reaches nothing. */
const ONE_STEP = 1;

/** The squares touching this one sideways only — four in the middle, two in a corner. */
export function orthogonalNeighbors(square: Square): SquareSet {
  assertSquare(square);
  return ORTHOGONAL_NEIGHBORS[square] as SquareSet;
}

/** Every square from here in that direction, up to the edge, this one excluded. */
export function rayFrom(square: Square, direction: Direction): SquareSet {
  assertSquare(square);
  return (RAY_FROM[square] as Record<Direction, SquareSet>)[direction];
}

/** The whole line running through both squares, both included. Empty when they do not line up. */
export function ray(a: Square, b: Square): SquareSet {
  assertSquare(a);
  assertSquare(b);
  return (RAY[a] as SquareSet[])[b] as SquareSet;
}

/** The squares strictly between two aligned squares. Empty when they are neighbors or do not line up. */
export function between(a: Square, b: Square): SquareSet {
  assertSquare(a);
  assertSquare(b);
  return (BETWEEN[a] as SquareSet[])[b] as SquareSet;
}

/** Whether a line runs through both squares. */
export function areAligned(a: Square, b: Square): boolean {
  return a !== b && !ray(a, b).isEmpty();
}

/**
 * How many hero steps apart, the hero moving one square in any of the eight
 * directions. Hence d4 to f6 is two steps, not four.
 */
export function distance(a: Square, b: Square): number {
  assertSquare(a);
  assertSquare(b);
  return Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(rankOf(a) - rankOf(b)));
}

// ---------------------------------------------------------------- the tables

const RAY_FROM: Record<Direction, SquareSet>[] = [];
const NEIGHBORS: SquareSet[] = [];
const ORTHOGONAL_NEIGHBORS: SquareSet[] = [];
const RAY: SquareSet[][] = [];
const BETWEEN: SquareSet[][] = [];

for (let square = 0; square < SQUARE_COUNT; square++) {
  const rays = {} as Record<Direction, SquareSet>;
  let all = SquareSet.empty();
  let sideways = SquareSet.empty();

  for (const direction of DIRECTIONS) {
    let line = SquareSet.empty();
    for (let walk = step(square, direction); walk !== undefined; walk = step(walk, direction)) {
      line = line.with(walk);
    }
    rays[direction] = line;

    const next = step(square, direction);
    if (next !== undefined) {
      all = all.with(next);
      if (ORTHOGONAL.includes(direction)) sideways = sideways.with(next);
    }
  }

  RAY_FROM.push(rays);
  NEIGHBORS.push(all);
  ORTHOGONAL_NEIGHBORS.push(sideways);
}

for (let a = 0; a < SQUARE_COUNT; a++) {
  const lines: SquareSet[] = [];
  const gaps: SquareSet[] = [];

  for (let b = 0; b < SQUARE_COUNT; b++) {
    let line = SquareSet.empty();
    let gap = SquareSet.empty();

    if (a !== b) {
      for (const direction of DIRECTIONS) {
        if (!(RAY_FROM[a] as Record<Direction, SquareSet>)[direction].has(b)) continue;

        // Walk from a to b: those squares are the gap.
        for (let walk = step(a, direction); walk !== b; walk = step(walk as Square, direction)) {
          gap = gap.with(walk as Square);
        }
        // The whole line is both rays plus the two ends.
        line = (RAY_FROM[a] as Record<Direction, SquareSet>)[direction]
          .union((RAY_FROM[a] as Record<Direction, SquareSet>)[opposite(direction)])
          .with(a);
        break;
      }
    }

    lines.push(line);
    gaps.push(gap);
  }

  RAY.push(lines);
  BETWEEN.push(gaps);
}

/**
 * The direction facing the other way. The eight directions are listed clockwise,
 * so the opposite of any of them sits half a turn further along the list.
 */
function opposite(direction: Direction): Direction {
  const half = DIRECTIONS.length / 2;
  const index = DIRECTIONS.indexOf(direction);
  return DIRECTIONS[(index + half) % DIRECTIONS.length] as Direction;
}

function assertSquare(square: Square): void {
  if (!isSquare(square)) {
    throw new RangeError(`not a square: ${square} (expected 0 to ${SQUARE_COUNT - 1})`);
  }
}
