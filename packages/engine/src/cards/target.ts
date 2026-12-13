/**
 * What a card aims at — the *selector* of ADR-05, and the words a player's
 * choices are written with.
 *
 * A spell carries a **list of choices**, in the order the screen asks for them.
 * Each one says what may be picked; `squaresFor` answers with the squares that
 * may be clicked, and nothing else in the engine decides what is legal. An
 * effect then names a choice by its number, which is how "next to the unit you
 * just picked" is said without a word of its own.
 *
 * The engine never reads a card: it is handed the list, match by match (ADR-02).
 */
import {
  Board,
  type Side,
  type Square,
  SquareSet,
  allSquares,
  areAligned,
  between,
  controlOfSide,
  coveredFrom,
  distance,
  homeZone,
  kindsOf,
  opposing,
} from '../board';
import { type PieceKind } from '../classes';

import { type Zone } from './effect';

/** A square of the board, or whoever stands on it. */
export const SQUARE = 'square';
export const UNIT = 'unit';
export const WHATS = [SQUARE, UNIT] as const;
export type What = (typeof WHATS)[number];

/** Whose unit — left out, anyone's. */
export const FRIEND = 'friend';
export const ENEMY = 'enemy';
export const WHOSES = [FRIEND, ENEMY] as const;
export type Whose = (typeof WHOSES)[number];

/** Which unit — left out, hero or minion alike. */
export const HERO = 'hero';
export const MINION = 'minion';
export const ROLES = [HERO, MINION] as const;
export type Role = (typeof ROLES)[number];

/** Where the range is counted from: the player's own hero, or a choice already made. */
export const FROM_HERO = 'hero';
/**
 * Counted from **the piece itself** — a power's choices, never a card's (3.7).
 * "A friendly unit next to it" means next to the Herald, not next to the hero.
 */
export const FROM_SELF = 'self';
/**
 * Counted from **the square the event happened on** — a trigger's choices, and
 * nobody else's (3.10). The corpse's square for a death rattle, the square come
 * onto for a snare, the watcher's own square when the event names none.
 *
 * A trigger's **first** choice says this, and it is what filters the event: a
 * choice of `range: 0` allows that one square, and the rest of `Target` — whose
 * piece, hero or minion — decides whether the trigger goes off at all.
 */
export const FROM_EVENT = 'event';

/** Conditions a square must meet. */
export const EMPTY = 'empty';
export const UNCONTROLLED = 'uncontrolled';
export const HOME_ZONE = 'homeZone';
export const AWAY_FROM_ENEMIES = 'awayFromEnemies';
/**
 * The square hides **no case object** (3.8). `empty` says nobody stands there
 * and the ground lets this camp in; it says nothing about what the square
 * hides, and it must not — a creature summoned onto an enemy snare springs it,
 * which is the point.
 *
 * What it is for is the card that **lays** one: a second snare on a square that
 * already hides one would replace it in silence, and the player would have
 * spent a crystal for nothing (review 3.8, settled 2026-10-04).
 */
export const HIDES_NOTHING = 'hidesNothing';
/**
 * The square **carries terrain** (3.9) — what the card that razes asks for.
 *
 * Without it, razing a bare square would cost a crystal and do nothing, in
 * silence. With it, the screen lights up only the squares there is something to
 * raze, and a click anywhere else is a `badChoice`.
 */
export const HAS_GROUND = 'hasGround';
/**
 * The square **shelters nobody** — it is no fortress (3.9, settled 2026-10-09).
 *
 * What it is for is the card that **lays a case object**: an object there would
 * kill whoever walked into the shelter, which is the one thing a shelter is for.
 * *« Il ne pose pas de piège sur une forteresse — IMPOSSIBLE. »*
 *
 * Named after the property and not after a terrain, like every other word here:
 * the engine knows `protects`, it has never heard of a fortress (ADR-05).
 */
export const PROTECTS_NOBODY = 'protectsNobody';
export const MUSTS = [
  EMPTY,
  UNCONTROLLED,
  HOME_ZONE,
  AWAY_FROM_ENEMIES,
  HIDES_NOTHING,
  HAS_GROUND,
  PROTECTS_NOBODY,
] as const;
export type Must = (typeof MUSTS)[number];

/**
 * **My colour** — the piece aimed at shares at least one colour with whatever
 * is acting: the card being played, or the piece using its power (4.7).
 *
 * ⚠️ **At least one, and that is the user's decision**, 2026-12-09: *« Si la
 * carte peut couteur plusieurs couleurs, on suppose qu'elle pourra affecter
 * toutes les couleurs dont elle est composée. »* A two-colour card touches
 * both, so sharing one is enough — reading it as *« carries exactly the same
 * ones »* would leave a two-colour card touching almost nothing.
 *
 * **What it buys over naming the colour**: the card never repeats its own
 * colour. A green Banneret written `color: 'green'` would go on hitting green
 * the day it turns white, in silence. With `same` it follows its card.
 */
