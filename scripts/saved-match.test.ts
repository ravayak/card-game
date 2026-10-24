import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { type Card, type Rules } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import generic from '@card/cards/generic.json';
import hunter from '@card/cards/hunter.json';
import mage from '@card/cards/mage.json';
import priest from '@card/cards/priest.json';
import druid from '@card/cards/druid.json';
import { draw } from './board-views';
import { POSITIONS, type SavedMatch, answer, checkedLog, freeName, openCursor, cardsInPlay, drawMatch, freshMatch, matchOf, playOn, whereFor, withDeck } from './saved-match';

/**
 * The match saved, played on.
 *
 * Every test here does what the person at the keyboard does: it answers lines,
 * one after another, and reads what comes back. The command's own file is run
 * for real at the end, in a subprocess, which is the only way its exit codes
 * are proven.
 */
/**
 * **The cards these tests play with — their own list, not the simulation's.**
 *
 * `simulation/cards.json` is a free choice: removing a line from it must not
 * redden `npm test`. It did — `snare` removed made 23 tests red (M4, review
 * 3.8.2) — because every test file read the real list and named its cards. The
 * definitions still come from `packages/cards/`, so nothing here is invented.
 *
 * ⚠️ **One test does read the real list, and it is right to** (settled by the
 * user on the 2026-10-21): the one that plays every committed file of
 * `simulation/positions/`. A position that names a card is a **real
 * dependency** — take that card out of the simulation and the position cannot
 * be started at all.
 *
 * The user settled it in his own words: *« Le test a raison : si une position
 * commitée a besoin d'une carte, retirer cette carte rend la position
 * injouable, donc les tests doivent rougir. »*
 *
 * So the rule of 3.8.2 is not reopened, it is made precise: a card **no
 * position needs** comes out freely — the file is a playground; a card a
 * **committed position depends on** does not, and the red is the point.
 */
const inPlay = {
  cards: [
    'archer',
    'pikeman',
    'escort',
    'halberdier',
    'chamberlain',
    'confessor',
    'herald',
    'watchtower',
    'snare',
    'retreat',
    'second-wind',
    'force-wall',
    'dispel',
    'blink',
    'bolt',
  ],
};

/** The simulation's own list, for the one test that plays its committed files. */
const realInPlay: unknown = JSON.parse(readFileSync('simulation/cards.json', 'utf8'));

const RULES = defaultRules as Rules;
const KITS = [...generic, ...hunter, ...mage, ...priest, ...druid] as readonly Card[];
const CARDS = cardsInPlay(inPlay, KITS);

/** A hero each side, far apart: the position every test starts from. */
const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

/** No position file at all — what most tests want, since they type their own. */
const noPosition = (): string => {
  throw new Error('no such file');
};

/**
 * The lines of a session, answered one after another, as the command does.
 *
 * `written` stands in for `simulation/positions/`: the names it holds are the
 * files that exist, and any other name throws the way `readFileSync` does.
 */
const session = (
  lines: readonly string[][],
  written: Readonly<Record<string, string>> = {},
  /**
   * The cards in play — these tests' own list by default (see the top of the
   * file). **One test hands in the real one**: the one that plays the
   * committed files of `simulation/positions/`, which may name any card the
   * simulation holds, and playing them is the whole point (3.20).
   */
  playing: unknown = inPlay,
): { saved: SavedMatch | undefined; text: string } => {
  let saved: SavedMatch | undefined;
  let text = '';
  for (const typed of lines) {
    // **The match is named for the line**, as the person types it since 3.8.4:
    // every line but `start` and `start-from` begins with the match's name.
    // The tests below write the rest of the line; naming the match they are
    // playing is the helper's job. The tests of naming itself call `answer`.
    const [first] = typed;
    const names = saved !== undefined && first !== 'start' && first !== 'start-from';
    const args = names ? [(saved as SavedMatch).id, ...typed] : typed;
    const held = saved;
    const done = answer(args, {
      rules: RULES,
      kits: KITS,
      inPlay: playing,
      seed: 2026,
      now: 'a-saved',
      readPosition: (name: string) => {
        const held = written[name];
        if (held === undefined) throw new Error('no such file');
        return held;
      },
      read: (id: string) => {
        if (held === undefined || id !== held.id) throw new Error('no such file');
        return JSON.stringify(held);
      },
    });
    if (done.match !== undefined) saved = done.match;
    text = done.text;
  }
  return { saved, text };
};

