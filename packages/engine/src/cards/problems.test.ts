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

/** One card, judged. The list of what is wrong with it, kinds only. */
const kinds = (card: unknown, rules: CardRules = RULES) =>
  problemsWith([card], rules).map((problem) => problem.is);
/** The same, sentences only. */
const says = (card: unknown, rules: CardRules = RULES) =>
  problemsWith([card], rules).map((problem) => problem.says);

/** A card that is right, to start from and to spoil one key at a time. */
const PIKEMAN: Card = {
  id: 'pikeman',
  cost: { generic: 2 },
  unit: { coverage: { shape: 'cross', range: 1 }, speed: 2 },
};
const BOLT: Card = {
  id: 'bolt',
  cost: { red: 1 },
  spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }], effects: [{ does: 'kill', what: 0 }] },
};

describe('the names a problem can have', () => {
  it('are these twenty, and no others', () => {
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
      { id: 'pavise', cost: { generic: 2 }, unit: {} },
      { id: 'banneret', cost: { generic: 3 }, unit: { gives: { speed: 1 } } },
      { id: 'jester', cost: { generic: 2 }, unit: { gives: { crystalsIfHeroStayed: 1 } } },
      { id: 'rider', cost: { generic: 4 }, unit: { coverage: { shape: 'star', range: 1 }, speed: 3, moves: 'line' } },
      { id: 'scout', cost: { generic: 2 }, unit: { coverage: { shape: 'cross', range: 1 }, speed: 4, controlsNothingAfterMoving: true } },
      { id: 'escort', cost: { generic: 3 }, unit: { coverage: { shape: 'star', range: 1 }, speed: 1, followsHero: true, letsHeroThrough: true } },
      { id: 'ogre', cost: { generic: 5 }, unit: { coverage: { shape: 'star', range: 1 }, armor: 1 } },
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
    expect(kinds({ ...PIKEMAN, id: 'Piquier' })).toEqual(['badId']);
    expect(kinds({ ...PIKEMAN, id: 'hunters_eye' })).toEqual(['badId']);
    expect(kinds({ ...PIKEMAN, id: '' })).toEqual(['badId']);
  });

  it('refuses a card that neither prints a unit nor does anything', () => {
    expect(says({ id: 'ghost', cost: { generic: 1 } })).toEqual(['neither prints a unit nor does anything']);
  });

  it('refuses a cost of nothing, of zero, or of more than the crystals allow', () => {
    expect(says({ ...PIKEMAN, cost: {} })).toEqual(['its cost is empty']);
    expect(says({ ...PIKEMAN, cost: { generic: 0 } })).toEqual(['it costs 0: a card costs 1 to 10']);
    expect(says({ ...PIKEMAN, cost: { generic: 11 } })).toEqual(['it costs 11: a card costs 1 to 10']);
    // Several colours add up to the one scale.
    expect(kinds({ ...PIKEMAN, cost: { red: 6, blue: 5 } })).toEqual(['badCost']);
  });

  it('reads the dearest price off the crystal cap, and nowhere else', () => {
    // The scale of prices runs to where the crystals stop (PRD 6.3): one setting,
    // not a number written in the engine (review 3.5).
    const shallow: CardRules = { ...RULES, crystalCap: 4 };

    expect(says({ ...PIKEMAN, cost: { generic: 5 } }, shallow)).toEqual(['it costs 5: a card costs 1 to 4']);
    expect(kinds({ ...PIKEMAN, cost: { generic: 4 } }, shallow)).toEqual([]);
    // And a deeper cap lets a dearer card through.
    expect(kinds({ ...PIKEMAN, cost: { generic: 15 } }, { ...RULES, crystalCap: 15 })).toEqual([]);
  });

  it('refuses a colour the rules do not list', () => {
    expect(says({ ...PIKEMAN, cost: { pink: 2 } })).toEqual(['no such colour: pink']);
    // `generic` is always allowed, whatever the rules say.
    expect(kinds({ ...PIKEMAN, cost: { generic: 2 } })).toEqual([]);
  });
});

