import { describe, expect, it } from 'vitest';
import { LOWER, type Side, UPPER, parsePosition, squareFromName, squareName } from '../board';
import {
  AWAY_FROM_ENEMIES,
  EMPTY,
  ENEMY,
  FRIEND,
  FROM_HERO,
  HERO,
  HAS_GROUND,
  HOME_ZONE,
  MINION,
  MUSTS,
  ROLES,
  SQUARE,
  UNCONTROLLED,
  UNIT,
  WHATS,
  WHOSES,
  squaresFor,
  squaresOfZone,
} from './target';
import { type Zone } from './effect';

/**
 * Written in clear, never read back from the code under test. The depth of a
 * home zone is the PRD's two; every other figure here is the position's.
 */
const DEPTH = 2;
const s = squareFromName;
const names = (set: { squares(): number[] }) => set.squares().map(squareName);
const on = (position: string, side: Side = LOWER, chosen: string[] = []) => ({
  board: parsePosition(position),
  side,
  chosen: chosen.map(s),
  homeZoneDepth: DEPTH,
});

/** A lower hero on d4, a friend on d5, two enemies: a minion on f4 and the upper hero on d8. */
const BOARD = 'd4:king@lower/hero d5:guard@lower e6:orc@upper f4:archer@upper d8:queen@upper/hero';

describe('the words a choice is written with', () => {
  it('are these, and no others', () => {
    expect([...WHATS]).toEqual(['square', 'unit']);
    expect([...WHOSES]).toEqual(['friend', 'enemy']);
    expect([...ROLES]).toEqual(['hero', 'minion']);
    expect([...MUSTS]).toEqual(['empty', 'uncontrolled', 'homeZone', 'awayFromEnemies', 'hidesNothing', 'hasGround', 'protectsNobody']);
  });
});

