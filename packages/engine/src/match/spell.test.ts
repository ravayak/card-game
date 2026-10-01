import { describe, expect, it } from 'vitest';
import { LOWER, UPPER, controlOfSide, parsePosition, renderPosition, squareFromName } from '../board';
import { type Card, DOES, GENERIC } from '../cards';
import { type Action } from './action';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { crystalsFor } from './spell';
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

/**
 * The six spells of the story, written here as data and nowhere else in the
 * engine: if they play, a card plays without a line of code of its own.
 * Their names are the ones of `Docs/classes.md`; their numbers are made up.
 */
const CARDS: readonly Card[] = [
  // Chambellan — the engine stops the turn at the draw and asks him: throw the
  // card that just arrived, or keep it (3.7). His power asks for no choice.
  {
    id: 'chamberlain',
    cost: { [GENERIC]: 2 },
    unit: { speed: 1, power: { choices: [], effects: [{ does: 'discard' }] } },
  },
  // Foudre — kills a minion four squares off, through anything.
  {
    id: 'bolt',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }], effects: [{ does: 'kill', what: 0 }] },
  },
  // Tir de précision — the same, six squares off: the range is the card's.
  {
    id: 'precision-shot',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 6 }], effects: [{ does: 'kill', what: 0 }] },
  },
  // Clignotement — the hero to a free, uncontrolled square three off.
  {
    id: 'blink',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'square', range: 3, must: ['empty', 'uncontrolled'] }],
      effects: [{ does: 'teleport', who: 'hero', to: 0 }],
    },
  },
  // Retraite — the hero two squares, away from every enemy.
  {
    id: 'retreat',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', range: 2, must: ['empty', 'awayFromEnemies'] }],
      effects: [{ does: 'teleport', who: 'hero', to: 0 }],
    },
  },
  // Repousser — pushes a unit or a hero one square, four off, along a clear line.
  {
    id: 'push-back',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', range: 4, sight: true }], effects: [{ does: 'push', who: 0 }] },
  },
  // Permutation — exchanges two of your own units, anywhere.
  {
    id: 'swap',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [
        { what: 'unit', whose: 'friend' },
        { what: 'unit', whose: 'friend' },
      ],
      effects: [{ does: 'swapPlaces', a: 0, b: 1 }],
    },
  },
  // Second souffle — it turns one of your shooters AND hands back an activation:
  // one card, two effects, exactly as `Docs/classes.md` prints it.
  {
    id: 'second-wind',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', range: 4 }],
      effects: [
        { does: 'face', who: 0, facing: 'e' },
        { does: 'giveActivation', to: 0, count: 1 },
      ],
    },
  },
  // Mur de force — walled ground on an empty square next to one of your units.
  {
    id: 'force-wall',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [
        { what: 'unit', whose: 'friend' },
        { what: 'square', from: 0, range: 1, must: ['empty'] },
      ],
      effects: [{ does: 'ground', where: 1, ground: { blocksMovement: 'everybody', blocksSight: true } }],
    },
  },
  // Tour de guet — a platform in your own camp: two squares more of range.
  {
    id: 'watchtower',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', must: ['empty', 'homeZone'] }],
      effects: [{ does: 'ground', where: 0, ground: { rangeBonus: 2 } }],
    },
  },
  // A creature: it prints a unit, and puts it down in its own camp.
  {
    id: 'pikeman',
    cost: { [GENERIC]: 1 },
    unit: { coverage: { shape: 'cross', range: 1 }, speed: 2 },
  },
  // Le Héraut — it offers an activation to a friendly unit next to it.
  {
    id: 'herald-call',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', range: 1 }],
      effects: [{ does: 'giveActivation', to: 0, count: 1 }],
    },
  },
  // A card that offers TWO activations: the number is printed, not in the engine.
  {
    id: 'double-call',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', range: 1 }],
      effects: [{ does: 'giveActivation', to: 0, count: 2 }],
    },
  },
  // A body that prints nothing but itself — the Pavois.
  { id: 'pavise', cost: { [GENERIC]: 1 }, unit: {} },
  // A body with armour: a blow to take before it dies.
  { id: 'ogre', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'star', range: 1 }, armor: 1 } },
  // Written wrong on purpose: it pushes a FRIEND, so it can be aimed at your own hero.
  {
    id: 'shove',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'friend', range: 4 }], effects: [{ does: 'push', who: 0 }] },
  },
  // Ground that bars the enemy and lets its owner through — a fortress.
  {
    id: 'fortress',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', must: ['empty', 'homeZone'] }],
      effects: [{ does: 'ground', where: 0, ground: { blocksMovement: 'enemies' } }],
    },
  },
  // Two cards written wrong, to show what the engine says about them.
  {
    id: 'ghost-summon',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'square', must: ['empty', 'homeZone'] }], effects: [{ does: 'summon', where: 0 }] },
  },
  {
    id: 'kills-a-square',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'square', must: ['empty'] }], effects: [{ does: 'kill', what: 0 }] },
  },
  // Œil du chasseur — a change that holds: +2 of range until the end of the turn.
  {
    id: 'hunters-eye',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend' }],
      effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 1 }],
    },
  },
  // A coloured card, to show a colour being paid.
  {
    id: 'rite',
    cost: { red: 2 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion' }], effects: [{ does: 'kill', what: 0 }] },
  },
];

