import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { LOWER, type Rules } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import { draw } from './board-views';
import { cardsOnDisk } from './card-store';
import { cardsInPlayAt } from './home';
import { START_TABLE, startWritten } from './start-store';
import { theBase } from './db.testing';
import { LOCAL } from './store-chosen';
import { RENAME_GAME } from './verbs';
import { type Answer, type SavedMatch, answer, cardsOf, cardsOfMatch, checkedLog, checkedToWrite, checkedToEraseShipped, checkedToRename, listedMatch, markedApart, openCursor, cardsInPlay, drawMatch, freshMatch, matchOf, playOn, seenPosition, standingIn, standingOf, whereFor, withDeck } from './saved-match';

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
 * user on the 2026-10-21): the one that plays every start of a match the game
 * ships. A start that names a card is a **real
 * dependency** — take that card out of the simulation and the position cannot
 * be started at all.
 *
 * **The user settled it on 2026-10-21, in his own words, and they are left
 * exactly as he wrote them**: *« Le test a raison : si une position commitée
 * a besoin d'une carte, retirer cette carte rend la position injouable, donc
 * les tests doivent rougir. »*
 *
 * He says « commitée » because on 2026-10-21 a start of a match was a file of
 * the repository. Since 2026-12-01 it is a row of `match_start`, and the seed
 * migration that ships it is committed like any other file, so his argument
 * does not move.
 *
 * So the rule of 3.8.2 is not reopened, it is made precise: a card **no start
 * of a match needs** comes out freely — the list is a playground; a card a
 * **shipped start of a match depends on** does not, and the red is the point.
 *
 * ⚠️ *(Reworded on 2026-12-04, finding 51: it said « a committed position »,
 * and since 4.3 a start of a match is a row of `match_start`, not a file. The
 * user's own words above are left exactly as he wrote them on 2026-10-21.)*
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

/**
 * The simulation's own list of cards, for the one test that plays what the
 * repository ships. *(« Its committed files » until 2026-12-04, finding 51:
 * that test reads the database — see the test itself, which says so.)*
 */
const realInPlay: unknown = JSON.parse(readFileSync(cardsInPlayAt(), 'utf8'));

const RULES = defaultRules as Rules;
/** The catalogue, read from the folders of `packages/cards/` — 4.1.4. */
const STORE = cardsOnDisk();
const KITS = STORE.everything();
/** The identifiers these tests allow themselves, and the cards behind them. */
const IDS = cardsInPlay(inPlay, STORE);
const CARDS = STORE.read(STORE.latest(IDS));
/** The references a match writes for that list — 4.1.4. */
const REFS = STORE.latest(IDS);
/** The match this file describes, its cards resolved by the store. */
const asMatch = (saved: SavedMatch, upTo?: number) => matchOf(saved, cardsOfMatch(saved, STORE), upTo);

/** A hero each side, far apart: the position every test starts from. */
const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

/** No position file at all — what most tests want, since they type their own. */
const noPosition = (): string => {
  throw new Error('no such file');
};

/**
 * The lines of a session, answered one after another, as the command does.
 *
 * `written` stands in for the starts of a match the base holds: the names it
 * carries are the ones that exist, and any other name throws the way the door
 * does.
 */
const session = (
  lines: readonly string[][],
  written: Readonly<Record<string, string>> = {},
  /**
   * The cards in play — these tests' own list by default (see the top of the
   * file). **One test hands in the real one**: the one that plays every start
   * of a match the game ships, which may name any card the simulation holds,
   * and playing them is the whole point (3.20).
   */
  playing: unknown = inPlay,
): { saved: SavedMatch | undefined; text: string; held: Answer['held'] } => {
  let saved: SavedMatch | undefined;
  let text = '';
  let held: Answer['held'];
  for (const typed of lines) {
    // **The match is named for the line**, as the person types it since 3.8.4:
    // every line but `start-game` and `start-game-from` begins with the match's name.
    // The tests below write the rest of the line; naming the match they are
    // playing is the helper's job. The tests of naming itself call `answer`.
    const [first] = typed;
    const names = saved !== undefined && first !== 'start-game' && first !== 'start-game-from';
    const args = names ? [(saved as SavedMatch).id, ...typed] : typed;
    const before = saved;
    const done = answer(args, {
      rules: RULES,
      store: STORE,
      inPlay: playing,
      seed: 2026,
      now: 'a-saved',
      positions: Object.keys(written),
      shippedPositions: [],
      readPosition: (name: string) => {
        const file = written[name];
        if (file === undefined) throw new Error('no such file');
        return file;
      },
      read: (id: string) => {
        if (before === undefined || id !== before.id) throw new Error('no such file');
        return JSON.stringify(before);
      },
    });
    if (done.match !== undefined) saved = done.match;
    text = done.text;
    held = done.held;
  }
  return { saved, text, held };
};

describe('the cards a simulation is played with', () => {
  it('are the ids of the list, looked up in the kits', () => {
    const three = cardsInPlay({ cards: ['archer', 'snare', 'blink'] }, STORE);

    expect(three).toEqual(['archer', 'snare', 'blink']);
    // The list names ids; the definitions come from the store, never from it.
    expect(STORE.read(STORE.latest(three))[1]?.cost).toEqual({ white: 2 });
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
    const where = cardsInPlayAt();
    const held = JSON.parse(readFileSync(where, 'utf8')) as { cards: readonly string[] };

    expect(held.cards.length, `${where} names no card`).toBeGreaterThan(0);
    // Every id names a real card, so the file as written is playable.
    expect(cardsInPlay(held, STORE)).toHaveLength(held.cards.length);

    // ⚠️ **BOTH test folders**, since story 4.1.1: what computes is in the
    // package, what launches a command stayed in `scripts/`. Sweeping only one
    // of them would let the other read the real list in silence.
    // ⚠️ **Read the file, not merely name its path.** `home.test.ts` asks for
    // `cardsInPlayAt()` to check the file is there, and a line removed from the
    // list would not turn it red: the marker must be the reading of the
    // content.
    const READER = 'readFileSync(cardsInPlayAt(';
    const reading = ['packages/simulation/src', 'scripts']
      .flatMap((folder) =>
        readdirSync(folder)
          .filter((file) => file.endsWith('.test.ts'))
          .filter((file) => readFileSync(join(folder, file), 'utf8').includes(READER))
          .map((file) => `${folder}/${file}`),
      );
    expect(reading, `these test files read ${where}: a line removed from it will redden them`).toEqual([
      'packages/simulation/src/saved-match.test.ts',
    ]);
  });

  it('refuse a list that is not one, and name every id no kit holds', () => {
    expect(() => cardsInPlay({}, STORE)).toThrow(/must hold \{ "cards"/);
    expect(() => cardsInPlay(null, STORE)).toThrow(/must hold \{ "cards"/);
    expect(() => cardsInPlay({ cards: ['archer', 'wyvern', 'golem'] }, STORE)).toThrow(
      /names cards no kit holds: wyvern, golem/,
    );
  });

  it('are a free choice: removing a line is all it takes, and nothing else turns red', () => {
    // The point of the file, and what it is FOR (settled 2026-10-04). A test
    // asking it to mirror the kits made `npm test` red the moment a line was
    // removed — which is the one thing its own documentation says to do.
    const fewer = { cards: inPlay.cards.filter((id) => id !== 'snare') };

    expect(cardsInPlay(fewer, STORE)).not.toContain('snare');
    expect(cardsInPlay(fewer, STORE)).toHaveLength(inPlay.cards.length - 1);
    // And every id it does name is a card of a kit — that is the only promise.
    for (const card of CARDS) expect(KITS.map((one) => one.id)).toContain(card.id);
  });
});

describe('setting the match up', () => {
  it('starts on a position, with the lower camp opening unless told otherwise', () => {
    const { saved } = session([['start-game', BARE]]);

    expect(saved?.id).toBe('a-saved');
    expect(saved?.opening).toBe('lower');
    expect(saved?.played).toEqual([]);
    // **A fresh match on a bare position carries no card** (4.1.4): its decks
    // are empty, and `king` and `queen` are not cards. What it uses is written
    // down the moment a deck is given.
    expect(saved?.cards).toEqual([]);

    expect(session([['start-game', BARE, 'upper']]).saved?.opening).toBe('upper');
  });

  it('refuses a start with no position, and a camp that is not one', () => {
    expect(() => session([['start-game']])).toThrow(/needs a position/);
    expect(() => session([['start-game', BARE, 'middle']])).toThrow(/not a side: middle/);
    expect(() => session([['start-game', '']])).toThrow(/needs a position/);
  });

  it('deals the first four cards of a deck into the hand, and keeps the rest', () => {
    const { saved } = session([
      ['start-game', BARE],
      ['lower', 'deck', 'snare,bolt,archer,pikeman,escort,herald'],
    ]);
    const match = asMatch(saved as SavedMatch);

    expect(match.sides.lower.hand).toEqual(['snare', 'bolt', 'archer', 'pikeman']);
    expect(match.sides.lower.deck).toEqual(['escort', 'herald']);
  });

  it('deals a short deck entirely into the hand, and leaves nothing under it', () => {
    const { saved } = session([
      ['start-game', BARE],
      ['lower', 'deck', 'snare,bolt'],
    ]);
    const match = asMatch(saved as SavedMatch);

    expect(match.sides.lower.hand).toEqual(['snare', 'bolt']);
    expect(match.sides.lower.deck).toEqual([]);
  });

  it('gives a camp no cards at all when it is given no deck — what a mate needs', () => {
    const match = asMatch(freshMatch('t', BARE, 'lower', REFS, 2026, RULES));

    expect(match.sides.lower.hand).toEqual([]);
    expect(match.sides.upper.deck).toEqual([]);
  });

  it('freezes the setting up at the first move', () => {
    const { saved } = session([
      ['start-game', BARE],
      ['lower', 'consecrate:white'],
    ]);

    expect(() => withDeck(saved as SavedMatch, 'lower', ['snare'], STORE, IDS)).toThrow(/the match has begun/);
  });

  it('refuses a card this simulation does not hold', () => {
    const only = cardsInPlay({ cards: ['archer'] }, STORE);
    const saved = freshMatch('t', BARE, 'lower', STORE.latest(only), 2026, RULES);

    expect(() => withDeck(saved, 'lower', ['archer', 'snare'], STORE, only)).toThrow(/not in this simulation: snare/);
    expect(withDeck(saved, 'lower', ['archer'], STORE, only).decks.lower).toEqual(['archer']);
  });

  it('refuses a deck with no cards after it, and a camp followed by nothing', () => {
    expect(() => session([['start-game', BARE], ['lower', 'deck']])).toThrow(/needs its cards/);
    expect(() => session([['start-game', BARE], ['lower']])).toThrow(/lower what\?/);
  });

  it('refuses every line before a saved exists, and a verb nobody knows', () => {
    expect(() => session([['show']])).toThrow('name the match first, as in <match> show … — start-game prints its name');
    expect(() => session([[]])).toThrow(/a verb is needed/);
    expect(() => session([['start-game', BARE], ['lower', 'dance:twice']])).toThrow(/unknown action: dance/);
  });
});

/**
 * **A position written down once, and reused** — story 3.8.2, second part.
 *
 * `start-game-from <name>` spares retyping a position line and the decks with it.
 * A start of a match is a row of its own: a match is throwaway, a start is not.
 */
describe('a position written down once', () => {
  const MATE =
    'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage';

  it('starts a match from its board, its opening camp and its decks', () => {
    const { saved, text } = session(
      [['start-game-from', 'the-mate']],
      { 'the-mate': JSON.stringify({ position: MATE, opening: 'upper', decks: { lower: ['snare', 'bolt'], upper: ['archer'] } }) },
    );

    expect(saved?.position).toBe(MATE);
    expect(saved?.opening).toBe('upper');
    expect(saved?.decks).toEqual({ lower: ['snare', 'bolt'], upper: ['archer'] });
    expect(saved?.played).toEqual([]);
    // And it says which file it came from, so a wrong one is noticed at once.
    expect(text).toContain('from the start of a match called the-mate');
    expect(text).toContain('upper to play');
  });

  it('is the same match as typing start and the two deck lines by hand', () => {
    const byHand = session([
      ['start-game', MATE, 'lower'],
      ['lower', 'deck', 'snare,bolt'],
      ['upper', 'deck', 'archer'],
    ]);
    const written = session(
      [['start-game-from', 'the-mate']],
      { 'the-mate': JSON.stringify({ position: MATE, opening: 'lower', decks: { lower: ['snare', 'bolt'], upper: ['archer'] } }) },
    );

    // One line instead of three, and not one character of difference.
    expect(written.saved).toEqual(byHand.saved);
    // `start-game-from` prints a heading first, then the very same board. The last
    // line typed by hand is a `deck`, which since 4.1.5 says what it did
    // before drawing — so what is compared is the drawing, which is what « the
    // same match » means here. Two lines dropped: the sentence, and the blank.
    const drawn = byHand.text.split('\n').slice(2).join('\n');
    expect(drawn).toContain('to start again from here:');
    expect(written.text.endsWith(drawn), written.text).toBe(true);
  });

  it('needs nothing but a position — the opening camp and the decks may be left out', () => {
    const { saved } = session([['start-game-from', 'bare']], { bare: JSON.stringify({ position: MATE }) });

    expect(saved?.opening).toBe('lower'); // OPENING_SIDE, as `start-game` does without one
    expect(saved?.decks).toEqual({ lower: [], upper: [] });
  });

  it('puts the head of each deck in the hand, as a deck line does', () => {
    // The hand is NOT a field of the file: it is the first `handSize` cards of
    // the deck. Six cards written, four in hand, two left to draw.
    const six = ['snare', 'bolt', 'archer', 'escort', 'pikeman', 'blink'];
    const { text } = session(
      [['start-game-from', 'six']],
      { six: JSON.stringify({ position: MATE, decks: { lower: six } }) },
    );

    expect(RULES.handSize).toBe(4);
    expect(text).toContain('hand snare, bolt, archer, escort · deck 2');
  });

  it('names the file in every sentence it refuses, and the name when there is no file', () => {
    expect(() => session([['start-game-from']])).toThrow(/start-game-from needs a name, as in start-game-from checkmate-in-the-corner/);
    expect(() => session([['start-game-from', '']])).toThrow(/start-game-from needs a name/);
    expect(() => session([['start-game-from', 'nope']])).toThrow(
      // ⚠️ **Written out in full, not `positionsNamed()`.** Comparing against
      // what the function the code uses gives back would make the test pass
      // whatever it gave. Vitest runs from the root of the repository, so that is
      // the name.
      'there is no start of a match called nope',
    );
  });

  it('refuses a file that is not JSON, and one that is not an object', () => {
    const bad = (held: string) => () => session([['start-game-from', 'x']], { x: held });

    expect(bad('{ "position": }')).toThrow(/the start of a match called x is not readable JSON/);
    expect(bad('[]')).toThrow(/the start of a match called x must hold \{ "position"/);
    expect(bad('null')).toThrow(/must hold \{ "position"/);
    expect(bad('"a1:thief@lower/hero:thief"')).toThrow(/must hold \{ "position"/);
  });

  it('names a key that means nothing — `deck` written for `decks`', () => {
    // The silent failure this guards against: `deck` would start the match
    // with two empty decks and say nothing at all.
    expect(() =>
      session([['start-game-from', 'x']], { x: JSON.stringify({ position: MATE, deck: { lower: ['snare'] } }) }),
    ).toThrow(/has keys that mean nothing: deck \(expected position, opening, decks, seed\)/);
    expect(() =>
      session([['start-game-from', 'x']], { x: JSON.stringify({ position: MATE, hand: ['snare'], facing: 'n' }) }),
    ).toThrow(/keys that mean nothing: hand, facing/);
  });

  it('takes a written seed, so the situation plays out the same way every time', () => {
    // A position written down once is for studying one situation, and a drawn
    // square that changed every run would make it a different situation. Left
    // out, the clock gives one (3.10).
    const written = JSON.stringify({ position: MATE, seed: 7 });
    const opened = session([['start-game-from', 'x']], { x: written });

    expect(opened.saved?.seed).toBe(7);
    // And a seed that is not a whole number stops everything, naming the file:
    // `"seed": "soon"` would otherwise be dropped and the match would draw from
    // somewhere else, in silence.
    expect(() => session([['start-game-from', 'x']], { x: JSON.stringify({ position: MATE, seed: 'soon' }) })).toThrow(
      /has a "seed" that is not a whole number: soon/,
    );
  });

  it('is given the clock\u2019s seed when it writes none down', () => {
    const opened = session([['start-game-from', 'x']], { x: JSON.stringify({ position: MATE }) });

    expect(opened.saved?.seed).toBe(2026);
  });

  it('refuses a file with no position, an empty one, or one that is not a string', () => {
    const bad = (held: object) => () => session([['start-game-from', 'x']], { x: JSON.stringify(held) });

    expect(bad({})).toThrow(/needs a "position": the board, written as one line/);
    expect(bad({ position: '' })).toThrow(/needs a "position"/);
    expect(bad({ position: 42 })).toThrow(/needs a "position"/);
  });

  it('refuses an opening camp that is not one, and decks that are not lists per camp', () => {
    const bad = (held: object) => () => session([['start-game-from', 'x']], { x: JSON.stringify(held) });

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
    const noHero = () => session([['start-game-from', 'x']], { x: JSON.stringify({ position: 'a1:pikeman@lower' }) });

    expect(noHero).toThrow(/the start of a match called x: lower has no hero on this board/);
    // A position typed on the command line needs no such help: it is on screen.
    expect(() => session([['start-game', 'a1:pikeman@lower']])).toThrow(/^lower has no hero on this board/);
  });

  it('refuses a card the simulation does not hold, and a position that is not one', () => {
    expect(() =>
      session([['start-game-from', 'x']], { x: JSON.stringify({ position: MATE, decks: { lower: ['dragon'] } }) }),
    ).toThrow(/not in this simulation: dragon/);
    expect(() => session([['start-game-from', 'x']], { x: JSON.stringify({ position: 'z9:thief@lower' }) })).toThrow();
  });

  /**
   * **The starts of a match the repository ships, read in the database.**
   *
   * A start nobody can begin is worse than no start at all: it is found months
   * later, by whoever trusted it.
   *
   * ⚠️ **It reads them in the database** since 4.3.1, and not in
   * `packages/simulation/positions/`, which used to hold them and is gone: they
   * are written in
   * `supabase/migrations/20261129120100_seed_data_matches.sql`. So this test
   * catches **two** things — a start that can no longer be played, and a value
   * badly written in that SQL, which nobody would proofread by hand.
   */
  it('plays every start of a match the game ships, for real', async () => {
    const found = await theBase().select(START_TABLE, { scope: LOCAL, shipped: true }, { by: 'name', ascending: true });

    expect(found.length, 'the base holds no start of a match shipped with the game').toBeGreaterThan(0);
    for (const row of found) {
      const name = row.name as string;
      // **The real list of cards**, read on the disk: a shipped start may name
      // any card of the simulation, and if it names one that `cards.json` does
      // not hold, this test must turn red — that is exactly what it promises.
      const { saved } = session([['start-game-from', name]], { [name]: JSON.stringify(startWritten(row)) }, realInPlay);

      expect(saved?.position, name).toBeDefined();
      // Named after what it is, not after a counter.
      expect(name, `${name} is not named after what it holds`).toMatch(/^[a-z][a-z-]*[a-z]$/);
    }
  });

  /**
   * ⚠️ **Read in the database** since 4.3.1: this start of a match is written in
   * the seed file, and that is where it has to be looked for.
   */
  it('holds the mate of the complete case, and it is the very position the story writes', async () => {
    const [row] = await theBase().select(START_TABLE, { scope: LOCAL, name: 'checkmate-in-the-corner' });
    const { saved, text } = session([['start-game-from', 'checkmate-in-the-corner']], {
      'checkmate-in-the-corner': JSON.stringify(startWritten(row as Readonly<Record<string, unknown>>)),
    });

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
      ['start-game', BARE],
      ['lower', 'deck', 'snare'],
      ['lower', 'consecrate:white'],
      ['lower', 'endTurn'],
      ['upper', 'consecrate:white'],
      ['upper', 'endTurn'],
      ['lower', 'consecrate:white'],
      ['lower', 'playCard:snare:b2'],
    ]);
    const played = saved as SavedMatch;
    expect(asMatch(played).board.itemAt(9)).toEqual({ does: 'killer', side: 'lower' });

    // The list is emptied — and it changes nothing, because the saved holds the
    // card. Reading it through `cardsInPlay` would now give nothing at all.
    expect(cardsInPlay({ cards: [] }, STORE)).toEqual([]);
    expect(asMatch(played).board.itemAt(9)).toEqual({ does: 'killer', side: 'lower' });
    expect(played.cards.some((card) => card.id === 'snare')).toBe(true);
  });

  it('keeps the lines as they were typed, refused ones included', () => {
    const { saved } = session([
      ['start-game', BARE],
      ['upper', 'consecrate:white'], // not upper's turn
    ]);

    expect(saved?.played).toEqual([{ by: 'upper', action: 'consecrate:white' }]);
    // Replaying it refuses it again: the history is what was typed.
    expect(asMatch(saved as SavedMatch).toPlay).toBe('lower');
  });

  it('reads several actions in one argument, as show-board does', () => {
    const { saved } = session([
      ['start-game', BARE],
      ['lower', 'consecrate:white,endTurn'],
    ]);

    expect(saved?.played).toEqual([
      { by: 'lower', action: 'consecrate:white' },
      { by: 'lower', action: 'endTurn' },
    ]);
    expect(asMatch(saved as SavedMatch).toPlay).toBe('upper');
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
  const drawnOf = (position: string) => drawMatch(asMatch(freshMatch('t', position, 'lower', REFS, 2026, RULES)), CARDS);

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
    // ⚠️ **To WHOM, since story 4.9** — the legend said `gives 1 of range` flat
    // out, four lines under the `protects` line that does say who (review pass
    // 7, minor 41). A lift reaches shooters and casters only, and it takes its
    // occupant's neighbours away; something that HAMPERS hampers everybody, so
    // the two are two sentences.
    expect(drawn).toContain('gives 1 of range to whoever shoots or casts here, and takes its neighbours away');
    expect(drawnOf(`g6:range-down-1 ${BARE}`)).toContain('gives -1 of range to whoever stands here');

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
    expect(drawn).toContain(
      'a mountain, stops shots, and shelters whoever stands here, gives 1 of range to whoever shoots or casts here, and takes its neighbours away',
    );
    // ⚠️ **« unless it has acted from here » since story 4.9**: a piece that
    // shot or cast from the shelter is reachable from afar, and this legend is
    // the only sentence a terminal player reads about a fortress.
    expect(drawn).toContain('a fortress, nobody is struck here unless it has acted from here, and nobody strikes from here');
  });

  /**
   * **The drawing shows the board AS IT STANDS, not as the cards print it** —
   * ADR-15, and nothing held it here *(review of story 4.1.2, 2026-11-28)*.
   *
   * ⚠️ **This is the board a human actually reads.** Story 4.1.2 pinned the
   * same choice in `apps/web/lib/game.ts`, which no file imports; `drawMatch`
   * is what `/simulation` and `npm run match` print. Swapping both
   * `boardInForce(match)` of this file for `match.board` broke **0 tests on
   * 2492** — measured before this one was written.
   *
   * An empty fortress bars nobody, because one has to be able to walk in to
   * take it. Put a piece in it and it closes on the other camp — and that is
   * read off its occupant, never written in the position.
   */
  it('draws a taken fortress as closed, which the printed board does not say', () => {
    const empty = drawnOf(`a4:name-fortress+protects ${BARE}`);
    const held = drawnOf(`a4:name-fortress+protects a4:keeper@lower/move-1 ${BARE}`);

    // The witness: nobody is barred while nobody stands there.
    expect(empty).toContain('a fortress, nobody is struck here');
    expect(empty).not.toContain('stops enemies');
    // And once held, the legend says so — which only the board in force knows.
    expect(held).toContain('a fortress, stops enemies');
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
    const drawn = drawMatch(asMatch(freshMatch('t', BARE, 'lower', REFS, 2026, RULES)), CARDS);

    expect(drawn).toContain('a  b  c  d  e  f  g  h');
    expect(drawn).toContain('king@lower · hero');
    expect(drawn).toContain('queen@upper · hero');
    expect(drawn).toContain('turn 1 — lower to play, consecrating · awaiting a colour');
    expect(drawn).toContain('lower  crystals none · hand none · deck 0');
    expect(drawn).toContain(`to start again from here: ${BARE}`);
  });

  it('names the card a summoned creature comes from', () => {
    const summoned = `d1:king@lower/move-1/hero c4:archer-1@lower/ray:4:n d8:queen@upper/move-1/hero`;
    const drawn = drawMatch(asMatch(freshMatch('t', summoned, 'lower', REFS, 2026, RULES)), CARDS);

    // `archer-1` comes from the card `archer`, and the legend says so.
    expect(drawn).toContain('archer-1@lower · from archer · holds ray 4, facing n');
  });

  it('names a card a piece carries outright, and nothing for a piece from no card', () => {
    const mixed =
      'd1:king@lower/move-1/hero c4:archer@lower/ray:4:n f4:orc@upper/armor-2 g4:ghost-2@upper d8:queen@upper/move-1/hero';
    const drawn = drawMatch(asMatch(freshMatch('t', mixed, 'lower', REFS, 2026, RULES)), CARDS);

    expect(drawn).toContain('archer@lower · from archer · holds ray 4, facing n');
    expect(drawn).toContain('orc@upper · armor 2');
    expect(drawn).not.toContain('from orc');
    // A numbered id whose stem is no card either: `ghost-2` comes from nothing.
    expect(drawn).toContain('ghost-2@upper');
    expect(drawn).not.toContain('from ghost');
  });

  it('draws a case object, and keeps the piece standing on it visible', () => {
    const hidden = `b2:killer@lower ${BARE}`;
    expect(drawMatch(asMatch(freshMatch('t', hidden, 'lower', REFS, 2026, RULES)), CARDS)).toContain(
      "lower's killer — an object",
    );

    const under = `d1:killer@upper ${BARE}`;
    const drawn = drawMatch(asMatch(freshMatch('t', under, 'lower', REFS, 2026, RULES)), CARDS);
    // The unit wins the square's letter; the object still has its legend line.
    expect(drawn).toContain('king@lower · hero');
    expect(drawn).toContain("upper's killer — an object");
  });

  it('gives two pieces of one card two different letters', () => {
    const twins = 'd1:king@lower/move-1/hero a1:archer@lower/ray:2:n b1:archer-2@lower/ray:2:n d8:queen@upper/move-1/hero';
    const drawn = drawMatch(asMatch(freshMatch('t', twins, 'lower', REFS, 2026, RULES)), CARDS);
    const letters = [...drawn.matchAll(/^ {2}(\S)\s{2}[a-h]\d/gm)].map((found) => found[1]);

    expect(new Set(letters).size).toBe(letters.length);
  });

  it('runs out of letters, and says so rather than drawing two pieces the same', () => {
    // Twenty-six letters for a camp. A twenty-seventh piece gets `?` — which is
    // ugly on purpose: two pieces sharing a letter would be a lie.
    const files = 'abcdefgh';
    const crowd = [...Array(26).keys()].map((at) => `${files[at % 8] as string}${Math.floor(at / 8) + 1}:m${at}@lower`);
    const packed = `h4:king@lower/move-1/hero ${crowd.join(' ')} d8:queen@upper/move-1/hero`;
    const drawn = drawMatch(asMatch(freshMatch('t', packed, 'lower', REFS, 2026, RULES)), CARDS);

    expect(drawn).toContain('?');
  });

  it('says the match is over, and why', () => {
    const { text } = session([
      ['start-game', 'a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero'],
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
      ['start-game', 'd1:king@lower/move-1/hero c1:chamberlain@lower d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'snare,bolt,archer,pikeman,escort'],
      ['lower', 'consecrate:white'],
    ]);

    expect(text).toContain('the chamberlain awaits an answer: keep, or set his power off');
  });

  it('counts the activations left in words, one, none, or several', () => {
    const one = drawMatch(asMatch(freshMatch('t', BARE, 'lower', REFS, 2026, RULES)), CARDS);
    expect(one).toContain('awaiting a colour');

    const played = session([['start-game', BARE], ['lower', 'consecrate:white']]).saved as SavedMatch;
    expect(drawMatch(asMatch(played), CARDS)).toContain('one activation left');

    // Two a turn: a setting, and the Herald hands one over in a real match.
    // ⚠️ **The settings are set ON the match** since 4.2: it is the match that
    // carries them, no longer an argument beside it.
    const twice = { ...played, rules: { ...RULES, activationsPerTurn: 2 } };
    expect(drawMatch(matchOf(twice, cardsOfMatch(played, STORE)), CARDS)).toContain('2 activations left');

    const spent = session([
      ['start-game', 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero'],
      ['lower', 'consecrate:white'],
      ['lower', 'move:d1:d2'],
    ]).saved as SavedMatch;
    expect(drawMatch(asMatch(spent), CARDS)).toContain('no activation left');
  });

  it('says only that the match is over — the engine already said why', () => {
    // Printing the outcome again below the grid repeated the event word for
    // word (review 3.8.1). The drawing says what is left to do: nothing.
    const over = { ...asMatch(freshMatch('t', BARE, 'lower', REFS, 2026, RULES)), over: { because: 'noAttack' as const } };

    expect(drawMatch(over, CARDS)).toContain('the match is over');
    expect(drawMatch(over, CARDS)).not.toContain('noAttack');
  });
});

describe('a match that is over', () => {
  it('says so, changes nothing, and keeps the line all the same', () => {
    const resigned = session([
      ['start-game', BARE],
      ['lower', 'resign'],
    ]).saved as SavedMatch;

    expect(asMatch(resigned).over).toEqual({ winner: 'upper', because: 'resignation' });

    const after = playOn(resigned, 'lower', 'consecrate:white', cardsOfMatch(resigned, STORE));
    expect(after.text).toContain('the match is over');
    // The board has not moved, and the outcome is the same one.
    expect(asMatch(after.match).over).toEqual({ winner: 'upper', because: 'resignation' });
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
      ['start-game', 'd1:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'snare,bolt,force-wall,second-wind'],
    ]).saved as SavedMatch);

  it('prints the squares the card allows, and says what it asks for', () => {
    const text = whereFor(asMatch(saved()), 'lower', 'snare', []);

    expect(text).toContain('snare — choice 1 of 1: a square — empty, in your own camp, hiding no object');
    expect(text).toContain('a1 b1 c1 e1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2');
    expect(text).not.toContain(' d1 '); // the hero stands there
  });

  it('prints one block per choice, each read with the clicks already made', () => {
    const match = asMatch(saved());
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
    const allowed = whereFor(asMatch(start), 'lower', 'snare', []);

    // A square it prints goes through; one it does not is refused.
    const ready = session([
      ['start-game', 'd1:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'snare,bolt,force-wall,second-wind'],
      ['lower', 'consecrate:white'],
      ['lower', 'endTurn'],
      ['upper', 'consecrate:white'],
      ['upper', 'endTurn'],
      ['lower', 'consecrate:white'],
    ]).saved as SavedMatch;

    expect(allowed).toContain('b2');
    expect(playOn(ready, 'lower', 'playCard:snare:b2', cardsOfMatch(ready, STORE)).text).toContain('lays an object on b2');

    expect(allowed).not.toContain(' b5');
    expect(playOn(ready, 'lower', 'playCard:snare:b5', cardsOfMatch(ready, STORE)).text).toContain(
      'that is not a square the card allows',
    );
  });

  it('says what each kind of choice asks for, and says nowhere when there is none', () => {
    // One card per shape of sentence: a range counted from the hero, a shot
    // that goes through anything, a condition on the square, and a choice with
    // no condition at all.
    const alone = session([
      ['start-game', 'd4:king@lower/move-1/hero c4:archer@lower/ray:3:n d8:queen@upper/move-1/hero'],
      ['lower', 'deck', 'bolt,retreat,second-wind'],
    ]).saved as SavedMatch;
    const match = asMatch(alone);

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
    const match = asMatch(saved());

    expect(() => whereFor(match, 'lower', 'wyvern', [])).toThrow(/not a card of this match: wyvern/);
    expect(() => whereFor(match, 'lower', 'archer', [])).toThrow(/archer asks for nothing/);
  });

  it('is reached through the command, and refuses a where with no card', () => {
    expect(
      session([
        ['start-game', BARE],
        ['lower', 'where', 'snare'],
      ]).text,
    ).toContain('snare — choice 1 of 1');
    expect(() => session([['start-game', BARE], ['lower', 'where']])).toThrow(/needs a card/);
  });

  it('reads the squares already clicked off the command line', () => {
    const { text } = session([
      ['start-game', 'd1:king@lower/move-1/hero c4:archer@lower/ray:3:n d8:queen@upper/move-1/hero'],
      ['lower', 'where', 'force-wall', 'c4'],
    ]);

    expect(text).toContain('you clicked c4');
  });
});

describe('show, which plays nothing', () => {
  it('draws the saved without touching it', () => {
    const { saved } = session([['start-game', BARE]]);
    const shown = answer([(saved as SavedMatch).id, 'show', 'board'], { rules: RULES, store: STORE, inPlay, seed: 2026, now: 'x', readPosition: noPosition, positions: [], shippedPositions: [], read: () => JSON.stringify(saved) });

    expect(shown.match).toBeUndefined();
    expect(shown.text).toContain('turn 1 — lower to play');
  });

  /**
   * **`show board <camp>` draws it as that camp sees it** (3.14). Without a
   * camp the whole truth is drawn, which is what the simulation wants: one
   * person plays both sides, and hiding half the board from them would make
   * the tool useless.
   */
  describe('from one camp', () => {
    const HIDING = `b3:killer@lower/hidden g7:killer@upper ${BARE}`;
    const drawn = (...rest: string[]) => {
      const { saved } = session([['start-game', HIDING]]);
      return answer([(saved as SavedMatch).id, 'show', 'board', ...rest], {
        rules: RULES,
        store: STORE,
        inPlay,
        seed: 2026,
        now: 'x',
        readPosition: noPosition, positions: [], shippedPositions: [],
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
      ['start-game', position],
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
    expect(() => session([['start-game', BARE], ['lower', 'face:h2']])).toThrow(/needs a square and a direction/);
  });
});

describe('every line names its match', () => {
  /** A log of the shape a real one has — the shape check demands all of it. */
  const logNamed = (id: string): string => JSON.stringify(freshMatch(id, BARE, 'lower', REFS, 2026, RULES));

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
  const context = { rules: RULES, store: STORE, inPlay, seed: 2026, now: 'x', readPosition: noPosition, positions: [], shippedPositions: [], read: readThree };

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
   * match holding nothing but a refusal is one more row to delete.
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

    // **And the line it played comes back, like any other move** — finding 20,
    // third pass of the review of 4.2. It was dropped here, so a derived match
    // was kept with an EMPTY witness: one line in the log, zero move recorded,
    // and the two never lined up again.
    expect(taken.lines?.map((one) => [one.side, one.typed])).toEqual([['lower', 'lower consecrate:white']]);
    expect(taken.lines?.[0]?.events.map((event) => event.type)).toContain('consecrated');
    // The control case: a refused derive keeps nothing, because nothing is
    // written — no folder, hence no witness to write into.
    expect(turned.lines).toBeUndefined();
  });

  it('refuses a line written the old way, with the camp or show first', () => {
    // "there is no match called lower" would be true and useless.
    expect(() => answer(['lower', 'consecrate:white'], context)).toThrow(
      'name the match first, as in <match> lower … — start-game prints its name',
    );
    expect(() => answer(['upper', 'endTurn'], context)).toThrow(/name the match first, as in <match> upper/);
    expect(() => answer(['show', 'board'], context)).toThrow(/name the match first, as in <match> show/);
  });

  it('refuses a match that does not exist, and a match followed by nothing', () => {
    expect(() => answer(['nowhere', 'show', 'board'], context)).toThrow(
      'there is no match called nowhere',
    );
    // ⚠️ **And with `keptIn`, it says WHERE to look** (4.3): every production
    // caller sets it, so that is the sentence the player reads.
    expect(() => answer(['nowhere', 'show', 'board'], { ...context, keptIn: 'the database — local' })).toThrow(
      'there is no match called nowhere: look in the database — local',
    );
    // The sentence reads the list of verbs: `keep-as` went out of it at 4.3.1.
    expect(() => answer([OLDEST], context)).toThrow(
      `${OLDEST} what? show, delete-game, rename-game, save-position, demo-game, undemo-game, or a camp followed by deck, where or an action`,
    );
  });

  it('names the match when the one it names cannot be read', () => {
    // ⚠️ **It names the MATCH, not a file path** *(4.3)*: a match is a row of
    // the database, and the `matches/x/match.json` it used to name would send
    // somebody rummaging through a folder that is gone.
    // ⚠️ **The WHOLE sentence, and nothing after it** *(review 4.3.2, finding
    // 8)*: `toThrow` with a string looks for a **substring**, so the old one,
    // cut off after the verb, still passed on a message that said
    // `start-game`. Measured: with `START_GAME = 'start-banana'`, it stayed
    // green.
    expect(() => answer(['x', 'show', 'board'], { ...context, read: () => '{ not json' })).toThrow(
      'the match called x is not readable: delete it, or begin a new match with start-game',
    );
  });

  /** Every field the shape check demands, one wrong at a time. */
  it('refuses a log that is JSON but not a match', () => {
    const bad = (held: unknown) => () => checkedLog('the match called x', held);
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
    // ⚠️ **The settings are demanded** (4.2). Taking them back from
    // `default.json` when they are missing is the defect this story closes: the
    // match would be replayed with today's numbers without anything saying so.
    expect(bad({ ...whole, rules: undefined })).toThrow(/it carries no rules/);
    expect(bad({ ...whole, rules: [] })).toThrow(/it carries no rules/);
    expect(bad({ ...whole, rules: null })).toThrow(/it carries no rules/);
    expect(bad({ ...whole, rules: 'default.json' })).toThrow(/it carries no rules/);
    expect(bad({ ...whole, played: undefined })).toThrow(/its played lines are not lines/);
    expect(bad({ ...whole, played: [{ by: 'lower' }] })).toThrow(/its played lines are not lines/);
    expect(bad({ ...whole, played: [{ by: 'middle', action: 'endTurn' }] })).toThrow(/not lines/);
    expect(bad({ ...whole, played: [null] })).toThrow(/not lines/);
    // And the whole thing goes through.
    expect(checkedLog('the match called x', whole).id).toBe('x');
  });

  it('says which match is being replayed, and at which move', () => {
    // A single file since 4.1.7, and it carries the identifier: the folder no
    // longer gives it, since the cursor is no longer inside it.
    expect(openCursor('{"id":"2026-10-04T09-00-00-000Z","at":2}')).toEqual({
      id: '2026-10-04T09-00-00-000Z',
      at: 2,
    });
    expect(openCursor('{"id":"mate-in-nine","at":0}')).toEqual({ id: 'mate-in-nine', at: 0 });
  });

  it('is no replay at all when the cursor file says no match, or no move', () => {
    expect(openCursor(undefined)).toBeUndefined();
    expect(openCursor('{ not json')).toBeUndefined();
    expect(openCursor('{}')).toBeUndefined();
    expect(openCursor('{"at":-1}')).toBeUndefined();
    // The move is there, the identifier is missing — or is not a string, or is
    // empty. A half-written bookmark opens nothing, and breaks nothing.
    expect(openCursor('{"at":2}')).toBeUndefined();
    expect(openCursor('{"id":"","at":2}')).toBeUndefined();
    expect(openCursor('{"id":7,"at":2}')).toBeUndefined();
  });
});

// --------------------------------------------------------------- story 4.1.3

/** The context of those tests: a match, and the starts we say exist. */
const on = (saved?: SavedMatch, held: readonly string[] = []) => ({
  rules: RULES,
  store: STORE,
  inPlay,
  seed: 7,
  now: 'a-new-match',
  positions: held, shippedPositions: [],
  readPosition: noPosition,
  read: (id: string) => {
    if (saved === undefined || id !== saved.id) throw new Error('no such file');
    return JSON.stringify(saved);
  },
});

/** A new match, and a match on which a move has been played. */
const freshOne = (): SavedMatch =>
  answer(['start-game', 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage'], on()).match as SavedMatch;

const playedOn = (begun: SavedMatch): SavedMatch =>
  answer([begun.id, 'lower', 'consecrate:white'], on(begun)).match as SavedMatch;

describe('deleting a match', () => {
  it('says which match goes, and how far it had been played', () => {
    const begun = freshOne();
    const moved = playedOn(begun);

    const done = answer([moved.id, 'delete-game'], on(moved));

    expect(done.removed).toBe(moved.id);
    expect(done.match).toBeUndefined();
    expect(done.text).toBe(`deleted ${moved.id} — 1 move, and everything that was kept of it`);
  });

  /**
   * **An unreadable log is erased all the same**, and that is the reason `logOf`
   * was split up: until then the message said *« is not readable: delete it »*
   * and no verb could do it.
   */
  it('deletes a match whose log cannot be read at all', () => {
    const done = answer(['a-broken-one', 'delete-game'], { ...on(), read: () => 'not json at all' });

    expect(done.removed).toBe('a-broken-one');
    expect(done.text).toBe('deleted a-broken-one — everything that was kept of it');
  });

  it('refuses a word after it, and refuses at', () => {
    const begun = freshOne();

    expect(() => answer([begun.id, 'delete-game', 'now'], on(begun))).toThrow('delete-game takes nothing after it');
    expect(() => answer([begun.id, 'at', '0', 'delete-game'], on(begun))).toThrow(
      'delete-game takes no at: a match is deleted whole',
    );
  });

  it('refuses a match that is not there', () => {
    expect(() => answer(['nowhere', 'delete-game'], on())).toThrow('there is no match called nowhere');
    expect(() => answer(['nowhere', 'delete-game'], { ...on(), keptIn: 'the database — local' })).toThrow(
      'there is no match called nowhere: look in the database — local',
    );
  });
});

describe('naming a match', () => {
  it('keeps the name in the log, and leaves the id alone', () => {
    const begun = freshOne();

    const done = answer([begun.id, 'rename-game', 'the mate of the PRD'], on(begun));

    expect((done.match as SavedMatch).name).toBe('the mate of the PRD');
    expect((done.match as SavedMatch).id).toBe(begun.id);
    expect(done.text).toBe(`renamed ${begun.id} — the mate of the PRD`);
  });

  /** Typed without quotes, the name is joined back up — instead of answering nonsense. */
  it('joins a name typed without quotes', () => {
    const begun = freshOne();

    const done = answer([begun.id, 'rename-game', 'the', 'mate', 'of', 'the', 'PRD'], on(begun));

    expect((done.match as SavedMatch).name).toBe('the mate of the PRD');
  });

  it('refuses an empty name, and refuses at', () => {
    const begun = freshOne();
    const moved = playedOn(begun);

    expect(() => answer([begun.id, 'rename-game'], on(begun))).toThrow(
      'rename-game needs a name, as in rename-game "the mate of the PRD"',
    );
    expect(() => answer([begun.id, 'rename-game', '   '], on(begun))).toThrow('rename-game needs a name');
    expect(() => answer([moved.id, 'at', '0', 'rename-game', 'x'], on(moved))).toThrow(
      "rename-game takes no at: a name is the match's own",
    );
  });

  /** The name follows the **derived** match: the spread carries it, and the id underneath tells them apart. */
  it('is inherited by a match derived from it', () => {
    const moved = playedOn(freshOne());
    const named = answer([moved.id, 'rename-game', 'mine'], on(moved)).match as SavedMatch;

    const derived = answer([named.id, 'at', '0', 'lower', 'consecrate:black'], {
      ...on(named),
      now: 'the-branch',
    }).match as SavedMatch;

    expect(derived.name).toBe('mine');
    expect(derived.id).not.toBe(named.id);
  });

  /** **No migration**: a log written before 4.1.3 does not carry one, and reads fine. */
  it('is absent from a log written before it existed, which reads exactly as before', () => {
    const begun = freshOne();
    const { name, ...before } = { ...begun, name: undefined };

    expect(name).toBeUndefined();
    expect(checkedLog('somewhere', JSON.parse(JSON.stringify(before))).id).toBe(begun.id);
  });

  it('is refused when a hand-edited log holds something that is not text', () => {
    expect(() => checkedLog('somewhere', { ...freshOne(), name: 3 })).toThrow(
      'somewhere is not a match: its name is not a line of text',
    );
  });
});

/**
 * **A demonstration match** — story 4.3.3.
 *
 * ⚠️ **What these tests hold, and what no other was holding**: marking a match
 * stops it from taking a move. The database's trigger refuses it too, but a
 * test of the database says nothing about the sentence the player reads, and
 * the page never calls the database in its tests.
 */
describe('a match kept as a demonstration', () => {
  it('marks it, names it, and says so', () => {
    const begun = freshOne();

    const done = answer([begun.id, 'demo-game', 'the mate of the PRD'], on(begun));

    expect((done.match as SavedMatch).demo).toBe(true);
    expect((done.match as SavedMatch).name).toBe('the mate of the PRD');
    expect(done.text).toBe(`${begun.id} is a demonstration match now — the mate of the PRD`);
  });

  /** The name is mandatory — decision B of 2026-12-06. */
  it('refuses an empty name, and refuses at', () => {
    const begun = freshOne();
    const moved = playedOn(begun);

    expect(() => answer([begun.id, 'demo-game'], on(begun))).toThrow(
      'demo-game needs a name, as in demo-game "the mate of the PRD"',
    );
    expect(() => answer([begun.id, 'demo-game', '  '], on(begun))).toThrow('demo-game needs a name');
    expect(() => answer([moved.id, 'at', '0', 'demo-game', 'x'], on(moved))).toThrow(
      'demo-game takes no at: a match is marked whole',
    );
    expect(() => answer([moved.id, 'at', '0', 'undemo-game'], on(moved))).toThrow(
      'undemo-game takes no at: a match is unmarked whole',
    );
  });

  /**
   * ⚠️ **THE CONTROL CASE IS IN THE SAME TEST**: the same line, on the same
   * match, passes before the mark and is refused after it. Without it, a refusal
   * falling for some other reason would pass for a success.
   */
  it('is not played on — and the same line passes before it is marked', () => {
    const begun = freshOne();
    const played = answer([begun.id, 'lower', 'consecrate:white'], on(begun));
    expect(played.match).toBeDefined();

    const shown = answer([begun.id, 'demo-game', 'the mate'], on(begun)).match as SavedMatch;

    expect(() => answer([shown.id, 'lower', 'consecrate:white'], on(shown))).toThrow(
      `${shown.id} is a demonstration match: undemo-game it first, or play from a move with at`,
    );
  });

  /** And no deck either: handing one over would write on the match. */
  it('takes no deck either', () => {
    const begun = freshOne();
    const shown = answer([begun.id, 'demo-game', 'the mate'], on(begun)).match as SavedMatch;

    expect(() => answer([shown.id, 'lower', 'deck', 'snare'], on(shown))).toThrow('is a demonstration match');
  });

  /**
   * **But a new match is DERIVED from it**, and that is the second half of the
   * refusal's sentence. The demonstration is not touched, and the match that
   * comes out of it is not one — otherwise the move just typed would be refused
   * on it, by the database, after the screen had said yes.
   */
  it('derives a playable match, which is no demonstration', () => {
    const moved = playedOn(freshOne());
    const shown = answer([moved.id, 'demo-game', 'the mate'], on(moved)).match as SavedMatch;

    const derived = answer([shown.id, 'at', '0', 'lower', 'consecrate:black'], {
      ...on(shown),
      now: 'the-branch',
    }).match as SavedMatch;

    expect(derived.demo).toBe(false);
    expect(derived.id).not.toBe(shown.id);
  });

  /**
   * **The name of a derived match** — the user's decision of 2026-12-06,
   * written in the story: *« elle prend le nom suivi d'une marque (« le mat du
   * PRD (2) ») oui »*.
   *
   * ⚠️ **The chain is exercised, not only the first step**: deriving from the
   * derived one gives `(3)`. A test that stopped at `(2)` would pass with code
   * that always writes `(2)`.
   */
  it('gives a derived match the name of the demonstration, marked apart', () => {
    const moved = playedOn(freshOne());
    const shown = answer([moved.id, 'demo-game', 'le mat du PRD'], on(moved)).match as SavedMatch;

    const once = answer([shown.id, 'at', '0', 'lower', 'consecrate:black'], { ...on(shown), now: 'the-branch' })
      .match as SavedMatch;
    const twice = answer([once.id, 'demo-game', 'le mat du PRD (2)'], on(once)).match as SavedMatch;
    const again = answer([twice.id, 'at', '0', 'lower', 'consecrate:white'], { ...on(twice), now: 'the-second' })
      .match as SavedMatch;

    expect(once.name).toBe('le mat du PRD (2)');
    // The chain numbers itself: the derived one's derived one is (3).
    expect(again.name).toBe('le mat du PRD (3)');
    expect(markedApart('sans marque')).toBe('sans marque (2)');
  });

  /**
   * ⚠️ **The control case: an ORDINARY match passes its name through as it
   * is.** That is the decision of 4.1.3, and the mark must not touch it —
   * without this test, marking every derivation would pass.
   */
  it('leaves the name of a derived match alone when the source is no demonstration', () => {
    const moved = playedOn(freshOne());
    const named = answer([moved.id, 'rename-game', 'mine'], on(moved)).match as SavedMatch;

    const derived = answer([named.id, 'at', '0', 'lower', 'consecrate:black'], { ...on(named), now: 'the-branch' })
      .match as SavedMatch;

    expect(derived.name).toBe('mine');
  });

  it('is played on again once unmarked', () => {
    const begun = freshOne();
    const shown = answer([begun.id, 'demo-game', 'the mate'], on(begun)).match as SavedMatch;

    const back = answer([shown.id, 'undemo-game'], on(shown));

    expect((back.match as SavedMatch).demo).toBe(false);
    expect(back.text).toBe(`${shown.id} is played on again`);
    expect(answer([(back.match as SavedMatch).id, 'lower', 'consecrate:white'], on(back.match as SavedMatch)).match)
      .toBeDefined();
  });

  /** It keeps its name when it becomes playable again: it was named so as to be recognised. */
  it('keeps its name when it becomes playable again', () => {
    const begun = freshOne();
    const shown = answer([begun.id, 'demo-game', 'the mate'], on(begun)).match as SavedMatch;

    expect(((answer([shown.id, 'undemo-game'], on(shown)).match) as SavedMatch).name).toBe('the mate');
  });

  /** On a match that is not one, unmarking passes: the state asked for is already the right one. */
  it('passes on a match that was never marked', () => {
    const begun = freshOne();

    expect(answer([begun.id, 'undemo-game'], on(begun)).text).toBe(`${begun.id} is played on again`);
  });
});

describe('keeping a position as a starting situation', () => {
  it('writes the board, the camp to play, and the seed', () => {
    const begun = freshOne();

    const done = answer([begun.id, 'save-position', 'a-start-of-mine'], on(begun));

    expect(done.wrote).toEqual({
      name: 'a-start-of-mine',
      // Written out in full: this is the line that will be read back, and
      // recomputing it with the function under test would prove nothing.
      written: {
        position: 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage',
        opening: 'lower',
        seed: 7,
      },
    });
    expect(done.text.split('\n')).toEqual([
      'saved the start of a match called a-start-of-mine — 2 pieces, lower opens, seed 7',
      'start again with: start-game-from a-start-of-mine',
      'crystals and the turn are not kept: a situation is a start',
    ]);
  });

  /** **The very line the command prints**, and that is the promise. */
  it('writes the very line `show board` prints under « to start again from here »', () => {
    const begun = freshOne();
    const shown = answer([begun.id, 'show', 'board'], on(begun)).text;
    const printed = shown.split('to start again from here: ')[1]?.split('\n')[0];

    const done = answer([begun.id, 'save-position', 'a-start-of-mine'], on(begun));

    expect(done.wrote?.written.position).toBe(printed);
  });

  /** The camp to play, so that the situation **carries on** instead of starting over. */
  it('takes the camp to play, not the camp that opened', () => {
    const begun = freshOne();
    const after = answer([playedOn(begun).id, 'lower', 'endTurn'], on(playedOn(begun))).match as SavedMatch;

    const done = answer([after.id, 'save-position', 'a-start-of-mine'], on(after));

    expect(begun.opening).toBe('lower');
    expect(done.wrote?.written.opening).toBe('upper');
  });

  /** What a camp **owns** is its hand then its deck: there is no `hand` key. */
  it('writes what each camp owns, hand first then deck', () => {
    const begun = freshOne();
    const dealt = answer([begun.id, 'lower', 'deck', 'snare,bolt,archer'], on(begun)).match as SavedMatch;

    const done = answer([dealt.id, 'save-position', 'a-start-of-mine'], on(dealt));

    expect(done.wrote?.written.decks).toEqual({ lower: ['snare', 'bolt', 'archer'], upper: [] });
  });

  /** Read at the move asked for, not at the end — `at` is accepted because this is a read. */
  it('keeps the board as it stood at the move `at` names', () => {
    const begun = freshOne();
    const moved = playedOn(begun);

    const now = answer([moved.id, 'save-position', 'now-please'], on(moved));
    const before = answer([moved.id, 'at', '0', 'save-position', 'back-then'], on(moved));

    expect(before.wrote?.written.opening).toBe('lower');
    expect(now.wrote?.name).toBe('now-please');
    expect(before.wrote?.name).toBe('back-then');
  });

  it('refuses an empty name, two names, and a name that is not a file name', () => {
    const begun = freshOne();

    expect(() => answer([begun.id, 'save-position'], on(begun))).toThrow(
      'save-position needs a name, as in save-position a-start-of-mine',
    );
    expect(() => answer([begun.id, 'save-position', 'a', 'b'], on(begun))).toThrow('save-position takes one name');
    for (const wrong of ['Mon_Essai', '../escape', 'a b', '-leading', 'UPPER']) {
      expect(() => answer([begun.id, 'save-position', wrong], on(begun))).toThrow(
        'the name of a start of a match holds lowercase letters, digits and hyphens, as in a-start-of-mine',
      );
    }
  });

  /**
   * **A name already taken is refused, never overwritten.** ⚠️ **And no longer
   * because a file is committed** *(review of 2026-12-03, finding 41)*:
   * `save-as` writes no file, it is `starts.keep()` that writes a row of the
   * database. The reason is simpler, and it is enough: silently overwriting
   * somebody else's start of a match is a loss, and typing another name costs
   * nothing — hence the sentence "pick another name", the one this test pins
   * eight lines below.
   */
  it('refuses a name another start of a match already holds', () => {
    const begun = freshOne();

    expect(() => answer([begun.id, 'save-position', 'armies-deployed'], on(begun, ['armies-deployed']))).toThrow(
      'there is already a start of a match called armies-deployed: pick another name',
    );
    // And a free name passes, with the disk in the same state.
    expect(answer([begun.id, 'save-position', 'free-name'], on(begun, ['armies-deployed'])).wrote?.name).toBe('free-name');
  });
});

describe('where a replay stands', () => {
  it('is the cursor, held against the log it points at', () => {
    const moved = playedOn(freshOne());

    expect(standingIn({ id: moved.id, at: 1 }, moved)).toEqual({ id: moved.id, at: 1, played: 1 });
  });

  /** **Clamped**, and clamped here only: the page and the command read the same number. */
  it('never runs past the last move played', () => {
    const moved = playedOn(freshOne());

    expect(standingIn({ id: moved.id, at: 9 }, moved).at).toBe(1);
  });

  it('is nothing at all when no replay is open', () => {
    expect(standingOf({ rules: RULES, store: STORE, read: noPosition })).toBeUndefined();
  });

  /** A cursor that points at a match that has gone is not a replay under way. */
  it('is nothing at all when the match it names cannot be read', () => {
    expect(standingOf({ rules: RULES, store: STORE, cursor: { id: 'gone', at: 2 }, read: noPosition })).toBeUndefined();
  });

  it('is the standing of the match it names', () => {
    const moved = playedOn(freshOne());

    expect(
      standingOf({ rules: RULES, store: STORE, cursor: { id: moved.id, at: 1 }, read: () => JSON.stringify(moved) }),
    ).toEqual({ id: moved.id, at: 1, played: 1 });
  });
});

describe('a match as a list shows it', () => {
  it('carries its name and how far it was played', () => {
    const named = answer([freshOne().id, 'rename-game', 'mine'], on(freshOne())).match as SavedMatch;

    expect(listedMatch(named.id, JSON.stringify(named))).toEqual({ id: named.id, played: 0, name: 'mine' });
  });

  it('shows no name when the log holds none', () => {
    const begun = freshOne();

    expect(listedMatch(begun.id, JSON.stringify(begun))).toEqual({ id: begun.id, played: 0 });
  });

  /** A damaged log keeps its line: it is on opening it that we want the engine's sentence. */
  it.each([['not json at all'], [undefined], ['{}'], ['{"played":3}'], ['{"played":[],"name":4}']])(
    'counts nothing rather than falling over: %s',
    (text) => {
      expect(listedMatch('an-id', text as string | undefined)).toEqual({ id: 'an-id', played: 0 });
    },
  );
});

describe('what a start of a match says of itself', () => {
  it('counts the pieces, the terrain, the objects and the decks', () => {
    const seen = seenPosition(
      'a-start',
      JSON.stringify({
        position: 'a1:thief@lower/hero:thief b2:pikeman@lower c3:name-wood e8:mage@upper/hero:mage',
        opening: 'upper',
        decks: { lower: ['snare', 'bolt'], upper: ['archer'] },
        seed: 2026,
      }),
    );

    expect(seen).toEqual({
      name: 'a-start',
      facts: {
        position: 'a1:thief@lower/hero:thief b2:pikeman@lower c3:name-wood e8:mage@upper/hero:mage',
        opening: 'upper',
        pieces: { lower: 2, upper: 1 },
        terrain: 1,
        items: 0,
        decks: { lower: 2, upper: 1 },
        seed: 2026,
      },
    });
  });

  /** With neither `opening` nor `seed` written, it is the camp that opens by default, and no seed. */
  it('falls back to the opening camp when the file names none', () => {
    const seen = seenPosition('bare', JSON.stringify({ position: 'a1:thief@lower/hero:thief' }));

    expect(seen.facts?.opening).toBe('lower');
    expect(seen.facts?.seed).toBeUndefined();
    expect(seen.facts?.decks).toEqual({ lower: 0, upper: 0 });
  });

  /**
   * **It never breaks.** The page draws the whole list on every load: an
   * unreadable file must not take it down with it — it gives back the very
   * sentence the command would have printed.
   */
  it.each([
    ['not json', 'the start of a match called wrong is not readable JSON'],
    ['[]', 'the start of a match called wrong must hold { "position": "…" }'],
    ['{}', 'the start of a match called wrong needs a "position": the board, written as one line'],
    [
      '{"position":"a1:thief@lower/hero:thief","deck":[]}',
      'the start of a match called wrong has keys that mean nothing: deck (expected position, opening, decks, seed)',
    ],
  ])('hands back the command’s own sentence instead: %s', (text, said) => {
    const seen = seenPosition('wrong', text);

    expect(seen.facts).toBeUndefined();
    expect(seen.wrong).toBe(said);
  });
});

/**
 * **The matches written BEFORE story 4.1.4** — decision D9, on 2026-10-27.
 *
 * Their `cards` carries the **whole** cards, not references. A match is
 * nowhere else, and a failed conversion would lose it. So both shapes are
 * read,
 * and that is a branch, not a script.
 */
describe('a match written before the versions existed', () => {
  const OLD: SavedMatch = {
    id: 'an-old-one',
    position: 'd1:king@lower/move-1/hero c1:chamberlain@lower d8:queen@upper/move-1/hero',
    opening: 'lower',
    rules: RULES,
    decks: { lower: ['snare', 'bolt'], upper: [] },
    // The previous shape: the bodies, copied over whole.
    cards: CARDS,
    played: [],
    seed: 2026,
  };

  it('hands the engine the bodies it carries, and asks the store for nothing', () => {
    expect(cardsOfMatch(OLD, STORE)).toBe(CARDS);
  });

  it('still replays, board and deck alike', () => {
    const drawn = drawMatch(asMatch(OLD), cardsOfMatch(OLD, STORE));

    expect(drawn).toContain('chamberlain@lower');
    expect(asMatch(OLD).sides.lower.hand).toEqual(['snare', 'bolt']);
  });

  it('is told apart from the new form by what its entries carry', () => {
    const now: SavedMatch = { ...OLD, cards: STORE.latest(['snare', 'bolt']) };

    expect(now.cards).toEqual([{ id: 'snare', v: 1 }, { id: 'bolt', v: 1 }]);
    expect(cardsOfMatch(now, STORE).map((card) => card.id)).toEqual(['snare', 'bolt']);
  });

  /**
   * ⚠️ **What `show deck` says of it, and this is the branch the review found
   * bare** *(finding 1, on 2026-10-28)*. A match from before the story has no
   * version to show: the honest answer is the name on its own. The handover
   * said it had seen it by hand — and « une mesure faite une fois n'est pas un
   * test ».
   */
  it('shows its cards by their name alone, because nothing wrote a version down', () => {
    const shown = cardsOf(asMatch(OLD), LOWER, OLD.cards);

    expect(shown).toContain('hand    snare, bolt');
    expect(shown).not.toContain(' v1');
  });

  /** **The control case**: the same match in the new shape writes the version. */
  it('shows the version as soon as the match carries one', () => {
    const now: SavedMatch = { ...OLD, cards: STORE.latest(['snare', 'bolt']) };

    expect(cardsOf(asMatch(now), LOWER, now.cards)).toContain('hand    snare v1, bolt v1');
  });
});

// --------------------------------------------------------------- story 4.1.7


/**
 * **The gate both entry points pass before writing** — and it is what keeps a
 * dirty `git status` from being the consequence of a click.
 */
describe('the gate that keeps a match shipped with the game from being written', () => {
  const SHIPPED = ['mate-in-nine', 'another-one'];
  const nothing: Answer = { text: 'nothing was written' };

  it('lets through a line that writes nothing — a reading is always allowed', () => {
    expect(() => checkedToWrite(['mate-in-nine', 'show', 'board'], nothing, SHIPPED)).not.toThrow();
  });

  /**
   * **`save-position` on a shipped match passes**, and that is intended: it
   * writes a **start**, not the match. One starts from the position of the mate
   * of the PRD in order to play another one.
   */
  it('lets through save-position on a match the game ships, which writes a start and not the match', () => {
    const wrote: Answer = { text: 'saved', wrote: { name: 'from-the-mate', written: { position: 'a1:x@lower' } as never } };

    expect(() => checkedToWrite(['mate-in-nine', 'save-position', 'from-the-mate'], wrote, SHIPPED)).not.toThrow();
  });

  it.each([
    ['a move played on it', { text: 'played', match: { id: 'mate-in-nine' } as SavedMatch }],
    ['a rename', { text: 'renamed', match: { id: 'mate-in-nine' } as SavedMatch }],
    ['a delete', { text: 'deleted', removed: 'mate-in-nine' }],
  ])('refuses %s, and says what to do instead', (_what, done) => {
    expect(() => checkedToWrite(['mate-in-nine', 'whatever'], done as Answer, SHIPPED)).toThrow(
      'mate-in-nine is a match shipped with the game: nothing changes it — watch it with --from mate-in-nine',
    );
  });

  /**
   * ⚠️ **Without this refusal, the player would read a Postgres error.** The
   * database refuses the same thing, through two triggers, but its message shows
   * the match's hexadecimal fingerprint instead of its name.
   */
  it('lets a match of ones own through, whatever it writes', () => {
    const played: Answer = { text: 'played', match: { id: '2026-10-28T11-17-54-595Z' } as SavedMatch };

    expect(() => checkedToWrite(['2026-10-28T11-17-54-595Z', 'lower', 'endTurn'], played, SHIPPED)).not.toThrow();
  });

  it('is not troubled by a line with no words at all', () => {
    expect(() => checkedToWrite([], nothing, SHIPPED)).not.toThrow();
  });
});

/**
 * **A match is not given the name of another one** — story 4.3.4.
 *
 * The user, on 2026-12-05: *« on va se retrouver avec 36 parties du meme nom
 * donc »*. The identifier shown beside the name serves to **check** that one
 * is holding the right match, not to **find** which one.
 */
describe('the gate that keeps two matches from sharing a name', () => {
  const TAKEN = [
    { id: '01a24105-ca05-7a6f-bb2a-cce01c90024b', played: 0, name: 'test' },
    { id: '01a2457b-a4e2-7665-92be-707e1e01cac2', played: 3 },
  ];
  const renaming = (id: string, name: string): Answer => ({ text: 'renamed', match: { id, name } as SavedMatch });

  it('refuses a name another match already carries', () => {
    expect(() =>
      checkedToRename(['01a2457b-a4e2-7665-92be-707e1e01cac2', RENAME_GAME, 'test'], renaming('01a2457b-a4e2-7665-92be-707e1e01cac2', 'test'), TAKEN),
    ).toThrow('there is already a match called test: pick another name');
  });

  /** **Renaming oneself to one's own name passes**: nothing changes, so nothing is in the way. */
  it('lets a match keep the name it already has', () => {
    expect(() =>
      checkedToRename(['01a24105-ca05-7a6f-bb2a-cce01c90024b', RENAME_GAME, 'test'], renaming('01a24105-ca05-7a6f-bb2a-cce01c90024b', 'test'), TAKEN),
    ).not.toThrow();
  });

  it('lets a free name through', () => {
    expect(() =>
      checkedToRename(['01a2457b-a4e2-7665-92be-707e1e01cac2', RENAME_GAME, 'le mat'], renaming('01a2457b-a4e2-7665-92be-707e1e01cac2', 'le mat'), TAKEN),
    ).not.toThrow();
  });

  /**
   * ⛔ **The control case, and it is the one that counts.** A match keeps its
   * name at every move played: without the look at the verb, **playing** on a
   * match whose name another one carries would be refused.
   */
  it('says nothing of a move played on a match that shares a name', () => {
    expect(() =>
      checkedToRename(['01a2457b-a4e2-7665-92be-707e1e01cac2', 'lower', 'endTurn'], renaming('01a2457b-a4e2-7665-92be-707e1e01cac2', 'test'), TAKEN),
    ).not.toThrow();
  });

  it('is not troubled by a line that renames nothing', () => {
    expect(() => checkedToRename(['x', RENAME_GAME, 'y'], { text: 'nothing' }, TAKEN)).not.toThrow();
  });
});

/**
 * **The same gate, on a start of a match the game ships** — *hand check of
 * 2026-12-03*.
 *
 * Before, `delete-position armies-deployed` got through the verb and was only
 * stopped in the database: the player read *« delete from match_start failed:
 * … »*, Postgres's sentence. The trigger stays — it is what guarantees — but
 * the player now reads a sentence that speaks of their game.
 */
describe('the gate that keeps a start of a match shipped with the game from being erased', () => {
  const SHIPPED = ['armies-deployed', 'checkmate-in-the-corner'];

  it('refuses one the game ships, and says what may be done with it', () => {
    expect(() => checkedToEraseShipped('armies-deployed', SHIPPED)).toThrow(
      'armies-deployed is a start of a match shipped with the game: it can be started from, not erased',
    );
  });

  it('lets a start of ones own through', () => {
    expect(() => checkedToEraseShipped('from-the-mate', SHIPPED)).not.toThrow();
  });

  /** **And the verb passes it**, not only the function taken on its own. */
  it('is passed by delete-position itself, which erases nothing then', () => {
    const context = {
      ...on(undefined, ['armies-deployed', 'from-the-mate']),
      shippedPositions: ['armies-deployed'],
    };

    expect(() => answer(['delete-position', 'armies-deployed'], context)).toThrow('shipped with the game');
    // **The control case**: a start of one's own, in the same context, is erased.
    expect(answer(['delete-position', 'from-the-mate'], context).erased).toBe('from-the-mate');
  });
});

// --------------------------------------------------------------- story 4.1.5

/**
 * **The sentence `deck` prints, and the two lists it gives back** — story
 * 4.1.5, asked for on 2026-10-28: *« Pourquoi après avoir tapé "lower deck
 * snare,bolt,archer" je n'ai pas d'info qui s'affiche relative au fait que je
 * viens d'attribuer mes cartes au camp ? On peut pas rajouter ça ? »*
 */
describe('what a camp was given, said in a sentence', () => {
  /**
   * ⚠️ **The case that counts, and the only one that tells an honest sentence
   * from a copied one.** A hand is the first `handSize` cards of the deck —
   * **4** in the PRD's settings — so three cards handed over land **all** in
   * hand and the deck stays empty. A sentence that copied what was typed would
   * say "3 in deck", and that is exactly the confusion of 2026-10-28: *«
   * l'affichage me dit que j'ai en main 3 cartes mais rien dans le deck ??? »*.
   */
  it('counts the hand and the deck on the engine: three cards all land in hand', () => {
    const { text } = session([
      ['start-game', BARE, 'lower'],
      ['lower', 'deck', 'snare,bolt,archer'],
    ]);

    expect(text.split('\n')[0]).toBe('lower got 3 cards — 3 in hand, 0 in deck');
  });

  /** The control case: beyond the hand, the rest does go into the deck. */
  it('splits what is over the hand into the deck: five cards, four in hand', () => {
    const { text } = session([
      ['start-game', BARE, 'lower'],
      ['lower', 'deck', 'snare,bolt,archer,retreat,blink'],
    ]);

    expect(text.split('\n')[0]).toBe('lower got 5 cards — 4 in hand, 1 in deck');
    expect(RULES.handSize, 'the split above is the rules\u2019 hand size, not a number of its own').toBe(4);
  });

  it('says « card » for one, and « cards » for the rest', () => {
    const { text } = session([
      ['start-game', BARE, 'lower'],
      ['upper', 'deck', 'archer'],
    ]);

    expect(text.split('\n')[0]).toBe('upper got 1 card — 1 in hand, 0 in deck');
  });

  /** It comes **before** the board, not instead of it: we want both. */
  it('comes before the board, which is still drawn whole', () => {
    const { text } = session([
      ['start-game', BARE, 'lower'],
      ['lower', 'deck', 'snare'],
    ]);

    expect(text.split('\n')[1]).toBe('');
    expect(text).toContain('to start again from here:');
  });
});

/**
 * **What each camp holds, handed back and no longer merely printed** — story
 * 4.1.5.
 *
 * The page turns them into pills one clicks to open the card. It does **not**
 * look for card names in the printed text: it receives the lists. Without
 * that, `bolt` would get caught in the middle of a refusal, and the day a
 * sentence changed the pills would disappear in silence.
 */
describe('the cards each camp holds, handed back with the answer', () => {
  const dealt = () =>
    session([
      ['start-game', BARE, 'lower'],
      ['lower', 'deck', 'snare,bolt'],
      ['upper', 'deck', 'archer,retreat,blink,bolt,snare'],
    ]);

  it('names them, camp by camp, hand and deck apart — and says which match', () => {
    const { held, saved } = dealt();

    // **It says which match it speaks of**: a replay does not speak of the one
    // the page opened, and without that name the panel would lie on its label.
    expect(held?.id).toBe((saved as SavedMatch).id);
    expect(held?.sides.lower).toEqual({ hand: ['snare', 'bolt'], deck: [] });
    // **By value, and in order**: the deck is the order in which the cards will
    // be drawn, so that order is a promise. A read that gave the deck instead of
    // the hand would pass a test that only counts lengths.
    expect(held?.sides.upper).toEqual({ hand: ['archer', 'retreat', 'blink', 'bolt'], deck: ['snare'] });
  });

  /**
   * ⚠️ **One read, two readers** — and **both sides are pinned on literals**.
   *
   * The previous version compared the printed line against the contents of
   * `held`: both came from `cardsHeld`, so the test compared a function against
   * itself and could only fall if **both** reads diverged at once — which never
   * happens when there is only one read. *(Review of 2026-10-31, finding 11.)*
   *
   * Now the same list written by hand is demanded **on both sides**: if either
   * of the two readers drifts, one of the two assertions falls.
   */
  it('are the very lists the drawing prints under the board', () => {
    const { text, held } = dealt();
    // The board's line, not `deck`'s sentence: both begin with the name of the
    // camp, and it is the word « crystals » that tells them apart.
    const line = text.split('\n').find((one) => one.startsWith('upper') && one.includes('crystals')) as string;

    expect(line).toContain('hand archer, retreat, blink, bolt');
    expect(line).toContain('deck 1');
    expect(held?.sides.upper.hand).toEqual(['archer', 'retreat', 'blink', 'bolt']);
    expect(held?.sides.upper.deck).toEqual(['snare']);
  });

  /** A line that writes nothing gives them back all the same: they are read off the disk. */
  it('come back on a line that changes nothing, like a drawing', () => {
    const begun = session([
      ['start-game', BARE, 'lower'],
      ['lower', 'deck', 'snare,bolt'],
    ]);
    const saved = begun.saved as SavedMatch;
    const shown = answer([saved.id, 'show', 'board'], {
      rules: RULES,
      store: STORE,
      inPlay,
      seed: 2026,
      now: 'a-saved',
      positions: [], shippedPositions: [],
      readPosition: noPosition,
      read: () => JSON.stringify(saved),
    });

    expect(shown.match, 'a drawing writes nothing').toBeUndefined();
    expect(shown.held?.sides.lower.hand).toEqual(['snare', 'bolt']);
  });

  /**
   * **Nothing to show of a match that has just been erased**, and nothing to
   * show of a line that speaks of no match. Without those two, the page would
   * fall over the folder that is no longer there.
   */
  it('are absent after a delete, and absent on a line that names no match', () => {
    const begun = session([['start-game', BARE, 'lower']]);
    const saved = begun.saved as SavedMatch;
    const ask = (args: readonly string[]) =>
      answer(args, {
        rules: RULES,
        store: STORE,
        inPlay,
        seed: 2026,
        now: 'a-saved',
        positions: ['the-mate'], shippedPositions: [],
        readPosition: () => JSON.stringify({ position: BARE }),
        read: (id: string) => {
          if (id !== saved.id) throw new Error('no such file');
          return JSON.stringify(saved);
        },
      });

    expect(ask([saved.id, 'delete-game']).held).toBeUndefined();
    // The control case: the same match, not erased, gives them back.
    expect(ask([saved.id, 'show', 'board']).held).not.toBeUndefined();
    // And a verb that speaks of no match — there is one.
    expect(ask(['delete-position', 'the-mate']).held).toBeUndefined();
  });
});

/**
 * **The defect story 4.2 closes**: before it, a match did not carry its own
 * numbers. Every read took `packages/rules/default.json` back, so changing one
 * setting changed the replay of **every past match**, in silence and without
 * any test seeing it.
 */
describe('a match carries its own settings', () => {
  it('writes them down the day it is born', () => {
    const { saved } = session([['start-game', BARE]]);

    expect(saved?.rules).toEqual(RULES);
  });

  it('replays with ITS numbers, not with the ones default.json holds today', () => {
    // ⚠️ **This test was FALSE, and it is finding 6 of the review of
    // 2026-11-30.** It built a `today` it handed to nobody and asserted
    // `expect(today.handSize).toBe(1)`, a tautology: breaking the read of the
    // match's settings did not turn it red.
    //
    // What holds it now: the match carries numbers **that `default.json` does
    // not carry**, and we read what the match makes of them. If the read took
    // today's numbers back, the two numbers at the bottom would be those of
    // `RULES`.
    const born = session([
      ['start-game', BARE],
      ['lower', 'deck', 'archer,snare,bolt,escort'],
    ]).saved as SavedMatch;
    const ours: SavedMatch = { ...born, rules: { ...born.rules, handSize: 2, activationsPerTurn: 3 } };

    const match = matchOf(ours, cardsOfMatch(ours, STORE));

    expect(RULES.handSize).toBe(4);
    expect(RULES.activationsPerTurn).toBe(1);
    expect(match.sides.lower.hand.length).toBe(2);
    expect(match.rules.activationsPerTurn).toBe(3);
  });

  it('shows the difference: the same match born with other numbers plays otherwise', () => {
    // The control from the other side. Without it, the test above would pass
    // even if the hand did not come from the settings at all.
    const born = session([
      ['start-game', BARE],
      ['lower', 'deck', 'archer,snare,bolt,escort'],
    ]).saved as SavedMatch;

    const narrow: SavedMatch = { ...born, rules: { ...born.rules, handSize: 1 } };

    expect(matchOf(narrow, cardsOfMatch(narrow, STORE)).sides.lower.hand.length).toBe(1);
  });
});

/**
 * **What the engine answered, kept move by move** — story 4.2, and this is
 * the central sentence of that story.
 *
 * ⚠️ **It was held by NO test.** The review of 2026-11-30, finding 3, emptied
 * `events: played.events` in `playOn`: **zero red** out of 2627 tests, in a
 * repository at 100 %. Every test started from `LinePlayed` built by hand, and
 * the only end-to-end test checked that the file **exists**.
 *
 * So these tests read **the contents** of what the engine answered, on a real
 * move played.
 */
describe('what the engine answered, kept move by move', () => {
  const played = (lines: readonly string[][]) => session([['start-game', BARE], ...lines]);

  it('carries the engine’s own events for the line just typed', () => {
    const done = playOn(
      session([['start-game', BARE]]).saved as SavedMatch,
      'lower',
      'consecrate:white',
      cardsOfMatch(session([['start-game', BARE]]).saved as SavedMatch, STORE),
    );

    expect(done.lines?.length).toBe(1);
    const [only] = done.lines as readonly { side: string; typed: string; events: readonly { type: string }[] }[];
    expect(only?.side).toBe('lower');
    expect(only?.typed).toBe('lower consecrate:white');
    // ⚠️ **The contents, not the count.** These are the events the engine has
    // just given back, by name.
    // `deckEmpty` follows, because the deck of this match is empty: we write
    // both, measured, rather than cutting one out.
    expect(only?.events.map((event) => event.type)).toEqual(['consecrated', 'deckEmpty']);
  });

  it('keeps a refusal, with the reason the engine gave', () => {
    // A refusal is a move like any other: we want to know what the player tried,
    // and why it did not get through.
    const begun = played([]).saved as SavedMatch;
    const done = playOn(begun, 'upper', 'endTurn', cardsOfMatch(begun, STORE));

    const [only] = done.lines as readonly { typed: string; events: readonly { type: string; because?: string }[] }[];
    expect(only?.typed).toBe('upper endTurn');
    expect(only?.events.map((event) => event.type)).toEqual(['refused']);
    expect(only?.events[0]?.because).toBe('notYourTurn');
  });

  it('gives one entry per action when a line holds several', () => {
    const begun = played([]).saved as SavedMatch;
    const done = playOn(begun, 'lower', 'consecrate:white,endTurn', cardsOfMatch(begun, STORE));

    expect(done.lines?.map((one) => one.typed)).toEqual(['lower consecrate:white', 'lower endTurn']);
    // The second move ends the turn: the engine does answer something else.
    expect(done.lines?.[1]?.events.map((event) => event.type)).toContain('crystalGained');
  });

  it('says the camp the line was typed for, and never the other one', () => {
    const begun = played([]).saved as SavedMatch;

    expect(playOn(begun, 'upper', 'endTurn', cardsOfMatch(begun, STORE)).lines?.[0]?.side).toBe('upper');
  });

  it('leaves no entry at all on a line that plays nothing', () => {
    // `show` plays nothing: nothing to keep. One row per look-up would make an
    // unreadable witness.
    const begun = played([]).saved as SavedMatch;
    const done = answer([begun.id, 'show', 'board'], {
      rules: RULES,
      store: STORE,
      inPlay,
      seed: 2026,
      now: 'x',
      readPosition: noPosition,
      positions: [], shippedPositions: [],
      read: () => JSON.stringify(begun),
    });

    expect(done.text).toContain('turn 1 — lower to play');
    expect(done.lines).toBeUndefined();
  });
});
