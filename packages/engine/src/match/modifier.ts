/**
 * What holds for a while and then goes — the *modifier* of ADR-15, which names
 * it twice in French ("modificateur").
 *
 * **The name is shared with Duelyst, the design is not.** Their `Modifier` has
 * eighty-eight fields, it is alive, it subscribes to events and keeps a cache.
 * Ours has three fields and is a value in a list: a match goes in, a new match
 * comes out (ADR-02), and nothing ever writes on a unit of the board.
 *
 * **A date, never a countdown.** `until` names the turn at the end of which the
 * modifier dies. A countdown has to know whose turn it is, and it gets it wrong:
 * Duelyst's own `modifierStunned` declares two turns and then corrects its count
 * twice. A dated fact corrects nothing — the same shape as `lastAttackTurn` for
 * the draw by inaction (2.7).
 *
 * **An aura is NOT a modifier**, and the glossary keeps the two apart: an aura is
 * what a piece gives its neighbours, never stored, always read again
 * (`effectiveSpeed`). Nothing expires, so nothing has to be remembered.
 */
import { type Side, type Square, type Terrain } from '../board';
import { type Change, type ChangeType } from '../cards';

/**
 * What it is written on: a unit by its id, a square, or a camp. A unit is named
 * by id and not by square because it walks; a square is named because the Force
 * Wall holds ground, not a piece.
 */
export type On =
  | { readonly unit: string; readonly square?: never; readonly side?: never }
  | { readonly square: Square; readonly unit?: never; readonly side?: never }
  | { readonly side: Side; readonly unit?: never; readonly square?: never };

export type Modifier = {
  readonly change: Change;
  readonly on: On;
  /** The turn at the end of which it dies — a date, never a countdown. */
  readonly until: number;
  /**
   * The terrain the square carried **before** the card was played, put back when
   * the modifier lets go — only `unground` ever carries this.
   *
   * A Force Wall laid on a hill hides the hill; when the wall goes, the hill is
   * there again (settled 2026-09-27). Absent means the square carried nothing,
   * and letting go leaves it bare. Without this, a card that lasts two
   * hand-overs would destroy a permanent part of the board, in silence.
   */
  readonly restores?: Terrain;
  /**
   * The camp whose control is cancelled on that square — only `freed` ever
   * carries this (3.7).
   *
   * Controlling a square means one thing and one thing only: **the enemy hero
   * may not set foot there** (PRD 4.1). A piece of my own never barred my own
   * hero, so freeing a square can only ever be freeing it from the OTHER camp.
   * Written down, because a square freed from everybody would open a door in
   * both directions — the enemy hero could walk in (review 3.7, M6).
   */
  readonly against?: Side;
};

/** The modifiers written on that unit, by its id. */
export function modifiersOn(modifiers: readonly Modifier[], id: string): readonly Modifier[] {
  return modifiers.filter((one) => one.on.unit === id);
}

/** Whether that unit carries a change of this kind. */
export function carries(modifiers: readonly Modifier[], id: string, does: ChangeType): boolean {
  return modifiersOn(modifiers, id).some((one) => one.change.does === does);
}
