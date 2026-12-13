/**
 * What a match is at one instant.
 *
 * Only what the stories so far need. Story 2.1 gave it the board, whose move it
 * is, the turn and the outcome; story 2.2 adds what each camp owns and the
 * phase of the turn. A state that provides for everything is a state nobody
 * can read.
 */
import { type Board, LOWER, type Side, type Square } from '../board';
import { type Card, type CardId, type Trigger } from '../cards';
import { type Modifier } from './modifier';
import { type Draws } from './random';
import { type Color, type Rules } from './rules';

/** Turns are numbered from one, and one turn is both camps having played. */
export const FIRST_TURN = 1;

/**
 * The camp that opens when nobody has won the initiative: the tie of the bid
 * (PRD 7.2, settled 2026-09-20 — the camp that kept the most grey crystals
 * opens; at a tie, the lower camp), and the default of every match made
 * without a bid. Which camp actually opens a given match is `Match.opening`.
 */
export const OPENING_SIDE: Side = LOWER;

/**
 * Why a match ended (PRD 4.6). `heroDied` is the death of the hero — struck by
 * the other hero (2.3), or left in check at the end of his own turn (2.6);
 * `checkmate` is read on the position at the end of the attacker's turn (2.6).
 * The same words name the events that say so: one word for one fact.
 */
export const RESIGNATION = 'resignation';
export const HERO_DIED = 'heroDied';
export const CHECKMATE = 'checkmate';
/** The clock ran out — said by the screen or the server that holds it; the engine keeps no time (2.7). */
export const TIMEOUT = 'timeout';
/** A draw: that many full turns without any accepted attack — chess's fifty-move rule (2.7). */
export const NO_ATTACK = 'noAttack';
export const OUTCOMES = Object.freeze([RESIGNATION, HERO_DIED, CHECKMATE, TIMEOUT, NO_ATTACK] as const);
export type Reason = (typeof OUTCOMES)[number];

export type Outcome = {
  /** Absent for a draw. */
  readonly winner?: Side;
  readonly because: Reason;
};

/**
 * Where a turn stands.
 *
 * `consecrating`: the camp to play has just gained a crystal and has not yet
 * given it its colour. Nothing else happens until it does — it chooses
 * **blind**, before drawing (PRD 8.3, settled 2026-09-18). `free`: the turn
 * proper, cards and activations in any order.
 *
 * This is the ONLY place that says a colour is owed. The camp's own state does
 * not repeat it: one fact written twice can be written wrong once (review 2.2).
 */
export const CONSECRATING = 'consecrating';
/**
 * The turn has stopped after the draw and waits for a Chamberlain to answer:
 * throw the card just drawn, or keep it (3.7). Nothing else passes, exactly as
 * nothing passes while a crystal waits for its colour.
 */
export const DISCARDING = 'discarding';
export const FREE = 'free';
export const PHASES = Object.freeze([CONSECRATING, DISCARDING, FREE] as const);
export type Phase = (typeof PHASES)[number];

/**
 * A camp's crystals. Each one is its colour, and nothing else: counting is the
 * length, paying is taking some out. What was spent this turn comes back at the
 * start of the next one; what was not spent does not pile up (PRD 8.1).
 */
export type Crystals = {
  readonly available: readonly Color[];
  readonly spent: readonly Color[];
};

