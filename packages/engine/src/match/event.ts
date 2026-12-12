/**
 * What a match says happened.
 *
 * An event describes what took place, never what to show for it: `turnEnded`,
 * not `showEndTurnAnimation`. The interface and the sound layer listen to this
 * flow (ADR-14); they do not dictate it.
 *
 * A refusal is an event too, not a thrown error. An error stops the program; a
 * refusal is an **answer** — the interface has to display it, a log has to keep
 * it. Errors are kept for what should never happen at all.
 */
import { type Direction, type Side, type Square } from '../board';
import { type Action } from './action';
import { type CardId, type Change, type Does, type When } from '../cards';
import { type On } from './modifier';
import { CHECKMATE, HERO_DIED, type Reason } from './match';
import { type Color } from './rules';

/**
 * Why an action was refused — a **name**, not a sentence. The sentence is the
 * business of `text.ts`, and of the interface one day, in the player's
 * language. Same shape as `Outcome.because`: one name per value, a list, the
 * type read off the list.
 */
export const MATCH_IS_OVER = 'matchIsOver';
export const NOT_YOUR_TURN = 'notYourTurn';
export const UNKNOWN_ACTION = 'unknownAction';
export const UNKNOWN_SIDE = 'unknownSide';
/** `consecrate` with nothing owed — at the cap, or already done this turn. */
export const NOTHING_TO_CONSECRATE = 'nothingToConsecrate';
/** A colour the rules do not list. */
export const UNKNOWN_COLOR = 'unknownColor';
/** Anything but consecrating (or resigning) while a colour is owed. */
export const AWAITING_CONSECRATION = 'awaitingConsecration';
/** None left, or fewer than the square costs (PRD 8.2). */
export const NOT_ENOUGH_ACTIVATIONS = 'notEnoughActivations';
/** Nothing on that square, or something of the other camp. */
export const NOT_YOUR_UNIT = 'notYourUnit';
/** A unit moves once a turn (settled 2026-09-19). */
export const ALREADY_MOVED = 'alreadyMoved';
/** Too far, the way barred, the square taken — to walk to or to strike at. */
export const OUT_OF_REACH = 'outOfReach';
/** The hero, and only him: a controlled square is a wall for him (PRD 4.1). */
export const SQUARE_IS_CONTROLLED = 'squareIsControlled';
/** No enemy on that square. */
export const NOTHING_TO_ATTACK = 'nothingToAttack';
/** A minion aiming at the hero: minions put him in check, only heroes kill heroes. */
export const HERO_IS_NOT_A_TARGET = 'heroIsNotATarget';
/**
 * **It stands in a fortress, and nothing strikes it there** (3.9).
 *
 * Not even a neighbour: cover already stops a ray short of the square, and the
 * fortress closes the one way left. The answer to a piece that turtles is to
 * **raze** the ground under it, not to find an angle.
 */
export const TARGET_IS_PROTECTED = 'targetIsProtected';
/** A creature summoned this turn: it neither walks nor strikes before the next one (PRD 7.1). */
export const UNIT_IS_INERT = 'unitIsInert';
/** Frost Chains: that unit may neither walk nor strike this turn (3.2). */
export const UNIT_CANNOT_ACT = 'unitCannotAct';
/**
 * That unit is rooted: it may not walk (3.13). A word of its own, because it
 * may still strike and still holds its squares — answering `unitCannotAct`
 * would tell the screen the piece is asleep when it is only stuck.
 */
export const UNIT_CANNOT_WALK = 'unitCannotWalk';
/** An Escort was brought where it may not go, or something that is no Escort was brought (3.3). */
export const CANNOT_FOLLOW = 'cannotFollow';
/** That card is not in the camp's hand — or the list handed in does not know it. */
export const CARD_NOT_IN_HAND = 'cardNotInHand';
/** The crystals offered do not pay the card, or the camp does not hold them (ADR-17). */
export const NOT_ENOUGH_CRYSTALS = 'notEnoughCrystals';
/** A square picked that the card does not allow — or the wrong number of them. */
export const BAD_CHOICE = 'badChoice';
/**
 * That piece reads no direction, so there is nothing to turn: a pikeman holds
 * its four neighbours whichever way it looks, a pavise holds nothing. Refused
 * and not ignored — writing a direction on a cross would silently give it its
 * four **diagonals** instead of its four orthogonals (3.6).
 */
