/**
 * What the validator refuses, and what it lets through.
 *
 * **The test that justifies all this is elsewhere**: `match/caught-first.test.ts`
 * plays, for real, every card that makes the engine throw, and demands that the
 * validator name the problem first. It used to be a second list of the same
 * cards here, which could drift from the one that plays them; there is one list
 * now, and it is the one that plays them (review 3.5, second pass).
 */
import { describe, expect, it } from 'vitest';
import { type Card, type CardRules, PROBLEM_KINDS, problemsWith } from './index';

/** Not the game's numbers: a cap of 4 and two colours, written in clear. */
const RULES: CardRules = { colors: ['red', 'blue'], maxRange: 4, crystalCap: 10 };

/**
 * One card, judged: the list of problem NAMES it carries.
 *
 * ⚠️ **It was called `kinds` until story 4.10**, which gave that word to what a
 * piece is — so one line read `kinds({ …, unit: { kinds: [...] } })`, the same
 * word for two notions in the same breath *(review of story 4.10, minor 13)*.
 */
const problemNames = (card: unknown, rules: CardRules = RULES) =>
  problemsWith([card], rules).map((problem) => problem.is);
/** The same, sentences only. */
const says = (card: unknown, rules: CardRules = RULES) =>
  problemsWith([card], rules).map((problem) => problem.says);

/** A card that is right, to start from and to spoil one key at a time. */
const PIKEMAN: Card = {
  id: 'pikeman',
  cost: { generic: 2 },
  unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 }, speed: 2 },
};
const BOLT: Card = {
  id: 'bolt',
  cost: { red: 1 },
  spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }], effects: [{ does: 'kill', what: 0 }] },
};

describe('the names a problem can have', () => {
  it('are these twenty-three, and no others', () => {
    // Written in clear: a name lost from the list turns this red.
    expect([...PROBLEM_KINDS]).toEqual([
      'unknownKey',
      'missingKey',
      'wrongType',
      'unknownWord',
      'sameIdTwice',
      'badId',
      'doesNothing',
      'badCost',
      'unknownCostColor',
      'rangeTooFar',
      'reachesNothing',
      'cannotMove',
      'noSuchChoice',
      'nothingToSummon',
      'holdsNoTurn',
      'wrongKindOfChoice',
      'givesNothing',
      'mayBeTaken',
      'mayCarryNothing',
      'mayShelter',
      'bringsNobody',
      'bringsInCircles',
      'bringsNothing',
    ]);
  });
});

describe('a list that is right', () => {
  it('has no problem at all', () => {
    expect(problemsWith([PIKEMAN, BOLT], RULES)).toEqual([]);
  });

  it('is right for the cards of every story so far', () => {
    // One of each shape a card takes: a body, a creature that reaches nothing, a
    // spell with two choices, one that holds, one that grounds, one that gives.
    const every: readonly Card[] = [
      { id: 'pavise', cost: { generic: 2 }, unit: { kinds: ['melee'] } },
      { id: 'banneret', cost: { generic: 3 }, unit: { kinds: ['melee'], gives: { speed: 1 } } },
      { id: 'jester', cost: { generic: 2 }, unit: { kinds: ['melee'], gives: { crystalsIfHeroStayed: 1 } } },
      { id: 'rider', cost: { generic: 4 }, unit: { kinds: ['melee'], coverage: { shape: 'star', range: 1 }, speed: 3, moves: 'line' } },
      { id: 'scout', cost: { generic: 2 }, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 }, speed: 4, controlsNothingAfterMoving: true } },
      { id: 'escort', cost: { generic: 3 }, unit: { kinds: ['melee'], coverage: { shape: 'star', range: 1 }, speed: 1, followsHero: true, letsHeroThrough: true } },
      { id: 'ogre', cost: { generic: 5 }, unit: { kinds: ['melee'], coverage: { shape: 'star', range: 1 }, armor: 1 } },
      {
        id: 'force-wall',
        cost: { generic: 2 },
        spell: {
          choices: [
            { what: 'unit', whose: 'friend' },
            { what: 'square', from: 0, range: 1, must: ['empty'] },
          ],
          effects: [
            { does: 'ground', where: 1, ground: { blocksMovement: 'everybody', blocksSight: true } },
            { does: 'hold', change: { does: 'unground' }, on: 1, turns: 2 },
          ],
        },
      },
      {
        id: 'hunters-eye',
        cost: { generic: 2 },
        spell: {
          choices: [{ what: 'unit', whose: 'friend' }],
          effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 1 }],
        },
      },
      {
        id: 'second-wind',
        cost: { generic: 1 },
        spell: {
          choices: [{ what: 'unit', whose: 'friend', range: 4 }],
          effects: [
            { does: 'face', who: 0 },
            { does: 'giveActivation', to: 0, count: 1 },
          ],
        },
      },
      {
        id: 'blink',
        cost: { generic: 2 },
        spell: {
          choices: [{ what: 'square', range: 3, must: ['empty', 'uncontrolled'] }],
          effects: [{ does: 'teleport', who: 'hero', to: 0 }],
        },
      },
      {
        id: 'swap',
        cost: { generic: 2 },
        spell: {
          choices: [
            { what: 'unit', whose: 'friend' },
            { what: 'unit', whose: 'friend' },
          ],
          effects: [{ does: 'swapPlaces', a: 0, b: 1 }],
        },
      },
      {
        id: 'push-back',
        cost: { generic: 1 },
        spell: { choices: [{ what: 'unit', whose: 'enemy', range: 4, sight: true }], effects: [{ does: 'push', who: 0 }] },
      },
    ];

    expect(problemsWith(every, RULES)).toEqual([]);
  });
});

describe('the card itself', () => {
  it('refuses two cards of the same id', () => {
    expect(problemsWith([PIKEMAN, PIKEMAN], RULES)).toEqual([
      { card: 'pikeman', is: 'sameIdTwice', says: 'two cards share this id' },
    ]);
  });

  it('refuses an id that is not lowercase English words', () => {
    expect(problemNames({ ...PIKEMAN, id: 'Piquier' })).toEqual(['badId']);
    expect(problemNames({ ...PIKEMAN, id: 'hunters_eye' })).toEqual(['badId']);
    expect(problemNames({ ...PIKEMAN, id: '' })).toEqual(['badId']);
  });

  it('refuses a card that neither prints a unit nor does anything', () => {
    expect(says({ id: 'ghost', cost: { generic: 1 } })).toEqual(['neither prints a unit nor does anything']);
  });

  it('refuses a cost of nothing, of zero, or of more than the crystals allow', () => {
    expect(says({ ...PIKEMAN, cost: {} })).toEqual(['its cost is empty']);
    expect(says({ ...PIKEMAN, cost: { generic: 0 } })).toEqual(['it costs 0: a card costs 1 to 10']);
    expect(says({ ...PIKEMAN, cost: { generic: 11 } })).toEqual(['it costs 11: a card costs 1 to 10']);
    // Several colours add up to the one scale.
    expect(problemNames({ ...PIKEMAN, cost: { red: 6, blue: 5 } })).toEqual(['badCost']);
  });

  it('reads the dearest price off the crystal cap, and nowhere else', () => {
    // The scale of prices runs to where the crystals stop (PRD 6.3): one setting,
    // not a number written in the engine (review 3.5).
    const shallow: CardRules = { ...RULES, crystalCap: 4 };

    expect(says({ ...PIKEMAN, cost: { generic: 5 } }, shallow)).toEqual(['it costs 5: a card costs 1 to 4']);
    expect(problemNames({ ...PIKEMAN, cost: { generic: 4 } }, shallow)).toEqual([]);
    // And a deeper cap lets a dearer card through.
    expect(problemNames({ ...PIKEMAN, cost: { generic: 15 } }, { ...RULES, crystalCap: 15 })).toEqual([]);
  });

  it('refuses a colour the rules do not list', () => {
    expect(says({ ...PIKEMAN, cost: { pink: 2 } })).toEqual(['no such colour: pink']);
    // `generic` is always allowed, whatever the rules say.
    expect(problemNames({ ...PIKEMAN, cost: { generic: 2 } })).toEqual([]);
  });
});

describe('the unit a card prints', () => {
  it('refuses a range above what the rules allow', () => {
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'ray', range: 6 } } })).toEqual([
      'range 6 exceeds the 4 the rules allow',
    ]);
  });

  it('allows any range when the rules set no cap', () => {
    const uncapped: CardRules = { colors: ['red', 'blue'], crystalCap: 10 };
    expect(problemNames({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'ray', range: 8 } } }, uncapped)).toEqual([]);
    // And the same card is refused as soon as a cap is written down.
    expect(problemNames({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'ray', range: 8 } } }, { ...RULES, maxRange: 6 })).toEqual([
      'rangeTooFar',
    ]);
  });

  it('refuses a range of nothing on a shape that reaches something', () => {
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 0 } } })).toEqual([
      'a range of nothing: the shape for that is `nothing`',
    ]);
    // The word for reaching nothing is allowed to reach nothing.
    expect(problemNames({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'nothing', range: 0 } } })).toEqual([]);
  });

  it('refuses a unit that goes in a line and walks nowhere', () => {
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], moves: 'line' } })).toEqual(['it goes in a line, and walks nowhere']);
  });
});

