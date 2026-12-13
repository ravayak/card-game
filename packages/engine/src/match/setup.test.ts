import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, controlOf, parsePosition, rankOf, renderPosition, squareFromName, squareName } from '../board';
import { type Card } from '../cards';
import { type Action } from './action';
import { play } from './play';
import { type Rules } from './rules';
import { type Deployment, setup } from './setup';

/**
 * Before turn one, through `setup`. Every value is written **in clear** — see
 * the note at the top of play.test.ts — and none of the numbers is the game's:
 * a stock of 7 generic crystals, a hand of 2, a hero that walks 2, cards at made-up
 * prices — by colour, as ADR-17 wants, all generic here.
 */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 2, genericCrystals: 7, handSize: 2, heroSpeed: 2 };
// Each printed unit says what it is, since story 4.10: the validator requires
// it of any card of the repository, and a deployed piece carries it like the
// rest of what its card prints.
const CARDS: readonly Card[] = [
  { id: 'pike', cost: { generic: 2 }, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 }, speed: 1 } },
  { id: 'bow', cost: { generic: 3 }, unit: { kinds: ['shooter'], coverage: { shape: 'ray', range: 4 }, speed: 1 } },
  { id: 'wall', cost: { generic: 1 }, unit: { kinds: ['melee'] } },
  { id: 'ogre', cost: { generic: 4 }, unit: { kinds: ['melee'], coverage: { shape: 'star', range: 1 }, armor: 1 } },
  { id: 'rite', cost: { white: 2, black: 2 }, unit: { kinds: ['melee'] } }, // a coloured card: never bought before turn one
  { id: 'longbow', cost: { generic: 3 }, unit: { kinds: ['shooter'], coverage: { shape: 'ray', range: 6 }, speed: 1 } }, // prints more than the rules allow
  { id: 'crossbow', cost: { generic: 3 }, unit: { kinds: ['shooter'], coverage: { shape: 'ray', range: 5 }, speed: 1 } }, // exactly the cap
];

const sq = squareFromName;
const at = (card: string, square: string, facing?: string) =>
  ({ card, square: sq(square), ...(facing === undefined ? {} : { facing }) }) as Deployment['placed'][number];

/** A quiet camp: its hero alone, a deck of five, nothing bought, nothing put back. */
const quiet = (side: 'lower' | 'upper'): Deployment => ({
  hero: { id: side === 'lower' ? 'king' : 'queen', square: sq(side === 'lower' ? 'e1' : 'e8') },
  bought: [],
  placed: [],
  deck: [`${side[0]}1`, `${side[0]}2`, `${side[0]}3`, `${side[0]}4`, `${side[0]}5`],
  putBack: [],
});
const both = (lower: Partial<Deployment> = {}, upper: Partial<Deployment> = {}) =>
  setup(RULES, CARDS, { lower: { ...quiet('lower'), ...lower }, upper: { ...quiet('upper'), ...upper } });

const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);

