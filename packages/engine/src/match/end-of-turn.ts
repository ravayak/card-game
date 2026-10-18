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
import { BARE_MOVE_COST, MOTIONLESS, type Side, escapesOf, isCornered, isInCheck, opposing } from '../board';
import { hooksOf } from '../classes';
import { UNGROUND } from '../cards';
import { CORNERED, type Event, MATCH_OVER, MODIFIER_EXPIRED } from './event';
import { CHECKMATE, HERO_DIED, type Match, NO_ATTACK, handOversTaken, paidTowards, turnsWithoutAttack } from './match';
import { boardInForce, frozen, rooted } from './in-force';
import { type Played, heroOf } from './turn';

export function endOfTurn(match: Match, side: Side): Played {
  // Read on the board **in force** — printed values plus ground, auras and
  // modifiers (3.2). What gets written stays on `match.board`, which holds what
  // the cards print: a derived board is never put back on a match.
  const board = boardInForce(match);
  const other = opposing(side);
  const own = heroOf(board, side);
  const theirs = heroOf(board, other);

  if (isInCheck(own, board)) {
    return {
      match: { ...match, board: match.board.withoutUnit(own.square), over: { winner: other, because: HERO_DIED } },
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
 * Whether that camp's hero can leave the square he stands on **at all** — the
 * one question, with two causes: something holds him there *(Frost Chains)*, or
 * the price of the square is more than one turn buys (2.9).
 *
 * The price of a square is the price of leaving it, so the answer does not
 * depend on where he would go: either he can move, or he cannot move at all.
 */
function canLeave(match: Match, side: Side): boolean {
  const board = boardInForce(match);
  const hero = heroOf(board, side);

  // Held where he stands — Frost Chains. « He cannot leave » is one question with
  // several causes, and the price of his square was only the first (settled
  // 2026-09-27): a hero in check who cannot act is mate, exactly like a hero
  // bogged in mud too dear to leave (2.9).
  //
  // **Rooted counts too** (3.13): the Druid's power takes the step and leaves
  // the blow, so a rooted hero strikes and holds as before — and cannot flee.
  // Missing this, the Druid never mated anybody, where the same position with
  // Frost Chains was mate (review 3.13, blocking 2).
  if (frozen(match, hero.id) || rooted(match, hero.id)) return false;

  const speed = hero.speed ?? MOTIONLESS;
  if (speed === MOTIONLESS) return false;

  // **The ground never holds the Mage** (3.17) — the same reading as `move()`,
  // and it has to be the same or he would be declared mate on a square he can
  // leave in one turn.
  const leaving = hooksOf(hero).groundNeverHolds ? BARE_MOVE_COST : board.moveCost(hero.square);
  const needed = Math.ceil(leaving / speed);
  if (needed <= match.rules.activationsPerTurn) return true;

  // Too dear for one turn — unless he has already put something aside, and for
  // a square he may actually flee to: a payment made towards a square the enemy
  // has since closed buys him nothing (review 2.9).
  const escapes = escapesOf(hero, board);
  return escapes
    .squares()
    .some((square) => needed - paidTowards(match.sides[side], match.board, hero.id, square) <= match.rules.activationsPerTurn);
}

/**
 * What has held long enough lets go — swept **after** `endOfTurn` has read the
 * position and **before** the next turn begins (3.2).
 *
 * The order is the whole point, and it is a decision of the user: a Hunter's Eye
 * played this turn must still count when the mate is read, or a range bonus
 * could never mate. It goes on the hand-over that follows.
 */
export function modifiersLetGo(match: Match): Played {
  // The sweep runs at the END of this hand-over, so one that was to hold until
  // this hand-over has held it: `until` equal to today means gone today.
  const today = handOversTaken(match);
  const kept = match.modifiers.filter((one) => one.until > today);
  const gone = match.modifiers.filter((one) => one.until <= today);
  if (gone.length === 0) return { match, events: [] };

  // The Force Wall is the one change that leaves a mark: the ground it laid goes
  // with it, and whatever the wall was covering comes back (settled 2026-09-27).
  // Every other change was only ever read, so letting go of the line is all
  // there is to do.
  let board = match.board;
  for (const one of gone) {
    if (one.change.does !== UNGROUND || one.on.square === undefined) continue;
    board =
      one.restores === undefined
        ? board.withoutTerrain(one.on.square)
        : board.withTerrain(one.on.square, one.restores);
  }

  return {
    match: { ...match, board, modifiers: kept },
    events: gone.map((one) => ({ type: MODIFIER_EXPIRED, change: one.change, on: one.on })),
  };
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
