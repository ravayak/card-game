/**
 * Prints the board in the terminal, to read the engine without a screen.
 *
 *   npm run show-board                      the square numbers
 *   npm run show-board names                the square names
 *   npm run show-board set h4,h5,h6         a set of squares
 *   npm run show-board neighbors d4         the squares touching one
 *   npm run show-board between h1 h5        the gap between two aligned squares
 *   npm run show-board ray h1 h5            the whole line through two squares
 *
 * This script lives outside the engine on purpose: the engine returns
 * strings, the caller decides what to do with them (ADR-02).
 */
import {
  type Square,
  SquareSet,
  between,
  neighbors,
  ray,
  renderBoard,
  renderSquareNumbers,
  renderSquareSet,
  squareFromName,
  squareName,
} from '@card/engine';

/** Each view says how many arguments it takes, and what it draws. */
const VIEWS = {
  numbers: { takes: 0, example: 'numbers', draw: () => renderSquareNumbers() },
  names: { takes: 0, example: 'names', draw: () => renderBoard(squareName) },
  set: { takes: 1, example: 'set h4,h5,h6', draw: (list: string) => renderSquareSet(parseSquares(list)) },
  neighbors: { takes: 1, example: 'neighbors d4', draw: (n: string) => mark(neighbors(square(n)), square(n)) },
  between: { takes: 2, example: 'between h1 h5', draw: (a: string, b: string) => mark(between(square(a), square(b)), square(a), square(b)) },
  ray: { takes: 2, example: 'ray h1 h5', draw: (a: string, b: string) => mark(ray(square(a), square(b)), square(a), square(b)) },
} as const;

const [name = 'numbers', ...args] = process.argv.slice(2);

try {
  console.log(draw(name, args));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

function draw(name: string, args: string[]): string {
  if (!(name in VIEWS)) {
    throw new Error(`unknown view: ${name} (expected ${Object.keys(VIEWS).join(', ')})`);
  }
  const view = VIEWS[name as keyof typeof VIEWS];
  if (args.length !== view.takes) {
    throw new Error(
      `the "${name}" view takes ${view.takes} argument${view.takes === 1 ? '' : 's'}, got ${args.length}` +
        ` — for example: npm run show-board ${view.example}`,
    );
  }
  return (view.draw as (...rest: string[]) => string)(...args);
}

/** The set, with the squares it was asked about shown as ⊙ rather than ×. */
function mark(set: SquareSet, ...asked: Square[]): string {
  return renderBoard((s) => (asked.includes(s) ? '⊙' : set.has(s) ? '×' : '.'));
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
