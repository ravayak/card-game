import { describe, expect, it } from 'vitest';

import { BARE_MOVE_COST, BLOCKS_ENEMIES, BLOCKS_EVERYBODY, BLOCKS_NOBODY, Board, LOWER, SIDES, UPPER } from './board';
import { CROSS, NOTHING, RAY } from './coverage';
import { parseCoverage, parsePosition, renderPosition } from './notation';
import { allSquares, squareFromName, squareName } from './square';

const s = squareFromName;

/**
 * Everything below is pinned on **literal text**, written out in the test.
 *
 * A round trip alone would prove nothing: if `renderPosition` wrote the ranks
 * upside down and `parsePosition` read them upside down, the round trip would
 * be perfect and the notation would mean nothing — the code compared to
 * itself. The round trips at the end of this file come on top, never instead.
 */

describe('reading a unit', () => {
  it('puts it on the square the text names, and nowhere else', () => {
    const board = parsePosition('h5:hero@upper');

    expect(board.unitAt(s('h5'))).toEqual({ id: 'hero', side: UPPER, square: s('h5') });
    expect(board.units()).toHaveLength(1);
    expect(board.occupied().squares().map(squareName)).toEqual(['h5']);
  });

  it('reads the camp from the text, not from the order', () => {
    const board = parsePosition('a1:first@upper h8:second@lower');

    expect(board.unitAt(s('a1'))?.side).toBe(UPPER);
    expect(board.unitAt(s('h8'))?.side).toBe(LOWER);
  });

  it('keeps the id, which is what recognises a unit from one turn to the next', () => {
    expect(parsePosition('d4:pike-2.a@lower').unitOf('pike-2.a')?.square).toBe(s('d4'));
  });

  it('reads a whole army', () => {
    const board = parsePosition('h5:hero@upper f5:melee@lower h1:archer@lower');

    expect(board.units().map((unit) => unit.id)).toEqual(['archer', 'melee', 'hero']); // board order
    expect(board.unitsOf(LOWER).squares().map(squareName)).toEqual(['h1', 'f5']);
    expect(board.unitsOf(UPPER).squares().map(squareName)).toEqual(['h5']);
  });
});

describe('reading terrain — one word at a time', () => {
  it('blocks-all stops both camps', () => {
    const board = parsePosition('e4:blocks-all');

    expect(board.terrainAt(s('e4'))?.blocksMovement).toBe(BLOCKS_EVERYBODY);
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('e4'))).toBe(true);
    expect(board.blocksSight().has(s('e4'))).toBe(false); // it says nothing about rays
    expect(board.occupied().isEmpty()).toBe(true); // terrain is not a unit
  });

  it('blocks-upper stops the upper camp only, and is held by the lower one', () => {
    const board = parsePosition('f4:blocks-upper');
    const terrain = board.terrainAt(s('f4'));

    expect(terrain?.blocksMovement).toBe(BLOCKS_ENEMIES);
    expect(terrain).toMatchObject({ owner: LOWER });
    expect(board.blocksMovement(UPPER).has(s('f4'))).toBe(true);
    expect(board.blocksMovement(LOWER).has(s('f4'))).toBe(false);
  });

  it('blocks-lower stops the lower camp only, and is held by the upper one', () => {
    const board = parsePosition('f4:blocks-lower');

    expect(board.terrainAt(s('f4'))).toMatchObject({ owner: UPPER });
    expect(board.blocksMovement(LOWER).has(s('f4'))).toBe(true);
    expect(board.blocksMovement(UPPER).has(s('f4'))).toBe(false);
  });

  it('blocks-sight stops a ray without stopping anybody walking', () => {
    const board = parsePosition('c5:blocks-sight');

    expect(board.blocksSight().has(s('c5'))).toBe(true);
    for (const side of SIDES) expect(board.blocksMovement(side).isEmpty()).toBe(true);
    expect(board.terrainAt(s('c5'))?.blocksMovement).toBe(BLOCKS_NOBODY);
  });

  it('cost-2 makes the square cost two points', () => {
    const board = parsePosition('c3:cost-2');

    expect(board.moveCost(s('c3'))).toBe(2);
    expect(board.moveCost(s('d4'))).toBe(1); // and the bare squares still cost one
  });

  it('cost-0 and a large cost are both read as written', () => {
    expect(parsePosition('c3:cost-0').moveCost(s('c3'))).toBe(0);
    expect(parsePosition('c3:cost-12').moveCost(s('c3'))).toBe(12);
  });
});

describe('reading terrain — words together', () => {
  it('sets both when two words are joined', () => {
    const board = parsePosition('e4:blocks-all+blocks-sight');

    expect(board.blocksSight().has(s('e4'))).toBe(true);
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('e4'))).toBe(true);
  });

  it('takes the words in any order', () => {
    expect(renderPosition(parsePosition('c5:cost-2+blocks-sight'))).toBe(
      renderPosition(parsePosition('c5:blocks-sight+cost-2')),
    );
  });

  it('reads a fortress, and writes it out word for word', () => {
    const board = parsePosition('c4:blocks-sight+protects');

    expect(board.terrainAt(s('c4'))?.protects).toBe(true);
    expect(board.cover().has(s('c4'))).toBe(true);
    // Empty, it bars nobody: it has to be enterable to be taken (3.9).
    for (const side of SIDES) expect(board.blocksMovement(side).has(s('c4'))).toBe(false);
    // And it comes back out as it went in — the pinned literal, not a round trip.
    expect(renderPosition(board)).toBe('c4:blocks-sight+protects');
    expect(renderPosition(parsePosition('b2:protects+cost-2'))).toBe('b2:protects+cost-2');
  });

  it('reads a fortress that also costs', () => {
    const board = parsePosition('f4:blocks-upper+cost-3');

    expect(board.blocksMovement(UPPER).has(s('f4'))).toBe(true);
    expect(board.moveCost(s('f4'))).toBe(3);
  });
});

