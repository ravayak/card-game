/**
 * **What one camp is allowed to know of a match** (story 5.1).
 *
 * The engine holds the whole truth: both hands, both decks in drawing order,
 * the seed every future draw comes from. **None of that may reach a player** —
 * the decision is the user's, on 2026-10-24, and it is written in
 * `artifacts/epics/EPIC-05-ecran-de-jeu.md`: *« Le joueur ne reçoit jamais ce
 * qu'il ne doit pas voir »*.
 *
 * Two functions, because a state filtered beside events that are not filtered
 * protects nothing: `drew lower archer` would announce the card to the camp
 * facing it.
 *
 * ⚠️ **It is the engine that decides this, not the room.** Colyseus's
 * `StateView` only carries the distinction; drawing it here means it can be
 * tested without a server, and that the browser never holds what it must not
 * know in the first place.
 *
 * ⚠️ **A view is not a match**, and that is a guarantee the compiler gives for
 * nothing: `play(view, action)` does not compile. **Two barriers, and each one
 * is enough on its own** — measured on 2026-12-13 by putting the fields back one
 * at a time and by asking the types directly: `sides` no longer carries a deck,
 * so a `SideSeen` is not a `SideState`; and `draws` and `shown` are missing.
 * Taking **one** of those words out of the `Omit` therefore compiles nothing.
 * And what notices is `npm run typecheck`, never `npm test`: vitest does not
 * check types. See `seen.test.ts`.
 */
import { LOWER, UPPER, type Board, type Side, opposing } from '../board';
import { type Brings, type Card, type CardId, cardOfUnit, fits } from '../cards';
import { DREW, DISCARDED, KEPT, LAID, REFUSED, type Event } from './event';
import { type Match, type SideState } from './match';
import { boardInForce } from './in-force';

/**
 * **What a camp owns, as the two camps are allowed to see it.**
 *
 * `hand` is there for the camp that looks and absent for the other one — absent,
 * not empty: an empty list says *he holds nothing*, which is a different fact.
 * **And `deck` is gone for both**, hand included: it is written in the order the
 * cards will be drawn, so handing a player his own deck puts his next fifteen
 * cards in his browser, where the developer tools read them. Settled by the user
 * on 2026-12-13: *« une pioche n'est pas visible »*.
 */
export type SideSeen = Omit<SideState, 'hand' | 'deck'> & {
  /** Only for the camp that looks. */
  readonly hand?: readonly CardId[];
  /** How many cards that camp holds — **public for both** (5.1, decision F). */
  readonly inHand: number;
  /** How many cards are left to draw. The order is not said. */
  readonly inDeck: number;
};

/**
 * **A match as one camp sees it** — what the screen draws, and what the room
 * sends down.
 *
 * Three differences with a `Match`, and each one is a secret:
 *
 * | | |
 * |---|---|
 * | `sides` | the other camp's hand and deck are two numbers |
 * | `cards` | only the cards this camp can know — never the opponent's deck list |
 * | no `draws` | **the seed is not in here at all.** Not emptied, not faked: absent, so that nothing can ever read it |
 *
 * And `board` is **already folded** — `boardInForce` (ADR-15), which is what the
 * screen must draw and never `match.board`. Folding it here spares the browser
 * the call, and spares every reader of the engine from having to accept a view.
 */
export type MatchSeen = Omit<Match, 'sides' | 'cards' | 'draws' | 'shown'> & {
  /** Whose eyes this is: a view says who it is for, or nobody can tell two apart. */
  readonly seenBy: Side;
  readonly sides: Readonly<Record<Side, SideSeen>>;
  readonly cards: readonly Card[];
};

/** What both camps see of a camp's state: everything but its cards. */
function common(camp: SideState): SideSeen {
  return {
    crystals: camp.crystals,
    activations: camp.activations,
    movedThisTurn: camp.movedThisTurn,
    mayWalkAgain: camp.mayWalkAgain,
    walkedAgain: camp.walkedAgain,
    mayStrikeFree: camp.mayStrikeFree,
    usedPowerThisTurn: camp.usedPowerThisTurn,
    inert: camp.inert,
    paying: camp.paying,
    heroMovedOn: camp.heroMovedOn,
    inHand: camp.hand.length,
    inDeck: camp.deck.length,
  };
}

/** The camp that looks: it sees its own hand. */
function mine(camp: SideState): SideSeen {
  return { ...common(camp), hand: camp.hand };
}

/**
 * **Every object of the other camp that it hides, taken off the board** (3.14).
 *
 * Its square comes out **empty**, not « there is something here »: the glossary
 * is explicit — *« Sa case est vide pour l'autre, pas « il y a quelque chose » :
 * rien »*. An object the looking camp hides stays, of course: it hides it from
 * the other one, not from itself.
 */
function withoutWhatTheOtherHides(board: Board, side: Side): Board {
  let after = board;
  for (const [square, item] of board.items()) {
    if (item.hidden === true && item.side !== side) after = after.withoutItem(square);
  }
  return after;
}

