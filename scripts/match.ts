/**
 * The entry point of `npm run match`: it reads its arguments, it reads and
 * writes files, it prints, and it sets the exit code. **Nothing else** —
 * everything that thinks is in `saved-match.ts`, which is measured.
 *
 *     npm run match -- start "<position>" [opening camp]
 *     npm run match -- start-from checkmate-in-the-corner
 *     npm run match -- lower deck snare,bolt,archer
 *     npm run match -- show board
 *     npm run match -- show deck lower
 *     npm run match -- lower where snare
 *     npm run match -- lower consecrate:white
 */
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import defaultRules from '@card/rules/default.json';
import generic from '@card/cards/generic.json';
import hunter from '@card/cards/hunter.json';
import mage from '@card/cards/mage.json';
import priest from '@card/cards/priest.json';
import druid from '@card/cards/druid.json';
import { type Card, type Rules } from '@card/engine';
import { CURSOR, LOG, MATCHES, POSITIONS, answer, freeName, lineFallsOn, openCursor } from './saved-match';

/**
 * The matches on the disk: a folder that holds a log. **A folder without one is
 * not a match** — a lone `replay.json` left behind by a deleted match used to
 * kill every verb, `start` included (blocker B2, review 3.8.2).
 */
const folders = (): string[] =>
  existsSync(MATCHES)
    ? readdirSync(MATCHES, { withFileTypes: true })
        .filter((one) => one.isDirectory())
        .map((one) => one.name)
        .filter((id) => existsSync(join(MATCHES, id, LOG)))
    : [];
const fileIn = (id: string, name: string): string | undefined => {
  const where = join(MATCHES, id, name);
  return existsSync(where) ? readFileSync(where, 'utf8') : undefined;
};
const logOf = (id: string): string => readFileSync(join(MATCHES, id, LOG), 'utf8');

try {
  const here = folders();
  const cursor = openCursor(here.map((id) => ({ id, text: fileIn(id, CURSOR) })));

  const done = answer(process.argv.slice(2), {
    rules: defaultRules as Rules,
    kits: [...generic, ...hunter, ...mage, ...priest, ...druid] as readonly Card[],
    inPlay: JSON.parse(readFileSync('simulation/cards.json', 'utf8')),
    readPosition: (name: string) => readFileSync(join(POSITIONS, `${name}.json`), 'utf8'),
    now: freeName(new Date().toISOString().replace(/[:.]/g, '-'), (id) => existsSync(join(MATCHES, id))),
    // **Where a new match's luck starts** (3.10, ADR-18). Made here, from a
    // cryptographic source: the engine imports nothing, not even `crypto`, so
    // the seed is handed in exactly as the clock is. It goes into `match.json`,
    // which is what makes a replay draw the same squares.
    seed: randomInt(0, 2 ** 32),
    ...lineFallsOn(here, cursor, logOf),
  });

  if (done.match !== undefined) {
    mkdirSync(join(MATCHES, done.match.id), { recursive: true });
    writeFileSync(join(MATCHES, done.match.id, LOG), `${JSON.stringify(done.match, undefined, 2)}\n`);
  }
  if (done.cursor !== undefined) {
    // One replay at a time: writing a cursor takes the others away, so that
    // which match is open is never a question of which folder is newest.
    for (const id of folders()) if (id !== done.cursor.id) rmSync(join(MATCHES, id, CURSOR), { force: true });
    mkdirSync(join(MATCHES, done.cursor.id), { recursive: true });
    writeFileSync(join(MATCHES, done.cursor.id, CURSOR), `${JSON.stringify({ at: done.cursor.at })}\n`);
  }
  console.log(done.text);
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
