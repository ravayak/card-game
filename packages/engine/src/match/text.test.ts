import { describe, expect, it } from 'vitest';

import { parsePosition, squareFromName } from '../board';
import { type Action } from './action';
import { type Event } from './event';
import { play } from './play';
import { renderEvents, renderMatch } from './text';
import { newMatch } from './turn';

const RULES = { colors: ['red', 'blue'], crystalCap: 4, activationsPerTurn: 3, drawPerTurn: 1, maxRange: 5, cascadeCap: 4, homeZoneDepth: 3, genericCrystals: 7, handSize: 2, heroSpeed: 1 };
const BOARD = 'e1:king@lower/hero e8:queen@upper/hero';
const DECKS = { lower: { deck: ['l1', 'l2'] }, upper: { deck: ['u1'] } };

/** Written in clear on purpose — see the note at the top of play.test.ts. */
const event = (raw: object): Event => raw as Event;
const action = (raw: object): Action => raw as Action;

const fresh = () => newMatch(parsePosition(BOARD), RULES, DECKS).match;

describe('a match, written out', () => {
  it('says the turn, whose move it is, the phase, the position, and what each camp holds', () => {
    expect(renderMatch(fresh())).toBe(
      [
        'turn 1 — lower to play, consecrating',
        'position: e1:king@lower/hero e8:queen@upper/hero',
        'lower: crystals none + one to consecrate · hand 0 · deck 2 · activations 0',
        'upper: crystals none · hand 0 · deck 1 · activations 0',
      ].join('\n'),
    );
  });

  it('lists the crystals by colour, and the spent ones apart', () => {
    const start = {
      ...DECKS,
      upper: { ...DECKS.upper, crystals: { available: ['red', 'blue'], spent: ['red'] } },
    };
    const lines = renderMatch(newMatch(parsePosition(BOARD), RULES, start).match).split('\n');

    expect(lines[3]).toBe('upper: crystals red blue (spent red) · hand 0 · deck 1 · activations 0');
  });

  it('drops the phase once the colour is chosen, and counts what was drawn', () => {
    const chosen = play(fresh(), action({ type: 'consecrate', by: 'lower', color: 'red' })).match;
    const lines = renderMatch(chosen).split('\n');

    expect(lines[0]).toBe('turn 1 — lower to play');
    expect(lines[2]).toBe('lower: crystals red · hand 1 · deck 1 · activations 3');
  });

  it('says who won and why, once it is over', () => {
    const over = play(fresh(), action({ type: 'resign', by: 'lower' })).match;
    expect(renderMatch(over).split('\n')[0]).toBe('over — upper wins by resignation');

    // The mate the PRD's narrative used to end on: the melee on f5, the archer
    // on h2, the upper hero on h5. It is no longer that ending (story 3.20),
    // but it is still a mate, and the line it prints is what is pinned here.
    const turn12 = newMatch(parsePosition('e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n'), RULES, DECKS).match;
    const mated = play(play(turn12, action({ type: 'consecrate', by: 'lower', color: 'red' })).match, action({ type: 'endTurn', by: 'lower' })).match;
    expect(renderMatch(mated).split('\n')[0]).toBe('over — lower wins by checkmate');

    // A draw has no winner: the heading says so, and the words are the event's.
    const drawn = { ...mated, over: { because: 'noAttack' } } as typeof mated;
    expect(renderMatch(drawn).split('\n')[0]).toBe('over — draw by noAttack');
  });

  it('counts the turns without an attack in the heading, once there is one', () => {
    // Turn 2 in progress, no attack ever: one full turn is complete. Turn 14, the last attack in turn 1: twelve.
    const calm = newMatch(parsePosition(BOARD), RULES, DECKS).match;
    expect(renderMatch({ ...calm, turn: 2 }).split('\n')[0]).toBe('turn 2 — lower to play, consecrating · 1 turn without an attack');
    expect(renderMatch({ ...calm, turn: 14, lastAttackTurn: 1, phase: 'free' } as typeof calm).split('\n')[0]).toBe('turn 14 — lower to play · 12 turns without an attack');
  });
});

