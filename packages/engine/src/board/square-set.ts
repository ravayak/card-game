/**
 * A set of squares, held as a single 64-bit number: one bit per square, lit
 * when the square belongs to the set.
 *
 * The board has exactly 64 squares and an integer exactly 64 bits, so merging
 * two sets is one bitwise OR rather than a loop over arrays. That is what makes
 * the control masks and the reading of a mate instant even though they touch
 * the whole board on every action.
 *
 * Every operation returns a new set: nothing here is ever modified in place
 * (ADR-02).
 *
 * Why a BigInt rather than a Number, and the one trap it brings — the missing
 * width — are explained in `Docs/arithmetique-binaire/utilisation-du-big-int.md`.
 * The bitwise operators themselves: `Docs/arithmetique-binaire/operations-binaires.md`.
 */
import { SQUARE_COUNT, type Square, isSquare } from './square';

/** The 64 bits, and not one more. A BigInt has no width, so this mask is what gives it one. */
const ALL_BITS = (1n << BigInt(SQUARE_COUNT)) - 1n;

export class SquareSet {
  private readonly bits: bigint;

  /**
   * Masked on the way in, so no value outside the board can ever exist.
   *
   * This is not belt and braces. JavaScript computes bitwise operations on a
   * negative BigInt as if the sign bit extended without limit, so the walks
   * below — which clear the lowest lit bit until none is left — never reach
   * zero: the value goes -1, -2, -4, -8, doubling forever. Without the mask the
   * engine does not return a wrong answer, it hangs.
   */
  private constructor(bits: bigint) {
    this.bits = bits & ALL_BITS;
  }

  // ---------------------------------------------------------------- building

  static empty(): SquareSet {
    return new SquareSet(0n);
  }

  static full(): SquareSet {
    return new SquareSet(ALL_BITS);
  }

  static fromSquare(square: Square): SquareSet {
    return new SquareSet(bitOf(square));
  }

  static of(...squares: Square[]): SquareSet {
    return squares.reduce<SquareSet>((set, square) => set.with(square), SquareSet.empty());
  }

  // ---------------------------------------------------------------- asking

  has(square: Square): boolean {
    return (this.bits & bitOf(square)) !== 0n;
  }

  isEmpty(): boolean {
    return this.bits === 0n;
  }

  size(): number {
    let count = 0;
    for (let bits = this.bits; bits !== 0n; bits &= bits - 1n) count++;
    return count;
  }

  equals(other: SquareSet): boolean {
    return this.bits === other.bits;
  }

  // ---------------------------------------------------------------- combining

  with(square: Square): SquareSet {
    return new SquareSet(this.bits | bitOf(square));
  }

  without(square: Square): SquareSet {
    return new SquareSet(this.bits & ~bitOf(square));
  }

  union(other: SquareSet): SquareSet {
    return new SquareSet(this.bits | other.bits);
  }

  intersect(other: SquareSet): SquareSet {
    return new SquareSet(this.bits & other.bits);
  }

  minus(other: SquareSet): SquareSet {
    return new SquareSet(this.bits & ~other.bits);
  }

  /** Every square this set does not hold. The constructor is what keeps it on the board. */
  complement(): SquareSet {
    return new SquareSet(~this.bits);
  }

  // ---------------------------------------------------------------- walking

  /** Every square of the set, ascending, a1 first. */
  squares(): Square[] {
    return [...this];
  }

  *[Symbol.iterator](): Iterator<Square> {
    for (let bits = this.bits; bits !== 0n; bits &= bits - 1n) {
      yield lowestBitIndex(bits);
    }
  }

  /** The lowest square of the set, or undefined when it is empty. */
  first(): Square | undefined {
    return this.bits === 0n ? undefined : lowestBitIndex(this.bits);
  }

  /** The one square of the set, or undefined when it holds none or several. */
  singleSquare(): Square | undefined {
    if (this.bits === 0n || (this.bits & (this.bits - 1n)) !== 0n) return undefined;
    return lowestBitIndex(this.bits);
  }
}

function bitOf(square: Square): bigint {
  if (!isSquare(square)) {
    throw new RangeError(`not a square: ${square} (expected 0 to ${SQUARE_COUNT - 1})`);
  }
  return 1n << BigInt(square);
}

/** Index of the lowest lit bit. Callers guarantee `bits` is non-zero. */
function lowestBitIndex(bits: bigint): Square {
  const lowest = bits & -bits;
  return lowest.toString(2).length - 1;
}