export const NOTHING_TO_TURN = 'nothingToTurn';
/** What came is not one of the eight directions (3.6). */
export const UNKNOWN_FACING = 'unknownFacing';
/** The card puts down a shooter, and nobody said which way it looks (3.6). */
export const NO_FACING_GIVEN = 'noFacingGiven';
/** That piece's card prints no power to set off (3.7). */
export const NO_POWER_TO_USE = 'noPowerToUse';
/** It has already set its power off this turn — once a turn is what bounds it (3.7). */
export const POWER_USED_THIS_TURN = 'powerUsedThisTurn';
/** The turn is stopped, waiting for the Chamberlain: nothing else passes (3.7). */
export const AWAITING_DISCARD = 'awaitingDiscard';
/** Keeping, while nobody is asking: the Chamberlain's answer outside his wait (3.7). */
export const NOTHING_TO_KEEP = 'nothingToKeep';
/**
 * Throwing a card away while nobody is asking (3.7). The Chamberlain's power is
 * not the player's to set off: the engine asks him at the draw, and outside that
 * question there is no card that "has just been drawn".
 */
export const NOTHING_TO_DISCARD = 'nothingToDiscard';
export const REFUSALS = Object.freeze([
  MATCH_IS_OVER,
  NOT_YOUR_TURN,
  UNKNOWN_ACTION,
  UNKNOWN_SIDE,
  NOTHING_TO_CONSECRATE,
  UNKNOWN_COLOR,
  AWAITING_CONSECRATION,
  NOT_ENOUGH_ACTIVATIONS,
  NOT_YOUR_UNIT,
  ALREADY_MOVED,
  OUT_OF_REACH,
  SQUARE_IS_CONTROLLED,
  NOTHING_TO_ATTACK,
  HERO_IS_NOT_A_TARGET,
  TARGET_IS_PROTECTED,
  UNIT_IS_INERT,
  UNIT_CANNOT_ACT,
  UNIT_CANNOT_WALK,
  CANNOT_FOLLOW,
  CARD_NOT_IN_HAND,
  NOT_ENOUGH_CRYSTALS,
  BAD_CHOICE,
  NOTHING_TO_TURN,
  UNKNOWN_FACING,
  NO_FACING_GIVEN,
  NO_POWER_TO_USE,
  POWER_USED_THIS_TURN,
  AWAITING_DISCARD,
  NOTHING_TO_KEEP,
  NOTHING_TO_DISCARD,
] as const);
export type Refusal = (typeof REFUSALS)[number];

export const TURN_ENDED = 'turnEnded';
export const TURN_BEGAN = 'turnBegan';
export const RESIGNED = 'resigned';
export const MATCH_OVER = 'matchOver';
export const REFUSED = 'refused';
/** The start of a turn, in the order it happens (PRD 8.3). */
export const CRYSTALS_RETURNED = 'crystalsReturned';
export const CRYSTAL_GAINED = 'crystalGained';
export const CONSECRATED = 'consecrated';
export const DREW = 'drew';
export const DECK_EMPTY = 'deckEmpty';
export const IN_CHECK = 'inCheck';
/** The turn proper: a unit walked, a unit died or lost a blow, an activation went. */
export const MOVED = 'moved';
/** The hero traded places with a friend next to him — the Thief's step (PRD 5.1). */
export const SWAPPED = 'swapped';
/** An Escort walked with its hero, for free — the player said so (3.3). */
export const FOLLOWED = 'followed';
export const KILLED = 'killed';
/**
 * A case object has done its work and is gone — the Hunter's snare, sprung by
 * the first enemy minion to step on it (3.8). `side` is **whose object it
 * was**. The minion's own death is said right after, by `killed`: one event
 * about the object, one about the unit.
 */
