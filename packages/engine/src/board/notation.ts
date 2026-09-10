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
 * never `barricade`. No card name enters the engine (ADR-05); a card called
 * Barricade will declare these very properties in JSON at Epic 3.
 *
 * And the word names **the camp that is barred**, not the owner. `blocks-upper`
 * reads without turning the sentence around.
 */
import {
  BARE_MOVE_COST,
  BLOCKS_ENEMIES,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  Board,
  LOWER,
  SIDES,
  type Side,
  type Terrain,
  type Unit,
  UPPER,
  opposing,
} from './board';
import { type Square, allSquares, squareFromName, squareName } from './square';

/** Terrain nobody walks into. */
const BLOCKS_ALL = 'blocks-all';
/** Terrain the lower camp cannot enter — a portcullis held by the upper camp. */
const BLOCKS_LOWER = 'blocks-lower';
/** Terrain the upper camp cannot enter — a portcullis held by the lower camp. */
const BLOCKS_UPPER = 'blocks-upper';
/** Terrain a ray does not cross. */
const BLOCKS_SIGHT = 'blocks-sight';
/** What a square costs to step onto, written `cost-2`. */
const COST = 'cost';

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

/**
 * What an id may be made of, so that it never swallows a separator. It starts
 * with a letter or a digit: `-` and `...` are not names.
 */
const UNIT_ID = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;

/** The whole vocabulary, spelled out once — it is what an error message offers. */
const VOCABULARY =
  [BLOCKS_ALL, BLOCKS_LOWER, BLOCKS_UPPER, BLOCKS_SIGHT, `${COST}${COST_SEPARATOR}<n>`].join(', ') +
  `, or an id and its camp, as in h5:hero${SIDE_SEPARATOR}${SIDES[0]}`;

/** The three things a placement can say about a square, each of them once. */
const MOVEMENT_TRAIT = 'who is stopped';
const SIGHT_TRAIT = BLOCKS_SIGHT;
const COST_TRAIT = 'the cost';

/**
 * The board a line of placements describes.
 *
 * **The ground exists before what stands on it**: all the terrain is laid
 * first, then the units, whatever order they were written in. Otherwise the
 * same position would be accepted or refused depending on how it was typed.
 *
 * The board's own invariants apply and their messages come straight through: a
 * unit inside a barricade is refused here exactly as it is refused there.
 */
export function parsePosition(text: string): Board {
  const ground = new Map<Square, Terrain>();
  const units: Unit[] = [];

  // Any run of whitespace separates two placements, line breaks included, so a
  // long position can be written over several lines in a test.
  for (const placement of text.split(/\s+/).filter((piece) => piece.length > 0)) {
    const [name, what, ...extra] = placement.split(SQUARE_SEPARATOR);

    if (name === undefined || what === undefined || what.length === 0 || extra.length > 0) {
      throw new SyntaxError(
        `malformed placement "${placement}": expected <square>${SQUARE_SEPARATOR}<id>${SIDE_SEPARATOR}<camp> or <square>${SQUARE_SEPARATOR}<terrain>`,
      );
    }

    const square = squareFromName(name);

    if (what.includes(SIDE_SEPARATOR)) {
      units.push(unitOn(square, what, placement));
    } else {
      if (ground.has(square)) {
        throw new SyntaxError(`square ${name} carries terrain twice: a position describes each square once`);
      }
      ground.set(square, terrainOf(what, placement));
    }
  }

  let board = Board.empty();
  for (const [square, terrain] of ground) board = board.withTerrain(square, terrain);
  for (const unit of units) board = board.withUnit(unit);
  return board;
}

/**
 * The line a board is written as: the terrain first, then the units, each in
 * square order. Two equal boards therefore give the very same line.
 */
export function renderPosition(board: Board): string {
  const placements: string[] = [];

  for (const square of allSquares()) {
    const terrain = board.terrainAt(square);
    if (terrain !== undefined) placements.push(`${squareName(square)}${SQUARE_SEPARATOR}${wordsOf(terrain)}`);
  }

  for (const unit of board.units()) {
    placements.push(`${squareName(unit.square)}${SQUARE_SEPARATOR}${unit.id}${SIDE_SEPARATOR}${unit.side}`);
  }

  return placements.join(PLACEMENT_SEPARATOR);
}

// ------------------------------------------------------------------- reading

function unitOn(square: Square, what: string, placement: string): Unit {
  const [id, camp, ...extra] = what.split(SIDE_SEPARATOR);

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

  return { id, side, square };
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
  let moveCost = BARE_MOVE_COST;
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

    if (word.startsWith(`${COST}${COST_SEPARATOR}`)) {
      sayOnce(COST_TRAIT);
      moveCost = costOf(word, placement);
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

  if (stopsEverybody) return { blocksMovement: BLOCKS_EVERYBODY, blocksSight, moveCost };
  if (barred !== undefined) {
    return { blocksMovement: BLOCKS_ENEMIES, owner: opposing(barred), blocksSight, moveCost };
  }
  return { blocksMovement: BLOCKS_NOBODY, blocksSight, moveCost };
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

  if (terrain.blocksMovement === BLOCKS_EVERYBODY) words.push(BLOCKS_ALL);
  else if (terrain.blocksMovement === BLOCKS_ENEMIES) words.push(BARRED_WORD[opposing(terrain.owner)]);

  if (terrain.blocksSight) words.push(BLOCKS_SIGHT);
  if (terrain.moveCost !== BARE_MOVE_COST) words.push(`${COST}${COST_SEPARATOR}${terrain.moveCost}`);

  // Terrain that does none of those three is still terrain, and a placement
  // that says nothing would vanish on the way back.
  if (words.length === 0) words.push(`${COST}${COST_SEPARATOR}${terrain.moveCost}`);

  return words.join(WORD_SEPARATOR);
}
