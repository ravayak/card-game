import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, type Unit, parsePosition, renderPosition, squareFromName } from '../board';
import { type Action } from './action';
import { type Card, GENERIC } from '../cards';
import { type Event } from './event';
import { boardInForce, effectiveArmor } from './in-force';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

/**
 * **The three traits of story 3.18** — the Thief's poison, the Priest's
 * blessing and the Druid's woods.
 *
 * Every number here is **written in clear**: reading the hooks table to build
 * an expectation would compare the engine to itself and prove nothing.
 */
const RULES: Rules = {
  colors: ['red'],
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
  upper: { deck: ['u1', 'u2', 'u3'] },
};

const sq = squareFromName;
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: sq(from), target: sq(target) }) as Action;
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: sq(from), to: sq(to) }) as Action;
const endTurn = (by: string): Action => ({ type: 'endTurn', by }) as Action;
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color }) as Action;

const types = (events: readonly Event[]) => events.map((event) => event.type);
const refusal = (events: readonly Event[]) => {
  const [only] = events;
  return events.length === 1 && only?.type === 'refused' ? only.because : undefined;
};

/**
 * A stump: when anything dies beside it, moss grows on a free square of its
 * own (story 3.10). Here only to show that a death at the sweep is a death
 * like any other, and sets reactions off.
 */
const CARDS: readonly Card[] = [
  {
    id: 'stump',
    cost: { [GENERIC]: 2 },
    unit: {
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'killed',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 'self', range: 1, must: ['empty'] },
            ],
            effects: [{ does: 'ground', where: 1, ground: { moveCost: 2, name: 'moss' } }],
          },
        },
      ],
    },
  },
];

const ready = (position: string, rules = RULES): Match => {
  const made = newMatch(parsePosition(position), rules, DECKS, LOWER, CARDS);
  return play(made.match, consecrate(LOWER, 'red')).match;
};
/** Hand over to the other camp and let it choose its colour, keeping every event. */
const handOver = (match: Match) => {
  const ended = play(match, endTurn(match.toPlay));
  if (ended.match.phase !== 'consecrating') return ended;
  const owed = play(ended.match, consecrate(ended.match.toPlay, 'red'));
  return { match: owed.match, events: [...ended.events, ...owed.events] };
};

describe('the Thief poisons: it dies on its own next turn, and armour is no help', () => {
  const poisoned = 'd4:king@lower/move-1/hero:thief d5:orc@upper/armor-2 h8:queen@upper/move-1/hero';

  it('kills nothing now — it holds a line that falls due later', () => {
    const { match, events } = play(ready(poisoned), attack(LOWER, 'd4', 'd5'));

    expect(types(events)).toEqual(['held', 'activationsSpent']);
    expect(renderPosition(match.board)).toContain('d5:orc@upper/armor-2');
    expect(match.modifiers).toEqual([{ change: { does: 'dies' }, on: { unit: 'orc' }, until: 2 }]);
  });

  it('kills at the end of its own next turn, through two armour tokens', () => {
    const struck = play(ready(poisoned), attack(LOWER, 'd4', 'd5')).match;

    // The Thief's own turn ends: nothing yet, the line is dated for the next.
    const mine = handOver(struck);
    expect(types(mine.events)).not.toContain('killed');
    expect(renderPosition(mine.match.board)).toContain('orc');

    // Its own turn ends, and it dies — the two tokens change nothing.
    const theirs = handOver(mine.match);
    expect(types(theirs.events)).toContain('killed');
    expect(renderPosition(theirs.match.board)).not.toContain('orc');
  });

  it('names the poison as the killer, so a screen can say what happened', () => {
    const struck = play(ready(poisoned), attack(LOWER, 'd4', 'd5')).match;
    const dead = handOver(handOver(struck).match).events.find((event) => event.type === 'killed');

    expect(dead).toMatchObject({ side: UPPER, id: 'orc', by: 'dies' });
  });

  /**
   * **And it kills a HERO** — the rule and the user's own words are in
   * `implementation-artifacts/STORY-3.18-le-poison-l-aura-et-la-foret.md`.
   * It is the one death nobody
   * can prevent: killing the Thief does not lift it, because the line does not
   * remember who laid it.
   *
   * ⚠️ **The hero has to FLEE for this test to prove anything.** A Thief holds
   * the eight squares around him, so a hero he has just poisoned is in check —
   * and he would die of the sanction at the end of his own turn, poison or no
   * poison. The first version of this test passed for that wrong reason.
   */
  it('kills a HERO who has fled out of reach, and the match ends on it', () => {
    const duel = 'd4:king@lower/move-1/hero:thief d5:queen@upper/move-1/hero';
    const struck = play(ready(duel), attack(LOWER, 'd4', 'd5'));
    expect(types(struck.events)).toEqual(['held', 'activationsSpent']);
    expect(struck.match.over).toBeUndefined();

    // His turn: he walks to d6, where the Thief reaches nothing. No check.
    const his = handOver(struck.match).match;
    const away = play(his, move(UPPER, 'd5', 'd6'));
    expect(types(away.events)).toEqual(['moved', 'activationsSpent']);

    // And he dies at the end of that very turn — of the poison, named.
    const dead = handOver(away.match);
    expect(types(dead.events).slice(0, 4)).toEqual(['turnEnded', 'modifierExpired', 'killed', 'matchOver']);
    expect(dead.match.over).toEqual({ winner: LOWER, because: 'heroDied' });
  });

  it('kills nobody when the piece is already gone — the board is asked, not believed', () => {
    // A pike of his own stands beside the orc and finishes it before the date
    // comes round. The Thief himself never kills outright: he only poisons.
    const two = 'd4:king@lower/move-1/hero:thief d5:orc@upper c4:pike@lower/star:1 h8:queen@upper/move-1/hero';
    const struck = play(ready(two), attack(LOWER, 'd4', 'd5')).match;
    const slain = play(struck, attack(LOWER, 'c4', 'd5'));
    expect(types(slain.events)).toEqual(['killed', 'activationsSpent']);

    const later = handOver(handOver(slain.match).match);
    expect(types(later.events)).toContain('modifierExpired');
    expect(types(later.events)).not.toContain('killed');
  });
});