describe('the ground exists before what stands on it', () => {
  it('reads a unit standing on terrain, both answering on the same square', () => {
    const board = parsePosition('c3:cost-2 c3:wader@lower');

    expect(board.unitAt(s('c3'))?.id).toBe('wader');
    expect(board.moveCost(s('c3'))).toBe(2);
  });

  it('gives the same board whichever order the two were written in', () => {
    expect(renderPosition(parsePosition('c3:wader@lower c3:cost-2'))).toBe(
      renderPosition(parsePosition('c3:cost-2 c3:wader@lower')),
    );
  });

  it('lays every terrain before any unit, however they are interleaved', () => {
    // The blocking ground is written last; the unit on e5 must still be refused,
    // and the marsh must still be under the unit on c3.
    const board = parsePosition('c3:wader@lower e4:blocks-all c3:cost-2');
    expect(board.moveCost(s('c3'))).toBe(2);

    expect(() => parsePosition('e4:ghost@lower e4:blocks-all')).toThrow(/e4 carries terrain that bars lower/);
  });
});

describe('writing a board back out', () => {
  it('writes the exact line, terrain first, then units, each in square order', () => {
    const board = parsePosition('h5:hero@upper f5:melee@lower h1:archer@lower e4:blocks-all c5:cost-2');

    expect(renderPosition(board)).toBe('e4:blocks-all c5:cost-2 h1:archer@lower f5:melee@lower h5:hero@upper');
  });

  it('writes what a board built by hand holds', () => {
    const board = Board.empty()
      .withTerrain(s('f4'), { blocksMovement: BLOCKS_ENEMIES, blocksSight: false, moveCost: 3, owner: LOWER })
      .withUnit({ id: 'pikeman', side: LOWER, square: s('d4') });

    expect(renderPosition(board)).toBe('f4:blocks-upper+cost-3 d4:pikeman@lower');
  });

  it('leaves out what a bare square already gives', () => {
    // moveCost 1 is the default, so it is not written…
    expect(renderPosition(parsePosition('e4:blocks-all+cost-1'))).toBe('e4:blocks-all');
    // …unless there would be nothing left to write at all.
    expect(renderPosition(parsePosition('e4:cost-1'))).toBe('e4:cost-1');
  });

  it('writes an empty board as an empty line, and reads it back', () => {
    expect(renderPosition(Board.empty())).toBe('');
    expect(parsePosition('').units()).toEqual([]);
    expect(parsePosition('   ').occupied().isEmpty()).toBe(true);
  });

  it('ignores the spacing it is given', () => {
    expect(renderPosition(parsePosition('  h5:hero@upper    f5:melee@lower  '))).toBe(
      'f5:melee@lower h5:hero@upper',
    );
  });

  it('takes a line break or a tab as a separator, so a long position fits on several lines', () => {
    const written = `
      h5:hero@upper
      f5:melee@lower\th1:archer@lower
    `;

    expect(renderPosition(parsePosition(written))).toBe('h1:archer@lower f5:melee@lower h5:hero@upper');
  });
});

describe('the round trip — on top of the pinned text, never instead of it', () => {
  const POSITIONS = [
    '',
    'h5:hero@upper f5:melee@lower h1:archer@lower',
    'e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2 c3:cost-2 g7:blocks-lower',
    // A fortress (3.9): it says `protects` and NEVER a camp — who it belongs to
    // is read off its occupant, not written down.
    'c4:blocks-sight+protects b2:protects+cost-2',
    'a1:one@lower h8:two@upper d4:cost-9 d4:walker@upper',
  ];

  // Not `render(parse(t)) === t`: `t` may be written any way round. What holds
  // is that going through the board once settles the text — it is canonical
  // from then on. The literal lines are pinned above, in "writing a board out".
  it('text → board → text is settled after one pass', () => {
    for (const text of POSITIONS) {
      expect(renderPosition(parsePosition(text)), text).toBe(renderPosition(parsePosition(renderPosition(parsePosition(text)))));
    }
  });

  it('board → text → the same board, square by square', () => {
    for (const text of POSITIONS) {
      const board = parsePosition(text);
      const again = parsePosition(renderPosition(board));

      for (const square of allSquares()) {
        expect(again.unitAt(square), `${text} @ ${squareName(square)}`).toEqual(board.unitAt(square));
        expect(again.terrainAt(square), `${text} @ ${squareName(square)}`).toEqual(board.terrainAt(square));
        expect(again.moveCost(square)).toBe(board.moveCost(square));
      }
      expect(again.blocksSight().equals(board.blocksSight())).toBe(true);
      for (const side of SIDES) {
        expect(again.blocksMovement(side).equals(board.blocksMovement(side))).toBe(true);
        expect(again.unitsOf(side).equals(board.unitsOf(side))).toBe(true);
      }
    }
  });

  it('survives a terrain that does nothing at all', () => {
    const doNothing = Board.empty().withTerrain(s('c3'), {
      blocksMovement: BLOCKS_NOBODY,
      blocksSight: false,
      moveCost: BARE_MOVE_COST,
    });

    expect(parsePosition(renderPosition(doNothing)).terrainAt(s('c3'))).toEqual(doNothing.terrainAt(s('c3')));
  });
});

