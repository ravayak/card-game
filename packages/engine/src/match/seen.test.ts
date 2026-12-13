/**
 * **The match as one camp sees it** — story 5.1.
 *
 * The first story of Epic 5. What it holds, decision by decision, is written in
 * `artifacts/stories/STORY-5.1-la-partie-vue-par-un-camp.md`; each one of them
 * has a test of its own below.
 *
 * ⚠️ **Three secrets, and they are the only ones** (PRD 7): the hands, the
 * decks — in the order they will be drawn — and the seed every draw comes from.
 * Everything else a position says is told to both camps.
 */
import { describe, expect, it } from 'vitest';
import { LOWER, UPPER, parsePosition, renderPosition, squareFromName, squareName } from '../board';
import { type Card, GENERIC } from '../cards';
import { MELEE } from '../classes';
import { type Action } from './action';
import { boardInForce } from './in-force';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { drawsFrom } from './random';
import { type MatchSeen, eventsSeenBy, matchSeenBy } from './seen';
import { newMatch } from './turn';

/** Not the game's numbers, on purpose — like every other test of this folder. */
const RULES: Rules = {
  colors: ['red', 'blue'],
  crystalCap: 4,
  activationsPerTurn: 3,
  drawPerTurn: 1,
  homeZoneDepth: 2,
  genericCrystals: 7,
  handSize: 2,
  heroSpeed: 1,
  cascadeCap: 4,
};

/**
 * A seed nothing else in a match could hold by chance: it is looked for in the
 * whole of the view, and a small number would be found in a square or a count.
 */
const SEED = 987654321;

const s = (name: string) => squareFromName(name) as number;

const CARDS: readonly Card[] = [
  // The lower camp's own cards.
  { id: 'mine', cost: { [GENERIC]: 1 }, unit: { speed: 1, kinds: [MELEE] } },
  { id: 'also-mine', cost: { [GENERIC]: 1 }, unit: { speed: 1, kinds: [MELEE] } },
  // **A card that leaves nothing behind** once played: it kills, and goes.
  {
    id: 'bolt',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }], effects: [{ does: 'kill', what: 0 }] },
  },
  // The upper camp's cards — the deck list that must not reach the lower one.
  { id: 'theirs', cost: { [GENERIC]: 1 }, unit: { speed: 1, kinds: [MELEE] } },
  { id: 'theirs-too', cost: { [GENERIC]: 1 }, unit: { speed: 1, kinds: [MELEE] } },
  // A piece standing on the board comes from this one.
  { id: 'guard', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'cross', range: 1 }, speed: 1, kinds: [MELEE] } },
  // A card that brings another one by name, and the card it brings.
  {
    id: 'awaken',
    cost: { [GENERIC]: 2 },
    brings: ['tree'],
    spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0, card: 'tree' }] },
  },
  { id: 'tree', cost: { [GENERIC]: 1 }, unit: { speed: 1, armor: 3, kinds: [MELEE] } },
];

/** A lower hero on d4 with a guard on c4; an upper hero on d8 with an orc on f4. */
const BOARD = 'd4:king@lower/move-1/hero c4:guard@lower/cross:1/move-1 f4:orc@upper d8:queen@upper/move-1/hero';

/** Turn one, nothing played, each camp holding the cards given here. */
const started = (position = BOARD): Match => {
  const start: Record<'lower' | 'upper', SideStart> = {
    lower: { deck: ['mine', 'guard'], hand: ['also-mine', 'bolt'], crystals: { available: ['red'], spent: [] } },
    upper: { deck: ['theirs'], hand: ['theirs-too'] },
  };
  return newMatch(parsePosition(position), RULES, start, LOWER, CARDS, drawsFrom(SEED)).match;
};

/**
 * **Everything the view is made of, as one string** — what a browser would hold.
 *
 * ⚠️ **`JSON.stringify` alone is blind to the board**, and that was a hole until
 * the first review of this story: a `Board` keeps its pieces, its terrain and its
 * objects in `ReadonlyMap`s (`board/board.ts`), which `JSON.stringify` writes as
 * `{}` — measured, `flat.includes('king')` was `false`. So the board is printed
 * beside it, with the notation, which says every piece, every ground and every
 * object. *(And it is worth knowing for story 5.22: serialising a view as JSON
 * loses the whole board.)*
 */
