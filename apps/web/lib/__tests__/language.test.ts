// @vitest-environment happy-dom
/**
 * **Quelle langue les écrans lisent les cartes dans** — story 4.1.6.1.
 *
 * ⚠️ **`happy-dom` pour `window.localStorage`** : la survie du choix au
 * rechargement est une décision, elle vit ici, et elle se joue pour de vrai
 * *(relecture du 2026-11-12, constat 7)*.
 *
 * ⚠️ **Ce fichier ne dit rien de l'écran.** Que le sélecteur montre bien ces
 * langues-là est tenu par `components/cards/__tests__/language.test.tsx`, qui
 * dessine les boutons. Un test d'ici ne pourrait pas le voir — et c'est
 * exactement la faute que la relecture a trouvée *(constat 1)*.
 */
import { ENGLISH, FRENCH, LANGUAGES } from '@card/card-text';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';

import {
  LANGUAGE_KEPT,
  STARTS_IN,
  keepLanguage,
  languageFromBrowser,
  languageKept,
  languagesOffered,
  nameOf,
} from '@/lib/language';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

/**
 * **Un espion sur le stockage du navigateur, défait quoi qu'il arrive.**
 *
 * ⚠️ **`vi.restoreAllMocks()` ne le défait PAS** — mesuré le 2026-12-09, sur
 * `vitest` 4.1.11 : un espion posé sur `window.localStorage` survit à
 * l'`afterEach` ci-dessus, et seul le `mockRestore()` de cet espion-là le
 * retire. C'est ce qui faisait tomber **deux** tests de ce fichier en ordre
 * mélangé : les deux qui **écrivent** dans le navigateur échouaient si l'un des
 * deux tests qui le font **refuser** avait été joué avant eux.
 *
 * `onTestFinished` plutôt qu'un `mockRestore()` en fin de test : une assertion
 * qui échoue interrompt le test, et le ménage écrit à la dernière ligne ne se
 * fait jamais.
 */
const refusing = (what: 'getItem' | 'setItem'): void => {
  const spy = vi.spyOn(window.localStorage, what).mockImplementation(() => {
    throw new Error('denied');
  });
  onTestFinished(() => spy.mockRestore());
};

describe('what the selector offers', () => {
  /**
   * ⚠️ **Des valeurs écrites à la main, et c'est voulu.** La version d'avant
   * comparait `languagesOffered()` à `LANGUAGES` — or `languagesOffered` **est**
   * `LANGUAGES.map(…)` : les deux côtés sortaient de la même liste, donc
   * l'assertion était vraie par construction. C'est « tester le code contre
   * lui-même », et la relecture du 2026-11-12 l'a relevé *(constat 1)*.
   *
   * Ce test-ci est à l'inverse **un test de complétude** : le jour où une
   * troisième langue entre dans le jeu, il échoue, et quelqu'un doit venir
   * écrire son nom ici. C'est la même forme que le test de complétude des
   * dictionnaires.
   */
  it('names each language in that language, and a language added to the game breaks this line', () => {
    expect(languagesOffered()).toEqual([
      { code: 'en', says: 'English' },
      { code: 'fr', says: 'Français' },
    ]);
    // Et le compte, dit à part : une langue en trop ou en moins se voit ici
    // même si quelqu'un répare la liste ci-dessus sans réfléchir.
    expect(LANGUAGES).toHaveLength(2);
  });

  it('capitalises a name only where the language capitalises', () => {
    // Le français rend « français », et un bouton veut « Français ». C'est la
    // même règle que les phrases des cartes, et elle appartient à la langue.
    expect(nameOf(FRENCH)).toBe('Français');
    expect(nameOf({ ...FRENCH, capitalizes: false })).toBe('français');
  });

  it('falls back on the code for a language the platform cannot name', () => {
    // `zz` n'est la langue de personne : la plateforme ne rend rien, et on
    // montre le code tel quel — faux, mais visible. La majuscule s'applique
    // comme à n'importe quel nom, parce que c'en est un, faute de mieux.
    expect(nameOf({ ...FRENCH, code: 'zz', capitalizes: false })).toBe('zz');
    expect(nameOf({ ...ENGLISH, code: 'zz' })).toBe('Zz');
  });
});

describe('what the browser kept', () => {
  it('is the language it names', () => {
    expect(languageKept('en')).toBe(ENGLISH);
    expect(languageKept('fr')).toBe(FRENCH);
  });

  it('is French when the browser kept nothing — the first visit', () => {
    expect(languageKept(null)).toBe(FRENCH);
    expect(STARTS_IN).toBe('fr');
  });

  it('is French again when it kept a language the game no longer has', () => {
    // Une langue retirée du jeu laisse un code périmé dans le navigateur. On
    // rend la langue de départ plutôt qu'un écran sans mots.
    expect(languageKept('de')).toBe(FRENCH);
  });

  it('is kept under one key, read by both screens', () => {
    expect(LANGUAGE_KEPT).toBe('card-game.language');
  });
});

/**
 * **Un seul choix, qui survit au rechargement** — story, et rien ne le tenait
 * *(relecture du 2026-11-12, constat 7)*.
 */
describe('the choice surviving a reload', () => {
  it('reads back the language that was kept, as the other screen would', () => {
    expect(languageFromBrowser()).toBeNull();

    keepLanguage('en');

    // Relu depuis le navigateur — c'est ce que fait l'autre écran au montage.
    expect(languageFromBrowser()).toBe('en');
    expect(languageKept(languageFromBrowser())).toBe(ENGLISH);
  });

  it('writes under the shared key, and not somewhere of its own', () => {
    keepLanguage('en');

    // Lu **sans** passer par notre lecteur : c'est la clé qui est partagée,
    // et un lecteur qui se tromperait de clé passerait le test du dessus.
    expect(window.localStorage.getItem(LANGUAGE_KEPT)).toBe('en');
  });

  /**
   * ⚠️ **Un navigateur peut refuser son propre stockage** — fenêtre privée,
   * cookies bloqués : l'accès **jette**. Les deux `catch` étaient, jusqu'ici,
   * deux branches que rien ne jouait.
   */
  it('stays on the starting language when the browser refuses to be read', () => {
    refusing('getItem');

    expect(languageFromBrowser()).toBeNull();
    expect(languageKept(languageFromBrowser())).toBe(FRENCH);
  });

  it('does not fall over when the browser refuses to be written', () => {
    refusing('setItem');

    // Le choix ne tient pas pour la prochaine visite, et c'est tout ce qu'on
    // perd : un outil ne tombe pas pour un bouton.
    expect(() => keepLanguage('en')).not.toThrow();
  });
});
