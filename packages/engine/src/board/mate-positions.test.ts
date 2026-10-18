import { describe, expect, it } from 'vitest';

import { Board, LOWER, UPPER, type Unit } from './board';
import { escapesOf, isCornered, isInCheck } from './check';
import { type Coverage } from './coverage';
import { DIRECTIONS, neighbors } from './geometry';
import { parsePosition } from './notation';
import { squareFromName, squareName } from './square';

/**
 * Mate, position by position.
 *
 * **Mate is read on the position.** At the attacker's turn the defender is
 * passive — he does not block, does not kill, does not play a card, because it
 * is not his turn. So mate is: the hero is in check, and no neighbouring square
 * is open. Exactly chess. (PRD 4.3, the box dated 2026-09-12.) A reactive spell
 * will one day give him an option back, and that is the only difference this
 * game will have with chess; it does not exist yet.
 *
 * **Every mate here comes with a near miss: the same position with ONE thing
 * changed, which is no longer a mate.** A battery that only shows mates does
 * not prove the engine can tell one from the other — it would pass just as well
 * if `escapesOf` never returned a square. The pair is what makes each entry
 * worth writing.
 *
 * Every position is written in the notation of story 1.5, so it can be pasted
 * straight into `npm run show-board escapes <square> "<position>"` and looked
 * at. The hero is always UPPER, the units against him LOWER.
 */

/** The same position with one thing changed, and what that opens up. */
type NearMiss = {
  /** The position, carrying the one change. */
  readonly position: string;
  /** Exactly the squares that open up. Never empty — that is the point. */
  readonly escapesReopened: readonly string[];
  readonly stillInCheck: boolean;
};

type Entry = {
  /** What this entry proves that no other one does. */
  readonly what: string;
  readonly hero: string;
  readonly position: string;
  readonly inCheck: boolean;
  /** Squares left to flee to. Empty, with `inCheck`, is what makes it a mate. */
  readonly escapesLeft: readonly string[];
  /**
   * Absent for the single entry whose point is the reverse — that two units
   * cannot mate at the centre. A test below holds that it stays the only one.
   */
  readonly nearMiss?: NearMiss;
};

/**
 * Three entries share the same mate on purpose — it is the reference mate of
 * PRD 4.5 — and each misses it a different way: the archer steps back, the
 * archer loses a point of range, the archer turns round. What has to be
 * different from one entry to the next is the **pair**, not the mate.
 */
const REFERENCE_MATE = 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n';

const ENTRIES: readonly Entry[] = [
  {
    what: 'PRD 4.5 — mate in two units against the edge, neither of them adjacent',
    hero: 'h5',
    position: REFERENCE_MATE,
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      // One square back and his four steps stop on the hero: h6 is out of reach.
      position: 'h5:hero@upper f5:melee@lower/star:1 h1:archer@lower/ray:4:n',
      escapesReopened: ['h6'],
      stillInCheck: true,
    },
  },
  {
    what: 'PRD 5.2 — the last square is closed by his OWN guard, which mates every hero EXCEPT the thief',
    hero: 'h5',
    position:
      'h5:hero@upper g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1',
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      // h6 is held by nobody: it was closed only because a friend stood there.
      // Take the guard away and the square opens for anyone. The thief does
      // not need him taken away — he swaps places with him — and that is the
      // second half of the rule, class by class, further down.
      position: 'h5:hero@upper g5:guard1@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1',
      escapesReopened: ['h6'],
      stillInCheck: true,
    },
  },
  {
    what: 'in the corner a single adjacent unit is enough — three neighbours, all its own',
    hero: 'a1',
    position: 'a1:hero@upper b2:melee@lower/star:1',
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      position: 'a1:hero@upper c3:melee@lower/star:1',
      escapesReopened: ['a2', 'b1'],
      stillInCheck: false,
    },
  },
  {
    what: 'in the centre eight neighbours — the same two units are not enough',
    hero: 'd4',
    position: 'd4:hero@upper c3:m1@lower/star:1 e5:m2@lower/star:1',
    inCheck: true,
    escapesLeft: ['c5', 'e3'],
  },
  {
    what: 'range, one step short — the same archer on the same square',
    hero: 'h5',
    position: REFERENCE_MATE,
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      position: 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:3:n',
      escapesReopened: ['h6'],
      stillInCheck: true,
    },
  },
  {
    what: 'facing — the same archer on the same square, turned round',
    hero: 'h5',
    position: REFERENCE_MATE,
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      position: 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:s',
      escapesReopened: ['h4', 'h6'],
      stillInCheck: false,
    },
  },
  {
    what: 'a body stepping onto the line of fire cuts the ray',
    hero: 'h5',
    position: 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n g3:body@lower',
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      position: 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n h3:body@lower',
      escapesReopened: ['h4', 'h6'],
      stillInCheck: false,
    },
  },
  {
    what: 'occupied is not controlled — three bodies with no reach at all close three squares',
    hero: 'h5',
    position: 'h5:hero@upper h2:archer@lower/ray:4:n g4:a@lower g5:b@lower g6:c@lower',
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      position: 'h5:hero@upper h2:archer@lower/ray:4:n g4:a@lower g5:b@lower g7:c@lower',
      escapesReopened: ['g6'],
      stillInCheck: true,
    },
  },
  {
    what: 'ground that bars his side closes a square, his own fortress does not',
    hero: 'h5',
    position:
      'h5:hero@upper h2:archer@lower/ray:3:n g4:a@lower g5:b@lower g6:c@lower h6:blocks-upper',
    inCheck: true,
    escapesLeft: [],
    nearMiss: {
      position:
        'h5:hero@upper h2:archer@lower/ray:3:n g4:a@lower g5:b@lower g6:c@lower h6:blocks-lower',
      escapesReopened: ['h6'],
      stillInCheck: true,
    },
  },
  {
    what: 'PRD 4.4 — cornered: nowhere to go and NOT in check, which is not a mate',
    hero: 'h5',
    position: 'h5:hero@upper f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1',
    inCheck: false,
    escapesLeft: [],
    nearMiss: {
      position: 'h5:hero@upper f5:a@lower/star:1 g2:b@lower/star:1 g7:c@lower/star:1',
      escapesReopened: ['h4'],
      stillInCheck: false,
    },
  },
];

