import { describe, expect, it } from 'vitest';

import { HERO_CLASSES, HOOKS_OF, NO_HOOKS, hooksOf } from './hero-class';

describe('the classes of hero', () => {
  it('are exactly these six, in clear', () => {
    expect([...HERO_CLASSES]).toEqual(['warrior', 'mage', 'hunter', 'thief', 'priest', 'druid']);
  });

  it('answer the two hooks — two of them yes to one, the rest no to both', () => {
    expect(HOOKS_OF).toEqual({
      warrior: { endsOnControlled: true, swapsWithFriend: false },
      mage: { endsOnControlled: false, swapsWithFriend: false },
      hunter: { endsOnControlled: false, swapsWithFriend: false },
      thief: { endsOnControlled: false, swapsWithFriend: true },
      priest: { endsOnControlled: false, swapsWithFriend: false },
      druid: { endsOnControlled: false, swapsWithFriend: false },
    });
    expect(NO_HOOKS).toEqual({ endsOnControlled: false, swapsWithFriend: false });
  });

  it('gives a hero his class’s hooks, and none to a hero without a class', () => {
    expect(hooksOf({ heroClass: 'thief' })).toEqual({ endsOnControlled: false, swapsWithFriend: true });
    expect(hooksOf({ heroClass: 'warrior' })).toEqual({ endsOnControlled: true, swapsWithFriend: false });
    expect(hooksOf({})).toEqual({ endsOnControlled: false, swapsWithFriend: false });
  });
});
