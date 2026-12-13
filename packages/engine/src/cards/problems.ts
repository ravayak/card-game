/**
 * Everything wrong with a list of cards — read **before** a match, never during.
 *
 * The engine already refuses an impossible card by throwing: **sixteen
 * sentences a card can reach**, across `spell.ts`, `board.ts`, `target.ts`,
 * `setup.ts` and `triggers.ts`.
 * Throwing is right — a card that summons nothing is not a move to refuse, it is
 * a card that cannot exist — but **nobody should ever see one**, because an error
 * thrown mid-match goes through `play()` and kills the match. This is where such
 * a card is stopped instead.
 *
 * **Eleven of the sixteen are caught here; the other five are declared, not
 * hidden.** The list, each sentence played for real against the card that
 * reaches it, is `match/caught-first.test.ts` — which reads the source of the
 * **three** files that resolve a card, `spell.ts`, `target.ts` and `triggers.ts`,
 * so a sentence added to any of them turns it red. It did not, at 3.7, because
 * it read one file: that is mended. **And the count is now held by a test of
 * that same file** (review 3.10, finding 4): these numbers were wrong in four
 * places at once because four readers recounted them by hand.
 *
 * There were nine until story 3.6: a card that summoned a shooter used to be
 * impossible, because nothing asked the player which way it looked. Now the
 * action carries a direction, so such a card is perfectly playable and the
 * problem name `needsAFacing` went away with the throw it ran ahead of.
 *
 * **A list, and not an exception.** The rules are one object, so `assertRules`
 * throws on the first wrong number; a card list holds every card of the game,
 * and whoever writes them wants all the problems at once.
 *
 * **Every problem carries a name as well as a sentence**, the way a refusal
 * does: tests hold on to the name, so rewording a message breaks nothing.
 *
 * **What comes in is `unknown`**, on purpose. These cards are read from JSON,
 * and TypeScript checks only some of it: a wrong type and a missing key are
 * caught by an import, **a key too many is not** — it only refuses those on an
 * object written out in the source. So `"portee": 4` would sail through, and
 * half this file exists for that.
 */
import {
  BLOCKS_NOBODY,
  type Coverage,
  IN_LINE,
  MOVEMENT_BLOCKS,
  MOVE_KINDS,
  NOTHING,
  ITEM_KINDS,
  SHAPES,
  type Shape,
  isTerrainName,
  needsFacing,
  type Unit,
} from '../board';
import { type BringsFilter, type Card, type CardId, GENERIC, type UnitTemplate, fits } from './card';
import { HERO_CLASSES, PIECE_KINDS } from '../classes';
import {
  ARMOR,
  type Change,
  CHANGES,
  CONTROLS_NOTHING,
  DISCARD,
  DOES,
  FREED,
  type Effect,
  type Ground,
  type Spell,
  FACE,
  GIVE_ACTIVATION,
  GROUND,
  RAISE,
  RAZE,
  LAY,
  HOLD,
  WATCH,
  KILL,
  OWN_HERO,
  PUSH,
  RANGE,
  SUMMON,
  SWAP_PLACES,
  TELEPORT,
  UNGROUND,
  type Zone,
} from './effect';
import {
  COLOR_WORDS,
  EMPTY,
  FROM_EVENT,
  FROM_HERO,
  FROM_SELF,
  HAS_GROUND,
  MUSTS,
  PROTECTS_NOBODY,
  ROLES,
  SQUARE,
  type Target,
  UNIT,
  WHATS,
  WHOSES,
} from './target';
import { type Trigger, WHENS } from './trigger';

/**
 * What is wrong, as a word. The list is closed, like `Refusal` is, and a test
 * pins it: the sentences are free to change, the names are not.
 */
export const UNKNOWN_KEY = 'unknownKey';
export const MISSING_KEY = 'missingKey';
export const WRONG_TYPE = 'wrongType';
export const UNKNOWN_WORD = 'unknownWord';
export const SAME_ID_TWICE = 'sameIdTwice';
export const BAD_ID = 'badId';
export const DOES_NOTHING = 'doesNothing';
export const BAD_COST = 'badCost';
/**
 * A cost names a colour the rules do not list. **Not** `unknownColor`, which is
 * the refusal a player gets for consecrating one — same idea, two places, and
 * two names so the package can export both.
 */
export const UNKNOWN_COST_COLOR = 'unknownCostColor';
export const RANGE_TOO_FAR = 'rangeTooFar';
export const REACHES_NOTHING = 'reachesNothing';
export const CANNOT_MOVE = 'cannotMove';
export const NO_SUCH_CHOICE = 'noSuchChoice';
export const NOTHING_TO_SUMMON = 'nothingToSummon';
export const HOLDS_NO_TURN = 'holdsNoTurn';
export const WRONG_KIND_OF_CHOICE = 'wrongKindOfChoice';
export const GIVES_NOTHING = 'givesNothing';
/** A card puts something where something already is — its choice must ask for an empty square. */
export const MAY_BE_TAKEN = 'mayBeTaken';
/**
 * A card razes a square that may carry no terrain — its choice must ask for one
 * that does (3.9).
 *
 * **Its own name, and not `mayBeTaken`.** The two are both "the choice does not
 * demand enough", but one is about who stands there and the other about what
 * the ground is: one concept, one word *(`language.md`)*. Sharing a name would
 * also have made the count of §8 lie — 18 names for 19 things.
 */
export const MAY_CARRY_NOTHING = 'mayCarryNothing';
/** A card brings a card no list holds — the match would be handed a name and nothing behind it (4.1.4). */
export const BRINGS_NOBODY = 'bringsNobody';
/** A card brings a card that brings it back — an author's mistake, caught before it is written down (4.1.4). */
export const BRINGS_IN_CIRCLES = 'bringsInCircles';
/** A card draws from a shape no card answers — it would draw nothing, for ever (4.1.4). */
export const BRINGS_NOTHING = 'bringsNothing';
/**
 * A card lays a case object on a square that may be a fortress — its choice
 * must ask for one that shelters nobody (3.9).
 *
 * Its own name again, for the same reason as `mayCarryNothing`: one concept,
 * one word.
 */
export const MAY_SHELTER = 'mayShelter';

export const PROBLEM_KINDS = Object.freeze([
  UNKNOWN_KEY,
  MISSING_KEY,
  WRONG_TYPE,
  UNKNOWN_WORD,
  SAME_ID_TWICE,
  BAD_ID,
  DOES_NOTHING,
  BAD_COST,
  UNKNOWN_COST_COLOR,
  RANGE_TOO_FAR,
  REACHES_NOTHING,
  CANNOT_MOVE,
  NO_SUCH_CHOICE,
  NOTHING_TO_SUMMON,
  HOLDS_NO_TURN,
  WRONG_KIND_OF_CHOICE,
  GIVES_NOTHING,
  MAY_BE_TAKEN,
  MAY_CARRY_NOTHING,
  MAY_SHELTER,
  BRINGS_NOBODY,
  BRINGS_IN_CIRCLES,
  BRINGS_NOTHING,
] as const);
export type ProblemKind = (typeof PROBLEM_KINDS)[number];

/**
 * The two settings a card is judged against — the colours a cost may name, and
 * the longest range a card may print.
 *
 * **Not `Rules`**, which lives in `match/`: a card knows nothing of a match, and
 * `dependencies.test.ts` holds that boundary. A `Rules` satisfies this shape, so
 * whoever has one passes it straight in.
 */
export type CardRules = {
  readonly colors: readonly string[];
  readonly maxRange?: number;
  /**
   * The dearest a card may cost — **the crystal cap of the match**, and the very
   * same number: the PRD says the scale of prices runs to where the crystals stop
   * (§6.3, ten in all). One setting, not two that must be kept equal.
   */
  readonly crystalCap: number;
};

/**
 * The three things that carry choices and effects, and which of the words each
 * one may use.
 *
 * | | played from | may count from | turns a shooter | throws a card |
 * |---|---|---|---|---|
 * | `SPELL` | the hand | the hero, a choice | **yes** | no |
 * | `POWER` | a piece on the board | also the piece itself | no | **yes** |
 * | `TRIGGER` | nothing — it goes off on its own | also the event's square | no | no |
 *
 * A boolean said two of the three (3.7); a trigger makes three (3.10). Each of
 * these rules exists because the engine would otherwise break the match rather
 * than answer: a card counting from `self` has no piece, a trigger turning a
 * shooter has no direction, a spell throwing a card was never asked.
 */
