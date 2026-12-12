/**
 * **No browser component imports a VALUE from the package** — set on
 * 2026-12-01, after a breakdown that broke the whole page.
 *
 * ## What happened
 *
 * `screen.tsx` carries `'use client'`: it runs in the browser. Writing
 * `import { DATABASE } from '@card/simulation'` there drags **the whole
 * package** into what goes to the browser — and its index re-exports
 * `on-disk.ts`, which imports `node:fs`. Turbopack breaks outright:
 *
 * > *« the chunking context does not support external modules (request:
 * > node:fs) »*
 *
 * The page returned **500**, and nothing in the test suite saw it: the
 * component tests run under `happy-dom`, where `node:fs` resolves normally.
 * **Only a real `next dev` showed it.**
 *
 * ## The rule, and why a type does not count
 *
 * `import type { … }` disappears at compile time: nothing is left of it in
 * what goes to the browser. A **value**, on the other hand, forces the module
 * to be bundled. So the types come from the package, and the values arrive
 * **as props**, set by the page, which runs on the server — as `startFrom`,
 * `deletePosition` and `scopes` have done since story 4.1.3.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/** The components that run in the browser, found by their first line. */
function inTheBrowser(): readonly { name: string; source: string }[] {
  const root = join(import.meta.dirname, '../../components');
  const found: { name: string; source: string }[] = [];

  const walk = (where: string): void => {
    for (const entry of readdirSync(where, { withFileTypes: true })) {
      const path = join(where, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== '__tests__') walk(path);
        continue;
      }
      if (!entry.name.endsWith('.tsx')) continue;
      const source = readFileSync(path, 'utf8');
      if (source.startsWith("'use client'")) found.push({ name: entry.name, source });
    }
  };

  walk(root);
  return found;
}

/** What the file imports from the package, minus the comments that mention it. */
const importsOfThePackage = (source: string): readonly string[] =>
  [...source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/import\s+([^;]*?)\s+from\s+'@card\/simulation';/g)].map(
    // ⚠️ **`[^;]`, so that one import does not spill over the previous one**:
    // a `[\s\S]*?` went back up to the start of the file and handed back
    // `import { useEffect } from 'react'` as an import of the package.
    (one) => one[1] as string,
  );

describe('what a component of the browser is allowed to import', () => {
  it('finds the components of the browser at all — otherwise this test guards nothing', () => {
    // ⚠️ **The control case of the test itself**: if it finds no file at all,
    // it passes while checking nothing.
    expect(inTheBrowser().map((one) => one.name)).toContain('screen.tsx');
  });

  it('never takes a VALUE from @card/simulation, because that drags node:fs along', () => {
    const wrong = inTheBrowser().flatMap(({ name, source }) =>
      importsOfThePackage(source)
        // `import type { … }` and `import { type A, type B }` are erased at
        // compile time: nothing of them is left in the browser.
        .filter((what) => !what.startsWith('type ') && what.split(',').some((one) => !one.includes('type ')))
        .map((what) => `${name} — import ${what}`),
    );

    expect(wrong, 'une valeur du paquet entraîne node:fs dans le navigateur ; passez-la en prop').toEqual([]);
  });
});
