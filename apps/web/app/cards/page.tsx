import { HERO_CLASSES } from '@card/engine';
import { cardsOpened } from '@card/simulation';
import { CardsIndex } from '@/components/cards';
import { cardsByClass, shownCards } from '@/lib/cards';
import { cardsScope, cardsScopes } from '@/lib/simulation';

/**
 * **The card index** — story 4.1.5.
 *
 * The 39 cards of the repository, sorted by class, each one in a disclosure
 * that shows its file. This is the page the user asked for on 2026-10-28,
 * alongside `/simulation`: *« un index de toutes les cartes qui s'affichent
 * dans une autre page »*.
 *
 * ⚠️ **A server component**: it reads the catalogue through `CardStore` and
 * passes it as a prop. The browser reads no card itself, and only receives
 * cards already loaded.
 *
 * ⚠️ **And since 4.4, the catalogue comes from THE DATABASE**, no longer from
 * the folder. The page reads with the service key, like `/simulation`: that is
 * what lets it stay open without an account, where a Legend State collection
 * would expect a session.
 *
 * ⚠️ **The list of classes comes from the engine**, never retyped: six
 * classes, all named even without a card.
 *
 * ⚠️ **And it is `force-dynamic` since 4.4** — review pass 1, finding 3. It
 * was not: a card enters through a deployment, so the page was prerendering
 * itself. But since the catalogue comes from **the database**, prerendering
 * means **reading the database at build time** — measured: `npm run build`
 * returns 1 when nothing is listening, with a prerender error. A build must
 * not depend on a reachable database.
 */
export const dynamic = 'force-dynamic';
export default async function Cards({ searchParams }: { readonly searchParams: Promise<{ scope?: string }> }) {
  // ⚠️ **`?scope=` opens the other environment** — review pass 1, finding 4:
  // `local` was written in hard, so the 42 `prod` rows the seed puts down were
  // read by nobody.
  //
  // ⚠️ **And `local` remains the default** — review pass 2, blocker 14:
  // without it the page returned **500** on a bare `/cards`, and an address
  // without a parameter must open something. *(The home page carried that bare
  // link; it carries `?scope=local` since 2026-12-07, but a bookmark does
  // not.)*
  //
  // ⚠️ **What decides is in `lib/simulation.ts`**, not in `lib/cards.ts` —
  // both are measured, but `lib/cards.ts` is read by a **client** component,
  // and importing `@card/simulation` there brought the server down on the
  // first render. The reason is written above `cardsScope`.
  const asked = cardsScope((await searchParams).scope);
  if ('wrong' in asked) return <p className="p-6 font-mono text-sm text-destructive">{asked.wrong}</p>;
  const cards = await cardsOpened({ scope: asked.scope, words: [] }, process.env);
  return (
    <CardsIndex sections={cardsByClass(shownCards(cards), HERO_CLASSES)} scopes={cardsScopes(asked.scope)} />
  );
}