const SPELL_KIND = 'spell';
const POWER_KIND = 'power';
const TRIGGER_KIND = 'trigger';
type SpellKind = typeof SPELL_KIND | typeof POWER_KIND | typeof TRIGGER_KIND;

/** One thing wrong with one card: which card, what kind, and what to print. */
export type CardProblem = { readonly card: CardId; readonly is: ProblemKind; readonly says: string };

/**
 * The keys each shape allows, **held by the compiler**.
 *
 * Written as `Record<keyof T, true>`, so `tsc` refuses the file the day a story
 * adds a field to one of these types without saying it here. Without that, the
 * validator would go on refusing a card that uses the new field, and nothing
 * would warn anybody (review 3.5).
 *
 * **An effect is a union**, and a `keyof` of a union gives the keys its cases
 * **share** — so each case is pulled out of the union by the word it carries,
 * `Extract<Effect, { does: … }>`, and held the same way. Nine shapes, nine lists
 * the compiler refuses to let drift (review 3.5, second pass).
 */
const keysListed = <T,>(listed: Record<keyof T, true>): readonly string[] => Object.keys(listed);

const CARD_KEYS = keysListed<Card>({ id: true, heroClass: true, brings: true, cost: true, unit: true, spell: true });
const BRINGS_KEYS = keysListed<BringsFilter>({ cost: true, heroClass: true });
const BRINGS_COST_KEYS = ['min', 'max'];
const UNIT_KEYS = keysListed<UnitTemplate>({
  kinds: true,
  coverage: true,
  speed: true,
  armor: true,
  damage: true,
  moves: true,
  controlsNothingAfterMoving: true,
  followsHero: true,
  letsHeroThrough: true,
  gives: true,
  power: true,
  triggers: true,
});
const TRIGGER_KEYS = keysListed<Trigger>({ when: true, within: true, does: true, reactsToItsOwn: true });
const COVERAGE_KEYS = keysListed<Omit<Coverage, 'facing'>>({ shape: true, range: true });
const SPELL_KEYS = keysListed<Spell>({ choices: true, effects: true });
const TARGET_KEYS = keysListed<Target>({
  what: true,
  whose: true,
  role: true,
  from: true,
  range: true,
  sight: true,
  must: true,
  name: true,
  color: true,
  kind: true,
});
const GIVES_KEYS = keysListed<NonNullable<Unit['gives']>>({ speed: true, crystalsIfHeroStayed: true });
const GROUND_KEYS = keysListed<Ground>({
  blocksMovement: true,
  blocksSight: true,
  moveCost: true,
  rangeBonus: true,
  name: true,
});

/** One case of the effect union, named by the word it carries. */
type Doing<W extends (typeof DOES)[number]> = Extract<Effect, { does: W }>;
const SUMMON_KEYS = keysListed<Doing<typeof SUMMON>>({ does: true, where: true, zone: true, card: true, like: true });
const LAY_KEYS = keysListed<Doing<typeof LAY>>({ does: true, where: true, item: true, hidden: true });
const GROUNDING_KEYS = keysListed<Doing<typeof GROUND>>({ does: true, where: true, ground: true, zone: true });
const RAZE_KEYS = keysListed<Doing<typeof RAZE>>({ does: true, where: true, zone: true });
const RAISE_KEYS = keysListed<Doing<typeof RAISE>>({ does: true, where: true, zone: true, card: true });
const ARMOR_KEYS = keysListed<Doing<typeof ARMOR>>({ does: true, to: true, count: true, zone: true });
const ZONE_KEYS = keysListed<Zone>({
  what: true,
  shape: true,
  range: true,
  whose: true,
  role: true,
  must: true,
  name: true,
});
const KILL_KEYS = keysListed<Doing<typeof KILL>>({ does: true, what: true });
const TELEPORT_KEYS = keysListed<Doing<typeof TELEPORT>>({ does: true, who: true, to: true });
const PUSH_KEYS = keysListed<Doing<typeof PUSH>>({ does: true, who: true });
const SWAP_KEYS = keysListed<Doing<typeof SWAP_PLACES>>({ does: true, a: true, b: true });
const GIVE_KEYS = keysListed<Doing<typeof GIVE_ACTIVATION>>({ does: true, to: true, count: true });
const FACE_KEYS = keysListed<Doing<typeof FACE>>({ does: true, who: true });
const HOLD_KEYS = keysListed<Doing<typeof HOLD>>({ does: true, change: true, on: true, turns: true });
const DISCARD_KEYS = keysListed<Doing<typeof DISCARD>>({ does: true });
const WATCH_KEYS = keysListed<Doing<typeof WATCH>>({ does: true, trigger: true, on: true, where: true, turns: true });
const RANGE_CHANGE_KEYS = keysListed<Extract<Change, { does: typeof RANGE }>>({ does: true, by: true });
/** Every other change says what it does, and nothing more. */
const JUST_DOES = keysListed<Extract<Change, { does: typeof CONTROLS_NOTHING }>>({ does: true });

/** An id is lowercase English words joined by dashes — the stable data (`language.md`). */
const CARD_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/**
 * The least a card may cost: something. A card that costs nothing is not a
 * price to tune, it is a card nobody plays around.
 */
const CHEAPEST = 1;

/** A shape that reaches nothing is written `nothing`, never a range of zero. */
const NO_RANGE = 0;

/** The least a card may hold a change for: this hand-over (3.2). */
const ONE_HAND_OVER = 1;

/** The least an activation given may be worth. */
const ONE_ACTIVATION = 1;

/**
 * Everything wrong with these cards. Empty means every one of them can be
 * played — and that no `spell.ts` error can be reached by playing them.
 *
 * The order is the order of the cards, then the order of the checks: whoever
 * reads the output reads it top to bottom.
 */
export function problemsWith(cards: unknown, rules: CardRules): readonly CardProblem[] {
  if (!Array.isArray(cards)) {
    return [{ card: '', is: WRONG_TYPE, says: 'cards are a list, and this is not one' }];
  }

  const found: CardProblem[] = [];
  const seen = new Set<string>();

  for (const [index, one] of cards.entries()) {
    const named = `card ${index + 1}`;
    if (!isObject(one)) {
      found.push({ card: named, is: WRONG_TYPE, says: `${named} is not an object` });
      continue;
    }
    const id = typeof one.id === 'string' ? one.id : named;

    if (one.id === undefined) found.push({ card: named, is: MISSING_KEY, says: 'no id' });
    else if (typeof one.id !== 'string') found.push({ card: named, is: WRONG_TYPE, says: 'its id is not a word' });
    else if (ITEM_KINDS.some((reserved) => reserved === one.id)) {
      // The notation tells a case object from a unit by its word (3.8): an
      // object is `b3:killer@lower`, a unit is `b3:archer@lower`. A card called
      // `kills` would read back as an object, and the position would be wrong
      // with nothing to say so.
      found.push({ card: id, is: BAD_ID, says: `${one.id} is the word of a case object: no card carries it` });
    } else if (!CARD_ID.test(one.id)) {
      found.push({ card: id, is: BAD_ID, says: 'an id is lowercase English words joined by dashes' });
    } else if (seen.has(one.id)) {
      found.push({ card: id, is: SAME_ID_TWICE, says: 'two cards share this id' });
    } else {
      seen.add(one.id);
    }

    found.push(...keysOf(id, one, CARD_KEYS));
    found.push(...costOf(id, one.cost, rules));
    if (one.unit !== undefined) found.push(...unitOf(id, one.unit, rules, one as Partial<Card>));
    if (one.spell !== undefined) found.push(...spellOf(id, one.spell, one as Partial<Card>, rules));
    if (one.heroClass !== undefined && !HERO_CLASSES.some((known) => known === one.heroClass)) {
      found.push({ card: id, is: UNKNOWN_WORD, says: `no such class: ${String(one.heroClass)}` });
    }
    if (one.brings !== undefined) found.push(...bringsOf(id, one.brings, cards));
    found.push(...summonsNamed(id, one, cards));
    if (one.unit === undefined && one.spell === undefined) {
      found.push({ card: id, is: DOES_NOTHING, says: 'neither prints a unit nor does anything' });
    }
  }

  found.push(...circlesIn(cards));
  return found;
}

