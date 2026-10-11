/**
 * The engine's own luck — ADR-18, and story 3.10.
 *
 * **Why the engine draws at all.** A spore that grows at every death, on a
 * square the player picks, is **one click a turn, every turn**, for a card
 * played once. So the engine picks the square. That is the only reason there is
 * luck here: a card draws when asking would cost a click a turn, and never
 * otherwise.
 *
 * **Two things that sound contradictory and are not.**
 *
 * | | |
 * |---|---|
 * | the **seed** | has to be **unpredictable** — it is what the opponent must not be able to guess |
 * | the **sequence** | has to be **perfectly reproducible** from the seed, or no match replays |
 *
 * `Math.random()` is therefore out: it takes no seed, so it makes a replay
 * impossible. And **the engine does not make the seed** — it imports nothing,
 * not even `crypto` (ADR-01). The screen, and tomorrow the server, hand one in
 * when the match is made; a server takes it from a cryptographic source.
 *
 * `play(match, action)` stays **deterministic**: the luck is in the match handed
 * in, not in the function.
 *
 * **The generator is `xoshiro128**`**, written out here — some fifteen lines, no
 * dependency — with the seed spread by `splitmix32` before the first draw, which
 * is how it is normally seeded: four words straight from one small number would
 * start the sequence in a corner.
 */

/**
 * What a match draws from: where its sequence starts, and how many draws have
 * been made.
 *
 * **Two numbers, and the second one is the whole trick.** The generator's state
 * is NOT kept here: it is worked out again from the seed each time, by stepping
 * `made` times. Keeping the state beside the count would be the same fact
 * written twice, and the story's own warning is about exactly that — *"le tirage
 * qui se décale"*: two readings that disagree, and every promise of a replay
 * gone. One number cannot disagree with itself.
 *
 * It costs `made` steps of a four-word shift-and-rotate per draw. A match makes
 * a few dozen draws, so the whole of a match's luck is a few thousand additions.
 */
export type Draws = {
  /** Handed in when the match is made — never changed afterwards. */
  readonly seed: number;
  /** How many draws this match has made. Said by the events that draw. */
  readonly made: number;
};

/** A match has drawn nothing before its first draw. */
export const NOTHING_DRAWN = 0;

/**
 * The seed of a match nobody gave one to.
 *
 * Such a match plays **the same sequence every time**, which is what a test
 * wants and what the screen must never do: a real match is handed a seed
 * nobody can guess.
 */
export const UNSEEDED = 0;

/** A match about to make its first draw from that seed. */
export function drawsFrom(seed: number = UNSEEDED): Draws {
  return { seed, made: NOTHING_DRAWN };
}

/** One of a list, drawn — and the count moved on, so the next draw is another one. */
export type Picked<T> = {
  /** Nothing when there was nothing to pick from. */
  readonly chosen?: T;
  readonly draws: Draws;
};

/**
 * One of that list, drawn.
 *
 * **An empty list draws nothing at all**, and the count does not move: no draw
 * was made, so none is counted. That is the case the story calls out — a corpse
 * walled in on all sides, with no free square for a spore. Nothing grows, and
 * something says so.
 *
 * A list of one still makes a draw. One rule — *one pick, one draw* — is worth
 * more than a saved step, because the rule is what a replay rests on.
 */
export function pick<T>(draws: Draws, among: readonly T[]): Picked<T> {
  if (among.length === 0) return { draws };

  const at = Math.floor((wordAt(draws.seed, draws.made) / WORDS) * among.length);
  return { chosen: among[at] as T, draws: { ...draws, made: draws.made + 1 } };
}

/** How many values a 32-bit word takes — what a draw is divided by to land in [0, 1). */
const WORDS = 0x1_0000_0000;

/** The four words the generator carries. */
type State = readonly [number, number, number, number];

/**
 * The value of draw number `n` of that seed — `0` being the first.
 *
 * Worked out from the seed every time, which is what makes two readings of the
 * same match agree by construction.
 */
function wordAt(seed: number, n: number): number {
  let state = spread(seed);
  let value = 0;
  for (let step = 0; step <= n; step += 1) {
    const turned = next(state);
    value = turned.value;
    state = turned.state;
  }
  return value;
}

/**
 * `splitmix32`: one small number spread over the four words the generator wants.
 *
 * Without it, a seed of 1 would give `[1, 0, 0, 0]`, and `xoshiro` started from
 * three zero words takes thousands of steps to look like anything.
 */
function spread(seed: number): State {
  let x = seed >>> 0;
  const word = (): number => {
    x = (x + 0x9e37_79b9) >>> 0;
    let z = x;
    z = Math.imul(z ^ (z >>> 16), 0x21f0_aaad) >>> 0;
    z = Math.imul(z ^ (z >>> 15), 0x735a_2d97) >>> 0;
    return (z ^ (z >>> 15)) >>> 0;
  };
  return [word(), word(), word(), word()];
}

/**
 * One step of `xoshiro128**` — the value it gives, and the state after.
 *
 * Written in the order the reference implementation writes it: the words are
 * mixed one after another, and three of the six lines read a word the line
 * before it has just changed. Reordering them gives a different generator that
 * still looks random, which is the kind of mistake nothing catches — so the
 * sequence of a known seed is pinned by a test, against a second implementation.
 *
 * ⚠️ **Some of the six lines may be swapped without changing a thing**, and no
 * test can say otherwise. **Measured** (2026-10-10, review 3.10, finding 9), by
 * running all 24 orders of the four mixing lines against a known seed: **4 of
 * the 24 give the very same sequence.** They are the two pairs, each of which
 * commutes within itself because neither line reads what the other writes:
 *
 *   - `s2 ^= s0` and `s3 ^= s1`;
 *   - `s1 ^= s2` and `s0 ^= s3`.
 *
 * **Swapping the pairs themselves does not commute**: the last two read what the
 * first two have just written, and the remaining 20 orders all give a different
 * generator. So no test can pin the order *inside* a pair, and the order
 * *between* the pairs is pinned by the sequence of a known seed, which is held
 * against a second implementation. Written here so the next person does not go
 * looking for the test that cannot exist.
 */
function next(state: State): { readonly value: number; readonly state: State } {
  let [s0, s1, s2, s3] = state;

  const value = Math.imul(rotl(Math.imul(s1, 5) >>> 0, 7), 9) >>> 0;
  const t = (s1 << 9) >>> 0;
  s2 = (s2 ^ s0) >>> 0;
  s3 = (s3 ^ s1) >>> 0;
  s1 = (s1 ^ s2) >>> 0;
  s0 = (s0 ^ s3) >>> 0;
  s2 = (s2 ^ t) >>> 0;
  s3 = rotl(s3, 11);

  return { value, state: [s0, s1, s2, s3] };
}

/** A 32-bit word turned left — the bits that fall off one end come back on the other. */
function rotl(word: number, by: number): number {
  return ((word << by) | (word >>> (WORD_BITS - by))) >>> 0;
}

const WORD_BITS = 32;
