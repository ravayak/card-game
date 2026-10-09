/**
 * The turn proper: what an activation buys (PRD 8.2).
 *
 * An activation moves one unit or makes one unit strike, hero included — the
 * hero has no privilege, moving him costs the same. Two rules settled on
 * 2026-09-19 shape everything here:
 *
 * - **A unit walks once a turn.** No sprint: the second `move` of the same
 *   unit is refused, whatever it has left. Striking after walking is fine.
 * - **A dear square is taken alone, for as many activations as it costs.**
 *   One activation buys the unit its speed in points (1.10). A neighbouring
 *   square that costs more — a marsh, for a hero with one point — can still be
 *   entered, but by itself and for `ceil(cost / speed)` activations. Never a
 *   longer path spread over two activations: that would be the sprint again.
 *
 * And the strike (PRD 4.1, 6.1): nobody moves by killing, the victim simply
 * goes — or loses a blow of armour. A minion never kills the hero, it puts him
 * in check; only a hero kills a hero, and the match ends there.
 *
 * The hero's class changes his step through **hooks** (`classes/`), never
 * through his name: the Thief steps onto a friend and the two swap, the
 * Warrior may end on a held square — and stays in check there (PRD 5.1).
 *
 * Each function answers a refusal's name, or the match after the action. The
 * caller (`play`) turns the name into the event.
 */
import {
  DIRECTIONS,
  type Direction,
  MOTIONLESS,
  type Board,
  type Side,
  type Square,
  type Unit,
  controlOf,
  escapesOf,
  isInCheck,
  needsFacing,
  neighbors,
  reachableFrom,
} from '../board';
import { hooksOf } from '../classes';
import { type ATTACK, type Action, type FACE, type MOVE } from './action';
import {
  ACTIVATIONS_SPENT,
  ALREADY_MOVED,
  FACED,
  CANNOT_FOLLOW,
  FOLLOWED,
  UNIT_CANNOT_ACT,
  UNIT_IS_INERT,
  ARMOR_LOST,
  type Event,
  HERO_IS_NOT_A_TARGET,
  KILLED,
  MATCH_OVER,
  MOVED,
  NOTHING_TO_ATTACK,
  NOTHING_TO_TURN,
  NOT_ENOUGH_ACTIVATIONS,
  NOT_YOUR_UNIT,
  OUT_OF_REACH,
  TARGET_IS_PROTECTED,
  PAID_TOWARDS,
  PAYMENT_LOST,
  type Refusal,
  SQUARE_IS_CONTROLLED,
  SWAPPED,
  UNKNOWN_FACING,
} from './event';
import { boardInForce, frozen } from './in-force';
import { sprangOnAll } from './items';
import { HERO_DIED, type Match, handOversTaken, paidTowards, walkedAlready } from './match';
import { type Played, withSide } from './turn';

type Move = Extract<Action, { type: typeof MOVE }>;
type Attack = Extract<Action, { type: typeof ATTACK }>;
type Face = Extract<Action, { type: typeof FACE }>;

/** The unit on that square, if it is the camp's own. */
function own(board: Board, square: Square, by: Side): Unit | undefined {
  const unit = board.unitAt(square);
  return unit !== undefined && unit.side === by ? unit : undefined;
}

/** How many activations a square costs a unit: one per `speed` points, rounded up. */
function activationsFor(cost: number, speed: number): number {
  return Math.ceil(cost / speed);
}

