import { describe, expect, it } from 'vitest';

import {
  BARE_MOVE_COST,
  UPPER,
  BLOCKS_ENEMIES,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  Board,
  MOVEMENT_BLOCKS,
  SIDES,
  type Side,
  type Terrain,
  type Unit,
  LOWER,
  barredSides,
  HOME_ZONE_MAX_DEPTH,
  KILLER,
  homeZone,
  movementMasks,
  opposing,
  coverMask,
  sightMask,
  unitMasks,
} from './board';
import { parsePosition } from './notation';
import { allSquares, squareFromName, squareName } from './square';
import { SquareSet } from './square-set';

const s = squareFromName;
const names = (set: { squares(): number[] }) => set.squares().map(squareName);

const unit = (id: string, side: Side, square: string): Unit => ({ id, side, square: s(square) });

/**
 * **The six terrains of the PRD, by their properties alone** — no terrain is
 * ever a name in the engine (ADR-05). Settled with the user on 2026-10-08.
 *
 * | | bars | stops arrows | shelters | gives |
 * |---|---|---|---|---|
 * | wood | nobody | **yes** | **yes** | — |
 * | mountain | nobody | **yes** | **yes** | **+1 of range** · *see below* |
 * | fortress | the enemy *(once taken)* | **yes** | **yes** | **no blow lands, none is struck** · *see below* |
 * | ravine | everybody | no | nobody stands there | — |
 * | marsh | nobody | no | no | costs 2 to leave |
 * | hill | nobody | no | no | +1 of range · *see below* |
 *
 * ⚠️ **Two cells of the `gives` column are shorter than the rule, since story
 * 4.9**, and the table is kept short on purpose rather than made wrong:
 *
 * - **+1 of range** reaches a **shooter or a caster** only, and the ground
 *   takes that piece's **neighbouring squares** away — so a pikeman on a hill
 *   holds nothing at all. A terrain that *takes* range away hampers everybody;
 * - **no blow lands, none is struck** holds as long as the piece **keeps quiet
 *   there**. Shooting or casting from it writes `exposed`, and then a shot or a
 *   spell reaches it and it is checked on its square. A blow from an adjoining
 *   square never gets in, exposed or not.
 *
 * The two other copies of this table — `Docs/PRD.md` §3.1 and
 * `Docs/architecture.md` — carry the same reserve.
 */
const WOOD: Terrain = { blocksMovement: BLOCKS_NOBODY, blocksSight: true, moveCost: 2 };
const MOUNTAIN: Terrain = { blocksMovement: BLOCKS_NOBODY, blocksSight: true, moveCost: BARE_MOVE_COST, rangeBonus: 1 };
const MARSH: Terrain = { blocksMovement: BLOCKS_NOBODY, blocksSight: false, moveCost: 2 };
const HILL: Terrain = { blocksMovement: BLOCKS_NOBODY, blocksSight: false, moveCost: BARE_MOVE_COST, rangeBonus: 1 };
/** **Not crossed, and arrows fly over it** — the whole point of the two properties being separate. */
const RAVINE: Terrain = { blocksMovement: BLOCKS_EVERYBODY, blocksSight: false, moveCost: BARE_MOVE_COST };
/**
 * **An empty fortress bars nobody**: it has to be enterable to be taken. Who it
 * belongs to is read off its occupant, by `boardInForce` — never written here.
 */
const FORTRESS: Terrain = { blocksMovement: BLOCKS_NOBODY, blocksSight: true, moveCost: BARE_MOVE_COST, protects: true };
/** A fortress already taken, as the board in force writes it. */
const TAKEN = (owner: Side): Terrain => ({ ...FORTRESS, blocksMovement: BLOCKS_ENEMIES, owner });
/** Walled ground: what the Force Wall lays, and no terrain of the board (3.9). */
const WALLED: Terrain = { blocksMovement: BLOCKS_EVERYBODY, blocksSight: true, moveCost: BARE_MOVE_COST };

describe('sides', () => {
  it('has two, facing each other', () => {
    expect(SIDES).toEqual([LOWER, UPPER]);
    expect(opposing(LOWER)).toBe(UPPER);
    expect(opposing(UPPER)).toBe(LOWER);
    for (const side of SIDES) expect(opposing(opposing(side))).toBe(side);
  });

  it('each deploys on the ranks at its own end — two in the PRD, sixteen squares, and the two never touch', () => {
    expect(names(homeZone(LOWER, 2))).toEqual([
      'a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1',
      'a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2',
    ]);
    expect(names(homeZone(UPPER, 2))).toEqual([
      'a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7',
      'a8', 'b8', 'c8', 'd8', 'e8', 'f8', 'g8', 'h8',
    ]);
    expect(homeZone(LOWER, 2).intersect(homeZone(UPPER, 2)).isEmpty()).toBe(true);
    expect(homeZone(LOWER, 2).has(s('d3'))).toBe(false); // the middle belongs to nobody
  });

  it('goes as deep as it is told — a setting, not a constant', () => {
    expect(names(homeZone(LOWER, 1))).toEqual(['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1']);
    expect(names(homeZone(UPPER, 1))).toEqual(['a8', 'b8', 'c8', 'd8', 'e8', 'f8', 'g8', 'h8']);
    expect(homeZone(LOWER, 3).has(s('d3'))).toBe(true);
    expect(homeZone(LOWER, 3).has(s('d4'))).toBe(false);
    expect(homeZone(UPPER, 3).has(s('d6'))).toBe(true);
    expect(homeZone(UPPER, 3).has(s('d5'))).toBe(false);
    // Half the board each, and still not one square in common: the deepest the rules allow.
    expect(HOME_ZONE_MAX_DEPTH).toBe(4);
    expect(homeZone(LOWER, 4).size()).toBe(32);
    expect(homeZone(LOWER, 4).intersect(homeZone(UPPER, 4)).isEmpty()).toBe(true);
  });
});