const everything = (view: MatchSeen) =>
  `${JSON.stringify(view, (_key, held: unknown) => (typeof held === 'bigint' ? held.toString() : held))} ${renderPosition(view.board)}`;

describe('what the other camp holds', () => {
  it('is a number of cards in hand, and the number is the right one', () => {
    const seen = matchSeenBy(started(), LOWER);
    expect(seen.sides[UPPER].inHand).toBe(1);
    expect(seen.sides[LOWER].inHand).toBe(2);
    expect(seen.sides[UPPER].hand).toBeUndefined();
  });

  it('is a number of cards left to draw, and never their order', () => {
    const seen = matchSeenBy(started(), LOWER);
    expect(seen.sides[UPPER].inDeck).toBe(1);
    expect(everything(seen)).not.toContain('theirs');
  });

  /**
   * The identifier is looked for in the **whole** of the view and not only where
   * a hand is expected: a secret that leaks does not leak where one looks.
   */
  it('leaves no identifier of its cards anywhere in the view', () => {
    const match = started();
    const seen = matchSeenBy(match, LOWER);
    // The net reaches the board: without this, a search that finds nothing
    // would only mean the board never made it into the string (review, 5.1).
    expect(everything(seen)).toContain('king');
    for (const id of [...match.sides[UPPER].hand, ...match.sides[UPPER].deck]) {
      expect(everything(seen)).not.toContain(id);
    }
  });
});

describe('what the camp that looks holds', () => {
  it('is its own hand, written out', () => {
    expect(matchSeenBy(started(), LOWER).sides[LOWER].hand).toEqual(['also-mine', 'bolt']);
  });

  /**
   * ⚠️ **Its own deck is a number too.** It is written in the order it will be
   * drawn, so handing it over would put the player's next cards in his own
   * browser — « une pioche n'est pas visible » (2026-12-13).
   */
  it('is never its own deck, whose order is the next cards it will draw', () => {
    const seen = matchSeenBy(started(), LOWER);
    expect(seen.sides[LOWER].inDeck).toBe(2);
    expect(Object.keys(seen.sides[LOWER])).not.toContain('deck');
  });

  it('is the same the other way round, for the upper camp', () => {
    const seen = matchSeenBy(started(), UPPER);
    expect(seen.seenBy).toBe(UPPER);
    expect(seen.sides[UPPER].hand).toEqual(['theirs-too']);
    expect(seen.sides[LOWER].hand).toBeUndefined();
  });
});

describe('the seed every draw comes from', () => {
  it('is not in the view, under any name', () => {
    const seen = matchSeenBy(started(), LOWER);
    expect(everything(seen)).not.toContain(String(SEED));
    expect(Object.keys(seen)).not.toContain('draws');
  });
});

describe('the board a camp is shown', () => {
  /**
   * **The folded board, which is the one the screen must draw** (ADR-15).
   *
   * A modifier that lengthens the guard's reach is what tells the two apart: the
   * printed board still says `cross:1`, the folded one says `cross:2`. Without
   * it, a position with nothing on it folds to itself and the test holds nothing.
   */
  it('is the board in force, not the printed one', () => {
    const longer: Match = {
      ...started(),
      modifiers: [{ change: { does: 'range', by: 1 }, on: { unit: 'guard' }, until: 9 }],
    };
    expect(renderPosition(longer.board)).toContain('cross:1');
    expect(renderPosition(matchSeenBy(longer, LOWER).board)).toContain('cross:2');
    expect(renderPosition(matchSeenBy(longer, LOWER).board)).toBe(renderPosition(boardInForce(longer)));
  });

  it('has no object the other camp hides, and leaves its square empty', () => {
    const match = started(`${BOARD} b7:killer@upper/hidden`);
    const seen = matchSeenBy(match, LOWER);
    expect(seen.board.itemAt(s('b7'))).toBeUndefined();
    expect(renderPosition(seen.board)).not.toContain('b7');
  });

  it('keeps an object that camp hides itself', () => {
    const match = started(`${BOARD} b2:killer@lower/hidden`);
    expect(matchSeenBy(match, LOWER).board.itemAt(s('b2'))?.does).toBe('killer');
  });

  it('keeps an object nobody hides, whoever laid it', () => {
    const match = started(`${BOARD} b7:killer@upper`);
    expect(matchSeenBy(match, UPPER).board.itemAt(s('b7'))?.does).toBe('killer');
    expect(matchSeenBy(match, LOWER).board.itemAt(s('b7'))?.does).toBe('killer');
  });
});