describe('what it refuses', () => {
  it('refuses a square that is not one', () => {
    expect(() => parsePosition('z9:hero@upper')).toThrow(/not a square name/);
    expect(() => parsePosition('e4:blocks-all zz:cost-2')).toThrow(/not a square name/);
  });

  it('refuses a placement with no square or no content', () => {
    expect(() => parsePosition('hero@upper')).toThrow(/malformed placement "hero@upper"/);
    expect(() => parsePosition('h5:')).toThrow(/malformed placement "h5:"/);
    // A placement is cut at its FIRST colon, because what a unit reaches carries
    // colons of its own. So a stray one lands inside the camp, and is named there.
    expect(() => parsePosition('h5:hero@upper:extra')).toThrow(/unknown camp "upper:extra"/);
  });

  it('refuses a unit with no camp, and shows the form that was missing', () => {
    expect(() => parsePosition('h5:hero')).toThrow(
      /unknown terrain word "hero".*or an id and its camp, as in h5:hero@lower/,
    );
    expect(() => parsePosition('h5:hero@')).toThrow(/unknown camp ""/);
  });

  it('refuses a camp that does not exist, and says which do', () => {
    expect(() => parsePosition('h5:hero@red')).toThrow(/unknown camp "red" in "h5:hero@red": expected lower or upper/);
  });

  it('refuses more than one @ in a unit', () => {
    expect(() => parsePosition('h5:hero@upper@lower')).toThrow(/expected one @ between the id and the camp/);
  });

  it('refuses an id that would swallow a separator', () => {
    expect(() => parsePosition('h5:hé ro@upper')).toThrow(/unknown terrain word "hé"/); // the space cut it in two
    expect(() => parsePosition('h5:hé+ro@upper')).toThrow(/bad unit id "hé\+ro"/);
    expect(() => parsePosition('h5:hero:extra@upper')).toThrow(/bad unit id "hero:extra"/);
  });

  it('refuses a terrain word it does not know, and offers the ones it does', () => {
    expect(() => parsePosition('e4:blocks-everything')).toThrow(
      /unknown terrain word "blocks-everything".*expected blocks-all, blocks-lower, blocks-upper, blocks-sight, protects, cost-<n>/,
    );
  });

  it('refuses a placement that says the same thing twice — all three of them alike', () => {
    // A position describes a square; it does not update it. Whichever of the
    // three traits is repeated, the answer is the same refusal.
    expect(() => parsePosition('e4:blocks-all+blocks-upper')).toThrow(/says who is stopped twice/);
    expect(() => parsePosition('e4:blocks-lower+blocks-upper')).toThrow(/says who is stopped twice/);
    expect(() => parsePosition('e4:blocks-all+blocks-all')).toThrow(/says who is stopped twice/);
    expect(() => parsePosition('c3:blocks-sight+blocks-sight')).toThrow(/says blocks-sight twice/);
    expect(() => parsePosition('c3:cost-2+cost-3')).toThrow(/says the cost twice/);
    expect(() => parsePosition('c3:cost-2+cost-2')).toThrow(/says the cost twice/);
  });

  it('says the same thing about a square written twice, wherever the repeat is', () => {
    // Inside one placement, and across two: one rule, one reason.
    expect(() => parsePosition('c3:cost-2+cost-3')).toThrow(/does not update it/);
    expect(() => parsePosition('c3:cost-2 c3:cost-3')).toThrow(/carries terrain twice/);
  });

  it('refuses a cost that is not a whole number, or too large to be one', () => {
    for (const bad of ['cost-x', 'cost-', 'cost-2.5', 'cost--1', 'cost-1e3', 'cost- 2']) {
      expect(() => parsePosition(`c3:${bad}`), bad).toThrow(/bad cost/);
    }
    // Every one above is caught by the shape alone. This one is shaped like a
    // whole number and is still not one — it is past what a number holds.
    expect(() => parsePosition('c3:cost-99999999999999999999')).toThrow(/bad cost/);
    expect(parsePosition('c3:cost-9007199254740991').moveCost(s('c3'))).toBe(9007199254740991);
  });

  it('draws the line around an id: a name starts with a letter or a digit', () => {
    expect(parsePosition('d4:pike_2.a@lower').unitOf('pike_2.a')?.square).toBe(s('d4'));
    expect(parsePosition('d4:U1@lower').unitOf('U1')?.square).toBe(s('d4'));

    for (const bad of ['-', '...', '-x', '_x', '.x']) {
      expect(() => parsePosition(`d4:${bad}@lower`), bad).toThrow(/bad unit id/);
    }
  });

  it('lets an id be a terrain word — the @ is what decides, and it decides alone', () => {
    // Confusing to read, but unambiguous to parse. Pinned so it stays deliberate.
    const board = parsePosition('e4:blocks-all@upper');

    expect(board.unitOf('blocks-all')?.square).toBe(s('e4'));
    expect(board.terrainAt(s('e4'))).toBeUndefined();
  });

  it('refuses an empty word, which is what a stray + gives', () => {
    expect(() => parsePosition('c3:blocks-sight+')).toThrow(/empty word in "c3:blocks-sight\+"/);
    expect(() => parsePosition('c3:blocks-sight++cost-2')).toThrow(/empty word/);
    expect(() => parsePosition('c3:+blocks-sight')).toThrow(/empty word/);
  });

  it('refuses a square described twice as terrain', () => {
    expect(() => parsePosition('e4:blocks-all e4:cost-2')).toThrow(/square e4 carries terrain twice/);
  });

  it('lets the board refuse what the board refuses', () => {
    expect(() => parsePosition('d4:a@lower d4:b@upper')).toThrow(/two units never share a square/);
    expect(() => parsePosition('d4:twin@lower e5:twin@upper')).toThrow(/two units never share an id/);
    expect(() => parsePosition('e4:blocks-all e4:ghost@lower')).toThrow(/carries terrain that bars lower/);
    expect(() => parsePosition('f4:blocks-upper f4:intruder@upper')).toThrow(/bars upper/);
  });

  it('lets its owner stand on its own fortress', () => {
    expect(parsePosition('f4:blocks-upper f4:holder@lower').unitAt(s('f4'))?.id).toBe('holder');
  });
});

describe('the reference mate of the PRD §4.5, in one line', () => {
  const board = parsePosition('h5:hero@upper f5:melee@lower h1:archer@lower');

  it('holds the three units the PRD describes', () => {
    expect(board.unitOf('hero')?.square).toBe(s('h5'));
    expect(board.unitOf('melee')?.square).toBe(s('f5'));
    expect(board.unitOf('archer')?.square).toBe(s('h1'));
    expect(board.unitsOf(LOWER).size()).toBe(2);
  });
});