describe('the names of things are constants, not loose strings', () => {
  it('lists every way terrain can stop someone', () => {
    expect(MOVEMENT_BLOCKS).toEqual([BLOCKS_NOBODY, BLOCKS_EVERYBODY, BLOCKS_ENEMIES]);
  });

  it('holds the exact strings the rest of the engine will be written against', () => {
    // Pinned as literals: comparing them to the constants would compare the
    // code to itself. Renaming one of these values is a decision, not a slip.
    expect([LOWER, UPPER]).toEqual(['lower', 'upper']);
    expect([BLOCKS_NOBODY, BLOCKS_EVERYBODY, BLOCKS_ENEMIES]).toEqual(['nobody', 'everybody', 'enemies']);
  });

  it('freezes both lists — barredSides hands SIDES itself back', () => {
    expect(Object.isFrozen(SIDES)).toBe(true);
    expect(Object.isFrozen(MOVEMENT_BLOCKS)).toBe(true);
    expect(() => (SIDES as unknown as Side[]).push(LOWER)).toThrow(TypeError);
    expect(SIDES).toHaveLength(2);
  });
});

describe('the three masks, each derived on its own', () => {
  // The board builds them all at once; here each one is asked directly, so a
  // fault in one cannot hide behind another.

  describe('unitMasks', () => {
    it('splits the units between the two sides', () => {
      const { occupied, bySide } = unitMasks([
        unit('a', LOWER, 'd4'),
        unit('b', UPPER, 'e5'),
        unit('c', LOWER, 'h8'),
      ]);

      expect(names(occupied)).toEqual(['d4', 'e5', 'h8']);
      expect(names(bySide[LOWER])).toEqual(['d4', 'h8']);
      expect(names(bySide[UPPER])).toEqual(['e5']);
    });

    it('gives empty masks for no units at all', () => {
      const { occupied, bySide } = unitMasks([]);
      expect(occupied.isEmpty()).toBe(true);
      for (const side of SIDES) expect(bySide[side].isEmpty()).toBe(true);
    });
  });

  describe('barredSides — the one place that reads blocksMovement', () => {
    it('stops nobody', () => {
      expect(barredSides(MARSH)).toEqual([]);
    });

    it('stops both sides', () => {
      expect(barredSides(WALLED)).toEqual([LOWER, UPPER]);
    });

    it('stops only the side facing the owner', () => {
      expect(barredSides(TAKEN(LOWER))).toEqual([UPPER]);
      expect(barredSides(TAKEN(UPPER))).toEqual([LOWER]);
    });

    it('answers for every way terrain can block, and never invents a camp', () => {
      for (const blocksMovement of MOVEMENT_BLOCKS) {
        const terrain: Terrain =
          blocksMovement === BLOCKS_ENEMIES
            ? { blocksMovement, blocksSight: false, moveCost: BARE_MOVE_COST, owner: LOWER }
            : { blocksMovement, blocksSight: false, moveCost: BARE_MOVE_COST };

        const barred = barredSides(terrain);
        expect(barred.length, blocksMovement).toBe(
          blocksMovement === BLOCKS_NOBODY ? 0 : blocksMovement === BLOCKS_EVERYBODY ? 2 : 1,
        );
        for (const side of barred) expect(SIDES, blocksMovement).toContain(side);
      }
    });
  });

  describe('movementMasks', () => {
    it('keeps what is already occupied, for both sides', () => {
      const occupied = SquareSet.of(s('d4'));
      const barred = movementMasks(occupied, []);
      for (const side of SIDES) expect(names(barred[side])).toEqual(['d4']);
    });

    it('gives the two sides different masks as soon as a fortress is there', () => {
      const barred = movementMasks(SquareSet.empty(), [[s('f4'), TAKEN(LOWER)]]);
      expect(names(barred[LOWER])).toEqual([]);
      expect(names(barred[UPPER])).toEqual(['f4']);
    });

    it('adds ground that stops everyone to both', () => {
      const barred = movementMasks(SquareSet.empty(), [[s('e4'), WALLED]]);
      for (const side of SIDES) expect(names(barred[side])).toEqual(['e4']);
    });
  });

  describe('sightMask', () => {
    it('starts from the units — they stop rays too', () => {
      expect(names(sightMask(SquareSet.of(s('d4')), []))).toEqual(['d4']);
    });

    it('adds what blocks sight and nothing else', () => {
      const stopped = sightMask(SquareSet.empty(), [
        [s('c5'), WOOD],
        [s('e4'), WALLED],
        [s('f4'), RAVINE],
        [s('c3'), MARSH],
      ]);
      // A ravine and a marsh stop no arrow; walled ground and a wood do.
      expect(names(stopped)).toEqual(['e4', 'c5']); // board order: e4 is 28, c5 is 34
    });
  });

  describe('coverMask — the ground that hides its occupant', () => {
    it('is what blocks sight, and nothing else', () => {
      const ground = coverMask([
        [s('c5'), WOOD],
        [s('e4'), WALLED],
        [s('f4'), RAVINE],
        [s('c3'), MARSH],
      ]);
      expect(names(ground)).toEqual(['e4', 'c5']);
    });

    it('leaves the units out — a body stops a ray but hides nobody', () => {
      // This is the whole difference with sightMask: a shooter must be able to
      // hit the body standing in its line, or it would never kill anything.
      const board = Board.empty().withUnit(unit('body', LOWER, 'd4'));
      expect(names(board.blocksSight())).toEqual(['d4']);
      expect(board.cover().isEmpty()).toBe(true);
    });

    it('is what the board hands back', () => {
      const board = Board.empty().withTerrain(s('c5'), WOOD).withTerrain(s('c3'), MARSH);
      expect(names(board.cover())).toEqual(['c5']); // the marsh hides nobody
    });
  });
});

