/**
 * The board as it counts **now** — printed values, plus what the ground gives,
 * plus what neighbours give, plus what modifiers change. That is the order
 * ADR-15 fixes, and this is the one place it is folded.
 *
 * **Why a second board rather than a changed signature.** A `+2` of range
 * changes what a unit controls, control makes the mate, and every function that
 * computes control takes a `Board`: `controlOf`, `controlOfSide`, `isInCheck`,
 * `escapesOf`, `coveredFrom`. They belong to Epic 1, finished and covered to
 * the last branch. Handing them a *derived board* leaves every one of those
 * signatures untouched — and `control.ts` already forbids the other way out:
 * *"step 4 is what forbids remembering anything on the unit"*.
 *
 * **Never put it on a match.** `match.board` holds what the cards print, and it
 * is the one that gets changed; this one is only ever read. Writing it back
 * would turn effective values into printed ones and the Hunter's Eye would
 * never expire. The name says so — *in force* — and a test says so too.
 */
import {
  BLOCKS_ENEMIES, type Board, MOTIONLESS, type Side, type Square, type TerrainGives, type Unit, neighbors, reachOf } from '../board';
import { HAND_OVERS_IN_A_TURN, type Match, NEVER_MOVED, handOversTaken } from './match';
import { CANNOT_ACT, CANNOT_WALK, CONTROLS_NOTHING, EXPOSED, FREED, RANGE } from '../cards';
import { type Modifier, carries, modifiersOn } from './modifier';
import { hooksOf } from '../classes';

/**
 * A unit's speed as it counts: what its card prints, plus what friendly
 * neighbours give it — the Banneret's aura.
 *
 * **An aura is read, never stored.** Nothing has to be added when a unit walks
 * into the circle, nothing removed when the Banneret dies, and two Banneters
 * side by side add up on their own. That is the whole lesson of the study: the
 * three engines read spend hundreds of lines maintaining what an immutable
 * engine can simply read again.
 *
 * It reads the **printed** speed of the neighbours, never their effective one,
 * so that two auras can never feed each other.
 */
export function effectiveSpeed(unit: Unit, board: Board): number {
  const printed = unit.speed ?? MOTIONLESS;
  const given = board
    .units()
    // No `other.id !== unit.id` here: a square is never among its own
    // neighbours, so a banner can never hand its own gift to itself.
    .filter((other) => other.side === unit.side && neighbors(unit.square).has(other.square))
    .reduce((sum, friend) => sum + (friend.gives?.speed ?? 0), 0);

  return Math.max(MOTIONLESS, printed + given);
}

/**
 * One crystal a turn (PRD 8.1), and it is the only number of this file: a card
 * may add to it — the Jester does — and nothing may take it away.
 */
export const ONE_A_TURN = 1;

/**
 * How many crystals the camp about to play gains, cap included: one a turn, plus
 * what its pieces give it.
 *
 * **Deduced, never stored**, like `turnsWithoutAttack`: the start of a turn asks
 * it, and `consecrate` asks it again to know how many crystals take the colour.
 * Nothing can change in between — while a colour is owed, no other action is
 * taken — so the two answers are the same one.
 */
export function crystalsGained(match: Match, side: Side): number {
  const room = Math.max(0, match.rules.crystalCap - match.sides[side].crystals.available.length);
  // The ground this camp holds gives too (3.12), and the cap binds it like the
  // rest: the PRD lets a **card** go over the cap, never a terrain that pays
  // every single turn.
  const ground = groundGives(match.board, side).crystals ?? NOTHING_GIVEN;

  return Math.min(ONE_A_TURN + crystalsGiven(match, side) + ground, room);
}

/** What a terrain gives when nothing is written on it. */
const NOTHING_GIVEN = 0;

/**
 * **What the terrain this camp holds gives it** (3.12) — the one place that
 * answers « what does the ground this camp holds give? ».
 *
 * **Holding is standing on it**, read off the occupant every time and written
 * nowhere, exactly as a fortress is conquered (`conquered`) and as an aura is
 * read off its piece (ADR-15). A square nobody stands on gives nothing; the
 * holder dies and the next turn gives nothing, with no line to clean up.
 *
 * **Two squares add up**, like two Bannerets do: holding two costs two pieces.
 *
 * ⚠️ **A bonus added to `TerrainGives` needs no line here.** Every key is
 * summed; what has to be written is the **reader where it applies** — this
 * function's caller — because only that place knows when the bonus counts.
 */
export function groundGives(board: Board, side: Side): TerrainGives {
  const total: Record<string, number> = {};

  for (const [square, terrain] of board.terrain()) {
    if (heldBy(board, square) !== side) continue;
    for (const [what, count] of Object.entries(terrain.gives ?? {})) {
      total[what] = (total[what] ?? NOTHING_GIVEN) + count;
    }
  }
  return total;
}

