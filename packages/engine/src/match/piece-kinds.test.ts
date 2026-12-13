/**
 * **What a piece is: melee, shooter, caster** — story 4.10.
 *
 * Story 4.9 wrote the three words and the table of the six hero classes. This
 * story writes them **on the cards**, so that a card can aim at a category and
 * so that the engine stops guessing one.
 *
 * ⚠️ **What it replaces.** Until here a creature was judged on its printed
 * reach — `printed >= 2` meant "it shoots" — and that number was a game rule
 * living inside the engine, which ADR-04 forbids. It was finding 9 of story
 * 4.9's review, the only one that survived its closing. It is gone.
 *
 * **The two decisions of the user, on 2026-12-12**, both written in
 * `artifacts/stories/STORY-4.10-frappeur-tireur-lanceur-de-sorts.md`:
 *
 * - a **list** and not one word — « une liste ? si jamais une créature est
 *   hybride, il faut pouvoir prévoir le cas » — although no piece of the game
 *   is hybrid today;
 * - **always mandatory** — « Toujours obligatoire ».
 */
import { describe, expect, it } from 'vitest';
import {
  LOWER,
  type Side,
  UPPER,
  controlOf,
  effectiveCoverage,
  kindsOf,
  parsePosition,
  renderPosition,
  squareFromName,
  squareName,
} from '../board';
import { type Aiming, type Card, GENERIC, problemsWith, squaresFor } from '../cards';
import { CASTER, MELEE, PIECE_KINDS, type PieceKind, SHOOTER } from '../classes';
import { type Match, type SideStart } from './match';
import { type Deployment, setup } from './setup';
import { newMatch } from './turn';
import { play } from './play';
import { type Rules } from './rules';

const RULES: Rules = {
  colors: ['white', 'green'],
  crystalCap: 10,
  activationsPerTurn: 1,
  drawPerTurn: 1,
  heroSpeed: 1,
  homeZoneDepth: 2,
  genericCrystals: 18,
  handSize: 1,
  cascadeCap: 64,
  drawAfterTurnsWithoutAttack: 50,
};

const s = (name: string) => squareFromName(name) as number;
const names = (set: { squares: () => readonly number[] }) => set.squares().map(squareName).sort();

/** A board of one piece, read from a position. */
const only = (position: string) => {
  const board = parsePosition(position);
  const unit = board.units()[0] as Parameters<typeof controlOf>[0];
  return { board, unit };
};

describe('what a piece says it is', () => {
  it('answers with the categories its own placement writes', () => {
    const { unit } = only('d4:archer@lower/ray:4:n/kind-shooter');
    expect(kindsOf(unit)).toEqual([SHOOTER]);
  });

  it('answers with several, because a card carries a list', () => {
    const { unit } = only('d4:beast@lower/ray:4:n/kind-melee/kind-shooter');
    expect(kindsOf(unit)).toEqual([MELEE, SHOOTER]);
  });

  /**
   * ⚠️ **The hero answers too, and with a list of one.** This is the whole
   * reason `kindsOf` exists rather than a read of `unit.kinds`: his categories
   * are written nowhere, his class holds them.
   */
  it('answers for a hero with the category of his class, written nowhere', () => {
    const { board, unit } = only('d4:priest@lower/move-1/hero:priest');
    expect(kindsOf(unit)).toEqual([CASTER]);
    // And nothing of it is written down: the position renders without a `kind`.
    expect(renderPosition(board)).not.toContain('kind');
  });

  it('answers for a hero without a class with nothing at all', () => {
    const { unit } = only('d4:nobody@lower/move-1/hero');
    expect(kindsOf(unit)).toEqual([]);
  });

  /**
   * A piece that says nothing is of no category — a unit a test builds by hand,
   * or a position written before this story. It is the validator, and not this
   * function, that makes sure no real card can be in that case.
   */
  it('answers with nothing for a creature that says nothing', () => {
    const { unit } = only('d4:mute@lower/ray:4:n');
    expect(kindsOf(unit)).toEqual([]);
  });
});