export const SPRUNG = 'sprung';
export const ARMOR_LOST = 'armorLost';
/**
 * **A token of armour was given** — the Priest's Anointing, the Druid's Bark
 * (3.11). `now` is what the unit carries afterwards, the way `armorLost` says
 * what is left: one number, read the same way in both directions.
 *
 * `side` is **whose unit it is**, not who played the card: a card may armour a
 * friend, and one day perhaps somebody else's piece.
 */
export const ARMOR_GIVEN = 'armorGiven';
export const ACTIVATIONS_SPENT = 'activationsSpent';
/** Before turn one: who opens, and the generic crystals each camp kept to bid for it (PRD 7.2). */
export const INITIATIVE = 'initiative';
/**
 * Read on the position at the end of a turn (PRD 4.3, the two moments):
 * `heroDied` — the camp ending its turn is still in check, its hero dies;
 * `checkmate` — the other hero is in check with no escape, he does not play;
 * `cornered` — the other hero has no escape but is not in check (PRD 4.4).
 * The first two share their name with the reason the match ended.
 */
export const CORNERED = 'cornered';
/** That camp's clock ran out (2.7). The reason shares the word. */
export const TIMED_OUT = 'timedOut';
/** A change now holds, until the turn it names (3.2). */
export const HELD = 'held';
/**
 * **A spell has laid a reaction** (3.15) — the Druid's Necrosis and Old Stump.
 * `when` is what it listens for; `on` names the piece it hangs from and `at`
 * the square it is remembered at, and both are absent when the camp carries
 * it; `until` dates it, and is absent when it lives as long as the piece, or
 * as long as the match.
 */
export const WATCH_LAID = 'watchLaid';
/** A laid reaction has let go: its date came, or the piece it hung from is gone (3.15). */
export const WATCH_OVER = 'watchOver';
/** A change has let go — read after the mate, so a range bonus can still mate. */
export const MODIFIER_EXPIRED = 'modifierExpired';
/** Activations set aside towards a square too dear to reach this turn (2.9). */
export const PAID_TOWARDS = 'paidTowards';
/** What was set aside is lost: another square was aimed at, or that one was taken. */
export const PAYMENT_LOST = 'paymentLost';
/** A card left the hand and was paid for (3.1). What it did follows, event by event. */
export const CARD_PLAYED = 'cardPlayed';
/** The crystals it cost, by colour — the ones the player chose to hand over. */
export const CRYSTALS_SPENT = 'crystalsSpent';
/** A creature arrived on the board, inert for this turn (PRD 7.1). */
export const SUMMONED = 'summoned';
/** Terrain was put down — a watchtower, a wall of force. */
export const GROUNDED = 'grounded';
/** The terrain on that square is gone, at once and for good (3.9). */
export const RAZED = 'razed';
/** A case object has been laid — the Hunter's snare, waiting on its square (3.8). */
export const LAID = 'laid';
/** A unit crossed without walking: it was not a move, nothing was stepped over. */
export const TELEPORTED = 'teleported';
/** A unit was pushed one square, against its will. */
export const PUSHED = 'pushed';
/** Two friendly units exchanged their squares — neither of them walked. */
export const SWAPPED_PLACES = 'swappedPlaces';
/** An activation was handed back to the camp. */
export const ACTIVATION_GIVEN = 'activationGiven';
/** A unit turned towards another direction — a shooter's pivot. */
export const FACED = 'faced';
/** A piece set its power off — the Herald, the Chamberlain, the Confessor (3.7). */
export const POWER_USED = 'powerUsed';
/**
 * Something went off: a piece or an object heard what it was listening for
 * (3.10). What it then did is said by the events of its effects, right after.
 *
 * Said even when nothing comes of it, because the player has to see **why** a
 * spore grew — or why one did not. It carries what was listened for and the
 * square the event happened on.
 */
