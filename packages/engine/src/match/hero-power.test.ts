import { describe, expect, it } from 'vitest';

import { HERO_CLASSES, type HeroClassId } from '../classes';
import {
  LOWER,
  UPPER,
  controlOf,
  controlOfSide,
  escapesOf,
  isCornered,
  isInCheck,
  parsePosition,
  renderPosition,
  squareFromName,
  squareName,
  type Unit,
} from '../board';
import { type Action } from './action';
import { type Event } from './event';
import { boardInForce } from './in-force';
import { drawsFrom } from './random';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/**
 * **The power of a class** (story 3.13): what a hero does when the player picks
 * him and makes him strike, and — the same answer to both — what he holds.
 *
 * Every number here is **written in clear**, never taken from `POWER_OF`:
 * reading the table the engine reads would prove nothing. The squares were
 * measured, one class at a time, and copied down.
 */
const RULES: Rules = {
  colors: ['red', 'blue'],
  crystalCap: 4,
  activationsPerTurn: 3,
  drawPerTurn: 1,
  cascadeCap: 4,
  homeZoneDepth: 3,
  genericCrystals: 7,
  handSize: 2,
  heroSpeed: 1,
};
const DECKS: Record<'lower' | 'upper', SideStart> = {
  lower: { deck: ['l1', 'l2', 'l3'] },
  upper: { deck: ['u1', 'u2'] },
};

const sq = squareFromName;
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: sq(from), target: sq(target) }) as Action;
const face = (by: string, from: string, facing: string): Action =>
  ({ type: 'face', by, from: sq(from), facing }) as Action;
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: sq(from), to: sq(to) }) as Action;
const endTurn = (by: string): Action => ({ type: 'endTurn', by }) as Action;
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color }) as Action;

const types = (events: readonly Event[]) => events.map((event) => event.type);
const refusal = (events: readonly Event[]) => {
  const [only] = events;
  return events.length === 1 && only?.type === 'refused' ? only.because : undefined;
};
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();

/** A match on that position, the opening camp having given its crystal a colour. */
const ready = (position: string, opens = LOWER, rules = RULES): Match => {
  const made = newMatch(parsePosition(position), rules, DECKS, opens as 'lower' | 'upper', []);
  return play(made.match, consecrate(opens, 'red')).match;
};
/** Hand over to the other camp and let it choose its colour. */
const handOver = (match: Match): Match => {
  const ended = play(match, endTurn(match.toPlay)).match;
  return ended.phase === 'consecrating' ? play(ended, consecrate(ended.toPlay, 'red')).match : ended;
};

/** The lower hero of that class on d4, the upper hero far away in a corner. */
const heroOfClass = (heroClass: HeroClassId, more = ''): string =>
  `d4:king@lower/move-1/hero:${heroClass} h8:queen@upper/move-1/hero ${more}`.trim();

