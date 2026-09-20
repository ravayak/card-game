/**
 * The classes of hero, and what each one changes — as **hooks**, never as
 * `if (class === …)` in the engine (ADR-04, the variants of scalachess).
 *
 * A hook is a question the engine asks about the hero's step; a class answers
 * it. Two hooks today, because two traits touch the step (PRD 5.1): the Thief
 * swaps places with a friend next to him, the Warrior may end his move on a
 * square the enemy controls. The other traits will come as hooks too, with
 * what they touch — the Mage's own walls (a card), the Hunter's push and the
 * Warrior's immunity to it (a card), the Priest's consecrated square (a
 * death), the Druid's sprout (a summon).
 *
 * This folder depends on nothing: the board reads it, the match reads it.
 */
export const WARRIOR = 'warrior';
export const MAGE = 'mage';
export const HUNTER = 'hunter';
export const THIEF = 'thief';
export const PRIEST = 'priest';
export const DRUID = 'druid';

/** Every class there is (PRD 9), whether or not it has a trait wired yet. */
export const HERO_CLASSES = Object.freeze([WARRIOR, MAGE, HUNTER, THIEF, PRIEST, DRUID] as const);
export type HeroClassId = (typeof HERO_CLASSES)[number];

export type Hooks = {
  /** The hero may end his move on a square the enemy controls — the Warrior's charge. He is still in check there. */
  readonly endsOnControlled: boolean;
  /** The hero may step onto a friend's square: the two swap places — the Thief. Never onto a controlled one. */
  readonly swapsWithFriend: boolean;
};

/** The hero of no class, and every class whose trait is not a hook yet. */
export const NO_HOOKS: Hooks = Object.freeze({ endsOnControlled: false, swapsWithFriend: false });

export const HOOKS_OF: Readonly<Record<HeroClassId, Hooks>> = Object.freeze({
  [WARRIOR]: { ...NO_HOOKS, endsOnControlled: true },
  [MAGE]: NO_HOOKS,
  [HUNTER]: NO_HOOKS,
  [THIEF]: { ...NO_HOOKS, swapsWithFriend: true },
  [PRIEST]: NO_HOOKS,
  [DRUID]: NO_HOOKS,
});

/** What this hero's class lets him do with his step — nothing special without a class. */
export function hooksOf(hero: { readonly heroClass?: HeroClassId }): Hooks {
  return hero.heroClass === undefined ? NO_HOOKS : HOOKS_OF[hero.heroClass];
}