describe('what a choice allows', () => {
  it('takes every square of the board when nothing narrows it — the hero\'s own square included', () => {
    const allowed = squaresFor({ what: SQUARE }, on(BOARD));

    expect(allowed.size()).toBe(64);
    // Nothing is set aside by hand: a card that must not name his square says
    // `empty`, and a card that exchanges two of your units has to name him.
    expect(allowed.has(s('d4'))).toBe(true);
  });

  it('counts the range from the hero, in hero steps', () => {
    const allowed = squaresFor({ what: SQUARE, range: 1 }, on(BOARD));

    expect(names(allowed)).toEqual(['c3', 'd3', 'e3', 'c4', 'd4', 'e4', 'c5', 'd5', 'e5']);
  });

  it('takes only squares a unit stands on when asked for a unit', () => {
    expect(names(squaresFor({ what: UNIT }, on(BOARD)))).toEqual(['d4', 'f4', 'd5', 'e6', 'd8']);
  });

  it('tells friend from enemy, from the point of view of the side asking', () => {
    expect(names(squaresFor({ what: UNIT, whose: FRIEND }, on(BOARD)))).toEqual(['d4', 'd5']); // his own hero is a friend
    expect(names(squaresFor({ what: UNIT, whose: ENEMY }, on(BOARD)))).toEqual(['f4', 'e6', 'd8']);
    // The same board, asked by the other camp: friend and enemy change hands.
    expect(names(squaresFor({ what: UNIT, whose: FRIEND }, on(BOARD, UPPER)))).toEqual(['f4', 'e6', 'd8']);
  });

  it('tells hero from minion', () => {
    expect(names(squaresFor({ what: UNIT, role: HERO }, on(BOARD)))).toEqual(['d4', 'd8']); // both of them
    expect(names(squaresFor({ what: UNIT, whose: ENEMY, role: HERO }, on(BOARD)))).toEqual(['d8']);
    expect(names(squaresFor({ what: UNIT, whose: ENEMY, role: MINION }, on(BOARD)))).toEqual(['f4', 'e6']);
  });

  it('counts the range from a choice already made, not from the hero', () => {
    // From the friend on d5, one square — a ring around d5, not around d4.
    const allowed = squaresFor({ what: SQUARE, from: 0, range: 1 }, on(BOARD, LOWER, ['d5']));

    expect(names(allowed)).toEqual(['c4', 'd4', 'e4', 'c5', 'd5', 'e5', 'c6', 'd6', 'e6']);
  });

  it('counts from the hero whether the card says so or leaves it out', () => {
    const written = squaresFor({ what: SQUARE, from: FROM_HERO, range: 1 }, on(BOARD));
    const silent = squaresFor({ what: SQUARE, range: 1 }, on(BOARD));

    expect(names(written)).toEqual(names(silent));
    expect(names(written)).toEqual(['c3', 'd3', 'e3', 'c4', 'd4', 'e4', 'c5', 'd5', 'e5']);
  });

  it('works with no choice made at all — nothing has to be passed', () => {
    const allowed = squaresFor({ what: UNIT, whose: ENEMY, range: 4 }, {
      board: parsePosition(BOARD),
      side: LOWER,
      homeZoneDepth: DEPTH,
    });

    expect(names(allowed)).toEqual(['f4', 'e6', 'd8']);
  });

  it('refuses to count from a choice that has not been made — that is a card written wrong', () => {
    expect(() => squaresFor({ what: SQUARE, from: 1, range: 1 }, on(BOARD))).toThrow(
      new RangeError('a choice counts from choice 1, which has not been made'),
    );
  });

  it('ignores obstacles unless sight is asked for', () => {
    // The file of d4: the enemy hero on d8, four steps up, nothing between.
    const clear = 'd4:king@lower/hero f4:archer@upper d8:queen@upper/hero';
    expect(squaresFor({ what: UNIT, whose: ENEMY, range: 4, sight: true }, on(clear)).has(s('d8'))).toBe(true);

    // A wall on d6 closes the line — but only for a choice that asks for sight.
    const walled = `${clear} d6:blocks-all+blocks-sight`;
    expect(squaresFor({ what: UNIT, whose: ENEMY, range: 4 }, on(walled)).has(s('d8'))).toBe(true);
    expect(squaresFor({ what: UNIT, whose: ENEMY, range: 4, sight: true }, on(walled)).has(s('d8'))).toBe(false);

    // And a body closes it just as well, friend or enemy: the guard on d5.
    const guarded = `${clear} d5:guard@lower`;
    expect(squaresFor({ what: UNIT, whose: ENEMY, range: 4, sight: true }, on(guarded)).has(s('d8'))).toBe(false);
  });

  it('asks for a straight line when it asks for sight — a knight-jump away is not on one', () => {
    // e6 is neither on a file, a rank nor a diagonal of d4.
    expect(squaresFor({ what: UNIT, whose: ENEMY, range: 4 }, on(BOARD)).has(s('e6'))).toBe(true);
    expect(squaresFor({ what: UNIT, whose: ENEMY, range: 4, sight: true }, on(BOARD)).has(s('e6'))).toBe(false);
  });
});

