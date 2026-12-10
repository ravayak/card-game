/**
 * What goes off when something happens — story 3.10.
 *
 * ⚠️ **Two files, one letter apart.** This one is the **engine**. What a card
 * prints — the four words one may listen for, and the data for the case objects
 * — is `cards/trigger.ts`, without the `s` (review 3.10, finding 14).
 *
 * ```
 * an action is played
 *   → the engine produces its events
 *   → every piece and every object that was listening reads them
 *   → the ones it concerns add their own effects
 *   → whose events are read again, up to the bound the rules set
 * ```
 *
 * **One place, and `play` is the only caller.** The snare used to be sewn by
 * hand: a `sprang()` called from the ten places a piece can arrive on a square
 * (story 3.8). Ten call sites cannot be kept in step, and the second card with
 * an object would have reinvented the first. Now there is one reader, and it
 * reads **events** — so the ten ways of arriving are ten events, and a new way
 * of arriving is heard without anybody remembering to say so.
 *
 * ### Who is listening, and when it is decided
 *
 * **The watchers are fixed when a round begins, read on the board as the round
 * found it.** Two things follow, and both are wanted:
 *
 * - a piece **hears its own death** — a death rattle is first of all *« quand
 *   je meurs »*, and a piece read off the board afterwards would already be
 *   gone;
 * - a piece that **has just arrived does not hear its own arrival**: it was not
 *   there when the thing happened.
 *
 * And a piece that has died since still acts, for the same reason: it heard the
 * thing, and what it heard was often its own end. An **object** is the one
 * exception — it serves once and goes, so it is read off the board again before
 * it acts.
 *
 * ### The order is written
 *
 * Two pieces that rattle on the same death go off **by square, lowest first**,
 * and an object before the piece standing on it. Never in the order of a list
 * the engine happens to build: a replayed match would diverge the day that
 * order changed, and the draw would diverge with it.
 */
import { type Board, type ItemKind, type Side, type Square, distance, squareName } from '../board';
import {
  type Card,
  ITEM_TRIGGERS,
  ON_ENTERED,
  ON_KILLED,
  ON_SUMMONED,
  ON_TURN_BEGAN,
  type Target,
  type Trigger,
  cardCalled,
  colorsOf,
  cardOfItem,
  squaresFor,
} from '../cards';
import {
  CASCADE_STOPPED,
  type Event,
  FOLLOWED,
  KILLED,
  MOVED,
  NO_SQUARE_TO_PICK,
  PUSHED,
  SPRUNG,
  SUMMONED,
  SWAPPED,
  SWAPPED_PLACES,
  TELEPORTED,
  TRIGGERED,
  TURN_BEGAN,
} from './event';
import { boardInForce } from './in-force';
import { type Match, type Watch } from './match';
import { pick } from './random';
import { apply } from './spell';
import { type Played } from './turn';

/**
 * Everything the events of one action set off, round after round, until nothing
 * is left to go off or the bound stops the chain.
 *
 * The match handed in is the one the action left; what comes back is the match
 * after everything that was listening has had its say, and the events it said.
 */
export function triggered(match: Match, events: readonly Event[], before: Board): Played {
  const said: Event[] = [];
  let after = match;
  // The action's own events come from nobody's reaction: their chain of causes
  // is empty.
  let round: readonly Caused[] = events.map((event) => ({ event, because: NOBODY }));
  // The board as it was **before** `round` happened — who may react is read on
  // it, and that is what lets a card react to the death of its own piece.
  let listening = before;

  for (let waves = 0; ; waves += 1) {
    const going = firings(after, listening, round);
    if (going.length === 0) break;
    if (waves >= after.rules.cascadeCap) {
      said.push({ type: CASCADE_STOPPED, count: waves });
      break;
    }

    const done = fire(after, going);
    listening = after.board;
    after = done.match;
    said.push(...done.events.map((one) => one.event));
    // What this wave did is what the next one reacts to. A wave that says
    // nothing sets nothing off, so the loop above ends on it.
    round = done.events;
  }

  return { match: after, events: said };
}

