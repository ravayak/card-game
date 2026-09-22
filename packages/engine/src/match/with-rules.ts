/**
 * Changing the rules while a match is on — the engine's side of the settings
 * panel (ADR-04: change the hero's speed during a match, without recompiling).
 * Not an action: nobody plays it, it is not a move of the game. A door for
 * tuning, as `newMatch` and `setup` are doors for creating; `play` stays the
 * only door for playing.
 *
 * What changes at once: the heroes' speed — the one rule setup copies onto a
 * piece, rewritten here so that the setting is not a dead letter (the hero
 * still walks one square, 2.3: his speed says what a dear square costs). What waits
 * for its moment: the activations at the next start of a turn, the draw at the
 * next draw, the crystal cap at the next gain — a camp above the new cap keeps
 * what it has and gains no more — and the draw by inaction at the next full
 * turn. What never applies again: the settings of setup — the grey stock, the
 * hand, the unit cap, the range cap, the home zone. Setup is over.
 */
import { SIDES } from '../board';
import { type Match } from './match';
import { type Rules, assertRules } from './rules';
import { heroOf } from './turn';

export function withRules(match: Match, rules: Rules): Match {
  if (match.over !== undefined) throw new Error('the match is over: there is nothing left to tune');
  assertRules(rules);

  // A colour may be added, never taken from a camp that holds a crystal of it:
  // the match would own something the rules no longer name.
  for (const side of SIDES) {
    const { available, spent } = match.sides[side].crystals;
    const lost = [...available, ...spent].find((colour) => !rules.colors.includes(colour));
    if (lost !== undefined) {
      throw new RangeError(`rules drop the colour ${lost}, which ${side} still holds a crystal of`);
    }
  }

  let board = match.board;
  for (const side of SIDES) {
    const hero = heroOf(board, side);
    board = board.withoutUnit(hero.square).withUnit({ ...hero, speed: rules.heroSpeed });
  }

  return { ...match, board, rules };
}
