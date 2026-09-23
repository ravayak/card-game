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
import { type Direction } from '../board';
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
/** Give an activation back to the camp — the rarest resource there is (PRD 8.2). */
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
  | { readonly does: typeof GIVE_ACTIVATION }
  | { readonly does: typeof FACE; readonly who: number; readonly facing: Direction };

/** Whom the ground bars, as a card says it. Left out: nobody. */
export const BARS_NOBODY = 'nobody';
export const BARS_EVERYBODY = 'everybody';
/** The enemies of whoever laid it — the card does not name a camp, the player is one. */
export const BARS_ENEMIES = 'enemies';
export const BARS = [BARS_NOBODY, BARS_EVERYBODY, BARS_ENEMIES] as const;
export type Bars = (typeof BARS)[number];

/**
 * The terrain a card puts down, as printed. The board's own `Terrain` says the
 * same thing; a card repeats it rather than importing a piece of the board,
 * because a card is data and this is what its JSON will hold.
 */
export type Ground = {
  readonly blocksMovement?: Bars;
  readonly blocksSight?: boolean;
  readonly moveCost?: number;
  readonly rangeBonus?: number;
};

/** What a card does when it is played: the choices to make, then the effect. */
export type Spell = {
  readonly choices: readonly Target[];
  readonly effect: Effect;
};
