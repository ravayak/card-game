/**
 * **`npm run match`, run for real** — the entry point, and it alone.
 *
 * What the command **computes** is tried in `packages/simulation`, on
 * functions. This file proves the other half, the one no coverage measurement
 * sees: the reading of `process.argv`, the writing of the files, what goes out
 * on the error output, and the exit code.
 *
 * ⚠️ **It plays in a temporary folder, through `CARD_SIMULATION`** (story
 * 4.1.1). Each test used to lay a `simulation/` and a `matches/` inside its
 * own current directory, and the command found them because its paths were
 * relative. They no longer are: they are anchored on the package, and it is
 * the variable that diverts them.
 *
 * **The folder holds nothing but `cards.json`.** The positions are not copied:
 * what the variable does not hold is read in the package, and that is on
 * purpose. The card list, itself, is written — otherwise removing a line from
 * the real one would turn these tests red, which the review of 3.8.2 forbids.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';
import { SIDES } from '@card/engine';
import {
  AT,
  CAMP_ACTIONS,
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  MATCH_VERBS,
  SCOPE_OPTION,
  LOCAL,
  matchesInDatabase,
  startsInDatabase,
  type SavedMatch,
} from '@card/simulation';
import { aNameOfItsOwn, forgetWhatWasWritten, theBase } from '@card/simulation/testing';

/** A hero each side, far apart: the position every test starts from. */
const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

/**
 * **The cards of THESE tests, not those of the repository.**
 *
 * Just what their lines name. Copying the real list made every subprocess test
 * depend on a file that is a playground (M4, review 3.8.2) — and
 * `checkmate-in-the-corner`, the only position they start from, asks for the
 * first two only.
 */
const inPlay = { cards: ['snare', 'bolt', 'archer', 'pikeman', 'escort'] };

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

/**
 * A folder of its own, holding nothing but the card list.
 *
 * ⚠️ **The matches, themselves, are no longer there** *(4.3)*: they live in
 * the database. This folder now serves the cards and the replay bookmark only.
 */
