/**
 * **Les cartes lues dans la base, sans base** — story 4.4.
 *
 * Le pendant de `match-store-db.test.ts` : on donne les quatre verbes de
 * `Rows`, et on lit ce qu'on leur a passé. C'est ce qui rend la **traduction**
 * — quelle table, quel filtre, et comment les lignes deviennent un catalogue —
 * mesurable sans Docker.
 *
 * ⚠️ **Ce que ça attrape et que le bout en bout n'attrape pas** : le bout en
 * bout (`replays.test.ts`, qui rejoue le §11 avec les cartes de la table)
 * passerait encore si la fabrique demandait **toutes** les lignes et triait en
 * mémoire, ou si elle lisait la version dans le corps au lieu de la colonne.
 * Ici on le voit.
 */
import { describe, expect, it } from 'vitest';
import { CARD_TABLE, cardsInDatabase } from './card-store-db';
import type { Rows } from './match-store-db';
import { LOCAL, PROD } from './store-chosen';

/** Les lignes qu'on aurait en base, et ce qu'on a demandé pour les avoir. */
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

    // **Une requête, pas une par carte** : `latest` suit ce qu'une carte en
    // amène, et le nombre de maillons n'est pas connu d'avance.
    expect(base.asked).toEqual([{ table: CARD_TABLE, where: { scope: LOCAL } }]);
  });

  it('shows nothing of another environment', async () => {
    const base = aBaseOf([A_CARD('archer', 1), A_CARD('bolt', 1, PROD)]);

    const store = await cardsInDatabase(base.rows, LOCAL);

    expect(store.everything().map((card) => card.id)).toEqual(['archer']);
  });

  /** La version courante est la plus grande, comme sur le disque. */
  it('keeps every version, and `latest` gives the greatest', async () => {
    const base = aBaseOf([A_CARD('archer', 1), A_CARD('archer', 3), A_CARD('archer', 2)]);

    const store = await cardsInDatabase(base.rows, LOCAL);

    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 3 }]);
    expect(store.read([{ id: 'archer', v: 1 }])[0]?.cost).toEqual({ generic: 1 });
    expect(store.read([{ id: 'archer', v: 3 }])[0]?.cost).toEqual({ generic: 3 });
  });

  /**
   * ⚠️ **La version vient de la COLONNE, jamais du corps.** Même règle que sur
   * le disque, où elle est le nom du fichier : deux endroits pourraient se
   * contredire. Ici le corps n'en porte aucune, et le store répond quand même.
   */
  it('reads the version from the column, not from the body', async () => {
    // ⚠️ **Le corps en porte une AUTRE**, et c'est tout l'intérêt : avec un
    // corps muet, une fabrique qui lirait `body.v` et retomberait sur la
    // colonne passerait ce test sans rien prouver. Mesuré : elle survivait.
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
   * **Un store ouvert ne relit plus la table** — story 4.4, relecture passe 8,
   * constat 37.
   *
   * C'est la décision D8 : la fabrique lit la table **une fois**, et ce
   * qu'elle rend ne la relit jamais. Jusqu'à cette passe, six documents
   * écrivaient ça *« un serveur déjà démarré ne voit pas une carte neuve »* —
   * et c'était **faux** : les deux pages sont `force-dynamic` et rouvrent un
   * store à chaque requête, donc un serveur en marche voit la carte tout de
   * suite. L'affirmation vraie porte sur le **store**, et la voici tenue par
   * un test plutôt que par une mesure faite une fois.
   *
   * ⚠️ **Le cas témoin est la seconde ouverture.** Sans lui, une fabrique qui
   * ne rendrait jamais rien passerait ce test.
   */
  it('is a snapshot: a card written after it opened stays invisible to it', async () => {
    const lines: Record<string, unknown>[] = [A_CARD('archer', 1)];
    const base = aBaseOf(lines);
    const opened = await cardsInDatabase(base.rows, LOCAL);

    lines.push(A_CARD('bolt', 1));

    expect(opened.everything().map((card) => card.id)).toEqual(['archer']);
    expect(() => opened.read([{ id: 'bolt', v: 1 }])).toThrow('bolt v1 is gone');
    // le cas témoin : une ouverture de plus la voit, sans rien redémarrer
    expect((await cardsInDatabase(base.rows, LOCAL)).everything().map((card) => card.id)).toEqual([
      'archer',
      'bolt',
    ]);
  });
});
