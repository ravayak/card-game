import { describe, expect, it } from 'vitest';

import { LOWER, type Side, UPPER, opposing, parsePosition, renderPosition, squareFromName } from '../board';
import { type Action } from './action';
import { type Event } from './event';
import { type Match, type SideStart, turnsWithoutAttack } from './match';
import { endOfTurn } from './end-of-turn';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/**
 * The end of a turn, through the door: `endTurn` reads the position first.
 * Every value is written **in clear** — see the note at the top of
 * play.test.ts — and the rules are NOT the game's.
 */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
const DECKS: Record<'lower' | 'upper', SideStart> = {
  lower: { deck: ['l1', 'l2', 'l3'] },
  upper: { deck: ['u1', 'u2', 'u3'] },
};

const sq = squareFromName;
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);
const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const resign = (by: string): Action => ({ type: 'resign', by } as Action);
const move = (by: string, from: string, to: string): Action =>
  ({ type: 'move', by, from: sq(from), to: sq(to) } as Action);
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: sq(from), target: sq(target) } as Action);

const types = (events: readonly Event[]) => events.map((event) => event.type);

/** A match on that position, the lower camp having chosen: turn one, phase free. */
const lowerReady = (position: string): Match =>
  play(newMatch(parsePosition(position), RULES, DECKS).match, consecrate(LOWER, 'red')).match;
/** The same, and the lower camp has ended its turn, the upper camp has chosen. */
const upperReady = (position: string): Match => {
  const handed = play(lowerReady(position), endTurn(LOWER)).match;
  return play(handed, consecrate(UPPER, 'red')).match;
};

/** PRD 11, turn 12: the upper hero on h5, a melee on f5, an archer on h2 shooting north — mate. */
const TURN_12 = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n';
/** The same, the archer one square further: h6 behind the hero is not held — one escape. */
const ONE_ESCAPE = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h1:archer@lower/ray:4:n';