describe('what a deployment buys and places', () => {
  it('puts the bought cards it places on the board, as the cards print them, numbered', () => {
    const { match } = both({ bought: ['pike', 'pike', 'bow'], placed: [at('pike', 'c2'), at('pike', 'f2'), at('bow', 'b1', 'n')] });

    // ⚠️ **`/kind-shooter` and `/kind-melee` are here since story 4.10**, and
    // that is the point: a DEPLOYED piece carries what its card says it is. It
    // did not, for a day — a bow in b1 rendered without a word of it, so no
    // filtered choice could see it and no hill lengthened it (review, finding 5).
    expect(renderPosition(match.board)).toBe(
      'b1:bow-1@lower/ray:4:n/move-1/kind-shooter e1:king@lower/move-2/hero c2:pike-1@lower/cross:1/move-1/kind-melee f2:pike-2@lower/cross:1/move-1/kind-melee e8:queen@upper/move-2/hero',
    );
    expect(match.sides.lower.hand).toEqual(['l1', 'l2']); // nothing kept: the hand is the deck's first two
  });

  it('puts down the armour a card prints — and nothing where the card prints none', () => {
    const { match } = both({ bought: ['ogre', 'wall'], placed: [at('ogre', 'c2'), at('wall', 'd2')] });

    expect(match.board.unitAt(sq('c2'))).toEqual({
      id: 'ogre-1',
      side: 'lower',
      square: sq('c2'),
      coverage: { shape: 'star', range: 1 },
      armor: 1,
      kinds: ['melee'],
    });
    expect(match.board.unitAt(sq('d2'))).toEqual({
      id: 'wall-1',
      side: 'lower',
      square: sq('d2'),
      kinds: ['melee'],
    });
  });

  /**
   * **No deployed piece wears a colour** (4.7), and that is not an oversight:
   * setting up refuses any card that asks for a colour, so every piece laid
   * down at turn zero is **grey** — that is to say, without a colour.
   *
   * ⚠️ **Coverage is what found it**: I had written the colours here as in the
   * summoning, and the line was **unreachable**. This test holds the reason,
   * so that nobody writes it again.
   */
  it('puts down no colour at all — a deployed piece is always grey', () => {
    const { match } = both({ bought: ['ogre', 'wall'], placed: [at('ogre', 'c2'), at('wall', 'd2')] });

    expect(match.board.unitAt(sq('c2'))?.colors).toBeUndefined();
    expect(match.board.unitAt(sq('d2'))?.colors).toBeUndefined();
    // And the reason, played out: a card that asks for a colour cannot be bought.
    expect(() => both({ bought: ['rite'], placed: [at('rite', 'c2')] })).toThrow(
      /only generic cards are bought before turn one/,
    );
  });

  it('keeps in hand what was bought and not placed — and that still costs', () => {
    const all = both({ bought: ['pike', 'wall'], placed: [at('pike', 'c2'), at('wall', 'd2')] });
    const some = both({ bought: ['pike', 'wall'], placed: [at('pike', 'c2')] });

    expect(some.match.sides.lower.hand).toEqual(['wall', 'l1', 'l2']);
    expect(all.match.sides.lower.hand).toEqual(['l1', 'l2']);
    // same spending, so the same initiative — a bought card counts whether placed or not
    expect(some.events[0]).toEqual(all.events[0]);
  });

  it('spends up to the stock, and not one more — the number comes from the rules', () => {
    expect(() => both({ bought: ['ogre', 'bow'] })).not.toThrow(); // 4 + 3 = 7
    expect(() => both({ bought: ['ogre', 'bow', 'wall'] })).toThrow('lower spends 8 generic crystals of 7');
    expect(() => setup({ ...RULES, genericCrystals: 8 }, CARDS, { lower: { ...quiet('lower'), bought: ['ogre', 'bow', 'wall'] }, upper: quiet('upper') })).not.toThrow();
  });

  it('refuses a placement that was not bought, and a card the list does not know', () => {
    expect(() => both({ placed: [at('pike', 'c2')] })).toThrow('lower places pike without buying it');
    expect(() => both({ bought: ['pike'], placed: [at('pike', 'c2'), at('pike', 'd2')] })).toThrow('lower places pike without buying it');
    expect(() => both({ bought: ['ghost'] })).toThrow('lower buys ghost, a card the list does not know');
    expect(() => both({ bought: ['pike'], placed: [at('ghost', 'c2')] })).toThrow('lower places ghost, a card the list does not know');
  });

  it('refuses a coloured card — colours are never bought before turn one (PRD 7.1)', () => {
    expect(() => both({ bought: ['rite'] })).toThrow(
      'lower buys rite, which asks for white and black: only generic cards are bought before turn one',
    );
    expect(() => both({ bought: ['wall', 'wall', 'wall', 'wall'] })).not.toThrow(); // generic, four of them: 4
  });

  it('refuses to deploy a spell — a spell is played from the hand, never put on the board', () => {
    expect(() => both({ bought: ['rite'] })).toThrow(
      'lower buys rite, which asks for white and black: only generic cards are bought before turn one',
    );
    // A grey spell gets past the colour check, and is stopped at the placement.
    const spells = [...CARDS, { id: 'trick', cost: { generic: 1 }, spell: { choices: [] as const, effects: [{ does: 'giveActivation' as const, to: 0, count: 1 }] } }];
    expect(() =>
      setup(RULES, spells, {
        lower: { ...quiet('lower'), bought: ['trick'], placed: [at('trick', 'c2')] },
        upper: quiet('upper'),
      }),
    ).toThrow('lower places trick, which is a spell: a spell is played from the hand, never deployed');
  });

  it('refuses a card whose printed range exceeds the cap — the number comes from the rules (PRD 4.1)', () => {
    expect(() => both({ bought: ['longbow'] })).toThrow('lower buys longbow, whose range 6 exceeds the 5 the rules allow');
    expect(() => both({}, { bought: ['longbow'] })).toThrow('upper buys longbow, whose range 6 exceeds the 5 the rules allow');
    expect(() => both({ bought: ['crossbow'] })).not.toThrow(); // 5 of 5: the cap is reached, not exceeded
    expect(() => both({ bought: ['wall'] })).not.toThrow(); // no range at all: nothing to cap
    const shorter = { ...RULES, maxRange: 3 };
    expect(() => setup(shorter, CARDS, { lower: { ...quiet('lower'), bought: ['bow'] }, upper: quiet('upper') })).toThrow(
      'lower buys bow, whose range 4 exceeds the 3 the rules allow',
    );
  });

  it('checks the rules before anything else — bad rules are a mistake, told first', () => {
    expect(() => setup({ ...RULES, homeZoneDepth: 0 }, CARDS, { lower: quiet('lower'), upper: quiet('upper') })).toThrow(
      new RangeError('rules.homeZoneDepth is 0: expected a whole number from 1 to 4 — deeper, the two camps would meet'),
    );
  });
});

