/**
 * The end of a turn — what the position says before the move is handed over
 * (PRD 4.3, "the two moments"; PRD 4.4; ADR-11).
 *
 * Read in this order, and the first that ends the match ends it:
 *
 *   1. **The sanction.** The camp ending its turn is in check: its hero dies.
 *      It had its whole turn to get out — flee, block, kill, neutralise — and
 *      did not, whoever opened the line: a Warrior who charged, a player who
 *      moved his own blocker away, a check taken at the start of the turn.
 *      One question, asked once (settled 2026-09-20).
 *   2. **Mate.** The other hero is in check and has no escape: it does not
 *      play. Read on the position — the defender is passive, it is not his
 *      turn — with `escapesOf`, which already takes the hero off the board to
 *      see the square behind him, and already reads his class.
 *   3. **Cornered.** The other hero has no escape without being in check: said
 *      as loudly as a check, and nothing more — the match goes on.
 *
 * Nothing is computed here that the board did not already answer.
 */
import { type Side, escapesOf, isCornered, isInCheck, opposing } from '../board';
import { CORNERED, type Event, MATCH_OVER } from './event';
import { CHECKMATE, HERO_DIED, type Match } from './match';
import { type Played, heroOf } from './turn';

export function endOfTurn(match: Match, side: Side): Played {
  const board = match.board;
  const other = opposing(side);
  const own = heroOf(board, side);
  const theirs = heroOf(board, other);

  if (isInCheck(own, board)) {
    return {
      match: { ...match, board: board.withoutUnit(own.square), over: { winner: other, because: HERO_DIED } },
      events: [
        { type: HERO_DIED, side, square: own.square },
        { type: MATCH_OVER, winner: other, because: HERO_DIED },
      ],
    };
  }

  if (isInCheck(theirs, board) && escapesOf(theirs, board).isEmpty()) {
    return {
      match: { ...match, over: { winner: side, because: CHECKMATE } },
      events: [
        { type: CHECKMATE, side: other },
        { type: MATCH_OVER, winner: side, because: CHECKMATE },
      ],
    };
  }

  const events: Event[] = isCornered(theirs, board) ? [{ type: CORNERED, side: other }] : [];
  return { match, events };
}
