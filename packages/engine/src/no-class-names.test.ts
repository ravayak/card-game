import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { HERO_CLASSES } from './classes';

/**
 * The engine never tests a hero's name. A class is a set of hooks (**ADR-05**:
 * *« la règle est sur la carte, jamais cachée dans le moteur »* — a class is
 * the hero's card):
 * outside `classes/`, the engine reads `hooksOf(hero)` and the list of names
 * — to read and write them — and nothing else. An `if (hero.heroClass ===
 * THIEF)`, or `HOOKS_OF.thief`, or `'thief'`, would pass every behaviour test
 * there is, so this one reads the sources instead — comments left out, so
 * that explaining the Thief in one stays allowed.
 */
const CLASSES_FOLDER = 'classes';
/**
 * What a source outside `classes/` may take from it.
 *
 * The first four **ask the class a question** without ever naming one — which
 * is the whole point. `powerOf` joined on the 2026-10-13 with story 3.13: it
 * answers *« what does this hero reach, and what does his blow do »*, exactly
 * as `hooksOf` answers *« what may he do with his step »*.
 *
 * `groundHolds` joined on the 2026-10-18 with story 3.18. Like `hooksOf` and
 * `powerOf` it **asks the class a question** — *« does the ground under him
 * hold this hero back? »* — and the answer, including the name of the Druid's
 * woods, stays inside `classes/`. Both readers of it, `move` and `canLeave`,
 * must give the same answer or a hero is declared mate on a square he can
 * leave.
 *
 * The next five are the **kinds of blow** — kill, put to sleep, root, poison,
 * and the name of those that are not a kill. They are not class names and they name
 * no class: two classes could kill the same way, and `activation.ts` must
 * branch on what a blow does to do it. What ADR-05 forbids is reading the
 * class itself, and the list below still catches that however it is spelt.
 *
 * The last three joined on the 2026-12-12 with story 4.9, and for the same
 * reason: `kindOf` **asks the class a question** — *« does this hero shoot or
 * cast? »* — and `SHOOTER` and `CASTER` are the two answers it can give. They
 * name no class either: three classes cast, and `control.ts` must branch on
 * that to know whether the ground's range goes to this piece. The table that
 * maps each class to its kind stays inside `classes/`.
 */
const ALLOWED_FROM_CLASSES = [
  'hooksOf',
  'powerOf',
  'groundHolds',
  'HERO_CLASSES',
  'HeroClassId',
  'KILLS',
  'SLEEPS',
  'ROOTS',
  'POISONS',
  'Lasting',
  'kindOf',
  'SHOOTER',
  'CASTER',
  // **`PieceKind`, since story 4.10** — the type of what a piece is, carried by
  // `Unit.kinds` and answered by `kindsOf()`. A type name, like `HeroClassId`:
  // it names no class, so it cannot be branched on. `MELEE` stays out of this
  // list on purpose — nothing in the engine asks whether a piece strikes at
  // arm's length, it asks whether it shoots or casts.
  'PieceKind',
  // **`PIECE_KINDS`, since story 4.10** — the closed list of the three words,
  // read by the notation to refuse `/kind-archr` and by the validator to refuse
  // a card that says a creature is something else. A list of words, like
  // `HERO_CLASSES` above it: no class name, nothing to branch on.
  'PIECE_KINDS',
];

/**
 * The names that betray a test on the class: written small, in capitals, or
 * through one of the two tables.
 *
 * **Both tables, since the review of 3.13**: `POWER_OF` was reachable through a
 * deep import — `from '../classes/hero-class'` — which the other test does not
 * read, where the same import of `HOOKS_OF` was caught. One word closed it.
 */
const FORBIDDEN = [
  ...HERO_CLASSES.map((name) => new RegExp(`\\b${name}\\b`)),
  ...HERO_CLASSES.map((name) => new RegExp(`\\b${name.toUpperCase()}\\b`)),
  /\bHOOKS_OF\b/,
  /\bPOWER_OF\b/,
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
    // **Any path into the folder**, not just its index: `from '../classes'`
    // and `from '../classes/hero-class'` are the same import for this rule.
    // Reading only the index left `NO_HOOKS`, `POWER_KINDS` and the duration
    // constant reachable in silence — a hole that had stood since 3.13
    // (review 3.18, minor 13).
    for (const match of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/classes(?:\/[a-z-]+)?['"]/g)) {
      const names = (match[1] as string)
        .split(',')
        .map((name) => name.replace(/\btype\b/, '').trim())
        .filter((name) => name.length > 0);
      for (const name of names) expect(ALLOWED_FROM_CLASSES, `${file} imports ${name}`).toContain(name);
    }
  });
});
