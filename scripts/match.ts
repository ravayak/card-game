/**
 * The entry point of `npm run match`: it reads its arguments, it prints, and it
 * sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run match -- start "<position>" [opening camp]
 *     npm run match -- start-from checkmate-in-the-corner
 *     npm run match -- <match> lower deck snare,bolt,archer
 *     npm run match -- <match> show board
 *     npm run match -- <match> show deck lower
 *     npm run match -- <match> lower where snare
 *     npm run match -- <match> lower consecrate:white
 *     npm run match -- <match> at 3 lower move:c2:c3
 *
 * ⚠️ **Where the files are is NOT a question for this file** (story 4.1.1).
 * The package answers it, and `CARD_SIMULATION` moves the whole simulation
 * elsewhere — which is how a test, or an agent, plays without writing into the
 * repository.
 */
import { randomInt } from 'node:crypto';
import { answer, contextOnDisk, keepMatch, nameForNow } from '@card/simulation';

try {
  // **Where a new match's luck starts** (3.10, ADR-18). Made here, from a
  // cryptographic source: the engine imports nothing, not even `crypto`, so the
  // seed is handed in exactly as the clock is. It goes into `match.json`, which
  // is what makes a replay draw the same squares.
  const done = answer(process.argv.slice(2), contextOnDisk(nameForNow(), randomInt(0, 2 ** 32)));

  if (done.match !== undefined) keepMatch(done.match);
  console.log(done.text);
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
