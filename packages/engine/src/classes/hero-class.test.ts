import { describe, expect, it } from 'vitest';

import { HERO_CLASSES, HOOKS_OF, hooksOf, kindOf, NO_HOOKS } from './hero-class';

describe('the classes of hero', () => {
  it('are exactly these six, in clear', () => {
    expect([...HERO_CLASSES]).toEqual(['warrior', 'mage', 'hunter', 'thief', 'priest', 'druid']);
  });

  /**
   * **The eight hooks, written out for the six classes.** Each value is in
   * clear here: reading `NO_HOOKS` to build the expectation would compare the
   * table to itself and prove nothing.
   */
  it('answer the eight hooks — each class says yes to what its trait is, no to the rest', () => {
    const nobody = {
      endsOnControlled: false,
      chargeCarriesItsBlow: false,
      swapsWithFriend: false,
      stepsUpTo: 1,
      groundNeverHolds: false,
      walksAgainAway: false,
      blesses: false,
    };

    expect(HOOKS_OF).toEqual({
      // He charges, and the charge brings his blow along.
      warrior: { ...nobody, endsOnControlled: true, chargeCarriesItsBlow: true },
      // He teleports two squares, over everything, and no ground holds him.
      mage: { ...nobody, stepsUpTo: 2, groundNeverHolds: true },
      // A second step, free, away from every enemy.
      hunter: { ...nobody, walksAgainAway: true },
      thief: { ...nobody, swapsWithFriend: true },
      // His neighbours carry one more token, and their blow takes one more.
      priest: { ...nobody, blesses: true },
      // No wood holds him — the one terrain his own cards plant.
      druid: { ...nobody, walksFreelyIn: 'wood' },
    });
    expect(NO_HOOKS).toEqual(nobody);
  });

  it('gives a hero his class’s hooks, and none to a hero without a class', () => {
    expect(hooksOf({ heroClass: 'thief' }).swapsWithFriend).toBe(true);
    expect(hooksOf({ heroClass: 'warrior' }).endsOnControlled).toBe(true);
    expect(hooksOf({ heroClass: 'mage' }).stepsUpTo).toBe(2);
    expect(hooksOf({ heroClass: 'hunter' }).walksAgainAway).toBe(true);
    expect(hooksOf({ heroClass: 'druid' }).walksFreelyIn).toBe('wood');
    expect(hooksOf({ heroClass: 'priest' }).blesses).toBe(true);

    // A hero of no class walks one square and does nothing special.
    expect(hooksOf({})).toEqual(NO_HOOKS);
    expect(hooksOf({}).stepsUpTo).toBe(1);
  });
});

describe('what a piece is — melee, shooter, caster (4.9)', () => {
  it('gives every class exactly one kind, and the six are written in clear', () => {
    // Written out, never read off `KIND_OF`: reading the table the engine
    // reads would prove nothing.
    expect(HERO_CLASSES.map((one) => kindOf({ heroClass: one }))).toEqual([
      'melee', // warrior
      'caster', // mage
      'shooter', // hunter
      'melee', // thief
      'caster', // priest
      'caster', // druid
    ]);
  });

  it('and nothing at all to a hero who carries no class', () => {
    // A hero with no class reaches nothing and is of no kind: the ground's
    // range has nobody to go to.
    expect(kindOf({})).toBeUndefined();
  });
});
