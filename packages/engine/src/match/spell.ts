/**
 * Playing a card: checking what the player picked, taking his crystals, and
 * applying what the card says (story 3.1).
 *
 * The screen proposes, the engine disposes (ADR-06). Everything the screen
 * offered is checked again here, square by square, because a caller in plain
 * JavaScript can send anything at all — and because a server will one day be
 * the one deciding (ADR-09).
 *
 * A card costs crystals and **no activation**: the PRD sets no limit on how
 * many cards a turn holds, only the crystals do (§8.1).
 */
import {
  type Board,
  type Direction,
  type Side,
  type Square,
  type Terrain,
  type Unit,
  BLOCKS_ENEMIES,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  BARE_MOVE_COST,
  DIRECTIONS,
  fileOf,
  needsFacing,
  reachOf,
  rankOf,
  SIDES,
  opposing,
  squareName,
  step,
} from '../board';
import {
  type Card,
  DISCARD,
  EMPTY,
  EXPOSED,
  type Effect,
  FACE,
  FREED,
  GENERIC,
  GIVE_ACTIVATION,
  ARMOR,
  GROUND,
  RAISE,
  RAZE,
  LAY,
  type Ground,
  HOLD,
  WATCH,
  HOME_ZONE,
  KILL,
  PUSH,
  RANGE,
  SQUARE,
  SUMMON,
  SWAP_PLACES,
  type CardId,
  type Spell,
  TELEPORT,
  UNGROUND,
  type Zone,
  cardCalled,
  cardOfUnit,
  colorsOf,
  squaresFor,
  squaresOfZone,
} from '../cards';
import { type Action, USE_POWER } from './action';
import {
  ACTIVATION_GIVEN,
  BAD_CHOICE,
  CARD_NOT_IN_HAND,
  CARD_PLAYED,
  DECK_EMPTY,
  DISCARDED,
  DREW,
  CRYSTALS_SPENT,
  type Event,
  FACED,
  ARMOR_GIVEN,
  GROUNDED,
  RAZED,
  LAID,
  HELD,
  WATCH_LAID,
  KILLED,
  NOTHING_TO_DISCARD,
  NOTHING_TO_TURN,
  NOT_YOUR_UNIT,
  NO_POWER_TO_USE,
  POWER_USED,
  POWER_USED_THIS_TURN,
  UNIT_CANNOT_ACT,
  NOT_ENOUGH_CRYSTALS,
  NO_FACING_GIVEN,
  PUSHED,
  type Refusal,
  NO_SQUARE_TO_TOUCH,
  SUMMONED,
  SWAPPED_PLACES,
  TELEPORTED,
  UNKNOWN_FACING,
} from './event';
import { boardInForce, effectiveArmor, frozen } from './in-force';
import { DISCARDING, type Match, type Watch, handOversTaken } from './match';
import { type Modifier, type On } from './modifier';
import { type Color } from './rules';
import { type Played, heroOf, withSide } from './turn';

/** One hand-over more: the turn in which the other camp may answer (4.9). */
const ANSWERING_TURN = 1;

/**
 * **It cast from its shelter, so the shelter stops hiding it** (4.9).
 *
 * Settled by the user on 2026-12-10: *« Frapper à distance (archer) ou jeter un
 * sort à distance demande à s'exposer lors de son tour et du tour de
 * l'adversaire qui peut donc répondre. »*
 *
 * ⚠️ **Only when the card names a square other than its own.** A card that
 * does nothing but arm or turn the piece itself calls nobody over: « une carte
 * qui ne vise que soi-même — s'armurer, se tourner — n'expose pas », put to him
 * the same day and answered « ça me paraît cohérent ».
 *
 * Hands back the match unchanged when there is nothing to expose, so the two
 * callers read one line and not a branch.
 */
function exposedByCasting(match: Match, side: Side, acting: Square | undefined, chosen: readonly Square[]): Played {
  const events: Event[] = [];
  if (acting === undefined || match.board.terrainAt(acting)?.protects !== true) return { match, events };
  if (!chosen.some((square) => square !== acting)) return { match, events };

  const piece = match.board.unitAt(acting);
  if (piece === undefined) return { match, events };

  const until = handOversTaken(match) + ANSWERING_TURN;
  const change = { does: EXPOSED } as const;
  events.push({ type: HELD, side, change, until });

  return { match: { ...match, modifiers: [...match.modifiers, { change, on: { unit: piece.id }, until }] }, events };
}

