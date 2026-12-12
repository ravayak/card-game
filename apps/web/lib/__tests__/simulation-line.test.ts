/**
 * **Which lines carry the match identifier, and which do not.**
 *
 * Found by a hand-run recipe on 2026-10-25: `replay --from <match-id>` typed
 * on the page went out with the identifier in front of it, and the engine read
 * `replay` as a side. The expected words are **spelled out** here — never
 * recomputed with the function under test.
 */
import { describe, expect, it } from 'vitest';
import {
  A_SHIPPED_MATCH,
  ONE_OF_YOURS,
  fromGroup, DELETE_GAME, DEMO_GAME, REPLAY, START_GAME, START_GAME_FROM, UNDEMO_GAME, beginsAMatch, takesNoMatchId, unquoted, wordsOf } from '../simulation-line';
import {
  DELETE_GAME as DELETE_GAME_OF_THE_PACKAGE,
  DEMO_GAME as DEMO_GAME_OF_THE_PACKAGE,
  START_GAME as START_GAME_OF_THE_PACKAGE,
  START_GAME_FROM as START_GAME_FROM_OF_THE_PACKAGE,
  UNDEMO_GAME as UNDEMO_GAME_OF_THE_PACKAGE,
} from '@card/simulation';

/**
 * **The browser's words and the package's are the same** — story 4.3.4.
 *
 * ⛔ **This file COPIES the verbs**, because it is the only one the browser
 * can read: `@card/simulation` touches the disk and the database. A copy that
 * drifts is a page sending a refused verb, and **nothing said so** before this
 * test — the docblock of `DELETE_GAME` promised one that did not exist,
 * written the same day.
 */
describe('the verbs the browser copies', () => {
  it('say exactly what the package says', () => {
    expect(START_GAME).toBe(START_GAME_OF_THE_PACKAGE);
    expect(START_GAME_FROM).toBe(START_GAME_FROM_OF_THE_PACKAGE);
    expect(DELETE_GAME).toBe(DELETE_GAME_OF_THE_PACKAGE);
    expect(DEMO_GAME).toBe(DEMO_GAME_OF_THE_PACKAGE);
    expect(UNDEMO_GAME).toBe(UNDEMO_GAME_OF_THE_PACKAGE);
  });
});

describe('the three words a line may begin with', () => {
  it('are the ones the command itself uses', () => {
    // Spelled out: these are the terminal's words, and a silent rename would
    // break the page without anything going red.
    expect(REPLAY).toBe('replay');
    expect(START_GAME).toBe('start-game');
    expect(START_GAME_FROM).toBe('start-game-from');
  });
});

describe('a line that begins a match', () => {
  it('is start-game and start-game-from, and nothing else', () => {
    expect(beginsAMatch(['start-game', 'a1:king@lower/hero'])).toBe(true);
    expect(beginsAMatch(['start-game-from', 'armies-deployed'])).toBe(true);

    expect(beginsAMatch(['lower', 'endTurn'])).toBe(false);
    expect(beginsAMatch(['replay', 'next'])).toBe(false);
    // A word that begins like `start-game` is not one.
    expect(beginsAMatch(['started', 'x'])).toBe(false);
    expect(beginsAMatch([])).toBe(false);
  });
});

describe('a line that takes no match id', () => {
  it('is the two that create a match, and every replay line', () => {
    expect(takesNoMatchId(['start-game', 'a1:king@lower/hero'])).toBe(true);
    expect(takesNoMatchId(['start-game-from', 'armies-deployed'])).toBe(true);
    expect(takesNoMatchId(['replay', '--from', '2026-10-25T10-00-00-000Z'])).toBe(true);
    expect(takesNoMatchId(['replay', 'next'])).toBe(true);
    expect(takesNoMatchId(['replay', 'show', 'board'])).toBe(true);
    expect(takesNoMatchId(['replay', 'full', 'a-match'])).toBe(true);
  });

  /** **And everything else takes one**: it is a match line. */
  it('is not an action, a show, or a deck', () => {
    expect(takesNoMatchId(['lower', 'endTurn'])).toBe(false);
    expect(takesNoMatchId(['lower', 'move:d7:c7'])).toBe(false);
    expect(takesNoMatchId(['show', 'board'])).toBe(false);
    expect(takesNoMatchId(['lower', 'deck'])).toBe(false);
    expect(takesNoMatchId(['at', '2', 'show', 'board'])).toBe(false);
    // A word that contains `replay` without being it.
    expect(takesNoMatchId(['replayed', 'next'])).toBe(false);
    expect(takesNoMatchId([])).toBe(false);
  });
});

