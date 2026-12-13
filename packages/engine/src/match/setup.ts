/**
 * Before turn one (PRD 7.1-7.3, settled 2026-09-20).
 *
 * Each camp, without seeing the other, **buys** common cards with its grey
 * crystals, **places** the ones it wants on its own two ranks with its hero,
 * **keeps** the rest in hand, **draws** its opening hand and **puts back** the
 * cards it does not want. Then the engine checks everything, gives the
 * initiative to the camp that kept the most grey crystals, and makes the match.
 *
 * Both camps come in together, as data — that is what "hidden, discovered at
 * turn one" means for the engine, and it is ADR-02: what is chosen outside the
 * engine is handed to it. The mulligan comes in the same way: the screen
 * shows the player the first `handSize` cards of the deck it shuffled, and
 * sends what he puts back with the rest.
 *
 * A deployment that breaks a rule is refused whole, with an error saying what
 * to fix: it is the screen's mistake, not a player's action in a match.
 */
import {
  BARE_MOVE_COST,
  BLOCKS_NOBODY,
  Board,
  DIRECTIONS,
  RANK_COUNT,
  allSquares,
  rankOf,
  type Terrain,
  type Direction,
  LOWER,
  SIDES,
  type Side,
  type Square,
  UPPER,
  type Unit,
  homeZone,
  needsFacing,
  squareName,
} from '../board';
import { type Card, type CardId, GENERIC, type UnitTemplate, cardCalled, totalCost } from '../cards';
import { HERO_CLASSES, type HeroClassId } from '../classes';
import { INITIATIVE } from './event';
import { OPENING_SIDE, type SideStart } from './match';
import { type Draws, UNSEEDED, drawsFrom, pick } from './random';
import { type Rules, assertRules } from './rules';
import { type Played, newMatch } from './turn';

/**
 * One unit put down: which card, where, and which way it faces if its shape
 * asks. Not `Placement`: that word is the notation's, a square and what is on it.
 */
export type PlacedCard = {
  readonly card: CardId;
  readonly square: Square;
  readonly facing?: Direction;
};

/** What one camp decided before turn one. */
export type Deployment = {
  /** The hero: where he stands, and what he is — a class, or none for the base hero. */
  readonly hero: { readonly id: string; readonly square: Square; readonly heroClass?: HeroClassId };
  /** Bought with the grey crystals; the same card may be bought twice. */
  readonly bought: readonly CardId[];
  /** Placed on the board, out of what was bought. The rest goes to the hand. */
  readonly placed: readonly PlacedCard[];
  /** The class cards, in the order the screen shuffled them. */
  readonly deck: readonly CardId[];
  /** Cards of the opening hand put back under the deck, in that order. */
  readonly putBack: readonly CardId[];
};

/**
 * `ground` is the board as it is before anyone stands on it — its terrain,
 * which is permanent (PRD 3.1) and so already there at setup. Nobody may be
 * on it. Left out, the board is bare.
 *
 * `seed` is where the match's luck starts (3.10, ADR-18) — the rank of the two
 * sheltering squares and the squares themselves are drawn from it, and so is
 * everything a card draws afterwards. The
 * engine makes no seed: it imports nothing, not even `crypto` (ADR-01), so the
 * screen or the server hands one in. Left out, every match draws the same.
 */