export const SAME_COLOR = 'same';
/** **Another colour** — it shares none with whatever is acting (4.7). */
export const OTHER_COLOR = 'other';
/**
 * The two reserved words of `Target.color`, beside a colour of the rules —
 * the same shape as `from`, which takes `hero`, `self`, `event` or a number.
 */
export const COLOR_WORDS = [SAME_COLOR, OTHER_COLOR] as const;
export type ColorWord = (typeof COLOR_WORDS)[number];

export type Target = {
  readonly what: What;
  readonly whose?: Whose;
  readonly role?: Role;
  /**
   * `hero` — the player's own hero — or the number of a choice already made.
   * Left out with a `range`, the range is counted from the hero all the same;
   * it is written for the cards that count from somewhere else.
   */
  readonly from?: typeof FROM_HERO | typeof FROM_SELF | typeof FROM_EVENT | number;
  /** How many hero steps away at most. Left out: the whole board. */
  readonly range?: number;
  /** `true`: a clear line is needed. **Left out: obstacles are ignored.** */
  readonly sight?: boolean;
  readonly must?: readonly Must[];
  /**
   * **Which terrain** the square must carry — `wood` for a fire, `fortress`
   * for a Ram (3.16). The engine compares this word to the one written on the
   * terrain and does nothing else with it: no terrain name enters the code
   * (ADR-05), exactly as no colour does.
   *
   * **Left out, any terrain will do.** And it only ever narrows: a terrain
   * written with no name of its own is never matched by a card that names one.
   *
   * It goes with `hasGround`, and the validator refuses it without — a card
   * that named a terrain without asking for one would read a name off a bare
   * square and touch nothing, in silence.
   */
  readonly name?: string;
  /**
   * **Which colour the piece aimed at must be** (4.7) — four shapes, and the
   * user asked for all four on 2026-12-09:
   *
   * | Written | What it means |
   * |---|---|
   * | a colour of the rules — `'green'` | that colour, named. The **Cycle** |
   * | `same` | **my colour**: it shares at least one with what is acting |
   * | `other` | **another colour**: it shares none |
   * | left out | **any colour** — every card written so far |
   *
   * ⚠️ **A piece with no colour is matched by NEITHER `same` NOR `other`**, and
   * that is a decision, not an accident: the hero carries no colour, since he
   * comes from no card. Without this rule `other` — *« it shares none with
   * me »* — would be **true of the hero**, and a creature's power would start
   * aiming at the enemy hero without anyone wanting it.
   *
   * ⚠️ **Only on a choice that takes a UNIT.** A square has no colour, and the
   * validator refuses the key on a square — in silence it would read a colour
   * off nothing and touch nothing.
   *
   * The engine still knows no colour: it compares words. `same` and `other` are
   * reserved, exactly as `hero`, `self` and `event` are on `from`.
   */
  readonly color?: string;
  /**
   * **What the piece must be** (4.10) — `melee`, `shooter` or `caster`.
   *
   * **It answers yes when the piece shares AT LEAST ONE category**, the same
   * reading as `color`: a card carries a list, and a hybrid creature is touched
   * by a card that names either of its categories. A hero answers with the
   * category of his class.
   *
   * ⚠️ **Only on a choice that takes a UNIT.** A square is of no category, and
   * the validator refuses the key on a square — in silence it would read a
   * category off nothing and touch nothing.
   *
   * A piece that says nothing of what it is matches no category at all.
   */
  readonly kind?: PieceKind;
};

/**
 * Everything `squaresFor` needs besides the choice itself: the board, whose
 * choice it is, what was chosen before — in order — and how deep a home zone
 * goes, which is a setting the engine is handed (`rules.homeZoneDepth`).
 */
export type Aiming = {
  readonly board: Board;
  readonly side: Side;
  readonly chosen?: readonly Square[];
  readonly homeZoneDepth: number;
  /**
   * The square a unit is about to leave, when the card moves one. `uncontrolled`
   * is then read on a board without it — the hero must not hide behind himself
   * (PRD 4.2), and the ray he blocks reopens the moment he goes. Left out, the
   * board is read as it stands: a card that puts something down moves nobody.
   */
  readonly leaving?: Square;
  /**
   * The piece whose power is being set off, when one is (3.7). A choice that
   * says `from: 'self'` counts from here.
   */
  readonly self?: Square;
  /**
   * The square the event happened on, when a trigger is going off (3.10). A
   * choice that says `from: 'event'` counts from here.
   */
  readonly event?: Square;
  /**
   * **The colours of whatever is acting** (4.7) — the card being played, or the
   * card of the piece using its power. What `same` and `other` compare against.
   *
   * Left out, nothing acting has a colour, so neither `same` nor `other` ever
   * matches. That is the right answer for the hero: he comes from no card.
   */
  readonly acts?: readonly string[];
};

