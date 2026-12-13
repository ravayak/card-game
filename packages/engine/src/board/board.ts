/**
 * The board with things standing on it: units and terrain.
 *
 * It answers three questions the rest of the engine asks constantly — who is
 * here, can this side pass, do shots go through — and they are three questions,
 * not one. A unit is in all three. Terrain that stops everyone is not "here" — it is not a unit
 * yet it blocks both movement and sight. A ravine blocks movement and not
 * sight. A fortress blocks the enemy only,
 * and lets shots straight through. No answer can be derived from another.
 *
 * The units and the terrain are the single source of truth; the masks are
 * derived from them once, when the board is built, by the three functions at
 * the bottom of this file. Since a board is never modified in place, they
 * cannot drift out of step (ADR-02).
 */
import { type HeroClassId, type PieceKind } from '../classes';
import type { Coverage } from './coverage';
import { type Direction, NORTH, SOUTH } from './geometry';
import { FILE_COUNT, RANK_COUNT, SQUARE_COUNT, type Square, isSquare, squareName, squareOf } from './square';
import { SquareSet } from './square-set';

// ------------------------------------------------------------------ the sides
//
// The two camps are named after the end of the board they deploy on, which is
// the one thing about them that never changes: LOWER holds ranks 1-2, UPPER
// holds ranks 7-8 (PRD §3, "camp bas" and "camp haut"). Not a colour — this is
// not chess, and which class each camp plays is chosen match by match.

export const LOWER = 'lower';
export const UPPER = 'upper';

/**
 * The two camps. `Side` is read off this list, so the two cannot drift apart.
 * Frozen: `barredSides` hands this very array back, and a caller that pushed
 * onto it would give `movementMasks` a camp with no mask.
 */
export const SIDES = Object.freeze([LOWER, UPPER] as const);

/** Which of the two camps something belongs to. */
export type Side = (typeof SIDES)[number];

export function opposing(side: Side): Side {
  return side === LOWER ? UPPER : LOWER;
}

/**
 * **The way a camp looks**: towards the other one. `LOWER` holds ranks 1-2, so
 * it looks north; `UPPER` holds ranks 7-8 and looks south.
 *
 * It is the starting direction of anything that reads one and was never
 * turned — a Hunter hero's bow, which begins aimed at the enemy and costs an
 * activation to turn (3.13). It is not a direction printed on a class: it
 * falls out of which end of the board the camp deploys on, exactly like
 * `homeZone`.
 */
export function facingOfSide(side: Side): Direction {
  return side === LOWER ? NORTH : SOUTH;
}

/**
 * The deepest a camp may go — half the board. One rank more and the two camps
 * would share a rank, and a square would belong to both.
 */
export const HOME_ZONE_MAX_DEPTH = RANK_COUNT / 2;

/**
 * The squares a camp deploys on — its "camp" in the PRD's second sense (§3):
 * `depth` ranks at its own end — two in the PRD, sixteen squares. Not a half
 * of the board; the middle belongs to nobody. How deep is a setting
 * (`rules.homeZoneDepth`, ADR-04), checked with the rules: this trusts it.
 */
export function homeZone(side: Side, depth: number): SquareSet {
  const squares: Square[] = [];
  for (let deep = 0; deep < depth; deep += 1) {
    const rank = side === LOWER ? deep : RANK_COUNT - 1 - deep;
    for (let file = 0; file < FILE_COUNT; file += 1) squares.push(squareOf(file, rank));
  }
  return SquareSet.of(...squares);
}

// ---------------------------------------------------------------- the terrain

/** Terrain everyone walks through — a marsh, a wood. */
export const BLOCKS_NOBODY = 'nobody';
/** Terrain nobody walks into — ground that stops everyone. */
export const BLOCKS_EVERYBODY = 'everybody';
/** Terrain only its owner walks into — a fortress. */
export const BLOCKS_ENEMIES = 'enemies';

/** Who a piece of terrain stops. `MovementBlock` is read off this list. */
export const MOVEMENT_BLOCKS = Object.freeze([BLOCKS_NOBODY, BLOCKS_EVERYBODY, BLOCKS_ENEMIES] as const);
export type MovementBlock = (typeof MOVEMENT_BLOCKS)[number];