/**
 * **The name has to BE a name** (4.6, blocking 1 of pass 1).
 *
 * ⚠️ **This was the hole, and its cause is worth writing down.** Every other
 * word of this file is typed before it is compared — `id`, `heroClass`,
 * `moves`, the names inside `brings`. This key was the only one that was not,
 * and the two checks that read it both looked past the form: `summonsNamed`
 * only collected a name when it was already a string, and `effectOf` only
 * asked whether the key was **present**. So `card: 42` printed **zero**
 * problems and broke the match — measured, five shapes over: a number, `null`,
 * an object, a list and a boolean.
 */
function namesACard(id: CardId, named: unknown): CardProblem[] {
  if (named === undefined || typeof named === 'string') return [];
  return [{ card: id, is: WRONG_TYPE, says: 'the card whose unit it puts down is not named by words' }];
}

/**
 * **A card that names the card whose unit it puts down** (4.6) — the Awaken
 * names the Tree. Three things are owed, and all three need the **list**, which
 * is why this lives here and not in `effectOf`:
 *
 * - the named card **exists**, or a match would be handed a name and nothing
 *   behind it — the very reason `BRINGS_NOBODY` exists;
 * - it **prints a unit**, or there is nothing to put down;
 * - the card **brings** it, or the match would not carry it at all — `brings`
 *   is what loads it, and `packages/simulation` reads nothing else.
 *
 * ⚠️ **It walks the card whole**, powers and reactions included: an effect
 * that names a card is an effect wherever it sits, and a check that only read
 * `spell.effects` would pass a `watch` that summons a name nobody holds.
 */
function summonsNamed(id: CardId, one: unknown, cards: readonly unknown[]): CardProblem[] {
  const found: CardProblem[] = [];
  const brought = Array.isArray((one as { brings?: unknown }).brings)
    ? ((one as { brings: readonly unknown[] }).brings as readonly unknown[])
    : [];

  for (const named of namesPutDown(one)) {
    const other = cards.find((card) => isCard(card) && card.id === named);
    if (other === undefined) {
      found.push({ card: id, is: BRINGS_NOBODY, says: `it puts down ${named}, and no card is called that` });
    } else if ((other as Card).unit === undefined) {
      found.push({ card: id, is: NOTHING_TO_SUMMON, says: `it puts down ${named}, which prints no unit` });
    }
    if (!brought.some((carried) => carried === named)) {
      found.push({ card: id, is: MISSING_KEY, says: `it puts down ${named}, and does not bring it` });
    }
  }
  return found;
}

/** Every card named by a `summon` or a `raise`, however deep it sits. */
function namesPutDown(value: unknown): readonly CardId[] {
  if (Array.isArray(value)) return value.flatMap((one) => namesPutDown(one));
  if (!isObject(value)) return [];

  const here =
    (value.does === SUMMON || value.does === RAISE) && typeof value.card === 'string' ? [value.card as CardId] : [];
  return [...here, ...Object.values(value).flatMap((one) => namesPutDown(one))];
}

/**
 * **What a card brings**: named cards that exist, or a shape some card answers.
 *
 * ⚠️ **The cascade that loads them is safe without this check** — it keeps a set
 * of what it has already loaded, so it ends whatever the cards say. What this
 * catches is an author's mistake, before it is written into a match: a name
 * nothing answers, or a shape nothing fits.
 */
function bringsOf(id: CardId, brings: unknown, cards: readonly unknown[]): CardProblem[] {
  if (Array.isArray(brings)) {
    const found: CardProblem[] = [];
    for (const named of brings) {
      if (typeof named !== 'string') {
        found.push({ card: id, is: WRONG_TYPE, says: 'what it brings is named by words' });
      } else if (!cards.some((other) => isObject(other) && other.id === named)) {
        found.push({ card: id, is: BRINGS_NOBODY, says: `it brings ${named}, and no card is called that` });
      }
    }
    return found;
  }
  if (!isObject(brings)) return [{ card: id, is: WRONG_TYPE, says: 'what it brings is a list of names or a shape' }];

  const found = keysOf(id, brings, BRINGS_KEYS);
  if (brings.heroClass !== undefined && !HERO_CLASSES.some((known) => known === brings.heroClass)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `it draws from no such class: ${String(brings.heroClass)}` });
  }
  if (brings.cost !== undefined) {
    if (!isObject(brings.cost)) found.push({ card: id, is: WRONG_TYPE, says: 'the cost it draws from is not an object' });
    else {
      found.push(...keysOf(id, brings.cost, BRINGS_COST_KEYS));
      for (const bound of BRINGS_COST_KEYS) {
        const said = brings.cost[bound];
        if (said !== undefined && typeof said !== 'number') {
          found.push({ card: id, is: WRONG_TYPE, says: `the ${bound} it draws from is not a number` });
        }
      }
    }
  }
  if (found.length === 0 && !cards.some((other) => isCard(other) && other.id !== id && fits(other, brings as BringsFilter))) {
    found.push({ card: id, is: BRINGS_NOTHING, says: 'it draws from a shape no other card answers' });
  }
  return found;
}

/** Enough of a card to be measured against a filter — the list is `unknown` until it is checked. */
function isCard(one: unknown): one is Card {
  return isObject(one) && typeof one.id === 'string' && isObject(one.cost);
}

/**
 * **A names B, B names A.** Read on the named form only: a filter is resolved to
 * a list when a deck is given, and what it then names is checked the same way.
 */
function circlesIn(cards: readonly unknown[]): CardProblem[] {
  const brought = new Map<CardId, readonly CardId[]>();
  for (const one of cards) {
    if (isCard(one) && Array.isArray(one.brings)) brought.set(one.id, one.brings as readonly CardId[]);
  }
  const found: CardProblem[] = [];
  for (const [id, names] of brought) {
    const seen = new Set<CardId>([id]);
    const left = [...names];
    while (left.length > 0) {
      const next = left.shift() as CardId;
      if (next === id) {
        found.push({ card: id, is: BRINGS_IN_CIRCLES, says: 'what it brings brings it back' });
        break;
      }
      if (seen.has(next)) continue;
      seen.add(next);
      left.push(...(brought.get(next) ?? []));
    }
  }
  return found;
}

/** The keys this object is allowed, and no others — what an import never checks. */
function keysOf(id: CardId, one: Readonly<Record<string, unknown>>, allowed: readonly string[]): CardProblem[] {
  return Object.keys(one)
    .filter((key) => !allowed.includes(key))
    .map((key) => ({ card: id, is: UNKNOWN_KEY, says: `no such key: ${key}` }));
}

/** What a card asks for: one to ten crystals, of colours the rules know. */
function costOf(id: CardId, cost: unknown, rules: CardRules): CardProblem[] {
  if (cost === undefined) return [{ card: id, is: MISSING_KEY, says: 'no cost' }];
  if (!isObject(cost)) return [{ card: id, is: WRONG_TYPE, says: 'its cost is not an object' }];

  const found: CardProblem[] = [];
  const colours = Object.entries(cost);
  if (colours.length === 0) found.push({ card: id, is: BAD_COST, says: 'its cost is empty' });

  for (const [colour, count] of colours) {
    if (colour !== GENERIC && !rules.colors.includes(colour)) {
      found.push({ card: id, is: UNKNOWN_COST_COLOR, says: `no such colour: ${colour}` });
    }
    if (!Number.isInteger(count)) {
      found.push({ card: id, is: WRONG_TYPE, says: `its ${colour} cost is not a whole number` });
    }
  }

  const total = colours.reduce((sum, [, count]) => sum + (Number.isInteger(count) ? (count as number) : 0), 0);
  if (colours.length > 0 && (total < CHEAPEST || total > rules.crystalCap)) {
    found.push({ card: id, is: BAD_COST, says: `it costs ${total}: a card costs ${CHEAPEST} to ${rules.crystalCap}` });
  }

  return found;
}