export function move(match: Match, action: Move): Played | Refusal {
  const camp = match.sides[action.by];
  // Questions are asked on the board in force — ground, auras, modifiers (3.2);
  // what is written goes on `match.board`, which holds the printed values.
  const board = boardInForce(match);
  if (camp.activations === 0) return NOT_ENOUGH_ACTIVATIONS;

  const unit = own(board, action.from, action.by);
  if (unit === undefined) return NOT_YOUR_UNIT;
  if (camp.inert.includes(unit.id)) return UNIT_IS_INERT;
  if (frozen(match, unit.id)) return UNIT_CANNOT_ACT;
  if (walkedAlready(camp, unit.id)) return ALREADY_MOVED;

  const speed = unit.speed ?? MOTIONLESS;
  if (speed === MOTIONLESS) return OUT_OF_REACH;

  // One step away, free, and not barred for this camp — where a dear square
  // may still be taken alone. `escapesOf` starts from the same set and takes
  // away what the enemy controls, which is why the two are compared.
  const around = neighbors(action.from);
  const steps = around.minus(board.blocksMovement(unit.side));
  // The friend the hero would trade places with — only a Thief has one, and
  // only next to him (PRD 5.2, "adjacente"): a friend further away, or his own
  // square, is out of reach like for anyone.
  const hooks = hooksOf(unit);
  const beside = around.has(action.to) ? own(board, action.to, unit.side) : undefined;
  const friend = hooks.swapsWithFriend ? beside : undefined;
  // An Escort steps aside for her hero, but only while he is in check (3.4):
  // he takes her square, she takes his, and she will take the blow there.
  const escort =
    unit.hero === true && beside?.letsHeroThrough === true && isInCheck(unit, board) ? beside : undefined;
  const trading = friend ?? escort;

  if (unit.hero === true) {
    // A hero walks one square, and `moves` is not read on him: his path is his
    // escape squares, never `reachableFrom` (PRD 6). So a hero whose card printed
    // `line` would walk like any other hero — no card does, and a test says so
    // rather than leaving the next reader to find out (review 3.3, finding 15).
    // His escapes already read his class: a friend's square for the Thief.
    // The Warrior's charge is not an escape (he stays in check) but it is a
    // step he may take: a free neighbour the enemy holds.
    const charge = hooks.endsOnControlled && steps.has(action.to);
    if (!escapesOf(unit, board).has(action.to) && !charge) {
      return steps.has(action.to) || trading !== undefined ? SQUARE_IS_CONTROLLED : OUT_OF_REACH;
    }
  } else if (!reachableFrom(unit, board).has(action.to) && !steps.has(action.to)) {
    return OUT_OF_REACH;
  }

  // The price of a square is the price of LEAVING it (PRD 3.1, settled
  // 2026-09-26): within its speed that is one activation, and a dear square
  // holds the unit for as many as it takes — over several turns if need be.
  const needed = activationsFor(board.moveCost(action.from), speed);
  // What was set aside counts only towards the same square, from the same
  // square: a unit pushed, swapped or teleported elsewhere has lost it.
  const towards = paidTowards(camp, board, unit.id, action.to);
  const aside = camp.paying.find((one) => one.id === unit.id);
  const lost = aside !== undefined && towards === 0;
  // A price can never come out at nothing: the rules or the ground may have
  // changed under a payment, and a step always costs at least one activation.
  const owed = Math.max(needed - towards, 1);
  const elsewhere: Event[] = lost ? [{ type: PAYMENT_LOST, side: action.by, id: unit.id }] : [];
  const others = camp.paying.filter((one) => one.id !== unit.id);

  // Too dear for this turn: everything available is set aside, and the unit
  // stays where it is. It has not moved, so it may try again next turn.
  if (owed > camp.activations) {
    const paid = towards + camp.activations;
    return {
      match: withSide(match, action.by, {
        ...camp,
        activations: 0,
        paying: [...others, { id: unit.id, from: action.from, to: action.to, paid }],
      }),
      events: [
        ...elsewhere,
        { type: PAID_TOWARDS, side: action.by, id: unit.id, to: action.to, paid, needed },
        { type: ACTIVATIONS_SPENT, side: action.by, count: camp.activations, left: 0 },
      ],
    };
  }

  const count = owed;
  const left = camp.activations - count;

  const walked =
    trading === undefined ? match.board.moveUnit(action.from, action.to) : match.board.swapUnits(action.from, action.to);

  // The Escorts the player brings along — checked before anything is written, so
  // that a single one he may not bring refuses the whole step (3.3).
  const brought = following(action, unit, match, walked, trading !== undefined);
  if (typeof brought === 'string') return brought;

  // Everything a step makes arrive somewhere, in a written order: the unit, the
  // friend it traded places with, then the Escorts behind it. An object waiting
  // on any of those squares springs now (3.8).
  const landings = [action.to, ...(trading === undefined ? [] : [action.from]), ...brought.landed];
  const objects = sprangOnAll(brought.board, landings);

  const after = withSide({ ...match, board: objects.board }, action.by, {
    ...camp,
    activations: left,
    // The friend was displaced, not moved: he still has his own step. The
    // Escorts DID walk, freely, so they walk no more this turn.
    movedThisTurn: [...camp.movedThisTurn, unit.id, ...brought.walked],
    // A step offered is a step spent: what the Herald gave is taken back here,
    // or the unit would walk for ever.
    mayWalkAgain: camp.mayWalkAgain.filter((id) => id !== unit.id && !brought.walked.includes(id)),
    paying: others,
    // The Jester pays the camp whose hero stayed put: the fact is dated here,
    // nothing is counted (3.2).
    ...(unit.hero === true ? { heroMovedOn: handOversTaken(match) } : {}),
  });
  const step: Event =
    trading === undefined
      ? { type: MOVED, side: action.by, id: unit.id, from: action.from, to: action.to }
      : { type: SWAPPED, side: action.by, id: unit.id, with: trading.id, from: action.from, to: action.to };

  return {
    match: after,
    events: [
      ...elsewhere,
      step,
      ...brought.events,
      ...objects.events,
      { type: ACTIVATIONS_SPENT, side: action.by, count, left },
    ],
  };
}

