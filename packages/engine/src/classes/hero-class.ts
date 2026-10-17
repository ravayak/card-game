/**
 * The classes of hero, and what each one changes — as **hooks**, never as
 * `if (class === …)` in the engine (ADR-05, the variants of scalachess).
 *
 * A hook is a question the engine asks about the hero's step; a class answers
 * it. Two hooks today, because two traits touch the step (PRD 5.1): the Thief
 * swaps places with a friend next to him, the Warrior may end his move on a
 * square the enemy controls. The other traits will come as hooks too, with
 * what they touch — the Mage's own walls (a card), the Hunter's push and the
 * Warrior's immunity to it (a card), the Priest's consecrated square (a
 * death), the Druid's sprout (a summon).
 *
 * ⚠️ **It imports one TYPE and nothing else** — `Coverage`, which says what a
 * shape and a range are (3.13). A power is a reach, and a reach is a board
 * word.
 *
 * **Why that is allowed where a value would not be.** A type import is erased
 * at build time: nothing of `board/` is loaded here, and no cycle can exist.
 * What the rule protects is the direction at runtime — the board reads the
 * classes, never the other way round — and that still holds.
 *
 * **Keeping the six powers in `board/` is impossible**: the table is keyed by
 * class, and naming a class outside this folder is what
 * `no-class-names.test.ts` forbids.
 *
 * ⚠️ **And the shapes below ARE written in clear** — `'star'`, `'ray'` —, which
 * `.claude/rules/language.md` forbids everywhere else. The reason, and it is
 * the only one: `STAR` and `RAY` are **values**, and importing a value from
 * `board/` here would be a real cycle at run time, since `board/control.ts`
 * imports `powerOf` from this very folder. Declaring second names for them in
 * `classes/` would be worse — two words for one concept, which the same rule
 * forbids. The type still checks them: `Coverage['shape']` refuses anything
 * that is not one of the six. *(An earlier version of this comment claimed
 * the opposite — that writing the shape in clear had been ruled out. It said
 * the reverse of its own code; corrected at the review of 3.13.)*
 */
import type { Coverage } from '../board';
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

/**
 * **What a hero's blow does** (3.13). Three of the six kill; two take something
 * away instead, and neither of those can ever finish off a hero by a blow.
 */
export const KILLS = 'kills';
/** It puts the piece to sleep — it neither walks nor strikes, **and it holds nothing**. The Priest. */
export const SLEEPS = 'sleeps';
/** It roots the piece — it cannot walk, and **nothing else**: it still strikes, and still holds. The Druid. */
export const ROOTS = 'roots';
export const POWER_KINDS = Object.freeze([KILLS, SLEEPS, ROOTS] as const);
export type PowerKind = (typeof POWER_KINDS)[number];

/** A hero's blow reaches one piece, the Warrior's two. */
const ONE_PIECE = 1;
const TWO_PIECES = 2;

/**
 * How long a blow that does not kill holds — **ACTÉ by the user 2026-10-17**:
 * *the piece misses one turn*. In hand-overs, which is what the engine counts,
 * that is **two**: the one its bearer is playing, and the whole turn facing it.
 *
 * It is the smallest number that does anything at all: at one, the sleep would
 * be over before the other camp ever played.
 *
 * ⚠️ **Say it in turns to a player, never in hand-overs.** A hand-over is a
 * word of the engine; `Docs/classes/` says « un tour », which is the same fact.
 */
const MISSES_ONE_TURN = 2;

/**
 * **The power of a class** (3.13) — what the hero does when the player picks
 * him and makes him attack. It costs one activation, like a step.
 *
 * ⚠️ **`reaches` is also what the hero HOLDS.** A hero holds exactly what his
 * power can strike, like a king in chess — no more, no less *(settled by the
 * user 2026-10-15, replacing the PRD line of 2026-09-19 which gave him
 * nothing)*. So this one field answers two questions at once, and that is why
 * each range is a balancing number: it says how far he strikes, **and** how
 * many squares he closes to the hero facing him.
 */
/** A blow that does not kill: it leaves something on the piece, so it has a date. */
export type Lasting = Exclude<PowerKind, typeof KILLS>;

/**
 * Two shapes and not one optional field: **a death needs no date, and a blow
 * that leaves something always has one**. Written as a choice between the two,
 * the compiler refuses a sleep with no duration and refuses to read a duration
 * off a kill — where `holds?: number` would have let both through.
 */
export type Power =
  | {
      readonly reaches: Coverage;
      readonly does: typeof KILLS;
      /** How many pieces one blow touches. One everywhere, **two** for the Warrior. */
      readonly pieces: number;
    }
  | {
      readonly reaches: Coverage;
      readonly does: Lasting;
      readonly pieces: number;
      /** How many hand-overs what it leaves behind holds. */
      readonly holds: number;
    };

/**
 * The six, as the user settled them on the 2026-10-15. Every number here is
 * data: changing one changes the game and touches no rule.
 *
 * ⚠️ **The Thief has none yet.** His reach is settled — his eight neighbours —
 * but what his blow *does* is to **poison**: the piece dies on his next turn,
 * and armour does not save it. A change that kills at its date does not exist
 * in the engine, so it waits for story 3.17. Until then a Thief hero holds
 * nothing and cannot strike, and he is out of the MVP anyway.
 */
export const POWER_OF: Readonly<Record<HeroClassId, Power | undefined>> = Object.freeze({
  // He sweeps: one blow, two of his eight neighbours, and he chooses which.
  [WARRIOR]: { reaches: { shape: 'star', range: 1 }, does: KILLS, pieces: TWO_PIECES },
  // A projectile, and he has nothing to aim — that is what separates him from
  // the Hunter, who pays an activation to turn his bow.
  [MAGE]: { reaches: { shape: 'star', range: 2 }, does: KILLS, pieces: ONE_PIECE },
  // A bow: far, but down one line, and turning it costs an activation.
  [HUNTER]: { reaches: { shape: 'ray', range: 4 }, does: KILLS, pieces: ONE_PIECE },
  [THIEF]: undefined,
  // He does not kill: he puts to sleep. The strongest of the two, so the
  // shortest reach.
  [PRIEST]: { reaches: { shape: 'star', range: 1 }, does: SLEEPS, pieces: ONE_PIECE, holds: MISSES_ONE_TURN },
  // He does not kill: he roots. The weakest of the two, so the longest reach.
  [DRUID]: { reaches: { shape: 'star', range: 2 }, does: ROOTS, pieces: ONE_PIECE, holds: MISSES_ONE_TURN },
});

/** What this hero strikes with, and therefore what he holds. Nothing without a class. */
export function powerOf(hero: { readonly heroClass?: HeroClassId }): Power | undefined {
  return hero.heroClass === undefined ? undefined : POWER_OF[hero.heroClass];
}
