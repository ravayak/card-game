import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import manifest from '../package.json';

const SRC = join(import.meta.dirname, '.');

/**
 * ADR-02: the engine depends on nothing. Two things have to hold, and the
 * manifest alone proves neither — the tooling lives in the root workspace, so
 * this package's manifest stays empty whatever the source files import.
 */
describe('the engine package', () => {
  it('declares no dependency of any kind', () => {
    const declared = Object.keys(manifest).filter((key) => key.toLowerCase().endsWith('dependencies'));
    expect(declared).toEqual(['dependencies']);
    expect(manifest.dependencies).toEqual({});
  });

  it('imports nothing but its own files', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/(?:^|\n)\s*import\s[^'"]*['"]([^'"]+)['"]/g)) {
        const specifier = match[1] as string;
        if (!specifier.startsWith('.')) {
          offenders.push(`${file.slice(SRC.length + 1)} imports "${specifier}"`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('has folders that import each other only through their index, never deeper', () => {
    // `from '../board'`, never `from '../board/square'`: a folder is a domain,
    // and its index says what it offers (project-structure rule).
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/(?:^|\n)\s*import\s[^'"]*['"](\.\.\/[^'"]+)['"]/g)) {
        const specifier = match[1] as string;
        if (specifier.split('/').length > 2) offenders.push(`${file.slice(SRC.length + 1)} imports "${specifier}"`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it('keeps classes/ free of any import: the board and the match read it, never the other way round', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(join(SRC, 'classes'))) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/(?:^|\n)\s*import\s[^'"]*['"]([^'"]+)['"]/g)) {
        const specifier = match[1] as string;
        if (!specifier.startsWith('./')) offenders.push(`${file.slice(SRC.length + 1)} imports "${specifier}"`);
      }
    }

    expect(offenders).toEqual([]);
  });
});

/** Every `.ts` file of the engine that ships, so tests importing vitest are fine. */
function productionFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return productionFiles(path);
    if (!entry.name.endsWith('.ts') || entry.name.endsWith('.test.ts')) return [];
    return [path];
  });
}
