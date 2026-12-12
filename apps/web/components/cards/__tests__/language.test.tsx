// @vitest-environment happy-dom
/**
 * **The language selector, on screen** — story 4.1.6.1.
 *
 * > *« ben non les 2 le but étant de pouvoir basculer dans différentes langues
 * > … il faut que ce soit modulable, on rajoutera d'autres langues par la
 * > suite »* — the user, on 2026-11-12.
 *
 * ## ⚠️ Pourquoi ce fichier existe
 *
 * *(Review of 2026-11-12, finding 1 — blocker.)*
 *
 * The request above was held by **no** test. The one that claimed to hold it
 * lived in `lib/`, compared `languagesOffered()` to `LANGUAGES` — two
 * expressions of the **same** list —, and above all **never looked at the
 * screen**: a `fr / en` list copied by hand into the selector went through
 * without a single red. Measured by the review.
 *
 * So the guard is here, and it **draws** the selector.
 *
 * ## What it can prove, and what it cannot
 *
 * It proves that the screen shows **exactly** the languages of the game: by
 * the count, by the codes, and in order. The day a third language enters
 * `LANGUAGES`, a selector carrying its list by hand **goes red here**.
 *
 * ⚠️ **It cannot see a copied list that happens to be right today** — no test
 * can, and I do not claim otherwise: one cannot add a language to the game
 * from a test without building a fake game. It is the same guarantee as a
 * completeness test, no more.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FRENCH, LANGUAGES } from '@card/card-text';
import { LANGUAGE_KEPT } from '@/lib/language';
import { LanguagePicker, useLanguage } from '../language';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

/** The buttons of the selector, and the code each carries in the DOM. */
const buttons = (): readonly HTMLElement[] =>
  Array.from(screen.getByLabelText('the language cards are read in').querySelectorAll('button'));

describe('the language selector on the screen', () => {
  it('draws one button per language the game declares, and NOTHING else', () => {
    render(<LanguagePicker language={FRENCH} choose={() => {}} />);

    // ⚠️ The codes are read **on the screen**, never asked again of the
    // function under judgement: that is the whole difference with the previous
    // test.
    expect(buttons().map((one) => one.getAttribute('data-language'))).toEqual(
      LANGUAGES.map((language) => language.code),
    );
    expect(buttons()).toHaveLength(LANGUAGES.length);
  });

  it('writes each language’s own name on its button', () => {
    render(<LanguagePicker language={FRENCH} choose={() => {}} />);

    // Written by hand: the platform returns them, and we check that we really
    // return its own. A third language makes this line fail, and that is the
    // point — somebody must come and look.
    expect(buttons().map((one) => one.textContent)).toEqual(['English', 'Français']);
  });

  it('marks the language in use as pressed, and the others not', () => {
    render(<LanguagePicker language={FRENCH} choose={() => {}} />);

    expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('hands the chosen code back, and not the name written on the button', async () => {
    const user = userEvent.setup();
    const chosen: string[] = [];
    render(<LanguagePicker language={FRENCH} choose={(code) => chosen.push(code)} />);

    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(chosen).toEqual(['en']);
  });
});

/**
 * **The choice survives a reload, and it is the same on both screens** —
 * story, line 69. *(Review of 2026-11-12, finding 7.)*
 *
 * `lib/__tests__/language.test.ts` holds the browser itself; here we hold
 * **the wiring**: that the hook writes it when one clicks, and reads it back
 * on mount. A remounted screen is, for React, exactly a reload.
 */
describe('the choice, from one screen to the other', () => {
  /** A tiny screen that does nothing but what the two real ones do. */
  function Screen() {
    const [language, choose] = useLanguage();
    return (
      <>
        <span data-slot="read-in">{language.code}</span>
        <LanguagePicker language={language} choose={choose} />
      </>
    );
  }

  const readIn = (): string | null | undefined => document.querySelector('[data-slot="read-in"]')?.textContent;

  it('starts in French, writes the pick in the browser, and reads it back once remounted', async () => {
    const user = userEvent.setup();
    render(<Screen />);

    expect(readIn()).toBe('fr');

    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(readIn()).toBe('en');
    expect(window.localStorage.getItem(LANGUAGE_KEPT)).toBe('en');

    // Remounted: that is what a reload does, and what the other screen does
    // when one arrives on it.
    cleanup();
    render(<Screen />);

    expect(readIn()).toBe('en');
  });

  it('starts in French again when the browser kept nothing', () => {
    render(<Screen />);

    expect(readIn()).toBe('fr');
  });
});
