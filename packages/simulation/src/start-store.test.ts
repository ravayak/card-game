/**
 * **The door to the starts of a match, against the real database** — story
 * 4.3.1.
 *
 * ⚠️ **This file did not exist.** The door was built by tests of the command
 * and of the page, which only asked it for `all()`; `keep()` and `forget()`
 * were only played **in subprocesses**, hence outside any measurement.
 * Removing either of the two only turned slow tests red, and only those.
 *
 * Each test works under **a name of its own**, drawn at random, and erases only
 * what carries that name: the local database carries the user's starts.
 */
import { afterAll, describe, expect, it } from 'vitest';

import { aNameOfItsOwn, forgetWhatWasWritten, theBase } from './db.testing';
import { startsInDatabase, startsHeld } from './start-store';
import { LOCAL } from './store-chosen';

const written: string[] = [];

afterAll(async () => {
  await forgetWhatWasWritten(theBase(), { starts: written });
});

const aStart = (name: string) => ({
  name,
  written: { position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero', opening: 'upper', seed: 1789 },
});

describe('the door of the starts of a match, on the real base', () => {
  it('keeps one, hands it back among the others, and forgets it', async () => {
    const starts = startsInDatabase(theBase(), LOCAL);
    const mine = aNameOfItsOwn();
    written.push(mine);

    await starts.keep(aStart(mine));

    const kept = (await starts.all()).find((one) => one.name === mine);
    expect(kept?.written.position).toContain('d1:king@lower');
    expect(kept?.written.opening).toBe('upper');
    expect(kept?.written.seed).toBe(1789);

    await starts.forget(mine);

    expect((await starts.all()).map((one) => one.name)).not.toContain(mine);
  });

  /**
   * **Writing over**: a name already taken is refused higher up, by the verb.
   * The door itself replaces — and that is what makes it safe to run again.
   */
  it('writes over a start of the same name rather than making a second row', async () => {
    const starts = startsInDatabase(theBase(), LOCAL);
    const mine = aNameOfItsOwn();
    written.push(mine);

    await starts.keep(aStart(mine));
    await starts.keep({ name: mine, written: { position: 'a1:king@lower/hero a8:queen@upper/hero' } });

    const found = (await starts.all()).filter((one) => one.name === mine);
    expect(found).toHaveLength(1);
    expect(found[0]?.written.position).toContain('a1:king@lower');
    // What the second write does not say goes away: a start is what was just
    // written, not the merge of the two.
    expect(found[0]?.written.seed).toBeUndefined();
    expect(found[0]?.written.opening).toBeUndefined();
  });

  /**
   * ⚠️ **A START THE GAME SHIPS IS NOT ERASED** — 4.3.1. It is written in the
   * seed file, and erasing it would make the database drift from the
   * repository silently, until the next `npm run db:reset`. The refusal is **in
   * the database**, through a trigger, so no path gets around it.
   */
  it('refuses to forget a start of a match the game ships', async () => {
    const starts = startsInDatabase(theBase(), LOCAL);

    await expect(starts.forget('armies-deployed')).rejects.toThrow('shipped with the game');

    expect((await starts.all()).map((one) => one.name)).toContain('armies-deployed');
  });

  /** The same door, held in memory: it answers what the database answers. */
  it('answers the same held in memory, with no base at all', async () => {
    const starts = startsHeld([aStart('one'), aStart('two')]);

    expect((await starts.all()).map((one) => one.name)).toEqual(['one', 'two']);

    await starts.forget('one');

    expect((await starts.all()).map((one) => one.name)).toEqual(['two']);
  });
});
