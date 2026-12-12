/**
 * **Where the simulation's files live** — and the name we print for them.
 *
 * Two questions, and they must be kept apart (story 4.1.1):
 *
 * - **the path we OPEN**: absolute, anchored on this package, hence the same
 *   wherever the command is launched from. That is what lets the web route
 *   read the same cards as `npm run match`: the Next server runs in
 *   `apps/web`, and a relative path would send it looking for
 *   `apps/web/cards.json`;
 * - **the name we PRINT**: short and readable. `check-cards` writes it at the
 *   head of what it read — `packages/cards/` reads well, where
 *   `/home/…/packages/cards/` no longer does. *(The earlier example was the
 *   refusal `no card is called X: look in packages/cards/`; it no longer sends
 *   anyone digging through a folder since 4.4, as the cards are in the
 *   database.)*
 *
 * Before story 4.1.1 the two were the same string, and that is precisely what
 * could not survive the move.
 *
 * ⚠️ **Only two files are left** *(4.3.1)*: the list of cards in play, and the
 * replay bookmark. Matches, their moves and the starts of a match are rows of
 * the database.
 */
import { existsSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';

/**
 * **The variable that moves the simulation somewhere else.**
 *
 * It exists for **two** uses, and not one more:
 *
 * | Who uses it | Why |
 * |---|---|
 * | **the tests** | they play real matches in subprocesses, and without it they would write into the user's real folder |
 * | **an agent** | `.claude/rules/build-test-dev-commands.md` forbids it to leave a match behind |
 *
 * ⚠️ **It replaces the symbolic link** that rule used to describe
 * (`ln -sfn <repository>/simulation simulation`). The link worked because the
 * paths were relative to the current folder; they no longer are.
 */
export const HOME_VARIABLE = 'CARD_SIMULATION';

/**
 * **Where this package is, when the caller has to say it.**
 *
 * ⚠️ **`import.meta.dirname` is `undefined` in a package compiled by Next** —
 * measured on 2026-10-25, on the development server: the `/simulation` page
 * returned a 500, *« The "path" argument must be of type string. Received
 * undefined »*. The code is bundled, and the path of its source file no longer
 * exists at run time.
 *
 * So it is the application that says it, **once**, in its `next.config.ts`: it
 * knows where it is, and Next replaces this read with the string at build
 * time. Outside a bundle — the command line, the tests — the variable does not
 * exist, and `import.meta.dirname` answers.
 *
 * ⚠️ **Written out in full, never `process.env[A_CONSTANT]`.** Next replaces
 * the **text** `process.env.CARD_SIMULATION_PACKAGE` at build time; a read by
 * a computed key would not be replaced, would be `undefined` in the bundle,
 * and the page would return a 500 again. That is what separates this variable
 * from `CARD_SIMULATION`, which is read at run time and whose key may indeed
 * be computed.
 *
 * ⚠️ **And no constant carries that name.** An exported `PACKAGE_VARIABLE`
 * lived for one day: nobody read it, and it invited precisely the mistake
 * above — review 4.1.1, finding 3. What is fragile about the line is held by a
 * test that **reads this file as text** (`home.test.ts`), on the model of the
 * one that holds the version in `next.config.ts`.
 */

/** This package, on the disk: `packages/simulation/`. */
const inThisPackage = (): string => process.env.CARD_SIMULATION_PACKAGE ?? join(import.meta.dirname, '..');

/**
 * **The repository**: two folders above this package, which lives in
 * `packages/simulation/`. Used only to **name** a path, never to open one.
 */
const theRepository = (): string => join(inThisPackage(), '..', '..');

/**
 * **Where the simulation lives**: the variable if it is set, otherwise this
 * package.
 *
 * ⛔ **This folder puts NO match out of harm's way** *(rewritten on 2026-12-04,
 * finding 46: it said the opposite, and that was dangerous)*. Its only
 * production caller is `cursorAt()` — `on-disk.ts` —, which names
 * `replay.json`, the replay bookmark: **the only file the simulation still
 * writes**. Matches have been rows of the database since 4.3, and **this
 * variable does not divert the database**.
 *
 * ⚠️ **So an agent working under `CARD_SIMULATION` still writes into the
 * user's matches**, and it must erase the ones it creates. That is the rule,
 * and it was rewritten to say so:
 * `.claude/rules/build-test-dev-commands.md`, *« un agent efface les parties
 * qu'il a créées »*. This very comment contradicted it word for word.
 */
export const simulationHome = (): string => process.env[HOME_VARIABLE] ?? inThisPackage();

/**
 * **A committed piece of data** — today **the cards, and them alone**: looked
 * for first in the diverted folder, **otherwise in the package**.
 *
 * ⚠️ *(Rewritten on 2026-12-03, finding 43: this comment also named "the
 * positions", and they are no longer data on the disk since 4.3 — a start of a
 * match is a row of `match_start`.)* `cardsInPlayAt()` is therefore the only
 * caller, and this function stays general because the question it asks — the
 * detour first, the package next — does not depend on what we are looking for.
 *
 * That is what makes an **empty** temporary folder usable: it only diverts
 * what we write, and plays with the real cards. And a test that puts its own
 * `cards.json` in there sees it take precedence — which is what the review of
 * story 3.8.2 demanded, *« la liste de ces tests, pas celle du dépôt »*.
 */
export function dataAt(...parts: readonly string[]): string {
  const detour = process.env[HOME_VARIABLE];
  if (detour !== undefined) {
    const there = join(detour, ...parts);
    if (existsSync(there)) return there;
  }
  return join(inThisPackage(), ...parts);
}

/** Where the list of cards in play is read. */
export const cardsInPlayAt = (): string => dataAt(CARDS_IN_PLAY);

/**
 * **The folders where the cards are read, in the order we look at them** (4.1.4).
 *
 * The cards live in `packages/cards/`, one folder per card and one file per
 * version. That is **not** a folder of `packages/simulation`, so `dataAt()`
 * cannot take care of it: it is a neighbouring package.
 *
 * ⚠️ **The detour applies all the same, and it is VERSION BY VERSION.** A
 * `cards/archer/2.json` placed in the diverted folder adds itself to the
 * repository's `1.json` instead of hiding the whole card — that is what allows
 * writing a new version in a sandbox, and it is the story's recipe. At equal
 * numbers, the detour takes precedence.
 */
export const cardRoots = (): readonly string[] => {
  const detour = process.env[HOME_VARIABLE];
  const inTheRepository = join(inThisPackage(), '..', CARDS);
  return detour === undefined ? [inTheRepository] : [join(detour, CARDS), inTheRepository];
};

/** The cards folder, named so it can be printed. */
export const cardsNamed = (): string => named(join(inThisPackage(), '..', CARDS));

/**
 * **The name we print for a path**, in this order: written from the current
 * folder if it is inside it, otherwise from the repository if it is inside it,
 * otherwise in full.
 *
 * | Where it speaks from | What is printed |
 * |---|---|
 * | the command, launched from the repository | `packages/cards` |
 * | the command, launched from `packages/` | `cards` |
 * | **the web page**, served from `apps/web` | `packages/cards` |
 * | a folder outside the repository | the whole path |
 *
 * ⚠️ **The third line is the reason for the second fallback** — review 4.1.1,
 * finding 11. The Next server runs in `apps/web`, from where this folder can
 * only be written with two `..`; without that fallback the page printed the
 * absolute path, home folder included.
 *
 * And `..` is never printed: `../../packages/cards` says nothing to whoever
 * reads an error message.
 *
 * ⚠️ **A single caller since 4.3.1**: `cardsNamed()`, in the refusal "no card
 * is called X". The other four left with their folders — see the obituary
 * further down.
 */
export const named = (where: string): string =>
  under(process.cwd(), where) ?? under(theRepository(), where) ?? where;

/**
 * **The path written from this folder** — or nothing if it is not inside it.
 *
 * The folder itself is not "inside": `relative()` returns the empty string for
 * it, and an error message that names a folder with nothing does not read.
 */
function under(folder: string, where: string): string | undefined {
  const here = relative(folder, where);
  return here === '' || here.startsWith('..') || isAbsolute(here) ? undefined : here;
}

// ⚠️ **The functions that named a folder have all gone** — in two steps.
// `positionsNamed` and `replaysNamed` on 2026-12-01 *(4.3)*, because a start
// of a match had become a row of the database and no refusal sent anyone
// digging through a folder any more. Then `matchesNamed`, `matchesAt`,
// `positionAt`, `replayAt` and `replaysToWriteAt` on 2026-12-02 *(4.3.1)*,
// along with the folders themselves. Only the two file names below are left.

/** The list of cards we want in the simulation — a committed file. */
export const CARDS_IN_PLAY = 'cards.json';
/** The package of the cards themselves — one folder per card, one file per version (4.1.4). */
export const CARDS = 'cards';
