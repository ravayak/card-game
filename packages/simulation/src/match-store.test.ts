/**
 * **La porte des parties, et ses deux supports** — story 4.2.
 *
 * ⚠️ **Chaque règle est jugée sur LES DEUX supports**, par la même boucle. Une
 * porte dont les supports ne répondent pas pareil ne sert à rien : l'appelant
 * devrait savoir derrière lequel il est, et c'est exactement ce que la porte
 * promet d'éviter.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { Event } from '@card/engine';
import type { MoveRecorded } from '@card/match-log';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { HOME_VARIABLE } from './home';
import { RULES } from './on-disk';
import type { SavedMatch } from './saved-match';
import { type MatchStore, appendAll, matchesHeld } from './match-store';

const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'match-store-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

const saveOne = (id: string): SavedMatch => ({
  id,
  position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
  opening: 'lower',
  rules: RULES,
  decks: { lower: [], upper: [] },
  cards: [],
  played: [],
  seed: 7,
});

const moved = { type: 'moved', side: 'lower', id: 3, from: 4, to: 12 } as unknown as Event;

const move = (n: number, typed: string): MoveRecorded => ({
  n,
  at: `2026-11-29T14:0${n}:00.000Z`,
  side: 'lower',
  typed,
  events: [moved],
});

/**
 * Les supports qui se tiennent sans rien installer, nommés pour que l'échec
 * dise lequel a menti.
 *
 * ⚠️ **Le support fichier a disparu le 2026-12-01** *(4.3)* : les parties
 * vivent en base. Celle-ci est éprouvée dans `seed.test.ts` et
 * `match-store-db.test.ts`.
 */
const SUPPORTS: readonly (readonly [string, () => MatchStore])[] = [['memory', matchesHeld]];

describe.each(SUPPORTS)('a match store kept in %s', (_what, open) => {
  it('knows nothing of a match nobody kept', async () => {
    const store = open();

    expect(await store.read('nope')).toBeUndefined();
    expect(await store.moves('nope')).toEqual([]);
    expect(await store.list()).toEqual([]);
  });

  it('gives back the very match it was handed', async () => {
    const store = open();
    const saved = saveOne('one');

    await store.keep(saved);

    expect(await store.read('one')).toEqual(saved);
  });

  it('keeps the moves in the order they were played, numbered from 1', async () => {
    const store = open();
    await store.keep(saveOne('one'));

    await store.append('one', move(1, 'lower consecrate:white'));
    await store.append('one', move(2, 'lower move d2 d3'));
    await store.append('one', move(3, 'lower endTurn'));

    const kept = await store.moves('one');
    expect(kept.map((one) => one.n)).toEqual([1, 2, 3]);
    expect(kept.map((one) => one.typed)).toEqual(['lower consecrate:white', 'lower move d2 d3', 'lower endTurn']);
    expect(kept[1]).toEqual(move(2, 'lower move d2 d3'));
  });

  it('refuses a move number already taken', async () => {
    const store = open();
    await store.keep(saveOne('one'));
    await store.append('one', move(1, 'lower endTurn'));

    await expect(store.append('one', move(1, 'lower endTurn'))).rejects.toThrow('move 2 was expected, not 1');
    // Et le coup d'avant est toujours là : un refus n'efface rien.
    expect((await store.moves('one')).length).toBe(1);
  });

  it('refuses a move that leaves a hole', async () => {
    const store = open();
    await store.keep(saveOne('one'));
    await store.append('one', move(1, 'lower endTurn'));

    await expect(store.append('one', move(3, 'lower endTurn'))).rejects.toThrow('move 2 was expected, not 3');
  });

  it('lists what it keeps, oldest first', async () => {
    const store = open();

    await store.keep(saveOne('2026-11-29-a'));
    await store.keep(saveOne('2026-11-28-b'));

    expect(await store.list()).toEqual(['2026-11-28-b', '2026-11-29-a']);
  });

  it('forgets a match, and its moves with it', async () => {
    const store = open();
    await store.keep(saveOne('one'));
    await store.keep(saveOne('two'));
    await store.append('one', move(1, 'lower endTurn'));

    await store.forget('one');

    expect(await store.read('one')).toBeUndefined();
    expect(await store.moves('one')).toEqual([]);
    expect(await store.list()).toEqual(['two']);
  });

  it('refuses to forget a match it does not keep', async () => {
    const store = open();

    await expect(store.forget('nope')).rejects.toThrow('nope');
  });

  it('counts the moves of each match on its own', async () => {
    const store = open();
    await store.keep(saveOne('one'));
    await store.keep(saveOne('two'));

    await store.append('one', move(1, 'lower endTurn'));
    await store.append('two', move(1, 'upper endTurn'));

    expect((await store.moves('one')).map((m) => m.typed)).toEqual(['lower endTurn']);
    expect((await store.moves('two')).map((m) => m.typed)).toEqual(['upper endTurn']);
  });
});

describe.each(SUPPORTS)('the moves of one typed line, added in %s', (_what, open) => {
  const line = (typed: string) => ({ side: 'lower' as const, typed, events: [moved] });
  const AT = '2026-11-29T14:00:00.000Z';

  it('numbers them from 1, in the order they were played', async () => {
    const store = open();
    await store.keep(saveOne('one'));

    await appendAll(store, 'one', [line('lower consecrate:white'), line('lower endTurn')], AT);

    expect((await store.moves('one')).map((m) => [m.n, m.typed])).toEqual([
      [1, 'lower consecrate:white'],
      [2, 'lower endTurn'],
    ]);
  });

  it('carries on from what is already kept, rather than starting over', async () => {
    const store = open();
    await store.keep(saveOne('one'));
    await appendAll(store, 'one', [line('lower consecrate:white')], AT);

    await appendAll(store, 'one', [line('lower endTurn'), line('lower move d2 d3')], AT);

    expect((await store.moves('one')).map((m) => m.n)).toEqual([1, 2, 3]);
  });

  it('gives every move of one line the same hour, which is the one it was typed at', async () => {
    // Un geste du joueur, une heure. Prétendre que deux coups d'une même ligne
    // sont arrivés à deux millisecondes serait une précision inventée.
    const store = open();
    await store.keep(saveOne('one'));

    await appendAll(store, 'one', [line('lower consecrate:white'), line('lower endTurn')], AT);

    expect((await store.moves('one')).map((m) => m.at)).toEqual([AT, AT]);
  });

  it('adds nothing for a line that played nothing', async () => {
    const store = open();
    await store.keep(saveOne('one'));

    await appendAll(store, 'one', [], AT);

    expect(await store.moves('one')).toEqual([]);
  });
});