describe('the spell a card carries', () => {
  it('refuses an effect that names a choice which is not there', () => {
    const wrong = { ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'kill', what: 1 }] } };

    expect(says(wrong)).toEqual(['it names choice 1, and there is none']);
  });

  it('refuses a spell with no effect at all', () => {
    expect(says({ ...BOLT, spell: { choices: [], effects: [] } })).toEqual(['its spell does nothing']);
  });

  it('refuses killing, pushing or turning a square', () => {
    const square = { what: 'square' } as const;
    expect(problemNames({ ...BOLT, spell: { choices: [square], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongKindOfChoice',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [square], effects: [{ does: 'push', who: 0 }] } })).toEqual([
      'wrongKindOfChoice',
    ]);
    expect(
      problemNames({ ...BOLT, spell: { choices: [square], effects: [{ does: 'face', who: 0 }] } }),
    ).toEqual(['wrongKindOfChoice']);
  });

  it('refuses summoning on a unit, and grounding on a unit', () => {
    const unit = { what: 'unit' } as const;
    expect(problemNames({ ...PIKEMAN, spell: { choices: [unit], effects: [{ does: 'summon', where: 0 }] } })).toContain(
      'wrongKindOfChoice',
    );
  });

  it('refuses putting something down where something may already be', () => {
    /**
     * Three errors of the board itself went through `play()` on cards the
     * validator accepted: a unit summoned where a unit stands, a hero teleported
     * onto somebody, ground that bars a camp laid over one of its units. A choice
     * that puts something down has to ask for an **empty** square (review 3.5).
     */
    const open = { what: 'square' } as const;
    const empty = { what: 'square', must: ['empty'] } as const;
    const says1 = (effect: unknown, choice: unknown = open) =>
      says({ id: 'careless', cost: { generic: 1 }, unit: { kinds: ['melee'] }, spell: { choices: [choice], effects: [effect] } });

    expect(says1({ does: 'summon', where: 0 })).toEqual(['its `where` needs a choice that asks for an empty square']);
    expect(says1({ does: 'teleport', who: 'hero', to: 0 })).toEqual([
      'its `to` needs a choice that asks for an empty square',
    ]);
    expect(says1({ does: 'ground', where: 0, ground: { blocksMovement: 'everybody' } })).toEqual([
      'its `where` needs a choice that asks for an empty square',
    ]);

    // A `must` that is not a list at all has already been said to be one; the
    // square is still one that may be taken.
    expect(says1({ does: 'summon', where: 0 }, { what: 'square', must: 'empty' })).toEqual([
      'a `must` is a list',
      'its `where` needs a choice that asks for an empty square',
    ]);
    // And when the choice itself is not there, nothing more is guessed from it.
    expect(says1({ does: 'summon', where: 3 }, empty)).toEqual(['it names choice 3, and there is none']);

    // Asked for empty, all three are right — and ground that bars nobody may be
    // laid anywhere: a watchtower goes under a unit.
    expect(says1({ does: 'summon', where: 0 }, empty)).toEqual([]);
    expect(says1({ does: 'teleport', who: 'hero', to: 0 }, empty)).toEqual([]);
    expect(says1({ does: 'ground', where: 0, ground: { rangeBonus: 2 } })).toEqual([]);
  });

  it('refuses razing a square that may carry nothing', () => {
    /**
     * Razing bare ground would cost a crystal and do nothing, in silence. So
     * the card has to ask for a square that **carries terrain** (3.9), the way
     * the card that lays a snare has to ask for one hiding no object.
     */
    const razes = (choice: unknown) =>
      says({ id: 'careless', cost: { generic: 1 }, spell: { choices: [choice], effects: [{ does: 'raze', where: 0 }] } });

    expect(razes({ what: 'square' })).toEqual([
      'its `where` needs a choice that asks for a square carrying terrain',
    ]);
    // Asking for an empty square is not the same question at all.
    expect(razes({ what: 'square', must: ['empty'] })).toEqual([
      'its `where` needs a choice that asks for a square carrying terrain',
    ]);
    // A unit is not a square, and it carries no ground either: both are said.
    expect(razes({ what: 'unit', whose: 'enemy' })).toEqual([
      'its `where` needs a choice that aims at a square',
      'its `where` needs a choice that asks for a square carrying terrain',
    ]);
    // And asked for ground, it is right.
    expect(razes({ what: 'square', must: ['hasGround'] })).toEqual([]);
  });

  it('names that problem `mayCarryNothing`, and not the one about an empty square', () => {
    /**
     * ⚠️ **The tests of this file read `says`, never `is`** — so swapping one
     * problem's name for another's killed nothing, and `mayCarryNothing` was
     * proven by no assertion at all (major, second review of 3.9). The names are
     * what the engine's callers hold on to; the sentence is only for printing.
     */
    const raze = { id: 'careless', cost: { generic: 1 }, spell: { choices: [{ what: 'square' }], effects: [{ does: 'raze', where: 0 }] } };
    const summon = { id: 'careless', cost: { generic: 1 }, unit: { kinds: ['melee'] }, spell: { choices: [{ what: 'square' }], effects: [{ does: 'summon', where: 0 }] } };

    expect(problemNames(raze)).toEqual(['mayCarryNothing']);
    // Its neighbour, which asks for an empty square, keeps its own name.
    expect(problemNames(summon)).toEqual(['mayBeTaken']);
  });

  it('refuses a raze that names no choice, or a key it has no business with', () => {
    const raze = (effect: unknown) =>
      says({
        id: 'careless',
        cost: { generic: 1 },
        spell: { choices: [{ what: 'square', must: ['hasGround'] }], effects: [effect] },
      });

    expect(raze({ does: 'raze' })).toEqual(['its `where` is the number of a choice']);
    expect(raze({ does: 'raze', where: 3 })).toEqual(['it names choice 3, and there is none']);
    expect(raze({ does: 'raze', where: 0, ground: {} })).toEqual(['no such key: ground']);
  });

  it('refuses a ground whose values are not what a ground is made of', () => {
    // The cousin of the NaN of range, and the one still open: keys were read,
    // values were not (review 3.5, second pass).
    const lay = (ground: unknown) =>
      says({
        id: 'careless',
        cost: { generic: 1 },
        spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'ground', where: 0, ground }] },
      });

    expect(lay({ blocksMovement: 'sometimes' })).toEqual(['no such way of barring: sometimes']);
    expect(lay({ blocksSight: 'yes' })).toEqual(['its blocksSight is not yes or no']);
    expect(lay({ moveCost: 'two' })).toEqual(['its moveCost is not a whole number']);
    expect(lay({ rangeBonus: '1' })).toEqual(['its rangeBonus is not a whole number']);
    expect(lay({ blocksMovement: 'nobody', blocksSight: true, moveCost: 2, rangeBonus: 1 })).toEqual([]);
  });

  it('refuses offering no activation at all', () => {
    const none = { ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'giveActivation', to: 0, count: 0 }] } };

    expect(says(none)).toEqual(['it offers 0 activations']);
  });

  it('refuses a direction written on the card: it is the action that carries one', () => {
    // Until 3.8 the card printed its own direction, so Second Wind always turned
    // east. The key is gone, and writing it is now an unknown key — not a bad
    // direction, which the card can no longer get wrong.
    const written = { ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'face', who: 0, facing: 'n' }] } };

    expect(says(written)).toEqual(['no such key: facing']);
  });

  it('refuses a power that turns a shooter: `usePower` carries no direction', () => {
    const power = {
      id: 'turner',
      cost: { generic: 1 },
      unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 }, power: { choices: [{ what: 'unit' }], effects: [{ does: 'face', who: 0 }] } },
    };

    expect(says(power)).toEqual(['only a spell turns a shooter: a power carries no direction']);
  });

  it('refuses a card that would want two directions: one shooter down, one turned', () => {
    const both = {
      id: 'two-ways',
      cost: { generic: 1 },
      unit: { kinds: ['melee'], coverage: { shape: 'ray', range: 2 } },
      spell: { choices: [{ what: 'square', must: ['empty'] }, { what: 'unit' }], effects: [{ does: 'summon', where: 0 }, { does: 'face', who: 1 }] },
    };

    expect(says(both)).toEqual(['it asks for two directions: it puts a shooter down and turns one']);
  });

  it('accepts a card that puts a shooter down without turning anybody', () => {
    const down = {
      id: 'one-way',
      cost: { generic: 1 },
      unit: { kinds: ['melee'], coverage: { shape: 'ray', range: 2 } },
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
    };

    expect(says(down)).toEqual([]);
  });

  it('refuses teleporting anybody but the hero', () => {
    const wrong = {
      ...BOLT,
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'teleport', who: 0, to: 0 }] },
    };

    expect(says(wrong)).toEqual(['only `hero` teleports, not 0']);
  });

  it('refuses grounding with no ground', () => {
    const wrong = { ...BOLT, spell: { choices: [{ what: 'square' }], effects: [{ does: 'ground', where: 0 }] } };

    expect(says(wrong)).toEqual(['it grounds, and says no ground']);
  });

  it('refuses holding for no hand-over, and holding a change nobody knows', () => {
    const choices = [{ what: 'unit' }];
    expect(
      says({ ...BOLT, spell: { choices, effects: [{ does: 'hold', change: { does: 'range', by: 1 }, on: 0, turns: 0 }] } }),
    ).toEqual(['it holds for 0 hand-overs']);
    expect(
      says({ ...BOLT, spell: { choices, effects: [{ does: 'hold', change: { does: 'burn' }, on: 0, turns: 1 }] } }),
    ).toEqual(['no such change: burn']);
  });

  it('refuses giving range to a square', () => {
    const wrong = {
      ...BOLT,
      spell: {
        choices: [{ what: 'square' }],
        effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 1 }],
      },
    };

    expect(problemNames(wrong)).toEqual(['wrongKindOfChoice']);
    // The same change written on a unit is right.
    expect(problemNames({ ...wrong, spell: { ...wrong.spell, choices: [{ what: 'unit' }] } })).toEqual([]);
  });
});

