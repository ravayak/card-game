import { readFileSync } from 'node:fs';
import { join } from 'node:path';
/**
 * What holds for a while and then goes (3.2) — and the four cards that hold:
 * Œil du chasseur, Dissipation, Chaînes de givre, Mur de force.
 *
 * The cards are written **as data**, here and nowhere else in the engine. If
 * they play, they play without a line of code of their own.
 */
import { describe, expect, it } from 'vitest';
import { LOWER, UPPER, controlOf, isInCheck, parsePosition, squareFromName, squareName } from '../board';
import { CHANGES, type Card, GENERIC } from '../cards';
import { type Action } from './action';
import { boardInForce } from './in-force';
import { type Match, type SideStart, handOversTaken } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { renderMatch } from './text';
import { type Played, newMatch } from './turn';

/** Not the game's numbers, on purpose: a test that reads the rules proves the rules are read. */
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

/**
 * The four cards of the story that hold, with the words of `Docs/classes/`
 * and its numbers. `turns` counts hand-overs, this one included: `1` is "until
 * the end of this turn", `2` "this turn and the one facing it".
 */
const CARDS: readonly Card[] = [
  // Confesseur — once a turn, he frees a square next to him that the enemy held:
  // his hero may walk there again. It lasts two hand-overs, his and the other
  // camp's, because the mate is read at the END of the attacker's turn (3.7).
  {
    id: 'confessor',
    cost: { [GENERIC]: 3 },
    unit: {
      speed: 1,
      power: {
        choices: [{ what: 'square', from: 'self', range: 1, must: ['empty'] }],
        effects: [{ does: 'hold', change: { does: 'freed' }, on: 0, turns: 2 }],
      },
    },
  },
  // Œil du chasseur — until the end of the turn, one of your shooters reaches two squares further.
  {
    id: 'hunters-eye',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend' }],
      effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 1 }],
    },
  },
  // Dissipation — an enemy unit holds nothing until the end of your turn.
  {
    id: 'dispel',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'unit', whose: 'enemy' }],
      effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 1 }],
    },
  },
  // Chaînes de givre — an enemy unit cannot be activated in the enemy's next
  // turn: two hand-overs, this one and the one facing it.
  {
    id: 'frost-chains',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'unit', whose: 'enemy' }],
      effects: [{ does: 'hold', change: { does: 'cannotAct' }, on: 0, turns: 2 }],
    },
  },
  // Poison (`Docs/classes/thief.md`) — the Thief's own blow written as a card,
  // so that the change is not a word nobody prints. The piece dies when it runs
  // out, two hand-overs later, and armour is no help (3.18).
  {
    id: 'poison',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [{ what: 'unit', whose: 'enemy' }],
      effects: [{ does: 'hold', change: { does: 'dies' }, on: 0, turns: 2 }],
    },
  },
  // Racines (`Docs/classes/druid.md`) — an enemy unit may not walk until your
  // next turn: two hand-overs. It still strikes, and it still holds its squares,
  // which is all that separates it from the Chains above (3.13).
  {
    id: 'roots',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'enemy' }],
      effects: [{ does: 'hold', change: { does: 'cannotWalk' }, on: 0, turns: 2 }],
    },
  },
  // Mur de force — an empty square next to one of your units is walled and
  // opaque for two hand-overs. Two effects: the ground, then its end.
  {
    id: 'force-wall',
    cost: { [GENERIC]: 2 },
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
  // A shooter, to hold the Eye. Its range is what the card prints, and its shape
  // reads no facing — a summoned unit has nobody to ask for one.
  { id: 'archer', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'cross', range: 2 }, speed: 1 } },
  // A shooter whose shape DOES read a facing: it cannot be summoned at all.
  { id: 'sniper', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'ray', range: 2 }, speed: 1 } },
  // Written wrong on purpose: it holds a change on a SQUARE that is not
  // `unground`. Nothing of the game does this, and the type allows it.
  {
    id: 'hush-ground',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', must: ['empty'] }],
      effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 1 }],
    },
  },
  // Clignotement — the hero to a free square nobody holds, three squares off.
  {
    id: 'blink',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'square', range: 3, must: ['empty', 'uncontrolled'] }],
      effects: [{ does: 'teleport', who: 'hero', to: 0 }],
    },
  },
  // A body with armour and a reach, to be struck and survive.
  { id: 'ogre', cost: { [GENERIC]: 1 }, unit: { coverage: { shape: 'star', range: 1 }, armor: 1, speed: 1 } },
  // The same Eye, held for nine hand-overs — made up, to keep a line alive long
  // enough for a unit to die under it and another to be summoned after.
  {
    id: 'long-eye',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend' }],
      effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 9 }],
    },
  },
];

