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
  BARE_MOVE_COST,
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
  SquareSet,
  stepsOf,
} from '../board';
import { KILLS, type Lasting, POISONS, ROOTS, SLEEPS, groundHolds, hooksOf, powerOf } from '../classes';
import { CANNOT_ACT, CANNOT_WALK, CONTROLS_NOTHING, type Change, DIES, EXPOSED, farther } from '../cards';
import { type ATTACK, type Action, type FACE, type MOVE } from './action';
import {
  ACTIVATIONS_SPENT,
  ALREADY_MOVED,
  FACED,
  CANNOT_FOLLOW,
  FOLLOWED,
  HELD,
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
import { blowTakes, boardInForce, effectiveArmor, frozen, rooted } from './in-force';
import { type Draws, pick } from './random';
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

/** What the Hunter's second step costs: nothing at all. */
const NOTHING_TO_PAY = 0;
/** What leaving an ordinary square costs: one. Above it, the ground holds. */
const ONE_ACTIVATION = 1;

/** How many activations a square costs a unit: one per `speed` points, rounded up. */
function activationsFor(cost: number, speed: number): number {
  return Math.ceil(cost / speed);
}

export function move(match: Match, action: Move): Played | Refusal {
  const camp = match.sides[action.by];
  // Questions are asked on the board in force — ground, auras, modifiers (3.2);
  // what is written goes on `match.board`, which holds the printed values.
  const board = boardInForce(match);

  const unit = own(board, action.from, action.by);
  if (unit === undefined) return NOT_YOUR_UNIT;
  if (camp.inert.includes(unit.id)) return UNIT_IS_INERT;
  if (frozen(match, unit.id)) return UNIT_CANNOT_ACT;
  // Rooted: the step alone is taken away (3.13). It still strikes, and it still
  // holds its squares — which is the whole of what separates it from the Chains.
  if (rooted(match, unit.id)) return UNIT_CANNOT_WALK;
  const hooks = hooksOf(unit);
  // **A second step, free, and only away** — the Hunter's trait (3.17). It is
  // an ordinary step in every other way: the ground holds him like anybody, he
  // may not walk a third time, and nothing is given back if he stays put.
  const second = walkedAlready(camp, unit.id);
  const retreats =
    hooks.walksAgainAway &&
    !camp.walkedAgain.includes(unit.id) &&
    farther(board, unit.side, action.from, action.to);
  if (second && !retreats) return ALREADY_MOVED;

  const speed = unit.speed ?? MOTIONLESS;
  if (speed === MOTIONLESS) return OUT_OF_REACH;

  // Where the piece's own step may land, free and not barred for this camp —
  // where a dear square may still be taken alone. `escapesOf` starts from the
  // same set and takes away what the enemy controls, which is why the two are
  // compared.
  //
  // **A hero asks his class** (3.17): five of the six step one square, the Mage
  // steps two and jumps. A minion keeps its neighbours, and `reachableFrom`
  // below is what really answers for it.
  const around = neighbors(action.from);
  const steps = (unit.hero === true ? stepsOf(unit) : around).minus(board.blocksMovement(unit.side));
  // The friend the hero would trade places with — only a Thief has one, and
  // only next to him (PRD 5.2, "adjacente"): a friend further away, or his own
  // square, is out of reach like for anyone.
  const beside = around.has(action.to) ? own(board, action.to, unit.side) : undefined;
  const friend = hooks.swapsWithFriend ? beside : undefined;
  // An Escort steps aside for her hero, but only while he is in check (3.4):
  // he takes her square, she takes his, and she will take the blow there.
  const escort =
    unit.hero === true && beside?.letsHeroThrough === true && isInCheck(unit, board) ? beside : undefined;
  const trading = friend ?? escort;

  let charged = false;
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
    // **He really charged**, and not merely walked somewhere he was allowed:
    // the square he lands on is one the enemy holds. That, and only that, buys
    // him his blow (3.17).
    charged = charge && hooks.chargeCarriesItsBlow && !escapesOf(unit, board).has(action.to);
  } else if (!reachableFrom(unit, board).has(action.to) && !steps.has(action.to)) {
    return OUT_OF_REACH;
  }

  // The price of a square is the price of LEAVING it (PRD 3.1, settled
  // 2026-09-26): within its speed that is one activation, and a dear square
  // holds the unit for as many as it takes — over several turns if need be.
  //
  // **The ground does not hold everybody** (3.17, 3.18): the Mage does not
  // leave his square, he dematerialises, so nothing has a hold on him; and no
  // wood holds the Druid, who plants them. One question, asked in `classes/`,
  // and `canLeave` asks the very same — or a hero would be declared mate on a
  // square he can leave in one turn.
  const leaving = groundHolds(unit, board.terrainAt(action.from)?.name)
    ? board.moveCost(action.from)
    : BARE_MOVE_COST;
  const needed = activationsFor(leaving, speed);

  /**
   * **The Hunter's retreat is the one step that costs nothing** — but only off
   * an ordinary square (decision of the 2026-10-17): *« c'est un pas
   * ordinaire, terrain compris. Dans un marais il ne s'éloigne donc pas du
   * tout »*. A square that takes more than one activation to leave holds him
   * exactly as it holds everybody, and he pays for it like everybody.
   *
   * Without that `needed` test he left a marsh for nothing, which handed him
   * the Druid's trait in a stronger form — every terrain, not just woods
   * (review 3.17, blocking 1).
   */
  const free = second && retreats && needed === ONE_ACTIVATION;
  // Asked after the free step is known, and not before: the Hunter retreats on
  // a turn he has already spent, so refusing him for an empty counter would
  // take his trait away exactly when it is meant to serve.
  if (!free && camp.activations === 0) return NOT_ENOUGH_ACTIVATIONS;
  // What was set aside counts only towards the same square, from the same
  // square: a unit pushed, swapped or teleported elsewhere has lost it.
  const towards = paidTowards(camp, board, unit.id, action.to);
  const aside = camp.paying.find((one) => one.id === unit.id);
  const lost = aside !== undefined && towards === 0;
  // A price can never come out at nothing: the rules or the ground may have
  // changed under a payment, and a step always costs at least one activation.
  const owed = free ? NOTHING_TO_PAY : Math.max(needed - towards, 1);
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
  const brought = following(action, unit, match, walked, trading !== undefined || free);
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
    // And the Hunter's free second step is taken: there is no third (3.17).
    walkedAgain: free ? [...camp.walkedAgain, unit.id] : camp.walkedAgain,
    // A Warrior who has just charged strikes once without paying (3.17).
    mayStrikeFree: charged ? [...camp.mayStrikeFree, unit.id] : camp.mayStrikeFree,
    paying: others,
    // The Jester pays the camp whose hero stayed put: the fact is dated here,
    // nothing is counted (3.2).
    ...(unit.hero === true ? { heroMovedOn: handOversTaken(match) } : {}),
  });
  const step: Event =
    trading === undefined
      ? { type: MOVED, side: action.by, id: unit.id, from: action.from, to: action.to }
      : { type: SWAPPED, side: action.by, id: unit.id, with: trading.id, from: action.from, to: action.to };

  // A step that costs nothing says nothing: the Hunter's retreat spends no
  // activation, so there is none to report. Saying « spends 0 » would read as
  // an activation gone.
  const spent: Event[] = count === NOTHING_TO_PAY ? [] : [{ type: ACTIVATIONS_SPENT, side: action.by, count, left }];

  return { match: after, events: [...elsewhere, step, ...brought.events, ...spent] };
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
  /** A trade of places — or the Hunter's free step, which carries nobody either. */
  traded: boolean,
): Escorted | Refusal {
  const brought = action.bring ?? [];
  if (brought.length === 0) return { board: walked, walked: [], events: [], landed: [] };

  // Only a hero is escorted, and only a **step** of his: an Escort never follows
  // a trade of places — the Thief's own step, which goes through this very
  // action — nor a teleport, which is a card and never comes here at all
  // (`Docs/cartes-communes.md`, review 3.3, finding 2).
  //
  // **Nor the Hunter's free second step** — his trait is to break away alone.
  // Measured before the rule: he moved **two** Escorts in one turn for a
  // single activation, the first with his paid step and the second with his
  // free one. A free step that moves another piece for nothing doubles the
  // gift, where the trait says only *« il marche une seconde fois pour
  // s'éloigner »*. The rule and how it was decided are in
  // `artifacts/stories/STORY-3.17-le-pas-des-heros.md`.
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
  // The poison: it does nothing at all while it holds, and kills at its date.
  // Armour is no help — only a blow reads the tokens, and this is a death.
  [POISONS]: [{ does: DIES }],
});