/**
 * What LEAVING a square with no terrain costs (PRD 3.1, settled 2026-09-26:
 * a square is paid for on the way out, so that mud holds whoever is in it).
 *
 * A test pins the literal `1`: comparing `moveCost()` to this very symbol would
 * prove nothing, since the code returns it.
 */
export const BARE_MOVE_COST = 1;

/** A unit that does not move at all. There is no standard speed (PRD 6). */
export const MOTIONLESS = 0;

/**
 * The two ways of going from one square to another (3.3).
 *
 * `WALKS`: square by square, paying the price of each one left behind, and
 * nothing is walked through — every unit, unless its card says otherwise.
 *
 * `IN_LINE`: one direction, straight ahead, up to its speed — and **whatever is
 * on the way is jumped over**, a body as well as walled ground. Only the square
 * it lands on has to be free. That is the Rider.
 */
export const WALKS = 'walk';
export const IN_LINE = 'line';
export const MOVE_KINDS = Object.freeze([WALKS, IN_LINE] as const);
export type MoveKind = (typeof MOVE_KINDS)[number];

/**
 * What a unit is, what it reaches, and how far it walks.
 *
 * `coverage` is what the unit's card gives it — a shape, a range, a facing.
 * Leaving it out means the unit covers nothing at all: that is the Pavise of
 * the common set, a body that stops rays and does nothing else (PRD 6.2).
 *
 * `speed` is how many points it may spend walking, 0 to 4 depending on the
 * card (PRD 6: "there is no standard speed, each unit carries its own").
 * Leaving it out means it does not move — same reading as `coverage`: what is
 * not written is not there. Where those points take it is `reachableFrom`,
 * because that depends on the ground, and the ground is the board's business.
 *
 * `armor` is how many blows the unit takes before dying — a token one removes,
 * never a number one adds to (PRD 6.1). Absent means none, and that is the
 * troop: armour is the exception.
 *
 * `hero` marks the one unit each camp cannot lose. The hero is a piece on the
 * board like any other — it stands, it may cover, it may walk — and the board
 * holds exactly one per camp. What being the hero *means* (check, escapes,
 * mate) is the business of `check.ts` and of the match; the board only knows
 * which one it is. `heroClass` is what the hero is — a Thief, a Warrior — and
 * it changes what he may do with his step, through hooks (`classes/`), never
 * through a test on the name. A hero without a class is the base hero.
 *
 * Both `coverage` and `speed` are the **printed** values. What the unit
 * actually reaches also depends on the square it stands on, and that is
 * `effectiveCoverage` (ADR-15).
 */
