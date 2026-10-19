import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';
import {
  ACTIONS,
  CHANGES,
  DIRECTIONS,
  DOES,
  EVENTS,
  HERO_CLASSES,
  POWER_KINDS,
  ITEM_KINDS,
  MOVE_KINDS,
  MUSTS,
  OUTCOMES,
  PHASES,
  PROBLEM_KINDS,
  REFUSALS,
  SHAPES,
  SIDES,
  WHENS,
} from '@card/engine';

/**
 * **`Docs/moteur/reference.md` says of itself: "every one of these numbers is
 * checked by a test". No test read it.**
 *
 * The lists themselves were pinned, so adding a refusal did turn the suite red
 * — but nothing made anyone come and correct the table, which is what the
 * document promises (minor 8, review 3.8.2). This is that test.
 *
 * It reads the table of §8 and holds each row against the engine's own list, by
 * **count and by value**. `.claude/rules/doc-du-moteur.md` asks for exactly
 * this, and asks that the counts be measured rather than recounted by hand.
 */
const DOC = 'Docs/moteur/reference.md';
const HEADING = '## 8. Tous les mots du moteur, et leur nombre';

/** The lists §8 names, each under the French label the table gives it. */
const COUNTED: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['camps', SIDES],
  ['directions', DIRECTIONS],
  ['formes', SHAPES],
  ['façons de se déplacer', MOVE_KINDS],
  ['classes de héros', HERO_CLASSES],
  ['sortes de coup', POWER_KINDS],
  ['objets de case', ITEM_KINDS],
  ['actions', ACTIONS],
  ['refus', REFUSALS],
  ['événements', EVENTS],
  ["moments d'un tour", PHASES],
  ["raisons d'une fin", OUTCOMES],
  ["effets d'une carte", DOES],
  ['changements qui durent', CHANGES],
  ['moments où une carte réagit', WHENS],
  ["conditions d'une case", MUSTS],
  ["problèmes d'une carte", PROBLEM_KINDS],
];

/** The rows of that table: its label, the number it claims, and the cell of values. */
const rowsOfSectionEight = (): Map<string, { count: number; values: string }> => {
  const text = readFileSync(DOC, 'utf8');
  const start = text.indexOf(HEADING);
  if (start < 0) throw new Error(`${DOC} has no section titled "${HEADING}"`);
  const section = text.slice(start).split('\n## ')[0] ?? '';

  const rows = new Map<string, { count: number; values: string }>();
  for (const line of section.split('\n')) {
    const row = /^\| ([^|]+?) \| (\d+) \| (.*?) \|$/.exec(line);
    if (row?.[1] !== undefined) {
      rows.set(row[1], { count: Number(row[2]), values: row[3] as string });
    }
  }
  return rows;
};

/**
 * The numbers written **in words** in the headings of §3, §4 and §5.
 *
 * The table of §8 was held by a test and the headings were not: §4 said "les
 * vingt-huit refus" while §8 said 29, and nobody noticed for a story and a half
 * (review 3.10, finding 13). Now they cannot drift either.
 */
const SPELLED: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['## 3. Les dix actions', ACTIONS],
  ['## 4. Les trente refus', REFUSALS],
  ['## 5. Les quarante-huit événements', EVENTS],
];

/** The French words for the numbers these headings can carry. */
const IN_WORDS: Readonly<Record<number, string>> = {
  3: 'trois', 4: 'quatre', 5: 'cinq', 6: 'six', 7: 'sept', 8: 'huit', 9: 'neuf', 10: 'dix',
  11: 'onze', 12: 'douze', 20: 'vingt', 28: 'vingt-huit', 29: 'vingt-neuf', 30: 'trente',
  31: 'trente-et-un',
  41: 'quarante-et-un', 42: 'quarante-deux', 43: 'quarante-trois', 44: 'quarante-quatre',
  45: 'quarante-cinq', 46: 'quarante-six', 47: 'quarante-sept', 48: 'quarante-huit',
};

describe(`the headings of ${DOC}`, () => {
  const text = readFileSync(DOC, 'utf8');

  it.each(SPELLED)('says the right number in words: "%s"', (heading, list) => {
    const written = IN_WORDS[list.length];
    expect(written, `no French word listed for ${list.length} — add it to IN_WORDS`).toBeDefined();
    expect(heading, 'this heading does not spell its own list length').toContain(written as string);
    expect(text, `${DOC} has no heading "${heading}"`).toContain(heading);
  });
});

describe(`the table of §8 of ${DOC}`, () => {
  const rows = rowsOfSectionEight();

  it('names every list the engine closes, and no other', () => {
    expect([...rows.keys()].sort()).toEqual(COUNTED.map(([label]) => label).sort());
  });

  it.each(COUNTED)('gives the right number for %s', (label, list) => {
    expect(rows.get(label)?.count, `${DOC} says ${rows.get(label)?.count} ${label}`).toBe(list.length);
  });

  /**
   * Twelve rows write their values out; five point at a section instead,
   * because the list is long and §3 to §6 already carry it row by row.
   */
  it.each(COUNTED.filter(([label]) => !['actions', 'refus', 'événements', "effets d'une carte", "problèmes d'une carte"].includes(label)))(
    'writes out every value of %s',
    (label, list) => {
      const written = rows.get(label)?.values ?? '';
      for (const value of list) expect(written, `${label} is missing ${value}`).toContain(`\`${value}\``);
    },
  );

  it('points at the section that carries the long lists, rather than repeating them', () => {
    for (const label of ['actions', 'refus', 'événements', "effets d'une carte", "problèmes d'une carte"]) {
      expect(rows.get(label)?.values, label).toMatch(/^§\d$/);
    }
  });
});