describe('a death at the sweep is a death like any other', () => {
  it('comes AFTER the mate has been read: a hero declared mate stays mate', () => {
    // ⚠️ The order is a decision of the project, written in the glossary: the
    // sweep runs **after** `endOfTurn` has read the position. So a body that
    // was shutting the hero in and dies of poison in that same sweep opens
    // nothing — the mate was already said.
    //
    // The upper hero on a1 is in check from the archer, which also holds `b1`.
    // The orc on a3 holds his last two squares, `a2` and `b2` — measured:
    // without that orc he has those two, with it he has none. And the orc is
    // the one that dies of poison in this very sweep.
    const shut = 'a1:hero@upper/move-1/hero a3:orc@lower/star:1 h1:archer@lower/ray:7:w e8:king@lower/move-1/hero:warrior';
    const match = ready(shut);
    const doomed = { ...match, modifiers: [{ change: { does: 'dies' as const }, on: { unit: 'orc' }, until: 1 }] };

    const ended = play(doomed, endTurn(LOWER));

    expect(types(ended.events)).toContain('checkmate');
    expect(ended.match.over).toEqual({ winner: LOWER, because: 'checkmate' });
    // And the sweep never ran at all: the mate ends the match, and nothing
    // follows a match that is over. The poisoned orc is still standing.
    expect(types(ended.events)).not.toContain('killed');
    expect(renderPosition(ended.match.board)).toContain('a3:orc@lower');
  });

  it('sets a death rattle off: a stump beside the poisoned piece grows its moss', () => {
    // The question the report of development left open — *« I do not know
    // whether the sweep's events go through the wave of reactions »* — and it
    // was answerable in one measurement: they do.
    const grove = 'd4:king@lower/move-1/hero:warrior d5:orc@upper d6:stump@upper/cross:1 h8:queen@upper/move-1/hero';
    const match = ready(grove);
    const doomed = { ...match, modifiers: [{ change: { does: 'dies' as const }, on: { unit: 'orc' }, until: 1 }] };

    const ended = play(doomed, endTurn(LOWER));
    expect(types(ended.events)).toContain('killed');
    expect(types(ended.events)).toContain('triggered');
    expect(renderPosition(ended.match.board)).toContain('name-moss');
  });
});

