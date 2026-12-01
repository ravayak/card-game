import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { type Rules, parsePosition, renderPosition } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import {
  CARDS_IN_PLAY,
  CURSOR,
  HOME_VARIABLE,
  type Cursor,
  type SavedMatch,
  type FullReplay,
  answer,
  atOf,
  cardsOfMatch,
  cardsOnDisk,
  replayAnswer,
  whatLineDid,
} from '@card/simulation';

/**
 * **Replaying a match, and deriving from it.**
 *
 * Every verb is answered here, one by one, and the last block plays the whole
 * case the story writes out — the one that can be retyped by hand.
 */
/** No position file at all — these tests type their positions themselves. */
const noPosition = (): string => {
  throw new Error('no such file');
};

/**
 * **The cards these tests play with — their own list, not the simulation's.**
 *
 * The list a simulation is played with is a free choice: removing a line from
 * it must not redden `npm test`. It did — `snare` removed made 23 tests red
 * (M4, review 3.8.2) — because every test file read the real list and named its
 * cards. Only `saved-match.test.ts` reads it now, and it checks that no other
 * does. The definitions still come from `packages/cards/`, so nothing here is
 * invented.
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

const RULES = defaultRules as Rules;
const STORE = cardsOnDisk();

/** The mate in the corner, in five moves — the case the story names. */
const MATE =
  'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage';
const FIVE: readonly string[][] = [
  ['lower', 'consecrate:white'],
  ['lower', 'endTurn'],
  ['upper', 'consecrate:white'],
  ['upper', 'face:h1:w'],
  ['upper', 'endTurn'],
];

/** What `match` is handed to read logs with, when the only log on the disk is this one. */
const reading = (saved: SavedMatch) => (id: string) => {
  if (id !== saved.id) throw new Error('no such file');
  return JSON.stringify(saved);
};

/** A match with those lines played on it, built the way the command builds it — by its name. */
const matchWith = (position: string, lines: readonly string[][], decks: readonly string[][] = []): SavedMatch => {
  const base = { rules: RULES, store: STORE, inPlay, readPosition: noPosition, positions: [], seed: 2026, now: 'a-match', read: noPosition };
  let saved = answer(['start', position], base).match as SavedMatch;
  for (const [side, list] of decks) saved = answer([saved.id, side as string, 'deck', list as string], { ...base, read: reading(saved) }).match as SavedMatch;
  for (const line of lines) saved = answer([saved.id, ...line], { ...base, read: reading(saved) }).match as SavedMatch;
  return saved;
};

/** A replay on that match, where `read` only ever knows this one. */
const on = (saved: SavedMatch, cursor?: Cursor) => ({
  rules: RULES,
  store: STORE,
  read: (id: string) => {
    if (id !== saved.id) throw new Error('no such file');
    return JSON.stringify(saved);
  },
  ...(cursor === undefined ? {} : { cursor }),
});

/** The verb, written once: the tests say what they mean, not a bare string. */
const FULL = 'full';

const boardOf = (text: string): string => text.slice(text.indexOf(' 8   '), text.indexOf('turn ') > 0 ? text.indexOf('turn ') : undefined);

describe('--from, which chooses the match', () => {
  it('loads it, puts the cursor at the start, and says how many moves it holds', () => {
    const saved = matchWith(MATE, FIVE);
    const done = replayAnswer(['--from', saved.id], on(saved));

    expect(done.cursor).toEqual({ id: saved.id, at: 0 });
    expect(done.text).toContain(`replaying ${saved.id} — 5 moves`);
    // The board printed is the STARTING one: the rook still looks north.
    expect(done.text).toContain('holds ray 7, facing n');
  });

  it('says "1 move" for a match of one, rather than "1 moves"', () => {
    const saved = matchWith(MATE, [FIVE[0] as string[]]);

    expect(replayAnswer(['--from', saved.id], on(saved)).text).toContain('— 1 move');
  });

  it('refuses a --from with no name, and a match that does not exist', () => {
    const saved = matchWith(MATE, FIVE);

    expect(() => replayAnswer(['--from'], on(saved))).toThrow(/needs the name of a match/);
    expect(() => replayAnswer(['--from', 'nowhere'], on(saved))).toThrow(/there is no match called nowhere/);
  });

  it('refuses a log that is not readable, naming it', () => {
    expect(() =>
      replayAnswer(['--from', 'broken'], { rules: RULES, store: STORE, read: () => '{ not json' }),
    ).toThrow(/matches\/broken\/match\.json is not readable/);
  });

  it('refuses every other verb before a --from', () => {
    const saved = matchWith(MATE, FIVE);

    for (const verb of [['next'], ['back'], ['end'], ['show', 'board']]) {
      expect(() => replayAnswer(verb, on(saved)), verb.join(' ')).toThrow(/no replay in progress/);
    }
    expect(() => replayAnswer([], on(saved))).toThrow(/a verb is needed/);
    expect(() => replayAnswer(['dance'], on(saved, { id: saved.id, at: 0 }))).toThrow(/no such verb: dance/);
  });
});