describe('where a camp may place', () => {
  it('is its own two ranks — for each camp its own', () => {
    expect(() => both({ bought: ['wall'], placed: [at('wall', 'd3')] })).toThrow(
      'lower places wall on d3, outside its home zone',
    );
    expect(() => both({}, { bought: ['wall'], placed: [at('wall', 'd6')] })).toThrow(
      'upper places wall on d6, outside its home zone',
    );
    expect(() => both({ bought: ['wall'], placed: [at('wall', 'a2')] }, { bought: ['wall'], placed: [at('wall', 'h7')] })).not.toThrow();
  });

  it('holds for the hero too', () => {
    expect(() => both({ hero: { id: 'king', square: sq('e3') } })).toThrow('lower places its hero on e3, outside its home zone');
    expect(() => both({}, { hero: { id: 'queen', square: sq('e1') } })).toThrow('upper places its hero on e1, outside its home zone');
  });

  it('goes as deep as the rules say — three ranks, and d3 is home while d4 is not', () => {
    const deeper = { ...RULES, homeZoneDepth: 3 };
    const on = (lower: Partial<Deployment>, upper: Partial<Deployment> = {}) =>
      setup(deeper, CARDS, { lower: { ...quiet('lower'), ...lower }, upper: { ...quiet('upper'), ...upper } });

    expect(() => on({ bought: ['wall'], placed: [at('wall', 'd3')] })).not.toThrow();
    expect(() => on({ bought: ['wall'], placed: [at('wall', 'd4')] })).toThrow('lower places wall on d4, outside its home zone');
    expect(() => on({}, { bought: ['wall'], placed: [at('wall', 'd6')] })).not.toThrow();
    expect(() => on({}, { bought: ['wall'], placed: [at('wall', 'd5')] })).toThrow('upper places wall on d5, outside its home zone');
    expect(() => on({ hero: { id: 'king', square: sq('e3') } })).not.toThrow();
  });

  it('never puts two on one square — the board says so', () => {
    expect(() => both({ bought: ['wall', 'wall'], placed: [at('wall', 'c2'), at('wall', 'c2')] })).toThrow(
      'square c2 already holds unit wall-1',
    );
    expect(() => both({ bought: ['wall'], placed: [at('wall', 'e1')] })).toThrow('square e1 already holds unit king');
  });
});