/** One blow, one piece — what everybody but the Warrior touches. */
const ONE_PIECE = 1;
/** No token at all: what a piece with no armour carries, and what kills it. */
const NO_ARMOR = 0;

/**
 * **The other pieces the same blow touches**, drawn from the enemies in reach
 * (3.17) — and the draws left behind, so the match carries them on.
 *
 * Only a hero whose power touches more than one piece draws anything: for
 * everybody else this is one square and no draw at all.
 */
function sweptWith(
  target: Square,
  unit: Unit,
  reach: SquareSet,
  match: Match,
): { readonly others: readonly Square[]; readonly draws: Draws } {
  const pieces = unit.hero === true ? powerOf(unit)?.pieces ?? ONE_PIECE : ONE_PIECE;
  // **Only pieces this blow could actually strike.** The engine names these,
  // not the player, so drawing one that the blow must refuse would throw away
  // a click that was legal — and deterministically so, when there is just one
  // other enemy in reach (review 3.17, blocking 2). A fortress beside a
  // Warrior used to take his attack away altogether.
  let left = match.board
    .units()
    .filter(
      (one) =>
        one.side !== unit.side &&
        one.square !== target &&
        reach.has(one.square) &&
        // **No shelter is swept, exposed or not** — and that is right rather
        // than lucky (4.9). A sweep is a blow, and a blow from an adjoining
        // square never gets into a shelter; the only power that sweeps is the
        // Warrior's, at `star 1`, so every piece it could sweep IS adjoining.
        //
        // ⚠️ **So this does not ask `reaches(...)`, where the refusal in
        // `attack()` does** — and the first sweeping power with a reach of 2 or
        // more will have to. This filter is strictly **more** restrictive than
        // that refusal, so it can never draw a target the blow then refuses:
        // what it would do is **drop an exposed piece that is a legal target**,
        // in silence. Story 3.17's blocking finding 2 was the opposite mistake,
        // a drawn target the blow refused; naming it here was backwards.
        //
        // *(No line number on purpose: the first version of this comment cited
        // « line 533 », which its own ten lines moved to 543 — review pass 8,
        // minor 49.)*
        match.board.terrainAt(one.square)?.protects !== true,
    )
    .map((one) => one.square);

  let draws = match.draws;
  const others: Square[] = [];
  for (let more = pieces - ONE_PIECE; more > 0; more -= 1) {
    // An empty list draws nothing and counts no draw (`pick`), which is how
    // the loop ends when there is nobody else in reach — one guard, not two.
    const drawn = pick(draws, left);
    draws = drawn.draws;
    if (drawn.chosen === undefined) break;
    others.push(drawn.chosen);
    left = left.filter((square) => square !== drawn.chosen);
  }
  return { others, draws };
}
/** The hand-over under way counts as the first one a blow holds for (settled 2026-09-26). */
const ONE_HAND_OVER = 1;

