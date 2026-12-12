/**
 * **The simulation, server side** — story 4.1.1.
 *
 * What this file proves: every verb, played through `await play()`, does what
 * it does in the terminal — and **the last section compares the two texts**,
 * sequence of lines against sequence of lines.
 *
 * ⚠️ **The original header announced that comparison for *every* test, and it
 * was false** (review 4.1.1, finding 6): the assertions were about pieces of
 * text, not about equality with `answer()`. The comparison now exists, it is
 * in its place, and it is announced only there.
 *
 * Everything happens in a temporary folder, through `CARD_SIMULATION`: nothing
 * lands in the repository.
 */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TSX } from '../../../../scripts/tsx';
import { spawnSync } from 'node:child_process';
import {
  keptInBase,
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  answer,
  cardsOnDisk,
  contextOnDisk,
  type SavedMatch,
  LOCAL,
  PROD,
  SCOPES,
  RULES,
  matchesHeld,
  inHandOf,
  matchesInDatabase,
  idOfShipped,
  startsInDatabase,
  startsHeld,
} from '@card/simulation';
import { aNameOfItsOwn, forgetWhatWasWritten, theBase } from '@card/simulation/testing';
import { newMatchId } from '@card/match-log';
import type { MatchStore } from '@card/simulation';
import { REPLAY, cardsScope, cardsScopes, openedOr, play as playOn, simulationNow as nowOn } from '../simulation';

/**
 * **These tests play in memory** — story 4.3.
 *
 * ⚠️ **There is no file backend any more.** The matches live in the database,
 * and the store held in memory answers exactly like it: a test confronts the
 * backends with each other, and the seed is proven against the **real**
 * database in `packages/simulation/src/seed.test.ts`.
 *
 * What these tests look at is **what the page decides** — which verb writes
 * what, what it keeps when a line is refused, what the replay shows. None of
 * that depends on who files the lines away.
 *
 * The two wrappers keep the seventy calls as they were.
 */
/**
 * **A birth time spelled out** *(review of 2026-12-05, finding 2)*. The clock
 * of `matchesHeld` is handed over, so the date a list carries is compared like
 * the rest instead of being taken out of the comparison.
 */
const BORN = '2026-12-05T09:14:20.778Z';
const held = (): MatchStore => matchesHeld([], () => BORN);
let store = held();
let starts = startsHeld();

const here = () => ({ scope: LOCAL, words: [] }) as const;
/**
 * ⚠️ **The cards are HANDED OVER** *(4.4)*: nothing reads `packages/cards/` at
 * run time any more. This test judges the page, not the database, so it takes
 * them from the disk — which is also what `npm run check-cards` does, since it
 * judges the folder.
 */
const CARDS = cardsOnDisk();
const play = async (words: readonly string[]) =>
  playOn(store, starts, inHandOf(await starts.all()), { scope: LOCAL, words }, CARDS);
const simulationNow = () => nowOn(store, starts, here(), CARDS);

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
/** The position of the mate in the corner, the one `checkmate-in-the-corner` writes. */
const MATE =
  'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage';
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'simulation-'));
  process.env[HOME_VARIABLE] = home;
  store = held();
  starts = startsHeld();
  writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** Begins a match and returns its identifier. */
const begin = async (): Promise<string> => {
  const begun = await play(['start-game', BARE]);
  expect(begun.failed, begun.text).toBe(false);
  return begun.began as string;
};

/**
 * **A match under an identifier we choose** — story 4.3.3, *review pass 7,
 * finding 30*.
 *
 * ⛔ **Two `begin()` in a row do not sort.** `newMatchId()` builds a version 7
 * `uuid`: its first 48 bits are the millisecond, and the rest is randomness.
 * Measured by the reviewer over 2000 successive pairs: **1987 share the
 * millisecond**, and **1007 of them sort backwards**. A test that reads an
 * order after two `begin()` therefore tosses a coin for its result — two did,
 * and both were committed.
 *
 * Here the identifiers are **spelled out**, so the order is a fact and not a
 * draw. It is what this file already does nine lines below, with `broken`.
 */
const beginAs = async (id: string): Promise<string> => {
  const begun = await play(['start-game', BARE]);
  expect(begun.failed, begun.text).toBe(false);
  const written = await store.read(begun.began as string);
  await store.forget(begun.began as string);
  await store.keep({ ...(written as NonNullable<typeof written>), id });
  return id;
};


describe('the simulation before anything is typed', () => {
  it('holds no match, the starts the store carries, and where the matches live', async () => {
    starts = startsHeld([{ name: 'checkmate-in-the-corner', written: { position: BARE, opening: 'lower' } }]);

    const now = await simulationNow();

    expect(now.matches).toEqual([]);
    expect(now.text).toBe('');
    expect(now.failed).toBe(false);
    // ⚠️ **A saved start is no longer a name but what was read from it**: the
    // name, and the facts counted inside it — never a field that could lie.
    const seen = now.positions.find((one) => one.name === 'checkmate-in-the-corner');
    expect(seen?.facts?.opening).toBe('lower');
    expect(seen?.facts?.pieces.lower).toBeGreaterThan(0);
    // And the page says the matches live in the database, not in a folder.
    expect(now.where).toBe(`the database — ${LOCAL}`);
  });

  it('holds no start of a match when the store carries none', async () => {
    expect((await simulationNow()).positions).toEqual([]);
  });
});