describe('the facing of a placed unit', () => {
  it('is required by a ray, refused by anything else, and read by the control', () => {
    expect(() => both({ bought: ['bow'], placed: [at('bow', 'b1')] })).toThrow('bow on b1 needs a facing');
    expect(() => both({ bought: ['pike'], placed: [at('pike', 'c2', 'n')] })).toThrow('pike on c2 takes no facing');
    expect(() => both({ bought: ['wall'], placed: [at('wall', 'c2', 'n')] })).toThrow('wall on c2 takes no facing');
    expect(() => both({ bought: ['bow'], placed: [at('bow', 'b1', 'up')] })).toThrow(
      'bow on b1: not a direction: up (expected n, ne, e, se, s, sw, w, nw)',
    );

    const { match } = both({ bought: ['bow'], placed: [at('bow', 'b1', 'n')] });
    const bow = match.board.unitAt(sq('b1'));
    expect(bow?.coverage).toEqual({ shape: 'ray', range: 4, facing: 'n' });
    expect(controlOf(bow!, match.board).squares().map((s) => s)).toEqual([sq('b2'), sq('b3'), sq('b4'), sq('b5')]);
  });
});

describe('the unit cap', () => {
  it('counts the hero, when the rules give one; without one, anything goes', () => {
    const capped: Rules = { ...RULES, unitCap: 3 };
    const three = { bought: ['wall', 'wall'], placed: [at('wall', 'a2'), at('wall', 'b2')] };
    const four = { bought: ['wall', 'wall', 'wall'], placed: [at('wall', 'a2'), at('wall', 'b2'), at('wall', 'c2')] };

    expect(() => setup(capped, CARDS, { lower: { ...quiet('lower'), ...three }, upper: quiet('upper') })).not.toThrow();
    expect(() => setup(capped, CARDS, { lower: { ...quiet('lower'), ...four }, upper: quiet('upper') })).toThrow(
      'lower deploys 4 units of 3 allowed, hero included',
    );
    const many = { bought: Array(7).fill('wall'), placed: ['a2', 'b2', 'c2', 'd2', 'f2', 'g2', 'h2'].map((s) => at('wall', s)) };
    expect(() => both(many)).not.toThrow();
  });
});

describe('the hero', () => {
  it('stands where he was put, walks as far as the rules say, and wears the mark', () => {
    const { match } = both();

    expect(match.board.heroOf(LOWER)).toEqual({ id: 'king', side: 'lower', square: sq('e1'), speed: 2, hero: true });
    expect(match.board.heroOf(UPPER)).toEqual({ id: 'queen', side: 'upper', square: sq('e8'), speed: 2, hero: true });
  });

  it('carries his class when he has one — and only a class there is', () => {
    const thief = both({ hero: { id: 'king', square: sq('e1'), heroClass: 'thief' } });
    expect(renderPosition(thief.match.board)).toBe('e1:king@lower/move-2/hero:thief e8:queen@upper/move-2/hero');

    const elf = { id: 'king', square: sq('e1'), heroClass: 'elf' } as unknown as Deployment['hero'];
    expect(() => both({ hero: elf })).toThrow(
      "lower's hero is of class elf, which is not one: expected warrior, mage, hunter, thief, priest, druid",
    );
  });

  it('is refused when missing — refused, not a crash, even from plain JavaScript', () => {
    const headless = { ...quiet('upper'), hero: undefined } as unknown as Deployment;

    expect(() => setup(RULES, CARDS, { lower: quiet('lower'), upper: headless })).toThrow(
      'upper has no hero: give it one, as in hero: { id, square }',
    );
  });
});

