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
 * **Three files are read** — `spell.ts`, `target.ts` and `triggers.ts`, the ones
 * that resolve what a card asks for: every sentence they throw is reachable by
 * a card. The throws of `setup.ts` and `board.ts` are named here one by one
 * instead, because those files throw for many reasons that have nothing to do
 * with a card.
 *
 * **Sixteen sentences in all**: eleven caught in advance by the validator, five
 * declared below. The count said nine until 2026-10-04, when the review of story
 * 3.8.1 measured eleven, thirteen since 3.10 — which added one of each and put
 * `triggers.ts` where `items.ts` was — and **fourteen since 4.6**, which gave an
 * effect the right to name the card whose unit it puts down, and **sixteen since
 * 4.7**, which gave a summon the right to copy a piece. **It is measured,
 * never recounted**:
 * the length of `REACHABLE` and of `NOT_CAUGHT`, which the test just below
 * reads, so this sentence cannot drift again.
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
  cascadeCap: 4,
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
    // **A card that puts down a card nobody holds** (4.6). The validator names
    // it three ways over — the card does not exist, it prints no unit, and the
    // card does not bring it — and `bringsNobody` is the first of the three.
    where: 'spell.ts — a summon that names a card no list holds',
    card: {
      id: 'ghost-namer',
      cost: { [GENERIC]: 1 },
      brings: ['nobody'],
      spell: {
        choices: [{ what: 'square', must: ['empty'] }],
        effects: [{ does: 'summon', where: 0, card: 'nobody' }],
      },
    },
    is: 'bringsNobody',
    says: 'and no card of this match is called that',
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
    where: 'target.ts — a spell whose choice counts from an event, where there is none',
    card: {
      id: 'from-no-event',
      cost: { [GENERIC]: 1 },
      spell: { choices: [{ what: 'unit', from: 'event', range: 1 }], effects: [{ does: 'kill', what: 0 }] },
    },
    is: 'wrongType',
    says: 'a choice counts from the event',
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
 *
 * ⚠️ **Three doors open on this one sentence, not two.** `face` and `armor`
 * read the piece a choice names; **`watch { on }` joined them at 3.15**, and
 * the review of that story found it undeclared. The test below plays that
 * third door, so adding a fourth without saying so is at least visible.
 */
