/**
 * **What goes through the proxy without an account** — story 4.1.1, widened to
 * the card index in 4.1.5.
 *
 * A list too wide would open pages that must stay behind the login; too
 * narrow, and the simulation redirects to `/auth/login`. Both are checked
 * here, path by path.
 */
import { describe, expect, it } from 'vitest';
import { CARDS, OPEN_TO_ALL, SIMULATION, SIMULATION_ROUTE, needsNoAccount } from '../no-account';

describe('the paths that need no account', () => {
  it('are the simulation, its route and the index of the cards, and nothing more', () => {
    expect(needsNoAccount(SIMULATION)).toBe(true);
    expect(needsNoAccount(SIMULATION_ROUTE)).toBe(true);
    // ⚠️ **Without this one, the cards page redirects to `/auth/login`**: the
    // Supabase template's proxy redirects everything not exempted (4.1.5).
    expect(needsNoAccount(CARDS)).toBe(true);
    expect(OPEN_TO_ALL).toHaveLength(3);
  });

  it('do not include the pages that stay behind the login', () => {
    for (const path of ['/', '/protected', '/auth/login', '/api/other']) {
      expect(needsNoAccount(path), path).toBe(false);
    }
  });

  /**
   * **What merely BEGINS with these words does not go through** — review
   * 4.1.1, finding 4.
   *
   * The first version wrote `startsWith('/api/simulation')`, and these four
   * paths went through without a session. None of them exists today; the first
   * `/api/simulation-…` route of Epic 5 would have gone through in silence.
   */
  it('do not include a path that merely begins with the same words', () => {
    for (const path of [
      '/api/simulations',
      '/api/simulation-admin',
      '/api/simulation/x',
      '/simulations',
      '/simulation/x',
      '/cards/archer',
      '/cardsx',
    ]) {
      expect(needsNoAccount(path), path).toBe(false);
    }
  });
});