/**
 * **What the printed unit is, and it must say so** (4.10).
 *
 * Settled by the user on 2026-12-12: « Toujours obligatoire ». A creature that
 * said nothing would be touched by no filtered choice, and nothing would ever
 * point it out — the one silent fault this key can have. The **Pavise**
 * included, which reaches nothing and is `melee`.
 *
 * ⚠️ **It is this function, and not the type, that holds the rule.** Requiring
 * the key on `UnitTemplate` would make `{}` impossible to write, and with it
 * every unit a test builds by hand.
 */
function naturesOf(id: CardId, unit: Record<string, unknown>): CardProblem[] {
  if (unit.kinds === undefined) {
    return [{ card: id, is: MISSING_KEY, says: `its unit says nothing of what it is: one of ${PIECE_KINDS.join(', ')}` }];
  }
  if (!Array.isArray(unit.kinds)) {
    return [{ card: id, is: WRONG_TYPE, says: 'its kinds is not a list' }];
  }
  if (unit.kinds.length === 0) {
    return [{ card: id, is: MISSING_KEY, says: 'its unit carries an empty list of kinds: a piece is at least one thing' }];
  }

  const found: CardProblem[] = [];
  for (const kind of unit.kinds as unknown[]) {
    if (typeof kind !== 'string' || !PIECE_KINDS.some((known) => known === kind)) {
      found.push({
        card: id,
        is: UNKNOWN_WORD,
        says: `its unit says it is ${String(kind)}, and there are only ${PIECE_KINDS.join(', ')}`,
      });
    }
  }
  // A piece said twice to be the same thing is a slip, not a hybrid — the very
  // reading the notation takes of `/kind-shooter` written twice.
  const twice = (unit.kinds as unknown[]).filter((kind, n) => (unit.kinds as unknown[]).indexOf(kind) !== n);
  for (const kind of twice) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `its unit says it is ${String(kind)} twice: each kind once` });
  }
  return found;
}

/** The unit a card prints — what the board will have to hold. */
function unitOf(id: CardId, unit: unknown, rules: CardRules, card: Partial<Card>): CardProblem[] {
  if (!isObject(unit)) return [{ card: id, is: WRONG_TYPE, says: 'its unit is not an object' }];

  const found = keysOf(id, unit, UNIT_KEYS);
  found.push(...naturesOf(id, unit));
  if (unit.gives !== undefined) {
    // A third depth nobody was watching (review 3.5, finding 6).
    if (!isObject(unit.gives)) found.push({ card: id, is: WRONG_TYPE, says: 'its gives is not an object' });
    else {
      found.push(...keysOf(id, unit.gives, GIVES_KEYS));
      for (const [key, value] of Object.entries(unit.gives)) {
        if (!Number.isInteger(value)) found.push({ card: id, is: WRONG_TYPE, says: `its ${key} is not a whole number` });
      }
    }
  }

  for (const [key, value] of Object.entries(unit)) {
    if (['speed', 'armor', 'damage'].includes(key) && !Number.isInteger(value)) {
      found.push({ card: id, is: WRONG_TYPE, says: `its ${key} is not a whole number` });
    }
    if (['controlsNothingAfterMoving', 'followsHero', 'letsHeroThrough'].includes(key) && typeof value !== 'boolean') {
      found.push({ card: id, is: WRONG_TYPE, says: `its ${key} is not yes or no` });
    }
  }

  // **A blow takes one token without saying it** (4.6), so printing `damage: 1`
  // is a card that writes a rule it does not change, and `damage: 0` a piece
  // that strikes and takes nothing — a `doesNothing` in disguise. Two is the
  // least a card may print.
  if (Number.isInteger(unit.damage) && (unit.damage as number) < TWO_TOKENS) {
    found.push({
      card: id,
      is: GIVES_NOTHING,
      says: `its blow takes ${String(unit.damage)} tokens of armour: one is what every blow takes, and is printed by printing nothing`,
    });
  }

  if (unit.moves !== undefined) {
    if (!MOVE_KINDS.some((known) => known === unit.moves)) {
      found.push({ card: id, is: UNKNOWN_WORD, says: `no such way of moving: ${String(unit.moves)}` });
    } else if (unit.moves === IN_LINE && unit.speed === undefined) {
      found.push({ card: id, is: CANNOT_MOVE, says: 'it goes in a line, and walks nowhere' });
    }
  }

  if (unit.coverage !== undefined) found.push(...coverageOf(id, unit.coverage, rules));
  // A power has a spell's shape, so it is read as one — the same keys, the same
  // effects, the same choices (3.7). What differs is who sets it off, and that
  // is not the validator's business.
  if (unit.power !== undefined) found.push(...spellOf(id, unit.power, card, rules, POWER_KIND));
  // What it listens for, and what it does about it (3.10). A trigger's `does` is
  // a spell's own shape, so it is read as one too — what differs is which words
  // its choices may use, and that is `TRIGGER_KIND`.
  if (unit.triggers !== undefined) found.push(...triggersOf(id, unit.triggers, card, rules));
  return found;
}

/** What a piece listens for while it stands there (3.10). */
function triggersOf(id: CardId, triggers: unknown, card: Partial<Card>, rules: CardRules): CardProblem[] {
  if (!Array.isArray(triggers)) return [{ card: id, is: WRONG_TYPE, says: 'its triggers are not a list' }];

  const found: CardProblem[] = [];
  for (const trigger of triggers) {
    if (!isObject(trigger)) {
      found.push({ card: id, is: WRONG_TYPE, says: 'a trigger is not an object' });
      continue;
    }
    found.push(...keysOf(id, trigger, TRIGGER_KEYS));
    if (trigger.when === undefined) found.push({ card: id, is: MISSING_KEY, says: 'a trigger says no `when`' });
    else if (!WHENS.some((known) => known === trigger.when)) {
      found.push({ card: id, is: UNKNOWN_WORD, says: `no such thing to listen for: ${String(trigger.when)}` });
    }
    // Left out, it listens to the whole board. A negative one listens nowhere,
    // which is a trigger that can never go off.
    if (trigger.within !== undefined && (!Number.isInteger(trigger.within) || (trigger.within as number) < NOWHERE)) {
      found.push({ card: id, is: WRONG_TYPE, says: `a \`within\` is a whole number, zero or more: ${String(trigger.within)}` });
    }
    if (trigger.does === undefined) found.push({ card: id, is: MISSING_KEY, says: 'a trigger says no `does`' });
    else {
      found.push(...spellOf(id, trigger.does, card, rules, TRIGGER_KIND));
      // Its first choice is what it listens for, and every effect names a choice
      // by its number: a trigger with none would hand its effect a square that
      // does not exist. Nothing a trigger may do asks for no choice.
      if (isObject(trigger.does) && Array.isArray(trigger.does.choices) && trigger.does.choices.length === 0) {
        found.push({
          card: id,
          is: NO_SUCH_CHOICE,
          says: 'a trigger with no choice hears nothing: its first choice is what it listens for',
        });
      }
    }
  }

  return found;
}

/** A `within` of zero is the watcher's own square: the least it may listen to. */
const NOWHERE = 0;

