import { describe, expect, it } from 'vitest';

import { LOWER, type Side, UPPER, type Unit, escapesOf, isInCheck, opposing, parsePosition, renderPosition, squareFromName } from '../board';
import { type Action } from './action';
import { type Event } from './event';
import { type Match, type SideStart, turnsWithoutAttack } from './match';
import { endOfTurn } from './end-of-turn';
import { boardInForce } from './in-force';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/**
 * The end of a turn, through the door: `endTurn` reads the position first.
 * Every value is written **in clear** — see the note at the top of
 * play.test.ts — and the rules are NOT the game's.
 */
const RULES: Rules = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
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

/**
 * The mate the PRD's narrative used to end on: the upper hero on h5, a melee
 * on f5, an archer on h2 shooting north.
 *
 * ⚠️ **It is no longer that narrative's ending** (the 2026-10-21, story 3.20).
 * It mates a hero **with no class**, as written here — and the hero of the
 * sample game is a Mage, who walks two squares since story 3.17 and keeps five
 * squares in this very position. The game as it is played now ends on g8, and
 * `packages/cards/armies-deployed.test.ts` plays it. What this position still
 * proves is right, and that is why it stays.
 */
const TURN_12 = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n';
/** The same, the archer one square further: h6 behind the hero is not held — one escape. */
const ONE_ESCAPE = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h1:archer@lower/ray:4:n';

