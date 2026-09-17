/**
 * What a match says happened.
 *
 * An event describes what took place, never what to show for it: `turnEnded`,
 * not `showEndTurnAnimation`. The interface and the sound layer listen to this
 * flow (ADR-14); they do not dictate it.
 *
 * A refusal is an event too, not a thrown error. An error stops the program; a
 * refusal is an **answer** — the interface has to display it, a log has to keep
 * it. Errors are kept for what should never happen at all.
 */
import { type Side } from '../board';
import { type Action } from './action';
import { type Reason } from './match';

/**
 * Why an action was refused — a **name**, not a sentence. The sentence is the
 * business of `text.ts`, and of the interface one day, in the player's
 * language. Same shape as `Outcome.because`: one name per value, a list, the
 * type read off the list.
 */
export const MATCH_IS_OVER = 'matchIsOver';
export const NOT_YOUR_TURN = 'notYourTurn';
export const UNKNOWN_ACTION = 'unknownAction';
export const UNKNOWN_SIDE = 'unknownSide';
export const REFUSALS = Object.freeze([MATCH_IS_OVER, NOT_YOUR_TURN, UNKNOWN_ACTION, UNKNOWN_SIDE] as const);
export type Refusal = (typeof REFUSALS)[number];

export const TURN_ENDED = 'turnEnded';
export const TURN_BEGAN = 'turnBegan';
export const RESIGNED = 'resigned';
export const MATCH_OVER = 'matchOver';
export const REFUSED = 'refused';

export const EVENTS = Object.freeze([TURN_ENDED, TURN_BEGAN, RESIGNED, MATCH_OVER, REFUSED] as const);
export type EventType = (typeof EVENTS)[number];

export type Event =
  | { readonly type: typeof TURN_ENDED; readonly side: Side }
  | { readonly type: typeof TURN_BEGAN; readonly side: Side; readonly turn: number }
  | { readonly type: typeof RESIGNED; readonly side: Side }
  | { readonly type: typeof MATCH_OVER; readonly winner: Side; readonly because: Reason }
  | { readonly type: typeof REFUSED; readonly action: Action; readonly because: Refusal };
