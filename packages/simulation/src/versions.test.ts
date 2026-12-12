/**
 * **The test that holds story 4.1.4, and only one of them counts**:
 *
 * > A match played today replays the same way after one of its cards has been
 * > fixed.
 *
 * All the rest of the story — one folder per card, one file per version, a
 * store, references on a kept match — exists only for that. Without that very
 * assertion, everything can be green and the design serve no purpose.
 *
 * ⚠️ **And its control case**, otherwise the test lies: a **new** match on the
 * same position must take v2.
 *
 * Each test works in a temporary folder, through `CARD_SIMULATION`.
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type Card, type Rules } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import { CARDS, HOME_VARIABLE } from './home';
import { cardsOnDisk } from './card-store';
import { type Context, type SavedMatch, answer, cardsOfMatch } from './saved-match';

const RULES = defaultRules as Rules;
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'versions-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** A card laid down in the diverted folder, at this version. */
const write = (id: string, v: number, card: Card): void => {
  mkdirSync(join(home, CARDS, id), { recursive: true });
  writeFileSync(join(home, CARDS, id, `${v}.json`), `${JSON.stringify(card, null, 2)}\n`);
};

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
const A_TRAP = (cost: number): Card => ({
  id: 'my-trap',
  cost: { white: cost },
  spell: {
    choices: [{ what: 'square', must: ['empty', 'homeZone', 'hidesNothing', 'protectsNobody'] }],
    effects: [{ does: 'lay', where: 0, item: 'killer' }],
  },
});

const noFile = (): string => {
  throw new Error('no such file');
};

/** A session, played on a context that reads the diverted disk for its cards. */
const session = (lines: readonly string[][]): SavedMatch => {
  let saved: SavedMatch | undefined;
  for (const typed of lines) {
    const context: Context = {
      rules: RULES,
      store: cardsOnDisk(),
      inPlay: { cards: ['my-trap'] },
      readPosition: noFile,
      positions: [], shippedPositions: [],
      read: () => JSON.stringify(saved),
      now: 'a-match',
      seed: 2026,
    };
    const args = saved === undefined ? typed : [saved.id, ...typed];
    saved = answer(args, context).match ?? saved;
  }
  return saved as SavedMatch;
};

describe('a card corrected after a match was played', () => {
  it('does not change that match — it replays the version it wrote down', () => {
    write('my-trap', 1, A_TRAP(2));
    const played = session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);

    // What the file carries: a name and a number, and nothing of the body.
    expect(played.cards).toEqual([{ id: 'my-trap', v: 1 }]);

    // We fix the card: a v2, and v1 does not move.
    write('my-trap', 2, A_TRAP(9));

    // ⚠️ **The assertion that holds the whole story**: yesterday's match reads
    // v1.
    expect(cardsOfMatch(played, cardsOnDisk())[0]?.cost).toEqual({ white: 2 });
  });

  /** **The control case.** Without it, a store always giving back v1 would pass. */
  it('IS taken by a match begun after it, on the very same position', () => {
    write('my-trap', 1, A_TRAP(2));
    session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);
    write('my-trap', 2, A_TRAP(9));

    const after = session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);

    expect(after.cards).toEqual([{ id: 'my-trap', v: 2 }]);
    expect(cardsOfMatch(after, cardsOnDisk())[0]?.cost).toEqual({ white: 9 });
  });

  it('says so when the version a match named has been deleted', () => {
    write('my-trap', 1, A_TRAP(2));
    const played = session([['start-game', BARE], ['lower', 'deck', 'my-trap']]);
    rmSync(join(home, CARDS, 'my-trap', '1.json'));
    write('my-trap', 2, A_TRAP(9));

    expect(() => cardsOfMatch(played, cardsOnDisk())).toThrow('my-trap v1 is gone: a version is never deleted');
  });
});

