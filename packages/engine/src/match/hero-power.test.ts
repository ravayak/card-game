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
const attack = (by: string, from: string, target: string, also?: string[]): Action =>
  ({ type: 'attack', by, from: sq(from), target: sq(target), ...(also === undefined ? {} : { also: also.map(sq) }) }) as Action;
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
const ready = (position: string, opens = LOWER): Match => {
  const made = newMatch(parsePosition(position), RULES, DECKS, opens as 'lower' | 'upper', []);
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
    // Nothing at all: his blow is a poison, and a death at a date waits for 3.17.
    thief: [],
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

  it('the Thief strikes nothing at all — his poison waits for story 3.17', () => {
    expect(refusal(play(ready(heroOfClass('thief', 'd5:orc@upper')), attack(LOWER, 'd4', 'd5')).events)).toBe('outOfReach');
  });
});

describe('the Warrior sweeps two pieces with one blow', () => {
  const SWEPT = heroOfClass('warrior', 'd5:orc@upper e5:pike@upper c5:guard@upper');

  it('kills both, for one activation', () => {
    const { match, events } = play(ready(SWEPT), attack(LOWER, 'd4', 'd5', ['e5']));

    expect(events).toEqual([
      { type: 'killed', side: 'upper', id: 'orc', square: sq('d5'), by: 'king' },
      { type: 'killed', side: 'upper', id: 'pike', square: sq('e5'), by: 'king' },
      { type: 'activationsSpent', side: 'lower', count: 1, left: 2 },
    ]);
    expect(renderPosition(match.board)).not.toContain('orc');
    expect(renderPosition(match.board)).not.toContain('pike');
    expect(match.sides.lower.activations).toBe(2);
  });

  it('is a blow, so armour takes it — one token off each', () => {
    const armoured = heroOfClass('warrior', 'd5:orc@upper/armor-1 e5:pike@upper/armor-2');
    const { match, events } = play(ready(armoured), attack(LOWER, 'd4', 'd5', ['e5']));

    expect(types(events)).toEqual(['armorLost', 'armorLost', 'activationsSpent']);
    expect(renderPosition(match.board)).toContain('d5:orc@upper');
    expect(renderPosition(match.board)).toContain('e5:pike@upper/armor-1');
  });

  it('refuses three: nobody touches more than his class says', () => {
    expect(refusal(play(ready(SWEPT), attack(LOWER, 'd4', 'd5', ['e5', 'c5'])).events)).toBe('tooManyTargets');
  });

  it('refuses a second square to anybody else — a minion, and the other five classes', () => {
    const minion = 'd4:king@lower/move-1/hero:warrior c1:pike@lower/cross:1 h8:queen@upper/move-1/hero c2:orc@upper d5:guard@upper';
    expect(refusal(play(ready(minion), attack(LOWER, 'c1', 'c2', ['d5'])).events)).toBe('tooManyTargets');

    const mage = heroOfClass('mage', 'd5:orc@upper e5:pike@upper');
    expect(refusal(play(ready(mage), attack(LOWER, 'd4', 'd5', ['e5'])).events)).toBe('tooManyTargets');
  });

  it('refuses the whole sweep when the second square may not be struck — never half a blow', () => {
    // `c5` holds a friend, so the sweep is refused and the orc on d5 lives.
    const friend = heroOfClass('warrior', 'd5:orc@upper c5:pike@lower/cross:1');
    const { match, events } = play(ready(friend), attack(LOWER, 'd4', 'd5', ['c5']));

    expect(refusal(events)).toBe('nothingToAttack');
    expect(renderPosition(match.board)).toContain('d5:orc@upper');
    expect(match.sides.lower.activations).toBe(3);
  });

  it('refuses the same square named twice: the second time nobody is there', () => {
    expect(refusal(play(ready(SWEPT), attack(LOWER, 'd4', 'd5', ['d5'])).events)).toBe('nothingToAttack');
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

  it('a hero reads the ground under him like anybody else — up and down', () => {
    // A consequence of the story that nobody asked for and that nobody had
    // measured (review 3.13, minor 14). It is pinned here so that changing it
    // is a decision, not an accident.
    const hill = parsePosition('d4:range-up-1 d4:king@lower/move-1/hero:warrior h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, hill))).toHaveLength(16); // a Warrior on a hill reaches two

    const pit = parsePosition('d4:range-down-1 d4:king@lower/move-1/hero:warrior h8:queen@upper/move-1/hero');
    expect(names(controlOfSide(LOWER, pit))).toEqual([]); // and on bad ground he holds nothing at all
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
    expect(types(play(ready(`${shelter} d7:pike@upper`), attack(LOWER, 'd4', 'd7')).events)).toEqual([
      'killed',
      'activationsSpent',
    ]);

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