describe('the hero', () => {
  it('is read off the placement', () => {
    expect(parsePosition('e1:king@lower/hero').unitAt(s('e1'))?.hero).toBe(true);
  });

  it('is absent when nothing says it — an ordinary unit', () => {
    expect(parsePosition('e1:king@lower').unitAt(s('e1'))?.hero).toBeUndefined();
  });

  it('rides with the other two groups, in any order', () => {
    for (const written of [
      'e1:king@lower/hero/cross:1/move-1',
      'e1:king@lower/cross:1/hero/move-1',
      'e1:king@lower/move-1/cross:1/hero',
    ]) {
      const king = parsePosition(written).unitAt(s('e1'));
      expect(king?.hero, written).toBe(true);
      expect(king?.speed, written).toBe(1);
      expect(king?.coverage, written).toEqual({ shape: 'cross', range: 1 });
    }
  });

  it('is written back last, so a board gives one line', () => {
    expect(renderPosition(parsePosition('e1:king@lower/hero/move-1/cross:1'))).toBe(
      'e1:king@lower/cross:1/move-1/hero',
    );
  });

  it('is refused twice on one unit, and refused twice in one camp', () => {
    expect(() => parsePosition('e1:king@lower/hero/hero')).toThrow(
      '"e1:king@lower/hero/hero" says hero twice: a placement says each thing once',
    );
    expect(() => parsePosition('e1:king@lower/hero e2:duke@lower/hero')).toThrow(
      'lower already has a hero, king on e1: one hero per camp',
    );
  });

  it('is one per camp, so each camp may have its own', () => {
    const board = parsePosition('e1:king@lower/hero e8:queen@upper/hero');

    expect(board.heroOf(LOWER)?.id).toBe('king');
    expect(board.heroOf(UPPER)?.id).toBe('queen');
  });
});

describe('the class of the hero', () => {
  it('is written after the mark, with a colon, and read back the same way', () => {
    const thief = parsePosition('h5:king@upper/hero:thief').unitAt(s('h5'));
    expect(thief?.hero).toBe(true);
    expect(thief?.heroClass).toBe('thief');
    expect(renderPosition(parsePosition('h5:king@upper/hero:thief/move-1'))).toBe('h5:king@upper/move-1/hero:thief');
  });

  it('is absent when the mark stands alone — the base hero, no trait', () => {
    expect(parsePosition('e1:king@lower/hero').unitAt(s('e1'))?.heroClass).toBeUndefined();
    expect(renderPosition(parsePosition('e1:king@lower/hero'))).toBe('e1:king@lower/hero');
  });

  it('is one of the six classes, and nothing follows it', () => {
    expect(() => parsePosition('e1:king@lower/hero:elf')).toThrow(
      'unknown hero class "elf" in "e1:king@lower/hero:elf": expected warrior, mage, hunter, thief, priest, druid',
    );
    expect(() => parsePosition('e1:king@lower/hero:thief:x')).toThrow(
      'malformed hero "hero:thief:x" in "e1:king@lower/hero:thief:x": hero, or hero:<class>, and nothing after',
    );
    expect(() => parsePosition('e1:king@lower/hero:')).toThrow(/unknown hero class ""/);
    expect(() => parsePosition('e1:king@lower/hero:thief/hero')).toThrow(/says hero twice/);
  });
});

describe('how far a unit walks', () => {
  it('is read off the placement', () => {
    const board = parsePosition('d4:pike@lower/move-3');

    expect(board.unitAt(s('d4'))?.speed).toBe(3);
  });

  it('is absent when nothing says it — the unit does not move', () => {
    expect(parsePosition('d4:tower@lower/cross:1').unitAt(s('d4'))?.speed).toBeUndefined();
  });

  it('is zero when zero is written, which is not the same as absent', () => {
    expect(parsePosition('d4:tower@lower/move-0').unitAt(s('d4'))?.speed).toBe(0);
  });

  it('rides beside what the unit reaches, in either order', () => {
    const written = parsePosition('d4:pike@lower/cross:1/move-3').unitAt(s('d4'));
    const other = parsePosition('d4:pike@lower/move-3/cross:1').unitAt(s('d4'));

    expect(written?.coverage).toEqual({ shape: 'cross', range: 1 });
    expect(written?.speed).toBe(3);
    expect(other).toEqual(written);
  });

  it('is written back in one order only, so a board gives one line', () => {
    // Written either way round, read back the same way round.
    expect(renderPosition(parsePosition('d4:pike@lower/move-3/cross:1'))).toBe(
      'd4:pike@lower/cross:1/move-3',
    );
    expect(renderPosition(parsePosition('d4:pike@lower/move-3'))).toBe('d4:pike@lower/move-3');
  });

  it('is refused when it makes no sense', () => {
    expect(() => parsePosition('d4:pike@lower/move-x')).toThrow(
      'bad speed "x" in "d4:pike@lower/move-x": expected a whole number, zero or more, as in move-3',
    );
    expect(() => parsePosition('d4:pike@lower/move--1')).toThrow(/bad speed "-1"/);
    // 007 and 7 are the same number, but only one is written back. Reading it
    // would make a board give two different lines.
    expect(() => parsePosition('d4:pike@lower/move-007')).toThrow(/bad speed "007"/);
    expect(() => parsePosition('d4:pike@lower/move-1/move-2')).toThrow(
      '"d4:pike@lower/move-1/move-2" says how far it walks twice: a placement says each thing once',
    );
  });
});

