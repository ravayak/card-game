/**
 * What `npm run check-cards` prints, and how it reads its file. Functions that
 * return values, so that tests can read them — the command itself only reads its
 * one argument, prints, and sets the exit code.
 *
 * **`problemReport`, and not `reportOf`** — that name belongs to `board-views.ts`,
 * where it means the sentence of one error. One concept, one word (`language.md`).
 */
import { type CardProblem } from '@card/engine';

/** How wide the card column is: the longest id, and at least this. */
const LEAST_WIDTH = 12;

/**
 * The cards a file holds — or nothing at all when it is not JSON. A comment in a
 * `.json` file is the case that bites: `tsc` says nothing and `JSON.parse`
 * throws, so the file is read here and the mistake is a sentence, not a stack.
 */
export function cardsFrom(text: string, file: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${file} is not JSON — a comment in a .json file is the usual reason`);
  }
}

/** One file of cards: its name, and what it holds. */
export type CardFile = {
  readonly file: string;
  readonly cards: unknown;
  readonly problems: readonly CardProblem[];
};

/**
 * The report for several files at once — the repository holds three since 3.8:
 * the common cards, the Hunter's kit and the Mage's.
 *
 * One block per file, named, so that a problem can be found. The command exits
 * on `problems`, which is all of them together.
 */
export function reportFor(files: readonly CardFile[]): { readonly text: string; readonly problems: number } {
  const blocks = files.map((one) => `${one.file}\n${problemReport(one.problems, Array.isArray(one.cards) ? one.cards.length : 0)}`);
  return { text: blocks.join('\n\n'), problems: files.reduce((sum, one) => sum + one.problems.length, 0) };
}

/**
 * One line per problem, the card first, then what is wrong — and a heading that
 * says how many of each. Nothing wrong: one line, and that is the whole report.
 */
export function problemReport(problems: readonly CardProblem[], cards: number): string {
  const many = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;
  const heading = `check-cards — ${problems.length === 0 ? 'no problem' : many(problems.length, 'problem')} in ${many(cards, 'card')}`;
  if (problems.length === 0) return heading;

  const width = Math.max(LEAST_WIDTH, ...problems.map((problem) => problem.card.length));
  return [heading, '', ...problems.map((problem) => `  ${problem.card.padEnd(width)}  ${problem.says}`)].join('\n');
}
