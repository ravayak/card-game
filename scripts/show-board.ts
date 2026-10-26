/**
 * Prints the board in the terminal, to read the engine without a screen.
 *
 *   npm run show-board                      the square numbers
 *   npm run show-board names                the square names
 *   npm run show-board set h4,h5,h6         a set of squares
 *   npm run show-board neighbors d4         the squares touching one
 *   npm run show-board between h1 h5        the gap between two aligned squares
 *   npm run show-board ray h1 h5            the whole line through two squares
 *   npm run show-board occupied "<pos>"     where the units stand
 *   npm run show-board movement lower "<pos>"
 *                                           what bars the way to one camp
 *   npm run show-board sight "<pos>"        what stops a ray
 *   npm run show-board coverage d1 ray:4:n "<pos>"
 *                                           what a shape reaches from a square
 *   npm run show-board control d1 "<pos>"   what the unit there holds
 *   npm run show-board reach d4 "<pos>"     where the unit there can walk
 *   npm run show-board escapes h5 "<pos>"   where the hero there can flee
 *   npm run show-board homeZone lower      where that camp deploys
 *   npm run show-board play lower <actions> "<pos>"
 *                                           what a camp's actions do to a match
 *   npm run show-board setup "<lower>" "<upper>"
 *                                           the match the two deployments make
 *
 * Sixteen displays in all — the same list as `Docs/commandes/show-board.md`, which holds
 * every option and its output.
 *
 * A position is written in the notation of story 1.5, one placement per square:
 *
 *   npm run show-board sight "h5:hero@upper e4:blocks-all+blocks-sight"
 *
 * Everything this prints is built in `board-views.ts`, which returns strings
 * and is covered by tests — this file holds no branch of its own. What is left
 * here is what a coverage run cannot see: reading the arguments, printing, and
 * the exit code. `board-views.test.ts` runs this very file as a command and
 * checks both exit codes.
 */
import { DEFAULT_VIEW, draw, reportOf } from '@card/simulation';

const [name = DEFAULT_VIEW, ...args] = process.argv.slice(2);

try {
  console.log(draw(name, args));
} catch (error) {
  console.error(reportOf(error));
  process.exit(1);
}
