/**
 * **The disk, read and written** — story 4.1.1.
 *
 * This file is the only thing that touches the simulation's files, so both
 * commands and the web route all three depend on it. Every test in here works
 * inside a temporary directory, through `CARD_SIMULATION`: nothing lands in the
 * repository.
 */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CARDS_IN_PLAY, HOME_VARIABLE, cardsInPlayAt } from './home';
import { CURSOR, type SavedMatch, answer } from './saved-match';
import { cardsOnDisk } from './card-store';
import {
  RULES,
  contextOnDisk,
  keepCursor,
  cursorAt,
  replayingOnDisk,
} from './on-disk';

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'on-disk-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** A kept match, the smallest one there can be. */
const saveOne = (id: string): SavedMatch => {
  // `cards: []` and `rules` are not decorative: `checkedLog` demands both of
  // them, so without them this match is not a match and everything that reads
  // its log — the replay, its standing — answers « rien ». Caught by the
  // `standingOnDisk` test, both times: `cards` at 4.1.4, `rules` at 4.2, where
  // removing that key made two tests of this file fail.
  // ⚠️ **It no longer writes anything** *(4.3)*: a match is a row of the
  // database. What we do with it here is hand it to the context.
  return { id, position: BARE, opening: 'lower', rules: RULES, decks: { lower: [], upper: [] }, cards: [], played: [], seed: 1 } as unknown as SavedMatch;
};

/**
 * ### ⚠️ **Four sections went away with the files** *(4.3)*
 *
 * « a match kept on the disk », « erasing a match from the disk », « what the
 * disk says of the matches and the replay » and « the reference matches of the
 * repository » exercised functions that wrote and read the matches on the
 * disk. **The matches live in the database**, and those functions no longer
 * exist.
 *
 * What they proved is proved where it lives now:
 * `match-store-db.test.ts` and `seed.test.ts`, against the real database.
 */

describe('the settings and the cards a simulation plays with', () => {
  it('are the PRD’s numbers and every card of the packages', () => {
    // No recomputing: facts we read. 10 is the cap of PRD §6.3.
    expect(RULES.crystalCap).toBe(10);
    // ⚠️ **`theCards()` is gone** *(4.4)*: nothing reads `packages/cards/` at
    // run time any more, the cards come from the database. So this test reads
    // the disk by naming it, because the disk is what it judges.
    const held = cardsOnDisk().everything();
    expect(held.map((card) => card.id)).toContain('archer');
    expect(held.map((card) => card.id)).toContain('bolt');
    // No identifier twice: one directory per card, so one id per card.
    expect(new Set(held.map((card) => card.id)).size).toBe(held.length);
  });
});

/**
 * ⚠️ **`nameForNow` went away with the files** *(4.3)*. The dated name was the
 * name of a match's directory; a new match now carries a version 7 `uuid`,
 * made by `newMatchId()` — exercised in `packages/match-log`.
 */

describe('the context a line is answered with', () => {
  it('reads the cards of the diverted folder, and nothing else', () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare'] })}\n`);
    saveOne('a-match');

    const context = contextOnDisk('a-name', 7, cardsOnDisk());

    expect(context.now).toBe('a-name');
    expect(context.seed).toBe(7);
    expect(context.inPlay).toEqual({ cards: ['snare'] });
    // ⚠️ **Two things the caller hands in** *(4.3)*: a start and the named
    // match come from the database, loaded before `answer()`. What the context
    // puts there breaks the match, so that we know straight away that we
    // forgot them.
    expect(() => context.readPosition('here')).toThrow('handed in by the caller');
    expect(() => context.read('a-match')).toThrow('handed in by the caller');
  });

  it('answers a real line, end to end', () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: [] })}\n`);

    const begun = answer(['start-game', BARE], contextOnDisk('a-match', 1, cardsOnDisk()));
    expect(begun.match?.id).toBe('a-match');

    // ⚠️ **The match comes back through the CONTEXT**, not through the disk
    // *(4.3)*: the entry point is what loads it, from the database, and hands
    // it in.
    const held = JSON.stringify(begun.match);
    const played = answer(['a-match', 'lower', 'consecrate:white'], {
      ...contextOnDisk('ignored', 1, cardsOnDisk()),
      read: () => held,
    });
    expect(played.match?.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
  });
});

describe('a replay on the disk', () => {
  it('shows no cursor before the first one, and the one written after', () => {
    saveOne('a-match');
    expect(replayingOnDisk(cardsOnDisk()).cursor).toBeUndefined();

    keepCursor('a-match', 2);

    expect(replayingOnDisk(cardsOnDisk()).cursor).toEqual({ id: 'a-match', at: 2 });
    // The match itself is handed in by the caller, from the database (4.3).
    expect(() => replayingOnDisk(cardsOnDisk()).read('a-match')).toThrow('handed in by the caller');
    expect(replayingOnDisk(cardsOnDisk()).rules.crystalCap).toBe(10);
  });

  /**
   * **One replay at a time, and nothing left to erase** (4.1.7).
   *
   * ⚠️ **And it no longer goes inside the match's directory** — there is no
   * directory at all any more *(4.3, 4.3.1)*. At 4.1.7, the directory of a
   * match shipped with the game was in git, so a bookmark inside it dirtied
   * `git status` on every `replay --from`: that is the reason for the move, and
   * the single bookmark at the root remains the simplest shape.
   */
  it('is one file at the root, which the next cursor writes over', () => {
    saveOne('one');
    saveOne('two');
    keepCursor('one', 1);
    expect(existsSync(join(home, CURSOR))).toBe(true);

    keepCursor('two', 3);

    expect(replayingOnDisk(cardsOnDisk()).cursor).toEqual({ id: 'two', at: 3 });
  });

});

// --------------------------------------------------------------- story 4.1.3

describe('the replay cursor, against git itself', () => {
  it('is ignored by git where the package writes it, with no detour', () => {
    delete process.env[HOME_VARIABLE];
    const where = cursorAt();

    const asked = spawnSync('git', ['check-ignore', where], { cwd: process.cwd(), encoding: 'utf8' });

    expect(asked.status, `git does not ignore ${where} — git status goes dirty at every replay`).toBe(0);
  });

  /**
   * **The control case.** Without it, the test above would also pass with a
   * `.gitignore` that ignores the whole repository: a neighbouring file must
   * NOT be ignored.
   */
  it('and the committed list of cards beside it is NOT ignored', () => {
    delete process.env[HOME_VARIABLE];
    // ⚠️ **It was the directory of a shipped match up to 4.3.1**; it no longer
    // exists, the shipped matches being written in the seed file instead. The
    // list of cards is the only committed data of the package, so it is the
    // one that serves as the control.
    const committed = cardsInPlayAt();

    const asked = spawnSync('git', ['check-ignore', committed], { cwd: process.cwd(), encoding: 'utf8' });

    expect(asked.status, `${committed} is ignored by git — it would never be committed`).toBe(1);
  });
});