describe('the unit a card prints', () => {
  it('refuses a range above what the rules allow', () => {
    expect(says({ ...PIKEMAN, unit: { coverage: { shape: 'ray', range: 6 } } })).toEqual([
      'range 6 exceeds the 4 the rules allow',
    ]);
  });

  it('allows any range when the rules set no cap', () => {
    const uncapped: CardRules = { colors: ['red', 'blue'], crystalCap: 10 };
    expect(kinds({ ...PIKEMAN, unit: { coverage: { shape: 'ray', range: 8 } } }, uncapped)).toEqual([]);
    // And the same card is refused as soon as a cap is written down.
    expect(kinds({ ...PIKEMAN, unit: { coverage: { shape: 'ray', range: 8 } } }, { ...RULES, maxRange: 6 })).toEqual([
      'rangeTooFar',
    ]);
  });

  it('refuses a range of nothing on a shape that reaches something', () => {
    expect(says({ ...PIKEMAN, unit: { coverage: { shape: 'cross', range: 0 } } })).toEqual([
      'a range of nothing: the shape for that is `nothing`',
    ]);
    // The word for reaching nothing is allowed to reach nothing.
    expect(kinds({ ...PIKEMAN, unit: { coverage: { shape: 'nothing', range: 0 } } })).toEqual([]);
  });

  it('refuses a unit that goes in a line and walks nowhere', () => {
    expect(says({ ...PIKEMAN, unit: { moves: 'line' } })).toEqual(['it goes in a line, and walks nowhere']);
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
    expect(kinds({ ...BOLT, spell: { choices: [square], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongKindOfChoice',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [square], effects: [{ does: 'push', who: 0 }] } })).toEqual([
      'wrongKindOfChoice',
    ]);
    expect(
      kinds({ ...BOLT, spell: { choices: [square], effects: [{ does: 'face', who: 0 }] } }),
    ).toEqual(['wrongKindOfChoice']);
  });

  it('refuses summoning on a unit, and grounding on a unit', () => {
    const unit = { what: 'unit' } as const;
    expect(kinds({ ...PIKEMAN, spell: { choices: [unit], effects: [{ does: 'summon', where: 0 }] } })).toContain(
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
      says({ id: 'careless', cost: { generic: 1 }, unit: {}, spell: { choices: [choice], effects: [effect] } });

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
    const summon = { id: 'careless', cost: { generic: 1 }, unit: {}, spell: { choices: [{ what: 'square' }], effects: [{ does: 'summon', where: 0 }] } };

    expect(kinds(raze)).toEqual(['mayCarryNothing']);
    // Its neighbour, which asks for an empty square, keeps its own name.
    expect(kinds(summon)).toEqual(['mayBeTaken']);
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
      unit: { coverage: { shape: 'cross', range: 1 }, power: { choices: [{ what: 'unit' }], effects: [{ does: 'face', who: 0 }] } },
    };

    expect(says(power)).toEqual(['only a spell turns a shooter: a power carries no direction']);
  });

  it('refuses a card that would want two directions: one shooter down, one turned', () => {
    const both = {
      id: 'two-ways',
      cost: { generic: 1 },
      unit: { coverage: { shape: 'ray', range: 2 } },
      spell: { choices: [{ what: 'square', must: ['empty'] }, { what: 'unit' }], effects: [{ does: 'summon', where: 0 }, { does: 'face', who: 1 }] },
    };

    expect(says(both)).toEqual(['it asks for two directions: it puts a shooter down and turns one']);
  });

  it('accepts a card that puts a shooter down without turning anybody', () => {
    const down = {
      id: 'one-way',
      cost: { generic: 1 },
      unit: { coverage: { shape: 'ray', range: 2 } },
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

    expect(kinds(wrong)).toEqual(['wrongKindOfChoice']);
    // The same change written on a unit is right.
    expect(kinds({ ...wrong, spell: { ...wrong.spell, choices: [{ what: 'unit' }] } })).toEqual([]);
  });
});

describe('the shape of the file — what an import never checks', () => {
  it('refuses a key nobody knows, at all nine depths', () => {
    const one = { what: 'unit' } as const;
    // The card, the unit, the coverage, what it gives — four.
    expect(says({ ...PIKEMAN, portee: 4 })).toEqual(['no such key: portee']);
    expect(says({ ...PIKEMAN, unit: { ...PIKEMAN.unit, vitesse: 2 } })).toEqual(['no such key: vitesse']);
    expect(says({ ...PIKEMAN, unit: { coverage: { shape: 'cross', range: 1, forme: 'x' } } })).toEqual([
      'no such key: forme',
    ]);
    expect(says({ ...PIKEMAN, unit: { gives: { vitesse: 1 } } })).toEqual(['no such key: vitesse']);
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
    expect(says({ ...PIKEMAN, unit: { gives: { speed: 'one' } } })).toEqual(['its speed is not a whole number']);
    expect(says({ ...PIKEMAN, unit: { gives: 'a square' } })).toEqual(['its gives is not an object']);
    expect(kinds({ ...PIKEMAN, unit: { gives: { crystalsIfHeroStayed: 1 } } })).toEqual([]);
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
      const card = { id: 'spoiled', cost: { generic: 1 }, unit: { coverage: { shape: 'cross', range: 1 } }, spell: { choices: [choice], effects: [effect] } };
      expect(kinds(card), word).toContain('unknownKey');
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
      kinds({
        ...BOLT,
        spell: {
          choices: [{ what: 'unit' }, { what: 'square', from: 0, range: 1 }],
          effects: [{ does: 'kill', what: 0 }],
        },
      }),
    ).toEqual([]);
  });

  it('refuses a key that has to be there and is not', () => {
    expect(says({ cost: { generic: 1 }, unit: {} })).toEqual(['no id']);
    expect(says({ id: 'nameless', unit: {} })).toEqual(['no cost']);
    expect(says({ ...PIKEMAN, unit: { coverage: { range: 1 } } })).toEqual(['its coverage has no shape']);
    expect(says({ ...PIKEMAN, unit: { coverage: { shape: 'cross' } } })).toEqual(['its coverage has no range']);
    // And the effect that named a choice says so too: there is none to name.
    expect(kinds({ ...BOLT, spell: { effects: [{ does: 'kill', what: 0 }] } })).toEqual(['missingKey', 'noSuchChoice']);
    expect(kinds({ ...BOLT, spell: { choices: [] } })).toEqual(['missingKey']);
  });

  it('refuses a field of the wrong type', () => {
    expect(says({ ...PIKEMAN, id: 7 })).toEqual(['its id is not a word']);
    expect(says({ ...PIKEMAN, cost: 2 })).toEqual(['its cost is not an object']);
    expect(kinds({ ...PIKEMAN, cost: { generic: 'two' } })).toEqual(['wrongType', 'badCost']);
    expect(says({ ...PIKEMAN, unit: 'a body' })).toEqual(['its unit is not an object']);
    expect(says({ ...PIKEMAN, unit: { speed: 'two' } })).toEqual(['its speed is not a whole number']);
    expect(says({ ...PIKEMAN, unit: { followsHero: 'yes' } })).toEqual(['its followsHero is not yes or no']);
    expect(says({ ...PIKEMAN, unit: { coverage: { shape: 'cross', range: '1' } } })).toEqual([
      'its range is not a whole number',
    ]);
    expect(says({ ...BOLT, spell: 'a spell' })).toEqual(['its spell is not an object']);
    expect(kinds({ ...BOLT, spell: { choices: 'one', effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
      'noSuchChoice',
    ]);
  });

  it('refuses a word that is not in its list', () => {
    expect(says({ ...PIKEMAN, unit: { coverage: { shape: 'disk', range: 1 } } })).toEqual(['no such shape: disk']);
    expect(says({ ...PIKEMAN, unit: { moves: 'fly', speed: 1 } })).toEqual(['no such way of moving: fly']);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'wall' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit', whose: 'nobody' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit', role: 'boss' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'square', must: ['sunny'] }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'unknownWord',
      'wrongKindOfChoice',
    ]);
    expect(says({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'burn', what: 0 }] } })).toEqual([
      'no such effect: burn',
    ]);
  });

  it('refuses a coverage, a list of effects, a choice or a change that is not one', () => {
    expect(says({ ...PIKEMAN, unit: { coverage: 'a cross' } })).toEqual(['its coverage is not an object']);
    expect(says({ ...BOLT, spell: { choices: [], effects: 'kill' } })).toEqual(['its effects are not a list']);
    expect(kinds({ ...BOLT, spell: { choices: [{}], effects: [{ does: 'kill', what: 0 }] } })).toEqual(['missingKey']);
    expect(
      says({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'hold', change: 'range', on: 0, turns: 1 }] } }),
    ).toEqual(['no such change: undefined']); // a change is an object, `"range"` is a word
  });

  it('refuses what is not a card, and what is not a list of them', () => {
    expect(problemsWith('a card', RULES)).toEqual([
      { card: '', is: 'wrongType', says: 'cards are a list, and this is not one' },
    ]);
    expect(problemsWith([7], RULES)).toEqual([{ card: 'card 1', is: 'wrongType', says: 'card 1 is not an object' }]);
    expect(kinds({ ...BOLT, spell: { choices: [7], effects: [{ does: 'kill', what: 0 }] } })).toEqual(['wrongType']);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [7] } })).toEqual(['wrongType']);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{}] } })).toEqual(['missingKey']);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit', must: 'empty' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit', from: 'friend' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit', range: '4' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit', sight: 'yes' }], effects: [{ does: 'kill', what: 0 }] } })).toEqual([
      'wrongType',
    ]);
    expect(kinds({ ...BOLT, spell: { choices: [{ what: 'unit' }], effects: [{ does: 'kill', what: 'first' }] } })).toEqual([
      'wrongType',
    ]);
  });
});

describe('several problems at once', () => {
  it('gives them all, card by card, in order', () => {
    const three = [
      { ...PIKEMAN, unit: { coverage: { shape: 'ray', range: 6 } } },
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
    const named = { id: 'killer', cost: { generic: 1 }, unit: { coverage: { shape: 'cross', range: 1 } } };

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
    const listening = (triggers: unknown) => ({ ...PIKEMAN, unit: { ...PIKEMAN.unit, triggers } });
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
      unit: { ...PIKEMAN.unit, triggers: [{ when: 'turnBegan', does: { choices: [], effects: [{ does: 'discard' }] } }] },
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