export type Unit = {
  readonly id: string;
  readonly side: Side;
  readonly square: Square;
  readonly coverage?: Coverage;
  /**
   * ⚠️ **Written by `boardInForce` and by nobody else** — never by the
   * notation, never by a card (3.13, defect found at review).
   *
   * It says: *the `coverage` beside me is the final answer.* A hero's reach
   * comes from his **class**, not from what is written on him, so without this
   * word `controlOf` would ask the class again on the folded board and throw
   * away everything the fold had just composed — a Dispel that silences a hero
   * would silence nothing, and a card that lengthens his reach would be paid
   * for nothing. Both were measured.
   */
  readonly inForce?: boolean;
  /**
   * **It struck from shelter, so the shelter does not hide it** (4.9).
   *
   * Written by `boardInForce` and by nobody else, exactly like `inForce`: it
   * is the fold of an `exposed` modifier, never a word a position carries.
   * What reads it is the blow (`match/activation.ts`) and what a spell may
   * name (`cards/target.ts`).
   */
  readonly exposed?: boolean;
  readonly speed?: number;
  /**
   * What it gives, for as long as it stands there (3.2). An aura: nothing is
   * ever written on anybody, it is read from here every time the question is
   * asked — so it goes on its own when the piece dies.
   *
   * `speed`: to the friendly units **standing next to it** — the Banneret's `+1`
   * of movement. `crystalsIfHeroStayed`: to its camp when its turn starts, and
   * only if its hero did not walk in the turn before — the Jester's `+1`.
   *
   * **The notation does not write it** (`board/notation.ts`): a board carrying
   * an aura renders without it, so a summoned Banneret does not survive being
   * written out and read back. Nothing in the engine goes through the notation
   * to play, and the screen of Epic 4 will need the word before it matters.
   */
  readonly gives?: { readonly speed?: number; readonly crystalsIfHeroStayed?: number };
  /**
   * How it goes from one square to another (3.3). Absent means `WALKS`, the
   * only way there was before: square by square, paying each one, and nothing
   * is ever walked through.
   */
  readonly moves?: MoveKind;
  /**
   * It holds no square at all on a turn it walked — the Scout, who must post
   * himself to hold anything (3.3). Absent means it holds its squares always.
   *
   * The board knows nothing of turns, so this is only ever **read** here: it is
   * the match that says who walked, and `boardInForce` that folds it in.
   */
  readonly controlsNothingAfterMoving?: boolean;
  /**
   * It may walk with its hero, for free, when the player says so — the Escort
   * (3.3). Absent means it walks by itself, like everybody.
   */
  readonly followsHero?: boolean;
  /**
   * It steps aside for its own hero **when he is in check**: he takes its square
   * and it takes his — the Escort again (3.4). Out of check it closes its square
   * like any body, which is what keeps the card double-edged.
   *
   * Two words and not one: following and standing aside are two rules, and a
   * card that follows must not gain a power over the mate without printing it.
   */
  readonly letsHeroThrough?: boolean;
  /** Blows it can still take before dying (PRD 6.1). Absent means none. */
  readonly armor?: number;
  /**
   * **How many armour tokens one of its blows takes** — the Tree's three (4.6).
   * Absent means **one**, what every blow has always taken.
   *
   * ⚠️ **Damage, and still no hit points** (PRD 6.1). Nothing here is a
   * health bar: a minion with no armour still dies to one blow, the hero still
   * dies by position, and nothing ever gives a token back except a card that
   * says so. All this word changes is that a blow may take more than one token
   * — which the game already did for a Priest's blessing (3.18).
   *
   * Read in **one** place, `blowTakes` — `match/in-force.ts` — and it composes
   * with the blessing on its own.
   */
  readonly damage?: number;
  /**
   * **The colours its card costs** — written when the piece is put down, and
   * never read off the card again (4.7).
   *
   * ⚠️ **It is the card that PRINTED the piece, not the card that was played.**
   * Awaken costs six green and puts down Trees, which are their own card at
   * three green, so a tree carries the Tree's colours. A white spell that grew
   * trees would still grow green trees — the colour says **what the creature
   * is**, not how it arrived.
   *
   * **Why here and not looked up.** This is what the board already does with
   * everything the engine needs to know about a piece: its reach, its speed,
   * its armour, its damage are all copied off its card when it lands, and
   * nobody goes back to the card afterwards. `Aiming` has no catalogue, so a
   * filter that had to look a cost up would mean carrying the match's cards
   * down to every target — all of its callers, for a generality no written card
   * needs.
   *
   * ⚠️ **The hero carries none**: he comes from no card. A piece with no
   * colours is matched by neither `same` nor `other` — see `Target.color`.
   *
   * It is `readonly string[]` and not `Color[]` because `Color` lives in
   * `match/rules.ts`, and `board/` is never allowed to import `match/`.
   */
  readonly colors?: readonly string[];
  /**
   * **What this piece is** (4.10) — it strikes at arm's length, it shoots, it
   * casts spells. The categories its card prints, copied when it is put down,
   * exactly as `colors` are, and never read back off the card.
   *
   * ⚠️ **A list, and it was settled against my own recommendation.** No piece
   * of the game is hybrid today; the user asked for a list all the same, on
   * 2026-12-12: « une liste ? si jamais une créature est hybride, il faut
   * pouvoir prévoir le cas ». So the shape can take a hybrid creature the day
   * he writes one, without reworking the cards, the notation and the filters.
   *
   * ⚠️ **The hero carries none**: he comes from no card, and his class says it
   * — `KIND_OF`. `kindsOf()` is the one question that reads both, so that the
   * two forms cannot drift apart. Never read this key directly.
   */
  readonly kinds?: readonly PieceKind[];
  readonly hero?: boolean;
  readonly heroClass?: HeroClassId;
};

