import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, type Unit } from './board';
import { controlOfSide, escapesOf, isCornered, isInCheck } from './check';
import { parsePosition } from './notation';
import { squareFromName, squareName } from './square';

const s = squareFromName;
const at = (text: string) => parsePosition(text);
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();

/** The unit standing there, on that board. */
const on = (text: string, square: string) => {
  const board = at(text);
  const unit = board.unitAt(s(square));
  if (unit === undefined) throw new Error(`no unit on ${square}`);
  return { board, unit };
};

describe('what a camp holds', () => {
  it('is everything its units hold, put together', () => {
    const board = at('d4:pike@lower/cross:1 g7:scout@lower/cross:1 a1:enemy@upper/star:1');
    const held = controlOfSide(LOWER, board);

    expect(names(held)).toEqual(['c4', 'd3', 'd5', 'e4', 'f7', 'g6', 'g8', 'h7']);
  });

  it('leaves out the other camp', () => {
    const board = at('d4:mine@lower/cross:1 a1:theirs@upper/star:1');

    expect(controlOfSide(LOWER, board).has(s('b2'))).toBe(false);
    expect(controlOfSide(UPPER, board).has(s('b2'))).toBe(true);
  });

  it('gains nothing from a unit with no reach', () => {
    const withPavise = at('d4:pike@lower/cross:1 g7:pavise@lower');
    const without = at('d4:pike@lower/cross:1');

    expect(controlOfSide(LOWER, withPavise).equals(controlOfSide(LOWER, without))).toBe(true);
  });

  it('is empty when the camp has nobody', () => {
    expect(controlOfSide(UPPER, at('d4:pike@lower/cross:1')).isEmpty()).toBe(true);
  });

  it('counts the hill under each unit', () => {
    const flat = at('d2:archer@lower/ray:4:n/kind-shooter');
    // Two up, not one: since story 4.9 a terrain that lifts also takes its
    // occupant's neighbours away, so one up would give back exactly what it
    // costs and this test would compare 4 with 4.
    const hilly = at('d2:range-up-2 d2:archer@lower/ray:4:n/kind-shooter');

    expect(controlOfSide(LOWER, flat).size()).toBe(4);
    expect(controlOfSide(LOWER, hilly).size()).toBe(5);
  });
});

describe('check', () => {
  it('is given when an enemy reaches the hero', () => {
    const { board, unit } = on('h5:hero@upper h2:archer@lower/ray:4:n', 'h5');
    expect(isInCheck(unit, board)).toBe(true);
  });

  it('is lifted by a body on the line of fire', () => {
    const { board, unit } = on('h5:hero@upper h2:archer@lower/ray:4:n h4:shield@upper', 'h5');
    expect(isInCheck(unit, board)).toBe(false);
  });

  it('is not given by one of his own units', () => {
    // A friendly archer covering the hero's square threatens nobody.
    const { board, unit } = on('h5:hero@upper h2:friend@upper/ray:4:n', 'h5');
    expect(isInCheck(unit, board)).toBe(false);
  });

  it('is read on the board as it stands — the hero stops the ray on himself', () => {
    const { board, unit } = on('h5:hero@upper h2:archer@lower/ray:4:n', 'h5');

    expect(isInCheck(unit, board)).toBe(true);
    expect(controlOfSide(LOWER, board).has(s('h6'))).toBe(false); // behind him: not held, here
  });

  it('would read the same with the hero taken off — and that is a property, not luck', () => {
    // Taking him off can only let rays run FURTHER, never make them fall short
    // of where he stands: he sits at the end of the ray, not in the middle of
    // it. So the two boards always agree about his own square — which is why
    // reading check on the board as it stands is safe. On the escape squares
    // they disagree, and that is the whole point of the distinction.
    //
    // Each line pins the answer it expects. Without that, a run of positions
    // that all answer `no` would agree just as well if nothing were ever held
    // — which is what a check that only compares the two boards would accept.
    const positions: Array<[string, string, boolean]> = [
      ['h5:hero@upper h1:archer@lower/ray:4:n', 'h5', true], // four steps, exactly
      ['h5:hero@upper g5:melee@lower/star:1', 'h5', true], // at arm's length
      ['f3:hero@upper d1:archer@lower/forwardDiagonals:3:n', 'f3', true], // off the diagonal
      ['h5:hero@upper h2:archer@lower/ray:4:n h6:body@lower', 'h5', true], // held, and h6 is not — yet
      ['h5:hero@upper h2:archer@lower/ray:4:n h4:shield@upper', 'h5', false], // the shield eats the ray
      ['h5:hero@upper f5:melee@lower/star:1', 'h5', false], // one square too far
      ['h5:hero@upper h8:archer@lower/ray:4:s h6:body@lower', 'h5', false], // stopped on the body
      ['d4:hero@upper', 'd4', false], // nobody at all
    ];

    for (const [position, where, held] of positions) {
      const { board, unit } = on(position, where);
      const withoutHim = board.withoutUnit(unit.square);

      expect(controlOfSide(LOWER, board).has(unit.square), position).toBe(held);
      expect(controlOfSide(LOWER, withoutHim).has(unit.square), position).toBe(held);
    }
  });

  it('lets the ray run on past him once he is gone — the two boards do differ', () => {
    // The other half of the property above: they agree about HIS square and
    // disagree behind it. Without this, 'they always agree' could be read as
    // 'taking him off changes nothing', which is false.
    const { board, unit } = on('h5:hero@upper h2:archer@lower/ray:4:n h6:body@lower', 'h5');

    expect(controlOfSide(LOWER, board).has(s('h6'))).toBe(false); // the ray dies on him
    expect(controlOfSide(LOWER, board.withoutUnit(unit.square)).has(s('h6'))).toBe(true);
  });

  it('is not given by an enemy one step short', () => {
    // From h1 northwards, three steps reach h2, h3, h4 — and stop there.
    const short = on('h5:hero@upper h1:archer@lower/ray:3:n', 'h5');
    expect(isInCheck(short.unit, short.board)).toBe(false);

    // One more step, and the same archer holds h5.
    const long = on('h5:hero@upper h1:archer@lower/ray:4:n', 'h5');
    expect(isInCheck(long.unit, long.board)).toBe(true);
  });
});

