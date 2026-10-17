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
import { KILLS, type Lasting, ROOTS, SLEEPS, hooksOf, powerOf } from '../classes';
import { CANNOT_ACT, CANNOT_WALK, CONTROLS_NOTHING, type Change } from '../cards';
import { type ATTACK, type Action, type FACE, type MOVE } from './action';
import {
  ACTIVATIONS_SPENT,
  ALREADY_MOVED,
  FACED,
  CANNOT_FOLLOW,
  FOLLOWED,
  HELD,
  TOO_MANY_TARGETS,
  UNIT_CANNOT_ACT,
  UNIT_CANNOT_WALK,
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
import { boardInForce, frozen, rooted } from './in-force';
import { type Modifier } from './modifier';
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
  // Rooted: the step alone is taken away (3.13). It still strikes, and it still
  // holds its squares — which is the whole of what separates it from the Chains.
  if (rooted(match, unit.id)) return UNIT_CANNOT_WALK;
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

  const after = withSide({ ...match, board: brought.board }, action.by, {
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
    if (rooted(match, escort.id)) return CANNOT_FOLLOW;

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

/**
 * What a blow that does **not** kill leaves on the piece it touched (3.13).
 *
 * Read by kind of blow, never by class — the engine has no idea which class is
 * asking (ADR-05). Putting to sleep is the two changes together, and that pair
 * **is** the *mez* of the glossary: the piece neither walks nor strikes, and it
 * closes nothing any more. Rooting is the one change, and the piece stays in
 * the way — which is exactly why it is the weaker of the two.
 */
const LEAVES_BEHIND: Readonly<Record<Lasting, readonly Change[]>> = Object.freeze({
  [SLEEPS]: [{ does: CANNOT_ACT }, { does: CONTROLS_NOTHING }],
  [ROOTS]: [{ does: CANNOT_WALK }],
});

/** One blow, one piece — what everybody but the Warrior touches. */
const ONE_PIECE = 1;
/** The hand-over under way counts as the first one a blow holds for (settled 2026-09-26). */
const ONE_HAND_OVER = 1;

/**
 * A blow (PRD 4.1, 6.1).
 *
 * **A unit strikes where it controls** (PRD 6.2: the same reach, in the base
 * rules), and since 3.13 that is true of the hero too — his class gives him a
 * reach, and he holds exactly it. Before, he was a case apart: he carried no
 * reach and struck his neighbours, so a hero with a shape written on him
 * **held four squares he could not strike**. That is the defect this repairs.
 *
 * **And a blow does not always kill.** What it does comes from the class: three
 * of the six kill, the Priest puts to sleep, the Druid roots. Neither of those
 * two can ever finish off the hero facing him, and that is their identity — they
 * win by the mate.
 *
 * **The Warrior sweeps two pieces with one blow**, and one activation. Each is
 * checked on its own and in the order given; the first that may not be struck
 * refuses the whole sweep, so a blow is never half played.
 */
export function attack(match: Match, action: Attack): Played | Refusal {
  const camp = match.sides[action.by];
  const board = boardInForce(match);
  if (camp.activations === 0) return NOT_ENOUGH_ACTIVATIONS;

  const unit = own(board, action.from, action.by);
  if (unit === undefined) return NOT_YOUR_UNIT;
  if (camp.inert.includes(unit.id)) return UNIT_IS_INERT;
  if (frozen(match, unit.id)) return UNIT_CANNOT_ACT;

  // A minion has no power: it kills, one piece, as it always did. Only a hero
  // reads his class, and a hero whose class has no power yet strikes nothing —
  // `controlOf` already hands back an empty set for him.
  const power = unit.hero === true ? powerOf(unit) : undefined;
  const aimed = [action.target, ...(action.also ?? [])];
  if (aimed.length > (power?.pieces ?? ONE_PIECE)) return TOO_MANY_TARGETS;

  // **From a fortress, nothing it touches** (3.9) — and `controlOf` already
  // takes the neighbours off, for everyone, so there is nothing to write here.
  const reach = controlOf(unit, board);
  const count = 1;
  const left = camp.activations - count;
  const spent: Event = { type: ACTIVATIONS_SPENT, side: action.by, count, left };

  // Written as we go, so that the same square named twice finds nobody the
  // second time and is refused — the pattern the Escorts already use.
  let written = match.board;
  const held: Modifier[] = [];
  const events: Event[] = [];
  let heroFell = false;

  for (const square of aimed) {
    // Taken from the PRINTED board, not the one in force: what a blow needs of
    // it — its camp, whether it is the hero, its armour — no change ever
    // touches, and what does get folded (reach, speed) is the attacker's
    // business, not its own. Writing the folded unit back down would turn a
    // range held for one turn into a range printed for good (3.2).
    const target = written.unitAt(square);
    if (target === undefined || target.side === unit.side) return NOTHING_TO_ATTACK;
    if (!reach.has(square)) return OUT_OF_REACH;
    if (target.hero === true && unit.hero !== true) return HERO_IS_NOT_A_TARGET;
    // **Nothing strikes what stands in a fortress**, not even from beside it.
    if (board.terrainAt(square)?.protects === true) return TARGET_IS_PROTECTED;

    const struck = { side: target.side, id: target.id, square: target.square, by: unit.id };

    if (power !== undefined && power.does !== KILLS) {
      // A date, never a countdown (ADR-15): the hand-over at the end of which
      // what the blow leaves behind goes. Only a blow that leaves something
      // carries one, and the type of `Power` is what says so.
      const until = handOversTaken(match) + power.holds - ONE_HAND_OVER;
      // Armour stops **blows**, and this is not one: nothing is struck off a
      // sleeping piece, so a token saves nobody from it (PRD 6.1).
      for (const change of LEAVES_BEHIND[power.does]) {
        held.push({ change, on: { unit: target.id }, until });
        events.push({ type: HELD, side: action.by, change, until });
      }
      continue;
    }

    if (target.armor !== undefined) {
      // A blow taken, not damage dealt: one token comes off (PRD 6.1). At zero
      // the word is not written any more — none is the absence of armour.
      const { armor, ...bare } = target;
      const remaining = armor - 1;
      const survivor: Unit = remaining === 0 ? bare : { ...bare, armor: remaining };
      written = written.withoutUnit(target.square).withUnit(survivor);
      events.push({ type: ARMOR_LOST, ...struck, left: remaining });
      continue;
    }

    written = written.withoutUnit(square);
    events.push({ type: KILLED, ...struck });
    // Only a hero gets past the check above, and a camp without a hero has lost.
    if (target.hero === true) heroFell = true;
  }

  // An accepted strike, killing or not, is an attack: the draw counter of
  // PRD 4.4 — full turns without one — starts again after this turn (2.7).
  const after = withSide(
    { ...match, board: written, modifiers: [...match.modifiers, ...held], lastAttackTurn: match.turn },
    action.by,
    { ...camp, activations: left },
  );
  const all = [...events, spent];

  if (!heroFell) return { match: after, events: all };

  return {
    match: { ...after, over: { winner: action.by, because: HERO_DIED } },
    events: [...all, { type: MATCH_OVER, winner: action.by, because: HERO_DIED }],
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
  //
  // **A hero's shape comes from his class** (3.13), never from the notation: a
  // Hunter turns his bow, and the five others read no direction at all. What is
  // written down is the facing — the shape and the range beside it are the
  // class's answer at this instant, and `board/control.ts` asks the class again
  // every time rather than believing them.
  const printed = match.board.unitAt(action.from) as Unit;
  const coverage = printed.hero === true ? powerOf(printed)?.reaches : printed.coverage;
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
