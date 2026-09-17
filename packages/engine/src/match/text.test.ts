import { describe, expect, it } from 'vitest';

import { parsePosition } from '../board';
import { type Action } from './action';
import { type Event } from './event';
import { newMatch } from './match';
import { play } from './play';
import { renderEvents, renderMatch } from './text';

const start = () => newMatch(parsePosition('h5:hero@upper d4:pike@lower/cross:1'));

/** Written in clear on purpose — see the note at the top of play.test.ts. */
const event = (raw: object): Event => raw as Event;
const action = (raw: object): Action => raw as Action;

describe('a match, written out', () => {
  it('says the turn, whose move it is, and the position', () => {
    expect(renderMatch(start())).toBe(
      'turn 1 — lower to play\nposition: d4:pike@lower/cross:1 h5:hero@upper',
    );
  });

  it('says who won and why, once it is over', () => {
    const over = play(start(), action({ type: 'resign', by: 'lower' })).match;

    expect(renderMatch(over).split('\n')[0]).toBe('over — upper wins by resignation');
  });
});

describe('events, written out', () => {
  it('is one line each, in order — every kind of event there is', () => {
    const lines = renderEvents([
      event({ type: 'turnEnded', side: 'lower' }),
      event({ type: 'turnBegan', side: 'upper', turn: 1 }),
      event({ type: 'resigned', side: 'upper' }),
      event({ type: 'matchOver', winner: 'lower', because: 'resignation' }),
      event({ type: 'refused', action: { type: 'endTurn', by: 'upper' }, because: 'notYourTurn' }),
    ]).split('\n');

    expect(lines).toEqual([
      'lower ended their turn',
      'turn 1 — upper to play',
      'upper resigned',
      'over — lower wins by resignation',
      'refused endTurn by upper: it is not upper to play',
    ]);
  });

  it('puts words on every reason a refusal can have', () => {
    // The engine keeps a name; this is where the name becomes a sentence. All
    // four, so that a reason added without its words shows up here.
    const by = { type: 'endTurn', by: 'red' };
    const lines = renderEvents([
      event({ type: 'refused', action: by, because: 'matchIsOver' }),
      event({ type: 'refused', action: by, because: 'notYourTurn' }),
      event({ type: 'refused', action: { type: 'dance', by: 'lower' }, because: 'unknownAction' }),
      event({ type: 'refused', action: by, because: 'unknownSide' }),
    ]).split('\n');

    expect(lines).toEqual([
      'refused endTurn by red: the match is over',
      'refused endTurn by red: it is not red to play',
      'refused dance by lower: unknown action: dance',
      'refused endTurn by red: unknown camp: red',
    ]);
  });

  it('is empty for no events at all', () => {
    expect(renderEvents([])).toBe('');
  });
});
