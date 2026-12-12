/**
 * **What the card index decides** — story 4.1.5.
 *
 * Three things, and they are the three the component would not know how to
 * hold: sorting the cards by class, summarising a price, and cutting the JSON
 * into coloured pieces.
 *
 * ⚠️ **The real catalogue AND a made-up one.** The facts of the repository —
 * seven sections, seventeen common cards — are read on the real cards, because
 * that is what the page will show. The version numbers, on the other hand, are
 * checked against a catalogue built by hand: pinning « archer est en v1 »
 * would make the day the archer moves to v2 indistinguishable from a failure.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { type Card, type CardId, GENERIC, HERO_CLASSES } from '@card/engine';
import { cardRoots, cardStore, cardsOnDisk } from '@card/simulation';
import {
  COMMON,
  KEY,
  MORSELS,
  NUMBER,
  PLAIN,
  TEXT,
  WORD,
  cardsByClass,
  jsonOf,
  piecesOf,
  priceOf,
  shownCards,
  whatItIs,
} from '../cards';

const SHOWN = shownCards(cardsOnDisk());
const called = (id: CardId): Card => (SHOWN.find((one) => one.card.id === id) as { card: Card }).card;

describe('the catalogue as the page shows it', () => {
  it('holds every card of the repository, each with the number of its version', () => {
    expect(SHOWN.length).toBe(cardsOnDisk().everything().length);
    expect(SHOWN.every((one) => Number.isInteger(one.v) && one.v >= 1)).toBe(true);
  });

  /**
   * **The number is that of the CURRENT version**, and its control case is the
   * card that stayed at v1: without it, a reading that always returned `1`
   * would pass.
   */
  it('gives the newest version of each card, not the first', () => {
    const one = (v: number, card: Card) => [v, card] as const;
    const store = cardStore(
      new Map([
        ['moved-on', new Map([one(1, { id: 'moved-on', cost: { [GENERIC]: 1 } }), one(3, { id: 'moved-on', cost: { [GENERIC]: 2 } })])],
        ['stayed', new Map([one(1, { id: 'stayed', cost: { [GENERIC]: 1 } })])],
      ]),
    );

    const shown = shownCards(store);

    expect(shown.find((each) => each.card.id === 'moved-on')?.v).toBe(3);
    expect(shown.find((each) => each.card.id === 'stayed')?.v).toBe(1);
    // And it really is the BODY of v3 that is shown, not that of v1.
    expect(shown.find((each) => each.card.id === 'moved-on')?.card.cost).toEqual({ [GENERIC]: 2 });
  });
});

describe('the cards ranked by class', () => {
  const sections = cardsByClass(SHOWN, HERO_CLASSES);

  /**
   * ⚠️ **Every class, even empty ones.** The Warrior and the Thief have no
   * card, and a page that hid them would let people believe the game counts
   * four.
   */
  it('makes one section for the common cards and one per class, empty ones included', () => {
    expect(sections).toHaveLength(HERO_CLASSES.length + 1);
    expect(sections.map((one) => one.title)).toEqual([
      COMMON,
      'Guerrier',
      'Mage',
      'Chasseur',
      'Voleur',
      'Prêtre',
      'Druide',
    ]);
    // The class with no card does have its section, and it is empty.
    expect(sections.find((one) => one.title === 'Guerrier')?.cards).toEqual([]);
  });

  it('puts a card that names no class among the common ones, and nowhere else', () => {
    const common = sections[0] as { cards: readonly { card: Card }[] };

    expect(common.cards.map((one) => one.card.id)).toContain('archer');
    expect(common.cards.every((one) => one.card.heroClass === undefined)).toBe(true);
    // The control case: a class card is not there, it is in its own section.
    expect(common.cards.map((one) => one.card.id)).not.toContain('snare');
    expect(
      (sections.find((one) => one.title === 'Chasseur')?.cards ?? []).map((one) => one.card.id),
    ).toContain('snare');
  });

  it('counts the cards the repository holds, section by section', () => {
    const count = (title: string) => sections.find((one) => one.title === title)?.cards.length;

    expect(count(COMMON)).toBe(17);
    expect(count('Chasseur')).toBe(6);
    expect(count('Mage')).toBe(7);
    expect(count('Druide')).toBe(8);
    expect(count('Prêtre')).toBe(1);
    // And the sum is the whole catalogue: no card falls beside it.
    expect(sections.reduce((all, one) => all + one.cards.length, 0)).toBe(SHOWN.length);
  });

  it('orders the cards of a section by their id', () => {
    const hunter = (sections.find((one) => one.title === 'Chasseur')?.cards ?? []).map((one) => one.card.id);

    expect(hunter).toEqual([...hunter].sort((a, b) => a.localeCompare(b)));
  });
});

