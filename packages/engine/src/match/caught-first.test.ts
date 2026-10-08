/**
 * The validator and the engine, confronted.
 *
 * A card the engine cannot resolve makes it **throw**, and a thrown error goes
 * through `play()` and kills the match. So `problemsWith` has to catch every one
 * of them **before the card is ever played**. `problems.test.ts` proves the
 * validator names each one; this file proves the other half, which nothing
 * proved before (review 3.5, second pass, recommendation 3):
 *
 *   - **the error is really there** — each card is played for real, and the
 *     engine has to throw the sentence quoted. Two throws of the first version
 *     became refusals while the list went on quoting them; that cannot happen
 *     again in silence;
 *   - **no throw of `spell.ts` is left out** — its source is read, and every
 *     sentence it can throw has to be either in the list below or in
 *     `NOT_CAUGHT`, with its reason. A throw added by story 3.6 turns this file
 *     red until someone decides which of the two it is.
 *
 * **Three files are read** — `spell.ts`, `target.ts` and `items.ts`, the ones
 * that resolve what a card asks for: every sentence they throw is reachable by
 * a card. The throws of `setup.ts` and `board.ts` are named here one by one
 * instead, because those files throw for many reasons that have nothing to do
 * with a card.
 *
 * **Eleven sentences in all**: nine caught in advance by the validator, two
 * declared below. The count said nine until 2026-10-04, when the review of
 * story 3.8.1 measured it.
 */
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { BLOCKS_EVERYBODY, LOWER, parsePosition, squareFromName } from '../board';
import { type Card, type CardRules, GENERIC, type ProblemKind, problemsWith } from '../cards';
import { type Action } from './action';
import { type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { type Deployment, setup } from './setup';
import { newMatch } from './turn';

/** Not the game's numbers, on purpose — see the note at the top of play.test.ts. */
const RULES: Rules = {
  colors: ['red', 'blue'],
  crystalCap: 4,
  activationsPerTurn: 3,
  drawPerTurn: 1,
  maxRange: 5,
  homeZoneDepth: 2,
  genericCrystals: 7,
  handSize: 2,
  heroSpeed: 1,
};

/** The same numbers, written again rather than read off `RULES`: a card and a match are judged by two separate objects, and the validator must never be handed the engine's own. */
const CARD_RULES: CardRules = { colors: ['red', 'blue'], crystalCap: 4, maxRange: 5 };

/** A lower hero on d4 with a guard on c4; the orc on f4 is what three cards fall on. */
const BOARD = 'd4:king@lower/move-1/hero c4:guard@lower/cross:1/move-1 f4:orc@upper d8:queen@upper/move-1/hero';

const s = squareFromName;

/** A match where the lower camp holds this one card, and two reds to pay with. */
const holding = (one: Card) => {
  const start: Record<'lower' | 'upper', SideStart> = {
    lower: { deck: ['l1'], hand: [one.id], crystals: { available: ['red'], spent: [] } },
    upper: { deck: ['u1'] },
  };
  const made = newMatch(parsePosition(BOARD), RULES, start, LOWER, [one]);
  return play(made.match, { type: 'consecrate', by: LOWER, color: 'red' } as Action).match;
};

/** Playing that card, clicking these squares, paying one red. */
const playing =
  (...squares: string[]) =>
  (one: Card) =>
  (): unknown =>
    play(holding(one), { type: 'playCard', by: LOWER, card: one.id, choices: squares.map(s), pay: ['red'] } as Action);

/** Buying that card at setup — the only error of the list a card reaches before turn one. */
const buying =
  (one: Card) =>
  (): unknown => {
    const lower: Deployment = {
      hero: { id: 'king', square: s('d1') },
      bought: [one.id],
      placed: [],
      deck: [],
      putBack: [],
    };
    const upper: Deployment = { hero: { id: 'queen', square: s('d8') }, bought: [], placed: [], deck: [], putBack: [] };
    return setup(RULES, [one], { lower, upper });
  };

/**
 * What a card can make the engine throw. `says` is the fixed half of the
 * sentence — the half no value is inserted into — so it is both what `toThrow`
 * looks for and what the reading of `spell.ts` below matches against.
 */
type Reachable = {
  /** The file, and the sentence in plain words. */
  readonly where: string;
  /** The card that reaches it, written as JSON would carry it. */
  readonly card: Card;
  /** What the validator has to answer, by name. */
  readonly is: ProblemKind;
  /** The fixed half of what the engine throws. */
  readonly says: string;
  /** What reaches it for real, out of that same card — never a second copy of it. */
  readonly reach: (card: Card) => () => unknown;
};

/** A choice that does not ask for an empty square: the three cards below fall on the orc. */
const ANY_SQUARE = { what: 'square' } as const;

const REACHABLE: readonly Reachable[] = [
  {
    where: 'spell.ts — a card that neither prints a unit nor does anything',
    card: { id: 'idle', cost: { [GENERIC]: 1 } },
    is: 'doesNothing',
    says: 'neither prints a unit nor does anything',
    reach: playing(),
  },
  {
    where: 'spell.ts — a summon by a card that prints no unit',
    card: {
      id: 'ghost-summon',
      cost: { [GENERIC]: 1 },
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
    },
    is: 'nothingToSummon',
    says: 'summons, but prints no unit',
    reach: playing('c2'),
  },
  {
    where: 'spell.ts — a change held for no turn at all',
    card: {
      id: 'flicker',
      cost: { [GENERIC]: 1 },
      spell: {
        choices: [{ what: 'unit' }],
        effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 0 }],
      },
    },
    is: 'holdsNoTurn',
    says: 'hand-overs',
    reach: playing('f4'),
  },
  {
    where: 'board.ts — a summon on a choice that does not ask for an empty square',
    card: {
      id: 'crowd',
      cost: { [GENERIC]: 1 },
      unit: { coverage: { shape: 'cross', range: 1 } },
      spell: { choices: [ANY_SQUARE], effects: [{ does: 'summon', where: 0 }] },
    },
    is: 'mayBeTaken',
    says: 'two units never share a square',
    reach: playing('f4'),
  },
  {
    where: 'board.ts — a teleport on a choice that does not ask for an empty square',
    card: {
      id: 'shove',
      cost: { [GENERIC]: 1 },
      spell: { choices: [ANY_SQUARE], effects: [{ does: 'teleport', who: 'hero', to: 0 }] },
    },
    is: 'mayBeTaken',
    says: 'two units never share a square',
    reach: playing('f4'),
  },
  {
    where: 'board.ts — a barring ground on a choice that does not ask for an empty square',
    card: {
      id: 'bad-wall',
      cost: { [GENERIC]: 1 },
      spell: {
        choices: [ANY_SQUARE],
        effects: [{ does: 'ground', where: 0, ground: { blocksMovement: BLOCKS_EVERYBODY } }],
      },
    },
    is: 'mayBeTaken',
    says: 'cannot be laid over it',
    reach: playing('f4'),
  },
  {
    where: 'target.ts — a choice that counts from a choice not yet made',
    card: {
      id: 'backwards',
      cost: { [GENERIC]: 1 },
      spell: { choices: [{ what: 'unit', from: 1, range: 1 }], effects: [{ does: 'kill', what: 0 }] },
    },
    is: 'noSuchChoice',
    says: 'a choice counts from',
    reach: playing('f4'),
  },
  {
    where: 'target.ts — a spell whose choice counts from a piece, where there is none',
    card: {
      id: 'from-nowhere',
      cost: { [GENERIC]: 1 },
      spell: { choices: [{ what: 'unit', from: 'self', range: 1 }], effects: [{ does: 'kill', what: 0 }] },
    },
    is: 'wrongType',
    says: 'a choice counts from the piece',
    reach: playing('f4'),
  },
  {
    where: 'setup.ts — a card bought whose range is past what the rules allow',
    card: { id: 'tower', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'cross', range: 9 } } },
    is: 'rangeTooFar',
    says: 'exceeds the',
    reach: buying,
  },
];