describe('the armour a unit wears', () => {
  it('is read off the placement — blows it can still take', () => {
    expect(parsePosition('e5:ogre@upper/armor-2').unitAt(s('e5'))?.armor).toBe(2);
  });

  it('is absent when nothing says it — the troop has none', () => {
    expect(parsePosition('e5:pike@upper/cross:1').unitAt(s('e5'))?.armor).toBeUndefined();
  });

  it('rides with the rest in any order, and is written back in one', () => {
    for (const written of [
      'e5:ogre@upper/cross:1/move-1/armor-1/hero',
      'e5:ogre@upper/armor-1/hero/cross:1/move-1',
      'e5:ogre@upper/hero/armor-1/move-1/cross:1',
    ]) {
      const ogre = parsePosition(written).unitAt(s('e5'));
      expect(ogre?.armor, written).toBe(1);
      expect(renderPosition(parsePosition(written)), written).toBe('e5:ogre@upper/cross:1/move-1/armor-1/hero');
    }
  });

  it('is refused when it makes no sense — and zero is written by writing nothing', () => {
    expect(() => parsePosition('e5:ogre@upper/armor-0')).toThrow(
      'bad armor "0" in "e5:ogre@upper/armor-0": expected a whole number, one or more, as in armor-1 — none is written by writing nothing',
    );
    expect(() => parsePosition('e5:ogre@upper/armor-x')).toThrow(/bad armor "x"/);
    expect(() => parsePosition('e5:ogre@upper/armor-01')).toThrow(/bad armor "01"/);
    expect(() => parsePosition('e5:ogre@upper/armor-1/armor-2')).toThrow(
      '"e5:ogre@upper/armor-1/armor-2" says its armor twice: a placement says each thing once',
    );
  });
});

/**
 * **The damage of a blow** (4.6) — how many tokens of armour it takes. Written
 * like the armour, and absent for the same reason: **one** is what every blow
 * has always taken, so the word only ever says what departs from the rule.
 */
describe('the damage a unit deals', () => {
  it('is read off the placement — tokens its blow takes', () => {
    expect(parsePosition('e5:tree@upper/damage-3').unitAt(s('e5'))?.damage).toBe(3);
  });

  it('is absent when nothing says it — and that means one, not none', () => {
    expect(parsePosition('e5:pike@upper/cross:1').unitAt(s('e5'))?.damage).toBeUndefined();
  });

  it('rides with the rest in any order, and is written back in one', () => {
    for (const written of [
      'e5:tree@upper/cross:1/move-1/armor-3/damage-3',
      'e5:tree@upper/damage-3/armor-3/cross:1/move-1',
      'e5:tree@upper/move-1/damage-3/cross:1/armor-3',
    ]) {
      expect(parsePosition(written).unitAt(s('e5'))?.damage, written).toBe(3);
      expect(renderPosition(parsePosition(written)), written).toBe('e5:tree@upper/cross:1/move-1/armor-3/damage-3');
    }
  });

  it('writes nothing when it is one, so a position always reads back — both directions', () => {
    // ⚠️ **The hole this closes** *(minor 11 of pass 1)* : the reading refused
    // `damage-1` while the writing produced it, so a board carrying a `damage:
    // 1` rendered into a position `parsePosition` would not take back. **A
    // match that cannot be read again cannot be replayed.**
    //
    // No card can print it — the validator refuses it — so only a hand-built
    // unit gets here. The word goes and the **meaning stays**: absent is one.
    const byHand = parsePosition('d1:k@lower/hero d8:q@upper/hero').withUnit({
      id: 'x',
      side: 'upper',
      square: s('e5'),
      damage: 1,
    });
    const written = renderPosition(byHand);

    expect(written).toContain('e5:x@upper');
    expect(written).not.toContain('damage');
    expect(parsePosition(written).unitAt(s('e5'))?.damage).toBeUndefined();
    // And the round trip is total, which is the whole point.
    expect(renderPosition(parsePosition(written))).toBe(written);
  });

  it('rides a full round trip when the card really prints it', () => {
    const written = 'e5:tree@upper/cross:1/move-1/armor-3/damage-3';
    const position = `d1:k@lower/hero d8:q@upper/hero ${written}`;

    expect(renderPosition(parsePosition(renderPosition(parsePosition(position))))).toContain(written);
  });

  it('is refused below two — one is the rule, and the rule is written by writing nothing', () => {
    expect(() => parsePosition('e5:tree@upper/damage-1')).toThrow(
      'bad damage "1" in "e5:tree@upper/damage-1": expected a whole number, two or more, as in damage-3 — one is what every blow takes, and is written by writing nothing',
    );
    expect(() => parsePosition('e5:tree@upper/damage-0')).toThrow(/bad damage "0"/);
    expect(() => parsePosition('e5:tree@upper/damage-x')).toThrow(/bad damage "x"/);
    expect(() => parsePosition('e5:tree@upper/damage-03')).toThrow(/bad damage "03"/);
    expect(() => parsePosition('e5:tree@upper/damage-2/damage-3')).toThrow(
      '"e5:tree@upper/damage-2/damage-3" says its damage twice: a placement says each thing once',
    );
  });
});

/**
 * **The colours a piece's card costs** (4.7) — written one word per colour,
 * because a position is written in words separated by spaces and `+`, so a
 * list could never be read again.
 */
