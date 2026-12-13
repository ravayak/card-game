import { describe, expect, it } from 'vitest';
import {
  LOWER,
  UPPER,
  type Unit,
  controlOf,
  controlOfSide,
  escapesOf,
  isCornered,
  isInCheck,
  parsePosition,
  renderPosition,
  squareFromName,
  squareName,
} from '../board';
import { type Card, DOES, GENERIC, problemsWith } from '../cards';
import { MELEE } from '../classes';
import { type Action } from './action';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { boardInForce } from './in-force';
import { apply, crystalsFor } from './spell';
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

/**
 * The six spells of the story, written here as data and nowhere else in the
 * engine: if they play, a card plays without a line of code of its own.
 * Their names are the ones of `Docs/classes/`; their numbers are made up.
 */
const CARDS: readonly Card[] = [
  // Chamberlain — the engine stops the turn at the draw and asks him: throw the
  // card that just arrived, or keep it (3.7). His power asks for no choice.
  {
    id: 'chamberlain',
    cost: { [GENERIC]: 2 },
    unit: { speed: 1, power: { choices: [], effects: [{ does: 'discard' }] } },
  },
  // Bolt — kills a minion four squares off, through anything.
  {
    id: 'bolt',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }], effects: [{ does: 'kill', what: 0 }] },
  },
  // Precision Shot — the same, six squares off: the range is the card's.
  {
    id: 'precision-shot',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 6 }], effects: [{ does: 'kill', what: 0 }] },
  },
  // Blink — the hero to a free, uncontrolled square three off.
  {
    id: 'blink',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'square', range: 3, must: ['empty', 'uncontrolled'] }],
      effects: [{ does: 'teleport', who: 'hero', to: 0 }],
    },
  },
  // Retreat — the hero two squares, away from every enemy.
  {
    id: 'retreat',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', range: 2, must: ['empty', 'awayFromEnemies'] }],
      effects: [{ does: 'teleport', who: 'hero', to: 0 }],
    },
  },
  // Push Back — pushes a unit or a hero one square, four off, along a clear line.
  {
    id: 'push-back',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', range: 4, sight: true }], effects: [{ does: 'push', who: 0 }] },
  },
  // Swap — exchanges two of your own units, anywhere.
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
  // Second Wind — it turns one of your shooters AND hands back an activation:
  // one card, two effects, exactly as `Docs/classes/` prints it.
  {
    id: 'second-wind',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', range: 4 }],
      effects: [
        { does: 'face', who: 0 },
        { does: 'giveActivation', to: 0, count: 1 },
      ],
    },
  },
  // A card that really summons — `ghost-summon` prints no unit on
  // purpose, to be refused. This one puts a pikeman down in your own camp.
  {
    id: 'call-pikeman',
    cost: { [GENERIC]: 1 },
    unit: { coverage: { shape: 'cross', range: 1 }, speed: 1 },
    spell: { choices: [{ what: 'square', must: ['empty', 'homeZone'] }], effects: [{ does: 'summon', where: 0 }] },
  },
  // **Anointing** — a token of armour to one of your units, the hero included
  // (3.11). The Priest's card, and the whole of `armor` without a zone.
  {
    id: 'anointing',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', range: 4 }],
      effects: [{ does: 'armor', to: 0, count: 1 }],
    },
  },
  // **Bark** — the same token, over a three-by-three square, to **your** units
  // and the hero among them. The card that asked for the zone.
  {
    id: 'bark',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'square', range: 4 }],
      effects: [{ does: 'armor', to: 0, count: 1, zone: { what: 'unit', whose: 'friend', shape: 'star', range: 1 } }],
    },
  },
  // **Grove** — every FREE square next to one of your minions becomes a wood.
  // The zone aims at squares, and its own `must` does the filtering: the
  // minion's own square is taken, so it falls out by itself.
  {
    id: 'grove-of-woods',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', role: 'minion', range: 4 }],
      effects: [
        {
          does: 'ground',
          where: 0,
          ground: { blocksSight: true },
          zone: { what: 'square', must: ['empty'], shape: 'star', range: 1 },
        },
      ],
    },
  },
  // A card the validator REFUSES — a power that turns a shooter. It is handed to
  // the match on purpose, to prove the engine answers rather than writing an
  // undefined direction on the board (3.8). `usePower` carries no direction.
  {
    id: 'turning-post',
    cost: { [GENERIC]: 1 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      power: { choices: [{ what: 'unit', whose: 'friend', from: 'self', range: 2 }], effects: [{ does: 'face', who: 0 }] },
    },
  },
  // Snare — a case object on an empty square of your own camp. The first enemy
  // minion to come in dies; a hero walks over it and nothing happens (3.8).
  {
    id: 'snare',
    cost: { [GENERIC]: 1 },
    spell: {
      // `protectsNobody` since 3.9: no object is ever laid in a fortress.
      choices: [{ what: 'square', must: ['empty', 'homeZone', 'hidesNothing', 'protectsNobody'] }],
      effects: [{ does: 'lay', where: 0, item: 'killer' }],
    },
  },
  // **Hidden Snare** — the same, laid where the other camp does not see it
  // (3.14). The word is on the card, and the board carries it afterwards.
  {
    id: 'hidden-snare',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', must: ['empty', 'homeZone', 'hidesNothing', 'protectsNobody'] }],
      effects: [{ does: 'lay', where: 0, item: 'killer', hidden: true }],
    },
  },
  // Force Wall — walled ground on an empty square next to one of your units.
  {
    id: 'force-wall',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [
        { what: 'unit', whose: 'friend' },
        { what: 'square', from: 0, range: 1, must: ['empty'] },
      ],
      effects: [
        { does: 'ground', where: 1, ground: { blocksMovement: 'everybody', blocksSight: true } },
        // It takes itself away two hand-overs later, as the real card does — and
        // it gives back whatever it was covering (settled 2026-09-27). Without
        // this second effect the test card was not a Force Wall at all, and the
        // blocker of review 3.9 could not be written against it.
        { does: 'hold', change: { does: 'unground' }, on: 1, turns: 2 },
      ],
    },
  },
  // Burn-off — razes the terrain on a square that carries some (3.9). The red
  // Mage burns, the black Druid rots: the engine knows only the act (ADR-05).
  {
    id: 'burn-off',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', must: ['hasGround'] }],
      effects: [{ does: 'raze', where: 0 }],
    },
  },
  // Awaken — each named wood of the zone stands up as a tree (3.16). One
  // gesture: the terrain goes and the creature lands, or neither does.
  {
    id: 'awakening',
    cost: { [GENERIC]: 2 },
    unit: { coverage: { shape: 'cross', range: 1 }, armor: 1 },
    spell: {
      choices: [{ what: 'square', range: 4, must: ['hasGround'], name: 'wood' }],
      effects: [
        {
          does: 'raise',
          where: 0,
          zone: { what: 'square', shape: 'star', range: 1, must: ['empty', 'hasGround'], name: 'wood' },
        },
      ],
    },
  },
  // Ram — breaks ONE named terrain, and only that one (3.16).
  {
    id: 'battering-ram',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', must: ['hasGround'], name: 'fortress' }],
      effects: [{ does: 'raze', where: 0 }],
    },
  },
  // Watchtower — a platform in your own camp: two squares more of range.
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
  // Le Herald — it offers an activation to a friendly unit next to it.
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
  // A body that prints nothing but itself — the Pavise.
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
  // Hunter’s Eye — a change that holds: +2 of range until the end of the turn.
  {
    id: 'hunters-eye',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend' }],
      effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 1 }],
    },
  },
  // Necrosis — it lays a reaction **on the match**, with a date: until then,
  // every enemy minion that dies grows a body on its own square (3.15).
  {
    id: 'necrosis',
    cost: { [GENERIC]: 1 },
    unit: {},
    spell: {
      choices: [],
      effects: [
        {
          does: 'watch',
          turns: 2,
          trigger: {
            when: 'killed',
            does: {
              choices: [
                { what: 'unit', from: 'event', range: 0, whose: 'enemy', role: 'minion' },
                { what: 'square', from: 0, range: 0, must: ['empty'] },
              ],
              effects: [{ does: 'summon', where: 1 }],
            },
          },
        },
      ],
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
const card = (by: string, id: string, squares: string[], pay: string[], facing?: string): Action =>
  ({ type: 'playCard', by, card: id, choices: squares.map(s), pay, ...(facing === undefined ? {} : { facing }) } as Action);
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: s(from), target: s(target) } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: s(from), to: s(to) } as Action);
const types = (events: readonly { type: string }[]) => events.map((event) => event.type);
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();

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
  it('are these fifteen, and no others', () => {
    // Written in clear: a word lost from the list turns this red.
    expect([...DOES]).toEqual([
      'summon',
      'ground',
      'raze',
      'raise',
      'lay',
      'armor',
      'kill',
      'teleport',
      'push',
      'swapPlaces',
      'giveActivation',
      'face',
      'hold',
      'discard',
      'watch',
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

  it('plays the fifteenth, and the match remembers THAT too — in its own list', () => {
    // `watch` is the second word whose mark is not on the board (3.15), and it
    // goes in the other list: a modifier changes a value the board in force
    // reads again, a reaction adds effects. Two trades, two lists.
    const played = play(holding('necrosis', BOARD, ['red']), card(LOWER, 'necrosis', [], ['red']));

    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'watchLaid']);
    expect(played.match.modifiers).toEqual([]);
    expect(played.match.watching).toHaveLength(1);
    expect(played.match.watching[0]).toMatchObject({ card: 'necrosis', side: 'lower', until: 2 });
  });

  /**
   * **Range reaches a hero too** (review 3.13, major 4). Before the repair the
   * card answered two opposite things about the same hero: `badChoice` to one
   * who had never turned — he carried no `coverage` to read — and *accepted*,
   * crystals spent, nothing changed, to one who had.
   */
  it('lengthens a HERO, whose reach comes from his class', () => {
    const heroes = 'd4:king@lower/move-1/hero:hunter d8:queen@upper/move-1/hero';
    const played = play(holding('hunters-eye', heroes, ['red']), card(LOWER, 'hunters-eye', ['d4'], ['red', 'red']));

    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'held']);
    // His bow was four squares north; it is six, and the board shows it.
    const hero = boardInForce(played.match).unitAt(squareFromName('d4')) as Unit;
    expect(controlOf(hero, boardInForce(played.match)).squares()).toHaveLength(4);
    const longer = 'd2:king@lower/move-1/hero:hunter d8:queen@upper/move-1/hero';
    const far = play(holding('hunters-eye', longer, ['red']), card(LOWER, 'hunters-eye', ['d2'], ['red', 'red'])).match;
    const archer = boardInForce(far).unitAt(squareFromName('d2')) as Unit;
    expect(controlOf(archer, boardInForce(far)).squares().map(squareName)).toEqual(['d3', 'd4', 'd5', 'd6', 'd7', 'd8']);
  });

  it('refuses to lengthen a hero whose class gives him no reach at all', () => {
    // A hero of no class reaches nothing, so there is nothing to lengthen —
    // and the card is refused before a crystal is spent, like for a body with
    // no reach. *(It was the Thief until story 3.18 gave him his poison: the
    // six classes all reach something now.)*
    const none = 'd4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const played = play(holding('hunters-eye', none, ['red']), card(LOWER, 'hunters-eye', ['d4'], ['red', 'red']));

    expect(played.events[0]).toMatchObject({ because: 'badChoice' });
    expect(played.match.sides.lower.hand).toContain('hunters-eye');
  });

  /**
   * **`now` is what the piece really carries**, blessing included (3.18). The
   * Priest's token is read and never written, so a card that writes one on a
   * blessed minion used to report one where the piece held two.
   */
  it('counts the Priest’s blessing in what a card of armour says the piece now carries', () => {
    // The guard on c4 stands beside his Priest hero on d4, so he already
    // carries one token nobody wrote. The Anointing writes a second.
    const blessed = 'd4:king@lower/move-1/hero:priest c4:guard@lower/cross:1/move-1 d8:queen@upper/move-1/hero';
    const played = play(holding('anointing', blessed), card(LOWER, 'anointing', ['c4'], ['red']));
    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'armorGiven']);
    expect(played.events.find((event) => event.type === 'armorGiven')).toMatchObject({ id: 'guard', now: 2 });

    // The same card on the same guard, with the Priest four squares off —
    // far enough not to bless him, near enough for the card to reach: one.
    const alone = blessed.replace('d4:king@lower/move-1/hero:priest', 'g4:king@lower/move-1/hero:priest');
    const far = play(holding('anointing', alone), card(LOWER, 'anointing', ['c4'], ['red']));
    expect(far.events.find((event) => event.type === 'armorGiven')).toMatchObject({ id: 'guard', now: 1 });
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
    // The direction is the PLAYER'S, carried by the action — the card prints
    // none (3.8). The archer looked north; it is sent west, a direction nothing
    // in the card or the board could have produced on its own.
    const { match, events } = play(before, card(LOWER, 'second-wind', ['c4'], ['red'], 'w'));

    // One card, two effects, in the order the card writes them.
    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'faced', 'activationGiven']);
    expect(events[2]).toEqual({ type: 'faced', side: 'lower', id: 'archer', facing: 'w' });
    expect(events[3]).toEqual({ type: 'activationGiven', side: 'lower', id: 'archer', left: 4 });
    expect(match.board.unitAt(s('c4'))?.coverage).toEqual({ shape: 'ray', range: 3, facing: 'w' });
    expect(match.sides.lower.activations).toBe(before.sides.lower.activations + 1);
    // And the board stays readable: the shape and its direction agree.
    expect(() => controlOfSide(LOWER, match.board)).not.toThrow();
  });

  it('second-wind sends the shooter wherever the player says — each of the eight', () => {
    // The card carried `east` until 3.8, so it always turned east whatever the
    // player wanted. Eight directions, eight results: nothing but the action
    // decides (3.8).
    const shooters = 'd4:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero';
    for (const facing of ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']) {
      const { match } = play(holding('second-wind', shooters), card(LOWER, 'second-wind', ['c4'], ['red'], facing));
      expect(match.board.unitAt(s('c4'))?.coverage).toEqual({ shape: 'ray', range: 3, facing });
    }
  });

  it('second-wind is refused when no direction comes with it, and when the direction is not one', () => {
    const shooters = 'd4:king@lower/move-1/hero c4:archer@lower/ray:3:n f4:orc@upper d8:queen@upper/move-1/hero';
    const before = holding('second-wind', shooters);

    const silent = card(LOWER, 'second-wind', ['c4'], ['red']);
    expect(play(before, silent).events).toEqual([{ type: 'refused', action: silent, because: 'noFacingGiven' }]);

    const wrong = card(LOWER, 'second-wind', ['c4'], ['red'], 'up');
    expect(play(before, wrong).events).toEqual([{ type: 'refused', action: wrong, because: 'unknownFacing' }]);

    // Refused before a crystal is spent, and the card stays in hand.
    expect(play(before, silent).match.sides.lower.hand).toContain('second-wind');
    expect(play(before, silent).match.sides.lower.crystals).toEqual({ available: ['red'], spent: [] });
  });

  it('refuses to turn a unit whose shape reads no direction — it does not write one on it', () => {
    // The pikeman of the board: a cross holds its four neighbours whichever way
    // it looks. Refused, and the board is left exactly as it was (3.6).
    const played = play(holding('second-wind'), card(LOWER, 'second-wind', ['c4'], ['red'], 'n'));

    expect(played.events).toEqual([
      { type: 'refused', action: card(LOWER, 'second-wind', ['c4'], ['red'], 'n'), because: 'nothingToTurn' },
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

  /**
   * **A hero reads his class, through both doors** (review 3.13, major 5).
   * Only the `face` ACTION had been repaired; the card effect still read the
   * shape written on the unit, and a hero has none — so Second Wind answered
   * `nothingToTurn` on a Hunter hero who had never turned.
   */
  it('turns a HERO Chasseur, whose shape comes from his class and not from the notation', () => {
    const heroes = 'd4:king@lower/move-1/hero:hunter d8:queen@upper/move-1/hero';
    const played = play(holding('second-wind', heroes), card(LOWER, 'second-wind', ['d4'], ['red'], 'e'));

    expect(played.events.map((event) => event.type)).toEqual(['cardPlayed', 'crystalsSpent', 'faced', 'activationGiven']);
    // His bow looked north, towards the enemy; it now looks east, with the
    // range of 4 his class prints — never the range written on the board.
    const turned = boardInForce(played.match).unitAt(squareFromName('d4')) as Unit;
    expect(controlOf(turned, boardInForce(played.match)).squares().map(squareName).sort()).toEqual(['e4', 'f4', 'g4', 'h4']);
  });

  it('refuses to turn a hero whose class reads no direction, and one with no class at all', () => {
    const star = 'd4:king@lower/move-1/hero:mage d8:queen@upper/move-1/hero';
    expect(
      play(holding('second-wind', star), card(LOWER, 'second-wind', ['d4'], ['red'], 'e')).events[0],
    ).toMatchObject({ because: 'nothingToTurn' });

    const none = 'd4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    expect(
      play(holding('second-wind', none), card(LOWER, 'second-wind', ['d4'], ['red'], 'e')).events[0],
    ).toMatchObject({ because: 'nothingToTurn' });
  });

  it('refuses a body that reaches nothing — the card is right, the unit is wrong', () => {
    // Turning a body with no reach is a **choice** that cannot be taken, and the
    // player is told so; the card itself is well written (review 3.5).
    const bodies = 'd4:king@lower/move-1/hero c4:pavise@lower f4:orc@upper d8:queen@upper/move-1/hero';
    const played = play(holding('second-wind', bodies), card(LOWER, 'second-wind', ['c4'], ['red'], 'n'));

    expect(played.events).toEqual([
      { type: 'refused', action: card(LOWER, 'second-wind', ['c4'], ['red'], 'n'), because: 'nothingToTurn' },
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

  /**
   * **A piece in a fortress cannot be named by a spell** (3.9, settled
   * 2026-10-09) — *« elle ne peut pas être ciblée dans une forteresse »*.
   *
   * Friend as well as enemy: nothing reaches in, so nothing helps either. It is
   * the same trade as the rest of the fortress.
   *
   * ⚠️ **As long as the piece keeps quiet there** (4.9): once it has shot or
   * cast from its shelter it is `exposed`, and a spell names it — a friendly
   * one as readily as an enemy one, the camouflage having gone for everybody.
   * The pieces below never act, so the refusals hold. The exposed side of the
   * rule is `match/shelter.test.ts`.
   */
  describe('a fortress and the spells that name a unit', () => {
    const SHELTERED = `${BOARD} f4:blocks-sight+protects`;

    it('refuses a kill that names the piece inside', () => {
      // `bolt` kills an enemy minion; the orc on f4 is one, and sheltered.
      expect(types(play(holding('bolt', SHELTERED), card(LOWER, 'bolt', ['f4'], ['red'])).events)).toEqual(['refused']);
      // The very same card, the very same orc, on bare ground: it dies.
      expect(types(play(holding('bolt', BOARD), card(LOWER, 'bolt', ['f4'], ['red'])).events)).toContain('killed');
    });

    it('refuses a card that names one of YOUR OWN pieces inside', () => {
      // The price of the shelter: nothing reaches in, so nothing helps either.
      // `swap` names two friends — the hero on d4 and the guard on c4.
      const mine = `${BOARD} c4:blocks-sight+protects`;
      const pay = ['red', 'red'];

      expect(types(play(holding('swap', mine, pay), card(LOWER, 'swap', ['d4', 'c4'], pay)).events)).toEqual([
        'refused',
      ]);
      // The very same exchange on bare ground goes through.
      expect(
        types(play(holding('swap', BOARD, pay), card(LOWER, 'swap', ['d4', 'c4'], pay)).events),
      ).toContain('swappedPlaces');
    });

    /**
     * **The two things the shelter does NOT stop** — pinned here because the
     * document promised more than the code did, and it is the document that was
     * wrong (major, second review of 3.9).
     */
    it('refuses to lay an object in a fortress, and lays it on bare ground', () => {
      /**
       * *« Il ne pose pas de piège sur une forteresse — IMPOSSIBLE »* (settled
       * 2026-10-09). A snare there would kill whoever came to shelter, which is
       * the one thing a shelter is for.
       *
       * The validator makes every card that lays **ask** for a square that
       * shelters nobody; this test is the other half — the question is really
       * put to the ground.
       */
      const fort = `${BOARD} b1:blocks-sight+protects`;

      expect(types(play(holding('snare', fort), card(LOWER, 'snare', ['b1'], ['red'])).events)).toEqual(['refused']);
      // The square beside it, bare, takes the snare.
      expect(types(play(holding('snare', fort), card(LOWER, 'snare', ['b2'], ['red'])).events)).toContain('laid');
    });

    it('lets a hero teleport OUT of his own fortress', () => {
      // `blink` chooses a SQUARE; the hero is named by the effect, never by a
      // choice. And a shelter stops what comes in, not what goes out.
      const inside = 'd4:blocks-sight+protects d4:king@lower/move-1/hero c4:guard@lower/cross:1/move-1 f4:orc@upper d8:queen@upper/move-1/hero';
      const pay = ['red', 'red'];
      const { match, events } = play(holding('blink', inside, pay), card(LOWER, 'blink', ['d6'], pay));

      expect(types(events)).toContain('teleported');
      expect(match.board.unitAt(s('d6'))?.hero).toBe(true);
      expect(match.board.unitAt(s('d4'))).toBeUndefined();
    });

    it('leaves the SQUARE nameable — only the piece on it is out of reach', () => {
      // The card that razes names a square, not a unit, so a fortress is razed
      // like any other ground. Otherwise nothing could ever answer one.
      const { match } = play(holding('burn-off', SHELTERED), card(LOWER, 'burn-off', ['f4'], ['red']));

      expect(match.board.terrainAt(s('f4'))).toBeUndefined();
    });
  });

  /**
   * **Razing is the answer to what grows and stays** (3.9). The terrain is the
   * only permanent thing in the game, so it is the only thing that needs one.
   */
  describe('burn-off razes the ground, at once and for good', () => {
    const WITH_WOOD = `${BOARD} f6:blocks-sight+cost-2`;

    it('takes the terrain away, and says so', () => {
      const { match, events } = play(holding('burn-off', WITH_WOOD), card(LOWER, 'burn-off', ['f6'], ['red']));

      expect(events[2]).toEqual({ type: 'razed', side: 'lower', square: s('f6') });
      expect(match.board.terrainAt(s('f6'))).toBeUndefined();
      // What the wood hid is reachable again, in the same turn.
      expect(match.board.cover().has(s('f6'))).toBe(false);
      expect(match.board.blocksSight().has(s('f6'))).toBe(false);
    });

    it('is refused on a square that carries nothing — the card asks for ground', () => {
      // `hasGround` is what makes the screen light up only what there is to
      // raze; without it a crystal would buy nothing, in silence.
      expect(types(play(holding('burn-off', WITH_WOOD), card(LOWER, 'burn-off', ['f5'], ['red'])).events)).toEqual([
        'refused',
      ]);
    });

    /**
     * **The blocker of the 3.9 review, and the user's answer**: razing a Force
     * Wall *« révèle ce qu'il cachait »* — and **at once**, not at the sweep
     * two hand-overs later.
     *
     * The wall covers a hill, it does not destroy it (settled 2026-09-27). So
     * razing the wall gives the hill back; otherwise a card at two crystals
     * could wipe a permanent part of the board out for good, by being laid on
     * it and then razed.
     */
    it('razing a Force Wall gives back the ground it was covering, at once', () => {
      const onAHill = `${BOARD} c5:range-up-1`;
      const walled = play(holding('force-wall', onAHill, ['red']), card(LOWER, 'force-wall', ['c4', 'c5'], ['red']));

      // The wall is there, and the hill is hidden under it.
      expect(walled.match.board.terrainAt(s('c5'))).toMatchObject({ blocksMovement: 'everybody' });
      expect(walled.match.modifiers.some((one) => one.change.does === 'unground')).toBe(true);

      // Hand the wall's own card over to the other camp? No: raze it ourselves,
      // which is what a red Mage would do.
      const holdingBoth: Match = {
        ...walled.match,
        sides: { ...walled.match.sides, lower: { ...walled.match.sides.lower, hand: ['burn-off'], crystals: { available: ['red'], spent: [] } } },
      };
      const { match } = play(holdingBoth, card(LOWER, 'burn-off', ['c5'], ['red']));

      // **The hill is back, now** — not bare ground, and not two turns later.
      expect(match.board.terrainAt(s('c5'))).toEqual({ blocksMovement: 'nobody', blocksSight: false, moveCost: 1, rangeBonus: 1 });
      // And the modifier that was going to do it is gone, so the sweep will not
      // write the hill a second time over whatever stands there by then.
      expect(match.modifiers.some((one) => one.change.does === 'unground')).toBe(false);
    });

    it('razes to bare ground when the wall was covering nothing', () => {
      const walled = play(holding('force-wall', BOARD, ['red']), card(LOWER, 'force-wall', ['c4', 'c5'], ['red']));
      const holdingBoth: Match = {
        ...walled.match,
        sides: { ...walled.match.sides, lower: { ...walled.match.sides.lower, hand: ['burn-off'], crystals: { available: ['red'], spent: [] } } },
      };
      const { match } = play(holdingBoth, card(LOWER, 'burn-off', ['c5'], ['red']));

      expect(match.board.terrainAt(s('c5'))).toBeUndefined();
      expect(match.modifiers.some((one) => one.change.does === 'unground')).toBe(false);
    });

    it('leaves the unit standing there, and takes away what the ground gave it', () => {
      const onIt = `${BOARD} f6:blocks-sight+cost-2 f6:bow@upper/ray:2:s`;
      const { match } = play(holding('burn-off', onIt), card(LOWER, 'burn-off', ['f6'], ['red']));

      expect(match.board.unitAt(s('f6'))?.id).toBe('bow');
      // It was sheltered by the wood a moment ago; it is not any more.
      expect(match.board.cover().has(s('f6'))).toBe(false);
    });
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

// ---------------------------------------------------------------- the snare
//
// The Hunter's Snare: a **case object**, the third thing a square may carry
// beside a unit and terrain (3.8). Every way of arriving on a square is played
// here, and each one says whether the object springs.

describe('the snare — a case object on the board', () => {
  /** A match where that camp holds the card and plays first, on this position. */
  const held = (by: string, id: string, position: string, crystals = ['red']) => {
    const mine: SideStart = { deck: ['m1', 'm2'], hand: [id], crystals: { available: crystals, spent: [] } };
    const other: SideStart = { deck: ['o1', 'o2'] };
    const start: Record<'lower' | 'upper', SideStart> =
      by === LOWER ? { lower: mine, upper: other } : { lower: other, upper: mine };
    const made = newMatch(parsePosition(position), RULES, start, by as typeof LOWER, CARDS);
    return play(made.match, consecrate(by, 'red')).match;
  };
  const refused = (match: Match, action: Action) =>
    (play(match, action).events.find((event) => event.type === 'refused') as { because: string } | undefined)?.because;
  const bringing = (by: string, from: string, to: string, follows: [string, string][]): Action =>
    ({ type: 'move', by, from: s(from), to: s(to), bring: follows.map(([a, b]) => ({ from: s(a), to: s(b) })) } as Action);

  /**
   * **A snare the other camp does not see** — story 3.14, settled by the user
   * on the 2026-10-21. The card prints `hidden`, the board carries it, and
   * `renderPosition` leaves it out of what the other camp is shown.
   */
  describe('laid hidden', () => {
    /** An enemy minion on b2, able to walk — and b1 free, in the lower camp. */
    const NEAR = 'd4:king@lower/move-1/hero b2:orc@upper/move-1 d8:queen@upper/move-1/hero';
    const laid = () => play(held(LOWER, 'hidden-snare', NEAR), card(LOWER, 'hidden-snare', ['b1'], ['red']));

    it('says exactly what a visible one says — laying hidden changes no event', () => {
      const { events } = laid();
      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'laid']);
      expect(events[2]).toEqual({ type: 'laid', side: 'lower', square: s('b1') });
    });

    /**
     * ⚠️ **And that is a debt, not a proof** (review 3.14, major 3).
     *
     * The test above says the event does not carry the word `hidden`. It
     * carries **the square**, and the square *is* the secret — so a camp handed
     * the raw stream of events learns where the object is.
     *
     * **Nothing filters events by camp today**: `seenBy` lives in
     * `board/notation.ts` and in the simulation, nowhere else. What is
     * hidden is hidden **on the board**, which is what one is shown; the
     * events are the engine's answer to whoever played, and deciding which
     * camp receives which is the screen's and the server's question — Epic 4.
     */
    it('CARRIES THE SQUARE ALL THE SAME — nothing filters events by camp', () => {
      const { events } = laid();
      // Written down so that the day events are filtered, this turns red and
      // somebody reads the note above.
      expect(events[2]).toMatchObject({ square: s('b1') });
    });

    it('puts a HIDDEN object on the board, and the other camp is not shown it', () => {
      const { match } = laid();
      expect(match.board.itemAt(s('b1'))).toEqual({ does: 'killer', side: 'lower', hidden: true });
      expect(renderPosition(match.board, LOWER)).toContain('b1:killer@lower/hidden');
      expect(renderPosition(match.board, UPPER)).not.toContain('b1');
      // And the whole truth still carries it: that is what the journal keeps.
      expect(renderPosition(match.board)).toContain('b1:killer@lower/hidden');
    });

    it('SPRINGS ALL THE SAME: hidden is not asleep', () => {
      // The enemy minion walks onto a square his own position says is empty.
      const walked = play(
        play(laid().match, endTurn(LOWER)).match,
        { type: 'consecrate', by: UPPER, color: 'red' } as Action,
      ).match;
      const { match, events } = play(walked, { type: 'move', by: UPPER, from: s('b2'), to: s('b1') } as Action);

      expect(types(events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed']);
      expect(match.board.unitAt(s('b1'))).toBeUndefined();
      expect(match.board.itemAt(s('b1'))).toBeUndefined();
    });

    it('and the visible snare is unchanged — nothing of 3.8 moved', () => {
      const { match } = play(held(LOWER, 'snare', NEAR), card(LOWER, 'snare', ['b1'], ['red']));
      expect(match.board.itemAt(s('b1'))).toEqual({ does: 'killer', side: 'lower' });
      expect(renderPosition(match.board, UPPER)).toContain('b1:killer@lower');
    });
  });

  it('is laid on an empty square of its own camp, and the board carries it', () => {
    const { match, events } = play(held(LOWER, 'snare', BOARD), card(LOWER, 'snare', ['b1'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'laid']);
    expect(events[2]).toEqual({ type: 'laid', side: 'lower', square: s('b1') });
    expect(match.board.itemAt(s('b1'))).toEqual({ does: 'killer', side: 'lower' });
    // It is neither a unit nor terrain: the two other inhabitants are untouched.
    expect(match.board.unitAt(s('b1'))).toBeUndefined();
    expect(match.board.terrainAt(s('b1'))).toBeUndefined();
  });

  it('is refused outside its own camp, and on a square that is taken', () => {
    // b5 is nobody's camp: the lower camp is rows one and two.
    expect(refused(held(LOWER, 'snare', BOARD), card(LOWER, 'snare', ['b5'], ['red']))).toBe('badChoice');

    const crowded = 'd4:king@lower/move-1/hero b1:guard@lower/cross:1 f4:orc@upper d8:queen@upper/move-1/hero';
    expect(refused(held(LOWER, 'snare', crowded), card(LOWER, 'snare', ['b1'], ['red']))).toBe('badChoice');
  });

  it('kills the first enemy minion that WALKS in, and goes with it', () => {
    const position = 'b2:killer@lower d4:king@lower/move-1/hero b3:orc@upper/move-1 d8:queen@upper/move-1/hero';
    const { match, events } = play(held(UPPER, 'bolt', position), move(UPPER, 'b3', 'b2'));

    // The object springs **after** the step is paid for: the activation belongs
    // to the step, and what the step set off comes next (3.10 — the trigger is
    // read off the events once the action is done, not sewn into it).
    expect(types(events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed']);
    expect(events[2]).toEqual({ type: 'sprung', side: 'lower', square: s('b2') });
    expect(events[3]).toEqual({ type: 'killed', side: 'upper', id: 'orc', square: s('b2'), by: 'killer' });
    // The minion is gone, and so is the object: it serves once.
    expect(match.board.unitAt(s('b2'))).toBeUndefined();
    expect(match.board.itemAt(s('b2'))).toBeUndefined();
  });

  it('never touches a hero — he walks over it, and it stays', () => {
    // `Docs/classes/`, in as many words: a card played from the hand may cost
    // material, never the match. This is the test that has to bite.
    const position = 'b2:killer@lower d4:king@lower/move-1/hero b3:queen@upper/move-1/hero';
    const { match, events } = play(held(UPPER, 'bolt', position), move(UPPER, 'b3', 'b2'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
    expect(match.board.unitAt(s('b2'))?.hero).toBe(true);
    expect(match.board.itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });
    expect(match.over).toBeUndefined();
  });

  it('ignores its own camp, and stays in place', () => {
    const position =
      'b2:killer@lower b3:guard@lower/cross:1/move-1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const { match, events } = play(held(LOWER, 'bolt', position), move(LOWER, 'b3', 'b2'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
    expect(match.board.unitAt(s('b2'))?.id).toBe('guard');
    expect(match.board.itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });
  });

  it('springs on a minion PUSHED onto it — arriving is arriving', () => {
    // Push Back and the Snare combine, which is what the Hunter's kit promises:
    // answer (a) of the story's second question, settled 2026-10-03.
    // Pushed straight away from the hero: from d4 through c3, the orc lands on b2.
    const position = 'b2:killer@lower d4:king@lower/move-1/hero c3:orc@upper d8:queen@upper/move-1/hero';
    const { match, events } = play(held(LOWER, 'push-back', position), card(LOWER, 'push-back', ['c3'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'pushed', 'sprung', 'killed']);
    expect(match.board.unitAt(s('b2'))).toBeUndefined();
    expect(match.board.itemAt(s('b2'))).toBeUndefined();
  });

  it('springs on a creature SUMMONED onto it', () => {
    // No pair of today's cards makes this happen — the Hunter lays his snare in
    // his own camp, and a creature is summoned in its own. The object is put
    // there as a fixture, because the **mechanism** is what is read: story 3.10
    // will lay objects elsewhere.
    const position = 'b2:killer@upper d4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const { match, events } = play(held(LOWER, 'call-pikeman', position), card(LOWER, 'call-pikeman', ['b2'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned', 'sprung', 'killed']);
    expect(match.board.unitAt(s('b2'))).toBeUndefined();
    expect(match.board.itemAt(s('b2'))).toBeUndefined();
  });

  it('does not spring on a hero TELEPORTED onto it', () => {
    const position = 'b2:killer@upper d4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const pay = ['red', 'red'];
    const { match, events } = play(held(LOWER, 'blink', position, pay), card(LOWER, 'blink', ['b2'], pay));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'teleported']);
    expect(match.board.unitAt(s('b2'))?.hero).toBe(true);
    expect(match.board.itemAt(s('b2'))).toEqual({ does: 'killer', side: 'upper' });
  });

  it('springs on each of two units that TRADE places, in the order written', () => {
    const position =
      'b2:killer@upper g7:killer@upper b2:guard@lower/cross:1 g7:melee@lower/star:1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const pay = ['red', 'red'];
    const { match, events } = play(held(LOWER, 'swap', position, pay), card(LOWER, 'swap', ['b2', 'g7'], pay));

    expect(types(events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'swappedPlaces',
      'sprung',
      'killed',
      'sprung',
      'killed',
    ]);
    // **By the object's own square, lowest first** — b2 is square 9, g7 is 54,
    // so the object on b2 springs first and kills the melee that arrived there
    // (3.10). The order used to be the one the event names its two squares in;
    // it is now read off the position, which does not depend on how an event is
    // written.
    expect(events[4]).toEqual({ type: 'killed', side: 'lower', id: 'melee', square: s('b2'), by: 'killer' });
    expect(events[6]).toEqual({ type: 'killed', side: 'lower', id: 'guard', square: s('g7'), by: 'killer' });
    expect(match.board.unitAt(s('g7'))).toBeUndefined();
    expect(match.board.unitAt(s('b2'))).toBeUndefined();
  });

  it('springs on the friend a Thief displaces', () => {
    // The hero stands ON the object and nothing happened — he never arrived on
    // it, and it never touches a hero anyway. The friend he trades with does
    // arrive, and dies there.
    const position =
      'd4:killer@upper d4:king@lower/move-1/hero:thief c5:melee@lower/star:1 d8:queen@upper/move-1/hero';
    const { match, events } = play(held(LOWER, 'bolt', position), move(LOWER, 'd4', 'c5'));

    expect(types(events)).toEqual(['swapped', 'activationsSpent', 'sprung', 'killed']);
    expect(events[3]).toEqual({ type: 'killed', side: 'lower', id: 'melee', square: s('d4'), by: 'killer' });
    expect(match.board.unitAt(s('c5'))?.hero).toBe(true);
    expect(match.board.itemAt(s('d4'))).toBeUndefined();
  });

  it('springs on the Escort that FOLLOWS its hero', () => {
    const position =
      'c3:killer@upper d4:king@lower/move-1/hero c4:escort@lower/star:1/move-1/follows d8:queen@upper/move-1/hero';
    const { match, events } = play(held(LOWER, 'bolt', position), bringing(LOWER, 'd4', 'd3', [['c4', 'c3']]));

    expect(types(events)).toEqual(['moved', 'followed', 'activationsSpent', 'sprung', 'killed']);
    expect(match.board.unitAt(s('c3'))).toBeUndefined();
    expect(match.board.itemAt(s('c3'))).toBeUndefined();
  });

  it('does NOT spring on the square NEXT to it', () => {
    // An object hears an arrival **on its own square** and nowhere else. Without
    // that, a snare would kill whatever walked past it, and laying one would
    // close nine squares instead of one (measured by mutation, 2026-10-09).
    const position = 'b2:killer@lower d4:king@lower/move-1/hero b4:orc@upper/move-1 d8:queen@upper/move-1/hero';
    const { match, events } = play(held(UPPER, 'bolt', position), move(UPPER, 'b4', 'b3'));

    expect(types(events)).toEqual(['moved', 'activationsSpent']);
    expect(match.board.unitAt(s('b3'))?.id).toBe('orc');
    expect(match.board.itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });
  });

  it('never touches a hero PUSHED onto it either', () => {
    // Walking over one is tested above. Being put there by a card is the other
    // way a hero reaches a square, and the rule is the same: material, never
    // the match.
    // The upper hero on d6 pushes the lower one from d4 onto d3 — and the
    // object is ON d3, so the hero arrives right on it.
    const position = 'd3:killer@upper d4:king@lower/move-1/hero d6:queen@upper/move-1/hero';
    const pushed = play(held(UPPER, 'push-back', position, ['red']), {
      type: 'playCard',
      by: UPPER,
      card: 'push-back',
      choices: [s('d4')],
      pay: ['red'],
    } as Action);

    expect(types(pushed.events)).toEqual(['cardPlayed', 'crystalsSpent', 'pushed']);
    expect(pushed.match.board.unitAt(s('d3'))?.hero).toBe(true);
    // The object is still waiting: it never touches a hero.
    expect(pushed.match.board.itemAt(s('d3'))).toEqual({ does: 'killer', side: 'upper' });
    expect(pushed.match.over).toBeUndefined();
    expect(pushed.match.board.heroOf(LOWER)).toBeDefined();
  });

  it("holds no square: check, the hero's escapes and mate know nothing of it", () => {
    // An object is not a unit. It must not close a square, or a snare would
    // mate a hero all by itself — and a card from the hand would cost the match.
    const bare = 'd4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const ringed = [
      'c3:killer@upper',
      'c4:killer@upper',
      'c5:killer@upper',
      'd3:killer@upper',
      'd5:killer@upper',
      'e3:killer@upper',
      'e4:killer@upper',
      'e5:killer@upper',
    ].join(' ');

    const open = parsePosition(bare);
    const trapped = parsePosition(`${ringed} ${bare}`);
    const hero = (board: typeof open) => board.heroOf(LOWER) as never;

    expect(isInCheck(hero(trapped), trapped)).toBe(isInCheck(hero(open), open));
    expect(names(escapesOf(hero(trapped), trapped))).toEqual(names(escapesOf(hero(open), open)));
    expect(isCornered(hero(trapped), trapped)).toBe(false);
  });

  it('springs on the Escort that steps ASIDE for its hero in check', () => {
    // The tenth way of arriving: the hero is in check, his Escort gives him its
    // square and takes his. It arrives on the hero's old square — and the
    // object is there.
    const position =
      // The check comes from a MINION, as it does in a real match: since 3.13 a
      // hero holds what his class's power reaches, and this one has no class.
      'd4:killer@upper d4:king@lower/move-1/hero d5:escort@lower/star:1/move-1/lets-hero-through ' +
      'a4:archer@upper/ray:4:e h4:queen@upper/move-1/hero';
    const { match, events } = play(held(LOWER, 'bolt', position), move(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['swapped', 'activationsSpent', 'sprung', 'killed']);
    expect(events[3]).toEqual({ type: 'killed', side: 'lower', id: 'escort', square: s('d4'), by: 'killer' });
    expect(match.board.unitAt(s('d5'))?.hero).toBe(true);
    expect(match.board.itemAt(s('d4'))).toBeUndefined();
  });

  it('springs on a Rider that JUMPS onto it — only the square it lands on is read', () => {
    // A unit that goes in a line leaps over what is in the way; the object it
    // passes over is untouched, and the one it lands on springs.
    const position =
      'c4:killer@upper c2:killer@upper c1:rider@lower/star:1/move-3/line d1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const { match, events } = play(held(LOWER, 'bolt', position), move(LOWER, 'c1', 'c4'));

    expect(types(events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed']);
    expect(events[2]).toEqual({ type: 'sprung', side: 'upper', square: s('c4') });
    // The one it flew over is still waiting.
    expect(match.board.itemAt(s('c2'))).toEqual({ does: 'killer', side: 'upper' });
    expect(match.board.itemAt(s('c4'))).toBeUndefined();
  });

  it('is written in the notation, and read back the same — camp included', () => {
    const line = 'b2:killer@lower g7:killer@upper d4:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const board = parsePosition(line);

    expect(board.itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });
    expect(board.itemAt(s('g7'))).toEqual({ does: 'killer', side: 'upper' });
    expect(renderPosition(board)).toBe(line);
  });
});

describe('a power that would turn a shooter', () => {
  it('is refused by the validator, and answered by the engine rather than breaking the match', () => {
    const card = CARDS.find((one) => one.id === 'turning-post') as Card;

    // The validator says so first: a power carries no direction (3.8).
    expect(problemsWith([card], RULES).map((problem) => problem.says)).toEqual([
      'only a spell turns a shooter: a power carries no direction',
    ]);

    // And if one ever got through, the engine ANSWERS. The post is on c2, the
    // archer it would turn on c4, two squares off.
    const position = 'd1:king@lower/move-1/hero c2:turning-post@lower/cross:1 c4:archer@lower/ray:3:n d8:queen@upper/move-1/hero';
    const made = newMatch(parsePosition(position), RULES, {
      lower: { deck: ['one'], hand: [], crystals: { available: [], spent: [] } },
      upper: { deck: ['two'] },
    }, LOWER, CARDS);
    const ready = play(made.match, consecrate(LOWER, 'red')).match;
    const used = play(ready, { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('c4')] } as Action);

    expect(used.events).toEqual([
      { type: 'refused', action: { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('c4')] }, because: 'noFacingGiven' },
    ]);
    // Nothing was written on the archer: it still looks north.
    expect(used.match.board.unitAt(s('c4'))?.coverage).toEqual({ shape: 'ray', range: 3, facing: 'n' });
  });
});

/**
 * Giving armour, and the zone effect (3.11).
 *
 * The three cards are written **as data** in `CARDS` above, and nowhere in the
 * engine: if they play, they play without a line of code of their own.
 */
describe('a token of armour, and the zone (3.11)', () => {
  /** A match where that camp holds the card, plus the red the turn begins with. */
  const held = (by: string, id: string, position: string, crystals = ['red'], copies = 1) => {
    const hand = Array.from({ length: copies }, () => id);
    const mine: SideStart = { deck: ['m1', 'm2'], hand, crystals: { available: crystals, spent: [] } };
    const other: SideStart = { deck: ['o1', 'o2'] };
    const start: Record<'lower' | 'upper', SideStart> =
      by === LOWER ? { lower: mine, upper: other } : { lower: other, upper: mine };
    const made = newMatch(parsePosition(position), RULES, start, by as typeof LOWER, CARDS);
    return play(made.match, consecrate(by, 'red')).match;
  };
  const armorAt = (match: Match, name: string) => match.board.unitAt(s(name))?.armor;
  const why = (match: Match, action: Action) =>
    (play(match, action).events[0] as { because?: string } | undefined)?.because;

  describe('the Anointing — one unit, no zone', () => {
    const POSITION = 'd4:king@lower/move-1/hero c4:guard@lower/cross:1 f4:orc@upper d8:queen@upper/move-1/hero';

    it('gives a token, and says what the unit carries now', () => {
      const { match, events } = play(held(LOWER, 'anointing', POSITION), card(LOWER, 'anointing', ['c4'], ['red']));

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'armorGiven']);
      expect(events[2]).toEqual({ type: 'armorGiven', side: LOWER, id: 'guard', square: s('c4'), now: 1 });
      expect(armorAt(match, 'c4')).toBe(1);
    });

    it('gives it to the HERO too — no card of this game protects him alone', () => {
      const { match } = play(held(LOWER, 'anointing', POSITION), card(LOWER, 'anointing', ['d4'], ['red']));

      expect(armorAt(match, 'd4')).toBe(1);
    });

    it('is taken back by a blow, and the unit survives it', () => {
      // The whole point of a token: armour counts blows absorbed, and it is
      // written where a blow comes to read it — so nothing had to be added here.
      // The hero stands well away from the orc: at d4 he would be in check, and
      // a hero left in check at the end of his own turn dies (2.6).
      const next = 'g1:king@lower/move-1/hero c4:guard@lower/cross:1 c5:orc@upper/star:1 h8:queen@upper/move-1/hero';
      const given = play(held(LOWER, 'anointing', next), card(LOWER, 'anointing', ['c4'], ['red'])).match;
      const upper = play(play(given, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
      const struck = play(upper, attack(UPPER, 'c5', 'c4'));

      // One blow, the token gone, and the guard still standing.
      expect(types(struck.events)).toEqual(['armorLost', 'activationsSpent']);
      expect(struck.events[0]).toEqual({ type: 'armorLost', side: LOWER, id: 'guard', square: s('c4'), left: 0, by: 'orc' });
      expect(struck.match.board.unitAt(s('c4'))?.id).toBe('guard');
      expect(armorAt(struck.match, 'c4')).toBeUndefined();
    });

    it('stacks: two Anointings make two tokens', () => {
      const once = play(held(LOWER, 'anointing', POSITION, ['red', 'red'], 2), card(LOWER, 'anointing', ['c4'], ['red']));
      const twice = play(once.match, card(LOWER, 'anointing', ['c4'], ['red']));

      expect(twice.events[2]).toEqual({ type: 'armorGiven', side: LOWER, id: 'guard', square: s('c4'), now: 2 });
      expect(armorAt(twice.match, 'c4')).toBe(2);
    });

    it('refuses an enemy unit: the card says `whose: friend`', () => {
      expect(why(held(LOWER, 'anointing', POSITION), card(LOWER, 'anointing', ['f4'], ['red']))).toBe('badChoice');
    });
  });

  describe('the Bark — nine squares at once', () => {
    /** Four of the lower camp round d4, one enemy inside the square, one outside. */
    const CROWD = [
      'd4:king@lower/move-1/hero', // the hero, in the middle
      'c4:guard@lower/cross:1',
      'd5:pike@lower/cross:1',
      'e3:melee@lower/star:1',
      'c3:orc@upper', // an enemy INSIDE the three-by-three
      'h8:ogre@upper/star:1', // and one far outside
      'h1:queen@upper/move-1/hero',
    ].join(' ');

    it('gives a token to every friendly unit of the square, the hero included', () => {
      const { match, events } = play(held(LOWER, 'bark', CROWD, ['red', 'red']), card(LOWER, 'bark', ['d4'], ['red', 'red']));

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'armorGiven', 'armorGiven', 'armorGiven', 'armorGiven']);
      for (const where of ['c4', 'd4', 'd5', 'e3']) expect(armorAt(match, where), where).toBe(1);
    });

    it('gives NOTHING to the enemy inside the square', () => {
      // The zone carries its own `whose: friend`. The first version of the story
      // said the choice would filter, and the choice here is a **square**: it
      // carries no camp at all, so the enemy would have been armoured.
      const { match } = play(held(LOWER, 'bark', CROWD, ['red', 'red']), card(LOWER, 'bark', ['d4'], ['red', 'red']));

      expect(armorAt(match, 'c3')).toBeUndefined();
    });

    it('can be narrowed to the minions, leaving the hero out', () => {
      // The zone carries `role` like a choice does. The Bark does **not** — it
      // touches the hero on purpose (SETTLED 2026-10-03) — so a card that wanted
      // the other reading writes the word, and this is it.
      const minionsOnly: Card = {
        id: 'rough-bark',
        cost: { [GENERIC]: 1 },
        spell: {
          choices: [{ what: 'square', range: 4 }],
          effects: [
            { does: 'armor', to: 0, count: 2, zone: { what: 'unit', whose: 'friend', role: 'minion', shape: 'cross', range: 1 } },
          ],
        },
      };
      const start: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: ['rough-bark'], crystals: { available: [], spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(CROWD), RULES, start, LOWER, [...CARDS, minionsOnly]);
      const ready = play(made.match, consecrate(LOWER, 'red')).match;
      const { match } = play(ready, card(LOWER, 'rough-bark', ['d4'], ['red']));

      // A cross of 1 round d4 is c4, e4, d3, d5 — plus d4, where the hero is.
      expect(armorAt(match, 'd4')).toBeUndefined();
      expect(armorAt(match, 'c4')).toBe(2);
      expect(armorAt(match, 'd5')).toBe(2);
      // And e3 is a diagonal: a cross does not reach it.
      expect(armorAt(match, 'e3')).toBeUndefined();
    });

    it('gives nothing outside the square', () => {
      const { match } = play(held(LOWER, 'bark', CROWD, ['red', 'red']), card(LOWER, 'bark', ['d4'], ['red', 'red']));

      expect(armorAt(match, 'h8')).toBeUndefined();
    });

    it('says the tokens in a written order — by square, lowest first', () => {
      // Four units is four events, and a replayed match must not put them in
      // another order. e3 is square 20, c4 is 26, d4 is 27, d5 is 35.
      const { events } = play(held(LOWER, 'bark', CROWD, ['red', 'red']), card(LOWER, 'bark', ['d4'], ['red', 'red']));
      const given = events.filter((event) => event.type === 'armorGiven');

      expect(given.map((event) => squareName((event as { square: number }).square))).toEqual(['e3', 'c4', 'd4', 'd5']);
    });

    it('cuts at the edge of the board, and touches what is there', () => {
      const corner = 'a1:king@lower/move-1/hero b2:guard@lower/cross:1 h8:queen@upper/move-1/hero';
      const { match, events } = play(held(LOWER, 'bark', corner, ['red', 'red']), card(LOWER, 'bark', ['a1'], ['red', 'red']));

      expect(types(events).filter((type) => type === 'armorGiven')).toHaveLength(2);
      expect(armorAt(match, 'a1')).toBe(1);
      expect(armorAt(match, 'b2')).toBe(1);
    });

    it('passes over an empty square of the zone, and the ones with somebody get their token', () => {
      // A zone of **units** only ever hands the effect squares with somebody on
      // them. But a zone of squares on a card that gave armour would hand it
      // empty ones — the validator refuses that card, and this is the engine's
      // answer if one is handed in anyway: the empty square is passed over.
      const lone = 'd4:king@lower/move-1/hero h8:queen@upper/move-1/hero';
      const anyway: Card = {
        id: 'loose-bark',
        cost: { [GENERIC]: 1 },
        spell: {
          choices: [{ what: 'square', range: 4 }],
          effects: [{ does: 'armor', to: 0, count: 1, zone: { what: 'square', shape: 'star', range: 1 } }],
        },
      };
      const start: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: ['loose-bark'], crystals: { available: [], spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(lone), RULES, start, LOWER, [...CARDS, anyway]);
      const ready = play(made.match, consecrate(LOWER, 'red')).match;
      const { match, events } = play(ready, card(LOWER, 'loose-bark', ['d4'], ['red']));

      // Nine squares, one unit: one token, and nothing breaks.
      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'armorGiven']);
      expect(armorAt(match, 'd4')).toBe(1);
    });

    it('touches nobody at all, AND SAYS SO — the card is still played', () => {
      // A Bark on an empty corner: the crystals are gone and nothing happened.
      //
      // ⛔ **This test used to demand silence** — *« la carte est jouée, les
      // cristaux partent, et rien n'est dit »*, decided at 3.11. It was decided
      // at a time when there was no word for this: the choice was between
      // saying nothing and inventing something.
      //
      // The word came in on the 2026-10-12 for `summon`, `ground` and `raise`,
      // and the user extended it to the last two on the 2026-10-15: a Bark in
      // an empty corner and an Awaken on an occupied wood are **the same
      // case**, and the engine was answering them two different ways. The five
      // effects that carry a zone now answer alike.
      const empty = 'd4:king@lower/move-1/hero h8:queen@upper/move-1/hero';
      const { events } = play(held(LOWER, 'bark', empty, ['red', 'red']), card(LOWER, 'bark', ['a1'], ['red', 'red']));

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'noSquareToTouch']);
      expect(events[2]).toMatchObject({ does: 'armor', square: s('a1') });
    });
  });

  describe('the Grove of woods — a zone of SQUARES, not of units', () => {
    const POSITION = 'd4:king@lower/move-1/hero c4:guard@lower/cross:1 c5:orc@upper h8:queen@upper/move-1/hero';

    it('lays a wood on every free square next to the chosen minion', () => {
      const { match, events } = play(
        held(LOWER, 'grove-of-woods', POSITION, ['red', 'red']),
        card(LOWER, 'grove-of-woods', ['c4'], ['red', 'red']),
      );

      // c4's neighbours are b3 b4 b5 c3 c5 d3 d4 d5. Of those, c5 holds the orc
      // and d4 the hero — so six woods, and c4 itself is taken by the guard.
      expect(types(events).filter((type) => type === 'grounded')).toHaveLength(6);
      expect(match.board.terrain().map(([square]) => squareName(square)).sort()).toEqual([
        'b3',
        'b4',
        'b5',
        'c3',
        'd3',
        'd5',
      ]);
    });

    it('leaves the chosen minion’s own square bare', () => {
      // Nothing says "except the centre": the zone asks for an **empty** square,
      // and the minion is standing there.
      const { match } = play(
        held(LOWER, 'grove-of-woods', POSITION, ['red', 'red']),
        card(LOWER, 'grove-of-woods', ['c4'], ['red', 'red']),
      );

      expect(match.board.terrainAt(s('c4'))).toBeUndefined();
    });

    it('lays nothing under a unit, friend or enemy', () => {
      const { match } = play(
        held(LOWER, 'grove-of-woods', POSITION, ['red', 'red']),
        card(LOWER, 'grove-of-woods', ['c4'], ['red', 'red']),
      );

      expect(match.board.terrainAt(s('c5'))).toBeUndefined();
      expect(match.board.terrainAt(s('d4'))).toBeUndefined();
    });
  });

  describe('what a zone really covers — a bundle of rays, not a block', () => {
    /**
     * ⛔ **The story got this wrong, and so did I.** It wrote that an eight-ray
     * star of range 2 covers a five-by-five square — 25 squares. It covers
     * **17**: eight rays of two squares, plus the one in the middle. A review
     * measured it; this is the test that should have been here from the start.
     */
    const covered = (shape: string, range: number, from: string, position: string) => {
      const zoned: Card = {
        id: 'measured',
        cost: { [GENERIC]: 1 },
        spell: {
          choices: [{ what: 'square' }],
          effects: [{ does: 'armor', to: 0, count: 1, zone: { what: 'unit', shape, range } as never }],
        },
      };
      const start: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: ['measured'], crystals: { available: [], spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(position), { ...RULES, maxRange: 8 }, start, LOWER, [...CARDS, zoned]);
      const ready = play(made.match, consecrate(LOWER, 'red')).match;
      return play(ready, card(LOWER, 'measured', [from], ['red'])).events.filter((one) => one.type === 'armorGiven');
    };

    /** Every square of the board held by a unit of the lower camp, so a zone can be counted. */
    const CROWDED = [...'abcdefgh']
      .flatMap((file) => [1, 2, 3, 4, 5, 6, 7, 8].map((rank) => `${file}${rank}`))
      .filter((where) => where !== 'h8')
      .map((where, n) => `${where}:piece-${n}@lower`)
      .concat('h8:queen@upper/move-1/hero')
      .join(' ');

    it('a star of range 1 covers nine squares — the one chosen and its eight neighbours', () => {
      expect(covered('star', 1, 'd4', `${CROWDED} d4:king@lower/move-1/hero`.replace(/d4:piece-\d+@lower /, ''))).toHaveLength(
        9,
      );
    });

    it('a star of range 2 covers SEVENTEEN, not twenty-five', () => {
      // Eight rays of two squares, and the one in the middle. A five-by-five
      // block would be 25 — and that is what the story claimed.
      expect(covered('star', 2, 'd4', CROWDED.replace(/d4:piece-\d+@lower/, 'd4:king@lower/move-1/hero'))).toHaveLength(17);
    });

    it('a cross of range 1 covers FIVE — the chosen square is always in the zone', () => {
      expect(covered('cross', 1, 'd4', CROWDED.replace(/d4:piece-\d+@lower/, 'd4:king@lower/move-1/hero'))).toHaveLength(5);
    });

    it('is cut by the edge of the board', () => {
      // A star of 2 from a1 reaches three of its eight rays, not eight.
      expect(
        covered('star', 2, 'a1', CROWDED.replace(/a1:piece-\d+@lower/, 'a1:king@lower/move-1/hero')).length,
      ).toBeLessThan(17);
    });
  });

  describe('a zone on the two effects no card of the game uses yet', () => {
    const start = (hand: string, cards: readonly Card[], position: string): Match => {
      const sides: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: [hand], crystals: { available: ['red'], spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(position), RULES, sides, LOWER, cards);
      return play(made.match, consecrate(LOWER, 'red')).match;
    };

    it('summons one creature per square of the zone — the shape of the Druid\u2019s Awaken', () => {
      // No card of `packages/cards/` does this yet, so nothing played it: two
      // broken lines went unnoticed (review 3.11, finding 4).
      const awaken: Card = {
        id: 'awaken-like',
        cost: { [GENERIC]: 2 },
        unit: { coverage: { shape: 'cross', range: 1 }, armor: 1 },
        spell: {
          choices: [{ what: 'square', range: 4 }],
          effects: [{ does: 'summon', where: 0, zone: { what: 'square', must: ['empty'], shape: 'star', range: 1 } }],
        },
      };
      const position = 'd1:king@lower/move-1/hero c5:guard@lower/cross:1 h8:queen@upper/move-1/hero';
      const { match, events } = play(
        start('awaken-like', [...CARDS, awaken], position),
        card(LOWER, 'awaken-like', ['c4'], ['red', 'red']),
      );

      // c4 and its eight neighbours, less c5 where the guard stands: eight.
      const risen = events.filter((one) => one.type === 'summoned');
      expect(risen).toHaveLength(8);
      // Each one numbered on its own, and each inert for this turn.
      expect(new Set(risen.map((one) => (one as { id: string }).id)).size).toBe(8);
      expect(match.sides.lower.inert).toHaveLength(8);
      expect(match.board.unitAt(s('c4'))?.armor).toBe(1);
      // And nothing was put under the guard.
      expect(match.board.unitAt(s('c5'))?.id).toBe('guard');
    });

    it('destroys the terrain of a whole zone — the shape of a fire', () => {
      const fire: Card = {
        id: 'fire-like',
        cost: { [GENERIC]: 1 },
        spell: {
          choices: [{ what: 'square', range: 4, must: ['hasGround'] }],
          effects: [{ does: 'raze', where: 0, zone: { what: 'square', must: ['hasGround'], shape: 'star', range: 1 } }],
        },
      };
      const woods = 'c3:blocks-sight c4:blocks-sight c5:blocks-sight d4:blocks-sight g7:blocks-sight';
      const position = `${woods} a1:king@lower/move-1/hero h8:queen@upper/move-1/hero`;
      const { match, events } = play(start('fire-like', [...CARDS, fire], position), card(LOWER, 'fire-like', ['c4'], ['red']));

      // The four woods round c4 are gone; the one on g7 is untouched.
      expect(events.filter((one) => one.type === 'razed')).toHaveLength(4);
      expect(match.board.terrain().map(([square]) => squareName(square))).toEqual(['g7']);
    });

    it('is filtered on the board IN FORCE: a dispelled enemy opens the square he held', () => {
      // **What `over()` reads, and why it matters.** A zone is filtered exactly
      // as a player's own click is — on the board in force (ADR-15), not on the
      // printed one. An enemy under `controlsNothing` holds nothing any more,
      // so a zone that asks for an uncontrolled square may take his.
      //
      // Declared as a gap by the compte rendu of 3.11 and measured by the
      // review: reading `match.board` raw instead made **no test** fail.
      const dispel: Card = {
        id: 'dispel-like',
        cost: { [GENERIC]: 1 },
        spell: {
          choices: [{ what: 'unit', whose: 'enemy' }],
          effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 1 }],
        },
      };
      const grove: Card = {
        id: 'grove-wide',
        cost: { [GENERIC]: 1 },
        spell: {
          choices: [{ what: 'square', range: 4 }],
          effects: [
            {
              does: 'ground',
              where: 0,
              ground: { blocksSight: true },
              zone: { what: 'square', must: ['empty', 'uncontrolled'], shape: 'star', range: 1 },
            },
          ],
        },
      };
      // The enemy archer on f4 holds a cross of one: e4 is his, and e4 is in
      // the zone round d4.
      const position = 'a1:king@lower/move-1/hero f4:archer@upper/cross:1 h8:queen@upper/move-1/hero';
      const sides: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: ['dispel-like', 'grove-wide'], crystals: { available: ['red', 'red'], spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(position), RULES, sides, LOWER, [...CARDS, dispel, grove]);
      const ready = play(made.match, consecrate(LOWER, 'red')).match;
      const laid = (match: Match) =>
        play(match, card(LOWER, 'grove-wide', ['d4'], ['red']))
          .events.filter((one) => one.type === 'grounded')
          .map((one) => squareName((one as { square: number }).square));

      // Without the dispel: eight squares, and e4 is left out because the
      // archer holds it.
      expect(laid(ready)).toEqual(['c3', 'd3', 'e3', 'c4', 'd4', 'c5', 'd5', 'e5']);

      // With it: nine, e4 included. Nothing moved on the board — only what the
      // archer holds changed.
      const dispelled = play(ready, card(LOWER, 'dispel-like', ['f4'], ['red'])).match;
      expect(laid(dispelled)).toEqual(['c3', 'd3', 'e3', 'c4', 'd4', 'e4', 'c5', 'd5', 'e5']);
    });
  });

  describe('a terrain lifted into a creature — `raise` (3.16)', () => {
    const start = (hand: string, position: string, crystals = ['red', 'red']): Match => {
      const sides: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: [hand], crystals: { available: crystals, spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(position), RULES, sides, LOWER, CARDS);
      return play(made.match, consecrate(LOWER, 'red')).match;
    };
    /** Four woods round c4, a fifth far off, and a mountain that is not a wood. */
    const WOODS =
      'c3:name-wood+blocks-sight c4:name-wood+blocks-sight c5:name-wood+blocks-sight d4:name-wood+blocks-sight ' +
      'g7:name-wood+blocks-sight b4:name-mountain+blocks-sight+range-up-1';
    const POSITION = `${WOODS} a1:king@lower/move-1/hero h8:queen@upper/move-1/hero`;
    const woodsLeft = (match: Match) =>
      match.board
        .terrain()
        .filter(([, ground]) => ground.name === 'wood')
        .map(([square]) => squareName(square));

    it('takes the wood away AND stands a tree up, square by square', () => {
      const { match, events } = play(start('awakening', POSITION), card(LOWER, 'awakening', ['c4'], ['red', 'red']));

      // The four woods round c4; g7 is out of the zone, b4 is a mountain.
      expect(events.filter((one) => one.type === 'summoned')).toHaveLength(4);
      expect(woodsLeft(match)).toEqual(['g7']);
      // Each square says both things, in that order, and nothing says one alone.
      expect(types(events)).toEqual([
        'cardPlayed',
        'crystalsSpent',
        'razed',
        'summoned',
        'razed',
        'summoned',
        'razed',
        'summoned',
        'razed',
        'summoned',
      ]);
    });

    it('gives each tree its own number, and leaves them all inert', () => {
      const { match, events } = play(start('awakening', POSITION), card(LOWER, 'awakening', ['c4'], ['red', 'red']));
      const risen = events.filter((one) => one.type === 'summoned').map((one) => (one as { id: string }).id);

      expect(new Set(risen).size).toBe(4);
      expect(match.sides.lower.inert).toEqual(risen);
      // And each one carries what the card prints.
      expect(match.board.unitAt(s('c4'))?.armor).toBe(1);
    });

    it('LEAVES A WOOD SOMEBODY STANDS IN, and raises nothing there', () => {
      // **The decision of the 2026-10-12.** The zone asks for a free square, so
      // an occupied wood is not in it at all: the terrain stays, the shelter
      // with it, and no tree rises. The other reading — destroying it anyway —
      // would strip the shelter off whoever hid there, which nobody wanted.
      const held = POSITION.replace('a1:king@lower/move-1/hero', 'a1:king@lower/move-1/hero c3:orc@upper');
      const { match, events } = play(start('awakening', held), card(LOWER, 'awakening', ['c4'], ['red', 'red']));

      expect(events.filter((one) => one.type === 'summoned')).toHaveLength(3);
      expect(woodsLeft(match)).toEqual(['c3', 'g7']);
      expect(match.board.unitAt(s('c3'))?.id).toBe('orc');
    });

    it('passes over a terrain that is NOT the one the card names', () => {
      // b4 is next to c4 and carries terrain — but it is a mountain.
      const { match } = play(start('awakening', POSITION), card(LOWER, 'awakening', ['c4'], ['red', 'red']));

      expect(match.board.terrainAt(s('b4'))?.name).toBe('mountain');
      expect(match.board.unitAt(s('b4'))).toBeUndefined();
    });

    it('passes over a terrain with NO name at all', () => {
      // Every terrain written before 3.16 is anonymous, and stays out of reach.
      const anonymous = POSITION.replace('c3:name-wood+blocks-sight', 'c3:blocks-sight');
      const { match } = play(start('awakening', anonymous), card(LOWER, 'awakening', ['c4'], ['red', 'red']));

      expect(match.board.terrainAt(s('c3'))?.blocksSight).toBe(true);
      expect(match.board.unitAt(s('c3'))).toBeUndefined();
    });
  });

  describe('an effect that finds no square to touch says so (3.16)', () => {
    /**
     * **Settled by the user on the 2026-10-12.** A zone can come back empty,
     * and before this the engine answered with silence: the crystals were
     * spent, the card was gone, and the screen had no way to warn the player.
     *
     * The three effects that say it are `summon`, `ground` and `raise`. The
     * hole was **inherited from 3.11** — `summon` and `ground` were as silent
     * as `raise` — and it is closed here for the three at once, so the engine
     * does not answer the same question three different ways.
     */
    const start = (hand: string, cards: readonly Card[], position: string): Match => {
      const sides: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: [hand], crystals: { available: ['red'], spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(position), RULES, sides, LOWER, cards);
      return play(made.match, consecrate(LOWER, 'red')).match;
    };
    const PRINTS_A_UNIT = { coverage: { shape: 'cross', range: 1 } };
    /** A card whose zone asks for the one thing the board does not have. */
    const asking = (id: string, effect: object, unit?: object): Card =>
      ({
        id,
        cost: { [GENERIC]: 1 },
        ...(unit === undefined ? {} : { unit }),
        spell: { choices: [{ what: 'square', range: 4 }], effects: [effect] },
      }) as Card;
    const ZONE = { what: 'square', shape: 'star', range: 1, must: ['empty'] };
    /** Nine squares round b2, every one of them taken. */
    const PACKED = ['a1', 'b1', 'c1', 'a2', 'b2', 'c2', 'a3', 'b3', 'c3']
      .map((where, n) => `${where}:body-${n}@lower`)
      .join(' ')
      .replace('a1:body-0@lower', 'a1:king@lower/move-1/hero')
      .concat(' h8:queen@upper/move-1/hero');

    it('summon says it, and nothing is put down', () => {
      const written = asking('summon-nothing', { does: 'summon', where: 0, zone: ZONE }, PRINTS_A_UNIT);
      const { match, events } = play(
        start('summon-nothing', [...CARDS, written], PACKED),
        card(LOWER, 'summon-nothing', ['b2'], ['red']),
      );

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'noSquareToTouch']);
      expect(events[2]).toMatchObject({ does: 'summon', square: s('b2') });
      expect(match.sides.lower.inert).toEqual([]);
    });

    it('ground says it, and no terrain is laid', () => {
      const written = asking('ground-nothing', { does: 'ground', where: 0, ground: { blocksSight: true }, zone: ZONE });
      const { match, events } = play(
        start('ground-nothing', [...CARDS, written], PACKED),
        card(LOWER, 'ground-nothing', ['b2'], ['red']),
      );

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'noSquareToTouch']);
      expect(events[2]).toMatchObject({ does: 'ground', square: s('b2') });
      expect(match.board.terrain()).toEqual([]);
    });

    it('raise says it, and the terrain stays where it was', () => {
      const zone = { ...ZONE, must: ['empty', 'hasGround'] };
      const written = asking('raise-nothing', { does: 'raise', where: 0, zone }, PRINTS_A_UNIT);
      const held = `${PACKED} b2:blocks-sight`;
      const { match, events } = play(
        start('raise-nothing', [...CARDS, written], held),
        card(LOWER, 'raise-nothing', ['b2'], ['red']),
      );

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'noSquareToTouch']);
      expect(events[2]).toMatchObject({ does: 'raise', square: s('b2') });
      expect(match.board.terrainAt(s('b2'))?.blocksSight).toBe(true);
    });

    it('raze says it too, and no terrain is destroyed', () => {
      // **No card of the repository has a zone on a `raze`**, so this hole
      // sleeps — it wakes the day somebody writes a fire that burns several
      // woods at once. Written now rather than then, because the engine must
      // not answer the same question two ways while nobody is looking.
      const written = asking('burn-nothing', {
        does: 'raze',
        where: 0,
        zone: { ...ZONE, must: ['hasGround'] },
      });
      const bare = 'a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';
      const { match, events } = play(
        start('burn-nothing', [...CARDS, written], bare),
        card(LOWER, 'burn-nothing', ['d4'], ['red']),
      );

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'noSquareToTouch']);
      expect(events[2]).toMatchObject({ does: 'raze', square: s('d4') });
      expect(match.board.terrain()).toEqual([]);
    });

    it('armor says it too — a Bark where nobody stands', () => {
      // The one case a real card of the repository reaches: the Bark. Its
      // silence was decided at 3.11 and undone on the 2026-10-15 — see the
      // test of that card, which says why.
      const written = asking('arm-nothing', {
        does: 'armor',
        to: 0,
        count: 1,
        zone: { what: 'unit', shape: 'star', range: 1, whose: 'friend' },
      });
      const far = 'a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';
      const { events } = play(
        start('arm-nothing', [...CARDS, written], far),
        card(LOWER, 'arm-nothing', ['d4'], ['red']),
      );

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'noSquareToTouch']);
      expect(events[2]).toMatchObject({ does: 'armor', square: s('d4') });
    });

    it('says nothing of the sort when the zone DOES touch something', () => {
      // The other side of the same coin: a zone that finds one square says the
      // ordinary thing, and never this.
      const written = asking('ground-nothing', { does: 'ground', where: 0, ground: { blocksSight: true }, zone: ZONE });
      const roomy = 'a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';
      const { events } = play(
        start('ground-nothing', [...CARDS, written], roomy),
        card(LOWER, 'ground-nothing', ['d4'], ['red']),
      );

      expect(types(events).filter((one) => one === 'noSquareToTouch')).toEqual([]);
      expect(types(events).filter((one) => one === 'grounded')).toHaveLength(9);
    });
  });

  describe('a card that names ONE terrain — the Ram (3.16)', () => {
    const start = (position: string): Match => {
      const sides: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['m1'], hand: ['battering-ram'], crystals: { available: ['red'], spent: [] } },
        upper: { deck: ['o1'] },
      };
      const made = newMatch(parsePosition(position), RULES, sides, LOWER, CARDS);
      return play(made.match, consecrate(LOWER, 'red')).match;
    };
    const BOTH = 'c4:name-fortress+protects d4:name-wood+blocks-sight a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';

    it('breaks the fortress it names', () => {
      const { match, events } = play(start(BOTH), card(LOWER, 'battering-ram', ['c4'], ['red']));

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'razed']);
      expect(match.board.terrainAt(s('c4'))).toBeUndefined();
    });

    it('CANNOT be played on the wood right beside it — the test the whole story is for', () => {
      const { events } = play(start(BOTH), card(LOWER, 'battering-ram', ['d4'], ['red']));

      expect(types(events)).toEqual(['refused']);
      expect(events[0]).toMatchObject({ type: 'refused', because: 'badChoice' });
    });
  });

  describe('the three cards of this story, judged', () => {
    it('are accepted as they are written at the top of this file', () => {
      // **What the validator refuses is tested where the validator lives** —
      // `cards/problems.test.ts`, moved there on the 2026-10-12 after a review
      // pointed out the address was wrong. What stays here is the only check
      // that needs this file's own list of cards.
      const kit = CARDS.filter((one) => ['anointing', 'bark', 'grove-of-woods'].includes(one.id));

      expect(kit).toHaveLength(3);
      expect(problemsWith(kit, { colors: RULES.colors, crystalCap: RULES.crystalCap })).toEqual([]);
    });
  });
});

