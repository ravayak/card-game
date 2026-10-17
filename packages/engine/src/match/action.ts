/**
 * What a player can ask of a match.
 *
 * Every action arrives with its own rule, story by story. Ending a turn and
 * resigning need no rule of economy (2.1); consecrating gives the crystal just
 * gained its colour, once and for all (2.2, PRD 8.1); moving, attacking and
 * turning a shooter each spend an activation (2.3, 3.6, PRD 8.2).
 */
import { type Direction, type Side, type Square } from '../board';
import { type CardId, FACE } from '../cards';
import { TIMEOUT } from './match';
import { type Color } from './rules';

export const END_TURN = 'endTurn';
export const RESIGN = 'resign';
export const CONSECRATE = 'consecrate';
export const MOVE = 'move';
export const ATTACK = 'attack';
export const PLAY_CARD = 'playCard';
export const USE_POWER = 'usePower';
/**
 * The other half of the Chamberlain's answer: **keep** the card just drawn, and
 * let the turn go on (3.7). Setting his power off throws it away; this is how
 * the player says no. It is the only action the wait accepts besides that one,
 * and outside the wait there is nothing to keep.
 */
export const KEEP = 'keep';
/**
 * Turning a shooter is **one** thing, whether a card does it or a player does:
 * the word is the card effect's word, re-exported, not a second one beside it.
 * The event both produce is `faced` as well (3.6).
 */
export { FACE };
// `timeout` — the clock of that camp ran out — is the reason's word (`match.ts`), used as the action's too.

/** Every action the engine knows. A story that adds one adds it here. */
export const ACTIONS = Object.freeze([
  END_TURN,
  RESIGN,
  CONSECRATE,
  MOVE,
  ATTACK,
  PLAY_CARD,
  FACE,
  USE_POWER,
  KEEP,
  TIMEOUT,
] as const);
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
  /**
   * A blow: who strikes, and what he strikes. **`also` is the rest of what the
   * same blow touches** — the Warrior sweeps **two** of his eight neighbours
   * and he chooses which (3.13), so he names one in `target` and the other in
   * `also`. Everybody else leaves it out: one blow, one piece.
   *
   * A list and not a second square, because the number comes from the class
   * and a class may one day touch three — the reason is the user's, quoted in
   * `implementation-artifacts/STORY-3.13-le-pouvoir-de-base-de-chaque-classe.md`
   * under *« Le coup du Guerrier, dans les mots de l'utilisateur »*. Naming
   * more pieces than the striker's blow touches is refused, never trimmed.
   */
  | {
      readonly type: typeof ATTACK;
      readonly by: Side;
      readonly from: Square;
      readonly target: Square;
      readonly also?: readonly Square[];
    }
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
      /**
       * Which way the unit the card puts down looks. A shooter holds four
       * squares on **one** line out of the eight that leave its square, so the
       * direction is the player's to pick — exactly as it is at setup, where
       * `PlacedCard` carries one. Needed only when the printed shape reads one
       * (3.6).
       */
      readonly facing?: Direction;
    }
  /**
   * Turning a shooter that is already on the board: which way it looks from now
   * on. It costs an activation, like a step and like a blow (PRD 5) — with one
   * activation a turn, a turn spent turning is a turn spent (3.6).
   */
  | { readonly type: typeof FACE; readonly by: Side; readonly from: Square; readonly facing: Direction }
  /**
   * Setting off the power of a piece already on the board: which piece, and what
   * the player clicked (3.7). It costs **no activation** — once a turn is what
   * bounds it. `choices` is empty for a power that asks nothing, like the
   * Chamberlain's, whose only two answers are to discard or to keep.
   */
  | {
      readonly type: typeof USE_POWER;
      readonly by: Side;
      readonly from: Square;
      readonly choices: readonly Square[];
    }
  | { readonly type: typeof KEEP; readonly by: Side }
  | { readonly type: typeof TIMEOUT; readonly by: Side };