describe('where the hero can go', () => {
  it('has eight squares in the middle of an empty board', () => {
    const { board, unit } = on('d4:hero@upper', 'd4');
    expect(names(escapesOf(unit, board))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
  });

  it('has five against an edge', () => {
    const { board, unit } = on('h5:hero@upper', 'h5');
    expect(names(escapesOf(unit, board))).toEqual(['g4', 'g5', 'g6', 'h4', 'h6']);
  });

  it('has three in a corner', () => {
    const { board, unit } = on('a1:hero@upper', 'a1');
    expect(names(escapesOf(unit, board))).toEqual(['a2', 'b1', 'b2']);
  });

  it('loses a square to one of his own units — his guard can be his coffin', () => {
    const { board, unit } = on('h5:hero@upper h4:guard@upper', 'h5');

    expect(escapesOf(unit, board).has(s('h4'))).toBe(false);
    expect(names(escapesOf(unit, board))).toEqual(['g4', 'g5', 'g6', 'h6']);
  });

  it('keeps a square of cover the shooter cannot see into — the wood hides him', () => {
    // An archer on e5 shooting south, range 4: the hero on e3 is in check, and
    // the file below him is held — e2 and e1 with him taken off the board.
    const bare = on('e3:hero@lower e5:archer@upper/ray:4:s', 'e3');
    expect(isInCheck(bare.unit, bare.board)).toBe(true);
    expect(bare.board.cover().isEmpty()).toBe(true);
    expect(names(escapesOf(bare.unit, bare.board))).toEqual(['d2', 'd3', 'd4', 'f2', 'f3', 'f4']);

    // The same position with a wood on e2: the ray stops short of it, so that
    // one square opens — and e4, on bare ground, stays shut.
    const wood = on('e3:hero@lower e5:archer@upper/ray:4:s e2:blocks-sight', 'e3');
    expect(isInCheck(wood.unit, wood.board)).toBe(true);
    expect(names(escapesOf(wood.unit, wood.board))).toEqual(['d2', 'd3', 'd4', 'e2', 'f2', 'f3', 'f4']);
  });

  it('loses a square to an enemy standing there — killing it is another move', () => {
    const { board, unit } = on('h5:hero@upper h4:intruder@lower', 'h5');
    expect(escapesOf(unit, board).has(s('h4'))).toBe(false);
  });

  it('gains nothing from walled ground — it hides, but nobody may enter it', () => {
    // Walled ground is cover: the ray stops short of it. But it also bars
    // everyone, so the hero cannot take refuge there — the two rules meet
    // and the square stays closed.
    const { board, unit } = on('e3:hero@lower e5:archer@upper/ray:4:s e2:blocks-all+blocks-sight', 'e3');

    expect(board.cover().has(s('e2'))).toBe(true);
    expect(escapesOf(unit, board).has(s('e2'))).toBe(false);
  });

  it('loses a square whose ground bars him', () => {
    // The board itself refuses to put a unit there, so it cannot be an escape.
    const { board, unit } = on('a1:hero@upper a2:blocks-all b1:blocks-all b2:blocks-all', 'a1');

    expect(escapesOf(unit, board).isEmpty()).toBe(true);
    expect(isCornered(unit, board)).toBe(true);
  });

  it('loses a square to an enemy fortress, and keeps his own', () => {
    // A fortress lets its owner through and stops the other side.
    const theirs = on('d4:hero@upper c4:blocks-upper', 'd4');
    expect(escapesOf(theirs.unit, theirs.board).has(s('c4'))).toBe(false);

    const his = on('d4:hero@upper c4:blocks-lower', 'd4');
    expect(escapesOf(his.unit, his.board).has(s('c4'))).toBe(true);
  });

  it('keeps a square that only costs, or only hides', () => {
    for (const ground of ['cost-9', 'blocks-sight', 'range-up-2']) {
      const { board, unit } = on(`d4:hero@upper c4:${ground}`, 'd4');
      expect(escapesOf(unit, board).has(s('c4')), ground).toBe(true);
    }
  });

  it('never promises a square the board would refuse', () => {
    // Every escape has to be somewhere the hero can actually be put. Each line
    // carries how many escapes it should leave: a position that leaves none
    // runs the loop zero times and proves nothing, which is what the third one
    // used to do.
    const POSITIONS: Array<[string, string, number]> = [
      ['a1:hero@upper a2:blocks-all b1:blocks-lower b2:cost-3', 'a1', 2], // b1 is HIS fortress
      ['d4:hero@upper c4:blocks-upper d5:blocks-all e3:blocks-sight', 'd4', 6],
      ['h5:hero@upper h4:blocks-upper g5:friend@upper', 'h5', 3], // a friend AND room left
      ['d4:hero@upper c4:foe@lower e5:friend@upper d5:blocks-upper', 'd4', 5],
    ];

    for (const [position, where, expected] of POSITIONS) {
      const { board, unit } = on(position, where);
      const escapes = escapesOf(unit, board).squares();

      expect(escapes.length, position).toBe(expected);
      for (const escape of escapes) {
        expect(
          () => board.withoutUnit(unit.square).withUnit({ ...unit, square: escape }),
          `${position} → ${squareName(escape)}`,
        ).not.toThrow();
      }
    }
  });

  it('keeps a square his own unit merely covers from a distance', () => {
    // Chess: a king may stand on a square his own rook defends.
    const { board, unit } = on('h5:hero@upper h1:friend@upper/ray:4:n', 'h5');

    expect(controlOfSide(UPPER, board).has(s('h4'))).toBe(true); // covered by a friend
    expect(escapesOf(unit, board).has(s('h4'))).toBe(true); // and still an escape
  });

  it('loses a square the other camp holds', () => {
    const { board, unit } = on('h5:hero@upper f5:melee@lower/star:1', 'h5');
    expect(names(escapesOf(unit, board))).toEqual(['h4', 'h6']); // g4, g5, g6 are held
  });

  it('counts the hill under an enemy shooter', () => {
    // From d1 northwards, two steps reach d2 and d3; d4 stays open.
    const flat = on('d5:hero@upper d1:archer@lower/ray:2:n/kind-shooter', 'd5');
    expect(escapesOf(flat.unit, flat.board).has(s('d4'))).toBe(true);

    // A hill under that same archer buys one more step, and closes d4.
    const hilly = on('d5:hero@upper d1:range-up-1 d1:archer@lower/ray:2:n/kind-shooter', 'd5');
    expect(escapesOf(hilly.unit, hilly.board).has(s('d4'))).toBe(false);
  });

  it('is not fooled by ground that bars one camp and stops no arrow', () => {
    const { board, unit } = on('h5:hero@upper h2:archer@lower/ray:4:n h3:blocks-upper', 'h5');
    expect(isInCheck(unit, board)).toBe(true); // feet barred, the ray goes on
  });

  /**
   * **An EMPTY fortress is held by nobody either** (3.9) — and this is what
   * makes one useful at all.
   *
   * A hero hunted into a corner must be able to **walk in**. If an empty
   * fortress stayed held by the enemy, he could only sit in one the enemy was
   * not covering — that is, one he did not need. Restricting `sheltering()` to
   * the occupied squares killed **no test** at the review of 3.9: this is that
   * test.
   */
  it('lets the hero flee INTO an empty fortress a NEIGHBOUR holds', () => {
    /**
     * ⚠️ **The enemy must be beside it, and that is the whole difficulty.**
     * A fortress stops arrows, so a shooter two squares away never held the
     * square in the first place — a test built that way passes whether
     * `sheltering()` exists or not, and proves nothing. It must be a piece
     * standing **next to** the fortress, because cover never hides a square
     * from its own neighbour.
     *
     * *(My first attempt at this test used an archer three squares away. It
     * was green with the rule removed. Found by replaying the mutation.)*
     */
    const orc = 'd2:orc@lower/star:1';
    const sheltered = on(`d4:hero@upper ${orc} d3:blocks-sight+protects`, 'd4');
    const bare = on(`d4:hero@upper ${orc}`, 'd4');

    expect(escapesOf(sheltered.unit, sheltered.board).has(s('d3'))).toBe(true);
    // The very same position without the fortress: d3 is held, and closed.
    expect(escapesOf(bare.unit, bare.board).has(s('d3'))).toBe(false);
  });

  it('holds no empty fortress, for either camp', () => {
    const orc = 'd2:orc@lower/star:1';
    const board = at(`d4:hero@upper ${orc} d3:blocks-sight+protects`);

    expect(controlOfSide(LOWER, board).has(s('d3'))).toBe(false);
    expect(controlOfSide(UPPER, board).has(s('d3'))).toBe(false);
    // Its other neighbours are held as ever — only the fortress is spared.
    expect(controlOfSide(LOWER, board).has(s('c3'))).toBe(true);
    expect(controlOfSide(LOWER, board).has(s('e3'))).toBe(true);
    // And without it, the same square is held.
    expect(controlOfSide(LOWER, at(`d4:hero@upper ${orc}`)).has(s('d3'))).toBe(true);
  });

  it('IS stopped by a fortress, which does both since 3.9', () => {
    // The same position, `protects` instead: the ray now stops before h3, the
    // hero on h5 is out of its reach, and the fortress itself is held by
    // nobody. The two are side by side so the difference cannot be missed.
    const { board, unit } = on('h5:hero@upper h2:archer@lower/ray:4:n h3:blocks-sight+protects', 'h5');
    expect(isInCheck(unit, board)).toBe(false);
  });
});

describe('the square behind the hero — the whole point of taking him off the board', () => {
  const MATE = 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n';

  it('looks free while he is standing there, and is not', () => {
    const { board } = on(MATE, 'h5');

    // With the hero on the board, his own body stops the ray: h6 is not held.
    expect(controlOfSide(LOWER, board).has(s('h6'))).toBe(false);
    // Take him off, and the ray runs its four steps: h6 is held after all.
    expect(controlOfSide(LOWER, board.withoutUnit(s('h5'))).has(s('h6'))).toBe(true);
  });

  it('is therefore not an escape', () => {
    const { board, unit } = on(MATE, 'h5');

    expect(isInCheck(unit, board)).toBe(true);
    expect(escapesOf(unit, board).isEmpty()).toBe(true); // all five closed
  });

  it('would be an escape if the archer stood one square lower', () => {
    const { board, unit } = on('h5:hero@upper f5:melee@lower/star:1 h1:archer@lower/ray:4:n', 'h5');

    expect(names(escapesOf(unit, board))).toEqual(['h6']); // out of range: five steps, not four
  });
});

describe('where the thief can go — his class, through its hook', () => {
  // The thief swaps places with a friend NEXT to him (PRD 5.2). Three clauses,
  // one test each, so that a hook wired too wide shows.
  it('opens the square of a friend next to him — and only next to him', () => {
    const { board, unit } = on('d4:king@upper/hero:thief e4:guard@upper d6:far@upper', 'd4');

    expect(names(escapesOf(unit, board))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
    expect(escapesOf(unit, board).has(s('d6'))).toBe(false); // two squares away: not his to swap with
  });

  it('never opens the square of an enemy next to him — one does not swap with an enemy', () => {
    const { board, unit } = on('d4:king@upper/hero:thief e4:orc@lower', 'd4');

    expect(escapesOf(unit, board).has(s('e4'))).toBe(false);
    expect(names(escapesOf(unit, board))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e5']);
  });

  it('never opens a held square, friend on it or not', () => {
    // The archer on e1 shoots north and stops on the guard: e2, e3, e4 are
    // held, e5 behind the guard is not. The guard stands on a held square.
    const { board, unit } = on('d4:king@upper/hero:thief e4:guard@upper e1:archer@lower/ray:4:n', 'd4');

    expect(escapesOf(unit, board).has(s('e4'))).toBe(false);
    expect(names(escapesOf(unit, board))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e5']);
  });

  it('gives nothing more to any other class, nor to the hero without one', () => {
    for (const crown of ['hero', 'hero:warrior', 'hero:mage', 'hero:hunter', 'hero:priest', 'hero:druid']) {
      const { board, unit } = on(`d4:king@upper/${crown} e4:guard@upper`, 'd4');
      expect(escapesOf(unit, board).has(s('e4')), crown).toBe(false);
    }
  });
});

describe('cornered', () => {
  it('is never the doing of his own guards for the thief — he swaps with them', () => {
    // Every neighbour a friend, nobody held: the base hero is cornered, the thief is not.
    const ring = 'c3:a@upper c4:b@upper c5:c@upper d3:d@upper d5:e@upper e3:f@upper e4:g@upper e5:h@upper';
    const base = on(`d4:king@upper/hero ${ring}`, 'd4');
    const thief = on(`d4:king@upper/hero:thief ${ring}`, 'd4');

    expect(isCornered(base.unit, base.board)).toBe(true);
    expect(isCornered(thief.unit, thief.board)).toBe(false);
    expect(names(escapesOf(thief.unit, thief.board))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
  });

  // PRD §4.4: three melee units close the five escapes without reaching h5.
  const CORNERED = 'h5:hero@upper f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1';

  it('is nowhere to go, and not in check', () => {
    const { board, unit } = on(CORNERED, 'h5');

    expect(escapesOf(unit, board).isEmpty()).toBe(true);
    expect(isInCheck(unit, board)).toBe(false);
    expect(isCornered(unit, board)).toBe(true);
  });

  it('is not the same thing as check', () => {
    const { board, unit } = on(`${CORNERED} h2:archer@lower/ray:4:n`, 'h5');

    expect(isInCheck(unit, board)).toBe(true);
    expect(isCornered(unit, board)).toBe(false); // in check, so not merely cornered
  });

  it('is neither when there is room', () => {
    const { board, unit } = on('d4:hero@upper', 'd4');

    expect(isInCheck(unit, board)).toBe(false);
    expect(isCornered(unit, board)).toBe(false);
  });

  it('happens to a hero walled in by his own camp', () => {
    const { board, unit } = on('a1:hero@upper a2:x@upper b1:y@upper b2:z@upper', 'a1');
    expect(isCornered(unit, board)).toBe(true);
  });
});

describe('what it refuses', () => {
  // The whole message, every time. Matching /hero does not stand.../ used to
  // pass by coincidence: `hero` was the unit's id, not a word of the message.
  const NOT_HERE = (id: string, square: string) =>
    `unit ${id} does not stand on this board: nothing of that name is on ${square}`;

  it('refuses a hero read off another board', () => {
    const { unit } = on('h5:scout@upper', 'h5');
    const elsewhere = at('d4:someone@lower');

    expect(() => isInCheck(unit, elsewhere)).toThrow(NOT_HERE('scout', 'h5'));
    expect(() => escapesOf(unit, elsewhere)).toThrow(NOT_HERE('scout', 'h5'));
    expect(() => isCornered(unit, elsewhere)).toThrow(NOT_HERE('scout', 'h5'));
  });

  it('refuses a hero whose square now holds someone else', () => {
    const { unit } = on('h5:scout@upper', 'h5');
    const taken = at('h5:usurper@lower');

    expect(() => isInCheck(unit as Unit, taken)).toThrow(NOT_HERE('scout', 'h5'));
  });

  it('refuses a hero whose square is not a square of the board', () => {
    // The refusal comes from Board.unitAt, not from check.ts — but all three
    // entry points must keep it, so all three are named here.
    const nowhere: Unit = { id: 'hero', side: UPPER, square: 99 };
    const board = at('h5:someone@lower');

    expect(() => isInCheck(nowhere, board)).toThrow(/not a square: 99/);
    expect(() => escapesOf(nowhere, board)).toThrow(/not a square: 99/);
    expect(() => isCornered(nowhere, board)).toThrow(/not a square: 99/);
  });
});
