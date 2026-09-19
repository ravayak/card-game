/**
 * What a match is at one instant.
 *
 * Only what the stories so far need. Story 2.1 gave it the board, whose move it
 * is, the turn and the outcome; story 2.2 adds what each camp owns and the
 * phase of the turn. A state that provides for everything is a state nobody
 * can read.
 */
import { type Board, LOWER, type Side } from '../board';
import { type Color, type Rules } from './rules';

/** Turns are numbered from one, and one turn is both camps having played. */
export const FIRST_TURN = 1;

/**
 * The camp that opens a match, and opens every numbered turn after it.
 *
 * The PRD does not state it as a rule. Its sample game does it, though (PRD 11:
 * A stands on d1, so A is the lower camp, and "turn 4 — A moves… B has his
 * whole turn to answer"). Named here so that changing it is one line, not a
 * hunt.
 */
export const OPENING_SIDE: Side = LOWER;

/**
 * Why a match ended. `heroDied` is the "death of the hero" of PRD 4.6 — struck
 * by the other hero (2.3), or left in check at the end of his own turn (2.6).
 * Story 2.6 adds mate.
 */
export const RESIGNATION = 'resignation';
export const HERO_DIED = 'heroDied';
export const OUTCOMES = Object.freeze([RESIGNATION, HERO_DIED] as const);
export type Reason = (typeof OUTCOMES)[number];

export type Outcome = {
  readonly winner: Side;
  readonly because: Reason;
};

/**
 * Where a turn stands.
 *
 * `consecrating`: the camp to play has just gained a crystal and has not yet
 * given it its colour. Nothing else happens until it does — it chooses
 * **blind**, before drawing (PRD 8.3, settled 2026-09-18). `free`: the turn
 * proper, cards and activations in any order.
 *
 * This is the ONLY place that says a colour is owed. The camp's own state does
 * not repeat it: one fact written twice can be written wrong once (review 2.2).
 */
export const CONSECRATING = 'consecrating';
export const FREE = 'free';
export const PHASES = Object.freeze([CONSECRATING, FREE] as const);
export type Phase = (typeof PHASES)[number];

/** A card the engine moves around without reading: Epic 3 gives it a meaning. */
export type CardId = string;

/**
 * A camp's crystals. Each one is its colour, and nothing else: counting is the
 * length, paying is taking some out. What was spent this turn comes back at the
 * start of the next one; what was not spent does not pile up (PRD 8.1).
 */
export type Crystals = {
  readonly available: readonly Color[];
  readonly spent: readonly Color[];
};

export type SideState = {
  readonly crystals: Crystals;
  /** In order of arrival: the card drawn this turn is the last one. */
  readonly hand: readonly CardId[];
  /** In drawing order. The engine shuffles nothing: the order was drawn before. */
  readonly deck: readonly CardId[];
  /** What is left to spend this turn (PRD 8.2). */
  readonly activations: number;
  /**
   * The ids of the units that walked this turn: a unit moves once a turn
   * (settled 2026-09-19). Emptied when the turn begins, with the activations.
   * Not `moved` — that name is the event's, and this is a list.
   */
  readonly movedThisTurn: readonly string[];
};

export type Match = {
  readonly board: Board;
  /** Whose move it is. */
  readonly toPlay: Side;
  /** Goes up when `OPENING_SIDE` gets the move back, not at every hand-over. */
  readonly turn: number;
  readonly phase: Phase;
  readonly sides: Readonly<Record<Side, SideState>>;
  readonly rules: Rules;
  /** Absent while the match is being played. */
  readonly over?: Outcome;
};

/** What a camp starts with — or is picked up with. Everything else is empty. */
export type SideStart = {
  readonly deck: readonly CardId[];
  readonly hand?: readonly CardId[];
  readonly crystals?: Crystals;
};

/** A camp with nothing yet, or with what it was given. */
export function sideState(start: SideStart): SideState {
  return {
    crystals: start.crystals ?? { available: [], spent: [] },
    hand: start.hand ?? [],
    deck: start.deck,
    activations: 0,
    movedThisTurn: [],
  };
}
