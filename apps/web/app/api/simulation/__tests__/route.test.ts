/**
 * **The simulation route, launched for real** — story 4.2.2.
 *
 * ⚠️ **It had no test at all, and it now carries two functions of its own**
 * *(review of 2026-12-01, finding 3)*: turning the two fields of the choice
 * back into options, and building the answer of a refusal. **The parity of
 * refusals between the page and the terminal lives there**, and that is the
 * heart of this story.
 *
 * The repository's rule only excludes an entry point from coverage on three
 * conditions, one of them *« être lancé pour de vrai par un test »*. This one
 * now is — and since `apps/web/**\/__tests__/**` is already in what vitest
 * picks up, there was nothing to set up.
 *
 * ⚠️ **Everything plays out on FILES**, in a temporary folder: reaching a
 * database would require Docker, and that is not what is measured here.
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CARDS_IN_PLAY, HOME_VARIABLE } from '@card/simulation';
import { forgetWhatWasWritten, theBase } from '@card/simulation/testing';
import type { Simulation } from '@/lib/simulation';

import { GET, POST } from '../route';

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'route-'));
  process.env[HOME_VARIABLE] = home;
  writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** A POST request, as the page sends one. */
const posted = async (body: Record<string, unknown>): Promise<Simulation> =>
  (await (
    await POST(new Request('http://page/api/simulation', { method: 'POST', body: JSON.stringify(body) }))
  ).json()) as Simulation;

/** A GET request, as the page sends one when moving elsewhere. */
const asked = async (query: string): Promise<Simulation> =>
  (await (await GET(new Request(`http://page/api/simulation${query}`))).json()) as Simulation;

describe('the route, asked for the state of the simulation', () => {
  it('gives what the base holds for the environment asked', async () => {
    const now = await asked('?scope=local');

    expect(now.failed, now.text).toBe(false);
    expect(now.where).toBe('the database — local');
  });

  it('says it cannot guess the environment, word for word as the command says it', async () => {
    // ⚠️ **The sentence is the one from `storeChosen`**, because both go
    // through the same reading: the page and the terminal cannot refuse two
    // different things.
    const refused = await asked('');

    expect(refused.failed).toBe(true);
    expect(refused.text).toBe('--scope local or prod is needed: it is never guessed');
  });

  it('refuses an environment it does not know, and names the two it knows', async () => {
    const refused = await asked('?scope=staging');

    expect(refused.failed).toBe(true);
    expect(refused.text).toContain('pick local or prod');
  });
});

describe('the route, asked to play a line', () => {
  it('plays it, and hands back a match that was begun', async () => {
    const begun = await posted({ words: ['start-game', BARE], scope: 'local' });

    expect(begun.failed, begun.text).toBe(false);
    expect(begun.began).toBeDefined();
    await forgetWhatWasWritten(theBase(), { matches: [begun.began as string] });
  });

  it('answers « type a line » on no words at all', async () => {
    const said = await posted({ scope: 'local' });

    expect(said.text).toBe('type a line, as in lower endTurn');
  });

  it('refuses the same way on a line as on a state, because it is the same reading', async () => {
    const refused = await posted({ words: ['start-game', BARE] });

    expect(refused.failed).toBe(true);
    expect(refused.text).toBe('--scope local or prod is needed: it is never guessed');
    // ⚠️ **And the answer stays a whole Simulation**: the page shows the
    // sentence in its window like any other refusal. A 500 code would make it
    // say « quelque chose s'est mal passé ».
    expect(refused.matches).toEqual([]);
    expect(refused.where).toBe('');
  });

  it('says the base cannot be reached, naming the variable that is missing', async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    try {
      const refused = await posted({ words: ['start-game', BARE], scope: 'local' });

      expect(refused.failed).toBe(true);
      expect(refused.text).toContain('NEXT_PUBLIC_SUPABASE_URL');
    } finally {
      if (url !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = url;
      if (key !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = key;
    }
  });
});