/**
 * The squares this choice allows — what the screen may let the player click,
 * and what the engine checks again when it receives the click.
 *
 * `hero` is the side's own hero, which the board always holds (PRD 5).
 */
export function squaresFor(target: Target, aiming: Aiming): SquareSet {
  const origin = originOf(target, heroSquare(aiming.board, aiming.side), aiming);

  // The square the range is counted from is not set aside: the conditions
  // decide. A destination asks for `empty`, so the hero's own square falls out
  // by itself; a card that exchanges two of your units has to be able to name
  // him. One hidden rule here would cost the Swap of the Mage.
  //
  // **One exception, and it is not hidden**: a choice counted from the piece
  // itself never allows that piece. "A friendly unit next to it" is what the
  // Herald's card says, and a square is never its own neighbour — so he cannot
  // hand himself the action (3.7).
  const itself = target.from === FROM_SELF ? origin : undefined;
  let allowed = SquareSet.empty();
  for (const square of allSquares()) {
    if (allows(target, aiming, origin, square)) allowed = allowed.with(square);
  }

  return itself === undefined ? allowed : allowed.without(itself);
}

/**
 * Where the range is counted from: a choice already made, the piece itself, the
 * square an event happened on, or the side's own hero.
 */
function originOf(target: Target, hero: Square, aiming: Aiming): Square {
  if (target.from === FROM_SELF) {
    if (aiming.self === undefined) throw new RangeError('a choice counts from the piece, and no piece is using a power');
    return aiming.self;
  }
  if (target.from === FROM_EVENT) {
    if (aiming.event === undefined) throw new RangeError('a choice counts from the event, and no trigger is going off');
    return aiming.event;
  }
  if (target.from === undefined || target.from === FROM_HERO) return hero;

  const earlier = (aiming.chosen ?? [])[target.from];
  if (earlier === undefined) {
    throw new RangeError(`a choice counts from choice ${target.from}, which has not been made`);
  }
  return earlier;
}

/**
 * **The squares a zone touches**, spread from the square the effect was handed
 * (3.11) — what the Druid's Bark armours, what his Grove turns into woods.
 *
 * **Pure geometry, and nothing stops it.** The shape is read on an **empty**
 * board on purpose: an effect does not travel to its square, it touches it, so a
 * wood in between changes nothing. A card that wants a clear line says `sight`
 * on its **choice**, where the player clicks.
 *
 * **The square handed in is always in the zone**, and the zone's own words do
 * the filtering — `whose: 'friend'` for the Bark, `must: ['empty']` for the
 * Grove. Those words are a choice's words, and they mean the same thing here.
 */
export function squaresOfZone(zone: Zone, around: Square, aiming: Aiming): SquareSet {
  const reach = coveredFrom(Board.empty(), around, { shape: zone.shape, range: zone.range }).with(around);
  const asTarget: Target = {
    what: zone.what,
    ...(zone.whose === undefined ? {} : { whose: zone.whose }),
    ...(zone.role === undefined ? {} : { role: zone.role }),
    ...(zone.must === undefined ? {} : { must: zone.must }),
    ...(zone.name === undefined ? {} : { name: zone.name }),
  };

  let touched = SquareSet.empty();
  for (const square of reach.squares()) {
    if (allows(asTarget, aiming, around, square)) touched = touched.with(square);
  }
  return touched;
}