const s = squareFromName;
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();
const types = (events: readonly { type: string }[]) => events.map((event) => event.type);
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const card = (by: string, id: string, squares: string[], pay: string[], facing?: string): Action =>
  ({ type: 'playCard', by, card: id, choices: squares.map(s), pay, ...(facing === undefined ? {} : { facing }) } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: s(from), to: s(to) } as Action);
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: s(from), target: s(target) } as Action);

/**
 * A match on that position where the camp named holds those cards, plus the red
 * crystals given — and the red the turn always begins with, consecrated right
 * away. `['red', 'red']` therefore means three reds in hand.
 */
const holding = (
  position: string,
  hand: readonly string[],
  crystals: string[] = [],
  who: string = LOWER,
  opens: string = who,
  cards: readonly Card[] = CARDS,
): Match => {
  const mine: SideStart = { deck: ['d1', 'd2'], hand: [...hand], crystals: { available: crystals, spent: [] } };
  const theirs: SideStart = { deck: ['e1', 'e2'] };
  const start: Record<'lower' | 'upper', SideStart> =
    who === LOWER ? { lower: mine, upper: theirs } : { lower: theirs, upper: mine };
  const made = newMatch(parsePosition(position), RULES, start, opens as 'lower' | 'upper', cards);

  return play(made.match, consecrate(opens, 'red')).match;
};

/**
 * Hand the move over: the turn ends and the camp that takes it gives its crystal
 * a colour, so the match comes back ready to play. A turn that is not consecrated
 * refuses `endTurn`, and a test that forgets it proves nothing.
 */
const handOver = (match: Match): Played => {
  const ended = play(match, endTurn(match.toPlay));
  if (ended.match.phase !== 'consecrating') return ended;
  const owed = play(ended.match, consecrate(ended.match.toPlay, 'red'));
  return { match: owed.match, events: [...ended.events, ...owed.events] };
};

/** Hand over twice: the same camp plays again, one turn later. */
const roundTrip = (match: Match): Match => handOver(handOver(match).match).match;

describe('the words a change is made of', () => {
  it('are these eight, and no others', () => {
    // Written in clear: a word lost from the list turns this red.
    expect([...CHANGES]).toEqual([
      'range',
      'controlsNothing',
      'cannotAct',
      'cannotWalk',
      'dies',
      'unground',
      'freed',
      'exposed',
    ]);
  });

  /**
   * **The one change no card writes** (4.9).
   *
   * `exposed` is put down by the engine itself, in `match/activation.ts`, when
   * a piece strikes from a shelter. It is a change like any other — it holds,
   * it carries a date, the sweep takes it away — but no card prints it, so the
   * test below would call it decoration.
   *
   * ⚠️ **Listed here, one by one, and never widened to a rule.** A word that
   * nothing writes at all is exactly what that test exists to catch.
   */
  const WRITTEN_BY_THE_ENGINE = ['exposed'];

  it('are each employed by a card of the story, or written by the engine — none is decoration', () => {
    // A power holds a change too — the Confessor's freed square (3.7) — so both
    // are read: what a card does when it is played, and what a piece does when
    // the player sets it off.
    const held = CARDS.flatMap((one) =>
      [...(one.spell?.effects ?? []), ...(one.unit?.power?.effects ?? [])].filter((effect) => effect.does === 'hold'),
    );
    const used = new Set([...held.map((effect) => (effect as { change: { does: string } }).change.does), ...WRITTEN_BY_THE_ENGINE]);

    expect([...CHANGES].filter((word) => !used.has(word))).toEqual([]);
  });

  it('and the engine really does write the one no card prints', () => {
    // Otherwise the list above would be a way of excusing a dead word.
    const source = readFileSync(join(import.meta.dirname, 'activation.ts'), 'utf8');
    for (const word of WRITTEN_BY_THE_ENGINE) expect(source).toContain(`does: ${word.toUpperCase()}`);
  });
});