describe('the cards a simulation is played with', () => {
  it('are the ids of the list, looked up in the kits', () => {
    const three = cardsInPlay({ cards: ['archer', 'snare', 'blink'] }, KITS);

    expect(three.map((card) => card.id)).toEqual(['archer', 'snare', 'blink']);
    // The definitions come from the kits, not from the list.
    expect(three[1]?.cost).toEqual({ white: 2 });
  });

  /**
   * **`simulation/cards.json` is a free choice** — the user's requirement at
   * 3.8.1: removing a line from it must not redden `npm test`. It was false
   * (M4, review 3.8.2): every test file read the real list and named its cards,
   * so removing `snare` turned 23 tests red — this one among them.
   *
   * Now no test reads it but this one, and **that is what this test checks**,
   * by reading the sources of the others.
   */
  it('are a free choice: no test but this one reads the simulation list', () => {
    const WHERE = 'simulation/cards.json';
    const held = JSON.parse(readFileSync(WHERE, 'utf8')) as { cards: readonly string[] };

    expect(held.cards.length, `${WHERE} names no card`).toBeGreaterThan(0);
    // Every id names a real card, so the file as written is playable.
    expect(cardsInPlay(held, KITS)).toHaveLength(held.cards.length);

    const reading = readdirSync('scripts')
      .filter((file) => file.endsWith('.test.ts'))
      .filter((file) => readFileSync(join('scripts', file), 'utf8').includes(WHERE));
    expect(reading, `these test files read ${WHERE}: a line removed from it will redden them`).toEqual([
      'saved-match.test.ts',
    ]);
  });

  it('refuse a list that is not one, and name every id no kit holds', () => {
    expect(() => cardsInPlay({}, KITS)).toThrow(/must hold \{ "cards"/);
    expect(() => cardsInPlay(null, KITS)).toThrow(/must hold \{ "cards"/);
    expect(() => cardsInPlay({ cards: ['archer', 'wyvern', 'golem'] }, KITS)).toThrow(
      /names cards no kit holds: wyvern, golem/,
    );
  });

  it('are a free choice: removing a line is all it takes, and nothing else turns red', () => {
    // The point of the file, and what it is FOR (settled 2026-10-04). A test
    // asking it to mirror the kits made `npm test` red the moment a line was
    // removed — which is the one thing its own documentation says to do.
    const fewer = { cards: inPlay.cards.filter((id) => id !== 'snare') };

    expect(cardsInPlay(fewer, KITS).some((card) => card.id === 'snare')).toBe(false);
    expect(cardsInPlay(fewer, KITS)).toHaveLength(inPlay.cards.length - 1);
    // And every id it does name is a card of a kit — that is the only promise.
    for (const card of CARDS) expect(KITS.map((one) => one.id)).toContain(card.id);
  });
});

describe('setting the match up', () => {
  it('starts on a position, with the lower camp opening unless told otherwise', () => {
    const { saved } = session([['start', BARE]]);

    expect(saved?.id).toBe('a-saved');
    expect(saved?.opening).toBe('lower');
    expect(saved?.played).toEqual([]);
    // The cards are written INTO the saved, definitions and all: that is what
    // lets a match replay once the list has changed.
    expect(saved?.cards.map((card) => card.id)).toEqual(CARDS.map((card) => card.id));

    expect(session([['start', BARE, 'upper']]).saved?.opening).toBe('upper');
  });

  it('refuses a start with no position, and a camp that is not one', () => {
    expect(() => session([['start']])).toThrow(/needs a position/);
    expect(() => session([['start', BARE, 'middle']])).toThrow(/not a side: middle/);
    expect(() => session([['start', '']])).toThrow(/needs a position/);
  });

  it('deals the first four cards of a deck into the hand, and keeps the rest', () => {
    const { saved } = session([
      ['start', BARE],
      ['lower', 'deck', 'snare,bolt,archer,pikeman,escort,herald'],
    ]);
    const match = matchOf(saved as SavedMatch, RULES);

    expect(match.sides.lower.hand).toEqual(['snare', 'bolt', 'archer', 'pikeman']);
    expect(match.sides.lower.deck).toEqual(['escort', 'herald']);
  });

  it('deals a short deck entirely into the hand, and leaves nothing under it', () => {
    const { saved } = session([
      ['start', BARE],
      ['lower', 'deck', 'snare,bolt'],
    ]);
    const match = matchOf(saved as SavedMatch, RULES);

    expect(match.sides.lower.hand).toEqual(['snare', 'bolt']);
    expect(match.sides.lower.deck).toEqual([]);
  });

  it('gives a camp no cards at all when it is given no deck — what a mate needs', () => {
    const match = matchOf(freshMatch('t', BARE, 'lower', CARDS, 2026), RULES);

    expect(match.sides.lower.hand).toEqual([]);
    expect(match.sides.upper.deck).toEqual([]);
  });

  it('freezes the setting up at the first move', () => {
    const { saved } = session([
      ['start', BARE],
      ['lower', 'consecrate:white'],
    ]);

    expect(() => withDeck(saved as SavedMatch, 'lower', ['snare'])).toThrow(/the match has begun/);
  });

  it('refuses a card this simulation does not hold', () => {
    const saved = freshMatch('t', BARE, 'lower', cardsInPlay({ cards: ['archer'] }, KITS), 2026);

    expect(() => withDeck(saved, 'lower', ['archer', 'snare'])).toThrow(/not in this simulation: snare/);
    expect(withDeck(saved, 'lower', ['archer']).decks.lower).toEqual(['archer']);
  });

  it('refuses a deck with no cards after it, and a camp followed by nothing', () => {
    expect(() => session([['start', BARE], ['lower', 'deck']])).toThrow(/needs its cards/);
    expect(() => session([['start', BARE], ['lower']])).toThrow(/lower what\?/);
  });

  it('refuses every line before a saved exists, and a verb nobody knows', () => {
    expect(() => session([['show']])).toThrow('name the match first, as in <match> show … — start prints its name');
    expect(() => session([[]])).toThrow(/a verb is needed/);
    expect(() => session([['start', BARE], ['lower', 'dance:twice']])).toThrow(/unknown action: dance/);
  });
});

/**
 * **A position written down once, and reused** — story 3.8.2, second part.
 *
 * `start-from <name>` spares retyping a position line and the decks with it.
 * The file lives in `simulation/positions/`, which is committed: a match is
 * throwaway, a starting situation is not.
 */
describe('a position written down once', () => {
  const MATE =
    'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage';

  it('starts a match from its board, its opening camp and its decks', () => {
    const { saved, text } = session(
      [['start-from', 'the-mate']],
      { 'the-mate': JSON.stringify({ position: MATE, opening: 'upper', decks: { lower: ['snare', 'bolt'], upper: ['archer'] } }) },
    );

    expect(saved?.position).toBe(MATE);
    expect(saved?.opening).toBe('upper');
    expect(saved?.decks).toEqual({ lower: ['snare', 'bolt'], upper: ['archer'] });
    expect(saved?.played).toEqual([]);
    // And it says which file it came from, so a wrong one is noticed at once.
    expect(text).toContain('from simulation/positions/the-mate.json');
    expect(text).toContain('upper to play');
  });

  it('is the same match as typing start and the two deck lines by hand', () => {
    const byHand = session([
      ['start', MATE, 'lower'],
      ['lower', 'deck', 'snare,bolt'],
      ['upper', 'deck', 'archer'],
    ]);
    const written = session(
      [['start-from', 'the-mate']],
      { 'the-mate': JSON.stringify({ position: MATE, opening: 'lower', decks: { lower: ['snare', 'bolt'], upper: ['archer'] } }) },
    );

    // One line instead of three, and not one character of difference.
    expect(written.saved).toEqual(byHand.saved);
    // `start-from` prints a heading first, then the very same board.
    expect(written.text.endsWith(byHand.text), written.text).toBe(true);
  });

  it('needs nothing but a position — the opening camp and the decks may be left out', () => {
    const { saved } = session([['start-from', 'bare']], { bare: JSON.stringify({ position: MATE }) });

    expect(saved?.opening).toBe('lower'); // OPENING_SIDE, as `start` does without one
    expect(saved?.decks).toEqual({ lower: [], upper: [] });
  });

  it('puts the head of each deck in the hand, as a deck line does', () => {
    // The hand is NOT a field of the file: it is the first `handSize` cards of
    // the deck. Six cards written, four in hand, two left to draw.
    const six = ['snare', 'bolt', 'archer', 'escort', 'pikeman', 'blink'];
    const { text } = session(
      [['start-from', 'six']],
      { six: JSON.stringify({ position: MATE, decks: { lower: six } }) },
    );

    expect(RULES.handSize).toBe(4);
    expect(text).toContain('hand snare, bolt, archer, escort · deck 2');
  });

  it('names the file in every sentence it refuses, and the name when there is no file', () => {
    expect(() => session([['start-from']])).toThrow(/start-from needs a name, as in start-from checkmate-in-the-corner/);
    expect(() => session([['start-from', '']])).toThrow(/start-from needs a name/);
    expect(() => session([['start-from', 'nope']])).toThrow(
      /there is no position called nope: look in simulation\/positions\//,
    );
  });

  it('refuses a file that is not JSON, and one that is not an object', () => {
    const bad = (held: string) => () => session([['start-from', 'x']], { x: held });

    expect(bad('{ "position": }')).toThrow(/simulation\/positions\/x.json is not readable JSON/);
    expect(bad('[]')).toThrow(/simulation\/positions\/x.json must hold \{ "position"/);
    expect(bad('null')).toThrow(/must hold \{ "position"/);
    expect(bad('"a1:thief@lower/hero:thief"')).toThrow(/must hold \{ "position"/);
  });

  it('names a key that means nothing — `deck` written for `decks`', () => {
    // The silent failure this guards against: `deck` would start the match
    // with two empty decks and say nothing at all.
    expect(() =>
      session([['start-from', 'x']], { x: JSON.stringify({ position: MATE, deck: { lower: ['snare'] } }) }),
    ).toThrow(/has keys that mean nothing: deck \(expected position, opening, decks, seed\)/);
    expect(() =>
      session([['start-from', 'x']], { x: JSON.stringify({ position: MATE, hand: ['snare'], facing: 'n' }) }),
    ).toThrow(/keys that mean nothing: hand, facing/);
  });

  it('takes a written seed, so the situation plays out the same way every time', () => {
    // A position written down once is for studying one situation, and a drawn
    // square that changed every run would make it a different situation. Left
    // out, the clock gives one (3.10).
    const written = JSON.stringify({ position: MATE, seed: 7 });
    const opened = session([['start-from', 'x']], { x: written });

    expect(opened.saved?.seed).toBe(7);
    // And a seed that is not a whole number stops everything, naming the file:
    // `"seed": "soon"` would otherwise be dropped and the match would draw from
    // somewhere else, in silence.
    expect(() => session([['start-from', 'x']], { x: JSON.stringify({ position: MATE, seed: 'soon' }) })).toThrow(
      /has a "seed" that is not a whole number: soon/,
    );
  });

  it('is given the clock\u2019s seed when it writes none down', () => {
    const opened = session([['start-from', 'x']], { x: JSON.stringify({ position: MATE }) });

    expect(opened.saved?.seed).toBe(2026);
  });

  it('refuses a file with no position, an empty one, or one that is not a string', () => {
    const bad = (held: object) => () => session([['start-from', 'x']], { x: JSON.stringify(held) });

    expect(bad({})).toThrow(/needs a "position": the board, written as one line/);
    expect(bad({ position: '' })).toThrow(/needs a "position"/);
    expect(bad({ position: 42 })).toThrow(/needs a "position"/);
  });

  it('refuses an opening camp that is not one, and decks that are not lists per camp', () => {
    const bad = (held: object) => () => session([['start-from', 'x']], { x: JSON.stringify(held) });

    expect(bad({ position: MATE, opening: 'sideways' })).toThrow(/not a side: sideways/);
    expect(bad({ position: MATE, decks: ['snare'] })).toThrow(
      /decks holds a list per camp, as in \{ "lower": \["snare"\], "upper": \[\] \}/,
    );
    expect(bad({ position: MATE, decks: 'snare' })).toThrow(/decks holds a list per camp/);
    expect(bad({ position: MATE, decks: { middle: ['snare'] } })).toThrow(/not a side: middle/);
    expect(bad({ position: MATE, decks: { lower: 'snare' } })).toThrow(
      /the deck of lower holds card names, as in \["snare", "bolt"\]/,
    );
    expect(bad({ position: MATE, decks: { lower: ['snare', 7] } })).toThrow(/the deck of lower holds card names/);
  });

  it('names the file when the engine refuses the position itself', () => {
    // "lower has no hero on this board" comes from the engine and said nothing
    // about WHICH written position it came from (minor 12, review 3.8.2).
    const noHero = () => session([['start-from', 'x']], { x: JSON.stringify({ position: 'a1:pikeman@lower' }) });

    expect(noHero).toThrow(/simulation\/positions\/x\.json: lower has no hero on this board/);
    // A position typed on the command line needs no such help: it is on screen.
    expect(() => session([['start', 'a1:pikeman@lower']])).toThrow(/^lower has no hero on this board/);
  });

  it('refuses a card the simulation does not hold, and a position that is not one', () => {
    expect(() =>
      session([['start-from', 'x']], { x: JSON.stringify({ position: MATE, decks: { lower: ['dragon'] } }) }),
    ).toThrow(/not in this simulation: dragon/);
    expect(() => session([['start-from', 'x']], { x: JSON.stringify({ position: 'z9:thief@lower' }) })).toThrow();
  });

  /**
   * **The committed files themselves.** A position nobody can start is worse
   * than no position: it is found months later, by the person who trusted it.
   */
  it('plays every file of simulation/positions/, for real', () => {
    const names = readdirSync(POSITIONS).filter((file) => file.endsWith('.json'));

    expect(names.length, `${POSITIONS}/ holds no position`).toBeGreaterThan(0);
    for (const file of names) {
      const name = file.replace(/\.json$/, '');
      const held = readFileSync(join(POSITIONS, file), 'utf8');
      // **The real list**, read off the disk: a committed position may name
      // any card the simulation holds, and if it names one `cards.json` does
      // not, this test has to go red — which is exactly what it promises.
      const { saved } = session([['start-from', name]], { [name]: held }, realInPlay);

      expect(saved?.position, file).toBeDefined();
      // Named after what it is, not after a counter: no `payload`, no digits.
      expect(file, `${file} is not named after what it holds`).toMatch(/^[a-z][a-z-]*[a-z]\.json$/);
    }
  });

  it('holds the mate of the complete case, and it is the very position the story writes', () => {
    const { saved, text } = session(
      [['start-from', 'checkmate-in-the-corner']],
      { 'checkmate-in-the-corner': readFileSync(join(POSITIONS, 'checkmate-in-the-corner.json'), 'utf8') },
    );

    expect(saved?.position).toBe(MATE);
    expect(saved?.decks).toEqual({ lower: ['snare', 'bolt'], upper: [] });
    expect(text).toContain('hand snare, bolt · deck 0');
  });
});

describe('a saved match carries its own cards', () => {
  it('replays a match after the card has been dropped from the simulation', () => {
    // The whole point of writing the definitions into the file. The saved is
    // played with the Snare; then the list loses it altogether, and the saved
    // still replays — it never looks at the list again.
    const { saved } = session([
      ['start', BARE],
      ['lower', 'deck', 'snare'],
      ['lower', 'consecrate:white'],
      ['lower', 'endTurn'],
      ['upper', 'consecrate:white'],
      ['upper', 'endTurn'],
      ['lower', 'consecrate:white'],
      ['lower', 'playCard:snare:b2'],
    ]);
    const played = saved as SavedMatch;
    expect(matchOf(played, RULES).board.itemAt(9)).toEqual({ does: 'killer', side: 'lower' });

    // The list is emptied — and it changes nothing, because the saved holds the
    // card. Reading it through `cardsInPlay` would now give nothing at all.
    expect(cardsInPlay({ cards: [] }, KITS)).toEqual([]);
    expect(matchOf(played, RULES).board.itemAt(9)).toEqual({ does: 'killer', side: 'lower' });
    expect(played.cards.some((card) => card.id === 'snare')).toBe(true);
  });

  it('keeps the lines as they were typed, refused ones included', () => {
    const { saved } = session([
      ['start', BARE],
      ['upper', 'consecrate:white'], // not upper's turn
    ]);

    expect(saved?.played).toEqual([{ by: 'upper', action: 'consecrate:white' }]);
    // Replaying it refuses it again: the history is what was typed.
    expect(matchOf(saved as SavedMatch, RULES).toPlay).toBe('lower');
  });

  it('reads several actions in one argument, as show-board does', () => {
    const { saved } = session([
      ['start', BARE],
      ['lower', 'consecrate:white,endTurn'],
    ]);

    expect(saved?.played).toEqual([
      { by: 'lower', action: 'consecrate:white' },
      { by: 'lower', action: 'endTurn' },
    ]);
    expect(matchOf(saved as SavedMatch, RULES).toPlay).toBe('upper');
  });
});

/**
 * The letter the grid shows on that square — **the grid, not the legend**.
 *
 * The review of 3.8.1 found seven mutations of the drawing that no test saw,
 * among them a case object overwriting the letter of the piece standing on it,
 * under a test titled *« keeps the piece standing on it visible »* that read
 * only the legend. Every test of the drawing goes through here now.
 */
const letterAt = (drawn: string, square: string): string => {
  const file = 'abcdefgh'.indexOf(square[0] as string);
  const rank = square[1] as string;
  const row = drawn.split('\n').find((line) => line.startsWith(` ${rank}  `)) as string;
  return (row.slice(3).trim().split(/\s+/) as string[])[file] as string;
};

/** The columns, as the grid heads them. */
const columnsOf = (drawn: string): string =>
  (drawn.split('\n').find((line) => line.includes('a  b  c')) as string).trim();

describe('the grid itself', () => {
  const drawnOf = (position: string) => drawMatch(matchOf(freshMatch('t', position, 'lower', CARDS, 2026), RULES), CARDS);

  it('heads its columns, and shows a dot where nothing stands', () => {
    const drawn = drawnOf(BARE);

    expect(columnsOf(drawn)).toBe('a  b  c  d  e  f  g  h');
    expect(letterAt(drawn, 'a1')).toBe('.');
    expect(letterAt(drawn, 'h8')).toBe('.');
  });

  it('puts each piece on its own square, upper case for the lower camp', () => {
    const drawn = drawnOf('d1:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero');

    expect(letterAt(drawn, 'd1')).toBe('K');
    expect(letterAt(drawn, 'c4')).toBe('A');
    // Lower case for the upper camp, so a glance tells the two apart.
    expect(letterAt(drawn, 'f4')).toBe('o');
    expect(letterAt(drawn, 'd8')).toBe('q');
  });

  it('marks the ground with #, and says what it does', () => {
    // Without this the board showed no terrain at all: one could lay a wall of
    // force and not see it on the grid (found writing `Docs/simulation.md`).
    const drawn = drawnOf(`c5:blocks-all+blocks-sight f3:cost-2 g6:range-up-1 ${BARE}`);

    expect(letterAt(drawn, 'c5')).toBe('#');
    expect(drawn).toContain('stops everybody, stops shots, and shelters whoever stands here');
    expect(drawn).toContain('costs 2 to leave');
    expect(drawn).toContain('gives 1 of range');

    // Ground that does nothing at all — `cost-1` is what a bare square costs,
    // so the placement says a terrain is there and it changes nothing.
    expect(drawnOf(`d4:cost-1 ${BARE}`)).toContain('bare ground — the ground here');
  });

  it('says WHAT A TERRAIN IS CALLED, and that a fortress shelters (3.16)', () => {
    // Without the name, the legend gave identical lines for four woods, a
    // mountain and a fortress, and there was no way to aim a Ram but to
    // re-read the position by hand. `protects` was missing too, so a fortress
    // printed as « bare ground » (review 3.16, minor 7).
    const drawn = drawnOf(
      `c4:name-wood+blocks-sight b4:name-mountain+blocks-sight+range-up-1 a4:name-fortress+protects ${BARE}`,
    );

    expect(drawn).toContain('a wood, stops shots');
    expect(drawn).toContain('a mountain, stops shots, and shelters whoever stands here, gives 1 of range');
    expect(drawn).toContain('a fortress, nobody is struck here, and nobody strikes from here');
  });

  it('says what a terrain pays THE CAMP that holds it (3.12)', () => {
    // A mana fountain read as « bare ground » until this line: the legend
    // described what the square does to whoever stands on it and said nothing
    // of what the camp gains, which is the only thing this terrain does.
    const drawn = drawnOf(`c4:gives-crystal-1 b4:name-well+cost-2+gives-crystal-2 ${BARE}`);

    expect(drawn).toContain('crystals: +1 a turn to whoever holds it');
    expect(drawn).toContain('a well, costs 2 to leave, crystals: +2 a turn to whoever holds it');
  });

  it('lets a piece and an object keep the square they share with the ground', () => {
    const drawn = drawnOf(`d1:cost-2 b2:killer@lower b2:cost-2 ${BARE}`);

    // The piece wins the letter, then the object, then the ground.
    expect(letterAt(drawn, 'd1')).toBe('K');
    expect(letterAt(drawn, 'b2')).toBe('×');
    expect(drawn).toContain('costs 2 to leave');
  });

  it('marks a case object with ×, on a square nobody stands on', () => {
    expect(letterAt(drawnOf(`b2:killer@lower ${BARE}`), 'b2')).toBe('×');
  });

  it('keeps the LETTER of the piece standing on an object — the object hides under it', () => {
    // The mutation the review killed this test with: the object took the
    // square's letter, and the piece vanished from the grid.
    const drawn = drawnOf(`d1:killer@upper ${BARE}`);

    expect(letterAt(drawn, 'd1')).toBe('K');
    expect(drawn).toContain("upper's killer — an object");
  });

  it('gives two pieces of one card two different letters, on the grid', () => {
    const drawn = drawnOf(
      'd1:king@lower/move-1/hero a1:archer@lower/ray:2:n b1:archer-2@lower/ray:2:n d8:queen@upper/move-1/hero',
    );

    expect(letterAt(drawn, 'a1')).not.toBe(letterAt(drawn, 'b1'));
  });
});

describe('the match, drawn', () => {
  it('draws every piece, names the card it comes from, and says what is awaited', () => {
    const drawn = drawMatch(matchOf(freshMatch('t', BARE, 'lower', CARDS, 2026), RULES), CARDS);

    expect(drawn).toContain('a  b  c  d  e  f  g  h');
    expect(drawn).toContain('king@lower · hero');
    expect(drawn).toContain('queen@upper · hero');
    expect(drawn).toContain('turn 1 — lower to play, consecrating · awaiting a colour');
    expect(drawn).toContain('lower  crystals none · hand none · deck 0');
    expect(drawn).toContain(`to start again from here: ${BARE}`);
  });

  it('names the card a summoned creature comes from', () => {
    const summoned = `d1:king@lower/move-1/hero c4:archer-1@lower/ray:4:n d8:queen@upper/move-1/hero`;
    const drawn = drawMatch(matchOf(freshMatch('t', summoned, 'lower', CARDS, 2026), RULES), CARDS);

    // `archer-1` comes from the card `archer`, and the legend says so.
    expect(drawn).toContain('archer-1@lower · from archer · holds ray 4, facing n');
  });

  it('names a card a piece carries outright, and nothing for a piece from no card', () => {
    const mixed =
      'd1:king@lower/move-1/hero c4:archer@lower/ray:4:n f4:orc@upper/armor-2 g4:ghost-2@upper d8:queen@upper/move-1/hero';
    const drawn = drawMatch(matchOf(freshMatch('t', mixed, 'lower', CARDS, 2026), RULES), CARDS);

    expect(drawn).toContain('archer@lower · from archer · holds ray 4, facing n');
    expect(drawn).toContain('orc@upper · armor 2');
    expect(drawn).not.toContain('from orc');
    // A numbered id whose stem is no card either: `ghost-2` comes from nothing.
    expect(drawn).toContain('ghost-2@upper');
    expect(drawn).not.toContain('from ghost');
  });

  it('draws a case object, and keeps the piece standing on it visible', () => {
    const hidden = `b2:killer@lower ${BARE}`;
    expect(drawMatch(matchOf(freshMatch('t', hidden, 'lower', CARDS, 2026), RULES), CARDS)).toContain(
      "lower's killer — an object",
    );

    const under = `d1:killer@upper ${BARE}`;
    const drawn = drawMatch(matchOf(freshMatch('t', under, 'lower', CARDS, 2026), RULES), CARDS);
    // The unit wins the square's letter; the object still has its legend line.
    expect(drawn).toContain('king@lower · hero');
    expect(drawn).toContain("upper's killer — an object");
  });

  it('gives two pieces of one card two different letters', () => {
    const twins = 'd1:king@lower/move-1/hero a1:archer@lower/ray:2:n b1:archer-2@lower/ray:2:n d8:queen@upper/move-1/hero';
    const drawn = drawMatch(matchOf(freshMatch('t', twins, 'lower', CARDS, 2026), RULES), CARDS);
    const letters = [...drawn.matchAll(/^ {2}(\S)\s{2}[a-h]\d/gm)].map((found) => found[1]);

    expect(new Set(letters).size).toBe(letters.length);
  });

  it('runs out of letters, and says so rather than drawing two pieces the same', () => {
    // Twenty-six letters for a camp. A twenty-seventh piece gets `?` — which is
    // ugly on purpose: two pieces sharing a letter would be a lie.
    const files = 'abcdefgh';
    const crowd = [...Array(26).keys()].map((at) => `${files[at % 8] as string}${Math.floor(at / 8) + 1}:m${at}@lower`);
    const packed = `h4:king@lower/move-1/hero ${crowd.join(' ')} d8:queen@upper/move-1/hero`;
    const drawn = drawMatch(matchOf(freshMatch('t', packed, 'lower', CARDS, 2026), RULES), CARDS);

    expect(drawn).toContain('?');
  });

  it('says the match is over, and why', () => {
    const { text } = session([
      ['start', 'a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero'],
      ['lower', 'consecrate:white'],
      ['lower', 'endTurn'],
      ['upper', 'consecrate:white'],
      ['upper', 'face:h1:w'],
      ['upper', 'endTurn'],
    ]);

    expect(text).toContain('lower is checkmated — in check, nowhere to go');
    expect(text).toContain('over — upper wins by checkmate');
    // Said once, by the engine — not repeated under the grid.
    expect(text.split('over — upper wins by checkmate')).toHaveLength(2);
  });

  it('says what the chamberlain is waiting for', () => {
    const { text } = session([
      ['start', 'd1:king@lower/move-1/hero c1:chamberlain@lower d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'snare,bolt,archer,pikeman,escort'],
      ['lower', 'consecrate:white'],
    ]);

    expect(text).toContain('the chamberlain awaits an answer: keep, or set his power off');
  });

  it('counts the activations left in words, one, none, or several', () => {
    const one = drawMatch(matchOf(freshMatch('t', BARE, 'lower', CARDS, 2026), RULES), CARDS);
    expect(one).toContain('awaiting a colour');

    const played = session([['start', BARE], ['lower', 'consecrate:white']]).saved as SavedMatch;
    expect(drawMatch(matchOf(played, RULES), CARDS)).toContain('one activation left');

    // Two a turn: a setting, and the Herald hands one over in a real match.
    const twice = { ...RULES, activationsPerTurn: 2 };
    expect(drawMatch(matchOf(played, twice), CARDS)).toContain('2 activations left');

    const spent = session([
      ['start', 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero'],
      ['lower', 'consecrate:white'],
      ['lower', 'move:d1:d2'],
    ]).saved as SavedMatch;
    expect(drawMatch(matchOf(spent, RULES), CARDS)).toContain('no activation left');
  });

  it('says only that the match is over — the engine already said why', () => {
    // Printing the outcome again below the grid repeated the event word for
    // word (review 3.8.1). The drawing says what is left to do: nothing.
    const over = { ...matchOf(freshMatch('t', BARE, 'lower', CARDS, 2026), RULES), over: { because: 'noAttack' as const } };

    expect(drawMatch(over, CARDS)).toContain('the match is over');
    expect(drawMatch(over, CARDS)).not.toContain('noAttack');
  });
});

describe('a match that is over', () => {
  it('says so, changes nothing, and keeps the line all the same', () => {
    const resigned = session([
      ['start', BARE],
      ['lower', 'resign'],
    ]).saved as SavedMatch;

    expect(matchOf(resigned, RULES).over).toEqual({ winner: 'upper', because: 'resignation' });

    const after = playOn(resigned, 'lower', 'consecrate:white', RULES);
    expect(after.text).toContain('the match is over');
    // The board has not moved, and the outcome is the same one.
    expect(matchOf(after.match, RULES).over).toEqual({ winner: 'upper', because: 'resignation' });
    // The line is kept: the history is what was typed, not what worked.
    expect(after.match.played).toEqual([
      { by: 'lower', action: 'resign' },
      { by: 'lower', action: 'consecrate:white' },
    ]);
  });
});

describe('where a card may be played', () => {
  const saved = () =>
    (session([
      ['start', 'd1:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'snare,bolt,force-wall,second-wind'],
    ]).saved as SavedMatch);

  it('prints the squares the card allows, and says what it asks for', () => {
    const text = whereFor(matchOf(saved(), RULES), 'lower', 'snare', []);

    expect(text).toContain('snare — choice 1 of 1: a square — empty, in your own camp, hiding no object');
    expect(text).toContain('a1 b1 c1 e1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2');
    expect(text).not.toContain(' d1 '); // the hero stands there
  });

  it('prints one block per choice, each read with the clicks already made', () => {
    const match = matchOf(saved(), RULES);
    const blind = whereFor(match, 'lower', 'force-wall', []);
    const clicked = whereFor(match, 'lower', 'force-wall', [26]); // c4, the archer

    expect(blind).toContain('force-wall — choice 1 of 2: a friend unit');
    expect(blind).toContain('force-wall — choice 2 of 2: a square — within 1 of choice 1, empty');
    // Blind, choice two cannot be answered — and the command says so instead of
    // breaking the match, which is what the engine would do.
    expect(blind).toContain('name choice 1 first: where force-wall <square>');
    // Once the archer is named, it is its neighbours that are offered.
    expect(clicked).toContain('you clicked c4');
    expect(clicked).toContain('b3 c3 d3 b4 d4 b5 c5 d5');
  });

  it('is exactly what playCard accepts — both ways round', () => {
    const start = saved();
    const allowed = whereFor(matchOf(start, RULES), 'lower', 'snare', []);

    // A square it prints goes through; one it does not is refused.
    const ready = session([
      ['start', 'd1:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'snare,bolt,force-wall,second-wind'],
      ['lower', 'consecrate:white'],
      ['lower', 'endTurn'],
      ['upper', 'consecrate:white'],
      ['upper', 'endTurn'],
      ['lower', 'consecrate:white'],
    ]).saved as SavedMatch;

    expect(allowed).toContain('b2');
    expect(playOn(ready, 'lower', 'playCard:snare:b2', RULES).text).toContain('lays an object on b2');

    expect(allowed).not.toContain(' b5');
    expect(playOn(ready, 'lower', 'playCard:snare:b5', RULES).text).toContain(
      'that is not a square the card allows',
    );
  });

  it('says what each kind of choice asks for, and says nowhere when there is none', () => {
    // One card per shape of sentence: a range counted from the hero, a shot
    // that goes through anything, a condition on the square, and a choice with
    // no condition at all.
    const alone = session([
      ['start', 'd4:king@lower/move-1/hero c4:archer@lower/ray:3:n d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'bolt,retreat,second-wind'],
    ]).saved as SavedMatch;
    const match = matchOf(alone, RULES);

    expect(whereFor(match, 'lower', 'bolt', [])).toContain(
      'an enemy minion unit — within 4 of your hero, through anything in the way',
    );
    // No enemy minion anywhere: the card may be held, and it reaches nobody.
    expect(whereFor(match, 'lower', 'bolt', [])).toContain('nowhere');

    expect(whereFor(match, 'lower', 'retreat', [])).toContain(
      'a square — within 2 of your hero, empty, farther from every enemy',
    );
    expect(whereFor(match, 'lower', 'second-wind', [])).toContain('a friend unit');
  });

  it('refuses a card the match does not hold, and one that asks for nothing', () => {
    const match = matchOf(saved(), RULES);

    expect(() => whereFor(match, 'lower', 'wyvern', [])).toThrow(/not a card of this match: wyvern/);
    expect(() => whereFor(match, 'lower', 'archer', [])).toThrow(/archer asks for nothing/);
  });

  it('is reached through the command, and refuses a where with no card', () => {
    expect(
      session([
        ['start', BARE],
        ['lower', 'where', 'snare'],
      ]).text,
    ).toContain('snare — choice 1 of 1');
    expect(() => session([['start', BARE], ['lower', 'where']])).toThrow(/needs a card/);
  });

  it('reads the squares already clicked off the command line', () => {
    const { text } = session([
      ['start', 'd1:king@lower/move-1/hero c4:archer@lower/ray:3:n d8:queen@upper/move-1/hero'],
      ['lower', 'where', 'force-wall', 'c4'],
    ]);

    expect(text).toContain('you clicked c4');
  });
});

describe('show, which plays nothing', () => {
  it('draws the saved without touching it', () => {
    const { saved } = session([['start', BARE]]);
    const shown = answer([(saved as SavedMatch).id, 'show', 'board'], { rules: RULES, kits: KITS, inPlay, seed: 2026, now: 'x', readPosition: noPosition, read: () => JSON.stringify(saved) });

    expect(shown.match).toBeUndefined();
    expect(shown.text).toContain('turn 1 — lower to play');
  });

  /**
   * **`show board <camp>` draws it as that camp sees it** (3.14). Without a
   * camp the whole truth is drawn, which is what the table of play wants: one
   * person plays both sides, and hiding half the board from them would make
   * the tool useless.
   */
  describe('from one camp', () => {
    const HIDING = `b3:killer@lower/hidden g7:killer@upper ${BARE}`;
    const drawn = (...rest: string[]) => {
      const { saved } = session([['start', HIDING]]);
      return answer([(saved as SavedMatch).id, 'show', 'board', ...rest], {
        rules: RULES,
        kits: KITS,
        inPlay,
        seed: 2026,
        now: 'x',
        readPosition: noPosition,
        read: () => JSON.stringify(saved),
      }).text;
    };

    it('with no camp, draws the whole truth and says which object hides', () => {
      const text = drawn();
      expect(text).toContain("lower's killer");
      expect(text).toContain('the other camp does not see it');
      expect(text).toContain("upper's killer");
      expect(text).toContain('b3:killer@lower/hidden');
    });

    it('FROM THE OTHER CAMP, the hidden object is nowhere — not drawn, not named', () => {
      const text = drawn('upper');
      expect(text).not.toContain("lower's killer");
      expect(text).not.toContain('b3:killer@lower');
      expect(text).not.toContain('the other camp does not see it');
      // And what it does see is untouched: its own object is still there.
      expect(text).toContain("upper's killer");
    });

    it('from the camp that laid it, it is there, and said to be hidden', () => {
      const text = drawn('lower');
      expect(text).toContain("lower's killer");
      expect(text).toContain('the other camp does not see it');
    });

    it('refuses a camp that is not one, and a word too many', () => {
      expect(() => drawn('middle')).toThrow(/not a side: middle/);
      expect(() => drawn('lower', 'extra')).toThrow(/show board takes nothing after the camp/);
    });
  });
});

describe('one action reader, shared by both commands', () => {
  it('reads the same line into the same action in show-board and in match', () => {
    // Two readers would mean two syntaxes for one thing. They share
    // `scripts/actions.ts`, and this is what says so: the same string, played
    // through both commands, produces the same sentence.
    const position = 'e1:king@lower/move-1/hero h2:archer@lower/ray:4:e e8:queen@upper/move-1/hero';
    const line = 'face:h2:n';

    const byShowBoard = draw('play', ['lower', `consecrate:white,${line}`, position]);
    const saved = session([
      ['start', position],
      ['lower', `consecrate:white,${line}`],
    ]);

    expect(byShowBoard).toContain('lower turns archer to face n');
    expect(saved.text).toContain('lower turns archer to face n');
    // And the board it left is the same, written the same way.
    expect(byShowBoard).toContain('h2:archer@lower/ray:4:n');
    expect(saved.text).toContain('h2:archer@lower/ray:4:n');
  });

  it('refuses the same malformed line the same way on both sides', () => {
    expect(() => draw('play', ['lower', 'face:h2', 'e1:king@lower/hero e8:queen@upper/hero'])).toThrow(
      /needs a square and a direction/,
    );
    expect(() => session([['start', BARE], ['lower', 'face:h2']])).toThrow(/needs a square and a direction/);
  });
});

describe('every line names its match', () => {
  /** A log of the shape a real one has — the shape check demands all of it. */
  const logNamed = (id: string): string => JSON.stringify(freshMatch(id, BARE, 'lower', CARDS, 2026));

  // Named the way real matches are — by the moment they began — so that the
  // OLDEST sorts first and the newest last. Named `older`, `newest`, `middle`,
  // the oldest sorted last, and a command taking the newest passed this test
  // (review 3.8.4, M1).
  const OLDEST = '2026-10-01T08-00-00-000Z';
  const NEWEST = '2026-10-04T09-00-00-000Z';
  const THREE: Record<string, string> = {
    [OLDEST]: logNamed(OLDEST),
    [NEWEST]: logNamed(NEWEST),
    '2026-10-02T12-00-00-000Z': logNamed('2026-10-02T12-00-00-000Z'),
  };
  const readThree = (id: string): string => {
    const held = THREE[id];
    if (held === undefined) throw new Error('no such file');
    return held;
  };
  const context = { rules: RULES, kits: KITS, inPlay, seed: 2026, now: 'x', readPosition: noPosition, read: readThree };

  /**
   * **The decision of 2026-10-21** (STORY-3.8.4): the line falls on the match
   * it names, never on the newest. Before, `show board` showed the user a
   * match an agent had left behind.
   */
  it('plays on the match it names, even the oldest one', () => {
    const done = answer([OLDEST, 'lower', 'consecrate:white'], context);

    expect(done.match?.id).toBe(OLDEST);
    expect(done.match?.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
  });

  /**
   * **A log copied under another name** (review 3.8.4, M2): its `id` still says
   * the original, and the move used to be written there. The folder's name is
   * what the person typed, so it wins — for a move and for a derivation.
   */
  it('writes the move under the name typed, not the id the log carries', () => {
    const copied = { ...context, read: (id: string) => (id === 'copy' ? logNamed('original') : readThree(id)) };

    expect(answer(['copy', 'lower', 'consecrate:white'], copied).match?.id).toBe('copy');
    const played = answer(['copy', 'lower', 'consecrate:white'], copied).match as SavedMatch;
    const branch = answer(['copy', 'at', '0', 'lower', 'consecrate:white'], {
      ...copied,
      read: (id: string) => (id === 'copy' ? JSON.stringify({ ...played, id: 'original' }) : readThree(id)),
    }).match;
    expect(branch?.derivedFrom).toEqual({ id: 'copy', atMove: 0 });
  });

  /**
   * **A refused move derives nothing** (review 3.8.4, m8). `at` is typed
   * without seeing the board at that move, so it is got wrong often, and a
   * match holding nothing but a refusal is litter in `matches/`.
   */
  it('derives no match at all when the move after `at` is refused', () => {
    const played = answer([OLDEST, 'lower', 'consecrate:white'], context).match as SavedMatch;
    const after = { ...context, read: (id: string) => (id === OLDEST ? JSON.stringify(played) : readThree(id)) };

    // Refused — it is not the upper camp's turn at move 0 — so nothing is written.
    const turned = answer([OLDEST, 'at', '0', 'upper', 'consecrate:white'], after);
    expect(turned.match).toBeUndefined();
    expect(turned.text).toContain(`${OLDEST} derives nothing at move 0: the move was refused`);
    expect(turned.text).toContain('it is not upper to play');

    // The control case: the very same line with a move the match takes DOES
    // derive. Without it, "nothing is written" would also be true of a command
    // that never derived anything.
    const taken = answer([OLDEST, 'at', '0', 'lower', 'consecrate:white'], after);
    expect(taken.match?.derivedFrom).toEqual({ id: OLDEST, atMove: 0 });
    expect(taken.text).toContain('derives at move 0 — the new match is');
  });

  it('refuses a line written the old way, with the camp or show first', () => {
    // "there is no match called lower" would be true and useless.
    expect(() => answer(['lower', 'consecrate:white'], context)).toThrow(
      'name the match first, as in <match> lower … — start prints its name',
    );
    expect(() => answer(['upper', 'endTurn'], context)).toThrow(/name the match first, as in <match> upper/);
    expect(() => answer(['show', 'board'], context)).toThrow(/name the match first, as in <match> show/);
  });

  it('refuses a match that does not exist, and a match followed by nothing', () => {
    expect(() => answer(['nowhere', 'show', 'board'], context)).toThrow('there is no match called nowhere: look in matches/');
    expect(() => answer([OLDEST], context)).toThrow(`${OLDEST} what? show, or a camp followed by deck, where or an action`);
  });

  it('names the log when the one it names cannot be read', () => {
    expect(() => answer(['x', 'show', 'board'], { ...context, read: () => '{ not json' })).toThrow(
      /matches\/x\/match\.json is not readable: delete it, or begin a new match with start/,
    );
  });

  /** Every field the shape check demands, one wrong at a time. */
  it('refuses a log that is JSON but not a match', () => {
    const bad = (held: unknown) => () => checkedLog('matches/x/match.json', held);
    const whole = JSON.parse(logNamed('x')) as Record<string, unknown>;

    expect(bad({})).toThrow(/is not a match: it has no position/);
    expect(bad([])).toThrow(/is not a match: it is not an object/);
    expect(bad(null)).toThrow(/it is not an object/);
    expect(bad('a1:thief@lower')).toThrow(/it is not an object/);
    expect(bad({ ...whole, position: '' })).toThrow(/it has no position/);
    expect(bad({ ...whole, opening: 'sideways' })).toThrow(/it names no opening camp/);
    expect(bad({ ...whole, opening: 7 })).toThrow(/it names no opening camp/);
    expect(bad({ ...whole, decks: undefined })).toThrow(/its decks are not one list of card names per camp/);
    expect(bad({ ...whole, decks: { lower: [] } })).toThrow(/its decks are not one list/);
    expect(bad({ ...whole, decks: { lower: [7], upper: [] } })).toThrow(/its decks are not one list/);
    expect(bad({ ...whole, cards: undefined })).toThrow(/it carries no cards/);
    expect(bad({ ...whole, played: undefined })).toThrow(/its played lines are not lines/);
    expect(bad({ ...whole, played: [{ by: 'lower' }] })).toThrow(/its played lines are not lines/);
    expect(bad({ ...whole, played: [{ by: 'middle', action: 'endTurn' }] })).toThrow(/not lines/);
    expect(bad({ ...whole, played: [null] })).toThrow(/not lines/);
    // And the whole thing goes through.
    expect(checkedLog('matches/x/match.json', whole).id).toBe('x');
  });

  /** Two derivations in one millisecond used to erase the first log — M7. */
  it('gives a derivation a name no match goes by yet', () => {
    const held = new Set(['noon', 'noon-2', 'noon-3']);

    expect(freeName('noon', (id) => held.has(id))).toBe('noon-4');
    expect(freeName('midnight', (id) => held.has(id))).toBe('midnight');
    // And it gives up rather than looping for ever.
    expect(() => freeName('noon', () => true)).toThrow(/already holds 99 matches named noon: move some away/);
  });

  it('is the newest match that carries a cursor, when one is being replayed', () => {
    // A cursor left behind in an older folder is harmless: the newest wins, so
    // nothing has to be deleted (settled 2026-10-04).
    const open = openCursor([
      { id: '2026-10-01T08-00-00-000Z', text: '{"at":9}' },
      { id: '2026-10-04T09-00-00-000Z', text: '{"at":2}' },
      { id: '2026-10-02T12-00-00-000Z', text: undefined },
    ]);

    expect(open).toEqual({ id: '2026-10-04T09-00-00-000Z', at: 2 });
  });

  it('is no replay at all when no folder carries a readable cursor', () => {
    expect(openCursor([])).toBeUndefined();
    expect(openCursor([{ id: 'a', text: undefined }])).toBeUndefined();
    expect(openCursor([{ id: 'a', text: '{ not json' }])).toBeUndefined();
    expect(openCursor([{ id: 'a', text: '{"at":-1}' }])).toBeUndefined();
    // A folder whose cursor is unreadable falls back to one that is not.
    expect(openCursor([{ id: 'a', text: '{"at":1}' }, { id: 'b', text: 'broken' }])).toEqual({ id: 'a', at: 1 });
  });
});

/**
 * **Every test here spawns `npx tsx`, and that is slow.**
 *
 * They had no explicit timeout, so vitest's default of 5 000 ms applied — and
 * the slowest of them spends about 3 658 ms on a quiet machine. Under load it
 * went over, and a whole suite run came back with one red where the truth was
 * zero. Seen once in ten passes by the review of 3.9; the delay is written down
 * here so a measurement never has to be doubted again.
 */
const SLOW = { timeout: 120_000 };

describe('the command itself', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), ...args], {
      encoding: 'utf8',
      cwd: home,
    });

  /**
   * A directory of its own, holding what the command reads from the working
   * directory: the list of cards in play. `matches/` is created by the command
   * itself, which is half of what is being proven.
   */
  /** The name `start` prints: every other line begins with it (3.8.4). */
  const idOf = (said: { stdout: string }): string => (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;

  const sandbox = (): string => {
    const home = mkdtempSync(join(tmpdir(), 'match-'));
    mkdirSync(join(home, POSITIONS), { recursive: true });
    // **The list these tests play with, not the repository's.** Copying the
    // real one made every subprocess test depend on it (M4, review 3.8.2).
    writeFileSync(join(home, 'simulation', 'cards.json'), `${JSON.stringify(inPlay)}\n`);
    for (const file of readdirSync(POSITIONS)) {
      writeFileSync(join(home, POSITIONS, file), readFileSync(join(POSITIONS, file), 'utf8'));
    }
    return home;
  };

  it('starts from a position written down, in one call, and plays the mate out', SLOW, () => {
    // The whole point of `start-from`: one line where three were typed, and
    // the match that comes out of it is the one the complete case plays.
    const home = sandbox();
    try {
      const begun = run(home, 'start-from', 'checkmate-in-the-corner');

      expect(begun.status, begun.stderr).toBe(0);
      expect(begun.stdout).toContain('from simulation/positions/checkmate-in-the-corner.json');
      expect(begun.stdout).toContain('hand snare, bolt · deck 0');
      const id = idOf(begun);
      for (const line of [
        ['lower', 'consecrate:white'],
        ['lower', 'endTurn'],
        ['upper', 'consecrate:white'],
        ['upper', 'face:h1:w'],
      ]) {
        expect(run(home, id, ...line).status, line.join(' ')).toBe(0);
      }
      const last = run(home, id, 'upper', 'endTurn');

      expect(last.status).toBe(0);
      expect(last.stdout).toContain('over — upper wins by checkmate');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('shows a deck and refuses `show` nu, through the real command', SLOW, () => {
    // Two verbs went through no real command at all, though the story says
    // "all of them do now" (minor 15, review 3.8.2).
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start-from', 'checkmate-in-the-corner'));

      const deck = run(home, id, 'show', 'deck', 'lower');
      expect(deck.status, deck.stderr).toBe(0);
      expect(deck.stdout).toContain('hand    snare, bolt');

      const nu = run(home, id, 'show');
      expect(nu.status).toBe(1);
      expect(nu.stderr).toContain('show knows board and deck: say which, as in show board');

      // And one word too many is refused on BOTH halves of the verb (minor 21).
      // ⚠️ `show board lower` is **not** one word too many since 3.14: it is
      // the board as that camp sees it.
      expect(run(home, id, 'show', 'board', 'lower').status).toBe(0);
      expect(run(home, id, 'show', 'board', 'lower', 'extra').status).toBe(1);
      const extra = run(home, id, 'show', 'deck', 'lower', 'extra');
      expect(extra.status).toBe(1);
      expect(extra.stderr).toContain('show deck takes nothing after the camp');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('says there is no such position, and sets the exit code to 1', SLOW, () => {
    const home = sandbox();
    try {
      const said = run(home, 'start-from', 'nope');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is no position called nope: look in simulation/positions/');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('starts a saved, keeps it, and replays the mate across six calls', SLOW, () => {
    const home = sandbox();
    try {
      const mate =
        'a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero';
      const id = idOf(run(home, 'start', mate));
      for (const line of [
        ['lower', 'consecrate:white'],
        ['lower', 'endTurn'],
        ['upper', 'consecrate:white'],
        ['upper', 'face:h1:w'],
      ]) {
        expect(run(home, id, ...line).status, line.join(' ')).toBe(0);
      }
      const last = run(home, id, 'upper', 'endTurn');

      expect(last.status).toBe(0);
      expect(last.stdout).toContain('over — upper wins by checkmate');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('writes the file for `deck` too, and answers `show` and `where` on a real match', SLOW, () => {
    // Two verbs out of five went through the entry point before (review 3.8.1),
    // and `deck` is the other one that writes a file.
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));
      expect(run(home, id, 'lower', 'deck', 'snare,bolt,archer,pikeman,escort').status).toBe(0);

      // The deck was written and read back: the hand holds its first four.
      const shown = run(home, id, 'show', 'board');
      expect(shown.status).toBe(0);
      expect(shown.stdout).toContain('hand snare, bolt, archer, pikeman');
      expect(shown.stdout).toContain('deck 1');

      const asked = run(home, id, 'lower', 'where', 'snare');
      expect(asked.status).toBe(0);
      expect(asked.stdout).toContain('snare — choice 1 of 1');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('exits 1 on a file it cannot read, naming it', SLOW, () => {
    const home = sandbox();
    try {
      mkdirSync(join(home, 'matches', 'broken'), { recursive: true });
      writeFileSync(join(home, 'matches', 'broken', 'match.json'), '{ not json\n');
      const { status, stderr } = run(home, 'broken', 'show', 'board');

      expect(status).toBe(1);
      expect(stderr).toContain('matches/broken/match.json is not readable');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **The rule the story is about, through the real command** (review 3.8.4,
   * M1): two matches on the disk, a move on the OLDER one by its name. A
   * command that went back to "the newest" turns this red.
   */
  it('plays on the match named, while a newer one exists — and leaves the newer one alone', SLOW, () => {
    const home = sandbox();
    try {
      const older = idOf(run(home, 'start', BARE));
      const newer = idOf(run(home, 'start', BARE));
      expect(newer > older).toBe(true);
      const newerLog = join(home, 'matches', newer, 'match.json');
      const before = readFileSync(newerLog);

      const moved = run(home, older, 'lower', 'consecrate:white');
      expect(moved.status, moved.stderr).toBe(0);

      const log = (id: string) => JSON.parse(readFileSync(join(home, 'matches', id, 'match.json'), 'utf8')) as SavedMatch;
      expect(log(older).played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
      expect(readFileSync(newerLog).equals(before)).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** A folder copied under another name (review 3.8.4, M2): the move lands in the copy. */
  it('writes into the folder named, even when its log was copied from another', SLOW, () => {
    const home = sandbox();
    try {
      const original = idOf(run(home, 'start', BARE));
      const originalLog = join(home, 'matches', original, 'match.json');
      mkdirSync(join(home, 'matches', 'copy'));
      writeFileSync(join(home, 'matches', 'copy', 'match.json'), readFileSync(originalLog));
      const before = readFileSync(originalLog);

      expect(run(home, 'copy', 'lower', 'consecrate:white').status).toBe(0);

      const copy = JSON.parse(readFileSync(join(home, 'matches', 'copy', 'match.json'), 'utf8')) as SavedMatch;
      expect(copy.id).toBe('copy');
      expect(copy.played).toHaveLength(1);
      expect(readFileSync(originalLog).equals(before)).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('exits 1 and says so when the line names no match, or one that does not exist', SLOW, () => {
    const home = sandbox();
    try {
      const { status, stderr } = run(home, 'show', 'board');

      expect(status).toBe(1);
      expect(stderr).toContain('name the match first');

      const nowhere = run(home, 'nowhere', 'show', 'board');
      expect(nowhere.status).toBe(1);
      expect(nowhere.stderr).toContain('there is no match called nowhere: look in matches/');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});