describe('the notation of a category', () => {
  it('writes one word per category, and reads them back', () => {
    const position = 'd4:beast@lower/ray:4:n/kind-melee/kind-shooter e8:king@upper/move-1/hero';
    expect(renderPosition(parsePosition(position))).toContain('/kind-melee/kind-shooter');
  });

  /**
   * **Sorted, like the colours** — the canonical form of a position is unique,
   * so two orders of the same categories must render alike. Without the sort
   * this test reads `/kind-shooter/kind-melee` back.
   */
  it('renders the same thing whichever order they were written in', () => {
    const one = renderPosition(parsePosition('d4:beast@lower/kind-shooter/kind-melee'));
    const other = renderPosition(parsePosition('d4:beast@lower/kind-melee/kind-shooter'));
    expect(one).toBe(other);
    expect(one).toContain('/kind-melee/kind-shooter');
  });

  it('refuses a category said twice: that is a slip, not a hybrid', () => {
    expect(() => parsePosition('d4:beast@lower/kind-melee/kind-melee')).toThrow(/kind-melee twice/);
  });

  it('refuses a word that is not one of the three, and lists them', () => {
    expect(() => parsePosition('d4:beast@lower/kind-archer')).toThrow(/melee, shooter, caster/);
  });

  /**
   * ⚠️ **On a hero the word is refused**, settled by the user on 2026-12-13:
   * « refuse le mot sur un héros ».
   *
   * It used to be accepted, written back, and never read — `kindsOf` answers
   * with his class. So `hero:warrior/kind-shooter` claimed a warrior shoots, the
   * engine echoed the claim and went on treating him as melee. A word that lies
   * and that nothing reports is worse than a word that is missing.
   */
  it('refuses the word on a hero: his class says what he is', () => {
    expect(() => parsePosition('e1:king@lower/hero:warrior/kind-shooter')).toThrow(
      /kind-shooter on a hero: his class says what he is/,
    );
    // ⚠️ **With no class either.** A hero without one answers with nothing, and
    // the word would be the only thing said of him — which is exactly the reading
    // the refusal takes away.
    expect(() => parsePosition('e1:king@lower/hero/kind-melee')).toThrow(/on a hero/);
    // And the hero alone is still read, of course.
    expect(() => parsePosition('e1:king@lower/hero:warrior')).not.toThrow();
  });

  /**
   * ⚠️ **And the drawing says the same as the reading** — the round trip.
   *
   * `renderPosition` went on writing `/kind-…` on a hero after the reading
   * started refusing it, so a piece built by hand drew a placement that could
   * not be read back *(review of the addition that followed the closing,
   * minor 1)*. Nothing in production builds such a piece today; the day the
   * Colyseus server does, the two halves must already agree.
   */
  it('never writes the word on a hero, so what it draws can be read back', () => {
    const board = parsePosition('d4:pike@lower/cross:1/kind-melee').withUnit({
      id: 'king',
      side: LOWER,
      square: s('e1'),
      speed: 1,
      hero: true,
      heroClass: 'warrior',
      kinds: [SHOOTER],
    });

    const drawn = renderPosition(board);
    const king = drawn.split(' ').find((placement) => placement.includes('king')) as string;

    // The hero writes nothing of it; the minion beside him still does.
    expect(king).not.toContain('kind');
    expect(drawn).toContain('/kind-melee');
    // And the whole line reads back, which is what the round trip means.
    expect(() => parsePosition(drawn)).not.toThrow();
  });
});