describe('what a hero holds is exactly what his power reaches', () => {
  /**
   * Measured one class at a time with the hero on `d4`, and copied down. A
   * star of 1 is his eight neighbours, a star of 2 is sixteen squares — **two
   * on each of the eight rays**, which is why a star of 2 is not a five by
   * five block —, and the Hunter's ray of 4 is four squares in one direction.
   */
  const HOLDS: Readonly<Record<HeroClassId, readonly string[]>> = {
    warrior: ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'],
    priest: ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'],
    mage: ['b2', 'b4', 'b6', 'c3', 'c4', 'c5', 'd2', 'd3', 'd5', 'd6', 'e3', 'e4', 'e5', 'f2', 'f4', 'f6'],
    druid: ['b2', 'b4', 'b6', 'c3', 'c4', 'c5', 'd2', 'd3', 'd5', 'd6', 'e3', 'e4', 'e5', 'f2', 'f4', 'f6'],
    // His bow, never turned, is aimed at the enemy: the lower camp looks north.
    hunter: ['d5', 'd6', 'd7', 'd8'],
    // His eight neighbours, like the Warrior and the Priest (3.18).
    thief: ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'],
  };

  it.each([...HERO_CLASSES])('%s', (heroClass) => {
    const board = parsePosition(heroOfClass(heroClass));
    expect(names(controlOfSide(LOWER, board))).toEqual(HOLDS[heroClass]);
  });

  it('counts eight, sixteen and four — the balancing numbers of the story', () => {
    expect(HOLDS.warrior).toHaveLength(8);
    expect(HOLDS.priest).toHaveLength(8);
    expect(HOLDS.mage).toHaveLength(16);
    expect(HOLDS.druid).toHaveLength(16);
    expect(HOLDS.hunter).toHaveLength(4);
  });

  it('ignores the shape written on him in the notation — the class always wins', () => {
    // `star:3` would hold twenty-four squares on anybody else. On a Warrior it
    // holds his eight, and on a hero of no class it holds nothing at all: the
    // shape written there is an inheritance, and it is read for one thing only
    // — a Hunter's facing.
    const written = parsePosition('d4:king@lower/move-1/star:3/hero:warrior h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, written))).toEqual(HOLDS.warrior);

    const classless = parsePosition('d4:king@lower/move-1/star:3/hero h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, classless))).toEqual([]);
  });

  it('aims the bow at the enemy, whichever camp the Hunter plays', () => {
    const upper = parsePosition('a1:king@lower/move-1/hero d4:queen@upper/move-1/hero:hunter');
    // The upper camp holds ranks 7-8, so it looks south — and the board's edge
    // cuts his ray at three squares instead of four.
    expect(names(controlOfSide(UPPER, upper))).toEqual(['d1', 'd2', 'd3']);
  });

  it('takes only the facing from what is written, never the range', () => {
    // `ray:1:e` on a Hunter: the range of 1 is thrown away, the `e` is kept.
    const east = parsePosition('d4:king@lower/move-1/ray:1:e/hero:hunter h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, east))).toEqual(['e4', 'f4', 'g4', 'h4']);
  });
});

describe('a hero strikes where he holds', () => {
  it('the Warrior kills a neighbour, and nothing one square further', () => {
    const board = heroOfClass('warrior', 'd5:orc@upper d6:pike@upper');
    expect(types(play(ready(board), attack(LOWER, 'd4', 'd5')).events)).toEqual(['killed', 'activationsSpent']);
    expect(refusal(play(ready(board), attack(LOWER, 'd4', 'd6')).events)).toBe('outOfReach');
  });

  it('the Mage kills two squares off, on a diagonal as well as straight', () => {
    const board = heroOfClass('mage', 'f6:orc@upper f4:pike@upper g7:guard@upper');
    expect(types(play(ready(board), attack(LOWER, 'd4', 'f6')).events)).toEqual(['killed', 'activationsSpent']);
    expect(types(play(ready(board), attack(LOWER, 'd4', 'f4')).events)).toEqual(['killed', 'activationsSpent']);
    // `g7` is three squares off, and off his rays besides.
    expect(refusal(play(ready(board), attack(LOWER, 'd4', 'g7')).events)).toBe('outOfReach');
  });

  it('the Mage reaches nothing that is off his eight rays, however near', () => {
    // `e6` is a knight's leap away: two north, one east. It is nearer than `f6`
    // and he cannot touch it — a star is a bundle of rays, not a block.
    expect(refusal(play(ready(heroOfClass('mage', 'e6:orc@upper')), attack(LOWER, 'd4', 'e6')).events)).toBe('outOfReach');
  });

  it('the Hunter kills four squares off, and not five', () => {
    expect(types(play(ready(heroOfClass('hunter', 'd8:orc@upper')), attack(LOWER, 'd4', 'd8')).events)).toEqual([
      'killed',
      'activationsSpent',
    ]);
    // From d3 the same orc on d8 is five squares away.
    const far = 'd3:king@lower/move-1/hero:hunter h8:queen@upper/move-1/hero d8:orc@upper';
    expect(refusal(play(ready(far), attack(LOWER, 'd3', 'd8')).events)).toBe('outOfReach');
  });

  it('the Hunter turns his bow: one activation, and he strikes the new direction', () => {
    const board = heroOfClass('hunter', 'g4:orc@upper');
    // Aimed north, the orc due east is out of reach.
    expect(refusal(play(ready(board), attack(LOWER, 'd4', 'g4')).events)).toBe('outOfReach');

    const turned = play(ready(board), face(LOWER, 'd4', 'e'));
    expect(types(turned.events)).toEqual(['faced', 'activationsSpent']);
    expect(turned.match.sides.lower.activations).toBe(2);
    expect(types(play(turned.match, attack(LOWER, 'd4', 'g4')).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('the five others read no direction: there is nothing to turn', () => {
    for (const heroClass of HERO_CLASSES.filter((one) => one !== 'hunter')) {
      const answer = refusal(play(ready(heroOfClass(heroClass)), face(LOWER, 'd4', 'e')).events);
      expect(answer, heroClass).toBe('nothingToTurn');
    }
  });

  it('the Thief poisons a neighbour: nothing dies now, and a line is held on it', () => {
    const { match, events } = play(ready(heroOfClass('thief', 'd5:orc@upper')), attack(LOWER, 'd4', 'd5'));

    expect(events).toEqual([
      { type: 'held', side: LOWER, change: { does: 'dies' }, until: 2 },
      { type: 'activationsSpent', side: LOWER, count: 1, left: 2 },
    ]);
    // Still standing: the poison answers a turn late.
    expect(renderPosition(match.board)).toContain('d5:orc@upper');
  });
});

/**
 * **The Warrior sweeps two pieces, and the player names one** (3.17).
 *
 * The second is drawn by the engine among the enemies in his reach, from the
 * match's seed — so a match replayed draws the same. The rule comes from the
 * screen and not from the balance: a second click would mean a square lit with
 * the blow not yet gone, which is a mode (`Docs/interface.md`).
 */
describe('the Warrior sweeps two pieces, and the engine draws the second', () => {
  const SWEPT = heroOfClass('warrior', 'd5:orc@upper e5:pike@upper c5:guard@upper');

  it('kills two for one activation, naming one — and counts one draw', () => {
    const { match, events } = play(ready(SWEPT), attack(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['killed', 'killed', 'activationsSpent']);
    // The one clicked dies for certain; the other is whichever was drawn.
    expect(renderPosition(match.board)).not.toContain('orc');
    expect(match.sides.lower.activations).toBe(2);
    // One draw made, and the seed carries it: a replay draws the same.
    expect(match.draws.made).toBe(1);
  });

  /**
   * **Two seeds, two different pieces** — which is what says the blow really
   * draws. The test that came before this one compared two fresh matches on
   * the same seed: it proved a pure function is pure, and stayed green when
   * `pick` was replaced by « always the first of the list » (review 3.17,
   * major 6).
   */
  it('names a different piece for a different seed, and the same one twice for the same', () => {
    const three = 'd4:king@lower/move-1/hero:warrior c5:alpha@upper d5:target@upper e5:omega@upper h8:queen@upper/move-1/hero';
    const swept = (seed: number) => {
      const made = newMatch(parsePosition(three), RULES, DECKS, LOWER, [], drawsFrom(seed));
      const started = play(made.match, consecrate(LOWER, 'red')).match;
      const board = renderPosition(play(started, attack(LOWER, 'd4', 'd5')).match.board);
      return board.includes('alpha') ? 'omega' : 'alpha';
    };

    // Measured, seed by seed: these two draw opposite sides of the hero.
    expect(swept(0)).toBe('alpha');
    expect(swept(2)).toBe('omega');
    // And the same seed draws the same, which is what a replay rests on.
    expect(swept(0)).toBe(swept(0));
  });

  it('kills one when there is nobody else in reach, and draws nothing at all', () => {
    const alone = heroOfClass('warrior', 'd5:orc@upper');
    const { match, events } = play(ready(alone), attack(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['killed', 'activationsSpent']);
    // An empty list draws nothing, and the count does not move.
    expect(match.draws.made).toBe(0);
  });

  it('never draws outside his reach, nor one of his own', () => {
    // `d6` is two squares away, `c5` is a friend: neither may be swept.
    const far = heroOfClass('warrior', 'd5:orc@upper d6:pike@upper c5:guard@lower/cross:1');
    const { match, events } = play(ready(far), attack(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['killed', 'activationsSpent']);
    expect(renderPosition(match.board)).toContain('d6:pike@upper');
    expect(renderPosition(match.board)).toContain('c5:guard@lower');
  });

  it('is a blow, so armour takes it — one token off each', () => {
    const armoured = heroOfClass('warrior', 'd5:orc@upper/armor-1 e5:pike@upper/armor-2');
    const { match, events } = play(ready(armoured), attack(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['armorLost', 'armorLost', 'activationsSpent']);
    expect(renderPosition(match.board)).toContain('d5:orc@upper');
    expect(renderPosition(match.board)).toContain('e5:pike@upper/armor-1');
  });

  /**
   * **The draw never offers a piece the blow would have to refuse.**
   *
   * The engine names these squares, not the player, so drawing a sheltered one
   * would throw away a click that was legal — and with a single other enemy in
   * reach the list has one element, so it happened **every time**: a fortress
   * beside a Warrior took his attack away altogether.
   *
   * ⚠️ Nothing held this until the second review pass either (review 3.17,
   * blocking 21).
   */
  it('never draws a piece standing in a fortress, even when it is the only one left', () => {
    // `c5` shelters a shield, and `d5` holds the orc the player clicks. The
    // shield is the only other enemy in reach, so without the filter the draw
    // lands on it every time and the whole blow is refused.
    const sheltered = heroOfClass('warrior', 'c5:name-fortress+blocks-sight+protects c5:shield@upper d5:orc@upper');
    const { match, events } = play(ready(sheltered), attack(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['killed', 'activationsSpent']);
    expect(renderPosition(match.board)).not.toContain('orc');
    // The sheltered piece is untouched — it was never in the draw.
    expect(renderPosition(match.board)).toContain('c5:shield@upper');
    // And nothing was drawn at all: the list was empty once it was filtered.
    expect(match.draws.made).toBe(0);
  });

  it('⚠️ can draw the enemy HERO, and the match ends on it', () => {
    // Settled 2026-10-17: the draw does not look at who it touches. A Warrior
    // beside the enemy hero AND a minion kills the hero one time in two, even
    // when the player clicked the minion. That is what the Warrior is for —
    // he holds the fewest squares of the six and must walk the board to exist.
    const duel = 'd4:king@lower/move-1/hero:warrior d3:orc@upper d5:queen@upper/move-1/hero';
    const { match, events } = play(ready(duel), attack(LOWER, 'd4', 'd3'));

    expect(types(events)).toEqual(['killed', 'killed', 'activationsSpent', 'matchOver']);
    expect(match.over).toEqual({ winner: LOWER, because: 'heroDied' });
  });

  it('draws nothing for a hero of no class — his blow is out of reach before it can touch anything', () => {
    // He has no power, so nothing is drawn and nothing is struck: the blow is
    // out of reach before it can touch a second piece.
    const none = 'd4:king@lower/move-1/hero d5:orc@upper e5:pike@upper h8:queen@upper/move-1/hero';
    const { match, events } = play(ready(none), attack(LOWER, 'd4', 'd5'));

    expect(refusal(events)).toBe('outOfReach');
    expect(match.draws.made).toBe(0);
  });

  it('touches one piece for everybody else — a minion, and the other five classes', () => {
    const minion = 'd4:king@lower/move-1/hero:warrior c1:pike@lower/cross:1 h8:queen@upper/move-1/hero c2:orc@upper d2:guard@upper';
    expect(types(play(ready(minion), attack(LOWER, 'c1', 'c2')).events)).toEqual(['killed', 'activationsSpent']);

    const mage = heroOfClass('mage', 'd5:orc@upper e5:pike@upper');
    expect(types(play(ready(mage), attack(LOWER, 'd4', 'd5')).events)).toEqual(['killed', 'activationsSpent']);
  });
});

describe('the Priest puts a piece to sleep, and the Druid roots it', () => {
  const asleep = () => play(ready(heroOfClass('priest', 'd5:orc@upper/star:1/move-1')), attack(LOWER, 'd4', 'd5'));
  const rooted = () => play(ready(heroOfClass('druid', 'd6:orc@upper/star:1/move-1')), attack(LOWER, 'd4', 'd6'));

  it('the Priest holds two changes on it, and kills nobody', () => {
    const { match, events } = asleep();

    expect(events).toEqual([
      { type: 'held', side: 'lower', change: { does: 'cannotAct' }, until: 2 },
      { type: 'held', side: 'lower', change: { does: 'controlsNothing' }, until: 2 },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);
    // The piece is still standing: the blow took nothing off the board.
    expect(renderPosition(match.board)).toContain('d5:orc@upper');
  });

  it('a sleeping piece neither walks nor strikes, and holds nothing', () => {
    const theirs = handOver(asleep().match);

    expect(refusal(play(theirs, move(UPPER, 'd5', 'd6')).events)).toBe('unitCannotAct');
    expect(refusal(play(theirs, attack(UPPER, 'd5', 'd4')).events)).toBe('unitCannotAct');
    const orc = boardInForce(theirs).unitAt(sq('d5'));
    expect(names(controlOf(orc!, boardInForce(theirs)))).toEqual([]);
  });

  it('the Druid holds one change, and the rooted piece keeps everything but its step', () => {
    const { match, events } = rooted();
    expect(events).toEqual([
      { type: 'held', side: 'lower', change: { does: 'cannotWalk' }, until: 2 },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);

    const theirs = handOver(match);
    expect(refusal(play(theirs, move(UPPER, 'd6', 'd7')).events)).toBe('unitCannotWalk');
    // It still strikes — `d5` is in its star — and it still holds its squares.
    const orc = boardInForce(theirs).unitAt(sq('d6'));
    expect(names(controlOf(orc!, boardInForce(theirs)))).toEqual(['c5', 'c6', 'c7', 'd5', 'd7', 'e5', 'e6', 'e7']);
  });

  it('the difference between the two, on the same piece: one closes squares, the other does not', () => {
    const squaresAfterSleep = names(controlOf(boardInForce(handOver(asleep().match)).unitAt(sq('d5'))!, boardInForce(handOver(asleep().match))));
    const squaresAfterRoot = names(controlOf(boardInForce(handOver(rooted().match)).unitAt(sq('d6'))!, boardInForce(handOver(rooted().match))));

    expect(squaresAfterSleep).toEqual([]);
    expect(squaresAfterRoot).toHaveLength(8);
  });

  it('both let go after two hand-overs: his turn, and the one facing it', () => {
    // Held on hand-over 1, `until` is 2 — so it dies at the end of hand-over 2,
    // and the piece walks again on hand-over 3.
    const theirs = handOver(rooted().match);
    expect(refusal(play(theirs, move(UPPER, 'd6', 'd7')).events)).toBe('unitCannotWalk');

    const mineAgain = handOver(theirs);
    expect(mineAgain.modifiers).toEqual([]);
    const theirsAgain = handOver(mineAgain);
    expect(types(play(theirsAgain, move(UPPER, 'd6', 'd7')).events)).toEqual(['moved', 'activationsSpent']);
  });

  it('neither can finish off the other hero: they win by the mate, never by a blow', () => {
    for (const heroClass of ['priest', 'druid'] as const) {
      const duel = `d4:king@lower/move-1/hero:${heroClass} d5:queen@upper/move-1/hero`;
      const { match, events } = play(ready(duel), attack(LOWER, 'd4', 'd5'));

      expect(types(events), heroClass).not.toContain('killed');
      expect(types(events), heroClass).not.toContain('matchOver');
      expect(match.over, heroClass).toBeUndefined();
    }
  });
});

/**
 * **The two blocking defects of the review of 3.13**, each with the position
 * that found it. Both had the same root: this story gives a hero his squares
 * from his **class**, and the two mechanisms that take them away were still
 * reading what is written on the unit.
 */
describe('what takes a hero his squares away reads his class too', () => {
  it('a Priest puts the ENEMY HERO to sleep: the hero holds nothing, and the Priest is not in check any more', () => {
    // Measured before the repair: the sleeping hero kept his fifteen squares,
    // the Priest stayed in check, and he died at the end of his OWN turn. His
    // power killed its bearer.
    const duel = 'd4:king@lower/move-1/hero:priest d5:queen@upper/move-1/hero:mage';
    const { match } = play(ready(duel), attack(LOWER, 'd4', 'd5'));

    expect(names(controlOfSide(UPPER, boardInForce(match)))).toEqual([]);
    expect(isInCheck(boardInForce(match).heroOf(LOWER) as Unit, boardInForce(match))).toBe(false);
    // And the other hero, asleep and cornered, is mate at the end of this turn.
    const ended = play(match, endTurn(LOWER));
    expect(types(ended.events)).toContain('checkmate');
    expect(ended.match.over).toEqual({ winner: LOWER, because: 'checkmate' });
  });

  it('a Dispel played on a hero takes his squares too — the same hole, through a card', () => {
    const position = 'a1:king@lower/move-1/hero d5:queen@upper/move-1/hero:mage';
    const hushed = { change: { does: 'controlsNothing' as const }, on: { unit: 'queen' }, until: 9 };
    const match = { ...ready(position), modifiers: [hushed] };

    expect(names(controlOfSide(UPPER, parsePosition(position)))).toHaveLength(16);
    expect(names(controlOfSide(UPPER, boardInForce(match)))).toEqual([]);
  });

  it('a hero reads the ground under him like anybody else — and story 4.9 changed what it reads', () => {
    // This said « a Warrior on a hill reaches two », sixteen squares, and it
    // was pinned (review 3.13, minor 14) precisely so that changing it would
    // be a decision rather than an accident. **Story 4.9 is that decision.**
    //
    // A Warrior is `melee`: high ground gives him nothing, and it takes his
    // neighbours away. He holds nothing at all, and must step down to fight.
    const hill = parsePosition('d4:range-up-1 d4:king@lower/move-1/hero:warrior h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, hill))).toEqual([]);

    // **The control case**: the same Warrior, same card, bare ground — his
    // eight. Without it the line above would pass on a hero who holds nothing
    // anywhere.
    const bare = parsePosition('d4:king@lower/move-1/hero:warrior h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, bare))).toHaveLength(8);

    const pit = parsePosition('d4:range-down-1 d4:king@lower/move-1/hero:warrior h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, pit))).toEqual([]); // and on bad ground he holds nothing either
  });

  it('a rooted hero in check is mate, exactly like a frozen one', () => {
    // The same position twice, one escape square, and the hero held where he
    // stands. `cannotAct` said `checkmate`; `cannotWalk` said nothing at all,
    // so the Druid — who « wins by the mate » — never mated anybody.
    // The upper Mage on c3 holds a1 two squares away: the lower hero is in
    // check, and `a2` and `b1` are still open to him — so without the hold
    // this is no mate at all, which is what makes the pair say something.
    const cornered = 'a1:king@lower/move-1/hero c3:queen@upper/move-1/hero:mage';
    for (const does of ['cannotAct', 'cannotWalk'] as const) {
      const held = { change: { does }, on: { unit: 'king' }, until: 9 };
      const match = { ...ready(cornered, UPPER), modifiers: [held] };
      const ended = play(match, endTurn(UPPER));

      expect(types(ended.events), does).toContain('checkmate');
      expect(ended.match.over, does).toEqual({ winner: UPPER, because: 'checkmate' });
    }

    // And with nothing held on him, the same position is not mate: he walks out.
    const free = play(ready(cornered, UPPER), endTurn(UPPER));
    expect(types(free.events)).not.toContain('checkmate');
    expect(free.match.over).toBeUndefined();
  });
});

/**
 * **The three traits of story 3.17** — the ones that touch the step. Each is
 * measured against the same hero without the class, so what the trait gives is
 * the difference and nothing else.
 */
describe('the Mage teleports two squares, over everything', () => {
  it('walks out of a ring of his own eight bodies, where every other hero is stuck', () => {
    const ring = ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'].map((square, at) => `${square}:body-${at}@lower`);
    const caged = (heroClass: string) =>
      parsePosition(`d4:king@lower/move-1/hero:${heroClass} ${ring.join(' ')} h8:queen@upper/move-1/hero`);

    expect(names(escapesOf(caged('warrior').heroOf(LOWER) as Unit, caged('warrior')))).toEqual([]);
    // Sixteen: the whole second ring. Nothing is on the way for him.
    expect(names(escapesOf(caged('mage').heroOf(LOWER) as Unit, caged('mage')))).toHaveLength(16);
  });

  it('may not land on a square the enemy holds, nor on an occupied one — the rule of everybody', () => {
    // The orc on f4 holds its eight neighbours, `e4` among them.
    const guarded = 'd4:king@lower/move-1/hero:mage f4:orc@upper/star:1 h8:queen@upper/move-1/hero';
    expect(refusal(play(ready(guarded), move(LOWER, 'd4', 'e4')).events)).toBe('squareIsControlled');
    // And `f4` is the orc's own square: an occupied square is out of reach for
    // everybody, the Mage included — he jumps over pieces, never onto them.
    expect(refusal(play(ready(guarded), move(LOWER, 'd4', 'f4')).events)).toBe('outOfReach');
    // And three squares is out of his reach, class or no class.
    expect(refusal(play(ready(guarded), move(LOWER, 'd4', 'a4')).events)).toBe('outOfReach');
  });

  /**
   * **And the mate reads it too** (review 3.17, major 5). `canLeave` decides a
   * mate, and the line that lets the Mage off dear ground was covered by no
   * test at all: taking it out left all 1760 green while turning this very
   * position into a checkmate.
   */
  it('is not mate on dear ground, where any other hero would be', () => {
    const one = { ...RULES, activationsPerTurn: 1 };
    // The upper hero stands on a square that takes three activations to leave,
    // and an archer from h1 holds his square: he is in check, and he has a
    // turn to get out. Leaving costs three, a turn buys one.
    const bogged = (heroClass: string) =>
      `h5:hero@upper/move-1/hero:${heroClass} h5:cost-3 h1:archer@lower/ray:7:n e1:king@lower/move-1/hero`;

    const stuck = play(ready(bogged('warrior'), LOWER, one), endTurn(LOWER));
    expect(types(stuck.events)).toContain('checkmate');
    expect(stuck.match.over).toEqual({ winner: LOWER, because: 'checkmate' });

    // The Mage does not leave his square, he dematerialises: no mate.
    const free = play(ready(bogged('mage'), LOWER, one), endTurn(LOWER));
    expect(types(free.events)).not.toContain('checkmate');
    expect(free.match.over).toBeUndefined();
  });

  it('is the one hero no ground holds back', () => {
    // A square dear to leave keeps a hero there several turns (PRD 3.1): one
    // activation a turn against a cost of three means two turns paying and a
    // third leaving. The Mage leaves on the first.
    const one = { ...RULES, activationsPerTurn: 1 };
    const bog = (heroClass: string) => `d4:cost-3 d4:king@lower/move-1/hero:${heroClass} h8:queen@upper/move-1/hero`;

    expect(types(play(ready(bog('warrior'), LOWER, one), move(LOWER, 'd4', 'd5')).events)).toEqual([
      'paidTowards',
      'activationsSpent',
    ]);
    expect(types(play(ready(bog('mage'), LOWER, one), move(LOWER, 'd4', 'd5')).events)).toEqual([
      'moved',
      'activationsSpent',
    ]);
  });
});

describe('the Mage, cornered and against the terrain', () => {
  it('has eight ways out in a corner — the number that made two the answer and not three', () => {
    // The story's own argument: at three he would have 15 ways out of a corner
    // and 48 in the middle, so nobody could mate him. At two, a corner brings
    // him back to what an ordinary hero has in open field.
    const corner = 'a1:king@lower/move-1/hero:mage h8:queen@upper/move-1/hero';
    const board = parsePosition(corner);
    expect(names(escapesOf(board.heroOf(LOWER) as Unit, board))).toHaveLength(8);
  });

  it('is still matable: close those eight and he is mate', () => {
    // Two archers and a melee shut the corner, and nothing stands next to him
    // — so he cannot break the net by killing.
    const shut =
      'a1:king@lower/move-1/hero:mage h1:archer@upper/ray:7:w a8:archer-2@upper/ray:7:s c3:melee@upper/star:2 h8:queen@upper/move-1/hero';
    const board = parsePosition(shut);
    const hero = board.heroOf(LOWER) as Unit;

    expect(isInCheck(hero, board)).toBe(true);
    expect(names(escapesOf(hero, board))).toEqual([]);
  });

  it('jumps over a wood, over walled ground and over a ravine — and may not stop on the walled one', () => {
    // Nothing is on the way: only the square he lands on counts.
    const across =
      'd4:king@lower/move-1/hero:mage d5:blocks-sight d3:blocks-all c4:blocks-all+blocks-sight h8:queen@upper/move-1/hero';
    // `d6` is beyond a wood, `d2` beyond walled ground, `b4` beyond another.
    for (const landing of ['d6', 'd2', 'b4']) {
      expect(types(play(ready(across), move(LOWER, 'd4', landing)).events), landing).toEqual([
        'moved',
        'activationsSpent',
      ]);
    }
    // But walled ground bars everybody, so he cannot come to rest on it.
    expect(refusal(play(ready(across), move(LOWER, 'd4', 'd3')).events)).toBe('outOfReach');
  });
});

describe('the Hunter walks a second time, free, and only away', () => {
  // Both enemies to the north, so a step south goes away from each of them.
  const field = (heroClass: string) => `d5:king@lower/move-1/hero:${heroClass} d8:orc@upper h8:queen@upper/move-1/hero`;
  const one = { ...RULES, activationsPerTurn: 1 };

  it('takes a second step that costs nothing — and no other hero may', () => {
    const first = play(ready(field('hunter'), LOWER, one), move(LOWER, 'd5', 'd4'));
    expect(types(first.events)).toEqual(['moved', 'activationsSpent']);
    expect(first.match.sides.lower.activations).toBe(0);

    // No activation left, and he walks anyway: **no `activationsSpent` at all**,
    // because nothing was spent. Saying « 0 » would read as one gone.
    const second = play(first.match, move(LOWER, 'd4', 'd3'));
    expect(types(second.events)).toEqual(['moved']);
    expect(second.match.sides.lower.activations).toBe(0);

    const warrior = play(ready(field('warrior'), LOWER, one), move(LOWER, 'd5', 'd4'));
    expect(refusal(play(warrior.match, move(LOWER, 'd4', 'd3')).events)).toBe('alreadyMoved');
  });

  /**
   * **A dear square holds his second step like anybody's** — the decision of
   * the 2026-10-17: *« c'est un pas ordinaire, terrain compris. Dans un marais
   * il ne s'éloigne donc pas du tout »*.
   *
   * ⚠️ Nothing held this until the second review pass: taking the condition
   * out left all 1768 green, because no test ever put a Hunter on a square
   * that is hard to leave. Without it he had the Druid's trait in a stronger
   * form — every terrain, not just woods.
   */
  it('is held by dear ground like everybody: his free step is free only off an ordinary square', () => {
    const one = { ...RULES, activationsPerTurn: 1 };
    // `d4` takes three activations to leave, and a turn buys one.
    const bog = `d5:king@lower/move-1/hero:hunter d4:cost-3 d8:orc@upper h8:queen@upper/move-1/hero`;

    const first = play(ready(bog, LOWER, one), move(LOWER, 'd5', 'd4'));
    expect(types(first.events)).toEqual(['moved', 'activationsSpent']);
    expect(first.match.sides.lower.activations).toBe(0);

    // The retreat goes away from every enemy, and it is still refused: the
    // ground asks for more than one activation, and he has none.
    expect(refusal(play(first.match, move(LOWER, 'd4', 'd3')).events)).toBe('notEnoughActivations');

    // And off an ordinary square, the very same retreat costs nothing.
    const plain = play(ready(field('hunter'), LOWER, one), move(LOWER, 'd5', 'd4'));
    expect(types(play(plain.match, move(LOWER, 'd4', 'd3')).events)).toEqual(['moved']);
  });

  it('refuses a second step that does not take him away from every enemy', () => {
    const first = play(ready(field('hunter'), LOWER, one), move(LOWER, 'd5', 'd4'));
    // Back north: nearer the orc. Refused, exactly like any second step.
    expect(refusal(play(first.match, move(LOWER, 'd4', 'd5')).events)).toBe('alreadyMoved');
    // Sideways: no nearer, but no further either — « strictly further from
    // EVERY enemy » is the condition, and `c4` fails it against the orc.
    expect(refusal(play(first.match, move(LOWER, 'd4', 'c4')).events)).toBe('alreadyMoved');
  });

  it('gets his second step back every turn — the list is emptied when the turn begins', () => {
    const one = { ...RULES, activationsPerTurn: 1 };
    const twice = (match: Match, from: string, middle: string, to: string) =>
      play(play(match, move(LOWER, from, middle)).match, move(LOWER, middle, to));

    const first = twice(ready(field('hunter'), LOWER, one), 'd5', 'd4', 'd3');
    expect(types(first.events)).toEqual(['moved']);

    // Round the table and back to him: the free step is his again.
    const again = twice(handOver(handOver(first.match)), 'd3', 'd2', 'd1');
    expect(types(again.events)).toEqual(['moved']);
  });

  it('breaks away alone: his free step carries no Escort', () => {
    // Settled 2026-10-17. Before the rule, two Escorts moved in one turn for a
    // single activation — the first with his paid step, the second with his
    // free one.
    const one = { ...RULES, activationsPerTurn: 1 };
    const escorted = `d5:king@lower/move-1/hero:hunter c5:esc-1@lower/follows e5:esc-2@lower/follows d8:orc@upper h8:queen@upper/move-1/hero`;
    const bring = (from: string, to: string, who: string, there: string): Action =>
      ({ type: 'move', by: LOWER, from: sq(from), to: sq(to), bring: [{ from: sq(who), to: sq(there) }] }) as Action;

    // The paid step brings one along, freely, as it always has.
    const first = play(ready(escorted, LOWER, one), bring('d5', 'd4', 'c5', 'c4'));
    expect(types(first.events)).toEqual(['moved', 'followed', 'activationsSpent']);

    // The free step brings nobody.
    expect(refusal(play(first.match, bring('d4', 'd3', 'e5', 'e4')).events)).toBe('cannotFollow');
    // And on its own it still goes through.
    expect(types(play(first.match, move(LOWER, 'd4', 'd3')).events)).toEqual(['moved']);
  });

  it('never walks a third time', () => {
    const twice = play(
      play(ready(field('hunter'), LOWER, one), move(LOWER, 'd5', 'd4')).match,
      move(LOWER, 'd4', 'd3'),
    );
    expect(refusal(play(twice.match, move(LOWER, 'd3', 'd2')).events)).toBe('alreadyMoved');
  });
});

describe('the Warrior charges, and his charge brings his blow', () => {
  // The orc on d6 holds d5: no hero may end his step there — except him.
  const held = (heroClass: string) =>
    `d4:king@lower/move-1/hero:${heroClass} d6:orc@upper/star:1 h1:queen@upper/move-1/hero`;
  const one = { ...RULES, activationsPerTurn: 1 };

  it('charges and strikes for one activation — where before he charged and died', () => {
    const charged = play(ready(held('warrior'), LOWER, one), move(LOWER, 'd4', 'd5'));
    expect(types(charged.events)).toEqual(['moved', 'activationsSpent']);
    expect(charged.match.sides.lower.activations).toBe(0);

    // Nothing left, and he strikes anyway: the charge paid for it.
    const struck = play(charged.match, attack(LOWER, 'd5', 'd6'));
    expect(types(struck.events)).toEqual(['killed']);
    expect(struck.match.sides.lower.activations).toBe(0);

    // And having killed what held d5, he is not in check: he survives his turn.
    expect(play(struck.match, endTurn(LOWER)).match.over).toBeUndefined();
  });

  it('gives him one free blow and no more', () => {
    const charged = play(ready(`${held('warrior')} e5:pike@upper`, LOWER, one), move(LOWER, 'd4', 'd5'));
    const struck = play(charged.match, attack(LOWER, 'd5', 'd6'));
    // The second blow of the turn is an ordinary one, and there is nothing left.
    expect(refusal(play(struck.match, attack(LOWER, 'd5', 'e5')).events)).toBe('notEnoughActivations');
  });

  /**
   * **The gift does not cross a turn**, and this one is written on the state
   * rather than played, for a reason worth knowing: a Warrior who charges and
   * does **not** strike is in check at the end of his own turn and dies. So
   * the only way the list could ever outlive a turn is if something else saved
   * him — a card, or an ally clearing the threat — and none of those exist
   * yet. The line in `turn.ts` is real all the same, and this holds it.
   */
  it('loses the free blow when the turn begins again, and the free step with it', () => {
    const match = ready(held('warrior'));
    const carrying = {
      ...match,
      sides: { ...match.sides, lower: { ...match.sides.lower, mayStrikeFree: ['king'], walkedAgain: ['king'] } },
    };

    const next = handOver(handOver(carrying));
    expect(next.sides.lower.mayStrikeFree).toEqual([]);
    expect(next.sides.lower.walkedAgain).toEqual([]);
  });

  it('charges without striking, which is allowed — and it kills him', () => {
    // The charge stays a risk: he enters a square the enemy holds, and if he
    // does not clear it he is in check at the end of his own turn and dies.
    const one = { ...RULES, activationsPerTurn: 1 };
    const charged = play(ready(held('warrior'), LOWER, one), move(LOWER, 'd4', 'd5'));
    const ended = play(charged.match, endTurn(LOWER));

    expect(ended.match.over).toEqual({ winner: UPPER, because: 'heroDied' });
  });

  it('gives nothing to a step that was not a charge', () => {
    // `c4` is free and held by nobody: walking there is an ordinary step.
    const walked = play(ready(held('warrior'), LOWER, one), move(LOWER, 'd4', 'c4'));
    expect(refusal(play(walked.match, attack(LOWER, 'c4', 'd5')).events)).toBe('notEnoughActivations');
  });

  it('and no other hero may charge at all', () => {
    expect(refusal(play(ready(held('mage'), LOWER, one), move(LOWER, 'd4', 'd5')).events)).toBe('squareIsControlled');
  });
});

describe('what the power must not have changed', () => {
  it('a minion still never strikes a hero', () => {
    const board = 'd4:king@lower/move-1/hero:warrior d5:pike@lower/cross:1 d6:queen@upper/move-1/hero';
    expect(refusal(play(ready(board), attack(LOWER, 'd5', 'd6')).events)).toBe('heroIsNotATarget');
  });

  it('a hero still kills the other hero, and the match ends on heroDied', () => {
    const duel = 'd4:king@lower/move-1/hero:warrior d5:queen@upper/move-1/hero';
    const { match, events } = play(ready(duel), attack(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['killed', 'activationsSpent', 'matchOver']);
    expect(match.over).toEqual({ winner: LOWER, because: 'heroDied' });
  });

  it('nothing strikes what stands in a fortress — not even the hero beside it', () => {
    const sheltered = heroOfClass('warrior', 'd5:orc@upper d5:blocks-sight+protects');
    expect(refusal(play(ready(sheltered), attack(LOWER, 'd4', 'd5')).events)).toBe('targetIsProtected');
  });

  it('from inside a fortress a Hunter still shoots, and a Warrior strikes nothing (3.9)', () => {
    // Story 3.9: whoever stands in a fortress strikes nothing that touches him.
    // A Warrior reaches his neighbours and nothing else, so he strikes nothing
    // at all; a Hunter's ray starts beyond them and is untouched.
    const shelter = 'd4:king@lower/move-1/hero:hunter d4:blocks-sight+protects h8:queen@upper/move-1/hero';
    // `d5` is the first square of his ray AND a neighbour, so the fortress
    // takes it from him.
    expect(refusal(play(ready(`${shelter} d5:orc@upper`), attack(LOWER, 'd4', 'd5')).events)).toBe('outOfReach');
    // `d7` is further down the same ray, and he strikes it from inside.
    //
    // ⚠️ **And `held` since story 4.9**: shooting from the shelter costs him
    // the shelter — « Frapper à distance (archer) […] demande à s'exposer lors
    // de son tour et du tour de l'adversaire » (the user, 2026-12-10).
    const shot = play(ready(`${shelter} d7:pike@upper`), attack(LOWER, 'd4', 'd7'));
    expect(types(shot.events)).toEqual(['killed', 'held', 'activationsSpent']);
    expect(shot.match.modifiers).toEqual([{ change: { does: 'exposed' }, on: { unit: 'king' }, until: 2 }]);

    const fighter = 'd4:king@lower/move-1/hero:warrior d4:blocks-sight+protects d5:orc@upper h8:queen@upper/move-1/hero';
    expect(refusal(play(ready(fighter), attack(LOWER, 'd4', 'd5')).events)).toBe('outOfReach');
  });

  it('check and the escape squares read off what a hero holds — a classless hero threatens nobody', () => {
    // The upper Mage on d6 holds d4, two squares straight down, so the lower
    // hero standing there is in check. Of d4's eight neighbours the Mage holds
    // three — `c5`, `d5` and `e5`, each one square from him — so those three go
    // and five escapes are left.
    const threatened = parsePosition('d4:king@lower/move-1/hero:warrior d6:queen@upper/move-1/hero:mage');
    const hero = threatened.heroOf(LOWER) as Unit;

    expect(isInCheck(hero, threatened)).toBe(true);
    expect(names(escapesOf(hero, threatened))).toEqual(['c3', 'c4', 'd3', 'e3', 'e4']);
    expect(isCornered(hero, threatened)).toBe(false);

    // The same position with the upper hero given no class: he holds nothing,
    // so nobody is in check and all eight neighbours are open again.
    const harmless = parsePosition('d4:king@lower/move-1/hero:warrior d6:queen@upper/move-1/hero');
    const safe = harmless.heroOf(LOWER) as Unit;

    expect(isInCheck(safe, harmless)).toBe(false);
    expect(names(escapesOf(safe, harmless))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
  });
});