/** What a card asks for is paid, or the action is refused. */
export function playCard(match: Match, action: Extract<Action, { card: unknown }>): Played | Refusal {
  const camp = match.sides[action.by];
  if (!camp.hand.includes(action.card)) return CARD_NOT_IN_HAND;

  const card = cardCalled(action.card, match.cards);
  if (card === undefined) return CARD_NOT_IN_HAND;

  const paid = payment(card, action.pay, camp.crystals.available);
  if (paid === undefined) return NOT_ENOUGH_CRYSTALS;

  const chosen = checked(card, action.choices, match, action.by);
  if (chosen === undefined) return BAD_CHOICE;

  // Which way a shooter looks is the player's to say, and it is said here rather
  // than inside the effect: nothing of the match has changed yet, so a refusal
  // costs nothing. A direction is wanted when the card **puts its unit down**
  // and that unit reads one — a card that prints a unit but kills instead wants
  // none (3.6).
  const shape = card.unit?.coverage?.shape;
  const effects = spellOf(card).effects;
  // Two cards want one: the one that **puts a shooter down**, and the one that
  // **turns one** (3.8). A card doing both would want two directions, and the
  // validator refuses it rather than let the engine pick.
  const putsOneDown = effects.some((effect) => effect.does === SUMMON) && shape !== undefined && needsFacing(shape);
  const turnsOne = effects.some((effect) => effect.does === FACE);
  const wantsFacing = putsOneDown || turnsOne;
  if (action.facing !== undefined && !DIRECTIONS.includes(action.facing)) return UNKNOWN_FACING;
  if (wantsFacing && action.facing === undefined) return NO_FACING_GIVEN;
  if (!wantsFacing && action.facing !== undefined) return NOTHING_TO_TURN;

  // Spent, and out of the hand: one copy, the first one — two copies of a card
  // are two ids the same, and the player pointed at neither in particular.
  const at = camp.hand.indexOf(action.card);
  const hand = [...camp.hand.slice(0, at), ...camp.hand.slice(at + 1)];
  const spent = { available: paid.left, spent: [...camp.crystals.spent, ...paid.given] };
  // **Played is shown** (5.1): the card goes into the match's own memory of what
  // both camps have seen, so that `matchSeenBy` can still hand it to the screen
  // of the camp facing it — even when the card leaves nothing on the board.
  // Once, never twice: two copies of a card are one card that has been seen.
  const played = withSide(match, action.by, { ...camp, hand, crystals: spent });
  const beforeEffect: Match = match.shown.includes(card.id)
    ? played
    : { ...played, shown: [...match.shown, card.id] };

  const events: Event[] = [
    { type: CARD_PLAYED, side: action.by, card: card.id },
    { type: CRYSTALS_SPENT, side: action.by, colors: paid.given },
  ];

  // Every effect the card prints, in order, each one reading the match the one
  // before it left: a card may do more than one thing.
  let after = beforeEffect;
  for (const effect of effects) {
    // `beforeEffect.board` is the board as the card found it — what a Force Wall
    // covers, and must give back when it lets go (3.2, M4 of the review).
    const done = apply(effect, after, action.by, chosen, card, beforeEffect.board, action.facing);
    // An effect may find that the choice it was handed cannot take it — a body
    // with no reach, asked to turn. That is a **refusal**, not an impossible
    // card: nothing of the match changes, and `play` says why (review 3.5).
    if (typeof done === 'string') return done;
    after = done.match;
    events.push(...done.events);
  }

  // **The hero is who plays a card**, so he is who pays for casting out of a
  // shelter. Read on the board the card FOUND, not the one it left: a spell
  // that moves him must not change who was exposed.
  const bared = exposedByCasting(after, action.by, match.board.heroOf(action.by)?.square, action.choices);
  events.push(...bared.events);

  return { match: bared.match, events };
}

/**
 * A payment that would work — what a screen may offer in one click, and what
 * the player may change before sending it. Coloured costs take their colour;
 * the generic part takes the colours the camp holds **most** of, so that the
 * rare ones stay in hand. Nothing here decides anything: the action carries
 * the player's own choice, and that is what the engine checks.
 */
export function crystalsFor(card: Card, available: readonly Color[]): readonly Color[] | undefined {
  const left = [...available];
  const given: Color[] = [];

  const take = (at: number): void => {
    given.push(left[at] as Color);
    left.splice(at, 1);
  };

  for (const [colour, count] of Object.entries(card.cost)) {
    if (colour === GENERIC) continue;
    for (let taken = 0; taken < count; taken += 1) {
      const at = left.indexOf(colour);
      if (at < 0) return undefined;
      take(at);
    }
  }

  for (let taken = 0; taken < (card.cost[GENERIC] ?? 0); taken += 1) {
    if (left.length === 0) return undefined;
    take(left.indexOf(plentiful(left)));
  }

  return given;
}

/** The colour the camp holds most of — the one it can most afford to spend. */
function plentiful(crystals: readonly Color[]): Color {
  const count = (colour: Color): number => crystals.filter((other) => other === colour).length;
  return [...crystals].sort((a, b) => count(b) - count(a))[0] as Color;
}

/**
 * How a card is played. A card that says nothing is a creature: it is summoned
 * on an empty square of its own camp, inert for the turn (PRD 7.1, the same
 * rule as the deployment). A card that wants anything else carries its own
 * spell, and this reads it as written.
 */
function spellOf(card: Card): Spell {
  if (card.spell !== undefined) return card.spell;
  if (card.unit === undefined) throw new Error(`${card.id} neither prints a unit nor does anything`);

  return {
    choices: [{ what: SQUARE, must: [EMPTY, HOME_ZONE] }],
    effects: [{ does: SUMMON, where: 0 }],
  };
}

/** The crystals handed over, if they pay the card and the camp holds them (ADR-17). */
function payment(
  card: Card,
  pay: readonly Color[],
  available: readonly Color[],
): { given: readonly Color[]; left: readonly Color[] } | undefined {
  const left = [...available];
  for (const color of pay) {
    const at = left.indexOf(color);
    if (at < 0) return undefined; // offering a crystal one does not hold
    left.splice(at, 1);
  }

  // A coloured cost takes that colour and nothing else; the generic part takes
  // anything, in any mix (ADR-17). Colours first, so that a generic crystal
  // never eats the white a white cost was waiting for. What is offered has to
  // match exactly: no change is given.
  const offered = [...pay];
  for (const [colour, count] of Object.entries(card.cost)) {
    if (colour === GENERIC) continue;
    for (let taken = 0; taken < count; taken += 1) {
      const at = offered.indexOf(colour);
      if (at < 0) return undefined; // a colour takes its own, or nothing
      offered.splice(at, 1);
    }
  }
  for (let taken = 0; taken < (card.cost[GENERIC] ?? 0); taken += 1) {
    if (offered.length === 0) return undefined; // not enough handed over
    offered.splice(0, 1); // generic takes whatever is left, in any mix
  }
  if (offered.length > 0) return undefined; // more handed over than asked for

  return { given: pay, left };
}