describe('what high ground gives, now that a piece says what it is', () => {
  /**
   * ⚠️ **This is the test that would have caught the number.** A reach of 4 was
   * enough to be armed by a hill until story 4.10; now the piece has to say it
   * shoots. Break `kindsOf` back to `printed >= 2` and this one goes red while
   * the one below stays green.
   */
  it('arms a shooter that says so, and leaves a long-reaching piece that says nothing alone', () => {
    const armed = only('d2:range-up-1 d2:archer@lower/ray:4:n/kind-shooter');
    expect(effectiveCoverage(armed.unit, armed.board)?.range).toBe(5);

    const mute = only('d2:range-up-1 d2:archer@lower/ray:4:n');
    expect(effectiveCoverage(mute.unit, mute.board)?.range).toBe(4);
  });

  it('arms a caster at arm’s length, which no reach could ever have said', () => {
    const { board, unit } = only('d2:range-up-1 d2:witch@lower/cross:1/kind-caster');
    expect(effectiveCoverage(unit, board)?.range).toBe(2);
  });

  it('leaves a piece that strikes at arm’s length with what its card prints', () => {
    const { board, unit } = only('d2:range-up-1 d2:pike@lower/cross:1/kind-melee');
    expect(effectiveCoverage(unit, board)?.range).toBe(1);
    // And the ground that lifts still takes its neighbours away (4.9).
    expect(names(controlOf(unit, board))).toEqual([]);
  });

  /** A marsh hampers everybody, category or none: the gate is on what a terrain GIVES. */
  it('hampers a melee piece all the same, because the gate is on what is given', () => {
    const { board, unit } = only('d2:range-down-1 d2:pike@lower/cross:2/kind-melee');
    expect(effectiveCoverage(unit, board)?.range).toBe(1);
  });
});

describe('a choice that asks what a piece is', () => {
  const START: Record<Side, SideStart> = {
    [LOWER]: { deck: [], crystals: { available: ['white'], spent: [] } },
    [UPPER]: { deck: [] },
  };

  const match = (position: string): Match => newMatch(parsePosition(position), RULES, START, LOWER, []).match;

  const POSITION =
    'a1:king@lower/move-1/hero ' +
    'd4:bow@upper/ray:3:n/kind-shooter ' +
    'd6:pike@upper/cross:1/kind-melee ' +
    'f4:witch@upper/cross:1/kind-caster ' +
    'h8:queen@upper/move-1/hero';

  /** One witness per word: a choice sees the piece of its category, and no other. */
  for (const kind of PIECE_KINDS) {
    it(`offers only the ${kind} when it asks for one`, () => {
      const made = match(POSITION);
      const squares = squaresFor(
        { what: 'unit', whose: 'enemy', role: 'minion', range: 8, kind },
        { board: made.board, side: LOWER, chosen: [], homeZoneDepth: RULES.homeZoneDepth },
      );
      const where = { [MELEE]: 'd6', [SHOOTER]: 'd4', [CASTER]: 'f4' }[kind];
      expect(names(squares)).toEqual([where]);
    });
  }

  it('offers a hybrid piece to a card that names either of its categories', () => {
    const made = match('a1:king@lower/move-1/hero d4:beast@upper/ray:3:n/kind-melee/kind-shooter h8:queen@upper/move-1/hero');
    const aiming: Aiming = { board: made.board, side: LOWER, chosen: [], homeZoneDepth: RULES.homeZoneDepth };
    for (const kind of [MELEE, SHOOTER] as readonly PieceKind[]) {
      expect(names(squaresFor({ what: 'unit', whose: 'enemy', role: 'minion', range: 8, kind }, aiming))).toEqual(['d4']);
    }
    expect(squaresFor({ what: 'unit', whose: 'enemy', role: 'minion', range: 8, kind: CASTER }, aiming).isEmpty()).toBe(
      true,
    );
  });

  it('offers a hero to a card that names the category of his class', () => {
    const made = match('a1:king@lower/move-1/hero h8:mage@upper/move-1/hero:mage');
    const aiming: Aiming = { board: made.board, side: LOWER, chosen: [], homeZoneDepth: RULES.homeZoneDepth };
    expect(names(squaresFor({ what: 'unit', whose: 'enemy', role: 'hero', range: 8, kind: CASTER }, aiming))).toEqual([
      'h8',
    ]);
    expect(
      squaresFor({ what: 'unit', whose: 'enemy', role: 'hero', range: 8, kind: MELEE }, aiming).isEmpty(),
    ).toBe(true);
  });
});