/**
 * What that camp's pieces add to its gain — the Jester's `+1`, and only if its
 * hero has not moved since this camp's previous turn began.
 *
 * **A dated fact, never a countdown**: the camp remembers the hand-over its hero
 * last moved on (`heroMovedOn`), and nothing is ever reset.
 *
 * **Since my previous turn BEGAN**, which is two hand-overs of ground: my own
 * previous one, and the enemy's that followed it. Both count, because **any**
 * displacement counts — a hero pushed or teleported by an enemy card has moved
 * (settled 2026-09-27). Comparing with my own previous hand-over alone would
 * miss every one of those: my hand-overs are all of one parity, so a date set
 * during the enemy's turn could never match it.
 *
 * A hero who has never moved has stayed put, first hand-over included — and that
 * is why `NEVER_MOVED` is read as a word and not as a number: `0` would fall
 * inside the window on the first turn.
 */
function crystalsGiven(match: Match, side: Side): number {
  const movedOn = match.sides[side].heroMovedOn;
  const since = handOversTaken(match) - HAND_OVERS_IN_A_TURN;
  if (movedOn !== NEVER_MOVED && movedOn >= since) return 0;

  return match.board
    .units()
    .filter((unit) => unit.side === side)
    .reduce((sum, unit) => sum + (unit.gives?.crystalsIfHeroStayed ?? 0), 0);
}

/**
 * The board every question of control should be asked on. Built from the
 * printed board, so the printed values are never lost.
 */
export function boardInForce(match: Match): Board {
  let board = match.board;

  for (const unit of match.board.units()) {
    const walked = match.sides[unit.side].movedThisTurn.includes(unit.id);
    const changed = inForce(match, unit, match.board, match.modifiers, walked);
    if (changed !== unit) board = board.withoutUnit(unit.square).withUnit(changed);
  }

  // A freed square is the one change written on a **square** that this board
  // carries: the camp named by `against` does not hold it any more, and
  // `controlOfSide` takes it off there (3.7). Folded here so the hero's step, his
  // escape squares, the check and the mate all see it without one of them having
  // to know the Confessor exists.
  for (const one of match.modifiers) {
    const square = one.on.square;
    if (one.change.does === FREED && square !== undefined && one.against !== undefined) {
      board = board.withFreed(square, one.against);
    }
  }

  // **A fortress belongs to whoever stands in it** (3.9). Empty, it is open to
  // both camps; occupied, it closes on the other. Read off the occupant here
  // rather than written on the square, so that walking in or dying out of it
  // needs no bookkeeping — exactly how an aura is read off its piece (ADR-15).
  board = conquered(board);

  // `UNGROUND` is not read here on purpose: while the modifier holds, the ground
  // it watches over is **standing**. It is the sweep that takes the ground away,
  // on the hand-over the modifier dies (`modifiersLetGo`).
  return board;
}

/**
 * **Who holds this square** — the camp of whoever stands on it, nobody if it is
 * empty.
 *
 * **One question, one reader**, because two terrains ask it and they must never
 * drift apart: a fortress closes on the other camp once taken (`conquered`),
 * and a terrain that pays pays its holder (`groundGives`). The second was
 * written beside the first rather than onto it, and the story's own trap had
 * said not to (review 3.12, minor 2). The day « holding » gains a rule — a
 * sleeping piece holds nothing, say — one line changes, not two.
 */
function heldBy(board: Board, square: Square): Side | undefined {
  return board.unitAt(square)?.side;
}

/** Every fortress, closed on the camp that is not inside it. */
function conquered(board: Board): Board {
  let after = board;
  for (const [square, terrain] of board.terrain()) {
    if (terrain.protects !== true) continue;
    const owner = heldBy(board, square);
    // An empty fortress bars nobody: it has to be enterable to be taken.
    if (owner === undefined) continue;
    after = after.withTerrain(square, { ...terrain, blocksMovement: BLOCKS_ENEMIES, owner });
  }
  return after;
}

