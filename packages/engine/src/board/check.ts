/**
 * Whether a hero is threatened, and where he can still go.
 *
 * Three questions the board alone can answer — and together they answer a
 * fourth. Mate is read on the position: the hero is in check and has no escape
 * square. At the attacker's turn the defender is passive; he does not block,
 * kill or play a card, because it is not his turn (PRD 4.3, ADR-11). What the
 * board cannot do is *pronounce* it at the end of a turn — that needs the turn,
 * Epic 2 — and a reactive spell played earlier could one day undo it, Epic 3.
 *
 * **The two questions are asked on two different boards**, and this is the
 * thing to get right. Check is read on the board as it stands: the ray aiming
 * at the hero stops on him, so his square is indeed held. An escape square is
 * read on the board **with the hero taken off** — otherwise he would block the
 * very ray aiming at him, and the square *behind* him would look safe when it
 * is not (PRD §4.2, and the same rule in chess).
 */
import { hooksOf } from '../classes';
import type { Board, Side, Unit } from './board';
import { opposing } from './board';
import { controlOf } from './control';
import { neighbors, within } from './geometry';
import { type Square, squareName } from './square';
import { SquareSet } from './square-set';

/**
 * Every square this camp holds, on this board.
 *
 * Nothing is remembered: a unit that moves changes what it holds, and the mate
 * is read on the position as it stands, after every move (ADR-11, ADR-15).
 */
export function controlOfSide(side: Side, board: Board): SquareSet {
  let held = SquareSet.empty();

  for (const unit of board.units()) {
    if (unit.side !== side) continue;
    // **A shelter right beside a piece is not threatened by it** (4.9, settled
    // by the user on 2026-12-12: « un guerrier ne pourra pas tuer un héros
    // adverse dans une forteresse au corps à corps » — see STORY-4.9).
    //
    // A blow from an adjoining square never gets into a shelter, exposed or
    // not, so the square must not be **threatened** from there either.
    // Measured the 2026-12-12: a halberdier against the wall put an exposed
    // hero in check and killed him by the sanction, **with a blow it was not
    // allowed to land**.
    //
    // ⚠️ **Taken off here and not in `controlOf`**, so that what a piece HOLDS
    // is untouched: the blow goes on refusing with `targetIsProtected`, which
    // names the fortress, instead of `outOfReach`, which would send the player
    // looking at his range. What this changes is the check, and only it.
    held = held.union(controlOf(unit, board).minus(shelteredBeside(board, unit.square)));
  }

  // A freed square is one this camp does not hold any more, whatever reaches it
  // — the Confessor's power (3.7). It is taken off **here**, in the one place a
  // camp's control is gathered, so the hero's step, his escape squares, the
  // check and the mate all see it without one of them having to know the card.
  //
  // **A fortress is held by nobody** (3.9), and taken off in the same place for
  // the same reason. Nothing reaches whoever stands there, so the square is
  // not threatened — therefore no check there, and no mate. A hero may always
  // walk in, if the ground lets him; the answer to one who turtles is to
  // **raze** the ground under him, not an exception written into the mate.
  //
  // ⚠️ **Unless he has acted from it** (4.9): `board.sheltering()` leaves out
  // the shelters whose occupant is `exposed`, so those squares stay threatened
  // — by what stands further off, the loop above having taken the neighbours
  // away. Until then the exposure opened the blow and the spell but **not** the
  // check, and a hero could cast from a fortress all game and never be mated.
  return held.minus(board.freed(side)).minus(board.sheltering());
}

/** Every sheltering square that touches `from` — see `controlOfSide`. */
function shelteredBeside(board: Board, from: Square): SquareSet {
  let beside = SquareSet.empty();

  for (const square of neighbors(from).squares()) {
    if (board.terrainAt(square as Square)?.protects === true) beside = beside.with(square as Square);
  }

  return beside;
}

/** Whether the square the hero stands on is held by the other camp. */
export function isInCheck(hero: Unit, board: Board): boolean {
  assertStanding(hero, board);
  return controlOfSide(opposing(hero.side), board).has(hero.square);
}

/**
 * The neighbouring squares the hero may flee to.
 *
 * A square is closed — so not an escape — when it is off the board, when any
 * unit stands on it *(friend or foe alike: his own guard can be his coffin)*,
 * when the **ground bars his camp** — a fortress lets its owner through and
 * stops the other side — or when the other camp **holds** it.
 *
 * **Two things open a square a friend stands on, and only two.**
 *
 * His **class**, through a hook and never through his name (`classes/`): the
 * Thief swaps places with any friend next to him, always — his own guard is
 * never his coffin (PRD 5.2).
 *
 * And a **word printed on a card**: an Escort steps aside for her own hero, but
 * only **while he is in check** (3.4, `Unit.letsHeroThrough`). Out of check her
 * body closes her square like any other. That is why this function is told
 * whether he is threatened.
 *
 * A held square stays closed either way, friend on it or not — the holding is
 * taken away last. The Warrior's charge onto a held square is **not** an escape: he
 * is still in check there. It is a step he may take on his own turn (`move`),
 * and the position of PRD 5.2 mates him like anyone else.
 *
 * The ground and the holding are two different things: a marsh costs and does
 * not close, a wood hides and does not close, an enemy fortress closes without
 * anyone holding anything. The board already refuses to place a unit where the
 * ground bars it, so an escape that ignored this would promise a move the board
 * would then refuse.
 *
 * Killing an adjacent enemy is **not** a flight: it is another action, made on
 * the hero's own turn and costing an activation — and the hero stays where he
 * is; nobody moves by killing (PRD 4.1, settled 2026-09-19).
 *
 * **Not to be confused with `reachableFrom` (movement.ts)**, which looks alike
 * and answers something else: how far a unit walks for its points. This one is
 * one step and one step only, and it also takes away what the other camp
 * controls — which has nothing to do with a budget.
 */
