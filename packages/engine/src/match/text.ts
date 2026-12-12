/**
 * Reading a match, and what it said, by eye. Same purpose as `board/text.ts`:
 * text comes back, the caller prints it.
 */
import { type Board, SIDES, type Side, type Square, opposing, renderPosition, squareName } from '../board';
import { ATTACK, type Action, CONSECRATE, FACE, MOVE, PLAY_CARD, USE_POWER } from './action';
import {
  CANNOT_ACT,
  CANNOT_WALK,
  type Change,
  CONTROLS_NOTHING,
  DIES,
  EXPOSED,
  FREED,
  RANGE,
  UNGROUND,
} from '../cards';
import { type On } from './modifier';
import {
  ACTIVATIONS_SPENT,
  ACTIVATION_GIVEN,
  ALREADY_MOVED,
  ARMOR_GIVEN,
  ARMOR_LOST,
  AWAITING_CONSECRATION,
  BAD_CHOICE,
  CARD_NOT_IN_HAND,
  CARD_PLAYED,
  CONSECRATED,
  CORNERED,
  CRYSTALS_RETURNED,
  CRYSTALS_SPENT,
  CRYSTAL_GAINED,
  DECK_EMPTY,
  DREW,
  type Event,
  FACED,
  GROUNDED,
  RAZED,
  HERO_IS_NOT_A_TARGET,
  TARGET_IS_PROTECTED,
  INITIATIVE,
  IN_CHECK,
  KILLED,
  LAID,
  SPRUNG,
  TRIGGERED,
  NO_SQUARE_TO_PICK,
  NO_SQUARE_TO_TOUCH,
  CASCADE_STOPPED,
  MATCH_IS_OVER,
  MATCH_OVER,
  MOVED,
  NOTHING_TO_ATTACK,
  NOTHING_TO_CONSECRATE,
  NOT_ENOUGH_ACTIVATIONS,
  NOT_ENOUGH_CRYSTALS,
  AWAITING_DISCARD,
  NOT_YOUR_TURN,
  NOTHING_TO_TURN,
  NO_FACING_GIVEN,
  NO_POWER_TO_USE,
  POWER_USED_THIS_TURN,
  UNKNOWN_FACING,
  NOT_YOUR_UNIT,
  OUT_OF_REACH,
  PAID_TOWARDS,
  DISCARDED,
  KEPT,
  NOTHING_TO_DISCARD,
  NOTHING_TO_KEEP,
  PAYMENT_LOST,
  POWER_USED,
  PUSHED,
  REFUSED,
  RESIGNED,
  type Refusal,
  SQUARE_IS_CONTROLLED,
  HELD,
  WATCH_LAID,
  WATCH_OVER,
  CANNOT_FOLLOW,
  FOLLOWED,
  MODIFIER_EXPIRED,
  SUMMONED,
  UNIT_CANNOT_ACT,
  UNIT_CANNOT_WALK,
  UNIT_IS_INERT,
  SWAPPED_PLACES,
  TELEPORTED,
  SWAPPED,
  TIMED_OUT,
  TURN_BEGAN,
  TURN_ENDED,
  UNKNOWN_ACTION,
  UNKNOWN_COLOR,
  UNKNOWN_SIDE,
} from './event';
import { CHECKMATE, CONSECRATING, DISCARDING, HERO_DIED, type Phase, type Match, type Outcome, type SideState, standing, turnsWithoutAttack } from './match';

/**
 * The heading, the position, then one line per camp:
 *
 *     turn 4 — upper to play, consecrating
 *     position: …
 *     lower: crystals white white black black · hand 2 · deck 10 · activations 0
 *     upper: crystals white white black black + one to consecrate · hand 3 · deck 9 · activations 0
 */
export function renderMatch(match: Match): string {
  const quiet = turnsWithoutAttack(match);
  const heading =
    match.over === undefined
      ? `turn ${match.turn} — ${match.toPlay} to play${waitingFor(match.phase)}${
          quiet === 0 ? '' : ` · ${quiet} turn${quiet === 1 ? '' : 's'} without an attack`
        }`
      : `over — ${renderOutcome(match.over)}`;

  // What holds, one line, only when something does: a match with no modifier
  // says nothing about them (3.2).
  const holding =
    match.modifiers.length === 0
      ? []
      : [`holds: ${match.modifiers.map((one) => `${wordsFor(one.change)} on ${whatItWasOn(one.on)} until ${one.until}`).join(' · ')}`];

  return [
    heading,
    `position: ${renderPosition(match.board)}`,
    ...SIDES.map((side) => `${side}: ${renderSide(match.sides[side], match.board, owesColor(match, side))}`),
    ...holding,
  ].join('\n');
}

