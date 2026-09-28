/**
 * What a player can ask of a match.
 *
 * Every action arrives with its own rule, story by story. Ending a turn and
 * resigning need no rule of economy (2.1); consecrating gives the crystal just
 * gained its colour, once and for all (2.2, PRD 8.1); moving and attacking
 * each spend an activation (2.3, PRD 8.2).
 */
import { type Side, type Square } from '../board';
import { type CardId } from '../cards';
import { TIMEOUT } from './match';
import { type Color } from './rules';

export const END_TURN = 'endTurn';
export const RESIGN = 'resign';
export const CONSECRATE = 'consecrate';
export const MOVE = 'move';
export const ATTACK = 'attack';
export const PLAY_CARD = 'playCard';
// `timeout` — the clock of that camp ran out — is the reason's word (`match.ts`), used as the action's too.

/** Every action the engine knows. A story that adds one adds it here. */
export const ACTIONS = Object.freeze([END_TURN, RESIGN, CONSECRATE, MOVE, ATTACK, PLAY_CARD, TIMEOUT] as const);
export type ActionType = (typeof ACTIONS)[number];

/** One Escort brought along: the square it stands on, and the square it goes to. */
export type Follow = { readonly from: Square; readonly to: Square };

/**
 * Units are named by the square they stand on, as chess moves are — never by
 * id: the id says which card, the square says which piece, and two pikes are
 * two pieces.
 */
export type Action =
  | { readonly type: typeof END_TURN; readonly by: Side }
  | { readonly type: typeof RESIGN; readonly by: Side }
  | { readonly type: typeof CONSECRATE; readonly by: Side; readonly color: Color }
  /**
   * `bring` is what the player does with his Escorts when his hero walks (3.3):
   * one line each — where it stands now, and where he puts it. It costs no
   * activation, and it is **his** choice: nothing follows on its own.
   */
  | {
      readonly type: typeof MOVE;
      readonly by: Side;
      readonly from: Square;
      readonly to: Square;
      readonly bring?: readonly Follow[];
    }
  | { readonly type: typeof ATTACK; readonly by: Side; readonly from: Square; readonly target: Square }
  /**
   * A card from the hand: what was picked, in the order the card asks, and the
   * crystals handed over. The payment is the player's — he may hold six ways
   * of paying `{ generic: 3 }`, and which colours he keeps is a decision of
   * the game (3.1). The screen may work one out for him; the engine takes what
   * it is given and checks it.
   */
  | {
      readonly type: typeof PLAY_CARD;
      readonly by: Side;
      readonly card: CardId;
      readonly choices: readonly Square[];
      readonly pay: readonly Color[];
    }
  | { readonly type: typeof TIMEOUT; readonly by: Side };
