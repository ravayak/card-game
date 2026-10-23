/**
 * The board as it counts now, and the two cards that need nothing stored at all
 * (3.2): the **Banneret**, whose neighbours walk one square further, and the
 * **Fou du Roi**, who pays his camp for a hero that stayed put.
 *
 * Both are read again every time the question is asked. Nothing is ever written
 * on anybody, so nothing has to be taken back — and `match.modifiers` stays
 * empty, which each of these tests says out loud.
 */
import { describe, expect, it } from 'vitest';
import {
  LOWER,
  SIDES,
  type TerrainGives,
  UPPER,
  type Unit,
  controlOf,
  parsePosition,
  reachableFrom,
  squareFromName,
  squareName,
} from '../board';
import { type Card, GENERIC } from '../cards';
import { type Action } from './action';
import { ONE_A_TURN, boardInForce, crystalsGained, effectiveSpeed, groundGives } from './in-force';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/** Not the game's numbers, on purpose: a cap of 6 leaves room for a second crystal. */
const RULES: Rules = {
  colors: ['red', 'blue'],
  crystalCap: 6,
  activationsPerTurn: 1,
  drawPerTurn: 1,
  maxRange: 5,
  cascadeCap: 4,
  homeZoneDepth: 2,
  genericCrystals: 7,
  handSize: 2,
  heroSpeed: 1,
};

const CARDS: readonly Card[] = [
  // Banneret — friendly units standing next to it walk one square further.
  { id: 'banneret', cost: { [GENERIC]: 3 }, unit: { gives: { speed: 1 } } },
  // Fou du Roi — one crystal more on every turn its hero did not walk.
  { id: 'jester', cost: { [GENERIC]: 2 }, unit: { gives: { crystalsIfHeroStayed: 1 } } },
];

/**
 * Cards that move a hero without him walking — a push, a teleport and a trade.
 * Any of the three dates his step (settled 2026-09-27). A camp cannot push its
 * own hero — a push goes away from the caster's hero, so a hero pushes nobody
 * away from himself — so `push-back` is played by the ENEMY, which is also how
 * the card reads.
 */
const MOVING_CARDS: readonly Card[] = [
  ...CARDS,
  {
    id: 'blink',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'square', range: 3, must: ['empty'] }], effects: [{ does: 'teleport', who: 'hero', to: 0 }] },
  },
  {
    id: 'push-back',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', range: 4 }], effects: [{ does: 'push', who: 0 }] },
  },
  {
    id: 'trade',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [
        { what: 'unit', whose: 'friend' },
        { what: 'unit', whose: 'friend' },
      ],
      effects: [{ does: 'swapPlaces', a: 0, b: 1 }],
    },
  },
];

const s = squareFromName;
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();
const types = (events: readonly { type: string }[]) => events.map((event) => event.type);
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: s(from), to: s(to) } as Action);
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: s(from), target: s(target) } as Action);

/**
 * A match on that position, the lower camp to play, its crystal already
 * coloured — and holding the cards named, with the red crystals given on top of
 * the one every turn brings.
 */
const match = (position: string, crystals: string[] = [], hand: readonly string[] = [], cards: readonly Card[] = CARDS): Match => {
  const start: Record<'lower' | 'upper', SideStart> = {
    lower: { deck: ['d1', 'd2'], hand: [...hand], crystals: { available: crystals, spent: [] } },
    upper: { deck: ['e1', 'e2'] },
  };
  const made = newMatch(parsePosition(position), RULES, start, LOWER, cards);
  return play(made.match, consecrate(LOWER, 'red')).match;
};

/** The same match with one unit given what its card prints — the notation writes no aura. */
const withAura = (one: Match, square: string, gives: NonNullable<Unit['gives']>): Match => {
  const unit = one.board.unitAt(s(square));
  if (unit === undefined) throw new Error(`no unit on ${square}`);

  return { ...one, board: one.board.withoutUnit(unit.square).withUnit({ ...unit, gives }) };
};

/** A match on that position with the aura already given. */
const giving = (position: string, square: string, gives: NonNullable<Unit['gives']>): Match =>
  withAura(match(position), square, gives);

const card = (by: string, id: string, squares: string[], pay: string[]): Action =>
  ({ type: 'playCard', by, card: id, choices: squares.map(s), pay } as Action);

/** Hand the move over, the colour given right away. */
const handOver = (one: Match): Match => {
  const ended = play(one, endTurn(one.toPlay)).match;
  return ended.phase === 'consecrating' ? play(ended, consecrate(ended.toPlay, 'red')).match : ended;
};