/**
 * The Escorts the player brings along with his hero's step (3.3) — the board
 * with them moved, their ids, and one event each. A refusal's name instead, if
 * any single one of them may not go where he put it.
 *
 * **It is the player who moves an Escort**, and it costs him nothing: the engine
 * only says which squares are open. An Escort may follow when
 *
 *   - its card prints `followsHero`, and it belongs to the camp playing;
 *   - it stood **next to the hero** before he stepped;
 *   - the square it is put on is **next to the hero's arrival**, holds no unit,
 *     and is not barred by the ground for its camp.
 *
 * A **controlled** square is open to it: an Escort is a minion, and a controlled
 * square is a wall for the hero alone (PRD 4.1). It will die there, and that is
 * the player's risk to take.
 */
function following(
  action: Move,
  mover: Unit,
  match: Match,
  walked: Board,
  traded: boolean,
): Escorted | Refusal {
  const brought = action.bring ?? [];
  if (brought.length === 0) return { board: walked, walked: [], events: [], landed: [] };

  // Only a hero is escorted, and only a **step** of his: an Escort never follows
  // a trade of places — the Thief's own step, which goes through this very
  // action — nor a teleport, which is a card and never comes here at all
  // (`Docs/cartes-communes.md`, review 3.3, finding 2).
  if (mover.hero !== true || traded) return CANNOT_FOLLOW;

  const camp = match.sides[mover.side];
  let after = walked;
  const ids: string[] = [];
  const events: Event[] = [];
  const landed: Square[] = [];
  const beside = neighbors(action.from);
  const arriving = neighbors(action.to);

  for (const one of brought) {
    // Read on `after`, where the steps already taken are written: naming the
    // same Escort twice then finds an empty square and is refused, where reading
    // the board of before made the engine throw (review 3.3, finding 3).
    const escort = after.unitAt(one.from);
    if (escort === undefined || escort.side !== mover.side || escort.followsHero !== true) return CANNOT_FOLLOW;
    if (!beside.has(one.from)) return CANNOT_FOLLOW;
    if (!arriving.has(one.to)) return CANNOT_FOLLOW;
    if (after.blocksMovement(escort.side).has(one.to)) return CANNOT_FOLLOW;
    // Following is walking, so everything that stops an Escort walking stops it
    // following: its own step already taken, the turn it was summoned, and the
    // Frost Chains (review 3.3, findings 1, 5 and 6).
    if (walkedAlready(camp, escort.id)) return CANNOT_FOLLOW;
    if (camp.inert.includes(escort.id)) return CANNOT_FOLLOW;
    if (frozen(match, escort.id)) return CANNOT_FOLLOW;

    after = after.moveUnit(one.from, one.to);
    ids.push(escort.id);
    landed.push(one.to);
    events.push({ type: FOLLOWED, side: escort.side, id: escort.id, from: one.from, to: one.to });
  }

  return { board: after, walked: ids, events, landed };
}

/** What the Escorts brought along add to the hero's step. */
type Escorted = {
  readonly board: Board;
  readonly walked: readonly string[];
  readonly events: readonly Event[];
  /** The squares they arrived on — what a case object is read against (3.8). */
  readonly landed: readonly Square[];
};