describe('the shape of the file — what an import never checks', () => {
  it('refuses a key nobody knows, at all nine depths', () => {
    const one = { what: 'unit' } as const;
    // The card, the unit, the coverage, what it gives — four.
    expect(says({ ...PIKEMAN, portee: 4 })).toEqual(['no such key: portee']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], ...PIKEMAN.unit, vitesse: 2 } })).toEqual(['no such key: vitesse']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1, forme: 'x' } } })).toEqual([
      'no such key: forme',
    ]);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], gives: { vitesse: 1 } } })).toEqual(['no such key: vitesse']);
    // The spell, a choice, an effect — three more.
    expect(says({ ...BOLT, spell: { ...BOLT.spell, sorts: [] } })).toEqual(['no such key: sorts']);
    expect(says({ ...BOLT, spell: { choices: [{ ...one, camp: 'lower' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'no such key: camp',
    ]);
    expect(says({ ...BOLT, spell: { choices: [one], effects: [{ does: 'kill', what: 0, twice: true }] } })).toEqual([
      'no such key: twice',
    ]);
    // The ground a card lays, and the change it holds — the last two.
    expect(
      says({
        ...BOLT,
        spell: {
          choices: [{ what: 'square' }],
          effects: [{ does: 'ground', where: 0, ground: { blocksSght: true } }],
        },
      }),
    ).toEqual(['no such key: blocksSght']);
    expect(
      says({
        ...BOLT,
        spell: { choices: [one], effects: [{ does: 'hold', change: { does: 'cannotAct', by: 2 }, on: 0, turns: 1 }] },
      }),
    ).toEqual(['no such key: by']);
  });

  it('refuses what a piece gives when it is not a whole number, or not an object', () => {
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], gives: { speed: 'one' } } })).toEqual(['its speed is not a whole number']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], gives: 'a square' } })).toEqual(['its gives is not an object']);
    expect(problemNames({ ...PIKEMAN, unit: { kinds: ['melee'], gives: { crystalsIfHeroStayed: 1 } } })).toEqual([]);
  });

  /**
   * **The damage of a blow** (4.6) — two at least. One is what every blow takes
   * without printing it, so `damage: 1` is a card writing a rule it does not
   * change; `damage: 0` is a piece that strikes and takes nothing.
   */
  it('refuses damage below two, and anything that is not a whole number', () => {
    const tree = (damage: unknown) => ({ ...PIKEMAN, unit: { kinds: ['melee'], ...PIKEMAN.unit, damage } });

    expect(says(tree(1))).toEqual([
      'its blow takes 1 tokens of armour: one is what every blow takes, and is printed by printing nothing',
    ]);
    expect(problemNames(tree(1))).toEqual(['givesNothing']);
    expect(problemNames(tree(0))).toEqual(['givesNothing']);
    expect(problemNames(tree(-2))).toEqual(['givesNothing']);
    expect(says(tree(1.5))).toEqual(['its damage is not a whole number']);
    expect(says(tree('three'))).toEqual(['its damage is not a whole number']);
    // And three is right, which is what the Tree prints.
    expect(problemNames(tree(3))).toEqual([]);
  });

  /**
   * **The name has to BE a name** (4.6, blocking 1 of pass 1) — and this is the
   * test that was missing.
   *
   * ⚠️ **Measured before it was written**: `card: 42` printed **zero**
   * problems and broke the match. Five shapes over — a number, `null`, an
   * object, a list and a boolean — all five passed, because the two checks that
   * read the key both looked past its **form**.
   */
  it('refuses a named card that is not named by words — five shapes, on BOTH effects', () => {
    // ⚠️ **`summon` AND `raise`**, and the second is the one that matters:
    // `raise` is the only effect a real card of the repository uses with
    // `card` — the Awaken names the Tree. The first version of this test only
    // played `summon`, so the branch that **serves** was left bare while the
    // one no card uses was covered *(major 15 of pass 2)*.
    const namer = (does: 'summon' | 'raise', card: unknown) => ({
      id: 'namer',
      cost: { generic: 1 },
      brings: ['tree'],
      spell: {
        choices: [{ what: 'square', must: does === 'raise' ? ['empty', 'hasGround'] : ['empty'] }],
        effects: [{ does, where: 0, card }],
      },
    });
    const tree = { id: 'tree', cost: { generic: 1 }, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 } } };
    const RULES_HERE = { colors: ['generic'], crystalCap: 10 };

    for (const does of ['summon', 'raise'] as const) {
      for (const bad of [42, null, { id: 'tree' }, ['tree'], true]) {
        expect(
          problemsWith([namer(does, bad), tree] as never, RULES_HERE as never).map((one) => one.says),
          `${does} ${JSON.stringify(bad)}`,
        ).toContain('the card whose unit it puts down is not named by words');
      }
      // And the control case: a real name passes, so the test says a form and
      // not a blanket refusal.
      expect(problemsWith([namer(does, 'tree'), tree] as never, RULES_HERE as never), does).toEqual([]);
    }
  });

  /**
   * **A card that names the card whose unit it puts down** (4.6) — three things
   * are owed, and each one has its own name. The Awaken names the Tree.
   */
  it('refuses a summon that names a card nobody holds, prints no unit, or is not brought', () => {
    const namer = (extra: Record<string, unknown>) => ({
      id: 'namer',
      cost: { generic: 1 },
      spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0, card: 'tree' }] },
      ...extra,
    });

    // Nobody is called that — and it is not brought either, so two problems.
    expect(problemNames(namer({}))).toEqual(['bringsNobody', 'missingKey']);
    expect(says(namer({}))).toEqual([
      'it puts down tree, and no card is called that',
      'it puts down tree, and does not bring it',
    ]);

    // The card exists and is brought, but prints no unit: nothing to put down.
    const spell = { choices: [{ what: 'square' }], effects: [{ does: 'raze', where: 0 }] };
    expect(
      problemsWith([namer({ brings: ['tree'] }), { id: 'tree', cost: { red: 3 }, spell }], RULES).map((one) => one.is),
    ).toContain('nothingToSummon');

    // All three owed, all three paid.
    expect(
      problemsWith(
        [namer({ brings: ['tree'] }), { id: 'tree', cost: { red: 3 }, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 } } }],
        RULES,
      ),
    ).toEqual([]);
  });

  it('refuses a key nobody knows in each of the nine effects', () => {
    // Nine cases, nine lists of keys, and each one held by a test: removing the
    // check from any of them turns this red (review 3.5, finding 1).
    const square = { what: 'square' } as const;
    const unit = { what: 'unit' } as const;
    const spoiled: readonly [string, unknown, unknown][] = [
      ['summon', square, { does: 'summon', where: 0, ou: 1 }],
      ['ground', square, { does: 'ground', where: 0, ground: {}, ou: 1 }],
      ['kill', unit, { does: 'kill', what: 0, comment: 'x' }],
      ['teleport', square, { does: 'teleport', who: 'hero', to: 0, vers: 1 }],
      ['push', unit, { does: 'push', who: 0, ou: 1 }],
      ['swapPlaces', unit, { does: 'swapPlaces', a: 0, b: 0, c: 0 }],
      ['giveActivation', unit, { does: 'giveActivation', to: 0, count: 1, combien: 2 }],
      ['face', unit, { does: 'face', who: 0, vers: 'e' }],
      ['hold', unit, { does: 'hold', change: { does: 'cannotAct' }, on: 0, turns: 1, pendant: 2 }],
    ];

    for (const [word, choice, effect] of spoiled) {
      const card = { id: 'spoiled', cost: { generic: 1 }, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 } }, spell: { choices: [choice], effects: [effect] } };
      expect(problemNames(card), word).toContain('unknownKey');
    }
  });

  it('refuses a change that gives no number of range — the NaN that got through', () => {
    // Without `by`, the board came out with a range of NaN, in silence: no error,
    // no refusal, a corrupt position (review 3.5, finding 2).
    const wrong = {
      ...BOLT,
      spell: { choices: [{ what: 'unit' }], effects: [{ does: 'hold', change: { does: 'range' }, on: 0, turns: 1 }] },
    };

    expect(says(wrong)).toEqual(['it gives undefined of range']);
  });

  it('refuses a choice that counts from a choice not yet made', () => {
    // `from: 1` on the first choice: the engine throws `a choice counts from
    // choice 1, which has not been made` (review 3.5, finding 2).
    const wrong = {
      ...BOLT,
      spell: { choices: [{ what: 'unit', from: 1, range: 1 }], effects: [{ does: 'kill', what: 0 }] },
    };

    expect(says(wrong)).toEqual(['it counts from choice 1, which comes later']);
    // Counting from an earlier choice is right, and so is counting from the hero.
    expect(
      problemNames({
        ...BOLT,
        spell: {
          choices: [{ what: 'unit' }, { what: 'square', from: 0, range: 1 }],
          effects: [{ does: 'kill', what: 0 }],
        },
      }),
    ).toEqual([]);
  });

  it('refuses a key that has to be there and is not', () => {
    expect(says({ cost: { generic: 1 }, unit: { kinds: ['melee'] } })).toEqual(['no id']);
    expect(says({ id: 'nameless', unit: { kinds: ['melee'] } })).toEqual(['no cost']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { range: 1 } } })).toEqual(['its coverage has no shape']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'cross' } } })).toEqual(['its coverage has no range']);
    // And the effect that named a choice says so too: there is none to name.
    expect(problemNames({ ...BOLT, spell: { effects: [{ does: 'kill', what: 0 }] } })).toEqual(['missingKey', 'noSuchChoice']);
    expect(problemNames({ ...BOLT, spell: { choices: [] } })).toEqual(['missingKey']);
  });

  it('refuses a field of the wrong type', () => {
    expect(says({ ...PIKEMAN, id: 7 })).toEqual(['its id is not a word']);
    expect(says({ ...PIKEMAN, cost: 2 })).toEqual(['its cost is not an object']);
    expect(problemNames({ ...PIKEMAN, cost: { generic: 'two' } })).toEqual(['wrongType', 'badCost']);
    expect(says({ ...PIKEMAN, unit: 'a body' })).toEqual(['its unit is not an object']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], speed: 'two' } })).toEqual(['its speed is not a whole number']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], followsHero: 'yes' } })).toEqual(['its followsHero is not yes or no']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: '1' } } })).toEqual([
      'its range is not a whole number',
    ]);
    expect(says({ ...BOLT, spell: 'a spell' })).toEqual(['its spell is not an object']);
    expect(problemNames({ ...BOLT, spell: { choices: 'one', effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
      'noSuchChoice',
    ]);
  });

  it('refuses a word that is not in its list', () => {
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'disk', range: 1 } } })).toEqual(['no such shape: disk']);
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], moves: 'fly', speed: 1 } })).toEqual(['no such way of moving: fly']);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'wall' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit', whose: 'nobody' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit', role: 'boss' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'square', must: ['sunny'] }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
      'wrongKindOfChoice',
    ]);
    expect(says({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'burn', what: 0 }] } })).toEqual([
      'no such effect: burn',
    ]);
  });

  it('refuses a coverage, a list of effects, a choice or a change that is not one', () => {
    expect(says({ ...PIKEMAN, unit: { kinds: ['melee'], coverage: 'a cross' } })).toEqual(['its coverage is not an object']);
    expect(says({ ...BOLT, spell: { choices: [], effects: 'kill' } })).toEqual(['its effects are not a list']);
    expect(problemNames({ ...BOLT, spell: { choices: [{}], effects: [{ does: 'kill', what: 0 }] } })).toEqual(['missingKey']);
    expect(
      says({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'hold', change: 'range', on: 0, turns: 1 }] } }),
    ).toEqual(['no such change: undefined']); // a change is an object, `"range"` is a word
  });

  it('refuses what is not a card, and what is not a list of them', () => {
    expect(problemsWith('a card', RULES)).toEqual([
      { card: '', is: 'wrongType', says: 'cards are a list, and this is not one' },
    ]);
    expect(problemsWith([7], RULES)).toEqual([{ card: 'card 1', is: 'wrongType', says: 'card 1 is not an object' }]);
    expect(problemNames({ ...BOLT, spell: { choices: [7], effects: [{ does: 'kill', what: 0 }] } })).toEqual(['wrongType']);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [7] } })).toEqual(['wrongType']);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{}] } })).toEqual(['missingKey']);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit', must: 'empty' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit', from: 'friend' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit', range: '4' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit', sight: 'yes' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(problemNames({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'kill', what: 'first' }] } })).toEqual([
      'wrongType',
    ]);
  });
});