describe('next and back, in both directions', () => {
  it('plays the five moves one by one, and the last one mates', () => {
    const saved = matchWith(MATE, FIVE);
    let cursor: Cursor = { id: saved.id, at: 0 };
    const said: string[] = [];

    for (let step = 0; step < 5; step++) {
      const done = replayAnswer(['next'], on(saved, cursor));
      cursor = done.cursor as Cursor;
      said.push(done.text);
    }

    expect(cursor.at).toBe(5);
    expect(said[0]).toContain('> 1/5   lower consecrate:white');
    expect(said[3]).toContain('> 4/5   upper face:h1:w');
    expect(said[3]).toContain('upper turns archer-2 to face w');
    expect(said[4]).toContain('> 5/5   upper endTurn');
    expect(said[4]).toContain('lower is checkmated — in check, nowhere to go');
    expect(said[4]).toContain('over — upper wins by checkmate');
  });

  it('undoes a move, names it, and gives back EXACTLY the board of before', () => {
    const saved = matchWith(MATE, FIVE);
    const at3 = replayAnswer(['show', 'board'], on(saved, { id: saved.id, at: 3 })).text;

    const forward = replayAnswer(['next'], on(saved, { id: saved.id, at: 3 }));
    expect(forward.cursor?.at).toBe(4);

    const backward = replayAnswer(['back'], on(saved, forward.cursor as Cursor));
    expect(backward.cursor?.at).toBe(3);
    expect(backward.text).toContain('< 4/5   undone: upper face:h1:w');
    // The board of the return is the board of the start, to the character.
    expect(boardOf(backward.text)).toBe(boardOf(at3));
  });

  it('says a sentence and changes nothing at either end', () => {
    const saved = matchWith(MATE, FIVE);

    const past = replayAnswer(['next'], on(saved, { id: saved.id, at: 5 }));
    expect(past.cursor).toBeUndefined();
    expect(past.text).toContain('this is the end of the match — nothing more was played');

    const before = replayAnswer(['back'], on(saved, { id: saved.id, at: 0 }));
    expect(before.cursor).toBeUndefined();
    expect(before.text).toContain('this is the start of the match — nothing to undo');
  });

  it('end goes to the last move in one call', () => {
    const saved = matchWith(MATE, FIVE);
    const done = replayAnswer(['end'], on(saved, { id: saved.id, at: 1 }));

    expect(done.cursor?.at).toBe(5);
    expect(done.text).toContain('at the end — 5 moves played');
    expect(done.text).toContain('the match is over');

    const one = matchWith(MATE, [FIVE[0] as string[]]);
    expect(replayAnswer(['end'], on(one, { id: one.id, at: 0 })).text).toContain('at the end — 1 move played');
  });

  it('moves its cursor and nothing else — twenty steps there and back', () => {
    // What this one measures is the CURSOR, on an object in memory. The file
    // itself is proven by the test below, which writes one (M2, review 3.8.2):
    // this title used to promise the file and measure neither.
    const saved = matchWith(MATE, FIVE);
    let cursor: Cursor = { id: saved.id, at: 0 };

    for (let step = 0; step < 10; step++) cursor = replayAnswer(['next'], on(saved, cursor)).cursor ?? cursor;
    expect(cursor.at).toBe(5);
    for (let step = 0; step < 10; step++) cursor = replayAnswer(['back'], on(saved, cursor)).cursor ?? cursor;

    expect(cursor.at).toBe(0);
  });

  it('refuses a line the log does not hold, naming what it holds', () => {
    // `replayAnswer` never asks for one — it bounds the cursor first. This is
    // the guard under it, and it answers rather than reading `undefined`.
    const saved = matchWith(MATE, FIVE.slice(0, 2));

    expect(() => whatLineDid(saved, cardsOfMatch(saved, STORE), 6)).toThrow(/this match has no move 7: it holds 2/);
  });

  it('bears a cursor that points past the end of a log that has shrunk', () => {
    const saved = matchWith(MATE, FIVE.slice(0, 2));

    // Nine lines were claimed; the log holds two. It answers on two.
    expect(replayAnswer(['show', 'board'], on(saved, { id: saved.id, at: 9 })).text).toContain('turn 1 — upper to play');
    expect(replayAnswer(['next'], on(saved, { id: saved.id, at: 9 })).text).toContain('this is the end of the match');
  });
});

describe('show, in both commands', () => {
  const saved = () => matchWith(MATE, FIVE, [['lower', 'snare,bolt,archer,pikeman,escort,herald']]);

  it('draws the board at the cursor, and does not move it', () => {
    const one = saved();
    const done = replayAnswer(['show', 'board'], on(one, { id: one.id, at: 2 }));

    expect(done.cursor).toBeUndefined();
    expect(done.text).toContain(' 8   ');
  });

  it('names a camp cards instead of counting them', () => {
    const one = saved();
    const text = replayAnswer(['show', 'deck', 'lower'], on(one, { id: one.id, at: 5 })).text;

    expect(text).toContain('lower');
    // The four dealt, plus the one drawn on the lower camp's turn.
    expect(text).toContain('hand    snare v1, bolt v1, archer v1, pikeman v1, escort v1');
    expect(text).toContain('deck    herald v1          (in drawing order)');
  });

  it('says none for a camp that holds nothing', () => {
    const one = saved();
    const text = replayAnswer(['show', 'deck', 'upper'], on(one, { id: one.id, at: 5 })).text;

    expect(text).toContain('hand    none');
    expect(text).toContain('deck    none');
    expect(text).not.toContain('in drawing order');
  });

  it('refuses a bare show, a deck with no camp, and a word it does not know', () => {
    const one = saved();
    const here = on(one, { id: one.id, at: 1 });

    expect(() => replayAnswer(['show'], here)).toThrow(/show knows board and deck: say which, as in show board/);
    expect(() => replayAnswer(['show', 'deck'], here)).toThrow(/show deck needs a camp/);
    expect(() => replayAnswer(['show', 'deck', 'middle'], here)).toThrow(/not a side: middle/);
    expect(() => replayAnswer(['show', 'crystals'], here)).toThrow(/show knows board and deck/);
    // ⚠️ **`show board lower` is no longer an error** (3.14): it draws the
    // board as that camp sees it. One word too many still is, on both halves.
    expect(() => replayAnswer(['show', 'board', 'lower', 'extra'], here)).toThrow(
      /show board takes nothing after the camp/,
    );
    expect(() => replayAnswer(['show', 'board', 'middle'], here)).toThrow(/not a side: middle/);
  });

  it('answers the same two words in `match` as in `replay`', () => {
    const one = saved();
    const base = { rules: RULES, store: STORE, inPlay, readPosition: noPosition, positions: [], seed: 2026, now: 'x', read: reading(one) };

    expect(answer([one.id, 'show', 'board'], base).text).toBe(replayAnswer(['show', 'board'], on(one, { id: one.id, at: 5 })).text);
    expect(answer([one.id, 'show', 'deck', 'lower'], base).text).toBe(
      replayAnswer(['show', 'deck', 'lower'], on(one, { id: one.id, at: 5 })).text,
    );
    expect(() => answer([one.id, 'show'], base)).toThrow(/show knows board and deck/);
  });
});

describe('the move a cursor file names', () => {
  it('is read back when it is one, and ignored when it is not', () => {
    // The file holds only the move: which match it belongs to is its folder's
    // name, so nothing repeats it (settled 2026-10-04).
    expect(atOf('{"at":3}')).toBe(3);
    expect(atOf('{"at":0}')).toBe(0);
    expect(atOf(undefined)).toBeUndefined();
    expect(atOf('{ not json')).toBeUndefined();
    expect(atOf('{}')).toBeUndefined();
    expect(atOf('{"at":-1}')).toBeUndefined();
    expect(atOf('{"at":1.5}')).toBeUndefined();
    expect(atOf('{"at":"three"}')).toBeUndefined();
  });
});