/** Hand over twice: the same camp plays again, one turn later. */
const roundTrip = (one: Match): Match => handOver(handOver(one));

describe('the board in force', () => {
  const BOARD = 'd4:king@lower/move-1/hero e4:pike@lower/move-1 a8:queen@upper/move-1/hero';

  it('is the printed board itself when nothing is in force', () => {
    // Not merely equal: the very same board, so nothing is rebuilt for nothing.
    const plain = match(BOARD);
    expect(boardInForce(plain)).toBe(plain.board);
  });

  it('is never put back on a match — a match holds what the cards print', () => {
    // The pike walks next to the Banneret, so its effective speed is 2 while its
    // card says 1. The match must go on saying 1.
    const given = giving(BOARD, 'e4', { speed: 1 });

    expect(boardInForce(given).unitAt(s('d4'))?.speed).toBe(2);
    expect(given.board.unitAt(s('d4'))?.speed).toBe(1);

    // And after a whole turn through the front door, still 1.
    const later = handOver(handOver(given));
    expect(later.board.unitAt(s('d4'))?.speed).toBe(1);
  });
});

describe('the mate, read on the board in force', () => {
  /**
   * The lower hero stands on `d4`, a marsh: leaving it costs two, and a turn
   * buys one activation — so he cannot leave, and being in check is mate (2.9).
   * The upper pike on `d8` holds the whole d file, so he is in check; `c3`, `c4`,
   * `c5`, `e3` and `e5` are free, so it is only his own square that traps him.
   *
   * Put a banner beside him and he walks two squares: leaving the marsh costs
   * him one activation, and the mate is gone. Which is only true if the mate is
   * read on the board **in force** (review 3.2, m8).
   */
  const BOARD = 'd4:cost-2 d4:king@lower/move-1/hero e4:pike@lower d8:queen@upper/move-1/hero d7:spear@upper/cross:6';
  const theirs: Record<'lower' | 'upper', SideStart> = { lower: { deck: ['d1'] }, upper: { deck: ['e1'] } };
  const upperToPlay = (): Match => {
    const made = newMatch(parsePosition(BOARD), RULES, theirs, UPPER, CARDS);
    return play(made.match, consecrate(UPPER, 'red')).match;
  };

  it('is mate when the hero cannot pay his way out of his square', () => {
    const ended = play(upperToPlay(), endTurn(UPPER));

    expect(ended.match.over).toEqual({ winner: UPPER, because: 'checkmate' });
  });

  it('is no mate when a banner beside him doubles what he walks', () => {
    const helped = withAura(upperToPlay(), 'e4', { speed: 1 });
    const ended = play(helped, endTurn(UPPER));

    expect(ended.match.over).toBeUndefined();
  });
});

