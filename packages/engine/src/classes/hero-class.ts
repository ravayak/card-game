/**
 * The classes of hero, and what each one changes — as **hooks**, never as
 * `if (class === …)` in the engine (ADR-05, the variants of scalachess).
 *
 * A hook is a question the engine asks about the hero's step; a class answers
 * it, and **a trait is never activated**: it only changes what is allowed to
 * that hero, which is the rule of `Docs/interface.md`.
 *
 * **Six hooks, for the four traits that touch the step** (story 3.17): the
 * Thief swaps places with a friend beside him, the Warrior ends his move on a
 * square the enemy holds **and his charge brings his blow**, the Mage steps
 * two squares and no ground holds him, the Hunter walks a second time for
 * nothing. The two left — the Priest's blessing and the Druid's free walk
 * through woods — touch neither the step nor the blow, and wait for story
 * 3.18.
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

/**
 * **What the Druid's woods are called.** A name, like a card's, and the engine
 * never reads it — it only compares it to what a terrain says it is called
 * (ADR-05, story 3.16). It is the same word the Druid's own cards print, in
 * `packages/cards/grove/1.json`, `hardwood/1.json` and `awaken/1.json` — one
 * folder per card since story 4.1.4.
 */
const WOOD = 'wood';

/** One square, which is how far every hero but one steps. */
const ONE_SQUARE = 1;
/** Two, for the Mage — measured against the mate: at three he would be unmatable (3.17). */
const TWO_SQUARES = 2;

export type Hooks = {
  /** The hero may end his move on a square the enemy controls — the Warrior's charge. He is still in check there. */
  readonly endsOnControlled: boolean;
  /**
   * That charge **buys the blow with it** (3.17): one activation for the step
   * and the strike. Without it the Warrior charges, his turn ends, he is in
   * check, and he dies — so the charge served only to kill him.
   */
  readonly chargeCarriesItsBlow: boolean;
  /** The hero may step onto a friend's square: the two swap places — the Thief. Never onto a controlled one. */
  readonly swapsWithFriend: boolean;
  /**
   * **How far his own step reaches** — one square for everybody, **two** for
   * the Mage, who teleports instead of walking (3.17).
   *
   * It is counted the way a hero walks, so two squares is the whole
   * five-by-five block and not a star of 2: 24 squares in the middle of the
   * board, 14 on an edge, 8 in a corner. Those are the numbers the mate is
   * read against, which is why three was refused — at three he would have 48
   * ways out in the middle, and nobody could ever mate him.
   *
   * ⚠️ **Nothing is ever on the way**, whatever the number: a hero's step is
   * read as pure geometry (`within`), so only the square he lands on counts —
   * free, and not held, like for anybody. A wall of bodies does not hold the
   * Mage, and he walks out of a ring of his own men (settled 2026-10-17).
   *
   * *(A `jumps` flag stood here for a day. It was read by nobody — the jump
   * falls out of the geometry — so a class could have said `jumps: false` and
   * jumped anyway. A word that no rule reads is a word that lies; review
   * 3.17, major 4.)*
   */
  readonly stepsUpTo: number;
  /**
   * **The ground never holds him back.** A square that is dear to leave — mud,
   * a marsh — keeps an ordinary piece there for several turns (PRD 3.1). It
   * keeps the Mage for none: he does not leave, he dematerialises.
   */
  readonly groundNeverHolds: boolean;
  /**
   * **A second step in the turn, free**, and only if it takes him strictly
   * further from **every** enemy — the Hunter. It is an ordinary step in every
   * other way, so dear ground holds him exactly as it holds the others.
   */
  readonly walksAgainAway: boolean;
  /**
   * **A terrain of this name never holds him back** — the Druid and his woods
   * (3.18). He plants them with his own cards, and he is the only one who
   * walks out of them for nothing.
   *
   * ⚠️ **The name comes from the data, never from the engine** (ADR-05): the
   * engine compares this word to what a terrain is called without knowing what
   * either means, exactly as it compares the colour of a crystal. Absent, every
   * terrain holds him like anybody.
   *
   * It is not `groundNeverHolds`, which is the Mage's and says *no ground at
   * all*: one is a consequence of teleporting, the other is one named terrain.
   */
  readonly walksFreelyIn?: string;
  /**
   * **His neighbours are blessed** — the Priest (3.18). Every friendly minion
   * beside him gets:
   *
   * - **one more armour token**, and the first blow takes it. ⚠️ **It never
   *   comes back**: *« on ne peut pas rendre un minion immortel »* — if it did,
   *   stepping away from the Priest and back would buy it again. So the engine
   *   remembers who has spent it, in `Match.blessingSpent`.
   * - **one more token taken by its own blow** — two instead of one. That half
   *   IS a plain aura: read again every time, written nowhere, gone the moment
   *   it leaves his side or he dies.
   *
   * ⚠️ *« +1 attaque »* means nothing on its own in this game — there is no
   * damage and no hit points. It means that one thing and no other.
   */
  readonly blesses: boolean;
};