describe('the conditions a square must meet', () => {
  it('empty — nobody on it, and the ground does not bar the side', () => {
    const allowed = squaresFor({ what: SQUARE, range: 1, must: [EMPTY] }, on(BOARD));
    expect(names(allowed)).toEqual(['c3', 'd3', 'e3', 'c4', 'e4', 'c5', 'e5']); // d5 holds the guard

    // Ground that bars the lower camp closes c4 for it, and not for the other.
    const barred = `${BOARD} c4:blocks-lower`;
    expect(squaresFor({ what: SQUARE, range: 1, must: [EMPTY] }, on(barred)).has(s('c4'))).toBe(false);
  });

  it('uncontrolled — the enemy holds it, on the board as it stands', () => {
    // An upper archer on d7 shooting south: it holds d6 and d5, and the hero on
    // d4 stops the ray. Nobody is leaving, so d3 behind him counts as free.
    const position = 'd4:king@lower/hero d7:archer@upper/ray:4:s d8:queen@upper/hero';
    const allowed = squaresFor({ what: SQUARE, range: 1, must: [UNCONTROLLED] }, on(position));

    expect(allowed.has(s('d5'))).toBe(false);
    expect(allowed.has(s('d3'))).toBe(true);
  });

  it('uncontrolled — read without whoever is leaving, as escapes are (PRD 4.2)', () => {
    // The same position, told that the hero on d4 is about to leave: the ray he
    // blocks reopens, so d3 behind him is NOT free after all.
    const position = 'd4:king@lower/hero d7:archer@upper/ray:4:s d8:queen@upper/hero';
    const leaving = { board: parsePosition(position), side: LOWER as Side, homeZoneDepth: DEPTH, leaving: s('d4') };
    const allowed = squaresFor({ what: SQUARE, range: 1, must: [UNCONTROLLED] }, leaving);

    expect(allowed.has(s('d3'))).toBe(false);
    expect(allowed.has(s('c3'))).toBe(true);
  });

  it('homeZone — the two ranks of the side asking', () => {
    const lower = squaresFor({ what: SQUARE, must: [HOME_ZONE] }, on(BOARD));
    const upper = squaresFor({ what: SQUARE, must: [HOME_ZONE] }, on(BOARD, UPPER));

    expect(lower.size()).toBe(16);
    expect(lower.has(s('h2'))).toBe(true);
    expect(lower.has(s('h3'))).toBe(false);
    expect(upper.has(s('h7'))).toBe(true);
    expect(upper.has(s('h2'))).toBe(false);
  });

  it('awayFromEnemies — strictly farther from EVERY enemy than the square left behind', () => {
    // The hero on d4; enemies on e6, f4 and d8. Only the squares that put more
    // distance between him and all three at once.
    const allowed = squaresFor({ what: SQUARE, range: 1, must: [AWAY_FROM_ENEMIES] }, on(BOARD));

    expect(names(allowed)).toEqual(['c3']);
    // c4 is farther from f4, no farther from d8: not away from every enemy.
    expect(allowed.has(s('c4'))).toBe(false);
  });

  it('takes all the conditions at once, not one of them', () => {
    const both = squaresFor({ what: SQUARE, range: 1, must: [EMPTY, AWAY_FROM_ENEMIES] }, on(BOARD));
    expect(names(both)).toEqual(['c3']);

    // A body on c3, and the same choice allows nothing at all.
    expect(squaresFor({ what: SQUARE, range: 1, must: [EMPTY, AWAY_FROM_ENEMIES] }, on(`${BOARD} c3:pike@lower`)).isEmpty()).toBe(
      true,
    );
  });
});

describe('what it refuses', () => {
  it('needs a hero on the board for the side asking', () => {
    expect(() => squaresFor({ what: SQUARE }, on('d4:king@lower d8:queen@upper/hero'))).toThrow(
      'lower has no hero: mark one unit with /hero',
    );
  });
});

describe('a choice counted from the piece itself (3.7)', () => {
  it('never allows the piece: a square is not its own neighbour', () => {
    const board = parsePosition('c2:herald@lower/move-1 c1:pike@lower/cross:1 e1:king@lower/hero e8:queen@upper/hero');
    const allowed = squaresFor(
      { what: 'unit', whose: 'friend', from: 'self', range: 1 },
      { board, side: LOWER, homeZoneDepth: 2, self: squareFromName('c2') },
    );

    expect(allowed.squares().map(squareName).sort()).toEqual(['c1']);
  });

  it('stops on an error when nobody is setting a power off', () => {
    // A guard, not a refusal: only a power counts from a piece, and a power
    // always says which. A caller that forgot is a caller with a bug.
    const board = parsePosition('c2:herald@lower/move-1 e1:king@lower/hero e8:queen@upper/hero');

    expect(() =>
      squaresFor({ what: 'unit', from: 'self', range: 1 }, { board, side: LOWER, homeZoneDepth: 2 }),
    ).toThrow('a choice counts from the piece');
  });
});