/**
 * **What a card has already caused, and therefore may not react to again — in
 * this one move.**
 *
 * This is Duelyst's guard, and the whole of it: nineteen lines of
 * `app/sdk/modifiers/modifier.coffee:1721-1740`, which is **CC0 — in the public
 * domain, copyable** (`artifacts/etudes/etude-boucle-de-reactions.md` §0,
 * §3.2). Every event carries the list of the cards whose reactions led to it;
 * before a card reacts, the engine looks for itself in that list, and stands
 * down if it is there.
 *
 * **Why it is better than a number.** Take two cards: **A** *« when a piece
 * dies, summon a creature »* and **B** *« when a creature arrives, kill a
 * piece »*. Without the guard they feed each other for ever and only a cap stops
 * them, mid-combination, for no reason a player can read. With it:
 *
 * | | What happens | The chain | What is decided |
 * |---|---|---|---|
 * | 1 | a piece dies | *(the player's move)* | **A reacts**: a creature is summoned |
 * | 2 | the creature arrives | summon ← caused by **A** | **B reacts**: the creature is killed |
 * | 3 | the creature dies | kill ← **B** ← summon ← **A** | **A stands down.** It ends |
 *
 * **It only ever holds within one move.** Nothing is kept on the match: the
 * chain is handed from wave to wave and thrown away when the move is over
 * (ADR-02). On the next move, and on the next turn, both cards react as usual —
 * so the guard does not cancel what a card does, it bounds one run of immediate
 * reactions. *Old Stump* grows a spore, the snare kills it, and that is the end
 * of it for this move.
 *
 * **A card that wants to chain with itself says so**, with `reactsToItsOwn`
 * (ADR-05: the rule is printed on the card, never hidden in the engine). That is
 * the one thing Duelyst got wrong — its chaining card reopens the door in
 * **code**, and then has nothing to stop it but a coin toss.
 */
type Because = readonly string[];

/** An event nobody's reaction caused: the player's own move. */
const NOBODY: Because = Object.freeze([]);

/** One event, and the cards whose reactions led to it. */
type Caused = {
  readonly event: Event;
  readonly because: Because;
};

/**
 * What a card is recognised by, in a chain of causes: the piece's id, or what
 * the object does and where it lies.
 *
 * **The piece, not its card.** Two Old Stumps are two cards on the board, and
 * each reacts to what the other caused — which is the point of playing two.
 */
function carrierId(carrier: Carrier): string {
  return carrier.object === undefined ? (carrier.piece as string) : `${carrier.object}@${carrier.at}`;
}

/** Whether this card has already caused what is happening — Duelyst's test. */
function alreadyCaused(carrier: Carrier, because: Because): boolean {
  return because.includes(carrierId(carrier));
}

/** One reaction about to happen: what reacts, to what, and where the thing was. */
type Firing = {
  readonly carrier: Carrier;
  readonly trigger: Trigger;
  /** Where the thing happened — what `from: 'event'` counts from. */
  readonly square: Square;
  /** The board its **first** choice is read on — see `whereItHappened`. */
  readonly asHeard: Board;
  /** The cards whose reactions led here — this one goes on the end of it. */
  readonly because: Because;
};

/** The choice a reaction filters the event with: the first one it prints. */
const FIRST_CHOICE = 0;

/** A piece or an object that listens. */
type Carrier = {
  /**
   * Where it stands — what `from: 'self'` counts from, and what `within` is
   * measured from.
   *
   * ⚠️ **Where it stood when the round began**, to be exact. A piece carried away
   * by the very action it hears — one card that kills a minion and exchanges two
   * of your own — acts from the square it **left**, and `triggered` names that
   * square. A declared oddity (review 3.10, finding 11), pinned by a test; no
   * card of the repository reaches it.
   */
  readonly at: Square;
  /** Whose it is: what `whose: 'enemy'` is counted against. */
  readonly side: Side;
  /** The card its work is signed with — its own, or the card an object is. */
  readonly card: Card;
  /** What the object does, when it is an object: then it serves once and goes. */
  readonly object?: ItemKind;
  /**
   * The piece's id, when it is a piece — what it is recognised by in a chain of
   * causes. Absent only for an object, which is recognised by what it does and
   * where it lies.
   */
  readonly piece?: string;
};

/**
 * Everything these events set off, in the order it goes off.
 *
 * Ordered by the **watcher's** square and then by the printed order of its
 * triggers — not by the order of the events. Two pieces rattling on one death
 * must always rattle in the same order, and the position says which is first;
 * the order a list of events happens to be in does not.
 */