export function attack(match: Match, action: Attack): Played | Refusal {
  const camp = match.sides[action.by];
  const board = boardInForce(match);
  if (camp.activations === 0) return NOT_ENOUGH_ACTIVATIONS;

  const unit = own(board, action.from, action.by);
  if (unit === undefined) return NOT_YOUR_UNIT;
  if (camp.inert.includes(unit.id)) return UNIT_IS_INERT;
  if (frozen(match, unit.id)) return UNIT_CANNOT_ACT;

  // Taken from the PRINTED board, not the one in force: what a blow needs of it
  // — its camp, whether it is the hero, its armour — no change ever touches, and
  // what does get folded (reach, speed) is the attacker's business, not its own.
  // Writing the folded unit back down would turn a range held for one turn into
  // a range printed for good (3.2).
  const target = match.board.unitAt(action.target);
  if (target === undefined || target.side === unit.side) return NOTHING_TO_ATTACK;

  // A unit strikes where it controls (PRD 6.2: the same reach, in the base
  // rules). The hero carries no reach: he strikes what stands next to him.
  //
  // **From a fortress, nothing it touches** (3.9). `controlOf` already takes
  // the neighbours off, so a shooter needs nothing here; the hero does, since
  // his reach IS his neighbours — he therefore strikes nothing from inside, and
  // that is a consequence of the one rule, not a clause written for him.
  const sheltered = board.terrainAt(action.from)?.protects === true;
  const reach = unit.hero === true ? neighbors(action.from) : controlOf(unit, board);
  if (!reach.has(action.target)) return OUT_OF_REACH;
  if (sheltered && neighbors(action.from).has(action.target)) return OUT_OF_REACH;
  if (target.hero === true && unit.hero !== true) return HERO_IS_NOT_A_TARGET;
  // **Nothing strikes what stands in a fortress**, not even from beside it.
  if (board.terrainAt(action.target)?.protects === true) return TARGET_IS_PROTECTED;

  const count = 1;
  const left = camp.activations - count;
  const spent: Event = { type: ACTIVATIONS_SPENT, side: action.by, count, left };
  const struck = { side: target.side, id: target.id, square: target.square, by: unit.id };

  if (target.armor !== undefined) {
    // A blow taken, not damage dealt: one token comes off (PRD 6.1). At zero
    // the word is not written any more — none is the absence of armour.
    const { armor, ...bare } = target;
    const remaining = armor - 1;
    const survivor: Unit = remaining === 0 ? bare : { ...bare, armor: remaining };
    const after = withSide(
      { ...match, board: match.board.withoutUnit(target.square).withUnit(survivor), lastAttackTurn: match.turn },
      action.by,
      { ...camp, activations: left },
    );
    return { match: after, events: [{ type: ARMOR_LOST, ...struck, left: remaining }, spent] };
  }

  // An accepted strike, killing or not, is an attack: the draw counter of
  // PRD 4.4 — full turns without one — starts again after this turn (2.7).
  const after = withSide({ ...match, board: match.board.withoutUnit(target.square), lastAttackTurn: match.turn }, action.by, {
    ...camp,
    activations: left,
  });
  const events: Event[] = [{ type: KILLED, ...struck }, spent];

  if (target.hero !== true) return { match: after, events };

  // Only a hero gets here (checked above), and a camp without a hero has lost.
  return {
    match: { ...after, over: { winner: action.by, because: HERO_DIED } },
    events: [...events, { type: MATCH_OVER, winner: action.by, because: HERO_DIED }],
  };
}

/**
 * Turning a shooter: which way it looks from now on (3.6).
 *
 * A shooter holds four squares on **one** of the eight lines that leave its
 * square, so the direction is the whole of its usefulness — and the PRD names
 * it the first lever of the game's pace (§12): *« ce sont les tireurs qui
 * ferment vite, en changeant de direction »*. It costs **one activation**, like
 * a step and like a blow, which with one activation a turn means a turn spent.
 *
 * **Turning is not walking.** The unit does not join the list of those that have
 * walked: a Scout that turns goes on holding its squares, an Escort that turns
 * may still follow its hero. Only the activation counter separates them.
 */
export function face(match: Match, action: Face): Played | Refusal {
  const camp = match.sides[action.by];
  const board = boardInForce(match);
  if (camp.activations === 0) return NOT_ENOUGH_ACTIVATIONS;

  const unit = own(board, action.from, action.by);
  if (unit === undefined) return NOT_YOUR_UNIT;
  if (camp.inert.includes(unit.id)) return UNIT_IS_INERT;
  if (frozen(match, unit.id)) return UNIT_CANNOT_ACT;
  // The type says a facing is a direction; a caller in plain JavaScript can say otherwise.
  if (!DIRECTIONS.includes(action.facing as Direction)) return UNKNOWN_FACING;

  // Read on the PRINTED board, and written there too. A range held for one turn
  // is folded into the board in force; writing that back down would turn it into
  // a range printed for good (3.2, the same reason as `attack`). The shape, which
  // is what says whether there is anything to turn, no change ever touches.
  const printed = match.board.unitAt(action.from) as Unit;
  const coverage = printed.coverage;
  if (coverage === undefined || !needsFacing(coverage.shape)) return NOTHING_TO_TURN;

  const count = 1;
  const left = camp.activations - count;
  const turned: Unit = { ...printed, coverage: { ...coverage, facing: action.facing } };
  const after = withSide({ ...match, board: match.board.withoutUnit(action.from).withUnit(turned) }, action.by, {
    ...camp,
    activations: left,
  });

  return {
    match: after,
    events: [
      { type: FACED, side: action.by, id: printed.id, facing: action.facing },
      { type: ACTIVATIONS_SPENT, side: action.by, count, left },
    ],
  };
}