/**
 * **What a terrain gives the camp that holds it** (3.12) — the exact mirror of
 * `Unit.gives`, and for the same reason: it is **read again every time, written
 * on nobody**. A piece walks in and the camp gains; it dies and the camp stops
 * gaining. Nothing has to be added or removed anywhere (ADR-15).
 *
 * ⚠️ **To the CAMP, and that is what tells it apart from `rangeBonus`**, which
 * goes to the **piece** standing there. Two questions, two words.
 *
 * **Who holds it** is read off the occupant, exactly as a fortress is: a square
 * nobody stands on gives nothing to anybody.
 *
 * **Adding a second bonus is a key here and a reader where it applies** — a
 * card drawn would be read where the draw is counted, an activation where
 * activations come back. Nothing else has to be decided again: to whom, when,
 * and where it is found are settled once by this type and by `groundGives`.
 * The notation needs no line either: it writes one word per key of this type.
 */
export type TerrainGives = {
  /** Crystals its holder gains at the start of his turn — a mana fountain. */
  readonly crystals?: number;
};

type TerrainProperties = {
  readonly blocksSight: boolean;
  /** What it costs to LEAVE — the mud holds. Bare ground is `BARE_MOVE_COST`. */
  readonly moveCost: number;
  /**
   * What it adds to the range of its occupant: `+1` for a hill, `−1` for a
   * marsh. Left out means it changes nothing.
   *
   * ⚠️ **A positive bonus goes to shooters and casters only, since story 4.9**
   * — a melee piece gets nothing from height, and a terrain that lifts takes
   * its occupant's neighbours away. A **negative** one hampers everybody: the
   * mud holds a halberdier as it holds an archer. `board/control.ts`, `given()`
   * and `elevates()`.
   *
   * ADR-15 keeps this small and rare on purpose: terrain that touches control
   * is the most powerful thing in the game, control being the win condition.
   */
  readonly rangeBonus?: number;
  /**
   * **Whoever stands here is not struck — and strikes nothing beside him.**
   * A fortress, and the whole of what one is (3.9, PRD 3.1).
   *
   * One property and not two, because the two halves are **one trade**: total
   * shelter against total passivity.
   *
   * ⚠️ **Unless he acts from it — story 4.9.** Shooting or casting from a
   * shelter writes `exposed` on the piece until the answering turn is over, and
   * then a shot or a spell finds it, it is checked there, and the sanction can
   * kill it. A blow from an **adjoining** square never gets in, exposed or not.
   * *(This paragraph said the trade was total, and that a terrain sheltering
   * without silencing « would be a turret nothing answers » — which is exactly
   * the turret the story closed, by letting an answer in. Corrected 2026-12-12,
   * review pass 5, minor 33.)*
   *
   * **Who it belongs to is not written here.** An empty fortress is open to
   * both camps; whoever puts a unit in it conquers it, and it closes on the
   * other. That is read off the occupant every time — `boardInForce` — the way
   * an aura is read off its piece, never written down (ADR-15, settled
   * 2026-10-08).
   */
  readonly protects?: boolean;
  /**
   * **What this terrain is called** — `wood`, `fortress`, `marsh` (3.16).
   *
   * The engine never reads it: it only ever **compares it** to the word a card
   * prints, exactly as it compares `white` to `black` without knowing what a
   * colour is. That is what lets a Ram break a fortress and a fire burn a wood
   * without one terrain name entering the code (ADR-05). The list is not
   * closed and lives in the data.
   *
   * **Left out, the terrain is anonymous**, and no card that names a terrain
   * can touch it. Every terrain written before 3.16 is anonymous and stays so.
   */
  readonly name?: string;
  /**
   * **What it gives the camp holding it** (3.12). Left out, it gives nothing —
   * which is every terrain written before this story.
   */
  readonly gives?: TerrainGives;
};

/**
 * What a **case object** does when the other camp's minion steps on it.
 *
 * `killer` is the Hunter's snare: the first enemy minion to come in dies, and
 * the object goes with it. Named after what it **does**, like terrain is, so no
 * card name enters the engine (ADR-05) — and so that the paralysing object the
 * PRD 3.1 keeps in reserve (`trap`) gets its own word rather than sharing this
 * one.
 */
export const KILLER = 'killer';
export const ITEM_KINDS = Object.freeze([KILLER] as const);
export type ItemKind = (typeof ITEM_KINDS)[number];

/**
 * A **case object**: a third thing a square may carry, beside a unit and
 * terrain (3.8).
 *
 * It is neither of the two others: terrain is permanent (PRD 3.1) and a unit
 * walks and holds squares. An object waits, acts once, and goes.
 *
 * `side` is **whose it is** — the camp that put it down. It never acts on its
 * own camp's pieces.
 */
