import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { DEFAULT_VIEW, draw, reportOf } from './board-views';

/**
 * `Docs/commandes.md` lists every error message under the heading "Tous les
 * messages d'erreur", as a table of `| command | message |` rows. Nothing kept
 * those rows honest: a message added by story 1.7 had never been written down,
 * and the second review of story 1.8 caught this very checker skipping rows in
 * silence.
 *
 * Two directions, both needed:
 *
 *   - every row is run, and has to produce its message word for word;
 *   - every message the views can throw has to appear in one of those rows.
 *
 * **Run in this process, not as 21 commands.** Spawning `npx tsx` per row cost
 * about 320 ms each and took `npm test` from 1.9 s to 7.2 s. `show-board.ts`
 * does nothing but `draw(name, args)` and print, and the exit code of the real
 * command is already proven in `board-views.test.ts`.
 *
 * Only the error table is checked. The grids in that document are not: several
 * are deliberately shortened, or show two runs side by side, so they are not
 * what the command outputs, on purpose.
 */
const DOC = 'Docs/commandes.md';
const HEADING = "### Tous les messages d'erreur";

/** That section alone, from its heading to the next one. */
const errorSection = (): string => {
  const text = readFileSync(DOC, 'utf8');
  const start = text.indexOf(HEADING);
  if (start < 0) throw new Error(`${DOC} has no section titled "${HEADING}"`);
  return text.slice(start).split('\n### ')[0] ?? '';
};

/** The rows of that section: the command typed, and the message expected. */
const documentedErrors = (): Array<[string, string]> => {
  const rows: Array<[string, string]> = [];
  for (const line of errorSection().split('\n')) {
    const row = /^\| `(npm run show-board[^`]*)` \| (.+?) \|$/.exec(line);
    if (row?.[1] !== undefined && row[2] !== undefined) rows.push([row[1], row[2]]);
  }
  return rows;
};

/** `npm run show-board a "b c"` becomes what `show-board.ts` hands to `draw`. */
const asShowBoardWould = (command: string): [string, string[]] => {
  const words = (command.replace('npm run show-board', '').match(/"[^"]*"|\S+/g) ?? []).map(
    (word) => (word.startsWith('"') ? word.slice(1, -1) : word),
  );
  const [name = DEFAULT_VIEW, ...args] = words;
  return [name, args];
};

/**
 * The fixed halves of every `new Error(...)` in `scripts/board-views.ts`: a
 * template string cut wherever a value is inserted. **The longest piece of
 * each throw** is kept, not every piece above some length. A length threshold
 * let `not a side:` through, because it is eleven characters long and the
 * threshold was twelve, so that whole refusal went unchecked.
 */
const messageFragmentsOfTheViews = (): string[] => {
  const source = readFileSync('scripts/board-views.ts', 'utf8');
  const longest: string[] = [];
  for (const thrown of source.matchAll(/new Error\(\s*([\s\S]*?)\);/g)) {
    const pieces = (thrown[1] ?? '')
      .replace(/\$\{[^}]*\}/g, '\u0000')
      .split('\u0000')
      .map((piece) => piece.replace(/^[\s`'+]+|[\s`',+]+$/g, ''))
      .filter((piece) => piece.length > 0);
    const widest = [...pieces].sort((a, b) => b.length - a.length)[0];
    if (widest !== undefined) longest.push(widest);
  }
  return longest;
};

/** How many rows the document carries. Written down so one cannot vanish. */
const ROWS_WRITTEN_DOWN = 53; // 53 since 3.6: turning a shooter takes a square and a direction, and no more

describe(`every error message written in ${DOC}`, () => {
  const rows = documentedErrors();

  it('is the exact number of rows expected — one removed has to show', () => {
    // A "at least 20" threshold let a row be deleted without a sound. The
    // count is pinned instead, so removing a row OR adding one turns this red,
    // and whoever does it has to come here and say so.
    expect(rows.length).toBe(ROWS_WRITTEN_DOWN);
  });

  it.each(messageFragmentsOfTheViews())('covers what the views can throw: "%s"', (fragment) => {
    // Not "somewhere in the section": a refusal "documented" in a sentence of
    // prose, with no row to run, used to pass. It has to be in the message
    // half of a row — and every row is run by the test below.
    expect(rows.map(([, message]) => message).join('\n')).toContain(fragment);
  });

  it.each(rows)('comes out of `%s`, word for word', (command, message) => {
    const [name, args] = asShowBoardWould(command);
    let thrown: unknown;

    try {
      draw(name, args);
    } catch (error) {
      thrown = error;
    }

    expect(thrown, `${command} did not refuse anything`).toBeInstanceOf(Error);
    expect(reportOf(thrown)).toBe(message);
  });
});