export type SideState = {
  readonly crystals: Crystals;
  /** In order of arrival: the card drawn this turn is the last one. */
  readonly hand: readonly CardId[];
  /** In drawing order. The engine shuffles nothing: the order was drawn before. */
  readonly deck: readonly CardId[];
  /** What is left to spend this turn (PRD 8.2). */
  readonly activations: number;
  /**
   * The ids of the units that walked this turn: a unit moves once a turn
   * (settled 2026-09-19). Emptied when the turn begins, with the activations.
   * Not `moved` — that name is the event's, and this is a list.
   */
  readonly movedThisTurn: readonly string[];
  /**
   * The ids of the units that may walk **again** although they already have —
   * what offering an activation buys (the Herald, 3.1). Emptied when the turn
   * begins, like `movedThisTurn`.
   *
   * **Two facts, two lists**, since the story 3.3: `movedThisTurn` says *it has
   * walked*, and the Scout reads it to know he holds nothing. This one says *it
   * may walk again*, which is somebody else's business entirely. One list for
   * both let the Herald give a Scout its squares back (review 3.3, finding 7).
   */
  readonly mayWalkAgain: readonly string[];
  /**
   * The ids of the heroes that have taken their **free second step** this turn
   * — the Hunter's trait, and his alone (3.17). Emptied when the turn begins.
   *
   * **A third list, and not a flag on `mayWalkAgain`**, because the two say
   * different things: that one is a step somebody **gave** and it costs an
   * activation, this one is a step the class **owes** him and it costs nothing.
   * Folding them together would make the Herald's gift free.
   */
  readonly walkedAgain: readonly string[];
  /**
   * The ids of the heroes whose **next blow of this turn costs nothing** — the
   * Warrior, who has just charged (3.17). His charge buys the step **and** the
   * strike for one activation.
   *
   * Without it the charge served only to kill him: with one activation a turn
   * he charged, his turn ended, he was in check, and he died. There was no path
   * where entering a held square was worth anything.
   */
  readonly mayStrikeFree: readonly string[];
  /**
   * The ids of the pieces that set their power off this turn — once a turn is
   * what bounds a power, and nothing else does: it costs no crystal and no
   * activation (3.7). Emptied when the turn begins, like `movedThisTurn`.
   *
   * It holds **pieces**, not cards: two Heralds give two activations.
   */
  readonly usedPowerThisTurn: readonly string[];
  /**
   * The ids of the units summoned this turn: a creature arrives **inert** — it
   * neither walks nor strikes the turn it arrives (PRD 7.1) — but it holds the
   * squares its card reaches from the moment it lands. Emptied when the turn
   * begins, like `movedThisTurn`.
   */
  readonly inert: readonly string[];
  /**
   * What a unit has already put towards a square it cannot afford in one turn.
   * A marsh costs two activations to leave and a turn holds one: the first
   * activation is set aside here, the unit does not move, and the second one —
   * next turn — takes it out (PRD 3.1, settled 2026-09-26).
   *
   * It is tied to **a unit and a square**: aiming elsewhere loses what was put
   * aside, and so does the square being taken meanwhile. One has floundered in
   * the mud, and that is the point of the mud.
   */
  readonly paying: readonly Paying[];
  /**
   * The hand-over on which this camp's hero last walked, 0 for never — a dated
   * fact, like `lastAttackTurn`, and the same reason: nothing to reset. The
   * Jester reads it to know whether the hero stayed put (3.2).
   */
  readonly heroMovedOn: number;
};

/**
 * One payment in progress: this unit, standing on `from`, has put `paid`
 * activations towards stepping onto `to`.
 *
 * **Both squares matter, and a payment is worth nothing without them.** What was
 * paid was the price of leaving `from` to reach `to` — so it counts only while
 * the unit is still standing there and still aiming at the same square. That is
 * what makes a payment die on its own when the unit is killed, pushed,
 * teleported or swapped away: nobody has to remember to erase it (`stillDue`).
 */
export type Paying = {
  readonly id: string;
  readonly from: Square;
  readonly to: Square;
  readonly paid: number;
};

/**
 * What that unit has really put towards stepping onto `to` — nothing unless it
 * is still where it was when it paid, and still going to the same square.
 */
export function paidTowards(side: SideState, board: Board, id: string, to: Square): number {
  const payment = side.paying.find((one) => one.id === id);
  if (payment === undefined || payment.to !== to) return 0;
  return board.unitAt(payment.from)?.id === id ? payment.paid : 0;
}

/**
 * Whether that unit has had its step for this turn — it walked, and nobody has
 * offered it another one.
 */