describe('a position typed between quotes', () => {
  /**
   * ### ⚠️ The defect from the hand-run of 2026-10-25
   *
   * **A position carries several pieces separated by spaces.** Cut on
   * whitespace, it arrived as three words: `start-game`, the first piece, then
   * the second — which the command reads as **the opening side**. It answered
   * *« not a side: e8:mage@upper/hero:mage »*, and **no position could be
   * typed in the page**.
   *
   * The position is spelled out here: it is the one the command prints in its
   * own error message, and it is the one the user copied.
   */
  it('stays one word, spaces and all', () => {
    expect(wordsOf('start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"')).toEqual([
      'start-game',
      'a1:thief@lower/hero:thief e8:mage@upper/hero:mage',
    ]);
  });

  it('is one word between simple quotes too, as a shell would take it', () => {
    expect(wordsOf("start-game 'a1:king@lower/hero d8:king@upper/hero'")).toEqual([
      'start-game',
      'a1:king@lower/hero d8:king@upper/hero',
    ]);
  });

  /** And the opening side stays a word of its own — behind the position. */
  it('leaves what follows it outside the quotes', () => {
    expect(wordsOf('start-game "a1:king@lower/hero d8:king@upper/hero" upper')).toEqual([
      'start-game',
      'a1:king@lower/hero d8:king@upper/hero',
      'upper',
    ]);
  });
});

describe('the quotes around a word', () => {
  it('are taken off, both kinds', () => {
    expect(unquoted('"a b"')).toBe('a b');
    expect(unquoted("'a b'")).toBe('a b');
    expect(unquoted('""')).toBe('');
  });

  /** **A quote in the middle, or on its own, stays**: it is not a pair. */
  it('are left alone when there is no pair', () => {
    expect(unquoted('a1:king@lower/hero')).toBe('a1:king@lower/hero');
    expect(unquoted('"')).toBe('"');
    expect(unquoted('"a b')).toBe('"a b');
    expect(unquoted('a b"')).toBe('a b"');
    expect(unquoted("\"a b'")).toBe("\"a b'");
    expect(unquoted('')).toBe('');
  });
});

describe('the words of a typed line', () => {
  it('are cut the way a terminal cuts them', () => {
    expect(wordsOf('lower move:d7:c7')).toEqual(['lower', 'move:d7:c7']);
    // The extra whitespace, in front, behind and in the middle, is thrown away.
    expect(wordsOf('   replay   --from   a-match  ')).toEqual(['replay', '--from', 'a-match']);
    expect(wordsOf('\tlower\tendTurn\n')).toEqual(['lower', 'endTurn']);
    expect(wordsOf('   ')).toEqual([]);
    expect(wordsOf('')).toEqual([]);
  });

  /** **A quote that is never closed does not eat the line** — it stays one word. */
  it('keeps a quote that is never closed inside its word', () => {
    expect(wordsOf('start-game "a1:king@lower/hero')).toEqual(['start-game', '"a1:king@lower/hero']);
  });
});

// --------------------------------------------------------------- story 4.1.7

/**
 * **Which group the replayed match comes from.** `mate-in-nine` and one of
 * your own matches look alike in a bar that shows nothing but an identifier,
 * and the two are not played the same way: **one is shipped with the game**,
 * and nothing can play in it. *(Rewritten on 2026-12-04, finding 47: it said
 * « l'une est commitée », and both have been rows of `match` since 4.3 — what
 * separates them is the `shipped` column, the word `SHIPPED` and
 * `A_SHIPPED_MATCH` already carry four lines below.)*
 */
describe('which list a replayed match comes from', () => {
  const SHIPPED = [{ id: 'mate-in-nine' }, { id: 'another-one' }];

  it('says « une partie livrée avec le jeu » of one the repository ships', () => {
    expect(fromGroup(SHIPPED, 'mate-in-nine')).toBe(A_SHIPPED_MATCH);
  });

  it('says « une des vôtres » of anything else, an empty list included', () => {
    expect(fromGroup(SHIPPED, '2026-10-28T11-17-54-595Z')).toBe(ONE_OF_YOURS);
    expect(fromGroup([], 'mate-in-nine')).toBe(ONE_OF_YOURS);
  });
});
