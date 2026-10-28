/**
 * **The one place the screen talks to the engine** (story 4.1).
 *
 * The boundary of `.claude/rules/state-management.md`, and the whole of it:
 *
 * ```
 * engine → a new state → game$.set(state) → the components read
 * ```
 *
 * ⚠️ **No page renders this today.** The index showed its board until
 * 2026-10-28, when the user asked for a door to `/simulation` instead. What is
 * here is the boundary itself, and its tests still run it — it is what stories
 * 4.2 to 4.5 build the real board on.
 *
 * ⚠️ **Nothing here decides a rule.** Whose turn it is, what a piece may do,
 * whether a move is allowed — the engine answers all of it. This file hands an
 * action over and stores what comes back. The day a condition about the game
 * appears in this file, it is in the wrong place (ADR-06).
 */
import { ObservableHint, observable } from '@legendapp/state';
import defaultRules from '@card/rules/default.json' with { type: 'json' };
import {
  type Action,
  type Event,
  type Match,
  type Rules,
  type Side,
  LOWER,
  OPENING_SIDE,
  boardInForce,
  type Square,
  drawsFrom,
  newMatch,
  parsePosition,
  play,
  renderBoard,
  squareName,
} from '@card/engine';

/**
 * **A position to look at until there is a real deployment** (story 4.6).
 *
 * Two heroes and two pieces, written in the engine's own notation — the same
 * one `npm run match` reads. Nothing here is a game decision: it is a picture
 * to have something on screen.
 */
export const OPENING =
  'b2:pikeman@lower c2:archer@lower/ray:4:n e1:warrior@lower/hero:warrior ' +
  'e8:mage@upper/hero:mage f7:pikeman-2@upper';

/**
 * **The colours a crystal may take**, read from the settings — never typed in
 * a component. They are data (ADR-17): the engine knows none of them.
 */
export const COLORS: readonly string[] = (defaultRules as Rules).colors;

/** The camp that plays first in this throwaway position. */
export const FIRST: Side = OPENING_SIDE;

/**
 * **The luck of a match comes from outside the engine** (ADR-18). It imports
 * nothing, not even `crypto`, so the screen is what hands it a number — and
 * that number goes into the match, which is what makes a replay draw the same.
 */
export const seedNow = (): number => Math.floor(Math.random() * 2 ** 32);

/**
 * ⚠️ **The seed of the match shown on first load is FIXED, on purpose.**
 *
 * The page is prerendered (`npm run build` prints it `○ (Static)`), and this
 * module's state is built once when the module loads. With `seedNow()` here,
 * the server would draw one number at build time and the browser another on
 * hydration — two different matches for the same page, and React would
 * complain as soon as anything drawn at random reached the screen (review 4.1,
 * minor 9).
 *
 * Nothing is drawn yet, so nothing breaks today. A fixed number costs nothing
 * and removes the trap before story 4.6 walks into it. **A real match gets its
 * own seed from `seedNow()`, handed in when it is started** — which is the
 * deployment of story 4.6, not this page.
 */
const FIRST_SEED = 2026;

/** A match on the opening position, ready to be played. */
export function freshMatch(seed: number): Match {
  const start = { lower: { deck: [] }, upper: { deck: [] } };
  return newMatch(parsePosition(OPENING), defaultRules as Rules, start, FIRST, [], drawsFrom(seed)).match;
}

/**
 * **What the screen holds.** The match as the engine last returned it, and the
 * events of the last action — that is all the state of this story.
 *
 * The match is stored **whole**, never patched field by field: the engine
 * returns a new one each time, and storing anything else would be a second
 * truth beside it.
 */