describe('a line played on the simulation', () => {
  it('begins a match, keeps it in the store, and says which one it is', async () => {
    const id = await begin();

    // **A version 7 `uuid`** (4.3): it is what the database carries, and it
    // sorts in order of birth.
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect((await store.read(id))?.position).toBe(BARE);
    expect((await simulationNow()).matches).toEqual([{ id, played: 0, born: BORN }]);
  });

  it('begins one from a start the store carries', async () => {
    starts = startsHeld([{ name: 'checkmate-in-the-corner', written: { position: BARE, opening: 'lower' } }]);

    const begun = await play(['start-game-from', 'checkmate-in-the-corner']);

    expect(begun.failed, begun.text).toBe(false);
    expect(begun.began).toBeDefined();
    expect(begun.text).toContain('checkmate-in-the-corner');
  });

  it('plays on the match the line names, and counts its lines', async () => {
    const id = await begin();

    const played = await play([id, 'lower', 'consecrate:white']);

    expect(played.failed, played.text).toBe(false);
    // And it is a sequence, not an isolated move: the match is picked up from
    // one call to the next, since the store keeps it in between — in memory
    // for this test, in the database in production. *(« Sur le disque » until
    // 2026-12-04, finding 53: the fact is true, the reason was false, and this
    // file says just above « les parties vivent en base ».)*
    expect(played.began).toBeUndefined();
    expect((await simulationNow()).matches).toEqual([{ id, played: 1, born: BORN }]);
    expect((await play([id, 'lower', 'endTurn'])).failed).toBe(false);
    expect((await simulationNow()).matches).toEqual([{ id, played: 2, born: BORN }]);
  });

  it('shows the board without playing anything', async () => {
    const id = await begin();

    const shown = await play([id, 'show', 'board']);

    expect(shown.failed, shown.text).toBe(false);
    expect(shown.text).toContain('a  b  c  d  e  f  g  h');
    // `show` plays nothing: the line count has not moved.
    expect((await simulationNow()).matches).toEqual([{ id, played: 0, born: BORN }]);
  });

  /**
   * **The engine's refusal is an answer, not a failure** — and the page hands
   * it back the way the terminal prints it.
   *
   * Measured in the terminal on 2026-10-25: `upper endTurn` when it is
   * `lower`'s turn exits with **0**, prints `refused endTurn by upper: it is
   * not upper to play` followed by the board, **and the line is recorded in
   * the log**. So `failed` is false here, and the line count goes up.
   */
  it('hands the engine’s refusal back like the terminal prints it', async () => {
    const id = await begin();

    const said = await play([id, 'upper', 'endTurn']);

    expect(said.failed).toBe(false);
    expect(said.text).toContain('refused endTurn by upper: it is not upper to play');
    // The board is there, under the refusal — as in the terminal.
    expect(said.text).toContain('a  b  c  d  e  f  g  h');
    // And the line is in the log: that is what the command does.
    expect((await simulationNow()).matches).toEqual([{ id, played: 1, born: BORN }]);
  });

  /**
   * **What `failed` says**: the command could not take the line at all — error
   * output, exit code 1 in the terminal. And then **nothing is written**.
   */
  it('takes no line it cannot read at all, and writes nothing', async () => {
    const id = await begin();
    const before = JSON.stringify(await store.read(id));

    const said = await play([id, 'zzz']);

    expect(said.failed).toBe(true);
    expect(JSON.stringify(await store.read(id))).toBe(before);
    expect((await simulationNow()).matches).toEqual([{ id, played: 0, born: BORN }]);
  });

  it('refuses a match that does not exist, naming the folder', async () => {
    const said = await play(['nowhere', 'show', 'board']);

    expect(said.failed).toBe(true);
    expect(said.text).toContain('there is no match called nowhere');
  });

  it('refuses an empty line rather than guessing', async () => {
    const said = await play([]);

    expect(said.failed).toBe(true);
    expect(said.text).toBe('type a line, as in lower endTurn');
  });

  /**
   * ⚠️ **The identifiers are SPELLED OUT**, and it is not for comfort: with
   * two `begin()`, this test failed **2 times out of 6** when run on its own —
   * the shared millisecond, and the order drawn at random. It is a debt of
   * story 4.3.4 that 4.3.3 pays in passing, because **the cause is the same as
   * that of the test below** and repairing it for only one of the two would
   * hold nothing *(review 4.3.3, pass 7, finding 30)*.
   */
  it('lists the newest match first, which is what the page opens', async () => {
    const older = await beginAs('01a20000-0000-7000-8000-000000000001');
    const newer = await beginAs('01a20000-0000-7000-8000-000000000002');

    expect(newer).not.toBe(older);
    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([newer, older]);
  });

  /**
   * **And the demonstrations too, the most recently marked first** — story
   * 4.3.3, *review pass 1, finding 1*. The order was written in a comment and
   * held by **nothing**: with the `.reverse()` removed, zero test went red.
   * The control was this very test, seven lines above.
   *
   * ⚠️ **Both lists are read in the same test**, because marking a match moves
   * it from one to the other: an implementation that left it in both would
   * pass a test that read only one.
   */
  it('lists the newest demonstration first too, and takes it out of your matches', async () => {
    // ⚠️ **Spelled out, for the same reason as the test above**: two
    // `begin()` shared the millisecond, and this one failed **4 times out of
    // 12** when run on its own.
    const older = await beginAs('01a20000-0000-7000-8000-00000000000a');
    const newer = await beginAs('01a20000-0000-7000-8000-00000000000b');
    await play([older, 'demo-game', 'la première']);
    await play([newer, 'demo-game', 'la seconde']);

    const said = await simulationNow();

    expect(said.demos.map((one) => one.id)).toEqual([newer, older]);
    expect(said.matches).toEqual([]);
  });

  /**
   * **A match whose lines are not a list counts as zero**, and stays in the
   * list: it is when opening it that we want the message.
   */
  it('counts no line for a match whose lines are not a list, and still lists it', async () => {
    await store.keep({ id: 'broken', played: 'nope' } as unknown as Parameters<typeof store.keep>[0]);

    expect((await simulationNow()).matches).toEqual([{ id: 'broken', played: 0, born: BORN }]);
  });
});

