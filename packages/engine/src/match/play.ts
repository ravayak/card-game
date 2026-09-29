/**
 * The one door into a match.
 *
 * ADR-02, word for word: `(state, action) → { events, new state }`. The match
 * handed in is never touched; another one comes back. Everything that changed
 * is in the events, and a refused action changes nothing at all — the very
 * same match comes back, with one event saying why.
 *
 * No action is ever applied any other way. That is what makes every match
 * replayable from its actions, and it is why there is exactly one place to
 * read when something looks wrong.
 */
import { SIDES, type Side, opposing } from '../board';
import { type Action, ATTACK, CONSECRATE, END_TURN, FACE, MOVE, PLAY_CARD, RESIGN } from './action';
import { attack, face, move } from './activation';
import { endOfTurn, fullTurnCompleted, modifiersLetGo } from './end-of-turn';
import { crystalsGained } from './in-force';
import {
  AWAITING_CONSECRATION,
  CONSECRATED,
  type Event,
  MATCH_IS_OVER,
  MATCH_OVER,
  NOTHING_TO_CONSECRATE,
  NOT_YOUR_TURN,
  REFUSED,
  RESIGNED,
  type Refusal,
  TIMED_OUT,
  TURN_BEGAN,
  TURN_ENDED,
  UNKNOWN_ACTION,
  UNKNOWN_COLOR,
  UNKNOWN_SIDE,
} from './event';
import { CONSECRATING, type Match, RESIGNATION, TIMEOUT } from './match';
import { playCard } from './spell';
import { type Played, beginTurn, finishTurnStart, withSide } from './turn';

export function play(match: Match, action: Action): Played {
  if (match.over !== undefined) return refused(match, action, MATCH_IS_OVER);

  // The type says these two cannot happen; a caller in plain JavaScript can
  // make them happen. Refused like anything else, never silently taken —
  // `opposing('red')` would otherwise quietly hand the win to the lower camp.
  if (!SIDES.includes(action.by as Side)) return refused(match, action, UNKNOWN_SIDE);

  switch (action.type) {
    case END_TURN: {
      if (action.by !== match.toPlay) return refused(match, action, NOT_YOUR_TURN);
      // A turn is not over until its colour is chosen: choosing at the end,
      // knowing what one needed, is what "for good" forbids.
      if (match.phase === CONSECRATING) return refused(match, action, AWAITING_CONSECRATION);

      // The position is read before the move is handed over: the sanction, the
      // mate, the cornered hero (end-of-turn.ts). A match that ends here does
      // not hand over — nobody gains a crystal, nobody draws.
      const ended: Event = { type: TURN_ENDED, side: match.toPlay };
      const closed = endOfTurn(match, match.toPlay);
      if (closed.match.over !== undefined) return { match: closed.match, events: [ended, ...closed.events] };

      // What has held long enough lets go — AFTER the mate has been read, so a
      // range bonus played this turn can still mate (3.2).
      const released = modifiersLetGo(closed.match);

      const next = opposing(match.toPlay);
      // One turn is both camps having played, so the number moves on when the
      // opening camp gets the move back — not at every hand-over. That is also
      // when the draw counter moves (end-of-turn.ts), and a draw hands nothing over.
      const completed = next === match.opening ? fullTurnCompleted(released.match) : { match: released.match, events: [] };
      const said = [ended, ...closed.events, ...released.events, ...completed.events];
      if (completed.match.over !== undefined) return { match: completed.match, events: said };

      const turn = next === match.opening ? match.turn + 1 : match.turn;
      const begun = beginTurn({ ...completed.match, toPlay: next, turn }, next);

      return {
        match: begun.match,
        events: [...said, { type: TURN_BEGAN, side: next, turn }, ...begun.events],
      };
    }

    case RESIGN: {
      // A decision, not a move: it costs nothing and waits for nobody's turn
      // (PRD 4.6). The only action that does not look at `toPlay` — nor at the
      // phase: one may give up while a colour is owed.
      const winner = opposing(action.by);

      return {
        match: { ...match, over: { winner, because: RESIGNATION } },
        events: [
          { type: RESIGNED, side: action.by },
          { type: MATCH_OVER, winner, because: RESIGNATION },
        ],
      };
    }

    case TIMEOUT: {
      // The clock's verdict, not a player's move: the engine keeps no time, the
      // screen or the server that holds the clock says who ran out (PRD 4.4).
      // Like resigning, it waits for nobody's turn nor phase.
      const winner = opposing(action.by);

      return {
        match: { ...match, over: { winner, because: TIMEOUT } },
        events: [
          { type: TIMED_OUT, side: action.by },
          { type: MATCH_OVER, winner, because: TIMEOUT },
        ],
      };
    }

    case CONSECRATE: {
      if (action.by !== match.toPlay) return refused(match, action, NOT_YOUR_TURN);
      // Nothing owed — at the cap, or already done this turn: the phase says so.
      if (match.phase !== CONSECRATING) return refused(match, action, NOTHING_TO_CONSECRATE);
      if (!match.rules.colors.includes(action.color)) return refused(match, action, UNKNOWN_COLOR);

      // The crystals take their colour, for good — then the rest of the start of
      // the turn, which was waiting on it: the draw, the check, the activations.
      // How many there are is read off the match again (`crystalsGained`), not
      // remembered: while a colour is owed nothing else is played, so the number
      // is the one the start of the turn announced (3.2).
      const side = match.sides[action.by];
      const count = crystalsGained(match, action.by);
      const taking = Array.from({ length: count }, () => action.color);
      const consecrated = withSide(match, action.by, {
        ...side,
        crystals: { ...side.crystals, available: [...side.crystals.available, ...taking] },
      });
      const finished = finishTurnStart(consecrated, action.by);

      return {
        match: finished.match,
        events: [{ type: CONSECRATED, side: action.by, color: action.color, count }, ...finished.events],
      };
    }

    case MOVE:
    case ATTACK:
    case FACE: {
      if (action.by !== match.toPlay) return refused(match, action, NOT_YOUR_TURN);
      if (match.phase === CONSECRATING) return refused(match, action, AWAITING_CONSECRATION);

      // The three things an activation buys: a step, a blow, and turning a
      // shooter (3.6). Each lives in activation.ts; it answers a refusal's name
      // or the match after, and only here does the name become an event.
      const bought =
        action.type === MOVE ? move(match, action) : action.type === ATTACK ? attack(match, action) : face(match, action);
      return typeof bought === 'string' ? refused(match, action, bought) : bought;
    }

    case PLAY_CARD: {
      if (action.by !== match.toPlay) return refused(match, action, NOT_YOUR_TURN);
      if (match.phase === CONSECRATING) return refused(match, action, AWAITING_CONSECRATION);

      // Same shape as an activation: spell.ts answers a refusal's name or the
      // match after. A card costs crystals and no activation (PRD 8.1).
      const played = playCard(match, action);
      return typeof played === 'string' ? refused(match, action, played) : played;
    }

    default:
      return refused(match, action, UNKNOWN_ACTION);
  }
}

/** The same match back — not a copy, the same one — and a single event. */
function refused(match: Match, action: Action, because: Refusal): Played {
  return { match, events: [{ type: REFUSED, action, because }] };
}
