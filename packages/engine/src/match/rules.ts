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
import { HOME_ZONE_MAX_DEPTH, RANK_COUNT, isTerrainName } from '../board';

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
  /**
   * **The last resort**: how many waves of reactions one action may set off
   * (3.10; settled 2026-10-10 after the study of the reaction loop).
   *
   * One action's own events are the first wave; what the reactions of a wave do
   * makes the next one. **What really stops a run of reactions is the guard**,
   * not this number: a card does not react, within one move, to what its own
   * reaction led to (`match/triggers.ts`). This is here for the case the guard
   * does not cover — two cards feeding each other, or a card that waives the
   * guard — and the study found no proof that such a run always ends on its own.
   * That is why it is **not optional**: without it the engine could hang.
   *
   * The PRD's value is **64**, the number of squares: the only quantity of the
   * game that naturally bounds a run of reactions that *grows*, since each piece
   * added takes a free square. With the guard in place it should never be
   * reached; reaching it is said all the same, by `cascadeStopped`.
   */
  readonly cascadeCap: number;
  /**
   * The ranks a **sheltering** square may fall on, counted from a camp's own end
   * of the board (3.10, PRD 3.1) — **one is drawn, and it holds for both camps**
   * (settled 2026-10-11): rank 3 for the lower camp is rank 6 for the upper one,
   * the same rank from the other end.
   *
   * ⚠️ **The PRD's value is `[3]` since story 4.9** *(settled 2026-12-10:
   * « on la laisse au rang 3 alors de chaque côté mais pas rang 4 car elles
   * seraient trop proches de l'ennemi »)*. It was `[3, 4]` from 2026-10-10,
   * and rank 1-2 was asked for and dropped on the way: inside the home zone a
   * shelter is taken at turn zero rather than conquered, and a hero sitting
   * quietly in one is unstrikeable in his own camp from the first move — he has
   * to act out of it to be reachable at all (4.9), and nothing forces him to.
   *
   * ⚠️ **The rank is still drawn** — `sheltering()` calls `pick(draws, ranks)`
   * either way, so the draw is counted and the seed is eaten. With one value in
   * the list it has **nothing left to choose**, which is not the same thing:
   * `match/setup.test.ts`, *« leaves the match its draw, so a card drawing
   * later does not start over »*, pins `made: 3` — the rank, then one square
   * per camp *(corrected 2026-12-12: this named `packages/rules/default.test.ts`,
   * which holds no such test)*. The **square** is a real
   * choice, among the eight of that rank. `sheltering()` does not change: it is
   * the data that narrowed.
   *
   * **A list, not a range**: `[2, 5]` is a perfectly good pair of ranks and a
   * range could not say it.
   *
   * **Left out, or empty: none is placed**, which is every match whose board was
   * handed in whole.
   *
   * Named after the property and not after a terrain, like everything else here:
   * the engine knows `protects`, it has never heard of a fortress (ADR-05).
   */
  readonly shelterRanks?: readonly number[];
  /**
   * **What those two shelters are called** (3.16) — `fortress` in the rules the
   * PRD gives.
   *
   * They are the one terrain the engine lays itself, so they are the one it has
   * to name: without a name, no card that names a terrain could ever break one,
   * and a hero shut in a shelter would have no answer at all.
   *
   * **The word comes from here and from nowhere else.** Written as a constant
   * in the code it would be the first terrain name the engine knows by heart,
   * and ADR-05 would fall on the first day. Left out, the shelters are
   * anonymous and a Ram finds nothing to break.
   */
  readonly shelterName?: string;
  /**
   * **What a shelter adds to the range of whoever stands in it** (4.9) — `1` in
   * the rules the PRD gives.
   *
   * Settled by the user on 2026-12-10, in the same breath as the Watchtower:
   * *« il faut donner une case de portée en plus sur la forteresse au passage,
   * j'avais oublié (la créature est en hauteur elle bénéficie d'un avantage) »*.
   *
   * ⚠️ **It lives here and not in the engine** (ADR-04): `SHELTER`, the terrain
   * `setup.ts` lays, must not carry a number of its own — everything that is
   * tuned is tuned from the rules, like the rank and the name beside it.
   *
   * ⚠️ **And it only reaches what shoots or casts**, like any ground that gives
   * range (`board/control.ts`). A pikeman in a fortress gains nothing from it,
   * and loses his neighbours on top.
   *
   * **Left out: a shelter gives nothing**, which is what it did until 4.9.
   */
  readonly shelterRangeBonus?: number;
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
  // A bound of zero would mean no card ever reacts, which is a game where four
  // cards silently do nothing. There is no way to say "no bound": that is a
  // match that may never finish.
  if (!Number.isInteger(rules.cascadeCap) || rules.cascadeCap < 1) {
    throw new RangeError(`rules.cascadeCap is ${rules.cascadeCap}: expected a whole number, one or more`);
  }
  // A rank outside the board places nothing anywhere. Left out, nothing is
  // placed — and there is nothing to check.
  for (const rank of rules.shelterRanks ?? []) {
    if (!Number.isInteger(rank) || rank < 1 || rank > RANK_COUNT) {
      throw new RangeError(
        `rules.shelterRanks holds ${rank}: expected whole numbers from 1 to ${RANK_COUNT} — or nothing, for no sheltering square`,
      );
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
  // The engine writes this word onto the two shelters it lays, so a position
  // carries it — and a word a position cannot write back is a position that
  // cannot be read again (3.16). Left out, the shelters are anonymous.
  if (rules.shelterName !== undefined && !isTerrainName(rules.shelterName)) {
    throw new RangeError(
      `rules.shelterName is ${String(rules.shelterName)}: expected one word, letters, digits, "_", "." and "-" — or nothing, for anonymous shelters`,
    );
  }
  // A shelter that took range away would be a shelter nobody shoots from, and
  // `rangeBonus` already says that with a negative number anywhere else. Left
  // out, a shelter gives nothing — and there is nothing to check.
  const lift = rules.shelterRangeBonus;
  if (lift !== undefined && (!Number.isInteger(lift) || lift < 1)) {
    throw new RangeError(
      `rules.shelterRangeBonus is ${lift}: expected a whole number, one or more — or nothing, for a shelter that gives no range`,
    );
  }
  const quiet = rules.drawAfterTurnsWithoutAttack;
  if (quiet !== undefined && (!Number.isInteger(quiet) || quiet < 1)) {
    throw new RangeError(
      `rules.drawAfterTurnsWithoutAttack is ${quiet}: expected a whole number, one or more — or nothing, for no such draw`,
    );
  }
}