function firings(match: Match, listening: Board, caused: readonly Caused[]): readonly Firing[] {
  const going: Firing[] = [];

  for (const { carrier, triggers } of watchers(match, listening, match.cards)) {
    for (const trigger of triggers) {
      for (const { event, because } of caused) {
        // **A card does not react, in one move, to what its own reaction led
        // to** — Duelyst's guard (study of 2026-10-10, §3.2). A card that is
        // meant to chain with itself says so on the card, never in the engine.
        if (trigger.reactsToItsOwn !== true && alreadyCaused(carrier, because)) continue;
        for (const square of heard(trigger, event, carrier)) {
          // How far from the watcher the thing has to have happened: `0` is its
          // own square, which is the snare. Left out, anywhere on the board.
          if (trigger.within !== undefined && distance(carrier.at, square) > trigger.within) continue;
          // The first choice is the filter — *the first ENEMY MINION to come in*.
          // When it allows nothing, this is not the watcher's business, and
          // nothing is said: a square walked on by a friend is not an event
          // anybody has to hear about.
          const asHeard = whereItHappened(trigger, match.board, listening, square);
          if (!concerns(match, asHeard, carrier, trigger, square)) continue;
          going.push({ carrier, trigger, square, because, asHeard });
        }
      }
    }
  }

  return going;
}

/**
 * The pieces and objects of this board that listen, lowest square first, and an
 * object before the piece standing on it.
 *
 * Read off the cards every time, and written on nobody — the same shape as an
 * aura, as a power, as the Chamberlain's question. A piece dies and what it
 * listened for stops on its own.
 */
function watchers(
  match: Match,
  board: Board,
  cards: readonly Card[],
): readonly { readonly carrier: Carrier; readonly triggers: readonly Trigger[] }[] {
  const found: { readonly carrier: Carrier; readonly triggers: readonly Trigger[] }[] = [];

  for (const [at, item] of board.items()) {
    found.push({
      carrier: { at, side: item.side, card: cardOfItem(item.does), object: item.does },
      triggers: [ITEM_TRIGGERS[item.does]],
    });
  }
  for (const unit of board.units()) {
    const card = cardOf(unit.id, cards);
    const triggers = card?.unit?.triggers;
    if (card === undefined || triggers === undefined || triggers.length === 0) continue;
    found.push({ carrier: { at: unit.square, side: unit.side, card, piece: unit.id }, triggers });
  }

  // **The second source: what a spell laid** (3.15). A reaction printed on a
  // piece is read above, off its card; this one is read off the match, because
  // no piece on the board carries it. Two sources, one reader.
  for (const watch of match.watching) {
    const card = cardCalled(watch.card, cards);
    if (card === undefined) continue;
    const at = whereItActs(watch, board);
    // Hung from a piece that is no longer there: the reaction went with it.
    if (at === undefined) continue;
    // What ADR-19 knows it by. A reaction the camp carries has no piece, so it
    // is signed with its card and its camp — two Necrosis of the same camp are
    // one watcher for the guard, which is what the card means.
    found.push({ carrier: { at, side: watch.side, card, piece: knownAs(watch) }, triggers: [watch.trigger] });
  }

  // Lowest square first. **An object before the piece standing on it**, and
  // that costs nothing: `sort` is stable, and the objects went into the list
  // first. A tiebreak written out would be dead code — no object and no piece
  // on one square can go off on the same event, because an object only ever
  // hears an arrival on its own square, and a square with a piece on it is a
  // square nothing arrives on (measured by mutation, 2026-10-09).
  return found.sort((a, b) => a.carrier.at - b.carrier.at);
}

/**
 * **Where a laid reaction acts from** — the square it is remembered at, the
 * piece it hangs from, or, when it says neither, the camp's **hero** (3.15).
 *
 * It needs a square for three things: `within` is measured from it, `from:
 * 'self'` counts from it, and the firing order is read off it. A camp has
 * exactly one hero, so the last answer is always there and a replay finds the
 * same.
 *
 * Nothing at all when the piece it hangs from has left the board: the reaction
 * is over, and no line had to be cleaned up.
 */
function whereItActs(watch: Watch, board: Board): Square | undefined {
  if (watch.at !== undefined) return watch.at;
  if (watch.on === undefined) return board.heroOf(watch.side)?.square;
  return board.units().find((unit) => unit.id === watch.on)?.square;
}

/**
 * **What ADR-19 knows a laid reaction by.**
 *
 * The piece it hangs from, when there is one — then it is the same watcher as
 * that piece, which is what *Vieille souche* means: two stumps are two cards.
 *
 * Otherwise its **card and its camp**, and nothing finer. Two Necrosis of one
 * camp are one watcher, and so are two memories *Cycle* keeps on two corpses:
 * ADR-19 is about a card not reacting to its own doing, and those are the one
 * card. A reaction carried by a camp has no piece to be told apart by, and the
 * square it is remembered at is deliberately left out of the name.
 */
