/**
 * **Where the cards come from, and at which version** — story 4.1.4.
 *
 * Every test here works in a temporary folder, through `CARD_SIMULATION`:
 * nothing is written into `packages/cards/`, which is committed.
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type Card } from '@card/engine';
import { CARDS, HOME_VARIABLE } from './home';
import { type CardRef, cardStore, cardsOnDisk, catalogueOf, everyVersionOnDisk } from './card-store';

const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'card-store-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** A card written into the diverted folder, at this version. */
const write = (id: string, v: number, card: Card): void => {
  mkdirSync(join(home, CARDS, id), { recursive: true });
  writeFileSync(join(home, CARDS, id, `${v}.json`), `${JSON.stringify(card, null, 2)}\n`);
};

const ARCHER: Card = { id: 'archer', cost: { generic: 3 }, unit: { speed: 1 } };
const BOLT: Card = { id: 'bolt', heroClass: 'mage', cost: { blue: 3 }, unit: { speed: 1 } };

describe('the version of a card', () => {
  it('is the greatest number of its folder, and that is what a new match takes', () => {
    const store = cardStore(
      new Map([['archer', new Map([[1, ARCHER], [3, { ...ARCHER, cost: { generic: 5 } }], [2, ARCHER]])]]),
    );

    // ⚠️ **By value, not by length**: giving back the FIRST version instead of
    // the last one would pass a test that only counts the references.
    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 3 }]);
    expect(store.everything()).toEqual([{ ...ARCHER, cost: { generic: 5 } }]);
  });

  it('is read back exactly, so an old match plays the card it played', () => {
    const corrected = { ...ARCHER, cost: { generic: 5 } };
    const store = cardStore(new Map([['archer', new Map([[1, ARCHER], [2, corrected]])]]));

    expect(store.read([{ id: 'archer', v: 1 }])).toEqual([ARCHER]);
    expect(store.read([{ id: 'archer', v: 2 }])).toEqual([corrected]);
  });

  /** **The only way to break a replay** — and it says so, it does not crash. */
  it('says so when a version has been deleted, instead of failing silently', () => {
    const store = cardStore(catalogueOf([ARCHER]));

    expect(() => store.read([{ id: 'archer', v: 2 }])).toThrow('archer v2 is gone: a version is never deleted');
  });

  /**
   * ⚠️ **And it no longer says where to look** *(4.4)*. It used to send people
   * searching through `packages/cards/`; since the catalogue comes from the
   * database, that is the wrong place — and the store does not know where it
   * comes from, which is the whole point of ADR-20.
   */
  it('refuses a card nobody wrote, without sending anyone to a folder', () => {
    const store = cardStore(catalogueOf([ARCHER]));

    expect(() => store.latest(['wyvern'])).toThrow('no card is called wyvern');
    expect(() => store.latest(['wyvern'])).not.toThrow(/cards\//);
  });
});

describe('what a card brings with it', () => {
  const wolf: Card = { id: 'wolf', cost: { generic: 2 }, unit: { speed: 2 } };
  const cub: Card = { id: 'cub', cost: { generic: 1 }, unit: { speed: 2 } };
  const caller: Card = { id: 'caller', cost: { generic: 3 }, brings: ['wolf'], unit: { speed: 1 } };
  const pack: Card = { id: 'wolf-pack', cost: { generic: 4 }, brings: ['cub'], unit: { speed: 1 } };

  it('comes along in cascade, and not only the first step', () => {
    const store = cardStore(catalogueOf([caller, { ...wolf, brings: ['wolf-pack'] }, pack, cub]));

    // caller → wolf → wolf-pack → cub: all four, not just the first two.
    expect(store.latest(['caller']).map((ref) => ref.id)).toEqual(['caller', 'wolf', 'wolf-pack', 'cub']);
  });

  it('ends even when two cards bring each other back', () => {
    const a: Card = { id: 'a-card', cost: { generic: 1 }, brings: ['b-card'], unit: {} };
    const b: Card = { id: 'b-card', cost: { generic: 1 }, brings: ['a-card'], unit: {} };
    const store = cardStore(catalogueOf([a, b]));

    expect(store.latest(['a-card']).map((ref) => ref.id)).toEqual(['a-card', 'b-card']);
  });

  /**
   * ⚠️ **The test that holds the replay's condition.** The filter is resolved
   * **once**, when the deck is given. Resolving it at draw time would make
   * yesterday's match depend on today's catalogue — silently.
   */
  it('resolves a shape ONCE, so a catalogue that grows later changes nothing', () => {
    const chaos: Card = { id: 'chaos', cost: { blue: 1 }, brings: { cost: { max: 3 }, heroClass: 'mage' }, unit: {} };
    const before = cardStore(catalogueOf([chaos, BOLT, ARCHER]));

    const taken = before.latest(['chaos']);
    expect(taken.map((ref) => ref.id)).toEqual(['chaos', 'bolt']);

    // A new card falls into the filter: what the match froze does not move,
    // because it kept the list and not the shape.
    const after = cardStore(catalogueOf([chaos, BOLT, ARCHER, { id: 'frost', heroClass: 'mage', cost: { blue: 2 }, unit: {} }]));
    expect(after.latest(['chaos']).map((ref) => ref.id)).toEqual(['chaos', 'bolt', 'frost']);
    // ⚠️ **The frozen list, reread by the GROWN store**: it gives back two
    // cards, and `frost` is not one of them. Rereading `taken` itself would
    // prove nothing — an array that was given back does not change on its own
    // *(finding 7, review of 4.1.4)*.
    expect(after.read(taken).map((card) => card.id)).toEqual(['chaos', 'bolt']);
  });

  it('draws from a shape with no bound at all, which is every other card', () => {
    const anything: Card = { id: 'anything', cost: { generic: 1 }, brings: {}, unit: {} };
    const store = cardStore(catalogueOf([anything, ARCHER, BOLT]));

    expect(store.latest(['anything']).map((ref) => ref.id)).toEqual(['anything', 'archer', 'bolt']);
  });

  it('keeps the lower bound of a shape', () => {
    const dear: Card = { id: 'dear', cost: { generic: 1 }, brings: { cost: { min: 3 } }, unit: {} };
    const store = cardStore(catalogueOf([dear, ARCHER, cub]));

    expect(store.latest(['dear']).map((ref) => ref.id)).toEqual(['dear', 'archer']);
  });
});