/** What a unit reaches: a shape of the list, a range the rules allow. */
function coverageOf(id: CardId, coverage: unknown, rules: CardRules): CardProblem[] {
  if (!isObject(coverage)) return [{ card: id, is: WRONG_TYPE, says: 'its coverage is not an object' }];

  const found = keysOf(id, coverage, COVERAGE_KEYS);
  const shape = coverage.shape;

  if (shape === undefined) found.push({ card: id, is: MISSING_KEY, says: 'its coverage has no shape' });
  else if (!SHAPES.some((known) => known === shape)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such shape: ${String(shape)}` });
  }

  const range = coverage.range;
  if (range === undefined) found.push({ card: id, is: MISSING_KEY, says: 'its coverage has no range' });
  else if (typeof range !== 'number' || !Number.isInteger(range)) {
    found.push({ card: id, is: WRONG_TYPE, says: 'its range is not a whole number' });
  } else {
    // The cap bounds what a card may PRINT, and only if the rules set one
    // (settled 2026-09-28): a bonus goes above it, and no cap at all is a
    // setting nobody has to turn.
    if (rules.maxRange !== undefined && range > rules.maxRange) {
      found.push({ card: id, is: RANGE_TOO_FAR, says: `range ${range} exceeds the ${rules.maxRange} the rules allow` });
    }
    if (range === NO_RANGE && shape !== NOTHING) {
      found.push({ card: id, is: REACHES_NOTHING, says: 'a range of nothing: the shape for that is `nothing`' });
    }
  }

  return found;
}

/** The choices a spell asks for, then the effects it applies, in order. */
function spellOf(id: CardId, spell: unknown, card: Partial<Card>, rules: CardRules, kind: SpellKind = SPELL_KIND): CardProblem[] {
  if (!isObject(spell)) return [{ card: id, is: WRONG_TYPE, says: 'its spell is not an object' }];

  const found = keysOf(id, spell, SPELL_KEYS);
  const choices = Array.isArray(spell.choices) ? spell.choices : undefined;
  const effects = Array.isArray(spell.effects) ? spell.effects : undefined;

  if (spell.choices === undefined) found.push({ card: id, is: MISSING_KEY, says: 'its spell has no choices' });
  else if (choices === undefined) found.push({ card: id, is: WRONG_TYPE, says: 'its choices are not a list' });
  else for (const [at, choice] of choices.entries()) found.push(...choiceOf(id, choice, at, kind, rules));

  if (spell.effects === undefined) found.push({ card: id, is: MISSING_KEY, says: 'its spell has no effects' });
  else if (effects === undefined) found.push({ card: id, is: WRONG_TYPE, says: 'its effects are not a list' });
  else if (effects.length === 0) found.push({ card: id, is: DOES_NOTHING, says: 'its spell does nothing' });
  else for (const effect of effects) found.push(...effectOf(id, effect, choices ?? [], card, rules, kind));

  // One action, one direction. A card that puts a shooter down **and** turns
  // another would need two, and the action carries one: no card does it, none
  // is planned, and the card is refused rather than guessed at (3.8).
  if (effects !== undefined && effects.some(turnsAShooter) && putsAShooterDown(card)) {
    found.push({ card: id, is: WRONG_TYPE, says: 'it asks for two directions: it puts a shooter down and turns one' });
  }

  return found;
}

/** Whether this effect reads the direction the action carries. */
function turnsAShooter(effect: unknown): boolean {
  return isObject(effect) && effect.does === FACE;
}

/** Whether the unit this card prints reads a direction when it lands (3.6). */
function putsAShooterDown(card: Partial<Card>): boolean {
  const shape = card.unit?.coverage?.shape;
  return shape !== undefined && SHAPES.some((known) => known === shape) && needsFacing(shape);
}

/**
 * **What an effect touches around the square it was handed** (3.11).
 *
 * A zone carries a choice's own words, so they are read the same way — but it
 * carries **no `from`** *(where it spreads from is the effect's own choice)* and
 * **no `sight`** *(an effect does not travel to its square)*, and the key map
 * above is what refuses those.
 */
function zoneOf(id: CardId, zone: unknown, rules: CardRules): CardProblem[] {
  if (!isObject(zone)) return [{ card: id, is: WRONG_TYPE, says: 'its zone is not an object' }];

  const found = keysOf(id, zone, ZONE_KEYS);
  // The filtering words are a choice's, and a choice is read by `choiceOf` — but
  // it reads `from` and `sight` too, which a zone must not carry. So the three
  // words a zone shares are read here, on their own.
  if (zone.what === undefined) found.push({ card: id, is: MISSING_KEY, says: 'its zone says no `what`' });
  else if (!WHATS.some((known) => known === zone.what)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such thing for a zone to aim at: ${String(zone.what)}` });
  }
  if (zone.whose !== undefined && !WHOSES.some((known) => known === zone.whose)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such camp for a zone to aim at: ${String(zone.whose)}` });
  }
  if (zone.role !== undefined && !ROLES.some((known) => known === zone.role)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such role for a zone: ${String(zone.role)}` });
  }
  if (Array.isArray(zone.must)) {
    for (const one of zone.must) {
      if (!MUSTS.some((known) => known === one)) {
        found.push({ card: id, is: UNKNOWN_WORD, says: `no such condition for a zone: ${String(one)}` });
      }
    }
  } else if (zone.must !== undefined) {
    found.push({ card: id, is: WRONG_TYPE, says: "a zone's `must` is a list" });
  }
  found.push(...namedGroundOf(id, zone, 'its zone'));

  // A zone spreads from a square, so it needs a shape and a distance. And
  // **only the shapes that read no facing**: a card never prints a direction
  // (3.6), so a ray or a cone would have none to spread along. `nothing`
  // reaches nothing, and a zone of one square is written by having no zone.
  if (zone.shape === undefined) found.push({ card: id, is: MISSING_KEY, says: 'its zone says no shape' });
  else if (!SHAPES.some((known) => known === zone.shape)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such shape for a zone: ${String(zone.shape)}` });
  } else if (zone.shape === NOTHING) {
    found.push({ card: id, is: REACHES_NOTHING, says: 'its zone reaches nothing: a single square is written with no zone' });
  } else if (needsFacing(zone.shape as Shape)) {
    found.push({ card: id, is: WRONG_TYPE, says: `a zone cannot be a ${String(zone.shape)}: it would need a direction, and a card prints none` });
  }
  if (!Number.isInteger(zone.range) || (zone.range as number) < ONE_SQUARE_OUT) {
    found.push({ card: id, is: RANGE_TOO_FAR, says: `its zone spreads ${String(zone.range)} squares: expected a whole number, one or more` });
  } else if (rules.maxRange !== undefined && (zone.range as number) > rules.maxRange) {
    // **The same cap as a printed range** (settled 2026-10-12): a zone's reach
    // is the same kind of number, and a cap that bounded a shooter's range while
    // letting a zone spread twenty squares would not mean anything. Measured
    // before it was written: with `maxRange: 4`, a zone of 20 went through.
    found.push({
      card: id,
      is: RANGE_TOO_FAR,
      says: `its zone spreads ${String(zone.range)} squares, more than the ${rules.maxRange} the rules allow`,
    });
  }

  return found;
}

/** The least a zone may spread: one square out, which is the square and its neighbours. */
const ONE_SQUARE_OUT = 1;

/** The least a card may give: one token. */
const ONE_TOKEN = 1;
/** Two tokens: the least a card may print as its damage, since one is the rule (4.6). */
const TWO_TOKENS = 2;

/**
 * **A terrain is named, and the square is not even asked to carry one** (3.16).
 *
 * The name only ever narrows: a square with no terrain, or with one written
 * without a name of its own, never matches. So a card that names `wood`
 * without `hasGround` beside it would light up nothing and spend its crystal
 * in silence — the same hazard `hasGround` was made for, hence the same name.
 *
 * `whose` is the word for *« a choice, or the zone of an effect »*, because
 * both are read the same way and the sentence has to say which one is wrong.
 */
function namedGroundOf(id: CardId, what: Record<string, unknown>, whose: string): CardProblem[] {
  if (what.name === undefined) return [];
  if (!isTerrainName(what.name)) {
    return [{ card: id, is: WRONG_TYPE, says: `${whose} names a terrain, and it is not a word` }];
  }

  const must = Array.isArray(what.must) ? what.must : [];
  if (must.includes(HAS_GROUND)) return [];
  return [
    {
      card: id,
      is: MAY_CARRY_NOTHING,
      says: `${whose} names the terrain ${what.name}, and does not ask for a square carrying any`,
    },
  ];
}

/** One choice the player makes: what it aims at, and the conditions it sets. */
function choiceOf(id: CardId, choice: unknown, at: number, kind: SpellKind, rules: CardRules): CardProblem[] {
  if (!isObject(choice)) return [{ card: id, is: WRONG_TYPE, says: 'a choice is not an object' }];

  const found = keysOf(id, choice, TARGET_KEYS);

  if (choice.what === undefined) found.push({ card: id, is: MISSING_KEY, says: 'a choice says no `what`' });
  else if (!WHATS.some((known) => known === choice.what)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such thing to aim at: ${String(choice.what)}` });
  }
  if (choice.whose !== undefined && !WHOSES.some((known) => known === choice.whose)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such camp to aim at: ${String(choice.whose)}` });
  }
  if (choice.role !== undefined && !ROLES.some((known) => known === choice.role)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such role: ${String(choice.role)}` });
  }
  const named = [FROM_HERO, FROM_SELF, FROM_EVENT].some((known) => known === choice.from);
  if (choice.from !== undefined && !named && !Number.isInteger(choice.from)) {
    found.push({ card: id, is: WRONG_TYPE, says: 'a `from` is `hero`, `self`, `event`, or the number of a choice' });
  } else if (choice.from === FROM_SELF && kind === SPELL_KIND) {
    // `self` is the piece the power or the trigger belongs to, and a card played
    // from the hand has none: `target.ts` would break the match rather than
    // answer. Only those two may count from themselves (review 3.7, B1).
    found.push({ card: id, is: WRONG_TYPE, says: 'only a power or a trigger counts from `self`: a spell has no piece to count from' });
  } else if (choice.from === FROM_EVENT && kind !== TRIGGER_KIND) {
    // There is no event unless something went off (3.10), and again the engine
    // would break the match rather than answer.
    found.push({ card: id, is: WRONG_TYPE, says: 'only a trigger counts from `event`: nothing else has an event to count from' });
  } else if (typeof choice.from === 'number' && choice.from >= at) {
    // A choice counts from one already made, never from itself nor from a later
    // one — the engine throws over that, and the card is what is wrong.
    found.push({ card: id, is: NO_SUCH_CHOICE, says: `it counts from choice ${choice.from}, which comes later` });
  }
  if (choice.range !== undefined && !Number.isInteger(choice.range)) {
    found.push({ card: id, is: WRONG_TYPE, says: 'a range is a whole number' });
  }
  if (choice.sight !== undefined && typeof choice.sight !== 'boolean') {
    found.push({ card: id, is: WRONG_TYPE, says: 'a `sight` is yes or no' });
  }
  if (choice.must !== undefined) {
    if (!Array.isArray(choice.must)) found.push({ card: id, is: WRONG_TYPE, says: 'a `must` is a list' });
    else {
      for (const one of choice.must) {
        if (!MUSTS.some((known) => known === one)) {
          found.push({ card: id, is: UNKNOWN_WORD, says: `no such condition: ${String(one)}` });
        }
      }
    }
  }
  found.push(...namedGroundOf(id, choice, 'a choice'));
  found.push(...coloredOf(id, choice, rules));
  found.push(...naturedOf(id, choice));

  return found;
}