export function setup(
  rules: Rules,
  cards: readonly Card[],
  choices: Readonly<Record<Side, Deployment>>,
  ground: Board = Board.empty(),
  seed: number = UNSEEDED,
): Played {
  // Checked first: the home zone and the range cap below read the rules before newMatch does.
  assertRules(rules);
  if (ground.units().length > 0) {
    throw new Error(`the ground already holds ${ground.units().length} unit(s): setup places every unit itself`);
  }
  // The sheltering squares go down before anybody stands anywhere: they are part
  // of the board, and both camps see them before they deploy (PRD 3.1).
  const sheltered = sheltering(ground, rules, drawsFrom(seed));
  let board = sheltered.board;
  const start = {} as Record<Side, SideStart>;
  const kept = {} as Record<Side, number>;

  for (const side of SIDES) {
    const camp = choices[side];
    const zone = homeZone(side, rules.homeZoneDepth);
    // The type says a camp has a hero; a caller in plain JavaScript can leave it out.
    if (camp.hero === undefined) throw new Error(`${side} has no hero: give it one, as in hero: { id, square }`);

    // The budget is what was bought — placed or not. Bought and kept still
    // costs. Only grey cards are bought before turn one (PRD 7.1, ADR-17):
    // a card asking for a colour is refused, not paid for with grey. And no
    // card may print a range beyond the cap (PRD 4.1).
    const spent = camp.bought.reduce(
      (sum, id) => sum + totalCost(withinRange(generic(known(id, cards, `${side} buys`), side), rules.maxRange, side)),
      0,
    );
    if (spent > rules.genericCrystals) {
      throw new Error(`${side} spends ${spent} generic crystals of ${rules.genericCrystals}`);
    }
    kept[side] = rules.genericCrystals - spent;

    if (rules.unitCap !== undefined && camp.placed.length + 1 > rules.unitCap) {
      throw new Error(`${side} deploys ${camp.placed.length + 1} units of ${rules.unitCap} allowed, hero included`);
    }

    if (!zone.has(camp.hero.square)) {
      throw new Error(`${side} places its hero on ${squareName(camp.hero.square)}, outside its home zone`);
    }
    const heroClass = camp.hero.heroClass;
    if (heroClass !== undefined && !HERO_CLASSES.includes(heroClass)) {
      throw new Error(`${side}'s hero is of class ${heroClass}, which is not one: expected ${HERO_CLASSES.join(', ')}`);
    }
    board = board.withUnit({
      id: camp.hero.id,
      side,
      square: camp.hero.square,
      speed: rules.heroSpeed,
      hero: true,
      ...(heroClass === undefined ? {} : { heroClass }),
    });

    // Each placed card is taken out of what was bought; what is left is the hand.
    const inHand = [...camp.bought];
    for (const placement of camp.placed) {
      const card = known(placement.card, cards, `${side} places`);
      const bought = inHand.indexOf(card.id);
      if (bought < 0) throw new Error(`${side} places ${card.id} without buying it`);
      inHand.splice(bought, 1);

      if (!zone.has(placement.square)) {
        throw new Error(`${side} places ${card.id} on ${squareName(placement.square)}, outside its home zone`);
      }
      board = board.withUnit(unitOf(card, placement, side, board));
    }

    // The hand: the grey cards kept, then the class cards drawn after the mulligan.
    const drawn = openingHand(camp, rules.handSize, side);
    start[side] = { deck: drawn.deck, hand: [...inHand, ...drawn.hand] };
  }

  const opening = kept[LOWER] > kept[UPPER] ? LOWER : kept[UPPER] > kept[LOWER] ? UPPER : OPENING_SIDE;
  const begun = newMatch(board, rules, start, opening, cards, sheltered.draws);

  return { match: begun.match, events: [{ type: INITIATIVE, side: opening, kept }, ...begun.events] };
}

/**
 * One **sheltering** square per half of the board, drawn (3.10, PRD 3.1).
 *
 * Nobody is struck there **unless he has acted from there** (4.9) and nobody
 * strikes from there at arm's length; empty, it belongs to neither camp, and
 * whoever puts a unit in it takes it (3.9). Two per board and
 * never more, drawn rather than chosen (PRD 3.1, settled 2026-10-08): **no card
 * builds one.**
 *
 * **Where they may fall is a setting** (`rules.shelterRanks`, ADR-04): the ranks
 * counted from a camp's own end of the board. **One of them is drawn**, and it
 * holds for both camps — rank 3 for the lower camp is rank 6 for the upper one,
 * the same rank from the other end. **The PRD's value is `[3]` since story 4.9**
 * *(settled 2026-12-10, see `rules.ts` for his words)*; it was `[3, 4]` from
 * 2026-10-10, which gave a match either close shelters or shelters to walk to.
 * With one value left the draw still happens and still eats the seed — it has
 * nothing left to choose between. Left out of the rules, nothing is placed and
 * the board is the one handed in.
 *
 * **One rank for both camps, not one each — settled 2026-10-11.** Drawing
 * separately would give one camp a shelter one step out and the other two steps
 * out, in the same match: the two camps are mirror images everywhere else, and
 * luck that favours a side is not the luck this was for.
 *
 * Then one square per camp, drawn among those of that rank that **carry no
 * terrain**: a board handed in with its own ground keeps it, and if the whole
 * rank is taken, that camp gets no shelter. **Three draws, in a written order**
 * — the rank, then the lower camp's square, then the upper camp's — so a
 * replayed match lays the same board.
 */
