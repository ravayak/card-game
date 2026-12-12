/**
 * What a card does — the *effect* of ADR-05, and nothing more than data here:
 * applying it changes a match, so it belongs to `match/spell.ts`. This file
 * holds the words and their shape, so that a card can be read without knowing
 * anything about a turn.
 *
 * An effect names the choices the player made **by their number**: the first
 * choice is 0. That is how "kill what you picked" and "put it down next to the
 * unit you picked first" are said without a word of their own.
 */
import { type ItemKind, type MovementBlock, type Shape } from '../board';
import { type Must, type Role, type Target, type What, type Whose } from './target';
// ⚠️ **`import type`, and not `import { type … }`** — the repo compiles with
// `verbatimModuleSyntax`, which keeps the second one as a real import at run
// time. `trigger.ts` already imports `KILL` from here, so that form closed a
// circle: `KILL` was `undefined` while `ITEM_TRIGGERS` was being built, the
// snare's effect had no name, and three tests of 3.10 broke (3.15).
import type { CardId } from './card';
import type { Trigger } from './trigger';

/** Put down the unit the card prints, on the chosen square — inert this turn (PRD 7.1). */
export const SUMMON = 'summon';
/** Put terrain on the chosen square — a watchtower, a wall of force. */
export const GROUND = 'ground';
/**
 * Lay a **case object** on the chosen square — the Hunter's snare (3.8). Not
 * `ground`: terrain is permanent and changes how a square is walked, seen and
 * shot through, while an object waits, acts once, and goes.
 *
 * It is **visible to both camps** *(acted 2026-09-26)*, so it is written in the
 * notation like everything else on the board.
 */
export const LAY = 'lay';
/**
 * **Take the terrain off the chosen square, at once and for good** (3.9) — the
 * answer to what grows and stays.
 *
 * Not `unground`, which is a **change that lasts**: the Force Wall lays its
 * ground and takes it away itself, at a date, on the sweep. `raze` is an act,
 * it happens when the card is played, and nothing comes back.
 *
 * **The effect is one, and belongs to nobody.** Each class dresses it its own
 * way — the red Mage burns, the black Druid rots — the way `summon` is called
 * "grow" by the Druid. The engine knows the act; the name and the price are
 * the card's business (ADR-05).
 */
export const RAZE = 'raze';
/**
 * **Lift a terrain into the creature the card prints** — the Druid's Awaken
 * turns a grove into a grove of walking trees (3.16).
 *
 * **One gesture, never two.** Written as `raze` then `summon` it does not work:
 * once the first has taken the woods away, nothing says any more where a tree
 * stood, and the second puts a creature on every free square of the zone. And
 * the other way round, with the summon first, a wood somebody stands in would
 * be destroyed with nothing rising from it — the player would read that as a
 * bug, and the card would quietly strip the shelter off whoever hid there.
 *
 * So the terrain goes **and** the creature lands, on the same square, in the
 * same breath — or nothing happens there at all (settled by the user,
 * 2026-10-12, on his own question: what about somebody standing in the wood?).
 *
 * Like `summon`, it demands a free square, and the validator refuses a card
 * that does not ask for one.
 */
export const RAISE = 'raise';
/**
 * **Give the chosen unit a token of armour** — the Priest's Anointing, the
 * Druid's Bark (3.11).
 *
 * A token is written **on the board**, exactly where a blow comes to take it
 * back: armour counts blows absorbed, never damage, and taking one does not
 * give anything back (PRD 6.2). So there is no modifier here and nothing
 * expires — a token lasts until somebody strikes.
 *
 * `count` is printed on the card: one for both cards named above, and nothing
 * forbids a card from giving two.
 */
export const ARMOR = 'armor';
/** Take the chosen unit off the board. */
export const KILL = 'kill';
/** Move the hero onto a chosen square without walking the way there. */
export const TELEPORT = 'teleport';
/** Push the chosen unit one square, straight away from where the range was counted. */
export const PUSH = 'push';
/** Exchange two chosen units. */
export const SWAP_PLACES = 'swapPlaces';
/**
 * Give activations to a unit of yours — the rarest resource there is (PRD 8.2).
 * The camp gets them to spend, and the unit named may act again even if it has
 * already walked this turn: that is what "offer an activation to a friendly
 * unit" means (the Herald, `Docs/cartes-communes.md`).
 */
export const GIVE_ACTIVATION = 'giveActivation';
/** Turn the chosen unit towards a direction — a shooter's pivot. */
export const FACE = 'face';
/**
 * Hold a change for a while, then let it go (3.2) — the Hunter's Eye, Dispel,
 * Frost Chains, the Force Wall. What it changes is a `Change` of `modifier.ts`;
 * the engine turns `turns` into a date.
 */