export const TRIGGERED = 'triggered';
/**
 * It went off, and there was **no square to pick** (3.10, decision 7).
 *
 * *Necrosis* grows a spore on a free square beside the corpse; a corpse walled in
 * on every side leaves none. Then nothing grows — and this says so. **Not a
 * refusal**: the card was played three turns ago, and nobody has just typed
 * anything to be refused.
 */
export const NO_SQUARE_TO_PICK = 'noSquareToPick';
/**
 * The effect's zone covered **no square it was allowed to touch** (3.16,
 * settled by the user 2026-10-12) — so nothing was put down, and this says so.
 *
 * The Awaken on a lone wood somebody is standing in: the zone asks for a free
 * square carrying a wood, and finds none. Six white crystals were spent, the
 * card is gone, and **before this event the engine said nothing at all** — the
 * screen had no way to warn the player. A crystal does not vanish in silence.
 *
 * Same shape as `noSquareToPick`, and for the same reason: **not a refusal**.
 * The card was allowed, the player's click was allowed, and the cost is paid —
 * it is the board that turned out empty of anything to touch.
 *
 * `does` is the effect that found nothing, so a spell carrying two of them says
 * which one; `square` is the one the player clicked, around which the zone
 * spread.
 *
 * **The five effects that carry a zone all say it** — `summon`, `ground`,
 * `raze`, `raise` and `armor`.
 *
 * The first three came in on the 2026-10-12 and the last two on the
 * 2026-10-15, once the question was put: a Bark in an empty corner and an
 * Awaken on an occupied wood are the same case, and the engine answered them
 * two different ways. `armor`'s silence had been decided on purpose at 3.11 —
 * but at a time when there was no word for this, so the choice then was
 * between saying nothing and inventing something. The word exists now.
 */
export const NO_SQUARE_TO_TOUCH = 'noSquareToTouch';
/**
 * The chain of triggers was **stopped** at the bound the rules set (3.10,
 * decision 2) — `count` is how many rounds went off.
 *
 * Two cards that set each other off would otherwise never finish, and the engine
 * would hang. The bound is a setting like every number of the game (ADR-04), and
 * reaching it is **said**, never silent: a game that quietly stopped halfway
 * through what a player built would be unplayable.
 */
export const CASCADE_STOPPED = 'cascadeStopped';
/** The Chamberlain threw the card just drawn away (3.7). */
export const DISCARDED = 'discarded';
/** The Chamberlain was asked and the card was kept (3.7). */
export const KEPT = 'kept';

export const EVENTS = Object.freeze([
  TURN_ENDED,
  TURN_BEGAN,
  RESIGNED,
  MATCH_OVER,
  REFUSED,
  CRYSTALS_RETURNED,
  CRYSTAL_GAINED,
  CONSECRATED,
  DREW,
  DECK_EMPTY,
  IN_CHECK,
  MOVED,
  SWAPPED,
  FOLLOWED,
  KILLED,
  SPRUNG,
  ARMOR_LOST,
  ARMOR_GIVEN,
  ACTIVATIONS_SPENT,
  INITIATIVE,
  HERO_DIED,
  CHECKMATE,
  CORNERED,
  TIMED_OUT,
  CARD_PLAYED,
  CRYSTALS_SPENT,
  SUMMONED,
  GROUNDED,
  RAZED,
  LAID,
  TELEPORTED,
  PUSHED,
  SWAPPED_PLACES,
  ACTIVATION_GIVEN,
  FACED,
  POWER_USED,
  TRIGGERED,
  NO_SQUARE_TO_PICK,
  NO_SQUARE_TO_TOUCH,
  CASCADE_STOPPED,
  DISCARDED,
  KEPT,
  PAID_TOWARDS,
  PAYMENT_LOST,
  HELD,
  WATCH_LAID,
  WATCH_OVER,
  MODIFIER_EXPIRED,
] as const);
export type EventType = (typeof EVENTS)[number];