describe('the colours a unit carries', () => {
  it('is read off the placement, one word per colour', () => {
    expect(parsePosition('e5:tree@upper/color-green').unitAt(s('e5'))?.colors).toEqual(['green']);
  });

  it('is absent when nothing says it — the hero, and every grey card', () => {
    expect(parsePosition('e5:archer@upper/ray:4:n').unitAt(s('e5'))?.colors).toBeUndefined();
  });

  it('takes two colours, as two words', () => {
    expect(parsePosition('e5:x@upper/color-green/color-white').unitAt(s('e5'))?.colors).toEqual(['green', 'white']);
  });

  it('is written back in ONE order, whichever order it was read in', () => {
    // A canonical position is unique, so the colours have one order. Read the
    // other way round, the piece is the same and renders the same.
    for (const written of ['e5:x@upper/color-white/color-green', 'e5:x@upper/color-green/color-white']) {
      expect(parsePosition(written).unitAt(s('e5'))?.colors, written).toEqual(['green', 'white']);
      expect(renderPosition(parsePosition(written)), written).toBe('e5:x@upper/color-green/color-white');
    }
  });

  it('rides a full round trip beside everything else a piece carries', () => {
    const written = 'e5:tree@upper/cross:1/move-1/armor-3/damage-3/color-green';
    const position = `d1:k@lower/hero d8:q@upper/hero ${written}`;

    expect(renderPosition(parsePosition(renderPosition(parsePosition(position))))).toContain(written);
  });

  it('refuses a colour that is not a word, and the same colour twice', () => {
    // The engine knows no colour: it checks the SHAPE of the word, and the
    // validator checks the colour itself against the rules.
    expect(() => parsePosition('e5:tree@upper/color-')).toThrow(
      'bad color "" in "e5:tree@upper/color-": expected color-<word>, as in color-green',
    );
    expect(() => parsePosition('e5:tree@upper/color-+')).toThrow(/bad color/);
    // ⚠️ **Reading ACCUMULATES where armour and damage refuse a second word** —
    // a piece may cost two colours. But the same one twice is a mistake.
    expect(() => parsePosition('e5:tree@upper/color-green/color-green')).toThrow(
      '"e5:tree@upper/color-green/color-green" says color-green twice: each colour once',
    );
  });
});

describe('what a unit reaches', () => {
  it('is left out by default — a body that covers nothing', () => {
    expect(parsePosition('h5:hero@upper').unitAt(s('h5'))?.coverage).toBeUndefined();
  });

  it('is written after a slash, and read back', () => {
    const archer = parsePosition('d1:archer@lower/ray:4:n').unitAt(s('d1'));
    expect(archer?.coverage).toEqual({ shape: RAY, range: 4, facing: 'n' });
  });

  it('leaves the facing off for a shape that takes none', () => {
    expect(parsePosition('d4:pike@lower/cross:1').unitAt(s('d4'))?.coverage).toEqual({ shape: CROSS, range: 1 });
  });

  it('survives the round trip, with and without a facing', () => {
    for (const written of ['d1:archer@lower/ray:4:n', 'd4:pike@lower/cross:1', 'h5:hero@upper']) {
      expect(renderPosition(parsePosition(written)), written).toBe(written);
    }
  });

  it('is refused when it makes no sense', () => {
    expect(() => parsePosition('d1:a@lower/disk:4:n')).toThrow(/unknown shape: disk/);
    expect(() => parsePosition('d1:a@lower/ray')).toThrow(/malformed coverage "ray" in "d1:a@lower\/ray"/);
    expect(() => parsePosition('d1:a@lower/ray:x:n')).toThrow(/bad range "x"/);
    expect(() => parsePosition('d1:a@lower/ray:04:n')).toThrow(/bad range "04"/);
    expect(() => parsePosition('d1:a@lower/ray:4:n/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero/extra')).toThrow(
      'malformed unit "d1:a@lower/ray:4:n/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero/extra": eight / at most — what it reaches, how far it walks, line, nothing-after-moving, follows, lets-hero-through, its armor, and hero',
    );
    expect(() => parsePosition('d1:a@lower/ray:4:n/cross:1')).toThrow(
      '"d1:a@lower/ray:4:n/cross:1" says what it reaches twice: a placement says each thing once',
    );
  });

  it('refuses a facing at READING time, not at the first calculation', () => {
    // Without this, a position that cannot be honoured travels through reading,
    // rendering and storage, and only falls over much later. At Epic 3 that is
    // exactly the path a card's JSON will take.
    expect(() => parsePosition('d1:a@lower/ray:4')).toThrow(/missing facing in "d1:a@lower\/ray:4"/);
    expect(() => parsePosition('d1:a@lower/ray:4:up')).toThrow(/not a direction: up in "d1:a@lower\/ray:4:up"/);
    expect(() => parsePosition('d1:a@lower/cross:1:n')).toThrow(/unexpected facing "n" in "d1:a@lower\/cross:1:n"/);
    expect(() => parsePosition('d1:a@lower/nothing:0:n')).toThrow(/unexpected facing/);
  });

  it('names what it was reading, which is what sets it apart from the engine', () => {
    // parseCoverage looks at a string and says which one; coveredFrom looks at
    // a value and cannot. Every message of the first carries `in "…"`.
    expect(() => parseCoverage('ray:4:up', 'the whole placement')).toThrow(/in "the whole placement"/);
    expect(() => parseCoverage('ray:4:up')).toThrow(/in "ray:4:up"/); // and falls back to itself
  });

  it('reads a shape that takes no facing, and one that does', () => {
    expect(parseCoverage('cross:2')).toEqual({ shape: CROSS, range: 2 });
    expect(parseCoverage('nothing:0')).toEqual({ shape: NOTHING, range: 0 });
    expect(parseCoverage('ray:4:n')).toEqual({ shape: RAY, range: 4, facing: 'n' });
  });
});