/** One hand-over more: the turn in which the other camp may answer (4.9). */
const ANSWERING_TURN = 1;

/**
 * **Does a blow from `from` get into the shelter on `square`?**
 *
 * Only if the piece there is exposed, **and** the blow comes from further than
 * arm's length. Both halves are needed: without the first a shelter would stop
 * nothing, and without the second a pikeman beside it would reach in, which is
 * the one thing the user ruled out in so many words (2026-12-10).
 */
function reaches(target: Unit | undefined, from: Square, square: Square): boolean {
  return target?.exposed === true && !neighbors(from).has(square);
}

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

  const unit = own(board, action.from, action.by);
  if (unit === undefined) return NOT_YOUR_UNIT;
  // **The charge brought this blow along** (3.17): the Warrior paid one
  // activation for the step, and the strike comes with it. Asked before the
  // counter, like the Hunter's retreat, or a turn already spent would refuse
  // the very thing the trait is for.
  const free = camp.mayStrikeFree.includes(unit.id);
  if (!free && camp.activations === 0) return NOT_ENOUGH_ACTIVATIONS;
  if (camp.inert.includes(unit.id)) return UNIT_IS_INERT;
  if (frozen(match, unit.id)) return UNIT_CANNOT_ACT;

  // A minion has no power: it kills, one piece, as it always did. Only a hero
  // reads his class, and a hero whose class has no power yet strikes nothing —
  // `controlOf` already hands back an empty set for him.
  const power = unit.hero === true ? powerOf(unit) : undefined;

  // **From a fortress, nothing it touches** (3.9) — and `controlOf` already
  // takes the neighbours off, for everyone, so there is nothing to write here.
  const reach = controlOf(unit, board);

  // **The player clicks ONE square; the engine draws the rest** (3.17). The
  // Warrior sweeps two pieces, and asking for a second click would mean a
  // square lit with the blow not yet gone — a mode, which the one-click rule
  // of `Docs/interface.md` forbids.
  //
  // Drawn from a seed, so a match replayed draws the same (`pick`). The enemy
  // **hero** is in the draw like anybody: a Warrior standing beside him and a
  // minion kills him one time in two, and that is what the Warrior is for
  // (settled 2026-10-17).
  const swept = sweptWith(action.target, unit, reach, match);
  const aimed = [action.target, ...swept.others];
  const count = free ? NOTHING_TO_PAY : 1;
  const left = camp.activations - count;

  // Written as we go, so that the same square named twice finds nobody the
  // second time and is refused — the pattern the Escorts already use.
  let written = match.board;
  const held: Modifier[] = [];
  const blessingSpent: string[] = [];
  const events: Event[] = [];
  let heroFell = false;

  for (const square of aimed) {
    // Taken from the PRINTED board, not the one in force: what a blow writes
    // back has to be what the card printed, or a range held for one turn
    // would become a range printed for good (3.2).
    //
    // ⚠️ **Its armour is read on the folded board** since story 3.18, because
    // the Priest's blessing adds a token to his neighbours. The sentence that
    // stood here until then — *« what a blow needs of it, no change ever
    // touches »*, written the 2026-09-27 — is no longer true of armour. What
    // it is still true of: its camp, and whether it is the hero.
    const target = written.unitAt(square);
    if (target === undefined || target.side === unit.side) return NOTHING_TO_ATTACK;
    if (!reach.has(square)) return OUT_OF_REACH;
    if (target.hero === true && unit.hero !== true) return HERO_IS_NOT_A_TARGET;
    // **Nothing strikes what stands in a fortress**, not even from beside it —
    // **unless it struck from in there first** (4.9), and then only from afar.
    //
    // Two sentences of the user's, on 2026-12-10, and they do not say the same
    // thing: *« Frapper à distance […] demande à s'exposer »* opens the
    // shelter to an arrow and to a spell, while *« Une créature au corps à
    // corps ne touche pas une créature dans une forteresse »* keeps it shut to
    // a neighbour, exposed or not. So the second condition is a **distance**,
    // not a kind of piece — a blow landed from a square that touches the
    // shelter never gets in.
    // ⚠️ **The exposure is read on the board IN FORCE**, never on `written`:
    // `written` is the raw board this blow is editing, and a modifier is only
    // folded onto a unit by `boardInForce`. Read there, `exposed` was always
    // undefined and the shelter never opened — measured the 2026-12-12.
    if (board.terrainAt(square)?.protects === true && !reaches(board.unitAt(square), unit.square, square)) {
      return TARGET_IS_PROTECTED;
    }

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

    // **How much armour it really carries, and how much this blow takes.** Both
    // read the Priest's blessing (3.18): one more token on his neighbours, and
    // one more taken by theirs.
    const carried = effectiveArmor(match, target, board);
    const takes = blowTakes(unit, board);

    // **More tokens than it carries is a death** (3.18): a blessed blow takes
    // two, so a piece holding one falls. One for one leaves it standing at
    // zero, which is the rule a blow has always had (PRD 6.1).
    const remaining = carried - takes;

    if (remaining >= NO_ARMOR && carried > NO_ARMOR) {
      // A blow taken, not damage dealt: the tokens come off. At zero the word
      // is not written any more — none is the absence of armour.
      const { armor, ...bare } = target;
      const survivor: Unit = remaining === NO_ARMOR ? bare : { ...bare, armor: remaining };
      written = written.withoutUnit(target.square).withUnit(survivor);
      // **The blessing is spent, and it does not come back.** Whatever the
      // blow took, a blessed piece that was struck has used it: letting it
      // return would make it unkillable while the Priest stands there.
      if (carried > (target.armor ?? NO_ARMOR)) blessingSpent.push(target.id);
      events.push({ type: ARMOR_LOST, ...struck, left: remaining });
      continue;
    }

    written = written.withoutUnit(square);
    events.push({ type: KILLED, ...struck });
    // Only a hero gets past the check above, and a camp without a hero has lost.
    if (target.hero === true) heroFell = true;
  }

  // **It struck from its shelter, so the shelter stops hiding it** (4.9), for
  // its own turn and the one that answers — two hand-overs, which is mot pour
  // mot *« lors de son tour et du tour de l'adversaire qui peut donc
  // répondre »* (the user, 2026-12-10).
  //
  // ⚠️ **No test on the distance here, and that is deliberate.** The first
  // version read « …and the target is not a neighbour », which **can never be
  // false**: a sheltering terrain lifts, and a terrain that lifts takes its
  // occupant's neighbours away, so a piece in a shelter cannot land a blow at
  // arm's length in the first place. Removing the half turned **0 test red**
  // (review pass 1, minor 11), which is the definition of a dead condition.
  if (board.terrainAt(unit.square)?.protects === true) {
    held.push({ change: { does: EXPOSED }, on: { unit: unit.id }, until: handOversTaken(match) + ANSWERING_TURN });
    events.push({ type: HELD, side: action.by, change: { does: EXPOSED }, until: handOversTaken(match) + ANSWERING_TURN });
  }

  // An accepted strike, killing or not, is an attack: the draw counter of
  // PRD 4.4 — full turns without one — starts again after this turn (2.7).
  const after = withSide(
    {
      ...match,
      board: written,
      modifiers: [...match.modifiers, ...held],
      blessingSpent: [...match.blessingSpent, ...blessingSpent],
      lastAttackTurn: match.turn,
      draws: swept.draws,
    },
    action.by,
    // The charge's blow is spent: one charge, one free strike, and no more.
    { ...camp, activations: left, mayStrikeFree: camp.mayStrikeFree.filter((id) => id !== unit.id) },
  );
  // A blow that costs nothing says nothing, exactly like the Hunter's retreat.
  const all: Event[] = [
    ...events,
    ...(count === NOTHING_TO_PAY ? [] : [{ type: ACTIVATIONS_SPENT, side: action.by, count, left } as Event]),
  ];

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