describe('mate, read at the end of the attacker’s turn', () => {
  it('ends the match on the turn-12 position of PRD 11 — and the defender does not play', () => {
    const before = lowerReady(TURN_12);
    const { match, events } = play(before, endTurn(LOWER));

    expect(events).toEqual([
      { type: 'turnEnded', side: 'lower' },
      { type: 'checkmate', side: 'upper' },
      { type: 'matchOver', winner: 'lower', because: 'checkmate' },
    ]);
    expect(match.over).toEqual({ winner: 'lower', because: 'checkmate' });
    // No hand-over: the move stays with lower, no turn begins — the phase would
    // be `consecrating` if upper had started one — and the mated hero stays put.
    expect(match.toPlay).toBe('lower');
    expect(match.phase).toBe('free');
    expect(types(events)).not.toContain('turnBegan');
    expect(renderPosition(match.board)).toBe(renderPosition(before.board));
  });

  it('refuses everything afterwards', () => {
    const over = play(lowerReady(TURN_12), endTurn(LOWER)).match;

    for (const action of [consecrate(UPPER, 'red'), move(UPPER, 'h5', 'h6'), endTurn(UPPER), endTurn(LOWER), resign(UPPER), resign(LOWER)]) {
      const { events } = play(over, action);
      expect(events, action.type).toEqual([{ type: 'refused', action, because: 'matchIsOver' }]);
    }
  });

  it('is not a mate while one escape is left — the move is handed over, and the check is told', () => {
    const { match, events } = play(lowerReady(ONE_ESCAPE), endTurn(LOWER));

    expect(types(events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);
    expect(match.over).toBeUndefined();
    expect(match.toPlay).toBe('upper');
    expect(types(play(match, consecrate(UPPER, 'red')).events)).toEqual(['consecrated', 'drew', 'inCheck']);
  });

  it('reads the hero’s class, because escapesOf does — PRD 5.2 at the end of the turn', () => {
    const net = 'e1:king@lower/move-1/hero g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1';

    for (const crown of ['hero', 'hero:warrior', 'hero:mage']) {
      const { match } = play(lowerReady(`h5:hero@upper/move-1/${crown} ${net}`), endTurn(LOWER));
      expect(match.over, crown).toEqual({ winner: 'lower', because: 'checkmate' });
    }
    const thief = play(lowerReady(`h5:hero@upper/move-1/hero:thief ${net}`), endTurn(LOWER)).match;
    expect(thief.over).toBeUndefined();
    expect(thief.toPlay).toBe('upper');
  });
});

describe('the sanction, at the end of the defender’s own turn', () => {
  it('kills the hero still in check — he leaves the board, the other camp wins', () => {
    const upper = upperReady(ONE_ESCAPE); // in check by the archer on h1, one escape: h6
    const { match, events } = play(upper, endTurn(UPPER)); // does nothing about it

    expect(events).toEqual([
      { type: 'turnEnded', side: 'upper' },
      { type: 'heroDied', side: 'upper', square: sq('h5') },
      { type: 'matchOver', winner: 'lower', because: 'heroDied' },
    ]);
    expect(match.over).toEqual({ winner: 'lower', because: 'heroDied' });
    expect(match.board.unitAt(sq('h5'))).toBeUndefined();
    expect(match.board.heroOf(UPPER)).toBeUndefined();
    expect(match.toPlay).toBe('upper');
  });

  it('spares him when the check was resolved — by fleeing, by killing, or by blocking', () => {
    // flee: h5 → h6 — the archer on h1 reaches h5 and no further, so h6 is out of its line
    const fled = play(play(upperReady(ONE_ESCAPE), move(UPPER, 'h5', 'h6')).match, endTurn(UPPER));
    expect(types(fled.events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);

    // kill: an upper melee next to the archer
    const killer = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero h1:archer@lower/ray:4:n g2:blade@upper/star:1';
    const killed = play(play(upperReady(killer), attack(UPPER, 'g2', 'h1')).match, endTurn(UPPER));
    expect(types(killed.events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);

    // block: a minion steps onto the line
    const blocker = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero h1:archer@lower/ray:4:n g3:shield@upper/move-1';
    const blocked = play(play(upperReady(blocker), move(UPPER, 'g3', 'h3')).match, endTurn(UPPER));
    expect(types(blocked.events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);
  });

  it('kills the warrior who charged and did not get out', () => {
    // The archer on h1 holds h2, h3, h4, h5. The warrior on g5 charges to h5 — and stays.
    const charge = 'e1:king@lower/move-1/hero g5:hero@upper/move-1/hero:warrior h1:archer@lower/ray:4:n';
    const charged = play(upperReady(charge), move(UPPER, 'g5', 'h5')).match;
    expect(charged.board.unitAt(sq('h5'))?.id).toBe('hero');

    const { match, events } = play(charged, endTurn(UPPER));
    expect(types(events)).toEqual(['turnEnded', 'heroDied', 'matchOver']);
    expect(match.over).toEqual({ winner: 'lower', because: 'heroDied' });
  });

  it('kills the hero whose own blocker walked off the line — wherever the check came from', () => {
    // The shield on h3 cuts the archer's ray: upper begins its turn out of check.
    const shielded = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero h1:archer@lower/ray:4:n h3:shield@upper/move-1';
    const handed = play(lowerReady(shielded), endTurn(LOWER)).match;
    const begun = play(handed, consecrate(UPPER, 'red'));
    expect(types(begun.events)).not.toContain('inCheck');

    // Then upper walks the shield away — accepted — and ends its turn in check.
    const walked = play(begun.match, move(UPPER, 'h3', 'g3'));
    expect(types(walked.events)).toEqual(['moved', 'activationsSpent']);

    const { match, events } = play(walked.match, endTurn(UPPER));
    expect(types(events)).toEqual(['turnEnded', 'heroDied', 'matchOver']);
    expect(match.over?.winner).toBe('lower');
  });

  it('comes before the mate: both heroes in check, the one ending its turn dies', () => {
    // Lower's king on e1 is in check by an upper archer on e4; upper's hero on
    // h5 is mated by lower's melee and archer. Lower ends its turn: lower dies.
    const both = 'e1:king@lower/move-1/hero e4:bow@upper/ray:4:s h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n';
    const { match, events } = play(lowerReady(both), endTurn(LOWER));

    expect(types(events)).toEqual(['turnEnded', 'heroDied', 'matchOver']);
    expect(match.over).toEqual({ winner: 'upper', because: 'heroDied' });
    expect(match.board.heroOf(LOWER)).toBeUndefined();
  });
});

describe('cornered, told at the end of the attacker’s turn', () => {
  // PRD 4.4: three melees on f5, g3 and g7 hold g4, g5, g6, h4 and h6 without reaching h5.
  const THREE_MELEES = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1';

  it('is said, and the match goes on', () => {
    const { match, events } = play(lowerReady(THREE_MELEES), endTurn(LOWER));

    expect(types(events)).toEqual(['turnEnded', 'cornered', 'turnBegan', 'crystalGained']);
    expect(events[1]).toEqual({ type: 'cornered', side: 'upper' });
    expect(match.over).toBeUndefined();
    expect(match.toPlay).toBe('upper');
  });

  it('is not said when it is a mate — one blow on h5 turns it into one', () => {
    const { events } = play(lowerReady(`${THREE_MELEES} h1:archer@lower/ray:4:n`), endTurn(LOWER));

    expect(types(events)).toEqual(['turnEnded', 'checkmate', 'matchOver']);
  });

  it('is not said for a hero who can still move', () => {
    const { events } = play(lowerReady('e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:a@lower/star:1'), endTurn(LOWER));

    expect(types(events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);
  });
});

describe('the draw for want of an attack — chess’s fifty-move rule, made automatic', () => {
  // Two full turns without an accepted attack, and the match is a draw. The
  // rules of these tests say 2 where the PRD says 50.
  const QUIET: Rules = { ...RULES, drawAfterTurnsWithoutAttack: 2 };
  const CALM = 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c3:pike@lower/cross:1 c4:orc@upper/armor-1 d3:goblin@upper';

  /** Both camps play their half of the turn — the one to play first, then the other — doing nothing. */
  const fullTurn = (match: Match): Match => {
    const first = play(play(match, endTurn(match.toPlay)).match, consecrate(opposing(match.toPlay), 'red'));
    return play(play(first.match, endTurn(first.match.toPlay)).match, consecrate(match.toPlay, 'red')).match;
  };
  const start = (rules = QUIET, opening: Side = LOWER) =>
    play(newMatch(parsePosition(CALM), rules, DECKS, opening).match, consecrate(opening, 'red')).match;

  it('counts full turns — the first half of the last one leaves the match going, the second ends it', () => {
    const one = fullTurn(start()); // turn 1 done: lower and upper both played
    expect(turnsWithoutAttack(one)).toBe(1);
    expect(one.turn).toBe(2);

    const half = play(one, endTurn(LOWER)); // turn 2, first half: still going
    expect(half.match.over).toBeUndefined();
    expect(turnsWithoutAttack(half.match)).toBe(1);

    const upper = play(half.match, consecrate(UPPER, 'red')).match;
    const { match, events } = play(upper, endTurn(UPPER)); // turn 2, second half: two full turns
    expect(events).toEqual([{ type: 'turnEnded', side: 'upper' }, { type: 'matchOver', because: 'noAttack' }]);
    expect(match.over).toEqual({ because: 'noAttack' });
    expect(match.over?.winner).toBeUndefined();
    expect(match.toPlay).toBe('upper'); // nothing was handed over
    expect(play(match, endTurn(LOWER)).events).toEqual([{ type: 'refused', action: endTurn(LOWER), because: 'matchIsOver' }]);
    expect(play(match, resign(UPPER)).events).toEqual([{ type: 'refused', action: resign(UPPER), because: 'matchIsOver' }]);
  });

  it('ends at the second half whoever opened — upper opening, it is lower’s endTurn that closes the turn', () => {
    const one = fullTurn(start(QUIET, UPPER)); // upper then lower
    expect(turnsWithoutAttack(one)).toBe(1);

    const lowerToClose = play(play(one, endTurn(UPPER)).match, consecrate(LOWER, 'red')).match;
    expect(lowerToClose.over).toBeUndefined();
    expect(play(lowerToClose, endTurn(LOWER)).match.over).toEqual({ because: 'noAttack' });
  });

  it('never happens without the setting', () => {
    let match = start(RULES);
    for (let i = 0; i < 5; i += 1) match = fullTurn(match);

    expect(match.over).toBeUndefined();
    expect(turnsWithoutAttack(match)).toBe(5); // counted all the same, for the screen to show
    expect(match.turn).toBe(6);
  });

  it('starts again at zero on an accepted attack — killing or only denting armour — not on a refused one, nor on a move', () => {
    const one = fullTurn(start({ ...RULES, drawAfterTurnsWithoutAttack: 3 })); // lower to play, count 1
    expect(turnsWithoutAttack(one)).toBe(1);

    const refused = play(one, attack(LOWER, 'c3', 'h8')); // nothing there: refused
    expect(turnsWithoutAttack(refused.match)).toBe(1);

    // a step is not an attack: the count stays — else the draw would never fall in a real match
    const walked = play(one, move(LOWER, 'e1', 'd1'));
    expect(types(walked.events)).toEqual(['moved', 'activationsSpent']);
    expect(turnsWithoutAttack(walked.match)).toBe(1);

    // a kill straight away, from a count of one
    const killed = play(one, attack(LOWER, 'c3', 'd3')); // the goblin has no armour
    expect(types(killed.events)).toEqual(['killed', 'activationsSpent']);
    expect(turnsWithoutAttack(killed.match)).toBe(0);

    // a dent straight away, from a count of one
    const dented = play(one, attack(LOWER, 'c3', 'c4')); // the orc keeps one armour: armorLost, not killed
    expect(types(dented.events)).toEqual(['armorLost', 'activationsSpent']);
    expect(turnsWithoutAttack(dented.match)).toBe(0);
  });

  it('does not count the turn the attack happened in — that turn was not one without an attack', () => {
    // Setting 2. Turn 1 calm (count 1). An attack in turn 2: at the end of turn 2 the
    // count is 0, not 1 — turn 2 had an attack. Turns 3 and 4 calm: the draw falls
    // at the end of turn 4. The story's example: an attack in turn 12, a draw at the
    // end of turn 62.
    const one = fullTurn(start()); // count 1, lower to play turn 2
    const struck = play(one, attack(LOWER, 'c3', 'd3')).match; // count 0
    const upper = play(play(struck, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    const two = play(play(upper, endTurn(UPPER)).match, consecrate(LOWER, 'red')).match; // turn 2 done
    expect(two.over).toBeUndefined();
    expect(turnsWithoutAttack(two)).toBe(0);

    const three = fullTurn(two); // turn 3 done: 1
    expect(three.over).toBeUndefined();
    expect(turnsWithoutAttack(three)).toBe(1);

    const upperAgain = play(play(three, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
    expect(play(upperAgain, endTurn(UPPER)).match.over).toEqual({ because: 'noAttack' }); // end of turn 4
  });

  it('comes after the sanction too: a hero left in check on the last turn dies, the match is not drawn', () => {
    // Setting 1: the first full turn would be a draw — but lower, who closes it,
    // is in check by an upper archer on e4 aiming south and ends its turn there.
    // The sanction is read first: lower dies, no draw.
    const lowerInCheck = 'e1:king@lower/move-1/hero e4:bow@upper/ray:4:s h5:hero@upper/move-1/hero';
    const first = play(newMatch(parsePosition(lowerInCheck), { ...RULES, drawAfterTurnsWithoutAttack: 1 }, DECKS, UPPER).match, consecrate(UPPER, 'red')).match;
    const lowerNext = play(play(first, endTurn(UPPER)).match, consecrate(LOWER, 'red')).match;
    const { match, events } = play(lowerNext, endTurn(LOWER));
    expect(types(events)).toEqual(['turnEnded', 'heroDied', 'matchOver']);
    expect(match.over).toEqual({ winner: 'upper', because: 'heroDied' });
  });

  it('comes after the mate: a mate on the last turn is a mate', () => {
    // Setting 1: the very first full turn would be a draw. Upper opens and does
    // nothing; lower walks its archer from g2 to h2 — turn 12 of PRD 11 — and
    // ends the turn: a mate, said before the draw counter is even looked at.
    const almost = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 g2:archer@lower/ray:4:n/move-1';
    const upperFirst = play(newMatch(parsePosition(almost), { ...RULES, drawAfterTurnsWithoutAttack: 1 }, DECKS, UPPER).match, consecrate(UPPER, 'red')).match;
    const lowerToPlay = play(play(upperFirst, endTurn(UPPER)).match, consecrate(LOWER, 'red')).match;
    const archerUp = play(lowerToPlay, move(LOWER, 'g2', 'h2'));
    expect(types(archerUp.events)).toEqual(['moved', 'activationsSpent']);
    const { match, events } = play(archerUp.match, endTurn(LOWER)); // second half of turn 1

    expect(types(events)).toEqual(['turnEnded', 'checkmate', 'matchOver']);
    expect(match.over).toEqual({ winner: 'lower', because: 'checkmate' });
  });
});

describe('what it refuses', () => {
  it('a board without one of the heroes — the match should have been over', () => {
    // Hand-built on purpose: `play` never reaches this, `newMatch` and the
    // strike see to it. The guard is for a caller that took the board apart.
    const whole = lowerReady(TURN_12);
    const headless: Match = { ...whole, board: whole.board.withoutUnit(sq('h5')) };

    expect(() => endOfTurn(headless, LOWER)).toThrow('upper has no hero on this board: mark one unit with /hero');
  });
});
