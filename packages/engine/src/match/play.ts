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
import { type Action, END_TURN, RESIGN } from './action';
import {
  type Event,
  MATCH_IS_OVER,
  MATCH_OVER,
  NOT_YOUR_TURN,
  REFUSED,
  RESIGNED,
  type Refusal,
  TURN_BEGAN,
  TURN_ENDED,
  UNKNOWN_ACTION,
  UNKNOWN_SIDE,
} from './event';
import { type Match, OPENING_SIDE, RESIGNATION } from './match';

export type Played = { readonly match: Match; readonly events: readonly Event[] };

export function play(match: Match, action: Action): Played {
  if (match.over !== undefined) return refused(match, action, MATCH_IS_OVER);

  // The type says these two cannot happen; a caller in plain JavaScript can
  // make them happen. Refused like anything else, never silently taken —
  // `opposing('red')` would otherwise quietly hand the win to the lower camp.
  if (!SIDES.includes(action.by as Side)) return refused(match, action, UNKNOWN_SIDE);

  switch (action.type) {
    case END_TURN: {
      if (action.by !== match.toPlay) return refused(match, action, NOT_YOUR_TURN);

      const next = opposing(match.toPlay);
      // One turn is both camps having played, so the number moves on when the
      // opening camp gets the move back — not at every hand-over.
      const turn = next === OPENING_SIDE ? match.turn + 1 : match.turn;

      return {
        match: { ...match, toPlay: next, turn },
        events: [
          { type: TURN_ENDED, side: match.toPlay },
          { type: TURN_BEGAN, side: next, turn },
        ],
      };
    }

    case RESIGN: {
      // A decision, not a move: it costs nothing and waits for nobody's turn
      // (PRD 4.6). The only action that does not look at `toPlay`.
      const winner = opposing(action.by);

      return {
        match: { ...match, over: { winner, because: RESIGNATION } },
        events: [
          { type: RESIGNED, side: action.by },
          { type: MATCH_OVER, winner, because: RESIGNATION },
        ],
      };
    }

    default:
      return refused(match, action, UNKNOWN_ACTION);
  }
}

/** The same match back — not a copy, the same one — and a single event. */
function refused(match: Match, action: Action, because: Refusal): Played {
  return { match, events: [{ type: REFUSED, action, because }] };
}
