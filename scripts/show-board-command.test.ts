/**
 * **`npm run show-board`, run for real** — the entry point, and nothing else.
 *
 * What the command draws is proven in `packages/simulation`, on functions. Here
 * we prove the other half: the reading of `process.argv`, what goes to standard
 * output, what goes to the error output, and the exit code. *(Taken out of
 * `board-views.test.ts` by story 4.1.1, when what the command computes moved
 * into the package.)*
 *
 * ⚠️ **It touches no file and does not read the database.** `show-board` reads
 * neither a match start nor a kept match: the position is given to it on the
 * command line. So there is nothing for `CARD_SIMULATION` to divert.
 */
import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';
import { TSX } from './tsx';

describe('the command itself', () => {
  const run = (...args: string[]) =>
    spawnSync(TSX, ['scripts/show-board.ts', ...args], { encoding: 'utf8' });

  it('draws on standard output and exits 0', () => {
    const { status, stdout, stderr } = run('occupied', 'h5:hero@upper');
    expect(status).toBe(0);
    expect(stdout).toContain('a  b  c  d');
    expect(stderr).toBe('');
  });

  it('draws the default view when asked for nothing', () => {
    const { status, stdout } = run();
    expect(status).toBe(0);
    expect(stdout).toContain('63');
  });

  it('prints the message on standard error and exits 1', () => {
    const { status, stdout, stderr } = run('movement', 'red', 'h5:hero@upper');
    expect(status).toBe(1);
    expect(stderr.trim()).toBe('not a side: red (expected lower or upper)');
    expect(stdout).toBe('');
  });

  it('exits 1 on an unknown view too', () => {
    const { status, stderr } = run('zzz');
    expect(status).toBe(1);
    expect(stderr).toContain('unknown view: zzz');
  });
}, 30_000);