/** The squares picked, if the card allows every one of them, in order. */
function checked(
  card: Card,
  choices: readonly Square[],
  match: Match,
  side: Side,
  spell: Spell = spellOf(card),
  self?: Square,
): readonly Square[] | undefined {
  const wanted = spell.choices;
  if (choices.length !== wanted.length) return undefined;

  // A card that teleports the hero is a card he is about to leave his square
  // for: `uncontrolled` has to be read without him (PRD 4.2). No other effect
  // moves anyone before its choices are made.
  const leaves = spell.effects.some((effect) => effect.does === TELEPORT);
  const leaving = leaves ? heroOf(match.board, side).square : undefined;

  const chosen: Square[] = [];
  for (const target of wanted) {
    const square = choices[chosen.length] as Square;
    const allowed = squaresFor(target, {
      // What may be aimed at is read on the board IN FORCE: a range held for a
      // turn is a range that aims (3.2). What gets written stays on `match.board`.
      board: boardInForce(match),
      side,
      chosen,
      homeZoneDepth: match.rules.homeZoneDepth,
      // **What is acting, by its colours** (4.7) — the card being played, or
      // the card of the piece using its power, which is the same `card` here.
      // Only `same` and `other` read it.
      acts: colorsOf(card.cost),
      ...(leaving === undefined ? {} : { leaving }),
      ...(self === undefined ? {} : { self }),
    });
    if (!allowed.has(square)) return undefined;
    chosen.push(square);
  }

  return chosen;
}

/**
 * What the effect does to the match, and what it says it did.
 *
 * Shared with the firing of a trigger (3.10): a card played, a piece's power and
 * something that went off all apply their effects the same way — in order, each
 * reading the match the one before it left.
 */