describe('the ground', () => {
  it('may carry terrain before anyone stands — a marsh is stood in, walled ground is refused', () => {
    const marsh = parsePosition('c2:cost-2');
    const { match } = setup(RULES, CARDS, { lower: { ...quiet('lower'), bought: ['wall'], placed: [at('wall', 'c2')] }, upper: quiet('upper') }, marsh);
    expect(renderPosition(match.board)).toBe(
      'c2:cost-2 e1:king@lower/move-2/hero c2:wall-1@lower/kind-melee e8:queen@upper/move-2/hero',
    );

    const walled = parsePosition('c2:blocks-all');
    expect(() => setup(RULES, CARDS, { lower: { ...quiet('lower'), bought: ['wall'], placed: [at('wall', 'c2')] }, upper: quiet('upper') }, walled)).toThrow(
      'square c2 carries terrain that bars lower: no unit stands where it cannot go',
    );
    // the enemy fortress bars too — but a camp may stand in its own
    const fortress = parsePosition('c2:blocks-lower');
    expect(() => setup(RULES, CARDS, { lower: { ...quiet('lower'), bought: ['wall'], placed: [at('wall', 'c2')] }, upper: quiet('upper') }, fortress)).toThrow(
      'square c2 carries terrain that bars lower',
    );
    expect(() => setup(RULES, CARDS, { lower: quiet('lower'), upper: quiet('upper') }, parsePosition('e1:blocks-upper'))).not.toThrow();
  });

  it('must be empty of units: setup places every unit itself', () => {
    expect(() => setup(RULES, CARDS, { lower: quiet('lower'), upper: quiet('upper') }, parsePosition('d4:orc@upper'))).toThrow(
      'the ground already holds 1 unit(s): setup places every unit itself',
    );
  });
});

describe('the opening hand', () => {
  it('is the kept grey cards, then the first cards of the deck, in order — and the deck is what is left', () => {
    const { match } = both({ bought: ['wall'] });

    expect(match.sides.lower.hand).toEqual(['wall', 'l1', 'l2']);
    expect(match.sides.lower.deck).toEqual(['l3', 'l4', 'l5']);
  });

  it('reads its size from the rules', () => {
    const three = setup({ ...RULES, handSize: 3 }, CARDS, { lower: quiet('lower'), upper: quiet('upper') }).match;

    expect(three.sides.lower.hand).toEqual(['l1', 'l2', 'l3']);
    expect(three.sides.lower.deck).toEqual(['l4', 'l5']);
  });

  it('takes what there is from a deck shorter than the hand', () => {
    const { match } = both({ deck: ['only'] });

    expect(match.sides.lower.hand).toEqual(['only']);
    expect(match.sides.lower.deck).toEqual([]);
  });
});

describe('the mulligan', () => {
  it('puts the cards back UNDER the deck, in the order they were put back, and draws as many', () => {
    const { match } = both({ putBack: ['l2', 'l1'] });

    expect(match.sides.lower.hand).toEqual(['l3', 'l4']);
    expect(match.sides.lower.deck).toEqual(['l5', 'l2', 'l1']);
  });

  it('may put back one, none, or all', () => {
    expect(both({ putBack: ['l1'] }).match.sides.lower.hand).toEqual(['l2', 'l3']);
    expect(both({ putBack: [] }).match.sides.lower.hand).toEqual(['l1', 'l2']);
    expect(both({ putBack: ['l1', 'l2'] }).match.sides.lower.deck).toEqual(['l5', 'l1', 'l2']);
  });

  it('only takes cards of the opening hand — not a grey card kept, not a card deeper in the deck, not twice', () => {
    expect(() => both({ bought: ['wall'], putBack: ['wall'] })).toThrow('lower puts back wall, which is not in its opening hand');
    expect(() => both({ putBack: ['l3'] })).toThrow('lower puts back l3, which is not in its opening hand');
    expect(() => both({ putBack: ['l1', 'l1'] })).toThrow('lower puts back l1, which is not in its opening hand');
  });

  it('gives the same cards back when the deck is too short to draw others', () => {
    const { match } = both({ deck: ['l1', 'l2'], putBack: ['l1'] });

    expect(match.sides.lower.hand).toEqual(['l2', 'l1']);
    expect(match.sides.lower.deck).toEqual([]);
  });
});

