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
 *   2. **Mate.** The other hero is in check and has nowhere he can actually go:
 *      it does not play. Read on the position — the defender is passive, it is
 *      not his turn — with `escapesOf`, which already takes the hero off the
 *      board to see the square behind him, and already reads his class.
 *
 *      **And with the price of his own square** (settled 2026-09-26): a hero
 *      who cannot pay his way out of a marsh in one turn has nowhere to go,
 *      however many free squares surround him. `escapesOf` stays pure
 *      geometry — it knows nothing of activations, and all of Epic 1 depends on
 *      that — so the question is asked here, where the rules are at hand.
 *   3. **Cornered.** The other hero has no escape without being in check: said
 *      as loudly as a check, and nothing more — the match goes on.
 *
 * Nothing is computed here that the board did not already answer.
 *
 * And when a **full turn** has passed — both camps having played — the draw
 * count is read: the turns completed since the last accepted attack, the turn
 * of that attack not counting; at the number the rules give, the match is a
 * draw (PRD 4.4, chess's fifty-move rule, automatic; settled 2026-09-21). An
 * attack, killing or only denting armour, marks its turn (`activation.ts`).
 */
import { MOTIONLESS, type Side, escapesOf, isCornered, isInCheck, opposing } from '../board';
import { CORNERED, type Event, MATCH_OVER } from './event';
import { CHECKMATE, HERO_DIED, type Match, NO_ATTACK, paidTowards, turnsWithoutAttack } from './match';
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

  if (isInCheck(theirs, board) && (escapesOf(theirs, board).isEmpty() || !canLeave(match, other))) {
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

/**
 * Whether that camp's hero can pay his way out of the square he stands on,
 * with the activations of one turn — plus whatever he has already set aside
 * (2.9). The price of a square is the price of leaving it, so the answer does
 * not depend on where he would go: either he can move, or he cannot move at all.
 */
function canLeave(match: Match, side: Side): boolean {
  const hero = heroOf(match.board, side);
  const speed = hero.speed ?? MOTIONLESS;
  if (speed === MOTIONLESS) return false;

  const needed = Math.ceil(match.board.moveCost(hero.square) / speed);
  if (needed <= match.rules.activationsPerTurn) return true;

  // Too dear for one turn — unless he has already put something aside, and for
  // a square he may actually flee to: a payment made towards a square the enemy
  // has since closed buys him nothing (review 2.9).
  const escapes = escapesOf(hero, match.board);
  return escapes
    .squares()
    .some((square) => needed - paidTowards(match.sides[side], match.board, hero.id, square) <= match.rules.activationsPerTurn);
}

/**
 * A full turn is over: the draw counter goes up, and the match is a draw when
 * it reaches the rules' number — with no winner. Read after `endOfTurn`: a
 * mate on the last turn is a mate.
 */
export function fullTurnCompleted(match: Match): Played {
  // This turn is complete but `turn` has not moved yet, so the count of quiet
  // turns after it is one more than what the match reads mid-turn. Nothing is
  // stored: the turn of the last attack says it all.
  const quiet = turnsWithoutAttack(match) + 1;
  const limit = match.rules.drawAfterTurnsWithoutAttack;

  if (limit !== undefined && quiet >= limit) {
    return {
      match: { ...match, over: { because: NO_ATTACK } },
      events: [{ type: MATCH_OVER, because: NO_ATTACK }],
    };
  }
  return { match, events: [] };
}