describe('the Banneret', () => {
  /**
   * The hero on d4 walks one square; the pike on e4 beside him carries the
   * banner. The pike **walks nowhere of its own** — no `move` written on it — so
   * what it gives (one square) can never be confused with what it walks (none).
   */
  const BOARD = 'd4:king@lower/move-1/hero e4:pike@lower h1:guard@lower/move-1 a8:queen@upper/move-1/hero';

  it('gives its friendly neighbours one more square, and remembers nothing', () => {
    const given = giving(BOARD, 'e4', { speed: 1 });
    const board = boardInForce(given);

    expect(effectiveSpeed(given.board.unitAt(s('d4'))!, given.board)).toBe(2);
    expect(board.unitAt(s('d4'))?.speed).toBe(2);
    // The hero really walks two squares: read through the board in force.
    expect(names(reachableFrom(board.unitAt(s('d4'))!, board))).toContain('b4');
    // Nothing was stored — that is the whole point of an aura.
    expect(given.modifiers).toEqual([]);
  });

  it('carries its aura from the card it was summoned with', () => {
    // The whole way through: the card prints `gives`, `summon` puts it down with
    // it, and the hero next to it walks one square further the same turn.
    const board = 'd1:king@lower/move-1/hero a8:queen@upper/move-1/hero';
    const held = match(board, ['red', 'red'], ['banneret']);
    const played = play(held, card(LOWER, 'banneret', ['e1'], ['red', 'red', 'red']));

    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned']);
    expect(played.match.board.unitAt(s('e1'))?.gives).toEqual({ speed: 1 });
    expect(effectiveSpeed(played.match.board.unitAt(s('d1'))!, played.match.board)).toBe(2);
  });

  it('gives nothing to a unit that is not next to it', () => {
    const given = giving(BOARD, 'e4', { speed: 1 });

    expect(effectiveSpeed(given.board.unitAt(s('h1'))!, given.board)).toBe(1);
  });

  it('gives nothing to the enemy standing right next to it', () => {
    // The orc on `e5` IS a neighbour of the banner on `e4` — which is the whole
    // point: a test where the enemy stands far away proves nothing about camps
    // (review 3.2, M2). It walks one square, banner or no banner.
    const board = 'd4:king@lower/move-1/hero e4:pike@lower e5:orc@upper/move-1 a8:queen@upper/move-1/hero';
    const given = giving(board, 'e4', { speed: 1 });

    expect(effectiveSpeed(given.board.unitAt(s('e5'))!, given.board)).toBe(1);
    expect(boardInForce(given).unitAt(s('e5'))?.speed).toBe(1);
    // And the friend on the other side of it does get the square.
    expect(effectiveSpeed(given.board.unitAt(s('d4'))!, given.board)).toBe(2);
  });

  it('adds up: two banners side by side are worth two squares', () => {
    const two = giving(BOARD, 'e4', { speed: 1 });
    const board = two.board.withoutUnit(s('h1')).withUnit({ ...two.board.unitAt(s('h1'))!, square: s('d5'), gives: { speed: 1 } });

    expect(effectiveSpeed(board.unitAt(s('d4'))!, board)).toBe(3);
  });

  it('never feeds another aura: a banner reads what its neighbours GIVE, not what they walk', () => {
    /**
     * Two banners side by side, and their numbers are told apart on purpose: the
     * pike on e4 walks three squares and gives one, the scout on e5 walks none
     * and gives one.
     *
     * So e5 walks 0 + 1 = **1**. An aura read on a neighbour's effective speed
     * would have made it 0 + 4, and one read on its printed speed 0 + 3 — this
     * is the test that says which of the three the engine does.
     */
    const board = 'd4:king@lower/move-1/hero e4:pike@lower/move-3 e5:scout@lower a8:queen@upper/move-1/hero';
    const first = giving(board, 'e4', { speed: 1 });
    const both = first.board.withoutUnit(s('e5')).withUnit({ ...first.board.unitAt(s('e5'))!, gives: { speed: 1 } });

    expect(effectiveSpeed(both.unitAt(s('e5'))!, both)).toBe(1);
    expect(effectiveSpeed(both.unitAt(s('e4'))!, both)).toBe(4);
  });

  it('never changes what a piece gives — the fold touches speed and reach, never the banner', () => {
    // Which is why an aura can never feed another one: nothing folded is ever
    // read as a gift. A fold that touched `gives` would turn this red.
    const given = giving(BOARD, 'e4', { speed: 1 });

    for (const unit of boardInForce(given).units()) {
      expect(unit.gives).toEqual(given.board.unitAt(unit.square)?.gives);
    }
  });

  it('takes it back by dying, with nobody to take it back', () => {
    // The upper hero strikes the Banneret; the lower hero walks one square again.
    // The striking hero is a Warrior: a hero strikes what his class reaches (3.13).
    const given = giving('d4:king@lower/move-1/hero e4:pike@lower/move-1 f4:queen@upper/move-1/hero:warrior', 'e4', { speed: 1 });
    const theirs = handOver(given);
    const struck = play(theirs, attack(UPPER, 'f4', 'e4'));

    expect(types(struck.events)).toContain('killed');
    expect(effectiveSpeed(struck.match.board.unitAt(s('d4'))!, struck.match.board)).toBe(1);
  });

  it('changes when it walks: the answer follows the position', () => {
    // The banner leaves the hero's side — d6 is no longer next to d4 — and the
    // hero walks one square again.
    const board = 'd4:king@lower/move-1/hero d5:pike@lower/move-1 a8:queen@upper/move-1/hero';
    const given = giving(board, 'd5', { speed: 1 });
    const walked = play(given, move(LOWER, 'd5', 'd6'));

    expect(types(walked.events)).toContain('moved');
    expect(effectiveSpeed(walked.match.board.unitAt(s('d4'))!, walked.match.board)).toBe(1);
  });
});

