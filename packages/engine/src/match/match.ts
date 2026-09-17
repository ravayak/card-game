/**
 * What a match is at one instant.
 *
 * Only what this story needs. Crystals, hands, decks and activations arrive
 * with the story that uses them (2.2) — a state that provides for everything
 * is a state nobody can read.
 */
import { type Board, LOWER, type Side } from '../board';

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

/** Why a match ended. Story 2.7 adds mate and the death of the hero. */
export const RESIGNATION = 'resignation';
export const OUTCOMES = Object.freeze([RESIGNATION] as const);
export type Reason = (typeof OUTCOMES)[number];

export type Outcome = {
  readonly winner: Side;
  readonly because: Reason;
};

export type Match = {
  readonly board: Board;
  /** Whose move it is. */
  readonly toPlay: Side;
  /** Goes up when `OPENING_SIDE` gets the move back, not at every hand-over. */
  readonly turn: number;
  /** Absent while the match is being played. */
  readonly over?: Outcome;
};

/** A match about to start on that board: turn one, the opening camp to play. */
export function newMatch(board: Board): Match {
  return { board, toPlay: OPENING_SIDE, turn: FIRST_TURN };
}
