/**
 * The entry point of `npm run replay`: it reads its arguments, it prints, and
 * it sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run replay -- --scope local --from 01a22806-e06e-7ccb-b84a-e83665923523
 *     npm run replay -- --scope local next
 *     npm run replay -- --scope local back
 *     npm run replay -- --scope local end
 *     npm run replay -- --scope local show board
 *     npm run replay -- --scope local show deck lower
 *     npm run replay -- --scope local full 01a22806-e06e-7ccb-b84a-e83665923523
 *
 * **`--scope` is mandatory** *(story 4.3)*: the same database carries both
 * environments, so a guessed value would make someone who wanted `prod` read
 * `local`.
 *
 * ⚠️ **The replay's bookmark stays on disk**, even for a match the database
 * carries. Where one stands in reading it is a matter for this machine: two
 * people reviewing the same match do not trail each other.
 *
 * ⚠️ **Where the files are is NOT a question for this file** (story 4.1.1) —
 * see `scripts/match.ts`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  FROM,
  cardsOfMatch,
  checkedLog,
  driftIn,
  keepCursor,
  replayAnswer,
  replayingOnDisk,
  cardsOpened,
  storeChosen,
  overStore,
  storeOpened,
} from '@card/simulation';

/** The database's two variables — see `scripts/match.ts`. */
try {
  process.loadEnvFile(join(import.meta.dirname, '../.env.local'));
} catch {
  // Pas de fichier : voir ci-dessus.
}

/** The game's version — see `scripts/match.ts`. A replay writes none. */
const VERSION = (
  JSON.parse(readFileSync(join(import.meta.dirname, '../package.json'), 'utf8')) as { version: string }
).version;

try {
  const chosen = storeChosen(process.argv.slice(2));
  const { words } = chosen;
  // **The cards come from the database** *(4.4)* — nothing reads
  // `packages/cards/` at run time any more. Loaded beforehand, like the match:
  // a read in the database is asynchronous, and `replayAnswer()` is synchronous.
  const cards = await cardsOpened(chosen, process.env);
  const disk = replayingOnDisk(cards);

  // **The match the line reviews**: the one `--from` names, otherwise the one
  // the bookmark stands on. Loaded **before** `replayAnswer()`, which is
  // synchronous and must stay so.
  const named = words[0] === FROM ? words[1] : disk.cursor?.id;
  const store = storeOpened(chosen, process.env, VERSION);
  const loaded = named === undefined ? undefined : await store.read(named);
  const replaying = overStore(chosen, disk, named, loaded);

  const done = replayAnswer(words, replaying);

  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  console.log(done.text);

  // **DOES THE REPLAY GIVE BACK WHAT HAPPENED?** (4.2) — the question the
  // witness exists for, and the story's third end criterion.
  //
  // ⚠️ **After the answer, and only on `--from`.** That is the moment a match
  // is opened: putting it on `next` would say it again at every move. And
  // silence is the right answer — eyes are only raised on a disagreement.
  if (words[0] === FROM && named !== undefined) {
    const saved = loaded ?? checkedLog(named, JSON.parse(replaying.read(named)));
    for (const said of driftIn(saved, cardsOfMatch(saved, cards), await store.moves(named))) {
      console.error(said);
    }
  }
  
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
