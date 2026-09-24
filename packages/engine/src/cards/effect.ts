/**
 * What a card does — the *effect* of ADR-05, and nothing more than data here:
 * applying it changes a match, so it belongs to `match/spell.ts`. This file
 * holds the words and their shape, so that a card can be read without knowing
 * anything about a turn.
 *
 * An effect names the choices the player made **by their number**: the first
 * choice is 0. That is how "kill what you picked" and "put it down next to the
 * unit you picked first" are said without a word of their own.
 */
import { type Direction, type MovementBlock } from '../board';
import { type Target } from './target';

/** Put down the unit the card prints, on the chosen square — inert this turn (PRD 7.1). */
export const SUMMON = 'summon';
/** Put terrain on the chosen square — a watchtower, a wall of force. */
export const GROUND = 'ground';
/** Take the chosen unit off the board. */
export const KILL = 'kill';
/** Move the hero onto a chosen square without walking the way there. */
export const TELEPORT = 'teleport';
/** Push the chosen unit one square, straight away from where the range was counted. */
export const PUSH = 'push';
/** Exchange two chosen units. */
export const SWAP_PLACES = 'swapPlaces';
/**
 * Give activations to a unit of yours — the rarest resource there is (PRD 8.2).
 * The camp gets them to spend, and the unit named may act again even if it has
 * already walked this turn: that is what "offer an activation to a friendly
 * unit" means (the Herald, `Docs/cartes-communes.md`).
 */
export const GIVE_ACTIVATION = 'giveActivation';
/** Turn the chosen unit towards a direction — a shooter's pivot. */
export const FACE = 'face';

export const DOES = [SUMMON, GROUND, KILL, TELEPORT, PUSH, SWAP_PLACES, GIVE_ACTIVATION, FACE] as const;
export type Does = (typeof DOES)[number];

/** The hero of the side playing the card — the only unit an effect may name without a choice. */
export const OWN_HERO = 'hero';

export type Effect =
  | { readonly does: typeof SUMMON; readonly where: number }
  | { readonly does: typeof GROUND; readonly where: number; readonly ground: Ground }
  | { readonly does: typeof KILL; readonly what: number }
  /** Only the hero teleports today — the two cards that do it are his (Clignotement, Retraite). */
  | { readonly does: typeof TELEPORT; readonly who: typeof OWN_HERO; readonly to: number }
  | { readonly does: typeof PUSH; readonly who: number }
  | { readonly does: typeof SWAP_PLACES; readonly a: number; readonly b: number }
  /** `count` is printed on the card: one for the Herald, and a card may say two. */
  | { readonly does: typeof GIVE_ACTIVATION; readonly to: number; readonly count: number }
  | { readonly does: typeof FACE; readonly who: number; readonly facing: Direction };

/**
 * The terrain a card puts down, as printed. Whom it bars is said with the
 * board's own words — `BLOCKS_NOBODY`, `BLOCKS_EVERYBODY`, `BLOCKS_ENEMIES`:
 * one concept, one word (`language.md`). Ground that bars the enemy belongs to
 * whoever laid it, so the card names no camp.
 */
export type Ground = {
  readonly blocksMovement?: MovementBlock;
  readonly blocksSight?: boolean;
  readonly moveCost?: number;
  readonly rangeBonus?: number;
};

/**
 * What a card does when it is played: the choices to make, then the effects, in
 * order. **A list**, because a card may do more than one thing — Second Wind
 * turns a shooter *and* hands back an activation (`Docs/classes.md`), and the
 * card is what it is: the model bends, not the card.
 */
export type Spell = {
  readonly choices: readonly Target[];
  readonly effects: readonly Effect[];
};
