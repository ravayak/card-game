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
  BLOCKS_ENEMIES,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  BARE_MOVE_COST,
  DIRECTIONS,
  fileOf,
  rankOf,
  squareName,
  step,
} from '../board';
import {
  type Card,
  EMPTY,
  type Effect,
  FACE,
  GENERIC,
  GIVE_ACTIVATION,
  GROUND,
  type Ground,
  HOME_ZONE,
  KILL,
  PUSH,
  SQUARE,
  SUMMON,
  SWAP_PLACES,
  type Spell,
  TELEPORT,
  cardCalled,
  squaresFor,
} from '../cards';
import { type Action } from './action';
import {
  ACTIVATION_GIVEN,
  BAD_CHOICE,
  CARD_NOT_IN_HAND,
  CARD_PLAYED,
  CRYSTALS_SPENT,
  type Event,
  FACED,
  GROUNDED,
  KILLED,
  NOT_ENOUGH_CRYSTALS,
  PUSHED,
  type Refusal,
  SUMMONED,
  SWAPPED_PLACES,
  TELEPORTED,
} from './event';
import { type Match } from './match';
import { type Color } from './rules';
import { type Played, heroOf, withSide } from './turn';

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

  // Spent, and out of the hand: one copy, the first one — two copies of a card
  // are two ids the same, and the player pointed at neither in particular.
  const at = camp.hand.indexOf(action.card);
  const hand = [...camp.hand.slice(0, at), ...camp.hand.slice(at + 1)];
  const spent = { available: paid.left, spent: [...camp.crystals.spent, ...paid.given] };
  const beforeEffect = withSide(match, action.by, { ...camp, hand, crystals: spent });

  const events: Event[] = [
    { type: CARD_PLAYED, side: action.by, card: card.id },
    { type: CRYSTALS_SPENT, side: action.by, colors: paid.given },
  ];

  // Every effect the card prints, in order, each one reading the match the one
  // before it left: a card may do more than one thing.
  let after = beforeEffect;
  for (const effect of spellOf(card).effects) {
    const done = apply(effect, after, action.by, chosen, card);
    after = done.match;
    events.push(...done.events);
  }

  return { match: after, events };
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
function checked(card: Card, choices: readonly Square[], match: Match, side: Side): readonly Square[] | undefined {
  const wanted = spellOf(card).choices;
  if (choices.length !== wanted.length) return undefined;

  // A card that teleports the hero is a card he is about to leave his square
  // for: `uncontrolled` has to be read without him (PRD 4.2). No other effect
  // moves anyone before its choices are made.
  const leaves = spellOf(card).effects.some((effect) => effect.does === TELEPORT);
  const leaving = leaves ? heroOf(match.board, side).square : undefined;

  const chosen: Square[] = [];
  for (const target of wanted) {
    const square = choices[chosen.length] as Square;
    const allowed = squaresFor(target, {
      board: match.board,
      side,
      chosen,
      homeZoneDepth: match.rules.homeZoneDepth,
      ...(leaving === undefined ? {} : { leaving }),
    });
    if (!allowed.has(square)) return undefined;
    chosen.push(square);
  }

  return chosen;
}

/** What the effect does to the match, and what it says it did. */
function apply(effect: Effect, match: Match, side: Side, chosen: readonly Square[], card: Card): Played {
  const board = match.board;
  const at = (which: number): Square => chosen[which] as Square;

  switch (effect.does) {
    case SUMMON: {
      const unit = summoned(card, at(effect.where), side, board);
      const camp = match.sides[side];
      // Inert: it neither walks nor strikes this turn (PRD 7.1). It holds what
      // its card reaches from the moment it lands, and nothing has to be done
      // for that — control is read off the board.
      return {
        match: withSide({ ...match, board: board.withUnit(unit) }, side, {
          ...camp,
          inert: [...camp.inert, unit.id],
        }),
        events: [{ type: SUMMONED, side, id: unit.id, square: unit.square }],
      };
    }
    case GROUND: {
      const square = at(effect.where);
      return {
        match: { ...match, board: board.withTerrain(square, terrainOf(effect.ground, side)) },
        events: [{ type: GROUNDED, side, square }],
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
        match: { ...match, board: board.moveUnit(from, to) },
        events: [{ type: TELEPORTED, side: unit.side, id: unit.id, from, to }],
      };
    }
    case PUSH: {
      const from = at(effect.who);
      const unit = standing(board, from);
      const to = away(heroOf(board, side).square, from, board, unit.side);
      if (to === undefined) return { match, events: [] }; // nowhere to go: the push is spent
      return {
        match: { ...match, board: board.moveUnit(from, to) },
        events: [{ type: PUSHED, side: unit.side, id: unit.id, from, to }],
      };
    }
    case SWAP_PLACES: {
      const a = at(effect.a);
      const b = at(effect.b);
      const first = standing(board, a);
      const second = standing(board, b);
      return {
        match: { ...match, board: board.swapUnits(a, b) },
        events: [{ type: SWAPPED_PLACES, side, id: first.id, with: second.id, from: a, to: b }],
      };
    }
    case GIVE_ACTIVATION: {
      const camp = match.sides[side];
      const unit = standing(board, at(effect.to));
      const left = camp.activations + effect.count;
      // The unit named may act again, even if it has already walked: that is
      // what offering it an activation means.
      return {
        match: withSide(match, side, {
          ...camp,
          activations: left,
          movedThisTurn: camp.movedThisTurn.filter((id) => id !== unit.id),
        }),
        events: [{ type: ACTIVATION_GIVEN, side, id: unit.id, left }],
      };
    }
    case FACE: {
      const square = at(effect.who);
      const unit = standing(board, square);
      // A body that reaches nothing has no facing to turn. The choices cannot
      // yet say "a shooter", so a card that lets one be picked is a card
      // written wrong, and the engine says so rather than quietly doing nothing.
      if (unit.coverage === undefined) throw new Error(`${card.id} turns ${unit.id}, which reaches nothing`);
      const turned = { ...unit, coverage: { ...unit.coverage, facing: effect.facing } };
      return {
        match: { ...match, board: board.withoutUnit(square).withUnit(turned) },
        events: [{ type: FACED, side: unit.side, id: unit.id, facing: effect.facing }],
      };
    }
  }
}

/** The unit a creature card puts down, numbered across the board as at setup. */
function summoned(card: Card, square: Square, side: Side, board: Board) {
  const template = card.unit;
  if (template === undefined) throw new Error(`${card.id} summons, but prints no unit`);

  const alike = board.units().filter((unit) => unit.id === card.id || unit.id.startsWith(`${card.id}-`)).length;
  return {
    id: `${card.id}-${alike + 1}`,
    side,
    square,
    ...(template.coverage === undefined ? {} : { coverage: template.coverage }),
    ...(template.speed === undefined ? {} : { speed: template.speed }),
    ...(template.armor === undefined ? {} : { armor: template.armor }),
  };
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
  };

  if (ground.blocksMovement === BLOCKS_ENEMIES) {
    return { ...properties, blocksMovement: BLOCKS_ENEMIES, owner: side };
  }
  return {
    ...properties,
    blocksMovement: ground.blocksMovement === BLOCKS_EVERYBODY ? BLOCKS_EVERYBODY : BLOCKS_NOBODY,
  };
}