describe('a choice counted from the event (3.10)', () => {
  const BOARD = 'c2:stump@lower/cross:1 c3:orc@upper e1:king@lower/hero e8:queen@upper/hero';

  it('allows the square the thing happened on, and that one alone', () => {
    // How a trigger filters: `range: 0` from the event allows the one square,
    // and the rest of the choice decides whether the trigger goes off at all.
    const allowed = squaresFor(
      { what: 'unit', whose: 'enemy', role: 'minion', from: 'event', range: 0 },
      { board: parsePosition(BOARD), side: LOWER, homeZoneDepth: 2, event: squareFromName('c3') },
    );

    expect(allowed.squares().map(squareName)).toEqual(['c3']);
  });

  it('allows it even when it is the listener’s own square — unlike `self`', () => {
    // `self` excludes the piece it counts from; the event's square is exactly
    // what a trigger wants, so nothing is taken out of it.
    const allowed = squaresFor(
      { what: 'square', from: 'event', range: 0 },
      { board: parsePosition(BOARD), side: LOWER, homeZoneDepth: 2, event: squareFromName('c2'), self: squareFromName('c2') },
    );

    expect(allowed.squares().map(squareName)).toEqual(['c2']);
  });

  it('stops on an error when nothing is going off', () => {
    // A guard, not a refusal: only a trigger counts from an event, and the
    // validator refuses every card that tries. A caller that gets here has a bug.
    expect(() =>
      squaresFor({ what: 'unit', from: 'event', range: 1 }, { board: parsePosition(BOARD), side: LOWER, homeZoneDepth: 2 }),
    ).toThrow('a choice counts from the event');
  });

  it('stops on an error when it counts from a choice nobody has made', () => {
    // Passing no `chosen` at all is the same as passing an empty list: a choice
    // that counts from the first one has nothing to count from.
    expect(() =>
      squaresFor({ what: 'square', from: 0, range: 1 }, { board: parsePosition(BOARD), side: LOWER, homeZoneDepth: 2 }),
    ).toThrow('a choice counts from choice 0, which has not been made');
  });
});

/**
 * **What a zone touches** (3.11). Measured here, on the function itself:
 * `squaresOfZone` lives in this file, and a test belongs beside what it tests
 * *(moved here on the 2026-10-12, after a review said the address was wrong)*.
 */
describe('the squares a zone touches', () => {
  const touched = (zone: Zone, around: string, position = BOARD, side: Side = LOWER) =>
    names(squaresOfZone(zone, s(around), on(position, side)));

  it('a star of range 1 covers nine squares — the one handed in and its eight neighbours', () => {
    expect(touched({ what: SQUARE, shape: 'star', range: 1 }, 'd4')).toEqual([
      'c3',
      'd3',
      'e3',
      'c4',
      'd4',
      'e4',
      'c5',
      'd5',
      'e5',
    ]);
  });

  it('a star of range 2 covers SEVENTEEN, not twenty-five', () => {
    // Eight rays of two squares, and the one in the middle. A five-by-five
    // block would be 25 — and that is what the story claimed before a review
    // measured it.
    expect(touched({ what: SQUARE, shape: 'star', range: 2 }, 'd4')).toHaveLength(17);
  });

  it('a cross of range 1 covers FIVE', () => {
    expect(touched({ what: SQUARE, shape: 'cross', range: 1 }, 'd4')).toEqual(['d3', 'c4', 'd4', 'e4', 'd5']);
  });

  it('is cut by the edge of the board', () => {
    expect(touched({ what: SQUARE, shape: 'star', range: 1 }, 'a1')).toEqual(['a1', 'b1', 'a2', 'b2']);
  });

  it('NOTHING STOPS IT: a unit in the way does not shorten the zone', () => {
    // **Pure geometry** — the claim the story, the glossary and
    // `Docs/moteur/reference.md` all make, and which nothing held until this
    // test. An effect does not travel to its square, it touches it. A guard
    // stands on d5, which stops rays; d6, right behind him, is still touched.
    //
    // Only a zone of range 2 or more can show it: at range 1 there is nothing
    // "in between". No card of the game has one yet.
    const zone: Zone = { what: SQUARE, shape: 'star', range: 2 };

    expect(touched(zone, 'd4')).toContain('d5');
    expect(touched(zone, 'd4')).toContain('d6');
    // And the same ray stops at the guard when the real board IS read — which
    // is what `sight` on a choice does, and what a zone must not do.
    expect(names(squaresFor({ what: SQUARE, from: FROM_HERO, range: 2, sight: true }, on(BOARD)))).not.toContain('d6');
  });

  it('filters with its own words, which are a choice’s words', () => {
    const around = (zone: Zone) => touched(zone, 'd4');

    // The friends of the square, the hero included: the Bark.
    expect(around({ what: UNIT, shape: 'star', range: 1, whose: FRIEND })).toEqual(['d4', 'd5']);
    // Its minions only: the hero is left out.
    expect(around({ what: UNIT, shape: 'star', range: 1, whose: FRIEND, role: MINION })).toEqual(['d5']);
    // The free squares: the Grove of woods.
    expect(around({ what: SQUARE, shape: 'star', range: 1, must: [EMPTY] })).toEqual(['c3', 'd3', 'e3', 'c4', 'e4', 'c5', 'e5']);
  });

  it('always holds the square handed in, even when the shape reaches nothing', () => {
    // `nothing` is a real shape of the engine. The validator refuses it on a
    // zone — a single square is written with no zone at all — but the geometry
    // answers anyway, and it answers with that square.
    expect(touched({ what: SQUARE, shape: 'nothing', range: 1 }, 'd4')).toEqual(['d4']);
  });
});