describe('deriving: a move played after an earlier move, with `at`', () => {
  /**
   * **Going on playing a match by its name never derives** (3.8.4). Before,
   * the match a move fell on was the one a replay showed, and a bookmark left
   * behind made the second move split the match in silence (blocker B1, review
   * 3.8.2). Now the line names its match, and nothing else is read.
   */
  it('goes on playing, two moves in a row, without ever deriving', () => {
    const base = { rules: RULES, store: STORE, inPlay, readPosition: noPosition, positions: [], seed: 2026, now: 'never-used' };
    let saved = matchWith(MATE, FIVE.slice(0, 2));

    for (const [side, verb] of [['upper', 'consecrate:white'], ['upper', 'face:h1:w']] as const) {
      const done = answer([saved.id, side, verb], { ...base, read: reading(saved) });

      expect(done.text, `${side} ${verb}`).not.toContain('derives at move');
      saved = done.match as SavedMatch;
    }

    // One match, four lines, no branch.
    expect(saved.id).toBe(matchWith(MATE, FIVE.slice(0, 2)).id);
    expect(saved.derivedFrom).toBeUndefined();
    expect(saved.played.map((line) => `${line.by} ${line.action}`)).toEqual([
      'lower consecrate:white',
      'lower endTurn',
      'upper consecrate:white',
      'upper face:h1:w',
    ]);
  });

  it('leaves the log alone and writes a new one, up to that move plus the move', () => {
    const origin = matchWith(MATE, FIVE);
    const before = JSON.stringify(origin);

    // **A move the match TAKES** (review 3.8.4, m8). It used to be
    // `upper consecrate:black`, which is refused — the colour is already
    // consecrated at move 3 — and the test still passed, because it only read
    // the shape of the log and never that the move had landed.
    const done = answer([origin.id, 'at', '3', 'upper', 'endTurn'], {
      rules: RULES,
      store: STORE,
      inPlay,
      readPosition: noPosition, positions: [],
      // **A seed the mother does not have** (3.10): hers is 2026. If the branch
      // took the one it was handed instead of hers, the two would draw
      // differently and comparing two ways of playing one position would
      // compare two pieces of luck. With the same number on both sides, no test
      // could tell which it took.
      seed: 7,
      now: 'the-branch',
      read: reading(origin),
    });

    // The origin is untouched, to the character.
    expect(JSON.stringify(origin)).toBe(before);
    expect(origin.played).toHaveLength(5);

    // The branch carries the first three lines, then the one just typed.
    const branch = done.match as SavedMatch;
    expect(branch.id).toBe('the-branch');
    expect(branch.played.map((line) => `${line.by} ${line.action}`)).toEqual([
      'lower consecrate:white',
      'lower endTurn',
      'upper consecrate:white',
      'upper endTurn',
    ]);
    expect(branch.derivedFrom).toEqual({ id: origin.id, atMove: 3 });
    expect(done.text).toContain(`${origin.id} derives at move 3 — the new match is the-branch`);
    // And it holds its own cards, so it replays on its own.
    expect(branch.cards.map((card) => card.id)).toEqual(origin.cards.map((card) => card.id));
    // **And its mother's seed** (3.10).
    expect(origin.seed).toBe(2026);
    expect(branch.seed).toBe(2026);
  });

  it('writes WHERE it diverged, and the number follows `at`', () => {
    // `atMove: 3` alone could be satisfied by a constant. Derived from three
    // different moves of the same match, the number has to follow each one.
    const origin = matchWith(MATE, FIVE);

    // One move per place, and each is one the match TAKES there (review 3.8.4,
    // m8): a refused move derives nothing at all now, and before this it
    // derived four matches holding nothing but a refusal.
    const EACH = [
      [0, 'lower', 'consecrate:white'],
      [1, 'lower', 'endTurn'],
      [3, 'upper', 'endTurn'],
      [4, 'upper', 'endTurn'],
    ] as const;

    for (const [upTo, side, action] of EACH) {
      const done = answer([origin.id, 'at', String(upTo), side, action], {
        rules: RULES,
        store: STORE,
        inPlay,
        readPosition: noPosition, positions: [],
        seed: 2026,
        now: `branch-at-${upTo}`,
        read: reading(origin),
      });
      const branch = done.match as SavedMatch;

      expect(branch.derivedFrom, `derived at ${upTo}`).toEqual({ id: origin.id, atMove: upTo });
      expect(branch.played, `derived at ${upTo}`).toHaveLength(upTo + 1);
      expect(branch.played.slice(0, upTo)).toEqual(origin.played.slice(0, upTo));
      expect(done.text).toContain(`${origin.id} derives at move ${upTo}`);
    }
  });

  it('plays at the end of the log without `at`', () => {
    const origin = matchWith(MATE, FIVE.slice(0, 2));
    const done = answer([origin.id, 'upper', 'consecrate:white'], {
      rules: RULES,
      store: STORE,
      inPlay,
      readPosition: noPosition, positions: [],
      seed: 2026,
      now: 'not-a-branch',
      read: reading(origin),
    });

    // The same match, one line longer — no derivation.
    expect(done.match?.id).toBe(origin.id);
    expect(done.match?.played).toHaveLength(3);
    expect(done.text).not.toContain('derives at move');
  });

  it('plays at the end when `at` names the last move', () => {
    const origin = matchWith(MATE, FIVE.slice(0, 2));
    const done = answer([origin.id, 'at', '2', 'upper', 'consecrate:white'], {
      rules: RULES,
      store: STORE,
      inPlay,
      readPosition: noPosition, positions: [],
      seed: 2026,
      now: 'not-a-branch',
      read: reading(origin),
    });

    expect(done.match?.id).toBe(origin.id);
    expect(done.match?.played).toHaveLength(3);
  });

  it('shows and asks `where` at that move, and plays nothing', () => {
    const origin = matchWith(MATE, FIVE);
    const base = { rules: RULES, store: STORE, inPlay, readPosition: noPosition, positions: [], seed: 2026, now: 'x', read: reading(origin) };

    const early = answer([origin.id, 'at', '3', 'show', 'board'], base);
    expect(early.match).toBeUndefined();
    expect(early.text).toBe(replayAnswer(['show', 'board'], on(origin, { id: origin.id, at: 3 })).text);
    expect(early.text).not.toBe(answer([origin.id, 'show', 'board'], base).text);
  });

  it('answers `where` at that move: a square a piece has since left is taken there', () => {
    // The pikeman stands on c2 after move 1 and has left it after move 2, so
    // the snare may be laid on c2 at the end and not at move 1.
    const position =
      'e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 e8:mage@upper/move-1/hero:mage';
    const origin = matchWith(position, [['lower', 'consecrate:white'], ['lower', 'move:c2:c3']], [['lower', 'snare']]);
    const base = { rules: RULES, store: STORE, inPlay, readPosition: noPosition, positions: [], seed: 2026, now: 'x', read: reading(origin) };

    expect(answer([origin.id, 'lower', 'where', 'snare'], base).text).toMatch(/ c2 /);
    expect(answer([origin.id, 'at', '1', 'lower', 'where', 'snare'], base).text).not.toMatch(/ c2 /);
  });

  it('refuses a move it does not hold, and a deck given after the first move', () => {
    const origin = matchWith(MATE, FIVE);
    const base = { rules: RULES, store: STORE, inPlay, readPosition: noPosition, positions: [], seed: 2026, now: 'x', read: reading(origin) };

    expect(() => answer([origin.id, 'at', '6', 'show', 'board'], base)).toThrow('at needs a move from 0 to 5, as in at 1');
    expect(() => answer([origin.id, 'at', 'three', 'show', 'board'], base)).toThrow(/at needs a move from 0 to 5/);
    expect(() => answer([origin.id, 'at'], base)).toThrow(/at needs a move from 0 to 5/);
    expect(() => answer([origin.id, 'at', '2', 'lower', 'deck', 'snare'], base)).toThrow(
      'deck takes no at: a deck is given before the first move',
    );
  });
});