describe('what a square gives its occupant', () => {
  it('reads a hill and a marsh', () => {
    expect(parsePosition('d2:range-up-1').terrainAt(s('d2'))?.rangeBonus).toBe(1);
    expect(parsePosition('c3:cost-2+range-down-1').terrainAt(s('c3'))).toMatchObject({ moveCost: 2, rangeBonus: -1 });
  });

  it('leaves it out when the square gives nothing', () => {
    expect(parsePosition('e4:blocks-all').terrainAt(s('e4'))?.rangeBonus).toBeUndefined();
  });

  it('survives the round trip', () => {
    for (const written of ['d2:range-up-1', 'c3:cost-2+range-down-1', 'e4:blocks-all+blocks-sight+range-up-2']) {
      expect(renderPosition(parsePosition(written)), written).toBe(written);
    }
  });

  it('says it once, like everything else a placement says', () => {
    expect(() => parsePosition('d2:range-up-1+range-down-1')).toThrow(/says the range it gives twice/);
    expect(() => parsePosition('d2:range-up-1+range-up-2')).toThrow(/says the range it gives twice/);
  });

  it('refuses a bonus of zero — a square that gives nothing says nothing', () => {
    for (const bad of ['range-up-0', 'range-down-0']) {
      expect(() => parsePosition(`d2:${bad}`), bad).toThrow(/useless range bonus/);
    }
  });

  it('leaves a zero bonus out when writing, so that what comes out can go back in', () => {
    // A terrain built in code can carry 0. Written as `range-up-0` it could
    // never be read back, and the round trip of story 1.5 would have a hole.
    const flat = Board.empty().withTerrain(s('d2'), {
      blocksMovement: BLOCKS_NOBODY,
      blocksSight: false,
      moveCost: BARE_MOVE_COST,
      rangeBonus: 0,
    });

    const written = renderPosition(flat);
    expect(written).not.toContain('range');
    expect(() => parsePosition(written)).not.toThrow();
  });

  it('refuses a bonus that is not a whole number', () => {
    for (const bad of ['range-up', 'range-up-', 'range-up-x', 'range-up-1.5', 'range-down-', 'range-up--1']) {
      expect(() => parsePosition(`d2:${bad}`), bad).toThrow(/bad range bonus/);
    }
  });

  it('reads and writes back what a terrain is CALLED (3.16)', () => {
    const named = parsePosition('a4:name-wood+blocks-sight c3:name-fortress+protects d4:cost-2');

    expect(named.terrainAt(s('a4'))).toEqual({
      blocksMovement: BLOCKS_NOBODY,
      blocksSight: true,
      moveCost: BARE_MOVE_COST,
      name: 'wood',
    });
    // Anonymous terrain stays anonymous: every square written before 3.16 does.
    expect(named.terrainAt(s('d4'))?.name).toBeUndefined();
    // The name comes first, and the line reads back identical.
    expect(renderPosition(named)).toBe('c3:name-fortress+protects a4:name-wood+blocks-sight d4:cost-2');
  });

  it('refuses a name that is not a word, and one said twice', () => {
    for (const bad of ['name-', 'name', 'name-.a', 'name-+blocks-sight']) {
      expect(() => parsePosition(`d2:${bad}`), bad).toThrow(/bad terrain name|unknown terrain word|empty word/);
    }
    expect(() => parsePosition('d2:name-wood+name-marsh')).toThrow(/says what it is called twice/);
  });

  it('spells the sign out, because + already separates two words', () => {
    // `range+1` would be read as the two words `range` and `1`.
    expect(() => parsePosition('d2:range+1')).toThrow(/unknown terrain word "range"/);
  });

  it('offers the two words among the others when something is misspelt', () => {
    expect(() => parsePosition('d2:reach-up-1')).toThrow(/unknown terrain word "reach-up-1".*range-up-<n>, range-down-<n>/);
  });
});

describe('what a square gives the CAMP that holds it (3.12)', () => {
  it('reads a mana fountain, and puts it where what goes to the camp goes', () => {
    const held = parsePosition('d2:gives-crystal-1');

    expect(held.terrainAt(s('d2'))?.gives).toEqual({ crystals: 1 });
    // Not on `rangeBonus`: that one goes to the PIECE standing there. Two
    // questions, two words — and this test is what keeps them two.
    expect(held.terrainAt(s('d2'))?.rangeBonus).toBeUndefined();
  });

  it('leaves it out when the square gives the camp nothing', () => {
    expect(parsePosition('e4:range-up-1').terrainAt(s('e4'))?.gives).toBeUndefined();
  });

  it('survives the round trip, alone and among the other words', () => {
    for (const written of ['d2:gives-crystal-1', 'c3:name-well+cost-2+gives-crystal-2', 'e4:blocks-all+range-up-1+gives-crystal-3']) {
      expect(renderPosition(parsePosition(written)), written).toBe(written);
    }
  });

  it('says it once, like everything else a placement says', () => {
    expect(() => parsePosition('d2:gives-crystal-1+gives-crystal-2')).toThrow(/says what it gives in crystal twice/);
  });

  it('refuses a gift of zero — a square that gives nothing says nothing', () => {
    expect(() => parsePosition('d2:gives-crystal-0')).toThrow(/useless bonus/);
  });

  it('leaves a zero gift out when writing, so that what comes out can go back in', () => {
    const dry = Board.empty().withTerrain(s('d2'), {
      blocksMovement: BLOCKS_NOBODY,
      blocksSight: false,
      moveCost: BARE_MOVE_COST,
      gives: { crystals: 0 },
    });

    const written = renderPosition(dry);
    expect(written).not.toContain('gives');
    expect(() => parsePosition(written)).not.toThrow();
  });

  it('refuses a gift that is not a whole number', () => {
    for (const bad of ['gives-crystal-', 'gives-crystal-x', 'gives-crystal-1.5']) {
      expect(() => parsePosition(`d2:${bad}`), bad).toThrow(/bad bonus/);
    }
  });

  it('refuses a gift it does not know, and names the ones it does', () => {
    // `gives-crystal--1` lands here and not above: the word is cut at its LAST
    // dash, so what is named is « crystal- », which is no bonus of this game.
    for (const bad of ['gives-gold-1', 'gives-crystal', 'gives-1', 'gives-', 'gives-crystal--1']) {
      expect(() => parsePosition(`d2:${bad}`), bad).toThrow(/unknown bonus .* expected gives-crystal-<n>/);
    }
  });

  it('offers the word among the others when something else is misspelt', () => {
    expect(() => parsePosition('d2:give-crystal-1')).toThrow(/unknown terrain word "give-crystal-1".*gives-crystal-<n>/);
  });
});