describe('the initiative', () => {
  it('goes to the camp that kept the most grey crystals — either camp', () => {
    const lowerKeeps = both({ bought: ['wall'] }, { bought: ['ogre'] }); // 6 against 3
    expect(lowerKeeps.events[0]).toEqual({ type: 'initiative', side: 'lower', kept: { lower: 6, upper: 3 } });
    expect(lowerKeeps.match.toPlay).toBe('lower');

    const upperKeeps = both({ bought: ['ogre'] }, { bought: ['wall'] }); // 3 against 6
    expect(upperKeeps.events[0]).toEqual({ type: 'initiative', side: 'upper', kept: { lower: 3, upper: 6 } });
    expect(upperKeeps.match.toPlay).toBe('upper');
    expect(upperKeeps.match.opening).toBe('upper');
    expect(upperKeeps.match.phase).toBe('consecrating'); // and it is upper that owes the colour
    expect(upperKeeps.events.map((e) => e.type)).toEqual(['initiative', 'crystalGained']);
  });

  it('goes to the lower camp at a tie', () => {
    const tie = both({ bought: ['pike'] }, { bought: ['pike'] });

    expect(tie.events[0]).toEqual({ type: 'initiative', side: 'lower', kept: { lower: 5, upper: 5 } });
    expect(tie.match.opening).toBe('lower');
  });

  it('is the camp whose return makes the turn count go up', () => {
    const { match } = both({ bought: ['ogre'] }, { bought: ['wall'] }); // upper opens

    const upperDone = play(play(match, consecrate(UPPER, 'red')).match, endTurn(UPPER)).match;
    expect(upperDone.turn).toBe(1); // lower's turn 1
    const lowerDone = play(play(upperDone, consecrate(LOWER, 'red')).match, endTurn(LOWER)).match;
    expect(lowerDone.turn).toBe(2); // upper again: turn 2
    expect(lowerDone.toPlay).toBe('upper');
  });
});

describe('the whole thing', () => {
  // ⚠️ **With made-up cards, and that is the point of this one**: it pins what
  // `setup` does, not what the game ships. The sample game is played with the
  // real cards in `packages/cards/armies-deployed.test.ts` (story 3.20).
  it('replays the deployment of the sample game (PRD 11), with made-up cards', () => {
    // A, lower, spends everything; B, upper, keeps some and opens.
    const a: Deployment = {
      hero: { id: 'hunter', square: sq('d1') },
      bought: ['pike', 'pike', 'bow'],
      placed: [at('pike', 'c2'), at('pike', 'e2'), at('bow', 'b1', 'n')],
      deck: ['a1', 'a2', 'a3', 'a4'],
      putBack: [],
    };
    const b: Deployment = {
      hero: { id: 'mage', square: sq('e8') },
      bought: ['pike', 'wall'],
      placed: [at('pike', 'd7'), at('wall', 'f7')],
      deck: ['b1', 'b2', 'b3', 'b4'],
      putBack: ['b1'],
    };
    const { match, events } = setup(RULES, CARDS, { lower: a, upper: b });

    expect(renderPosition(match.board)).toBe(
      'b1:bow-1@lower/ray:4:n/move-1/kind-shooter d1:hunter@lower/move-2/hero c2:pike-1@lower/cross:1/move-1/kind-melee e2:pike-2@lower/cross:1/move-1/kind-melee d7:pike-3@upper/cross:1/move-1/kind-melee f7:wall-1@upper/kind-melee e8:mage@upper/move-2/hero',
    );
    expect(events[0]).toEqual({ type: 'initiative', side: 'upper', kept: { lower: 0, upper: 4 } });
    expect(match.turn).toBe(1);
    expect(match.toPlay).toBe('upper');
    expect(match.sides.upper.hand).toEqual(['b2', 'b3']);
    expect(match.sides.upper.deck).toEqual(['b4', 'b1']);
  });

  it('gives the same match twice — nothing is drawn at random', () => {
    const once = both({ bought: ['pike', 'wall'], placed: [at('pike', 'c2')], putBack: ['l1'] });
    const twice = both({ bought: ['pike', 'wall'], placed: [at('pike', 'c2')], putBack: ['l1'] });

    expect(renderPosition(twice.match.board)).toBe(renderPosition(once.match.board));
    expect(twice.match.sides).toEqual(once.match.sides);
    expect(twice.events).toEqual(once.events);
  });
});