/**
 * **A choice that asks for a colour** (4.7) — three things can be wrong.
 *
 * ⚠️ **On a UNIT, and nowhere else.** A square has no colour, so the key on a
 * square choice would read a colour off nothing and light up nothing — in
 * silence. The same hazard as a terrain's name without `hasGround`.
 *
 * And the colour itself is either one the rules list, or one of the two
 * reserved words. ⚠️ **`generic` is refused**, and that is the whole point:
 * grey is the absence of a colour, so a piece never carries it, and a choice
 * that asked for it would match nobody.
 */
function coloredOf(id: CardId, choice: Record<string, unknown>, rules: CardRules): CardProblem[] {
  if (choice.color === undefined) return [];
  if (typeof choice.color !== 'string') {
    return [{ card: id, is: WRONG_TYPE, says: 'a choice asks for a colour, and it is not a word' }];
  }

  const found: CardProblem[] = [];
  const reserved = COLOR_WORDS.some((known) => known === choice.color);
  if (!reserved && !rules.colors.includes(choice.color)) {
    // ⚠️ **`unknownWord` and not `unknownCostColor`** — that one names a
    // **price** the rules do not list, and a colour a choice asks for is no
    // price *(review of 2026-12-10, minor 9)*. It is the same answer this
    // function already gives for every other unknown word of a choice: no such
    // camp, no such role, no such condition. **And it widens no closed list**:
    // a problem name added to `PROBLEM_KINDS` would have to be written in
    // `Docs/moteur/reference.md` §8, in the page's index and in the glossary,
    // for a case the generic word already says.
    found.push({
      card: id,
      is: UNKNOWN_WORD,
      says: `a choice asks for the colour ${choice.color}, which the rules do not list`,
    });
  }
  if (choice.what !== UNIT) {
    found.push({
      card: id,
      is: WRONG_KIND_OF_CHOICE,
      says: `a choice asks for the colour ${choice.color} and does not aim at a unit: a square has no colour`,
    });
  }
  return found;
}

/**
 * **What a choice asks a piece to be** (4.10) — `melee`, `shooter` or `caster`,
 * and nothing else: the list is closed, so a misspelling is a refusal and not a
 * choice that matches nobody.
 *
 * ⚠️ **And only on a choice that takes a unit**, for the same reason as the
 * colour just above: a square is of no category, so the key would read a
 * category off nothing and the card would touch nothing, in silence.
 */
function naturedOf(id: CardId, choice: Record<string, unknown>): CardProblem[] {
  if (choice.kind === undefined) return [];
  if (typeof choice.kind !== 'string') {
    return [{ card: id, is: WRONG_TYPE, says: 'a choice asks what a piece is, and it is not a word' }];
  }

  const found: CardProblem[] = [];
  if (!PIECE_KINDS.some((known) => known === choice.kind)) {
    found.push({
      card: id,
      is: UNKNOWN_WORD,
      says: `a choice asks for a piece of kind ${choice.kind}, and there are only ${PIECE_KINDS.join(', ')}`,
    });
  }
  if (choice.what !== UNIT) {
    found.push({
      card: id,
      is: WRONG_KIND_OF_CHOICE,
      says: `a choice asks for a piece of kind ${choice.kind} and does not aim at a unit: a square is of no kind`,
    });
  }
  return found;
}

/**
 * One effect, and what it needs of the choices.
 *
 * **Every case returns, and nothing follows the switch** — which is what makes
 * the switch exhaustive: TypeScript then refuses the file the day a story adds a
 * tenth effect, because the end of the function would be reachable and it
 * returns no value there. *(A switch whose cases merely `break` proves nothing:
 * measured on 2026-09-28, adding a tenth word passed the typecheck in silence.)*
 *
 * Whoever adds an effect therefore comes here and says what a card may not do
 * with it. A validator that ignores an unknown word in silence is worse than no
 * validator at all, and that is the exact fault of SabberStone's own switch
 * (study of 2026-09-28).
 */