describe('jester — the King’s Jester', () => {
  const BOARD = 'd4:king@lower/move-1/hero e4:jester@lower a8:queen@upper/move-1/hero';

  it('is one crystal a turn without him, and the number is the same everywhere', () => {
    expect(ONE_A_TURN).toBe(1);
    expect(crystalsGained(match(BOARD), LOWER)).toBe(1);
  });

  it('pays the turn the hero stayed put, and not the turn he walked', () => {
    const given = giving(BOARD, 'e4', { crystalsIfHeroStayed: 1 });

    // The hero walks this turn, so next turn the Jester pays nothing.
    const walked = play(given, move(LOWER, 'd4', 'd5')).match;
    expect(walked.sides.lower.heroMovedOn).toBe(1);
    const after = handOver(handOver(walked));
    expect(after.sides.lower.crystals.available).toEqual(['red', 'red']);

    // He stays put this turn instead: next turn brings two crystals, one colour.
    const still = handOver(handOver(given));
    expect(still.sides.lower.crystals.available).toEqual(['red', 'red', 'red']);
    expect(still.modifiers).toEqual([]);
  });

  it('does not hear a minion walk: only the hero dates his own step', () => {
    // A pike walks, the hero stays put, and the Jester pays all the same (review
    // 3.2, M3). Without the guard, any minion would silence a whole camp's Fool.
    const board = 'd4:king@lower/move-1/hero e4:jester@lower h1:pike@lower/move-1 a8:queen@upper/move-1/hero';
    const given = giving(board, 'e4', { crystalsIfHeroStayed: 1 });
    const walked = play(given, move(LOWER, 'h1', 'h2'));

    expect(types(walked.events)).toContain('moved');
    expect(walked.match.sides.lower.heroMovedOn).toBe(0);
    expect(crystalsGained(handOver(handOver(walked.match)), LOWER)).toBe(2);
  });

  it('is silent the turn after the hero was pushed, teleported or traded away', () => {
    /**
     * Any displacement counts, chosen or suffered — settled 2026-09-27. The hero
     * teleports: he has moved, so the Jester does not pay next turn.
     */
    const board = 'd4:king@lower/move-1/hero e4:jester@lower a8:queen@upper/move-1/hero';
    const holding = (id: string) => withAura(match(board, [], [id], MOVING_CARDS), 'e4', { crystalsIfHeroStayed: 1 });

    const blinked = play(holding('blink'), card(LOWER, 'blink', ['d6'], ['red']));
    expect(types(blinked.events)).toContain('teleported');
    expect(blinked.match.sides.lower.heroMovedOn).toBe(1);
    expect(crystalsGained(handOver(handOver(blinked.match)), LOWER)).toBe(1);

    /**
     * Pushed by the ENEMY, which is the case that matters: the upper hero on `d8`
     * pushes the lower hero from `d4` down to `d3`. The date lands on the LOWER
     * camp — the hero's own — and the Jester goes quiet next turn although the
     * push happened during the enemy's hand-over.
     */
    const facing = 'd4:king@lower/move-1/hero e4:jester@lower d8:queen@upper/move-1/hero';
    const theirs: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['d1', 'd2'] },
      upper: { deck: ['e1', 'e2'], hand: ['push-back'] },
    };
    const opened = newMatch(parsePosition(facing), RULES, theirs, UPPER, MOVING_CARDS).match;
    const ready = withAura(play(opened, consecrate(UPPER, 'red')).match, 'e4', { crystalsIfHeroStayed: 1 });

    const shoved = play(ready, card(UPPER, 'push-back', ['d4'], ['red']));
    expect(types(shoved.events)).toContain('pushed');
    expect(shoved.match.board.unitAt(s('d3'))?.hero).toBe(true);
    expect(shoved.match.sides.lower.heroMovedOn).toBe(1);
    expect(shoved.match.sides.upper.heroMovedOn).toBe(0);
    // Their turn ends, ours begins: one crystal, not two.
    expect(crystalsGained(handOver(shoved.match), LOWER)).toBe(1);

    const traded = play(holding('trade'), card(LOWER, 'trade', ['d4', 'e4'], ['red']));
    expect(types(traded.events)).toContain('swappedPlaces');
    expect(traded.match.sides.lower.heroMovedOn).toBe(1);
  });

  it('says how many were gained, and how many took the colour', () => {
    const given = giving(BOARD, 'e4', { crystalsIfHeroStayed: 1 });
    const theirs = handOver(given);
    const back = play(theirs, endTurn(UPPER));

    expect(back.events).toContainEqual({ type: 'crystalGained', side: LOWER, count: 2 });
    const coloured = play(back.match, consecrate(LOWER, 'blue'));
    expect(coloured.events[0]).toEqual({ type: 'consecrated', side: LOWER, color: 'blue', count: 2 });
    expect(coloured.match.sides.lower.crystals.available).toEqual(['red', 'blue', 'blue']);
  });

  it('pays from the card it was summoned with, the turn after it lands', () => {
    const board = 'd1:king@lower/move-1/hero a8:queen@upper/move-1/hero';
    const held = match(board, ['red'], ['jester']);
    const played = play(held, card(LOWER, 'jester', ['e1'], ['red', 'red'])).match;
    expect(crystalsGained(played, LOWER)).toBe(2);

    // Next turn: the two crystals it cost come back, and two more are gained —
    // one a turn plus the Jester's, since the hero stayed put.
    const back = roundTrip(played);
    expect(back.sides.lower.crystals.available).toEqual(['red', 'red', 'red', 'red']);
  });

  it('pays on the first turn of all: a hero who never walked has stayed put', () => {
    const start: Record<'lower' | 'upper', SideStart> = { lower: { deck: ['d1'] }, upper: { deck: ['e1'] } };
    const plain = newMatch(parsePosition(BOARD), RULES, start, LOWER, CARDS).match;
    const jester = plain.board.unitAt(s('e4'))!;
    const given = { ...plain, board: plain.board.withoutUnit(s('e4')).withUnit({ ...jester, gives: { crystalsIfHeroStayed: 1 } }) };

    expect(crystalsGained(given, LOWER)).toBe(2);
  });

  it('pays its own camp only, and stops at the cap', () => {
    const given = giving(BOARD, 'e4', { crystalsIfHeroStayed: 1 });

    expect(crystalsGained(given, UPPER)).toBe(1);
    // Five crystals in hand, a cap of 6: one crystal fits, the Jester's does not.
    const nearly = { ...given, sides: { ...given.sides, lower: { ...given.sides.lower, crystals: { available: ['red', 'red', 'red', 'red', 'red'], spent: [] } } } };
    expect(crystalsGained(nearly, LOWER)).toBe(1);
    // At the cap, nothing at all — and nothing is owed.
    const full = { ...given, sides: { ...given.sides, lower: { ...given.sides.lower, crystals: { available: ['red', 'red', 'red', 'red', 'red', 'red'], spent: [] } } } };
    expect(crystalsGained(full, LOWER)).toBe(0);
  });

  it('is a dated fact, so a hero that walked long ago pays nothing back', () => {
    // The hero walked on hand-over 1. Two turns later the Jester pays again: what
    // counts is the camp's previous hand-over, not any hand-over at all.
    const given = giving(BOARD, 'e4', { crystalsIfHeroStayed: 1 });
    const walked = play(given, move(LOWER, 'd4', 'd5')).match;
    const next = handOver(handOver(walked));
    expect(next.sides.lower.heroMovedOn).toBe(1);

    const later = handOver(handOver(next));
    expect(crystalsGained(later, LOWER)).toBe(2);
  });
});