describe('a date, never a countdown', () => {
  // A ray of 2 pointing north from d4 reaches d5 and d6; with the Eye, d7 and d8 too.
  const BOARD = 'd4:archer@lower/ray:2:n/move-1 e1:king@lower/move-1/hero e8:queen@upper/move-1/hero';
  const reach = (match: Match) => names(controlOf(boardInForce(match).unitAt(s('d4'))!, boardInForce(match)));

  it('turns 1 dies at the end of the turn it was played in', () => {
    const before = holding(BOARD, ['hunters-eye'], ['red']);
    expect(handOversTaken(before)).toBe(1);

    const played = play(before, card(LOWER, 'hunters-eye', ['d4'], ['red', 'red'])).match;
    expect(played.modifiers).toEqual([{ change: { does: 'range', by: 2 }, on: { unit: 'archer' }, until: 1 }]);
    expect(reach(played)).toEqual(['d5', 'd6', 'd7', 'd8']);

    // The turn ends: the date is today, so it goes today.
    const ended = play(played, endTurn(LOWER));
    expect(ended.match.modifiers).toEqual([]);
    expect(types(ended.events)).toContain('modifierExpired');
    expect(reach(ended.match)).toEqual(['d5', 'd6']);
  });

  it('turns 2 lives through the facing turn and dies at its end', () => {
    const played = play(holding(BOARD, ['force-wall'], ['red']), card(LOWER, 'force-wall', ['d4', 'd5'], ['red', 'red'])).match;
    expect(played.modifiers[0]?.until).toBe(2);

    // The lower camp hands over: hand-over 1 is done, the wall holds.
    const facing = handOver(played).match;
    expect(facing.modifiers).toHaveLength(1);
    expect(handOversTaken(facing)).toBe(2);

    // The upper camp hands back: hand-over 2 is done, and the wall goes with it.
    const back = handOver(facing);
    expect(back.match.modifiers).toEqual([]);
    expect(types(back.events)).toContain('modifierExpired');
  });

  it('is written as a date, so who plays next never changes it', () => {
    // The very same card played by the camp that does NOT open: hand-over 2, so
    // the date is 2 — a countdown would have had to know whose turn it is.
    const opened = holding(BOARD, ['hunters-eye'], ['red'], LOWER, UPPER);
    const theirTurn = handOver(opened).match;
    expect(handOversTaken(theirTurn)).toBe(2);

    const lower = play(theirTurn, card(LOWER, 'hunters-eye', ['d4'], ['red', 'red'])).match;
    expect(lower.modifiers[0]?.until).toBe(2);
  });
});

describe('hunters-eye — the Hunter’s Eye', () => {
  /**
   * The upper hero is boxed in on h8: his own units fill g8 and h7, and the
   * lower archer on d4 reaches g7 and h8 — but only with two squares more. Its
   * printed ray of 2 reaches e5 and f6, which threatens nobody.
   */
  const MATE = [
    'd4:archer@lower/star:2/move-1',
    'a1:king@lower/move-1/hero',
    'h8:queen@upper/move-1/hero',
    'g8:pike@upper',
    'h7:pike-2@upper',
  ].join(' ');

  it('mates in the very turn it is played — the sweep comes after the mate is read', () => {
    const before = holding(MATE, ['hunters-eye'], ['red']);
    expect(isInCheck(before.board.heroOf(UPPER)!, before.board)).toBe(false);

    const played = play(before, card(LOWER, 'hunters-eye', ['d4'], ['red', 'red'])).match;
    const ended = play(played, endTurn(LOWER));

    expect(ended.match.over).toEqual({ winner: LOWER, because: 'checkmate' });
    expect(types(ended.events)).toEqual(['turnEnded', 'checkmate', 'matchOver']);
  });

  it('is gone the turn after, and the archer reaches what its card prints', () => {
    // The same archer, and nobody to mate: the bonus lasts one turn and no more.
    const quiet = 'd4:archer@lower/star:2/move-1 a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';
    const played = play(holding(quiet, ['hunters-eye'], ['red']), card(LOWER, 'hunters-eye', ['d4'], ['red', 'red'])).match;
    const held = boardInForce(played).unitAt(s('d4'));
    expect(held?.coverage?.range).toBe(4);

    const next = roundTrip(played);
    expect(next.modifiers).toEqual([]);
    // The printed value is intact: nothing was ever written on the unit itself.
    expect(next.board.unitAt(s('d4'))?.coverage?.range).toBe(2);
    expect(boardInForce(next).unitAt(s('d4'))?.coverage?.range).toBe(2);
  });

  it('adds to what the ground gives, on top of what the card prints', () => {
    // A ray of 4 on a hill that gives one more, and the Eye on top: 4 + 1 + 2.
    // The maximum range of the rules bounds what a CARD prints, checked at setup
    // — it does not bound what a card gives afterwards (story 3.2).
    const hill = 'a1:range-up-1 a1:archer@lower/ray:4:n/move-1 h1:king@lower/move-1/hero h8:queen@upper/move-1/hero';
    const played = play(holding(hill, ['hunters-eye'], ['red']), card(LOWER, 'hunters-eye', ['a1'], ['red', 'red'])).match;
    const board = boardInForce(played);

    // ⚠️ **a2 is gone since story 4.9**: the hill lifts the archer, and what
    // lifts takes its occupant's neighbours away. Seven reached, six held.
    expect(names(controlOf(board.unitAt(s('a1'))!, board))).toEqual(['a3', 'a4', 'a5', 'a6', 'a7', 'a8']);
  });
});