function effectOf(
  id: CardId,
  effect: unknown,
  choices: readonly unknown[],
  card: Partial<Card>,
  rules: CardRules,
  kind: SpellKind,
): CardProblem[] {
  if (!isObject(effect)) return [{ card: id, is: WRONG_TYPE, says: 'an effect is not an object' }];
  if (effect.does === undefined) return [{ card: id, is: MISSING_KEY, says: 'an effect says no `does`' }];
  if (!DOES.some((known) => known === effect.does)) {
    return [{ card: id, is: UNKNOWN_WORD, says: `no such effect: ${String(effect.does)}` }];
  }

  const does = effect.does as (typeof DOES)[number];
  const found: CardProblem[] = [];
  // **What a zone says, judged once for every effect that may carry one** — and
  // the key maps above are what refuses a zone on an effect that may not (3.11).
  if (effect.zone !== undefined) found.push(...zoneOf(id, effect.zone, rules));
  /**
   * **When an effect carries a zone, it is the ZONE that says what is touched**
   * — the choice is only the centre, and may be anything (3.11).
   *
   * The Druid's Bark is clicked on a **square** and armours the **units** of the
   * zone; his Grove is clicked on a **minion** and lays ground on the empty
   * **squares** around it. Reading the choice in either case would refuse two
   * perfectly good cards — which is what it did, and a test caught it.
   */
  const zone = isObject(effect.zone) ? effect.zone : undefined;
  /**
   * A square this effect puts something on has to be **asked for empty**.
   *
   * Otherwise the board itself refuses, in the middle of a turn: a unit summoned
   * where a unit stands, a hero teleported onto somebody, ground that bars a camp
   * laid over one of its units. Three errors that went through `play()` on cards
   * the validator accepted (review 3.5, second pass).
   */
  const mustBeEmpty = (at: unknown, key: string): void => {
    // With a zone, it is the zone that has to ask for it: the choice is only the
    // centre, and the effect never touches it on its own (3.11).
    const choice = zone ?? choices[at as number];
    if (!isObject(choice)) return; // already said: there is no such choice
    const must = Array.isArray(choice.must) ? choice.must : [];
    if (!must.includes(EMPTY)) {
      found.push({ card: id, is: MAY_BE_TAKEN, says: `its \`${key}\` needs a choice that asks for an empty square` });
    }
  };

  /**
   * Razing a bare square would cost a crystal and do nothing, in silence. So
   * the card has to ask for a square that **carries terrain** (3.9), and then
   * the screen lights up only what there is to raze.
   */
  const mustCarryGround = (at: unknown, key: string): void => {
    // With a zone, it is the zone that has to ask for it: the choice is only the
    // centre, and the effect never touches it on its own (3.11).
    const choice = zone ?? choices[at as number];
    if (!isObject(choice)) return;
    const must = Array.isArray(choice.must) ? choice.must : [];
    if (!must.includes(HAS_GROUND)) {
      found.push({
        card: id,
        is: MAY_CARRY_NOTHING,
        says: `its \`${key}\` needs a choice that asks for a square carrying terrain`,
      });
    }
  };

  /**
   * A card that lays a case object must ask for a square that **shelters
   * nobody** (3.9, settled 2026-10-09). An object in a fortress would kill
   * whoever walked into the shelter, which is the one thing a shelter is for.
   */
  const mustShelterNobody = (at: unknown, key: string): void => {
    // **No zone here, and that is not an omission**: `lay` is the only effect
    // that asks for this, and `lay` carries no zone (3.11) — a second object on
    // a square would replace the first in silence, so laying nine at once is not
    // a card anybody wants. Reading a zone here would be dead code.
    const choice = choices[at as number];
    if (!isObject(choice)) return;
    const must = Array.isArray(choice.must) ? choice.must : [];
    if (!must.includes(PROTECTS_NOBODY)) {
      found.push({
        card: id,
        is: MAY_SHELTER,
        says: `its \`${key}\` needs a choice that asks for a square sheltering nobody`,
      });
    }
  };

  /** A choice named by its number has to be there, and to aim at the right thing. */
  const aims = (at: unknown, what: typeof SQUARE | typeof UNIT, key: string): void => {
    // ⚠️ **These two are read whatever happens, zone or no zone.** An effect
    // names a choice by its number, and the engine then reads that number — so a
    // number that is not one, or that names no choice, **breaks the match**:
    // `armor` with `to: 7` and one choice threw `not a square: undefined` while
    // the validator said the card was fine (review 3.11, first blocker). The
    // zone says *what is touched*; it never says *which choice*.
    if (!Number.isInteger(at)) {
      found.push({ card: id, is: WRONG_TYPE, says: `its \`${key}\` is the number of a choice` });
      return;
    }
    const choice = choices[at as number];
    if (choice === undefined) {
      found.push({ card: id, is: NO_SUCH_CHOICE, says: `it names choice ${String(at)}, and there is none` });
      return;
    }
    // Only now does the zone answer, and only about **what** is touched —
    // `zoneOf` has already said whether its own `what` is a word at all, so an
    // unknown one is not named twice.
    if (zone !== undefined) {
      if (WHATS.some((known) => known === zone.what) && zone.what !== what) {
        found.push({
          card: id,
          is: WRONG_KIND_OF_CHOICE,
          says: `its zone touches ${String(zone.what)}s, and its \`${key}\` needs ${what === UNIT ? 'units' : 'squares'}`,
        });
      }
      return;
    }
    // A choice whose `what` is not a word at all has already been reported as
    // such: saying in a second breath that it aims at the wrong thing would
    // name a kind nobody asked for.
    if (!isObject(choice) || !WHATS.some((known) => known === choice.what)) return;
    if (choice.what !== what) {
      found.push({ card: id, is: WRONG_KIND_OF_CHOICE, says: `its \`${key}\` needs a choice that aims at a ${what}` });
    }
  };

  switch (does) {
    case SUMMON: {
      aims(effect.where, SQUARE, 'where');
      mustBeEmpty(effect.where, 'where');
      found.push(...keysOf(id, effect, SUMMON_KEYS));
      found.push(...namesACard(id, effect.card));
      // **The three ways of saying what lands exclude each other** (4.7):
      // `card` names one, `like` designates a piece, and neither means *the
      // unit this card prints*. Both at once is a card that cannot be read.
      if (effect.card !== undefined && effect.like !== undefined) {
        found.push({
          card: id,
          is: WRONG_TYPE,
          says: 'it summons a named card and a copy of a piece: one or the other',
        });
      }
      // **A copy is copied from a PIECE**, so the choice it names has to aim at
      // one. Pointed at a square, the engine would find nothing there and
      // break the match — and `aims` is the function that already refuses a
      // number that names no choice at all.
      if (effect.like !== undefined) aims(effect.like, UNIT, 'like');
      // **Either the card prints a unit, or it names the card whose unit it
      // puts down** (4.6), **or it copies a piece** (4.7). The named card is
      // checked against the list where every cross-card check lives, at the
      // top — `summonsNamed`.
      if (card.unit === undefined && effect.card === undefined && effect.like === undefined) {
        found.push({ card: id, is: NOTHING_TO_SUMMON, says: 'it summons, and prints no unit' });
      }
      // A shooter summoned is no longer a problem: the player says which way it
      // looks, with the action, as he already does at setup. The problem name
      // `needsAFacing` went with the engine's throw it used to run ahead of (3.6).
      return found;
    }
    case LAY:
      aims(effect.where, SQUARE, 'where');
      mustShelterNobody(effect.where, 'where');
      found.push(...keysOf(id, effect, LAY_KEYS));
      if (!ITEM_KINDS.some((known) => known === effect.item)) {
        found.push({ card: id, is: UNKNOWN_WORD, says: `no such case object: ${String(effect.item)}` });
      }
      // **Yes or no, and nothing else** (3.14). The engine compares it to
      // `true`, so `hidden: "oui"` lays a **visible** object: the card would
      // say hidden and the game would show it, in silence.
      if (effect.hidden !== undefined && typeof effect.hidden !== 'boolean') {
        found.push({ card: id, is: WRONG_TYPE, says: 'its hidden is not yes or no' });
      }
      return found;
    case GROUND:
      aims(effect.where, SQUARE, 'where');
      found.push(...keysOf(id, effect, GROUNDING_KEYS));
      // The ground itself is a fourth depth, and the story 3.8 will live in it.
      if (!isObject(effect.ground)) found.push({ card: id, is: MISSING_KEY, says: 'it grounds, and says no ground' });
      else {
        found.push(...keysOf(id, effect.ground, GROUND_KEYS), ...groundOf(id, effect.ground));
        // Ground that bars a camp cannot be laid over one of its units: the board
        // refuses it, so the choice has to ask for an empty square.
        if (effect.ground.blocksMovement !== undefined && effect.ground.blocksMovement !== BLOCKS_NOBODY) {
          mustBeEmpty(effect.where, 'where');
        }
      }
      return found;
    case RAZE:
      aims(effect.where, SQUARE, 'where');
      mustCarryGround(effect.where, 'where');
      found.push(...keysOf(id, effect, RAZE_KEYS));
      return found;
    case RAISE: {
      // It takes the terrain **and** puts a creature down, so it owes both
      // conditions at once (3.16): a square that carries terrain, and a free
      // one. Without the second, a card would lift a wood from under a piece
      // and find nowhere to put the tree.
      aims(effect.where, SQUARE, 'where');
      mustCarryGround(effect.where, 'where');
      mustBeEmpty(effect.where, 'where');
      found.push(...keysOf(id, effect, RAISE_KEYS));
      found.push(...namesACard(id, effect.card));
      if (card.unit === undefined && effect.card === undefined) {
        found.push({ card: id, is: NOTHING_TO_SUMMON, says: 'it raises a terrain, and prints no unit' });
      }
      return found;
    }
    case ARMOR:
      aims(effect.to, UNIT, 'to');
      found.push(...keysOf(id, effect, ARMOR_KEYS));
      // A token of nothing is not a price to tune, it is a card that does
      // nothing — and a negative one would take armour away, which is a blow's
      // business (PRD 6.2).
      if (!Number.isInteger(effect.count) || (effect.count as number) < ONE_TOKEN) {
        found.push({ card: id, is: GIVES_NOTHING, says: `it gives ${String(effect.count)} tokens of armour` });
      }
      return found;
    case KILL:
      aims(effect.what, UNIT, 'what');
      found.push(...keysOf(id, effect, KILL_KEYS));
      return found;
    case TELEPORT:
      aims(effect.to, SQUARE, 'to');
      mustBeEmpty(effect.to, 'to');
      found.push(...keysOf(id, effect, TELEPORT_KEYS));
      if (effect.who !== OWN_HERO) {
        found.push({ card: id, is: UNKNOWN_WORD, says: `only \`${OWN_HERO}\` teleports, not ${String(effect.who)}` });
      }
      return found;
    case PUSH:
      aims(effect.who, UNIT, 'who');
      found.push(...keysOf(id, effect, PUSH_KEYS));
      return found;
    case SWAP_PLACES:
      aims(effect.a, UNIT, 'a');
      aims(effect.b, UNIT, 'b');
      found.push(...keysOf(id, effect, SWAP_KEYS));
      return found;
    case GIVE_ACTIVATION:
      aims(effect.to, UNIT, 'to');
      found.push(...keysOf(id, effect, GIVE_KEYS));
      if (!Number.isInteger(effect.count) || (effect.count as number) < ONE_ACTIVATION) {
        found.push({ card: id, is: GIVES_NOTHING, says: `it offers ${String(effect.count)} activations` });
      }
      return found;
    case FACE:
      aims(effect.who, UNIT, 'who');
      found.push(...keysOf(id, effect, FACE_KEYS));
      // The direction comes with the action, not with the card (3.8). So only a
      // **spell** may turn a shooter: a power is set off by `usePower`, which
      // carries no direction, and the effect would have none to use.
      if (kind !== SPELL_KIND) {
        found.push({ card: id, is: WRONG_TYPE, says: `only a spell turns a shooter: a ${kind} carries no direction` });
      }
      return found;
    case DISCARD:
      // It asks for nothing and names nothing: there is one card to throw, the
      // one that just arrived. Only its keys are worth a look.
      found.push(...keysOf(id, effect, DISCARD_KEYS));
      // And only a **power** may throw one: the engine asks the piece at the
      // draw, and a card played from the hand is never that question. Such a
      // spell could never do anything at all — refused during the wait, and
      // answered `nothingToDiscard` outside it (review 3.7, N8).
      if (kind !== POWER_KIND) {
        found.push({ card: id, is: WRONG_TYPE, says: `only a power throws a card away: a ${kind} is never asked` });
      }
      return found;
    case HOLD: {
      found.push(...keysOf(id, effect, HOLD_KEYS));
      if (!Number.isInteger(effect.turns) || (effect.turns as number) < ONE_HAND_OVER) {
        found.push({ card: id, is: HOLDS_NO_TURN, says: `it holds for ${String(effect.turns)} hand-overs` });
      }
      const change = isObject(effect.change) ? effect.change.does : undefined;
      // A change is the fifth depth: its own keys, and the value `range` needs —
      // without which the board came out with a range of NaN, in silence.
      if (isObject(effect.change)) {
        found.push(...keysOf(id, effect.change, change === RANGE ? RANGE_CHANGE_KEYS : JUST_DOES));
        if (change === RANGE && !Number.isInteger(effect.change.by)) {
          found.push({ card: id, is: WRONG_TYPE, says: `it gives ${String(effect.change.by)} of range` });
        }
      }
      if (!CHANGES.some((known) => known === change)) {
        // What kind of choice it needs depends on the change, so an unknown one
        // is said once and nothing more is guessed from it.
        found.push({ card: id, is: UNKNOWN_WORD, says: `no such change: ${String(change)}` });
        return found;
      }
      // Most changes touch a **unit** — its range, its control, its ability to
      // act. Two touch a **square**: the one that takes ground away, and the one
      // that frees a square from the **other** camp's control (3.7).
      aims(effect.on, change === UNGROUND || change === FREED ? SQUARE : UNIT, 'on');
      return found;
    }
    case WATCH: {
      found.push(...keysOf(id, effect, WATCH_KEYS));

      const hangs = effect.on !== undefined;
      const remembered = effect.where !== undefined;
      const dated = effect.turns !== undefined;

      // **A reaction acts from one place.** `on` is the piece it hangs from,
      // `where` the square it is remembered at, and a card that prints both
      // would say two.
      if (hangs && remembered) {
        found.push({
          card: id,
          is: WRONG_TYPE,
          says: 'a watch hangs from a piece **or** is remembered at a square, never both',
        });
      }
      // **Hung from a piece, it lives as long as the piece**, and a date on
      // top of that would be a second life for one reaction.
      if (hangs && dated) {
        found.push({ card: id, is: WRONG_TYPE, says: 'a watch hangs from a piece **or** lasts a number of turns, never both' });
      }
      // **Something always lets it go**: the piece it hangs from leaving the
      // board, or its date. A card that prints neither lays a reaction nothing
      // can ever end — and that is not a theory. *Cycle* was written that way
      // for one day, and the review of 3.15 played it: it fed itself a creature
      // a turn for twelve turns, for three crystals paid once, and the only
      // answer in front of it was to stop killing what it grew. The card now
      // prints its `turns`; the validator is what keeps the next one from
      // forgetting to. See `STORY-3.15-les-trois-cartes-du-druide.md`.
      if (!hangs && !dated) {
        found.push({
          card: id,
          is: MISSING_KEY,
          says: remembered
            ? 'a watch remembered at a square says no `turns`: nothing would ever let it go'
            : 'a watch hangs from a piece **or** lasts a number of turns: this one says neither',
        });
      }
      if (dated && (!Number.isInteger(effect.turns) || (effect.turns as number) < ONE_HAND_OVER)) {
        found.push({ card: id, is: HOLDS_NO_TURN, says: `it watches for ${String(effect.turns)} hand-overs` });
      }
      // The piece it hangs from is a **unit**: a reaction has nothing to hang
      // from on an empty square. What it is remembered at is a **square** —
      // the piece that stood there is dead, which is the whole point.
      if (hangs) aims(effect.on, UNIT, 'on');
      if (remembered) aims(effect.where, SQUARE, 'where');
      // And what it listens for is read exactly as a piece's own trigger is.
      found.push(...triggersOf(id, [effect.trigger], card, rules));
      return found;
    }
  }
}

