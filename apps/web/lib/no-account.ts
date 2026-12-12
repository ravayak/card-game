/**
 * **The pages that ask for no account** — story 4.1.1, widened to the card
 * index in 4.1.5.
 *
 * The Supabase template redirects to the login page **everything** that is
 * neither `/`, nor `/login`, nor `/auth` (`lib/supabase/proxy.ts`, line 51).
 * These are local development tools — they have no user, and there is nothing
 * to protect.
 *
 * ⚠️ **In a module of its own, and without a line that touches the disk.** The
 * proxy runs before every request; importing `lib/simulation.ts` here would
 * drag all of `@card/simulation` — hence `node:fs` and the five card files —
 * into the proxy's bundle.
 *
 * ⚠️ **And the decision is here, not in `proxy.ts`.** The same cut as
 * everywhere else in this repository: the entry point has no logic, and what
 * decides is measured.
 */

/** The simulation page. */
export const SIMULATION = '/simulation';

/** The route it calls. */
export const SIMULATION_ROUTE = '/api/simulation';

/** The card index — story 4.1.5. */
export const CARDS = '/cards';

/** The paths that go through without an account, and nothing else. */
export const OPEN_TO_ALL = Object.freeze([SIMULATION, SIMULATION_ROUTE, CARDS] as const);

/**
 * True for these three paths — **and for nothing else**.
 *
 * ⚠️ **Equalities, never a `startsWith`.** The first version wrote
 * `pathname.startsWith('/api/simulation')`, and therefore let through
 * **without a session** every path beginning with those words:
 * `/api/simulations` and `/api/simulation-admin` answered 404 instead of being
 * sent back to the login — measured against a production server at the review
 * of 4.1.1. No hole that day, since those routes did not exist; but the first
 * `/api/simulation-…` route written in Epic 5 would have gone through in
 * silence.
 */
export const needsNoAccount = (pathname: string): boolean =>
  (OPEN_TO_ALL as readonly string[]).includes(pathname);