describe('what a card is, and what it costs', () => {
  it.each([
    ['archer', 'unité'],
    ['snare', 'sort'],
    // ⚠️ **Necrosis and not Cycle**: Cycle used to be the repository's card
    // with two natures, and story 4.7 made it a pure spell. Necrosis prints a
    // body **and** carries a spell.
    ['necrosis', 'unité et sort'],
  ])('says %s is a %s', (id, said) => {
    expect(whatItIs(called(id))).toBe(said);
  });

  it('writes a price as one pill per colour, with the card’s own word for it', () => {
    expect(priceOf(called('archer').cost)).toEqual([{ color: GENERIC, count: 3, says: '3 generic' }]);
    expect(priceOf(called('snare').cost)).toEqual([{ color: 'white', count: 2, says: '2 white' }]);
  });

  /**
   * **A cost with two colours is legal** — the validator checks only two
   * things: each colour is known to the settings, and the total is between 1
   * and the crystal cap *(`problemsWith`, `badCost`)*. No card of the
   * repository carries one today, so **nothing else proves the order of the
   * pills**: it is the file's order, key by key, and it is the only order the
   * card writes.
   */
  it('writes one pill per colour of a cost that names two, in the order the card writes them', () => {
    expect(priceOf({ white: 2, blue: 1 })).toEqual([
      { color: 'white', count: 2, says: '2 white' },
      { color: 'blue', count: 1, says: '1 blue' },
    ]);
  });

  /**
   * ⚠️ **The colour is not translated, and that is deliberate**: the list of
   * colours is not closed, it comes from the settings. A colour no card of the
   * repository carries is therefore written as it is, without breaking
   * anything.
   */
  it('writes a colour nothing in the repository uses, just as it is spelt', () => {
    expect(priceOf({ chartreuse: 4 })).toEqual([{ color: 'chartreuse', count: 4, says: '4 chartreuse' }]);
  });
});

describe('the json of a card, cut into coloured pieces', () => {
  const json = jsonOf(called('sentinel'));

  it('is indented with two spaces, as the file is', () => {
    expect(json.split('\n')[1]).toBe('  "id": "sentinel",');
  });

  /**
   * **Nothing is lost** — but this test only proves that: it would also pass
   * if everything were returned as a single colourless piece. The two that
   * follow are the ones that hold the colour.
   */
  it('loses nothing: the pieces put back together are the json again', () => {
    expect(piecesOf(json).map((one) => one.text).join('')).toBe(json);
  });

  it('calls a key a key, and the string beside it a text', () => {
    const pieces = piecesOf('{\n  "id": "sentinel"\n}');

    expect(pieces.find((one) => one.text === '"id"')?.is).toBe(KEY);
    expect(pieces.find((one) => one.text === '"sentinel"')?.is).toBe(TEXT);
    // The braces and the indentation are bare text, and they are there.
    expect(pieces.filter((one) => one.is === PLAIN).map((one) => one.text)).toEqual(['{\n  ', ': ', '\n}']);
  });

  it('calls a number a number, and the three bare words of json words', () => {
    const pieces = piecesOf('{\n  "range": 2,\n  "follows": true,\n  "gone": null,\n  "cold": false,\n  "below": -1.5\n}');
    const is = (text: string) => pieces.find((one) => one.text === text)?.is;

    expect(is('2')).toBe(NUMBER);
    expect(is('-1.5')).toBe(NUMBER);
    expect(is('true')).toBe(WORD);
    expect(is('false')).toBe(WORD);
    expect(is('null')).toBe(WORD);
  });

  /**
   * ⚠️ **A JSON word written INSIDE a string stays a string**, and a colon
   * inside a string does not make it a key. Without this, a card one of whose
   * values contains a `:` — a position notation, one day — would be coloured
   * wrongly.
   */
  it('is not fooled by a json word or a colon inside a string', () => {
    const pieces = piecesOf('{\n  "says": "true: null"\n}');

    expect(pieces.find((one) => one.text === '"true: null"')?.is).toBe(TEXT);
    expect(pieces.some((one) => one.is === WORD)).toBe(false);
  });

  /**
   * ⚠️ **No empty piece.** A JSON that begins with a value — `"x"`, and not a
   * brace — has nothing before its first token: without the guard, an empty
   * piece of text would go out in front, and the page would draw a `<span>`
   * for nothing. It is the only input that shows it, and it is for that input
   * that the guard exists.
   */
  it('yields no empty piece, even when the json begins with a value', () => {
    expect(piecesOf('"x"')).toEqual([{ text: '"x"', is: TEXT }]);
    expect(piecesOf('42')).toEqual([{ text: '42', is: NUMBER }]);
    expect(piecesOf(json).every((one) => one.text.length > 0)).toBe(true);
  });

  it('never gives a piece a kind that is not one of the five', () => {
    expect(piecesOf(json).every((one) => (MORSELS as readonly string[]).includes(one.is))).toBe(true);
  });

  /**
   * **« de manière brute ce que présente la carte dans le json »** — the user's
   * words, on 2026-10-28. So what the page shows must be the file, and not a
   * rewriting that looks like it.
   *
   * ⚠️ **What this test catches, and nothing else catches.** The page does not
   * display the file: it displays `JSON.stringify` of what the store loaded.
   * The two coincide **because the 39 files are written the way
   * `JSON.stringify(…, 2)` writes them** — a file indented with four spaces,
   * or with its keys in another order, would make the page lie in silence.
   * This test is what makes the promise true, card by card.
   */
  it('is the file itself, character for character, for every card of the repository', () => {
    const [root] = cardRoots();

    for (const one of SHOWN) {
      const where = join(root as string, one.card.id, `${one.v}.json`);
      expect(jsonOf(one.card), where).toBe(readFileSync(where, 'utf8').trimEnd());
    }
    expect(SHOWN.length).toBeGreaterThan(0);
  });
});