describe('swapping two units', () => {
  it('trades their squares and nothing else', () => {
    const board = Board.empty().withUnit(unit('king', UPPER, 'h5')).withUnit({ ...unit('guard', UPPER, 'h6'), speed: 1 });
    const swapped = board.swapUnits(s('h5'), s('h6'));

    expect(swapped.unitAt(s('h6'))).toEqual({ id: 'king', side: UPPER, square: s('h6') });
    expect(swapped.unitAt(s('h5'))).toEqual({ id: 'guard', side: UPPER, square: s('h5'), speed: 1 });
    expect(swapped.units()).toHaveLength(2);
    expect(board.unitAt(s('h5'))?.id).toBe('king'); // the board handed in has not moved
  });

  it('needs a unit on both squares', () => {
    const board = Board.empty().withUnit(unit('king', UPPER, 'h5'));

    expect(() => board.swapUnits(s('h5'), s('h6'))).toThrow('no unit on h6: two units are needed to swap');
    expect(() => board.swapUnits(s('g5'), s('h5'))).toThrow('no unit on g5: two units are needed to swap');
  });
});

describe('an empty board', () => {
  const board = Board.empty();

  it('holds nothing', () => {
    expect(board.units()).toEqual([]);
    expect(board.occupied().isEmpty()).toBe(true);
    expect(board.blocksSight().isEmpty()).toBe(true);
    for (const side of SIDES) {
      expect(board.blocksMovement(side).isEmpty()).toBe(true);
      expect(board.unitsOf(side).isEmpty()).toBe(true);
    }
  });

  it('costs exactly one point per square, everywhere', () => {
    // The literal 1, not BARE_MOVE_COST: moveCost() returns that very symbol,
    // so comparing the two would only prove the code equals itself.
    expect(BARE_MOVE_COST).toBe(1);
    expect(board.moveCost(squareFromName('d4'))).toBe(1);

    for (const square of allSquares()) {
      expect(board.moveCost(square)).toBe(1);
      expect(board.unitAt(square)).toBeUndefined();
      expect(board.terrainAt(square)).toBeUndefined();
    }
  });
});

/**
 * **The six terrains of the PRD, each played on a real board** (3.9).
 *
 * Not deduced from the table above: the table says what we decided, these say
 * what the board does.
 */