export type Item = {
  readonly does: ItemKind;
  readonly side: Side;
  /**
   * **The other camp does not see it** (3.14, PRD 3.1, settled 2026-10-21).
   * Its square is empty for him — not "something is here", nothing at all —
   * and only the object going off reveals it.
   *
   * ⚠️ **It holds no square, and neither does any other object**: control is
   * read off units and never off objects (`board/control.ts`). That is what
   * keeps a mate readable — one loses a **piece** to a hidden object, never
   * the match on a square believed open.
   */
  readonly hidden?: boolean;
};

/**
 * Terrain is a set of properties, never a card name. `{ blocksMovement:
 * BLOCKS_EVERYBODY, blocksSight: false }` *is* the ravine — not crossed, and
 * arrows fly over it — but the board does not know that (ADR-05, ADR-15).
 *
 * Terrain that stops enemies carries the owner that says who the enemies are,
 * and the **type demands it**: a fortress without an owner cannot be written
 * at all, so nothing has to check for one while the game runs.
 */
export type Terrain =
  | (TerrainProperties & {
      readonly blocksMovement: typeof BLOCKS_NOBODY | typeof BLOCKS_EVERYBODY;
    })
  | (TerrainProperties & {
      readonly blocksMovement: typeof BLOCKS_ENEMIES;
      readonly owner: Side;
    });

export class Board {
  private readonly unitsBySquare: ReadonlyMap<Square, Unit>;
  private readonly terrainBySquare: ReadonlyMap<Square, Terrain>;
  /** The case objects waiting on their squares — the Hunter's snares (3.8). */
  private readonly itemsBySquare: ReadonlyMap<Square, Item>;
  /**
   * Squares **freed**, camp by camp: that camp no longer holds them, whatever
   * reaches them — the Confessor's power (3.7).
   *
   * **It is always the OTHER camp's control that is cancelled.** Holding a
   * square means one thing: the enemy hero may not set foot there (PRD 4.1). A
   * piece of my own never barred my own hero, so a square freed from everybody
   * would open a door in both directions and let the enemy hero walk in.
   *
   * It lives only on the board `boardInForce` builds, never on the printed one,
   * because it comes from something that lasts a turn or two and then goes. The
   * notation does not write it for that very reason: what a card prints is
   * written, what is lent is not.
   */
  private readonly freedMask: Readonly<Record<Side, SquareSet>>;

  /** Each mask is named after the method that hands it back. */
  private readonly occupiedMask: SquareSet;
  private readonly unitsOfMask: Readonly<Record<Side, SquareSet>>;
  private readonly blocksMovementMask: Readonly<Record<Side, SquareSet>>;
  private readonly blocksSightMask: SquareSet;
  private readonly coverMask: SquareSet;

  private constructor(
    units: ReadonlyMap<Square, Unit>,
    terrain: ReadonlyMap<Square, Terrain>,
    freed: Readonly<Record<Side, SquareSet>> = { [LOWER]: SquareSet.empty(), [UPPER]: SquareSet.empty() },
    items: ReadonlyMap<Square, Item> = new Map(),
  ) {
    this.unitsBySquare = units;
    this.terrainBySquare = terrain;
    this.freedMask = freed;
    this.itemsBySquare = items;

    const { occupied, bySide } = unitMasks(units.values());
    this.occupiedMask = occupied;
    this.unitsOfMask = bySide;
    this.blocksMovementMask = movementMasks(occupied, terrain);
    this.blocksSightMask = sightMask(occupied, terrain);
    this.coverMask = coverMask(terrain, units);
  }

  static empty(): Board {
    return new Board(new Map(), new Map());
  }

  // ---------------------------------------------------------------- looking

  unitAt(square: Square): Unit | undefined {
    assertSquare(square);
    return this.unitsBySquare.get(square);
  }

  terrainAt(square: Square): Terrain | undefined {
    assertSquare(square);
    return this.terrainBySquare.get(square);
  }

  /** What this square hides — a case object, or nothing (3.8). */
  itemAt(square: Square): Item | undefined {
    assertSquare(square);
    return this.itemsBySquare.get(square);
  }

  /** Every square carrying an object, with it, in square order. */
  items(): (readonly [Square, Item])[] {
    return [...this.itemsBySquare.entries()].sort(([a], [b]) => a - b);
  }