export const HOLD = 'hold';
/**
 * The card just drawn is **thrown away** and another is drawn — the Chamberlain
 * (3.7). It asks for no choice: there is one card to throw, the one that just
 * arrived, and the only other answer is to keep it.
 */
export const DISCARD = 'discard';
/**
 * **Lay a reaction that no piece carries** (3.15) — the Druid's Necrosis, Old
 * Stump and Cycle. What it listens for and what it does is a `Trigger`, the
 * same words a card prints on a unit; where it lives is the match, not the
 * board.
 *
 * **Where it acts from**, because `within` is measured from there and `from:
 * 'self'` counts from there — three answers, and the card gives one:
 *
 * | What the card prints | Where it acts from | What lets it go |
 * |---|---|---|
 * | `on`, a choice naming a **piece** | that piece's square | the piece leaving the board |
 * | `where`, a choice naming a **square** | that square | its `turns`, which it must print |
 * | neither | the camp's **hero** | its `turns`, or nothing at all |
 *
 * - *Nécrose* — `turns: 2`, nothing else: *« Jusqu'à ton prochain tour, chaque
 *   minion ennemi qui meurt… »*
 * - *Vieille souche* — `on`: *« Choisis une de tes créatures… tant que la
 *   créature vit »*
 * - *Cycle* — neither, and it lays a second one with `where`: *« une créature
 *   pousse sur sa case au début de ton prochain tour »*. A reaction laying a
 *   reaction is how a card remembers **a square** until later.
 */
export const WATCH = 'watch';

export const DOES = [
  SUMMON,
  GROUND,
  RAZE,
  RAISE,
  LAY,
  ARMOR,
  KILL,
  TELEPORT,
  PUSH,
  SWAP_PLACES,
  GIVE_ACTIVATION,
  FACE,
  HOLD,
  DISCARD,
  WATCH,
] as const;
export type Does = (typeof DOES)[number];

/** The hero of the side playing the card — the only unit an effect may name without a choice. */
export const OWN_HERO = 'hero';

/**
 * **What an effect touches around the square it was handed** — the *zone* of
 * story 3.11. The Druid's Bark gives a token to a whole three-by-three square;
 * his Grove turns every free neighbour of a minion into a wood.
 *
 * **The zone is on the EFFECT, not on the choice**, because the player clicks
 * **one** square and that is what the screen lights up. A choice that yielded
 * several squares would break the one thing everything else rests on — one
 * choice, one square, and an effect naming a choice by its number.
 *
 * **It carries its own words, and they are a choice's words.** The first
 * version of story 3.11 said the choice's conditions would filter the zone, and
 * that was wrong: Bark's choice is a *square*, so it carries no `whose`, and the
 * zone would have armoured the enemy. The Grove's choice is a *minion* while its
 * zone wants **empty** squares. **The two never speak of the same thing**: a
 * choice says what may be clicked, a zone says what the effect reaches.
 *
 * **Where it spreads from is implicit** — the square of the choice the effect
 * names — so it writes no `from`. And it carries no `sight`: an effect does not
 * travel to its square, it touches it. **Pure geometry**, stopping at no
 * obstacle; a card that wants a clear line says so on its **choice**.
 */
export type Zone = {
  /** A square of the zone, or whoever stands on it. */
  readonly what: What;
  /**
   * How it spreads — **`cross` or `star` only**. The other shapes read a
   * facing, and a card never prints one (3.6); the validator refuses them.
   */
  readonly shape: Shape;
  /** How far, in hero steps. The square of the choice is always in the zone. */
  readonly range: number;
  readonly whose?: Whose;
  readonly role?: Role;
  readonly must?: readonly Must[];
  /** Which terrain the square must carry — `wood` for a fire (3.16). A choice's word. */
  readonly name?: string;
};