describe.each(REACHABLE)('$where', ({ card, is, says, reach }) => {
  it('the engine really throws it — played, not assumed', () => {
    // If a throw is turned into a refusal, or moved, this is what says so.
    expect(reach(card)).toThrow(says);
  });

  it('and the validator names it first, so the match never sees it', () => {
    expect(problemsWith([card], CARD_RULES).map((problem) => problem.is)).toContain(is);
  });
});

/**
 * The one throw of `spell.ts` no card can be judged on beforehand. A perfectly
 * well-formed card reaches it by killing a unit and then naming the same choice
 * again: to see that coming, the validator would have to follow the effects in
 * order, carrying what each one changed. Nothing does, and it is written here
 * rather than left to be found.
 */
const NOT_CAUGHT: readonly string[] = [
  'nothing stands on',
  // A board with no hero is not a card written wrong: `newMatch` refuses such a
  // board long before a card is played, and no card can take a hero off — only
  // another hero kills one, and the match ends there (PRD 4.3).
  'has no hero: mark one unit with',
];

/**
 * The files that resolve what a card asks for, and therefore those whose every
 * sentence a card can reach: `spell.ts` applies the effects, `target.ts`
 * works out what may be clicked.
 *
 * `target.ts` was added at 3.7 and it is the point of this reading: the story
 * put a ninth sentence there — `a choice counts from the piece` — and this file
 * stayed green, because it read one file and one kind of error (review 3.7, N1).
 */
const RESOLVING = [
  'packages/engine/src/match/spell.ts',
  'packages/engine/src/cards/target.ts',
  // Added by 3.8: it holds no error today, and this is what keeps it that way.
  // A card springing a case object must never break a match.
  'packages/engine/src/match/items.ts',
];

/**
 * The fixed halves of every error thrown by those files: the template cut
 * wherever a value is inserted, longest piece kept — the same reading as
 * `scripts/documented-errors.test.ts`, written for the same reason.
 *
 * **Both kinds of error**, `Error` and `RangeError`: what breaks a match is what
 * is thrown, not what it is called.
 */
const sentencesOfSpell = (): string[] => {
  const source = RESOLVING.map((file) => readFileSync(file, 'utf8')).join('\n');
  const longest: string[] = [];
  for (const thrown of source.matchAll(/throw new (?:Range)?Error\(\s*([\s\S]*?)\);/g)) {
    const pieces = (thrown[1] ?? '')
      .replace(/\$\{[^}]*\}/g, '\u0000')
      .split('\u0000')
      .map((piece) => piece.replace(/^[\s`',+]+|[\s`',+]+$/g, ''))
      .filter((piece) => piece.length > 0);
    const widest = [...pieces].sort((a, b) => b.length - a.length)[0];
    if (widest !== undefined) longest.push(widest);
  }
  return longest;
};

describe('every sentence the engine can throw over a card', () => {
  it('is more than none — the reading itself has to work', () => {
    // A regex matching nothing would make the test below pass over an empty
    // list, and the guard would be worth nothing.
    expect(sentencesOfSpell().length).toBeGreaterThan(3);
  });

  it.each(sentencesOfSpell())('is caught in advance, or declared uncatchable: "%s"', (sentence) => {
    const known = [...REACHABLE.map((one) => one.says), ...NOT_CAUGHT];
    expect(known.some((one) => sentence.includes(one) || one.includes(sentence))).toBe(true);
  });
});