const s = squareFromName;
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const card = (by: string, id: string, squares: string[], pay: string[]): Action =>
  ({ type: 'playCard', by, card: id, choices: squares.map(s), pay } as Action);
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: s(from), target: s(target) } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: s(from), to: s(to) } as Action);
const types = (events: readonly { type: string }[]) => events.map((event) => event.type);

/** A lower hero on d4 with a guard on c4, an upper hero on d8 with an orc on f4. */
const BOARD = 'd4:king@lower/move-1/hero c4:guard@lower/cross:1/move-1 f4:orc@upper d8:queen@upper/move-1/hero';

/**
 * A match where the lower camp holds the card and the crystals given here —
 * **plus one red**, the crystal every turn begins with, consecrated right away.
 * Turn one, phase free. `['red']` therefore means two reds in hand.
 */
const holding = (id: string, position = BOARD, crystals: string[] = []) => {
  const start: Record<'lower' | 'upper', SideStart> = {
    lower: { deck: ['l1', 'l2'], hand: [id], crystals: { available: crystals, spent: [] } },
    upper: { deck: ['u1', 'u2'] },
  };
  const made = newMatch(parsePosition(position), RULES, start, LOWER, CARDS);
  return play(made.match, consecrate(LOWER, 'red')).match;
};

describe('the words a card acts with', () => {
  it('are these ten, and no others', () => {
    // Written in clear: a word lost from the list turns this red.
    expect([...DOES]).toEqual([
      'summon',
      'ground',
      'kill',
      'teleport',
      'push',
      'swapPlaces',
      'giveActivation',
      'face',
      'hold',
      'discard',
    ]);
  });

  it('plays the ninth, and the match remembers it', () => {
    // `hold` is the one word whose mark is not on the board: it puts a line on
    // the match. Played here so the card above is not dead data (review 3.2, m6).
    const match = holding('hunters-eye', BOARD, ['red']);
    const played = play(match, card(LOWER, 'hunters-eye', ['c4'], ['red', 'red']));

    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'held']);
    expect(played.match.modifiers).toEqual([{ change: { does: 'range', by: 2 }, on: { unit: 'guard' }, until: 1 }]);
  });

  it('are each employed by a card of the test — none is decoration', () => {
    // A power carries effects too — the Chamberlain's `discard` (3.7) — so both
    // are read: what a card does when it is played, and what a piece does when
    // the engine asks or the player sets it off.
    const used = new Set(
      CARDS.flatMap((one) => [...(one.spell?.effects ?? []), ...(one.unit?.power?.effects ?? [])]).map(
        (effect) => effect.does,
      ),
    );

    expect([...DOES].filter((word) => !used.has(word))).toEqual([]);
  });
});

