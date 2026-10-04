import { describe, expect, it } from 'vitest';
import { assertRules } from '@card/engine';
import defaultRules from './default.json';

/**
 * The PRD's numbers, written here in clear — not read from the file and
 * compared with itself. The day the PRD changes one, this test says which.
 */
describe('the default rules', () => {
  it('are the numbers of the PRD, and nothing else', () => {
    expect(defaultRules).toEqual({
      // The four a card is paid in today (PRD 9.1, `Docs/classes.md`). The list
      // is not closed and the engine knows none of them by heart — `red` is
      // named in the document and waits here until a red card exists, because a
      // colour no card uses does nothing (settled 2026-10-04).
      colors: ['white', 'blue', 'black', 'green'],
      crystalCap: 10, // PRD 8.1
      activationsPerTurn: 1, // PRD 8.2 — one action a turn since 2026-09-26
      drawPerTurn: 1, // PRD 7.3
      heroSpeed: 1, // PRD 5
      // No `maxRange`: the PRD caps nothing, neither range nor armour (4.1, 6.2).
      // The setting still exists, for whoever wants a cap while playing.
      homeZoneDepth: 2, // PRD 3
      genericCrystals: 18, // PRD 7.2
      handSize: 4, // PRD 7.3
      drawAfterTurnsWithoutAttack: 50, // PRD 4.4
    });
  });

  it('can be played with', () => {
    expect(() => assertRules(defaultRules)).not.toThrow();
  });
});
