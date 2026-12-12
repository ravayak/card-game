/**
 * **The `npm run write-card-seed` command, run FOR REAL.**
 *
 * This is the condition under which an entry point escapes the coverage
 * measurement *(`.claude/rules/build-test-dev-commands.md`)*: read
 * `process.argv`, print, return an exit code — and be launched by a test, in a
 * subprocess.
 *
 * ⚠️ **BOTH paths are played** *(review pass 1, finding 7)*: the branch refusal,
 * and **the writing**. The first version played only the refusal, so the path
 * that writes was neither measured nor proven — and that is where the duplicate
 * migration of finding 1 slipped through.
 *
 * ⚠️ **And the writing happens SOMEWHERE OTHER THAN THE REPOSITORY** *(pass 2,
 * major 16)*. It used to write into `supabase/migrations/` for real, while
 * passing itself off as `main`: `npm test` could therefore rewrite a committed
 * migration, and get around the branch gate the user asked for. The command now
 * takes **where to write** as an argument, and the test gives it a temporary
 * folder — then compares with the file the repository ships, which is the same
 * guarantee without the danger.
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TSX } from './tsx';
import { SEED_FILE } from './card-seed';

const ROOT = join(import.meta.dirname, '..');

/**
 * **A test `git` that answers whatever we want**, put in front of the real one
 * in the `PATH`. It is the only way to play « we are not on `main` » without
 * changing the repository's branch under the feet of whoever is working.
 */
const gitSaying = (branch: string): string => {
  const folder = mkdtempSync(join(tmpdir(), 'card-git-'));
  writeFileSync(join(folder, 'git'), `#!/bin/sh\necho ${branch}\n`);
  chmodSync(join(folder, 'git'), 0o755);
  return folder;
};

const SEED = join(ROOT, 'supabase', 'migrations', SEED_FILE);

describe('npm run write-card-seed', () => {
  it('writes the seed, under the one name, and exactly what the repository ships', () => {
    // ⚠️ **IN A TEMPORARY FOLDER** *(review pass 2, major 16)*. It used to write
    // into `supabase/migrations/` for real: `npm test` could therefore rewrite a
    // committed migration while passing itself off as `main`, and the branch gate
    // the user asked for was being got around.
    const elsewhere = mkdtempSync(join(tmpdir(), 'card-seed-'));
    const shipped = readFileSync(SEED, 'utf8');

    const ran = spawnSync(TSX, [join(ROOT, 'scripts/write-card-seed.ts'), elsewhere], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, PATH: `${gitSaying('main')}:${process.env.PATH ?? ''}` },
    });

    expect(ran.status, ran.stderr).toBe(0);
    expect(ran.stdout).toContain(SEED_FILE);
    // **Under the fixed name**, and character for character what the repository
    // ships: a card corrected without the seed being rewritten makes this test
    // go red.
    expect(readdirSync(elsewhere)).toEqual([SEED_FILE]);
    expect(readFileSync(join(elsewhere, SEED_FILE), 'utf8')).toBe(shipped);
    // And the repository's migration has not moved by a single byte.
    expect(readFileSync(SEED, 'utf8')).toBe(shipped);
  });

  it('refuses to write from any branch but main, and says which one it was on', () => {
    const ran = spawnSync(TSX, [join(ROOT, 'scripts/write-card-seed.ts')], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, PATH: `${gitSaying('a-branch-of-mine')}:${process.env.PATH ?? ''}` },
    });

    expect(ran.status).toBe(1);
    expect(ran.stderr).toContain('the card seed is written from main, not from a-branch-of-mine');
    // And it printed nothing on the normal output: nothing was written.
    expect(ran.stdout).toBe('');
  });
});
