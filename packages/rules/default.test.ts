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
      // **The last resort** for a run of reactions (3.10, settled 2026-10-10).
      // What really stops one is the guard — a card does not react, within one
      // move, to what its own reaction led to. This is for what the guard does
      // not cover, and the study found no proof that such a run always ends on
      // its own. **64 is the number of squares**: the only quantity of the game
      // that naturally bounds a run that grows, since each piece added takes a
      // free square.
      cascadeCap: 64,
      // The ranks a sheltering square may fall on, counted from a camp's own end
      // — **one is drawn**, and it holds for both camps (3.10, PRD 3.1, settled
      // 2026-10-10). Rank 3 means rank 6 for the upper camp; rank 4 means rank
      // 5. So a match has either a shelter one step out of each camp, almost
      // given, or two steps out, which have to be walked to.
      shelterRanks: [3, 4],
      drawAfterTurnsWithoutAttack: 50, // PRD 4.4
    });
  });

  it('can be played with', () => {
    expect(() => assertRules(defaultRules)).not.toThrow();
  });
});