/**
 * **The whole match in two files** — story 3.8.3.
 *
 * `full <match>` writes one file to read and one for a machine. It is a
 * reading, not a step: the cursor stays where it was.
 */
describe('full, which writes the whole match out', () => {
  const whole = (saved: SavedMatch) => replayAnswer([FULL, saved.id], on(saved));

  it('says both files, with the number of moves and of lines', () => {
    const saved = matchWith(MATE, FIVE, [['lower', 'snare,bolt']]);
    const done = whole(saved);

    expect(done.text).toBe(
      [
        // ⚠️ Appelée **ici**, pas dans un sous-processus : le dossier courant
        // est la racine du dépôt, donc le nom imprimé est celui du paquet.
        `packages/simulation/matches/${saved.id}/full-replay.log — 5 moves, 163 lines`,
        `packages/simulation/matches/${saved.id}/full-replay.json — 6 moves, events as objects`,
      ].join('\n'),
    );
    // A reading moves nothing.
    expect(done.cursor).toBeUndefined();
  });

  it('writes one block per move, the starting position first', () => {
    const saved = matchWith(MATE, FIVE, [['lower', 'snare,bolt']]);
    const log = (whole(saved).wrote as { log: string }).log;

    // The headings, in order, written out rather than computed. Taken on the
    // rule that opens them, not on the words " move " — the footer says
    // "at move 5" and would have slipped in.
    const headings = log.split('\n').filter((line) => line.startsWith('─'.repeat(40)));
    expect(headings.map((line) => line.slice(41))).toEqual([
      'move 0 — the position it started from',
      'move 1/5 — lower consecrate:white',
      'move 2/5 — lower endTurn',
      'move 3/5 — upper consecrate:white',
      'move 4/5 — upper face:h1:w',
      'move 5/5 — upper endTurn',
    ]);
    // The header and the footer are ruled differently, so neither is a move.
    expect(log.split('\n').filter((line) => line.startsWith('═'.repeat(72)))).toHaveLength(4);
  });

  /**
   * **The board of block 0 was checked by nothing** — only its title was.
   * Made to draw the position after move 4 instead of the starting one, no
   * test turned red and coverage stayed at 100 % (majeur, review 3.8.3).
   *
   * What tells the two apart: the shooter on `h1` looks **north** at the start
   * and **west** at the end, nobody holds a crystal yet, and a colour is being
   * waited for. All three are pinned here on literals.
   */
  it('draws, in block 0, the position the match started from and no other', () => {
    const saved = matchWith(MATE, FIVE, [['lower', 'snare,bolt']]);
    const zero = ((whole(saved).wrote as { log: string }).log.split('─'.repeat(40))[1] as string);

    expect(zero).toContain('a  h1  archer-2@upper · from archer · holds ray 7, facing n');
    expect(zero).not.toContain('facing w');
    expect(zero).toContain('turn 1 — lower to play, consecrating · awaiting a colour');
    expect(zero).toContain('lower  crystals none · hand snare, bolt · deck 0');
    expect(zero).toContain('upper  crystals none · hand none · deck 0');
    // Nothing has happened yet, so no event is said and the match is not over.
    expect(zero).not.toContain('consecrates');
    expect(zero).not.toContain('the match is over');
    // And the position to paste back into `start` is the one the match began on.
    expect(zero).toContain(`to start again from here: ${renderPosition(parsePosition(MATE))}`);
  });

  it('carries, in each block, the events of that move and the board after it', () => {
    const saved = matchWith(MATE, FIVE, [['lower', 'snare,bolt']]);
    const log = (whole(saved).wrote as { log: string }).log;
    // The header comes first, so block 1 is move 0 and block n+1 is move n.
    const blocks = log.split('─'.repeat(40));
    const move = (at: number) => blocks[at + 1] as string;

    // Move 1: a crystal consecrated, and nothing moved on the board.
    expect(move(1)).toContain('lower consecrates it white');
    expect(move(1)).toContain('lower  crystals white · hand snare, bolt · deck 0');
    // Move 4: the shooter turns, and the legend says which way it now looks.
    expect(move(4)).toContain('upper turns archer-2 to face w');
    expect(move(4)).toContain('archer-2@upper · from archer · holds ray 7, facing w');
    // Move 5: the mate.
    expect(move(5)).toContain('lower is checkmated — in check, nowhere to go');
    expect(move(5)).toContain('over — upper wins by checkmate');
  });

  it('names the match, what it was set up with, and how it ended', () => {
    const saved = matchWith(MATE, FIVE, [['lower', 'snare,bolt']]);
    const log = (whole(saved).wrote as { log: string }).log;

    expect(log).toContain(`  ${saved.id} — 5 moves`);
    expect(log).toContain('  opening: lower');
    // The decks are NAMED, not counted — and an empty one says so.
    expect(log).toContain('  deck lower: snare, bolt');
    expect(log).toContain('  deck upper: none');
    expect(log).toContain(`  cards: ${saved.cards.length}`);
    expect(log).toContain('  over — upper wins by checkmate, at move 5');
  });

  it('says a match is not over, and who has the move', () => {
    const saved = matchWith(MATE, FIVE.slice(0, 3));
    const log = (whole(saved).wrote as { log: string }).log;

    expect(log).toContain('  not over — upper to play, 3 moves played');
    expect(log).not.toContain('over — upper wins');
  });

  it('writes a match nobody has played on, rather than refusing it', () => {
    const saved = matchWith(MATE, []);
    const done = whole(saved);
    const log = (done.wrote as { log: string }).log;

    expect(log).toContain(`  ${saved.id} — nothing played yet`);
    expect(log).toContain('move 0 — the position it started from');
    expect(log).toContain('  not over — lower to play, 0 moves played');
    expect(log).not.toContain('move 1/');
    expect((done.wrote as { data: FullReplay }).data.moves).toHaveLength(1);
  });

  it('counts one move in the singular, on both halves of the message', () => {
    const one = whole(matchWith(MATE, FIVE.slice(0, 1)));
    const none = whole(matchWith(MATE, []));

    expect(one.text).toContain('full-replay.log — 1 move, ');
    expect((one.wrote as { log: string }).log).toContain(' — 1 move\n');
    // The json half said `1 moves` on a match nobody had played (minor 3).
    expect(none.text).toContain('full-replay.json — 1 move, events as objects');
    expect(none.text).not.toContain('1 moves');
  });

  it('says where a derived match came from', () => {
    const origin = matchWith(MATE, FIVE);
    const branch: SavedMatch = { ...origin, id: 'the-branch', played: origin.played.slice(0, 3), derivedFrom: { id: origin.id, atMove: 3 } };
    const done = whole(branch);

    expect((done.wrote as { log: string }).log).toContain(`  derived from ${origin.id} at move 3`);
    expect((done.wrote as { data: FullReplay }).data.derivedFrom).toEqual({ id: origin.id, atMove: 3 });
  });

  it('refuses without a name, and when there is no such match', () => {
    const saved = matchWith(MATE, FIVE);

    expect(() => replayAnswer([FULL], on(saved))).toThrow(
      /full needs the name of a match, as in full 2026-10-04T11-01-51-585Z/,
    );
    expect(() => replayAnswer([FULL, 'nowhere'], on(saved))).toThrow(/there is no match called nowhere/);
  });
});

