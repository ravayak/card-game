/**
 * The entry point of `npm run match`: it reads its arguments, it prints, and it
 * sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run match -- start-game "<position>" [opening camp]
 *     npm run match -- start-game-from checkmate-in-the-corner
 *     npm run match -- delete-position an-old-start
 *     npm run match -- <match> lower deck snare,bolt,archer
 *     npm run match -- <match> show board
 *     npm run match -- <match> show deck lower
 *     npm run match -- <match> lower where snare
 *     npm run match -- <match> lower consecrate:white
 *     npm run match -- <match> at 3 lower move:c2:c3
 *     npm run match -- <match> rename-game "the mate of the PRD"
 *     npm run match -- <match> save-position a-start-of-mine
 *     npm run match -- <match> demo-game "the mate of the PRD"
 *     npm run match -- <match> undemo-game
 *     npm run match -- <match> delete-game
 *
 * **The environment is typed, it is not guessed** (story 4.2):
 *
 *     npm run match -- --scope local start-game "<position>"
 *     npm run match -- --scope local <match> lower consecrate:white
 *
 * ⚠️ **Where the files are is NOT a question for this file** (story 4.1.1).
 * The package answers it, and `CARD_SIMULATION` moves the whole simulation
 * elsewhere — which is how a test, or an agent, plays without writing into the
 * repository.
 */
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import pino from 'pino';
import { newMatchId } from '@card/match-log';
import {
  answer,
  appendAll,
  DEMO_GAME,
  RENAME_GAME,
  checkedToKeepAsDemo,
  checkedToRename,
  checkedToWrite,
  contextOnDisk,
  everyNameTaken,
  namedInLine,
  notKept,
  startNotKept,
  notesFor,
  overStore,
  shippedAsTyped,
  simulationOpened,
  storeChosen,
} from '@card/simulation';

/**
 * **The technical log, on the ERROR OUTPUT** — story 4.2.
 *
 * ⚠️ **Descriptor 2, and that is the whole reason for this line.** This command
 * already prints its answer on the standard output, and some fifteen tests read
 * it word for word. A log mixed into it would break them all — and, worse, it
 * would mix technical JSON into what a player reads.
 *
 * ⚠️ **And pino is called here, in the same batch that installs it.** That is
 * the condition the study sets: Duelyst had installed winston and never called
 * it, two dependencies for nothing for four years.
 */
const log = pino({ base: null }, pino.destination(2));

/**
 * **The database's two variables, read from `.env.local`** — story 4.2.
 *
 * Without this they had to be typed by hand in the terminal at every session,
 * and the user said so on 2026-12-01: *« ben oui il faut créer un .env.local
 * j'ai pas envie de me taper ces 2 lignes »*.
 *
 * ⚠️ **The file is optional, and not having it is not an error**: playing on
 * files needs nothing. It is `connectionIn` that refuses, naming what is
 * missing, and only when the database is asked for.
 *
 * ⚠️ **What is already in the environment wins**: `process.loadEnvFile` does
 * not replace a variable set by hand, so `SUPABASE_... = … npm run match` stays
 * possible to talk to another database.
 *
 * Node has been able to do it alone since 20.12 — no dependency, and the path
 * starts from the repository, not from the folder one types in.
 */
try {
  process.loadEnvFile(join(import.meta.dirname, '../.env.local'));
} catch {
  // Pas de fichier : voir ci-dessus.
}

/** The game's version at a match's birth — read, never copied by hand. */
const VERSION = (
  JSON.parse(readFileSync(join(import.meta.dirname, '../package.json'), 'utf8')) as { version: string }
).version;