/** Only the camp to play can owe a colour, and only while the phase says so. */
function owesColor(match: Match, side: Side): boolean {
  return match.phase === CONSECRATING && match.toPlay === side;
}

/** `lower wins by checkmate`, or `draw by noAttack` — the same words for the heading and the event. */
/**
 * **How an outcome is worded, and the only place it is.**
 *
 * Exported since 3.8.3: the full replay of a match says it in its footer too,
 * and two wordings of one outcome would drift apart.
 */
export function renderOutcome(outcome: Outcome): string {
  return outcome.winner === undefined ? `draw by ${outcome.because}` : `${outcome.winner} wins by ${outcome.because}`;
}

function renderSide(side: SideState, board: Board, owes: boolean): string {
  const available = side.crystals.available.length === 0 ? 'none' : side.crystals.available.join(' ');
  const spent = side.crystals.spent.length === 0 ? '' : ` (spent ${side.crystals.spent.join(' ')})`;
  const owed = owes ? ' + one to consecrate' : '';

  // What is being paid for over several turns is said only when there is some,
  // and only while it still stands — a unit killed or carried off pays nothing
  // any more (2.9, review).
  const paying = standing(side, board)
    .map((one) => ` · ${one.id} paying ${one.paid} towards ${squareName(one.to)}`)
    .join('');

  return (
    [
      `crystals ${available}${spent}${owed}`,
      `hand ${side.hand.length}`,
      `deck ${side.deck.length}`,
      `activations ${side.activations}`,
    ].join(' · ') + paying
  );
}

/** One line per event, in the order they happened. */
export function renderEvents(events: readonly Event[]): string {
  return events.map(renderEvent).join('\n');
}