  /** Every square carrying terrain, with it, in square order. */
  terrain(): (readonly [Square, Terrain])[] {
    return [...this.terrainBySquare.entries()].sort(([a], [b]) => a - b);
  }

  /**
   * The squares whose holder is not struck — a fortress (3.9).
   *
   * **Held by nobody**, which is why `controlOfSide` takes them off: a square
   * nothing can strike is not threatened, so there is no check and no mate
   * there. A hero may always walk in, if the ground lets him in.
   *
   * ⚠️ **A shelter whose occupant is `exposed` is NOT in this set** — story
   * 4.9, see the body below. So `controlOfSide` does not take it off, and that
   * square **is** threatened: check, mate and the sanction all read it. The
   * paragraph above is the rule for a piece that has kept quiet, and only that.
   */
  sheltering(): SquareSet {
    let set = SquareSet.empty();
    for (const [square, terrain] of this.terrainBySquare) {
      // ⚠️ **A piece that has acted from its shelter is not sheltered** (4.9,
      // settled by the user on 2026-12-12): « oui et rappel il peut donc être
      // tué par un sort du héros adverse ou un coup du héros adverse » — see
      // STORY-4.9. Until then the exposure opened the blow and the spell but
      // not the check, so a hero could cast from a fortress all game and never
      // be mated.
      if (terrain.protects === true && this.unitsBySquare.get(square)?.exposed !== true) set = set.with(square);
    }
    return set;
  }

  /** The squares this camp does not hold any more, whatever reaches them (3.7). */
  freed(side: Side): SquareSet {
    return this.freedMask[side];
  }

  /**
   * The same board, with that square freed **from that camp's control**: its
   * pieces no longer bar the other camp's hero there.
   */
  withFreed(square: Square, against: Side): Board {
    assertSquare(square);
    const freed = { ...this.freedMask, [against]: this.freedMask[against].with(square) };
    return new Board(this.unitsBySquare, this.terrainBySquare, freed, this.itemsBySquare);
  }

  units(): Unit[] {
    return [...this.unitsBySquare.values()].sort((a, b) => a.square - b.square);
  }

  // ---------------------------------------------------------------- the masks

  /** Where units stand. */
  occupied(): SquareSet {
    return this.occupiedMask;
  }

  /** Where this side's units stand. */
  unitsOf(side: Side): SquareSet {
    return this.unitsOfMask[side];
  }

  /** What bars the way to this side — and the answer differs between them. */
  blocksMovement(side: Side): SquareSet {
    return this.blocksMovementMask[side];
  }

  /** What stops a ray — the ground that stops it, and every unit standing. */
  blocksSight(): SquareSet {
    return this.blocksSightMask;
  }

  /**
   * The cover: ground that stops a ray — a wood, walled ground. It **hides
   * whoever stands on it** from anything that is not next to him (PRD 3.1,
   * settled 2026-09-22): a ray stops *before* the cover, and only a unit
   * standing right beside it reaches in.
   *
   * ⚠️ **It hides nobody who is `exposed`** — story 4.9: a piece that has shot
   * or cast from its shelter loses the camouflage with the protection, so a
   * ray reaches **its** square, and stops there. The wall is untouched: a ray
   * that merely passes over the square is stopped as ever (`coverMask`).
   *
   * Told apart from `blocksSight` because a unit stops a ray too, and a unit
   * hides nobody — least of all itself: a shooter has to be able to hit the
   * body standing in its line, or no shooter would ever kill anything.
   */
  cover(): SquareSet {
    return this.coverMask;
  }

  /**
   * What LEAVING this square costs a unit that spends movement points. A marsh
   * at two is entered for nothing more than bare ground and held for two.
   */
  moveCost(square: Square): number {
    assertSquare(square);
    return this.terrainBySquare.get(square)?.moveCost ?? BARE_MOVE_COST;
  }

  // ---------------------------------------------------------------- changing

