// @vitest-environment happy-dom
/**
 * **Which language the screens read the cards in** — story 4.1.6.1.
 *
 * ⚠️ **`happy-dom` for `window.localStorage`**: the choice surviving a reload
 * is a decision, it lives here, and it is played for real *(review of
 * 2026-11-12, finding 7)*.
 *
 * ⚠️ **This file says nothing about the screen.** That the selector really
 * shows those languages is held by
 * `components/cards/__tests__/language.test.tsx`, which draws the buttons. A
 * test from here could not see it — and that is exactly the fault the review
 * found *(finding 1)*.
 */
import { ENGLISH, FRENCH, LANGUAGES } from '@card/card-text';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';

import {
  LANGUAGE_KEPT,
  STARTS_IN,
  keepLanguage,
  languageFromBrowser,
  languageKept,
  languagesOffered,
  nameOf,
} from '@/lib/language';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

/**
 * **A spy on the browser's storage, undone whatever happens.**
 *
 * ⚠️ **`vi.restoreAllMocks()` does NOT undo it** — measured on 2026-12-09, on
 * `vitest` 4.1.11: a spy placed on `window.localStorage` survives the
 * `afterEach` above, and only that spy's own `mockRestore()` removes it. That
 * is what made **two** tests of this file fall over in shuffled order: the two
 * that **write** to the browser failed if either of the two tests that make it
 * **refuse** had been played before them.
 *
 * `onTestFinished` rather than a `mockRestore()` at the end of the test: a
 * failing assertion interrupts the test, and the cleanup written on the last
 * line never happens.
 */
const refusing = (what: 'getItem' | 'setItem'): void => {
  const spy = vi.spyOn(window.localStorage, what).mockImplementation(() => {
    throw new Error('denied');
  });
  onTestFinished(() => spy.mockRestore());
};

describe('what the selector offers', () => {
  /**
   * ⚠️ **Values written by hand, and that is deliberate.** The previous version
   * compared `languagesOffered()` to `LANGUAGES` — but `languagesOffered`
   * **is** `LANGUAGES.map(…)`: both sides came out of the same list, so the
   * assertion was true by construction. That is « tester le code contre
   * lui-même », and the review of 2026-11-12 pointed it out *(finding 1)*.
   *
   * This test is, on the contrary, **a completeness test**: the day a third
   * language enters the game, it fails, and somebody has to come and write its
   * name here. It is the same shape as the completeness test of the
   * dictionaries.
   */
  it('names each language in that language, and a language added to the game breaks this line', () => {
    expect(languagesOffered()).toEqual([
      { code: 'en', says: 'English' },
      { code: 'fr', says: 'Français' },
    ]);
    // And the count, said separately: one language too many or too few shows
    // here even if somebody repairs the list above without thinking.
    expect(LANGUAGES).toHaveLength(2);
  });

  it('capitalises a name only where the language capitalises', () => {
    // French gives « français », and a button wants « Français ». It is the
    // same rule as the sentences of the cards, and it belongs to the
    // language.
    expect(nameOf(FRENCH)).toBe('Français');
    expect(nameOf({ ...FRENCH, capitalizes: false })).toBe('français');
  });

  it('falls back on the code for a language the platform cannot name', () => {
    // `zz` is nobody's language: the platform returns nothing, and we show
    // the code as it is — wrong, but visible. The capital applies as to any
    // other name, because it is one, for want of better.
    expect(nameOf({ ...FRENCH, code: 'zz', capitalizes: false })).toBe('zz');
    expect(nameOf({ ...ENGLISH, code: 'zz' })).toBe('Zz');
  });
});

describe('what the browser kept', () => {
  it('is the language it names', () => {
    expect(languageKept('en')).toBe(ENGLISH);
    expect(languageKept('fr')).toBe(FRENCH);
  });

  it('is French when the browser kept nothing — the first visit', () => {
    expect(languageKept(null)).toBe(FRENCH);
    expect(STARTS_IN).toBe('fr');
  });

  it('is French again when it kept a language the game no longer has', () => {
    // A language removed from the game leaves a stale code in the browser. We
    // return the starting language rather than a screen without words.
    expect(languageKept('de')).toBe(FRENCH);
  });

  it('is kept under one key, read by both screens', () => {
    expect(LANGUAGE_KEPT).toBe('card-game.language');
  });
});

/**
 * **A single choice, which survives a reload** — the story said so, and
 * nothing held it *(review of 2026-11-12, finding 7)*.
 */
describe('the choice surviving a reload', () => {
  it('reads back the language that was kept, as the other screen would', () => {
    expect(languageFromBrowser()).toBeNull();

    keepLanguage('en');

    // Read back from the browser — that is what the other screen does on mount.
    expect(languageFromBrowser()).toBe('en');
    expect(languageKept(languageFromBrowser())).toBe(ENGLISH);
  });

  it('writes under the shared key, and not somewhere of its own', () => {
    keepLanguage('en');

    // Read **without** going through our reader: it is the key that is
    // shared, and a reader that got the key wrong would pass the test above.
    expect(window.localStorage.getItem(LANGUAGE_KEPT)).toBe('en');
  });

  /**
   * ⚠️ **A browser may refuse its own storage** — private window, cookies
   * blocked: the access **throws**. Until now, the two `catch` blocks were two
   * branches nothing ever ran.
   */
  it('stays on the starting language when the browser refuses to be read', () => {
    refusing('getItem');

    expect(languageFromBrowser()).toBeNull();
    expect(languageKept(languageFromBrowser())).toBe(FRENCH);
  });

  it('does not fall over when the browser refuses to be written', () => {
    refusing('setItem');

    // The choice does not hold for the next visit, and that is all we lose: a
    // tool does not fall over for a button.
    expect(() => keepLanguage('en')).not.toThrow();
  });
});
