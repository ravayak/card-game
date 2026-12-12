/**
 * **What a row of the match list says** — story 4.3.4.
 *
 * ⛔ **What these tests hold, and why they exist.** The list showed only a
 * name, or only a thirty-six character identifier: two matches with zero moves
 * were indistinguishable, and the user concluded that a rename was producing a
 * duplicate.
 */
import { describe, expect, it } from 'vitest';
import type { MatchListed } from '@card/simulation';
import { aboutToErase, bornOn, howMany, howManyMatches, rowOf, rowSays, shortId, titleOf } from '../matches';

/** A match from the database, as the list receives it. */
const ONE: MatchListed = {
  id: '01a2457b-a4e2-7665-92be-707e1e01cac2',
  played: 3,
  name: 'test',
  born: '2026-12-05T09:14:20.778Z',
};

describe('the short form of an identifier', () => {
  /**
   * ⚠️ **Twelve characters, and that is enough**: the first 48 bits of a
   * version 7 `uuid` are the millisecond of birth, so two matches cannot share
   * that beginning.
   */
  it('keeps the milliseconds of its birth, and nothing else', () => {
    expect(shortId(ONE.id)).toBe('01a2457b-a4e2');
  });

  it('leaves a word shorter than that alone', () => {
    expect(shortId('court')).toBe('court');
  });
});

describe('when a match was born, written for a human', () => {
  /**
   * ⚠️ **The assertion no longer compares itself to itself** *(review of
   * 2026-12-05, finding 13)*. It read
   * `bornOn(x) === bornOn(new Date(x).toISOString())` — both sides are the
   * same call on the same value, so it was true whatever `bornOn` did. What
   * holds the rule is the shape, written out in plain sight.
   */
  it('is the day and the hour, without the year', () => {
    const says = bornOn('2026-12-05T09:14:20.778Z');

    expect(says).toMatch(/^\d{2}\/12 \d{2}:\d{2}$/);
    // Eleven characters: two, a slash, two, a space, two, a colon, two. A
    // year would add five more.
    expect(says).toHaveLength(11);
    expect(says).not.toContain('2026');
  });

  /** **The 5 is written `05`**, otherwise two rows do not line up. */
  it('pads the day, the month, the hour and the minute', () => {
    const says = bornOn('2026-01-05T04:07:00.000Z');

    expect(says).toMatch(/^05\/01 \d{2}:07$/);
  });

  /** An unreadable date is handed back as is — never `Invalid Date`. */
  it('hands back what it cannot read', () => {
    expect(bornOn('pas une date')).toBe('pas une date');
  });
});

describe('how many moves a match holds', () => {
  it('says coup once, and coups for anything else', () => {
    expect(howMany(0)).toBe('0 coups');
    expect(howMany(1)).toBe('1 coup');
    expect(howMany(2)).toBe('2 coups');
  });
});

describe('the row of a match', () => {
  /**
   * ✅ **The identifier is ALWAYS there** — settled by the user on 2026-12-05.
   * It is the one copied to type a command in the terminal.
   */
  it('carries the identifier even when the match has a name', () => {
    const row = rowOf(ONE);

    expect(row.name).toBe('test');
    expect(row.id).toBe('01a2457b-a4e2');
    expect(row.played).toBe('3 coups');
    expect(row.born).toMatch(/^05\/12/);
  });

  it('carries no name when the match has none', () => {
    expect(rowOf({ id: ONE.id, played: 0 })).toEqual({ id: '01a2457b-a4e2', played: '0 coups' });
  });

  /** **Two matches with zero moves are told apart**, and that is the whole point. */
  it('tells two matches of the same name apart', () => {
    const other: MatchListed = { ...ONE, id: '01a24105-ca05-7a6f-bb2a-cce01c90024b', played: 0 };

    expect(rowSays(ONE)).not.toBe(rowSays(other));
    expect(rowSays(other)).toContain('01a24105-ca05');
  });

  it('says the name, the identifier, the birth and the moves, in that order', () => {
    expect(rowSays(ONE)).toMatch(/^test · 01a2457b-a4e2 · \d{2}\/12 \d{2}:\d{2} · 3 coups$/);
  });
});

describe('what a grouped delete is about to erase', () => {
  /**
   * ⚠️ **It NAMES them, it does not count them**: « supprimer 3 parties ? »
   * does not say which ones, and a box ticked by mistake would never be seen.
   */
  it('names every match, one per line', () => {
    const says = aboutToErase([ONE, { id: '01a24105-ca05-7a6f-bb2a-cce01c90024b', played: 0 }]);

    expect(says.split('\n')).toHaveLength(2);
    expect(says).toContain('test · 01a2457b-a4e2');
    expect(says).toContain('01a24105-ca05 · 0 coups');
  });

  it('says nothing when nothing is ticked', () => {
    expect(aboutToErase([])).toBe('');
  });
});

describe('how many matches are about to go', () => {
  it('says partie once, and parties for anything else', () => {
    expect(howManyMatches(0)).toBe('0 parties');
    expect(howManyMatches(1)).toBe('1 partie');
    expect(howManyMatches(3)).toBe('3 parties');
  });
});

describe('how a match is called on screen', () => {
  it('is its free name when it has one', () => {
    expect(titleOf(ONE)).toBe('test');
  });

  /**
   * ⚠️ **And its short identifier otherwise, never the thirty-six characters**
   * *(review of 2026-12-05, finding 11)*. An `asClock` could only read the old
   * clock identifier and handed a `uuid` back as is.
   */
  it('is its short identifier when it has no name', () => {
    expect(titleOf({ id: ONE.id, played: 0 })).toBe('01a2457b-a4e2');
  });
});