  /**
   * The board with this unit on it.
   *
   * Three things are refused, because each would leave the board saying
   * something that is not true of the position:
   *
   * - a square another unit already holds — two units never share a square;
   * - a square whose terrain bars this unit's camp — nobody stands inside a
   *   walled ground, and nobody stands inside the enemy's fortress (ADR-15);
   * - an `id` another unit already carries — the id is what recognises a unit
   *   from one turn to the next, so two units may never share one.
   */
  withUnit(unit: Unit): Board {
    assertSquare(unit.square);

    const standing = this.unitsBySquare.get(unit.square);
    if (standing !== undefined) {
      throw new Error(
        `square ${squareName(unit.square)} already holds unit ${standing.id}: two units never share a square`,
      );
    }

    const ground = this.terrainBySquare.get(unit.square);
    if (ground !== undefined && barredSides(ground).includes(unit.side)) {
      throw new Error(
        `square ${squareName(unit.square)} carries terrain that bars ${unit.side}: no unit stands where it cannot go`,
      );
    }

    const namesake = this.unitOf(unit.id);
    if (namesake !== undefined) {
      throw new Error(
        `unit ${unit.id} already stands on ${squareName(namesake.square)}: two units never share an id`,
      );
    }

    const crowned = unit.hero === true ? this.heroOf(unit.side) : undefined;
    if (crowned !== undefined) {
      throw new Error(
        `${unit.side} already has a hero, ${crowned.id} on ${squareName(crowned.square)}: one hero per camp`,
      );
    }

    return new Board(withEntry(this.unitsBySquare, unit.square, unit), this.terrainBySquare, this.freedMask, this.itemsBySquare);
  }

  /** The hero of that camp, if one stands on the board. */
  heroOf(side: Side): Unit | undefined {
    return this.units().find((unit) => unit.side === side && unit.hero === true);
  }

  /** The unit carrying this id, wherever it stands. */
  unitOf(id: string): Unit | undefined {
    for (const unit of this.unitsBySquare.values()) {
      if (unit.id === id) return unit;
    }
    return undefined;
  }

  /** The board without the unit on that square. Doing it on an empty square changes nothing. */
  withoutUnit(square: Square): Board {
    assertSquare(square);
    if (!this.unitsBySquare.has(square)) return this;
    return new Board(withoutEntry(this.unitsBySquare, square), this.terrainBySquare, this.freedMask, this.itemsBySquare);
  }

  /**
   * The two units on those squares trade places — the Thief and the friend he
   * steps onto. Both squares have to hold a unit; the board says so otherwise.
   */
  swapUnits(a: Square, b: Square): Board {
    const first = this.unitAt(a);
    const second = this.unitAt(b);
    if (first === undefined || second === undefined) {
      throw new Error(`no unit on ${squareName(first === undefined ? a : b)}: two units are needed to swap`);
    }
    return this.withoutUnit(a).withoutUnit(b).withUnit({ ...first, square: b }).withUnit({ ...second, square: a });
  }

  /**
   * The board with that unit one square elsewhere. The terrain does not move
   * with it. Moving a unit onto the square it already holds changes nothing.
   */
  moveUnit(from: Square, to: Square): Board {
    assertSquare(from);
    assertSquare(to);
    const unit = this.unitsBySquare.get(from);
    if (unit === undefined) throw new Error(`no unit on ${squareName(from)}`);
    if (from === to) return this;
    return this.withoutUnit(from).withUnit({ ...unit, square: to });
  }

  /**
   * The board with this terrain on that square. One square, one terrain: what
   * was there is **replaced** (ADR-15) — ground that stops everyone replaces a
   * marsh and the marsh is gone.
   *
   * Refused when a unit stands there and the new terrain would bar it: that
   * unit would end up somewhere it cannot be.
   */
  withTerrain(square: Square, terrain: Terrain): Board {
    assertSquare(square);

    const standing = this.unitsBySquare.get(square);
    if (standing !== undefined && barredSides(terrain).includes(standing.side)) {
      throw new Error(
        `square ${squareName(square)} holds unit ${standing.id}: terrain that bars ${standing.side} cannot be laid over it`,
      );
    }

    return new Board(this.unitsBySquare, withEntry(this.terrainBySquare, square, terrain), this.freedMask, this.itemsBySquare);
  }

  withoutTerrain(square: Square): Board {
    assertSquare(square);
    if (!this.terrainBySquare.has(square)) return this;
    return new Board(this.unitsBySquare, withoutEntry(this.terrainBySquare, square), this.freedMask, this.itemsBySquare);
  }