function sheltering(ground: Board, rules: Rules, draws: Draws): { readonly board: Board; readonly draws: Draws } {
  const ranks = rules.shelterRanks ?? [];
  const chosen = pick(draws, ranks);
  if (chosen.chosen === undefined) return { board: ground, draws };

  let board = ground;
  let after = chosen.draws;
  for (const side of SIDES) {
    // `rankOf` counts from zero — 0 is rank 1 (`board/square.ts`). So rank 3 for
    // the lower camp is index 2, and the same rank from the other end is index
    // `RANK_COUNT - 3`, which is 5: rank 6. Read as if it counted from one, the
    // two squares came out on ranks 4 and 7 — caught by `board-views.test.ts`.
    const rank = side === LOWER ? chosen.chosen - 1 : RANK_COUNT - chosen.chosen;
    const bare = allSquares().filter((square) => rankOf(square) === rank && board.terrainAt(square) === undefined);
    const drawn = pick(after, bare);
    after = drawn.draws;
    if (drawn.chosen !== undefined) {
      // The name comes from the rules, never from here (3.16): it is data, like
      // the list of colours, and the engine only ever compares it.
      // The name and the range both come from the rules, never from here: the
      // engine has never heard of a fortress, and ADR-04 keeps every tuned
      // number out of its code.
      const shelter: Terrain = {
        ...SHELTER,
        ...(rules.shelterName === undefined ? {} : { name: rules.shelterName }),
        ...(rules.shelterRangeBonus === undefined ? {} : { rangeBonus: rules.shelterRangeBonus }),
      };
      board = board.withTerrain(drawn.chosen, shelter);
    }
  }

  return { board, draws: after };
}

/**
 * What a sheltering square is, as the board holds it: nothing passes through it
 * — arrows included — and whoever stands there is neither struck nor named by a
 * spell (3.9). ⚠️ **Unless he has acted from it** (4.9): shooting or casting
 * writes `exposed` on him, and then a shot or a spell reaches him and he is
 * checked there. A blow from an adjoining square never gets in.
 *
 * ⚠️ **And it gives a square of range** — `rules.shelterRangeBonus` (4.9), to
 * shooters and casters only, which is the same `rangeBonus` a hill carries.
 *
 * It bars **nobody** as it is written. It bars the enemy only once somebody has
 * taken it, and that is read off its occupant every time, never written down
 * (`boardInForce`, ADR-15).
 */
const SHELTER: Terrain = {
  blocksMovement: BLOCKS_NOBODY,
  blocksSight: true,
  moveCost: BARE_MOVE_COST,
  protects: true,
};

/** The card, if grey — a coloured card is never bought at setup (PRD 7.1). */
function generic(card: Card, side: Side): Card {
  const colours = Object.keys(card.cost).filter((colour) => colour !== GENERIC);
  if (colours.length > 0) {
    throw new Error(`${side} buys ${card.id}, which asks for ${colours.join(' and ')}: only generic cards are bought before turn one`);
  }
  return card;
}

/** The unit a card prints — a spell prints none, and is not put on the board. */
function printed(card: Card, side: Side): UnitTemplate {
  if (card.unit === undefined) {
    throw new Error(`${side} places ${card.id}, which is a spell: a spell is played from the hand, never deployed`);
  }
  return card.unit;
}