describe('dispel — Dissipation', () => {
  /**
   * The orc on g5 holds the eight squares around it, f5 among them; the lower
   * hero on e4 wants f5 and may not end on a square somebody holds. The hero is
   * two squares off, so nobody is in check and a turn can be ended safely.
   */
  const BOARD = 'e4:king@lower/move-1/hero g5:orc@upper/star:1 a8:queen@upper/move-1/hero';

  it('takes an enemy unit its control, and gives it back the turn after', () => {
    const before = holding(BOARD, ['dispel'], ['red']);
    expect(names(controlOf(before.board.unitAt(s('g5'))!, before.board))).toContain('f5');
    expect(play(before, move(LOWER, 'e4', 'f5')).events).toEqual([
      { type: 'refused', action: move(LOWER, 'e4', 'f5'), because: 'squareIsControlled' },
    ]);

    const played = play(before, card(LOWER, 'dispel', ['g5'], ['red', 'red'])).match;
    expect(names(controlOf(boardInForce(played).unitAt(s('g5'))!, boardInForce(played)))).toEqual([]);

    // The hero walks where the orc was holding.
    const walked = play(played, move(LOWER, 'e4', 'f5'));
    expect(types(walked.events)).toContain('moved');

    // Next turn the orc holds again — the printed coverage never left it.
    const back = roundTrip(walked.match);
    expect(back.over).toBeUndefined();
    expect(back.modifiers).toEqual([]);
    expect(names(controlOf(back.board.unitAt(s('g5'))!, back.board))).toContain('f5');
  });

  it('leaves the body there: a unit that holds nothing is still a unit', () => {
    // A guard of its own next to the orc, to strike it with.
    const board = 'e4:king@lower/move-1/hero f5:guard@lower/star:1/move-1 g5:orc@upper/star:1 a8:queen@upper/move-1/hero';
    const played = play(holding(board, ['dispel'], ['red']), card(LOWER, 'dispel', ['g5'], ['red', 'red'])).match;

    expect(boardInForce(played).unitAt(s('g5'))?.id).toBe('orc');
    // And it can still be struck, which is what makes the card a tempo card.
    expect(types(play(played, attack(LOWER, 'f5', 'g5')).events)).toContain('killed');
  });
});

describe('frost-chains — Frost Chains', () => {
  /**
   * The orc on f4 walks and strikes: the lower pike on g4 is within its reach.
   * The lower hero stands on d4, two squares off — out of check, so a turn that
   * ends does not end the match, and still hemmed in by what the orc holds.
   */
  const BOARD = 'd4:king@lower/move-1/hero g4:pike@lower f4:orc@upper/star:1/move-1 h8:queen@upper/move-1/hero';

  it('stops a unit walking and striking through the whole enemy turn', () => {
    const played = play(holding(BOARD, ['frost-chains'], ['red']), card(LOWER, 'frost-chains', ['f4'], ['red', 'red'])).match;
    const free = handOver(played).match;
    expect(free.toPlay).toBe(UPPER);

    const walked = play(free, move(UPPER, 'f4', 'f5'));
    expect(walked.events).toEqual([{ type: 'refused', action: move(UPPER, 'f4', 'f5'), because: 'unitCannotAct' }]);
    const struck = play(free, attack(UPPER, 'f4', 'g4'));
    expect(struck.events).toEqual([{ type: 'refused', action: attack(UPPER, 'f4', 'g4'), because: 'unitCannotAct' }]);

    // Their other pieces are free: the card holds one unit, not a camp.
    expect(types(play(free, move(UPPER, 'h8', 'h7')).events)).toContain('moved');
  });

  it('holds its squares all the same — it is not a card that mates', () => {
    const played = play(holding(BOARD, ['frost-chains'], ['red']), card(LOWER, 'frost-chains', ['f4'], ['red', 'red'])).match;
    const board = boardInForce(played);

    expect(names(controlOf(board.unitAt(s('f4'))!, board))).toContain('e4');
    // And the proof is the hero: he still may not walk onto what it holds.
    expect(play(played, move(LOWER, 'd4', 'e4')).events).toEqual([
      { type: 'refused', action: move(LOWER, 'd4', 'e4'), because: 'squareIsControlled' },
    ]);
  });

  it('lets go when the enemy turn is over, and the unit walks again', () => {
    const played = play(holding(BOARD, ['frost-chains'], ['red']), card(LOWER, 'frost-chains', ['f4'], ['red', 'red'])).match;
    const free = handOver(played).match;
    const given = handOver(free);

    expect(given.match.modifiers).toEqual([]);
    expect(types(given.events)).toContain('modifierExpired');

    // Their turn comes round again, and the orc walks.
    const theirsAgain = handOver(given.match).match;
    expect(theirsAgain.toPlay).toBe(UPPER);
    expect(types(play(theirsAgain, move(UPPER, 'f4', 'f5')).events)).toContain('moved');
  });
});

