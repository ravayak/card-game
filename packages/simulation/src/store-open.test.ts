/**
 * **Ouvrir ce qu'une commande ou une page doit ouvrir** — story 4.2.2,
 * réduite à la 4.3.
 *
 * ⚠️ **Rien ici ne joint une base.** `createClient` fabrique un objet, il
 * n'ouvre aucune connexion : ce qui est éprouvé là, c'est **le branchement**,
 * et ce qu'un contexte répond quand on lui demande une partie qu'il ne porte
 * pas. Ce que le client doit savoir faire est éprouvé contre la vraie base,
 * dans `seed.test.ts`.
 */
import { describe, expect, it } from 'vitest';

import { KEY_VARIABLE, URL_VARIABLE } from './connection';
import { cardsOpened, keptInBase, namedInLine, overStore, storeOpened } from './store-open';
import { LOCAL } from './store-chosen';
import type { SavedMatch } from './saved-match';

const ENGINE = '0.36.0';
/** Une adresse où rien n'écoute : la porte s'ouvre, et toute question casse. */
const NOWHERE = { [URL_VARIABLE]: 'http://127.0.0.1:1', [KEY_VARIABLE]: 'a-key' };

/** Une partie, réduite à ce que ces tests lisent. */
const A_MATCH = { id: 'one', position: 'd1:king@lower/hero' } as unknown as SavedMatch;

describe('the store a command opens', () => {
  it('goes out on the network, because the matches live in the base', async () => {
    const store = storeOpened({ scope: LOCAL, words: [] }, NOWHERE, ENGINE);

    await expect(store.list()).rejects.toThrow(/select from match failed/);
  });

  it('refuses, naming what is missing, when the base cannot be reached', () => {
    expect(() => storeOpened({ scope: LOCAL, words: [] }, {}, ENGINE)).toThrow(URL_VARIABLE);
  });
});

/**
 * **Les cartes s'ouvrent par la même porte** — story 4.4.
 *
 * ⚠️ **Et elles vont vraiment sur le réseau** : c'est tout ce que ce test
 * peut dire sans base, et c'est ce qui compte — une fabrique qui lirait
 * encore le disque répondrait sans casser, et personne ne le verrait.
 */
describe('the cards a command opens', () => {
  it('goes out on the network, because the cards live in the base too', async () => {
    await expect(cardsOpened({ scope: LOCAL, words: [] }, NOWHERE)).rejects.toThrow(/select from card failed/);
  });

  it('refuses, naming what is missing, when the base cannot be reached', async () => {
    await expect(cardsOpened({ scope: LOCAL, words: [] }, {})).rejects.toThrow(URL_VARIABLE);
  });
});

describe('the match a line names', () => {
  it('is the first word, because every line names its match', () => {
    expect(namedInLine(['a-match', 'lower', 'endTurn'])).toBe('a-match');
  });

  it('is nothing at all for the two verbs that CREATE a match', () => {
    expect(namedInLine(['start-game', 'd1:king@lower/hero'])).toBeUndefined();
    expect(namedInLine(['start-game-from', 'a-position'])).toBeUndefined();
  });

  it('is nothing at all on an empty line', () => {
    expect(namedInLine([])).toBeUndefined();
  });
});

describe('the context, read over the loaded match', () => {
  const DISK: { readonly rules: object; readonly read: (id: string) => string; readonly keptIn?: string } = {
    rules: {},
    read: () => 'what the disk holds',
  };

  it('hands back the one match that was loaded', () => {
    const over = overStore({ scope: LOCAL, words: [] }, DISK, 'one', A_MATCH);

    expect(JSON.parse(over.read('one'))).toEqual(A_MATCH);
  });

  it('refuses any OTHER match, because only one was loaded', () => {
    const over = overStore({ scope: LOCAL, words: [] }, DISK, 'one', A_MATCH);

    expect(() => over.read('another')).toThrow(`no match is called another in ${LOCAL}`);
  });

  it('refuses when nothing was loaded at all', () => {
    const over = overStore({ scope: LOCAL, words: [] }, DISK, 'gone', undefined);

    expect(() => over.read('gone')).toThrow(`no match is called gone in ${LOCAL}`);
  });

  it('says the base is where one should look, never a folder', () => {
    const over = overStore({ scope: LOCAL, words: [] }, DISK, 'one', A_MATCH);

    expect(over.keptIn).toBe(keptInBase(LOCAL));
    expect(over.keptIn).not.toContain('matches');
  });
});
