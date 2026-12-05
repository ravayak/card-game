/**
 * **La route de la simulation, lancée pour de vrai** — story 4.2.2.
 *
 * ⚠️ **Elle n'avait aucun test, et elle porte maintenant deux fonctions à
 * elle** *(relecture du 2026-12-01, constat 3)* : remettre les deux champs du
 * choix en options, et fabriquer la réponse d'un refus. **La parité des refus
 * entre la page et le terminal vit là**, et c'est le cœur de cette story.
 *
 * La règle du dépôt n'exclut un point d'entrée de la couverture qu'à trois
 * conditions, dont *« être lancé pour de vrai par un test »*. Celui-ci l'est
 * désormais — et comme `apps/web/**\/__tests__/**` est déjà dans ce que vitest
 * ramasse, il n'y avait rien à régler.
 *
 * ⚠️ **Tout se joue sur les FICHIERS**, dans un dossier temporaire : joindre
 * une base demanderait Docker, et ce n'est pas ce qu'on mesure ici.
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

/** Une requête POST, comme la page en envoie une. */
const posted = async (body: Record<string, unknown>): Promise<Simulation> =>
  (await (
    await POST(new Request('http://page/api/simulation', { method: 'POST', body: JSON.stringify(body) }))
  ).json()) as Simulation;

/** Une requête GET, comme la page en envoie une en changeant d'endroit. */
const asked = async (query: string): Promise<Simulation> =>
  (await (await GET(new Request(`http://page/api/simulation${query}`))).json()) as Simulation;

describe('the route, asked for the state of the simulation', () => {
  it('gives what the base holds for the environment asked', async () => {
    const now = await asked('?scope=local');

    expect(now.failed, now.text).toBe(false);
    expect(now.where).toBe('the database — local');
  });

  it('says it cannot guess the environment, word for word as the command says it', async () => {
    // ⚠️ **La phrase est celle de `storeChosen`**, parce que les deux passent
    // par la même relecture : la page et le terminal ne peuvent pas refuser
    // deux choses différentes.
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
    // ⚠️ **Et la réponse reste une Simulation entière** : la page affiche la
    // phrase dans sa fenêtre comme n'importe quel refus. Un code 500 lui
    // ferait dire « quelque chose s'est mal passé ».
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