const ENTRIES_WRITTEN_DOWN = 10;

/** The unit standing there, on the board that text describes. */
const read = (text: string, square: string): { board: Board; hero: Unit } => {
  const board = parsePosition(text);
  const hero = board.unitAt(squareFromName(square));
  if (hero === undefined) throw new Error(`no hero on ${square} in "${text}"`);
  return { board, hero };
};

const escapesFrom = (text: string, square: string): string[] => {
  const { board, hero } = read(text, square);
  return escapesOf(hero, board).squares().map(squareName).sort();
};

describe('the battery itself', () => {
  it('has the ten entries it says it has', () => {
    expect(ENTRIES).toHaveLength(ENTRIES_WRITTEN_DOWN);
  });

  it('never checks the same pair twice', () => {
    // Comparing the `what` sentences would not do: ten copies of one position
    // under ten different sentences would pass. What has to be different is
    // the pair — the mate AND the near miss beside it. Three entries share the
    // reference mate of PRD 4.5, and that is deliberate: they miss it three
    // different ways.
    const pairs = ENTRIES.map((entry) => `${entry.position} || ${entry.nearMiss?.position ?? ''}`);

    expect(new Set(pairs).size).toBe(ENTRIES_WRITTEN_DOWN);
  });

  it('says once what each entry proves', () => {
    expect(new Set(ENTRIES.map((entry) => entry.what)).size).toBe(ENTRIES_WRITTEN_DOWN);
  });

  it('has exactly one entry without a near miss, and it is the centre one', () => {
    // Writing a mate with no near miss beside it is how a battery goes hollow.
    // One entry is allowed it, because its point IS that it is not a mate.
    const alone = ENTRIES.filter((entry) => entry.nearMiss === undefined);

    expect(alone.map((entry) => entry.hero)).toEqual(['d4']);
  });

  it('has a near miss that really reopens something, every time', () => {
    // `escapesReopened` travels inside `nearMiss`, so it cannot be forgotten.
    // Empty would mean the near miss is a mate too, and the entry would prove
    // the opposite of what it promises.
    for (const entry of ENTRIES) {
      if (entry.nearMiss === undefined) continue;
      expect(entry.nearMiss.escapesReopened.length, entry.what).toBeGreaterThan(0);
    }
  });
});

describe('the position, as written', () => {
  it.each(ENTRIES.map((entry) => [entry.what, entry] as const))('%s', (_what, entry) => {
    const { board, hero } = read(entry.position, entry.hero);

    expect(isInCheck(hero, board), entry.position).toBe(entry.inCheck);
    expect(escapesFrom(entry.position, entry.hero), entry.position).toEqual([...entry.escapesLeft]);
    // Cornered is nowhere to go AND no threat — the state PRD 4.4 asks to
    // announce as loudly as a check. Naming the function here is what stops
    // entry 10 from proving "cornered" through its two halves only.
    expect(isCornered(hero, board), entry.position).toBe(
      !entry.inCheck && entry.escapesLeft.length === 0,
    );
  });
});