describe('force-wall — the Force Wall', () => {
  /**
   * The archer on d1 shoots four squares north, up to d5. The wall goes on d5
   * itself, laid from the guard on c5 beside it — and a ray stops **before**
   * ground that blocks sight (1.11), so the archer loses its last square.
   */
  const BOARD = 'd1:archer@lower/ray:4:n/move-1 c5:guard@lower/move-1 a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';

  it('walls the ground for two hand-overs, and the ray comes back after', () => {
    const before = holding(BOARD, ['force-wall'], ['red']);
    expect(names(controlOf(before.board.unitAt(s('d1'))!, before.board))).toEqual(['d2', 'd3', 'd4', 'd5']);

    const played = play(before, card(LOWER, 'force-wall', ['c5', 'd5'], ['red', 'red']));
    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'grounded', 'held']);
    expect(played.match.board.terrainAt(s('d5'))?.blocksSight).toBe(true);
    // Nobody walks onto it, either camp.
    expect(played.match.board.blocksMovement(LOWER).has(s('d5'))).toBe(true);
    expect(played.match.board.blocksMovement(UPPER).has(s('d5'))).toBe(true);

    // The ray stops before it: the archer's last square is gone.
    const walled = boardInForce(played.match);
    expect(names(controlOf(walled.unitAt(s('d1'))!, walled))).toEqual(['d2', 'd3', 'd4']);

    // It stands through the facing turn.
    const facing = handOver(played.match).match;
    expect(facing.board.terrainAt(s('d5'))?.blocksSight).toBe(true);

    // And at the end of that turn it goes — the ground with it, and the ray back.
    const back = handOver(facing);
    expect(back.match.board.terrainAt(s('d5'))).toBeUndefined();
    expect(back.match.modifiers).toEqual([]);
    expect(names(controlOf(back.match.board.unitAt(s('d1'))!, back.match.board))).toEqual(['d2', 'd3', 'd4', 'd5']);
  });

  it('gives back the ground it covered — a hill under a wall is a hill again', () => {
    // A hill on d5 (`range-up-1`), a wall laid on top of it. Two hand-overs
    // later the wall goes, and the hill is there again: a card that lasts must
    // never destroy a permanent piece of the board (settled 2026-09-27).
    const hill = `a1:range-up-1 d5:range-up-1 ${BOARD}`;
    const played = play(holding(hill, ['force-wall'], ['red']), card(LOWER, 'force-wall', ['c5', 'd5'], ['red', 'red'])).match;

    expect(played.board.terrainAt(s('d5'))?.blocksSight).toBe(true);
    expect(played.modifiers[0]?.restores).toEqual({ blocksMovement: 'nobody', blocksSight: false, moveCost: 1, rangeBonus: 1 });

    const back = handOver(handOver(played).match);
    expect(back.match.board.terrainAt(s('d5'))?.rangeBonus).toBe(1);
    expect(back.match.board.terrainAt(s('d5'))?.blocksSight).toBe(false);
    // And a wall on a bare square leaves it bare — the two cases are told apart.
    const bare = play(holding(BOARD, ['force-wall'], ['red']), card(LOWER, 'force-wall', ['c5', 'd5'], ['red', 'red'])).match;
    expect(bare.modifiers[0]?.restores).toBeUndefined();
    expect(handOver(handOver(bare).match).match.board.terrainAt(s('d5'))).toBeUndefined();
  });

  it('is the one change that leaves a mark: the ground goes when the line does', () => {
    const played = play(holding(BOARD, ['force-wall'], ['red']), card(LOWER, 'force-wall', ['c5', 'd5'], ['red', 'red'])).match;
    const facing = handOver(played).match;
    const back = handOver(facing);

    expect(back.events.map((one) => (one.type === 'modifierExpired' ? one.on : undefined)).filter(Boolean)).toEqual([
      { square: s('d5') },
    ]);
  });
});

