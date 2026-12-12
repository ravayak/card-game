/**
 * **The border between the page and what keeps the matches** — story 4.1.1,
 * widened to the database in 4.2.2.
 *
 * It reads the request, it opens the door the choice designates, it calls, it
 * returns. **Nothing else**: everything that thinks is in `lib/simulation.ts`,
 * which is measured — it is the same cut as `scripts/match.ts` and the package.
 *
 * ## ⚠️ It is HERE that the database opens, and never in the page
 *
 * Writing to the database requires the service key, which goes through RLS.
 * Its name does not begin with `NEXT_PUBLIC_`, so Next.js does not embed it in
 * what it sends to the browser — but it still takes nobody asking for it on
 * the other side. The browser only sends two words, `db` and `local`, which
 * are not secrets.
 */
import { simulationOpened } from '@card/simulation';
import { type Simulation, chosenIn, play, simulationNow } from '@/lib/simulation';

/**
 * **The two choices, read back as the command line reads them.**
 *
 * It arrives as one field, and we turn it back into an option to pass it to
 * `storeChosen`: a single reading for the terminal and for the page, so **both
 * refuse exactly the same thing** — an environment we do not know, or no
 * environment at all.
 */
/** The game version, set at build time — it is written on every new match. */
const VERSION = process.env.NEXT_PUBLIC_GAME_VERSION ?? 'unknown';

/** The state of the simulation, without playing anything. */
export async function GET(request: Request): Promise<Response> {
  const asked = new URL(request.url).searchParams;
  try {
    const chosen = chosenIn(asked.get('scope') ?? undefined, []);
    const { store, starts, cards } = await simulationOpened(chosen, process.env, VERSION);
    return Response.json((await simulationNow(store, starts, chosen, cards)) satisfies Simulation);
  } catch (error) {
    return Response.json(refused(error));
  }
}

/** One line, played. */
export async function POST(request: Request): Promise<Response> {
  const asked = (await request.json()) as { words?: readonly string[]; scope?: string };
  try {
    const chosen = chosenIn(asked.scope, asked.words ?? []);
    const { store, starts, held, cards } = await simulationOpened(chosen, process.env, VERSION);
    return Response.json((await play(store, starts, held, chosen, cards)) satisfies Simulation);
  } catch (error) {
    return Response.json(refused(error));
  }
}

/**
 * **What we return when the choice itself is refused** — the database without
 * its environment, or a database we cannot reach.
 *
 * ⚠️ **An answer, not a breakdown.** The page shows the sentence in its window
 * like any other refusal; a 500 code would make it show « quelque chose s'est
 * mal passé » where the command says what is missing.
 */
const refused = (error: unknown): Simulation => ({
  text: (error as Error).message,
  failed: true,
  matches: [],
  shipped: [],
  demos: [],
  positions: [],
  where: '',
});