/** One unit, folded: the aura first, then what modifiers change. */
function inForce(match: Match, unit: Unit, board: Board, modifiers: readonly Modifier[], walked: boolean): Unit {
  const speed = effectiveSpeed(unit, board);
  const mine = modifiersOn(modifiers, unit.id);

  // Two ways of holding nothing, and they meet here: a card played on the unit
  // (Dissipation), and the unit's own card — the Scout, who holds no square on a
  // turn he walked (3.3). The second is read off the match, never stored.
  const posted = unit.controlsNothingAfterMoving === true && walked;
  const hushed = posted || mine.some((one) => one.change.does === CONTROLS_NOTHING);
  const reach = mine.reduce((by, one) => (one.change.does === RANGE ? by + one.change.by : by), 0);

  // **It struck from shelter** (4.9), so the shelter does not hide it until the
  // answering turn is over. Folded here like everything else, so that the blow
  // and what a spell may name both read one board and cannot drift apart.
  const bared = mine.some((one) => one.change.does === EXPOSED);

  // **Started from what the unit really reaches, not from what is written on
  // it** — for a hero that is his class, and reading `unit.coverage` here left
  // both changes doing nothing to him (review 3.13, blocking 1 and major 4).
  const printed = reachOf(unit);
  const coverage =
    hushed || printed === undefined ? undefined : { ...printed, range: Math.max(0, printed.range + reach) };

  // **The Priest's blessing is an aura, so it is folded here like the rest**
  // (3.18) — the file says this is the one place anything is folded, and the
  // glossary says a board in force is printed, then ground, then auras, then
  // modifiers. A blow reads the armour off this board.
  const armor = effectiveArmor(match, unit, board);

  // Nothing in force on this unit: hand back the very unit that was handed in,
  // so a board with nothing in force is the printed board itself (`toBe`).
  const untouched =
    !hushed && !bared && reach === 0 && speed === (unit.speed ?? MOTIONLESS) && armor === (unit.armor ?? NO_ARMOR);
  if (untouched) return unit;

  const folded: Unit = {
    ...unit,
    // The word that says the coverage beside it is the answer: a hero's class
    // must not be asked a second time, or the fold above is lost.
    inForce: true,
    ...(bared ? { exposed: true } : {}),
    ...(coverage === undefined ? {} : { coverage }),
    ...(speed === MOTIONLESS ? {} : { speed }),
    ...(armor === NO_ARMOR ? {} : { armor }),
  };
  // A unit that holds nothing any more must lose its coverage, not carry an
  // empty one: the board reads `coverage === undefined` as "reaches nothing".
  if (hushed) delete (folded as { coverage?: unknown }).coverage;
  if (speed === MOTIONLESS) delete (folded as { speed?: unknown }).speed;
  // None is the absence of armour, never a written zero.
  if (armor === NO_ARMOR) delete (folded as { armor?: unknown }).armor;

  return folded;
}

/**
 * **Whether a Priest of its own camp stands beside this minion** (3.18).
 *
 * Read again every time and written on nobody, exactly like `effectiveSpeed`:
 * the Priest walks away and the blessing is gone, he dies and it is gone, and
 * nothing had to be added or removed anywhere.
 *
 * **A hero is never blessed**, and no guard says so: a camp has one hero, so
 * the only piece of his own side that could bless him is himself — and a
 * square is never among its own neighbours. See the body.
 */
export function blessed(unit: Unit, board: Board): boolean {
  // No guard on heroes here, and none is needed: a camp has one hero, so the
  // only piece of his own side that could bless him is himself — and a square
  // is never among its own neighbours. One stood here for a day and no test
  // could reach it (review 3.18).
  return board
    .units()
    .some((other) => other.side === unit.side && hooksOf(other).blesses && neighbors(unit.square).has(other.square));
}

/**
 * **How many armour tokens this piece really carries** — what its card prints,
 * plus the Priest's blessing if it stands beside him and has not spent it yet
 * (3.18).
 *
 * ⚠️ **The blessing is spent for good**, which is why the match is asked: a
 * token that came back would make the minion unkillable by blows, and *« on ne
 * peut pas rendre un minion immortel »*.
 */
export function effectiveArmor(match: Match, unit: Unit, board: Board): number {
  // **Already folded: the answer is on it.** Handed a piece taken off the
  // board in force, adding the blessing a second time would answer two where
  // it carries one. It is the same trap as the hero's reach — the blocking
  // defect of the review of 3.13 — coming back by another door, and
  // `Unit.inForce` is the word that exists for exactly this.
  if (unit.inForce === true) return unit.armor ?? NO_ARMOR;

  const printed = unit.armor ?? NO_ARMOR;
  const spent = match.blessingSpent.includes(unit.id);
  return printed + (!spent && blessed(unit, board) ? ONE_TOKEN : NO_ARMOR);
}

/**
 * **How many armour tokens one blow of this piece takes** — what its card
 * prints, and **one more** beside a Priest of its own camp (3.18). That half of
 * the blessing is a plain aura: nothing is written, and it is gone the moment
 * either of them moves.
 *
 * ⚠️ **`damage` absent means one**, what every blow has always taken (4.6).
 * The Tree prints three, so a blessed Tree takes **four** — the two numbers add
 * up, and nothing had to be written for that: this is the **only** reader of
 * `damage`, and `activation.ts` its only caller.
 *
 * ⚠️ **It receives the piece that STRIKES**, never the one that is struck.
 */
export function blowTakes(unit: Unit, board: Board): number {
  return (unit.damage ?? ONE_TOKEN) + (blessed(unit, board) ? ONE_TOKEN : NO_ARMOR);
}

/** No token at all, and one token: the two numbers the blessing is made of. */
const NO_ARMOR = 0;
const ONE_TOKEN = 1;

/** Whether that unit may act at all this turn — Frost Chains says no. */
export function frozen(match: Match, id: string): boolean {
  return carries(match.modifiers, id, CANNOT_ACT);
}

/**
 * Whether that unit is **rooted**: it may not walk, and nothing else (3.13).
 *
 * It is read where a step is asked for, and nowhere else — a rooted piece
 * strikes as before and holds its squares as before, so nothing of it is folded
 * into the board in force.
 */
export function rooted(match: Match, id: string): boolean {
  return carries(match.modifiers, id, CANNOT_WALK);
}