describe('several problems at once', () => {
  it('gives them all, card by card, in order', () => {
    const three = [
      { ...PIKEMAN, unit: { kinds: ['melee'], coverage: { shape: 'ray', range: 6 } } },
      {
        id: 'ghost-summon',
        cost: { generic: 1 },
        spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'summon', where: 0 }] },
      },
      { ...BOLT, id: 'watchtower', cost: { generic: 0 } },
    ];

    expect(problemsWith(three, RULES)).toEqual([
      { card: 'pikeman', is: 'rangeTooFar', says: 'range 6 exceeds the 4 the rules allow' },
      { card: 'ghost-summon', is: 'nothingToSummon', says: 'it summons, and prints no unit' },
      { card: 'watchtower', is: 'badCost', says: 'it costs 0: a card costs 1 to 10' },
    ]);
  });
});

describe('the case object a card lays', () => {
  it('refuses a card whose id is the word of a case object', () => {
    // The notation tells an object from a unit by its word: `b3:killer@lower`
    // against `b3:archer@lower`. A card called `killer` would read back as an
    // object, and the position would be wrong with nothing to say so (3.8).
    const named = { id: 'killer', cost: { generic: 1 }, unit: { kinds: ['melee'], coverage: { shape: 'cross', range: 1 } } };

    expect(says(named)).toEqual(['killer is the word of a case object: no card carries it']);
  });

  it('refuses a word no case object carries', () => {
    const wrong = {
      id: 'bad-snare',
      cost: { generic: 1 },
      spell: {
        choices: [{ what: 'square', must: ['empty', 'protectsNobody'] }],
        effects: [{ does: 'lay', where: 0, item: 'paralyses' }],
      },
    };

    expect(says(wrong)).toEqual(['no such case object: paralyses']);
  });

  /**
   * **`hidden` is yes or no, and nothing else** (3.14, review blocker).
   *
   * The engine compares it to `true`, so anything else lays a **visible**
   * object: the card would say hidden and the game would show it, in silence.
   * Every other boolean a card prints is checked; this one was not.
   */
  it('refuses a `hidden` that is not yes or no', () => {
    const laying = (hidden: unknown) => ({
      id: 'snare',
      cost: { generic: 1 },
      spell: {
        choices: [{ what: 'square', must: ['empty', 'protectsNobody'] }],
        effects: [{ does: 'lay', where: 0, item: 'killer', hidden }],
      },
    });

    expect(problemNames(laying(true))).toEqual([]);
    expect(problemNames(laying(false))).toEqual([]);
    expect(says(laying('oui'))).toEqual(['its hidden is not yes or no']);
    expect(problemNames(laying(1))).toEqual(['wrongType']);
    expect(problemNames(laying(null))).toEqual(['wrongType']);
  });

  it('refuses a `lay` whose `where` aims at a unit, and one with a key too many', () => {
    const atAUnit = {
      id: 'misaimed',
      cost: { generic: 1 },
      spell: { choices: [{ what: 'unit' }], effects: [{ does: 'lay', where: 0, item: 'killer' }] },
    };
    // A unit is not a square, and it shelters nobody either: both are said.
    expect(says(atAUnit)).toEqual([
      'its `where` needs a choice that aims at a square',
      'its `where` needs a choice that asks for a square sheltering nobody',
    ]);

    // And when the choice is not there at all, nothing more is guessed from it.
    const nowhere = {
      id: 'misaimed',
      cost: { generic: 1 },
      spell: { choices: [{ what: 'square', must: ['protectsNobody'] }], effects: [{ does: 'lay', where: 3, item: 'killer' }] },
    };
    expect(says(nowhere)).toEqual(['it names choice 3, and there is none']);

    const extra = {
      id: 'wordy',
      cost: { generic: 1 },
      spell: { choices: [{ what: 'square' }], effects: [{ does: 'lay', where: 0, item: 'killer', side: 'lower' }] },
    };
    expect(says(extra)).toContain('no such key: side');
  });

  it('reads what a piece listens for, and refuses what is not one', () => {
    const listening = (triggers: unknown) => ({ ...PIKEMAN, unit: { kinds: ['melee'], ...PIKEMAN.unit, triggers } });
    const rattle = {
      when: 'killed',
      does: { choices: [{ what: 'square', from: 'event', range: 0 }], effects: [{ does: 'ground', where: 0, ground: {} }] },
    };

    expect(says(listening([rattle]))).toEqual([]);
    expect(says(listening('killed'))).toEqual(['its triggers are not a list']);
    expect(says(listening(['killed']))).toEqual(['a trigger is not an object']);
    expect(says(listening([{ ...rattle, when: undefined }]))).toEqual(['a trigger says no `when`']);
    expect(says(listening([{ ...rattle, when: 'grounded' }]))).toEqual(['no such thing to listen for: grounded']);
    expect(says(listening([{ ...rattle, does: undefined }]))).toEqual(['a trigger says no `does`']);
    expect(says(listening([{ ...rattle, hears: 'everything' }]))).toEqual(['no such key: hears']);
  });

  it('refuses a trigger with no choice at all', () => {
    // Its first choice is what it listens for, and every effect names a choice
    // by its number: one with none would hand its effect a square that does not
    // exist. Nothing a trigger may do asks for no choice.
    const deaf = {
      ...PIKEMAN,
      unit: {
        kinds: ['melee'],
        ...PIKEMAN.unit,
        triggers: [{ when: 'killed', does: { choices: [], effects: [{ does: 'ground', where: 0, ground: {} }] } }],
      },
    };

    expect(says(deaf)).toEqual([
      'it names choice 0, and there is none',
      'a trigger with no choice hears nothing: its first choice is what it listens for',
    ]);
  });

  it('takes a `within` of zero or more, or none at all', () => {
    const listening = (within: unknown) => ({
      ...PIKEMAN,
      unit: {
        kinds: ['melee'],
        ...PIKEMAN.unit,
        triggers: [
          {
            when: 'killed',
            within,
            does: { choices: [{ what: 'square', from: 'event', range: 0 }], effects: [{ does: 'ground', where: 0, ground: {} }] },
          },
        ],
      },
    });

    // Zero is its own square, which is the snare. Left out, the whole board.
    expect(says(listening(0))).toEqual([]);
    expect(says(listening(undefined))).toEqual([]);
    for (const wrong of [-1, 1.5, 'near'] as const) {
      expect(says(listening(wrong)), String(wrong)).toEqual([
        `a \`within\` is a whole number, zero or more: ${String(wrong)}`,
      ]);
    }
  });

  it('lets only a trigger count from the event, and only a power throw a card', () => {
    // Three kinds of spell, and each word belongs to one of them (3.10). The
    // engine would break the match rather than answer, so the card is refused.
    const spelled = {
      id: 'wrong-from',
      cost: { generic: 1 },
      spell: { choices: [{ what: 'unit', from: 'event', range: 1 }], effects: [{ does: 'kill', what: 0 }] },
    };
    expect(says(spelled)).toEqual(['only a trigger counts from `event`: nothing else has an event to count from']);

    const powered = {
      ...PIKEMAN,
      unit: {
        kinds: ['melee'],
        ...PIKEMAN.unit,
        power: { choices: [{ what: 'unit', from: 'event', range: 1 }], effects: [{ does: 'kill', what: 0 }] },
      },
    };
    expect(says(powered)).toEqual(['only a trigger counts from `event`: nothing else has an event to count from']);

    // And a trigger may count from itself, like a power — the piece that carries
    // it is standing right there.
    const itself = {
      ...PIKEMAN,
      unit: {
        kinds: ['melee'],
        ...PIKEMAN.unit,
        triggers: [
          {
            when: 'killed',
            does: {
              choices: [{ what: 'square', from: 'self', range: 1, must: ['empty'] }],
              effects: [{ does: 'ground', where: 0, ground: {} }],
            },
          },
        ],
      },
    };
    expect(says(itself)).toEqual([]);
  });

  it('refuses a trigger that would turn a shooter or throw a card away', () => {
    // Neither carries a direction, and neither is ever asked at the draw: the
    // sentence names which of the three kinds it is.
    const turning = {
      ...PIKEMAN,
      unit: {
        kinds: ['melee'],
        ...PIKEMAN.unit,
        triggers: [
          {
            when: 'killed',
            does: { choices: [{ what: 'unit', from: 'event', range: 0 }], effects: [{ does: 'face', who: 0 }] },
          },
        ],
      },
    };
    expect(says(turning)).toEqual(['only a spell turns a shooter: a trigger carries no direction']);

    const throwing = {
      ...PIKEMAN,
      unit: { kinds: ['melee'], ...PIKEMAN.unit, triggers: [{ when: 'turnBegan', does: { choices: [], effects: [{ does: 'discard' }] } }] },
    };
    // Two things wrong with it: the word belongs to a power, and `discard` is
    // the one effect that names no choice — which a trigger may not do either.
    expect(says(throwing)).toEqual([
      'only a power throws a card away: a trigger is never asked',
      'a trigger with no choice hears nothing: its first choice is what it listens for',
    ]);
  });

  it('accepts the snare as the repository writes it', () => {
    const snare = {
      id: 'snare',
      cost: { white: 2 },
      spell: {
        // `protectsNobody` since 3.9: a snare in a fortress would kill whoever
        // came to shelter there, which is the one thing a shelter is for.
        choices: [{ what: 'square', must: ['empty', 'homeZone', 'hidesNothing', 'protectsNobody'] }],
        effects: [{ does: 'lay', where: 0, item: 'killer' }],
      },
    };

    expect(says(snare, { colors: ['white'], crystalCap: 10 })).toEqual([]);
  });
});

