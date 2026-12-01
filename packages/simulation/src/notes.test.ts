/**
 * **Le journal technique** — story 4.2.
 *
 * Ce fichier juge **ce qui est décidé**, pas la mise en forme : pino imprime,
 * et il n'a rien à décider.
 */
import { describe, expect, it } from 'vitest';

import { BEGAN, CHANGED, FORGOTTEN, INFO, KEPT, LEVELS, NOT_KEPT, PLAYED, WARN, notKept, notesFor, typedIn } from './notes';
import type { Answer, SavedMatch } from './saved-match';
import { RULES } from './on-disk';

const saved = (id: string): SavedMatch => ({
  id,
  position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
  opening: 'lower',
  rules: RULES,
  decks: { lower: [], upper: [] },
  cards: [],
  played: [],
  seed: 1,
});

const answer = (more: Partial<Answer>): Answer => ({ text: 'ok', ...more });

describe('what a typed line leaves in the technical log', () => {
  it('leaves nothing for a line that only shows something', () => {
    // ⚠️ Une ligne par consultation noierait les trois qui comptent : `show`
    // est tapé dix fois pour un coup joué.
    expect(notesFor(['a-match', 'show', 'board'], answer({}))).toEqual([]);
  });

  it('says that a match moved on, with the line that moved it', () => {
    const notes = notesFor(
      ['a-match', 'lower', 'consecrate:white'],
      answer({ match: saved('a-match'), lines: [{ side: 'lower', typed: 'lower consecrate:white', events: [] }] }),
    );

    expect(notes).toEqual([{ level: INFO, match: 'a-match', says: PLAYED, typed: 'lower consecrate:white' }]);
  });

  it('says that a match was forgotten', () => {
    expect(notesFor(['a-match', 'delete'], answer({ removed: 'a-match' }))).toEqual([
      { level: INFO, match: 'a-match', says: FORGOTTEN },
    ]);
  });

  it('says that a match was kept as a reference, under the name it was kept as', () => {
    // Le nom tapé EST l'identifiant de la référence — d'où `kept.id` et non
    // l'identifiant de la partie dont elle est tirée.
    const notes = notesFor(['a-match', 'keep-as', 'mate-in-nine'], answer({ kept: saved('mate-in-nine') }));

    expect(notes).toEqual([{ level: INFO, match: 'mate-in-nine', says: KEPT }]);
  });

  it('leaves nothing for a line that is about no match at all', () => {
    // `delete-position` et `save-as` parlent d'une situation de départ. Une
    // ligne sans identifiant de partie n'est pas écrite — c'est la règle.
    expect(notesFor(['delete-position', 'an-old-start'], answer({ erased: 'an-old-start' }))).toEqual([]);
    expect(notesFor(['a', 'save-as', 'b'], answer({ wrote: { name: 'b', written: { position: 'x' } } }))).toEqual([]);
  });

  it('says both facts when one line does two things', () => {
    const notes = notesFor(
      ['a-match', 'keep-as', 'kept'],
      answer({
        match: saved('a-match'),
        kept: saved('kept'),
        lines: [{ side: 'lower', typed: 'lower endTurn', events: [] }],
      }),
    );

    expect(notes.map((one) => one.says)).toEqual([PLAYED, KEPT]);
    expect(notes.map((one) => one.match)).toEqual(['a-match', 'kept']);
  });

  it('carries an identifier on every line it writes, whatever was typed', () => {
    // La règle de la story, tenue sur tout ce que cette fonction peut rendre.
    const every = [
      ...notesFor(
        ['x', 'lower', 'endTurn'],
        answer({ match: saved('x'), lines: [{ side: 'lower', typed: 'lower endTurn', events: [] }] }),
      ),
      ...notesFor(['x', 'delete'], answer({ removed: 'x' })),
      ...notesFor(['x', 'keep-as', 'y'], answer({ kept: saved('y') })),
    ];

    expect(every.length).toBe(3);
    for (const note of every) expect(note.match.length).toBeGreaterThan(0);
  });
});

describe('the line as the log repeats it', () => {
  it('drops the identifier the line begins with, which the log already carries', () => {
    expect(typedIn(['a-match', 'lower', 'move:c2:c3'], 'a-match')).toBe('lower move:c2:c3');
  });

  it('keeps every word when the line does not begin with it', () => {
    // `start` et `start-from` ne nomment aucune partie : elles la créent.
    expect(typedIn(['start', 'd1:king@lower/hero'], 'a-match')).toBe('start d1:king@lower/hero');
  });
});

describe('a match that could not be kept', () => {
  it('is said at warn, with the reason, and the match goes on', () => {
    const note = notKept('a-match', new Error('connect ECONNREFUSED 127.0.0.1:54432'));

    expect(note).toEqual({ level: WARN, match: 'a-match', says: NOT_KEPT, why: 'connect ECONNREFUSED 127.0.0.1:54432' });
  });

  it('says whatever was thrown, even when it is not an error', () => {
    expect(notKept('a-match', 'the disk is full').why).toBe('the disk is full');
    expect(notKept('a-match', undefined).why).toBe('undefined');
  });
});

describe('the gravities a technical log has', () => {
  it('has two, and they are the two the notes use', () => {
    expect(LEVELS).toEqual(['info', 'warn']);
    expect(INFO).toBe('info');
    expect(WARN).toBe('warn');
  });
});

describe('a line that changes a match without playing anything', () => {
  it('says that it changed, never that it was played', () => {
    // ⚠️ **Constat 14 de la relecture du 2026-11-30** : le journal disait
    // « match played » pour un renommage, qui ne joue rien.
    const notes = notesFor(['a-match', 'rename', 'le mat du PRD'], answer({ match: saved('a-match') }));

    expect(notes).toEqual([
      { level: INFO, match: 'a-match', says: CHANGED, typed: 'rename le mat du PRD' },
    ]);
  });

  it('says it was played as soon as the line played one move', () => {
    const notes = notesFor(
      ['a-match', 'lower', 'endTurn'],
      answer({ match: saved('a-match'), lines: [{ side: 'lower', typed: 'lower endTurn', events: [] }] }),
    );

    expect(notes[0]?.says).toBe(PLAYED);
  });

  it('says it only changed when the line played no move at all', () => {
    // Le cas témoin : une liste vide est un « rien joué », comme une absence.
    expect(notesFor(['a', 'x'], answer({ match: saved('a'), lines: [] }))[0]?.says).toBe(CHANGED);
  });
});

describe('a line that brings a match into the world', () => {
  it('says it was born, not that it was played or changed', () => {
    // `start` ne joue aucun coup, mais ce n'est pas un simple changement.
    expect(notesFor(['start', 'd1:king@lower/hero'], answer({ match: saved('new') }))[0]?.says).toBe(BEGAN);
    expect(notesFor(['start-from', 'a-start'], answer({ match: saved('new') }))[0]?.says).toBe(BEGAN);
  });
});
