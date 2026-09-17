/**
 * What a player can ask of a match.
 *
 * Two actions at this story, and they are the only two that need no rule of
 * economy. They differ on the one point that matters: ending a turn is only
 * for the camp whose move it is, resigning is for anyone at any moment
 * (PRD 4.6). Every other action arrives with its own rule, story by story.
 */
import { type Side } from '../board';

export const END_TURN = 'endTurn';
export const RESIGN = 'resign';

/** Every action the engine knows. A story that adds one adds it here. */
export const ACTIONS = Object.freeze([END_TURN, RESIGN] as const);
export type ActionType = (typeof ACTIONS)[number];

export type Action =
  | { readonly type: typeof END_TURN; readonly by: Side }
  | { readonly type: typeof RESIGN; readonly by: Side };
