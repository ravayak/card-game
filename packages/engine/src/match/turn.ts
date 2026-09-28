/**
 * The start of a turn — what happens to a camp before it plays (PRD 8.3).
 *
 *   1. its spent crystals come back;
 *   2. under the cap, it gains one crystal, with no colour yet — and here the
 *      engine STOPS and waits for the colour;
 *   3. the crystal takes its colour;
 *   4. it draws a card;
 *   5. it is told if its hero is in check;
 *   6. its activations come back, and every unit may walk again.
 *
 * The colour comes before the draw, on purpose: choosing after drawing would
 * be choosing with the new card in hand. The PRD writes the colour first, so
 * the choice is made **blind** (settled 2026-09-18).
 *
 * Split in two because a player's decision sits in the middle: `beginTurn`
 * does 1 and 2, `finishTurnStart` does 4 to 6 — right away when there is
 * nothing to consecrate, after `consecrate` otherwise.
 */
import { type Board, LOWER, type Side, type Square, UPPER, type Unit, isInCheck, opposing } from '../board';
import { type Card } from '../cards';
import { CRYSTALS_RETURNED, CRYSTAL_GAINED, DECK_EMPTY, DREW, type Event, IN_CHECK, PAYMENT_LOST } from './event';
import {
  CONSECRATING,
  FIRST_TURN,
  FREE,
  type Match,
  NO_ATTACK_YET,
  OPENING_SIDE,
  type SideStart,
  type SideState,
  sideState,
  standing,
} from './match';
import { crystalsGained } from './in-force';
import { type Rules, assertRules } from './rules';

export type Played = { readonly match: Match; readonly events: readonly Event[] };

/**
 * A match about to start on that board: turn one, and the opening camp's turn
 * already begun — its first crystal gained and waiting for a colour.
 *
 * `opening` is the camp that won the initiative (`setup`); left out, the lower
 * camp opens, as at a tie. Both camps need a hero on the board: without one
 * there is nobody to put in check, and the whole game is about him.
 */
export function newMatch(
  board: Board,
  rules: Rules,
  start: Readonly<Record<Side, SideStart>>,
  opening: Side = OPENING_SIDE,
  cards: readonly Card[] = [],
): Played {
  assertRules(rules);
  heroOf(board, opening);
  heroOf(board, opposing(opening));

  const match: Match = {
    board,
    toPlay: opening,
    opening,
    turn: FIRST_TURN,
    lastAttackTurn: NO_ATTACK_YET,
    phase: FREE,
    sides: {
      [LOWER]: sideState(start[LOWER]),
      [UPPER]: sideState(start[UPPER]),
    },
    rules,
    cards,
    modifiers: [],
  };

  return beginTurn(match, opening);
}

/** Steps 1 and 2. Ends in `consecrating` under the cap, or goes straight on. */
export function beginTurn(match: Match, side: Side): Played {
  const before = match.sides[side];
  const returned = before.crystals.spent.length;
  const events: Event[] = [];

  const crystals = {
    available: [...before.crystals.available, ...before.crystals.spent],
    spent: [],
  };
  if (returned > 0) events.push({ type: CRYSTALS_RETURNED, side, count: returned });

  const afterReturn = withSide(match, side, { ...before, crystals });

  // One a turn, plus what the camp's pieces give it — the Jester (3.2). Read
  // off the match, never stored: `consecrate` reads the same number again.
  const gained = crystalsGained(afterReturn, side);
  if (gained > 0) events.push({ type: CRYSTAL_GAINED, side, count: gained });

  // The phase alone says a colour is owed — nothing on the camp repeats it.
  if (gained > 0) {
    return { match: { ...afterReturn, phase: CONSECRATING }, events };
  }
  const finished = finishTurnStart(afterReturn, side);
  return { match: finished.match, events: [...events, ...finished.events] };
}

/** Steps 4 to 6: the draw, the check, the activations. Ends in `free`. */
export function finishTurnStart(match: Match, side: Side): Played {
  const before = match.sides[side];
  const events: Event[] = [];

  // As many cards as the rules say, from the top; one `drew` each. A deck that
  // runs out first says so once, and the camp goes on with what it has (PRD 7.3).
  const drawn = before.deck.slice(0, match.rules.drawPerTurn);
  const hand = [...before.hand, ...drawn];
  const deck = before.deck.slice(drawn.length);
  for (const card of drawn) events.push({ type: DREW, side, card });
  if (drawn.length < match.rules.drawPerTurn) events.push({ type: DECK_EMPTY, side });

  if (isInCheck(heroOf(match.board, side), match.board)) events.push({ type: IN_CHECK, side });

  // What was set aside is lost when the square aimed at has been taken, and
  // when the unit is no longer standing where it paid — killed, pushed,
  // teleported or swapped away (2.9, review). Read here, at the start of the
  // turn, because a refusal never changes a match.
  const kept = standing(before, match.board).filter((one) => free(match.board, one.to, side));
  for (const one of before.paying) {
    if (!kept.includes(one)) events.push({ type: PAYMENT_LOST, side, id: one.id });
  }

  const ready = withSide(match, side, {
    ...before,
    hand,
    deck,
    activations: match.rules.activationsPerTurn,
    movedThisTurn: [],
    mayWalkAgain: [],
    inert: [],
    paying: kept,
  });

  return { match: { ...ready, phase: FREE }, events };
}

/** Whether a square is still there to be walked onto by this side. */
function free(board: Board, square: Square, side: Side): boolean {
  return board.unitAt(square) === undefined && !board.blocksMovement(side).has(square);
}

/** The match with one camp's state replaced. */
export function withSide(match: Match, side: Side, state: SideState): Match {
  return { ...match, sides: { ...match.sides, [side]: state } };
}

/**
 * That camp's hero — which has to be there. Without one there is nobody to put
 * in check, and the whole game is about him. Checked when a match is made, and
 * asked the same way ever after — here, at the start of a turn, and at its end
 * (`end-of-turn.ts`) — so that no two places can disagree.
 */
export function heroOf(board: Board, side: Side): Unit {
  const hero = board.heroOf(side);
  if (hero === undefined) throw new Error(`${side} has no hero on this board: mark one unit with /hero`);
  return hero;
}