try {
  // **The two options first**: they say where the match is kept, so nothing
  // can be read before they have been read.
  const chosen = storeChosen(process.argv.slice(2));
  const { words } = chosen;
  const { store, starts, held, cards } = await simulationOpened(chosen, process.env, VERSION);

  // **Where a new match's luck starts** (3.10, ADR-18). Made here, from a
  // cryptographic source: the engine imports nothing, not even `crypto`, so the
  // seed is handed in exactly as the clock is. It goes into the match, which is
  // what makes a replay draw the same squares.
  const seed = randomInt(0, 2 ** 32);

  // ⚠️ **A new match's identifier is a `uuid`**, made on this side — in
  // version 7, so sorted in the order of births, which keeps the writes
  // grouped together in the index.
  const now = newMatchId();

  // ⚠️ **The match is loaded BEFORE `answer()`**, because reading the database
  // is asynchronous and `answer()` is synchronous — and must stay so: that is
  // what keeps the command line, the web route and all their tests simple.
  //
  // **The starts of a match come from the database too** (4.3), loaded
  // beforehand for the same reason.
  const named = namedInLine(words);
  const loaded = named === undefined ? undefined : await store.read(named);
  const context = {
    ...overStore(chosen, contextOnDisk(now, seed, cards), named, loaded),
    readPosition: held.read,
    positions: held.names,
    shippedPositions: held.shipped,
  };

  const done = answer(words, context);

  // **Nothing ever writes to a match the game ships** (4.1.7) — the gate is
  // passed BEFORE the first write, and it is the package that holds it.
  checkedToWrite(words, done, shippedAsTyped(words, (await store.shipped()).map((one) => one.id)));

  // **And a match is not given another one's name** (4.3.4). The list is asked
  // for only for `rename-game`: loading it on every line would mean one more
  // query for `show board`, which has no use for it.
  // ⚠️ **And the two verbs that lay down a name** *(4.3.3)*: `demo-game` lays
  // one down too, and two demonstrations with the same name make their list
  // unreadable — the user settled it on 2026-12-06. The list is asked for only
  // for those two lines.
  const naming = words[1] === RENAME_GAME || words[1] === DEMO_GAME ? await everyNameTaken(store) : [];
  checkedToRename(words, done, naming);
  checkedToKeepAsDemo(words, done, naming);

  // **Everything that touches the disk is here**, never in `answer()`, which
  // only says what should be done there (4.1.3).
  //
  // ⚠️ **A write that fails is SAID, then thrown again.** The log explains
  // which one and why; the exit code still says it failed. Saying only « warn »
  // and exiting at 0 would lie: here, unlike on the server, nobody has their
  // answer yet — a move not written is a move lost, and the next command would
  // not see it.
  // ⚠️ **And what is named may be a start of a match** *(4.3.1, review pass 1,
  // finding 7)*. Before, this word looked only at the match: a failed write on
  // a start — `delete-position` on a shipped start, which the database refuses
  // — left **no** log line at all.
  const whichMatch = done.match?.id ?? done.removed;
  const whichStart = done.wrote?.name ?? done.erased;
  try {
    if (done.match !== undefined) {
      await store.keep(done.match);
      // **The witness**, next to the source: what the engine answered, move by
      // move, with the time this host lays down. The engine does not know it.
      if (done.lines !== undefined) await appendAll(store, done.match.id, done.lines, new Date().toISOString());
    }
    if (done.removed !== undefined) await store.forget(done.removed);
    if (done.wrote !== undefined) await starts.keep({ name: done.wrote.name, written: done.wrote.written });
    if (done.erased !== undefined) await starts.forget(done.erased);
  } catch (failed) {
    const said =
      whichMatch !== undefined
        ? notKept(whichMatch, failed)
        : whichStart === undefined
          ? undefined
          : startNotKept(whichStart, failed);
    if (said !== undefined) {
      const { level, ...facts } = said;
      log[level](facts);
    }
    throw failed;
  }

  // **What is decided lives in the package, measured; printing lives here.**
  //
  // ⚠️ **The level is taken off the object before handing it to pino**,
  // because pino writes its own: keeping it gave two `level` keys in the same
  // JSON line, `30` then `"info"`. Pinned by the test « writes one JSON line
  // per fact on the error output ».
  for (const { level, ...facts } of notesFor(words, done)) log[level](facts);

  console.log(done.text);
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
