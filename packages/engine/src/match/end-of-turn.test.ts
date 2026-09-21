import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, parsePosition, renderPosition, squareFromName } from '../board';
import { type Action } from './action';
import { type Event } from './event';
import { type Match, type SideStart } from './match';
import { endOfTurn } from './end-of-turn';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/**
 * The end of a turn, through the door: `endTurn` reads the position first.
 * Every value is written **in clear** — see the note at the top of
 * play.test.ts — and the rules are NOT the game's.
 */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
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

describe('what it refuses', () => {
  it('a board without one of the heroes — the match should have been over', () => {
    // Hand-built on purpose: `play` never reaches this, `newMatch` and the
    // strike see to it. The guard is for a caller that took the board apart.
    const whole = lowerReady(TURN_12);
    const headless: Match = { ...whole, board: whole.board.withoutUnit(sq('h5')) };

    expect(() => endOfTurn(headless, LOWER)).toThrow('upper has no hero on this board: mark one unit with /hero');
  });
});