/**
 * ⚠️ **The match is stored OPAQUE: Legend State holds it by reference and does
 * not look inside. That is what makes the screen unable to patch it.**
 *
 * Without the hint, Legend State wraps what it holds in a deep proxy, and the
 * proxy offers a `.set()` on **every field**. So this would work:
 *
 * ```ts
 * game$.match.toPlay.set('upper');   // the screen decides whose turn it is
 * ```
 *
 * …which is exactly what `.claude/rules/state-management.md` forbids: *« On ne
 * modifie jamais l'état du jeu en écrivant directement dans un observable : on
 * envoie une action, le moteur renvoie un nouvel état. »* With the hint, that
 * line throws — `toPlay.set is not a function` — and the only way left is
 * `send()`.
 *
 * ⚠️ **It is NOT about keeping the `Board` class alive.** The first version of
 * this file claimed the proxy stripped its methods; **measured at the review,
 * that is false** — `board.constructor.name` is `Board` and `unitAt` is a
 * function either way. The hint buys one thing, and it is the one above.
 *
 * Nothing is lost by it, because **we never read into the match from a
 * component**: the engine returns a whole new one each time, and the whole
 * thing is set. A value replaced whole needs no proxy to be reactive.
 */
const opaque = (match: Match) => ObservableHint.opaque(match) as Match;

/**
 * **A match on the board, stored the way `send` stores one.**
 *
 * Exported for the tests: setting `game$` by hand would skip `opaque()`, and a
 * test that skips it measures a state the application never has. That is how
 * the first version of the opaque test proved nothing (review 4.1, M1).
 */
export function reset(seed: number): void {
  game$.set({ match: opaque(freshMatch(seed)), events: [] });
}

export const game$ = observable<{ match: Match; events: readonly Event[] }>({
  match: opaque(freshMatch(FIRST_SEED)),
  events: [],
});

/**
 * **The match as the engine knows it** — and the ONE place that converts.
 *
 * `peek()` is typed as Legend State's unwrapped shape, where a class becomes
 * the bag of fields it looks like. The value really is the `Match`, because it
 * was stored opaque; it is TypeScript's mapping that cannot say so. So the cast
 * lives here, once — and **every test of this file goes through it**, so a cast
 * that lied would show at the first `current().board.unitAt(…)`.
 *
 * ⚠️ This comment used to name a test, *« keeps the board a real Board »*, that
 * **no longer exists**: it proved nothing and was replaced by *« refuses to be
 * patched field by field »* (review 4.1). A comment that names a test is a
 * promise to keep renaming it; this one names what it depends on instead.
 */
export const current = (): Match => game$.match.peek() as unknown as Match;

/**
 * **Hand an action to the engine and store what it gives back.**
 *
 * The only writer of `game$`. A refused action is not an error and not an
 * exception: the engine returns a match (unchanged) and a `refused` event, and
 * both are stored exactly as they come.
 */
export function send(action: Action): void {
  const played = play(current(), action);
  game$.set({ match: opaque(played.match), events: played.events });
}

/**
 * **The board as text** — what the screen draws until Babylon arrives (story
 * 4.4). One letter per piece, a dot for an empty square.
 *
 * `renderBoard` takes a function and asks it square by square; it is the same
 * one `npm run show-board` draws with.
 */
/**
 * ⚠️ **The screen draws `boardInForce(match)`, never `match.board`** — ADR-15,
 * and the Epic 4 says it in those words. The printed board is what the cards
 * say; the board in force is what counts now, auras and ground folded in.
 *
 * Today the screen shows one letter per piece, so the two look the same. The
 * day it shows a range, the printed one would be wrong — and this file is what
 * stories 4.3 to 4.5 will copy (review 4.1, minor 6).
 */
export const asText = (match: Match): string => {
  const board = boardInForce(match);
  return renderBoard((square: Square) => {
    const unit = board.unitAt(square);
    if (unit === undefined) return '.';
    const letter = unit.id.charAt(0);
    return unit.side === LOWER ? letter.toUpperCase() : letter.toLowerCase();
  });
};

/** The squares that carry a piece, named — what the page lists under the board. */
export const piecesOf = (match: Match): readonly string[] =>
  boardInForce(match)
    .units()
    .map((unit) => `${squareName(unit.square)} ${unit.id}@${unit.side}${unit.hero === true ? ' · hero' : ''}`)
    .sort();