export function apply(
  effect: Effect,
  match: Match,
  side: Side,
  chosen: readonly Square[],
  card: Card,
  asFound: Board,
  facing: Direction | undefined,
  /**
   * **The board the effect HEARD**, when a reaction is going off — the one
   * with the dead piece back on its square (3.15). `like` reads its copy
   * there, because the board as it stands no longer carries the dead one.
   *
   * Left out, it is `asFound`: a card played from the hand hears nothing, and
   * the two boards are the same.
   */
  asHeard: Board = asFound,
): Played | Refusal {
  const board = match.board;
  const at = (which: number): Square => chosen[which] as Square;
  /**
   * **The squares one effect touches** — its choice's square alone, or the whole
   * zone the card prints around it (3.11).
   *
   * Read on the board **in force**, as a player's own choices are: a piece
   * dispelled this turn holds nothing, and a zone that asks for an uncontrolled
   * square must see that. Always in a written order — **by square, lowest
   * first** — because nine squares is nine events, and a replayed match must not
   * diverge.
   */
  const over = (which: number, zone: Zone | undefined): readonly Square[] =>
    zone === undefined
      ? [at(which)]
      : squaresOfZone(zone, at(which), {
          board: boardInForce(match),
          side,
          chosen,
          homeZoneDepth: match.rules.homeZoneDepth,
        }).squares();

  /**
   * **An effect that found nothing to touch says so** (3.16, settled by the
   * user 2026-10-12). A zone can come back empty — the Awaken on a lone wood
   * somebody stands in — and before this the engine answered with silence: the
   * crystals were gone and the screen had no way to warn the player.
   *
   * Not a refusal: the card and the click were both allowed. It is the board
   * that turned out empty. Same shape as `noSquareToPick`, for the same reason.
   */
  const nothingTouched = (which: number): Event => ({
    type: NO_SQUARE_TO_TOUCH,
    side,
    does: effect.does,
    square: at(which),
  });

  switch (effect.does) {
    case SUMMON: {
      // Inert: it neither walks nor strikes this turn (PRD 7.1). It holds what
      // its card reaches from the moment it lands, and nothing has to be done
      // for that — control is read off the board.
      //
      // ⚠️ **A piece put down here does not play the card it came from.** It
      // arrives, it is said to have arrived, and that is all: the spell of the
      // card that prints it is never resolved. Written down because it is what
      // keeps a chain of reactions from growing on its own (PRD 7.1, study of
      // the reaction loop 2026-10-10 §3.4, §10.2) — a card that summoned and
      // whose summoned piece played the card again would be a loop with nothing
      // to stop it but the bound of the rules. Duelyst has the same rule, for
      // the same reason.
      // One creature per square of the zone, each numbered on its own (3.11):
      // the Druid's Awaken raises a whole grove at once. Without a zone there is
      // one square and one creature, which is every other card.
      let landed = match;
      const arrived: Event[] = [];
      for (const square of over(effect.where, effect.zone)) {
        const one = summoned(whatLands(effect.card, effect.like, card, match, asHeard, at), square, side, landed, facing);
        const camp = landed.sides[side];
        landed = withSide({ ...landed, board: landed.board.withUnit(one) }, side, {
          ...camp,
          inert: [...camp.inert, one.id],
        });
        arrived.push({ type: SUMMONED, side, id: one.id, square });
      }
      if (arrived.length === 0) return { match, events: [nothingTouched(effect.where)] };
      // A creature put down on an enemy object springs it like anybody else:
      // arriving is arriving, whatever brought it — said by the event, and heard
      // by whatever was listening (3.10).
      return { match: landed, events: arrived };
    }
    case GROUND: {
      const ground = terrainOf(effect.ground, side);
      let after = board;
      const laid: Event[] = [];
      for (const square of over(effect.where, effect.zone)) {
        after = after.withTerrain(square, ground);
        laid.push({ type: GROUNDED, side, square });
      }
      if (laid.length === 0) return { match, events: [nothingTouched(effect.where)] };
      return { match: { ...match, board: after }, events: laid };
    }
    case ARMOR: {
      // **A token is written on the board**, right where a blow comes to take it
      // back (PRD 6.2): armour counts blows absorbed, and taking one gives
      // nothing back. So nothing expires and no modifier is needed — a token
      // lasts until somebody strikes.
      let after = board;
      const given: Event[] = [];
      for (const square of over(effect.to, effect.zone)) {
        const unit = after.unitAt(square);
        // The choice asks for a unit, and so does a zone that gives armour; a
        // card validated by `problemsWith` cannot point anywhere else. An empty
        // square is therefore passed over rather than refused — a zone that
        // covers nine squares is not wrong for covering an empty one.
        if (unit === undefined) continue;
        const written = (unit.armor ?? NO_ARMOR) + effect.count;
        after = after.withoutUnit(square).withUnit({ ...unit, armor: written });
        // **`now` is what the piece really carries**, blessing included (3.18):
        // the Priest's token is read, not written, so a card that writes one
        // on a blessed minion used to under-report by exactly that one.
        const now = effectiveArmor(match, { ...unit, armor: written }, after);
        given.push({ type: ARMOR_GIVEN, side: unit.side, id: unit.id, square, now });
      }
      if (given.length === 0) return { match, events: [nothingTouched(effect.to)] };
      return { match: { ...match, board: after }, events: given };
    }
    case RAZE: {
      const razed = over(effect.where, effect.zone);
      // The card asks for a square that carries terrain (`hasGround`), so there
      // is something here. Nothing is written on the unit standing on it: the
      // board in force reads the ground every time, so it simply stops getting
      // the shelter, the range and the protection (ADR-15).
      //
      // **Razing a Force Wall reveals what it was covering, at once** (3.9,
      // settled 2026-10-09). The wall hides a hill, it does not destroy it
      // (settled 2026-09-27) — so razing the wall gives the hill back, and
      // **now**, not at the sweep two hand-overs later. The modifier that was
      // going to do it goes with the wall, or it would write the ground a
      // second time over whatever is there by then.
      // Whether or not it was covering something: the modifier goes. Left
      // behind on a bare square it would fire at the sweep and **delete any
      // terrain laid there in between** — found by the test just below.
      let after = board;
      let left = match.modifiers;
      const gone: Event[] = [];
      for (const square of razed) {
        ({ board: after, modifiers: left } = withoutGround(after, left, square));
        gone.push({ type: RAZED, side, square });
      }
      if (gone.length === 0) return { match, events: [nothingTouched(effect.where)] };
      return { match: { ...match, board: after, modifiers: left }, events: gone };
    }
    case RAISE: {
      // **The terrain goes and the creature lands, square by square** (3.16) —
      // one gesture, never two. Two effects one after the other cannot do it:
      // once the first has taken the woods away, nothing says where a tree
      // stood any more. See `RAISE` in `cards/effect.ts` for the whole of why.
      //
      // The zone asks for a free square — the validator refuses a card that
      // does not — so the creature always lands where the terrain went, and a
      // wood somebody stands in is never in the zone at all: it keeps its
      // terrain, and nothing rises from it.
      let raised = match;
      const events: Event[] = [];
      for (const square of over(effect.where, effect.zone)) {
        const { board: bare, modifiers } = withoutGround(raised.board, raised.modifiers, square);
        const one = summoned(putDown(effect.card, card, match), square, side, { ...raised, board: bare, modifiers }, facing);
        const camp = raised.sides[side];
        raised = withSide(
          { ...raised, board: bare.withUnit(one), modifiers },
          side,
          { ...camp, inert: [...camp.inert, one.id] },
        );
        events.push({ type: RAZED, side, square }, { type: SUMMONED, side, id: one.id, square });
      }
      if (events.length === 0) return { match, events: [nothingTouched(effect.where)] };
      return { match: raised, events };
    }
    case LAY: {
      const square = at(effect.where);
      // Nothing springs here: the object is **laid**, it does not arrive on
      // anybody. The card asks for an empty square of its own camp anyway.
      //
      // **`hidden` is carried from the card onto the board** (3.14): it is the
      // board that knows what each camp sees, because it is the board that is
      // written out. The event says nothing of it — `laid` is told to the camp
      // that laid it, and the other camp is not shown the line at all.
      const laid = { does: effect.item, side, ...(effect.hidden === true ? { hidden: true } : {}) };
      return {
        match: { ...match, board: board.withItem(square, laid) },
        events: [{ type: LAID, side, square }],
      };
    }
    case KILL: {
      const square = at(effect.what);
      const victim = standing(board, square);
      return {
        match: { ...match, board: board.withoutUnit(square) },
        events: [{ type: KILLED, side: victim.side, id: victim.id, square, by: card.id }],
      };
    }
    case TELEPORT: {
      const from = heroOf(board, side).square;
      const to = at(effect.to);
      const unit = standing(board, from);
      return {
        match: dated({ ...match, board: board.moveUnit(from, to) }, unit),
        events: [{ type: TELEPORTED, side: unit.side, id: unit.id, from, to }],
      };
    }
    case PUSH: {
      const from = at(effect.who);
      const unit = standing(board, from);
      const to = away(heroOf(board, side).square, from, board, unit.side);
      if (to === undefined) return { match, events: [] }; // nowhere to go: the push is spent
      // Pushed onto an object is arriving on it: the Hunter pushes a minion into
      // its own camp's snare, and that is the combination his kit promises
      // (3.8, (a) of the story's second question). The event says it arrived;
      // the object hears the event (3.10).
      return {
        match: dated({ ...match, board: board.moveUnit(from, to) }, unit),
        events: [{ type: PUSHED, side: unit.side, id: unit.id, from, to }],
      };
    }
    case SWAP_PLACES: {
      const a = at(effect.a);
      const b = at(effect.b);
      const first = standing(board, a);
      const second = standing(board, b);
      const traded = dated(dated({ ...match, board: board.swapUnits(a, b) }, first), second);
      // Both have arrived somewhere, and the one event says both squares: the
      // piece it names went to `b`, the one it traded with went to `a`. Whatever
      // was waiting on either hears it (3.10).
      return {
        match: traded,
        events: [{ type: SWAPPED_PLACES, side, id: first.id, with: second.id, from: a, to: b }],
      };
    }
    case GIVE_ACTIVATION: {
      const camp = match.sides[side];
      const unit = standing(board, at(effect.to));
      const left = camp.activations + effect.count;
      // The unit named may act again, even if it has already walked: that is
      // what offering it an activation means. It is **added to those who may
      // walk again**, and never taken out of those who have walked: a Scout that
      // walked holds nothing for the rest of the turn, activation or no
      // activation (review 3.3, finding 7).
      return {
        match: withSide(match, side, {
          ...camp,
          activations: left,
          mayWalkAgain: [...camp.mayWalkAgain, unit.id],
        }),
        events: [{ type: ACTIVATION_GIVEN, side, id: unit.id, left }],
      };
    }
    case DISCARD: {
      // The Chamberlain's answer, and **only** his answer: the turn has to be
      // stopped on his question. Outside it there is no card that "has just been
      // drawn", and taking the last of the hand would make the card read "throw
      // any card away and draw another", for free, once a turn (review 3.7, B3).
      if (match.phase !== DISCARDING) return NOTHING_TO_DISCARD;

      // The card that just arrived goes, and another is drawn in its place. His
      // hand keeps its size, and he has dug one card deeper into his deck. An
      // empty deck gives nothing back, and says so.
      const camp = match.sides[side];
      const thrown = camp.hand[camp.hand.length - 1];
      // The wait only opens on a draw, so there is always something to throw.
      // Said rather than cast away: an event that lies about its own type goes
      // all the way to the screen.
      if (thrown === undefined) return NOTHING_TO_DISCARD;
      const [drawn, ...rest] = camp.deck;
      const hand = [...camp.hand.slice(0, -1), ...(drawn === undefined ? [] : [drawn])];
      const events: Event[] = [{ type: DISCARDED, side, card: thrown }];
      if (drawn === undefined) events.push({ type: DECK_EMPTY, side });
      else events.push({ type: DREW, side, card: drawn });

      return { match: withSide(match, side, { ...camp, hand, deck: rest }), events };
    }
    case HOLD: {
      // `turns` counts hand-overs, this one included, so a date falls out of it:
      // `1` dies at the end of this turn (3.2). What it is written on follows
      // the choice — a unit if one stands there, the square otherwise.
      const square = at(effect.on);
      const unit = board.unitAt(square);
      const on: On = unit === undefined ? { square } : { unit: unit.id };

      // A card that holds for no turn at all cannot exist, and `problemsWith`
      // refuses it before a match starts; the engine keeps the error as its last
      // line, for a caller that handed in cards nobody validated (ADR-02).
      if (effect.turns < ONE_HAND_OVER) throw new Error(`${card.id} holds for ${effect.turns} hand-overs`);
      // Giving range to a body that reaches nothing is a **choice** that cannot
      // be taken, not a card that cannot exist: the card is right, the player
      // picked the wrong unit, and he is told so (review 3.5).
      // **Read on what the unit reaches, not on what is written on it**: a
      // hero's reach is his class's, and reading `coverage` here refused the
      // card on a Hunter hero who had never turned while accepting it — for
      // nothing — on one who had (review 3.13, major 4).
      if (effect.change.does === RANGE && (unit === undefined || reachOf(unit) === undefined)) return BAD_CHOICE;

      // What the ground covers comes back when the wall goes: read on the board
      // as the card found it, because the ground was laid by an earlier effect
      // of this very card (3.2, settled 2026-09-27).
      const covered = effect.change.does === UNGROUND ? asFound.terrainAt(square) : undefined;
      // Freeing a square cancels the **other** camp's control of it, and only
      // theirs: a piece of my own never barred my own hero (PRD 4.1), so there
      // is nothing of mine to cancel — and cancelling it would open the square
      // to the enemy hero instead (review 3.7, M6).
      const against = effect.change.does === FREED ? opposing(side) : undefined;
      const modifier: Modifier = {
        change: effect.change,
        on,
        until: handOversTaken(match) + effect.turns - ONE_HAND_OVER,
        ...(covered === undefined ? {} : { restores: covered }),
        ...(against === undefined ? {} : { against }),
      };

      return {
        match: { ...match, modifiers: [...match.modifiers, modifier] },
        events: [{ type: HELD, side, change: effect.change, until: modifier.until }],
      };
    }
    case WATCH: {
      // **A reaction no piece carries** (3.15). Where it will act from is the
      // piece a choice names (`on`), the square a choice names (`where`), or,
      // when it says neither, the camp's own hero. The validator refuses a
      // card that prints both.
      const hung = effect.on === undefined ? undefined : standing(board, at(effect.on));
      const watch: Watch = {
        card: card.id,
        side,
        trigger: effect.trigger,
        ...(hung === undefined ? {} : { on: hung.id }),
        ...(effect.where === undefined ? {} : { at: at(effect.where) }),
        ...(effect.turns === undefined ? {} : { until: handOversTaken(match) + effect.turns - ONE_HAND_OVER }),
      };

      return {
        match: { ...match, watching: [...match.watching, watch] },
        events: [
          {
            type: WATCH_LAID,
            side,
            card: card.id,
            when: effect.trigger.when,
            ...(watch.on === undefined ? {} : { on: watch.on }),
            ...(watch.at === undefined ? {} : { at: watch.at }),
            ...(watch.until === undefined ? {} : { until: watch.until }),
          },
        ],
      };
    }
    case FACE: {
      const square = at(effect.who);
      const unit = standing(board, square);
      // A pikeman holds its four neighbours whichever way it looks, and a pavise
      // holds nothing: neither has a direction to turn. The choices cannot yet
      // say "a shooter", so the player may point at one — and that is a
      // **refusal**, not an impossible card: the card is right, the unit is wrong.
      //
      // Before 3.6 only a unit with no reach at all was refused, and a pikeman
      // went through: the board was written `cross:1:e`, which is a shape with a
      // direction it cannot read, and **every later reading of control broke the
      // match**. Measured by playing Second Wind on a pikeman.
      //
      // **A hero's shape comes from his class** (3.13) — the same reading as
      // the `face` ACTION. Only the action had been repaired, so Second Wind
      // answered `nothingToTurn` on a Hunter hero (review 3.13, major 5).
      const shape = reachOf(unit);
      if (shape === undefined || !needsFacing(shape.shape)) return NOTHING_TO_TURN;
      // The direction is the player's, carried by the action (3.8). `playCard`
      // has already refused when none came, and the validator keeps a power —
      // which carries none — from ever turning anybody; this answers rather than
      // breaking the match if both ever let one through.
      if (facing === undefined) return NO_FACING_GIVEN;
      const turned = { ...unit, coverage: { ...shape, facing } };
      return {
        match: { ...match, board: board.withoutUnit(square).withUnit(turned) },
        events: [{ type: FACED, side: unit.side, id: unit.id, facing }],
      };
    }
  }
}

