/**
 * **What the coverage measure takes, and what it leaves out** — story 4.1.1.
 *
 * Three files moved from `scripts/` to `packages/simulation/src/`. **A file
 * taken out of the measure does not lower the percentage** — it disappears from
 * the computation, and the command stays green at 100 %. That is the trap story
 * 4.1.1 names, and it is the same one story 2.8 had found with a dead file.
 *
 * So the measure is not measured: the files are **named**, and the
 * configuration is required to take them and they are required to be there.
 *
 * ⚠️ **This test does not read `coverage/coverage-summary.json`**, and that is
 * deliberate: that file only exists after `npm run coverage`, so a test
 * depending on it would pass trivially the rest of the time. Checking through
 * the summary stays a manual job, and
 * [`Docs/commandes/README.md`](../Docs/commandes/README.md) says how to do it.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/** The real configuration, read as text: it is the one that decides. */
const CONFIG = readFileSync(join(process.cwd(), 'vitest.config.ts'), 'utf8');

/**
 * **The three files story 4.1.1 moved**, at their new path.
 *
 * Written in plain words, not derived from a `readdirSync`: a list that
 * computes itself empties itself the day the folder is renamed.
 */
const MOVED = [
  'packages/simulation/src/saved-match.ts',
  'packages/simulation/src/board-views.ts',
  'packages/simulation/src/actions.ts',
];

describe('the three files the simulation moved', () => {
  it('are where the story says, and not where they were', () => {
    for (const file of MOVED) expect(existsSync(join(process.cwd(), file)), file).toBe(true);
    // And nowhere else: a copy left in `scripts/` would be two sources for a
    // single thing, which the story's decision forbids.
    for (const file of MOVED) {
      const old = join(process.cwd(), 'scripts', file.split('/').pop() as string);
      expect(existsSync(old), old).toBe(false);
    }
  });

  it('are inside what the coverage measures', () => {
    // `packages/**/*.ts` covers them — and that is the line not to tighten
    // into `packages/*/src/**`, which would let a file laid elsewhere escape.
    expect(CONFIG).toContain("include: ['packages/**/*.ts'");
  });

  it('are outside what the coverage excludes', () => {
    // The three excluded entry points are named one by one; none of the three
    // moved files must have joined that list along the way.
    for (const file of MOVED) expect(CONFIG).not.toContain(`'${file}'`);
    // And neither the whole folder, through a pattern.
    expect(CONFIG).not.toContain("'packages/simulation/src/**'");
    expect(CONFIG).not.toContain("'packages/simulation/**'");
  });

  it('left the four command entry points, and only those, excluded', () => {
    // What the repository's rule allows out of the measure, and nothing more.
    for (const entry of ['show-board', 'check-cards', 'match', 'replay']) {
      expect(CONFIG).toContain(`'scripts/${entry}.ts'`);
      expect(existsSync(join(process.cwd(), 'scripts', `${entry}.ts`)), entry).toBe(true);
    }
  });
});