/**
 * **Which terrain a card means** (3.16). The engine compares the word a card
 * prints to the word written on the terrain, and does nothing else with it.
 */
describe('a choice that names a terrain', () => {
  const GROUND = 'c4:name-wood+blocks-sight d4:name-fortress+protects e4:blocks-sight f4:name-wood+blocks-sight';
  const allowed = (name: string | undefined, must: string[] = [HAS_GROUND]) =>
    names(
      squaresFor(
        { what: SQUARE, must: must as never, ...(name === undefined ? {} : { name }) },
        on(`${GROUND} ${BOARD}`),
      ),
    );

  it('narrows to the squares carrying a terrain of that name', () => {
    expect(allowed('wood')).toEqual(['c4', 'f4']);
    expect(allowed('fortress')).toEqual(['d4']);
  });

  it('leaves out a terrain written with NO name', () => {
    // e4 carries terrain and no name: every square written before 3.16 does.
    expect(allowed('wood')).not.toContain('e4');
    expect(allowed('fortress')).not.toContain('e4');
  });

  it('names a word the game has never seen, and finds nothing', () => {
    // The engine keeps no list: it compares, and nothing matches.
    expect(allowed('swamp')).toEqual([]);
  });

  it('takes any terrain when it names none — which is every card before 3.16', () => {
    expect(allowed(undefined)).toEqual(['c4', 'd4', 'e4', 'f4']);
  });

  it('compares LETTER FOR LETTER, capitals and all', () => {
    // A name is data, and the engine compares it the way it compares a colour:
    // `Wood` is not `wood`. Nothing refuses a capital — a card may print any
    // word — so this is written down rather than left to whoever reads the
    // code next *(settled while answering review 3.16, minor 8)*.
    expect(allowed('Wood')).toEqual([]);
    expect(allowed('WOOD')).toEqual([]);
    expect(allowed('wood')).toEqual(['c4', 'f4']);
  });
});

/**
 * **La couleur qu'un choix exige** (4.7) — quatre formes, et l'utilisateur a
 * demandé les quatre le 2026-12-09 : une couleur nommée, **`same`** (ma
 * couleur), **`other`** (une autre), et la clé absente, qui veut dire
 * n'importe laquelle.
 *
 * ⚠️ **Les couleurs sont sur la PIÈCE**, écrites quand on la pose, et `acts`
 * porte celles de ce qui agit — la carte jouée, ou la carte de la pièce qui se
 * sert de son pouvoir.
 */