/**
 * **One square loses its terrain** — what `raze` does, and the half of `raise`
 * that comes before the creature (3.9, 3.16).
 *
 * **Razing a Force Wall reveals what it was covering, at once** (settled
 * 2026-10-09). The wall hides a hill, it does not destroy it (settled
 * 2026-09-27) — so razing the wall gives the hill back, and **now**, not at
 * the sweep two hand-overs later. The modifier that was going to do it goes
 * with the wall, or it would write the ground a second time over whatever is
 * there by then.
 *
 * Whether or not it was covering something, the modifier goes: left behind on
 * a bare square it would fire at the sweep and **delete any terrain laid there
 * in between**.
 */
function withoutGround(
  board: Board,
  modifiers: readonly Modifier[],
  square: Square,
): { board: Board; modifiers: readonly Modifier[] } {
  const covering = modifiers.find((one) => one.change.does === UNGROUND && one.on.square === square);

  return {
    board: covering?.restores === undefined ? board.withoutTerrain(square) : board.withTerrain(square, covering.restores),
    modifiers: covering === undefined ? modifiers : modifiers.filter((one) => one !== covering),
  };
}

/**
 * **The card a summon puts down**: the one it names, a copy of the piece a
 * choice designates, or the unit the card being played prints (4.6, 4.7).
 *
 * The three exclude each other, and the validator says so before the match
 * ever gets here — these errors are reachable by a `Unit` or a `Card` built by
 * hand, never by a card of `packages/cards/`.
 */