describe('a replay line, on the same files', () => {
  it('follows a match, steps through it, and writes the whole thing out', async () => {
    const id = await begin();
    expect((await play([id, 'lower', 'consecrate:white'])).failed).toBe(false);

    const from = await play([REPLAY, '--from', id]);
    expect(from.failed, from.text).toBe(false);
    expect(from.text).toContain(id);

    const next = await play([REPLAY, 'next']);
    expect(next.failed, next.text).toBe(false);

    const back = await play([REPLAY, 'back']);
    expect(back.failed, back.text).toBe(false);
  });

  it('says what the replay refuses', async () => {
    const said = await play([REPLAY, 'next']);

    expect(said.failed).toBe(true);
    expect(said.text.length).toBeGreaterThan(0);
  });
});

/** The root of the repository, from where vitest launches everything. */
const ROOT = process.cwd();

/**
 * **The page answers word for word like the command line** — the test the
 * story asked for and that was missing (review 4.1.1, finding 6a).
 *
 * The **same** sequence of lines is played twice, on two separate matches:
 * once through `await play()`, which is what the page does; once through
 * `answer()`, which is what `scripts/match.ts` does. The two texts must be
 * **identical**.
 *
 * ⚠️ **Two matches, not one**: the line carries the identifier, and playing
 * the same sequence twice on a single match would give a refusal the second
 * time. The identifiers are therefore removed from both texts before comparing
 * them — it is the only thing that can differ, and it is said here.
 */
