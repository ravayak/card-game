/**
 * **Ouvrir la porte que le choix désigne** — story 4.2.2.
 *
 * ⚠️ **Rien ici ne joint une base.** `createClient` fabrique un objet, il
 * n'ouvre aucune connexion : ce qui est éprouvé là, c'est **le branchement** —
 * quel support pour quel choix, et ce qu'un contexte répond quand on lui
 * demande une partie qu'il ne porte pas. Ce que le client doit savoir faire
 * est éprouvé à part, contre un client d'essai, dans `match-store-db.test.ts`.
 */
import { describe, expect, it } from 'vitest';

import { KEY_VARIABLE, URL_VARIABLE } from './connection';
import { keptInBase, namedInLine, overStore, storeOpened } from './store-open';
import { DATABASE, FILES, LOCAL } from './store-chosen';
import type { SavedMatch } from './saved-match';

const ENGINE = '0.36.0';

/** Une partie, réduite à ce que ces tests lisent. */
const A_MATCH = { id: 'one', position: 'd1:king@lower/hero' } as unknown as SavedMatch;

/**
 * **Ce qui SÉPARE les deux portes**, et c'est la seule question qui compte ici.
 *
 * ⚠️ **Les deux tests d'origine ne séparaient rien** : ils vérifiaient que
 * `store.listed` et `store.keep` sont des fonctions, ce qui est vrai des deux
 * supports. Faire rendre les **fichiers** à `storeOpened` pour `--store db`
 * laissait les 2688 tests verts — relecture du 2026-12-01, bloquant 1.
 *
 * La question qui les sépare : **lister**. Les fichiers lisent un dossier et
 * répondent ; la base part sur le réseau, et une adresse injoignable la fait
 * casser. Donc on demande la liste à une porte ouverte sur **un port où rien
 * n'écoute** : répondre est la signature des fichiers, casser celle de la base.
 */
const NOWHERE = { [URL_VARIABLE]: 'http://127.0.0.1:1', [KEY_VARIABLE]: 'a-key' };

describe('the store the choice opens', () => {
  it('gives the files when nothing is chosen, without looking at the environment', async () => {
    // **Sans variable aucune** : jouer un coup ne doit pas demander Docker.
    const store = storeOpened({ store: FILES, words: [] }, {}, ENGINE);

    // Elle répond, parce qu'elle lit un dossier — et c'est ce qu'une porte
    // ouverte sur la base ne peut pas faire quand rien n'écoute.
    await expect(store.list()).resolves.toBeInstanceOf(Array);
  });

  it('gives the DATABASE when it is chosen — it goes out on the network, the files never do', async () => {
    const store = storeOpened({ store: DATABASE, scope: LOCAL, words: [] }, NOWHERE, ENGINE);

    // ⚠️ **Le cas témoin est le test au-dessus** : la même question, à la porte
    // des fichiers, répond. Ici elle casse, parce qu'il n'y a personne au bout.
    await expect(store.list()).rejects.toThrow(/select from match failed/);
  });

  it('refuses, naming what is missing, when the database cannot be reached', () => {
    expect(() => storeOpened({ store: DATABASE, scope: LOCAL, words: [] }, {}, ENGINE)).toThrow(URL_VARIABLE);
  });
});

describe('the match a line names', () => {
  it('is the first word, because every line names its match', () => {
    expect(namedInLine(['a-match', 'lower', 'endTurn'])).toBe('a-match');
  });

  it('is nothing at all for the two verbs that CREATE a match', () => {
    expect(namedInLine(['start', 'd1:king@lower/hero'])).toBeUndefined();
    expect(namedInLine(['start-from', 'a-position'])).toBeUndefined();
  });

  it('is nothing at all on an empty line', () => {
    expect(namedInLine([])).toBeUndefined();
  });
});

describe('the context, read over the chosen store', () => {
  const DISK: { readonly rules: object; readonly read: (id: string) => string; readonly keptIn?: string } = {
    rules: {},
    read: () => 'what the disk holds',
  };

  it('leaves the files alone — the disk keeps saying WHICH file it cannot read', () => {
    const over = overStore({ store: FILES, words: [] }, DISK, undefined, undefined);

    expect(over).toBe(DISK);
    expect(over.read('anything')).toBe('what the disk holds');
  });

  it('hands back the one match that was loaded', () => {
    const over = overStore({ store: DATABASE, scope: LOCAL, words: [] }, DISK, 'one', A_MATCH);

    expect(JSON.parse(over.read('one'))).toEqual(A_MATCH);
  });

  it('refuses any OTHER match, because only one was loaded', () => {
    const over = overStore({ store: DATABASE, scope: LOCAL, words: [] }, DISK, 'one', A_MATCH);

    expect(() => over.read('another')).toThrow(`no match is called another in ${LOCAL}`);
  });

  it('refuses when nothing was loaded at all', () => {
    const over = overStore({ store: DATABASE, scope: LOCAL, words: [] }, DISK, 'gone', undefined);

    expect(() => over.read('gone')).toThrow(`no match is called gone in ${LOCAL}`);
  });

  it('says the database is where one should look, never a folder', () => {
    // ⚠️ **Le refus ne renvoie plus vers `matches/`** quand la partie vit en
    // base : on ferait fouiller un dossier pour un identifiant qui est juste.
    const over = overStore({ store: DATABASE, scope: LOCAL, words: [] }, DISK, 'one', A_MATCH);

    expect(over.keptIn).toBe(keptInBase(LOCAL));
    expect(over.keptIn).not.toContain('matches');
  });
});
