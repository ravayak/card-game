/**
 * The numbers a match is played with — handed in, never written in the engine.
 *
 * ADR-04: every figure that tunes the game lives in configuration, so that it
 * can change without a line of code changing. ADR-17: the engine knows the
 * **list** of colours and nothing about them — adding one must cost nothing
 * here. Story 2.8 will make this the whole configuration; it starts with what
 * story 2.2 needs.
 */

/** A colour is whatever the rules list. The engine never names one. */
export type Color = string;

export type Rules = {
  /** The colours a crystal may take. `['white', 'black', 'green']` today. */
  readonly colors: readonly Color[];
  /** How many crystals a camp may own at most — PRD 8.1 says 10. */
  readonly crystalCap: number;
  /** How many activations a camp gets each turn — PRD 8.2 says 2. */
  readonly activationsPerTurn: number;
};

/** Rules that cannot be played with are a mistake of the caller, not a refusal. */
export function assertRules(rules: Rules): void {
  if (rules.colors.length === 0) {
    throw new RangeError('rules need at least one colour: a crystal has to take one');
  }
  if (new Set(rules.colors).size !== rules.colors.length) {
    throw new RangeError(`rules list a colour twice: ${rules.colors.join(', ')}`);
  }
  for (const [name, value] of [
    ['crystalCap', rules.crystalCap],
    ['activationsPerTurn', rules.activationsPerTurn],
  ] as const) {
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError(`rules.${name} is ${value}: expected a whole number, zero or more`);
    }
  }
}