describe('a card played', () => {
  it('leaves the hand, is paid for, and says both', () => {
    const before = holding('bolt');
    expect(before.sides.lower.hand).toEqual(['bolt', 'l1']); // the one held, then the one drawn

    const { match, events } = play(before, card(LOWER, 'bolt', ['f4'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
    expect(events[0]).toEqual({ type: 'cardPlayed', side: 'lower', card: 'bolt' });
    expect(events[1]).toEqual({ type: 'crystalsSpent', side: 'lower', colors: ['red'] });
    expect(match.sides.lower.hand).toEqual(['l1']);
    // The one crystal of the turn is gone from what is available, and sits in
    // what was spent — it comes back at the start of the next turn (PRD 8.1).
    expect(match.sides.lower.crystals).toEqual({ available: [], spent: ['red'] });
  });

  it('costs no activation — only crystals limit how many cards a turn holds (PRD 8.1)', () => {
    const { match } = play(holding('bolt'), card(LOWER, 'bolt', ['f4'], ['red']));

    expect(match.sides.lower.activations).toBe(3);
  });

  it('costs no activation even when a turn holds only one — three cards, and the action is still there', () => {
    // The story asked for this test and it had not been written (review 2.9).
    // With `activationsPerTurn: 1`, a card that cost an activation would make
    // the second one impossible.
    const one = { ...RULES, activationsPerTurn: 1 };
    const start: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['l1'], hand: ['bolt', 'bolt', 'bolt'], crystals: { available: ['red', 'red'], spent: [] } },
      upper: { deck: ['u1'] },
    };
    const board = 'd4:king@lower/move-1/hero f4:orc-1@upper g4:orc-2@upper h4:orc-3@upper d8:queen@upper/move-1/hero';
    const ready = play(newMatch(parsePosition(board), one, start, LOWER, CARDS).match, consecrate(LOWER, 'red')).match;
    expect(ready.sides.lower.activations).toBe(1);

    const first = play(ready, card(LOWER, 'bolt', ['f4'], ['red'])).match;
    const second = play(first, card(LOWER, 'bolt', ['g4'], ['red'])).match;
    const third = play(second, card(LOWER, 'bolt', ['h4'], ['red'])).match;

    expect(third.board.units().length).toBe(2); // the three orcs are gone
    expect(third.sides.lower.activations).toBe(1); // and the turn's action is untouched
    expect(types(play(third, move(LOWER, 'd4', 'd5')).events)).toEqual(['moved', 'activationsSpent']);
  });

  it('never touches the match handed in', () => {
    const before = holding('bolt');
    const snapshot = JSON.stringify({ ...before, board: renderPosition(before.board) });

    play(before, card(LOWER, 'bolt', ['f4'], ['red']));

    expect(JSON.stringify({ ...before, board: renderPosition(before.board) })).toBe(snapshot);
  });
});

describe('the six spells of the story, played as data', () => {
  it('bolt kills a minion four squares off, through a wall', () => {
    const walled = `${BOARD} e4:blocks-all+blocks-sight`;
    const { match, events } = play(holding('bolt', walled), card(LOWER, 'bolt', ['f4'], ['red']));

    expect(events[2]).toEqual({ type: 'killed', side: 'upper', id: 'orc', square: s('f4'), by: 'bolt' });
    expect(match.board.unitAt(s('f4'))).toBeUndefined();
  });

  it('precision-shot reaches six squares off, where bolt does not', () => {
    // From a1, the orc on g7 is six hero steps away: out of bolt's four.
    const far = 'a1:king@lower/move-1/hero g7:orc@upper d8:queen@upper/move-1/hero';

    expect(types(play(holding('bolt', far), card(LOWER, 'bolt', ['g7'], ['red'])).events)).toEqual(['refused']);
    expect(types(play(holding('precision-shot', far), card(LOWER, 'precision-shot', ['g7'], ['red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed',
    ]);
  });

  it('blink puts the hero on a free uncontrolled square three off', () => {
    const { match, events } = play(holding('blink', BOARD, ['red']), card(LOWER, 'blink', ['d6'], ['red', 'red']));

    expect(events[2]).toEqual({ type: 'teleported', side: 'lower', id: 'king', from: s('d4'), to: s('d6') });
    expect(match.board.unitAt(s('d6'))?.id).toBe('king');
    expect(match.board.unitAt(s('d4'))).toBeUndefined();
  });

  it('blink refuses a square the enemy holds, one that is taken, and one too far', () => {
    // An upper archer on d7 shooting south holds d6, d5 and the hero's own d4.
    const watched = `${BOARD} d7:archer@upper/ray:4:s`;
    const match = holding('blink', watched, ['red']);

    expect(types(play(match, card(LOWER, 'blink', ['d6'], ['red', 'red'])).events)).toEqual(['refused']); // held
    expect(types(play(match, card(LOWER, 'blink', ['c4'], ['red', 'red'])).events)).toEqual(['refused']); // the guard
    expect(types(play(match, card(LOWER, 'blink', ['h4'], ['red', 'red'])).events)).toEqual(['refused']); // four off
    // And one it does allow, three squares off and nobody watching it.
    expect(types(play(match, card(LOWER, 'blink', ['a5'], ['red', 'red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'teleported',
    ]);
  });

  it('blink reads the held squares as if the hero had already left (PRD 4.2)', () => {
    // An upper archer on d7 shoots south, range 4: it holds d6, d5 and the
    // hero's own d4, where its ray stops. The moment he blinks away, the ray
    // reaches d3 — so d3 was never safe, and blink must refuse it.
    const watched = 'd4:king@lower/move-1/hero d7:archer@upper/ray:4:s a8:queen@upper/move-1/hero';
    const match = holding('blink', watched, ['red']);

    expect(types(play(match, card(LOWER, 'blink', ['d3'], ['red', 'red'])).events)).toEqual(['refused']);
    // Off the file, the same distance away, it is allowed.
    expect(types(play(match, card(LOWER, 'blink', ['c3'], ['red', 'red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'teleported',
    ]);
  });

  it('retreat only allows a square away from every enemy', () => {
    const { match, events } = play(holding('retreat'), card(LOWER, 'retreat', ['b2'], ['red']));

    expect(events[2]?.type).toBe('teleported');
    expect(match.board.unitAt(s('b2'))?.id).toBe('king');
    // e4 is two squares from nothing and closer to the orc on f4: refused.
    expect(types(play(holding('retreat'), card(LOWER, 'retreat', ['e4'], ['red'])).events)).toEqual(['refused']);
  });

  it('push-back pushes a unit one square straight away from the hero', () => {
    // The hero on d4, the orc on f4: the push carries it east, to g4.
    const { match, events } = play(holding('push-back'), card(LOWER, 'push-back', ['f4'], ['red']));

    expect(events[2]).toEqual({ type: 'pushed', side: 'upper', id: 'orc', from: s('f4'), to: s('g4') });
    expect(match.board.unitAt(s('g4'))?.id).toBe('orc');
  });

  it('push-back against the edge is spent: the card is paid, nothing moves', () => {
    const cornered = 'd4:king@lower/move-1/hero h4:orc@upper d8:queen@upper/move-1/hero';
    const { match, events } = play(holding('push-back', cornered), card(LOWER, 'push-back', ['h4'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent']); // nothing said: nothing happened
    expect(match.board.unitAt(s('h4'))?.id).toBe('orc');
    expect(match.sides.lower.crystals.spent).toEqual(['red']); // paid all the same
  });

  it('swap exchanges two of your own units, anywhere on the board', () => {
    const { match, events } = play(holding('swap', BOARD, ['red']), card(LOWER, 'swap', ['d4', 'c4'], ['red', 'red']));

    expect(events[2]).toEqual({
      type: 'swappedPlaces',
      side: 'lower',
      id: 'king',
      with: 'guard',
      from: s('d4'),
      to: s('c4'),
    });
    expect(match.board.unitAt(s('c4'))?.id).toBe('king');
    expect(match.board.unitAt(s('d4'))?.id).toBe('guard');
  });

  it('herald-call offers an activation to a friendly unit next to it', () => {
    const before = holding('herald-call');
    expect(before.sides.lower.activations).toBe(3);

    // The guard on c4 is next to the hero on d4, where the range is counted from.
    const { match, events } = play(before, card(LOWER, 'herald-call', ['c4'], ['red']));

    expect(events[2]).toEqual({ type: 'activationGiven', side: 'lower', id: 'guard', left: 4 });
    expect(match.sides.lower.activations).toBe(4);
  });

  it('frees the unit it was offered to, and ONLY that one', () => {
    // Two units of the lower camp walk: the guard on c4 and a scout on e4.
    const two = `${BOARD} e4:scout@lower/move-1`;
    const walked = play(play(holding('herald-call', two), move(LOWER, 'c4', 'c5')).match, move(LOWER, 'e4', 'e5')).match;
    expect(walked.sides.lower.movedThisTurn).toEqual(['guard', 'scout']);

    // The activation goes to the guard: it may walk again, the scout may not.
    const { match } = play(walked, card(LOWER, 'herald-call', ['c5'], ['red']));

    // Both have walked, and that is never taken back — a Scout who walked holds
    // nothing for the rest of the turn, activation or not (3.3). What the card
    // gives is a second step, said by its own list.
    expect(match.sides.lower.movedThisTurn).toEqual(['guard', 'scout']);
    expect(match.sides.lower.mayWalkAgain).toEqual(['guard']);
    expect(types(play(match, move(LOWER, 'c5', 'c6')).events)).toEqual(['moved', 'activationsSpent']);
    expect(play(match, move(LOWER, 'e5', 'e6')).events).toEqual([
      { type: 'refused', action: move(LOWER, 'e5', 'e6'), because: 'alreadyMoved' },
    ]);

    // And a step offered is a step spent: the guard does not walk a third time.
    const again = play(match, move(LOWER, 'c5', 'c6')).match;
    expect(again.sides.lower.mayWalkAgain).toEqual([]);
    expect(play(again, move(LOWER, 'c6', 'c7')).events).toEqual([
      { type: 'refused', action: move(LOWER, 'c6', 'c7'), because: 'alreadyMoved' },
    ]);
  });

  it('second-wind does BOTH things the card prints: it turns a shooter and hands an activation back', () => {
    // A real shooter, because a shooter is what the card says: *« un de tes
    // tireurs »*. Until 3.6 this test pointed the card at the guard — a cross,
    // which reads no direction — and the board came back written `cross:1:e`, a
    // shape carrying a direction it cannot read. Every later reading of control
    // broke the match from there on, and no test saw it.
    const shooters = 'd4:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero';
    const before = holding('second-wind', shooters);
    const { match, events } = play(before, card(LOWER, 'second-wind', ['c4'], ['red']));

    // One card, two effects, in the order the card writes them.
    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'faced', 'activationGiven']);
    expect(events[2]).toEqual({ type: 'faced', side: 'lower', id: 'archer', facing: 'e' });
    expect(events[3]).toEqual({ type: 'activationGiven', side: 'lower', id: 'archer', left: 4 });
    expect(match.board.unitAt(s('c4'))?.coverage).toEqual({ shape: 'ray', range: 3, facing: 'e' });
    expect(match.sides.lower.activations).toBe(before.sides.lower.activations + 1);
    // And the board stays readable: the shape and its direction agree.
    expect(() => controlOfSide(LOWER, match.board)).not.toThrow();
  });

  it('refuses to turn a unit whose shape reads no direction — it does not write one on it', () => {
    // The pikeman of the board: a cross holds its four neighbours whichever way
    // it looks. Refused, and the board is left exactly as it was (3.6).
    const played = play(holding('second-wind'), card(LOWER, 'second-wind', ['c4'], ['red']));

    expect(played.events).toEqual([
      { type: 'refused', action: card(LOWER, 'second-wind', ['c4'], ['red']), because: 'nothingToTurn' },
    ]);
    expect(played.match.board.unitAt(s('c4'))?.coverage).toEqual({ shape: 'cross', range: 1 });
    expect(() => controlOfSide(LOWER, played.match.board)).not.toThrow();
  });

  it('gives as many activations as the card prints — two, when it says two', () => {
    const before = holding('double-call');
    const { match, events } = play(before, card(LOWER, 'double-call', ['c4'], ['red']));

    expect(events[2]).toEqual({ type: 'activationGiven', side: 'lower', id: 'guard', left: 5 });
    expect(match.sides.lower.activations).toBe(before.sides.lower.activations + 2);
  });

  it('refuses a body that reaches nothing — the card is right, the unit is wrong', () => {
    // Turning a body with no reach is a **choice** that cannot be taken, and the
    // player is told so; the card itself is well written (review 3.5).
    const bodies = 'd4:king@lower/move-1/hero c4:pavise@lower f4:orc@upper d8:queen@upper/move-1/hero';
    const played = play(holding('second-wind', bodies), card(LOWER, 'second-wind', ['c4'], ['red']));

    expect(played.events).toEqual([
      { type: 'refused', action: card(LOWER, 'second-wind', ['c4'], ['red']), because: 'nothingToTurn' },
    ]);
    // And nothing of the match moved: the card is still in hand, and so are
    // the crystals — the refusal happens before a single one is spent.
    expect(played.match.sides.lower.hand).toContain('second-wind');
    expect(played.match.sides.lower.crystals).toEqual({ available: ['red'], spent: [] });
  });
});

describe('what an effect puts on the board', () => {
  it('force-wall lays walled ground next to a unit of yours — and the second choice follows the first', () => {
    const { match, events } = play(holding('force-wall'), card(LOWER, 'force-wall', ['c4', 'c5'], ['red']));

    expect(events[2]).toEqual({ type: 'grounded', side: 'lower', square: s('c5') });
    expect(match.board.blocksMovement(LOWER).has(s('c5'))).toBe(true);
    expect(match.board.cover().has(s('c5'))).toBe(true);

    // c5 is next to the guard on c4; it is NOT next to the hero on d4's own
    // choice being the guard — a square next to nothing chosen is refused.
    expect(types(play(holding('force-wall'), card(LOWER, 'force-wall', ['c4', 'h8'], ['red'])).events)).toEqual(['refused']);
  });

  it('watchtower lays ground that gives range, in your own camp only', () => {
    const { match, events } = play(holding('watchtower'), card(LOWER, 'watchtower', ['c2'], ['red']));

    expect(events[2]).toEqual({ type: 'grounded', side: 'lower', square: s('c2') });
    expect(renderPosition(match.board)).toContain('c2:range-up-2');
    // Rank 3 is not the lower camp: refused.
    expect(types(play(holding('watchtower'), card(LOWER, 'watchtower', ['c3'], ['red'])).events)).toEqual(['refused']);
  });

  it('a creature card puts its unit down in its own camp, numbered, inert this turn', () => {
    const { match, events } = play(holding('pikeman'), card(LOWER, 'pikeman', ['c2'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned']);
    expect(events[2]).toEqual({ type: 'summoned', side: 'lower', id: 'pikeman-1', square: s('c2') });
    expect(match.board.unitAt(s('c2'))).toEqual({
      id: 'pikeman-1',
      side: 'lower',
      square: s('c2'),
      coverage: { shape: 'cross', range: 1 },
      speed: 2,
    });
  });

  it('puts down a body that prints nothing — no reach, no speed, no armour', () => {
    const { match } = play(holding('pavise'), card(LOWER, 'pavise', ['c2'], ['red']));

    expect(match.board.unitAt(s('c2'))).toEqual({ id: 'pavise-1', side: 'lower', square: s('c2') });
  });

  it('puts down the armour a card prints', () => {
    const { match } = play(holding('ogre'), card(LOWER, 'ogre', ['c2'], ['red']));

    expect(match.board.unitAt(s('c2'))?.armor).toBe(1);
  });

  it('lays ground that bars the enemy and lets its owner through — a fortress', () => {
    const { match } = play(holding('fortress'), card(LOWER, 'fortress', ['c2'], ['red']));

    expect(match.board.blocksMovement(UPPER).has(s('c2'))).toBe(true);
    expect(match.board.blocksMovement(LOWER).has(s('c2'))).toBe(false);
  });

  it('arrives inert: it neither walks nor strikes the turn it lands (PRD 7.1)', () => {
    const summoned = play(holding('pikeman', BOARD, ['red']), card(LOWER, 'pikeman', ['c2'], ['red'])).match;
    expect(summoned.sides.lower.inert).toEqual(['pikeman-1']);

    // It may not walk…
    const walk = play(summoned, move(LOWER, 'c2', 'c3'));
    expect(walk.events).toEqual([
      { type: 'refused', action: move(LOWER, 'c2', 'c3'), because: 'unitIsInert' },
    ]);
    // …nor strike, though its cross reaches c1 — put an enemy there to be sure.
    const withEnemy = { ...summoned, board: summoned.board.withUnit({ id: 'foe', side: UPPER, square: s('c1') }) };
    expect(types(play(withEnemy, attack(LOWER, 'c2', 'c1')).events)).toEqual(['refused']);

    // But it holds what its card reaches, from the moment it lands.
    expect(controlOfSide(LOWER, summoned.board).has(s('c1'))).toBe(true);

    // And next turn it walks like anyone else — the colour is owed each time.
    const upperPlays = play(play(summoned, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const back = play(play(upperPlays, endTurn(UPPER)).match, consecrate(LOWER, 'red')).match;

    expect(back.sides.lower.inert).toEqual([]);
    expect(types(play(back, move(LOWER, 'c2', 'c3')).events)).toEqual(['moved', 'activationsSpent']);
  });

  it('a creature is refused outside its own camp, and on a square that is taken', () => {
    expect(types(play(holding('pikeman'), card(LOWER, 'pikeman', ['c3'], ['red'])).events)).toEqual(['refused']);
    expect(types(play(holding('pikeman'), card(LOWER, 'pikeman', ['c7'], ['red'])).events)).toEqual(['refused']);
    const taken = `${BOARD} c2:pike@lower`;
    expect(types(play(holding('pikeman', taken), card(LOWER, 'pikeman', ['c2'], ['red'])).events)).toEqual(['refused']);
  });

  it('cannot be played at all when the camp is full — and nothing is paid', () => {
    // The sixteen squares of the lower camp, every one of them taken.
    const full = [...'abcdefgh'].flatMap((file) => [`${file}1:body-${file}1@lower`, `${file}2:body-${file}2@lower`]).join(' ');
    const packed = `${full.replace('e1:body-e1@lower', 'e1:king@lower/move-1/hero')} d8:queen@upper/move-1/hero`;
    const before = holding('pikeman', packed);

    const { match, events } = play(before, card(LOWER, 'pikeman', ['c2'], ['red']));

    expect(types(events)).toEqual(['refused']);
    expect(match.sides.lower.hand).toEqual(before.sides.lower.hand); // still in hand
    expect(match.sides.lower.crystals).toEqual(before.sides.lower.crystals); // nothing paid
  });

  it('numbers a second copy after the first — two pikemen are two pieces', () => {
    const first = play(holding('pikeman'), card(LOWER, 'pikeman', ['c2'], ['red'])).match;
    // The same camp, handed the card and a crystal again — the turn goes on.
    const lower = { ...first.sides.lower, hand: ['pikeman'], crystals: { available: ['red'], spent: [] } };
    const again = { ...first, sides: { ...first.sides, lower } };

    const { events } = play(again, card(LOWER, 'pikeman', ['d2'], ['red']));
    expect(events[2]).toEqual({ type: 'summoned', side: 'lower', id: 'pikeman-2', square: s('d2') });
  });

  it('throws on a card that neither prints a unit nor does anything', () => {
    const empty = { ...holding('bolt'), cards: [{ id: 'bolt', cost: { [GENERIC]: 1 } }] };

    expect(() => play(empty, card(LOWER, 'bolt', [], ['red']))).toThrow('bolt neither prints a unit nor does anything');
  });
});

describe('a push, and what stops it', () => {
  it('is spent against a body, and against ground that bars the way', () => {
    // The hero on d4 pushes the orc on f4 east: g4 is where it would land.
    const body = `${BOARD} g4:wall@upper`;
    expect(types(play(holding('push-back', body), card(LOWER, 'push-back', ['f4'], ['red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
    ]);

    const ground = `${BOARD} g4:blocks-all`;
    expect(types(play(holding('push-back', ground), card(LOWER, 'push-back', ['f4'], ['red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
    ]);
  });

  it('is spent when the pusher is the one being pushed — a card written wrong, and nothing happens', () => {
    const { match, events } = play(holding('shove'), card(LOWER, 'shove', ['d4'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent']);
    expect(match.board.unitAt(s('d4'))?.id).toBe('king');
  });

  it('carries diagonally from a corner, where half the directions run off the board', () => {
    // The hero on h8: north, north-east and east all step off. The orc on g7
    // is pushed south-west, to f6.
    const corner = 'h8:king@lower/move-1/hero g7:orc@upper a1:queen@upper/move-1/hero';
    const { events } = play(holding('push-back', corner), card(LOWER, 'push-back', ['g7'], ['red']));

    expect(events[2]).toEqual({ type: 'pushed', side: 'upper', id: 'orc', from: s('g7'), to: s('f6') });
  });

  it('carries diagonally when the hero is not on the same line', () => {
    // From a1, the orc on c3 is pushed on to d4 — one step further out.
    const corner = 'a1:king@lower/move-1/hero c3:orc@upper d8:queen@upper/move-1/hero';
    const { events } = play(holding('push-back', corner), card(LOWER, 'push-back', ['c3'], ['red']));

    expect(events[2]).toEqual({ type: 'pushed', side: 'upper', id: 'orc', from: s('c3'), to: s('d4') });
  });
});

describe('cards the engine cannot resolve: it throws, it does not refuse', () => {
  /**
   * Three throws, played here. The full list of what a card can make the engine
   * throw — and the proof the validator catches each one first — is
   * `caught-first.test.ts`. Two cases that used to be here **refuse** now: a
   * body with no reach, turned or given range, is a bad **choice**, not an
   * impossible card (review 3.5, finding 2).
   */
  it('a summon that prints no unit', () => {
    expect(() => play(holding('ghost-summon'), card(LOWER, 'ghost-summon', ['c2'], ['red']))).toThrow(
      'ghost-summon summons, but prints no unit',
    );
  });

  it('leaves the match handed in untouched when an effect throws in the middle', () => {
    // A card whose first effect lands and whose second one is written wrong.
    const halfWay = {
      id: 'half-way',
      cost: { [GENERIC]: 1 },
      spell: {
        choices: [{ what: 'unit' as const, whose: 'friend' as const, range: 1 }],
        effects: [
          { does: 'giveActivation' as const, to: 0, count: 1 },
          { does: 'kill' as const, what: 1 }, // there is no second choice
        ],
      },
    };
    const before = { ...holding('half-way'), cards: [...CARDS, halfWay] };
    const snapshot = JSON.stringify({ ...before, board: renderPosition(before.board) });

    expect(() => play(before, card(LOWER, 'half-way', ['c4'], ['red']))).toThrow();
    expect(JSON.stringify({ ...before, board: renderPosition(before.board) })).toBe(snapshot);
  });

  it('a kill aimed at an empty square', () => {
    expect(() => play(holding('kills-a-square'), card(LOWER, 'kills-a-square', ['h1'], ['red']))).toThrow(
      'nothing stands on h1 any more',
    );
  });
});

describe('paying for a card', () => {
  it('takes any colour for a generic cost', () => {
    const blue = holding('bolt', BOARD, ['blue']); // a blue, plus the red of the turn
    expect(types(play(blue, card(LOWER, 'bolt', ['f4'], ['blue'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed',
    ]);
  });

  it('takes that colour and nothing else for a coloured cost (ADR-17)', () => {
    const one = holding('rite', BOARD, ['blue', 'blue']); // plus the red of the turn: one red in all

    expect(types(play(one, card(LOWER, 'rite', ['f4'], ['red', 'red'])).events)).toEqual(['refused']); // only one red held
    expect(types(play(one, card(LOWER, 'rite', ['f4'], ['blue', 'blue'])).events)).toEqual(['refused']); // blue pays no red
    const two = holding('rite', BOARD, ['red', 'blue']); // plus the red of the turn: two reds
    expect(types(play(two, card(LOWER, 'rite', ['f4'], ['red', 'red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed',
    ]);
  });

  it('refuses too few, too many, and crystals the camp does not hold', () => {
    const one = holding('blink'); // one red, and blink costs two
    expect(types(play(one, card(LOWER, 'blink', ['d6'], ['red'])).events)).toEqual(['refused']);

    const two = holding('bolt', BOARD, ['red']); // two reds, and bolt costs one
    expect(types(play(two, card(LOWER, 'bolt', ['f4'], ['red', 'red'])).events)).toEqual(['refused']);
    expect(types(play(two, card(LOWER, 'bolt', ['f4'], ['green'])).events)).toEqual(['refused']);
    expect(types(play(two, card(LOWER, 'bolt', ['f4'], [])).events)).toEqual(['refused']);
  });

  it('suggests a payment that keeps the rare colours — what a screen offers in one click', () => {
    const bolt = CARDS.find((one) => one.id === 'bolt') as Card;
    const rite = CARDS.find((one) => one.id === 'rite') as Card;

    // One generic crystal, paid with the colour there is most of.
    expect(crystalsFor(bolt, ['red', 'blue', 'blue'])).toEqual(['blue']);
    // A coloured cost takes its own colour, whatever else is there.
    expect(crystalsFor(rite, ['blue', 'red', 'blue', 'red'])).toEqual(['red', 'red']);
    // Nothing to suggest when the camp cannot pay.
    expect(crystalsFor(rite, ['red', 'blue'])).toBeUndefined();
    expect(crystalsFor(bolt, [])).toBeUndefined();
  });
});

describe('what playing a card refuses', () => {
  const played = (match: Match, action: Action) => play(match, action).events;
  const refusal = (events: readonly { type: string }[]) =>
    (events.find((event) => event.type === 'refused') as { because: string } | undefined)?.because;

  it('a card that is not in hand, and one the list does not know', () => {
    const match = holding('bolt');

    expect(refusal(played(match, card(LOWER, 'blink', ['d6'], ['red'])))).toBe('cardNotInHand');
    expect(refusal(played(match, card(LOWER, 'l1', ['f4'], ['red'])))).toBe('cardNotInHand'); // in hand, unknown card
  });

  it('a payment that does not work', () => {
    expect(refusal(played(holding('blink'), card(LOWER, 'blink', ['d6'], ['red'])))).toBe('notEnoughCrystals');
  });

  it('a square the card does not allow, and the wrong number of squares', () => {
    const match = holding('bolt');

    expect(refusal(played(match, card(LOWER, 'bolt', ['d8'], ['red'])))).toBe('badChoice'); // a hero, not a minion
    expect(refusal(played(match, card(LOWER, 'bolt', ['e5'], ['red'])))).toBe('badChoice'); // nobody there
    expect(refusal(played(match, card(LOWER, 'bolt', [], ['red'])))).toBe('badChoice'); // none given
    expect(refusal(played(match, card(LOWER, 'bolt', ['f4', 'f4'], ['red'])))).toBe('badChoice'); // one too many
  });

  it('a card played out of turn, or while a crystal waits for its colour', () => {
    const owed = newMatch(
      parsePosition(BOARD),
      RULES,
      { lower: { deck: ['l1'], hand: ['bolt'], crystals: { available: ['red'], spent: [] } }, upper: { deck: ['u1'] } },
      LOWER,
      CARDS,
    ).match;

    expect(owed.phase).toBe('consecrating');
    expect(refusal(played(owed, card(LOWER, 'bolt', ['f4'], ['red'])))).toBe('awaitingConsecration');
    expect(refusal(played(holding('bolt'), card(UPPER, 'bolt', ['f4'], ['red'])))).toBe('notYourTurn');
  });

  it('a card when the match was handed no cards at all', () => {
    const bare = newMatch(parsePosition(BOARD), RULES, {
      lower: { deck: ['l1'], hand: ['bolt'], crystals: { available: ['red'], spent: [] } },
      upper: { deck: ['u1'] },
    }).match;
    const ready = play(bare, consecrate(LOWER, 'red')).match;

    expect(refusal(played(ready, card(LOWER, 'bolt', ['f4'], ['red'])))).toBe('cardNotInHand');
  });
});