const sandbox = (): string => {
  const home = mkdtempSync(join(tmpdir(), 'match-'));
  writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify(inPlay)}\n`);
  return home;
};

/** The real local database, to lay down what a test asks for and read it back. */
const base = () => matchesInDatabase(theBase(), LOCAL, '0.0.0');
const startsInBase = () => startsInDatabase(theBase(), LOCAL);

/** Everything these tests wrote into the database, erased at the end — and nothing else. */
const written: { starts: string[]; matches: string[] } = { starts: [], matches: [] };

afterAll(async () => {
  await forgetWhatWasWritten(theBase(), written);
});

/** The mate in the corner, laid into the database under a name of this test's own. */
const aStartOfTheMate = async (): Promise<string> => {
  const name = aNameOfItsOwn();
  written.starts.push(name);
  await startsInBase().keep({
    name,
    written: {
      position:
        'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage',
      opening: 'lower',
      decks: { lower: ['snare', 'bolt'], upper: [] },
    },
  });
  return name;
};

describe('the command itself', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
      encoding: 'utf8',
      // `cwd` no longer serves to find the files — it decides nothing but the
      // short name the command prints in its messages.
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  /**
   * The name `start-game` prints: every other line begins with it (3.8.4).
   *
   * ⚠️ **And every match that goes through here is noted down to be erased**:
   * matches have lived in the database since 4.3, so a test that creates one
   * and does not take it away leaves it in the user's database. Six hundred in
   * a single day, measured on 2026-12-01.
   */
  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  it('starts from a start of a match the base holds, in one call, and plays the mate out', SLOW, async () => {
    // The whole point of `start-game-from`: one line where three were typed, and
    // the match that comes out of it is the one the complete case plays.
    const home = sandbox();
    const start = await aStartOfTheMate();
    try {
      const begun = run(home, 'start-game-from', start);
      idOf(begun);

      expect(begun.status, begun.stderr).toBe(0);
      expect(begun.stdout).toContain(start);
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

  it('shows a deck and refuses `show` nu, through the real command', SLOW, async () => {
    // Two verbs went through no real command at all, though the story says
    // "all of them do now" (minor 15, review 3.8.2).
    const home = sandbox();
    const start = await aStartOfTheMate();
    try {
      const id = idOf(run(home, 'start-game-from', start));
      written.matches.push(id);

      const deck = run(home, id, 'show', 'deck', 'lower');
      expect(deck.status, deck.stderr).toBe(0);
      expect(deck.stdout).toContain('hand    snare v1, bolt v1');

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
      const said = run(home, 'start-game-from', 'nope');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is no start of a match called nope');
      // ⚠️ **And no folder in the sentence any more** (4.3): a start of a
      // match is a row of the database.
      expect(said.stderr).not.toContain('positions');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('starts a saved, keeps it, and replays the mate across six calls', SLOW, () => {
    const home = sandbox();
    try {
      const mate =
        'a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero';
      const id = idOf(run(home, 'start-game', mate));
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
      const id = idOf(run(home, 'start-game', BARE));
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

  /**
   * ⚠️ **The test « un fichier illisible » went away with the files**
   * *(4.3)*. A match is a row of the database, and its columns are held by
   * constraints: there is no half-written log left to read. What remains — a
   * match the database does not hold — has its test further down, « exits 1
   * and says so when the line names no match ».
   */
  /**
   * **The rule the story is about, through the real command** (review 3.8.4,
   * M1): two matches on the disk, a move on the OLDER one by its name. A
   * command that went back to "the newest" turns this red.
   */
  it('plays on the match named, while a newer one exists — and leaves the newer one alone', SLOW, async () => {
    const home = sandbox();
    try {
      const older = idOf(run(home, 'start-game', BARE));
      const newer = idOf(run(home, 'start-game', BARE));
      written.matches.push(older, newer);
      // The identifiers are version 7 `uuid`s: they sort in the order of their
      // births, so the second one really is « le plus récent ».
      expect(newer > older).toBe(true);
      const before = JSON.stringify(await base().read(newer));

      const moved = run(home, older, 'lower', 'consecrate:white');
      expect(moved.status, moved.stderr).toBe(0);

      expect((await base().read(older))?.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
      expect(JSON.stringify(await base().read(newer))).toBe(before);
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
      expect(nowhere.stderr).toContain('there is no match called nowhere: look in the database — local');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

/**
 * **The three new rules of story 4.1.1, through the command itself.**
 *
 * They do not bear on what the engine answers: they bear on **where the
 * command goes looking for its files**. None of them could exist before,
 * because the paths were relative to the current directory — that is to say
 * that the answer to « où ? » was « ça dépend d'où tu tapes ».
 */
describe('where the command looks for its files', () => {
  const run = (from: string, home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
      encoding: 'utf8',
      cwd: from,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  /**
   * **The rule of the story, and the only one nothing else holds.**
   *
   * The match is created from one folder, the move is played from **another**
   * — and it is the same match. With paths relative to the current directory,
   * the second call found nothing at all.
   */
  it('plays on the same match from two different directories', SLOW, async () => {
    const home = sandbox();
    const elsewhere = mkdtempSync(join(tmpdir(), 'from-'));
    try {
      const id = idOf(run(home, home, 'start-game', BARE));

      // The same `CARD_SIMULATION`, an altogether different current directory.
      const played = run(elsewhere, home, id, 'lower', 'consecrate:white');
      expect(played.status, played.stderr).toBe(0);

      const log = (await base().read(id)) as SavedMatch;
      expect(log.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
      // And nothing was written into the folder we typed from.
      expect(existsSync(join(elsewhere, 'matches'))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
      rmSync(elsewhere, { recursive: true, force: true });
    }
  });

  /**
   * **And nothing lands in the package** — that is all an agent asks for, and
   * it is what `.claude/rules/build-test-dev-commands.md` imposes on it.
   */
  it('writes nothing into the package when the variable diverts it', SLOW, async () => {
    const home = sandbox();
    const inThePackage = join(process.cwd(), 'packages', 'simulation', 'matches');
    const before = existsSync(inThePackage) ? readdirSync(inThePackage).sort() : undefined;
    try {
      const id = idOf(run(home, home, 'start-game', BARE));

      expect(await base().read(id)).toBeDefined();
      const after = existsSync(inThePackage) ? readdirSync(inThePackage).sort() : undefined;
      expect(after).toEqual(before);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **An empty folder plays all the same**: what it does not hold is read in
   * the package. It diverts nothing but what we **write**.
   */
  it('plays from an empty folder, reading the cards of the package', SLOW, async () => {
    // Empty: not even a `cards.json`. The command reads one at every call, so
    // if it starts up, it is because it read the one of the package.
    const home = mkdtempSync(join(tmpdir(), 'empty-'));
    try {
      const begun = run(home, home, 'start-game', BARE);

      expect(begun.status, begun.stderr).toBe(0);
      expect(await base().read(idOf(begun))).toBeDefined();
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **And the list of the diverted folder comes before that of the package.**
   *
   * That is what the review of story 3.8.2 demanded — *« la liste de ces
   * tests, pas celle du dépôt »* — and without it, removing a line from the
   * real list would turn red tests that do not speak of it.
   *
   * ⚠️ **Proven by a REFUSAL**, and there is no other way: a card the test's
   * list names is necessarily in the package's list too, since both name
   * nothing but cards of `packages/cards/`. The only observable difference is
   * therefore a card the test **does not have** and the package **does**.
   */
  it('plays the diverted folder’s own card list, not the package’s', SLOW, () => {
    const home = mkdtempSync(join(tmpdir(), 'own-list-'));
    try {
      // A list that is missing `escort` — which the real one does hold.
      writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);
      const id = idOf(run(home, home, 'start-game', BARE));

      const refused = run(home, home, id, 'lower', 'deck', 'escort');
      expect(refused.status, 'escort should be unknown to this folder').toBe(1);
      expect(refused.stderr).toContain('escort');

      // And a card the folder's list names does go through.
      expect(run(home, home, id, 'lower', 'deck', 'snare').status).toBe(0);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **A start of a match comes from the DATABASE, and the folder changes
   * nothing about it.** *(Rewritten on 2026-12-03, finding 42: this comment
   * said « les positions aussi viennent du paquet », the opposite of what its
   * test checks.)* Since 4.3 a start of a match is a row of `match_start`; the
   * `CARD_SIMULATION` detour now diverts nothing but the replay bookmark, so
   * an empty folder opens one all the same — and the last assertion shows it.
   *
   * ⚠️ The folder holds **its own** card list: the start of a match names
   * `snare` and `bolt`, and depending on the real list for that would turn red
   * the day somebody removes a line from it — which the review of 3.8.2
   * forbids.
   */
  it('starts from a start of a match the base holds, whatever the folder holds', SLOW, async () => {
    const home = sandbox();
    const start = await aStartOfTheMate();
    try {
      const begun = run(home, home, 'start-game-from', start);

      expect(begun.status, begun.stderr).toBe(0);
      expect(begun.stdout).toContain(start);
      expect(begun.stdout).toContain('hand snare, bolt · deck 0');
      written.matches.push(idOf(begun));
      // ⚠️ **And the folder still holds no position at all**: since 4.3 they
      // live in the database, and nobody looks for them on the disk any more.
      expect(existsSync(join(home, 'positions'))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('the three verbs of 4.1.3, run for real', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
      encoding: 'utf8',
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  /**
   * **The folder goes for good**, and it is the entry point that erases it:
   * `answer()` only says what ought to be done. No coverage measurement sees
   * that line.
   */
  it('deletes a match, folder and all', SLOW, async () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(await base().read(id)).toBeDefined();

      const said = run(home, id, 'delete-game');

      expect(said.status).toBe(0);
      expect(said.stdout).toContain(`deleted ${id}`);
      expect(await base().read(id)).toBeUndefined();
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * ⚠️ **It is the CALL of the gate that this test holds** *(review of
   * 2026-12-05, finding 4)*. `checkedToRename` was tried inside the package,
   * and its call here was held by nothing: it could be made blind —
   * `words[1] === RENAME_GAME ? [] : []` — without a single test turning red.
   */
  it('refuses to give a match the name another one already carries', SLOW, async () => {
    const home = sandbox();
    // ⚠️ **A name of this test's own, never a name written in plain** — the
    // rule of this file, and it was broken here *(review of 2026-12-10)*. Two
    // tests used to share the literal `essai` in the **real** local database.
    const mine = aNameOfItsOwn();
    try {
      const first = idOf(run(home, 'start-game', BARE));
      run(home, first, 'rename-game', mine);
      const second = idOf(run(home, 'start-game', BARE));

      const said = run(home, second, 'rename-game', mine);

      expect(said.status).not.toBe(0);
      expect(`${said.stdout}${said.stderr}`).toContain(`there is already a match called ${mine}: pick another name`);
      expect(((await base().read(second)) as SavedMatch).name).toBeUndefined();
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **And `demo-game` lays a name down too** — story 4.3.3, settled by the
   * user on 2026-12-06: *« Ça ne doit pas être possible… »*.
   *
   * ⛔ **The call from the terminal was held by nothing** *(review 4.3.3, pass
   * 5, finding 19)*: made blind — `checkedToKeepAsDemo(words, done, [])` —
   * the four files that could see it gave **0 reds**, and the line could be
   * deleted without a single test flinching. The control case was the line
   * above, `checkedToRename`, held by the test above: it is the same one, for
   * the second verb.
   */
  it('refuses to keep a demonstration under a name another match carries', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    try {
      const first = idOf(run(home, 'start-game', BARE));
      run(home, first, 'rename-game', mine);
      const second = idOf(run(home, 'start-game', BARE));

      const said = run(home, second, 'demo-game', mine);

      expect(said.status).not.toBe(0);
      expect(`${said.stdout}${said.stderr}`).toContain(`there is already a match called ${mine}: pick another name`);
      // And it did not become a demonstration along the way.
      expect(((await base().read(second)) as SavedMatch).demo).not.toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('writes a name into the log, and keeps the folder where it was', SLOW, async () => {
    const home = sandbox();
    /**
     * ⚠️ **A name of this test's own, and that is what makes it safe** — it
     * carried the literal `le mat du PRD` *(review of 2026-12-10)*, and
     * `rename-game` **refuses a name another match already carries**
     * *(4.3.4)*. Measured: a single match of that name laid into the local
     * database — by the leftovers of a run, by somebody's hand — and this test
     * came out **1** every time, until it was erased. The user, on 2026-12-10:
     * *« bah non tu corrige immédiatement un test qui plante »*.
     */
    const mine = aNameOfItsOwn();
    try {
      const id = idOf(run(home, 'start-game', BARE));

      const said = run(home, id, 'rename-game', mine);

      expect(said.status).toBe(0);
      expect(said.stdout).toContain('renamed');
      const held = (await base().read(id)) as SavedMatch;
      expect(held.name).toBe(mine);
      expect(held.id).toBe(id);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** **And the kept position plays back**: it is the exact reverse of `start-game-from`. */
  it('keeps a position, which start-game-from then plays back', SLOW, async () => {
    const home = sandbox();
    // ⚠️ **One name per test, never the same one** *(2026-12-02)*. The four
    // tests of `save-as` used to share `a-start-of-mine` in the **real**
    // database, and erased only at the end of the file: each one found the
    // name taken by the one before, and they went through in order only. An
    // interrupted run left the name in the database and turned the first one
    // red at the next launch — lived through.
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));

      const kept = run(home, id, 'save-position', mine);
      expect(kept.status).toBe(0);
      expect((await startsInBase().all()).map((one) => one.name)).toContain(mine);

      // ⚠️ **The sentence names no file any more** *(4.3)*: a start of a match
      // lives in the database, and printing a path would send somebody digging
      // through an empty folder. It names the start, which is what we shall
      // type again.
      expect(kept.stdout).toContain(`saved the start of a match called ${mine}`);
      expect(kept.stdout).not.toContain('.json');

      const again = run(home, 'start-game-from', mine);
      idOf(again);

      expect(again.status).toBe(0);
      expect(idOf(again)).not.toBe(id);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * ### ⚠️ **`delete-position` erases FOR REAL** — review of 2026-10-27
   *
   * The `forgetPosition(done.erased)` line of `scripts/match.ts` was held by
   * nothing: removing it turned **none** of the 2 184 tests red. Its three
   * brothers — `keepMatch`, `forgetMatch`, `keepPosition` — are all run in a
   * subprocess; that one was not, and the entry point is **out of coverage**
   * by construction.
   */
  it('erases a kept position, file and all', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(run(home, id, 'save-position', mine).status).toBe(0);
      expect((await startsInBase().all()).map((one) => one.name)).toContain(mine);

      const said = run(home, 'delete-position', mine);

      expect(said.status).toBe(0);
      expect(said.stdout).toContain('erased');
      // **The row, not only the sentence.**
      expect((await startsInBase().all()).map((one) => one.name)).not.toContain(mine);
      // And `start-game-from` does not find it again.
      expect(run(home, 'start-game-from', mine).status).toBe(1);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** **The narrow gate, from the command**: a path erases nothing. */
  it('refuses a name the folder does not list, and erases nothing', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(run(home, id, 'save-position', mine).status).toBe(0);

      const said = run(home, 'delete-position', '../../etc');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is no start of a match to delete called ../../etc');
      expect((await startsInBase().all()).map((one) => one.name)).toContain(mine);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('refuses a name already taken, and leaves the file untouched', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(run(home, id, 'save-position', mine).status).toBe(0);
      /**
       * ⚠️ **ITS OWN, never the whole table** *(review of 2026-12-10, finding
       * 24)*. This test used to photograph `match_start` **in full** and
       * demand that it be identical afterwards — while
       * `packages/simulation/src/start-store.test.ts` writes into it, and
       * nothing bounds the parallelism between files. **Measured: 4 reds out
       * of 7 runs**, including 3 out of 3 when running this file together with
       * that one.
       *
       * ⚠️ **And its name had nothing to do with it**: it already carried
       * `aNameOfItsOwn()`. A **global** read of a shared table is a second way
       * of depending on the others, and it was the last one in the repository.
       */
      const onlyMine = async (): Promise<string> =>
        JSON.stringify((await startsInBase().all()).filter((one) => one.name === mine));
      const before = await onlyMine();

      const said = run(home, id, 'save-position', mine);

      expect(said.status).toBe(1);
      expect(said.stderr).toContain(`there is already a start of a match called ${mine}`);
      expect(await onlyMine()).toBe(before);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

/**
 * **The header of the file lists the shapes of the command, and nothing kept
 * it from rusting.** `delete-position` was missing from it the day the verb
 * was born — spotted at the fifth review of story 4.1.3, not by a measurement.
 *
 * The two tests read the header and draw from it the **first useful word** of
 * every line — the match identifier and the camp taken away — then set it
 * against `MATCH_VERBS` **both ways round**:
 *
 * | The test | What it catches |
 * |---|---|
 * | *names every verb of a match* | a **new** verb we forgot to write into the header |
 * | *names no verb a match does not have* | an **outdated** line, showing a verb retired since |
 *
 * ⚠️ **Both were needed, and the sixth review of 4.1.3 said so**: the first
 * one alone lets the opposite oversight through, since a header that shows too
 * much always satisfies it.
 *
 * ⚠️ **The comparison is by WORD, never by substring**: a header that wrote
 * only `delete-position` does not cover `delete-game`. A `\bdelete\b`
 * expression would have found it **inside** `delete-position` — the dash is a
 * word boundary — and the test would have lied.
 */
describe('the header of scripts/match.ts', () => {
  const FORM = /^ \*     npm run match -- (.+)$/;
  const A_MATCH = '<match>';

  /** The example lines of the header, rid of the identifier and of the camp. */
  const formsNamed = (): readonly string[] => {
    const source = readFileSync('scripts/match.ts', 'utf8');
    const header = source.slice(0, source.indexOf('*/'));
    const named: string[] = [];
    for (const line of header.split('\n')) {
      const typed = FORM.exec(line)?.[1];
      if (typed === undefined) continue;
      const word = typed.split(' ').find((part) => part !== A_MATCH && !SIDES.includes(part as (typeof SIDES)[number]));
      if (word !== undefined) named.push(word);
    }
    return named;
  };

  /** What a line of the header is allowed to name first, and nothing else. */
  const MAY_BEGIN_A_FORM: readonly string[] = [
    ...MATCH_VERBS.map((verb) => verb.words.replace(`<camp> `, '')),
    // `at <coup>` slips in front of an action, so it opens a line without being a verb.
    AT,
    // And `<camp> <action>` shows itself through a real action, taken from the engine.
    ...CAMP_ACTIONS,
  ];

  it('names every verb of a match', () => {
    const named = formsNamed();

    expect(named.length).toBeGreaterThan(0);
    for (const verb of MATCH_VERBS) {
      // `<camp> <action>` has no word to look for: the actions are the engine's.
      const word = verb.words.replace(`<camp> `, '');
      if (word.startsWith('<')) continue;
      expect(named, `${verb.words} is missing from the header of scripts/match.ts`).toContain(word);
    }
  });

  it('names no verb a match does not have', () => {
    const named = formsNamed();

    expect(named.length).toBeGreaterThan(0);
    for (const word of named) {
      // The option of story 4.2 is not a verb: it says IN WHICH environment the
      // match is kept, not what is being played.
      if (word.startsWith('--')) {
        expect([SCOPE_OPTION], `the header shows the option ${word}`).toContain(word);
        continue;
      }
      // `consecrate:white` is an action with its arguments: the word is in front of the colon.
      const first = word.split(':')[0] ?? word;
      expect(MAY_BEGIN_A_FORM, `the header of scripts/match.ts shows ${word}, which no verb takes`).toContain(first);
    }
  });
});

/**
 * **The technical log, read on the real error output** — story 4.2.
 *
 * ⚠️ **Nothing is assumed here.** The story demands that *every technical
 * message carry the match's id*: the only way to know it is to run the command
 * and read what comes out.
 */
describe('the technical log of the command', () => {
  /** Every match created here is noted down, to be erased at the end. */
  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
      encoding: 'utf8',
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  /**
   * The lines of the log, and them alone.
   *
   * ⚠️ **The error output carries another kind as well**: the message the
   * command prints when it fails, in plain words, for a human to read. The log
   * is JSON, so its lines start with a brace — and that is what separates them.
   */
  const linesOf = (said: { stderr: string }): readonly Record<string, unknown>[] =>
    said.stderr
      .split('\n')
      .filter((one) => one.trim().startsWith('{'))
      .map((one) => JSON.parse(one) as Record<string, unknown>);

  it('writes one JSON line per fact on the error output, never on the answer', SLOW, () => {
    const home = sandbox();
    try {
      const begun = run(home, 'start-game', BARE);
      const id = idOf(begun);

      // ⚠️ **The player's answer is untouched.** That is the reason for
      // descriptor 2: some fifteen tests of this file read `stdout` word for
      // word.
      expect(begun.stdout).not.toContain('"says"');
      expect(begun.stdout).not.toContain('match began');

      const lines = linesOf(begun);
      expect(lines.length).toBe(1);
      // `start-game` gives birth to a match: it does not « play » anything.
      expect(lines[0]?.says).toBe('match began');
      expect(lines[0]?.match).toBe(id);
      expect(lines[0]?.typed).toBe(`start-game ${BARE}`);
      // A single severity per line: pino writes its own, and ours gave a second
      // `level` in the same object.
      expect(lines[0]?.level).toBe(30);
      expect((begun.stderr.match(/"level"/g) as string[]).length).toBe(1);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('names the match on every line, whatever was typed', SLOW, () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start-game', BARE));

      const played = run(home, id, 'lower', 'consecrate:white');
      const shown = run(home, id, 'show', 'board');
      const gone = run(home, id, 'delete-game');

      expect(linesOf(played).map((one) => [one.match, one.says])).toEqual([[id, 'match played']]);
      // **A display leaves nothing behind**: `show` is typed ten times for one
      // move played, and a line per consultation would drown the others.
      expect(shown.stderr).toBe('');
      expect(linesOf(gone).map((one) => [one.match, one.says])).toEqual([[id, 'match forgotten']]);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **A start of a match the game ships is not erased, and it is the verb that
   * says so** — *rewritten at the acceptance of 2026-12-03*.
   *
   * ⚠️ **This test proved something else until that day.** The verb let it
   * through, the database refused by its trigger, and the program printed
   * *« delete from match_start failed: … »* while laying a `warn` line down in
   * the log — that is what revealed, at pass 1 of the review, that the log was
   * mute about starts of matches. **The `warn` line and `startNotKept` stay**,
   * for a database that falls over during a write; what changes is that **no
   * typed line leads there any more**, because the program's gate stops this one
   * before any write.
   *
   * So what is checked here: the sentence is the game's, the exit code says it
   * failed, **nothing was attempted** — hence no `warn` line —, and the start is
   * still in the database.
   */
  it('refuses to erase a start of a match the game ships, in words of its own', SLOW, async () => {
    const home = sandbox();
    try {
      const refused = run(home, 'delete-position', 'armies-deployed');

      // The exit code says it failed.
      expect(refused.status).toBe(1);
      // **The game's sentence, not Postgres's.**
      expect(refused.stderr).toContain(
        'armies-deployed is a start of a match shipped with the game: it can be started from, not erased',
      );
      expect(refused.stderr).not.toContain('delete from match_start failed');

      // **Nothing was attempted**, so the log has no failed write to report.
      expect(linesOf(refused).find((one) => one.says === 'start of a match not kept')).toBeUndefined();

      // **And it is still in the database**: that is the only thing that matters.
      const names = (await startsInBase().all()).map((one) => one.name);
      expect(names).toContain('armies-deployed');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});