describe('the Scout — it must post itself to hold anything (3.3)', () => {
  /**
   * The Scout walks four squares and holds the four around it. The lower hero
   * sits far away on a1 so that nobody is ever in check.
   */
  const BOARD = 'a1:king@lower/move-1/hero d4:scout@lower/cross:1/move-4/nothing-after-moving h8:queen@upper/move-1/hero';
  const holds = (one: Match, square: string) => {
    const board = boardInForce(one);
    const unit = board.unitAt(s(square));
    return unit === undefined ? [] : names(controlOf(unit, board));
  };

  it('holds its squares while it stands still', () => {
    expect(holds(match(BOARD), 'd4')).toEqual(['c4', 'd3', 'd5', 'e4']);
  });

  it('holds nothing at all on a turn it walked', () => {
    const walked = play(match(BOARD), move(LOWER, 'd4', 'd7'));

    expect(types(walked.events)).toContain('moved');
    expect(holds(walked.match, 'd7')).toEqual([]);
    // Its card is untouched: it is the board in force that says nothing.
    expect(walked.match.board.unitAt(s('d7'))?.coverage?.range).toBe(1);
  });

  it('holds nothing during the whole enemy turn either', () => {
    const walked = play(match(BOARD), move(LOWER, 'd4', 'd7')).match;
    const theirs = handOver(walked);

    expect(theirs.toPlay).toBe(UPPER);
    expect(holds(theirs, 'd7')).toEqual([]);
  });

  it('holds them again when its own turn begins', () => {
    const walked = play(match(BOARD), move(LOWER, 'd4', 'd7')).match;
    const mine = handOver(handOver(walked));

    expect(mine.toPlay).toBe(LOWER);
    expect(holds(mine, 'd7')).toEqual(['c7', 'd6', 'd8', 'e7']);
  });

  it('is not what makes a mate, on the turn it walked', () => {
    /**
     * The upper hero on `d8`, hemmed in by his own pikes on `c8` and `e8`. The
     * lower archer on `d1` shoots up the d file: `d8` is in check and `d7` is
     * closed. The pike on `b6` closes `c7`. **`e7` is the last square**, and the
     * newcomer walking onto `f6` closes it — if it holds anything at all.
     */
    const boxed = [
      'a1:king@lower/move-1/hero',
      'd1:archer@lower/cross:7',
      'b6:pike@lower/star:1',
      'd8:queen@upper/move-1/hero',
      'c8:pike-2@upper',
      'e8:pike-3@upper',
    ].join(' ');

    // The two halves differ by the printed word, and by nothing else — not even
    // the unit's name (review 3.3, finding 17).
    const scout = play(match(`${boxed} b2:runner@lower/star:1/move-4/nothing-after-moving`), move(LOWER, 'b2', 'f6'));
    expect(types(scout.events)).toContain('moved');
    expect(play(scout.match, endTurn(LOWER)).match.over).toBeUndefined();

    const plain = play(match(`${boxed} b2:runner@lower/star:1/move-4`), move(LOWER, 'b2', 'f6'));
    expect(play(plain.match, endTurn(LOWER)).match.over).toEqual({ winner: LOWER, because: 'checkmate' });
  });

  it('is not given its squares back by a card that offers it an activation', () => {
    /**
     * The Herald (3.1) hands a step back to a unit that has already walked. It
     * must **not** hand the Scout its squares back: walking is what took them,
     * and nothing un-walks it (review 3.3, finding 7).
     */
    const cards: readonly Card[] = [
      {
        id: 'herald-call',
        cost: { [GENERIC]: 1 },
        spell: { choices: [{ what: 'unit', whose: 'friend' }], effects: [{ does: 'giveActivation', to: 0, count: 1 }] },
      },
    ];
    const board = 'a1:king@lower/move-1/hero d4:scout@lower/cross:1/move-4/nothing-after-moving e4:herald@lower h8:queen@upper/move-1/hero';
    const held = match(board, [], ['herald-call'], cards);
    const walked = play(held, move(LOWER, 'd4', 'd5')).match;
    expect(holds(walked, 'd5')).toEqual([]);

    // The card is played on the Scout: it may walk again, and it still holds nothing.
    const offered = play(walked, card(LOWER, 'herald-call', ['d5'], ['red']));
    expect(types(offered.events)).toEqual(['cardPlayed', 'crystalsSpent', 'activationGiven']);
    expect(offered.match.sides.lower.mayWalkAgain).toEqual(['scout']);
    expect(holds(offered.match, 'd5')).toEqual([]);
  });

  it('carries the printed words from the card it was summoned with', () => {
    // A Rider and an Escort, put down by their cards: what they print reaches the
    // board, or neither piece would be itself.
    const cards: readonly Card[] = [
      { id: 'rider', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'star', range: 1 }, speed: 3, moves: 'line' } },
      { id: 'escort', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'star', range: 1 }, followsHero: true, letsHeroThrough: true } },
    ];
    const held = match('a1:king@lower/move-1/hero h8:queen@upper/move-1/hero', ['red'], ['rider', 'escort'], cards);
    const one = play(held, card(LOWER, 'rider', ['d2'], ['red'])).match;
    const two = play(one, card(LOWER, 'escort', ['e2'], ['red'])).match;

    expect(two.board.unitAt(s('d2'))?.moves).toBe('line');
    expect(two.board.unitAt(s('e2'))?.followsHero).toBe(true);
    expect(two.board.unitAt(s('e2'))?.letsHeroThrough).toBe(true);
  });

  it('holds its squares the turn it is summoned: it has not walked', () => {
    // Inert means it neither walks nor strikes (PRD 7.1) — it still holds.
    const cards: readonly Card[] = [
      { id: 'scout', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'cross', range: 1 }, speed: 4, controlsNothingAfterMoving: true } },
    ];
    const held = match('a1:king@lower/move-1/hero h8:queen@upper/move-1/hero', [], ['scout'], cards);
    const summoned = play(held, card(LOWER, 'scout', ['d2'], ['red']));

    expect(types(summoned.events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned']);
    expect(summoned.match.sides.lower.inert).toEqual(['scout-1']);
    expect(holds(summoned.match, 'd2')).toEqual(['c2', 'd1', 'd3', 'e2']);
  });
});

