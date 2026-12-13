import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TSX } from './tsx';
import { cardsOnDisk } from '@card/simulation';
import { cardsFrom, problemReport, reportFor } from './card-report';

/**
 * What `npm run check-cards` prints, word for word. The command itself is three
 * lines — read the data, print this, set the exit code — so this is where its
 * behaviour is held.
 */
describe('the report of check-cards', () => {
  it('is one line when nothing is wrong', () => {
    expect(problemReport([], 19)).toBe('check-cards — no problem in 19 cards');
    expect(problemReport([], 1)).toBe('check-cards — no problem in 1 card');
  });

  it('is one line per problem, the card first, lined up', () => {
    const problems = [
      { card: 'archer', is: 'rangeTooFar' as const, says: 'range 6 exceeds the 4 the rules allow' },
      { card: 'ghost-summon', is: 'nothingToSummon' as const, says: 'it summons, and prints no unit' },
      { card: 'watchtower', is: 'badCost' as const, says: 'it costs 0: a card costs 1 to 10' },
    ];

    expect(problemReport(problems, 19)).toBe(
      [
        'check-cards — 3 problems in 19 cards',
        '',
        '  archer        range 6 exceeds the 4 the rules allow',
        '  ghost-summon  it summons, and prints no unit',
        '  watchtower    it costs 0: a card costs 1 to 10',
      ].join('\n'),
    );
  });

  it('widens the column for an id longer than the others', () => {
    const long = [{ card: 'a-very-long-card-name', is: 'badCost' as const, says: 'it costs 0: a card costs 1 to 10' }];

    expect(problemReport(long, 1)).toContain('  a-very-long-card-name  it costs 0');
  });

  it('keeps a column wide enough to read when every id is short', () => {
    // Twelve characters at least, so two short names line up with the long ones
    // of another run (review 3.5, finding 10).
    const short = [
      { card: 'ox', is: 'badId' as const, says: 'first' },
      { card: 'pike', is: 'badId' as const, says: 'second' },
    ];

    expect(problemReport(short, 2).split('\n').slice(2)).toEqual([
      '  ox            first',
      '  pike          second',
    ]);
  });

  it('says plainly when the file is not JSON — a comment is the usual reason', () => {
    expect(() => cardsFrom('[ // a card\n]', 'cards.json')).toThrow(
      'cards.json is not JSON — a comment in a .json file is the usual reason',
    );
    expect(cardsFrom('[{"id":"pikeman"}]', 'cards.json')).toEqual([{ id: 'pikeman' }]);
  });

  it('counts one problem as one', () => {
    expect(problemReport([{ card: 'x', is: 'badId' as const, says: 'nope' }], 2).split('\n')[0]).toBe(
      'check-cards — 1 problem in 2 cards',
    );
  });
});

/**
 * The entry point is out of the coverage measurement — a subprocess is not
 * measured — so its behaviour is proven here instead: running it for real, on
 * the cards the repository actually holds.
 */
describe('the command itself', () => {
  const run = (...args: string[]) => spawnSync(TSX, ['scripts/check-cards.ts', ...args], { encoding: 'utf8' });

  it('reads the WHOLE catalogue when it is given none, in one go', () => {
    const { status, stdout } = run();

    expect(status).toBe(0);
    // ⚠️ **One block, not five** (4.1.4). The command used to read five files
    // named after the classes; a folder per card replaced them, and the store
    // hands back the current version of every card at once. That is strictly
    // better: `sameIdTwice` and what a card `brings` are questions about the
    // whole list, and across two files nothing could ever see them.
    expect(stdout).toContain('packages/cards/');
    expect(stdout.match(/check-cards —/g)).toHaveLength(1);
    // And it is the real catalogue, counted by the command itself.
    expect(stdout).toContain(`in ${cardsOnDisk().everything().length} cards`);
  });

  it('says what it found and exits 0 when the cards are right', () => {
    const { status, stdout, stderr } = run();

    expect(status).toBe(0);
    expect(stdout).toContain('check-cards — no problem in');
    expect(stderr).toBe('');
  });

  it('exits 1 and names the problem when a card is wrong', () => {
    // The whole point of the command — telling somebody, or tomorrow an
    // integration run, that a card is broken — proven by running it on a broken
    // file (review 3.5, finding 3).
    const broken = join(tmpdir(), `broken-cards-${process.pid}.json`);
    writeFileSync(broken, JSON.stringify([{ id: 'watchtower', cost: { generic: 0 }, unit: { kinds: ['melee'] } }]));

    try {
      const { status, stdout } = run(broken);

      expect(status).toBe(1);
      expect(stdout).toContain('check-cards — 1 problem in 1 card');
      expect(stdout).toContain('watchtower');
      expect(stdout).toContain('it costs 0: a card costs 1 to 10');
    } finally {
      rmSync(broken);
    }
  });

  it('exits 1 when the file is not JSON at all', () => {
    const commented = join(tmpdir(), `commented-cards-${process.pid}.json`);
    writeFileSync(commented, '[\n  // the pikeman\n]\n');

    try {
      const { status, stderr } = run(commented);

      expect(status).not.toBe(0);
      expect(stderr).toContain('is not JSON');
    } finally {
      rmSync(commented);
    }
  });
});

describe('the report for several files', () => {
  it('names each file and sums what is wrong across them', () => {
    const report = reportFor([
      { file: 'a.json', cards: [{}, {}], problems: [] },
      { file: 'b.json', cards: [{}], problems: [{ card: 'watchtower', is: 'badCost', says: 'it costs 0' }] },
    ]);

    expect(report.problems).toBe(1);
    expect(report.text).toBe(
      ['a.json', 'check-cards — no problem in 2 cards', '', 'b.json', 'check-cards — 1 problem in 1 card', '', '  watchtower    it costs 0'].join('\n'),
    );
  });

  it('counts no card at all when the file does not hold a list', () => {
    const report = reportFor([{ file: 'c.json', cards: { id: 'archer' }, problems: [] }]);

    expect(report.problems).toBe(0);
    expect(report.text).toBe('c.json\ncheck-cards — no problem in 0 cards');
  });

});