/**
 * **A zone, judged** (3.11). Written here rather than next to the spell that
 * resolves it: what these tests read is `problemsWith`, and a test belongs
 * beside what it tests *(moved on the 2026-10-12, after a review said so)*.
 */
describe('what the validator refuses', () => {
  const judged = (effect: unknown, choices: unknown = [{ what: 'unit', whose: 'friend', range: 2 }], unit?: object) =>
    problemsWith(
      [{ id: 'wrong', cost: { generic: 1 }, ...(unit === undefined ? {} : { unit }), spell: { choices, effects: [effect] } }],
      // `maxRange` is handed in too: a zone obeys the same cap as a printed
      // range, and without it nothing here could show that.
      RULES,
    ).map((problem) => problem.says);
  /** A card that summons has to print the unit it puts down, zone or no zone. */
  const PRINTS_A_UNIT = { kinds: ['melee'], coverage: { shape: 'cross', range: 1 } };

  it('a token of nothing', () => {
    expect(judged({ does: 'armor', to: 0, count: 0 })).toEqual(['it gives 0 tokens of armour']);
  });

  it('armour given to a choice of SQUARES', () => {
    expect(judged({ does: 'armor', to: 0, count: 1 }, [{ what: 'square', range: 2 }])).toEqual([
      'its `to` needs a choice that aims at a unit',
    ]);
  });

  it('a zone of squares on a card that gives armour', () => {
    // A zone of squares would hand the effect nine empty squares and give
    // nothing. And the sentence names the **zone**, not the choice: with a
    // zone, the choice is only the centre.
    expect(judged({ does: 'armor', to: 0, count: 1, zone: { what: 'square', shape: 'star', range: 1 } })).toEqual([
      'its zone touches squares, and its `to` needs units',
    ]);
  });

  it('a choice that does not exist — ZONE OR NO ZONE', () => {
    // **The blocker of the first review.** With a zone, `aims` answered about
    // the zone and then left, skipping the two checks that matter most: an
    // effect names a choice **by its number**, and the engine then reads that
    // number. A card that armoured with `to: 7` and printed one choice passed
    // the validator, `check-cards` said « no problem », and the match **broke
    // in play** — `not a square: undefined`.
    const zone = { what: 'unit', whose: 'friend', shape: 'star', range: 1 };
    expect(judged({ does: 'armor', to: 7, count: 1, zone }, [{ what: 'square' }])).toContain(
      'it names choice 7, and there is none',
    );
    expect(judged({ does: 'armor', to: 'first', count: 1, zone }, [{ what: 'square' }])).toContain(
      'its `to` is the number of a choice',
    );
    // And the same hole was open on the three other effects that take a zone.
    const squares = { what: 'square', shape: 'star', range: 1 };
    expect(judged({ does: 'ground', where: 9, ground: {}, zone: squares }, [{ what: 'square' }])).toContain(
      'it names choice 9, and there is none',
    );
    expect(
      judged({ does: 'raze', where: 9, zone: { ...squares, must: ['hasGround'] } }, [{ what: 'square' }]),
    ).toContain('it names choice 9, and there is none');
    expect(
      judged({ does: 'summon', where: 9, zone: { ...squares, must: ['empty'] } }, [{ what: 'square' }], PRINTS_A_UNIT),
    ).toContain('it names choice 9, and there is none');
  });

  it('a zone of units on a card that lays ground — and the other way round', () => {
    // Both ways the sentence names the zone, and both ways it says which of
    // the two the effect wanted.
    expect(
      judged({ does: 'ground', where: 0, ground: {}, zone: { what: 'unit', shape: 'star', range: 1 } }, [
        { what: 'square', range: 2 },
      ]),
    ).toEqual(['its zone touches units, and its `where` needs squares']);
  });

  it('a zone that puts something down without asking for an empty square', () => {
    // **With a zone, the zone is what has to ask** — the choice is only the
    // centre, and the effect never touches it on its own. The Awaken of the
    // Druid is exactly this card: it raises a creature on every square of a
    // zone, so the **zone** must ask for an empty one.
    const summoning = { does: 'summon', where: 0, zone: { what: 'square', shape: 'star', range: 1 } };
    expect(judged(summoning, [{ what: 'square', must: ['empty'] }], PRINTS_A_UNIT)).toEqual([
      'its `where` needs a choice that asks for an empty square',
    ]);
    // And with the condition on the zone, the same card is accepted.
    expect(
      judged(
        { ...summoning, zone: { what: 'square', must: ['empty'], shape: 'star', range: 1 } },
        [{ what: 'square' }],
        PRINTS_A_UNIT,
      ),
    ).toEqual([]);
  });

  it('a zone that lays barring ground without asking for an empty square', () => {
    const walls = {
      does: 'ground',
      where: 0,
      ground: { blocksMovement: 'everybody' },
      zone: { what: 'square', shape: 'star', range: 1 },
    };
    expect(judged(walls, [{ what: 'square', must: ['empty'] }])).toEqual([
      'its `where` needs a choice that asks for an empty square',
    ]);
  });

  it('a zone that destroys terrain without asking for a square carrying any', () => {
    // The fire of a Mage, burning several woods at once: the **zone** has to
    // ask for terrain, or the card would spend a crystal on bare squares.
    const fire = { does: 'raze', where: 0, zone: { what: 'square', shape: 'star', range: 1 } };
    expect(judged(fire, [{ what: 'square', must: ['hasGround'] }])).toEqual([
      'its `where` needs a choice that asks for a square carrying terrain',
    ]);
    expect(
      judged({ ...fire, zone: { what: 'square', must: ['hasGround'], shape: 'star', range: 1 } }, [{ what: 'square' }]),
    ).toEqual([]);
  });

  it('a zone whose shape would need a direction', () => {
    expect(judged({ does: 'armor', to: 0, count: 1, zone: { what: 'unit', shape: 'ray', range: 1 } })).toEqual([
      'a zone cannot be a ray: it would need a direction, and a card prints none',
    ]);
  });

  it('a zone that reaches nothing', () => {
    expect(judged({ does: 'armor', to: 0, count: 1, zone: { what: 'unit', shape: 'nothing', range: 1 } })).toEqual([
      'its zone reaches nothing: a single square is written with no zone',
    ]);
  });

  it('a zone that spreads further than the rules allow', () => {
    // **The same cap as a printed range** (2026-10-12). With this file's
    // `maxRange: 4`, a shooter printing 20 is refused and a zone of 20 went
    // straight through — which made the cap mean nothing.
    expect(judged({ does: 'armor', to: 0, count: 1, zone: { what: 'unit', shape: 'star', range: 20 } })).toEqual([
      'its zone spreads 20 squares, more than the 4 the rules allow',
    ]);
    // And exactly the cap is fine.
    expect(judged({ does: 'armor', to: 0, count: 1, zone: { what: 'unit', shape: 'star', range: 4 } })).toEqual([]);
  });

  it('a zone that spreads nowhere', () => {
    expect(judged({ does: 'armor', to: 0, count: 1, zone: { what: 'unit', shape: 'star', range: 0 } })).toEqual([
      'its zone spreads 0 squares: expected a whole number, one or more',
    ]);
  });

  it('a zone that is not an object, and one with a key that means nothing', () => {
    expect(judged({ does: 'armor', to: 0, count: 1, zone: 1 })).toEqual(['its zone is not an object']);
    expect(judged({ does: 'armor', to: 0, count: 1, zone: { what: 'unit', shape: 'star', range: 1, from: 0 } })).toEqual(
      ['no such key: from'],
    );
  });

  it('a zone on an effect that may not carry one', () => {
    expect(judged({ does: 'kill', what: 0, zone: { what: 'unit', shape: 'star', range: 1 } })).toContain(
      'no such key: zone',
    );
  });

  it('every word of a zone, one wrong at a time', () => {
    // The zone shares four words with a choice, and each is read on its own
    // here rather than by `choiceOf` — which also reads `from` and `sight`,
    // two words a zone must not carry. So each one wants its own test.
    const zoned = (zone: object) => judged({ does: 'ground', where: 0, ground: {}, zone }, [{ what: 'square', range: 2 }]);
    const right = { what: 'square', shape: 'star', range: 1 };

    expect(zoned({ ...right, what: undefined })).toEqual(['its zone says no `what`']);
    expect(zoned({ ...right, what: 'terrain' })).toEqual(['no such thing for a zone to aim at: terrain']);
    expect(zoned({ ...right, whose: 'nobody' })).toEqual(['no such camp for a zone to aim at: nobody']);
    expect(zoned({ ...right, role: 'captain' })).toEqual(['no such role for a zone: captain']);
    expect(zoned({ ...right, must: ['sunny'] })).toEqual(['no such condition for a zone: sunny']);
    expect(zoned({ ...right, must: 'empty' })).toEqual(["a zone's `must` is a list"]);
    expect(zoned({ ...right, shape: undefined })).toEqual(['its zone says no shape']);
    expect(zoned({ ...right, shape: 'blob' })).toEqual(['no such shape for a zone: blob']);
  });
});