describe('events, written out', () => {
  it('is one line each, in order — every kind of event there is', () => {
    const lines = renderEvents([
      event({ type: 'turnEnded', side: 'lower' }),
      event({ type: 'turnBegan', side: 'upper', turn: 1 }),
      event({ type: 'crystalsReturned', side: 'upper', count: 3 }),
      event({ type: 'crystalsReturned', side: 'upper', count: 1 }),
      event({ type: 'crystalGained', side: 'upper', count: 1 }),
      event({ type: 'crystalGained', side: 'upper', count: 2 }),
      event({ type: 'consecrated', side: 'upper', color: 'blue', count: 1 }),
      event({ type: 'consecrated', side: 'upper', color: 'blue', count: 2 }),
      event({ type: 'drew', side: 'upper', card: 'u1' }),
      event({ type: 'deckEmpty', side: 'upper' }),
      event({ type: 'inCheck', side: 'upper' }),
      event({ type: 'moved', side: 'upper', id: 'pike', from: squareFromName('c7'), to: squareFromName('c5') }),
      event({ type: 'swapped', side: 'upper', id: 'queen', with: 'guard', from: squareFromName('h5'), to: squareFromName('h6') }),
      event({ type: 'followed', side: 'lower', id: 'escort-1', from: squareFromName('c4'), to: squareFromName('c5') }),
      event({ type: 'killed', side: 'lower', id: 'orc', square: squareFromName('c4'), by: 'pike' }),
      event({ type: 'armorLost', side: 'lower', id: 'ogre', square: squareFromName('d4'), left: 1, by: 'pike' }),
      event({ type: 'activationsSpent', side: 'upper', count: 2, left: 0 }),
      event({ type: 'activationsSpent', side: 'upper', count: 1, left: 2 }),
      event({ type: 'initiative', side: 'upper', kept: { lower: 7, upper: 12 } }),
      event({ type: 'heroDied', side: 'upper', square: squareFromName('h5') }),
      event({ type: 'checkmate', side: 'upper' }),
      event({ type: 'cornered', side: 'upper' }),
      event({ type: 'timedOut', side: 'upper' }),
      event({ type: 'matchOver', because: 'noAttack' }),
      event({ type: 'resigned', side: 'upper' }),
      event({ type: 'matchOver', winner: 'lower', because: 'resignation' }),
      event({ type: 'refused', action: { type: 'endTurn', by: 'upper' }, because: 'notYourTurn' }),
    ]).split('\n');

    expect(lines).toEqual([
      'lower ended their turn',
      'turn 1 — upper to play',
      'upper gets 3 spent crystals back',
      'upper gets 1 spent crystal back',
      'upper gains 1 crystal — waiting for a colour',
      'upper gains 2 crystals — waiting for a colour',
      'upper consecrates it blue',
      'upper consecrates all 2 blue',
      'upper draws u1',
      'upper has nothing left to draw',
      'upper is in check',
      'upper moves pike from c7 to c5',
      'upper swaps queen on h5 with guard on h6',
      "escort-1 follows lower's hero from c4 to c5 — free",
      'pike kills orc on c4',
      'pike strikes ogre on d4 — 1 armor left',
      'upper spends 2 activations — 0 left',
      'upper spends 1 activation — 2 left',
      'upper opens — kept 12 generic crystals against 7',
      "upper's hero dies on h5 — still in check at the end of its turn",
      'upper is checkmated — in check, nowhere to go',
      'upper is cornered — nowhere to go, one blow from mate',
      'upper ran out of time',
      'over — draw by noAttack',
      'upper resigned',
      'over — lower wins by resignation',
      'refused endTurn by upper: it is not upper to play',
    ]);
  });

  it('puts words on every reason a refusal can have', () => {
    // The engine keeps a name; this is where the name becomes a sentence. All
    // twenty-eight, so that a reason added without its words shows up here.
    const turn = { type: 'endTurn', by: 'red' };
    const colour = { type: 'consecrate', by: 'lower', color: 'pink' };
    const walk = { type: 'move', by: 'lower', from: squareFromName('e2'), to: squareFromName('e4') };
    const blow = { type: 'attack', by: 'lower', from: squareFromName('e2'), target: squareFromName('e3') };
    const spell = { type: 'playCard', by: 'lower', card: 'bolt', choices: [squareFromName('e3')], pay: ['white'] };
    const turning = { type: 'face', by: 'lower', from: squareFromName('c2'), facing: 'e' };
    const power = { type: 'usePower', by: 'lower', from: squareFromName('c2'), choices: [squareFromName('c1')] };
    const shooter = { type: 'playCard', by: 'lower', card: 'archer', choices: [squareFromName('c2')], pay: ['white'] };
    const lines = renderEvents([
      event({ type: 'refused', action: turn, because: 'matchIsOver' }),
      event({ type: 'refused', action: turn, because: 'notYourTurn' }),
      event({ type: 'refused', action: { type: 'dance', by: 'lower' }, because: 'unknownAction' }),
      event({ type: 'refused', action: turn, because: 'unknownSide' }),
      event({ type: 'refused', action: colour, because: 'nothingToConsecrate' }),
      event({ type: 'refused', action: colour, because: 'unknownColor' }),
      event({ type: 'refused', action: { type: 'endTurn', by: 'lower' }, because: 'awaitingConsecration' }),
      event({ type: 'refused', action: walk, because: 'notEnoughActivations' }),
      event({ type: 'refused', action: walk, because: 'notYourUnit' }),
      event({ type: 'refused', action: walk, because: 'alreadyMoved' }),
      event({ type: 'refused', action: walk, because: 'outOfReach' }),
      event({ type: 'refused', action: walk, because: 'squareIsControlled' }),
      event({ type: 'refused', action: blow, because: 'nothingToAttack' }),
      event({ type: 'refused', action: blow, because: 'heroIsNotATarget' }),
      event({ type: 'refused', action: blow, because: 'targetIsProtected' }),
      event({ type: 'refused', action: spell, because: 'cardNotInHand' }),
      event({ type: 'refused', action: spell, because: 'notEnoughCrystals' }),
      event({ type: 'refused', action: spell, because: 'badChoice' }),
      event({ type: 'refused', action: walk, because: 'unitIsInert' }),
      event({ type: 'refused', action: walk, because: 'unitCannotAct' }),
      event({ type: 'refused', action: walk, because: 'unitCannotWalk' }),
      event({ type: 'refused', action: walk, because: 'cannotFollow' }),
      event({ type: 'refused', action: turning, because: 'nothingToTurn' }),
      event({ type: 'refused', action: turning, because: 'unknownFacing' }),
      event({ type: 'refused', action: shooter, because: 'noFacingGiven' }),
      event({ type: 'refused', action: { ...shooter, facing: 'e' }, because: 'nothingToTurn' }),
      event({ type: 'refused', action: power, because: 'noPowerToUse' }),
      event({ type: 'refused', action: power, because: 'powerUsedThisTurn' }),
      event({ type: 'refused', action: walk, because: 'awaitingDiscard' }),
      event({ type: 'refused', action: { type: 'keep', by: 'lower' }, because: 'nothingToKeep' }),
      event({ type: 'refused', action: power, because: 'nothingToDiscard' }),
    ]).split('\n');

    expect(lines).toEqual([
      'refused endTurn by red: the match is over',
      'refused endTurn by red: it is not red to play',
      'refused dance by lower: unknown action: dance',
      'refused endTurn by red: unknown camp: red',
      'refused consecrate pink by lower: nothing to consecrate',
      'refused consecrate pink by lower: unknown colour',
      'refused endTurn by lower: lower still has a crystal to consecrate',
      'refused move e2 e4 by lower: not enough activations left',
      'refused move e2 e4 by lower: no unit of lower there',
      'refused move e2 e4 by lower: that unit has already moved this turn',
      'refused move e2 e4 by lower: out of reach',
      'refused move e2 e4 by lower: the hero cannot end on a controlled square',
      'refused attack e2 e3 by lower: nothing to attack there',
      'refused attack e2 e3 by lower: only a hero may strike the hero — a minion puts him in check',
      'refused attack e2 e3 by lower: it stands in a fortress: raze the ground under it',
      'refused playCard bolt e3 by lower: that card is not in hand',
      'refused playCard bolt e3 by lower: those crystals do not pay for it',
      'refused playCard bolt e3 by lower: that is not a square the card allows',
      'refused move e2 e4 by lower: that unit was summoned this turn: it neither walks nor strikes before the next one',
      'refused move e2 e4 by lower: that unit cannot act — something holds it',
      'refused move e2 e4 by lower: that unit is rooted: it may strike, not walk',
      'refused move e2 e4 by lower: that unit cannot follow the hero there',
      'refused face c2 e by lower: that unit reads no direction: there is nothing to turn',
      'refused face c2 e by lower: not one of the eight directions',
      'refused playCard archer c2 by lower: say which way it looks: that card puts down a shooter',
      'refused playCard archer c2 e by lower: that unit reads no direction: there is nothing to turn',
      'refused usePower c2 c1 by lower: that piece has no power to set off',
      'refused usePower c2 c1 by lower: that piece has already used its power this turn',
      'refused move e2 e4 by lower: lower still has to answer the Chamberlain',
      'refused keep by lower: nothing to keep: nobody is asking',
      'refused usePower c2 c1 by lower: nothing to throw away: nobody is asking',
    ]);
  });

  it('says what a card did, one line at a time', () => {
    const lines = renderEvents([
      event({ type: 'cardPlayed', side: 'lower', card: 'bolt' }),
      event({ type: 'crystalsSpent', side: 'lower', colors: ['white', 'black'] }),
      event({ type: 'crystalsSpent', side: 'lower', colors: [] }),
      event({ type: 'summoned', side: 'lower', id: 'pikeman-2', square: squareFromName('c2') }),
      event({ type: 'grounded', side: 'lower', square: squareFromName('c5') }),
      event({ type: 'razed', side: 'lower', square: squareFromName('c5') }),
      event({ type: 'laid', side: 'lower', square: squareFromName('b2') }),
      event({ type: 'sprung', side: 'upper', square: squareFromName('c3') }),
      event({ type: 'teleported', side: 'lower', id: 'king', from: squareFromName('d4'), to: squareFromName('d6') }),
      event({ type: 'pushed', side: 'upper', id: 'orc', from: squareFromName('f4'), to: squareFromName('g4') }),
      event({
        type: 'swappedPlaces',
        side: 'lower',
        id: 'king',
        with: 'guard',
        from: squareFromName('d4'),
        to: squareFromName('c4'),
      }),
      event({ type: 'activationGiven', side: 'lower', id: 'archer', left: 3 }),
      event({ type: 'faced', side: 'lower', id: 'archer', facing: 'e' }),
      event({ type: 'armorGiven', side: 'lower', id: 'guard', square: squareFromName('c4'), now: 1 }),
      event({ type: 'armorGiven', side: 'lower', id: 'guard', square: squareFromName('c4'), now: 2 }),
      event({ type: 'powerUsed', side: 'lower', id: 'herald' }),
      event({
        type: 'triggered',
        side: 'lower',
        card: 'old-stump',
        when: 'killed',
        square: squareFromName('b3'),
        at: squareFromName('b2'),
      }),
      event({
        type: 'noSquareToPick',
        card: 'old-stump',
        side: 'lower',
        when: 'killed',
        square: squareFromName('b3'),
        at: squareFromName('b2'),
      }),
      event({ type: 'noSquareToTouch', side: 'lower', does: 'raise', square: squareFromName('c4') }),
      event({ type: 'noSquareToTouch', side: 'lower', does: 'ground', square: squareFromName('c4') }),
      event({ type: 'cascadeStopped', count: 1 }),
      event({ type: 'cascadeStopped', count: 4 }),
      event({ type: 'discarded', side: 'lower', card: 'bolt' }),
      event({ type: 'kept', side: 'lower', card: 'bolt' }),
      event({ type: 'paidTowards', side: 'lower', id: 'king', to: squareFromName('e3'), paid: 1, needed: 2 }),
      event({ type: 'paymentLost', side: 'lower', id: 'king' }),
      event({ type: 'held', side: 'lower', change: { does: 'range', by: 2 }, until: 7 }),
      event({ type: 'held', side: 'lower', change: { does: 'range', by: -1 }, until: 7 }),
      event({ type: 'held', side: 'lower', change: { does: 'controlsNothing' }, until: 8 }),
      event({ type: 'held', side: 'lower', change: { does: 'cannotAct' }, until: 8 }),
      event({ type: 'held', side: 'lower', change: { does: 'cannotWalk' }, until: 8 }),
      event({ type: 'held', side: 'lower', change: { does: 'dies' }, until: 8 }),
      event({ type: 'held', side: 'lower', change: { does: 'unground' }, until: 9 }),
      event({ type: 'held', side: 'lower', change: { does: 'freed' }, until: 9 }),
      event({ type: 'held', side: 'lower', change: { does: 'exposed' }, until: 9 }),
      event({ type: 'modifierExpired', change: { does: 'range', by: 2 }, on: { unit: 'archer' } }),
      event({ type: 'modifierExpired', change: { does: 'unground' }, on: { square: squareFromName('d5') } }),
      event({ type: 'modifierExpired', change: { does: 'cannotAct' }, on: { side: 'upper' } }),
      // **The three shapes of a laid reaction, and the fourth line nobody can
      // play** (3.15). The validator refuses a card that prints neither a
      // piece nor a date, but the engine is handed anything (ADR-02) — and
      // that very line printed `hand-over undefined` for a whole day, on a
      // card this story shipped (review 3.15, blocking 1).
      event({ type: 'watchLaid', side: 'lower', card: 'necrosis', when: 'killed', until: 4 }),
      event({ type: 'watchLaid', side: 'lower', card: 'old-stump', when: 'killed', on: 'pikeman' }),
      event({ type: 'watchLaid', side: 'lower', card: 'cycle', when: 'turnBegan', at: squareFromName('c4'), until: 7 }),
      event({ type: 'watchLaid', side: 'lower', card: 'runaway', when: 'killed' }),
      event({ type: 'watchOver', side: 'lower', card: 'necrosis' }),
    ]).split('\n');

    expect(lines).toEqual([
      'lower plays bolt',
      'lower pays white, black',
      'lower pays nothing',
      'lower summons pikeman-2 on c2 — inert this turn',
      'lower lays ground on c5',
      'lower razes the ground on c5',
      'lower lays an object on b2',
      "upper's object on c3 springs, and is gone",
      'lower teleports king from d4 to d6',
      'orc is pushed from f4 to g4',
      'lower exchanges king on d4 with guard on c4',
      'lower offers archer an activation — 3 left',
      'lower turns archer to face e',
      'guard on c4 is given armor — 1 token now',
      'guard on c4 is given armor — 2 tokens now',
      'lower sets off the power of herald',
      "lower's old-stump reacts from b2 to killed on b3",
      "lower's old-stump reacted from b2 to killed on b3 — and there is no square to pick",
      "lower's raise around c4 finds no square to touch",
      "lower's ground around c4 finds no square to touch",
      'the chain stops after 1 round of triggers',
      'the chain stops after 4 rounds of triggers',
      'lower throws bolt away',
      'lower keeps bolt',
      'king puts 1 of 2 activations towards e3 — it does not move yet',
      'king loses what it had put aside',
      'lower holds +2 range until the end of hand-over 7',
      'lower holds -1 range until the end of hand-over 7',
      'lower holds no control at all until the end of hand-over 8',
      'lower holds no action at all until the end of hand-over 8',
      'lower holds no step — it still strikes, and still holds its squares until the end of hand-over 8',
      'lower holds a death at its date, which armour does not stop until the end of hand-over 8',
      'lower holds ground that goes until the end of hand-over 9',
      'lower holds a square freed — the other camp does not hold it any more until the end of hand-over 9',
      'lower holds no shelter — it struck from one, so what comes from afar reaches it until the end of hand-over 9',
      '+2 range is over on archer',
      'ground that goes is over on d5',
      'no action at all is over on upper',
      'lower lays necrosis, which watches for killed until the end of hand-over 4',
      'lower lays old-stump, which watches for killed as long as pikeman stands',
      'lower lays cycle, which watches for turnBegan on c4 until the end of hand-over 7',
      'lower lays runaway, which watches for killed for as long as the match lasts',
      'necrosis listens no more for lower',
    ]);
  });

  it('says nothing about a payment whose unit is no longer there — a dead unit pays nothing', () => {
    // The pike put one activation aside, then was killed: its payment is worth
    // nothing, and the line must not carry it (review 2.9).
    const dead = {
      ...fresh(),
      sides: {
        ...fresh().sides,
        lower: { ...fresh().sides.lower, paying: [{ id: 'pike', from: squareFromName('c2'), to: squareFromName('c3'), paid: 1 }] },
      },
    };

    expect(renderMatch(dead)).not.toContain('paying');
  });

  it('says what a camp is paying for over several turns, and nothing when it pays for nothing', () => {
    const plain = renderMatch(fresh());
    expect(plain).not.toContain('paying');

    const paying = { ...fresh(), sides: { ...fresh().sides, lower: { ...fresh().sides.lower, paying: [{ id: 'king', from: squareFromName('e1'), to: squareFromName('e2'), paid: 1 }] } } };
    expect(renderMatch(paying)).toContain('activations 0 · king paying 1 towards e2');
  });

  it('is empty for no events at all', () => {
    expect(renderEvents([])).toBe('');
  });
});