function knownAs(watch: Watch): string {
  return watch.on ?? `${watch.card}@${watch.side}`;
}

/**
 * The squares this event means, for a watcher listening for that — none when the
 * event is not the one it listens for.
 */
function heard(trigger: Trigger, event: Event, carrier: Carrier): readonly Square[] {
  switch (trigger.when) {
    case ON_KILLED:
      return event.type === KILLED ? [event.square] : [];
    case ON_SUMMONED:
      return event.type === SUMMONED ? [event.square] : [];
    case ON_ENTERED:
      return entered(event);
    case ON_TURN_BEGAN:
      // **Its own camp's turn, and not the other's.** Every card that has ever
      // wanted this says *« au début de votre tour »*; a card that wanted both
      // would be a decision, and nobody has taken it. The turn names no square,
      // so the watcher's own stands for it — which makes `within: 0` true of it
      // and `from: 'event'` its own square.
      return event.type === TURN_BEGAN && event.side === carrier.side ? [carrier.at] : [];
  }
}

/**
 * The squares a piece **arrived on** in this event.
 *
 * The ten ways of arriving that story 3.8 listed, read off the events instead of
 * off ten call sites. Two of them move **two** pieces — the Thief's trade and the
 * Mage's permutation — so both squares are read, the one named first: the piece
 * the event names went to `to`, the one it traded with went the other way.
 *
 * Setting a match up is the eleventh way, and it is not here: nothing is laid
 * before turn one, so nothing was ever waiting.
 */
function entered(event: Event): readonly Square[] {
  switch (event.type) {
    case MOVED:
    case TELEPORTED:
    case PUSHED:
    case FOLLOWED:
      return [event.to];
    case SUMMONED:
      return [event.square];
    case SWAPPED:
    case SWAPPED_PLACES:
      return [event.to, event.from];
    default:
      return [];
  }
}

/**
 * Whether this is the watcher's business at all — its **first choice**, read on
 * the square the event happened on.
 *
 * A trigger carries no "whose piece" and no "which piece" of its own: the words
 * of `Target` say it, and this asks them.
 *
 * **A trigger with no choice at all hears nothing**, and the validator refuses
 * it: every effect names a choice by its number, so one with none would hand its
 * effect a square that does not exist. This is the engine's answer for a card
 * nobody validated (ADR-02) — silence, rather than a broken match.
 */
function concerns(match: Match, asHeard: Board, carrier: Carrier, trigger: Trigger, square: Square): boolean {
  const first = trigger.does.choices[0];
  if (first === undefined) return false;
  return allowed({ ...match, board: asHeard }, carrier, first, [], square).length > 0;
}

/**
 * **The board a reaction's first choice is read on** — the one the piece the
 * event speaks of is standing on (3.15).
 *
 * For everything but a death that is the board as it is now: a piece that has
 * just arrived is on it, which is what lets the Hunter's snare ask for *an
 * enemy minion*. A **death** is the other way round — the victim has just been
 * taken off, and *« chaque minion ennemi qui meurt »* would find nobody to
 * look at. So the dead piece is put back, on its own square, **for the first
 * choice and for nothing else**: the squares the reaction then picks are read
 * on the real board, where that square is free again and a spore may grow on
 * it.
 */
function whereItHappened(trigger: Trigger, board: Board, listening: Board, square: Square): Board {
  if (trigger.when !== ON_KILLED) return board;
  const dead = listening.unitAt(square);
  // Somebody has taken the square since — then it is theirs, and the corpse
  // has no business being read there.
  if (dead === undefined || board.unitAt(square) !== undefined) return board;
  return board.withUnit({ ...dead, square });
}

/** The squares a choice allows, as a list a draw can be made from. */
function allowed(
  match: Match,
  carrier: Carrier,
  target: Target,
  chosen: readonly Square[],
  square: Square,
): readonly Square[] {
  return squaresFor(target, {
    // Read on the board IN FORCE, exactly as a player's choices are: a range
    // held for a turn is a range that aims (3.2).
    board: boardInForce(match),
    side: carrier.side,
    chosen,
    homeZoneDepth: match.rules.homeZoneDepth,
    // **What is acting, by its colours** (4.7) — the card the reaction is
    // signed with, which is the right answer for a reaction a spell posed:
    // nothing may be standing where it acts from. Only `same` and `other`
    // read it. An object of the board is signed with the card that laid it.
    acts: colorsOf(carrier.card.cost),
    event: square,
    self: carrier.at,
  }).squares();
}