describe('the cards a camp is handed', () => {
  const idsSeenBy = (match: Match, side: typeof LOWER | typeof UPPER) =>
    matchSeenBy(match, side)
      .cards.map((one) => one.id)
      .sort();

  it('leave the other camp deck list out', () => {
    expect(idsSeenBy(started(), LOWER)).not.toContain('theirs');
  });

  it('hold its own hand and its own deck', () => {
    expect(idsSeenBy(started(), LOWER)).toEqual(expect.arrayContaining(['mine', 'bolt', 'also-mine']));
  });

  /** A piece is seen by everybody, so the card it was made from is known. */
  it('hold the card a piece standing on the board was made from', () => {
    expect(idsSeenBy(started(), UPPER)).toContain('guard');
  });

  /**
   * ⚠️ **The reason `Match.shown` exists.** A Bolt kills and leaves nothing: the
   * board does not remember it, and the camp facing it has to be able to name
   * what was just played.
   */
  it('hold a card the other camp played, even when it left nothing behind', () => {
    const begun = started();
    const ready = play(begun, { type: 'consecrate', by: LOWER, color: 'red' } as Action).match;
    const bolted = play(ready, { type: 'playCard', by: LOWER, card: 'bolt', choices: [s('f4')], pay: ['red'] } as Action);

    expect(bolted.match.shown).toEqual(['bolt']);
    expect(bolted.match.board.unitAt(s('f4'))).toBeUndefined();
    expect(idsSeenBy(bolted.match, UPPER)).toContain('bolt');
  });

  /**
   * ⚠️ **The card is played twice, for real.** Writing `shown: ['bolt']` by hand
   * and reading `cards` proves nothing: `cardsSeenBy` filters `match.cards`, so
   * it cannot produce a duplicate whatever `shown` holds. That was the first
   * review's finding 1 — the rule was held by nothing.
   */
  it('say a card once, however many times it is played', () => {
    const twice = newMatch(
      parsePosition(`${BOARD} f5:goblin@upper`),
      RULES,
      {
        lower: { deck: ['mine'], hand: ['bolt', 'bolt'], crystals: { available: ['red', 'red'], spent: [] } },
        upper: { deck: ['theirs'], hand: [] },
      },
      LOWER,
      CARDS,
      drawsFrom(SEED),
    ).match;
    const ready = play(twice, { type: 'consecrate', by: LOWER, color: 'red' } as Action).match;
    const once = play(ready, { type: 'playCard', by: LOWER, card: 'bolt', choices: [s('f4')], pay: ['red'] } as Action);
    const again = play(once.match, { type: 'playCard', by: LOWER, card: 'bolt', choices: [s('f5')], pay: ['red'] } as Action);

    expect(once.match.board.unitAt(s('f4'))).toBeUndefined();
    expect(again.match.board.unitAt(s('f5'))).toBeUndefined();
    expect(again.match.shown).toEqual(['bolt']);
  });

  it('hold the card a reaction laid was signed with', () => {
    const watching: Match = {
      ...started(),
      watching: [{ card: 'theirs', side: UPPER, trigger: { when: 'killed', does: { choices: [], effects: [] } } }],
    };
    expect(idsSeenBy(watching, LOWER)).toContain('theirs');
  });

  it('hold what those cards bring, by name', () => {
    const holding: Match = { ...started(), shown: ['awaken'] };
    expect(idsSeenBy(holding, UPPER)).toEqual(expect.arrayContaining(['awaken', 'tree']));
  });

  /** A `brings` written as a shape names nothing, so every card that answers it is handed over. */
  it('hold what a brings written as a shape answers to', () => {
    const shapely: Card = { id: 'shapely', cost: { [GENERIC]: 1 }, brings: { cost: { max: 1 } } };
    const match: Match = { ...started(), cards: [...CARDS, shapely], shown: ['shapely'] };
    const seen = matchSeenBy(match, UPPER).cards.map((one) => one.id);
    expect(seen).toContain('tree');
    expect(seen).not.toContain('awaken');
  });
});

