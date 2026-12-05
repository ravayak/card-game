/**
 * **Le journal technique** — story 4.2.
 *
 * Ce fichier juge **ce qui est décidé**, pas la mise en forme : pino imprime,
 * et il n'a rien à décider.
 */
import { describe, expect, it } from 'vitest';

import {
  BEGAN,
  CHANGED,
  FORGOTTEN,
  INFO,
  LEVELS,
  NOT_KEPT,
  NOT_KEPT_START,
  PLAYED,
  WARN,
  notKept,
  notesFor,
  startNotKept,
  typedIn,
} from './notes';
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
    expect(notesFor(['a-match', 'delete-game'], answer({ removed: 'a-match' }))).toEqual([
      { level: INFO, match: 'a-match', says: FORGOTTEN },
    ]);
  });


  it('leaves nothing for a line that is about no match at all', () => {
    // `delete-position` et `save-position` parlent d'une situation de départ. Une
    // ligne sans identifiant de partie n'est pas écrite — c'est la règle.
    expect(notesFor(['delete-position', 'an-old-start'], answer({ erased: 'an-old-start' }))).toEqual([]);
    expect(notesFor(['a', 'save-position', 'b'], answer({ wrote: { name: 'b', written: { position: 'x' } } }))).toEqual([]);
  });


  it('carries an identifier on every line it writes, whatever was typed', () => {
    // La règle de la story, tenue sur tout ce que cette fonction peut rendre.
    const every = [
      ...notesFor(
        ['x', 'lower', 'endTurn'],
        answer({ match: saved('x'), lines: [{ side: 'lower', typed: 'lower endTurn', events: [] }] }),
      ),
      ...notesFor(['x', 'delete-game'], answer({ removed: 'x' })),
    ];

    expect(every.length).toBe(2);
    // ⚠️ **`Note.match`, et jamais `Note.start`** : `notesFor` ne parle que de parties.
    for (const note of every) {
      expect(note.match?.length).toBeGreaterThan(0);
      expect(note.start).toBeUndefined();
    }
  });

  /**
   * ⚠️ **Un début de partie qu'on n'a pas pu garder ou effacer** (4.3.1).
   *
   * Il porte **`Note.start`, jamais `Note.match`** — tranché par la relecture, passe 2 :
   * un `match` qui vaudrait `armies-deployed` ferait mentir la définition de ce
   * champ, et le dépôt sépare `match` et `match_start` partout ailleurs.
   */
  it('says which start of a match could not be kept, at the warn level', () => {
    const note = startNotKept('armies-deployed', new Error('a start of a match shipped with the game is not changed'));

    expect(note).toEqual({
      level: WARN,
      start: 'armies-deployed',
      says: NOT_KEPT_START,
      why: 'a start of a match shipped with the game is not changed',
    });
    // **Et pas le champ d'une partie** : les deux se cherchent séparément.
    expect(note.match).toBeUndefined();
    expect(NOT_KEPT_START).not.toBe(NOT_KEPT);
  });

  /** Le cas témoin : une PARTIE qu'on n'a pas pu garder porte `Note.match`, pas `Note.start`. */
  it('says which match could not be kept, under the other field', () => {
    const note = notKept('01a238d7-480e-757d-a8f4-1cb14fed87d4', new Error('the base is down'));

    expect(note).toEqual({
      level: WARN,
      match: '01a238d7-480e-757d-a8f4-1cb14fed87d4',
      says: NOT_KEPT,
      why: 'the base is down',
    });
    expect(note.start).toBeUndefined();
  });
});

describe('the line as the log repeats it', () => {
  it('drops the identifier the line begins with, which the log already carries', () => {
    expect(typedIn(['a-match', 'lower', 'move:c2:c3'], 'a-match')).toBe('lower move:c2:c3');
  });

  it('keeps every word when the line does not begin with it', () => {
    // `start-game` et `start-game-from` ne nomment aucune partie : elles la créent.
    expect(typedIn(['start-game', 'd1:king@lower/hero'], 'a-match')).toBe('start-game d1:king@lower/hero');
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
    const notes = notesFor(['a-match', 'rename-game', 'le mat du PRD'], answer({ match: saved('a-match') }));

    expect(notes).toEqual([
      { level: INFO, match: 'a-match', says: CHANGED, typed: 'rename-game le mat du PRD' },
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
    // `start-game` ne joue aucun coup, mais ce n'est pas un simple changement.
    expect(notesFor(['start-game', 'd1:king@lower/hero'], answer({ match: saved('new') }))[0]?.says).toBe(BEGAN);
    expect(notesFor(['start-game-from', 'a-start'], answer({ match: saved('new') }))[0]?.says).toBe(BEGAN);
  });
});
