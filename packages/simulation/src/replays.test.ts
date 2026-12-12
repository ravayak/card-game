/**
 * **The matches the game ships** — story 4.1.7, rewritten at 4.3.1.
 *
 * The repository ships a finished match, and that is what makes it possible to
 * try `npm run replay` without having played one first. It used to live in
 * `packages/simulation/replays/mate-in-nine/match.json`; **it now lives in the
 * seed file**,
 * `supabase/migrations/20261129120100_seed_data_matches.sql`, and this test
 * reads it **from the database** — where the command and the page read it.
 *
 * ⚠️ **What it catches, and that nothing else catches.** A shipped match is
 * frozen; the engine is not. The day a rule changes — a hero who walks one
 * square further, a cover that stops covering —, this match stops ending in a
 * checkmate, **silently**, because no other test replays it.
 *
 * ⚠️ **And it catches a second thing since 4.3.1**: that the seed file is
 * right. A value badly copied into that SQL would show up nowhere else — nobody
 * rereads 11 KB of `insert`.
 *
 * ⚠️ **The cards are the ones the match wrote**, at their version
 * (4.1.4): `cardsOfMatch` reads them on the match, never on today's catalogue.
 * That is what makes a card fixed tomorrow leave yesterday's match unchanged.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { LOWER, UPPER, squareFromName } from '@card/engine';

import { type SavedMatch, cardsOfMatch, matchOf, whatLineDid } from './saved-match';
import { idOfShipped, matchesInDatabase } from './match-store-db';
import { theBase } from './db.testing';
import { LOCAL } from './store-chosen';
import { type CardStore } from './card-store';
import { cardsInDatabase } from './card-store-db';

const s = squareFromName;

/** The version is only read when writing, and this test writes nothing. */
const READING_ONLY = 'reading-only';

describe('the matches the game ships', () => {
  const store = matchesInDatabase(theBase(), LOCAL, READING_ONLY);
  let names: readonly string[] = [];
  const held = new Map<string, SavedMatch>();
  /**
   * ⚠️ **The cards come from THE DATABASE** *(4.4)*, like the match. It is the
   * story's finishing criterion no. 1, tried where it counts most: the match of
   * PRD §11 replays up to the checkmate with the cards from the table. If the
   * seed laid a card down differently from what the folder writes, this test is
   * the first to say so.
   */
  let theCards: CardStore;

  beforeAll(async () => {
    theCards = await cardsInDatabase(theBase(), LOCAL);
    names = (await store.shipped()).map((one) => one.id);
    for (const name of names) {
      const found = await store.read(name);
      if (found === undefined) throw new Error(`the base holds no shipped match called ${name}`);
      held.set(name, found);
    }
  });

  it('ships at least one match to replay, which is the whole point of the seed file', () => {
    expect(names.length).toBeGreaterThan(0);
  });

  /**
   * **Every shipped match replays in full, without a single refusal.**
   *
   * A refusal in a shipped match means that a line which used to pass no longer
   * passes: the rule moved under it.
   */
  it('replays each of them from its first line to its last, and the engine refuses none', () => {
    for (const name of names) {
      const saved = held.get(name) as SavedMatch;
      const cards = cardsOfMatch(saved, theCards);
      // **Line by line**, the way the command replays them: each move is
      // replayed from the start, and we look at what the engine said about it.
      const refused = saved.played.flatMap((_line, at) => {
        const done = whatLineDid(saved, cards, at);
        return done.events.filter((event) => event.type === 'refused').map(() => done.said);
      });

      expect(refused, `${name} holds lines the engine now refuses`).toEqual([]);
      expect(saved.played.length).toBeGreaterThan(0);
    }
  });

  /**
   * **The match of PRD §11, played for real and kept** — the moves come from
   * `packages/cards/armies-deployed.test.ts` *(story 3.20)*, replayed line by
   * line by `npm run match`.
   *
   * ⚠️ **And it is the archer that mates**, not the piece that gives the last
   * check: it has closed file e since turn 4 without moving again. That is the
   * whole point of the story, and that is why both squares are pinned down
   * here.
   */
  describe('mate-in-nine — the game PRD §11 tells, from the deployment to the mate', () => {
    // ⚠️ **The database stores it under the fingerprint of its name**, not
    // under its name: that is `idOfShipped`, and that is what the seed file
    // writes.
    const named = () => held.get(idOfShipped('mate-in-nine')) as SavedMatch;

    it('ends on a checkmate, won by the lower camp', () => {
      const saved = named();
      expect(saved.played).toHaveLength(54);
      expect(matchOf(saved, cardsOfMatch(saved, theCards)).over).toEqual({ winner: LOWER, because: 'checkmate' });
    });

    it('mates with the halberdier on g7 AND the archer that shut the e file on e4', () => {
      const saved = named();
      const played = matchOf(saved, cardsOfMatch(saved, theCards));
      expect(played.board.unitAt(s('g7'))?.id).toBe('halberdier-2');
      expect(played.board.unitAt(s('e4'))?.id).toBe('archer-1');
      expect(played.board.heroOf(UPPER)?.square).toBe(s('g8'));
    });

    it('carries a free name, so the list shows something other than its id', () => {
      expect(named().name).toBe('le mat du §11 du PRD');
    });
  });
});