describe('the range cap of the rules (3.5)', () => {
  it('lets any range be bought when the rules set none', () => {
    // `maxRange` left out means no cap at all (settled 2026-09-28): `longbow`
    // prints 6 where these rules allow 5, and it is bought all the same.
    const choices = { lower: { ...quiet('lower'), bought: ['longbow'] }, upper: quiet('upper') };
    const { maxRange, ...uncapped } = RULES;

    expect(() => setup(uncapped, CARDS, choices)).not.toThrow();
    expect(() => setup(RULES, CARDS, choices)).toThrow(/exceeds the/);
  });
});

describe('the two sheltering squares (3.10)', () => {
  /** One rank only, so the pair of ranks is certain: 3 in the lower half, 6 in the upper. */
  const SHELTERED: Rules = { ...RULES, shelterRanks: [3] };
  /**
   * **Two ranks, which the PRD no longer plays with** — it carries `[3]` alone
   * since story 4.9. Kept here because **choosing** a rank must stay under
   * test: with one value the draw still happens and still eats the seed, it
   * just has nothing left to choose — `made: 3` below counts it.
   */
  const EITHER: Rules = { ...RULES, shelterRanks: [3, 4] };

  const shelters = (rules: Rules = SHELTERED, ground?: Parameters<typeof setup>[3], seed?: number) =>
    setup(rules, CARDS, { lower: quiet('lower'), upper: quiet('upper') }, ground, seed)
      .match.board.terrain()
      .filter(([, terrain]) => terrain.protects === true)
      .map(([square]) => square);

  it('GIVES them the range the rules say, and none at all without it (4.9)', () => {
    // **A shelter lifts whoever stands in it** — « la créature est en hauteur
    // elle bénéficie d'un avantage » (the user, 2026-12-10). The number comes
    // from the rules and never from a constant here: ADR-04 keeps every tuned
    // number out of the engine, and this one is `shelterRangeBonus`.
    const gives = (rules: Rules) =>
      setup(rules, CARDS, { lower: quiet('lower'), upper: quiet('upper') })
        .match.board.terrain()
        .filter(([, terrain]) => terrain.protects === true)
        .map(([, terrain]) => terrain.rangeBonus);

    expect(gives({ ...SHELTERED, shelterRangeBonus: 1 })).toEqual([1, 1]);
    // *(That the repository's own rules carry 1 is pinned in
    // `packages/rules/default.test.ts`: the engine imports nothing, ADR-02.)*
    //
    // And without it, a shelter gives nothing — which is what it did until 4.9.
    expect(gives(SHELTERED)).toEqual([undefined, undefined]);
  });

  it('NAMES the two it lays with the word the rules give, and leaves them anonymous without it (3.16)', () => {
    // **The one terrain the engine lays itself, so the one it has to name** —
    // otherwise a Ram could never break one, and a hero shut in a shelter
    // would have no answer. The word comes from the rules and never from a
    // constant here: written in the code it would be the first terrain name
    // the engine knows by heart, and ADR-05 would fall the first day.
    const named = (rules: Rules) =>
      setup(rules, CARDS, { lower: quiet('lower'), upper: quiet('upper') })
        .match.board.terrain()
        .filter(([, terrain]) => terrain.protects === true)
        .map(([, terrain]) => terrain.name);

    expect(named({ ...SHELTERED, shelterName: 'fortress' })).toEqual(['fortress', 'fortress']);
    // *(That the repository's own rules carry the word `fortress` is pinned in
    // `packages/rules/default.test.ts`: the engine imports nothing, ADR-02.)*
    //
    // And without it, both are anonymous — so no card that names a terrain
    // can touch them.
    expect(named(SHELTERED)).toEqual([undefined, undefined]);
  });

  it('places none when the rules name no ranks', () => {
    // Which is every match whose board was handed in whole — and every other
    // test of this file.
    expect(shelters(RULES)).toEqual([]);
  });

  it('places exactly two: one per half of the board', () => {
    expect(shelters()).toHaveLength(2);
  });

  it('places them on the one rank the rules name, counted from each camp\u2019s own end', () => {
    // `rankOf` counts from zero, so rank 3 is index 2 and the same rank from the
    // other end is index 5 — rank 6. Read as if it counted from one, the two
    // squares came out on ranks 4 and 7.
    expect(shelters().map(rankOf).sort()).toEqual([2, 5]);
  });

  it('shelters whoever stands there, and stops arrows', () => {
    const [where] = shelters() as [number];
    const terrain = setup(SHELTERED, CARDS, { lower: quiet('lower'), upper: quiet('upper') }).match.board.terrainAt(where);

    // It bars **nobody** as it is written: an empty one is open to both camps,
    // and it closes on the other only once somebody has taken it, which is read
    // off the occupant (3.9, `boardInForce`).
    expect(terrain).toEqual({ blocksMovement: 'nobody', blocksSight: true, moveCost: 1, protects: true });
  });

  it('draws the same two from the same seed, and two others from another', () => {
    expect(shelters(SHELTERED, undefined, 2026)).toEqual(shelters(SHELTERED, undefined, 2026));
    expect(shelters(SHELTERED, undefined, 1)).not.toEqual(shelters(SHELTERED, undefined, 42));
  });

  it('leaves the match its draw, so a card drawing later does not start over', () => {
    // **Three** draws before turn one — the rank, then one square per camp — and
    // the count says so: the first card that draws goes on from there (ADR-18).
    const { match } = setup(SHELTERED, CARDS, { lower: quiet('lower'), upper: quiet('upper') }, undefined, 42);

    expect(match.draws).toEqual({ seed: 42, made: 3 });
  });

  it('draws WHICH rank, among those the rules allow — and the same one for both camps', () => {
    // Settled 2026-10-10: `[3, 4]`, so a match has either shelters one step out
    // of each camp or two steps out. **One rank for both, settled 2026-10-11**:
    // drawing separately would give one camp a close shelter and the other a far
    // one in the same match, and the two camps are mirror images everywhere else.
    const seen = new Set<string>();
    for (let seed = 0; seed < 40; seed += 1) {
      const ranks = shelters(EITHER, undefined, seed).map(rankOf).sort((a, b) => a - b);
      // Either rank 3 and rank 6 — indices 2 and 5 — or rank 4 and rank 5.
      expect([[2, 5], [3, 4]]).toContainEqual(ranks);
      seen.add(ranks.join(','));
    }
    // And both pairs really come up: a draw that always answered the same would
    // make the setting pointless.
    expect(seen.size).toBe(2);
  });

  it('places none when the rules allow no rank at all', () => {
    expect(shelters({ ...RULES, shelterRanks: [] })).toEqual([]);
  });

  it('keeps the terrain the board was handed with, and draws among what is bare', () => {
    // A board handed in with its own ground keeps it: the draw only ever lands
    // on a square carrying nothing.
    const hill = { blocksMovement: 'nobody', blocksSight: false, moveCost: 1, rangeBonus: 1 } as const;
    const ground = parsePosition('a3:range-up-1 b3:range-up-1 c3:range-up-1');

    const placed = shelters(SHELTERED, ground);
    expect(placed).toHaveLength(2);
    expect(placed.map(squareName)).not.toContain('a3');
    expect(ground.terrainAt(sq('a3'))).toEqual(hill);
  });

  it('places none for a camp whose whole rank is taken', () => {
    // Eight squares of ground on rank 3, and there is nothing left to draw
    // from: that camp gets no shelter, and the other still gets its own.
    const full = 'abcdefgh'
      .split('')
      .map((file) => `${file}3:range-up-1`)
      .join(' ');

    expect(shelters(SHELTERED, parsePosition(full)).map(rankOf)).toEqual([5]);
  });
});