describe('the same position, with the one thing that changes it', () => {
  const missed = ENTRIES.filter((entry) => entry.nearMiss !== undefined);

  it.each(missed.map((entry) => [entry.what, entry.nearMiss as NearMiss, entry.hero] as const))(
    '%s',
    (_what, nearMiss, hero) => {
      const { board, hero: unit } = read(nearMiss.position, hero);

      // The exact list, not "at least one". A near miss built wrong, that opens
      // three squares instead of one, would pass "at least one" for ever.
      expect(escapesFrom(nearMiss.position, hero), nearMiss.position).toEqual([
        ...nearMiss.escapesReopened,
      ]);
      expect(isInCheck(unit, board), nearMiss.position).toBe(nearMiss.stillInCheck);
      expect(isCornered(unit, board), nearMiss.position).toBe(false);
    },
  );

  it('always ends up somewhere the hero could really be put', () => {
    for (const entry of missed) {
      const { board, hero } = read((entry.nearMiss as NearMiss).position, entry.hero);
      for (const escape of escapesOf(hero, board).squares()) {
        expect(() =>
          board.withoutUnit(hero.square).withUnit({ ...hero, square: escape }),
        ).not.toThrow();
      }
    }
  });
});

/**
 * The criterion of Epic 2, from PRD 5.2: this position is a mate for four of
 * the six heroes — and **not** for the Thief, who has h6 left because he swaps
 * places with his own guard, nor for the **Mage**, who has h7: he teleports
 * two squares and jumps clean over that same guard (3.17).
 *
 * Written class by class, in clear, so that wiring a hook onto the wrong
 * question shows: the Warrior's charge is NOT an escape, and adding the
 * friends' squares BEFORE taking the held ones away would open g5.
 *
 * **Each of the two traits costs the attacker exactly one more unit**, and the
 * two tests below measure it rather than assert it.
 */
describe('the criterion of Epic 2 — PRD 5.2, class by class', () => {
  const guards = 'g5:guard1@upper h6:guard2@upper';
  const attackers = 'h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1';
  const position = (crown: string, more = '') => `h5:hero@upper/${crown} ${guards} ${attackers} ${more}`.trim();

  it.each([['hero'], ['hero:warrior'], ['hero:hunter'], ['hero:priest'], ['hero:druid']])(
    'is a mate for %s',
    (crown) => {
      const { board, hero } = read(position(crown), 'h5');

      expect(isInCheck(hero, board)).toBe(true);
      expect(escapesFrom(position(crown), 'h5')).toEqual([]);
    },
  );

  it('is not a mate for the mage: he jumps over his own guard on h6 and lands on h7', () => {
    const { board, hero } = read(position('hero:mage'), 'h5');

    expect(isInCheck(hero, board)).toBe(true);
    expect(escapesFrom(position('hero:mage'), 'h5')).toEqual(['h7']);
  });

  it('mates the mage too, for one more unit — a melee on g8 holds h7', () => {
    expect(escapesFrom(position('hero:mage', 'g8:m3@lower/star:1'), 'h5')).toEqual([]);
  });

  it('is not a mate for the thief: h6 is his guard, and nobody holds it — g5 is his guard too, but f6 holds it', () => {
    const { board, hero } = read(position('hero:thief'), 'h5');

    expect(isInCheck(hero, board)).toBe(true);
    expect(escapesFrom(position('hero:thief'), 'h5')).toEqual(['h6']);
  });

  it('mates the thief too, for one more unit — a melee on g7 holds h6', () => {
    expect(escapesFrom(position('hero:thief', 'g7:m3@lower/star:1'), 'h5')).toEqual([]);
  });

  it('never opens a square held by the enemy for the thief, whoever stands on it', () => {
    // Every neighbour a friend, every neighbour held: nothing.
    const caged = 'h5:hero@upper/hero:thief g4:a@upper g5:b@upper g6:c@upper h4:d@upper h6:e@upper f5:m@lower/star:1 f3:n@lower/star:1 f7:o@lower/star:1 h2:p@lower/ray:4:n h8:q@lower/ray:4:s';
    expect(escapesFrom(caged, 'h5')).toEqual([]);
  });
});