describe('what a match writes down', () => {
  it('is empty while its decks are, and carries only what it uses after', () => {
    write('my-trap', 1, A_TRAP(2));

    expect(session([['start-game', BARE]]).cards).toEqual([]);
    expect(session([['start-game', BARE], ['lower', 'deck', 'my-trap']]).cards).toHaveLength(1);
  });

  /**
   * **The pieces already on the board are cards too.** A Chamberlain laid down
   * by the position needs its card: without it the engine has nowhere to read
   * its power, and the board does not even know how to name it.
   */
  it('holds the cards of the pieces the position puts down, deck or no deck', () => {
    write('my-trap', 1, A_TRAP(2));
    write('pikeman', 1, { id: 'pikeman', cost: { generic: 2 }, unit: { speed: 2 } });

    const saved = session([['start-game', `b2:pikeman@lower ${BARE}`]]);

    expect(saved.cards).toEqual([{ id: 'pikeman', v: 1 }]);
  });

  /** A summoned minion is called `pikeman-2`: the card is the stem. */
  it('undoes the number a summoned piece carries, and names the card once', () => {
    write('my-trap', 1, A_TRAP(2));
    write('pikeman', 1, { id: 'pikeman', cost: { generic: 2 }, unit: { speed: 2 } });

    const saved = session([['start-game', `b2:pikeman@lower c2:pikeman-2@lower ${BARE}`]]);

    expect(saved.cards).toEqual([{ id: 'pikeman', v: 1 }]);
  });

  /**
   * ⚠️ **The replay's condition, end to end.** A card that draws within a
   * shape carries away **the list** resolved at the moment the deck is given.
   * The catalogue grows afterwards: the match does not move.
   */
  it('freezes what a drawing card may draw, so a bigger catalogue changes nothing', () => {
    write('my-trap', 1, A_TRAP(2));
    // ⚠️ **A class no card of the repository carries**: the store also reads
    // `packages/cards/`, so a broad shape would catch the real cards and the
    // test would no longer say anything of what it announces.
    write('wolf', 1, { id: 'wolf', heroClass: 'thief', cost: { generic: 2 }, unit: { speed: 2 } });
    write('caller', 1, { id: 'caller', cost: { generic: 3 }, brings: { heroClass: 'thief' }, unit: { speed: 1 } });

    let saved: SavedMatch | undefined = undefined;
    const play = (lines: readonly string[][]): SavedMatch => {
      saved = undefined;
      for (const typed of lines) {
        const context: Context = {
          rules: RULES,
          store: cardsOnDisk(),
          inPlay: { cards: ['caller'] },
          readPosition: noFile,
          positions: [], shippedPositions: [],
          read: () => JSON.stringify(saved),
          now: 'a-match',
          seed: 2026,
        };
        const held: SavedMatch | undefined = saved;
        const args: readonly string[] = held === undefined ? typed : [held.id, ...typed];
        saved = answer(args, context).match ?? held;
      }
      return saved as unknown as SavedMatch;
    };

    const before = play([['start-game', BARE], ['lower', 'deck', 'caller']]);
    expect(before.cards.map((ref) => (ref as { id: string }).id)).toEqual(['caller', 'wolf']);

    // A new card falls into the shape. ⚠️ **We reread the match THROUGH the
    // store**, on the grown catalogue — rereading the array already given back
    // would be a tautology: a JavaScript array does not change because a file
    // has been written *(finding 7, review of 4.1.4)*.
    write('cub', 1, { id: 'cub', heroClass: 'thief', cost: { generic: 1 }, unit: { speed: 2 } });
    expect(cardsOfMatch(before, cardsOnDisk()).map((card) => card.id)).toEqual(['caller', 'wolf']);

    // And a new match does take it — that is the control case.
    const after = play([['start-game', BARE], ['lower', 'deck', 'caller']]);
    expect(after.cards.map((ref) => (ref as { id: string }).id)).toEqual(['caller', 'cub', 'wolf']);
  });
});