function renderEvent(event: Event): string {
  switch (event.type) {
    case TURN_ENDED:
      return `${event.side} ended their turn`;
    case TURN_BEGAN:
      return `turn ${event.turn} — ${event.side} to play`;
    case RESIGNED:
      return `${event.side} resigned`;
    case MATCH_OVER:
      return `over — ${renderOutcome(event)}`;
    case REFUSED:
      return `refused ${describe(event.action)}: ${reasonFor(event.because, event.action)}`;
    case CRYSTALS_RETURNED:
      return `${event.side} gets ${event.count} spent crystal${event.count === 1 ? '' : 's'} back`;
    case CRYSTAL_GAINED:
      return `${event.side} gains ${event.count} crystal${event.count === 1 ? '' : 's'} — waiting for a colour`;
    case CONSECRATED:
      return `${event.side} consecrates ${event.count === 1 ? 'it' : `all ${event.count}`} ${event.color}`;
    case DREW:
      return `${event.side} draws ${event.card}`;
    case DECK_EMPTY:
      return `${event.side} has nothing left to draw`;
    case IN_CHECK:
      return `${event.side} is in check`;
    case MOVED:
      return `${event.side} moves ${event.id} from ${squareName(event.from)} to ${squareName(event.to)}`;
    case FOLLOWED:
      return `${event.id} follows ${event.side}'s hero from ${squareName(event.from)} to ${squareName(event.to)} — free`;
    case SWAPPED:
      return `${event.side} swaps ${event.id} on ${squareName(event.from)} with ${event.with} on ${squareName(event.to)}`;
    case KILLED:
      return `${event.by} kills ${event.id} on ${squareName(event.square)}`;
    case LAID:
      return `${event.side} lays an object on ${squareName(event.square)}`;
    case SPRUNG:
      return `${event.side}'s object on ${squareName(event.square)} springs, and is gone`;
    case ARMOR_GIVEN:
      return `${event.id} on ${squareName(event.square)} is given armor — ${event.now} token${event.now === 1 ? '' : 's'} now`;
    case ARMOR_LOST:
      return `${event.by} strikes ${event.id} on ${squareName(event.square)} — ${event.left} armor left`;
    case ACTIVATIONS_SPENT:
      return `${event.side} spends ${event.count} activation${event.count === 1 ? '' : 's'} — ${event.left} left`;
    case INITIATIVE:
      return `${event.side} opens — kept ${event.kept[event.side]} generic crystals against ${event.kept[opposing(event.side)]}`;
    case HERO_DIED:
      return `${event.side}'s hero dies on ${squareName(event.square)} — still in check at the end of its turn`;
    case CHECKMATE:
      return `${event.side} is checkmated — in check, nowhere to go`;
    case CORNERED:
      return `${event.side} is cornered — nowhere to go, one blow from mate`;
    case TIMED_OUT:
      return `${event.side} ran out of time`;
    case CARD_PLAYED:
      return `${event.side} plays ${event.card}`;
    case CRYSTALS_SPENT:
      return `${event.side} pays ${event.colors.length === 0 ? 'nothing' : event.colors.join(', ')}`;
    case SUMMONED:
      return `${event.side} summons ${event.id} on ${squareName(event.square)} — inert this turn`;
    case GROUNDED:
      return `${event.side} lays ground on ${squareName(event.square)}`;
    case RAZED:
      return `${event.side} razes the ground on ${squareName(event.square)}`;
    case TELEPORTED:
      return `${event.side} teleports ${event.id} from ${squareName(event.from)} to ${squareName(event.to)}`;
    case PUSHED:
      return `${event.id} is pushed from ${squareName(event.from)} to ${squareName(event.to)}`;
    case SWAPPED_PLACES:
      return `${event.side} exchanges ${event.id} on ${squareName(event.from)} with ${event.with} on ${squareName(event.to)}`;
    case ACTIVATION_GIVEN:
      return `${event.side} offers ${event.id} an activation — ${event.left} left`;
    case FACED:
      return `${event.side} turns ${event.id} to face ${event.facing}`;
    case POWER_USED:
      return `${event.side} sets off the power of ${event.id}`;
    // **The card, never "the piece on d4"** (review 3.15, minor 7; the event
    // gained its `card` on the 2026-10-20). A reaction a spell laid has no
    // piece where it acts from: the one a camp carries acts from its hero's
    // square, and the one *Cycle* remembers acts from a square where nothing
    // stands at all. Naming the square alone said *« the piece on d1 »* of a
    // hero who had done nothing; naming the card says what really went off.
    case TRIGGERED:
      return `${event.side}'s ${event.card} reacts from ${squareName(event.at)} to ${event.when} on ${squareName(event.square)}`;
    case NO_SQUARE_TO_PICK:
      return `${event.side}'s ${event.card} reacted from ${squareName(event.at)} to ${event.when} on ${squareName(event.square)} — and there is no square to pick`;
    case NO_SQUARE_TO_TOUCH:
      return `${event.side}'s ${event.does} around ${squareName(event.square)} finds no square to touch`;
    case CASCADE_STOPPED:
      return `the chain stops after ${event.count} round${event.count === 1 ? '' : 's'} of triggers`;
    case DISCARDED:
      return `${event.side} throws ${event.card} away`;
    case KEPT:
      return `${event.side} keeps ${event.card}`;
    case PAID_TOWARDS:
      return `${event.id} puts ${event.paid} of ${event.needed} activations towards ${squareName(event.to)} — it does not move yet`;
    case PAYMENT_LOST:
      return `${event.id} loses what it had put aside`;
    case HELD:
      return `${event.side} holds ${wordsFor(event.change)} until the end of hand-over ${event.until}`;
    case MODIFIER_EXPIRED:
      return `${wordsFor(event.change)} is over on ${whatItWasOn(event.on)}`;
    case WATCH_LAID:
      return `${event.side} lays ${event.card}, which watches for ${event.when}${whereItWaits(event.at)} ${howLongItWatches(event)}`;
    case WATCH_OVER:
      return `${event.card} listens no more for ${event.side}`;
  }
}

/** The square a laid reaction is remembered at, when it is remembered at one (3.15). */
function whereItWaits(at: Square | undefined): string {
  return at === undefined ? '' : ` on ${squareName(at)}`;
}

/**
 * **What will let a laid reaction go** — and it reads what the event carries,
 * never one shape by default (3.15).
 *
 * The validator refuses a card that prints neither a piece nor a date, so the
 * last line is for a card nobody validated — the engine is handed anything
 * (ADR-02). It used to be the FIRST line, with no test, and it printed `until
 * the end of hand-over undefined` for a card this very story shipped (review
 * 3.15, blocking 1).
 */
function howLongItWatches(event: { readonly on?: string; readonly until?: number }): string {
  if (event.on !== undefined) return `as long as ${event.on} stands`;
  if (event.until !== undefined) return `until the end of hand-over ${event.until}`;
  return 'for as long as the match lasts';
}

/** What a change does, in words — the same words as the glossary. */
function wordsFor(change: Change): string {
  switch (change.does) {
    case RANGE:
      return `${change.by > 0 ? '+' : ''}${change.by} range`;
    case CONTROLS_NOTHING:
      return 'no control at all';
    case CANNOT_ACT:
      return 'no action at all';
    case CANNOT_WALK:
      return 'no step — it still strikes, and still holds its squares';
    case DIES:
      return 'a death at its date, which armour does not stop';
    case UNGROUND:
      return 'ground that goes';
    case FREED:
      return 'a square freed — the other camp does not hold it any more';
    case EXPOSED:
      return 'no shelter — it struck from one, so what comes from afar reaches it';
  }
}