describe('the catalogue on the disk', () => {
  it('is read from one folder per card and one file per version', () => {
    write('archer', 1, ARCHER);
    write('archer', 2, { ...ARCHER, cost: { generic: 5 } });

    const store = cardsOnDisk();

    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 2 }]);
    expect(store.read([{ id: 'archer', v: 1 }])[0]?.cost).toEqual({ generic: 3 });
  });

  /**
   * ⚠️ **The diversion is VERSION BY VERSION, not card by card.** That is what
   * makes it possible to write a new version of a repository card in a sandbox
   * — the story's recipe — without copying v1 over.
   */
  it('adds a version of a committed card without hiding the committed one', () => {
    write('archer', 2, { ...ARCHER, cost: { generic: 9 } });

    const store = cardsOnDisk();

    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 2 }]);
    expect(store.read([{ id: 'archer', v: 2 }])[0]?.cost).toEqual({ generic: 9 });
    // The repository's one is still there, and it is the one an old match
    // replays.
    expect(store.read([{ id: 'archer', v: 1 }])[0]?.cost).toEqual({ generic: 3 });
  });

  /**
   * **EVERY version, for the seed** — story 4.4.
   *
   * ⚠️ **And that is what sets it apart from `everything()`**, which gives only
   * the current one. A seed that laid down only the current one would write the
   * body of v2 **under `v = 1`**, and a replayed match pinned on v1 would read
   * another card, silently. The test says it both ways.
   */
  it('gives every version of every card, where `everything` gives only the current one', () => {
    write('archer', 1, ARCHER);
    write('archer', 2, { ...ARCHER, cost: { generic: 5 } });
    write('bolt', 1, { ...ARCHER, id: 'bolt' });

    // The diverted folder comes first, but the repository is read too: so we
    // only look at the two cards this test wrote.
    const all = everyVersionOnDisk().filter((one) => one.id === 'archer' || one.id === 'bolt');

    expect(all.map((one) => `${one.id}/${one.v}`)).toEqual(['archer/1', 'archer/2', 'bolt/1']);
    expect(all.find((one) => one.id === 'archer' && one.v === 1)?.card.cost).toEqual({ generic: 3 });
    expect(all.find((one) => one.id === 'archer' && one.v === 2)?.card.cost).toEqual({ generic: 5 });
    // The control case: `everything()` gives back only one per card, the last
    // one.
    expect(cardsOnDisk().everything().filter((card) => card.id === 'archer')).toHaveLength(1);
  });

  /** The diversion comes before the repository, version by version, here too. */
  it('keeps the diverted version of a card the repository also ships', () => {
    write('archer', 1, { ...ARCHER, cost: { generic: 9 } });

    const mine = everyVersionOnDisk().filter((one) => one.id === 'archer' && one.v === 1);

    expect(mine).toHaveLength(1);
    expect(mine[0]?.card.cost).toEqual({ generic: 9 });
  });

  it('reads the repository when nothing is diverted', () => {
    delete process.env[HOME_VARIABLE];

    const held = cardsOnDisk().everything();

    expect(held.map((card) => card.id)).toContain('archer');
    expect(held.map((card) => card.id)).toContain('bolt');
  });

  it('refuses a file whose name is not a version', () => {
    mkdirSync(join(home, CARDS, 'archer'), { recursive: true });
    writeFileSync(join(home, CARDS, 'archer', 'latest.json'), '{}\n');

    expect(() => cardsOnDisk()).toThrow('archer/latest.json is not a version: a version is a whole number');
  });

  it('refuses a card whose folder holds no version at all', () => {
    mkdirSync(join(home, CARDS, 'ghost'), { recursive: true });

    expect(() => cardsOnDisk()).toThrow('ghost has no version: a card is a folder of numbered files');
  });
});

describe('a catalogue made from cards already in hand', () => {
  it('puts each at version one', () => {
    const refs: readonly CardRef[] = cardStore(catalogueOf([ARCHER, BOLT])).latest(['bolt', 'archer']);

    expect(refs).toEqual([{ id: 'bolt', v: 1 }, { id: 'archer', v: 1 }]);
  });
});
