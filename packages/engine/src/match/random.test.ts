/**
 * The engine's own luck (3.10, ADR-18).
 *
 * **The numbers here come from somewhere else.** `xoshiro128**` seeded by
 * `splitmix32` was written a second time, in Python, from the reference
 * implementation, and the two were run side by side: four seeds, six draws each,
 * the same words out of both. What is pinned below is what the **Python** run
 * printed, projected onto a list of 256. A test that read the engine's own
 * output back would only promise that nothing changed — it would not say the
 * generator is the right one (`feedback-never-test-code-against-itself`).
 */
import { describe, expect, it } from 'vitest';
import { NOTHING_DRAWN, UNSEEDED, drawsFrom, pick } from './random';

/**
 * The first six draws over a list of 256, by seed — from the independent run.
 *
 * 256 because a 32-bit word projected onto 256 is just its top byte, so these
 * read straight off the reference words: `1789933344 * 256 / 2³²` is 106.
 */
const SIX_DRAWS: Readonly<Record<number, readonly number[]>> = {
  0: [106, 2, 150, 229, 67, 44],
  1: [23, 129, 227, 124, 111, 129],
  42: [39, 217, 4, 54, 136, 225],
  2026: [88, 163, 115, 245, 4, 51],
};

const BYTES = Array.from({ length: 256 }, (_, n) => n);

/** The next `howMany` draws over that list, and the count after them. */
function six(seed: number, among: readonly number[] = BYTES) {
  let draws = drawsFrom(seed);
  const drawn: (number | undefined)[] = [];
  for (let n = 0; n < 6; n += 1) {
    const got = pick(draws, among);
    drawn.push(got.chosen);
    draws = got.draws;
  }
  return { drawn, draws };
}

describe('the sequence', () => {
  it.each(Object.entries(SIX_DRAWS))('seed %s draws what the reference implementation draws', (seed, expected) => {
    expect(six(Number(seed)).drawn).toEqual(expected);
  });

  it('starts over from the same seed, every time', () => {
    expect(six(2026).drawn).toEqual(six(2026).drawn);
  });

  it('counts its draws, one per pick', () => {
    expect(six(42).draws).toEqual({ seed: 42, made: 6 });
  });

  it('reads the same draw again when the count has not moved', () => {
    const draws = drawsFrom(42);
    expect(pick(draws, BYTES).chosen).toBe(pick(draws, BYTES).chosen);
  });

  it('gives a different sequence to a different seed', () => {
    // Not merely "the first draw differs": two seeds could agree on one word
    // and part later. Six at a time, and they part at the first.
    expect(six(1).drawn).not.toEqual(six(42).drawn);
  });

  it('spreads the seed before drawing: seed 1 does not draw near zero', () => {
    // What `splitmix32` is there for. Four words taken straight from a seed of
    // 1 would be `[1, 0, 0, 0]`, and xoshiro started from three zero words
    // crawls: its first draws would all be small. This one's first is 23 of 256.
    expect(six(1).drawn[0]).toBe(23);
  });
});

describe('a draw', () => {
  it('lands inside the list, every time', () => {
    const ten = Array.from({ length: 10 }, (_, n) => n);
    let draws = drawsFrom(2026);
    for (let n = 0; n < 500; n += 1) {
      const got = pick(draws, ten);
      expect(ten).toContain(got.chosen);
      draws = got.draws;
    }
  });

  it('reaches every square of a list of ten within five hundred draws', () => {
    // A generator that always answered 3 would pass every test above. This one
    // would fail it.
    const ten = Array.from({ length: 10 }, (_, n) => n);
    const seen = new Set<number>();
    let draws = drawsFrom(2026);
    for (let n = 0; n < 500; n += 1) {
      const got = pick(draws, ten);
      seen.add(got.chosen as number);
      draws = got.draws;
    }
    expect(seen.size).toBe(ten.length);
  });

  it('takes the only one there is, and still counts the draw', () => {
    expect(pick(drawsFrom(42), ['c5'])).toEqual({ chosen: 'c5', draws: { seed: 42, made: 1 } });
  });
});

describe('nothing to pick from', () => {
  it('draws nothing, and does not count a draw', () => {
    // The corpse walled in on every side: no free square for a spore. Nothing
    // grows, and the sequence has not moved — so the next real draw is the one
    // it would have been.
    const draws = drawsFrom(42);
    expect(pick(draws, [])).toEqual({ draws });
  });

  it('leaves the next draw where it was', () => {
    const nothing = pick(drawsFrom(42), []);
    expect(pick(nothing.draws, BYTES).chosen).toBe(SIX_DRAWS[42]?.[0]);
  });
});

describe('a match handed no seed', () => {
  it('starts at nothing drawn, from the unseeded seed', () => {
    expect(drawsFrom()).toEqual({ seed: UNSEEDED, made: NOTHING_DRAWN });
  });

  it('plays the sequence of seed zero — the same one every time', () => {
    expect(six(UNSEEDED).drawn).toEqual(SIX_DRAWS[0]);
  });
});