/**
 * The values of the ground a card lays — the cousin of the `NaN` of range, and
 * the one that was still open: keys were read, values were not, so a terrain of
 * text sailed through and a word nobody knows was swallowed in silence (review
 * 3.5, second pass). The story 3.8 lives in this shape.
 */
function groundOf(id: CardId, ground: Readonly<Record<string, unknown>>): CardProblem[] {
  const found: CardProblem[] = [];

  if (ground.blocksMovement !== undefined && !MOVEMENT_BLOCKS.some((known) => known === ground.blocksMovement)) {
    found.push({ card: id, is: UNKNOWN_WORD, says: `no such way of barring: ${String(ground.blocksMovement)}` });
  }
  if (ground.blocksSight !== undefined && typeof ground.blocksSight !== 'boolean') {
    found.push({ card: id, is: WRONG_TYPE, says: 'its blocksSight is not yes or no' });
  }
  for (const key of ['moveCost', 'rangeBonus'] as const) {
    if (ground[key] !== undefined && !Number.isInteger(ground[key])) {
      found.push({ card: id, is: WRONG_TYPE, says: `its ${key} is not a whole number` });
    }
  }
  // **The name of the terrain it lays** (3.16). No `hasGround` to ask for here:
  // the card is putting the terrain down, so of course the square carries none
  // yet — the hazard `namedGroundOf` guards against does not exist on this side.
  // **The very same shape the notation reads** (3.16, `board/isTerrainName`),
  // and not merely « a non-empty string »: a card printing `"dark wood"` passed
  // `check-cards` and then produced `d4:name-dark wood+blocks-sight`, which
  // `parsePosition` refuses — the card was valid and the position it made was
  // not (review 3.16, second major).
  if (ground.name !== undefined && !isTerrainName(ground.name)) {
    found.push({ card: id, is: WRONG_TYPE, says: 'the terrain it lays is given a name that is not a word' });
  }

  return found;
}

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
