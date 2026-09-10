/**
 * The views `show-board` can draw.
 *
 * Every function here **returns a string** — nothing prints, nothing reads
 * `process.argv`, nothing exits. That is what makes this file testable, and it
 * is the reason it exists apart from `show-board.ts`, which holds nothing but
 * the three lines that read the arguments and print the result.
 */
import {
  BARE_MOVE_COST,
  UPPER,
  BLOCKS_ENEMIES,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  Board,
  SIDES,
  type Side,
  type Square,
  SquareSet,
  LOWER,
  between,
  neighbors,
  ray,
  renderBoard,
  renderSquareNumbers,
  renderSquareSet,
  squareFromName,
  squareName,
} from '@card/engine';

/** The square a view was asked about, told apart from the squares it answers. */
const ASKED = '⊙';

/**
 * A position written by hand — the notation is story 1.5. It is the smallest
 * one where the three masks give three different grids, and where the two
 * sides do not get the same answer about movement.
 */
export const DEMO = Board.empty()
  .withUnit({ id: 'pikeman', side: LOWER, square: square('d4') })
  .withUnit({ id: 'hero', side: UPPER, square: square('e6') })
  .withTerrain(square('e4'), { blocksMovement: BLOCKS_EVERYBODY, blocksSight: true, moveCost: BARE_MOVE_COST })
  .withTerrain(square('f4'), {
    blocksMovement: BLOCKS_ENEMIES,
    blocksSight: false,
    moveCost: BARE_MOVE_COST,
    owner: LOWER,
  })
  .withTerrain(square('c5'), { blocksMovement: BLOCKS_NOBODY, blocksSight: true, moveCost: 2 });

export const DEMO_LEGEND =
  'position laid out by hand (the notation is story 1.5):\n' +
  '  d4 lower unit · e6 upper unit · e4 blocks all + sight · f4 blocks upper only · c5 blocks sight only';

/** Each view says how many arguments it takes, and what it draws. */
export const VIEWS = {
  numbers: { takes: 0, example: 'numbers', draw: () => renderSquareNumbers() },
  names: { takes: 0, example: 'names', draw: () => renderBoard(squareName) },
  set: { takes: 1, example: 'set h4,h5,h6', draw: (list: string) => renderSquareSet(parseSquares(list)) },
  neighbors: { takes: 1, example: 'neighbors d4', draw: (n: string) => mark(neighbors(square(n)), square(n)) },
  between: { takes: 2, example: 'between h1 h5', draw: (a: string, b: string) => mark(between(square(a), square(b)), square(a), square(b)) },
  ray: { takes: 2, example: 'ray h1 h5', draw: (a: string, b: string) => mark(ray(square(a), square(b)), square(a), square(b)) },
  occupied: { takes: 0, example: 'occupied', draw: () => onDemo(DEMO.occupied()) },
  movement: { takes: 1, example: 'movement lower', draw: (s: string) => onDemo(DEMO.blocksMovement(side(s))) },
  sight: { takes: 0, example: 'sight', draw: () => onDemo(DEMO.blocksSight()) },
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
        ` — for example: npm run show-board ${view.example}`,
    );
  }
  return (view.draw as (...rest: string[]) => string)(...args);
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

/** A mask of the demo position, under the legend that says what is on it. */
function onDemo(set: SquareSet): string {
  return `${DEMO_LEGEND}\n\n${renderSquareSet(set)}`;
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