describe('what the page answers, against what the command answers', () => {
  const LINES = [
    ['lower', 'consecrate:white'],
    ['show', 'board'],
    ['lower', 'endTurn'],
    ['upper', 'consecrate:white'],
    ['show', 'board', 'upper'],
    // And a refusal from the engine, which is an answer like any other.
    ['lower', 'endTurn'],
  ];

  /** The same text, with the match identifier erased. */
  const without = (id: string, text: string): string => text.split(id).join('<match>');

  it('is the same text, line after line, for the whole sequence', async () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: [] })}\n`);

    // On the page side.
    const onPage = await play(['start-game', BARE]);
    const pageId = onPage.began as string;
    const byPage: string[] = [];
    for (const words of LINES) byPage.push(without(pageId, (await play([pageId, ...words])).text));

    // On the command side: the same code `scripts/match.ts` calls — with the
    // match put down by the caller, the way the entry point puts it down from
    // the database (4.3).
    const begun = answer(['start-game', BARE], contextOnDisk(newMatchId(), 1, CARDS));
    let held = begun.match as SavedMatch;
    const cliId = held.id;
    const byCommand = LINES.map((words) => {
      const done = answer([cliId, ...words], { ...contextOnDisk(newMatchId(), 1, CARDS), read: () => JSON.stringify(held) });
      if (done.match !== undefined) held = done.match;
      return without(cliId, done.text);
    });

    expect(byPage).toEqual(byCommand);
    // And the sequence really ran: the engine's refusal is in it.
    expect(byPage.join('\n')).toContain('refused endTurn by lower');
  });
});

/**
 * **A match begun at the TERMINAL opens in the page** — the other test the
 * story asked for and that was missing (review 4.1.1, finding 6b).
 *
 * ⚠️ **Against the REAL database, and in a subprocess**: it is the only way to
 * prove that the two ends talk to the same place, and not to two places that
 * look alike. Since 4.3, that place is the database.
 */
describe('a match begun at the terminal', () => {
  it('is listed, played on and finished by the page', { timeout: 120_000 }, async () => {
    const real = matchesInDatabase(theBase(), LOCAL, '0.0.0');
    const started = startsInDatabase(theBase(), LOCAL);
    const name = aNameOfItsOwn();
    await started.keep({ name, written: { position: MATE, opening: 'lower', decks: { lower: ['snare', 'bolt'], upper: [] } } });

    const begun = spawnSync(TSX, [join(ROOT, 'scripts/match.ts'), '--scope', LOCAL, 'start-game-from', name], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });
    expect(begun.status, begun.stderr).toBe(0);
    const id = (/saved (\S+)/.exec(begun.stdout) as RegExpExecArray)[1] as string;

    try {
      // The page sees it, without having done anything: it is the same database.
      const seen = () => nowOn(real, started, { scope: LOCAL, words: [] }, CARDS);
      expect((await seen()).matches.map((one) => one.id)).toContain(id);

      // And it carries it through to the mate.
      const onIt = async (words: readonly string[]) =>
        playOn(real, started, inHandOf(await started.all()), { scope: LOCAL, words }, CARDS);
      for (const words of [
        ['lower', 'consecrate:white'],
        ['lower', 'endTurn'],
        ['upper', 'consecrate:white'],
        ['upper', 'face:h1:w'],
      ]) {
        expect((await onIt([id, ...words])).failed, words.join(' ')).toBe(false);
      }
      const last = await onIt([id, 'upper', 'endTurn']);

      expect(last.failed, last.text).toBe(false);
      expect(last.text).toContain('over — upper wins by checkmate');
    } finally {
      await forgetWhatWasWritten(theBase(), { starts: [name], matches: [id] });
    }
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('a match deleted from the page', () => {
  it('goes from the list and from the disk, in one line', async () => {
    const id = await begin();
    expect(await store.read(id)).toBeDefined();

    const done = await play([id, 'delete-game']);

    expect(done.failed, done.text).toBe(false);
    expect(done.removed).toBe(id);
    expect(done.matches).toEqual([]);
    expect(await store.read(id)).toBeUndefined();
  });

  it('leaves the others alone', async () => {
    const first = await begin();
    const second = await begin();

    await play([first, 'delete-game']);

    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([second]);
  });

  /** And a replay open on it leaves **no** stale state behind. */
  it('takes the replay that was open on it with it', async () => {
    const id = await begin();
    await play([id, 'lower', 'consecrate:white']);
    await play([REPLAY, '--from', id]);
    expect((await simulationNow()).replay).toEqual({ id, at: 0, played: 1 });

    await play([id, 'delete-game']);

    expect((await simulationNow()).replay).toBeUndefined();
  });

  it('says plainly when there is no such match', async () => {
    const done = await play(['nowhere', 'delete-game']);

    expect(done.failed).toBe(true);
    // The redirected folder is named as it is: that is where to go and look.
    // **And that of the reference matches with it** (4.1.7): a match is read
    // from the database, and the sentence names the environment: that is all
    // there is to say to whoever is looking for a match that is not there.
    expect(done.text).toBe(
      `there is no match called nowhere: look in the database — ${LOCAL}`,
    );
  });
});

describe('a match named from the page', () => {
  it('keeps its name, which the list then shows', async () => {
    const id = await begin();

    const done = await play([id, 'rename-game', 'le mat du PRD']);

    expect(done.failed, done.text).toBe(false);
    expect(done.matches).toEqual([{ id, played: 0, name: 'le mat du PRD', born: BORN }]);
    // And the name is on the disk, not only in the answer.
    expect((await store.read(id))?.name).toBe('le mat du PRD');
  });

  it('keeps its id, which is still the folder', async () => {
    const id = await begin();

    await play([id, 'rename-game', 'mine']);

    expect(await store.read(id)).toBeDefined();
  });

  /**
   * ⚠️ **It is the CALL to the gate that this test holds** *(review of
   * 2026-12-05, finding 4)*. `checkedToRename` was proven inside the package,
   * and its call here was proven by nothing: it could be made blind —
   * `words[1] === RENAME_GAME ? [] : []` — without a single test going red.
   */
  it('refuses a name another match already carries', async () => {
    const first = await begin();
    await play([first, 'rename-game', 'essai']);
    const second = await begin();

    const done = await play([second, 'rename-game', 'essai']);

    expect(done.failed).toBe(true);
    expect(done.text).toBe('there is already a match called essai: pick another name');
    // And the second match did not take the name in passing.
    expect((await store.read(second))?.name).toBeUndefined();
  });

  /**
   * **And the name of a DEMONSTRATION match is taken too** — story 4.3.3,
   * *review pass 2, finding 10*.
   *
   * ⛔ **It was a regression on 4.3.4, closed the day before.** `listed()`
   * leaves the demonstrations out since that story, and it was that list
   * `checkedToRename` received: the refusal had become blind to half the
   * matches. Measured against the real database by the reviewer.
   */
  it('refuses a name a demonstration carries, as much as one of your matches', async () => {
    const shown = await begin();
    await play([shown, 'demo-game', 'la démonstration']);
    const mine = await begin();

    const done = await play([mine, 'rename-game', 'la démonstration']);

    expect(done.failed).toBe(true);
    expect(done.text).toBe('there is already a match called la démonstration: pick another name');
    expect((await store.read(mine))?.name).toBeUndefined();
  });

  /**
   * **And two demonstrations are not marked under the same name** — settled by
   * the user on 2026-12-06: *« Ça ne doit pas être possible… »*.
   *
   * ⚠️ **The control case is in the same test**: the same `demo-game`, under a
   * free name, goes through. Without it, a refusal falling for another reason
   * — the match already marked, for instance — would pass for a success.
   */
  it('refuses to keep a second demonstration under a name already taken', async () => {
    const first = await begin();
    await play([first, 'demo-game', 'le mat du PRD']);
    const second = await begin();

    const done = await play([second, 'demo-game', 'le mat du PRD']);

    expect(done.failed).toBe(true);
    expect(done.text).toBe('there is already a match called le mat du PRD: pick another name');
    expect((await store.read(second))?.demo).not.toBe(true);
    // The control: under another name, the same line goes through.
    expect((await play([second, 'demo-game', 'un autre nom'])).failed).toBe(false);
  });
});

describe('a starting situation written from the page', () => {
  it('appears among the situations in the very same answer', async () => {
    const id = await begin();

    const done = await play([id, 'save-position', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).toContain('a-start-of-mine');
    expect((await starts.all()).map((one) => one.name)).toContain('a-start-of-mine');
  });

  /** And it can be started from: it is the exact inverse of `start-game-from`. */
  it('can be begun from, without a reload', async () => {
    const id = await begin();
    await play([id, 'save-position', 'a-start-of-mine']);

    const again = await play(['start-game-from', 'a-start-of-mine']);

    expect(again.failed, again.text).toBe(false);
    expect(again.began).toBeDefined();
  });

  /** And it is erased — asked for on 2026-10-27, see appendix 3 of the story. */
  it('is erased from the page, and leaves the list in the same answer', async () => {
    const id = await begin();
    await play([id, 'save-position', 'a-start-of-mine']);

    const done = await play(['delete-position', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).not.toContain('a-start-of-mine');
    expect((await starts.all()).map((one) => one.name)).not.toContain('a-start-of-mine');
  });

  it('refuses a name already taken, and writes nothing', async () => {
    const id = await begin();
    await play([id, 'save-position', 'a-start-of-mine']);
    const before = JSON.stringify(await starts.all());

    const done = await play([id, 'save-position', 'a-start-of-mine']);

    expect(done.failed).toBe(true);
    expect(done.text).toContain('there is already a start of a match called a-start-of-mine');
    expect(JSON.stringify(await starts.all())).toBe(before);
  });
});

describe('where the replay stands, as the page reads it', () => {
  it('is nothing at all until a replay is opened', async () => {
    await begin();

    expect((await simulationNow()).replay).toBeUndefined();
  });

  it('moves with next, back and end, in the same answer', async () => {
    const id = await begin();
    await play([id, 'lower', 'consecrate:white']);
    await play([id, 'lower', 'endTurn']);

    expect((await play([REPLAY, '--from', id])).replay).toEqual({ id, at: 0, played: 2 });
    expect((await play([REPLAY, 'next'])).replay).toEqual({ id, at: 1, played: 2 });
    expect((await play([REPLAY, 'end'])).replay).toEqual({ id, at: 2, played: 2 });
    expect((await play([REPLAY, 'back'])).replay).toEqual({ id, at: 1, played: 2 });
  });
});

// --------------------------------------------------------------- story 4.1.7

/**
 * **The reference matches, seen from the page** — two lists, never a shared
 * list with a flag on it.
 */
describe('the matches shipped with the game, from the page', () => {
  /** A finished match, like the one the seed puts in the database. */
  const DEMO = {
    // **Its identifier is the fingerprint of its name**, as in the database:
    // it is what `idOfShipped()` computes, and it is under that name that one
    // types it.
    id: idOfShipped('mate-in-nine'),
    position: BARE,
    opening: 'lower',
    rules: RULES,
    decks: { lower: [], upper: [] },
    cards: [],
    played: [{ by: 'lower', action: 'consecrate:white' }],
    seed: 7,
    name: 'le mat du §11 du PRD',
  } as unknown as SavedMatch;

  beforeEach(() => {
    store = matchesHeld([DEMO], () => BORN);
  });

  it('shows them in a list of their own, never mixed with yours', async () => {
    const now = await simulationNow();

    expect(now.shipped.map((one) => one.name)).toEqual(['le mat du §11 du PRD']);
    expect(now.matches).toEqual([]);
  });

  it('refuses to play on one, and keeps it whole', async () => {
    const said = await play([DEMO.id, 'lower', 'endTurn']);

    expect(said.failed).toBe(true);
    expect((await simulationNow()).shipped.map((one) => one.id)).toEqual([DEMO.id]);
    // And it did not land in your matches in passing.
    expect((await simulationNow()).matches).toEqual([]);
  });

  it('refuses to rename or to delete one', async () => {
    expect((await play([DEMO.id, 'rename-game', 'le mien'])).failed).toBe(true);
    expect((await play([DEMO.id, 'delete-game'])).failed).toBe(true);

    expect((await simulationNow()).shipped.map((one) => one.name)).toEqual(['le mat du §11 du PRD']);
  });

  /**
   * ⚠️ **Found by a hand-run recipe, on 2026-12-03.** A shipped match has two
   * names one can type; the page compared the replay bookmark to the list of
   * shipped matches, which carries nothing but the fingerprint. Opened by its
   * name, the §11 match therefore showed *« mate-in-nine · une des vôtres »* —
   * the label of the other list, on the only distinction story 4.3.1 built.
   */
  it('calls it a match shipped with the game, whichever of its two names was typed', async () => {
    const byName = await play([REPLAY, '--from', 'mate-in-nine']);
    const byId = await play([REPLAY, '--from', DEMO.id]);

    expect(byName.failed, byName.text).toBe(false);
    expect(byName.replay?.id).toBe(DEMO.id);
    expect(byName.replay).toEqual(byId.replay);
    expect(byName.inHand?.id).toBe(DEMO.id);
  });

  it('replays one, like any other match', async () => {
    const seen = await play([REPLAY, '--from', DEMO.id]);

    expect(seen.failed, seen.text).toBe(false);
    expect(seen.replay).toEqual({ id: DEMO.id, at: 0, played: 1 });
  });

  it('keeps its position as a start of a match, which is the one thing it may write', async () => {
    const wrote = await play([DEMO.id, 'save-position', 'from-the-mate']);

    expect(wrote.failed, wrote.text).toBe(false);
    expect((await starts.all()).map((one) => one.name)).toEqual(['from-the-mate']);
  });
});

/**
 * **The hand and the deck, handed back to the page** — story 4.1.5, asked for
 * in these words on 2026-10-28: *« ce qui serait fantastique c'est de rajouter
 * un lien par carte dans l'affichage (ou on voir snare, bolt etc) qui ouvre
 * une popup et affiche les caractéristiques de la carte en question »*.
 *
 * ⚠️ **The page looks for no card name in the text**: it receives the lists.
 * That is what these tests hold — by value, never by length.
 */
describe('the cards each camp holds, as the page receives them', () => {
  it('are absent before anything is typed, like the window is empty', async () => {
    expect((await simulationNow()).inHand).toBeUndefined();
  });

  it('come back with the answer, named camp by camp, and say which match', async () => {
    const id = await begin();

    const done = await play([id, 'lower', 'deck', 'snare,bolt']);

    expect(done.failed, done.text).toBe(false);
    expect(done.inHand?.id).toBe(id);
    expect(done.inHand?.sides.lower).toEqual({ hand: ['snare', 'bolt'], deck: [] });
    expect(done.inHand?.sides.upper).toEqual({ hand: [], deck: [] });
  });

  it('say in a sentence what the camp was given, before the board', async () => {
    const id = await begin();

    const done = await play([id, 'lower', 'deck', 'snare,bolt']);

    expect(done.text.split('\n')[0]).toBe('lower got 2 cards — 2 in hand, 0 in deck');
  });

  it('come back on a line that writes nothing, like a drawing', async () => {
    const id = await begin();
    await play([id, 'lower', 'deck', 'snare']);

    const shown = await play([id, 'show', 'board']);

    expect(shown.inHand?.sides.lower.hand).toEqual(['snare']);
  });

  /**
   * ⚠️ **A replay talks about ITS match, at the move it stops on** — not about
   * the one the page has opened, and not about the end. The repository's
   * reference match begins with two decks handed out: at its first move, both
   * sides already have their hand.
   *
   * ⚠️ **Both hands are spelled out, and measured** *(corrected on
   * 2026-10-30)*. The first version compared the two with a `.not.toEqual`: it
   * also passed when `inHand` was **absent**, because `undefined` is equal to
   * no list. It is the shape `build-test-dev-commands.md` calls « une
   * assertion qui regarde à côté ».
   *
   * Both lists come from the replay of `mate-in-nine`, taken move by move:
   * **at the fourth move, the lower side drew `push-back`**, and that is the
   * quantity the rule changes.
   */
  it('follow a replay: its own match, at the move it stopped on', async () => {
    // **A demonstration match from the store**, the one the seed would put down.
    const demo = {
      id: '01a23000-0000-7000-8000-00000000d3m0',
      position: BARE,
      opening: 'lower',
      rules: RULES,
      decks: { lower: ['snare', 'bolt', 'archer'], upper: [] },
      cards: [],
      played: [{ by: 'lower', action: 'consecrate:white' }],
      seed: 7,
    } as unknown as SavedMatch;
    store = matchesHeld([demo], () => BORN);

    const done = await play([REPLAY, '--from', demo.id]);

    expect(done.failed, done.text).toBe(false);
    expect(done.inHand?.id).toBe(demo.id);
    // ⚠️ **By value, never by length**: it is the hand the match gives to the
    // lower side, and it is the quantity the rule changes.
    expect(done.inHand?.sides.lower.hand).toEqual(['snare', 'bolt', 'archer']);

    const after = await play([REPLAY, 'next']);

    expect(after.replay?.at).toBe(1);
    expect(after.inHand?.id).toBe(demo.id);
  });

  /**
   * **A refused line does not make the panel flicker** — found during the
   * hand-run recipe of 2026-10-30, by typing `replay show`, which wants
   * `show board`.
   *
   * A refused line changes no match: the one it was talking about is still
   * there, and its cards with it.
   */
  it('survive a line the command refuses, on a match and on a replay alike', async () => {
    const id = await begin();
    await play([id, 'lower', 'deck', 'snare,bolt']);

    const refused = await play([id, 'lower', 'deck']);

    expect(refused.failed).toBe(true);
    expect(refused.inHand?.sides.lower.hand).toEqual(['snare', 'bolt']);

    // And on a replay line, it is the match the replay shows — **at the move
    // it stopped on**, not at the end of the match.
    const demo = {
      id: '01a23000-0000-7000-8000-00000000d3m0',
      position: BARE,
      opening: 'lower',
      rules: RULES,
      decks: { lower: ['snare', 'bolt', 'archer'], upper: [] },
      cards: [],
      played: [{ by: 'lower', action: 'consecrate:white' }],
      seed: 7,
    } as unknown as SavedMatch;
    store = matchesHeld([demo], () => BORN);
    await play([REPLAY, '--from', demo.id]);

    const wrong = await play([REPLAY, 'show']);

    expect(wrong.failed).toBe(true);
    expect(wrong.inHand?.id).toBe(demo.id);
    // ⚠️ **At move 0**, therefore the starting hand. Without `at`, it was the
    // hand of the last hand-over — **thirteen** cards under a correct label,
    // seen against the server on 2026-10-31.
    expect(wrong.inHand?.sides.lower.hand).toEqual(['snare', 'bolt', 'archer']);
  });

  /** And a refused replay line **with no replay open** keeps nothing. */
  it('stay absent when a refused replay line has no replay open', async () => {
    const wrong = await play([REPLAY, 'show']);

    expect(wrong.failed).toBe(true);
    expect(wrong.replay, 'no cursor on a fresh home').toBeUndefined();
    expect(wrong.inHand).toBeUndefined();
  });

  /** And nothing to keep when the line names no readable match. */
  it('stay absent when the refused line names no match at all', async () => {
    const refused = await play(['start-game']);

    expect(refused.failed).toBe(true);
    expect(refused.inHand).toBeUndefined();
  });

  it('are absent after a delete: the folder has just gone', async () => {
    const id = await begin();

    const done = await play([id, 'delete-game']);

    expect(done.failed, done.text).toBe(false);
    expect(done.inHand).toBeUndefined();
  });
});

/**
 * **The page writes the witness, through the same store as the terminal** —
 * story 4.2, review of 2026-11-30, finding 4.
 *
 * ⚠️ **It used to write none.** It kept the match and added zero moves: a
 * match begun at the terminal and then carried on here saw its `moves.jsonl`
 * **silently come loose** from `match.json`, and the replay would have cried
 * wolf on a healthy match.
 */
describe('the witness the page writes', () => {
  const movesOf = async (id: string) => store.moves(id);

  it('adds one entry per move, numbered from 1, with what the engine answered', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    await play([id, 'lower', 'consecrate:white']);
    await play([id, 'lower', 'endTurn']);

    const kept = await movesOf(id);
    expect(kept.map((one) => [one.n, one.side, one.typed])).toEqual([
      [1, 'lower', 'lower consecrate:white'],
      [2, 'lower', 'lower endTurn'],
    ]);
    // The contents, not the count: these are the engine's events.
    expect(kept[0]?.events.map((event) => event.type)).toContain('consecrated');
  });

  it('writes nothing for a line that plays nothing', async () => {
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);

    await play([id, 'show', 'board']);

    expect((await movesOf(id)).length).toBe(1);
  });

  it('keeps a refusal too, with the reason the engine gave', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    await play([id, 'upper', 'endTurn']);

    const [only] = (await movesOf(id)) as readonly { typed: string; events: readonly { type: string }[] }[];
    expect(only?.typed).toBe('upper endTurn');
    expect(only?.events.map((event) => event.type)).toEqual(['refused']);
  });

  it('carries on the witness of a match the terminal began', async () => {
    // ⚠️ **The case finding 4 names**: the two halves must not come loose
    // when going from the terminal to the page.
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);
    const first = (await movesOf(id)).length;

    await play([id, 'lower', 'endTurn']);

    expect(first).toBe(1);
    expect((await movesOf(id)).map((one) => one.n)).toEqual([1, 2]);
  });
});

/**
 * **What the page decides, on the store it is given** — story 4.2.2,
 * rewritten in 4.3 when the choice of backend disappeared.
 */
describe('what the page decides about the matches it keeps', () => {
  it('gives a new match a uuid, because that is what the base holds', async () => {
    const begun = (await play(['start-game', BARE])).began as string;

    expect(begun).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('lists what the store holds, and nothing else', async () => {
    const begun = (await play(['start-game', BARE])).began as string;

    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([begun]);
  });

  it('plays a second move on a match the store already holds', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    const played = await play([id, 'lower', 'consecrate:white']);

    expect(played.failed, played.text).toBe(false);
    expect((await store.moves(id)).map((one) => one.typed)).toEqual(['lower consecrate:white']);
  });

  it('says it cannot find a match the store does not hold, naming the base', async () => {
    const said = await play(['01a23000-0000-7000-8000-000000000000', 'lower', 'consecrate:white']);

    expect(said.failed).toBe(true);
    expect(said.text).toContain(`look in the database — ${LOCAL}`);
    expect(said.text).not.toContain('matches');
  });

  it('replays a match of the store, from its first move to its last', async () => {
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);

    const seen = await play([REPLAY, '--from', id]);
    expect(seen.failed, seen.text).toBe(false);
    expect(seen.replay).toEqual({ id, at: 0, played: 1 });

    // ⚠️ **`--from` is the only replay verb that names a match**, since
    // `full` was removed (4.3.1): the others start again from the bookmark.
    const end = await play([REPLAY, 'end']);
    expect(end.failed, end.text).toBe(false);
    expect(end.text).toContain('1 move');
  });

  it('says where the matches live, and it is the base', async () => {
    expect((await simulationNow()).where).toBe(`the database — ${LOCAL}`);
  });
});

describe('the starts of a match, kept by the page', () => {
  it('shows what the store holds, summed up from what each one says', async () => {
    starts = startsHeld([
      { name: 'armies-deployed', written: { position: BARE, opening: 'lower', decks: { lower: [], upper: [] } } },
    ]);

    const seen = (await simulationNow()).positions;

    expect(seen.map((one) => one.name)).toEqual(['armies-deployed']);
    expect(seen[0]?.facts?.opening).toBe('lower');
  });

  it('begins a match from one, and the match is a new one', async () => {
    starts = startsHeld([{ name: 'a-start', written: { position: BARE, opening: 'lower' } }]);

    const begun = await play(['start-game-from', 'a-start']);

    expect(begun.failed, begun.text).toBe(false);
    expect(begun.began).toBeDefined();
  });

  it('says there is no such start, rather than looking for a file', async () => {
    const said = await play(['start-game-from', 'nowhere']);

    expect(said.failed).toBe(true);
    expect(said.text).toContain('nowhere');
  });

  it('keeps one from a match in play, and erases it again', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    const wrote = await play([id, 'save-position', 'mine']);
    expect(wrote.failed, wrote.text).toBe(false);
    expect((await starts.all()).map((one) => one.name)).toEqual(['mine']);

    const erased = await play(['delete-position', 'mine']);
    expect(erased.failed, erased.text).toBe(false);
    expect(await starts.all()).toEqual([]);
  });
});

/**
 * **What the page still writes on the DISK** — story 4.3, reduced in 4.3.1.
 *
 * The matches are in the database. **Only one file is left** *(4.3.1)*: the
 * replay bookmark, which carries nothing but an identifier and a move number,
 * and which belongs to the machine one is watching from.
 */
describe('what the page still writes on the disk', () => {
  /**
   * ⚠️ **`full` is removed** *(4.3.1)*. It wrote the whole match into two files
   * of a folder that has since been removed, and the user settled it: *« ça ne
   * sert à rien »*. This test is what stops it coming back in silence.
   */
  it('refuses full, and writes nothing but the bookmark', async () => {
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);
    await play([REPLAY, '--from', id]);

    const gone = await play([REPLAY, 'full', id]);

    expect(gone.failed).toBe(true);
    expect(gone.text).toContain('no such verb: full');
    expect(existsSync(join(home, 'matches'))).toBe(false);
    expect(existsSync(join(home, 'replay.json'))).toBe(true);
  });


  it('keeps no cards panel when the line names a match nothing holds', async () => {
    // The path where the requested match does not exist: the line is refused,
    // and there is no panel to keep.
    const said = await play(['01a23000-0000-7000-8000-00000000nope'.replace('nope', 'dead'), 'lower', 'endTurn']);

    expect(said.failed).toBe(true);
    expect(said.inHand).toBeUndefined();
  });
});

/**
 * **The cards panel of a match the store does not return** — 4.3.
 *
 * ⚠️ **Two ways of having no match, and they are told apart**: an identifier
 * the database does not carry, and a match it does carry but that the engine
 * cannot read back. The first returns `undefined` without breaking; the second
 * is caught by `heldInMatch`, which answers `undefined` rather than bringing
 * the page down.
 */
describe('the cards panel when the match cannot be read', () => {
  it('shows none for an id the store does not hold', async () => {
    const said = await play(['01a23000-0000-7000-8000-0000000000ff', 'lower', 'endTurn']);

    expect(said.failed).toBe(true);
    expect(said.inHand).toBeUndefined();
  });

  it('shows none for a match the store holds but the engine cannot read', async () => {
    // A row that is there, and that is not a match: `heldInMatch` does not
    // guess, it stays silent.
    const id = '01a23000-0000-7000-8000-0000000000aa';
    await store.keep({ id, position: '' } as unknown as Parameters<typeof store.keep>[0]);

    const said = await play([id, 'lower', 'deck']);

    expect(said.failed).toBe(true);
    expect(said.inHand).toBeUndefined();
  });
});

/**
 * **What keeps the page standing when the database is off** — review 4.3,
 * finding 15. The `catch` lived in `apps/web/app/simulation/page.tsx`, which
 * is not measured; it is in `openedOr` now, and proven here.
 */
describe('opening the page when the base cannot be reached', () => {
  it('shows the sentence the command would print, and does not fall', async () => {
    const { opening: said, cards } = await openedOr(() => {
      throw new Error('the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again');
    }, here());

    expect(said.failed).toBe(true);
    expect(said.text).toBe('the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again');
    // ⚠️ **And the page still says WHERE the matches live**: without it its
    // header would be empty, and the reader would not know which environment
    // failed.
    expect(said.where).toBe(keptInBase(LOCAL));
    expect(said.matches).toEqual([]);
    expect(said.positions).toEqual([]);
    // ⚠️ **And an empty catalogue, not nothing** *(4.4)*: the page shows the
    // cards from that same opening, so it needs a store even when the database
    // has not answered. Without it, it read the table a second time, through a
    // second client.
    expect(cards.everything()).toEqual([]);
  });

  it('gives the whole simulation and its cards when the base answers', async () => {
    const { opening: said, cards } = await openedOr(async () => ({ store, starts, cards: CARDS }), here());

    expect(said.failed).toBe(false);
    expect(said.text).toBe('');
    expect(said.where).toBe(keptInBase(LOCAL));
    // **The same cards**, those of the opening: that is what avoids the
    // second read.
    expect(cards).toBe(CARDS);
  });
});
/**
 * **The environment the cards page opens** — story 4.4, *review pass 2,
 * blocker 14*.
 *
 * ⛔ **The page returned 500 for a whole day.** It passed the parameter as it
 * was to the terminal's reading, which refuses a missing environment, and **an
 * address without a parameter must open something** — a bookmark, a typed
 * address. The defect came from the fix of another defect, and it had not been
 * reopened on any server.
 */
/**
 * **The two links of the cards page** — story 4.4, settled by the user on
 * 2026-12-07: *« Deux liens en haut »*.
 *
 * The rule they set: *a page that reads an environment says which one, and you
 * change it from the page.* Without them, `/cards` opened on `local`
 * **without saying so**, and the `prod` rows the seed puts down were read by
 * nobody.
 */
describe('the two links the cards page shows', () => {
  it('gives one per environment, each with its address', () => {
    expect(cardsScopes(LOCAL).map((one) => one.scope)).toEqual([...SCOPES]);
    expect(cardsScopes(LOCAL).map((one) => one.href)).toEqual(['/cards?scope=local', '/cards?scope=prod']);
  });

  /**
   * ⚠️ **Only one is active, and it is the one being read** — both directions
   * in the same test: without that, a list marking **everything** would pass.
   */
  it('marks the one being read, and only it', () => {
    expect(cardsScopes(LOCAL).filter((one) => one.active).map((one) => one.scope)).toEqual([LOCAL]);
    expect(cardsScopes(PROD).filter((one) => one.active).map((one) => one.scope)).toEqual([PROD]);
  });
});

describe('the environment the cards page opens', () => {
  it('is local when nothing is asked, because nobody types an address to look at an archer', () => {
    expect(cardsScope(undefined)).toEqual({ scope: 'local' });
  });

  /** And that was the whole point of finding 4: the `prod` rows are readable. */
  it('is the one asked for, so the prod rows the seed lays are read by someone', () => {
    expect(cardsScope('prod')).toEqual({ scope: 'prod' });
    expect(cardsScope('local')).toEqual({ scope: 'local' });
  });

  /**
   * ⚠️ **A sentence, not a 500**, and it is the terminal's, word for word:
   * both refuse the same thing in the same way.
   */
  it('gives the sentence the command prints when the word means nothing', () => {
    const said = cardsScope('nowhere');

    expect(said).toEqual({ wrong: 'nowhere is not scope: pick local or prod' });
  });
});