/**
 * What a mate costs, depending on where the hero stands.
 *
 * PRD 4.5 ends on "it is the edge that kills", and PRD 4.4 says the strategic
 * arc of the game is to back the hero against it. Nobody had ever checked the
 * figure.
 *
 * The cheap mates are the ones where a unit stands **next to** the hero, and
 * they are worth nothing: he kills it, and the square it held is open again
 * (PRD 4.3 — he does not take its place, nobody moves by killing). What
 * counts is the net where **no unit is adjacent** — the one he cannot break.
 * Two shapes are allowed, and the figure is only true of those two: the melee
 * (star, range 1) and the archer (straight ray, range 4, eight facings).
 */
const MELEE: Coverage = { shape: 'star', range: 1 };
const ARCHER = (facing: (typeof DIRECTIONS)[number]): Coverage => ({
  shape: 'ray',
  range: 4,
  facing,
});
const PALETTE: readonly Coverage[] = [MELEE, ...DIRECTIONS.map(ARCHER)];

/** Whether some units of the other camp mate a hero standing there. */
const mates = (hero: Unit, units: ReadonlyArray<[number, Coverage]>): boolean => {
  let board = Board.empty().withUnit(hero);
  units.forEach(([square, coverage], i) => {
    board = board.withUnit({ id: `e${i}`, side: LOWER, square, coverage });
  });
  return isInCheck(hero, board) && escapesOf(hero, board).isEmpty();
};

/** Every square the hero cannot reach in one step, so cannot capture from. */
const outOfHisReach = (heroSquare: number): number[] => {
  const close = neighbors(heroSquare);
  return [...Array(64).keys()].filter((square) => square !== heroSquare && !close.has(square));
};

describe('what a mate costs, with no unit next to the hero', () => {
  const NETS: Array<[string, number, string, string]> = [
    ['in the corner', 2, 'a1', 'a1:hero@upper c1:melee@lower/star:1 a3:archer@lower/ray:4:s'],
    ['against the edge', 2, 'h5', 'h5:hero@upper g2:bow1@lower/ray:4:n h2:bow2@lower/ray:4:n'],
    [
      'in the centre',
      3,
      'd4',
      'd4:hero@upper c1:bow1@lower/ray:4:n d1:bow2@lower/ray:4:n e1:bow3@lower/ray:4:n',
    ],
  ];

  it.each(NETS)('%s it takes %i units — on %s', (_where, units, square, position) => {
    const { board, hero } = read(position, square);
    const close = neighbors(hero.square);

    expect(isInCheck(hero, board), position).toBe(true);
    expect(escapesFrom(position, square), position).toEqual([]);
    expect(board.units()).toHaveLength(units + 1); // the hero counts too
    for (const unit of board.units()) {
      if (unit.id !== hero.id) {
        expect(close.has(unit.square), `${unit.id} is next to him`).toBe(false);
      }
    }
  });

  it('is never one unit, at the corner or against the edge', () => {
    // The surprising half of the figure, and why the cheap mates do not count:
    // one unit CAN mate in the corner, but only by standing next to him, where
    // he kills it. Kept out of his reach, one is never enough.
    for (const where of ['a1', 'h5']) {
      const heroSquare = squareFromName(where);
      const hero: Unit = { id: 'hero', side: UPPER, square: heroSquare };

      for (const square of outOfHisReach(heroSquare)) {
        for (const coverage of PALETTE) {
          expect(mates(hero, [[square, coverage]]), `${squareName(square)} alone mates ${where}`).toBe(
            false,
          );
        }
      }
    }
  });

  it('is never two units in the centre — the one figure the PRD could not prove', () => {
    // 120 285 boards, about 300 ms. The first version of this story left the
    // search out, claiming it was too expensive; it was not, and the figure of
    // 3 written into PRD 4.5 had nothing holding it up.
    const heroSquare = squareFromName('d4');
    const hero: Unit = { id: 'hero', side: UPPER, square: heroSquare };
    const far = outOfHisReach(heroSquare);

    for (let i = 0; i < far.length; i++) {
      for (let j = i + 1; j < far.length; j++) {
        for (const first of PALETTE) {
          for (const second of PALETTE) {
            if (mates(hero, [[far[i] as number, first], [far[j] as number, second]])) {
              throw new Error(
                `two units mate d4: ${squareName(far[i] as number)} and ${squareName(far[j] as number)}`,
              );
            }
          }
        }
      }
    }
  });
});