/**
 * **A terrain named, and an effect that lifts one** (3.16). What a card may say
 * about *which* terrain it means, and what the validator refuses it.
 */
describe('a card that names a terrain', () => {
  const judged = (card: unknown) => says(card, RULES);
  const spell = (choices: unknown, effects: unknown, unit?: object) => ({
    id: 'named',
    cost: { generic: 1 },
    ...(unit === undefined ? {} : { unit }),
    spell: { choices, effects },
  });

  it('is accepted when it asks for a square carrying terrain', () => {
    expect(
      judged(spell([{ what: 'square', must: ['hasGround'], name: 'fortress' }], [{ does: 'raze', where: 0 }])),
    ).toEqual([]);
  });

  it('is refused when it names one and does not ask for any', () => {
    // The name only ever narrows, so a card that names `wood` with no
    // `hasGround` beside it would light up nothing and spend its crystal in
    // silence — the very hazard `hasGround` was made for.
    expect(judged(spell([{ what: 'square', name: 'wood' }], [{ does: 'raze', where: 0 }]))).toEqual([
      'a choice names the terrain wood, and does not ask for a square carrying any',
      'its `where` needs a choice that asks for a square carrying terrain',
    ]);
  });

  it('is refused when the ZONE names one and does not ask for any', () => {
    const zone = { what: 'square', shape: 'star', range: 1, name: 'wood' };
    expect(
      judged(spell([{ what: 'square', must: ['hasGround'] }], [{ does: 'raze', where: 0, zone }])),
    ).toEqual([
      'its zone names the terrain wood, and does not ask for a square carrying any',
      'its `where` needs a choice that asks for a square carrying terrain',
    ]);
  });

  it('is refused when the name is not a word', () => {
    expect(judged(spell([{ what: 'square', must: ['hasGround'], name: 7 }], [{ does: 'raze', where: 0 }]))).toEqual([
      'a choice names a terrain, and it is not a word',
    ]);
    expect(judged(spell([{ what: 'square', must: ['hasGround'], name: '' }], [{ does: 'raze', where: 0 }]))).toEqual([
      'a choice names a terrain, and it is not a word',
    ]);
  });

  it('is refused when the terrain it LAYS is named with something that is not a word', () => {
    expect(
      judged(spell([{ what: 'square' }], [{ does: 'ground', where: 0, ground: { blocksSight: true, name: 3 } }])),
    ).toEqual(['the terrain it lays is given a name that is not a word']);
  });

  it('is refused when the name is A WORD THE NOTATION COULD NOT WRITE BACK', () => {
    // **The second major of the review.** The message said « not a word » and
    // the check said « a non-empty string », so `"dark wood"` went through
    // `check-cards` and produced `d4:name-dark wood+blocks-sight`, which
    // `parsePosition` refuses. Validator and notation now ask the same
    // question — `board/isTerrainName` — so neither can drift from the other.
    for (const bad of ['dark wood', 'wood+marsh', '-wood', '']) {
      expect(judged(spell([{ what: 'square', must: ['hasGround'], name: bad }], [{ does: 'raze', where: 0 }])), bad).toEqual([
        'a choice names a terrain, and it is not a word',
      ]);
      expect(
        judged(spell([{ what: 'square' }], [{ does: 'ground', where: 0, ground: { blocksSight: true, name: bad } }])),
        bad,
      ).toEqual(['the terrain it lays is given a name that is not a word']);
    }
  });

  it('may name the terrain it lays with no `hasGround` anywhere — it is putting one down', () => {
    expect(
      judged(spell([{ what: 'square' }], [{ does: 'ground', where: 0, ground: { blocksSight: true, name: 'wood' } }])),
    ).toEqual([]);
  });
});

