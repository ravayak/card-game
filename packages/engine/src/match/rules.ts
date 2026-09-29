/**
 * The numbers a match is played with — handed in, never written in the engine.
 *
 * ADR-04: every figure that tunes the game lives in configuration, so that it
 * can change without a line of code changing. ADR-17: the engine knows the
 * **list** of colours and nothing about them — adding one must cost nothing
 * here. This is the whole configuration since story 2.8: what is not here is
 * geometry (the eight files), data (the cards, the terrain) or the shape of a
 * rule (one activation, one target, one death). The values the PRD gives live
 * in `packages/rules/default.json`, which the engine never reads: it is handed
 * them. To change them during a match: `withRules`.
 */
import { HOME_ZONE_MAX_DEPTH } from '../board';

/** A colour is whatever the rules list. The engine never names one. */
export type Color = string;

export type Rules = {
  /** The colours a crystal may take. `['white', 'black', 'green']` today. */
  readonly colors: readonly Color[];
  /**
   * Above this many crystals, the start of a turn gains none — PRD 8.1 says 10.
   * A cap on the natural gain, not on what a camp may own: a card effect may
   * push a camp above it (PRD 8.1, Epic 3).
   */
  readonly crystalCap: number;
  /** How many activations a camp gets each turn — PRD 8.2 says 2. */
  readonly activationsPerTurn: number;
  /** How many cards a camp draws at the start of its turn — PRD 7.3 says 1. */
  readonly drawPerTurn: number;
  /**
   * The points a hero spends walking — PRD 5 says one. He always walks ONE
   * square (2.3); his points say what a dear square costs him: a marsh at two
   * takes two activations from a hero with one point, one from a hero with two.
   */
  readonly heroSpeed: number;
  /**
   * The longest range a card may print — PRD 4.1 says 4, with its reason: a
   * shooter at the back of his own camp would hold a whole file on turn one.
   * Checked when a card is bought at setup, and by `problemsWith`; the ground's
   * bonus comes on top, a hill is a hill, and a card that gives range goes above
   * it too (3.2).
   *
   * **Left out: no cap at all** (settled 2026-09-28 — nothing should be capped
   * that cannot be un-capped). A hero who shoots from one end of the board to
   * the other is then a card like any other.
   */
  readonly maxRange?: number;
  /** How many ranks deep a camp's home zone goes — PRD 3 says two: ranks 1-2, ranks 7-8. */
  readonly homeZoneDepth: number;
  /** The generic (grey) crystals each camp spends on its army before turn one — PRD 7.2 says 18, to be tuned. */
  readonly genericCrystals: number;
  /** How many cards of its deck a camp starts with — PRD 7.3 says 4. */
  readonly handSize: number;
  /** How many units a camp may field at once, hero included — PRD 6: not settled; absent means no cap. */
  readonly unitCap?: number;
  /**
   * After this many full turns without any accepted attack, the match is a
   * draw — chess's fifty-move rule, automatic (PRD 4.4 says 50). Absent means
   * no such draw.
   */
  readonly drawAfterTurnsWithoutAttack?: number;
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
    ['drawPerTurn', rules.drawPerTurn],
    ['genericCrystals', rules.genericCrystals],
    ['handSize', rules.handSize],
    ['heroSpeed', rules.heroSpeed],
  ] as const) {
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError(`rules.${name} is ${value}: expected a whole number, zero or more`);
    }
  }
  // A range of zero would print a card that reaches nothing; there is a shape
  // for that, `nothing`. Left out, there is no cap — and nothing to check.
  if (rules.maxRange !== undefined && (!Number.isInteger(rules.maxRange) || rules.maxRange < 1)) {
    throw new RangeError(`rules.maxRange is ${rules.maxRange}: expected a whole number, one or more`);
  }
  if (!Number.isInteger(rules.homeZoneDepth) || rules.homeZoneDepth < 1 || rules.homeZoneDepth > HOME_ZONE_MAX_DEPTH) {
    throw new RangeError(
      `rules.homeZoneDepth is ${rules.homeZoneDepth}: expected a whole number from 1 to ${HOME_ZONE_MAX_DEPTH} — deeper, the two camps would meet`,
    );
  }
  // A cap that leaves no room for the hero is not a cap, it is a match nobody can start.
  if (rules.unitCap !== undefined && (!Number.isInteger(rules.unitCap) || rules.unitCap < 1)) {
    throw new RangeError(`rules.unitCap is ${rules.unitCap}: expected a whole number, one or more — or nothing, for no cap`);
  }
  const quiet = rules.drawAfterTurnsWithoutAttack;
  if (quiet !== undefined && (!Number.isInteger(quiet) || quiet < 1)) {
    throw new RangeError(
      `rules.drawAfterTurnsWithoutAttack is ${quiet}: expected a whole number, one or more — or nothing, for no such draw`,
    );
  }
}