describe('the six terrains, one by one', () => {
  const on = (terrain: Terrain) => Board.empty().withTerrain(s('d4'), terrain);

  it('a wood: nobody is barred, arrows stop, whoever stands there is sheltered', () => {
    const board = on(WOOD);
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('d4'))).toBe(false);
    expect(board.blocksSight().has(s('d4'))).toBe(true);
    expect(board.cover().has(s('d4'))).toBe(true);
    expect(board.moveCost(s('d4'))).toBe(2);
  });

  it('a mountain: a wood, and one square more of range', () => {
    const board = on(MOUNTAIN);
    expect(board.blocksSight().has(s('d4'))).toBe(true);
    expect(board.cover().has(s('d4'))).toBe(true);
    expect(board.terrainAt(s('d4'))?.rangeBonus).toBe(1);
    // And it costs no more to leave than bare ground — that is the wood's part.
    expect(board.moveCost(s('d4'))).toBe(BARE_MOVE_COST);
  });

  it('a hill: the range of a mountain, and none of its shelter', () => {
    const board = on(HILL);
    expect(board.terrainAt(s('d4'))?.rangeBonus).toBe(1);
    expect(board.blocksSight().has(s('d4'))).toBe(false);
    expect(board.cover().has(s('d4'))).toBe(false);
  });

  it('a ravine: nobody crosses it, and arrows fly over', () => {
    const board = on(RAVINE);
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('d4'))).toBe(true);
    expect(board.blocksSight().has(s('d4'))).toBe(false);
    expect(board.cover().has(s('d4'))).toBe(false);
  });

  it('a marsh: it costs two to LEAVE, and nothing else', () => {
    const board = on(MARSH);
    expect(board.moveCost(s('d4'))).toBe(2);
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('d4'))).toBe(false);
    expect(board.blocksSight().has(s('d4'))).toBe(false);
    expect(board.cover().has(s('d4'))).toBe(false);
  });

  it('a fortress, empty: open to both camps, and already a shelter', () => {
    const board = on(FORTRESS);
    // It has to be enterable to be taken (settled 2026-10-08).
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('d4'))).toBe(false);
    expect(board.blocksSight().has(s('d4'))).toBe(true);
    expect(board.cover().has(s('d4'))).toBe(true);
    expect(board.terrainAt(s('d4'))?.protects).toBe(true);
  });

  it('a fortress, taken: closed on the other camp, open to its own', () => {
    const mine = on(TAKEN(LOWER));
    expect(mine.blocksMovement(LOWER).has(s('d4'))).toBe(false);
    expect(mine.blocksMovement(UPPER).has(s('d4'))).toBe(true);
    expect(mine.terrainAt(s('d4'))?.protects).toBe(true);
  });

  it('the mountain and the hill differ by one property, and that is the point', () => {
    /**
     * The story asked whether the two were the same thing. They are not, and
     * **it is the board that says so**: this test used to compare the two
     * constants to each other and never call the engine at all — it would have
     * passed with an engine that did nothing (minor, second review of 3.9).
     */
    const mountain = on(MOUNTAIN);
    const hill = on(HILL);

    // The same gift: one square more of range — for a shooter or a caster, and
    // against that piece's neighbouring squares (4.9). It is the same **data**
    // either way, which is all this assertion reads.
    expect(mountain.terrainAt(s('d4'))?.rangeBonus).toBe(hill.terrainAt(s('d4'))?.rangeBonus);
    // One difference, and only one: the mountain shelters, the hill does not.
    expect(mountain.cover().has(s('d4'))).toBe(true);
    expect(hill.cover().has(s('d4'))).toBe(false);
    expect(mountain.blocksSight().has(s('d4'))).toBe(true);
    expect(hill.blocksSight().has(s('d4'))).toBe(false);
  });
});

describe('the three masks are three different questions', () => {
  // One of each, side by side, so the three answers can be compared directly.
  const board = Board.empty()
    .withUnit(unit('pikeman', LOWER, 'd4'))
    .withTerrain(s('e4'), WALLED)
    .withTerrain(s('f4'), TAKEN(LOWER))
    .withTerrain(s('g4'), RAVINE);

  it('gives three different grids', () => {
    expect(names(board.occupied())).toEqual(['d4']);
    expect(names(board.blocksMovement(LOWER))).toEqual(['d4', 'e4', 'g4']);
    expect(names(board.blocksMovement(UPPER))).toEqual(['d4', 'e4', 'f4', 'g4']);
    // `g4` bars everybody and stops no arrow: that is the ravine, and it is why
    // the two properties are separate (3.9).
    expect(names(board.blocksSight())).toEqual(['d4', 'e4', 'f4']);
  });

  it('never mistakes terrain for a unit', () => {
    expect(board.unitAt(s('e4'))).toBeUndefined();
    expect(board.unitAt(s('f4'))).toBeUndefined();
    expect(board.occupied().has(s('e4'))).toBe(false);
    expect(board.terrainAt(s('e4'))).toBe(WALLED);
  });

  describe('the fortress', () => {
    it('lets its owner through and stops the enemy', () => {
      expect(board.blocksMovement(LOWER).has(s('f4'))).toBe(false);
      expect(board.blocksMovement(UPPER).has(s('f4'))).toBe(true);
    });

    it('stops arrows and shelters whoever holds it', () => {
      // It was written as a grating until 3.9, and the PRD said the opposite:
      // "a mountain: whoever stands on it is not reachable at range; a fortress
      // too" (PRD 3.1).
      expect(board.blocksSight().has(s('f4'))).toBe(true);
      expect(board.cover().has(s('f4'))).toBe(true);
    });

    it('is the ravine that lets shots through, not the fortress', () => {
      expect(board.blocksSight().has(s('g4'))).toBe(false);
      expect(board.cover().has(s('g4'))).toBe(false);
      // And nobody walks into it, from either camp.
      for (const side of SIDES) expect(board.blocksMovement(side).has(s('g4'))).toBe(true);
    });

    it('changes sides with its owner', () => {
      const theirs = Board.empty().withTerrain(s('f4'), TAKEN(UPPER));
      expect(theirs.blocksMovement(LOWER).has(s('f4'))).toBe(true);
      expect(theirs.blocksMovement(UPPER).has(s('f4'))).toBe(false);
    });

    it('cannot even be written without an owner — the type refuses it', () => {
      // @ts-expect-error terrain that stops enemies must say whose enemies.
      // `tsc` fails if this line ever stops being an error, which is what makes
      // this a real check and not a comment.
      const orphan: Terrain = { blocksMovement: BLOCKS_ENEMIES, blocksSight: false, moveCost: BARE_MOVE_COST };
      expect(orphan.blocksMovement).toBe(BLOCKS_ENEMIES);
    });
  });

  describe('ground that stops everyone', () => {
    it('stops both sides and stops shots', () => {
      for (const side of SIDES) expect(board.blocksMovement(side).has(s('e4'))).toBe(true);
      expect(board.blocksSight().has(s('e4'))).toBe(true);
    });
  });

  describe('a unit', () => {
    it('is in all three, whichever side asks', () => {
      expect(board.occupied().has(s('d4'))).toBe(true);
      for (const side of SIDES) expect(board.blocksMovement(side).has(s('d4'))).toBe(true);
      expect(board.blocksSight().has(s('d4'))).toBe(true);
    });
  });

  describe('terrain that stops nobody', () => {
    it('can still stop shots — a wood', () => {
      const wood = Board.empty().withTerrain(s('c3'), WOOD);
      expect(wood.blocksSight().has(s('c3'))).toBe(true);
      for (const side of SIDES) expect(wood.blocksMovement(side).has(s('c3'))).toBe(false);
    });

    it('can be plain slow ground — a marsh', () => {
      const marsh = Board.empty().withTerrain(s('c3'), MARSH);
      expect(marsh.blocksSight().isEmpty()).toBe(true);
      for (const side of SIDES) expect(marsh.blocksMovement(side).isEmpty()).toBe(true);
      expect(marsh.moveCost(s('c3'))).toBe(2);
    });
  });
});