describe('the four words a card prints (3.3, 3.4)', () => {
  it('reads them, each on its own', () => {
    expect(parsePosition('d4:rider@lower/move-3/line').unitAt(s('d4'))?.moves).toBe('line');
    expect(parsePosition('d4:scout@lower/nothing-after-moving').unitAt(s('d4'))?.controlsNothingAfterMoving).toBe(true);
    expect(parsePosition('d4:escort@lower/follows').unitAt(s('d4'))?.followsHero).toBe(true);
    expect(parsePosition('d4:escort@lower/lets-hero-through').unitAt(s('d4'))?.letsHeroThrough).toBe(true);
  });

  it('leaves them out when the placement does not say them', () => {
    const plain = parsePosition('d4:pike@lower/move-1').unitAt(s('d4'));

    expect(plain?.moves).toBeUndefined();
    expect(plain?.controlsNothingAfterMoving).toBeUndefined();
    expect(plain?.followsHero).toBeUndefined();
    expect(plain?.letsHeroThrough).toBeUndefined();
  });

  it('writes them back in one order, whatever order they were read in', () => {
    const every = 'd4:all@lower/cross:1/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero';

    expect(renderPosition(parsePosition(every))).toBe(every);
    // Written in another order, the same board comes back as the same line.
    expect(
      renderPosition(parsePosition('d4:all@lower/hero/lets-hero-through/follows/armor-1/nothing-after-moving/line/move-2/cross:1')),
    ).toBe(every);
  });

  it('refuses each of them said twice', () => {
    expect(() => parsePosition('d4:rider@lower/line/line')).toThrow(
      '"d4:rider@lower/line/line" says line twice: a placement says each thing once',
    );
    expect(() => parsePosition('d4:scout@lower/nothing-after-moving/nothing-after-moving')).toThrow(
      '"d4:scout@lower/nothing-after-moving/nothing-after-moving" says nothing-after-moving twice: a placement says each thing once',
    );
    expect(() => parsePosition('d4:escort@lower/follows/follows')).toThrow(
      '"d4:escort@lower/follows/follows" says follows twice: a placement says each thing once',
    );
    expect(() => parsePosition('d4:escort@lower/lets-hero-through/lets-hero-through')).toThrow(
      '"d4:escort@lower/lets-hero-through/lets-hero-through" says lets-hero-through twice: a placement says each thing once',
    );
  });
});

describe('a case object in the notation', () => {
  it('is told from a unit by its word, and read back whole', () => {
    const board = parsePosition('b2:killer@lower g7:killer@upper d4:king@lower/hero');

    expect(board.itemAt(squareFromName('b2'))).toEqual({ does: 'killer', side: 'lower' });
    expect(board.itemAt(squareFromName('g7'))).toEqual({ does: 'killer', side: 'upper' });
    // The word is reserved: a unit called `killer` is not what this reads.
    expect(board.unitAt(squareFromName('b2'))).toBeUndefined();
    expect(renderPosition(board)).toBe('b2:killer@lower g7:killer@upper d4:king@lower/hero');
  });

  it('shares its square with a unit, and the object is written first', () => {
    // A friendly unit may stand on its own camp's object: it never springs it.
    const line = 'b2:killer@lower b2:guard@lower/cross:1 d4:king@lower/hero';
    const board = parsePosition(line);

    expect(board.itemAt(squareFromName('b2'))?.side).toBe('lower');
    expect(board.unitAt(squareFromName('b2'))?.id).toBe('guard');
    expect(renderPosition(board)).toBe(line);
  });

  it('refuses two objects on one square, and a camp that is not one', () => {
    expect(() => parsePosition('b2:killer@lower b2:killer@upper d4:king@lower/hero')).toThrow(
      /b2 hides an object twice/,
    );
    expect(() => parsePosition('b2:killer@middle d4:king@lower/hero')).toThrow(/no such camp "middle"/);
  });
});

/**
 * **A position read from one camp** — story 3.14, settled by the user on the
 * 2026-10-21. `renderPosition` takes a camp, and what the other camp hides is
 * simply not written for him.
 */
describe('a case object the other camp does not see', () => {
  const HIDDEN = 'b2:killer@lower/hidden g7:killer@upper d4:king@lower/hero';

  it('is written `/hidden`, and read back whole', () => {
    const board = parsePosition(HIDDEN);

    expect(board.itemAt(squareFromName('b2'))).toEqual({ does: 'killer', side: 'lower', hidden: true });
    // The other one carries no such word, and is not touched by it.
    expect(board.itemAt(squareFromName('g7'))).toEqual({ does: 'killer', side: 'upper' });
    expect(renderPosition(board)).toBe(HIDDEN);
  });

  it('IS NOT WRITTEN FOR THE OTHER CAMP — the square is simply absent', () => {
    // The decision in as many words: *« rien du tout »*. Not a mark saying
    // something is there — nothing, exactly like an empty square, so that he
    // can deduce nothing from the line.
    expect(renderPosition(parsePosition(HIDDEN), 'upper')).toBe('g7:killer@upper d4:king@lower/hero');
  });

  it('IS written for the camp that laid it', () => {
    expect(renderPosition(parsePosition(HIDDEN), 'lower')).toBe(HIDDEN);
  });

  it('and a VISIBLE object is written for both, which is what it was before', () => {
    const seen = 'b2:killer@lower g7:killer@upper d4:king@lower/hero';
    expect(renderPosition(parsePosition(seen), 'lower')).toBe(seen);
    expect(renderPosition(parsePosition(seen), 'upper')).toBe(seen);
  });

  it('writes and reads back the same line, for each camp on its own', () => {
    // The canonical form is no longer unique, it is unique **for one camp**:
    // what a camp is shown, read again and written again, gives that line.
    for (const side of ['lower', 'upper'] as const) {
      const shown = renderPosition(parsePosition(HIDDEN), side);
      expect(renderPosition(parsePosition(shown), side)).toBe(shown);
    }
  });

  it('refuses a word an object does not know', () => {
    expect(() => parsePosition('b2:killer@lower/sneaky d4:king@lower/hero')).toThrow(
      /an object knows no word "sneaky"/,
    );
  });
});