describe('a card that raises a terrain into a creature', () => {
  const judged = (effect: unknown, choices: unknown, unit?: object) =>
    says({ id: 'awaken', cost: { generic: 1 }, ...(unit === undefined ? {} : { unit }), spell: { choices, effects: [effect] } }, RULES);
  const TREE = { kinds: ['melee'], coverage: { shape: 'cross', range: 1 }, armor: 1 };
  const ASKS_BOTH = { what: 'square', must: ['hasGround', 'empty'], name: 'wood' };

  it('is accepted when it asks for a square that carries terrain AND is free', () => {
    expect(judged({ does: 'raise', where: 0 }, [ASKS_BOTH], TREE)).toEqual([]);
  });

  it('needs BOTH conditions, and says which one is missing', () => {
    // It takes the terrain and puts a creature down, so it owes the two at once.
    expect(judged({ does: 'raise', where: 0 }, [{ what: 'square', must: ['empty'] }], TREE)).toEqual([
      'its `where` needs a choice that asks for a square carrying terrain',
    ]);
    expect(judged({ does: 'raise', where: 0 }, [{ what: 'square', must: ['hasGround'] }], TREE)).toEqual([
      'its `where` needs a choice that asks for an empty square',
    ]);
  });

  it('is refused when it prints no unit — there is nothing to stand up', () => {
    expect(judged({ does: 'raise', where: 0 }, [ASKS_BOTH])).toEqual([
      'it raises a terrain, and prints no unit',
    ]);
  });

  it('takes a zone, and the zone carries the two conditions instead', () => {
    const zone = { what: 'square', shape: 'star', range: 1, must: ['hasGround', 'empty'], name: 'wood' };
    expect(judged({ does: 'raise', where: 0, zone }, [{ what: 'square' }], TREE)).toEqual([]);
  });

  it('carries no key of its own beyond those three', () => {
    expect(judged({ does: 'raise', where: 0, ground: {} }, [ASKS_BOTH], TREE)).toEqual(['no such key: ground']);
  });
});


/**
 * **A card that lays a reaction** — `watch`, story 3.15. The three shapes it
 * may take, and the four ways of writing one that would never work.
 */
describe('a card that lays a reaction', () => {
  /** What it listens for: every death, and a body grows beside the corpse. */
  const GROWS = {
    when: 'killed',
    does: {
      choices: [
        { what: 'square', from: 'event', range: 0 },
        { what: 'square', from: 0, range: 1, must: ['empty'] },
      ],
      effects: [{ does: 'summon', where: 1 }],
    },
  };
  /** A card that lays one, with the keys given — the rest of it is right. */
  const laying = (effect: Record<string, unknown>): unknown => ({
    id: 'necrosis',
    cost: { red: 2 },
    unit: { kinds: ['melee'] },
    spell: {
      choices: [
        { what: 'unit', whose: 'friend', role: 'minion' },
        { what: 'square', must: ['empty'] },
      ],
      effects: [{ does: 'watch', trigger: GROWS, ...effect }],
    },
  });

  it('takes the three shapes, and every one of them ends', () => {
    // Hung from a piece: the piece leaving the board ends it.
    expect(problemNames(laying({ on: 0 }))).toEqual([]);
    // Carried by the camp, with a date.
    expect(problemNames(laying({ turns: 2 }))).toEqual([]);
    // Remembered at a square, with the date it must then print.
    expect(problemNames(laying({ where: 1, turns: 3 }))).toEqual([]);
  });

  it('REFUSES one that says neither a piece nor a date — nothing would end it', () => {
    // Not a theory: *Cycle* was written this way for one day, and the review
    // of 3.15 played it — a creature a turn, for ever, for three crystals paid
    // once. See `STORY-3.15-les-trois-cartes-du-druide.md`.
    expect(problemNames(laying({}))).toEqual(['missingKey']);
    expect(says(laying({}))).toEqual([
      'a watch hangs from a piece **or** lasts a number of turns: this one says neither',
    ]);
  });

  it('refuses one that hangs from a piece AND is remembered at a square', () => {
    // Two places to act from, and a reaction acts from one. It says nothing
    // else: `on` is one of the two things that end a reaction, so this card
    // does end.
    expect(problemNames(laying({ on: 0, where: 1 }))).toEqual(['wrongType']);
    expect(says(laying({ on: 0, where: 1 }))[0]).toBe(
      'a watch hangs from a piece **or** is remembered at a square, never both',
    );
  });

  it('refuses one that hangs from a piece AND lasts a number of turns', () => {
    // It lives as long as the piece; a date on top would be a second life.
    expect(problemNames(laying({ on: 0, turns: 2 }))).toEqual(['wrongType']);
  });

  it('refuses one remembered at a square with NO turns — nothing would let it go', () => {
    // A square never leaves the board, so there is nothing else to end it.
    expect(problemNames(laying({ where: 1 }))).toEqual(['missingKey']);
    expect(says(laying({ where: 1 }))).toEqual([
      'a watch remembered at a square says no `turns`: nothing would ever let it go',
    ]);
  });

  it('refuses a number of turns that is not one or more', () => {
    expect(problemNames(laying({ turns: 0 }))).toEqual(['holdsNoTurn']);
    expect(problemNames(laying({ turns: 1.5 }))).toEqual(['holdsNoTurn']);
  });

  it('refuses a piece that is a square, and a remembered square that is a piece', () => {
    // Choice 0 is a unit, choice 1 a square: each key wants its own kind.
    expect(problemNames(laying({ on: 1 }))).toEqual(['wrongKindOfChoice']);
    expect(problemNames(laying({ where: 0, turns: 2 }))).toEqual(['wrongKindOfChoice']);
    expect(problemNames(laying({ on: 7 }))).toEqual(['noSuchChoice']);
  });

  it('judges what it listens for exactly as a trigger printed on a piece', () => {
    const deaf = { ...GROWS, when: 'sneezed' };
    expect(problemNames(laying({ turns: 2, trigger: deaf }))).toEqual(['unknownWord']);
    // And a reaction with no choice at all hears nothing.
    expect(problemNames(laying({ turns: 2, trigger: { ...GROWS, does: { choices: [], effects: [] } } }))).toContain(
      'noSuchChoice',
    );
  });

  it('refuses a key it does not know', () => {
    expect(problemNames(laying({ turns: 2, forever: true }))).toEqual(['unknownKey']);
  });
});

/**
 * **The class of a card, and what it brings** — story 4.1.4.
 *
 * Two keys the engine **never reads**: it checks them, and
 * `packages/simulation` uses them. Checking them here is what stops a card from
 * naming a card that does not exist — and that is judged on the whole list,
 * which only `problemsWith` has to hand.
 */
