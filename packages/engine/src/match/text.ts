/**
 * Reading a match, and what it said, by eye. Same purpose as `board/text.ts`:
 * text comes back, the caller prints it.
 */
import { renderPosition } from '../board';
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
import { type Action } from './action';
import { type Match } from './match';

/** `turn 3 — upper to play`, or who won and why, then the position. */
export function renderMatch(match: Match): string {
  const heading =
    match.over === undefined
      ? `turn ${match.turn} — ${match.toPlay} to play`
      : `over — ${match.over.winner} wins by ${match.over.because}`;

  return `${heading}\nposition: ${renderPosition(match.board)}`;
}

/** One line per event, in the order they happened. */
export function renderEvents(events: readonly Event[]): string {
  return events.map(renderEvent).join('\n');
}

function renderEvent(event: Event): string {
  switch (event.type) {
    case TURN_ENDED:
      return `${event.side} ended their turn`;
    case TURN_BEGAN:
      return `turn ${event.turn} — ${event.side} to play`;
    case RESIGNED:
      return `${event.side} resigned`;
    case MATCH_OVER:
      return `over — ${event.winner} wins by ${event.because}`;
    case REFUSED:
      return `refused ${event.action.type} by ${event.action.by}: ${reasonFor(event.because, event.action)}`;
  }
}

/** The sentence behind a refusal's name — the engine keeps the name, this keeps the words. */
function reasonFor(refusal: Refusal, action: Action): string {
  switch (refusal) {
    case MATCH_IS_OVER:
      return 'the match is over';
    case NOT_YOUR_TURN:
      return `it is not ${action.by} to play`;
    case UNKNOWN_ACTION:
      return `unknown action: ${action.type}`;
    case UNKNOWN_SIDE:
      return `unknown camp: ${action.by}`;
  }
}