describe('units', () => {
  it('answers where each side stands', () => {
    const board = Board.empty()
      .withUnit(unit('a', LOWER, 'd4'))
      .withUnit(unit('b', LOWER, 'e5'))
      .withUnit(unit('c', UPPER, 'h8'));

    expect(names(board.unitsOf(LOWER))).toEqual(['d4', 'e5']);
    expect(names(board.unitsOf(UPPER))).toEqual(['h8']);
    expect(board.unitsOf(LOWER).union(board.unitsOf(UPPER)).equals(board.occupied())).toBe(true);
  });

  it('lists them in board order', () => {
    const board = Board.empty()
      .withUnit(unit('far', LOWER, 'h8'))
      .withUnit(unit('near', UPPER, 'a1'));
    expect(board.units().map((u) => u.id)).toEqual(['near', 'far']);
  });

  it('refuses to stack two units on one square', () => {
    const board = Board.empty().withUnit(unit('first', LOWER, 'd4'));
    expect(() => board.withUnit(unit('second', UPPER, 'd4'))).toThrow(/d4.*first/);
  });

  it('stands on terrain rather than replacing it', () => {
    const board = Board.empty().withTerrain(s('c3'), MARSH).withUnit(unit('wader', LOWER, 'c3'));
    expect(board.unitAt(s('c3'))?.id).toBe('wader');
    expect(board.terrainAt(s('c3'))).toBe(MARSH);
    expect(board.moveCost(s('c3'))).toBe(2);
  });
});

describe('one square, one terrain', () => {
  it('replaces what was there — new ground replaces the old over the marsh', () => {
    const board = Board.empty().withTerrain(s('c3'), MARSH).withTerrain(s('c3'), WALLED);

    expect(board.terrainAt(s('c3'))).toBe(WALLED);
    expect(board.moveCost(s('c3'))).toBe(1); // the marsh and its 2 points are gone
    expect(board.blocksSight().has(s('c3'))).toBe(true);
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('c3'))).toBe(true);
  });

  it('replaces a fortress with the enemy one, and the masks swap sides', () => {
    const board = Board.empty().withTerrain(s('f4'), TAKEN(LOWER)).withTerrain(s('f4'), TAKEN(UPPER));

    expect(board.blocksMovement(LOWER).has(s('f4'))).toBe(true);
    expect(board.blocksMovement(UPPER).has(s('f4'))).toBe(false);
  });
});

