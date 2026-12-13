/**
 * Writing a position in one line, and reading it back.
 *
 *     h5:hero@upper f5:melee@lower h1:archer@lower
 *
 * One **placement** per square, separated by spaces, each saying which square
 * and what stands there. The `@` decides: with one it is a unit — id and camp —
 * without one it is terrain.
 *
 *     e4:blocks-all+blocks-sight     f4:blocks-upper     c5:blocks-sight+cost-2
 *
 * Terrain is written by **what it does**, never by what it is: `blocks-all`,
 * never the name of whatever card put it there. No card name enters the engine
 * (ADR-05); a card will declare these very properties in JSON at Epic 3.
 *
 * And the word names **the camp that is barred**, not the owner. `blocks-upper`
 * reads without turning the sentence around.
 *
 * A square may also hide a **case object** — the Hunter's snare (3.8). It has a
 * camp, so it is written with an `@` like a unit, and what tells them apart is
 * that an object's word is one the engine reserves:
 *
 *     b3:killer@lower
 *
 * `killer` therefore cannot be a unit's id, exactly as `blocks-all` cannot be a
 * terrain's name: the engine names an object by what it **does**.
 */
import { HERO_CLASSES, type HeroClassId, PIECE_KINDS, type PieceKind } from '../classes';
import {
  BARE_MOVE_COST,
  BLOCKS_ENEMIES,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  Board,
  IN_LINE,
  ITEM_KINDS,
  type Item,
  type ItemKind,
  LOWER,
  SIDES,
  type Side,
  type Terrain,
  type TerrainGives,
  type Unit,
  UPPER,
  opposing,
} from './board';
import { type Coverage, SHAPES, type Shape, needsFacing } from './coverage';
import { DIRECTIONS, type Direction } from './geometry';
import { type Square, allSquares, squareFromName, squareName } from './square';

/** Terrain nobody walks into. */
const BLOCKS_ALL = 'blocks-all';
/** Terrain the lower camp cannot enter — a fortress held by the upper camp. */
const BLOCKS_LOWER = 'blocks-lower';
/** Terrain the upper camp cannot enter — a fortress held by the lower camp. */
const BLOCKS_UPPER = 'blocks-upper';
/** Terrain a ray does not cross. */
const BLOCKS_SIGHT = 'blocks-sight';
/**
 * Terrain whose occupant is not struck and strikes nothing beside him — a
 * fortress (3.9). Who it belongs to is never written: it is read off whoever
 * stands in it.
 *
 * ⚠️ **Nor is the exposure** — a piece that has shot or cast from here is
 * reachable until the answering turn is over (4.9). That is a modifier the fold
 * writes, never a word of a position: see `Unit.exposed`.
 */
const PROTECTS = 'protects';
/** What a square costs to LEAVE, written `cost-2` — the mud holds (PRD 3.1). */
const COST = 'cost';
/**
 * What a square adds to the range of its occupant — a hill, a marsh. ⚠️ **A
 * positive bonus reaches shooters and casters only** since story 4.9; a
 * negative one hampers everybody (`board/control.ts`).
 *
 * The sign is spelt out rather than written `+1`, because `+` already separates
 * two words: `range+1` would be read as `range` and `1`.
 */
const RANGE_UP = 'range-up';
const RANGE_DOWN = 'range-down';
/**
 * **What the terrain is called**, written `name-wood` (3.16) — so that a card
 * can say which terrain it means.
 *
 * Keyed like `cost-2` and not written bare, although a bare `wood` would read
 * better. A bare word would make **every unknown word a terrain name**, and
 * `block-sight` typed with a letter missing would quietly become a terrain
 * called « block-sight » instead of the error it is today. The key keeps that
 * error, and the error is worth more than the two characters.
 */
const NAME = 'name';
/**
 * **What a terrain gives the camp that holds it**, written `gives-crystal-1`
 * (3.12).
 *
 * ⚠️ **One word per key of `TerrainGives`, and the table below is the whole of
 * it.** A second bonus is a line in that table and nothing else here: the
 * reader and the writer both walk it. Keyed like `cost-2` for the same reason
 * `name-wood` is — a bare word would turn every typo into a bonus.
 */
const GIVES = 'gives';
const GIVEN_WORD: Readonly<Record<keyof TerrainGives, string>> = Object.freeze({ crystals: 'crystal' });
const GIVEN_KEYS = Object.keys(GIVEN_WORD) as readonly (keyof TerrainGives)[];

/** The word for "this camp does not pass", one per camp. Both directions read off it. */
const BARRED_WORD: Readonly<Record<Side, string>> = Object.freeze({
  [LOWER]: BLOCKS_LOWER,
  [UPPER]: BLOCKS_UPPER,
});

const PLACEMENT_SEPARATOR = ' ';
const SQUARE_SEPARATOR = ':';
const SIDE_SEPARATOR = '@';
const WORD_SEPARATOR = '+';
const COST_SEPARATOR = '-';
/** What separates a unit from what it reaches: `d1:archer@lower/ray:4:n`. */
const COVERAGE_SEPARATOR = '/';
/**
 * How far a unit walks, written `move-3` after a `/`: `d4:pike@lower/move-3`.
 *
 * The word is spelt out for the same reason the terrain words are — a bare
 * number after a `/` would be unreadable next to `ray:4:n`, and one could not
 * tell a range from a speed.
 */