/**
 * What the turn is stopped on, if it is stopped: a colour owed, or a Chamberlain
 * waiting for his answer (3.7). A turn that shows nothing is a turn that plays —
 * whoever reads the output has to be able to tell why nothing goes through.
 */
function waitingFor(phase: Phase): string {
  if (phase === CONSECRATING) return ', consecrating';
  if (phase === DISCARDING) return ', the Chamberlain is waiting';
  return '';
}

/** What a modifier is written on: a unit, a square or a camp. */
function whatItWasOn(on: On): string {
  if (on.unit !== undefined) return on.unit;
  if (on.square !== undefined) return squareName(on.square);
  return on.side as string;
}

/** The sentence behind a refusal's name — the engine keeps the name, this keeps the words. */
function reasonFor(refusal: Refusal, action: Action): string {
  switch (refusal) {
    case MATCH_IS_OVER:
      return 'the match is over';
    case NOT_YOUR_TURN:
      return `it is not ${action.by} to play`;
    case UNKNOWN_ACTION:
      return `unknown action: ${action.type}`;
    case UNKNOWN_SIDE:
      return `unknown camp: ${action.by}`;
    case NOTHING_TO_CONSECRATE:
      return 'nothing to consecrate';
    case UNKNOWN_COLOR:
      return 'unknown colour';
    case AWAITING_CONSECRATION:
      return `${action.by} still has a crystal to consecrate`;
    case NOT_ENOUGH_ACTIVATIONS:
      return 'not enough activations left';
    case NOT_YOUR_UNIT:
      return `no unit of ${action.by} there`;
    case ALREADY_MOVED:
      return 'that unit has already moved this turn';
    case OUT_OF_REACH:
      return 'out of reach';
    case SQUARE_IS_CONTROLLED:
      return 'the hero cannot end on a controlled square';
    case NOTHING_TO_ATTACK:
      return 'nothing to attack there';
    case HERO_IS_NOT_A_TARGET:
      return 'only a hero may strike the hero — a minion puts him in check';
    case TARGET_IS_PROTECTED:
      return 'it stands in a fortress: raze the ground under it';
    case UNIT_CANNOT_ACT:
      return 'that unit cannot act — something holds it';
    case UNIT_CANNOT_WALK:
      return 'that unit is rooted: it may strike, not walk';
    case CANNOT_FOLLOW:
      return 'that unit cannot follow the hero there';
    case UNIT_IS_INERT:
      return 'that unit was summoned this turn: it neither walks nor strikes before the next one';
    case CARD_NOT_IN_HAND:
      return 'that card is not in hand';
    case NOT_ENOUGH_CRYSTALS:
      return 'those crystals do not pay for it';
    case BAD_CHOICE:
      return 'that is not a square the card allows';
    case NOTHING_TO_TURN:
      return 'that unit reads no direction: there is nothing to turn';
    case UNKNOWN_FACING:
      return 'not one of the eight directions';
    case NO_FACING_GIVEN:
      return 'say which way it looks: that card puts down a shooter';
    case NO_POWER_TO_USE:
      return 'that piece has no power to set off';
    case POWER_USED_THIS_TURN:
      return 'that piece has already used its power this turn';
    case AWAITING_DISCARD:
      return `${action.by} still has to answer the Chamberlain`;
    case NOTHING_TO_KEEP:
      return 'nothing to keep: nobody is asking';
    case NOTHING_TO_DISCARD:
      return 'nothing to throw away: nobody is asking';
  }
}


/** `endTurn by lower`, `consecrate white by lower`, `move e2 e4 by lower` — what was asked, in full. */
function describe(action: Action): string {
  switch (action.type) {
    case CONSECRATE:
      return `${action.type} ${action.color} by ${action.by}`;
    case MOVE:
      return `${action.type} ${squareName(action.from)} ${squareName(action.to)} by ${action.by}`;
    case ATTACK:
      return `${action.type} ${squareName(action.from)} ${squareName(action.target)} by ${action.by}`;
    case PLAY_CARD:
      return `${action.type} ${action.card}${action.choices.map((square) => ` ${squareName(square)}`).join('')}${action.facing === undefined ? '' : ` ${action.facing}`} by ${action.by}`;
    case FACE:
      return `${action.type} ${squareName(action.from)} ${action.facing} by ${action.by}`;
    case USE_POWER:
      return `${action.type} ${squareName(action.from)}${action.choices.map((square) => ` ${squareName(square)}`).join('')} by ${action.by}`;
    default:
      return `${action.type} by ${action.by}`;
  }
}