describe('nobody stands where the ground bars them', () => {
  const walled = Board.empty().withTerrain(s('e4'), WALLED);

  it('refuses to put a unit inside ground that stops everyone', () => {
    for (const side of SIDES) {
      expect(() => walled.withUnit(unit('ghost', side, 'e4'))).toThrow(/e4 carries terrain that bars/);
    }
  });

  it('refuses to put a unit inside the enemy fortress, and lets the owner stand in its own', () => {
    const board = Board.empty().withTerrain(s('f4'), TAKEN(LOWER));

    expect(() => board.withUnit(unit('intruder', UPPER, 'f4'))).toThrow(/bars upper/);
    expect(board.withUnit(unit('holder', LOWER, 'f4')).unitAt(s('f4'))?.id).toBe('holder');
  });

  it('lets a unit stand on ground that bars nobody', () => {
    for (const ground of [MARSH, WOOD]) {
      const board = Board.empty().withTerrain(s('c3'), ground).withUnit(unit('walker', LOWER, 'c3'));
      expect(board.unitAt(s('c3'))?.id).toBe('walker');
    }
  });

  it('refuses to bury a standing unit under terrain that bars it', () => {
    const board = Board.empty().withUnit(unit('buried', LOWER, 'd4'));

    expect(() => board.withTerrain(s('d4'), WALLED)).toThrow(/holds unit buried/);
    expect(() => board.withTerrain(s('d4'), TAKEN(UPPER))).toThrow(/bars lower/);
  });

  it('lays harmless ground under a standing unit, and its own fortress too', () => {
    const board = Board.empty().withUnit(unit('wader', LOWER, 'd4'));

    expect(board.withTerrain(s('d4'), MARSH).moveCost(s('d4'))).toBe(2);
    expect(board.withTerrain(s('d4'), TAKEN(LOWER)).unitAt(s('d4'))?.id).toBe('wader');
  });

  it('stops a move onto a square the ground bars', () => {
    const board = walled.withUnit(unit('runner', LOWER, 'd4'));
    expect(() => board.moveUnit(s('d4'), s('e4'))).toThrow(/e4 carries terrain that bars/);
  });
});

describe('an id names one unit and one only', () => {
  it('refuses a second unit carrying an id already on the board', () => {
    const board = Board.empty().withUnit(unit('archer', LOWER, 'd4'));
    expect(() => board.withUnit(unit('archer', UPPER, 'e5'))).toThrow(/archer already stands on d4/);
  });

  it('finds a unit by its id, wherever it stands', () => {
    const board = Board.empty().withUnit(unit('archer', LOWER, 'd4')).withUnit(unit('scout', UPPER, 'h8'));

    expect(board.unitOf('archer')?.square).toBe(s('d4'));
    expect(board.unitOf('scout')?.square).toBe(s('h8'));
    expect(board.unitOf('nobody')).toBeUndefined();
  });

  it('lets the id be reused once its unit is gone', () => {
    const board = Board.empty().withUnit(unit('archer', LOWER, 'd4')).withoutUnit(s('d4'));
    expect(board.withUnit(unit('archer', UPPER, 'e5')).unitOf('archer')?.square).toBe(s('e5'));
  });

  it('lets a unit move without clashing with itself', () => {
    const board = Board.empty().withUnit(unit('archer', LOWER, 'd4'));
    expect(board.moveUnit(s('d4'), s('e5')).unitOf('archer')?.square).toBe(s('e5'));
  });
});

describe('moving', () => {
  const board = Board.empty().withTerrain(s('c3'), MARSH).withUnit(unit('runner', LOWER, 'd4'));

  it('frees the square it left and takes the one it reached', () => {
    const moved = board.moveUnit(s('d4'), s('e5'));
    expect(moved.unitAt(s('d4'))).toBeUndefined();
    expect(moved.unitAt(s('e5'))?.id).toBe('runner');
    expect(names(moved.occupied())).toEqual(['e5']);
  });

  it('carries the unit, not the ground under it', () => {
    const moved = board.moveUnit(s('d4'), s('c3'));
    expect(moved.terrainAt(s('c3'))).toBe(MARSH);
    expect(moved.terrainAt(s('d4'))).toBeUndefined();
  });

  it('leaves the ground it was standing on behind', () => {
    // The unit starts *on* the marsh: the marsh must not follow it.
    const wader = Board.empty().withTerrain(s('c3'), MARSH).withUnit(unit('wader', LOWER, 'c3'));
    const moved = wader.moveUnit(s('c3'), s('d4'));
    expect(moved.terrainAt(s('c3'))).toBe(MARSH);
    expect(moved.terrainAt(s('d4'))).toBeUndefined();
    expect(moved.moveCost(s('d4'))).toBe(BARE_MOVE_COST);
  });

  it('changes nothing when a unit moves onto the square it already holds', () => {
    expect(board.moveUnit(s('d4'), s('d4'))).toBe(board);
  });

  it('refuses to move a unit that is not there', () => {
    expect(() => board.moveUnit(s('a1'), s('a2'))).toThrow(/a1/);
  });

  it('refuses to move onto an occupied square', () => {
    const crowded = board.withUnit(unit('other', UPPER, 'e5'));
    expect(() => crowded.moveUnit(s('d4'), s('e5'))).toThrow(/e5/);
  });
});

describe('removing', () => {
  it('takes a unit off and leaves the terrain', () => {
    const board = Board.empty().withTerrain(s('c3'), WALLED).withUnit(unit('doomed', LOWER, 'd4'));
    const after = board.withoutUnit(s('d4'));
    expect(after.occupied().isEmpty()).toBe(true);
    expect(after.terrainAt(s('c3'))).toBe(WALLED);
  });

  it('takes terrain off and leaves the unit', () => {
    const board = Board.empty().withTerrain(s('c3'), WOOD).withUnit(unit('stayer', LOWER, 'c3'));
    const after = board.withoutTerrain(s('c3'));
    expect(after.unitAt(s('c3'))?.id).toBe('stayer');
    expect(after.blocksSight().has(s('c3'))).toBe(true); // the unit still blocks
    expect(after.moveCost(s('c3'))).toBe(BARE_MOVE_COST);
  });

  it('hands back the same board when there is nothing to remove', () => {
    const board = Board.empty().withUnit(unit('alone', LOWER, 'd4'));
    expect(board.withoutUnit(s('a1'))).toBe(board);
    expect(board.withoutTerrain(s('a1'))).toBe(board);
  });
});