const MOVE = 'move';
/**
 * The one unit a camp cannot lose, written `/hero`: `e1:king@lower/hero` —
 * or `/hero:thief`, with his class after a colon, when he has one.
 */
const HERO = 'hero';
const CLASS_SEPARATOR = ':';
/**
 * **A case object the other camp does not see**, written `/hidden` after its
 * camp: `b3:killer@lower/hidden` (3.14).
 *
 * It is written in **the whole truth** — the journal of a match, and what the
 * simulation prints — and left out of what the other camp is shown. A
 * position therefore has a point of view, and its canonical form is unique
 * **for one camp** rather than for everybody.
 */
const HIDDEN = 'hidden';
/**
 * The blows a unit can still take before dying, written `armor-1` after a `/`
 * (PRD 6.1: armour is counted in blows, never in damage). Zero is not written:
 * a unit without armour has none, and one that lost its last point is written
 * without the word again.
 */
const ARMOR = 'armor';
/**
 * **How many armour tokens its blow takes**, written `damage-3` after a `/`
 * (4.6). Absent means one, what every blow has always taken — so one is not
 * written either, exactly like armour: the word says what departs from the
 * rule, never the rule itself.
 */
const DAMAGE = 'damage';
/**
 * **A colour its card costs**, written `color-green` after a `/` (4.7) — once
 * per colour: `d4:tree@lower/color-green`.
 *
 * ⚠️ **One word per colour, never a list.** A position is written in words
 * separated by spaces and `+`, so `color-green+white` could never be read
 * again. A two-colour piece is written `/color-green/color-white`.
 *
 * ⚠️ **Written in order, because a canonical form is unique.** `colorsOf`
 * sorts them where they are born, so the same piece is always written the same
 * way; reading a position that lists them in another order gives the same
 * piece, and rendering it again puts them back in order. That is what a
 * canonical form is for.
 *
 * A piece with no colour writes nothing, and that is the hero's case: he comes
 * from no card.
 */
const COLOR = 'color';
/**
 * **What a piece is** (4.10) — `/kind-shooter`, `/kind-melee`, `/kind-caster`.
 *
 * **One word per category**, exactly like `color`, and for the same reason: a
 * card carries a list, so a single word could not say a hybrid creature. They
 * are written in order and a category is never said twice, so that a position
 * written by hand in any order renders the one way.
 *
 * A piece that writes none says nothing of what it is — the hero, whose class
 * answers for him, and a piece built by hand in a test.
 */
const KIND = 'kind';
/**
 * The three things a card prints that are plain words, without a number (3.3):
 * `/line` — it goes straight ahead and jumps what is on the way *(the Rider)* ·
 * `/nothing-after-moving` — it holds no square on a turn it walked *(the Scout)* ·
 * `/follows` — it may walk with its hero, for free *(the Escort)*.
 */
const LINE = 'line';
const NOTHING_AFTER_MOVING = 'nothing-after-moving';
const FOLLOWS = 'follows';
/** `/lets-hero-through` — it steps aside for its hero while he is in check (3.4). */
const LETS_HERO_THROUGH = 'lets-hero-through';

/**
 * What an id may be made of, so that it never swallows a separator. It starts
 * with a letter or a digit: `-` and `...` are not names.
 */
const UNIT_ID = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;

/**
 * A whole number as it is written back: no leading zero.
 *
 * `007` and `7` are the same number, but only one of them is what the renderer
 * produces — so reading `move-007` and writing it back would give a different
 * line for the same board, and the canonical form would be a lie. Refusing at
 * reading time is the cheapest place to say so.
 */
const WHOLE_NUMBER = /^(0|[1-9]\d*)$/;

/** The whole vocabulary, spelled out once — it is what an error message offers. */
const VOCABULARY =
  [
    BLOCKS_ALL,
    BLOCKS_LOWER,
    BLOCKS_UPPER,
    BLOCKS_SIGHT,
    PROTECTS,
    `${COST}${COST_SEPARATOR}<n>`,
    `${RANGE_UP}${COST_SEPARATOR}<n>`,
    `${RANGE_DOWN}${COST_SEPARATOR}<n>`,
    `${NAME}${COST_SEPARATOR}<word>`,
    ...GIVEN_KEYS.map((key) => `${GIVES}${COST_SEPARATOR}${GIVEN_WORD[key]}${COST_SEPARATOR}<n>`),
  ].join(', ') +
  `, or an id and its camp, as in h5:hero${SIDE_SEPARATOR}${SIDES[0]}`;

/** The five things a placement can say about a square, each of them once. */
const MOVEMENT_TRAIT = 'who is stopped';
const SIGHT_TRAIT = BLOCKS_SIGHT;
const PROTECTS_TRAIT = PROTECTS;
const COST_TRAIT = 'the cost';
const RANGE_TRAIT = 'the range it gives';
const NAME_TRAIT = 'what it is called';
/** One trait per bonus, so `gives-crystal-1+gives-crystal-1` is a contradiction and two different bonuses are not. */
const givesTrait = (key: keyof TerrainGives): string => `what it gives in ${GIVEN_WORD[key]}`;