export function walkedAlready(side: SideState, id: string): boolean {
  return side.movedThisTurn.includes(id) && !side.mayWalkAgain.includes(id);
}

/** Every payment that still stands: its unit has not left the square it paid from. */
export function standing(side: SideState, board: Board): readonly Paying[] {
  return side.paying.filter((one) => board.unitAt(one.from)?.id === one.id);
}

/**
 * **A reaction a spell laid** — the Druid's Necrosis and Old Stump (3.15).
 *
 * **It has to act from somewhere** — `within` is measured from there, `from:
 * 'self'` counts from there, and the firing order is read off it. Three
 * answers, and the card gives one:
 *
 * | What it carries | Where it acts from | What lets it go |
 * |---|---|---|
 * | `on`, a piece's id | that piece's square | the piece leaving the board |
 * | `at`, a square | that square | `until`, which it then always has |
 * | neither | the camp's **hero** | `until`, or nothing at all |
 *
 * A camp has exactly one hero, always, so the third answer always has one and
 * a replay finds the same.
 */
export type Watch = {
  /** The card that laid it — what it is signed with, and what ADR-19 knows it by. */
  readonly card: CardId;
  /** Whose it is: what `whose: 'enemy'` is counted against, and who the effect is for. */
  readonly side: Side;
  /** What it listens for and what it does — the same words a card prints on a piece. */
  readonly trigger: Trigger;
  /** The piece it hangs from, if any: gone from the board, the reaction goes with it. */
  readonly on?: string;
  /**
   * The square it is remembered at, if any — the corpse's square, for the
   * creature *Cycle* grows there at the start of the next turn.
   */
  readonly at?: Square;
  /** The hand-over at the end of which it lets go — a date, never a countdown (ADR-15). */
  readonly until?: number;
};

export type Match = {
  readonly board: Board;
  /** Whose move it is. */
  readonly toPlay: Side;
  /** The camp that opened, and opens every numbered turn: the one that won the initiative. */
  readonly opening: Side;
  /** Goes up when `opening` gets the move back, not at every hand-over. */
  readonly turn: number;
  /**
   * The turn of the last accepted attack, 0 for none. The draw counter of PRD
   * 4.4 is read off it (`turnsWithoutAttack`): the turn an attack happens in
   * is not a turn without one, so it never counts (settled 2026-09-21).
   */
  readonly lastAttackTurn: number;
  readonly phase: Phase;
  readonly sides: Readonly<Record<Side, SideState>>;
  readonly rules: Rules;
  /**
   * The cards this match is played with — handed in, like the rules (ADR-02):
   * the engine owns no list and reads no file. A deck and a hand hold nothing
   * but ids; this is where an id is looked up when a card is played. Empty
   * when nobody handed any in, and then no card can be played.
   */
  readonly cards: readonly Card[];
  /**
   * What holds for a while and then goes (3.2) — one flat list, on the match.
   * Not on a unit: a modifier may be written on a **square** or a **camp**, and
   * `until` names a turn, which the board knows nothing about. Not on a camp
   * either: the target is often the enemy's unit, and two lists would mean two
   * lookups everywhere.
   */
  readonly modifiers: readonly Modifier[];
  /**
   * **The minions whose blessing has been spent** — the Priest's extra armour
   * token, taken by a blow (3.18). By id, and **never cleared**: a blessing
   * does not come back.
   *
   * It lives on the match and not on a camp, like `modifiers`, because it is
   * not a fact about a turn: *« on ne peut pas rendre un minion immortel »*,
   * and a list emptied when the turn begins would do exactly that.
   */
  readonly blessingSpent: readonly string[];
  /**
   * **The reactions a spell has laid** (3.15) — what a card listens for when
   * no piece on the board carries it.
   *
   * A reaction printed on a **piece** is not here and never will be: it is
   * read off its card every time, and it stops the moment the piece dies,
   * with nothing to clean up (ADR-15). `watchers()` reads the two sources and
   * hands back one list — *two sources, one reader*; the decision and the
   * user's own words are in
   * `artifacts/stories/STORY-3.15-les-trois-cartes-du-druide.md`.
   *
   * ⚠️ **Yes, this is something the match stores**, which the story 3.10 said
   * it would not. That sentence was already untrue — modifiers since 3.2,
   * spent blessings since 3.18 — and the principle it was reaching for is the
   * one that still holds: **nothing that can be worked out is stored**. An
   * aura, a power, what a piece reaches, whose a fortress is: all read again.
   * What a spell laid is worked out from nothing.
   */
  readonly watching: readonly Watch[];
  /**
   * **The cards that have been played, and so shown to both camps** (5.1) — by
   * id, and never cleared.
   *
   * It exists for one reason: a camp must receive the cards it can know, and
   * **only** those — the opponent's deck list stays secret, settled by the user
   * on 2026-12-13: *« MAis elle doit rester secrète c'est évident !!!! »*. A
   * card still on the board is found back from the piece (`cardOfUnit`), but a
   * card that left nothing behind — a Ram, a Dispel — is found nowhere, and the
   * screen that has to name what the opponent just played would have lost it.
   *
   * ⚠️ **Something the match stores**, like `modifiers` and `blessingSpent`,
   * and for the same reason: it cannot be worked out. What has been seen is
   * history, and a position says nothing of history.
   */
  readonly shown: readonly CardId[];
  /**
   * What the match draws from when a card draws instead of asking (3.10,
   * ADR-18): the seed it was handed, and how many draws it has made.
   *
   * On the match and nowhere else, which is the whole point: `play` stays
   * deterministic, the luck travels with the state, and a match replayed from
   * its actions draws the very same squares.
   */
  readonly draws: Draws;
  /** Absent while the match is being played. */
  readonly over?: Outcome;
};