function allows(target: Target, aiming: Aiming, origin: Square, square: Square): boolean {
  const { board, side } = aiming;
  if (target.range !== undefined && distance(origin, square) > target.range) return false;
  // A clear line: the two are on one, and nothing stops a ray between them (PRD 4.1).
  if (target.sight === true && !clearLine(board, origin, square)) return false;

  if (target.what === UNIT) {
    const unit = board.unitAt(square);
    if (unit === undefined) return false;
    // **A piece in a fortress cannot be named by a spell** (3.9, settled
    // 2026-10-09): *« elle ne peut pas être ciblée dans une forteresse »*.
    //
    // Friend as well as enemy, and that is the price of the shelter: nothing
    // reaches in, so nothing helps either. It is the same trade as the rest —
    // total shelter against total passivity.
    //
    // ⚠️ **Unless it struck from in there** (4.9): a piece that shot or cast
    // from its shelter is `exposed` until the answering turn is over, and a
    // spell reaches it — « Frapper à distance (archer) ou jeter un sort à
    // distance demande à s'exposer » (the user, 2026-12-10).
    //
    // ⚠️ A **traversing** spell, one that goes through obstacles, is to come
    // and will ignore this. It has no word yet (noted 2026-10-09).
    if (board.terrainAt(square)?.protects === true && unit.exposed !== true) return false;
    if (target.whose === FRIEND && unit.side !== side) return false;
    if (target.whose === ENEMY && unit.side === side) return false;
    if (target.role === HERO && unit.hero !== true) return false;
    if (target.role === MINION && unit.hero === true) return false;
    if (target.color !== undefined && !wears(target.color, unit.colors ?? [], aiming.acts ?? [])) return false;
    if (target.kind !== undefined && !kindsOf(unit).includes(target.kind)) return false;
  }

  // **Which terrain, compared and nothing else** (3.16). A square with no
  // named terrain never matches a card that names one — which is what keeps
  // every terrain written before this story out of a Ram's reach.
  //
  // ⚠️ **The two words are compared letter for letter, case and all.** `Wood`
  // is not `wood`, exactly as `White` would not be `white` in a cost: a name
  // is data, and the engine compares it the way it compares every other word
  // it knows nothing about. The validator refuses nothing here — a card may
  // print any word — so a capital letter is an author's mistake, not a
  // refusal, and `npm run check-cards` cannot tell it from a terrain the game
  // simply does not have yet *(settled while answering review 3.16, minor 8)*.
  if (target.name !== undefined && board.terrainAt(square)?.name !== target.name) return false;

  for (const must of target.must ?? []) {
    if (!meets(must, aiming, origin, square)) return false;
  }

  return true;
}

/**
 * **Does this piece wear the colour the choice asks for?** (4.7)
 *
 * `asked` is a colour of the rules, or one of the two reserved words. `worn`
 * are the piece's colours, `acting` those of whatever is acting.
 *
 * ⚠️ **A piece with nothing on it answers no to `same` AND to `other`** — the
 * hero's case, and the reason is on `Target.color`. Same thing when nothing
 * acting has a colour: the question cannot be asked, so it is not answered yes.
 */
function wears(asked: string, worn: readonly string[], acting: readonly string[]): boolean {
  if (asked !== SAME_COLOR && asked !== OTHER_COLOR) return worn.includes(asked);
  if (worn.length === 0 || acting.length === 0) return false;

  const shares = worn.some((color) => acting.includes(color));
  return asked === SAME_COLOR ? shares : !shares;
}

function clearLine(board: Board, origin: Square, square: Square): boolean {
  if (!areAligned(origin, square)) return false;
  return board.blocksSight().intersect(between(origin, square)).isEmpty();
}

function meets(must: Must, aiming: Aiming, origin: Square, square: Square): boolean {
  const { board, side } = aiming;
  switch (must) {
    case EMPTY:
      return board.unitAt(square) === undefined && !board.blocksMovement(side).has(square);
    case UNCONTROLLED: {
      // Read on a board without whoever is leaving, exactly as escapes are
      // (PRD 4.2). Nobody leaving: the board as it stands.
      const seen = aiming.leaving === undefined ? board : board.withoutUnit(aiming.leaving);
      return !controlOfSide(opposing(side), seen).has(square);
    }
    case HOME_ZONE:
      return homeZone(side, aiming.homeZoneDepth).has(square);
    case AWAY_FROM_ENEMIES:
      return farther(board, side, origin, square);
    case HIDES_NOTHING:
      return board.itemAt(square) === undefined;
    case HAS_GROUND:
      return board.terrainAt(square) !== undefined;
    case PROTECTS_NOBODY:
      return board.terrainAt(square)?.protects !== true;
  }
}

/** Strictly farther from EVERY enemy unit than the square left behind. */
export function farther(board: Board, side: Side, origin: Square, square: Square): boolean {
  return board
    .units()
    .filter((unit) => unit.side !== side)
    .every((enemy) => distance(square, enemy.square) > distance(origin, enemy.square));
}

/** The side's hero, which a match always has (PRD 5) — the same guard as everywhere else. */
function heroSquare(board: Board, side: Side): Square {
  const hero = board.heroOf(side);
  if (hero === undefined) throw new Error(`${side} has no hero: mark one unit with /hero`);
  return hero.square;
}
