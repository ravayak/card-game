/**
 * **Ce qu'une ligne de la liste des parties dit** — story 4.3.4.
 *
 * ⛔ **Ce que ces tests tiennent, et pourquoi ils existent.** La liste
 * n'affichait qu'un nom, ou qu'un identifiant de trente-six caractères : deux
 * parties à zéro coup étaient indiscernables, et l'utilisateur a conclu qu'un
 * renommage fabriquait un doublon.
 */
import { describe, expect, it } from 'vitest';
import type { MatchListed } from '@card/simulation';
import { aboutToErase, bornOn, howMany, howManyMatches, rowOf, rowSays, shortId, titleOf } from '../matches';

/** Une partie de la base, telle que la liste la reçoit. */
const ONE: MatchListed = {
  id: '01a2457b-a4e2-7665-92be-707e1e01cac2',
  played: 3,
  name: 'test',
  born: '2026-12-05T09:14:20.778Z',
};

describe('the short form of an identifier', () => {
  /**
   * ⚠️ **Douze caractères, et c'est assez** : les 48 premiers bits d'un `uuid`
   * de version 7 sont la milliseconde de naissance, donc deux parties ne
   * peuvent pas partager ce début.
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
   * ⚠️ **L'assertion ne se compare plus à elle-même** *(relecture du
   * 2026-12-05, constat 13)*. Elle valait
   * `bornOn(x) === bornOn(new Date(x).toISOString())` — les deux membres sont
   * le même appel sur la même valeur, donc elle était vraie quoi que `bornOn`
   * fasse. Ce qui tient la règle est la forme, écrite en clair.
   */
  it('is the day and the hour, without the year', () => {
    const says = bornOn('2026-12-05T09:14:20.778Z');

    expect(says).toMatch(/^\d{2}\/12 \d{2}:\d{2}$/);
    // Onze caractères : deux, un trait, deux, une espace, deux, deux points,
    // deux. Une année en ajouterait cinq.
    expect(says).toHaveLength(11);
    expect(says).not.toContain('2026');
  });

  /** **Le 5 s'écrit `05`**, sinon deux lignes ne s'alignent pas. */
  it('pads the day, the month, the hour and the minute', () => {
    const says = bornOn('2026-01-05T04:07:00.000Z');

    expect(says).toMatch(/^05\/01 \d{2}:07$/);
  });

  /** Une date illisible se rend telle quelle — jamais `Invalid Date`. */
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
   * ✅ **L'identifiant est TOUJOURS là** — tranché par l'utilisateur le
   * 2026-12-05. C'est lui qu'on recopie pour taper une commande au terminal.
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

  /** **Deux parties à zéro coup se distinguent**, et c'est tout le sujet. */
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
   * ⚠️ **Elle les NOMME, elle ne les compte pas** : « supprimer 3 parties ? »
   * ne dit pas lesquelles, et une case cochée par erreur ne se verrait jamais.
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
   * ⚠️ **Et son identifiant court sinon, jamais les trente-six caractères**
   * *(relecture du 2026-12-05, constat 11)*. Un `asClock` ne savait lire que
   * l'ancien identifiant d'horloge et rendait un `uuid` tel quel.
   */
  it('is its short identifier when it has no name', () => {
    expect(titleOf({ id: ONE.id, played: 0 })).toBe('01a2457b-a4e2');
  });
});