describe('a match the sweep ends is over, and nothing follows it', () => {
  /**
   * **A won match used to come back as a draw.** The sweep can end a match
   * since the poison kills at its date, and `play` read the draw by inaction
   * **after** it — on a match already won — and overwrote the outcome.
   *
   * ⚠️ Three things have to meet for it, which is why no other test reaches
   * it: a rule that sets the draw by inaction, enough quiet turns, and the
   * camp that opens taking the move back — the draw is only read then.
   */
  it('a hero poisoned on the very turn the draw by inaction falls due: the win stands', () => {
    const quiet = { ...RULES, drawAfterTurnsWithoutAttack: 2 };
    const duel = 'a1:king@lower/move-1/hero:warrior h8:queen@upper/move-1/hero';
    const started = ready(duel, quiet);
    // The upper camp is to play, so handing over brings the move back to the
    // opening camp — and that is when the draw is read. Three turns have gone
    // by without a blow, and the upper hero's poison falls due now.
    const doomed = {
      ...started,
      toPlay: UPPER as 'upper',
      turn: 3,
      lastAttackTurn: 0,
      modifiers: [{ change: { does: 'dies' as const }, on: { unit: 'queen' }, until: 1 }],
    };

    const ended = play(doomed, endTurn(UPPER));

    expect(types(ended.events)).toEqual(['turnEnded', 'modifierExpired', 'killed', 'matchOver']);
    expect(ended.match.over).toEqual({ winner: LOWER, because: 'heroDied' });
    // Measured with the guard taken out: `matchOver(noAttack)` came after the
    // win and the outcome read `{ because: 'noAttack' }` — the player won and
    // the engine said a draw.
    expect(types(ended.events).filter((type) => type === 'matchOver')).toHaveLength(1);
  });
});

describe('two heroes poisoned on the same date', () => {
  it('ends the match with nobody winning — the board\u2019s order decides nothing', () => {
    // The Thief alone cannot do it: the two camps never play the same
    // hand-over. A card that prints `hold { dies }` can, and the test data
    // already has one — so the position is built by hand, as the engine would
    // have it after two such cards.
    const both = 'a1:king@lower/move-1/hero:warrior h8:queen@upper/move-1/hero:warrior';
    const match = ready(both);
    const doomed = {
      ...match,
      modifiers: [
        { change: { does: 'dies' as const }, on: { unit: 'king' }, until: 1 },
        { change: { does: 'dies' as const }, on: { unit: 'queen' }, until: 1 },
      ],
    };

    const swept = play(doomed, endTurn(LOWER));
    expect(types(swept.events).filter((type) => type === 'killed')).toHaveLength(2);
    // No winner at all: a camp cannot win with its own hero dead.
    expect(swept.match.over).toEqual({ because: 'heroDied' });
  });
});

