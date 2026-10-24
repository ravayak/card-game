/**
 * The entry point of `npm run match`: it reads its arguments, it reads and
 * writes files, it prints, and it sets the exit code. **Nothing else** —
 * everything that thinks is in `saved-match.ts`, which is measured.
 *
 *     npm run match -- start "<position>" [opening camp]
 *     npm run match -- start-from checkmate-in-the-corner
 *     npm run match -- <match> lower deck snare,bolt,archer
 *     npm run match -- <match> show board
 *     npm run match -- <match> show deck lower
 *     npm run match -- <match> lower where snare
 *     npm run match -- <match> lower consecrate:white
 *     npm run match -- <match> at 3 lower move:c2:c3
 */
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import defaultRules from '@card/rules/default.json';
import generic from '@card/cards/generic.json';
import hunter from '@card/cards/hunter.json';
import mage from '@card/cards/mage.json';
import priest from '@card/cards/priest.json';
import druid from '@card/cards/druid.json';
import { type Card, type Rules } from '@card/engine';
import { LOG, MATCHES, POSITIONS, answer, freeName } from './saved-match';

try {
  const done = answer(process.argv.slice(2), {
    rules: defaultRules as Rules,
    kits: [...generic, ...hunter, ...mage, ...priest, ...druid] as readonly Card[],
    inPlay: JSON.parse(readFileSync('simulation/cards.json', 'utf8')),
    readPosition: (name: string) => readFileSync(join(POSITIONS, `${name}.json`), 'utf8'),
    read: (id: string) => readFileSync(join(MATCHES, id, LOG), 'utf8'),
    now: freeName(new Date().toISOString().replace(/[:.]/g, '-'), (id) => existsSync(join(MATCHES, id))),
    // **Where a new match's luck starts** (3.10, ADR-18). Made here, from a
    // cryptographic source: the engine imports nothing, not even `crypto`, so
    // the seed is handed in exactly as the clock is. It goes into `match.json`,
    // which is what makes a replay draw the same squares.
    seed: randomInt(0, 2 ** 32),
  });

  if (done.match !== undefined) {
    mkdirSync(join(MATCHES, done.match.id), { recursive: true });
    writeFileSync(join(MATCHES, done.match.id, LOG), `${JSON.stringify(done.match, undefined, 2)}\n`);
  }
  console.log(done.text);
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
