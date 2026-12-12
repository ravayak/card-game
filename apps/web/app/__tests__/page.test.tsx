// @vitest-environment happy-dom
/**
 * **The two doors of the home page** — story 4.4, *review pass 6, finding 34*.
 *
 * ⚠️ **This file holds ONE thing, and it is the only one nothing else held**:
 * the link to the cards carries `?scope=local`. It is one of the four
 * consequences of the user's decision of 2026-12-07 — *« Deux liens en haut »*
 * —, and it was written without a witness: coverage does not read `.tsx`
 * files, so that parameter could disappear without a single test turning red.
 *
 * **Why it matters even though `local` is the default**: the home page is the
 * path by which one arrives on `/cards`, and a bare link would send the page
 * back through its default instead of saying what it opens. The default exists
 * for typed addresses and bookmarks, not for the game's own links.
 *
 * ⚠️ **And the address is written out in plain sight here**, never built from
 * `cardsScopes()`: a test that recomposes the address with the very code it
 * judges proves nothing *(project memory, « never test code against
 * itself »)*.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import Home from '../page';

afterEach(cleanup);

describe('the home page', () => {
  it('sends you to the cards of the local environment, parameter and all', () => {
    render(<Home />);

    expect(screen.getByRole('link', { name: 'Voir les cartes' })).toHaveAttribute(
      'href',
      '/cards?scope=local',
    );
  });

  /**
   * **The control case.** The simulation picks its environment in its own
   * drop-down list, so its link carries **none**: without this assertion, the
   * test above would still pass if someone stuck `?scope=` on both links, and
   * we would not know which of the two it read.
   */
  it('leaves the simulation link bare, because that page picks its own', () => {
    render(<Home />);

    expect(screen.getByRole('link', { name: 'Ouvrir la simulation' })).toHaveAttribute(
      'href',
      '/simulation',
    );
  });
});
