import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import manifest from '../package.json';

const SRC = join(import.meta.dirname, '.');

/**
 * **This package will run on the Colyseus server as it stands** — that is the
 * whole reason for separating it. So it imports the engine, which imports
 * nothing itself, and nothing else: no `node:fs`, no database client, no DOM.
 *
 * Writing the file is the work of `packages/simulation`; writing the row in
 * the database is the application's. Here we only describe **what a recorded
 * match contains**, and we compare it.
 *
 * ⚠️ **`crypto` and `Date` are not dependencies**: they are in the platform,
 * like `Math`. That is what makes it possible to build an identifier in the
 * terminal, in the browser and on the server without installing anything.
 */
const ALLOWED = '@card/engine';

/** What must be found nowhere in what the package ships. */
const BANNED = [
  ['node:', 'un module de Node'],
  ['supabase', 'un client de base de données'],
  ['pg', 'un pilote Postgres'],
  ['document', 'le DOM'],
  ['window', 'le DOM'],
  ['pino', 'le journal technique'],
] as const;

function productionFiles(folder: string): readonly string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const here = join(folder, entry.name);
    if (entry.isDirectory()) return productionFiles(here);
    if (!entry.name.endsWith('.ts') || entry.name.endsWith('.test.ts')) return [];
    return [here];
  });
}

describe('the match-log package', () => {
  it('declares the engine, and nothing else', () => {
    expect(Object.keys(manifest.dependencies)).toEqual([ALLOWED]);
  });

  it('has no dev dependency either', () => {
    expect('devDependencies' in manifest).toBe(false);
  });

  it('imports nothing but its own files and the engine', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const source = readFileSync(file, 'utf8');
      for (const found of source.matchAll(/(?:^|\n)\s*import\s[^'"]*['"]([^'"]+)['"]/g)) {
        const specifier = found[1] as string;
        if (!specifier.startsWith('.') && specifier !== ALLOWED) {
          offenders.push(`${file.slice(SRC.length + 1)} imports "${specifier}"`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('names neither Node, nor a database, nor the DOM in what it ships', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      // The comments name `node:fs` and Supabase to explain that we do not
      // use them: we read the code, not what explains it.
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      for (const [word, what] of BANNED) {
        if (new RegExp(`\\b${word}`).test(code)) offenders.push(`${file.slice(SRC.length + 1)} names ${what} ("${word}")`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it('reads no file and writes none', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const code = readFileSync(file, 'utf8');
      for (const word of ['readFileSync', 'writeFileSync', 'readdirSync', 'existsSync', 'fetch(']) {
        if (code.includes(word)) offenders.push(`${file.slice(SRC.length + 1)} uses ${word}`);
      }
    }

    expect(offenders).toEqual([]);
  });
});