describe('immutability', () => {
  it('never changes the board an operation is given', () => {
    const board = Board.empty().withUnit(unit('first', LOWER, 'd4'));

    board.withUnit(unit('second', UPPER, 'h8'));
    board.withoutUnit(s('d4'));
    board.moveUnit(s('d4'), s('e5'));
    board.withTerrain(s('c3'), WALLED);
    board.withoutTerrain(s('c3'));

    expect(names(board.occupied())).toEqual(['d4']);
    expect(board.units()).toHaveLength(1);
    expect(board.terrainAt(s('c3'))).toBeUndefined();
    expect(board.blocksSight().has(s('c3'))).toBe(false);
  });

  it('hands back the same mask object every time — computed once, not per call', () => {
    const board = Board.empty().withUnit(unit('a', LOWER, 'd4')).withTerrain(s('e4'), WALLED);
    expect(board.occupied()).toBe(board.occupied());
    expect(board.blocksSight()).toBe(board.blocksSight());
    for (const side of SIDES) {
      expect(board.blocksMovement(side)).toBe(board.blocksMovement(side));
      expect(board.unitsOf(side)).toBe(board.unitsOf(side));
    }
  });
});

describe('the hero', () => {
  const king = (side: Side, square: string): Unit => ({ ...unit('king', side, square), hero: true });

  it('is found by camp, and only when one stands there', () => {
    const board = Board.empty().withUnit(king(LOWER, 'e1'));

    expect(board.heroOf(LOWER)?.id).toBe('king');
    expect(board.heroOf(UPPER)).toBeUndefined();
  });

  it('is one per camp — a second one is refused, with the first one named', () => {
    const board = Board.empty().withUnit(king(LOWER, 'e1'));

    expect(() => board.withUnit({ ...unit('duke', LOWER, 'd1'), hero: true })).toThrow(
      'lower already has a hero, king on e1: one hero per camp',
    );
    // The other camp is free to have its own.
    expect(() => board.withUnit({ ...unit('queen', UPPER, 'e8'), hero: true })).not.toThrow();
  });

  it('is an ordinary unit to everything else — it stands, it is a body, it moves', () => {
    const board = Board.empty().withUnit(king(LOWER, 'e1'));

    expect(board.occupied().has(s('e1'))).toBe(true);
    expect(board.moveUnit(s('e1'), s('e2')).heroOf(LOWER)?.square).toBe(s('e2'));
  });
});

describe('the masks always agree with what stands on the board', () => {
  it('bars every occupied square to both sides — what escapesOf leans on', () => {
    // `escapesOf` (check.ts) asks `blocksMovement(side)` alone and relies on it
    // already carrying the units. The day this stops being true, a hero would
    // be told he can flee onto a friend or onto an enemy. The test lives here,
    // next to the function that has to keep the promise.
    const board = Board.empty()
      .withUnit(unit('friend', LOWER, 'd4'))
      .withUnit(unit('foe', UPPER, 'e5'));

    for (const side of SIDES) {
      expect(board.blocksMovement(side).has(s('d4'))).toBe(true);
      expect(board.blocksMovement(side).has(s('e5'))).toBe(true);
    }
  });

  it('holds after any run of operations', () => {
    let board = Board.empty();
    const moves: Array<() => void> = [
      () => (board = board.withUnit(unit('u1', LOWER, 'a1'))),
      () => (board = board.withUnit(unit('u2', UPPER, 'h8'))),
      () => (board = board.withTerrain(s('d4'), WALLED)),
      () => (board = board.moveUnit(s('a1'), s('b2'))),
      () => (board = board.withUnit(unit('u3', LOWER, 'a1'))),
      () => (board = board.withTerrain(s('e5'), TAKEN(UPPER))),
      () => (board = board.withoutUnit(s('h8'))),
      () => (board = board.withoutTerrain(s('d4'))),
      () => (board = board.moveUnit(s('b2'), s('c3'))),
    ];

    for (const play of moves) {
      play();
      const standing = board.units().map((u) => u.square);
      expect(board.occupied().squares()).toEqual([...standing].sort((a, b) => a - b));
      for (const square of standing) {
        expect(board.blocksMovement(LOWER).has(square)).toBe(true);
        expect(board.blocksMovement(UPPER).has(square)).toBe(true);
        expect(board.blocksSight().has(square)).toBe(true);
      }
      expect(board.unitsOf(LOWER).union(board.unitsOf(UPPER)).equals(board.occupied())).toBe(true);
      expect(board.unitsOf(LOWER).intersect(board.unitsOf(UPPER)).isEmpty()).toBe(true);
    }
  });
});