describe('the class of a card, and what it brings', () => {
  const A_CARD = { id: 'wolf-caller', cost: { generic: 3 }, unit: { kinds: ['melee'], speed: 1 } };
  const WOLF = { id: 'wolf', cost: { generic: 2 }, unit: { kinds: ['melee'], speed: 2 } };
  const of = (...cards: readonly unknown[]) => problemsWith(cards, RULES).map((problem) => problem.is);
  const said = (...cards: readonly unknown[]) => problemsWith(cards, RULES).map((problem) => problem.says);

  it('accepts a class the engine knows, and refuses one it does not', () => {
    expect(of({ ...A_CARD, heroClass: 'mage' })).toEqual([]);
    expect(of({ ...A_CARD, heroClass: 'necromancer' })).toEqual(['unknownWord']);
    expect(said({ ...A_CARD, heroClass: 'necromancer' })).toEqual(['no such class: necromancer']);
  });

  it('accepts a card it brings that the list holds', () => {
    expect(of({ ...A_CARD, brings: ['wolf'] }, WOLF)).toEqual([]);
  });

  it('refuses a card it brings that nothing answers', () => {
    expect(of({ ...A_CARD, brings: ['wolf'] })).toEqual(['bringsNobody']);
    expect(said({ ...A_CARD, brings: ['wolf'] })).toEqual(['it brings wolf, and no card is called that']);
  });

  it('refuses a name that is not a word, and a brings that is neither list nor shape', () => {
    expect(of({ ...A_CARD, brings: [7] })).toEqual(['wrongType']);
    expect(of({ ...A_CARD, brings: 'wolf' })).toEqual(['wrongType']);
    expect(said({ ...A_CARD, brings: 'wolf' })).toEqual(['what it brings is a list of names or a shape']);
  });

  it('refuses two cards that bring each other back', () => {
    const a = { id: 'a-card', cost: { generic: 1 }, brings: ['b-card'], unit: { kinds: ['melee'] } };
    const b = { id: 'b-card', cost: { generic: 1 }, brings: ['a-card'], unit: { kinds: ['melee'] } };

    expect(of(a, b)).toEqual(['bringsInCircles', 'bringsInCircles']);
    expect(said(a, b)[0]).toBe('what it brings brings it back');
  });

  it('refuses a circle of three, which no pair would catch', () => {
    const a = { id: 'a-card', cost: { generic: 1 }, brings: ['b-card'], unit: { kinds: ['melee'] } };
    const b = { id: 'b-card', cost: { generic: 1 }, brings: ['c-card'], unit: { kinds: ['melee'] } };
    const c = { id: 'c-card', cost: { generic: 1 }, brings: ['a-card'], unit: { kinds: ['melee'] } };

    expect(of(a, b, c)).toEqual(['bringsInCircles', 'bringsInCircles', 'bringsInCircles']);
  });

  it('lets a card bring one that brings a third, which is not a circle', () => {
    const a = { id: 'a-card', cost: { generic: 1 }, brings: ['b-card'], unit: { kinds: ['melee'] } };
    const b = { id: 'b-card', cost: { generic: 1 }, brings: ['c-card'], unit: { kinds: ['melee'] } };
    const c = { id: 'c-card', cost: { generic: 1 }, unit: { kinds: ['melee'] } };

    expect(of(a, b, c)).toEqual([]);
  });

  it('accepts a shape some other card answers', () => {
    expect(of({ ...A_CARD, brings: { cost: { max: 2 } } }, WOLF)).toEqual([]);
    expect(of({ ...A_CARD, brings: { heroClass: 'mage' } }, { ...WOLF, heroClass: 'mage' })).toEqual([]);
  });

  it('refuses a shape no OTHER card answers — it would draw nothing, for ever', () => {
    expect(of({ ...A_CARD, brings: { cost: { max: 1 } } }, WOLF)).toEqual(['bringsNothing']);
    expect(said({ ...A_CARD, brings: { cost: { min: 9 } } }, WOLF)).toEqual([
      'it draws from a shape no other card answers',
    ]);
    // And a card does not answer its own shape: it would bring only itself.
    expect(of({ ...A_CARD, brings: { cost: { max: 3 } } })).toEqual(['bringsNothing']);
  });

  it('refuses a key, a class and a bound its shape may not carry', () => {
    expect(of({ ...A_CARD, brings: { colour: 'blue' } }, WOLF)).toEqual(['unknownKey']);
    expect(of({ ...A_CARD, brings: { heroClass: 'necromancer' } }, WOLF)).toEqual(['unknownWord']);
    expect(of({ ...A_CARD, brings: { cost: 3 } }, WOLF)).toEqual(['wrongType']);
    expect(of({ ...A_CARD, brings: { cost: { max: 'three' } } }, WOLF)).toEqual(['wrongType']);
    expect(of({ ...A_CARD, brings: { cost: { most: 3 } } }, WOLF)).toEqual(['unknownKey']);
  });
});

describe('a card brought twice by two different cards', () => {
  it('is looked at once, and that is not a circle', () => {
    // A → B and A → C, then B → D and C → D: D is reached twice.
    const a = { id: 'a-card', cost: { generic: 1 }, brings: ['b-card', 'c-card'], unit: { kinds: ['melee'] } };
    const b = { id: 'b-card', cost: { generic: 1 }, brings: ['d-card'], unit: { kinds: ['melee'] } };
    const c = { id: 'c-card', cost: { generic: 1 }, brings: ['d-card'], unit: { kinds: ['melee'] } };
    const d = { id: 'd-card', cost: { generic: 1 }, unit: { kinds: ['melee'] } };

    expect(problemsWith([a, b, c, d], RULES)).toEqual([]);
  });
});

/**
 * **A choice that demands a colour** (4.7) — three things can be wrong, and the
 * validator names all three.
 */
describe('a choice that asks for a colour', () => {
  const asking = (color: unknown, what: string = 'unit') => ({
    id: 'recycle',
    cost: { red: 2 },
    spell: {
      choices: [{ what, whose: 'friend', role: 'minion', range: 2, color }],
      effects: [{ does: 'kill', what: 0 }],
    },
  });

  it('is right when the colour is one the rules list', () => {
    expect(problemsWith([asking('red')], RULES)).toEqual([]);
    expect(problemsWith([asking('blue')], RULES)).toEqual([]);
  });

  it('is right with the two reserved words', () => {
    // `same` and `other` are reserved, the way `hero`, `self` and `event` are on
    // `from`: they are not colours, and they have no business being listed.
    expect(problemsWith([asking('same')], RULES)).toEqual([]);
    expect(problemsWith([asking('other')], RULES)).toEqual([]);
  });

  it('refuses a colour the rules do not list', () => {
    // ⚠️ **`unknownWord`, the generic word of a choice** — and not
    // `unknownCostColor`, which names a **price** the rules do not list. A
    // colour a choice asks for is no price.
    expect(problemNames(asking('green'))).toEqual(['unknownWord']);
    expect(says(asking('green'))).toEqual(['a choice asks for the colour green, which the rules do not list']);
  });

  it('refuses `generic` — grey is the ABSENCE of a colour, so nobody wears it', () => {
    // A piece never carries `generic`: `colorsOf` leaves it out, because grey
    // means no colour. A choice that asked for it would aim at nobody.
    expect(problemNames(asking('generic'))).toEqual(['unknownWord']);
  });

  it('refuses a colour that is not a word at all', () => {
    expect(problemNames(asking(4))).toEqual(['wrongType']);
    expect(says(asking(4))).toEqual(['a choice asks for a colour, and it is not a word']);
    expect(problemNames(asking(null))).toEqual(['wrongType']);
  });

  it('refuses it on a SQUARE — a square has no colour', () => {
    // ⚠️ **Two problems and not one**: the `kill` effect of this card wants a
    // piece too, so it complains about the same choice. The sentence is what is
    // read, and it cannot be mistaken for any other.
    expect(says(asking('red', 'square'))).toContain(
      'a choice asks for the colour red and does not aim at a unit: a square has no colour',
    );
    // The control case: on a piece, that sentence is not said.
    expect(says(asking('red'))).toEqual([]);
  });
});

/**
 * **A `summon` that puts down the COPY of a piece** (4.7) — `like` is the
 * number of a choice, and that choice has to aim at a **piece**.
 */
describe('a summon that copies a piece', () => {
  const copying = (like: unknown, what: string = 'unit', extra: Record<string, unknown> = {}) => ({
    id: 'cycle',
    cost: { red: 4 },
    spell: {
      choices: [{ what, whose: 'friend', role: 'minion', range: 2 }, { what: 'square', range: 1, must: ['empty'] }],
      effects: [{ does: 'summon', where: 1, like, ...extra }],
    },
  });

  it('is right when it names a choice that aims at a unit', () => {
    expect(problemsWith([copying(0)], RULES)).toEqual([]);
  });

  /**
   * ⚠️ **And the card needs to print NO unit at all**, since what it puts down
   * is the copy of something else. That is the control case of the third one:
   * without `like`, this very card would be refused.
   */
  it('needs no unit of its own, where the same card without `like` would be refused', () => {
    expect(problemsWith([copying(0)], RULES)).toEqual([]);
    const without = copying(0);
    (without.spell.effects[0] as Record<string, unknown>).like = undefined;
    expect(problemNames(without)).toEqual(['nothingToSummon']);
  });

  it('refuses a `like` that is not the number of a choice', () => {
    expect(problemNames(copying('nope'))).toEqual(['wrongType']);
    expect(says(copying('nope'))).toEqual(['its `like` is the number of a choice']);
  });

  it('refuses a `like` that names no choice at all', () => {
    expect(problemNames(copying(7))).toEqual(['noSuchChoice']);
    expect(says(copying(7))).toEqual(['it names choice 7, and there is none']);
  });

  it('refuses a `like` on a choice that aims at a SQUARE — there is no piece to copy', () => {
    expect(problemNames(copying(0, 'square'))).toContain('wrongKindOfChoice');
  });

  it('refuses a card that names one AND copies a piece — one or the other', () => {
    expect(problemNames(copying(0, 'unit', { card: 'tree' }))).toContain('wrongType');
    expect(says(copying(0, 'unit', { card: 'tree' }))).toContain(
      'it summons a named card and a copy of a piece: one or the other',
    );
  });
});
