/**
 * The entry point of `npm run match`: it reads its arguments, it prints, and it
 * sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run match -- start "<position>" [opening camp]
 *     npm run match -- start-from checkmate-in-the-corner
 *     npm run match -- delete-position an-old-start
 *     npm run match -- <match> lower deck snare,bolt,archer
 *     npm run match -- <match> show board
 *     npm run match -- <match> show deck lower
 *     npm run match -- <match> lower where snare
 *     npm run match -- <match> lower consecrate:white
 *     npm run match -- <match> at 3 lower move:c2:c3
 *     npm run match -- <match> rename "the mate of the PRD"
 *     npm run match -- <match> save-as a-start-of-mine
 *     npm run match -- <match> keep-as a-match-of-mine
 *     npm run match -- <match> delete
 *
 * ⚠️ **Where the files are is NOT a question for this file** (story 4.1.1).
 * The package answers it, and `CARD_SIMULATION` moves the whole simulation
 * elsewhere — which is how a test, or an agent, plays without writing into the
 * repository.
 */
import { randomInt } from 'node:crypto';
import {
  answer,
  checkedToWrite,
  contextOnDisk,
  forgetMatch,
  forgetPosition,
  keepMatch,
  keepPosition,
  keepReference,
  nameForNow,
  replaysOnDisk,
} from '@card/simulation';

try {
  // **Where a new match's luck starts** (3.10, ADR-18). Made here, from a
  // cryptographic source: the engine imports nothing, not even `crypto`, so the
  // seed is handed in exactly as the clock is. It goes into `match.json`, which
  // is what makes a replay draw the same squares.
  const words = process.argv.slice(2);
  const done = answer(words, contextOnDisk(nameForNow(), randomInt(0, 2 ** 32)));

  // **Rien n'écrit jamais une partie de référence** (4.1.7) — la porte est
  // passée AVANT la première écriture, et c'est le paquet qui la tient.
  checkedToWrite(words, done, replaysOnDisk());

  // **Everything that touches the disk is here**, never in `answer()`, which
  // only says what should be done there (4.1.3).
  if (done.match !== undefined) keepMatch(done.match);
  if (done.removed !== undefined) forgetMatch(done.removed);
  if (done.wrote !== undefined) keepPosition(done.wrote.name, done.wrote.written);
  if (done.erased !== undefined) forgetPosition(done.erased);
  if (done.kept !== undefined) keepReference(done.kept);
  console.log(done.text);
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