describe('the outcome', () => {
  it('is said when the match is over', () => {
    const over: Match = { ...started(), over: { winner: LOWER, because: 'resignation' } };
    expect(matchSeenBy(over, UPPER).over).toEqual({ winner: LOWER, because: 'resignation' });
  });

  it('is absent while it is played — absent, not undefined', () => {
    expect(Object.keys(matchSeenBy(started(), LOWER))).not.toContain('over');
  });
});

describe('the events a camp is told', () => {
  const drew = { type: 'drew', side: LOWER, card: 'bolt' } as const;
  const laid = { type: 'laid', side: LOWER, square: s('b2') } as const;
  const moved = { type: 'moved', side: LOWER, id: 'guard', from: s('c4'), to: s('c5') } as const;

  it('keep what the camp did itself', () => {
    expect(eventsSeenBy([drew, laid], LOWER, LOWER)).toEqual([drew, laid]);
  });

  it('drop the card the other camp drew', () => {
    expect(eventsSeenBy([drew], UPPER, LOWER)).toEqual([]);
  });

  it('drop what the other camp discarded or kept', () => {
    const thrown = { type: 'discarded', side: LOWER, card: 'bolt' } as const;
    const held = { type: 'kept', side: LOWER, card: 'bolt' } as const;
    expect(eventsSeenBy([thrown, held], UPPER, LOWER)).toEqual([]);
  });

  /** Hidden or not: its arrival is not announced, and the board says the rest (3.14). */
  it('drop the square the other camp laid an object on', () => {
    expect(eventsSeenBy([laid], UPPER, LOWER)).toEqual([]);
  });

  it('keep everything a position already says', () => {
    expect(eventsSeenBy([moved], UPPER, LOWER)).toEqual([moved]);
  });

  /** A refusal is the answer to whoever sent the action, and it carries that action. */
  it('drop a refusal addressed to the other camp', () => {
    const refused = { type: 'refused', action: { type: 'endTurn', by: LOWER }, because: 'notYourTurn' } as const;
    expect(eventsSeenBy([refused], LOWER, LOWER)).toEqual([refused]);
    expect(eventsSeenBy([refused], UPPER, LOWER)).toEqual([]);
  });
});

describe('a view is not a match', () => {
  /**
   * **The guarantee this story gets for nothing**: nothing can be replayed from
   * a view. **Two barriers, each enough on its own** — measured on 2026-12-13:
   * `sides` no longer carries a deck, so a `SideSeen` is not a `SideState`; and
   * `draws` and `shown` are missing. Taking one of those words out of the `Omit`
   * leaves the other barrier standing.
   *
   * ⚠️ **What notices is `npm run typecheck`, never this file.** Vitest does not
   * check types: there is no `typecheck` block in `vitest.config.ts`. The day
   * somebody widens `MatchSeen` into a `Match`, this line stops being an error
   * and `tsc` reports the `@ts-expect-error` as unused — `npm test` stays green.
   */
  it('cannot be handed back to play, and the compiler says so', () => {
    const seen = matchSeenBy(started(), LOWER);
    // @ts-expect-error a view is not a match: its sides carry no deck, and it has neither the seed nor what has been shown
    expect(() => play(seen, { type: 'endTurn', by: LOWER } as Action)).toBeDefined();
    expect(squareName(seen.board.heroOf(LOWER)?.square ?? 0)).toBe('d4');
  });
});