export type Effect =
  /**
   * `card` — **the card whose unit is put down**, named (4.6). Left out, it is
   * the unit the card being played **prints**, which is what every summoning
   * did before.
   *
   * ⚠️ **It is what lets a creature exist as a card of its own.** The Tree
   * was printed inside the Awaken, with no id, no name and no file, so nothing
   * could name it — neither a second card that grows trees, nor the fire card
   * that must kill them (PRD §12). The named card must be in the match, which
   * is what `Card.brings` is for.
   *
   * `like` — **the number of a choice that designates a PIECE: a copy of it is
   * put down** (4.7). The Cycle, which brings back the green creature that just
   * died.
   *
   * ⚠️ **A copy is its card put down again**, and that is the whole trick: the
   * engine finds the card the designated piece was made from and summons that.
   * So the copy gets the armour its card **prints** and not the tokens the
   * original had left, a fresh id, and nothing of what it had lived through —
   * a poisoned creature does not come back poisoned. Without this, a copy
   * would have to be assembled from the piece, and a piece does not know what
   * its card printed.
   *
   * ⚠️ **It reads the piece on the board the effect HEARD**, not the board as
   * it stands: a reaction to a death designates the dead one, whom the board no
   * longer carries. `apply` takes that board as `asHeard`.
   *
   * ⚠️ **`card` and `like` exclude each other**, and the validator refuses both
   * together: one names a card, the other designates a piece, and leaving both
   * out means *the unit this card prints*.
   */
  | {
      readonly does: typeof SUMMON;
      readonly where: number;
      readonly zone?: Zone;
      readonly card?: CardId;
      readonly like?: number;
    }
  | { readonly does: typeof GROUND; readonly where: number; readonly ground: Ground; readonly zone?: Zone }
  | { readonly does: typeof RAZE; readonly where: number; readonly zone?: Zone }
  | { readonly does: typeof RAISE; readonly where: number; readonly zone?: Zone; readonly card?: CardId }
  /**
   * `hidden` — **the other camp does not see what this card lays** (3.14,
   * settled 2026-10-21). Left out, the object is written on the board for
   * everybody, which is what every card did before.
   */
  | { readonly does: typeof LAY; readonly where: number; readonly item: ItemKind; readonly hidden?: boolean }
  /** `to` is the number of a choice; `count` is printed on the card (3.11). */
  | { readonly does: typeof ARMOR; readonly to: number; readonly count: number; readonly zone?: Zone }
  | { readonly does: typeof KILL; readonly what: number }
  /** Only the hero teleports today — the two cards that do it are his (Clignotement, Retraite). */
  | { readonly does: typeof TELEPORT; readonly who: typeof OWN_HERO; readonly to: number }
  | { readonly does: typeof PUSH; readonly who: number }
  | { readonly does: typeof SWAP_PLACES; readonly a: number; readonly b: number }
  /** `count` is printed on the card: one for the Herald, and a card may say two. */
  | { readonly does: typeof GIVE_ACTIVATION; readonly to: number; readonly count: number }
  /**
   * Which way the shooter looks is **not printed**: the player says it with the
   * action, exactly as he says it when he puts a shooter down (3.6, 3.8). A card
   * that carried its own direction turned every shooter the same way — measured
   * on Second Wind, which always looked east because `east` was written on it.
   */
  | { readonly does: typeof FACE; readonly who: number }
  /**
   * `on` is the number of a choice, as everywhere else. **`turns` counts
   * hand-overs, this one included**: `1` means "until the end of this turn",
   * `2` "this turn and the one facing it" (settled 2026-09-26). The number is
   * printed on the card, never in the engine (ADR-04).
   */
  | { readonly does: typeof HOLD; readonly change: Change; readonly on: number; readonly turns: number }
  /**
   * `on` and `where` are the numbers of choices, as everywhere else: `on`
   * names the **piece** the reaction hangs from, `where` the **square** it is
   * remembered at. **Never both** — a reaction acts from one place.
   *
   * `turns` counts hand-overs, this one included, exactly as `hold` reads it.
   * A reaction remembered at a square **must** print one: a square never
   * leaves the board, so nothing else would ever let it go.
   */
  | {
      readonly does: typeof WATCH;
      readonly trigger: Trigger;
      readonly on?: number;
      readonly where?: number;
      readonly turns?: number;
    }
  /** It asks for nothing: there is one card to throw, the one just drawn (3.7). */
  | { readonly does: typeof DISCARD };

/**
 * What a modifier changes while it holds — the words of `hold`. They live here
 * because they are **printed on a card**, and `cards/` knows nothing of turns.
 * What a match remembers — the same change, plus a date and what it is written
 * on — is `Modifier`, in `match/modifier.ts`.
 */
