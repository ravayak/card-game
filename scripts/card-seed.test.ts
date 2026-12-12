import { describe, expect, it } from 'vitest';
import type { Card } from '@card/engine';
import { everyVersionOnDisk } from '@card/simulation';
import { MAIN, SEED_FILE, cardSeed } from './card-seed';

const ONE = { id: 'archer', v: 1, card: { id: 'archer', cost: { generic: 3 } } as unknown as Card };

describe('the name of the card seed file', () => {
  /**
   * ⚠️ **It is not computed, and that is the cure for blocker 1.** A
   * timestamped name made one more file at every run, and `db:reset` broke on
   * the second: `duplicate key … card_pkey`.
   */
  it('never changes, so the migration is rewritten and never piled up', () => {
    expect(SEED_FILE).toBe('20261206120100_seed_data_cards.sql');
  });

  /** And it comes **after** the table, else the migration would insert into nothing. */
  it('sorts after the migration that creates the table', () => {
    expect(SEED_FILE > '20261206120000_card.sql').toBe(true);
  });
});

describe('the SQL the card seed holds', () => {
  it('writes one line per card, per version and per environment', () => {
    const said = cardSeed([ONE]);

    expect(said).toContain("('local', 'archer', 1, '{\"id\":\"archer\",\"cost\":{\"generic\":3}}'::jsonb)");
    expect(said).toContain("('prod', 'archer', 1, '{\"id\":\"archer\",\"cost\":{\"generic\":3}}'::jsonb)");
    expect(said.trimEnd().endsWith(';')).toBe(true);
  });

  /**
   * ⚠️ **EVERY version** *(finding 6)*. A seed laying down only the current
   * one would write the v2 body **under `v = 1`**, and a replayed match pinned
   * on v1 would read another card, in silence.
   */
  it('writes every version of a card, each with its own body', () => {
    const said = cardSeed([
      { id: 'archer', v: 1, card: { id: 'archer', cost: { generic: 3 } } as unknown as Card },
      { id: 'archer', v: 2, card: { id: 'archer', cost: { generic: 4 } } as unknown as Card },
    ]);

    expect(said).toContain("('local', 'archer', 1, '{\"id\":\"archer\",\"cost\":{\"generic\":3}}'::jsonb)");
    expect(said).toContain("('local', 'archer', 2, '{\"id\":\"archer\",\"cost\":{\"generic\":4}}'::jsonb)");
    // And the header counts the cards, not the rows: one card, two versions.
    expect(said).toContain('1 cartes, 2 versions × 2 environnements');
  });

  /**
   * ⚠️ **An apostrophe would break the file.** No card carries one today; a
   * translation will — « l'Archer » —, and the fault would only show up at the
   * next `db:reset`.
   */
  it('doubles an apostrophe, the only way to write a string in SQL', () => {
    const said = cardSeed([{ id: "l'archer", v: 1, card: { id: "l'archer" } as unknown as Card }]);

    expect(said).toContain("'{\"id\":\"l''archer\"}'::jsonb");
  });

  /** Sorted by identifier then by version: the diff of an added card is one line. */
  it('sorts the cards by their id and then by their version', () => {
    const said = cardSeed([
      { id: 'zzz', v: 1, card: { id: 'zzz' } as unknown as Card },
      { id: 'aaa', v: 2, card: { id: 'aaa' } as unknown as Card },
      { id: 'aaa', v: 1, card: { id: 'aaa' } as unknown as Card },
    ]);

    expect(said.indexOf("'aaa', 1")).toBeLessThan(said.indexOf("'aaa', 2"));
    expect(said.indexOf("'aaa', 2")).toBeLessThan(said.indexOf("'zzz'"));
  });

  it('says it is generated, from which branch, and that it is rewritten in place', () => {
    const said = cardSeed([ONE]);

    expect(said).toContain('CE FICHIER EST ENGENDRÉ');
    expect(said).toContain(MAIN);
    expect(said).toContain('RÉÉCRIT EN PLACE');
  });

  /**
   * **The committed file says what the folder says** — end criterion no. 2.
   *
   * ⚠️ **It refuses there being TWO of them** *(finding 1)*. The first version
   * took the first file found, so the duplicate that broke `db:reset` went
   * green here.
   */
  it('is the one file the repository ships, and matches it line for line', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const { join } = await import('node:path');
    const folder = join(import.meta.dirname, '..', 'supabase', 'migrations');
    const named = readdirSync(folder).filter((one) => one.endsWith('_seed_data_cards.sql'));

    expect(named, 'il en faut un, et un seul').toEqual([SEED_FILE]);

    const shipped = readFileSync(join(folder, SEED_FILE), 'utf8');
    expect(shipped).toBe(cardSeed(everyVersionOnDisk()));
  });
});

/**
 * **Nothing reads `packages/cards/` at run time any more** — end criterion
 * no. 2 of story 4.4.
 *
 * ⚠️ **Read off the disk, not written by hand.** A list typed here would go
 * stale at the first file added.
 *
 * The two that are allowed, and why: `check-cards` **judges the folder**, and
 * `write-card-seed` **copies it into the database**. Neither one is played
 * during a match.
 *
 * ⚠️ **All THREE doors are looked for** — `cardsOnDisk()`,
 * `everyVersionOnDisk()` and `cardRoots()`, which gives the path. Looking for
 * only one would let the others through, and that is the shape of incomplete
 * guard rail story 4.3.1 saw fall twice.
 *
 * ⚠️ **And what it CANNOT see**, because it has to be said: a `readFileSync`
 * rebuilding the path by hand, without calling any of the three. Nobody does
 * it; the day someone does, this test will not say so. It holds **the door**,
 * not every window.
 *
 * *(This explanation had been announced in pass 1's handover and was not in
 * the file: the script that was to write it had failed, and I had not read it
 * again — review pass 2, minor 19.)*
 */
describe('who still reads the cards from the disk', () => {
  const ALLOWED = ['scripts/check-cards.ts', 'scripts/write-card-seed.ts'];

  it('is those two commands, and nothing the game runs', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const { join, relative } = await import('node:path');
    const root = join(import.meta.dirname, '..');

    const filesIn = (folder: string): readonly string[] =>
      readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const here = join(folder, entry.name);
        if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : filesIn(here);
        return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [here] : [];
      });

    const reading = ['apps', 'scripts', 'packages']
      .flatMap((folder) => filesIn(join(root, folder)))
      .filter((file) => /\b(cardsOnDisk|everyVersionOnDisk|cardRoots)\(/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(root, file))
      // The file that DEFINES it, and the one that names it in a comment.
      // The two files of the package that **define** these three functions:
      // `card-store.ts` writes them, `home.ts` gives the path.
      .filter((file) => !/^packages\/simulation\/src\/(card-store|home)\.ts$/.test(file));

    expect(reading.sort()).toEqual(ALLOWED);
  });
});