/** The card, if its printed range is within the cap — the rays have a longest reach (PRD 4.1). */
function withinRange(card: Card, maxRange: number | undefined, side: Side): Card {
  if (maxRange === undefined) return card; // no cap in the rules, nothing to check
  const range = card.unit?.coverage?.range;
  if (range !== undefined && range > maxRange) {
    throw new Error(`${side} buys ${card.id}, whose range ${range} exceeds the ${maxRange} the rules allow`);
  }
  return card;
}

/** The card, or an error naming who asked for what. */
function known(id: CardId, cards: readonly Card[], who: string): Card {
  const card = cardCalled(id, cards);
  if (card === undefined) throw new Error(`${who} ${id}, a card the list does not know`);
  return card;
}

/**
 * The unit a placement puts down: what the card prints, the facing the player
 * chose — required by a ray, refused by anything else — and an id that tells
 * two pikemen apart: the card's id, numbered across the whole board.
 */
function unitOf(card: Card, placement: PlacedCard, side: Side, board: Board): Unit {
  const where = `${card.id} on ${squareName(placement.square)}`;
  const template = printed(card, side);
  const shape = template.coverage?.shape;
  if (shape !== undefined && needsFacing(shape) && placement.facing === undefined) {
    throw new Error(`${where} needs a facing`);
  }
  if ((shape === undefined || !needsFacing(shape)) && placement.facing !== undefined) {
    throw new Error(`${where} takes no facing`);
  }
  // The type says a facing is a direction; a caller in plain JavaScript can say otherwise.
  if (placement.facing !== undefined && !DIRECTIONS.includes(placement.facing)) {
    throw new Error(`${where}: not a direction: ${placement.facing} (expected ${DIRECTIONS.join(', ')})`);
  }

  const alike = board.units().filter((unit) => unit.id === card.id || unit.id.startsWith(`${card.id}-`)).length;
  const coverage =
    template.coverage === undefined
      ? undefined
      : { ...template.coverage, ...(placement.facing === undefined ? {} : { facing: placement.facing }) };

  return {
    id: `${card.id}-${alike + 1}`,
    side,
    square: placement.square,
    ...(coverage === undefined ? {} : { coverage }),
    ...(template.speed === undefined ? {} : { speed: template.speed }),
    ...(template.armor === undefined ? {} : { armor: template.armor }),
    // **What the piece is** (4.10), copied like everything else the card prints.
    //
    // ⚠️ **It is NOT the colours' case, two lines down.** A deployed piece can
    // never carry a colour, because only generic cards are bought before turn
    // one. Its categories, on the other hand, are printed on that very generic
    // card — an Archer deployed in b1 shoots exactly as one summoned later.
    // Leaving it out made a deployed piece match no filtered choice and lose
    // the range a hill gives it, which is this story's whole subject (review of
    // story 4.10, finding 5).
    ...(template.kinds === undefined ? {} : { kinds: template.kinds }),
    // ⚠️ **No colours here, and it is not an oversight** (4.7). A piece put
    // down by a spell carries the colours of its card; a piece **deployed**
    // never can, because `generic()` just above refuses any card that asks for
    // a colour — *« only generic cards are bought before turn one »* (PRD 9).
    // So every piece on the board at turn one is grey, which is to say
    // colourless, and writing the key here would be a line no match can reach.
    // Measured: the coverage refused it.
  };
}

/**
 * The opening hand and what is left of the deck, after the mulligan: the first
 * `handSize` cards, minus those put back, plus as many drawn next; the cards
 * put back go under the deck, in the order they were put back. The deck holds
 * class cards, which the engine does not read: only the opening hand is
 * checked, not the list.
 */
function openingHand(camp: Deployment, handSize: number, side: Side): { hand: CardId[]; deck: CardId[] } {
  const opening = camp.deck.slice(0, handSize);
  let rest = camp.deck.slice(handSize);

  for (const id of camp.putBack) {
    const at = opening.indexOf(id);
    if (at < 0) throw new Error(`${side} puts back ${id}, which is not in its opening hand`);
    opening.splice(at, 1);
  }
  rest = [...rest, ...camp.putBack];

  const drawn = rest.slice(0, camp.putBack.length);
  return { hand: [...opening, ...drawn], deck: rest.slice(camp.putBack.length) };
}