export const RANGE = 'range';
/** It holds nothing any more, whatever its card prints — the Mage's Dispel. */
export const CONTROLS_NOTHING = 'controlsNothing';
/** It may neither walk nor strike — Frost Chains. It still holds its squares. */
export const CANNOT_ACT = 'cannotAct';
/**
 * **It may not walk, and nothing else**: it still strikes, and it still holds
 * its squares — the Druid's power, and his *Racines* card (3.13).
 *
 * ⚠️ **Not `snare`, and the name was not free.** The French for this is
 * *« snare »*, but `snare` is already the **Hunter's card** — the one that kills
 * the first enemy minion to step on a square of his camp — and `trap` is the
 * case object that paralyses. A third notion needs a third word, so it is said
 * plainly: it cannot walk.
 *
 * **What separates it from `cannotAct`**, which is the whole point of having
 * both: `cannotAct` takes the blow away as well, and paired with
 * `controlsNothing` it is a *mez* — the piece closes nothing any more. This one
 * leaves the piece in the way, and that is why it is the weaker of the two
 * (`language.md`, settled 2026-10-08).
 */
export const CANNOT_WALK = 'cannotWalk';
/**
 * **It dies when this runs out** — the Thief's poison (3.18). The only change
 * that does something of its own at its date: every other one is merely read
 * while it holds, and letting go of the line is all there is to do.
 *
 * **Armour does not save it.** Only a *blow* reads the tokens (PRD 6.1); this
 * is a death, like the `kill` of a card, and it goes through them.
 *
 * ⚠️ **It is swept AFTER the mate has been read**, like everything else that
 * holds — so a piece poisoned on a mate turn cannot open an escape square to a
 * hero already declared mate, nor close one.
 */
export const DIES = 'dies';
/** The ground goes: the Force Wall stops walling once its turns are up. */
export const UNGROUND = 'unground';
/**
 * The square is **freed**: the **other** camp does not hold it any more,
 * whatever reaches it — the Confessor's power (3.7).
 *
 * Never one's own camp: holding a square means one thing, the enemy hero may not
 * set foot there (PRD 4.1), so a piece of mine never barred my own hero and
 * there is nothing of mine to cancel. The card's own words say it — *« annule le
 * contrôle ennemi »*. Which camp is cancelled is on the modifier, `against`, and
 * `controlOfSide` is where it is read.
 */
export const FREED = 'freed';

/**
 * **It acted from high shelter, so the shelter does not hide it any more**
 * (4.9).
 *
 * Settled by the user on 2026-12-10: *« Frapper à distance (archer) ou jeter
 * un sort à distance demande à s'exposer lors de son tour et du tour de
 * l'adversaire qui peut donc répondre. »* So it is written for **two**
 * hand-overs — its own turn, and the one that answers.
 *
 * ⚠️ **It does not open the fortress to arm's length.** What is struck from a
 * neighbouring square is never reached inside, exposed or not: *« Une créature
 * au corps à corps ne touche pas une créature dans une forteresse »* (the same
 * day). Only what comes from afar — an arrow, a spell — gets through.
 */
export const EXPOSED = 'exposed';

export const CHANGES = Object.freeze([RANGE, CONTROLS_NOTHING, CANNOT_ACT, CANNOT_WALK, DIES, UNGROUND, FREED, EXPOSED] as const);
export type ChangeType = (typeof CHANGES)[number];

export type Change =
  | { readonly does: typeof RANGE; readonly by: number }
  | { readonly does: typeof CONTROLS_NOTHING }
  | { readonly does: typeof CANNOT_ACT }
  | { readonly does: typeof CANNOT_WALK }
  | { readonly does: typeof DIES }
  | { readonly does: typeof UNGROUND }
  | { readonly does: typeof FREED }
  | { readonly does: typeof EXPOSED };

/**
 * The terrain a card puts down, as printed. Whom it bars is said with the
 * board's own words — `BLOCKS_NOBODY`, `BLOCKS_EVERYBODY`, `BLOCKS_ENEMIES`:
 * one concept, one word (`language.md`). Ground that bars the enemy belongs to
 * whoever laid it, so the card names no camp.
 */
export type Ground = {
  readonly blocksMovement?: MovementBlock;
  readonly blocksSight?: boolean;
  readonly moveCost?: number;
  readonly rangeBonus?: number;
  /**
   * **What the terrain it lays is called** — `wood` for the Druid's Hardwood
   * (3.16). Left out, it lays an anonymous terrain that no card naming one can
   * ever touch.
   *
   * A card that plants a wood **has to say so**, or neither a fire nor the
   * Awaken will ever find it. That is the card's business, not the engine's:
   * the word is data from end to end (ADR-05).
   */
  readonly name?: string;
};

/**
 * What a card does when it is played: the choices to make, then the effects, in
 * order. **A list**, because a card may do more than one thing — Second Wind
 * turns a shooter *and* hands back an activation (`Docs/classes/hunter.md`), and the
 * card is what it is: the model bends, not the card.
 */
export type Spell = {
  readonly choices: readonly Target[];
  readonly effects: readonly Effect[];
};