describe('a piece put down by a card', () => {
  /** The categories are copied onto the piece, exactly as the colours are. */
  it('carries the categories its card printed, and writes them on the board', () => {
    const card: Card = {
      id: 'levy',
      cost: { white: 1 },
      unit: { kinds: [SHOOTER], coverage: { shape: 'ray', range: 3 }, speed: 1 },
      spell: { choices: [{ what: 'square', must: ['empty', 'homeZone'] }], effects: [{ does: 'summon', where: 0 }] },
    };
    const start: Record<Side, SideStart> = {
      [LOWER]: { deck: [], hand: ['levy'], crystals: { available: ['white'], spent: [] } },
      [UPPER]: { deck: [] },
    };
    const made = newMatch(parsePosition('a1:king@lower/move-1/hero h8:queen@upper/move-1/hero'), RULES, start, LOWER, [card]).match;
    // The turn begins with a crystal waiting for its colour: nothing else goes
    // through until it is consecrated.
    const ready = play(made, { type: 'consecrate', by: LOWER, color: 'white' } as never).match;
    const { match: after } = play(ready, {
      type: 'playCard',
      by: LOWER,
      card: 'levy',
      choices: [s('b1')],
      facing: 'n',
      pay: ['white'],
    } as never);

    const put = after.board.unitAt(s('b1'));
    expect(put?.kinds).toEqual([SHOOTER]);
    expect(renderPosition(after.board)).toContain('/kind-shooter');
    // And it is read with the one question, like any other piece.
    expect(kindsOf(put as Parameters<typeof kindsOf>[0])).toEqual([SHOOTER]);
  });
});

describe('a piece DEPLOYED at the setup', () => {
  /**
   * ⚠️ **This is the review's finding 5, and it was a real hole.** The
   * categories were copied when a spell put a piece down, and **not** when a
   * deployment placed one at turn zero — so a bow bought and placed in b1
   * matched no filtered choice and gained nothing from a hill, which is the
   * whole subject of this story. Nothing covered that path.
   *
   * Break the copy in `unitOf()` of `match/setup.ts` and this test goes red,
   * along with four of `setup.test.ts`.
   */
  it('carries what its card says it is, exactly as one a spell puts down', () => {
    const bow: Card = {
      id: 'bow',
      cost: { [GENERIC]: 3 },
      unit: { kinds: [SHOOTER], coverage: { shape: 'ray', range: 4 }, speed: 1 },
    };
    const camp = (side: Side): Deployment => ({
      hero: { id: side === LOWER ? 'king' : 'queen', square: s(side === LOWER ? 'e1' : 'e8') },
      bought: side === LOWER ? ['bow'] : [],
      placed: side === LOWER ? [{ card: 'bow', square: s('b1'), facing: 'n' }] : [],
      deck: [],
      putBack: [],
    });
    const { match: made } = setup(RULES, [bow], { [LOWER]: camp(LOWER), [UPPER]: camp(UPPER) });

    const deployed = made.board.unitAt(s('b1'));
    expect(deployed?.kinds).toEqual([SHOOTER]);
    expect(renderPosition(made.board)).toContain('/kind-shooter');
    expect(kindsOf(deployed as Parameters<typeof kindsOf>[0])).toEqual([SHOOTER]);
  });

  /** And a hill lengthens it, which is what the hole took away. */
  it('is lengthened by a hill it was deployed on', () => {
    const bow: Card = {
      id: 'bow',
      cost: { [GENERIC]: 3 },
      unit: { kinds: [SHOOTER], coverage: { shape: 'ray', range: 4 }, speed: 1 },
    };
    const camp = (side: Side): Deployment => ({
      hero: { id: side === LOWER ? 'king' : 'queen', square: s(side === LOWER ? 'e1' : 'e8') },
      bought: side === LOWER ? ['bow'] : [],
      placed: side === LOWER ? [{ card: 'bow', square: s('b1'), facing: 'n' }] : [],
      deck: [],
      putBack: [],
    });
    const { match: made } = setup(
      RULES,
      [bow],
      { [LOWER]: camp(LOWER), [UPPER]: camp(UPPER) },
      parsePosition('b1:range-up-1'),
    );

    const deployed = made.board.unitAt(s('b1')) as Parameters<typeof effectiveCoverage>[0];
    expect(effectiveCoverage(deployed, made.board)?.range).toBe(5);
  });
});