function whatLands(
  named: CardId | undefined,
  like: number | undefined,
  played: Card,
  match: Match,
  asHeard: Board,
  at: (which: number) => Square,
): Card {
  if (like === undefined) return putDown(named, played, match);

  const square = at(like);
  const unit = asHeard.unitAt(square);
  if (unit === undefined) {
    throw new Error(`${played.id} copies the piece on ${squareName(square)}, and nothing is there`);
  }
  const its = cardOfUnit(unit.id, match.cards);
  if (its === undefined) {
    throw new Error(`${played.id} copies ${unit.id}, and no card of this match is the card it was made from`);
  }
  return its;
}

/**
 * **The card whose unit is put down** (4.6) — the one an effect names, or the
 * card being played when it names none, which is what every summoning did
 * before.
 *
 * ⚠️ **It breaks the match when the name is in no list**, and that is a
 * declared engine error: `problemsWith` refuses such a card ahead of here
 * *(`summonsNamed`)*, so reaching this line means a card was handed to `play`
 * without being checked. See `match/caught-first.test.ts`.
 *
 * *(This block sat above `whatLands` for a day, when that function slipped in
 * between it and its own — so it documented the wrong function and this one
 * had none. Review of 2026-12-10, minor 7.)*
 */
function putDown(named: CardId | undefined, played: Card, match: Match): Card {
  if (named === undefined) return played;

  const other = cardCalled(named, match.cards);
  if (other === undefined) throw new Error(`${played.id} puts down ${named}, and no card of this match is called that`);
  return other;
}