export function escapesOf(hero: Unit, board: Board): SquareSet {
  return escapesWith(hero, board, isInCheck(hero, board));
}


/**
 * The same, with the check said rather than read — the one thing `isCornered`
 * needs, since it asks what would happen **if** the blow came (3.4).
 */
function escapesWith(hero: Unit, board: Board, threatened: boolean): SquareSet {
  assertStanding(hero, board);

  // One board without the hero, for every square at once: it does not depend
  // on which one is being looked at.
  const asIfGone = board.withoutUnit(hero.square);
  const held = controlOfSide(opposing(hero.side), asIfGone);

  // `blocksMovement(side)` already carries every occupied square — it is built
  // from `occupied()` and adds the ground that bars this side (`board.ts`,
  // `movementMasks`). Subtracting `occupied()` as well would be a line that
  // removes nothing, so the two questions are asked with one call, and
  // `board.test.ts` holds that dependency in place with a test of its own.
  // **Where his own step may land**, which is his class's business and not the
  // board's: one square for five of the six, two for the Mage, who teleports
  // (3.17). Nothing is on the way for him — only the square he lands on counts,
  // and it has to be free and unbarred like for anybody.
  const open = stepsOf(hero).minus(board.blocksMovement(hero.side));

  // Two things stay at **one square**, whatever his class, because both rules
  // say « voisine »: the friend a Thief trades places with (PRD 5.2), and the
  // Escort who steps aside (3.4).
  const around = neighbors(hero.square);
  const friends = hooksOf(hero).swapsWithFriend ? around.intersect(board.unitsOf(hero.side)) : SquareSet.empty();

  // An Escort steps aside for its hero — but only while he is in check (3.4).
  // Out of check her body closes her square like any other, which is what keeps
  // the card double-edged. Her square is an escape like the rest: taken away
  // below if the enemy holds it too.
  const aside = threatened ? stepAside(hero, board, around) : SquareSet.empty();

  return open.union(friends).union(aside).minus(held);
}

/**
 * **Where this hero's own step may land** — pure geometry, nothing read of the
 * board (3.17).
 *
 * His class says how far. Five of the six step one square, so this is their
 * eight neighbours and nothing has changed for them; the Mage steps two, which
 * is the whole five-by-five block — 24 squares in the middle, 14 on an edge, 8
 * in a corner.
 *
 * ⚠️ **It is not `reachableFrom`**, which is a minion's walk: that one reads
 * `moves`, `speed` and the ground, and it stops on what stands in the way. A
 * hero has had his own path since the PRD §6, and it is geometry alone — what
 * it costs him to leave is read elsewhere, in `canLeave`.
 */
export function stepsOf(hero: Unit): SquareSet {
  return within(hero.square, hooksOf(hero).stepsUpTo);
}

/** The squares of the hero's own Escorts standing next to him. */
function stepAside(hero: Unit, board: Board, around: SquareSet): SquareSet {
  return board
    .units()
    .filter((one) => one.side === hero.side && one.letsHeroThrough === true && around.has(one.square))
    .reduce((set, one) => set.with(one.square), SquareSet.empty());
}

/**
 * Whether the hero has nowhere left to go while not being threatened.
 *
 * There is no stalemate here (PRD §4.4): this is a position that loses in one
 * move — the other camp only has to hold his square in turn. The engine gives
 * the fact a name; what a screen makes of it is not decided.
 */
export function isCornered(hero: Unit, board: Board): boolean {
  if (isInCheck(hero, board)) return false;

  // Asked **as if the blow had already come** (3.4): an Escort beside him steps
  // aside the moment he is in check, so a hero who has one is never one blow
  // from mate — and saying he is cornered would be saying something false.
  return escapesWith(hero, board, true).isEmpty();
}

/** Catches a hero read off one board and asked about on another. */
function assertStanding(hero: Unit, board: Board): void {
  const standing = board.unitAt(hero.square);

  if (standing?.id !== hero.id) {
    throw new Error(
      `unit ${hero.id} does not stand on this board: nothing of that name is on ${squareName(hero.square)}`,
    );
  }
}
