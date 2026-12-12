import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import manifest from '../package.json';

const SRC = join(import.meta.dirname, '.');

/**
 * **This package runs everywhere** — in the terminal, in the browser, and
 * tomorrow on the Colyseus server. So it imports only the engine, which itself
 * imports nothing, and nothing else: no `node:fs`, no DOM, no
 * internationalisation library.
 *
 * ⚠️ **`Intl` is not a dependency**: `Intl.PluralRules` and `Intl.ListFormat`
 * are in the platform, like `Math`. That is precisely what makes it possible to
 * write the subset of ICU these cards need without installing anything.
 */
const ALLOWED = '@card/engine';

describe('the card-text package', () => {
  it('declares the engine, and nothing else', () => {
    expect(Object.keys(manifest.dependencies)).toEqual([ALLOWED]);
  });

  it('imports nothing but its own files and the engine', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/(?:^|\n)\s*import\s[^'"]*['"]([^'"]+)['"]/g)) {
        const specifier = match[1] as string;
        if (!specifier.startsWith('.') && specifier !== ALLOWED) {
          offenders.push(`${file.slice(SRC.length + 1)} imports "${specifier}"`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('names neither the DOM nor Node anywhere in what it ships', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      // The comments mention them — this very file does too. So the code is
      // read with its comments stripped out.
      const source = readFileSync(file, 'utf8').replaceAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
      for (const forbidden of ['document', 'window', 'process', 'require(']) {
        if (source.includes(forbidden)) offenders.push(`${file.slice(SRC.length + 1)} names "${forbidden}"`);
      }
    }

    expect(offenders).toEqual([]);
  });
});

/** Everything the package ships: its `.ts` files, tests left out. */
function productionFiles(folder: string): readonly string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return productionFiles(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [path] : [];
  });
}