/**
 * The board a line of placements describes.
 *
 * **The ground exists before what stands on it**: all the terrain is laid
 * first, then the units, whatever order they were written in. Otherwise the
 * same position would be accepted or refused depending on how it was typed.
 *
 * The board's own invariants apply and their messages come straight through: a
 * unit inside ground that stops everyone is refused here exactly as it is refused there.
 */
export function parsePosition(text: string): Board {
  const ground = new Map<Square, Terrain>();
  const units: Unit[] = [];
  const objects = new Map<Square, Item>();

  // Any run of whitespace separates two placements, line breaks included, so a
  // long position can be written over several lines in a test.
  for (const placement of text.split(/\s+/).filter((piece) => piece.length > 0)) {
    // Split on the FIRST colon only: what a unit reaches carries colons of its
    // own — `d1:archer@lower/ray:4:n`.
    const cut = placement.indexOf(SQUARE_SEPARATOR);
    const name = cut < 0 ? undefined : placement.slice(0, cut);
    const what = cut < 0 ? undefined : placement.slice(cut + 1);

    if (name === undefined || what === undefined || what.length === 0) {
      throw new SyntaxError(
        `malformed placement "${placement}": expected <square>${SQUARE_SEPARATOR}<id>${SIDE_SEPARATOR}<camp> or <square>${SQUARE_SEPARATOR}<terrain>`,
      );
    }

    const square = squareFromName(name);

    if (what.includes(SIDE_SEPARATOR)) {
      // An object and a unit both carry a camp. What tells them apart is the
      // word: an object's is one the engine reserves, a unit's is its card id.
      const kind = itemKindOf(what);
      if (kind !== undefined) {
        if (objects.has(square)) {
          throw new SyntaxError(`square ${name} hides an object twice: a position describes each square once`);
        }
        objects.set(square, itemOn(kind, what, placement));
      } else {
        units.push(unitOn(square, what, placement));
      }
    } else {
      if (ground.has(square)) {
        throw new SyntaxError(`square ${name} carries terrain twice: a position describes each square once`);
      }
      ground.set(square, terrainOf(what, placement));
    }
  }

  let board = Board.empty();
  for (const [square, terrain] of ground) board = board.withTerrain(square, terrain);
  for (const [square, item] of objects) board = board.withItem(square, item);
  for (const unit of units) board = board.withUnit(unit);
  return board;
}

/** The reserved word this placement names, if it names one. */
function itemKindOf(what: string): ItemKind | undefined {
  const word = what.slice(0, what.indexOf(SIDE_SEPARATOR));
  return ITEM_KINDS.find((known) => known === word);
}

/** The object a placement describes: its word, whose it is, and whether it hides. */
function itemOn(does: ItemKind, what: string, placement: string): Item {
  const [written, ...rest] = what.slice(what.indexOf(SIDE_SEPARATOR) + 1).split(COVERAGE_SEPARATOR);
  const side = SIDES.find((known) => known === written);
  if (side === undefined) {
    throw new SyntaxError(`malformed placement "${placement}": no such camp "${String(written)}", expected ${SIDES.join(' or ')}`);
  }
  // `/hidden` and nothing else: a word nobody knows on an object would
  // otherwise be read as a visible object, in silence.
  for (const word of rest) {
    if (word !== HIDDEN) {
      throw new SyntaxError(`malformed placement "${placement}": an object knows no word "${word}", only "${HIDDEN}"`);
    }
  }
  return { does, side, ...(rest.includes(HIDDEN) ? { hidden: true } : {}) };
}

/**
 * The line a board is written as: the terrain first, then the units, each in
 * square order. Two equal boards therefore give the very same line.
 */
