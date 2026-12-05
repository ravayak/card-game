/**
 * **L'environnement, lu sur la ligne** — story 4.2, réduite à la 4.3.
 *
 * ⚠️ **Il n'y a plus de choix de support.** Les parties vivent en base, et
 * seulement là : *« je ne veux plus de fichier en local »*, 2026-12-01.
 */
import { describe, expect, it } from 'vitest';

import { LOCAL, PROD, SCOPES, SCOPE_OPTION, storeChosen } from './store-chosen';

describe('the environment, read off the line', () => {
  it('hands back the words that are left, in order', () => {
    expect(storeChosen(['--scope', 'local', 'a-match', 'lower', 'endTurn'])).toEqual({
      scope: LOCAL,
      words: ['a-match', 'lower', 'endTurn'],
    });
  });

  it('reads it anywhere on the line, because that is where one adds it', () => {
    expect(storeChosen(['a-match', 'lower', 'endTurn', '--scope', 'prod'])).toEqual({
      scope: PROD,
      words: ['a-match', 'lower', 'endTurn'],
    });
  });

  it('NEVER guesses it: the same base holds both environments', () => {
    // Une valeur devinée ferait lire `local` à qui voulait `prod` — ou, dans
    // l'autre sens, écrire dans les vraies parties.
    expect(() => storeChosen(['show', 'board'])).toThrow(`${SCOPE_OPTION} local or prod is needed: it is never guessed`);
  });

  it('refuses one it does not know, and names the two it knows', () => {
    expect(() => storeChosen(['--scope', 'staging'])).toThrow('staging is not scope: pick local or prod');
  });

  it('refuses the option written with nothing after it', () => {
    expect(() => storeChosen(['--scope'])).toThrow(`${SCOPE_OPTION} takes one of local or prod`);
  });

  it('knows exactly two environments', () => {
    expect(SCOPES).toEqual(['local', 'prod']);
  });
});