describe('a hero held where he stands', () => {
  /**
   * The upper hero on `d8` with his own pikes on `c8` and `e8`: `c7`, `d7` and
   * `e7` are free, so he has somewhere to go. The lower archer on `d1` reaches
   * up the whole d file, so he is in check.
   */
  const BOARD = 'd1:archer@lower/cross:7 a1:king@lower/move-1/hero d8:queen@upper/move-1/hero c8:pike@upper e8:pike-2@upper';

  it('is mate: he is in check, and being frozen is one more way of not leaving', () => {
    // Without the chains, the same position is NOT mate — he walks out.
    const before = holding(BOARD, ['frost-chains'], ['red']);
    expect(play(before, endTurn(LOWER)).match.over).toBeUndefined();

    const chained = play(before, card(LOWER, 'frost-chains', ['d8'], ['red', 'red'])).match;
    const ended = play(chained, endTurn(LOWER));

    expect(ended.match.over).toEqual({ winner: LOWER, because: 'checkmate' });
    expect(types(ended.events)).toEqual(['turnEnded', 'checkmate', 'matchOver']);
  });
});

describe('what a card may aim at', () => {
  // The lower hero on `d4` wants `f5`; the upper orc on `g5` holds it.
  const BOARD = 'd4:king@lower/move-1/hero g5:orc@upper/star:1 a8:queen@upper/move-1/hero';

  it('is read on the board in force: a square nobody holds ANY MORE is a square one may aim at', () => {
    const before = holding(BOARD, ['blink', 'dispel'], ['red', 'red']);
    expect(play(before, card(LOWER, 'blink', ['f5'], ['red'])).events).toEqual([
      { type: 'refused', action: card(LOWER, 'blink', ['f5'], ['red']), because: 'badChoice' },
    ]);

    // Dissipation first: the orc holds nothing, so `f5` is a square the card allows.
    const dispelled = play(before, card(LOWER, 'dispel', ['g5'], ['red', 'red'])).match;
    const blinked = play(dispelled, card(LOWER, 'blink', ['f5'], ['red']));

    expect(types(blinked.events)).toEqual(['cardPlayed', 'crystalsSpent', 'teleported']);
    expect(blinked.match.board.unitAt(s('f5'))?.hero).toBe(true);
  });
});

describe('a blow taken by a unit that holds something', () => {
  it('leaves its printed values printed — the board in force is never written down', () => {
    /**
     * The ogre reaches one square and wears one armour. The Eye is held on it for
     * nine hand-overs, then the upper hero strikes it: it survives, one armour
     * short. What goes back on the board must be the ogre **as its card prints
     * it** — reach 1, not 3 (review 3.2, M1).
     */
    // Their pike on `e3` will strike it; both heroes stand far away, so nobody is
    // in check and no turn ends the match.
    const board = 'a1:king@lower/move-1/hero e3:pike@upper/star:1 h8:queen@upper/move-1/hero';
    const held = holding(board, ['ogre', 'long-eye'], ['red']);
    const summoned = play(held, card(LOWER, 'ogre', ['e2'], ['red'])).match;
    const eyed = play(summoned, card(LOWER, 'long-eye', ['e2'], ['red'])).match;
    expect(boardInForce(eyed).unitAt(s('e2'))?.coverage?.range).toBe(3);

    const theirs = handOver(eyed).match;
    const struck = play(theirs, attack(UPPER, 'e3', 'e2'));

    expect(types(struck.events)).toContain('armorLost');
    const survivor = struck.match.board.unitAt(s('e2'));
    expect(survivor?.armor).toBeUndefined();
    expect(survivor?.coverage?.range).toBe(1);
    // And the Eye is still held on it, so it still reaches three in force.
    expect(boardInForce(struck.match).unitAt(s('e2'))?.coverage?.range).toBe(3);
  });
});