const NOT_CAUGHT: readonly string[] = [
  'nothing stands on',
  // A board with no hero is not a card written wrong: `newMatch` refuses such a
  // board long before a card is played, and no card can take a hero off — only
  // another hero kills one, and the match ends there (PRD 4.3).
  'has no hero: mark one unit with',
  // **The one throw of a trigger** (3.10). Its effects are drawn, so there is
  // nobody to refuse: a refusal is an answer to something somebody typed, and a
  // trigger goes off three turns after the card was played.
  //
  // One combination reaches it, and only one: a trigger that **holds range** on
  // the unit it drew, where that unit reaches nothing — `hold` answers
  // `badChoice`, which no player asked for. To see it coming the validator would
  // have to know what a draw will land on. No card does it today; written here
  // rather than left to be found.
  'and its effect answered',
  // **The two throws of a copy** (4.7, `like`). The validator demands that
  // `like` point at a choice that aims at a **unit**, so in play a piece is
  // there and its card is in the match. Neither can be seen coming from the
  // card alone:
  //
  // — *nothing is there*: the choice read the board it heard, and an earlier
  //   effect of the same card may have emptied the square since. To catch it
  //   the validator would have to know what a draw will land on.
  // — *no card of this match*: a piece whose card the match does not carry is
  //   a position built by hand. In play every piece comes from a card of the
  //   list, and the deployment refuses a card the list does not know.
  'and nothing is there',
  'and no card of this match is the card it was made from',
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
  // Added by 3.10 in place of `items.ts`, which this read before: the trigger
  // that was sewn by hand for the snare is now the general mechanism, and it
  // resolves what a card asks for exactly as `spell.ts` does.
  'packages/engine/src/match/triggers.ts',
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

/**
 * **The three numbers this count is written in, and the four files that write
 * them.**
 *
 * There is **no number written in this test**, on purpose. The first version of
 * this guard held the lists against a constant `WRITTEN = { 13, 10, 3 }` — and
 * that guards only half: adding an entry to `NOT_CAUGHT` turned one test red,
 * and whoever saw that red would correct the **constant**, leaving four headers
 * still saying thirteen (review 3.10, N1). So the numbers are **read out of the
 * prose**, in English where the code is and in French where the glossary is, and
 * compared to the lengths of the lists. Correcting one place is no longer enough.
 */
const SPELLED_IN_ENGLISH: Readonly<Record<number, string>> = {
  1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
  11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen', 15: 'fifteen', 16: 'sixteen', 17: 'seventeen',
  18: 'eighteen', 19: 'nineteen', 20: 'twenty',
};
const SPELLED_IN_FRENCH: Readonly<Record<number, string>> = {
  1: 'une', 2: 'deux', 3: 'trois', 4: 'quatre', 5: 'cinq', 6: 'six', 7: 'sept', 8: 'huit', 9: 'neuf', 10: 'dix',
  11: 'onze', 12: 'douze', 13: 'treize', 14: 'quatorze', 15: 'quinze', 16: 'seize', 17: 'dix-sept',
  18: 'dix-huit', 19: 'dix-neuf', 20: 'vingt',
};

/**
 * The files that write the count, and the sentence each one has to carry.
 *
 * The sentences are built from the **lengths of the lists**, so there is nothing
 * to correct here when one of them changes: the four files are. Matched on the
 * text with its comment markers and line breaks flattened, and **ignoring case**,
 * so a sentence that opens a paragraph still matches.
 */
const WRITES_THE_COUNT: ReadonlyArray<
  readonly [string, (inAll: string, caught: string, declared: string) => readonly string[]]
> = [
  [
    'packages/engine/src/match/caught-first.test.ts',
    (inAll, caught, declared) => [
      `${inAll} sentences in all`,
      `${caught} caught in advance by the validator, ${declared}`,
    ],
  ],
  [
    'packages/engine/src/cards/problems.ts',
    (inAll, caught) => [`**${inAll} sentences a card can reach**`, `**${caught} of the ${inAll} are caught here`],
  ],
  [
    '.claude/rules/language.md',
    (inAll, caught, declared) => [
      `**${inAll}** phrases`,
      `**${caught}** devancées par le validateur, **${declared}** déclarées`,
    ],
  ],
];

/** A file's text, with comment markers and line breaks flattened, lowercased. */
const flattened = (file: string): string =>
  readFileSync(file, 'utf8')
    .replace(/\n\s*\*\s?/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();

/**
 * **The third door on `nothing stands on`** (3.15, review minor 11). A card
 * that lays a reaction on a piece an earlier effect of the same spell has
 * killed: the validator says nothing, and the match stops.
 */
describe('a card that hangs a reaction on a piece it has just killed', () => {
  const SUICIDE: Card = {
    id: 'graft-on-a-corpse',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }],
      effects: [
        { does: 'kill', what: 0 },
        {
          does: 'watch',
          on: 0,
          trigger: {
            when: 'killed',
            does: {
              choices: [{ what: 'square', from: 'event', range: 0 }],
              effects: [{ does: 'ground', where: 0, ground: { blocksSight: true } }],
            },
          },
        },
      ],
    },
  };

  it('breaks the match, and the validator does not see it coming', () => {
    expect(problemsWith([SUICIDE], CARD_RULES)).toEqual([]);
    expect(playing('f4')(SUICIDE)).toThrow('nothing stands on');
  });
});

describe('the count of what a card can reach', () => {
  it('says the same thing in every file that says it, and the lists agree', () => {
    for (const [file, sentences] of WRITES_THE_COUNT) {
      const words = file.endsWith('.md') ? SPELLED_IN_FRENCH : SPELLED_IN_ENGLISH;
      const inWords = (n: number): string => {
        const written = words[n];
        if (written === undefined) throw new RangeError(`no word listed for ${n} — add it above`);
        return written;
      };
      const wanted = sentences(
        inWords(REACHABLE.length + NOT_CAUGHT.length),
        inWords(REACHABLE.length),
        inWords(NOT_CAUGHT.length),
      );
      for (const sentence of wanted) {
        expect(flattened(file), `${file} should say "${sentence}"`).toContain(sentence.toLowerCase());
      }
    }
  });
});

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
