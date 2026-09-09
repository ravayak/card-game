/**
 * Prints the board in the terminal, to read the engine without a screen.
 *
 *   npm run show-board
 *
 * This script lives outside the engine on purpose: the engine returns
 * strings, the caller decides what to do with them (ADR-02).
 */
import { renderBoard, renderSquareNumbers, squareName } from '@card/engine';

const what = process.argv[2] ?? 'numbers';

if (what === 'names') {
  console.log(renderBoard(squareName));
} else if (what === 'numbers') {
  console.log(renderSquareNumbers());
} else {
  console.error(`unknown view: ${what} (expected "numbers" or "names")`);
  process.exit(1);
}