describe('a change written on a square', () => {
  it('takes the ground away only when it is `unground` — nothing else touches the board', () => {
    // A hill on d5, and a modifier of another kind held on that very square: when
    // it lets go, the hill is still there. Only the Force Wall's `unground` ever
    // takes ground away (review 3.2, m12).
    const board = `d5:range-up-1 d4:archer@lower/ray:2:n/move-1 e1:king@lower/move-1/hero e8:queen@upper/move-1/hero`;
    const played = play(holding(board, ['hush-ground'], []), card(LOWER, 'hush-ground', ['d5'], ['red'])).match;
    expect(played.modifiers).toEqual([{ change: { does: 'controlsNothing' }, on: { square: s('d5') }, until: 1 }]);

    const ended = play(played, endTurn(LOWER));
    expect(types(ended.events)).toContain('modifierExpired');
    expect(ended.match.board.terrainAt(s('d5'))?.rangeBonus).toBe(1);
  });
});

describe('the sanction — a hero left in check at the end of his own turn', () => {
  it('writes the printed board, like everything else that writes', () => {
    /**
     * The lower hero is in check and ends his turn: he dies. What is left of the
     * board must still be what the cards print — the ogre that holds the Eye
     * keeps its printed reach (review 3.2, m7).
     */
    const board = 'd4:king@lower/move-1/hero e2:ogre@lower/star:1/move-1 d8:queen@upper/move-1/hero d7:pike@upper/cross:4';
    const eyed = play(holding(board, ['long-eye'], []), card(LOWER, 'long-eye', ['e2'], ['red'])).match;
    expect(boardInForce(eyed).unitAt(s('e2'))?.coverage?.range).toBe(3);

    const ended = play(eyed, endTurn(LOWER));
    expect(ended.match.over).toEqual({ winner: UPPER, because: 'heroDied' });
    expect(ended.match.board.unitAt(s('d4'))).toBeUndefined();
    expect(ended.match.board.unitAt(s('e2'))?.coverage?.range).toBe(1);
  });
});

describe('a modifier on a unit that dies', () => {
  it('holds a line nobody reads, until the sweep takes it', () => {
    // Dissipation on the orc, then the hero kills it. Nothing has to remember to
    // erase the line: there is no orc left to apply the change to.
    // The hero is a Warrior: he strikes what his class reaches (3.13).
    const board = 'e4:king@lower/move-1/hero:warrior f4:orc@upper/star:1 a8:queen@upper/move-1/hero';
    const played = play(holding(board, ['dispel'], ['red']), card(LOWER, 'dispel', ['f4'], ['red', 'red'])).match;
    const killed = play(played, attack(LOWER, 'e4', 'f4')).match;

    expect(killed.board.unitAt(s('f4'))).toBeUndefined();
    expect(killed.modifiers).toHaveLength(1);
    // The board in force asks nothing of a unit that is not there.
    expect(boardInForce(killed).unitAt(s('f4'))).toBeUndefined();

    const ended = play(killed, endTurn(LOWER));
    expect(ended.match.modifiers).toEqual([]);
  });
});

describe('a name a modifier still holds', () => {
  it('is never handed to a unit summoned after the first one died', () => {
    /**
     * The Eye is held on `archer-1`, then `archer-1` is killed, then the same
     * card is played again. The newcomer must NOT be called `archer-1`, or it
     * would reach two squares further than its card prints — the modifier of a
     * dead unit falling on a live one (review 3.2, M5).
     */
    // The upper hero is a Warrior: he strikes what his class reaches (3.13) —
    // and holds those same eight squares, so the other hero stands well away
    // from him, or he would be in check and die at the end of his turn.
    const board = 'a1:king@lower/move-1/hero e3:queen@upper/move-1/hero:warrior';
    // Two archers in hand: one to die, one to arrive after it.
    const held = holding(board, ['archer', 'long-eye', 'archer'], ['red']);
    const summoned = play(held, card(LOWER, 'archer', ['d2'], ['red'])).match;
    expect(summoned.board.unitAt(s('d2'))?.id).toBe('archer-1');

    const eyed = play(summoned, card(LOWER, 'long-eye', ['d2'], ['red'])).match;
    expect(eyed.modifiers[0]?.on).toEqual({ unit: 'archer-1' });

    // The upper hero kills it, and the lower camp summons another one — the line
    // is still there, because this one holds for nine hand-overs.
    const theirs = handOver(eyed).match;
    const killed = play(theirs, attack(UPPER, 'e3', 'd2'));
    expect(types(killed.events)).toContain('killed');
    expect(killed.match.modifiers).toHaveLength(1);

    const mine = handOver(killed.match).match;
    const again = play(mine, card(LOWER, 'archer', ['d2'], ['red'])).match;
    expect(again.modifiers[0]?.on).toEqual({ unit: 'archer-1' }); // the line still names the dead one
    expect(again.board.unitAt(s('d2'))?.id).toBe('archer-2');
    expect(again.board.unitAt(s('d2'))?.coverage?.range).toBe(2);
    expect(boardInForce(again).unitAt(s('d2'))?.coverage?.range).toBe(2);
  });
});