  /**
   * The board with this object on that square. One square, one object: what was
   * there is replaced, as for terrain.
   *
   * **A unit standing there is no reason to refuse.** The card that lays a snare
   * asks for an empty square itself; and a friendly unit may well walk over one
   * afterwards without springing it.
   */
  withItem(square: Square, item: Item): Board {
    assertSquare(square);
    return new Board(this.unitsBySquare, this.terrainBySquare, this.freedMask, withEntry(this.itemsBySquare, square, item));
  }

  /** The board without the object on that square — it has served. */
  withoutItem(square: Square): Board {
    assertSquare(square);
    if (!this.itemsBySquare.has(square)) return this;
    return new Board(this.unitsBySquare, this.terrainBySquare, this.freedMask, withoutEntry(this.itemsBySquare, square));
  }
}

// ------------------------------------------------ how each mask is derived
//
// These three are the whole content of the constructor, pulled out so each can
// be read — and tested — on its own. They stay inside the board folder: the
// barrel does not re-export them.

/** Where units stand: all of them, and each side apart. */
export function unitMasks(units: Iterable<Unit>): {
  occupied: SquareSet;
  bySide: Record<Side, SquareSet>;
} {
  let occupied = SquareSet.empty();
  const bySide: Record<Side, SquareSet> = { [LOWER]: SquareSet.empty(), [UPPER]: SquareSet.empty() };

  for (const unit of units) {
    occupied = occupied.with(unit.square);
    bySide[unit.side] = bySide[unit.side].with(unit.square);
  }

  return { occupied, bySide };
}

/**
 * What bars the way, **one mask per side**. Writing a single mask for both is
 * the silent bug of this board: everything would work except the fortress,
 * and only for its owner.
 */
export function movementMasks(
  occupied: SquareSet,
  terrain: Iterable<readonly [Square, Terrain]>,
): Record<Side, SquareSet> {
  const barred: Record<Side, SquareSet> = { [LOWER]: occupied, [UPPER]: occupied };

  for (const [square, ground] of terrain) {
    for (const side of barredSides(ground)) {
      barred[side] = barred[side].with(square);
    }
  }

  return barred;
}

/** Which sides this terrain stops — none, both, or the one facing its owner. */
export function barredSides(terrain: Terrain): readonly Side[] {
  switch (terrain.blocksMovement) {
    case BLOCKS_NOBODY:
      return [];
    case BLOCKS_EVERYBODY:
      return SIDES;
    case BLOCKS_ENEMIES:
      return [opposing(terrain.owner)];
  }
}

/**
 * The ground that stops a ray — the cover of `Board.cover()`.
 *
 * ⚠️ **A piece that has acted from its cover loses it** (4.9, settled by the
 * user on 2026-12-12: *« Un tir OU un sort »*). As long as it holds its fire
 * the ground hides it from anything that is not beside it; the turn it shoots
 * or casts, `exposed` is written on it and an arrow finds its way in. The
 * ground itself still stops a ray that only passes **through** — what is lifted
 * is the hiding, not the wall.
 *
 * **It takes the units for that**, where it used to read the terrain alone:
 * `exposed` is folded onto a piece by `boardInForce`, and a cover is read off
 * the square under it.
 */
export function coverMask(
  terrain: Iterable<readonly [Square, Terrain]>,
  units: ReadonlyMap<Square, Unit> = new Map(),
): SquareSet {
  let ground = SquareSet.empty();

  for (const [square, feature] of terrain) {
    if (feature.blocksSight && units.get(square)?.exposed !== true) ground = ground.with(square);
  }

  return ground;
}

/** What stops a ray: every unit, plus the terrain that blocks sight. */
export function sightMask(occupied: SquareSet, terrain: Iterable<readonly [Square, Terrain]>): SquareSet {
  let stopped = occupied;

  for (const [square, ground] of terrain) {
    if (ground.blocksSight) stopped = stopped.with(square);
  }

  return stopped;
}

// ------------------------------------------------------------------ plumbing

function withEntry<V>(map: ReadonlyMap<Square, V>, square: Square, value: V): ReadonlyMap<Square, V> {
  const next = new Map(map);
  next.set(square, value);
  return next;
}

function withoutEntry<V>(map: ReadonlyMap<Square, V>, square: Square): ReadonlyMap<Square, V> {
  const next = new Map(map);
  next.delete(square);
  return next;
}

function assertSquare(square: Square): void {
  if (!isSquare(square)) {
    throw new RangeError(`not a square: ${square} (expected 0 to ${SQUARE_COUNT - 1})`);
  }
}