/**
 * **A fortress belongs to whoever stands in it** (3.9, settled 2026-10-08).
 *
 * Nothing is written on the square: the camp is read off the occupant every
 * time the board in force is built, the way an aura is read off its piece. So
 * walking in, dying, being pushed out — none of them needs any bookkeeping.
 */
describe('a fortress, and who it belongs to', () => {
  const EMPTY_FORTRESS = 'c4:blocks-sight+protects';

  it('bars nobody while it is empty — it has to be enterable to be taken', () => {
    const open = match(`${EMPTY_FORTRESS} d4:king@lower/move-1/hero d8:queen@upper/move-1/hero`);
    const board = boardInForce(open);

    for (const side of SIDES) expect(board.blocksMovement(side).has(s('c4'))).toBe(false);
    expect(board.terrainAt(s('c4'))?.blocksMovement).toBe('nobody');
  });

  it('closes on the other camp as soon as a unit stands in it', () => {
    const held = match(`${EMPTY_FORTRESS} c4:orc@lower/cross:1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero`);
    // Read on the GROUND, not on `blocksMovement`, which folds the bodies in:
    // the orc closes its own square for both camps just by standing there.
    const ground = boardInForce(held).terrainAt(s('c4'));

    expect(ground?.blocksMovement).toBe('enemies');
    expect(ground).toMatchObject({ owner: LOWER });
    // The printed board says nothing of the sort: it is read, not written.
    expect(held.board.terrainAt(s('c4'))?.blocksMovement).toBe('nobody');
    expect(held.board.terrainAt(s('c4'))).not.toHaveProperty('owner');
  });

  it('changes hands with its occupant, and opens again when it empties', () => {
    const theirs = match(`${EMPTY_FORTRESS} c4:orc@upper/cross:1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero`);
    expect(boardInForce(theirs).terrainAt(s('c4'))).toMatchObject({ blocksMovement: 'enemies', owner: UPPER });

    // Take the occupant away and nothing is left over: no owner was stored.
    const emptied: Match = { ...theirs, board: theirs.board.withoutUnit(s('c4')) };
    const ground = boardInForce(emptied).terrainAt(s('c4'));
    expect(ground?.blocksMovement).toBe('nobody');
    expect(ground).not.toHaveProperty('owner');
    for (const side of SIDES) expect(boardInForce(emptied).blocksMovement(side).has(s('c4'))).toBe(false);
  });

  it('holds nothing that touches it — a body in a fortress must step out to fight', () => {
    // `orc` reaches its four neighbours and nothing else, so inside a fortress
    // it holds NOTHING: that is "a melee unit must leave the walls" (3.9).
    const inside = match(`${EMPTY_FORTRESS} c4:orc@lower/cross:1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero`);
    const outside = match(`c4:orc@lower/cross:1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero`);
    const board = boardInForce(inside);
    const bare = boardInForce(outside);

    expect(controlOf(board.unitOf('orc') as never, board).isEmpty()).toBe(true);
    // The same piece on bare ground holds its four neighbours.
    expect(controlOf(bare.unitOf('orc') as never, bare).isEmpty()).toBe(false);
  });

  it('lets a shooter hold — and strike — what lies beyond the wall', () => {
    // A ray of 3 north from c4 would be c5 c6 c7; c5 touches the fortress and
    // falls away, the other two stay. That is "the archer shoots over the wall".
    const inside = match(`${EMPTY_FORTRESS} c4:bow@lower/ray:3:n d4:king@lower/move-1/hero d8:queen@upper/move-1/hero`);
    const board = boardInForce(inside);
    const held = controlOf(board.unitOf('bow') as never, board);

    expect(held.has(s('c5'))).toBe(false);
    expect(held.has(s('c6'))).toBe(true);
    expect(held.has(s('c7'))).toBe(true);
  });
});

