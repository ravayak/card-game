import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { HERO_CLASSES } from './classes';

/**
 * The engine never tests a hero's name. A class is a set of hooks (ADR-04):
 * outside `classes/`, the engine reads `hooksOf(hero)` and the list of names
 * — to read and write them — and nothing else. An `if (hero.heroClass ===
 * THIEF)`, or `HOOKS_OF.thief`, or `'thief'`, would pass every behaviour test
 * there is, so this one reads the sources instead — comments left out, so
 * that explaining the Thief in one stays allowed.
 */
const CLASSES_FOLDER = 'classes';
/** What a source outside `classes/` may take from it. */
const ALLOWED_FROM_CLASSES = ['hooksOf', 'HERO_CLASSES', 'HeroClassId'];

/** The names that betray a test on the class: written small, in capitals, or through the table. */
const FORBIDDEN = [
  ...HERO_CLASSES.map((name) => new RegExp(`\\b${name}\\b`)),
  ...HERO_CLASSES.map((name) => new RegExp(`\\b${name.toUpperCase()}\\b`)),
  /\bHOOKS_OF\b/,
];

function foldersButClasses(): string[] {
  return readdirSync(__dirname, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== CLASSES_FOLDER)
    .map((entry) => entry.name);
}

function sourcesOf(folder: string): string[] {
  return readdirSync(join(__dirname, folder))
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .map((file) => join(folder, file));
}

function withoutComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

describe('no class name in the engine outside classes/', () => {
  const sources = foldersButClasses().flatMap(sourcesOf);

  it('looks at every folder but classes/', () => {
    expect(foldersButClasses().sort()).toEqual(['board', 'cards', 'match']);
    expect(sources.length).toBeGreaterThan(10);
  });

  it.each(sources)('%s names no class, in any form', (file) => {
    const code = withoutComments(readFileSync(join(__dirname, file), 'utf8'));
    for (const forbidden of FORBIDDEN) {
      expect(code, `${file} matches ${forbidden}`).not.toMatch(forbidden);
    }
  });

  it.each(sources)('%s takes from classes/ only what reads a hook or a name', (file) => {
    const code = withoutComments(readFileSync(join(__dirname, file), 'utf8'));
    for (const match of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/classes['"]/g)) {
      const names = (match[1] as string)
        .split(',')
        .map((name) => name.replace(/\btype\b/, '').trim())
        .filter((name) => name.length > 0);
      for (const name of names) expect(ALLOWED_FROM_CLASSES, `${file} imports ${name}`).toContain(name);
    }
  });
});