/** What a camp starts with — or is picked up with. Everything else is empty. */
export type SideStart = {
  readonly deck: readonly CardId[];
  readonly hand?: readonly CardId[];
  readonly crystals?: Crystals;
};

/** A camp with nothing yet, or with what it was given. */
export function sideState(start: SideStart): SideState {
  return {
    crystals: start.crystals ?? { available: [], spent: [] },
    hand: start.hand ?? [],
    deck: start.deck,
    activations: 0,
    movedThisTurn: [],
    mayWalkAgain: [],
    walkedAgain: [],
    mayStrikeFree: [],
    usedPowerThisTurn: [],
    inert: [],
    paying: [],
    heroMovedOn: NEVER_MOVED,
  };
}

/** The hero has not walked yet: before the first hand-over. */
export const NEVER_MOVED = 0;

/** No attack yet: the turn before the first one. */
export const NO_ATTACK_YET = 0;

/**
 * How many hand-overs have been taken since the match began, this one included:
 * turn 1 for the camp that opens is 1, its opponent's is 2, and so on. **This is
 * what a card's `turns` counts** — "two turns" on the Force Wall means this
 * hand-over and the one facing it (settled 2026-09-26).
 *
 * Deduced, never stored: a full turn is both camps having played (`turn`), so
 * the count is two per turn, one less when the camp to play is the one that
 * opened.
 */
export function handOversTaken(match: Match): number {
  const opened = match.toPlay === match.opening ? 1 : 0;
  return match.turn * HAND_OVERS_IN_A_TURN - opened;
}

/** Both camps play, so a turn is two hand-overs — and a camp's own previous one is this one less two. */
export const HAND_OVERS_IN_A_TURN = 2;

/**
 * Full turns completed without an accepted attack — chess's fifty-move count.
 * `turn` is the turn in progress, so `turn - 1` turns are complete; the turn of
 * the last attack does not count.
 */
export function turnsWithoutAttack(match: Match): number {
  return Math.max(0, match.turn - 1 - match.lastAttackTurn);
}
