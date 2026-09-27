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
  MOTIONLESS,
  type Board,
  type Side,
  type Square,
  type Unit,
  controlOf,
  escapesOf,
  neighbors,
  reachableFrom,
} from '../board';
import { hooksOf } from '../classes';
import { type ATTACK, type Action, type MOVE } from './action';
import {
  ACTIVATIONS_SPENT,
  ALREADY_MOVED,
  UNIT_CANNOT_ACT,
  UNIT_IS_INERT,
  ARMOR_LOST,
  type Event,
  HERO_IS_NOT_A_TARGET,
  KILLED,
  MATCH_OVER,
  MOVED,
  NOTHING_TO_ATTACK,
  NOT_ENOUGH_ACTIVATIONS,
  NOT_YOUR_UNIT,
  OUT_OF_REACH,
  PAID_TOWARDS,
  PAYMENT_LOST,
  type Refusal,
  SQUARE_IS_CONTROLLED,
  SWAPPED,
} from './event';
import { boardInForce, frozen } from './in-force';
import { HERO_DIED, type Match, handOversTaken, paidTowards } from './match';
import { type Played, withSide } from './turn';

type Move = Extract<Action, { type: typeof MOVE }>;
type Attack = Extract<Action, { type: typeof ATTACK }>;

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
  if (camp.movedThisTurn.includes(unit.id)) return ALREADY_MOVED;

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
  const friend = hooks.swapsWithFriend && around.has(action.to) ? own(board, action.to, unit.side) : undefined;

  if (unit.hero === true) {
    // His escapes already read his class: a friend's square for the Thief.
    // The Warrior's charge is not an escape (he stays in check) but it is a
    // step he may take: a free neighbour the enemy holds.
    const charge = hooks.endsOnControlled && steps.has(action.to);
    if (!escapesOf(unit, board).has(action.to) && !charge) {
      return steps.has(action.to) || friend !== undefined ? SQUARE_IS_CONTROLLED : OUT_OF_REACH;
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
    friend === undefined ? match.board.moveUnit(action.from, action.to) : match.board.swapUnits(action.from, action.to);
  const after = withSide({ ...match, board: walked }, action.by, {
    ...camp,
    activations: left,
    // The friend was displaced, not moved: he still has his own step.
    movedThisTurn: [...camp.movedThisTurn, unit.id],
    paying: others,
    // The Jester pays the camp whose hero stayed put: the fact is dated here,
    // nothing is counted (3.2).
    ...(unit.hero === true ? { heroMovedOn: handOversTaken(match) } : {}),
  });
  const step: Event =
    friend === undefined
      ? { type: MOVED, side: action.by, id: unit.id, from: action.from, to: action.to }
      : { type: SWAPPED, side: action.by, id: unit.id, with: friend.id, from: action.from, to: action.to };

  return { match: after, events: [...elsewhere, step, { type: ACTIVATIONS_SPENT, side: action.by, count, left }] };
}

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
  const reach = unit.hero === true ? neighbors(action.from) : controlOf(unit, board);
  if (!reach.has(action.target)) return OUT_OF_REACH;
  if (target.hero === true && unit.hero !== true) return HERO_IS_NOT_A_TARGET;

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
