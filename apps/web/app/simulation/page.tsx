import {
  DELETE_POSITION,
  ENGINE_WORDS,
  MATCH_VERBS,
  REPLAY_VERBS,
  SCOPES,
  START_GAME_FROM,
  LOCAL,
  simulationOpened,
} from '@card/simulation';
import { SimulationScreen } from '@/components/simulation/screen';
import { shownCards } from '@/lib/cards';
import { openedOr } from '@/lib/simulation';

/**
 * **The simulation on a page** — story 4.1.1, redone in 4.1.3.
 *
 * Everything `npm run match` and `npm run replay` do, in the browser, with the
 * same board in text and the same verbs. It reads **the same database** as the
 * command line: a match started in the terminal opens here, and a match
 * started here carries on in the terminal.
 *
 * ⚠️ **It only works locally**, and that is deliberate: the database it knows
 * how to reach is the one on the machine.
 *
 * ⚠️ **Never prerendered**: its contents are the state of the database at the
 * moment it is opened.
 *
 * ⚠️ **The catalogue is read here too** (4.1.5), and for the same reason: the
 * pills of the hand open the card, so the browser needs the cards, and it does
 * not read the disk. A card changes at deployment, not during a match — so
 * that read does not start again on every line.
 *
 * ⚠️ **It is here that the cheat sheet is read** (4.1.3), and not in the
 * component: the index of `@card/simulation` re-exports `on-disk.ts`, which
 * imports `node:fs`. This page runs on the server, so it can read it and pass
 * it as a prop. And since it is a constant, it does not start again on every
 * typed line.
 *
 * ⚠️ **And it carries no logic** *(4.3, review finding 15)*: the fallback that
 * keeps the page standing when the database is off is `openedOr`, in
 * `apps/web/lib/simulation.ts`, which is measured and proven by a test.
 */
export const dynamic = 'force-dynamic';

/** The version of the game, set at build time — it is written on every new match. */
const VERSION = process.env.NEXT_PUBLIC_GAME_VERSION ?? 'unknown';

/**
 * **The page opens on `local`** (4.3), the environment where we try things —
 * never on the one holding the real matches. It is changed on screen, and
 * every request goes out again with the one chosen.
 */
const AT_FIRST = { scope: LOCAL, words: [] } as const;

export default async function Simulation() {
  // ⚠️ **The cards come from the database** *(4.4)*, and the page opens them
  // once for both uses: the cheat sheet of the cards in hand, and what the
  // simulation plays. Read with the service key, like everything this page
  // reads — it goes through without an account.
  // ⚠️ **ONE opening, not two** *(review pass 1, finding 12)*: it called
  // `cardsOpened` on top, so the table was read twice per render, by two
  // different Supabase clients.
  const { opening, cards } = await openedOr(() => simulationOpened(AT_FIRST, process.env, VERSION), AT_FIRST);
  return (
    <SimulationScreen
      opening={opening}
      scopes={SCOPES}
      memo={{ match: MATCH_VERBS, replay: REPLAY_VERBS }}
      words={ENGINE_WORDS}
      cards={shownCards(cards)}
      startFrom={START_GAME_FROM}
      deletePosition={DELETE_POSITION}
    />
  );
}
