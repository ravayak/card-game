/**
 * **« Quand ceci arrive, fais cela »** — the *trigger* of story 3.10.
 *
 * ⚠️ **Two files, one letter apart.** This one holds what **a card prints** —
 * the words, and the data for the case objects. `match/triggers.ts` is the
 * **engine**: who listens, in what order, what each one draws. Saying "it is in
 * trigger.ts" is ambiguous, so say which (review 3.10, finding 14).
 *
 * Until this story nothing in the engine reacted to anything. A modifier holds
 * a **state** for a while (ADR-15); none of them ever looked at what was
 * happening. Four cards were waiting: *Cycle*, *Nécrose* and *Vieille souche*
 * of the Druid, and the Hunter's **snare**, which story 3.8 delivered by sewing
 * its trigger by hand — one object, one event.
 *
 * ### A death rattle is not a mechanism of its own
 *
 * It is **a trigger whose event is "a piece has died"**. So there is one thing
 * here, not two: the snare is the case that listens for a piece coming in,
 * *Nécrose* the case that listens for a death. Same mechanism, two events.
 *
 * ### The list of events that trigger is CLOSED
 *
 * Four, and no more without a decision (settled 2026-10-09). Not forever — but
 * the engine switches exhaustively everywhere, so adding a fifth **breaks the
 * build** until somebody has said what it does. That is one line and one
 * decision. With an open list a card could listen for anything, and nobody
 * would know any more what goes off when.
 *
 * ### Nothing is drawn by the player
 *
 * A trigger has nobody to click: it goes off on its own, turns after the card
 * was played. So each of its choices is **drawn at random** among the squares
 * the choice allows (`match/triggers.ts`, ADR-18) — which is why the draw and
 * the trigger are one story. Neither delivers a card without the other.
 */
import { type ItemKind, KILLER } from '../board';
import { type Card } from './card';
import { KILL, type Spell } from './effect';
import { ENEMY, FROM_EVENT, MINION, UNIT } from './target';

/** A piece has died — the **death rattle**: *Nécrose*, *Vieille souche*. */
export const ON_KILLED = 'killed';
/**
 * A piece has come onto a square — the **snare**.
 *
 * Every way of arriving counts, and there are many: walking, a Rider's leap, an
 * Escort following its hero, an Escort stepping aside, the Thief's trade, a
 * creature summoned, a hero teleported, a unit pushed, two of your own
 * exchanged. *Arriving is arriving, whatever brought it* — the rule story 3.8
 * wrote by hand across ten call sites, and which is now read off the events once.
 */
export const ON_ENTERED = 'entered';
/** A creature has arrived from a card — *Cycle*. Arriving counts as entering too, and both may go off. */
export const ON_SUMMONED = 'summoned';
/** A camp's turn has begun — *Cycle*, by what the card ends up saying. */
export const ON_TURN_BEGAN = 'turnBegan';

export const WHENS = Object.freeze([ON_KILLED, ON_ENTERED, ON_SUMMONED, ON_TURN_BEGAN] as const);
export type When = (typeof WHENS)[number];

/**
 * What a piece or an object listens for, and what it does about it.
 *
 * **Its first choice is the filter.** A trigger carries no "whose piece" and no
 * "which piece" of its own: its first choice says `from: 'event'`, and the words
 * of `Target` do the rest — `whose: 'enemy'`, `role: 'minion'`, and so on. When
 * that choice allows nothing, the trigger does not go off. The snare's whole
 * rule — *the first **enemy minion** to come in* — is written that way, in the
 * card's own language, and not one line of it is in the engine.
 */
export type Trigger = {
  readonly when: When;
  /**
   * How far from the piece that carries it the event has to have happened, in
   * hero steps. **Left out: anywhere on the board.**
   *
   * `0` is its own square, which is the snare: a minion coming in two squares
   * away is nothing to it.
   */
  readonly within?: number;
  /** The choices to draw, then the effects — a spell's own shape (`Spell`). */
  readonly does: Spell;
  /**
   * **This card reacts even to what its own reaction led to.** Absent, and that
   * is the ordinary case, it does not: within one move, a card stands down once
   * it finds itself in the chain of causes (`match/triggers.ts`, Duelyst's
   * guard, study of 2026-10-10 §3.2).
   *
   * **It is written on the card and nowhere else** (ADR-05). A card that chains
   * with itself is a card whose printed text has to say so, because a player who
   * reads *« each time a piece dies… »* must be able to tell whether it means
   * the deaths it causes itself. Duelyst has exactly one such card, and it
   * reopens the door in **code** — after which nothing but a coin toss stops it.
   *
   * ⚠️ **Whoever writes `true` here owes the card its own bound**, printed: a
   * number of times, a cost, a draw. `rules.cascadeCap` is the engine's last
   * resort, not a rule a player can read.
   */
  readonly reactsToItsOwn?: boolean;
};

/**
 * What each **case object** listens for — the general mechanism taking over from
 * the hand-sewn one (3.10, decision 4).
 *
 * `killer` is the Hunter's snare: the first **enemy minion** to come onto its
 * square dies. Everything that used to be written in `match/items.ts` is here,
 * as data:
 *
 * | What the snare says | How it is written |
 * |---|---|
 * | a piece **comes in** | `when: ON_ENTERED` |
 * | **on its own square** | `within: 0` |
 * | of the **other camp** | `whose: ENEMY` — counted from the object's own camp |
 * | and **not a hero** | `role: MINION` |
 * | it **dies** | `effects: [{ does: KILL, what: 0 }]` |
 *
 * *A card played from the hand may cost material, never the match*
 * (`Docs/classes.md`) — that is what `role: MINION` buys, and it is the card's
 * own word now, not a line of engine saying "unless it is a hero".
 *
 * **The object goes with its work**: an object waits, acts once and leaves. That
 * is not an effect — it is what an object **is** — so the firing does it, and
 * says `sprung`.
 */
export const ITEM_TRIGGERS: Readonly<Record<ItemKind, Trigger>> = Object.freeze({
  [KILLER]: {
    when: ON_ENTERED,
    within: 0,
    does: {
      choices: [{ what: UNIT, from: FROM_EVENT, range: 0, whose: ENEMY, role: MINION }],
      effects: [{ does: KILL, what: 0 }],
    },
  },
});

/**
 * The card an object's work is signed with.
 *
 * An object has no card: nobody holds it, nobody pays for it again. But the
 * events want a name — `killed` says `by` — and the effects are applied by the
 * same machinery as a card's. So the engine reads the object **as the card it
 * is**: its id is what it does, it **costs nothing**, and it **prints no unit**.
 * Both of those are true of an object, which is why this is not a pretend card.
 */
export function cardOfItem(kind: ItemKind): Card {
  return { id: kind, cost: {} };
}