/**
 * Every reaction of one wave, in order, each reading the match the one before it
 * left — and each labelling what it produced with itself, so the wave after can
 * tell who caused what.
 */
function fire(match: Match, going: readonly Firing[]): { readonly match: Match; readonly events: readonly Caused[] } {
  let after = match;
  const said: Caused[] = [];

  for (const firing of going) {
    const done = one(after, firing);
    after = done.match;
    const because: Because = [...firing.because, carrierId(firing.carrier)];
    said.push(...done.events.map((event) => ({ event, because })));
  }

  return { match: after, events: said };
}

/**
 * One reaction doing its work.
 *
 * ⚠️ **An object on the ground wears out; a piece does not.** It is the one thing
 * that decides whether a run of reactions can be built at all (study of
 * 2026-10-10, §8): an object serves once and leaves, so each one it crosses
 * shortens the run by one, and three snares round a stump make seven waves that
 * end by themselves. A piece reacts for as long as it stands there — which is
 * why the guard against reacting to one's own doing exists, and why the bound of
 * the rules exists behind it.
 */
function one(match: Match, firing: Firing): Played {
  const { carrier, trigger, square } = firing;

  // An object serves **once** and goes, so it is read off the board again: two
  // arrivals on one square in a single round must not spring it twice. A piece
  // is not re-read — it heard the thing, and what it heard may have been its
  // own death.
  if (carrier.object !== undefined && match.board.itemAt(carrier.at)?.does !== carrier.object) {
    return { match, events: [] };
  }

  // Each choice is **drawn**, among what the choice allows, in order — the
  // player is not there to click (ADR-18). The first one was already read to
  // know this was the watcher's business; it is drawn again here, so one rule
  // covers all of them.
  const chosen: Square[] = [];
  let draws = match.draws;
  for (const [which, target] of trigger.does.choices.entries()) {
    // The **first** choice is the filter, and it is read on the board the
    // thing happened on — with the dead piece back on its square, when it was
    // a death. Every other choice is read on the board as it is now.
    const reading = which === FIRST_CHOICE ? firing.asHeard : match.board;
    const drawn = pick(draws, allowed({ ...match, board: reading, draws }, carrier, target, chosen, square));
    draws = drawn.draws;
    // Nowhere to put it: *Nécrose* on a corpse walled in on every side. Nothing
    // grows, and that is **said** — never a refusal, because nobody has just
    // typed anything (3.10, decision 7).
    if (drawn.chosen === undefined) {
      return {
        match: { ...match, draws },
        events: [
          { type: NO_SQUARE_TO_PICK, side: carrier.side, card: carrier.card.id, when: trigger.when, square, at: carrier.at },
        ],
      };
    }
    chosen.push(drawn.chosen);
  }

  // One event each, and no two for one fact: an object's going off is `sprung`,
  // and it is gone with it; a piece's is `triggered`, and it stays.
  const events: Event[] =
    carrier.object === undefined
      ? [{ type: TRIGGERED, side: carrier.side, card: carrier.card.id, when: trigger.when, square, at: carrier.at }]
      : [{ type: SPRUNG, side: carrier.side, square: carrier.at }];
  const board = carrier.object === undefined ? match.board : match.board.withoutItem(carrier.at);

  let after: Match = { ...match, board, draws };
  for (const effect of trigger.does.effects) {
    // **The board it heard is handed over too** (4.7): a summon that copies a
    // piece reads it there, because the dead one is no longer on the board.
    const done = apply(effect, after, carrier.side, chosen, carrier.card, board, undefined, firing.asHeard);
    // An effect that cannot take what it was drawn would be a **refusal** to a
    // player; nobody is there to be refused. The validator has already refused
    // the card, and this is the engine's last line (ADR-02).
    if (typeof done === 'string') {
      throw new Error(`${carrier.card.id} triggered on ${squareName(square)} and its effect answered ${done}`);
    }
    after = done.match;
    events.push(...done.events);
  }

  return { match: after, events };
}

/**
 * The card a piece was made from — the id itself, then the id without its
 * number, because a summoned unit is numbered (`herald-1` from `herald`).
 */
function cardOf(id: string, cards: readonly Card[]): Card | undefined {
  return cardCalled(id, cards) ?? cardCalled(id.replace(/-\d+$/, ''), cards);
}
