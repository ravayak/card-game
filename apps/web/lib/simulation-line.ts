/**
 * **Which lines carry the identifier of the open match** — and which ones do
 * not.
 *
 * The simulation in the browser keeps a match open, so it puts its identifier
 * **in front of** what is typed: `lower endTurn` goes out as
 * `<match-id> lower endTurn`, and there is no date to copy out on every line.
 * That is the whole comfort of the page compared to the terminal.
 *
 * **But three verbs do not want one**, and for two different reasons:
 *
 * | The line | Why no identifier |
 * |---|---|
 * | `start-game <position>` | it **creates** the match; there is none yet |
 * | `start-game-from <name>` | the same thing, from a saved start |
 * | `replay …` | the replay **is not a match**: it carries its own cursor, and `--from` says by itself which match it starts from |
 *
 * ⚠️ **Found by a hand-run recipe, on 2026-10-25, and by nothing else.**
 * Typed in the browser with a match open, `replay --from <match-id>` went out
 * as `<match-id> replay --from <match-id>` and answered *« not a side:
 * replay (expected lower or upper) »*: **the replay verbs were unreachable
 * from the page**, while the story promises them. No test could see it — they
 * all call `play()` with the words **already built**, never the line as a
 * player types it. The buttons did work: they already said *« no identifier »*
 * by hand.
 *
 * ⚠️ **This file imports nothing**, and that is the condition of its
 * existence: the component runs in the browser, so it cannot read
 * `lib/simulation.ts`, which touches the disk. Same cut as `lib/no-account.ts`
 * for the proxy. And `lib/simulation.ts` reads **these** constants rather than
 * its own, so that the two halves cannot contradict each other.
 */

/** The first word that sends the line to the replay rather than to the match. */
export const REPLAY = 'replay';

/** Start a match on a position written by hand. */
export const START_GAME = 'start-game';

/**
 * **Erase a match** — the verb that the window listing all your matches sends,
 * once per ticked match *(4.3.4)*.
 *
 * ⚠️ **Written here and not imported from the package**: this file is the only
 * one the browser can read, and `@card/simulation` touches the disk and the
 * database. A test confronts these words with the package's own, so that the
 * two lists cannot drift apart.
 */
export const DELETE_GAME = 'delete-game';

/** Start a match from a saved start that the database keeps. */
export const START_GAME_FROM = 'start-game-from';

/**
 * **Mark a match as a demonstration match**, and unmark it *(4.3.3)*. The two
 * verbs the window sends, written here for the same reason as `delete-game`:
 * the browser does not read `@card/simulation`, and a test confronts these
 * words with the package's own.
 */
export const DEMO_GAME = 'demo-game';
export const UNDEMO_GAME = 'undemo-game';

/** The two verbs that create a match. */
export const beginsAMatch = (words: readonly string[]): boolean => words[0] === START_GAME || words[0] === START_GAME_FROM;

/** The word the cheat sheet writes where the command expects a match identifier. */
export const A_MATCH = '<match>';

/**
 * **An example from the cheat sheet, as it is dropped into the bottom line.**
 *
 * ⚠️ **Its leading `<match>` goes away.** The page puts the identifier of the
 * open match in front of every typed line: an example that writes it again
 * goes out as `<match-id> <match> show board`, and nothing works. Nine of the
 * fifteen examples were in that case — found while writing the click test, on
 * 2026-10-26.
 *
 * ⚠️ **Leading only.** `--from <match>` carries the word as an **argument**,
 * and the replay receives no identifier in front of it: we do not touch it.
 */
export const asTyped = (example: string): string =>
  example.startsWith(`${A_MATCH} `) ? example.slice(A_MATCH.length + 1) : example;

/**
 * **True when the line must NOT receive the identifier of the open match**: it
 * creates one, or it talks to the replay.
 */
export const takesNoMatchId = (words: readonly string[]): boolean => beginsAMatch(words) || words[0] === REPLAY;

/**
 * **The quotes around a word, removed** — the ones the shell would have eaten.
 * A quote in the middle stays: `a"b` is a word like any other.
 */
export const unquoted = (word: string): string => {
  const first = word[0];
  const quoted = (first === '"' || first === "'") && word.length > 1 && word.endsWith(first);
  return quoted ? word.slice(1, -1) : word;
};

/** A quoted word, or a run of characters without whitespace. */
const WORD = /"[^"]*"|'[^']*'|\S+/g;

/**
 * **The words of a typed line, cut the way a shell cuts them**: on whitespace,
 * but **quotes hold their spaces together**.
 *
 * ⚠️ **Without this, no position could be typed.** A position carries several
 * pieces separated by spaces, so
 * `start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` arrived as
 * **three** words: the verb, the first piece, then the second — which the
 * command reads as the opening side. It answered *« not a side:
 * e8:mage@upper/hero:mage »*. Hand-run recipe of 2026-10-25.
 */
export const wordsOf = (line: string): readonly string[] => (line.match(WORD) ?? []).map(unquoted);

/**
 * **Which group the replayed match comes from** — the sentence the replay bar
 * adds to its identifier (4.1.7).
 *
 * ⚠️ **Here and not in the component.** Coverage does not measure `.tsx`
 * files; whatever decides something therefore lives in `apps/web/lib/`, which
 * is at 100%. The component only displays it.
 *
 * ⚠️ **It does not receive a `Simulation`**: this file imports nothing,
 * because the component that reads it runs in the browser. A list of objects
 * carrying an `id` is enough, and that is exactly what the page has at hand.
 */
export const fromGroup = (shipped: readonly { readonly id: string }[], id: string): string =>
  shipped.some((one) => one.id === id) ? A_SHIPPED_MATCH : ONE_OF_YOURS;

/** What the bar says about a match shipped with the game. */
export const A_SHIPPED_MATCH = 'une partie livrée avec le jeu';
/** What it says about a match played on this machine. */
export const ONE_OF_YOURS = 'une des vôtres';