export type Event =
  | { readonly type: typeof TURN_ENDED; readonly side: Side }
  | { readonly type: typeof TURN_BEGAN; readonly side: Side; readonly turn: number }
  | { readonly type: typeof RESIGNED; readonly side: Side }
  /** No `winner` for a draw. */
  | { readonly type: typeof MATCH_OVER; readonly winner?: Side; readonly because: Reason }
  | { readonly type: typeof REFUSED; readonly action: Action; readonly because: Refusal }
  /** How many came back — only said when some did. */
  | { readonly type: typeof CRYSTALS_RETURNED; readonly side: Side; readonly count: number }
  /**
   * How many crystals the camp gained: one, plus what its pieces give (the
   * Jester). They take **one** colour, chosen once — a camp gains its crystals
   * together and consecrates them together (3.2).
   */
  | { readonly type: typeof CRYSTAL_GAINED; readonly side: Side; readonly count: number }
  /** `count` is how many crystals took that colour: the Jester's gift takes the same one. */
  | { readonly type: typeof CONSECRATED; readonly side: Side; readonly color: Color; readonly count: number }
  | { readonly type: typeof DREW; readonly side: Side; readonly card: CardId }
  /** Nothing left to draw. No penalty (PRD 7.3) — but it is said, never silent. */
  | { readonly type: typeof DECK_EMPTY; readonly side: Side }
  /** Said at the start of the turn, so the player knows before acting (PRD 8.3). */
  | { readonly type: typeof IN_CHECK; readonly side: Side }
  | { readonly type: typeof MOVED; readonly side: Side; readonly id: string; readonly from: Square; readonly to: Square }
  /** `id` went from `from` to `to`; `with` went the other way, displaced, not moved. */
  | {
      readonly type: typeof SWAPPED;
      readonly side: Side;
      readonly id: string;
      readonly with: string;
      readonly from: Square;
      readonly to: Square;
    }
  /** An Escort walked with its hero, and it cost nothing (3.3). */
  | { readonly type: typeof FOLLOWED; readonly side: Side; readonly id: string; readonly from: Square; readonly to: Square }
  /**
   * `side` and `square` are the victim's.
   *
   * **`by` is what killed it, and it is not always a piece.** Three things can
   * be written there: the **id** of the unit that struck, the name of a case
   * object — `killer`, the Hunter's trap (3.8) — or the name of a change that
   * ran out, which today means `dies`, the Thief's poison (3.18). A screen
   * that wants to say *« poisoned »* rather than *« killed by dies »* reads
   * this word.
   */
  | { readonly type: typeof KILLED; readonly side: Side; readonly id: string; readonly square: Square; readonly by: string }
  | { readonly type: typeof SPRUNG; readonly side: Side; readonly square: Square }
  /** One token given; `now` is what the unit carries afterwards. */
  | {
      readonly type: typeof ARMOR_GIVEN;
      readonly side: Side;
      readonly id: string;
      readonly square: Square;
      readonly now: number;
    }
  /** One blow taken; `left` is what remains, zero meaning the next one kills. */
  | {
      readonly type: typeof ARMOR_LOST;
      readonly side: Side;
      readonly id: string;
      readonly square: Square;
      readonly left: number;
      readonly by: string;
    }
  /** `count` went on this action; `left` is what the camp still has this turn. */
  | { readonly type: typeof ACTIVATIONS_SPENT; readonly side: Side; readonly count: number; readonly left: number }
  /** `side` opens; `kept` is what each camp had left of its generic crystals. */
  | { readonly type: typeof INITIATIVE; readonly side: Side; readonly kept: Readonly<Record<Side, number>> }
  /** That camp's hero, still in check at the end of its own turn, dies where he stood. */
  | { readonly type: typeof HERO_DIED; readonly side: Side; readonly square: Square }
  /** That camp's hero is in check with nowhere to go: it does not play. */
  | { readonly type: typeof CHECKMATE; readonly side: Side }
  /** That camp's hero has nowhere to go, without being in check: one blow from mate. */
  | { readonly type: typeof CORNERED; readonly side: Side }
  | { readonly type: typeof TIMED_OUT; readonly side: Side }
  | { readonly type: typeof CARD_PLAYED; readonly side: Side; readonly card: CardId }
  /** The colours actually handed over — what the player chose, not what he was asked. */
  | { readonly type: typeof CRYSTALS_SPENT; readonly side: Side; readonly colors: readonly Color[] }
  | { readonly type: typeof SUMMONED; readonly side: Side; readonly id: string; readonly square: Square }
  | { readonly type: typeof GROUNDED; readonly side: Side; readonly square: Square }
  | { readonly type: typeof RAZED; readonly side: Side; readonly square: Square }
  | { readonly type: typeof LAID; readonly side: Side; readonly square: Square }
  | {
      readonly type: typeof TELEPORTED;
      readonly side: Side;
      readonly id: string;
      readonly from: Square;
      readonly to: Square;
    }
  | {
      readonly type: typeof PUSHED;
      readonly side: Side;
      readonly id: string;
      readonly from: Square;
      readonly to: Square;
    }
  /** Both squares, and both ids: nobody walked, so neither of them has moved this turn. */
  | {
      readonly type: typeof SWAPPED_PLACES;
      readonly side: Side;
      readonly id: string;
      readonly with: string;
      readonly from: Square;
      readonly to: Square;
    }
  /** `id` is the unit it was offered to; `left` is what the camp has now. */
  | { readonly type: typeof ACTIVATION_GIVEN; readonly side: Side; readonly id: string; readonly left: number }
  | { readonly type: typeof FACED; readonly side: Side; readonly id: string; readonly facing: Direction }
  | { readonly type: typeof POWER_USED; readonly side: Side; readonly id: string }
  /**
   * **`card` is what reacted**, `side` is whose it is, `at` is the square it
   * acts from, and `square` is where the thing happened.
   *
   * Two squares, because they are two facts: the stump on `b2` reacted to the
   * death on `b3`, and the screen has to light up both.
   *
   * **And `card`, because `at` does not say what acted** (3.15, settled
   * 2026-10-20). A reaction a spell laid has no piece where it acts from: the
   * one a camp carries acts from its hero's square, and the one *Cycle*
   * remembers acts from a square where nothing stands at all. Without this
   * word the only readable surface of the engine said *« the piece on d1 »* of
   * a hero who had done nothing — and the screen of Epic 4 has no way to light
   * up the card that went off.
   */
  | {
      readonly type: typeof TRIGGERED;
      readonly side: Side;
      readonly card: string;
      readonly when: When;
      readonly square: Square;
      readonly at: Square;
    }
  | {
      readonly type: typeof NO_SQUARE_TO_PICK;
      readonly side: Side;
      readonly card: string;
      readonly when: When;
      readonly square: Square;
      readonly at: Square;
    }
  /** Which effect found nothing, and the square the player clicked (3.16). */
  | { readonly type: typeof NO_SQUARE_TO_TOUCH; readonly side: Side; readonly does: Does; readonly square: Square }
  /** How many rounds of triggers went off before the bound stopped the chain. */
  | { readonly type: typeof CASCADE_STOPPED; readonly count: number }
  | { readonly type: typeof DISCARDED; readonly side: Side; readonly card: CardId }
  | { readonly type: typeof KEPT; readonly side: Side; readonly card: CardId }
  /** `paid` of `needed` activations towards `to`. The unit has not moved. */
  | {
      readonly type: typeof PAID_TOWARDS;
      readonly side: Side;
      readonly id: string;
      readonly to: Square;
      readonly paid: number;
      readonly needed: number;
    }
  | { readonly type: typeof PAYMENT_LOST; readonly side: Side; readonly id: string }
  | { readonly type: typeof HELD; readonly side: Side; readonly change: Change; readonly until: number }
  | { readonly type: typeof MODIFIER_EXPIRED; readonly change: Change; readonly on: On }
  | {
      readonly type: typeof WATCH_LAID;
      readonly side: Side;
      readonly card: string;
      readonly when: When;
      readonly on?: string;
      readonly at?: Square;
      readonly until?: number;
    }
  | { readonly type: typeof WATCH_OVER; readonly side: Side; readonly card: string };
