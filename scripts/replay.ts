/**
 * The entry point of `npm run replay`: it reads its arguments, it prints, and
 * it sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run replay -- --from 2026-10-04T12-01-16-806Z
 *     npm run replay -- next
 *     npm run replay -- back
 *     npm run replay -- end
 *     npm run replay -- show board
 *     npm run replay -- show deck lower
 *     npm run replay -- full 2026-10-04T12-01-16-806Z
 *
 * ⚠️ **Where the files are is NOT a question for this file** (story 4.1.1) —
 * see `scripts/match.ts`.
 */
import { keepCursor, keepFullReplay, replayAnswer, replayingOnDisk } from '@card/simulation';

try {
  const done = replayAnswer(process.argv.slice(2), replayingOnDisk());

  if (done.wrote !== undefined) keepFullReplay(done.wrote.id, done.wrote.log, done.wrote.data);
  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  console.log(done.text);
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
