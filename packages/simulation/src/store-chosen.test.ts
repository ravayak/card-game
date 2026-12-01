/**
 * **Quel support, quel environnement** — story 4.2.
 *
 * La règle qui porte tout : **l'environnement ne se devine jamais**. Les
 * valeurs attendues sont écrites en dur, jamais recomposées depuis les listes
 * du code — un test qui refait le calcul de la fonction qu'il juge ne prouve
 * rien.
 */
import { describe, expect, it } from 'vitest';

import { DATABASE, FILES, LOCAL, PROD, SCOPES, STORES, storeChosen } from './store-chosen';

describe('a command that was given no option', () => {
  it('reads the files, so playing a move asks for nothing to be installed', () => {
    expect(storeChosen(['a-match', 'lower', 'endTurn'])).toEqual({
      store: 'file',
      words: ['a-match', 'lower', 'endTurn'],
    });
  });

  it('keeps an empty line empty', () => {
    expect(storeChosen([])).toEqual({ store: 'file', words: [] });
  });
});

describe('the two options, taken out of the line', () => {
  it('reads the database with its environment, and leaves the rest untouched', () => {
    expect(storeChosen(['--store', 'db', '--scope', 'local', 'start', 'd1:king@lower/hero'])).toEqual({
      store: 'db',
      scope: 'local',
      words: ['start', 'd1:king@lower/hero'],
    });
  });

  it('reads them wherever they are in the line, not only at its start', () => {
    // C'est l'ordre dans lequel on les ajoute quand on dépanne : on tape la
    // ligne, puis on la refait contre la base.
    expect(storeChosen(['a-match', 'lower', 'endTurn', '--store', 'db', '--scope', 'prod'])).toEqual({
      store: 'db',
      scope: 'prod',
      words: ['a-match', 'lower', 'endTurn'],
    });
  });

  it('says the files out loud when they are asked for', () => {
    expect(storeChosen(['--store', 'file', 'show', 'board'])).toEqual({ store: 'file', words: ['show', 'board'] });
  });
});

describe('what the command refuses rather than guess', () => {
  it('refuses the database without an environment, and names both values', () => {
    // ⚠️ **La règle qui porte la story.** La même base porte les deux
    // environnements : deviner ferait lire `local` à qui voulait `prod`, ou —
    // bien pire — écrire dans les vraies parties.
    expect(() => storeChosen(['--store', 'db', 'show', 'board'])).toThrow(
      '--store db needs --scope local or prod: it is never guessed',
    );
  });

  it('refuses an environment given without the database', () => {
    // Pas ignorée : celui qui l'a tapée croit lire la base.
    expect(() => storeChosen(['--scope', 'local', 'show', 'board'])).toThrow(
      '--scope belongs to --store db: files hold no environment',
    );
    expect(() => storeChosen(['--store', 'file', '--scope', 'local'])).toThrow('--scope belongs to --store db');
  });

  it('refuses a support that is not one of the two', () => {
    expect(() => storeChosen(['--store', 'redis'])).toThrow('redis is not store: pick file or db');
  });

  it('refuses an environment that is not one of the two', () => {
    expect(() => storeChosen(['--store', 'db', '--scope', 'staging'])).toThrow(
      'staging is not scope: pick local or prod',
    );
  });

  it('refuses an option with nothing after it', () => {
    expect(() => storeChosen(['--store'])).toThrow('--store takes one of file or db');
    expect(() => storeChosen(['--scope'])).toThrow('--scope takes one of local or prod');
    expect(() => storeChosen(['a-match', '--store'])).toThrow('--store takes one of file or db');
  });
});

describe('the words the two options are made of', () => {
  it('are the ones the messages name, and there are two of each', () => {
    expect(STORES).toEqual(['file', 'db']);
    expect(SCOPES).toEqual(['local', 'prod']);
    expect(FILES).toBe('file');
    expect(DATABASE).toBe('db');
    expect(LOCAL).toBe('local');
    expect(PROD).toBe('prod');
  });
});