/**
 * **A `summon` that puts down the copy of a piece** (4.7) — and the two errors
 * it declares, the ones the validator cannot see coming.
 *
 * Both are **declared** in `caught-first.test.ts`, and played here: a declared
 * error that is never reached is a sentence taken on trust.
 */
describe('a summon that copies a piece, and what it cannot do', () => {
  const COPIER: Card = {
    id: 'copier',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [
        { what: 'unit', whose: 'friend', role: 'minion', range: 4 },
        { what: 'square', from: 'hero', range: 2, must: ['empty'] },
      ],
      effects: [{ does: 'summon', where: 1, like: 0 }],
    },
  };
  const match = (one: Card, position: string) => {
    const start: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['l1'], hand: [one.id], crystals: { available: [], spent: [] } },
      upper: { deck: ['u1'] },
    };
    const made = newMatch(parsePosition(position), RULES, start, LOWER, [...CARDS, one]);
    return play(made.match, consecrate(LOWER, 'red')).match;
  };

  /**
   * **The colour travels from the card to the piece, then to the filter** — and
   * that is the whole chain of decision H, which no test held from one end to
   * the other: the piece put down **by the engine** must carry the colour of its
   * card, and a choice that asks for that colour must find it.
   *
   * ⚠️ **Two cards made for this**, and on purpose: no card of the repository
   * summons a coloured creature **and** filters on it in the same match. A
   * position written by hand would carry the colour by hand, so it would prove
   * nothing of the chain.
   */
  it('carries a card’s colour onto the piece it summons, where a colour filter finds it', () => {
    const SPROUT: Card = { id: 'sprout', cost: { red: 1 }, unit: { speed: 1 } };
    const CALLER: Card = {
      id: 'caller',
      cost: { [GENERIC]: 1 },
      brings: ['sprout'],
      spell: {
        choices: [{ what: 'square', from: 'hero', range: 2, must: ['empty'] }],
        effects: [{ does: 'summon', where: 0, card: 'sprout' }],
      },
    };
    /** It kills RED only: the colour of `sprout`, which is written nowhere else. */
    const REAPER: Card = {
      id: 'reaper',
      cost: { [GENERIC]: 1 },
      spell: {
        choices: [{ what: 'unit', whose: 'friend', role: 'minion', from: 'hero', range: 2, color: 'red' }],
        effects: [{ does: 'kill', what: 0 }],
      },
    };

    const start: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['l1'], hand: ['caller', 'reaper'], crystals: { available: ['red'], spent: [] } },
      upper: { deck: ['u1'] },
    };
    const made = newMatch(parsePosition(BOARD), RULES, start, LOWER, [...CARDS, SPROUT, CALLER, REAPER]);
    const started = play(made.match, consecrate(LOWER, 'red')).match;

    const grown = play(started, card(LOWER, 'caller', ['d3'], ['red']));
    expect(types(grown.events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned']);
    // The piece carries the red of `sprout`, and not the grey of the card played.
    expect(grown.match.board.unitAt(s('d3'))?.colors).toEqual(['red']);

    // And the filter finds it: the choice lights up red only.
    const reaped = play(grown.match, card(LOWER, 'reaper', ['d3'], ['red']));
    expect(types(reaped.events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
    expect(reaped.match.board.unitAt(s('d3'))).toBeUndefined();

    // ⚠️ **The control case**: the guard on c4 comes from a **grey** card, so
    // it carries no colour at all — and the very same spell refuses it.
    const refused = play(grown.match, card(LOWER, 'reaper', ['c4'], ['red']));
    expect(types(refused.events)).toEqual(['refused']);
  });

  it('puts down a copy of the piece a choice designates', () => {
    // `call-pikeman` is a card of the list, and the piece on c4 comes from it:
    // the copy is **its card put down again**, so it carries what the card
    // prints — and not what the piece had lived through. ⚠️ **And the piece
    // comes in WITH NO reach**, which is what the card prints: if the copy
    // carries one, it came from the card and not from the piece.
    const standing = 'd4:king@lower/move-1/hero c4:call-pikeman-1@lower/move-1 d8:queen@upper/move-1/hero';
    const started = match(COPIER, standing);
    const { events, match: after } = play(started, card(LOWER, 'copier', ['c4', 'd3'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned']);
    const copy = after.board.unitAt(s('d3'));
    expect(copy?.side).toBe(LOWER);
    expect(copy?.speed).toBe(1);
    // ⚠️ **The reach the CARD prints**, which the copied piece did not carry:
    // that is what proves a copy is its card put down again.
    expect(copy?.coverage).toEqual({ shape: 'cross', range: 1 });
    // A brand-new piece, and not the one that was copied.
    expect(copy?.id).not.toBe('call-pikeman-1');
  });

  /**
   * ⚠️ **Both errors are played on `apply`, and not through a card**, and it
   * has to be said why: no card reaches them, and that is exactly what
   * `caught-first.test.ts` declares. A spell reads the piece on **the board the
   * card found**, so it is still there; a reaction reads it on the board it
   * heard, where the dead piece is put back. Both guards are there for a caller
   * that would hand in the wrong board — the server tomorrow, a brand-new
   * effect the day after — and a declared error no test reaches is a sentence
   * taken on trust.
   */
  it('breaks the match when nothing stands on the square it was told to copy', () => {
    const started = match(COPIER, 'd4:king@lower/move-1/hero c4:call-pikeman-1@lower/move-1 d8:queen@upper/move-1/hero');
    const bare = parsePosition('d4:king@lower/move-1/hero d8:queen@upper/move-1/hero');

    expect(() =>
      apply(
        { does: 'summon', where: 1, like: 0 },
        started,
        LOWER,
        [s('c4'), s('d3')],
        COPIER,
        started.board,
        undefined,
        bare,
      ),
    ).toThrow(/copier copies the piece on c4, and nothing is there/);
  });

  it('breaks the match when the piece comes from no card of the match', () => {
    // `slab` is nobody's card: it is a position written by hand, which no match
    // ever played produces — the deployment refuses a card the list does not
    // know.
    const odd = 'd4:king@lower/move-1/hero c4:slab@lower d8:queen@upper/move-1/hero';
    const started = match(COPIER, odd);

    expect(() =>
      apply(
        { does: 'summon', where: 1, like: 0 },
        started,
        LOWER,
        [s('c4'), s('d3')],
        COPIER,
        started.board,
        undefined,
      ),
    ).toThrow(/copier copies slab, and no card of this match is the card it was made from/);
  });
});

/**
 * **Casting out of a shelter costs the shelter** — story 4.9.
 *
 * Settled by the user on 2026-12-10: *« Frapper à distance (archer) ou jeter un
 * sort à distance demande à s'exposer lors de son tour et du tour de
 * l'adversaire qui peut donc répondre. »* And the other half of it, the same
 * day: a card that names nothing but the caster's own square calls nobody over.
 */
describe('a card cast from a shelter leaves its caster exposed (4.9)', () => {
  // The hero sheltered on `d4`, an enemy minion four squares off for `bolt` to
  // kill, and the enemy hero out of the way.
  const SHELTERED = 'd4:protects d4:king@lower/move-1/hero d6:orc@upper d8:queen@upper/move-1/hero';

  it('when the card names a square other than its own', () => {
    const cast = play(holding('bolt', SHELTERED, ['red']), card(LOWER, 'bolt', ['d6'], ['red']));

    expect(cast.events.map((event) => event.type)).toContain('held');
    expect(cast.match.modifiers).toEqual([{ change: { does: 'exposed' }, on: { unit: 'king' }, until: 2 }]);
  });

  /**
   * **The control case**, and without it the line above proves nothing: the
   * very same card, cast by a hero who is **not** in a shelter.
   */
  it('and not when the caster stands on bare ground', () => {
    const bare = 'd4:king@lower/move-1/hero d6:orc@upper d8:queen@upper/move-1/hero';
    const cast = play(holding('bolt', bare, ['red']), card(LOWER, 'bolt', ['d6'], ['red']));

    expect(cast.events.map((event) => event.type)).not.toContain('held');
    expect(cast.match.modifiers).toEqual([]);
  });

  it('and not when the card names nothing at all', () => {
    // `necrosis` asks for no choice: it watches, and names no square.
    const cast = play(holding('necrosis', SHELTERED, ['red']), card(LOWER, 'necrosis', [], ['red']));

    expect(cast.match.modifiers).toEqual([]);
  });
});