describe('a card written wrong', () => {
  const BOARD = 'd4:archer@lower/ray:2:n/move-1 e1:king@lower/move-1/hero e8:queen@upper/move-1/hero';

  it('holds for no hand-over at all, and the engine says so', () => {
    const cards = [...CARDS, { id: 'flicker', cost: { [GENERIC]: 1 }, spell: { choices: [{ what: 'unit', whose: 'friend' }], effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 0 }] } }] as readonly Card[];
    const match = holding(BOARD, ['flicker'], [], LOWER, LOWER, cards);

    expect(() => play(match, card(LOWER, 'flicker', ['d4'], ['red']))).toThrow('flicker holds for 0 hand-overs');
  });

  it('asks for a direction only when the card PUTS ITS SHOOTER DOWN', () => {
    // A card may print a unit and do something else with its spell — then no
    // shooter lands, so no direction is wanted. Without this half of the
    // question the player would be asked for one, and refused for not giving it
    // (review 3.6, m1).
    const sharpen: Card = {
      id: 'sharpen',
      cost: { [GENERIC]: 1 },
      unit: { coverage: { shape: 'ray', range: 2 } },
      spell: { choices: [{ what: 'unit', whose: 'enemy' }], effects: [{ does: 'kill', what: 0 }] },
    };
    const board = 'd4:king@lower/move-1/hero f4:orc@upper e8:queen@upper/move-1/hero';
    const match = holding(board, ['sharpen'], [], LOWER, LOWER, [...CARDS, sharpen]);

    const played = play(match, card(LOWER, 'sharpen', ['f4'], ['red']));
    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
  });

  it('summons a shooter looking where the player said, and refuses to guess for him', () => {
    // A shooter holds four squares on ONE of the eight lines out of its square,
    // so the direction is the player's to give — with the action, as he already
    // gives one at setup (3.6). Before 3.6 the engine had nobody to ask and
    // **broke the match** instead, so a shooter kept in hand was unplayable.
    const board = 'd4:king@lower/move-1/hero e8:queen@upper/move-1/hero';
    const match = holding(board, ['sniper'], []);

    const played = play(match, card(LOWER, 'sniper', ['d2'], ['red'], 'e'));
    expect(types(played.events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned']);
    expect(played.match.board.unitAt(s('d2'))?.coverage).toEqual({ shape: 'ray', range: 2, facing: 'e' });

    // Without a direction, refused — and nothing of the match changes.
    const silent = play(match, card(LOWER, 'sniper', ['d2'], ['red']));
    expect(silent.events).toEqual([
      { type: 'refused', action: card(LOWER, 'sniper', ['d2'], ['red']), because: 'noFacingGiven' },
    ]);
    expect(silent.match.sides.lower.hand).toContain('sniper');
  });

  it('gives range to something that reaches nothing: the choice is refused', () => {
    // The same treatment as `face`: the card is right, the unit picked is wrong,
    // and nothing of the match changes (review 3.5).
    const board = 'd4:pavise@lower e1:king@lower/move-1/hero e8:queen@upper/move-1/hero';
    const match = holding(board, ['hunters-eye'], ['red']);
    const played = play(match, card(LOWER, 'hunters-eye', ['d4'], ['red', 'red']));

    expect(played.events).toEqual([
      { type: 'refused', action: card(LOWER, 'hunters-eye', ['d4'], ['red', 'red']), because: 'badChoice' },
    ]);
    expect(played.match.modifiers).toEqual([]);
    expect(played.match.sides.lower.hand).toContain('hunters-eye');
  });
});

describe('what holds, on screen', () => {
  it('is one line, and nothing at all when nothing holds', () => {
    const board = 'd4:archer@lower/ray:2:n/move-1 e1:king@lower/move-1/hero e8:queen@upper/move-1/hero';
    const quiet = holding(board, ['hunters-eye'], ['red']);
    expect(renderMatch(quiet)).not.toContain('holds:');

    const played = play(quiet, card(LOWER, 'hunters-eye', ['d4'], ['red', 'red'])).match;
    expect(renderMatch(played)).toContain('holds: +2 range on archer until 1');
  });
});