/**
 * The unit a creature card puts down, numbered across the board as at setup.
 *
 * A shooter reads a direction, and the player gives it with the action — the
 * same way he gives one at setup, where `PlacedCard` carries a facing (3.6).
 * Whether it is needed, and whether it is one of the eight, `playCard` has
 * already answered: by here the two agree.
 */
function summoned(card: Card, square: Square, side: Side, match: Match, facing: Direction | undefined) {
  const template = card.unit;
  if (template === undefined) throw new Error(`${card.id} summons, but prints no unit`);

  const printed = template.coverage;
  const coverage = printed === undefined || facing === undefined ? printed : { ...printed, facing };

  return {
    id: freshId(card.id, match),
    side,
    square,
    ...(coverage === undefined ? {} : { coverage }),
    ...(template.speed === undefined ? {} : { speed: template.speed }),
    ...(template.armor === undefined ? {} : { armor: template.armor }),
    ...(template.damage === undefined ? {} : { damage: template.damage }),
    ...(template.gives === undefined ? {} : { gives: template.gives }),
    ...(template.moves === undefined ? {} : { moves: template.moves }),
    ...(template.controlsNothingAfterMoving === undefined
      ? {}
      : { controlsNothingAfterMoving: template.controlsNothingAfterMoving }),
    ...(template.followsHero === undefined ? {} : { followsHero: template.followsHero }),
    ...(template.letsHeroThrough === undefined ? {} : { letsHeroThrough: template.letsHeroThrough }),
    // **The colours of the card that PRINTED it** (4.7) — and `card` here is
    // the card `putDown` resolved, so a card that names another puts down the
    // named one's colours. Awaken costs six green and puts down a Tree, which
    // carries the Tree's three green.
    ...(colorsOf(card.cost).length === 0 ? {} : { colors: colorsOf(card.cost) }),
    // **What the piece is** (4.10), copied off the template exactly as the
    // colours are copied off the cost — and read back with `kindsOf()`, never
    // off the card: a piece on the board answers for itself.
    ...(template.kinds === undefined ? {} : { kinds: template.kinds }),
  };
}

/**
 * A name no unit of this match has worn, and none is waiting for.
 *
 * **The dead count too.** Counting only the units standing there gave the second
 * archer the name of the first one once the first had died — and a modifier
 * written on `archer-1` then fell on the newcomer, who reached two squares
 * further than its card prints (review 3.2, M5). So a name held by a modifier is
 * taken as surely as a name worn on the board.
 *
 * **And the lines a camp keeps count too.** The same trap bit again at 3.7: a
 * Herald set his power off, a card killed him, and the Herald summoned after him
 * took his name — and with it his "already served this turn", so the new one
 * could do nothing (review 3.7, N7). The camp's own lists are therefore read as
 * well: who has walked, who may walk again, who arrived this turn, who is paying
 * for a square, and who has set a power off.
 *
 * **And the reactions a spell laid count too, and a blessing spent** (4.7). The
 * same trap a third time, and this one was found by measuring: a Cycle brings a
 * tree back, the copy takes the dead tree's name, and an **Old Stump hung on
 * that tree starts over** — the piece it was hung on looks to be standing
 * again. Measured: with the Cycle, `watching` still holds `old-stump` after the
 * sweep; without it, the line is swept. The repository's own rule says the
 * opposite — *« toute réaction posée finit : accrochée à une pièce, ou datée »*
 * — so a resurrection must not revive one. A spent blessing is the same shape:
 * the copy would land with its armour token already used.
 *
 * What is left is a name no line of this match holds any more — and that one
 * comes back into use, with nothing wrong about it.
 */