export function renderPosition(board: Board, seenBy?: Side): string {
  const placements: string[] = [];

  for (const square of allSquares()) {
    const terrain = board.terrainAt(square);
    if (terrain !== undefined) placements.push(`${squareName(square)}${SQUARE_SEPARATOR}${wordsOf(terrain)}`);
  }

  // Between the ground and what stands on it: an object is under a unit's feet,
  // and writing it in a fixed place keeps two equal boards giving one line.
  for (const [square, item] of board.items()) {
    // **What the other camp does not see is not written for him** (3.14). Left
    // out entirely, not replaced by a mark: his square is empty, exactly like
    // an empty square, and he can deduce nothing from the line.
    if (item.hidden === true && seenBy !== undefined && seenBy !== item.side) continue;
    const hidden = item.hidden === true ? `${COVERAGE_SEPARATOR}${HIDDEN}` : '';
    placements.push(`${squareName(square)}${SQUARE_SEPARATOR}${item.does}${SIDE_SEPARATOR}${item.side}${hidden}`);
  }

  for (const unit of board.units()) {
    // Written in one order only, so that two equal boards give the same line:
    // what it reaches, how far it walks, the three words its card prints (3.3),
    // its armour, then whether it is the hero.
    const reach =
      unit.coverage === undefined ? '' : `${COVERAGE_SEPARATOR}${coverageWords(unit.coverage)}`;
    const walk =
      unit.speed === undefined ? '' : `${COVERAGE_SEPARATOR}${MOVE}${COST_SEPARATOR}${unit.speed}`;
    const straight = unit.moves === IN_LINE ? `${COVERAGE_SEPARATOR}${LINE}` : '';
    const posted = unit.controlsNothingAfterMoving === true ? `${COVERAGE_SEPARATOR}${NOTHING_AFTER_MOVING}` : '';
    const escort = unit.followsHero === true ? `${COVERAGE_SEPARATOR}${FOLLOWS}` : '';
    const aside = unit.letsHeroThrough === true ? `${COVERAGE_SEPARATOR}${LETS_HERO_THROUGH}` : '';
    const plate =
      unit.armor === undefined ? '' : `${COVERAGE_SEPARATOR}${ARMOR}${COST_SEPARATOR}${unit.armor}`;
    // ⚠️ **One is written by writing nothing, in BOTH directions** (4.6,
    // minor 11 of pass 1). The reading refuses `damage-1`, so the writing must
    // never produce it — it did, and `renderPosition` then made a position
    // `parsePosition` would not take back. **A match that cannot be read again
    // cannot be replayed.**
    //
    // No card can print `damage: 1` — the validator refuses it — so this only
    // ever catches a `Unit` built by hand; the round trip holds all the same,
    // because **absent means one**: the word goes, the meaning stays.
    const blow =
      unit.damage === undefined || unit.damage === ONE_TOKEN
        ? ''
        : `${COVERAGE_SEPARATOR}${DAMAGE}${COST_SEPARATOR}${unit.damage}`;
    const tint = (unit.colors ?? [])
      .map((color) => `${COVERAGE_SEPARATOR}${COLOR}${COST_SEPARATOR}${color}`)
      .join('');
    // ⚠️ **Never on a hero**, because reading one back refuses it — his class
    // says what he is *(settled on 2026-12-13, « refuse le mot sur un héros »)*.
    // Writing it anyway broke the round trip: a `Unit` built by hand with
    // `{ hero: true, kinds: ['shooter'] }` drew a placement that `parsePosition`
    // then threw on. Nothing in production builds such a piece today — the
    // three places that write `kinds` copy a `UnitTemplate`, which carries no
    // hero — and that is exactly why it had to be closed here rather than
    // waited for: the day the Colyseus server builds pieces, the two halves of
    // the notation must already say the same thing *(review of the addition that
    // followed story 4.10's closing, minor 1)*.
    const nature =
      unit.hero === true
        ? ''
        : (unit.kinds ?? []).map((kind) => `${COVERAGE_SEPARATOR}${KIND}${COST_SEPARATOR}${kind}`).join('');
    const crown =
      unit.hero === true
        ? `${COVERAGE_SEPARATOR}${HERO}${unit.heroClass === undefined ? '' : `${CLASS_SEPARATOR}${unit.heroClass}`}`
        : '';
    placements.push(
      `${squareName(unit.square)}${SQUARE_SEPARATOR}${unit.id}${SIDE_SEPARATOR}${unit.side}${reach}${walk}${straight}${posted}${escort}${aside}${plate}${blow}${tint}${nature}${crown}`,
    );
  }

  return placements.join(PLACEMENT_SEPARATOR);
}

// ------------------------------------------------------------------- reading