/**
 * **The cards this camp can know** — and the opponent's deck list is not among
 * them (5.1, decision B).
 *
 * A match carries the whole content of both decks, because the engine needs it
 * to resolve a spell. Four sources make a card knowable, and nothing else does:
 *
 * | What | Why |
 * |---|---|
 * | its own hand and deck | they are its own |
 * | `match.shown` | the card was played face up |
 * | a piece standing on the board | everybody sees it, deployed or summoned |
 * | a reaction a spell laid (`watching`) | the card that laid it was played |
 *
 * Plus **what those cards bring** — a card that summons another one (`brings`),
 * whose text cannot be read without it (`cardText(card, words, brought)`).
 */
function cardsSeenBy(match: Match, side: Side): readonly Card[] {
  const camp = match.sides[side];
  const known = new Set<CardId>([...camp.hand, ...camp.deck, ...match.shown]);

  for (const unit of match.board.units()) {
    const its = cardOfUnit(unit.id, match.cards);
    if (its !== undefined) known.add(its.id);
  }
  for (const watch of match.watching) known.add(watch.card);

  withWhatTheyBring(match.cards, known);
  return match.cards.filter((card) => known.has(card.id));
}

/**
 * **What the known cards bring, added to them** — and what those bring in turn,
 * until nothing new comes: a card that summons a card that summons a card is
 * not forbidden anywhere.
 *
 * A `brings` written as a **filter** cannot say which cards were drawn for it:
 * a filter is resolved once, when the deck is given, and the result is written
 * into `match.cards` without a mark (`Brings`). So every card of the match that
 * answers the filter is handed over — the nearest thing to the truth that the
 * state can tell, and said here rather than guessed at later.
 */
/**
 * Names, or a shape? `Array.isArray` does not narrow a `readonly` array on its
 * own, so the question is asked once, here, instead of being cast at the one
 * place it is read.
 */
const byName = (brings: Brings): brings is readonly CardId[] => Array.isArray(brings);

function withWhatTheyBring(cards: readonly Card[], known: Set<CardId>): void {
  let grew = true;
  while (grew) {
    grew = false;
    for (const card of cards) {
      const brings = card.brings;
      if (!known.has(card.id) || brings === undefined) continue;
      const brought = byName(brings) ? brings : cards.filter((one) => fits(one, brings)).map((one) => one.id);
      for (const id of brought) {
        if (known.has(id)) continue;
        known.add(id);
        grew = true;
      }
    }
  }
}

/**
 * **The match as that camp may see it.**
 *
 * Everything a position says stays: the board, whose move it is, the turn, the
 * phase, the rules, what holds for a while, what reacts. All of it came from
 * cards played face up, or is read off the board — a player is told what is on
 * the board, always (PRD 3.1).
 */
export function matchSeenBy(match: Match, side: Side): MatchSeen {
  const other = opposing(side);
  const looking = mine(match.sides[side]);
  const facing = common(match.sides[other]);

  return {
    seenBy: side,
    board: withoutWhatTheOtherHides(boardInForce(match), side),
    toPlay: match.toPlay,
    opening: match.opening,
    turn: match.turn,
    lastAttackTurn: match.lastAttackTurn,
    phase: match.phase,
    sides:
      side === LOWER ? { [LOWER]: looking, [UPPER]: facing } : { [LOWER]: facing, [UPPER]: looking },
    rules: match.rules,
    cards: cardsSeenBy(match, side),
    modifiers: match.modifiers,
    blessingSpent: match.blessingSpent,
    watching: match.watching,
    ...(match.over === undefined ? {} : { over: match.over }),
  };
}

/**
 * **The events that camp may be told** — the rest is dropped, whole.
 *
 * `by` is the camp whose action produced them: a refusal is the answer to
 * whoever sent the action, and it carries that action, which may carry a card
 * out of his hand.
 *
 * | Dropped for the camp facing it | What it would say |
 * |---|---|
 * | `drew` | the identifier of the card just drawn |
 * | `discarded` · `kept` | the card the Chamberlain throws or keeps |
 * | `laid` | the square an object was laid on — and an object may be hidden |
 * | `refused` | the action that was refused, card included |
 *
 * ⚠️ **Dropped, not emptied.** An event whose card is taken out would be an
 * event the engine never produces, and every reader would have to allow for a
 * shape that only this file invents. What the camp facing it needs to know is
 * in the state: `inHand` says the hand grew, and a laid object that is not
 * hidden is on the board.
 *
 * ⚠️ **`laid` goes for every object, hidden or not**, and that was already the
 * intent of story 3.14 — the comment beside the effect says it: *« `laid` is
 * told to the camp that laid it, and the other camp is not shown the line at
 * all »*. A visible object is seen on the board; only its arrival is not
 * announced.
 */
export function eventsSeenBy(events: readonly Event[], side: Side, by: Side): readonly Event[] {
  return events.filter((event) => {
    if (event.type === REFUSED) return by === side;
    if (event.type === DREW || event.type === DISCARDED || event.type === KEPT || event.type === LAID) {
      return event.side === side;
    }
    return true;
  });
}
