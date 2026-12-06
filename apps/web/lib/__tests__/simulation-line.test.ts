/**
 * **Quelles lignes portent l'identifiant de la partie, et lesquelles non.**
 *
 * Trouvé par une recette à la main le 2026-10-25 : `replay --from <partie>`
 * tapé sur la page partait avec l'identifiant devant lui, et le moteur lisait
 * `replay` comme un camp. Les mots attendus sont **écrits en clair** ici —
 * jamais recalculés avec la fonction qu'on teste.
 */
import { describe, expect, it } from 'vitest';
import {
  A_SHIPPED_MATCH,
  ONE_OF_YOURS,
  fromGroup, DELETE_GAME, DEMO_GAME, REPLAY, START_GAME, START_GAME_FROM, UNDEMO_GAME, beginsAMatch, takesNoMatchId, unquoted, wordsOf } from '../simulation-line';
import {
  DELETE_GAME as DELETE_GAME_OF_THE_PACKAGE,
  DEMO_GAME as DEMO_GAME_OF_THE_PACKAGE,
  START_GAME as START_GAME_OF_THE_PACKAGE,
  START_GAME_FROM as START_GAME_FROM_OF_THE_PACKAGE,
  UNDEMO_GAME as UNDEMO_GAME_OF_THE_PACKAGE,
} from '@card/simulation';

/**
 * **Les mots du navigateur et ceux du paquet sont les mêmes** — story 4.3.4.
 *
 * ⛔ **Ce fichier RECOPIE les verbes**, parce qu'il est le seul que le
 * navigateur puisse lire : `@card/simulation` touche au disque et à la base.
 * Une copie qui dérive est une page qui envoie un verbe refusé, et **rien ne
 * le disait** avant ce test — le docblock de `DELETE_GAME` en promettait un
 * qui n'existait pas, écrit le même jour.
 */
describe('the verbs the browser copies', () => {
  it('say exactly what the package says', () => {
    expect(START_GAME).toBe(START_GAME_OF_THE_PACKAGE);
    expect(START_GAME_FROM).toBe(START_GAME_FROM_OF_THE_PACKAGE);
    expect(DELETE_GAME).toBe(DELETE_GAME_OF_THE_PACKAGE);
    expect(DEMO_GAME).toBe(DEMO_GAME_OF_THE_PACKAGE);
    expect(UNDEMO_GAME).toBe(UNDEMO_GAME_OF_THE_PACKAGE);
  });
});

describe('the three words a line may begin with', () => {
  it('are the ones the command itself uses', () => {
    // Écrits en clair : ce sont les mots du terminal, et un renommage silencieux
    // casserait la page sans que rien ne rougisse.
    expect(REPLAY).toBe('replay');
    expect(START_GAME).toBe('start-game');
    expect(START_GAME_FROM).toBe('start-game-from');
  });
});

describe('a line that begins a match', () => {
  it('is start-game and start-game-from, and nothing else', () => {
    expect(beginsAMatch(['start-game', 'a1:king@lower/hero'])).toBe(true);
    expect(beginsAMatch(['start-game-from', 'armies-deployed'])).toBe(true);

    expect(beginsAMatch(['lower', 'endTurn'])).toBe(false);
    expect(beginsAMatch(['replay', 'next'])).toBe(false);
    // Un mot qui commence comme `start-game` n'en est pas un.
    expect(beginsAMatch(['started', 'x'])).toBe(false);
    expect(beginsAMatch([])).toBe(false);
  });
});

describe('a line that takes no match id', () => {
  it('is the two that create a match, and every replay line', () => {
    expect(takesNoMatchId(['start-game', 'a1:king@lower/hero'])).toBe(true);
    expect(takesNoMatchId(['start-game-from', 'armies-deployed'])).toBe(true);
    expect(takesNoMatchId(['replay', '--from', '2026-10-25T10-00-00-000Z'])).toBe(true);
    expect(takesNoMatchId(['replay', 'next'])).toBe(true);
    expect(takesNoMatchId(['replay', 'show', 'board'])).toBe(true);
    expect(takesNoMatchId(['replay', 'full', 'a-match'])).toBe(true);
  });

  /** **Et tout le reste en prend un** : c'est une ligne de partie. */
  it('is not an action, a show, or a deck', () => {
    expect(takesNoMatchId(['lower', 'endTurn'])).toBe(false);
    expect(takesNoMatchId(['lower', 'move:d7:c7'])).toBe(false);
    expect(takesNoMatchId(['show', 'board'])).toBe(false);
    expect(takesNoMatchId(['lower', 'deck'])).toBe(false);
    expect(takesNoMatchId(['at', '2', 'show', 'board'])).toBe(false);
    // Un mot qui contient `replay` sans l'être.
    expect(takesNoMatchId(['replayed', 'next'])).toBe(false);
    expect(takesNoMatchId([])).toBe(false);
  });
});