function unitOn(square: Square, what: string, placement: string): Unit {
  const [written, ...groups] = what.split(COVERAGE_SEPARATOR);
  if (written === undefined || groups.length > 8) {
    throw new SyntaxError(
      `malformed unit "${placement}": eight ${COVERAGE_SEPARATOR} at most — what it reaches, how far it walks, ${LINE}, ${NOTHING_AFTER_MOVING}, ${FOLLOWS}, ${LETS_HERO_THROUGH}, its ${ARMOR}, and ${HERO}`,
    );
  }

  const [id, camp, ...extra] = written.split(SIDE_SEPARATOR);

  if (id === undefined || camp === undefined || extra.length > 0) {
    throw new SyntaxError(`malformed unit "${placement}": expected one ${SIDE_SEPARATOR} between the id and the camp`);
  }
  if (!UNIT_ID.test(id)) {
    throw new SyntaxError(
      `bad unit id "${id}" in "${placement}": letters, digits, dot, dash and underscore, starting with a letter or a digit`,
    );
  }

  const side = SIDES.find((known) => known === camp);
  if (side === undefined) {
    throw new SyntaxError(`unknown camp "${camp}" in "${placement}": expected ${SIDES.join(' or ')}`);
  }

  let coverage: Coverage | undefined;
  let speed: number | undefined;
  let armor: number | undefined;
  let damage: number | undefined;
  const colors: string[] = [];
  const kinds: PieceKind[] = [];
  let hero = false;
  let heroClass: HeroClassId | undefined;
  let line = false;
  let nothingAfterMoving = false;
  let follows = false;
  let letsThrough = false;

  // A group says what the unit reaches, how far it walks, what armour it
  // wears, or that it is the hero — and the word tells which. So they can be
  // written in any order, and none can be written twice without being noticed.
  for (const group of groups) {
    if (group === HERO || group.startsWith(`${HERO}${CLASS_SEPARATOR}`)) {
      if (hero) throw new SyntaxError(`"${placement}" says ${HERO} twice: a placement says each thing once`);
      hero = true;
      heroClass = parseHeroClass(group, placement);
    } else if (group.startsWith(`${MOVE}${COST_SEPARATOR}`)) {
      if (speed !== undefined) {
        throw new SyntaxError(`"${placement}" says how far it walks twice: a placement says each thing once`);
      }
      speed = parseSpeed(group, placement);
    } else if (group === LINE) {
      if (line) throw new SyntaxError(`"${placement}" says ${LINE} twice: a placement says each thing once`);
      line = true;
    } else if (group === NOTHING_AFTER_MOVING) {
      if (nothingAfterMoving) {
        throw new SyntaxError(`"${placement}" says ${NOTHING_AFTER_MOVING} twice: a placement says each thing once`);
      }
      nothingAfterMoving = true;
    } else if (group === FOLLOWS) {
      if (follows) throw new SyntaxError(`"${placement}" says ${FOLLOWS} twice: a placement says each thing once`);
      follows = true;
    } else if (group === LETS_HERO_THROUGH) {
      if (letsThrough) {
        throw new SyntaxError(`"${placement}" says ${LETS_HERO_THROUGH} twice: a placement says each thing once`);
      }
      letsThrough = true;
    } else if (group.startsWith(`${ARMOR}${COST_SEPARATOR}`)) {
      if (armor !== undefined) {
        throw new SyntaxError(`"${placement}" says its ${ARMOR} twice: a placement says each thing once`);
      }
      armor = parseArmor(group, placement);
    } else if (group.startsWith(`${DAMAGE}${COST_SEPARATOR}`)) {
      if (damage !== undefined) {
        throw new SyntaxError(`"${placement}" says its ${DAMAGE} twice: a placement says each thing once`);
      }
      damage = parseDamage(group, placement);
    } else if (group.startsWith(`${COLOR}${COST_SEPARATOR}`)) {
      // ⚠️ **One per colour, and a colour is not said twice.** Reading
      // accumulates where armour and damage refuse a second word, because a
      // piece may cost two colours — but `color-green/color-green` is a
      // mistake, not a two-colour piece.
      const color = parseColor(group, placement);
      if (colors.includes(color)) {
        throw new SyntaxError(`"${placement}" says ${COLOR}${COST_SEPARATOR}${color} twice: each colour once`);
      }
      colors.push(color);
    } else if (group.startsWith(`${KIND}${COST_SEPARATOR}`)) {
      // **One per category, and a category is not said twice** — same reading as
      // `color` above, same reason: a piece may be hybrid, but `kind-shooter`
      // twice is a mistake, not two categories.
      const kind = parseKind(group, placement);
      if (kinds.includes(kind)) {
        throw new SyntaxError(`"${placement}" says ${KIND}${COST_SEPARATOR}${kind} twice: each category once`);
      }
      kinds.push(kind);
    } else {
      if (coverage !== undefined) {
        throw new SyntaxError(`"${placement}" says what it reaches twice: a placement says each thing once`);
      }
      coverage = parseCoverage(group, placement);
    }
  }

  // ⚠️ **A hero says nothing of what he is: his class answers for him.**
  //
  // Settled by the user on 2026-12-13, when told that the word was accepted on a
  // hero, written back, and never read: « refuse le mot sur un héros ». Writing
  // `hero:warrior/kind-shooter` claimed a warrior shoots; the engine echoed it
  // and went on treating him as melee — a word that lies and that nothing
  // reports. His class is the only answer, as it already is for his reach.
  if (hero && kinds.length > 0) {
    throw new SyntaxError(
      `"${placement}" says ${KIND}${COST_SEPARATOR}${kinds[0] as string} on a hero: his class says what he is, not this word`,
    );
  }

  return {
    id,
    side,
    square,
    ...(coverage === undefined ? {} : { coverage }),
    ...(speed === undefined ? {} : { speed }),
    ...(line ? { moves: IN_LINE } : {}),
    ...(nothingAfterMoving ? { controlsNothingAfterMoving: true } : {}),
    ...(follows ? { followsHero: true } : {}),
    ...(letsThrough ? { letsHeroThrough: true } : {}),
    ...(armor === undefined ? {} : { armor }),
    ...(damage === undefined ? {} : { damage }),
    // **Sorted here too**, so that reading a position written by hand in any
    // order gives the piece its canonical colours — and rendering it again
    // writes them the one way.
    ...(colors.length === 0 ? {} : { colors: [...colors].sort() }),
    // **Sorted, for the same reason as the colours**: the canonical form of a
    // position is unique, so two orders of the same categories must render alike.
    ...(kinds.length === 0 ? {} : { kinds: [...kinds].sort() }),
    ...(hero ? { hero } : {}),
    ...(heroClass === undefined ? {} : { heroClass }),
  };
}

/** `"hero"` gives no class, `"hero:thief"` gives the Thief; anything else is refused. */
function parseHeroClass(group: string, placement: string): HeroClassId | undefined {
  const [, written, ...extra] = group.split(CLASS_SEPARATOR);
  if (written === undefined) return undefined;
  if (extra.length > 0) {
    throw new SyntaxError(`malformed ${HERO} "${group}" in "${placement}": ${HERO}, or ${HERO}${CLASS_SEPARATOR}<class>, and nothing after`);
  }
  const heroClass = HERO_CLASSES.find((known) => known === written);
  if (heroClass === undefined) {
    throw new SyntaxError(`unknown hero class "${written}" in "${placement}": expected ${HERO_CLASSES.join(', ')}`);
  }
  return heroClass;
}

