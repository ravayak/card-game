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
      // The five the PRD names (9.1, `Docs/classes/`). The list is not closed
      // and the engine knows none of them by heart.
      //
      // **`red` came in on 2026-10-12, with its first card** — the Mage's
      // Wildfire, which burns a wood. It had been left out on 2026-10-04 with
      // that very condition written down: a colour no card uses does nothing.
      colors: ['white', 'blue', 'black', 'green', 'red'],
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
      // — one holds for both camps (3.10, PRD 3.1). Rank 3 means rank 6 for the
      // upper camp.
      //
      // ⚠️ **One rank since story 4.9**, settled on 2026-12-10: « on la laisse
      // au rang 3 alors de chaque côté mais pas rang 4 car elles seraient trop
      // proches de l'ennemi ». It was `[3, 4]` from 2026-10-10. ⚠️ **The rank
      // is still drawn** — one value leaves the draw nothing to choose, it does
      // not remove it: `match/setup.test.ts`, *« leaves the match its draw »*,
      // pins `made: 3` — the rank, then one square per camp *(corrected
      // 2026-12-12: this said « the test below », and this file holds no test
      // of the draws)*. The square is the real choice, among the eight.
      shelterRanks: [3],
      // **What the engine calls the two shelters it lays** (3.16). It is the
      // one terrain the engine puts down itself, so it is the one it has to
      // name — otherwise a Ram would find nothing to break, and a hero shut in
      // a shelter would have no answer. The word is data, never a constant in
      // the code: ADR-05 would fall on the first day.
      shelterName: 'fortress',
      // **What a shelter adds to the range of whoever stands in it** (4.9),
      // settled on 2026-12-10: « il faut donner une case de portée en plus sur
      // la forteresse au passage, j'avais oublié (la créature est en hauteur
      // elle bénéficie d'un avantage) ». Like any ground that gives range it
      // only reaches what shoots or casts — and, like any ground that lifts, it
      // takes its occupant's neighbours away.
      shelterRangeBonus: 1,
      drawAfterTurnsWithoutAttack: 50, // PRD 4.4
    });
  });

  it('can be played with', () => {
    expect(() => assertRules(defaultRules)).not.toThrow();
  });
});