describe('the Priest blesses his neighbours', () => {
  // The enemy Priest stands on d4; the orc on c4 is beside him, so it is blessed.
  const beside = 'a1:king@lower/move-1/hero:warrior c3:pike@lower/cross:1 c4:orc@upper d4:queen@upper/move-1/hero:priest';
  const away = 'a1:king@lower/move-1/hero:warrior c3:pike@lower/cross:1 c4:orc@upper h8:queen@upper/move-1/hero:priest';

  it('carries one more armour token: the first blow takes it, the second kills', () => {
    const first = play(ready(beside), attack(LOWER, 'c3', 'c4'));
    expect(types(first.events)).toEqual(['armorLost', 'activationsSpent']);
    expect(renderPosition(first.match.board)).toContain('c4:orc@upper');

    const second = play(first.match, attack(LOWER, 'c3', 'c4'));
    expect(types(second.events)).toEqual(['killed', 'activationsSpent']);
  });

  it('never gets it back, however many turns pass', () => {
    // ⚠️ The whole point of spending it: *« on ne peut pas rendre un minion
    // immortel »*. A token that came back would make him unkillable by blows.
    const spent = play(ready(beside), attack(LOWER, 'c3', 'c4')).match;
    expect(spent.blessingSpent).toEqual(['orc']);

    // Two hand-overs later, beside the same Priest, one blow is enough.
    const later = handOver(handOver(spent).match).match;
    expect(types(play(later, attack(LOWER, 'c3', 'c4')).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('gives nothing to a minion that is not beside him', () => {
    expect(types(play(ready(away), attack(LOWER, 'c3', 'c4')).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('takes the blessing with him: the Priest steps away and one blow is enough', () => {
    const start = ready(beside);
    // The Priest walks off to e5, out of the orc's neighbourhood.
    const moved = handOver(start).match;
    const gone = play(moved, move(UPPER, 'd4', 'e5')).match;
    const mine = handOver(gone).match;

    expect(types(play(mine, attack(LOWER, 'c3', 'c4')).events)).toEqual(['killed', 'activationsSpent']);
  });

  it('blesses nobody once he is dead — nothing had to be erased', () => {
    // ⚠️ The first version of this test looked at the dead Priest and not at
    // the blessing: it asserted on `killed`, on the outcome, and on the word
    // `priest` being gone — three things that say nothing about the orc.
    //
    // A minion of the UPPER camp carries the Priest's token; the Warrior kills
    // the Priest, and the proof is on the board in force, not on a second blow
    // — the match is over, so nothing more can be played.
    const reachable =
      'd3:king@lower/move-1/hero:warrior c3:pike@lower/cross:1 c4:orc@upper d4:queen@upper/move-1/hero:priest';
    const before = ready(reachable);
    const orc = (match: Match) => boardInForce(match).unitAt(sq('c4')) as Unit;

    // Beside his Priest, the orc carries one token although its card prints none.
    expect(before.board.unitAt(sq('c4'))?.armor).toBeUndefined();
    expect(orc(before).armor).toBe(1);

    const slain = play(before, attack(LOWER, 'd3', 'd4'));
    expect(types(slain.events)).toContain('killed');
    // The Priest is gone, and so is the token — nothing was erased anywhere.
    expect(orc(slain.match).armor).toBeUndefined();
  });

  it('blesses his own camp and nobody else', () => {
    // The Priest of the UPPER camp stands beside a LOWER pike on d3. The orc
    // on c4 is HIS, and beside him too: so the position says both halves at
    // once, and the test cannot pass by naming an empty square.
    const across =
      'a1:king@lower/move-1/hero:warrior d3:pike@lower/cross:1 c4:orc@upper d4:queen@upper/move-1/hero:priest';
    const folded = boardInForce(ready(across));

    expect(folded.unitAt(sq('d3'))?.id).toBe('pike'); // he is really there
    expect(folded.unitAt(sq('d3'))?.armor).toBeUndefined(); // and gets nothing
    expect(folded.unitAt(sq('c4'))?.armor).toBe(1); // while the Priest's own does
  });

  it('is counted once, never twice — a piece taken off the folded board is already blessed', () => {
    // ⚠️ Handing `effectiveArmor` a unit read off the board in force used to
    // add the token a second time. It is the blocking defect of the review of
    // 3.13 coming back by another door, and `Unit.inForce` is the word that
    // exists for it.
    const beside = 'a1:king@lower/move-1/hero:warrior c3:pike@lower/cross:1 c4:orc@upper d4:queen@upper/move-1/hero:priest';
    const match = ready(beside);
    const printed = match.board.unitAt(sq('c4')) as Unit;
    const folded = boardInForce(match).unitAt(sq('c4')) as Unit;

    expect(effectiveArmor(match, printed, match.board)).toBe(1);
    expect(effectiveArmor(match, folded, boardInForce(match))).toBe(1);

    // And a folded piece carrying no armour answers none — the pike has been
    // folded by a range line, and it stands nowhere near the Priest.
    const lengthened = {
      ...match,
      modifiers: [{ change: { does: 'range' as const, by: 2 }, on: { unit: 'pike' }, until: 9 }],
    };
    const pike = boardInForce(lengthened).unitAt(sq('c3')) as Unit;
    expect(pike.inForce).toBe(true);
    expect(effectiveArmor(lengthened, pike, boardInForce(lengthened))).toBe(0);
  });

  it('remembers every minion that has spent it, not just the last', () => {
    // Two minions of his, each struck once: both are on the list for good.
    const pair = 'a1:king@lower/move-1/hero:warrior b3:axe@lower/star:1 c3:orc@upper c4:guard@upper d4:queen@upper/move-1/hero:priest';
    const one = play(ready(pair), attack(LOWER, 'b3', 'c3'));
    expect(one.match.blessingSpent).toEqual(['orc']);

    const two = play(one.match, attack(LOWER, 'b3', 'c4'));
    expect(two.match.blessingSpent).toEqual(['orc', 'guard']);
  });

  it('kills a piece holding one token: two taken on one is a death', () => {
    // ⚠️ The half of the trait that was missing. A blessed blow took two
    // tokens off one and left the piece standing at zero.
    const single = 'a1:king@lower/move-1/hero:priest b2:pike@lower/cross:1 b3:ogre@upper/armor-1 h8:queen@upper/move-1/hero';
    expect(types(play(ready(single), attack(LOWER, 'b2', 'b3')).events)).toEqual(['killed', 'activationsSpent']);

    // Far from the Priest, the same blow takes the token and leaves it alive.
    const alone = single.replace('a1:king@lower/move-1/hero:priest', 'h1:king@lower/move-1/hero:priest');
    expect(types(play(ready(alone), attack(LOWER, 'b2', 'b3')).events)).toEqual(['armorLost', 'activationsSpent']);
  });

  it('makes his own minions strike harder: two tokens instead of one', () => {
    // A minion beside the LOWER Priest strikes an ogre with two tokens: both
    // come off at once, where an unblessed blow would take one.
    const blessing = 'a1:king@lower/move-1/hero:priest b2:pike@lower/cross:1 b3:ogre@upper/armor-2 h8:queen@upper/move-1/hero';
    const { match, events } = play(ready(blessing), attack(LOWER, 'b2', 'b3'));

    expect(types(events)).toEqual(['armorLost', 'activationsSpent']);
    expect(renderPosition(match.board)).toContain('b3:ogre@upper');
    expect(renderPosition(match.board)).not.toContain('armor');

    // Far from him, the same blow takes one and leaves one.
    const alone = 'a1:king@lower/move-1/hero:priest b2:pike@lower/cross:1 b3:ogre@upper/armor-2 h8:queen@upper/move-1/hero';
    const far = play(ready(alone.replace('a1:king@lower/move-1/hero:priest', 'h1:king@lower/move-1/hero:priest')), attack(LOWER, 'b2', 'b3'));
    expect(renderPosition(far.match.board)).toContain('b3:ogre@upper/armor-1');
  });

  it('changes nothing against a piece with no armour: it died already', () => {
    const bare = 'a1:king@lower/move-1/hero:priest b2:pike@lower/cross:1 b3:orc@upper h8:queen@upper/move-1/hero';
    expect(types(play(ready(bare), attack(LOWER, 'b2', 'b3')).events)).toEqual(['killed', 'activationsSpent']);
  });
});

describe('the Druid walks out of a wood for nothing', () => {
  const one = { ...RULES, activationsPerTurn: 1 };
  const on = (terrain: string, heroClass: string) =>
    `d4:${terrain} d4:king@lower/move-1/hero:${heroClass} h8:queen@upper/move-1/hero`;

  it('leaves a wood that holds everybody else for three turns', () => {
    expect(types(play(ready(on('name-wood+cost-3', 'druid'), one), move(LOWER, 'd4', 'd5')).events)).toEqual([
      'moved',
      'activationsSpent',
    ]);
    expect(types(play(ready(on('name-wood+cost-3', 'warrior'), one), move(LOWER, 'd4', 'd5')).events)).toEqual([
      'paidTowards',
      'activationsSpent',
    ]);
  });

  it('pays a marsh like anybody: his trait is about woods and nothing else', () => {
    expect(types(play(ready(on('name-marsh+cost-3', 'druid'), one), move(LOWER, 'd4', 'd5')).events)).toEqual([
      'paidTowards',
      'activationsSpent',
    ]);
  });

  it('pays a wood that has no name — the engine compares words, it does not guess', () => {
    // Every terrain written before story 3.16 is nameless, and no rule that
    // names one can touch it.
    expect(types(play(ready(on('cost-3', 'druid'), one), move(LOWER, 'd4', 'd5')).events)).toEqual([
      'paidTowards',
      'activationsSpent',
    ]);
  });

  it('is not mate in a wood where another hero would be', () => {
    // In check on a wood that costs three to leave, with one activation a turn:
    // a Warrior cannot get out and is mate, the Druid walks away.
    const bogged = (heroClass: string) =>
      `h5:hero@upper/move-1/hero:${heroClass} h5:name-wood+cost-3 h1:archer@lower/ray:7:n e1:king@lower/move-1/hero`;

    expect(play(ready(bogged('warrior'), one), endTurn(LOWER)).match.over).toEqual({
      winner: LOWER,
      because: 'checkmate',
    });
    expect(play(ready(bogged('druid'), one), endTurn(LOWER)).match.over).toBeUndefined();
  });

  it('gives nothing to another hero standing in the same wood', () => {
    expect(refusal(play(ready(on('name-wood+cost-3', 'priest'), one), move(LOWER, 'd4', 'd5')).events)).toBeUndefined();
    expect(types(play(ready(on('name-wood+cost-3', 'priest'), one), move(LOWER, 'd4', 'd5')).events)).toEqual([
      'paidTowards',
      'activationsSpent',
    ]);
  });
});