describe('a position typed between quotes', () => {
  /**
   * ### ⚠️ Le défaut de la recette du 2026-10-25
   *
   * **Une position porte plusieurs pièces séparées par des espaces.** Coupée
   * sur les blancs, elle arrivait en trois mots : `start-game`, la première pièce,
   * puis la seconde — que la commande lit comme **le camp qui ouvre**. Elle
   * répondait *« not a side: e8:mage@upper/hero:mage »*, et **aucune position
   * ne pouvait être tapée dans la page**.
   *
   * La position est écrite **en clair** ici : c'est celle que la commande
   * imprime dans son propre message d'erreur, et c'est celle que l'utilisateur
   * a copiée.
   */
  it('stays one word, spaces and all', () => {
    expect(wordsOf('start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"')).toEqual([
      'start-game',
      'a1:thief@lower/hero:thief e8:mage@upper/hero:mage',
    ]);
  });

  it('is one word between simple quotes too, as a shell would take it', () => {
    expect(wordsOf("start-game 'a1:king@lower/hero d8:king@upper/hero'")).toEqual([
      'start-game',
      'a1:king@lower/hero d8:king@upper/hero',
    ]);
  });

  /** Et le camp qui ouvre, lui, reste un mot à part — derrière la position. */
  it('leaves what follows it outside the quotes', () => {
    expect(wordsOf('start-game "a1:king@lower/hero d8:king@upper/hero" upper')).toEqual([
      'start-game',
      'a1:king@lower/hero d8:king@upper/hero',
      'upper',
    ]);
  });
});

describe('the quotes around a word', () => {
  it('are taken off, both kinds', () => {
    expect(unquoted('"a b"')).toBe('a b');
    expect(unquoted("'a b'")).toBe('a b');
    expect(unquoted('""')).toBe('');
  });

  /** **Un guillemet au milieu, ou tout seul, reste** : ce n'est pas une paire. */
  it('are left alone when there is no pair', () => {
    expect(unquoted('a1:king@lower/hero')).toBe('a1:king@lower/hero');
    expect(unquoted('"')).toBe('"');
    expect(unquoted('"a b')).toBe('"a b');
    expect(unquoted('a b"')).toBe('a b"');
    expect(unquoted("\"a b'")).toBe("\"a b'");
    expect(unquoted('')).toBe('');
  });
});

describe('the words of a typed line', () => {
  it('are cut the way a terminal cuts them', () => {
    expect(wordsOf('lower move:d7:c7')).toEqual(['lower', 'move:d7:c7']);
    // Les blancs en trop, devant, derrière et au milieu, sont jetés.
    expect(wordsOf('   replay   --from   a-match  ')).toEqual(['replay', '--from', 'a-match']);
    expect(wordsOf('\tlower\tendTurn\n')).toEqual(['lower', 'endTurn']);
    expect(wordsOf('   ')).toEqual([]);
    expect(wordsOf('')).toEqual([]);
  });

  /** **Un guillemet jamais refermé ne mange pas la ligne** — il reste un mot. */
  it('keeps a quote that is never closed inside its word', () => {
    expect(wordsOf('start-game "a1:king@lower/hero')).toEqual(['start-game', '"a1:king@lower/hero']);
  });
});

// --------------------------------------------------------------- story 4.1.7

/**
 * **De quel groupe vient la partie rejouée.** `mate-in-nine` et une partie à
 * soi se ressemblent dans une barre qui n'affiche qu'un identifiant, et les
 * deux ne se jouent pas pareil : **l'une est livrée avec le jeu**, et rien ne
 * peut y jouer. *(Récrit le 2026-12-04, constat 47 : il disait « l'une est
 * commitée », et les deux sont des lignes de `match` depuis la 4.3 — ce qui
 * les sépare est la colonne `shipped`, le mot que `SHIPPED` et
 * `A_SHIPPED_MATCH` portent déjà quatre lignes plus bas.)*
 */
describe('which list a replayed match comes from', () => {
  const SHIPPED = [{ id: 'mate-in-nine' }, { id: 'another-one' }];

  it('says « une partie livrée avec le jeu » of one the repository ships', () => {
    expect(fromGroup(SHIPPED, 'mate-in-nine')).toBe(A_SHIPPED_MATCH);
  });

  it('says « une des vôtres » of anything else, an empty list included', () => {
    expect(fromGroup(SHIPPED, '2026-10-28T11-17-54-595Z')).toBe(ONE_OF_YOURS);
    expect(fromGroup([], 'mate-in-nine')).toBe(ONE_OF_YOURS);
  });
});
