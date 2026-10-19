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
import { BARE_MOVE_COST, MOTIONLESS, SIDES, type Side, escapesOf, isCornered, isInCheck, opposing } from '../board';
import { groundHolds } from '../classes';
import { DIES, UNGROUND } from '../cards';
import { CORNERED, type Event, KILLED, MATCH_OVER, MODIFIER_EXPIRED, WATCH_OVER } from './event';
import {
  CHECKMATE,
  HERO_DIED,
  type Match,
  NO_ATTACK,
  type Outcome,
  type Watch,
  handOversTaken,
  paidTowards,
  turnsWithoutAttack,
} from './match';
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

  // **The ground does not hold everybody** (3.17, 3.18) — the same reading as
  // `move()`, and it has to be the same or a hero would be declared mate on a
  // square he can leave in one turn.
  const leaving = groundHolds(hero, board.terrainAt(hero.square)?.name)
    ? board.moveCost(hero.square)
    : BARE_MOVE_COST;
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

  // **Two changes do something of their own when they run out.** Every other
  // one was merely read while it held, so letting go of the line is all there
  // is to do.
  let board = match.board;
  const deaths: Event[] = [];
  const fallen: Side[] = [];

  for (const one of gone) {
    // The Force Wall: the ground it laid goes with it, and whatever the wall
    // was covering comes back (settled 2026-09-27).
    if (one.change.does === UNGROUND && one.on.square !== undefined) {
      board =
        one.restores === undefined
          ? board.withoutTerrain(one.on.square)
          : board.withTerrain(one.on.square, one.restores);
    }

    // The Thief's poison: the piece dies (3.18). **Armour does not save it** —
    // only a blow reads the tokens, and this is a death. It may have been
    // killed, pushed or swapped since the poison was laid, so the board is
    // asked rather than believed.
    if (one.change.does !== DIES || one.on.unit === undefined) continue;
    const dying = board.units().find((unit) => unit.id === one.on.unit);
    if (dying === undefined) continue;
    board = board.withoutUnit(dying.square);
    deaths.push({ type: KILLED, side: dying.side, id: dying.id, square: dying.square, by: DIES });
    if (dying.hero === true) fallen.push(dying.side);
  }

  const swept: Played = {
    match: { ...match, board, modifiers: kept },
    events: [...gone.map((one) => ({ type: MODIFIER_EXPIRED, change: one.change, on: one.on }) as Event), ...deaths],
  };
  const [first] = fallen;
  if (first === undefined) return swept;

  // A camp without a hero has lost, and a poisoned hero dies on his date like
  // anybody — it is the one death in the game nobody can prevent (3.18).
  //
  // **Both heroes at the same instant: nobody wins**, whatever killed them —
  // the rule does not hang on any one path. It and the user's own words are in
  // `implementation-artifacts/STORY-3.18-le-poison-l-aura-et-la-foret.md`, and
  // in `Docs/PRD.md` §4.6.
  //
  // What stood here before was a winner read off the board's order: the match
  // went to whichever hero `units()` happened to list last, so a camp won with
  // its hero dead (review 3.18).
  const outcome: Outcome =
    fallen.length === SIDES.length ? { because: HERO_DIED } : { winner: opposing(first), because: HERO_DIED };
  return {
    match: { ...swept.match, over: outcome },
    events: [...swept.events, { type: MATCH_OVER, ...outcome }],
  };
}

/**
 * **The reactions a spell laid, let go** (3.15) — the other list the match
 * carries, swept where the modifiers are swept and for the same reason: after
 * the mate has been read, never before.
 *
 * Two ways of being over, and both are read here rather than remembered:
 *
 * - its date has come — *Nécrose*, which holds until your next turn;
 * - the piece it hung from is no longer on the board — *Vieille souche*, whose
 *   creature has been killed. It had already stopped firing the instant that
 *   piece left (`whereItActs` answers nothing); this is what takes the line
 *   away and says so.
 *
 * A reaction with neither a date nor a piece — *Cycle* — is never swept: it is
 * the card, and the card holds for the match.
 */
export function watchesLetGo(match: Match): Played {
  // The sweep runs at the END of this hand-over, so one that was to hold until
  // this hand-over has held it: `until` equal to today means gone today. The
  // same reading as the modifiers, one line above.
  const today = handOversTaken(match);
  const standing = (watch: Watch): boolean =>
    (watch.until === undefined || watch.until > today) &&
    (watch.on === undefined || match.board.units().some((unit) => unit.id === watch.on));

  const kept = match.watching.filter(standing);
  if (kept.length === match.watching.length) return { match, events: [] };

  return {
    match: { ...match, watching: kept },
    events: match.watching
      .filter((watch) => !standing(watch))
      .map((watch) => ({ type: WATCH_OVER, side: watch.side, card: watch.card }) as Event),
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
