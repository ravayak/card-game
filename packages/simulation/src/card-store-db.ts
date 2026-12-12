/**
 * **The cards, read from the database** — story 4.4.
 *
 * The counterpart of the disk store, and the second implementation of
 * `CardStore`: no caller changes, because no caller builds a file path — that
 * is what ADR-20 promised, and this is where we collect on it.
 *
 * ## ⚠️ Asynchronous to load, synchronous to answer
 *
 * The store stays **synchronous** *(decision D8 of 2026-10-27: « le store reste
 * synchrone et charge tout le catalogue au démarrage »)*. A database read is
 * not, so the **factory** is asynchronous: it reads the table once, then gives
 * back an ordinary `CardStore`. It is the same fold as for the matches — what
 * touches the database is awaited before `answer()`, which stays pure.
 *
 * ## ⚠️ It builds nothing itself
 *
 * The catalogue and the three questions are those of `card-store.ts`, shared
 * word for word with the disk. Two implementations each answering in their own
 * way would be two sets of rules, and a test could no longer confront them.
 */
import type { Card } from '@card/engine';
import { type CardStore, type Catalogue, cardStore } from './card-store';
import type { Rows } from './match-store-db';
import type { Scope } from './store-chosen';

/** The cards table. */
export const CARD_TABLE = 'card';

/**
 * **The catalogue of one scope, read in a single query.**
 *
 * ⚠️ **One query, not one per card.** `latest(ids)` follows the cards a card
 * brings with it, so one read per identifier would make one query per link —
 * and the number of links is not known in advance.
 *
 * ⚠️ **The version number comes from the COLUMN**, never from the body. It is
 * the same rule as on disk, where it is the file's name: writing it in the JSON
 * as well would make two places that can contradict each other.
 */
export async function cardsInDatabase(rows: Rows, scope: Scope): Promise<CardStore> {
  const found = await rows.select(CARD_TABLE, { scope });
  const catalogue = new Map<string, Map<number, Card>>();
  for (const row of found) {
    const id = row.id as string;
    const versions = catalogue.get(id) ?? new Map<number, Card>();
    catalogue.set(id, versions);
    versions.set(Number(row.v), row.body as Card);
  }
  return cardStore(catalogue as Catalogue);
}