describe('a case object and the board in force', () => {
  it('is still there after the board in force is built, change or no change', () => {
    // `boardInForce` remakes the board unit by unit (3.2). A case object is on
    // neither a unit nor the terrain, so nothing says it survives — and if it
    // did not, a snare would vanish the moment any modifier existed (3.8).
    const plain = match('b2:killer@lower d4:king@lower/move-1/hero f4:orc@upper/cross:1 d8:queen@upper/move-1/hero');

    expect(boardInForce(plain).itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });

    // And with a change in flight, which is the path that rebuilds a unit.
    const held: Match = {
      ...plain,
      modifiers: [{ change: { does: 'controlsNothing' }, on: { unit: 'orc' }, until: 9 }],
    };
    expect(boardInForce(held).itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });
  });
});

/**
 * **A terrain that pays the camp holding it** (3.12) — a mana fountain.
 *
 * The mirror of the Jester just above, and the tests say so: nothing is ever
 * written on the camp, so walking in, walking out and dying on it all cost no
 * bookkeeping at all. Every one of them ends on `modifiers` still empty.
 */
describe('a terrain that pays the camp holding it', () => {
  /** The same board twice, once with the fountain on e4 and once without it. */
  const DRY = 'd4:king@lower/move-1/hero e4:pike@lower/move-1 a8:queen@upper/move-1/hero';
  const WET = `e4:gives-crystal-1 ${DRY}`;

  it('pays the camp standing on it, and the same board without it does not', () => {
    // The control case: one word apart, one crystal apart. Without it, « the
    // camp gains 2 » would also be true of a camp that gains 2 for any reason.
    expect(crystalsGained(match(DRY), LOWER)).toBe(1);
    expect(crystalsGained(match(WET), LOWER)).toBe(2);
  });

  it('pays nobody while nobody stands on it', () => {
    const empty = 'd4:king@lower/move-1/hero e4:gives-crystal-1 a8:queen@upper/move-1/hero';

    for (const side of SIDES) expect(crystalsGained(match(empty), side), side).toBe(1);
  });

  it('pays the ENEMY when it is the enemy who stands on it', () => {
    const theirs = 'd4:king@lower/move-1/hero e4:gives-crystal-1 e4:pike@upper/move-1 a8:queen@upper/move-1/hero';

    expect(crystalsGained(match(theirs), LOWER)).toBe(1);
    expect(crystalsGained(match(theirs), UPPER)).toBe(2);
  });

  it('adds two fountains up, like two Bannerets do', () => {
    const both = `c4:gives-crystal-1 c4:guard@lower/move-1 ${WET}`;

    expect(crystalsGained(match(both), LOWER)).toBe(3);
  });

  it('is bound by the crystal cap, like everything a turn brings', () => {
    // Three crystals in hand, plus the two the start of this turn already
    // brought — one a turn and the fountain — makes five. The cap of these
    // rules is six, so there is room for one: the fountain's is the crystal
    // that does not fit.
    const full = match(WET, ['red', 'red', 'red']);

    expect(full.sides.lower.crystals.available).toHaveLength(5);
    expect(crystalsGained(full, LOWER)).toBe(1);
  });

  it('stops paying the turn after its holder dies, and nothing had to be cleaned up', () => {
    const guarded = `e4:gives-crystal-1 d4:king@lower/move-1/hero e4:pike@lower/move-1 f4:orc@upper/move-1/cross:1 a8:queen@upper/move-1/hero`;
    const paid = match(guarded);
    expect(crystalsGained(paid, LOWER)).toBe(2);

    const struck = play(handOver(paid), attack(UPPER, 'f4', 'e4'));
    expect(types(struck.events)).toContain('killed');

    const after = handOver(struck.match);
    expect(crystalsGained(after, LOWER)).toBe(1);
    // Read off the occupant, written on nobody — so there was nothing to undo.
    expect(after.modifiers).toEqual([]);
  });

  it('answers for every key at once, so a second bonus costs this reader no line', () => {
    // The genericity the story promised, pinned rather than asserted in prose:
    // `groundGives` sums whatever keys the terrain carries. The second key here
    // is not a bonus of the game — it stands for the one that comes next.
    const paid = match(WET);
    const square = s('e4');
    const terrain = paid.board.terrainAt(square)!;
    const twofold = {
      ...paid,
      board: paid.board.withTerrain(square, { ...terrain, gives: { crystals: 1, cards: 2 } as TerrainGives }),
    };

    expect(groundGives(twofold.board, LOWER)).toEqual({ crystals: 1, cards: 2 });
    expect(groundGives(twofold.board, UPPER)).toEqual({});
  });
});
