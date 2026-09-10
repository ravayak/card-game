/**
 * The views `show-board` can draw.
 *
 * Every function here **returns a string** — nothing prints, nothing reads
 * `process.argv`, nothing exits. That is what makes this file testable, and it
 * is the reason it exists apart from `show-board.ts`, which holds nothing but
 * the few lines that read the arguments and print the result.
 */
import {
  type Board,
  type Side,
  SIDES,
  type Square,
  SquareSet,
  between,
  neighbors,
  parsePosition,
  ray,
  renderBoard,
  renderPosition,
  renderSquareNumbers,
  renderSquareSet,
  squareFromName,
  squareName,
} from '@card/engine';

/** The square a view was asked about, told apart from the squares it answers. */
const ASKED = '⊙';

/**
 * The position the examples are shown on: one thing of each kind, on five
 * squares. Exported so the tests pin **this** text — `Docs/commandes.md`
 * reproduces it character for character, and a copy in the test file would let
 * the two drift apart without anything going red.
 */
export const SAMPLE_POSITION =
  'd4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2';

/** Each view says how many arguments it takes, an example, and what it draws. */
export const VIEWS = {
  numbers: { takes: 0, example: ['numbers'], draw: () => renderSquareNumbers() },
  names: { takes: 0, example: ['names'], draw: () => renderBoard(squareName) },
  set: { takes: 1, example: ['set', 'h4,h5,h6'], draw: (list: string) => renderSquareSet(parseSquares(list)) },
  neighbors: { takes: 1, example: ['neighbors', 'd4'], draw: (n: string) => mark(neighbors(square(n)), square(n)) },
  between: { takes: 2, example: ['between', 'h1', 'h5'], draw: (a: string, b: string) => mark(between(square(a), square(b)), square(a), square(b)) },
  ray: { takes: 2, example: ['ray', 'h1', 'h5'], draw: (a: string, b: string) => mark(ray(square(a), square(b)), square(a), square(b)) },
  occupied: {
    takes: 1,
    example: ['occupied', SAMPLE_POSITION],
    draw: (text: string) => onPosition(parsePosition(text), (board) => board.occupied()),
  },
  movement: {
    takes: 2,
    example: ['movement', 'upper', SAMPLE_POSITION],
    draw: (camp: string, text: string) =>
      onPosition(parsePosition(text), (board) => board.blocksMovement(side(camp))),
  },
  sight: {
    takes: 1,
    example: ['sight', SAMPLE_POSITION],
    draw: (text: string) => onPosition(parsePosition(text), (board) => board.blocksSight()),
  },
} as const;

export type ViewName = keyof typeof VIEWS;

/** The default view, the one drawn when nothing is asked for. */
export const DEFAULT_VIEW: ViewName = 'numbers';

/** Draws one view, or throws with a message that names a working example. */
export function draw(name: string, args: readonly string[]): string {
  if (!(name in VIEWS)) {
    throw new Error(`unknown view: ${name} (expected ${Object.keys(VIEWS).join(', ')})`);
  }
  const view = VIEWS[name as ViewName];
  if (args.length !== view.takes) {
    throw new Error(
      `the "${name}" view takes ${view.takes} argument${view.takes === 1 ? '' : 's'}, got ${args.length}` +
        ` — for example: ${commandFor(view.example)}`,
    );
  }
  return (view.draw as (...rest: string[]) => string)(...args);
}

/** How an example is typed at a shell: an argument holding spaces needs quotes. */
export function commandFor(example: readonly string[]): string {
  const typed = example.map((argument) => (argument.includes(' ') ? `"${argument}"` : argument));
  return `npm run show-board ${typed.join(' ')}`;
}

/**
 * What `show-board` prints when a view throws. It lives here rather than in the
 * entry point so that both of its branches are measured and tested: the entry
 * is excluded from the coverage measurement, and a branch hiding there would be
 * a branch nothing proves.
 */
export function reportOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * One mask of a position, under the position itself — written back out in its
 * canonical form, so the reader sees what was understood.
 */
function onPosition(board: Board, mask: (board: Board) => SquareSet): string {
  return `position: ${renderPosition(board)}\n\n${renderSquareSet(mask(board))}`;
}

/** The set, with the squares it was asked about shown as ⊙ rather than ×. */
function mark(set: SquareSet, ...asked: Square[]): string {
  return renderBoard((s) => (asked.includes(s) ? ASKED : set.has(s) ? '×' : '.'));
}

function side(name: string): Side {
  const value = name.trim() as Side;
  if (!SIDES.includes(value)) {
    throw new Error(`not a side: ${name} (expected ${SIDES.join(' or ')})`);
  }
  return value;
}

function square(name: string): Square {
  return squareFromName(name.trim());
}

/** `"h4,h5,h6"` becomes the set of those three squares. */
function parseSquares(list: string): SquareSet {
  const names = list.split(',').map((n) => n.trim()).filter((n) => n.length > 0);
  if (names.length === 0) {
    throw new Error('the "set" view needs squares, for example: npm run show-board set h4,h5,h6');
  }
  return SquareSet.of(...names.map(squareFromName));
}