function freshId(base: string, match: Match): string {
  const camps = SIDES.flatMap((side) => {
    const camp = match.sides[side];
    return [
      ...camp.movedThisTurn,
      ...camp.mayWalkAgain,
      ...camp.usedPowerThisTurn,
      ...camp.inert,
      ...camp.paying.map((one) => one.id),
    ];
  });
  // The reactions a spell laid, and the blessings already spent (4.7).
  const lines = [
    ...match.watching.map((one) => one.on).filter((id): id is string => id !== undefined),
    ...match.blessingSpent,
  ];
  const taken = new Set([
    ...match.board.units().map((unit) => unit.id),
    ...match.modifiers.map((one) => one.on.unit).filter((id): id is string => id !== undefined),
    ...camps,
    ...lines,
  ]);

  let n = 1;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/**
 * One hand-over: what `turns: 1` buys, and the least a card may hold for.
 */
const ONE_HAND_OVER = 1;

/** A unit with no armour at all carries none, and the notation writes nothing. */
const NO_ARMOR = 0;

/**
 * The match with that unit's camp remembering this hand-over, when the unit is a
 * hero — **any** displacement counts, chosen or suffered (settled 2026-09-27):
 * pushed, teleported or traded away, the hero has moved, and the Jester does not
 * pay his camp next turn. The camp is the hero's own, not the card player's: a
 * push moves the enemy's hero.
 */
function dated(match: Match, unit: Unit): Match {
  if (unit.hero !== true) return match;

  return withSide(match, unit.side, { ...match.sides[unit.side], heroMovedOn: handOversTaken(match) });
}

/** The unit an effect names, which the choice has already found. */
function standing(board: Board, square: Square) {
  const unit = board.unitAt(square);
  if (unit === undefined) throw new Error(`nothing stands on ${squareName(square)} any more`);
  return unit;
}

/**
 * One square further from the pusher — none when the edge of the board, a
 * body or the ground holds him there. A push that lands nowhere is spent: the
 * card was played, the crystals are gone, and nothing moved (PRD 4.1 — being
 * pushed against the edge is the whole point of the card).
 */
function away(from: Square, pushed: Square, board: Board, side: Side): Square | undefined {
  const direction = awayFrom(from, pushed);
  if (direction === undefined) return undefined; // pushing what stands on your own square

  const landing = step(pushed, direction);
  if (landing === undefined) return undefined;
  if (board.unitAt(landing) !== undefined || board.blocksMovement(side).has(landing)) return undefined;
  return landing;
}

/** The one of the eight directions that leads straight away from the pusher. */
function awayFrom(from: Square, pushed: Square): Direction | undefined {
  const sign = (n: number) => (n === 0 ? 0 : n > 0 ? 1 : -1);
  const file = sign(fileOf(pushed) - fileOf(from));
  const rank = sign(rankOf(pushed) - rankOf(from));

  return DIRECTIONS.find((direction) => {
    const one = step(from, direction);
    return one !== undefined && sign(fileOf(one) - fileOf(from)) === file && sign(rankOf(one) - rankOf(from)) === rank;
  });
}

/**
 * The terrain a card prints, as the board holds it. Ground that bars the enemy
 * belongs to the side that laid it — that is what says who the enemy is, and
 * the board's own type demands it.
 */
function terrainOf(ground: Ground, side: Side): Terrain {
  const properties = {
    blocksSight: ground.blocksSight ?? false,
    moveCost: ground.moveCost ?? BARE_MOVE_COST,
    ...(ground.rangeBonus === undefined ? {} : { rangeBonus: ground.rangeBonus }),
    ...(ground.name === undefined ? {} : { name: ground.name }),
  };

  if (ground.blocksMovement === BLOCKS_ENEMIES) {
    return { ...properties, blocksMovement: BLOCKS_ENEMIES, owner: side };
  }
  return {
    ...properties,
    blocksMovement: ground.blocksMovement === BLOCKS_EVERYBODY ? BLOCKS_EVERYBODY : BLOCKS_NOBODY,
  };
}

/**
 * Setting off the power of a piece already on the board (3.7).
 *
 * A card is played from the hand, paid for, and leaves the hand. A **power** is
 * none of that: the piece has been standing there for five turns, the player
 * points at it, and it acts. What it costs is **nothing** — no crystal, no
 * activation — and what bounds it is **once a turn**, one line per piece on the
 * camp, emptied when the turn begins like those that say who has walked.
 *
 * Everything after the choices is the same machinery as a card's: the effects
 * are applied in order, each one reading the match the one before it left, and
 * an effect that cannot take the choice it was handed refuses without changing
 * anything.
 */
export function usePower(match: Match, action: Extract<Action, { type: typeof USE_POWER }>): Played | Refusal {
  const camp = match.sides[action.by];
  const board = boardInForce(match);

  const unit = board.unitAt(action.from);
  if (unit === undefined || unit.side !== action.by) return NOT_YOUR_UNIT;
  if (frozen(match, unit.id)) return UNIT_CANNOT_ACT;
  if (camp.usedPowerThisTurn.includes(unit.id)) return POWER_USED_THIS_TURN;

  // The power is read off the CARD, not off the unit on the board: what a piece
  // may do is printed, and the board only says where it stands. `cardCalled`
  // finds it by the id the summoning numbered — `herald-1` was made from `herald`.
  const card = cardOf(unit.id, match);
  const power = card?.unit?.power;
  if (card === undefined || power === undefined) return NO_POWER_TO_USE;

  const chosen = checked(card, action.choices, match, action.by, power, action.from);
  if (chosen === undefined) return BAD_CHOICE;

  const used = withSide(match, action.by, { ...camp, usedPowerThisTurn: [...camp.usedPowerThisTurn, unit.id] });
  const events: Event[] = [{ type: POWER_USED, side: action.by, id: unit.id }];

  let after = used;
  for (const effect of power.effects) {
    const done = apply(effect, after, action.by, chosen, card, used.board, undefined);
    if (typeof done === 'string') return done;
    after = done.match;
    events.push(...done.events);
  }

  // **The piece itself is who sets its power off**, so it is the piece that
  // pays for reaching out of a shelter (4.9).
  const baredByPower = exposedByCasting(after, action.by, action.from, action.choices);
  events.push(...baredByPower.events);

  return { match: baredByPower.match, events };
}

/**
 * The card a piece was made from. A summoned unit is numbered — `herald-1` from
 * `herald` — and a unit placed at setup keeps the name the deployment gave it,
 * so both spellings are tried: the id itself, then the id without its number.
 */
function cardOf(id: string, match: Match): Card | undefined {
  return cardCalled(id, match.cards) ?? cardCalled(id.replace(/-\d+$/, ''), match.cards);
}
