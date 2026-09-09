/**
 * Text renderings of the board, for reading the engine without a screen.
 *
 * Nothing here writes anything: every function returns a string, and the
 * caller decides what to do with it. The engine never touches the console
 * (see ADR-02, "everything impure is injected").
 */
import { FILE_COUNT, FILE_LETTERS, RANK_COUNT, type Square, squareOf } from './square';
import type { SquareSet } from './square-set';

/** Narrowest column a board is rendered with, so single-character squares stay readable. */
const MIN_COLUMN_WIDTH = 2;

/**
 * The board with each square's number, the way the story and the ADRs draw it.
 *
 * ```
 *       a   b   c   d   e   f   g   h
 *   8  56  57  58  59  60  61  62  63
 *   ...
 *   1   0   1   2   3   4   5   6   7
 * ```
 */
export function renderSquareNumbers(): string {
  return renderBoard(String);
}

/**
 * The board with each square rendered by `render`, ranks from 8 down to 1.
 *
 * Columns are all padded to the width of the widest square, so a board mixing
 * `.`, `M` and `♚` still lines up.
 *
 * `render` is called exactly once per square: it may count, log or consume an
 * iterator without the board coming out wrong.
 */
export function renderBoard(render: (square: Square) => string): string {
  const rendered = new Map<Square, string>();
  let width = MIN_COLUMN_WIDTH;

  for (let square = 0; square < FILE_COUNT * RANK_COUNT; square++) {
    const text = render(square);
    rendered.set(square, text);
    width = Math.max(width, text.length);
  }

  const lines = [`    ${FILE_LETTERS.split('').map((letter) => pad(letter, width)).join(' ')}`];

  for (let rank = RANK_COUNT - 1; rank >= 0; rank--) {
    const row: string[] = [];
    for (let file = 0; file < FILE_COUNT; file++) {
      row.push(pad(rendered.get(squareOf(file, rank)) as string, width));
    }
    lines.push(` ${rank + 1}  ${row.join(' ')}`);
  }

  return lines.join('\n');
}

/**
 * The board with the squares of `set` marked, the way the PRD draws a control
 * mask or a hero's escapes.
 *
 * ```
 *      a  b  c  d  e  f  g  h
 *  6   .  .  .  .  .  .  .  ×
 *  5   .  .  .  .  .  .  .  ×
 * ```
 */
export function renderSquareSet(set: SquareSet, inSet = '×', outOfSet = '.'): string {
  return renderBoard((square) => (set.has(square) ? inSet : outOfSet));
}

function pad(text: string, width: number): string {
  return text.padStart(width, ' ');
}