/** `"armor-1"` becomes 1. Zero is refused: no armour is written by writing nothing. */
function parseArmor(written: string, placement: string): number {
  const blows = written.slice(ARMOR.length + COST_SEPARATOR.length);

  if (!WHOLE_NUMBER.test(blows) || Number(blows) === 0) {
    throw new SyntaxError(
      `bad ${ARMOR} "${blows}" in "${placement}": expected a whole number, one or more, as in ${ARMOR}${COST_SEPARATOR}1 — none is written by writing nothing`,
    );
  }
  return Number(blows);
}

/**
 * `"damage-3"` becomes 3. Zero is refused, and so is one: a blow that takes no
 * token does nothing, and one is what every blow takes without saying it.
 */
function parseDamage(written: string, placement: string): number {
  const tokens = written.slice(DAMAGE.length + COST_SEPARATOR.length);

  if (!WHOLE_NUMBER.test(tokens) || Number(tokens) < TWO_TOKENS) {
    throw new SyntaxError(
      `bad ${DAMAGE} "${tokens}" in "${placement}": expected a whole number, two or more, as in ${DAMAGE}${COST_SEPARATOR}3 — one is what every blow takes, and is written by writing nothing`,
    );
  }
  return Number(tokens);
}

/**
 * **The category a `"kind-shooter"` names**, or a refusal that lists the three.
 *
 * ⚠️ **Here the engine DOES know the list**, unlike a colour just below: what a
 * piece can be is a closed list of three words — `PIECE_KINDS` —, settled by
 * story 4.9 and written on the cards by 4.10. So a misspelling is refused on the
 * spot, where a colour can only be checked for its shape.
 */
function parseKind(written: string, placement: string): PieceKind {
  const kind = written.slice(KIND.length + COST_SEPARATOR.length);

  const known = PIECE_KINDS.find((one) => one === kind);
  if (known === undefined) {
    throw new SyntaxError(
      `bad ${KIND} "${kind}" in "${placement}": expected one of ${PIECE_KINDS.join(', ')}`,
    );
  }
  return known;
}

/**
 * `"color-green"` becomes `"green"`.
 *
 * ⚠️ **The engine still knows no colour.** It checks the SHAPE of the word and
 * nothing else — the list of colours comes from the rules, and what a card may
 * cost is checked by the validator, `problemsWith`. The same question as a
 * terrain's name, so the same answer: `isTerrainName`, which is the shape a
 * word must have to survive being written and read again.
 */
function parseColor(written: string, placement: string): string {
  const color = written.slice(COLOR.length + COST_SEPARATOR.length);

  if (!isTerrainName(color)) {
    throw new SyntaxError(
      `bad ${COLOR} "${color}" in "${placement}": expected ${COLOR}${COST_SEPARATOR}<word>, as in ${COLOR}${COST_SEPARATOR}green`,
    );
  }
  return color;
}

/**
 * **One token is what every blow takes**, so it is the rule and not a value a
 * placement states; two is the least one may say it takes.
 *
 * ⚠️ **And there is no symmetry with the armour here** — that argument was
 * written and it was wrong *(minor 11 of pass 1)*. The armour's default is
 * **none**, so `armor-1` says something real; the damage's default is **one**,
 * so `damage-1` says nothing at all.
 */
const ONE_TOKEN = 1;
const TWO_TOKENS = 2;

/** `"move-3"` becomes 3. Zero is a real answer: some units do not move. */
function parseSpeed(written: string, placement: string): number {
  const points = written.slice(MOVE.length + COST_SEPARATOR.length);

  if (!WHOLE_NUMBER.test(points)) {
    throw new SyntaxError(
      `bad speed "${points}" in "${placement}": expected a whole number, zero or more, as in ${MOVE}${COST_SEPARATOR}3`,
    );
  }
  return Number(points);
}

/**
 * `"ray:4:n"` becomes what a card declares. The facing is left off for a shape
 * that takes none — the engine refuses one there rather than ignoring it.
 */
export function parseCoverage(written: string, inside = written): Coverage {
  const [shape, range, facing, ...extra] = written.split(SQUARE_SEPARATOR);

  if (shape === undefined || range === undefined || extra.length > 0) {
    throw new SyntaxError(
      `malformed coverage "${written}" in "${inside}": expected <shape>${SQUARE_SEPARATOR}<range>` +
        ` or <shape>${SQUARE_SEPARATOR}<range>${SQUARE_SEPARATOR}<facing>, as in ray${SQUARE_SEPARATOR}4${SQUARE_SEPARATOR}n`,
    );
  }
  if (!SHAPES.includes(shape as Shape)) {
    throw new SyntaxError(`unknown shape: ${shape} (expected ${SHAPES.join(', ')})`);
  }
  if (!WHOLE_NUMBER.test(range)) {
    throw new SyntaxError(`bad range "${range}" in "${inside}": expected a whole number, zero or more`);
  }

  // The facing is checked here too, and not left to the first `controlOf`.
  // A position that cannot be honoured must not get through reading, rendering
  // and storage only to fail much later — at Epic 3 this is the path a card's
  // JSON will take.
  const shaped = shape as Shape;
  if (needsFacing(shaped)) {
    if (facing === undefined) {
      throw new SyntaxError(
        `missing facing in "${inside}": the ${shaped} shape needs one (expected ${DIRECTIONS.join(', ')})`,
      );
    }
    if (!DIRECTIONS.includes(facing as Direction)) {
      throw new SyntaxError(`not a direction: ${facing} in "${inside}" (expected ${DIRECTIONS.join(', ')})`);
    }
    return { shape: shaped, range: Number(range), facing: facing as Direction };
  }

  if (facing !== undefined) {
    throw new SyntaxError(`unexpected facing "${facing}" in "${inside}": the ${shaped} shape takes none`);
  }
  return { shape: shaped, range: Number(range) };
}

