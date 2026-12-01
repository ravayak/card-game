/**
 * **La porte des parties, et ses deux supports** — story 4.2.
 *
 * ⚠️ **Chaque règle est jugée sur LES DEUX supports**, par la même boucle. Une
 * porte dont les supports ne répondent pas pareil ne sert à rien : l'appelant
 * devrait savoir derrière lequel il est, et c'est exactement ce que la porte
 * promet d'éviter.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { Event } from '@card/engine';
import type { MoveRecorded } from '@card/match-log';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { HOME_VARIABLE, MATCHES, matchesAt } from './home';
import { RULES } from './on-disk';
import { LOG, type SavedMatch } from './saved-match';
import { MOVES, type MatchStore, appendAll, matchesHeld, matchesInFiles, moveWritten, movesIn } from './match-store';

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

/** Les deux supports, nommés, pour que l'échec dise lequel a menti. */
const SUPPORTS: readonly (readonly [string, () => MatchStore])[] = [
  ['files', matchesInFiles],
  ['memory', matchesHeld],
];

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

describe('what the two supports must answer identically', () => {
  it('gives the same match and the same moves, for the same match', async () => {
    const files = matchesInFiles();
    const memory = matchesHeld();
    const saved = saveOne('one');

    for (const store of [files, memory]) {
      await store.keep(saved);
      await store.append('one', move(1, 'lower consecrate:white'));
      await store.append('one', move(2, 'lower move d2 d3'));
    }

    expect(await files.read('one')).toEqual(await memory.read('one'));
    expect(await files.moves('one')).toEqual(await memory.moves('one'));
    expect(await files.list()).toEqual(await memory.list());
  });
});

describe('the file that holds the moves', () => {
  it('writes one JSON object per line, and appends to it', async () => {
    const store = matchesInFiles();
    await store.keep(saveOne('one'));

    await store.append('one', move(1, 'lower consecrate:white'));
    const after = readFileSync(matchesAt('one', MOVES), 'utf8');
    await store.append('one', move(2, 'lower endTurn'));
    const later = readFileSync(matchesAt('one', MOVES), 'utf8');

    // ⚠️ Le point du format : la seconde écriture n'a pas touché la première.
    // C'est ce qui fait qu'un programme coupé en plein coup garde les
    // précédents, et un tableau JSON réécrit en entier ne le donnerait pas.
    expect(later.startsWith(after)).toBe(true);
    expect(later.trimEnd().split('\n').length).toBe(2);
    expect(JSON.parse(later.split('\n')[0] as string)).toEqual(move(1, 'lower consecrate:white'));
  });

  it('writes the match itself where every command already read it', async () => {
    // Sans ça les parties écrites avant la 4.2 ne se liraient plus.
    await matchesInFiles().keep(saveOne('one'));

    expect(JSON.parse(readFileSync(matchesAt('one', LOG), 'utf8'))).toEqual(saveOne('one'));
    expect(matchesAt('one', LOG)).toBe(join(home, MATCHES, 'one', LOG));
  });

  it('adds the first move to a match whose folder is not there yet', async () => {
    // Le cas d'une partie qu'une base portait et qu'on rapatrie : le coup
    // arrive avant que rien n'ait été écrit sur le disque.
    await matchesInFiles().append('one', move(1, 'lower endTurn'));

    expect((await matchesInFiles().moves('one')).length).toBe(1);
  });
});

describe('reading a file of moves', () => {
  it('gives nothing for a match that has none', () => {
    expect(movesIn(undefined)).toEqual([]);
    expect(movesIn('')).toEqual([]);
  });

  it('skips the blank lines a text file ends with', () => {
    expect(movesIn(`${moveWritten(move(1, 'lower endTurn'))}\n  \n`)).toEqual([move(1, 'lower endTurn')]);
  });

  it('says which line is not a move, rather than giving a broken one', () => {
    const text = `${moveWritten(move(1, 'lower endTurn'))}{ not json\n`;

    expect(() => movesIn(text)).toThrow('line 2 of moves.jsonl is not a move');
  });

  it('is what the file support reads, so a broken line stops it too', async () => {
    mkdirSync(matchesAt('one'), { recursive: true });
    writeFileSync(matchesAt('one', MOVES), 'nope\n');

    await expect(matchesInFiles().moves('one')).rejects.toThrow('line 1 of moves.jsonl is not a move');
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
