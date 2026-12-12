/**
 * **The cards read from the database, without a database** — story 4.4.
 *
 * The counterpart of `match-store-db.test.ts`: we hand over the four verbs of
 * `Rows`, and we read what was passed to them. That is what makes the
 * **translation** — which table, which filter, and how the rows become a
 * catalogue — measurable without Docker.
 *
 * ⚠️ **What this catches and that end to end does not**: end to end
 * (`replays.test.ts`, which replays §11 with the cards from the table) would
 * still pass if the factory asked for **all** the rows and sorted in memory, or
 * if it read the version from the body instead of from the column. Here we see
 * it.
 */
import { describe, expect, it } from 'vitest';
import { CARD_TABLE, cardsInDatabase } from './card-store-db';
import type { Rows } from './match-store-db';
import { LOCAL, PROD } from './store-chosen';

/** The rows we would have in the database, and what was asked to get them. */
const aBaseOf = (lines: readonly Record<string, unknown>[]) => {
  const asked: { table: string; where: Record<string, unknown> }[] = [];
  const rows = {
    async insert() {
      throw new Error('a card is never written by the application');
    },
    async update() {
      throw new Error('a card is never written by the application');
    },
    async remove() {
      throw new Error('a card is never written by the application');
    },
    async select(table: string, where: Record<string, unknown>) {
      asked.push({ table, where });
      return lines.filter((row) => Object.entries(where).every(([column, value]) => row[column] === value));
    },
  } as unknown as Rows;
  return { rows, asked };
};

const A_CARD = (id: string, v: number, scope: string = LOCAL) => ({
  scope,
  id,
  v,
  body: { id, cost: { generic: v } },
});

describe('the cards a database holds', () => {
  it('asks the card table for this environment, and only this one', async () => {
    const base = aBaseOf([A_CARD('archer', 1), A_CARD('archer', 1, PROD)]);

    await cardsInDatabase(base.rows, LOCAL);

    // **One query, not one per card**: `latest` follows what a card brings
    // with it, and the number of links is not known in advance.
    expect(base.asked).toEqual([{ table: CARD_TABLE, where: { scope: LOCAL } }]);
  });

  it('shows nothing of another environment', async () => {
    const base = aBaseOf([A_CARD('archer', 1), A_CARD('bolt', 1, PROD)]);

    const store = await cardsInDatabase(base.rows, LOCAL);

    expect(store.everything().map((card) => card.id)).toEqual(['archer']);
  });

  /** The current version is the greatest one, as on disk. */
  it('keeps every version, and `latest` gives the greatest', async () => {
    const base = aBaseOf([A_CARD('archer', 1), A_CARD('archer', 3), A_CARD('archer', 2)]);

    const store = await cardsInDatabase(base.rows, LOCAL);

    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 3 }]);
    expect(store.read([{ id: 'archer', v: 1 }])[0]?.cost).toEqual({ generic: 1 });
    expect(store.read([{ id: 'archer', v: 3 }])[0]?.cost).toEqual({ generic: 3 });
  });

  /**
   * ⚠️ **The version comes from the COLUMN, never from the body.** Same rule
   * as on disk, where it is the file's name: two places could contradict each
   * other. Here the body carries none, and the store answers all the same.
   */
  it('reads the version from the column, not from the body', async () => {
    // ⚠️ **The body carries ANOTHER one**, and that is the whole point: with a
    // silent body, a factory that read `body.v` and fell back on the column
    // would pass this test without proving anything. Measured: it survived.
    const base = aBaseOf([{ scope: LOCAL, id: 'bolt', v: 7, body: { id: 'bolt', v: 99 } }]);

    const store = await cardsInDatabase(base.rows, LOCAL);

    expect(store.latest(['bolt'])).toEqual([{ id: 'bolt', v: 7 }]);
    expect(() => store.read([{ id: 'bolt', v: 99 }])).toThrow('bolt v99 is gone');
  });

  it('says which version is gone rather than answering nothing', async () => {
    const store = await cardsInDatabase(aBaseOf([A_CARD('archer', 1)]).rows, LOCAL);

    expect(() => store.read([{ id: 'archer', v: 2 }])).toThrow('archer v2 is gone: a version is never deleted');
  });

  it('holds no card at all when the table is empty, without breaking', async () => {
    const store = await cardsInDatabase(aBaseOf([]).rows, LOCAL);

    expect(store.everything()).toEqual([]);
  });

  /**
   * **An opened store no longer rereads the table** — story 4.4, review pass
   * 8, finding 37.
   *
   * This is decision D8: the factory reads the table **once**, and what it
   * gives back never rereads it. Until that pass, six documents wrote it as
   * *« un serveur déjà démarré ne voit pas une carte neuve »* — and that was
   * **false**: both pages are `force-dynamic` and reopen a store on every
   * request, so a running server sees the card straight away. The true claim is
   * about the **store**, and here it is held by a test rather than by a
   * measurement taken once.
   *
   * ⚠️ **The control case is the second opening.** Without it, a factory that
   * never gave anything back would pass this test.
   */
  it('is a snapshot: a card written after it opened stays invisible to it', async () => {
    const lines: Record<string, unknown>[] = [A_CARD('archer', 1)];
    const base = aBaseOf(lines);
    const opened = await cardsInDatabase(base.rows, LOCAL);

    lines.push(A_CARD('bolt', 1));

    expect(opened.everything().map((card) => card.id)).toEqual(['archer']);
    expect(() => opened.read([{ id: 'bolt', v: 1 }])).toThrow('bolt v1 is gone');
    // the control case: one more opening sees it, without restarting anything
    expect((await cardsInDatabase(base.rows, LOCAL)).everything().map((card) => card.id)).toEqual([
      'archer',
      'bolt',
    ]);
  });
});