describe('squares off the board', () => {
  it('are refused by every method that takes one', () => {
    const board = Board.empty().withUnit(unit('a', LOWER, 'd4'));
    for (const value of [-1, 64, 1.5]) {
      expect(() => board.unitAt(value)).toThrow(RangeError);
      expect(() => board.terrainAt(value)).toThrow(RangeError);
      expect(() => board.moveCost(value)).toThrow(RangeError);
      expect(() => board.withUnit({ id: 'x', side: LOWER, square: value })).toThrow(RangeError);
      expect(() => board.withoutUnit(value)).toThrow(RangeError);
      expect(() => board.withTerrain(value, WALLED)).toThrow(RangeError);
      expect(() => board.withoutTerrain(value)).toThrow(RangeError);
      expect(() => board.moveUnit(value, s('e5'))).toThrow(RangeError);
      expect(() => board.moveUnit(s('d4'), value)).toThrow(RangeError);
      // Both squares are checked before anything else, so an off-board
      // destination is named as such even when the departure square is empty.
      expect(() => board.moveUnit(s('a1'), value)).toThrow(RangeError);
    }
  });
});

describe('a case object on the board', () => {
  it('is laid, read back, and taken away — and a square that hides none is left alone', () => {
    const square = squareFromName('b2');
    const laid = Board.empty().withItem(square, { does: KILLER, side: LOWER });

    expect(laid.itemAt(square)).toEqual({ does: KILLER, side: LOWER });
    expect(laid.items()).toEqual([[square, { does: KILLER, side: LOWER }]]);
    expect(laid.withoutItem(square).itemAt(square)).toBeUndefined();

    // Taking an object off a square that hides none hands back the very same
    // board, as `withoutUnit` and `withoutTerrain` do.
    expect(laid.withoutItem(squareFromName('c3'))).toBe(laid);
  });

  it('lives beside a unit and terrain, and survives everything that moves them', () => {
    const square = squareFromName('b2');
    const unit: Unit = { id: 'guard', side: LOWER, square: squareFromName('c3') };
    const board = Board.empty()
      .withItem(square, { does: KILLER, side: UPPER })
      .withTerrain(squareFromName('d4'), { blocksMovement: BLOCKS_NOBODY, blocksSight: false, moveCost: BARE_MOVE_COST })
      .withUnit(unit);

    // Every way the board is remade carries the object along.
    expect(board.moveUnit(squareFromName('c3'), squareFromName('c4')).itemAt(square)?.side).toBe(UPPER);
    expect(board.withoutUnit(squareFromName('c3')).itemAt(square)?.side).toBe(UPPER);
    expect(board.withoutTerrain(squareFromName('d4')).itemAt(square)?.side).toBe(UPPER);
    expect(board.withFreed(squareFromName('e5'), LOWER).itemAt(square)?.side).toBe(UPPER);
  });
});

/**
 * **A name changes nothing about what a terrain DOES** (3.16) — the trap the
 * story named first.
 *
 * The engine decides what a terrain does on its **properties**, and the name is
 * there for one reason only: so that a card can say which terrain it means. If
 * a single rule here ever starts reading it, ADR-05 falls and we are back in
 * six months — so this test asks the board everything it knows about a square,
 * twice, with and without the word.
 */
describe('the name of a terrain, and what the board does with it', () => {
  const WOOD = 'd4:name-wood+blocks-sight+cost-2+range-up-1 c4:pikeman@lower/cross:1 a1:king@lower/hero h8:queen@upper/hero';
  const named = parsePosition(WOOD);
  const anonymous = parsePosition(WOOD.replace('name-wood+', ''));

  it('is nothing to the board: the same square answers the same, word or no word', () => {
    for (const side of SIDES) {
      expect(named.blocksMovement(side).squares()).toEqual(anonymous.blocksMovement(side).squares());
    }
    expect(named.blocksSight().squares()).toEqual(anonymous.blocksSight().squares());
    expect(named.cover().squares()).toEqual(anonymous.cover().squares());
    expect(named.sheltering().squares()).toEqual(anonymous.sheltering().squares());
    expect(named.occupied().squares()).toEqual(anonymous.occupied().squares());
    // What it costs to leave, and what it gives — to a shooter or a caster, a
    // terrain that lifts also taking its occupant's neighbours away (4.9). It
    // is the same **data** either way, which is all these two assertions read.
    const one = named.terrainAt(squareFromName('d4')) as { moveCost: number; rangeBonus?: number };
    const other = anonymous.terrainAt(squareFromName('d4')) as { moveCost: number; rangeBonus?: number };
    expect(one.moveCost).toBe(other.moveCost);
    expect(one.rangeBonus).toBe(other.rangeBonus);
  });

  it('is the ONE thing that differs between the two', () => {
    expect(named.terrainAt(squareFromName('d4'))?.name).toBe('wood');
    expect(anonymous.terrainAt(squareFromName('d4'))?.name).toBeUndefined();
  });
});
