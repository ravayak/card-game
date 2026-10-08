/**
 * The entry point of `npm run replay`: it reads its arguments, it reads and
 * writes files, it prints, and it sets the exit code. **Nothing else** —
 * everything that thinks is in `saved-match.ts`, which is measured.
 *
 *     npm run replay -- --from 2026-10-04T12-01-16-806Z
 *     npm run replay -- next
 *     npm run replay -- back
 *     npm run replay -- end
 *     npm run replay -- show board
 *     npm run replay -- show deck lower
 *     npm run replay -- full 2026-10-04T12-01-16-806Z
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import defaultRules from '@card/rules/default.json';
import { type Rules } from '@card/engine';
import { CURSOR, FULL_DATA, FULL_LOG, LOG, MATCHES, openCursor, replayAnswer } from './saved-match';

/** The matches on the disk: a folder that holds a log, and no other (blocker B2). */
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

try {
  const done = replayAnswer(process.argv.slice(2), {
    rules: defaultRules as Rules,
    cursor: openCursor(folders().map((id) => ({ id, text: fileIn(id, CURSOR) }))),
    read: (id) => readFileSync(join(MATCHES, id, LOG), 'utf8'),
  });

  if (done.wrote !== undefined) {
    const where = join(MATCHES, done.wrote.id);
    mkdirSync(where, { recursive: true });
    writeFileSync(join(where, FULL_LOG), done.wrote.log);
    writeFileSync(join(where, FULL_DATA), `${JSON.stringify(done.wrote.data, undefined, 2)}\n`);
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