/** How a coverage is written back out. The facing is left off when there is none. */
function coverageWords(coverage: Coverage): string {
  const parts = [coverage.shape, `${coverage.range}`, ...(coverage.facing === undefined ? [] : [coverage.facing])];
  return parts.join(SQUARE_SEPARATOR);
}

/**
 * A placement says each thing **once**. `cost-2+cost-3` is not an update, it is
 * a contradiction — the same reason a square written twice as terrain is
 * refused. Whichever of the three is repeated, the refusal is the same.
 */
function terrainOf(what: string, placement: string): Terrain {
  let barred: Side | undefined;
  let stopsEverybody = false;
  let blocksSight = false;
  let protects = false;
  let moveCost = BARE_MOVE_COST;
  let rangeBonus: number | undefined;
  let name: string | undefined;
  const given = new Map<keyof TerrainGives, number>();
  const said = new Set<string>();

  const sayOnce = (trait: string): void => {
    if (said.has(trait)) {
      throw new SyntaxError(`"${placement}" says ${trait} twice: a position describes a square, it does not update it`);
    }
    said.add(trait);
  };

  for (const word of what.split(WORD_SEPARATOR)) {
    if (word.length === 0) {
      throw new SyntaxError(
        `empty word in "${placement}": one ${WORD_SEPARATOR} between two words, none at either end`,
      );
    }

    if (word === BLOCKS_SIGHT) {
      sayOnce(SIGHT_TRAIT);
      blocksSight = true;
      continue;
    }

    if (word === PROTECTS) {
      sayOnce(PROTECTS_TRAIT);
      protects = true;
      continue;
    }

    if (word.startsWith(`${COST}${COST_SEPARATOR}`)) {
      sayOnce(COST_TRAIT);
      moveCost = costOf(word, placement);
      continue;
    }

    if (word.startsWith(RANGE_UP) || word.startsWith(RANGE_DOWN)) {
      sayOnce(RANGE_TRAIT);
      rangeBonus = rangeBonusOf(word, placement);
      continue;
    }

    if (word.startsWith(`${NAME}${COST_SEPARATOR}`)) {
      sayOnce(NAME_TRAIT);
      name = nameOf(word, placement);
      continue;
    }

    if (word.startsWith(`${GIVES}${COST_SEPARATOR}`)) {
      const [key, count] = givenOf(word, placement);
      sayOnce(givesTrait(key));
      given.set(key, count);
      continue;
    }

    const stopped = SIDES.find((side) => BARRED_WORD[side] === word);
    if (word !== BLOCKS_ALL && stopped === undefined) {
      throw new SyntaxError(`unknown terrain word "${word}" in "${placement}": expected ${VOCABULARY}`);
    }

    sayOnce(MOVEMENT_TRAIT);
    if (stopped === undefined) stopsEverybody = true;
    else barred = stopped;
  }

  const gives = {
    ...(rangeBonus === undefined ? {} : { rangeBonus }),
    ...(protects ? { protects } : {}),
    ...(name === undefined ? {} : { name }),
    ...(given.size === 0 ? {} : { gives: Object.fromEntries(given) as TerrainGives }),
  };

  if (stopsEverybody) return { blocksMovement: BLOCKS_EVERYBODY, blocksSight, moveCost, ...gives };
  if (barred !== undefined) {
    return { blocksMovement: BLOCKS_ENEMIES, owner: opposing(barred), blocksSight, moveCost, ...gives };
  }
  return { blocksMovement: BLOCKS_NOBODY, blocksSight, moveCost, ...gives };
}

/** `"range-up-1"` is a hill, `"range-down-1"` a marsh. */
function rangeBonusOf(word: string, placement: string): number {
  const up = word.startsWith(RANGE_UP);
  const written = word.slice((up ? RANGE_UP : RANGE_DOWN).length + COST_SEPARATOR.length);

  if (!word.startsWith(`${up ? RANGE_UP : RANGE_DOWN}${COST_SEPARATOR}`) || !WHOLE_NUMBER.test(written)) {
    throw new SyntaxError(
      `bad range bonus "${word}" in "${placement}": expected a whole number, as in ${RANGE_UP}${COST_SEPARATOR}1 or ${RANGE_DOWN}${COST_SEPARATOR}1`,
    );
  }
  // Zero is refused rather than read: a square that gives nothing does not say
  // so, and `range-down-0` would otherwise be written back as `range-up-0`.
  if (Number(written) === 0) {
    throw new SyntaxError(`useless range bonus "${word}" in "${placement}": a square that gives nothing says nothing`);
  }
  return up ? Number(written) : -Number(written);
}