describe('the colour a choice asks for (4.7)', () => {
  /** Un arbre vert, un piquier blanc, et un corps sans couleur — plus les deux héros. */
  const TINTS =
    'd4:king@lower/hero c4:tree@lower/color-green e4:pike@lower/color-white f4:slab@lower d8:queen@upper/hero';
  const reached = (color: string | undefined, acts: readonly string[] = []) =>
    names(
      squaresFor(
        { what: UNIT, whose: FRIEND, role: MINION, from: FROM_HERO, range: 3, ...(color === undefined ? {} : { color }) },
        { ...on(TINTS), acts },
      ),
    );

  it('names a colour, and only pieces wearing it answer', () => {
    expect(reached('green')).toEqual(['c4']);
    expect(reached('white')).toEqual(['e4']);
    // Le cas témoin : sans la clé, les trois répondent — donc c'est bien la
    // couleur qui filtre, et non la portée ou le camp.
    expect(reached(undefined)).toEqual(['c4', 'e4', 'f4']);
  });

  it('names a colour nobody wears, and reaches nothing', () => {
    expect(reached('black')).toEqual([]);
  });

  it('`same` is MY colour — shares at least one with what is acting', () => {
    expect(reached('same', ['green'])).toEqual(['c4']);
    expect(reached('same', ['white'])).toEqual(['e4']);
    // **Une carte à deux couleurs touche les deux** — la décision de
    // l'utilisateur : *« elle pourra affecter toutes les couleurs dont elle est
    // composée »*. Donc partager UNE couleur suffit.
    expect(reached('same', ['green', 'white'])).toEqual(['c4', 'e4']);
  });

  it('`other` is another colour — shares none with what is acting', () => {
    expect(reached('other', ['green'])).toEqual(['e4']);
    expect(reached('other', ['white'])).toEqual(['c4']);
    // Et une carte bicolore ne trouve personne d'autre ici : les deux pièces
    // colorées partagent chacune une de ses couleurs.
    expect(reached('other', ['green', 'white'])).toEqual([]);
  });

  /**
   * ⚠️ **Une pièce sans couleur n'est NI `same` NI `other`**, et c'est une
   * décision, pas un accident : le héros ne vient d'aucune carte, donc il n'en
   * porte aucune. Sans cette règle, `other` — *« elle ne partage aucune
   * couleur avec moi »* — serait **vrai du héros**, et le pouvoir d'une
   * créature se mettrait à viser le héros adverse sans que personne l'ait voulu.
   */
  it('matches a colourless piece with NEITHER `same` NOR `other`', () => {
    // `f4:slab` ne porte aucune couleur, et il est le témoin : il répond quand
    // la clé est absente, et à aucune des deux formes réservées.
    expect(reached(undefined)).toContain('f4');
    expect(reached('same', ['green'])).not.toContain('f4');
    expect(reached('other', ['green'])).not.toContain('f4');
  });

  it('matches nobody at all when what is acting has no colour either', () => {
    // Le héros en est le cas : son pouvoir ne porte aucune couleur, donc ni
    // `same` ni `other` ne désignent personne.
    expect(reached('same')).toEqual([]);
    expect(reached('other')).toEqual([]);
  });

  it('matches nobody when nothing says WHAT is acting at all', () => {
    // ⚠️ **`acts` absent, et non vide** : c'est ce que reçoit tout appelant qui
    // ne s'en sert pas — l'écran qui allume les cases d'une carte sans couleur,
    // et les deux zones d'un effet. La réponse doit être la même que pour une
    // liste vide, sans quoi une carte à couleur se comporterait autrement selon
    // qui l'interroge.
    const asked = (color: string) =>
      names(squaresFor({ what: UNIT, whose: FRIEND, role: MINION, from: FROM_HERO, range: 3, color }, on(TINTS)));

    expect(asked('same')).toEqual([]);
    expect(asked('other')).toEqual([]);
    // Le témoin : une couleur nommée, elle, répond sans rien savoir de ce qui agit.
    expect(asked('green')).toEqual(['c4']);
  });

  it('asks nothing of a square — a square has no colour', () => {
    // Le validateur refuse la clé sur un choix de case ; le moteur, lui, ne la
    // lit tout simplement pas, et c'est ce qui le garde sans surprise.
    const squares = names(
      squaresFor({ what: SQUARE, from: FROM_HERO, range: 1, color: 'green' } as never, { ...on(TINTS), acts: ['green'] }),
    );

    expect(squares.length).toBeGreaterThan(0);
  });
});
