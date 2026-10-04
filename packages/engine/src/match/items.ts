/**
 * What a **case object** does to whoever has just arrived on its square — the
 * Hunter's snare (3.8).
 *
 * **One place decides, and it is this one.** A unit arrives on a square in ten
 * ways, and every one of them calls `sprang` with the square landed on:
 *
 *   1. it **walks** there;
 *   2. it **jumps** there — a Rider, which goes in a line and leaps what is in
 *      the way: only the square it lands on is read;
 *   3. an **Escort walks with its hero**, freely;
 *   4. the **Escort steps aside** for a hero in check, taking his square;
 *   5. the **Thief trades places** with a friend, who is displaced onto his;
 *   6. a card **summons** a creature;
 *   7. a card **teleports** the hero;
 *   8. a card **pushes** a unit;
 *   9. a card **trades two of your own** — two arrivals, both read;
 *  10. the match is **set up** with it there.
 *
 * The first nine go through `move`, `usePower` or a card, and all of them land
 * here. **The tenth cannot spring anything**: no card lays an object before turn
 * one, so nothing is ever waiting at setup. The rule is written once, and the
 * ten cannot drift apart.
 *
 * **It is a trigger sewn by hand, and that is deliberate** (3.8): one object,
 * one event. The general mechanism — a modifier that watches the actions pass,
 * as Duelyst's fifty-one death rattles do — is story 3.10, and it is meant to
 * take this over without the card being rewritten.
 */
import { type Board, KILLER, type Square } from '../board';
import { type Event, KILLED, SPRUNG } from './event';
import { type Match } from './match';

/** The board after the object on that square has done its work, and what it said. */
export type Sprang = {
  readonly board: Board;
  readonly events: readonly Event[];
};

/**
 * The object on that square acts — or does not.
 *
 * Nothing happens unless **all** of it holds: there is an object there, a unit
 * stands on it, that unit belongs to the other camp, and it is **not a hero**.
 * The card says so in as many words, and `Docs/classes.md` says why: *a card
 * played from the hand may cost material, never the match*.
 *
 * When it does act, the minion dies and the object goes with it: it serves
 * once. Its own camp walks over it without a thing happening, and it stays —
 * still waiting for the first enemy minion.
 */
export function sprang(board: Board, square: Square): Sprang {
  const item = board.itemAt(square);
  if (item === undefined) return { board, events: [] };

  const arrived = board.unitAt(square);
  if (arrived === undefined || arrived.side === item.side) return { board, events: [] };
  if (arrived.hero === true) return { board, events: [] };

  return {
    board: board.withoutItem(square).withoutUnit(square),
    events: [
      { type: SPRUNG, side: item.side, square },
      { type: KILLED, side: arrived.side, id: arrived.id, square, by: item.does },
    ],
  };
}

/**
 * The same over several squares, in the order given — one step moves more than
 * one unit: the hero, the friend he traded with, and the Escorts behind him.
 *
 * The order is **written**, not left to a list's own: two objects springing in
 * one step must always say so in the same order, or a replayed match would
 * diverge.
 */
export function sprangOnAll(board: Board, squares: readonly Square[]): Sprang {
  let after = board;
  const events: Event[] = [];
  for (const square of squares) {
    const done = sprang(after, square);
    after = done.board;
    events.push(...done.events);
  }
  return { board: after, events };
}

/** The same, on a whole match: what a card or an activation hands back. */
export function sprangOn(match: Match, square: Square): { readonly match: Match; readonly events: readonly Event[] } {
  const done = sprang(match.board, square);
  if (done.events.length === 0) return { match, events: [] };
  return { match: { ...match, board: done.board }, events: done.events };
}

/** The word a sprung object signs its kill with — what it does, like terrain. */
export { KILLER };