/**
 * **A terrain's name is one word, and this is what one may be made of** (3.16).
 *
 * It lives here, with the grammar, because that is where the constraint comes
 * from: a position is written in one line of words separated by spaces and
 * `+`, so a name holding either could be written and never read back. Whoever
 * else checks a terrain name — the card validator, the rules — asks **this**,
 * so that the three cannot drift. A card printing `"dark wood"` went through
 * `check-cards` and produced a position the engine refused to read (review
 * 3.16, second major).
 */
export function isTerrainName(word: unknown): word is string {
  return typeof word === 'string' && UNIT_ID.test(word);
}

/**
 * **`"gives-crystal-1"` — which bonus, and how much of it** (3.12).
 *
 * The middle word is looked up in `GIVEN_WORD`, so a bonus added to
 * `TerrainGives` is read and written here without a line being touched.
 */
function givenOf(word: string, placement: string): readonly [keyof TerrainGives, number] {
  const offered = GIVEN_KEYS.map((key) => `${GIVES}${COST_SEPARATOR}${GIVEN_WORD[key]}${COST_SEPARATOR}<n>`).join(', ');
  const rest = word.slice(GIVES.length + COST_SEPARATOR.length);
  const cut = rest.lastIndexOf(COST_SEPARATOR);
  const key = GIVEN_KEYS.find((one) => GIVEN_WORD[one] === rest.slice(0, cut));

  if (cut === -1 || key === undefined) {
    throw new SyntaxError(`unknown bonus "${word}" in "${placement}": expected ${offered}`);
  }

  const written = rest.slice(cut + COST_SEPARATOR.length);
  if (!WHOLE_NUMBER.test(written)) {
    throw new SyntaxError(`bad bonus "${word}" in "${placement}": expected a whole number, as in ${offered}`);
  }
  // Zero is refused rather than read, exactly as a zero range bonus is: a
  // square that gives nothing says nothing, and `gives-crystal-0` would never
  // be written back out.
  if (Number(written) === 0) {
    throw new SyntaxError(`useless bonus "${word}" in "${placement}": a square that gives nothing says nothing`);
  }
  return [key, Number(written)];
}

/** `"name-wood"` is a wood. The word that follows is data, and the engine only compares it. */
function nameOf(word: string, placement: string): string {
  const written = word.slice(NAME.length + COST_SEPARATOR.length);

  if (!isTerrainName(written)) {
    throw new SyntaxError(
      `bad terrain name "${word}" in "${placement}": expected ${NAME}${COST_SEPARATOR}<word>`,
    );
  }
  return written;
}

function costOf(word: string, placement: string): number {
  const written = word.slice(COST.length + COST_SEPARATOR.length);
  const cost = Number(written);

  if (!/^\d+$/.test(written) || !Number.isSafeInteger(cost)) {
    throw new SyntaxError(`bad cost "${word}" in "${placement}": expected a whole number, as in ${COST}${COST_SEPARATOR}2`);
  }
  return cost;
}

// ------------------------------------------------------------------- writing

function wordsOf(terrain: Terrain): string {
  const words: string[] = [];

  // The name comes first: it reads as the title of what follows.
  if (terrain.name !== undefined) words.push(`${NAME}${COST_SEPARATOR}${terrain.name}`);

  if (terrain.blocksMovement === BLOCKS_EVERYBODY) words.push(BLOCKS_ALL);
  else if (terrain.blocksMovement === BLOCKS_ENEMIES) words.push(BARRED_WORD[opposing(terrain.owner)]);

  if (terrain.blocksSight) words.push(BLOCKS_SIGHT);
  if (terrain.protects === true) words.push(PROTECTS);
  if (terrain.moveCost !== BARE_MOVE_COST) words.push(`${COST}${COST_SEPARATOR}${terrain.moveCost}`);
  // A zero bonus is left out, so that what comes back out can be read back in.
  if (terrain.rangeBonus !== undefined && terrain.rangeBonus !== 0) {
    const up = terrain.rangeBonus > 0;
    words.push(`${up ? RANGE_UP : RANGE_DOWN}${COST_SEPARATOR}${Math.abs(terrain.rangeBonus)}`);
  }

  // One word per key of `TerrainGives`: a bonus added there is written out here
  // without a line being touched.
  for (const key of GIVEN_KEYS) {
    const count = terrain.gives?.[key];
    // A zero is left out, like a zero range bonus, so that what comes back out
    // can be read back in.
    if (count !== undefined && count !== 0) {
      words.push(`${GIVES}${COST_SEPARATOR}${GIVEN_WORD[key]}${COST_SEPARATOR}${count}`);
    }
  }

  // Terrain that does none of those three is still terrain, and a placement
  // that says nothing would vanish on the way back.
  if (words.length === 0) words.push(`${COST}${COST_SEPARATOR}${terrain.moveCost}`);

  return words.join(WORD_SEPARATOR);
}