describe('mate, read at the end of the attacker’s turn', () => {
  it('ends the match on that position — and the defender does not play', () => {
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

    for (const crown of ['hero', 'hero:warrior', 'hero:priest']) {
      const { match } = play(lowerReady(`h5:hero@upper/move-1/${crown} ${net}`), endTurn(LOWER));
      expect(match.over, crown).toEqual({ winner: 'lower', because: 'checkmate' });
    }

    // Two classes get out of this one, each by its own trait — and the mate
    // reads both, because `escapesOf` does.
    const thief = play(lowerReady(`h5:hero@upper/move-1/hero:thief ${net}`), endTurn(LOWER)).match;
    expect(thief.over).toBeUndefined();
    expect(thief.toPlay).toBe('upper');

    // The Mage jumps over his own guard on h6 and lands on h7 (3.17).
    const mage = play(lowerReady(`h5:hero@upper/move-1/hero:mage ${net}`), endTurn(LOWER)).match;
    expect(mage.over).toBeUndefined();
    expect(mage.toPlay).toBe('upper');
  });

  it('is mate when the hero cannot pay his way out of the square he stands on', () => {
    // Settled 2026-09-26: bogged down and in check is mate, however many free
    // squares surround him. Here: an archer on e4 shooting south puts the hero
    // on e1 in check, and e1 is a marsh — leaving it costs 2, a turn holds 1.
    const bog = 'e1:hero@upper/move-1/hero e1:cost-2 e4:archer@lower/ray:4:s e8:king@lower/move-1/hero';
    const one = { ...RULES, activationsPerTurn: 1 };
    const stuck = play(play(newMatch(parsePosition(bog), one, DECKS).match, consecrate(LOWER, 'red')).match, endTurn(LOWER));

    expect(types(stuck.events)).toEqual(['turnEnded', 'checkmate', 'matchOver']);
    expect(stuck.match.over).toEqual({ winner: 'lower', because: 'checkmate' });
    // And the geometry says the opposite: he has squares, he just cannot pay.
    const hero = stuck.match.board.heroOf(UPPER) as NonNullable<ReturnType<typeof stuck.match.board.heroOf>>;
    expect(escapesOf(hero, stuck.match.board).isEmpty()).toBe(false);
  });

  it('is not mate when he has already set aside what the way out costs', () => {
    // The upper hero stands in a marsh on e1. The lower archer on e6 shoots
    // south and does NOT reach him yet — so the hero is free to flounder before
    // the check arrives, which is the only way this case can happen: in check
    // at the end of his own turn, he would be sanctioned, not mated.
    const bog = 'e1:hero@upper/move-1/hero e1:cost-2 e6:archer@lower/ray:4:s/move-1 e8:king@lower/move-1/hero';
    const one = { ...RULES, activationsPerTurn: 1 };
    const lower = play(newMatch(parsePosition(bog), one, DECKS).match, consecrate(LOWER, 'red')).match;
    const theirs = play(play(lower, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;

    // The upper camp puts its activation towards d2, and does not move.
    const paid = play(theirs, move(UPPER, 'e1', 'd2'));
    expect(types(paid.events)).toEqual(['paidTowards', 'activationsSpent']);
    expect(paid.match.sides.upper.paying).toEqual([{ id: 'hero', from: sq('e1'), to: sq('d2'), paid: 1 }]);

    // The archer steps to e5: now it reaches e1, and the mate is read.
    const mine = play(play(paid.match, endTurn(UPPER)).match, consecrate(LOWER, 'blue')).match;
    const closed = play(mine, move(LOWER, 'e6', 'e5')).match;
    const ended = play(closed, endTurn(LOWER));

    // In check, and free squares around him — but he can pay his way out next
    // turn, because one activation is already set aside. No mate.
    expect(types(ended.events)).not.toContain('checkmate');

    // The same position without what was set aside: mate.
    const bare = { ...closed, sides: { ...closed.sides, upper: { ...closed.sides.upper, paying: [] } } };
    expect(types(play(bare, endTurn(LOWER)).events)).toContain('checkmate');
  });

  it('reads the number of activations from the rules, not from the engine (ADR-04)', () => {
    // The same marsh, the same hero: mate with one activation a turn, and not
    // with two — the engine owns no number.
    const bog = 'e1:hero@upper/move-1/hero e1:cost-2 e4:archer@lower/ray:4:s e8:king@lower/move-1/hero';
    const mateAt = (activationsPerTurn: number) => {
      const rules = { ...RULES, activationsPerTurn };
      const ready = play(newMatch(parsePosition(bog), rules, DECKS).match, consecrate(LOWER, 'red')).match;
      return types(play(ready, endTurn(LOWER)).events).includes('checkmate');
    };

    expect(mateAt(1)).toBe(true); // one activation: he cannot pay the way out
    expect(mateAt(2)).toBe(false); // two: he pays it, so he has somewhere to go
  });

  it('is mate for a hero with no speed at all — he can never leave his square', () => {
    // No `move-N` on him: he does not move, so being in check is the end.
    const still = 'e1:hero@upper/hero e4:archer@lower/ray:4:s e8:king@lower/move-1/hero';
    const ended = play(lowerReady(still), endTurn(LOWER));

    expect(types(ended.events)).toEqual(['turnEnded', 'checkmate', 'matchOver']);
  });

  it('is mate when what he set aside was for a square the enemy has since closed', () => {
    // The hero in a marsh on a8 puts 1 aside towards a7. The enemy then closes
    // a7 AND puts a8 in check: b7 is still free, but he cannot pay to reach it
    // — the payment was for a7, not for any square (review 2.9).
    const one = { ...RULES, activationsPerTurn: 1 };
    // An archer on a2 shooting north holds a3 to a6: a7 is free, so the hero
    // may pay towards it. Two steps later the archer holds a5 to a8 — a7 is
    // closed and a8 is in check, while b7 and b8 stay free.
    const bog = 'a8:hero@upper/move-1/hero a8:cost-2 h1:king@lower/move-1/hero a2:archer@lower/ray:4:n/move-1';
    const hand = (match: Match, by: string, color: string): Match =>
      play(play(match, endTurn(by)).match, consecrate(by === LOWER ? UPPER : LOWER, color)).match;

    const first = play(newMatch(parsePosition(bog), one, DECKS).match, consecrate(LOWER, 'red')).match;
    const theirs = hand(first, LOWER, 'red');

    const paid = play(theirs, move(UPPER, 'a8', 'a7'));
    expect(types(paid.events)).toEqual(['paidTowards', 'activationsSpent']);

    const mine = hand(paid.match, UPPER, 'blue');
    const closer = play(mine, move(LOWER, 'a2', 'a3')).match; // a7 closes
    const again = hand(closer, LOWER, 'red');
    const lastly = hand(again, UPPER, 'blue'); // the upper camp does nothing
    const check = play(lastly, move(LOWER, 'a3', 'a4')).match; // a8 in check
    const ended = play(check, endTurn(LOWER));

    // He is in check, b7 and b8 are free, and he cannot pay to reach either:
    // what he put aside was for a7, which the archer has closed.
    expect(escapesOf(check.board.heroOf(UPPER) as never, check.board).isEmpty()).toBe(false);
    expect(types(ended.events)).toContain('checkmate');
  });

  it('is not mate when he is bogged down without being in check — just a turn lost', () => {
    const bog = 'e1:hero@upper/move-1/hero e1:cost-2 e8:king@lower/move-1/hero';
    const one = { ...RULES, activationsPerTurn: 1 };
    const ended = play(play(newMatch(parsePosition(bog), one, DECKS).match, consecrate(LOWER, 'red')).match, endTurn(LOWER));

    expect(types(ended.events)).toEqual(['turnEnded', 'turnBegan', 'crystalGained']);
    expect(ended.match.over).toBeUndefined();
  });
});

/**
 * **A hero in a fortress is not in check, so he is never mated — as long as he
 * keeps quiet there** — and the answer is to raze the ground under him (3.9,
 * settled 2026-10-08).
 *
 * ⚠️ **Acting from afar out of the shelter changes that** (4.9): shooting or
 * casting writes `exposed` on him, `sheltering()` leaves his square out, so
 * whatever aims at him **from a distance** holds it, he is checked there, and
 * the sanction kills him at the end of his own turn. A blow from an adjoining
 * square still reaches nothing. The tests below are the quiet hero; the exposed
 * one is `match/shelter.test.ts`.
 *
 * The user's own objection killed the first proposal, which had the shelter
 * hold against a blow but not against the sanction: *« le héros ne peut pas
 * être attaqué mais il est déclaré mat ? ce n'est pas cohérent »*. It is not:
 * mate means **threatened and nowhere to go**, and a square nobody can strike
 * is not threatened.
 */
describe('a hero in a fortress, and the mate', () => {
  /**
   * The corner mate of the game table, with the lower hero in a fortress on a1.
   * Three upper pieces close everything around him; on bare ground this is a
   * mate, and `a1:blocks-sight+protects` is the only difference.
   */
  const CORNERED = 'a1:king@lower/move-1/hero a2:bow@upper/ray:1:s b2:pike@upper/star:1 b1:orc@upper/cross:1 e8:queen@upper/move-1/hero';
  const SHELTERED = `a1:blocks-sight+protects ${CORNERED}`;

  const upperReady = (position: string): Match => {
    const made = newMatch(parsePosition(position), RULES, DECKS, UPPER);
    return play(made.match, consecrate(UPPER, 'red')).match;
  };

  it('mates on bare ground — so the position is a mate, and the fortress is the only change', () => {
    const { match, events } = play(upperReady(CORNERED), endTurn(UPPER));

    expect(types(events)).toContain('checkmate');
    expect(match.over).toEqual({ winner: 'upper', because: 'checkmate' });
  });

  it('does not mate when the hero stands in a fortress', () => {
    const { match, events } = play(upperReady(SHELTERED), endTurn(UPPER));

    expect(types(events)).not.toContain('checkmate');
    expect(match.over).toBeUndefined();
    // And the turn simply changes hands, as any turn does.
    expect(match.toPlay).toBe(LOWER);

    // **He IS cornered, and that is the right word**: nowhere to go, and no
    // threat either. Cornered ends nothing (PRD 4.4, no stalemate here) — it
    // says out loud what the position is, and the answer is to raze.
    expect(types(events)).toContain('cornered');
  });

  it('is not even in check there — nothing reaches the square', () => {
    /**
     * ⚠️ **Asked of the position, not of an absent event.** This test used to
     * say `not.toContain('inCheck')`, which a **refused** action satisfies just
     * as well: it stayed green with the rule removed (major, review 3.9).
     *
     * So it asks `isInCheck` straight out, and asks it twice — once on the
     * fortress, once on bare ground — because an answer that is the same both
     * ways proves nothing either.
     */
    const sheltered = play(upperReady(SHELTERED), endTurn(UPPER)).match;
    const bare = play(upperReady(CORNERED), endTurn(UPPER)).match;

    const heroIn = boardInForce(sheltered).heroOf(LOWER) as Unit;
    expect(isInCheck(heroIn, boardInForce(sheltered))).toBe(false);

    // The very same position without the fortress: he IS in check — which is
    // why that one ends on a mate.
    const heroOut = bare.board.heroOf(LOWER) as Unit;
    expect(isInCheck(heroOut, bare.board)).toBe(true);

    // And the turn that follows begins the ordinary way, saying nothing of a check.
    const his = play(sheltered, consecrate(LOWER, 'red'));
    expect(types(his.events)).toEqual(['consecrated', 'drew']);
  });

  it('mates again the moment the fortress is razed', () => {
    // The very same position, the ground taken away: `raze` is the answer, and
    // the mate is not an exception written into the rule.
    const open = upperReady(SHELTERED);
    const razed: Match = { ...open, board: open.board.withoutTerrain(sq('a1')) };

    expect(types(play(razed, endTurn(UPPER)).events)).toContain('checkmate');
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
    // nothing; lower walks its archer from g2 to h2 — the old PRD ending — and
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