/**
 * **Whether the ground under him holds this hero back** — the one question
 * both `move` and `canLeave` ask, so that they can never answer it differently
 * (3.18). A hero the ground does not hold leaves a dear square for one
 * activation, like an ordinary one.
 */
export function groundHolds(hero: { readonly heroClass?: HeroClassId }, terrain: string | undefined): boolean {
  const hooks = hooksOf(hero);
  if (hooks.groundNeverHolds) return false;
  return terrain === undefined || terrain !== hooks.walksFreelyIn;
}

/** The hero of no class, and every class whose trait is not a hook yet. */
export const NO_HOOKS: Hooks = Object.freeze({
  endsOnControlled: false,
  chargeCarriesItsBlow: false,
  swapsWithFriend: false,
  stepsUpTo: ONE_SQUARE,
  groundNeverHolds: false,
  walksAgainAway: false,
  blesses: false,
});

export const HOOKS_OF: Readonly<Record<HeroClassId, Hooks>> = Object.freeze({
  // He charges, and the charge brings his blow along.
  [WARRIOR]: { ...NO_HOOKS, endsOnControlled: true, chargeCarriesItsBlow: true },
  // He teleports: two squares, over everything, and no ground holds him.
  [MAGE]: { ...NO_HOOKS, stepsUpTo: TWO_SQUARES, groundNeverHolds: true },
  // A second step, free, as long as it takes him away from every enemy.
  [HUNTER]: { ...NO_HOOKS, walksAgainAway: true },
  [THIEF]: { ...NO_HOOKS, swapsWithFriend: true },
  // His neighbours carry one more token, and their blow takes one more.
  [PRIEST]: { ...NO_HOOKS, blesses: true },
  // No wood holds him: he plants them, and he is the only one to cross them free.
  [DRUID]: { ...NO_HOOKS, walksFreelyIn: WOOD },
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
/**
 * **It poisons the piece**: it dies on its own next turn, and armour does not
 * save it — the Thief (3.18). The one blow whose answer comes a turn late, and
 * the one death nobody can prevent: killing the Thief changes nothing, because
 * the poison is laid and dated and does not remember who laid it.
 */
export const POISONS = 'poisons';
export const POWER_KINDS = Object.freeze([KILLS, SLEEPS, ROOTS, POISONS] as const);
export type PowerKind = (typeof POWER_KINDS)[number];

/** A hero's blow reaches one piece, the Warrior's two. */
const ONE_PIECE = 1;
const TWO_PIECES = 2;

/**
 * How long a blow that does not kill holds — **SETTLED by the user 2026-10-17**:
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
 * **All six are wired since story 3.18**, the Thief last: the change that
 * kills at its date is what he was waiting for.
 */
export const POWER_OF: Readonly<Record<HeroClassId, Power | undefined>> = Object.freeze({
  // He sweeps: one blow, two of his eight neighbours, and he chooses which.
  [WARRIOR]: { reaches: { shape: 'star', range: 1 }, does: KILLS, pieces: TWO_PIECES },
  // A projectile, and he has nothing to aim — that is what separates him from
  // the Hunter, who pays an activation to turn his bow.
  [MAGE]: { reaches: { shape: 'star', range: 2 }, does: KILLS, pieces: ONE_PIECE },
  // A bow: far, but down one line, and turning it costs an activation.
  [HUNTER]: { reaches: { shape: 'ray', range: 4 }, does: KILLS, pieces: ONE_PIECE },
  // He poisons: one piece, dead on its own next turn, and armour is no help.
  [THIEF]: { reaches: { shape: 'star', range: 1 }, does: POISONS, pieces: ONE_PIECE, holds: MISSES_ONE_TURN },
  // He does not kill: he puts to sleep. The strongest of the two, so the
  // shortest reach.
  [PRIEST]: { reaches: { shape: 'star', range: 1 }, does: SLEEPS, pieces: ONE_PIECE, holds: MISSES_ONE_TURN },
  // He does not kill: he roots. The weakest of the two, so the longest reach.
  [DRUID]: { reaches: { shape: 'star', range: 2 }, does: ROOTS, pieces: ONE_PIECE, holds: MISSES_ONE_TURN },
});

/**
 * **What a piece is: it strikes at arm's length, it shoots, or it casts.**
 *
 * Three words and no more (story 4.9, settled by the user on 2026-12-10:
 * « archer mage frappeur? »). A Pavise is not a fourth kind — it reaches
 * nothing because it prints no coverage, which is a different statement.
 */
export const MELEE = 'melee';
export const SHOOTER = 'shooter';
export const CASTER = 'caster';

/** Every kind there is. */
export const PIECE_KINDS = Object.freeze([MELEE, SHOOTER, CASTER] as const);
export type PieceKind = (typeof PIECE_KINDS)[number];

/**
 * **What each hero class is** — one word each, never a list.
 *
 * The Priest and the Druid were `caster` **and** `melee` for an hour on
 * 2026-12-10, before the user closed it: « bon tu sais quoi on facilite les
 * choses, druide et prêtre lanceurs de sorts également c'est réglé ». So no
 * hero is of two kinds, and this is a word, not a list.
 *
 * ⚠️ **Why a class and not a range.** The Priest casts at range **1** — the
 * shortest reach of the six, because his power is the strongest. A rule that
 * read the range would refuse him the ground's bonus, which is the opposite of
 * what was settled: « il gagne 1 case de portée telle que la règle l'édicte
 * comme tous les lanceurs de sorts ». The Thief, also reach 1, gets nothing:
 * « non c'est un frappeur à la base ».
 *
 * ⚠️ **Three of the six are a reading of mine, not his words** — Mage, Hunter
 * and Warrior, put to him on 2026-12-10 with « je les prends, corrige-moi si
 * je me trompe ». See STORY-4.9.
 */
export const KIND_OF: Readonly<Record<HeroClassId, PieceKind>> = Object.freeze({
  [WARRIOR]: MELEE,
  [THIEF]: MELEE,
  [HUNTER]: SHOOTER,
  [MAGE]: CASTER,
  [PRIEST]: CASTER,
  [DRUID]: CASTER,
});

/** What this hero is, or nothing when he carries no class. */
export function kindOf(hero: { readonly heroClass?: HeroClassId }): PieceKind | undefined {
  return hero.heroClass === undefined ? undefined : KIND_OF[hero.heroClass];
}

/** What this hero strikes with, and therefore what he holds. Nothing without a class. */
export function powerOf(hero: { readonly heroClass?: HeroClassId }): Power | undefined {
  return hero.heroClass === undefined ? undefined : POWER_OF[hero.heroClass];
}