describe('full, the file a machine reads', () => {
  const dataOf = (saved: SavedMatch): FullReplay =>
    (replayAnswer([FULL, saved.id], on(saved)).wrote as { data: FullReplay }).data;

  it('holds one move per line of the log, plus the one nobody played', () => {
    const data = dataOf(matchWith(MATE, FIVE));

    expect(data.moves).toHaveLength(6);
    expect(data.moves.map((move) => move.at)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(data.moves[0]?.by).toBeUndefined();
    expect(data.moves[0]?.action).toBeUndefined();
    expect(data.moves.slice(1).map((move) => `${move.by} ${move.action}`)).toEqual(
      FIVE.map((line) => line.join(' ')),
    );
  });

  it('holds the engine objects, not the sentences the log shows', () => {
    const data = dataOf(matchWith(MATE, FIVE, [['lower', 'snare,bolt']]));

    // Written out, never compared to what the engine just returned.
    expect(data.moves[0]?.events).toEqual([]);
    expect(data.moves[1]?.events).toEqual([
      { type: 'consecrated', side: 'lower', color: 'white', count: 1 },
      { type: 'deckEmpty', side: 'lower' },
    ]);
    expect(data.moves[4]?.events).toEqual([
      { type: 'faced', side: 'upper', id: 'archer-2', facing: 'w' },
      { type: 'activationsSpent', side: 'upper', count: 1, left: 0 },
    ]);
    expect(data.moves[5]?.events).toEqual([
      { type: 'turnEnded', side: 'upper' },
      { type: 'checkmate', side: 'lower' },
      { type: 'matchOver', winner: 'upper', because: 'checkmate' },
    ]);
  });

  it('writes each move as a position that start accepts', () => {
    const data = dataOf(matchWith(MATE, FIVE));

    for (const move of data.moves) {
      // The round trip proves the string is playable, not merely printable.
      const again = answer(['start', move.position], {
        rules: RULES,
        store: STORE,
        inPlay,
        readPosition: noPosition, positions: [],
        seed: 2026,
        now: `move-${move.at}`,
        read: noPosition,
      }).match as SavedMatch;
      expect(again.position, `move ${move.at}`).toBe(move.position);
    }
    // And the shooter's facing really did change between move 3 and move 4.
    expect(data.moves[3]?.position).toContain('h1:archer-2@upper/ray:7:n');
    expect(data.moves[4]?.position).toContain('h1:archer-2@upper/ray:7:w');
  });

  it('holds what the match was set up with, and the definitions of its cards', () => {
    const data = dataOf(matchWith(MATE, FIVE, [['lower', 'snare,bolt']]));

    expect(data.opening).toBe('lower');
    expect(data.position).toBe(MATE);
    expect(data.decks).toEqual({ lower: ['snare', 'bolt'], upper: [] });
    // **References, not definitions** (4.1.4): the file names the cards the
    // match uses and the version each was at. The bodies are read from the
    // store, so a card corrected tomorrow does not rewrite this replay.
    expect(data.cards).toContainEqual({ id: 'snare', v: 1 });
  });

  it('says the outcome and the move it fell on, and nothing when the match goes on', () => {
    expect(dataOf(matchWith(MATE, FIVE)).outcome).toEqual({ winner: 'upper', because: 'checkmate', atMove: 5 });
    expect(dataOf(matchWith(MATE, FIVE.slice(0, 3))).outcome).toBeUndefined();
  });

  it('holds the state of both camps at each move', () => {
    const data = dataOf(matchWith(MATE, FIVE, [['lower', 'snare,bolt']]));

    expect(data.moves[0]?.sides.lower.crystals.available).toEqual([]);
    expect(data.moves[1]?.sides.lower.crystals.available).toEqual(['white']);
    expect(data.moves[0]?.sides.lower.hand).toEqual(['snare', 'bolt']);
    expect(data.moves[0]?.phase).toBe('consecrating');
    expect(data.moves[1]?.phase).toBe('free');
    expect(data.moves[1]?.toPlay).toBe('lower');
    expect(data.moves[2]?.toPlay).toBe('upper');
  });

  it('speaks of the same moves as the file to read, in the same order', () => {
    // A `JSON.parse(JSON.stringify(…))` round trip stood here and could not
    // fail: on a tree of strings, numbers and plain objects it is always true
    // (minor 6, review 3.8.3). What proves the file is readable JSON is the
    // subprocess test below, which parses what landed on the disk.
    const saved = matchWith(MATE, FIVE);
    const wrote = replayAnswer([FULL, saved.id], on(saved)).wrote as { log: string; data: FullReplay };

    expect(wrote.data.moves).toHaveLength(saved.played.length + 1);
    for (const move of wrote.data.moves.slice(1)) {
      expect(wrote.log).toContain(`move ${move.at}/5 — ${move.by} ${move.action}`);
    }
    // And the log names no move the data does not.
    const named = wrote.log.split('\n').filter((line) => line.includes('/5 — '));
    expect(named).toHaveLength(wrote.data.moves.length - 1);
  });
});

/** Every test here spawns `npx tsx`: the default 5 000 ms is not enough (3.9). */
const SLOW = { timeout: 120_000 };

describe('the whole case, the way the story writes it', () => {
  const run = (home: string, which: 'match' | 'replay', ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), `scripts/${which}.ts`), ...args], {
      encoding: 'utf8',
      // `cwd` ne sert plus qu'au nom court imprimé dans les messages : depuis
      // la story 4.1.1, c'est `CARD_SIMULATION` qui dit où sont les fichiers.
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  const sandbox = (): string => {
    const home = mkdtempSync(join(tmpdir(), 'replay-'));
    // **The list these tests play with, not the repository's.** Copying the
    // real one made every subprocess test depend on it (M4, review 3.8.2).
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify(inPlay)}\n`);
    return home;
  };

  // Twenty-odd subprocesses at about 700 ms each: it needs the room.
  it('plays a match, replays it in both directions, and derives from the middle', SLOW, () => {
    const home = sandbox();
    try {
      // 1. the match — the mate in the corner, five moves.
      const started = run(home, 'match', 'start', MATE);
      expect(started.status).toBe(0);
      const id = (/saved (\S+)/.exec(started.stdout) as RegExpExecArray)[1] as string;
      expect(run(home, 'match', id, 'lower', 'deck', 'snare,bolt').status).toBe(0);
      for (const line of FIVE) expect(run(home, 'match', id, ...line).status, line.join(' ')).toBe(0);
      expect(run(home, 'match', id, 'show', 'board').stdout).toContain('the match is over');

      // 2. we replay it.
      expect(run(home, 'replay', '--from', id).stdout).toContain('5 moves');
      expect(run(home, 'replay', 'next').stdout).toContain('> 1/5');
      expect(run(home, 'replay', 'next').stdout).toContain('> 2/5');
      expect(run(home, 'replay', 'next').stdout).toContain('> 3/5');
      expect(run(home, 'replay', 'back').stdout).toContain('< 3/5   undone: upper consecrate:white');
      expect(run(home, 'replay', 'show', 'deck', 'lower').stdout).toContain('hand    snare v1, bolt v1');
      expect(run(home, 'replay', 'end').stdout).toContain('at the end — 5 moves played');

      // 3. back to move three, and we play something else — `at 3` says so.
      // The move has to be one the match TAKES (review 3.8.4, m8): it used to
      // be `consecrate:black`, which is refused at move 3, and a refused move
      // derives nothing at all now.
      const derived = run(home, 'match', id, 'at', '3', 'upper', 'endTurn');
      expect(derived.status).toBe(0);
      expect(derived.stdout).toContain(`${id} derives at move 3`);

      // What the two files hold.
      const branchId = (/the new match is (\S+)/.exec(derived.stdout) as RegExpExecArray)[1] as string;
      const read = (name: string) => JSON.parse(readFileSync(join(home, 'matches', name, 'match.json'), 'utf8')) as SavedMatch;
      const origin = read(id);
      const branch = read(branchId);

      expect(origin.played.map((l) => l.action)).toEqual([
        'consecrate:white',
        'endTurn',
        'consecrate:white',
        'face:h1:w',
        'endTurn',
      ]);
      expect(branch.played.map((l) => l.action)).toEqual([
        'consecrate:white',
        'endTurn',
        'consecrate:white',
        'endTurn',
      ]);
      expect(branch.cards.map((c) => c.id)).toEqual(origin.cards.map((c) => c.id));
      // The branch says where it broke off — the lineage is data, not a path.
      expect(branch.derivedFrom).toEqual({ id, atMove: 3 });
      expect(origin.derivedFrom).toBeUndefined();

      // **And the branch's WITNESS holds the move that derived it** — finding
      // 20, third pass of the review of 4.2. The line that derives used to be
      // dropped on the floor: one line played, **zero** move recorded. The
      // counts never lined up again, so reopening the branch cried wolf
      // before it had looked for a single drift of the engine.
      const movesOf = (name: string) =>
        readFileSync(join(home, 'matches', name, 'moves.jsonl'), 'utf8')
          .split('\n')
          .filter((one) => one.length > 0)
          .map((one) => JSON.parse(one) as { n: number; typed: string; events: readonly unknown[] });
      const witness = movesOf(branchId);
      expect(witness.map((one) => [one.n, one.typed])).toEqual([[1, 'upper endTurn']]);
      // The content, not the count: it is what the engine answered.
      expect(witness[0]?.events.length).toBeGreaterThan(0);
      // The mother keeps her own five, untouched.
      expect(movesOf(id).map((one) => one.n)).toEqual([1, 2, 3, 4, 5]);

      // Each match lives in a folder of its own, named after it.
      expect(readdirSync(join(home, 'matches')).sort()).toEqual([id, branchId].sort());
      // **`match` writes no bookmark** (3.8.4), and **no folder holds one
      // since 4.1.7**: the cursor is one file at the root of the simulation,
      // because a reference match's folder is committed.
      expect(existsSync(join(home, 'matches', branchId, CURSOR))).toBe(false);
      expect(existsSync(join(home, 'matches', id, CURSOR))).toBe(false);
      expect(existsSync(join(home, CURSOR))).toBe(true);

      // The two replay apart: the origin ends on the mate, the branch does not.
      expect(run(home, 'replay', '--from', id).status).toBe(0);
      expect(run(home, 'replay', 'end').stdout).toContain('the match is over');
      const reopened = run(home, 'replay', '--from', branchId);
      expect(reopened.status).toBe(0);
      // **Reopening a derived match says nothing at all** — the comparison
      // runs, finds the witness and the replay in agreement, and keeps quiet.
      expect(reopened.stderr, 'a sound branch must not be flagged').not.toContain('no longer line up');
      expect(reopened.stderr).not.toContain('no longer answers');
      expect(run(home, 'replay', 'end').stdout).not.toContain('the match is over');

      // 4. **and we go on playing the branch, by its name, two moves in a
      // row.** This is the sequence that used to split it in silence (blocker
      // B1, review 3.8.2) — while a replay is open on another match.
      expect(run(home, 'match', branchId, 'upper', 'endTurn').stdout).not.toContain('derives at move');
      const second = run(home, 'match', branchId, 'lower', 'consecrate:white');
      expect(second.status).toBe(0);
      expect(second.stdout, 'the second move after a replay must not derive').not.toContain('derives at move');

      // Still two matches, and the branch simply got two lines longer.
      expect(readdirSync(join(home, 'matches')).sort()).toEqual([id, branchId].sort());
      expect(read(branchId).played.map((l) => l.action)).toEqual([
        'consecrate:white',
        'endTurn',
        'consecrate:white',
        'endTurn',
        'endTurn',
        'consecrate:white',
      ]);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('exits 1 and says so when there is no replay, and when the match does not exist', SLOW, () => {
    const home = sandbox();
    try {
      const none = run(home, 'replay', 'next');
      expect(none.status).toBe(1);
      expect(none.stderr).toContain('no replay in progress');

      const nowhere = run(home, 'replay', '--from', 'nowhere');
      expect(nowhere.status).toBe(1);
      expect(nowhere.stderr).toContain('there is no match called nowhere');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **The log, byte for byte, through the real command** — M2, review 3.8.2.
   *
   * The test above moves a cursor on an object in memory and cannot touch a
   * file. This one runs `npm run replay` twenty times against a log on the
   * disk and compares its bytes before and after.
   */
  it('never writes to the log it replays — twenty steps there and back', SLOW, () => {
    const home = sandbox();
    try {
      expect(run(home, 'match', 'start', MATE).status).toBe(0);
      const id = readdirSync(join(home, 'matches'))[0] as string;
      for (const line of FIVE) expect(run(home, 'match', id, ...line).status).toBe(0);

      const log = join(home, 'matches', id, 'match.json');
      const before = readFileSync(log);
      expect(run(home, 'replay', '--from', id).status).toBe(0);
      for (let step = 0; step < 8; step++) expect(run(home, 'replay', 'next').status).toBe(0);
      for (let step = 0; step < 8; step++) expect(run(home, 'replay', 'back').status).toBe(0);
      expect(run(home, 'replay', 'end').status).toBe(0);
      expect(run(home, 'replay', 'show', 'board').status).toBe(0);

      expect(readFileSync(log).equals(before), 'the log was written to').toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **A folder left behind by a deleted match used to kill every verb** —
   * `start` included, while the sentence it printed advised `start`. Blocker B2.
   */
  it('plays on, start included, when a cursor names a match that is gone', SLOW, () => {
    const home = sandbox();
    try {
      mkdirSync(join(home, 'matches'), { recursive: true });
      writeFileSync(join(home, CURSOR), '{"id":"ghost","at":1}\n');

      // `start` is what the person is told to do, so it has to work.
      const begun = run(home, 'match', 'start', MATE);
      expect(begun.status, begun.stderr).toBe(0);
      const id = (/saved (\S+)/.exec(begun.stdout) as RegExpExecArray)[1] as string;
      const shown = run(home, 'match', id, 'show', 'board');
      expect(shown.status, shown.stderr).toBe(0);
      expect(shown.stdout).toContain('turn 1 — lower to play');
      // And the replay command is no more troubled by it than the other one.
      const none = run(home, 'replay', 'next');
      expect(none.status).toBe(1);
      expect(none.stderr).toContain('no replay in progress');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **`full`, through the real command** — story 3.8.3. The two files land on
   * the disk, the cursor does not move, and a second run replaces them.
   */
  it('writes both files, leaves the cursor alone, and replaces them when run again', SLOW, () => {
    const home = sandbox();
    try {
      expect(run(home, 'match', 'start', MATE).status).toBe(0);
      const id = readdirSync(join(home, 'matches'))[0] as string;
      expect(run(home, 'match', id, 'lower', 'deck', 'snare,bolt').status).toBe(0);
      for (const line of FIVE) expect(run(home, 'match', id, ...line).status).toBe(0);

      // A replay is open at move 2 — `full` must not disturb it.
      expect(run(home, 'replay', '--from', id).status).toBe(0);
      expect(run(home, 'replay', 'next').status).toBe(0);
      expect(run(home, 'replay', 'next').status).toBe(0);
      const cursor = readFileSync(join(home, CURSOR));

      const wrote = run(home, 'replay', FULL, id);
      expect(wrote.status, wrote.stderr).toBe(0);
      expect(wrote.stdout).toContain(`matches/${id}/full-replay.log — 5 moves`);
      expect(wrote.stdout).toContain(`matches/${id}/full-replay.json — 6 moves, events as objects`);

      const log = readFileSync(join(home, 'matches', id, 'full-replay.log'), 'utf8');
      expect(log).toContain('move 0 — the position it started from');
      expect(log).toContain('move 5/5 — upper endTurn');
      expect(log).toContain('over — upper wins by checkmate, at move 5');
      for (const line of FIVE) expect(log, line.join(' ')).toContain(`${line[0]} ${line[1]}`);

      const data = JSON.parse(readFileSync(join(home, 'matches', id, 'full-replay.json'), 'utf8')) as FullReplay;
      expect(data.moves).toHaveLength(6);
      expect(data.outcome).toEqual({ winner: 'upper', because: 'checkmate', atMove: 5 });

      // The bookmark is untouched, byte for byte.
      expect(readFileSync(join(home, CURSOR)).equals(cursor)).toBe(true);
      // And the match's own log was not written to either.
      expect(run(home, 'replay', 'show', 'board').stdout).toContain('upper to play');

      // Run again: replaced, not accumulated.
      expect(run(home, 'replay', FULL, id).status).toBe(0);
      // **Quatre fichiers** : trois depuis la 4.1.7, où le curseur a quitté le
      // dossier de la partie pour la racine de la simulation — et `moves.jsonl`
      // depuis la 4.2, qui porte **le témoin** : ce que le moteur a répondu à
      // chaque coup, avec son heure. C'est l'exact pendant de la table
      // `match_move` quand la partie est gardée en base.
      expect(readdirSync(join(home, 'matches', id)).sort()).toEqual([
        'full-replay.json',
        'full-replay.log',
        'match.json',
        'moves.jsonl',
      ]);
      expect(readdirSync(home).sort()).toContain(CURSOR);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('exits 1 and writes nothing when full is given no match, or one that is gone', SLOW, () => {
    const home = sandbox();
    try {
      expect(run(home, 'match', 'start', MATE).status).toBe(0);
      const id = readdirSync(join(home, 'matches'))[0] as string;

      const bare = run(home, 'replay', FULL);
      expect(bare.status).toBe(1);
      expect(bare.stderr).toContain('full needs the name of a match');

      const nowhere = run(home, 'replay', FULL, 'nowhere');
      expect(nowhere.status).toBe(1);
      expect(nowhere.stderr).toContain('there is no match called nowhere');

      // Neither attempt left a file behind.
      expect(readdirSync(join(home, 'matches', id))).toEqual(['match.json']);
      expect(existsSync(join(home, 'matches', 'nowhere'))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **The third refusal the story asked of `full`** — a damaged log. It was
   * tried on `--from` and on `match show board`, never on `full` itself
   * (minor 5, review 3.8.3). Both ways of being damaged are tried here.
   */
  it('exits 1 and writes nothing when the log full reads is damaged', SLOW, () => {
    const home = sandbox();
    try {
      expect(run(home, 'match', 'start', MATE).status).toBe(0);
      const id = readdirSync(join(home, 'matches'))[0] as string;
      const log = join(home, 'matches', id, 'match.json');

      // Not JSON at all.
      writeFileSync(log, '{ not json\n');
      const broken = run(home, 'replay', FULL, id);
      expect(broken.status).toBe(1);
      expect(broken.stderr).toContain(`matches/${id}/match.json is not readable`);

      // JSON, but not a match.
      writeFileSync(log, '{}\n');
      const empty = run(home, 'replay', FULL, id);
      expect(empty.status).toBe(1);
      expect(empty.stderr).toContain(`matches/${id}/match.json is not a match: it has no position`);
      expect(empty.stderr).not.toContain('Cannot read properties');

      // Neither attempt wrote a thing.
      expect(readdirSync(join(home, 'matches', id))).toEqual(['match.json']);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** A log that is JSON but not a match — blocker B3, found at the 3.8.1 review. */
  it('names what is missing when a log is JSON but not a match', SLOW, () => {
    const home = sandbox();
    try {
      expect(run(home, 'match', 'start', MATE).status).toBe(0);
      const only = readdirSync(join(home, 'matches'))[0] as string;
      writeFileSync(join(home, 'matches', only, 'match.json'), '{}\n');

      const said = run(home, 'match', only, 'show', 'board');
      expect(said.status).toBe(1);
      expect(said.stderr).toContain(`matches/${only}/match.json is not a match: it has no position`);
      expect(said.stderr).not.toContain('Cannot read properties');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **A replay in progress never decides where `match` plays** (3.8.4). The
   * second half is the defect found on 2026-10-21: after taking an old match
   * up through `replay`, `start` made a new one, and the next move went into
   * the OLD one — the replay was still open.
   */
  it('plays on the match it is told, whatever a replay is showing', SLOW, () => {
    const home = sandbox();
    const idOf = (said: { stdout: string }) => (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    const linesOf = (id: string) =>
      (JSON.parse(readFileSync(join(home, 'matches', id, 'match.json'), 'utf8')) as SavedMatch).played.length;
    try {
      const old = idOf(run(home, 'match', 'start', MATE));
      expect(run(home, 'replay', '--from', old).status).toBe(0);
      expect(run(home, 'replay', 'end').status).toBe(0);
      // Taking the old match up again: the move goes into it.
      expect(run(home, 'match', old, 'lower', 'consecrate:white').status).toBe(0);
      expect(linesOf(old)).toBe(1);

      // A new match, while the replay of the old one is still open.
      const fresh = idOf(run(home, 'match', 'start', MATE));
      const moved = run(home, 'match', fresh, 'lower', 'consecrate:white');
      expect(moved.status, moved.stderr).toBe(0);
      expect(moved.stdout).not.toContain('refused');
      expect(linesOf(fresh)).toBe(1);
      expect(linesOf(old)).toBe(1);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

/**
 * **A match with a hidden object, recorded and replayed** — story 3.14 asked
 * for it and the first pass did not write it (review, major 2).
 *
 * What it has to prove is one thing: **the journal keeps the whole truth**.
 * If what a camp cannot see were left out of the recording, the match would
 * stop replaying — and everything story 3.8.2 built would fall with it.
 */
describe('a hidden object, through a recorded match', () => {
  /** A hidden snare on b3, an enemy minion beside it, and the two heroes. */
  const HIDING = 'b3:killer@lower/hidden d1:king@lower/move-1/hero b4:orc@upper/move-1 d8:queen@upper/move-1/hero';
  // The lower camp opens: it passes, then the upper orc walks onto the trap.
  const WALKED = [
    ['lower', 'consecrate:white'],
    ['lower', 'endTurn'],
    ['upper', 'consecrate:white'],
    ['upper', 'move:b4:b3'],
  ];

  it('writes the hidden object into the journal, whole', () => {
    const saved = matchWith(HIDING, [], []);
    // The journal is the truth: the word is in it, so the match can be replayed.
    expect(saved.position).toContain('b3:killer@lower/hidden');
  });

  it('replays the moves, and the trap still springs on the fourth', () => {
    const saved = matchWith(HIDING, WALKED);
    // The fourth move is the step onto the hidden square.
    const sprung = replayAnswer(['next'], on(saved, { id: saved.id, at: 3 }));

    // The orc walked onto a square its own position said was empty.
    expect(sprung.text).toContain('springs, and is gone');
    expect(sprung.text).toContain('killer kills orc on b3');
  });

  it('and what the other camp is shown never carries that square', () => {
    const saved = matchWith(HIDING, []);
    const seen = replayAnswer(['show', 'board', 'upper'], on(saved, { id: saved.id, at: 0 })).text;
    const truth = replayAnswer(['show', 'board'], on(saved, { id: saved.id, at: 0 })).text;

    expect(truth).toContain("lower's killer");
    expect(seen).not.toContain("lower's killer");
    expect(seen).not.toContain('b3:killer');
  });
});
