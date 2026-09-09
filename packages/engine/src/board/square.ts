/**
 * A square of the 8x8 board, numbered a1 = 0 up to h8 = 63.
 *
 * ```
 *       a   b   c   d   e   f   g   h
 *   8  56  57  58  59  60  61  62  63
 *   7  48  49  50  51  52  53  54  55
 *   6  40  41  42  43  44  45  46  47
 *   5  32  33  34  35  36  37  38  39
 *   4  24  25  26  27  28  29  30  31
 *   3  16  17  18  19  20  21  22  23
 *   2   8   9  10  11  12  13  14  15
 *   1   0   1   2   3   4   5   6   7
 * ```
 *
 * `square = rank * 8 + file`, with `file` and `rank` both zero-based.
 *
 * This is the scalachess / chessops numbering. The precomputed tables we will
 * borrow from them (`between`, `ray`) are lists of these very numbers, so any
 * other numbering would silently point at the wrong squares.
 */
export type Square = number;

export const FILE_COUNT = 8;
export const RANK_COUNT = 8;
export const SQUARE_COUNT = FILE_COUNT * RANK_COUNT;

/** The file letters, a to h. The single source shared by the whole board. */
export const FILE_LETTERS = 'abcdefgh';
const SQUARE_NAME = /^[a-h][1-8]$/;

/** Whether `value` is a valid square number. */
export function isSquare(value: unknown): value is Square {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < SQUARE_COUNT
  );
}

/** Builds a square from zero-based coordinates: `squareOf(7, 4)` is `h5`. */
export function squareOf(file: number, rank: number): Square {
  if (!Number.isInteger(file) || file < 0 || file >= FILE_COUNT) {
    throw new RangeError(`file out of range: ${file} (expected 0 to ${FILE_COUNT - 1})`);
  }
  if (!Number.isInteger(rank) || rank < 0 || rank >= RANK_COUNT) {
    throw new RangeError(`rank out of range: ${rank} (expected 0 to ${RANK_COUNT - 1})`);
  }
  return rank * FILE_COUNT + file;
}

/** Zero-based file of a square: 0 is the a-file, 7 is the h-file. */
export function fileOf(square: Square): number {
  assertSquare(square);
  return square % FILE_COUNT;
}

/** Zero-based rank of a square: 0 is rank 1, 7 is rank 8. */
export function rankOf(square: Square): number {
  assertSquare(square);
  return Math.floor(square / FILE_COUNT);
}

/** Parses a lowercase algebraic name: `squareFromName('h5')` is `39`. */
export function squareFromName(name: string): Square {
  if (typeof name !== 'string' || !SQUARE_NAME.test(name)) {
    throw new RangeError(`not a square name: ${JSON.stringify(name)} (expected a1 to h8, lowercase)`);
  }
  const file = FILE_LETTERS.indexOf(name[0] as string);
  const rank = Number(name[1]) - 1;
  return squareOf(file, rank);
}

/** Renders a square as its algebraic name: `squareName(39)` is `'h5'`. */
export function squareName(square: Square): string {
  assertSquare(square);
  return `${FILE_LETTERS[fileOf(square)] as string}${rankOf(square) + 1}`;
}

/** Every square, from a1 to h8. */
export function allSquares(): Square[] {
  return Array.from({ length: SQUARE_COUNT }, (_unused, square) => square);
}

function assertSquare(square: Square): void {
  if (!isSquare(square)) {
    throw new RangeError(`not a square: ${square} (expected 0 to ${SQUARE_COUNT - 1})`);
  }
}