describe('the validator and the category', () => {
  const judged = (unit: unknown) =>
    problemsWith([{ id: 'thing', cost: { [GENERIC]: 1 }, unit } as Card], RULES).map((problem) => problem.says);

  /** « Toujours obligatoire » — the user, 2026-12-12. */
  it('refuses a printed unit that says nothing of what it is', () => {
    expect(judged({ coverage: { shape: 'cross', range: 1 } })).toEqual([
      'its unit says nothing of what it is: one of melee, shooter, caster',
    ]);
  });

  it('refuses an empty list: a piece is at least one thing', () => {
    expect(judged({ kinds: [] })).toEqual([
      'its unit carries an empty list of kinds: a piece is at least one thing',
    ]);
  });

  it('refuses a word that is not one of the three', () => {
    expect(judged({ kinds: ['archer'] })).toEqual([
      'its unit says it is archer, and there are only melee, shooter, caster',
    ]);
  });

  it('refuses a category said twice', () => {
    expect(judged({ kinds: [MELEE, MELEE] })).toEqual(['its unit says it is melee twice: each kind once']);
  });

  it('refuses a list that is not a list', () => {
    expect(judged({ kinds: MELEE })).toEqual(['its kinds is not a list']);
  });

  it('accepts the Pavise, which reaches nothing and strikes at arm’s length', () => {
    expect(judged({ kinds: [MELEE], speed: 1, armor: 3 })).toEqual([]);
  });

  /** A card that puts down no creature has no creature to speak of. */
  it('asks nothing of a card that prints no unit', () => {
    expect(
      problemsWith(
        [
          {
            id: 'bolt',
            cost: { [GENERIC]: 1 },
            spell: { choices: [{ what: 'unit', whose: 'enemy', range: 4 }], effects: [{ does: 'kill', what: 0 }] },
          } as Card,
        ],
        RULES,
      ),
    ).toEqual([]);
  });

  it('refuses a choice that asks for a category and does not aim at a unit', () => {
    expect(
      problemsWith(
        [
          {
            id: 'odd',
            cost: { [GENERIC]: 1 },
            spell: {
              choices: [{ what: 'square', kind: SHOOTER }],
              effects: [{ does: 'ground', where: 0, ground: { blocksSight: true, name: 'wood' } }],
            },
          } as Card,
        ],
        RULES,
      ).map((problem) => problem.says),
    ).toEqual(['a choice asks for a piece of kind shooter and does not aim at a unit: a square is of no kind']);
  });

  /** A choice whose category is not even a word: a caller in plain JavaScript. */
  it('refuses a category a choice asks for that is not a word at all', () => {
    expect(
      problemsWith(
        [
          {
            id: 'odd',
            cost: { [GENERIC]: 1 },
            spell: {
              choices: [{ what: 'unit', whose: 'enemy', range: 4, kind: 2 }],
              effects: [{ does: 'kill', what: 0 }],
            },
          } as unknown as Card,
        ],
        RULES,
      ).map((problem) => problem.says),
    ).toEqual(['a choice asks what a piece is, and it is not a word']);
  });

  it('refuses a category a choice asks for that is not one of the three', () => {
    expect(
      problemsWith(
        [
          {
            id: 'odd',
            cost: { [GENERIC]: 1 },
            spell: {
              choices: [{ what: 'unit', whose: 'enemy', range: 4, kind: 'archer' }],
              effects: [{ does: 'kill', what: 0 }],
            },
            // `archer` is no category, which is the whole point of the test: the
            // type refuses it, so the cast goes through `unknown`.
          } as unknown as Card,
        ],
        RULES,
      ).map((problem) => problem.says),
    ).toEqual(['a choice asks for a piece of kind archer, and there are only melee, shooter, caster']);
  });
});
