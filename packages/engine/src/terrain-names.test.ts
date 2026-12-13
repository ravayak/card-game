import { describe, expect, it } from 'vitest';

import {
  LOWER,
  controlOfSide,
  escapesOf,
  isCornered,
  isInCheck,
  SIDES,
  type Unit,
  parsePosition,
  renderPosition,
  squareFromName,
  squareName,
} from './board';
import { boardInForce } from './match';
import { type Match, type SideStart, newMatch, play } from './match';
import { type Rules } from './match';

/**
 * **A terrain's name changes NOTHING the engine decides** — the trap story 3.16
 * named first, and the one that matters: *« si une seule règle du moteur se met
 * à lire le nom, l'ADR-05 tombe »*.
 *
 * ⚠️ **This file sits at the root of `src/` on purpose**, beside
 * `dependencies.test.ts`, because what it guards is not one module: it is the
 * absence of a dependency **across** `board/` and `match/`. The first version
 * of the guard lived in `board/board.test.ts` and asked the board alone — and a
 * review then broke three real rules in `board/control.ts`, `match/in-force.ts`
 * and `match/activation.ts` without a single test noticing.
 *
 * The method: the same position twice, once with every terrain named and once
 * with the names stripped, and **everything the engine computes compared**.
 * Nothing here looks at the name itself; what is read is only its absence from
 * every answer.
 */
describe('a terrain name is nothing to any rule of the engine', () => {
  const s = squareFromName;
  const names = (set: { squares(): number[] }) => set.squares().map(squareName);

  /**
   * One of each terrain that a rule reads — and each one named, because an
   * anonymous terrain could never show the fault.
   *
   * - `c3` a hill: a range bonus, which `board/control.ts` folds into coverage.
   * - `e5` a fortress with somebody in it: `match/in-force.ts` conquers it, and
   *   `match/activation.ts` refuses a blow into it and out of it.
   * - `d6` a wood: it stops rays.
   */
  const NAMED = [
    'c3:name-hill+range-up-1',
    'e5:name-fortress+blocks-sight+protects',
    'd6:name-wood+blocks-sight',
    'c3:archer@lower/ray:4:n/move-1/kind-shooter',
    'e5:guard@upper/cross:1/move-1',
    'd4:orc@upper/cross:1/move-1',
    'd5:pike@lower/cross:1/move-1',
    'a1:king@lower/move-1/hero',
    'h8:queen@upper/move-1/hero',
  ].join(' ');
  /** The same board, word for word, with every `name-…` taken out. */
  const ANONYMOUS = NAMED.replace(/name-[a-z]+\+/g, '');

  const matchOf = (position: string): Match => {
    const rules: Rules = {
      colors: ['red'],
      crystalCap: 4,
      activationsPerTurn: 3,
      drawPerTurn: 1,
      cascadeCap: 4,
      homeZoneDepth: 2,
      genericCrystals: 7,
      handSize: 2,
      heroSpeed: 1,
    };
    const start: Record<'lower' | 'upper', SideStart> = { lower: { deck: ['a'] }, upper: { deck: ['b'] } };
    const made = newMatch(parsePosition(position), rules, start, LOWER, []).match;
    // The turn opens waiting for a colour; answer it, or every action is refused.
    return play(made, { type: 'consecrate', by: LOWER, color: 'red' } as never).match;
  };
  const named = matchOf(NAMED);
  const anonymous = matchOf(ANONYMOUS);

  it('leaves the same board in force — the fortress is conquered the same way', () => {
    // `match/in-force.ts`: an occupied fortress closes on the other camp. Read
    // off its occupant every time, and the name must not enter that reading.
    const withNames = renderPosition(boardInForce(named));
    const without = renderPosition(boardInForce(anonymous));

    expect(without).toBe(withNames.replace(/name-[a-z]+\+/g, ''));
    // And the rule really fired, or the comparison would prove nothing.
    expect(withNames).toContain('blocks-lower');
  });

  it('gives both camps the same squares — the hill still lengthens the archer', () => {
    // `board/control.ts`: the range bonus of the square under a shooter.
    for (const side of SIDES) {
      expect(names(controlOfSide(side, boardInForce(named))), side).toEqual(
        names(controlOfSide(side, boardInForce(anonymous))),
      );
    }
    // The archer on the hill reaches five squares north, not four.
    expect(names(controlOfSide(LOWER, boardInForce(named)))).toContain('c8');
  });

  it('reads check, the escapes and the corner the same', () => {
    for (const side of SIDES) {
      const one = boardInForce(named);
      const other = boardInForce(anonymous);
      const hero = one.heroOf(side) as Unit;
      const twin = other.heroOf(side) as Unit;

      expect(isInCheck(hero, one), side).toBe(isInCheck(twin, other));
      expect(names(escapesOf(hero, one)), side).toEqual(names(escapesOf(twin, other)));
      expect(isCornered(hero, one), side).toBe(isCornered(twin, other));
    }
  });

  it('answers a blow the same way — into a fortress, and out of one', () => {
    // `match/activation.ts`: nothing strikes what stands in a fortress, and
    // whoever stands in one strikes nothing beside him.
    const blows = [
      { type: 'attack', by: LOWER, from: s('d5'), target: s('e5') }, // into the shelter
      { type: 'attack', by: LOWER, from: s('d5'), target: s('d4') }, // an ordinary blow
    ] as const;

    for (const blow of blows) {
      const one = play(named, blow as never).events.map((event) => event.type);
      const other = play(anonymous, blow as never).events.map((event) => event.type);
      expect(one, squareName(blow.target)).toEqual(other);
    }
    // And the first blow really was refused, or this proves nothing.
    expect(play(named, blows[0] as never).events[0]).toMatchObject({ because: 'targetIsProtected' });
  });

  it('is the ONE thing that differs between the two boards', () => {
    expect(named.board.terrainAt(s('d6'))?.name).toBe('wood');
    expect(anonymous.board.terrainAt(s('d6'))?.name).toBeUndefined();
    expect(renderPosition(named.board).replace(/name-[a-z]+\+/g, '')).toBe(renderPosition(anonymous.board));
  });
});
